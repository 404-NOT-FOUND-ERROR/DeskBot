import {openAir,rehearse,advanceAir,cue,seedOf} from './oddities.js'
import {railFrame} from './tramline.js'
import {episodes} from './almanac.js'
import {encounters,eventView} from './encounters.js'
import {clamp,pi,V,T} from './form.js'

export const travelling=l=>l==='cab'||l==='lift'||l==='skiff'
const turn=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))
export function showtime(scene,f){
  const stage=encounters(scene,f)
  let air=openAir(), trial=null, start=null, speed=1, held=false, lastDraw
  const active=()=>trial||air
  let cutaway=-1
  function section(car=-1){
    if(car===cutaway)return
    cutaway=car
    for(const [i,c] of f.depot.cars.entries())c.section(i===car)
  }
  const exit=()=>{trial=start=null;speed=1;held=false}
  function demo(k,seed){
    const next=rehearse(air,k,seed??Math.floor(Math.random()*4294967296),trial?.active?.k)
    if(!next)return false
    trial=next;start=structuredClone(next);held=false;speed=1
    return trial.active.k
  }
  function control(key,w){
    if(!trial)return false
    if(key==='again'){
      trial=structuredClone(start);held=false
    }else if(key==='eventPace')speed=speed===1?2:speed===2?4:1
    else if(key==='eventHold'){
      if(trial.active.done){trial=structuredClone(start);held=false}
      else held=!held
    }else if(key==='nextPart'){
      const p=trial.active
      const duration=episodes[p.k].duration
      const target=[.11,.278,.566,.88,1].find(t=>t>p.t/duration+.005)||1
      if(p.done)trial=structuredClone(start)
      advanceAir(trial,p.done?duration*.11:Math.max(.033,duration*target-p.t),w,[],true)
      // A crossing can hold the clock until the previous car clears. Scrubbing
      // must be relative to the clip, even then.
      for(let i=0;i<480&&!p.done&&(target===1||(p.t+1/48)/duration<target);i++)advanceAir(trial,.048,w,[],true)
      held=true
    }else return false
    return true
  }
  function tick(dt,w,actors,manual,pause,dialog){
    if(trial){
      if(!held&&!dialog)advanceAir(trial,dt*speed,w,[],true)
    }else if(!pause&&!manual)advanceAir(air,dt,w,actors,false)
    f.depot.draw(railFrame(active().line,active().step),w)
  }
  function paint(memory){
    const a=memory?null:active().active
    const last=lastDraw
    lastDraw=a?.done?null:a
    stage(lastDraw)
    return last!==lastDraw
  }
  function camera(n,width,height){
    const [x,z,y,dist,yaw,pitch]=eventView(n)
    return {x,z,y,dist:dist*clamp((1.083*height)/width,1,2.063),yaw,pitch}
  }
  function onBoard(lens,focus,dest,dt,auto,initial=false){
    let yaw
    if(lens==='cab'){
      const c=f.depot.cars[focus],{x,y,z}=c.car.position,r=c.car.rotation.y
      const inside=cutaway===focus
      Object.assign(dest,{x,y:y+(inside?.834:1.22),z})
      yaw=r+(inside?1.303:.993)
    }else if(lens==='skiff'){
      const {x,z,yaw:r}=f.skiffs[focus].leg
      Object.assign(dest,{x,z,y:1.485})
      yaw=r-pi*.686
    }else{
      const pos=f.cables[focus].position
      Object.assign(dest,{x:pos.x,z:pos.z,y:pos.y-1.56})
      yaw=2.03
    }
    if(initial||auto)dest.yaw+=(turn(dest.yaw,yaw)-dest.yaw)*(initial?1:1-Math.exp(-dt*1.69))
  }
  function hit(ray,walk){
    let key=null,near=1e6
    function bubble(x,y,z,r,k){
      const q=ray.intersectSphere(new T.Sphere(V(x,y,z),r),V())
      if(q){
        const d=q.distanceToSquared(ray.origin)
        if(d<near){key=k;near=d}
      }
    }
    if(!walk){
      for(const [i,m]of f.depot.cars.entries()){
        const {x,y,z}=m.car.position
        bubble(x,y+1.09,z,1.32,'cab:'+i)
      }
      for(const [i,c] of f.skiffs.entries()){
        const {x,y,z}=c.body.position
        bubble(x,y+1.265,z,1.357,'skiff:'+i)
      }
      for(const [i,m]of f.cables.entries()){
        const {x,y,z}=m.position
        bubble(x,y-1.57,z,1.29,'lift:'+i)
      }
    }
    for(const m of f.focusPoints)if(m.model.visible)bubble(m.x,m.y,m.z,m.r,(walk?'route:':'look:')+m.key)
    return key
  }
  return {
    exit,control,paint,tick,camera,onBoard,demo,hit,section,
    reset(run){exit();air=openAir(run);stage(null)},
    showTrip(t){
      exit()
      if(air.active?.token!==t.token||air.active.done)cue(air,t.k,{token:t.token,seed:seedOf(t.token)})
      air.token=t.token
    },
    align(w){
      advanceAir(air,0,w,[],false)
    },
    info:()=>({air,trial,skiffs:f.skiffs.map(u=>u.leg),line:active().line,held,speed}),
    state:()=>({cutaway:cutaway!==-1,trial:trial?.active.k||null,held,rate:speed}),
    get present(){return active().active},
    get rehearsing(){return !!trial},
    get line(){return active().line}
  }
}
