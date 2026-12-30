// A second life for both sketches. The wrapper carries the two stamped
// drawings; mounting a miniature here never changes either inventory.
import {T,group,bar,ball,grid,ring,box,cord,lathe,brass,gold,cream,red,navy,merge} from './form.js'
import {models} from './folds.js'
import {disc} from './enamel.js'
import {painted} from './enamelpin.js'
import {setPiece} from './stand.js'
import {miniature} from './crafts.js'

const blush=0xdb5737,pale=0xffedce,ink=0x572c31,rust=0xab422d
const sides=[-1,1]
function rosette(g,paper,x,y,z,pool){
  const q=group(g,x,y,z),hue=models[paper.field].hue
  q.rotation.z=x*.246
  disc(q,ink,0,0,0,.202,.041,30)
  disc(q,gold,0,0,.024,.196,.031,30)
  disc(q,pale,0,0,.04,.167,.018,30)
  ring(q,hue,0,0,.048,.183,.009,false,30)
  painted(q,paper,0,0,.052,.308,pool)
}
function bow(g,s){
  const rim=new T.CubicBezierCurve3(new T.Vector3(0,0,.017),new T.Vector3(.281*s,.257,0),
    new T.Vector3(.272*s,-.126,.111),new T.Vector3(.019*s,-.014,.05))
  const fn=(u,v)=>{
    const a=rim.getPoint(u)
    return [a.x,a.y+.076*(v-.5)*Math.sin(Math.PI*u),a.z+.067*(v-.5)*Math.cos(Math.PI*u)]
  }
  grid(g,red,19,3,fn)
  grid(g,red,19,3,fn,true)
  cord(g,gold,[0,.2,.4,.6,.8,1].map(u=>fn(u,.983)),.004,16)
}
export function littleParcel(g,page,pool){
  const {a,b}=page.parcel
  const base=group(g)
  box(base,ink,0,.045,0,1.174,.086,.808)
  box(base,gold,0,.103,0,1.169,.043,.798)
  box(base,blush,0,.275,0,1.141,.353,.787)
  box(base,pale,0,.38,0,1.157,.214,.802)
  box(base,rust,0,.445,0,1.205,.113,.844)
  box(base,gold,0,.412,0,1.209,.023,.852)
  box(base,cream,0,.515,0,1.196,.039,.827)
  for(const s of sides){
    box(base,rust,.316*s,.254,.383,.165,.423,.076)
    box(base,gold,.316*s,.354,.41,.109,.367,.05)
    box(base,red,.316*s,.499,0,.166,.09,.85)
    const flap=group(base,s*.563,.438,0)
    flap.rotation.z=-s*.503
    box(flap,pale,0,.134,0,.032,.267,.712)
    for(let i=0;i<4;i++)ball(flap,blush,0,.26,.172*i-.253,.024)
    rosette(base,s<0?a:b,s*.333,.243,.464,pool)
  }
  box(base,pale,0,.549,0,1.072,.049,.722)
  const clip=group(base,0,.39,.455)
  for(const s of sides){
    bar(clip,rust,[0,-.003,.06],[s*.085,-.18,.11],.055)
    bow(clip,s)
  }
  ball(clip,red,0,0,.064,.064,.058,.041)
  ball(clip,gold,0,.007,.091,.035)
  merge(base)
  setPiece(g,0,.57351,0,-.026,.94,.718,.659,q=>miniature(q,page.product,b),[])
}
export function china(g,page,m){
  lathe(g,navy,0,0,0,[[0,.013],[.343,.013],[.419,.021],[.524,.077],[.545,.136],[.484,.137],[.409,.084],[0,.046]],40)
  ring(g,brass,0,.134,0,.525,.019,true,40)
  lathe(g,cream,0,.019,0,[[0,.011],[.342,.023],[.493,.125],[.417,.121],[.338,.069],[0,.069]],40)
  ring(g,blush,0,.103,0,.342,.012,true,36)
  for(let j=0;j<13;j++)ball(g,red,.435*Math.cos(j*6.283/13),.138,.435*Math.sin(j*6.283/13),.014)
  setPiece(g,0,.089,0,.062,.663,.573,.574,q=>miniature(q,page.product,m),[])
  merge(g)
}
