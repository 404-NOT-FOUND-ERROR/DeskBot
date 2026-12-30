// A miniature travelling theatre. The harbour is an articulated music box.
// Its scenery, people, finds and finished work all come from the port kit.
import {littleParcel,china} from './redpaper.js'
import {paperLight} from './paperlights.js'
import {T,pi,tau,clamp,group,rod,bar,flat,ball,box,cyl,ring,star,moon,lathe,merge,shade,
  blend,clear,cream,sea,brass,wood,gold,navy,red,cord,ao} from './form.js'
import {portraitDoll as doll,pose} from './folk.js'
import {painted} from './enamelpin.js'
import {setPiece} from './stand.js'
import {awning,foldedStool} from './saturday.js'
import {dayProp} from './dayprops.js'
import {miniature} from './crafts.js'
import {relic,vehicle} from './relics.js'
import {parcel} from './postbag.js'
import {disc} from './enamel.js'
import {flower} from './roofline.js'
const ivory=0xfff5db,oak=0x763b34,leaf=0x74ac70,black=0x362936,silk=0xffb353
const water=0x45c3be,coral=0xe85d47,lake=0x137c80
const schemes={baker:[0xad4039,0xffb05f,0xffdcad,0x269c9e],maker:[0x125b64,0xeb6544,0x94e6e3,0xe8b760],
  sky:[0x294774,0x759ee1,0xbbe7ff,0xf3b448],botany:[0x287859,0xf88766,0xd3e9a5,0x57c3ab]}
