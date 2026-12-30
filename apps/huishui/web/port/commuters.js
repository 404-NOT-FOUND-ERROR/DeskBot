// The wind-plain residents are scenery, not duplicates of named townsfolk.
// Every commuter keeps hat, ears and coat from the platform to the ride.
import {pi,clamp,mix,smooth,group,box,cyl,ball,ring,rod,star,merge,shade,cream,wood,brass,gold,navy,sea,red,dark,ao} from './form.js'
import {platform,rideHeight,riders} from './midway.js'
import {cabinLights} from './lampshade.js'
import {circuit} from './ranges.js'
import {stopsAt} from './tramline.js'

const navyInk=0x443043, milk=0xfff4d9
const wardrobe=[
  [0xd65339,0xffe2bb,0xf7bf40,1],
  [0x367d88,0xffeed7,0xff7440,2],
  [0x6c588a,0xf0ba8c,0x96d8be,0],
  [0xd5892a,0xfff4d6,0x197489,1],
  [0x256475,0xffd89f,0xd7e9cc,0],
  [0xb1474e,0xfff6e8,0xf6b444,2],
  [0x224868,0xffddaa,0xffca41,0],
  [0xbc4a44,0xfff6e4,0x9fd7cc,2],
  [0xe4962e,0xffefc9,0x48b5a1,0]
]
export const riderNames=['柿饼','青瓷','小栗','柠檬糖','潮汐','山莓']
export function commuter(p,i,size=.902){
  const [tone,c,edging,ears]=wardrobe[i]
  const g=group(p),top=group(g),head=group(top)
  g.scale.setScalar(size)
  g.userData.sunTrack=true
  const shoes=[-1,1].map(a=>{
    const leg=group(g,a*.116,.081,.033)
    ball(leg,navyInk,0,0,.046,.096,.079,.131,12)
    ball(leg,dark,0,.119,-.012,.078,.142,.079,9)
    return merge(leg)
  })
  // Tailored jacket with a flared hem, scarf and two embroidered knots.
  ball(top,tone,0,.388,.008,.26,.266,.222,13)
  cyl(top,tone,0,.289,0,.244,.149,.265,20)
  ring(top,shade(tone,.72),0,.236,0,.242,.024,true,20)
  for(const h of [.314,.408])ball(top,gold,0,h,.241,.02,.018,.012)
  ring(top,edging,0,.538,0,.232,.054,true,20)
  ball(top,edging,-.13,.452,.207,.052,.119,.027,9).rotation.z=-.219
  for(const a of [-1,1]){
    ball(top,shade(tone,.909),a*.241,.395,0,.079,.131,.089,9).rotation.z=a*.198
    ball(top,c,.239*a,.358,.106,.073,.077,.079,10)
    ball(head,c,a*.192,1.013,.015,ears===2?.089:.107,ears===2?.233:.118,.075,11).rotation.z=-a*.223
    ball(head,0xffa176,a*.194,1.017,.062,.055,ears===2?.159:.062,.033,8).rotation.z=-a*.223
    const eyes=group(head,.124*a,.762,.31)
    eyes.rotation.y=a*.27
    ball(eyes,navyInk,0,0,0,.038,.048,.026,11)
    ball(eyes,milk,-.009,.016,.023,.012)
    ball(head,0xfa9e7d,.191*a,.689,.272,.046,.023,.013,9).rotation.y=a*.531
  }
  ball(head,c,0,.745,.021,.342,.301,.314,17)
  ball(head,0xffedc9,0,.699,.319,.08,.054,.027,10)
  ball(head,navyInk,0,.714,.345,.03,.02,.016,9)
  const hat=group(head,0,1.002,.042)
  if(ears===1){
    hat.rotation.z=-.193
    ball(hat,tone,0,.052,0,.232,.138,.21,15)
    ring(hat,edging,0,.013,0,.222,.024,true,18)
    ball(hat,edging,0,.207,0,.068,.067,.065,10)
  }else{
    cyl(hat,tone,0,.047,0,.217,.133,.195,20)
    cyl(hat,shade(tone,.69),0,.116,0,.218,.027,.226,18)
    ball(hat,navyInk,0,-.005,.17,.177,.026,.144,14)
    ring(hat,edging,0,.021,0,.196,.016,true,18)
    star(hat,gold,0,.073,.207,.033,5)
  }
  merge(top)
  const pad=ao(g,0,.005,.018,.69,.507,.305)
  function pose(q,sway=0){
    const sat=q.sat,walk=q.walk
    for(let j=0;j<2;j++){
      const boot=shoes[j],r=q.soles?.[j]
      if(r){
        const dx=r.x-q.x,dz=r.z-q.z,theta=r.yaw-q.yaw
        const x=dx*Math.cos(q.yaw)-dz*Math.sin(q.yaw)
        const z=dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)
        boot.position.set(x/size-.046*Math.sin(theta),.079+(r.y-q.y)/size,z/size-.046*Math.cos(theta))
        boot.rotation.set(0,theta,0,'YXZ')
      }else{
        boot.position.set((j?1:-1)*.116,.079+.094*sat,.033+.302*sat)
        boot.rotation.set(-.42*sat,0,0,'YXZ')
      }
    }
    const up=.016*walk*(1-Math.cos(q.step/.386*4*pi))
    top.position.y=.076*sat+up
    top.rotation.z=walk*.024*Math.cos(q.step/.386*2*pi)+sway
    top.rotation.x=.057*walk+.013*sat
    pad.visible=!sat&&Math.abs(q.y-platform)<.0002
  }
  return {g,pose,shoes,pad}
}
export function commuters(p){
  const guests=riderNames.map((name,i)=>commuter(p,i))
  const pool=guests.map(a=>cabinLights(a.g))
 function draw(line,cars,night){
    for(const q of riders(line)){
      const a=guests[q.rider],at=q.station
      pool[q.rider].value=night*(.175+.825*smooth(1.83,.382,q.x))
      // Always the same object. An exchange never hides a passenger.
      if(at!==-1){
        const [x,z,r]=circuit(stopsAt[at])
        a.g.position.set(x+q.x*Math.cos(r)+q.z*Math.sin(r),rideHeight+q.y,z-q.x*Math.sin(r)+q.z*Math.cos(r))
        a.g.rotation.y=r+q.yaw
      }else{
        const car=cars[q.car],b=car.body
        a.g.position.set(q.x,q.y,q.z).applyEuler(b.rotation).add(b.position).applyEuler(car.car.rotation).add(car.car.position)
        a.g.rotation.y=q.s.yaw+q.yaw
      }
      a.pose(q,q.station<0?.015*Math.sin(line.time*1.343+q.rider*5):0)
    }
  }
  return {guests,draw}
}
