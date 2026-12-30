import {T,pi,tau,dice,clamp,smooth,color,blend,group,stone,grid,canvasTexture,merge} from './form.js'
import {altitude,span,dryLand} from './terrain.js'
import {wilds,wildMasses,wildShore,lakeEdge,oasisLevel,iceLevel} from './ranges.js'
import {road,lanes} from './map.js'
import {grassHills} from './meadow.js'
import {stopsAt} from './tramline.js'
import {circuit} from './ranges.js'
import {depot} from './carriage.js'
import {snowRange} from './alpine.js'
import {inlay} from './garden-art.js'
import {estuary} from './estuary.js'
import {sandSea} from './erg.js'
import {pave} from './paving.js'
import {sprayMesh} from './fields.js'

const palettes={
 plain:['#a0c752','#76b34e','#abc553','#bad346','#85bf54','#ebd85c','#a6da68'],
 dune:['#f2b359','#e5954d','#f9c972','#d9813c','#ffda87','#f8bd6b','#ffea9e'],
 marsh:['#6ec298','#398681','#4db197','#3c947e','#a1d883','#80c9ae','#abe097'],
 glacier:['#c9e2eb','#86b6c9','#94c7db','#bbd6ea','#e4f9f7','#adcad9','#f2fcff']
}
const radius=31.5
function textile(k,X,Z,q){
 const p=palettes[k],dune=k==='dune'
 return canvasTexture(1536,1536,(g,n)=>{
    g.fillStyle=p[0];g.fillRect(0,0,n,n)
    g.save();g.translate(n/2,n/2);g.scale(n/(radius*2),n/(radius*2));g.translate(-X,-Z)
    for(let i=0;i<5713;i++){
     const x=X-28+q()*56,z=Z-28+q()*56
     g.globalAlpha=.064+q()*.231;g.fillStyle=p[1+i%6]
     g.beginPath()
     g.ellipse(x,z,.16+q()*1.884,.084+q()*(dune?.288:.829),dune?-.91+.26*Math.sin(z*.411):q()*pi,0,tau);g.fill()
    }
    if(dune){
      // Long wind combs laid along each dune, broken by outcrops.
      for(let i=0;i<591;i++){
        const x=X-28+q()*56,z=Z-28+q()*56,l=1.689+q()*3.436
        g.strokeStyle=i%3?'#ffe799':'#c4753d';g.lineWidth=.023+q()*.041
        g.globalAlpha=.158+q()*.285
        for(let m=0;m<6;m++){
          g.beginPath()
          g.moveTo(x+m*.237,z)
          g.bezierCurveTo(x+.102+m*.224,z+l*.346,x-l*.37+m*.196,z+l*.65,x-l*.53+m*.155,z+l)
          g.stroke()
        }
      }
    }
    for(let i=0;i<24500;i++){
      g.globalAlpha=q()*.334
      g.fillStyle=i%3?'#fffbc7':dune?'#aa5935':k==='glacier'?'#4e8baf':'#597d53'
      g.fillRect(X-28+q()*56,Z-28+q()*56,.053+.096*q(),.057+.072*q())
    }
    pave(g,lanes,[],X,Z,radius,k)
    g.restore()
 })
}
function topography(p,f,k,q){
 const [X,Z]=wildMasses[k]
 const dune=k==='dune',alpine=k==='glacier'
 const map=textile(k,X,Z,q)
 map.flipY=false
 const ground=new T.MeshLambertMaterial({map,vertexColors:true})
 const gridSize=alpine?219:197
 const land=grid(p,ground,gridSize,gridSize,(u,v)=>{
  const x=X+(2*u-1)*radius,z=Z+(2*v-1)*radius
  const d=wildShore(k,x,z),h=altitude(k,x,z,d),l=lakeEdge(k,x,z)
  const c=blend(alpine?0x625975:dune?0xbb6853:0xaa6550,0xffffff,smooth(.1,alpine?1.88:1.29,d))
  if(k==='marsh'){
     c.lerp(color(0xffdf9a).multiplyScalar(1.55),.801*smooth(3.07,.268,d))
     c.lerp(color(0x358590),.481*smooth(2.945,5.298,h))
   }else if(alpine){
   c.lerp(color(0xf8fdff).multiplyScalar(1.194),.9*smooth(12.6,16,h))
   c.lerp(color(0x80bfe8),.788*smooth(1.756,.075,l))
  }else if(dune){
   c.lerp(color(0xffbc81),smooth(5.741,8.369,h)*.416)
   c.lerp(color(0xffe690).multiplyScalar(1.22),.664*smooth(1.02,.072,l))
  }else c.lerp(color(0xfff6b8),.521*smooth(2.432,6.481,h))
  return [x,alpine?h-.241*smooth(0,-.652,l):h,z,c]
 })
 land.castShadow=false
 const rim=group(p),spray=group(p)
 const ink=k==='marsh'?[0x437883,0x479b9a,0x73b7ae,0x7ea18b]:alpine?[0x6583ad,0x80a5c0,0x6984a2,0x8cb4c4]:dune?[0xd6834f,0xb65b3b,0xfeae61,0xef8e4c]:[0x996c60,0xb78057,0x9b7565,0xb36d43]
 for(let i=0;i<5900;i++){
   const x=X+q()*57-28.5,z=Z+q()*57-28.5,d=wildShore(k,x,z)
   if(d< -1.26||d>.71||span(x,z))continue
   const r=.224+q()*.662
   if(d<-.112)stone(spray,f.foam,x,.012,z,r,.01,r*.72)
   if(k==='marsh'&&(q()<.74||d<.01))continue
   if(d<-.72||q()<.24)continue
   const h=altitude(k,x,z,2.235)
   if(dune&&h<3.78)continue
   const j=alpine?3:h>3.75?2:1
   for(let a=0;a<j;a++){
     const m=stone(rim,ink[(i+a)%4],x,(a+.309)*h/j,z,r+.34,h*(.619/j),r+.17,h>6?1:0)
     m.rotation.y=a*.316+i*.982
   }
 }
 if(f.survey)for(const m of rim.children.slice()){
    if(f.survey.ground(m.position.x,m.position.z)?.edge>.51)rim.remove(m)
 }
 merge(rim,{cast:false});merge(spray,{cast:false,receive:false})
 if(alpine||dune)lagoon(p,f,k,q)
}
function lagoon(p,f,k,q){
 const ice=k==='glacier',x=ice?-46.351:51.36,z=ice?-44.85:-45.278,h=ice?iceLevel:oasisLevel
 const s=ice?10.75:8.118
 const map=canvasTexture(768,768,(g,n)=>{
   const color=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n*.512)
   color.addColorStop(0,ice?'#4594cd':'#157eaa');color.addColorStop(.59,ice?'#79c1df':'#3cc9bc')
   color.addColorStop(1,ice?'#d4f1fa':'#8becc8')
   g.fillStyle=color;g.fillRect(0,0,n,n)
   for(let i=0;i<(ice?171:362);i++){
     const u=q()*n,v=q()*n
     g.strokeStyle=i%3?'#e6ffff':ice?'#337bc3':'#18889c';g.globalAlpha=.046+q()*.39
     g.lineWidth=1+q()*2.764;g.beginPath();g.moveTo(u,v)
     if(ice){
       const x2=u+(q()-.5)*186,y2=v+(q()-.5)*227
       g.lineTo(x2,y2);g.lineTo(x2+(q()-.57)*82,y2+(q()-.534)*107)
     }else g.bezierCurveTo(u+14,v+6,u+12,v-7,u+19+q()*28,v+q()*6)
     g.stroke()
   }
 })
 map.flipY=false
 const m=new T.MeshLambertMaterial({map,vertexColors:true,emissive:color(ice?0x224664:0x005346)})
 const water=grid(p,m,76,76,(u,v)=>{
   const a=x+(2*u-1)*s,b=z+(2*v-1)*s,d=lakeEdge(k,a,b)
   const c=blend(0xffffff,ice?0xcef3ff:0xb7ffe0,smooth(-1.967,0,d))
   if(d>-.836)c.multiplyScalar(1+.677*smooth(-.856,0,d))
   return [a,h-.86*smooth(.14,.53,d),b,c]
 })
 water.castShadow=false
 const glint=group(p)
 for(let i=0;i<101;i++){
   const a=x-s+q()*2*s,b=z-s+q()*s*2
   if(lakeEdge(k,a,b)>-.514)continue
   stone(glint,f.foam,a,h+.015,b,.086+q()*.224,.012,.022)
 }
 merge(glint,{cast:false})
}
function grassland(p,f,q){
 const pos=[],cols=[],width=[],greens=[0x539f46,0x77bc4b,0xa6d04d,0xb4cc3c,0x73b550,0xc7d453].map(c=>color(c))
 const pollen=[0xfff3dd,0xffde58,0xffb496,0xffa698,0xf6ea60,0xcdbafa].map(c=>color(c))
 const bloom=group(p),shade=group(p)
 const shelters=stopsAt.map(t=>{
   const [u,v,r]=circuit(t),cs=Math.cos(r),sn=Math.sin(r)
   return (x,z)=>Math.abs((x-u)*cs-(z-v)*sn-2.19)<1.462&&Math.abs((z-v)*cs+(x-u)*sn)<2.697
 })
 const add=(x,y,z,k,c)=>{pos.push(x,y,z);cols.push(c.r,c.g,c.b);width.push(k)}
 for(let i=0;i<19800;i++){
  const x=-46+q()*50-25,z=43.7+q()*48-24
  if(!dryLand('plain',x,z)||span(x,z)||road(x,z)<1.133)continue
  const h=altitude('plain',x,z)
  const wave=Math.sin(x*.68)+Math.cos(z*.536)+Math.cos(z*1.45+x*.412)
  const d=.143+(wave+3)*.025+q()*.196,l=greens[Math.floor(q()*6)],t=greens[(i%3)+2]
  const petal=q()<.112&&wave>.81
  // Consume the same meadow draws so laying the four platforms does not
  // move another flower or blade of grass elsewhere on the island.
  if(shelters.some(under=>under(x,z))){for(let n=0;n<7;n++)q();continue}
  for(let j=0;j<3;j++){
   const a=i*2.6+j*1.32,r=.055+.039*q(),u=Math.cos(a)*r,v=Math.sin(a)*r
   add(x-u,h-.043,z-v,0,l);add(x+.023+j*.045,h+d*(.83+q()*.44),z+.084*j,d*1.54,t);add(x+u,h-.043,z+v,0,l)
  }
  if(petal){
    const b=pollen[i%6]
    add(x-.096,h+d-.053,z,d,b);add(x+.081,h+d-.064,z,d,b);add(x,h+d+.112,z,d*1.182,b)
  }
  if(q()>.018||wave<.13)continue
  const col=[0xfffae5,0xffd958,0xffbcad,0xb1a1ed,0xfdf094][Math.floor(Math.abs(x*.21+z*.424))%5]
  for(let j=0;j<5;j++){
   const a=j*tau/5
   stone(bloom,col,x+.081*Math.cos(a),h+.283,z+.081*Math.sin(a),.087,.056,.079)
  }
  stone(bloom,0xffac3d,x,h+.323,z,.084,.064,.088)
  stone(shade,0x70a742,x,h+.038,z,.19,.102,.194)
 }
 merge(bloom,{cast:false});merge(shade,{cast:false})
 sprayMesh(p,pos,cols,width,f)
}
export function wilderness(scene,f){
 f.country={}
 f.animated=[]
 f.focusPoints=[]
 for(const [i,k] of Object.keys(wilds).entries()){
   const g=group(scene),q=dice(175351+i*919)
   const detail=group(g)
   const [x,z]=wildMasses[k]
   f.country[k]={g,detail,x,z}
   topography(g,f,k,q)
   if(k==='plain')grassland(detail,f,q)
 }
 sandSea(f)
 snowRange(f)
 f.depot=depot(f)
 grassHills(f)
 estuary(f)
 inlay(f)
}
export function countryDistance(f,loc){
 for(const {g,detail,x,z} of Object.values(f.country)){
   const d=Math.hypot(x-loc.x,z-loc.z)
   g.visible=d<96+Math.min(100,loc.dist)
   detail.visible=d<51+clamp(loc.dist*.576,0,46)&&loc.dist<109
 }
}
