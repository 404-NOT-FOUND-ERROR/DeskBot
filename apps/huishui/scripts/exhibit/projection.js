// No remote resources or renderer dependencies beyond the embedded Three.js.
;(()=>{
'use strict'
const $=s=>document.querySelector(s)
const T=window.THREE
const {rows,parts,clips,places}=JSON.parse($('#payload').textContent)
$('#payload').remove()
/*GLB*/
function unroll(i){
  const clip=clips[i],a=new Uint8Array(clip.size)
  let m=0
  for(const index of clip.pieces){
    const bin=atob(parts[index])
    for(let j=0;j<bin.length;j++)a[m++]=bin.charCodeAt(j)
  }
  if(m!==a.length)throw Error('动画不完整。')
  return a
}
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>'
const scenarios={swell:'长浪抵岸',stillSea:'静海如镜',sunBraid:'太阳风',quiet:'短暂起伏'}
const pairings=[
  ['同一把梭',0,32,'谁先捡到长浪梭？','小船两次都去了回声码头。阿屿这次自己捡到，另一次从阿野手里接过来。点「转交」看他们交接。'],
  ['不同的作品',32,33,'阿野会把它交给谁？','把种子固定在「风来8」。阿野在相同的清晨拾起两件来物。长浪梭交给阿屿，静海交给瓷音。看看两个人各做出了什么。'],
  ['云鲸和夜鸟',46,6,'同一阵风，谁送来？','太阳风的曲线相同，携带它们的信使和接住它们的居民都可以不同。点「抵达」，比较云鲸与夜鸟各自的落点。'],
  ['一阵高浪',4,7,'为什么右边没有信？','右边只有一次浪高升至 4.19 米。五次浪高中位数只有 1.48 米，没有进入候选队列。左边的长浪持续得更久，得到了一把长浪梭。']
]
const chapters=['waiting','kept','shared','made']
const verbs=['抵达','拾取','转交','完工']
const labels={waiting:'抵达',kept:'拾取',shared:'转交',made:'完工',gone:'离开'}
const pad=i=>String(i).padStart(2,'0')
const has=(r,beat)=>r.v.route.some(x=>x.kind===beat)
const holder=r=>r.v.route.filter(q=>q.kind==='kept'||q.kind==='shared').map(q=>q.name).join(' → ')
const badge=r=>has(r,'shared')?'经人转交':r.v.item?'自己完成':'未投递'
const clock=t=>{const n=t+12;return (n>=48?'第'+(1+Math.floor(n/48))+'天 ':'')+pad(Math.floor(n/2)%24)+':'+(n%2?'30':'00')}
let timer
function hint(msg){clearTimeout(timer);$('#status').textContent=msg;timer=setTimeout(()=>{$('#status').textContent=''},3500)}
function save(stage,kind){
  const {id,v}=stage.row,a=document.createElement('a'),bin=kind==='glb'
  const b=bin?unroll(id):JSON.stringify(v,null,2)+'\n'
  const uri=URL.createObjectURL(new Blob([b],{type:bin?'model/gltf-binary':'application/json'}))
  a.download='洄水镇-'+v.title+'-'+v.seed+'.'+kind
  a.href=uri
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(uri),4000)
  hint(bin?'已导出原速 GLB，时间与字幕另存于记录。':'在海天观测室选择「读入重演」，即可重现这次演练。')
}
function makeStage(slot,letter){
  const bay=$(slot)
  bay.innerHTML=`<div class="picks"><b>${letter}</b><select aria-label="${letter} 台观测"></select><select aria-label="${letter} 台种子和接手者"></select></div>
   <div class="stage"><canvas aria-label="${letter} 台三维放映"></canvas>
    <div class="quiet" hidden></div><span class="stamp"></span>
   </div>
   <div class="caption"><div><div class="take"></div><strong class="voice"></strong></div>
    <div class="tools"><button title="保存原速动画 GLB" aria-label="${letter} 台保存动画 GLB">${icon('save')}动画</button>
    <button title="保存重演 JSON" aria-label="${letter} 台保存记录">${icon('save')}记录</button></div></div>`
  const [type,seed]=bay.querySelectorAll('select')
  const [bin,record]=bay.querySelectorAll('button')
  const frame=bay.querySelector('.stage'),canvas=bay.querySelector('canvas')
  const s={bay,frame,canvas,seed,type,bin,stamp:bay.querySelector('.stamp'),take:bay.querySelector('.take'),
    voice:bay.querySelector('.voice'),quiet:bay.querySelector('.quiet'),idx:-1}
  for(const [k,title] of Object.entries(scenarios))type.add(new Option(title,k))
  type.onchange=()=>change(s,rows.findIndex(r=>r.v.scenario===type.value&&r.v.seed===s.row.v.seed))
  seed.onchange=()=>change(s,+seed.value)
  bin.onclick=()=>save(s,'glb')
  record.onclick=()=>save(s,'json')
  const world=s.world=new T.Scene(),sun=new T.DirectionalLight(0xffeac5,.934),edge=new T.DirectionalLight(0xe3ffff,.512)
  sun.color.convertSRGBToLinear()
  edge.color.convertSRGBToLinear()
  const sky=new T.HemisphereLight(0xfffced,0xe4ad89,.79)
  sky.groundColor.convertSRGBToLinear()
  sun.position.set(-4.3,9.4,5.1)
  sun.castShadow=true;sun.target.position.y=1.6
  Object.assign(sun.shadow.camera,{left:-3.1,right:3.1,bottom:-3.1,top:3.1,near:1,far:18})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00024;sun.shadow.normalBias=.007
  edge.position.set(4.9,6.2,-6.4)
  world.add(sky,sun,sun.target,edge)
  s.camera=new T.OrthographicCamera(-1,1,1,-1,.01,32)
  try{
    const renderer=s.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
    renderer.outputEncoding=T.sRGBEncoding
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    new ResizeObserver(()=>{s.sizeDirty=true;need()}).observe(frame)
    s.sizeDirty=true
  }catch{canvas.hidden=true;s.renderer=null}
  let drag
  frame.onpointerdown=e=>{
    if(e.button!==0)return
    drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch]
    frame.setPointerCapture(e.pointerId)
  }
  frame.onpointermove=e=>{
    if(e.pointerId!==drag?.[0])return
    yaw=drag[3]-(e.clientX-drag[1])*.012
    pitch=Math.max(.015,Math.min(.79,drag[4]+(e.clientY-drag[2])*.009))
    need()
  }
  frame.onlostpointercapture=()=>{drag=null}
  frame.ondblclick=home
  return s
}

