import {T,tau,clamp,mix,smooth} from './form.js'
import {floor,basins} from './map.js'

// Travel-driven steps for short, soft toys. A landing is a world position,
// not a rotation of the ankle. The stride comes from actual travel AFTER
// steering, sidestepping and braking. There is no second simulation clock.
const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d))
const up=new T.Vector3(0,1,0),normal=new T.Vector3(),level=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI*.5)
function ground(x,z){
  const stone=basins?.approach?.(x,z)??8
  return floor(x,z)+.021+.032*(1-smooth(.542,.923,stone))
}
function grade(x,z,si,co) {
  const run=.124
  const slope=(u,v)=>clamp((ground(x+u*run,z+v*run)-ground(x-u*run,z-v*run))/(2*run),-.57,.57)
  return [slope(co,-si),slope(si,co)]
}
export function placeFeet(o,now,moving) {
  const small=o.small===true,wide=small?.119:.182,toe=small?0:.029,ankle=small?.178:.192
  const root=o.root, {x,y,z}=root.position,a=root.rotation.y,scale=root.scale.x
  if(!o.torso||!Number.isFinite(o.body?.distance)||o.sit||scale<.55){
    o.strides=null
    return null
  }
  let state=o.strides
  const co=Math.cos(a),si=Math.sin(a)
  const shift=(side,front)=>({x:x+scale*(side*co+front*si),z:z+scale*(front*co-side*si)})
  if(!state||Math.hypot(x-state.x,z-state.z)>.67||now-state.t>.58||now<state.t){
    state=o.strides={x,z,a,t:now,phase:.251,amount:0,idle:1,feet:[-1,1].map(s=>({
      ...shift(s*wide,toe),angle:a,height:0,tilt:0,plant:false
    }))}
  }
  const dx=x-state.x,dz=z-state.z,d=Math.hypot(dx,dz)/scale
  const delta=wrap(a-state.a),arc=Math.abs(delta)*wide
  const dt=clamp(now-state.t,0,.156)
  const stepping=d>.00075 || arc>.0017
  const speed=clamp(stepping?(d+arc*.61)/(dt||1/30):0,0,4.35)
  const quick=smooth(2.2,3.86,speed),walk=smooth(.33,2.21,speed)
  const span=(small?.741:1)*(.771+.234*walk+.183*quick)
  const stance=.593-.079*walk-.094*quick
  const before=state.phase
  // A turn on the spot needs two little steps, not a pair of shoes
  // dragged around the central axis. Count sideways travel and yaw in
  // the step phase. Predict the centre of the coming stance from the
  // last *actual* displacement; never read the next simulation event.
  const cross=Math.abs((dx*co-dz*si)/scale)
  const length=Math.hypot(d*1.023,cross*2.58,arc*2.846)
  const travel=Math.min(.398,length/span)
  state.phase+=travel
  state.idle=stepping?0:state.idle+dt
  state.amount=mix(state.amount,stepping?1:0,1-Math.exp(-Math.max(dt,d*.36)*(stepping?18:13)))
  const amount=state.amount
  const inPlace=1-smooth(.075,.51,d/(dt||1/30))
  const lateral=small?.052:.099
  const base=ground(x,z)
  const runtime=state.phase*tau
  // Rotate the contact patch in the actor's own frame, so a ramp can't cut
  // the shadow in half. Keep projected shadows on the actual town meshes.
  if(o.shadow) {
    const [across,along]=grade(x,z,si,co)
    o.shadow.position.y=clamp((base+.021-y)/scale,-.014,.072)
    o.shadow.quaternion.setFromUnitVectors(up,normal.set(-across,1,-along).normalize()).multiply(level)
  }
  for(let j=0;j<2;j++){
    const foot=o.feet[j],f=state.feet[j],side=(j?1:-1)*wide
    const phase=(state.phase+j*.5)%1,hold=shift(side,toe)
    let tilt=0
    f.was=f.plant
    if(stepping){
      const last=(before+j*.5)%1
      if(phase<last)f.unload=null
      // Lateral detours sometimes reverse just after heel strike. When a
      // planted foot is about to leave its reach, roll over the toe early,
      // keeping the world contact until the heel lifts. Stay in the swing
      // through the next real touchdown, even if the walker slows down.
      if(f.plant&&!f.unload&&phase<stance&&phase>=last){
        const u=(f.x-x)/scale,v=(f.z-z)/scale
        const sideLoad=(u*co-v*si-side)*(j?1:-1)
        const axial=u*si+v*co
        if(sideLoad>lateral*.921||sideLoad< -lateral*.669||axial<(small?-.204:-.286)||axial>(small?.226:.321)){
          f.unload={at:last,until:phase}
          state.releases=(state.releases||0)+1
        }
      }
      const contact=!f.unload&&phase<stance
      const ahead=stance*.5-(contact?phase:phase-1)
      const choose=()=>{
        const n=clamp(ahead/(travel||1),-4.6,8.061)
        const yaw=a+clamp(delta*n,-.619,.619)
        const u=side*Math.cos(yaw)+toe*Math.sin(yaw)+dx*n/scale
        const v=toe*Math.cos(yaw)-side*Math.sin(yaw)+dz*n/scale
        const across=clamp(u*co-v*si-side,-lateral,lateral)
        return shift(side+across,clamp(u*si+v*co,small?-.314:-.418,small?.335:.458))
      }
      if(contact){
        if(!f.plant){
          // A boundary may fall between two display frames.
          const p=choose()
          f.x=p.x;f.z=p.z
          f.angle=a
        }
        f.plant=true
        f.takeoff=null
        f.height=0
      }else{
        if(!f.takeoff)f.takeoff={x:f.x,z:f.z,a:f.angle,
          from:f.unload?.at??Math.max(stance,last>phase?stance:last)}
        f.plant=false
        const l=f.takeoff,t=clamp((phase-l.from)/(1-l.from))
        const target=choose(),blend=smooth(0,1,t)
        f.x=mix(l.x,target.x,blend)
        f.z=mix(l.z,target.z,blend)
        f.angle=l.a+wrap(a-l.a)*blend
        const lift=Math.sin(Math.PI*t)
        const roll=f.unload?Math.min(1,(1-t)*4)*.027:0
        f.height=roll+(small?.78:1)*(.079+.029*walk+.014*quick-.022*inPlace)*lift*lift
        tilt=.354*Math.sin(t*tau)*lift+1.88*roll
      }
      f.landing=null
    }else if(state.idle>.047){
      // Finish the very last half-step rather than snapping the feet home.
      if(!f.landing)f.landing={x:f.x,z:f.z,a:f.angle,h:f.height,tilt:f.tilt}
      const p=f.landing,t=clamp((state.idle-.047)/.175),u=smooth(0,1,t)
      f.plant=t===1
      f.x=mix(p.x,hold.x,u);f.z=mix(p.z,hold.z,u)
      f.angle=p.a+wrap(a-p.a)*u
      f.height=p.h*(1-u)+Math.min(.048,.191*Math.hypot(p.x-hold.x,p.z-hold.z))*Math.sin(Math.PI*t)**2
      tilt=p.tilt*(1-u)
      f.takeoff=null;f.unload=null
    }else tilt=f.tilt
    f.tilt=tilt
    // A sharp about-face can happen mid-stance. Never stretch an ankle
    // behind the other leg to honour a footprint on the wrong side.
    const px=(f.x-x)/scale,pz=(f.z-z)/scale
    const lr=j?1:-1
    f.side=side+lr*clamp((px*co-pz*si-side)*lr,-lateral*.713,lateral)
    f.forward=clamp(px*si+pz*co,small?-.216:-.302,small?.232:.335)
    f.yaw=clamp(wrap(f.angle-a),-.52,.52)
  }
  // The toe of a swinging shoe goes *around* the stance shoe. Never
  // displace the planted ankle when a narrow turn brings them together.
  const [l,r]=state.feet
  const zroom=(l.forward-r.forward)/(small?.251:.394)
  if(Math.abs(zroom)<1){
    const gap=(small?.205:.303+.024*(Math.abs(l.yaw)+Math.abs(r.yaw)))*Math.sqrt(1-zroom*zroom)
    const missing=gap-r.side+l.side
    if(missing>0){
      const left=l.plant&&l.was?0:r.plant&&r.was?1:l.plant&&!r.plant?0:r.plant&&!l.plant?1:.5
      const m=Math.max(0,Math.min(missing*left,l.side+wide+lateral+.019))
      const n=Math.max(0,Math.min(missing-m,wide+lateral+.019-r.side))
      l.side-=missing-n;r.side+=n
    }
  }
  for(let j=0;j<2;j++){
    const foot=o.feet[j],f=state.feet[j],{forward,side,tilt}=f
    const on=shift(side,forward)
    if((f.plant&&!f.was)||!f.plant){f.x=on.x;f.z=on.z}
    const yy=clamp((ground(on.x,on.z)-y)/scale,-.147,.166)
    const [rx,rz]=grade(on.x,on.z,si,co)
    foot.rotation.set(-Math.atan(rz)+tilt,f.yaw,Math.atan(rx),'YXZ')
    foot.position.set(side,ankle+yy+f.height+.033*(Math.abs(rx)+Math.abs(rz)),forward)
  }
  state.t=now;state.x=x;state.z=z;state.a=a
  return {step:Math.cos(runtime)*amount,bob:(.012+.044*Math.sin(runtime)**2)*amount,amount}
}
