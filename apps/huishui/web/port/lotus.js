import {pi,tau,smooth,group,lathe,cyl,box,ball,ring,rod,cord,moon,stone,merge,cream,wood,brass,gold,navy,sea,red} from './form.js'
import {moorings,serviceAt,boats} from './lagoon.js'
import {traveller} from './carriage.js'
import {focus} from './outdoors.js'

const jade=0x1a8077,dark=0x274965,leaf=0x6cbe7a,pink=0xff8584,ivory=0xffe4b2
export function flower(p,x,y,z,r,ink=pink,lit=gold,n=8){
 const g=group(p,x,y,z)
 for(let i=0;i<n;i++){
   const a=group(g,0,0,0,tau*i/n)
   ball(a,i%2?ink:ivory,0,.172, .534,.332,.164,.561,7).rotation.x=-.418
   if(n>6)ball(a,ink,.122,.371,.305,.238,.171,.493,7).rotation.x=-.998
 }
 ball(g,lit,0,.481,0,.297,.232,.297,8)
 g.scale.setScalar(r)
 return g
}
function dock(p,f,d,i){
 const {x,z,dx,dz,len}=d
 const g=group(p,x,.964,z,Math.atan2(dx,dz))
 const k=Math.ceil(len/.311)
 for(let j=0;j<k;j++){
   box(g,j%3===2?0xcc865a:0xe09e63,0,-.117,len*(j+.5)/k,2.362,.23,len/k-.009)
   for(let a of [-1,1])cyl(g,brass,.937*a,.007,len*(j+.5)/k,.031,.024,.031,6)
 }
 for(const a of [-1,1]){
   box(g,navy,a*.862,-.251,len/2,.19,.176,len+.039)
   for(let j=0;j<3;j++){
     const b=j*(len-.354)/2+.14
     cyl(g,wood,a*1.06,-.539,b,.093,2.383,.15,8)
     cyl(g,jade,a*1.06,.605,b,.136,.171,.123,8)
     cyl(g,gold,a*1.06,.646,b,.14,.051,.134,8)
     if(j!==2)cord(g,0x805337,[[a*1.06,.542,b],[a*1.06,.347,b+(len-.354)/4],[a*1.06,.542,b+(len-.354)/2]],.039,6)
     if(j===2){
       ball(g,f.glass,a*1.06,.819,b,.132,.191,.132,8)
       flower(g,a*1.06,.664,b,.273,jade,gold,6)
     }
   }
 }
 const sign=group(g,-1.086,0,.355)
 cyl(sign,jade,0,1.009,0,.088,2.091,.121,9)
 ring(sign,gold,0,2.227,0,.447,.059,false,18)
 moon(sign,f.glass,0,2.226,0,.319)
 flower(sign,0,1.361,0,.46,[pink,leaf,cream][i],f.glass)
 if(!i)focus(f,'lotus',g,1.656,1.67)
 merge(g)
 return g
}

