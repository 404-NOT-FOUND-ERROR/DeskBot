import * as THREE from "three";
import { box, column, group, patch, rod, round, shadow } from "../terrain.mjs";
import { darkWood, lantern, lightWood, plants, wood } from "./props.mjs";

export function lampMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xffe3a9, emissive: 0xffae59, roughness: 0.65 });
}

export function nightLamps(glow) {
  return { update(_state, { night }) { glow.emissiveIntensity = 0.14 + night * 1.75; } };
}

export function cottage(parent, x, z, { walls, roof, glow, scale = 1 }) {
  const house = group(parent, x, 0, z);
  house.scale.setScalar(scale);
  shadow(house, 0, 0.005, 0.22, 2.12, 1.34);
  box(house, 0xad9b81, 0, 0.16, 0, 2.84, 0.26, 2.0);
  box(house, walls, 0, 1.13, 0, 2.61, 1.77, 1.80);
  column(house, roof, 0, 2.16, 0, 0.18, 1.65, 1.34, 4).rotation.y = Math.PI / 4;
  box(house, roof, 0.81, 2.38, -0.33, 0.35, 0.84, 0.35);
  box(house, darkWood, 0.20, 0.74, 0.914, 0.68, 1.20, 0.08);
  box(house, lightWood, 0.20, 0.76, 0.96, 0.51, 1.09, 0.02);
  round(house, 0xf7dc94, 0.36, 0.68, 0.99, 0.048);
  window(house, -0.69, 1.31, 0.92, glow);
  window(house, 0.89, 1.34, 0.92, glow);
  box(house, 0xcbad82, 0.0, 0.15, 1.19, 1.19, 0.25, 0.53);
  return house;
}

function window(parent, x, y, z, glow) {
  box(parent, darkWood, x, y, z, 0.52, 0.61, 0.078);
  box(parent, glow, x, y, z + 0.042, 0.39, 0.47, 0.031);
  box(parent, lightWood, x, y, z + 0.065, 0.045, 0.47, 0.024);
  box(parent, lightWood, x, y, z + 0.069, 0.41, 0.041, 0.024);
}

function fogSquare(parent) {
  const LAMP_POSITIONS = [[-3.2, 1.55, 1.85], [3.35, 0.88, 2.25]];
  const glow = lampMaterial();
  patch(parent, 0xcdbd9a, 0, 0.015, 0.8, 5.4, 3.1, 0.09);
  patch(parent, 0xbdb5a0, 0, 0.02, 0.35, 3.5, 2.5, 0.05, 0.6, 18);
  column(parent, 0x919e89, 0, 0.2, 0, 1.18, 1.28, 0.34, 10);
  column(parent, 0xdaca9e, 0, 0.46, 0, 0.81, 0.98, 0.23, 10);
  column(parent, 0x678478, 0, 1.34, 0, 0.23, 0.35, 1.58, 8);
  round(parent, glow, 0, 2.75, 0, 0.64, 0.8, 0.64, true);
  column(parent, 0x476b60, 0, 3.52, 0, 0.09, 0.87, 0.52, 8);
  round(parent, 0xeec882, 0, 3.84, 0, 0.11);
  for (const [x, z, height] of LAMP_POSITIONS) lantern(parent, x, 0, z, height, glow);
  for (const [x, y, z, w] of [[-2.4,0.08,2.15,2.8],[-2.4,0.18,1.87,2.4],[-2.4,0.28,1.57,2.05]]) {
    box(parent, 0xdad0ad, x, y, z, w, 0.18, 0.82);
  }
  for (const x of [2.25, 3.68]) column(parent, darkWood, x, 0.85, -0.49, 0.074, 0.09, 1.68, 6);
  box(parent, wood, 2.97, 1.15, -0.49, 1.66, 1.0, 0.13);
  for (const [x, y, color] of [[2.65,1.29,0xf7e4bc],[3.15,1.39,0xefbc8e],[3,0.98,0xd8e1c5]]) {
    box(parent, color, x, y, -0.407, 0.32, 0.34, 0.027);
  }
  return nightLamps(glow);
}

