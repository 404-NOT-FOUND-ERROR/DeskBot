import { appearances, frameKinds, poses, protagonistId, residents, weather } from "../src/story-settings.mjs";
import { contentCheck, contentId, foldersIn, parseContent } from "./content-files.mjs";
import { loadWorld } from "./world.mjs";

const machineCopy = /作为(?:一个)?AI|作为人工智能|无法执行|无权操作|权限不足|请求被拒绝|系统检测到|根据.{0,5}(?:规则|协议)|作为助手|感谢您的理解|请您耐心等待/iu;

export async function loadStories(z, directory = new URL("../stories/", import.meta.url), world) {
  const { places, routes } = world ?? await loadWorld(z);
  const id = contentId(z);
  const copy = (max = 220) => z.string().trim().min(1).max(max)
    .refine(value => !machineCopy.test(value), "请换成人物此刻会说的话，运行诊断留在开发记录。");
  const keys = record => z.enum(Object.keys(record));
  const storyMoment = z.strictObject({ title: copy(36), note: copy(), line: copy() });
  const journalEntry = storyMoment.extend({ frame: id, tag: copy(16) });
  const option = z.strictObject({
    id,
    label: copy(34),
    response: copy(),
    status: copy(38),
    followUp: storyMoment.extend({ frame: id }).optional()
  });
  const commonStory = z.strictObject({
    id,
    version: z.number().int().min(1),
    title: copy(20),
    summary: copy(60),
    today: storyMoment,
    invitation: z.strictObject({
      title: copy(18), opening: copy(), options: z.array(option).min(1).max(3)
    }).optional(),
    wish: z.strictObject({
      appearance: keys(appearances), frame: id, title: copy(32), line: copy(),
      reasonTitle: copy(18), reason: copy(), related: z.array(id).min(1).max(3),
      lookNote: copy(), accept: copy(20),
      acceptReply: copy(), defer: copy(20), deferReply: copy()
    }).optional(),
    places: z.partialRecord(keys(places), z.strictObject({
      about: copy().optional(), wonder: copy().optional()
    })).optional()
  });
  const storySchema = z.discriminatedUnion("schema", [
    commonStory.extend({
      schema: z.literal("deskbot.life-preview.story.v1"),
      yesterdayLead: copy(36),
      yesterday: z.array(journalEntry).min(1).max(6)
    }),
    commonStory.extend({
      schema: z.literal("deskbot.life-preview.story.v2"),
      journalLead: copy(36),
      journal: z.array(journalEntry).min(1).max(16)
    })
  ]);

  const person = z.strictObject({ place: keys(places).optional(), anchor: id, pose: z.enum(poses) });
  const dayOffset = z.number().int().min(-30).max(30);
  const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  const trip = z.strictObject({ id, route: keys(routes) });
  const scene = z.strictObject({
    water: z.number().min(0).max(1).default(0.5),
    bed: z.enum(["tilted", "settled"]).default("settled"),
    soup: z.enum(["off", "boiling", "served"]).default("off")
  });
  const frame = z.strictObject({
    id,
    dayOffset: z.number().int().min(-1).max(30),
    time,
    weather: keys(weather),
    place: keys(places),
    kind: z.enum(frameKinds),
    actor: keys(residents),
    previous: id.optional(),
    via: keys(routes).optional(),
    ride: z.strictObject({
      route: keys(routes), progress: z.number().min(0).lt(1),
      passengers: z.array(keys(residents)).min(1).max(3)
    }).optional(),
    practice: id.optional(),
    sampleResult: id.optional(),
    scene: scene.prefault({}),
    cast: z.partialRecord(keys(residents), person)
  });
  const extendedFrame = frame.extend({
    dayOffset,
    trip: z.discriminatedUnion("status", [
      trip.extend({ status: z.literal("postponed"), recheck: z.strictObject({ dayOffset, time }) }),
      trip.extend({ status: z.literal("in_transit"), previousTrip: id.optional() }),
      trip.extend({ status: z.literal("arrived") })
    ]).optional(),
    parcel: z.discriminatedUnion("state", [
      z.strictObject({ id, state: z.literal("aboard") }),
      z.strictObject({ id, state: z.enum(["waiting", "unloaded", "received"]), anchor: id })
    ]).optional(),
    scene: scene.extend({ shelterLamp: keys(places).optional() }).prefault({})
  });
  const commonReplay = z.strictObject({
    storyId: id,
    storyVersion: z.number().int().min(1),
    today: id
  });
  const replaySchema = z.discriminatedUnion("schema", [
    commonReplay.extend({ schema: z.literal("deskbot.life-preview.replay.v1"), frames: z.array(frame).min(2).max(16) }),
    commonReplay.extend({ schema: z.literal("deskbot.life-preview.replay.v2"), frames: z.array(extendedFrame).min(2).max(20) })
  ]);

  const directories = await foldersIn(directory);
  const storyIds = new Set();
  const entries = [];
  for (const folder of directories) {
    const storyFile = new URL("story.json", folder);
    const replayFile = new URL("replay.json", folder);
    const story = await parseContent(storyFile, storySchema);
    const replay = await parseContent(replayFile, replaySchema);
    const checkStory = contentCheck(storyFile, story);
    checkStory(!storyIds.has(story.id), "content_id_duplicate", ["id"], "重复故事 ID " + story.id);
    storyIds.add(story.id);
    validateLinks(story, replay, places, routes, checkStory, contentCheck(replayFile, story));
    entries.push({ story, replay });
  }
  return entries;
}

