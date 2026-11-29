import * as THREE from "three";

const TAU = 2 * Math.PI;
const meshMaterials = new Map();
const sphere = new THREE.SphereGeometry(1, 14, 9);
const rock = new THREE.IcosahedronGeometry(1, 0);
const cube = new THREE.BoxGeometry(1, 1, 1);
const cylinder = new Map();

function paint(color) {
  if (!meshMaterials.has(color)) {
    meshMaterials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.87 }));
  }
  return meshMaterials.get(color);
}

export function mesh(parent, geometry, color, x, y, z) {
  const material = color?.isMaterial ? color : paint(color);
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

export function group(parent, x = 0, y = 0, z = 0) {
  const part = new THREE.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

export function box(parent, color, x, y, z, width, height, depth) {
  const part = mesh(parent, cube, color, x, y, z);
  part.scale.set(width, height, depth);
  return part;
}

export function round(parent, color, x, y, z, width, height = width, depth = width, faceted = false) {
  const part = mesh(parent, faceted ? rock : sphere, color, x, y, z);
  part.scale.set(width, height, depth);
  return part;
}

export function column(parent, color, x, y, z, top, bottom, height, sides = 12) {
  const key = [top, bottom, height, sides].join("/");
  if (!cylinder.has(key)) cylinder.set(key, new THREE.CylinderGeometry(top, bottom, height, sides));
  return mesh(parent, cylinder.get(key), color, x, y, z);
}

export function rod(parent, color, from, to, radius, sides = 8) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const axis = end.clone().sub(start);
  const center = start.addScaledVector(axis, 0.5);
  const part = column(parent, color, center.x, center.y, center.z, radius, radius, 1, sides);
  part.scale.y = axis.length();
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
  return part;
}

export function ring(parent, material, x, y, z, radius, tube = 0.018, sides = 26) {
  const part = mesh(parent, new THREE.TorusGeometry(radius, tube, 5, sides), material, x, y, z);
  part.rotation.x = -Math.PI / 2;
  return part;
}

const shadowMaterial = new THREE.MeshBasicMaterial({
  color: 0x313f2a, transparent: true, opacity: 0.13, depthWrite: false, polygonOffset: true,
  polygonOffsetFactor: -1, polygonOffsetUnits: -1
});
const shadowGeometry = new THREE.CircleGeometry(1, 24);
export function shadow(parent, x, y, z, width, depth = width) {
  const decal = mesh(parent, shadowGeometry, shadowMaterial, x, y, z);
  decal.rotation.x = -Math.PI / 2;
  decal.scale.set(width, depth, 1);
  return decal;
}

function contour(rx, rz, wobble, phase, count) {
  return Array.from({ length: count }, (_, index) => {
    const angle = TAU * index / count;
    const scale = 1 + wobble * (0.7 * Math.sin(3 * angle + phase) + 0.3 * Math.cos(5 * angle));
    return new THREE.Vector2(Math.cos(angle) * rx * scale, Math.sin(angle) * rz * scale);
  });
}

export function patch(parent, color, x, y, z, rx, rz, wobble = 0.10, phase = 1, count = 35) {
  const points = contour(rx, rz, wobble, phase, count);
  const shape = new THREE.Shape(points.map(point => new THREE.Vector2(point.x, -point.y)));
  const part = mesh(parent, new THREE.ShapeGeometry(shape), color, x, y, z);
  part.rotation.x = -Math.PI / 2;
  return part;
}

export function landmass(parent, radiusX, radiusZ, topColor, layers) {
  const edge = contour(radiusX, radiusZ, 0.13, 0.1, 64);
  const positions = [], colors = [];
  const color = new THREE.Color();
  for (let row = 0; row < layers.length - 1; row++) {
    const top = layers[row], bottom = layers[row + 1];
    for (let i = 0; i < edge.length; i++) {
      const a = edge[i], b = edge[(i + 1) % edge.length];
      color.set(bottom.color).multiplyScalar(0.94 + 0.08 * Math.sin(i * 2.8 + row));
      const vertex = (point, layer) => {
        positions.push(point.x * layer.scale, layer.y, point.y * layer.scale);
        colors.push(color.r, color.g, color.b);
      };
      vertex(a, top);
      vertex(b, top);
      vertex(b, bottom);
      vertex(a, top);
      vertex(b, bottom);
      vertex(a, bottom);
    }
  }
  const sides = new THREE.BufferGeometry();
  sides.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  sides.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  sides.computeVertexNormals();
  mesh(parent, sides, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.96, side: THREE.DoubleSide
  }), 0, 0, 0);
  patch(parent, topColor, 0, 0.015, 0, radiusX, radiusZ, 0.13, 0.1, 64);
}

export function pathCurve(points, level) {
  return new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, level, z)));
}

export function path(parent, color, points, width, level = 0.045) {
  const curve = pathCurve(points, level);
  const vertices = [];
  const segments = points.length * 10;
  const edge = (t, sign) => {
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    return point.add(new THREE.Vector3(tangent.z, 0, -tangent.x).multiplyScalar(width * 0.5 * sign));
  };
  for (let i = 0; i < segments; i++) {
    const a = edge(i / segments, 1), b = edge(i / segments, -1);
    const c = edge((i + 1) / segments, 1), d = edge((i + 1) / segments, -1);
    for (const point of [a, b, d, a, d, c]) vertices.push(point.x, point.y, point.z);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  const material = paint(color).clone();
  material.side = THREE.DoubleSide;
  return mesh(parent, geometry, material, 0, 0, 0);
}

export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
