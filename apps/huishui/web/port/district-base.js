// A lift-out section of the actual survey. Streets are pigments in the
// triangular surface, so the whole section travels as a texture-free glTF.
// The lip and the tide below it belong only to the display model.
import {T,group,color,blend,merge,ball,box,tau,pi,smooth,surface,gold,cream,stone,star} from './form.js'
import {chance,gardenSoil} from './basin.js'
import {schemes} from './frontage.js'

const circle=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r]
function mesh(p,name,xyz,colors,index,cast=true) {
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  const tile=new T.Mesh(geometry,surface)
  tile.name=name
  tile.castShadow=cast
  tile.receiveShadow=true
  p.add(tile)
  return tile
}

// Where a bank joins an established district, there may be isolated patches
// of feathering under a pre-existing building. A detached display model has
// no old quarter to support them. Keep all patches which carry a parcel.
function section(r){
  const f=r.field,n=f.size,w=f.w,arr=f.surface
  const seen=new Uint8Array(n),todo=new Int32Array(n)
  let head=0,len=0
  function flood(k){
    if(k<0||k>=n||seen[k]||arr[k]<.005)return
    seen[k]=1
    todo[len++]=k
  }
  for(const site of r.sites){
    const i=Math.round((site.x-f.x)*f.scale),j=Math.round((site.z-f.z)*f.scale)
    flood(i+j*w)
  }
  while(head<len){
    const k=todo[head++]
    flood(k-w);flood(k+w)
    if(k%w){flood(k-1);flood(k+w-1)}
    if(k%w!==w-1){flood(k+1);flood(k-w+1)}
  }
  return seen
}

function contours(p,r,seed){
  const {field:f,biome,plaza}=r
  const q=chance(seed,r.key+'/district-ground')
  const [, , ,lime,deep,sand]=schemes[biome]
  const ridge=biome==='frost'||biome==='pine'
  const a=color(lime),b=color(deep),dust=blend(sand,0xffeca9,.38),clay=blend(sand,0x9e5f4f,.44)
  const sea=blend(0x90d7d2,0x5498a4,.39)
  const cliff=color(ridge?0x777294:0xab6c4e)
  const beach=color(ridge?0xddeaf4:0xffdb8b)
  const path=color(sand),light=color(0xfff3cd),c=new T.Color()
  const pts=[],rgb=[],faces=[],cuts=[],cell=new Int32Array(f.size).fill(-1)
  const patch=section(r)
  function vertex(k) {
    if(cell[k]>=0)return cell[k]
    const x=f.x+k%f.w/f.scale,z=f.z+Math.floor(k/f.w)/f.scale
    const h=Math.max(-.239,f.surface[k])
    const radius=Math.hypot(x-r.x,z-r.z)
    const intensity=.464+.17*Math.sin(x*.783+z*.389)*Math.sin(z*.423)+.147*Math.sin(x*.232-z*.19)+q()*.159
    c.copy(a).lerp(b,intensity)
    if(f.margin[k]<.34){
      const street=f.margin[k]
      const d=radius/plaza
      const tiles=.34+.412*q()+.105*Math.sin(radius*13)
      const pigment=d<1?
        (d>.925?clay:d>.87?light:d>.793?path:d>.746?light:dust):
        (street>-.16?clay:f.dist[k]<.516?dust:path)
      c.lerp(pigment,smooth(.307,-.041,street)).multiplyScalar(.879+.196*tiles)
    }
    const edge=f.edge[k],height=f.surface[k]
    c.lerp(cliff,Math.max(smooth(.97,4.16,f.rise[k]),smooth(1.205,.244,edge),smooth(1.28,2.23,f.host[k])))
    c.lerp(beach,smooth(.88,.219,height))
    c.lerp(sea,smooth(.188,-.036,height))
    c.multiplyScalar(.922+q()*.09)
    const i=cell[k]=pts.length/3
    pts.push(x,h,z);rgb.push(c.r,c.g,c.b)
    if(height<=.3||edge<1.43||f.host[k]>1.19)cuts.push([x,z])

    return i
  }
  const {w,d}=f
  for(let j=0;j<d-1;j++)for(let i=0,k=j*w;i<w-1;i++,k++){
    if(!(patch[k]||patch[k+w]||patch[k+1]||patch[k+w+1]))continue
    const A=vertex(k),B=vertex(k+w),C=vertex(k+1),D=vertex(k+w+1)
    faces.push(A,B,C,C,B,D)
  }
  mesh(p,'Hills and thoroughfares',pts,rgb,faces)
  // An inlaid ring is conformed to the same triangular height function
  // as a visitor's feet. Reject any paving that would overhang a cut.
  const square=group(p)
  square.name='Court inlay'
  const count=Math.floor(plaza*8)*2
  for(let j=0;j<count;j++){
    const a=j*tau/count
    const [u,v]=circle(a,plaza*.899)
    const x=r.x+u,z=r.z+v
    const g=gardenSoil(r,x,z)
    if(g.edge<1.534||g.shore>.9||g.rise>.211)continue
    const t=box(square,j%4===0?0xc77549:j%2?cream:gold,x,g.y-.03,z,plaza*5.05/count,.108,plaza*.068,a)
    const sx=gardenSoil(r,x+.17,z).y-gardenSoil(r,x-.17,z).y
    const sz=gardenSoil(r,x,z+.17).y-gardenSoil(r,x,z-.17).y
    t.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-sx,.34,-sz).normalize()))
  }
  merge(square,{cast:false})
  return {patch,cuts}
}

