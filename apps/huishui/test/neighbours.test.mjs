import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {begin,step,advance,audit} from '../src/town/engine.mjs'
import {feeling,inclination,initCircle,traveling,recordMeeting} from '../src/town/kinship.mjs'
import {awareness} from '../src/town/tide.mjs'
import {settle,revisit} from '../src/town/social.mjs'
import {shift,Journal,bond} from '../src/town/world.mjs'
import {episodes} from '../web/port/almanac.js'
import {mySide} from '../web/port/perspectives.js'
const fresh=(seed='折纸灯')=>begin({at:startTime+2*3600000,seed,circle:true})
const setup=t=>{
 const store=new Store(':memory:')
 t.after(()=>store.close())
 let t0=startTime
 const app=new TownService(store,()=>t0,480,{key:''})
 const run=(body,slot='lab',rid=randomUUID())=>app.run(slot,{body,rid,expected:app.run(slot).revision})
 return {app,run,store,move(n){t0+=n*1800000}}
}
test('帮手和受助者记的事情不同，回访用掉半小时，不造钱，不反复欠人情',()=>{
  const j=fresh(),w=j.w,a=1,b=9,p=w.people[b]
  const start=j.emit('help',[a,b],'square','替雪梨搬箱子','来帮个忙。','','',{bond:shift(w,a,b,2,'help')})
  const e=j.emit('share',[a,b],'square','一起吃面包','还有一口。','','',{bond:shift(w,a,b,8,'share'),item:'loaf'})
  const q=feeling(w,b,a)
  assert.ok([start.id,e.id].includes(q.owe.id))
  assert.equal(feeling(w,a,b).owe,undefined)
  const id=q.owe.id
  assert.match(mySide(w,b,a,'苏打').line,/省|帮|分/)
  w.tick+=16
  assert.ok(inclination(w,b,a,'gift')>inclination(w,a,b,'gift'))
  const before=w.people.map(p=>p.coins)
  const plan={id:'revisit',other:a,cause:id,title:'回礼',why:'顺路帮个忙。'}
  revisit(j,p,plan);revisit(j,p,plan)
  assert.deepEqual(w.people.map(p=>p.coins),before)
  assert.equal(w.stats.thanks,1)
  assert.equal(w.circle.returned,1)
  assert.equal(q.owe,undefined)
  assert.equal(feeling(w,a,b).owe,undefined)
  assert.ok(j.events.at(-1).prev.includes(id))
})
test('天气关门不记成某个人爽约，单方面赴约才产生两种不同心情',()=>{
  const rule=(j,sky)=>{
    const w=j.w
    w.sky=sky
    w.promises.push({a:3,b:7,id:1,due:w.tick,place:'dock',verb:'听潮',f:'maker'})
    settle(j,w.people.map(p=>({id:p.id===7?'eat':'meet',title:'填饱肚子'})))
  }
  const j=fresh(),w=j.w,before=bond(w,3,7).value
  rule(j,'wind')
  assert.equal(bond(w,3,7).value,before)
  assert.equal(feeling(w,3,7).grudge,undefined)
  assert.equal(feeling(w,7,3).regret,undefined)
  w.tick++;rule(j,'clear')
  assert.equal(feeling(w,3,7).grudge.id,w.eid)
  assert.equal(feeling(w,7,3).regret.id,w.eid)
  assert.equal(feeling(w,7,3).grudge,undefined)
  assert.ok(inclination(w,3,7,'ask')<inclination(w,7,3,'ask'))
  assert.match(mySide(w,3,7,'阿屿').line,/我等了/)
  assert.match(mySide(w,7,3,'老林').line,/白等/)
  assert.equal(feeling(w,3,7).trust,-11)
  w.tick+=6
  revisit(j,w.people[7],{other:3,repair:true,cause:w.eid,why:'想说明白。',title:'补一句抱歉'})
  assert.equal(w.stats.repair,1)
  assert.equal(feeling(w,3,7).grudge,undefined)
  assert.ok(feeling(w,3,7).trust<0)
})
test('旧账只有共同熟悉程度时，不猜谁没到。已有事件只读回填一次',()=>{
 const j=advance(fresh(),48*4),w=j.w
 const old=structuredClone(w)
 delete w.circle
 const events=j.events.filter(e=>e.bond&&e.type!=='miss')
 initCircle(w,false,events)
 assert.deepEqual(old.ties,w.ties)
 assert.equal(w.eid,old.eid)
 const n=w.circle.returned
 initCircle(w,true,events)
 assert.equal(w.circle.returned,n)
 assert.ok(!w.circle.on)
 const e={id:w.eid+1,type:'miss',place:'post',actors:[2,9],tick:w.tick,day:w.day,bond:{a:2,b:9,d:-9}}
 recordMeeting(w,e,true)
 assert.equal(feeling(w,2,9).missed,0)
 assert.equal(feeling(w,9,2).missed,0)
})
test('整季郊游有出发、见闻、回家与偶尔的转述，不能隔空交易或重复赴约',()=>{
 const j=fresh('跨海寄件'),w=j.w
 const remote=new Set(['trade','deliver','meet','thanks','talk','work','ready','offer','share','compete','help'])
 for(let i=0;i<48*96;i++){
   const first=j.events.length
   step(j)
   const t=w.circle.trip
   assert.deepEqual(audit(w),[])
   if(t?.phase==='open'){
     assert.ok(t.group.length>=2)
     for(const a of t.group)assert.equal(w.people[a].place,t.point)
   }
   for(const p of w.people)if(traveling(w,p.id)){
     assert.ok(p.n.rest>=15&&p.n.food>=24)
     for(const e of j.events.slice(first))if(remote.has(e.type))assert.ok(!e.actors.includes(p.id),e.title+' '+e.type)
   }
 }
 const c=w.circle
 assert.deepEqual(Object.keys(c.seen).sort(),Object.keys(episodes).sort())
 assert.ok(c.completed>36&&c.delayed>0&&c.shared>10&&c.shared<c.completed)
 assert.ok(c.visits.every(n=>n>0))
 assert.ok(c.returned>0&&c.reunited>0)
 assert.ok(c.routes.length<=14&&JSON.stringify(c).length<126000)
 for(const t of c.routes){
   if(t.open){
     assert.ok(t.invite<t.depart&&t.depart<t.open&&t.open<t.back)
     const fact=j.events[t.open-1]
     assert.equal(fact.type,'excursion')
     assert.deepEqual(fact.actors,t.group)
     assert.equal(fact.episode,t.k)
     assert.ok(fact.prev.includes(t.depart))
     if(t.after){
       assert.ok(t.back<t.after&&!t.group.includes(t.reader))
       assert.ok(j.events[t.after-1].prev.includes(t.open))
     }
   }else assert.ok(t.delay&&!t.back)
 }
})
test('去看下一次真实结伴会先留档，重复点击和回到同一天可复现，日常镇拒绝快进',async t=>{
 const {app,run}=setup(t)
 const old=app.run('lab').town
 assert.equal(old.circle.on,false)
 const rid=randomUUID()
 const a=run({op:'nextOuting'},'lab',rid)
 const again=run({op:'nextOuting'},'lab',rid)
 assert.equal(again.duplicate,true)
 assert.equal(again.town.eid,a.town.eid)
 assert.ok(a.result.found&&a.result.ticks<=144)
 const trip=a.town.circle.trip,v=episodes[trip.k]
 assert.ok(a.marks.some(m=>m.id===a.result.backup))
 assert.deepEqual(a.town.people.filter(p=>p.action==='excursion').map(p=>p.id),[...trip.group].sort((a,b)=>a-b))
 const witness=await app.ask('lab',{who:trip.group[0],question:'你看见'+v.title+'了吗？'})
 assert.equal(witness.event,trip.open)
 assert.ok(witness.line.includes(v.where))
 const bystander=a.town.people.find(p=>!trip.group.includes(p.id)).id
 const unseen=await app.ask('lab',{who:bystander,event:trip.open,question:'你当时去过吗？'})
 assert.equal(unseen.event,null)
 const end=run({op:'advance',ticks:trip.by-a.town.tick})
 const note=end.town.circle.routes.at(-1)
 assert.ok(end.town.people[note.carrier].books.some(t=>t.id===note.back))
 const restored=run({op:'restore',id:a.result.backup})
 assert.deepEqual(restored.town.circle,old.circle)
 const b=run({op:'nextOuting'})
 assert.deepEqual(b.town.circle.trip,trip)
 assert.throws(()=>run({op:'nextOuting'},'live'))
 assert.throws(()=>run({op:'weave'},'live'))
})
test('日常镇在没人打开画面时也会按本地时钟补完生活，存档后接着走',t=>{
 const {app,move,store}=setup(t)
 const first=app.run('live')
 assert.ok(first.town.circle.on)
 move(48*26)
 app.beat?.()
 const middle=app.run('live')
 const last=app.run('live')
 assert.equal(last.town.tick,48*26)
 assert.ok(middle.town.tick>=14*48)
 assert.ok(last.town.circle.completed>0)
 const old=structuredClone(last.town.circle),record=store.db.prepare('select count(1) n from town_events').get().n
 assert.deepEqual(app.run('live').town.circle,old)
 assert.equal(store.db.prepare('select count(1) n from town_events').get().n,record)
})
test('跨天重载和不停顿推进一致，听来的故事带着讲述者，收信者不冒充当事人',()=>{
 const j=fresh('屋檐落雪')
 let read=false
 for(let i=0;i<48*28;i++){
   step(j)
   const r=j.w.circle.routes.findLast(t=>t.after)
   if(!read&&r){
     read=true
     const last=awareness(j.w,r.reader,j.events[r.open-1])
     assert.equal(last.how,'听说')
     assert.equal(last.from,r.carrier)
     assert.equal(last.via,r.after)
   }
 }
 assert.ok(read)
 const clone=new Journal(JSON.parse(JSON.stringify(j.w)))
 advance(j,87);advance(clone,87)
 assert.deepEqual(JSON.parse(JSON.stringify(clone.w)),JSON.parse(JSON.stringify(j.w)))
})
