import test from 'node:test'
import assert from 'node:assert/strict'
import { digest, TICK, DAY, HOUR, day, hour } from '../src/common.mjs'
import { initWorld, advanceWorld, enterRegion, memory, signal, options, wishAction } from '../src/life.mjs'
import { presets, generateProfile, validateProfile, availability } from '../src/worlds.mjs'
import { LAB_START as base, compare } from '../src/app.mjs'
test('三个地方各自连续生活 90 天，选择和证据可回放',()=>{
  const logs=[]
  for(const profile of Object.values(presets)){
    const w=initWorld(base,{profile}),t0=w.at
    const copy=structuredClone(w)
    for(let i=0;i<90*48;i++){
      advanceWorld(w,w.at+TICK)
      const g=w.project
      assert.ok(w.energy>=0&&w.energy<=100)
      assert.ok(w.people.every(x=>x.stock>=0))
      const occupants=w.people.filter(f=>f.task==='使用'+w.p.machine)
      assert.ok(occupants.length+Number(w.action==='work')<=w.p.slots)
      assert.equal(w.totals.promises,w.totals.kept+w.totals.missed+(w.promise?1:0))
      if(w.action==='work'){
        assert.ok(hour(w.at,480)>=profile.open&&hour(w.at,480)<profile.close)
        assert(g.preparedAt&&g.phase!=='collect')
      }
      if(g)assert.ok(w.inventory.length<=g.needed)
      for(const e of w.events.slice(-2))assert(e.at<=w.at)
    }
    advanceWorld(copy,t0+90*DAY)
    assert.equal(digest(w),digest(copy))
    assert.ok(w.totals.completed>=15&&w.totals.failed>0&&w.totals.kept>5)
    assert.ok(w.history.length>0&&w.room.length>0)
    assert.equal(w.wishes.length,1)
    const x=w.wishes[0]
    assert.ok(x.proof.length>=2&&new Set(x.proof.map(t=>day(t.at,w.tz))).size>1)
    assert.ok(x.proof.every(e=>e.at<=x.at&&e.trace.some(y=>y.line.includes(e.obj))))
    logs.push([w.totals.completed,w.totals.spoiled])
  }
  assert.equal(logs[0][1],0)
  assert.ok(logs[2][1]>0)
  assert.notEqual(logs[0][0],logs[1][0])
})
test('慢慢生活、整段快进以及关闭再打开得到同一个结果',()=>{
  const w=initWorld(base+216789,{seed:'busy'}),x=structuredClone(w),z=structuredClone(w)
  for(let i=1;i<=48*20;i++)advanceWorld(w,w.birth+i*TICK)
  advanceWorld(x,w.birth+20*DAY)
  advanceWorld(z,w.birth+3*DAY)
  const r=JSON.parse(JSON.stringify(z))
  advanceWorld(r,w.birth+20*DAY)
  assert.equal(digest(w),digest(x));assert.equal(digest(w),digest(r))
})
test('可预测的反事实，没有修改原来的居民',()=>{
  const w=initWorld(base)
  const hash=digest(w),same=compare(w,'same'),other=compare(w,'bench',168)
  assert.equal(same.a.hash,same.b.hash)
  assert.equal(same.divergence,null)
  assert.notEqual(other.a.hash,other.b.hash)
  assert.ok(other.divergence)
  assert.equal(digest(w),hash)
})
test('天气影响实际时间窗口，随机地区能往返校验',()=>{
  assert(!availability(presets.harbor,12,0,'wind').ok)
  assert(availability(presets.orbit,15,2,'meteor').ok)
  assert.equal(availability(presets.garden,15,2,'rain').gain,2)
  assert(!availability(presets.garden,15,2,'clear').ok)
  for(let i=0;i<12;i++){
    const p=generateProfile('seed-'+i)
    assert.deepEqual(validateProfile(p),p)
    assert.deepEqual(generateProfile('seed-'+i),p)
    const w=initWorld(base,{profile:p})
    advanceWorld(w,base+30*DAY)
    assert(w.totals.completed>0,p.name)
  }
  for(const changes of [{name:'<script>'},{locals:['a','a','b']},{close:4},{width:10},{fresh:1}]){
    assert.throws(()=>validateProfile({...presets.harbor,...changes}))
  }
})
test('未授权不能记便笺，读完只影响倾向，改正和遗忘后原文不残留',()=>{
  const w=initWorld(base)
  assert.throws(()=>signal(w,{kind:'message',text:'秘密',track:'peach'},base))
  const r=signal(w,{kind:'message',text:'秘密',track:'peach',consent:true},base)
  advanceWorld(w,base+2*DAY)
  assert.ok(w.events.some(x=>x.ref===r.ref&&x.type==='read'&&!x.share))
  memory(w,{op:'memory.edit',id:r.ref,text:'已修改'})
  assert(!JSON.stringify(w).includes('秘密'))
  memory(w,{op:'memory.forget',id:r.ref})
  assert(!JSON.stringify(w).includes('已修改'))
  assert(!w.inbox.some(x=>x.ref===r.ref))
})
test('延后与拒绝愿望不阻断自己的生活，换地区带走同一段往事',()=>{
  const w=initWorld(base)
  advanceWorld(w,base+20*DAY)
  const wish=w.wishes[0]
  const n=w.totals.completed
  wishAction(w,{id:wish.id,decision:'later'},w.at)
  advanceWorld(w,base+45*DAY)
  assert(w.totals.completed>n+3);assert.equal(w.wishes.length,1)
  wishAction(w,{id:wish.id,decision:'declined'},w.at)
  advanceWorld(w,base+80*DAY)
  assert.equal(w.wishes.filter(x=>x.track===wish.track).length,1)
  while(w.promise)advanceWorld(w,w.at+TICK)
  const old=digest(w.history)
  enterRegion(w,presets.garden)
  assert.equal(old,digest(w.history));assert.equal(w.p.art,'garden')
  advanceWorld(w,w.at+7*DAY)
  assert.ok(w.history.some(x=>x.region===presets.garden.name))
})
