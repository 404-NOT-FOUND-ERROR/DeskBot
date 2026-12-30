import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {tideBox,personalNote,testLetter} from '../src/town/current.mjs'
import {watershed,establish,expose,replenishYard} from '../src/town/foreshore.mjs'
import {anEntry,memoryFor,bankKeys,banks,pagesFor,workshop,treatments} from '../web/port/survey.js'

function play(t){
 const db=new Store(':memory:')
 t.after(()=>db.close())
 let service
 const reset=()=>{service=new TownService(db,()=>startTime,480,{key:'',fetch:()=>{throw Error('network')}})}
 reset()
 const get=(slot='lab')=>service.run(slot)
 const run=(body,slot='lab')=>service.run(slot,{body,rid:randomUUID(),expected:get(slot).revision})
 const wait=(target,extra={})=>run({op:'followYard',target,...extra})
 const trial=(target,lot)=>run({op:'shoreTrial',target,lot})
 return {db,run,reset,get,wait,trial}
}
function simulated(seed='行船'){
 return begin({circle:true,frontier:true,seed,at:startTime},{frame(){},event(){}})
}
const saw=(w,type)=>w.estates.log.filter(x=>x.type===type)

test('住处在先，第一位客人带来开店的理由；相同开局有相同来历，住处和装扮保留',t=>{
 const {get,wait,run}=play(t)
 const original=get().town
 assert.ok(!original.estates)
 const {town:w,result}=wait('frog')
 assert.ok(result.found)
 const s=w.estates,k=result.lot,h=s.houses[0],r=s.lands[k]
 assert.equal(k,'crook')
 assert.equal(h.lot,k)
 assert.equal(h.style,'frog')
 assert.equal(r.phase,6)
 assert.equal(r.who,h.who)
 assert.equal(w.identity.wear,original.identity.wear)
 assert.equal(workshop(r).cottage,'荷叶小食堂')
 assert.equal(w.people.length,12)
 const a=pagesFor(w,0)
 assert.deepEqual(a,pagesFor(w,k))
 const first=n=>a.find(x=>x.type===n)
 const ordered=['furnish','openRoom','hospitality','shoreUp','crossing','openLot'].map(k=>first(k).id)
 assert.deepEqual(ordered.slice().sort((u,v)=>u-v),ordered)
 assert.equal(first('furnish').display,'frog')
 assert.ok(first('hospitality').paid>=1)
 assert.notEqual(first('hospitality').actors[1],h.who)
 const letter=w.tidings.recent.find(m=>m.id===result.origin)
 assert.equal(letter.owner,0)
 assert.equal(letter.state,'made')
 assert.ok(letter.links.some(a=>a.id===r.opened))
 assert.ok(letter.links.some(a=>a.id===h.tools))
 assert.equal(h.pieces[0].from,letter.id)
 const steps=r.history.filter(x=>x.type!=='draftHouse')
 assert.deepEqual(steps.map(x=>x.phase),[1,2,3,4,5,6])
 for(const d of steps.slice(1)){
    assert.equal(new Set(d.actors).size,2)
    assert.ok(d.actors.includes(0))
    assert.ok(d.prev.length>0&&d.prev.every(t=>t<d.id))
    assert.deepEqual(anEntry(w,d.id),d)
    assert.equal(memoryFor(w,k+'.'+d.id).snapshot.phase,d.phase)
 }
 assert.deepEqual(audit(w),[])
 const back=run({op:'restore',id:result.backup}).town
 assert.equal(back.tick,original.tick)
 assert.ok(!back.estates)
 const next=wait('frog')
 assert.deepEqual(next.town.estates,s)
})
test('星灯失火会停业，重启仍保留残址；真实的工序完成之后，青瓦和证据留下来',t=>{
 const {run,wait,get,reset,trial}=play(t)
 const original=wait('frog'),{lot}=original.result
 const s=original.town.estates
 const current=trial('magnet',lot)
 assert.equal(original.town.tidings.count+1,current.town.tidings.count)
 reset()
 const w=get().town,d=w.estates.lands[lot].damage
 assert.equal(d.left,4)
 assert.equal(d.from.from,current.result.origin)
 assert.ok(anEntry(w,d.id).exercise)
 const present=original.town.people.filter(p=>p.place===lot&&p.action!=='sleep').map(p=>p.id).slice(0,2)
 assert.equal(present.length,2)
 assert.deepEqual(anEntry(w,d.id).actors,present)
 assert.ok(!w.estates.jobs.some(t=>t.lot===lot&&t.kind==='table'))
 assert.throws(()=>trial('snow',lot))
 assert.throws(()=>trial('river',lot))
 assert.deepEqual(get().town.estates,w.estates)
 const x=wait('mended',{lot})
 assert.ok(x.result.found&&x.result.ticks>4)
 const b=x.town,r=b.estates.lands[lot]
 assert.ok(!r.damage)
 assert.equal(r.repairs,1)
 assert.deepEqual(r.fixes,['blaze'])
 assert.equal(s.lands[lot].opened,r.opened)
 assert.ok(s.houses[0].tools===b.estates.houses[0].tools)
 assert.ok(s.houses[0].room===b.estates.houses[0].room)
 const story=r.history.slice(-5)
 assert.deepEqual(story.map(x=>x.type),['breakage','mending','mending','mending','mended'])
 assert.ok(story.slice(1).every((t,i)=>t.tick>story[i].tick&&t.actors.length===2&&t.prev.includes(story[i].id)))
 assert.equal(memoryFor(b,lot+'.'+d.id).snapshot.damage.type,'blaze')
 assert.deepEqual(memoryFor(b,lot+'.'+d.id).snapshot.fixes,[])
 assert.equal(memoryFor(b,lot+'.'+d.id).row.source.from,current.result.origin)
 assert.ok(b.tidings.recent.find(z=>z.id===current.result.origin).links.some(x=>x.id===xId(b,'mended')))
 assert.deepEqual(audit(b),[])
 const restored=run({op:'restore',id:x.result.backup})
 assert.deepEqual(restored.town.estates.lands[lot].damage,d)
 assert.deepEqual(wait('mended',{lot}).town.estates,b.estates)
})
function xId(w,type){return saw(w,type).at(-1).id}
test('风雪、雨水和烈日留下不同的改造，同日试演也必须扣除接收名额',t=>{
 const {get,run,wait,trial}=play(t)
 const k=wait('frog').result.lot
 for(const [key,type] of Object.entries({squall:'gust',snow:'frost',heat:'sun',rain:'wash'})){
    const a=trial(key,k)
    assert.equal(a.town.estates.lands[k].damage.type,type)
    const b=wait('mended',{lot:k})
    assert.ok(b.result.found)
    const r=b.town.estates.lands[k]
    assert.ok(r.fixes.includes(type))
    assert.ok(anEntry(b.town,r.cured).story.includes(treatments[type][1]))
    assert.deepEqual(audit(b.town),[])
 }
 run({op:'intakePolicy',owner:false,limit:0})
 const before=get().town
 assert.throws(()=>trial('magnet',k))
 assert.deepEqual(get().town.estates,before.estates)
})
test('日常镇不接受指定天灾或时间跳转，演练留档不会写进日常镇',t=>{
 const {run,get,trial}=play(t)
 const live=get('live')
 assert.ok(live.town.estates)
 for(const body of [{op:'followYard',target:'frog'},{op:'shoreTrial',target:'river',lot:'mica'},{op:'shoreTrial',target:'magnet'}])assert.throws(()=>run(body,'live'))
 assert.throws(()=>trial('river','__proto__'))
 assert.throws(()=>trial('magnet'))
 const next=trial('river','mica')
 const r=next.town.estates.lands.mica
 assert.equal(r.phase,1)
 assert.equal(r.first.from,next.result.origin)
 assert.equal(r.who,undefined)
 assert.equal(r.history[0].source.k,'river')
 assert.throws(()=>trial('river','mica'))
 assert.equal(run({op:'shorePolicy',enabled:false},'live').town.estates.events,false)
 assert.deepEqual(get('live').town.estates.lands,{})
 assert.equal(get().town.estates.events,true)
})
test('折射只提供条件。捎话和议题不会破坏；有冷却期，也能只保留新岸',()=>{
 const j=simulated(),w=j.w,s=w.estates
 const h=s.houses[0],r=expose(j,'crook',{hero:h})
 Object.assign(r,{who:0,phase:6,field:'baker',style:'frog',open:w.tick-80,opened:1})
 h.lot=r.k;h.stage=2
 // Inspect the gate directly without creating or running fabricated days.
 let n=w.eid
 const weather=extra=>watershed(j,{id:++n,k:'magnet',src:'field',carrier:'owl',...extra})
 for(let i=0;i<40;i++){weather({owner:0});weather({src:'voice'});weather({cat:'civic'})}
 s.events=false
 for(let i=0;i<80;i++)weather()
 assert.equal(s.totals.storms,0)
 s.events=true
 s.lastLoss=w.tick-8*48+1
 for(let i=0;i<80;i++)weather()
 s.lastLoss=w.tick-9*48
 r.hit=w.tick-21*48+1
 for(let i=0;i<60;i++)weather()
 assert.equal(s.totals.storms,0)
 r.hit=w.tick-21*48
 for(let i=0;i<80;i++)weather()
 assert.equal(s.totals.storms,1)
 assert.equal(r.damage.type,'blaze')
})
test('每片岸都能独立勘察。只有退潮不自动有桥，未选中的提案也不占掉其他地块',()=>{
 const j=simulated(),w=j.w
 const s=establish(w)
 const deck=new Set()
 for(const k of bankKeys){
   const q=banks[k]
   deck.add(q.area)
   const d={k:'river',id:++w.eid,src:'preview',carrier:'ferry'}
   watershed(j,d,{lot:k})
   assert.equal(s.lands[k].phase,1)
 }
 assert.equal(deck.size,9)
 assert.equal(s.totals.shores,16)
 assert.equal(s.totals.bridges,0)
 assert.equal(s.totals.cottages,0)
 assert.deepEqual(audit(w),[])
})
test('主人输入不占十封名额，半小时前留在岸边的来物不会遗失或重复触发',()=>{
 const j=simulated(),w=j.w
 tideBox(w);establish(w)
 for(let i=0;i<10;i++)testLetter(j,{k:'river',cat:'rehearsal'})
 assert.equal(w.tidings.count,10)
 assert.throws(()=>testLetter(j,{k:'river',cat:'rehearsal'}))
 const d=personalNote(j,{k:'frog',src:'voice',cat:'owner',label:'捎话'},0)
 assert.ok(d)
 replenishYard(j)
 assert.equal(w.tidings.count,10)
 assert.equal(w.estates.scan,d.id)
 const n=w.estates.log.length
 replenishYard(j)
 assert.equal(w.estates.log.length,n)
 advance(j,72)
 assert.deepEqual(audit(w),[])
})