function shoe(g,ink,bri){
  lathe(g,oak,0,0,0,[[0,-.545],[2.26,-.545],[2.356,-.485],[2.359,-.425],[2.315,-.401],[0,-.401]],96)
  cyl(g,ink,0,-.291,0,2.308,.309,2.343,96)
  for(const [y,c,r,t]of [[-.504,brass,2.319,.024],[-.445,gold,2.361,.019],[-.38,brass,2.35,.038],[-.171,gold,2.327,.024],[-.118,brass,2.351,.052],[-.061,ivory,2.353,.02]])ring(g,c,0,y,0,r,t,true,96)
  cyl(g,wood,0,-.079,0,2.38,.093,2.324,96)
  cyl(g,0xe1a46b,0,-.024,0,2.312,.051,2.312,96)
  for(let i=1;i<48;i++){
    const a=i*tau/48
    const h=group(g,2.336*Math.sin(a),-.274,2.336*Math.cos(a),a)
    if(i%3===0)star(h,gold,0,0,0,.078,4)
    else box(h,blend(ink,ivory,.389),0,0,0,.046,.048,.02).rotation.z=pi/4
  }
  const f=group(g,0,-.299,2.373)
  for(const s of [-1,1]){
    bar(f,brass,[s*.151,.041,-.018],[s*.642,.062,-.083],.045,.033)
    bar(f,gold,[s*.152,-.027,-.02],[s*.451,-.022,-.034],.023,.046)
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12
    rod(g,wood,[0,.001,0],[2.194*Math.sin(a),.001,2.194*Math.cos(a)],.007)
    ball(g,gold,2.227*Math.sin(a),.004,2.227*Math.cos(a),.035,.013,.035)
    if(i%3===0)ball(g,oak,1.866*Math.sin(a+.44),-.53,1.866*Math.cos(a+.44),.175,.11,.175)
  }
  for(const radius of [2.122,2.193])ring(g,brass,0,.004,0,radius,.012,true,84)
  // Shallow inlet around the rotating stage.
  cyl(g,water,0,.022,0,1.963,.046,1.988,96)
  cyl(g,0xe6ae70,0,.07,0,1.795,.078,1.853,96)
  ring(g,ivory,0,.087,0,1.807,.025,true,84)
  cyl(g,0xffd99d,0,.111,0,1.77,.03,1.793,96)
  for(let i=0;i<7;i++){
    const z=(i-3.5)*.438,q=Math.sqrt(1.761**2-z*z)
    box(g,0xd7985e,0,.126,z,2*q,.003,.011)
    for(const s of [-1,1])ball(g,brass,s*(q-.125),.126,z+.054,.016,.005,.016)
  }
  for(let i=0;i<30;i++){
    const a=i*tau/30
    if(i%4!==1)box(g,i%3?0xb2fff4:lake,1.91*Math.sin(a),.047,1.91*Math.cos(a),.18+(i%2)*.05,.008,.019,a)
  }
  // The brass winding key is captive in a socket on the right-hand side.
  const k=group(g,2.324,-.262,.043)
  rod(k,brass,[0,0,0],[.342,0,0],.061)
  rod(k,gold,[0,0,0],[.126,0,0],.112)
  for(const s of [-1,1])ring(k,gold,.384,.119*s,0,.113,.036)
}
function terrace(g,x,y,z,hue,peak,scale){
  const a=group(g,x,y,z)
  a.scale.setScalar(scale)
  box(a,ivory,0,.242,0,.383,.484,.261)
  box(a,0xd69760,0,.046,.004,.417,.068,.296)
  const tri=flat(a,0xfad999,[[-.191,.474],[.191,.474],[0,peak]],.26,.006)
  tri.position.z=-.132
  for(const s of [-1,1]){
    bar(a,hue,[.236*s,.452,0],[0,peak+.025,0],.056,.357)
    box(a,wood,s*.142,.302,.133,.019,.363,.02)
    box(a,0x346987,.071*s,.34,.137,.073,.124,.022)
    box(a,silk,.071*s,.351,.149,.048,.082,.008)
  }
  box(a,hue,0,.13,.151,.116,.177,.034)
  ball(a,gold,0,.515,.147,.044,.045,.013)
  box(a,red,.136,.609,-.043,.059,.257,.079)
}
function scenery(g,ink,bri,sky,glow,night,ticks,millX){
  const a=group(g,0,1.396,-1.493)
  // Clock bezel, reverse, stars and a hand-painted half-horizon.
  disc(a,oak,0,0,-.11,1.923,.217,96)
  disc(a,ink,0,0,.007,1.92,.065,96)
  disc(a,night?0x384e86:sky,0,0,.04,1.724,.049,96)
  ring(a,gold,0,0,.062,1.78,.052,false,96)
  ring(a,brass,0,0,.033,1.919,.044,false,96)
  for(let n=-17;n<=17;n++){
    const r=n*tau/44,c=Math.sin(r),s=Math.cos(r)
    if(n%4===0)ball(a,ivory,c*1.856,s*1.856,.077,.041)
    else box(a,0xffd780,c*1.854,s*1.854,.065,.015,.067,.016).rotation.z=-r
  }
  for(const s of [-1,1]){
    const p=group(a,s*1.78,-1.08,.022)
    box(p,ink,0,.25,-.083,.185,.458,.212)
    box(p,gold,0,.301,-.083,.205,.061,.235)
    ball(p,brass,0,.552,-.083,.106)
    for(let j=0;j<4;j++)box(p,bri,0,.017+.04*j,.052,.48-j*.071,.043,.425-j*.036)
  }
  for(const [x,y,k] of [[-.971,.93,.068],[1.093,.983,.061],[-.028,1.372,.091],[.096,.788,.066],[1.427,.391,.052],[-1.437,.576,.071],[.945,.327,.035]]){
    star(a,night?gold:ivory,x,y,.105,k,4)
  }
  const sun=group(a,.646,1.122,.133)
  if(night){
    moon(sun,gold,0,0,0,.27,.32)
    star(sun,ivory,.131,.027,.008,.084,4)
  }else{
    ball(sun,0xffcf4a,0,0,.011,.215,.215,.057,32)
    ring(sun,0xffed96,0,0,.014,.244,.021,false,28)
    for(let j=0;j<10;j++){
      const u=j*tau/10
      box(sun,0xffd460,.306*Math.sin(u),.306*Math.cos(u),.011,.036,.067,.024).rotation.z=-u
    }
  }
  const mist=night?0x779ccf:0xfff9e1
  for(const [x,y,b] of [[-.526,1.05,1.1],[.934,.675,.91],[-1.193,.573,.624],[.101,.385,.687]]){
    const h=group(a,x,y,.141)
    h.scale.setScalar(b)
    for(const j of [-1,0,1])ball(h,mist,j*.182,j?.003:.045,.01,.174,j?.079:.131,.057,18)
    box(h,mist,0,-.033,.014,.398,.088,.098)
  }
  for(const [x,y,r,t]of [[.116,-.436,1.05,.625],[-.67,-.219,.947,.593],[.835,-.187,.807,.506]]){
    ball(a,night?0x327791:blend(0x5da582,glow,t*.765),x,y,.163,r,t,.073,32)
  }
  for(let i=-3;i<=3;i++)if(Math.abs(i*.384-millX)>.297)terrace(a,i*.384,-.403,.249,[red,0x297c86,brass,bri][(i+4)%4],.628+(i+3)%3*.09,.666+(i+4)%3*.123)
  const shore=flat(a,night?lake:0x64b48d,[[-1.49,-.405],[1.49,-.405],[.999,-1.207],[-.999,-1.207]],.121,.028)
  shore.position.z=.309
  box(a,oak,0,-.413,.433,3.052,.066,.107)
  box(a,gold,0,-.373,.483,3.014,.019,.027)
  for(let j=-10;j<=10;j++)box(a,black,j*.141,-.481,.451,.017,.088,.018)
  // A windmill stands on the far bank. Its four sails share one pivot.
  const wind=group(a,millX,-.385,.374)
  cyl(wind,ivory,0,.473,0,.144,.945,.237,18)
  cyl(wind,red,0,1.044,0,.034,.278,.238,20)
  ring(wind,oak,0,.904,0,.184,.027,true)
  for(let j=0;j<3;j++)box(wind,ink,0,.262+j*.151,.217-j*.015,.057,.096,.013)
  rod(wind,brass,[0,.745,0],[0,.745,.308],.043)
  const sail=group(a,millX,.36,.701)
  for(let i=0;i<4;i++){
    const q=group(sail);q.rotation.z=i*pi*.5
    box(q,oak,0,.208,0,.027,.449,.026)
    box(q,ivory,.052,.291,.002,.087,.256,.021)
    for(let j=0;j<3;j++)box(q,red,.049,.204+j*.079,.016,.097,.035,.009)
  }
  disc(sail,gold,0,0,.039,.073,.049,18)
  merge(sail)
  sail.userData.loose=true
  ticks.push(t=>{sail.rotation.z=.718-t*.382})
  for(const s of [-1,1]){
    const cap=group(g,1.83*s,.084,-.609)
    for(let i=-1;i<=1;i++){
      const leafG=group(cap,i*.044,0,.062*i)
      leafG.rotation.z=i*.637-s*.075
      ball(leafG,i===0?0x36957c:0x86b840,0,.218,0,.116,.281,.079)
      rod(leafG,0xd2d769,[0,0,.08],[0,.355,.067],.009)
    }
    flower(cap,-.084*s,.261,.134,s>0?coral:silk,.69)
  }
}

