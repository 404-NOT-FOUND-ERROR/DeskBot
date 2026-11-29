import { box, column, group, randomSequence, rod, round, shadow } from "../terrain.mjs";
import { darkWood, lightWood, wood } from "./props.mjs";

export function tree(parent, x, z, height, colors, lean = 0) {
  const stand = group(parent, x, 0, z);
  shadow(stand, 0.18, 0.04, 0.13, height * 0.37, height * 0.27);
  rod(stand, 0x74694b, [0, 0, 0], [lean, height * 0.67, 0], height * 0.057, 7);
  const crown = round(stand, colors[0], lean, height * 0.76, 0, height * 0.34, height * 0.43, height * 0.32, true);
  crown.rotation.y = 0.65 + x;
  for (const sign of [-1, 1]) {
    const young = round(stand, colors[sign === -1 ? 1 : 2], lean + sign * height * 0.19,
      height * (sign === -1 ? 0.69 : 0.59), height * 0.14, height * 0.21, height * 0.27, height * 0.20, true);
    young.rotation.y = x * sign;
  }
}

export function buildBridge(parent) {
  const bridge = group(parent, -2.25, 0.22, 1.26);
  bridge.rotation.y = -0.22;
  for (let i = -6; i <= 6; i++) {
    const arch = 0.24 * Math.cos(i * Math.PI / 12);
    box(bridge, i % 3 ? lightWood : 0xc8a278, i * 0.27, arch, 0, 0.25, 0.14, 1.14);
  }
  for (const sign of [-1, 1]) {
    const z = sign * 0.57;
    for (const x of [-1.58, -0.55, 0.55, 1.58]) {
      const arch = 0.24 * Math.cos((x / 1.62) * Math.PI * 0.5);
      column(bridge, darkWood, x, 0.33 + arch, z, 0.053, 0.072, 0.72, 7);
      round(bridge, lightWood, x, 0.71 + arch, z, 0.073, 0.08, 0.073);
    }
    for (const [a,b,h1,h2] of [[-1.58,-0.55,0.61,0.79],[-0.55,0.55,0.79,0.79],[0.55,1.58,0.79,0.61]]) {
      rod(bridge, wood, [a,h1,z], [b,h2,z], 0.044);
    }
  }
}

export function buildEdges(parent) {
  const green = [0x8fa978, 0xb0c18b, 0x728b66];
  const dark = [0x65947b, 0x8db28a, 0x5c846e];
  const ochre = [0xc6976f, 0xddb681, 0xab866d];
  const lilac = [0x8e8fa5, 0xb5a5ae, 0x7988a0];
  const trees = [
    [-15.4,-2.1,2.8,dark],[-13.7,-4.38,3.65,green],[-11.1,-5.05,3.7,dark],[-8.84,-5.30,3.0,lilac],
    [-6.43,-4.59,3.28,dark],[-4.7,-5.95,3.0,green],[-2.4,-4.4,2.6,dark],[0.1,-5.4,3.8,green],
    [2.9,-5.77,3.13,ochre],[5.2,-4.51,3.67,ochre],[8.2,-4.29,3.43,green],[10.75,-4.85,3.65,ochre],
    [13,-3.9,2.6,ochre],[15.1,-2.84,3.25,green],[15.87,0,2.63,ochre],[-15.4,3.52,2.4,green],
    [-1.45,4.9,2.2,green],[2.53,6.01,2.29,ochre],[15.0,4.13,2.27,ochre]
  ];
  for (const [x,z,height,colors] of trees) tree(parent, x, z, height, colors, Math.sin(x) * 0.2);

  const seed = randomSequence(250);
  for (let index = 0; index < 71; index++) {
    const angle = seed() * Math.PI * 2;
    const radius = 0.75 + seed() * 0.14;
    const x = Math.cos(angle) * 16.0 * radius, z = Math.sin(angle) * 8.4 * radius;
    const size = 0.16 + seed() * 0.31;
    const color = x < 1 ? 0x769c76 : 0xabaa6d;
    const pebble = round(parent, index % 3 ? color : 0xb6a990, x, size * 0.35, z, size, size * 0.49, size * 0.76, true);
    pebble.rotation.y = seed() * Math.PI;
  }
  for (const [x,z,size,color] of [[-15.5,-1,1.3,0x7c9890],[-12.25,-5.65,1.9,0x6f8d86],[-10,-6.12,1.2,0x8da49a],
    [-7.6,-5.42,1.43,0x8396a1],[-3.65,-5.5,1.7,0x7c928c],[3.2,-6.5,1.9,0x9a9a83],
    [7.1,-5.25,2.04,0x8e9981],[9.57,-6.11,1.68,0x8b987d],[14.44,-4.15,1.32,0xa69279],[1.59,-4.22,0.87,0x839486]]) {
    const boulder = round(parent, color, x, size * 0.46, z, size * 0.83, size, size * 0.59, true);
    boulder.rotation.set(0.09, x, -0.13);
  }

  const hills = [[-10.1,-5.44,2.62,0x7d9b7b],[4.99,-5.44,2.31,0x9eac77],[7.11,-5.82,2.64,0xa1a777]];
  for (const [x,z,size,color] of hills) {
    const hill = round(parent, color, x, -0.11, z, size, size * 0.57, size * 0.62, true);
    hill.rotation.y = 0.35;
  }
}
