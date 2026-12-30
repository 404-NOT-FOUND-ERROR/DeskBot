// Narrow GLB 2.0 writer for procedural, opaque, vertex-painted street assets.
// No camera, town transform, preview pedestal or shared application state.
import {T,clamp} from './form.js'
import {assemble} from './asset-kit.js'

const align=n=>(n+3)&~3
const encoder=new TextEncoder()
const FLOAT=5126, U16=5123, U32=5125, ELEMENT=34963, ARRAY=34962
function trimMesh(g) {
  const {position:p,normal:n,color:c}=g.attributes
  if(!n||p.itemSize!==3||n.itemSize!==3)throw Error('街景模型缺少三维法线。')
  const indices=g.index?.array
  const original=indices||Array.from({length:p.count},(_,i)=>i)
  const remap=new Int32Array(p.count).fill(-1),pos=[],nor=[],rgb=[],ix=[]
  const a=new T.Vector3(),b=a.clone(),d=a.clone()
  for(let i=0;i<original.length;i+=3){
    a.fromBufferAttribute(p,original[i])
    b.fromBufferAttribute(p,original[i+1]).sub(a)
    d.fromBufferAttribute(p,original[i+2]).sub(a)
    if(b.cross(d).lengthSq()<1e-18)continue
    for(let j=i;j<i+3;j++){
      const k=original[j]
      if(remap[k]<0) {
        remap[k]=pos.length/3
        pos.push(p.getX(k),p.getY(k),p.getZ(k))
        a.fromBufferAttribute(n,k)
        if(a.lengthSq()<1e-12)a.copy(b)
        a.normalize()
        nor.push(a.x,a.y,a.z)
        if(c)rgb.push(clamp(c.getX(k)),clamp(c.getY(k)),clamp(c.getZ(k)))
      }
      ix.push(remap[k])
    }
  }
  return {pos:new Float32Array(pos),nor:new Float32Array(nor),rgb:c?new Float32Array(rgb):null,
    ix:pos.length/3<65535?new Uint16Array(ix):new Uint32Array(ix)}
}
function bakeAnimation(asset,id,accessor){
  const {duration,pivots,sample}=asset
  const frames=Math.ceil(duration*20)
  const times=Float32Array.from({length:frames+1},(_,i)=>duration*i/frames)
  const samplers=[],channels=[]
  const tracks=pivots.map(()=>({rotation:[],translation:[],scale:[]}))
  for(let frame=0;frame<=frames;frame++){
    sample(frame===frames?(asset.oneShot?duration:0):times[frame])
    for(let i=0;i<pivots.length;i++){
      const obj=pivots[i],{rotation,translation,scale}=tracks[i]
      const q=obj.quaternion.clone().normalize()
      const prev=rotation.length-4
      // Adjacent q and -q encode the same rotation but must not interpolate
      // through zero. Also match the equivalent end orientation on a full turn.
      if(prev>=0&&q.x*rotation[prev]+q.y*rotation[prev+1]+q.z*rotation[prev+2]+q.w*rotation[prev+3]<0)
        q.set(-q.x,-q.y,-q.z,-q.w)
      rotation.push(...q.toArray())
      translation.push(...obj.position.toArray())
      scale.push(...obj.scale.toArray())
    }
  }
  let input
  tracks.forEach((track,i)=>{
    for(const [path,values] of Object.entries(track)){
      const size=path==='rotation'?4:3
      if(values.every((v,j)=>Math.abs(v-values[j%size])<1e-6))continue
      input??=accessor(times,1,null,true)
      const output=accessor(new Float32Array(values),size)
      const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1
      channels.push({sampler,target:{node:id.get(pivots[i]),path}})
    }
  })
  return channels.length?[{name:asset.oneShot?'Growth':'Loop',samplers,channels}]:undefined
}
export function packAsset(asset){
  asset.sample?.(asset.oneShot?asset.duration:0)
  const {root,meta}=asset
  const nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[],buffers=[],chunks=[]
  const id=new Map(),materialMap=new Map()
  let bytes=0
  function accessor(data,size,target,bounds=false){
    if(!data.length||data.length%size)throw Error('构件中有不完整的数据。')
    const view={buffer:0,byteOffset:bytes,byteLength:data.byteLength}
    if(target)view.target=target
    const a={bufferView:bufferViews.push(view)-1,count:data.length/size,
      type:size===1?'SCALAR':'VEC'+size,componentType:data instanceof Uint16Array?U16:data instanceof Uint32Array?U32:FLOAT}
    if(bounds){
      a.min=Array(size).fill(Infinity)
      a.max=Array(size).fill(-Infinity)
    }
    for(let i=0;i<data.length;i++){
      const val=data[i],j=i%size
      if(!Number.isFinite(val))throw Error('该款式含无效坐标。')
      if(bounds){
        if(val<a.min[j])a.min[j]=val
        if(val>a.max[j])a.max[j]=val
      }
    }
    chunks.push([bytes,new Uint8Array(data.buffer,data.byteOffset,data.byteLength)])
    bytes+=align(data.byteLength)
    return accessors.push(a)-1
  }
  function paint(m) {
    if(materialMap.has(m))return materialMap.get(m)
    if(m.map||m.transparent||m.isShaderMaterial)throw Error('这个构件使用了无法打包的材质。')
    const base=m.color.toArray().map(v=>clamp(v))
    const lit=m.emissive?.toArray().map(v=>clamp(v*m.emissiveIntensity))??[0,0,0]
    const material={name:m.vertexColors?'Pigment':'Lantern',
      pbrMetallicRoughness:{baseColorFactor:[...base,1],metallicFactor:0,roughnessFactor:.79},
      doubleSided:m.side===T.DoubleSide,emissiveFactor:lit}
    materialMap.set(m,materials.push(material)-1)
    return materialMap.get(m)
  }
  function visit(obj){
    const i=nodes.length
    id.set(obj,i)
    const node={name:obj.name||'Part-'+i,translation:obj.position.toArray(),
      rotation:obj.quaternion.clone().normalize().toArray(),scale:obj.scale.toArray()}
    nodes.push(node)
    if(obj.isMesh){
      const {pos,nor,rgb,ix}=trimMesh(obj.geometry)
      const attributes={POSITION:accessor(pos,3,ARRAY,true),NORMAL:accessor(nor,3,ARRAY)}
      if(rgb)attributes.COLOR_0=accessor(rgb,3,ARRAY)
      const primitive={attributes,indices:accessor(ix,1,ELEMENT),material:paint(obj.material)}
      node.mesh=meshes.push({name:node.name,primitives:[primitive]})-1
    }
    if(obj.children.length)node.children=obj.children.map(visit)
    return i
  }
  const top=visit(root)
  const animations=asset.duration?bakeAnimation(asset,id,accessor):undefined
  buffers.push({byteLength:bytes})
  const doc={asset:{version:'2.0',generator:'Huishui street workshop'},scene:0,
    scenes:[{name:meta.name,nodes:[top],extras:{recipe:{...meta,triangles:meshes.reduce((n,m)=>n+accessors[m.primitives[0].indices].count/3,0)}}}],nodes,meshes,materials,
    accessors,bufferViews,buffers,animations}
  const json=encoder.encode(JSON.stringify(doc)),padding=align(json.length)
  const bin=new Uint8Array(28+padding+bytes)
  const view=new DataView(bin.buffer)
  function word(i,n){view.setUint32(i,n,true)}
  word(0,0x46546c67);word(4,2);word(8,bin.length)
  word(12,padding);word(16,0x4e4f534a)
  bin.fill(32,20,20+padding)
  bin.set(json,20)
  word(20+padding,bytes);word(24+padding,0x004e4942)
  for(const [offset,data] of chunks)bin.set(data,28+padding+offset)
  return bin
}
export function exportGlb(recipe){
  const asset=assemble(recipe)
  try{return packAsset(asset)}finally{asset.dispose()}
}
