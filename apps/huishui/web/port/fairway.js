// Ocean passages go OUT of the bay, follow the outer water, then turn
// back in. The chart, swimmer and tests sample the same rounded polyline.
// The clock is discrete: bending a route cannot advance simulation time.
import {banks} from './survey.js'
const X=96.2,Z=92,width=X*2,height=Z*2
const lap=2*(width+height)
const corners=[0,width,width+height,width+height+width]
const add=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const cache=new Map()
const port=q=>q.cs>0?q.x+X:q.sn<0?width+Z+q.z:q.cs<0?width+height+X-q.x:2*width+height+Z-q.z
function sea(k){
 const d=(k+lap)%lap
 if(d<width)return [-X+d,-Z]
 if(d<width+height)return [X,-Z+d-width]
 if(d<lap-height)return [X+width+height-d,Z]
 return [-X,lap-Z-d]
}
function trace(origin,goal){
 const a=port(origin),b=port(goal)
 const route=[[origin.x,origin.z],sea(a)]
 let d=(b-a+lap)%lap
 if(d>lap/2)d-=lap
 const edges=[...corners.map(k=>k-lap),...corners,...corners.map(k=>k+lap)]
 const turns=edges.filter(s=>(s-a)*(s-a-d)<0).sort((p,q)=>Math.abs(p-a)-Math.abs(q-a))
 route.push(...turns.map(sea),sea(b),[goal.x,goal.z])
 const points=[route[0]]
 for(let i=1;i<route.length-1;i++){
    const m=route[i],a=route[i-1],b=route[i+1]
    const span=Math.min(.362*gap(a,m),.362*gap(m,b),i===1||i===route.length-2?8.13:13.17)
    const x=add(m,a,span/gap(m,a)),y=add(m,b,span/gap(m,b))
    for(let j=0;j<=12;j++){
       const f=j/12
       points.push(add(add(x,m,f),add(m,y,f),f))
    }
 }
 points.push(route.at(-1))
 let length=0
 const distances=points.map((x,i)=>i?length+=gap(x,points[i-1]):0)
 function at(s){
    if(s<=0)return points[0]
    if(s>=length)return points.at(-1)
    const end=distances.findIndex(d=>d>=s)
    return add(points[end-1],points[end],(s-distances[end-1])/(distances[end]-distances[end-1]))
 }
 const sample=t=>{
    const s=t*length,[x,z]=at(s),a=at(s-.69),b=at(s+.69)
    return {x,z,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}
 }
 return {length,sample,points}
}
export function course(t){
 const key=t.from+'-'+t.to
 if(!cache.has(key))cache.set(key,trace(banks[t.from],banks[t.to]))
 return cache.get(key)
}
export const sailed=(t,tick)=>Math.max(0,Math.min(1,(tick-t.began)/(t.due-t.began)))
