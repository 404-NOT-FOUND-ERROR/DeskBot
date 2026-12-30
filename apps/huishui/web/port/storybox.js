// A portable clockwork performance built from the actual events of a single
// observation. The poses are functions of clip time, including on a reverse
// seek. No history is inferred when the record has no handoff or no result.
import {T,V,pi,tau,group,merge,clear,cyl,ring,star,ball,box,rod,flat,clamp,smooth,
  cream,brass,gold,wood} from './form.js'
import {doll,pose} from './folk.js'
import {tidecraft,exhibitNames,exhibitRates} from './tidecraft.js'
import {vehicle} from './relics.js'
import {objects,skies} from './omens.js'
import {souvenir} from './souvenirs.js'
import {reelFormat} from './storyrecord.js'

const inks={
  swell:[0x156478,0xdc5941,0x96dbd2,0x2797ab],
  stillSea:[0x205e68,0xe88944,0xb7ead4,0x48a891],
  sunBraid:[0x333467,0xcf5866,0xffcfa0,0x7766ad]
}
const trades={
  maker:[0x154e68,0xcc594e,0xf7e9c1,0x218582],
  botany:[0x326356,0xdea459,0xaeebc9,0x4c8864],
  sky:[0x373963,0xc65f5a,0xffdfab,0x857cbc],
  baker:[0x853c43,0xe98c5a,0xffebbf,0x5b9a97]
}
const carriers={whale:.709,owl:.927,bottle:1.193,ferry:.931,train:1,flake:1.044,dew:1.06,
  mail:.926,chute:1.045,leaf:.979,chimney:1.174,lantern:1.03}
const lengths={waiting:4.15,kept:3.3,shared:3.45,made:5,gone:2.85}
const half=pi*.5
const arc=(p,c,x,y,z,r,h,n=48)=>cyl(p,c,x,y,z,r,h,r,n)
const dial=(p,c,x,y,z,r,h)=>{const m=arc(p,c,x,y,z,r,h);m.rotation.x=half;return m}
const positions=(n,fn)=>{for(let j=0;j<n;j++)fn(j*tau/n,j)}
const rise=(v,d=0)=>smooth(d,d+.81,v)
const up=(node,k)=>node.scale.setScalar(.0005+Math.max(0,k))
const closeOver=(from,to,t)=>rise(t,from)*(1-rise(t,to-.81))
const ease=(t,start,width)=>smooth(start,start+width,t)

