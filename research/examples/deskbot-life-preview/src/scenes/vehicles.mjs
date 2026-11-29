import * as THREE from "three";
import { box, column, group, pathCurve, rod, round } from "../terrain.mjs";
import { darkWood, lightWood, parcel, wood } from "./props.mjs";

function postCart(root) {
  box(root, 0x80624a, 0, 0.53, -0.02, 1.53, 0.18, 2.20);
  box(root, 0x507d6e, 0, 0.71, -0.36, 1.46, 0.33, 1.29);
  box(root, 0xc39a61, 0, 0.66, 0.49, 1.30, 0.11, 0.76);
  for (const x of [-0.64, 0.64]) {
    box(root, lightWood, x, 0.96, -0.37, 0.095, 0.38, 1.32);
  }
  for (const z of [-0.98, 0.87]) box(root, lightWood, 0, 0.86, z, 1.41, 0.36, 0.09);
  box(root, 0xc79c69, 0, 1.03, -0.81, 1.42, 0.09, 0.11);
  box(root, 0x9aa883, 0.52, 0.61, 1.02, 0.20, 0.22, 0.20);
  round(root, 0xffd88f, 0.52, 0.79, 1.06, 0.14, 0.18, 0.12);
  rod(root, 0x716650, [-0.52, 0.73, 0.94], [-0.60, 1.35, 0.96], 0.043);
  round(root, 0xd4ad6b, -0.60, 1.37, 0.96, 0.10, 0.12, 0.10);
  const wheels = [];
  for (const x of [-0.79, 0.79]) {
    for (const z of [-0.71, 0.64]) {
      const wheel = group(root, x, 0.38, z);
      const tire = column(wheel, 0x4c4f4b, 0, 0, 0, 0.28, 0.28, 0.15, 12);
      tire.rotation.z = Math.PI / 2;
      const face = column(wheel, 0xc19b6d, Math.sign(x) * 0.085, 0, 0, 0.195, 0.195, 0.055, 10);
      face.rotation.z = Math.PI / 2;
      const spoke = box(wheel, darkWood, Math.sign(x) * 0.119, 0, 0, 0.033, 0.32, 0.055);
      spoke.rotation.x = 0.44;
      wheels.push(wheel);
    }
  }
  return {
    seats: [[0.03, 0.69, 0.43], [-0.46, 0.85, -0.39], [0.42, 0.85, -0.39]],
    cargo: [0, 0.75, -0.78],
    animate(distance) { for (const wheel of wheels) wheel.rotation.x = distance / 0.28; }
  };
}

function shellSkiff(root) {
  round(root, 0xc58b80, 0, 0.15, 0, 1.17, 0.34, 1.46, true);
  round(root, 0xf4d4ae, 0, 0.35, 0, 1.01, 0.19, 1.29);
  for (const x of [-0.97, 0.97]) {
    rod(root, 0xf1cfab, [x * 0.64, 0.56, -1.11], [x, 0.56, -0.29], 0.085);
    rod(root, 0xf1cfab, [x, 0.56, -0.29], [x * 0.45, 0.57, 1.14], 0.073);
  }
  box(root, lightWood, 0, 0.58, -0.03, 1.57, 0.11, 0.36);
  const shell = group(root, 0, 0.6, -1.0);
  for (let index = -3; index <= 3; index++) {
    const rib = round(shell, index % 2 ? 0xecc2a8 : 0xffdcba, index * 0.20, 0.40 - Math.abs(index) * 0.036, 0,
      0.19, 0.63 - Math.abs(index) * 0.055, 0.145, true);
    rib.rotation.z = -index * 0.11;
  }
  rod(root, wood, [0.74, 0.54, 0.29], [1.52, 0.32, -0.55], 0.045);
  const oar = box(root, lightWood, 1.49, 0.35, -0.59, 0.31, 0.08, 0.48);
  oar.rotation.y = -0.5;
  return {
    seats: [[-0.36, 0.51, 0.58], [0.44, 0.52, 0.02], [-0.41, 0.52, -0.55]],
    cargo: [0.10, 0.50, 0.62]
  };
}

const models = { "post-cart": postCart, "shell-skiff": shellSkiff };
const up = new THREE.Vector3(0, 1, 0);

export function buildFleet(scene, routes) {
  const fleet = new Map();
  const curves = new Map();
  const riders = new Map();
  for (const route of routes) {
    const kind = route.vehicle;
    if (!kind) continue;
    const curve = pathCurve(route.points, route.surface === "water" ? -0.25 : 0.052);
    curves.set(route.id, { route, curve });
    if (!fleet.has(kind)) {
      const root = group(scene);
      const { cargo, ...model } = models[kind](root);
      const load = parcel(root, ...cargo);
      load.scale.setScalar(0.72);
      fleet.set(kind, { root, load, home: route.id, ...model });
    }
  }
  return {
    rideCenter(ride, departure, progress) {
      const { route, curve } = curves.get(ride.route);
      return curve.getPointAt(route.from === departure ? progress : 1 - progress);
    },
    present(frame, prior, progress, time) {
      riders.clear();
      const arrival = frame.via && prior?.ride?.route === frame.via;
      const trip = curves.get(frame.ride?.route ?? frame.trip?.route ?? (arrival ? frame.via : null));
      const departure = arrival ? prior.place : frame.place;
      const leg = frame.trip?.status === "postponed" ? 0 : progress;
      for (const [kind, model] of fleet) {
        const active = trip?.route.vehicle === kind;
        const { route, curve } = active ? trip : curves.get(model.home);
        const forward = !active || route.from === departure;
        const along = active ? (forward ? leg : 1 - leg) : 0.06;
        const position = curve.getPointAt(along);
        const tangent = curve.getTangentAt(along);
        const heading = Math.atan2(tangent.x, tangent.z) + (forward ? 0 : Math.PI);
        if (route.surface === "water") position.y += Math.sin(time * 2.6) * 0.045;
        model.root.position.copy(position);
        model.root.rotation.y = heading;
        model.load.visible = active && frame.parcel?.state === "aboard";
        model.animate?.(curve.getLength() * along);
        if (active && frame.ride) {
          for (const [index, id] of frame.ride.passengers.entries()) {
            const [x, y, z] = model.seats[index];
            const location = new THREE.Vector3(x, y, z).applyAxisAngle(up, heading).add(position);
            riders.set(id, [location.x, location.y, location.z, heading]);
          }
        }
      }
      return riders;
    }
  };
}
