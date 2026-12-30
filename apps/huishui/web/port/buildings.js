import {market} from './fruitstand.js'
import {snowRoof} from './climate.js'
import {
  T,
  pi,
  tau,
  dice,
  color,
  shade,
  grid,
  group,
  loose,
  box,
  cyl,
  stone,
  ball,
  rod,
  ring,
  bar,
  cord,
  mesh,
  merge,
  ao,
  star,
  moon,
  light,
  wood,
  dark,
  brass,
  gold,
  cream,
  sea,
  red,
  navy,
  flat
} from './form.js'
import {sites, land, floor, blocks} from './map.js'
const brick = 0xc5724e,
  plank = 0xb76437,
  stonework = 0xd5996c,
  ivy = 0x498845,
  teal = 0x2c8592

const petal = [0xff9066, 0xffcc3a, 0xff718d, 0xfff4d4]

export function lantern(p, x, y, z, f, scale = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(scale)
  cyl(g, dark, 0, 0.21, 0, 0.062, 0.17, 0.25, 6)
  cyl(g, f.glass, 0, -0.018, 0, 0.19, 0.32, 0.13, 6)
  cyl(g, dark, 0, -0.212, 0, 0.156, 0.08, 0.124, 6)
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3
    rod(
      g,
      dark,
      [Math.cos(a) * 0.13, -0.18, Math.sin(a) * 0.13],
      [Math.cos(a) * 0.19, 0.14, Math.sin(a) * 0.19],
      0.017,
      0.017,
      5
    )
  }
  ball(g, gold, 0, 0.332, 0, 0.06)
  f.glows.push(light(g, 0xffb642, 0, 0.03, 0.07, 1.3, 0.16))
  return g
}
function chimney(p, x, y, z, f) {
  box(p, brick, x, y, z, 0.56, 1.6, 0.52)
  for (let j = 0; j < 5; j++) box(p, shade(brick, 0.68 + j * 0.08), x, y + 0.66 - j * 0.29, z, 0.59, 0.059, 0.56)
  box(p, cream, x, y + 0.84, z, 0.73, 0.16, 0.63)
  box(p, wood, x, y + 0.94, z, 0.65, 0.12, 0.59)
  const marker = loose(group(p, x, y + 1, z))
  f.smoke.push(marker)
  f.activeLot?.chimneys.push(marker)
}
function planter(p, x, y, z, size, c = 0xa45c34, flower = 0xff7764) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  cyl(g, c, 0, 0.22, 0, 0.33, 0.44, 0.22, 9)
  cyl(g, shade(c, 1.22), 0, 0.44, 0, 0.37, 0.12, 0.36, 9)
  cyl(g, dark, 0, 0.51, 0, 0.325, 0.03)
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    const root = group(g, 0, 0, 0, a)
    const l = ball(root, i % 2 ? 0x70a54f : ivy, 0.22, 0.58, 0, 0.24, 0.087, 0.124, 6)
    l.rotation.z = 0.54
    ball(root, i % 2 ? flower : cream, 0.16, 0.68 + i * 0.028, 0.065, 0.112, 0.126, 0.115, 6)
  }
}
function arched(p, c, x, y, z, w, h, d) {
  const a = new T.Shape(),
    r = w * 0.5,
    b = h - r
  a.moveTo(-r, 0)
  a.lineTo(r, 0)
  a.lineTo(r, b)
  a.absarc(0, b, r, 0, pi)
  a.lineTo(-r, 0)
  const g = flat(p, c, a, d, 0.014)
  g.position.set(x, y, z)
  return g
}
function door(p, x, z, f, c = teal) {
  arched(p, dark, x, 0.14, z, 1.22, 1.98, 0.13)
  const g = loose(group(p, x - 0.516, 0, z + 0.078))
  arched(g, c, 0.516, 0.14, 0.012, 1.032, 1.88, 0.11)
  for (let i = -2; i <= 2; i++) box(g, shade(c, 0.81), 0.516 + i * 0.186, 0.835, 0.131, 0.015, 1.32, 0.01)
  ball(g, gold, 0.836, 0.83, 0.166, 0.069)
  for (let y of [0.42, 1.22]) box(g, brass, 0.101, y, 0.16, 0.16, 0.057, 0.052)
  box(p, stonework, x, 0.053, z + 0.38, 1.58, 0.17, 0.69)
  box(p, cream, x, 0.159, z + 0.23, 1.37, 0.1, 0.49)
  pane(g, 0.516, 1.61, 0.143, 0.285, f)
  merge(g)
  f.activeLot?.doors.push(g)
}
function pane(p, x, y, z, r, f) {
  const g = group(p, x, y, z)
  cyl(g, f.glass, 0, 0, 0, r, 0.09, r, 20).rotation.x = pi / 2
  ring(g, dark, 0, 0, 0.03, r, 0.067)
  ring(g, brass, 0, 0, 0.06, r - 0.034, 0.023)
  box(g, wood, 0, 0, 0.073, r * 1.82, 0.046, 0.05)
  box(g, wood, 0, 0, 0.074, 0.046, r * 1.82, 0.05)
}
function windowBox(p, x, y, z, w, f, k = 0) {
  const g = group(p, x, y, z)
  arched(g, wood, 0, 0, 0, w, 1.18, 0.086)
  arched(g, f.glass, 0, 0.088, 0.077, w - 0.165, 1, 0.054)
  box(g, wood, 0, 0.55, 0.14, 0.063, 1, 0.069)
  box(g, wood, 0, 0.63, 0.14, w, 0.06, 0.067)
  for (let i of [-1, 1]) {
    box(g, k ? sea : red, i * (w * 0.5 + 0.114), 0.469, 0.036, 0.203, 0.829, 0.143)
    for (let j = 0; j < 4; j++)
      box(g, k ? teal : brick, i * (w * 0.5 + 0.114), 0.202 + j * 0.17, 0.111, 0.17, 0.063, 0.058)
  }
  box(g, plank, 0, 0.016, 0.135, w + 0.19, 0.188, 0.36)
  for (let i = 0; i < 8; i++) {
    ball(g, i % 2 ? ivy : 0x76a347, ((i - 3.5) * w) / 8, 0.14, 0.207, 0.13, 0.098, 0.124, 6)
    stone(g, petal[(i + k) % 4], ((i - 3.5) * w) / 8, 0.195 + 0.049 * Math.cos(i * 5), 0.25, 0.072, 0.079, 0.062)
  }
}
function pennon(p, x, y, z, c, f) {
  rod(p, wood, [x, y, z], [x, y + 1.48, z], 0.042)
  ball(p, gold, x, y + 1.52, z, 0.099)
  const cloth = loose(group(p, x, y + 1.42, z))
  grid(cloth, new T.MeshLambertMaterial({color: color(c), side: T.DoubleSide}), 8, 2, (u, v, i, j) => [
    u * (j === 1 ? 0.76 : 1),
    -v * 0.58 - u * 0.08,
    Math.sin(u * 8) * 0.12
  ])
  star(cloth, cream, 0.28, -0.3, 0.115, 0.128, 4)
  f.flags.push(cloth)
}
function hanging(p, x, y, z, f) {
  bar(p, wood, [x, y, z], [x, y, z + 0.55], 0.076)
  bar(p, wood, [x, y - 0.36, z], [x, y, z + 0.37], 0.055)
  lantern(p, x, y - 0.32, z + 0.48, f, 0.88)
}
function awning(p, x, y, z, w, c) {
  const g = loose(group(p, x, y, z)),
    n = Math.max(5, Math.round(w / 0.3))
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5 - n * 0.5) * w) / n,
      cc = i % 2 ? 0xfff2c8 : c
    const b = box(g, cc, a, -0.117, 0.392, w / n + 0.006, 0.094, 0.868)
    b.rotation.x = 0.33
    box(g, cc, a, -0.32, 0.783, w / n, 0.18, 0.065)
    ball(g, cc, a, -0.408, 0.783, (w / n) * 0.502, 0.109, 0.045, 7)
  }
  for (const i of [-1, 1]) bar(g, wood, [i * w * 0.47, -0.64, 0], [i * w * 0.47, -0.32, 0.73], 0.044)
  merge(g)
  for (let obj = p; obj; obj = obj.parent)
    if (obj.userData.lot) {
      obj.userData.lot.shades.push(g)
      break
    }
}
// Glazed tiles follow a slightly concave pitch, trimmed in contrasting wood.
function roof(p, y, w, d, h, c, q, rows = 7) {
  const roof = group(p, 0, y, 0)
  const front = d / 2 + 0.33,
    edge = w / 2 + 0.35
  const yt = t => h * Math.pow(1 - t, 1.26) + 0.045 * t
  snowRoof(roof, front, edge, yt, rows)
  const tileCount = Math.ceil((front * 2) / 0.39)
  const face = flat(
    roof,
    cream,
    Array.from({length: 2 * rows + 1}, (_, i) => [(i / rows - 1) * edge, yt(Math.abs(i / rows - 1)) - 0.018]),
    d,
    0
  )
  face.position.z = -d * 0.5
  for (const side of [-1, 1]) {
    const frame = group(roof, 0, 0, 0, side < 0 ? pi : 0)
    for (let j = 0; j < rows; j++) {
      const t = j / rows,
        n = (j + 1) / rows
      const x1 = edge * t,
        x2 = edge * n,
        y1 = yt(t),
        y2 = yt(n),
        dx = x2 - x1,
        dy = y2 - y1
      const r = Math.atan2(dy, dx),
        len = Math.hypot(dx, dy)
      const b = box(frame, shade(c, 0.74), (x1 + x2) * 0.5, (y1 + y2) * 0.5, 0, len + 0.055, 0.16, front * 2)
      b.rotation.z = r
      for (let i = 0; i < tileCount; i++) {
        const t = (2 * front) / tileCount,
          shadeC = shade(c, 0.79 + q() * 0.43 + (j % 2) * 0.07)
        const tile = box(
          frame,
          shadeC,
          (x1 + x2) * 0.5 - 0.094 * Math.sin(r),
          (y1 + y2) * 0.5 + 0.091 * Math.cos(r),
          -front + (i + 0.5) * t,
          len + 0.055,
          0.089,
          t - 0.009
        )
        tile.rotation.z = r + 0.028
      }
      for (const k of [-1, 1]) {
        bar(frame, dark, [x1, y1 - 0.14, k * front], [x2, y2 - 0.14, k * front], 0.174)
        bar(frame, brass, [x1, y1 - 0.011, k * (front + 0.045)], [x2, y2 - 0.011, k * (front + 0.045)], 0.078)
      }
    }
    box(frame, wood, edge - 0.045, -0.108, 0, 0.167, 0.204, front * 2 + 0.18)
    for (let j = 0; j < 6; j++)
      box(frame, dark, edge - 0.236, -0.232, (j - 2.5) * front * 0.351, 0.45, 0.156, 0.116)
  }
  rod(roof, shade(c, 0.6), [0, h + 0.021, -front - 0.069], [0, h + 0.021, front + 0.069], 0.149)
  if(w>1.8)for (let s of [-1, 1]){
    // A brass ferrule projects past the cap. A smaller bead sat nearly
    // tangent inside the ridge roll and produced glitter from the side.
    const y=h+.021
    rod(roof,brass,[0,y,s*(front+.014)],[0,y,s*(front+.094)],.166,.161,20)
    ball(roof,gold,0,y,s*(front+.096),.138,.138,.121,16)
  }
}
function cottage(g, key, f, q) {
  const [body, roofC, doorC, w, d, h, H] = {
    oven: [0xffd78e, 0xd75432, red, 4.28, 3.14, 2.48, 1.81],
    home: [0xffe5bb, 0x21768a, teal, 4, 2.87, 2.44, 1.82],
    post: [0xffeaca, 0xc5423b, sea, 3.86, 2.85, 2.77, 1.82],
    mill: [0xffd7a0, 0x385c82, wood, 4.11, 2.93, 2.7, 1.74],
    dock: [0xf7c68c, 0xc85538, teal, 3.18, 2.33, 2.3, 1.41]
  }[key]
  const front = d * 0.5
  box(g, body, 0, h * 0.5 - 0.25, 0, w, h + 0.47, d)
  box(g, 0x98604b, 0, -0.19, 0, w + 0.16, 0.76, d + 0.17)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      box(g, wood, i * w * 0.49, h * 0.5, j * d * 0.49, 0.159, h + 0.1, 0.16)
      for (let k = 0; k < 4; k++)
        box(
          g,
          k % 2 ? 0xe5ad73 : 0xebc691,
          i * (w * 0.5 - 0.086),
          0.265 + k * 0.209,
          j * (d * 0.5 - 0.085),
          k % 2 ? 0.33 : 0.41,
          0.176,
          k % 2 ? 0.42 : 0.32
        )
    }
  for (const y of [0.21, h - 0.11]) box(g, wood, 0, y, 0, w + 0.138, 0.123, d + 0.13)
  for (const s of [-1, 1]) {
    const side = group(g, w * 0.5 * s, 0, 0, (s * pi) / 2)
    if (key !== 'mill' || s !== 1) windowBox(side, 0, 0.68, 0, 0.876, f, 1)
    const back = group(g, 0, 0, -front, pi)
    windowBox(back, w * 0.246 * s, 0.72, 0, 0.85, f)
    box(g, wood, s * 0.73, h * 0.5, front + 0.047, 0.114, h, 0.083)
  }
  roof(g, h, w, d, H, roofC, q)
  door(g, 0, front, f, doorC)
  for (const s of [-1, 1]) {
    if (key === 'dock') pane(g, s * 1.04, 1.18, front + 0.07, 0.32, f)
    else windowBox(g, s * w * 0.321, 0.63, front, 0.84, f, +(key === 'mill' || key === 'home'))
  }
  hanging(g, -0.694, 2.06, front, f)
  pane(g, 0, h + 0.47, front + 0.08, 0.392, f)
  if (key !== 'dock') {
    chimney(g, w * 0.29, h + 1.24, -0.35, f)
    // Keep the delivery side clear, including the mail counter.
    if (key === 'home') planter(g, 1.89, 0, front + 0.434, 0.841, sea)
    else planter(g, w * 0.514, 0, -front + 0.257, 0.778, sea)
    if (key !== 'post') planter(g, -1.66, 0, front + 0.539, 0.858, brick)
  }
  if (key === 'home') {
    moon(g, gold, 0, h + H + 0.564, 0.04, 0.535)
    star(g, gold, 0.31, h + H + 0.733, 0.08, 0.164, 4)
    for (let s of [-1, 1]) star(g, gold, 0.571 * s, h + 0.24, front + 0.22, 0.111, 4)
    awning(g, -1.31, 2.12, front, 1.57, 0x3c9693)
    // A tiny open side house and a hanging moon.
    const wing = group(g, -1.92, 0, -0.38)
    box(wing, cream, 0, 0.72, 0, 1.64, 2.11, 1.97)
    roof(wing, 1.79, 1.71, 2, 0.91, 0x325b78, q, 4)
    pane(wing, -0.19, 0.91, 1, 0.351, f)
    rod(wing, brass, [-0.86, 1.75, 1.09], [-0.86, 1.29, 1.09], 0.019)
    moon(wing, gold, -0.85, 1.157, 1.09, 0.197)
  } else if (key === 'oven') {
    awning(g, 0, h - 0.105, front, 3.88, 0xea5940)
    const bun = group(g, 0, h + 1.37, front + 0.39)
    bun.rotation.z = 0.14
    ball(bun, 0xdb7927, 0, 0, 0, 0.9, 0.426, 0.336, 16)
    for (let i = -1; i < 2; i++)
      ball(bun, 0xffcc60, i * 0.35, 0.106, 0.203, 0.142, 0.287, 0.154).rotation.z = -0.41
    const o = group(g, -2.34, 0, 0.69, -0.14)
    ball(o, brick, 0, 0.575, 0, 0.914, 1.15, 0.78)
    cyl(o, stonework, 0, 0.21, 0, 0.94, 0.812, 0.96)
    arched(o, dark, 0, 0.38, 0.683, 0.78, 0.847, 0.16)
    arched(o, f.glass, 0, 0.412, 0.855, 0.568, 0.569, 0.031)
    for (let j = -3; j <= 3; j++) {
      const m = box(
        o,
        cream,
        Math.sin(j * 0.48) * 0.48,
        0.79 + Math.cos(j * 0.48) * 0.479,
        0.825,
        0.216,
        0.183,
        0.187
      )
      m.rotation.z = -j * 0.48
    }
  } else if (key === 'post') {
    box(g, 0xc03b36, -1.97, 0.68, front + 0.57, 0.62, 1.34, 0.615)
    box(g, cream, -1.97, 1.21, front + 0.57, 0.732, 0.11, 0.732)
    box(g, navy, -1.97, 0.958, front + 0.887, 0.424, 0.097, 0.09)
    const sign = group(g, 0, h + 1.35, front + 0.38)
    sign.rotation.z = 0.1
    box(sign, cream, 0, 0, 0, 1.22, 0.697, 0.142)
    for (let s of [-1, 1]) bar(sign, red, [s * 0.578, 0.281, 0.102], [0, -0.055, 0.102], 0.055)
    ball(sign, red, 0, -0.056, 0.12, 0.126, 0.126, 0.048)
    pennon(g, -0.09, h + H, -0.85, red, f)
  } else if (key === 'mill') {
    const hub = loose(group(g, 2.044, 1.43, 0.073, pi / 2))
    const wheel = loose(group(hub))
    for (const s of [0, 0.66]) ring(wheel, wood, 0, 0, s, 1.562, 0.135, false, 24)
    for (let i = 0; i < 14; i++) {
      const spoke = group(wheel)
      spoke.rotation.z = (i * tau) / 14
      box(spoke, plank, 0, 1.55, 0.34, 0.124, 0.375, 0.951)
      if (i % 2 === 0) box(spoke, wood, 0, 0.74, 0.14, 0.111, 1.41, 0.128)
      ball(spoke, brass, 0, 1.502, 0.739, 0.083)
    }
    rod(wheel, brass, [0, 0, 0], [0, 0, 0.817], 0.27)
    merge(wheel)
    f.wheels.push(wheel)
    const gear = group(g, 1.08, 2.399, front + 0.29)
    ring(gear, gold, 0, 0, 0, 0.477, 0.087)
    for (let i = 0; i < 10; i++)
      box(
        gear,
        brass,
        0.487 * Math.sin((i * pi) / 5),
        0.487 * Math.cos((i * pi) / 5),
        0,
        0.122,
        0.273,
        0.154
      ).rotation.z = (-i * pi) / 5
  } else {
    awning(g, 0, 2.09, front, 2.98, 0x3698a4)
    pennon(g, 0, h + H, -0.14, 0xf6b633, f)
    const buoy = group(g, -1.21, 0.839, front + 0.43)
    ring(buoy, cream, 0, 0, 0, 0.372, 0.084)
    for (let i = 0; i < 4; i++)
      box(buoy, red, 0.37 * Math.cos(i * pi * 0.5), 0.37 * Math.sin(i * pi * 0.5), 0, 0.176, 0.177, 0.18)
  }
}

