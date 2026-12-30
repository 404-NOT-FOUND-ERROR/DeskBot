import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {advance,audit,step} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {morning,roofBook,file} from '../scripts/roof-samples.mjs'
import {WeatherLink,townSky} from '../src/town/weather.mjs'
import {tendRoof} from '../src/town/rooftop.mjs'
import {personalNote,testLetter,offer} from '../src/town/current.mjs'
import {threads} from '../web/port/pegs.js'
import {windowStory} from '../web/port/windowstory.js'
import {catalog} from '../src/town/catalog.mjs'
import {arc,windReading,steer,yawFor} from '../web/port/roofwind.js'

test('同一天九点的一封演练信，只改变投递点。相遇、手艺与后来的风标都从镇史复算',()=>{
 const b=roofBook()
 assert.deepEqual(JSON.parse(readFileSync(file)),JSON.parse(JSON.stringify(b)))
 assert.equal(b.start.roof.id,b.start.note.id)
 assert.equal(b.start.roof.day,99)
 assert.equal(b.day,100)
 const a=b.turn,c=b.straight
 assert.equal(a.letter.id,c.letter.id)
 assert.equal(a.letter.carrier,c.letter.carrier)
 assert.equal(a.letter.k,c.letter.k)
 assert.deepEqual([a.letter.place,a.letter.find,a.letter.work],['home',9,6])
 assert.deepEqual([c.letter.place,c.letter.find,c.letter.work],['post',3,2])
 assert.equal(a.after.note.from,a.letter.id)
 assert.equal(a.after.note.who,6)
 assert.equal(a.after.note.day,106)
 assert.equal(a.after.note.habit.day,109)
 assert.equal(a.after.note.returned.day,114)
 assert.equal(a.after.note.pivot,false)
 assert.equal(c.after.note.pivot,true)
 assert.notEqual(c.after.note.from,c.letter.id)
 assert.equal(a.after.roof.day,c.after.roof.day)
 assert.deepEqual(new Set([a.after.roof.field,c.after.roof.field,...b.early.map(q=>q.roof.field)]),new Set(['maker','botany','sky','baker']))
 for(const [route,r] of Object.entries(b.turns)){
   const s=windowStory(r,catalog),pages=s.pages
   assert.equal(pages.length,route==='turn'?13:16)
   assert.equal(!!r.prelude,route==='straight')
   assert(pages.every((p,i)=>!!(p.basis||r.note).field&&p.id===r.proof[i].id&&(!i||p.id>pages[i-1].id)))
   assert.equal(pages[0].id,a.letter.id)
   assert(pages.some(p=>p.id===b[route].after.roof.news))
   assert.equal(pages.at(-1).choice.pick,route==='turn'?'贝壳风铃':'育苗篮')
   assert(pages.at(-1).choice.lead)
   assert(!JSON.stringify(s).match(/undefined|NaN/))
 }
})

const noop={event(){},frame(){}}
test('屋顶只借一个空当。单方面的好感、深夜、饥饿、坏天气和忙碌不刻花样',()=>{
 const {w}=morning()
 const hero=w.people[0],r=w.hands.ridges.at(-1),m=threads(w).find(t=>t.id===r.id)
 w.hands.ridges=[];w.hands.pages=[m]
 Object.assign(hero,{action:'stroll',place:'home',project:null,n:{food:67,rest:63}})
 w.sky='clear'
 for(const k of ['habit','returned']){
   const copy=structuredClone(w);delete copy.hands.pages[0][k]
   tendRoof(copy)
   assert.equal(copy.hands.ridges.length,0)
 }
 for(const fix of [t=>t.sky='snow',t=>t.at-=6*3600000,t=>t.people[0].n.food=11,
    t=>t.people[0].project={},t=>t.people[0].place='mill',t=>t.people[0].action='deliver']){
   const copy=structuredClone(w);fix(copy);tendRoof(copy)
   assert.equal(copy.hands.ridges.length,0)
 }
 const id=w.eid
 tendRoof(w)
 assert.equal(w.eid,id)
 assert.equal(w.hands.ridges.length,1)
 assert.equal(w.hands.ridges[0].id,r.id)
})

