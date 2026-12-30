// The harbour and the inland route. A brass rim, a red seal and enamel
// highlights tie the different crafts together without sharing silhouettes.
import {group,pi,ball,rod,ring,box,cyl,lathe,flat,moon,star,cord,cream,sea,brass,gold,navy,red,wood} from './form.js'
import {each,pair,disc,pearl,green,blossom,tile,rose,milk,fern,leaf,lake,ice,ruby,peach} from './enamel.js'
import {wax,parcel,gaze,spray} from './postbag.js'
const blue=0x458cde,pool=0x7edbdd,seaFoam=0xc6faff
function cloud(n,axis){
  // The red-roof post office is visible from either bank.
  ball(n,blue,0,0,.027,.893,.641,.685,28)
  ball(n,seaFoam,-.03,-.239,.06,.827,.411,.657,24)
  const tail=axis(n,'Flukes',.749,.012,-.16,(g,a)=>{
    g.rotation.z=.429+.196*Math.sin(2*a)
    g.rotation.x=.23*Math.cos(2*a)
  })
  ball(tail,blue,.066,0,0,.476,.203,.23,16)
  for(const s of pair){
    ball(tail,0x55c4d2,.489,.028,s*.18,.29,.116,.264,14).rotation.y=-s*.747
    const fin=axis(n,'Flipper '+s,.519,-.136,s*.411,(g,a)=>{g.rotation.x=s*(.451+.234*Math.sin(2*a-.687))})
    ball(fin,blue,.076,0,.206*s,.215,.12,.364,16).rotation.y=s*.451
    for(let j=0;j<3;j++)ball(n,0x83cefa,.307+j*.113,.013+j*.077,(.644-j*.071)*s,.044-j*.005)
  }
  const mask=group(n,-.279,-.073,.643,-.312)
  gaze(mask,0,0,.04,.526)
  const house=group(n,-.06,.556,0)
  box(house,0xffde8c,0,.152,0,.643,.396,.495)
  flat(house,0xffde8c,[[-.317,.329],[0,.607],[.317,.329]],.485,.012).position.z=-.249
  for(const s of pair){
    box(house,red,.192*s,.46,0,.534,.077,.679).rotation.z=-.724*s
    disc(house,lake,.178*s,.184,.253,.074,.021)
    ring(house,milk,.178*s,.184,.271,.068,.01)
    box(house,sea,.329*s,.188,.04,.024,.152,.213)
    box(house,milk,.341*s,.19,.042,.013,.156,.02)
    box(house,milk,.341*s,.19,.042,.013,.023,.221)
  }
  tile(house,navy,0,.149,.252,.176,.288,.032,.061)
  pearl(house,.042,.116,.277,.021,gold)
  disc(house,lake,0,.398,.25,.094,.022)
  star(house,gold,0,.397,.271,.067)
  const mast=group(house,.283,.448,-.188)
  rod(mast,navy,[0,0,0],[0,.351,0],.016)
  ball(mast,gold,0,.36,0,.033)
  const pennant=axis(mast,'Home port',0,.312,0,(g,a)=>{g.rotation.y=-.134+.352*Math.sin(3*a)})
  flat(pennant,red,[[0,0],[.27,-.067],[0,-.121]],.016,.006)
  n.rotation.y=-.186
  return 4.74
}
function ship(n,axis){
  // A low cargo tug with a paddlewheel and a sack on the afterdeck.
  const hull=axis(n,'Steamboat',0,0,0,(g,a)=>{
    g.rotation.z=.06*Math.cos(a*2)
    g.position.y=.032*Math.sin(2*a)
  })
  flat(hull,navy,[[-.786,-.085],[-.588,-.368],[.53,-.368],[.688,-.13],[.688,-.072]],.578,.029).position.z=-.293
  box(hull,red,-.035,-.052,0,1.521,.09,.661)
  box(hull,cream,-.054,.009,0,1.358,.045,.631)
  tile(hull,cream,.128,.192,0,.683,.36,.527,.044)
  box(hull,ruby,.124,.402,0,.81,.082,.598)
  for(const s of pair){
    for(const i of [-1,0,1]){
      tile(hull,sea,.122+i*.206,.222,.268*s,.16,.163,.022,.043)
      pearl(hull,.08+i*.206,.261,.281*s,.023,milk)
    }
    for(let i=0;i<3;i++)disc(hull,ice,.051+i*.177,-.192,.309*s,.048,.052,10)
    const wheel=axis(hull,'Paddles '+s,-.322,-.173,.347*s,(g,a)=>{g.rotation.z=a*2})
    disc(wheel,peach,0,0,0,.21,.082)
    ring(wheel,cream,0,0,.042*s,.153,.025)
    each(8,(u,v,i,a)=>box(wheel,red,u*.211,v*.211,0,.067,.084,.104).rotation.z=-a)
    disc(wheel,navy,0,0,.061*s,.073,.032)
    star(wheel,gold,0,0,.089*s,.052)
  }
  cyl(hull,navy,-.031,.546,0,.099,.26)
  cyl(hull,gold,-.031,.642,0,.112,.067)
  spray(hull,axis,-.027,.716,0,.598)
  parcel(hull,-.485,.132,0,.317)
  for(let i=-3;i<=3;i++)ball(n,i%2?pool:seaFoam,i*.211,-.445-.035*Math.cos(2*i),.014,.221,.101,.301)
  return 4
}
function train(n,axis){
  const dark=0x20384a
  box(n,red,.279,.021,0,.685,.626,.534)
  tile(n,navy,.274,.368,0,.871,.122,.721,.058)
  box(n,peach,.272,.296,0,.718,.038,.591)
  for(const s of pair){
    for(const i of pair){
      tile(n,cream,.278+i*.155,.117,.269*s,.259,.279,.025,.038)
      tile(n,lake,.278+i*.155,.116,.277*s,.216,.241,.036,.036)
      ball(n,ice,.234+i*.155,.143,.298*s,.015,.053,.01).rotation.z=-.426
    }
    disc(n,navy,.281,-.149,s*.298,.111,.057)
    star(n,gold,.281,-.149,.343*s,.082)
  }
  cyl(n,lake,-.347,-.036,0,.237,.543,.237,22).rotation.z=pi*.5
  for(const j of [-.152,-.473,-.604])cyl(n,gold,j,-.036,0,.247,.038,.247,20).rotation.z=pi*.5
  cyl(n,navy,-.616,-.037,0,.21,.075,.21,20).rotation.z=pi*.5
  ball(n,gold,-.686,-.041,0,.094,.122,.128)
  cyl(n,dark,-.422,.267,0,.105,.21,.083)
  cyl(n,red,-.422,.396,0,.137,.111,.112)
  ring(n,gold,-.422,.444,0,.13,.019,true)
  ball(n,brass,-.141,.206,0,.101,.098,.099)
  spray(n,axis,-.432,.515,0,.933)
  tile(n,red,-.031,-.251,0,1.484,.113,.619,.038)
  for(const s of pair){
    for(let i=-1;i<=1;i++){
      const shaft=axis(n,'Axle '+i+' '+s,.438*i-.027,-.375,.283*s,(g,a)=>{g.rotation.z=3*a})
      disc(shaft,dark,0,0,0,.195,.124,22)
      disc(shaft,red,0,0,.061*s,.144,.044)
      ring(shaft,cream,0,0,.081*s,.137,.014)
      each(6,(u,v,k,a)=>box(shaft,brass,.074*u,.074*v,.087*s,.023,.145,.013).rotation.z=-a)
      disc(shaft,gold,0,0,.099*s,.048,.031)
      pearl(shaft,0,.072,.121*s,.038)
    }
    const link=axis(n,'Coupling '+s,-.027,-.375,.408*s,(g,a)=>{
      g.position.x=-.027-.072*Math.sin(3*a)
      g.position.y=-.375+.072*Math.cos(3*a)
    })
    tile(link,cream,0,0,0,.936,.039,.026,.019)
    for(const j of [-1,0,1])disc(link,0xe5a142,.438*j,0,0,.032,.048,10)
  }
  parcel(n,.507,.51,-.037,.293)
  return 3.32
}