export function stall(parent, x, z, color, accent, glow) {
  const shop = group(parent, x, 0, z);
  for (const side of [-1, 1]) {
    for (const depth of [-0.72, 0.62]) column(shop, darkWood, side * 1.03, 1.06, depth, 0.057, 0.07, 2.12, 7);
  }
  const roof = group(shop, 0, 2.19, -0.02);
  roof.rotation.x = 0.15;
  for (let i = -2; i <= 2; i++) box(roof, i % 2 === 0 ? color : accent, i * 0.5, 0, 0, 0.51, 0.13, 1.91);
  box(shop, lightWood, 0, 0.86, 0.48, 2.12, 0.16, 0.65);
  box(shop, wood, 0, 0.49, 0.54, 1.74, 0.66, 0.34);
  for (const [index, tint] of [0xefc989,0x93b99a,0xe6a38d].entries()) {
    column(shop, tint, (index - 1) * 0.54, 1.02, 0.54, 0.18, 0.15, 0.17, 8);
    round(shop, 0xf1ddaf, (index - 1) * 0.54, 1.16, 0.54, 0.09, 0.06, 0.09, true);
  }
  round(shop, glow, 0.81, 1.87, 0.63, 0.14, 0.20, 0.14);
  return shop;
}

function market(parent) {
  const glow = lampMaterial();
  patch(parent, 0xc5ac87, 0, 0.012, 0.22, 4.4, 2.44, 0.13);
  stall(parent, -2.02, 0.04, 0xb66e59, 0xeac092, glow).rotation.y = 0.12;
  stall(parent, 1.25, 0.37, 0x638d7c, 0xdace9e, glow).rotation.y = -0.24;
  stall(parent, 3.05, -1.23, 0xd5b270, 0xe5d3b1, glow).scale.setScalar(0.68);
  for (const x of [-3.5, 3.1]) column(parent, darkWood, x, 1.65, -0.39, 0.048, 0.071, 3.23, 7);
  rod(parent, wood, [-3.5, 3.25, -0.39], [3.1, 3.02, -0.39], 0.019);
  for (const [index, dye] of [0xe9b47a,0x82a18e,0xc5836d,0xf0d29b,0x93b5b3,0xd18481].entries()) {
    const flag = box(parent, dye, -2.85 + index * 0.91, 3.04 - index * 0.033, -0.39, 0.37, 0.31, 0.026);
    flag.rotation.z = index % 2 ? 0.14 : -0.075;
  }
  return nightLamps(glow);
}

function homes(parent) {
  const glow = lampMaterial();
  const palette = [[0xf0d5a4, 0xae725d], [0xe3c8a5, 0x65958a], [0xe1c5b4, 0x8d7e98]];
  for (const [index, [walls, roof]] of palette.entries()) {
    const house = cottage(parent, (index - 1) * 3.04, index === 1 ? -0.18 : -0.54, { walls, roof, glow, scale: 0.91 });
    house.rotation.y = (index - 1) * -0.12;
  }
  for (const x of [-2.6, 1.2]) column(parent, wood, x, 0.79, 1.86, 0.041, 0.055, 1.56, 7);
  rod(parent, darkWood, [-2.6, 1.52, 1.86], [1.2, 1.39, 1.86], 0.016);
  for (const [x, color] of [[-1.96,0xe2bc9c],[-1.08,0xd0decb],[0.21,0xb8acc4]]) {
    box(parent, color, x, 1.17, 1.88, 0.53, 0.52, 0.033);
  }
  box(parent, 0x9f765e, 2.2, 0.48, 1.67, 0.12, 0.96, 0.12);
  box(parent, 0xc68668, 2.2, 0.93, 1.67, 0.59, 0.33, 0.52);
  return nightLamps(glow);
}

function deskHome(parent) {
  const glow = lampMaterial();
  cottage(parent, 0, 0, { walls: 0xe7d7b8, roof: 0x9d85a4, glow, scale: 1.25 });
  for (const [x, shade] of [[-1.49,0x9cbaa2],[-1.14,0xd7aaa6],[-0.83,0xe4c289]]) {
    box(parent, shade, x, 0.37, 1.48, 0.21, 0.23, 0.21).rotation.y = x;
  }
  return nightLamps(glow);
}