function plinth(p,r,hue,y){
  cyl(p,oak,0,.037,0,r*.956,.074,r,36)
  cyl(p,hue,0,y*.47,0,r*.882,y*.770,r*.926,36)
  ring(p,gold,0,.083,0,r*.913,.016,true,40)
  cyl(p,brass,0,y-.037,0,r,.061,r*.928,48)
  cyl(p,ivory,0,y-.007,0,r*.971,.018,r*.976,48)
  ring(p,0xe9ad52,0,y-.006,0,r*.831,.009,true,40)
  for(let j=0;j<20;j++){
    const a=j*pi*.1
    ball(p,j%5?cream:gold,Math.sin(a)*r*.9,y*.525,Math.cos(a)*r*.9,j%5?.014:.033)
  }
}

// The desk clocks show the local time of the two recorded actions.
function clockwork(g,minutes){
  const t=group(g,0,.467,.02)
  for(const s of [-1,1]){
    ball(t,oak,.224*s,-.388,-.019,.123,.079,.137)
    ball(t,0x226968,.313*s,.376,0,.17,.096,.153).rotation.z=-.641*s
    rod(t,brass,[.211*s,.244,0],[.33*s,.396,0],.039)
    ball(t,brass,.371*s,.462,0,.047)
  }
  disc(t,0x226968,0,0,0,.425,.226,44)
  disc(t,gold,0,0,.113,.402,.035,44)
  disc(t,ivory,0,0,.141,.353,.029,44)
  ring(t,brass,0,0,.155,.368,.024,false,40)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    ball(t,i%3?oak:red,Math.sin(a)*.299,Math.cos(a)*.299,.162,i%3?.017:.029)
  }
  for(const [angle,len,r,col,z]of [[minutes*pi/360,.184,.027,0x226968,.192],[minutes*pi/30,.245,.019,red,.225]])
    rod(t,col,[0,0,z],[len*Math.sin(angle),len*Math.cos(angle),z],r)
  ball(t,gold,0,0,.242,.049)
  merge(g)
}
// A travelling stage needs a fixed load path under swinging details.
// A free string cannot hold up its own kite and a flame cannot hold a pot.
// In the harbour theatre the pot sits on the stove. A delivery coming
// down the flue has a little wooden receiving chest of its own. All four
// contacts rest on the same platform as the stove ring.
function ovenPost(p){
  const g=group(p,.644,-.774,-.217)
  const brick=0xaf4733,salmon=0xe17a4e
  for(let i=0;i<7;i++){
    box(g,i%2?brick:salmon,0,.134+i*.144,0,.29,.14,.262)
    box(g,cream,0,.205+i*.144,0,.285,.011,.259)
    for(const s of [-1,1]){
      box(g,cream,(i%2?.062:-.062)*s,.134+i*.144,.131*s,.009,.136,.003)
      box(g,cream,.145*s,.134+i*.144,(i%2?.048:-.048)*s,.003,.136,.009)
    }
  }
  box(g,oak,0,.093,0,.365,.182,.371)
  box(g,brass,0,.18,0,.364,.035,.382)
  box(g,navy,0,1.102,0,.334,.081,.331)
  box(g,brass,0,1.145,0,.374,.033,.358)
  box(g,coral,0,1.207,0,.394,.113,.384)
  box(g,black,0,1.265,0,.297,.009,.29)
  for(const s of [-1,1]){
    rod(g,brass,[s*.131,1.22,-.11],[s*.131,1.417,-.11],.019)
    rod(g,brass,[s*.131,1.22,.118],[s*.131,1.417,.118],.019)
  }
  cyl(g,lake,0,1.457,0,.046,.174,.311,8)
  ring(g,brass,0,1.385,0,.243,.022,true,24)
  ball(g,gold,0,1.576,0,.057)
  const chest=group(g,-.01,.019,.478,.216)
  bar(g,oak,[-.066,.056,-.051],[-.066,.056,.486],.099)
  bar(g,oak,[-.352,.056,.23],[.031,.056,.23],.1)
  box(chest,oak,0,.167,0,.495,.334,.37)
  for(let j=0;j<4;j++)box(chest,wood,j*.119-.179,.148,.184,.114,.252,.018)
  box(chest,brass,0,.282,0,.506,.036,.384)
  box(chest,wood,0,.34,0,.544,.073,.414)
  for(const s of [-1,1]){
    box(chest,navy,s*.188,.186,.007,.055,.37,.393)
    for(const h of [.079,.273])ball(chest,gold,s*.188,h,.209,.014)
  }
  box(chest,brass,0,.284,.211,.086,.121,.029)
  ball(chest,oak,0,.263,.228,.019)
  parcel(chest,0,.49,.007,.351)
}
function mounted(g,kind){
  const drive=vehicle(g,kind),stand=group(g)
  if(kind==='chimney'){
    ovenPost(stand)
    cyl(stand,navy,0,-.735,.03,.441,.078,.502,32)
    ring(stand,brass,0,-.699,.03,.434,.022,true,28)
    for(let j=0;j<4;j++){
      const t=j*pi*.5+.785,s=Math.sin(t),c=Math.cos(t)
      bar(stand,oak,[.409*s,-.727,.03+.409*c],[.291*s,-.447,.03+.291*c],.067,.053)
      ball(stand,gold,.414*s,-.701,.03+.414*c,.035)
    }
  }else if(['chute','lantern','flake'].includes(kind)){
    const [y,z,axle]=kind==='chute'?[-1.132,-.177,.234]:kind==='lantern'?[-.957,-.312,-.183]:[-.866,-.127,-.373]
    cyl(stand,oak,0,y+.027,z,.227,.054,.26,28)
    cyl(stand,brass,0,y+.064,z,.157,.053,.199,28)
    rod(stand,brass,[0,y+.07,z],[0,axle,z],.033)
    rod(stand,brass,[0,axle,z],[0,axle,0],.033)
    for(const v of [axle,y+.118])ball(stand,gold,0,v,z,.061)
  }
  merge(stand)
  return drive
}
export function theatre(scene,page,m){
  const root=group(scene),staticSet=group(root),ticks=[],pool=[],cast=[]
  const [ink,bri,sky,glow]=schemes[m.field]
  const evening=page.evening
  shoe(staticSet,ink,bri)
  scenery(staticSet,ink,bri,sky,glow,evening,ticks,page.stage==='arrival'?-1.211:.022)
  const cd=group(staticSet,0,-.299,2.402)
  disc(cd,brass,0,0,0,.258,.091,44)
  disc(cd,ivory,0,0,.059,.213,.029,44)
  if(!m.k||m.unread||m.traceOnly||page.stage==='empty')star(cd,brass,0,0,.092,.147,4)
  else painted(cd,m,0,0,.081,.384,pool)
  const stage=page.stage
  const two=page.cast.length===2,entry=stage==='arrival',dress=page.preview||page.dressed
  if(page.awning)awning(staticSet,m,pool,ticks)
  const tiny=entry?1:two?.458:.589
  const shelf=group(staticSet,two||entry||!page.cast.length?0:.812,.127,two?.921:entry?.135:.519)
  const h=entry?.263:two?.249:.361
  plinth(shelf,tiny,ink,h)
  ao(staticSet,shelf.position.x,.128,shelf.position.z,tiny*1.29,tiny*1.175,.41)
  merge(staticSet,{back:true})
  const x=shelf.position.x,z=shelf.position.z
  let item
  if(entry){
    const air=group(root,x,.127+h,z)
    item=setPiece(air,0,.005,0,.009,2.794,2.122,1.972,g=>mounted(g,m.via),ticks)
    ao(root,x,.127+h,z,1.008,.654,.375)
  }else{
    const support=group(root,x,h+.127,z)
    const draw=g=>{
      if(page.parcel)return littleParcel(g,page,pool)
      if(page.sample)return china(g,page,m)
      if(page.duo)return paperLight(g,page.duo,pool,{table:true}).update
      if(page.shut){foldedStool(g);return}
      if(page.awning&&!page.product){dayProp(g,page,pool,m);return}
      if(page.sketch||page.dial!==undefined){
        if(!dayProp(g,page,pool,m))clockwork(g,page.dial)
        return
      }
      if(page.stage==='empty'){
        box(g,ivory,0,.24,0,.782,.483,.083)
        for(const s of [-1,1])rod(g,0xd49b61,[0,.202,.049],[s*.381,.461,.049],.017)
        disc(g,red,0,.185,.06,.086,.052,20)
        star(g,gold,0,.185,.091,.062,4)
        merge(g);return
      }
      if(page.product) return miniature(g,page.product,m)
      return relic(g,page.item,!!page.done).userData.sample
    }
    item=setPiece(support,0,.005,0,0,two?(page.parcel?.988:.838):1.171,two?(page.duo?1.171:.904):1.539,two?.862:1.156,draw,ticks)
    ao(root,x,.127+h,z,tiny*.943,tiny*.811,.381)
  }
  for(const [i,who] of page.cast.entries()){
    const sign=i?1:-1
    const px=two?sign*.962:dress?-.663:-.758
    const pz=two?.083:.138
    const actor=doll(who,page.look,!who&&dress?{...page.style,ink:page.ink,seam:m.k?m:null}:{})
    root.add(actor.root);cast.push(actor)
    const size=two?1.139:dress?1.324:1.29
    actor.root.scale.setScalar(size)
    actor.root.position.set(px,.126,pz)
    actor.root.rotation.y=two?-.321*sign:dress?.136:.294
    pool.push(...actor.dressing)
    ticks.push(t=>{
      const v=t+.183*i
      const activity=stage==='made'?'make':stage==='plan'?'start':stage==='diary'&&!two?page.action||'talk':'talk'
      pose(actor,v,false,activity,two?-.115*sign:.013)
      if(two)actor.head.rotation.x+=.12*Math.max(0,Math.sin(2.05*v+pi*i))**8
      if(!two&&!dress&&activity!=='sleep')actor.head.rotation.x+=activity==='talk'?.186:.029
    })
  }
  const spin=t=>{for(const fn of ticks)fn(t)}
  spin(0)
  return {root,spin,cast,item,scenery:staticSet,deck:h+.127,dispose(){
    scene.remove(root);clear(root);for(const item of pool)item.dispose()
  }}
}
