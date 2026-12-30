// Porcelain tide fish double as hinged paper lanterns on the harbour bridge.
import {
  T,
  V,
  pi,
  tau,
  dice,
  clamp,
  mix,
  smooth,
  color,
  group,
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
  lathe
} from './form.js'
import {bow} from './map.js'
import {D} from '../town/ui.js'
const eye = 0x1f243b
function lampMat(c, pool, n = 0.33) {
  const m = new T.MeshLambertMaterial({color: color(c), emissive: color(c), emissiveIntensity: n})
  pool.push(m)
  return m
}
export function swimmer(p, fish, pool, lamp = false) {
  const {body: c, fin: a, spot: b, shape} = fish
  const back = lamp ? lampMat(c, pool, 0.56) : c,
    accent = lamp ? lampMat(b, pool, 0.69) : b
  const rig = group(p),
    head = group(rig),
    tail = group(rig, -0.435, 0, 0)
  const ray = shape === 'ray',
    wing = shape === 'wing',
    puffy = shape === 'puff',
    long = shape === 'dart'
  const h = ray ? 0.221 : puffy ? 0.441 : long ? 0.254 : 0.339,
    z = ray ? 0.495 : puffy ? 0.435 : long ? 0.243 : 0.336
  ball(head, back, 0.003, 0.017, 0, 0.534, h, z, 21)
  ball(head, cream, 0.106, -h * 0.346, 0, 0.431, h * 0.731, z * 0.88, 16)
  for (let side of [-1, 1]) {
    const fin = group(head, -0.098, 0, side * z * 0.84, -side * 0.41)
    const s = ray ? 0.65 : wing ? 0.57 : 0.253,
      yy = ray ? 0.076 : 0.149
    ball(fin, a, -0.05, 0, s * 0.66 * side, 0.185, yy, s, 12).rotation.x =
      side * (ray ? 0.079 : wing ? 0.424 : 0.133)
    ball(fin, accent, 0.01, 0.04, s * 0.83 * side, 0.142, 0.084, s * 0.827, 12).rotation.x =
      side * (ray ? 0.08 : wing ? 0.368 : 0.193)
    if (wing || ray)
      ball(fin, accent, -0.29, 0.013, s * 0.43 * side, 0.136, 0.07, s * 0.727).rotation.x = side * 0.17
    const xx = 0.331,
      zz = z * 0.697 * side
    ball(head, cream, xx, h * 0.32, zz, 0.096, 0.105, 0.087, 12)
    ball(head, eye, xx + 0.023, h * 0.345, zz + side * 0.026, 0.078, 0.081, 0.076)
    ball(head, 0xfff3cf, xx + 0.054, h * 0.345 + 0.036, zz + side * 0.086, 0.022)
    ball(head, 0xff806c, 0.21, -0.052, z * 0.901 * side, 0.068, 0.031, 0.018).rotation.y = side * 0.214
    for (let j = 0; j < 3; j++) {
      const t = 0.119 - j * 0.151
      ball(head, accent, t, h * (0.849 - j * 0.025), side * z * 0.618, 0.049, 0.035, 0.044, 8)
    }
  }
  ball(head, a, 0.527, -0.012, 0, 0.048, 0.032, 0.085)
  const shapeTail = shape === 'petal' || shape === 'bead'
  for (let side of [-1, 1]) {
    const q = group(tail, 0, 0, 0)
    q.rotation.z = side * 0.161
    const length = ray ? 0.367 : long ? 0.423 : 0.254
    ball(q, a, -length, -0.127 * side, 0, length + 0.056, shapeTail ? 0.17 : 0.122, 0.082).rotation.z =
      side * 0.479
    ball(q, accent, -length, -0.152 * side, 0.012, length * 0.67, 0.067, 0.081).rotation.z = side * 0.461
    if (shapeTail) ball(q, accent, -length - 0.172, -0.236 * side, 0, 0.084)
  }
  if (puffy) {
    for (let i = 0; i < 12; i++) {
      const f = group(head, 0, 0, 0, (i * tau) / 12)
      rod(f, accent, [0.199, 0.314, 0], [0.252, 0.488, 0], 0.078, 0.01)
    }
    ring(head, brass, 0, -h - 0.093, 0, 0.085, 0.029)
  } else if (shape === 'star' || shape === 'bead') {
    const tip = [0.34, h + 0.331, 0]
    cord(head, a, [[0.12, h * 0.92, 0], [0.128, h + 0.223, 0], [0.217, h + 0.334, 0], tip], 0.022, 13)
    if (shape === 'star') star(head, accent, ...tip, 0.146, 5)
    else ball(head, accent, ...tip, 0.119)
  } else if (shape === 'horn') {
    for (let s of [-1, 1]) {
      rod(head, brass, [0.125, 0.293, s * 0.125], [0.022, 0.548, s * 0.235], 0.136, 0.07)
      rod(head, accent, [0.022, 0.548, s * 0.235], [-0.167, 0.531, s * 0.265], 0.087, 0.012)
    }
  } else if (ray) moon(head, accent, -0.09, h + 0.108, 0.047, 0.163)
  else {
    ball(head, a, -0.154, h + 0.067, 0, 0.225, 0.126, 0.048).rotation.z = -0.48
    if (shape === 'petal')
      for (let s of [-1, 1])
        ball(head, accent, -0.079, h + 0.113, s * 0.09, 0.153, 0.093, 0.053).rotation.x = 0.569 * s
  }
  merge(head, {cast: false})
  merge(tail, {cast: false})
  return {rig, head, tail, fish}
}
export function bridgeLamp(p, i, key, pool, lights) {
  const fish = D().portCatalog.fishBook[key],
    x = -2 + i * 1.75,
    y = bow(x),
    k = 1
  const a = group(p, x - 0.285, y, 9.379)
  bar(a, brass, [0, 0.975, 0], [0.284, 0.859, 0], 0.052)
  bar(a, wood, [0.004, 0.735, 0], [0.004, 1.35, 0], 0.102)
  rod(a, wood, [0, 0.746, 0], [0, 2.105, 0], 0.057, 0.042)
  rod(a, brass, [-0.062 * k, 2.02, 0.009], [0.586 * k, 2.164, 0.009], 0.044)
  ball(a, gold, 0.586 * k, 2.164, 0.016, 0.061)
  rod(a, dark, [0.457 * k, 2.14, 0.016], [0.457 * k, 1.729, 0.016], 0.014)
  ring(a, brass, 0.457 * k, 1.871, 0.016, 0.07, 0.014)
  const tier = group(a, 0.457 * k, 1.516, 0.017)
  const m = swimmer(tier, fish, pool, true)
  m.rig.rotation.y = i % 2 ? 0 : pi
  m.rig.scale.setScalar(0.711)
  const glow = light(tier, fish.spot, 0, 0, 0.012, 1.723, 0.08)
  pool.push(glow.material)
  lights.set(i, {m, glow, tier, i})
}
function pond(x, base, y) {
  const night = x.weather,
    mat = new T.ShaderMaterial({
      uniforms: {
        a: {value: 0},
        top: {value: color(night ? 0x1d4178 : 0x177e96)},
        edge: {value: color(night ? 0x3764a5 : 0x62dad2)},
        ray: {value: color(night ? 0x6bced3 : 0xc4ffef)}
      },
      vertexShader: `varying vec2 at;void main(){at=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform vec3 top, edge, ray;uniform float a;varying vec2 at;
    void main(){
      float t=a*.37,r=length(at)*.21;
      vec2 q=at*vec2(3.,5.8);
      q.x+=.43*sin(q.y*.68+t*2.)+.3*sin(t*.41+q.x*.95);
      q.y+=.73*cos(q.x*.7+t*.71)+.4*cos(t+q.y*.27);
      float lines=sin(q.x+t)+sin(q.y+.66*t)+sin(.59*q.x-.64*q.y-t);
      float foam=.36*smoothstep(2.1,2.76,lines);
      foam+=.12*pow(1.-abs(sin(q.x*.57+cos(q.y*.82-t))*sin(q.y+t)),14.);
      foam+=.3*smoothstep(.9,1.,sin(41.*r+sin(q.y*.62+t)*.5+1.8*t))*smoothstep(.72,.98,r);
      vec3 v=mix(top,edge,smoothstep(.09,1.,r));v=mix(v,ray,foam*.72);
      gl_FragColor=vec4(v,1.);
      #include <encodings_fragment>
    }`
    })
  x.pool.push(mat)
  const m = mesh(x.scene, new T.CircleGeometry(4.95, 96), mat, 0, y, 0)
  m.rotation.x = -pi / 2
  m.receiveShadow = false
  m.castShadow = false
  x.motion.push(t => (mat.uniforms.a.value = t))
  cyl(base, 0x38718b, 0, y - 0.334, 0, 4.973, 0.614, 4.91, 83)
  cyl(base, 0x27566a, 0, y - 0.794, 0, 4.92, 0.362, 4.4, 83)
  ring(base, brass, 0, y - 0.59, 0, 4.957, 0.07, true, 82)
}
function pad(p, x, z, k, fl, rng) {
  const g = group(p, x, 0.037, z, rng() * tau)
  g.scale.setScalar(k)
  cyl(g, 0x449f69, 0, 0, 0, 0.433, 0.052, 0.429, 12)
  ball(g, 0x68b970, 0.082, 0.031, 0, 0.322, 0.041, 0.354)
  if (fl) {
    for (let i = 0; i < 7; i++) {
      const b = group(g, 0, 0.048, 0, (i * tau) / 7)
      ball(b, i % 2 ? 0xf78cab : 0xffcfb3, 0.132, 0.082, 0, 0.184, 0.071, 0.098).rotation.z = 0.339
    }
    ball(g, gold, 0, 0.18, 0, 0.123)
  }
}
function shore(x) {
  const a = group(x.scene),
    rng = dice(13761)
  pond(x, a, 0.006)
  const rocks = [0x5c728e, 0x8b8986, 0x417789, 0x5d9696],
    plants = [0x46865a, 0x438776, 0x6eaa58, 0xbad55a]
  for (let i = 0; i < 49; i++) {
    const angle = (tau * i) / 49,
      sz = 0.33 + 0.308 * rng()
    const xx = Math.sin(angle) * 4.78,
      zz = Math.cos(angle) * 4.78
    if (xx < -0.342 && xx > -3.5 && zz > 2.21) continue
    const r = group(a, xx, -0.086, zz, angle)
    stone(r, rocks[i % 4], 0, 0, 0, 0.546, sz + 0.062, sz, 1).rotation.z = rng() * 0.68
    if (i % 3 !== 2) {
      for (let j = 0; j < 6; j++) {
        const h = 0.176 + rng() * (zz < 0 ? 0.828 : 0.404)
        const b = group(r, 0.061, 0.264, -0.018, j * 2.37)
        ball(b, plants[j % 4], 0.129, h * 0.48, 0, 0.115, h * 0.699, 0.114, 7).rotation.z = -0.483 + rng() * 0.3
      }
      if (i % 5 === 0) {
        const s = group(r, 0, 0.734, 0.08)
        for (let j = 0; j < 5; j++)
          ball(
            s,
            0xff9079,
            Math.sin((j * tau) / 5) * 0.17,
            Math.cos((j * tau) / 5) * 0.17,
            0,
            0.143,
            0.126,
            0.104
          )
        ball(s, cream, 0, 0, 0.048, 0.119)
      }
    }
    if (i % 3 === 1) pad(a, xx * 0.814, zz * 0.814, 0.5 + rng() * 0.6, i % 2 === 0, rng)
    if (i % 4 === 1) {
      const ll = light(x.scene, 0x8ffae2, xx, 0.144, zz, 1.35, 0.49)
      x.motion.push(t => (ll.material.opacity = 0.39 + 0.18 * Math.sin(t * 1.307 + i)))
    }
  }
  // A semicircular astronomical spillway with two small cascades.
  const gate = group(a, 0.425, 0, -4.127, 0.084)
  for (let i = -3; i <= 3; i++) {
    const h = 2.92 - 0.18 * Math.abs(i),
      b = group(gate, i * 0.735, 0, 0.21 * Math.abs(i))
    if (Math.abs(i) === 2) continue
    box(b, 0x787286, 0, h * 0.34, 0, 0.754, h * 0.674, 0.699)
    box(b, 0x9b8e91, 0, h * 0.708, 0, 0.825, 0.229, 0.832)
    box(b, 0x7aab76, 0, h * 0.737 + 0.074, 0, 0.829, 0.124, 0.84)
    if (i !== 0) {
      cyl(b, 0x185663, 0, h * 0.727 + 0.241, 0, 0.339, 0.347, 0.339, 9)
      ring(b, brass, 0, h * 0.727 + 0.43, 0, 0.326, 0.056, true, 12)
    }
  }
  const halo = group(gate, 0, 2.725, 0.177)
  ring(halo, brass, 0, 0, 0, 1.329, 0.071, false, 52)
  ring(halo, gold, 0, 0, 0, 1.077, 0.031, false, 46)
  for (let i = 0; i < 24; i++) {
    const b = group(halo)
    b.rotation.z = (tau * i) / 24
    ball(b, i % 3 === 0 ? cream : brass, 1.19, 0, 0, i % 3 === 0 ? 0.104 : 0.049)
  }
  moon(halo, gold, -0.058, 0.093, 0, 0.779, -0.434)
  star(halo, cream, 0.427, 0.308, 0, 0.228, 4)
  star(halo, cream, -0.7, 0.714, 0, 0.117, 4)
  light(x.scene, 0xffb340, 0.44, 2.79, -4.188, 4.72, 0.376)
  for (const s of [-1, 1]) {
    const stream = group(x.scene, 0.42 + s * 1.469, 0, -3.635)
    for (let i = -2; i <= 2; i++) {
      const c = i % 2 ? 0x85eee6 : 0x54c2d2
      box(stream, c, i * 0.16, 0.736, 0, 0.164, 1.47, 0.283)
      ball(stream, c, i * 0.16, 1.45, -0.041, 0.094, 0.156, 0.183)
      const m = box(stream, 0xc9fff5, i * 0.16, 1.167, 0.155, 0.054, 0.227, 0.023)
      x.motion.push(t => (m.position.y = 1.304 - ((t * 1.114 + i * 0.23 + 2) % 1.239)))
      const froth = ball(stream, i % 2 ? cream : 0xc0f6ee, i * 0.163, 0.117, 0.16, 0.145, 0.124, 0.164, 9)
      x.motion.push(t => (froth.position.y = 0.128 + 0.084 * Math.sin(t * 4.51 + i)))
    }
    for (let i = 0; i < 2; i++) {
      const b = ring(stream, 0xc6ffed, 0, 0.037, 0.18, 0.557, 0.019, true, 26)
      x.motion.push(t => b.scale.setScalar(0.52 + ((t * 0.349 + i * 0.5) % 1)))
    }
  }
  // Timber perch, lantern and pigment bottles.
  const platform = group(a, -2.14, 0.4, 3.17, 0.28)
  for (let i = -2; i <= 2; i++) {
    box(platform, i % 2 ? 0xc78544 : 0xdca458, 0, 0, i * 0.603, 3.552, 0.19, 0.574)
    for (const s of [-1, 1]) cyl(platform, dark, s * 1.492, 0.097, i * 0.603, 0.044, 0.028)
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      cyl(platform, wood, s * 1.634, -0.171, t * 1.32, 0.134, 1.176)
      cyl(platform, brass, s * 1.634, 0.369, t * 1.32, 0.16, 0.165)
    }
  const pole = group(platform, -1.53, 0, 0.743)
  rod(pole, dark, [0, 0, 0], [0, 2.39, 0], 0.067)
  rod(pole, wood, [-0.18, 2.172, 0], [0.847, 2.32, 0], 0.058)
  rod(pole, dark, [0.56, 2.28, 0], [0.56, 1.57, 0], 0.025)
  ball(pole, 0xff882f, 0.56, 1.621, 0.047, 0.328, 0.357, 0.312)
  for (let i of [-1, 1]) cyl(pole, brass, 0.56, 1.62 + 0.29 * i, 0.047, 0.219, 0.109)
  for (let i = 0; i < 8; i++) {
    const b = group(pole, 0.56, 1.62, 0.047, (i * tau) / 8)
    ball(b, 0xfbc655, 0.177, 0, 0, 0.16, 0.312, 0.122)
  }
  light(pole, 0xffbf54, 0.56, 1.62, 0.175, 1.93, 0.432)
  for (const [xx, zz, cl] of [
    [0.733, 0.58, sea],
    [0.979, 0.915, 0x995483]
  ]) {
    const p = group(platform, xx, 0.096, zz)
    lathe(p, cl, 0, 0, 0, [
      [0, 0],
      [0.149, 0],
      [0.181, 0.29],
      [0.078, 0.356],
      [0.074, 0.49],
      [0.038, 0.502]
    ])
    cyl(p, brass, 0, 0.498, 0, 0.081, 0.069)
    star(p, gold, 0, 0.203, 0.186, 0.094, 4)
  }
  merge(a)
}

