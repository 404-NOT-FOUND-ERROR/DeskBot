// A local, read-only player. Its only inputs are the catalog and the
// snapshots from scripts/shore-samples.mjs and post-samples.mjs. No save reads or writes.
import {posts,postalDay,postOptions,postRows,postFacts} from './postday.js'
import {I} from '../town/icons.js'
import {e} from '../town/ui.js'
import {banks,anEntry} from './survey.js'
import {objects,skies,storedLetter,tagName} from './omens.js'
import {strandFor,receipt,turtleStory} from './strand.js'
import {soundsOn,cueAt} from './foley.js'
const $=q=>document.querySelector(q)
const body=document.body
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let reduced=reduceMotion.matches
const clock={elapsed:0,speed:1,held:reduced}
const cache=new Map()
let crossing,background
let scene,book,mode,key,rows=[],selection,position=0,world,paper,busy=0,held=false,ended=false
let audio,voice,speaker,playing,savedSpeed=1,stopCue
const times=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai',hourCycle:'h23'})
const day=r=>'第 '+r.day+' 天'
const names=i=>i===0?world.name:book.profiles[i]||'街坊'
const places=k=>book.names[k]||banks[k]?.name||'洄水镇'
const modes={
 cover:{list:['magnet']},
 post:{list:posts,title:'鲸背邮局的一天'},
 story:{list:['magnet']},
 turtle:{list:['turtle'],title:'会游泳的浅滩'},
 shoal:{list:['plume','wheat','mirage','birch'],title:'同一只漂流瓶'},
 winds:{list:['magnet','rain','squall','snow','heat','soup'],title:'还是那一家店'}
}
const chapters=[
 ['mail','漂流瓶','潮水退了'],['leaf','雨琴与水车','大家一起动工'],
 ['bread','家里的私厨','从第一碗汤开始'],['home','新店开门','一卷藤过了河'],
 ['stars','星灯落火','夜鸟的来信'],['heart','再开张','招牌还在']
]
const locations={plume:['leaf','潮萤泽'],wheat:['wind','风筝原'],mirage:['clear','沙丘'],birch:['snow','雪山']}
const weather={
 magnet:['stars','会颤的北针','星火'],rain:['rain','打拍子的水珠','积水'],
 squall:['wind','打卷的风尾','大风'],snow:['snow','六角雪扣','落雪'],
 heat:['clear','晒卷的铜箔','烈日'],soup:['bread','平安的一夜','照常开门']
}
function load(k){
 if(!cache.has(k))cache.set(k,fetch('/art/shorebook/'+k+'.json').then(r=>{
    if(!r.ok)throw Error(k+' '+r.status)
    return r.json()
 }).catch(error=>{cache.delete(k);throw error}))
 return cache.get(k)
}
const linear=k=>k==='story'||k==='turtle'
function dest(k,n=0){return k==='cover'?'cover':linear(k)?k+'/'+n:mode+'/'+k+'/'+n}
function go(route){
 const h='#'+route
 if(location.hash===h)return show()
 location.hash=h
}
const itemScene=r=>r.sea?{lens:'quayhouse',key:r.lot+'.sail'}:r.delivery?{lens:'drift',key:r.delivery+'.'+r.index}:
  r.pan?{lens:'quayhouse',key:r.lot+'.pan'}:r.lot?{lens:'quayhouse',key:r.lot+'.'+r.id}:
  {lens:'studio',key:r.owner+'.'+r.id}
const duration=r=>r.sea?5.785:r.turtle?8.144:r.type==='breakage'?8.26:r.type==='receipt'?4.6:r.type==='hospitality'?6.6:
 r.phase===2?6.12:r.type==='crossing'?6.3:r.type==='openLot'||r.type==='mended'||r.type==='commonsOpen'?6.9:5.02
