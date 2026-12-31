import {s,w,D,lab,$,$$,I,e,md,hm,sprite,title,look,stamp,place,empty,where,pending,who,btn,ico,pill,kind,tag,tab,field,link,sign,shortTime,inTicks,request,query,openDialog,close,toast} from './ui.js'
import {studio,removeStudio,currentDraft} from './wishtrail.js'
import {mast,liveView,profile,transport} from './atlas.js'
import {renderGraph,fillGraph} from './graph.js'
import {theater,enterTheater,findStories,showFilm,moveReel,toggleReel,updatePlayer,eventDetail,historicPerson,historicPlace} from './theater.js'
import {wishes,tailor,interpret,updateDrawing,designCard,howWish} from './wishes.js'
import {bindDrop,localDrop,localFile,readLocal,showNotes,useNote,hint,renderSelection} from './inbox.js'
import {workshop,tryRegion,randomRegion,loadRegion,saveRegion} from './district.js'
import {deskPanel} from './desk.js'
import {album,memory} from './album.js'
import {month,sampleCover} from './month.js'
import {study,craft} from './study.js'
import {roomPanel,itemMemory} from './room.js'
import {weatherDialog,searchCity,weatherToggle} from './weather.js'
import {echo,drafts} from './echo.js'
import {market} from './market.js'
import {daycard} from './daycard.js'
import {pencilBook} from './margins.js'
import {counter,runComparison,counterFrame} from './counter.js'
import {mailbox,chat,postForm,sendChat,optionsFor} from './letters.js'
import {settings,modeDialog,bookmarks,createDialog,roster,thinking,board,materials,hooks,bondInfo,cloudSettings} from './panels.js'
import {bindDrag,zoom,travel,readCrowd} from './motion.js'
import {portBindings,portPaint,portHide,portDetails,portAction,clockHUD,paperChanged} from '../port/hud.js'
import {bindTab,tabFor} from '../port/pencil-tab.js'
import {pagesOf} from '../port/pencil.js'
const pages=['town','graph','theater','wishes','port']
const pageId=()=>pages.includes(location.hash.slice(1))?location.hash.slice(1):'port'
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||s.muting?'instant':'smooth'
const applySetting=()=>document.body.classList.toggle('reduced',s.muting)
try{
 s.muting=localStorage.getItem('town.reduced')==='1'
 const q=new URLSearchParams(location.search)
 if(!q.has('slot')&&!q.has('tour')){
   const last=localStorage.getItem('town.picked')
   if(last==='live'||(last!=='lab'&&q.get('door')==='home'))s.slot='live'
 }
}catch{}
const waitError=error=>error?.name==='TimeoutError'?'请求超时，正重新读取小镇。':error instanceof TypeError?'本机服务暂时没有回应。':error?.message||'没有保存成功。'
function handle(error){
  if(!error.status)console.error(error)
  const message=waitError(error)
  if($('#dialog').open){
    $('.dialogError')?.remove()
    const div=document.createElement('p');div.className='dialogError';div.textContent=message
    $('.dlgTop').after(div)
  }else toast(message)
}
function store(data){
  s.data=data;s.w=data.town
  document.title=where().name+' · '+(['小镇现场','关系图谱','回放剧场','愿望簿','三维漫游'][pages.indexOf(s.page)]||'聚形域')+' · DeskBot'
  $('#offline').hidden=true
}
function pause(){
  s.playing=false;s.reel=false
  clearTimeout(s.timer);clearTimeout(s.reelTimer)
  updatePlayer()
  $$('.transport').forEach(el=>{el.outerHTML=transport()})
  clockHUD()
}
function exitWide(){
  s.expand=false;s.zoom=1;s.tx=0;s.ty=0
}
function resetView(){
  exitWide()
  Object.assign(s,{tab:'now',who:0,where:null,currentWish:null,oldCostume:null,pair:null,focus:0,graph:'focus',chat:[],peer:null,lens:{person:0,min:3},list:[],scene:null,event:null,context:null})
}
async function paint({jump=false,animate=false,id=null}={}){
  const prev=animate?readCrowd():[]
  const panel=$('#app')
  $('#mast').innerHTML=mast()
  document.title=where().name+' · '+($('nav a[aria-current]')?.innerText||'聚形域')+' · DeskBot'
  const page=s.page
  if(page!=='wishes')removeStudio()
  if(page==='port')return portPaint({skip:jump})
  portHide()
  if(page==='town'){
    panel.innerHTML=liveView();zoom(s.zoom)
    if(animate)travel(prev,s.playing?Math.min(920,1390/s.speed):890)
  }else if(page==='graph'){
    panel.innerHTML=renderGraph()
    await fillGraph()
  }else if(page==='theater'){
    s.list=[];s.scene=null;s.event=null
    panel.innerHTML=theater()
    await enterTheater(id)
  }else if(page==='wishes'){panel.innerHTML=wishes();void studio()}
  if(jump)window.scrollTo({top:0,behavior:'instant'})
}
async function go(page,opts={}){
  if(!pages.includes(page))return
  pause();close();exitWide()
  const jump=page!==s.page
  s.page=page
  if(page==='wishes'&&!opts.keep){s.currentWish=null;s.oldCostume=null}
  if(page==='theater'&&opts.lens)s.lens=opts.lens
  if(location.hash!=='#'+page)history.pushState(null,'','#'+page)
  await paint({jump,...opts})
}
let afterCatchup
function openArrival(){
  const q=afterCatchup
  if(!q||s.data.behind)return
  afterCatchup=null
  if(q.run!==s.data.run||q.page!==s.page||$('#dialog').open)return
  if(q.spot==='lately')daycard()
  if(q.spot==='pencil')pencilBook()
}
async function refresh(force=false){
  if(!force&&(s.busy||s.playing||s.reel||$('#dialog').open||!lab()&&document.hidden))return
  const slot=s.slot,series=s.serial=(s.serial||0)+1,old=s.data
  const data=await request('state',undefined,slot,force?undefined:old)
  if(series!==s.serial||slot!==s.slot||s.busy)return
  if(!force&&(s.playing||s.reel||$('#dialog').open))return
  if(!data){$('#offline').hidden=true;return}
  if(!force&&old&&old.town.tick===data.town.tick&&old.revision===data.revision&&old.run===data.run&&JSON.stringify(old.cloud)===JSON.stringify(data.cloud)&&JSON.stringify(old.weather)===JSON.stringify(data.weather)&&JSON.stringify(old.news)===JSON.stringify(data.news)&&
    (!old.tag||old.tag===data.tag||JSON.stringify(old.town)===JSON.stringify(data.town))){
    // An unrelated write may have invalidated the validator. Retain the
    // new stamp and snapshot, but leave the camera and current view alone.
    store(data)
    return
  }
  if(old&&old.run!==data.run)resetView()
  store(data)
  openArrival()
  if(force||s.page!=='theater')await paint({animate:!!old&&old.run===data.run})
  if(data.behind)setTimeout(()=>refresh().catch(offline),800)
}
function offline(error){
  if(error.status){handle(error);return}
  const el=$('#offline')
  el.hidden=false;el.textContent='本机服务暂时断开，已显示上次的进展。正在重试…'
}
async function act(body,{keep=false,quiet=false,message='',jump=false,destination=null}={}){
  if(s.busy)return
  if(body.op!=='advance')pause()
  s.busy=true;s.serial=(s.serial||0)+1
  const rid=crypto.randomUUID(),payload={body,rid,expected:s.data.revision}
  const slot=s.slot
  const prev=w().tick
  try{
    // An identical receipt makes a retry safe even if a response is lost after a successful commit.
    let data
    try{data=await request('act',payload)}
    catch(error){if(error.status)throw error;data=await request('act',payload)}
    if(s.slot!==slot)return
    if(!keep)close()
    if(data.run!==s.data.run)resetView()
    store(data)
    if(destination){
      if(destination==='town'&&s.page==='port')destination='port'
      s.page=destination;history.pushState(null,'','#'+destination);jump=true
    }
    if(!quiet)await paint({animate:body.op==='advance'&&prev!==w().tick,jump})
    if(message)toast(message)
    return data
  }catch(error){
    pause()
    if(error.status===409){
      s.busy=false;await refresh(true)
    }
    throw error
  }finally{s.busy=false}
}
function quickPaint(open=false){
  if(s.page==='port')return portPaint()
  if(s.page!=='town')return go('town')
  if(s.expand&&open)exitWide()
  const prev=readCrowd()
  $('#app').innerHTML=liveView();zoom(s.zoom)
  if(open&&innerWidth<=980)requestAnimationFrame(()=>$('.inspector')?.scrollIntoView({block:'start',behavior:motion()}))
}
function togglePlay(){
  if(!lab())return
  if(s.playing){pause();return}
  s.playing=true
  $$('.transport').forEach(el=>el.outerHTML=transport());clockHUD()
  async function loop(){
    if(!s.playing||!['port','town'].includes(s.page)||document.hidden)return
    try{await act({op:'advance',ticks:1})}catch(e){pause();handle(e)}
    if(s.playing)s.timer=setTimeout(loop,(s.page==='port'?9880:1850)/s.speed)
  }
  clearTimeout(s.timer);s.timer=setTimeout(loop,120)
}
function confirm(title,text,yes,label,cl='primary'){
  s.confirm=yes
  openDialog(title,`<div class="stack"><p>${e(text)}</p><div class="actions end">${btn('close','再想想','','btn lineButton')}${btn('accept',label,'check','btn '+cl)}</div></div>`,'compactDialog')
}
async function modeSet(mode){
  if(s.busy)return
  if(s.slot===mode){close();return}
  const data=await request('state',undefined,mode)
  pause();close();resetView();s.slot=mode;store(data)
  try{localStorage.setItem('town.picked',mode)}catch{}
  const url=new URL(location.href);url.searchParams.set('slot',mode);url.hash=s.page==='port'?'port':'town'
  history.replaceState(null,'',url);s.page=url.hash.slice(1)
  await paint({jump:true})
}
function graphAt(i,b=null){
  s.focus=i;s.pair=b
  return go('graph')
}
async function filterStories(lens){
  s.lens=lens
  return go('theater')
}
async function reelAt(num){
  pause()
  await showFilm({id:num},{fromList:true,scroll:true})
}
async function updateCloud(form=null){
  const body=form?{op:'set',key:form.elements.secret.value,model:form.elements.model.value}:{op:'clear'}
  if(form)form.elements.secret.value=''
  s.data.cloud=await request('session',body)
  cloudSettings()
  toast(form?'已临时配置，还没调用 API。':'已清除这次输入的密钥。')
}
async function submit(form){
  if(s.busy)return
  if(form.getAttribute('id')==='keyEntry')return updateCloud(form)
  const data=Object.fromEntries(new FormData(form))
  switch(form.getAttribute('id')){
    case 'weatherSearch':return searchCity(data)
    case 'transfer':return act({op:'post',kind:data.kind,value:data.value,to:+data.to||0,recipe:s.selectedRecipe},{message:'只送出了选中的主题，去信箱看看。'})
    case 'post':{
      const kind=form.dataset.kind
      const r=await act({op:'post',kind,...data,to:+(data.to||0)},{keep:false})
      if(!r)return
      const v=r.result
      toast(v?.reply?'消息送到了。去信箱看看回音。':'北北已收件，预计 '+stamp(inTicks(v?.when??w().tick))+' 送到。')
      break
    }
    case 'question':{
      const who=s.peer?.who,run=s.data?.run,slot=s.slot,typed=data.question
      if(s.talking)return
      const record=await sendChat(typed)
      if(record?.line&&!record.failed&&s.slot===slot&&s.data?.run===run&&w().tidings?.owner&&Number.isInteger(who)){
        const r=await act({op:'entrust',text:typed,who},{quiet:true,keep:true})
        if(r?.result?.id)toast('把这个念头留进了「天外来物」。')
      }
      return
    }
    case 'sign':{
      const r=await act({op:'sign',text:data.text});if(r)market()
      return
    }
    case 'whatIf':return runComparison(data)
    case 'bookmark':return act({op:'mark',label:data.label.trim()||'第 '+w().day+' 天 · '+hm()},{message:'这一刻存好了。'})
    case 'newBook':return act({op:'restart',...data},{message:'欢迎搬来，原来的世界也已留存。',destination:'town'})
    case 'districtForm':return tryRegion(data)
    case 'settings':{
      if(lab()&&data.region&&data.region!==w().region)await act({op:'district',region:data.region},{quiet:true,keep:true})
      const r=await act({op:'prefs',name:data.name,...(lab()?{}:{lifeTools:!!data.lifeTools,share:!!data.share})},{message:'小镇设置已更新。'})
      if(r){s.muting=!!data.reduce;localStorage.setItem('town.reduced',s.muting?'1':'0');applySetting();if(s.page==='port')await portPaint()}
      break
    }
    case 'detailAsk':return interpret(data.phrase)
    case 'tailor':return act({op:'style',id:pending()?.id,...data,notch:data.notch==='true'},{message:'细节收进这份设计单了。'})
    case 'searchEvents':return filterStories({...s.lens,text:data.words.trim()})
  }
}
async function respond(action){
  const [op,arg,arg2]=action.split(':'),n=Number(arg),v=Number(arg2)
  if(s.busy&&op!=='play'&&op!=='close'&&op!=='speed')return
  if(op==='port')return portAction(arg,arg2)
  if(!['play','speed','zoomIn','zoomOut','expand','labels','close','reelPlay','reelSpeed'].includes(op))pause()
  if(!['event','eventBack','pinEvent'].includes(op)){s.chain=[];s.fromDraft=null}
  switch(op){
    case 'close':return close()
    case 'accept':return s.confirm?.()
    case 'goto':return go(arg)
    case 'lately':return daycard(arg==='all')
    case 'pencil':pencilBook(n);paperChanged();return
    case 'pinDraft':{
      const page=pagesOf(w()).find(t=>t.id===n)
      if(!page)return pencilBook()
      const remove=tabFor(w(),s.data.run)?.page.id===n
      const ok=bindTab(w(),s.data.run,remove?null:page)
      pencilBook(n)
      paperChanged()
      toast(!ok?'浏览器无法保存这枚书签。':remove?'取下了草稿书签。':'夹好了。有下文时，在近况里等你。')
      return
    }
    case 'rewindPencil':{
      const mark=lab()&&s.data.marks.find(m=>m.id===s.data.pencilStart)
      if(!mark)return
      return confirm('回到留言前','从「'+mark.label+'」重新试。当前的演练进度会放进自动留存，日常镇照常生活。',async()=>{
        const r=await act({op:'restore',id:mark.id})
        if(r)pencilBook()
      },'回到那一页')
    }
    case 'askPencil':
      chat(v)
      return sendChat(v?'你见过改过的那一稿吗？':'为什么那一稿对你这么重要？',n)
    case 'notePencil':{
      const r=await act({op:'sketchNote',id:n,kind:arg2},{message:'留在页边了。'})
      if(r)pencilBook(n)
      return
    }
    case 'nextPencil':{
      if(!lab())return
      const r=await act({op:'pencilLater',id:n})
      if(r){
        pencilBook(n)
        paperChanged()
        toast(!r.result.retained?'那一页收进旧记录了。':r.result.changed?'这页有下文了。':'七天过去了，这一页还没新消息。')
      }
      return
    }
    case 'startLife':
      if(!lab()||w().edition===4)return
      pause()
      return confirm('接着这座镇的故事','会先保存一份现在的演练镇，然后让这里的手艺、相遇和愿望能一轮轮延续。今天停在原地，旧愿望也保留。日常镇和联网设置都不变。',async()=>{
        const r=await act({op:'listenWindow',until:'today'},{message:'已留档。继续过几天，看看有什么变化。'})
        if(r)daycard()
      },'留档并继续')
    case 'postmark':return
    case 'mode':return modeDialog()
    case 'modeSet':return modeSet(arg)
    case 'settings':return settings()
    case 'weatherDialog':return weatherDialog()
    case 'city':case 'stopWeather':{
      await weatherToggle(op==='city'?arg:null)
      await refresh(true)
      return
    }
    case 'cloudSettings':return cloudSettings()
    case 'forgetKey':return updateCloud()
    case 'autoDream':{
      const enable=arg==='on'
      const apply=async()=>{
        s.data.cloud=await request('session',{op:'auto',enabled:enable,consent:enable})
        cloudSettings()
      }
      if(!enable)return apply()
      return confirm('允许日常镇每天想一次','本次本机服务运行期间，即便关掉网页，日常镇有空并有候选想法时，每个镇内日最多自动向 DeepSeek 请求一次，可能付费。只传习惯、季节、天气、手艺尝试与候选依据，不传聊天、姓名或信件正文。可以随时关闭。',apply,'允许自动思考')
    }
    case 'workshop':return workshop()
    case 'drawRegion':return randomRegion()
    case 'baseRegion':return workshop(D().workshop.bases.find(t=>t.region===arg))
    case 'resumeRegion':return workshop(s.rehearsal.config)
    case 'saveRegion':return saveRegion()
    case 'applyRegion':return act({op:'policy',tick:s.rehearsal.from,data:s.rehearsal.config},{message:'新规则已经启用，过往的经历都保留着。',destination:'town'})
    case 'hooks':return hooks()
    case 'desk':return deskPanel(arg,arg2)
    case 'deskToggle':return deskPanel(null,null,arg)
    case 'roster':return roster()
    case 'board':return board()
    case 'study':return study(n)
    case 'craft':return craft(n,arg2)
    case 'room':return roomPanel(n)
    case 'memo':return itemMemory(n,v)
    case 'market':return market()
    case 'suggestName':$('#stallName').value=arg;return
    case 'askSign':chat(0);return sendChat('还记得招牌上写了什么吗？')
    case 'toMarket':{
      const ticks=w().markets.current.due+6-w().tick
      const r=await act({op:'advance',ticks})
      if(r)market()
      return
    }
    case 'materials':return materials()
    case 'thinking':return thinking(n)
    case 'tab':s.tab=arg;return s.page==='port'?portDetails():quickPaint()
    case 'person':
      close();s.where=null;s.who=n;s.tab='now'
      if(s.page==='port')return portAction('follow',n)
      if(s.page!=='town')return go('town')
      return quickPaint(true)
    case 'place':close();s.where=arg;return s.page==='port'?portAction('site',arg):quickPaint(true)
    case 'goPerson':s.where=null;return s.page==='port'?close():quickPaint()
    case 'play':return togglePlay()
    case 'skip':return act({op:'advance',ticks:n})
    case 'speed':s.speed=s.speed>=4?1:s.speed*2;$$('.transport').forEach(el=>el.outerHTML=transport());clockHUD();break
    case 'zoomIn':return zoom(s.zoom+.5)
    case 'zoomOut':return zoom(s.zoom-.5)
    case 'expand':s.expand=!s.expand;return quickPaint()
    case 'labels':s.labels=!s.labels;return quickPaint()
    case 'post':return postForm(arg)
    case 'dropbox':return localDrop()
    case 'readLocal':return readLocal()
    case 'notes':return showNotes()
    case 'useNote':return useNote(n)
    case 'hint':return hint(n)
    case 'file':return $('#feedingFile').click()
    case 'mailbox':return mailbox()
    case 'echo':return echo(n)
    case 'drafts':return drafts(n)
    case 'circle':{
      if(await act({op:'circle',id:n,who:v}))return echo(n)
      break
    }
    case 'follow':{
      if(await act({op:'advance',ticks:v}))return echo(n)
      break
    }
    case 'forget':{
      return confirm('从信箱移除','未送达的信会撤回，已送达的信会删除本机正文，已经发生的经历不会倒退。',async()=>{
        const r=await act({op:'forget',id:n},{message:'已从信箱移除。'});if(r)mailbox()
      },'确认移除','warn')
    }
    case 'chat':return chat(n)
    case 'draft':{
      const message=s.chat[n],q=message?.draft
      if(!q||s.peer?.run!==s.data.run)return
      if(q.type==='idea')return confirm('记下这个打算','下次挑作品时，'+title(0)+'会优先考虑'+q.label+'。原本的约定、材料与精力仍会影响它怎么选。',async()=>{
        if(await act({op:'consider',tick:q.tick,key:q.key},{message:'这个打算已经记下，等它找时间试试。'}))delete message.draft
      },'记在草稿上')
      if(q.type==='wardrobe')return go('wishes')
      if(q.type==='outfit'){s.currentWish=q.look;return go('wishes',{keep:true})}
      if(q.type==='sign'){
        if(w().markets.current.issue!==q.issue||w().markets.current.outcome)return toast('早市已经收摊了。')
        market()
        $('#stallName').value=q.text;$('#stallName').focus();return
      }
      if(q.id!==pending()?.id||q.revision!==(pending()?.revision||0))return toast('草稿已经变了。先看看最新的那一页。')
      tailor()
      if(q.type==='style')return interpret(message.question)
      return
    }
    case 'say':return sendChat(s.quick[n])
    case 'propose':return postForm('letter',arg,s.peer?.who??0)
    case 'askToday':chat(n,v);return sendChat('还记得这件事吗？现在呢？')
    case 'askEvent':chat(v,n);return sendChat('那件事是怎么回事？')
    case 'counter':return counter(arg)
    case 'marks':return bookmarks()
    case 'newBook':return createDialog()
    case 'sample':return confirm('重看演练样本','将原来的世界留一份备份，然后回到第 11 天的演练镇。',()=>act({op:'restart',sample:true},{message:'已回到这段样本。',destination:'town'}),'回到样本')
    case 'restore':return confirm('从这里重新出发','回到「'+(s.data.marks.find(q=>q.id===arg)?.label||'这份存档')+'」。现在的进度会放在「自动留存」，以后还可以回来。',()=>act({op:'restore',id:arg},{message:'已回到存档。',destination:'town'}),'从这里开始')
    case 'unmark':return confirm('删除此存档','只移除选中的存档。当前世界和其他存档不受影响。',async()=>{await act({op:'unmark',id:arg});bookmarks()},'移除','warn')
    case 'graph':s.graph='focus';return graphAt(n)
    case 'pair':s.pair=n;await paint();if(innerWidth<=1000)$('.pairPanel').scrollIntoView({behavior:motion(),block:'nearest'});break
    case 'center':return graphAt(n,s.focus)
    case 'pairLine':return graphAt(n,v)
    case 'filter':s.graph=arg;return paint()
    case 'bondInfo':return bondInfo()
    case 'allSocial':return filterStories({min:3})
    case 'month':return month()
    case 'monthDay':return month(n,v)
    case 'monthCover':return lab()?sampleCover():month()
    case 'startMonth':{
      if(!lab())return
      const data=await act({op:'restart',sample:'month'},{destination:'town'})
      if(data)return month(0,0,true)
      return
    }
    case 'monthSign':chat(0);return sendChat('还记得第一块招牌吗？')
    case 'album':return album(arg,v)
    case 'memory':return memory(n)
    case 'pinEvent':{
      const flag=!w().album?.favorites.some(r=>r.id===n)
      if(await act({op:'favorite',id:n,enabled:flag},{keep:true,quiet:true,message:flag?'留在回忆册的书签里了':'书签已摘下'})){
        if(s.panel==='storyDialog memoryModal')return memory(n)
        return eventDetail(n,true)
      }
      return
    }
    case 'event':
      if(!$('#dialog').open){s.chain=[];s.fromDraft=null}
      if(v&&s.panel==='pencilDialog')s.fromDraft=v
      return eventDetail(n)
    case 'eventBack':s.chain.pop();return eventDetail(s.chain.at(-1),true)
    case 'stories':return filterStories({person:n,min:0})
    case 'together':return filterStories({person:n,other:v,min:0})
    case 'placeStories':return filterStories({place:arg,min:0})
    case 'playAt':return go('theater',{id:n,lens:{min:0}})
    case 'pickStory':return reelAt(n)
    case 'reelPerson':return historicPerson(n)
    case 'reelPlace':return historicPlace(arg)
    case 'reelPlay':return toggleReel()
    case 'reelSpeed':s.reelSpeed=(s.reelSpeed||1)>=4?1:(s.reelSpeed||1)*2;$('.reelControls .ctrlSpeed').textContent=s.reelSpeed+'×';break
    case 'forward':return moveReel(1)
    case 'rewind':return moveReel(-1)
    case 'today':return showFilm({tick:w().tick})
    case 'loadMore':return findStories(true)
    case 'lensReset':return filterStories({min:0})
    case 'outfit':s.currentWish=arg;s.oldCostume=v||null;await paint();window.scrollTo({top:0,behavior:motion()});break
    case 'howWish':return howWish()
    case 'suggest':return act({op:'wish',look:arg},{message:'你提议的造型收进愿望簿了。'})
    case 'answer':{
      const id=pending()?.id
      if(arg==='declined')return confirm('把这次提议收好','小满会记住你的答复。之后可以在这套造型下重新允许它提起。'.replace('小满',w().name),()=>act({op:'answer',answer:arg,id},{message:'这页已收好。'}),'先收好')
      return act({op:'answer',answer:arg,id},{message:{later:'等有空再聊。',agreed:'约好了。你可以在镇上试穿。',open:'这一页又打开了。'}[arg]})
    }
    case 'unmute':return act({op:'unmute',look:arg},{message:'以后还可以提起它。'})
    case 'wear':{
      const q=v?w().identity.wishes.find(a=>a.id===v&&a.look===arg):currentDraft(arg)
      return confirm('在镇上试穿'+(q?.role?.name||look(arg).name),'模拟换装会更新小镇形象和手艺加成。保留所有回忆，不登记实物或发起打印。',()=>act({op:'wear',look:arg,...(q&&{wish:q.id})},{message:'换好啦。去小镇现场找找它吧。'}),'确认换装')
    }
    case 'style':return tailor()
    case 'undoStyle':return act({op:'style',undo:true},{message:'取回上一版细节。'})
    case 'design':return designCard(arg,v||undefined)
    case 'download':{
      const blob=new Blob([JSON.stringify(s.design,null,2)],{type:'application/json'})
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='S17-'+(s.design.character?.name||s.design.name)+'-意向单.json'
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break
    }
    case 'retry':return boot()
    default:throw new Error('未识别的操作')
  }
}

