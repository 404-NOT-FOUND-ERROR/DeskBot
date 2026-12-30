// The preview uses a separate, disposable renderer. The exported model is
// rebuilt from a validated local recipe, without any preview transforms.
import {I,$,openDialog} from '../town/ui.js'
import {T,clamp,V,color,group,cyl,ring,merge,clear,ao} from './form.js'
import {festivalLights} from './halos.js'
import {catalog} from './parcels.js'
import {schemes} from './frontage.js'
import {assemble,finishes,recipe,label} from './asset-kit.js'
import {rayNames} from './skates.js'
import {bridgeOptions,bridgeTitle,bridgeSize} from './bridge-kit.js'
import {exhibitNames} from './tidecraft.js'
import {exportGlb} from './parcel-glb.js'

const groups=[
  ['园艺与机械',['wheel','carousel','orrery','mill','palmhouse']],
  ['街道与林地',['bridge','shop','cabin','tree','lamp','bench','cart','sprout','cloudRay']],
  ['原物与作品',['swell','stillSea','sunBraid']]
]
const rgb=n=>'#'+n.toString(16).padStart(6,'0')
export const tool=(id,txt,sym,cl='')=>`<button class="seedBtn ${cl}" type="button" data-kit="${id}">${I(sym,16)}${txt}</button>`
export const save=(filename,type,data)=>{
  const anchor=document.createElement('a')
  const url=URL.createObjectURL(new Blob([data],{type}))
  anchor.href=url
  anchor.download=filename
  anchor.click()
  setTimeout(()=>URL.revokeObjectURL(url),15000)
}
export function buildView(frame,readout,{film=false,create=assemble,progress,district=false,pick}={}){
  const home=film?[.178,.181]:district?[.433,.713]:[.545,.326]
  const canvas=$('canvas',frame)
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false})
  renderer.outputEncoding=T.sRGBEncoding
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.setClearColor(0,0)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,140)
  const sky=new T.HemisphereLight(0xffffff,0xe8b49b,1.19)
  const sun=new T.DirectionalLight(0xfff0ce,1.35)
  const rim=new T.DirectionalLight(0xc8ffff,.52)
  rim.position.set(6,5,-9)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.2,far:74})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00029
  sun.shadow.normalBias=.011
  scene.add(sky,sun,sun.target,rim)
  const plinth=group(scene)
  let halos,asset,night=false,playing=!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let [angle,tilt]=home
  let dist=1,span=1,radius=1,axis=1,time=0,drag,ready=false
  let presentation=1,underside=0
  const aim=V()
  let selected=null
  let raf=0,prev=0,dirty=true,disposed=false
  const sync=()=>{dirty=true}
  const measure=()=>{
    const w=Math.max(frame.clientWidth,1),h=Math.max(frame.clientHeight,1)
    const aspect=w/h
    renderer.setSize(w,h,false)
    const c=Math.cos(tilt),s=Math.sin(tilt)
    const bottom=(axis+underside)*c+radius*s
    const top=(asset?.bounds.max.y-axis)*c+Math.max(radius*.45,span*.185)*s
    let dx=0,offset=0,half
    if(district&&asset?.frame){
      // Frame the projected section, including the ridge, for every camera
      // bearing. Do not rescale as houses appear during the growth study.
      const u=Math.sin(angle),v=Math.cos(angle)
      let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity
      for(const [x,y,z] of asset.frame){
        const a=v*x-u*z,h=c*(y-axis)-s*(u*x+v*z)
        l=Math.min(l,a);r=Math.max(r,a)
        b=Math.min(b,h);t=Math.max(t,h)
      }
      const topRoom=Math.min(.13,35/h),baseRoom=Math.min(.184,57/h)
      half=Math.max((r-l)*.536/aspect,(t-b)*.523/(1-topRoom-baseRoom))/dist
      if(aim.lengthSq()<.00001){dx=(l+r)*.5;offset=(t+b)*.5+half*(topRoom-baseRoom)}
      else offset=half*(topRoom-baseRoom)
    }else{
      half=Math.max(.718*(top+bottom),radius*1.158/aspect)/dist/presentation
      offset=(top-bottom)*.5-half*.017
    }
    cam.top=half+offset;cam.bottom=-half+offset
    cam.right=aspect*half+dx;cam.left=-aspect*half+dx
    cam.updateProjectionMatrix()
    sync()
  }
  // Resizing a WebGL canvas discards its colour attachment even on pause.
  // Measure and schedule a single fresh render, including after rotation.
  const ro=new ResizeObserver(()=>{measure();update()})
  const lighting=()=>{
    frame.classList.toggle('blueHour',night)
    sky.color.copy(color(night?0x9cb6fc:0xfffcf2))
    sky.groundColor.copy(color(night?0xb583b5:0xf7cbb2))
    sky.intensity=night?.627:.764
    sun.intensity=night?.744:.909
    sun.color.copy(color(night?0xbdd9ff:0xffebcc))
    rim.color.copy(color(night?0xff9562:0xbaffff))
    rim.intensity=night?1.17:.38
    if(asset?.glass)asset.glass.emissiveIntensity=night?1.34:.206
    sync()
  }
  const redraw=()=>{
    const distance=Math.max(42,1.35*span)
    cam.position.set(distance*Math.sin(angle)*Math.cos(tilt),axis+distance*Math.sin(tilt),distance*Math.cos(angle)*Math.cos(tilt))
    cam.position.add(aim)
    cam.lookAt(aim.x,aim.y+axis,aim.z)
    if(selected)selected.update(cam)
    halos?.update(night?1:0)
    renderer.render(scene,cam)
    progress?.(time,playing)
    dirty=false
  }
  const refresh=(stamp=0)=>{
    if(disposed)return
    if(!frame.isConnected||!frame.closest('dialog[open]'))return dispose()
    if(ready&&(!document.hidden||dirty)){
      if(playing&&asset.duration){
        if(prev){
          const next=time+Math.max(0,Math.min(.1,(stamp-prev)/1000))
          time=asset.oneShot?Math.min(asset.duration,next):next%asset.duration
          if(asset.oneShot&&time>=asset.duration){playing=false;readout(asset.meta,false)}
        }
        asset.sample(time)
        sync()
      }
      if(dirty)redraw()
    }
    prev=stamp
    if(ready&&playing&&asset?.duration)raf=requestAnimationFrame(refresh)
    else raf=0
  }
  const update=()=>{if(!raf&&!disposed){prev=0;raf=requestAnimationFrame(refresh)}}
  const change=cfg=>{
    const next=create(cfg)
    selected=null;aim.setScalar(0)
    halos?.dispose()
    asset?.dispose()
    asset=next
    scene.add(asset.root)
    halos=festivalLights(T,scene,asset.root)
    time=film?(playing?.31:asset.marks.at(-1).focus):0
    if(district){time=asset.oneShot&&!playing?asset.duration:0;asset.sample(time)}
    if(film)asset.sample(time)
    const size=asset.extent
    span=Math.max(size.x,size.y,size.z)
    axis=asset.bounds.max.y*.425
    radius=Math.max(Math.hypot(size.x,size.z)*.511,span*.301)
    // Deep retaining walls must fit entirely inside the preview turntable.
    let footing=0
    const v=V()
    asset.root.traverse(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
        if(v.y<.002)footing=Math.max(footing,Math.hypot(v.x,v.z))
      }
    })
    radius=Math.max(radius,footing*1.163)
    presentation=film||district?1.025:clamp(Math.pow(cfg.scale,.283),.782,1.09)
    underside=Math.max(-asset.bounds.min.y+.026*span,.103*span)
    clear(plinth)
    if(district){
      home[0]=size.z>1.25*size.x?1.203:.346
      axis=asset.bounds.max.y*.365
      radius=asset.radius
      underside=2.143
      cam.far=Math.max(140,span*4)
      angle=home[0];tilt=home[1];dist=1
    }else if(film){
      span=4.35;axis=1.661;radius=2.392;underside=.018
      ao(plinth,0,0,0,2.647,2.314,.48)
    }else{
    // A cutaway presentation disc hides the extra depth of foundations.
    cyl(plinth,0x1d5559,0,-span*.048,0,radius*.993,span*.089,radius*.941,80)
    ring(plinth,0xfbd076,0,-span*.039,0,radius*.981,span*.0068,true,80)
    cyl(plinth,0xfde3ac,0,-span*.016,0,radius,span*.032,radius,80)
    cyl(plinth,cfg.kind==='bridge'?0x77bdc4:0x94bf9c,0,-span*.0035,0,radius*.937,span*.008,radius*.937,80)
    merge(plinth)
    ao(plinth,0,0,0,size.x*.655,size.z*.711,.48)
    if(asset.bounds.min.y < -span*.086){
      // Preview-only lower pedestal. It is never part of a GLB.
      const cut=underside-span*.075
      cyl(plinth,0x255659,0,-span*.075-cut*.5,0,radius*.932,cut,radius*.897,80)
    }
    }
    const lightSpan=Math.max(1,span/24)
    sun.shadow.camera.far=74*lightSpan
    sun.position.set(-17*lightSpan,25*lightSpan+axis,13*lightSpan)
    sun.target.position.set(0,axis,0)
    const reach=span*.886
    Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=Math.min(.025,span*.003)
    ready=true
    lighting();measure();update()
    readout(asset.meta,playing)
  }
  const reset=()=>{aim.setScalar(0);angle=home[0];tilt=home[1];dist=1;measure();update()}
  const orbit=(x,y)=>{angle+=x;tilt=clamp(tilt+y,.073,1.25);measure();update()}
  const zoom=n=>{dist=clamp(dist*n,.73,2.7);measure();update()}
  canvas.onpointerdown=ev=>{
    if(!ev.isPrimary)return
    drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId,length:0}
    canvas.setPointerCapture(ev.pointerId)
  }
  canvas.onpointermove=ev=>{
    if(drag?.id!==ev.pointerId)return
    drag.length+=Math.hypot(drag.x-ev.clientX,drag.y-ev.clientY)
    orbit((drag.x-ev.clientX)*.012,(ev.clientY-drag.y)*.008)
    drag.x=ev.clientX;drag.y=ev.clientY
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=ev=>{
    const tap=pick&&ev.pointerId===drag?.id&&drag.length<6
    drag=null
    if(!tap)return
    const frame=canvas.getBoundingClientRect()
    const cursor=new T.Vector2((ev.clientX-frame.x)*2/frame.width-1,1-(ev.clientY-frame.y)*2/frame.height)
    const ray=new T.Raycaster()
    ray.setFromCamera(cursor,cam)
    let object=ray.intersectObject(asset.root,true)[0]?.object
    while(object&&!object.userData.plot)object=object.parent
    pick(object?.userData.plot)
  }
  canvas.onwheel=ev=>{ev.preventDefault();zoom(Math.exp(-clamp(ev.deltaY,-200,200)*.0014))}
  canvas.onkeydown=ev=>{
    const a={ArrowLeft:[-.21,0],ArrowRight:[.21,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[ev.key]
    if(a)orbit(...a)
    else if(ev.key==='+'||ev.key==='=')zoom(1.17)
    else if(ev.key==='-')zoom(.86)
    else if(ev.key==='Home')reset()
    else return
    ev.preventDefault()
    ev.stopPropagation()
  }
  const modal=frame.closest('dialog')
  const observer=new MutationObserver(()=>{
    if(!frame.isConnected||!modal.open)dispose()
  })
  const dispose=()=>{
    if(disposed)return
    disposed=true
    observer.disconnect();ro.disconnect()
    cancelAnimationFrame(raf)
    halos?.dispose()
    asset?.dispose()
    clear(plinth)
    sun.shadow.map?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  observer.observe(modal,{attributes:true,attributeFilter:['open'],childList:true})
  ro.observe(frame)
  return {dispose,change,reset,zoom,
    locate(id,marker,focus=false){
      const child=asset?.root.getObjectByProperty('name',marker?.dataset.node)
      const record=asset?.meta.lots?.find(s=>s.id===id)
      if(!marker||!record||!child){selected=null;sync();update();return}
      const [x,y,z]=record.position
      const h=catalog[record.kind].height*record.scale
      const once=V()
      if(focus){
        aim.set(x,y+.416*h-axis,z)
        dist=2.45
        measure()
      }
      selected={update(camera){
        camera.updateMatrixWorld(true)
        const scale=child.scale.x/record.scale
        once.set(x,y+(h+.41)*scale,z).project(camera)
        marker.hidden=scale<.34||Math.abs(once.x)>.8||once.y>.772||once.y<-.672
        marker.style.left=(50+once.x*50)+'%'
        marker.style.top=(50-once.y*50)+'%'
      }}
      sync();update()
    },
    light(){night=!night;lighting();update();return night},
    seek(next,pause=true){
      if(pause)playing=false
      time=clamp(next,0,asset.duration)
      asset.sample(time)
      sync();update()
      readout(asset.meta,playing)
    },
    play(){playing=!playing;if(playing&&asset.oneShot&&time>=asset.duration)time=0;update();readout(asset.meta,playing);return playing}
  }
}
export function studio(region,back,returnName='游园图') {
  let config=recipe({kind:region?.feature,biome:region?.biome,variation:region?.hub?.variation,scale:region?.hub?.scale})
  let lastBridge=bridgeSize(config)
  const specs=Object.entries(bridgeOptions).map(([field,[caption,min,max,_value,step]])=>
    '<label>'+caption+'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" inputmode="decimal" data-span="'+field+'"></label>'
  ).join('')
  const kinds=groups.map(([heading,kinds])=>`<optgroup label="${heading}">${kinds.map(k=>'<option value="'+k+'">'+catalog[k].name+'</option>').join('')}</optgroup>`).join('')
  const swatches=Object.keys(schemes).map(k=>{
    const [a,b,c]=schemes[k].map(rgb)
    return `<button type="button" aria-label="${finishes[k]}" title="${finishes[k]}" data-paint="${k}" style="--c1:${a};--c2:${b};--c3:${c}"></button>`
  }).join('')
  openDialog('街景造物架',`<div class="kitLayout">
    <section class="kitView"><canvas aria-label="旋转查看模型。方向键转动，加减键缩放，Home 键复位" tabindex="0"></canvas>
      <div class="kitStamp"><span id="kitIndex"></span>　/　洄水镇</div>
      <div class="kitControls">${tool('light','入夜','moon')}${tool('play','暂停','pause')}${tool('reset','复位','focus')}</div>
      <span id="kitDrag">拖动旋转　·　滚轮缩放</span></section>
    <section class="kitPanel">
      <label for="kitKind">选一个构件</label><select id="kitKind">${kinds}</select>
      <div class="kitCap"><label for="kitForm">款式</label><span id="kitWhich"></span></div>
      <div class="kitPick"><input id="kitForm" type="range" min="0" max="11" step="1">${tool('next','换一款','redo')}</div>
      <div id="bridgeSpec" hidden>${specs}</div>
      <div class="kitCap"><span>配色</span><span id="kitPaint"></span></div>
      <div class="kitSwatches" role="group" aria-label="配色">${swatches}</div>
      <div class="kitCap"><label for="kitScale">整体比例</label><span id="kitPercent"></span></div>
      <input id="kitScale" type="range" min="400" max="2000" step="1">
      <p class="kitInfo" aria-live="polite"></p><div class="kitDownloads">${tool('model','导出 GLB','download','main')}${tool('recipe','配方','pen')}</div>
      <input type="file" id="kitUpload" accept=".json,application/json" hidden>
      <div id="kitStatus" role="status"></div>
    </section></div>
    <footer class="kitFooter"><button data-kit="back" class="link">${I('back',15)} ${returnName}</button><span>改动仅在这里预览。GLB 保留模型、材质与循环动画。</span><button class="link" data-kit="read">${I('arrowup',15)} 读入配方</button></footer>`,'gardenStudio')
  const panel=$('.gardenStudio')
  const by=key=>$('[data-kit="'+key+'"]',panel)
  const status=txt=>{$('#kitStatus',panel).textContent=txt}
  const kind=$('#kitKind'),form=$('#kitForm'),scale=$('#kitScale')
  function readout(meta,running){
    const cycle=meta.duration?meta.duration.toFixed(1)+' 秒一周':'静态构件'
    const dims=meta.size.map(n=>n.toFixed(2)).join(' × ')
    $('.kitInfo',panel).innerHTML=`<b>${dims}</b> <span>宽 × 高 × 深</span><br>${cycle}　·　${meta.triangles.toLocaleString('zh-CN')} 三角面`
    by('play').hidden=!meta.duration
    by('play').innerHTML=running?I('pause',15)+'暂停':I('play',15)+'播放'
    by('play').setAttribute('aria-pressed',String(running))
  }
  const view=buildView($('.kitView',panel),readout)
  function show(patch={}){
    config=recipe({...config,...patch})
    status('')
    kind.value=config.kind
    const isBridge=config.kind==='bridge'
    $('#bridgeSpec').hidden=!isBridge
    if(isBridge){
      lastBridge=bridgeSize(config)
      for(const el of panel.querySelectorAll('[data-span]'))el.value=lastBridge[el.dataset.span]
    }
    const exhibit=exhibitNames[config.kind]
    form.max=Math.max(exhibit?1:11,config.variation)
    by('next').innerHTML=I('redo',15)+(exhibit?config.variation%2?'看作品':'看原物':'换一款')
    form.value=config.variation
    scale.value=Math.round(config.scale*1000)
    $('#kitWhich').textContent=isBridge?bridgeTitle(config.variation):config.kind==='cloudRay'?rayNames[config.variation%4]:exhibit?exhibit[config.variation%2]:'No. '+String(config.variation+1).padStart(2,'0')
    $('#kitPercent').textContent=Number((config.scale*100).toFixed(1))+'%'
    $('#kitIndex').textContent=String(Object.keys(catalog).indexOf(config.kind)+1).padStart(2,'0')+'　'+(exhibit?.[config.variation%2]||catalog[config.kind].name)
    $('#kitPaint').textContent=finishes[config.biome]
    for(const b of panel.querySelectorAll('[data-paint]'))b.setAttribute('aria-pressed',String(b.dataset.paint===config.biome))
    view.change(config)
  }
  for(const el of panel.querySelectorAll('[data-span]')){
    el.onchange=()=>{
      const field=el.dataset.span
      try{show({[field]:el.valueAsNumber})}
      catch(err){el.value=config[field];status(err.message)}
    }
    el.onkeydown=ev=>{
      if(ev.key==='Enter'){ev.preventDefault();el.blur()}
    }
  }
  kind.onchange=()=>{show({...lastBridge,kind:kind.value,variation:exhibitNames[kind.value]?0:config.variation});view.reset()}
  for(const b of panel.querySelectorAll('[data-paint]'))b.onclick=()=>show({biome:b.dataset.paint})
  form.oninput=()=>show({variation:+form.value})
  scale.oninput=()=>show({scale:+scale.value/1000})
  by('next').onclick=()=>show({variation:(config.variation+1)%(exhibitNames[config.kind]?2:12)})
  by('play').onclick=()=>view.play()
  by('reset').onclick=view.reset
  by('light').onclick=()=>{by('light').innerHTML=view.light()?I('clear',15)+'白天':I('moon',15)+'入夜'}
  by('back').onclick=()=>{view.dispose();back()}
  by('model').onclick=()=>{
    try{
      const bytes=exportGlb(config)
      save(label(config)+'.glb','model/gltf-binary',bytes)
      status('已生成模型，共 '+(bytes.length/1048576).toFixed(2)+' MB。')
    }catch(err){status(err.message)}
  }
  by('recipe').onclick=()=>{
    save(label(config)+'.json','application/json',JSON.stringify(config,null,2)+'\n')
    status('可以随时读入这份配方。')
  }
  const upload=$('#kitUpload')
  by('read').onclick=()=>upload.click()
  upload.onchange=async()=>{
    const f=upload.files?.[0]
    if(!f)return
    upload.value=''
    if(f.size>8192){status('配方文件太大。请选择造物架保存的 JSON。');return}
    try{
      const raw=JSON.parse(await f.text())
      if(!upload.isConnected)return
      if(!raw?.format||!raw?.kind)throw Error('请选择造物架保存的配方。')
      show(recipe(raw))
      view.reset()
      status('已读入 '+catalog[config.kind].name+'。')
    }catch(err){if(upload.isConnected)status(err instanceof SyntaxError?'不是有效的配方文件。':err.message)}
  }
  show()
}
