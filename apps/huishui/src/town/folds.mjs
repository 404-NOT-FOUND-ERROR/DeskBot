// Preserve one first mutual success and one eventual joint piece per friend.
// These are readings of life events, not craft inventory, turns or bonuses.
import {cast} from './catalog.mjs'
import {models,diptych} from '../../web/port/folds.js'
import {threads} from '../../web/port/pegs.js'
import {ideaOf} from '../../web/port/handmarks.js'

export function bindFirst(w){
  const s=w.hands
  for(const m of s.pages)if(m.returned&&m.habit){
    const shelf=s.firsts??={}
    shelf[m.who]??=m.id
  }
}
export function preserve(w,m){
  const s=w.hands
  if(!m.fold&&s.firsts?.[m.who]!==m.id)return false
  ;(s.kept??=[]).push(m)
  return true
}
export function foldVisit(w,who,met){
  const s=w.hands
  if(!s?.firsts?.[who]||s.folding||s.made?.[who]||s.notice||w.tick-(s.foldTick??-2000)<48*12)return
  const a=threads(w).find(q=>q.id===s.firsts[who])
  if(!a?.habit||!a.returned)return
  const past=Math.max(a.habit.tick,a.returned.tick)
  // Another three weeks, different material, both tried it and met again.
  // A task, a letter alone or silently completing a job cannot do this.
  const b=s.pages.findLast(m=>m.who===who&&m.k!==a.k&&m.habit&&m.returned&&
    m.tick-past>=48*21&&(m.pause||0)<=w.tick&&
    w.tick-Math.max(m.habit.tick,m.returned.tick)>=8&&
    w.tick-Math.max(m.habit.tick,m.returned.tick)<=48*23)
  if(b)s.folding={a:a.id,b:b.id,met}
}
export function foldPaper(j){
  const w=j.w,s=w.hands,q=s.folding
  if(!q)return
  delete s.folding
  if(s.next||s.notice)return
  const pages=threads(w)
  const a=pages.find(t=>t.id===q.a),b=s.pages.find(t=>t.id===q.b)
  if(!a||!b||b.fold||s.made?.[b.who])return
  const who=cast[b.who].name,then=ideaOf(a).feature,now=ideaOf(b).feature
  const piece=models[b.field]
  const e=j.emit('handFold',[0,b.who],q.met.place,'一起折了'+piece.name,
    w.name+'还留着第'+a.habit.day+'天的'+then+'。'+who+'把新画的'+now+'也拿了出来。'+piece.turn,
    '两种做法他们都亲手试过，两回都当面聊过结果。',
    '两人在旧纸的空白处各描了一份。一人带走一件，挂在家里。',
    {prev:[q.met.id,a.habit.id,a.returned.id,b.habit.id,b.returned.id],weight:8,field:b.field})
  b.fold={id:e.id,at:e.at,day:e.day,tick:e.tick,met:q.met,place:e.place,look:e.outfit,old:a.id}
  ;(s.made??={})[b.who]=b.id
  s.foldTick=w.tick
}
export function checkCabinet(w,errors){
  const s=w.hands
  if(!s?.firsts)return
  const pages=threads(w),seen=new Set()
  for(const [id,i] of Object.entries(s.firsts)){
    const m=pages.find(t=>t.id===i)
    if(!m?.habit||!m.returned||m.who!==+id)errors.push('unshared first '+i)
  }
  for(const b of pages)if(b.fold){
    const q=diptych(w,b,pages)
    const {id,tick,met}=b.fold
    if(!q||seen.has(b.who)||s.firsts[b.who]!==q.a.id||s.made?.[b.who]!==b.id||
      !b.habit||!b.returned||b.tick-Math.max(q.a.habit.tick,q.a.returned.tick)<48*21||
      Math.max(b.habit.id,b.returned.id)>=met.id||met.id>=id||met.tick!==tick||id>w.eid)
      errors.push('mismatched keepsake '+id)
    seen.add(b.who)
  }
  if(Object.keys(s.made||{}).length!==seen.size||(s.kept?.length||0)>2*(w.people.length-1))errors.push('keepsake shelf')
}
