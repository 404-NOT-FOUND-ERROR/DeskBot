import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService, startTime, sampleSteps} from '../src/town/service.mjs'
import {begin, advance, audit, step} from '../src/town/engine.mjs'
import {facilities} from '../src/town/world.mjs'
import {outings, streetStep, takeStamp, invitation} from '../src/town/crossroads.mjs'
import {awareness, tideAction} from '../src/town/tide.mjs'
import {terraceCatalog} from '../src/town/terrace.mjs'
import {portFixture} from '../scripts/port-fixture.mjs'
import {findBatch} from '../web/port/guild.js'

function town(t) {
  const store = new Store(':memory:')
  t.after(() => store.close())
  const app = new TownService(store, () => startTime, 480, {key: ''})
  const run = (body, slot = 'lab', rid = randomUUID()) =>
    app.run(slot, {body, rid, expected: app.run(slot).revision})
  return {app, run}
}
function scene() {
  const j = advance(begin({at: startTime, tz: 480}), sampleSteps)
  return {...j.w, stations: facilities(j.w)}
}
test('保留旧演练里的苹果摊，接入后新活动才影响生活，回溯能回到接入之前', async t => {
  const {app, run} = town(t)
  const first = app.run('lab'),
    before = first.town.street.current
  assert.equal(first.town.street.linked, false)
  assert.equal(before.phase, 'open')
  const joined = run({op: 'joinStreet'})
  assert.equal(joined.town.street.current.separate, true)
  assert.equal(joined.town.street.current.opening, undefined)
  assert.equal(joined.town.eid, first.town.eid)
  assert.ok(joined.marks.some(m => m.id === joined.result.backup))
  assert.throws(() => run({op: 'joinStreet'}))
  assert.throws(() => run({op: 'nextNotice'}, 'live'))
  assert.throws(() => run({op: 'joinStreet'}, 'live'))
  const rid = randomUUID()
  const next = run({op: 'nextNotice'}, 'lab', rid)
  const dup = run({op: 'nextNotice'}, 'lab', rid)
  assert.equal(dup.duplicate, true)
  assert.equal(next.town.tick, dup.town.tick)
  assert.ok(next.result.ticks > 0 && next.result.ticks <= 96)
  assert.equal(next.town.street.current.phase, 'pack')
  assert.equal(run({op: 'advance', ticks: 1}).town.street.current.phase, 'carry')
  const opened = run({op: 'advance', ticks: 1}),
    fair = opened.town.street.current
  assert.deepEqual(
    fair.visitors,
    opened.town.people.filter(a => a.place === fair.place && a.action !== 'sleep').map(a => a.id)
  )
  assert.equal(fair.phase, 'open')
  assert.ok(fair.arrivals.length && fair.arrivals.every(i => fair.visitors.includes(i)))
  const lines = new Set()
  for (const p of opened.town.people) {
    const result = await app.ask('lab', {who: p.id, question: fair.title + '怎么样？'})
    const knows = await app.ask('lab', {who: p.id, question: '那天呢？', event: fair.opening})
    assert.equal(result.line, knows.line)
    if (fair.visitors.includes(p.id)) {
      assert.equal(result.event, fair.opening)
      lines.add(result.line)
    } else assert.equal(result.event, null)
  }
  assert.equal(lines.size, fair.visitors.length)
  const receipt = run({op: 'stamp', token: fair.token})
  assert.deepEqual(receipt.town.tide.memory, opened.town.tide.memory)
  assert.throws(() => run({op: 'stamp', token: fair.token}))
  const after = run({op: 'advance', ticks: 4}).town
  assert.equal(after.street.history.at(-1).opening, fair.opening)
  assert.equal(
    (await app.ask('lab', {who: fair.visitors[0], question: fair.title + '怎么样？'})).event,
    fair.opening
  )
  const back = run({op: 'restore', id: joined.result.backup})
  assert.notEqual(back.run, joined.run)
  assert.deepEqual(back.town.street, first.town.street)
  assert.deepEqual(back.town.tide.memory, first.town.tide.memory)
})

