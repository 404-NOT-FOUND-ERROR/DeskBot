import * as THREE from "three";
import { box, column, group, landmass, mesh, patch, randomSequence, ring, rod, round, shadow } from "../terrain.mjs";
import { darkWood, lantern, lightWood, plants, wood } from "./props.mjs";
import { cottage, lampMaterial, nightLamps, shelter, stall } from "./town-landmarks.mjs";

function strata([top, face, base]) {
  return [
    { y: 0.01, scale: 1, color: top },
    { y: -0.36, scale: 1.02, color: face },
    { y: -0.92, scale: 0.97, color: face },
    { y: -1.58, scale: 0.88, color: base }
  ];
}

export function buildHarbor(parent) {
  const shore = group(parent, 0, 0, -1.7);
  landmass(shore, 15.45, 7.25, 0xdcc99e, strata([0xdcc99e, 0xbaac8c, 0x819b97]));
  patch(shore, 0xc1b98c, 1.7, 0.025, -2.18, 10.3, 4.1, 0.14);
  patch(parent, 0x7db6b4, 0, -0.35, 4.25, 15.8, 6.45, 0.12, 2, 43);
  patch(parent, 0x94c8bf, -1.2, -0.339, 3.0, 14.5, 5.2, 0.13, 1, 38);
  patch(parent, 0x74aead, 3.35, -0.33, 6.85, 8.3, 2.75, 0.09, 2, 36);
  const rippleMaterial = new THREE.MeshBasicMaterial({ color: 0xcfefe7, transparent: true, opacity: 0.30, depthWrite: false });
  for (const [x, z, radius] of [[-9,6.9,1.08],[-4.1,8.2,0.86],[0.6,7.1,1.92],[4.37,8.4,0.92],[9.6,4.7,1.14],[11.3,5.75,0.8]]) {
    ring(parent, rippleMaterial, x, -0.315, z, radius).scale.y = 0.54;
  }
  for (const [x, z, scale] of [[-11.7,-3.1,1.55],[-7.1,-6.1,1],[-1.0,-6.7,1.44],[3.35,-4.45,1.85],[8.6,-4.15,1.65],[12.05,-1.3,1.18]]) {
    const stand = group(parent, x, 0, z);
    shadow(stand, 0, 0.007, 0, scale * 0.6);
    rod(stand, 0xb18866, [0, 0, 0], [0.28 * scale, 1.7 * scale, 0.1 * scale], 0.11 * scale, 7);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 0.4;
      const blade = round(stand, i % 2 ? 0x81b09a : 0x608f7d,
        (0.28 + Math.cos(angle) * 0.41) * scale, scale * 1.74, (0.1 + Math.sin(angle) * 0.41) * scale,
        0.78 * scale, 0.13 * scale, 0.20 * scale, true);
      blade.rotation.y = -angle;
    }
  }
  const random = randomSequence(2027);
  for (let i = 0; i < 18; i++) {
    const x = (random() - 0.5) * 25;
    const z = -2.4 - random() * 3.1;
    const size = 0.16 + random() * 0.26;
    round(parent, i % 2 ? 0xbb9e85 : 0xe5d9b6, x, 0.1, z, size, size * 0.62, size, true);
  }
  return {
    animatedRoots: [],
    update(_state, { time, night }) { rippleMaterial.opacity = (0.35 - night * 0.13) + Math.sin(time * 1.1) * 0.08; }
  };
}

function ferryDock(parent) {
  const glow = lampMaterial();
  for (let i = 0; i <= 13; i++) box(parent, i % 3 ? lightWood : 0xd4a778, 0.09, 0.015, -1.0 + i * 0.32, 2.27, 0.17, 0.309);
  for (const x of [-0.99, 1.13]) {
    for (const z of [-0.61, 1.2, 2.99]) column(parent, darkWood, x, -0.06, z, 0.091, 0.105, 0.95, 8);
  }
  shelter(group(parent, -0.15, 0, -1.7), 0x81aeb1, glow);
  for (const [x, z] of [[0.91,0.85],[-0.89,2.57]]) {
    round(parent, 0xe4ae9c, x, 0.39, z, 0.15, 0.19, 0.12, true);
  }
  return nightLamps(glow);
}

