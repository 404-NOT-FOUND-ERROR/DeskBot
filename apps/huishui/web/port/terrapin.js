// The head, four fins and a small island all have independent local pivots.
// The shore's own terrain mesh becomes the load on the shell. Nothing here
// alters surveyGround or the town's navigation graph during a reenactment.
import {T,mesh,surface,pi,tau,group,merge,ball,rod,ring,star,moon,cord,cyl,dice,blend,mix,smooth,cream,gold,brass} from './form.js'
import {banks} from './survey.js'

const turquoise=0x5ec5ab, deep=0x156c6d,sole=0xffecb0, blush=0xff907b,water=0xbfecea
const petals={south:0xff799a,marsh:0xed8bce,west:0xffab5c,plain:0xffbe53,glacier:0x94ddff,north:0xace3fd,dune:0xfd7334,east:0x7bdcce}

// One souvenir survives even after somebody opens a shop. It flowers in
// the colours of the shore the animal left, not the one where it landed.
export function seedling(parent,from,x,y,z,k=1){
 const a=banks[from],hue=petals[a.area]||blush
 const g=group(parent,x,y,z,-.38)
 g.scale.setScalar(k)
 for(const d of [-1,1]){
    const t=group(g,d*.159,.263,d*.031,d*.386)
    ball(t,d<0?0x389976:0x72ba51,0,0,0,.153,.35,.116).rotation.z=-d*.76
 }
 rod(g,0x36865c,[0,0,0],[.03,.8,0],.044,.028)
 const b=group(g,.025,.821,0,.466)
 b.rotation.x=-.65
 for(let i=0;i<6;i++){
    const p=group(b);p.rotation.z=i*pi/3
    ball(p,i%2?hue:blend(hue,0xffeeae,.28),0,.241,0,.158,.216,.117)
 }
 ball(b,gold,0,0,.071,.21,.2,.153,12)
 for(const side of [-1,1])ball(b,cream,.092*side,.05,.204,.034)
 return g
}
// The snout and jaw use a single continuous skin. Keep markings and
// the smile on that same surface, including in profile.
function muzzle(head){
 const geom=new T.SphereGeometry(1,44,32)
 const p=geom.attributes.position,cols=[]
 const zAt=(z,y)=>1.153*z+.123*Math.max(0,z)**2*Math.exp(-((y+.11)**2)/.242)
 const section=(x,y)=>zAt(Math.sqrt(Math.max(.001,1-(x/1.36)**2-(y/1.104)**2)),y)
 for(let i=0;i<p.count;i++){
    const x=1.36*p.getX(i),y=1.104*p.getY(i),z=zAt(p.getZ(i),y)
    p.setXYZ(i,x,y,z)
    const c=blend(0xffeab2,blend(0x49bba5,0x87d5af,smooth(.1,1.308,z)),smooth(-.306,-.138,y-.063*x*x))
    cols.push(c.r,c.g,c.b)
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(cols,3));geom.computeVertexNormals()
 mesh(head,geom,surface)
 const smile=[[-.299,-.305],[-.159,-.371],[.009,-.4],[.166,-.366],[.299,-.305]]
 cord(head,0x573937,smile.map(([x,y])=>[x,y,section(x,y)+.009]),.026,21)
 for(const s of [-1,1]){
    ball(head,0x573937,s*.299,-.305,section(.299,-.305)+.009,.026)
    ball(head,0x398e73,s*.14,-.059,section(.14,-.059),.037,.046,.024)
 }
 return section
}
function turtle(parent,from){
 const g=group(parent)
 // A double shell rim, hexagonal plaques and a soft apricot plastron.
 const shell=group(g)
 ball(shell,sole,0,.264,0,2.14,.796,2.236,30)
 ball(shell,deep,0,.663,0,2.352,.792,2.343,32)
 ring(shell,0x367767,0,.827,0,2.201,.178,true,42)
 ring(shell,0xf8bc60,0,.763,0,2.315,.062,true,48)
 for(let i=0;i<18;i++){
    const s=group(shell,0,0,0,i*tau/18)
    ball(s,i%2?0x2d927e:0x56ae83,0,.955,2.098,.393,.25,.289,10).rotation.x=.39
    ball(s,cream,0,.915,2.383,.139,.045,.04,10)
    if(i%2===0)ball(s,0xd5eb8c,0,.601,2.308,.042)
 }
 for(const a of [-1,1]){
    const p=group(shell,a*.467,.285,2.023,a*.16)
    ball(p,sole,0,0,0,.775,.494,.93,20)
 }
 ball(shell,turquoise,0,.339,-2.231,.346,.346,.801).rotation.x=.129
 merge(shell)
 const fins=[]
 for(const s of [-1,1])for(const front of [true,false]){
    const p=group(g,1.75*s,.47,front?.946:-1.222)
    if(!front)p.scale.setScalar(.737)
    const blade=group(p,0,0,0)
    ball(blade,0x4fbba3,.858*s,-.019,0,1.177,.211,.534,18)
    ball(blade,0x8ed7b9,1.525*s,.026,-.201,.787,.144,.373,18).rotation.y=s*.338
    for(let i=0;i<5;i++){
       const r=.15-.017*i
       ball(blade,0xb9e09c,s*(.639+i*.297),.204-i*.012,.176-i*.115,r,.037,r*.827)
    }
    merge(p)
    fins.push({p,s,front})
 }
 const neck=group(g,0,.687,1.934)
 const mask=group(neck,0,.452,.867)
 ball(mask,0x419684,0,-.08,-.961,.818,.621,.778,16)
 const z=muzzle(mask)
 const eyes=[]
 for(const s of [-1,1]){
    const e=group(neck,s*.69,.55,.852+z(.69,.098),.543*s)
    eyes.push(e)
    ball(e,0x135456,0,0,0,.264,.326,.092,20)
    ball(e,0x182d3a,0,.043,.031,.244,.279,.087,20)
    ball(e,0xfff5d0,-.063,.156,.105,.081,.089,.032,12)
    ball(e,cream,.082,-.084,.106,.041,.042,.026)
    merge(e)
    const cheek=group(mask,.895*s,-.222,z(.895,-.222)-.012,s*.689)
    ball(cheek,blush,0,0,0,.208,.109,.074,14)
    for(const m of [-1,1])ball(cheek,0xffd0a5,.067*m,.015,.07,.017,.047,.013).rotation.z=-.351
    for(let j=0;j<3;j++){
      const t=j*pi*.38
      const x=.676+.284*Math.cos(t),y=.512+.129*Math.sin(t)
      ball(mask,0xc5efbc,s*x,y,z(x,y)-.018,.061)
    }
    ball(mask,0x399e83,s*.49,.904,-.16,.253,.467,.177,16).rotation.z=-s*.716
 }
 moon(mask,0xffef9a,0,.61,z(0,.61)+.008,.194,-.32).rotation.x=-.637
 merge(mask)
 // Windblown willow and a lantern no larger than the turtle's eye.
 const crown=group(g,0,1.369,-.428)
 const trunk=group(crown)
 const wood=0x89523b
 cord(trunk,wood,[[-.336,0,-.06],[-.43,.675,-.116],[-.143,1.25,-.111],[-.178,1.987,-.019]],.132)
 for(const s of [-1,1])rod(trunk,wood,[-.26,1.044,-.054],[s*.87,1.606,.119],.091,.061)
 rod(trunk,wood,[-.286,.92,.01],[1.398,1.068,.205],.067)
 rod(trunk,brass,[1.297,1.069,.21],[1.297,.83,.21],.027)
 cyl(trunk,0xffb84d,1.297,.721,.22,.153,.457,.144,7)
 for(const y of [.926,.502])cyl(trunk,0x7f4733,1.297,y,.221,.189,.077,.188,9)
 star(trunk,0xffdf78,1.297,.738,.374,.104)
 const rng=dice(9221+banks[from].i)
 for(let i=0;i<13;i++){
   const a=i*2.377,d=Math.sqrt(i/13),r=.771-.277*d
   const x=1.087*d*Math.cos(a),z=.687*d*Math.sin(a)
   const y=2.31-.487*d+.252*rng()
   ball(trunk,i%3===0?0xa7cc51:i%3===1?0x5aa245:0x71b847,x,y,z,r*1.164,r*.846,r*1.087,12)
   if(i>4)ball(trunk,i%2?0xff8554:gold,x*1.291,y-.14,z+.448,.158)
 }
 for(const [x,z,k] of [[-1.06,.112,1],[-.61,.88,.863],[.526,.732,.961],[1.229,-.409,.706],[-1.196,-.81,.699]])seedling(trunk,from,x,.371,z,k)
 merge(trunk)
 return {g,update(t,face,height,lift){
    g.position.y=height
    g.rotation.y=face
    g.rotation.z=.046*Math.sin(t*2.737)
    g.rotation.x=.042*Math.cos(t*2.36)
    // The head reaches beyond the shingle before the shoulders surface.
    neck.position.z=1.934+1.01*Math.sin(pi*lift)**2
    neck.rotation.y=.223*Math.sin(t*1.718)-.152
    neck.rotation.x=-.054+.132*Math.sin(t*2.65)
    neck.rotation.z=.119*Math.sin(t*1.581)
    const blink=Math.min(1,Math.abs((t+1.053)%3.158-1.578)*9.716+.073)
    for(const e of eyes)e.scale.y=blink
    for(const {p,s,front} of fins){
       const v=t*2.848+(front?0:3.757)+s*.195
       p.rotation.y=s*((front?.272:.835)+.449*Math.cos(v))
       p.rotation.z=s*(-.163+.386*Math.sin(v))
       p.rotation.x=.27*Math.sin(v+.47)
    }
    crown.scale.setScalar(Math.max(.002,lift))
    crown.rotation.z=.075*Math.sin(t*2.138)
 }}
}