test('天气临时停航就不交货，缺货时开场最多补一份，盖章不会产生经历', () => {
  const j = begin({at: Date.parse('2026-04-12T12:00:00+08:00'), tz: 480}),
    w = j.w
  const [title, from, place, item, field, pack, story, after] = outings.catch
  const assign = () => {
    w.street.current = {
      id: 'catch',
      token: 1,
      title,
      from,
      place,
      item,
      field,
      pack,
      story,
      after,
      why: '换班',
      day: w.day,
      tick: w.tick - 2,
      until: w.tick + 4,
      phase: 'carry',
      prev: 1,
      visitors: []
    }
  }
  advance(j, 2)
  assign()
  w.stock[item] = 0
  w.sky = 'wind'
  assert.equal(invitation(w, w.people[0]), null)
  streetStep(j)
  assert.equal(w.street.current.phase, 'raincheck')
  assert.equal(w.street.postponed, 1)
  assert.equal(w.stock[item], 0)
  assert.throws(() => takeStamp(j, 1))
  w.sky = 'clear'
  assign()
  w.people[0].place = 'dock'
  w.people[0].action = 'stroll'
  w.people[1].place = 'dock'
  w.people[1].action = 'sleep'
  streetStep(j)
  const a = w.street.current
  assert.equal(a.topUp, 1)
  assert.equal(w.stock[item], 1)
  assert.ok(a.visitors.includes(0) && !a.visitors.includes(1))
  const e = j.events.find(t => t.id === a.opening)
  assert.equal(awareness(w, 0, e).how, '在场')
  assert.equal(awareness(w, 1, e), null)
  const before = w.eid
  takeStamp(j, a.token)
  assert.equal(w.eid, before)
  streetStep(j)
  assert.equal(w.stock[item], 1)
  assert.equal(w.street.restocked, 1)
  assert.equal(w.eid, before)
})

test('小院格子不能重叠，过期编辑不能写入，来访与读留言分开记', () => {
  const j = begin({at: startTime, tz: 480})
  const template = terraceCatalog.templates.tea
  assert.throws(() =>
    tideAction(j, {kind: 'yard', edit: 0, layout: {...template, items: [template.items[0], template.items[0]]}})
  )
  tideAction(j, {kind: 'yard', edit: 0, layout: template})
  assert.throws(() => tideAction(j, {kind: 'yard', edit: 0, layout: template}))
  const yard = j.w.tide.yard
  assert.ok(yard.edit)
  for (let n = 0; n < 48 * 28 && !yard.book.some(t => t.read); n++) step(j)
  assert.ok(yard.book.some(t => t.read && t.read > t.id && t.by !== 0))
  assert.deepEqual(audit(j.w), [])
})

