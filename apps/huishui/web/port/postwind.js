// Six travellers that come by air. Each part moves about a physical pin.
// The vane, pendulum and kite line can be played in isolation or in a scene.
import {group,ball,rod,ring,cyl,flat,moon,star,cord,cream,sea,gold,navy,red} from './form.js'
import {pair,each,disc,green,blossom,pearl,rose,milk,ruby,lilac,leaf,lake,fern,ice} from './enamel.js'
import {envelope,parcel,gaze,spool} from './postbag.js'
const blue=0x478dde,purple=0x533f8d,iris=0xb8a4e8

function messenger(n,axis) {
  ball(n,0x3a97b1,0,.043,0,.495,.618,.396,22)
  ball(n,cream,0,-.19,.084,.431,.398,.359,20)
  for(const s of pair){
    ball(n,milk,s*.174,.145,.321,.202,.226,.16,16)
    ball(n,navy,s*.166,.156,.457,.091,.123,.065,14)
    pearl(n,s*.166-.029,.203,.522,.035)
    ball(n,rose,s*.299,.033,.432,.068,.031,.028)
    const wing=axis(n,'Air post '+s,s*.392,.074,.01,(g,a)=>{g.rotation.z=s*(Math.sin(3*a)*.41-.086)})
    ball(wing,lake,.179*s,0,0,.271,.155,.157)
    for(let i=0;i<3;i++){
      const q=ball(wing,[lake,ice,blue][i],s*(.313+i*.047),i*.125-.074,0,.258+i*.045,.116,.117,12)
      q.rotation.z=s*(-.285+i*.297)
      ball(wing,cream,s*(.306+.038*i),-.036+i*.112,.123,.033)
    }
    ball(n,0xf3a535,.183*s,-.519,.122,.125,.072,.213)
  }
  ball(n,0xf19635,0,.014,.469,.098,.07,.101)
  // White sail insignia on a navy blue peaked cap.
  const hat=group(n,0,.536,.011)
  hat.rotation.z=-.089
  cyl(hat,navy,0,.104,0,.362,.155,.323,26)
  ball(hat,navy,0,.172,0,.38,.107,.389,20)
  ball(hat,sea,0,.041,.228,.335,.032,.327,20)
  ring(hat,gold,0,.101,0,.354,.019,true,28)
  disc(hat,ruby,0,.161,.379,.136,.026)
  flat(hat,milk,[[-.077,.122],[-.004,.225],[-.004,.122]],.015,.004).position.z=.397
  flat(hat,milk,[[.016,.122],[.016,.202],[.081,.122]],.015,.004).position.z=.397
  const letter=axis(n,'Sealed letter',0,-.154,.477,(g,a)=>{g.rotation.z=.094*Math.sin(a*2)})
  envelope(letter,0,-.166,0,.556)
  return 3.12
}
function owl(n,axis){
  const violet=0x7e63c3
  ball(n,purple,0,-.168,0,.463,.478,.38,18)
  ball(n,iris,0,-.225,.143,.352,.372,.272,16)
  for(const s of pair){
    const wing=axis(n,'Feather '+s,.376*s,-.02,.004,(g,a)=>{g.rotation.z=s*(.29*Math.cos(2*a)-.223)})
    for(let i=0;i<4;i++){
      const b=ball(wing,[purple,violet,lilac,iris][i],(.199+i*.089)*s,.126*i-.143,.024*i,.366,.134,.151,12)
      b.rotation.z=s*(-.513+i*.311)
      ball(wing,milk,(.258+i*.057)*s,i*.131-.15,.152+i*.023,.034)
    }
    ball(n,gold,s*.185,-.525,.202,.119,.094,.117)
  }
  const head=axis(n,'Night watch',0,.177,.035,(g,a)=>{
    g.rotation.z=.136*Math.sin(a)
    g.rotation.y=.223*Math.sin(2*a)
  })
  ball(head,violet,0,0,0,.577,.466,.432,22)
  for(const s of pair){
    const tip=group(head,s*.343,.252,-.006)
    tip.rotation.z=-s*.507
    cyl(tip,purple,0,.073,0,.019,.52,.185,12)
    ball(tip,iris,0,.056,.108,.105,.153,.064)
    ball(head,milk,s*.207,.014,.315,.281,.279,.159,16)
    disc(head,gold,s*.216,0,.456,.187,.028,24)
    disc(head,navy,s*.216,0,.472,.16,.023,24)
    moon(head,milk,s*.217-.016,.006,.498,.08,-.48)
    star(head,gold,s*.216+.067,.065,.503,.036,4)
    ball(head,rose,s*.329,-.164,.427,.056,.033,.035)
  }
  ball(head,0xf19d37,0,-.094,.463,.077,.109,.074)
  star(head,gold,0,.227,.454,.084,4)
  spool(n,0,-.413,.392,.71)
  return 3.86
}
function snowfall(n,axis) {
  for(let j=-1;j<=1;j++)ball(n,j===1?0xc6ebfe:milk,j*.349,-.351-j*j*.084,.014,.329,.248,.305,14)
  gaze(n,0,-.338,.296,.351)
  const wheel=axis(n,'Six icy branches',0,.188,-.052,(g,a)=>{g.rotation.z=-a})
  const cold=0x63b9ef
  each(6,(x,y,i,a)=>{
    const ray=group(wheel)
    ray.rotation.z=a
    rod(ray,i%2?ice:cold,[0,0,0],[0,.485,0],.064,.039,9)
    for(const s of pair)rod(ray,ice,[0,.255,0],[s*.145,.391,0],.038,.019)
    ball(ray,milk,0,.482,0,.081)
  })
  disc(wheel,blue,0,0,.059,.218,.136)
  ring(wheel,ice,0,0,.135,.198,.024)
  star(wheel,cream,0,0,.135,.146)
  for(const s of pair){
    const drop=axis(n,'Snowflake drop '+s,s*.367,-.489,.017,(g,a)=>{g.rotation.z=.196*Math.cos(2*a+.389*s)})
    rod(drop,ice,[0,0,0],[0,-.237,0],.017)
    star(drop,s<0?gold:cold,0,-.237,0,.078,4)
  }
  return 7.2
}
function kite(n,axis) {
  const frame=group(n,0,.183,0)
  frame.rotation.z=-.214
  for(const s of pair){
    flat(frame,s<0?0xea5340:gold,[[0,.536],[s*.531,.084],[0,-.051]],.032,.004)
    flat(frame,s<0?0xfb9756:0x35b9bc,[[0,-.063],[s*.522,.071],[0,-.487]],.033,.004)
    for(const a of [.543,-.493])rod(frame,cream,[0,a,.034],[s*.53,.074,.034],.02)
    const ribbon=axis(frame,'Side pompom '+s,s*.518,.074,0,(g,a)=>{g.rotation.z=.483*Math.sin(2*a+.527*s)})
    rod(ribbon,navy,[0,0,0],[0,-.167,0],.012)
    ball(ribbon,lake,0,-.183,0,.057)
    ball(ribbon,red,0,-.28,0,.045,.078,.045)
  }
  rod(frame,navy,[0,.56,0],[0,-.514,0],.017)
  star(frame,cream,0,.073,.076,.214)
  gaze(frame,0,.071,.119,.168)
  const knot=axis(frame,'Kite line',0,-.487,0,(g,a)=>{g.rotation.z=.35*Math.sin(a+.64)})
  cord(knot,navy,[[0,0,0],[.051,-.141,.014],[.238,-.241,.048],[.404,-.311,.03]],.014)
  for(const s of pair)ball(knot,ruby,s*.081,-.034,0,.09,.053,.035).rotation.z=.29*s
  parcel(knot,.414,-.431,.049,.313)
  return 3.58
}
function breeze(n,axis){
  // Lost under a maple seed. A tiny seedling learns to land.
  const mint=0x9ed970
  ball(n,fern,0,-.235,.02,.309,.34,.266,16)
  ball(n,0xffd789,0,-.207,.087,.285,.267,.244,18)
  gaze(n,0,-.186,.313,.303)
  for(const s of pair){
    rod(n,0xb27b43,[s*.353,.211,0],[s*.297,-.179,0],.018)
    ball(n,leaf,s*.299,-.187,.003,.063,.096,.073)
    ball(n,lake,s*.139,-.522,.057,.09,.114,.107)
    const leafWing=axis(n,'Seed wing '+s,0,.349,0,(g,a)=>{
      g.rotation.z=-s*(1.307+.173*Math.sin(2*a))
    })
    green(leafWing,0,-.025,0,.859,0,s<0?0x54a868:leaf)
    for(const j of [1,2,3]){
      rod(leafWing,mint,[0,.143*j,.1],[s*(.182-j*.01),.154*j+.095,.038],.016)
    }
    pearl(leafWing,s*.011,.733,.052,.046)
  }
  cyl(n,fern,0,.237,0,.022,.324,.048)
  green(n,-.005,.045,.049,.206,.842,mint)
  blossom(n,0,.412,.058,.168,rose)
  return 2.55
}
function lantern(n,axis){
  const coral=0xe75242
  ring(n,navy,0,.588,0,.138,.035)
  ball(n,coral,0,.046,0,.481,.526,.467,24)
  for(let i=-2;i<=2;i++){
    const r=.479*Math.sqrt(1-.154*i*i)
    ring(n,i===0?gold:0xffb760,0,.047+i*.204,0,r,.014,true,28)
  }
  each(8,(x,z)=>{
    const points=[]
    for(let j=-3;j<=3;j++){
      const h=j*.142,r=Math.sqrt(1-(h/.527)**2)
      points.push([x*.482*r,h+.046,z*.47*r])
    }
    cord(n,gold,points,.013,8)
  })
  for(const s of pair){
    cyl(n,navy,0,.046+s*.48,0,.248,.118,.245,20)
    ring(n,gold,0,.046+s*.501,0,.244,.018,true,24)
  }
  disc(n,lake,0,.059,.451,.191,.062)
  ring(n,cream,0,.059,.49,.191,.019)
  moon(n,gold,0,.062,.491,.131)
  star(n,cream,.074,.11,.507,.046,4)
  const brush=axis(n,'Red tassel',0,-.462,0,(g,a)=>{
    g.rotation.z=.273*Math.sin(a)
    g.rotation.x=.101*Math.cos(a)
  })
  ball(brush,gold,0,-.087,0,.103)
  ball(brush,red,0,-.191,0,.062)
  for(let j=-3;j<=3;j++)rod(brush,j%2?red:coral,[j*.012,-.197,0],[j*.038,-.392+.008*Math.abs(j),0],.017,.022)
  return 2.82
}
export const postWind={mail:messenger,owl,flake:snowfall,chute:kite,leaf:breeze,lantern}