export const sceneletFormat='huishui.play/1'
export function chapters(result) {
  const trial=result?.format==='huishui.observation/1'&&result.synthetic===true&&Object.hasOwn(inks,result.trigger)
  const reel=result?.format===reelFormat&&Object.hasOwn(objects,result.trigger)
  if(!(trial||reel)||!Array.isArray(result.route)||!result.route.length)
    throw Error('这次没有接到来物，暂时没有小剧场。')
  let f=0
  return result.route.map((q,i)=>{
    if(!Object.hasOwn(lengths,q.kind))throw Error('这个故事节点暂时不能排演。')
    const start=f,len=lengths[q.kind]
    f=Math.round((f+len)*100)/100
    return {index:i,kind:q.kind,start,stop:f,focus:start+len*(q.kind==='made'?.658:.65)}
  })
}
function chassis(root,theme){
  const [ink,trim,pearl,azure]=theme
  const body=group(root)
  // Polished wooden box, retaining band, three feet, winding key.
  for(const j of [-1,1]){
    cyl(body,wood,j*1.277,.122,.926,.227,.201,.161)
    arc(body,brass,j*1.277,.038,.926,.183,.065)
  }
  cyl(body,wood,0,.116,-1.49,.236,.221,.167)
  arc(body,brass,0,.037,-1.49,.181,.065)
  cyl(body,wood,0,.238,0,2.067,.23,1.955,72)
  arc(body,ink,0,.463,0,2.031,.388,72)
  ring(body,gold,0,.289,0,2.041,.042,true,72)
  ring(body,brass,0,.581,0,2.036,.052,true,72)
  arc(body,cream,0,.661,0,2.119,.124,72)
  arc(body,pearl,0,.722,0,2.033,.072,72)
  ring(body,gold,0,.75,0,1.911,.024,true,72)
  ring(body,ink,0,.752,0,1.846,.013,true,72)
  positions(32,(angle,i)=>{
    const s=Math.sin(angle),c=Math.cos(angle)
    if(!i)return
    const button=group(body,s*2.034,.445,c*2.034,angle)
    if(i%4===0)star(button,gold,0,0,0,.119,4)
    else ball(button,i%2?cream:brass,0,0,0,.043,.043,.036,8)
  })
  const dialmark=group(body,0,.451,2.048)
  dial(dialmark,brass,0,0,0,.204,.076)
  dial(dialmark,trim,0,0,.048,.163,.056)
  star(dialmark,cream,0,.002,.091,.128,5)
  // An inset tray for the toy and two little pressure plates for the cast.
  for(const s of [-1,1]){
    arc(body,ink,s*1.212,.764,-.046,.628,.052)
    arc(body,cream,s*1.212,.794,-.046,.566,.059)
    ring(body,gold,s*1.212,.801,-.046,.539,.026,true,42)
  }
  cyl(body,ink,0,.872,.493,.414,.231,.569,36)
  arc(body,gold,0,1.013,.493,.536,.081)
  arc(body,cream,0,1.053,.493,.5,.044)
  ring(body,brass,0,.822,.493,.535,.031,true,40)
  // Raised arch, time marks and a small sun rising above the horizon.
  const backing=group(body,0,1.67,-.946)
  const arch=r=>[[-r,-.923],...Array.from({length:45},(_,i)=>[-r*Math.cos(i*pi/44),r*Math.sin(i*pi/44)]),[r,-.923]]
  flat(backing,brass,arch(1.624),.146,.013).position.z=-.083
  flat(backing,ink,arch(1.571),.071,.011).position.z=.006
  const lip=arch(1.461)
  flat(backing,pearl,lip.concat(arch(1.436).reverse()),.021,0).position.z=.077
  for(let j=-13;j<=13;j++){
    const a=j*.117,s=Math.sin(a),c=Math.cos(a)
    const mark=box(backing,j%3?pearl:gold,1.524*s,1.524*c,.1,.031,j%3?.047:.085,.052)
    mark.rotation.z=-a
  }
  for(const s of [-1,1]){
    const col=group(body,s*1.618,.805,-.856)
    cyl(col,wood,0,.367,0,.075,.911,.117,12)
    for(const y of [.023,.758])arc(col,gold,0,y,0,.152,.066,16)
    ball(col,trim,0,.903,0,.149)
    ring(col,gold,0,1.002,0,.09,.021)
    for(let j=0;j<3;j++){
      const leaf=group(body,s*(.498+.235*j),.71,-.676)
      leaf.rotation.z=s*(.08+.072*j)
      ball(leaf,j%2?azure:pearl,0,.536,0,.294,1.016-j*.158,.13,12)
      rod(leaf,cream,[0,.389,.13],[0,1.3-j*.171,.107],.013)
    }
    const cloud=group(body,s*.922,2.368,-.763)
    for(let i=-1;i<=1;i++)ball(cloud,cream,i*.166,-.036*i*i,0,.17,i===0?.163:.102,.098,14)
    for(let i=0;i<3;i++)star(backing,i===1?pearl:gold,s*(.407+i*.222),1.21-.111*i*i,.119,.076-i*.012,4)
  }
  const sky=group(root,0,2.647,-.685)
  dial(sky,brass,0,0,0,.293,.114)
  dial(sky,gold,0,0,.052,.254,.072)
  positions(12,(a,i)=>{
    const beam=group(sky,.36*Math.cos(a),.36*Math.sin(a),0)
    beam.rotation.z=a
    ball(beam,i%2?cream:gold,0,0,0,.071,.032,.036)
  })
  merge(sky)
  const key=group(root,2.03,.453,0)
  const shaft=arc(key,brass,.103,0,0,.056,.476,12);shaft.rotation.z=half
  for(const s of [-1,1])ring(key,gold,.404,.109*s,0,.117,.037)
  merge(key)
  // The stage floor and the wooden housing are independent of the moving parts.
  merge(body)
  return {key,sky}
}
function actor(grouping,role,side,start,stop,hero) {
  const index=role.person
  if(!Number.isInteger(index)||index<0||index>11)throw Error('居民编号不正确。')
  const puppet=doll(index,role.look||'moon',{},false)
  // No handheld tools on this stage. Omit the empty socket from GLB.
  puppet.prop.parent.remove(puppet.prop)
  const g=puppet.root
  grouping.add(g)
  g.name='Character '+(side<0?'A':'B')
  g.position.set(side*1.212,.828,-.046)
  g.rotation.y=-side*.372
  const sample=(time,cycle)=>{
    const amount=closeOver(start,stop,time)
    up(g,.979*amount)
    const motion=hero?ease(time,hero.start+.021,.61)*(1-ease(time,hero.start+1.69,.81)):0
    // Poses have no simulation clock dependency. At the seam the cast
    // folds into its plinth; its tiny local pivots return to their rest pose.
    const t=time*(1-ease(time,cycle-.475,.475))
    pose(puppet,t,false,'talk',-.112*side)
    puppet.rig.rotation.x=motion*.149
    puppet.head.rotation.x+=.147*motion
    puppet.rig.position.y+=.091*Math.sin(amount*pi)
    for(let i=0;i<2;i++)puppet.arms[i].rotation.x-=motion*(.632+.313*Math.cos(t*7.4+i))
    const greet=closeOver(start+.625,Math.min(start+2.528,stop),time)
    puppet.arms[side<0?1:0].rotation.z-=side*greet*(1.083+Math.sin(t*10)*.311)
  }
  return {sample,parts:[g,puppet.rig,puppet.head,...puppet.arms,...puppet.eyes]}
}


