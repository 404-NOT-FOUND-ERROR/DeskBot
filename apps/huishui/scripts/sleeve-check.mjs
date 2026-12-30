// Geometric checks of the *display* meshes, in mm. Not a tolerance,
// slicing, acoustic or assembly certificate. The sampled cones check
// a plausible viewing / access direction, not microphone directivity.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {surfaceCheck} from './surface-check.mjs'
import {parkKit} from './park-kit.mjs'
import {mantle,tunic} from './fitting-surface.mjs'
const {THREE:T}=await parkKit()
const {dressShell}=await import('../web/port/tailor.js')
const mat=new T.MeshBasicMaterial(),V=(...p)=>new T.Vector3(...p)
const mesh=g=>new T.Mesh(g,mat)
const detector=surfaceCheck(T)
const view=root=>({root,feet:[],arms:[]})
const check=(a,b)=>{calls++;return detector.pair(a,b)}
const probes=[[],[]],roles=['moon','frog','lamb','leaf','cosmo']
let calls=0
const summary={variants:0,queries:0,vertices:0,core:0,interfaces:[],ranges:[],issues:[]}
function issue(...v){summary.issues.push(v)}
function unpack(file,original){
  const src=readFileSync(new URL('../web/port/'+file,import.meta.url)),b=original?src:inflateSync(src)
  const layers=[]
  for(let i=original?4:0;i<b.length;){
    const n=b.readUInt32LE(i),m=b.readUInt32LE(i+4)
    const g=new T.BufferGeometry()
    i+=8
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.buffer,i+b.byteOffset,3*n),3))
    i=(i+n*18+3)&~3
    g.setIndex(new T.BufferAttribute(new Uint32Array(b.buffer,i+b.byteOffset,m),1))
    i+=4*m;layers.push(mesh(g))
  }
  return layers
}
function cylinder(label,origin,axis,radius,distance,end=radius,layer=0){
  const a=mesh(new T.CylinderGeometry(end,radius,distance,72))
  const n=axis.normalize()
  a.quaternion.setFromUnitVectors(V(0,1,0),n)
  a.position.copy(origin).addScaledVector(n,distance/2)
  probes[layer].push([label,view(a)])
  summary.interfaces.push({name:label,diameter:2*radius,end:2*end})
}
function port(i,y,w,h){
  const box=mesh(new T.BoxGeometry(w,h,45))
  box.position.set(i?.13:-.238,y,-38)
  probes[i].push(['port',view(box)])
  summary.interfaces.push({module:i,w,h})
}
const raw=unpack('s17.bin',true),layers=unpack('s17-cloth.bin',false)
const catalog=JSON.parse(readFileSync(new URL('../web/models/catalog.json',import.meta.url)))
for(const [i,m] of catalog.frame.mic.entries()){
  const map=([x,y,z])=>V(-x,z,y)
  cylinder('mic'+i,map(m.origin),map(m.direction),1.525,26,3.68)
}
const forward=V(0,Math.sin(Math.PI/9),Math.cos(Math.PI/9))
cylinder('screen',V(-.238,67.958,-.24335).addScaledVector(forward,14.07),forward,27.71,43)
cylinder('speaker',V(-.238,71.315,-24.93),V(0,0,-1),11.64,35)
port(0,46.522,20.958,9.555)
port(1,6.338,21.302,6.061)
detector.frame()
const actual=raw.map(view)
summary.checks={head:0,body:0,s17:0}
function apertures(g,layer,tag){
  const a=view(g)
  for(const [ind,b] of actual.entries()){
    summary.checks.s17++
    const hit=check(a,b)
    if(hit)issue(tag,'core intersection',ind,hit.point.map(x=>+x.toFixed(3)))
  }
  for(const [key,probe] of probes[layer]){
    const hit=check(a,probe)
    if(hit)issue(tag,key,hit.point.map(x=>+x.toFixed(3)))
  }
}
const volumes=layers.map(o=>view(o))
for(const [i,layer]of layers.entries()){
  apertures(layer,i,'liner')
  const indices=layer.geometry.index.array,positions=layer.geometry.attributes.position
  const edges=new Set(),n=positions.count
  for(let t=0;t<indices.length;t++){
    const a=indices[t],b=indices[t%3===2?t-2:t+1]
    assert.notEqual(a,b)
    const id=a*n+b
    assert(!edges.has(id))
    edges.add(id)
  }
  for(const id of edges)assert(edges.has((id%n)*n+Math.floor(id/n)))
}
for(const [i,a]of raw.entries()){
  const field=i<3?mantle:tunic
  const p=a.geometry.attributes.position
  summary.core+=p.count
  let low=Infinity
  for(let j=0;j<p.count;j++)low=Math.min(low,field(p.getX(j),p.getY(j),p.getZ(j)))
  if(low<0)issue('core sample',i,low)
  summary.ranges.push(+low.toFixed(4))
}
const known=new Set()
function connected(root,i,tag){
  const pieces=[volumes[i]]
  root.updateMatrixWorld(true)
  root.traverse(o=>{if(o.isMesh)pieces.push(view(o))})
  const seen=new Set([0]),pending=[0]
  while(pending.length){
    const k=pending.shift()
    for(let j=1;j<pieces.length;j++)if(!seen.has(j)&&check(pieces[k],pieces[j])){
      seen.add(j);pending.push(j)
    }
  }
  const point=(o)=>o.getWorldPosition(V()).toArray().map(x=>+x.toFixed(1))
  for(let j=1;j<pieces.length;j++)if(!seen.has(j)){
    const obj=pieces[j].root
    const id=JSON.stringify([obj.geometry.type,point(obj)])
    if(!known.has(id)){issue(tag,'loose',j,point(obj));known.add(id)}
  }
}
const quick=process.argv.includes('--quick')
const samples=new Set()
let skinLow=Infinity,bodyHigh=-Infinity
for(const k of roles)for(const base of ['一体','坐姿','云团'])for(const side of ['left','right'])for(const notch of [true,false])for(const ink of [false,true]){
  const code=[k,base,side,notch,ink].join('/'),top=new T.Group(),coat=new T.Group()
  dressShell(top,coat,k,{base,side,notch,seam:ink?{}:null},[0xbfbfbf,0x58234a,0xaeada1],0xce2211)
  summary.variants++
  for(const [layer,node] of [top,coat].entries()){
    // Only astronaut sleeves have extra rings. A sewn torso omits the raised crescent.
    const id=layer?'body/'+(k==='cosmo')+'/'+base+'/'+(ink?'sewn':side+notch):'head/'+k+'/'+side+notch
    if(samples.has(id))continue
    samples.add(id)
    summary.checks[layer?'body':'head']++
    node.updateMatrixWorld(true)
    const v=V(),tag=code+(layer?'/body':'/head')
    node.traverse(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.position
      summary.vertices+=p.count
      for(let j=0;j<p.count;j++){
        v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
        if(layer)bodyHigh=Math.max(bodyHigh,v.y)
        else skinLow=Math.min(skinLow,v.y)
        assert(v.y>=0)
      }
    })
    apertures(node,layer,tag)
    if(!quick||base==='一体'&&side==='left'||layer&&side==='left')connected(node,layer,tag)
  }
}
const span=layers.map(o=>new T.Box3().setFromObject(o))
const lower=Math.min(skinLow,span[0].min.y),higher=Math.max(bodyHigh,span[1].max.y)
summary.lowerHead=+lower.toFixed(4);summary.upperBody=+higher.toFixed(4)
assert(higher+1<40.85&&lower>40.2) // display layers and rotating core; yaw preserves Y
summary.queries=calls
console.log(JSON.stringify(summary))
if(summary.issues.length)process.exitCode=1
