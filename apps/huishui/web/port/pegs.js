// The two households can be on different pages of the same exchange.
// Display only actual repeat work here, and actual completions next door.
// Old room snapshots must never acquire a card from the future.
export function shelfFor(w,i=0){
  const s=w?.hands
  if(!s)return []
  if(i===0)return s.pages.filter(m=>m.habit&&m.id===s.shelf[m.field]).sort((a,b)=>a.habit.id-b.habit.id)
  return s.pages.filter(m=>m.who===i&&m.answer).sort((a,b)=>a.answer.id-b.answer.id).slice(-4)
}
// Retired sheets can be read or remembered when choosing a recipient.
// They are not candidates in the day-to-day craft ranking.
export function threads(w){
  const older=w?.identity?.wishes?.filter(q=>q.folded&&q.folded.id===q.habit?.id).map(q=>q.folded)||[]
  const current=w?.hands?.pages||[]
  const kept=w?.hands?.kept||[]
  const wrappers=w?.hands?.wrappers||[]
  const roof=w?.hands?.ridgePages||[]
  if(!older.length&&!kept.length&&!wrappers.length&&!roof.length)return current
  const unique=new Map([...roof,...wrappers,...kept,...older,...current].map(t=>[t.id,t]))
  return [...unique.values()].sort((a,b)=>a.id-b.id)
}
// One event-backed sample per recipe. Starter interests are not work.
export function editions(h){
  const hands=[],seen=new Set()
  for(let i=(h?.proof?.length||0)-1;i>=0&&hands.length<3;i--){
    const m=h.proof[i]
    if(!Number.isInteger(m.id)||!m.k||seen.has(m.k))continue
    seen.add(m.k);hands.push(m)
  }
  // Shelf positions read left to right, oldest to newest.
  return hands.reverse()
}
export const peg=(m,i)=>i?'answer.'+m.id:m.id
export const visit=(w,m,i)=>shelfFor(w,i).some(p=>m.id===p.id)
// Links in spoken answers are derived from facts that have a corresponding
// page. A speaker's private attempt is not relabelled as the friend's memory.
export function parcelFor(w,m,all=threads(w)){
  const r=w?.hands?.parcels?.find(t=>t.b===m.id)
  if(!r)return
  const a=all.find(t=>t.id===r.a)
  if(a?.who===r.who&&m.who===r.teacher&&a.who!==m.who)return {r,a,b:m}
}

export function pageFor(w,id){
  if(!id||!w?.hands)return
  for(const r of w.hands.parcels||[]){
    for(const [f,part]of [[r,'parcel'],[r.tasted,'taste'],[r.tried,'copied'],[r.told,'told']])
      if(f?.id===id)return part+'.'+r.b
  }
  for(const m of threads(w)){
    if(m.id===id)return 'meet.'+m.id
    for(const [fact,stage]of [[m.first,'try'],[m.habit,'again'],[m.answer,'answer'],[m.reply,'reply'],
      [m.returned,'returned'],[m.branch,'branch'],[m.fold,'fold'],[m.worn,'worn'],[m.noticed,'noticed'],
      [m.invite,'invite'],[m.stock,'stock'],[m.market,'market']])if(fact?.id===id)return stage+'.'+m.id
  }
  const old=w.identity.wishes.find(q=>q.id===id&&q.habit)
  if(old)return 'wish.'+old.habit.id
}
export function newsOf(w){
  const items=[]
  for(const m of w.hands?.pages||[]){
    const data=(a,stage)=>{if(a)items.push({at:a,m,stage})}
    data(m.habit,'again')
    data(m.fold,'fold')
    data(m.returned,'returned')
    data(m.branch,'branch')
    data(m.market,'market')
    data(m.noticed,'noticed')
  }
  const all=threads(w)
  for(const r of w?.hands?.parcels||[]){
    const m=all.find(t=>t.id===r.b)
    if(!m)continue
    items.push({m,at:r,stage:'parcel'})
    if(r.told)items.push({m,at:r.told,stage:'told'})
  }
  return items.sort((a,b)=>b.at.id-a.at.id)
}
