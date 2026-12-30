// All timings are on the caller's scene clock. Pausing or scrubbing a
// memory does not consult wall time or fire an extra greeting.
export const ease=(a,b,x)=>{
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
export function greeting(t,times){
  const {start,end,from=0}=times
  if(t<start||t>=end)return 0
  return (from+(1-from)*ease(0,.231,t-start))*(1-ease(0,.278,t-end+.278))
}
export function gestureAt(who,t){
  return who?.handCue?greeting(t,who.handCue):0
}
export function greet(who,t,duration){
  const end=t+duration
  who.handCue={start:t,end,from:gestureAt(who,t)}
  who.wave=end
}
export function handsUp(who,t,rest){
  const k=gestureAt(who,t)
  return rest+k*(-1.89+.271*Math.sin(t*9.308)-rest)
}
// Pathfinding can try several headings inside a single frame. Keep that
// information out of the shoulders. The torso leads the supporting foot,
// the eyes look into a bend and the root always stays on the physical mark.
const angle=d=>Math.atan2(Math.sin(d),Math.cos(d))
const span=(a,m)=>Math.min(m,Math.max(-m,a))
export function bear(who,now,snap=false){
  const a=who.root.rotation.y,{x,z}=who.root.position,s=who.bearing
  if(!s||snap||now<s.t||now-s.t>.24||Math.hypot(x-s.x,z-s.z)>.86){
    who.bearing={a,x,z,t:now,v:0,want:a,lead:0}
    who.lastShow=null
    return
  }
  const dt=now-s.t
  if(dt>0){
    const velocity=Math.hypot(x-s.x,z-s.z)/dt
    const brisk=ease(.33,1.63,velocity)
    const track=angle(Math.atan2(x-s.x,z-s.z)-a)
    const bend=brisk*(1-ease(1.6,2.74,Math.abs(track)))*span(.167*track,.223)
    const n=Math.ceil(dt*60-1e-8)||1,h=dt/n,d=angle(a+bend-s.want)
    const limit=5.38+brisk*.68
    for(let i=0;i<n;i++){
      const err=angle(s.want+d*(i+1)/n-s.a)
      const aim=span(err*18,Math.min(limit,Math.sqrt(88*Math.abs(err))))
      const accel=(Math.abs(aim)<Math.abs(s.v)||aim*s.v<0)?70:53
      s.v+=span(aim-s.v,accel*h)
      s.a+=s.v*h
    }
    s.lead=span(angle(a-s.a)*.34,.277)
    s.x=x;s.z=z;s.t=now;s.want=a+bend
  }
  who.root.rotation.y=s.a
}
// Apply after the last posing override of a street character. Only trim
// changes faster than a wrist or head can turn, keeping the foot constraints.
export function softenJoints(who,t){
  const last=who.lastShow,dt=t-(last?.at??-100)
  if(!last)who.lastShow={at:t,values:new Float64Array(9)}
  const {values}=who.lastShow
  const continuous=dt>=0&&dt<.185
  const arms=who.arms
  if(who.bearing){
    const head=who.head.rotation
    head.y+=who.bearing.lead
    if(continuous){
      const body=angle(who.root.rotation.y-who.lastShow.yaw)
      head.y=values[1]+span(body+head.y-values[1],dt*7.4)-body
    }
    who.lastShow.yaw=who.root.rotation.y
  }
  for(let i=0;i<3;i++){
    const v=(i===0?who.head:arms[i-1]).rotation
    const limit=(i===0?4.75:10.6)*dt
    let k=i*3
    for(const c of ['x','y','z']){
      const q=v[c]
      if(continuous&&Math.abs(q-values[k])>limit)v[c]=values[k]+Math.sign(q-values[k])*limit
      values[k++]=v[c]
    }
  }
  who.lastShow.at=t
}
