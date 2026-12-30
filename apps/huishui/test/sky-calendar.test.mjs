import test from 'node:test'
import assert from 'node:assert/strict'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {establish} from '../src/town/foreshore.mjs'
import {tideBox} from '../src/town/current.mjs'
import {TICK} from '../src/common.mjs'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {memoryIds,retention} from '../src/town/archive.mjs'
import {threads} from '../web/port/threads.js'

test('升级没有风信的旧镇，从这一刻开始记事，重启不会补造经历',t=>{
  const store=new Store(':memory:')
  t.after(()=>store.close())
  const run='upgrade-calendar'
  let now=startTime
  const load=()=>new TownService(store,()=>now,480,{key:''})
  let app=load()
  const j=begin({edition:3,at:now,seed:'拾光',circle:true,tz:480},app.archive.sink(run))
  advance(j,48*11+6)
  now=j.w.at
  assert.ok(!j.w.tidings)
  app.archive.set.run('live',run,0,JSON.stringify(j.w))
  const expected=new Journal(JSON.parse(JSON.stringify(j.w)),{event(){},frame(){}})
  const w=expected.w
  tideBox(w)
  w.edition=4
  establish(w)
  const check=()=>assert.deepEqual(JSON.parse(app.archive.get.get('live').body),JSON.parse(JSON.stringify(w)))
  for(let i=0;i<3;i++){
    app=load()
    app.beat()
    check()
  }
  now+=12*48*TICK
  app=load()
  app.beat()
  advance(expected,12*48)
  check()
})

// Cover absences longer than the rolling replay window. Restarts must retain
// evidence for displayed connections, not just the two counters on the map.
test('日常镇跨过 127 天，六次分段重启后与不停表的世界一致，旧关系可回看',t=>{
  const store=new Store(':memory:')
  t.after(()=>store.close())
  const run='calendar-test'
  let now=startTime
  const service=()=>new TownService(store,()=>now,480,{key:''})
  let app=service()
  const j=begin({at:startTime,seed:'时针和云海',circle:true,frontier:true,tz:480},app.archive.sink(run))
  app.archive.set.run('live',run,0,JSON.stringify(j.w))
  const expected=new Journal(structuredClone(j.w),{event(){},frame(){}})
  let days=0
  for(const lapse of [3,19,29,14,11,51]){
    now+=lapse*48*TICK
    days+=lapse
    app=service()
    for(let i=0;i<Math.ceil(lapse/14);i++){
      app.beat()
      const row=JSON.parse(app.archive.get.get('live').body)
      assert.equal(row.tick,48*(days-lapse+Math.min(lapse,14*(i+1))))
      assert.deepEqual(audit(row),[])
    }
    const snapshot=app.run('live')
    assert.equal(snapshot.behind,0)
    assert.equal(snapshot.town.tick,48*days)
    assert.equal(snapshot.run,run)
    assert.ok(!app.archive.get.get('lab'))
    advance(expected,48*lapse)
    const persisted=JSON.parse(app.archive.get.get('live').body)
    const uninterrupted=JSON.parse(JSON.stringify(expected.w))
    for(const k of Object.keys(uninterrupted))assert.deepEqual(persisted[k],uninterrupted[k],k)
  }
  const w=app.run('live').town
  const graph=threads(w)
  assert.equal(graph.routes(0).size,36)
  let old=0
  const frame=store.db.prepare('SELECT 1 ok FROM town_frames WHERE run=? AND tick=?')
  for(const d of graph.edges.values()){
    const v=app.archive.one(run,d.event)
    assert.ok(v,d.key)
    if(v.tick<w.tick-retention)old++
    assert.ok(frame.get(run,v.tick))
    if(d.type!=='neighbour'){
      assert.equal(v.type,'shopLit')
      assert.ok(v.crew.includes(d.b))
      if(d.type==='drawing')assert.ok(app.archive.one(run,v.prev[0]).actors.includes(d.a))
    }
  }
  assert.ok(old>0)
  for(const eid of memoryIds(expected.w))assert.ok(app.archive.one(run,eid),'lost '+eid)
  const keep=store.db.prepare('SELECT COUNT(1) AS n FROM town_frames WHERE run=?').get(run)
  assert.ok(keep.n<w.tick*.72 && keep.n>retention)
  const before=app.archive.get.get('live').body
  now-=48*TICK
  app.beat()
  assert.equal(app.archive.get.get('live').body,before)
})
