import assert from "node:assert/strict";
import test from "node:test";
import { describeScene, sceneLight, scenePhase } from "../src/scene-clock.mjs";

test("local dawn and dusk use the same boundary as the canonical world", () => {
  assert.equal(scenePhase("05:29"), "night");
  assert.equal(scenePhase("05:30"), "dawn");
  assert.equal(scenePhase("06:59"), "dawn");
  assert.equal(scenePhase("07:00"), "day");
  assert.equal(scenePhase("17:29"), "day");
  assert.equal(scenePhase("17:30"), "dusk");
  assert.equal(scenePhase("18:59"), "dusk");
  assert.equal(scenePhase("19:00"), "night");
});

test("rain keeps its own weather while the scene moves into evening", () => {
  assert.deepEqual(describeScene("dusk", "rain"), { label: "暮色 · 细雨", icon: "☂" });
  assert.deepEqual(describeScene("night", "clear"), { label: "入夜", icon: "☾" });
});

test("light follows the scene clock before considering weather", () => {
  assert.equal(sceneLight("night", "rain"), sceneLight("night", "clear"));
  assert.notDeepEqual(sceneLight("dawn", "rain"), sceneLight("night", "rain"));
});