test('实际房屋、树、货架和院子落地后 25 个门口相互可达，过桥不踏水', async () => {
  const {map, paths} = await portFixture()
  const {spans} = await import('../web/port/terrain.js')
  map.placePatio(terraceCatalog.templates.tea.items)
  paths.refreshPaths()
  const keys = Object.keys(map.buildingsAll)
  assert.equal(keys.length, 25)
  assert.equal(spans.length, 14)
  for (const bridge of spans)
    for (let i = 0; i < 101; i++) {
      const p = bridge.point((i * bridge.len) / 100)
      assert.ok(map.canWalk(...p), bridge.name + ' ' + i)
      assert.ok(Number.isFinite(map.floor(...p)))
    }
  assert.ok(map.floor(...map.stops.belfry) > map.floor(...map.stops.dock) + 2.4)
  for (const a of keys) {
    const group=map.spots(a,15)
    assert.ok(group.length>=12, a+' must host the entire household')
    assert.deepEqual(group.slice(0,12),map.spots(a,12))
    for (const [i,seat] of group.entries()){
      assert.ok(map.canWalk(...seat) && !map.veranda(...seat,.29),a+' '+i)
      assert.ok(group.slice(0,i).every(q=>Math.hypot(q[0]-seat[0],q[1]-seat[1])>1.22))
      if(Math.hypot(seat[0]-map.stops[a][0],seat[1]-map.stops[a][1])<.01)continue
      const p=paths.journey(map.stops[a],seat)
      assert.ok(p && p.p.every((v,k)=>!k||paths.clearWay(p.p[k-1],v)),a+' '+i)
    }
    for (const b of keys) {
      if (a === b) continue
      const p = paths.journey(map.stops[a], map.stops[b])
      assert.ok(p && p.p.every((v, i) => !i || paths.clearWay(p.p[i - 1], v)), a + ' > ' + b)
    }
  }
  const spots = Object.keys(map.sites).map(k => map.spots(k, 12))
  for (const a of spots)
    for (const b of spots)
      for (let i = 0; i < 12; i++) {
        const p = paths.journey(a[i], b[(i + 1) % 12])
        assert.ok(p && p.p.every((v, j) => !j || paths.clearWay(p.p[j - 1], v)))
      }
  map.placePatio([])
  paths.refreshPaths()
})
test('两位行人从核心与外岛同时出发，17 条相向路线各自走到对面', async () => {
  const {map, traffic} = await portFixture()
  const {entrances} = await import('../web/port/districts.js')
  for (const [k, q] of Object.entries(entrances)) {
    const a = traffic.walker(11, ...map.paths.square),
      b = traffic.walker(32, ...q)
    const group = [a, b]
    assert.ok(traffic.send(a, q) && traffic.send(b, map.paths.square))
    for (let f = 0; f < 1850 && (a.route || b.route); f++) {
      for (const o of group) traffic.stride(o, 1 / 30, group)
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.68, k)
    }
    assert.ok(!a.route && !b.route, k)
    assert.ok(
      Math.hypot(a.x - q[0], a.z - q[1]) < 1.06 &&
        Math.hypot(b.x - map.paths.square[0], b.z - map.paths.square[1]) < 1.06,
      k
    )
  }
})
test('麦子由同一批货经过四次交接，货架限量、独占工位、中途刷新都能查账', async () => {
  const {shift, workers, parties} = await portFixture()
  const data = scene(),
    s = shift()
  s.sync(data, 'local')
  let loaf = null,
    saved = 0,
    seen = 0
  for (let i = 0; i < 1800; i++) {
    s.update(0.2)
    assert.deepEqual(s.errors(), [])
    if (!(i % 113)) {
      const cp = JSON.parse(JSON.stringify(s.checkpoint()))
      const t = shift()
      t.sync(data, 'local', [], cp)
      assert.equal(t.book.step, s.book.step)
      assert.deepEqual(t.book.boxes, s.book.boxes)
      t.update(0.3)
      assert.deepEqual(t.errors(), [])
      saved++
    }
    if (s.book.party?.phase === 'show') {
      const p = parties[s.book.party.key]
      assert.ok(s.book.imports[p.site + '/' + p.prop])
      for (const g of p.needs || []) assert.ok(s.book.imports[p.site + '/' + g])
      assert.ok(s.book.party.crowd.filter(id => s.index[id].mode === 'watch').length >= 2)
      seen++
    }
    const item = s.book.finished.find(p => p.legs.length === 4 && p.legs[0].who === 20)
    if (item && !loaf) {
      const b = findBatch({residents: s.actors, stage: s.book}, item.n)
      assert.equal(b.state, 'done')
      loaf = b.parcel
    }
  }
  assert.ok(seen > 0 && saved >= 10)
  assert.equal(workers.length, 24)
  assert.deepEqual(
    loaf.legs.map(q => q.who),
    [20, 21, 22, 23]
  )
  assert.deepEqual(
    loaf.legs.map(q => q.goods),
    ['grain', 'flour', 'bun', 'bun']
  )
  for (const [i, leg] of loaf.legs.entries()) {
    assert.ok(leg.since < leg.left && leg.left < leg.dropped)
    if (i) assert.ok(loaf.legs[i - 1].dropped <= leg.since)
  }
  for (const bad of [
    c => {
      c.book.orders = null
    },
    c => {
      c.book.stock['oven/flour'] = 22
    },
    c => {
      c.residents[0].angle = null
    },
    c => {
      c.book.finished = [{}]
    },
    c => {
      c.tick++
    }
  ]) {
    const corrupt = JSON.parse(JSON.stringify(s.checkpoint()))
    bad(corrupt)
    const t = shift()
    t.sync(data, 'local', [], corrupt)
    assert.ok(t.book.t < 10)
    assert.deepEqual(t.errors(), [])
  }
})
test('大风停航、夜班守灯和复工在共用日程下独立运行', async () => {
  const {shift} = await portFixture(),
    s = shift()
  const w = scene(),
    snap = (h, sky, tick) => {
      const data = {...w, at: Date.parse('2026-04-12T' + h + ':00:00+08:00'), tick, sky}
      s.sync({...data, stations: facilities(data)}, 'local')
    }
  snap('16', 'wind', 0)
  for (const i of [32, 33, 34, 36, 37]) assert.equal(s.available(s.index[i]), false)
  snap('16', 'clear', 1)
  assert.ok(s.available(s.index[32]))
  snap('23', 'clear', 14)
  for (const i of [35, 42, 43]) assert.ok(s.available(s.index[i]))
  assert.equal(s.available(s.index[20]), false)
  for (let i = 0; i < 380; i++) s.update(0.2)
  assert.deepEqual(s.errors(), [])
  assert.ok(s.book.imports['beacon/wick'])
})
test('一间房子只留最近三天的新物件，遇上取消或回溯不会显示未来的东西', async () => {
  const {f} = await portFixture()
  const {lastOuting, keepsign} = await import('../web/port/keepsigns.js')
  const {group, clear} = await import('../web/port/form.js')
  for (const [id, [title, from, place]] of Object.entries(outings)) {
    const event = {title, id, from, place, open: 20, phase: 'open'}
    const w = {tick: 21, street: {history: [], current: event}}
    assert.equal(lastOuting(w, place), event)
    const g = group(f.houses[place])
    keepsign(g, event)
    assert.ok(g.children.length > 0)
    clear(g)
    g.parent?.remove(g)
    w.street = {history: [event], current: null}
    for (const tick of [19, 164]) {
      w.tick = tick
      assert.equal(lastOuting(w, place), null)
    }
    w.tick = 31
    event.canceled = true
    assert.equal(lastOuting(w, place), null)
  }
})

