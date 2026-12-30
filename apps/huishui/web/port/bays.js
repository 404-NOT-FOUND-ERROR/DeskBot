// Signs, stands and shopfronts all have a use: one arrives with the room,
// the others are carried to the new address and have a place in the cabinet.
import {box,ball,cyl,rod,bar,ring,star,moon,group,cord,wood,dark,navy,brass,gold,cream,sea,green,red,pi,tau} from './form.js'
const honey=0xed8d3d,chalk=0xfff1c9,iron=0x38555c
export function roundWindow(p,x,y,z,size,glow,hue,starlet=false){
 const g=group(p,x,y,z)
 g.scale.setScalar(size)
 ring(g,wood,0,0,-.026,1,.197)
 ring(g,hue,0,0,.056,1,.138)
 ball(g,glow,0,0,.046,.942,.942,.107,17)
 if(!starlet){
   for(let i=0;i<2;i++)box(g,cream,0,0,.172,i?1.805:.107,i?.107:1.81,.096)
 }else{
   ball(g,navy,0,0,.128,.855,.859,.089,16)
   moon(g,gold,-.06,0,.243,.649,-.531)
   star(g,chalk,.324,.144,.252,.19)
 }
}
export function counterBay(g,hue,loaf){
 const p=group(g,1.031,1.38,1.317)
 box(p,wood,0,0,-.034,1.141,1.199,.141)
 box(p,0x723832,0,.044,.039,1.02,1.069,.118)
 for(let j=0;j<2;j++){
   const h=j*.41-.435
   box(p,hue,0,h,.164,1.102,.128,.47)
   box(p,cream,0,h,.416,1.1,.039,.023)
   for(let i=-1;i<=1;i++){
     const x=.344*i
     if(!j||!i)loaf(p,x,h+.159,.248,.496)
     else{
       cyl(p,honey,x,h+.152,.261,.147,.171,.12)
       ball(p,chalk,x,h+.268,.264,.16,.096,.16)
       ball(p,red,x,h+.361,.257,.058)
     }
   }
 }
 for(const s of [-1,1])box(p,brass,s*.499,-.027,.134,.079,1.065,.161)
}
export function lilyBowl(p,x,y,z,k){
 const g=group(p,x,y,z);g.scale.setScalar(k)
 cyl(g,sea,0,.119,0,.311,.21,.156,19)
 ring(g,gold,0,.232,0,.311,.025,true)
 cyl(g,honey,0,.244,0,.278,.032)
 for(let i=0;i<5;i++)ball(g,i%2?0x90b743:chalk,.149*Math.cos(i*1.21),.273,.139*Math.sin(i*1.21),.06,.043,.036)
 rod(g,cream,[.113,.293,0],[.31,.636,-.08],.035)
}
function leaf(g,x,y,z,n,r){
 const p=group(g,x,y,z)
 p.rotation.z=r;p.scale.setScalar(n)
 ball(p,0x66b849,0,0,0,.134,.209,.066)
 rod(p,0xbee56d,[0,-.102,.05],[0,.122,.05],.01)
}
export function addVines(g,s,c,blossom){
 const x=1.497*s
 cord(g,green,[[x,2.322,1.44],[x-.095*s,1.697,1.566],[x+.21*s,1.333,1.461],[x+.184*s,.686,1.483]],.036)
 for(let j=0;j<8;j++){
   const a=1.69*Math.sin(j*.63),v=j%2?1:-1
   leaf(g,x+.136*v+s*(.1-.126*a),2.373-j*.227,1.563,.874,v*.872)
   if(j%3===1)blossom(g,x+s*(.121-.129*a),2.26-j*.22,1.641,c,.703)
 }
}
export function openingDetail(g,r,palette,flower,sprout,pinion){
 const [a,b,c,d]=palette
 const frog=r.style==='frog'
 if(frog){
   // A wooden ramen curtain and little bowls mark the dining window.
   for(const s of [-1,1]){
     box(g,wood,s*1.044,.891,1.405,1.033,.113,.431)
     lilyBowl(g,s*1.08,.936,1.5,.819)
     ball(g,0x5ba948,s*1.117,1.976,1.268,.611,.061,.424)
     for(let i=-1;i<=1;i++)box(g,0x1c8673,s*1.088+.309*i,1.831,1.62,.29,.293,.069)
     ball(g,cream,s*1.076,1.839,1.671,.059)
   }
   return
 }
 if(r.field==='sky'){
   for(const s of [-1,1]){
      for(let i=0;i<3;i++){
         const x=(.768+i*.352)*s,y=2.201-(i%2?.312:.125)
         cyl(g,brass,x,(2.402+y)*.5,1.632,.018,2.401-y)
         star(g,i%2?cream:gold,x,y,1.651,i%2?.158:.104,4)
      }
   }
   for(const s of [-1,1])for(let i=0;i<3;i++)ball(g,gold,s*(.785+i*.31),.53,1.342,.046)
 }else if(r.field==='maker'){
   for(const [x,y,r] of [[1.061,1.443,.328],[1.369,1.062,.157],[.753,1.889,.202]]){
     const h=group(g,x,y,1.481)
     pinion(h,0,0,0,r,brass)
   }
   for(let i=0;i<3;i++){
     const x=1.853+i*.164,h=1.47-i*.393
     cyl(g,i%2?brass:iron,x,h*.5,-.767,.099,h)
     cyl(g,i%2?iron:brass,x,h,-.767,.133,.114)
   }
   box(g,dark,1.074,.769,1.394,1.079,.159,.437)
   box(g,honey,1.074,.78,1.622,.582,.086,.053)
 }else if(r.field==='botany'){
   for(const s of [-1,1]){
     addVines(g,s,d,flower)
     sprout(g,s*1.259,.088,1.514,d,.674)
     sprout(g,s*1.74,.088,1.305,gold,.976)
   }
 }else if(r.field==='baker'){
    const stand=group(g,-1.627,.068,1.475,-.214)
    stand.rotation.x=-.146
    box(stand,wood,0,.524,0,.637,.837,.124)
    box(stand,0x245357,0,.511,.072,.527,.727,.102)
    for(let j=0;j<3;j++)box(stand,cream,0,.236+.102*j,.133,.351-j*.065,.029,.023)
    star(stand,gold,0,.689,.143,.14)
    for(const s of [-1,1])cyl(stand,wood,s*.256,.167,0,.031,.493)
 }
}
