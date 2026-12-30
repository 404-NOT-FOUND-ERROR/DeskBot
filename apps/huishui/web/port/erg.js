// The remains of an aqueduct mark high water in the dry season. In the
// round opening the two brass hands follow the same sun as the rest of town.
import {T,double,mesh,tau,pi,dice,group,rod,box,stone,ball,cyl,flat,ring,star,moon,merge,wood,sea,gold,cream,brass,red,navy} from './form.js'
import {floor,road} from './map.js'
import {lakeEdge} from './ranges.js'
import {wildShore} from './ranges.js'
import {pad,keepOpen,occlude,bunting,focus,sign,lamp} from './outdoors.js'
const iron=0x954538,cap=0xffbe6c,rock=0xd56839,redrock=0xb84c34,ochre=0xed8743

const rockMat=double
function mesa(p,x,z,r,h,q){
 const g=group(p,x,floor(x,z)-.087,z,q()*tau)
 g.scale.z=.745+q()*.348
 // Several strata share the same eroded footprint. A windward ledge
 // projects over a thinner layer and a stone scree, with no stacked gaps.
 const seg=11,bearing=q()*pi,tilt=.046+.13*q(),finger=q()*.394
 const radii=Array.from({length:seg},()=>.695+q()*.46)
 const schedule=[[-.44,1.356],[.047,1.196],[.168,1.083],[.256,.926],[.354,.818],[.386,.849],
    [.523,.736],[.586,.706],[.626,.618],[.641,.71],[.778,.729],[.796,.881],[.923,.857],[.964,.844],[1,.523]]
 const inks=[iron,redrock,rock,0xe58a4b,0xd77545,0xffb86d,0xe59458,0xc46b43,0xbc5941,0xae4a38,0xc45335,rock,0xe78c48,cap]
 const vert=([y,b],i)=>{
    const a=tau*i/seg
    const D=radii[i%seg]*b*r*(1-finger*y)
    return [Math.cos(a)*D+Math.cos(bearing)*r*y*.263,
       h*y+Math.sin(a+bearing)*r*tilt+r*.031*Math.sin(a*2.09+y*5),
       Math.sin(a)*D+Math.sin(bearing)*r*y*.263]
 }
 const v=[],ink=[],qcol=new T.Color()
 const tri=(a,b,c,col)=>{v.push(...a,...b,...c);qcol.set(col).convertSRGBToLinear();for(let j=0;j<3;j++)ink.push(qcol.r,qcol.g,qcol.b)}
 for(let i=0;i<seg;i++){
   for(let j=1;j<schedule.length;j++){
    const a=vert(schedule[j-1],i),b=vert(schedule[j],i),c=vert(schedule[j-1],i+1),d=vert(schedule[j],i+1)
    tri(a,b,c,inks[j-1]);tri(b,d,c,inks[j-1])
   }
   tri(vert(schedule.at(-1),i),[r*.17*Math.cos(bearing),h*1.018,r*.17*Math.sin(bearing)],vert(schedule.at(-1),i+1),cap)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(ink,3))
 geo.computeVertexNormals()
 mesh(g,geo,rockMat)
 pad(x,z,r+.308)
 if(r>1.01)for(let j=0;j<8;j++){
   const angle=pi*.25*j,u=.886*r*Math.sin(angle),v=.975*r*Math.cos(angle)
   stone(g,[redrock,ochre,rock][j%3],u,-.12,v,r*.469,h*(.11+q()*.224),r*.45,1)
 }
 return g
}
function palm(p,x,z,h,q){
 const g=group(p,x,floor(x,z),z,tau*q())
 pad(x,z,.539)
 const bend=.268+q()*.716
 let a=[0,-.483,0]
 for(let i=1;i<=7;i++){
   const u=i/7,b=[bend*u*u,h*u,0]
   rod(g,i%2?0x9c5034:0xb9693c,a,b,.187-.061*u,.16-.038*u,7)
   a=b
 }
 for(let j=0;j<11;j++){
  const z=group(g,bend,h-.068,0,j*2.397)
  const leaf=flat(z,[0x218159,0x59ad43,0x39864f,0x88b338][j%4],
    [[0,0],[.551,.331],[1.191,.278],[1.623,-.055],[1.857,-.578],[1.269,-.129],[1.092,-.223],[.941,.091],[.6,.104]],.048,.016)
  leaf.rotation.x=.19+.376*q()
  leaf.rotation.z= -.443+j*.08
  leaf.scale.set(.752+q()*.308,.886,1)
  if(j%3===2)ball(z,0xd88930,.214,-.094,0,.147,.217,.155,7)
 }
}
function prickly(p,x,z,h,q){
 pad(x,z,.292+h*.108)
 const g=group(p,x,floor(x,z),z,q()*pi),c=q()>.5?0x248966:0x539655
 g.scale.setScalar(h)
 cyl(g,c,0,.339,0,.147,1.107,.141,7);ball(g,c,0,.893,0,.15,.182,.145,7)
 for(const a of [-1,1]){
   const b=.425+a*.083
   rod(g,c,[a*.096,b,0],[a*.322,b+.082,0],.102,.101,6)
   rod(g,c,[a*.322,b+.073,0],[a*.322,b+.363,0],.104,.087,6)
   ball(g,c,a*.322,b+.366,0,.09,.135,.092,6)
 }
 for(let j=0;j<5;j++)ball(g,0xff6372,.054*Math.cos(tau*j/5),1.075,.054*Math.sin(tau*j/5),.051,.112,.048,6)
}
function tent(p,x,z,s,c,a){
 const y=floor(x,z),g=group(p,x,y,z,a)
 pad(x,z,1.523*s+.22)
 g.scale.setScalar(s)
 cyl(g,redrock,0,-.645,0,1.748,1.39,1.947,12)
 cyl(g,0xf1ad69,0,.15,0,1.73,.207,1.755,12)
 cyl(g,cream,0,.956,0,1.509,1.743,1.594,12)
 for(let i=0;i<12;i++){
   const q=group(g,0,0,0,i*tau/12)
   const stripe=i%2?cream:c
   if(i>0&&i%2===0)box(q,c,0,1.1,1.528,.678,1.48,.041)
   const m=flat(q,stripe,[[0,2.099],[-.482,0],[.482,0]],.046,.012)
   m.rotation.x=-.99;m.position.set(0,1.71,1.787)
   box(q,stripe,0,1.644,1.785,.945,.187,.128)
   const fringe=flat(q,stripe,[[-.447,0],[.447,0],[0,-.361]],.049,.012)
  fringe.position.set(0,1.657,1.753)
   if(i%2)rod(q,wood,[.304,-.281,1.731],[.304,1.749,1.66],.046)
 }
 cyl(g,brass,0,2.987,0,.108,.735,.153,7)
 box(g,c,.434,3.186,0,.917,.338,.035)
 ball(g,gold,0,3.441,0,.137)
 box(g,navy,0,.876,1.577,.948,1.363,.088)
 for(let side of [-1,1])box(g,c,side*.397,.948,1.65,.326,1.392,.073).rotation.z=side*.202
 box(g,c,0,.236,1.846,.896,.067,.6)
}
function sundial(p,f){
 const x=36,z=-47.93,h=floor(x,z),root=group(p,x,h,z)
 for(const s of [-1,1]){
   const g=group(root,s*2.332,0,0)
   pad(x+s*2.332,z,1.012)
   cyl(g,iron,0,0,0,.916,2.144,1.287,6)
   cyl(g,cap,0,.995,0,.948,.241,.983,6)
   cyl(g,rock,0,2.749,0,.584,3.467,.829,6)
   for(const y of [1.347,3.881,4.822])cyl(g,sea,0,y,0,.858-y*.039,.216,.897-y*.039,6)
   for(const y of [1.522,3.701,4.625])cyl(g,gold,0,y,0,.866-y*.038,.078,.892-y*.038,6)
   cyl(g,cap,0,4.477,0,.862,.409,.632,6)
   cyl(g,brass,0,5.339,0,.123,.937,.672,6)
   ball(g,f.glass,0,5.963,0,.187,.251,.196)
   box(g,sea,0,2.612,.71,.424,.422,.105,0).rotation.z=pi/4
   ring(g,brass,0,2.61,.76,.394,.052)
 }
 ring(root,iron,0,4.346,0,2.404,.433,false,24)
 ring(root,gold,0,4.346,.307,2.359,.156,false,32)
 ring(root,sea,0,4.346,.435,2.24,.119,false,35)
 for(let i=0;i<24;i++){
   const g=group(root,0,4.346,.119);g.rotation.z=tau*i/24
   if(i<8||i>16)cyl(g,i%3===0?gold:cap,0,2.952,0,.025,i%3===0?1.345:.733,.26,4).rotation.y=pi*.25
   box(g,i%3===0?f.glass:gold,0,2.246,.421,.087,i%3===0?.43:.265,.097)
 }
 merge(root);focus(f,'sundial',root,2.665,4.27)
 const hand=group(p,x,h+4.346,z+.271)
 ring(hand,gold,0,0,0,1.564,.051,false,24)
 moon(hand,0xffdf84,0,0,0,.777,.483)
 star(hand,f.glass,.249,.183,.077,.246,5)
 for(let i=0;i<4;i++)star(hand,i===0?cream:brass,1.563*Math.cos(i*pi/2),1.563*Math.sin(i*pi/2),0,i===0?.291:.176,4)
 merge(hand)
 f.animated.push((t)=>{hand.rotation.z=-.066*t})
}
function canyon(g,f,q){
 const p=group(g,59.09,floor(59.09,-55.686),-55.686,.679)
 for(let s of [-1,1]){
   const x=s*3.347
   pad(59.09+x*Math.cos(.679),-55.686-x*Math.sin(.679),1.801)
   cyl(p,iron,x,.356,0,1.323,4.894,2.143,8)
   cyl(p,ochre,x,2.781,0,1.243,.356,1.417,8)
   cyl(p,rock,x,3.413,0,1.385,1.316,1.234,8)
   cyl(p,cap,x,4.14,0,1.592,.23,1.521,8)
 }
 for(let i=0;i<=10;i++){
   const a=i*pi/10
   const x=3.271*Math.cos(a),h=4.12+2.31*Math.sin(a)
   stone(p,i%3?rock:ochre,x,h,0,1.301,.95+q()*.524,1.218,1).rotation.z=.232*Math.cos(a)
   stone(p,i%4?cap:ochre,x,h+.872,0,1.155,.481,1.276)
 }
 bunting(p,[-3.504,4.123,1.25],[3.448,4.226,1.194],.789,15,[sea,cream,red,gold])
 merge(p);focus(f,'arch',p,2.652,5.393)
}
export function sandSea(f){
 const {g,detail}=f.country.dune,q=dice(442198)
 const stones=group(g),small=group(detail),forest=group(g)
 const rocks=[
   [34,-55,2.699,8.11],[30.45,-50,1.735,5.326],[31.51,-60.46,2.114,10.21],
   [46.345,-63.47,2.433,7.095],[41.53,-58.84,1.407,3.895],
   [66.269,-53.473,1.989,7.572],[67.352,-44.128,1.124,6.311],
   [66.346,-41.185,1.701,4.922],[65.304,-32.724,1.749,3.953],[32.01,-33.759,1.647,4.676],
   [44.315,-31.478,1.575,4.153],[52.68,-57.163,1.164,4.177]
 ]
 for(const [x,z,r,h]of rocks){
   const l=mesa(g,x,z,r,h,q);merge(l);occlude(f,l,h,1.09*r)
 }
 for(let i=0;i<33;i++){
   const x=24+q()*48,z=-68+q()*44,r=.34+q()*.843
   if(!keepOpen(x,z,r)||wildShore('dune',x,z)<2.32||lakeEdge('dune',x,z)<1.515)continue
   mesa(stones,x,z,r,r*(1.271+q()*2.48),q)
 }
 merge(stones)
 sundial(g,f);canyon(g,f,q)
 const camp=group(g)
 tent(camp,56.735,-38.183,1.178,sea,-.13)
 tent(camp,60.125,-36.727,.763,red,-.62)
 tent(camp,53.441,-33.69,.792,0xc44242,1.089)
 sign(camp,48.203,-38.253,.38,sea)
 lamp(camp,f,58.936,floor(58.936,-32.686),-32.686,red)
 pad(58.936,-32.686,.371)
 for(let i=0;i<5;i++){
   const x=53.764+q()*.656,z=-39.179+q()*.392,h=floor(x,z)
   cyl(camp,rock,x,h+.313,z,.144,.742,.381,9)
   ring(camp,gold,x,h+.59,z,.213,.047,true,11)
   pad(x,z,.626)
 }
 merge(camp)
 const palms=[[47.43,-49.47,3.351],[45.154,-47.114,4.072],[44.05,-46.98,2.481],[55.264,-40.637,3.725],[57.773,-41.715,2.477],[58.93,-47.714,3.731],[52.682,-50.87,2.543],[53.574,-50.43,3.511],[50.033,-42.915,2.581],[47.542,-44.011,1.756]]
 for(const [x,z,h] of palms)if(lakeEdge('dune',x,z)>.11){
   const model=group(g);palm(model,x,z,h,q);merge(model);occlude(f,model,h+.894,.82,x,z)
 }
 for(let i=0;i<944;i++){
   const x=23.774+q()*50,z=-69.872+q()*46
   const d=wildShore('dune',x,z),h=floor(x,z),l=lakeEdge('dune',x,z)
   if(d<1.772||l<.092||road(x,z)<1.122)continue
   const r=.037+q()*.264
   if(q()<.127&&keepOpen(x,z,.253))prickly(forest,x,z,.496+q()*1.12,q)
   else if(l<1.742){
    for(let j=-2;j<=2;j++)cyl(small,j%2?0x7fa854:0x49a86b,x+.077*j,h+.137,z,.016,.74,.118,5).rotation.z=-.293*j
   }else stone(small,[0xe08141,cap,ochre,0xffce77][i%4],x,h-.016,z,r,r*.795,r*1.19)
 }
 merge(forest);merge(small,{cast:false})
}
