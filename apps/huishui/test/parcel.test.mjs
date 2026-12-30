import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {file,oldDays,volume} from '../scripts/parcelbook.mjs'
import {learnedAnswer} from '../src/town/voice.mjs'
import {audit,advance} from '../src/town/engine.mjs'
import {handPins} from '../src/town/influence.mjs'
import {considerParcel,returnTo,taste} from '../src/town/parcels.mjs'
import {catalog,recipes} from '../src/town/catalog.mjs'
import {windowStory} from '../web/port/windowstory.js'
import {personalPages,notice,bindClip,turnPage} from '../web/port/ribbon.js'
import {pageFor,threads} from '../web/port/pegs.js'

test('一份面包只交一次。苔米吃过才想照做，小满等到当面说起才知道。长卷可从空镇复算',()=>{
 const record=JSON.parse(readFileSync(file,'utf8'))
 const o=record.parcel.r
 const sample=oldDays(o.day-1)
 const {w,j,events}=sample
 const next=target=>advance(j,target-w.tick)
 const sheets=()=>threads(w)
 const first=sheets().find(x=>x.id===o.a)
 const second=sheets().find(x=>x.id===o.b)
 const ask=(i,q='那份回礼怎么样了？',after)=>learnedAnswer(w,{question:q,after},i,null,id=>events.get(id))
 const run='a-small-basket'
 assert.equal(w.identity.wear,'moon')
 assert.notEqual(first.source,second.source)
 assert.notEqual(first.who,second.who)
 assert.notEqual(first.k,second.k)
 assert(first.habit&&second.habit&&first.returned&&second.returned)
 next(o.tick-1)
 assert.equal(ask(0).event,null)
 const p=w.people[0],to=w.people[o.who],g=recipes[o.key]
 assert.equal(p.project.key,g.id)
 assert.equal(p.project.phase,'sale')
 assert.equal(p.bag.filter(l=>l.key===o.key).length,1)
 bindClip(w,run,first,true)
 const total=()=>[p,to].reduce((s,x)=>s+x.bag.filter(l=>l.key===o.key).length,0)
 const count=total()
 next(o.tick)
 const r=w.hands.parcels.at(-1)
 assert.equal(total(),count)
 assert.equal(r.id,o.id)
 assert.equal(r.prior.type,'sell')
 assert.equal(events.get(r.id).type,'share')
 assert.equal(events.get(r.work).type,'ready')
 assert.deepEqual(events.get(r.id).actors,[0,o.who])
 assert.deepEqual(events.get(r.id).prev.slice(0,4),[r.work,first.returned.id,second.returned.id,second.habit.id])
 assert.equal(w.people.flatMap(x=>x.bag).filter(l=>l.parcel===r.id).length,1)
 assert.equal(to.bag.find(l=>l.parcel===r.id).key,o.key)
 assert.equal(ask(0).event,r.id)
 assert.equal(ask(o.who).event,r.id)
 assert.equal(ask(o.teacher).event,null)
 assert.equal(notice(w,run).stage,'parcel')
 turnPage(w,run,notice(w,run))
 assert.equal(notice(w,run),undefined)
 // Same recipe and even a different recipient are insufficient.
 taste(w,to,{key:g.id},{id:o.id+1})
 taste(w,p,{key:g.id,parcel:r.id},{id:o.id+1})
 assert.equal(r.tasted,undefined)
 const candidates=()=>[{key:'puff',value:56,prev:[]},{key:g.id,value:53,prev:[]}]
 const uncooked=candidates()
 considerParcel(w,to,uncooked)
 assert.equal(uncooked[0].key,'puff')
 next(o.tasted.tick)
 assert.ok(!to.bag.some(it=>it.parcel===r.id))
 assert.equal(r.tasted.id,o.tasted.id)
 assert.ok(events.get(r.tasted.id).prev.includes(r.id))
 assert.equal(ask(o.who).event,r.tasted.id)
 assert.equal(ask(0).event,r.id)
 assert.equal(ask(0,'后来呢？',r.id).event,null)
 next(o.tasted.tick+24)
 const sweet=candidates()
 considerParcel(w,{...to,idea:null},sweet)
 assert.equal(sweet[0].key,g.id)
 for(const edit of [
   q=>q[0].order={id:1},q=>q[1].order={id:1},q=>q[0].letter=1,
   q=>q[0].value=91,q=>q[0].trace={id:1}
 ]){
   const list=candidates()
   edit(list)
   considerParcel(w,to,list)
   assert.equal(list[0].key,'puff')
 }
 const list=candidates()
 considerParcel(w,to,list,new Map([[g.id,1]]))
 assert.equal(list[0].key,'puff')
 next(o.tried.tick)
 assert.equal(r.attempt.other,'puff')
 assert.ok(r.attempt.gap>0&&r.attempt.gain>r.attempt.gap)
 assert.ok(events.get(r.attempt.id).prev.includes(r.tasted.id))
 assert.equal(events.get(r.tried.id).item,g.id)
 assert.equal(ask(0).event,r.id)
 assert.equal(ask(o.who).event,r.tried.id)
 assert.equal(notice(w,run),undefined)
 assert.ok(!personalPages(w,second).some(t=>t.at.id===r.tried.id||t.at.id===r.tasted.id))
 next(o.told.tick)
 assert.equal(ask(0).event,o.told.id)
 assert.equal(ask(0,'后来呢？',r.id).event,o.told.id)
 assert.equal(ask(o.teacher).event,null)
 assert.equal(notice(w,run).stage,'told')
 assert.equal(pageFor(w,r.told.id),'told.'+r.b)
 assert.deepEqual(new Set(events.get(r.told.met.id).actors),new Set([0,r.who]))
 assert.equal(events.get(r.told.id).place,events.get(r.told.met.id).place)
 assert.deepEqual(audit(w),[])
 next(o.day*48+5*48)
 assert.deepEqual(JSON.parse(JSON.stringify(volume(sample))),record)
 const series=windowStory(record,catalog).pages
 assert.equal(series[0].day,2)
 assert.equal(series.at(-1).day,169)
 assert.deepEqual(series.slice(-4).map(p=>p.stage),['parcel','taste','copied','told'])
 assert.ok(series.every((s,i)=>s.id===record.proof.find(q=>q.id===s.id)?.id&&(!i||s.id>series[i-1].id)))
 advance(j,48*63)
 assert.deepEqual(audit(w),[])
 assert.equal(pageFor(w,r.id),'parcel.'+r.b)
 assert.ok([r.work,r.id,r.tasted.id,r.attempt.id,r.tried.id,r.told.id,r.told.met.id].every(id=>handPins(w).includes(id)))
 for(const bad of [x=>x.teacher=x.who,x=>delete x.tasted,x=>x.attempt.other=x.key,x=>x.told.met.id=x.tried.id]){
   const copy=structuredClone(w)
   bad(copy.hands.parcels.find(x=>x.id===r.id))
   assert.ok(audit(copy).some(s=>s.includes('return parcel')))
 }
})