test('桌边的话、沿线货筐、其他门类与历法都不受改道影响。真实投递入口不加量，冷却后重启结果一致',()=>{
 const {w}=morning(),ori=structuredClone(w)
 const j=new Journal(w,noop)
 const n=w.tidings.count
 const personal=personalNote(j,{k:'tool',src:'owner',cat:'owner',key:'fromDesk'},2)
 assert.equal(personal.owner,2)
 assert(!personal.ridge);assert.equal(w.tidings.count,n)
 assert(!testLetter(j,{k:'tool',dispatch:true},'train').ridge)
 assert(!testLetter(j,{k:'tool'},'mail').ridge)
 assert(!testLetter(j,{k:'discover',dispatch:true},'owl').ridge)
 const d=testLetter(j,{k:'tool',dispatch:true},'mail')
 assert.equal(d.place,'home')
 assert.equal(d.ridge.id,w.hands.ridges.at(-1).id)
 assert.equal(w.tidings.count,n+4)
 assert(!testLetter(j,{k:'tool',dispatch:true},'mail').ridge)
 assert.deepEqual(audit(w),[])
 // Use the ordinary editor, including ranking, arrival budget and carriers.
 let hit
 for(let i=0;i<32&&!hit;i++){
   const trial=structuredClone(ori)
   assert(offer(trial,{k:'tool',src:'china',cat:'culture',key:'repaired'+i,at:trial.at,when:9,p:99,label:'新工艺'}))
   const seen=[]
   const scene=new Journal(trial,{...noop,event:e=>{if(e.type==='landfall')seen.push(e)}})
   for(let t=0;t<10&&!trial.tidings.recent.some(d=>d.src==='china');t++)step(scene)
   const q=trial.tidings.recent.find(d=>d.src==='china')
   if(q?.ridge){
     assert.equal(q.place,'home')
     assert.deepEqual(seen.find(e=>e.id===q.id).prev,[q.ridge.news,q.ridge.practice])
     assert.equal(trial.tidings.today.filter(d=>d.src==='china').length,1)
     hit=scene
   }
 }
 assert(hit)
 const continued=new Journal(JSON.parse(JSON.stringify(hit.w)),noop)
 advance(hit,48*19)
 advance(continued,48*19)
 assert.deepEqual(audit(hit.w),[])
 assert.deepEqual(JSON.parse(JSON.stringify(continued.w)),JSON.parse(JSON.stringify(hit.w)))
})

test('真实天气只在已连接的原请求带入风向，过期后回到镇风，零度是北风',async()=>{
 const current={weather_code:0,wind_speed_10m:12.1,temperature_2m:21.9,time:1794000000,wind_direction_10m:360}
 const now=current.time*1000,requests=[],seen=[]
 const link=new WeatherLink({clock:()=>now,apply:(kind,sample)=>seen.push(sample),
   read:async url=>{requests.push(new URL(url));return {ok:true,json:async()=>({current})}}})
 await link.poll();assert.equal(requests.length,0)
 link.startShanghai();await link.poll();await link.poll()
 assert.equal(requests.length,1)
 assert(requests[0].searchParams.get('current').split(',').includes('wind_direction_10m'))
 const t=seen[0]
 assert.equal(t.direction,0);assert.equal(t.speed,12.1)
 assert.equal(townSky({...current,wind_direction_10m:361}).direction,undefined)
 assert.equal(townSky({...current,wind_direction_10m:null}).direction,undefined)
 const w={sky:'clear',skySource:'窗外同步',at:now,linkedSky:{...t,measured:now,until:now+100}}
 assert.equal(windReading(w).synced,true)
 w.at+=101;assert.equal(windReading(w).synced,false)
})
test('同一枚风标，在不同屋顶朝向和刷新率下，朝来风、走短弧，静风不会跳北',()=>{
 for(const home of [0,.47,1.4,-2.6])for(let d=0;d<360;d++){
    const y=yawFor(d,home)+home
    assert(Math.abs(-Math.cos(y)-Math.sin(d*Math.PI/180))<1e-12)
    assert(Math.abs(Math.sin(y)+Math.cos(d*Math.PI/180))<1e-12)
 }
 for(const fps of [18,24,30,48,60,120]){
   const s={yaw:yawFor(359),rate:0},a=s.yaw
   for(let i=0;i<fps*5;i++)steer(s,yawFor(1),8,1/fps)
   assert(Math.abs(arc(s.yaw,yawFor(1)))<.00001)
   assert(Math.abs(s.yaw-a)<.036)
   const old=s.yaw
   steer(s,3,0,.04);assert.equal(s.yaw,old)
   steer(s,1.18,13,0,true);assert(Math.abs(arc(s.yaw,1.18))<1e-12)
 }
})
