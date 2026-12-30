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
  cord,
  merge,
  ao,
  star,
  moon,
  light,
  wood,
  brass,
  gold,
  cream,
  sea,
  red,
  navy
} from './form.js'
import {pad, blossom, plants, clayPot, emblem} from './cabin.js'

const coral = 0xea6640,
  peach = 0xffad82,
  blue = 0x56bbd0,
  jade = 0x1f7065,
  iris = 0x8887d5

function satin(x, col, emissive = 0.34) {
  const m = new T.MeshLambertMaterial({color: color(col), emissive: color(col).multiplyScalar(emissive)})
  x.pool.push(m)
  return m
}
function glass(x, col, alpha) {
  const m = new T.MeshLambertMaterial({
    color: color(col),
    transparent: true,
    opacity: alpha,
    depthWrite: false,
    side: T.DoubleSide
  })
  x.pool.push(m)
  return m
}
function grass(g, c, x, y, z, a = 0, k = 1) {
  const s = group(g, x, y, z, a)
  s.scale.setScalar(k)
  for (let i = 0; i < 5; i++) {
    const root = group(s, 0, 0, 0, i * 2.4)
    const b = ball(root, i % 2 ? c : shade(c, 0.79), i * 0.053, 0.18, 0, 0.079, 0.34 - i * 0.023, 0.106, 7)
    b.rotation.z = -0.174 - i * 0.258
  }
}
function dais(p, rad, top, wall, c) {
  cyl(p, c, 0, -0.612, 0, rad * 0.976, 0.574, rad * 0.867, 64)
  cyl(p, wall, 0, -0.311, 0, rad, 0.273, rad * 0.981, 64)
  cyl(p, top, 0, -0.097, 0, rad * 0.98, 0.196, rad, 64)
  ring(p, cream, 0, -0.468, 0, rad * 0.964, 0.044, true, 56)
  ring(p, brass, 0, -0.754, 0, rad * 0.908, 0.065, true, 60)
}
export function glasshouse(x, w) {
  const {scene} = x,
    r = dice(513)
  const frame = group(scene),
    inside = group(scene),
    glazing = group(scene),
    curtain = glass(x, 0x98f2ee, 0.19)
  x.walls.push({g: glazing, back: true})
  dais(frame, 4.58, 0x87ae45, jade, 0x743e31)
  cyl(frame, 0xb3733f, 0, 0.012, 0, 3.24, 0.065, 3.29, 32)
  for (let k = -8; k <= 8; k++) {
    const z = k * 0.376,
      l = 2 * Math.sqrt(3.2 * 3.2 - z * z)
    box(frame, k % 2 ? 0xe8aa72 : 0xe0a46d, 0, 0.039, z, l, 0.081, 0.364)
  }
  ring(frame, 0xd79c57, 0, 0.069, 0, 3.169, 0.09, true, 44)
  for (let j = 0; j < 15; j++) {
    const r = 3.943,
      a = ((j - 7) * pi) / 12,
      b = group(glazing, 0, 0, 0, a)
    const dx = Math.sin(a) * r,
      dz = -Math.cos(a) * r
    rod(b, jade, [0, 0, -r], [0, 2.856, -r], 0.061)
    box(b, sea, 0, 0.287, -r, 0.196, 0.57, 0.226)
    ball(b, brass, 0, 2.863, -r, 0.107)
    const list = Array.from({length: 13}, (_, m) => [
      0,
      2.8 + 1.105 * Math.sin((pi * m) / 24),
      -3.943 * Math.cos((pi * m) / 24)
    ])
    cord(b, jade, list, 0.049)
    if (j !== 14) {
      const p = group(b, 0, 0, 0, -pi / 24)
      const pane = box(p, curtain, 0, 1.776, -3.884, 1.03, 2.122, 0.036)
      pane.castShadow = false
      for (const y of [0.35, 0.866, 2.793]) box(p, jade, 0, y, -3.9, 1.078, 0.105, 0.105)
      box(p, 0x3c9180, 0, 0.511, -3.9, 1.045, 0.632, 0.114)
      if (j % 2) box(p, gold, 0, 0.542, -3.814, 0.168, 0.172, 0.034).rotation.z = pi / 4
    }
    if (j % 2 === 1) {
      const h = 1.78 + r * 0.126 * Math.sin(j * 2.5)
      const hang = group(glazing, dx * 0.821, h, dz * 0.821)
      clayPot(hang, 0, 0, 0, j % 3 ? 0xc1603b : 0x78bcb0, 1.043, j % 4 === 1 ? peach : null)
      for (let dir of [-1, 1]) rod(hang, wood, [dir * 0.216, 0.25, 0.02], [0, 3.452 - h, 0], 0.012)
      for (let l = 0; l < 6; l++)
        ball(hang, 0x488e4b, 0.21 * Math.sin(l), 0.245 - 0.094 * l, 0.27, 0.088, 0.083, 0.072, 8)
    }
  }
  for (let n = 0; n < 110; n++) {
    const a = r() * tau,
      rr = 3.32 + r() * 0.991,
      xx = Math.sin(a) * rr,
      zz = Math.cos(a) * rr
    if (zz > 1.41 && Math.abs(xx) < 2.18) continue
    if (n % 4 === 0) blossom(frame, [gold, coral, peach, cream, iris][n % 5], xx, 0.04, zz, 0.61 + r() * 0.613)
    else grass(frame, n % 2 ? 0x4c9649 : 0x98b942, xx, 0, zz, r() * 7, 0.64 + r() * 0.91)
  }
  for (let i = -2; i <= 2; i++) {
    const h = group(inside, i * 1.084, 0.047, -2.45 + 0.196 * i * i, -0.375 * i)
    box(h, jade, 0, 0.474, 0, 1.152, 0.839, 0.682)
    box(h, 0xe5a45d, 0, 0.947, 0, 1.21, 0.119, 0.832)
    for (let k = 0; k < 2; k++)
      clayPot(h, (k - 0.5) * 0.522, 1.006, 0, k ? cream : 0xdc8156, 1.072, i % 2 === 0 ? [peach, cream][k] : null)
    for (let k = 0; k < 4; k++) box(h, 0x55926e, -0.36 + k * 0.246, 0.474, 0.361, 0.195, 0.645, 0.053)
  }
  for (let y of [0, 0.519]) {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) box(inside, wood, i * 2.41, y + 0.266, j * 0.433 + 0.578, 0.17, 0.52, 0.2)
    pad(inside, y ? 0x9a5433 : 0xc87547, 0, y + 0.52, 0.578, 5.632, 0.112, 1.301, 0.132)
  }
  pad(inside, 0xf6be7e, 0, 1.139, 0.578, 5.711, 0.155, 1.331, 0.138)
  for (let i = 0; i < 3; i++) {
    const plot = w.tide.garden[i],
      pot = group(scene, (i - 1) * 1.833, 1.22, 0.622)
    x.things.push(pot)
    pot.userData.action = 'port:garden:' + i
    const id = [0xe17046, 0x138578, 0x406c9a][i]
    ao(pot, 0, 0.006, 0, 0.759, 0.498, 0.51)
    cyl(pot, id, 0, 0.401, 0, 0.553, 0.756, 0.39, 24)
    ring(pot, id, 0, 0.748, 0, 0.558, 0.064, true, 30)
    ring(pot, cream, 0, 0.616, 0, 0.516, 0.018, true, 24)
    cyl(pot, plot?.water ? 0x442938 : 0x925232, 0, 0.765, 0, 0.524, 0.053, 0.508, 24)
    for (let k = 0; k < 22; k++) {
      const a = r() * tau,
        b = r() * 0.46
      stone(pot, plot?.water ? 0x6b3834 : 0xbe835a, Math.sin(a) * b, 0.796, Math.cos(a) * b, 0.045, 0.032, 0.043)
    }
    for (let j = 0; j <= i; j++) {
      const h = group(pot, 0, 0, 0, (j - i / 2) * 0.449)
      star(h, cream, 0, 0.4, 0.497, 0.086, 4)
    }
    if (plot) {
      grass(pot, 0x559546, 0, 0.805, 0, 2.61, plot.bloom ? 1.483 : plot.water ? 0.95 : 0.545)
      if (plot.bloom) {
        const flower = plants[plot.key]
        for (let j = 0; j < 5; j++) {
          const p = blossom(
            pot,
            j === 3 ? shade(flower, 1.45) : flower,
            (j - 2) * 0.083,
            0.863,
            j % 2 ? 0.18 : -0.127,
            j === 2 ? 2.21 : j % 2 ? 1.452 : 1.854
          )
          p.rotation.z = -(j - 2) * 0.209
        }
        for (let k = 0; k < 4; k++) {
          const j = group(pot, 0, 0, 0, k * pi * 0.5)
          ball(j, 0xe7b124, 0.12, 1.57, 0, 0.064)
        }
      } else if (plot.water) {
        for (let i = 0; i < 4; i++) {
          const g = group(pot, 0, 0, 0, i * 2.34)
          ball(g, 0xadebff, 0.214, 1.106, 0.012, 0.045)
        }
      }
    }
    x.hot.push({x: pot.position.x, y: 2.05, z: 0.622, obj: pot})
    merge(pot)
  }
  const can = group(frame, -2.623, 0.1, 1.519, -0.41)
  cyl(can, blue, 0, 0.371, 0, 0.32, 0.631, 0.443, 24)
  rod(can, blue, [0.342, 0.276, 0], [0.826, 0.799, 0], 0.136, 0.067)
  ring(can, sea, -0.381, 0.51, 0, 0.256, 0.056)
  ring(can, brass, 0, 0.676, 0, 0.327, 0.035, true)
  for (const g of [frame, inside, glazing]) merge(g)
}
function blimp(p, x, y, z, k, c) {
  const g = group(p, x, y, z)
  g.scale.setScalar(k)
  ball(g, c, 0, 0, 0, 0.64, 0.837, 0.64, 24)
  for (let i = 0; i < 10; i++) {
    const h = group(g, 0, 0, 0, (i * pi) / 5)
    ball(h, i % 2 ? cream : c, 0.306, 0, 0, 0.396, 0.796, 0.216, 12)
    rod(h, brass, [0.399, -0.577, 0], [0.191, -1.131, 0], 0.014)
  }
  cyl(g, wood, 0, -1.139, 0, 0.242, 0.271, 0.172)
  ring(g, gold, 0, -1.068, 0, 0.234, 0.018, true)
  return merge(g)
}
function cloud(p, x, y, z, c, k = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(k)
  for (let j = -2; j <= 2; j++)
    ball(
      g,
      c,
      j * 0.741,
      -Math.abs(j) * 0.164,
      0.28 * Math.cos(j * 1.5),
      1.08,
      0.983 - 0.25 * Math.abs(j),
      1.32,
      13
    )
  return g
}
function crown(p, x, y, z, s, tones, r) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, 0x804355, 0, 1.14, 0, 0.109, 2.28, 0.298, 10)
  for (let j = 0; j < 6; j++) {
    const b = group(g, 0, 0.998, 0, 2.397 * j)
    rod(b, 0x8f4b45, [0, 0.16, 0], [0.651, 1.028, 0], 0.174, 0.067)
    ball(b, tones[(j + 1) % tones.length], 0.521, 1.344 + 0.248 * Math.cos(j), 0, 0.94, 0.95, 0.863, 13)
    for (let k = 0; k < 4; k++)
      ball(b, tones[j % tones.length], 1.146, 1.204 + r() * 0.517, (r() - 0.5) * 0.863, 0.359, 0.32, 0.316, 9)
    for (let k = 0; k < 6; k++)
      ball(
        b,
        tones[(j + 2) % tones.length],
        1.325,
        1.087 + r() * 0.879,
        (r() - 0.5) * 0.613,
        0.095,
        0.093,
        0.124,
        7
      )
  }
  ball(g, tones[0], 0, 3.095, 0, 0.887, 0.76, 0.839, 14)
  ao(g, 0, 0.032, 0, 2.1, 1.647, 0.57)
}
function beacon(x, a, ix, fn) {
  const g = group(x.scene, ...a)
  fn(g)
  const taken = x.w.tide.trips.some(t => t.site === x.key && t.index === ix && t.day === x.w.day)
  g.userData.action = 'port:find:' + x.key + '.' + ix
  g.userData.site = ix
  x.things.push(g)
  const sparkle = loose(group(g, 0, [1.948, 1.712, 1.964][ix], 0))
  if (!taken) {
    star(sparkle, satin(x, 0xffdd7c, 0.89), 0, 0, 0, 0.165, 4)
    light(sparkle, 0xffda63, 0, 0, 0.055, 0.883, 0.384)
    for (let k = 0; k < 3; k++)
      star(sparkle, cream, 0.329 * Math.sin(k * 2.43), 0.182 * Math.cos(k * 2.43), 0, 0.052, 4)
    ring(g, 0xffde75, 0, 0.063, 0, 0.695, 0.021, true, 32)
    x.motion.push((t, theta) => {
      sparkle.position.y = [1.948, 1.712, 1.964][ix] + Math.sin(t * 2 + ix) * 0.105
      sparkle.rotation.y = theta
      sparkle.rotation.z = 0.2 * Math.sin(t * 1.9)
    })
  } else star(sparkle, 0xffdeb0, 0, -0.1, 0, 0.061, 4)
  x.hot.push({x: a[0], y: a[1] + 1, z: a[2], obj: g})
  ao(g, 0, 0.016, 0, 0.935, 0.866, 0.54)
  merge(g)
}
function spinning(x, p, reverse = false) {
  const orb = loose(group(p, 0, 1.032, 0))
  const h = group(orb, 0, 0, 0, 1.34)
  ring(orb, gold, 0, 0, 0, 0.566, 0.029, true, 42)
  ring(h, brass, 0, 0, 0, 0.643, 0.056, false, 42)
  ring(orb, cream, 0, 0, 0, 0.48, 0.019, false, 42)
  ball(orb, satin(x, 0x62cfee, 0.39), 0, 0, 0, 0.291, 0.291, 0.291, 20)
  star(orb, cream, 0.556, 0, 0, 0.08)
  merge(orb)
  x.motion.push(t => {
    orb.rotation.y = 0.52 * t * (reverse ? -1 : 1)
    orb.rotation.z = Math.sin(t) * 0.317
  })
  cyl(p, iris, 0, 0.116, 0, 0.545, 0.178, 0.624)
  cyl(p, navy, 0, 0.32, 0, 0.296, 0.238, 0.419)
  ring(p, gold, 0, 0.213, 0, 0.484, 0.044, true)
}

