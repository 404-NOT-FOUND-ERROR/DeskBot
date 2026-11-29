import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { connectMapControls, createMapCamera } from "./map-camera.mjs";
import { buildScenery } from "./scenery.mjs";
import { group, shadow } from "./terrain.mjs";
import { createRenderer, makeFigure } from "./presentation.mjs";
import { bounds, places, regionById, regions } from "./world.mjs";
import { protagonistId, residents } from "./story-settings.mjs";
import { sceneLight, scenePhase } from "./scene-clock.mjs";
import { buildWeather } from "./scenes/weather.mjs";

function batchScenery(root, animatedRoots) {
  root.updateWorldMatrix(true, true);
  const toLocal = root.matrixWorld.clone().invert();
  const matrix = new THREE.Matrix4();
  const skip = new Set(animatedRoots);
  const groups = new Map();
  function collect(object) {
    if (skip.has(object)) return;
    if (object.isMesh && !Array.isArray(object.material) && !object.material.transparent) {
      const list = groups.get(object.material) ?? [];
      list.push(object);
      groups.set(object.material, list);
    }
    for (const child of object.children) collect(child);
  }
  collect(root);

  for (const [material, parts] of groups) {
    if (parts.length < 3) continue;
    const geometry = parts.map(({ geometry, matrixWorld }) => {
      const view = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      view.deleteAttribute("uv");
      return view.applyMatrix4(matrix.multiplyMatrices(toLocal, matrixWorld));
    });
    const merged = mergeGeometries(geometry);
    for (const view of geometry) view.dispose();
    if (!merged) continue;
    root.add(new THREE.Mesh(merged, material));
    for (const part of parts) part.removeFromParent();
  }
}

const width = bounds.maxX - bounds.minX;
const depth = bounds.maxZ - bounds.minZ;

