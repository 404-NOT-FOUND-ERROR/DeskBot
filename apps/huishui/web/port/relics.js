// Hand-built clay keepsakes. A shared token can be carried by a courier,
// placed on a folding stage, or hung in the room that it helped inspire.
import {pi,group,ball,rod,ring,box,cyl,lathe,flat,moon,star,cord,merge,cream,sea,brass,gold,navy,red,wood,dark} from './form.js'
import {exhibitNames,tidecraft} from './tidecraft.js'
import {movement} from './enamel.js'
import {postWind} from './postwind.js'
import {postLine} from './postline.js'
export {wax,envelope} from './postbag.js'
import {pantry} from './pantry.js'
import {florist} from './florist.js'
import {skybench} from './skybench.js'
import {woodshop} from './woodshop.js'
import {papercraft} from './papercraft.js'
import {gather} from './gathered.js'
import {objects} from './omens.js'
const cyan=0x90eddf,pink=0xfb839c,leaf=0x75bf53,ice=0xc6faff,blue=0x458cde
const tones={baker:0xf97851,maker:0xe1a22c,botany:0x42b898,sky:0x6972ce}
function face(p,x,y,z,r){
 for(const d of [-1,1]){
   ball(p,navy,x+d*r*.57,y,z,r*.127,r*.168,r*.073)
   ball(p,cream,x+d*r*.57-r*.044,y+r*.049,z+r*.065,r*.043)
   ball(p,0xfa947f,x+d*r*.792,y-r*.158,z-r*.022,r*.124,r*.065,r*.043)
 }
 cord(p,dark,[[x-r*.138,y-r*.1,z+.016],[x,y-r*.18,z+.016],[x+r*.138,y-r*.1,z+.016]],r*.029)
}
const craft={maker:woodshop,baker:pantry,botany:florist,sky:skybench}
export function relic(p,k,done=false,scale=1){
 const v=objects[k],g=group(p),c=tones[v.field]
 g.scale.setScalar(scale)
 const n=group(g,0,done?.19:0)
 if(Object.hasOwn(exhibitNames,k)){
    const q=group(n,0,done?-.592:-.573,0)
    q.scale.setScalar(.901)
    const palette={swell:[0x327695,0xd34949],stillSea:[0x399785,0xdb7c5a],sunBraid:[0x465681,0xcf6144]}[k]
    const tick=tidecraft(q,k,{ink:palette[0],trim:palette[1],glass:gold,variant:done?0:1})
    g.userData.sample=tick
    tick(0)
 } else if(done){
    const drive=movement()
    n.position.y=-.394
    craft[v.field](k,n,drive.axis)
    drive.apply(g)
 } else if(!papercraft(n,k)&&!gather(n,k))switch(v.shape){
 case 'snow':
   for(let i=0;i<6;i++){
    const h=group(n);h.rotation.z=i*pi/3
    rod(h,ice,[0,.04,0],[0,.631,0],.065,.041)
    for(const side of [-1,1])rod(h,ice,[0,.303,0],[side*.162,.448,0],.037)
    ball(h,cyan,0,.626,0,.062)
   }
   ball(n,0x65bbea,0,0,.04,.307,.302,.166,20);star(n,cream,0,0,.217,.18)
   break
 case 'wind':
    ring(n,cyan,0,0,0,.43,.079,false,32)
    for(let i=0;i<10;i++){
      const h=group(n);h.rotation.z=i*pi/5
      box(h,brass,0,.516,0,.137,.152,.19)
    }
    ball(n,sea,0,0,.011,.39,.39,.16,22)
    {const drive=movement()
     const ptr=drive.axis(n,'Needle',0,0,.207,(g,a)=>{g.rotation.z=-.42+.244*Math.sin(4*a)+.083*Math.sin(11*a)})
      flat(ptr,red,[[-.079,0],[0,.34],[.08,0]],.02)
      flat(ptr,cream,[[-.079,0],[0,-.34],[.08,0]],.02)
      ball(ptr,gold,0,0,.062,.08)
     drive.apply(g,5.4)}
    break
 case 'book':
    for(let s of [-1,1]){
      const h=group(n)
      h.rotation.y=-s*.32
      box(h,c,.31*s,0,-.024,.611,.83,.145)
      box(h,cream,.29*s,0,.036,.557,.72,.13)
      for(let j=0;j<4;j++)if(s>0||j>1)box(h,brass,.283*s,.2-j*.139,.106,j===3?.271:.39,.026,.024)
      if(s<0)moon(h,c,-.266,.145,.121,.152)
    }
    rod(n,gold,[0,-.502,.13],[0,.35,.13],.025)
    ball(n,red,0,-.5,.128,.074);break
 case 'boat':
   ball(n,c,0,-.26,0,.621,.221,.273,16)
   rod(n,navy,[0,-.21,0],[0,.66,0],.039)
   flat(n,cream,[[.059,.509],[.059,-.065],[.52,-.065]],.049)
   flat(n,cyan,[[-.073,-.04],[-.067,.416],[-.431,-.04]],.04)
   flat(n,red,[[0,.67],[0,.553],[-.322,.61]],.029)
   for(let i=-1;i<=1;i++)ball(n,cream,i*.216,-.23,.263,.056)
   break
 case 'bell':
   lathe(n,gold,0,-.354,0,[[0,.71],[.224,.658],[.331,.546],[.365,.263],[.46,.079],[.471,.012],[0,0]])
   ring(n,c,0,.41,0,.128,.039);ball(n,red,0,-.372,0,.126)
   ring(n,brass,0,-.288,0,.463,.036,true)
   star(n,cream,0,.005,.37,.154)
   break
 case 'sun':
   for(let i=0;i<10;i++){
     const h=group(n);h.rotation.z=i*pi/5
     ball(h,i%2?gold:brass,0,.481,0,.097,.16,.076)
   }
   ball(n,0xffbd39,0,0,0,.43,.427,.239,22);face(n,0,0,.217,.363);break
 case 'moon':
   moon(n,gold,0,0,0,.504,-.364)
   star(n,cream,.227,.039,.041,.17)
   star(n,pink,.37,.32,.05,.106);break
 case 'star':
   star(n,gold,0,.021,-.058,.61);star(n,0xffb235,0,.016,.073,.467)
   ring(n,ice,0,.008,-.03,.633,.017,false,32)
   ball(n,cyan,.32,.558,-.03,.072)
   face(n,0,.032,.149,.271);break
 case 'drop':
   lathe(n,blue,0,-.5,0,[[0,0],[.221,.046],[.341,.175],[.381,.351],[.313,.575],[.178,.767],[0,1.074]],24)
   ball(n,cyan,-.187,.061,.279,.057,.123,.037).rotation.z=-.293
   ring(n,cyan,0,-.44,0,.386,.029,true)
   break
 case 'cloud':
   for(let i=-1;i<=1;i++)ball(n,i===1?ice:cream,i*.32,i===0?.126:0,0,.32,i===0?.376:.279,.28)
   face(n,0,0,.296,.37)
   for(let i=-1;i<=1;i++)ball(n,blue,i*.302,-.42+(i%2)*.084,0,.057,.104,.05)
   break
 case 'flower':
   for(let i=0;i<8;i++){const h=group(n);h.rotation.z=i*pi/4;ball(h,i%2?pink:0xffac75,0,.388,0,.16,.241,.118)}
   ball(n,gold,0,0,.08,.352,.352,.146,18);face(n,0,.023,.208,.287);break
 case 'leaf':
    ball(n,leaf,0,.05,-.025,.388,.621,.116,20).rotation.z=-.683
    rod(n,cream,[-.43,-.53,.094],[.29,.426,.094],.037,.012)
    ball(n,cyan,.219,-.021,.127,.102)
    break
 default:
   ball(n,0xffac4c,0,0,0,.594,.43,.445,24)
   for(let s=-1;s<2;s++)ball(n,cream,s*.175,.31,.158,.054,.083,.226,12).rotation.x=-.72
   face(n,0,-.066,.407,.394)
 }
 if(done){
  cyl(g,wood,0,-.514,0,.548,.195,.494,28)
  ring(g,gold,0,-.459,0,.547,.025,true)
  cyl(g,cream,0,-.411,0,.508,.024,.504,28)
 }
 merge(g,{back:true})
 return g
}
const deliveries={...postWind,...postLine}
export function vehicle(p,kind){
  if(typeof kind!=='string'||!Object.hasOwn(deliveries,kind))throw Error('未收录这位信使。')
  const n=group(p),drive=movement()
  const duration=deliveries[kind](n,drive.axis)
  drive.apply(n,duration)
  merge(n,{back:true})
  return Object.assign(n.userData.sample,{duration:n.userData.loop})
}
