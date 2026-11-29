import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { root } from "../tools/dependencies.mjs";

const artifacts = join(root, "test-artifacts");
const entry = pathToFileURL(join(root, "index.html"));
let browser;

before(async () => {
  browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
  });
  await mkdir(artifacts, { recursive: true });
});

after(async () => {
  await browser?.close();
});

async function withPreview(viewport, visit, options = {}) {
  const page = await browser.newPage({ viewport, locale: "zh-CN", reducedMotion: "reduce", ...options });
  page.setDefaultTimeout(10000);
  const errors = [];
  const network = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", request => {
    if (/^https?:/.test(request.url())) network.push(request.url());
  });
  try {
    await page.goto(entry.href);
    assert.deepEqual(errors, []);
    await page.getByRole("heading", { name: "水边有信", exact: true }).waitFor();
    await visit(page);
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
  } finally {
    await page.close();
  }
}

function capture(page, file) {
  return page.screenshot({ path: join(artifacts, file), fullPage: true, animations: "disabled" });
}

function regionButton(page, name) {
  return page.getByRole("navigation", { name: "地区导航" }).getByRole("button", { name, exact: true });
}

function projectedLabels(page, selector = ".actor-label") {
  return page.locator(selector).evaluateAll(async labels => {
    // Interactions schedule a render, which updates the projected positions.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return labels.filter(label => !label.hidden && !label.parentElement.hidden).map(label => ({
      name: label.textContent,
      left: label.style.left,
      top: label.style.top
    }));
  });
}

function colorsIn(image) {
  const { width, height, data } = PNG.sync.read(image);
  const colors = new Set();
  for (let y = 0; y < height; y += 7) {
    for (let x = 0; x < width; x += 7) {
      const p = (y * width + x) * 4;
      colors.add((data[p] << 16) | (data[p + 1] << 8) | data[p + 2]);
    }
  }
  return colors.size;
}

test("desktop map pans, zooms, rotates and restores the selected view", { timeout: 40000 }, async () => {
  await withPreview({ width: 1440, height: 940 }, async page => {
    const canvas = page.locator("#map-canvas");
    const tools = page.getByRole("group", { name: "地图视角" });
    const button = name => tools.getByRole("button", { name, exact: true });
    const views = page.getByRole("group", { name: "镜头取景" });
    const locations = page.getByRole("combobox", { name: "选择地点" });
    assert(colorsIn(await canvas.screenshot()) > 100);
    const initial = await projectedLabels(page);
    assert(initial.length > 0, "residents are visible on the map");

    const bounds = await canvas.boundingBox();
    assert(bounds, "map canvas has visible bounds");
    const start = { x: bounds.x + bounds.width * 0.45, y: bounds.y + bounds.height * 0.60 };
    async function drag(button = "left") {
      await page.mouse.move(start.x, start.y);
      await page.mouse.down({ button });
      await page.mouse.move(start.x + 96, start.y - 30, { steps: 6 });
      await page.mouse.up({ button });
    }
    async function checkViewChange(label, action) {
      await action();
      const changed = await projectedLabels(page);
      assert.notDeepEqual(changed, initial, label + " changes the projected positions");
      await button("还原视角").click();
      assert.deepEqual(await projectedLabels(page), initial, "restore view after " + label);
      return changed;
    }

    await checkViewChange("the zoom button", () => button("放大地图").click());
    await checkViewChange("the rotation button", () => button("向右转动地图").click());
    await checkViewChange("the arrow key", () => canvas.press("ArrowRight"));
    await checkViewChange("the zoom shortcut", () => canvas.press("Equal"));
    await checkViewChange("the mouse wheel", async () => {
      await page.mouse.move(start.x, start.y);
      await page.mouse.wheel(0, 240);
    });
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    const panned = await checkViewChange("left drag", () => drag());
    const rotated = await checkViewChange("right drag", () => drag("right"));
    const shiftRotated = await checkViewChange("Shift drag", async () => {
      await page.keyboard.down("Shift");
      try {
        await drag();
      } finally {
        await page.keyboard.up("Shift");
      }
    });
    assert.notDeepEqual(rotated, panned, "rotation and pan give distinct views");
    assert.deepEqual(shiftRotated, rotated, "both rotation gestures give the same view");
    await button("拖动旋转").click();
    assert.equal(await button("拖动旋转").getAttribute("aria-pressed"), "true");
    assert.deepEqual(await checkViewChange("rotate drag mode", () => drag()), rotated);
    await button("拖动旋转").click();
    assert.equal(await views.getByRole("button", { name: "环看" }).isDisabled(), true);
    assert.equal(await button("场景动效").getAttribute("aria-pressed"), "false");
    await checkViewChange("the bird's-eye preset", () => views.getByRole("button", { name: "俯瞰" }).click());

    await locations.selectOption("warm-pot-courtyard");
    await page.getByRole("heading", { name: "暖锅小院", exact: true }).waitFor();
    assert.notDeepEqual(await projectedLabels(page), initial, "choosing another place reframes the map");
    await locations.selectOption("echo-waterside");
    assert.deepEqual(await projectedLabels(page), initial, "returning to the water restores its view");
    assert.equal(await page.locator("#scene-time").textContent(), "08:40");
  });
});