function validateLinks(story, replay, places, routes, checkStory, checkReplay) {
  const expectedSchema = story.schema.replace(".story.", ".replay.");
  checkReplay(replay.schema === expectedSchema, "content_schema_mismatch", ["schema"], "故事和回放须使用同代接口。",
    { reference: replay.schema, expected: expectedSchema });
  checkReplay(replay.storyId === story.id, "content_package_mismatch", ["storyId"], "storyId 必须对应 story.json。",
    { reference: replay.storyId, expected: story.id });
  checkReplay(replay.storyVersion === story.version, "content_version_mismatch", ["storyVersion"],
    "storyVersion 必须对应 story.json 的版本。", { reference: replay.storyVersion, expected: story.version });
  const options = story.invitation?.options ?? [];
  const optionIds = new Set();
  for (const [index, option] of options.entries()) {
    checkStory(!optionIds.has(option.id), "content_id_duplicate", ["invitation", "options", index, "id"], "对话选项 ID 有重复。");
    optionIds.add(option.id);
  }

  const frames = new Map();
  const sampleResults = new Set();
  const trips = new Map();
  for (const [index, frame] of replay.frames.entries()) {
    const check = (ok, code, path, message, details) => checkReplay(ok, code, ["frames", index, ...path],
      message + "／" + frame.id, details);
    check(!frames.has(frame.id), "content_id_duplicate", ["id"], "重复回放节点 " + frame.id);
    const prior = frames.get(frame.previous);
    if (frame.previous) {
      check(prior && minuteAt(prior) < minuteAt(frame), "content_frame_order_invalid", ["previous"],
        "前因须指向时间更早的前序节点", { reference: frame.previous });
    }
    if (frame.via) {
      const { from, to } = routes[frame.via];
      const joins = (from === prior?.place && to === frame.place) || (to === prior?.place && from === frame.place);
      const traveler = prior?.cast[frame.actor];
      check(joins && traveler && (traveler.place ?? prior.place) === prior.place, "content_route_mismatch", ["via"],
        "通路须连接人物所在的前序地点与到达地点", { reference: frame.via });
      if (prior.ride) {
        check(frame.via === prior.ride.route && prior.ride.passengers.includes(frame.actor),
          "content_arrival_mismatch", ["via"], "抵达节点须使用这趟载具通路，叙述人须在乘客中");
      }
    }
    if (frame.ride) {
      const { route, passengers } = frame.ride;
      const passage = routes[route];
      check(frame.kind === "happening" && !frame.via && passage.vehicle && [passage.from, passage.to].includes(frame.place),
        "content_ride_invalid", ["ride", "route"], "乘车节点须在登记载具的通路上进行", { reference: route });
      const boarded = passengers.every(id => {
        const passenger = frame.cast[id];
        return passenger && (passenger.place ?? frame.place) === frame.place;
      });
      check(boarded && passengers.includes(frame.actor) && new Set(passengers).size === passengers.length,
        "content_passengers_invalid", ["ride", "passengers"], "乘客须在出发地点出现，且包括叙述人");
    }
    const countsAsResult = frame.kind === "completed" || frame.kind === "failed";
    check(countsAsResult === Boolean(frame.sampleResult), "content_result_invalid", ["sampleResult"],
      "有结算结果的节点须标明完成或失败，并给出结果编号");
    if (frame.sampleResult) {
      check(!sampleResults.has(frame.sampleResult), "content_id_duplicate", ["sampleResult"], "结果编号有重复 " + frame.sampleResult);
      sampleResults.add(frame.sampleResult);
    }
    const speaker = frame.cast[frame.actor];
    check(speaker && (speaker.place ?? frame.place) === frame.place, "content_speaker_mismatch", ["cast", frame.actor],
      "发言人的位置与故事节点不一致");
    if (frame.practice) {
      const practice = places[frame.place].practices[frame.practice];
      check(practice, "content_reference_unknown", ["practice"], "此地点未登记实践 " + frame.practice,
        { reference: frame.practice, expected: "此地点的实践 ID" });
      const field = speaker.anchor === practice.anchor ? "pose" : "anchor";
      check(speaker[field] === practice[field], "content_practice_mismatch", ["cast", frame.actor, field],
        "人物的锚点或动作与实践不一致 " + frame.practice, { reference: speaker[field], expected: practice[field] });
    }
    for (const [actor, view] of Object.entries(frame.cast)) {
      check(Object.hasOwn(places[view.place ?? frame.place].anchors, view.anchor), "content_reference_unknown", ["cast", actor, "anchor"],
        "人物位置锚点未知 " + view.anchor, { reference: view.anchor, expected: "人物所在地点内的锚点 ID" });
    }
    if (frame.scene.shelterLamp) {
      const shelter = places[frame.scene.shelterLamp];
      check(shelter.landmark?.kind === "road-stop", "content_shelter_mismatch", ["scene", "shelterLamp"],
        "檐下灯须关联候车棚", { reference: shelter.id });
    }
    validateTrip(frame, prior, routes, trips, check);
    validateParcel(frame, prior, places, check);
    frames.set(frame.id, frame);
  }
  const today = frames.get(replay.today);
  checkReplay(today?.dayOffset === 0 && today.actor === protagonistId, "content_today_invalid", ["today"],
    "今天须指定喵呜出现并说话的画面。", { reference: replay.today });

  const journalIds = new Set();
  const journalField = story.journal ? "journal" : "yesterday";
  let lastTime = -Infinity;
  for (const [index, page] of story[journalField].entries()) {
    const path = [journalField, index, "frame"];
    checkStory(!journalIds.has(page.frame), "content_id_duplicate", path, "日记重复引用 " + page.frame);
    const entry = frames.get(page.frame);
    checkStory(entry, "content_reference_unknown", path, "日记引用的回放节点不存在 " + page.frame, { reference: page.frame });
    const at = minuteAt(entry);
    if (journalField === "yesterday") {
      checkStory(entry.dayOffset === -1, "content_journal_date_invalid", path, "日记引用须来自昨天 " + page.frame);
    } else {
      checkStory(at <= minuteAt(today), "content_journal_date_invalid", path, "日记须引用此刻或更早的画面 " + page.frame);
    }
    checkStory(at >= lastTime, "content_journal_order_invalid", path, "日记条目须按时间排列 " + page.frame);
    lastTime = at;
    journalIds.add(page.frame);
  }
  if (story.wish) {
    const wish = frames.get(story.wish.frame);
    checkStory(wish && wish.dayOffset > 0 && wish.actor === protagonistId, "content_wish_frame_invalid", ["wish", "frame"],
      "愿望须引用喵呜在之后日期的画面。");
    const relevantMoments = new Set();
    for (let moment = wish; moment.previous; moment = frames.get(moment.previous)) {
      relevantMoments.add(moment.previous);
    }
    checkStory(relevantMoments.has(replay.today), "content_wish_frame_invalid", ["wish", "frame"], "愿望的来由须能回到今天。");
    const related = new Set();
    for (const [index, entry] of story.wish.related.entries()) {
      const path = ["wish", "related", index];
      checkStory(!related.has(entry), "content_id_duplicate", path, "愿望的来由有重复引用。");
      checkStory(journalIds.has(entry) && relevantMoments.has(entry), "content_wish_evidence_invalid", path,
        "愿望的来由须引用同一段经历的日记 " + entry, { reference: entry });
      related.add(entry);
    }
  }
  for (const [index, option] of options.entries()) {
    if (!option.followUp) continue;
    const event = frames.get(option.followUp.frame);
    checkStory(event?.dayOffset === 0 && event.previous === replay.today, "content_followup_invalid",
      ["invitation", "options", index, "followUp", "frame"], "碰面后续须发生在当天，并接在当前场景之后 " + option.id);
  }
}

