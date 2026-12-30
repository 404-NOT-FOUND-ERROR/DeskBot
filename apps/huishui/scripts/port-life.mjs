// node scripts/port-life.mjs [days] [report.json] [seed]
// One half-hour every 9.88 s, no wall clock, remote access or local save.
import {partners} from '../web/port/conversations.js'
import {portFixture} from './port-fixture.mjs'
import {begin, step, audit} from '../src/town/engine.mjs'
import {sampleSteps, startTime} from '../src/town/service.mjs'
import {facilities} from '../src/town/world.mjs'
import {shops} from '../web/port/receipt.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const days = Number(process.argv[2] || 7)
assert.ok(Number.isInteger(days) && days > 0 && days <= 120)
const {world, map, citizens, shift, role, PHYSICS_HZ} = await portFixture()
const {service: railService,advanceRail,blocked}=await import('../web/port/tramline.js')
const sim = shift(),
  core = citizens(world),
  clock = 9880,
  dt = 1 / PHYSICS_HZ
const social=process.argv[5]==='friends', line=railService()
const dialogue={matches:0,close:0,turned:0,bothHere:0,atDoor:0,kinds:{},seenAt:{},meetings:0,datesNear:0,opposite:0}
const railCheck={passes:0,overlap:0,longestWait:0}
const j = begin({at: startTime, tz: 480, circle:social, ...(process.argv[4] ? {seed: process.argv[4]} : {})})
for (let i = 0; i < sampleSteps; i++) step(j)
const since = new Map(),
  errors = new Set(),
  weather = {},
  encounters = {},
  overlaps = [],
  slows = []
const moods = {},
  checkouts = {},
  used = new Set(),
  lastTaken = {},
  visits = {},
  approach = {}
const proximity = {under85:0,under95:0,under100:0,under110:0,sideBySide:0}
let closest = Infinity,
  frames = 0,
  offRoad = 0,
  tooClose = 0,
  slowest = 0, longestWaiter=null,
  movement = 0,
  seen = 0,
  hidden = 0,
  logId = 0
let fairs = 0,
  guests = 0,
  onPurpose = 0,
  hero = 0,
  rumors = 0,
  goodGreetings = 0,
  dayMax = 0,
  nightMin = 24
