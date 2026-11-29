import { landmarkKinds, placeEmblems, regionLayouts, vehicleKinds } from "../src/region-layouts.mjs";
import { poses } from "../src/story-settings.mjs";
import { contentCheck, contentId, foldersIn, parseContent } from "./content-files.mjs";

export async function loadWorld(z, directory = new URL("../world/regions/", import.meta.url)) {
  const id = contentId(z);
  const copy = max => z.string().trim().min(1).max(max);
  const point = z.tuple([z.number(), z.number()]);
  const position = z.tuple([z.number(), z.number(), z.number()]);
  const anchor = z.tuple([z.number(), z.number(), z.number(), z.number()]);
  const practice = z.strictObject({
    id,
    label: copy(20),
    anchor: id,
    pose: z.enum(poses),
    methodId: id.optional()
  });
  const place = z.strictObject({
    id: id.refine(value => value !== "overview", "overview 留给世界一览。"),
    name: copy(16),
    emblem: z.enum(placeEmblems),
    center: position,
    viewWidth: z.number().min(8).max(60).default(16.7),
    entrance: id,
    anchors: z.record(id, anchor),
    landmark: z.strictObject({ kind: z.enum(landmarkKinds), anchor: id }).optional(),
    about: copy(120),
    wonder: copy(80),
    practices: z.array(practice).default([])
  });
  const route = z.strictObject({
    id,
    from: id,
    to: id,
    fromAnchor: id.optional(),
    toAnchor: id.optional(),
    surface: z.enum(["trail", "cobble", "boardwalk", "water"]),
    vehicle: z.enum(Object.keys(vehicleKinds)).optional(),
    waypoints: z.array(point).default([])
  });
  const schema = z.strictObject({
    schema: z.literal("deskbot.life-preview.region.v1"),
    id,
    version: z.number().int().positive(),
    name: copy(16),
    layout: z.enum(Object.keys(regionLayouts)),
    origin: point,
    about: copy(120).optional(),
    places: z.array(place).min(1),
    routes: z.array(route).default([])
  });

  const regions = [];
  const places = Object.create(null);
  const routes = Object.create(null);
  const regionChecks = new Map();
  const pendingRoutes = [];
  const bounds = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };

  for (const folder of await foldersIn(directory)) {
    const file = new URL("region.json", folder);
    const { places: localPlaces, routes: localRoutes, ...region } = await parseContent(file, schema);
    const check = contentCheck(file, region);
    check(!regionChecks.has(region.id), "content_id_duplicate", ["id"], "重复地区 ID " + region.id);
    regionChecks.set(region.id, check);
    const [x, zOrigin] = region.origin;
    const { width, depth } = regionLayouts[region.layout];
    const inFootprint = ([localX, , localZ]) => Math.abs(localX) <= width / 2 && Math.abs(localZ) <= depth / 2;
    const project = ([localX, y, localZ, ...rest]) => [localX + x, y, localZ + zOrigin, ...rest];
    bounds.minX = Math.min(bounds.minX, x - width / 2);
    bounds.maxX = Math.max(bounds.maxX, x + width / 2);
    bounds.minZ = Math.min(bounds.minZ, zOrigin - depth / 2);
    bounds.maxZ = Math.max(bounds.maxZ, zOrigin + depth / 2);

    for (const [index, local] of localPlaces.entries()) {
      const path = ["places", index];
      check(!Object.hasOwn(places, local.id), "content_id_duplicate", [...path, "id"], "重复地点 ID " + local.id);
      check(inFootprint(local.center), "content_position_outside_region", [...path, "center"], "地点中心超出地形范围 " + local.id);
      check(Object.hasOwn(local.anchors, local.entrance), "content_reference_unknown", [...path, "entrance"],
        "地点入口锚点不存在 " + local.id + "／" + local.entrance, { reference: local.entrance, expected: "地点内的锚点 ID" });
      for (const [key, value] of Object.entries(local.anchors)) {
        check(inFootprint(value), "content_position_outside_region", [...path, "anchors", key], "地点锚点超出地形范围 " + local.id + "／" + key);
      }
      if (local.landmark) {
        check(Object.hasOwn(local.anchors, local.landmark.anchor), "content_reference_unknown", [...path, "landmark", "anchor"],
          "地标锚点不存在 " + local.id + "／" + local.landmark.anchor,
          { reference: local.landmark.anchor, expected: "地点内的锚点 ID" });
      }
      const practices = Object.create(null);
      for (const [practiceIndex, item] of local.practices.entries()) {
        const practicePath = [...path, "practices", practiceIndex];
        check(!Object.hasOwn(practices, item.id), "content_id_duplicate", [...practicePath, "id"],
          "地点有重复实践 " + local.id + "／" + item.id);
        check(Object.hasOwn(local.anchors, item.anchor), "content_reference_unknown", [...practicePath, "anchor"],
          "实践锚点不存在 " + local.id + "／" + item.anchor, { reference: item.anchor, expected: "地点内的锚点 ID" });
        practices[item.id] = item;
      }
      places[local.id] = {
        ...local,
        regionId: region.id,
        center: project(local.center),
        anchors: Object.fromEntries(Object.entries(local.anchors).map(([key, value]) => [key, project(value)])),
        practices
      };
    }
    regions.push({ ...region, width, depth, placeIds: localPlaces.map(item => item.id) });
    for (const [index, item] of localRoutes.entries()) pendingRoutes.push({ item, index, x, zOrigin, check });
  }

  for (const region of regions) {
    regionChecks.get(region.id)(region.id !== "overview" && !Object.hasOwn(places, region.id),
      "content_id_conflict", ["id"], "地区 ID 与地图视角或地点重复 " + region.id);
  }
  for (const { item, index, x, zOrigin, check } of pendingRoutes) {
    const path = ["routes", index];
    check(!Object.hasOwn(routes, item.id), "content_id_duplicate", [...path, "id"], "重复通路 ID " + item.id);
    const from = places[item.from], to = places[item.to];
    for (const field of ["from", "to"]) {
      check(Object.hasOwn(places, item[field]), "content_reference_unknown", [...path, field],
        "通路两端须是已登记地点 " + item.id + "，未找到 " + item[field],
        { reference: item[field], expected: "已登记的地点 ID" });
    }
    check(from !== to, "content_route_same_endpoint", [...path, "to"], "通路两端须是不同地点 " + item.id);
    if (item.vehicle) {
      check(vehicleKinds[item.vehicle].surfaces.includes(item.surface), "content_vehicle_surface_mismatch", [...path, "surface"],
        "载具与通路类型不匹配 " + item.id, { reference: item.surface, expected: vehicleKinds[item.vehicle].surfaces });
    }
    const endpoint = (location, field) => {
      const key = item[field] ?? location.entrance;
      check(Object.hasOwn(location.anchors, key), "content_reference_unknown", [...path, field],
        "通路锚点不存在 " + item.id + "／" + key, { reference: key, expected: "通路端点的锚点 ID" });
      const [x, , z] = location.anchors[key];
      return [x, z];
    };
    const points = [
      endpoint(from, "fromAnchor"),
      ...item.waypoints.map(([localX, localZ]) => [x + localX, zOrigin + localZ]),
      endpoint(to, "toAnchor")
    ];
    for (const [x, z] of points) {
      bounds.minX = Math.min(bounds.minX, x);
      bounds.maxX = Math.max(bounds.maxX, x);
      bounds.minZ = Math.min(bounds.minZ, z);
      bounds.maxZ = Math.max(bounds.maxZ, z);
    }
    for (const [pointIndex, [x, z]] of points.slice(1).entries()) {
      const field = pointIndex < item.waypoints.length ? ["waypoints", pointIndex] : [item.toAnchor ? "toAnchor" : "to"];
      check(Math.hypot(x - points[pointIndex][0], z - points[pointIndex][1]) > 0,
        "content_route_point_duplicate", [...path, ...field], "通路相邻坐标重复 " + item.id);
    }
    const { waypoints, ...definition } = item;
    routes[item.id] = { ...definition, points };
  }
  return { regions, places, routes, bounds };
}