export function voyage(x, w) {
  const {scene} = x,
    night = x.key === 'starlit',
    r = dice(night ? 8273 : 25432)
  const s = group(scene),
    vista = group(scene),
    sod = night ? 0x4978a4 : 0x91bc56,
    wall = night ? 0x644b87 : 0x8e533e
  const brassLight = satin(x, night ? 0xffce70 : 0xffed95, 0.52)
  const petals = night ? [0x8c81d6, 0xc79fd3, 0xebbfed, 0x646ec0] : [0xffb479, 0xe86346, 0xffd691, 0xff9962]
  dais(s, 5.24, sod, wall, night ? 0x344574 : 0xb87a47)
  for (let j = 0; j < 49; j++) {
    const k = group(s, 0, 0, 0, (j * tau) / 49),
      size = 0.476 + r() * 0.26
    stone(
      k,
      wall,
      5.003,
      -0.641,
      0,
      size,
      (r() * 1.18 + 0.543) * (j === 12 || j === 13 || j === 11 ? 0.356 : 1),
      size * 1.23
    )
    ball(k, j % 2 ? sod : shade(sod, 0.836), 4.988, -0.149, 0, size, 0.196 + size * 0.246, size * 0.92, 9)
    if (j % 3 === 0) cyl(k, night ? 0x746392 : 0x9b5e41, 4.682, -1.328, 0, 0.556, 1.33, 0.048, 6)
    if (Math.abs(Math.cos((j * tau) / 49)) > 0.286 || Math.sin((j * tau) / 49) > 0)
      grass(k, night ? 0x599da6 : 0x3a8d58, 4.684, 0.083, 0, 2.3, 1.265)
  }
  for (let i = 0; i < 207; i++) {
    const a = r() * tau,
      len = 3.2 + r() * 1.707,
      xx = Math.sin(a) * len,
      zz = Math.cos(a) * len
    if (zz > 2.25 && Math.abs(xx) < 1.55) continue
    if (i % 4 === 0)
      blossom(
        s,
        [peach, night ? 0x85e8f0 : cream, gold, coral][(i / 4) % 4],
        xx,
        0.044,
        zz,
        0.7 + r() * 0.62,
        night ? 0x256588 : 0x567b42
      )
    else grass(s, night ? 0x398a9c : 0x669a3c, xx, 0.047, zz, r() * 7, 0.52 + r() * 0.78)
  }
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15,
      l = 2.833 + 0.239 * Math.cos(i * 4.1),
      b = group(s, 0, 0, 0, a)
    stone(b, night ? 0x9ea4ce : 0xf7cd85, 0.01, 0.018, l, 0.463, 0.092, 0.454)
  }
  for (let i = 0; i < 7; i++) {
    const g = group(s, 0, 0, 0, i * 2.399)
    stone(g, night ? 0x989fc3 : 0xffda97, 0, 0.035, 1.67, 0.381, 0.056, 0.33)
  }
  // The landing stage, attached to the actual island.
  for (let j = 0; j < 8; j++) box(s, j % 2 ? 0xda8552 : 0xf7b372, 0, 0.16, 4.168 + j * 0.284, 2.007, 0.321, 0.286)
  for (const dir of [-1, 1])
    for (const i of [0, 7]) {
      const zz = 4.168 + i * 0.284
      cyl(s, wood, dir * 1.005, 0.031, zz, 0.116, 1.318)
      cyl(s, brass, dir * 1.005, 0.689, zz, 0.136, 0.068)
      if (i === 7) ball(s, brassLight, dir * 1.005, 0.826, zz, 0.125)
    }
  for (let j = 0; j < 22; j++) {
    const angle = r() * tau,
      radius = 10.542 + 18 * r(),
      cx = Math.cos(angle) * radius,
      cz = Math.sin(angle) * radius
    cloud(vista, cx, -3.17 - r() * 1.15, cz, night ? 0x7267ad : 0xffedd7, 0.813 + r() * 1.46)
    if (j % 3 === 0) {
      cyl(vista, wall, cx, -1.97, cz, 1.756, 3.281, 0.184)
      ball(vista, sod, cx, -0.31, cz, 1.956, 0.543, 1.811)
      crown(vista, cx, -0.22, cz, 0.76, petals, r)
    }
  }
  for (let i = 0; i < 3; i++) {
    const b = blimp(
      scene,
      (i - 1) * 9.085,
      1.343,
      -7.21 + Math.sin(i) * 3.128,
      0.61 + 0.132 * i,
      night ? iris : [coral, gold, sea][i]
    )
    x.motion.push(t => {
      b.position.y = 2.98 + 0.59 * Math.sin(t * 0.256 + i * 2.15)
      b.rotation.z = 0.115 * Math.cos(t * 0.66 + i)
    })
  }
  crown(s, -3.71, 0.071, -1.57, 1.225, petals, r)
  crown(s, 3.347, 0.056, -2.837, 0.957, petals, r)
  if (night) {
    const observatory = group(s, -0.44, 0.046, -3.286)
    for (let i = 0; i < 3; i++)
      cyl(
        observatory,
        [navy, iris, gold][i],
        0,
        0.209 + i * 0.211,
        0,
        1.762 - i * 0.179,
        0.351,
        1.84 - i * 0.179,
        30
      )
    const halo = group(observatory, 0, 2.295, 0)
    ring(halo, gold, 0, 0, 0, 1.883, 0.081, false, 56)
    ring(halo, iris, 0, 0, 0, 2.002, 0.041, false, 56)
    const giant = satin(x, 0xffce67, 0.19)
    moon(halo, giant, 0, -0.073, 0, 1.237, -0.217)
    star(halo, cream, 0.176, 0.291, 0, 0.374, 4)
    light(halo, 0xff9e58, 0, 0, 0.436, 3.44, 0.17)
    for (let n = 0; n < 14; n++) {
      const g = group(halo)
      g.rotation.z = (pi * n) / 7
      star(g, n % 2 ? cream : gold, 0, 1.939, 0.075, n % 2 ? 0.108 : 0.143, 4)
    }
    for (let n = 0; n < 5; n++) {
      const a = group(scene, 0, 0, 0, n * 2.78),
        xx = -2.57 + r() * 5,
        zz = -2.2 + r() * 4.4
      star(a, brassLight, xx, 0, zz, 0.066 + r() * 0.051, 4)
      light(a, 0x73cfee, xx, 0, zz, 0.683, 0.51)
      x.motion.push(t => {
        a.position.y = 1.788 + 0.69 * Math.sin(t * 0.674 + n)
        a.rotation.y = t * 0.084 + 2.78 * n
      })
    }
    beacon(x, [-2.14, 0.131, 0.393], 0, b => spinning(x, b))
    beacon(x, [0.177, 0.123, 1.739], 1, b => {
      stone(b, iris, 0, 0.246, 0, 0.638, 0.392, 0.54)
      for (let i = 0; i < 5; i++) {
        const a = group(b, 0, 0, 0, i * 1.91)
        cyl(a, i % 2 ? brassLight : 0x4fbfe9, 0.289, 0.639, 0.037, 0.132, 0.766, 0.225, 5).rotation.z = -0.326
        cyl(a, i % 2 ? cream : 0x74d4f9, 0.417, 1.143, 0.037, 0.001, 0.332, 0.14, 5).rotation.z = -0.326
      }
      light(b, 0xff9788, 0, 0.826, 0, 1.564, 0.31)
    })
    beacon(x, [2.132, 0.109, -0.648], 2, b => {
      blossom(b, brassLight, 0, 0.011, 0, 1.908, 0x49cdc5)
      for (const dir of [-1, 1]) {
        const wing = loose(group(b, 0, 1.37, 0.01))
        ball(wing, 0x53bbf8, 0.26 * dir, 0.188, 0, 0.309, 0.206, 0.076, 16).rotation.z = dir * 0.653
        ball(wing, 0x5182f8, 0.211 * dir, -0.11, 0, 0.204, 0.162, 0.055, 12)
        ball(wing, 0xebfff9, 0.391 * dir, 0.273, 0.069, 0.081, 0.068, 0.04)
        merge(wing)
        x.motion.push(t => {
          wing.rotation.y = dir * (0.503 + Math.sin(t * 6.75) * 0.492)
          wing.position.y = 1.479 + 0.129 * Math.cos(t * 1.57)
        })
      }
    })
  } else {
    const top = group(s, 0.123, 0.061, -3.379)
    const tree = group(top)
    tree.scale.setScalar(0.899)
    cyl(tree, wood, 0, 1.584, 0, 0.596, 3.167, 0.921, 13)
    for (let i = 0; i < 8; i++) {
      const b = group(tree, 0, 0, 0, (i * pi) / 4)
      rod(b, wood, [0, 2.41, 0], [1.599, 3.611 + 0.166 * (i % 2), 0], 0.334, 0.088)
      rod(b, wood, [0, 0.889, 0], [1.481, 0.015, 0], 0.629, 0.133)
      for (let j = 0; j < 3; j++)
        ball(b, petals[(i + j) % 4], 0.66 + 0.471 * j, 4.264 - j * 0.326, 0.023, 0.932, 0.96, 0.893, 16)
      const yy = 1.949 + 0.464 * Math.cos(i * 2.21)
      rod(b, brass, [1.898, 3.506, 0], [1.898, yy, 0], 0.024)
      const bell = loose(group(b, 1.908, yy, 0))
      cyl(bell, gold, 0, -0.14, 0, 0.096, 0.332, 0.202, 14)
      ring(bell, brass, 0, -0.306, 0, 0.219, 0.025, true)
      ball(bell, coral, 0, -0.384, 0, 0.077)
      box(bell, i % 2 ? cream : sea, 0, -0.554, 0, 0.132, 0.304, 0.027)
      merge(bell)
      x.motion.push(t => {
        bell.rotation.x = 0.279 * Math.sin(t * 2.1 + i)
      })
    }
    ball(tree, peach, 0, 4.786, 0, 1.068, 1.108, 1.267, 18)
    beacon(x, [-2.291, 0.093, 0.312], 0, b => {
      const whale = loose(group(b))
      ball(whale, 0x2c87a2, 0, 0.763, 0, 0.649, 0.467, 0.56, 23)
      ball(whale, cream, 0, 0.609, 0.047, 0.611, 0.361, 0.521, 16)
      for (const a of [-1, 1]) {
        ball(whale, navy, a * 0.289, 0.785, 0.511, 0.06)
        ball(whale, 0x2c87a2, a * 0.603, 0.658, 0.076, 0.249, 0.141, 0.206).rotation.z = -a * 0.39
        ball(whale, skyBlue(), a * 0.13, 1.35, 0.019, 0.179, 0.084, 0.113).rotation.z = -a * 0.239
      }
      ring(whale, jade, 0, 1.192, 0, 0.126, 0.027, true)
      merge(whale)
      x.motion.push(t => {
        whale.position.y = 0.052 + Math.sin(t * 2) * 0.139
        whale.rotation.z = 0.094 * Math.sin(t * 1.33)
      })
    })
    beacon(x, [0.118, 0.057, 0.688], 1, b => {
      for (const i of [-1, 1]) rod(b, jade, [i * 0.49, 0, 0], [i * 0.437, 1.317, 0], 0.053)
      rod(b, wood, [-0.711, 1.286, 0], [0.711, 1.286, 0], 0.09)
      rod(b, brass, [0, 1.283, 0], [0, 0.963, 0], 0.037)
      cyl(b, brass, 0, 0.788, 0, 0.237, 0.51, 0.408, 20)
      ring(b, gold, 0, 0.522, 0, 0.412, 0.057, true)
      ball(b, red, 0, 0.416, 0, 0.14)
      star(b, cream, 0, 0.753, 0.357, 0.102, 4)
    })
    beacon(x, [2.341, 0.054, 1.083], 2, b => {
      const snail = group(b, 0, 0.444, 0, 0.022)
      for (let i = 0; i < 14; i++) {
        const sect = group(snail)
        sect.rotation.z = i * pi * 0.188
        const v = i / 14
        ball(sect, i % 2 ? 0x73e0e0 : 0x3cb9c4, 0, 0.476 * v, 0.16, 0.093 + 0.069 * v, 0.09 + 0.119 * v, 0.129)
      }
      ball(b, cream, 0, 0.17, 0, 0.631, 0.231, 0.508, 16)
      for (const dir of [-1, 1]) blossom(b, coral, 0.404 * dir, 0, -0.16, 1.383)
    })
  }
  for (let i = 0; i < 7; i++) {
    const dir = i % 2 ? 1 : -1
    stone(s, wall, dir * (3.668 + 0.32 * Math.sin(i)), 0.341, i * 0.622 - 1.33, 0.542, 0.322 + r() * 0.841, 0.433)
  }
  // The most recent print that reached this island remains on its wood stand.
  const returning = w.tide.letters.findLast(l => l.to === x.key && l.returned)
  if (returning) {
    const frame = group(s, 3.126, 0.015, 2.702, -0.317)
    cyl(frame, wood, 0, 0.653, 0, 0.076, 1.328)
    box(frame, wood, 0, 1.264, 0, 1.068, 1.095, 0.151)
    box(frame, cream, 0, 1.264, 0.087, 0.96, 0.973, 0.08)
    emblem(frame, returning, 0, 1.27, 0.138, 0.903, x.pool)
  }
  merge(s)
  merge(vista, {cast: false})
}
const skyBlue = () => 0x7cd7df
