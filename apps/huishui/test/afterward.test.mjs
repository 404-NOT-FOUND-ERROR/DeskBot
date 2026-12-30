import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {startTime,TownService} from '../src/town/service.mjs'
import {begin,audit,step} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {partners} from '../web/port/conversations.js'
import {serials,edition,scenesOf,two,pickPages} from '../web/port/afterward.js'

test('后来呢只提取同一对街坊的往来。人情有来由，工位有先后，书签只提醒读过之后的新记录',()=>{
 const j=begin({at:startTime,circle:true,seed:'小小茶社'},{frame(){}})
 const w=j.w,pins={}
 let clips=0,first=0,late=0,closed=0,alone=0
 for(let t=1;t<=48*40;t++){
   step(j)
   if(t%48)continue
   const list=serials(w,pins)
   assert.equal(list.length,66)
   assert.equal(new Set(list.map(r=>r.id)).size,66)
   for(const row of list){
     const {a,b,id,pair,latest,unread}=row
     assert.equal(two(w,b+'.'+a),id)
     assert.equal(unread,!!pins[id]&&latest>pins[id])
     if(unread)late++
     const pages=edition(row)
     assert.ok(pages.length<=4)
     if(latest)assert.equal(pages.at(-1).id,latest)
     const ids=pages.map(m=>m.id)
     assert.deepEqual(ids,[...new Set(ids)].sort((p,q)=>p-q))
     const chosen=pickPages(w,a,b,pages.map(stamp=>({stamp,data:{event:j.events[stamp.id-1]}})))
     assert.equal(chosen.length,pages.length)
     for(const {stamp,event,cast} of chosen){
       if(cast.length)clips++
       if(event.id===pair.first?.id)first++
       assert.equal(stamp.fresh,unread&&stamp.id>pins[id])
       assert.ok(event.actors.includes(a)&&event.actors.includes(b))
       if(event.type==='miss'){
         assert.ok(cast.length<=1)
         if(event.bond.closed){closed++;assert.equal(cast.length,0)}
         if(cast.length){
           const waiting=event.bond.arrived[0]?event.bond.a:event.bond.b
           assert.deepEqual(cast,[waiting]);alone++
         }
       }
       if(event.type==='project'||event.type==='gift')assert.deepEqual(cast,[])
     }
     if(latest)pins[id]=latest
   }
   assert.ok(!serials(w,pins).some(q=>q.unread))
 }
 assert.ok(first&&clips&&late&&closed&&alone)
 assert.deepEqual(audit(w),[])
 for(const bad of ['0','1.1','1.2.3','3.43','-1.4','__proto__','4.5s'])assert.equal(two(w,bad),undefined)
 const frame={people:[{place:'garden'},{place:'oven'}],tick:5}
 const e={actors:[0,1],type:'talk',place:'garden',tick:5}
 assert.deepEqual(scenesOf(0,1,e,frame),[])
 assert.deepEqual(scenesOf(0,2,e,null),[])
})

test('等指定的两人碰面可回退。按普通日程验算一周内的 66 对街坊，有些人一次也没有碰上',t=>{
 const db=new Store(':memory:')
 t.after(()=>db.close())
 const app=new TownService(db,()=>startTime,480,{key:''})
 const action=(body,slot='lab',rid=randomUUID())=>app.run(slot,{body,expected:app.run(slot).revision,rid})
 const start=app.run('lab')
 const before=structuredClone(app.sync('lab').w),copy=structuredClone(before)
 const j=new Journal(copy,{frame(){},event(){}})
 copy.circle.on=true;copy.circle.linked=copy.tick
 const ledger=new Map()
 for(let tick=1;tick<=48*7;tick++){
   step(j)
   for(const [a,{who:b,e}] of partners(copy)){
     const id=a+'.'+b
     if(a<b&&!ledger.has(id))ledger.set(id,{tick,event:e.id})
   }
 }
 const all=serials(start.town)
 const pair=all.find(x=>ledger.has(x.id)),apart=all.find(x=>!ledger.has(x.id))
 assert.ok(pair&&apart)
 const request={op:'nextPair',first:pair.a,second:pair.b}
 assert.throws(()=>action(request,'live'),/日常镇/)
 assert.throws(()=>action({...request,first:pair.b}),/不同/)
 assert.throws(()=>action({...request,first:20}))
 assert.equal(app.run('lab').marks.length,start.marks.length)
 const key=randomUUID()
 const next=action(request,'lab',key)
 assert.ok(next.result.backup&&next.result.found)
 const hit=ledger.get(pair.id)
 assert.equal(next.result.id,hit.event)
 assert.equal(next.result.ticks,hit.tick)
 assert.equal(next.town.tick,before.tick+hit.tick)
 assert.equal(partners(next.town).get(pair.a).who,pair.b)
 assert.equal(action(request,'lab',key).town.tick,next.town.tick)
 action({op:'restore',id:next.result.backup})
 assert.deepEqual(app.sync('lab').w,before)
 const away=action({...request,first:apart.a,second:apart.b})
 assert.equal(away.result.ticks,48*7)
 assert.equal(away.result.found,false)
 assert.equal(away.result.id,null)
 assert.deepEqual(app.sync('lab').w,JSON.parse(JSON.stringify(copy)))
})
