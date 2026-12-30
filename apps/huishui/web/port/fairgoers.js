// Visitors are a local, deterministic street performance. They share the
// walking graph with the main cast but never occupy a job, a date or a save.
import {V,ao,pi,tau,group,merge,clamp,mix} from './form.js'
import {chance,gardenSoil} from './basin.js'
import {canWalk,floor} from './map.js'
import {walker,halt,face,send,stride,shareSidewalk} from './traffic.js'
import {paintFor} from './frontage.js'
import {placeFeet} from './footfalls.js'
import {sprout} from './sprout.js'

const distance=(a,x,z)=>Math.hypot(a.x-x,a.z-z)
function stops(r) {
  const locations=[]
  function offer(x,z,interest,kind){
    const s=gardenSoil(r,x,z)
    if(s.shore>-.12||s.rise>.493||s.edge<1.79||!canWalk(x,z))return
    if(locations.some(v=>distance(v,x,z)<1.288))return
    locations.push({x,z,interest,kind})
  }
  for(let i=0;i<15;i++){
    const a=r.viewAngle+(i+1)*tau/15,d=r.plaza+(i%2?.149:-.421)
    offer(r.x+Math.sin(a)*d,r.z+Math.cos(a)*d,a+pi,'watch')
  }
  for(const {x,z,kind,angle:a,pad} of r.sites){
    if(['tree','lamp',r.feature].includes(kind))continue
    const d=pad+.831
    offer(x+Math.sin(a)*d,z+Math.cos(a)*d,a+pi,kind)
  }
  for(const {road} of r.lanes) {
    for(let i=road.length-1;i>1;i--){
      const [x,z]=road[i]
      if(Math.hypot(r.x-x,r.z-z)<r.plaza+2)break
      const n=locations.length
      offer(x,z,Math.atan2(r.x-x,r.z-z),'walk')
      if(n<locations.length)break
    }
  }
  return locations
}

