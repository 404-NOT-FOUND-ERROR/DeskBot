import {
  pi,
  mix,
  smooth,
  group,
  ball,
  cyl,
  box,
  rod,
  bar,
  ring,
  cord,
  star,
  moon,
  merge,
  light,
  wood,
  dark,
  brass,
  cream,
  gold,
  navy,
  red,
  sea
} from './form.js'
import {pack} from './goods.js'

// Scenes have their own props and choreography. The actor director decides
// who has arrived and what has actually been delivered; nothing in this file
// can start a performance, add stock or advance a resident's plans.
const snow = 0xfff4d9,
  teal = 0x318396,
  apricot = 0xff8055,
  pink = 0xfd8fa8,
  ocean = 0x3971aa
function figure(p) {
  const root = group(p)
  const costume = group(root)
  cyl(costume, red, 0, 0.467, 0, 0.244, 0.411, 0.361, 12)
  ring(costume, gold, 0, 0.281, 0, 0.363, 0.03, true, 12)
  ring(costume, gold, 0, 0.382, 0, 0.337, 0.019, true, 12)
  ball(costume, snow, 0, 0.895, 0, 0.366, 0.346, 0.318)
  for (const d of [-1, 1]) {
    ball(costume, snow, 0.173 * d, 1.282, -0.026, 0.106, 0.291, 0.099).rotation.z = -d * 0.193
    ball(costume, pink, 0.196 * d, 1.32, 0.016, 0.063, 0.208, 0.064).rotation.z = -d * 0.19
    ball(costume, navy, 0.134 * d, 0.909, 0.294, 0.036, 0.057, 0.037, 9)
    ball(costume, pink, 0.205 * d, 0.837, 0.251, 0.056, 0.037, 0.028, 8)
    ball(costume, snow, 0.154 * d, 0.133, 0.011, 0.154, 0.122, 0.19)
    ball(costume, cream, 0.099 * d, 0.59, 0.253, 0.128, 0.089, 0.089).rotation.z = 0.33 * d
  }
  ball(costume, brass, 0, 0.835, 0.318, 0.039, 0.029, 0.023)
  star(costume, gold, 0, 1.179, 0.199, 0.118, 4)
  cyl(costume, teal, 0, 1.191, 0.034, 0.256, 0.074, 0.247, 10).rotation.z = 0.23
  ball(costume, teal, 0, 1.217, 0.064, 0.247, 0.108, 0.189)
  ball(costume, brass, -0.026, 1.337, 0.072, 0.049)
  merge(costume)
  const arms = []
  for (let d of [-1, 1]) {
    const g = group(root, d * 0.271, 0.537)
    rod(g, red, [0, 0, 0], [d * 0.199, -0.046, 0.153], 0.099, 0.122)
    ball(g, snow, d * 0.236, -0.041, 0.204, 0.123)
    if (d > 0) {
      rod(g, brass, [0.206, -0.241, 0.253], [0.307, 0.528, 0.349], 0.029)
      star(g, gold, 0.317, 0.562, 0.363, 0.203, 5)
    }
    merge(g)
    arms.push(g)
  }
  return {root, arms}
}
function kite(p) {
  const g = group(p)
  ball(g, ocean, 0, 0, 0, 0.52, 0.305, 0.261)
  ball(g, 0xa4ede2, 0.047, -0.131, 0, 0.411, 0.203, 0.245)
  for (const d of [-1, 1]) {
    ball(g, snow, 0.34, 0.036, 0.191 * d, 0.087, 0.081, 0.031)
    ball(g, navy, 0.359, 0.033, 0.215 * d, 0.051, 0.053, 0.023)
    ball(g, teal, -0.009, -0.063, 0.213 * d, 0.193, 0.075, 0.121).rotation.z = 0.28
    ball(g, sea, -0.519, 0.056 * d, 0, 0.23, 0.106, 0.091).rotation.z = -d * 0.655
  }
  for (let j = 0; j < 3; j++) ball(g, snow, 0.094 - 0.11 * j, 0.398 + j * 0.143, 0.016, 0.083 - j * 0.015)
  merge(g)
  return g
}
function stage(lot) {
  const g = group(lot.root)

  for (let j = 0; j < 16; j++) {
    const x = ((j % 8) - 3.5) * 0.477
    star(
      g,
      j % 3 === 0 ? gold : 0x92cfef,
      x,
      1.856 + (j % 2) * 0.147 + Math.floor(j / 8) * 0.827 + 0.128 * Math.sin(j),
      -0.975,
      j % 4 === 0 ? 0.092 : 0.058,
      4
    )
  }
  for (let j = 0; j < 12; j++) {
    const x = (j - 5.5) * 0.423
    ball(g, j % 3 ? ocean : 0x35637f, x, 0.593 + 0.143 * Math.cos(j * 1.81), -0.908, 0.39, 0.44, 0.109)
  }
  moon(g, gold, -0.762, 2.361, -0.902, 0.359, 0.41)
  for (let d of [-1, 1]) {
    const speaker = group(g, d * 1.721, 0.652, 0.69, -d * 0.227)
    box(speaker, dark, 0, 0.064, 0, 0.443, 0.721, 0.396)
    for (let i = 0; i < 2; i++) {
      const r = i ? 0.103 : 0.151
      ball(speaker, navy, 0, i ? 0.224 : -0.042, 0.203, r, r, 0.045)
      ring(speaker, brass, 0, i ? 0.224 : -0.042, 0.213, r, 0.017, false, 12)
    }
    for (let j = 0; j < 3; j++) {
      const x = d * (0.413 + j * 0.516)
      cyl(g, navy, x, 3.55 - 0.137 * j, 0.903, 0.111, 0.159, 0.159)
      ball(g, lot.windows, x, 3.464 - 0.137 * j, 0.903, 0.156, 0.072, 0.157)
    }
  }
  merge(g)
  const props = group(lot.root)
  const flowers = pack(props, 'flowers', -1.414, 0.496, 0.478)
  const fabric = group(props)
  cord(
    fabric,
    cream,
    [
      [-1.972, 3.055, -0.181],
      [0, 2.731, -0.147],
      [1.972, 3.055, -0.181]
    ],
    0.028
  )
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.409,
      y = 2.68 + (0.276 * x * x) / 3.7
    cyl(fabric, [cream, apricot, teal, pink][(i + 4) % 4], x, y, -0.147, 0.174, 0.273, 0.012, 4)
  }
  merge(fabric)
  const score = group(props, 0.947, 0.257, -0.045)
  rod(score, dark, [0, 0, 0], [0, 0.93, 0], 0.031)
  const sheet = group(score, 0, 0.919, 0)
  sheet.rotation.x = -0.26
  box(sheet, wood, 0, 0, 0, 0.582, 0.431, 0.057)
  box(sheet, cream, 0, 0.012, 0.034, 0.541, 0.369, 0.034)
  for (let i = -1; i <= 1; i++) box(sheet, dark, 0, i * 0.063, 0.064, 0.435, 0.019, 0.018)
  merge(score)
  const mage = figure(props),
    fish = kite(props)
  const notes = []
  for (let i = 0; i < 5; i++) {
    const note = group(props)
    const tone = i % 2 ? 0xffc649 : 0xf88795
    ball(note, tone, 0, 0, 0, 0.112, 0.078, 0.061, 8)
    rod(note, tone, [0.071, 0, 0], [0.071, 0.314, 0], 0.023)
    box(note, tone, 0.117, 0.312, 0, 0.138, 0.057, 0.041).rotation.z = -0.41
    merge(note)
    notes.push(note)
  }
  const beam = light(props, 0xffd795, 0, 1.311, -0.499, 4, 0.29)
  return (s, t) => {
    const a = s.party?.key === 'masks' ? s.party : null
    const active = a?.phase === 'show',
      ready = a?.phase === 'invite',
      end = a?.phase === 'closing'
    flowers.visible = !!s.imports['stage/flowers']
    fabric.visible = !!s.imports['stage/scarf']
    score.visible = !!s.imports['stage/poster'] || !!a
    // The puppets are lifted on rods after the second audience member is
    // in place. A fish only flies when its cue is reached.
    const v = t - (a?.started ?? t),
      exit = end ? smooth(0, 1.48, t - a.close) : 0
    const rise = ready ? 0 : smooth(0, 1.067, v) * (1 - exit)
    mage.root.visible = rise > 0.025
    mage.root.scale.setScalar(0.122 + 0.931 * rise)
    const x = -0.38 + 0.33 * Math.sin(v * 1.524)
    mage.root.position.set(x, 0.306 + 0.194 * Math.abs(Math.sin(v * 4.29)) * rise, 0.529)
    mage.root.rotation.set(
      0.144 * Math.cos(v * 5) + 0.371 * smooth(9.52, 10.66, v),
      0.312 * Math.sin(v * 2.83),
      0.12 * Math.sin(v * 4.37)
    )
    mage.arms[0].rotation.z = -0.47 - 0.659 * Math.sin(v * 6.621)
    mage.arms[1].rotation.z = -0.138 + 0.209 * Math.cos(v * 5.654)
    const fly = smooth(0.907, 2.002, v) * (1 - smooth(9.57, 10.64, v))
    fish.visible = active && fly > 0.042
    fish.position.set(0.627 + 0.523 * Math.sin(v * 1.713), 1.936 + 0.336 * Math.cos(v * 3.42), -0.036)
    fish.scale.setScalar(0.891 * fly)
    fish.rotation.set(0, 0.993 + 0.826 * Math.sin(v * 1.714), 0.342 * Math.sin(v * 2.863))
    for (let i = 0; i < notes.length; i++) {
      const q = notes[i],
        b = (v * 0.73 + i * 0.2) % 1
      q.visible = active && v > 1.19
      q.position.set(x - 0.531 - 0.674 * Math.sin(pi * b), 1.184 + 1.438 * b, 0.679)
      q.scale.setScalar(0.683 * Math.sin(pi * b))
      q.rotation.z = 0.363 * b
    }
    beam.visible = active || end
    beam.material.opacity = rise * (0.211 + 0.081 * Math.cos(v * 5))
  }
}
function fishery(lot) {
  const board = group(lot.root)
  const catches = []
  for (let i = 0; i < 5; i++) {
    const color = [0x408abe, 0xf36a55, teal, 0x4ba09b, 0xd69826][i]
    const base = (i - 2) * 0.672
    box(board, wood, base, 1.08, 1.021, 0.613, 0.066, 0.501)
    box(board, 0xbdf7f6, base, 1.131, 1.021, 0.553, 0.085, 0.441)
    const tray = group(lot.root, base, 1.256, 1.066)
    for (const d of [-1, 1]) {
      const f = group(tray, 0, 0, d * 0.099, d * 0.18)
      ball(f, color, 0, 0, 0, 0.199, 0.093, 0.085)
      ball(f, snow, 0.016, -0.041, 0.005, 0.171, 0.061, 0.082)
      cyl(f, color, -0.187, 0, 0, 0.114, 0.112, 0.009, 6).rotation.z = pi * 0.5
      ball(f, 0x2d3152, 0.119, 0.032, 0.065, 0.024)
    }
    merge(tray)
    catches.push(tray)
  }
  const scale = group(board, -0.827, 1.574, -0.65)
  box(scale, cream, 0, 0, 0, 1.093, 0.093, 0.513)
  cyl(scale, sea, 0, -0.472, 0, 0.177, 1.007, 0.265, 10)
  ball(scale, brass, 0, 0.369, 0, 0.244, 0.261, 0.132)
  ball(scale, snow, 0, 0.365, 0.084, 0.204, 0.207, 0.059)
  rod(scale, dark, [0, 0.331, 0.143], [0.066, 0.494, 0.143], 0.027)
  const sign = group(board, 0.491, 1.925, -0.968)
  for (const x of [-1, 0, 1]) {
    const shell = pack(sign, 'net', x * 0.521, 0.04, 0.144)
    shell.scale.setScalar(0.672)
    shell.rotation.x = 0.678
    bar(sign, gold, [x * 0.521, 0.19, 0], [x * 0.521, 0.671, 0], 0.024)
  }
  merge(board)
  const tarp = group(lot.root, 0, 2.721, 1.31)
  for (let j = 0; j < 12; j++) {
    const c = j % 2 ? sea : teal
    box(tarp, c, (j - 5.5) * 0.294, -0.786, 0, 0.3, 1.586, 0.048)
  }
  const badge = group(tarp, 0, -0.827, 0.051)
  ball(badge, cream, 0, 0.014, 0, 0.438, 0.211, 0.057)
  ball(badge, navy, 0.262, 0.05, 0.052, 0.046)
  cyl(badge, cream, -0.447, 0, 0, 0.175, 0.227, 0.024, 6).rotation.z = pi * 0.5
  merge(tarp)
  return (s, t, dt, line) => {
    const actor = line.index[32],
      empty = actor.done % 5
    for (let i = 0; i < 5; i++) {
      const fish = catches[i]
      const time = actor.mode === 'work' && i === empty ? 1 - smooth(0.3, 1.532, actor.until - t) : 0
      fish.visible = lot.open && i >= empty
      fish.position.y = 1.256 + 0.093 * Math.abs(Math.sin(t * 12.181)) * time
      fish.rotation.z = 0.341 * Math.sin(t * 15.366) * time
      fish.scale.setScalar(1 - time * 0.66)
    }
    tarp.scale.y = mix(tarp.scale.y, lot.open ? 0.087 : 1, dt ? 1 - Math.exp(-dt * 2.118) : 1)
  }
}
function laundry(lot) {
  const g = group(lot.root, 0, 0, 0)
  const line = [
    [-2.155, 3.016, 1.98],
    [-0.097, 2.715, 2.173],
    [2.155, 3.016, 1.98]
  ]
  for (const d of [-1, 1]) {
    bar(g, wood, [d * 2.166, 2.891, 1.72], [d * 2.155, 3.033, 2.124], 0.064)
    ball(g, brass, d * 2.155, 3.016, 2.098, 0.062)
  }
  cord(g, wood, line, 0.029, 23)
  merge(g)
  const scarves = []
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 0.813
    const piece = group(lot.root, x, 2.708 + (0.298 * x * x) / 4.67, 2.156 - (0.21 * x * x) / 4.67)
    const c = [apricot, gold, teal, pink, ocean][j]
    const length = j === 2 ? 0.47 : j % 2 ? 0.604 : 0.677
    box(piece, c, 0, -length / 2, 0, 0.491, length, 0.061)
    for (const s of [-1, 1]) {
      box(piece, cream, 0, -length + 0.133 + s * 0.044, 0.037, 0.489, 0.036, 0.019)
      box(piece, brass, 0.159 * s, 0.011, 0.056, 0.051, 0.135, 0.061)
    }
    merge(piece)
    scarves.push(piece)
  }
  return (s, t, dt, line, w) => {
    const j = 2 + Math.min(3, s.imports['loom/wool'] || 0)
    for (let i = 0; i < scarves.length; i++) {
      const g = scarves[i]
      g.visible = i < j && w.sky !== 'rain' && w.sky !== 'wind'
      g.rotation.x = -0.131 - 0.125 * Math.sin(1.92 * t + i * 1.14)
      g.rotation.z = 0.113 * Math.cos(1.927 * t + i * 0.9)
    }
  }
}
export function amusements(f) {
  const turn = [stage(f.lots.stage), fishery(f.lots.net), laundry(f.lots.hearth)]
  return (line, dt, w) => {
    for (const run of turn) run(line.book, line.book.t, dt, line, w)
  }
}
