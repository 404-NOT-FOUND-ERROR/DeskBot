// The exact dolls and twenty workbench miniatures used on the street.
// Framed as a desk-size music box, with a lamp on the back of the plinth.
import {T,clear,color,blend,group,ball,cyl,ring,star,moon,lathe,rod,merge,box,cord,ao,tau,atPortraitScale,clamp} from './form.js'
import {portraitDoll,pose} from './folk.js'
import {miniature} from './crafts.js'
import {clothOf} from './dresses.js'

const cream=0xffecc0,peach=0xf19a68,gold=0xffc553,brass=0xbb6934,ink=0x36324b
const inks={
  leaf:[0x1f786a,0x8ac081,0xf1d87e,0xe5828e],
  frog:[0x96444a,0xf6a16e,0xefd966,0xf7d7a5],
  cosmo:[0x264e84,0x79c9d7,0xfce4a1,0xc6b0e3],
  lamb:[0x685487,0xc5a4c5,0xf1c092,0x80bca2],
  moon:[0x235066,0x68b1ae,0xf7d78d,0xef9375]
}
function sprout(p,x,y,z,h,a,c,t){
  const stem=group(p,x,y,z);stem.rotation.z=a
  rod(stem,0x518b60,[0,0,0],[0,h,0],.012,.008,9)
  for(const s of [-1,1]){
    ball(stem,s===1?0x438870:0x89b778,s*.066,h*(s===1?.34:.55),0,.062,.117,.045,16).rotation.z=-s*.85
  }
  const flower=group(stem,0,h,0)
  flower.rotation.y=t
  for(let i=0;i<6;i++){
    const angle=tau*i/6
    ball(flower,c,.072*Math.cos(angle),.072*Math.sin(angle),0,.078,.04,.037,14).rotation.z=angle
  }
  ball(flower,0xffb936,0,0,.029,.055,.055,.042,24)
}
function boxOfMemories(p,look){
  const [a,b,c,d]=inks[look]||inks.moon
  const g=group(p)
  const lip=blend(a,0x2d1b34,.35)
  lathe(g,lip,0,0,0,[[0,-.245],[1.36,-.245],[1.418,-.222],[1.419,-.192],[1.504,-.157],[1.504,-.025],[1.48,0],[0,0]],128)
  lathe(g,a,0,0,0,[[1.42,-.19],[1.514,-.16],[1.514,-.038],[1.46,-.015]],128)
  cyl(g,cream,0,.002,0,1.483,.04,1.5,128)
  cyl(g,blend(b,cream,.43),0,.023,0,1.36,.018,1.36,128)
  for(const h of [-.162,-.031])ring(g,gold,0,h,0,1.505,.014,true,128)
  ring(g,brass,0,.025,0,1.346,.009,true,128)
  for(let i=0;i<56;i++){
    const t=tau*i/56
    const q=group(g,1.514*Math.sin(t),-.097,1.514*Math.cos(t),t)
    if(i%4===0)star(q,gold,0,0,0,.052,4)
    else ball(q,c,0,0,0,.012)
  }
  // A thin brass arch behind the occupants. Charms hang on actual cords.
  const x0=-.08,y0=1.037,r=1.27
  for(const s of [-1,1]){
    const x=x0+s*r,z=-.29
    cyl(g,lip,x,.107,z,.077,.147,.094,28)
    cyl(g,gold,x,.209,z,.059,.062,.074,28)
    rod(g,brass,[x,.213,z],[x,y0,z],.022,.021,16)
    ball(g,gold,x,y0,z,.048)
  }
  cord(g,gold,Array.from({length:61},(_,i)=>[x0+r*Math.cos(i*Math.PI/60),y0+r*Math.sin(i*Math.PI/60),-.29]),.022,100)
  for(let i=0;i<21;i++){
    const t=(i+1)*Math.PI/22
    ball(g,i%4===2?cream:brass,x0+r*Math.cos(t),y0+r*Math.sin(t),-.29,i%4===2?.042:.026)
  }
  for(const [x,y,k]of [[-1.12,1.373,0],[-.87,1.811,1],[.78,1.755,0],[1.04,1.373,2]]){
    const top=y0+Math.sqrt(r*r-(x-x0)**2)
    rod(g,gold,[x,top,-.29],[x,y,-.29],.006,.006)
    if(k===1)moon(g,gold,x,y,-.29,.175,-.5)
    else star(g,k===2?d:cream,x,y,-.29,k?.107:.097,4)
  }
  for(const s of [-1,1]){
    sprout(g,s*1.13,.026,-.19,.707,-s*.23,d,-s*.34)
    sprout(g,s*1.23,.027,.065,.498,-s*.18,cream,-s*.37)
    sprout(g,s*1,.033,.12,.315,-s*.44,c,-s*.49)
    for(let i=0;i<5;i++){
      const y=i*.13
      ball(g,i%2?0x68a86d:0x427a65,s*(1.275-y*.61),.125,.245+y,.156,.074,.072,24).rotation.z=s*(.34+i*.138)
    }
  }
  for(const s of [-1,1]){
    const t=group(g,.75*s,0,.747,s*-.35)
    cyl(t,a,0,.094,0,.376,.128,.377,64)
    ring(t,gold,0,.148,0,.37,.013,true,48)
    cyl(t,cream,0,.174,0,.365,.029,.37,64)
    for(let n=0;n<21;n++)ball(t,c,.376*Math.sin(tau*n/21),.097,.376*Math.cos(tau*n/21),.012)
  }
  atPortraitScale(g)
  merge(g)
  ao(p,0,-.244,0,2.13,1.95,.32)
  for(const s of [-1,1])ao(p,.75*s,.194,.747,.364,.316,.48)
}
function display(p,k,x){
  const g=group(p,x,.192,.747,-Math.sign(x)*.31)
  if(!miniature(g,k))return
  g.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3())
  g.scale.setScalar(Math.min(1.36,.604/Math.max(s.x,s.z),.545/s.y))
}
function lighting(scene){
  scene.add(new T.HemisphereLight(color(0xfff7ec),color(0xf1d0c9),.515))
  const key=new T.DirectionalLight(color(0xfff6e7),.89)
  key.position.set(-3.6,6.9,4.8)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{top:2.9,left:-2.35,right:2.35,bottom:-1.83,near:.1,far:17})
  key.shadow.normalBias=.005;key.shadow.bias=-.00027;key.shadow.radius=3
  key.shadow.camera.updateProjectionMatrix()
  const soft=new T.DirectionalLight(color(0xffdbb5),.96)
  soft.position.set(1.4,2.5,-3.6)
  const fill=new T.DirectionalLight(color(0xcfeffe),.275)
  fill.position.set(5,2,2)
  scene.add(key,soft,fill)
  return key
}
export function theatre(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.outputEncoding=T.sRGBEncoding
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),key=lighting(scene),world=group(scene),stand=group(world)
  const camera=new T.OrthographicCamera(-2,2,2,-2,.1,35)
  camera.position.set(0,3.7,10);camera.lookAt(0,.917,0)
  let actors=[],yaw=0,target=0,drag,old,t=1.45,raf=0,awake=true,stopped=false,disposed=false
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function rebuild(q,guest=false){
    for(const o of actors)for(const m of o.dressing)m.dispose()
    clear(stand)
    actors=[]
    const k=q.look||'moon',r=q.role
    boxOfMemories(stand,k)
    if(r){
      display(stand,r.key,-.75)
      display(stand,r.goal,.75)
    }
    const hero=portraitDoll(0,k,clothOf(q))
    const together=guest&&r?.who
    hero.root.scale.setScalar(together?.937:1.18)
    hero.root.rotation.y=together?.32:-.157
    hero.root.position.set(together?-.594:0,.019,together?.09:-.025)
    actors.push(hero);stand.add(hero.root)
    if(together){
      const bud=portraitDoll(r.who,'moon',{})
      bud.root.position.set(.61,.019,-.027);bud.root.rotation.y=-.425
      bud.root.scale.setScalar(.814)
      actors.push(bud);stand.add(bud.root)
    }
    target=yaw=0;t=1.45;old=null
    resize()
  }
  function draw(){
    if(disposed||!actors.length)return
    world.rotation.y=yaw
    for(const [i,a] of actors.entries())pose(a,t,false,'idle',actors.length>1?(i?-.2:.18):.089)
    renderer.render(scene,camera)
  }
  function animate(now){
    raf=0
    if(!awake||disposed||document.hidden)return
    const dt=old==null?0:clamp((now-old)/1000,0,.05)
    old=now
    yaw+=(target-yaw)*(motion.matches?1:1-Math.exp(-13*dt))
    if(!stopped&&!motion.matches)t+=dt
    draw()
    if(!stopped&&!motion.matches||Math.abs(target-yaw)>.0001)raf=requestAnimationFrame(animate)
  }
  function restart(){
    old=null
    if(!raf&&!disposed&&awake&&!document.hidden)raf=requestAnimationFrame(animate)
  }
  function resize(){
    const a=canvas.clientWidth,b=canvas.clientHeight
    if(!a||!b)return
    const r=a/b,u=Math.max(1.64,1.727/r)
    renderer.setPixelRatio(Math.min(2.4,Math.max(1.45,window.devicePixelRatio||1)))
    renderer.setSize(a,b,false)
    Object.assign(camera,{left:-u*r,right:u*r,bottom:-u,top:u})
    camera.updateProjectionMatrix()
    draw();restart()
  }
  function point(e){
    if(drag&&drag.id===e.pointerId){
      target=clamp(drag.start+(e.clientX-drag.x)*.006,-.865,.865)
      restart()
    }
  }
  function start(e){
    if(!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,start:target,x:e.clientX}
  }
  function end(){drag=null}
  function keys(e){
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return
    target=clamp(e.key==='Home'?0:target+(e.key==='ArrowLeft'?-.29:.29),-.865,.865)
    e.preventDefault();restart()
  }
  const events=[[canvas,'pointerdown',start],[canvas,'pointermove',point],[canvas,'lostpointercapture',end],
    [canvas,'keydown',keys],[document,'visibilitychange',restart],[motion,'change',restart]]
  for(const [p,k,f]of events)p.addEventListener(k,f)
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility=new IntersectionObserver(([a])=>{awake=a.isIntersecting;if(awake)restart()})
  visibility.observe(canvas)
  return {show:rebuild,center:()=>{target=0;restart()},pause(v){stopped=v;restart()},dispose(){
    disposed=true
    cancelAnimationFrame(raf)
    for(const [p,k,f]of events)p.removeEventListener(k,f)
    observer.disconnect();visibility.disconnect()
    for(const a of actors)for(const m of a.dressing)m.dispose()
    clear(stand)
    key.shadow.map?.dispose()
    renderer.dispose()
  }}
}
