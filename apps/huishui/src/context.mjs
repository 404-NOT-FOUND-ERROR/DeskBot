import { day, hour, MIN, HOUR, DAY, check, cap, id, one, flag, str, num, find, choose, noise } from './common.mjs'
import { dream, expressionProfiles } from './crafts.mjs'

export const defaults=()=>({
  expression:'C',quiet:false,sound:'silent',night:true,nightFrom:22,nightTo:7,
  maxStories:2,cooldown:120,mcp:false,allowHistory:false,motion:true,showLife:true,showRecall:true
})
export function setPrefs(p,a){
  if(a.expression!==undefined)p.expression=one(a.expression,['A','B','C'])
  if(a.sound!==undefined)p.sound=one(a.sound,['silent','tone','speech'])
  for(const key of ['quiet','night','mcp','allowHistory','motion','showLife','showRecall'])if(a[key]!==undefined)p[key]=flag(a[key])
  if(!p.mcp)p.allowHistory=false
  for(const [k,lo,hi] of [['nightFrom',0,23],['nightTo',0,23],['maxStories',0,5],['cooldown',30,720]])if(a[k]!==undefined)p[k]=num(a[k],lo,hi)
  if(p.night)check(p.nightFrom!==p.nightTo,'安静时间的开始和结束应不同。')
}
export const initDialogue=()=>({recent:[],delivery:[],feedback:[],quietUntil:0,prefs:defaults(),counts:{received:0,offered:0,displayed:0,spoken:0,answered:0,expired:0}})
export function quietNow(ctx,at,tz){
  const {quiet,night,nightFrom:start,nightTo:end}=ctx.prefs
  const t=hour(at,tz)
  return quiet||at<ctx.quietUntil||night&&(start<end?t>=start&&t<end:t>=start||t<end)
}
const importance={deliver:8,pass:9,fail:8,help:7,kept:5,idea:4,gift:6,home:7,read:5,see:2,travel:6,miss:5,reply:9,repair:6,habit:7,pursuit:6,visitEnd:8,setAside:5}
export function pickFact(w,ctx,at,{direct=false,topic=null}={}){
  const history=ctx.recent.filter(m=>m.at>at-28*DAY)
  if(!direct){
    const p=ctx.prefs
    if(history.filter(m=>day(at,w.tz)===day(m.at,w.tz)).length>=p.maxStories)return null
    if(history.some(m=>m.at>at-p.cooldown*MIN))return null
  }
  const prior=ctx.delivery.findLast(x=>(x.displayed||x.spoken)&&x.fact)
  const rank=x=>(importance[x.type]||0)-(at-x.at)/HOUR*.32+(prior?.fact?.arc&&x.arc===prior.fact.arc?3:0)
  const facts=w.events.filter(x=>x.share&&importance[x.type]&&x.at<=at&&(!topic||x.arc===topic))
  if(direct)return facts.at(-1)??null
  return facts.filter(x=>at-x.at<=14*HOUR&&x.line.length<=36&&!history.some(m=>m.fact===x.id||m.text===x.line)
      &&!facts.some(y=>y.at>x.at&&x.arc&&y.arc===x.arc&&['pass','fail','deliver'].includes(y.type)&&['idea','fail','pass'].includes(x.type)))
    .sort((a,b)=>rank(b)-rank(a)||b.at-a.at)[0]??null
}
const touches={
  'focus.elapsed':['这一段，先到这里。','我在窗边呢。','要不要歇一小会儿，听你的。','钟我给你看着，接下来听你的。','那我往旁边挪一点。','换我去忙一小会儿。','要开始下一段时，叫我就好。','先把这一页夹住吧。','慢慢来，我还在。','我替你守着这张桌子。'],
  'break.elapsed':['我还在这里。','慢慢来。'],
  'note.add':['替你留着。'],'carry.save':['我帮你夹好这一页。'],'timer.start':['我也去忙啦。','我在旁边。']
}
function focusSlot(w,ctx,at){
  const log=ctx.delivery.filter(m=>m.type==='focus.elapsed'&&!m.late&&!m.quiet)
  if(!log.length)return true
  const remarks=log.filter(m=>m.text!==m.required)
  if(remarks.some(m=>at-m.created<Math.max(120,ctx.prefs.cooldown)*MIN))return false
  if(remarks.filter(m=>day(at,w.tz)===day(m.created,w.tz)).length>=2)return false
  return noise(w.seed,'short-reply',Math.floor(at/HOUR))<.26
}
function shortLine(w,ctx,type,at){
  const bank=type==='focus.elapsed'&&w.wear?[expressionProfiles[w.wear.head].catchphrase,...touches[type]]:touches[type]
  if(!bank||type!=='focus.elapsed'&&ctx.counts.received%3!==0)return ''
  const history=ctx.delivery.slice(-36).filter(x=>x.type===type)
  const unused=bank.filter(s=>!history.some(x=>x.text.endsWith(s)))
  return choose(unused.length?unused:bank,w.seed,at,type)
}
export function prepare(w,ctx,e,at,{source='desk',multiple=false,mode=ctx.prefs.expression,focus=false,direct=false,topic=null}={}){
  const late=at-e.at>(e.type==='alarm.elapsed'?90000:45000)
  const quiet=quietNow(ctx,at,w.tz)
  const timed=/\.elapsed$|\.due$/.test(e.type)
  const maySpeak=!late&&!quiet&&timed
  const canAdd=!late&&!quiet&&!multiple&&!focus&&mode!=='A'&&(e.type!=='focus.elapsed'||focusSlot(w,ctx,at))
  const fact=direct?pickFact(w,ctx,at,{direct,topic}):canAdd&&mode==='C'&&e.type==='focus.elapsed'?pickFact(w,ctx,at):null
  const tail=!fact&&canAdd?shortLine(w,ctx,e.type,at):''
  const bit=fact?{id:fact.id,line:fact.line,at:fact.at,arc:fact.arc,type:fact.type}:null
  const message={id:id(),at:e.at,created:at,source,type:e.type,ref:e.ref,task:e.task,mode,required:e.required,timed,quiet,
    text:e.required+(bit?.line??tail),fact:bit,late,mayExtend:canAdd||direct,expires:e.at+(e.type==='alarm.elapsed'?90000:45000),
    channel:maySpeak?ctx.prefs.sound:'silent',displayed:null,spoken:null,answered:null,ack:null}
  return message
}
export function logDelivery(ctx,m){
  ctx.counts.received++
  if(m.late)ctx.counts.expired++
  if(m.fact){ctx.counts.offered++;cap(ctx.recent,{at:m.created,fact:m.fact.id,text:m.fact.line},160)}
  cap(ctx.delivery,m,80)
  return m
}


