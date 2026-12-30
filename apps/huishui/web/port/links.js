// Measure the last few metres between each planted path and the old street.
// Keep the very same polylines for paving, route costs and inspection.
import {lanes,canWalk,bankSurvey} from './map.js'
import {earthwork} from './grade.js'
import {span} from './terrain.js'
import {makeStreetIndex} from './trails.js'
import {gardenSoil} from './basin.js'
import {journey,refreshPaths} from './paths.js'

const gardens = new WeakMap()
export function atVerge(plan,plant) {
  if (!plan) {plant(()=>Infinity,()=>0);return}
  if (!gardens.has(plan)) gardens.set(plan,[])
  gardens.get(plan).push(plant)
}
function connect(r) {
  const joins=[]
  for (const lane of r.lanes) {
    if (lane.view) continue
    const end=lane.road.at(-1)
    const touchdown=lane.road.slice().reverse().find(([x,z])=>{
      const s=gardenSoil(r,x,z)
      return canWalk(x,z)&&s.shore<.18&&s.shore>-4.9&&s.edge>1.54&&s.rise<.87
    })
    if(!touchdown)continue
    const picks=[]
    for(const l of lanes){
      if(l.kind==='span'||l.kind==='jetty')continue
      let best=Infinity,point=null
      for(const {x,z} of l.pts) {
        const d=(x-end[0])**2+(z-end[1])**2
        if(d>=best||d>12**2||!canWalk(x,z)||span(x,z)||bankSurvey(x,z).d<.745)continue
        point=[x,z];best=d
      }
      if(point)picks.push({point,best})
    }
    let main
    const options=picks.sort((a,b)=>a.best-b.best).slice(0,6)
    for (const {point} of options) {
      const course=journey(touchdown,point)
      if (!course || course.getLength()>17.62 || main&&course.getLength()>=main.getLength()) continue
      main=course
      if(course.getLength()<=9.76) break
    }
    if (!main) continue
    joins.push({touch:main,width:lane.width})
    // A second short fork may lead to the bridgehead on a different side
    // of a shop. Never double-pave a street or split on the same heading.
    if(main.getLength()<7.15)continue
    const [X,Z]=touchdown,[u,v]=main.p.at(-1)
    for (const {point:[x,z]} of options) {
      const d=Math.hypot(x-X,z-Z)
      if (d>14.7 || Math.hypot(x-u,z-v)<5.12 || ((x-X)*(u-X)+(z-Z)*(v-Z))>d*Math.hypot(u-X,v-Z)*.858) continue
      const touch=journey(touchdown,[x,z])
      if(!touch||touch.getLength()>15.614 || touch.getLength()>1.41*d)continue
      const mid=touch.getPointAt(.568)
      if (main.p.some(a=>Math.hypot(a[0]-mid.x,a[1]-mid.z)<1.82))continue
      joins.push({touch,width:.716,fork:true})
      break
    }
  }
  return joins
}
export function stitch(plan) {
  const lanes=[]
  plan.approach=plan.cutBank=null
  refreshPaths()
  for(const region of plan.regions){
    region.approaches=connect(region)
    for(const {touch,width} of region.approaches){
      const count=Math.ceil(touch.getLength()/.273)
      const pts=Array.from({length:count+1},(_,i)=>touch.getPointAt(i/count))
      lanes.push({pts,ratio:width>.91?1:1.183,w:width})
    }
  }
  plan.approach=makeStreetIndex(lanes)
  plan.cutBank=earthwork(lanes)
  for(const plant of gardens.get(plan)||[])plant(plan.approach,plan.cutBank)
  gardens.delete(plan)
  refreshPaths()
}
