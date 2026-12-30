// Shared pastimes grow out of normal dates. No additional time budget, free
// inventory or guaranteed attendance. Two current residents, one booking,
// and both have to show up on three different days.
import {TICK,noise,clamp} from '../common.mjs'
import {cast,places} from './catalog.mjs'
import {available,pair,feeling} from './kinship.mjs'
import {name,rand,score,station} from './world.mjs'
import {customs,cornerPages,inWindow} from '../../web/port/traditions.js'
const fresh=()=>({version:1,working:[],pages:[],windows:{},played:{},latest:0,begun:0,finished:0,letGo:0,witnesses:0,shared:0})
const has=(q,i)=>q.a===i||q.b===i
const other=(q,i)=>q.a===i?q.b:q.a
const participants=q=>[q.a,q.b]
const circle=(w,q)=>name(w,q.a)+'和'+name(w,q.b)
const cold=(w,a,b)=>feeling(w,a,b).grudge||feeling(w,b,a).grudge
const canTry=(w,q)=>q.next<=w.tick&&!q.offer&&w.tick<q.until&&q.misses<3&&w.day!==q.attempted
const target=w=>w.corners??=fresh()
const same=(q,a,b)=>has(q,a)&&has(q,b)
const starters=new Set(['help','share','gift','meet','trade','project','thanks','repair','excursion','postTrip','copy','adopt','fair','deliver','talk'])
const attune=(w,p,s)=>Number(cast[p.id].base===s.place)*11+Number(p.focus===s.field)*8+
   Number(cast[p.id].field===s.field)*5+Math.min(6,(p.spark[s.field]||0)*.14)

export function findCoauthor(w,p,pool){
  if(!w.circle?.on||!w.corners)return null
  const q=w.corners.working.find(q=>has(q,p.id)&&canTry(w,q))
  if(!q)return null
  const friend=pool.find(a=>a.id===other(q,p.id))
  if(!friend||!available(w,friend.id)||cold(w,p.id,friend.id)||w.tick-friend.lastCoop<2)return null
  const odds=.38+Math.min(.23,(w.tick-q.next)/480)+(q.author!==p.id ? .082 : 0)+clamp(score(w,q.a,q.b)/400,-.11,.135)
  return rand(w,'same-table',p.id,q.id)<odds?friend:null
}

