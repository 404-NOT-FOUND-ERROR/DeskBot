import {esc} from './ui.js'
const cache=new Map(),r=Math.PI/180
const look={milk:'#faf0d6',indigo:'#768db2',coral:'#ed8e76'}
let active=null,pat=0
const dispose=()=>{
  if(active)active.dispose()
  active=null
}
export function touch(){
  pat=performance.now()
  active?.pat?.()
}
export function motion(detail){
  active?.motion?.(detail)
}
async function geometry(catalog,k){
  if(cache.has(k))return cache.get(k)
  const p=(async()=>{
    const packet=catalog.packets[k],response=await fetch('/mesh/'+k+'.bin')
    if(!response.ok)throw Error('模型加载失败')
    const bytes=await response.arrayBuffer()
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('')
    if(hash!==packet.sha)throw Error('模型校验失败')
    const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
    const [n,f]=new Uint32Array(data,0,2)
    if(n!==packet.n||f!==packet.f||data.byteLength!==8+n*(packet.rgb?21:18)+f*12)throw Error('网格尺寸异常')
    const T=window.THREE,g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(data,8,n*3),3))
    g.setAttribute('normal',new T.BufferAttribute(new Int16Array(data,8+(n+f)*12,n*3),3,true))
    g.setIndex(new T.BufferAttribute(new Uint32Array(data,8+n*12,f*3),1))
    if(packet.rgb)g.setAttribute('color',new T.BufferAttribute(new Uint8Array(data,8+n*18+f*12,n*3),3,true))
    g.computeBoundingSphere()
    return g
  })()
  cache.set(k,p)
  if(cache.size>58){
    const drop=[...cache.keys()].find(x=>!catalog.common.some(q=>q.packet===x))
    cache.delete(drop)
  }
  p.catch(()=>cache.delete(k))
  return p
}
function face(el,mood,accent,closed,patting,gaze,breath){
  const c=el.getContext('2d')
  c.clearRect(0,0,512,512)
  const glow=c.createRadialGradient(180,72,30,255,254,264)
  glow.addColorStop(0,'#2a3b4b');glow.addColorStop(.73,'#112230');glow.addColorStop(.98,'#0c1422');glow.addColorStop(1,'#273744')
  c.fillStyle=glow
  c.beginPath();c.arc(256,256,255,0,2*Math.PI);c.fill()
  c.lineCap='round'
  const mint='#acffe3',a=accent||mint
  c.save();c.translate(gaze*14,breath*2)
  for(const d of [-1,1]){
    const x=256+d*90
    c.strokeStyle=a;c.fillStyle=a;c.shadowColor=a;c.shadowBlur=13;c.lineWidth=21
    if(patting||closed){
      c.beginPath();c.moveTo(x-31,235);c.quadraticCurveTo(x,patting?183:closed===2?267:235,x+31,235);c.stroke()
    }else{
      const h=mood==='认真'?56:85
      c.beginPath();c.roundRect(x-24,224-h/2,48,h,23);c.fill()
      c.shadowBlur=0;c.fillStyle='#fafffd';c.beginPath();c.arc(x-5,207,8,0,2*Math.PI);c.fill()
    }
    c.fillStyle='#ffa69c';c.shadowColor='#ff8d93';c.shadowBlur=11
    c.beginPath();c.ellipse(x+d*25,294,patting?36:25,9,0,0,2*Math.PI);c.fill()
  }
  c.shadowColor=a;c.lineWidth=12;c.strokeStyle=a;c.fillStyle=a
  c.beginPath()
  if(patting){c.moveTo(226,285);c.bezierCurveTo(237,342,275,342,286,285);c.closePath();c.fill()}
  else if(mood==='好奇'||closed===2){c.ellipse(256,294,10,13,0,0,Math.PI*2);c.stroke()}
  else {c.moveTo(231,281);c.quadraticCurveTo(256,308,281,281);c.stroke()}
  c.restore()
  c.strokeStyle='rgba(255,255,255,.095)';c.lineWidth=10
  c.beginPath();c.arc(256,256,224,3.72,4.41);c.stroke()
}
function fallback(host,u,model,inspect){
  if(inspect){
    const el=document.createElement('img')
    el.alt='S17 实物几何静帧，可在下方切换视角'
    el.src='/models/'+model.id+'/hero.'+u.defs.media.previews
    el.className='photo'
    host.replaceChildren(el)
    host.setAttribute('data-static','1')
    const actions=host.closest('.viewer')?.querySelector('.viewercontrols')
    if(actions)actions.hidden=true
    const hint=host.closest('.viewer')?.querySelector('.viewhint')
    if(hint)hint.textContent='当前设备使用实物网格静帧'
    return
  }
  host.innerHTML='<span class="simplebody"></span><span class="simplehead"><canvas width="512" height="512"></canvas></span>'
  const c=host.querySelector('canvas'),w=u.state.world
  if(model)host.classList.add('dressed',model.head)
  let stop=false
  const paint=()=>{
    if(stop)return
    const t=performance.now()
    const still=u.state.tools.timer?.kind==='focus'||!u.state.dialogue.prefs.motion
    face(c,w.mood,u.defs.expressionProfiles[model?.head??'base'].light,w.action==='sleep'?2:!still&&t%5700<180,pat>0&&t-pat<1800,still?0:Math.sin(t*.0008),still?0:Math.sin(t*.003))
  }
  paint()
  const fixed=u.state.tools.timer?.kind==='focus'||!u.state.dialogue.prefs.motion||window.matchMedia('(prefers-reduced-motion:reduce)').matches
  const timer=fixed?null:setInterval(paint,180)
  active={dispose:()=>{stop=true;clearInterval(timer)},pat:paint}
}


