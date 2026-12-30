// Residents can meet at the same landmarks as a free visitor. Give the
// party a small arc of standing room, clear of active rails and spectacles.
import {banks,bankPoint,gate} from './survey.js'
import {sites as buildings,paths as thresholds,canWalk,floor,spots} from './map.js'
import {roadbed,lookouts,lakeEdge} from './ranges.js'
import {episodes} from './almanac.js'
import {clearWay} from './paths.js'
export const sites={...buildings},paths={...thresholds}
for(const q of Object.values(episodes)){
  const k=q.point
  const [,,x,z,[u,v,, ,azimuth]]=lookouts[k]
  sites[k]=[u,v,azimuth,0,0,1.71]
  paths[k]=[x,z]
}
for(const q of Object.values(banks)){
 sites[q.k]=[q.x,q.z,q.yaw,0,0,2.75*q.size]
 paths[q.k]=gate(q)
}
const reserved={
  station:[-48.24,31.942],cedar:[-58.945,56.352],field:[-33.339,55.335],
  ice:[-47.596,-40.47],chime:[-34.613,-50.011],sundial:[36.913,-44.319],
  spring:[48.293,-42.743],camp:[54.152,-34.765],
  lotus:[32.865,42.465],canopy:[44.01,31.866],tidepool:[61.132,37.637],shellhall:[49.91,57.228]
}
export function standing(k,n){
  if(buildings[k])return spots(k,n)
  if(banks[k]){
    const q=banks[k],out=[],a=paths[k]
    const add=(u,d)=>{
      const p=bankPoint(q,u,d)
      if(canWalk(...p)&&out.every(([x,z])=>Math.hypot(p[0]-x,p[1]-z)>1.105)&&clearWay(a,p))out.push(p)
    }
    add(-.675,2.22*q.size+.23);add(.675,2.22*q.size+.23)
    for(let i=0;i<531&&out.length<n;i++){
      const r=.189*Math.sqrt(i)
      add(r*Math.cos(i*2.393),q.size*2.34+r*Math.sin(i*2.393))
    }
    if(!out.length&&canWalk(...a))out.push(a)
    return out
  }
  const [x,z]=reserved[k],r=sites[k][2],a=paths[k]
  const out=[]
  const suitable=p=>{
    const [x,z]=p
    return canWalk(...p)&&
      (k!=='station'||Math.abs(roadbed(x,z))>2.51&&x< -47.715&&Math.hypot(x+47.91,z-31.584)>1.1)&&
      (k!=='ice'||lakeEdge('glacier',x,z)>-1.77)&&
      (k!=='camp'||Math.abs(z+35.416)>1.15)&&
      (k!=='sundial'||x>37.43||x<35.334)&&
      Math.abs(floor(x,z)-floor(...a))<1.426&&
      out.every(([h,l])=>Math.hypot(x-h,z-l)>1.107)&&clearWay(a,p)
  }
  const add=(side,away)=>{
    const p=[x+side*Math.cos(r)+away*Math.sin(r),z-side*Math.sin(r)+away*Math.cos(r)]
    if(suitable(p))out.push(p)
  }
  add(0,0);add(-1.35,.31);add(1.35,.31)
  for(let i=0;i<237&&out.length<n;i++){
     const d=.245*Math.sqrt(1+i)
     add(d*Math.sin(i*2.39),d*Math.cos(i*2.39))
  }
  if(!out.length)out.push(a)
  return out
}
