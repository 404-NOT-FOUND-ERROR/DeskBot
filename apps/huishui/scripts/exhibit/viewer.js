// Self-contained reader for the subset emitted by parcel-glb.js.
// Only the embedded files are read. No URL, CDN, import or connection.
/* global festivalLights */
;(()=>{
'use strict'
const $=sel=>document.querySelector(sel)
const {base,data}=JSON.parse($('#archive').textContent)
$('#archive').remove()
const {entries,categories,finishes}=data
const T=window.THREE
const v=(x,y,z)=>new T.Vector3(x,y,z)
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const decode=id=>Uint8Array.from(atob(base[id]),c=>c.charCodeAt(0))
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b))
const fail=t=>{$('#error').hidden=false;$('#error').textContent=t}
/*GLB*/

const frame=$('#stage'),canvas=$('canvas'),motion=matchMedia('(prefers-reduced-motion: reduce)').matches
const keyLight=new T.DirectionalLight(),edgeLight=new T.DirectionalLight()
const ambient=new T.HemisphereLight(0xfffced,0xf4bd9e,.78)
const camera=new T.OrthographicCamera(-1,1,1,-1,.001,240)
const world=new T.Scene()
edgeLight.position.set(6,5,-9)
keyLight.castShadow=true
keyLight.shadow.mapSize.set(1536,1536)
keyLight.shadow.bias=-.00024
world.add(ambient,keyLight,keyLight.target,edgeLight)
const pedestal=new T.Group()
world.add(pedestal)
function cylinder(h,y,a,b,c){
  const g=new T.CylinderGeometry(a,b,h,96)
  const m=new T.MeshLambertMaterial({color:c})
  const o=new T.Mesh(g,m)
  o.position.y=y
  o.receiveShadow=true
  pedestal.add(o)
  return o
}
cylinder(.123,-.098,.978,.94,0x24575b)
cylinder(.015,-.081,.98,.98,0xfabb53)
cylinder(.042,-.025,1,.999,0xffdf9a)
const cloth=cylinder(.014,-.007,.953,.95,0xb2d6ae)
let renderer,current,halos,model,night=false,t=0,last,playing=!motion,pending=false
let yaw=.31,pitch=.325,focus=v(0,0,0),zoom=1,range=1,width=1,height=1
let pinched=null,groupRows=[],matched=[]
const contacts=new Map()
const duration=()=>current?.meta.duration||0
const refit=()=>{
  if(!renderer)return
  width=Math.max(frame.clientWidth,1)
  height=Math.max(frame.clientHeight,1)
  renderer.setSize(width,height,false)
  need()
}
try{
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.outputEncoding=T.sRGBEncoding
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  new ResizeObserver(refit).observe(frame)
}catch(err){fail('这个窗口暂时无法显示三维画面。可以用支持 WebGL 的浏览器打开，也可以直接保存右侧的 GLB。')}
function lights(){
  frame.classList.toggle('night',night)
  ambient.color.setHex(night?0x97baff:0xfffced).convertSRGBToLinear()
  ambient.groundColor.setHex(night?0xb785b7:0xf7cbb2).convertSRGBToLinear()
  ambient.intensity=night?.58:.779
  keyLight.color.setHex(night?0xbdd9ff:0xffebcc).convertSRGBToLinear()
  keyLight.intensity=night?.738:.913
  edgeLight.color.setHex(night?0xff9855:0xc2feff).convertSRGBToLinear()
  edgeLight.intensity=night?1.32:.367
  if(model)for(const m of model.materials)m.emissiveIntensity=night?4.63:1
  $('#time').innerHTML=icon(night?'day':'moon')
  $('#time').title=night?'换成白天':'开夜灯'
  $('#time').setAttribute('aria-label',$('#time').title)
  need()
}
function home(){
  const story=current.category==='play',person=current.config.kind==='sprout'
  yaw=story?.193:current.category==='spans'?.503:person?.377:current.label?.262:.457
  pitch=story?.182:person?.214:current.label?.31:.332
  if(current.frame){
    const [x,,z]=current.meta.size
    yaw=z>1.25*x?1.203:.346
    pitch=.71
  }
  zoom=1
  need()
}
function centre(){
  const bounds=new T.Box3()
  const count=duration()?25:1
  for(let i=0;i<count;i++){
    model.pose(duration()*i/count)
    model.root.updateMatrixWorld(true)
    bounds.expandByObject(model.root)
  }
  const size=bounds.getSize(v())
  bounds.getCenter(focus)
  const story=current.category==='play',bridge=current.category==='spans'
  const rootRadius=.5*Math.hypot(size.x,size.z)
  let base=0
  model.root.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position,pt=v()
    for(let j=0;j<p.count;j++){
      pt.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
      if(pt.y<=bounds.min.y+.01)base=Math.max(base,Math.hypot(pt.x-focus.x,pt.z-focus.z))
    }
  })
  range=Math.max(base*1.14,Math.max(size.x,size.z)*.557,size.y*.324)
  pedestal.visible=!story&&!current.frame
  pedestal.scale.setScalar(range)
  pedestal.position.set(focus.x,bounds.min.y-.002*range,focus.z)
  cloth.material.color.setHex(bridge?0x67bac5:0x93c29f).convertSRGBToLinear()
  if(current.frame)focus.set(0,0,0)
  if(story){focus.set(.042,1.737,0);range=2.391}
  model.range={a:Math.max(range,rootRadius*.936),h:size.y,depth:story?1.42:Math.min(range,rootRadius)}
  const w=Math.max(size.y,range*2)
  keyLight.position.set(-1.13*w,1.95*w,.97*w).add(focus)
  keyLight.target.position.copy(focus)
  Object.assign(keyLight.shadow.camera,{left:-w,right:w,bottom:-w,top:w,near:w*.1,far:w*5.2})
  keyLight.shadow.normalBias=w*.0017
  keyLight.shadow.camera.updateProjectionMatrix()
}
function need(){
  if(!pending&&renderer&&!document.hidden){pending=true;requestAnimationFrame(view)}
}
// Use the outline of the enamel base and the crowns of the trees, not
// a bounding sphere. Long riverbanks would be tiny in portrait otherwise.
function projectDistrict(cp,sp,aspect){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
  for(const [x,y,z] of current.frame){
    const u=c*x-s*z,w=cp*y-sp*(s*x+c*z)
    l=Math.min(l,u);r=Math.max(r,u)
    b=Math.min(b,w);t=Math.max(t,w)
  }
  const top=Math.min(.182,59/height),bottom=Math.min(.22,83/height)
  const half=Math.max((r-l)*.53/aspect,(t-b)*.524/(1-top-bottom))/zoom
  const h=(t+b)*.5+half*(top-bottom),dx=(r+l)*.5
  Object.assign(camera,{top:half+h,bottom:-half+h,left:dx-half*aspect,right:dx+half*aspect})
}
function view(stamp){
  pending=false
  if(!model||!renderer||document.hidden)return
  const d=duration()
  if(playing&&d&&last){
    const next=t+Math.min(.13,(stamp-last)/1000)
    t=current.meta.oneShot?Math.min(d,next):next%d
    if(current.meta.oneShot&&t>=d)run(false)
  }
  last=stamp
  const story=current.category==='play'
  const {a,h,depth}=model.range,cp=Math.cos(pitch),sp=Math.sin(pitch),aspect=width/height
  const upper=story?2.05:h*.5*cp+depth*sp*.65
  const lower=story?2.05:(h*.5+range*.156)*cp+range*sp
  const border=Math.min(.324,(story?173:132)/height)
  const half=Math.max(.523*(upper+lower)/(1-border),a*1.114/aspect)/zoom
  const offset=(upper-lower)/2-(story?.061:.008)*half
  Object.assign(camera,{top:half+offset,bottom:-half+offset,right:half*aspect,left:-half*aspect})
  if(current.frame)projectDistrict(cp,sp,aspect)
  camera.updateProjectionMatrix()
  camera.position.set(76*Math.sin(yaw)*cp,76*sp,76*Math.cos(yaw)*cp).add(focus)
  camera.lookAt(focus)
  model.pose(t)
  halos?.update(night?1:0)
  renderer.render(world,camera)
  $('#progress').value=d?t/d:0
  $('#timer').value=t.toFixed(1)+' / '+d.toFixed(1)+' s'
  if(story)for(const [j,b] of [...$('#acts').children].entries()){
    const m=current.meta.chapters[j]
    pressed(b,t>=m.start&&t<m.stop)
  }
  if(playing&&d)need()
}
function run(active){
  last=0
  playing=active
  if(active&&current?.meta.oneShot&&t>=duration())t=0
  $('#go').innerHTML=icon(active?'pause':'play')
  $('#go').setAttribute('aria-label',active?'暂停':'播放')
  need()
}
function seek(next){
  t=clamp(next,0,duration())
  run(false)
}


