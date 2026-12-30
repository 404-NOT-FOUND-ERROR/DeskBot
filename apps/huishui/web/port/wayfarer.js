// The guest of the harbour: a lemon beret, two russet boots and a leather
// shoulder bag. The needle is a real joint. The satchel carries a folded map.
import {tau,pi,ball,rod,box,ring,cord,flat,group,star,cyl,cream,brass,gold,sea,loose,merge} from './form.js'

const leather=0x9a482b,shadow=0x633431,caramel=0xd9823a,thread=0xffcf80
function piping(o,tint,points,r=.008){return cord(o,tint,points,r,Math.max(12,points.length*2))}
function cap(head) {
  const tape=ring(head,0xe99534,0,.298,.009,.469,.017,true,38)
  tape.scale.y*=.836
  for(const a of [0,pi,pi*.697,pi*1.304]){
    const list=[]
    for (let j=0;j<12;j++){
      const phi=.08+1.575*j/11,k=Math.sin(phi)
      list.push([.469*Math.sin(a)*k,.34+.232*Math.cos(phi),.01+.393*Math.cos(a)*k])
    }
    piping(head,0xf7b942,list,.006)
  }
  ball(head,0xe08b33,0,.564,.016,.079,.034,.077,18)
  ball(head,0xe44635,0,.591,.016,.066,.06,.065,20)
  const sprout=group(head,.074,.638,-.008,-.382)
  sprout.rotation.z=.42
  ball(sprout,0x6ca947,0,0,0,.113,.04,.059,16)
  piping(sprout,0xa7cb4b,[[-.089,.025,-.012],[.013,.037,-.017],[.082,.019,-.011]],.005)
  const brim=group(head,0,.318,.328)
  brim.rotation.x=.078
  ball(brim,0xe69632,0,-.018,0,.39,.05,.274,26)
  ball(brim,0xffda58,0,0,0,.393,.057,.273,28)
  const button=group(head,0,.455,.353)
  button.rotation.x=-.352
  ball(button,0xc7712f,0,0,0,.085,.085,.027,18)
  ball(button,sea,0,0,.009,.073,.073,.029,18)
  star(button,0xfff3cf,0,0,.041,.056,4)
}
function stitch(bag,s){
  for(let i=-2;i<=1;i++){
    const x0=i*.036,x1=x0+.018
    const pt=x=>[s*(x+.131),.013+.625*(x+.062)**2,.156-.87*(x+.14)**2]
    rod(bag,thread,pt(x0),pt(x1),.0048)
  }
}
export function weekend(head,coat) {
  cap(head)
  const bag=group(coat,0,.447,-.31,pi)
  for(const s of [-1,1]){
    const tab=[[.167*s,.463,-.312],[.227*s,.532,-.263],[.264*s,.606,-.146],[.26*s,.637,.079],[.254*s,.58,.201],[.281*s,.448,.24]]
    piping(coat,shadow,tab,.032)
    piping(coat,caramel,tab.map(([x,y,z])=>[x+s*.004,y+.007,z]),.025)
    ball(coat,brass,.28*s,.479,.254,.026,.026,.012,9)
    stitch(bag,s)
  }
  ball(bag,shadow,0,-.011,0,.251,.191,.113,26)
  ball(bag,leather,0,-.01,.031,.23,.171,.11,26)
  // Folded corners and continental watercolours just above the flap.
  const map=group(bag,-.088,.116,.061)
  map.rotation.z=.18
  box(map,0xffefbe,0,0,0,.161,.166,.046)
  box(map,0x78aaa2,-.033,.051,.025,.04,.062,.011)
  box(map,0xf7ab52,.018,.036,.025,.028,.092,.009)
  ball(bag,shadow,0,.045,.08,.228,.11,.076,24)
  ball(bag,caramel,0,.056,.083,.225,.106,.075,24)
  box(bag,shadow,0,-.027,.12,.111,.16,.024)
  const watch=group(bag,0,-.018,.164)
  const dial=(c,r,z,d)=>{const m=cyl(watch,c,0,0,z,r,d,r,24);m.rotation.x=pi*.5;return m}
  dial(shadow,.095,0,.026);dial(brass,.087,.017,.023);dial(0x214e57,.071,.031,.014)
  for(let i=0;i<8;i++){
    const a=i*tau/8,k=i%2?.006:.009
    ball(watch,cream,.058*Math.sin(a),.058*Math.cos(a),.04,k,k,.004,6)
  }
  const needle=loose(group(watch,0,0,.046))
  for(const [s,ink] of [[1,0xff6344],[-1,0xffefad]]){
    flat(needle,ink,[[-.017,0],[0,s*.062],[.017,0]],.003,.0017)
  }
  ball(needle,gold,0,0,.009,.012,.012,.006,8)
  merge(needle)
  return needle
}
export function orientCompass(o,a,dt) {
  const node=o.needle
  if(!node)return
  const angle=node.rotation.z, target=pi-a
  const diff=Math.atan2(Math.sin(target-angle),Math.cos(target-angle))
  node.rotation.z+=diff*(1-Math.exp(-10*dt))
}
