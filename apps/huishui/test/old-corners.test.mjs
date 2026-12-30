import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {begin,step,audit} from '../src/town/engine.mjs'
import {awareness} from '../src/town/tide.mjs'
import {cornerPins} from '../src/town/corners.mjs'
import {customs,cornerPages,inWindow,findCorner,atWork,duetOf} from '../web/port/traditions.js'
import {recordMeeting,feeling} from '../src/town/kinship.mjs'
const fresh=()=>begin({at:startTime,seed:'鹿眠',circle:true},{frame:()=>{}})

test('三次实际赴约才能做好作品，路人的灵感来自本人后来路过，不会凭空跨人、跨地点',()=>{
 const j=fresh(),w=j.w
 const made=new Set(),kinds=new Set(),makers=new Set(),expired=new Set(),visitors=new Set(),used=new Set(),attempts=new Set()
 const tested=new Set()
 let n=0
 // Cover a full cycle of seasonal commitments, including a storm-cancelled appointment.
 for(let i=0;i<48*365;i++){
   step(j)
   const rows=j.events.slice(n)
   n=j.events.length
   for(const e of rows){
     if(!e.scenelet)continue
     const {k,id,n}=e.scenelet,task=findCorner(w,id),v=customs[k]
     assert.equal(task.k,k)
     assert.equal(e.place,v.place)
     assert.ok(v)
     if(n<3){
       assert.equal(e.type,'meet')
       assert.equal(task.visits[n].id,e.id)
       assert.equal(task.visits.length,n+1)
       assert.deepEqual(new Set(e.actors),new Set([task.a,task.b]))
       assert.ok(e.title.includes(v.steps[n][0]))
       assert.ok(e.story.includes(v.steps[n][2]))
       assert.ok(atWork(w,task))
       assert.equal(duetOf(w,task.a,task.b).id,id)
       assert.ok(e.actors.every(i=>w.people[i].place===v.place&&w.people[i].action==='meet'))
       if(n)assert.ok(e.prev.includes(task.visits[n-1].id))
       if(n===2){
         assert.ok(inWindow(w,task))
         assert.equal(task.done,e.id)
         assert.ok(task.dayEnd>=task.day+2)
         assert.equal(new Set(task.visits.map(t=>t.day)).size,3)
         assert.ok(task.visits.every(r=>r.id>task.id&&j.events[r.id-1].bond.arrived.every(Boolean)))
         kinds.add(k);made.add(task.id);makers.add(task.a);makers.add(task.b)
       }else assert.ok(!inWindow(w,task))
     }else {
       assert.equal(e.type,'cornerLook')
       const who=task.guest
       assert.deepEqual(e.actors,[who])
       assert.ok(who!==task.a&&who!==task.b)
       assert.ok(e.prev.includes(task.done)&&inWindow(w,task))
       assert.equal(w.people[who].place,e.place)
       assert.ok(e.tick>=task.visits[2].tick+4)
       assert.equal(awareness(w,who,e).how,'在场')
       assert.ok(!visitors.has(task.id))
       visitors.add(task.id)
     }
   }
   for(const t of cornerPages(w)){
     if(t.setAside){
       assert.ok(!t.done&&!t.readerEvent)
       assert.ok(!inWindow(w,t))
       expired.add(t.id)
     }
     if(!tested.has(t.id)){
       const first=j.events[t.id-1],cause=j.events[t.cause-1]
       assert.equal(first.type,'offer')
       assert.ok(first.prev.includes(t.cause)&&cause.actors.includes(t.a)&&cause.actors.includes(t.b))
       if(t.via){
         const read=j.events[t.via-1]
         assert.ok(first.prev.includes(t.via))
         assert.ok(read.actors[0]===t.a||read.actors[0]===t.b)
         assert.equal(read.type,'cornerLook')
         assert.notEqual(read.scenelet.k,t.k)
         assert.equal(customs[t.k].field,read.field)
         assert.ok(!used.has(t.via));used.add(t.via)
       }
       tested.add(t.id)
     }
     for(const r of t.tries)if(r.result){
       const e=j.events[r.result-1]
       assert.ok(e.prev.includes(r.book))
       assert.equal(e.type,r.met?'meet':'miss')
       if(!r.met){
         attempts.add(e.id)
         assert.ok(!t.visits.some(q=>q.id===r.result)&&!e.scenelet)
       }
     }
   }
   if(i%21===0)assert.deepEqual(audit(w),[])
 }
 assert.equal(makers.size,12)
 assert.equal(tested.size,w.corners.begun)
 assert.equal(used.size,w.corners.shared)
 assert.equal(expired.size,w.corners.letGo)
 assert.equal(made.size,w.corners.finished)
 assert.equal(visitors.size,w.corners.witnesses)
 assert.deepEqual([...kinds].sort(),Object.keys(customs).sort())
 assert.ok(used.size&&expired.size&&attempts.size)
 assert.ok(w.corners.working.length<=5&&w.corners.pages.length<=16)
 for(const id of cornerPins(w))if(id)assert.equal(j.events[id-1].id,id)
})
test('普通买卖建立基础信任。深交要靠守约，爽约只由实际等过的人记账',()=>{
 const w=fresh().w
 let num=0
 const event=(type,extra={})=>{
   const id=++num
   recordMeeting(w,{type,actors:[0,1],id,day:1,tick:id,place:'oven',prev:[],bond:{a:0,b:1,d:1,...extra}})
 }
 for(let i=0;i<100;i++)event('trade')
 const a=feeling(w,0,1),b=feeling(w,1,0)
 assert.ok(a.trust>0&&a.trust<20&&a.trust===b.trust)
 const first=a.trust
 event('meet');event('meet')
 assert.ok(a.trust>first&&a.trust===b.trust)
 event('miss',{arrived:[false,true],d:-7})
 assert.ok(a.trust>b.trust&&b.grudge&&a.regret)
 const hurt=b.trust
 event('repair')
 assert.ok(b.trust>hurt&&b.trust<a.trust&&!b.grudge&&!a.regret)
})
test('能从完成品回看三个有据可查的场次，双方和旁观者有不同记忆，读档可恢复',async t=>{
 const db=new Store(':memory:')
 t.after(()=>db.close())
 const app=new TownService(db,()=>startTime,480,{key:''})
 const op=(body,rid=randomUUID(),slot='lab')=>app.run(slot,{body,rid,expected:app.run(slot).revision})
 const old=app.run('lab').town
 const rid=randomUUID(),res=op({op:'nextCorner'},rid)
 const first=findCorner(res.town,res.result.id)
 assert.ok(res.result.found&&res.result.ticks<=672&&res.result.backup&&first?.done)
 assert.ok(op({op:'nextCorner'},rid).duplicate)
 assert.throws(()=>op({op:'nextCorner'},randomUUID(),'live'),/当地时间/)
 const k=first.k,v=customs[k]
 for(const {id,tick} of first.visits){
   const r=app.archive.show(res.run,{id})
   assert.equal(r.event.scenelet.k,k)
   assert.ok(r.frames.some(t=>t.tick===tick))
 }
 const a=await app.ask('lab',{who:first.a,question:'你还记得「'+v.name+'」吗？'})
 const b=await app.ask('lab',{who:first.b,event:first.done,question:'我们做了什么？'})
 assert.ok(a.line!==b.line&&a.event===first.done&&b.event===first.done)
 const off=res.town.people.find(p=>p.id!==first.a&&p.id!==first.b).id
 const read=await app.ask('lab',{who:off,question:'你还记得「'+v.name+'」吗？'})
 assert.equal(read.event,null)
 const ret=op({op:'restore',id:res.result.backup})
 assert.equal(ret.town.tick,old.tick)
 assert.deepEqual(ret.town.corners,old.corners)
 const again=op({op:'nextCorner'})
 assert.deepEqual(again.town.corners,res.town.corners)
})
