// Stories point into the actual calendar. A link must come from the same
// pair's ledger, never from matching names, a shared job or similar text.
import {ordered,pageOf} from './perspectives.js'
const key=(a,b)=>Math.min(a,b)+'.'+Math.max(a,b)
export function two(w,code){
 const nums=/^(?:0|[1-9]\d?)\.(?:0|[1-9]\d?)$/.test(code)?code.split('.').map(Number):[]
 const [a,b]=nums
 if(a===b||!w?.people?.[a]||!w.people[b]||!pageOf(w,a,b))return
 return key(a,b)
}
const common={meet:5,thanks:7,repair:8,postTrip:5,share:4,excursion:6,offer:2,talk:2,help:3,trade:2,deliver:4,copy:3,compete:1,miss:4}
const threadValue=e=>(e.cause||e.keptAgain?8:0)+(e.piece?3:0)+(common[e.type]||0)
const reason=e=>e?.cause||e?.keptAgain
const valid=n=>Number.isSafeInteger(n)&&n>0
export function serials(w,pins={}){
 if(!w?.circle)return []
 return Object.values(w.ties).flatMap(t=>{
   const a=t.a,b=t.b
   const pair=w.circle.pairs[ordered(a,b)]
   if(!pair)return []
   const id=key(a,b),seen=pins[id],saved=Number.isSafeInteger(seen)&&seen>=0
   const log=pair.log,last=log.at(-1)
   const latest=last?.id||0,unread=saved&&latest>seen
   const high=log.reduce((best,e)=>Math.max(best,threadValue(e)-Math.min(8,Math.max(0,w.day-e.day)*.68)),0)
   const open=pair.sides.some(m=>m.regret||m.grudge||m.owe)
   const score=high+(last?Math.max(0,6-(w.tick-last.tick)/32):0)+
      (a===0||b===0?3:0)+(open?1:0)+(log.length>=2?2:0)+(saved?48:0)+(unread?72:0)
   return [{id,a,b,pair,rank:t.rank,count:t.count,latest,day:last?.day,saved,seen,unread,score}]
 }).sort((a,b)=>b.score-a.score||b.latest-a.latest||a.a-b.a||a.b-b.b)
}
// A short edition covers what changed and, where recorded, its precursor.
// Do not infer that two consecutive moments have a causal relationship.
export function edition(row,focus=0){
 const {pair,latest,seen}=row
 const {log,first}=pair
 if(!latest)return []
 const out=new Map()
 const take=(id,tag)=>{
   if(valid(id)&&id<=latest&&!out.has(id)&&out.size<4)out.set(id,tag)
 }
 const end=log.find(e=>e.id===focus)||log.at(-1)
 take(end.id,end.id===latest?'最近一次':'这次碰面')
 const last=log.findLast(e=>reason(e)&&e.id<=end.id&&(!row.unread||e.id>seen))
 if(last){
   take(reason(last),last.keptAgain?'曾经错过':'事情的起点')
   take(last.id,last.keptAgain?'又见面了':last.type==='repair'?'说开了':'还记得这份心意')
 }
 // A marker is only a cursor. A bookmark cannot resurrect a retired event.
 if(row.unread&&seen&&log.some(e=>seen===e.id))take(seen,'上次读到这里')
 const fresh=log.filter(e=>e.id<end.id&&(!row.unread||e.id>seen)).reverse()
 for(const e of fresh)if(e.piece||e.type==='excursion'||e.type==='postTrip'||e.type==='miss')take(e.id,'那一回')
 if(out.size<3&&first)take(first.id,'最早的记录')
 for(const e of fresh)take(e.id,'其间')
 return [...out].sort((p,q)=>p[0]-q[0]).map(([id,label])=>({id,label:label==='其间'&&id===first?.id?'最早的记录':label,fresh:row.unread&&id>seen}))
}
export function scenesOf(a,b,event,frame){
 const {actors,place,type,bond}=event
 if(!actors?.includes(a)||!actors.includes(b)||!place||actors.length>3)return []
 if(type==='miss'){
   if(bond?.closed||!Array.isArray(bond?.arrived)||!!bond.arrived[0]===!!bond.arrived[1])return []
   const who=bond.arrived[0]?bond.a:bond.b
   return actors.includes(who)?[who]:[]
 }
 if(['project','adopt','sign','borrow','promiseKept','gift','fieldBack','fieldInvite','fieldDelay'].includes(type))return []
 if(type==='excursion'||type==='meet'||event.scenelet)return actors
 if(!common[type])return []
 if(frame?.tick===event.tick&&frame.people){
   const active=actors.filter(i=>frame.people[i]?.place===place&&frame.people[i].action!=='sleep')
   if(active.length!==actors.length)return []
 }else if(!['repair','help','talk','postTrip','thanks','share','compete'].includes(type))return []
 return actors
}
export function pickPages(w,a,b,records){
 return records.flatMap(({data:q,stamp})=>{
   const event=q?.event
   if(!event||stamp.id!==event.id||!event.actors?.includes(a)||!event.actors.includes(b)||event.id>w.eid)return []
   const frame=q.frames?.find(m=>m.tick===event.tick)
   return [{event,frame,tz:w.tz,stamp,cast:scenesOf(a,b,event,frame)}]
 })
}
