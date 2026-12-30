// Working keepsakes, all built about their own pivots. A maker's toy can be
// placed on a shelf directly or advanced from a time stamp in a music box.
import {group,ball,cyl,box,bar,rod,ring,cord,flat,star,moon,pi,cream,brass,gold,wood,navy,sea,red} from './form.js'
import {pair,each,pearl,blossom,bell,disc,green,tabletop,tile,
        lake,rose,peach,ice,milk,fern,lilac,ruby,umber} from './enamel.js'
function arrow(p,x,y,z,dir,c){
  const g=group(p,x,y,z,dir<0?pi:0)
  flat(g,c,[[-.476,.09],[.263,.09],[.262,.163],[.523,0],[.262,-.163],[.263,-.09],[-.476,-.09],[-.392,0]],.069,.009)
  for(const s of pair)for(let j=-2;j<=1;j++)pearl(g,j*.111,.005,s>0?.082:-.012,.022,cream)
  return g
}
function yolk(p,h=1){
  cyl(p,wood,0,h/2,0,.043,h,.052,14)
  cyl(p,brass,0,.113,0,.084,.167,.136)
  cyl(p,navy,0,.047,0,.226,.085,.343)
  ball(p,gold,0,h,0,.071)
}
function awning(p,axis){
  for(const j of pair){
    cyl(p,lake,.417*j,.412,-.213,.031,.822,.044)
    cyl(p,brass,.417*j,.069,-.213,.072,.109)
    bar(p,wood,[.417*j,.074,-.213],[.417*j,.074,.292],.067)
  }
  bar(p,wood,[-.492,.911,-.211],[.492,.911,-.211],.104)
  const awning=axis(p,'Awning',0,.909,-.219,(g,a)=>{g.rotation.x=.538+.284*Math.sin(a)})
  for(let i=-3;i<=3;i++){
    const panel=group(awning,.143*i,0,0)
    const c=i%2?peach:milk
    box(panel,c,0,.023,.339,.145,.062,.689)
    ball(panel,c,0,0,.681,.073,.111,.051,12)
    rod(panel,gold,[-.072,.041,0],[-.072,.041,.678],.018)
  }
  for(const s of pair)bar(awning,brass,[.439*s,-.049,0],[.439*s,-.049,.689],.041)
  box(p,fern,0,.318,-.161,.789,.051,.333)
  for(let i=-1;i<=1;i++)ball(p,i%2?gold:peach,i*.216,.416,-.031,.114,.089,.136)
}
function spoon(p,axis){
  const base=group(p,0,.052,0)
  cyl(base,sea,0,0,0,.309,.102,.362)
  ring(base,gold,0,.036,0,.308,.034,true,26)
  const tray=axis(base,'Spoon dial',0,.091,0,(g,a)=>{g.rotation.y=.834*Math.sin(a)})
  const arm=group(tray,0,.56,0)
  arm.rotation.z=.426
  cord(arm,brass,[[.036,-.532,0],[.032,-.311,0],[-.036,-.074,0],[0,.278,0]],.057)
  ball(arm,gold,0,.319,0,.222,.283,.107,21)
  ball(arm,peach,0,.343,.029,.173,.213,.086,18)
  moon(arm,milk,0,.351,.119,.086)
  star(arm,cream,.082,.418,.108,.051)
  ring(tray,navy,.182,.203,0,.196,.029)
  disc(tray,ice,.182,.203,0,.163,.049)
  flat(tray,red,[[.119,.127],[.238,.331],[.197,.146]],.054,.005)
}
function cushion(p){
  const bag=group(p,0,.076,0)
  ball(bag,lilac,0,.334,0,.481,.406,.351,23)
  for(let j=-3;j<=3;j++)ball(bag,j%2?0x909ade:lilac,j*.108,.289,.061,.134,.326-.012*j*j,.3-.012*j*j,12)
  ring(bag,navy,0,.695,0,.233,.039,true)
  cyl(bag,lilac,0,.712,0,.291,.149,.201)
  each(10,(x,z)=>ball(bag,milk,x*.248,.794,z*.23,.127,.084,.109))
  for(const s of pair){
    cord(bag,gold,[[0,.691,.218],[.144*s,.768,.272],[.226*s,.712,.309],[0,.691,.233]],.026)
    rod(bag,brass,[0,.701,.241],[s*.121,.468,.387],.019)
    pearl(bag,s*.12,.464,.388,.055,peach)
  }
  moon(bag,cream,-.096,.274,.377,.131)
  star(bag,gold,.064,.34,.386,.057)
  for(let j=0;j<3;j++)star(bag,ice,.176+j*.083,.196+.076*j,.333-.036*j,.044)
}
function lantern(p,axis){
  const cage=axis(p,'Paper lantern',0,.127,0,(g,a)=>{g.rotation.y=.377*Math.cos(a)})
  ring(cage,gold,0,.932,0,.141,.024)
  for(const s of pair)rod(p,wood,[s*.407,.018,0],[s*.407,.966,0],.044)
  bar(p,wood,[-.527,1.069,0],[.527,1.069,0],.085)
  ball(cage,ruby,0,.549,0,.31,.393,.311,22)
  for(let j=-3;j<=3;j++){
    const r=.313*Math.sqrt(1-(j*.103/.393)**2)
    ring(cage,j%2?gold:peach,0,.549+j*.103,0,r,.017,true,21)
  }
  for(const y of [.192,.906])cyl(cage,brass,0,y,0,.174,.074,.174,12)
  star(cage,cream,0,.541,.325,.141)
  for(let j=-3;j<=3;j++){
    const ribbon=axis(cage,'Tassel '+j,j*.036,.214,0,(g,a)=>{g.rotation.z=.271*Math.sin(a*2+.49*j)})
    cyl(ribbon,j%2?peach:gold,0,-.147,0,.017,.268,.022,6)
  }
}
function sail(p,axis){
  cyl(p,brass,0,.11,0,.202,.182,.272,18)
  cyl(p,wood,0,.619,0,.029,1.129,.046,10)
  star(p,gold,0,1.115,0,.114)
  for(const s of pair){
    const wing=axis(p,'Reef '+s,0,.099,0,(g,a)=>{g.rotation.y=-s*(.428+.407*Math.cos(a))})
    flat(wing,s<0?lake:cream,[[s*.062,.941],[s*.58,.131],[s*.062,.066]],.051,.011)
    for(let i=1;i<=4;i++)rod(wing,s<0?ice:peach,[s*.068,.873-i*.156,.066],[s*(.079+i*.107),.856-.17*i,.066],.012)
    rod(wing,brass,[.044*s,1,0],[.592*s,.107,0],.021)
  }
}
function dock(p,axis){
  for(const s of pair){
    cyl(p,wood,.362*s,.294,0,.047,.589,.061)
    rod(p,brass,[.362*s,.04,-.17],[.362*s,.04,.198],.059)
  }
  tile(p,navy,0,.593,0,1.049,.631,.114,.091)
  tile(p,cream,0,.588,.069,.955,.525,.04,.056)
  for(let j=-1;j<=1;j++){
    disc(p,[red,lake,fern][j+1],-.369,.583+j*.144,.107,.036,.034)
    box(p,navy,-.107,.583+j*.144,.113,.362,.024,.026)
    for(let i=0;i<3;i++)box(p,brass,.194+i*.084,.583+j*.144,.117,.039,.073,.029)
  }
  const clock=group(p,0,.966,.027)
  disc(clock,ruby,0,0,0,.243,.156)
  disc(clock,milk,0,0,.086,.193,.031)
  const hand=axis(clock,'Tide clock',0,0,.117,(g,a)=>{g.rotation.z=-a})
  box(hand,navy,0,.063,.025,.032,.144,.024)
  box(clock,navy,-.05,0,.116,.11,.032,.018)
  pearl(clock,0,0,.164,.03,peach)
}
function water(p,axis){
  // A short high-level flume feeds the far side of an overshot wheel.
  // The rim runs between the two bearings. Its buckets never hit the flume.
  const groupBase=group(p,0,.032,0);groupBase.scale.z=.484
  cyl(groupBase,wood,0,0,0,.603,.069,.552,40)
  cyl(groupBase,0x167b95,0,.045,0,.561,.031,.581,40)
  ring(groupBase,brass,0,.036,0,.579,.018,true,40)
  for(const s of pair){
    bar(p,wood,[-.431,.046,.102*s],[-.431,.93,.102*s],.066)
    bar(p,wood,[-.431,.456,.102*s],[-.208,.89,.102*s],.043)
    for(const y of [.161,.784])box(p,brass,-.431,y,.102*s,.081,.057,.08)
  }
  const line=group(p,-.124,.982,0)
  line.rotation.z=-.132
  box(line,wood,0,0,0,.845,.062,.299)
  box(line,lake,0,.039,0,.864,.03,.241)
  for(const s of pair){
    box(line,0xba6f42,0,.046,s*.141,.862,.125,.037)
    for(const x of [-.334,-.24,.331])pearl(line,x,.052,s*.157,.028,brass)
    box(line,brass,.409,.041,s*.141,.041,.164,.052)
  }
  for(const x of [-.265,-.076,.112])box(line,ice,x,.061,.013,.10,.017,.025)
  const turn=axis(p,'Channel wheel',.19,.473,0,(g,a)=>{g.rotation.z=-a})
  for(const s of pair){
    ring(turn,wood,0,0,s*.098,.291,.032,false,40)
    ring(turn,brass,0,0,s*.118,.316,.013,false,40)
    for(const dx of [-1,1])
      rod(p,wood,[.19+dx*.121,.059,s*.181],[.19,.471,s*.181],.031,.027)
    disc(p,umber,.19,.47,s*.179,.078,.067,20)
    disc(p,gold,.19,.47,s*.218,.048,.027,20)
  }
  // The bearing is stationary. The axle and the pin in the hub turn.
  disc(turn,brass,0,0,0,.03,.498,18)
  disc(turn,peach,0,0,0,.096,.223,22)
  disc(turn,navy,0,0,.125,.067,.029)
  each(10,(x,y,i,a)=>{
    rod(turn,0xb9743d,[0,0,0],[x*.313,y*.313,0],.027,.02)
    const rim=group(turn);rim.rotation.z=-a
    box(rim,i%2?lake:fern,0,.312,0,.083,.047,.187)
    box(rim,i%2?0x29938b:0x3ca893,.033,.335,0,.024,.057,.192).rotation.z=-.32
    pearl(rim,0,.291,.124,.017,gold)
  })
  for(const s of pair)ball(p,ice,.461,.098,.079*s,.063,.024,.028)
  for(let i=0;i<3;i++)ball(p,[cream,lake,ice][i],-.568+i*.105,1.102-i*.029,0,.058)
  cord(p,0x53cee5,[[.26,.977,0],[.329,.946,0],[.364,.892,0],[.363,.836,0]],.027,10)
  pearl(p,.364,.826,0,.04,ice)
}
function mill(p,axis){
  tabletop(p,.799,.552,.209,sea)
  const rim=group(p,0,.379,0)
  cyl(rim,navy,0,0,0,.419,.171,.456,28)
  ring(rim,brass,0,.057,0,.414,.031,true,28)
  const disc=axis(p,'Millstone',0,.568,0,(g,a)=>{g.rotation.y=-a})
  cyl(disc,lilac,0,0,0,.411,.157,.411,26)
  each(16,(x,z,j,a)=>box(disc,milk,.399*x,0,.399*z,.044,.083,.034,a))
  ring(disc,navy,0,.083,0,.271,.022,true,26)
  cyl(disc,wood,.316,.203,0,.039,.231)
  ball(disc,gold,.316,.326,0,.07)
  cyl(disc,brass,0,.183,0,.158,.189,.087)
  cyl(disc,umber,0,.276,0,.143,.025)
  for(let j=-1;j<=1;j++)ball(disc,cream,j*.056,.301,0,.044)
}
export function woodshop(k,p,axis) {
  switch(k){
  case 'squall':case 'detour':{
    const moving=k==='squall'
    yolk(p,1.114)
    for(const i of pair){
      const hub=moving?axis(p,'Wind vane '+i,0,.635+.178*i,0,(g,a)=>{g.rotation.y=i*.765*Math.sin(a+.441*i)}):group(p,0,.655+.188*i,0)
      arrow(hub,0,0,.059,i,i>0?peach:lake)
      if(moving)ring(hub,brass,0,.114,0,.064,.02,true,12)
    }
    if(moving)star(p,gold,0,1.116,.043,.146)
    else {
      for(const j of pair)green(p,.21*j,.014,.121,.351,-.417*j)
      blossom(p,-.128,.297,.103,.134)
    }
    return
  }
  case 'heat':return awning(p,axis)
  case 'waxing':return spoon(p,axis)
  case 'hush':return cushion(p)
  case 'festival':return lantern(p,axis)
  case 'voyage':return sail(p,axis)
  case 'return':return dock(p,axis)
  case 'river':return water(p,axis)
  case 'tool':return mill(p,axis)
  case 'mending':{
    tabletop(p,.962,.628,.329,fern)
    box(p,navy,0,.437,0,.714,.089,.439)
    cyl(p,lake,-.24,.673,0,.093,.442,.112,14)
    tile(p,lake,-.024,.914,0,.694,.21,.242,.073)
    disc(p,brass,-.241,.908,.123,.113,.046)
    cyl(p,peach,.228,.841,0,.106,.207)
    const pin=axis(p,'Needle',.228,.68,0,(g,a)=>{g.position.y=.664+.079*Math.sin(a*6)})
    cyl(pin,navy,0,0,0,.022,.242)
    cyl(p,ruby,-.104,1.102,0,.059,.155)
    for(const h of [1.026,1.172])cyl(p,wood,-.104,h,0,.079,.03)
    const fabric=group(p,.116,.392,.303)
    for(let j=-1;j<=1;j++){
      box(fabric,j===0?gold:rose,j*.142,0,0,.144,.169,.026)
      star(fabric,cream,j*.142,0,.018,.047,4)
    }
    return
  }
  case 'relay':{
    cyl(p,wood,-.25,.536,0,.064,1.077,.069)
    rod(p,brass,[-.259,.713,.014],[.052,.999,0],.026)
    box(p,navy,0,1.03,0,.81,.09,.103)
    const handle=axis(p,'Handover',.163,.974,0,(g,a)=>{g.rotation.z=.281*Math.sin(3*a)})
    bell(handle,0,0,0,.471)
    rod(handle,brass,[0,-.302,0],[0,-.751,0],.023)
    ring(handle,ruby,0,-.731,0,.096,.029)
    for(const i of pair)ball(handle,i===1?ice:peach,.091*i,-.453,0,.123,.068,.041).rotation.z=.506*i
    return
  }
  case 'contest':{
    const g=group(p,0,.537,0)
    disc(g,navy,0,0,0,.438,.291,32)
    disc(g,cream,0,0,.142,.39,.062,32)
    ring(g,gold,0,0,.173,.409,.031,false,36)
    each(12,(x,y,i,a)=>box(g,lake,x*.313,y*.313,.177,.019,i%3?.053:.093,.02).rotation.z=-a)
    const hand=axis(g,'Stopwatch',0,0,.197,(g,a)=>{g.rotation.z=-a})
    rod(hand,red,[0,0,0],[0,.288,0],.028,.009)
    pearl(g,0,0,.221,.06,red)
    const top=axis(g,'Lid',0,.429,.178,(g,a)=>{g.rotation.x=-1.194-.954*Math.cos(a)})
    disc(top,lake,0,-.227,0,.224,.081)
    star(top,gold,0,-.237,-.053,.153)
    for(const i of pair)ball(g,wood,.233*i,-.389,0,.108,.166,.144).rotation.z=i*.546
    return
  }
  case 'cabin':{
    for(const i of pair)box(p,wood,i*.363,.374,0,.077,.733,.079)
    tile(p,fern,0,.544,0,.972,.664,.167,.082)
    tile(p,cream,0,.545,.084,.823,.51,.028,.057)
    for(const i of pair)bar(p,i>0?peach:red,[0,1.117,.03],[i*.556,.823,.029],.142,.302)
    const door=tile(p,lake,0,.496,.119,.237,.346,.043,.073)
    pearl(door,.061,-.023,.032,.032,gold)
    for(const i of pair)disc(p,gold,.271*i,.599,.113,.074,.039)
    blossom(p,-.318,.278,.155,.131,milk)
    return
  }}
  throw Error('未登记的工坊物件 '+k)
}
