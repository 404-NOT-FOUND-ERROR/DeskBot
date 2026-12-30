// node scripts/port-overlap.mjs days [filename.json] [seed] [step in frames]
// Quantifies strict surface crossings in rendered resident poses. This is an
// offline regression check, not a production change to the 30Hz wayfinding.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {begin,step} from '../src/town/engine.mjs'
import {sampleSteps,startTime} from '../src/town/service.mjs'
import {facilities} from '../src/town/world.mjs'
import {portFixture} from './port-fixture.mjs'
import {surfaceCheck} from './surface-check.mjs'

const days=Number(process.argv[2]||1),gap=Number(process.argv[5]||6)
if(!Number.isInteger(days)||!Number.isInteger(gap)||gap<1||days<1||days>30)throw Error('Invalid interval')
const {world,f,citizens,PHYSICS_HZ,plan}=await portFixture(process.env.TOWN_LAND||'晴梨与风铃')
window.addEventListener=document.addEventListener=()=>{}
const {streetcast}=await import('../web/port/streetcast.js')
const {service,advanceRail}=await import('../web/port/tramline.js')
const {passing}=await import('../web/port/passing.js')
const check=surfaceCheck(window.THREE)
const actors=citizens(world),life=streetcast(world,f),tram=service(),dt=1/PHYSICS_HZ
const seed=process.argv[4]||'sheltered'
const j=begin({at:startTime,tz:480,circle:true,seed})
for(let i=0;i<sampleSteps;i++)step(j)
let frames=0
const report={days,seed,land:plan.seed,interval:gap*dt,poses:0,nearby:0,neutral:0,contacts:0,prevented:0,introduced:0,byPart:{},pairs:{},examples:[]}
const count=(box,k)=>box[k]=(box[k]||0)+1
const compact=n=>+n.toFixed(4)
const sampled=new Set()
function label(o){return [o.body.id,o.body.x,o.body.z,o.body.a,o.p?.mode||o.p?.action,!!o.body.route,o.at].map(q=>typeof q==='number'?compact(q):q)}
const catalog=new Map()
for(let dayTick=0;dayTick<days*48;dayTick++){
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
    if(frames%gap){passing(catalog);continue}
    const here=[...catalog.values()].filter(o=>o.root.visible)
    // Two surface checks on precisely the same timestep and transforms.
    // Feet, gestures, already animated parcels and worker route stay put.
    const near=[]
    for(const o of here){
      o.torso.position.setScalar(0)
      o.torso.rotation.set(0,0,0)
    }
    check.frame()
    report.poses+=here.length
    for(const a of here)for(const b of here){
      if(a.body.id>=b.body.id)continue
      const d=a.root.position.distanceTo(b.root.position)
      if(d>1.73)continue
      const before=!!check.pair(a,b)
      if(before)report.neutral++
      near.push({a,b,d,before})
    }
    passing(catalog)
    check.frame()
    for(const {a,b,d,before} of near){
      report.nearby++
      const h=check.pair(a,b)
      if(before&&!h)report.prevented++
      if(!before&&h)report.introduced++
      if(h){
        report.contacts++
        const p=[h.a,h.b].sort().join('-')
        const k=a.body.id+'-'+b.body.id
        count(report.byPart,p);count(report.pairs,k)
        const id=k+'@'+p
        if(!sampled.has(id)){
          sampled.add(id)
          report.examples.push({t:compact(t),d:compact(d),a:label(a),b:label(b),parts:[h.a,h.b],point:h.point.map(compact)})
        }
      }
    }
  }
}
assert.equal(report.contacts,report.neutral-report.prevented+report.introduced)
assert(report.nearby>0&&report.contacts<=report.neutral)
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({...report,pairs:undefined,examples:report.examples.slice(0,2)}))
