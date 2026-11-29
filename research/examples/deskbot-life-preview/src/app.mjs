import { createNotebook } from "./notebook.mjs";
import { createPortrait } from "./presentation.mjs";
import { describeScene, journalDayLabel, sceneDayLabel, scenePhase } from "./scene-clock.mjs";
import { weather } from "./story-settings.mjs";
import { createTownView } from "./town-view.mjs";
import { places, regionById, regions, stories } from "./world.mjs";

const el = id => document.getElementById(id);
const choice = el("story-choice");
const panel = el("life-page");
const announcement = el("announcement");
const tabs = [...document.querySelectorAll("[data-tab]")];
const regionNav = el("regions");
const placeChoice = el("place-choice");
const returnToStory = el("return-to-story");
const openOverview = el("open-overview");
const mapTools = el("map-tools");
const canvas = el("map-canvas");
const viewOptions = el("view-options");
const viewButtons = [...viewOptions.querySelectorAll("button")];
const mapPlay = el("map-play");
const mapZoom = el("map-zoom");
const mapCompass = el("map-compass");
const mapFree = el("map-free");
const rideControls = el("map-ride");
const rideSlider = el("ride-progress");
const previewTime = el("preview-time");
const previewWeather = el("preview-weather");
const atmosphere = { time: "", weather: "" };
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const touchInput = matchMedia("(pointer: coarse)");

const notebook = createNotebook(panel, handle, reducedMotion);
let portrait;
const town = createTownView({
  canvas,
  container: el("world"),
  labels: el("actor-labels"),
  markers: el("region-markers"),
  fallback: el("map-fallback"),
  reducedMotion,
  openRegion(id) {
    handle("place", id);
    placeChoice.focus({ preventScroll: true });
  },
  viewChanged({ view, playing, zoom, north }) {
    for (const button of viewButtons) button.setAttribute("aria-pressed", String(button.dataset.view === view));
    mapPlay.setAttribute("aria-pressed", String(playing));
    mapPlay.title = playing ? "暂停场景动效" : "播放场景动效";
    mapZoom.textContent = zoom + "%";
    mapCompass.style.setProperty("--north", north + "deg");
    mapFree.hidden = view !== "free";
  }
});

for (const tool of [mapTools, viewOptions, mapCompass, el("map-help")]) tool.hidden = !town.available;
el("zoom-in").addEventListener("click", () => town.zoom(1));
el("zoom-out").addEventListener("click", () => town.zoom(-1));
el("rotate-left").addEventListener("click", () => town.rotate(-1));
el("rotate-right").addEventListener("click", () => town.rotate(1));
el("reset-view").addEventListener("click", () => town.resetView());
mapPlay.addEventListener("click", () => town.togglePlay());
for (const button of viewButtons) button.addEventListener("click", () => town.setView(button.dataset.view));
const orbitButton = viewOptions.querySelector('[data-view="orbit"]');
function updateOrbitPreference() {
  orbitButton.disabled = reducedMotion.matches;
  orbitButton.title = reducedMotion.matches ? "系统已设为减少动态效果" : "沿当前地点慢慢转动镜头";
}
reducedMotion.addEventListener("change", updateOrbitPreference);
updateOrbitPreference();

const panButton = el("map-pan");
function updateGestureHelp() {
  const rotates = panButton.getAttribute("aria-pressed") === "true";
  const drag = rotates ? "旋转" : "平移";
  el("map-help").textContent = touchInput.matches
    ? "单指" + drag + " · 双指移动或缩放"
    : "拖动" + drag + (rotates ? " · 滚轮缩放" : " · Shift 拖动旋转 · 滚轮缩放");
}
panButton.addEventListener("click", () => {
  const rotates = panButton.getAttribute("aria-pressed") !== "true";
  town.setRotateDrag(rotates);
  panButton.setAttribute("aria-pressed", String(rotates));
  updateGestureHelp();
});
touchInput.addEventListener("change", updateGestureHelp);
updateGestureHelp();

const regionButtons = new Map([["overview", openOverview]]);
openOverview.addEventListener("click", () => handle("place", "overview", true));
for (const region of regions) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = region.name;
  button.addEventListener("click", () => handle("place", region.id, true));
  regionButtons.set(region.id, button);
  regionNav.append(button);
}
el("world-count").textContent = regions.length + " 个地区 · " + Object.keys(places).length + " 个地点";
placeChoice.addEventListener("change", () => handle("place", placeChoice.value || listedRegion.id));
returnToStory.addEventListener("click", () => {
  handle("place", currentModel().frame.place);
  (town.available ? canvas : placeChoice).focus({ preventScroll: true });
});
rideSlider.addEventListener("input", () => town.followRide(rideSlider.valueAsNumber / 100));
for (const [id, condition] of Object.entries(weather)) previewWeather.add(new Option(condition.label, id));
for (const [select, key] of [[previewTime, "time"], [previewWeather, "weather"]]) {
  select.addEventListener("change", () => {
    atmosphere[key] = select.value;
    drawMap(currentModel());
  });
}