export function receiptStatus(ctx,a,now){
  const m=find(ctx.delivery,a.id),status=one(a.status,['claimed','displayed','spoken','answered','ack','failed'])
  if(status==='claimed'){
    if(m.claimed||m.ack||m.late||now>m.expires||!m.timed||m.channel==='silent')return {granted:false}
    m.claimed=now;return {granted:true}
  }
  if(!m[status]){
    m[status]=now
    if(status in ctx.counts)ctx.counts[status]++
  }
  return {granted:true}
}
export function feedback(ctx,a,now){
  const tag=one(a.tag,['nice','interrupt','repeat','wrong','quiet','neutral','clear'])
  const item=a.id?find(ctx.delivery,a.id):null
  cap(ctx.feedback,{at:now,tag,mode:item?.mode??ctx.prefs.expression,id:item?.id??null,fact:item?.fact?.id??null},300)
  if(tag==='quiet')ctx.quietUntil=now+HOUR*2
}
export const events={
  '番茄钟时间到':{type:'focus.elapsed',required:'番茄钟时间到了。'},
  '闹钟时间到':{type:'alarm.elapsed',required:'闹钟响了。'},
  '休息时间到':{type:'break.elapsed',required:'休息时间到了。'},
  '主动问近况':{type:'ask',required:''}
}
export function semantic(w,ctx,key,now,opts={}){
  const e=events[one(key,Object.keys(events))]
  const direct=e.type==='ask'
  const source=opts.source??'demo',remote=source==='mcp'
  const allowed=!remote||ctx.prefs.mcp
  const body=prepare(w,ctx,{...e,at:now},now,{source,direct,mode:opts.mode,focus:!!opts.focus,topic:opts.topic})
  if(!allowed||remote&&(!ctx.prefs.allowHistory||body.quiet&&!direct)){
    body.fact=null;body.text=e.required
  }
  const priv=!allowed||!body.mayExtend||!direct&&key!=='番茄钟时间到'
  const cues=expressionProfiles[w.wear?.head??'base']
  const recent=ctx.delivery.findLast(x=>x.fact&&(x.displayed||x.spoken)&&!x.failed)
  const result={
    semantic:key,required:e.required,device_duration_min:null,can_add:!priv,
    companion:priv?null:{name:w.name,mood:w.mood,phrase:cues.catchphrase,habit:(!remote||ctx.prefs.allowHistory?w.growth?.habits?.at(-1)?.label:null)??'有点较真，把小返工叫微调。',cadence:w.wear?dream[w.wear.head][3]:'说短句，留一点停顿'},
    fact:body.fact,prior:body.fact&&recent?.fact?.arc&&recent.fact.arc===body.fact.arc?recent.fact.line:null,
    fallback:body.text||(direct?'暂时没什么新鲜事。':''),
    limits:['先完整保留工具结果','没有时长或事项就不补全','最多顺带一句，不催问','不把计时到点说成工作完成','不声称用户已经听见'],
    quiet:body.quiet
  }
  if(opts.commit&&allowed){
    body.text=result.fallback
    logDelivery(ctx,body);result.offer_id=body.id
  }
  return result
}
// An untrusted suggestion may select a known fact. It cannot rewrite the protected receipt.
export function compose(result,suggestion=''){
  const text=typeof suggestion==='string'?suggestion.trim():''
  if(result.can_add&&text&&text===result.fact?.line&&text.length<=36)return result.required+text
  return result.required||(result.can_add?result.fallback:'')
}
