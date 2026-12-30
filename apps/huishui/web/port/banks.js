// Raised soil and the walk surface use the same height functions. The old
// islands are immutable. A bridge opens one new cul-de-sac, no through road.
import {banks,bankPoint,within} from './survey.js'
import {smooth,clamp,mix,pi} from './form.js'
import {gridIndex} from './trails.js'
const index=gridIndex(3.6)
let key='',enabled=false
export const bridgeStart=q=>q.size*3.38
export const bridgeHalf=q=>q.k==='crook'?.932:1.283
export const before=q=>q.k==='crook'?.238:.749
export function shorelineRadius(q,a){
 const i=q.i*2.197
 return q.size*(5.37+.251*Math.sin(i+a*3)+.293*Math.cos(a*5+.67*i)+.17*Math.cos(i+a*7))
}
export function formAt(q,x,z){
 const d=Math.hypot(x,z)
 const r=shorelineRadius(q,Math.atan2(z,x)),u=(r-d)/q.size
 const top=q.y+(.111*Math.sin(2*x+q.i)+.092*Math.cos(z*2.48))*smooth(3.6,4.628,d/q.size)*
    smooth(1.5,2.4,Math.abs(x)) // flat threshold in front of the door
 const y=mix(-1.69,top,smooth(-.44,1.41,u))
 return {y,u,r,d}
}
export function soilAt(q,u,d){
 const a=formAt(q,u,d)
 if(q.k==='crook')return a.d/q.size<=4.28?q.y:mix(a.y,q.y,smooth(5.54,4.28,a.d/q.size))
 return a.y
}
// A narrow landing follows the surveyed bank at one end, then becomes a
// gently cambered boardwalk. Boards may not dip under the old bank.
export function deckAt(q,u,d,bare){
 const approach=q.len-d,span=q.len-bridgeStart(q),t=clamp(approach/span)
 const pitch=q.k==='crook'?.117:.431
 const edge=bare(...bankPoint(q,u,q.len)),mid=bare(q.a,q.b)
 const eased=smooth(-.16,Math.min(2.18,span*.586),approach)
 const arch=pitch*Math.sin(pi*t)**2
 const profile=mix(mix(edge,mid,eased),q.y,smooth(0,1,t))+arch
 const coast=approach<3.7?bare(...bankPoint(q,u,d)):-5
 return Math.max(coast,profile)+.044
}
export function surveyGround(w,bare){
 const rows=Object.values(w?.estates?.lands||{}).filter(r=>r.phase>=2)
 const sig=rows.map(row=>row.k).sort().join(',')
 if(key===sig)return false
 key=sig;enabled=rows.length>0;index.clear()
 for(const r of rows){
   const q=banks[r.k]
   if(!q)continue
   index.add((q.a+q.x)/2,(q.b+q.z)/2,q.len*.5+6.44*q.size,{q,bare})
 }
 return true
}
export function activeSoil(x,z){
 if(!enabled)return
 for(const {q,bare} of index.near(x,z)){
   const [u,d]=within(q,x,z)
   const half=bridgeHalf(q)
   if(d>=bridgeStart(q)&&d<=q.len&&Math.abs(u)<half){
     return {y:deckAt(q,u,d,bare),walk:Math.abs(u)<half-.313,road:Math.abs(u)}
   }
   if(Math.abs(d)>6.15*q.size||Math.abs(u)>6.15*q.size)continue
   const a=formAt(q,u,d)
   if(a.u<0)continue
   const open=a.u>=(q.k==='crook'?1.36:1.52)
   const room=Math.abs(u)<q.size*1.938+.29&&Math.abs(d+q.size*.276)<q.size*1.61+.309
   return {y:soilAt(q,u,d),room,walk:open&&!room,road:Math.max(Math.abs(u),1.7*q.size-d)}
 }
}