function lostShop(parent) {
  const glow = lampMaterial();
  const shop = stall(parent, -0.15, 0, 0xb78da5, 0xf1d0bf, glow);
  round(shop, 0xe6bc9f, 0, 2.44, 0.25, 0.37, 0.27, 0.17, true);
  for (const [x, z, tint] of [[-1.6,0.91,0xc59868],[1.78,0.25,0x85a89e],[-1.52,-0.04,0xceae89]]) {
    box(parent, tint, x, 0.2, z, 0.62, 0.37, 0.55);
    box(parent, lightWood, x, 0.40, z, 0.65, 0.075, 0.57);
  }
  return nightLamps(glow);
}

function bubbleGarden(parent) {
  const glow = lampMaterial();
  const bubbles = group(parent, 0, 0, 0);
  const bubbleMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xc9f0ec, transparent: true, opacity: 0.73, roughness: 0.29, depthWrite: false, clearcoat: 0.6
  });
  round(parent, 0xd2c9b3, 0.04, 0.40, 0, 1.48, 0.64, 0.90, true);
  for (const [x, y, z, size] of [[-0.96,1.28,0,0.36],[0.28,2.29,0.06,0.49],[1.22,1.6,0.44,0.34],[1.58,0.74,-0.48,0.40],[-1.69,0.68,-0.51,0.26]]) {
    round(bubbles, bubbleMaterial, x, y, z, size);
    round(bubbles, 0xf9fff4, x - size * 0.20, y + size * 0.26, z + size * 0.77, size * 0.11);
  }
  for (const x of [-1.7, 1.65]) plants(parent, x, 0.71, 0x8da997, 0.75, 4, 0xe8a58e);
  lantern(parent, 0.96, 0, -1.10, 1.77, glow);
  const pier = group(parent, -1.7, 0, 4.05);
  for (let i = 0; i <= 11; i++) box(pier, i % 2 ? 0xcaa77a : lightWood, 0, 0.01, i * 0.3, 1.30, 0.14, 0.289);
  for (const x of [-0.54, 0.54]) column(pier, darkWood, x, -0.12, 3.28, 0.075, 0.1, 0.62, 8);
  return {
    animatedRoots: [bubbles],
    update(_state, context) {
      bubbles.position.y = Math.sin(context.time * 1.3) * 0.19;
      glow.emissiveIntensity = 0.24 + context.night * 1.8;
    }
  };
}

export function buildSnowfield(parent) {
  landmass(parent, 18.5, 13.8, 0xe0e8e5, strata([0xe0e8e5,0xb1c5cf,0x7694af]));
  patch(parent, 0xd0e2e4, -4.55, 0.024, -2.1, 12.5, 6.15, 0.12);
  patch(parent, 0xb2ced6, 9.65, 0.041, -1.4, 6.24, 3.82, 0.11);
  patch(parent, 0x91b7cd, 9.1, 0.047, -1.53, 4.88, 2.85, 0.07);
  for (const [x, z, height] of [
    [-14.4,2.1,3.4],[-13.0,-2.75,4.5],[-10.5,-7.1,4.2],[-6.8,-6.45,3.3],[-3.8,-10.05,4.4],
    [0.6,-10.8,4.55],[5.0,-8.1,3.8],[9.3,-8.8,4.8],[12.45,-6.2,3.65],[15.0,-2.2,3.9],
    [16.1,2.9,3.0],[-4.5,6,3.25],[2.8,8.45,2.8],[11.1,8.05,2.75],[-14.4,5.95,2.65]
  ]) {
    const pine = group(parent, x, 0, z);
    shadow(pine, 0.17, 0.008, 0.19, height * 0.36, height * 0.32);
    column(pine, 0x7b7770, 0, height * 0.24, 0, height * 0.04, height * 0.059, height * 0.48, 6);
    for (let row = 0; row < 3; row++) {
      const size = height * (0.274 - row * 0.041);
      const foliage = column(pine, row === 1 ? 0x739eac : 0x5c8696, 0, height * (0.38 + row * 0.201), 0, 0.03, size, height * 0.42, 7);
      foliage.rotation.y = row;
      column(pine, 0xe5f0ef, 0, height * (0.43 + row * 0.2), 0, 0.03, size * 0.76, height * 0.33, 7).rotation.y = row;
    }
  }
  for (const [x, z, scale] of [[-10.7,-4.42,1.65],[-5.95,-10.55,1.85],[4.45,-9.05,1.06],[12.15,-7.75,1.3],[14.2,0.04,0.63]]) {
    round(parent, 0x9dafc9, x, scale * 0.42, z, scale, scale, scale * 0.75, true);
    round(parent, 0xe5edef, x - 0.13, scale * 0.87, z, scale * 0.67, scale * 0.57, scale * 0.67, true);
  }
  const iceLines = new THREE.LineBasicMaterial({ color: 0xe5f8ff, transparent: true, opacity: 0.55, depthWrite: false });
  for (const stripe of [[[5.1,0.19],[7.4,0.21],[8.12,-0.87],[11.7,-1.22]],[[7.55,-2.83],[8.34,-2.84],[9.71,-1.5],[13.28,-0.99]],[[7.9,0.41],[9.4,0.26],[10.25,-0.17]]]) {
    parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(stripe.map(([x,z]) => new THREE.Vector3(x, 0.052, z))), iceLines));
  }
  return buildAurora(parent);
}