function loadStage(s,idx){
  if(s.idx===idx)return
  s.model?.dispose()
  s.idx=idx
  const r=s.row=rows[idx],{v,id}=r
  s.bay.dataset.sky=s.type.value=v.scenario
  s.seed.replaceChildren()
  for(const label of ['经人转交','自己完成','未投递']){
    const group=document.createElement('optgroup')
    group.label=label
    rows.forEach((b,i)=>{
      if(b.v.scenario!==v.scenario||badge(b)!==label)return
      const names=holder(b)
      group.appendChild(new Option(b.v.seed+(names?' · '+names:''),i))
    })
    if(group.children.length)s.seed.appendChild(group)
  }
  s.seed.value=idx
  s.clip=clips[id]
  s.model=null
  s.bin.disabled=!s.clip
  s.stamp.textContent=v.messenger||'未投递'
  s.canvas.hidden=!s.clip||!s.renderer
  s.quiet.hidden=!s.canvas.hidden
  s.line=null
  if(s.clip&&s.renderer){
    s.model=glb(unroll(id))
    s.world.add(s.model.root)
    s.sizeDirty=true
  }else if(s.clip){
    s.quiet.innerHTML='<b>此窗口无法显示三维画面</b><span>可保存动画和记录</span>'
  }else{
    const points=v.values.map((t,i)=>(i*51+12)+','+(92-t*18))
    s.quiet.innerHTML=`<b>这一场没有来信</b><svg aria-label="五次浪高，只有一次高浪" viewBox="0 0 228 100"><path d="M8 47H220" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/><polyline stroke="currentColor" fill="none" stroke-width="2" points="${points.join(' ')}"/>${points.map((p,i)=>'<circle r="4" fill="'+(i===2?'#cc5421':'#f8f5d9')+'" stroke="currentColor" cx="'+p.split(',')[0]+'" cy="'+p.split(',')[1]+'"/>').join('')}</svg><span>浪高中位数 1.48 米</span>`
  }
}
function paintCaption(s,kind){
  if(s.line===kind)return
  s.line=kind
  const {v}=s.row
  if(!s.clip){
    s.take.textContent='模拟观测　/　五次读数'
    s.voice.textContent='只涨了一次浪，居民照常过日子。'
    return
  }
  const q=v.route.find(t=>t.kind===kind)
  if(!q){
    s.take.textContent='未转交　/　对照暂停'
    s.voice.textContent=v.route.find(p=>p.kind==='kept').name+'自己留下了它。'
    return
  }
  const place=places[q.place]
  s.take.textContent=clock(q.tick)+'　/　'+place+'　·　'+labels[kind]
  const first=v.route.find(p=>p.kind==='kept')?.name
  const delivery={ferry:'小船送来了',bottle:'漂流瓶里藏着',whale:'云鲸捎来了',owl:'夜鸟衔来了'}
  const words={
    waiting:delivery[v.carrier]+v.item+'。',
    kept:q.name+'捡到了'+v.item+'。',
    shared:first+'把它交给了'+q.name+'。',
    made:q.name+'做出了'+v.result+'。'
  }
  s.voice.textContent=words[kind]
}
function paintStage(s,cue){
  paintCaption(s,cue.kind)
  if(!s.model)return
  if(s.sizeDirty){
    const w=Math.max(1,s.frame.clientWidth),h=Math.max(1,s.frame.clientHeight)
    s.ratio=w/h
    s.renderer.setSize(w,h,false)
    s.sizeDirty=false
  }
  const r=s.ratio,half=Math.max(2.15+(1-Math.cos(pitch))*.45,2.776/r)
  const a=s.camera
  Object.assign(a,{left:-half*r,right:half*r,bottom:-half,top:half})
  a.updateProjectionMatrix()
  const h=r<1.32?1.97:1.811
  a.position.set(10*Math.cos(pitch)*Math.sin(yaw),h+10*Math.sin(pitch),10*Math.cos(pitch)*Math.cos(yaw))
  a.lookAt(0,h,0)
  const p=s.clip.marks.find(x=>x.kind===cue.kind)
  const t=p?p.start+(time-cue.start):s.clip.marks.find(x=>x.kind==='kept').stop-.52
  s.model.pose(Math.max(0,Math.min(s.clip.duration,t)))
  s.renderer.render(s.world,a)
}
let yaw=.174,pitch=.193,pending=false,time=0,end=0,last,playing=false,schedule=[]
const motion=matchMedia('(prefers-reduced-motion: reduce)').matches
const left=makeStage('#left','A'),right=makeStage('#right','B')
const track=$('#track'),run=$('#run'),out=$('#now'),stops=$('#stops')
const choices=pairings.map(([label,a,b],i)=>{
  const q=document.createElement('button')
  q.textContent=label
  q.onclick=()=>show(a,b)
  $('nav').appendChild(q)
  return q
})
function need(){
  if(!pending&&!document.hidden){pending=true;requestAnimationFrame(view)}
}
function home(){yaw=.174;pitch=.193;need()}
function view(now){
  pending=false
  if(document.hidden)return
  if(playing&&end&&last!=null)time=(time+Math.min(.15,Math.max(0,now-last)*.001))%end
  last=now
  const current=schedule.find(p=>time<p.stop)||schedule.at(-1)||{kind:'quiet'}
  paintStage(left,current);paintStage(right,current)
  for(const p of schedule)p.button.setAttribute('aria-pressed',String(current===p))
  track.value=String(time)
  out.textContent=time.toFixed(1)+' / '+end.toFixed(1)+' s'
  if(playing&&end)need()
}
function play(on){
  playing=on&&end>0
  last=null
  run.disabled=end===0
  run.innerHTML=icon(playing?'pause':'play')
  run.setAttribute('aria-label',playing?'暂停':'播放')
  need()
}
function cueAt(t){time=Math.max(0,Math.min(end,t));play(false)}
function lineup(){
  stops.replaceChildren()
  end=0;time=0;schedule=[]
  for(const [i,kind] of chapters.entries()){
    const mark=left.clip?.marks.find(p=>p.kind===kind)||right.clip?.marks.find(p=>p.kind===kind)
    if(!mark)continue
    const b=document.createElement('button')
    const c={kind,start:end,stop:+(end+mark.stop-mark.start).toFixed(2),focus:end+mark.focus-mark.start,button:b}
    b.textContent=pad(schedule.length+1)+' '+verbs[i]
    b.onclick=()=>cueAt(c.focus)
    schedule.push(c);end=c.stop;stops.appendChild(b)
  }
  track.max=String(end)
  track.disabled=$('#restart').disabled=$('#home').disabled=!end
  $('#keytip').textContent=end?'拖动画面旋转双台　·　空格暂停':'两次观测均未投递，可以单独保存记录。'
  if(motion&&end)time=schedule[0].focus
  play(!motion)
}

