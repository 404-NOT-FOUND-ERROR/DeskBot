import {notesOnLine,shelfFor} from './enamelpin.js'
import {relic} from './relics.js'
import {
  T,
  loose,
  pi,
  tau,
  color,
  shade,
  group,
  box,
  cyl,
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
  red,
  navy,
  canvasTexture,
  flat
} from './form.js'
import {drawInk} from './prints.js'
const oak = 0xa76339,
  pine = 0xe7a061,
  milk = 0xffefc6,
  peach = 0xffb36b,
  shadow = 0x482d37
const tones = [
  [0x8bc2b4, 0x184464, 0xffb550, 0x267688, 0xde6250],
  [0xf5c589, 0xa3432e, 0xdd6653, 0x57a68c, 0x962e42],
  [0x9fd5c9, 0x185a55, 0xeac35a, 0x448777, 0x86bab1],
  [0xccabd9, 0x3f3867, 0xe75573, 0x705e8e, 0xff9962]
]
export const plants = {honey: 0xffb43d, mist: 0xff6e9a, star: 0x769dfe, tide: 0x18b3bc}
export const furnishings = {
  seat: '云朵沙发',
  table: '小圆桌',
  pot: '花盆',
  radio: '留声机',
  shelf: '书架',
  lamp: '月牙灯',
  print: '画架'
}
const details = {
  seat: '看看家里的收藏',
  table: '翻开近况',
  pot: '去玻璃温室',
  radio: '开关音乐',
  shelf: '摸摸衣柜',
  lamp: '换个颜色',
  print: '看看画册'
}
export const enterBy = {
  seat: 'room:0',
  table: 'port:trail',
  pot: 'port:pocket:garden',
  radio: 'port:sound',
  shelf: 'port:fit',
  lamp: 'port:decor',
  print: 'port:studio'
}
export const info = n => details[n]
export const cell = (x, z) => [(x - 1.5) * 1.86, (z - 1) * 1.82]
export function pad(p, c, x, y, z, b, h, d, r = 0.088) {
  const a = Math.max(0.001, b * 0.5 - r),
    l = Math.max(0.001, d * 0.5 - r),
    shape = new T.Shape()
  shape.moveTo(-a, -l - r)
  shape.lineTo(a, -l - r)
  shape.quadraticCurveTo(a + r, -l - r, a + r, -l)
  shape.lineTo(a + r, l)
  shape.quadraticCurveTo(a + r, l + r, a, l + r)
  shape.lineTo(-a, l + r)
  shape.quadraticCurveTo(-a - r, l + r, -a - r, l)
  shape.lineTo(-a - r, -l)
  shape.quadraticCurveTo(-a - r, -l - r, -a, -l - r)
  const mesh = flat(p, c, shape, Math.max(0.001, h - 0.04), Math.min(0.021, h / 3))
  mesh.rotation.x = -pi / 2
  mesh.position.set(x, y - 0.5 * h + 0.02, z)
  return mesh
}
export function emblem(p, art, x, y, z, size = 1, out = []) {
  if (!art) {
    moon(p, gold, x, y, z, size * 0.31)
    star(p, brass, x + size * 0.12, y + size * 0.12, z + 0.03, size * 0.1)
    return
  }
  const map = canvasTexture(384, 384, g => drawInk(g, art.pattern))
  const mat = new T.MeshBasicMaterial({map, alphaTest: 0.3})
  out.push(mat, map)
  const pic = mesh(p, new T.PlaneGeometry(size, size), mat, x, y, z)
  pic.castShadow = false
  return pic
}
export function blossom(p, c, x, y, z, k = 1, leaf = 0x589442) {
  const g = group(p, x, y, z)
  g.scale.setScalar(k)
  rod(g, leaf, [0, 0, 0], [0.03, 0.48, 0], 0.024, 0.015, 6)
  for (const a of [-1, 1]) {
    const v = ball(g, leaf, 0.108 * a, 0.205 + a * 0.039, 0.03, 0.146, 0.065, 0.07, 8)
    v.rotation.z = a * 0.64
  }
  const f = group(g, 0.026, 0.49, 0)
  f.rotation.x = -0.41
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    ball(f, c, 0.089 * Math.cos(a), 0.089 * Math.sin(a), 0, 0.075, 0.081, 0.067, 8)
  }
  ball(f, 0xffcf56, 0, 0, 0.057, 0.074, 0.074, 0.058)
  return g
}
export function clayPot(p, x, y, z, c, k = 1, flower = null) {
  const g = group(p, x, y, z)
  g.scale.setScalar(k)
  cyl(g, c, 0, 0.177, 0, 0.242, 0.356, 0.176, 18)
  cyl(g, shadow, 0, 0.363, 0, 0.235, 0.026, 0.235, 16)
  ring(g, c, 0, 0.343, 0, 0.25, 0.038, true, 18)
  ring(g, gold, 0, 0.237, 0, 0.227, 0.013, true, 18)
  if (flower) {
    for (const a of [-1, 0, 1])
      blossom(g, flower, a * 0.087, 0.373, 0.026 * a, 0.84 - a * 0.09).rotation.z = -a * 0.39
  } else
    for (let j = 0; j < 10; j++) {
      const h = group(g, 0, 0.35, 0, j * 2.39)
      ball(
        h,
        j % 3 === 0 ? 0x8ab840 : 0x4a8643,
        j < 4 ? 0.087 : 0.161,
        0.19,
        0,
        0.102,
        0.279,
        0.091,
        8
      ).rotation.z = -(j < 4 ? 0.34 : 0.96)
    }
  return g
}
function blanket(p, tones) {
  const [, b, h, s] = tones
  pad(p, s, 0, 0.037, 0.13, 6.21, 0.032, 3.91, 0.59)
  pad(p, milk, 0, 0.063, 0.13, 5.92, 0.021, 3.62, 0.54)
  pad(p, b, 0, 0.079, 0.13, 5.75, 0.021, 3.46, 0.46)
  pad(p, s, 0, 0.092, 0.13, 5.52, 0.021, 3.23, 0.46)
  for (let i = 0; i < 19; i++)
    for (let dir of [-1, 1]) {
      const x = (i - 9) * 0.262
      box(p, i % 2 ? h : milk, x, 0.12, 0.13 + dir * 1.471, 0.111, 0.013, 0.111, pi / 4)
      rod(p, cream, [x, 0.043, 0.13 + dir * 1.957], [x, 0.047, 0.13 + dir * 2.076], 0.041)
    }
  const centre = group(p, 0.1, 0.111, 0.13)
  centre.rotation.x = -pi / 2
  moon(centre, h, 0, 0, 0, 0.753)
  star(centre, cream, 0.421, 0.386, 0.02, 0.217, 4)
  for (const a of [-1, 1])
    for (let i = 1; i < 5; i++)
      star(centre, i % 2 ? cream : h, a * (1 + i * 0.266), Math.cos(i) * 0.6, 0.012, 0.069 + i * 0.015, 4)
}
function walls(x, w, side) {
  const {
    scene,
    pool,

    tones: [wall, trim, hi, c, s],
    weather
  } = x
  const g = group(scene, side ? -3.98 : 0, 0, side ? 0 : -2.985, side ? pi / 2 : 0)
  x.walls.push({g, side})
  const len = side ? 6.1 : 8.06
  box(g, wall, 0, 2.13, -0.118, len, 4.39, 0.232)
  for (let i = -Math.floor(len * 2.5); i <= Math.floor(len * 2.5); i++) {
    const p = i * 0.191
    box(g, shade(wall, 1 + (i % 2 ? 0.02 : -0.04)), p, 2.573, 0.014, 0.19, 3.41, 0.021)
    if (i % 4 === 0)
      for (let j = 0; j < 4; j++) box(g, milk, p, 1.56 + j * 0.696, 0.028, 0.051, 0.051, 0.013).rotation.z = 0.78
  }
  box(g, trim, 0, 0.598, 0.027, len, 1.2, 0.114)
  for (let j = 0; j < len / 0.346; j++) {
    const a = -len * 0.5 + 0.178 + j * 0.345
    box(g, shade(trim, 1.37), a, 0.57, 0.084, 0.31, 0.909, 0.029)
  }
  for (const y of [0.139, 1.125, 1.265, 4.221, 4.368])
    box(
      g,
      y === 1.265 || y === 4.221 ? hi : trim,
      0,
      y,
      0.008,
      len + 0.06,
      y === 1.265 || y === 4.221 ? 0.078 : 0.17,
      0.274
    )
  for (const a of [-1, 1]) {
    box(g, trim, a * (len / 2 - 0.046), 2.15, 0.039, 0.172, 4.44, 0.316)
    for (const y of [1.2, 4.171]) box(g, brass, a * (len / 2 - 0.046), y, 0.045, 0.212, 0.11, 0.342)
  }
  if (side) {
    // A maritime clock and a row of sketches that really came from the resident.
    const clock = group(g, -1.44, 2.7, 0.13)
    cyl(clock, oak, 0, 0, 0.016, 0.635, 0.18, 0.635, 36).rotation.x = pi / 2
    cyl(clock, cream, 0, 0, 0.112, 0.546, 0.053, 0.546, 36).rotation.x = pi / 2
    ring(clock, brass, 0, 0, 0.147, 0.551, 0.033, false, 36)
    for (let i = 0; i < 12; i++)
      ball(clock, navy, 0.477 * Math.sin((i * pi) / 6), 0.477 * Math.cos((i * pi) / 6), 0.146, 0.035)
    for (const [key, frac] of [
      [0.28, x.hour / 12],
      [0.37, x.hour % 1]
    ]) {
      rod(clock, shadow, [0, 0, 0.162], [key * Math.sin(frac * tau), key * Math.cos(frac * tau), 0.162], 0.029)
    }
    ball(clock, brass, 0, 0, 0.173, 0.065)
    const art = w.tide.work.slice(-3)
    for (let i = 0; i < 3; i++) {
      const xx = 0.07 + i * 0.828,
        yy = 3.16 - (i % 2) * 0.56
      box(g, wood, xx, yy, 0.12, 0.761, 0.885, 0.109)
      box(g, cream, xx, yy, 0.184, 0.661, 0.786, 0.024)
      emblem(g, art[i], xx, yy, 0.207, 0.608, pool)
      cord(
        g,
        brass,
        [
          [xx - 0.36, yy + 0.41, 0.126],
          [xx, yy + 0.61, 0.064],
          [xx + 0.36, yy + 0.41, 0.126]
        ],
        0.012
      )
    }
    const corner=w.estates?.houses[0]
    const keeps=[...new Set([corner?.display?.k,...(corner?.pieces||[]).slice().reverse().map(v=>v.k)].filter(Boolean))]
    box(g, oak, 0.56, 1.631, 0.27, 3.42, 0.12, 0.49)
    for (let i = 0; i < 5; i++) {
      let a = group(g, -0.81 + i * 0.63, 1.7, 0.282)
      if(i%2===0&&keeps[i/2]){
        const p=loose(relic(a,keeps[i/2],true,.343))
        p.position.set(0,.221,.055)
        p.rotation.y=-.273
        cyl(a,brass,0,.04,.022,.219,.056)
      }
      else if (i % 2 === 0) clayPot(a, 0, 0, 0, i === 2 ? red : trim, 0.624, i ? null : 0xffc833)
      else for (let l = 0; l < 3; l++) box(a, [cream, red, hi][l], l * 0.12, 0.19, 0, 0.12, 0.3 + l * 0.049, 0.22)
    }
  } else {
    const rim = group(g, -0.125, 2.683, 0.191)
    const glass = new T.MeshBasicMaterial({color: color(weather ? 0x2f5680 : 0xb2e8fa)})
    pool.push(glass)
    cyl(rim, trim, 0, 0, 0, 1.243, 0.215, 1.243, 48).rotation.x = pi / 2
    cyl(rim, glass, 0, 0, 0.11, 1.106, 0.047, 1.106, 48).rotation.x = pi / 2
    ring(rim, pine, 0, 0, 0.154, 1.124, 0.07, false, 44)
    ring(rim, gold, 0, 0, 0.154, 1.218, 0.026, false, 44)
    if (weather) {
      moon(rim, gold, 0.45, 0.419, 0.163, 0.235)
      star(rim, cream, -0.27, 0.52, 0.171, 0.079)
      for (let k = 0; k < 12; k++)
        star(rim, cream, Math.sin(k * 2.46) * 0.86, Math.cos(k * 1.28) * 0.53, 0.146, 0.026, 4)
    } else {
      for (const k of [-1, 1])
        for (const i of [-1, 0, 1])
          ball(rim, milk, k * 0.45 + i * 0.12, k * 0.4, 0.15, 0.168, 0.154 - Math.abs(i) * 0.055, 0.036)
    }
    x.things.push(...notesOnLine(rim,shelfFor(w),pool,0,-.168,.491,1.17))
    box(rim, trim, 0, 0, 0.215, 0.129, 2.25, 0.091)
    box(rim, trim, 0, 0, 0.215, 2.25, 0.129, 0.091)
    box(rim, pine, 0, -1.127, 0.24, 2.563, 0.15, 0.41)
    rod(rim, brass, [-1.938, 1.251, 0.172], [1.938, 1.251, 0.172], 0.045)
    for (const dir of [-1, 1]) {
      ball(rim, hi, 1.934 * dir, 1.25, 0.172, 0.093)
      for (let i = 0; i < 6; i++) {
        const a = group(rim, dir * (1.149 + i * 0.115), 1.232, 0.31 + 0.041 * (i % 2))
        const cl = i % 2 ? shade(s, 1.21) : s
        rod(a, cl, [0, 0, 0], [dir * (0.276 - i * 0.048), -1.416, 0.09], 0.124, 0.074, 10)
        rod(a, cl, [dir * (0.276 - i * 0.048), -1.416, 0.09], [0, -2.409, 0.026], 0.079, 0.164, 10)
        ball(a, cl, 0, -2.409, 0.026, 0.134, 0.114, 0.099)
        ring(a, gold, 0, 0, 0, 0.098, 0.022)
      }
      box(rim, hi, dir * 1.571, -0.161, 0.473, 0.583, 0.116, 0.105)
      ball(rim, brass, dir * 1.312, -0.298, 0.514, 0.067)
      const lamp = group(g, dir * 2.932, 2.99, 0.2)
      rod(lamp, trim, [0, 0.32, 0], [0, 0.45, 0.46], 0.04)
      rod(lamp, brass, [0, 0.42, 0.46], [0, 0.11, 0.46], 0.019)
      cyl(lamp, trim, 0, 0.112, 0.46, 0.109, 0.21, 0.31)
      ball(lamp, hi, 0, -0.077, 0.46, 0.169, 0.211, 0.168)
      light(lamp, 0xffbf50, 0, -0.1, 0.48, 1.25, 0.34)
    }
    // Sailcloth garlands.
    for (let a of [-1, 1]) {
      const f = t => [a * (0.189 + 3.671 * t), 4.266 - 0.422 * Math.sin(t * pi), 0.516]
      cord(
        g,
        oak,
        Array.from({length: 13}, (_, i) => f(i / 12)),
        0.022
      )
      for (let i = 0; i < 8; i++) {
        const [x, y, z] = f((i + 0.49) / 8)
        const flag = flat(
          g,
          [c, hi, milk, s][(i + (a === 1 ? 2 : 0)) % 4],
          [
            [-0.14, 0],
            [0.14, 0],
            [0, -0.261]
          ],
          0.02,
          0.005
        )
        flag.position.set(x, y, z)
      }
    }
  }
  merge(g)
}
export function cabin(x, w) {
  const {scene} = x,
    h = w.tide.house
  x.tones = tones[h.palette]
  const [, trim, hi, c, s] = x.tones
  const floor = group(scene)
  for (const [y, d, ink] of [
    [-0.56, 0.092, oak],
    [-0.457, 0.144, hi],
    [-0.25, 0.33, trim],
    [-0.079, 0.1, brass]
  ]) {
    pad(floor, ink, 0, y, 0, 8.295 + Math.sin(y * 12) * 0.08, d, 6.347 + Math.sin(y * 12) * 0.08, 0.338)
  }
  for (let j = 0; j < 15; j++) {
    const z = (j - 7) * 0.398
    box(floor, [0xf3bc81, 0xf7c484, 0xf4c193, 0xe9a96e][j % 4], 0, -0.042, z, 7.97, 0.105, 0.392)
    for (const a of [-1, 1]) {
      const p = a * (1.68 + (j % 4) * 0.64)
      box(floor, wood, p, 0.014, z, 0.008, 0.009, 0.379)
      ball(floor, oak, p - 0.1, 0.014, z, 0.016, 0.01, 0.016)
    }
  }
  blanket(floor, x.tones)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const [a, b] = cell(i, j)
      const mat = new T.MeshBasicMaterial({
        color: color(cream),
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      })
      x.pool.push(mat)
      const tile = pad(scene, mat, a, 0.15, b, 1.731, 0.014, 1.68, 0.163)
      tile.visible = false
      tile.castShadow = tile.receiveShadow = false
      tile.userData.cell = [i, j]
      x.tiles.push(tile)
    }
  merge(floor)
  walls(x, w, true)
  walls(x, w, false)
  for (const [key, pos] of Object.entries(h.spots)) {
    const [a, b] = cell(pos.x, pos.z),
      r = group(scene, a, 0.141, b, (pos.r * pi) / 2)
    r.userData.furniture = key
    x.things.push(r)
    ao(r, 0, 0.001, 0, 0.976, 0.71, 0.4)
    switch (key) {
      case 'seat': {
        for (let i of [-1, 1]) for (let j of [-1, 1]) cyl(r, oak, 0.56 * i, 0.139, j * 0.397, 0.071, 0.27, 0.052)
        pad(r, shade(s, 0.69), 0, 0.335, 0, 1.602, 0.319, 1.18, 0.318)
        const b = ball(r, s, 0, 0.846, -0.422, 0.749, 0.7, 0.274, 20)
        b.rotation.x = -0.11
        for (let i of [-1, 1]) {
          ball(r, s, 0.428 * i, 0.92, -0.411, 0.362, 0.433, 0.267, 20)
          ball(r, shade(s, 1.15), 0.721 * i, 0.632, 0.044, 0.167, 0.298, 0.58, 16)
        }
        ball(r, shade(s, 1.36), 0, 0.526, 0.088, 0.678, 0.179, 0.571, 18)
        ball(r, milk, 0.279, 0.899, -0.073, 0.295, 0.276, 0.143, 14).rotation.z = -0.364
        star(r, hi, 0.28, 0.934, 0.075, 0.17)
        ball(r, trim, -0.259, 0.81, -0.04, 0.31, 0.214, 0.132, 16).rotation.z = 0.23
        break
      }
      case 'table':
        cyl(r, trim, 0, 0.083, 0, 0.38, 0.129, 0.471, 24)
        cyl(r, oak, 0, 0.324, 0, 0.116, 0.456, 0.168, 16)
        cyl(r, oak, 0, 0.568, 0, 0.732, 0.124, 0.7, 27)
        cyl(r, pine, 0, 0.646, 0, 0.755, 0.053, 0.755, 30)
        ring(r, hi, 0, 0.676, 0, 0.697, 0.013, true, 28)
        for (let i of [-1, 1]) {
          cyl(r, milk, 0.394 * i, 0.7, -0.076, 0.186, 0.044, 0.144, 20)
          cyl(r, i === 1 ? c : s, 0.394 * i, 0.819, -0.076, 0.124, 0.203, 0.1, 18)
          ring(r, gold, 0.394 * i, 0.924, -0.076, 0.126, 0.016, true)
          cyl(r, oak, 0.394 * i, 0.916, -0.076, 0.117, 0.009, 0.117)
          ring(r, i === 1 ? c : s, 0.541 * i, 0.815, -0.076, 0.069, 0.023)
        }
        cyl(r, cream, 0, 0.712, 0.293, 0.25, 0.061, 0.208, 20)
        for (let j = 0; j < 3; j++) ball(r, j ? peach : brass, (j - 1) * 0.103, 0.831, 0.315, 0.122, 0.096, 0.136)
        break
      case 'pot':
        cyl(r, trim, 0, 0.24, 0, 0.328, 0.45, 0.41, 15)
        ring(r, brass, 0, 0.496, 0, 0.41, 0.046, true)
        clayPot(r, 0, 0.47, 0, milk, 1.71, plants[h.vase?.key])
        star(r, brass, 0, 0.843, 0.396, 0.142, 4)
        break
      case 'radio': {
        pad(r, oak, 0, 0.34, 0, 1.131, 0.576, 0.883, 0.121)
        pad(r, trim, 0, 0.687, 0, 1.185, 0.134, 0.915, 0.132)
        for (let i of [-1, 1]) ball(r, brass, i * 0.424, 0.35, 0.454, 0.056)
        for (let i = -2; i <= 2; i++) box(r, shadow, 0.092 * i, 0.366, 0.446, 0.041, 0.236, 0.022)
        cyl(r, dark, -0.07, 0.782, 0.09, 0.337, 0.041, 0.337, 32)
        cyl(r, red, -0.07, 0.809, 0.09, 0.129, 0.023, 0.129, 22)
        cord(
          r,
          brass,
          [
            [0.35, 0.81, -0.275],
            [0.5, 1.104, -0.31],
            [0.27, 1.49, -0.24],
            [0.112, 1.36, -0.194]
          ],
          0.079
        )
        const g = group(r, 0.196, 1.375, -0.155, -0.51)
        g.rotation.x = 1.134
        cyl(g, gold, 0, 0.224, 0, 0.35, 0.457, 0.067, 15)
        cyl(g, brass, 0, 0.463, 0, 0.329, 0.009, 0.329, 15)
        ring(g, milk, 0, 0.478, 0, 0.354, 0.036, true)
        cyl(g, oak, 0, 0.486, 0, 0.142, 0.012, 0.142)
        break
      }
      case 'shelf': {
        box(r, trim, 0, 1.017, -0.313, 1.48, 2.003, 0.084)
        for (const i of [-1, 1]) box(r, oak, 0.699 * i, 1.024, 0, 0.093, 2.016, 0.714)
        for (let i = 0; i <= 3; i++) box(r, pine, 0, 0.118 + i * 0.631, 0, 1.542, 0.108, 0.76)
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 8; j++) {
            const a = w.people[0].books[(i * 8 + j) % 8],
              idx = (j + i * 5 + (a?.title.length || 3)) % 5
            const ink = [trim, red, milk, hi, c][idx],
              y = 0.181 + i * 0.631
            box(r, ink, -0.534 + j * 0.153, y + 0.212, 0.09, 0.142, 0.365 + 0.026 * idx, 0.443)
            box(r, brass, -0.534 + j * 0.153, y + 0.172, 0.315, 0.117, 0.025, 0.026)
          }
        clayPot(r, 0.381, 2.074, 0, c, 0.876)
        moon(r, gold, -0.287, 2.334, 0, 0.263)
        break
      }
      case 'lamp':
        cyl(r, trim, 0, 0.103, 0, 0.267, 0.171, 0.36)
        cyl(r, brass, 0, 1.046, 0, 0.041, 1.953)
        ball(r, oak, 0, 1.77, 0, 0.116)
        cyl(r, hi, 0, 2.088, 0, 0.264, 0.525, 0.533, 12)
        ring(r, brass, 0, 1.826, 0, 0.533, 0.046, true, 12)
        ring(r, brass, 0, 2.356, 0, 0.27, 0.027, true, 12)
        for (let i = 0; i < 12; i++) {
          const b = group(r, 0, 0, 0, (i * pi) / 6)
          star(b, cream, 0, 2.08, 0.414, 0.078, 4).rotation.x = 0.476
        }
        moon(r, gold, 0, 2.554, 0, 0.213)
        light(r, 0xffbb4b, 0, 1.823, 0.02, 2.1, 0.4)
        break
      case 'print': {
        for (let dir of [-1, 1]) bar(r, oak, [dir * 0.629, 0.035, 0.144], [dir * 0.297, 1.924, -0.121], 0.089)
        bar(r, oak, [0, 0.02, -0.574], [0, 1.691, -0.125], 0.083)
        box(r, pine, 0, 0.651, 0.148, 1.45, 0.129, 0.262)
        const b = group(r, 0, 1.343, 0.023)
        b.rotation.x = -0.134
        box(b, trim, 0, 0, 0, 1.381, 1.403, 0.099)
        box(b, cream, 0, 0, 0.073, 1.24, 1.266, 0.052)
        emblem(b, h.art, 0, 0, 0.106, 1.231, x.pool)
        ball(b, brass, 0, 0.692, 0.103, 0.052)
        break
      }
    }
    merge(r)
  }
}
