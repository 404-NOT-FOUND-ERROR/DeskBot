import * as THREE from "three";
import { box, column, group, mesh, patch, ring, rod, round, shadow } from "../terrain.mjs";
import { cream, darkWood, lantern, leaf, lightWood, plants, wood } from "./props.mjs";

const slate = 0x526a68;

function kitchenRoof(parent) {
  const profile = new THREE.Shape();
  profile.moveTo(-2.43, 0);
  profile.quadraticCurveTo(-0.86, 0.54, 0, 1.25);
  profile.lineTo(0.23, 1.11);
  profile.lineTo(0.23, 0.86);
  profile.lineTo(0, 0.93);
  profile.quadraticCurveTo(-1.02, 0.23, -2.43, -0.18);
  profile.closePath();
  const roofGeometry = new THREE.ExtrudeGeometry(profile, {
    depth: 4.96, bevelEnabled: true, bevelThickness: 0.075, bevelSize: 0.05, bevelSegments: 2, curveSegments: 8
  });
  const roof = mesh(parent, roofGeometry, 0xb46651, 2.48, 2.98, 0);
  roof.rotation.y = -Math.PI / 2;
  rod(parent, 0xe0a072, [-2.56,4.24,0.04], [2.56,4.24,0.04], 0.095);
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.34;
    const slopePaint = i % 3 === 0 ? 0xd18a69 : 0xc37759;
    const curve = [[x,4.23,0],[x,3.84,-0.67],[x,3.57,-1.20],[x,3.31,-1.78],[x,3.02,-2.40]];
    for (let step = 0; step < curve.length - 1; step++) {
      rod(parent, slopePaint, curve[step], curve[step + 1], 0.061, 5);
    }
  }
  for (const x of [-2.09,2.09]) {
    rod(parent, darkWood, [x,4.14,0], [x,2.88,1.82], 0.115, 6);
  }
  const chimney = column(parent, 0x876c5a, 1.14, 3.96, -0.96, 0.23, 0.29, 1.16, 8);
  chimney.rotation.z = -0.08;
  column(parent, 0xa47e64, 1.18, 4.55, -0.96, 0.32, 0.26, 0.15, 8);
}

function bowl(parent, x, y, z, served, color = 0xe5d4a7, size = 1) {
  const setting = group(parent, x, y, z);
  setting.scale.setScalar(size);
  column(setting, color, 0, 0.115, 0, 0.265, 0.15, 0.20, 12);
  ring(setting, color, 0, 0.21, 0, 0.25, 0.033, 18);
  if (served) {
    column(setting, 0xd39a55, 0, 0.218, 0, 0.226, 0.22, 0.027, 12);
    leaf(setting, 0xa1ae61, 0.05, 0.237, -0.04, 0.10, 0.1);
  } else {
    column(setting, 0x9b8669, 0, 0.201, 0, 0.216, 0.219, 0.014, 12);
  }
  return setting;
}

