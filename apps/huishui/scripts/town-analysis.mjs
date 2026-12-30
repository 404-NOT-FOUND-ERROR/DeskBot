// Reproducible, paired comparisons of the same inhabitants and starting
// conditions. Offline. The contract is described alongside the release evidence.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {names,arms,report,visits} from './life-branches.mjs'
import {at,sample} from './press-day.mjs'

const total=(a,k)=>a.reduce((n,t)=>n+(k?t[k]:t),0)
export function summarize(rows){
  const seeds=[...new Set(rows.map(t=>t.seed))]
  const {days}=rows[0]
  const find=(seed,arm)=>rows.find(t=>t.seed===seed&&t.arm===arm)
  const stages=rows.flatMap(t=>t.stages)
  assert.equal(rows.length,arms.length*seeds.length)
  for(const seed of seeds)for(const arm of arms){
    const t=find(seed,arm)
    assert(t&&t.days===days&&t.peak<=10&&t.stages.length===t.offers)
    if(['alone','desk'].includes(arm))assert.equal(t.entries,0)
    if(['alone','outside'].includes(arm))assert.equal(t.notes,0)
    if(t.notes)assert.equal(t.notes,visits.length)
  }
  const byArm=Object.fromEntries(arms.map(arm=>{
    const a=rows.filter(t=>t.arm===arm),qs=a.flatMap(t=>t.stages)
    return [arm,{
      runs:a.length,offers:qs.length,wears:total(a,'wears'),
      did:qs.filter(t=>t.fulfilled>0).length,withRoleScore:qs.filter(t=>t.done>0).length,changedPick:qs.filter(t=>t.done===2).length,
      told:qs.filter(t=>t.shown>0).length,neighbourMade:qs.filter(t=>t.neighbour>0).length,withConversationScore:qs.filter(t=>t.answer>0).length,heardBack:qs.filter(t=>t.heard>0).length,
      names:new Set(qs.map(t=>t.name)).size,peak:Math.max(...a.map(t=>t.peak)),
      externalDeliveries:total(a,'entries'),directInteractions:total(a,'notes')
    }]
  }))
  const pairs=[['alone','desk'],['alone','outside'],['alone','together'],['desk','together'],['outside','together']]
  function compare(a,b){
    const both=seeds.map(seed=>[find(seed,a).stages[0],find(seed,b).stages[0]]).filter(([x,y])=>x&&y)
    const different=k=>both.filter(([x,y])=>x[k]!==y[k]).length
    return {a,b,pairs:both.length,changedFirstName:different('name'),changedFirstWork:different('key'),changedFirstDay:different('day'),changedFirstSilhouette:different('look')}
  }
  return {
    edition:4,at:new Date(at).toISOString(),days,arms,seeds:seeds.length,runs:rows.length,
    publicSamples:sample.length,publicSources:new Set(sample.map(t=>t.src)).size,visits,
    simulatedResponses:true,
    offers:stages.length,wears:total(rows,'wears'),distinctNames:new Set(stages.map(t=>t.name)).size,
    byArm,firstWish:pairs.map(t=>compare(...t)),
    records:seeds.map(seed=>({seed,...Object.fromEntries(arms.map(arm=>[arm,find(seed,arm).stages.map(t=>[t.day,t.name,t.key,t.look])]))}))
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const rows=[]
  for(const seed of names.slice(0,24))for(const arm of arms)rows.push(report(seed,arm,90))
  console.log(JSON.stringify(summarize(rows),null,2))
}