export function createTownView({ canvas, container, labels, markers, fallback, reducedMotion, openRegion, viewChanged }) {
  let renderer;
  try {
    renderer = createRenderer(canvas);
  } catch {
    canvas.hidden = true;
    fallback.hidden = false;
    return {
      available: false, present() {}, zoom() {}, rotate() {}, resetView() {}, followRide() {},
      setView() {}, togglePlay() {}, setRotateDrag() {}
    };
  }

  const scene = new THREE.Scene();
  const distance = Math.max(1, width / 45, depth / 35);
  const mapCamera = createMapCamera(renderer, container, bounds);
  const { camera } = mapCamera;
  const lightDuration = Number.parseFloat(getComputedStyle(container).getPropertyValue("--atmosphere-motion")) / 1000;
  const ambient = new THREE.HemisphereLight();
  const dayLight = new THREE.DirectionalLight();
  const rim = new THREE.DirectionalLight(0xe9edce, 0.48);
  dayLight.position.set(-7, 13, 8);
  rim.position.set(10, 10, -8);
  scene.add(ambient, dayLight, rim);

  const objects = buildScenery(scene);
  for (const { root, animatedRoots } of objects.batches) batchScenery(root, animatedRoots);
  const weatherEffects = buildWeather(scene, bounds, distance);
  const actors = new Map();
  const rideLabel = document.createElement("span");
  rideLabel.className = "actor-label";
  rideLabel.hidden = true;
  labels.append(rideLabel);
  const regionLabels = regions.map(region => {
    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = "region-marker";
    marker.dataset.layout = region.layout;
    marker.textContent = region.name;
    marker.addEventListener("click", () => openRegion(region.id));
    markers.append(marker);
    const [x, z] = region.origin;
    return { marker, x, z };
  });

  function createActor(id) {
    const index = Object.keys(residents).indexOf(id);
    const figure = makeFigure(id, index + 1);
    const scale = id === protagonistId ? 0.78 : 0.70;
    figure.group.scale.setScalar(scale);
    figure.group.position.y = -0.43 * scale;
    const pedestal = group(scene);
    shadow(pedestal, 0.11, 0.025, 0.14, 0.63, 0.48);
    pedestal.add(figure.group);
    const label = document.createElement("span");
    label.className = "actor-label";
    label.dataset.primary = String(id === protagonistId);
    label.textContent = residents[id].name;
    labels.append(label);
    const actor = { figure, pedestal, label };
    actors.set(id, actor);
    return actor;
  }

  const labelPosition = new THREE.Vector3();
  let frame = null;
  let previous = null;
  let rideProgress = 0;
  let phase = null;
  let weather = null;
  let focus = "overview";
  let rotateDrag = false;
  let playing = !reducedMotion.matches;
  let animationTime = 1.46;
  let lastTimestamp;
  let request = 0;
  let inViewport = true;
  let painted = false;
  let lastView = "";
  let lightTarget;
  let lightChange;
  let night = 0;

  function setLight() {
    const next = sceneLight(phase, weather);
    if (next === lightTarget) return;
    lightTarget = next;
    lightChange = {
      elapsed: 0,
      sky: ambient.color.clone(),
      ground: ambient.groundColor.clone(),
      sun: dayLight.color.clone(),
      toSky: new THREE.Color(next[0]),
      toGround: new THREE.Color(next[1]),
      toSun: new THREE.Color(next[2]),
      ambientPower: ambient.intensity,
      sunPower: dayLight.intensity,
      night
    };
  }

  function updateLight(seconds, instant) {
    if (!lightChange) return;
    lightChange.elapsed += seconds;
    const progress = instant ? 1 : Math.min(1, lightChange.elapsed / lightDuration);
    const mix = progress * progress * (3 - 2 * progress);
    ambient.color.copy(lightChange.sky).lerp(lightChange.toSky, mix);
    ambient.groundColor.copy(lightChange.ground).lerp(lightChange.toGround, mix);
    dayLight.color.copy(lightChange.sun).lerp(lightChange.toSun, mix);
    ambient.intensity = THREE.MathUtils.lerp(lightChange.ambientPower, lightTarget[3], mix);
    dayLight.intensity = THREE.MathUtils.lerp(lightChange.sunPower, lightTarget[4], mix);
    night = THREE.MathUtils.lerp(lightChange.night, lightTarget[5], mix);
    if (progress === 1) lightChange = null;
  }

  function projectLabel(label, x, y, z) {
    labelPosition.set(x, y, z).project(camera);
    const visible = Math.abs(labelPosition.x) < 0.94 && Math.abs(labelPosition.y) < 0.90
      && labelPosition.z > -1 && labelPosition.z < 1;
    label.hidden = !visible;
    if (visible) {
      label.style.left = (labelPosition.x * 50 + 50) + "%";
      label.style.top = (50 - labelPosition.y * 50) + "%";
    }
  }

  function placeActors(time, riders) {
    for (const [id, { pedestal, label }] of actors) {
      if (!Object.hasOwn(frame.cast, id)) {
        pedestal.visible = false;
        label.hidden = true;
      }
    }
    for (const [id, actor] of Object.entries(frame.cast)) {
      const { figure, pedestal, label } = actors.get(id) ?? createActor(id);
      const seat = riders.get(id);
      const [x, y, z, angle] = seat ?? places[actor.place ?? frame.place].anchors[actor.anchor];
      const walking = !seat && actor.pose === "travel";
      const animatedWalk = walking && !reducedMotion.matches;
      const step = animatedWalk ? Math.sin(time * 2.1) * 0.24 : 0;
      pedestal.visible = true;
      pedestal.position.set(x + step, y, z);
      figure.group.rotation.y = angle;
      for (const [index, limb] of Object.values(figure.limbs).entries()) {
        limb.rotation.x = animatedWalk ? Math.sin(time * 6 + index * Math.PI) * 0.25 : 0;
      }
      const pose = seat ? "idle" : actor.pose === "cook" ? "craft" : actor.pose;
      figure.updateLife(time, pose, walking, reducedMotion.matches, night);
      if (focus === "overview" || seat) label.hidden = true;
      else projectLabel(label, x + step, y + (id === protagonistId ? 2.28 : 2.13), z);
    }
    if (focus === "overview" || !frame.ride) {
      rideLabel.hidden = true;
      return;
    }
    const center = objects.rideCenter(frame.ride, frame.place, rideProgress);
    projectLabel(rideLabel, center.x, center.y + 3.55, center.z);
  }

  const render = timestamp => {
    request = 0;
    if (!frame || !inViewport || document.hidden) {
      lastTimestamp = undefined;
      return;
    }
    const seconds = Math.min(0.06, (timestamp - (lastTimestamp ?? timestamp - 1000 / 60)) / 1000);
    lastTimestamp = timestamp;
    const instant = !painted || reducedMotion.matches;
    if (playing) animationTime += seconds;
    if (mapCamera.update(seconds, { instant, playing: playing && !reducedMotion.matches, dragging: controls.dragging })) {
      updateLight(seconds, instant);
      objects.update(frame.scene, { time: animationTime, night, phase, weather });
      weatherEffects.present(weather, animationTime);
      const at = frame.ride ? rideProgress : 1;
      const riders = objects.placeVehicles(frame, previous, at, animationTime);
      placeActors(animationTime, riders);
      if (focus === "overview") {
        for (const { marker, x, z } of regionLabels) projectLabel(marker, x, 5.7, z);
      }
      renderer.render(scene, camera);
      painted = true;
    }
    updateView();
    if (playing || mapCamera.needsFrame || lightChange) schedule();
    else lastTimestamp = undefined;
  };
  function schedule() {
    if (!request && inViewport && !document.hidden) request = requestAnimationFrame(render);
  }

  function updateView() {
    const { view, zoom, north } = mapCamera;
    const key = [view, zoom, north, playing].join("/");
    if (key === lastView) return;
    lastView = key;
    viewChanged({ view, zoom, north, playing });
  }

  function rideCenter() {
    const center = objects.rideCenter(frame.ride, frame.place, rideProgress);
    return [center.x, center.y + 0.5, center.z];
  }

  function focusView(preset = "scene") {
    const place = places[focus];
    if (place) {
      const [x, y, z] = place.center;
      const center = frame.ride && frame.place === place.id ? rideCenter() : [x, y + 0.38, z];
      mapCamera.frame({ center, width: place.viewWidth }, preset);
    } else {
      const region = regionById[focus];
      const [x, z] = region?.origin ?? [(bounds.minX + bounds.maxX) / 2, (bounds.minZ + bounds.maxZ) / 2];
      mapCamera.frame({ center: [x, 0.85, z], width: region?.width ?? width, depth: region?.depth ?? depth }, preset);
    }
    updateView();
    schedule();
  }

  function togglePlay() {
    playing = !playing;
    updateView();
    schedule();
  }

  function control(method, ...args) {
    mapCamera[method](...args);
    updateView();
    schedule();
  }

  const controls = connectMapControls(canvas, {
    pan: (dx, dy) => control("pan", dx, dy),
    rotate: (dx, dy) => control("rotate", dx, dy),
    magnify: factor => control("magnify", factor),
    reset: () => focusView(),
    togglePlay,
    rotatesOnDrag: () => rotateDrag
  });

  new ResizeObserver(schedule).observe(container);
  new IntersectionObserver(entries => {
    inViewport = entries[0].isIntersecting;
    if (!inViewport) lastTimestamp = undefined;
    schedule();
  }).observe(container);
  document.addEventListener("visibilitychange", () => {
    lastTimestamp = undefined;
    schedule();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      playing = false;
      if (mapCamera.view === "orbit") mapCamera.takeControl();
    }
    updateView();
    schedule();
  });

  return {
    available: true,
    present(nextFrame, nextFocus, priorFrame, atmosphere) {
      const changed = frame !== nextFrame || focus !== nextFocus;
      if (frame !== nextFrame) {
        rideProgress = nextFrame.ride?.progress ?? 0;
        rideLabel.textContent = nextFrame.ride?.passengers.map(id => residents[id].name).join("、") ?? "";
      }
      frame = nextFrame;
      focus = nextFocus;
      previous = priorFrame;
      phase = scenePhase(atmosphere.time || frame.time);
      weather = atmosphere.weather || frame.weather;
      if (changed) focusView();
      objects.showRoute(frame.ride?.route ?? frame.via);
      setLight();
      container.dataset.phase = phase;
      container.dataset.weather = weather;
      markers.hidden = focus !== "overview";
      schedule();
    },
    zoom(direction) {
      control("magnify", direction > 0 ? 1.19 : 1 / 1.19);
    },
    rotate(direction) {
      control("rotate", direction * 0.20);
    },
    resetView() {
      focusView();
    },
    setView(preset) {
      if (preset === "orbit" && !reducedMotion.matches) playing = true;
      focusView(preset);
    },
    togglePlay,
    setRotateDrag(value) {
      rotateDrag = value;
    },
    followRide(progress) {
      if (!frame.ride) return;
      rideProgress = progress;
      mapCamera.moveTo(rideCenter());
      schedule();
    }
  };
}
