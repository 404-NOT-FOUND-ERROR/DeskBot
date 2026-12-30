import {guardHalf,guardOffset} from './balustrade.js'
import {bounds} from './ranges.js'
import {spans} from './terrain.js'
import {V, clamp, mix} from './form.js'
import {canWalk, road, blocks, patioBlocks, patioRails, buildingsAll as sites, around, reindex, floor, shoulderCost} from './map.js'

// The route graph follows real walking space. A* prefers paving but can
// also reach the beach and pier. Only the art layer consumes these paths.
const scale = 4,
  origin = (bounds+1)*scale,
  width = origin*2+1,
  area = width * width
const index = ([x, z]) => origin + Math.round(x * scale) + width * (origin + Math.round(z * scale))
const point = i => [((i % width) - origin) / scale, (Math.floor(i / width) - origin) / scale]
const distance = ([x, z], [u, v]) => Math.hypot(x - u, z - v)
const lerp = ([x, z], [u, v], t) => [mix(x, u, t), mix(z, v, t)]
const price = new Float32Array(area),
  roads = new Map(),
  waypoints = new Map()
let props = 0
export function refreshPaths() {
  reindex()
  elevation.fill(-100)
  price.fill(0)
  roads.clear()
  waypoints.clear()
  props = blocks.length
}
const place = i => {
  if (price[i]) return price[i]
  const [x, z] = point(i)
  if (!canWalk(x, z)) return (price[i] = -1)
  return (price[i] = 1 + shoulderCost(x,z) * 1.2 + clamp(road(x, z) - 0.47, 0, 1.26) * 0.53)
}
const walls = Object.values(sites).map(([x, z, a, u, v]) => [x, z, Math.cos(a), Math.sin(a), u + 0.38, v + 0.38])
for (const [l,a,r,b] of patioRails) walls.push([(l+r)/2,(a+b)/2,1,0,(r-l)/2,(b-a)/2])
walls.push([1.5,7.202,1,0,3.74,.579], [1.5,9.518,1,0,3.74,.579])
// Check the full oriented rail rectangles. A smooth turn at the end of
// the bridge can otherwise pass through a short edge between two samples.
for (const bridge of spans)
  for (const side of [-1, 1]) {
    const [x, z] = bridge.point(bridge.len / 2, side * (bridge.r + guardOffset))
    walls.push([x, z, bridge.dx, -bridge.dz, bridge.len / 2 + .244, guardHalf])
  }
