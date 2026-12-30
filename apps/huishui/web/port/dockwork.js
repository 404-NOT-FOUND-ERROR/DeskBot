// One crate and one real sling. The outward leg reversed is the return
// trip, including taking up the slack at each end. Never swap meshes.
export const berth = {
  x:40.64,z:3.389,r:3.231,y:3.108,tip:1.703,angle:-1.286,
  hold:-.307,deck:.756,quay:1.146,bail:1.225,float:.032,high:2.508
}
const ease = (a,b,x) => {
  const u = Math.max(0,Math.min(1,(x-a)/(b-a)))
  return u*u*u*(10+u*(6*u-15))
}
const mix=(a,b,k)=>a+(b-a)*k
export const circuit=104
export function dockPose(phase,t) {
  const c=phase>52?104-phase:phase, b=berth
  // The loading berth takes most of the roll out of the hull while
  // alongside. The winch still follows every last bit of deck heave.
  const way=1-ease(0,14,c)+ease(36,52,c)
  const free=1-ease(8,14,c)+ease(36,41,c)
  const heel=.027*free*Math.sin(1.17*t), pitch=.021*free*Math.sin(1.342*t)
  const heave=b.float+(.021+.053*free)*Math.sin(1.581*t)
  const shift=way*18.506, bx=b.x-b.hold+shift, bz=b.z+b.r
  const onshore=1-ease(18,21.6,c), onship=ease(27.3,31.41,c)
  const close=ease(17.44,17.96,c)-ease(31.5,32.02,c)
  const yaw=mix(b.angle,0,ease(21.66,27.19,c))
  const y=mix(mix(b.high,b.quay,onshore),heave+b.deck,onship)
  const latch=ease(14.44,17.34,c)-ease(32.12,35.56,c)
  const hook=mix(b.high,y,latch)+b.bail-b.y
  // World transform of the single deck socket (XYZ Euler).
  const lp=b.hold*Math.cos(pitch)-b.deck*Math.sin(pitch)
  const ly=b.hold*Math.sin(pitch)+b.deck*Math.cos(pitch)
  const seated=c>=31.41
  return {
    phase,bx,bz,heave,heel,pitch,way,free,close,yaw,hook,
    x:seated?bx+lp:b.x+b.r*Math.sin(yaw),
    y:seated?heave+ly*Math.cos(heel):y,
    z:seated?bz+ly*Math.sin(heel):b.z+b.r*Math.cos(yaw),
    roll:seated?heel:0,tilt:seated?pitch:0,
    state:c<=18?'quay':seated?'deck':'sling'
  }
}

const rests=[14.15,35.8,68.2,89.85,118.15]
export function craneClock(phase=14.15) {
  let speed=1
  return (t,dt,open,busy)=>{
    const rest=rests.find(v=>v>=phase)
    speed+=((busy?1.1:1)-speed)*(1-Math.exp(-dt*1.7))
    phase=Math.min(open?Infinity:rest,phase+speed*dt)%circuit
    return dockPose(phase,t)
  }
}
