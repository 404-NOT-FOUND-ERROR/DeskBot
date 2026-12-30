import { HOUR, MIN, DAY, TICK, time, num, check, flag, one, day, id, find, str, cap, digest } from './common.mjs'
import { presets, validateProfile, generateProfile, titles, tracks, skyNames, ruleText, passions, availability } from './worlds.mjs'
import { dream, expressionProfiles } from './crafts.mjs'
import { initWorld, advanceWorld, signal, memory, enterRegion, traits, wishAction, options } from './life.mjs'
import { initTools, advanceTools, actTools } from './tools.mjs'
import { initDialogue, setPrefs, prepare, logDelivery, receiptStatus, feedback, semantic, quietNow, pickFact } from './context.mjs'
import { emptySensor, calibrate, register, detect, verifyMatch, streamReading, bindStream } from './magnet.mjs'
import { TownService } from './town/service.mjs'
import { wardrobeMedia } from './plates.mjs'
import { Store } from './store.mjs'
import { rememberOutfit } from './life.mjs'
import { favorite } from './growth.mjs'
import afterlight from '../profiles/afterlight.json' with {type:'json'}
import { reflections, parseFeed, adjustInputs } from './reflections.mjs'
import signalSample from '../examples/one-week.json' with {type:'json'}

export const modelIds=tracks.flatMap(t=>['cloud','stand','tide'].map(k=>t+'-'+k))
export const defs={get media(){return wardrobeMedia(modelIds)},presets:{...presets,afterlight:validateProfile(afterlight)},titles,passions,skyNames,dream,expressionProfiles,tracks,reflections,signalSample:parseFeed(signalSample)}
export const LAB_START=Date.parse('2026-04-07T01:00:00Z')
export const init=(at,opts={})=>({
  schema:1,at,tools:initTools(),dialogue:initDialogue(),sensor:emptySensor(),world:initWorld(at,opts),
  sessions:[],deviceLog:[],summaries:[],installed:[],measures:[],pinned:null
})
export function tick(s,target){
  check(s.schema===1,'存档版本暂不兼容。')
  if(target<s.at)return []
  // Recover elapsed alarms without linking private content to the fiction.
  const due=advanceTools(s.tools,target,s.world.tz)
  const newly=[]
  try{
    if(target>=s.world.at+TICK){
      const next=structuredClone(s.world)
      advanceWorld(next,target)
      s.world=next
    }
    delete s.recovery
  }catch(e){
    s.recovery='生活推进暂缓，请检查本地时间与存档。计时仍在运行。'
  }
  s.at=target
  for(const f of due){
    const m=prepare(s.world,s.dialogue,f,target,{multiple:due.length>1||!!s.recovery,focus:!!s.tools.timer,mode:s.recovery?'A':s.dialogue.prefs.expression})
    newly.push(logDelivery(s.dialogue,m))
  }
  return newly
}
function sampleLab(){
  const state=init(LAB_START,{seed:'open-sea',tz:480})
  tick(state,LAB_START+12*DAY+HOUR)
  return state
}
// This optional lab branch applies a documented scenario only to a new,
// isolated world. It never consults the device or the daily store.
function wardrobeLab(){
  const s=sampleLab()
  for(let i=0;i<365;i++){
    const w=s.world
    const ask=w.wishes.find(x=>x.status==='open')
    if(ask)install(s,ask.track+'-'+ask.body,'example')
    tick(s,s.at+DAY)
    if(s.world.growth.recalls?.length){
      s.scenario='wardrobe'
      return s
    }
  }
  check(false,'这条样本里没有等到相关的回信。')
}
const finishes=['original','clay','milk','coral','indigo']
function install(s,model,method,record=null,color=null){
  const w=s.world
  if(!model){
    w.wear=null
    cap(s.installed,{model:null,method,at:s.at},60)
    return null
  }
  one(model,modelIds)
  const [head,body]=model.split('-')
  // A wish concerns a form. Its body and finish are options, not identities.
  const waiting=w.wishes.findLast(r=>r.track===head&&['open','later','agreed'].includes(r.status))
  const wish=waiting??w.wishes.findLast(r=>r.track===head&&r.status==='worn'&&r.body===body)
  const finish=one(color??record?.color??wish?.color??'original',finishes)
  w.wear={head,body,model,at:s.at,method,record:record?.id??null,label:record?.label??titles[head],wish:wish?.id??null,color:finish}
  if(waiting){
    waiting.proposedBody??=waiting.body
    waiting.body=body
    waiting.color=finish
    waiting.status='worn'
    waiting.worn=waiting.changed=s.at
    w.keepsake=head
    w.lastWish=s.at
  }
  if(record)record.color=finish
  rememberOutfit(w,s.at,model,method)
  cap(s.installed,w.wear,60)
  return w.wear
}
export function compare(w,variant,hours=72){
  const delta=num(hours,6,24*90)*HOUR
  const a=structuredClone(w),b=structuredClone(w)
  const before={at:a.at,id:a.serial,stats:{...a.totals}}
  switch(variant){
    case 'rain':signal(b,{kind:'weather',sky:'rain',hours:24},b.at);break
    case 'clear':signal(b,{kind:'weather',sky:'clear',hours:24},b.at);break
    case 'bench':b.p.slots=b.p.slots===1?3:1;break
    case 'friend':b.traits.care=b.traits.care<65?100:10;break
    case 'signal':signal(b,{kind:'sky'},b.at);break
    case 'letter':signal(b,{kind:'letter',track:'peach'},b.at);break
    case 'same':break
    default:check(false,'未识别的对照条件')
  }
  let divergence=null
  for(let i=0;i<delta/TICK;i++){
    advanceWorld(a,a.at+TICK);advanceWorld(b,b.at+TICK)
    if(!divergence&&(a.action!==b.action||a.project?.obj!==b.project?.obj||a.inventory.length!==b.inventory.length)){
      const point=x=>({doing:x.doing,why:x.decisions.at(-1)?.choice.why,obj:x.project?.obj,materials:x.inventory.length})
      divergence={at:a.at,a:point(a),b:point(b)}
    }
  }
  const pack=x=>({totals:Object.fromEntries(Object.entries(x.totals).map(([key,n])=>[key,n-before.stats[key]])),
    last:x.events.filter(e=>e.id.slice(1)*1>before.id&&e.share&&e.highlight).slice(-4),hash:digest(x).slice(0,14),project:x.project?.obj,action:x.doing})
  return {variant,start:w.at,end:a.at,divergence,a:pack(a),b:pack(b)}
}


