import {T,clamp,ao,clear} from './form.js'
import {theatre} from './cove.js'

// Keep one context across all leaves and promptly free it on close.
// All animation is a function of seconds, never of the frame count.
export function boxCamera(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.outputEncoding=T.sRGBEncoding
  renderer.setClearColor(0,0)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene()
  const cam=new T.PerspectiveCamera(21.9,1,.1,64)
  const hemi=new T.HemisphereLight(0xfffcf6,0xffc7a8,.536)
  const sun=new T.DirectionalLight(0xffecc9,.705)
  const rim=new T.DirectionalLight(0xccffff,.596)
  const front=new T.DirectionalLight(0xe8f6ff,.083)
  rim.position.set(3,4,-6)
  front.position.set(.151,1,8)
  sun.position.set(-4,8,5)
  sun.target.position.set(0,1.08,0)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-3.51,right:3.51,bottom:-3.66,top:3.66,near:.5,far:18})
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.00039
  sun.shadow.normalBias=.006
  scene.add(sun,sun.target,rim,hemi,front)
  ao(scene,0,-.685,0,3.095,2.994,.47)
  ao(scene,0,-.669,.024,2.055,2.266,.39)
  let box,pair,size=1,dead=false,viewWidth=1,viewHeight=1
  function resize(w,h,dpr=clamp(window.devicePixelRatio||1,w>580?1.22:1.55,2)){
    if(!w||!h)return
    viewWidth=w;viewHeight=h
    cam.aspect=w/h
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
    cam.updateProjectionMatrix()
    size=Math.max(5.295,5.909/cam.aspect)
  }
  function drop(){
    if(pair)for(const q of pair)q.set.dispose()
    else box?.dispose()
    box=pair=null
  }
  function change(page,note){
    drop()
    if(page.duet){
      pair=page.duet.map(({page,mark})=>({page,set:theatre(scene,page,mark)}))
      return
    }
    box=theatre(scene,page,note)
    lighting(page)
  }
  function lighting(page){
    hemi.color.setHex(page.evening?0xe1ecff:0xfffcf6)
    sun.color.setHex(page.evening?0xffce9b:0xffedce)
    rim.intensity=page.evening?.575:.382
  }
  function draw(t,yaw=.176,pitch=.238,zoom=1,over={}){
    if(dead)return
    // Two separately lit, synchronised stages, sharing a single WebGL
    // context and a shadow atlas. Scissor does not crop the lamp atlas.
    if(pair){
      const w=viewWidth/2,h=viewHeight
      renderer.setScissorTest(true)
      try{
        for(const [i,row]of pair.entries()){
          for(const r of pair)r.set.root.visible=r===row
          renderer.setViewport(w*i,0,w,h)
          renderer.setScissor(w*i,0,w,h)
          lighting(row.page)
          shot(row.set,w/h,t,yaw,pitch,zoom,over)
        }
      }finally{
        renderer.setScissorTest(false)
        renderer.setViewport(0,0,viewWidth,viewHeight)
      }
    }else if(box)shot(box,viewWidth/viewHeight,t,yaw,pitch,zoom,over)
  }
  function shot(box,aspect,t,yaw,pitch,zoom,over){
    if(cam.aspect!==aspect){
      cam.aspect=aspect
      cam.updateProjectionMatrix()
      size=Math.max(5.295,5.909/cam.aspect)
    }
    box.spin(t)
    const mid=over.mid??(.925+(zoom-1)*.545-(pitch-.23)*1.28)
    const r=over.dist??size/(2*zoom*Math.tan(T.MathUtils.degToRad(cam.fov/2)))
    const co=Math.cos(pitch)*r
    const x=over.x??.112,z=over.z||0
    cam.position.set(x+co*Math.sin(yaw),mid+r*Math.sin(pitch),z+co*Math.cos(yaw))
    cam.lookAt(x,mid,z)
    renderer.render(scene,cam)
  }
  const dispose=()=>{
    if(dead)return
    dead=true;drop();clear(scene);sun.shadow.map?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {draw,change,resize,dispose,get root(){return box?.root},report:()=>({...renderer.info.render,...renderer.info.memory})}
}

