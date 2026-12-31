// A single quiet place on the profile, not a queue of notifications.
// The bookmark is a reading position on this device, never a world action.
import {threads} from './pegs.js'
import {models} from './folds.js'
import {ideaOf} from './handmarks.js'

const key='huishui.sill.fold.1'
const volatile=new Map()
function read(){
  try{
    const q=JSON.parse(localStorage.getItem(key))
    return q&&Array.isArray(q)?q:[]
  }catch{return []}
}
const value=run=>volatile.get(run)||read().find(r=>r?.run===run)
function save(run,q){
  if(!run)return
  const row={run,...q}
  volatile.set(run,row)
  try{localStorage.setItem(key,JSON.stringify([...read().filter(r=>r?.run!==run).slice(-9),row]))}catch{}
}
function knows(w,id){
  return (w.identity?.wishes||[]).findLast(q=>q.habit?.id===id)
}
// A private attempt in the other house isn't news our companion can share.
// For the same reason, only show a reserved basket if they put it away.
export function personalPages(w,m){
  const out=[]
  function put(a,stage){
    if(a?.id&&a.day<=w.day&&a.at<=w.at)out.push({m,at:a,stage})
  }
  put(m,'meet')
  put(m.first,'try')
  put(m.reply,'reply')
  put(m.habit,'again')
  put(m.returned,'returned')
  put(m.branch,'branch')
  put(knows(w,m.id),'wish')
  if(m.worn){
    const change=w.identity?.changes?.find(t=>t.id===m.worn.id)
    const wish=w.identity?.wishes?.find(q=>q.role?.worn?.id===m.worn.id)
    const role=change?.role||wish?.role?.name
    put(role?{...m.worn,role}:m.worn,'worn')
  }
  put(m.noticed,'noticed')
  put(m.invite,'invite')
  if(m.stock?.by===0)put(m.stock,'stock')
  put(m.market,'market')
  put(m.fold,'fold')
  const r=w.hands?.parcels?.find(t=>t.b===m.id)
  put(r,'parcel')
  put(r?.told,'told')
  return out.sort((a,b)=>a.at.id-b.at.id)
}
export function eventTitle(entry,D){
  const {m,stage,at}=entry
  const idea=ideaOf(m),who=D.cast[m.who].name
  const item=D.recipes[m.key].name
  switch(stage){
    case 'meet':return '和'+who+'聊起「'+idea.title+'」'
    case 'try':return '我试了试「'+idea.title+'」'
    case 'again':return '我把'+idea.feature+'画下来了'
    case 'reply':return who+'也想试试'
    case 'returned':return who+'说也做了'+item
    case 'branch':return '老办法又派上用场了'
    case 'invite':return '约了'+who+'周六摆摊'
    case 'stock':return '给周六留了'+D.recipes[m.stock.key].name
    case 'parcel':return '我把'+item+'送给'+D.cast[at.who].name+'了'
    case 'told':return '送出去的'+item+'，有人也做了一回'
    case 'fold':return '我和'+who+'折了'+models[m.field].name
    case 'market':return ({empty:'这回摆了个空摊',quiet:'收摊了，还有一份没卖掉',sold:'我和'+who+'卖出了一份'+(D.recipes[m.stock?.key]?.name||item),missed:'没赶上这次早市'})[at.result]
    case 'noticed':return who+'认出了我的衣纹'
    case 'worn':return '我穿上了'+(at.role||D.looks[at.look].name)
    case 'wish':return '想试试'+(at.role?.name||D.looks[at.look].name)
  }
}
export function clip(w,run){
  const q=value(run)
  if(!q||q.time>w.at||q.tick>w.tick)return
  const m=threads(w).find(t=>t.id===q.id&&t.at===q.at)
  if(m)return {...q,m}
}
// Follow the first sheet into a later joint keepsake, without subscribing
// to the neighbour's private work, or the whole newer sheet.
function pinnedPages(w,m){
  const entries=personalPages(w,m)
  const next=threads(w).find(t=>t.fold?.old===m.id&&m.who===t.who)
  if(next){
    const cue=personalPages(w,next).find(r=>r.stage==='fold')
    if(cue)entries.push(cue)
  }
  for(const r of w.hands?.parcels||[])if(r.a===m.id){
    const b=threads(w).find(x=>x.id===r.b)
    if(b)entries.push(...personalPages(w,b).filter(q=>['parcel','told'].includes(q.stage)&&[r.id,r.told?.id].includes(q.at.id)))
  }
  return entries.sort((a,b)=>a.at.id-b.at.id)
}
export function bindClip(w,run,m,keep){
  const latest=pinnedPages(w,m).at(-1)?.at.id||m.id
  save(run,keep?{id:m.id,at:m.at,seen:latest,time:w.at,tick:w.tick}:{time:w.at,tick:w.tick,dismiss:w.eid||latest})
}
function memory(w,run){
  const q=value(run)
  return q&&q.time<=w.at&&q.tick<=w.tick?q:{}
}
export const quietDay=(w,run)=>memory(w,run).silent===w.day
export function restToday(w,run){
  save(run,{...memory(w,run),silent:w.day,time:w.at,tick:w.tick})
}
export function notice(w,run){
  const q=memory(w,run)
  if(q.silent===w.day)return
  const pinned=clip(w,run)?.m
  if(pinned)return pinnedPages(w,pinned).filter(r=>r.at.id>q.seen).at(-1)
  // Dismissing today's glance leaves the whole day quiet. A sustained,
  // explicitly chosen thread waits across an absence, even a long one.
  return threads(w).flatMap(m=>personalPages(w,m))
    .filter(r=>r.at.day>=w.day-1&&r.at.id>(q.dismiss||0))
    .sort((a,b)=>b.at.id-a.at.id)[0]
}
export function turnPage(w,run,cue,quiet=false){
  if(!cue)return
  const prev=memory(w,run)
  const q=prev.id&&!clip(w,run)?{}:prev
  if(q.id&&(q.id!==cue.m.id||q.at!==cue.m.at)&&
    !pinnedPages(w,clip(w,run).m).some(t=>t.at.id===cue.at.id&&t.m.id===cue.m.id))return
  const seen=Math.max(q.seen||0,cue.at.id)
  save(run,{...q,seen,dismiss:Math.max(q.dismiss||0,cue.at.id),time:w.at,tick:w.tick,...(quiet?{silent:w.day}:{})})
}
