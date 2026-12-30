// A sheltered horseshoe of mangrove islands. Keep the centre of the
// lagoon open all the way to the horizon through the eastern strait.
import {T,pi,tau,group,merge,stone,ball,box,ring,star,rod,cyl,cord,moon,light,blend,color,dice,smooth,grid,spotTex} from './form.js'
import {road,blocks} from './map.js'
import {span,altitude} from './terrain.js'
import {wildShore} from './ranges.js'
import {pad,focus,keepOpen,occlude} from './outdoors.js'
import {lotusLine,flower} from './lotus.js'
import {quay} from './lagoon.js'

const bark=0x50385b,bark2=0x914e62,dull=0x315966,jade=0x148783,
   cream=0xffedc5,coral=0xf86b7b,rose=0xfa9d8f,gold=0xffc567
const leaves=[0x31938b,0x65c399,0x11857f,0x54b689,0x91d57b,0x6cc998]
const rippleColors=[0x375a69,0x217578,0x258a86,0x136774]
const tall=(x,z)=>altitude('marsh',x,z)
const beacon=[66.036,34.275]
function reflector(f,body,c,r){
 const m=light(body,c,0,0,0,r,.412)
 f.animated.push(t=>{
   m.material.opacity=(.052+.446*f.sky.material.uniforms.night.value)*(.91+.088*Math.cos(t*1.48))
 })
 return m
}
// Eleven nacre ribs are splayed to form a proscenium. Its narrow lower
// hinge leaves space on the stage for the six members of the tide choir.
function shell(f,p){
 const x=49.793,z=60.41,y=tall(x,z)+.268
 const g=group(p,x,y,z,pi+.076)
 pad(x,z,2.194)
 for(const a of [-1,1])pad(x+2.571*a,z+.158,1.106)
 const h=group(g)
 for(let i=0;i<3;i++)cyl(h,[dull,cream,jade][i],0,-.631+.246*i,.109,3.196-.18*i,i?.251:1.593,3.251-.18*i,34).scale.z=.735
 ring(h,gold,0,.002,.155,2.476,.049,true,36).scale.z=.799
 for(let i=0;i<41;i++){
   const a=tau*i/41
   ball(h,i%5?gold:f.glass,Math.sin(a)*2.657,.024,.139+Math.cos(a)*2.096,.081,.061,.085,7)
 }
 const satin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:color(0x9b5179),emissiveIntensity:.322})
 const k=group(h,0,.021,-1.121)
 const point=(u,v)=>{
   const a=1.184*(u*2-1),ribs=.5-.5*Math.cos(u*tau*11),end=4.443+1.502*Math.cos(a*1.183)+.366*ribs
   const r=.494+v*(end-.494)
   const X=1.012*Math.sin(a)*r
   const Y=Math.cos(a)*r-.371
   const Z=1.041*(Math.sin(a)**2)*v+.609*v**3-.59*Math.sin(v*pi)+.219*ribs*v
   return [X,Y,Z]
 }
 grid(k,satin,132,11,(u,v)=>{
   const a=blend(0x94548c,0xff969d,smooth(0,.766,v))
   a.lerp(color(0xffedc3),smooth(.546,1,v)*.997).multiplyScalar(1-.311*Math.cos(u*11*tau))
   return [...point(u,v),a]
 })
 for(let i=0;i<=11;i++){
   const points=Array.from({length:11},(_,j)=>point(i/11,j/10))
   cord(k,i%2?gold:cream,points,.053,12)
   ball(k,f.glass,...points.at(-1),.108)
 }
 cord(k,cream,Array.from({length:89},(_,i)=>point(i/88,1)),.077,115)
 for(let i=0;i<11;i++){
   const [a,b,c]=point((i+.5)/11,.857)
   const starfish=star(k,i%2?gold:f.phosphor.peach,a,b,c+.047,.147,4)
   starfish.rotation.z=-1.424+2.845*i/10
 }
 const pearl=group(h,0,1.171,-.662)
 flower(pearl,0,-.474,0,.932,rose,f.glass,10)
 ball(pearl,f.phosphor.blue,0,.314,0,.548,.551,.548,18)
 for(let i=0;i<2;i++)ring(pearl,gold,0,.312,0,.713+i*.185,.036,false,26)
 for(let side of [-1,1]){
   const fan=group(h,side*2.871,-.344,.341,side*-.549)
   for(let i=0;i<5;i++){
     const level=1.119+.377*i
     cyl(fan,i%2?gold:rose,(i-2)*.297,level*.493,0,.121,level,.126,9)
     cyl(fan,f.glass,(i-2)*.297,level,0,.152,.128,.141,10)
     cyl(fan,bark,(i-2)*.297,level+.064,0,.099,.021,.101,10)
   }
   ball(fan,jade,0,.032,.03,1.452,.492,.728,9)
   flower(fan,0,.269,.556,.794,coral,f.glass,8)
 }
 for(let i=0;i<4;i++){
   const q=group(h,(i%2?1:-1)*(3.519+.342*Math.floor(i/2)),0, -.049-(i%2)*.075)
   q.rotation.z=-.277+(.563*(i%2))
   ball(q,jade,0,.716,0,.437,1.267,.406,8)
   ball(q,leaves[i],.181,.687,.298,.482,.997,.274,8)
   stone(q,0x617778,0,-.319,0,1.32,1.32,.862)
 }
 merge(h,{back:true})
 reflector(f,group(g,0,1.462,-.278),cream,3.83)
 occlude(f,g,5.911,3.878);focus(f,'shellhall',g,2.467,3.239)
 f.animated.push(t=>{satin.emissiveIntensity=.144+(.58+Math.sin(t*.596)*.119)*f.sky.material.uniforms.night.value})
}
// A living lantern tree. Long limbs fork before the outer, downturned fan
// and root into the slope. The footpath runs beside the large eastern root.
function heartwood(f,p,q){
 const x=44.198,z=26.52,y=tall(x,z),G=group(p,x,y,z),g=group(G)
 const hues=[0x1b7378,0x35998d,0x46b987,0x60c47a,0x99d479]
 pad(x,z,1.133)
 for(let j=0;j<10;j++){
   const a=j*tau/10+.169,c=Math.cos(a),s=Math.sin(a),reach=1.46+q()*1.348
   const tx=x+c*reach,tz=z+s*reach
   const path=[[.034,4.97,.181],[.114+c*.51,3.655,-.168+s*.473],[.49*c+Math.sin(a+.7)*.248,2.052,.621*s],[1.054*c,.877,.972*s],[1.47*c,.372,1.281*s],[reach*c,tall(tx,tz)-y-.307,reach*s]]
   for(let i=1;i<path.length;i++)rod(g,j%3?bark:bark2,path[i-1],path[i],.494-.054*i,.493-.055*(i+1),9)
   cord(g,j%5===0?f.phosphor.lime:0xbe785c,path.map(([a,b,d])=>[a+.251*c,b,d+.251*s]),.041)
   for(const r of [1.24,1.77,reach-.272])if(road(x+c*r,z+s*r)>1.471)pad(x+c*r,z+s*r,.42)
 }
 for(let i=0;i<10;i++){
   const a=i*2.4,h=4.43+.571*i+(i===0?2.856:i===3?1.624:i===5?.729:0),r=4.21-.258*i
   const branch=group(g,0,0,0,a)
   const start=[0,3.61,.237],mid=[.378,h-.869,r*.598],end=[0,h+.751,r]
   rod(branch,bark,start,mid,.623,.318,9);rod(branch,bark2,mid,end,.341,.177,9)
   rod(branch,0x835e71,mid,[1.302,h+.211,r+.268],.175,.07,7)
   for(let k=0;k<6;k++){
     const L=k*1.783
     const u=1.346*Math.cos(L),v=r+.776*Math.sin(L),b=h+.771+Math.sin(L)*.381
     const cc=hues[Math.min(4,Math.floor(i/3+.716*q()))]
     ball(branch,cc,u,b,v,1.741,1.044,1.665,10).rotation.z=Math.cos(L)*.32
     stone(branch,hues[Math.min(4,1+i%4)],u,b+.511,v,1.431,.816,1.336,1)
   }
   for(let k=0;k<13;k++){
     const angle=tau*k/13,px=2.366*Math.cos(angle),pz=r+1.709*Math.sin(angle)
     const b=h+.585+.318*q(),len=.945+q()*1.989
     if(k%3===0){
       const t=group(branch,px,b,pz)
       cyl(t,0xa4b86f,0,-.5*len,0,.026,len,.023,6)
       const shade=k%2?f.phosphor.lime:f.phosphor.peach
       ball(t,shade,0,-len,0,.162,.293,.171,8)
       cyl(t,gold,0,-len+.26,0,.068,.129,.176,6)
       ball(t,gold,0,-len-.263,0,.047,.131,.047,6)
     }else{
       const l=ball(branch,k%2?hues[i%4]:0x6eb874,px,b-len*.366,pz,.224,len*.452,.246,7)
       l.rotation.x=.118*Math.sin(angle)
       if(i%2)ball(branch,f.phosphor.blue,px,b-.796*len,pz,.081,.126,.076,7)
     }
   }
   if(i%3===0){
     flower(branch,0,h+2.03,r,.94,coral,f.phosphor.peach)
     flower(branch,1.16,h+1.735,r+1.057,.602,cream,f.phosphor.lime)
   }
 }
 const crown=group(g,0,11.698,.35,.012)
 moon(crown,gold,0,0,0,.968,.24)
 star(crown,f.glass,.569,.232,0,.431,4)
 const arch=group(g,0,3.444,1.175)
 ring(arch,gold,0,.669,.075,.86,.073,false,23)
 moon(arch,f.phosphor.peach,-.069,.737,.092,.536,-.37)
 for(let i=0;i<12;i++)ball(arch,f.phosphor.lime,Math.cos(tau*i/12)*1.092, .671+1.092*Math.sin(tau*i/12),.096,.068,.103,.076,7)
 for(let j=0;j<46;j++){
   const a=q()*tau,r=q()*1.407+.757,u=r*Math.sin(a),v=r*Math.cos(a)
   const b=tall(x+u,z+v)-y
   const size=q()*.217+.162
   cyl(g,cream,u,b+size*.477,v,size*.166,size*1.796,size*.313,7)
   ball(g,j%3===0?f.phosphor.peach:f.phosphor.blue,u,b+size*1.248,v,size,size*.566,size,9)
 }
 merge(g)
 reflector(f,group(G,0,4.031,1.502),0xffb396,4.994)
 focus(f,'canopy',G,3.706,6.763);occlude(f,G,11.16,3.292)
}
function watch(f,p){
 const [x,z]=beacon,y=tall(x,z),base=group(p,x,y,z,-2.169),g=group(base)
 pad(x,z,1.448)
 cyl(g,dull,0,-.27,0,1.392,1.724,1.687,11)
 cyl(g,cream,0,.554,0,1.563,.272,1.561,11)
 cyl(g,coral,0,2.346,0,.731,3.566,1.164,12)
 for(let i=0;i<3;i++)cyl(g,i===2?gold:cream,0,1.328+1.042*i,0,1.056-.13*i,.411,1.112-.13*i,12)
 for(let i=0;i<6;i++){
    const q=group(g,0,0,0,tau*i/6)
    box(q,jade,0,1.91,1.002,.374,.665,.095)
    box(q,f.glass,0,1.915,1.062,.227,.437,.05)
 }
 cyl(g,dull,0,3.995,0,1.442,.356,.832,14)
 cyl(g,gold,0,4.208,0,1.426,.088,1.429,14)
 for(let i=0;i<8;i++){
   const q=group(g,0,0,0,tau*i/8)
   cyl(q,jade,0,5.149,.935,.049,1.828,.078,8)
   ball(q,f.phosphor.peach,0,4.461,1.194,.094,.112,.097,8)
 }
 ring(g,coral,0,4.476,0,1.193,.039,true,25)
 const orb=group(base,0,5.137,0)
 ball(orb,f.phosphor.blue,0,0,0,.548,.621,.548,16)
 for(let i=0;i<4;i++){
   const a=group(orb,0,0,0,pi*i/2)
   ring(a,gold,0,0,.562,.469,.041,false,16)
   star(a,f.glass,0,0,.654,.347,4)
 }
 merge(orb)
 flower(g,0,5.914,0,1.542,coral,f.glass,11)
 cyl(g,jade,0,6.787,0,.057,1.816,.246,7)
 moon(g,gold,0,7.488,0,.56,.185)
 merge(g)
 reflector(f,group(base,0,5.149,0),0x86fff7,6.973)
 f.animated.push(t=>{orb.rotation.y=t*.659})
 focus(f,'tidepool',base,1.861,4.051);occlude(f,base,7.124,1.379)
}