function garden(parent) {
  shadow(parent, 0.3, 0.01, 0.1, 4.3, 2.9);
  for (const [row, z] of [-1.27, 0, 1.27].entries()) {
    box(parent, 0x976d47, 0.75, 0.16, z, 4.3, 0.3, 0.96);
    box(parent, 0x6e5743, 0.75, 0.32, z, 4.09, 0.07, 0.76);
    for (let i = -2; i <= 2; i++) {
      const sprout = plants(parent, 0.75 + i * 0.68, z, row === 1 ? 0x779e65 : 0x91ad68, 0.44 + row * 0.105, 3);
      sprout.position.y = 0.33;
    }
  }
  const shed = group(parent, -2.4, 0, -0.87);
  for (const x of [-0.71, 0.71]) {
    for (const z of [-0.65, 0.65]) column(shed, wood, x, 0.84, z, 0.055, 0.09, 1.68, 7);
  }
  box(shed, 0x688f7a, 0, 1.68, 0, 1.8, 0.14, 1.58).rotation.x = -0.13;
  for (const y of [0.33, 0.79, 1.22]) box(shed, lightWood, 0, y, 0, 1.45, 0.090, 1.00);
  const pail = column(parent, 0x84a998, 0.08, 0.25, 2.13, 0.28, 0.22, 0.46, 10);
  pail.rotation.z = 0.13;
  rod(parent, 0x84a998, [0.2, 0.23, 2.2], [0.68, 0.46, 2.34], 0.071);
}

function workshop(parent) {
  const glow = lampMaterial();
  const house = cottage(parent, 0, -0.48, { walls: 0xc7c9ba, roof: 0x5f8480, glow, scale: 1.23 });
  box(house, 0xa47551, 0.45, 2.18, 1.03, 1.36, 0.25, 0.10);
  for (const x of [-1.4, 1.7]) column(parent, 0x6b6552, x, 1.17, 1.44, 0.071, 0.088, 2.34, 7);
  box(parent, 0x7da89a, 0.15, 2.34, 1.52, 3.37, 0.16, 1.47).rotation.x = 0.12;
  box(parent, 0x9a775c, 0.8, 0.80, 1.62, 2.48, 0.17, 0.71);
  for (const x of [-0.15, 1.74]) box(parent, darkWood, x, 0.41, 1.62, 0.16, 0.76, 0.56);
  box(parent, 0xcba477, 0.3, 0.91, 1.66, 0.67, 0.12, 0.52);
  for (const x of [1.25, 1.55, 1.80]) round(parent, 0x718c8c, x, 0.95, 1.75, 0.095, 0.06, 0.095, true);
  const wheel = column(parent, 0x544d45, -1.75, 0.44, 1.30, 0.42, 0.42, 0.21, 12);
  wheel.rotation.x = Math.PI / 2;
  const hub = column(parent, 0xc98c53, -1.75, 0.44, 1.44, 0.27, 0.27, 0.11, 10);
  hub.rotation.x = Math.PI / 2;
  return nightLamps(glow);
}

export function shelter(parent, roof, glow) {
  for (const x of [-1.43, 1.43]) {
    for (const z of [-0.82, 0.79]) column(parent, wood, x, 1.055, z, 0.065, 0.1, 2.11, 7);
  }
  box(parent, roof, 0, 2.18, -0.07, 3.45, 0.19, 2.12).rotation.x = 0.13;
  box(parent, darkWood, 0, 0.79, -0.76, 2.77, 0.86, 0.13);
  box(parent, lightWood, -0.27, 0.48, 0.11, 1.92, 0.15, 0.52);
  for (const x of [-1.03, 0.49]) box(parent, wood, x, 0.21, 0.1, 0.15, 0.42, 0.39);
  lantern(parent, 1.85, 0, 0.48, 1.86, glow);
}

function roadStop(parent, place) {
  const glow = lampMaterial();
  shelter(parent, 0x617c72, glow);
  box(parent, 0x7cb8ae, -0.84, 1.88, 0.93, 1.1, 0.37, 0.10);
  box(parent, 0xf9db9f, -0.84, 1.88, 0.989, 0.63, 0.065, 0.015);
  const hangingLamp = group(parent, 0.57, 1.72, 0.88);
  const glass = lampMaterial();
  column(hangingLamp, wood, 0, 0.28, 0, 0.028, 0.028, 0.32, 6);
  column(hangingLamp, 0x466154, 0, 0.13, 0, 0.1, 0.19, 0.12, 8);
  column(hangingLamp, glass, 0, -0.025, 0, 0.14, 0.12, 0.225, 8);
  column(hangingLamp, wood, 0, -0.16, 0, 0.14, 0.16, 0.06, 8);
  return {
    animatedRoots: [hangingLamp],
    update(state, { night }) {
      glow.emissiveIntensity = 0.14 + night * 1.75;
      hangingLamp.visible = state.shelterLamp === place.id;
      glass.emissiveIntensity = 0.54 + night * 1.75;
    }
  };
}

export const townLandmarks = {
  square: fogSquare, market, homes, "desk-home": deskHome, garden, workshop, "road-stop": roadStop
};
