// A cutaway of the work room. The floor, table and shelves are additions;
// nothing occupies a cell on the player's furniture grid.
import {cabinet} from './folds.js'
import {paperLight} from './paperlights.js'
import {T,pi,tau,group,cyl,box,bar,rod,ball,lathe,cord,ring,loose,star,moon,merge,clear,
 shade,blend,clamp,cream,green,sea,navy,dark,brass,gold,wood,red} from './form.js'
import {bread,pinion,flower,tone,sprout} from './roofline.js'
import {lilyBowl} from './bays.js'
import {anEntry} from './survey.js'
import {notesOnLine,shelfFor} from './enamelpin.js'
import {portraitDoll as doll,pose,wardrobe} from './folk.js'
import {toolBoard} from './clockbench.js'
import {porthole} from './roundview.js'
import {setPiece} from './stand.js'
import {miniature} from './crafts.js'
import {peg,editions} from './pegs.js'
import {relic} from './relics.js'
import {land,sites} from './map.js'
import {objects} from './omens.js'

const pale=0xfff5dd,brick=0xb84336,honey=0xf5a240,olive=0x75a949,copper=0xce6d36,ash=0x493340
const starch=[0xdd9461,0xe7a767,0xffc57d,0xeeb16b,0xf0ae77]
const baked=new T.MeshLambertMaterial({color:0xffce7f,emissive:0xea6825,emissiveIntensity:.47})
function crock(g,t,x,y,z,r=.184){
 const p=group(g,x,y,z)
 const u=r/.184;p.scale.setScalar(u)
 lathe(p,t,0,0,0,[[.014,.012],[.117,.012],[.157,.066],[.172,.21],[.114,.27],[.119,.344],[.089,.347],[.076,.274]],12)
 ring(p,gold,0,.19,0,.17,.021,true)
 cyl(p,wood,0,.342,0,.092,.071)
}
function plate(g,x,y,z,r=.36,c=pale){
 cyl(g,c,x,y+.04,z,r,.088,r*.757,24)
 ring(g,gold,x,y+.079,z,r*.952,.021,true,24)
}
function shadeLamp(g,x,y,z,hue){
 rod(g,wood,[x,y+.11,z],[x,y+.69,z],.024)
 ball(g,baked,x,y-.154,z,.154,.198,.154)
 cyl(g,hue,x,y+.031,z,.122,.243,.313,12)
 ring(g,gold,x,y-.084,z,.317,.028,true)
 cyl(g,brass,x,y+.172,z,.059,.094)
}
function crossed(g,x,y,z,hue,k){
 const t=group(g,x,y,z)
 t.scale.setScalar(k)
 box(t,hue,0,0,-.037,.91,.959,.099)
 box(t,cream,0,0,.023,.767,.839,.049)
 box(t,blend(hue,pale,.205),0,0,.073,.71,.771,.029)
 star(t,gold,0,.04,.097,.242)
 cord(t,brass,[[-.325,.391,0],[0,.639,-.027],[.325,.391,0]],.017,6)
}
function shell(g,h,sky,filled,hour,spin,lights,pool,baubles){
 const [base,bright,deep,accent]=tone(h)
 const k=h.field==='sky',frog=h.style==='frog'
 const lacquer=blend(base,navy,.36),paint=k?0xa3aed1:frog?0xffdf9d:h.field==='botany'?0xc6dfa3:0xffda9a
 // A deep, striped plinth, one opening wall and a small round window.
 for(const [y,b,w,d,c] of [[-.252,.344,6.514,4.908,lacquer],[-.09,.066,6.605,4.958,brass],[-.037,.08,6.592,4.917,wood]]){
   box(g,c,0,y,0,w,b,d)
 }
 for(let j=0;j<12;j++){
    const z=-2.206+j*.401,c=starch[(j*3)%5]
    box(g,c,0,.011,z,6.519,.076,.394)
    box(g,wood,(j%3-1)*1.388,.047,z,.016,.008,.396)
 }
 for(let s of [-1,1]){
    box(g,wood,s*3.22,.079,0,.117,.108,4.912)
    for(let j=0;j<5;j++)ball(g,brass,s*(2.989-j*1.311),-.224,2.461,.046)
 }
 for(const side of [true,false]){
    const p=side?group(g,-3.165,0,0,pi/2):group(g,0,0,-2.29)
    const w=side?4.57:6.522
    const hgt=side?3.465:3.98
    box(p,paint,0,hgt/2,-.031,w,hgt,.145)
    for(let j=0;j<18;j++){
       const x=w*(j-8.5)/18
       box(p,blend(bright,lacquer,j%2?.42:.549),x,.603,.061,w/18-.019,1.094,.107)
       if(!side&&k)for(let i=0;i<3;i++)star(p,cream,x,1.563+i*.849+(j%3)*.159,.068,.055,4)
       else if(j%2)for(let i=0;i<4;i++)box(p,blend(cream,paint,.263),x,1.51+i*(side?.553:.71),.059,.096,.096,.021).rotation.z=.78
    }
    for(const y of [.144,1.188,hgt-.052])box(p,y<1.3?deep:wood,0,y,.059,w+.123,.154,.243)
    box(p,brass,0,1.277,.105,w+.21,.049,.156)
    for(const s of [-1,1]){
      box(p,wood,s*(w*.5-.028),hgt*.5,.008,.163,hgt+.117,.262)
      box(p,brass,s*(w*.5-.032),hgt-.338,.043,.204,.123,.239)
    }
 }
 // Tile the craft bench and put a port-hole over the table.
 const rim=porthole(g,h,sky,hour,deep,accent,spin,filled)
 if(!filled){
   box(rim,wood,0,-.931,.142,2.131,.112,.488)
   for(let i=-1;i<=1;i++)sprout(rim,.72*i,-.872,.223,i?accent:honey,.369)
 }
 const baseY=3.741
 const points=[[-3.145,3.418,-.754],[-1.445,3.239,-1.092],[1.148,3.391,-1.431],[3.201,baseY,-1.617]]
 const arbor=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 cord(g,dark,points,.018,48)
 for(let i=0;i<12;i++){
   const {x,y,z}=arbor.getPointAt(.041+i*.0834)
   cyl(g,brass,x,y-.026,z,.033,.071,.038)
   // The first keepsake stays on the same peg each time a new one arrives.
   const piece=lights[[5,8,2,10,4,7,1,9,3,6,0].indexOf(i)]
   if(piece){
      const {root,update}=paperLight(g,piece,pool)
      root.position.set(x,y-.042,z)
      root.rotation.y=.141
      root.scale.setScalar(.405)
      baubles.push({root,piece})
      spin.push(update)
   }else if(i%3===0){
      cyl(g,brass,x,y-.131,z,.012,.218)
      star(g,gold,x,y-.262,z,.144,4)
   }else ball(g,i%4?baked:accent,x,y-.064,z,.064,.086,.064)
 }
 shadeLamp(g,-2.537,3.058,1.746,base)
 bar(g,wood,[-3.217,3.383,1.888],[-2.537,3.728,1.746],.127)
 for(const [radius,c,y] of [[1.976,cream,.061],[1.913,base,.079],[1.69,bright,.09],[1.598,deep,.109]]){
    cyl(g,c,.566,y,.688,radius,.018,radius,40).scale.z*=.797
 }
 for(let i=0;i<21;i++)box(g,i%3?gold:cream,.566+1.806*Math.sin(i*tau/21),.101,.688+1.448*Math.cos(i*tau/21),.134,.02,.097,i*tau/21)
}
function mantel(g,h,spin){
 const [a,b,c,d]=tone(h)
 // A first set of tools is the resident's. The display case keeps room
 // for the actual object that inspired the most recent alteration.
 const bench=group(g,-1.356,.025,-1.411)
 box(bench,a,0,.481,-.062,2.704,.917,.995)
 for(let j=-1;j<=1;j++){
    const x=j*.865
    box(bench,c,x,.508,.448,.809,.784,.092)
    box(bench,b,x,.484,.499,.714,.658,.054)
    ball(bench,brass,x,.693,.544,.058)
 }
 box(bench,wood,0,.961,-.038,2.9,.152,1.121)
 box(bench,pale,0,1.056,-.016,2.946,.07,1.145)
 if(!h.stage){
    crossed(bench,-.026,2.104,-.617,c,.916)
    for(let j=-1;j<=1;j++)box(bench,j===1?c:cream,-.624,1.2065+.077*j,.098,.668,.077,.488,.196*j)
    sprout(bench,.83,1.089,-.09,d,.784)
    return
 }
 if(h.field==='baker'){
   for(let j=0;j<4;j++)for(let i=0;i<9;i++)box(bench,(i+j)%2?0xffebca:0xfff5db,(i-4)*.333,1.307+.291*j,-.681,.322,.274,.089)
   const stove=group(bench,-.686,.052,.007)
   box(stove,0x3c4755,0,.549,.035,1.175,1.051,1.026)
   box(stove,a,0,.453,.566,1.044,.767,.086)
   box(stove,dark,0,.462,.629,.847,.506,.101)
   box(stove,0xae5127,0,.431,.685,.74,.348,.02)
   for(let j=-1;j<=1;j++){
      ball(stove,gold,j*.216,.412,.705,.103,.129,.046)
      ball(stove,pale,j*.427,.938,.586,.079,.078,.053)
   }
   box(stove,brass,0,.792,.705,.897,.072,.069)
   for(let j=0;j<2;j++)ring(stove,dark,0,1.088,(j-.5)*.403,.304,.054,true)
   const stew=group(stove,0,1.223,.038)
   lathe(stew,h.style==='frog'?c:copper,0,0,0,[[.012,-.09],[.297,-.079],[.376,-.036],[.441,.252],[.458,.36],[.471,.397],[.412,.389],[.314,.037]],23)
   ring(stew,gold,0,.415,0,.458,.035,true)
   cyl(stew,honey,0,.365,0,.417,.056)
   for(const s of [-1,1])ring(stew,wood,.459*s,.211,0,.121,.038)
   for(let j=0;j<8;j++){
      const a=ball(stew,j%2?olive:cream,.28*Math.cos(j*1.831),.422,.313*Math.sin(j*1.831),.092,.036,.066)
      loose(a)
      spin.push(t=>{a.position.y=.405+.038*Math.sin(t*3.971+j*1.85)})
   }
   for(let j=0;j<4;j++){
      const a=ball(stew,pale,0,.473,0,.133)
      loose(a)
      spin.push(t=>{
         const u=(t*.541+j*.25)%1
         a.position.set(.218*Math.sin(u*4+j*.883),.525+u*.621,.07*Math.cos(u*2))
         a.scale.setScalar(.091*Math.sin(u*pi))
      })
   }
   rod(stew,wood,[.143,.412,.058],[.433,.977,.085],.031,.039)
   box(bench,0xe7a053,.685,1.146,0,1.063,.11,.772,.092)
   setPiece(bench,.767,1.201,.098,-.091,.69,.321,.394,q=>{bread(q,0,0,0)},[])
   for(let i=-1;i<=1;i++)crock(bench,[c,copper,gold][i+1],.69+i*.33,1.192,-.246,.132)
    for(const x of [-1.31,1.148]){
       box(bench,wood,x,2.611,-.674,.162,.183,.057)
       rod(bench,brass,[x,2.611,-.735],[x,2.611,-.423],.042)
    }
    rod(bench,wood,[-1.456,2.611,-.423],[1.247,2.611,-.423],.047)
   for(let i=-1;i<=1;i++){
      const x=.41+i*.501
       ring(bench,brass,x,2.606,-.423,.068,.021).rotation.y=pi/2
       rod(bench,brass,[x,2.604,-.377],[x,2.157,-.379],.039)
      if(i<1)ball(bench,i?brass:pale,x,2.142,-.38,.073,.108,.042)
      else{ball(bench,copper,x,2.12,-.377,.207,.207,.067);ring(bench,brass,x,2.13,-.336,.198,.022)}
   }
 }else if(h.field==='maker'){
   toolBoard(bench,c,spin)
   box(bench,navy,-.677,1.227,.101,.839,.253,.556)
   cyl(bench,copper,-.676,1.534,.123,.352,.432,.428)
   pinion(bench,-.669,1.522,.49,.178,gold)
   ball(bench,sea,-.681,1.796,.114,.331,.261,.343)
   rod(bench,brass,[-.989,1.643,.105],[-1.216,1.608,.081],.124)
   cyl(bench,navy,-1.244,1.701,.085,.124,.404)
   box(bench,shade(c,.51),.674,1.111,.209,1.177,.038,.643,.024)
   for(let j=0;j<3;j++){
     const x=.291+j*.377
     box(bench,wood,x,1.151,.255,.317,.043,.223)
     rod(bench,copper,[x,1.171,.255],[x,1.344,.255],.031)
     const o=pinion(bench,x,1.349,.309,.144,[gold,brass,copper][j])
     o.rotation.z=.284*j
   }
 }else if(h.field==='sky'){
    box(bench,navy,0,2.093,-.628,2.71,1.712,.098)
    for(let j=0;j<17;j++){
       const x=1.156*Math.cos(j*2.197),y=.596*Math.sin(j*4.033)+2.15
       star(bench,j%4?pale:gold,x,y,-.548,j%3?.041:.096,4)
    }
    ring(bench,brass,.639,2.139,-.548,.484,.023)
    moon(bench,cream,.697,2.121,-.519,.332)
    const mount=group(bench,-.623,1.111,.073,-.645)
    for(const s of [-1,1])bar(mount,wood,[s*.418,0,-.092],[0,.938,.027],.077)
    bar(mount,wood,[0,0,.465],[0,.98,.04],.097)
    const tube=group(mount,0,.947,.049)
    tube.rotation.x=.96
    cyl(tube,sea,0,.073,0,.21,1.342,.144)
    for(const j of [-.596,0,.699])cyl(tube,gold,0,j,0,.243+j*.067,.119)
    cyl(tube,0x3973b5,0,.784,0,.266,.065)
    box(bench,wood,.753,1.119,.085,1.13,.058,.504)
    for(let i=0;i<6;i++){
      const x=.317+i*.175
      cyl(bench,i%2?cream:gold,x,1.224,.091,.076,.488).rotation.x=pi*.5
      ring(bench,copper,x,1.224,.338,.043,.007)
      cyl(bench,i%2?red:sea,x,1.224,.091,.081,.088).rotation.x=pi*.5
    }
 }else{
    for(const y of [1.777,2.584]){
       box(bench,wood,0,y,-.373,2.7,.101,.653)
       for(const x of [-1.104,1.104]){
          box(bench,wood,x,y-.174,-.676,.108,.365,.077)
          bar(bench,brass,[x,y-.31,-.689],[x,y-.043,-.164],.067)
       }
       for(let j=-2;j<=2;j++){
          if((j+2)%3)sprout(bench,.512*j,y+.049,-.324,[d,b,c,brick,red][j+2],.474)
          else crock(bench,j?cream:honey,.543*j,y+.037,-.299,.204)
       }
    }
    for(let i=-1;i<=1;i++)sprout(bench,.72*i,1.089,.202,i?d:honey,.747-i*.112)
 }
}


