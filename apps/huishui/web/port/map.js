import {setback,verge} from './balustrade.js'
import {landscapePlan} from './basin.js'
import {activeSoil} from './banks.js'
import {quay} from './lagoon.js'
import {dress} from './roadbook.js'
import {bounds} from './ranges.js'
import {T, clamp, mix, smooth, V, pi} from './form.js'
import {producers} from './guild.js'
import {zone, altitude, shoreline, dryLand, span, landing} from './terrain.js'
import {outlots, entrances} from './districts.js'
import {gridIndex, makeStreetIndex, trail} from './trails.js'
// Buildings face their local positive Z axis. Doorsteps and lanes are shared by
// the visual scene, the visitor controls and the town-to-town walking graph.
export const sites = {
  home: [-7.8, 5.7, 0.47, 2.42, 1.69, 4.9],
  oven: [-9.1, -2.45, 0.27, 2.53, 1.86, 5.5],
  garden: [-9.4, -10.65, 0.21, 2.73, 1.98, 5.35],
  tower: [-1.65, -11.22, -0.06, 2.61, 2.18, 7.25],
  post: [7.22, -9.35, -0.31, 2.3, 1.68, 5.9],
  square: [-0.65, -3.14, 0.04, 2.75, 1.18, 3.8],
  mill: [10.3, -1.75, -0.34, 2.52, 1.76, 5.6],
  dock: [8.9, 5.6, -0.38, 1.99, 1.42, 4.4]
}
export const paths = {
  home: [-6.25, 8.44],
  oven: [-7.87, 0.79],
  garden: [-8.58, -7.3],
  tower: [-1.94, -7.58],
  post: [6.05, -6.3],
  square: [-0.5, -0.64],
  mill: [8.94, 1.25],
  dock: [7.82, 8.06],
  west: [-4.83, 1.68],
  north: [-5.04, -6.53],
  east: [5.36, 1.08],
  top: [3.55, -6.28],
  south: [-2.05, 3.04],
  ferry: [-2.27, 8.36],
  quay: [5.13, 8.36],
  fork: [4.45, 3.24],
  lane: [-4.15, -3.41],
  steps: [4.02, -2.76]
}
export const buildingsAll = {...sites, ...outlots},
  stops = {...paths, ...entrances}
