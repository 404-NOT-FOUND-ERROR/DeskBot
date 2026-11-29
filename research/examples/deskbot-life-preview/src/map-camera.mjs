import * as THREE from "three";
import { sizeRenderer } from "./presentation.mjs";

const diagonal = Math.hypot(5.6, 29);
const heading = Math.atan2(5.6, 29);
const oblique = Math.atan2(22, diagonal);
const overhead = THREE.MathUtils.degToRad(67);
const fullTurn = 2 * Math.PI;

function motionWeight(seconds, rate) {
  return 1 - Math.exp(-seconds * rate);
}

function approach(current, target, weight) {
  return Math.abs(target - current) < 0.001 ? target : current + (target - current) * weight;
}

export function createMapCamera(renderer, element, bounds) {
  const distance = Math.max(1, (bounds.maxX - bounds.minX) / 45, (bounds.maxZ - bounds.minZ) / 35);
  const radius = Math.hypot(22, diagonal) * distance;
  const camera = new THREE.OrthographicCamera(-14, 14, 8, -8, 0.1, 110 * distance);
  const aim = new THREE.Vector3();
  const target = new THREE.Vector3();
  const span = new THREE.Vector2(39, 17);
  const targetSpan = span.clone();
  let view = "scene";
  let yaw = heading;
  let pitch = oblique;
  let targetYaw = heading;
  let targetPitch = oblique;
  let zoom = 1;
  let targetZoom = 1;
  let maxZoom = 2;
  let orbitTime = 0;
  let moving = false;

  function frame({ center, width, depth }, preset) {
    view = preset;
    orbitTime = 0;
    targetYaw = heading;
    targetPitch = preset === "bird" ? overhead : oblique;
    targetZoom = 1;
    target.fromArray(center);
    if (depth === undefined) {
      targetSpan.set(width, Math.max(12, width * 0.61));
    } else {
      const cos = Math.cos(heading);
      const sin = Math.sin(heading);
      targetSpan.set(width * cos + depth * sin + 7, (depth * cos + width * sin) * Math.sin(targetPitch) + 7);
    }
    maxZoom = Math.max(1.3, targetSpan.y / 9);
  }

  function takeControl() {
    if (view === "free") return;
    view = "free";
    target.copy(aim);
    targetSpan.copy(span);
    targetYaw = yaw;
    targetPitch = pitch;
    targetZoom = zoom;
  }

  function pan(dx, dy) {
    takeControl();
    const pixelsPerUnit = element.clientHeight / (camera.top - camera.bottom);
    if (!pixelsPerUnit) return;
    const across = -dx / pixelsPerUnit;
    const along = -dy / (pixelsPerUnit * Math.sin(pitch));
    target.x = THREE.MathUtils.clamp(target.x + Math.cos(yaw) * across + Math.sin(yaw) * along, bounds.minX, bounds.maxX);
    target.z = THREE.MathUtils.clamp(target.z - Math.sin(yaw) * across + Math.cos(yaw) * along, bounds.minZ, bounds.maxZ);
  }

  function rotate(dx, dy = 0) {
    takeControl();
    targetYaw += dx;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy, 0.27, overhead + 0.06);
  }

  function magnify(factor) {
    takeControl();
    targetZoom = THREE.MathUtils.clamp(targetZoom * factor, 0.58, maxZoom);
  }

  function update(seconds, { instant, playing, dragging }) {
    const weight = instant ? 1 : motionWeight(seconds, dragging ? 20 : view === "free" ? 14 : 8);
    const orbit = view === "orbit";
    if (orbit && playing) orbitTime = (orbitTime + seconds) % 26;
    const sway = orbit ? Math.sin(orbitTime * fullTurn / 26) : 0;
    const desiredYaw = targetYaw + sway * 0.37;
    const desiredPitch = targetPitch - sway * 0.065;
    const turn = THREE.MathUtils.euclideanModulo(desiredYaw - yaw + Math.PI, fullTurn) - Math.PI;
    yaw = Math.abs(turn) < 0.001 ? desiredYaw : yaw + turn * weight;
    pitch = approach(pitch, desiredPitch, weight);
    zoom = approach(zoom, targetZoom, weight);
    aim.x = approach(aim.x, target.x, weight);
    aim.y = approach(aim.y, target.y, weight);
    aim.z = approach(aim.z, target.z, weight);
    span.x = approach(span.x, targetSpan.x, weight);
    span.y = approach(span.y, targetSpan.y, weight);
    moving = !aim.equals(target) || !span.equals(targetSpan) || zoom !== targetZoom || yaw !== desiredYaw || pitch !== desiredPitch;
    if (!sizeRenderer(renderer, camera, element, span.y / zoom, span.x / zoom)) return false;
    const horizontal = Math.cos(pitch) * radius;
    camera.position.set(aim.x + Math.sin(yaw) * horizontal, aim.y + Math.sin(pitch) * radius, aim.z + Math.cos(yaw) * horizontal);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    return true;
  }

  return {
    camera, frame, update, pan, rotate, magnify, takeControl,
    moveTo(center) { target.fromArray(center); },
    get needsFrame() { return moving; },
    get view() { return view; },
    get zoom() { return Math.round(100 * zoom); },
    get north() {
      return Math.round(THREE.MathUtils.radToDeg(Math.atan2(Math.sin(yaw), Math.sin(pitch) * Math.cos(yaw))));
    }
  };
}

export function connectMapControls(canvas, { pan, rotate, magnify, reset, togglePlay, rotatesOnDrag }) {
  const pointers = new Map();
  const keys = { ArrowLeft: [-46, 0], ArrowRight: [46, 0], ArrowUp: [0, -46], ArrowDown: [0, 46] };

  function gesture() {
    const [first, second] = pointers.values();
    if (!second) return first;
    return {
      x: (first.x + second.x) * 0.5,
      y: (first.y + second.y) * 0.5,
      distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y))
    };
  }

  canvas.addEventListener("pointerdown", event => {
    if (pointers.size >= 2 || (event.button !== 0 && event.button !== 2)) return;
    if (pointers.size && event.pointerType !== "touch") return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, right: event.button === 2 });
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    const before = gesture();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, right: pointer.right });
    const after = gesture();
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    if (after.distance) {
      magnify(after.distance / before.distance);
      pan(dx, dy);
    } else if (after.right || event.shiftKey || rotatesOnDrag()) rotate(dx * 0.008, dy * 0.005);
    else pan(dx, dy);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  canvas.addEventListener("contextmenu", event => event.preventDefault());
  canvas.addEventListener("wheel", event => {
    event.preventDefault();
    let pixels = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) pixels *= 16;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) pixels *= canvas.clientHeight;
    magnify(Math.exp(-THREE.MathUtils.clamp(pixels, -480, 480) * 0.0014));
  }, { passive: false });
  canvas.addEventListener("keydown", event => {
    if (Object.hasOwn(keys, event.key)) pan(...keys[event.key]);
    else if (event.key === "+" || event.key === "=") magnify(1.19);
    else if (event.key === "-") magnify(1 / 1.19);
    else if (event.key === "Home") reset();
    else if (event.key === " " && !event.repeat) togglePlay();
    else {
      if (event.key === " ") event.preventDefault();
      return;
    }
    event.preventDefault();
  });
  return { get dragging() { return pointers.size > 0; } };
}