function validateTrip(frame, prior, routes, trips, check) {
  const { trip, place } = frame;
  if (!trip) return;
  const { from, to, vehicle } = routes[trip.route];
  check(vehicle && [from, to].includes(place), "content_trip_route_invalid", ["trip", "route"],
    "班次须在有载具的通路上，并关联该通路的地点", { reference: trip.route });
  const registered = trips.get(trip.id);
  if (registered) {
    check(registered.route === trip.route && prior?.trip?.id === trip.id,
      "content_trip_id_conflict", ["trip", "id"], "同一班次须沿同一条通路接续记录", { reference: trip.id });
  }
  if (trip.status === "postponed") {
    check(!frame.ride && (frame.kind === "waiting" || prior?.trip?.id === trip.id && prior.trip.status === "postponed"),
      "content_trip_state_invalid", ["trip", "status"],
      "改期须是未发车的等待节点");
    if (registered) {
      const earlier = prior.trip;
      check(earlier.status === "postponed" && prior.place === place && minuteAt(earlier.recheck) === minuteAt(trip.recheck),
        "content_trip_state_invalid", ["trip", "recheck"], "同一班改期须保留候车点与原复查时间");
    }
    check(minuteAt(trip.recheck) > minuteAt(frame), "content_trip_recheck_invalid", ["trip", "recheck"], "复查时间须晚于改期");
  } else if (trip.status === "in_transit") {
    check(frame.ride?.route === trip.route, "content_trip_state_invalid", ["ride"], "在途班次须有同一通路的乘车记录");
    if (registered) {
      check(prior.trip.status === "in_transit" && prior.place === place && prior.trip.previousTrip === trip.previousTrip
        && prior.ride.progress <= frame.ride.progress, "content_trip_state_invalid", ["ride", "progress"],
      "同一班的在途记录须沿原方向向前");
    } else if (trip.previousTrip || prior?.trip?.status === "postponed" && prior.trip.route === trip.route && prior.place === place) {
      check(prior?.trip?.status === "postponed" && prior.trip.id === trip.previousTrip && prior.trip.route === trip.route
        && prior.place === place && minuteAt(frame) >= minuteAt(prior.trip.recheck),
        "content_trip_predecessor_invalid", ["trip", "previousTrip"], "续送须关联原改期班次，且在复查之后发车");
    }
  } else {
    check(prior?.trip?.status === "in_transit" && prior.trip.id === trip.id && prior.trip.route === trip.route
      && frame.via === trip.route && frame.kind === "completed",
      "content_trip_state_invalid", ["trip", "status"], "抵达须接在同一班次的在途节点后，并引用通路及完成结果");
  }
  trips.set(trip.id, trip);
}