function buildAurora(parent) {
  const lights = group(parent, 0, 6.35, -10.8);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff, vertexColors: true, transparent: true, opacity: 0,
    side: THREE.DoubleSide, depthWrite: false
  });
  const positions = [], colors = [];
  const low = new THREE.Color(0xb6e9bd);
  const high = new THREE.Color(0x9f9cd8);
  function vertex(index, upper) {
    const phase = index * 0.26;
    const x = -14 + index * 0.58;
    const height = Math.sin(phase * 0.74) * 0.64;
    positions.push(x, height + (upper ? 1.18 + Math.sin(phase) * 0.55 : 0), Math.sin(phase) * 1.95);
    const tone = upper ? high : low;
    colors.push(tone.r, tone.g, tone.b);
  }
  for (let i = 0; i < 48; i++) {
    vertex(i, false);
    vertex(i + 1, false);
    vertex(i, true);
    vertex(i, true);
    vertex(i + 1, false);
    vertex(i + 1, true);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  mesh(lights, geometry, material, 0, 0, 0);
  return {
    animatedRoots: [lights],
    update(_state, { time, phase }) {
      lights.visible = phase === "night" || phase === "dusk";
      material.opacity = (phase === "night" ? 0.56 : 0.36) + Math.sin(time * 0.86) * 0.105;
      lights.position.y = 6.4 + Math.sin(time * 0.58) * 0.12;
    }
  };
}

function snowStop(parent) {
  const glow = lampMaterial();
  shelter(parent, 0xaabdd5, glow);
  box(parent, 0xdde7ea, 0.0, 2.34, -0.1, 3.37, 0.10, 2.06).rotation.x = 0.13;
  for (const x of [-1.3, 1.3]) box(parent, lightWood, x, 0.14, 0.94, 1.03, 0.27, 1.05);
  return nightLamps(glow);
}

function starPost(parent) {
  const glow = lampMaterial();
  cottage(parent, 0, 0.24, { walls: 0xc4cfe2, roof: 0x6f789d, glow, scale: 1.35 });
  const tower = group(parent, 1.5, 0, -0.48);
  column(tower, 0xb6c2de, 0, 1.71, 0, 0.64, 0.81, 3.35, 8);
  column(tower, 0x66759a, 0, 3.24, 0, 0.72, 0.65, 0.26, 8);
  round(tower, glow, 0, 3.81, 0, 0.46, 0.53, 0.46, true);
  column(tower, 0x6c779f, 0, 4.37, 0, 0.035, 0.73, 0.68, 8);
  round(tower, glow, 0, 4.91, 0, 0.24, 0.24, 0.14, true);
  const mail = box(parent, 0xa1819d, -1.77, 0.58, 1.18, 0.59, 0.71, 0.45);
  mail.rotation.y = 0.1;
  box(parent, glow, -1.77, 0.79, 1.42, 0.31, 0.054, 0.023);
  return nightLamps(glow);
}

function iceHouse(parent) {
  const glow = lampMaterial();
  cottage(parent, 0, 0, { walls: 0xe0d6c8, roof: 0x8b879e, glow, scale: 1.16 });
  const bed = box(parent, wood, 0.64, 0.43, 1.86, 1.45, 0.17, 0.47);
  bed.rotation.y = 0.12;
  for (const x of [0.11, 1.12]) box(parent, darkWood, x, 0.21, 1.86, 0.14, 0.43, 0.37);
  box(parent, 0xb47e82, 0.91, 0.57, 1.83, 0.60, 0.10, 0.47);
  lantern(parent, -1.58, 0, 1.79, 1.64, glow);
  return nightLamps(glow);
}

export const frontierLandmarks = {
  "ferry-dock": ferryDock, "tide-shop": lostShop, "bubble-garden": bubbleGarden,
  "snow-stop": snowStop, "star-post": starPost, "ice-house": iceHouse
};