function ferry(p,f,index){
 const body=group(p),g=group(body),tone=index?0x7ddeda:0xff7068,edge=index?navy:0x973f54
 const hull=[[0,-.227],[.478,-.212],[.83,.125],[.971,.497],[.847,.583],[.345,.583],[0,.58]]
 lathe(g,jade,0,0,0,hull,26).scale.z=1.726
 for(let j=0;j<2;j++)ring(g,j?gold:leaf,0,.421-.223*j,0,.947-.083*j,.042,true,32).scale.z=1.725
 cyl(g,ivory,0,.573,0,.867,.079,.861,24).scale.z=1.67
 for(let j=0;j<9;j++){
   const z=(j-4)*.249
   box(g,j%2?0xe79460:0xd28458,0,.615,z,1.58*Math.sqrt(1-z*z*.446),.034,.234)
 }
 for(let a of [-1,1]){
   rod(g,jade,[a*.619,.597,-.841],[a*.565,2.181,-.714],.066,.049)
   rod(g,edge,[a*.758,.609,.512],[a*.645,2.058,.538],.066,.049)
   for(let j=-1;j<2;j++){
     const z=j*.906
     if(j===0&&a===1)continue
     const x=a*(j===0?.873:.701)
     ball(g,leaf,x,.597,z,.098,.178,.437,8).rotation.y=j*a*-.436
     ball(g,f.glass,x,.848,z,.081,.086,.081,7)
   }
 }
 const head=group(g,0,2.053,-.112)
 for(let i=0;i<12;i++){
   const h=group(head,0,0,0,tau*i/12)
   ball(h,i%2?tone:ivory,0,.053,.521,.378,.123,.713,9).rotation.x=.192
   ball(h,edge,0,-.043,.978,.118,.038,.224,8).rotation.x=.254
   if(!(i%2))ball(h,f.glass,0,-.176,1.081,.064,.092,.064,7)
 }
 head.scale.z=1.153
 flower(head,0,.171,0,.569,tone,f.glass)
 for(let j=0;j<2;j++){
   const a=(j?1:-1)*1.512
   ball(g,jade,0,.591,a,.299,.145,.388,9)
   flower(g,0,.696,a,.367,j?tone:ivory,f.glass,7)
 }
 const skipper=traveller(g,index?navy:jade,0)
 skipper.g.position.set(-.147,.595,-.817)
 skipper.g.scale.setScalar(.826)
 skipper.g.rotation.y=-.331
 merge(g)
 const board=group(body,1.033,.612,.042)
 box(board,0xe7ab6d,0,0,0,.742,.063,.823)
 for(let a of [-1,1])box(board,dark,0,.017,a*.386,.78,.038,.046)
 merge(board)
 const guests=[0,1].map(j=>traveller(body,[red,sea,brass,navy][2*index+j],(j+index)%2))
 const sweep=group(p)
 for(let a of [-1,1]){
   for(let j=0;j<12;j++)stone(sweep,f.foam,(.813+.038*j)*a,.012,-.314-.186*j,.086,.021,.149)
 }
 merge(sweep,{cast:false,receive:false})
 return {body,guests,sweep,board,index,name:boats[index]}
}
export function lotusLine(f){
 const {g}=f.country.marsh
 moorings.forEach((d,i)=>dock(g,f,d,i))
 const craft=[0,1].map(i=>ferry(g,f,i))
 function update(t){
  for(const c of craft){
   const {index,body,guests,sweep,board}=c
   const tr=c.leg=serviceAt(t,index)
   const {x,z,yaw,wait,speed}=tr
   const bob=.031*Math.sin(t*2.166+index)
   body.position.set(x,.121+bob,z)
   body.rotation.set(.017*Math.cos(t*1.44),yaw,.025*Math.sin(t*1.167),'YXZ')
   sweep.position.set(x,.018+.006*Math.sin(t*4),z);sweep.rotation.y=yaw
   sweep.scale.z=.168+.943*speed
   sweep.visible=speed>.083
   // The plank folds out only after the hull has come to rest.
   const down=smooth(5.4,4.825,wait)*smooth(0,.566,wait)
   board.scale.x=Math.max(.0001,down)
   board.position.x=.75+.323*down
   board.rotation.z=.32*down
   board.visible=down>.01
   const out=smooth(4.795,2.701,wait),into=smooth(2.697,.597,wait)
   for(let i=0;i<2;i++){
     const a=guests[(i+tr.stop)%2],d=i?1-into:out
     a.g.visible=!!wait?d<.997:i===1
     if(!a.g.visible)continue
     a.g.scale.setScalar(.899*(1-smooth(.864,1,d)))
     a.g.position.set(-.056+3.659*d,.632+.211*smooth(.219,.407,d),.109-.497*smooth(.393,.622,d))
     a.g.rotation.y=(i?-pi/2:pi/2)*smooth(0,.139,d)
     a.walk(3.7*d,d>.001)
   }
  }
 }
 update(0)
 f.animated.push(update)
 return craft
}
