import {
  T,
  pi,
  tau,
  dice,
  color,
  shade,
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
  green,
  lathe
} from './form.js'
import {outlots, quarters, regionPlaces} from './districts.js'
import {
  openLot,
  chimney,
  planter,
  door,
  pane,
  windowBox,
  pennon,
  hanging,
  awning,
  roof,
  lantern
} from './buildings.js'
import {floor, placeTrays} from './map.js'
const lightblue = 0x4784a4,
  slate = 0x314e72,
  teal = 0x339492,
  tomato = 0xf05b39,
  ivory = 0xffefd7,
  orchid = 0xda6389
function spire(g, y, h, r, c, f) {
  const a = group(g, 0, y, 0)
  lathe(
    a,
    c,
    0,
    0,
    0,
    [
      [0, 0],
      [r, 0],
      [r + 0.065, 0.1],
      [0.89 * r, 0.19],
      [0.67 * r, h * 0.295],
      [0.36 * r, h * 0.683],
      [0.053, h],
      [0, h]
    ],
    24
  )
  ring(a, dark, 0, 0.05, 0, r, 0.096, true, 24)
  for (let j = 0; j < 12; j++) {
    const b = group(a, 0, 0, 0, (j * pi) / 6)
    cord(
      b,
      shade(c, 1.32),
      [
        [0, 0.18, 0.923 * r],
        [0, h * 0.32, 0.669 * r],
        [0, h * 0.671, 0.361 * r],
        [0, h, 0.034]
      ],
      0.044,
      12
    )
  }
  ring(a, brass, 0, 0.237, 0, 0.901 * r, 0.063, true, 24)
  cyl(a, brass, 0, h + 0.079, 0, 0.057, 0.387, 0.131)
  ball(a, gold, 0, h + 0.22, 0, 0.161)
  const cap = loose(group(a))
  cap.visible = false
  cap.userData.snow = true
  lathe(
    cap,
    0xf5feff,
    0,
    0.052,
    0,
    [
      [0.668 * r, h * 0.341],
      [0.456 * r, h * 0.593],
      [0.386 * r, h * 0.679],
      [0.069, h],
      [0, h]
    ],
    18
  )
  for (let i = 0; i < 26; i++)
    stone(
      cap,
      0xe8fdff,
      Math.sin((tau * i) / 26) * 0.655 * r,
      h * 0.33,
      Math.cos((tau * i) / 26) * 0.655 * r,
      0.211,
      0.166,
      0.196
    )
  merge(cap)
}
function balcony(g, y, r, c = dark) {
  cyl(g, wood, 0, y, 0, r + 0.073, 0.182, r - 0.022, 23)
  ring(g, brass, 0, y + 0.059, 0, r + 0.061, 0.043, true, 24)
  ring(g, c, 0, y + 0.708, 0, r, 0.061, true, 24)
  for (let j = 0; j < 24; j++) {
    const b = group(g, 0, y, 0, (tau * j) / 24)
    cyl(b, c, 0, 0.35, r, 0.038, 0.682, 0.041, 5)
    if (j % 3 === 0) {
      rod(b, wood, [0, -0.564, r - 0.549], [0, -0.066, r - 0.024], 0.061)
      ball(b, gold, 0, 0.724, r, 0.074, 0.074, 0.074, 6)
    }
  }
}
function windmill(g, f) {
  cyl(g, 0xa07257, 0, 0.22, 0, 1.912, 1.03, 2.122, 18)
  cyl(g, cream, 0, 2.91, 0, 1.163, 5.574, 1.962, 22)
  for (let j = 0; j < 12; j++) {
    const rail = group(g, 0, 0, 0, (j * tau) / 12)
    rod(rail, 0xc68455, [0, 0.566, 1.939], [0, 5.681, 1.17], 0.063, 0.047)
    if (j && j % 2 === 0) pane(rail, 0, 1.641, 1.734, 0.391, f)
    if (j % 3 === 0 || j === 10) pane(rail, 0, 4.291, 1.393, 0.318, f)
  }
  door(g, 0, 1.966, f, red)
  balcony(g, 2.804, 2.086)
  spire(g, 5.562, 2.049, 1.879, 0xca412d, f)
  pennon(g, 0, 7.916, 0, red, f)
  rod(g, wood, [0, 5.431, 1.16], [0, 5.431, 2.495], 0.189)
  const fan = loose(group(g, 0, 5.431, 2.498))
  f.activeLot.fan = fan
  for (let i = 0; i < 4; i++) {
    const a = group(fan)
    a.rotation.z = pi * 0.5 * i
    box(a, dark, 0, 1.895, 0, 0.129, 3.971, 0.127)
    box(a, wood, -0.947, 2.412, 0, 0.088, 2.932, 0.085)
    for (let j = 0; j < 9; j++) {
      const y = 1.022 + j * 0.348
      box(a, wood, -0.476, y, 0, 1.07, 0.057, 0.075)
      if (j < 8)
        box(a, j === 6 ? tomato : ivory, -0.471, y + 0.171, 0.022, 0.895, 0.318, 0.035).rotation.y = 0.066
    }
    for (let j = 0; j < 3; j++) box(a, brass, -0.23 - j * 0.24, 2.422, 0.067, 0.021, 2.94, 0.026)
  }
  cyl(fan, red, 0, 0, 0, 0.386, 0.422, 0.431, 14).rotation.x = pi / 2
  ring(fan, brass, 0, 0, 0.223, 0.354, 0.071)
  star(fan, gold, 0, 0, 0.252, 0.261, 4)
  merge(fan)
}
function lighthouse(g, f) {
  cyl(g, 0x806057, 0, 0.16, 0, 1.891, 1.128, 2.072, 18)
  for (let j = 0; j < 6; j++) {
    const a = 1.693 - j * 0.124
    cyl(g, j % 2 ? tomato : ivory, 0, 1.141 + j * 0.947, 0, a - 0.124, 0.953, a, 20)
  }
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 4; i++) {
      const t = group(g, 0, 0, 0, i * pi * 0.5 + j * 1.6)
      if (j || i) pane(t, 0, 1.529 + j * 1.847, 1.601 - j * 0.242, 0.271, f)
    }
  }
  door(g, 0, 1.856, f, slate)
  balcony(g, 6.332, 1.626)
  cyl(g, slate, 0, 6.691, 0, 1.081, 0.608, 1.127, 18)
  const lens = new T.MeshLambertMaterial({
    color: color(0xffeda2),
    emissive: color(0xffc357),
    emissiveIntensity: 1
  })
  cyl(g, lens, 0, 7.428, 0, 0.863, 1.075, 0.863, 22)
  for (let j = 0; j < 10; j++) {
    const s = group(g, 0, 0, 0, (tau * j) / 10)
    cyl(s, navy, 0, 7.465, 0.898, 0.058, 1.147)
  }
  spire(g, 7.932, 1.284, 1.319, slate, f)
  const lightwheel = loose(group(g, 0, 7.39, 0))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: {bright: {value: 0.14}},
    vertexShader: `varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v; uniform float bright;
    void main(){gl_FragColor=vec4(1.,.84,.44,bright*(.87-.82*v.y)*(1.-v.y));}`
  })
  const spill = mesh(lightwheel, new T.CylinderGeometry(2.922, 0.412, 16.44, 24, 1, true), mat, 0, -0.53, 8.926)
  spill.rotation.x = 1.637
  spill.castShadow = spill.receiveShadow = false
  light(lightwheel, 0xffe39c, 0, 0, 1.27, 3.64, 0.419)
  f.activeLot.beacon = {lightwheel, mat, lens}
}
function belfry(g, f, q) {
  box(g, slate, 0, 0.183, 0, 4.4, 0.731, 3.576)
  box(g, 0xedd1a0, 0, 1.654, 0, 3.544, 2.742, 3.091)
  for (const a of [-1, 1]) {
    box(g, dark, a * 1.727, 1.47, 1.484, 0.146, 3, 0.153)
    windowBox(g, a * 1.129, 0.628, 1.536, 0.72, f, 1)
    const s = group(g, a * 1.781, 0, 0, a * pi * 0.5)
    pane(s, 0, 1.34, 0.03, 0.511, f)
  }
  door(g, 0, 1.581, f, sea)
  for (let j = 0; j < 4; j++) {
    const p = group(g, 0, 0, 0, (j * pi) / 2)
    box(p, wood, 0, 2.742, 1.792, 4.137, 0.302, 0.346)
    box(p, brass, 0, 2.93, 1.875, 4.34, 0.127, 0.341)
    cyl(p, 0xff8660, 1.318, 4.48, 1.315, 0.159, 3.29, 0.198, 9)
    box(p, slate, 0, 6.034, 1.414, 3.341, 0.32, 0.584)
    box(p, teal, 0, 5.714, 1.424, 2.944, 0.248, 0.327)
    for (const u of [-1, 1]) rod(p, red, [u * 1.31, 4.884, 1.314], [u * 0.592, 5.839, 1.314], 0.107)
    box(p, slate, 0, 3.581, 1.518, 2.861, 0.111, 0.123)
    for (let a = -2; a <= 2; a++) box(p, slate, a * 0.454, 3.24, 1.518, 0.076, 0.65, 0.087)
    lantern(p, 1.891, 5.307, 1.732, f, 0.992)
  }
  spire(g, 6.121, 2.052, 2.383, teal, f)
  star(g, brass, 0, 8.864, 0, 0.46, 6)
  const bell = loose(group(g, 0, 5.671, 0))
  lathe(
    bell,
    brass,
    0,
    0,
    0,
    [
      [0, -1.49],
      [0.928, -1.49],
      [0.933, -1.368],
      [0.766, -1.28],
      [0.631, -0.64],
      [0.569, -0.23],
      [0.362, -0.144],
      [0, -0.051]
    ],
    24
  )
  for (let y of [-0.44, -1.091, -1.21]) ring(bell, gold, 0, y, 0, y > -0.6 ? 0.623 : 0.742, 0.058, true)
  star(bell, red, 0, -0.758, 0.727, 0.281, 4)
  ball(bell, dark, 0, -1.485, 0, 0.221, 0.312, 0.221)
  merge(bell)
  f.activeLot.bell = bell
}
function openStage(g, f) {
  for (let j = 0; j < 3; j++) {
    const sub = group(g, 0, 0, 0)
    sub.scale.set(1, 0.89, 0.709)
    cyl(sub, j % 2 ? 0xad633f : 0xd39256, 0, j * 0.176 - 0.09, 0, 2.716 - j * 0.18, 0.211, 2.751 - j * 0.181, 18)
  }
  box(g, navy, 0, 1.781, -1.096, 4.674, 3.118, 0.171)
  for (const s of [-1, 1]) {
    for (const z of [-1.1, 1.05]) {
      cyl(g, dark, 2.203 * s, 1.861, z, 0.127, 3.242, 0.149, 9)
      lantern(g, 2.203 * s, 2.939, z + 0.27, f, 0.936)
    }
  }
  const curtains = []
  for (let sign of [-1, 1]) {
    const b = loose(group(g, 2.17 * sign, 0, -0.637))
    for (let j = 0; j < 9; j++) {
      ball(
        b,
        j % 2 ? 0xae3455 : 0xe55766,
        -sign * (j + 0.5) * 0.247,
        1.989,
        (j % 2) * 0.135,
        0.258,
        1.832,
        0.196,
        8
      )
      ball(b, gold, -sign * (j + 0.5) * 0.247, 0.463, 0.146, 0.142, 0.143, 0.091)
    }
    merge(b)
    curtains.push(b)
  }
  f.activeLot.curtains = curtains
  for (let j = 0; j < 19; j++) {
    const t = (j - 9) / 9,
      c = j % 2 ? ivory : tomato
    const mid = 3.666 + (1 - Math.abs(t)) * 0.862
    box(g, c, t * 2.574, mid, 0.03, 0.339, 0.157, 3.173).rotation.z = (j < 9 ? 1 : -1) * 0.322
    box(g, c, t * 2.574, mid - 0.231, 1.589, 0.302, 0.47, 0.106)
    ball(g, c, t * 2.574, mid - 0.425, 1.589, 0.146, 0.138, 0.058, 7)
  }
  star(g, gold, 0, 4.489, 1.819, 0.629, 5)
  star(g, ivory, 0, 4.489, 1.917, 0.319, 5)
  for (let i = 0; i < 17; i++) {
    const angle = (pi * (i - 8)) / 20
    ball(g, f.glass, Math.sin(angle) * 2.288, 0.303, Math.cos(angle) * 1.645, 0.083, 0.083, 0.083, 7)
  }
}

