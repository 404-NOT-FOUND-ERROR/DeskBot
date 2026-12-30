// Inspect the connected walkable footprint in plan view. Each test checks the
// same surface as the visitor. Walls, railings, reservoirs and tree trunks count.
// The courtyard is empty in both measurements. Never reads a save.
import {portFixture} from './port-fixture.mjs'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

export function survey(m, pitch=0.1){
  const half=78
  const dim=Math.round(2*half/pitch)
  const pt=i=>(i+0.5)*pitch-half
  const marks=new Uint8Array(dim*dim),queue=new Int32Array(dim*dim)
  let count=0,head=0,length=0
  const [east,south]=m.paths.square
  const start=Math.floor((east+half)/pitch)+dim*Math.floor((south+half)/pitch)
  for(let j=0;j<dim;j++)for(let i=0;i<dim;i++){
    if(!m.canWalk(pt(i),pt(j)))continue
    marks[j*dim+i]=1
    count++
  }
  const visit=i=>{
    if(marks[i]!==1)return
    marks[i]=2
    queue[length++]=i
  }
  visit(start)
  if(!length)throw Error('The market entrance is blocked')
  let top=-Infinity,low=Infinity,x0=100,x1=-100,z0=100,z1=-100
  while(head<length){
    const n=queue[head++]
    const i=n%dim
    const x=pt(i),z=pt(Math.floor(n/dim))
    const y=m.floor(x,z)
    top=Math.max(top,y); low=Math.min(low,y)
    x0=Math.min(x0,x); x1=Math.max(x1,x)
    z0=Math.min(z0,z); z1=Math.max(z1,z)
    if(i)visit(n-1)
    if(i+1<dim)visit(n+1)
    visit(n+dim); visit(n-dim)
  }
  return {pitch,count,reachable:length,area:+(length*pitch*pitch).toFixed(3), low,top,bounds:[x0,x1,z0,z1].map(a=>+a.toFixed(4)),sites:Object.keys(m.buildingsAll||m.sites).length,objects:m.blocks.length}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const {map}=await portFixture()
  const report=[0.125,0.1,0.05].map(p=>survey(map,p))
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n')
  console.log(report)
}
