// Two twenty-day readings of a frozen morning. There is deliberately no
// archive, timer, network, model or replace/swap operation in this module.
import {check,day} from '../common.mjs'
import {Journal,period} from './world.mjs'
import {advance,begin,step,audit} from './engine.mjs'
import {offer,personalNote,tideBox} from './current.mjs'
import {establish} from './foreshore.mjs'
import {refraction} from './tidings.mjs'
import {objects} from '../../web/port/omens.js'
import {cases} from '../../web/port/outsets.js'

const blank={event(){},frame(){}}
const origin=k=>cases.find(c=>c.key===k)
const days=20

// Fold on the local server, before creating a worker. Input text lives in
// the open form only. Don't echo a sentence into logs, messages or results.
export function letterPlan({start,owner,words}){
  check(start==='here'||origin(start),'选一个可以试演的清晨。')
  check(typeof owner==='boolean'&&Array.isArray(words)&&words.length===2,'需要两种试法。')
  const inputs=words.map((line,i)=>{
    check(typeof line==='string'&&line.length<=120,'每封信最多写 120 个字符。')
    if(i===1&&!line.trim())return null
    const q=refraction(line,owner?'voice':'preview')
    check(q,(i?'第二':'第一')+'句还没找到合适的来物。试着写一件具体小事，或换用一组例句。')
    return q
  })
  const [a,b]=inputs
  check(!b||a.k!==b.k||a.p!==b.p&&!owner,
    '两句话在镇里都是「'+objects[a.k].item+'」，送法也相同。换一件事，或把第二封留空。')
  return {start,owner,inputs}
}

function morning(start,source){
  if(start!=='here'){
    const c=origin(start)
    return begin({seed:c.seed,at:Date.parse(c.date+'T06:00:00+08:00'),tz:480,frontier:true,circle:true},blank).w
  }
  const w=typeof source==='string'?JSON.parse(source):structuredClone(source)
  w.edition=4
  tideBox(w);establish(w)
  if(!w.circle.on){w.circle.on=true;w.circle.linked=w.tick}
  // Don't spend or reset today's delivery budget on a late-night login.
  // Both copies have exactly the same night leading into the experiment.
  const steps=Math.round(2*((30-period(w))%24))
  advance(new Journal(w,blank),steps)
  return w
}