const edges = [
  ['home', 'ferry', [-4.55, 8.88]],
  ['home', 'west', [-4.2, 6.67], [-4.12, 4.38]],
  ['west', 'oven', [-6.13, 1.03]],
  ['garden', 'north', [-7.18, -6.77]],
  ['north', 'tower'],
  ['tower', 'top', [0.41, -7.22], [2.06, -6.44]],
  ['top', 'post'],
  ['north', 'lane', [-4.47, -4.88]],
  ['lane', 'west', [-4.18, -0.72]],
  ['lane', 'square', [-3.89, -1.4], [-2.75, -0.72]],
  ['west', 'square', [-3.28, 0.46]],
  ['west', 'south'],
  ['south', 'square', [-0.91, 1.94]],
  ['square', 'east', [1.99, 0.68], [3.59, 0.94]],
  ['east', 'mill'],
  ['top', 'steps'],
  ['steps', 'east', [4.38, -0.73]],
  ['post', 'mill', [7.44, -5.63], [7.19, -3.8], [6.7, -1.06]],
  ['east', 'fork'],
  ['fork', 'quay', [4.95, 5.25], [5.614, 7.637]],
  ['quay', 'dock'],
  ['ferry', 'quay']
]
export const lanes = edges.map(([a, b, ...via]) => {
  const curve = new T.CatmullRomCurve3([paths[a], ...via, paths[b]].map(([x, z]) => V(x, 0, z)))
  return {a, b, curve, pts: curve.getPoints(Math.ceil(curve.getLength() * 2)), w: a === 'ferry' ? 1.03 : 0.93}
})
lanes.push(...trail(paths))
dress(lanes)
export const waterX = z => 1.44 + Math.sin((z - 8.36) * 0.72) * 0.48
export const gap = z => 1.55 + 0.15 * Math.cos(z * 1.5) + smooth(9, 12, z) * 1.4
export function inland(x, z) {
  const hill = 15.7 + Math.cos(x * 0.72 + z * 0.16) * 0.4 + Math.sin((x - z) * 0.97) * 0.27
  const d = hill - Math.pow(Math.pow(Math.abs(x) / 1.09, 3.2) + Math.pow(Math.abs(z + 1.33), 3.2), 1 / 3.2)
  const river = Math.hypot(x - waterX(Math.max(z, 4.76)), Math.min(0, z - 4.76) * 0.84) - gap(z)
  return Math.min(
    d,
    river,
    (x > 6 ? 11.46 + 0.33 * Math.sin(x * 1.32) : 30) - z,
    14.36 - x + 0.42 * Math.cos(z * 1.33) + 3.6 * smooth(5, 12, Math.abs(z))
  )
}
export function terrace(x, z) {
  return (
    1.02 +
    smooth(-3.2, -6.8, z) * 1.35 +
    smooth(-7.85, -10.01, z) * 0.46 * smooth(5, 1.3, Math.abs(x + 1.65)) +
    0.22 * smooth(-8, -13, x) -
    0.16 * smooth(5, 9, z)
  )
}
export function central(x, z) {
  const d = inland(x, z)
  const y =
    mix(-1.42, terrace(x, z), smooth(-0.47, 0.5, d)) +
    0.022 * Math.sin(z * 2.5 + x * 0.76) * Math.cos(x * 1.41) * smooth(1.45, 0.35, d)
  if (d < -0.45) return y
  if (z > 6.94 && z < 9.74) {
    const a = Math.min(Math.abs(x + 2.12), Math.abs(x - 5.08))
    if (a < 1.02) return mix(y, 0.984, smooth(1.02, 0.057, a) * smooth(1.38, 0.849, Math.abs(z - 8.36)))
  }
  if (x > 5.39 && x < 12.017 && z > 8.995 && z < 12.19) {
    const f =
      smooth(5.39, 6.24, x) * smooth(12.017, 11.72, x) * smooth(8.995, 9.703, z) * smooth(12.19, 11.743, z)
    return mix(y, 0.949, f)
  }
  return mix(y, landing('center', x, z, y), smooth(-0.435, 0.578, d))
}
export function bankSurvey(x,z) {
  const k = zone(x,z)
  const d = k==='center' ? inland(x,z) : shoreline(k,x,z)
  return {d,h:d>2.5||d< -6.7?0:k==='center'?terrace(x,z):altitude(k,x,z,Math.max(2.26,d))}
}
export let basins = null
export const newGround = (x,z) => basins?.ground(x,z)
export function surveyBasins(seed,plan=null) {
  basins = plan || (seed ? landscapePlan(seed,bankSurvey) : null)
  return basins
}
export function land(x,z) {
  return Math.max(newGround(x,z)?.y ?? -Infinity, oldLand(x,z))+(basins?.cutBank?.(x,z)||0)
}
export function oldLand(x, z) {
  const k = zone(x, z)
  return k === 'center' ? central(x, z) : altitude(k, x, z)
}
export function bridge(x, z) {
  return Math.abs(z - 8.36) < 1.09 && x > -2.12 && x < 5.08
}
export function deck(x, z) {
  return (x > 6.25 && x < 11.8 && z >= 9.72 && z < 12.14) || (x > 7 && x < 9.02 && z >= 12 && z < 14.92)
}
// The outer quay is level. Bollards and the crane foot are solid.
export const pier = (x, z) => x >= 36.372 && x <= 42.429 && z >= 2.14 && z <= 4.841
function atPier(x, z) {
  if (x > 42.066 || z > 4.5 || z < 2.482 || Math.hypot(x - 40.64, z - 3.21) < 0.819) return false
  if ((x > 38.224 && x < 40.476 && z < 3.096) || (x > 36.86 && x < 38.233 && z > 3.437)) return false
  return Math.hypot(x - 38.41, z - 4.677) > 0.438 && Math.hypot(x - 40.276, z - 4.677) > 0.424
}
export const bow = x => 0.93 + 0.64 * Math.sin(pi * clamp((x + 2.12) / 7.2))
export const patio = {x: -8.111, z: 12.155, y: 1.231, w: 7.505, d: 5.155, s: 1.162}
export const veranda = (x, z, d = 0) =>
  Math.abs(x - patio.x) <= patio.w / 2 + d && Math.abs(z - patio.z) <= patio.d / 2 + d