test('十三扇收货窗与送货终点一一对应，取货要等前一篮收完，不能凭空多一笔', async () => {
  const {shift, workers} = await portFixture()
  const {takenBy, keyOf, role} = await import('../web/port/guild.js')
  const {shops, arrival} = await import('../web/port/receipt.js')
  const windows = workers.map(keyOf).filter(k => !takenBy.has(k))
  assert.equal(windows.length, 13)
  assert.deepEqual(new Set(windows), new Set(Object.keys(shops)))
  const received = new Set(),
    w = scene(),
    previous = new Map()
  for (const hour of ['15', '23']) {
    const s = shift()
    const d = {...w, sky: 'clear', at: Date.parse('2026-04-16T' + hour + ':00:00+08:00')}
    d.stations = facilities(d)
    s.sync(d, hour)
    let last = 0
    for (let i = 0; i < 1200; i++) {
      s.update(0.2)
      if (last === s.book.eid) continue
      const view = {residents: s.actors, stage: s.book}
      for (const tx of s.book.log) {
        if (tx.id <= last || tx.kind !== 'take') continue
        const b = findBatch(view, tx.parcel)
        assert.equal(b.state, 'done')
        const end = b.parcel.legs.at(-1)
        const key = keyOf(role(end.who)),
          timing = hour + key
        assert.ok(end.dropped <= tx.t && tx.t === b.parcel.used)
        assert.ok(!previous.has(timing) || tx.t - previous.get(timing) > 4.64)
        previous.set(timing, tx.t)
        const receipt = arrival(b, s.book, d, k => k)
        assert.equal(receipt.shop, shops[key])
        assert.ok(receipt.taking)
        assert.equal(receipt.text, shops[key][1])
        received.add(key)
      }
      last = s.book.eid
    }
    const bad = structuredClone(s.checkpoint())
    bad.book.orders.push({key: 'inn/bun', at: bad.book.t + 3})
    const t = shift()
    t.sync(d, hour, [], bad)
    assert.ok(t.book.t < 10)
  }
  assert.deepEqual(received, new Set(windows))
})