// Wrapping waves. These geometries are intentionally small and unlit foam
// is carried in groups so repeated rewinds do not allocate more geometry.
function ripples(parent){
 const g=group(parent)
 const rows=[]
 for(let i=0;i<3;i++){
    const arc=group(g)
    for(const s of [-1,1]){
       const points=[]
       for(let j=0;j<14;j++){
          const a=j*.168-.943+i*.246
          points.push([s*3.314*Math.cos(a),.079,3.29*Math.sin(a)])
       }
       cord(arc,i%2?water:0xe7ffe5,points,i===0?.052:.031,15)
       for(let j=0;j<7;j++)ball(arc,0xe3faff,s*(2.808+.396*Math.cos(i+3*j)),.108+.04*Math.cos(j),.052-j*.177,.083-j*.007,.038,.068)
    }
    merge(arc,{cast:false})
    rows.push(arc)
 }
 return (t,k,x,z)=>{
    g.position.set(x,0,z)
    g.rotation.y=.17*t
    g.visible=k>.25
    rows.forEach((row,i)=>{
       const s=(.532*t+i/3)%1
       row.scale.set(.914+s*.7,1,1.045+s*.444)
       row.position.y=.011+.012*Math.cos(t*4+i)-s**5*.319
    })
 }
}
export function journey(b,row){
 const {root,slab,animate}=b
 const from=row.turtle.from
 const outward=row.type==='driftOff'
 const swimmer=turtle(root,from),wake=ripples(root)
 const bloom=new T.PointLight(0xffd469,1.372,5.763),starboard=new T.PointLight(0x95faff,1.123,6.13)
 root.add(bloom);root.add(starboard)
 const pollen=Array.from({length:19},(_,i)=>i%3?ball(root,0xffe79a,0,0,0,.05):star(root,0xffdd7b,0,0,0,.105))
 animate.push(t=>{
    // Leave the old bed between half a second and two seconds. On arrival
    // the seeds settle first and the animal slips back beneath the tide.
    const u=outward?smooth(.06,2.267,t):1-smooth(3.71,6.29,t)
    const lift=outward?smooth(.12,1.981,t):1-smooth(4.25,6.411,t)
    const bob=lift*(.185+.126*Math.sin(2.732*t))
    const a=outward?smooth(2.59,9.14,t):smooth(-.29,3.273,t)-1
    const z=.698*a,x=1.792*a
    const s=1-u*.517-.119*Math.sin(pi*u)
    slab.scale.set(s,1-.56*u,s)
    slab.position.set(x,1.217*u+bob,z)
    slab.rotation.y=(outward?.49:.608)*u+.43*a
    swimmer.g.position.x=x;swimmer.g.position.z=z
    swimmer.update(t,(outward?.61:.419)+Math.sin(.819*t)*.316+.41*a,mix(-3.11,.015,lift)+bob,smooth(.066,.9,lift))
    bloom.position.set(x+1.233,3.47+bob,z+1.219)
    starboard.position.set(x-.373,3.037,z+4.595)
    bloom.intensity=lift*(1.24+.139*Math.sin(t*4))
    starboard.intensity=.268+lift*.82
    wake(t,lift,x,z)
    pollen.forEach((p,i)=>{
       const v=(t*.443+.618*i)%1
       const phase=i*2.443+t*.294
       const r=(2.019+v*1.423)
       p.visible=lift>.026
       const k=Math.max(.001,Math.sin(v*pi)*lift)
       p.position.set(x+r*Math.cos(phase),.431+3.586*v,z+r*Math.sin(phase))
       p.rotation.y=-.366+t*.865
       p.scale.setScalar((i%3?.059:.126)*k)
    })
 })
}


