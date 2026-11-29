import { group, landmass, patch, path, randomSequence, round } from "./terrain.mjs";
import { places, regions, routes } from "./world.mjs";
import { buildBridge, buildEdges, tree } from "./scenes/grounds.mjs";
import { buildCourtyard } from "./scenes/kitchen.mjs";
import { buildRoute } from "./scenes/routes.mjs";
import { buildWaterside, waterline } from "./scenes/wetland.mjs";
import { buildWoodland, woodlandLandmarks } from "./scenes/woodland.mjs";
import { townLandmarks } from "./scenes/town-landmarks.mjs";
import { buildHarbor, buildSnowfield, frontierLandmarks } from "./scenes/frontiers.mjs";
import { buildFleet } from "./scenes/vehicles.mjs";
import { parcel } from "./scenes/props.mjs";

const townLayers = [
  { y: 0.01, scale: 1, color: 0xb9bb76 },
  { y: -0.26, scale: 1.023, color: 0x9eaa6a },
  { y: -0.59, scale: 1.012, color: 0xaba373 },
  { y: -0.91, scale: 0.994, color: 0xa19a68 },
  { y: -1.33, scale: 0.95, color: 0x898e64 },
  { y: -1.67, scale: 0.87, color: 0x697b59 }
];

function buildTownLayout(ground) {
  landmass(ground, 33.8, 18.1, 0xa8b477, townLayers);
  patch(ground, 0x93a26f, -16.55, 0.020, -6.15, 11.9, 7.85, 0.14, 1.3, 50);
  patch(ground, 0xbcb482, 7.4, 0.019, -7.28, 16.3, 6.5, 0.19, 2.6, 50);
  patch(ground, 0x9ca98a, 20.25, 0.021, -2.75, 9.75, 7.6, 0.13, 0.7, 44);
  patch(ground, 0xb0ae77, 4.95, 0.022, 10.05, 17.45, 4.88, 0.13, 2.0, 48);
  patch(ground, 0x9aaa72, -8.9, 0.022, 0.3, 7.7, 6.2, 0.19, 1.59, 54);
  patch(ground, 0xbec180, 9.8, 0.024, 0.25, 7.3, 5.6, 0.17, 0.8, 54);
  path(ground, 0xd9bf87, [[-12, 5.2], [-8.8, 4.95], [-5.8, 3.75], [-2.8, 1.3], [0.7, 1.62], [4, 3.3], [8, 4.6], [14.6, 3.9]], 1.17);
  path(ground, 0xe4cfa0, [[6.8, 4.4], [7.3, 2.7], [8.15, 0.75], [10, -2.7]], 0.94);
  path(ground, 0xc8b280, [[-11.5, 4.9], [-12.4, 3.1], [-13.8, -0.2], [-12.9, -3.6]], 0.75);
  patch(ground, 0xd6b086, 10.3, 0.033, 1.15, 5.23, 3.2, 0.10);
  waterline(ground, -8.85, 0.041, 0.4, 5.19, 3.53);
  waterline(ground, -2.9, 0.037, -0.55, 2.34, 1.8);
  const neighborhoods = [buildWaterside(ground), buildCourtyard(ground)];
  buildBridge(ground);
  buildEdges(ground);
  surroundTown(ground);
  return {
    animatedRoots: neighborhoods.flatMap(area => area.animatedRoots),
    update(state, context) {
      for (const area of neighborhoods) area.update(state, context);
    }
  };
}

function surroundTown(ground) {
  const sage = [0x829f77, 0x9cb283, 0x68886d];
  const ochre = [0xbd986d, 0xdbb682, 0xaa8465];
  const spruce = [0x71988a, 0x8fb099, 0x5e8478];
  for (const [x, z, height, color] of [
    [-30.75,-0.75,3,sage],[-26.85,-5.65,3.6,spruce],[-23.45,-8.15,3.0,sage],[-19.35,-10.35,3.35,spruce],
    [-9.85,-13.05,3.3,sage],[-1.8,-14.2,2.8,spruce],[5.75,-15.5,3.6,sage],[16,-10.3,3.1,ochre],
    [22.4,-7.6,2.85,spruce],[26.4,-6.7,3.7,sage],[29.2,-2.35,2.8,ochre],[30.35,3.0,2.8,sage],
    [25.15,8.85,2.6,ochre],[21.15,11.5,3.3,ochre],[11.9,14.9,2.9,sage],[6.85,13.4,2.7,ochre],
    [-3.55,14.1,2.9,sage],[-7.9,12.1,2.6,ochre],[-14,10.5,3.0,sage],[-23.8,8.7,2.55,spruce]
  ]) tree(ground, x, z, height, color, Math.sin(z) * 0.16);

  const random = randomSequence(6428);
  for (let i = 0; i < 48; i++) {
    const angle = random() * 2 * Math.PI;
    const radius = 0.78 + random() * 0.14;
    const size = 0.14 + random() * 0.39;
    round(ground, i % 2 ? 0x9c9f81 : 0xa7af8d, Math.cos(angle) * 32.5 * radius, size * 0.33,
      Math.sin(angle) * 16.25 * radius, size, size * 0.62, size * 0.82, true).rotation.y = angle;
  }
}

const layouts = { town: buildTownLayout, woodland: buildWoodland, harbor: buildHarbor, snowfield: buildSnowfield };
const landmarks = { ...townLandmarks, ...woodlandLandmarks, ...frontierLandmarks };

export function buildScenery(scene) {
  const areas = regions.map(({ layout, origin: [x, z], placeIds }) => {
    const root = group(scene, x, 0, z);
    const sections = [layouts[layout](root)];
    for (const id of placeIds) {
      const place = places[id];
      if (!place.landmark) continue;
      const { kind, anchor } = place.landmark;
      const [ax, ay, az, angle] = place.anchors[anchor];
      const landmark = group(root, ax - x, ay, az - z);
      landmark.rotation.y = angle;
      const section = landmarks[kind](landmark, place);
      if (section) sections.push(section);
    }
    return { root, sections, animatedRoots: sections.flatMap(section => section.animatedRoots ?? []) };
  });
  const paths = group(scene);
  const highlights = new Map(Object.values(routes).map(route => [route.id, buildRoute(paths, route)]));
  const fleet = buildFleet(scene, Object.values(routes));
  const delivery = parcel(scene, 0, 0, 0);
  delivery.visible = false;
  let activeRoute;

  return {
    batches: [...areas, { root: paths, animatedRoots: [...highlights.values()] }],
    placeVehicles(frame, previous, progress, time) {
      const riders = fleet.present(frame, previous, progress, time);
      const instance = frame.parcel;
      delivery.visible = Boolean(instance?.anchor);
      if (instance?.anchor) {
        const [x, y, z, angle] = places[frame.place].anchors[instance.anchor];
        delivery.position.set(x, y, z);
        delivery.rotation.y = angle;
      }
      return riders;
    },
    rideCenter: fleet.rideCenter,
    showRoute(route) {
      if (activeRoute === route) return;
      if (activeRoute) highlights.get(activeRoute).visible = false;
      if (route) highlights.get(route).visible = true;
      activeRoute = route;
    },
    update(state, context) {
      for (const { sections } of areas) {
        for (const section of sections) section.update(state, context);
      }
    }
  };
}
