import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {begin,step,advance,audit} from '../src/town/engine.mjs'
import {awareness} from '../src/town/tide.mjs'
import {Journal} from '../src/town/world.mjs'
import {shopPins} from '../src/town/showcases.mjs'
import {recipes} from '../src/town/catalog.mjs'
import {workers,role,shiftOpen} from '../web/port/guild.js'
import {streets,shopOf,ateliers,briefs} from '../web/port/shopbook.js'
const fresh=(seed='铃铛店')=>begin({at:startTime,seed,circle:true})
const setup=t=>{
  const store=new Store(':memory:')
  t.after(()=>store.close())
  const app=new TownService(store,()=>startTime,480,{key:''})
  const send=(body,rid=randomUUID(),slot='lab')=>app.run(slot,{body,rid,expected:app.run(slot).revision})
  return {app,send,store}
}

test('八家店覆盖全部 24 位轮班街坊，时间与有记录的来信、画稿、灯座一致',()=>{
  assert.deepEqual(streets.flatMap(k=>ateliers[k].staff).sort((a,b)=>a-b),workers.map(o=>o.id))
  for(const j of workers)assert.ok(briefs[j.id].every(Boolean))
  const j=fresh('倾月港'),w=j.w,exhibits=new Set(),partners=new Set(),makers=new Set(),work=new Set()
  let consumed=0,skipped=0,recoveries=0
  for(let i=0;i<48*90;i++){
    step(j)
    const m=w.windows
    for(const v of j.events.slice(consumed)){
      if(!v.window)continue
      assert.ok(ateliers[v.window])
      assert.ok(v.actors.every(i=>w.people[i]))
      assert.ok(v.crew.every(n=>shopOf(n)===v.window))
      if(v.type==='shopRead'||v.type==='shopSketch'){
        assert.equal(v.actors.length,1)
        assert.deepEqual(awareness(w,v.actors[0],v).how,'在场')
        assert.ok(!w.people.some(p=>p.id!==v.actors[0]&&awareness(w,p.id,v)))
      }
      if(v.type==='shopLater')skipped++
      if(v.type!=='shopLit')continue
      const q=m.displays[v.window],hour=new Date(v.at+480*60000)
      const h=hour.getUTCHours()+hour.getUTCMinutes()/60
      assert.ok(shiftOpen(role(q.partner),h)&&shiftOpen(role(q.writer),h))
      assert.equal(q.lit,v.id)
      assert.deepEqual(awareness(w,q.by,v).how,'公告')
      const keys=['post','read','work','ready','sketch','lit']
      const facts=keys.map(key=>j.events[q[key]-1])
      assert.deepEqual(facts.map(e=>e.type),['shopPost','shopRead','start','ready','shopSketch','shopLit'])
      for(let n=1;n<facts.length;n++)assert.ok(facts[n].prev.includes(facts[n-1].id),keys[n])
      assert.ok(q.ready<q.sketch&&q.sketch<q.lit&&q.post<q.read)
      assert.ok(facts[3].tick>facts[1].tick&&facts[3].tick<=q.until&&q.stamp<=facts[5].tick)
      assert.equal(facts[2].item,facts[3].item)
      assert.equal(facts[3].item,q.own)
      assert.equal(recipes[q.own].field,q.field)
      assert.ok(q.motif&&q.message.includes(q.motif))
      assert.ok(!work.has(q.ready))
      work.add(q.ready)
      exhibits.add(q.shop)
      partners.add(q.writer)
      makers.add(q.by)
      if(q.prior)recoveries++
    }
    consumed=j.events.length
    if(i%24===0)assert.deepEqual(audit(w),[])
  }
  assert.equal(exhibits.size,8)
  assert.equal(partners.size,workers.length)
  assert.equal(makers.size,w.people.length)
  assert.ok(recoveries>0&&w.windows.lit!==90)
  assert.equal(skipped,w.windows.held)
  assert.equal(w.windows.lit,work.size)
  const list=Object.values(w.windows.crew),by=f=>list.reduce((sum,x)=>sum+x[f],0)
  assert.equal(by('sent'),w.windows.planned)
  assert.equal(by('built'),by('helps'))
  assert.equal(by('built'),work.size)
  assert.ok(w.windows.history.length<=14&&w.windows.pending.length<=5)
  for(const id of shopPins(w))if(id)assert.equal(j.events[id-1].id,id)
})
test('同一班人要等画稿。遇风延后，沿用旧布置的日子不冒出新灯',()=>{
 const j=fresh(),w=j.w
 let q
 for(let i=0;i<48*6&&!q;i++){
   step(j)
   q=w.windows.pending.find(t=>t.phase==='posted')
 }
 assert.ok(q)
 while(w.tick<q.stamp-1)step(j)
 let n=0
 // Force wind during eligible shifts only. The project and its reply
 // were produced by residents under ordinary rules before this point.
 while(!q.wind&&!q.closed&&n++<48){
   if(new Date(w.at+480*60000).getUTCHours()===23&&new Date(w.at).getUTCMinutes()===30){
     w.policy={...w.policy,market:0,rain:-999}
   }
   w.sky='wind';step(j)
 }
 assert.ok(q.wind)
 assert.equal(q.lit,undefined)
 assert.ok(w.windows.pending.some(t=>t.post===q.post))
 for(let i=0;i<48*3&&!q.closed;i++)step(j)
 assert.equal(q.phase,'lit')
 assert.equal(w.windows.displays[q.shop].edition,q.edition)
})
test('迟交的草稿不点灯，下一次决定可以接别的活',()=>{
 const j=fresh()
 let q
 for(let i=0;i<288&&!q;i++){
   step(j);q=j.w.windows.pending.find(l=>l.phase==='read')
 }
 assert.ok(q)
 q.until=j.w.tick
 for(let i=0;i<80&&!q.closed;i++)step(j)
 assert.equal(q.phase,'later')
 assert.ok(q.later)
 assert.equal(q.lit,undefined)
 assert.ok(!j.w.windows.pending.some(t=>q.post===t.post))
 assert.deepEqual(audit(j.w),[])
})
test('挂灯以后可以回到原来的时刻。重试、读档、私信与日常镇各守边界',async t=>{
 const {app,send}=setup(t)
 const old=app.run('lab')
 assert.equal(old.town.windows,undefined)
 const rid=randomUUID(),a=send({op:'nextWindow'},rid)
 const q=a.town.windows.displays[a.result.shop]
 assert.ok(q.lit&&a.result.ticks>0&&a.result.ticks<=240)
 const again=send({op:'nextWindow'},rid)
 assert.ok(again.duplicate)
 assert.deepEqual(again.town.windows,a.town.windows)
 assert.throws(()=>send({op:'nextWindow'},randomUUID(),'live'),/当地时间/)
 const self=await app.ask('lab',{who:q.by,question:'谁给你寄过橱窗约稿？'})
 assert.equal(self.event,q.sketch)
 assert.ok(self.line.includes(q.motif))
 const other=(q.by+2)%12
 const unknown=await app.ask('lab',{event:q.read,who:other,question:'你收过信吗？'})
 assert.equal(unknown.event,null)
 const bulletin=await app.ask('lab',{event:q.lit,who:other,question:'谁挂的灯？'})
 assert.ok(bulletin.line.includes('告示'))
 const back=send({op:'restore',id:a.result.backup})
 assert.equal(back.town.tick,old.town.tick)
 assert.equal(back.town.windows,undefined)
 const repeat=send({op:'nextWindow'})
 assert.deepEqual(repeat.town.windows,a.town.windows)
})
test('读信之后中断，重新打开仍沿用同一封信、同一个搭档和相同画稿',()=>{
 const j=fresh()
 for(let i=0;i<288&&!j.w.windows?.pending.some(q=>q.read);i++)step(j)
 const copy=new Journal(JSON.parse(JSON.stringify(j.w)))
 advance(j,48*7)
 advance(copy,48*7)
 assert.ok(j.w.windows.lit)
 assert.deepEqual(j.w.windows,copy.w.windows)
 assert.deepEqual(j.w.circle,copy.w.circle)
 assert.equal(j.w.eid,copy.w.eid)
})