function show(a,b,bookmark=true){
  loadStage(left,a);loadStage(right,b)
  const ix=pairings.findIndex(q=>q[1]===a&&q[2]===b)
  choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(ix===i)))
  const r=left.row,v=right.row
  const result=q=>q.v.result?holder(q)+'，做成「'+q.v.result+'」':'读数未触发投递'
  const title=a===b?'同一场演练，重放还是原样。':r.v.seed===v.v.seed?'同一个清晨，两种观测。':r.v.scenario===v.v.scenario?'相同的读数，换一颗种子。':'比一比两个早晨。'
  $('#question').textContent=pairings[ix]?.[3]||title
  $('#explain').textContent=pairings[ix]?.[4]||('A 台　'+result(r)+'。　B 台　'+result(v)+'。')
  $('#label').textContent='A　'+r.v.seed+'　/　B　'+v.v.seed
  lineup()
  if(bookmark)try{history.replaceState(null,'','#'+a+'-'+b)}catch{}
}
function change(s,i){show(s===left?i:left.idx,s===right?i:right.idx)}
function readURL(){
  const m=location.hash.match(/^#(\d{1,3})-(\d{1,3})$/)
  if(m&&rows[+m[1]]&&rows[+m[2]])show(+m[1],+m[2],false)
  else show(0,32,false)
}
$('#draw').onclick=()=>{
  const a=Math.floor(Math.random()*rows.length)
  const same=Math.random()<.64
  const options=rows.flatMap((r,i)=>i!==a&&r.v.item&&r.id!==rows[a].id&&
    (!same||!rows[a].v.item||r.v.scenario===rows[a].v.scenario)?[i]:[])
  show(a,options[Math.floor(Math.random()*options.length)]??0)
}
$('#home').onclick=home
run.onclick=()=>play(!playing)
$('#restart').onclick=()=>{time=0;play(true)}
track.oninput=()=>cueAt(+track.value)
document.addEventListener('visibilitychange',()=>{last=null;need()})
window.addEventListener('hashchange',readURL)
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,summary')||!end)return
  if(e.key===' '&&!e.target.matches('button')){e.preventDefault();play(!playing)}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    const i=schedule.findIndex(q=>q.stop>time)
    const n=schedule.length
    cueAt(schedule[((i<0?n-1:i)+(e.key==='ArrowLeft'?-1:1)+n)%n].focus)
  }
})
readURL()
})()