function crosses(a, b, traffic = []) {
  const [x, z] = a,
    dx = b[0] - x,
    dz = b[1] - z,
    dd = dx * dx + dz * dz
  for (const list of [dd < 0.1 ? around(x, z) : blocks, patioBlocks, traffic])
    for (const [h, k, r] of list) {
      const t = dd ? clamp(((h - x) * dx + (k - z) * dz) / dd) : 0
      if ((x - h + t * dx) ** 2 + (z - k + t * dz) ** 2 < r * r) return true
    }
  for (const [h, k, c, s, w, d] of walls) {
    const X = (x - h) * c - (z - k) * s,
      Z = (z - k) * c + (x - h) * s,
      U = dx * c - dz * s,
      F = dz * c + dx * s
    if (
      Math.max(X, X + U) <= -w ||
      Math.min(X, X + U) >= w ||
      Math.max(Z, Z + F) <= -d ||
      Math.min(Z, Z + F) >= d
    )
      continue
    if (!U || !F) return true
    const left = (-w - X) / U,
      right = (w - X) / U,
      top = (-d - Z) / F,
      bottom = (d - Z) / F
    if (
      Math.min(1, Math.max(left, right), Math.max(top, bottom)) >
      Math.max(0, Math.min(left, right), Math.min(top, bottom))
    )
      return true
  }
  return false
}
export function clearWay(a, b, traffic) {
  if (crosses(a, b, traffic)) return false
  const n = Math.max(1, Math.ceil(distance(a, b) * 23))
  for (let j = 0; j <= n; j++) if (!canWalk(...lerp(a, b, j / n))) return false
  return true
}
function near(a, traffic) {
  const home = index(a)
  let best = -1,
    score = Infinity
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const b = home + i + width * j
      if (place(b) === -1) continue
      const v = point(b),
        d = distance(a, v)
      if (d < score && clearWay(a, v, traffic)) {
        best = b
        score = d
      }
    }
  return best
}
function add(heap, k, cost) {
  let i = heap.length
  while (i > 0) {
    const p = (i - 1) >> 1
    if (heap[p][1] <= cost) break
    heap[i] = heap[p]
    i = p
  }
  heap[i] = [k, cost]
}
function pop(heap) {
  const first = heap[0][0],
    last = heap.pop()
  if (heap.length) {
    let i = 0
    while (true) {
      let next = i * 2 + 1
      if (next >= heap.length) break
      if (next + 1 < heap.length && heap[next + 1][1] < heap[next][1]) next++
      if (heap[next][1] >= last[1]) break
      heap[i] = heap[next]
      i = next
    }
    heap[i] = last
  }
  return first
}
const elevation = new Float32Array(area).fill(-100)
const height = i => (elevation[i] === -100 ? (elevation[i] = floor(...point(i))) : elevation[i])
const offsets = [-1, 1, -width, width, width + 1, width - 1, -width + 1, -width - 1]
const abutments = spans.flatMap(b => [b.point(0), b.point(b.len)])
function adjacent(i) {
  if (roads.has(i)) return roads.get(i)
  const a = point(i),
    edges = []
  const landing = abutments.some(p => (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2 < 5.1)
  for (const step of offsets) {
    const j = i + step,
      weight = place(j)
    if (weight < 0) continue
    const b = point(j)
    const diag = Math.abs(step) !== 1 && Math.abs(step) !== width
    if (!canWalk(...lerp(a, b, 0.5)) || (landing && crosses(a, b))) continue
    if (diag && (place(i + Math.sign(b[0] - a[0])) < 0 || place(i + Math.sign(b[1] - a[1]) * width) < 0)) continue
    const cost = diag ? Math.SQRT2 : 1,
      dh = Math.abs(height(i) - height(j)) * scale
    if (dh > cost * 1.19) continue
    edges.push([j, weight * (cost + dh * 0.36)])
  }
  roads.set(i, edges)
  return edges
}
const came = new Int32Array(area),
  dist = new Float64Array(area),
  closed = new Uint32Array(area),
  opened = new Uint32Array(area)
let stamp = 0
// A short-lived set of occupied road cells for a pedestrian who has
// yielded but cannot pass. Never cache foot traffic in the street graph.
function detour(traffic) {
  if (!traffic?.length) return null
  const cost = new Map()
  for (const [x, z, r] of traffic) {
    const at = index([x, z])
    for (let u = -6; u <= 6; u++)
      for (let v = -6; v <= 6; v++) {
        const i = at + width * v + u,
          [p, q] = point(i),
          gap = Math.hypot(p - x, q - z) - r
        if (gap > 0.558) continue
        cost.set(i, Math.max(cost.get(i) || 0, gap < 0 ? Infinity : gap < 0.127 ? 6.73 : 3.174 * (0.558 - gap)))
      }
  }
  return cost
}
function solve(start, end, extra, rejected) {
  if (start < 0 || end < 0) return []
  if (start === end) return [point(start)]
  const id = start * area + end
  if (!rejected && !extra && waypoints.has(id)) return waypoints.get(id)
  stamp++
  const heap = [[start, 0]],
    x = end % width,
    z = Math.floor(end / width)
  came[start] = 0
  dist[start] = 0
  opened[start] = stamp
  while (heap.length) {
    const i = pop(heap)
    if (i === end) {
      const path = []
      for (let k = i; k !== 0; k = came[k]) path.push(point(k))
      path.reverse()
      if (!rejected && !extra) {
        if (waypoints.size > 320) waypoints.clear()
        waypoints.set(id, path)
      }
      return path
    }
    if (closed[i] === stamp) continue
    closed[i] = stamp
    for (const [j, price] of adjacent(i)) {
      if(rejected?.has(i*area+j))continue
      const next = dist[i] + price + (extra?.get(j) || 0)
      if (next === Infinity) continue
      if (closed[j] === stamp || (opened[j] === stamp && next >= dist[j])) continue
      opened[j] = stamp
      came[j] = i
      dist[j] = next
      add(heap, j, next + 1.087 * Math.hypot((j % width) - x, Math.floor(j / width) - z))
    }
  }
  return []
}
function round(points, traffic) {
  if (points.length < 3) return points
  const steps = [points[0]]
  for (let j = 1; j < points.length - 1; j++) {
    const a = points[j - 1],
      b = points[j],
      c = points[j + 1]
    const d = Math.min(0.55, distance(a, b) * 0.415, distance(b, c) * 0.415)
    const p = lerp(b, a, d / distance(a, b)),
      q = lerp(b, c, d / distance(c, b))
    const piece = Array.from({length: 6}, (_, k) => {
      const t = k / 5
      return lerp(lerp(p, b, t), lerp(b, q, t), t)
    })
    if (piece.every((v, i) => i === 0 || clearWay(piece[i - 1], v, traffic))) steps.push(...piece)
    else steps.push(b)
  }
  steps.push(points.at(-1))
  // Validate the straight span between adjacent, individually valid curves.
  return steps.every((v, i) => !i || clearWay(steps[i - 1], v, traffic)) ? steps : points
}
export function walkPath(a, b, traffic, rejected) {
  const clear = (p, q) => clearWay(p, q, traffic)
  if (props !== blocks.length) refreshPaths()
  if (!canWalk(...a) || !canWalk(...b)) return []
  if (distance(a, b) < 3.46 && clear(a, b)) return [a, b]
  const start=near(a,traffic),end=near(b,traffic)
  const list=solve(start,end,detour(traffic),rejected)
  if (!list.length) return clear(a, b) ? [a, b] : []
  const cells = [a, ...list, b],
    simple = [a]
  for (let i = 0; i < cells.length - 1;) {
    let k = Math.min(i + 15, cells.length - 1)
    while (k > i + 1 && !clear(cells[i], cells[k])) k--
    if (k === i + 1 && !clear(cells[i], cells[k])) {
      const [x, z] = cells[i],
        [u, v] = cells[k]
      const detour = [
        [x, v],
        [u, z],
        [(x + u) * 0.5 + (z - v) * 0.4, (z + v) * 0.5 + (u - x) * 0.4],
        [(x + u) * 0.5 - (z - v) * 0.4, (z + v) * 0.5 - (u - x) * 0.4]
      ].find(p => clear(cells[i], p) && clear(p, cells[k]))
      if(!detour){
        // An edge can skim a curved shore or the very tip of a railing
        // between the coarser grid samples. Reject that exact edge and
        // re-plan, keeping both endpoints reachable by other approaches.
        if(i<1||k>=cells.length-1||rejected?.size>=16)return []
        const bad=rejected||new Set()
        const m=index(cells[i]),n=index(cells[k])
        if(bad.has(m*area+n))return []
        bad.add(m*area+n);bad.add(n*area+m)
        return walkPath(a,b,traffic,bad)
      }
      simple.push(detour)
    }
    if (distance(simple.at(-1), cells[k]) > 0.00001) simple.push(cells[k])
    i = k
  }
  const result=round(simple,traffic)
  if(rejected&&!traffic?.length&&result.length>1)waypoints.set(start*area+end,list)
  return result
}
// Length-parametrised polylines avoid overshooting the rounded corners
// near the bridge rail and give the same speed on diagonals.
export function journey(a, b, traffic) {
  const p = walkPath(a, b, traffic)
  if (p.length < 2) return null
  const lengths = [0],
    v = p.map(([x, z]) => V(x, 0, z))
  for (let i = 1; i < p.length; i++) lengths.push(lengths[i - 1] + distance(p[i], p[i - 1]))
  const d = lengths.at(-1)
  if (d < 0.001) return null
  const read = t => {
    const w = d * clamp(t)
    let j = 1
    while (lengths[j] < w && j < p.length - 1) j++
    return v[j - 1].clone().lerp(v[j], (w - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1))
  }
  return {
    p,
    getPointAt: read,
    getLength: () => d,
    getTangentAt: t =>
      read(t + 0.087 / d)
        .sub(read(t - 0.087 / d))
        .normalize()
  }
}