function bottle(n,axis){
  const vial=axis(n,'Buoy',0,0,0,(g,a)=>{g.rotation.z=-.269+.096*Math.sin(a)})
  lathe(vial,0x4ac6c4,0,-.562,0,[[0,.016],[.288,0],[.363,.094],[.363,.617],[.315,.772],
    [.173,.902],[.162,1.093],[0,1.095]],26)
  cyl(vial,wood,0,.595,0,.133,.23,.143)
  ring(vial,cream,0,.435,0,.189,.044,true)
  ring(vial,lake,0,-.416,0,.363,.024,true)
  ball(vial,seaFoam,-.238,-.041,.273,.038,.178,.043).rotation.z=-.061
  const knot=group(vial,.176,.446,.061)
  for(const s of pair){
    const b=ring(knot,red,.071*s,.039,.067,.067,.014)
    b.scale.x*=1.32;b.rotation.z=s*.633
  }
  cord(vial,cream,[[.163,.414,.1],[.204,.256,.208],[.106,.185,.33],[.075,.06,.371]],.014)
  tile(vial,milk,.067,-.062,.349,.331,.354,.042,.046).rotation.z=.058
  wax(vial,.067,-.065,.376,.325)
  for(let j=-2;j<=2;j++)ball(n,j%2?pool:seaFoam,j*.182,-.592+.062*Math.cos(2*j),.014,.176,.089,.283)
  for(const s of pair){
    const bubble=axis(n,'Bubble '+s,s*.439,0,0,(g,a)=>{
      g.position.y=-.106+.224*Math.sin(a*2+.689*s)
      g.position.x=s*(.444+.061*Math.cos(a*2+.779*s))
    })
    ball(bubble,ice,0,0,0,.063)
    pearl(bubble,-.015,.024,.053,.02)
  }
  return 3.83
}

