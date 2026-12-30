import {buildingsAll as lots, stops, spots, canWalk, trays} from './map.js'
import {outposts} from './districts.js'
import {shiftBlock, docks, shops} from './receipt.js'
import {walker, send, halt, face, stride, exitAt} from './traffic.js'
import {dispatch} from './tramline.js'

// This is the on-screen shift. Its clock measures seconds spent in the
// street, independently of the half-hour calendar. Inventory represents
// parcels physically visible here and cannot mint items for a core character.
import {stationKey, keyOf, gets, takenBy, workers, role, producers, parties, modeName} from './guild.js'
export {packages, workers, role, producers, parties, shiftOpen, modeName, intention, findBatch} from './guild.js'
import {berths as capacity} from './displayrack.js'
const seats = new Map()
export function resetSeats() {
  seats.clear()
}
function seatsOf(k) {
  if (!seats.has(k)) seats.set(k, spots(k, 15))
  return seats.get(k)
}
export const PHYSICS_HZ = 30
const fixed = 1 / PHYSICS_HZ
const clock = w => {
  const d = new Date(w.at + w.tz * 60000)
  return d.getUTCHours() + d.getUTCMinutes() / 60
}
function seeded(seed) {
  let n = 5381
  for (const a of String(seed)) n = Math.imul(n, 33) ^ a.codePointAt(0)
  return n >>> 0
}
function makeStock() {
  const stock = {}
  for (const j of workers) stock[keyOf(j)] = takenBy.has(keyOf(j)) ? 1 : 0
  return stock
}
export function shift() {
  let w,
    run,
    agents = [],
    bodies = [],
    index = {},
    s,
    core = [],
    extra = [],
    timer = 0,
    clockHour = 0,
    activity = {},
    dirty = true,
    posting = null
  const fresh = () => ({n: ++s.serial, legs: []})
  const shelf = (k, g) => s.stock[stationKey(k, g)] || 0
  const rnd = () => {
    s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0
    return s.rng / 4294967296
  }
  const count = (key, what = 'stock') => s[what][key] || 0
  const inc = (key, what = 'stock', n = 1) => {
    s[what][key] = count(key, what) + n
    return s[what][key]
  }
  function event(kind, a, place, goods, left, why, parcel = a?.parcel?.n) {
    const r = {id: ++s.eid, t: s.t, kind, who: a?.id, place, goods, left, why, parcel}
    s.log.push(r)
    if (s.log.length > 32) s.log.shift()
    if (a) {
      a.last = r
      a.log.push(r)
      if (a.log.length > 5) a.log.shift()
    }
    dirty = true
  }
  function checkpoint() {
    if (!s) return null
    return {
      v: 4,
      run,
      tick: w.tick,
      book: s,
      residents: agents.map(({walk, ...a}) => {
        const {x, z, a: angle, target, hidden, distance, step} = walk
        return {...a, x, z, angle, target, hidden, distance, step}
      })
    }
  }
  function accept(data) {
    // A tab can be restored after a map or roster change. A stale or partial
    // checkpoint must never hand out stock twice or strand a busy counter.
    if (
      data?.v !== 4 ||
      data.run !== run ||
      data.tick !== w.tick ||
      !Array.isArray(data.residents) ||
      data.residents.length !== workers.length
    )
      return false
    const b = data.book
    if (b?.v !== 4 || ![b.t, b.step, b.drops, b.eid, b.rng, b.serial, b.nextParty].every(Number.isFinite))
      return false
    const dict = o => o && typeof o === 'object' && !Array.isArray(o)
    const validLog = rows =>
      Array.isArray(rows) &&
      rows.length <= 32 &&
      rows.every(
        t =>
          t &&
          Object.hasOwn(lots, t.place) &&
          (!t.who || role(t.who)) &&
          (t.kind !== 'hello' || role(t.why)) &&
          (!['finish', 'perform', 'invite'].includes(t.kind) || Object.hasOwn(parties, t.why))
      )
    if (
      ![
        'stock',
        'busy',
        'inbound',
        'consumed',
        'imports',
        'purchases',
        'lastInvite',
        'partyCounts',
        'boxes'
      ].every(k => dict(b[k])) ||
      !validLog(b.log) ||
      !Array.isArray(b.orders) ||
      b.orders.length > Object.keys(shops).length * capacity ||
      !b.orders.every(
        o => o && Object.hasOwn(shops, o.key) && Number.isFinite(o.at) && o.at >= b.t - 0.01 && o.at < b.t + 52
      ) ||
      !Array.isArray(b.finished) ||
      b.finished.length > 21
    )
      return false
    if (
      b.party &&
      (!Object.hasOwn(parties, b.party.key) ||
        !['invite', 'show', 'closing'].includes(b.party.phase) ||
        !Array.isArray(b.party.crowd) ||
        !b.party.crowd.every(id => parties[b.party.key].who.includes(id)) ||
        !Number.isFinite(b.party.at))
    )
      return false
    const ids = new Set()
    function validateParcel(p, key) {
      if (!p || !Number.isInteger(p.n) || p.n < 1 || ids.has(p.n) || p.n > b.serial || !Array.isArray(p.legs))
        return false
      ids.add(p.n)
      for (const leg of p.legs) {
        const j = leg && role(leg.who)
        if (!j || j.from !== leg.from || j.to !== leg.to || j.goods !== leg.goods) return false
      }
      const last = p.legs.at(-1)
      return last ? !key || stationKey(last.to, last.goods) === key : !!key && takenBy.has(key)
    }
    const totals = Object.keys(producers),
      base = makeStock(),
      inbound = {}
    if (
      Object.keys(b.stock).length !== totals.length ||
      Object.keys(b.boxes).length !== totals.length ||
      !b.finished.every(
        q =>
          validateParcel(q) &&
          q.legs.length &&
          Object.hasOwn(shops, keyOf(role(q.legs.at(-1).who))) &&
          (q.used == null || (Number.isFinite(q.used) && q.used >= q.legs.at(-1).dropped && q.used <= b.t))
      )
    )
      return false
    for (let i = 0; i < workers.length; i++) {
      const a = data.residents[i],
        j = workers[i]
      if (
        !a ||
        a.id !== j.id ||
        !Object.hasOwn(modeName, a.mode) ||
        !Object.hasOwn(lots, a.at) ||
        (a.to && !Object.hasOwn(lots, a.to)) ||
        ![a.angle, a.step, a.distance, a.look, a.until, a.since, a.x, a.z, a.done].every(Number.isFinite) ||
        !canWalk(a.x, a.z) ||
        (a.target && (!a.to || !Array.isArray(a.target) || a.target.length !== 2 || !canWalk(...a.target))) ||
        !validLog(a.log)
      )
        return false
      if (
        (a.mode === 'chat' && !role(a.chat?.with)) ||
        (a.cargo && a.cargo !== j.goods) ||
        !!a.preparing !== (a.mode === 'work') ||
        !!a.parcel !== !!(a.cargo || a.preparing) ||
        (a.parcel && !validateParcel(a.parcel, keyOf(j)))
      )
        return false
      if (['work', 'unload'].includes(a.mode) !== (b.busy[a.at] === a.id)) return false
      if (a.parcel) inbound[keyOf(j)] = (inbound[keyOf(j)] || 0) + 1
    }
    if (Object.entries(b.busy).some(([k, id]) => data.residents[id - 20]?.at !== k)) return false
    return totals.every(k => {
      const n = b.stock[k]
      if (shops[k] && n !== b.orders.filter(o => o.key === k).length) return false
      return (
        Number.isInteger(n) &&
        n >= 0 &&
        n + (inbound[k] || 0) <= capacity &&
        (inbound[k] || 0) === (b.inbound[k] || 0) &&
        n === base[k] + (b.imports[k] || 0) - (b.consumed[k] || 0) - (b.purchases[k] || 0) &&
        Array.isArray(b.boxes[k]) &&
        b.boxes[k].length === n &&
        b.boxes[k].every(p => validateParcel(p, k))
      )
    })
  }
  // Slot zero is reserved as a doorway. Keep the first standing places for
  // the twelve long-term residents. A moving porter claims a destination too.
  function seat(k, a, front = false) {
    const pts = seatsOf(k)
    let best = null,
      score = Infinity
    const base = outposts[k] ? 0 : core.filter(o => o.place === k && !o.hidden).length
    const [ex, ez] = stops[k]
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      if (!canWalk(...p)) continue
      let penalty = 0
      for (const other of bodies) {
        if (other.id === a.id || other.hidden) continue
        const goal = other.target || [other.x, other.z]
        if (Math.hypot(goal[0] - p[0], goal[1] - p[1]) < 1.143) penalty += 14
        if (Math.hypot(other.x - p[0], other.z - p[1]) < 1.126) penalty += 6
      }
      if (i < base) penalty += 6
      const v = penalty + (front ? Math.hypot(p[0] - ex, p[1] - ez) : i < 2 ? 1.43 : i * 0.214) + rnd() * 0.483
      if (v < score) {
        score = v
        best = p
      }
    }
    return best
  }
  function desk(a, k) {
    const j = role(a.id)
    return trays[a.cargo && k === j.to ? keyOf(j) : !a.cargo && k === j.from ? gets(j) : '']
  }
  function approach(a, k) {
    const q = desk(a, k)
    if (!q) return null
    return exitAt(q.spots, a.walk, bodies)
  }
  function hold(a, mode, seconds) {
    a.mode = mode
    a.until = s.t + seconds
    a.since = s.t
    a.to = null
    dirty = true
  }
  function go(a, key, mode, front = true) {
    const p =
      mode === 'homeward'
        ? exitAt(seatsOf(key), a.walk, bodies, 1.73) || seat(key, a, true)
        : (front && approach(a, key)) || seat(key, a, front)
    if (!p || !send(a.walk, p)) return false
    a.walk.hidden = false
    a.walk.place = key
    hold(a, mode, 0)
    a.to = key
    if (!a.walk.route) arrived(a)
    return true
  }
  const threshold = (k, self) =>
    agents.some(b => b !== self && b.at === k && (b.mode === 'enter' || b.mode === 'leave'))
  function goInside(a) {
    if (threshold(a.at, a)) {
      hold(a, 'rest', 0.589)
      return
    }
    a.look = lots[a.at][2] + Math.PI
    hold(a, 'enter', 1.081)
  }
  const status = k => (activity[k] ??= {work: 0, open: 0, walking: 0, home: 0, show: false})
  function available(a) {
    return !shiftBlock(role(a.id), w, clockHour)
  }
  function arriveBook(a, k) {
    a.at = k
    a.to = null
    a.walk.place = k
    const [x, z] = stops[k]
    a.look = Math.atan2(x - a.walk.x, z - a.walk.z)
    if (Math.hypot(x - a.walk.x, z - a.walk.z) < 0.473) a.look = lots[k][2] + (a.id % 2 ? 1 : -1) * 0.381
  }
  function arrived(a) {
    const k = a.to

    arriveBook(a, k)
    if (a.mode === 'homeward') {
      goInside(a)
      return
    }
    if (a.mode === 'gather') {
      hold(a, 'watch', 3.3)
      return
    }
    if (a.mode === 'browse') {
      hold(a, 'wander', 2.625 + 2.63 * rnd())
      a.look = lots[k][2] + (rnd() - 0.5) * 1.6
      return
    }
    hold(a, 'queue', 0.229 + 0.234 * rnd())
  }
  function returnHome(a) {
    const j = role(a.id)
    if (a.at === j.home && Math.hypot(a.walk.x - stops[j.home][0], a.walk.z - stops[j.home][1]) < 1.294) {
      goInside(a)
      return
    }
    if (!go(a, j.home, 'homeward')) hold(a, 'rest', 1)
  }
  function reserve(a) {
    const j = role(a.id),
      key = keyOf(j)
    if (count(key) + count(key, 'inbound') >= capacity) return false
    if (j.need && !count(gets(j))) return false
    a.parcel = j.need ? s.boxes[gets(j)].shift() : fresh()
    a.parcel.legs.push({who: a.id, from: j.from, to: j.to, since: s.t, goods: j.goods})
    if (j.need) {
      inc(gets(j), 'stock', -1)
      inc(gets(j), 'consumed')
    }
    inc(key, 'inbound')
    a.preparing = true
    event('work', a, j.from, j.need || j.goods, j.need ? count(gets(j)) : null)
    hold(a, 'work', j.need ? 2.57 + rnd() * 2.46 : 1.98 + 1.72 * rnd())
    return true
  }
  function settle(a) {
    const j = role(a.id),
      k = keyOf(j)
    if (!a.cargo || a.at !== j.to || count(k) >= capacity) return false
    const left = inc(k)
    inc(k, 'inbound', -1)
    inc(k, 'imports')
    a.cargo = null
    a.done++
    s.drops++
    a.parcel.legs.at(-1).dropped = s.t
    event('drop', a, j.to, j.goods, left)
    s.boxes[k].push(a.parcel)
    a.parcel = null
    if (!takenBy.has(k)) {
      // One attendant per receiving window. The next collection cannot skip
      // an older basket, or overlap the previous trip to the back room.
      let at = s.t + 8 + 18 * rnd()
      for (const o of s.orders) if (o.key === k) at = Math.max(at, o.at + 4.68)
      s.orders.push({key: k, at, who: a.id})
    }
    return true
  }
  // Allow a passer-by to clear the short hand-to-counter path before
  // reserving stock. This interval is real street time, never calendar time.
  function handSpace(a,q){
    const p=a.walk,dx=q.center[0]-p.x,dz=q.center[1]-p.z
    const left=s.t-a.since
    if(left>3.48)return true
    for(const b of bodies){
      if(p===b||b.hidden)continue
      const x=b.x-p.x,z=b.z-p.z
      if(x*x+z*z>5.64)continue
      const u=Math.max(.322,Math.min(.832,(x*dx+z*dz)/(dx*dx+dz*dz)))
      if(Math.hypot(x-u*dx,z-u*dz)>(b.loaded?1.11:.918))continue
      if(b.route||left<1.87)return false
      // If a day visitor is stationary, serve from the empty side.
      const free=exitAt(q.spots.filter(([x,z])=>Math.hypot(x-p.x,z-p.z)>.43),p,bodies)
      if(free&&send(p,free,0)){a.to=a.at;return false}
    }
    return true
  }
  function next(a) {
    if (a.walk.courtesy > 0) a.walk.courtesy -= fixed
    if (a.walk.route || s.t < a.until) return
    const j = role(a.id),
      k = a.at
    if (a.to) {
      arrived(a)
      return
    }
    if (a.mode === 'enter') {
      hold(a, 'indoors', 0)
      a.walk.hidden = true
      return
    }
    if (a.mode === 'chat') {
      a.chat = null
    }
    if (a.mode === 'leave') {
      a.look = lots[k][2]
    }
    if (a.mode === 'work') {
      a.preparing = false
      a.cargo = j.goods
      delete s.busy[k]
      a.parcel.legs.at(-1).left = s.t
      event('lift', a, k, j.goods)
      if (!go(a, j.to, 'carry')) hold(a, 'retry', 1.28)
      return
    }
    if (a.mode === 'unload') {
      if (!settle(a)) {
        hold(a, 'queue', 0.56)
        delete s.busy[k]
        return
      }
      delete s.busy[k]
      hold(a, 'greet', 1.06 + rnd() * 1.28)
      return
    }
    if (a.mode === 'watch' && s.party?.crowd.includes(a.id)) return
    if (a.mode === 'retry' && a.cargo) {
      if (!go(a, j.to, 'carry')) hold(a, 'retry', 1.07)
      return
    }
    if (a.cargo || (a.mode === 'queue' && available(a))) {
      if (s.busy[k] && s.busy[k] !== a.id) {
        a.until = s.t + 0.337
        return
      }
      const q = desk(a, k)
      const reach=q&&Math.hypot(a.walk.x - q.center[0],a.walk.z - q.center[1])
      if(q&&(reach>1.729||reach<1.495)) {
        const p = approach(a, k)
        if (p && send(a.walk, p, 0)) {
          a.to = k
          return
        }
        if (s.t - a.since < 3.5) {
          a.until = s.t + 0.31
          return
        }
        if (go(a, k, 'queue')) return
        a.until = s.t + 0.67
        return
      }
      if(q&&!handSpace(a,q)){a.until=s.t+.146;return}
      if (a.cargo) {
        s.busy[k] = a.id
        hold(a, 'unload', 1.53)
        return
      }
      if (k === j.from && reserve(a)) {
        s.busy[k] = a.id
        return
      }
      hold(a, 'wait', 1.812 + 2.735 * rnd())
      return
    }
    if (!available(a)) {
      if (a.mode !== 'indoors') returnHome(a)
      return
    }
    if (a.mode === 'wait' && k === j.from) {
      if ((j.need && !count(gets(j))) || count(keyOf(j)) + count(keyOf(j), 'inbound') >= capacity) {
        if (rnd() < 0.478 && go(a, k, 'browse', false)) return
        a.until = s.t + 1.613 + 2.671 * rnd()
        a.look += 0.399
        return
      }
      hold(a, 'queue', 0.37)
      return
    }
    if (a.mode === 'greet' && rnd() < 0.226 && go(a, k, 'browse', false)) return
    if (a.walk.hidden) {
      if (threshold(k, a)) {
        a.until = s.t + 0.636
        return
      }
      const p = exitAt(seatsOf(k), a.walk, bodies, 1.816)
      if (!p) {
        a.until = s.t + 0.429
        return
      }
      a.walk.x = p[0]
      a.walk.z = p[1]
      a.walk.a = lots[k][2]
      a.walk.hidden = false
      a.walk.gait = 0
      a.look = lots[k][2]
      hold(a, 'leave', 1.071)
      return
    }
    a.walk.hidden = false
    if (!go(a, j.from, 'toWork')) hold(a, 'rest', 1.07)
  }

  function finishParty(reason = null) {
    const a = s.party
    if (!a) return
    const p = parties[a.key]
    s.lastParty = {...a, finished: s.t, reason}
    if (!reason) {
      inc(a.key, 'partyCounts')
      event('finish', null, p.site, p.prop, null, a.key)
    }
    for (const id of a.crowd) {
      const guest = index[id]
      if (guest.mode === 'watch') hold(guest, 'rest', rnd() * 1.791 + 0.483)
      if (guest.mode === 'gather') {
        halt(guest.walk)
        hold(guest, 'rest', rnd() * 1.115 + 0.44)
      }
    }
    s.party = null
    s.nextParty = s.t + 38 + 21 * rnd()
    dirty = true
  }
  function schedule() {
    // A crowd may gather only after the associated goods actually arrived.
    // A big gathering owns the town-wide invitation until everybody disperses.
    const active = s.party
    if (active) {
      const p = parties[active.key],
        age = s.t - active.at
      if (
        (w.sky === 'wind' && docks.includes(p.site)) ||
        (['masks', 'daySweep'].includes(active.key) && ['wind', 'rain'].includes(w.sky)) ||
        p.who.every(id => !available(index[id]))
      ) {
        finishParty('close')
        return
      }
      if (active.phase === 'invite') {
        for (const id of p.who) {
          const a = index[id]
          if (
            active.crowd.includes(id) ||
            !available(a) ||
            a.cargo ||
            a.preparing ||
            s.busy[a.at] === id ||
            a.walk.hidden ||
            a.walk.route ||
            ['work', 'unload', 'enter', 'leave', 'chat'].includes(a.mode)
          )
            continue
          if (go(a, p.site, 'gather', false)) active.crowd.push(id)
        }
        const arrived = active.crowd.filter(id => index[id].mode === 'watch')
        if (arrived.length >= 2 && (arrived.length === p.who.length || age > 13.5)) {
          active.phase = 'show'
          active.started = s.t
          dirty = true
          const records = (s.played ??= {})
          records[active.key] = count(stationKey(p.site, p.prop), 'imports')
          event('perform', null, p.site, p.prop, arrived.length, active.key)
        } else if (age > 43.6) {
          finishParty('late')
          return
        }
      } else if (active.phase === 'show' && s.t - active.started > 11.39) {
        active.phase = 'closing'
        active.close = s.t
        dirty = true
      } else if (active.phase === 'closing' && s.t - active.close > 3.51) finishParty()
      return
    }
    if (s.t < s.nextParty) return
    const candidates = []
    for (const [key, p] of Object.entries(parties)) {
      if (p.site === posting?.place || (s.lastParty?.key === key && s.t < s.lastParty.finished + 83)) continue
      const source = stationKey(p.site, p.prop)
      if (
        count(source, 'imports') <= (s.played?.[key] || 0) ||
        p.who.filter(id => available(index[id])).length < 2
      )
        continue
      if (p.needs?.some(g => !count(stationKey(p.site, g), 'imports'))) continue
      if (key === 'starNight' && clockHour < 17 && clockHour > 6) continue
      if ((s.lastInvite[key] ?? -121) > s.t - 114) continue
      // Rain brings tea drinkers out. Theatre and windmill prefer calm skies.
      if (['daySweep', 'masks'].includes(key) && ['wind', 'rain'].includes(w.sky)) continue
      const bonus =
        (w.sky === 'rain' && key === 'teaBreak') ||
        (w.sky === 'feast' && key === 'masks') ||
        (w.sky === 'stars' && key === 'starNight')
          ? 0.73
          : 0
      candidates.push([key, rnd() + bonus + 0.24 / (count(key, 'partyCounts') + 1)])
    }
    if (!candidates.length) {
      s.nextParty = s.t + 2.34
      return
    }
    const key = candidates.sort((a, b) => b[1] - a[1])[0][0],
      p = parties[key]
    s.lastInvite[key] = s.t
    s.party = {key, at: s.t, crowd: [], phase: 'invite'}
    event('invite', null, p.site, p.prop, null, key)
  }
  function arriveUpdate(a, rail) {
    a.walk.loaded=!!a.cargo||a.mode==='unload'
    a.walk.counter=(a.mode==='unload'||(a.mode==='work'&&s.t-a.since<.986))
      ?desk(a,a.at)?.center:null
    if (a.walk.route && stride(a.walk, fixed, bodies, 1, rail)) arrived(a)
    if (!a.walk.route && a.mode !== 'indoors') {
      const k = lots[a.at]
      let yaw = a.look
      if (a.mode === 'work' || a.mode === 'unload' || a.mode === 'queue') {
        const [x, z] = desk(a, a.at)?.center || k
        yaw = Math.atan2(x - a.walk.x, z - a.walk.z)
      }
      if (a.mode === 'greet') yaw = k[2] + 0.372
      if (a.mode === 'watch') yaw = Math.atan2(k[0] - a.walk.x, k[1] - a.walk.z) + 0.223 * Math.sin(a.id + s.t)
      face(a.walk, yaw, fixed * 4.512)
      a.walk.gait = Math.max(0, a.walk.gait - fixed * 5.43)
    }
  }
  // A greeting is a shared pause between actual neighbours at a stop.
  // It never redirects a porter holding goods or a person on the clock.
  function encounters() {
    const pairs = (s.pairs ??= {})
    if (s.t < (s.nextChat || 0)) return
    const eligible = b =>
      !b.cargo &&
      !b.preparing &&
      !b.walk.hidden &&
      !b.walk.route &&
      ['wait', 'wander', 'greet', 'rest'].includes(b.mode) &&
      available(b)
    for (const a of agents) {
      if (!eligible(a) || (a.mode !== 'greet' && a.mode !== 'wander')) continue
      for (const b of agents) {
        if (b === a || b.at !== a.at || !eligible(b)) continue
        const key = [Math.min(a.id, b.id), Math.max(a.id, b.id)].join('.')
        if (s.t - (pairs[key]?.when ?? -148) < 57) continue
        const dx = b.walk.x - a.walk.x,
          dz = b.walk.z - a.walk.z,
          gap = Math.hypot(dx, dz)
        if (gap < 0.935 || gap > 2.297) continue
        const count = 1 + (pairs[key]?.count || 0)
        pairs[key] = {when: s.t, count, place:a.at}
        s.nextChat = s.t + 6.132
        for (const [o, other] of [
          [a, b],
          [b, a]
        ]) {
          o.chat = {with: other.id, first: o === a, count}
          o.look = Math.atan2(other.walk.x - o.walk.x, other.walk.z - o.walk.z)
          hold(o, 'chat', 2.792)
        }
        event('hello', a, a.at, role(a.id).goods, count, b.id)
        b.log.push(a.last)
        if (b.log.length > 5) b.log.shift()
        return
      }
    }
  }
  function doStep(rail) {
    s.step++
    s.t = s.step * fixed
    for (let i = s.orders.length - 1; i >= 0; i--) {
      const o = s.orders[i]
      if (s.t < o.at) continue
      s.orders.splice(i, 1)
      if (count(o.key) > 0) {
        inc(o.key, 'stock', -1)
        inc(o.key, 'purchases')
        const parcel = s.boxes[o.key].shift()
        parcel.used = s.t
        s.finished.push(parcel)
        if (s.finished.length > 21) s.finished.shift()
        const [site, goods] = o.key.split('/')
        event('take', null, site, goods, count(o.key), null, parcel.n)
      }
    }
    if (s.step % 7 === 0) schedule()
    if (s.step % 9 === 0) encounters()
    for (const a of agents) {
      next(a)
      arriveUpdate(a, rail)
    }
  }
  function sync(world, book, locals = [], stored = null, rail = null) {
    const reset = !s || run !== book || world.tick < (w?.tick ?? 0) || world.tick - (w?.tick ?? 0) > 3
    w = world
    run = book
    clockHour = clock(w)
    posting = w.street?.current
    core = locals
    if (reset) {
      timer = 0
      const ready = accept(stored)
      s = ready
        ? stored.book
        : {
            v: 4,
            t: 0,
            step: 0,
            eid: 0,
            drops: 0,
            stock: makeStock(),
            serial: 0,
            boxes: {},
            finished: [],
            inbound: {},
            consumed: {},
            imports: {},
            purchases: {},
            orders: [],
            busy: {},
            log: [],
            party: null,
            lastParty: null,
            lastInvite: {},
            partyCounts: {},
            nextParty: 12.48,
            rng: seeded(w.seed + '·' + w.tick)
          }
      if (!ready) for (const [k, n] of Object.entries(s.stock)) s.boxes[k] = Array.from({length: n}, fresh)
      agents = []
      bodies = core.slice()
      index = {}
      for (const j of workers) {
        const prior = ready ? stored.residents[j.id - 20] : null
        let a = {
          id: j.id,
          home: j.home,
          done: 0,
          log: [],
          cargo: null,
          preparing: false,
          at: j.from,
          mode: 'rest',
          look: 0,
          until: 0,
          since: 0
        }
        if (prior) {
          const {x, z, angle, target, hidden, distance, step, ...saved} = prior
          a = {
            ...saved,
            walk: Object.assign(walker(j.id, x, z, angle, j.speed), {
              hidden,
              distance,
              step,
              place: saved.to || saved.at
            })
          }
          if (target && !send(a.walk, target)) {
            a.to = null
            hold(a, a.cargo ? 'retry' : 'rest', 0.31)
          }
        } else {
          const awake = available(a),
            from = awake ? (j.id % 4 !== 1 ? j.from : j.to) : j.home
          const pos = seat(from, a, j.id % 3 === 0) || stops[from]
          a.walk = walker(j.id, ...pos, lots[from][2], j.speed)
          arriveBook(a, from)
          hold(a, awake ? (from === j.from ? 'queue' : 'rest') : 'indoors', rnd() * 2.567)
          a.walk.hidden = !awake
        }
        a.walk.canYield = () =>
          !a.to && !a.preparing && !a.cargo && ['wait', 'greet', 'rest', 'wander'].includes(a.mode)
        a.walk.onYield = () => {
          hold(a, 'browse', 0)
          a.to = a.at
        }
        agents.push(a)
        bodies.push(a.walk)
        index[a.id] = a
      }
      if(rail)dispatch(rail,bodies)
      if (!ready) for (let n = 0; n < Math.floor((5.13 + rnd() * 3.411) * PHYSICS_HZ); n++) doStep(rail)
    }
    bodies = core.concat(
      agents.map(a => a.walk),
      extra
    )
    dirty = true
    census()
  }
  function census() {
    activity = {}
    for (const a of agents) {
      const k = status(a.at)
      if (a.mode === 'work' || a.mode === 'unload') {
        k.work++
        k.open++
      }
      if (a.mode === 'indoors') k.home++
      if (a.mode === 'enter' || a.mode === 'leave') k.threshold = true
      if (a.mode === 'chat') k.talking = (k.talking || 0) + 1
      if (a.mode === 'watch' && s.party?.phase === 'show') k.show = true
      if (a.walk.route) status(a.to).walking++
    }
    for (const [id, p] of Object.entries(s.stock)) {
      const [k, g] = id.split('/')
      ;(status(k).goods ??= {})[g] = p
    }
    if (posting?.phase === 'open') {
      status(posting.place).warming = true
      status(posting.from).warming = true
    }
    dirty = false
  }
  function update(dt, rail = null) {
    timer += Math.max(0, Math.min(0.33, dt))
    while (timer >= fixed - 0.0000001) {
      doStep(rail)
      timer -= fixed
    }
    if (dirty) census()
  }
  function errors() {
    const notes = [],
      base = makeStock(),
      live = {},
      held = new Set()
    for (const a of agents) {
      const j = role(a.id),
        p = a.walk
      if (!canWalk(p.x, p.z)) notes.push(j.name + ' 离开路面')
      if (a.preparing && a.cargo) notes.push(j.name + ' 重复带货')
      if (a.cargo || a.preparing) live[keyOf(j)] = (live[keyOf(j)] || 0) + 1
      if (a.cargo && a.cargo !== j.goods) notes.push(j.name + ' 货物错误')
      if (a.mode === 'unload' && (!a.cargo || a.at !== j.to)) notes.push(j.name + ' 错投')
    }
    for (const [key, n] of Object.entries(s.stock)) {
      if (s.boxes[key]?.length !== n) notes.push(key + ' 货单与库存不符')
      if (
        !Number.isInteger(n) ||
        n < 0 ||
        n + count(key, 'inbound') > capacity ||
        (live[key] || 0) !== count(key, 'inbound')
      )
        notes.push(key + ' 货架占用错误')
      if (shops[key] && s.orders.filter(o => o.key === key).length !== n) notes.push(key + ' 收货单数量不符')
      if (n !== base[key] + count(key, 'imports') - count(key, 'consumed') - count(key, 'purchases'))
        notes.push(key + ' 账物不符')
    }
    for (const [k, i] of Object.entries(s.busy)) {
      if (held.has(i) || index[i].at !== k || !['work', 'unload'].includes(index[i].mode))
        notes.push(k + ' 交接冲突')
      held.add(i)
    }
    const ids = [
      ...s.finished,
      ...Object.values(s.boxes).flat(),
      ...agents.map(a => a.parcel).filter(Boolean)
    ].map(a => a.n)
    if (new Set(ids).size !== ids.length) notes.push('货单重复')
    if (s.party && new Set(s.party.crowd).size !== s.party.crowd.length) notes.push('重复入场')
    return notes
  }
  return {
    sync,
    update,
    checkpoint,
    errors,
    shelf,
    available,
    get actors() {
      return agents
    },
    get people() {
      return bodies
    },
    get book() {
      return s
    },
    get activity() {
      return activity
    },
    get index() {
      return index
    },
    obstacle(visitor) {
      extra = visitor ? [visitor] : []
      bodies = core.concat(
        agents.map(a => a.walk),
        extra
      )
    }
  }
}
