import * as THREE from "three";
import { box, column, group, landmass, patch, randomSequence, rod, round, shadow } from "../terrain.mjs";
import { tree } from "./grounds.mjs";
import { darkWood, leaf, mushroom, plants, wood } from "./props.mjs";

const cliff = [
  { y: 0.01, scale: 1, color: 0x6c9d82 },
  { y: -0.28, scale: 1.025, color: 0x6b9382 },
  { y: -0.68, scale: 0.975, color: 0x768a8d },
  { y: -1.2, scale: 0.93, color: 0x65798c },
  { y: -1.65, scale: 0.84, color: 0x556b7c }
];

const pine = [0x4c8e7b, 0x6ca693, 0x417c72];
const jade = [0x68aa88, 0x87b99a, 0x5c9b88];
const lilac = [0x8a8ca7, 0xb3a6b5, 0x6f829f];

export function buildWoodland(parent) {
  landmass(parent, 17.5, 14.3, 0x82a58a, cliff);
  patch(parent, 0x719a8e, -8.25, 0.019, -4.25, 7.6, 7.2, 0.14);
  patch(parent, 0xa2b68c, 9.65, 0.020, 5.25, 6.3, 6.05, 0.16);
  patch(parent, 0x9fb89a, 3.4, 0.026, 0.3, 5.35, 3.6, 0.14, 2);
  patch(parent, 0x609179, -4.8, 0.028, -1.24, 4.45, 3.65);
  patch(parent, 0x98aca4, 0, 0.025, -1.2, 3.4, 4.5, 0.19);
  for (const [x, z, height, color] of [
    [-8.5, -0.5, 3.6, pine], [-6.6, -3.7, 4.2, jade], [-4.2, -5.1, 3.8, pine],
    [-1.9, -5.5, 4.65, lilac], [1.3, -5.1, 3.6, jade], [4.3, -4.75, 4.5, pine],
    [7.4, -3.1, 3.85, jade], [8.65, -0.2, 3.2, lilac], [-7.1, 2.4, 2.95, jade],
    [6.5, 4.2, 2.35, pine], [-13.6, 0.1, 4.85, jade], [-12.25, 5.55, 3.8, pine],
    [-9.0, 8.35, 3.45, jade], [-8.8, -8.95, 4.75, jade], [-4.7,-10.05,4.15,pine],
    [0.15,-11.7,4.95,lilac], [4.45,-9.9,4.25,jade], [9.3,-10.25,5.25,pine], [12.45,-7.05,3.9,pine],
    [15.35,-0.85,4.2,jade], [14.55,2.2,3.45,lilac], [8.45,8.4,3.6,jade], [4.15,11.05,3.55,lilac]
  ]) tree(parent, x, z, height, color, Math.sin(z) * 0.32);

  const rand = randomSequence(1941);
  for (let index = 0; index < 38; index++) {
    const angle = rand() * Math.PI * 2;
    const radius = 0.78 + rand() * 0.15;
    const x = Math.cos(angle) * 16.85 * radius;
    const z = Math.sin(angle) * 12.7 * radius;
    const size = 0.12 + rand() * 0.38;
    if (index % 3 === 0) mushroom(parent, x, z, 0xb9a5c0, size * 1.55);
    else round(parent, index % 3 === 1 ? 0x6f8e88 : 0xb0b8ae, x, size * 0.35, z, size, size * 0.65, size * 0.85, true);
  }

  const main = group(parent, 1.0, 0.03, -1.58);
  shadow(main, 0.35, 0.012, 0.3, 1.95, 1.30);
  rod(main, 0x65574f, [0.35, 0, 0.22], [0.04, 2.1, 0], 0.25, 7);
  const forks = [[-1.55, 3.65, -0.19], [0.05, 4.8, -0.48], [1.74, 3.95, 0.05]];
  for (const [index, [x, y, z]] of forks.entries()) {
    rod(main, 0x786453, [0.04, 1.93, 0], [x, y, z], 0.16 - index * 0.014, 7);
    round(main, jade[index], x, y, z, 1.55, 1.07, 1.27, true);
    round(main, pine[index], x, y - 0.24, z + 0.52, 1.17, 0.69, 0.9, true);
  }
  const glow = new THREE.MeshStandardMaterial({ color: 0xbfe9a9, emissive: 0x9ac873, side: THREE.DoubleSide });
  const lightLeaves = group(main, 0.06, 2.7, 0.67);
  for (const [x, y, z, size, angle] of [
    [-1.25, 0.06, 0.06, 0.35, -0.2], [-0.66, 0.30, 0.26, 0.24, 0.25],
    [-0.16, 0.88, 0.27, 0.28, -0.55], [0.55, 0.51, 0.24, 0.33, 0.38],
    [1.08, 0.24, 0.09, 0.38, -0.27], [1.64, 0.58, 0.4, 0.29, 0.42]
  ]) {
    const part = leaf(lightLeaves, glow, x, y, z, size, angle, false);
    part.rotateX(0.78);
    box(lightLeaves, 0xe8f8ba, x, y + 0.043, z + 0.07, size * 1.2, 0.02, 0.022).rotation.y = angle;
  }
  for (const [x, z, h] of [[-2.9, 0.75, 0.6], [-1.2, 1.3, 0.9], [3.4, -2.3, 0.8], [5.5, -1.5, 1.07]]) {
    plants(parent, x, z, 0x6ea793, h, 5, 0xc2c4df);
  }

  return {
    animatedRoots: [lightLeaves],
    update(_state, { time, night, weather }) {
      lightLeaves.rotation.z = Math.sin(time * 1.65) * 0.04;
      glow.emissiveIntensity = (weather === "rain" ? 0.27 : 0.76) + night * 0.33;
    }
  };
}