// The exact swept barriers are shared by point and segment checks. A
// diagonal step can otherwise nick the corner between two distance samples.
const left=patio.x-patio.w/2-.19,right=patio.x+patio.w/2+.19
const nearEdge=patio.z-patio.d/2-.19,farEdge=patio.z+patio.d/2+.19
const apronWidth=.19+.33
export const patioRails=[
  [left,nearEdge,left+apronWidth,farEdge],
  [right-apronWidth,nearEdge,right,farEdge],
  [left,farEdge-apronWidth,right,farEdge],
  [left,nearEdge,-6.57,nearEdge+apronWidth],
  [-4.902,nearEdge,right,nearEdge+apronWidth]
]
export const patioCell = (i, j) => [patio.x + (i - 2.5) * patio.s, patio.z + (j - 1.5) * patio.s]
export const patioBlocks = []
export function placePatio(items) {
  patioBlocks.length = 0
  for (const v of items) patioBlocks.push([...patioCell(v.x, v.z), 0.586])
}
export function floor(x,z){return Math.max(activeSoil(x,z)?.y??-Infinity,bareFloor(x,z))}
export function bareFloor(x, z) {
  if (veranda(x, z)) return patio.y
  if (x > -7.372 && x < -4.069 && z > 8.815 && z < 9.6) {
    const a = smooth(-7.372, -6.606, x) * smooth(-4.069, -4.892, x)
    return mix(land(x, z), patio.y, smooth(8.815, 9.578, z) * a)
  }
  if (bridge(x, z)) return Math.max(land(x, z), bow(x) + 0.067)
  if (deck(x, z)) return 0.972
  if (pier(x, z)) return 1.146
  const bay=quay(x,z)
  if(bay)return Math.max(bay.y,land(x,z))
  const b = span(x, z)
  if (b && b.a < b.b.r) {
    const edge = Math.min(b.s, b.b.len - b.s)
    return b.b.height(b.s) - 0.018 * smooth(0, -0.19, edge)
  }
  return land(x, z)
}
export function offset(place, x, z) {
  const [a, b, r] = buildingsAll[place]
  return [a + x * Math.cos(r) + z * Math.sin(r), b - x * Math.sin(r) + z * Math.cos(r)]
}
// One set of physical coordinates for a delivery, its tray and the people
// waiting in front of it. Each station has several approach angles.
export const trays = {}
const perLot = {}
for (const [id, j] of Object.entries(producers)) {
  const k = j.to,
    [, , , w, d] = buildingsAll[k],
    n = perLot[k] ?? 0
  perLot[k] = n + 1
  const [x, z] =
    k === 'square'
      ? [
          [1.754, 1.268],
          [0.054, 1.272],
          [-1.82, 1.277]
        ][n]
      : k === 'stage'
        ? [
            [1.916, 1.331],
            [-1.847, 1.331],
            [0.964, 1.346]
          ][n]
        : [
            [w - 0.72, d + 0.357],
            [-w + 0.72, d + 0.357],
            [w + 0.084, d - 0.547]
          ][n]
  const base = k === 'square' ? 0.81 : k === 'stage' ? 0.103 : 0.044
  const spots = []
  for (const dist of [1.532, 1.612, 1.698])
    for (const a of [0, -0.58, 0.58, -0.993, 0.993, -1.36, 1.36])
      spots.push(offset(k, x + Math.sin(a) * dist, z + Math.cos(a) * dist))
  trays[id] = {id, k, x, z, base, center: offset(k, x, z), spots}
}
const lots = gridIndex()
for (const [key, [a, b, r, w, d]] of Object.entries(buildingsAll))
  lots.add(a, b, Math.hypot(w, d) + 3, [key, a, b, Math.cos(r), Math.sin(r), w, d])