test("orbit and notebook transitions keep their own clocks", { timeout: 40000 }, async () => {
  await withPreview({ width: 1440, height: 900 }, async page => {
    const play = page.getByRole("button", { name: "场景动效" });
    const orbit = page.getByRole("button", { name: "环看", exact: true });
    const clock = page.locator("#scene-time");
    const canvas = page.locator("#map-canvas");
    const compass = page.locator("#map-compass");
    const angle = () => compass.evaluate(element => element.style.getPropertyValue("--north"));
    const waitForTurn = start => page.waitForFunction(
      heading => document.getElementById("map-compass").style.getPropertyValue("--north") !== heading,
      start
    );

    assert.equal(await play.getAttribute("aria-pressed"), "true");
    await orbit.click();
    assert.equal(await orbit.getAttribute("aria-pressed"), "true");
    await waitForTurn(await angle());
    await canvas.press("Space");
    assert.equal(await play.getAttribute("aria-pressed"), "false");
    assert.equal(await orbit.getAttribute("aria-pressed"), "true");
    await page.waitForFunction(async () => {
      const label = document.querySelector(".actor-label[data-primary='true']");
      const start = label.style.cssText;
      for (let frame = 0; frame < 3; frame++) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        if (label.style.cssText !== start) return false;
      }
      return true;
    });
    assert.equal(await clock.textContent(), "08:40");

    const paused = await angle();
    await play.click();
    await waitForTurn(paused);
    await canvas.press("ArrowRight");
    await page.locator("#map-free").waitFor();
    assert.equal(await orbit.getAttribute("aria-pressed"), "false");
    assert.equal(await clock.textContent(), "08:40");

    const journal = page.getByRole("tab", { name: "昨日手记" });
    const durations = await journal.evaluate(tab => {
      tab.click();
      return document.getElementById("life-page").getAnimations().map(animation => animation.effect.getTiming().duration);
    });
    assert.deepEqual(durations, [200]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => document.querySelector('[data-view="orbit"]').disabled);
    assert.equal(await play.getAttribute("aria-pressed"), "false");
    const animationCount = await page.getByRole("tab", { name: "此刻", exact: true }).evaluate(tab => {
      tab.click();
      return document.getElementById("life-page").getAnimations().length;
    });
    assert.equal(animationCount, 0);
  }, { reducedMotion: "no-preference" });
});