test('没有余钱、手头有单、候选人不方便时，回礼不能抢走物品',()=>{
 const w={edition:4,tidings:{},day:87,tick:4140,hands:{pages:[]},ties:{1:{value:30}}}
 const b={id:211,k:'harvest',key:'loaf',source:'solar',who:2,day:62,tick:2900,habit:{tick:3111,day:65},returned:{tick:3211,day:66},answer:{}}
 const a={id:19,k:'waning',key:'coat',source:'moon',who:1,day:4,tick:159,habit:{tick:312,day:7},returned:{tick:1011,day:22},answer:{}}
 w.hands.pages=[a,b]
 const p={id:0,n:{rest:70,food:71},bag:[],coins:100},g=recipes.loaf,q={start:4121,cost:9}
 const t={id:1,action:'read',books:[]}
 w.people=[p,t]
 const ok=()=>returnTo(w,p,q,g,[t],{type:'sell'})
 assert.ok(ok())
 for(const [o,key,value] of [[a,'who',2],[a,'source','solar'],[a,'returned',null],[b,'habit',null],
   [q,'order',42],[p,'coins',3],[p,'bag',[{key:'loaf'}]],[t,'action','sleep'],[t,'project',{key:'loaf'}]]){
   const prev=o[key]
   o[key]=value
   assert.equal(!!ok(),false,key)
   o[key]=prev
 }
 assert.equal(returnTo(w,p,q,g,[t],{type:'share',who:1}),undefined)
})
