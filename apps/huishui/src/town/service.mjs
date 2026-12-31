import {Worker} from 'node:worker_threads'
import {letterPlan} from './other-letter.mjs'
import {bankKeys} from '../../web/port/survey.js'
import {establish,watershed,vulnerable,replenishYard} from './foreshore.mjs'
import {postInSky,messengers} from '../../web/port/nightmail.js'
import {ateliers} from '../../web/port/shopbook.js'
import {role} from '../../web/port/guild.js'
import {customs,cornerPages} from '../../web/port/traditions.js'
import {plants,allPlants} from '../../web/port/paperplants.js'
import {episodes} from '../../web/port/almanac.js'
import {partners} from '../../web/port/conversations.js'
import {initCircle} from './kinship.mjs'
import {linkStreet,streetStep,takeStamp,initCrossroads} from './crossroads.mjs'
import {possible,think} from './think.mjs'
import {changePrint} from './identity.mjs'
import {shoal} from './tidelights.mjs'
import {initTide,tideAction,portCatalog,postcard,awareness,candidates,propose} from './tide.mjs'
import {id,digest,check,str,one,flag,num,TICK,DAY,cap,time,clamp} from '../common.mjs'
import {catalog,cast,places,districts,vocations,skyNames,looks} from './catalog.mjs'
import {Journal, facilities, name, frame, feel, mood, rank, round, today, period, station} from './world.mjs'
import {begin,advance,audit} from './engine.mjs'
import {circle} from './paper.mjs'
import {workshop,draftRegion,compareRegions,installRegion} from './district.mjs'
import {deskChoices,deskScene} from './desk.mjs'
import {favorite,pages,recall} from './keepsakes.mjs'
import {currentView} from './notebook.mjs'
import {recordIdea} from './intent.mjs'
import {nameSign} from './market.mjs'
import {Archive,retention} from './archive.mjs'
import {opportunities,proposeDetail,design,createWish,wishAnswer,wear,style,styleOptions,activeWish} from './identity.mjs'
import {channels,labels,post,removePost,applyWeather} from './signals.mjs'
import {rehearse} from './station.mjs'
import {tideBox,offer,ranked,testLetter,personalNote,setBudget,dropSources,weatherStory} from './current.mjs'
import {Dispatch,refraction,outlets} from './tidings.mjs'
import {objects} from '../../web/port/omens.js'
import {almanac} from './ephemeris.mjs'
import {WeatherLink} from './weather.mjs'
import {scheduleSky} from './world.mjs'
import {possibilities,pageFutures} from './possibilities.mjs'
import {readMonth,rehearseMonth} from './month.mjs'
import {afterword} from './afterword.mjs'
import {conversation,answer,config,brief,adapt,readNow,learnedAnswer} from './voice.mjs'
import {giftScope,giftMemory,groundedGift} from '../../web/port/gift-memory.js'
import {unfold,answerPage} from './pencil.mjs'
import {pencilReply,lastWord} from '../../web/port/pencil.js'

