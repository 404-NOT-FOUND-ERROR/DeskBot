// Free-standing street rehearsal. One passer-by crosses each plaza while the
// exact guest controllers and the real, baked collision graph are in use.
// No user database, graphics driver, live weather or model calls are needed.
import {portFixture} from './port-fixture.mjs'
import {writeFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'

const requested=process.argv[2]||'晴梨与风铃'
const seconds=Number(process.argv[3]||90)
assert(Number.isFinite(seconds)&&seconds>=4&&seconds<=3600)
const {map,paths,traffic,plan,f}=await portFixture(requested)
const {parkVisitors}=await import('../web/port/fairgoers.js')
const {allotment,milestones}=await import('../web/port/gardenworks.js')
const {chartVersion}=await import('../web/port/basin.js')
const {Group}=window.THREE
const stages=plan.regions.map(r=>({r,landform:new Group()}))
const crew=parkVisitors(f,stages,plan)
const summary={
  version:chartVersion,seed:plan.seed,seconds,frames:0,plots:f.parks.layout.sites.length,
  visitors:crew.bodies.length,promenades:0,thresholds:0,projects:0,positions:0,offPath:0,
  overlap:0,underOne:0,nearest:Infinity,nearestPassing:Infinity,farStep:0,
  passingTrips:0,crossings:0,moved:0,turns:0,delayed:0,plazas:[]
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const near=([x,z],safe=()=>true)=>{
  for(let i=0;i<105;i++){
    const p=[x+.218*Math.sqrt(i)*Math.sin(2.4*i),z+.218*Math.sqrt(i)*Math.cos(2.4*i)]
    if(map.canWalk(...p)&&safe(...p))return p
  }
}
const t0=performance.now()
for(const company of crew.troupe){
  const {r,bodies,seats,visitors}=company
  const good=pt=>pt&&map.canWalk(...pt)
  assert(good(r.entry)&&paths.walkPath([-2.67,8.465],r.entry).length,r.name+' entry')
  for(const {end} of r.links){
    const pt=near(end)
    const route=pt&&paths.walkPath(r.entry,pt)
    assert(route?.length,r.name+' threshold')
    summary.thresholds++
  }
  if(r.outlook){
    assert(good(r.outlook)&&paths.walkPath(r.entry,r.outlook).length,r.name+' outlook')
    summary.promenades++
  }
  const planForStreet=allotment(plan.seed,r)
  const ready=milestones(planForStreet,{stats:{[planForStreet.event]:1000000}})
  summary.projects+=ready.plans.length
  assert(ready.plans.every(d=>d.phase===3))
  assert(bodies.length&&seats.length)
  company.update({sky:'clear'},14,true)
  company.advance(0,[],false)
  const allow=(x,z)=>bodies.every(o=>Math.hypot(o.x-x,o.z-z)>1.44)
  const from=near(r.entry,allow)||near(r.links[0].end,allow)
  assert(from,r.name+' passer')
  const p=traffic.walker(19,...from,.1,2.233)
  const local=[p]
  const figures=[...bodies,p]
  const last=figures.map(o=>[o.x,o.z])
  let trips=0,wait=0,long=0,under=0
  const dt=1/30
  for(let i=0;i<seconds*30;i++){
    if(i===Math.floor(seconds*30*.512))company.update({sky:'rain'},13,false)
    if(i===Math.floor(seconds*30*.637))company.update({sky:'clear'},14,true)
    if(i===Math.floor(seconds*30*.814))company.update({sky:'clear'},23,false)
    if(i===Math.floor(seconds*30*.894))company.update({sky:'clear'},10,false)
    if(!p.route){
      const choices=seats.filter(a=>allow(a.x,a.z)).sort((a,b)=>gap(b,p)-gap(a,p))
      for(const s of choices)if(gap(p,s)>4.2&&traffic.send(p,[s.x,s.z],.25,undefined,40))break
      wait=0
    }
    for(let j=0;j<figures.length;j++){
      const o=figures[j]
      last[j]=o.hidden?null:[o.x,o.z]
    }
    traffic.shareSidewalk(p,null)
    company.advance(dt,local,false)
    if(p.route&&traffic.stride(p,dt,local)){trips++;wait=0}
    if(p.route&&p.moved<.002)wait+=dt
    else wait=0
    long=Math.max(long,wait)
    summary.frames++
    for(let j=0;j<figures.length;j++){
      const a=figures[j]
      if(a.hidden)continue
      summary.positions++
      if(!map.canWalk(a.x,a.z))summary.offPath++
      if(last[j]&&Math.hypot(a.x-last[j][0],a.z-last[j][1])>.137)summary.farStep++
      for(let k=j+1;k<figures.length;k++){
        const b=figures[k]
        if(b.hidden)continue
        const d=gap(a,b)
        if(d<1){under++;summary.underOne++}
        if(d<traffic.narrowPass-1e-6)summary.overlap++
        if(d<summary.nearest)summary.nearest=d
        if(b===p){
          if(d<summary.nearestPassing)summary.nearestPassing=d
          if(d<1.75)summary.crossings++
        }
      }
    }
  }
  const turns=visitors.reduce((s,g)=>s+g.turns,0)
  const moved=bodies.reduce((s,g)=>s+g.distance,0)
  company.advance(0,local,true)
  assert(bodies.every(o=>o.hidden))
  summary.moved+=moved
  summary.turns+=turns
  summary.passingTrips+=trips
  summary.delayed=Math.max(summary.delayed,long)
  summary.plazas.push({key:r.key,visitors:bodies.length,stops:seats.length,trips,turns,long:+long.toFixed(2),under,meters:+moved.toFixed(1)})
}
const out=JSON.stringify(summary,null,2)
if(process.argv[4])writeFileSync(process.argv[4],out+'\n')
const {plazas,...all}=summary
console.log(JSON.stringify({...all,runtime:+((performance.now()-t0)/1000).toFixed(1)}))
console.log(plazas.map(p=>p.key+' '+p.trips+'/'+p.turns+' ('+p.long+'s)').join(', '))
assert.equal(summary.offPath,0)
assert.equal(summary.overlap,0)
assert.equal(summary.farStep,0)
if(crew.bodies.length&&seconds>=30){
  assert(summary.passingTrips>0)
  assert(summary.turns>crew.bodies.length)
  assert(summary.moved>crew.bodies.length*seconds*.1)
}
