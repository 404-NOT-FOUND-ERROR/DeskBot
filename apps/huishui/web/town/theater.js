import {s,w,D,$,$$,I,e,hm,md,sprite,title,night,stamp,place,empty,btn,ico,pill,kind,tag,tab,field,link,sign,related,avatars,shortTime,inTicks,doer,item,cue,query,pageTitle,option,residents,means,openDialog,close,toast,dif} from './ui.js'
import {drawMap,needsBlock} from './atlas.js'
import {savedButton} from './album.js'
import {travel,readCrowd} from './motion.js'
export function eventCard(r,chain=true){
  if(!r)return empty('这一刻，大家各忙各的。点居民可以看看当时的打算。','clock')
  const t=r.bond
  return `<article class="eventCard">
    <div class="eventLead">${avatars(r.actors.length?r.actors:[5],47)}<div class="grow"><small>${e(stamp(r.at))} · ${e(place(r.place))} · ${kind(r.type)}</small>
    <h3>${e(r.title)}</h3></div>${t?`<span class="bondDelta">${e(title(t.a)+' × '+title(t.b))} ${dif(t.d)}</span>`:''}</div>
    <p>${e(r.story)}</p>
    <div class="eventCauses"><div><b>起因</b><p>${e(r.why)}</p></div><div><b>结果</b><p>${e(r.impact||'生活继续向前。')}</p></div></div>
    ${chain?`<div class="actions">${btn('event:'+r.id,'看前因后续','path','btn lineButton')}${t?btn('pairLine:'+t.a+':'+t.b,'两人的往来','network','btn'):''}${r.actors.length?btn('askEvent:'+r.id+':'+r.actors[0],'听它说','chat','btn'):''}</div>`:''}</article>`
}
function paths(items,label){
  return items.length?`<section class="causal"><h3>${label}</h3>${items.map(t=>item(t)).join('')}</section>`:''
}
export async function eventDetail(id,back=false){
  if(!back)s.chain??=[]
  const data=await query('detail',{id})
  if(!back)s.chain.push(id)
  const t=data.event.bond
  openDialog('第 '+data.event.day+' 天 · '+kind(data.event.type),`${s.chain.length>1?btn('eventBack','回到上一件事','back','link back'):''}
    ${s.fromDraft?btn('pencil:'+s.fromDraft,'回到这张草稿','pen','link back'):''}
    ${eventCard(data.event,false)}
    <div class="actions traceActions">${btn('playAt:'+id,'回到这一刻','movie','btn primary')}${t?btn('pairLine:'+t.a+':'+t.b,'两人的关系','network','btn'):''}
    ${data.event.actors.length?btn('askEvent:'+id+':'+data.event.actors[0],'听它说','chat','btn lineButton'):''}${savedButton(id)}</div>
    ${paths(data.prev,'之前发生了什么')}
    ${paths(data.trail,'后来呢')}
    ${!data.prev.length&&!data.trail.length?'<p class="dim">这条记录暂时没有直接相连的前因或后续。</p>':''}`,'storyDialog')
}
export const currentFrame=()=>s.scene?.frames.find(x=>x.tick===s.tick)
const currentEvents=()=>s.scene?.events.filter(r=>r.tick===s.tick)??[]
export const currentEvent=()=>currentEvents().find(x=>x.id===s.event)
export function historicPerson(i){
  const f=currentFrame(),p=f?.people[i]
  if(!p)return
  const items=currentEvents().filter(t=>t.actors.includes(i))
  openDialog(title(i)+' · '+stamp(f.at),`<div class="historyProfile"><div>${sprite(i,90,'',f.wear)}<div><h3>${e(p.doing)}</h3><p>${e(place(p.place))} · ${p.coins} 贝币</p></div></div>
  <p>${e(p.why)}</p>${needsBlock(p)}${items.map(r=>item(r)).join('')}</div>`,'compactDialog')
}
export function historicPlace(k){
  const f=currentFrame()
  openDialog(place(k)+' · '+stamp(f.at),`<div class="hereList">${f.people.filter(r=>r.place===k).map(r=>`<button data-a="reelPerson:${r.id}">${sprite(r.id,47,'',f.wear)}<span><b>${e(title(r.id))}</b><small>${e(r.doing)}</small></span>${I('right')}</button>`).join('')||empty('这会儿没有人在这里。','pin')}</div>${currentEvents().filter(r=>r.place===k).map(t=>item(t)).join('')}`)
}
const header=()=>pageTitle('回放剧场','沿着一件小事，看看后来发生了什么。','<div class="actions">'+btn('album','我们的回忆册','bookmark','btn primary')+btn('today','回到此刻','clock','btn lineButton')+'</div>')
const scope=()=>{
  const l=s.lens
  return `<div class="storyFilter">
   <div class="linehead"><h2>生活手记</h2>${btn('lensReset','重置筛选','redo','link')}</div>
   <div class="search"><select aria-label="选择居民" data-change="actor">${residents(l.person,'所有居民')}</select>
   <select aria-label="选择记录范围" data-change="level">${option(3,'值得一提',l.min)}${option(0,'所有记录',l.min)}${option(6,'重要转折',l.min)}</select></div>
   <form id="searchEvents"><label>${I('search',16)}<input name="words" type="search" placeholder="搜名字、地点或作品…" value="${e(l.text)}" aria-label="搜生活手记" maxlength="36"></label><button>查找</button></form>
   ${l.place||l.other!==undefined||l.kind?`<button data-a="lensReset" class="filterBadge">${e(l.place?place(l.place):l.other!==undefined?'与'+title(l.other)+'的共同经历':kind(l.kind))} ${I('close',14)}</button>`:''}</div>`
}
const history=()=>s.list.map(r=>item(r,'pickStory')).join('')+(s.more?btn('loadMore','再往前翻','down','link more'):s.list.length?'':empty('这里暂时没有记录，试试换个筛选。','shelf'))
function frameTitle(){
  const f=currentFrame()
  if(!f)return ''
  return `<span class="reelTimestamp">${I(night(f.at)?'moon':f.sky,17)} 第 ${f.day} 天　${stamp(f.at)} · ${e(D().skyNames[f.sky])}</span>`
}
function eventsNow(){
  const events=currentEvents()
  return `<div class="whereThen">${eventCard(currentEvent())}</div>
    ${events.length>1?`<details class="otherEvents"><summary>这个时刻还有 ${events.length-1} 件事</summary>${events.filter(x=>x.id!==s.event).map(r=>item(r,'pickStory')).join('')}</details>`:''}`
}
function stage(){
  const f=currentFrame()
  if(!f)return empty('正在翻开这一页…','movie')
  return `<div class="stage"><div class="reelMap">${drawMap(f,{mode:'reel',select:currentEvent()?.actors[0]??null})}<div class="when">${frameTitle()}</div></div>
   ${s.scene.saved?`<div class="linehead oldMoment">${tag('珍藏的一刻')}<small>${stamp(f.at)} · 已超出连续回放的 45 天</small>${btn('today','看今天','clock','link')}</div>`:`<div class="reelControls">
     ${ico('rewind','前半小时','previous')+ico('reelPlay',s.reel?'暂停回看':'连续回看',s.reel?'pause':'play','reelPlay',19)+ico('forward','后半小时','next')}
     <div class="seek"><input type="range" aria-label="回放时间" id="seek" min="${s.scene.min}" max="${s.scene.max}" value="${s.tick}"><span><small>${md(inTicks(s.scene.min))}</small><strong>${stamp(f.at)}</strong><small>${md(inTicks(s.scene.max))}</small></span></div>
     <button class="ctrlSpeed" data-a="reelSpeed">${s.reelSpeed||1}×</button>
   </div>`}
   <div class="then">${eventsNow()}</div></div>`
}
export function theater(){
  return `<section class="theaterView">${header()}<div class="cinema"><div class="film paper">${stage()}</div>
    <aside class="history paper">${scope()}<div class="timeline">${history()}</div></aside></div></section>`
}
export async function findStories(more=false){
  const n=s.queryToken=(s.queryToken||0)+1
  const h=await query('history',{...s.lens,limit:36,before:more?s.list.at(-1)?.id:undefined})
  if(s.queryToken!==n||s.page!=='theater')return
  s.list=more?s.list.concat(h.events):h.events;s.more=h.more
  if($('.timeline')){
    const old=$('.timeline').scrollTop
    $('.timeline').innerHTML=history()
    $('.timeline').scrollTop=more?old:0
  }
  return s.list[0]
}
export async function showFilm(target,{fromList=false,move=false,scroll=false}={}){
  const n=s.sceneToken=(s.sceneToken||0)+1
  let data=s.scene
  if(!data||(target.id!=null&&!data.events.some(e=>e.id===target.id))||
      (target.tick!=null&&!data.frames.some(f=>f.tick===target.tick)))data=await query('scene',target)
  if(s.sceneToken!==n||s.page!=='theater')return
  const old=readCrowd()
  s.scene=data;s.tick=target.id?data.events.find(t=>t.id===target.id)?.tick??data.tick:Math.min(data.max,Math.max(data.min,target.tick??data.tick))
  if(data.saved)s.reel=false
  const events=currentEvents().sort((a,b)=>b.weight-a.weight||b.id-a.id)
  s.event=target.id??events.find(r=>(s.lens.person==null||r.actors.includes(s.lens.person))&&(!s.lens.place||r.place===s.lens.place))?.id??events[0]?.id??null
  if(!$('.film'))return
  $('.film').innerHTML=stage()
  $$('.timeline .storyline').forEach(el=>el.classList.toggle('current',el.dataset.a==='pickStory:'+s.event))
  if(!fromList&&$('.timeline .current')){
    const curr=$('.timeline .current'),list=$('.timeline')
    list.scrollTop+=curr.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.3
  }
  if(scroll&&innerWidth<=820)$('.film').scrollIntoView({behavior:'smooth',block:'start'})
  if(move)travel(old,800/(s.reelSpeed||1))
}
export async function enterTheater(id){
  const first=await findStories(false)
  if(s.page==='theater')await showFilm(id?{id}:first?{id:first.id}:{tick:w().tick})
}
export async function moveReel(by){
  if(!s.scene)return
  const t=Math.max(s.scene.min,Math.min(s.scene.max,s.tick+by))
  if(t===s.scene.max)s.reel=false
  await showFilm({tick:t},{move:true})
}
export function toggleReel(){
  if(!s.scene||s.scene.saved)return
  s.reel=!s.reel
  if(!s.reel)return updatePlayer()
  const next=s.tick===s.scene.max?Math.max(s.scene.min,s.scene.max-12):s.tick
  if(next!==s.tick)s.tick=next
  updatePlayer()
  clearTimeout(s.reelTimer)
  async function loop(){
    if(!s.reel||s.page!=='theater')return
    try{await moveReel(1)}catch(e){s.reel=false;toast(e.message)}
    if(s.reel)s.reelTimer=setTimeout(loop,1500/(s.reelSpeed||1))
  }
  s.reelTimer=setTimeout(loop,200)
}
export function updatePlayer(){
  const el=$('.reelPlay')
  if(el){el.innerHTML=I(s.reel?'pause':'play',19);el.title=s.reel?'暂停回看':'连续回看';el.setAttribute('aria-label',el.title)}
}