const paint = {
  barn: [0xc6533d, slate, ivory, 'straw'],
  ranch: [0xffe4ad, 0x7bb87c, 0x438979, 'hoof'],
  orchard: [0xffc98f, 0xda5537, green, 'apple'],
  tea: [0xfcebb3, 0x26736b, sea, 'tea'],
  lodge: [0xeeb378, 0xa44637, navy, 'snow'],
  salt: [0xffe4b1, 0x3781a2, slate, 'whale'],
  boats: [0xe59762, 0xb64536, slate, 'wheel'],
  loom: [0xffcfaf, 0x9062af, red, 'scarf'],
  inn: [0xffe8b1, 0xba485d, sea, 'cat'],
  florist: [0xffdcb9, 0xf17683, 0x499d74, 'petal'],
  hearth: [0xffdcae, 0x508997, 0xc75746, 'moon']
}
function crest(p, name, c, f) {
  const g = group(p, 0, 0, 0.09)
  if (name === 'apple' || name === 'petal') {
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5
      ball(g, name === 'apple' ? red : orchid, 0.197 * Math.sin(a), 0.197 * Math.cos(a), 0, 0.184, 0.21, 0.148)
    }
    if (name === 'apple') {
      rod(g, wood, [0, 0.191, 0.061], [0.11, 0.494, 0], 0.051)
      ball(g, 0x64b13e, 0.206, 0.449, 0, 0.216, 0.096, 0.084).rotation.z = 0.3
    } else ball(g, gold, 0, 0, 0.179, 0.188)
  } else if (name === 'whale') {
    ball(g, teal, 0, 0, 0, 0.45, 0.245, 0.181)
    for (let s of [-1, 1]) ball(g, sea, -0.458, 0.049 + 0.138 * s, 0, 0.162, 0.071, 0.113).rotation.z = -0.589 * s
    ball(g, navy, 0.213, 0.01, 0.156, 0.057)
  } else if (name === 'straw' || name === 'tea') {
    for (let i = -1; i <= 1; i++) {
      const a = group(g)
      a.rotation.z = i * 0.709
      rod(a, brass, [0, -0.29, 0], [0, 0.34, 0.04], 0.027)
      for (let j = 0; j < 3; j++)
        for (const s of [-1, 1])
          ball(
            a,
            name === 'straw' ? gold : 0x87b935,
            s * 0.082,
            j * 0.138 + 0.046,
            0.041,
            0.065,
            0.156,
            0.042,
            8
          ).rotation.z = -s * 0.66
    }
    ball(g, red, 0, -0.104, 0.037, 0.076)
  } else if (name === 'scarf') {
    for (let i = -1; i <= 1; i++)
      ball(g, [0xff848e, 0xffcf66, 0x77b6a4][i + 1], i * 0.22, 0.087 * (i % 2), 0, 0.141, 0.263, 0.177, 10)
    for (const s of [-1, 1]) rod(g, wood, [0.345 * s, -0.327, -0.082], [-0.345 * s, 0.422, -0.082], 0.041)
  } else if (name === 'cat' || name === 'hoof') {
    for (const s of [-1, 1]) cyl(g, c, s * 0.239, 0.213, 0, 0.024, 0.346, 0.168, 7).rotation.z = -0.388 * s
    ball(g, c, 0, 0, 0, 0.401, 0.288, 0.19, 10)
    for (const s of [-1, 1]) ball(g, navy, 0.14 * s, 0.02, 0.18, 0.045, 0.064, 0.037, 8)
    ball(g, red, 0, -0.082, 0.196, 0.071, 0.042, 0.029)
  } else if (name === 'moon') moon(g, brass, 0, 0, 0, 0.389)
  else if (name === 'wheel' || name === 'snow') {
    if (name === 'wheel') ring(g, red, 0, 0, 0, 0.361, 0.078)
    for (let i = 0; i < 4; i++) {
      const t = (i * pi) / 4
      rod(
        g,
        name === 'wheel' ? wood : teal,
        [-0.491 * Math.cos(t), -0.491 * Math.sin(t), 0],
        [0.491 * Math.cos(t), 0.491 * Math.sin(t), 0],
        0.054
      )
    }
    ball(g, gold, 0, 0, 0.061, 0.127)
  }
}
function chalet(g, k, f, q) {
  const [body, cover, trim, emblem] = paint[k],
    [, , , w, d] = outlots[k],
    b = w - 0.264,
    z = d - 0.21,
    high = k === 'inn' || k === 'hearth',
    h = high ? 3.584 : k === 'barn' ? 2.941 : 2.483
  box(g, body, 0, (h - 0.573) * 0.5, 0, b * 2, h + 0.573, z * 2)
  box(g, 0x945544, 0, -0.136, 0, b * 2 + 0.142, 0.797, z * 2 + 0.144)
  const frames = k === 'barn' ? cream : wood
  for (let i of [-1, 1]) {
    const side = group(g, i * b, 0, 0, (i * pi) / 2)
    windowBox(side, 0, 0.697, 0, 1.029, f, +(k !== 'barn'))
    if (high) pane(side, 0, 2.731, 0.05, 0.337, f)
    for (let j of [-1, 1]) box(g, frames, i * b, h * 0.5, j * z, 0.146, h, 0.159)
    const rear = group(g, 0, 0, -z, pi)
    windowBox(rear, i * b * 0.51, 0.67, 0, 0.762, f, 1)
    if (high) pane(rear, i * b * 0.57, 2.752, 0.088, 0.322, f)
  }
  for (const y of [0.243, h - 0.107]) box(g, frames, 0, y, 0, 2 * b + 0.14, 0.14, 2 * z + 0.141)
  roof(g, h, b * 2, z * 2, k === 'barn' ? 1.623 : high ? 1.793 : 1.611, cover, q, 6)
  door(g, 0, z, f, trim)
  for (const s of [-1, 1]) {
    if (k === 'barn') {
      for (const j of [-1, 1])
        bar(
          g,
          ivory,
          [s * 0.744, 0.514 + 0.538 * (1 + j), z + 0.031],
          [s * 1.857, 0.514 + 0.538 * (1 - j), z + 0.031],
          0.113
        )
      box(g, ivory, s * 1.327, 1.893, z + 0.043, 1.189, 0.148, 0.092)
      pane(g, s * 1.369, 2.368, z + 0.064, 0.27, f)
    } else {
      if (k === 'lodge' || k === 'orchard') pane(g, s * b * 0.667, 1.278, z + 0.089, 0.339, f)
      else windowBox(g, s * b * 0.685, 0.648, z, 0.72, f, +(k === 'tea' || k === 'boats'))
    }
  }
  if (high) {
    box(g, wood, 0, 2.156, 0, b * 2 + 0.18, 0.188, z * 2 + 0.18)
    for (let i of [-1, 0, 1]) pane(g, 1.147 * i, 2.771, z + 0.089, 0.32, f)
    for (let i = -4; i <= 4; i++) box(g, frames, i * b * 0.223, 2.438, z + 0.433, 0.069, 0.53, 0.075)
    box(g, wood, 0, 2.158, z + 0.226, b * 1.882, 0.114, 0.619)
    box(g, wood, 0, 2.689, z + 0.433, b * 1.882, 0.075, 0.114)
  }
  const badge = group(g, 0, h + 0.442, z + 0.134)
  crest(badge, emblem, k === 'ranch' ? cream : 0xf8ae56, f)
  if (['lodge', 'tea', 'inn', 'orchard', 'hearth'].includes(k)) chimney(g, b * 0.568, h + 0.929, -0.544, f)
  if (['lodge', 'florist', 'hearth', 'loom', 'tea', 'ranch'].includes(k))
    for (let sign of [-1, 1])
      planter(g, sign * b * 0.828, 0, z + 0.38, 0.701, sea, k === 'florist' ? 0xff6e98 : 0xffc954)
  if (['tea', 'loom', 'florist', 'orchard', 'salt', 'boats'].includes(k))
    awning(g, 0, h - 0.18, z + 0.063, b * 2 - 0.12, k === 'loom' ? orchid : k === 'salt' ? teal : cover)
  else if (k !== 'barn') hanging(g, -0.782, 2.071, z, f)
  if (k === 'boats' || k === 'barn') pennon(g, 0, h + 1.493, -0.537, teal, f)
}
function gazebo(g, f) {
  cyl(g, 0x9c7854, 0, 0.098, 0, 1.74, 0.326, 1.834, 8)
  for (let j = 0; j < 8; j++) {
    const s = group(g, 0, 0, 0, (tau * (j + 0.5)) / 8)
    cyl(s, 0xa34639, 0, 1.611, 1.532, 0.103, 2.78, 0.117, 8)
    box(s, brass, 0, 2.696, 1.58, 0.237, 0.194, 0.234)
    lantern(s, 0, 2.583, 1.909, f, 0.793)
    if (j < 7) {
      const seat = group(g, 0, 0.627, 0, ((j + 1) * pi) / 4)
      box(seat, wood, 0, 0, 1.331, 1.166, 0.187, 0.327)
      box(seat, red, 0, 0.353, 1.474, 1.131, 0.112, 0.147)
    }
  }
  spire(g, 2.921, 1.742, 2.314, 0x37778d, f)
}
function fishBooth(g, f) {
  box(g, wood, 0, 0.274, 0, 3.966, 0.688, 2.496)
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) box(g, dark, 1.768 * s, 1.616, a * 0.96, 0.186, 2.793, 0.187)
    lantern(g, s * 1.839, 2.066, 1.253, f, 1.003)
  }
  box(g, lightblue, 0, 1.587, -1.091, 3.879, 2.216, 0.137)
  box(g, dark, 0, 2.861, 0, 4.091, 0.157, 2.698)
  for (let i = 0; i < 12; i++) {
    const c = i % 2 ? teal : ivory
    box(g, c, (i - 5.5) * 0.341, 2.981, 0.079, 0.341, 0.166, 2.865)
  }
  awning(g, 0, 2.879, 0.859, 4.11, lightblue)
  box(g, wood, 0, 0.737, 0.991, 3.753, 0.561, 0.551)
  for (let i = -4; i <= 4; i++)
    box(g, i % 3 === 0 ? 0xa16447 : 0xbf7747, i * 0.394, 0.714, 1.302, 0.379, 0.516, 0.116)
  for (let i = -2; i <= 2; i++) box(g, cream, i * 0.672, 1.023, 1.01, 0.631, 0.074, 0.483)
  crest(group(g, 0, 3.281, 1.449), 'whale', teal, f)
}
export function hillBuildings(f) {
  placeTrays()
  const q = dice(11233)
  for (const zone of quarters)
    for (const key of regionPlaces(zone)) {
      const [x, z, r, w, d] = outlots[key],
        g = group(f.zones[zone], x, floor(x, z), z, r),
        v = openLot(f, key, g)
      ao(g, 0, 0.04, 0, w * 1.71, d * 1.79, 0.597)
      switch (key) {
        case 'windmill':
          windmill(g, v)
          break
        case 'beacon':
          lighthouse(g, v)
          break
        case 'belfry':
          belfry(g, v, q)
          break
        case 'stage':
          openStage(g, v)
          break
        case 'grotto':
          gazebo(g, v)
          break
        case 'net':
          fishBooth(g, v)
          break
        default:
          chalet(g, key, v, q)
      }
      merge(g)
      f.activeLot = null
    }
}