function volumes(wall,x,y,palette,who){
   // A cloth binding around a page block; the fore edge faces the wall.
   for(let u=-1;u<=1;u++){
      const h=.398+.054*((who+u+3)%4)
      const z=group(wall,x+.163*u,y,.338,.045*u)
      const shade=palette[(who+u+3)%3]
      box(z,pale,0,h/2,0,.113,h-.024,.244)
      for(const s of [-1,1])box(z,shade,s*.061,h/2,0,.015,h,.282)
      box(z,shade,0,h/2,.135,.135,h,.025)
      for(const f of [.157,.813,.888])box(z,gold,0,h*f,.152,.13,.014,.01)
      box(z,cream,0,h*.522,.152,.088,.119,.011)
      box(z,shade,0,h*.522,.159,.039,.05,.008)
   }
}
function papers(g,x,y,base,accent){
   for(const [dx,dy] of [[-.118,.096],[.118,.096],[0,.269]]){
      const folio=group(g,x+dx,y+dy,.344,-dx*.41)
      cyl(folio,base,0,0,0,.097,.366,.097,20).rotation.x=pi/2
      cyl(folio,accent,0,0,0,.104,.054,.104,20).rotation.x=pi/2
      for(const r of [.021,.051,.085])ring(folio,wood,0,0,.185,r,.006)
   }
}
function collection(g,h){
 const [a,b,c,d]=tone(h),who=h.who||0
 const wall=group(g,-3.014,.06,.636,pi/2),works=[]
 box(wall,c,0,1.796,-.014,2.312,2.441,.145)
 for(const x of [-.842,.842])box(wall,wood,x,.064,.287,.215,.161,.228)
 for(let j=-1;j<=1;j++)box(wall,shade(a,j===0?.89:1),(j*.737),1.753,.074,.711,2.24,.052)
 for(const i of [-1,1]){
    box(wall,wood,i*1.164,1.767,.148,.119,2.511,.383)
    box(wall,c,i*1.152,1.767,.343,.067,2.338,.02)
    for(const y of [.431,.717,1.731,2.755])ball(wall,brass,i*1.152,y,.356,.033)
 }
 const display=[...new Set([h.display,...h.shelf.slice().reverse()].filter(k=>objects[k]))]
 const slots=[],models=editions(h)
 // Up to six keepsakes from the shore and three models of real jobs.
 for(const [i,m]of models.entries())slots[i]={m}
 for(const k of display.slice(0,6))slots.push({k})
 for(let j=0;j<3;j++){
    const y=.561+j*.765
    box(wall,wood,0,y,.24,2.505,.087,.672)
    box(wall,j===2?gold:cream,0,y,.576,2.529,.047,.05)
    for(let i=0;i<3;i++){
       const x=(i-1)*.739
       const ix=(2-j)*3+i
       const {k,m}=slots[ix]||{}
       if(k||m){
          const plot=loose(setPiece(wall,x,y+.104,.346,0,.637,.556,.436,node=>{
            if(m){
              miniature(group(node,0,0,0,-.121),m.k)
            }else relic(node,k,true).rotation.y=-.264
          },[]))
          if(m){
            plot.userData.record=m.id
            works.push(plot)
          }
          cyl(wall,m?b:brass,x,y+.0735,.346,.226,.06,.244,24)
          ring(wall,gold,x,y+.087,.346,.234,.012,true,24)
          box(wall,m?brass:cream,x,y-.027,.601,.245,.111,.021)
          for(const sign of [-1,1])ball(wall,m?gold:brass,x+sign*.088,y-.027,.616,.013)
          box(wall,m?pale:wood,x,y-.027,.618,.091,.021,.01)
       }else{
          const decor=(ix+who*3+(ix>=6?1:0))%7
          if(decor===0||decor===4)volumes(wall,x,y+.0435,[d,honey,b],who+j)
          else if(decor===3||decor===6)papers(wall,x,y+.0435,pale,decor===3?red:b)
          else if(decor===2)sprout(wall,x,y+.042,.344,b,.442)
          else crock(wall,[b,pale,honey][i],x,y+.0285,.333,.23)
       }
    }
 }
 box(wall,wood,0,2.946,.196,2.593,.152,.596)
 box(wall,c,0,2.935,.491,2.364,.108,.044)
 box(wall,gold,0,2.966,.515,2.32,.013,.014)
 for(let j=-1;j<=1;j++){
   const x=.736*j
   box(wall,wood,x,.302,.213,.725,.432,.541)
   box(wall,shade(c,.752),x,.304,.493,.63,.296,.044)
   box(wall,brass,x,.32,.53,.211,.101,.036)
   ball(wall,gold,x,.32,.58,.048)
 }
 return works
}
function stool(p,x,y,z,c,chair){
 const s=group(p,x,y,z)
 for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2)rod(s,wood,[j*.237,.065,k*.217],[j*.145,.565,k*.154],.049)
 cyl(s,wood,0,.553,0,.377,.108,.33,16)
 ball(s,c,0,.624,0,.391,.106,.391)
 if(chair)for(const k of [-1,1]){
   rod(s,wood,[.316*k,.43,-.203],[.316*k,1.057,-.306],.037)
   box(s,c,0,.951,-.304,.698,.207,.069)
 }
}
function table(g,h){
 const [a,b,c,d]=tone(h)
 if(h.stage<2){
    const k=group(g,1.997,.024,-.829)
    box(k,c,0,.358,0,1.369,.588,.876)
    box(k,cream,0,.677,0,1.442,.119,.976)
    for(const s of [-1,1]){
      box(k,b,s*.319,.382,.462,.586,.414,.053)
      ball(k,gold,s*.319,.396,.51,.063)
      box(k,gold,s*.577,.088,.109,.148,.078,.533)
    }
    sprout(k,.337,.733,.029,d,.944)
    crock(k,c,-.266,.7215,.046,.23)
    stool(g,1.839,.083,.918,a,true)
    return
 }
 const frog=h.style==='frog'
 const p=group(g,.869,.106,.698)
 cyl(p,wood,0,.14,0,.488,.246,.643)
 cyl(p,c,0,.53,0,.245,.712,.196)
 for(const t of [.269,.701])ring(p,gold,0,t,0,.233,.037,true)
 cyl(p,wood,0,.805,0,1.023,.124,.909,28)
 cyl(p,cream,0,.884,0,1.029,.057,1.052,28)
 ring(p,brass,0,.933,0,.976,.023,true,28)
 cyl(p,b,0,.918,0,.899,.016,.892,28)
 for(const s of [-1,1]){
    const x=.443*s,z=-.023
    plate(p,x,.93,z,.335,frog?olive:pale)
    const high=(h.field==='botany'||frog) ? .568:.356
    setPiece(p,x,1.014,z,.133*s,.503,high,.477,q=>{
      if(frog)lilyBowl(q,0,0,0,.861)
      else if(h.field==='baker')bread(q,0,0,0)
      else if(h.field==='botany')sprout(q,0,0,0,s===1?d:honey)
      else if(h.field==='maker'){
        const wheel=group(q)
        wheel.rotation.x=pi/2
        pinion(wheel,0,0,0,.196,s===1?brass:sea)
      }else{
        box(q,navy,0,0,0,.401,.058,.285,.21*s)
        star(q,gold,0,.034,0,.109).rotation.x=-pi/2
      }
    },[])
    crock(p,s===1?a:d,-.127*s,.9176,s*.547,.128)
 }
 stool(g,.445,.086,-.482,a,true)
 stool(g,2.288,.068,.487,d)
}
function windowShelf(g,notes,pool,host){
  if(!notes.length)return []
  const cards=notesOnLine(g,notes,pool,1.362,2.54,-1.535,1.068,host)
  const shelf=group(g,1.362,1.399,-1.714)
  // Piano hinges and oak supports under the extended sill.
  box(shelf,wood,0,0,0,2.238,.114,.745)
  box(shelf,pale,0,.061,0,2.234,.025,.743)
  box(shelf,brass,0,-.009,.374,2.239,.033,.033)
  for(const sign of [-1,1]){
    box(shelf,wood,.769*sign,-.166,-.31,.102,.404,.224)
    bar(shelf,wood,[.769*sign,-.335,-.312],[.769*sign,-.071,.229],.081)
    ball(shelf,gold,1.047*sign,0,.388,.026)
  }
  const step=notes.length<=2?.828:notes.length===3?.676:.511
  const width=notes.length<=2?.751:notes.length===3?.609:.449
  for(const [i,m]of notes.entries()){
    const x=(i-(notes.length-1)/2)*step,shade=[0xc75b36,0x348885,0xe7a541,0x3e587b][i]
    const r=width*.463
    cyl(shelf,shade,x,.116,.026,r,.084,r,32)
    ring(shelf,gold,x,.121,.026,r,.012,true,32)
    cyl(shelf,pale,x,.156,.026,r-.009,.012,r-.009,32)
    const piece=loose(setPiece(shelf,x,.164,.026,0,width,.472,.572,root=>{
      miniature(root,m.key,m)
    },[]))
    piece.userData.note=peg(m,host)
    piece.userData.action='port:sill:'+peg(m,host)
    cards.push(piece)
  }
  return cards
}
export function roomFor(w,key){
 const [who,n]=String(key).split('.')
 const current=w?.estates?.houses[who]
 if(!current)return
 const closeup=n==='pane'||n==='case'||n==='fold'
 const row=closeup?null:anEntry(w,n)
 if(n&&!closeup&&(row?.owner!==+who||row.lot))return
 const h=row?{...current,stage:row.stage,style:row.style,field:row.field,display:row.display,shelf:row.shelf||[],proof:[]}:
    {...current,display:current.display?.k,shelf:current.pieces.map(m=>m.k)}
 const p=w.people[who]
 const attending=closeup?[]:row?row.actors.slice(0,2):p.place===h.base&&p.action!=='sleep'?[p.id]:[]
 const stamped=row?row.at:w.at
 const hour=Number.isFinite(stamped)?new Date(stamped+(w.tz||0)*60000).getUTCHours():12
 return {h,row,attending,hour,lights:row?[]:cabinet(w,+who).reverse(),notes:row?[]:shelfFor(w,+who),style:row?{}:wardrobe(w,w.identity.wear),sky:row?.sky||w.sky,look:row?.look||w.identity.wear}
}
function footage(scene,{h,row,attending,sky,look,notes,style,hour,lights}){
 const [x,z,yaw,,,height]=sites[h.base]||sites.home
 const root=group(scene,x,land(x,z)+height+5.7,z,yaw-.072)
 const spin=[],pool=[],baubles=[]
 shell(root,h,sky,notes.length,hour,spin,lights,pool,baubles);mantel(root,h,spin)
  const works=collection(root,h)
  table(root,h)
 const cards=windowShelf(root,notes,pool,h.who)
 merge(root,{back:true})
 const light=new T.PointLight(0xffcd86,1.526,8.12)
 light.position.set(-1.73,2.978,.921)
 root.add(light)
 const fill=new T.PointLight(0xffecd6,.819,8.42)
 fill.position.set(2.282,3.19,3.421)
 root.add(fill)
 for(const [idx,id] of attending.entries()){
    const x=idx?2.27:h.stage===2?-.548:-.526,z=idx?1.284:h.stage===2?.726:.61
    const a=doll(id,look,style)
    pool.push(...a.dressing)
    root.add(a.root)
    a.root.position.set(x,.115,z)
    a.root.scale.setScalar(1.216)
    a.root.rotation.y=idx?-.55:h.stage===2?.895:.371
    const talk=row?.type==='hospitality'||row?.type==='openRoom'
    spin.push(t=>{
       pose(a,t+idx*.411,false,talk?'talk':'make')
       if(talk)a.head.rotation.z+=Math.sin(t*1.9+idx*1.34)*.091
    })
 }
 return {root,spin,row,elapsed:0,pool,cards,works,baubles}
}
export function lofts(scene){
 let current,world
 function close(){
   if(!current)return
   scene.remove(current.root);clear(current.root);current.pool.forEach(q=>q.dispose());current=null
 }
 function camera(width,height){
   const p=current.root.position
   current.root.updateWorldMatrix(true,true)
   const [,focus,pal]=current.key.split('.')
   if(focus==='fold'&&current.baubles.length){
      const day=pal?current.baubles.find(q=>q.piece.who===+pal):null
      const {root}=day||current.baubles.reduce((x,y)=>x.piece.day>y.piece.day?x:y)
      const at=root.localToWorld(new T.Vector3(0,-.805,-.045))
      return {x:at.x,y:at.y,z:at.z,yaw:current.root.rotation.y+.229,pitch:.064,dist:1.405*clamp(.642*height/width,1,2.77)}
   }
    if(current.key.endsWith('.case')){
      const at=current.root.localToWorld(new T.Vector3(-2.652,1.822,.636))
      return {x:at.x,y:at.y,z:at.z,yaw:current.root.rotation.y+pi/2-.041,pitch:.143,dist:5.432*clamp(1.094*height/width,1,3.86)}
    }
    if(current.key.endsWith('.pane')&&current.cards.length){
     const at=current.root.localToWorld(new T.Vector3(1.362,2.208,-1.694))
     return {x:at.x,y:at.y,z:at.z,yaw:current.root.rotation.y+.112,pitch:.117,dist:3.61*clamp(1.154*height/width,1,3.86)}
   }
   return {x:p.x,y:p.y+1.618,z:p.z,yaw:current.root.rotation.y+.414,
      pitch:.362,dist:11.851*clamp(1.212*height/width,1,3.457)}
 }
 function start(key,width,height){
    close()
    const source=roomFor(world,key)
    if(!source)return
    current=footage(scene,source)
    current.key=String(key)
    current.tick=world.tick
    return camera(width,height)
 }
 function sync(w){
   world=w
   if(!current)return
   const source=roomFor(w,current.key)
   if(!source)return false
    if(!source.row&&w.tick!==current.tick){
      const elapsed=current.elapsed
      start(current.key,2,1)
      current.elapsed=elapsed
    }
   return true
 }
 function update(dt,reduce){
    if(!current)return
    current.elapsed+=dt
    for(const f of current.spin)f(reduce?1.881:current.elapsed)
 }
 function inspect(ray){
    if(!current||current.row)return null
    if(current.baubles.length&&!/\.(?:case|pane)$/.test(current.key)){
      let obj=ray.intersectObjects(current.baubles.map(q=>q.root),true)[0]?.object
      while(obj&&obj!==current.root&&!obj.userData.note)obj=obj.parent
      if(obj?.userData.note){
        if(current.key.includes('.fold'))return 'sill:'+obj.userData.note
        const q=current.baubles.find(p=>p.root===obj)
        if(q)return 'workroom:'+current.key.split('.')[0]+'.fold.'+q.piece.who
      }
    }
    if(!current.key.endsWith('.pane')&&current.works.length){
      let obj=ray.intersectObjects(current.works,true)[0]?.object
      while(obj&&obj!==current.root&&!obj.userData.record)obj=obj.parent
      if(obj?.userData.record)return 'made:'+obj.userData.record
    }
    if(!current.cards.length||current.key.endsWith('.case'))return null
    let hit=ray.intersectObjects(current.cards,true)[0]?.object
    while(hit&&hit!==current.root&&!hit.userData.note)hit=hit.parent
    if(hit?.userData.note)return 'sill:'+hit.userData.note
    // Nearest peg also works on a narrow screen. Never take a click on
    // another wall or a neighbour's room for a page in this diary.
    const at=new T.Vector3()
    let best=.322**2,detected
    for(const card of current.cards){
      card.getWorldPosition(at)
      const d=ray.ray.distanceSqToPoint(at)
      if(d<best){best=d;detected=card.userData.note}
    }
    return detected?'sill:'+detected:null
 }
 return {start,camera,sync,inspect,close,update,get opened(){return !!current},get row(){return current?.row}}
}