// Rounded convex tray obtained by offsetting successive support lines of
// the shoreline. It saves space around long valleys and broad snowfields.
function rim(p,edge,r,q){
  const pt=[...edge]
  for(const t of r.sites){
    for(let i=0;i<12;i++){
      const [x,z]=circle(i*tau/12,t.pad)
      pt.push([t.x+x,t.z+z])
    }
  }
  const n=96,rings=[]
  for(let i=0;i<n;i++){
    const [u,v]=circle(i*tau/n,1)
    let max=-Infinity
    for(const [x,z] of pt)max=Math.max(max,x*u+z*v)
    rings.push([u,v,max])
  }
  function outline(add) {
    add+=.867
    const line=rings.map(([a,b,d],j)=>{
      const [u,v,m]=rings[(j+1)%n]
      const delta=a*v-u*b
      return [((d+add)*v-b*(m+add))/delta,((m+add)*a-u*(d+add))/delta]
    })
    // Even out long edges between a pair of sharp headlands.
    for(let i=0;i<15;i++) {
      const shifted=line.map(([x,z],j)=>{
        const [a,b]=line[(j+n-1)%n],[u,v]=line[(j+1)%n]
        return [.25*(2*x+a+u),.25*(2*z+b+v)]
      })
      for(let j=0;j<n;j++)line[j]=shifted[j]
    }
    return line.map(([x,z])=>[r.x+(x-r.x)*scale,r.z+(z-r.z)*scale])
  }
  const scale=1/Math.pow(.5+.5*Math.cos(tau/n),15)
  const lip=outline(1.972)
  const axis=[0,1].map(k=>{
    const coords=lip.map(x=>x[k])
    return (Math.max(...coords)+Math.min(...coords))/2
  })
  const [cx,cz]=axis
  const points=[],rgb=[],index=[]
  function band(add,y,base) {
    const tint=color(base),count=points.length/3
    const list=outline(add)
    for(let i=0;i<n;i++){
      const [x,z]=list[i]
      points.push(x,y,z);rgb.push(...tint.toArray())
      if(!count)continue
      const a=count+i,b=count+(i+1)%n
      index.push(a,b-n,b,a,a-n,b-n)
    }
  }
  const rimStyle=[
    [1.32,-2.143,0x113448],[1.69,-1.864,0x1b5360],[1.74,-1.646,0x1e565c],
    [1.78,-1.618,0xd58b36],[1.79,-1.401,0xffc85b],[1.81,-1.375,0x23535b],
    [1.86,-.542,0x298285],[1.92,-.498,0xf6ac45],[1.963,-.267,0xffc36c],
    [1.922,-.082,0xffe2a3],[1.846,.041,0xffd67a],[1.579,.083,0xffd085],
    [1.518,.079,0xffdfad],[1.466,.019,0x1c7487],[1.41,0,0x319aaf],
    [.727,0,0x47bdc1],[.158,0,0x6acdc9]
  ]
  for(const row of rimStyle)band(...row)
  const m=points.length/3
  points.push(cx,0,cz,cx,-2.143,cz)
  rgb.push(...color(0x2488aa).toArray(),...color(0x163f43).toArray())
  for(let i=0;i<n;i++){
    const a=m-n+i,b=m-n+(i+1)%n
    index.push(m,a,b,m+1,(i+1)%n,i)
  }
  mesh(p,'Enamel cove',points,rgb,index,false)
  const shell=group(p)
  shell.name='Brass studs'
  const studs=outline(1.875)
  for(let j=0;j<n;j+=4){
    const [x,z]=studs[j]
    ball(shell,gold,x,-.935,z,.177,.177,.177,9)
    if(q()>.477)continue
    const [u,v]=circle((j+.5)*tau/n,.914)
    const piece=star(shell,cream,x-u,.023,z-v,.142+q()*.107,4)
    piece.rotation.x=-pi/2
  }
  merge(shell,{cast:false})
  return {cx,cz,lip}
}