test("the original stories follow the recorded time, choices and results", { timeout: 45000 }, async () => {
  await withPreview({ width: 1440, height: 940 }, async page => {
    const tab = name => page.getByRole("tab", { name, exact: true });
    const button = name => page.getByRole("button", { name, exact: true });
    const time = page.locator("#scene-time");
    const scene = page.locator("#world");
    await capture(page, "waterside-day.png");

    await button("那我们现在就去水边？").click();
    assert.equal(await page.getByText("这会儿先去吃早饭", { exact: true }).count(), 1);
    assert.equal(await button("晚些回来看看").count(), 0);
    assert.equal(await time.textContent(), "08:40");

    await button("等你吃完，一起看看水痕？").click();
    await button("晚些回来看看").click();
    await page.getByRole("heading", { name: "吃过早饭，喵呜真的来了" }).waitFor();
    assert.equal(await time.textContent(), "09:32");
    await button("回看刚才的对话").click();
    assert.equal(await time.textContent(), "08:40");

    await tab("昨日手记").click();
    assert.equal(await scene.getAttribute("data-phase"), "day");
    assert.equal(await page.locator("#scene-weather").textContent(), "细雨");
    await page.getByRole("button", { name: /18:47.*最后一碗汤/ }).click();
    assert.equal(await time.textContent(), "18:47");
    assert.equal(await scene.getAttribute("data-phase"), "dusk");
    assert.equal(await page.locator("#scene-weather").textContent(), "暮色");
    await capture(page, "supper-dusk.png");

    await tab("新的念头").click();
    const portrait = page.getByRole("img", { name: /喵呜与荷叶青蛙/ });
    await portrait.focus();
    const portraitBefore = await portrait.screenshot();
    assert(colorsIn(portraitBefore) > 65);
    await page.keyboard.press("ArrowRight");
    assert(!(await portrait.screenshot()).equals(portraitBefore), "the portrait rotates with the arrow key");
    await page.locator(".wish-reason summary").click();
    await page.getByRole("button", { name: /15:38.*松了一寸绳/ }).click();
    assert.equal(await tab("昨日手记").getAttribute("aria-selected"), "true");
    assert.equal(await time.textContent(), "15:38");
    assert.equal(await page.locator(".journal-entry").getByText(/换了个结/).count(), 1);

    await tab("新的念头").click();
    await button("先和苔团商量怎么试。").click();
    assert.equal(await button("先和苔团商量怎么试。").getAttribute("aria-pressed"), "true");
    await button("你可以再想几天。").click();
    assert.equal(await button("你可以再想几天。").getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".wish-actions + blockquote").getByText(/那块干木头/).count(), 1);
    await capture(page, "waterside-wish.png");

    await page.selectOption("#story-choice", "bowl-for-later");
    await page.getByRole("heading", { name: "晚饭留一碗", exact: true }).waitFor();
    assert.equal(await time.textContent(), "17:42");
    await button("这就把汤端给苔团？").click();
    assert.equal(await button("晚些回来看看").count(), 0);
    await button("你忙完，我们一起尝一口？").click();
    await button("晚些回来看看").click();
    await page.getByRole("heading", { name: "汤还差一会儿，碗已经摆好了" }).waitFor();
    assert.equal(await time.textContent(), "18:10");
    assert.match(await page.locator(".voice").innerText(), /再焖一会儿/);

    await tab("昨日手记").click();
    await page.getByRole("button", { name: /16:26.*第一锅太苦/ }).click();
    assert.equal(await scene.getAttribute("data-phase"), "day");
    assert.equal(await page.locator(".journal-entry").getByText(/不适合端上桌/).count(), 1);
    await page.getByRole("button", { name: /19:08.*还有人没回家/ }).click();
    assert.equal(await scene.getAttribute("data-phase"), "night");
    await capture(page, "supper-night.png");
    await tab("新的念头").click();
    assert(colorsIn(await page.getByRole("img", { name: /喵呜与灶边厨师/ }).screenshot()) > 65);

    await page.selectOption("#story-choice", "rain-at-the-window");
    assert.equal(await page.getByRole("tab").count(), 2);
    assert.equal(await page.getByRole("heading", { name: "窗台留着几颗雨" }).count(), 1);
    assert.equal(await page.locator(".invite").count(), 0);
    await tab("昨日手记").click();
    assert.equal(await time.textContent(), "16:08");
    const dedicatedStory = new URL(entry);
    dedicatedStory.searchParams.set("story", "rain-at-the-window");
    await page.goto(dedicatedStory.href);
    assert.equal(await page.getByRole("heading", { name: "窗台留着几颗雨" }).count(), 1);
    assert.equal(await tab("此刻").getAttribute("aria-selected"), "true");
  });
});