function centerpiece(root,key,raw,theme){
  const g=group(root,0,1.082,.493)
  if(!Object.hasOwn(exhibitNames,key)){
    const prop=souvenir(raw?'arrival':'work',key)
    g.add(prop.root)
    // Fit the whole envelope between the two stage plates, including the
    // invisible half a petal that a rotating flower sweeps behind the stem.
    const {x,y,z}=prop.extent
    const scale=Math.min(1.287/Math.hypot(x,z),1.431/y,1.092)
    prop.root.scale.setScalar(scale)
    g.name=prop.root.name
    return {g,extra:prop.pivots,sample(t,d,k){
      up(g,k)
      g.position.y=1.087+.081*Math.sin(k*pi)+(raw?.067*k:0)
      g.rotation.y=.311*Math.sin(t*tau/d*2)+(1-k)*.713
      if(prop.duration)prop.sample(t*prop.duration*Math.max(1,Math.round(d/prop.duration))/d)
    }}
  }
  g.name=exhibitNames[key][raw?1:0]
  const anim=tidecraft(g,key,{variant:raw?1:0,ink:theme[3],trim:theme[1],glass:gold})
  const extra=[]
  g.traverse(m=>{if(m.userData.sunTrack)extra.push(m)})
  return {g,extra,sample(t,d,k){
    up(g,.839*k)
    g.position.y=1.081+.092*Math.sin(k*pi)
    g.rotation.y=.294*Math.sin(t*tau/d*2)+(1-k)*.732
    const speed=exhibitRates[key]
    const turns=Math.max(1,Math.round(d*speed/tau))
    anim(t,{pace:turns*tau/(speed*d)})
  }}
}