export const startTime=Date.parse('2026-04-07T06:00:00+08:00')
export const sampleSteps=501
export const library={portCatalog,workshop,deskChoices,...catalog,styleOptions,channels,labels}
const mode=s=>one(s,['live','lab'])
function validName(x){
  const n=str(x,12)
  check(!cast.slice(1).some(c=>c.name===n)&&!/[<>\/\\\r\n]/u.test(n),'换个没被街坊用过的称呼吧。')
  return n
}
function settings(a){
  return {name:validName(a.name||'小满'),carry:one(a.carry??'auto',['auto',...catalog.fields]),region:one(a.region??'harbor',districts.map(d=>d.id)),seed:str(a.seed||'白帆与麦香',36)}
}
// The first in-memory view and all restored views use the same public JSON shape.
// The port renderer can also draw a disposable engine run with no archive.
export const sceneFacts=w=>({
  ...w,shoal:shoal(w),opportunities:opportunities(w),stations:facilities(w),pending:activeWish(w)?.id,
  people:w.people.map(p=>({...p,study:currentView(p,w.day),mood:mood(p),needs:feel(p)})),
  ties:Object.values(w.ties).map(t=>({...t,rank:rank(t.value)})),
  diary:undefined,dailies:undefined,appointments:undefined,requests:undefined
})
const sketch=(w,run,r)=>JSON.parse(JSON.stringify({
  ...sceneFacts(w),
  inputs:w.inputs.map(({textKey,...n})=>({...n,text:textKey?r.texts.get(textKey)?.body||'':''})),
  recent:r.search(run,{limit:10,min:3}).events,
  lastHero:r.search(run,{person:0,limit:6,min:3}).events
}))
export class TownService {
  #views=new Map()
  #sleepUntil=null
  #temporary=null
  #generation=0
  #auto=false
  #lastDay=''
  #lastResult=''
  constructor(store,clock=()=>Date.now(),tz=-new Date().getTimezoneOffset(),options={}){
    this.store=store;this.archive=new Archive(store.db);this.clock=clock;this.tz=tz
    this.opts=options;this.remoteBusy=false;this.lastRemote=0
    this.weather=new WeatherLink({clock,read:options.weatherFetch,key:options.weatherKey,apply:(kind,sample)=>this.updateSky(kind,sample)})
    this.dispatch=new Dispatch({read:options.tidingsFetch,now:clock,apply:offers=>this.inbox(offers)})
    this.restoredInputs=false
  }
  // Connections are opt-in. Only public channel IDs and the Shanghai preset
  // can survive a restart. Never save a custom search or coordinates.
  resumeInputs(w){
    if(this.restoredInputs)return
    this.restoredInputs=true
    const pref=w.tidings?.link
    if(!pref)return
    this.dispatch.use(pref.keys.filter(k=>Object.hasOwn(outlets,k)))
    if(pref.shanghai)this.weather.startShanghai()
  }
  inbox(choices){
    this.store.tx(()=>{
      const state=this.sync('live',false)
      if(!state)return
      const {w,run,revision}=state
      if(this.clock()-w.at>=TICK)return
      let changed=false
      for(const m of choices)if(this.dispatch.keys.includes(m.src)&&offer(w,m))changed=true
      if(changed)this.archive.set.run('live',run,revision+1,JSON.stringify(w))
    })
  }
  connect(x){
    check(x.op==='receive'||x.op==='off','没有这个连接方式。')
    const keys=x.op==='off'?[]:x.keys,shanghai=x.op!=='off'&&x.shanghai===true
    check(Array.isArray(keys)&&keys.length<=Object.keys(outlets).length&&keys.every(k=>typeof k==='string'&&Object.hasOwn(outlets,k)),'请勾选内置的公共来源。')
    check(x.op==='off'||x.consent===true,'请先确认读取这些公共来源。',403)
    const ds=this.dispatch
    this.store.tx(()=>{
      const {w,run,revision}=this.sync('live')
      if(x.run)check(x.run===run,'请刷新连接面板。',409)
      const s=tideBox(w)
      dropSources(w,keys)
      if(x.remember===true&&x.op!=='off'&&(keys.length||shanghai))s.link={keys:[...new Set(keys)],shanghai}
      else delete s.link
      this.archive.set.run('live',run,revision+1,JSON.stringify(w))
    })
    ds.use(keys)
    if(shanghai){
      if(this.weather.status().label!=='上海 · 中国')this.weather.startShanghai()
      void this.weather.poll().catch(()=>{})
    }else if(x.op==='off'||this.weather.status().label==='上海 · 中国')void this.weather.command({op:'off'}).catch(()=>{})
    void ds.poll().catch(()=>{})
    return {news:ds.status(),weather:this.weather.status()}
  }
  async city(x){
    const reply=await this.weather.command(x)
    if(x.op==='on'||x.op==='off'){
      this.store.tx(()=>{
        const {w,run,revision}=this.sync('live')
        if(w.tidings?.link?.shanghai){
          w.tidings.link.shanghai=false
          this.archive.set.run('live',run,revision+1,JSON.stringify(w))
        }
      })
    }
    return reply
  }
  updateSky(kind,sample){
    return this.store.tx(()=>{
      const state=this.sync('live',false)
      if(!state)return
      const {w,revision,run}=state
      if(this.clock()-w.at>=TICK||!kind&&w.skySource!=='窗外同步')return
      const next=kind||scheduleSky(w),source=kind?'窗外同步':'小镇'
      if(sample&&kind){
        weatherStory(w,sample)
        w.linkedSky={kind,until:sample.at+3*3600000,
          ...(Number.isFinite(sample.direction)&&Number.isFinite(sample.speed)?{direction:sample.direction,speed:sample.speed,measured:sample.at}:{})}
      }else{
        delete w.linkedSky
        if(w.tidings)w.tidings.shelf=w.tidings.shelf.filter(q=>q.src!=='window')
      }
      if(next===w.sky&&source===w.skySource){
        this.archive.set.run('live',run,revision,JSON.stringify(w))
        return
      }
      const j=new Journal(w,this.archive.sink(run))
      const impact=applyWeather(w,next,source)
      const e=j.emit('weather',[],'post','天气牌 · '+skyNames[next],
        kind?'北北把窗外的天气画在了木牌上。':'又到了让小镇自己决定天色的时候。',
        kind?'窗外的天色传到了邮局。':'本机天气同步已停止或暂时不可用。',impact,{weight:3,prev:[w.weatherId]})
      w.weatherId=e.id;j.capture()
      this.archive.set.run('live',run,revision+1,JSON.stringify(w))
    })
  }
  cloud(){
    const c=config(this.#temporary||this.opts)
    return {...c,auto:this.#auto,automaticDay:this.#lastDay,report:this.#lastResult,source:this.#temporary?'session':c.ready?'environment':'none'}
  }
  // This method never goes through the mutation/receipt journal. No provider call is made here.
  configure(a){
    if(a.op==='auto'){
      const yes=flag(a.enabled)
      check(!yes||this.cloud().ready&&a.consent===true,'请先设好密钥并确认每日额度。',403)
      this.#auto=yes;this.#generation++;return this.cloud()
    }
    if(a.op==='clear'){this.#temporary=null;this.#auto=false;this.#generation++;this.#lastResult='';return this.cloud()}
    check(a.op==='set'&&typeof a.key==='string'&&/^[a-zA-Z0-9._-]{12,256}$/.test(a.key.trim()),'请检查密钥，不能包含空格或说明文字。')
    const model=one(a.model??'deepseek-flash',['deepseek-flash','deepseek-v4-pro'])
    this.#generation++;this.#auto=false;this.#lastResult=''
    this.#temporary={...this.opts,key:a.key.trim(),model}
    return this.cloud()
  }
  newBook(slot,a){
    const run=id(),lab=slot==='lab'
    const monthly=lab&&a?.sample==='month'
    const demo=lab&&(!a||a.sample===true||monthly)
    const j=begin({edition:demo?3:4,pencil:!demo,circle:!demo,frontier:!demo,at:lab?startTime:this.clock(),tz:lab?480:this.tz,...settings(demo?{}:lab?a||{}:{seed:'初遇-'+id().slice(0,12)})},this.archive.sink(run,lab))
    if(demo)j.w.street.linked=false
    if(monthly)rehearseMonth(j)
    else if(demo)advance(j,sampleSteps)
    else if(lab&&a?.sample==='life')advance(j,207)
    return {run,w:j.w}
  }
  restoreNetwork(w,slot,run){
    if(w.circle)return
    // Use only recorded interactions. eids and the historical aggregate are
    // left untouched. If the archive was trimmed, never guess who missed.
    const logs=this.store.db.prepare('SELECT payload FROM town_events WHERE run=? AND tick>=? AND eid<=? ORDER BY eid')
       .all(run,Math.max(0,w.tick-48*45),w.eid)
    initCircle(w,slot==='live'||!!w.street?.linked,logs.map(row=>JSON.parse(row.payload)))
  }
  sync(slot,required=true,opening){
    const r=this.archive,row=r.get.get(slot)
    if(!row&&!required)return null
    let changed=false
    const {run,w}=row?{run:row.run,w:JSON.parse(row.body)}:this.newBook(slot,slot==='lab'&&opening==='life'?{sample:'life'}:undefined)
    check(w.v===2,'小镇存档的版本不一致。',409)
    if(!w.tide?.pond){initTide(w);changed=true}
    if(w.identity.round?.works?.length&&unfold(w))changed=true
    if(!w.circle){this.restoreNetwork(w,slot,run);changed=true}
    if(!w.street){
      initCrossroads(w,slot==='live')
      // At an eligible old rehearsal time a new market can be planned now.
      // Never fabricate completed fairs, credits or attendance in its past.
      if(slot==='lab')streetStep({w})
      changed=true
    }
    if(slot==='live'){
      this.resumeInputs(w)
      if(!w.tidings){tideBox(w);changed=true}
      // Continue from this moment. Do not invent any encounters for the past.
      if(w.edition!==4){w.edition=4;changed=true}
      if(w.tidings&&!w.estates){establish(w);changed=true}
      const diff=Math.floor((this.clock()-w.at)/TICK)
      if(diff>0){
        // Simulate in bounded chunks. Index old memories before trimming their continuous replay.
        const count=Math.min(diff,48*14)
        const j=new Journal(w,r.sink(run))
        advance(j,count);changed=true
        if(w.tick%24<count)r.clean(run,w)
      }
    }
    const revision=row?.revision??0
    if(!row||changed)r.set.run(slot,run,revision,JSON.stringify(w))
    return {w,run,revision}
  }
  // Only hold a short, opaque HTTP validator. In particular don't keep a
  // second copy of a state with private letters or a cloud configuration.
  #signals(slot){
    return JSON.stringify([this.cloud(),...(slot==='live'?[this.weather.status(),this.dispatch.status()]:[])])
  }
  readState(slot,opening,known){
    mode(slot)
    const version=this.archive.changes.get(),prev=this.#views.get(slot)
    const same=prev&&this.clock()<prev.until&&version.own===prev.own&&version.other===prev.other&&
      this.#signals(slot)===prev.signals
    if(same&&known===prev.tag)return {tag:prev.tag}
    const data=this.run(slot,undefined,opening)
    const end=this.archive.changes.get()
    // Don't stamp a sensitive view across another connection's commit.
    if(end.other!==version.other||data.behind)return {data}
    const tag=same&&end.own===version.own?prev.tag:'W/"'+id()+'"'
    this.#views.set(slot,{...end,tag,signals:this.#signals(slot),until:slot==='live'?data.town.at+TICK:Infinity})
    return {tag,data}
  }
  beat(){
    const rest=this.#sleepUntil,version=this.archive.changes.get()
    const idle=rest&&rest.own===version.own&&rest.other===version.other&&this.clock()<rest.until
    let live
    if(idle&&rest.empty)return
    if(!idle){
      live=this.store.tx(()=>{
        const snapshot=this.sync('live',false)
        const stamp=this.archive.changes.get()
        this.#sleepUntil=snapshot?{...stamp,until:snapshot.w.at+TICK,date:snapshot.w.date}:
          {...stamp,empty:true,until:Infinity}
        return snapshot
      })
      if(!live)return
    }else if(!rest.wait&&this.#auto&&!this.remoteBusy&&this.#lastDay!==rest.date&&this.clock()-this.lastRemote>=1200){
      live=this.store.tx(()=>this.sync('live',false))
    }
    // External sources have independent deadlines even when the town is idle.
    void this.weather.poll().catch(()=>{})
    void this.dispatch.poll().catch(()=>{})
    if(!this.#auto||this.remoteBusy||!live||this.#lastDay===live.w.date||this.clock()-this.lastRemote<1200)return
    const {w,run,revision}=live
    if(w.tick<10||period(w)<7||period(w)>21||this.clock()-w.at>=TICK||w.people[0].action==='sleep'||!candidates(w,true).length){
      // These are world conditions. Reconsider on the next tick or write.
      // A transient model cooldown above must never put the world to sleep.
      this.#sleepUntil.wait=true
      return
    }
    this.#lastDay=w.date
    void this.reflect('live',{run,expected:revision,consent:true},true).catch(()=>{if(this.#auto)this.#lastResult='本次保留原计划'})
  }
  saveNote(j,a,source){
    const n=post(j,a,source)
    if(n.text){
      n.textKey=id()
      this.store.db.prepare('INSERT INTO town_letters VALUES(?,?)').run(n.textKey,n.text)
    }
    delete n.text
    return {id:n.id,reply:n.reply,when:n.when}
  }
  mutate(slot,book,a){
    const lab=slot==='lab',r=this.archive,w=book.w,run=book.run
    const j=new Journal(w,r.sink(run,lab))
    let result=null,drop=false
    check(a&&typeof a.op==='string','缺少小镇动作。')
    if(['advance','restart','mark','restore','unmark','district','policy'].includes(a.op))check(lab,'只有演练镇能改时间和恢复存档。',403)
    switch(a.op){
      case 'pencilLater':{
        check(lab,'日常镇只跟着本机时钟走。',403)
        const page=()=>w.pencil?.pages?.find(t=>t.id===a.id)
        check(page(),'这一页已经不在这里了。',409)
        const before=lastWord(page()).id
        const backup=r.save(run,w,'等这页有下文前 · 第 '+w.day+' 天','auto')
        let ticks=0
        // No scripted rendezvous. Stop only on news available to the hero.
        while(ticks<7*48&&page()&&lastWord(page()).id===before){advance(j,1);ticks++}
        r.clean(run,w)
        return {result:{ticks,backup,changed:!!page()&&lastWord(page()).id!==before,retained:!!page()}}
      }
      case 'advance':{
        const ticks=num(a.ticks,1,48*14)
        advance(j,ticks)
        if(ticks>12||w.tick%48<ticks)r.clean(run,w)
        return {result:{ticks}}
      }
      case 'listenWindow':{
        check(lab,'日常镇会自己往前走，不能快进。',403)
        const until=one(a.until,['today','meeting','habit'])
        const backup=r.save(run,w,'翻开窗边手记前 · 第 '+w.day+' 天','auto')
        w.edition=4
        unfold(w)
        tideBox(w);establish(w)
        if(!w.circle.on){w.circle.on=true;w.circle.linked=w.tick}
        const since=w.eid
        const see=()=>w.hands?.pages.findLast(m=>(until==='meeting'?m.id:m.habit?.id)>since)
        let ticks=0
        // Never force a source, contact or result. A quiet week is possible.
        while(until!=='today'&&!see()&&ticks<48*7){advance(j,1);ticks++}
        if(ticks)r.clean(run,w)
        result={backup,ticks,note:see()?.id??null}
        break
      }
      case 'intakePolicy':{
        const s=tideBox(w)
        if(a.limit!==undefined)setBudget(w,a.limit)
        if(a.owner!==undefined){check(typeof a.owner==='boolean');s.owner=a.owner}
        result={owner:s.owner,limit:s.limit};break
      }
      case 'entrust':{
        check(a.consent===true||w.tidings?.owner,'先选中允许留下灵感。',403)
        const q=a.k?{k:one(a.k,Object.keys(objects)),src:'voice',cat:'owner',key:'note'+w.tick,label:'桌边谈起的事'}:refraction(a.text,'voice',w.at),d=personalNote(j,q,a.who??0)
        result={id:d?.id??0,k:d?.k};break
      }
      case 'shorePolicy':{
        check(typeof a.enabled==='boolean','请选择是否保留风浪。')
        tideBox(w)
        const s=establish(w)
        s.events=a.enabled;result={enabled:s.events};break
      }
      case 'followYard':case 'shoreTrial':{
        check(lab,'日常镇跟着自己的日历走，试演只在演练镇里。',403)
        const trial=a.op==='shoreTrial'
        const target=trial?one(a.target,['magnet','snow','squall','rain','heat','river']):
          one(a.target,['frog','move','furnish','openRoom','openLot','hospitality','crossing','mended','next','family','commons','moored'])
        const loc=a.lot===undefined?null:one(a.lot,bankKeys)
        const who=a.who===undefined?null:num(a.who,0,cast.length-1)
        const backup=r.save(run,w,(trial?'岸边试演前':'筑屋前')+' · 第 '+w.day+' 天','auto')
        tideBox(w)
        const s=establish(w)
        if(!w.circle.on){w.circle.on=true;w.circle.linked=w.tick}
        if(trial){
          replenishYard(j)
          check(target==='river'||vulnerable(w,loc).length>0,'等新岸上有开门的小屋，再试这个变化。')
          check(target!=='river'||!loc||!s.lands[loc],'这片岸已经出水了。')
          check(target!=='river'||!loc||s.passage?.from!==loc&&s.passage?.to!==loc,'这片岸还在潮背龟的航程里。等它上岸再试。')
          // A lab can ask what would happen if a specific event struck.
          // Still one object from the real daily budget, the regular repair
          // rules, and a permanent record of the intervention's origin.
          const d=testLetter(j,{k:target,cat:'rehearsal'},objects[target].by[0])
          watershed(j,d,{lot:loc})
          const row=s.log.at(-1)
          result={backup,id:row.id,lot:row.lot,found:true,ticks:0,origin:d.id};break
        }
        const a0=who??0
        const frog=target==='frog',h=s.houses[a0]
        let seed
        if(frog){
          check(!h.lot||s.lands[h.lot]?.style==='frog','这位街坊已经有了自己的分店，换一位还在找地方的试试。')
          if(h.spark?.k!=='frog'&&h.style!=='frog'){
            const existing=w.tidings.recent.find(b=>b.owner===a0&&b.k==='frog'&&['waiting','kept'].includes(b.state))
            seed=existing||personalNote(j,{k:'frog',src:'voice',cat:'owner',label:'桌边提案 · 演练'},a0)
            check(seed,'先等这位街坊拆完手头那一件来物。')
          }
        }
        if(target==='moored')check(s.passage&&loc===s.passage.to,'这趟洄游已经结束了。')
        if(target==='mended')check(loc?s.lands[loc]?.damage:Object.values(s.lands).some(x=>x.damage),'还没有损坏的屋子。')
        const after=w.eid,until=frog?20:target==='openLot'||target==='crossing'||target==='commons'?25:target==='hospitality'?16:10
        let ticks=0,row
        const accept=e=>{
           if(frog)return e.type==='openLot'&&e.owner===a0&&e.style==='frog'
           if(who!==null&&(e.owner??e.steward)!==who||loc&&e.lot!==loc)return false
           if(target==='commons')return e.type==='commonsOpen'
           if(target==='moored')return e.type==='shoreUp'&&e.turtle
           if(target==='next')return !['draftHouse','hospitality'].includes(e.type)
           if(target==='family')return e.owner===a0&&e.type!=='draftHouse'
           if(target==='move')return e.lot&&!['draftHouse','hospitality'].includes(e.type)
           return e.type===target
        }
        if(frog&&h.lot&&s.lands[h.lot].phase===6)row=s.lands[h.lot].history.find(e=>e.type==='openLot')||s.lands[h.lot].history.at(-1)
        while(!row&&ticks<until*48){
           advance(j,1);ticks++
           if(s.log.at(-1)?.tick===w.tick)row=s.log.find(e=>e.id>after&&e.tick===w.tick&&accept(e))
        }
        if(ticks)r.clean(run,w)
        result={backup,ticks,id:row?.id??null,lot:row?.lot??loc??h.lot,who:row?.owner??row?.steward??a0,found:!!row,origin:seed?.id}
        break
      }
      case 'sampleNews':case 'awaitNews':{
        check(lab,'日常镇需要等真正的下一件东西。',403)
        const sample=a.op==='sampleNews'
        const q=sample?(a.text!==undefined?refraction(a.text,'preview',w.at):
          {k:one(a.k,Object.keys(objects)),cat:'rehearsal'}):null
        if(sample)check(q,'这条消息先留在镇外。换条有明确变化的试试。')
        const backup=r.save(run,w,'等下一件来物前 · 第 '+w.day+' 天','auto')
        const s=tideBox(w)
        if(!sample&&!a.id)check(s.limit>0,'已暂停接收，先调整接收规则。')
        if(a.id)check(s.recent.some(m=>m.id===a.id),'这件来物已经归档。')
        let d=sample?testLetter(j,{...q,dispatch:true},a.carrier):a.id?s.recent.find(m=>m.id===a.id):null
        const target=one(a.target??(sample?'fall':'made'),['fall','find','made'])
        const next=s.turn;let ticks=0
        const done=()=>d&&(target==='fall'||(target==='find'?d.find:d.work))
        while(!done()&&d?.state!=='gone'&&ticks<48*5){
          advance(j,1);ticks++
          if(!d)d=s.recent.find(t=>t.id>next&&t.owner===undefined)
        }
        if(ticks)r.clean(run,w)
        result={backup,ticks,id:d?.id??null,found:!!done()};break
      }
      case 'nextPair':{
        check(lab,'日常镇按当地时间走。',403)
        const first=num(a.first,0,cast.length-1), b=num(a.second,0,cast.length-1)
        check(first!==b&&w.circle,'选两位不同的常住街坊。')
        const backup=r.save(run,w,'等碰面前 · 第 '+w.day+' 天','auto')
        if(!w.circle.on){w.circle.on=true;w.circle.linked=w.tick}
        // Follow the normal simulation. A remote exchange, an overlapping
        // shift or an appointment kept by only one person cannot stop time.
        let hit,ticks=0
        do{
          advance(j,1);ticks++
          hit=partners(w).get(first)
        }while(ticks<48*7&&hit?.who!==b)
        r.clean(run,w)
        const found=hit?.who===b
        result={backup,ticks,found,id:found?hit.e.id:null}
        break
      }
      case 'weave':case 'nextOuting':case 'nextCorner':case 'nextWindow':case 'nextFlight':case 'nextBloom':{
        check(lab,'日常镇跟着当地时间走。',403)
        const c=w.circle
        check(c,'找不到这本街坊手记。')
        if(a.op==='weave')check(!c.on,'这座镇的街坊已经会结伴出门了。')
        const backup=r.save(run,w,(a.op==='nextFlight'?'等夜邮前':a.op==='nextCorner'?'去老地方前':a.op==='nextBloom'?'去看纸花前':a.op==='nextWindow'?'去看橱窗前':c.on?'追下一次郊游前':'开启结伴生活前')+' · 第 '+w.day+' 天','auto')
        if(!c.on){c.on=true;c.linked=w.tick}
        let ticks=0
        if(a.op==='nextFlight'){
          const last=postInSky(w)?.id
          do{advance(j,1);ticks++}while(ticks<48*14&&(!postInSky(w)||postInSky(w).id===last))
          r.clean(run,w)
          const row=postInSky(w),found=!!row&&row.id!==last
          result={backup,ticks,found,id:found?row.id:null}
          break
        }
        if(a.op==='nextCorner'){
          const last=w.corners?.latest
          do{advance(j,1);ticks++}while(ticks<48*14&&(!w.corners?.latest||w.corners.latest===last))
          r.clean(run,w)
          const found=!!w.corners?.latest&&last!==w.corners.latest
          result={backup,ticks,found,id:found?w.corners.latest:null}
          break
        }
        if(a.op==='nextBloom'){
          const last=w.gardens?.latest
          do{advance(j,1);ticks++}while(ticks<48*10&&(!w.gardens?.latest||w.gardens.latest===last))
          r.clean(run,w)
          const found=!!w.gardens?.latest&&last!==w.gardens.latest
          result={backup,ticks,found,k:found?Object.keys(w.gardens.plots).find(k=>w.gardens.plots[k].flower===w.gardens.latest):null}
          break
        }
        if(a.op==='nextWindow'){
          const last=w.windows?.latest
          do{advance(j,1);ticks++}while(ticks<240&&(!w.windows?.latest||w.windows.latest===last))
          r.clean(run,w)
          const found=!!w.windows?.latest&&last!==w.windows.latest
          result={backup,ticks,found,shop:found?w.windows.history.findLast(t=>t.lit===w.windows.latest).shop:null}
          break
        }
        if(a.op==='nextOuting'){
          const last=c.trip?.open
          do{advance(j,1);ticks++}while(ticks<144&&(!c.trip?.open||last===c.trip?.open||c.trip.phase!=='open'))
          r.clean(run,w)
        }
        result={backup,ticks,found:!!c.trip?.open&&c.trip.phase==='open'}
        break
      }
      case 'joinStreet':{
        check(lab,'日常镇已经连着街坊活动。',403)
        check(!w.street?.linked,'这座镇已经连着街坊活动。')
        const backup=r.save(run,w,'加入群岛活动前 · 第 '+w.day+' 天','auto')
        result={...linkStreet(j),backup};break
      }
      case 'nextNotice':{
        check(lab,'日常镇按当地时间开场。',403)
        // Stop at the announcement, never at an assumed outcome. This uses
        // ordinary steps including weather, commitments and closed stalls.
        const token=w.street?.current?.token
        let ticks=0
        do{
          advance(j,1);ticks++
        }while(ticks<96&&(!w.street?.current||w.street.current.token===token))
        if(ticks>12||w.tick%48<ticks)r.clean(run,w)
        return {result:{ticks,found:w.street?.current?.phase==='pack'}}
      }
      case 'stamp':result=takeStamp(j,a.token);break
      case 'favorite':result=favorite(w,a,id=>r.one(run,id));break
      case 'circle':result=circle(j,a.id,a.who);break
      case 'consider':result=recordIdea(j,a);break
      case 'sketchNote':result=answerPage(j,a.id,a.kind);break
      case 'sign':result=nameSign(j,a.text);break
      case 'post':result=this.saveNote(j,a);break
      case 'forget':{
        const t=w.inputs.find(n=>n.id===a.id)
        if(t?.textKey)this.store.db.prepare('DELETE FROM town_letters WHERE key=?').run(t.textKey)
        result=removePost(w,a.id)
        break
      }
      case 'tide':result=tideAction(j,a);break
      case 'wish':result=createWish(j,a.look,'user');break
      case 'answer':result=wishAnswer(j,a);break
      case 'wear':result=wear(j,a.look,a.wish);break
      case 'style':result=style(j,a);break
      case 'changePrint':result=changePrint(j,a);break
      case 'unmute':w.identity.declined=w.identity.declined.filter(v=>v!==a.look);break
      case 'prefs':{
        if(a.name!==undefined)w.name=validName(a.name)
        if(a.lifeTools!==undefined){check(!lab,'仅日常镇能关联真实工具。');w.prefs.lifeTools=flag(a.lifeTools)}
        if(a.share!==undefined){check(!lab,'仅日常镇能关联小智。');w.prefs.share=flag(a.share)}
        break
      }
      case 'policy':{
        check(a.tick===w.tick,'试演之后时间变了，先从当前再试一遍。',409)
        result=installRegion(j,a.data);break
      }
      case 'district':{
        w.policy=null;w.rezone=w.tick
        w.region=one(a.region,districts.map(t=>t.id))
        const d=districts.find(t=>t.id===w.region)
        result=j.emit('change',[],'square','启用'+d.name+'的生活规则',d.text,'你选择了「'+d.rule+'」。','今天的旧经历和居民关系保留。')
        break
      }
      case 'mark':result={id:r.save(run,w,str(a.label||'手动存档',32))};drop=true;break
      case 'unmark':{
        const k=r.load(a.id);check(k.kind!=='dawn','清晨留档会自动轮替。')
        this.store.db.prepare('DELETE FROM town_marks WHERE id=?').run(k.id);drop=true;break
      }
      case 'restore':case 'restart':{
        const m=a.op==='restore'?r.load(a.id):null
        const keep=r.save(run,w,'返回前的世界 · 第 '+w.day+' 天','auto')
        if(m){
          const newRun=id()
          book.w=r.fork(m,newRun);initTide(book.w);initCrossroads(book.w,false);book.run=newRun
          this.restoreNetwork(book.w,slot,newRun)
          unfold(book.w)
        }else Object.assign(book,this.newBook(slot,a))
        drop=true;result={backup:keep}
        break
      }
      default:check(false,'没有这项小镇操作。')
    }
    if(!drop)j.capture()
    return {result,drop}
  }
  run(slot='lab',request,opening){
    mode(slot)
    return this.store.tx(()=>{
      const book=this.sync(slot,true,opening),r=this.archive,db=this.store.db
      let result=null,duplicate=false
      if(request){
        const {rid,expected,body}=request
        check(typeof rid==='string'&&/^[A-Za-z0-9_-]{12,100}$/.test(rid)&&body,'需要有效的操作编号。')
        const key=digest(body),old=db.prepare('SELECT * FROM town_ops WHERE id=?').get(rid)
        if(old){
          check(old.slot===slot&&old.digest===key,'操作编号冲突。',409);duplicate=true
        }else{
          check(expected===book.revision,'另一个窗口刚更新了小镇。已恢复最新进展，请再试一次。',409)
          const change=this.mutate(slot,book,body)
          result=change.result
          check(!audit(book.w).length,'这一轮结算没有通过检查，已撤回。',409)
          r.set.run(slot,book.run,++book.revision,JSON.stringify(book.w))
          if(change.drop)r.clean(book.run,book.w,true)
          if(change.drop||body.op==='post'&&book.w.inputs.length===80)r.tidyLetters()
          db.prepare('INSERT INTO town_ops VALUES(?,?,?)').run(rid,slot,key)
          db.exec('DELETE FROM town_ops WHERE rowid <= (SELECT MAX(rowid) FROM town_ops) - 6000')
        }
      }
      const {w,revision,run}=book
      return {slot,revision,run,result,duplicate,town:sketch(w,run,r),clock:this.clock(),
        ...(slot==='lab'&&this.pencilStart&&{pencilStart:this.pencilStart}),
        behind:slot==='live'?Math.max(0,Math.floor((this.clock()-w.at)/TICK)):0,
        news:slot==='live'?this.dispatch.status():undefined,
        clouds:w.tidings?{chart:w.tidings.chart,candidates:ranked(w).slice(0,8)}:{chart:almanac(w),candidates:[]},
        cloud:this.cloud(),weather:slot==='live'?this.weather.status():undefined,marks:slot==='lab'?r.marks(run):[]}
    })
  }
  // No sync(), register, revision update or checkpoint for a what-if.
  // Only the last committed snapshot can leave SQLite for a reading.
  #rehearsing=false
  async tryLetters(slot,q){
    mode(slot)
    const plan=letterPlan(q)
    check(!this.#rehearsing,'上一次试演还没结束，请稍等片刻。',409)
    let source
    if(plan.start==='here'){
      const row=this.archive.get.get(slot)
      check(row&&q.run===row.run&&q.revision===row.revision,'小镇有了新进展，请重新翻开手记。',409)
      source=row.body
    }
    this.#rehearsing=true
    let worker,timer
    try{
      worker=new Worker(new URL('./letter-worker.mjs',import.meta.url),{workerData:{plan,source},execArgv:[],env:{}})
      return await new Promise((resolve,reject)=>{
        const fail=()=>reject(Object.assign(new Error('这次没有走完二十天。原来的记录仍在，可以换一个开局。'),{status:503}))
        worker.once('message',resolve)
        worker.once('error',fail)
        worker.once('exit',fail)
        timer=setTimeout(fail,22500)
      })
    }finally{
      clearTimeout(timer)
      this.#rehearsing=false
      await worker?.terminate()
    }
  }
  query(slot,q){
    mode(slot)
    if(q.op==='station')return rehearse(q)
    return this.store.tx(()=>{
      const {run,w}=this.sync(slot),r=this.archive
      if(q.run)check(q.run===run,'存档已切换，请刷新。',409)
      switch(q.op){
        case 'fold':{
          const x=refraction(q.text,q.voice?'voice':'preview',w.at)
          return x?{k:x.k,cat:x.cat}:null
        }
        case 'thoughts':return possible(w).payload
        case 'postcard':return postcard(w,q.id,q.kind)
        case 'notes':{
          check(slot==='live','演练镇不读取工具纪事。',403)
          const desk=this.store.read.get('live')
          return desk?JSON.parse(desk.body).tools.notes.map(({text,at})=>({text,at})):[]
        }
        case 'echo':return r.echo(run,w,q.id)
        case 'heard':{
          check(slot==='live','演练镇不查看日常提醒。',403)
          const data=this.store.read.get('live')
          const ctx=data&&JSON.parse(data.body).dialogue
          const m=ctx?.delivery.find(m=>m.id===q.id&&m.fact?.arc==='town')
          check(m,'没有这条小镇手记。',404)
          const allowed=m.source==='desk'?w.prefs.lifeTools:m.source==='mcp'&&w.prefs.share&&ctx.prefs.mcp&&ctx.prefs.allowHistory
          if(!allowed||!ctx.prefs.showLife)return {disabled:true}
          return afterword(w,m.fact,id=>r.one(run,id))
        }
        case 'drafts':{
          check(slot==='lab','只能在演练镇试演两种选择。',403)
          return pageFutures(w,q.id)
        }
        case 'month':return readMonth(this.store.db,run,w)
        case 'album':return pages(w,id=>r.one(run,id))
        case 'history':return r.search(run,q)
        case 'detail':return r.linked(run,q.id)
        case 'scene':return r.show(run,q)
        case 'brief':return design(w,q.look,q.wish)
        case 'sketch':return proposeDetail(w,q.text)
        case 'policyDraft':check(slot==='lab','只在演练镇试新规则。',403);return draftRegion(q.seed)
        case 'policyCheck':check(slot==='lab','只在演练镇试新规则。',403);return compareRegions(w,q.data)
        case 'desk':return deskScene(w,q)
        case 'hooks':return brief(w)
        case 'compare':{
          check(slot==='lab','在演练镇才能比较另一种可能。',403)
          const frozen=q.id?r.getMark(q.id):w
          return possibilities(frozen,q.input,q.hours??12)
        }
        default:check(false,'未找到这项查询。')
      }
    })
  }
  // A lightweight, local-only card. Reading the desktop never starts a new
  // town, moves its clock, or grants access to tool contents.
  atDesk(){
    try{
      const data=this.archive.get.get('live')
      const w=data&&JSON.parse(data.body)
      if(w?.prefs.lifeTools){
        const p=w.people[0]
        return {name:w.name,day:w.day,place:places[p.place]?.name,activity:p.doing,asleep:p.action==='sleep'}
      }
    }catch{}
    return null
  }
  // App and MCP already hold the slot lock here. A town failure must not delay an alarm.
  bridge(ctx,key,now,m,external=false,minutes=null){
    const db=this.store.db
    const row=this.archive.get.get('live')
    if(!row)return
    const prefs=JSON.parse(row.body).prefs
    if(external?(!prefs.share||!ctx.prefs.mcp||!ctx.prefs.allowHistory):!prefs.lifeTools)return
    db.exec('SAVEPOINT town_link')
    try{
      const {w,run,revision}=this.sync('live')
      const elapsed=key==='番茄钟时间到'&&Number.isSafeInteger(minutes),alarm=key==='闹钟时间到'
      if(!external&&!m.late&&(elapsed||alarm)){
        const j=new Journal(w,this.archive.sink(run))
        // The town has half-hour turns. A tool receipt retains its exact delivery time in this turn.
        if(Number.isSafeInteger(m.at)&&m.at>=w.at&&m.at<w.at+TICK)j.receivedAt=m.at
        this.saveNote(j,elapsed?{kind:'focus',value:String(minutes)}:{kind:'alarm',value:'早安'},elapsed?'同桌计时':'同桌闹钟')
        j.capture()
        this.archive.set.run('live',run,revision+1,JSON.stringify(w))
        if(w.inputs.length===80)this.archive.tidyLetters()
      }
      adapt(w,ctx,key,now,m,external)
      db.exec('RELEASE town_link')
    }catch{
      db.exec('ROLLBACK TO town_link; RELEASE town_link')
    }
  }
  async reflect(slot,q,automatic=false){
    mode(slot)
    const now=this.clock(),gen=this.#generation
    check(this.cloud().ready,'还没配置密钥。')
    check(q.consent===true&&(!automatic||this.#auto),'请确认这次允许发送给 DeepSeek 的内容。',403)
    check(!this.remoteBusy&&now-this.lastRemote>=1200,'先等上一次说完。',429)
    const snapshot=this.store.tx(()=>{
      const {run,w,revision}=this.sync(slot)
      check(q.run===run&&q.expected===revision,'小镇刚刚有了变化，请刷新后重试。',409)
      const pack=possible(w)
      check(pack.rows.length,'先让手上的事告一段落，积累两件新经历再来。',409)
      return {run,revision,tick:w.tick,pack}
    })
    this.lastRemote=now;this.remoteBusy=true
    try{
      const picked=await think(snapshot.pack,this.#temporary||this.opts)
      if(gen!==this.#generation)return {changed:false,reason:'本次配置已切换，没有采用。'}
      if(picked.source!=='deepseek'){
        this.#lastResult=picked.reason+'，保留本地计划。'
        return {changed:false,reason:this.#lastResult}
      }
      return this.store.tx(()=>{
        const {run,w,revision}=this.sync(slot)
        check(run===snapshot.run&&revision===snapshot.revision&&w.tick===snapshot.tick,'这一轮已结束，没有覆盖之后的安排。',409)
        const j=new Journal(w,this.archive.sink(run,slot==='lab'))
        const thought=propose(j,picked.choice,'deepseek',picked.thought)
        check(thought&&!audit(w).length,'这次思考没有改变安排。',409)
        j.capture()
        this.archive.set.run(slot,run,revision+1,JSON.stringify(w))
        this.#lastResult=(slot==='live'?'日常镇':'演练镇')+'有了新主意，等它自己试一试。'
        return {changed:true,id:thought.id,line:thought.thought}
      })
    }finally{this.remoteBusy=false}
  }
  async ask(slot,q){
    mode(slot)
    const now=this.clock()
    const pack=this.store.tx(()=>{
      const {run,w}=this.sync(slot)
      if(q.run)check(run===q.run,'已经换了存档。',409)
      let fact=q.event?this.archive.one(run,q.event):null
      const who=num(q.who??0,0,cast.length-1)
      const sketch=pencilReply(w,q,catalog)
      if(sketch&&(!q.event||fact?.actors.includes(who)))return {localOnly:true,fallback:sketch}
      const scope=giftScope(w,q,catalog)
      const gift=scope&&giftMemory(scope,fact?[fact]:this.archive.search(run,scope.filter).events,catalog)
      if(gift?.reply)return {localOnly:true,fallback:gift.reply}
      if(gift?.event)fact=gift.event
      const learned=learnedAnswer(w,q,who,fact,id=>this.archive.one(run,id))
      if(learned)return {localOnly:true,fallback:{source:'local',...learned}}
      // A question can identify an occasion. Reading an announcement alone
      // does not entitle the resident to claim the opening as a memory.
      if(!fact&&!q.event&&typeof q.question==='string'&&/屋顶夜邮|夜邮|天上的信|夜信|月桂兔|花信狐|帆船鲸|拾星雀/.test(q.question)){
        const messenger=['月桂兔','花信狐','帆船鲸','拾星雀'].find(v=>q.question.includes(v))
        const when=/前天|前夜|前晚/.test(q.question)?w.day-2:/昨天|昨日|昨夜|昨晚/.test(q.question)?w.day-1:
          /今天|今日|今夜|今晚/.test(q.question)?w.day:/明天|明晚|明夜|明日/.test(q.question)?w.day+1:null
        const target=w.nights?.letters.findLast(t=>(!messenger||messenger===messengers[t.shape].name)&&(when===null||t.day===when))
        if(!target)return {localOnly:true,fallback:{source:'local',event:null,line:'我翻了翻近期的夜邮告示，没找到那一趟。'}}
        fact=this.archive.one(run,target.id)
      }
      if(!q.event&&!fact&&typeof q.question==='string'){
        const scene=[w.street?.current,...(w.street?.history||[]).slice().reverse()]
          .find(a=>a?.opening&&q.question.includes(a.title)&&(!q.question.includes('昨天')||a.day===w.day-1))
        if(scene)fact=this.archive.one(run,scene.opening)
      }
      if(!q.event&&!fact&&typeof q.question==='string'){
        const subject=Object.entries(customs).find(([,v])=>q.question.includes(v.name))?.[0]
        if(subject||/两人的老地方|一起做的东西|合做的东西|你们的老地方/.test(q.question)){
          const records=cornerPages(w).filter(q=>!subject||q.k===subject)
          const ids=records.flatMap(t=>t.guest===who?[t.readerEvent]:[t.a,t.b].includes(who)?t.visits.map(p=>p.id):[]).sort((a,b)=>b-a)
          for(const id of ids){
            const event=this.archive.one(run,id)
            if(event&&(!/昨天|昨日/.test(q.question)||event.day===w.day-1)){fact=event;break}
          }
          if(!fact)return {localOnly:true,fallback:{source:'local',event:null,line:'我没在自己的记录里找到那一回。'}}
        }
        const ask=q.question,kind=Object.keys(plants).find(k=>ask.includes(plants[k].name))
        if(!fact&&(kind||/纸种|纸上开花|折的花|手记上的花|花下的落款/.test(ask))){
          const where=Object.keys(episodes).find(k=>ask.includes(episodes[k].where))
          const sight=/看见|见过|亲眼|发现|看到|读到|路过|谁的落款/.test(ask)
          const yesterday=/昨天|昨日/.test(ask)
          const ids=allPlants(w).filter(t=>(!kind||kind===t.k)&&(!where||where===t.k))
            .flatMap(t=>[t.guests?.includes(who)?t.seen:null,!sight&&(t.a===who||t.b===who)?t.id:null])
            .filter(Boolean).sort((a,b)=>b-a)
          for(const id of ids){
            const event=this.archive.one(run,id)
            if(event&&(!yesterday||event.day===w.day-1)){fact=event;break}
          }
          if(!fact)return {localOnly:true,fallback:{source:'local',event:null,line:sight?'我没记得自己在路边看见过。':'我手边没找到这页折纸的记录。'}}
        }
      }
      if(!q.event&&!fact&&typeof q.question==='string'&&/去过|郊游|结伴|手记|哪一趟|出门|看见|去哪|路上|听说|玩过|奇遇/.test(q.question)){
        const target=[w.circle.trip,...w.circle.routes.slice().reverse()].find(t=>t?.open&&
          (q.question.includes(episodes[t.k].title)||q.question.includes(episodes[t.k].where))&&
          (!q.question.includes('昨天')||t.day===w.day-1))
        if(target)fact=this.archive.one(run,target.open)
      }
      if(q.event)check(fact,'这段经历已经不在回放里了。',404)
      if(!fact&&!q.event&&w.windows&&typeof q.question==='string'&&/橱窗|约稿|画稿|橱灯|新灯|合作社/.test(q.question)){
        const page=[...w.windows.pending,...w.windows.history,...Object.values(w.windows.displays)]
          .filter(t=>t.by===who&&t.read&&(!/昨天|昨日/.test(q.question)||t.seen.day===w.day-1||t.drawn?.day===w.day-1))
          .sort((a,b)=>b.read-a.read)
        const t=page.find(t=>q.question.includes(t.title)||q.question.includes(role(t.writer).name)||q.question.includes(ateliers[t.shop].name))||page[0]
        if(t)fact=this.archive.one(run,t.later||t.sketch||t.read)
        else return {localOnly:true,fallback:{source:'local',event:null,line:'我这儿还没翻到自己的那封橱窗信。'}}
      }
      if(!fact&&!q.event&&typeof q.question==='string'&&w.tidings&&/云鲸|漂流瓶|捡到|拾到|落下来|来物|从天而降|镇外来|潮笺|捎来/.test(q.question)){
        const t=w.tidings.recent.findLast(d=>d.route.some(r=>r.who===who)&&(!/云鲸/.test(q.question)||d.carrier==='whale')&&(!/漂流瓶/.test(q.question)||d.carrier==='bottle'))
        if(t)fact=this.archive.one(run,t.route.findLast(r=>r.who===who).id)
        else return {localOnly:true,fallback:{source:'local',event:null,line:'我没碰到这件东西。问问路过的人吧。'}}
      }
      const known=e=>awareness(w,who,e)||(!who&&e&&w.inputs.some(t=>t.echoes?.some(x=>x.id===e.id))?{how:'回信'}:null)
      const witness=known(fact)
      if(fact&&!witness)return {localOnly:true,fallback:{source:'local',event:null,line:'那件事我没听说，问问当时在场的人吧。'}}
      if(fact&&!fact.actors.includes(who)){
        if(fact.type==='nightMail')return {localOnly:true,fallback:{source:'local',event:fact.id,line:'告示上说，'+fact.story+'我没在广场上亲眼看。'}}
        if(fact.type==='shopLit')return {localOnly:true,fallback:{source:'local',event:fact.id,line:'我看了邮局的告示。'+fact.story}}
        const first=witness.how==='听说'?name(w,witness.from)+'跟我提过，':witness.how==='路过'?'我那天正好路过，':witness.how==='公告'?'公告上写着，':'我看过回信，'
        return {localOnly:true,fallback:{source:'local',event:fact.id,line:first+fact.title+'。细节得问当事人。',via:witness.via}}
      }
      const history=this.archive.search(run,{person:who,min:3,limit:36,lo:Math.max(0,w.tick-48*7)}).events.reverse()
      const lookup=id=>this.archive.one(run,id)
      const memory=!fact?recall(w,q.question,who,lookup):null
      const follow=q.after&&/后来|然后|那之后|接着|之后呢|结果呢/.test(q.question)&&lookup(q.after)
      if(follow&&!known(follow))return {localOnly:true,fallback:{source:'local',event:null,line:'我没听到过这件事的经过。'}}
      const detail=follow?this.archive.linked(run,follow.id):null
      if(detail)detail.trail=detail.trail.filter(x=>known(x))
      const pack=conversation(w,q,fact,history,memory,detail)
      if(gift?.event)pack.gift=gift
      return pack
    })
    const opts=this.#temporary||this.opts
    if(!q.remote||!config(opts).ready||pack.localOnly)return groundedGift(pack.gift,await answer(pack,false,opts))
    check(q.remote===true&&q.consent===true,'请先确认本次要送出的内容。',403)
    check(!this.remoteBusy&&now-this.lastRemote>=1200,'让它把这一句先说完。',429)
    this.remoteBusy=true;this.lastRemote=now
    try{return groundedGift(pack.gift,await answer(pack,true,opts))}finally{this.remoteBusy=false}
  }
}