const evidence=(events,note,vow)=>{
  const ids=new Set([vow?.id])
  if(note){
    for(const q of note.trail)ids.add(q.id)
    for(const e of [note,note.plan,note.first,note.repeat,note.break,note.reply,note.habit,note.answer,
        note.returned,note.branch,note.recalled,note.use,note.invite,note.stock,note.market,note.worn,note.noticed]){
      if(e)for(const row of [e,e.start,e.met])if(row)ids.add(row.id)
    }
  }
  return [...ids].filter(v=>v&&events.has(v)).sort((a,b)=>a-b).map(id=>{
    const {day,type,place,actors,title,story,prev}=events.get(id)
    return {id,day,type,place,actors,title,story,prev}
  })
}
const byDay=(w,row)=>({day:w.day,at:w.at,...row})
// In a reading, keep one row per change, with its first half-hour index.
// The event must have occurred in that very turn, in the same place and
// with this person present. A neighbour's independent work is not ours.
const spoke=new Set(['help','talk','repair','meet','chapter','thanks'])
function sceneNote(p,acts){
  const e=acts.find(x=>x.type===p.action&&x.place===p.place&&x.actors[0]===0)
  if(e&&spoke.has(e.type)&&e.actors.length===2)
    return {id:e.id,kind:e.type,other:e.actors[1],field:e.field,text:e.story}
  if(e&&e.type==='ready')return {id:e.id,kind:'ready',product:e.item,field:e.field,text:e.story}
  if(e&&e.type==='start')return {id:e.id,kind:'start',sketch:e.item,field:e.field,text:e.why}
  if(p.action==='stroll'&&p.outing?.sketch)return {kind:'study',field:p.outing.sketch}
  return null
}
function run(morning,input,owner){
  const w=structuredClone(morning),s=w.tidings,start=w.eid
  const events=new Map(),work=[],line=[],changes=[],acts=[]
  let lastShot
  const daily=Array.from({length:days},()=>({score:0,count:0}))
  const j=new Journal(w,{frame:blank.frame,event:e=>{
    const current=daily[e.day-morning.day]
    if(current&&e.actors.includes(0)){
      if(spoke.has(e.type)||e.type==='ready'||e.type==='start')acts.push(e)
      const score=e.type==='ready'?3:
        e.actors.length===2&&spoke.has(e.type)?2:0
      if(score===3)current.count++
      if(score>current.score){
        const {id,day,at,title,place,type,item,field,outfit}=e
        Object.assign(current,{id,score,title,place,day,at,type,item,field,look:outfit,actors:e.actors})
      }
    }
    if(e.type==='ready'&&e.actors[0]===0)work.push(byDay(w,{key:e.item,id:e.id}))
    if(['landfall','foundling','tideOut','passOn','inlay','wish','ready','start','handReply','handHabit','handNote',
        'handReturn','fair','reserve','wear','handNotice','meet','talk','help','repair','miss','compete','chapter','thanks'].includes(e.type))events.set(e.id,e)
  }})
  let parcel,status=input?'waiting':'silent'
  if(input){
    const q={...input,at:w.at,key:input.src+'-'+input.k+'-'+w.at}
    if(owner){
      parcel=personalNote(j,q,0)
      if(!parcel)status='full'
    }else if(!offer(w,q))status=s.limit?'duplicate':'off'
  }
  const sought=input&&input.src+'-'+input.k+'-'+w.at
  for(let t=0;t<days*48;t++){
    acts.length=0
    step(j)
    if(!parcel&&input&&!owner&&status==='waiting'){
      // Never steal credit for an older letter with the same topic.
      const last=s.used.at(-1)
      if(last?.key===sought&&last.tick===w.tick){
        const b=s.recent.at(-1)
        if(b?.tick===last.tick&&b.k===input.k&&b.src===input.src)parcel=b
      }
    }
    const p=w.people[0]
    const row=[p.place,p.action,p.project?.key||'',p.doing,w.day,w.identity.wear,sceneNote(p,acts)]
    line.push(row)
    const shot=JSON.stringify(row)
    if(shot!==lastShot)changes.push([t,row])
    lastShot=shot
    const today=daily[w.day-morning.day]
    if(today&&!today.score&&period(w)===12)Object.assign(today,{title:p.doing,place:p.place,day:w.day,at:w.at,look:w.identity.wear,actors:[0]})
  }
  check(!audit(w).length,'这次试演未通过核对，请换一个开局。')
  if(parcel)status=parcel.state
  const pages=w.hands?.pages.filter(m=>m.id>start)||[]
  const m=parcel&&pages.find(t=>t.from===parcel.id)
  // The neighbourhood may have a full route without a conversation.
  // Keep that route distinct from the hero's first-person notebook.
  const trace=parcel&&!m?{
    traceOnly:true,k:parcel.k,owner,field:objects[parcel.k].field,source:parcel.src,via:parcel.carrier,
    trail:parcel.route,found:parcel.find?.who,maker:parcel.work?.who,use:parcel.use
  }:null
  const wish=w.identity.wishes.find(v=>v.id>start)
  const vow=wish&&{id:wish.id,day:wish.day,at:wish.at,tick:events.get(wish.id)?.tick,
    place:events.get(wish.id)?.place,look:wish.look,story:wish.story,voice:wish.voice,cause:wish.cause,
    style:wish.style,print:wish.print&&{pattern:wish.print.pattern},pin:wish.habit,via:wish.habit?.id,motif:wish.motif}
  const note=m||trace
  const summary={work,daily,changes,notes:pages.length,learned:pages.filter(t=>t.habit).length,
    feedback:pages.filter(t=>t.returned).length,
    meeting:pages.find(a=>a.habit)?.who,
    other:pages.filter(a=>a.habit&&a.id!==m?.id).slice(-2).map(({k,who,key,otherWay,habit})=>({k,who,key,otherWay,day:habit.day}))}
  return {line,path:{note,vow,summary,proof:evidence(events,note,vow),status,k:input?.k,seed:w.seed,
    name:w.name,day:w.day,tz:w.tz}}
}

export function twoLetters(plan,source){
  const {start,owner,inputs}=plan,w=morning(start,source)
  const results=inputs.map(q=>run(w,q,owner))
  const [a,b]=results
  const i=a.line.findIndex((row,i)=>row.some((v,k)=>k<3&&v!==b.line[i][k]))
  const at=w.at+(i+1)*1800000
  const first=i<0?null:{at,index:i,day:a.line[i][4],rows:results.map(r=>r.line[i])}
  return {start,owner,synthetic:true,days,epoch:w.at,date:day(w.at,w.tz),initialDay:w.day,
    first,paths:results.map(r=>r.path)}
}
