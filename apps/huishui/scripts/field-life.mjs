// Diverse worlds with a shared start date and different seeds. The calendar
// operates without the camera, speech, LLM or a save. This measures the
// persistent social layer. The separate port-life run measures movement.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {begin,audit,step} from '../src/town/engine.mjs'
import {startTime} from '../src/town/service.mjs'
import {rank} from '../src/town/world.mjs'
import {serials,edition} from '../web/port/afterward.js'
const worlds=['鹿眠','钟楼的雪','白帆与麦香','青石渡口','雨后花房','水母夜航','四风原','寒山集']
const n=Number(process.argv[2]||4),days=Number(process.argv[3]||365)
assert.ok(Number.isInteger(n)&&n>0&&n<=worlds.length)
assert.ok(Number.isInteger(days)&&days>0&&days<=1461)
const totals=[],plus=(o,k,n=1)=>o[k]=(o[k]||0)+n
function counts(ties){
 const summary={}
 for(const q of ties)plus(summary,rank(q.value))
 return summary
}
for(const seed of worlds.slice(0,n)){
 const table=[],kinds={},keepers=new Set(),people=new Set(),turns=new Set()
 const nights=[],fairs=[],placed=[],route=new Set(),plans=new Set(),traces=new Set()
 const j=begin({at:startTime,tz:480,seed,circle:true},{
  event:e=>{
    plus(kinds,e.type)
    if(e.type==='nightMail')nights.push([e.day,e.actors.length])
    if(e.type==='excursion')route.add(e.episode)
    if(e.type==='laneFair')fairs.push(e.day)
    if(e.scenelet?.n===2)plans.add(e.scenelet.k)
    if(e.type==='shopLit'){
       for(const id of e.crew||[])keepers.add(id)
       placed.push(e.day)
    }
    if(['thanks','repair','meet','share','excursion','postTrip'].includes(e.type))for(const id of e.actors)people.add(id)
    if(e.type==='repair'||e.type==='thanks')turns.add(e.actors.slice().sort((a,b)=>a-b).join('.'))
  },frame(){}
 })
 const w=j.w
 let peak=0
 for(let i=1;i<=days*48;i++){
    step(j)
    const bad=audit(w)
    assert.deepEqual(bad,[],seed+' @ '+i+' '+bad.join(', '))
    if(i%48)continue
    const rows=serials(w)
    assert.equal(rows.length,66)
    for(const r of rows){
      const view=edition(r)
      if(view.length)traces.add(r.id)
      assert.ok(view.length<=4&&view.every(t=>t.id>0&&t.id<=w.eid))
    }
    const size=Buffer.byteLength(JSON.stringify(w))
    peak=Math.max(peak,size)
    const d=i/48
    if(d===1||d===7||d%30===0||d===days){
       const states=Object.values(w.circle.pairs).flatMap(t=>t.sides)
       table.push({day:d,ranks:counts(Object.values(w.ties)),owe:states.filter(t=>t.owe).length,
          regret:states.filter(t=>t.regret).length,grudge:states.filter(t=>t.grudge).length,
          maxWarmth:states.filter(t=>t.warmth>=28).length,maxTrust:states.filter(t=>t.trust>=29).length,
          travels:kinds.excursion||0,letters:kinds.shopLit||0,flowers:kinds.paperBloom||0,
          works:w.corners?.finished||0,nights:kinds.nightMail||0,events:w.eid,worldBytes:size})
    }
 }
 const totalsForTown={seed,days,tick:w.tick,eids:w.eid,peakStateBytes:peak,recordedPairs:traces.size,
   returningOrMakingUp:turns.size,participants:people.size,workersWhoHungLights:keepers.size,
   timeTogether:{dates:kinds.meet||0,misses:kinds.miss||0,help:kinds.help||0,
   reparation:kinds.repair||0,thanks:kinds.thanks||0,repayments:w.circle.returned,
   trips:kinds.excursion||0,tripDelays:kinds.fieldDelay||0,handnotes:kinds.postTrip||0,
   tripKinds:route.size,toursPerResident:w.circle.visits},
   townNotices:fairs.length,lampLetters:{requested:kinds.shopPost||0,hung:placed.length,postponed:kinds.shopLater||0,places:w.windows?.count},
   paper:{seeds:w.gardens?.folded||0,blooms:w.gardens?.bloomed||0,visits:w.gardens?.visits||0,expiredSeeds:w.gardens?.missed||0,byKind:w.gardens?.counts},
   projects:{finished:w.corners?.finished||0,unfinished:w.corners?.letGo||0,works:plans.size,seen:w.corners?.witnesses||0,byKind:w.corners?.played},
   mail:{sent:nights.length,withWitness:nights.filter(q=>q[1]).length,newCommissions:w.nights?.answered||0,byKind:w.nights?.dispatches},
   table}
 if(days>=365){
   assert.equal(people.size,12)
   assert.equal(keepers.size,24)
   assert.equal(traces.size,66)
   assert.equal(route.size,12)
   assert.equal(plans.size,8)
   assert.equal(Object.keys(w.nights.dispatches).length,4)
   assert.equal(Object.keys(w.gardens.counts).length,12)
   assert.ok(Math.min(...w.circle.visits)>0)
   assert.ok(placed.length&&nights.length&&kinds.repair&&kinds.thanks)
 }
 totals.push(totalsForTown)
 const {table:d,...sum}=totalsForTown
 console.log(seed,sum.eids,'trips',sum.timeTogether.trips,'works',sum.projects.finished,
   'letters',placed.length,'flowers',sum.paper.blooms,'mail',nights.length,'relationships',d.at(-1).ranks)
}
if(process.argv[4])writeFileSync(process.argv[4],JSON.stringify({days,worlds:totals},null,2)+'\n')
