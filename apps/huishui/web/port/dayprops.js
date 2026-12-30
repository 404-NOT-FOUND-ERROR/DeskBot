// Everyday entries in the two-letter reader. Use a notebook before the
// first item exists. A pair of cups marks a meeting, not a sale.
import {T,pi,mesh,group,rod,box,cyl,ball,lathe,ring,star,moon,cord,canvasTexture,
  merge,red,wood,cream,navy,gold,brass} from './form.js'
import {disc} from './enamel.js'
import {pencil} from './sketchpad.js'
const blue=0x20666b,celadon=0x72beb1,honey=0xf5ac4a,paper=0xfff2d2
const black=0x483443,ink=0x813e2d
function board(g,key,pool,mark){
  const frame=group(g,0,.139,0)
  // An easel with two forward feet, rear support and a brass pencil tray.
  for(const s of [-1,1]){
    rod(frame,ink,[.34*s,-.139,.151],[.268*s,.897,-.044],.038)
    ball(frame,brass,.34*s,-.123,.151,.051,.022,.058)
  }
  rod(frame,wood,[0,-.126,-.363],[0,.887,-.064],.04)
  rod(frame,wood,[-.286,.822,-.054],[.286,.822,-.054],.031)
  ball(frame,brass,0,-.124,-.363,.051,.021,.051)
  const tilt=group(frame,0,.018,.167)
  tilt.rotation.x=-.207
  box(tilt,blue,0,.546,0,1.016,1.137,.102)
  box(tilt,brass,0,.546,.046,.984,1.114,.017)
  box(tilt,0xebcb8a,0,.55,.061,.966,1.091,.026)
  box(tilt,paper,0,.55,.078,.94,1.039,.014)
  if(typeof Path2D!=='undefined'){
    const map=canvasTexture(512,512,c=>pencil(c,key,mark))
    const mat=new T.MeshLambertMaterial({map})
    mesh(tilt,new T.PlaneGeometry(.929,.929),mat,0,.553,.087)
    pool.push(mat,map)
  }else star(tilt,honey,0,.55,.087,.282)
  for(let j=-2;j<=2;j++){
    ring(tilt,ink,.172*j,1.075,.059,.071,.018,false,16).rotation.y=pi/2
    disc(tilt,brass,.172*j,1.015,.084,.035,.013,14)
  }
  box(tilt,ink,0,-.016,.124,1.069,.068,.308)
  const pin=group(tilt,0,.065,.178)
  pin.rotation.z=-pi/2
  cyl(pin,honey,0,0,0,.046,.593,.046,7)
  cyl(pin,red,0,.354,0,.045,.111)
  cyl(pin,brass,0,.313,0,.049,.054)
  cyl(pin,0xe6a85f,0,-.352,0,.046,.114,.013)
  cyl(pin,black,0,-.414,0,.021,.051,0)
}
function table(g,a,b){
  const two=b!=null
  const board=group(g)
  board.scale.x=two?1.581:1
  cyl(board,wood,0,.047,0,.48,.094,.426,40)
  ring(board,honey,0,.096,0,.453,.023,true,40)
  cyl(board,cream,0,.097,0,.41,.012,.408,40)
  for(const [i,c] of (two?[a,b]:[a]).entries()){
    const s=i?1:-1
    const mug=group(g,two?.307*s:0,.103,0,i?-.181:.132)
    if(!two)mug.scale.setScalar(1.14)
    lathe(mug,c,0,0,0,[[0,0],[.135,0],[.146,.023],[.148,.046],[.215,.092],[.238,.192],[.257,.379],[.242,.391],[.217,.388],[.213,.287],[0,.274]],32)
    ring(mug,brass,0,.387,0,.239,.017,true,32)
    ring(mug,cream,0,.338,0,.249,.023,true,32)
    ring(mug,c,s*.252,.216,0,.109,.038)
    cyl(mug,0xa45322,0,.351,0,.224,.006,.217,32)
    star(mug,paper,0,.18,.232,.086)
    ball(mug,honey,.079,.355,.097,.064,.008,.019)
  }
}
function night(g){
  moon(g,honey,-.055,.518,.013,.459,-.422)
  for(const [x,y,r] of [[-.23,.193,.172],[.266,.158,.139],[.045,.228,.201]])
    ball(g,paper,x,y,.086,r*1.329,r,r*.839,20)
  cyl(g,blue,0,.035,0,.331,.07,.297,40)
  rod(g,brass,[.075,.12,-.065],[.34,.739,-.022],.016)
  star(g,gold,.327,.706,-.046,.162)
  disc(g,brass,.341,.71,-.011,.032,.017,16)
  cord(g,ink,[[-.436,.599,.087],[-.396,.578,.089],[-.355,.599,.086]],.014,12)
}
function errands(g,trip){
  const hue=trip?0xad5430:0xc48442
  box(g,hue,0,.358,0,.973,.681,.596)
  box(g,trip?red:honey,0,.585,0,1.021,.207,.618)
  box(g,wood,0,.053,0,1.001,.103,.606)
  for(const s of [-1,1]){
    box(g,trip?0x72302c:blue,.305*s,.366,0,.078,.691,.634)
    box(g,brass,.305*s,.485,.318,.131,.137,.045)
    box(g,wood,.305*s,.485,.344,.066,.078,.011)
  }
  if(trip){
    rod(g,wood,[-.169,.839,0],[.169,.839,0],.046)
    for(const s of [-1,1])rod(g,brass,[.151*s,.682,0],[.151*s,.839,0],.032)
    disc(g,cream,0,.344,.31,.162,.036,20)
    star(g,blue,0,.344,.332,.114,4)
  }else{
    const tag=group(g,-.017,.296,.309)
    tag.rotation.z=.09
    box(tag,paper,0,0,0,.431,.291,.017)
    for(const s of [-1,1])rod(tag,ink,[0,-.039,.011],[s*.197,.127,.011],.016)
    disc(tag,red,0,-.022,.031,.063,.025,16)
    for(const s of [-1,1])cord(g,blue,[[0,.691,0],[s*.155,.844,.017],[s*.244,.783,.052],[0,.701,.071]],.027)
    ball(g,blue,0,.72,.045,.064)
  }
}
export function dayProp(g,page,pool,mark) {
  const a=page.action
  if(page.sketch)board(g,page.sketch,pool,page.stage==='plan'?mark:null)
  else if(page.cast.length===2)table(g,blue,red)
  else if(a==='sleep')night(g)
  else if(['eat','rest','stopBy'].includes(a))table(g,blue)
  else if(['depart','excursion','returning','pioneer'].includes(a))errands(g,true)
  else if(['trade','buy','sell','deliver','ask','secure','reserve','share','offer','build','home'].includes(a))errands(g,false)
  else return false
  merge(g)
  return true
}