for (let round = 0; round < days * 48; round++) {
  if (round) step(j)
  const w = structuredClone(j.w)
  w.stations = facilities(w)
  for (const code of audit(w)) errors.add(code)
  weather[w.sky] = (weather[w.sky] || 0) + 1
  const a = w.street.current
  if (a?.open === w.tick) {
    fairs++
    guests += a.visitors.length
    onPurpose += a.arrivals.length
    hero += Number(a.visitors.includes(0))
    for (const p of w.people) {
      const trace = w.tide.memory[p.id].find(t => t.id === a.prev)
      if (trace?.how === '听说') rumors++
      if (a.visitors.includes(p.id) !== (trace?.how === '在场')) errors.add('witness ' + p.id)
    }
  }
  core.sync(w, frames * dt, round === 0)
  sim.sync(w, 'week', core.bodies,null,line)
  const pairs=[...partners(w)].filter(([a,{who:b}])=>a<b).map(([id,{who,e}])=>{
    const a=core.actors.get(id),b=core.actors.get(who)
    assert.equal(a.encounter.who,b.i)
    assert.equal(b.encounter.who,a.i)
    assert.equal(a.at,b.at)
    assert.equal(a.at,e.place)
    dialogue.matches++
    if(e.type==='meet')dialogue.meetings++
    dialogue.kinds[e.type]=(dialogue.kinds[e.type]||0)+1
    dialogue.seenAt[a.at]=(dialogue.seenAt[a.at]||0)+1
    return {a:a.body,b:b.body,type:e.type}
  })
  const stop = Math.round(((round + 1) * clock * PHYSICS_HZ) / 1000)
  for (; frames < stop; frames++) {
    const t = (frames + 1) * dt
    const zone=sim.people.filter(p=>p.x< -24&&p.z>26&&!p.hidden)
    advanceRail(line,dt,zone)
    sim.update(dt,line)
    core.update(t, dt, null, 1, false, sim.people,line)
    for(const a of zone){
      railCheck.passes++
      if(blocked(line,a.x,a.z,0))railCheck.overlap++
    }
    for(const match of pairs){
      const {a,b,type}=match
      const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
      if(d<3.58&&!match.here){match.here=true;dialogue.atDoor++}
      if(d<3.58&&!a.route&&!b.route&&!match.still){match.still=true;dialogue.bothHere++}
      if(a.route||b.route||d>2.5)continue
      if(!match.near){
        match.near=true
        dialogue.close++
        if(type==='meet')dialogue.datesNear++
      }
      const yaw=Math.atan2(dx,dz)
      if(!match.seen&&Math.cos(a.a-yaw)>.868&&Math.cos(b.a-yaw)<-.868){
        match.seen=true
        dialogue.turned++
        if(type==='meet')dialogue.opposite++
      }
    }
    if (frames % PHYSICS_HZ === 0) {
      for (const s of sim.errors()) errors.add(s)
      const n = sim.actors.filter(a => !a.walk.hidden).length
      dayMax = Math.max(n, dayMax)
      nightMin = Math.min(n, nightMin)
    }
    if (logId !== sim.book.eid) {
      for (const entry of sim.book.log) {
        if (entry.id <= logId) continue
        if (entry.kind === 'take') {
          const key = entry.place + '/' + entry.goods
          const p = sim.book.finished.find(p => p.n === entry.parcel)
          const leg = p?.legs.at(-1)
          if (
            !shops[key] ||
            used.has(entry.parcel) ||
            !leg ||
            !leg.dropped ||
            leg.to !== entry.place ||
            leg.goods !== entry.goods ||
            leg.dropped > p.used ||
            p.used !== entry.t ||
            (lastTaken[key] && (lastTaken[key].dropped >= leg.dropped || p.used - lastTaken[key].used < 4.64))
          )
            errors.add('receipt ' + key)
          used.add(entry.parcel)
          lastTaken[key] = {dropped: leg?.dropped, used: p?.used}
          checkouts[key] = (checkouts[key] || 0) + 1
        }
        if (entry.kind === 'hello') goodGreetings++
        if (entry.kind === 'perform' && entry.left < 2) errors.add('solo show')
        encounters[entry.kind] = (encounters[entry.kind] || 0) + 1
      }
      logId = sim.book.eid
    }
    for (const a of sim.people) {
      if (a.hidden) {
        hidden++
        since.delete(a.id)
        continue
      }
      seen++
      if (!map.canWalk(a.x, a.z)) offRoad++
      if (a.route) {
        movement++
        const old = since.get(a.id)
        if (!old || old.q !== a.target || Math.hypot(a.x - old.x, a.z - old.z) > 0.32)
          since.set(a.id, {x: a.x, z: a.z, t, q: a.target})
        else {
          const wait = t - old.t
          if (wait > 4 && !old.flag && slows.length < 15) {
            old.flag = true
            slows.push({id: a.id, t, x: a.x, z: a.z, mode: sim.index[a.id]?.mode, goal: a.target})
          }
          if(wait>slowest){slowest=wait;longestWaiter={id:a.id,t,x:a.x,z:a.z,target:a.target}}
        }
      } else since.delete(a.id)
      const worker = sim.index[a.id]
      if (worker) {
        moods[worker.mode] = (moods[worker.mode] || 0) + 1
        if (worker.mode === 'work' || worker.mode === 'unload') {
          const j = role(a.id),
            key = worker.at + '/' + (worker.mode === 'work' ? j.need : j.goods)
          const shelf = map.trays[key]
          if (shelf) {
            const d = Math.hypot(a.x - shelf.center[0], a.z - shelf.center[1])
            approach[key] = Math.max(approach[key] || 0, d)
          }
        }
        if (!a.route) visits[worker.at] = (visits[worker.at] || 0) + 1
      }
      for (const b of sim.people) {
        if (b.hidden || b.id <= a.id) continue
        const d = (a.x - b.x) ** 2 + (a.z - b.z) ** 2
        closest = Math.min(closest, d)
        if(d < .85**2) proximity.under85++
        if(d < .95**2) proximity.under95++
        if(d < 1) proximity.under100++
        if(d < 1.1**2) proximity.under110++
        if(d < 2**2) proximity.sideBySide++
        if (d < 0.58 ** 2) {
          tooClose++
          if (overlaps.length < 8 && !overlaps.some(pair => pair.a === a.id && pair.b === b.id))
            overlaps.push({a: a.id, b: b.id, t, x: a.x, z: a.z, distance: Math.sqrt(d)})
        }
      }
    }
  }
}
for (const s of sim.errors()) errors.add(s)
const key = Object.fromEntries(sim.actors.map(a => [role(a.id).name, a.done]))
const report = {
  days,
  seed: j.w.seed,
  social,dialogue,railCheck:{framesInsideRegion:railCheck.passes,tramOverlap:railCheck.overlap,stops:line.stops,rides:line.rides},
  fromTick: sampleSteps,
  hz: PHYSICS_HZ,
  frames,
  seconds: frames * dt,
  weather,
  present: {min: nightMin, max: dayMax, adults: core.bodies.length, shifts: sim.actors.length},
  positions: {
    seen,
    hidden,
    movement,
    offRoad,
    closest: Math.sqrt(closest), proximity,
    threshold: 0.58,
    tooClose,
    overlaps,
    longestPause: slowest,longestWaiter,
    slows
  },
  ledger: {
    drops: sim.book.drops,
    perWorker: key,
    checkouts,
    events: encounters,
    maxTrayDistance: Math.max(...Object.values(approach)),
    maxCapacity: 4
  },
  gatherings: sim.book.partyCounts,
  interactions: {goodGreetings, pairs: Object.keys(sim.book.pairs || {}).length},
  calendar: {fairs, guests, onPurpose, hero, rumors},
  moods,
  visits,
  errors: [...errors]
}
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify({...report, visits: undefined, moods: undefined}))
if (railCheck.overlap || offRoad || tooClose || errors.size || slowest > 7 || (days >= 7 && Object.values(key).some(n => n === 0)))
  process.exitCode = 1
