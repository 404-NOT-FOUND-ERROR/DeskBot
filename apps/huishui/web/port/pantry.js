// A little kitchen of objects. The order sign, oven window and pot lid
// share a local shelf datum, whether shown at home or in the story theatre.
import {group,ball,cyl,box,bar,star,ring,cord,rod,flat,moon,lathe,pi,tau,cream,brass,gold,wood,navy,sea,red} from './form.js'
import {pair,each,spark,smile,pearl,blossom,fruit,tabletop,book,disc,tile,
        peach,rose,leaf,fern,lake,ice,milk,ruby,umber} from './enamel.js'

function dish(p,x,y,z,r,c=sea){
  const g=group(p,x,y,z)
  cyl(g,c,0,.099*r,0,r,.181*r,r*.676,24)
  ring(g,gold,0,r*.188,0,r*.96,.057*r,true,28)
  cyl(g,milk,0,r*.178,0,r*.912,r*.06,r*.776,28)
  return g
}
function kettle(p,x,y,z,r,c){
  const g=group(p,x,y,z)
  g.scale.setScalar(r)
  ball(g,c,0,.273,0,.334,.282,.313,20)
  ring(g,gold,0,.038,0,.192,.032,true)
  ring(g,wood,-.32,.262,0,.131,.04)
  rod(g,c,[.21,.192,0],[.489,.43,0],.103,.06)
  ball(g,milk,0,.491,0,.206,.057,.206)
  ball(g,red,0,.568,0,.057)
  blossom(g,0,.273,.31,.099,milk,peach)
  return g
}
function window(p,snow,axis){
  tile(p,wood,0,.57,0,1.074,1.118,.164,.181)
  tile(p,snow?lake:peach,0,.585,.095,.956,.972,.04,.169)
  tile(p,snow?ice:0xffdb89,0,.591,.127,.837,.807,.04,.143)
  box(p,cream,0,.582,.165,.053,.852,.064)
  box(p,cream,0,.58,.165,.852,.058,.066)
  box(p,wood,0,.152,.154,1.224,.084,.461)
  box(p,brass,0,.113,.107,1.148,.033,.397)
  for(let i=-3;i<=3;i++){
    const c=snow?milk:i%2?ruby:gold
    const y=1.114-.007*i*i
    ball(p,c,i*.168,y,.11,.142,.094,.206)
    if(snow)cyl(p,c,i*.17,y-.1,.23,.059,.179+.045*Math.cos(i*2),.016,9)
  }
  if(snow){
    const turn=axis(p,'Snow catch',.195,.789,.205,(g,a)=>{g.rotation.z=a})
    for(let i=0;i<6;i++){
      const s=group(turn)
      s.rotation.z=i*tau/6
      rod(s,milk,[0,0,0],[0,.166,0],.017)
      for(const j of pair)rod(s,milk,[0,.077,0],[.048*j,.119,0],.013)
    }
    pearl(turn,0,0,.025,.04,gold)
    kettle(p,-.206,.196,.322,.666,lake)
    for(let j=-1;j<=1;j++)ball(p,milk,.231+j*.091,.21,.288,.104,.056,.086)
  }else{
    spark(p,-.216,.794,.197,.17)
    for(let j=-2;j<=2;j++){
      rod(p,umber,[j*.163,1.0,.216],[j*.163,.412,.238],.009)
      for(let i=0;i<2;i++)fruit(p,j*.169,.402+i*.126,.228,.068,(i+j)%2?peach:gold)
      if(j%2===0)fruit(p,.199*j,.239,.275,.093)
    }
  }
}
function order(p,axis){
  // A frog leans over a lily pad, one hand raised to call the next table.
  for(const i of pair){
    rod(p,wood,[i*.3,.014,.159],[i*.247,.679,0],.061,.046)
    rod(p,fern,[i*.3,.014,-.235],[i*.248,.659,0],.052,.041)
    ball(p,gold,i*.299,.055,.157,.069,.044,.073)
  }
  const sign=group(p,0,.445,.139)
  sign.scale.y=.732
  const points=[]
  for(let i=0;i<41;i++){
    const a=.344+(tau-.571)*i/40
    points.push([.59*Math.sin(a),.51*Math.cos(a)])
  }
  points.push([.03,.17])
  flat(sign,fern,points,.101,.018)
  for(const s of pair){
    cord(sign,leaf,[[0,-.061,.122],[s*.231,-.137,.123],[s*.433,-.27,.124]],.014,8)
    rod(sign,leaf,[s*.221,.038,.121],[s*.517,.092,.121],.014,.012)
  }
  disc(p,gold,0,.415,.276,.237,.064,24)
  disc(p,milk,0,.415,.315,.199,.027,24)
  // Large raised numeral; no textured text is lost on export.
  cord(p,fern,[[-.081,.47,.35],[-.046,.515,.35],[.039,.512,.35],[.076,.454,.35],
    [.025,.398,.35],[-.066,.333,.35],[-.074,.315,.35],[.086,.315,.35]],.028,22)
  blossom(p,.4,.327,.279,.127,rose)
  const frog=group(p,0,.861,-.014)
  ball(frog,leaf,0,0,0,.407,.239,.221,18)
  ball(frog,0xffe7a3,0,-.073,.044,.35,.188,.195,16)
  for(const s of pair){
    ball(frog,leaf,.227*s,.169,.03,.138)
    ball(frog,milk,.227*s,.175,.086,.112)
    ball(frog,navy,.227*s,.186,.149,.068,.073,.061)
    pearl(frog,s*.227-.015,.206,.211,.021)
    ball(frog,rose,.232*s,-.021,.196,.062,.037,.026)
  }
  cord(frog,navy,[[-.094,.009,.239],[0,-.027,.246],[.094,.006,.239]],.013,9)
  for(let j=-1;j<=1;j++)ball(frog,milk,j*.107,.314-.025*j*j,-.029,.102,.111,.102)
  cyl(frog,milk,0,.212,0,.129,.096,.132)
  ball(p,leaf,-.247,.735,.238,.095,.082,.091)
  const hand=axis(p,'Welcome',.329,.725,.062,(g,a)=>{g.rotation.z=-.806+.381*Math.sin(3*a)})
  rod(hand,leaf,[0,0,0],[0,.213,0],.054,.078)
  for(const s of [-1,0,1])ball(hand,leaf,.067*s,.235-.018*s*s,0,.044,.068,.057)
}
function cake(p,axis){
  dish(p,0,.017,0,.49,peach)
  each(12,(x,z)=>cyl(p,brass,.284*x,.228,.284*z,.084,.203,.081,9))
  cyl(p,0xe99541,0,.231,0,.286,.203,.286,24)
  ring(p,gold,0,.337,0,.253,.034,true)
  star(p,cream,0,.344,0,.169,6).rotation.x=-pi/2
  for(const i of pair)rod(p,wood,[.417*i,.09,-.146],[.417*i,.944,-.146],.04)
  bar(p,ruby,[-.482,1,-.146],[.482,1,-.146],.134)
  const press=axis(p,'Cake stamp',0,.602,0,(g,a)=>{g.position.y=.578+.119*Math.cos(a*2)})
  cyl(press,gold,0,.01,0,.294,.099,.329,18)
  ring(press,ruby,0,.035,0,.287,.044,true,22)
  ball(press,wood,0,.092,0,.233,.091,.236)
  cyl(press,brass,0,.313,-.141,.061,.733)
  ball(press,ruby,0,.641,-.141,.113,.087,.104)
  moon(p,cream,0,1,-.072,.104)
}
function soup(p,axis){
  dish(p,0,.01,0,.471,ruby)
  lathe(p,lake,0,.086,0,[[0,0],[.253,.013],[.394,.091],[.451,.334],[.469,.494],[0,.492]],26)
  ring(p,gold,0,.567,0,.452,.047,true)
  for(const i of pair)ring(p,wood,i*.467,.44,0,.125,.038)
  blossom(p,0,.399,.452,.143,milk)
  const top=axis(p,'Soup lid',0,.597,0,(g,a)=>{
    const k=(1-Math.cos(a*2))*.5
    g.position.y=.609+.138*k
    g.rotation.z=k*.173
  })
  ball(top,milk,0,.067,0,.441,.139,.443,22)
  ring(top,peach,0,.031,0,.431,.026,true)
  ball(top,ruby,0,.246,0,.106,.079,.106)
  for(let i=-1;i<=1;i++){
    const steam=axis(p,'Steam '+i,i*.234,.845,-.021,(g,a)=>{
      const k=(1-Math.cos(a*2))*.5
      g.scale.setScalar(.001+k)
      g.position.y=.683+k*(.298+.046*i)
      g.position.x=i*.248+.036*Math.sin(a*2+i)
    })
    cord(steam,milk,[[0,0,0],[.037,.111,0],[-.047,.194,0],[0,.299,0]],.019)
  }
}
function basket(p){
  const grab=ring(p,wood,0,.593,0,.421,.039)
  grab.scale.y*=1.39
  cyl(p,brass,0,.277,0,.492,.462,.362,16)
  for(let i=0;i<5;i++)ring(p,i%2?wood:gold,0,.086+i*.094,0,.375+i*.026,.021,true,20)
  each(16,(u,v)=>rod(p,0xffbc61,[u*.376,.063,v*.376],[u*.501,.494,v*.501],.026))
  ring(p,gold,0,.513,0,.488,.056,true)
  for(let j=-3;j<=3;j++){
    const ear=group(p,j*.067,.434,.12*Math.sin(j*4))
    ear.rotation.z=-j*.142
    const h=.471-.09*Math.cos(j*2)
    rod(ear,fern,[0,0,0],[0,h,0],.018)
    for(let i=0;i<5;i++){
      const s=i%2?1:-1
      ball(ear,i%2?gold:0xf3a643,s*.038,h-.207+i*.069,0,.041,.078,.048).rotation.z=-s*.53
    }
  }
  blossom(p,-.192,.301,.437,.159,milk,peach)
}
export function pantry(k,p,axis) {
  switch(k){
  case 'frog':return order(p,axis)
  case 'snow':case 'sun':return window(p,k==='snow',axis)
  case 'hearth':return soup(p,axis)
  case 'full':return cake(p,axis)
  case 'harvest':return basket(p)
  case 'clear':{
    const c=group(p,0,.471,0)
    c.rotation.x=1.147
    dish(c,0,0,0,.556,peach)
    const wheel=axis(c,'Sun catch',0,.169,0,(g,a)=>{g.rotation.y=-a})
    spark(wheel,0,0,0,.398).rotation.x=-pi/2
    for(const i of pair)rod(p,brass,[i*.296,.025,-.27],[i*.31,.465,.075],.045)
    return
  }
  case 'newMoon':{
    const g=group(p,0,.518,0)
    g.rotation.x=1.178
    dish(g,0,0,0,.56,navy)
    each(14,(x,z,j)=>{if(j%2)pearl(g,.471*x,.128,.471*z,.031,lake)})
    moon(g,lake,.158,.124,-.269,.094).rotation.x=-pi/2
    for(const j of pair)rod(p,wood,[j*.249,0,-.19],[j*.263,.482,.027],.054)
    return
  }
  case 'recipe':{
    dish(p,0,.009,0,.551,fern)
    each(8,(x,z,j,a)=>{
      const b=box(p,j%2?ice:milk,x*.282,.195,z*.282,.211,.132,.285,a)
      b.rotation.x=-.45
    })
    const g=group(p,0,.409,0)
    for(let i=-1;i<=1;i++){
      const crystal=box(g,i?ice:milk,i*.144,.082-.073*i*i,0,.141,.361,.139)
      crystal.rotation.z=-i*.47
    }
    blossom(p,-.301,.251,.225,.116,rose)
    return
  }
  case 'feast':case 'together':{
    const join=k==='together'
    if(!join)tabletop(p,1.232,.717,.493)
    else for(const s of pair)box(p,wood,0,.004,s*.246,1.32,.051,.093)
    for(const s of pair){
      const g=join?axis(p,'Table '+s,.28*s,0,0,(g,a)=>{g.position.x=s*(.27+.076*(1-Math.cos(a)))}):group(p,.288*s,0,0)
      if(join)tabletop(g,.537,.649,.462,s<0?ruby:lake)
      const y=join?.524:.558
      dish(g,0,y,.015,.217,s<0?peach:lake)
      for(let j=-1;j<=1;j++)ball(g,j===0?gold:milk,.076*j,y+.103-.02*j*j,.034,.067)
      if(!join){
        for(const j of pair)rod(g,ruby,[-.113+j*.056,y+.123,.073],[.109+j*.042,y+.496,-.113],.021,.016)
      }else blossom(g,0,.419,.333,.089,s<0?milk:rose)
    }
    if(!join)kettle(p,0,.578,-.228,.59,fern)
    return
  }
  case 'music':{
    cyl(p,navy,0,.084,0,.453,.149,.492,22)
    ring(p,brass,0,.132,0,.441,.039,true,24)
    const hood=axis(p,'Counter bell',0,.236,0,(g,a)=>{
      const ding=Math.pow((1+Math.cos(2*a))*.5,8)
      g.position.y=.246-.052*ding
      g.rotation.z=.082*ding*Math.sin(14*a)
    })
    lathe(hood,gold,0,0,0,[[.42,0],[.403,.173],[.367,.267],[.28,.338],[.144,.391],[0,.394]],22)
    ring(hood,peach,0,.024,0,.422,.03,true,24)
    cyl(hood,brass,0,.43,0,.084,.146)
    ball(hood,ruby,0,.543,0,.154,.078,.151,17)
    smile(hood,0,.162,.397,.624)
    return
  }
  case 'share':{
    tabletop(p,.909,.584,.107,lake)
    tile(p,fern,0,.545,-.154,.888,.806,.248)
    for(let i=0;i<4;i++){
      const x=i%2?.208:-.208,y=i>1?.732:.361
      const drawer=axis(p,'Drawer '+i,x,y,0,(g,a)=>{g.position.z=.111+.236*Math.pow((1+Math.cos(a+i*pi/2))*.5,5)})
      box(drawer,wood,0,-.088,0,.353,.036,.336)
      for(const s of pair)box(drawer,brass,s*.171,0,0,.023,.189,.336)
      ball(drawer,milk,0,.06,.019,.133,.124,.119)
      tile(drawer,[lake,peach,gold,rose][i],0,0,.165,.393,.343,.067,.048)
      disc(drawer,umber,0,.012,.21,.062,.052)
      pearl(drawer,0,.013,.233,.052,gold)
    }
    box(p,wood,0,.958,0,.934,.087,.61)
    blossom(p,0,1.002,.311,.129,milk)
    return
  }
  case 'book':{
    tabletop(p,.997,.587,.222,lake)
    const menu=group(p,0,.324,-.029)
    menu.rotation.x=-.247
    for(const i of pair){
      const cover=book(menu,i===1?ruby:fern,i*.243,0,0,.462,.741,.101)
      cover.rotation.y=-.193*i
      tile(cover,milk,.013,.366,.062,.409,.661,.031,.021)
      for(let j=0;j<4;j++)box(cover,wood,.02,.124+j*.066,.084,.233+.059*(j%2),.017,.012)
      if(i===-1)blossom(cover,0,.498,.09,.117)
      else star(cover,peach,0,.501,.095,.124)
    }
    const pencil=axis(p,'Menu chalk',0,.552,.156,(g,a)=>{
      g.position.x=.188*Math.sin(a*2)
      g.position.y=.548+.026*Math.cos(a*7)
    })
    rod(pencil,brass,[0,0,0],[.366,.472,.199],.029,.04)
    rod(pencil,navy,[0,0,0],[-.053,-.071,-.029],.029,.005)
    ball(pencil,peach,.363,.469,.199,.055)
    return
  }}
  throw Error('未登记的厨房物件 '+k)
}
