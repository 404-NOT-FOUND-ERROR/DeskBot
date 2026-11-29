import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rmdir, unlink, writeFile } from "node:fs/promises";
import test from "node:test";
import { join, sep } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { dependency } from "./dependencies.mjs";
import { loadStories } from "./content.mjs";
import { loadWorld } from "./world.mjs";

const loaded = dependency("zod");
const { z } = loaded.require(loaded.entry);
const storiesRoot = new URL("../stories/", import.meta.url);
const regionsRoot = new URL("../world/regions/", import.meta.url);

async function readStory(name) {
  return JSON.parse(await readFile(new URL(name + "/story.json", storiesRoot), "utf8"));
}

async function readReplay(name) {
  return JSON.parse(await readFile(new URL(name + "/replay.json", storiesRoot), "utf8"));
}

async function readRegion(name) {
  return JSON.parse(await readFile(new URL(name + "/region.json", regionsRoot), "utf8"));
}

async function withPackages(packs, load) {
  const directory = await mkdtemp(join(tmpdir(), "deskbot-life-content-"));
  const files = [];
  const folders = [];
  try {
    for (const [index, pack] of packs.entries()) {
      const folder = join(directory, "pack-" + index);
      await mkdir(folder);
      folders.push(folder);
      for (const [name, data] of Object.entries(pack)) {
        const file = join(folder, name + ".json");
        await writeFile(file, typeof data === "string" ? data : JSON.stringify(data));
        files.push(file);
      }
    }
    return await load(pathToFileURL(directory + sep));
  } finally {
    await Promise.all(files.map(file => unlink(file)));
    await Promise.all(folders.map(folder => rmdir(folder)));
    await rmdir(directory);
  }
}

function validatePackages(packs, world) {
  return withPackages(packs, directory => loadStories(z, directory, world));
}

async function validateRegions(...regions) {
  return withPackages(regions.map(region => ({ region })), directory => loadWorld(z, directory));
}

function pond(rewrite = () => {}) {
  return Promise.all([readStory("pond"), readReplay("pond")]).then(([story, replay]) => {
    rewrite({ story, replay });
    return { story, replay };
  });
}

test("the previous stories and the cross-region story validate", async () => {
  const entries = await loadStories(z);
  const ids = new Set(entries.map(({ story }) => story.id));
  for (const id of ["bowl-for-later", "light-on-the-leaf", "rain-at-the-window", "waterside-letter",
    "a-tray-for-the-road", "button-in-the-tide", "a-lantern-past-the-snowline", "snowline-late-run"]) {
    assert(ids.has(id), "missing story " + id);
  }
  const quiet = entries.find(({ story }) => story.id === "rain-at-the-window");
  assert.equal(quiet.story.invitation, undefined);
  assert.equal(quiet.story.wish, undefined);
});

test("rejects a completed scene without a world result", async () => {
  const pack = await pond(({ replay }) => { delete replay.frames[1].sampleResult; });
  await assert.rejects(validatePackages([pack]), /完成或失败/);
});

test("rejects a wait that claims a completed result", async () => {
  const pack = await pond(({ replay }) => {
    const frame = replay.frames.find(item => item.id === "water-return");
    frame.kind = "waiting";
    frame.sampleResult = "unrecorded";
  });
  await assert.rejects(validatePackages([pack]), /完成或失败/);
});

test("rejects reused result identities", async () => {
  const pack = await pond(({ replay }) => { replay.frames[4].sampleResult = "floating-frame-loosened"; });
  await assert.rejects(validatePackages([pack]), /结果编号有重复/);
});

test("rejects a scene linked to a later day", async () => {
  const pack = await pond(({ replay }) => { replay.frames[4].previous = "willow-day"; });
  await assert.rejects(validatePackages([pack]), /时间更早/);
});

test("rejects an out-of-place speaker", async () => {
  const pack = await pond(({ replay }) => {
    replay.frames[0].cast["wetland-grower-001"] = { place: "warm-pot-courtyard", anchor: "gate", pose: "idle" };
  });
  await assert.rejects(validatePackages([pack]), /发言人的位置/);
});

test("rejects a journal pointing at today's weather", async () => {
  const pack = await pond(({ story }) => { story.yesterday[0].frame = "water-return"; });
  await assert.rejects(validatePackages([pack]), /来自昨天/);
});

test("rejects a wish with no traceable story", async () => {
  const pack = await pond(({ story }) => { story.wish.related = ["bowl"]; });
  await assert.rejects(validatePackages([pack]), /日记/);
});

test("rejects mechanical system copy in character lines", async () => {
  const pack = await pond(({ story }) => { story.today.line = "作为一个AI，我无法执行。"; });
  await assert.rejects(validatePackages([pack]), /人物此刻会说的话/);
});

test("rejects a direct file link to an unrelated next-day story", async () => {
  const pack = await pond(({ story }) => {
    story.invitation.options[0].followUp.frame = "willow-day";
  });
  await assert.rejects(validatePackages([pack]), /当天/);
});

