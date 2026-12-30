import {speechPage,townFact,bookIndex,deskBookmark} from './afterword.js'
import {I,esc,$,$$,cmd,btn,fmt,clock,stamp,timerText,saveFile} from './ui.js'
import {desk,header,labbar,DAYS} from './desk.js'
import {world} from './world.js'
import {closet} from './closet.js'
import {lab,phrases,comparison} from './lab.js'
import {popup} from './dialogs.js'
import {mount,touch,motion} from './buddy.js'

const pages={desk,world,closet,lab},getPage=()=>Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'desk'
const u={page:getPage(),lab:new URLSearchParams(location.search).get('mode')==='lab',slot:new URLSearchParams(location.search).get('mode')==='lab'?'lab':'live',
  kind:'focus',minutes:{focus:25,break:5},link:'',tab:'tasks',full:false,model:null,view:'mesh',paint:'original',
  worldTab:'events',eventCount:10,semantic:'番茄钟时间到',variant:'bench',span:168,study:'plain'}
u.corner=location.pathname==='/corner'
document.body.classList.toggle('cornerwin',u.corner)
const D=$('#dialog'),err=e=>notice(e?.message||'保存失败，请重试。')
const uid=()=>crypto.randomUUID()
let activePopup=null,toastTimer,bubbleTimer,wire=0,busy=false,ac=null,refreshAt=0,offline=false,desync=0
let touchedTime=0,draft='',lastQuickSlot=null
const seen=new Set()
const chime=new Set()
const readAt=()=>u.lab?u.state.at:Date.now()+desync
function notice(text){
  if(D.open){$('.dialogerror',D).textContent=text;return}
  clearTimeout(toastTimer);$('#toast').textContent=text
  toastTimer=setTimeout(()=>$('#toast').textContent='',3200)
}
function bubble(text){
  if(!$('#bubble'))return notice(text)
  $('#bubble').textContent=text;clearTimeout(bubbleTimer)
  bubbleTimer=setTimeout(()=>{if($('#bubble'))$('#bubble').textContent=''},4300)
}
function close(){if(D.open)D.close();activePopup=null}
function show(key,id='',layout=null){
  const m=key==='source'&&u.slot==='live'&&u.state.dialogue.delivery.find(t=>t.id===id)
  const slip=townFact(m)
  const [name,html,wide]=layout||(slip?speechPage(m,u.state.world.tz):key==='heard'?bookIndex(u):popup(u,key,id))
  D.innerHTML=`<div class="dialogtop row"><h2>${esc(name)}</h2>${btn('close','x','关闭')}</div>
   <div class="dialogbody">${html}</div><div class="dialogerror" role="status"></div>`
  D.classList.toggle('wide',!!wide)
  activePopup={key,id,version:u.revision}
  if(!D.open)D.showModal()
  if(slip&&!layout){
    const current=activePopup
    api('town/query',{op:'heard',id},'live').catch(()=>({failed:true})).then(r=>{
      if(current===activePopup&&D.open&&u.slot==='live')show(key,id,speechPage(m,u.state.world.tz,r))
    })
  }
  D.scrollTop=0
  if(['addNote','editNote','carry','addTask','editTask','share','duration'].includes(key))$('textarea,input:not([type=checkbox])',D)?.focus()
}
const api=async(path,payload,slot=u.slot)=>{
  const headers={'X-Tablemate':'1'}
  if(payload)headers['Content-Type']='application/json'
  const resp=await fetch('/api/'+path+(path.includes('?')?'&':'?')+'slot='+slot,{
    headers,method:payload?'POST':'GET',body:payload?JSON.stringify(payload):null,cache:'no-store',signal:AbortSignal.timeout(16000)})
  const data=await resp.json()
  if(!resp.ok)throw Object.assign(Error(data.error||'操作失败'),{code:resp.status})
  return data
}
const act=(body,slot=u.slot,expected=undefined)=>api('act',{body,rid:uid(),expected},slot)
const ack=(id,status,slot=u.slot)=>act({op:'receipt',id,status},slot)
const query=q=>api('query',q)
function now(){
  if(!u.state)return
  const at=readAt(),s=u.state,t=s.tools.timer
  const top=$('#topclock')
  if(top)top.textContent=(u.corner?'':DAYS[new Date(at+s.world.tz*60000).getUTCDay()]+'  ')+clock(at,s.world.tz)
  if(t){
    const ms=t.end===null?t.remaining:Math.max(0,t.end-at)
    for(const el of $$('[data-countdown]'))el.textContent=timerText(ms)
    if($('.meter i'))$('.meter i').style.width=100*ms/(t.minutes*60000)+'%'
    document.title=timerText(ms)+' · '+(t.kind==='focus'?'专注':'休息')+' · 同桌'
  }else document.title=(u.lab?'实验 · ':'')+'同桌 · S17'
}
function due(s){
  const t=s.tools
  const expiry=s.sensor.last?.at+120001
  return Math.min(s.recovery?s.at+30000:s.world.at+1800000,expiry>s.at?expiry:Infinity,...[t.timer?.end,...t.alarms.flatMap(i=>[i.next,i.snooze]),...t.tasks.map(i=>i.sent||i.done?null:i.due)].filter(Number.isFinite))
}
function absorb(r){
  Object.assign(u,r)
  if(!u.model){
    const w=u.state.world
    const wish=w.wishes.findLast(x=>['agreed','open'].includes(x.status))
    u.model=wish?wish.track+'-'+wish.body:w.wear?.model??'peach-cloud'
    u.paint=(wish?wish.color:w.wear?.color)??'original'
  }
  desync=r.current.localClock-Date.now()
  if(!u.state.tools.tasks.some(x=>x.id===u.link&&!x.done))u.link=''
  document.body.classList.toggle('labmode',u.lab)
}
function render(){
  const inp=$('.quick input')
  const focus=inp&&inp===document.activeElement
  if(inp&&lastQuickSlot===u.slot)draft=inp.value
  lastQuickSlot=u.slot
  $('#top').innerHTML=header(u);$('#labbar').innerHTML=labbar(u)
  $('#app').innerHTML=pages[u.page](u)
  if($('.quick input')){$('.quick input').value=draft;if(focus)$('.quick input').focus()}
  if(u.state.recovery)notice(u.state.recovery)
  mount(u).catch(err)
  if(u.page==='lab'&&u.lab)preview().catch(err)
  now()
}
async function preview(){
  const slot=u.slot,k=u.semantic
  const result=await query({op:'preview',key:k})
  if(slot!==u.slot||k!==u.semantic)return
  u.preview=result
  if($('#phraseout'))$('#phraseout').innerHTML=phrases(u)
}


