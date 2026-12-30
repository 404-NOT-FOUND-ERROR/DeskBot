// Hand-made objects left on a façade by the latest successful event there.
// Derive from the saved record, so loading a pre-event save removes them too.
import {
  group,
  box,
  ball,
  cord,
  rod,
  flat,
  cyl,
  ring,
  star,
  merge,
  pi,
  cream,
  gold,
  brass,
  wood,
  dark,
  sea
} from './form.js'
const red = 0xe73f34,
  ink = 0x204966,
  leaf = 0x60a855,
  sky = 0x55cde2,
  pink = 0xef87a4
// x,y,z,base depth of wall,width of bunting,upper anchor
const display = {
  oven: [-1.42, 1.44, 2.55, 1.57, 2.14, 2.39],
  square: [-2.119, 1.298, 1.352, 1.029, 2.99, 2.2],
  garden: [-1.64, 1.86, 2.02, 1.71, 2.32, 2.56],
  tower: [-1.48, 1.74, 2.22, 1.79, 1.92, 2.58],
  dock: [-1.04, 1.54, 2.11, 1.35, 1.51, 2.09],
  post: [-1.345, 1.59, 2.405, 1.49, 1.91, 2.44],
  mill: [-1.514, 1.37, 2.102, 1.49, 2.02, 2.35]
}
export function lastOuting(w, site) {
  if (!display[site] || !w?.street) return null
  const fits = a => a?.place === site && !!a.open && !a.canceled && w.tick >= a.open && w.tick - a.open < 144
  const {history, current} = w.street
  return fits(current) ? current : history.findLast(fits) || null
}
function bunting(p, site, n) {
  const [, , z, wall, r, h] = display[site]
  const edge = site === 'square' ? 1.541 : z + 0.028
  const y = x => h + 0.12 + 0.365 * (x / r) ** 2
  const ribbon = [red, gold, sky, cream, sea, pink]
  for (const side of [-1, 1]) {
    rod(p, wood, [r * side, h + 0.232, wall - 0.13], [r * side, y(r), edge], 0.036)
    ball(p, gold, r * side, y(r), edge, 0.08)
  }
  const pts = Array.from({length: 13}, (_, i) => {
    const x = (i / 6 - 1) * r
    return [x, y(x), edge]
  })
  cord(p, dark, pts, 0.017, 20)
  const count = Math.round(r * 4.31)
  for (let i = 0; i < count; i++) {
    const x = ((2 * i + 1) / count - 1) * r
    const c = ribbon[(i + n) % ribbon.length]
    const g = group(p, x, y(x) - 0.009, edge)
    g.rotation.z = Math.atan((0.73 * x) / r ** 2)
    g.rotation.x = -0.22
    flat(
      g,
      c,
      [
        [-0.174, 0],
        [0, -0.293],
        [0.174, 0]
      ],
      0.018,
      0.009
    )
    if (i % 3 === 0) star(g, c === cream ? red : cream, 0, -0.1, 0.03, 0.055)
  }
}
function book(p, apple) {
  const g = group(p, 0, 0.04, 0)
  g.rotation.x = -0.45
  for (const s of [-1, 1]) {
    const side = group(g, 0, 0, 0, s * 0.245)
    box(side, apple ? red : ink, 0.226 * s, 0, -0.032, 0.451, 0.522, 0.106)
    box(side, cream, 0.218 * s, 0.014, 0.049, 0.419, 0.479, 0.081)
    if (apple || s < 0)
      for (let i = 0; i < 3; i++)
        box(side, s < 0 ? ink : wood, 0.224 * s, 0.043 - i * 0.069, 0.095, 0.256 - i * 0.034, 0.018, 0.008)
    if (s < 0) star(side, brass, -0.2, 0.161, 0.098, 0.071)
  }
  box(g, red, 0.064, -0.18, 0.11, 0.063, 0.283, 0.039)
  if (apple) {
    ball(p, red, 0.433, -0.111, 0.148, 0.163)
    ball(p, pink, 0.377, -0.09, 0.281, 0.041)
    rod(p, wood, [0.433, 0, 0.164], [0.471, 0.126, 0.17], 0.021)
    ball(p, leaf, 0.515, 0.071, 0.158, 0.12, 0.042, 0.042).rotation.z = 0.38
  }
}
function loop(p) {
  for (const i of [-1, 1]) {
    ring(p, red, 0.17 * i, 0.107, 0, 0.133, 0.052).scale.set(0.184, 0.113, 0.165)
    rod(p, red, [0, 0.047, 0], [0.192 * i, -0.303, 0.046], 0.042, 0.068)
    ball(p, gold, 0.192 * i, -0.305, 0.046, 0.068)
  }
  ball(p, brass, 0, 0.053, 0.065, 0.101)
}
function tea(p, pot) {
  if (pot) {
    ring(p, dark, -0.186, -0.004, 0, 0.183, 0.036)
    ball(p, cream, 0, -0.015, 0.04, 0.265, 0.235, 0.24)
    rod(p, sea, [0.155, -0.06, 0.065], [0.393, 0.169, 0.071], 0.1, 0.063)
    cyl(p, red, 0, 0.187, 0.04, 0.105, 0.051, 0.21)
    ball(p, gold, 0, 0.235, 0.04, 0.055)
    star(p, red, 0, -0.029, 0.277, 0.093)
  } else {
    cyl(p, sea, 0, -0.231, 0, 0.326, 0.056, 0.27, 21)
    cyl(p, cream, 0, -0.195, 0, 0.305, 0.035, 0.333, 21)
    const c = group(p, 0, -0.01, 0)
    c.rotation.z = pi
    ring(c, gold, -0.238, 0.003, 0, 0.113, 0.036)
    cyl(c, cream, 0, 0, 0, 0.256, 0.338, 0.174, 21)
    cyl(c, sea, 0, -0.17, 0, 0.182, 0.067, 0.151, 21)
    ring(c, gold, 0, 0.091, 0, 0.252, 0.023, true)
    star(c, sea, 0, -0.01, 0.218, 0.083)
  }
}
function fish(p) {
  ball(p, brass, 0.017, 0.029, 0, 0.338, 0.194, 0.107)
  flat(
    p,
    gold,
    [
      [-0.224, 0.047],
      [-0.475, 0.229],
      [-0.411, 0.033],
      [-0.475, -0.155]
    ],
    0.052,
    0.02
  )
  flat(
    p,
    gold,
    [
      [-0.08, 0.122],
      [0.048, 0.295],
      [0.133, 0.113]
    ],
    0.045,
    0.023
  )
  ball(p, gold, -0.047, 0.011, 0.086, 0.119, 0.067, 0.05).rotation.z = 0.31
  ball(p, cream, 0.207, 0.066, 0.082, 0.061)
  ball(p, ink, 0.217, 0.073, 0.126, 0.031)
  rod(p, brass, [0, -0.272, 0], [0, -0.091, 0], 0.038)
}
function shells(p, chimes) {
  for (let i = -1; i <= 1; i++) {
    const x = 0.265 * i,
      y = i === 0 ? -0.171 : 0.047
    rod(p, brass, [x, 0.407, 0], [x, y, 0], 0.012)
    if (chimes) {
      cyl(p, i ? sky : sea, x, y + 0.03, 0, 0.065, 0.177, 0.117)
      ball(p, gold, x, y - 0.109, 0, 0.054)
      star(p, cream, x, y + 0.035, 0.096, 0.048)
    } else {
      const shell = group(p, x, y, 0, -0.45 * i)
      for (let k = -2; k <= 2; k++)
        ball(shell, k % 2 ? cream : pink, k * 0.049, Math.abs(k) * 0.014, 0, 0.046, 0.115, 0.057).rotation.z =
          -k * 0.336
      ball(shell, gold, 0, -0.102, 0, 0.036)
    }
  }
}
function flag(p, patch) {
  rod(p, dark, [-0.335, -0.27, 0], [-0.335, 0.365, 0], 0.026)
  ball(p, gold, -0.335, 0.381, 0, 0.052)
  if (patch) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        box(
          p,
          [sea, cream, red, sky, gold][(i + 2 * j) % 5],
          i * 0.163 - 0.248,
          0.246 - 0.145 * j,
          0.03 * Math.cos(i * 2),
          0.168,
          0.144,
          0.065
        )
      }
  } else {
    flat(
      p,
      0x2285c9,
      [
        [-0.324, 0.317],
        [0.343, 0.229],
        [0.238, 0.063],
        [0.378, -0.099],
        [-0.313, -0.147]
      ],
      0.04
    )
    star(p, cream, -0.099, 0.076, 0.063, 0.155)
  }
}
function basket(p) {
  ring(p, wood, 0, 0.022, 0, 0.227, 0.036)
  cyl(p, 0xca7739, 0, -0.138, 0, 0.315, 0.244, 0.213, 14)
  ring(p, gold, 0, -0.039, 0, 0.31, 0.029, true)
  ring(p, wood, 0, -0.18, 0, 0.257, 0.021, true)
  for (let i = -1; i <= 1; i++) {
    const blossom = group(p, i * 0.208, i === 0 ? 0.129 : 0.044, 0.146, i * 0.428)
    for (let k = 0; k < 5; k++)
      ball(
        blossom,
        i ? pink : cream,
        Math.cos(k * 1.256) * 0.071,
        Math.sin(k * 1.256) * 0.071,
        0,
        0.065,
        0.067,
        0.049,
        6
      )
    ball(blossom, brass, 0, 0, 0.036, 0.05)
  }
}
function skyMap(p) {
  box(p, brass, 0, 0.005, 0, 0.927, 0.547, 0.078)
  box(p, ink, 0, 0.005, 0.047, 0.862, 0.492, 0.036)
  const stars = [
    [-0.333, 0.05],
    [-0.172, -0.071],
    [-0.047, 0.153],
    [0.188, -0.035],
    [0.308, 0.07]
  ]
  cord(
    p,
    sky,
    stars.map(([x, y]) => [x, y, 0.088]),
    0.012
  )
  for (let i = 0; i < stars.length; i++) {
    const [x, y] = stars[i]
    star(p, i % 2 ? gold : cream, x, y, 0.1, 0.054 + i * 0.006)
  }
}
export function keepsign(p, a) {
  const site = a.place,
    [x, y, z, d] = display[site]
  if (a.phase === 'open' && site!=='square') bunting(p, site, a.open)
  const q = group(p, x, y, z, 0.087)
  const hung = ['chimes', 'skiff', 'bread'].includes(a.id)
  const h = hung ? 0.434 : -0.314
  for (const i of [-1, 1]) {
    rod(q, wood, [i * 0.347, h, d - z - 0.158], [i * 0.347, h, 0.029], 0.042)
    rod(q, brass, [i * 0.347, h - 0.254, d - z - 0.12], [i * 0.347, h, -0.037], 0.026)
  }
  box(q, wood, 0, h, 0, 1.075, 0.074, 0.383)
  box(q, brass, 0, h, 0.183, 1.064, 0.04, 0.035)
  if (a.id === 'bread') rod(q, gold, [0, 0.41, 0], [0, 0.153, 0], 0.014)
  if (a.id === 'apples' || a.id === 'stage') book(q, a.id === 'apples')
  if (a.id === 'chimes' || a.id === 'skiff') shells(q, a.id === 'chimes')
  if (a.id === 'cloud' || a.id === 'cotton') tea(q, a.id === 'cotton')
  if (a.id === 'fleece' || a.id === 'catch') flag(q, a.id === 'fleece')
  if (a.id === 'salt') fish(q)
  if (a.id === 'bread') loop(q)
  if (a.id === 'garden') basket(q)
  if (a.id === 'glow') skyMap(q)
  merge(p)
}
