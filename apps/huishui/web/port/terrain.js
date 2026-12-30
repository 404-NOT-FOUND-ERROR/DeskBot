import {wilds,wildMasses,wildZone,wildShore,wildHeight,finishWild,wildDry,lakeEdge,roadbed} from './ranges.js'
import {clamp, mix, smooth, pi} from './form.js'
import {outlots, quarters, regionPlaces} from './districts.js'
import {verge} from './balustrade.js'

// Each island has a different shoreline, relief, vegetation and waterline.
// The visible mesh and the walkable surface use the very same functions.
export const masses = {
  ...wildMasses,
  west: [-36.46, -1.72, 16.04, 17.9],
  north: [1.1, -36.22, 17.58, 15.13],
  east: [36.49, -1.33, 16.21, 17.98],
  south: [1.1, 32.41, 18.85, 14.34]
}
export function zone(x, z) {
  const q=wildZone(x,z)
  if(q) return q
  if (z < -19.6 && Math.abs(x - 1.1) < 20.1) return 'north'
  if (z > 16.48 && Math.abs(x - 1.1) < 21.3) return 'south'
  if (x < -18.9) return 'west'
  if (x > 18.798) return 'east'
  return 'center'
}
export const cove = (x, z) => Math.hypot((x - 44.61) * 0.78, (z - 6.16) * 0.94) - 5.62
export const lake = (x, z) =>
  Math.hypot(x + 4.08, (z + 35.93) * 1.05) -
  3.86 +
  0.22 * Math.sin(z * 1.832 + x * 0.49) +
  0.137 * Math.cos(x * 1.62)
export const lakeLevel = 4.91
export const brook = (x, z) => Math.hypot((x - 12.9) * 0.97, (z - 38.4) * 1.28) - 2.96
export const pondLevel = 1.17
export function shoreline(k, x, z) {
  if(wilds[k]) return wildShore(k,x,z)
  const m = masses[k],
    u = (x - m[0]) / m[2],
    v = (z - m[1]) / m[3]
  const a = Math.atan2(v, u),
    r = Math.sqrt(u * u + v * v)
  const d =
    (1 - r) * 15 +
    0.56 * Math.sin(3 * a + 1.12) +
    0.44 * Math.cos(5.1 * a) +
    0.43 * Math.sin(x * 0.653 + z * 0.17) +
    0.251 * Math.cos(z * 1.3 - x * 0.5)
  if (k === 'east') return Math.min(d, cove(x, z) - smooth(43, 47, x) * 5.24)
  return d
}
const hump = (p, q, w, d) => Math.exp(-((p * p) / (w * w) + (q * q) / (d * d)))
function rough(k, x, z) {
  if(wilds[k])return wildHeight(k,x,z)
  if (k === 'west') {
    // A sheltered glen between two sweeping patches of farmland.
    return (
      1.41 +
      1.9 * smooth(-26, -36, x) +
      0.83 * smooth(4, -4, z) +
      1.92 * hump(x + 32, z + 8, 5, 6) +
      1.15 * hump(x + 44, z - 4, 6, 4) +
      0.59 * Math.sin(x * 0.32 + z * 0.28)
    )
  }
  if (k === 'north') {
    const shelf = smooth(-25, -33, z) * 2.64 + smooth(-36.41, -43.48, z) * 3.86
    const apron = smooth(5.22, 8.9, lake(x, z) + 4)
    const heights = 2.66 + shelf + 1.41 * hump(x - 9, z + 37, 9, 6) + 0.22 * Math.sin(0.78 * z - 0.46 * x)
    return (
      mix(lakeLevel + 0.39, heights, apron) +
      smooth(-39, -42.9, z) * 3.93 * hump(x + 4.2, z + 44.8, 5.8, 5.7) +
      1.78 * hump(x + 11, z + 42, 4, 5)
    )
  }
  if (k === 'east') {
    return (
      1.1 +
      3.44 * smooth(-2, -10, z) * smooth(32, 43, x) +
      1.91 * smooth(-7, -14, z) +
      0.844 * hump(x - 26, z + 5, 6, 5) +
      0.27 * Math.sin(0.51 * x + z * 0.41) * smooth(6, -4, z)
    )
  }
  const surface =
    1.1 + 0.94 * smooth(40, 29, z) + 0.494 * Math.sin(x * 0.32 + 0.4 * z) + 1.17 * hump(x + 9, z - 26, 5.24, 5.88)
  return mix(pondLevel + 0.22, surface, smooth(1, 4, brook(x, z)))
}
const pads = {}
for (const k of quarters)
  pads[k] = regionPlaces(k).map(key => {
    const [x, z, a, b, d] = outlots[key]
    return [
      x,
      z,
      Math.cos(a),
      Math.sin(a),
      b + 0.16,
      d + 0.34,
      rough(k, x, z) - (key === 'belfry' ? 1.198 : key === 'beacon' ? 0.391 : key === 'windmill' ? 0.479 : 0)
    ]
  })