export function pickPastime(w,p,guest,due){
  if(!w.circle?.on)return
  const a=p.id,b=guest.id,m=target(w)
  if(cold(w,a,b)||p.n.food<32||p.n.rest<28)return
  const q=m.working.find(q=>same(q,a,b))
  const at={...w,at:w.at+TICK*(due-w.tick)}
  if(q){
    const v=customs[q.k]
    if(!canTry(w,q)||!station(at,v.place).open)return
    return {q,verb:v.steps[q.visits.length][0],place:v.place,f:v.field,why:q.visits.length?'上次还留了一半，想和'+name(w,b)+'接着做。':'上次没赶上，想约在原来的地方。'}
  }
  // Shared corners are rare enough to leave room for unrelated invitations.
  if(m.working.length>=5||m.working.some(q=>has(q,a)||has(q,b))||score(w,a,b)<8)return
  const past=m.pages.slice().reverse()
  if(past.some(t=>same(t,a,b)&&w.day-t.dayEnd<10))return
  const record=pair(w,a,b).log.findLast(e=>e.delta>=0&&starters.has(e.type)&&w.tick-e.tick>=3)
  if(!record||m.begun&&rand(w,'old-corner',a,b)>.55)return
  const lead=p.memento&&p.memento.by>=w.tick?p.memento:guest.memento&&guest.memento.by>=w.tick?guest.memento:null
  const matches=[]
  for(const [k,v] of Object.entries(customs)){
     if(!station(at,v.place).open||m.working.some(q=>q.k===k))continue
     if(past.some(q=>q.k===k&&(q.until>w.tick||w.day-q.dayEnd<6)))continue
     const aSeen=past.filter(q=>has(q,a)).slice(0,2).some(q=>q.k===k)
     const bSeen=past.filter(q=>has(q,b)).slice(0,2).some(q=>q.k===k)
     const shared=lead&&lead.k!==k&&customs[lead.k].field===v.field
     const value=attune(w,p,v)+attune(w,guest,v)+rand(w,'tiny-club',a,b,k)*17
       -(aSeen?19:0)-(bSeen?19:0)+Number(!m.played[k])*7+(shared?26:0)
     matches.push({v,k,value,shared})
  }
  const win=matches.sort((l,r)=>r.value-l.value)[0]
  if(!win)return
  const {v,k,shared}=win
  const first={id:w.eid+1,k,a,b,cause:record.id,day:w.day,started:w.tick,visits:[],tries:[],misses:0,
     until:w.tick+48*13,art:Math.floor(rand(w,'color-of-the-table',a,b,k)*65536)}
  if(shared){first.via=lead.id;first.from=lead.k;first.reader=lead.who}
  const why=(shared?name(w,lead.who)+'惦记着前几天见过的「'+customs[lead.k].name+'」。':'')+v.hook
  return {q:first,verb:v.steps[0][0],place:v.place,f:v.field,why,new:true}
}
export function takeSeat(w,proposal,a,e){
  const q=proposal.q,m=target(w)
  if(proposal.new){
    q.id=e.id
    m.working.push(q);m.begun++
    if(q.via){
      m.shared++
      delete w.people[q.reader].memento
    }
  }
  q.author=a;q.offer=e.id;q.attempted=w.day;q.last=e.id
  q.tries.push({book:e.id,day:w.day,a})
}
export const tableOf=(w,r)=>r.corner?w.corners?.working.find(q=>q.id===r.corner&&q.offer===r.id):null
export function sceneLine(w,q){
  const v=customs[q.k],step=q.visits.length
  const reply=step===1?q.a:q.b
  const [,words,sight]=v.steps[step]
  const story=name(w,reply)+'说「'+words+'」'+sight
  return {story,why:step?'两人约在老地方，接着上次的进度。':v.hook,
    impact:step===2?'「'+v.name+'」留在'+places[v.place].name+'。接下来几天，路过的街坊也能看见。':'留到下一次都腾得出时间再继续。',
    part:{k:q.k,id:q.id,n:step,art:q.art,reply}}
}
function finish(w,q,met){
  const c=w.corners
  q.dayEnd=w.day;q.until=w.tick+(met?48*6:0)
  if(met){
    c.finished++
    c.windows[q.k]=q.id;c.latest=q.id
    c.played[q.k]=(c.played[q.k]||0)+1
    q.done=q.last
    for(const i of participants(q)){
      const p=w.people[i],f=customs[q.k].field
      p.spark[f]=clamp((p.spark[f]||0)+7,0,60)
    }
  }else{c.letGo++;q.setAside=w.day}
  c.working=c.working.filter(a=>a!==q)
  c.pages.push(q)
  if(c.pages.length>16){
    const n=c.pages.findIndex(t=>!inWindow(w,t))
    c.pages.splice(n<0?0:n,1)
  }
}
export function collectStep(w,q,e,met){
  const a=q.tries.at(-1)
  a.result=e.id;a.met=met
  q.last=e.id;q.offer=null;q.next=w.tick+(met?38:22)
  if(met){
    q.visits.push({id:e.id,day:w.day,tick:w.tick,sky:w.sky})
    if(q.visits.length===3)finish(w,q,true)
  }else{
    q.misses++
    if(q.misses>=3)finish(w,q,false)
  }
}
function stopForALook(j,q){
  const w=j.w,v=customs[q.k]
  if(q.readerEvent||w.tick<q.visits[2].tick+4||!station(w,v.place).open)return
  const visitor=w.people.filter(p=>!has(q,p.id)&&p.place===v.place&&available(w,p.id)&&p.lastCoop<w.tick&&
      ['stroll','wait','rest'].includes(p.action)&&(!p.memento||p.memento.by<w.tick)&&!p.project)
    .sort((l,r)=>attune(w,r,v)-attune(w,l,v))[0]
  if(!visitor||noise(w.seed,'passing',visitor.id,w.tick,q.id)>.31+cast[visitor.id].curious*.005)return
  const who=visitor.id
  const e=j.emit('cornerLook',[who],v.place,name(w,who)+'停下来看「'+v.name+'」',
    v.trace+'底下留了'+circle(w,q)+'的名字。','正好走到这里，有空停一停。',
    '也许下次约人见面，就会从这里借一点主意。',{prev:[q.done],field:v.field,weight:5,scenelet:{k:q.k,id:q.id,n:3,art:q.art}})
  visitor.memento={id:e.id,who,k:q.k,by:w.tick+48*10}
  visitor.spark[v.field]=clamp((visitor.spark[v.field]||0)+4,0,60)
  q.readerEvent=e.id;q.guest=who;q.last=e.id;q.lastSky=w.sky
  w.corners.witnesses++
}
export function cornerStep(j){
  const w=j.w,m=w.corners
  if(!w.circle?.on||!m)return
  for(const q of m.working.slice()){
    if(!q.offer&&w.tick>=q.until)finish(w,q,false)
  }
  for(const [k,id]of Object.entries(m.windows)){
    const q=m.pages.find(t=>t.id===id)
    if(!q||!inWindow(w,q)){delete m.windows[k];continue}
    stopForALook(j,q)
  }
  for(const p of w.people)if(p.memento&&w.tick>p.memento.by)delete p.memento
}
export function* cornerPins(w){
  if(!w.corners)return
  for(const q of cornerPages(w)){
    yield q.cause;yield q.via;yield q.readerEvent
    for(const p of q.tries){yield p.book;yield p.result}
  }
  for(const p of w.people)yield p.memento?.id
}
export function auditCorners(w,issues){
 const m=w.corners
 if(!m)return
 const all=m.working.flatMap(participants)
 if(m.pages.length>16||m.working.length>5||new Set(all).size!==all.length||m.working.length+m.letGo+m.finished!==m.begun||m.witnesses>m.finished||m.shared>m.witnesses)issues.push('corner totals')
 for(const q of cornerPages(w)){
   if(!customs[q.k]||q.a===q.b||!w.people[q.a]||!w.people[q.b]||q.tries.length>6||q.misses>3||q.cause>=q.id)issues.push('corner pair')
   if(q.visits.some((p,i)=>p.id<=q.id||i&&q.visits[i-1].day>=p.day)||q.tries.some(t=>t.result&&t.result<=t.book))issues.push('corner dates')
   if((!!q.done)!==(q.visits.length===3)||q.readerEvent&&(!q.done||q.readerEvent<=q.done||has(q,q.guest)))issues.push('corner result')
   if(q.offer&&!w.promises.some(r=>r.id===q.offer&&r.corner===q.id&&same(q,r.a,r.b)))issues.push('corner booking')
 }
}
