// Pose correction only. Solve at the brim and at elbow height, in the plane
// of the street. Feet, navigation, sight lines to a companion, and the clock
// are independent. The render and the shadow pass both see the same pose.
import {T,smooth,clamp} from './form.js'
const brims=[.569,.6,.604,.722,.539,.554,.528,.722,.564,.712,.584,.556,.601]
// In the sim the arriving neighbour already stands on a clear landing.
// Shorten just the illustrated distance to the door on a busy doorstep.
// A crossing pedestrian takes priority on a crowded doorstep.
export function thresholdTravel(b,x,z,crowd){
  const dx=x-b.x,dz=z-b.z,run=Math.hypot(dx,dz)
  if(run<.001)return 1
  let open=1
  for(const p of crowd){
    if(p===b||p.hidden)continue
    const ax=p.x-b.x,az=p.z-b.z
    const along=(ax*dx+az*dz)/run
    if(along<=0||along>run+1.38)continue
    const side=Math.abs(ax*dz-az*dx)/run
    if(side>=1.36)continue
    const reach=clamp((along-Math.sqrt(Math.max(0,1.171*1.171-side*side)))/run)
    open=Math.min(open,reach+(1-reach)*smooth(1.04,1.36,side))
  }
  return open
}
function build(o){
  const root=o.root
  const {x,y,z}=root.position
  const size=root.scale.x,shape=o.shape
  const brim=shape===0&&o.look==='leaf'?.764:brims[shape]||.577
  const tilt=Math.min(.08,Math.abs(o.rig.rotation.z))
  return {o,size,x,y,z,brim:(brim+tilt*.57)*size,dx:0,dz:0,
    c:Math.cos(root.rotation.y),s:Math.sin(root.rotation.y)}
}
// A porter stoops to lift a parcel. The hat travels farther than the feet.
function reach(r,x,z){
  const aim=x*r.s+z*r.c
  return r.brim+r.size*Math.max(-.076,aim*Math.sin(r.o.rig.rotation.x)*.994)
}
function elbow(r,x,z){
  const {c,s,o,size}=r
  const side=x*c-z*s,front=x*s+z*c
  let reach=.515+.049*Math.abs(side)
  if(o.shape===1)reach=Math.max(reach,.49*side-.322*front+.177)
  if(o.normalScale)reach=Math.max(reach,.49*-front+.295*Math.abs(side))
  if(o.cargo?.visible||o.raw?.visible||o.plate?.visible){
    const u=r.yield||0
    const along=front*Math.cos(u)+side*Math.sin(u)
    const across=side*Math.cos(u)-front*Math.sin(u)
    reach=Math.max(reach,.904*along+.291*Math.abs(across))
  }
  if(o.prop?.children.length)reach=Math.max(reach,.45*side+.391*front+.142)
  return reach*size
}
// Leave a gap on the side of the tray that will pass a neighbour.
// When two carriers meet head on, both offer the same local shoulder.
// The board turns with both wrists, never independently of the food.
function shoulder(r,all){
  const {o,size,c,s,x,z}=r
  if(!o.plate)return
  const t=o.compassTime,prev=o.tuck
  let need=0,side=0
  if(o.plate.visible||o.cargo?.visible||o.raw?.visible||o.body.counter){
    for(const b of all){
      if(b===r)continue
      const ux=b.x-x,uz=b.z-z,dist=Math.hypot(ux,uz)
      if(dist>2.517||dist<.001)continue
      const dx=(ux*c-uz*s)/dist,dz=(ux*s+uz*c)/dist
      const loaded=b.o.plate?.visible||b.o.body.counter
      const urgency=smooth(loaded?2.427:1.908,loaded?1.698:1.311,dist)*smooth(.167,.849,dz)
      if(urgency>need){
        need=urgency
        side=Math.abs(dx)<.223?prev?.side||1:dx<0?1:-1
      }
    }
  }
  const active=prev&&t-prev.time>=0&&t-prev.time<.244
  const q=need*side*1.039
  const amount=active?prev.value+clamp(q-prev.value,-4.27*(t-prev.time),4.27*(t-prev.time)):q
  o.tuck={time:t,value:amount,side:side||prev?.side||1}
  r.yield=amount
}
const armature=new T.Vector3()
// During a tight pivot two rectangular trays sweep past each other
// between the carriers' elbows. Measure the boards after the lean, not
// the characters' centres. Reserve the corner radius of the lacquer rim.
function makeGap(a,b){
  if(!a.o.plate?.visible||!b.o.plate?.visible)return
  const board=r=>{
    const tray=r.o.plate
    tray.getWorldPosition(armature)
    r.px=armature.x;r.pz=armature.z;r.py=armature.y
    r.radius=.335*r.size*tray.scale.x
  }
  board(a);board(b)
  const dx=b.px-a.px,dz=b.pz-a.pz,d=Math.hypot(dx,dz)
  const overlap=(a.radius+b.radius+.028-d)*(1-smooth(.155,.326,Math.abs(a.py-b.py)))
  if(overlap<=0||d<.001)return
  const move=(r,sign)=>{
    const v=r.o.torso.position
    const u=sign*Math.min(.142,.506*overlap/r.size)/d
    v.x+=u*(dx*r.c-dz*r.s)
    v.z+=u*(dx*r.s+dz*r.c)
  }
  move(a,-1);move(b,1)
}
export function passing(actors,guest=null) {
  const all=[],contacts=[]
  const put=o=>{
    if(!o.root.visible||!o.torso||o.root.scale.x<.001)return
    all.push(build(o))
  }
  for(const o of actors.values())put(o)
  if(guest)put(guest)
  // A restored save can enumerate walkers in a different order.
  all.sort((a,b)=>a.o.i-b.o.i)
  for(const r of all)shoulder(r,all)
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
    const a=all[i],b=all[j]
    const vx=b.x-a.x,vz=b.z-a.z,q=vx*vx+vz*vz
    if(q>3.89||q<.00001)continue
    const d=Math.sqrt(q),x=vx/d,z=vz/d
    const high=reach(a,x,z)+reach(b,-x,-z)+.094-d
    const low=elbow(a,x,z)+elbow(b,-x,-z)+.057-d
    const plates=a.o.plate?.visible&&b.o.plate?.visible
    const passingTray=plates||a.o.body?.counter||b.o.body?.counter
    const push=Math.max(high,low*(passingTray?1.874:1.57))*smooth(1.18,.27,Math.abs(a.y-b.y))
    // Keep slack constraints too. Leaning away from a brim must not tip
    // the middle walker into a third person just behind them.
    if(push>-.328)contacts.push({a,b,x,z,push:Math.min(push,(passingTray?.287:.255)*(a.size+b.size))})
  }
  // A three-person queue may have pressure from both sides.
  const limit=r=>{
    const d=r.dx*r.dx+r.dz*r.dz
    if(d>(.293*r.size)**2){
      const factor=.293*r.size/Math.sqrt(d)
      r.dx*=factor;r.dz*=factor
    }
  }
  const passes=contacts.some(q=>q.push>0)?5:0
  for(let k=0;k<passes;k++)for(const {a,b,x,z,push} of contacts){
    const free=x*(b.dx-a.dx)+z*(b.dz-a.dz)
    if(free>=push-.00001)continue
    const u=(push-free)/(a.size+b.size)
    a.dx-=x*u*a.size;a.dz-=z*u*a.size
    b.dx+=x*u*b.size;b.dz+=z*u*b.size
    limit(a);limit(b)
  }
  for(const {o,size,c,s,dx,dz,yield:angle} of all){
    const factor=1/size
    const x=(c*dx-s*dz)*factor,z=(s*dx+c*dz)*factor
    const p=o.torso
    // Pivot near the ankle. A little hip travel makes the upper body read as
    // a weight shift while the separate foot joints keep their stride.
    p.rotation.set(.568*z,angle||0,-.568*x,'ZXY')
    p.position.set(.463*x,0,.463*z)
  }
  for(const {a,b} of contacts)makeGap(a,b)
  for(const {o} of all)if(o.land){o.flight.settled=true;o.land()}
}