const isTools=/^(note|task|timer|carry|alarm)\./
export class App {
  constructor({store=new Store(),clock=()=>Date.now(),tz=-new Date().getTimezoneOffset()}={}){
    this.store=store;this.clock=clock;this.tz=tz
    this.town=new TownService(store,clock,tz)
  }
  close(){this.store.close()}
  operate(s,a,lab){
    const now=s.at,w=s.world,ctx=s.dialogue,store=this.store
    let result=null
    check(a&&typeof a.op==='string','缺少操作类型。')
    if(a.op.startsWith('lab.'))check(lab,'请在实验副本操作。',403)
    if(isTools.test(a.op)){
      const event=actTools(s.tools,a,now,w.tz)
      const m=prepare(w,ctx,event,now,{focus:!!s.tools.timer})
      logDelivery(ctx,m)
      if(a.op==='alarm.remove'||a.op==='alarm.toggle'||a.op==='task.remove'||a.op==='task.toggle'||a.op==='alarm.snooze'){
        for(const q of ctx.delivery)if(q.ref===a.id)q.ack=now
      }
      return {result:m}
    }
    switch (a.op){
      case 'prefs':setPrefs(ctx.prefs,a);if(a.quiet===false)ctx.quietUntil=0;if(a.name!==undefined)w.name=str(a.name,12);break
      case 'receipt':result=receiptStatus(ctx,a,now);break
      case 'feedback':feedback(ctx,a,now);break
      case 'rename':w.name=str(a.name,12);break
      case 'memory.edit':case 'memory.forget':memory(w,a);break
      case 'input':result=signal(w,a,now);break
      case 'outside.calendar':case 'outside.clear':case 'outside.add':result=adjustInputs(w,a,now);break
      case 'wish':result=wishAction(w,a,now);break
      case 'recall.dismiss':{
        const item=find(w.growth.recalls??[],a.id)
        check(!item.worn&&!item.dismissed,'已经收起了。',409)
        item.dismissed=now
        break
      }
      case 'pin':favorite(w,a.arc);break
      case 'wish.unblock':w.blocked=w.blocked.filter(k=>k!==one(a.track,tracks));break
      case 'visit':{
        if(a.wait===true&&w.promise){
          const profile=validateProfile(a.profile)
          w.nextTrip={profile,after:w.promise.end,asked:now}
          result={waiting:true,after:w.nextTrip.after}
        }else result=enterRegion(w,a.profile,now)
        break
      }
      case 'visit.cancel':check(w.nextTrip,'这次出行已经结束。',409);delete w.nextTrip;break
      case 'hello':{
        const direct=semantic(w,ctx,'主动问近况',now,{source:'desk',commit:true,topic:a.topic})
        if(!lab&&!a.topic&&ctx.prefs.showLife){
          const receipt=ctx.delivery.findLast(t=>t.id===direct.offer_id)
          if(receipt){
            this.town.bridge(ctx,'主动问近况',now,receipt)
            if(direct.fact!==receipt.fact||direct.fallback!==receipt.text){
              direct.fact=receipt.fact;direct.fallback=receipt.text;direct.prior=null
            }
          }
        }
        result=direct;break
      }
      case 'semantics':
        check(lab,'模拟语义只在实验副本开放。')
        result=semantic(w,ctx,a.key,now,{commit:true,source:'demo',focus:!!s.tools.timer})
        break
      case 'mcp':
        check(!lab,'实验副本不会连接设备。')
        check(ctx.prefs.mcp,'本地小智上下文接口已关闭。请先在同桌设置中允许。',403)
        result=semantic(w,ctx,a.key,now,{commit:true,source:'mcp',focus:!!s.tools.timer})
        this.town.bridge(ctx,a.key,now,result,true)
        break
      case 'lab.advance':{
        const delta=num(a.minutes,1,366*1440)
        result=tick(s,now+delta*MIN)
        break
      }
      case 'lab.save':result=store.checkpoint(s,str(a.label??'手动快照',32));break
      case 'lab.restore':{
        const restored=store.getCheckpoint(str(a.id,64))
        store.checkpoint(s,'恢复前 · 自动备份')
        return {replace:restored}
      }
      case 'lab.reset':{
        const fresh=a.example==='wardrobe'?wardrobeLab():a.example===true?sampleLab():init(LAB_START,{tz:480,profile:a.profile??presets.harbor,seed:a.seed??'tide-17',name:a.name??'小满',traits:a.traits??{}})
        store.checkpoint(s,'重开前 · 自动备份')
        return {replace:fresh}
      }
      case 'lab.fork':{
        const row=store.read.get('live')
        check(row,'请先打开日常桌面。')
        const current=JSON.parse(row.body),fork=init(current.at,{tz:current.world.tz})
        fork.world=current.world
        if(fork.world.outside)fork.world.outside.pending=[]
        for(const {id} of [...fork.world.shared])memory(fork.world,{id,op:'memory.forget'})
        fork.world.inbox=fork.world.inbox.filter(x=>!x.private)
        fork.world.signals=fork.world.signals.filter(x=>!x.private)
        fork.world.wear=fork.world.wear?{...fork.world.wear,method:'copy',label:titles[fork.world.wear.head],record:null}:null
        tick(fork,this.clock())
        store.checkpoint(s,'复制前 · 自动备份')
        return {replace:fork}
      }
      case 'lab.clear':store.clearCheckpoints();return {replace:init(LAB_START,{tz:480})}
      case 'lab.traits':traits(w,a);break
      case 'sensor.base':calibrate(s.sensor,a,now);break
      case 'sensor.detect':result=detect(s.sensor,a.samples,now);break
      case 'sensor.frame':result=streamReading(s.sensor,a,now);break
      case 'sensor.enroll':{
        check(a.confirm===true,'需确认安装后再登记。')
        const entry=bindStream(s.sensor,{...a,model:one(a.model,modelIds)},now)
        result=install(s,entry.model,'register',entry,a.color)
        break
      }
      case 'sensor.bind':{
        check(a.confirm===true,'需确认安装后再登记。')
        const entry=register(s.sensor,{...a,model:one(a.model,modelIds)},now)
        result=install(s,entry.model,'register',entry,a.color)
        break
      }
      case 'sensor.confirm':{
        const entry=verifyMatch(s.sensor,a,now)
        result=install(s,entry.model,'sensor',entry)
        break
      }
      case 'sensor.remove':{
        const x=find(s.sensor.profiles,a.id)
        if(w.wear?.record===x.id)install(s,null,'forget')
        s.installed=s.installed.filter(v=>v.record!==x.id)
        s.sensor.profiles.splice(s.sensor.profiles.indexOf(x),1)
        delete s.sensor.capture
        s.sensor.last=null;break
      }
      case 'wear':{
        check(a.model===null||a.confirm===true,'请先确认穿上。')
        result=install(s,a.model,lab?'trial':'manual',null,a.color)
        break
      }
      case 'lab.record':{
        const tag=one(a.tag,['start','leave','return','continue','abandon','error'])
        cap(s.measures,{at:now,stamp:this.clock(),mode:a.mode==='carry'?'carry':'plain',tag},180)
        break
      }
      default:check(false,'未知操作。')
    }
    return {result}
  }