test('两件间隔到达的外来物才能促成合建，材料运到另一间屋里后只扣一次',t=>{
 const {trial,wait,run}=play(t)
 const q=trial('river','plume')
 let r=q.town.estates.lands.plume
 assert.ok(r.first&&!r.common&&r.phase===1)
 const b=wait('commons',{lot:'plume'}),a=b.town.estates
 r=a.lands.plume
 assert.equal(b.result.found,true)
 assert.equal(r.common,'garden')
 assert.ok(r.phase===6&&r.opened&&r.bridge)
 assert.ok(r.first.from<r.proposal.from&&r.proposal.work>r.proposal.from)
 assert.notEqual(r.first.k,r.proposal.k)
 const d=b.town.tidings.recent.find(m=>m.id===r.proposal.from)
 assert.equal(r.steward,d.work.who)
 assert.equal(b.result.who,r.steward)
 assert.equal(r.proposal.work,d.work.id)
 assert.ok(d.day>r.day)
 assert.ok(d.links.some(v=>v.id===r.opened))
 assert.equal(r.bundle,r.opened)
 assert.ok(a.houses.every(h=>h.lot!=='plume'))
 assert.throws(()=>trial('magnet','plume'))
 const c=wait('frog')
 const seed=c.town.estates.lands.plume
 assert.ok(c.result.found)
 assert.ok(!seed.bundle)
 assert.equal(seed.loans.length,1)
 const use=seed.loans[0]
 assert.equal(use.lot,c.result.lot)
 assert.equal(use.from,r.opened)
 const holder=anEntry(c.town,use.id)
 assert.ok(holder.prev.includes(r.opened))
 assert.equal(holder.borrow.k,r.k)
 assert.ok(!memoryFor(c.town,'plume.'+r.seed).snapshot.common)
 assert.equal(memoryFor(c.town,'plume.'+r.opened).snapshot.bundle,r.opened)
 const restored=run({op:'restore',id:c.result.backup}).town
 assert.deepEqual(restored.estates.lands.plume,r)
 assert.deepEqual(audit(c.town),[])
})
test('地形决定公共用途，相同的来物在山口和沙漠留下不同的东西',t=>{
 for(const [k,name] of [['wheat','vane'],['mirage','well'],['birch','chimes']]){
    const {trial,wait}=play(t)
    trial('river',k)
    const x=wait('commons',{lot:k})
    assert.ok(x.result.found)
    const r=x.town.estates.lands[k]
    assert.equal(r.common,name)
    assert.ok(r.history.filter(d=>d.phase>=2).every(d=>new Set(d.actors).size===2&&d.actors.includes(r.steward)))
    assert.deepEqual(audit(x.town),[])
 }
})
test('不能靠捎话、当天同一件来物的复制品或没有做成的作品来认领公共岸地',()=>{
 const j=simulated()
 const w=j.w
 const token=testLetter(j,{k:'river',cat:'rehearsal'})
 watershed(j,token,{lot:'plume'})
 w.tidings.limit=0
 personalNote(j,{src:'voice',cat:'owner',k:'rain',label:'捎话'},0)
 advance(j,9*48)
 assert.ok(!w.estates.lands.plume.common)
 assert.deepEqual(audit(w),[])
})


