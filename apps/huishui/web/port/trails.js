import {fieldRoads} from './roadbook.js'
import {T, V} from './form.js'
import {entrances} from './districts.js'
import {spans} from './terrain.js'
const junctions = {
  grain: [-36.77, -1.02],
  bale: [-35.719, 4.255],
  grove: [-27.2, 2.81],
  rill: [2.56, -28.41],
  tarn: [2.14, -34.67],
  ship: [30.72, 1.35],
  saltway: [34.842, -3.598],
  rope: [30.68, 7.29],
  well: [3.354, 27.82],
  lane2: [-3.147, 31.04],
  promenade: [-1.308, 38.536],
  cypress: [-14.02, -30.53]
}
for (const {i, x, z, u, v} of spans) {
  junctions['start' + i] = [x, z]
  junctions['end' + i] = [u, v]
}
const ends = {...junctions, ...entrances}
export function trail(c) {
  const all = {...c, ...ends}
  const rows = [
    ['oven', [-10.94, 1.275], [-12.75, 1.612], 'start0'],
    ['mill', [10.622, 1.535], 'start1'],
    ['top', [3.932, -9.33], [3.618, -12.342], 'start2'],
    ['ferry', [-2.566, 9.843], 'start3'],
    ['end0', 'grove', [-30.53, 1.71], [-33.52, 0.168], 'grain'],
    ['grain', [-39.36, -2.36], 'barn'],
    ['barn', [-37.194, -4.256], 'windmill', [-29.483, -1.54], 'grove'],
    ['grain', [-34.75, -1.981], 'windmill'],
    ['grain', [-38.446, 1.966], 'ranch'],
    ['grain', [-35.696, 1.703], 'bale', [-36.008, 7.371], 'orchard'],
    ['ranch', [-38.462, 4.672], 'bale'],
    ['orchard', [-30.12, 8.986], [-28.49, 6.468], 'grove'],
    ['windmill', [-29.13, -4.142], [-28.253, -5.97], [-28.666, -10.215], 'start4'],
    ['end1', [26.996, 1.538], 'ship', [33.917, -0.25], 'saltway', 'salt'],
    ['ship', 'net', [31.68, -2.418], [32.579, -4.975], 'salt'],
    ['salt', [38.01, -7.156], 'beacon', [38.417, -3.965], 'saltway'],
    ['ship', [29.666, 4.665], 'rope', [31.244, 9.167], 'boats'],
    ['rope', 'start5'],
    ['end2', 'rill', 'tarn', [3.946, -37.636], 'belfry'],
    ['end2', [2.398, -25.414], [0.174, -24.37], 'lodge'],
    ['lodge',[-4.25,-23.746],[-5.759,-25.39],[-7.643,-27.13], 'grotto'],
    ['rill', [-1.79, -29.248], [-5.871, -29.345], 'grotto', 'end4'],
    ['rill', [6.468, -30.433], 'tea'],
    ['tea', [6.327, -33.61], 'tarn'],
    ['belfry', [6.586, -40.41], [9.734, -39.518], [13.916, -36.301], [13.706, -31.004], 'tea'],
    [
      'end3',
      [-4.294, 23.833],
      [-3.474, 26.536],
      'inn',
      'well',
      [6.056, 28.361],
      'florist',
      [11.538, 30.246],
      [13.393, 28.412],
      'end5'
    ],
    ['loom', [-5.59, 28.615], 'inn'],
    ['loom', [-6.81, 30.747], 'lane2', [-0.864, 28.45], 'inn'],
    ['florist', [7.145, 33.968], [5.858, 35.206], 'stage'],
    [
      'hearth',[-5.184,37.744],
      [-4.815, 35.84],
      'lane2',
      [-1.233, 33.595],
      'stage',
      [4.708, 37.831],
      [7.943, 38.653],
      [9.885, 35.309],
      [9.313, 32.12],
      'florist'
    ],
    ['hearth', [-4.664, 38.531], 'promenade', 'stage'],
    ...spans.map(({i}) => ['start' + i, 'end' + i])
  ]
  return rows.map(row => {
    const curve = new T.CatmullRomCurve3(row.map(p => V((all[p] || p)[0], 0, (all[p] || p)[1])))
    return {
      a: row[0],
      b: row.at(-1),
      curve,
      pts: curve.getPoints(Math.ceil(curve.getLength() * 3.6)),
      w: 0.96,
      outer: true
    }
  }).concat(fieldRoads(all))
}
// A neighbourhood index shared by the renderer, walking graph and crowds.
// One bucket read per microstep even when hundreds of trees line the roads.
export function gridIndex(scale = 4) {
  const data = new Map(),
    m = 256
  const key = (x, z) => Math.floor(x / scale) * m + Math.floor(z / scale)
  const empty = []
  return {
    clear: () => data.clear(),
    near: (x, z) => data.get(key(x, z)) || empty,
    add: (x, z, r, item) => {
      for (let i = Math.floor((x - r) / scale); i <= Math.floor((x + r) / scale); i++)
        for (let j = Math.floor((z - r) / scale); j <= Math.floor((z + r) / scale); j++) {
          const k = i * m + j
          if (!data.has(k)) data.set(k, [])
          data.get(k).push(item)
        }
    }
  }
}
export function makeStreetIndex(lanes) {
  const index = gridIndex(1.68)
  for(const {pts,w,ratio}of lanes)for(const p of pts)index.add(p.x,p.z,2.35+w,{x:p.x,z:p.z,m:ratio*ratio})
  return (x, z) => {
    let min = 64
    for (const p of index.near(x, z)) {
      const d = ((x - p.x) ** 2 + (z - p.z) ** 2)*p.m
      if (d < min) min = d
    }
    return Math.sqrt(min)
  }
}
