import {pi, clamp, mix, smooth} from './form.js'
import {span} from './terrain.js'
import {setback} from './balustrade.js'
import {canWalk, shoulderCost} from './map.js'
import {railSpace} from './tramline.js'
import {journey} from './paths.js'

// One locomotion layer for residents, messengers and visitors. A decision
// supplies a destination. Distance along a validated line drives the gait.
export const deltaAngle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const face = (o, yaw, amount) => {
  o.a += clamp(deltaAngle(o.a, yaw), -amount, amount)
}
export function walker(id, x, z, a = 0, pace = 2.05) {
  return {
    id,
    x,
    z,
    a,
    pace,
    route: null,
    progress: 0,
    speed: 0,
    step: 0,
    gait: 0,
    turn: 0,
    target: null,
    waiting: 0,
    delay: 0,
    side: 0,
    distance: 0,
    moved: 0,
    hidden: false
  }
}
function clear(x, z, u, v) {
  const l = Math.hypot(x - u, z - v)
  for (let j = 1, n = Math.ceil(l / 0.074); j <= n; j++)
    if (!canWalk(mix(x, u, j / n), mix(z, v, j / n))) return false
  return true
}
function track(points) {
  const n = points.length,
    dist = [0]
  for (let i = 1; i < n; i++) {
    const p = points[i - 1],
      q = points[i]
    dist.push(dist[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]))
  }
  const len = dist.at(-1)
  const read = s => {
    if (s <= 0 || n === 1) return points[0]
    if (s >= len) return points.at(-1)
    let a = 1,
      b = n - 1
    while (a < b) {
      const mid = (a + b) >> 1
      if (dist[mid] < s) a = mid + 1
      else b = mid
    }
    const d = (s - dist[a - 1]) / (dist[a] - dist[a - 1] || 1),
      p = points[a - 1],
      q = points[a]
    return [mix(p[0], q[0], d), mix(p[1], q[1], d)]
  }
  // Project onto nearby forward segments, including the first visible
  // location after a bend. Projection cannot run backwards while yielding.
  const snap = (x, z, s) => {
    if (s >= len) return len
    let lo = 1,
      hi = n - 1
    while (lo < hi) {
      const k = (lo + hi) >> 1
      if (dist[k] < s) lo = k + 1
      else hi = k
    }
    let best = Infinity,
      out = s
    for (let k = lo; k < n && dist[k - 1] < s + 1.91; k++) {
      const [u, v] = points[k - 1],
        [h, l] = points[k],
        dx = h - u,
        dz = l - v
      const t = clamp(((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1))
      const d = (x - u - t * dx) ** 2 + (z - v - t * dz) ** 2
      if (d < best) {
        best = d
        out = Math.max(s, dist[k - 1] + t * (dist[k] - dist[k - 1]))
      }
    }
    return out
  }
  return {points, len, read, snap}
}
export function directedRoute(a, b, lane = 0.537, traffic) {
  const base = journey(a, b, traffic)
  if (!base) return null
  const len = base.getLength()
  if (len < 2.7 || !lane) return track(base.p)
  const count = Math.ceil(len / 0.416),
    targets = [a]
  // Shift the path, not the mesh. Fade the offset near a doorway or a railing.
  let last = 0
  for (let j = 1; j < count; j++) {
    const t = j / count,
      p = base.getPointAt(t),
      s = base.getPointAt(t - 0.49 / len),
      end = base.getPointAt(t + 0.49 / len)
    const d = Math.hypot(end.x - s.x, end.z - s.z) || 1,
      dx = (s.z - end.z) / d,
      dz = (end.x - s.x) / d
    const wanted = Math.min(last + 0.22, lane * smooth(0, 1.42, Math.min(t, 1 - t) * len))
    const [u, v] = targets.at(-1)
    // Pick a lane relative to the deck axis, not relative to the
    // crooked incoming road. Approaching from two different corners
    // should still send the two walkers to opposite halves.
    if(!traffic?.length && lane>=.5 && Math.min(t,1-t)*len>1.32){
      const main=p.x>=-2.24&&p.x<=5.24&&Math.abs(p.z-8.36)<.593
      const b=main?null:span(p.x,p.z)?.b
      if(main||b){
        const ex=main?1:b.dx,ez=main?0:b.dz
        const forward=ex*dz-ez*dx
        const shift=main?p.z-8.36:ex*(p.z-b.z)-ez*(p.x-b.x)
        const edge=main?.557:Math.min(.592,b.r-setback-.013)
        const k=clamp(edge*Math.sign(forward)-shift,-.831,.831)
        const x=p.x-ez*k,z=p.z+ex*k
        const q=base.getPointAt((j+1)/count)
        if(Math.abs(forward)>.729&&Math.hypot(u-x,v-z)<.727&&clear(u,v,x,z)&&clear(x,z,q.x,q.z)){
          targets.push([x,z])
          last=Math.max(0,k*Math.sign(forward))
          continue
        }
      }
    }
    let chosen = null
    for (const h of [wanted, wanted * 0.74, wanted * 0.42, 0]) {
      const x = p.x + h * dx,
        z = p.z + h * dz
      if (h && shoulderCost(x,z) > .43 && shoulderCost(p.x,p.z) + .22 < shoulderCost(x,z)) continue
      if (clear(u, v, x, z) && clear(p.x, p.z, x, z)) {
        const q = base.getPointAt((j + 1) / count)
        if (h && !clear(x, z, q.x, q.z)) continue
        chosen = [x, z]
        last = h
        break
      }
    }
    if (!chosen) return track(base.p)
    targets.push(chosen)
  }
  if (!clear(...targets.at(-1), ...b)) return track(base.p)
  targets.push(b)
  return track(targets)
}
export function halt(o) {
  o.route = null
  o.target = null
  o.progress = 0
  o.speed = 0
  o.waiting = 0
  o.side = 0
  o.around=null
  o.delay = 0
  o.slow = 0
  o.mark = 0
  o.replans = 0
}
export function send(o, b, lane = 0.537, traffic, limit=Infinity) {
  if (!b || !canWalk(...b)) return false
  if (Math.hypot(o.x - b[0], o.z - b[1]) < 0.075) {
    halt(o)
    return true
  }
  const r = directedRoute([o.x, o.z], b, lane, traffic)
  if (!r || r.len>limit) return false
  halt(o)
  o.route = r
  o.target = b
  return true
}
// Advance an agent, preferring the right side of each road. At opposing
// traffic or a queue, compare a small fan of reachable steering directions.
// A stopped worker can be passed, but no displacement can cross a wall.
// Measured head radii are typically .50-.54. Allow a tight turn with
// overlapping hems in a queue, never a shortcut through a neighbour's face.
export const personalSpace = 1.092
export const narrowPass = .956
const steering = [0, -0.37, 0.37, -0.771, 0.771, -1.223, 1.223, -1.61, 1.61, -2.13, 2.13, -2.63, 2.63, pi]
function steer(o, people, yaw, step, remaining, rail,dt) {
  const near = []
  let lead = 1
  const ux = Math.sin(yaw),
    uz = Math.cos(yaw)
  for (const p of people) {
    if (p === o || p.hidden) continue
    const dx = p.x - o.x,
      dz = p.z - o.z,
      d2 = dx * dx + dz * dz
    if (d2 > (p.counter?7.51:4.15)) continue
    const dot = ux * dx + uz * dz,
      sway = ux * dz - uz * dx
    if (!p.counter&&dot < -0.04 && d2 > 1.23) continue
    if (dot > 0.226 && Math.abs(sway) < 0.79 && p.speed > 0.12 && Math.cos(yaw - p.a) > 0.59)
      lead = Math.min(lead, clamp((dot - 1.018) * 1.67, 0.118, 1))
    near.push({p, dx, dz, d2, dot, sway})
  }
  // A neighbour stops at the edge of a conversation instead of walking
  // between two faces. This soft cost fades if a packed doorway must clear.
  const lanes=[]
  for(const {p,dx,dz} of near)if(p.counter){
    for(const k of [.362,.724]){
      const x=dx+k*(p.counter[0]-p.x),z=dz+k*(p.counter[1]-p.z)
      lanes.push([x,z,x*x+z*z])
    }
  }
  const gap=[]
  if(near.length&&o.slow<1.06&&!o.replans)
    for(const {p} of near){
      if(p.route||p.chatWith==null||p.chatWith===o.id)continue
      const b=people.find(q=>q.id===p.chatWith&&!q.route&&!q.hidden&&q.chatWith===p.id)
      if(!b||Math.hypot(b.x-p.x,b.z-p.z)>2.5)continue
      gap.push({x:(b.x+p.x)/2,z:(b.z+p.z)/2})
    }
  if (!rail && near.length === 0 && canWalk(o.x + ux * step, o.z + uz * step)) return [ux * step, uz * step, 0]
  const free = step * (o.waiting > 1 ? 1 : lead)
  const forward = Math.max(free, Math.min(0.477, remaining))
  let best = Infinity,
    out = null
  for (const theta of steering) {
    // A sideways squeeze or a step back shouldn't be a full-speed run.
    // Check the shorter step against the same rail and personal radii.
    const angle=Math.abs(deltaAngle(o.a,yaw+theta))
    const move=o.id<0?free:Math.min(free,dt*mix(4.98,.505,smooth(.248,1.34,angle)))
    const x = Math.sin(yaw + theta),
      z = Math.cos(yaw + theta)
    if ((Math.abs(theta) > 1.7 && o.slow < 0.413 && !o.replans) || !canWalk(o.x + x * move, o.z + z * move))
      continue
    if (rail&&!rail.safe(o.x+x*move,o.z+z*move))continue
    let cost = theta * theta * 0.727 + Math.max(0, theta) * 0.255 + (o.side * theta < -0.092 ? 0.783 : 0)
    if (rail)cost+=rail.cost(o.x + x*forward,o.z + z*forward)
    if (!canWalk(o.x + forward * x, o.z + forward * z)) cost += 0.98
    else cost += shoulderCost(o.x + forward * x, o.z + forward * z) * .587
    for (const {p, dx, dz, d2, dot, sway} of near) {
      const one = (dx - x * move) ** 2 + (dz - z * move) ** 2
      const horizon = p.speed > 0.18 ? 0.124 : 0
      const fx = dx - x * forward + Math.sin(p.a) * p.speed * horizon,
        fz = dz - z * forward + Math.cos(p.a) * p.speed * horizon
      const future = fx * fx + fz * fz
      const limit = o.replans >= 3 ? narrowPass : o.slow > .64 || o.replans ||
        Math.abs(sway)>1.021&&Math.cos(yaw-p.a)<-.63 ? 1.019 : personalSpace
      if (one < limit * limit && one < d2 - 0.00001) {
        cost = Infinity
        break
      }
      if (dot < -0.04) continue
      // Tray in front of the chest. Prefer an earlier detour over a
      // last-second turn. No hard barrier in front of a busy counter.
      const self=o.loaded?clamp((dx*x+dz*z)/Math.sqrt(d2||1)):0
      const peer=p.loaded?clamp(-(Math.sin(p.a)*dx+Math.cos(p.a)*dz)/Math.sqrt(d2||1)):0
      const pressure = Math.max(0, 1.248 + .251*(self+peer) - Math.sqrt(future))
      cost += pressure * pressure * 12
      if (Math.abs(sway) < 0.136 && theta > 0) cost += 0.525
    }
    for(const [u,v,d] of lanes){
      const at=(u-x*move)**2+(v-z*move)**2
      if(at<.894&&at<d-.00001){cost=Infinity;break}
      const room=Math.hypot(u-x*forward,v-z*forward)
      cost+=17*Math.max(0,1.18-room)**2
    }
    for(const mid of gap){
      const d=Math.hypot(o.x+forward*x-mid.x,o.z+forward*z-mid.z)
      cost+=10*Math.max(0,1.252-d)**2
    }
    if (cost < best) {
      best = cost
      out = [x * move, z * move, theta]
    }
  }
  return out
}
// A neighbour standing across the path steps into a free patch. Never take
// control of a visitor, someone on the way somewhere, or a delivery worker
// with a parcel. Only an off-counter worker may step into the next space. Walk the step normally, without snapping.
// The local performance is not a participant in manifests or conversations.
// Attach only neighbours of the real walker, for this frame.
const sidewalk=new WeakMap()
export function shareSidewalk(o,others){
  if(others)sidewalk.set(o,others)
  else sidewalk.delete(o)
}
function makeRoom(o, people, r, cornered=false) {
  const [x, z] = r.read(o.progress + 1.32)
  const yaw = Math.atan2(x - o.x, z - o.z)
  let best = 0,
    offer = null
  for (const b of people) {
    if (o.tourist&&!b.tourist)continue
    if (b === o || b.hidden || b.route || b.id < 0 || (b.id >= 12 && !b.canYield?.()) || b.courtesy > 0) continue
    if (b.chatWith!=null&&((o.replans<2&&!cornered)||b.chatWith===o.id))continue
    const partner=b.chatWith!=null&&people.find(p=>p.id===b.chatWith&&!p.route&&!p.hidden)
    const dx = b.x - o.x,
      dz = b.z - o.z
    if (dx * dx + dz * dz > 1.76 || Math.sin(yaw) * dx + Math.cos(yaw) * dz < -0.12) continue
    for (const angle of [1.413, -1.413, 1.82, -1.82, 1.012, -1.012, 0.66, -0.66]) {
      const a = yaw + angle
      for (const length of [1.08, 0.717, 1.367]) {
        const u = b.x + Math.sin(a) * length,
          v = b.z + Math.cos(a) * length
        const shoulder = Math.abs(Math.cos(yaw) * (u - o.x) - Math.sin(yaw) * (v - o.z))
        if(partner&&(Math.hypot(u-partner.x,v-partner.z)>2.229||!clear(u,v,partner.x,partner.z)))continue
        const score = Math.min(shoulder, 1.416) - 0.21 * length
        if (shoulder < 1.046 || score <= best || !clear(b.x, b.z, u, v)) continue
        if (
          people.some(
            p =>
              p !== b &&
              !p.hidden &&
              (Math.hypot(p.x - u, p.z - v) < 1.128 ||
                Math.hypot(p.x - (b.x + u) / 2, p.z - (b.z + v) / 2) < .976 ||
                (p.target && Math.hypot(p.target[0] - u, p.target[1] - v) < 1.116))
          )
        )
          continue
        offer = {b, u, v}
        best = score
      }
    }
  }
  if (!offer) return false
  const {b, u, v} = offer
  if (!send(b, [u, v], 0)) return false
  b.courtesy = 3.4
  b.onYield?.()
  return true
}
// A sequence of short local replans can leave a walker facing into a
// corner. Track progress in world space, even across replans. Look for a
// reachable shoulder and step back there before approaching the same goal.
const progressAt=new WeakMap()
function openShoulder(o,dt,people,end,rail){
  if(o.id<0||rail)return null
  let contact=progressAt.get(o)
  if(!contact||contact.u!==end[0]||contact.v!==end[1]||
     Math.hypot(o.x-contact.x,o.z-contact.z)>.419){
    contact={x:o.x,z:o.z,u:end[0],v:end[1],time:0}
    progressAt.set(o,contact)
  }
  contact.time+=dt
  if(contact.time<2.137)return null
  const base=Math.atan2(end[0]-o.x,end[1]-o.z)
  const close=people.filter(b=>b!==o&&!b.hidden&&Math.hypot(b.x-o.x,b.z-o.z)<3.5)
  let best=-Infinity,leg
  for(const offset of [0,-.79,.79,-1.32,1.32,-1.83,1.83,-2.41,2.41,pi]){
    const yaw=base+offset,dx=Math.sin(yaw),dz=Math.cos(yaw)
    for(const d of [1.35,.91,.669]){
      const x=o.x+dx*d,z=o.z+dz*d
      if(!clear(o.x,o.z,x,z))continue
      let space=1.64
      for(const p of close){
        const a=p.x-o.x,b=p.z-o.z
        const nearest=clamp(a*dx+b*dz,0,d)
        if(Math.hypot(a-dx*nearest,b-dz*nearest)<Math.min(narrowPass,Math.hypot(a,b))-.00001){space=0;break}
        space=Math.min(space,Math.hypot(x-p.x,z-p.z))
      }
      if(space<narrowPass)continue
      const score=space*1.29+.372*Math.cos(offset)+.172*d
      if(score>best){best=score;leg=[x,z]}
    }
  }
  if(!leg){contact.time=1.93;return null}
  // Replanning resets the route's progress counter. If that still
  // leaves the walker in the same small pocket, first ask the blocker
  // for space. Otherwise plan around the *stationary* people; a blind
  // retry from a new shoulder would just re-enter the same pocket.
  if(makeRoom(o,people,o.route,true)){
    contact.time=0
    o.delay=.277
    return null
  }
  const busy=[]
  for(const p of close){
    if(p.route)continue
    const radius=Math.min(1.08,Math.hypot(p.x-leg[0],p.z-leg[1])-.02,
      Math.hypot(p.x-end[0],p.z-end[1])-.02)
    if(radius>.22)busy.push([p.x,p.z,radius])
  }
  const path=(busy.length&&journey(leg,end,busy))||journey(leg,end)
  contact.time=0
  if(!path)return null
  return track([[o.x,o.z],...path.p])
}
export function stride(o, dt, people, rate = 1, line = null) {
  const r = o.route
  o.moved = 0
  if (!r) {
    o.gait = Math.max(0, o.gait - dt * 6.43)
    o.speed = 0
    return false
  }
  if (o.delay > 0) {
    o.delay -= dt
    return false
  }
  const local=sidewalk.get(o)
  if(local)people=people.concat(local)
  const end = r.points.at(-1),
    dist = Math.hypot(o.x - end[0], o.z - end[1])
  const stepAside=openShoulder(o,dt,people,end,railSpace(line,o.x,o.z))
  if(stepAside){
    o.route=stepAside
    o.slow=o.waiting=o.progress=o.mark=0
    o.replans=3
    return false
  }
  if (o.progress > o.mark + 0.28) {
    o.mark = o.progress
    o.slow = 0
    o.replans = 0
  } else o.slow += dt
  if (o.slow > .804 && dist < 1.112) {
    halt(o)
    return true
  }
  if (o.slow > (o.chatWith!=null?.612:.867) || o.waiting > .967) {
    // Rejoin the right road after stepping around a stationary group.
    // A stale projection can otherwise send the walker back to the bend.
    const retarget = o.target,
      attempt = (o.replans || 0) + 1
    if (makeRoom(o, people, r)) {
      o.delay = 0.258
      o.slow = 0
      o.waiting = 0
      o.speed = 0
      o.gait = 0
      return false
    }
    // Include the actual queue and the next few metres of people.
    const busy = []
    for (const b of people) {
      if (o === b || b.hidden) continue
      const gap = Math.hypot(b.x - o.x, b.z - o.z)
      if (gap > 5.91) continue
      const radius = Math.min(
        attempt >= 3 ? narrowPass : attempt > 1 ? 1.033 : 1.128,
        gap - 0.026,
        Math.hypot(b.x - end[0], b.z - end[1]) - 0.032
      )
      if (radius > 0.14) busy.push([b.x, b.z, radius])
    }
    // A moving crowd can block a bridge for a second. It should not
    // turn a one-step arrival into a trip around the other islands.
    const budget=o.chatWith!=null
      ? Math.max(dist,r.len-o.progress)*1.146+2.464
      : Infinity
    if (
      retarget &&
      ((busy.length && send(o, retarget, 0, busy, budget)) ||
        send(o, retarget, attempt % 3 === 1 ? 0 : attempt % 3 === 2 ? -0.404 : 0.318))
    ) {
      o.replans = attempt
      o.delay = 0.046 + (o.id % 5) * 0.039
      return !o.route
    }
    o.slow = 0
    o.waiting = 0
  }
  const remaining = r.len - o.progress
  const rail=railSpace(line,o.x,o.z)
  if (dist < 0.063 && remaining < 1.88 && (!rail||rail.safe(...end)) && clear(o.x, o.z, ...end)) {
    if (people.every(p => p===o || p.hidden || Math.hypot(end[0]-p.x,end[1]-p.z)>=personalSpace)) {
      o.x = end[0]
      o.z = end[1]
    }
    halt(o)
    return true
  }
  const lead = clamp(0.268 + o.speed * 0.129, 0.26, 0.772)
  let [px, pz] = r.read(o.progress + lead)
  if (dist < 0.928 && remaining < 1.92 && clear(o.x, o.z, ...end)) {
    px = end[0]
    pz = end[1]
  } else if (!clear(o.x, o.z, px, pz)) {
    const p = r.read(o.progress + 0.093)
    if (clear(o.x, o.z, ...p)) {
      px = p[0]
      pz = p[1]
    } else o.waiting += dt * 2
  }
  const bypass=rail?.shoulder(o,px,pz,(u,v)=>clear(o.x,o.z,u,v))
  if(bypass)[px,pz]=bypass
  else if(!rail&&o.around)o.around=null
  const yaw = Math.atan2(px - o.x, pz - o.z)
  const gap = Math.abs(deltaAngle(o.a, yaw)),
    turn = dt * (o.id<0?(o.speed > 0.3 ? 6.81 : 8.42):5.67)
  face(o, yaw, turn)
  const pace = o.pace * rate
  const wish = pace * clamp(mix(1, 0.158, smooth(0.98, 2.46, gap)), 0.226, 1) * clamp(dist * 1.639, 0.194, 1)
  o.speed = mix(o.speed, wish, 1 - Math.exp(-dt * (wish > o.speed ? 5.62 : 11)))
  if ((gap > 1.12 && o.speed < 0.846) || (o.id>=0&&gap>1.524)) {
    o.speed = 0
    return false
  }
  const inc = Math.min(dt * o.speed, dist, 0.159, o.id<0?Infinity:dt*mix(4.98,.464,smooth(.58,1.321,gap)))
  const go = steer(o, people, yaw, inc, dist, rail,dt)
  if (go && clear(o.x, o.z, o.x + go[0], o.z + go[1])) {
    const [dx, dz, t] = go
    o.x += dx
    o.z += dz
    o.side = t
    if (t) face(o, Math.atan2(dx, dz), turn * 0.471)
    o.moved = Math.hypot(dx, dz)
    o.distance += o.moved
    o.step += o.moved * 6.743
    o.gait = mix(o.gait, clamp(o.moved / (dt * 1.52)), 1 - Math.exp(-dt * 15))
    const before = o.progress
    o.progress = r.snap(o.x, o.z, before)
    const gain = o.progress - before
    o.waiting = gain < 0.306 * inc ? o.waiting + dt : Math.max(0, o.waiting - 2 * dt)
  } else {
    o.waiting += dt
    o.gait = Math.max(0, o.gait - dt * 6.21)
    o.speed = Math.min(0.627, o.speed)
  }
  // The chosen tram-side waypoint may legitimately be over two metres
  // away. Treating that as a bad route used to reschedule the walk
  // after every small step, especially at 50 or 60 frames per second.
  if (!bypass&&Math.hypot(o.x - px, o.z - pz) > 1.873) o.slow = 1.3
  return false
}

// The same doorway can be used for multiple homes. Find an unoccupied
// threshold at the moment of exit, never on the previous night.
export function exitAt(points, body, others, limit = Infinity) {
  const entry = points[0]
  return points.find(
    p =>
      Math.hypot(p[0] - entry[0], p[1] - entry[1]) <= limit &&
      canWalk(...p) &&
      others.every(
        b =>
          b === body ||
          b.hidden ||
          (Math.hypot(b.x - p[0], b.z - p[1]) >= 1.17 &&
            (!b.target || Math.hypot(b.target[0] - p[0], b.target[1] - p[1]) >= 1.127))
      )
  )
}
