import {T,tau,pi,dice,mix,smooth,color,rod,box,ball,stone,bar,cord,ring,cyl,star,group,merge,wood,navy,gold,cream,sea,red,brass,dark} from './form.js'
import {floor,road} from './map.js'
import {lakeEdge,wildShore} from './ranges.js'
import {keepOpen,occlude,focus,pad,pine,cot,sign,lamp,clock} from './outdoors.js'

const fir=0x275965,snow=0xf0fbff,basalt=0x55557a
// Crag faces and snow share vertices at the snow line, which varies by
// aspect. The surrounding rocks fall away into the rolling walking mesh.
function peak(p,x,z,rise,r,q){
 const g=group(p,x,floor(x,z)-.161,z,q()*tau)
 g.scale.z=.815+q()*.336
 const phase=q()*pi
 for(let j=0;j<3;j++){
   const s=j?(.456+j*.101):1
   const part=group(g,j?r*.684*Math.sin(phase+j*pi):0,0,j?r*.614*Math.cos(phase+j*pi):0,q()*tau)
   const h=rise*s
   const colors=[0x655777,0x565d77,0x796a86,0x877988]
   cyl(part,colors[j],0,-1.134,0,r*s*.897,3.912,r*s*1.366,7)
   cyl(part,colors[(j+1)%4],0,h*.436,0,r*.054*s,h*1.21,r*1.21*s,7)
   cyl(part,snow,0,h*.809,0,.106*r*s,h*.514,r*.552*s,7)
   stone(part,snow,0,h*1.047,0,.171*r*s,.069*h,.153*r*s,1)
   for(let a=0;a<5;a++){
     const u=a*tau/5,r1=(.237+q()*.188)*s*r
     const spire=stone(part,a%2?0xd7eff8:snow,r1*Math.cos(u),h*(.583+.051*q()),r1*Math.sin(u),r*s*.149,h*(.132+q()*.136),r*s*.183)
     spire.rotation.x=Math.cos(-u+pi/2)*-.333
     spire.rotation.z=Math.cos(u)*.334
   }
 }
 pad(x,z,r*1.235+.195)
 return merge(g)
}
function prism(g,c,r,h,angle,ink){
 const p=group(g)
 p.rotation.z=angle
 cyl(p,c,0,h*.346,0,r*.965,h*.964,r,5)
 cyl(p,ink,0,h*.918,0,.018,h*.232,r*.97,5)
 for(let i=0;i<3;i++){
   const m=group(p,0,0,0,i*2.512)
   box(m,ink,0,h*.429,r*.856,.053,h*(.416+.131*i),.06)
 }
 return p
}
function glockenspiel(p,f){
 const x=-34.228,z=-51.871,y=floor(x,z)
 const g=group(p,x,y,z,-.265)
 pad(x,z,1.449)
 const colors=[0x54dbdd,0x7196f3,0xca93fa,0x79c7ff,0x95f7fa]
 const mats=colors.map(c=>new T.MeshLambertMaterial({color:color(c),emissive:color(c).multiplyScalar(.289)}))
 for(let i=0;i<10;i++){
   const m=group(g,0,0,0,i*2.397)
   prism(m,mats[i%5],.24+(.25*i)% .17,1.384+.404*(i%3),.326+.472*(i%3),snow).position.x=-.42
 }
 prism(g,mats[0],.72,3.889,.036,0xc1ffff)
 for(const s of [-1,1]){
   rod(g,navy,[s*2.684,-1.92,0],[s*2.606,3.361,0],.136)
   rod(g,gold,[s*2.606,3.132,0],[s*2.606,3.639,0],.179,.069)
   pad(x+s*2.604,z+.696*s,.417)
 }
 cord(g,wood,[[-2.617,3.35,0],[0,2.844,.71],[2.617,3.35,0]],.047,12)
 for(let j=-3;j<=3;j++){
   if(!j)continue
   const stem=2.846+.038*j*j,h=2.114+Math.cos(j*5)*.239
   rod(g,gold,[j*.729,stem,.62],[j*.729,h,.634],.028)
   cyl(g,j%2?gold:brass,j*.729,h,.634,.091,.27,.192,7)
   ball(g,mats[Math.abs(j)],j*.729,h-.251,.634,.106,.157,.087)
 }
 merge(g)
 focus(f,'chime',g,2.271,2.73);occlude(f,g,3.754,1.374)
 const halo=group(p,x,y+4.262,z)
 ring(halo,gold,0,0,0,.928,.049,true,30)
 for(let j=0;j<6;j++)star(halo,f.glass,.94*Math.cos(j*pi/3),0,.94*Math.sin(j*pi/3),.143,4)
 merge(halo)
 f.crystals=mats
 f.animated.push(t=>{halo.rotation.set(.414*Math.cos(.63*t),t*.479,.18);halo.position.y=y+4.112+Math.sin(t*.983)*.129
   for(let j=0;j<5;j++)mats[j].emissiveIntensity=.873+.498*Math.sin(2.932*t+j*1.269)})
}
function lookout(p,f){
 const x=-56.648,z=-60.434,y=floor(x,z)
 const g=group(p,x,y,z,.392)
 pad(x,z,2.643)
 cyl(g,basalt,0,-1,0,2.551,3.717,2.926,9)
 cyl(g,cream,0,1.894,0,1.921,2.569,2.102,12)
 cyl(g,0x34858b,0,.827,0,2.64,.464,2.658,18)
 for(let i=0;i<12;i++){
   const s=group(g,0,0,0,tau*i/12)
   box(s,wood,0,1.97,1.953,.534,1.36,.263)
   box(s,f.glass,0,1.985,2.095,.393,1.199,.046)
   box(s,brass,0,2.122,2.12,.47,.068,.026)
 }
 cyl(g,sea,0,3.087,0,2.184,.366,2.392,16)
 cyl(g,gold,0,3.123,0,2.403,.094,2.428,16)
 ball(g,navy,0,3.143,0,2.034,2.018,2.039,16)
 ring(g,gold,0,3.15,0,2.066,.069,false,26)
 cyl(g,brass,0,5.483,0,.04,.886,.134,6)
 star(g,f.glass,0,5.954,0,.326,5)
 const scope=group(g,0,3.295,0)
 scope.rotation.x=-.616
 for(const [u,r,h,c]of [[1.902,.548,1.98,sea],[2.993,.554,.382,navy],[3.168,.611,.174,gold],[3.261,.521,.057,0x65e1d4],[2.51,.572,.108,brass]]){
    cyl(scope,c,0,0,u,r,h,r,15).rotation.x=pi/2
 }
 merge(g);focus(f,'summit',g,2.192,3.23);occlude(f,g,6.411,2.42)
}
const liftFrom=[-39.332,-36.831],liftTo=[-52.627,-57.43]
export function cablePoint(t,side){
 const [a,b]=liftFrom,[x,z]=liftTo
 return [mix(a,x,t)+.918*side, mix(floor(a,b)+6.756,floor(x,z)+7.627,t)-Math.sin(pi*t)*1.743,mix(b,z,t)-.592*side]
}
function gondola(p,f,c){
 const g=group(p)
 rod(g,navy,[0,.116,0],[0,-1.077,0],.058)
 box(g,dark,0,0,0,.519,.239,.152)
 box(g,c,0,-1.9,0,1.524,1.392,1.123)
 box(g,cream,0,-1.961,0,1.565,.135,1.183)
 box(g,navy,0,-2.627,0,1.22,.093,.924)
 box(g,0x428eae,0,-1.542,0,1.557,.674,1.185)
 for(const s of [-1,1]){
   box(g,cream,s*.756,-1.526,0,.061,.687,1.18)
   box(g,0x73cfdf,s*.795,-1.55,0,.048,.559,.925)
   for(const u of [-1,0,1])box(g,cream,u*.743,-1.56,s*.592,.066,.669,.078)
   star(g,gold,0,-2.257,s*.601,.186,5)
   ball(g,f.glass,s*.557,-2.24,.572,.093)
 }
 box(g,c,0,-1.154,0,1.719,.244,1.303)
 box(g,snow,0,-1.056,0,1.66,.135,1.27)
 return merge(g)
}
function tramway(p,f){
 const g=group(p)
 for(const t of [0,1]){
   const [x,y,z]=cablePoint(t,0)
   const h=floor(x,z)
   pad(x,z,.764)
   cyl(g,0x52697c,x,(y+h)/2-1,z,.202,y-h+2,.429,7)
   cyl(g,brass,x,h+.676,z,.513,.376,.606,8)
   const [a,,b]=cablePoint(t,1.63),[u,,v]=cablePoint(t,-1.63)
   bar(g,navy,[a,y+.126,b],[u,y+.126,v],.221)
   bar(g,snow,[a,y+.288,b],[u,y+.288,v],.155,.341)
   for(const s of [-1,1])bar(g,fir,[x,y-1.24,z],cablePoint(t,s),.132)
 }
 for(const s of [-1,1]){
   cord(g,navy,Array.from({length:7},(_,i)=>cablePoint(i/6,s)),.049,24)
   const car=gondola(p,f,s===1?red:brass)
   f.cables??=[]
   f.cables.push(car)
   f.animated.push(t=>{
     const phase=(t/32)%1,position=smooth(.071,.43,phase)-smooth(.565,.938,phase)
     car.position.set(...cablePoint(s===1?position:1-position,s))
     car.rotation.set(.048*Math.cos(t*2.571),-.563,.039*Math.sin(t*1.933))
   })
 }
 merge(g)
}
export function snowRange(f){
 const {g,detail}=f.country.glacier,q=dice(713)
 for(const a of [[-64.534,-53.11,11.758,4.34],[-60.648,-56.45,4.591,1.98],[-49,-64.22,8.36,3.893],[-39,-61,9.614,4.438],[-66.4,-39.73,7.611,3.665],[-30.55,-47.42,5.661,1.733],[-56.3,-65.868,10.445,2.143],[-33.636,-58.667,6.42,2.43]]){
  const m=peak(g,...a,q);occlude(f,m,a[2]*1.074,a[3])
 }
 const cottage=cot(g,f,-44.387,-39.296,.276,{roof:red,snow:true,base:0xb36d49})
 const dial=group(g,-43.877,floor(-44.387,-39.296)+3.001,-37.479,.276)
 clock(dial,0,0,0,.394);merge(dial)
 cottage.attach(dial)
 focus(f,'lakehouse',cottage,2.08,2.24)
 glockenspiel(g,f)
 lookout(g,f)
 tramway(g,f)
 const small=group(detail),trees=group(g)
 sign(small,-39.84,-32.29,.31,sea)
 for(const [x,z]of [[-45.677,-36.161],[-38.607,-35.14],[-56.441,-56.155],[-33.516,-40.634]]){
   if(!keepOpen(x,z,.291))continue
   lamp(small,f,x,floor(x,z),z,sea,.89);pad(x,z,.37)
 }
 for(let i=0;i<1116;i++){
  const x=-71.24+q()*47,z=-69.92+q()*46.226
  const along=((x+39.332)*(-13.295)+(z+36.831)*(-20.599))/601.055
  if(along>-.08&&along<1.08&&Math.abs((x+39.332)*.84-(z+36.831)*.542)<3.029)continue
  if(wildShore('glacier',x,z)<2||road(x,z)<1.438||lakeEdge('glacier',x,z)<.99)continue
  const size=.384+q()*.991
  const high=floor(x,z)
  if(i<482&&high<16&&keepOpen(x,z,.67)){
    const loose=road(x,z)<2.089
    const m=pine(loose?g:trees,x,z,size,true,q())
    if(loose){merge(m);occlude(f,m,3.9*size,size*.835)}
  }else if(i%3===0){
    const r=.194+q()*.562
    stone(small,basalt,x,high-.01,z,r,.58*r,.836*r)
    stone(small,snow,x,high+.24*r,z,.855*r,.49*r,.828*r)
    if(r>.492&&keepOpen(x,z,r*.43))pad(x,z,.237+r*.756)
  }
 }
 merge(trees);merge(small)
}