const type={
  sea:'航程',driftOff:'洄游',receipt:'来物',shoreUp:'新岸',drawCommon:'提议',commonsBridge:'铺桥',commonsBuild:'合建',commonsOpen:'落成',
  draftHouse:'选址',furnish:'添置',openRoom:'开张',hospitality:'来客',crossing:'搭桥',carpentry:'搭屋',
  openLot:'开店',breakage:'风浪',mending:'修补',mended:'重开',shoreHarvest:'采收'
}
// Cross-cut an actual parallel errand. Keep it out of the causal
// ledger: this gift inspired other coasts, not the nursery.
function aside(w){
 const p=book.side
 if(!p)return []
 const d=storedLetter(w,p.from)
 if(!d)return []
 return d.route.map((t,i)=>({...receipt(d,i,names),aside:true,tag:'另一头 · 云鲸'}))
    .filter(t=>['waiting','shared'].includes(t.kind))
    .map(t=>t.kind!=='shared'?t:{...t,story:names(t.who)+'后来用它做了'+objects[d.k].work+'。换一处水退的地方，这把勺子也许能开出另一片天地。'})
}
function onOurOwn(w){
 const t=w.estates.lands[paper.lot].turtle
 const a=turtleStory(w,t,names)
 const {day,at,tick,sky}=crossing
 const before=a.findIndex(q=>q.type==='driftOff')
 a.splice(before+1,0,{sea:true,type:'sea',day,at,sky,tick,turtle:t,lot:t.from,
    title:'星砂屿还有 '+(t.due-tick)/2+' 小时',story:'落英洲已经看不见了。潮背龟绕开群岛，背上的树还亮着一盏小灯。',
    why:'这一幕取自航程中途的镇上时间。旧岸已经没入水下，草籽还没在新岸落地。两头都不能动工。',
    impact:'潮背龟的脚程和两处海岸的距离有关，沿外海游，不穿过镇子。'})
 return a
}
function turtleShelf(){
 const entries=[
    ['下了一场雨','落英洲出水',0],
    ['空白月币','一觉睡了 63 天',rows.findIndex(q=>q.delivery===paper.route.source.from)],
    ['跟着潮背龟','绕过群岛',rows.findIndex(q=>q.type==='driftOff')],
    ['夜里两点','草籽落在沙丘',rows.findIndex(q=>q.turtle&&q.type==='shoreUp')],
    ['云鲸送信','向阳暖盘',rows.findIndex(q=>q.delivery===paper.plan.from)],
    ['花瓣接露庭','五个人轮班',rows.findIndex(q=>q.type==='drawCommon')]
 ]
 return entries.map(([v,n,start],j)=>[j+1,v,n,'turtle/'+start,position>=start&&position<(entries[j+1]?.[2]??rows.length)])
}
function shelf(){
 const a=world.estates.lands.crook
 const origin=world.estates.lands.plume
 const early=row=>row.id<origin?.proposal.from
 const page=r=>{
   if(early(r))return 0
   if(r.id<=origin?.opened)return 1
   if(r.id<a?.seed)return 2
   if(r.id<=a?.opened)return 3
   return r.type==='mending'||r.type==='mended'?5:4
 }
 const opts=mode==='post'?postOptions(book.post,key):mode==='turtle'?turtleShelf():mode==='story'?chapters.map(([i,v,n],j)=>[j+1,v,n,'story/'+rows.findIndex(q=>page(q)===j),page(selection)===j]):
   modes[mode].list.map(k=>{
      const f=book.papers[k],z=mode==='winds'?weather[k]:locations[k]
      return [z[0],mode==='winds'?z[1]:f.site,mode==='winds'?z[2]:z[1]+' · '+f.title,mode+'/'+k,k===key]
   })
 const label=mode==='story'?'一卷藤，两片岸':modes[mode].title
 const html='<h2>'+label+'</h2>'+opts.map(([i,title,sub,route,on])=>
    `<button data-route="${route}" aria-pressed="${on}" title="${title} · ${sub}"><span class="num">${typeof i==='number'?String(i).padStart(2,'0'):I(i,17)}</span><span><strong>${title}</strong><small>${sub}</small></span></button>`).join('')
 const el=$('#paths'),scroll=el.scrollLeft,scrollY=el.scrollTop
 el.innerHTML=html
 el.scrollLeft=scroll;el.scrollTop=scrollY
 const n=el.querySelector('[aria-pressed=true]')
 if(!n)return
 const b=n.getBoundingClientRect(),c=el.getBoundingClientRect()
 if(b.right>c.right-4)el.scrollLeft+=b.right-c.right+8
 if(b.left<c.left+4)el.scrollLeft-=c.left-b.left+8
 if(b.bottom>c.bottom-4)el.scrollTop+=b.bottom-c.bottom+6
 if(b.top<c.top+4)el.scrollTop-=c.top-b.top+6
}
function cue(){
 stopCue?.()
 if(!voice||!playing||document.hidden||held||$('#source').open||mode==='cover')return
 const q=cueAt(world,scene.state())
 if(q)stopCue=voice(q)
}
function updateSound(){
 const b=$('#sound')
 b.innerHTML=I(playing?'sound':'hush',20)
 b.title=playing?'关闭声音':'开启声音'
 b.setAttribute('aria-pressed',!!playing)
 b.setAttribute('aria-label',b.title)
 if(!audio)return
 if(!playing||document.hidden||clock.held){
    stopCue?.()
    audio.suspend().catch(()=>{})
 }else audio.resume().catch(()=>{})
}
function startSound(){
 if(!audio){
    audio=new AudioContext()
    speaker=audio.createGain()
    speaker.gain.value=.52
    speaker.connect(audio.destination)
    voice=soundsOn(audio,speaker)
 }
 playing=!playing
 updateSound()
 if(playing)cue()
}
function status(){
 const b=$('#toggle')
 b.innerHTML=ended?I('redo',18)+'重播':I(held?'play':'pause',18)
 b.title=ended?'从头看':held?'继续 · 空格':'暂停 · 空格'
 b.setAttribute('aria-label',b.title)
 clock.held=held||$('#source').open||document.hidden||body.dataset.state!=='ready'
 clock.speed=savedSpeed
 updateSound()
}
function pause(on){held=on;status()}
function jump(i,play=true){
 if(i<0||i>=rows.length)return
 position=i;showPage(play)
 history.replaceState(null,'','#'+dest(mode==='story'?'story':key,i))
}
function progress(){
 const active=$('#filmstrip [aria-current="true"]')
 if(!active||mode==='cover')return
 active.style.setProperty('--fill',Math.min(100,clock.elapsed/duration(selection)*100)+'%')
}
function backgroundAt(w){
 if(w===background)return
 background=w
 scene.sync({town:w,run:w===crossing?'water':key},{reduced,skip:true})
}
function showPage(play){
 ended=false
 selection=rows[position]
 backgroundAt(selection.sea?crossing:world)
 const info=itemScene(selection)
 scene.command('roamShot',info)
 scene.command('dolly',reduced?0:position%2?-.017:.019)
 clock.elapsed=0
 pause(!play)
 cue()
 const q=selection
 const badge=q.delivery?q.tag:q.exercise?'指定风浪':q.borrow?'借料':type[q.type]
 const label=q.lot?banks[q.lot].name:places(q.place)
 const hint=q.sea?'群岛外海':mode==='winds'?paper.thing:mode==='shoal'?paper.site:''
 const titleLine=q.type==='hospitality'&&q.actors.length>=2?names(q.actors[1])+'来「'+(q.lot?'荷叶小食堂':'蛙掌私厨')+'」做客':q.title
 const post=mode==='post'
 const next=post?rows.findIndex(r=>r.delivery===q.delivery&&r.index===q.index+1):-1
 $('#origin').hidden=linear(mode)||post
 $('#origin').textContent=key==='soup'?'看昨天':mode==='winds'?'看来物':'看水退'
 $('#origin').disabled=!position
 $('#finish').hidden=linear(mode)
 $('#finish').textContent=post?next<0?'回看这件':'跟着它':'看后来'
 $('#finish').disabled=!post&&position===rows.length-1
 $('#sceneName').innerHTML=`<i></i>${e(hint||label)}　·　${mode==='turtle'?'自然推演':post?'推演 · 外界 '+paper.out+' 件，桌边 1 件':'演练回看'}`
 $('#index').innerHTML=`<b>${e(badge)}</b> ${post?postalDay(q):day(q)}　${times.format(q.at)}　·　${position+1} / ${rows.length}`
 $('#titles').innerHTML=`<h2>${e(titleLine)}</h2><p>${e(q.story)}</p>`
 $('#prev').disabled=position===0
 $('#next').disabled=position===rows.length-1
 $('#filmstrip').innerHTML=rows.map((r,i)=>`<button style="--fill:${i<position?100:0}%" aria-current="${i===position}" data-seek="${i}" aria-label="${i+1}　${e(r.title)}" title="${day(r)} · ${e(r.title)}"></button>`).join('')
 shelf()
 document.title=q.title+' · 洄水镇'
}
function facts(){
 const r=selection,d=r.delivery&&storedLetter(world,r.delivery)
 if(mode==='post'){
   $('#facts').innerHTML=postFacts(world,r,paper,key,rows,names,places,e)
   $('#source').showModal()
   $('#source').scrollTop=0
   status()
   return
 }
 const why=d?(d.owner!==undefined?'桌边捎给'+names(d.owner)+'的想法，单独计算。':d.src==='preview'?'演练时指定的一件来物。日常镇会按新鲜度和间隔挑选。':
       tagName(d)+'带来一个线索，小镇把它变成了'+objects[d.k].item+'。'):(r.why||'这是这座镇在当天留下的记录。')
 const before=r.prev?.flatMap(id=>{
   const v=anEntry(world,id)
   if(v)return [v.title]
   const m=storedLetter(world,id)
   return m?[skies[m.carrier][0]+'带来的'+objects[m.k].item]:[]
 })||[]
 const lab=mode==='turtle'?'这座样本镇从元旦开始自己生活。使用离线历法和镇内天气，未投放测试信件，未指定地块、职业、灾害或帮手。这是从八座年度样本镇中选的一段。':r.aside?'同一天，老林惦记着檐下雨琴，小满收到了雪梨转交的银钩。在这里，雨琴启发了水车苗圃。换到雪山，弯勺会给小满一个新主意。':mode==='shoal'?'把同一只带着水纹的瓶子送到四处不同的岸。会不会有人来搭桥，要看之后收到什么、谁有空、库里有没有料。':
   key==='soup'?'小满开店后，没有再指定新来物。时间一直向前走，直到第一位客人过桥。':
   '水退、桌边捎话和'+paper.thing+'是指定条件。居民的分工、做出来的东西和所花的时间都来自生活引擎。同一天的一家店，可以换一种来物再看。'
 const who=r.actors?.length?r.actors.map(names).join('、'):r.who!==undefined?names(r.who):''
 const next=d?d.route.find(t=>t.id>r.id):null
 const tip=next?({kept:names(next.who)+'随后捡到了它。',shared:'后来又转交给了'+names(next.who)+'。',made:names(next.who)+'最后用它做出了'+objects[d.k].work+'。'})[next.kind]:r.impact
 $('#facts').innerHTML=`<small>${mode==='turtle'?'自然推演':'演练镇'}　/　${day(r)}　${times.format(r.at)}　${e(who)}</small>
  <h2>${e(r.title)}</h2>
  <p>${e(why)}</p>
  ${before.length?'<h3>前面发生过</h3><p>'+before.map(e).join('<br>')+'</p>':''}
  ${tip?'<h3>留下了什么</h3><p>'+e(tip)+'</p>':''}
  <p class="archive">${e(lab)} 只读回看，不改动你的两座小镇。</p>
  ${r.aside?'<button data-route="shoal/birch/'+book.side.index+'">跟着银钩去雪山 →</button>':r.type==='breakage'?'<button data-route="winds/soup">如果那晚平安无事 →</button>':''}`
 $('#source').showModal()
 status()
}
async function show(){
 const id=++busy
 let [section,k,n]=location.hash.slice(1).split('/')
 if(!Object.hasOwn(modes,section))section='cover'
 const defs=modes[section]
 if(linear(section))n=k
 k=defs.list.includes(k)?k:defs.list[0]
 if(!scene)throw Error('没有可用的场景')
 clock.held=true
 const post=section==='post'
 const [w,half,index]=await Promise.all([load(post?'post-'+k:k),section==='turtle'?load('water'):null,post?load('post'):null])
 if(post)book.post=index
 if(id!==busy)return
 if($('#source').open)$('#source').close()
 mode=section;key=k
 body.dataset.mode=mode
 clock.edge=mode==='cover'||body.classList.contains('clean')
 body.dataset.state='ready'
 world=w
 crossing=half
 paper=post?book.post[k]:mode==='turtle'?{...book.papers[k],route:half.estates.passage,plan:w.estates.lands[book.papers[k].lot].proposal}:book.papers[k]
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.page===section))
 if(section==='cover'){
    backgroundAt(w)
    document.title='一卷藤，两片岸 · 洄水镇'
    scene.command('roamShot',{lens:'quayhouse',key:'crook.'+paper.trigger})
    scene.command('dolly',0)
    rows=[];selection=null;clock.elapsed=0
    pause(reduced);stopCue?.()
    return
 }
 rows=post?postRows(w,names,places):mode==='turtle'?onOurOwn(w):strandFor(w,paper.lot,names)
 if(mode==='story'){
    rows.push(...aside(w))
    rows.sort((a,b)=>a.id-b.id)
 }
 if(section==='winds'){
    rows=rows.filter(q=>q.id>=paper.trigger)
    if(key!=='soup')rows=rows.filter(q=>q.id!==paper.trigger)
 }
 if(!rows.length)throw Error(k+' 暂时没有手记')
 const head=linear(mode)||post?0:Math.max(0,rows.findIndex(q=>q.id===(k==='soup'?paper.done:paper.landmark)))
 position=Number.isInteger(+n)&&+n>=0&&+n<rows.length?+n:head
 showPage(!reduced)
}
function toggle(){
 if(ended)return jump(0)
 pause(!held)
}
function hide(){
 const b=body.classList.toggle('clean')
 clock.edge=mode==='cover'||b
 $('#returnHUD').hidden=!b
}
function frame(){
 if(body.dataset.state==='ready'&&mode!=='cover'&&!clock.held){
    progress()
    if(clock.elapsed>=duration(selection)){
       if(position<rows.length-1)jump(position+1)
       else{ended=true;pause(true)}
    }
 }
 requestAnimationFrame(frame)
}
function problem(error){
 console.error(error)
 body.dataset.state='error'
 clock.held=true
 $('#wait div').innerHTML='<b>画面暂时没有展开</b><p>请检查浏览器的三维图形支持，再重新打开。</p><a href="/shore.html">重试</a>　<a href="/town?slot=lab#town">打开手绘小镇</a>'
}
function events(){
 window.addEventListener('hashchange',()=>show().catch(problem))
 document.addEventListener('visibilitychange',status)
 reduceMotion.addEventListener('change',event=>{
    reduced=event.matches
    if(reduced){
       pause(true)
       scene.command('dolly',0)
    }
    if(background)scene.sync({town:background,run:background===crossing?'water':key},{reduced,skip:true})
 })
 $('#toggle').onclick=toggle
 $('#sound').onclick=startSound
 $('#prev').onclick=()=>jump(position-1)
 $('#next').onclick=()=>jump(position+1)
 $('#tempo').onclick=()=>{
    savedSpeed=savedSpeed===1?1.5:savedSpeed===1.5?2:1
    $('#tempo').textContent=savedSpeed+'×'
    status()
 }
 $('#details').onclick=facts
 $('#origin').onclick=()=>jump(0)
 $('#finish').onclick=()=>{
   if(mode!=='post')return jump(rows.length-1)
   const same=t=>t.delivery===selection.delivery
   const after=rows.findIndex(q=>same(q)&&q.index===selection.index+1)
   jump(after>=0?after:rows.findIndex(same))
 }
 $('#restart').onclick=()=>jump(position)
 $('#close').onclick=()=>$('#source').close()
 $('#source').addEventListener('close',status)
 $('#source').onclick=e=>{if(e.target===$('#source'))$('#source').close()}
 $('#widen').onclick=$('#returnHUD').onclick=hide
 document.addEventListener('click',e=>{
   const a=e.target.closest('a,button')
   if(!a)return
   const {route,page,seek}=a.dataset
   if(route||page){e.preventDefault();a.blur();go(route||page)}
   if(seek!==undefined)jump(+seek)
 })
 document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||$('#source').open)return
    if(body.dataset.state!=='ready')return
    if(e.code==='KeyH')return hide()
    if(e.code==='Escape'){
       if(body.classList.contains('clean'))return hide()
       go('cover');return
    }
    if(mode==='cover'){
       if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();go('story')}
       return
    }
    if(e.code==='ArrowRight')jump(position+1)
    else if(e.code==='ArrowLeft')jump(position-1)
    else if(e.code==='KeyI')facts()
    else if(e.code==='KeyR')jump(position)
    else if(e.code==='Space'&&(!e.target.closest('button,a')||e.target===document.activeElement&&e.target.matches('button:not(:focus-visible)')))toggle()
    else return
    e.preventDefault()
 })
 $('#picture').addEventListener('pointerdown',()=>{if(mode!=='cover')pause(true)},true)
 $('#picture').addEventListener('wheel',()=>{if(mode!=='cover')pause(true)},{passive:true})
}
async function boot(){
 if(new URLSearchParams(location.search).get('slot')==='live')$('#return').href='/town?slot=live#port'
 const resource=Promise.all([load('catalog'),load('magnet')])
 const {createScene}=await import('./scene.js')
 ;[book]=await resource
 scene=createScene($('.portCanvas'),evt=>{
   if(evt.type==='lost')problem(Error('WebGL context lost'))
   if(evt.type==='recover')location.reload()
 },names,clock)
 const icon=(key,target,size=19)=>{$(target).innerHTML=I(key,size)}
 icon('eye','#returnHUD');icon('expand','#widen')
 icon('left','#prev');icon('right','#next');icon('redo','#restart',16);icon('close','#close',18)
 $('#details').innerHTML=I('info',16)+'为什么'
 $('.cta').insertAdjacentHTML('afterbegin',I('play',19))
 $('.minor').insertAdjacentHTML('beforeend',I('right',16))
 $('#return').insertAdjacentHTML('afterbegin',I('town',18))
 events()
 await show()
 requestAnimationFrame(frame)
}
boot().catch(problem)