// At most one living island crosses the open ocean at a time. Keep this
// small silhouette outside the island walk mesh. The close-up replays use
// the same head, lantern, crown and flipper pivots.
export function oceanTraveller(root,t){
 const a=turtle(root,t.from),spray=ripples(root)
 const sand=group(a.g)
 ball(sand,0xc98354,0,1.31,0,2.04,.535,2.021,22)
 ball(sand,0xa2c657,0,1.412,0,1.92,.423,1.895,22)
 for(let i=0;i<17;i++){
    const r=group(sand,0,0,0,i*tau/17)
    ball(r,i%2?0xcc915b:0xe5b576,0,1.338,1.851,.422,.23,.267,8)
 }
 for(let i=0;i<10;i++){
    const angle=tau*i/10
    const s=group(sand,0,0,0,angle)
    seedling(s,t.from,0,1.686,1.376,.5)
 }
 merge(sand)
 const lantern=new T.PointLight(0xffc05f,1.42,4.17)
 const fill=new T.PointLight(0x91edf9,.978,4.845)
 a.g.add(lantern);a.g.add(fill)
 lantern.position.set(1.371,2.997,.893)
 fill.position.set(-1.265,3.612,4.345)
 root.scale.setScalar(.71)
 return (time,x,z,yaw)=>{
    root.position.set(x,0,z)
    root.rotation.y=yaw
    lantern.intensity=1.306+.054*Math.sin(time*5.73)+.147*Math.sin(time*3.16)
    a.update(time,.042*Math.sin(time*.671),.162+.098*Math.cos(time*2.195),1)
    spray(time,1,0,0)
 }
}