const badge={waiting:'抵达',kept:'拾到',shared:'转交',made:'完工',gone:'离开'}
const label={district:'晴梨与风铃 · 新岸',growth:'同址生长 · 选种子',rides:'游园机械',spans:'河岸桥梁',street:'沿街建筑与小物',wild:'树木与旅人',finds:'原物与作品',play:'演练小剧场',arrival:'抵达时',work:'有了用处',courier:'路上的信使'}
const each=(sel,fn)=>document.querySelectorAll(sel).forEach(fn)
const rowButton=x=>{
  const b=document.createElement('button')
  b.textContent=x.name
  b.dataset.id=x.id
  b.dataset.note=x.label||(x.category==='spans'?x.config.length+' 跨度':x.category==='play'?x.meta.chapters.length+' 幕':finishes[x.config.biome])
  b.onclick=()=>choose(x)
  return b
}
const partner=k=>entries.find(x=>x.id===k)
const compare=()=>{if(current?.partner)choose(partner(current.partner))}
$('#pair').onclick=compare
function filter(){
  const text=$('#find').value.trim().toLowerCase()
  matched=groupRows.filter(x=>!text||[x.label,x.name,x.id,x.config.key].join(' ').toLowerCase().includes(text))
  $('#list').replaceChildren(...matched.map(rowButton))
  $('#empty').hidden=matched.length!==0
  mark()
}
function mark(){
  each('#list button',b=>{
    pressed(b,b.dataset.id===current?.id)
    if(b.dataset.id===current?.id){
      const parent=$('#list'),a=parent.getBoundingClientRect(),r=b.getBoundingClientRect()
      if(r.bottom>a.bottom||r.top<a.top)parent.scrollTop+=r.top-a.top-parent.clientHeight*.32
    }
  })
  const index=matched.indexOf(current)
  $('#index').textContent=(index<0?'—':String(index+1).padStart(2,'0'))+' / '+String(matched.length).padStart(2,'0')
  $('#prev').disabled=$('#next').disabled=!matched.length
}
$('#find').oninput=filter
$('#find').onkeydown=e=>{
  if(e.key==='Enter'&&matched.length){choose(matched[0]);canvas.focus({preventScroll:true})}
}
function choose(item){
  const {id,category:k,meta:m,config:cfg}=item
  if(current===item)return
  const story=k==='play'
  if(current?.category!==k){
    for(const c of $('nav').children)pressed(c,c.dataset.key===k)
    groupRows=entries.filter(o=>o.category===k)
    $('#find').hidden=groupRows.length<=16
    $('#find').value=''
    $('#section').textContent=label[k]
    filter()
  }else if(!matched.includes(item)){
    $('#find').value=''
    filter()
  }
  current=item
  mark()
  $('#pair').hidden=!item.partner
  if(item.partner)$('#pair').textContent=k==='district'?'看生长':k==='growth'?'建成后':k==='courier'?'看投递':k==='arrival'?'看作品':'看原物'
  $('#serial').textContent='Nº '+id
  $('#category').textContent=categories[k]
  $('#series').textContent=item.label?item.label+'　/　'+categories[k]:story?'离线演练　/　'+cfg.seed:finishes[cfg.biome]+'　/　'+m.name
  $('#tag').textContent=m.oneShot?'开园演示':story?m.chapters.length+' 幕':m.duration?'循环动画':'静态构件'
  $('h1').textContent=item.name
  $('#copy').textContent=item.detail
  $('#size').textContent=m.size.map(q=>q.toFixed(2)).join(' × ')
  $('#faces').textContent=Number(m.triangles).toLocaleString('zh-CN')
  $('#record').textContent=item.frame?'存蓝图':item.label?'存索引':story?'存记录':'存配方'
  $('#acts').replaceChildren(...(m.chapters||[]).map(c=>{
    const b=document.createElement('button')
    b.textContent=badge[c.kind]
    b.onclick=()=>seek(c.start+(c.stop-c.start)*.65)
    return b
  }))
  $('#acts').hidden=!story
  $('#transport').hidden=!m.duration
  $('#static').hidden=!!m.duration
  halos?.dispose()
  model?.dispose()
  model=glb(decode(id))
  world.add(model.root)
  halos=festivalLights(T,world,model.root)
  centre()
  home()
  lights()
  t=story?(motion?m.chapters.at(-1).stop-1.78:.196):motion&&m.oneShot?duration():0
  run(!motion)
  if(location.hash!=='#'+id)location.replace('#'+id)
}
function skip(d) {
  if(!matched.length)return
  const index=matched.indexOf(current)
  choose(matched[index<0?(d>0?0:matched.length-1):(index+d+matched.length)%matched.length])
}
function save(data,type,ext){
  const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a')
  link.download=current.file.split('/')[1]+'.'+ext
  link.href=url
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),12000)
}
$('#glb').onclick=()=>save(decode(current.id),'model/gltf-binary','glb')
$('#record').onclick=()=>save(JSON.stringify(current.config,null,2)+'\n','application/json','json')
$('#prev').onclick=()=>skip(-1)
$('#next').onclick=()=>skip(1)
$('#reset').onclick=home
$('#time').onclick=()=>{night=!night;lights()}
$('#go').onclick=()=>run(!playing)
$('#progress').oninput=e=>seek(+e.target.value*duration())
$('#number').textContent='VOL. '+data.version
$('#total').textContent=entries.length+' 件藏品'
for(const [key,text] of Object.entries(categories)){
  const n=document.createElement('button')
  n.dataset.key=key
  n.textContent=text
  n.onclick=()=>{
    const other=partner(current?.partner)
    if(other?.category===key)return choose(other)
    if(key===current?.category&&$('#find').value){$('#find').value='';filter()}
    choose(entries.find(e=>e.category===key))
  }
  $('nav').appendChild(n)
}
const readHash=()=>choose(entries.find(e=>e.id===location.hash.slice(1))||entries[0])
window.addEventListener('hashchange',readHash)
document.addEventListener('visibilitychange',()=>{last=0;need()})
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')skip(e.key==='ArrowLeft'?-1:1)
  else if(e.key===' '&&e.target.tagName!=='BUTTON')run(!playing)
  else if(e.key.toLowerCase()==='t'&&current?.partner)compare()
  else if(e.key==='Home')home()
  else if(['=','+','-'].includes(e.key)){zoom=clamp(zoom*(e.key==='-'?.86:1.17),.54,3.16);need()}
  else return
  e.preventDefault()
})
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-clamp(e.deltaY,-180,180)*.0015),.54,3.16);need()}
const xy=e=>[e.clientX,e.clientY]
function span(){
  const [a,b]=contacts.values()
  return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  contacts.set(e.pointerId,xy(e))
  if(contacts.size===2)pinched=span()
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  contacts.delete(e.pointerId)
  pinched=null
}
canvas.onpointermove=e=>{
  const prev=contacts.get(e.pointerId)
  if(!prev)return
  contacts.set(e.pointerId,xy(e))
  if(contacts.size===2){
    const d=span()
    if(pinched)zoom=clamp(zoom*d/pinched,.54,3.16)
    pinched=d
  }else if(contacts.size===1){
    yaw+=(prev[0]-e.clientX)*.011
    pitch=clamp(pitch+(e.clientY-prev[1])*.008,-.036,1.32)
  }
  need()
}
refit()
readHash()
})()
