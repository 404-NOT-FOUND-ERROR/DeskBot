import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {begin,step,audit} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {awareness} from '../src/town/tide.mjs'
import {plantStep,gardenPins} from '../src/town/paper-gardens.mjs'
import {plants,activePlants,allPlants,byPair} from '../web/port/paperplants.js'
import {episodes} from '../web/port/almanac.js'
import {witnessLine} from '../web/port/perspectives.js'

const beginLife=()=>begin({at:startTime,circle:true,seed:'鹿眠'})
const folding=()=>{
  const j=beginLife()
  for(let i=0;i<180&&!j.w.gardens?.folded;i++)step(j)
  const [m]=activePlants(j.w)
  assert.ok(m)
  return {j,m,w:j.w}
}
test('一路十二种纸花都能从真实手记、接力上色和第二件共同经历追溯回来',()=>{
 const j=beginLife(),w=j.w
 let n=0,seen=0,folded=0,opened=0,bookmarks=0
 const shapes=new Set(),joint=new Set(),names=new Set()
 assert.deepEqual(Object.keys(plants).sort(),Object.keys(episodes).sort())
 for(let i=0;i<48*99;i++){
   step(j)
   for(const e of j.events.slice(n)){
     if(!e.type.startsWith('paper'))continue
     const m=allPlants(w).filter(m=>m.k===e.episode).sort((a,b)=>b.id-a.id).find(m=>[m.id,m.bud,m.flower,m.end,m.seen].includes(e.id))
     assert.ok(m,'Every garden event must belong to a tracked fold')
     const entry=id=>j.events[id-1]
     const group=entry(m.original).actors
     if(e.type==='paperFold'){
       folded++
       const facts=[m.original,m.return,m.shared,m.id].map(entry)
       assert.deepEqual(facts.map(t=>t.type),['excursion','fieldBack','postTrip','paperFold'])
       assert.ok(group.includes(m.a)&&!group.includes(m.b))
       assert.deepEqual(e.actors,[m.a,m.b])
       assert.deepEqual(entry(m.shared).actors,[m.a,m.b])
       assert.equal(w.people[m.a].place,w.people[m.b].place)
       assert.deepEqual(e.prev,[m.shared,m.return])
       for(const p of w.people)assert.equal(!!awareness(w,p.id,e),e.actors.includes(p.id))
       const left=witnessLine(e,m.a,i=>'甲'+i),right=witnessLine(e,m.b,i=>'乙'+i)
       assert.ok(left.includes('轮廓')&&right.includes('纸上'))
       assert.equal(byPair(w,m.b,m.a).id,m.id)
       names.add(m.a);names.add(m.b)
     }
     if(e.type==='paperBloom'){
       assert.deepEqual(e.actors,[])
       assert.deepEqual(e.prev,[m.bud,m.joint.id,m.id])
       assert.ok(w.sky!=='wind')
       assert.ok(e.tick>=entry(m.bud).tick+8&&m.joint.tick>=m.tick+4)
       assert.ok(m.landed>=m.tick+6)
       const j2=entry(m.joint.id)
       assert.equal(j2.title,m.joint.title)
       assert.ok(j2.actors.includes(m.a)&&j2.actors.includes(m.b))
       assert.ok(w.people.every(p=>!awareness(w,p.id,e)))
       joint.add(j2.type);shapes.add(m.k)
       opened++
     }
     if(e.type==='paperFound'){
       assert.deepEqual(e.prev,[w.circle.trip.open,m.flower])
       assert.notEqual(e.prev[0],m.original)
       assert.ok(e.tick<m.until)
       assert.deepEqual(e.actors,m.guests)
       assert.ok(m.guests.every(i=>w.people[i].place===e.place&&w.people[i].action==='excursion'&&awareness(w,i,e).how==='在场'))
       seen++
     }
     if(e.type==='paperKeep'&&!m.flower)bookmarks++
   }
   n=j.events.length
   if(i%12===0)assert.deepEqual(audit(w),[])
 }
 assert.deepEqual([...shapes].sort(),Object.keys(plants).sort())
 assert.ok(joint.size>=5&&names.size===12)
 assert.equal(folded,w.gardens.folded)
 assert.equal(seen,w.gardens.visits)
 assert.equal(opened,w.gardens.bloomed)
 assert.equal(bookmarks,w.gardens.missed)
 assert.ok(seen>=3&&w.gardens.book.length===18)
 assert.equal(folded,opened+bookmarks+activePlants(w).filter(m=>!m.flower).length)
 for(const id of gardenPins(w))if(id)assert.equal(j.events[id-1].id,id)
})
test('单靠时间、风和路过，不能替两位作者写下合作或见证',()=>{
 const {j,m,w}=folding()
 const original=m.id
 while(w.tick<m.until){
   w.tick++
   w.at+=1800000
   w.sky='clear'
   plantStep(j)
 }
 assert.ok(m.bud&&m.end)
 assert.equal(m.joint,undefined)
 assert.equal(m.flower,undefined)
 assert.equal(m.seen,undefined)
 assert.equal(m.status,'dry')
 assert.equal(activePlants(w).length,0)
 assert.equal(w.gardens.book[0].id,original)
 assert.equal(w.gardens.missed,1)
})
test('跨天加载，纸种颜色、花期和来访者与一次连续推进相同',()=>{
 const {j,w}=folding()
 let twin=new Journal(JSON.parse(JSON.stringify(w)))
 for(let i=0;i<48*15;i++){
   step(j);step(twin)
   if(i%91===0)twin=new Journal(JSON.parse(JSON.stringify(twin.w)))
 }
 assert.deepEqual(twin.w.gardens,w.gardens)
 assert.deepEqual(twin.w.circle,w.circle)
 assert.deepEqual(twin.w.tide.known,w.tide.known)
 assert.deepEqual(audit(twin.w),[])
})
test('等花开只推进演练镇，可以读档复现。作者只记得动手折纸，不能自称看到了花',async t=>{
 const store=new Store(':memory:')
 t.after(()=>store.close())
 const app=new TownService(store,()=>startTime,480,{key:''})
 const send=(op,rid=randomUUID(),slot='lab')=>app.run(slot,{rid,body:op,expected:app.run(slot).revision})
 const old=app.run('lab')
 const rid=randomUUID(),r=send({op:'nextBloom'},rid)
 assert.ok(r.result.found&&r.result.backup&&r.result.ticks<=480)
 assert.ok(send({op:'nextBloom'},rid).duplicate)
 const m=r.town.gardens.plots[r.result.k]
 assert.ok(m.flower&&m.joint)
 for(const who of [m.a,m.b]){
   const story=await app.ask('lab',{who,question:'还记得那枚纸种吗？'})
   assert.equal(story.event,m.id)
   const sight=await app.ask('lab',{who,question:'你亲眼看到'+plants[m.k].name+'了吗？'})
   if(!m.guests?.includes(who))assert.equal(sight.event,null)
   const unknown=await app.ask('lab',{who,event:m.flower,question:'开花了吗？'})
   assert.equal(unknown.event,null)
 }
 const off=r.town.people.find(p=>p.id!==m.a&&p.id!==m.b).id
 const privateNote=await app.ask('lab',{who:off,event:m.id,question:'你也在吗？'})
 assert.equal(privateNote.event,null)
 assert.throws(()=>send({op:'nextBloom'},randomUUID(),'live'),/当地时间/)
 const restored=send({op:'restore',id:r.result.backup})
 assert.deepEqual(restored.town.gardens,old.town.gardens)
 assert.deepEqual(restored.town.circle,old.town.circle)
 const repeat=send({op:'nextBloom'})
 assert.deepEqual(repeat.town.gardens,r.town.gardens)
})
