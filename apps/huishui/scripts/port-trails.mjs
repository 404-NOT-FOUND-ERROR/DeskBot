// Walk the actual routes, in both directions, with all static props loaded.
// Browser, database and LLM credentials are not needed for this program.
import {portFixture} from './port-fixture.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {map,paths,traffic}=await portFixture()
const {circuit,railLength,lookouts}=await import('../web/port/ranges.js')
const {spans}=await import('../web/port/terrain.js')
const {surfaces}=await import('../web/port/roadbook.js')
const {openAir,rehearse,sheepAt,advanceAir,progress}=await import('../web/port/oddities.js')
const {service,advanceRail,blocked,crossingAt,pedestrian,atCar,ahead}=await import('../web/port/tramline.js')
const {standing,paths:hall}=await import('../web/port/fieldwalk.js')
const {episodes}=await import('../web/port/almanac.js')

function streets(){
 const blocked=[],track=[],routes={},kinds={},widths=[]
 for(const lane of map.lanes){
    const {a,kind,pts}=lane
    kinds[kind]=(kinds[kind]||0)+1
    widths.push(surfaces[kind][0])
    for(const {x,z} of pts)if(!map.canWalk(x,z))blocked.push([a,kind,x,z])
 }
 for(const [k,[,,x,z]] of Object.entries(lookouts)){
    const route=paths.journey(map.stops.square,[x,z])
    assert.ok(map.canWalk(x,z)&&route&&route.p.every((p,i)=>!i||paths.clearWay(route.p[i-1],p)),k+' cannot be reached')
    routes[k]=+route.getLength().toFixed(3)
 }
 for(let i=0;i<358;i++)for(const s of [0,-.582,.582]){
   const [x,z]=circuit(i/358*railLength,s)
   if(!map.canWalk(x,z))track.push([x,z])
 }
 return {lanes:map.lanes.length,kinds,min:Math.min(...widths),max:Math.max(...widths),spans:spans.map(q=>q.name),blocked,track,routes}
}
function outings(){
  let n=0,errors=[]
  for(const {point:k} of Object.values(episodes)){
   const spots=standing(k,12)
   assert.ok(spots.length>=3)
   for(const s of spots.slice(0,3))for(const j of Object.keys(map.sites)){
     for(const [from,to] of [[s,hall[j]],[hall[j],s]]){
        const o=paths.journey(from,to);n++
        if(!o||!o.p.every((p,i)=>!i||paths.clearWay(o.p[i-1],p)))errors.push([k,j,from,to])
     }
   }
  }
  return {n,errors}
}

function approaches(hz=30,speed=2.313){
  const {walker,send,stride}=traffic
  let attempts=0,closest=1,overlap=0,slow=[],fail=[],tWorst=0,times=[],bad=0,worst
  for (const h of [0,1,2,3])for(const n of [-3,-2,-1,0,1,2,3])for(const l of [-2.49,-.19,.19,2.49])for(const side of [-1,1])for(const shift of [0,1.335]){
   const line=service(),pos=crossingAt(h)
   const car=line.trams[0]
   Object.assign(car,{s:pos+shift-2.6,dwell:0,at:h})
   Object.assign(line.trams[1],{s:pos+38,dwell:4,at:(h+2)%4})
   const [x,z,yaw]=circuit(pos)
   const u=Math.sin(yaw),v=Math.cos(yaw)
   const from=[x+u*(3+n*.7)+v*l,z+v*(3+n*.7)-u*l]
   const to=[x-u*6.51+v*side*2.93,z-v*6.51-u*side*2.93]
   if(!map.canWalk(...from)||!map.canWalk(...to)||blocked(line,...from,.432))continue
   const b=walker(3,...from,yaw+Math.PI,speed)
   if(!send(b,to,0))continue
   attempts++
   let i=0,still=0,old=[b.x,b.z],max=0,min=1
   while(b.route&&i<24*hz){
      advanceRail(line,1/hz,[b])
      stride(b,1/hz,[b],1,line)
      if(!map.canWalk(b.x,b.z))bad++
      if(blocked(line,b.x,b.z,0))overlap++
      if(blocked(line,b.x,b.z,.35))min=0
      if(Math.hypot(old[0]-b.x,old[1]-b.z)>.34){old=[b.x,b.z];still=0}else still++
      max=Math.max(max,still)
      i++
   }
   closest=Math.min(closest,min)
   if(tWorst<max){tWorst=max;worst=[h,n,l,side,shift,from,to,i,b.x,b.z]}
   if(max>hz*6)slow.push([h,n,l,side,shift,max])
   if(b.route)fail.push([h,n,l,side,shift,max])
   times.push(i/hz)
  }
  return {hz,speed,attempts,overlap,bad,clear:!!closest,slow:slow.length,fail:fail.length,longest:tWorst/hz,worst,failures:fail.slice(0,7),delays:slow.slice(0,8),median:times.sort((a,b)=>a-b)[Math.floor(times.length*.5)]}
}

function flocks(){
  const w={day:3,at:new Date("2026-05-29T03:00:00.000Z").valueOf(),tz:480,tick:0,season:'春',sky:'clear'}
  let maxWait=0,crossings=0,hit=0,passenger=0,road=0,vehicle=0,tracked=0,stalled=0,r=Infinity
  const s=openAir('奇遇公路')
  for(let i=0;i<120;i++){
    advanceAir(s,2.785,w)
    const trial=rehearse(s,'flock',(i*75311)>>>0)
    const a=trial.active
    for(let j=0;j<2400&&!a.done;j++){
      advanceAir(trial,1/48,w,[],true)
      const line=trial.line,{trams,post}=line
      const steps=post.map(pedestrian)
      if(a.closed&&post[0].move>0)road++
      for(const car of trams){
        for(let k=0;k<a.n;k++){
          const p=sheepAt(a,k)
          if(atCar(car,p.x,p.z,.359)){hit++;if(hit===1)console.log("hit",p,car,progress(a))}
        }
        if(steps.some(q=>atCar(car,q.x,q.z,.294)))passenger++
        r=Math.min(r,ahead(car.s,trams[1-car.id].s))
      }
    }
    maxWait=Math.max(maxWait,a.defer)
    if(!a.done||a.closed)stalled++
    if(a.delays>.071)tracked++
    crossings++
  }
  return {crossings,hit,passenger,road,r,tracked,maxWait,stalled}

}

const report={streets:streets(),excursions:outings(),crossings:approaches(),sheep:flocks()}
const {streets:s,excursions:t,crossings:c,sheep:f}=report
if(process.argv.includes('--rates')){
  report.rates=[[24,1.95],[30,2.84],[50,2.205],[60,2.313],[20,2.313]].map(pair=>approaches(...pair))
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report))
assert.equal(s.blocked.length,0)
assert.equal(s.track.length,0)
assert.ok(Object.keys(s.routes).length>=16&&s.spans.length>=14)
assert.equal(t.errors.length,0)
assert.ok(t.n>=576)
for(const trip of [c,...report.rates||[]])assert.ok(trip.attempts>=300&&trip.overlap===0&&trip.bad===0&&trip.fail===0,JSON.stringify(trip))
assert.ok(f.crossings===120&&f.hit===0&&f.passenger===0&&f.stalled===0&&f.tracked>0)
