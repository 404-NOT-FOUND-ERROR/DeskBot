// The model used in the collection cabinet, in replay and on the export
// bench is the same object. Each exhibit has two states (even: finished,
// odd: as found), a local ground plane and one phase-locked animation loop.
import {pi,tau,group,loose,merge,cyl,ring,star,flat,rod,cord,ball,moon,brass,wood,gold,navy,cream,sea} from './form.js'
export const exhibitNames=Object.freeze({
  swell:['折页小船','长浪梭'],stillSea:['映云浅盘','不晃的海'],sunBraid:['绕星风琴','太阳的发辫']
})
export const exhibitRates={swell:1.73,stillSea:.612,sunBraid:1.264}
const aqua=0x6bd1d3,pearl=0xfff5d7,foam=0xbbf0db,berry=0xde504b
const loop=(n,fn)=>{for(let i=0;i<n;i++)fn(i*tau/n,i)}
function spindle(g,x,y,z) {
  const p=loose(group(g,x,y,z))
  p.userData.sunTrack=true
  return p
}
function medallion(g,x,y,z,r,ink){
  cyl(g,ink,x,y,z,r,.038,r,24).rotation.x=pi*.5
  ring(g,gold,x,y,z+.021,r,.016)
  star(g,cream,x,y,z+.034,r*.643,4)
}
function foot(g,ink,r=.544) {
  cyl(g,wood,0,.058,0,r*.96,.114,r*.881,32)
  cyl(g,ink,0,.131,0,r,.086,r*.97,32)
  ring(g,gold,0,.099,0,r*.988,.019,true,32)
  loop(24,(a,i)=>ball(g,i%2?cream:gold,Math.cos(a)*r,.142,Math.sin(a)*r,.019,.022,.019,6))
}
function swell(g,p,raw) {
  const {ink,trim,glass}=p
  foot(g,sea)
  ring(g,aqua,0,.17,0,.482,.037,true,36)
  for(let i=-3;i<=3;i++) {
    const x=i*.119
    ball(g,i%2?aqua:foam,x,.197+.018*Math.cos(i*3),.207,.13,.082,.176,9)
  }
  const float=spindle(g,0,.349,0)
  if(raw) {
    const shuttle=group(float,0,.341)
    shuttle.rotation.z=.614
    for(const s of [-1,1]){
      const points=[[-.641,0],[-.351,s*.137],[.311,s*.137],[.653,0],[.311,s*.22],[-.331,s*.22]]
      flat(shuttle,wood,points,.14,.023).position.z=-.074
      ball(shuttle,gold,s*.548,0,0,.088,.059,.099,9)
    }
    for(let i=-5;i<=5;i++)cyl(shuttle,i%3?ink:aqua,i*.048,0,0,.121,.048,.121,14).rotation.z=pi*.5
    cord(shuttle,cream,[[.093,.101,0],[.212,.298,0],[.423,.355,-.029],[.619,.239,0]],.017)
    medallion(shuttle,-.342,-.144,.102,.096,trim)
  }else{
    const hull=flat(float,ink,[[-.658,.219],[-.432,-.023],[.367,-.023],[.616,.217]],.272,.019)
    hull.position.z=-.136
    for(const s of [-1,1]){
      const fold=group(float,0,.008,s*.159,s<0?pi:0)
      flat(fold,cream,[[-.656,.219],[-.033,.222],[-.078,.01],[-.442,0]],.018,.007)
      flat(fold,trim,[[.618,.219],[-.04,.222],[-.066,.01],[.384,-.002]],.018,.01)
      rod(fold,gold,[-.37,.18,.04],[.5,.18,.04],.016)
      for(let i=-2;i<=2;i++)ball(fold,glass,i*.149,.097,.049,.035,.039,.027,8)
    }
    rod(float,brass,[0,.216,0],[0,.897,0],.023)
    flat(float,pearl,[[-.51,.313],[-.044,.292],[-.045,.797]],.051,.009)
    flat(float,berry,[[.051,.716],[.413,.292],[.044,.287]],.047,.008)
    medallion(float,-.183,.437,.073,.092,trim)
    flat(float,trim,[[0,.853],[.268,.913],[0,.991]],.023,.008)
    ball(float,gold,0,.95,0,.046)
  }
  merge(float)
  return t=>{
    float.rotation.z=.116*Math.sin(t)
    float.position.y=.348+.058*Math.cos(t*2)
    float.rotation.y=.12*Math.cos(t)
  }
}
function stillSea(g,p,raw){
  foot(g,p.ink)
  cyl(g,p.trim,0,.219,0,.66,.147,.471,32)
  cyl(g,aqua,0,.311,0,.626,.067,.587,32)
  ring(g,gold,0,.302,0,.631,.034,true,36)
  loop(raw?12:20,(a,i)=>{
    const petal=group(g,0,.275,0,a)
    ball(petal,i%2?cream:foam,0,0,.568,.126,.065,.144,10).rotation.x=-.272
  })
  if(raw){
    const shell=group(g,0,.33,-.243)
    shell.rotation.x=-.277
    for(let i=-5;i<=5;i++){
      const a=group(shell)
      a.rotation.z=i*.187
      const h=.804-.047*Math.abs(i)
      ball(a,i%2?0xffcccc:cream,0,h*.489,0,.114,h*.541,.071,10)
      rod(a,pearl,[0,0,.077],[0,h*.936,.077],.012)
    }
  }else{
    for(const s of [-1,1]) {
      const arc=group(g,0,.373,-.132,s*.319)
      rod(arc,brass,[s*.514,0,0],[s*.343,.525,0],.016)
      ball(arc,p.glass,s*.341,.541,0,.071)
    }
    ring(g,p.ink,0,.717,-.134,.431,.023,false,32)
    moon(g,gold,-.211,.992,-.089,.132,-.712)
    star(g,gold,.202,1.044,-.042,.078)
  }
  const cloud=spindle(g,0,.654,.07)
  for(let i=-1;i<=1;i++){
    const h=i?.114:.186
    ball(cloud,pearl,.174*i,i?0:.07,0,h*1.188,h,h,14)
    ball(g,foam,.164*i,.351,.029,h*1.222,.021,h,10)
  }
  for(const s of [-1,1])ball(cloud,navy,s*.067,.066,.178,.02,.03,.016)
  ring(g,pearl,0,.362,0,.402,.014,true)
  merge(cloud)
  return t=>{
    cloud.rotation.y=t
    cloud.position.y=.616+.073*Math.sin(3*t)
  }
}
function sunBraid(g,{ink,trim,glass},raw) {
  foot(g,ink,.517)
  cyl(g,brass,0,.201,0,.255,.14,.381,20)
  const orb=spindle(g,0,.791,-.064)
  if(raw){
    ball(orb,glass,0,0,0,.201,.201,.202,14)
    loop(9,(a,i)=>star(orb,i%2?gold:cream,.379*Math.cos(a),.38*Math.sin(a),0,.059,4))
    for(let i=0;i<3;i++){
      const points=Array.from({length:49},(_,j)=>{
        const a=j*pi/24,u=3*a+i*tau/3
        const r=.415+.062*Math.cos(u)
        return [Math.sin(a)*r,Math.cos(a)*r,.083*Math.sin(u)]
      })
      cord(orb,[berry,gold,aqua][i],points,.032,64)
    }
  }else{
    for(const s of [-1,1]){
      const bow=group(g,0,0,0)
      const path=[[0,.199,0],[s*.36,.432,0],[s*.451,.854,0],[s*.383,1.156,0],[s*.527,1.276,0]]
      cord(bow,s===1?trim:ink,path,.081,24)
      ball(g,gold,s*.495,1.252,.04,.092)
      star(g,cream,s*.493,1.265,.13,.07)
    }
    for(let i=-3;i<=3;i++){
      const x=.097*i
      rod(g,i%2?gold:cream,[x,.237+Math.abs(x)*.592,.036],[x,1.026+.164*x,.036],.012)
      ball(g,glass,x,.629+.134*Math.sin(i*.616),.061,.038,.045,.038,7)
    }
    rod(g,brass,[-.403,.981,.052],[.391,1.087,.052],.036)
    medallion(g,0,.339,.129,.183,ink)
    orb.rotation.x=1.153
    ring(orb,brass,0,0,0,.633,.016,false,40)
    loop(6,(a,i)=>star(orb,i%2?cream:gold,.631*Math.cos(a),.631*Math.sin(a),0,.093,4))
  }
  merge(orb)
  return t=>{orb.rotation.z=t}
}
const items={swell,stillSea,sunBraid}
export function tidecraft(g,kind,p) {
  const motion=items[kind](g,p,p.variant%2===1)
  return (t,{pace=1}={})=>motion(t*exhibitRates[kind]*pace)
}
