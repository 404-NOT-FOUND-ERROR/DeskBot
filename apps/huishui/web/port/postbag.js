import {group,ball,rod,ring,box,cyl,cord,star,cream,brass,red,sea,gold,navy} from './form.js'
import {pair,pearl,milk,rose} from './enamel.js'

export function wax(p,x,y,z,s=.38,color=red){
 const mark=group(p,x,y,z)
 mark.scale.setScalar(s)
 ball(mark,color,0,0,0,.41,.403,.19,20)
 ring(mark,brass,0,0,.132,.243,.024)
 star(mark,gold,0,.02,.195,.161)
 return mark
}
export function envelope(p,x,y,z,s=1){
 const n=group(p,x,y,z)
 n.scale.setScalar(s)
 box(n,cream,0,0,0,1.13,.75,.095)
 for(const d of [-1,1]){
   rod(n,brass,[d*.545,.334,.053],[0,-.075,.057],.018)
   rod(n,brass,[d*.539,-.35,.051],[d*.112,.005,.054],.011)
   for(let i=0;i<4;i++)box(n,i%2?red:sea,d*.535,-.265+i*.176,.059,.029,.09,.013)
 }
 wax(n,0,-.043,.085,.367)
 return n
}
export function parcel(p,x,y,z,size){
  const n=group(p,x,y,z)
  n.scale.setScalar(size)
  box(n,0xffc279,0,0,0,.881,.623,.611)
  box(n,red,0,0,0,.126,.647,.622)
  box(n,red,0,.041,0,.89,.092,.618)
  for(const s of pair){
    const b=ring(n,red,.113*s,.398,0,.079,.026)
    b.scale.x*=1.54
    b.rotation.z=.41*s
  }
  ball(n,red,0,.361,0,.091)
  star(n,gold,0,.042,.318,.112)
  return n
}
export function gaze(p,x,y,z,width){
  const n=group(p,x,y,z)
  n.scale.setScalar(width)
  for(const s of pair){
    ball(n,navy,.54*s,0,0,.122,.168,.086,12)
    pearl(n,.54*s-.036,.061,.071,.045)
    ball(n,rose,.764*s,-.146,-.022,.129,.066,.061)
  }
  cord(n,navy,[[-.139,-.082,.014],[0,-.16,.019],[.139,-.082,.014]],.026,8)
}
export function spray(p,axis,x,y,z,r=.9){
  const spark=group(p,x,y,z)
  spark.scale.setScalar(r)
  for(let i=0;i<3;i++){
    const b=axis(spark,'Steam '+(i+1),0,0,0,(g,a)=>{
      const v=a*2-i*2.094
      g.position.set(.031*(1+Math.sin(v))+.142*i,.061+.105*i+.051*Math.sin(v),.031*Math.cos(v))
      g.scale.setScalar(1+.131*Math.cos(v))
    })
    const size=.084+i*.033
    ball(b,milk,0,0,0,size,size,size,12)
  }
}
export function spool(p,x,y,z,r){
  const n=group(p,x,y,z)
  n.rotation.z=Math.PI*.48
  n.scale.setScalar(r)
  cyl(n,cream,0,0,0,.128,1,.128,12)
  for(const s of pair){
    cyl(n,brass,0,.491*s,0,.138,.04)
    cyl(n,navy,0,.511*s,0,.073,.032)
  }
  cyl(n,red,0,0,0,.137,.166)
  wax(n,0,.012,.147,.205)
  return n
}
