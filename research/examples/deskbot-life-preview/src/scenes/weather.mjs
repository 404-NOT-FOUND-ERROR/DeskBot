import * as THREE from "three";
import { randomSequence } from "../terrain.mjs";

export function buildWeather(scene, bounds, distance) {
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const random = randomSequence(3628);
  const drops = Array.from({ length: Math.min(1200, Math.ceil(width * depth / 6.88)) }, () => ({
    x: bounds.minX + random() * width, z: bounds.minZ + random() * depth, offset: random()
  }));
  const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({
    color: 0xe0f2ec, transparent: true, opacity: 0.63, depthWrite: false
  }));
  const snow = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({
    color: 0xf3f5f6, size: 2.5, sizeAttenuation: false, transparent: true, opacity: 0.79, depthWrite: false
  }));
  const rainPosition = new THREE.BufferAttribute(new Float32Array(drops.length * 6), 3).setUsage(THREE.DynamicDrawUsage);
  const snowPosition = new THREE.BufferAttribute(new Float32Array(drops.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
  rain.geometry.setAttribute("position", rainPosition);
  snow.geometry.setAttribute("position", snowPosition);
  rain.frustumCulled = snow.frustumCulled = false;
  scene.add(rain, snow);
  const fog = new THREE.Fog(0xb0cbc5, 31 * distance, 57 * distance);

  return {
    present(condition, t) {
      const heavySnow = condition === "heavy-snow";
      rain.visible = condition === "rain";
      snow.visible = condition === "snow" || heavySnow;
      scene.fog = condition === "mist" ? fog : null;
      if (rain.visible) {
        drops.forEach(({ x, z, offset }, index) => {
          const y = (1 - (t * 0.73 + offset) % 1) * 10;
          rainPosition.setXYZ(index * 2, x + y * 0.14, y, z);
          rainPosition.setXYZ(index * 2 + 1, x + (y + 0.3) * 0.14, y + 0.3, z + 0.02);
        });
        rainPosition.needsUpdate = true;
      }
      if (snow.visible) {
        snow.material.size = heavySnow ? 4.1 : 2.5;
        const wind = heavySnow ? 0.32 : 0.1;
        drops.forEach(({ x, z, offset }, index) => {
          const y = (1 - (t * (heavySnow ? 0.27 : 0.18) + offset) % 1) * 10;
          snowPosition.setXYZ(index, x + Math.sin(t * 0.7 + offset * 19) * 0.66, y, z + y * wind);
        });
        snowPosition.needsUpdate = true;
      }
    }
  };
}
