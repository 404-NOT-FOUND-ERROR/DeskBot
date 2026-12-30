// The little observatory specialises in dials, charts and lamps.
import {group,ball,cyl,box,ring,cord,rod,bar,star,moon,pi,cream,brass,gold,wood,navy,sea,red} from './form.js'
import {each,pair,pearl,blossom,spark,bell,disc,book,tile,peach,milk,ice,lake,rose,lilac} from './enamel.js'

function beacon(p,axis){
  cyl(p,sea,0,.081,0,.377,.121,.438,16)
  cyl(p,milk,0,.389,0,.172,.57,.29,16)
  for(let i=0;i<2;i++){
    const r=.272-.063*i
    cyl(p,red,0,.239+.274*i,0,r-.025,.133,r+.009,16)
  }
  tile(p,navy,0,.174,.262,.137,.198,.056,.049)
  for(const s of pair)pearl(p,.116*s,.401,.202,.047,lake)
  cyl(p,brass,0,.709,0,.336,.086,.253,16)
  ring(p,gold,0,.759,0,.331,.024,true,22)
  const lens=axis(p,'Fresnel lens',0,.873,0,(q,a)=>{q.rotation.y=a})
  cyl(lens,ice,0,0,0,.211,.231,.211,12)
  for(const s of pair){
    disc(lens,gold,0,0,s*.197,.117,.058)
    ball(lens,milk,0,0,s*.229,.091,.09,.071)
  }
  each(8,(x,z)=>cyl(p,navy,x*.238,.879,z*.238,.014,.3))
  cyl(p,red,0,1.067,0,.05,.156,.341,16)
  ball(p,gold,0,1.162,0,.06)
  for(let j=-2;j<=2;j++)ball(p,j%2?ice:milk,j*.158,.111,.299,.129,.087,.118)
}
function lantern(p,axis){
  // The lamp itself is carried by an arch with a crescent counterweight.
  ring(p,wood,0,.585,-.106,.523,.037,false,32)
  cyl(p,navy,0,.058,0,.318,.083,.341,21)
  moon(p,gold,-.372,.93,.01,.184,-.519)
  const lamp=axis(p,'Hanging light',0,1.096,.031,(g,a)=>{g.rotation.z=.132*Math.sin(2*a)})
  ring(lamp,brass,0,-.056,-.051,.104,.027).rotation.y=pi/2
  cyl(lamp,navy,0,-.269,0,.083,.17,.356,10)
  cyl(lamp,gold,0,-.546,0,.219,.419,.229,10)
  for(const y of [-.334,-.792])cyl(lamp,brass,0,y,0,.272,.061,.293,12)
  each(6,(x,z)=>rod(lamp,wood,[x*.238,-.367,z*.238],[x*.238,-.777,z*.238],.017),.5)
  star(lamp,cream,0,-.551,.219,.103,4)
  ball(lamp,red,0,-.852,0,.079)
}
function library(p){
  box(p,wood,0,.05,0,1.118,.09,.598)
  box(p,brass,-.482,.451,0,.069,.742,.523)
  for(let i=-1;i<=1;i++){
    const h=.771+.127*Math.sin(i*2)
    const g=book(p,[lake,peach,navy][i+1],.095+i*.18,.088,.032,.166,h,.407)
    g.rotation.z=i===1?-.16:0
    box(g,brass,0,h*.636,.229,.124,.022,.036)
    star(g,milk,0,h*.484,.237,.047,4)
  }
  moon(p,gold,-.339,.486,.303,.347,-.376)
  star(p,milk,-.256,.573,.33,.084)
  const fl=blossom(p,.422,.164,.202,.145,rose)
  fl.rotation.y=.469
}
function chart(p,axis){
  const panel=group(p,0,.614,0)
  panel.rotation.x=-.267
  disc(panel,lilac,0,0,0,.544,.151,40)
  disc(panel,navy,0,0,.083,.496,.042,40)
  ring(panel,gold,0,0,.115,.503,.026,false,42)
  each(24,(x,y,i,a)=>{
    const b=box(panel,cream,x*.451,y*.451,.119,.014,i%3?.037:.077,.024)
    b.rotation.z=-a
  })
  for(let j=-2;j<=2;j++){
    const x=j*.152,y=Math.sin(j*2.742)*.174
    star(panel,j===1?gold:ice,x,y,.12,j===1?.082:.044,4)
    if(j<2)rod(panel,lake,[x,y,.117],[x+.152,Math.sin((j+1)*2.742)*.174,.117],.012)
  }
  const comet=axis(panel,'Comet',0,0,.168,(g,a)=>{g.rotation.z=-a})
  for(let i=0;i<9;i++)pearl(comet,.395*Math.sin(-i*.131),.395*Math.cos(i*.131),0,.046-i*.004,i%2?rose:ice)
  star(comet,gold,.054,.394,0,.12)
  for(const i of pair)rod(p,wood,[i*.308,0,-.156],[i*.309,.277,.031],.042)
  cyl(p,brass,0,.049,0,.355,.091,.363)
}
function telescope(p,axis){
  for(let i=-1;i<=1;i++){
    const z=i===0?.317:-.186
    rod(p,wood,[0,.665,0],[.372*i,.027,z],.051,.034)
    ball(p,brass,.372*i,.046,z,.061)
  }
  ball(p,brass,0,.671,0,.107)
  const tube=group(p,0,.751,0)
  tube.rotation.z=.41
  tube.rotation.y=-.497
  rod(tube,brass,[-.58,0,0],[.382,0,0],.079,.126,18)
  rod(tube,navy,[-.237,0,0],[.433,0,0],.124,.193,20)
  for(const x of [-.521,-.201,.304,.435]) {
    const r=x<-.3?.116:x<0?.157:.204
    rod(tube,gold,[x-.03,0,0],[x+.032,0,0],r,r,20)
  }
  ball(tube,ice,.444,0,0,.079,.178,.178)
  const cap=axis(tube,'Lens cover',.461,-.188,0,(g,a)=>{g.rotation.z=-.812+.766*Math.sin(a)})
  rod(cap,lake,[.061,.182,0],[.112,.182,0],.206,.206,16)
  const badge=star(cap,gold,.114,.182,0,.118)
  badge.rotation.y=pi/2
}
function twins(p,axis){
  for(const s of pair){
    rod(p,wood,[s*.339,.01,0],[s*.339,.959,0],.035)
    ring(p,brass,.319*s,.927,.02,.071,.022)
    cyl(p,brass,s*.339,.089,0,.06,.174)
    const g=axis(p,'Duty '+s,.25*s,.566,.057,(g,a)=>{g.position.x=s*(.242+.067*(1-Math.cos(a)))})
    tile(g,wood,0,0,0,.473,.615,.113)
    tile(g,s<0?lake:navy,0,0,.062,.408,.551,.037,.044)
    if(s>0)moon(g,gold,0,.029,.095,.145,-.628)
    else spark(g,0,.025,.09,.173)
    for(let j=-1;j<=1;j++)pearl(g,j*.089,-.187,.105,.025)
    cord(g,brass,[[-.15,.296,0],[0,.464,0],[.15,.296,0]],.014,7)
  }
  bar(p,peach,[-.551,1,.016],[.551,1,.016],.072)
  blossom(p,0,1.021,.079,.097,rose)
}
export function skybench(k,p,axis) {
  switch(k){
  case 'fog':return beacon(p,axis)
  case 'dark':return lantern(p,axis)
  case 'waning':return library(p)
  case 'comet':return chart(p,axis)
  case 'truce':return twins(p,axis)
  case 'discover':return telescope(p,axis)
  case 'magnet':{
    cyl(p,lake,0,.087,0,.326,.158,.392,21)
    cyl(p,brass,0,.573,0,.031,.857)
    ring(p,ice,0,.65,-.49,.523,.029,false,38)
    for(const i of pair)rod(p,brass,[i*.19,.113,-.199],[i*.24,.189,-.49],.029)
    const spindle=axis(p,'Chime rotor',0,.911,0,(g,a)=>{g.rotation.y=-a})
    each(6,(x,z,j)=>{
      rod(spindle,brass,[0,0,0],[.434*x,-.067,.434*z],.019)
      const d=.149+.112*(j%3),v=group(spindle,x*.413,-d,z*.413)
      rod(spindle,navy,[x*.413,-.064,z*.413],[x*.413,-d,z*.413],.012)
      bell(v,0,0,0,.287,[lake,peach,gold][j%3])
    })
    star(spindle,gold,0,.087,0,.171)
    return
  }}
  throw Error('未登记的观星台物件 '+k)
}