function observatory(g, f) {
  const blue = 0x305580
  cyl(g, 0xd3a06e, 0, -0.09, 0, 2.47, 1.19, 2.69, 22)
  cyl(g, cream, 0, 1.932, 0, 1.74, 3.079, 2.257, 24)
  for (let i = 0; i < 16; i++) {
    const p = group(g, 0, 0, 0, (tau * i) / 16)
    box(p, 0xc28249, 0.396, 1.925, 1.97, 0.14, 2.99, 0.161).rotation.x = -0.16
    if (i !== 0) {
      const a = group(p, 0, 0.92, 2.065)
      a.rotation.x = -0.153
      arched(a, wood, 0, 0, 0, 0.537, 1.543, 0.092)
      arched(a, f.glass, 0, 0.097, 0.084, 0.388, 1.288, 0.076)
      box(a, brass, 0, 0.851, 0.158, 0.38, 0.05, 0.044)
    }
  }
  for (const [y, r, h, c] of [
    [0.48, 2.346, 0.211, brass],
    [2.75, 2.007, 0.132, brass],
    [3.24, 2.107, 0.406, blue],
    [3.5, 2.19, 0.131, gold],
    [3.62, 2.01, 0.154, navy]
  ])
    cyl(g, c, 0, y, 0, r, h, r + 0.05, 28)
  door(g, 0, 2.212, f, navy)
  for (const s of [-1, 1]) {
    const b = group(g, s * 1.03, 0, 1.983)
    lantern(b, 0, 2.012, 0.34, f, 1.29)
    rod(b, brass, [0, 0.16, 0.36], [0, 1.814, 0.36], 0.077)
    planter(g, 1.61 * s, 0.27, 1.893, 1.168, blue)
  }
  for (let i = 0; i < 24; i++) {
    const a = group(g, 0, 0, 0, (tau * i) / 24)
    star(a, i % 2 ? cream : gold, 0, 3.25, 2.127, 0.13, 4)
  }
  mesh(g, new T.SphereGeometry(1.963, 30, 12, 0, tau, 0, pi / 2), blue, 0, 3.66, 0)
  for (let j = 0; j < 12; j++) {
    const a = group(g, 0, 3.657, 0, (tau * j) / 12)
    cord(
      a,
      brass,
      Array.from({length: 9}, (_, i) => [0, 1.965 * Math.sin((i * pi) / 16), 1.965 * Math.cos((i * pi) / 16)]),
      0.045,
      12
    )
  }
  const cap = loose(group(g, 0, 5.669, 0))
  cyl(cap, brass, 0, 0.068, 0, 0.145, 0.345, 0.444)
  moon(cap, gold, 0, 0.697, 0, 0.627)
  star(cap, gold, 0.337, 0.94, 0.056, 0.22, 4)
  f.activeLot.originalMark = merge(cap)
  // Angled brass refractor and a flared glass rim.
  const axis = group(g, -0.536, 4.37, 0.72, -0.829)
  axis.rotation.x = -0.317
  for (const [z, r, len, c] of [
    [1.04, 0.64, 0.59, navy],
    [1.75, 0.453, 1.899, 0xda872e],
    [1.588, 0.52, 0.159, gold],
    [2.51, 0.659, 0.864, 0xe9a13c],
    [2.885, 0.712, 0.179, gold],
    [2.999, 0.634, 0.096, navy],
    [3.046, 0.507, 0.068, teal]
  ]) {
    rod(axis, c, [0, 0, z - len * 0.5], [0, 0, z + len * 0.5], r, r, 22)
  }
  ball(axis, 0x91ebdf, -0.137, 0.132, 3.085, 0.173, 0.122, 0.036)
  for (let i = 0; i < 4; i++)
    box(g, 0xe6bb80, 0, 0.373 - i * 0.1, 2.42 + i * 0.296, 1.529 + i * 0.209, 0.174, 0.433)
}
function greenhouse(g, f) {
  const rib = 0x427f73
  box(g, stonework, 0, -0.14, 0, 4.97, 1.374, 3.439)
  box(g, rib, 0, 0.54, 0, 5.135, 0.16, 3.567)
  const glass = new T.MeshLambertMaterial({
    color: color(0x91e4cf),
    transparent: true,
    opacity: 0.49,
    depthWrite: false,
    side: T.DoubleSide
  })
  const glass2 = new T.MeshLambertMaterial({color: color(0x96efec), side: T.DoubleSide})
  for (const s of [-1, 1]) {
    box(g, glass, s * 2.424, 1.424, 0, 0.099, 1.72, 3.421)
    for (let i = -2; i <= 2; i++) box(g, rib, s * 2.442, 1.47, i * 0.85, 0.103, 1.85, 0.088)
    for (const y of [1.49, 2.397]) box(g, rib, s * 2.443, y, 0, 0.141, 0.089, 3.524)
    for (let i = -1; i <= 1; i++) {
      planter(g, s * 1.75, 0.57, i, 1.05, brick, 0xffc456)
      planter(g, s * 1.076, 0.57, i, 1.42, teal, 0xff789a)
    }
    for (let j = 0; j < 3; j++)
      planter(g, s * (0.96 + j * 0.654), 0, 2.03, 0.72 + 0.24 * Math.sin(j), j % 2 ? teal : brick)
    const front = group(g, 0, 0, s * 1.69, s < 0 ? pi : 0)
    const sh = new T.Shape()
    sh.moveTo(-2.41, 0.53)
    sh.lineTo(2.41, 0.53)
    sh.lineTo(2.41, 2.39)
    sh.bezierCurveTo(2.42, 4.65, -2.42, 4.65, -2.41, 2.39)
    sh.closePath()
    flat(front, glass, sh, 0.026, 0)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.752,
        y = 2.403 + 1.66 * Math.sqrt(1 - (x / 2.43) ** 2)
      box(front, rib, x, (y + 0.52) / 2, 0.065, 0.102, y - 0.52, 0.108)
    }
    box(front, rib, 0, 2.43, 0.049, 4.93, 0.158, 0.137)
  }
  door(g, 0, 1.82, f, teal)
  pane(g, 0, 3.067, 1.809, 0.41, f)
  for (let j = 0; j <= 6; j++) {
    const u = -1.73 + j * 0.574
    const path = t => [Math.cos(t * pi) * 2.452, 2.374 + 1.716 * Math.sin(t * pi), u]
    cord(
      g,
      j % 3 === 0 ? brass : rib,
      Array.from({length: 15}, (_, i) => path(i / 14)),
      j % 3 === 0 ? 0.093 : 0.052,
      19
    )
    if (j < 6)
      grid(
        g,
        j % 3 === 1 ? glass2 : glass,
        22,
        1,
        (t, v) => {
          const [x, y, z] = path(t)
          return [x, y, z + v * 0.573]
        },
        true
      )
  }
  for (let j = 0; j < 7; j++) {
    const t = (j * pi) / 6
    box(g, rib, Math.cos(t) * 2.452, 2.374 + 1.715 * Math.sin(t), 0, 0.091, 0.096, 3.482)
  }
  const stem = group(g, 0, 4.13, 0)
  rod(stem, brass, [0, 0, 0], [0, 0.803, 0], 0.064)
  for (let i of [-1, 1])
    ball(stem, i > 0 ? 0x6db345 : 0xacce3a, 0.371 * i, 0.556, 0, 0.531, 0.219, 0.16).rotation.z = i * 0.574
}
export function openLot(f, k, g) {
  g.userData.place = k
  f.houses[k] = g
  const lot = {
    root: g,
    shades: [],
    doors: [],
    chimneys: [],
    windows: f.glass.clone(),
    key: k,
    door: 0,
    awning: 1,
    light: null,
    open: true,
    hold: 0
  }
  f.activeLot = lot
  ;(f.lots ??= {})[k] = lot
  Object.defineProperty(g.userData, 'lot', {value: lot, enumerable: false})
  const v = Object.create(f)
  v.glass = lot.windows
  return v
}
export {chimney, planter, arched, door, pane, windowBox, pennon, hanging, awning, roof}
export function buildings(world, f) {
  f.glass = new T.MeshLambertMaterial({
    color: color(0xffcc67),
    emissive: color(0xffc353),
    emissiveIntensity: 0.41
  })
  const q = dice(917)
  for (const [k, [x, z, r, w, d]] of Object.entries(sites)) {
    const y = land(x, z),
      g = group(world, x, y, z, r)
    const v = openLot(f, k, g)
    ao(g, 0, 0.017, 0, w * 1.55, d * 1.73, 0.62)
    if (k === 'square') market(g, v, lantern, pennon)
    else if (k === 'tower') observatory(g, v)
    else if (k === 'garden') greenhouse(g, v)
    else cottage(g, k, v, q)
    merge(g)
    f.activeLot = null
  }
  const a = group(world)
  for (const [x, z] of [
    [-5.19, -0.01],
    [-3.042, 3.548],
    [-3.16, 7.5],
    [5.934, 6.627],
    [6.24, 2.33],
    [-10.32, 2.53],
    [-7.43, -5.59],
    [2.89, -5.29],
    [8.35, -5.21],
    [-2.047, 0.66],
    [2.95, 2.01],
    [5.952, 9.41],
    [-7.11, 9.327],
    [-0.276, -6.293]
  ]) {
    const y = floor(x, z),
      lamp = group(world, x, y, z)
    cyl(lamp, wood, 0, 0.876, 0, 0.067, 1.822, 0.113)
    cyl(lamp, dark, 0, 0.19, 0, 0.164, 0.392, 0.17)
    cyl(lamp, brass, 0, 1.668, 0, 0.156, 0.092)
    lantern(lamp, 0, 2.01, 0, f, 1.16)
    merge(lamp)
    f.cuts.push({model: lamp, x, z, y, h: 2.42, d: 0.271})
    blocks.push([x, z, 0.394])
  }
  for (const [x, z, ang, n] of [
    [-13.523, 2.852, 0.169, 3],
    [-11.1, 8.55, 1.38, 4],
    [-9.03, 9.16, -0.17, 2],
    [2.48, -10.76, -1.532, 3],
    [11.46, 3.19, -0.4, 2],
    [7.54, 3.74, -0.3, 3],
    [-2.992, 5.685, 1.27, 2],
    [-6.156, -5.541, -1.969, 2]
  ]) {
    const g = group(a, x, land(x, z), z, ang)
    for (let i = 0; i <= n; i++) {
      blocks.push([x + 0.745 * i * Math.cos(ang), z - 0.745 * i * Math.sin(ang), 0.405])
      box(g, plank, 0.745 * i, 0.405, 0, 0.147, 0.85, 0.139)
      cyl(g, cream, 0.745 * i, 0.849, 0, 0.051, 0.169, 0.137, 4).rotation.y = pi / 4
    }
    for (let y of [0.248, 0.592]) box(g, 0xd8904e, n * 0.3725, y, 0, n * 0.745, 0.103, 0.108)
  }
  for (const [x, z, xx, zz, h] of [
    [-4.74, -1.56, 3.542, -1.59, 4.764],
    [5.126, 10.628, 10.54, 10.94, 3.69]
  ]) {
    const y = z > 8 ? 0.906 : land(x, z),
      u = xx - x,
      v = zz - z
    const bunting = group(world)
    for (const j of [0, 1]) {
      rod(bunting, wood, [x + u * j, y - 0.08, z + v * j], [x + u * j, y + h + 0.2, z + v * j], 0.058)
      const a=x+u*j,b=z+v*j
      cyl(bunting, dark, a, y + .171, b, .094, .49,.123)
      for(const e of [.394,h-.09,h+.124])cyl(bunting, brass, a,y+e,b,.087,.072)
      ball(bunting,gold,a,y+h+.248,b,.098)
      blocks.push([a,b,0.358])
    }
    const pt = i => [x + u * i, y + h - Math.sin(i * pi) * (z<0 ? 0.512 : 0.67), z + v * i]
    cord(
      bunting,
      dark,
      Array.from({length: 10}, (_, j) => pt(j / 9)),
      0.023,
      24
    )
    for (let j = 1; j < 14; j++) {
      const [x0, y0, z0] = pt(j / 14)
      if (j % 2) ball(bunting, f.glass, x0, y0 - 0.066, z0, 0.073, 0.086, 0.073, 8)
      else {
        const m = flat(
          bunting,
          [0xee7053, 0xffdb6a, 0x55c7a9, cream][(j / 2) % 4],
          [
            [-0.174, 0],
            [0, -0.337],
            [0.174, 0]
          ],
          0.025,
          0.011
        )
        m.position.set(x0, y0 - 0.01, z0)
        m.rotation.z = 0.181 * Math.cos(j)
      }
    }
    merge(bunting, {cast: false})
    f.cuts.push({model: bunting, x: (x + xx) / 2, z: (z + zz) / 2, y, h: h + 0.46, d: Math.abs(u * 0.5)})
  }
  merge(a)
}