export function parlour(canvas,reduced){
  const studio=boxCamera(canvas)
  let time=1.242,t0,raf=0,drag,closed=false,paused=reduced
  let yaw=.166,pitch=.232,zoom=1,wantY=yaw,wantP=pitch,wantZ=zoom,dirty=false
  const controller=new AbortController()
  const options={signal:controller.signal}
  const dialog=canvas.closest('dialog')
  function finish(){
    if(closed)return
    closed=true
    cancelAnimationFrame(raf)
    controller.abort()
    observer.disconnect();watcher.disconnect()
    studio.dispose()
  }
  const step=stamp=>{
    raf=0
    if(!canvas.isConnected||!dialog?.open)return finish()
    if(document.hidden)return
    const dt=clamp((stamp-(t0??stamp))/1000,0,.091)
    t0=stamp
    if(!paused)time+=dt
    const a=reduced||drag?1:1-Math.exp(-13*dt)
    const gap=Math.abs(wantY-yaw)+Math.abs(wantP-pitch)+Math.abs(wantZ-zoom)
    yaw+=(wantY-yaw)*a;pitch+=(wantP-pitch)*a;zoom+=(wantZ-zoom)*a
    if(dirty||gap>.00001||!paused)studio.draw(time,yaw,pitch,zoom)
    dirty=false
    if(!paused||gap>.00001)raf=requestAnimationFrame(step)
  }
  const draw=()=>{if(!closed&&!raf){t0=null;raf=requestAnimationFrame(step)}dirty=true}
  const fit=()=>{
    studio.resize(canvas.clientWidth,canvas.clientHeight)
    draw()
  }
  const observer=new ResizeObserver(fit)
  const watcher=new MutationObserver(()=>{if(!dialog?.open||!canvas.isConnected)finish()})
  watcher.observe(dialog,{childList:true,attributes:true,attributeFilter:['open'],subtree:true})
  observer.observe(canvas)
  dialog.addEventListener('close',finish,options)
  document.addEventListener('visibilitychange',draw,options)
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,startY:yaw,startP:pitch}
  },options)
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return
    wantY=clamp(drag.startY+(drag.x-e.clientX)*.0061,-.656,.656)
    wantP=clamp(drag.startP+(e.clientY-drag.y)*.0048,.037,.543)
    draw()
  },options)
  canvas.addEventListener('lostpointercapture',()=>{drag=null},options)
  canvas.addEventListener('pointercancel',()=>{drag=null},options)
  fit()
  return {
    change(page,m){
      studio.change(page,m)
      time=1.242
      yaw=wantY=page.stage==='arrival'?.275:page.preview?.153:page.cast.length===2?.131:.171
      pitch=wantP=.23
      zoom=wantZ=1
      draw()
    },
    sethold(on){paused=on;draw()},
    nearer(on){wantZ=on?1.592:1;draw()},
    center(){wantY=.16;wantP=.229;wantZ=1;draw()},
    expose(){
      if(closed||!canvas.clientWidth||!canvas.clientHeight)throw Error('请重新翻开这一页。')
      const leaf=document.createElement('canvas')
      const n=leaf.height=leaf.width=1472
      // Size and draw within one browser frame. Restore the exact lens and
      // clock even if the device cannot allocate a high-resolution canvas.
      try{
        studio.resize(n,n,1)
        studio.draw(time,yaw,pitch,.896)
        leaf.getContext('2d',{willReadFrequently:true}).drawImage(canvas,0,0)
      }finally{
        studio.resize(canvas.clientWidth,canvas.clientHeight)
        studio.draw(time,yaw,pitch,zoom)
        t0=null
      }
      return leaf
    },
    get paused(){return paused},
    dispose:finish
  }
}
