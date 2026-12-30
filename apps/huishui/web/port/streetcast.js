import {
  T,V,
  pi,
  clamp,
  mix,
  smooth,
  group,
  box,
  cyl,
  stone,
  ball,
  bar,
  cord,
  merge,
  star,
  moon,
  wood,
  brass,
  gold,
  cream
} from './form.js'
import {floor, buildingsAll as lots, offset, stops, trays} from './map.js'
import {thresholdTravel} from './passing.js'
import {doll, pose} from './folk.js'
import {amusements} from './showtime.js'
import {softenJoints,ease,bear} from './manners.js'
import {poseOnTray,cursor} from './displayrack.js'
import {pack, counters} from './goods.js'
import {keyOf, gets} from './guild.js'
import {shift, role, workers, parties} from './shift.js'

const coats = [
  0xffe1b9, 0xe79068, 0xac8d97, 0xb88c63, 0xd9c1ff, 0x87a2cb, 0xffb996, 0xcaa570, 0xcce9c7, 0xecdbb6, 0x82c09c,
  0xda927c
]
const hats = [0xe99823, 0xdd5c49, 0x435679, 0x349180, 0xbf6178, 0xac6d4d]
const work = new Set(['work', 'unload'])
// A lacquered tray is held at two handles just below the wrists. The tray
// belongs to its carrier. No new freight is created by the gesture.
function servingBoard(torso,c){
  const q=group(torso,0,.337,.627)
  box(q,wood,0,-.024,0,.475,.048,.422)
  box(q,c,0,-.03,.205,.471,.042,.043)
  for(const s of [-1,1]){
    box(q,brass,.227*s,-.012,.023,.038,.048,.39)
    bar(q,wood,[s*.229,-.024,-.163],[s*.268,.102,-.408],.058)
    ball(q,brass,s*.225,-.017,.215,.028)
  }
  star(q,cream,0,-.025,.231,.031,4)
  merge(q)
  q.visible=false
  return q
}
function holdPlate(o,grip,kick){
  o.plate.visible=grip>.001
  o.plate.scale.setScalar(Math.max(.001,grip))
  o.plate.rotation.x=-kick*.258
  for (const [i,s] of [[0,-1],[1,1]]){
    const r=o.arms[i].rotation
    r.y=-s*.37*grip
    r.x=mix(r.x,-.28-kick*.435,grip)
    r.z=mix(r.z,-s*.184,grip)
  }
}
export function little(j) {
  const id = j.id - 20,
    a = coats[id % 12],
    c = hats[(id + Math.floor(id / 6)) % 6]
  const character = doll(j.shape, 'moon', {ensemble: [a, j.coat, c]})
  character.i = j.id
  character.phase = j.id * 2.451
  character.root.userData.actor = j.id
  const cargo = pack(character.torso, j.goods, 0, 0.427, 0.426)
  cargo.scale.setScalar(0.955)
  character.cargo = cargo
  character.plate=servingBoard(character.torso,j.coat)
  cargo.visible = false
  if (j.need) {
    character.raw = pack(character.torso, j.need)
    character.raw.visible = false
  }
  const insignia = group(character.torso, 0, 0.569, 0.051)
  const scarf = cyl(insignia, c, 0, 0.144, 0, 0.316, 0.086, 0.358, 15)
  scarf.rotation.z = 0.074
  box(insignia, j.coat, 0, -0.104, -0.387, 0.516, 0.394, 0.216)
  box(insignia, 0xa1653d, 0, 0.052, -0.391, 0.563, 0.117, 0.276)
  box(insignia, brass, 0, -0.05, -0.521, 0.091, 0.111, 0.04)
  if (j.id % 2) box(insignia, cream, 0, 0.104, -0.376, 0.371, 0.109, 0.109)
  if (j.id % 3 !== 1) star(insignia, gold, 0.236, 0.038, 0.246, 0.082, 4)
  merge(insignia)
  const wave = group(character.root, 0, 2.041, 0.014)
  const c1 = j.id % 2 ? 0xffd25c : 0xe79879
  for (let i = 0; i < 3; i++) {
    const d = i - 1
    bar(wave, c1, [d * 0.127, -Math.abs(d) * 0.057, 0], [d * 0.247, 0.244 - Math.abs(d) * 0.094, 0.023], 0.084)
  }
  merge(wave, {cast: false})
  wave.visible = false
  character.signal = wave
  const scale = 0.861 + (j.id % 5) * 0.026
  character.root.scale.setScalar(scale)
  character.normalScale = scale
  return character
}
// The freight keeps its identity as it leaves the tray, is held and is put
// down on the next one. Only the 30 Hz simulation actually moves stock.
const finalTurn=new T.Quaternion(),overhead=new T.Quaternion(),vertical=V(0,1,0),reach=V(),air=V()
// The hand tray and the stall use one physical size. Only origination
// (packing) and consumption (unwrapping) affect the parcel's visible size.
export function readyToServe(o,object,lift=1){
  const seat=poseOnTray(object,0,false)
  const scale=1/o.normalScale
  object.scale.setScalar(seat.s*scale*lift)
  object.position.set((seat.x+.1905)*scale,.337+(seat.y-seat.top)*scale*lift,
                      .627+(seat.z-.347)*scale)
  object.rotation.set(0,0,0)
}
export const tossTime=.846
export function recoil(t){
  return -.233*Math.sin(Math.PI*clamp(t/.453))**2
}
function flight(o,object,id,idx,t){
  const old=o.flight
  const track=o.flight={object,id,idx,t}
  if(old?.id===id&&old.object===object&&old.idx===idx&&Math.abs(t-old.t)<.38)track.start=old.start
  o.land=()=>handOver(o,object,id,idx,t,track)
  o.land()
}
export function handOver(o,object,id,idx,t,motion){
  const q=trays[id],seat=poseOnTray(object,idx,q.k==='square')
  const [x,z]=offset(q.k,q.x+seat.x,q.z+seat.z)
  const y=floor(...lots[q.k])+q.base+seat.y
  // r128 does not update ancestors in worldToLocal. Use this frame's pose.
  o.torso.updateWorldMatrix(true,false)
  const u=clamp(t)
  readyToServe(o,object)
  // Hand to counter follows a short ballistic arc in world space. Start
  // and end are evaluated on the same frame as both parents.
  // A parcel in the air is in world space. A change of shoulders or a
  // step at the counter can no longer push its landing off the chosen slot.
  air.copy(object.position)
  if(motion?.start&&object===o.cargo)air.copy(motion.start)
  else if(motion?.settled){
    air.applyMatrix4(o.torso.matrixWorld)
    if(!motion.start&&object===o.cargo)motion.start=air.clone()
  }else{
    air.y+=o.rig.position.y
    air.applyMatrix4(o.root.matrixWorld)
  }
  reach.set(x,y,z)
  const h=smooth(0,1,u)
  const level=air.y
  air.lerp(reach,h)
  air.y=mix(level,y,u)
  air.y+=.5*9.81*tossTime*tossTime*u*(1-u)
  object.position.copy(o.torso.worldToLocal(air))
  o.torso.getWorldQuaternion(finalTurn).invert()
  overhead.setFromAxisAngle(vertical,lots[q.k][2])
  object.quaternion.slerp(finalTurn.multiply(overhead),smooth(.26,.81,u))
}
function flags(section) {
  const shows = []
  function flag(x, z, paint, pattern) {
    const pole = group(section)
    cyl(pole, wood, 0, 1.061, 0, 0.045, 2.116, 0.069, 7)
    ball(pole, gold, 0, 2.18, 0, 0.093)
    box(pole, paint, 0, 1.465, 0, 0.562, 1.126, 0.073)
    box(pole, cream, 0, 1.823, 0.049, 0.563, 0.089, 0.038)
    for (const s of [-1, 1]) {
      const crest = group(pole, 0, 1.4, s * 0.062)
      if (pattern) star(crest, gold, 0, 0, 0, 0.197, 5)
      else moon(crest, gold, 0, 0, 0, 0.176)
    }
    cyl(pole, wood, 0, 0.192, 0, 0.169, 0.446, 0.212, 8)
    merge(pole)
    return pole
  }
  for (let n = 0; n < 2; n++) {
    const a = flag(0, 0, n ? 0x27888b : 0xc9563c, n),
      b = flag(0, 0, n ? 0x4274a3 : 0xf78041, !n)
    const top = group(section)
    for (let i = -5; i <= 5; i++) {
      const t = i / 5
      const x = t * 2.475,
        y = 2.416 + 0.312 * t * t
      if (i % 2 === 0) {
        ball(top, n ? 0x83d3c7 : 0xf98e46, x, y, 0.013, 0.112, 0.158, 0.11, 7)
        cyl(top, brass, x, y - 0.147, 0, 0.094, 0.043)
      } else star(top, gold, x, y, 0, 0.111, 4)
    }
    cord(
      top,
      wood,
      [
        [-2.59, 2.89, 0],
        [0, 2.572, 0],
        [2.59, 2.89, 0]
      ],
      0.023,
      20
    )
    for(const s of [-1,1]){
      // End eyes reach the physical flagpoles. Leave the rope taut at both ends.
      bar(top,wood,[2.59*s,2.14,-.28],[2.59*s,2.9,0],.06)
      ball(top,gold,2.59*s,2.904,0,.079)
    }
    merge(top)
    const markers = []
    for (let i = 0; i < 19; i++) {
      const x = stone(
        section,
        [0xf9cc53, 0xf17c66, 0xfbdaed, 0x4caeb6, 0xfff5c5][i % 5],
        0,
        0,
        0,
        0.053,
        0.077,
        0.029
      )
      x.castShadow = false
      markers.push(x)
    }
    shows.push({a, b, top, markers})
  }
  function mark(s, k, on, t, fly) {
    const {a, b, top, markers} = s
    a.visible = b.visible = top.visible = !!on
    if (!on) {
      for (const o of markers) o.visible = false
      return
    }
    const [x, z, r, w, d] = lots[k]
    if (s.last !== k) {
      for (const [i, q] of [
        [-1, a],
        [1, b]
      ]) {
        const p = k==='square'?offset(k,i*3.117,.793):offset(k,i*(w-.079),d+.094)
        q.position.set(p[0], floor(...p) + 0.061, p[1])
        q.rotation.y = r+(k==='square'?i*.172:0)
      }
      const [u, v] = offset(k, 0, d + 0.374)
      top.position.set(u, floor(x, z) + 0.097, v)
      top.rotation.y = r
      top.scale.x = (w-.079) / 2.59
      s.last = k
    }
    top.visible = fly&&k!=='square'
    if(top.visible){
      top.position.y=(a.position.y+b.position.y)/2
      top.rotation.z=Math.atan2(b.position.y-a.position.y,2*(w-.079))
    }
    for (let i = 0; i < markers.length; i++) {
      const m = markers[i]
      m.visible = fly
      if (!fly) continue
      const u = (0.184 * t + i * 0.181) % 1,
        p = offset(k, Math.sin(i * 11.04 + t * 0.469) * (w + 0.243), d + 0.69 + Math.cos(i * 1.016) * 0.563)
      m.position.set(p[0], floor(x, z) + 3.434 - 3.327 * u, p[1])
      m.scale.set(0.048, 0.066, 0.021).multiplyScalar(Math.min(1, 6 * u, 6 - 6 * u))
      m.rotation.set(0.96 * t + i, i + t * 1.2, 2 * t - i)
    }
  }
  return (w, s, t) => {
    const a = w.street?.current,
      b = s.party
    const first=a?.phase==='pack'?a.from:a?.place,second=parties[b?.key]?.site
    const active=a&&a.phase!=='raincheck',shared=active&&b&&first===second
    mark(shows[0],first,active,t,a?.phase==='open'||(shared&&b?.phase==='show'))
    mark(shows[1],second,b&&!shared,t,b?.phase==='show')
  }
}
const locker = 'huishui.visible-shift.v4'
function saved(run) {
  try {
    return JSON.parse(sessionStorage.getItem(locker + '.' + run) || 'null')
  } catch {
    return null
  }
}
export function streetcast(scene, f) {
  const groupAll = group(scene),
    actors = new Map(),
    line = shift(),
    stall = counters(f),
    party = flags(groupAll),
    program = amusements(f)
  let w,
    run = null,
    previous = 0,
    paused = false

  for (const j of workers) {
    const o = little(j)
    actors.set(j.id, o)
    groupAll.add(o.root)
  }
  function checkpoint() {
    if (!run) return
    try {
      const list = [run, ...JSON.parse(sessionStorage.getItem(locker) || '[]').filter(x => x !== run)]
      for (const key of list.slice(4)) sessionStorage.removeItem(locker + '.' + key)
      sessionStorage.setItem(locker, JSON.stringify(list.slice(0, 4)))
      sessionStorage.setItem(locker + '.' + run, JSON.stringify(line.checkpoint()))
    } catch {}
  }
  window.addEventListener('pagehide', checkpoint)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) checkpoint()
  })
  function sync(world, key, core, rail = null) {
    if (run && run !== key) checkpoint()
    if (key !== run || world.tick < w?.tick || world.tick - w?.tick > 3) previous = 0
    line.sync(world, key, core, key !== run ? saved(key) : null, rail)
    w = world
    run = key
    for (const a of line.actors) {
      const o = actors.get(a.id)
      o.at = a.at
      o.to = stops[a.to || a.at]
      o.p = a
      o.body = a.walk
    }
    update(0, 0, null, false)
  }
  function update(now, dt, follow, reduced, rail = null) {
    if (!paused && !reduced) line.update(dt, rail)
    const t = line.book.t
    if (t - previous > 5.45) {
      checkpoint()
      previous = t
    }
    const active = line.book.party?.phase === 'show'
    for (const a of line.actors) {
      const b = a.walk,
        o = actors.get(a.id),
        j = role(a.id)
      o.at = a.at
      o.to = b.target || [b.x, b.z]
      o.root.visible = !b.hidden
      if (!o.root.visible) continue
      const walking = b.gait > 0.073 && !!b.route
      o.root.position.set(b.x, floor(b.x, b.z) + 0.034, b.z)
      o.root.rotation.y = b.a
      o.root.scale.setScalar(o.normalScale)
      o.signal.visible = false
      if (a.mode === 'enter' || a.mode === 'leave') {
        const [x, z, r, , d] = lots[a.at]
        const enter = a.mode === 'enter'
        const walk = enter ? smooth(0.219, 1.074, t - a.since) : 1 - smooth(0.152, 0.942, t - a.since)
        const [u, v] = offset(a.at, 0.164, d - 0.316)
        const available=walk*thresholdTravel(b,u,v,line.people)
        // Once on the doorstep a departing worker must never step backwards
        // just because the previous passer-by cleared the opening.
        const path=enter||o.doorStart!==a.since ? available : Math.min(available,o.doorPath)
        o.doorStart=a.since
        o.doorPath=path
        o.root.position.set(
          mix(b.x, u, path),
          mix(floor(b.x, b.z) + 0.028, floor(x, z) + 0.205, walk) + 0.053 * Math.abs(Math.sin(walk * 12)),
          mix(b.z, v, path)
        )
        o.root.scale.setScalar(o.normalScale * (1 - smooth(0.697, 0.986, walk)))
        if (walk > 0.996) o.root.visible = false
        o.root.rotation.y = r + (enter ? pi : 0)
      }
      bear(o,t,reduced)
      const lifting = a.mode === 'work' && a.until - t < 0.617
      o.cargo.visible = !!a.cargo || lifting
      const show = a.mode === 'watch' && active
      pose(
        o,
        t,
        walking,
        b.hidden ? 'sleep' : work.has(a.mode) ? 'work' : a.mode,
        walking ? b.side * 0.263 : Math.sin(t * 0.519 + o.phase) * 0.143
      )
      const u=a.mode==='unload'?clamp(1-(a.until-t)/tossTime):0
      o.land=null
      const age=t-a.since,accept=o.raw&&a.mode==='work'&&age<tossTime+.352
      const catching=accept?clamp(1-age/tossTime):0
      const grip=lifting?smooth(0,.197,.617-(a.until-t)):o.cargo.visible?1-smooth(.319,.795,u):
        accept?smooth(.12,.46,age)*(1-smooth(tossTime+.19,tossTime+.351,age)):0
      holdPlate(o,grip,Math.sin(Math.PI*clamp((u||catching)/.341))**2)
      if(o.raw)o.raw.visible=!!accept
      if(u===0&&!accept)o.flight=null
      if(o.cargo.visible){
        if(u>0){
          o.rig.rotation.x=recoil(u)
          flight(o,o.cargo,keyOf(j),cursor(line.book,keyOf(j),line.book.stock[keyOf(j)]),u)
        }else readyToServe(o,o.cargo,lifting?smooth(.139,.525,.617-(a.until-t)):1)
      }else if(accept){
        o.rig.rotation.x=recoil(catching)
        flight(o,o.raw,gets(j),cursor(line.book,gets(j),-1),catching)
        if(age>tossTime)readyToServe(o,o.raw,1-smooth(tossTime+.042,tossTime+.27,age))
      }else if(a.mode==='chat'){
        const v = t - a.since - (a.chat.first ? 0.129 : 1.306)
        if (v > 0 && v < 1.146) {
          o.signal.visible = true
          o.signal.rotation.y = -o.root.rotation.y
          o.signal.scale.setScalar(smooth(0, 0.271, v) * (1 - smooth(0.827, 1.146, v)))
          const k=ease(0,.246,v)*(1-ease(.838,1.146,v))
          o.arms[0].rotation.z=mix(o.arms[0].rotation.z,-1.783+.333*Math.cos(v*14),k)
          o.head.rotation.z=mix(o.head.rotation.z,.194*Math.sin(v*5),k)
        } else o.head.rotation.x = 0.209 * Math.sin(t * 6.915)
      } else if (a.mode === 'greet' || show || (a.mode === 'queue' && t - a.since > 2.396)) {
        const wave=ease(0,.237,t-a.since)*(show?1:1-ease(-.225,0,t-a.until))
        o.arms[0].rotation.z=mix(o.arms[0].rotation.z,-1.693+.28*Math.sin(t*9.46+a.id),wave)
        if (show) {
          o.rig.position.y += 0.14 * Math.abs(Math.sin(t * 4.15 + a.id))
          o.arms[1].rotation.z = 1.64 + 0.25 * Math.cos(t * 9 + a.id)
        }
      }
      softenJoints(o,t)
    }
    party(w, line.book, t)
    stall(line.book, dt)
    program(line, dt, w)
  }
  function publicState() {
    return {residents: line.actors, stage: line.book, activity: line.activity, paused}
  }
  function stage(value) {
    groupAll.visible = value
    for (const obj of Object.values(f.lots)) if (obj.racks) for (const m of obj.racks) m.visible = value
  }
  return {
    line,
    sync,
    update,
    actors,
    checkpoint,
    stage,
    publicState,
    pause(v) {
      paused = v
    }
  }
}