function reset(entry) {
  const journal = entry.story.journal ?? entry.story.yesterday;
  return {
    story: entry.story,
    replay: entry.replay,
    frames: new Map(entry.replay.frames.map(frame => [frame.id, frame])),
    tab: "now",
    journal,
    entry: journal[0].frame,
    invite: null,
    followed: false,
    wishAnswer: null,
    reasonOpen: false,
    focus: entry.replay.frames.find(frame => frame.id === entry.replay.today).place
  };
}

const startId = new URLSearchParams(location.search).get("story");
const startingStory = stories.find(item => item.story.id === startId)
  ?? stories.find(item => item.story.id === "waterside-letter")
  ?? stories[0];
let state = reset(startingStory);
for (const { story } of stories) choice.add(new Option(story.title, story.id));
choice.value = startingStory.story.id;
choice.addEventListener("change", () => {
  const entry = stories.find(item => item.story.id === choice.value);
  if (!entry) return;
  state = reset(entry);
  document.querySelector(".field-rail").scrollTop = 0;
  try {
    const url = new URL(location.href);
    url.searchParams.set("story", entry.story.id);
    history.replaceState(null, "", url);
  } catch {
    // File URLs can restrict history updates. The story still switches.
  }
  drawAll();
  announce("已翻到《" + state.story.title + "》");
});