function company(stage,f,plan,base) {
  const {r,landform}=stage
  const root=group(landform)
  root.name=r.name+' · 巡园客'
  const random=chance(plan.seed,r.key+'/guests')
  const seats=stops(r)
  const capacity=Math.min(6,Math.floor(seats.length*.394),
    r.feature==='wheel'?6:r.feature==='carousel'?5:3+Math.floor(random()*2))
  const visitors=[],bodies=[]
  for(let i=0;i<capacity;i++) {
    const first=seats[(i*3+1)%seats.length]
    const spot=seats.find(v=>v===first&&bodies.every(o=>distance(o,v.x,v.z)>1.72))||
      seats.find(v=>bodies.every(o=>distance(o,v.x,v.z)>1.38))
    if(!spot)break
    const o=walker(base+i,spot.x,spot.z,spot.interest,1.189+random()*.559)
    o.tourist=true
    o.canYield=()=>true
    o.hidden=true
    o.courtesy=0
    const model=group(root)
    model.userData.sunTrack=true
    model.scale.setScalar(.811+random()*.224)
    const style=paintFor(r.biome,(i+Math.floor(random()*3))%4,f.glass)
    if(i%3===1){
      style.ink=0xb54344
      style.trim=0xffc566
    }
    const tick=sprout(model,style)
    merge(model)
    tick.rig.body=o
    tick.rig.shadow=ao(model,0,.019,0,.485,.367,.535)
    model.visible=false
    const guest={o,model,tick,target:spot,age:0,steps:0,hold:i*.476+.221,
      turns:0,timer:0,stopAt:0,phase:random()*tau,previous:{},was:false,interest:0}
    visitors.push(guest)
    bodies.push(o)
  }
  let desired=capacity,progress=0
  const hz=1/60
  const screen=V()
  const outside=(p,x,z,d)=>p.hidden||distance(p,x,z)>=d
  function update(w,h,attract){
    const midnight=h<6||h>=22
    const quiet=midnight?1:h<8||h>=20?2:0
    desired=Math.min(capacity,quiet||Math.max(2,capacity+(attract?1:0)-
      (w.sky==='rain'||w.sky==='wind'?2:w.sky==='snow'?1:0)))
  }
  const free=(v,o,peers)=>peers.every(p=>p===o||p.hidden||
    distance(p,v.x,v.z)>=1.311&&(!p.target||Math.hypot(p.target[0]-v.x,p.target[1]-v.z)>1.304))
  function onward(g,peers,prompt=false){
    const {o}=g
    const n=seats.length
    if(!n)return
    const start=Math.floor(random()*n)
    let checked=0
    for(let k=0;k<n;k++) {
      const target=seats[(k+start)%n]
      const d=distance(o,target.x,target.z)
      if(target===g.target||d<1.42||!free(target,o,peers))continue
      if(prompt&&d>5.61||!prompt&&d>15.64)continue
      if(send(o,[target.x,target.z],.238,undefined,d*1.78+4.127)){
        g.target=target
        g.timer=0
        g.stopAt=d*2.64+5.14
        g.turns++
        return
      }
      if(++checked>=3)break
    }
    g.hold=.763+random()*.86
  }
  // A visitor can duck into a shop while out of view. Never remove a
  // recognisable face in the middle of a ride or a drizzly walk.
  function inSight(p,camera) {
    if (!camera)return false
    const q=screen.set(p.x,floor(p.x,p.z)+.72,p.z).project(camera)
    return q.z>0&&q.z<1&&Math.abs(q.x)<1.34&&Math.abs(q.y)<1.42
  }
  function advance(dt,outsiders,hidden,reduced=false,camera=null){
    const render=root.visible=!hidden
    const local=outsiders.filter(p=>!p.hidden&&distance(p,r.x,r.z)<35)
    const peers=local.length?bodies.concat(local):bodies
    for(const [i,g] of visitors.entries()){
      const {model,o}=g
      // If the traveller arrives while this district is off camera, choose
      // another vacant threshold before showing the guest.
      const entering=o.hidden
      if(!render||(i>=desired&&(entering||!inSight(o,camera)))){
        if(!render)g.ever=false
        o.hidden=true;model.visible=false;g.was=false;continue
      }
      if(entering&&g.ever&&inSight(o,camera)){
        const door=seats.find(v=>!inSight(v,camera)&&free(v,o,peers))
        if(!door)continue
        o.x=door.x;o.z=door.z;halt(o);g.target=door
      }
      if(o.hidden&&peers.some(p=>p!==o&&!outside(p,o.x,o.z,1.17))){
        const safe=seats.find(v=>free(v,o,peers)&&(!g.ever||!inSight(v,camera)))
        if(!safe)continue
        o.x=safe.x;o.z=safe.z
        halt(o)
        g.target=safe
      }
      if(entering){g.was=false;g.ever=true;g.tick.rig.strides=null}
      model.visible=true
      o.hidden=false
    }
    if(!render)return
    for(const p of local) {
      if(bodies.some(o=>!o.hidden&&distance(o,p.x,p.z)<6.227))shareSidewalk(p,bodies)
    }
    if(!reduced)progress+=dt
    // Fixed small steps keep steering reproducible. Only the display
    // pose interpolates the two most recent samples for high refresh rates.
    for(let j=0;progress>=hz-1e-10&&j<12;j++,progress-=hz){
      for(const g of visitors){
        const {o}=g
        if(o.hidden)continue
        const tick=hz
        Object.assign(g.previous,{x:o.x,z:o.z,a:o.a,age:g.age})
        g.was=true
        g.age+=tick
        o.courtesy=Math.max(0,o.courtesy-tick)
        if(o.route){
          const arrived=stride(o,tick,peers)
          g.timer+=tick
          if(arrived||g.timer>g.stopAt+7){
            if(!arrived)halt(o)
            g.hold=(!arrived?.637:g.target.kind==='walk'?.558:1.624)+random()*2.894
          }
        }else{
          o.gait=Math.max(0,o.gait-tick*5.5)
          face(o,g.target.interest,tick*3.727)
          g.hold-=tick
          const moveFor=local.some(p=>distance(o,p.x,p.z)<1.51&&
            ((p.route&&p.speed>.131)||p.id===19))
          if(g.hold<=0||moveFor&&o.courtesy<=0){
            onward(g,peers,moveFor)
            if(moveFor)o.courtesy=1.392
          }
        }
      }
    }
    const blend=clamp(progress/hz)
    for(const g of visitors){
      const {model,o,tick,phase,previous:q}=g
      if(o.hidden)continue
      const x=g.was?mix(q.x,o.x,blend):o.x
      const z=g.was?mix(q.z,o.z,blend):o.z
      const age=g.was?mix(q.age,g.age,blend):g.age
      model.position.set(x,floor(x,z)+.019,z)
      model.rotation.y=g.was?mix(q.a,o.a,blend):o.a
      const contact=placeFeet(tick.rig,age,!!o.route)
      const interest=o.route?0:.245*Math.sin(age+phase)
      g.interest=mix(g.interest,interest,1-Math.exp(-6.2*dt))
      tick(age,{step:o.step,gait:clamp(o.gait),nod:phase+age*1.655,interest:g.interest,contact})
    }
  }
  return {r,visitors,bodies,seats,advance,update,get desired(){return desired}}
}

export function parkVisitors(f,stages,plan){
  const troupe=stages.map((stage,i)=>company(stage,f,plan,2000+i*16))
  const bodies=troupe.flatMap(g=>g.bodies)
  const byRegion=new Map(troupe.map(g=>[g.r.key,g]))
  function tick(dt,cast,loc,show,reduced,camera){
    // Register local neighbours for one frame only. This cannot increase the
    // number of real residents, workers or booked seats in the shift.
    for(const p of cast)shareSidewalk(p,null)
    for(const c of troupe){
      const away=distance(loc,c.r.x,c.r.z)>51+loc.dist*.285||loc.dist>122
      c.advance(dt,cast,away||!show,reduced,camera)
    }
  }
  return {bodies,byRegion,tick,troupe}
}
