// Real pose sampler. Uses the same doors, tracks, choreography and crowd as the browser.
// node scripts/turn-study.mjs ticks seed output.json
import {writeFileSync} from 'node:fs'
import {begin,step} from '../src/town/engine.mjs'
import {sampleSteps,startTime} from '../src/town/service.mjs'
import {facilities} from '../src/town/world.mjs'
import {portFixture} from './port-fixture.mjs'
const {world,f,citizens,PHYSICS_HZ,plan}=await portFixture(process.env.TOWN_LAND||'晴梨与风铃')
window.addEventListener=document.addEventListener=()=>{}
const {streetcast}=await import('../web/port/streetcast.js')
const {service,advanceRail}=await import('../web/port/tramline.js')
const {passing}=await import('../web/port/passing.js')
const actors=citizens(world),life=streetcast(world,f),tram=service(),dt=1/PHYSICS_HZ
const seed=process.argv[3]||'sheltered',ticks=+(process.argv[2]||14)
const groups=['residents','neighbours'].map(()=>({
  samples:0,walking:0,pivot:0,reverses:0,slips:0,plants:0,headFlicks:0,accHigh:0,angularHigh:0,
  fastBack:0,pivotWobble:0,shiftHigh:0,grounded:0,drag:0,flights:0,release:0,touch:0,drive:0,carry:0,soleLow:0,peak:{},sums:{},worst:{}
}))
const cap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x))), delta=x=>Math.atan2(Math.sin(x),Math.cos(x))
const fixed=x=>+x.toFixed(5)
const prev=new Map(),vec=new window.THREE.Vector3()
const snapshot=o=>{
  let a=o.root.rotation.y
  return {t:frames,a,x:o.root.position.x,z:o.root.position.z,h:a+o.head.rotation.y,
    f:o.feet.map((m,i)=>{m.getWorldPosition(vec);return [vec.x,vec.y,vec.z,!!o.strides?.feet[i].plant,o.strides?.feet[i].height??0]})}
}
function inspect(id,o,g){
  if(!o.root.visible||o.root.scale.x<.69){prev.delete(o);return}
  const m=snapshot(o),p=prev.get(o)
  prev.set(o,m)
  if(!p||p.t!==frames-1)return
  const d=Math.hypot(m.x-p.x,m.z-p.z)
  const sa=m.speed=delta(m.a-p.a)/dt,sh=m.eye=delta(m.h-p.h)/dt
  const steer=cap(m.a-o.body.a)
  g.samples++
  function peak(tag,n){
    n=Math.abs(n)
    if((g.peak[tag]??-1)<n){g.peak[tag]=fixed(n);g.worst[tag]=[frames,id,fixed(m.x),fixed(m.z),o.at]}
    g.sums[tag]=(g.sums[tag]||0)+n
  }
  const [l,r]=m.f
  const c=Math.cos(m.a),s=Math.sin(m.a),x=l[0]-r[0],z=l[2]-r[2]
  const sep=Math.hypot((x*c-z*s)/.286,(l[1]-r[1])/.238,(x*s+z*c)/.347)
  if(!o.small&&sep/o.root.scale.x<.965){
    g.touch++
    peak('toeOverlap',1-sep/o.root.scale.x)
  }
  if(Math.abs(sa)>7)g.angularHigh++
  if(Math.abs(sh)>8)g.headFlicks++
  peak('turn',sa);peak('head',sh);peak('speed',d/dt)
  if(steer>.002)peak('lag',steer)
  if(Math.abs(sa)>.101)g.pivot++
  if(p.speed!=null){
    const a=(sa-p.speed)/dt
    peak('acc',a)
    if(Math.abs(a)>90)g.accHigh++
    if(p.speed*sa<-.5)g.reverses++
    if(p.speed*sa<-6)g.pivotWobble++
  }
  if(m.f.every(f=>f[4]>.013)){
    m.air=1+(p.air||0)
    g.flights++
    peak('air',m.air*dt)
  }
  m.step=o.strides?.releases||0
  if(m.step>p.step)g.release+=m.step-p.step
  if(d/dt>5.6)g.shiftHigh++
  if(d/dt>.69){
    const backwards=cap(Math.atan2(m.x-p.x,m.z-p.z)-m.a)
    peak('path',backwards);g.walking++
    if(backwards>1.82)g.fastBack++
  }
  for(const [i,f]of m.f.entries()){
    const len=Math.hypot(f[0]-p.f[i][0],f[2]-p.f[i][2])/o.root.scale.x/dt
    peak('footV',len)
    if(f[4]<.006&&p.f[i][4]<.006){
      g.grounded++
      if(len*dt>.019)g.drag++
      peak('dragE',len*dt)
    }
  }
  for(const [i,f]of m.f.entries())if(f[3]&&p.f[i][3]){
    const u=Math.hypot(f[0]-p.f[i][0],f[2]-p.f[i][2])
    g.plants++
    if(u>.019)g.slips++
    if(u>.019&&d<.01)g.soleLow++
    if(u>.019&&d>=.01&&d<.077)g.drive++
    if(u>.019&&d>=.077)g.carry++
    peak('sole',u)
  }
}
const j=begin({at:startTime,tz:480,circle:true,seed})
for(let i=0;i<sampleSteps;i++)step(j)
let frames=0
const catalog=new Map()
for(let dayTick=0;dayTick<ticks;dayTick++){
  if(dayTick)step(j)
  const w=structuredClone(j.w)
  w.stations=facilities(w)
  actors.sync(w,frames*dt,dayTick===0)
  life.sync(w,'week',actors.bodies,tram)
  for(const [id,o] of [...actors.actors,...life.actors])catalog.set(id,o)
  const stop=Math.round((dayTick+1)*9.88*PHYSICS_HZ)
  for(;frames<stop;frames++){
    const t=(frames+1)*dt
    const crowd=life.line.people
    advanceRail(tram,dt,crowd.filter(p=>p.x< -24&&p.z>26&&!p.hidden))
    life.update(t,dt,null,false,tram)
    actors.update(t,dt,null,1,false,crowd,tram)
    passing(catalog)
    for(let [id,o] of catalog)inspect(id,o,groups[actors.actors.has(id)?0:1])
  }
}
for(const g of groups){
  for(const k in g.sums)g.sums[k]=fixed(g.sums[k]/(k==='sole'?g.plants:k==='path'?g.walking:g.samples))
  console.log('motion',JSON.stringify({...g,worst:undefined}))
}
if(process.argv[4])writeFileSync(process.argv[4],JSON.stringify({seed,ticks,frames,dt,groups},null,2))
