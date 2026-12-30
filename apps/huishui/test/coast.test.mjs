import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {newBank,watershed} from '../src/town/foreshore.mjs'
import {anEntry,lastJourney,shoreAt,pagesFor,memoryFor,banks} from '../web/port/survey.js'
import {turtleStory} from '../web/port/strand.js'
import {course,sailed} from '../web/port/fairway.js'
import {origin} from '../scripts/natural-shore.mjs'
const empty={frame(){},event(){}}
const scene=k=>JSON.parse(readFileSync(new URL('../web/art/shorebook/'+k+'.json',import.meta.url)))
let atHome
function before(){
 if(!atHome){
   const j=begin(origin,empty)
   advance(j,scene('water').estates.passage.began-1)
   atHome=j.w
   assert.ok(!atHome.estates.passage)
 }
 return new Journal(structuredClone(atHome),empty)
}
const miss=t=>{const j=before();t(j.w.estates,j.w);advance(j,1);assert.ok(!j.w.estates.passage)}
test('无人指定的连续 155 天。新月让出旧岸，云鲸和暖盘启发了合建',()=>{
 const j=before(),w=j.w,s=w.estates
 const count=w.tidings.count
 advance(j,1)
 const t=s.passage
 assert.equal(t.held,63)
 assert.equal(t.source.k,'newMoon')
 assert.equal(t.source.src,'moon')
 assert.equal(t.began,w.tick)
 assert.equal(w.tidings.count,count+1)
 assert.equal(t.to,'mirage')
 assert.equal(t.from,'petals')
 assert.equal(shoreAt(w,t.from).phase,0)
 assert.equal(turtleStory(w,t,String).at(-1).id,t.depart)
 assert.equal(memoryFor(w,t.from+'.'+t.depart).snapshot.phase,1)
 assert.ok(!s.lands[t.to]&&!s.lands[t.from])
 const lead=t.due-t.began
 assert.equal(lead,18)
 advance(j,lead/2)
 const half=scene('water')
 assert.deepEqual(s.passage,half.estates.passage)
 assert.equal(w.tick,half.tick)
 assert.equal(sailed(t,w.tick),.5)
 const loaded=new Journal(JSON.parse(JSON.stringify(w)),empty)
 for(const x of [loaded,j]){
    advance(x,lead/2-1)
    assert.ok(x.w.estates.passage)
    advance(x,1)
    const s=x.w.estates,r=s.lands[t.to]
    assert.ok(!s.passage)
    assert.equal(r.phase,1)
    assert.equal(r.who,undefined)
    assert.equal(r.common,undefined)
    const at=anEntry(x.w,r.seed)
    assert.ok(at.prev.includes(t.depart)&&at.prev.includes(t.source.from))
    const end=scene('turtle')
    advance(x,end.tick-x.w.tick)
    assert.deepEqual(audit(x.w),[])
    assert.equal(r.common,'well')
    assert.equal(r.proposal.carrier,'whale')
    assert.equal(r.opened,end.estates.lands[t.to].opened)
    const film=turtleStory(x.w,t,String)
    assert.ok(film.some(e=>e.type==='receipt'&&e.kind==='made'))
    assert.equal(film.at(-1).type,'commonsOpen')
    assert.equal(film.at(-1).day,155)
    assert.ok(film.every((r,i)=>!i||r.id>film[i-1].id))
    assert.deepEqual([...new Set(film.flatMap(e=>e.actors||[]))].sort(),[0,1,11,2,6])
    assert.deepEqual(lastJourney(x.w,t.to),t)
 }
 assert.deepEqual(JSON.parse(JSON.stringify(loaded.w.estates)),JSON.parse(JSON.stringify(w.estates)))
})
test('手选的地、拟建的地和有人驻留的地，不会被腾空。关掉风浪也阻止出发',()=>{
 miss(s=>{s.events=false})
 miss(s=>{for(const r of Object.values(s.lands))if(r.phase===1)r.first.src='preview'})
 miss((s,w)=>{for(const r of Object.values(s.lands))if(r.phase===1)r.day=w.day-31})
 miss(s=>{s.lands.petals.who=9})
 miss(s=>{s.lands.petals.common='garden'})
 miss(s=>{s.lands.petals.bridge=38222})
 miss(s=>{s.lastDrift=atHome.tick-44*48})
 for(const change of [{src:'preview'},{owner:0},{cat:'civic'},{src:'voice'}]){
    const j=before()
    const letter={id:j.w.eid+1,k:'newMoon',src:'moon',cat:'orbit',carrier:'owl'}
    watershed(j,{...letter,...change})
    assert.ok(!j.w.estates.passage)
 }
})
test('潮背龟在途时，起点与终点都不受新一封信抢占。暂停风浪仍会靠岸',t=>{
 const j=before()
 advance(j,5)
 const w=j.w,s=w.estates,p=s.passage
 for(const bank of Object.keys(banks)){
    if(!s.lands[bank]&&bank!==p.to&&bank!==p.from&&bank!=='crook')s.lands[bank]={k:bank,phase:1,day:w.day}
 }
 assert.equal(newBank(w,'sky','local'),undefined)
 assert.equal(newBank(w,'baker','frog'),'crook')
 const db=new Store(':memory:')
 t.after(()=>db.close())
 const a=new TownService(db,()=>startTime,480,{key:''})
 const lab=a.run('lab'),fresh=before()
 advance(fresh,5)
 a.archive.set.run('lab',lab.run,lab.revision+1,JSON.stringify(fresh.w))
 const send=body=>a.run('lab',{body,rid:randomUUID(),expected:a.run('lab').revision})
 for(const lot of [p.to,p.from])assert.throws(()=>send({op:'shoreTrial',target:'river',lot}),/航程/)
 assert.equal(a.run('lab').town.tick,w.tick)
 send({op:'shorePolicy',enabled:false})
 const v=send({op:'followYard',target:'moored',lot:p.to})
 assert.equal(v.town.tick,p.due)
 assert.equal(v.result.ticks,p.due-w.tick)
 assert.equal(v.town.estates.lands[p.to].seed,v.result.id)
 assert.equal(v.town.estates.events,false)
 assert.equal(v.town.estates.beds[p.from].phase,0)
 assert.ok(!v.town.estates.passage)
 assert.deepEqual(audit(v.town),[])
})
test('同一处浅滩再次露出后，旧航程仍能看，不能串到后来的来信',()=>{
 const j=before()
 advance(j,1)
 const t=j.w.estates.passage
 advance(j,14*48)
 const later=j.w.estates.lands[t.from]
 assert.ok(later&&later.seed>t.depart)
 const record=turtleStory(j.w,t,String)
 assert.ok(record.some(e=>e.id===t.depart))
 assert.ok(!record.some(e=>e.id===later.seed))
 assert.equal(memoryFor(j.w,t.from+'.'+t.seed).snapshot.first.from,anEntry(j.w,t.seed).source.from)
 assert.ok(pagesFor(j.w,t.from).some(e=>e.id===later.seed))
 assert.deepEqual(audit(j.w),[])
})
test('外海航向和地图使用同一路线，旧岸至新岸中途没有折返或重新穿过沙洲',()=>{
 const banksUsed=Object.values(banks).filter(q=>q.k!=='crook')
 for(const a of banksUsed)for(const b of banksUsed){
    if(a.area===b.area)continue
    const l=course({from:a.k,to:b.k}),r=course({from:b.k,to:a.k})
    for(let i=0;i<=20;i++){
       const p=l.sample(i/20),q=r.sample(1-i/20)
       assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.0001)
    }
 }
})
