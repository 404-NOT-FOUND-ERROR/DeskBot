// Six small passengers, two one-stop journeys and four waiting places.
// Passenger identities swap once, with the doors shut. The two paths are
// evaluated on either side of that swap in the SAME local coordinates.
// +Z runs forward, +X points out towards the platform.
import {clamp,mix,pi,smooth} from './form.js'
import {circuit,rail,railLength} from './ranges.js'
export const halt=5.625,rideHeight=2.359,deck=.432,platform=.174,step=.299
export const gauge=.484,tyre=.209,axle=1.031,doorZ=-.31
export const openDoor=left=>smooth(.113,.764,left)*smooth(halt,halt-.697,left)
export const bays=()=>[0,1,2,3].map((k)=>({rider:k,side:k%2?1:-1}))
export function exchange(line,car){
  const bay=line.bays[car.at],who=bay.rider
  bay.rider=car.rider
  car.rider=who
  bay.side*=-1
  line.transfers++
}
// A rigid carriage spans the chord of the two wheelsets. Each axle yaws
// to the local tangent. The outer tyre travels farther on both bends.
export function chord(s){
  const [x,z,r]=circuit(s)
  const [ax,az]=circuit(s-axle),[bx,bz]=circuit(s+axle)
  const u=(ax+bx)*.5,v=(az+bz)*.5
  return {x:u,z:v,yaw:Math.atan2(bx-ax,bz-az),offset:(u-x)*Math.cos(r)-(v-z)*Math.sin(r)}
}
function arcSum(s){
  const {a,r}=rail,L=railLength,b=Math.floor((s+a)/L)
  const x=s+a-b*L
  return b*pi*2+clamp((x-2*a)/r,0,pi)+clamp((x-4*a-pi*r)/r,0,pi)
}
export function rolling(car,end,side){
  const station=car.s+end*axle
  return (car.distance+side*gauge*(arcSum(station)-arcSum(station-car.distance)))/tyre
}
// Ease only the ends of a walk. A smoothstep down the entire aisle
// makes the middle of the crossing unnecessarily fast.
function stride(t,from,to){
 const x=clamp((t-from)/(to-from)),p=.154
 return (x<p?x*x/(2*p):x>1-p?1-p-(1-x)**2/(2*p):x-.5*p)/(1-p)
}
const seat=-.365,mark=1.924,stand=.91
const sitting=()=>({x:seat,z:doorZ,y:deck,yaw:pi/2,phase:'riding',sat:1,walk:0,step:0})
const waiting=side=>({x:mark,z:doorZ+side*stand,y:platform,yaw:-pi/2,phase:'waiting',sat:0,walk:0,step:0})
// The boot centres follow ten contacts, not the skater's glide you get
// from translating two swinging legs with the hips. The third is on
// the extending brass tread. The path reverses exactly when boarding.
const soleOffset=.079*.902,stance=.116*.902
function contact(g,side,offset){
 const ar=1.226,r=mark-soleOffset-ar
 const run=[.13+offset,.388+offset,.64+offset,.949+offset*.5,ar]
 const i=Math.min(3,Math.floor(g)),l=Math.max(0,g-4)*(stand+r*(pi/2-1))/6
 const a=Math.min(pi/2,l/r)
 const x=g<4?mix(run[i],run[i+1],g-i):ar+r*Math.sin(a)
 const z=doorZ+side*(r*(1-Math.cos(a))+Math.max(0,l-r*pi/2))
 const y=deck+(step+.008-deck)*smooth(2.21,3.162,g)+(platform-step-.008)*smooth(3.15,4.11,g)
 return {x,z,y,yaw:pi/2-side*a}
}
function sole(g,leg,at){
 // The odd foot takes the short first and last steps. At least one
 // sole is planted throughout the exchange, including on the stairs.
 const next=2*Math.floor((g+.5-leg)*.5)+leg
 const i=clamp(next,0,10),j=clamp(next+2,0,10)
 const a=at(i),b=at(j)
 const u=clamp((g-Math.max(0,next+.51))/(j===10&&next===9||next===-1?.49:.98))
 const along=stride(u,0,i===1?.851:i===2?.912:i===3?.896:1)
 const drop=i===1||i===3?smooth(.69,1,u):i===2?smooth(.401,1,u):smooth(0,1,u)
 const up=Math.sin(pi*u)**1.187
 const center=i=>i<=2?deck:i===3?step+.008:platform
 const lateral=leg?stance:-stance
 return {x:mix(a.x+lateral*Math.cos(a.yaw),b.x+lateral*Math.cos(b.yaw),along),
    z:mix(a.z-lateral*Math.sin(a.yaw),b.z-lateral*Math.sin(b.yaw),along),
    yaw:mix(a.yaw,b.yaw,along),y:mix(center(i),center(j),drop)+.093*up,lift:up}
}
export function changePlaces(left,side,offset=0){
 if(left<=0)return {out:waiting(-side),into:{...sitting(),x:seat+offset}}
 const t=halt-left
 function walk(enter){
    const cur=enter?side:-side
    const g=10*(enter?1-stride(t,1.811,4.262):stride(t,.603,3.054))
    const sat=enter?smooth(4.824,5.53,t):1-smooth(.042,.621,t)
    const turn=enter?cur*pi*.5*(1-smooth(1.313,1.871,t))+pi*smooth(4.116,4.927,t):-cur*pi*.5*smooth(2.964,3.508,t)
    const at=u=>{
      const p=contact(u,cur,offset)
      p.yaw+=(enter?-pi:0)+turn
      return p
    }
    const p=at(g)
    const x=mix(p.x-soleOffset*Math.sin(p.yaw),seat+offset,sat)
    const z=mix(p.z-soleOffset*Math.cos(p.yaw),doorZ,sat)
    const walk=smooth(0,.5,g)*smooth(10,9.5,g)
    const soles=g>0&&g<10?[sole(g,0,at),sole(g,1,at)]:null
    return {x,z,y:p.y,yaw:p.yaw,sat,walk,step:.193*g,soles,phase:enter?'board':'leave'}
 }
 return {out:walk(false),into:walk(true)}
}
export function riders(line){
 const poses=[]
 for(const d of line.trams){
   const s=chord(d.s)
   if(!d.dwell)poses.push({...sitting(),rider:d.rider,car:d.id,s,station:-1})
 }
 for(let i=0;i<4;i++){
   const bay=line.bays[i]
   const car=line.trams.find(d=>d.dwell&&d.at===i)
   if(!car)poses.push({...waiting(bay.side),rider:bay.rider,car:-1,station:i})
   else{
     const {out,into}=changePlaces(car.dwell,bay.side,chord(car.s).offset)
     poses.push({...out,station:i,rider:car.rider,car:car.id},{...into,station:i,rider:bay.rider,car:car.id})
   }
 }
 return poses
}
