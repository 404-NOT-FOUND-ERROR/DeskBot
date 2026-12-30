// The striped awning only goes up when both sellers actually make it.
// Both the market square and its little stage carry the same drawing.
import {T,pi,group,ball,cyl,lathe,flat,box,star,rod,ring,merge,shade,brass,wood,gold,red,navy} from './form.js'
import {painted} from './enamelpin.js'
import {disc} from './enamel.js'

const silk=0xffefcf,ochre=0xe99044,timber=0x754335
const hues={baker:0xe95f46,maker:0x20a3a1,sky:0x6376ba,botany:0x71a94c}
export function medallion(g,m,pool,x,y,z,r){
  const p=group(g,x,y,z)
  p.scale.setScalar(r)
  disc(p,timber,0,0,-.157,1.042,.32,48)
  disc(p,gold,0,0,.041,1.06,.187,48)
  disc(p,silk,0,0,.146,.897,.16,48)
  ring(p,brass,0,0,.213,.879,.041,false,40)
  painted(p,m,0,0,.237,1.902,pool)
  return p
}
function bells(g,ticks,x,y,z,s){
  const a=group(g,x,y,z)
  ring(a,brass,0,-.04,0,.049,.011)
  ball(a,red,0,-.09,0,.03)
  lathe(a,gold,0,-.093,0,[[0,.009],[.044,0],[.058,-.044],[.067,-.117],[.084,-.131],[.084,-.15],
    [.067,-.151],[.054,-.119],[.041,-.049],[0,-.048]],24)
  ball(a,brass,0,-.239,0,.03)
  rod(a,navy,[0,-.199,0],[0,-.296,0],.006)
  box(a,silk,0,-.366,0,.103,.162,.016)
  star(a,red,0,-.364,.011,.042,4)
  merge(a)
  a.userData.loose=true
  ticks.push(t=>{
    const u=t*2.82+.67*s
    a.rotation.z=.106*Math.sin(u)+.041*Math.cos(.71*t)
    a.rotation.x=.043*Math.sin(u*.82)
  })
}
export function awning(g,m,pool,ticks){
  const tint=hues[m.field]||hues.maker
  const x=2.06,z=-.594
  for(const s of [-1,1]){
    const u=1.954*s
    cyl(g,wood,u,1.531,z,.047,3.05,.059)
    cyl(g,timber,u,.208,z,.079,.408,.084)
    for(const y of [.072,.391,2.693,3.035])cyl(g,gold,u,y,z,.091,.061,.091,18)
    ball(g,gold,u,3.115,z,.077)
    rod(g,timber,[u,2.388,z],[u,2.748,.25],.027)
    rod(g,timber,[u,2.584,z],[u-s*.417,3.012,z],.024)
    ball(g,brass,x*s,2.75,.249,.066)
    rod(g,brass,[u,2.734,.254],[s*1.926,2.66,.374],.022)
    bells(g,ticks,s*1.926,2.661,.374,s)
  }
  for(const [y,w]of [[3.01,z],[2.748,.25]])rod(g,wood,[-x,y,w],[x,y,w],.047)
  const w=2*x/13
  for(let j=0;j<13;j++){
    const c=j%2?silk:tint
    const a=new T.Shape()
    a.moveTo(.629,3.013)
    a.bezierCurveTo(.298,2.824,.133,2.782,-.27,2.768)
    a.lineTo(-.27,2.821)
    a.bezierCurveTo(.133,2.832,.291,2.878,.629,3.077)
    a.closePath()
    const stripe=flat(g,c,a,w-.002,.002)
    stripe.position.x=-x+j*w+.001
    stripe.rotation.y=pi/2
    const b=new T.Shape()
    b.moveTo(-w/2,0)
    b.lineTo(-w/2,-.124)
    b.bezierCurveTo(-w*.49,-.326,w*.49,-.326,w/2,-.124)
    b.lineTo(w/2,0)
    b.closePath()
    const pleat=flat(g,c,b,.033,.003)
    const cx=(j-6)*w
    pleat.position.set(cx,2.817,.259)
    ball(g,j%2?ochre:silk,cx,2.637,.296,.027,.027,.012)
  }
  for(const s of [-1,1]){
    const p=group(g,0,2.814,.311)
    for(let i=0;i<4;i++){
      ball(p,gold,s*(.36+i*.088),.016,.043,.017)
      if(i%2===0)star(p,red,s*(.38+i*.117),.064,.023,.041,4)
    }
    rod(p,timber,[0,0,-.013],[s*.688,0,-.013],.059)
    ball(p,brass,s*.706,0,-.019,.063)
  }
  medallion(g,m,pool,0,2.798,.385,.325)
}
// Empty stock is a pair of tea cups and room for a conversation.
// A missed meeting has a folded stool and no merchandise.
export function foldedStool(g){
    for(const s of [-1,1]){
      for(const r of [-1,1])rod(g,r>0?wood:timber,[s*.41,0,r*.296],[s*.41,.546,-r*.26],.039)
      ball(g,gold,s*.45,.28,0,.051)
    }
    for(let i=0;i<4;i++)box(g,shade(ochre,1-i*.063),0,.56,.136*(i-1.5),.953,.07,.126)
    box(g,silk,0,.62,0,.44,.048,.33)
    disc(g,red,0,.633,.165,.055,.017)
    merge(g)
}