function mangrove(g,x,y,z,h,i){
 const a=group(g,x,y,z,i*1.448)
 a.scale.setScalar(h)
 for(let j=0;j<3;j++){
   const b=group(a,0,0,0,tau*j/3)
   rod(b,bark,[.004,1.346,0],[.173,.702,.336],.147,.103,6)
   rod(b,bark2,[.173,.702,.336],[.427,-.637,.706],.105,.05,6)
   rod(b,0x675263,[0,1.019,.06],[-.138,1.977,.591],.149,.084,7)
   stone(b,rippleColors[(i+j)%4],0,2.061,.512,1.239,.893,.902,1)
   stone(b,leaves[(i+j)%6],0,2.51,.553,1.07,.642,.916,1)
   if(!(j%2))stone(b,leaves[(i+3)%6],.367,2.714,.711,.819,.572,.613)
 }
}
function reed(g,x,y,z,r,i){
 for(let j=0;j<3;j++){
   const a=group(g,x,y,z,j*2.409+i*1.44)
   stone(a,leaves[(j+i)%6],0,r*(.34+.063*j),.19*r,.195*r,(.687+.089*j)*r,.211*r).rotation.x=.366+.169*j
 }
}
function shorelife(f,site,q){
 const a=group(site.g),b=group(site.detail),h=group(site.detail),pond=group(site.detail)
 let count=0
 const reserved=(x,z)=>quay(x,z)||(Math.abs(x-48)<1.636&&z>31&&z<57)||
   (x>33.426&&x<40&&Math.abs(z-44)<1.758)||
   Math.hypot((x-44.17)*1.1,z-27.479)<4.02||
   Math.hypot(x-49.761,z-59.962)<4.318||
   Math.hypot(x-33.241,z-44.04)<4.046||
   Math.hypot(x-61.641,z-37.116)<3.279
 for(let i=0;i<2896;i++){
   const x=48+q()*52-26,z=44+q()*50-25
   const d=wildShore('marsh',x,z)
   if(span(x,z)||reserved(x,z))continue
   if(d<0){
     if(d< -3.881)continue
     // Even at low water the two ferries need their full turning radius.
     if(Math.hypot((x-48)/8.89,(z-44)/6.13)<1.348||Math.abs(z-44)<4.671&&x>54)continue
     if(q()<.35||d>-.413)continue
     const r=.21+q()*.653
     cyl(pond,leaves[i%4],x,.044,z,r,.074,r*.976,10)
     if(q()<.289)flower(pond,x,.079,z,.727*r,i%3?rose:0xe79cfc,f.phosphor.lime,6)
     else ball(pond,f.phosphor.blue,x+.184*r,.087,z,.061,.061,.059,6)
     continue
   }
   if(d<.264||road(x,z)<1.437)continue
   const y=tall(x,z)
   if(i<826&&d>.367&&count<111&&road(x,z)>1.885&&q()>.18){
     if(!keepOpen(x,z,1.038)||blocks.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+1.513))continue
     const scale=.682+q()*.74+.691*smooth(2.73,7.611,y)
     mangrove(a,x,y,z,scale,i)
     pad(x,z,.719*scale+.228);count++
   }else if(d<1.341||q()<.311){
     const s=.266+q()*.673
     reed(b,x,y,z,s,i)
     if(i%8===1){
       rod(b,jade,[x,y,z],[x+.014,y+s*.969,z+.127],.028)
       ball(b,i%3?f.phosphor.lime:f.phosphor.peach,x+.014,y+s*.946,z+.127,.087,.237,.089,7)
     }
   }else if(i%4===0){
     const r=.227+.514*q()
     stone(b,i%3?0x496c75:0x75a6a3,x,y-.187,z,r,.611*r,.859*r)
     if(q()>.38)flower(h,x,y+.284*r,z,.337*r+.197,i%2?0xe596da:rose,f.phosphor.peach,6)
   }else {
     const r=.214+q()*.621
     stone(b,i%2?leaves[i%4]:0x529c65,x,y-.148,z,r,.456*r,r*.941)
     if(q()<.4)for(let j=0;j<4;j++){
       ball(b,j%3?f.phosphor.blue:f.glass,x+.17*Math.cos(j*1.3),y+r*.178,z+.14*Math.sin(j*1.5),.079,.083,.093,6)
     }
   }
 }
 merge(a);merge(b,{cast:false});merge(pond,{cast:false});merge(h,{cast:false})
}
function lanternDrift(f,p,q){
 const pos=[],s=[]
 for(let i=0;i<634;i++){
   const a=tau*q(),r=q()*7.13
   const x=i<177?44.222+r*Math.cos(a):48+q()*41-20.5,z=i<177?26.52+r*Math.sin(a):44+q()*36-18
   pos.push(x,Math.max(.092,tall(x,z))+q()*(i<177?7.91:1.864)+.392,z)
   s.push(q()*13.7)
 }
 const geo=new T.BufferGeometry()
 const coords=new T.Float32BufferAttribute(pos,3)
 geo.setAttribute('position',coords)
 const bugs=new T.Points(geo,new T.PointsMaterial({color:color(0xccff85),map:spotTex(),size:.249,opacity:.867,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 p.add(bugs)
 f.animated.push(t=>{
   const night=f.sky.material.uniforms.night.value
   bugs.visible=night>.025
   if(!bugs.visible||!p.visible||!p.parent.visible)return
   bugs.material.opacity=.962*night
   for(let i=0;i<s.length;i++)coords.setXYZ(i,pos[3*i]+.658*Math.cos(t*.531+s[i]),pos[3*i+1]+.456*Math.sin(t*.898+s[i]*3),pos[3*i+2]+.831*Math.cos(t*.672+s[i]*1.412))
   coords.needsUpdate=true
 })
}
export function estuary(f){
 const q=dice(7736),site=f.country.marsh
 f.phosphor={}
 for(const [k,c] of Object.entries({lime:0xcfff62,peach:0xff877b,blue:0x5cfede})){
   f.phosphor[k]=new T.MeshLambertMaterial({color:color(c),emissive:color(c),emissiveIntensity:.233})
 }
 f.animated.push(t=>{
   const night=f.sky.material.uniforms.night.value
   for(const [j,m] of Object.values(f.phosphor).entries())m.emissiveIntensity=.163+(.996+Math.sin(t*1.232+j)*.176)*night
 })
 f.skiffs=lotusLine(f)
 heartwood(f,site.g,q)
 shell(f,site.g)
 watch(f,site.g)
 shorelife(f,site,q)
 lanternDrift(f,site.detail,q)
}