async function change(el){
  const v=el.value
  if(el.id==='regionFile')return loadRegion(el.files[0])
  if(el.id==='feedingFile')return localFile(el.files[0])
  if(el.closest('#transfer')){if(el.name==='kind')$('#transfer').elements.value.innerHTML=optionsFor(v);return renderSelection()}
  if(el.closest('#tailor'))updateDrawing()
  switch(el.dataset.change){
    case 'center':return graphAt(+v)
    case 'compareKind':$('#variant').innerHTML=optionsFor(v);return
    case 'actor':return filterStories({person:v===''?undefined:+v,min:s.lens.min})
    case 'level':return filterStories({...s.lens,min:+v})
  }
  if(el.id==='seek'){pause();await showFilm({tick:+v})}
}
document.addEventListener('input',ev=>{
  const el=ev.target
  if(el.id==='compareAt')$('#compareFrame').innerHTML=counterFrame(+el.value)
  if(el.id==='seek'){
    pause()
    $('.seek strong').textContent=stamp(inTicks(+el.value))
    // Keep the native range element mounted throughout dragging. Resolve once on release.
  }
})
document.addEventListener('change',ev=>change(ev.target).catch(handle))
document.addEventListener('submit',ev=>{ev.preventDefault();submit(ev.target).catch(handle)})
document.addEventListener('click',ev=>{
  if(ev.target.closest('nav a,.brand')){
    if(ev.metaKey||ev.ctrlKey)return
    ev.preventDefault()
    const page=ev.target.closest('a').hash.slice(1)
    if(page==='theater')s.lens={min:3,person:0}
    go(page).catch(handle);return
  }
  const action=ev.target.closest('[data-a]')?.dataset.a
  if(action){ev.preventDefault();respond(action).catch(handle)}
  if(ev.target===$('#dialog')){
    const b=ev.target.getBoundingClientRect()
    if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)close()
  }
})
window.addEventListener('popstate',()=>go(pageId()).catch(handle))
window.addEventListener('pauseTown',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(s.data)refresh().catch(offline)})
document.addEventListener('keydown',ev=>{
  if($('#dialog').open||ev.target.closest('input,select,textarea,button,a,summary')||ev.metaKey||ev.altKey||ev.ctrlKey||!s.data)return
  if(ev.key==='Escape'&&s.expand){exitWide();quickPaint()}
  if(ev.key===' '&&s.page==='port'&&$('#harbor').matches('.inPocket,.inMemory,.inYard')){ev.preventDefault();return}
  if(ev.key===' '&&(s.page==='theater'||['town','port'].includes(s.page)&&lab())){
    ev.preventDefault();respond(s.page==='theater'?'reelPlay':'play').catch(handle)
  }
  if(s.page==='theater'&&['ArrowLeft','ArrowRight'].includes(ev.key)){
    ev.preventDefault();respond(ev.key==='ArrowLeft'?'rewind':'forward').catch(handle)
  }
})
async function boot(){
  try{
    s.page=pageId();s.graph='focus';s.graphRev=0;applySetting()
    const [defs,data]=await Promise.all([request('defs'),request('state')])
    s.defs=defs;store(data)
    const url=new URL(location.href)
    afterCatchup={spot:url.searchParams.get('spot'),run:data.run,page:s.page}
    openArrival()
    await paint()
    if(url.searchParams.get('spot')==='deepseek-flash'){
      cloudSettings()
      const form=$('#keyEntry')
      form.elements.model.value='deepseek-flash'
      form.elements.secret.focus()
    }
    if(url.searchParams.get('tour')==='month'){
      url.searchParams.delete('tour')
      history.replaceState(null,'',url)
      if(lab()&&w().edition!=='month')sampleCover()
      else await month()
    }
    clearInterval(s.poll)
    s.poll=setInterval(()=>{if(!document.hidden)refresh().catch(offline)},20000)
    if(data.behind)setTimeout(()=>refresh().catch(offline),350)
  }catch(error){
    console.error(error)
    $('#app').innerHTML=`<div class="intro"><img width="62" alt="" src="/town/moon.svg"><p>小镇暂时没打开。${e(waitError(error))}</p>${btn('retry','重试','redo','btn primary')}</div>`
  }
}
portBindings({act,respond,pause,go,refresh})
bindDrag();bindDrop()
boot()