export function storybox(v) {
  const marks=chapters(v)
  if(!Object.hasOwn(skies,v.carrier)||!Object.hasOwn(carriers,v.carrier))throw Error('未收录这位信使。')
  const key=v.trigger,theme=inks[key]||trades[objects[key].field]
  const root=group(null)
  root.name='洄水镇 · '+(exhibitNames[key]?.[1]||objects[key].item)+'的去向'
  const dial=chassis(root,theme)
  const carrier=group(root)
  carrier.name='Courier '+v.carrier
  const deliver=vehicle(carrier,v.carrier)
  const extra=[]
  carrier.traverse(m=>{if(m.userData.loose)extra.push(m)})
  const find=k=>marks.find(m=>m.kind===k)
  const caught=find('kept'),relay=find('shared'),made=find('made'),lost=find('gone')
  const duration=marks.at(-1).stop
  const flights=Math.max(1,Math.round(duration/deliver.duration))
  const cast=[]
  if(caught)cast.push(actor(root,v.route[caught.index],-1,caught.start-.359,
    relay?relay.stop+.133:duration-.179,relay?null:made))
  if(relay)cast.push(actor(root,v.route[relay.index],1,relay.start-.225,duration-.179,made))
  const raw=centerpiece(root,key,true,theme),done=made?centerpiece(root,key,false,theme):null
  const sparks=Array.from({length:8},(_,i)=>star(root,i%2?gold:cream,0,0,0,.043,4))
  const pivots=[dial.key,dial.sky,carrier,...extra,...cast.flatMap(p=>p.parts),
    raw.g,...raw.extra,...(done?[done.g,...done.extra]:[]),...sparks]
  for(const [j,p] of pivots.entries())if(!p.name)p.name='Joint '+(j+1)
  function sample(clock) {
    const t=clamp(clock,0,duration)
    const sweep=t*tau/duration
    dial.key.rotation.x=-sweep*2
    dial.sky.rotation.z=sweep
    for(const p of cast)p.sample(t,duration)
    // The carrier is gone before visitors step up to the turntable.
    const amt=closeOver(.04,marks[0].stop-.19,t)
    const sky=['whale','owl','mail','chute','flake','leaf','lantern'].includes(v.carrier)
    const jump=ease(t,.151,3.704)
    carrier.position.set(-1.279+.933*Math.sin(ease(t,.148,2.382)*pi),1.592+.151*Math.sin(t*3.3)*amt+(sky?.579:.161),.235)
    carrier.rotation.y=.274+.298*Math.sin(jump*2*pi)
    carrier.rotation.z=.17*Math.sin(jump*2*pi)
    up(carrier,amt*carriers[v.carrier])
    deliver(t*flights*deliver.duration/duration)
    const produce=made?made.start+1.123:Infinity
    const take=made?ease(t,produce-.443,.471):ease(t,(lost?.start??duration-1.41)+.22,.831)
    const drop=ease(t,1.92,.899)
    raw.sample(t,duration,drop*(1-take))
    if(done)done.sample(t,duration,ease(t,produce,.611)*(1-ease(t,duration-.94,.819)))
    const shimmer=made?Math.sin(ease(t,produce-.57,2.18)*pi):0
    const beam=Math.max(Math.sin(drop*pi)*.764,shimmer)
    for(const [i,o] of sparks.entries()){
      const a=i*tau/8+sweep
      const u=.21+.584*beam
      o.position.set(u*Math.cos(a),1.594+u*Math.sin(a),.803+.34*Math.sin(2*a))
      o.rotation.z=-sweep*3+.421*i
      up(o,beam*(i%2?.079:.094))
    }
  }
  let triangles=0
  root.traverse(m=>{if(m.isMesh)triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3})
  const bounds=new T.Box3()
  for(let i=0;i<55;i++){
    sample(duration*i/55)
    root.updateMatrixWorld(true)
    bounds.expandByObject(root)
  }
  sample(0)
  root.updateMatrixWorld(true)
  const extent=bounds.getSize(V())
  const meta={format:sceneletFormat,name:root.name,scenario:key,carrier:v.carrier,
    chapters:marks.map(({kind,start,stop})=>({kind,start,stop})),
    size:extent.toArray().map(n=>+n.toFixed(4)),front:'+Z',up:'+Y',ground:0,
    duration,triangles,pivots:pivots.length}
  const dispose=()=>{if(root.parent)root.parent.remove(root);clear(root)}
  return {root,meta,pivots,bounds,extent,duration,marks,sample,dispose}
}