function dew(n,axis){
  const bud=axis(n,'Rolling dew',0,-.09,0,(g,a)=>{
    g.position.x=.176*Math.sin(a)
    g.position.y=-.064-.033*Math.cos(2*a)
    g.rotation.z=-.319*Math.sin(a)
  })
  lathe(bud,0x6ecfeb,0,-.296,0,[[0,0],[.153,.026],[.263,.129],[.317,.272],
    [.283,.441],[.182,.592],[.081,.757],[.01,.889],[0,.893]],26)
  ball(bud,0xb9f2fa,-.117,.224,.215,.036,.087,.037).rotation.z=-.313
  pearl(bud,-.177,.113,.231,.025)
  gaze(bud,0,-.006,.298,.337)
  for(const s of pair){
    green(n,0,-.462,.012,.819,-s*1.187,s===1?fern:leaf)
    green(n,0,-.44,-.159,.548,-s*.944,fern).rotation.x=-.329
  }
  blossom(n,.048,-.432,.144,.138,rose)
  const small=axis(n,'Dew pearl',.369,.387,.048,(g,a)=>{g.position.y=.363+.086*Math.sin(2*a)})
  ball(small,ice,0,0,0,.09)
  pearl(small,-.026,.026,.082,.028)
  return 3.43
}
function pot(n,axis){
  const body=group(n,0,-.191,.034)
  lathe(body,peach,0,-.29,0,[[0,0],[.294,0],[.394,.072],[.491,.299],[.5,.432],[.429,.513],[0,.516]],24)
  ring(body,ruby,0,.239,0,.537,.068,true,26)
  ring(body,gold,0,.211,0,.539,.021,true,26)
  for(const s of pair){
    ring(body,navy,.541*s,.144,0,.124,.036)
    ball(body,brass,.475*s,.152,.061,.061)
  }
  moon(body,cream,0,.004,.492,.143,-.292)
  star(body,gold,.092,.055,.504,.064,4)
  const lid=axis(body,'Lid',-.464,.263,0,(g,a)=>{
    g.rotation.z=.014+.162*Math.pow(.5+.5*Math.sin(3*a),3)
  })
  ball(lid,ruby,.464,.056,0,.53,.134,.523,24)
  ring(lid,milk,.466,.074,0,.519,.017,true,26)
  cyl(lid,navy,.461,.179,0,.084,.149)
  ball(lid,gold,.461,.259,0,.141,.061,.143)
  spray(body,axis,.31,.397,.09,.844)
  for(let j=0;j<3;j++){
    const flame=axis(n,'Flame '+j,.164*j-.164,-.468,.003,(g,a)=>{
      g.rotation.z=.188*Math.sin(4*a+j)
      g.scale.y=.88+.114*Math.sin(4*a+j)
    })
    ball(flame,j===1?red:0xff8e3d,0,-.089,0,.088,.137,.139)
    ball(flame,gold,0,-.058,.111,.051,.078,.045)
  }
  return 3.47
}

export const postLine={whale:cloud,ferry:ship,bottle,dew,train,chimney:pot}
