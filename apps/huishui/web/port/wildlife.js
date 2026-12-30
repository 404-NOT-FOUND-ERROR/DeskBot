import {
  pi,
  tau,
  dice,
  clamp,
  mix,
  smooth,
  group,
  ball,
  box,
  bar,
  ring,
  rod,
  cyl,
  merge,
  ao,
  brass,
  cream,
  dark,
  gold,
  navy,
  sea
} from './form.js'
import {canWalk, floor} from './map.js'
import {pondLevel, lakeLevel} from './terrain.js'

const snow = 0xfffadf,
  copper = 0xfc8639,
  ink = 0x392c3f,
  sun = 0xffdf57
const arc = a => Math.atan2(Math.sin(a), Math.cos(a))
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function lamb(p, i) {
  const outer = group(p),
    body = group(outer),
    coat = i === 1 ? 0xd8c5ae : i === 2 ? 0xffe4bf : 0xfffbec,
    face = i === 1 ? 0x694756 : 0xc8845e
  outer.scale.setScalar([1, 0.907, 0.71][i])
  const cloud = group(body)
  ball(cloud, coat, 0, 0.535, -0.073, 0.456, 0.424, 0.647)
  for (let j = 0; j < 10; j++) {
    const a = (tau * j) / 10
    ball(
      cloud,
      coat,
      Math.sin(a) * 0.344,
      0.604 + (j % 3) * 0.032,
      -0.055 + Math.cos(a) * 0.431,
      0.218,
      0.247,
      0.228,
      7
    )
  }
  for (let j = 0; j < 5; j++)
    ball(cloud, coat, 0.201 * Math.sin(j * 1.4), 0.813, 0.285 * Math.cos(j * 1.4), 0.204, 0.215, 0.23, 8)
  ball(cloud, snow, 0, 0.532, -0.723, 0.153)
  merge(cloud)
  const head = group(body, 0, 0.671, 0.431)
  ball(head, face, 0, 0.032, 0.105, 0.321, 0.331, 0.32)
  ball(head, 0xf6ca96, 0, -0.079, 0.334, 0.198, 0.146, 0.104)
  ball(head, ink, 0, -0.036, 0.438, 0.064, 0.039, 0.042, 7)
  for (const sign of [-1, 1]) {
    ball(head, ink, 0.166 * sign, 0.083, 0.352, 0.034, 0.058, 0.036, 8)
    ball(head, snow, 0.161 * sign, 0.107, 0.38, 0.013)
    ball(head, face, 0.349 * sign, 0.113, 0.096, 0.175, 0.081, 0.126).rotation.z = sign * 0.41
    ball(head, coat, 0.134 * sign, 0.285, 0.106, 0.15, 0.149, 0.191)
    if (i !== 2)
      ring(head, i === 0 ? brass : cream, 0.296 * sign, 0.234, 0.018, 0.109, 0.052, false, 10).rotation.y = pi / 2
  }
  ball(head, coat, 0, 0.308, 0.107, 0.191, 0.17, 0.239)
  ring(head, [0xe55545, sea, 0xf794b6][i], 0, -0.202, 0.047, 0.253, 0.043, true)
  cyl(head, brass, 0, -0.288, 0.281, 0.046, 0.113, 0.112, 8)
  ball(head, gold, 0, -0.345, 0.287, 0.043)
  merge(head)
  const legs = []
  for (let d of [-1, 1]) {
    const legs1 = group(body, 0, 0.367, 0)
    for (const sign of [-1, 1]) {
      const x = 0.226 * sign,
        z = 0.339 * sign * d
      cyl(legs1, face, x, -0.176, z, 0.085, 0.36, 0.071, 6)
      cyl(legs1, dark, x, -0.316, z, 0.089, 0.085, 0.089, 6)
    }
    merge(legs1)
    legs.push(legs1)
  }
  ao(outer, 0, 0.051, 0, 1.182, 1.493, 0.633)
  return {outer, body, head, legs}
}
function meadow(p) {
  const rand = dice(8941)
  const flock = Array.from({length: 3}, (_, i) => ({
    ...lamb(p, i),
    i,
    x: [-46.423, -47.34, -45.311][i],
    z: [1.04, 4.016, 3.031][i],
    yaw: [1.25, -0.461, -0.723][i],
    next: 1.427 * i + 2.622,
    speed: 0,
    gait: i,
    phase: 5 * i,
    graze: 0
  }))
  function aim(o, scare) {
    for (let tries = 0; tries < 16; tries++) {
      const tx = -47.799 + 2.963 * rand(),
        tz = 0.615 + 4.987 * rand()
      const q = {x: tx, z: tz}
      if (
        !canWalk(tx, tz) ||
        distance(o, q) < 0.67 ||
        distance(o, q) > 3.61 ||
        flock.some(b => b !== o && distance(q, b) < 1.68) ||
        (scare && distance(q, scare) < 2.341)
      )
        continue
      o.to = q
      return
    }
  }
  return (t, dt, night, people) => {
    for (const o of flock) {
      const {i, head, body, outer, legs} = o
      let neighbor
      for (const a of people)
        if (!a.hidden && Math.abs(a.x - o.x) < 1.78 && distance(o, a) < 1.78) {
          neighbor = a
          break
        }
      if (dt) o.next -= dt
      if (!o.to && dt && ((o.next <= 0 && !night) || (neighbor && distance(o, neighbor) < 1.04))) {
        aim(o, neighbor)
        o.next = 2.66 + rand() * 6
      }
      const target = o.to || neighbor,
        da = target ? arc(Math.atan2(target.x - o.x, target.z - o.z) - o.yaw) : 0
      o.yaw += clamp(da, -3.36 * dt, 3.36 * dt)
      const go = !!o.to && Math.abs(da) < 0.74
      o.speed = mix(o.speed, go ? (neighbor ? 0.85 : 0.517) : 0, 1 - Math.exp(-dt * 5))
      const dx = Math.sin(o.yaw),
        dz = Math.cos(o.yaw),
        s = o.speed * dt
      const q = {x: o.x + dx * s, z: o.z + dz * s}
      if (s > 0.00002) {
        if (
          flock.some(a => a !== o && distance(q, a) < 1.31 && distance(q, a) < distance(o, a)) ||
          !canWalk(q.x, q.z)
        ) {
          o.to = null
          o.speed = 0
        } else {
          o.x = q.x
          o.z = q.z
          o.gait += s * 8.349
        }
      }
      if (o.to && distance(o, o.to) < 0.12) o.to = null
      o.graze = mix(
        o.graze,
        o.to || neighbor ? 0 : night ? 0.68 : smooth(-0.47, 0.029, Math.sin(t * 1.25 + i * 4.66)),
        1 - Math.exp(-dt * 3.6)
      )
      let walking = Math.min(1, o.speed / 0.516),
        tilt = Math.atan(floor(o.x + 0.452 * dx, o.z + 0.452 * dz) - floor(o.x - 0.452 * dx, o.z - 0.452 * dz))
      const slant = Math.atan(
        floor(o.x + 0.443 * dz, o.z - 0.443 * dx) - floor(o.x - 0.443 * dz, o.z + 0.443 * dx)
      )
      const sit = night && !neighbor && !o.to ? 1 : 0
      outer.position.set(o.x, floor(o.x, o.z), o.z)
      outer.rotation.set(-tilt, o.yaw, slant, 'YXZ')
      body.position.y = 0.037 * Math.abs(Math.sin(o.gait)) * walking + 0.011 * Math.cos(t * 2 + i) - sit * 0.176
      head.rotation.x = o.graze * (1.132 + 0.17 * Math.cos(t * 5.446 + o.phase)) - 0.127
      head.rotation.y = 0.148 * Math.sin(1.527 * t + i * 0.38)
      legs[0].rotation.x = 0.29 * Math.sin(o.gait) * walking
      legs[1].rotation.x = -legs[0].rotation.x
    }
  }
}
function drake(p, i, teal) {
  const root = group(p),
    g = group(root),
    coat = i ? sun : teal ? 0xa77554 : snow
  const size = i ? 0.612 : 1
  root.scale.setScalar(size)
  ball(g, coat, 0, 0.111, 0, 0.281, 0.229, 0.394)
  ball(g, teal && !i ? sea : coat, 0, 0.387, 0.246, 0.233, 0.239, 0.229)
  ball(g, copper, 0, 0.327, 0.464, 0.144, 0.059, 0.116)
  ball(g, coat, 0, 0.262, -0.329, 0.114, 0.096, 0.211).rotation.x = 0.39
  for (let s of [-1, 1]) {
    ball(g, ink, 0.126 * s, 0.406, 0.423, 0.034)
    ball(g, teal && !i ? 0x59596d : cream, 0.248 * s, 0.143, -0.058, 0.091, 0.129, 0.267)
  }
  if (!i) ring(g, snow, 0, 0.276, 0.226, 0.177, 0.024, true, 9)
  merge(g)
  const ripple = ring(root, 0xb6fff3, 0, 0.017, 0, 0.389, 0.014, true, 14)
  const wake = group(root)
  for (let s of [-1, 1]) bar(wake, 0xddffed, [s * 0.236, 0.021, -0.266], [s * 0.519, 0.021, -0.837], 0.022)
  merge(wake, {cast: false, receive: false})
  return (x, y, z, yaw, t) => {
    root.position.set(x, y, z)
    root.rotation.y = yaw
    g.position.y = Math.sin(t * 3.141 + i) * 0.024
    g.rotation.z = 0.057 * Math.sin(t * 5 + i) * 0.5
    ripple.scale.set(0.362 + 0.029 * Math.sin(t * 3 + i), 0.448, 0.389)
  }
}
function ponds(f) {
  const b = [
    [-4.08, lakeLevel, -35.446, 2.39, 1.47, 0.288, f.zones.north],
    [12.9, pondLevel, 38.39, 2.03, 1.356, -0.387, f.zones.south]
  ]
  const families = b.map((a, j) => Array.from({length: j ? 4 : 3}, (_, i) => drake(a[6], i, j)))
  return t =>
    b.forEach(([x, y, z, r, h, v], j) => {
      for (let i = 0; i < families[j].length; i++) {
        const a = t * v + 2.1 * j - Math.sign(v) * (0.479 * i + 0.03 * Math.sin(1.71 * t + i))
        families[j][i](
          x + Math.sin(a) * r,
          y,
          z + Math.cos(a) * h,
          Math.atan2(r * Math.cos(a) * v, -h * Math.sin(a) * v),
          t
        )
      }
    })
}
export function skuas(p) {
  const flock = []
  for (let i = 0; i < 4; i++) {
    const g = group(p),
      torso = group(g),
      wings = []
    ball(torso, snow, 0, 0, 0, 0.126, 0.126, 0.295, 7)
    ball(torso, snow, 0, 0.066, 0.226, 0.111, 0.117, 0.121, 7)
    rod(torso, brass, [0, 0.079, 0.292], [0, 0.056, 0.454], 0.054, 0.007, 6)
    box(torso, 0x8293a1, 0, 0, -0.249, 0.194, 0.04, 0.194)
    for (const s of [-1, 1]) {
      ball(torso, navy, s * 0.069, 0.094, 0.306, 0.026)
      const w = group(g, 0.078 * s, 0.016, 0)
      ball(w, 0xe8f1ff, 0.242 * s, 0.07, 0, 0.273, 0.051, 0.154, 7).rotation.z = 0.358 * s
      ball(w, 0xb7cdd8, 0.612 * s, 0.077, -0.041, 0.266, 0.044, 0.092, 7).rotation.z = -0.227 * s
      bar(w, navy, [s * 0.783, 0.023, -0.066], [s * 0.976, -0.074, -0.178], 0.047)
      merge(w)
      wings.push(w)
    }
    merge(torso)
    flock.push({g, wings})
  }
  function track(i,t){
    const a=t*.322-i*.346+i*i*.016,scale=1+i*.104
    const x=45.3+6.478*Math.sin(a)*scale
    const z=5+Math.cos(a)*(4.92+Math.sin(.217*t)*1.41)*scale
    // Glide above the rig on the shoreward leg. Opening the shop no
    // longer changes altitude. Bank and pitch follow the actual path.
    const pathY=6.06+Math.sin(a*2+.3)*1.72+i*.344
    const rise=smooth(49,37,x)
    return {x,z,y:mix(pathY,7.91+i*.29+.319*Math.cos(a),rise)}
  }
  return t => {
    for (let i = 0; i < flock.length; i++) {
      const {g,wings}=flock[i],p=track(i,t),q=track(i,t+.03),r=track(i,t-.03)
      g.position.set(p.x,p.y,p.z)
      const dx=q.x-r.x,dz=q.z-r.z,dy=q.y-r.y
      const a=Math.atan2(dx,dz)
      const speed=Math.hypot(dx,dz)/.06
      const rate=arc(Math.atan2(q.x-p.x,q.z-p.z)-Math.atan2(p.x-r.x,p.z-r.z))/.03
      const bank=-clamp(Math.atan2(rate*speed,5.14),-.51,.51)
      g.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),a,bank,'YXZ')
      const flap = 0.45 * Math.sin(5.48 * t + i) * smooth(-0.3, 0.567, Math.sin(t * 1.162 + i)) + 0.111
      wings[0].rotation.z = -flap
      wings[1].rotation.z = flap
    }
  }
}
export function wildlife(f) {
  const fields = meadow(f.zones.west),
    pond = ponds(f),
    flock = skuas(f.zones.east)
  return (t, dt, people) => {
    fields(t, dt, !f.lots.ranch.open, people)
    pond(t)
    flock(t)
  }
}
