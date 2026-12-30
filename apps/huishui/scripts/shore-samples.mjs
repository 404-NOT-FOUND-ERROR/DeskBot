// Compile only the built-in, offline rehearsal. Never read a user's DB.
// Every chapter, including each fork, is created by the same town service
// used by the lab. The reader only needs a static GET and the WebGL scene.
import {mkdirSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import {Store} from '../src/store.mjs'
import {offshore} from './natural-shore.mjs'
import {TownService,startTime,sceneFacts} from '../src/town/service.mjs'
import {cast,places} from '../src/town/catalog.mjs'
import {strandFor,turtleStory} from '../web/port/strand.js'
import {audit} from '../src/town/engine.mjs'
import {banks,treatments} from '../web/port/survey.js'
import {openTerrain} from '../web/port/commons.js'
import {objects} from '../web/port/omens.js'
const out=new URL('../web/art/shorebook/',import.meta.url)
mkdirSync(out,{recursive:true})
const json=(name,v)=>writeFileSync(new URL(name+'.json',out),JSON.stringify(v)+'\n')
const papers={}
let side
function writeScene(key,w){
   for(const k of ['recent','highlights','memories','diary','explain'])delete w[k]
   for(const k of ['ideas','pond','imported','notes','loans','trips','thoughts','known','stamps','letters','facts','memory','seen','made','used','kept'])delete w.tide[k]
   const all=JSON.stringify(w)
   assert.ok(!all.includes('http://')&&!all.includes('https://'))
   json(key,w)
   return all.length
}
function compile(key,lot,hazard){
 const db=new Store(':memory:')
 try{
    const t=new TownService(db,()=>startTime,480,{key:'',fetch:()=>{throw Error('offline only')}})
    let v=t.run('lab')
    const step=(op,target,lot)=>{
       v=t.run('lab',{body:{op,target,...(lot&&{lot})},expected:v.revision,rid:randomUUID()})
       assert.ok(v.result?.found,key+' '+target)
    }
    step('shoreTrial','river',lot)
    step('followYard','commons',lot)
    const completed=v.town.estates.lands[lot]
    const guest=key==='soup'
    let strike,returning
    if(hazard){
       step('followYard','frog')
       if(guest){
          strike=v.result.id
          step('followYard','hospitality','crook')
       }else{
          step('shoreTrial',hazard,'crook')
          strike=v.result.id
          step('followYard','mended','crook')
       }
       returning=v.result.id
    }
    const w=v.town
    assert.deepEqual(audit(w),[])
    assert.equal(w.estates.lands[lot].phase,6)
    const name=i=>i===0?w.name:cast[i].name
    const site=hazard?'crook':lot
    const cut=strandFor(w,site,name)
    if(key==='birch'){
       const p=completed.proposal
       assert.equal(p.carrier,'whale')
       assert.equal(p.k,'waxing')
       const index=cut.findIndex(t=>t.delivery===p.from&&t.kind==='shared')
       assert.ok(index>=0)
       side={from:p.from,index}
    }
    if(key==='magnet'){
       const d=w.tidings.recent.find(d=>d.id===side.from)
       assert.ok(d&&d.k==='waxing'&&d.carrier==='whale')
       assert.equal(d.find.who,9)
       assert.equal(d.work.who,0)
       assert.equal(completed.proposal.k,'rain')
       assert.ok(!cut.some(t=>t.delivery===side.from))
    }
    assert.ok(cut.length>3)
    if(hazard)assert.equal(cut.at(-1).id,returning)
    const a=w.estates.lands[site]
    const shock=a.history.find(e=>e.id===strike)
    const entry=a.history.find(e=>e.type==='openLot')
    const reason=guest?null:hazard?a.history.find(e=>e.type==='breakage').source:completed.first
    const conditions=guest?{k:null,place:'crook'}:w.tidings.recent.find(d=>d.id===reason.from)
    if(!guest){
       assert.ok(conditions&&conditions.src==='preview')
       assert.equal(conditions.k,hazard||'river')
       if(hazard)assert.ok(entry.id<strike&&strike<returning)
    }else assert.equal(cut.at(-1).type,'hospitality')
    const q=guest?['厨房平安开门','一小碗荷叶汤']:hazard?treatments[shock.damage]:null,b=hazard?null:openTerrain(a)
    const facts=papers[key]={lot:site,day:w.day,k:conditions.k,thing:guest?'不投递':objects[conditions.k].item,
      title:hazard?q[0]:b.name,site:banks[site].name,
      piece:hazard?q[1]:b.item,at:reason?.from,where:conditions.place,
      done:hazard?returning:a.opened,stamp:hazard?shock.at:a.history.at(-1).at,
      landmark:hazard?strike:a.history.find(e=>e.type==='drawCommon').id,
      workers:[...new Set(a.history.filter(e=>!strike||e.id>=strike).flatMap(e=>e.actors))],
      trigger:hazard?entry.id:completed.first.from}
    // Exclude changing service values, pending jobs unrelated to rendering,
    // and all tool sessions. The walkable stage reads only the demo town.
    console.log(key,w.day,w.eid,writeScene(key,w),facts.title,facts.piece,cut.length)
 }finally{db.close()}
}
for(const k of ['plume','wheat','birch','mirage'])compile(k,k,null)
for(const k of ['magnet','rain','snow','squall','heat','soup'])compile(k,'plume',k)
const profiles=cast.map(p=>p.name)
const names=Object.fromEntries(Object.entries(places).map(([k,v])=>[k,v.name]))
for(const a of Object.values(papers).filter(q=>q.lot==='crook')){
 assert.equal(a.trigger,papers.magnet.trigger)
 if(a.k)assert.equal(a.at,papers.magnet.at)
}
{
 const {half,arrival}=offshore()
 const t=half.estates.passage,r=arrival.estates.lands[t.to]
 const rows=turtleStory(arrival,t,i=>profiles[i])
 assert.equal(t.from,'petals')
 assert.equal(t.to,'mirage')
 assert.equal(t.held,63)
 assert.equal(t.due-t.began,18)
 assert.equal(t.source.k,'newMoon')
 assert.equal(r.common,'well')
 assert.equal(r.steward,0)
 assert.equal(r.proposal.carrier,'whale')
 assert.equal(r.proposal.k,'clear')
 assert.deepEqual([...new Set(rows.flatMap(e=>e.actors||[]))],[0,2,6,1,11])
 assert.deepEqual(rows.map(e=>e.type),['receipt','shoreUp','receipt','driftOff','shoreUp','receipt','receipt','drawCommon','commonsBridge','commonsBuild','commonsBuild','commonsBuild','commonsOpen'])
 assert.equal(rows[0].day,87)
 assert.equal(rows.at(-1).day,155)
 papers.turtle={lot:t.to,title:'会游泳的浅滩',day:arrival.day,done:r.opened,site:banks[t.to].name,landmark:t.depart,seed:arrival.seed}
 console.log('turtle',arrival.day,t.depart,writeScene('turtle',sceneFacts(arrival)),writeScene('water',sceneFacts(half)),rows.length+1)
}
json('catalog',{papers,profiles,names,side})
