import {
  T,
  pi,
  tau,
  shade,
  color,
  dice,
  loose,
  box,
  ball,
  bar,
  rod,
  cyl,
  ring,
  cord,
  star,
  moon,
  mesh,
  group,
  ao,
  merge,
  clear,
  cream,
  brass,
  navy,
  sea,
  wood,
  dark,
  green,
  gold
} from './form.js'
import {patio, placePatio} from './map.js'
import {refreshPaths} from './paths.js'
import {blossom, emblem} from './cabin.js'

export const fabrics = [0xd65539, 0x19827b, 0x53669f, 0xd68a28, 0xb86492]
const floors = [
  [0xd1945a, 0xf2b576, wood],
  [0xa3cbbb, 0xc0d8b6, 0x387570],
  [0xe89c79, 0xfbc7a2, 0xa25245],
  [0x7894a6, 0x8fb0c6, 0x424d6a]
]
const colorFruit = 0xf08c69
function legs(p, n = 0.32, r = 0.32, h = 0.398) {
  for (const a of [-1, 1])
    for (const b of [-1, 1]) rod(p, dark, [a * n, 0.014, b * r], [a * n * 0.82, h, b * r * 0.85], 0.044)
}
function perch(p, f) {
  const [a, b, r] = floors[f],
    q = dice(337)
  box(p, r, 0, -0.191, 0, patio.w, 0.216, patio.d)
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) {
      const x = ((k - 2) * (patio.w - 0.39)) / 4,
        z = s * (patio.d * 0.5 - 0.192)
      cyl(p, dark, x, -0.854, z, 0.108, 1.51, 0.149)
      cyl(p, brass, x, -0.396, z, 0.127, 0.106)
    }
  for (let i = 0; i < 12; i++) {
    const dz = patio.d / 12
    if (f === 0) box(p, shade(a, 0.91 + q() * 0.16), 0, -0.062, (i - 5.5) * dz, patio.w, 0.123, dz - 0.008)
    else {
      const dx = patio.w / 18
      for (let j = 0; j < 18; j++)
        box(
          p,
          shade((i + j) % 2 ? a : b, 0.93 + q() * 0.083),
          (j - 8.5) * dx,
          -0.061,
          (i - 5.5) * dz,
          dx - 0.007,
          0.121,
          dz - 0.008
        )
    }
  }
  for (let i = 0; i < 3; i++) {
    box(p, i % 2 ? b : a, 2.39, -0.3 + i * 0.098, -3.195 + i * 0.246, 1.92, 0.121, 0.265)
    box(p, r, 2.39, -0.381 + i * 0.097, -3.154 + i * 0.247, 1.91, 0.09, 0.28)
  }
  const fence = (a, b, n) => {
    const at = (t, y) => [a[0] * (1 - t) + b[0] * t, y, a[1] * (1 - t) + b[1] * t]
    for (let k = 0; k <= n; k++) {
      const [x, y, z] = at(k / n, 0.356)
      box(p, wood, x, y, z, 0.134, 0.762, 0.134)
      box(p, r, x, 0.751, z, 0.177, 0.074, 0.177)
      cyl(p, gold, x, 0.826, z, 0.028, 0.094, 0.108, 4).rotation.y = pi / 4
      if (k) for (const h of [0.291, 0.627]) bar(p, r, at((k - 1) / n, h), at(k / n, h), 0.071)
    }
  }
  fence([-3.654, -2.48], [-3.654, 2.48], 4)
  fence([3.654, -2.48], [3.654, 2.48], 4)
  fence([-3.654, 2.48], [3.654, 2.48], 6)
  for (let j = 0; j < 4; j++) {
    const x = -3.567 + j * 1.49
    box(p, r, x + 0.53, 0.079, -2.394, 1.1, 0.243, 0.254)
    for (let i = 0; i < 7; i++) {
      const t = x + i * 0.174
      ball(p, green, t, 0.293, -2.414, 0.151, 0.162, 0.144)
      ball(p, i % 2 ? 0xffc767 : 0xff9077, t - 0.051, 0.412, -2.374, 0.063, 0.075, 0.069)
    }
  }
  merge(p)
}
function tent(p, c, q) {
  box(p, wood, 0, 0.377, 0, 0.808, 0.341, 0.621)
  box(p, brass, 0, 0.564, 0, 0.882, 0.068, 0.671)
  for (const s of [-1, 1]) {
    rod(p, dark, [s * 0.373, 0.416, -0.164], [s * 0.373, 1.326, -0.166], 0.031)
    rod(p, wood, [s * 0.339, 0.037, -0.231], [s * 0.337, 0.276, -0.233], 0.041)
    const wheel = group(p, s * 0.42, 0.205, 0.197, pi / 2)
    ring(wheel, dark, 0, 0, 0, 0.161, 0.039)
    for (let j = 0; j < 4; j++)
      rod(wheel, brass, [0.169 * Math.sin(j * pi * 0.5), 0.169 * Math.cos(j * pi * 0.5), 0], [0, 0, 0], 0.023)
    ball(wheel, cream, 0, 0, 0, 0.052)
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.14,
      cc = i % 2 ? cream : c
    box(p, cc, x, 1.229, 0.022, 0.14, 0.097, 0.882).rotation.x = 0.297
    ball(p, cc, x, 1.067, 0.449, 0.071, 0.111, 0.057)
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++)
      ball(
        p,
        [0xff8144, green, 0xffcf52][j],
        -0.311 + 0.216 * i,
        0.679,
        -0.201 + j * 0.203,
        0.102,
        0.094 + q() * 0.044,
        0.103
      )
}
function makePiece(r, item, art, pool, clock) {
  const c = fabrics[item.tint],
    q = dice(100 + item.x * 73 + 31 * item.z)
  const k = item.key
  const pot = (x = 0, z = 0, rad = 0.344) => {
    cyl(r, c, x, 0.207, z, rad, 0.372, rad * 0.745, 22)
    cyl(r, cream, x, 0.334, z, rad * 1.084, 0.085, rad * 1.084, 26)
    cyl(r, 0x723d36, x, 0.399, z, rad * 0.947, 0.026, rad * 0.947, 21)
  }
  const light = (x, y, z, h) => {
    const glow = new T.MeshBasicMaterial({color: color(0xffe583)})
    pool.push(glow)
    const m = group(r, x, y, z)
    m.scale.setScalar(h)
    box(m, glow, 0, 0, 0, 0.304, 0.354, 0.308)
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(m, c, i * 0.157, 0, j * 0.157, 0.031, 0.387, 0.031)
    box(m, c, 0, -0.201, 0, 0.393, 0.044, 0.391)
    cyl(m, c, 0, 0.245, 0, 0.047, 0.182, 0.303, 4).rotation.y = pi / 4
    ball(m, brass, 0, 0.362, 0, 0.056)
    return m
  }
  switch (k) {
    case 'tent':
      tent(r, c, q)
      break
    case 'tea': {
      cyl(r, dark, 0, 0.267, 0, 0.076, 0.484, 0.102)
      cyl(r, wood, 0, 0.081, 0, 0.276, 0.086, 0.364)
      cyl(r, wood, 0, 0.503, 0, 0.46, 0.094, 0.445, 25)
      box(r, c, 0, 0.558, 0, 0.354, 0.022, 0.812)
      ball(r, cream, 0, 0.684, -0.04, 0.147, 0.146, 0.134, 19)
      ring(r, cream, -0.139, 0.698, -0.04, 0.073, 0.024)
      rod(r, cream, [0.092, 0.675, -0.04], [0.19, 0.783, -0.04], 0.041, 0.027)
      ball(r, c, 0, 0.834, -0.04, 0.036)
      for (let i of [-1, 1]) {
        cyl(r, cream, i * 0.237, 0.608, 0.171, 0.071, 0.121, 0.058)
        cyl(r, wood, i * 0.237, 0.667, 0.171, 0.063, 0.006)
        cyl(r, gold, i * 0.237, 0.558, 0.171, 0.107, 0.016)
      }
      break
    }
    case 'stool':
      legs(r, 0.373, 0.181)
      for (let i = 0; i < 3; i++) box(r, c, 0, 0.426, (i - 1) * 0.169, 0.937, 0.076, 0.158)
      for (let i = 0; i < 2; i++)
        box(r, shade(c, 1 + i * 0.23), 0, 0.588 + i * 0.176, -0.221 - i * 0.038, 0.917, 0.162, 0.069).rotation.x =
          -0.2
      for (const i of [-1, 1]) bar(r, dark, [0.374 * i, 0.32, -0.17], [0.374 * i, 0.831, -0.308], 0.066)
      ball(r, cream, -0.192, 0.583, -0.081, 0.174, 0.154, 0.094).rotation.z = 0.172
      break
    case 'lamp':
      cyl(r, c, 0, 0.81, 0, 0.041, 1.528, 0.102)
      cyl(r, c, 0, 0.119, 0, 0.113, 0.232, 0.174)
      for (let i of [1, -1]) {
        bar(r, brass, [0, 1.46, 0], [i * 0.292, 1.46, 0], 0.068)
        light(i * 0.286, 1.164, 0, 0.807)
      }
      star(r, gold, 0, 1.633, 0, 0.174, 4)
      break
    case 'scope': {
      for (let i = 0; i < 3; i++)
        rod(
          r,
          wood,
          [Math.sin((i * tau) / 3) * 0.371, 0.018, Math.cos((i * tau) / 3) * 0.371],
          [0, 0.882, 0],
          0.041
        )
      const g = group(r, 0, 0.98, 0, -0.458)
      g.rotation.x = 1.053
      cyl(g, c, 0, 0, 0, 0.19, 0.788, 0.111, 19)
      for (const i of [-1, 1]) cyl(g, gold, 0, i * 0.375, 0, i > 0 ? 0.211 : 0.128, 0.102)
      cyl(g, navy, 0, 0.428, 0, 0.188, 0.019, 0.188, 24)
      ball(g, sea, 0, 0.44, 0, 0.14, 0.038, 0.14, 17)
      ball(g, cream, 0.045, 0.477, 0.063, 0.034)
      break
    }
    case 'planter':
      box(r, c, 0, 0.263, 0, 0.844, 0.365, 0.397)
      box(r, shade(c, 1.287), 0, 0.425, 0, 0.916, 0.082, 0.449)
      for (let i = 0; i < 5; i++)
        blossom(
          r,
          [0xf98374, gold, cream, 0xd9a2ee, 0xfa7c84][i],
          (i - 2) * 0.186,
          0.477,
          i % 2 ? -0.104 : 0.095,
          0.514 + q() * 0.208
        )
      break
    case 'tree':
      pot()
      rod(r, wood, [0, 0.299, 0], [0.019, 1.18, -0.04], 0.083, 0.041)
      for (let i = 0; i < 12; i++) {
        const a = i * 2.398,
          dy = i / 12
        ball(
          r,
          i % 2 ? 0x5da650 : 0x8abb46,
          Math.cos(a) * 0.217,
          0.793 + dy * 0.534,
          Math.sin(a) * 0.214,
          0.239,
          0.278,
          0.209,
          11
        )
        ball(
          r,
          i % 3 ? colorFruit : gold,
          Math.cos(a) * 0.403,
          0.814 + dy * 0.471,
          Math.sin(a) * 0.405,
          0.091,
          0.103,
          0.092
        )
      }
      break
    case 'music': {
      legs(r, 0.249, 0.186, 0.287)
      box(r, wood, 0, 0.38, 0, 0.712, 0.236, 0.543)
      box(r, c, 0, 0.524, 0, 0.69, 0.051, 0.526)
      cyl(r, dark, 0, 0.561, 0.06, 0.208, 0.031, 0.208, 23)
      cyl(r, gold, 0, 0.582, 0.06, 0.08, 0.012)
      cord(
        r,
        brass,
        [
          [0.244, 0.524, -0.164],
          [0.278, 0.901, -0.213],
          [0.081, 0.98, -0.211],
          [0, 0.98, -0.124]
        ],
        0.046
      )
      const horn = group(r, -0.04, 1, -0.044, -0.379)
      horn.rotation.x = 1.258
      cyl(horn, gold, 0, 0.151, 0, 0.285, 0.324, 0.071)
      cyl(horn, 0x965331, 0, 0.314, 0, 0.25, 0.021)
      ring(horn, brass, 0, 0.321, 0, 0.274, 0.037, true, 18)
      break
    }
    case 'art': {
      for (const s of [-1, 1]) bar(r, wood, [s * 0.31, 0.017, 0.12], [s * 0.087, 1.416, -0.083], 0.064)
      bar(r, dark, [0, 0.028, -0.355], [0, 1.343, -0.03], 0.063)
      box(r, c, 0, 0.423, 0.189, 0.937, 0.078, 0.302)
      box(r, wood, 0, 0.875, 0.092, 0.899, 0.891, 0.076)
      box(r, cream, 0, 0.875, 0.14, 0.814, 0.81, 0.042)
      emblem(r, art, 0, 0.875, 0.172, 0.818, pool)
      break
    }
    case 'pond':
      cyl(r, c, 0, 0.203, 0, 0.447, 0.42, 0.337, 27)
      ring(r, cream, 0, 0.407, 0, 0.451, 0.034, true, 27)
      cyl(r, 0x46bcb2, 0, 0.411, 0, 0.427, 0.029, 0.427, 29)
      for (let j = 0; j < 3; j++) {
        const a = (j * tau) / 3
        cyl(r, 0x69ad4b, 0.224 * Math.sin(a), 0.437, 0.222 * Math.cos(a), 0.136, 0.032, 0.136, 15)
      }
      for (let i = 0; i < 6; i++)
        ball(
          r,
          0xffb7c5,
          0.092 * Math.cos((i * pi) / 3),
          0.548,
          0.092 * Math.sin((i * pi) / 3),
          0.061,
          0.09,
          0.067
        )
      ball(r, gold, 0, 0.527, 0, 0.087)
      break
    case 'kite':
    case 'wheel': {
      cyl(r, wood, 0, 0.72, 0, 0.036, 1.421, 0.061)
      cyl(r, c, 0, 0.134, 0, 0.127, 0.245, 0.245)
      const top = loose(group(r, 0, 1.226, 0.047))
      if (k === 'wheel') {
        for (let i = 0; i < 5; i++) {
          const m = group(top)
          m.rotation.z = (i * tau) / 5
          box(m, i % 2 ? cream : c, 0.04, 0.246, 0, 0.155, 0.371, 0.042).rotation.x = 0.293
        }
        ball(top, gold, 0, 0, 0.067, 0.081)
        clock.push(t => {
          top.rotation.z = t * 1.26
        })
      } else {
        ball(top, c, 0, 0, 0, 0.287, 0.166, 0.147, 16)
        cyl(top, c, -0.313, 0, 0, 0.047, 0.196, 0.162, 7).rotation.z = -pi / 2
        for (let s of [-1, 1]) {
          ball(top, cream, 0.148, 0.024, s * 0.124, 0.054)
          ball(top, dark, 0.16, 0.027, s * 0.164, 0.027)
        }
        clock.push(t => {
          top.rotation.y = 0.63 * Math.sin(t * 0.919)
        })
      }
      merge(top)
      break
    }
    case 'buns':
      cyl(r, c, 0, 0.243, 0, 0.382, 0.359, 0.287, 20)
      ring(r, wood, 0, 0.422, 0, 0.333, 0.036)
      for (let j = 0; j < 5; j++)
        ball(
          r,
          0xe79e4d,
          Math.sin((j * tau) / 5) * 0.209,
          0.495,
          Math.cos((j * tau) / 5) * 0.211,
          0.159,
          0.163,
          0.146,
          12
        )
      break
    case 'seedling':
      pot(0, 0, 0.309)
      ring(r, c, 0.339, 0.214, 0, 0.118, 0.039)
      rod(r, green, [0, 0.36, 0], [0, 0.811, 0], 0.022)
      for (let i of [-1, 1]) ball(r, 0x7ac849, i * 0.118, 0.773, 0, 0.234, 0.088, 0.146).rotation.z = i * 0.66
      break
    case 'comet':
      cyl(r, c, 0, 0.15, 0, 0.12, 0.301, 0.314)
      ring(r, gold, 0, 0.674, 0, 0.354, 0.034, false, 28)
      ring(r, c, 0, 0.674, 0, 0.351, 0.031, false, 28).rotation.x = 1.19
      moon(r, gold, 0, 0.672, 0, 0.211)
      star(r, brass, 0.104, 0.747, 0.081, 0.087, 4)
      break
    case 'beacon':
      light(0, 0.434, 0, 1.826)
      break
  }
  ao(r, 0, 0.014, 0, 0.613, 0.479, 0.45)
  merge(r)
}

