import * as THREE from "three";
import { box, column, group, patch, ring, rod, round, shadow } from "../terrain.mjs";
import { cream, darkWood, lantern, leaf, lightWood, mushroom, plants, wood } from "./props.mjs";

export function waterline(parent, x, y, z, rx, rz) {
  const rim = patch(parent, 0x8db89a, x, y, z, rx + 0.22, rz + 0.16, 0.10, 0.72);
  const inner = patch(parent, 0x649e91, x, y + 0.006, z, rx, rz, 0.10, 0.72);
  rim.receiveShadow = true;
  inner.receiveShadow = true;
}

export function buildWaterside(parent) {
  const surface = group(parent, -8.85, 0.068, 0.4);
  const waterPaint = new THREE.MeshStandardMaterial({
    color: 0x75b6ae, roughness: 0.37, metalness: 0.12
  });
  patch(surface, waterPaint, 0, 0, 0, 4.96, 3.40, 0.105, 0.72, 55);
  patch(surface, 0x84c1b4, 1.05, 0.002, 0.12, 2.96, 2.24, 0.26, 2.1);
  patch(surface, 0x6daea6, -1.83, 0.004, -0.63, 2.41, 1.81, 0.19, 1.6);

  const ripples = [[-2.5, 1.8, 0.32], [1.54, 1.5, 0.55], [0.5, -1.1, 0.41], [-0.8, 1.05, 0.27], [0.6, 2.15, 0.45]]
    .map(([x, z, radius]) => {
      const material = new THREE.MeshBasicMaterial({
        color: 0xe0f4d7, transparent: true, opacity: 0.55, depthWrite: false
      });
      return ring(surface, material, x, 0.033, z, radius, 0.014, 33);
    });

  const leaves = [[-3.15, 0.9, 0.63], [2.4, 1.35, 0.69], [-1.2, 1.7, 0.48], [2.85, -0.6, 0.47], [-2.75, -1.7, 0.40], [1.0, 2.48, 0.36]];
  leaves.forEach(([x, z, size], index) => {
    leaf(surface, index % 2 ? 0x78ac75 : 0x93bc81, x, 0.048, z, size, 0.89 * index);
    if (index < 3) {
      for (let p = 0; p < 5; p++) {
        const angle = p * Math.PI * 0.4;
        const petal = round(surface, index % 2 ? 0xe6b0a5 : 0xecc394, x + Math.cos(angle) * 0.11,
          0.135, z + Math.sin(angle) * 0.11, 0.103, 0.045, 0.083);
        petal.rotation.y = angle;
      }
      round(surface, 0xffd68d, x, 0.151, z, 0.07);
    }
  });

  const raft = group(parent, -9, 0.19, -1.15);
  for (let i = -2; i <= 2; i++) {
    box(raft, i % 2 ? lightWood : 0xb58659, i * 0.40, 0, 0, 0.37, 0.17, 1.71);
  }
  for (const side of [-1, 1]) {
    box(raft, 0x795639, 0, 0.13, side * 0.80, 2.23, 0.15, 0.09);
    column(raft, darkWood, side * 0.96, 0.26, 0.65, 0.07, 0.08, 0.52, 8);
    box(raft, 0xb49861, side * 0.52, 0.15, -0.12, 0.79, 0.24, 1.03);
    box(raft, 0x645839, side * 0.52, 0.28, -0.12, 0.67, 0.035, 0.9);
    for (const dz of [-0.44, -0.04, 0.28]) {
      const sprout = plants(raft, side * 0.51, dz, 0x82a95e, 0.33, 3, 0xb6cc83);
      sprout.position.y = 0.29;
    }
  }
  column(parent, darkWood, -6.73, 0.75, 3.06, 0.09, 0.12, 1.5, 7);
  for (let i = 0; i < 4; i++) box(parent, i === 2 ? cream : 0xd0a575, -6.73, 0.36 + i * 0.20, 3.17, 0.17, 0.038, 0.035);
  column(parent, darkWood, -7.49, 0.53, 2.87, 0.09, 0.12, 1.06, 7);
  rod(parent, 0xc5a475, [-7.49, 0.72, 2.87], [-8.04, 0.32, -0.30], 0.023);
  rod(parent, 0xc5a475, [-7.49, 0.72, 2.87], [-6.73, 0.75, 3.06], 0.022);
  for (let i = 0; i < 9; i++) {
    box(parent, i % 2 ? lightWood : 0xb58663, -7.29, 0.075 + i * 0.002, 3.43 - i * 0.29, 1.15, 0.12, 0.28);
  }
  patch(parent, 0x8a9678, -7.76, 0.057, -1.98, 1.43, 0.58, 0.18);

  const shelter = group(parent, -12.25, 0.015, 3.13);
  shelter.rotation.y = -0.30;
  shadow(shelter, 0.18, 0.025, 0.04, 2.26, 1.54);
  for (let p = -3; p <= 3; p++) box(shelter, p % 2 ? 0xa77c52 : 0xb98e61, p * 0.39, 0.17, 0, 0.37, 0.24, 2.28);
  for (const sign of [-1, 1]) {
    column(shelter, wood, sign * 1.12, 1.39, -0.68, 0.09, 0.14, 2.42, 8);
    column(shelter, wood, sign * 1.12, 1.24, 0.87, 0.08, 0.11, 2.15, 8);
    round(shelter, 0x5f8a6a, sign * 0.86, 2.81, -0.06, 0.55, 0.42, 0.49);
    round(shelter, 0xdacfa4, sign * 0.89, 2.89, 0.29, 0.25, 0.24, 0.11);
    round(shelter, 0x34594f, sign * 0.89 + 0.03, 2.88, 0.385, 0.085, 0.12, 0.035);
  }
  const roof = round(shelter, 0x457a60, 0, 2.58, -0.04, 2.23, 0.38, 1.49);
  roof.rotation.z = 0.039;
  round(shelter, 0x7aa67d, 0, 2.74, -0.08, 2.13, 0.31, 1.38);
  for (const x of [-1.51, -0.54, 0.51, 1.51]) {
    rod(shelter, 0xa6bd83, [x * 0.51, 2.97, -0.45], [x, 2.73, 0.78], 0.02);
  }
  box(shelter, 0xd5a576, -0.07, 0.84, -0.27, 1.97, 0.17, 0.76);
  box(shelter, darkWood, -0.76, 0.5, -0.27, 0.18, 0.59, 0.49);
  box(shelter, darkWood, 0.66, 0.5, -0.27, 0.18, 0.59, 0.49);
  for (let i = 0; i < 3; i++) {
    const vial = 0x88b9ab + i * 0x0a0405;
    column(shelter, vial, -0.55 + i * 0.31, 1.06, -0.28, 0.07, 0.09, 0.26 + i * 0.04, 9);
    column(shelter, cream, -0.55 + i * 0.31, 1.21 + i * 0.02, -0.28, 0.08, 0.08, 0.065, 8);
  }

  const updraftMaterial = new THREE.MeshBasicMaterial({ color: 0xceecda, transparent: true, opacity: 0.74, depthWrite: false });
  const droplets = Array.from({ length: 13 }, (_, index) => {
    const drop = round(shelter, updraftMaterial, 0, 0, 0, 0.052, 0.13, 0.052);
    return { drop, offset: index / 13, x: ((index * 13) % 23) / 7 - 1.5, z: 0.85 + (index % 4) * 0.165 };
  });

  for (const [x, z, h] of [[-13.2, 0.6, 1.1], [-14.15, -0.4, 0.85], [-10.4, 3.49, 0.90],
    [-9.71, 3.54, 0.62], [-5.56, 1.93, 0.78], [-5.55, -1.9, 1.12], [-7.8, -3.05, 0.96], [-12.2, -2.8, 0.72]]) {
    plants(parent, x, z, 0x799358, h, 4, 0xc0b473);
  }
  for (const [x,z,color,size] of [[-14.4,2.5,0xc58c9e,0.90],[-13.2,4.7,0xd5a89d,0.75],[-14.87,1.21,0x9e8caa,0.56],[-10.25,4.89,0xbf96a5,0.64],[-5.4,3.7,0xd2ab90,0.47]]) {
    mushroom(parent,x,z,color,size);
  }
  const lamps = new THREE.MeshStandardMaterial({ color: cream, emissive: 0xf8bc65, emissiveIntensity: 0.14, roughness: 0.64 });
  lantern(parent, -10.3, 0.1, 2.97, 1.48, lamps);
  lantern(parent, -15.1, 0.04, 2.76, 1.38, lamps);

  return {
    animatedRoots: [surface, raft, ...droplets.map(({ drop }) => drop)],
    update(state, { time, night, weather }) {
      lamps.emissiveIntensity = 0.13 + night * 0.69;
      const level = state.water;
      surface.position.y = 0.072 + level * 0.023;
      surface.scale.set(0.91 + level * 0.12, 1, 0.87 + level * 0.17);
      raft.position.y = 0.17 + level * 0.18 + Math.sin(time * 1.52) * 0.024;
      raft.rotation.z = (state.bed === "tilted" ? 0.22 : 0.012) + Math.sin(time * 1.28) * 0.02;
      for (const [i, ripple] of ripples.entries()) {
        const cycle = (time * 0.37 + i * 0.28) % 1;
        ripple.scale.setScalar(0.61 + cycle * 1.8);
        ripple.material.opacity = 0.38 * (1 - cycle);
      }
      for (const { drop, offset, x, z } of droplets) {
        const height = (time * 0.56 + offset) % 1;
        drop.visible = weather === "after-rain";
        drop.position.set(x + Math.cos(height * 3 + offset) * 0.11, 0.13 + 2.3 * height, z);
        drop.scale.y = 0.13 + height * 0.065;
      }
    }
  };
}