  run(slot='live',req=null,{small=false}={}){
    const lab=one(slot,['lab','live'])==='lab'
    const t=this.clock()
    const transaction=this.store.change(slot,
      ()=>lab?sampleLab():init(t,{tz:this.tz}),
      s=>{
        if(lab)return []
        const due=tick(s,t)
        for(const m of due){
          const key={'focus.elapsed':'番茄钟时间到','alarm.elapsed':'闹钟时间到','break.elapsed':'休息时间到'}[m.type]
          if(key)this.town.bridge(s.dialogue,key,t,m,false,s.tools.rounds.findLast(x=>x.end===m.at)?.minutes)
        }
        return due
      },
      (s,a)=>this.operate(s,a,lab),req)
    const {state:s,result,revision,duplicate,original}=transaction
    if(small)return {revision,result,duplicate}
    const w=s.world
    return {slot,state:s,result,revision,duplicate,original,checkpoints:lab?this.store.list():[],
      current:{town:!lab&&s.dialogue.prefs.showLife?this.town.atDesk():null,...(s.recovery?{}:options(w)),rule:s.recovery?'':ruleText(w.p),quiet:quietNow(s.dialogue,s.at,w.tz),
      day:day(s.at,w.tz),time:time(s.at,w.tz),localClock:t,tz:w.tz}}
  }
  do(slot,body,expected,rid=id(),opts){return this.run(slot,{body,rid,expected},opts)}
  query(slot,q){
    const {state:s}=this.run(slot)
    switch(q.op){
      case 'preview':
        return ['A','B','C'].map(mode=>({mode,...semantic(s.world,s.dialogue,q.key,s.at,{mode,focus:!!s.tools.timer})}))
      case 'compare':return compare(s.world,q.variant,q.hours)
      case 'generate':return generateProfile(str(q.seed,64),q.art)
      case 'outside.preview':return parseFeed(q.feed)
      case 'validate':{
        const p=validateProfile(q.profile)
        const base=initWorld(LAB_START,{profile:p,seed:'runway-v1'})
        advanceWorld(base,base.at+30*DAY)
        return {p,rule:ruleText(p),totals:base.totals,ok:base.totals.completed>0}
      }
      default:check(false,'未知查询。')
    }
  }
}
