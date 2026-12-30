// A working three-wheel gear train for the metalworker's home.
// Keep one pitch for all three wheels. Motion is derived directly from
// a common shaft, including after a pause or a jump in the room reader.
import {T,pi,tau,group,rod,bar,cyl,ball,box,ring,loose,merge,flat,shade,
  brass,cream,wood,navy,gold,red} from './form.js'
import {disc} from './enamel.js'
const moduleSize=.0284,angle=20*pi/180
const iron=0x363143,copper=0xc46b3c,brindle=0xf7b642
export const arbors=[{n:24,x:-.391,y:2.139,axis:0},{n:17,axis:2.669},{n:14,axis:.134}].map((q,i,a)=>{
  const pitch=q.n*.5*moduleSize,span=pitch+a[0].n*.5*moduleSize+.0022
  return i?{...q,pitch,x:a[0].x+Math.cos(q.axis)*span,y:a[0].y+Math.sin(q.axis)*span}:{...q,pitch}
})
export function drive(i,turn){
  if(!i)return turn
  const {n,axis}=arbors[i]
  return axis+pi+(arbors[0].n*(axis-turn)-pi)/n
}
function rim(n,pitch){
  const rb=pitch*Math.cos(angle),outer=pitch+.953*moduleSize
  const bottom=pitch-moduleSize*1.247,start=Math.max(bottom,rb)
  const r=new T.Shape()
  const point=(d,a)=>r.lineTo(d*Math.cos(a),d*Math.sin(a))
  const inv=a=>Math.tan(a)-a
  const turn=d=>pi/(2*n)+inv(angle)-inv(Math.acos(Math.min(1,rb/d)))-.058/n
  r.moveTo(bottom*Math.cos(-pi/n),bottom*Math.sin(-pi/n))
  for(let j=0;j<n;j++){
    const theta=tau*j/n
    point(bottom,theta-turn(start))
    for(let k=0;k<=7;k++){
      const d=start+(outer-start)*k/7
      point(d,theta-turn(d))
    }
    point(outer,theta)
    for(let k=7;k>=0;k--){
      const d=start+(outer-start)*k/7
      point(d,theta+turn(d))
    }
    point(bottom,theta+turn(start))
    point(bottom,theta+pi/n)
  }
  r.closePath()
  const hole=new T.Path()
  hole.absarc(0,0,bottom-.036,0,tau,true)
  r.holes.push(hole)
  return r
}
export function clockTrain(bench,spin){
  const gears=[]
  for(const [i,{n,x,y,pitch}] of arbors.entries()){
    const metal=[brindle,copper,cream][i]
    disc(bench,iron,x,y,-.524,pitch*.583,.054,28)
    disc(bench,brass,x,y,-.458,.038,.183,18)
    const wheel=loose(group(bench,x,y,-.398))
    wheel.name='Dial / '+n
    flat(wheel,metal,rim(n,pitch),.061,0).position.z=-.036
    const r=pitch-moduleSize*1.247-.019
    ring(wheel,shade(metal,.771),0,0,.027,r,.008,false,52)
    for(let j=0;j<(i?4:6);j++){
      const a=tau*j/(i?4:6)
      bar(wheel,metal,[0,0,0],[r*Math.cos(a),r*Math.sin(a),0],.048)
      disc(wheel,iron,Math.cos(a)*r*.937,Math.sin(a)*r*.937,.026,.011,.009,9)
    }
    disc(wheel,metal,0,0,0,.079,.082,18)
    disc(wheel,iron,0,0,.049,.046,.027,6)
    disc(wheel,gold,0,0,.067,.027,.018,22)
    box(wheel,wood,0,0,.077,.038,.007,.004)
    merge(wheel);gears.push(wheel)
  }
  const update=t=>gears.forEach((wheel,i)=>{wheel.rotation.z=drive(i,.28-t*.389)})
  update(0);spin.push(update)
  return gears
}

export function toolBoard(bench,back,spin){
  box(bench,back,0,2.1,-.615,2.673,1.648,.136)
  for(const s of [-1,1]){
    box(bench,wood,1.331*s,2.1,-.528,.065,1.704,.082)
    box(bench,wood,0,2.1+s*.823,-.528,2.716,.063,.082)
    for(const j of [-1,1])disc(bench,gold,1.331*s,2.1+j*.823,-.477,.025,.013,10)
  }
  for(let j=0;j<7;j++)for(let k=0;k<11;k++){
    const x=(k-5)*.233,y=1.396+j*.234
    disc(bench,shade(back,.697),x,y,-.546,.022,.012,12)
    disc(bench,iron,x,y,-.537,.014,.008,12)
  }
  clockTrain(bench,spin)
  for(const [i,x]of [.594,1.02].entries()){
    const p=group(bench,x,i?2.339:2.424,-.342)
    // A two-prong holster under the poll takes the weight of each head.
    for(const s of [-1,1]){
      const u=.122*s
      rod(p,brass,[u,.009,-.221],[u,.009,.094],.022)
      rod(p,brass,[u,.009,.094],[u,.062,.094],.024)
      ball(p,brass,u,.067,.094,.025)
      disc(p,iron,u,.012,-.183,.038,.036,12)
    }
    cyl(p,i?0xe7a252:0xfdc570,0,-.28,0,.049,.817,.043,12)
    cyl(p,i?navy:0x9f3a29,0,-.572,0,.061,.362,.068,14)
    for(let j=0;j<=4;j++)ring(p,j?brass:cream,0,-.401-j*.078,0,.064,.008,true,18)
    cyl(p,wood,0,-.764,0,.066,.034,.059,12)
    box(p,i?iron:wood,0,.124,0,.318,.188,.152)
    for(const s of [-1,1]){
      const end=i?(s>0?copper:0x858e9a):brass
      box(p,end,s*.137,.124,0,.039,.193,.169)
      if(i&&s<0)ball(p,end,-.148,.123,0,.062,.093,.082)
    }
    disc(p,gold,0,.127,.083,.042,.012,16)
    box(p,wood,0,.128,.089,.066,.009,.005).rotation.z=-.697
  }
}