function validateParcel(frame, prior, places, check) {
  const { parcel, trip } = frame;
  const previous = prior?.parcel;
  const usesSameTrip = trip && prior?.trip?.id === trip.id;
  let expectedState;
  if (usesSameTrip && trip.status === "postponed" && previous?.state === "waiting") expectedState = "waiting";
  if (usesSameTrip && previous?.state === "aboard") expectedState = trip.status === "arrived" ? "unloaded" : "aboard";
  if (trip?.previousTrip && previous?.state === "waiting") expectedState = "aboard";
  if (expectedState) {
    check(parcel?.state === expectedState && parcel.id === previous.id, "content_parcel_mismatch", ["parcel", "id"],
      "同一班次的等待、续送和卸件须使用原来的包裹", { reference: parcel?.id ?? null, expected: previous.id });
  }
  if (!parcel) return;
  if (parcel.anchor) {
    check(Object.hasOwn(places[frame.place].anchors, parcel.anchor), "content_reference_unknown", ["parcel", "anchor"],
      "包裹位置锚点未知 " + parcel.anchor, { reference: parcel.anchor, expected: "当前地点内的锚点 ID" });
  }
  if (parcel.state === "aboard") {
    check(frame.ride, "content_parcel_state_invalid", ["parcel", "state"], "随车包裹须对应乘车记录");
  }
  if (parcel.state === "unloaded" || parcel.state === "received") {
    const expected = parcel.state === "unloaded" ? "aboard" : "unloaded";
    check(previous?.state === expected && previous.id === parcel.id, "content_parcel_mismatch", ["parcel", "id"],
      "卸件和签收须沿用前一节点的包裹");
    check(parcel.state === "unloaded" ? trip?.status === "arrived"
      : frame.kind === "completed" && (prior.place === frame.place || frame.via),
      "content_parcel_state_invalid", ["parcel", "state"], "卸件须有抵达记录，签收须另有交付结果，跨地点时还须引用通路");
  }
}

function minuteAt({ dayOffset, time }) {
  const [hour, minute] = time.split(":").map(Number);
  return dayOffset * 1440 + hour * 60 + minute;
}