test("rejects missing narration and unregistered locations", async () => {
  const missing = await pond(({ story }) => { story.today.line = ""; });
  const unknown = await pond(({ story }) => { story.places["unregistered-wharf"] = { about: "还在写", wonder: "还在想" }; });
  await assert.rejects(validatePackages([missing]), /story\.json#\/today\/line/);
  await assert.rejects(validatePackages([unknown]), /story\.json#\/places\/unregistered-wharf/);
});

test("rejects stale story and replay identities", async () => {
  const pack = await pond(({ replay }) => { replay.storyId = "another-story"; });
  await assert.rejects(validatePackages([pack]), /storyId/);
});

test("rejects a replay from another revision of the same story", async () => {
  const pack = await pond(({ story }) => { story.version++; });
  await assert.rejects(validatePackages([pack]), /storyVersion/);
});

test("rejects identical story identities across packages", async () => {
  const original = await pond();
  const duplicate = structuredClone(original);
  await assert.rejects(validatePackages([original, duplicate]), /重复故事 ID/);
});

test("another story can be loaded with just its two content files", async () => {
  const additional = await pond(({ story, replay }) => {
    story.id = replay.storyId = "foggy-morning";
    story.title = "雾散之前";
    delete story.invitation;
    delete story.wish;
    delete story.places;
  });
  const entries = await validatePackages([await pond(), additional]);
  assert.deepEqual(entries.map(({ story }) => story.id), ["waterside-letter", "foggy-morning"]);
});

test("another district and practice load using only content files", async () => {
  const [town, windleaf, story, replay] = await Promise.all([
    readRegion("morrowmere"), readRegion("windleaf"), readStory("quiet"), readReplay("quiet")
  ]);
  const base = await validateRegions(town, windleaf);
  const district = {
    schema: town.schema, id: "south-grove", version: 1, name: "南枝林",
    layout: "woodland", origin: [26, -19],
    places: [{
      id: "south-bank", name: "拾叶坡", emblem: "woodland", center: [0, 0, 0],
      about: "一张留给过路人的长凳。", wonder: "叶尖接住了日光。", entrance: "bench",
      anchors: { bench: [2, 0, 3, 0.5] },
      practices: [{ id: "watch-leaf", label: "看叶背", anchor: "bench", pose: "observe" }]
    }],
    routes: [{ id: "lowland-south-bank", from: "windleaf-lowland", to: "south-bank", surface: "boardwalk" }]
  };
  const world = await validateRegions(town, windleaf, district);
  assert.deepEqual(world.places["echo-waterside"], base.places["echo-waterside"]);
  assert.deepEqual(world.routes["path-backlit-grove-windleaf-edge"], base.routes["path-backlit-grove-windleaf-edge"]);
  assert.deepEqual(world.places["south-bank"].anchors.bench, [28, 0, -16, 0.5]);
  assert.deepEqual(world.routes["lowland-south-bank"].points.at(-1), [28, -16]);
  assert(world.bounds.maxX > base.bounds.maxX);

  const today = replay.frames.find(frame => frame.id === replay.today);
  today.place = "south-bank";
  today.cast["shaping-001"].anchor = "bench";
  today.cast["pot-cook-001"].place = "warm-pot-courtyard";
  today.practice = "watch-leaf";
  delete today.scene;
  const [entry] = await validatePackages([{ story, replay }], world);
  assert.equal(entry.replay.frames.at(-1).practice, "watch-leaf");
  assert.deepEqual(entry.replay.frames.at(-1).scene, { water: 0.5, bed: "settled", soup: "off" });
});

test("a region with an unknown passage endpoint or practice anchor is rejected", async () => {
  const [town, windleaf] = await Promise.all([readRegion("morrowmere"), readRegion("windleaf")]);
  const badRoute = structuredClone(windleaf);
  badRoute.routes[0].to = "off-map";
  await assert.rejects(validateRegions(town, badRoute), error => {
    const [diagnostic] = error.diagnostics;
    assert.equal(diagnostic.code, "content_reference_unknown");
    assert.equal(diagnostic.package_id, windleaf.id);
    assert.equal(diagnostic.package_version, windleaf.version);
    assert.match(diagnostic.file, /pack-1\/region\.json$/);
    assert.equal(diagnostic.pointer, "/routes/0/to");
    assert.equal(diagnostic.reference, "off-map");
    assert.equal(diagnostic.expected, "已登记的地点 ID");
    return true;
  });

  const badPractice = structuredClone(windleaf);
  badPractice.places[1].practices[0].anchor = "missing-stone";
  await assert.rejects(validateRegions(town, badPractice), /实践锚点不存在.*missing-stone/);
});

test("JSON syntax errors include one-based coordinates and schema errors escape pointer tokens", async () => {
  await assert.rejects(validatePackages([{ story: '{\r\n  "title":\r\n  foo\r\n}' }]), error => {
    const [diagnostic] = error.diagnostics;
    assert.equal(diagnostic.code, "content_invalid_json");
    assert.equal(diagnostic.pointer, "");
    assert.equal(diagnostic.line, 3);
    assert.equal(diagnostic.column, 3);
    return true;
  });
  const unknown = await pond(({ story }) => { story.today["tag~/"] = "樟叶"; });
  await assert.rejects(validatePackages([unknown]), error => {
    const [diagnostic] = error.diagnostics;
    assert.equal(diagnostic.code, "content_unknown_field");
    assert.equal(diagnostic.pointer, "/today/tag~0~1");
    return true;
  });
});

test("cross-region replays reject the wrong passage and cannot borrow a practice", async () => {
  const [story, replay] = await Promise.all([readStory("windleaf"), readReplay("windleaf")]);
  const wrongRoute = structuredClone(replay);
  wrongRoute.frames.find(frame => frame.id === "windleaf-crossing").via = "path-windleaf-edge-windleaf-lowland";
  await assert.rejects(validatePackages([{ story, replay: wrongRoute }]), /前序地点与到达地点/);

  const wrongPractice = structuredClone(replay);
  wrongPractice.frames.find(frame => frame.id === "windleaf-crossing").practice = "read-lightleaf";
  await assert.rejects(validatePackages([{ story, replay: wrongPractice }]), /此地点未登记实践/);
  const wrongPose = structuredClone(replay);
  wrongPose.frames.find(frame => frame.id === "wet-reading").cast["wetland-grower-001"].pose = "eat";
  await assert.rejects(validatePackages([{ story, replay: wrongPose }]), /人物的锚点或动作与实践不一致/);
});

test("vehicle stories reject a walking route and an arrival by someone who was not aboard", async () => {
  const [story, replay] = await Promise.all([readStory("harbor"), readReplay("harbor")]);
  const walkingRoute = structuredClone(replay);
  walkingRoute.frames.find(frame => frame.ride).ride.route = "desk-to-shell-wharf";
  await assert.rejects(validatePackages([{ story, replay: walkingRoute }]), /乘车节点须在登记载具的通路/);

  const passengerMissing = structuredClone(replay);
  passengerMissing.frames.find(frame => frame.ride).ride.passengers = ["echo-postcarrier-001"];
  await assert.rejects(validatePackages([{ story, replay: passengerMissing }]), /叙述人须在乘客中/);
});

test("the new journal covers three days and still rejects future pages and mixed versions", async () => {
  const [story, replay] = await Promise.all([readStory("snowline-late-run"), readReplay("snowline-late-run")]);
  const [entry] = await validatePackages([{ story, replay }]);
  const days = entry.story.journal.map(page => entry.replay.frames.find(frame => frame.id === page.frame).dayOffset);
  assert.deepEqual([...new Set(days)], [-2, -1, 0]);

  const future = structuredClone(replay);
  future.frames.push({
    ...future.frames.at(-1), id: "tomorrow", dayOffset: 1, kind: "observation",
    previous: undefined, via: undefined, parcel: undefined, sampleResult: undefined
  });
  const withFuture = structuredClone(story);
  withFuture.journal.at(-1).frame = "tomorrow";
  await assert.rejects(validatePackages([{ story: withFuture, replay: future }]), /story\.json#\/journal\/7\/frame/);

  const v1 = await pond();
  const v2Replay = { ...v1.replay, schema: replay.schema };
  await assert.rejects(validatePackages([{ story: v1.story, replay: v2Replay }]), /content_schema_mismatch.*\/schema/);
});

test("rescheduled trips keep their predecessor and the same parcel through the separate delivery", async () => {
  const [story, replay] = await Promise.all([readStory("snowline-late-run"), readReplay("snowline-late-run")]);
  const changedTrip = structuredClone(replay);
  changedTrip.frames[5].trip.previousTrip = "ordinary-evening-trip";
  await assert.rejects(validatePackages([{ story, replay: changedTrip }]), /content_trip_predecessor_invalid.*\/frames\/5\/trip\/previousTrip/);

  const changedParcel = structuredClone(replay);
  changedParcel.frames[4].parcel.id = "another-bundle";
  await assert.rejects(validatePackages([{ story, replay: changedParcel }]), /content_parcel_mismatch.*\/frames\/4\/parcel\/id/);

  const missingParcel = structuredClone(replay);
  delete missingParcel.frames[5].parcel;
  await assert.rejects(validatePackages([{ story, replay: missingParcel }]), /content_parcel_mismatch.*\/frames\/5\/parcel\/id/);

  const prematureReceipt = structuredClone(replay);
  prematureReceipt.frames[6].parcel.state = "received";
  await assert.rejects(validatePackages([{ story, replay: prematureReceipt }]), /content_parcel_mismatch.*\/frames\/6\/parcel\/id/);
});