function wakeAudio(){
  if(!window.AudioContext)return
  ac??=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
}
async function play(kind,line,completed,head=u.state?.world.wear?.head??'base'){
  if(kind==='silent')return
  if(kind==='speech'&&window.speechSynthesis){
    const voice=speechSynthesis.getVoices().find(x=>x.localService&&/^zh/i.test(x.lang))
    if(voice){
      const utter=new SpeechSynthesisUtterance(line)
      const style=u.defs.expressionProfiles[head]
      utter.voice=voice;utter.lang=voice.lang;utter.rate=style.rate;utter.pitch=style.pitch;utter.onend=completed
      utter.onerror=()=>{if(Date.now()-t<9000)play('tone','')}
      const t=Date.now()
      speechSynthesis.speak(utter);return
    }
  }
  if(!ac||ac.state!=='running')return
  const t=ac.currentTime
  for(const [i,n] of [659.26,880,987.77].entries()){
    const o=ac.createOscillator(),g=ac.createGain(),a=t+i*.18
    o.frequency.value=n;g.gain.setValueAtTime(.00001,a);g.gain.exponentialRampToValueAtTime(.085,a+.03);g.gain.exponentialRampToValueAtTime(.00001,a+.55)
    o.connect(g);g.connect(ac.destination);o.start(a);o.stop(a+.56)
  }
}
function display(m,slot){
  if(seen.has(m.id)||document.hidden)return
  seen.add(m.id)
  ack(m.id,'displayed',slot).catch(()=>seen.delete(m.id))
}
function alerts(s,slot){
  const lab=slot==='lab',real=u.lab&&!lab
  const clockNow=lab?s.at:Math.max(s.at,Date.now()+desync)
  const items=s.dialogue.delivery.filter(q=>q.source==='desk'&&q.timed&&!q.ack&&!q.late&&clockNow-q.at<15*60000)
  const box=$('#reminders')
  let root=$('#alerts-'+slot)
  if(!root){root=document.createElement('div');root.id='alerts-'+slot;box.append(root)}
  const token=items.map(m=>m.id).join(':')+slot+real+(lab?u.revision:real?liveState?.revision:u.revision)
  if(token!==root.dataset.token){
    root.dataset.token=token
    root.innerHTML=items.map(m=>{
      const alarm=m.type==='alarm.elapsed',item=alarm?s.tools.alarms.find(x=>x.id===m.ref):s.tools.tasks.find(x=>x.id===m.ref)
      const text=alarm?item?.label:item?.text
      return `<article class="alert"><div class="row"><small>${I(alarm?'alarm':'timer',16)} ${lab?'副本':real?'日常提醒':'同桌'} · ${clock(m.at,s.world.tz)}</small>
      ${btn('ack:'+slot+':'+m.id,'x','收起提醒','iconbtn tiny')}</div>
      <p>${esc(m.text)}</p>${text?`<small>${esc(text)}</small>`:''}
      <div class="wrap">${cmd('ack:'+slot+':'+m.id,'知道了','soft')}
      ${alarm&&item?cmd('snooze:'+slot+':'+m.ref,'5 分钟后','plainbtn'):''}
      ${!real&&m.type==='focus.elapsed'&&(!m.task||s.tools.tasks.some(x=>x.id===m.task&&!x.done))?cmd('carry:'+(m.task||''),'留一句','plainbtn'):''}
      ${!real&&m.fact?cmd('source:'+m.id,'这件事','plainbtn'):''}
      ${real?'':cmd('rate:'+m.id,'反馈','plainbtn')}</div></article>`
    }).join('')
    root.hidden=items.length===0
  }
  for(const m of items){
    if(!D.open)display(m,slot)
    const audible=m.channel==='speech'&&window.speechSynthesis?.getVoices().some(x=>x.localService&&/^zh/i.test(x.lang))||ac?.state==='running'
    if(!lab&&audible&&m.channel!=='silent'&&!m.claimed&&!chime.has(m.id)&&clockNow<=m.expires){
      chime.add(m.id)
      ack(m.id,'claimed',slot).then(r=>{if(r.result?.granted)play(m.channel,m.text,()=>ack(m.id,'spoken',slot).catch(()=>{}),s.world.wear?.head??'base')}).catch(()=>chime.delete(m.id))
    }
  }
}
function errorsOff(){
  offline=false;$('#connection').hidden=true
}
async function refresh(){
  const version=++wire
  try{
    const out=await api('state')
    if(version!==wire)return
    absorb(out);render();alerts(out.state,u.slot);errorsOff()
    if(activePopup?.key==='magnet'&&D.open)show('magnet')
    if(u.lab)await watchLive(true)
  }catch(e){if(version===wire){offline=true;$('#connection').hidden=false}throw e}
}
let liveState=null
async function watchLive(force=false){
  if(!u.lab)return
  const last=liveState
  const should=force||!last||(await api('clock?revision='+last.revision+'&due='+due(last.state),null,'live')).changed
  if(should)liveState=await api('state',null,'live')
  if(!u.lab)return
  alerts(liveState.state,'live')
}
let checking=false
async function checkClock(force=false){
  if(!u.state||checking||busy)return
  checking=true
  try{
    const dueAt=u.lab?Number.MAX_SAFE_INTEGER:due(u.state)
    if(!force&&Date.now()<refreshAt&&(offline||readAt()<dueAt))return
    refreshAt=Date.now()+4500
    const v=wire
    const changed=force||offline||readAt()>=dueAt||(await api('clock?revision='+u.revision+'&due='+dueAt)).changed
    if(v!==wire||busy)return
    if(changed)await refresh()
    else{
      alerts(u.state,u.slot)
      await watchLive()
    }
    errorsOff()
  }catch{offline=true;$('#connection').hidden=false;refreshAt=Date.now()+5000}
  finally{checking=false}
}
async function run(body,toast=true,slot=u.slot){
  const capture=slot===u.slot
  ++wire
  let out
  const edits=['note.edit','task.edit','task.toggle','carry.save','memory.edit','prefs','alarm.toggle','wish','recall.dismiss','lab.restore','visit','lab.traits','sensor.confirm','sensor.bind','sensor.enroll','visit.cancel','outside.add','outside.clear','outside.calendar']
  const expected=capture&&edits.includes(body.op)?activePopup?.version??u.revision:undefined
  try{out=await act(body,slot,expected)}
  catch(e){if(e.code===409){await refresh();if(activePopup)activePopup.version=u.revision}throw e}
  if(capture){
    if(['lab.restore','lab.fork','lab.reset','lab.clear'].includes(body.op)){
      u.model=null;u.link='';draft='';lastQuickSlot=null;u.preview=null;u.regionDraft=null;u.view='mesh'
    }
    if(body.op==='lab.advance'&&out.state.world.wishes.length>u.state.world.wishes.length)u.model=null
    if(body.op==='lab.advance'||body.op==='lab.restore'||body.op==='lab.fork'||body.op==='lab.reset'||body.op==='lab.clear')u.comparison=null
    absorb(out)
    render();alerts(out.state,slot)
  }else{liveState=out;alerts(out.state,slot)}
  if(toast&&out.result?.text){display(out.result,slot);notice(out.result.text)}
  return out.result
}
async function swap(lab,page='desk'){
  close();u.full=false;u.lab=lab;u.slot=lab?'lab':'live';u.page=page;draft='';u.link='';u.draft='';u.regionDraft=null;u.comparison=null
  u.minutes={focus:25,break:5};u.kind='focus';u.tab='tasks';u.model=null;u.paint='original';u.view='mesh';u.study='plain';u.preview=null
  if(!lab)$('#alerts-lab')?.remove()
  history.replaceState(null,'',(lab?'?mode=lab':'/')+'#'+page)
  await refresh()
  window.scrollTo(0,0)
}
function go(page){
  close();u.full=false
  if(u.corner){window.open('/#'+page,'_blank','noopener');return}
  if(location.hash==='#'+page){u.page=page;render()}
  else location.hash=page
  window.scrollTo(0,0)
}
function toModel(id){u.model=id;u.view='mesh';u.paint='original';go('closet')}
function exportBrief(){
  const m=u.catalog.models.find(x=>x.id===u.model),w=u.state.world
  const wish=w.wishes.findLast(x=>x.track===m.head)
  saveFile('S17-'+m.id+'-brief.json',{
    format:'tablemate-brief-1',model:m.id,core:m.core,role:u.defs.dream[m.head][0],motif:u.defs.dream[m.head][2],
    wish:wish?.line,roots:wish?.proof.map(x=>({object:x.obj,rework:x.failures})),color:u.paint,body:m.body,
    expression:u.defs.expressionProfiles[m.head],referenceSize_mm:m.mm,identityHolesXZ_mm:m.holes,screenAndMicFrame:u.catalog.frame,
    views:['front','left','right','back','top','bottom'],
    constraints:['圆屏、双麦、扬声器和接口留空','按真实装配和整个转头包络避让','头和身体分别拆装，禁用外挂识别牌','衣身内侧嵌入识别磁铁，实测后登记','A1 mini · 180 mm 立方范围 · 拆分分盘','新模型须重新预检、加工、切片和试装'],
    note:'创作输入。改动造型后不可直接沿用本款制造验证。'
  })
}