export function districtBase(parent,r,seed){
  const q=chance(seed,r.key+'/tidemark')
  const {patch,cuts}=contours(parent,r,seed)
  const {cx,cz,lip}=rim(parent,cuts,r,q)
  const margin=group(parent)
  margin.name='Rock and foam'
  const stoneTint=r.biome==='frost'?0x8692af:r.biome==='pine'?0x766b71:0xb57855
  for(const [x,z] of cuts) {
    if(q()>.131)continue
    const soil=gardenSoil(r,x,z)
    if(soil.y<-.42||soil.y>.55)continue
    const t=q()*.383+.134
    if(q()>.67){
      const pebbles=stone(margin,stoneTint,x,.023,z,t,t*1.512,t*.834)
      pebbles.rotation.y=q()*tau
    }else{
      const wave=ball(margin,q()>.5?0xf9ffe5:0xb4feef,x,.024,z,t,.031,t*.389,7)
      wave.rotation.y=q()*tau
    }
  }
  merge(margin,{cast:false})
  const radius=Math.max(...lip.map(([x,z])=>Math.hypot(x-cx,z-cz)))

  // Match the living map's patches of blossoms and dark groundcover with a
  // coarser inlay, small enough to stay beneath every porch and awning.
  const meadow=group(parent)
  meadow.name='Garden flecks'
  const f=r.field,frost=r.biome==='frost'
  const [, , , ,shade, ,flowers,leaves]=schemes[r.biome]
  const tones=[flowers,0xfff8e8,0xffc858,0xf48174]
  for(let k=0;k<f.size;k++){
    if(!patch[k]||f.edge[k]<1.1||f.host[k]>.82||f.margin[k]<.372||f.rise[k]>.76||q()>.096)continue
    const x=f.x+k%f.w/f.scale,y=f.surface[k],z=f.z+Math.floor(k/f.w)/f.scale
    if(y<.477)continue
    const u=q()
    if(frost){
      stone(meadow,u<.85?0xcde7fa:0x99b9da,x,y+.017,z,u*.247+.112,.077+.149*u,.239)
    }else if(u<.423){
      const c=tones[Math.floor(q()*tones.length)]
      const g=group(meadow,x,y,z,q()*pi)
      for(let j=-1;j<=1;j++){
        const a=.14*j,b=.114*q()
        const stem=stone(g,leaves,a,.073,b,.079,.222,.081)
        stem.rotation.z=-.353*j
        ball(g,c,a*1.49,.246+q()*.095,b,.103,.088,.105,6)
      }
    }else stone(meadow,q()>.5?shade:leaves,x,y+.058,z,.189,.117+q()*.137,.154)
  }
  merge(meadow,{cast:false})
  const frame=[]
  for(const [x,z] of lip)frame.push([x-cx,-2.143,z-cz],[x-cx,0,z-cz])
  for(const {x,y,z,h,pad} of r.sites){
    for(let i=0;i<8;i++){
      const [a,b]=circle(i*tau/8,pad*.781)
      frame.push([x-cx+a,y+h+.1,z-cz+b])
    }
  }
  for(let i=0;i<f.size;i+=4)if(patch[i]&&f.surface[i]>4.4)
    frame.push([f.x+i%f.w/f.scale-cx,f.surface[i],f.z+Math.floor(i/f.w)/f.scale-cz])
  return {cx,cz,radius:radius+.29,frame}
}