export function obstacle(x, z, add = 0.1) {
  for (const [key, a, b, c, s, w, d] of lots.near(x, z))
    if (Math.abs((x - a) * c - (z - b) * s) < w + add && Math.abs((x - a) * s + (z - b) * c) < d + add) return key
}
const streets = makeStreetIndex(lanes)
export const oldStreet=(x,z)=>streets(x,z)
export const road=(x,z)=>Math.min(basins?.approach?.(x,z)??Infinity,activeSoil(x,z)?.road??Infinity,oldStreet(x,z),newGround(x,z)?.way??Infinity)
export const blocks = []
const spatial = gridIndex(2.9)
export function placeTrays() {
  // The market's high counter still has boxes that project past its edge.
  // Reserve the approach on its public side, just like the low outdoor racks.
  for (const {k, center} of Object.values(trays)) blocks.push([...center, k==='square'?.906:.693])
}
let count = -1
export function reindex() {
  spatial.clear()
  for (const p of blocks) spatial.add(p[0], p[1], p[2] + (p.tree?.82:.32), p)
  count = blocks.length
}
export function around(x, z) {
  if (count !== blocks.length) reindex()
  return spatial.near(x, z)
}
// A soft margin for sleeves, roof overhangs and rail posts. Keep the hard
// footprints independent: the last few centimetres can still be used to
// turn in a narrow lane or step up to a counter.
export function shoulderCost(x,z) {
  let margin = obstacle(x,z,.585) ? .775 : 0
  for (const p of around(x,z)) {
    const [u,v,r]=p,gap=p.tree?.79:.238
    const dd=(u-x)**2+(v-z)**2
    if(dd<(r+gap)**2)margin=Math.max(margin,(r+gap-Math.sqrt(dd))*(p.tree?2.124:4.2))
  }
  return margin
}
export function canWalk(x, z) {
  if (!Number.isFinite(x + z) || Math.abs(x) > bounds || Math.abs(z) > bounds) return false
  const pad=activeSoil(x,z)
  if(pad?.room)return false
  if(pad?.walk){
    if(obstacle(x,z,.38))return false
    for(const [a,b,r] of around(x,z))if((a-x)**2+(b-z)**2<r*r)return false
    return true
  }
  if (veranda(x, z, 0.19)) {
    for(const [l,a,r,b] of patioRails)if(x>=l&&x<=r&&z>=a&&z<=b)return false
    return !patioBlocks.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r)
  }
  if (pier(x, z)) return atPier(x, z)
  const bay=quay(x,z)
  if(bay) return Math.abs(bay.b)<.798 && bay.a<=bay.d.len-.21
  const crossing = span(x, z,true)
  if (crossing){
    if(crossing.a>crossing.b.r-setback)return false
    if(crossing.s>=-.19&&crossing.s<=crossing.b.len+.19)return true
  }
  if(newGround(x,z)?.walk) {
    if(obstacle(x,z,.38))return false
    for(const [a,b,r] of around(x,z))if((a-x)**2+(b-z)**2<r*r)return false
    return true
  }
  const k = zone(x, z)
  if (k !== 'center') {
    if (!dryLand(k, x, z)) return false
  } else {
    if (x > -2.24 && x < 5.24 && Math.abs(z - 8.36)>1-.421 && Math.abs(z-8.36)<1+verge-.174) return false
    if (!bridge(x, z) && !deck(x, z) && inland(x, z) <= 0.61) return false
    if (deck(x, z) && (x > 11.49 || z > 14.566 || (z > 11.696 && !(x > 7.33 && x < 8.69)))) return false
  }
  if (obstacle(x, z, 0.38)) return false
  for (const [a, b, r] of around(x, z)) if ((a - x) ** 2 + (b - z) ** 2 < r * r) return false
  return true
}
// Dijkstra for the small eight-site footpath network. The bridge is mandatory.
export function route(from, to) {
  if (from === to) return []
  const open = new Set(Object.keys(paths)),
    dist = {[from]: 0},
    prev = {}
  while (open.size) {
    const first = [...open].sort((a, b) => (dist[a] ?? Infinity) - (dist[b] ?? Infinity))[0]
    if (first === to) break
    open.delete(first)
    for (const l of lanes) {
      const other = first === l.a ? l.b : first === l.b ? l.a : null
      if (!other || !open.has(other)) continue
      const alt = dist[first] + l.curve.getLength()
      if (alt < (dist[other] ?? Infinity)) {
        dist[other] = alt
        prev[other] = [first, l]
      }
    }
  }
  let at = to,
    out = []
  while (prev[at]) {
    const [a, l] = prev[at]
    out = (at === l.a ? [...l.pts].reverse() : l.pts).slice(1).concat(out)
    at = a
  }
  return out.map(v => [v.x, v.z])
}
export function spots(k, n) {
  if (n <= 0) return []
  const [a, b] = stops[k],
    r = buildingsAll[k][2],
    out = []
  const dx = Math.cos(r),
    dz = -Math.sin(r)
  const row = [
    [0, 0],
    [-1.27, 0.14],
    [1.27, 0.24],
    [-0.69, 1.23],
    [0.68, 1.25],
    [-2.52, 0.59],
    [2.58, 0.61],
    [-1.86, 1.78],
    [1.88, 1.77],
    [0, 2.49],
    [-3.26, 1.74],
    [3.11, 1.85],
    [-1.34, 2.92],
    [1.37, 2.96],
    [0, 3.89],
    [-3.91, 0.42],
    [3.87, 0.38]
  ]
  // Keep the shortest walk from the guest table to the bridge free. In a crowd
  // use the shoulders first, then spill out to the ordinary shared positions.
  const shoulders = {
    home: [
      [-7.75, 8.19],
      [-5.75, 7.19],
      [-4.75, 8.19],
      [-2.75, 6.94],
      [-3.06, 10.36]
    ],
    square: [
      [.875, -.84],
      [-1.895, -.842],
      [0.25, 0.86],
      [-1.5, 0.61],
      [2.25, -0.89],
      [0.75, 2.11],
      [-2.5, 1.61],
      [2, 2.36]
    ]
  }[k]
  if (shoulders)
    row.splice(1, 0, ...shoulders.map(([x, z]) => [(x - a) * dx + (z - b) * dz, (z - b) * dx - (x - a) * dz]))
  // The accepted positions are a stable prefix so nobody has to shuffle
  // through the doorway when a new guest arrives.
  // On a full-house day, use the meadow beyond the veranda for late arrivals.
  // The extra search must not change anyone already waiting on a doorstep.
  const reach = k === 'home' ? 10.1 : k === 'lodge' ? 6.8 : 5.8
  for (let d = 1; d < reach; d += 0.5)
    for (let j = 0; j < d * 14; j++) {
      const t = (j / (d * 14)) * 4.1 - 2.05
      row.push([d * Math.sin(t), d * Math.cos(t)])
    }
  for (const [x, z] of row) {
    const u = a + x * dx - z * dz,
      v = b + z * dx + x * dz
    // Leave the lane beside the patio open for both outgoing visitors and
    // through traffic between the bridge and market, even on a busy date.
    if (k === 'home' && (u < -8.28 || bridge(u, v) || (u > -5.185 && v < 7.96))) continue
    if (
      !veranda(u, v, 0.29) &&
      canWalk(u, v) &&
      out.every(([x, z]) => Math.hypot(x - u, z - v) > 1.22) &&
      canWalk(u + 0.12, v) &&
      canWalk(u - 0.12, v) &&
      canWalk(u, v + 0.12) &&
      canWalk(u, v - 0.12)
    )
      out.push([u, v])
    if (out.length === n) break
  }
  return out
}