// A little swinging shop sign outside the companion's existing house.
// Nothing below the eave changes the doorstep, windows or delivery lane.
export function shingle(parent){
 let token='',hanging,hinge
 function sync(w){
    const c=w.estates?.houses[0]
    const key=c?.stage===2?c.field+'/'+c.style:''
    if(token===key)return
    token=key
    if(hanging){parent.remove(hanging);clear(hanging);hinge=hanging=null}
    if(!key)return
    const [a,b,z,d]=tone(c),x=1.374
    const g=hanging=group(parent,x,2.296,1.528)
    rod(g,wood,[0,.118,0],[0,.118,1.003],.069)
    rod(g,brass,[0,-.213,.03],[0,.121,.601],.037)
    ball(g,gold,0,.128,1.008,.118)
    const p=hinge=group(g,0,.104,.818,.16)
    for(const s of [-1,1])rod(p,wood,[0,0,0],[s*.305,-.365,0],.026)
    const o=group(p,0,-.595,0)
    cyl(o,wood,0,0,0,.524,.129,.526,24).rotation.x=pi/2
    cyl(o,z,0,0,.069,.481,.051,.484,24).rotation.x=pi/2
    ring(o,gold,0,0,.105,.459,.029)
    if(c.style==='frog'){
       ball(o,b,0,-.05,.157,.326,.209,.074)
       for(const s of [-1,1]){
          const x=.194*s
          ball(o,b,x,.122,.149,.138,.146,.081)
          ball(o,pale,x,.134,.215,.092,.103,.038)
          ball(o,navy,x,.123,.252,.048)
          ball(o,0xf98672,s*.229,-.068,.225,.046,.036,.016)
       }
       cord(o,navy,[[-.129,-.009,.226],[0,-.079,.233],[.129,-.009,.226]],.014)
    }else if(c.field==='sky')star(o,gold,0,0,.136,.323)
    else if(c.field==='botany')flower(o,0,0,.155,d,1.306)
    else if(c.field==='maker')pinion(o,0,0,.143,.294,gold)
    else bread(o,0,-.042,.183,1.014)
    for(const s of [-1,1])ball(o,a,.312*s,-.242,.132,.044)
    merge(p,{back:true});loose(p);merge(g)
 }
 return {sync,update(t){if(hinge)hinge.rotation.x=.063*Math.sin(t*2.117)}}
}