for (const tab of tabs) {
  tab.addEventListener("click", () => handle("tab", tab.dataset.tab));
  tab.addEventListener("keydown", event => {
    const available = tabs.filter(item => !item.hidden);
    const index = available.indexOf(tab);
    const destination = {
      ArrowLeft: (index + available.length - 1) % available.length,
      ArrowRight: (index + 1) % available.length,
      Home: 0,
      End: available.length - 1
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    handle("tab", available[destination].dataset.tab);
    available[destination].focus();
  });
}

function currentModel() {
  const journalEntry = state.journal.find(entry => entry.frame === state.entry);
  const invitation = state.story.invitation?.options.find(option => option.id === state.invite);
  const frameForTab = {
    now: state.followed ? invitation?.followUp?.frame : state.replay.today,
    journal: state.entry,
    wish: state.story.wish?.frame
  };
  return {
    ...state,
    frame: state.frames.get(frameForTab[state.tab]),
    journalEntry,
    invitation
  };
}

function announce(copy) {
  announcement.textContent = copy;
}

function revealMap() {
  if (canvas.getBoundingClientRect().bottom > innerHeight || canvas.getBoundingClientRect().top < 0) {
    el("world").scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
  }
}

function handle(type, value, reveal = false) {
  if (type === "reason") {
    state.reasonOpen = value;
    return;
  }

  const focusKey = document.activeElement?.dataset.key;
  if (type === "place") {
    state.focus = value;
    drawMap(currentModel());
    announce(places[value]?.name ?? regionById[value]?.name ?? "世界一览");
    if (reveal) revealMap();
    return;
  }
  if (type === "find-ride") {
    state.focus = currentModel().frame.place;
    drawMap(currentModel());
    town.resetView();
    revealMap();
    rideSlider.focus({ preventScroll: true });
    return;
  }
  if (type === "tab") {
    if (state.tab === value) return;
    const focusWasInNotebook = panel.contains(document.activeElement);
    state.tab = value;
    state.focus = currentModel().frame.place;
    drawAll();
    if (focusWasInNotebook) tabs.find(tab => tab.dataset.tab === value)?.focus({ preventScroll: true });
    return;
  }
  if (type === "entry") {
    const jumpedFromWish = state.tab === "wish";
    state.tab = "journal";
    state.entry = value;
    state.focus = currentModel().frame.place;
    announce(currentModel().journalEntry.title);
    drawAll(jumpedFromWish ? "entry-" + value : focusKey);
    return;
  }
  if (type === "invite") {
    state.invite = value;
    state.followed = false;
    announce(currentModel().invitation.response);
  }
  if (type === "meet") {
    state.followed = value;
    state.focus = currentModel().frame.place;
    announce(value ? currentModel().invitation.followUp.title : state.story.invitation.title);
    drawAll(value ? "back-to-conversation" : "open-follow-up");
    panel.querySelector("h2")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (type === "wish") {
    state.wishAnswer = value;
    announce(value === "try" ? state.story.wish.acceptReply : state.story.wish.deferReply);
  }
  drawAll(focusKey);
}

let listedRegion;
let previousMapFrame;
function drawMap(model) {
  const { frame, focus, story, tab, followed, frames } = model;
  const shownTime = atmosphere.time || frame.time;
  const shownWeather = atmosphere.weather || frame.weather;
  const setting = describeScene(scenePhase(shownTime), shownWeather);
  const isPreview = Boolean(atmosphere.time || atmosphere.weather);
  const clockDay = isPreview ? "天色预览" : sceneDayLabel(frame.dayOffset);
  const clockSymbol = el("weather-symbol");
  clockSymbol.textContent = setting.icon;
  el("scene-date").textContent = clockDay;
  el("scene-time").textContent = shownTime;
  el("scene-weather").textContent = setting.label;

  const period = el("map-period");
  period.hidden = !(tab === "journal" || tab === "wish" || followed);
  period.textContent = tab === "journal" ? journalDayLabel(frame.dayOffset) : tab === "wish" ? sceneDayLabel(frame.dayOffset) : "晚些时候";
  const place = places[focus];
  const region = regionById[place?.regionId ?? focus];
  const placeName = place?.name ?? region?.name ?? "世界一览";
  el("place-name").textContent = placeName;
  el("place-about").textContent = story.places?.[focus]?.about ?? place?.about ?? region?.about
    ?? (region ? region.placeIds.map(id => places[id].name).join(" · ") : regions.map(item => item.name).join(" · "));
  el("place-emblem").dataset.scene = place?.emblem ?? "overview";
  canvas.setAttribute("aria-label", placeName + " · " + clockDay + " " + shownTime + " · " + setting.label);
  for (const [id, button] of regionButtons) button.setAttribute("aria-pressed", String(id === (region?.id ?? "overview")));
  placeChoice.hidden = !region;
  if (listedRegion !== region) {
    listedRegion = region;
    placeChoice.replaceChildren(new Option("地区一览", ""), ...(region?.placeIds ?? []).map(id => new Option(places[id].name, id)));
  }
  placeChoice.value = place?.id ?? "";
  returnToStory.hidden = focus === frame.place;
  rideControls.hidden = !town.available || !frame.ride || focus !== frame.place;
  if (frame !== previousMapFrame && frame.ride) rideSlider.value = Math.round(frame.ride.progress * 100);
  previousMapFrame = frame;

  town.present(frame, focus, frames.get(frame.previous), atmosphere);
}

function drawPlaces(story) {
  const sections = regions.map(region => {
    const section = document.createElement("details");
    section.className = "atlas-region";
    const heading = document.createElement("summary");
    heading.textContent = region.name;
    const cards = document.createElement("div");
    cards.className = "place-grid";
    cards.append(...region.placeIds.map(id => placeCard(places[id], story)));
    section.append(heading, cards);
    return section;
  });
  el("place-cards").replaceChildren(...sections);
}

function placeCard(place, story) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "place-card";
  button.dataset.scene = place.emblem;
  button.addEventListener("click", () => {
    handle("place", place.id, true);
    (town.available ? canvas : placeChoice).focus({ preventScroll: true });
  });
  const emblem = el("place-emblem").cloneNode(true);
  emblem.removeAttribute("id");
  emblem.dataset.scene = place.emblem;
  const text = document.createElement("span");
  const name = document.createElement("strong");
  const note = document.createElement("small");
  name.textContent = place.name;
  note.textContent = story.places?.[place.id]?.wonder ?? place.wonder;
  text.append(name, note);
  const arrow = document.createElement("span");
  arrow.className = "arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  button.append(emblem, text, arrow);
  return button;
}

let previousStory = null;
let portraitAppearance = null;
function drawAll(focusKey) {
  const model = currentModel();
  if (previousStory !== model.story) {
    previousStory = model.story;
    el("story-title").textContent = model.story.title;
    el("story-summary").textContent = model.story.summary;
    el("tab-journal").textContent = model.story.journal ? "这几天的手记" : "昨日手记";
    document.title = model.story.title + " · 雾灯镇";
    drawPlaces(model.story);
  }
  for (const tab of tabs) {
    const active = tab.dataset.tab === model.tab;
    tab.hidden = tab.dataset.tab === "wish" && !model.story.wish;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  notebook.render(model, focusKey);
  if (model.tab === "wish") {
    portrait ??= createPortrait(notebook.image, notebook.fallback);
    if (portraitAppearance !== model.story.wish.appearance) {
      portraitAppearance = model.story.wish.appearance;
      portrait.present(portraitAppearance);
    }
  } else if (portraitAppearance) {
    portraitAppearance = null;
    portrait.clear();
  }
  drawMap(model);
}

drawAll();
