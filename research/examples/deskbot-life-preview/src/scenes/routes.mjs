import { box, column, group, path, pathCurve, rod, round } from "../terrain.mjs";
import { darkWood, lightWood } from "./props.mjs";

export function buildRoute(parent, route) {
  const { surface, vehicle, points } = route;
  const wide = vehicle === "post-cart" ? 2.48 : 1.58;
  let level = 0.115;
  if (surface === "boardwalk") {
    addBoardwalk(parent, points, wide);
    level = 0.166;
  } else if (surface === "water") {
    addBuoys(parent, points);
    level = -0.292;
  } else if (surface === "cobble") {
    path(parent, 0xa9a18e, points, wide, 0.099);
    path(parent, 0xc6baa1, points, wide * 0.84, 0.102);
    addPavers(parent, points, wide);
  } else {
    path(parent, 0xd4bf91, points, 0.93, 0.095);
  }
  const highlight = path(parent, 0xf2ca6e, points, 0.16, level);
  highlight.material.emissive.setHex(0x83642e);
  highlight.visible = false;
  return highlight;
}

function addBoardwalk(parent, points, width) {
  const curve = pathCurve(points, 0.045);
  const length = curve.getLength();
  const planks = Math.ceil(length / 0.3);
  const postEvery = 5;
  let rails = [];
  for (let index = 0; index <= planks; index++) {
    const t = index / planks;
    const { x, y, z } = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const tile = box(parent, index % 3 ? lightWood : 0xb38a60, x, y, z, width, 0.2, length / planks * 0.94);
    tile.rotation.y = Math.atan2(tangent.x, tangent.z);
    if (index % postEvery !== 0 && index !== planks) continue;
    const next = [-1, 1].map(sign => {
      const px = x + (width * 0.5 - 0.1) * sign * tangent.z;
      const pz = z - (width * 0.5 - 0.1) * sign * tangent.x;
      box(parent, darkWood, px, y + 0.36, pz, 0.11, 0.83, 0.11);
      box(parent, darkWood, px, y - 0.29, pz, 0.145, 0.67, 0.145);
      return [px, y + 0.69, pz];
    });
    for (const [side, start] of rails.entries()) rod(parent, darkWood, start, next[side], 0.041);
    rails = next;
  }
}

function addPavers(parent, points, width) {
  const curve = pathCurve(points, 0.11);
  const count = Math.max(1, Math.floor(curve.getLength() / 1.06));
  for (let index = 1; index < count; index++) {
    const { x, y, z } = curve.getPointAt(index / count);
    const tangent = curve.getTangentAt(index / count);
    const paver = box(parent, index % 3 ? 0xb9ad96 : 0xd1c2a5, x, y, z, width * 0.48, 0.013, 0.20);
    paver.rotation.y = Math.atan2(tangent.x, tangent.z) + 0.13 * (index % 2 ? 1 : -1);
  }
}

function addBuoys(parent, points) {
  const curve = pathCurve(points, -0.255);
  for (const t of [0.19, 0.40, 0.62, 0.81]) {
    const { x, y, z } = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const buoy = group(parent, x - tangent.z * 0.9, y, z + tangent.x * 0.9);
    column(buoy, 0x8aaead, 0, 0, 0, 0.15, 0.18, 0.14, 8);
    round(buoy, 0xe6c288, 0, 0.13, 0, 0.16, 0.12, 0.16, true);
  }
}