test("a cross-region journal links paths and repeated practice to the map", { timeout: 35000 }, async () => {
  await withPreview({ width: 1440, height: 940 }, async page => {
    const locations = page.getByRole("combobox", { name: "选择地点" });
    const place = page.locator("#place-name");
    const canvas = page.locator("#map-canvas");
    const journal = page.locator(".journal-entry");
    await page.selectOption("#story-choice", "light-on-the-leaf");
    assert.equal(await place.textContent(), "林间低地");
    assert.equal(await regionButton(page, "风语林").getAttribute("aria-pressed"), "true");
    await page.getByRole("heading", { name: "苔团把昨天那一页翻出来了" }).waitFor();
    assert.match(await page.locator("#life-page .context-line").innerText(), /光叶测记/);
    const lowland = await projectedLabels(page);
    assert.equal(lowland.some(({ name }) => name === "锅粒"), false);
    assert(colorsIn(await canvas.screenshot()) > 100);
    await capture(page, "windleaf-lowland.png");

    await regionButton(page, "全域地图").click();
    assert.equal(await place.textContent(), "世界一览");
    assert.equal(await locations.isVisible(), false);
    const overview = await projectedLabels(page, ".region-marker");
    assert.deepEqual(overview.map(item => item.name).sort(), ["极光雪境", "泡泡海港", "雾灯镇", "风语林"].sort());
    await capture(page, "world-overview.png");
    await page.locator(".region-markers").getByRole("button", { name: "雾灯镇", exact: true }).click();
    assert.equal(await place.textContent(), "雾灯镇");
    assert.equal(await locations.inputValue(), "");
    assert.equal(await locations.locator("option").count(), 11);
    await capture(page, "morrowmere-overview.png");
    await locations.selectOption("echo-waterside");
    assert.equal(await place.textContent(), "回声水岸");

    await page.getByRole("tab", { name: "昨日手记" }).click();
    assert.equal(await place.textContent(), "回声水岸");
    await page.getByRole("button", { name: /16:14.*木板路走到了头/ }).click();
    assert.equal(await place.textContent(), "风语林缘");
    assert.equal(await regionButton(page, "风语林").getAttribute("aria-pressed"), "true");
    assert.equal(await journal.locator(".journey").textContent(), "逆光林地 → 风语林缘");
    assert.equal(await page.locator("#scene-weather").textContent(), "细雨");
    await projectedLabels(page);
    await capture(page, "windleaf-crossing.png");

    await page.getByRole("button", { name: /16:27.*雨里的折痕/ }).click();
    assert.equal(await place.textContent(), "林间低地");
    assert.match(await journal.locator(".context-line").textContent(), /光叶测记/);
    assert.equal(await journal.locator(".journey").count(), 0);
    await page.getByRole("tab", { name: "此刻", exact: true }).click();
    assert.equal(await page.locator("#scene-time").textContent(), "10:27");
    assert.equal(await page.locator("#scene-weather").textContent(), "雨过天青");
  });
});

