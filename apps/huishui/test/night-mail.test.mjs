import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {begin,audit,step} from '../src/town/engine.mjs'
import {choosePost,nightPins} from '../src/town/night-mail.mjs'
import {startTime,TownService} from '../src/town/service.mjs'
import {period} from '../src/town/world.mjs'
import {pair,available} from '../src/town/kinship.mjs'
import {messengers,postInSky,readySky,flightHour,isFlying} from '../web/port/nightmail.js'
import {ateliers} from '../web/port/shopbook.js'

test('屋顶夜邮需要三位不同的画稿人和两次独立往来，未解的心结、大风和旧灯都不能硬凑',()=>{
 const j=begin({circle:true,seed:'鹿眠',at:startTime},{frame(){}})
 const w=j.w
 let prior,reply=0,watchers=0
 const kinds=new Set(),makers=new Set(),letters=new Set()
 for(let i=0;i<48*153;i++){
   step(j)
   const q=postInSky(w)
   if(!q)continue
   if(q.reply&&!letters.has(q.id)){
      letters.add(q.id);reply++
      const r=j.events[q.reply.post-1]
      assert.equal(r.type,'shopPost')
      assert.ok(r.prev.includes(q.id)&&r.day>q.day&&r.day<=q.day+4)
      const pending=w.windows.pending.find(t=>t.post===r.id)
      assert.ok(pending.letter.includes(messengers[q.shape].name))
      assert.equal(pending.by,q.reply.by)
   }
   assert.equal(isFlying(w),w.tick-q.tick<3)
   if(q.tick!==w.tick)continue
   assert.ok(readySky(w))
   assert.equal(Math.floor(period(w)*2),flightHour(w)*2)
   assert.deepEqual(audit(w),[])
   const mail=j.events[q.id-1]
   assert.equal(mail.type,'nightMail')
   assert.equal(mail.night,q.shape)
   assert.equal(ateliers[q.route[1].shop].field,messengers[q.shape].field)
   assert.deepEqual(mail.actors,w.people.filter(p=>p.place==='square'&&p.action!=='sleep'&&available(w,p.id)).map(p=>p.id))
   watchers+=mail.actors.length
   assert.equal(new Set(mail.prev).size,5)
   if(prior){
     assert.ok(q.day>=prior.next&&q.next<=q.day+5)
     assert.ok(q.route.some(t=>t.lit>prior.id))
     assert.ok(q.links.some(t=>t.id>prior.id))
   }
   kinds.add(q.shape)
   for(const row of q.route){
     assert.equal(row.lit,w.windows.displays[row.shop].lit)
     assert.equal(j.events[row.lit-1].type,'shopLit')
     assert.equal(j.events[row.sketch-1].actors[0],row.by)
     assert.ok(mail.prev.includes(row.lit))
     makers.add(row.by)
   }
   for(const t of q.links){
     const e=j.events[t.id-1]
     assert.ok(e.actors.includes(t.a)&&e.actors.includes(t.b))
     assert.equal(e.type,t.type)
     assert.ok(mail.prev.includes(t.id))
   }
   if(!prior){
     const copy=structuredClone(w)
     delete copy.nights
     assert.deepEqual(choosePost(copy).route,q.route)
     copy.windows.displays=Object.fromEntries(q.route.map(t=>[t.shop,w.windows.displays[t.shop]]))
     for(const sky of ['wind','rain']){
       copy.sky=sky
       assert.equal(choosePost(copy),undefined)
     }
     copy.sky=q.sky
     assert.ok(choosePost(copy))
     for(const v of q.links)pair(copy,v.a,v.b).sides[0].grudge={id:v.id,day:w.day}
     assert.equal(choosePost(copy),undefined)
   }
   assert.equal(choosePost(w),undefined)
   prior=q
 }
 assert.ok(w.nights.count>17&&watchers&&reply>8)
 assert.deepEqual([...kinds].sort(),Object.keys(messengers).sort())
 assert.ok(makers.size>=8)
 assert.equal(reply,w.nights.answered)
 assert.equal(w.nights.letters.length,7)
 for(const k of nightPins(w))if(k)assert.equal(j.events[k-1].id,k)
})

test('演练读档可重走夜邮。画稿署名与亲眼看见分开，日常镇不能跳夜',async t=>{
 const db=new Store(':memory:')
 t.after(()=>db.close())
 const app=new TownService(db,()=>startTime,480,{key:''})
 const run=(body,slot='lab',rid=randomUUID())=>app.run(slot,{body,expected:app.run(slot).revision,rid})
 const before=app.run().town,token=randomUUID()
 const first=run({op:'nextFlight'},'lab',token)
 assert.ok(first.result.found&&first.result.backup)
 assert.equal(first.town.tick,before.tick+first.result.ticks)
 assert.ok(first.town.circle.on)
 assert.equal(run({op:'nextFlight'},'lab',token).town.tick,first.town.tick)
 const event=first.result.id,q=postInSky(first.town,event)
 const who=q.watchers[0],other=q.route.find(t=>!q.watchers.includes(t.by)).by
 const story=await app.ask('lab',{who,question:'你在广场看到夜邮了吗？'})
 const notice=await app.ask('lab',{who:other,event,question:'你在哪里？'})
 assert.equal(story.event,event)
 for(const date of ['昨晚','前天','明天'])assert.equal((await app.ask('lab',{who,question:date+'看见夜邮了吗？'})).event,null)
 assert.equal((await app.ask('lab',{who,question:'今夜谁来收夜邮？'})).event,event)
 assert.ok(story.line.includes(messengers[q.shape].quote))
 assert.match(notice.line,/告示/)
 assert.doesNotMatch(notice.line,/我那时就在广场/)
 assert.ok(!app.run('live').town.nights)
 assert.throws(()=>run({op:'nextFlight'},'live'),/日常镇/)
 const saved=run({op:'restore',id:first.result.backup})
 assert.equal(saved.town.tick,before.tick)
 assert.deepEqual(saved.town.nights,before.nights)
 const again=run({op:'nextFlight'})
 assert.deepEqual(again.town.nights,first.town.nights)
})