export function buildCourtyard(parent) {
  const yard = group(parent, 9.03, 0.02, -0.35);
  shadow(yard, 0, 0.04, 0.04, 3.20, 2.30);
  patch(yard, 0xc7936e, 0, 0.08, 0.05, 2.80, 2.52, 0.05, 1);
  box(yard, 0xe1b58a, 0, 0.12, 0.06, 4.55, 0.20, 3.98);
  for (let n = -4; n <= 4; n++) box(yard, n % 2 ? 0xd4a279 : 0xdeb08a, n * 0.49, 0.228, 0.06, 0.47, 0.024, 3.92);
  for (const x of [-2.09, 2.09]) {
    for (const z of [-1.58, 1.60]) {
      column(yard, darkWood, x, 1.75, z, 0.12, 0.18, 3.04, 8);
      column(yard, 0x825f4b, x, 0.34, z, 0.21, 0.23, 0.23, 8);
    }
    rod(yard, darkWood, [x, 2.63, -1.85], [x, 2.63, 1.95], 0.13);
  }
  box(yard, 0xe9c594, 0, 1.42, -1.77, 4.17, 2.36, 0.20);
  box(yard, 0xaf825a, 0, 1.49, -1.61, 2.43, 0.11, 0.45);
  for (let i = -2; i <= 2; i++) {
    column(yard, i % 2 ? 0xae7858 : 0x748e80, i * 0.39, 1.68, -1.52, 0.13, 0.16, 0.34, 10);
    column(yard, cream, i * 0.39, 1.86, -1.52, 0.089, 0.125, 0.07, 8);
  }
  box(yard, wood, 0, 2.78, 1.70, 4.39, 0.22, 0.21);
  box(yard, 0xe3bc83, 0, 2.45, 1.83, 1.57, 0.36, 0.10);
  for (let i = -2; i <= 2; i++) {
    const small = round(yard, 0xae684f, i * 0.22, 2.47, 1.897, 0.046, 0.052, 0.025);
    small.rotation.z = i * 0.2;
  }
  kitchenRoof(yard);

  const hearth = group(yard, -0.55, 0.23, 1.18);
  column(hearth, 0x736557, 0, 0.20, 0, 0.69, 0.78, 0.4, 13);
  column(hearth, 0xc2835e, 0, 0.48, 0, 0.59, 0.68, 0.27, 13);
  const fire = new THREE.MeshStandardMaterial({ color: 0xf3a651, emissive: 0xf9934b, emissiveIntensity: 0.6, roughness: 0.88 });
  const warmFire = round(hearth, fire, 0, 0.33, 0.65, 0.27, 0.16, 0.06);
  round(hearth, slate, 0, 0.84, 0, 0.66, 0.38, 0.61);
  ring(hearth, 0xc69464, 0, 1.102, 0, 0.56, 0.052);
  column(hearth, 0xe4b565, 0, 1.088, 0, 0.52, 0.52, 0.048);
  const handles = [-1, 1].map(sign => ring(hearth, wood, sign * 0.66, 0.88, 0, 0.20, 0.046));
  for (const handle of handles) handle.rotation.x = -0.15;

  const steamTint = new THREE.MeshBasicMaterial({ color: 0xffecc9, transparent: true, opacity: 0.20, depthWrite: false });
  const steam = Array.from({ length: 9 }, (_, index) => ({
    puff: round(hearth, steamTint.clone(), 0, 1.22, 0.03, 0.15, 0.12, 0.12),
    offset: index / 9
  }));

  const longTable = group(parent, 12.57, 0.06, 0.56);
  longTable.rotation.y = -0.08;
  shadow(longTable, 0.10, 0.017, 0.01, 1.76, 0.93);
  for (const x of [-1.14, 1.14]) {
    for (const z of [-0.36, 0.36]) column(longTable, wood, x, 0.46, z, 0.064, 0.08, 0.81, 8);
  }
  box(longTable, lightWood, 0, 0.91, 0, 3.24, 0.18, 1.37);
  box(longTable, 0xbb7963, 0, 1.015, 0, 2.14, 0.03, 0.47);
  for (const z of [-0.99, 0.99]) {
    box(longTable, wood, 0.94, 0.42, z, 1.53, 0.15, 0.35);
    for (const x of [0.35, 1.54]) column(longTable, darkWood, x, 0.21, z, 0.06, 0.065, 0.39, 8);
  }
  const settings = group(longTable);
  const served = group(longTable);
  for (const [x,z,color] of [[-0.72,0.14,0xf1dcad],[0.61,-0.18,0xb1bb9c],[1.22,0.16,0xefd39c]]) {
    bowl(settings, x, 1.03, z, false, color, 0.82);
    bowl(served, x, 1.03, z, true, color, 0.82);
  }
  const bench = group(parent, 10.45, 0.01, 4.65);
  box(bench, lightWood, 0, 0.42, 0, 1.55, 0.13, 0.45);
  for (const x of [-0.54, 0.54]) box(bench, wood, x, 0.20, 0, 0.14, 0.40, 0.39);

  const lanternMaterial = new THREE.MeshStandardMaterial({
    color: cream, emissive: 0xf5a648, emissiveIntensity: 0.17, roughness: 0.67
  });
  for (const [x,z,height] of [[5.12,4.12,2.22],[14.22,2.9,2.45],[11.75,-2.4,2.13],[14.44,-0.87,1.9]]) {
    lantern(parent, x, 0, z, height, lanternMaterial);
  }
  const roomLight = new THREE.PointLight(0xffba75, 10, 17, 2);
  roomLight.position.set(8.8, 3.15, 2.7);
  parent.add(roomLight);

  for (const [x,z,color] of [[6.31,0.8,0x977d63],[11.87,-0.8,0xa06c50],[13.99,-2.95,0x856f52],[14.91,1.6,0xa97d57]]) {
    column(parent, color, x, 0.33, z, 0.29, 0.22, 0.55, 11);
    const potted = plants(parent, x, z, 0x879e5e, 0.48, 4, 0xf1b580);
    potted.position.y = 0.51;
  }
  return {
    animatedRoots: [settings, served, warmFire, ...steam.map(({ puff }) => puff)],
    update(state, { time, night }) {
      const cooking = state.soup === "boiling";
      lanternMaterial.emissiveIntensity = 0.16 + night * 1.9;
      roomLight.intensity = (cooking ? 9 : 2.6) + night * 15;
      warmFire.visible = cooking;
      fire.emissiveIntensity = 0.58 + Math.sin(time * 4) * 0.16 + night * 0.28;
      served.visible = state.soup === "served";
      settings.visible = !served.visible;
      for (const { puff, offset } of steam) {
        const range = (time * 0.45 + offset) % 1;
        puff.visible = cooking;
        puff.position.set(Math.sin(range * 4 + offset * 2) * 0.18, 1.24 + range * 1.54, 0.06 + 0.4 * range);
        puff.scale.setScalar(0.11 + range * 0.29);
        puff.material.opacity = 0.38 * Math.sin(range * Math.PI);
      }
    }
  };
}