let gpu=null,stamp=0
export async function mount(u){
  let host=document.querySelector('#robot,#viewer3d')
  const inspect=host?.id==='viewer3d',w=u.state.world
  const model=u.catalog.models.find(x=>x.id===(inspect?u.model:w.wear?.model))
  const night=!inspect&&host?.closest('.dark')!=null
  const key=[u.lab,inspect,night,u.state.tools.timer?.kind,model?.id,w.action,w.mood,u.state.dialogue.prefs.motion,inspect?u.paint:w.wear?.color].join(':')
  if(host&&active?.key===key&&gpu&&active.loaded){
    active.rehome(host)
    return
  }
  const gen=++stamp
  dispose()
  if(!host)return
  host.setAttribute('aria-label','S17 '+(model?.title??'原型'))
  const T=window.THREE
  let renderer
  try{
    if(!T||!window.DecompressionStream)throw Error('3D 不可用')
    if(!gpu)gpu=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
    renderer=gpu
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
    renderer.outputEncoding=T.sRGBEncoding
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=inspect?1.03:night?.84:.99
  }catch{return fallback(host,u,model,inspect)}
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label',inspect?'可旋转装配模型':'同桌 '+w.name)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-85,85,85,-85,.1,2200)
  const head=new T.Group(),body=new T.Group()
  cam.up.set(0,0,1)
  scene.add(head,body)
  const hemi=new T.HemisphereLight(night?0x8aa3fa:0xfffaef,night?0x8886b7:0xbbc6df,night?.41:.37)
  hemi.position.set(0,0,1);scene.add(hemi)
  const lights=night?[[-194,76,82,0xffc78c,1.06],[130,90,240,0xb3c6ff,.48],[180,-145,105,0x8a99ff,.85],[0,150,50,0xe6eaff,.16]]:[[175,114,255,0xfff5e6,.86],[-165,117,80,0xbbd7ff,.23],[-68,-155,160,0xffdfc1,.67],[150,-133,68,0xffe4ca,.25]]
  for(const [x,y,z,col,k] of lights){
    const l=new T.DirectionalLight(col,k)
    l.position.set(x,y,z);scene.add(l)
  }
  const mats=[],pieces=[],size=model?model.mm[2]+2:100,tall=size*.5
  let yaw=inspect?20:-8,tilt=inspect?13:11,split=0,spin=0,zoom=1,pair=null,ready=false
  let h=0,width=0,destroyed=false,manager
  const orient=()=>{
    const d=400
    cam.position.set(d*Math.sin(yaw*r)*Math.cos(tilt*r),d*Math.cos(yaw*r)*Math.cos(tilt*r),tall+d*Math.sin(tilt*r))
    cam.lookAt(0,0,tall)
    const aspect=width/Math.max(h,1),span=(size+(inspect?23:10)+split*.55)*Math.max(1,(inspect?1:.91)/Math.max(aspect,.1))/zoom
    cam.left=-span*aspect/2;cam.right=-cam.left;cam.top=span/2;cam.bottom=-cam.top
    cam.updateProjectionMatrix()
  }
  const paint=()=>{
    if(!destroyed&&ready&&width&&h&&host.isConnected)renderer.render(scene,cam)
  }
  const resize=()=>{
    if(destroyed)return
    h=host.clientHeight;width=host.clientWidth
    if(!h||!width)return
    renderer.setSize(width,h,false);orient();paint()
  }
  const resizeObserver=new ResizeObserver(resize)
  const home=el=>{
    resizeObserver.disconnect()
    host=el
    host.replaceChildren(canvas)
    host.setAttribute('aria-label','S17 '+(model?.title??'原型'))
    if(ready)host.setAttribute('data-ready','true')
    resizeObserver.observe(el);resize()
  }
  const painter=document.createElement('canvas')
  painter.width=painter.height=512
  const texture=new T.CanvasTexture(painter);texture.encoding=T.sRGBEncoding
  const disk=new T.CircleGeometry(27.53,128)
  const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false})
  const screen=new T.Mesh(disk,mat)
  screen.position.set(.238,13.07,72.805)
  screen.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
    new T.Vector3(-1,0,0),new T.Vector3(0,-.34202,.93969),new T.Vector3(0,.93969,.34202)))
  head.add(screen)
  const updateView=o=>{
    if(o.yaw!=null)yaw=+o.yaw
    if(o.tilt!=null)tilt=+o.tilt
    if(o.zoom!=null)zoom=+o.zoom
    if(o.spin!=null)spin=+o.spin
    if(o.split!=null){
      split=+o.split
      for(const [mesh,data] of pieces)mesh.position.fromArray(data.delta||[0,0,0]).multiplyScalar(split/100)
    }
    head.rotation.z=spin*r;orient();paint()
  }
  const down=e=>{
    if(!inspect)return
    pair={x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  }
  const move=e=>{
    if(!inspect||!pair)return
    yaw+=(e.clientX-pair.x)*.52;tilt=Math.max(-80,Math.min(80,tilt+(e.clientY-pair.y)*.4))
    pair.x=e.clientX;pair.y=e.clientY;orient();paint()
  }
  const up=e=>{pair=null}
  canvas.onpointerdown=down;canvas.onpointermove=move;canvas.onpointerup=up;canvas.onpointercancel=up
  const animated=!inspect&&u.state.tools.timer?.kind!=='focus'&&u.state.dialogue.prefs.motion&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches
  const sleepy=w.action==='sleep',profile=u.defs.expressionProfiles[model?.head??'base']
  let timer=null,last=''
  const draw=()=>{
    if(destroyed||document.hidden)return
    const t=performance.now(),p=pat>0&&t-pat<1550&&!inspect
    const blink=animated&&t%profile.blink<(model?.head==='peach'?260:170)
    const turn=animated?(p?Math.sin((t-pat)*.008)*7:sleepy?0:profile.turn*Math.round(Math.sin(t*(model?.head==='whale' ? .00032 : .00045))*3)/3):0
    const closed=sleepy&&!p?2:blink?1:0
    const gaze=animated&&(!sleepy||p)?Math.round(Math.sin(t*.0008)*3)*.25:0
    const state=[p,closed,gaze,turn].join('-')
    if(state===last)return
    last=state
    face(painter,w.mood,profile.light,closed,p,gaze,model?.head==='orbit'&&Math.abs(gaze)>.35?-5:0)
    texture.needsUpdate=true
    if(!inspect)head.rotation.z=turn*r
    paint()
  }
  active=manager={key,loaded:false,rehome:home,pat:draw,motion:updateView,dispose(){
    destroyed=true;clearInterval(timer);resizeObserver.disconnect()
    canvas.onpointerup=canvas.onpointercancel=canvas.onpointerdown=canvas.onpointermove=null
    mats.forEach(m=>m.dispose())
    texture.dispose();disk.dispose();mat.dispose()
    renderer.renderLists.dispose()
  }}
  home(host)
  try{
    const parts=u.catalog.common.concat(model?.pieces||[])
    const gs=await Promise.all(parts.map(q=>geometry(u.catalog,q.packet)))
    if(destroyed||gen!==stamp)return
    const tone=inspect?u.paint:w.wear?.color
    for(const [i,q] of parts.entries()){
      const g=gs[i],tinted=g.hasAttribute('color')&&(!tone||tone==='original')
      const tint=look[tone]||(tone==='clay'?'#e5ded3':null)
      const color=tinted?'#ffffff':q.type==='inner'?(q.id==='glass'?'#12222c':q.id==='base'?'#ede8da':'#f5f0e5'):tint&&['head','body'].includes(q.type)?tint:q.color
      const m=new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:q.type==='mag'?.25:.58,
        metalness:q.type==='mag'?.8:.025,vertexColors:tinted,side:T.DoubleSide})
      mats.push(m)
      const mesh=new T.Mesh(g,m)
      pieces.push([mesh,q])
      ;(q.parent==='head'?head:body).add(mesh)
    }
    ready=true;manager.loaded=true
    host.setAttribute('data-ready','true')
    draw();resize()
    if(!inspect)timer=setInterval(draw,animated?120:500)
  }catch(err){
    if(destroyed)return
    console.warn(err.message);dispose();fallback(host,u,model,inspect)
  }
}