const refs={delTask:'task.remove',delNote:'note.remove',delAlarm:'alarm.remove',forget:'memory.forget',dropMag:'sensor.remove'}
async function click(action){
  const [key,id,data]=action.split(':'),s=u.state,w=s.world,model=u.catalog.models.find(x=>x.id===u.model)
  const set=k=>{u[k]=id;render()}
  switch(key){
    case 'close':close();break
    case 'corner':{
      if(window.documentPictureInPicture&&window.top===window){
        try{
          const pi=await window.documentPictureInPicture.requestWindow({width:390,height:320})
          pi.document.title='同桌'
          const frame=pi.document.createElement('iframe')
          frame.title='同桌小窗';frame.src=location.origin+'/corner'
          frame.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;border:none'
          pi.document.body.append(frame)
          break
        }catch{}
      }
      const small=window.open('/corner','S17tablemate','popup,width=390,height=320')
      if(!small)notice('浏览器未能打开小窗。也可单独访问 /corner。')
      break
    }
    case 'expand':go('desk');break
    case 'tab':set('tab');break
    case 'kind':set('kind');break
    case 'mins':u.minutes[u.kind]=+id;render();break
    case 'timer':{
      if(id==='start')wakeAudio()
      await run({op:'timer.'+id,kind:u.kind,minutes:u.minutes[u.kind],task:u.link||null})
      if(id==='start')u.link=''
      break
    }
    case 'sound':case 'settings':show(key);break
    case 'testSound':wakeAudio();await play($('[name=sound]',D).value,'番茄钟时间到了。',()=>{});break
    case 'link':u.kind='focus';u.link=id;render();$('.focus')?.scrollIntoView({behavior:'smooth',block:'nearest'});break
    case 'unlink':u.link='';render();break
    case 'toggle':await run({op:'task.toggle',id,done:!s.tools.tasks.find(x=>x.id===id).done});break
    case 'addTask':u.draft=$('.quick input')?.value||'';show(key);break
    case 'delete':await run({op:refs[id],id:data},false);close();notice('已删除。');break
    case 'take':case 'clearCarry':await run({op:key==='take'?'carry.take':'carry.clear',task:id},false);close();notice('已收起。');break
    case 'full':u.full=!u.full;render();break
    case 'touch':{
      touch()
      const text=(u.current.town?u.current.town.asleep:w.action==='sleep')?['嗯…再眯一会儿。','唔。你也还醒着呀。']:s.tools.timer?['我在这儿。','陪你。']:[u.defs.expressionProfiles[w.wear?.head??'base'].greeting,'在呢。','嘿，碰到我啦。']
      bubble(text[touchedTime++%text.length]);break
    }
    case 'hello':{
      const m=await run({op:'hello'},false)
      bubble(m.fallback)
      if(m.offer_id&&!document.hidden){
        await ack(m.offer_id,'displayed')
        const t=u.state.dialogue.delivery.find(x=>x.id===m.offer_id)
        if(townFact(t)&&u.current.town){
          t.displayed=readAt()
          const node=$('.atDesk')
          if(node)node.outerHTML=deskBookmark(u)
        }
      }
      break
    }
    case 'ack':{
      const receipt=await ack(data,'ack',id)
      if(id===u.slot&&receipt.revision===u.revision+1)u.revision=receipt.revision
      const state=id===u.slot?u.state:liveState.state
      const m=state.dialogue.delivery.find(x=>x.id===data)
      if(m)m.ack=Date.now()
      window.speechSynthesis?.cancel();alerts(state,id);break
    }
    case 'snooze':await run({op:'alarm.snooze',id:data},true,id);break
    case 'rateYes':await run({op:'feedback',id,tag:data},false);await ack(id,'answered');close();notice(data==='quiet'?'接下来两小时保持安静。':'已记下你的反馈。');break
    case 'toworld':go('world');break
    case 'room':u.worldTab='room';go('world');break
    case 'pin':case 'releaseCard':await run({op:'pin',arc:key==='pin'?id:null});close();notice(key==='pin'?'已把纪念卡留在桌上。':'以后随生活自动更换。');break
    case 'worldtab':set('worldTab');break
    case 'sampleFeed':saveFile('one-week.json',u.defs.signalSample);break
    case 'week':if(u.lab){u.feedDraft=u.defs.signalSample;show('reviewFeed')}break
    case 'postFeed':await run({op:'outside.add',feed:u.feedDraft},false);u.feedDraft=null;show('outside');break
    case 'clearFeedYes':await run({op:'outside.clear'},false);show('outside');break
    case 'moreevents':u.eventCount+=15;render();break
    case 'destination':u.regionReport=null;show(key,id);break
    case 'cancelTrip':await run({op:'visit.cancel'},false);close();notice('这次先不搬家。');break
    case 'go':case 'goAfter':{
      const trip=await run({op:'visit',wait:key==='goAfter',profile:id==='custom'?u.regionDraft:u.defs.presets[id]})
      u.regionDraft=null;go('world')
      if(trip?.waiting)notice('约定结束后再出发，你不用回来等。')
      break
    }
    case 'view':set('view');break
    case 'paint':set('paint');break
    case 'model':u.paint='original';set('model');break
    case 'modelJump':toModel(id);u.paint=w.wishes.findLast(x=>x.track+'-'+x.body===id)?.color??'original';render();break
    case 'body':u.model=model.head+'-'+id;render();break
    case 'recenter':motion({yaw:20,tilt:13,zoom:1,split:0,spin:0});$$('[data-range]').forEach(x=>x.value=x.defaultValue);break
    case 'foldRecall':await run({op:'recall.dismiss',id});close();notice('已经收回愿望簿了。');break
    case 'later':case 'declineYes':await run({op:'wish',id,decision:key==='later'?'later':'declined'});close();notice('好，先留点时间给生活。');break
    case 'unblock':await run({op:'wish.unblock',track:id});show('wishlog');break
    case 'wearYes':case 'removeWear':{
      await run({op:'wear',confirm:true,model:key==='wearYes'?u.model:null,color:u.paint})
      close();go('desk');notice(key==='wearYes'?'穿好了。还是原来的'+w.name+'。':'换回原来的壳了。');break
    }
    case 'confirmScan':await run({op:'sensor.confirm',scan:id});go('desk');notice('已确认登记过的外壳。');break
    case 'fake':{
      if(!u.lab)throw Error('只有副本支持模拟读数。')
      const f=$('form',D).elements
      const ix=u.catalog.models.findIndex(x=>x.id===(f.model?.value||u.model))
      const mock=(n,rep=0)=>Array.from({length:15},(_,i)=>[14+n*17,30+n*3,-21-n*8].map((v,j)=>(v+Math.sin(i*2.5+j)*.09+rep*.03).toFixed(3)).join(', ')).join('\n')
      if(id==='base'){f.device.value='模拟传感器';f.resolution.value='0.1';f.samples.value=mock(0)}
      else{f.samples.value=mock(ix+1);if(f.repeat)f.repeat.value=mock(ix+1,1)}
      break
    }
    case 'brief':exportBrief();break
    case 'lab':await swap(true,'lab');break
    case 'live':await swap(false);break
    case 'jump':await run({op:'lab.advance',minutes:+id},false);break
    case 'forkYes':await run({op:'lab.fork'},false,'lab');await swap(true,'lab');break
    case 'clearLabYes':await run({op:'lab.clear'});close();notice('实验副本已清空。');break
    case 'restore':await run({op:'lab.restore',id});close();notice('已回到实验快照。');break
    case 'wardrobeExample':await run({op:'lab.reset',example:'wardrobe'});go('desk');notice('已打开旧衣服样本。试穿与来信都发生在副本里。');break
    case 'example':await run({op:'lab.reset',example:true});close();notice('已打开十二天样本。');break
    case 'sendDemo':{
      const m=await run({op:'semantics',key:u.semantic},false)
      await ack(m.offer_id,'displayed')
      notice(m.fallback)
      break
    }
    case 'randomRegion':u.regionDraft=await query({op:'generate',seed:uid()});show('editWorld');break
    case 'downloadRegion':{
      const profile=readProfile(new FormData($('form',D)))
      const r=await query({op:'validate',profile})
      if(!r.ok)throw Error('该地区试跑没有产出，请调整条件。')
      saveFile('region-'+profile.art+'.json',r.p);break
    }
    case 'studyMode':u.study=id;show('study');break
    case 'studyRecord':await run({op:'lab.record',tag:id,mode:u.study});show('study');notice('已记录。');break
    case 'exportStudy':saveFile('tablemate-observation.json',{counts:s.dialogue.counts,feedback:s.dialogue.feedback.map(({tag,mode})=>({tag,mode})),observations:s.measures});break
    case 'exportWorld':saveFile('tablemate-life.json',{entries:w.events.filter(x=>x.share),days:w.diary,room:w.room});break
    case 'exportPrivate':saveFile('tablemate-local.json',{tools:s.tools,shared:w.shared});break
    default:show(key,id)
  }
}