test("the two vehicles follow their routes and the atmosphere controls keep journal time", { timeout: 50000 }, async () => {
  await withPreview({ width: 1440, height: 940 }, async page => {
    const canvas = page.locator("#map-canvas");
    const journal = page.locator(".journal-entry");
    const time = page.locator("#scene-time");
    const world = page.locator("#world");
    const slider = page.getByRole("slider", { name: "看沿途" });
    const yesterday = page.getByRole("tab", { name: "昨日手记" });

    await page.selectOption("#story-choice", "button-in-the-tide");
    await yesterday.click();
    await page.getByRole("button", { name: /17:38.*风把话吹回来了/ }).click();
    assert.match(await journal.locator(".journey").textContent(), /贝壳浮舟 · 去泡泡湖/);
    assert.equal(await slider.inputValue(), "47");
    assert.deepEqual((await projectedLabels(page)).map(label => label.name), ["波果、喵呜"]);
    const harbor = await canvas.screenshot();
    assert(colorsIn(harbor) > 100);
    await capture(page, "harbor-skiff.png");
    await slider.press("Home");
    assert.equal(await slider.inputValue(), "0");
    assert.equal(await time.textContent(), "17:38");
    await projectedLabels(page);
    assert(!(await canvas.screenshot()).equals(harbor), "moving along the water route changes the visible scene");
    await slider.press("End");
    assert.equal(await slider.inputValue(), "100");
    await projectedLabels(page);
    await canvas.screenshot({ path: join(artifacts, "harbor-landing.png") });
    await page.getByRole("button", { name: /17:51.*湖边的白石/ }).click();
    assert.equal(await slider.count(), 0);
    assert.equal(await page.locator("#place-name").textContent(), "泡泡湖");
    assert.match(await journal.locator(".context-line").textContent(), /听泡泡里的响声/);
    await projectedLabels(page);
    await canvas.screenshot({ path: join(artifacts, "bubble-lake.png") });

    await page.selectOption("#story-choice", "a-lantern-past-the-snowline");
    await yesterday.click();
    await page.getByRole("button", { name: /18:31.*雪先落在车灯/ }).click();
    assert.match(await journal.locator(".journey").textContent(), /林叶邮车 · 去雪线中转站/);
    assert.equal(await slider.inputValue(), "66");
    assert.equal(await world.getAttribute("data-weather"), "snow");
    await projectedLabels(page);
    await capture(page, "snowline-cart.png");
    await slider.press("End");
    assert.equal(await slider.inputValue(), "100");
    await page.getByRole("button", { name: /19:18.*星灯邮局收下/ }).click();
    assert.equal(await page.locator("#place-name").textContent(), "星灯邮局");
    assert.equal(await world.getAttribute("data-phase"), "night");
    assert.equal(await page.locator("#scene-weather").textContent(), "入夜 · 细雪");
    await projectedLabels(page);
    const snowyNight = await canvas.screenshot();
    await capture(page, "starlamp-snow.png");

    await page.locator(".atmosphere summary").click();
    await page.locator("#preview-time").selectOption("12:00");
    await page.locator("#preview-weather").selectOption("clear");
    assert.equal(await world.getAttribute("data-phase"), "day");
    assert.equal(await world.getAttribute("data-weather"), "clear");
    assert.equal(await page.locator("#scene-date").textContent(), "天色预览");
    assert.equal(await page.getByRole("button", { name: /19:18.*星灯邮局收下/ }).getAttribute("aria-pressed"), "true");
    await projectedLabels(page);
    assert(!(await canvas.screenshot()).equals(snowyNight), "time and weather change the rendered map");
    await page.locator("#preview-time").selectOption("");
    await page.locator("#preview-weather").selectOption("");
    assert.equal(await time.textContent(), "19:18");
    assert.equal(await world.getAttribute("data-weather"), "snow");
  });
});

test("a town practice leads back from the maker's wish to its workshop memory", { timeout: 36000 }, async () => {
  await withPreview({ width: 1440, height: 940 }, async page => {
    await page.selectOption("#story-choice", "a-tray-for-the-road");
    await page.getByRole("tab", { name: "昨日手记" }).click();
    assert.equal(await page.locator("#place-name").textContent(), "低语集市");
    await projectedLabels(page);
    await capture(page, "whisper-market.png");
    await page.getByRole("tab", { name: "新的念头" }).click();
    const portrait = page.getByRole("img", { name: /喵呜与工坊学徒/ });
    assert(colorsIn(await portrait.screenshot()) > 65);
    await page.locator(".wish-reason summary").click();
    await page.getByRole("button", { name: /15:00.*扣扣让喵呜/ }).click();
    assert.equal(await page.locator("#place-name").textContent(), "零件屋");
    assert.match(await page.locator(".journal-entry .context-line").textContent(), /做一只育苗托盘/);
    assert.equal(await page.locator(".journal-entry .journey").textContent(), "雾灯广场 → 零件屋");
    await projectedLabels(page);
    await capture(page, "workshop-practice.png");
  });
});