import {storedLetter} from '../web/port/omens.js'
import {strandCover,strandFor} from '../web/port/strand.js'
import {cueAt,strokes} from '../web/port/foley.js'
import {memoryIds} from '../src/town/archive.mjs'
test('两片岸的来路可以连续看，60 件来物轮换后保留旧物轨迹。重放不改动存档',t=>{
 const {trial,wait,run,get,reset}=play(t)
 trial('river','plume')
 wait('commons',{lot:'plume'})
 wait('frog')
 trial('magnet','crook')
 const a=wait('mended',{lot:'crook'}).town
 const records=w=>strandFor(w,'crook',i=>'人'+i)
 const rows=records(a),loc=strandCover(a,'plume')
 assert.deepEqual(strandFor(a,'plume',i=>'人'+i),rows)
 assert.equal(loc.destination,'crook')
 assert.equal(loc.item,'一卷韧藤')
 const matter=a.estates.lands.plume
 const start=matter.first,second=matter.proposal
 assert.equal(rows[0].delivery,start.from)
 assert.ok(rows.some(e=>e.delivery===second.from&&e.kind==='made'&&e.who===matter.steward))
 assert.ok(rows.some(e=>e.id===loc.at&&e.story.includes(loc.item)))
 assert.equal(rows.at(-1).type,'mended')
 assert.equal(new Set(rows.map(e=>e.id)).size,rows.length)
 const ids=rows.map(n=>n.id)
 assert.deepEqual(ids,ids.toSorted((a,b)=>a-b))
 assert.deepEqual(strandCover(a,'crook'),loc)
 for(const row of rows){
    const token=row.delivery?{lens:'drift',focus:row.delivery+'.'+row.index}:
      {lens:row.lot?'quayhouse':'studio',focus:(row.lot||row.owner)+'.'+row.id}
    const cue=cueAt(a,token)
    assert.equal(cue.id,row.id)
    const seq=strokes(cue)
    assert.ok(seq.length)
    assert.deepEqual(seq,strokes(cue))
    for(const v of seq)assert.ok(v.at>=0&&v.at<5&&v.l>0&&v.f>0&&v.f<20000&&v.g<.15&&v.b>0&&v.p>=-1&&v.p<=1)
 }
 for(let i=0;i<4;i++)run({op:'advance',ticks:48*14})
 reset()
 const b=get().town
 assert.ok(!b.tidings.recent.some(d=>d.id===start.from))
 const doc=storedLetter(b,start.from)
 assert.equal(doc.archived,true)
 assert.ok(!doc.label&&!doc.reason)
 const pins=new Set(memoryIds(b))
 assert.ok(doc.route.every(q=>pins.has(q.id)))
 const before=JSON.stringify(b)
 const later=records(b)
 assert.deepEqual(JSON.stringify(b),before)
 assert.equal(later[0].id,rows[0].id)
 assert.ok(later.find(q=>q.id===start.from).delivery)
 assert.ok(later.some(q=>q.id===loc.at&&q.borrow.from===loc.from))
 assert.deepEqual(audit(b),[])
})
