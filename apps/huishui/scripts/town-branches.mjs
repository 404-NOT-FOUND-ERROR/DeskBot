// Matched worlds: change only what comes from the desk, not the weather seed or schedule.
import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {startTime} from '../src/town/service.mjs'
import {fields,vocations} from '../src/town/catalog.mjs'
import {post,channels} from '../src/town/signals.mjs'
const runs=Number(process.argv[2]||16)
assert(Number.isInteger(runs)&&runs>=1&&runs<=200)
const results=[],totals={}
for(const count of [1,3])totals[count]={comparisons:0,firstWishChanged:0,firstDayChanged:0,projectsChanged:0,moreOfTopic:0,startingHits:0,endHits:0}
function replay(seed,field,count){
  const works=[],observed=[]
  const j=begin({at:startTime,seed,region:'harbor',tz:480},{frame:()=>{},event:r=>{
    if(r.actors[0]===0&&r.type==='ready')works.push([r.day,r.item,r.field])
    if(r.type==='deliver'&&r.signal)observed.push(r.id)
  }})
  for(let d=1;d<=18;d++){
    advance(j,6)
    if([1,3,5].slice(0,count).includes(d))post(j,{kind:'letter',value:channels.letter[fields.indexOf(field)]})
    advance(j,42)
    assert.deepEqual(audit(j.w),[])
  }
  const q=j.w.identity.wishes[0]
  assert.equal(observed.length,count)
  return {carry:j.w.keepsake,first:q?.look||null,day:q?.day||null,works,firstSeven:Object.fromEntries(fields.map(k=>[k,works.filter(([d,v,f])=>d<=7&&f===k).length]))}
}
for(let i=0;i<runs;i++){
  const seed=i?'harbor-'+i:'白帆与麦香'
  const start=replay(seed,null,0),trials=[]
  if(!i)assert.deepEqual(start,replay(seed,null,0))
  for(const n of [1,3])for(const f of fields){
    const s=totals[n],d=replay(seed,f,n)
    assert.equal(start.carry,d.carry)
    s.comparisons++
    const wish=vocations[f].look,inc=d.firstSeven[f]-start.firstSeven[f]
    if(inc>0)s.moreOfTopic++
    if(start.first===wish)s.startingHits++
    if(d.first===wish)s.endHits++
    if(start.first!==d.first)s.firstWishChanged++
    if(start.day!==d.day)s.firstDayChanged++
    if(JSON.stringify(d.works)!==JSON.stringify(start.works))s.projectsChanged++
    trials.push({field:f,letters:n,first:d.first,day:d.day,week1Change:inc})
  }
  const {works,...baseline}=start
  results.push({seed,baseline,trials})
}
const report={days:18,region:'harbor',seeds:runs,daysWithMail:[1,3,5],hour:'09:00',totals,results}
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n',{flag:'wx'})
console.log(JSON.stringify(totals))