test("the late run keeps three days, the weather delay and the delivery in sync", { timeout: 50000 }, async () => {
  await withPreview({ width: 1440, height: 940 }, async page => {
    const canvas = page.locator("#map-canvas");
    const journal = page.locator(".journal-entry");
    const parcel = journal.locator(".parcel-note");
    const days = page.getByRole("group", { name: "手记日期" });
    const slider = page.getByRole("slider", { name: "看沿途" });
    const place = page.locator("#place-name");
    const world = page.locator("#world");
    const button = name => page.getByRole("button", { name });

    await page.selectOption("#story-choice", "snowline-late-run");
    await page.getByRole("heading", { name: "这一回，邮局盖了章" }).waitFor();
    assert.equal(await place.textContent(), "星灯邮局");
    await button("翻翻这几天的手记").click();
    assert.equal(await place.textContent(), "暖锅小院");
    assert.equal(await days.getByRole("button", { name: "前天", exact: true }).getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#scene-date").textContent(), "前天");

    await button(/18:21.*晚班照常过桥/).click();
    assert.equal(await slider.inputValue(), "43");
    assert.deepEqual((await projectedLabels(page)).map(label => label.name), ["阿尺"]);

    await days.getByRole("button", { name: "昨天", exact: true }).click();
    assert.equal(await place.textContent(), "潮痕旧路");
    assert.equal(await world.getAttribute("data-weather"), "heavy-snow");
    assert.match(await journal.locator(".journey").textContent(), /明天 17:00 再看路况/);
    assert.equal(await parcel.textContent(), "包裹留在潮痕旧路");
    assert.equal(await slider.count(), 0);
    await projectedLabels(page);
    assert(colorsIn(await canvas.screenshot()) > 100);

    await button(/18:37.*喵呜把灯往里挪了半步/).click();
    assert.match(await journal.locator(".context-line").textContent(), /把灯挂到檐下/);
    assert.equal(await parcel.textContent(), "包裹留在潮痕旧路");
    await projectedLabels(page);
    await capture(page, "snowline-late-run-snow.png");

    await days.getByRole("button", { name: "今天", exact: true }).click();
    assert.equal(await parcel.textContent(), "包裹随林叶邮车在路上");
    assert.equal(await slider.inputValue(), "36");
    await slider.press("End");
    assert.equal(await page.locator("#scene-time").textContent(), "18:23");
    assert.equal(await parcel.textContent(), "包裹随林叶邮车在路上");

    await button(/18:42.*先卸在中转站/).click();
    assert.equal(await place.textContent(), "雪线中转站");
    assert.equal(await parcel.textContent(), "包裹已卸在雪线中转站");
    assert.equal(await slider.count(), 0);
    await button(/19:06.*回执上的印泥还没干/).click();
    assert.equal(await place.textContent(), "星灯邮局");
    assert.equal(await parcel.textContent(), "星灯邮局已签收包裹");
    assert.equal(await world.getAttribute("data-phase"), "night");
    await projectedLabels(page);
    await capture(page, "snowline-late-run-receipt.png");
  });
});

test("the phone map responds to touch and keeps the notebook usable", { timeout: 35000 }, async () => {
  await withPreview({ width: 390, height: 844 }, async page => {
    const assertNoHorizontalOverflow = async () => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    };
    await assertNoHorizontalOverflow();
    assert.equal(await page.locator("#map-help").textContent(), "单指平移 · 双指移动或缩放");
    const canvas = page.locator("#map-canvas");
    assert(colorsIn(await canvas.screenshot()) > 100);
    await capture(page, "mobile-day.png");
    const locations = page.getByRole("combobox", { name: "选择地点" });
    await locations.selectOption("warm-pot-courtyard");
    await page.getByRole("heading", { name: "暖锅小院", exact: true }).waitFor();
    const initial = await projectedLabels(page);
    assert(initial.length > 0, "residents are visible after choosing a place");
    const bounds = await canvas.boundingBox();
    assert(bounds, "map canvas has visible bounds on the phone");
    const start = { x: Math.round(bounds.x + bounds.width / 2), y: Math.round(bounds.y + bounds.height / 2) };
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.synthesizeScrollGesture", {
      ...start, xDistance: 68, yDistance: 35, speed: 320,
      gestureSourceType: "touch", preventFling: true
    });
    assert.notDeepEqual(await projectedLabels(page), initial, "one finger pans the map");
    assert.equal(await page.evaluate(() => window.scrollY), scrollBefore);

    const tools = page.getByRole("group", { name: "地图视角" });
    const reset = tools.getByRole("button", { name: "还原视角", exact: true });
    await reset.tap();
    assert.deepEqual(await projectedLabels(page), initial, "restore the location after touch panning");
    await tools.getByRole("button", { name: "缩小地图", exact: true }).tap();
    const zoomed = await projectedLabels(page);
    assert.notDeepEqual(zoomed, initial, "the touch zoom button changes the view");
    await tools.getByRole("button", { name: "向左转动地图", exact: true }).tap();
    assert.notDeepEqual(await projectedLabels(page), zoomed, "the touch rotation button changes the view");
    await reset.tap();
    assert.deepEqual(await projectedLabels(page), initial, "restore the location after zoom and rotation");
    await canvas.scrollIntoViewIfNeeded();
    const pinchBounds = await canvas.boundingBox();
    const pinchCenter = { x: pinchBounds.x + pinchBounds.width / 2, y: pinchBounds.y + pinchBounds.height / 2 };
    const point = (id, offset) => ({ id, x: pinchCenter.x + offset, y: pinchCenter.y });
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(1, -38), point(2, 38)] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(1, -65), point(2, 65)] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForFunction(() => parseInt(document.getElementById("map-zoom").textContent, 10) > 100);
    await reset.tap();
    await page.getByRole("tab", { name: "新的念头", exact: true }).tap();
    await page.getByRole("heading", { name: "想试试住得离水更近" }).waitFor();
    await assertNoHorizontalOverflow();

    await page.selectOption("#story-choice", "light-on-the-leaf");
    assert.equal(await regionButton(page, "风语林").getAttribute("aria-pressed"), "true");
    assert(colorsIn(await canvas.screenshot()) > 100);
    await assertNoHorizontalOverflow();
    await capture(page, "mobile-windleaf.png");
    await regionButton(page, "雾灯镇").tap();
    await locations.selectOption("echo-waterside");
    await page.getByRole("heading", { name: "回声水岸", exact: true }).waitFor();
    await assertNoHorizontalOverflow();
    await regionButton(page, "全域地图").tap();
    assert.equal((await projectedLabels(page, ".region-marker")).length, 4);
    await capture(page, "mobile-world-overview.png");
    await regionButton(page, "极光雪境").tap();
    assert.equal(await regionButton(page, "极光雪境").getAttribute("aria-pressed"), "true");
    await locations.selectOption("starlamp-post");
    await assertNoHorizontalOverflow();
    await page.selectOption("#story-choice", "a-lantern-past-the-snowline");
    await page.getByRole("tab", { name: "昨日手记" }).tap();
    await page.getByRole("button", { name: /18:31.*雪先落在车灯/ }).tap();
    await page.getByRole("button", { name: "在地图上看沿途" }).tap();
    await page.getByRole("slider", { name: "看沿途" }).waitFor();
    await assertNoHorizontalOverflow();

    await page.selectOption("#story-choice", "snowline-late-run");
    await page.getByRole("tab", { name: "这几天的手记", exact: true }).tap();
    await page.getByRole("group", { name: "手记日期" }).getByRole("button", { name: "昨天", exact: true }).tap();
    assert.equal(await page.locator(".parcel-note").textContent(), "包裹留在潮痕旧路");
    await assertNoHorizontalOverflow();
    await capture(page, "snowline-late-run-mobile.png");
  }, { isMobile: true, hasTouch: true });
});
