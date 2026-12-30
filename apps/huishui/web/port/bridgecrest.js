// The load-bearing deck, footpaths and grades remain fixed. A local stream
// chooses the end fittings: a gilded weather vane, two pennants, a garland,
// or no portal for a clear sight line. All fittings are outboard of the rail.
import {pi,group,ball,box,cyl,rod,flat,star,ring,cord,wood,gold,brass,cream} from './form.js'
import {lantern} from './balustrade.js'
import {chance} from './basin.js'

export function crestFor(f,b){
  if(!f.survey?.regions.length)return 0
  const q=chance(f.survey.seed,'bridges/'+b.i)
  return Math.floor(q()*4)
}
function pennant(g,ink,trim,s,drop){
  // Give each flag a little depth and a contrasting swallow-tail.
  const h=group(g,0,-.137,0,-s*.166)
  box(h,gold,s*.347,.04,0,.832,.062,.073)
  ball(h,trim,s*.806,.044,0,.079)
  flat(h,ink,[[.104*s,.03],[.712*s,.03],[.712*s,-drop],[.385*s,-drop+.152],[.104*s,-drop]],.035,.005)
  star(h,cream,.416*s,-drop*.395,.039,.202,4)
  star(h,gold,.416*s,-drop*.395,-.044,.202,4)
}
export function crest(g,b,style,ink,glass){
  if(!style)return
  const {len,r,height}=b
  const at=style===3?.5:.073
  const z=at*len, y=height(z)
  const a=group(g,0,y,z)
  const high=style===3?3.548:style===2?2.853:2.525
  const spread=r+lantern+.094
  for(const s of [-1,1]){
    const xv=s*spread
    const p=group(a,xv,0,0)
    box(p,wood,0,(high-.3)*.5,0,.113,high+.3,.132)
    box(p,ink,-s*.192,-.152,0,.699,.222,.302)
    rod(p,brass,[-s*.316,-.101,0],[0,.671,0],.041)
    for(const t of [.38,1.77,high-.192,high])cyl(p,gold,0,t,0,.115,.081,.115,8)
    const top=group(p,0,high,0)
    if(style===1){
      ring(top,brass,0,.296,0,.262,.029,false,28)
      star(top,glass,0,.294,0,.193,4)
      ball(top,gold,0,.602,0,.071)
      box(top,ink,0,-.32,0,.21,.386,.192)
      ball(top,cream,0,-.303,.096,.055)
    }
    if(style===2){
      pennant(top,ink,brass,s,s<0?.918:1.031)
      cyl(top,gold,0,.119,0,.008,.337,.105,6)
    }
    if(style===3){
      ball(top,glass,0,.095,0,.179,.243,.179,10)
      cyl(top,ink,0,.299,0,.064,.158,.211,9)
      ball(top,gold,0,.387,0,.062)
    }
  }
  if(style===3){
    const h=high-.1
    const points=[]
    for(let j=-5;j<=5;j++){
      const x=j*.2,k=h-.422*(1-x*x)
      points.push([x*spread,k,0])
      if(j%2===0){
        const t=group(a,x*spread,k,0)
        cyl(t,brass,0,-.071,0,.031,.132,.031,7)
        const wide=j===0?.192:.123
        ball(t,j%4===0?glass:ink,0,-.23,0,wide,wide*1.184,wide,10)
        for(const c of [-1,1])cyl(t,c>0?ink:gold,0,-.23+c*wide,0,wide*.638,.057,wide*.639,8)
        if(!j)star(t,gold,0,-.507,0,.097,4).rotation.y=pi/4
      }
    }
    cord(a,wood,points,.035,27)
  }
}