function readProfile(form){
  const p={schema:1,locals:[],jobs:[]}
  const activities=(u.regionDraft??u.state.world.p).activities
  if(activities)p.activities=activities
  for(const k of ['name','art','rule','field','shop','home','mail','material','machine','paper','note'])p[k]=form.get(k)
  for(const k of ['open','close','need','slots','period','width','fresh','rain'])p[k]=Number(form.get(k))
  for(let i=0;i<3;i++){p.locals.push(form.get('name'+i));p.jobs.push(form.get('job'+i))}
  return p
}
function samples(txt){
  const lines=txt.trim().split(/\r?\n/).map(row=>row.trim().split(/[,\s，;]+/).map(Number))
  if(lines.some(r=>r.length!==3||!r.every(Number.isFinite)))throw Error('请检查每行三轴读数。')
  return lines
}
async function submit(el){
  const key=el.dataset.form,f=new FormData(el),p=Object.fromEntries(f),id=activePopup?.id
  let body
  switch(key){
    case 'duration':u.minutes[u.kind]=Number(p.minutes);u.link=p.link;render();close();return
    case 'quick':body={op:'task.add',text:p.text};break
    case 'task':body={op:id?'task.edit':'task.add',id,text:p.text,due:p.due?Date.parse(p.due+':00Z')-u.state.world.tz*60000:null};break
    case 'note':body={op:id?'note.edit':'note.add',id,text:p.text};break
    case 'alarm':wakeAudio();body={op:'alarm.add',clock:p.clock,daily:!!p.daily,label:p.label};break
    case 'carry':body={op:'carry.save',text:p.text,task:id};break
    case 'sound':wakeAudio();body={op:'prefs',sound:p.sound,quiet:!!p.quiet,night:!!p.night,nightFrom:+p.nightFrom,nightTo:+p.nightTo};break
    case 'settings':body={op:'prefs',expression:p.expression,name:p.name,maxStories:+p.maxStories,cooldown:+p.cooldown,motion:!!p.motion,showLife:!!p.showLife,showRecall:!!p.showRecall,mcp:!!p.mcp,allowHistory:!!p.allowHistory};break
    case 'memory':body=id?{op:'memory.edit',text:p.text,id}:{op:'input',kind:'message',text:p.text,consent:!!p.consent,track:p.track};break
    case 'weather':body={op:'input',kind:'weather',sky:p.sky,hours:+p.hours};break
    case 'calendar':await run({op:'outside.calendar',on:!!p.on},false);close();notice('月历设置已保存。');return
    case 'feed':{
      if(!p.file||p.file.size>12000)throw Error('请选择小于 12 KB 的消息 JSON 文件。')
      let feed
      try{feed=JSON.parse((await p.file.text()).replace(/^\uFEFF/,''))}catch{throw Error('文件格式有误，请检查 JSON。')}
      u.feedDraft=await query({op:'outside.preview',feed})
      show('reviewFeed');return
    }
    case 'signal':body={op:'input',kind:p.kind,track:p.track};break
    case 'wish':{
      const r=await run({op:'wish',id,decision:'agreed',color:p.color,body:p.body})
      toModel(r.track+'-'+r.body);u.paint=r.color;render();return
    }
    case 'base':case 'bind':case 'detect':{
      const a={op:'sensor.'+key,samples:samples(p.samples)}
      if(key==='base')Object.assign(a,{device:p.device,resolution:+p.resolution})
      if(key==='bind')Object.assign(a,{repeat:samples(p.repeat),model:p.model,label:p.label,confirm:!!p.confirm,color:p.model===u.model?u.paint:undefined})
      await run(a,false)
      if(key==='bind'){u.model=p.model;render();notice('已登记。')}
      show('magnet');return
    }
    case 'enroll':{
      await run({op:'sensor.enroll',scan:id,model:p.model,label:p.label,confirm:!!p.confirm,color:p.model===u.model?u.paint:undefined},false)
      u.model=p.model;go('desk');notice('已经记住这套外壳。');return
    }
    case 'saveSlot':await run({op:'lab.save',label:p.label});show('snapshots');return
    case 'resetLab':body={op:'lab.reset',profile:u.defs.presets[p.art],seed:p.seed};break
    case 'advance':body={op:'lab.advance',minutes:+p.minutes};break
    case 'traits':body={op:'lab.traits',craft:+p.craft,curious:+p.curious,energy:+p.energy,care:+p.care};break
    case 'compare':u.variant=p.variant;u.span=+p.hours
      u.comparison=await query({op:'compare',variant:p.variant,hours:+p.hours})
      $('#compareout').innerHTML=comparison(u.comparison,u.state.world.tz);return
    case 'profile':case 'upload':{
      let profile
      if(key==='upload'){
        if(!p.file||p.file.size>24000)throw Error('请选择小于 24 KB 的地区 JSON 文件。')
        try{profile=JSON.parse((await p.file.text()).replace(/^\uFEFF/,''))}catch{throw Error('文件格式有误，请检查 JSON。')}
      }else profile=readProfile(f)
      const report=await query({op:'validate',profile})
      if(!report.ok)throw Error('30 天没有完成作品，请先放宽开门时间或材料条件。')
      u.regionDraft=report.p;u.regionReport=report;show('reviewRegion','custom');return
    }
    default:throw Error('暂不支持这个操作。')
  }
  const result=await run(body,false)
  if(key==='quick'||(key==='task'&&!id)){
    draft=u.draft=''
    if($('.quick input'))$('.quick input').value=''
  }
  close()
  if(result?.text)display(result,u.slot)
  notice(result?.text||({settings:'设置已保存。',weather:'窗外的天气变了。',signal:'信件已投递。',memory:'便笺已放好。',base:'基线已保存。',resetLab:'已从第一天重新开始。',advance:'已推进实验时间。'}[key]||'已保存。'))
}
async function interaction(fn){
  if(busy)return
  busy=true
  try{await fn()}
  catch(e){err(e)}
  finally{busy=false}
}
document.addEventListener('click',e=>{
  const ctl=e.target.closest('button[data-do]')
  if(ctl){e.preventDefault();interaction(()=>click(ctl.dataset.do));return}
  if(e.target.closest('a[href^="#"]'))close()
})
document.addEventListener('submit',e=>{e.preventDefault();interaction(()=>submit(e.target))})
document.addEventListener('input',e=>{if(e.target.dataset.range)motion({[e.target.dataset.range]:+e.target.value})})
document.addEventListener('change',e=>{
  const el=e.target
  if(el.dataset.switch)interaction(()=>run({op:'alarm.toggle',id:el.dataset.switch,on:el.checked}))
  if(el.name==='model'&&el.form?.elements.label){
    const title=el.form.elements.label
    if(u.catalog.models.some(m=>m.title===title.value))title.value=u.catalog.models.find(m=>m.id===el.value)?.title??title.value
  }
  if(el.id==='semantics'){u.semantic=el.value;preview().catch(err)}
})
D.addEventListener('cancel',()=>{activePopup=null})
D.addEventListener('click',e=>{
  if(e.target!==D)return
  const b=D.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()
})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!D.open&&u.full){u.full=false;render()}})
window.addEventListener('hashchange',()=>{if(!u.state)return;u.page=getPage();u.full=false;close();render();window.scrollTo(0,0)})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkClock(true)})
async function start(){
  try{
    const [defs,catalog]=await Promise.all([api('defs'),fetch('/models/catalog.json').then(r=>r.json())])
    Object.assign(u,{defs,catalog})
    await refresh()
    setInterval(()=>{now();checkClock()},400)
    if(window.speechSynthesis)window.speechSynthesis.getVoices()
  }catch(e){
    console.error(e)
    $('#app').innerHTML='<div class="loading"><p>暂时没有打开桌面。请检查本地服务。</p><a class="soft" href="/">重新打开</a></div>'
  }
}
start()