function toKey(t) {
  return t.x + t.z * 6
}
export function terraceScene(scene) {
  const root = group(scene, patio.x, patio.y, patio.z)
  const stage = group(root),
    props = group(root),
    cells = group(root),
    pool = [],
    clock = []
  const faces = [0xf62223, 0xfff3c2, 0xffc449, 0x61ddc4].map(
    (c, i) =>
      new T.MeshBasicMaterial({
        color: color(c),
        transparent: true,
        opacity: i === 2 ? 0.51 : i === 3 ? 0.27 : 0.134,
        depthWrite: false,
        side: T.DoubleSide
      })
  )
  const tile = new T.PlaneGeometry(patio.s * 0.935, patio.s * 0.935)
  tile.userData.template = true
  for (let j = 0; j < 24; j++) {
    const m = mesh(cells, tile, faces[1], ((j % 6) - 2.5) * patio.s, 0.022, (Math.floor(j / 6) - 1.5) * patio.s)
    m.userData.cell = j
    m.rotation.x = -pi * 0.5
    m.castShadow = m.receiveShadow = false
  }
  let style = -1,
    sig = '',
    last = null,
    edit = false
  function display(data, selected = -1, open = false) {
    if (!data) return
    last = data
    if (style !== data.floor) {
      clear(stage)
      perch(stage, data.floor)
      style = data.floor
    }
    const id = JSON.stringify([data.items, data.art])
    if (id !== sig) {
      clear(props)
      for (const o of pool) o.dispose()
      pool.length = 0
      clock.length = 0
      for (const item of data.items) {
        const p = group(props, (item.x - 2.5) * patio.s, 0, (item.z - 1.5) * patio.s, -item.r * pi * 0.5)
        p.userData.cell = toKey(item)
        makePiece(p, item, data.art, pool, clock)
      }
      placePatio(data.items)
      refreshPaths()
      sig = id
    }
    for (const [i, o] of cells.children.entries())
      o.material = faces[selected === i ? 2 : data.items.some(v => toKey(v) === i) ? 3 : 1]
    cells.visible = edit = open
  }
  function hit(ray) {
    if (!root.visible || !last) return null
    const target = ray.intersectObject(root, true)[0]?.object
    if (!target) return null
    let item = target
    while (item && item !== root) {
      if (item.userData.cell != null) return 'yard:' + item.userData.cell
      item = item.parent
    }
    return 'yard:open'
  }
  return {
    root, props,
    display,
    hit,
    animate(t, hide) {
      cells.visible = edit && !hide
      for (const o of clock) o(t)
    },
    hideGrid(hide) {
      cells.visible = edit && !hide
    }
  }
}