function waypost(post) {
  shadow(post, 0, 0.008, 0, 0.46);
  column(post, darkWood, 0, 0.65, 0, 0.075, 0.09, 1.3, 6);
  box(post, 0xcbab77, 0.09, 1.17, 0.055, 0.81, 0.3, 0.095);
  box(post, 0xffe6a6, 0.17, 1.18, 0.108, 0.31, 0.047, 0.013);
  const tip = box(post, 0xffe6a6, 0.34, 1.18, 0.112, 0.09, 0.09, 0.016);
  tip.rotation.z = Math.PI / 4;
  box(post, wood, -0.08, 0.89, 0.04, 0.56, 0.15, 0.07);
}

function leafStone(parent) {
  const stand = group(parent, 0.73, 0, -0.57);
  shadow(stand, 0, 0.006, 0.12, 0.97, 0.64);
  round(stand, 0x89a097, 0, 0.25, 0, 0.84, 0.45, 0.59, true);
  box(stand, 0xb8c3a9, 0, 0.59, 0, 1.18, 0.08, 0.85);
  box(stand, 0xd7b783, 0.12, 0.65, 0.04, 0.67, 0.045, 0.47);
  box(stand, 0xf5e9be, 0.12, 0.677, 0.04, 0.58, 0.022, 0.39);
  for (const line of [-0.08, 0.02, 0.13]) box(stand, 0x9b966e, 0.14, 0.690, line, 0.37, 0.008, 0.017);
}

function lightRack(parent) {
  for (const x of [-1.05, 1.05]) {
    column(parent, darkWood, x, 1.04, 0, 0.075, 0.12, 2.08, 7);
    round(parent, 0xb8cea2, x, 0.22, 0.06, 0.42, 0.32, 0.36, true);
  }
  box(parent, wood, 0, 1.7, 0, 2.4, 0.13, 0.11);
  for (const [x, tone] of [[-0.68, 0xe1efb7], [0, 0x99d5bd], [0.68, 0xc6b4e2]]) {
    rod(parent, darkWood, [x, 1.67, 0], [x, 1.37, 0], 0.022);
    round(parent, tone, x, 1.21, 0, 0.24, 0.31, 0.10, true);
  }
  box(parent, 0xb59566, 0, 0.50, 0.27, 1.68, 0.12, 0.64);
}

function windShelter(parent) {
  const cloth = new THREE.MeshStandardMaterial({ color: 0xe8d4ae, side: THREE.DoubleSide, roughness: 0.90 });
  for (const x of [-1.55, 1.55]) {
    for (const z of [-0.78, 0.83]) column(parent, 0x77664e, x, 1.12, z, 0.065, 0.10, 2.24, 7);
  }
  box(parent, 0x507e75, 0, 2.27, -0.15, 3.65, 0.16, 2.28).rotation.x = -0.15;
  box(parent, 0x748d6d, 0, 1.04, -0.87, 3.19, 1.12, 0.1);
  box(parent, wood, 0, 0.55, 0.46, 2.8, 0.13, 0.73);
  const slats = group(parent, 0.04, 1.8, 0.59);
  for (const x of [-0.95, 0, 0.95]) box(slats, cloth, x, -0.31, 0, 0.83, 0.68, 0.045);
  return {
    animatedRoots: [slats],
    update(_state, { time, weather }) {
      slats.rotation.x = 0.25 + Math.sin(time * 2) * (weather === "rain" ? 0.19 : 0.08);
    }
  };
}

function returnDeck(parent) {
  for (let i = -5; i <= 5; i++) box(parent, i % 3 ? 0xb5a47d : lightBoard, i * 0.32, 0.05, 0, 0.30, 0.12, 2.7);
  box(parent, wood, 0, 0.77, -0.52, 2.63, 0.13, 0.86);
  for (const x of [-0.98, 0.98]) box(parent, darkWood, x, 0.41, -0.53, 0.12, 0.69, 0.53);
  for (const [index, color] of [0xdfca9d, 0x92ab92, 0xcbb7b1].entries()) {
    box(parent, color, -0.65, 0.87 + index * 0.095, -0.57, 0.75, 0.095, 0.58);
  }
  box(parent, 0x8e6f4d, 0.81, 1.03, -0.53, 0.71, 0.4, 0.58);
  waypost(group(parent, 1.41, 0.07, -1.02));
}

const lightBoard = 0xcbbc9a;

export const woodlandLandmarks = { waypost, "leaf-stone": leafStone, "light-rack": lightRack,
  "wind-shelter": windShelter, "return-deck": returnDeck };