test('跟拍遇到风浪、歇业或夜班，画面给出的原因和实际能否出工一致', async () => {
  const {shift, workers, role} = await portFixture()
  const {waiting, arrival} = await import('../web/port/receipt.js')
  const s = shift(),
    w = scene()
  let tick = 0
  for (const hour of ['00', '06', '09', '12', '16', '19', '23'])
    for (const sky of ['clear', 'wind']) {
      const d = {...w, tick: tick++, sky, at: Date.parse('2026-04-16T' + hour + ':00:00+08:00')}
      d.stations = facilities(d)
      s.sync(d, 'weather')
      for (const j of workers) {
        assert.equal(!!waiting(j, d, k => k), !s.available(s.index[j.id]), j.name + ' ' + hour + ' ' + sky)
      }
      if (sky === 'wind' && hour === '16')
        assert.match(
          waiting(role(32), d, k => k),
          /风浪/
        )
      if (hour === '23') {
        const b = {state: 'shelf', parcel: {legs: [{who: 20}]}}
        const info = arrival(b, s.book, d, k => k)
        assert.ok(info.closed)
        assert.match(info.text, /布谷.*6 时/)
      }
    }
})

test('六座跨岛桥两侧的桥头铺平，栈桥和小院两边不出现高度突变', async () => {
  const {map} = await portFixture()
  const {spans} = await import('../web/port/terrain.js')
  for (const bridge of spans) {
    for (let lane = -23; lane <= 23; lane++) {
      const offset = (lane / 23) * (bridge.r - 0.4)
      for (const start of [0, bridge.len]) {
        const direction = start ? -1 : 1
        const bank = bridge.point(start - 0.191 * direction, offset)
        const plank = bridge.point(start - 0.189 * direction, offset)
        assert.ok(Math.abs(map.floor(...bank) - map.floor(...plank)) < 0.004, bridge.name + ' ' + lane)
      }
    }
  }
  for (const [x, z] of [
    [36.372, 4.481],
    [36.372, 3.55],
    [-4.76, 9.3],
    [-6.721, 9.3],
    [-2.12, 8.36],
    [5.08, 8.36],
    [6.25, 10.45]
  ]) {
    assert.ok(Math.abs(map.floor(x - 0.001, z) - map.floor(x + 0.001, z)) < 0.035, x + ',' + z)
  }
})


test('轮班伙伴过街时能读到车身，刷新后电车只能从空站台发车',async()=>{
  const {shift,traffic,map}=await portFixture()
  const {circuit}=await import('../web/port/ranges.js')
  const {service,dispatch,blocked,advanceRail,stopsAt}=await import('../web/port/tramline.js')
  const line=service(), data=scene(), worker=shift()
  const occupied=stopsAt.slice(0,3).map(s=>{const [x,z]=circuit(s);return {x,z}})
  dispatch(line,occupied)
  assert.ok(occupied.every(p=>!blocked(line,p.x,p.z,.418)))
  assert.ok(line.trams.every(t=>Number.isFinite(t.s)))
  const rail=service()
  worker.sync(data,'斜穿轨道',[],null,rail)
  const a=worker.index[25]
  // Replicate a tram halted at the north crossing for passing sheep.
  rail.trams[0].s=0
  const [x,z,yaw]=circuit(rail.trams[0].s)
  const side=d=>[x+d*Math.cos(yaw),z-d*Math.sin(yaw)]
  const start=side(-2.755),goal=side(2.573)
  assert.ok(map.canWalk(...start)&&map.canWalk(...goal))
  Object.assign(a.walk,{x:start[0],z:start[1],a:yaw+Math.PI/2,hidden:false})
  assert.ok(traffic.send(a.walk,goal,0))
  a.mode='homeward'
  a.to=a.home
  let travelled=0
  while(a.walk.route&&travelled<420){
    advanceRail(rail,1/30,worker.people)
    worker.update(1/30,rail)
    travelled++
    assert.ok(!blocked(rail,a.walk.x,a.walk.z,0))
  }
  assert.ok(travelled>60&&travelled<420)
  assert.ok(Math.hypot(a.walk.x-goal[0],a.walk.z-goal[1])<1.06)
})