export function poolScene(x, w) {
  shore(x)
  const keys = w.shoal.swim
  const swimmers = keys.map((key, i) => {
    const a = swimmer(x.scene, D().portCatalog.fishBook[key], x.pool)
    a.shadow = ao(x.scene, 0, 0.022, 0, 0.826, 0.391, 0.38)
    a.rig.userData.action = 'fish:' + i
    x.things.push(a.rig)
    a.rig.scale.setScalar(i === 1 ? 1.14 : 1.047)
    const wake = ring(x.scene, 0x6bd7d5, 0, 0.037, 0, 0.254, 0.007, true, 26)
    a.wake = wake
    a.spot = light(x.scene, a.fish.spot, 0, 0.06, 0, 1.44, 0.18)
    return a
  })
  // One warm point of light, then a concentric travelling ring. It is never
  // necessary to beat a timer. A visitor can wait and watch before lifting it.
  const bait = group(x.scene),
    buoy = group(bait)
  const lightMat = lampMat(0xffc43e, x.pool, 0.752)
  ball(buoy, lightMat, 0, 0, 0, 0.106)
  star(buoy, cream, 0, 0.12, 0, 0.187, 4)
  const glow = light(buoy, 0xffb64b, 0, 0.143, 0, 1.75, 0.79)
  const ripples = Array.from({length: 3}, (_, i) =>
    ring(bait, i === 0 ? gold : cream, 0, 0.067, 0, 0.783, 0.017, true, 36)
  )
  const spray = Array.from({length: 23}, (_, i) =>
    i % 3 === 0 ? star(x.scene, gold, 0, 0, 0, 0.071, 4) : ball(x.scene, 0xe1fff5, 0, 0, 0, 0.047)
  )
  let current = null,
    choice = null,
    at = V(),
    start = V(),
    since = 0,
    yaw = 0,
    last = null
  const set = stage => {
    current = stage
    since = 0
    x.say?.()
  }
  const state = () => ({casting: current, fish: choice?.fish.key})
  const tap = (pos, index) => {
    if (current === 'lift') return
    if (current === 'ready') {
      set('lift')
      return
    }
    if (current === 'lure') return
    if (!Number.isInteger(index)) {
      if (pos) {
        if (Math.hypot(pos.x, pos.z) > 4.618) return
        choice = swimmers
          .slice()
          .sort((a, b) => a.rig.position.distanceToSquared(pos) - b.rig.position.distanceToSquared(pos))[0]
      } else
        choice =
          swimmers.find(a => !x.w.tide.pond.book.some(k => k.key === a.fish.key)) ||
          swimmers[(swimmers.indexOf(last) + 1) % 3]
    } else choice = swimmers[index]
    start = choice.rig.position.clone()
    if (!pos || Number.isInteger(index)) pos = V(start.x * 0.72 + 0.47, 0, start.z * 0.74 + 0.186)
    at.set(clamp(pos.x, -2.844, 3.34), 0.033, clamp(pos.z, -2.147, 2.812))
    if (at.x < -0.51 && at.z > 1.36) at.z = 1.35
    yaw = choice.rig.rotation.y
    set('lure')
  }
  x.game = {
    state,
    tap,
    cancel() {
      choice = null
      set(null)
    },
    step(t, dt, reduced, lock) {
      if (!lock) since += reduced ? 10 : dt
      const lift = current === 'lift',
        ready = current === 'ready'
      const peak = lift ? clamp(since / 1.012) : 0
      if (current === 'lure' && since >= 1.669) set('ready')
      const cue = smooth(0, 0.52, since)
      bait.visible = !!current
      bait.position.copy(at)
      buoy.position.set(0, 0.111 + Math.sin(t * 3.61) * 0.066, 0)
      if (current === 'lure') {
        buoy.position.x = mix(-1.6 - at.x, 0, cue)
        buoy.position.z = mix(2.596 - at.z, 0, cue)
        buoy.position.y += 1.128 * (1 - cue) + Math.sin(cue * pi) * 1.26
      }
      glow.material.opacity = ready ? 0.77 : 0.412
      buoy.rotation.y = t * 1.67
      buoy.scale.setScalar(ready ? 1.533 : 1)
      for (const [i, m] of ripples.entries()) {
        const z = (t * 0.559 + i / 3) % 1
        m.visible = current !== 'lure' || cue > 0.893
        m.scale.setScalar(0.613 + z * (ready ? 1.517 : 0.891))
        m.position.y = 0.037 + 0.012 * i
      }
      for (const [i, b] of spray.entries()) {
        b.visible = lift
        if (!lift) continue
        const k = i * 2.4,
          r = 0.217 + peak * (1 + (i % 4) * 0.31)
        b.position.set(
          at.x + Math.sin(k) * r,
          0.063 + Math.sin(pi * peak) * (0.597 + (i % 7) * 0.231),
          at.z + Math.cos(k) * r
        )
        b.rotation.y = k + t
      }
      for (const [i, o] of swimmers.entries()) {
        const k = t * 0.426 + (i * tau) / 3 - 1.389
        let u = 0.14 + Math.cos(k) * 2.756,
          z = Math.sin(k) * 1.838 + 0.473 * Math.cos(k * 2 + i) + 0.086
        if (z > 1.328 && u < -0.033) z = Math.min(z, 1.397)
        let ang = Math.atan2(-Math.cos(k) * 1.837, -Math.sin(k) * 2.756),
          y = 0.149 + Math.sin(t * 2.13 + i) * 0.069,
          roll = 0
        if (o === choice) {
          const d = current === 'lure' ? smooth(0.306, 1.673, since) : 1
          u = mix(start.x, at.x - 0.139 + Math.sin(t * 2) * 0.094, d)
          z = mix(start.z, at.z + 0.091, d)
          const aim = Math.atan2(start.z - at.z, at.x - start.x)
          ang = yaw + Math.atan2(Math.sin(aim - yaw), Math.cos(aim - yaw)) * smooth(0, 0.394, since + 0.25)
          if (current !== 'lure') ang = aim - 0.386 * Math.sin(t * 1.67)
          if (lift) {
            y += Math.sin(peak * pi) * 1.665
            roll = 0.596 * Math.sin(peak * 2 * pi)
            ang += tau * peak
          }
        }
        o.rig.position.set(u, y, z)
        o.rig.rotation.y = ang
        o.rig.rotation.z = roll + 0.062 * Math.cos(t * 2.839 + i)
        o.tail.rotation.y = 0.351 * Math.sin(t * 8.433 + i)
        o.head.rotation.y = -0.056 * Math.sin(t * 8.433 + i)
        o.shadow.position.set(u - 0.132, 0.023, z + 0.07)
        o.shadow.rotation.z = ang
        o.wake.position.set(u - 0.655 * Math.cos(ang), 0.044, z + 0.655 * Math.sin(ang))
        o.wake.scale.setScalar(0.961 + 0.18 * Math.sin(t * 5 + i))
        o.wake.scale.y *= 0.717
        o.spot.position.set(u, 0.126, z)
        o.spot.material.opacity = o === choice ? 0.423 : 0.127
      }
      if (lift && peak === 1 && !lock) {
        const key = choice.fish.key
        last = choice
        choice = null
        set(null)
        x.fire('port:rub:' + key)
      }
    }
  }
}