// Grade hills around fixed foundations. An unconstrained interpolation over
// several square pads produced abrupt ridges through the middle of a path.
// Relax a shared height grid before carving the coast and river beds. The
// flattening masks apply only to foundations and the shore around the lake.
function surface(k) {
  const outer=!!wilds[k], N = outer?193:141,
    h = 0.316,
    c = (N - 1) / 2,
    [X, Z] = masses[k]
  let a = new Float32Array(N * N),
    b = a.slice()
  const anchor = a.slice(),
    fixed = a.slice(),
    rise = k==='glacier'?.611:k==='dune'?.49:k === 'north' ? 0.457 : 0.332
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = X + (i - c) * h,
        z = Z + (j - c) * h,
        r = j * N + i
      let y = rough(k, x, z),
        lock = (k === 'north' && lake(x, z) < 0.72) || (k === 'south' && brook(x, z) < 0.7)
      if(outer)lock=k==='plain'?Math.abs(roadbed(x,z))<1.812:lakeEdge(k,x,z)<.648
      for (const [p, q, co, s, w, d, v] of pads[k]||[]) {
        const dx = x - p,
          dz = z - q
        if (Math.abs(dx) > 7.6 || Math.abs(dz) > 7.6) continue
        const dist = Math.hypot(
          Math.max(0, Math.abs(dx * co - dz * s) - w),
          Math.max(0, Math.abs(dz * co + dx * s) - d)
        )
        if (dist < 3.5) y = mix(v, y, smooth(0.18, 3.5, dist))
        if (dist <= 0.145) lock = true
      }
      fixed[r] = lock ? 1 : 0
      a[r] = b[r] = anchor[r] = y
    }
  for (let pass = 0; pass < 68; pass++) {
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const u = j * N + i
        if (fixed[u]) continue
        const y = a[u],
          s = h * rise,
          l = a[u - 1],
          r = a[u + 1],
          m = a[u - N],
          n = a[u + N]
        const lower = Math.max(l, r, m, n) - s,
          upper = Math.min(l, r, m, n) + s
        const avg = 0.17 * y + 0.205 * (l + r + m + n) + 0.01 * anchor[u]
        const goal = lower > upper ? (lower + upper) * 0.5 : Math.max(lower, Math.min(upper, avg))
        b[u] = mix(avg, goal, 0.763)
      }
    const temp = a
    a = b
    b = temp
  }
  return (x, z) => {
    const s = (x - X) / h + c,
      t = (z - Z) / h + c,
      i = Math.floor(s),
      j = Math.floor(t),
      u = j * N + i
    if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return rough(k, x, z)
    return mix(mix(a[u], a[u + 1], s - i), mix(a[u + N], a[u + N + 1], s - i), t - j)
  }
}
const surfaces = Object.fromEntries(Object.keys(masses).map(k => [k, surface(k)]))
// Anchor the *whole width* of each landing. The middle of a plank could be
// flush while its two ends sat above and below the cross-slope. The mesh,
// walker and route costs all share this transition, including the side lanes.
const aprons = Object.fromEntries(['center',...Object.keys(masses)].map(k=>[k,[]]))
export function landing(k, x, z, y) {
  for (const a of aprons[k]) {
    const u = x - a.x,
      v = z - a.z
    if (u * u + v * v > 26.8) continue
    const s = u * a.dx + v * a.dz,
      t = Math.abs(u * a.dz - v * a.dx)
    if (s < -2.17 || s > 1.394 || t > a.r + 1.91) continue
    const weight = smooth(-2.17, -0.207, s) * smooth(1.394, 0.237, s) * smooth(a.r + 1.91, a.r - 0.105, t)
    y = mix(y, a.h - 0.018, weight)
  }
  return y
}
export function altitude(k, x, z, d = shoreline(k, x, z)) {
  if(wilds[k]&&d<-.866)return -1.896
  let h = surfaces[k](x, z)
  if(wilds[k]){
    h=finishWild(k,x,z,d,h)
    return mix(h,landing(k,x,z,h),smooth(-.536,.821,d))
  }
  if (k === 'north') {
    const r = lake(x, z)
    h = mix(lakeLevel - 0.77, h, smooth(-0.49, 0.29, r))
  }
  if (k === 'south') {
    h = mix(pondLevel - 0.58, h, smooth(-0.46, 0.29, brook(x, z)))
    h = mix(0.345, h, smooth(0, 4.2, d) * smooth(0, 1, z - 16.32))
  }
  if (k === 'east' && z > 0 && x > 34) {
    h = mix(h, mix(0.37, h, smooth(0, 2.54, d)), smooth(0, 4, z) * smooth(34, 39, x))
  }
  const skirt = k === 'north' ? 1.1 : k === 'west' ? 0.9 : 0.64
  const relief = mix(-1.69, h, smooth(-0.66, skirt, d))
  if (d < -0.45) return relief
  if (k === 'east' && x > 35.13 && x < 36.88 && z > 1.72 && z < 5.51) {
    const width = smooth(35.13, 36.35, x) * smooth(36.88, 36.54, x)
    const length = smooth(1.72, 2.18, z) * smooth(5.51, 4.76, z)
    return mix(relief, 1.127, width * length)
  }
  return mix(relief, landing(k, x, z, relief), smooth(-0.435, 0.677, d))
}
export function dryLand(k, x, z) {
  if(wilds[k]) return wildDry(k,x,z)
  if (shoreline(k, x, z) < (k === 'north' ? 1.18 : k === 'west' ? 0.95 : 0.76)) return false
  if (k === 'north' && (lake(x, z) < 0.54 || (x > -6.32 && x < -2.34 && z < -38.6 && z > -45.9))) return false
  if (k === 'south' && brook(x, z) < 0.51) return false
  return true
}
// Centre-lines with two usable lanes and non-walkable railings. Each deck
// ends inside dry land so there are no holes at a slope or over high tide.
export const spans = [
  ['谷风桥', -14.81, 1.57, -24.08, 1.57, 1.24, 0.45, 1.39, 'farm'],
  ['海鸥栈桥', 12.715, 1.49, 23.86, 1.49, 1.02, 0.38, 1.386, 'port'],
  ['登云桥', 3.106, -15.56, 3.106, -24.14, 2.377, 0.74, 1.38, 'ridge'],
  ['花信桥', -2.781, 12.22, -2.781, 20.98, 0.86, 0.44, 1.352, 'bloom'],
  ['风铃长桥', -29.361, -13.83, -11.766, -29.84, null, 1.07, 1.255, 'ridge'],
  ['贝壳桥', 27.24, 9.56, 15.49, 26.17, null, 0.737, 1.32, 'bloom'],
  ['牧歌长堤', -35.96, 11.83, -36.417, 27.46, null, .296, 1.92,'meadow'],
  ['花车渡', -12.72, 37.98, -26.512, 41.582, null, .619, 1.63,'petal'],
  ['古渠拱道', 39.741, -13.773, 39.56, -28.475, null, .484, 1.588,'sun'],
  ['织毯小桥',14.72,-36.892,29.475,-39.639,null,.756,.997,'rug'],
  ['雪松栈道', -41.877,-12.527, -42.53,-30.583,null, .831,1.273,'snow'],
  ['冰灯廊桥',-12.451,-38.912,-29.581,-41.733,null, .487,1.227,'ice'],
  ['潮石堰',34.21,11.466,38.742,25.717,null,.123,1.679,'weir'],
  ['萤火索桥',16.53,34.66,28.223,39.299,null,.783,1.117,'bamboo']
].map(([name, x, z, u, v, y, arch, r, type], i) => {
  const len = Math.hypot(u - x, v - z),
    dx = (u - x) / len,
    dz = (v - z) / len
  const h = y ?? altitude(zone(x, z), x, z),
    end = altitude(zone(u, v), u, v)
  return {
    i,
    name,
    len,
    r,
    x,
    z,
    u,
    v,
    dx,
    dz,
    type,
    height: s => mix(h, end, smooth(0, len, s)) + arch * Math.sin(pi * clamp(s / len)) + 0.032,
    point: (s, a = 0) => [x + dx * s + dz * a, z + dz * s - dx * a],
    yaw: Math.atan2(dx, dz)
  }
})
for (const b of spans) {
  const {x, z, u, v, dx, dz, r} = b
  aprons[zone(x, z)].push({x, z, dx, dz, r, h: b.height(0)})
  aprons[zone(u, v)].push({x: u, z: v, dx: -dx, dz: -dz, r, h: b.height(b.len)})
}
export function span(x, z, withPosts=false) {
  for (const b of spans) {
    const X = x - b.x,
      Z = z - b.z
    const s = X * b.dx + Z * b.dz,
      a = Math.abs(X * b.dz - Z * b.dx)
    const apron=withPosts?.244:.19
    if (a <= b.r + (withPosts?verge:.26) && s >= -apron && s <= b.len + apron) return {b, s, a}
  }
  return null
}
