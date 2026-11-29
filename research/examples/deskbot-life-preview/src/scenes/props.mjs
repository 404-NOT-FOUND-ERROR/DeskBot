import * as THREE from "three";
import { box, column, group, mesh, round } from "../terrain.mjs";

export const wood = 0x996748;
export const darkWood = 0x6f4e3b;
export const lightWood = 0xc79c6d;
export const cream = 0xffdca0;

export function plants(parent, x, z, color, height, count = 4, flower = null) {
  const stemGroup = group(parent, x, 0, z);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39 + x * 0.3;
    const dx = Math.cos(angle) * 0.23, dz = Math.sin(angle) * 0.25;
    const blade = round(stemGroup, color, dx, height * (0.42 + (i % 3) * 0.09), dz,
      0.09 * height + 0.024, height * (0.41 + (i % 2) * 0.09), 0.07 * height + 0.025);
    blade.rotation.z = -dx * (1.8 + i * 0.18);
    blade.rotation.x = dz * 1.7;
  }
  if (flower !== null) round(stemGroup, flower, 0.03, height * 0.92, -0.02, 0.15, 0.13, 0.14, true);
  return stemGroup;
}

export function parcel(parent, x, y, z) {
  const root = group(parent, x, y, z);
  box(root, 0xc79762, 0, 0.23, 0, 0.82, 0.46, 0.64);
  box(root, 0x799280, 0, 0.466, 0, 0.105, 0.018, 0.65);
  box(root, 0x799280, 0, 0.24, 0.323, 0.105, 0.45, 0.018);
  box(root, 0xffe6aa, 0.21, 0.472, 0.11, 0.28, 0.022, 0.18).rotation.y = 0.15;
  return root;
}

export function lantern(parent, x, y, z, height, glow) {
  const unit = group(parent, x, y, z);
  column(unit, darkWood, 0, height * 0.45, 0, 0.055, 0.08, height * 0.9, 7);
  const head = group(unit, 0, height, 0);
  column(head, glow, 0, 0, 0, 0.12, 0.19, 0.29, 8);
  column(head, darkWood, 0, 0.19, 0, 0.025, 0.23, 0.17, 8);
  column(head, darkWood, 0, -0.18, 0, 0.15, 0.10, 0.06, 8);
  return head;
}

export function mushroom(parent, x, z, color, size) {
  column(parent, 0xdccb9e, x, size * 0.34, z, size * 0.12, size * 0.17, size * 0.68, 8);
  const cap = round(parent, color, x, size * 0.73, z, size * 0.57, size * 0.29, size * 0.46);
  cap.rotation.z = 0.22;
  round(parent, 0xf9d9ac, x + size * 0.18, size * 0.92, z, size * 0.10, size * 0.075, size * 0.10);
}

export function leaf(parent, color, x, y, z, size, rotation, notched = true) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  for (let i = 0; i <= 36; i++) {
    const arc = notched ? 5.75 : 2 * Math.PI;
    const theta = i * arc / 36 + (notched ? 0.25 : 0);
    shape.lineTo(Math.cos(theta) * size, Math.sin(theta) * size * 0.76);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: size * 0.017, bevelSize: size * 0.032, bevelThickness: size * 0.031, bevelSegments: 1, steps: 1
  });
  const part = mesh(parent, geometry, color, x, y, z);
  part.rotation.set(-Math.PI / 2, 0, rotation);
  return part;
}
