// A finished, uncommitted item, two different sources and two people.
// The ordinary order / market / sale code still owns the ONLY physical lot.
// Nothing in this file advances the clock, changes stock or adds a turn.
import {recipes,cast} from './catalog.mjs'
import {available} from './kinship.mjs'
import {threads} from '../../web/port/pegs.js'

const duration=48
const retain=5
const ref=e=>({id:e.id,day:e.day,at:e.at,tick:e.tick,place:e.place,...(e.outfit?{look:e.outfit}:{})})
const exchanged=m=>m.habit&&m.returned&&m.answer
export const baskets=w=>w.hands?.parcels||[]
const needed=(s,m)=>s.parcels?.some(r=>m.id===r.a||m.id===r.b)
export function fileWrapper(s,m){
  if(needed(s,m))(s.wrappers??=[]).push(m)
}

// A parcel can change *whom to share with*, never the earlier choice to
// start that piece of work. Compare to the identical buyer pool at sale.
export function returnTo(w,p,q,g,pool,prior){
  const s=w.hands
  if(p.id||!s||q.order||w.edition!==4||!w.tidings||p.coins<Math.max(12,2*q.cost+5)||
    p.n.rest<22||p.n.food<28||p.bag.some(t=>t.key===g.id))return
  const sent=baskets(w)
  if(sent.length&&(w.tick-sent.at(-1).tick<duration*18||sent.some(t=>t.key===g.id&&t.day>w.day-70)))return
  const older=threads(w)
  const newPaper=s.pages.findLast(m=>m.key===g.id&&exchanged(m)&&m.habit.tick<q.start&&m.returned.tick<q.start&&
    (m.pause||0)<=w.tick&&w.day-m.returned.day<=42&&(!q.imprint||q.imprint===m.id)&&
    !sent.some(t=>t.b===m.id))
  if(!newPaper)return
  const b=newPaper,eligible=[]
  for(const a of older){
    if(a.who===b.who||a.k===b.k||a.key===b.key||a.source===b.source||!exchanged(a)||
      Math.max(a.habit.tick,a.returned.tick)>=b.tick||
      w.day-Math.max(a.habit.day,a.returned.day)<28||a.pause>w.tick)continue
    if(prior.type==='share'&&prior.who===a.who||sent.some(t=>t.a===a.id||t.who===a.who&&t.day>w.day-92))continue
    const t=pool.find(x=>x.id===a.who)
    if(!t||t.action==='sleep'||!available(w,t.id)||t.lastCoop===w.tick||w.ties[t.id]?.value<6)continue
    if(t.project?.key===g.id||t.books.some(v=>v.from===0&&v.item===g.id))continue
    // Prefer the person for whom the craft is new, then the oldest debt.
    eligible.push({a,b,to:t,prior,novel:!t.study?.works?.[g.id]})
  }
  return eligible.sort((x,y)=>+y.novel-+x.novel||x.a.id-y.a.id)[0]
}

export function tieRibbon(w,q,lot,pick,e){
  const {a,b,to,prior,novel}=pick
  const s=w.hands
  const row={...ref(e),a:a.id,b:b.id,who:to.id,teacher:b.who,key:b.key,from:q.first,work:q.last,novel,prior}
  if(recipes[b.key].food)lot.parcel=e.id
  const sent=s.parcels??=[]
  sent.push(row)
  // A retired sheet can be present only because its pattern is still on
  // the roof. Keep it with the parcel before the next emblem replaces it.
  if(s.ridgePages?.some(t=>t.id===a.id)&&!s.wrappers?.some(t=>t.id===a.id))fileWrapper(s,a)
  if(sent.length>retain){
    sent.shift()
    if(s.wrappers)s.wrappers=s.wrappers.filter(m=>needed(s,m))
  }
}

export function taste(w,p,lot,e){
  if(!lot?.parcel)return
  const gift=baskets(w).find(x=>x.id===lot.parcel)
  if(gift&&gift.key===lot.key&&gift.who===p.id&&!gift.tasted)gift.tasted=ref(e)
}

// The receiver may want to reproduce an idea after actually tasting that
// parcel or living with it on the shelf. Only break a *close* decision.
// No bonus stacks on another teacher, a commitment or a direct suggestion.
export function considerParcel(w,p,list,otherMethods){
  if(!p.id||p.idea&&p.idea.until>=w.tick||list[0].order||list[0].trace)return
  const gift=baskets(w).findLast(x=>x.who===p.id)
  if(!gift||otherMethods?.has(gift.key)||gift.attempt||w.tick-gift.tick>duration*9)return
  const food=recipes[gift.key].food
  const source=food?gift.tasted:p.books.some(b=>b.id===gift.id)?gift:null
  if(!source||w.tick-source.tick<5||w.tick-source.tick>5*duration||w.ties[p.id]?.value<2)return
  const first=list[0],m=list.find(t=>t.key===gift.key)
  if(!m||m===first||m.trace||m.order||m.letter||first.letter)return
  const gain=(gift.novel?13:9)-Math.floor((w.tick-source.tick)/duration)
  const gap=first.value-m.value
  if(gap>=gain)return
  m.value+=gain
  m.why=w.name+'送来的'+recipes[m.key].name+'，我想亲手试一次。'
  m.prev=[source.id,gift.id,...m.prev]
  m.parcel={id:gift.id,other:first.key,gap:+gap.toFixed(3),gain}
  list.sort((a,b)=>b.value-a.value)
}
export function beginCopy(w,p,choice,e){
  const gift=choice&&baskets(w).find(t=>t.id===choice.id&&t.who===p.id&&t.key===e.item)
  if(!gift||gift.attempt)return
  const {other,gap,gain}=choice
  gift.attempt={...ref(e),other,gap,gain,decisive:true}
  p.project.parcel=gift.id
}
export function finishCopy(w,p,e){
  if(!p.project?.parcel)return
  const gift=baskets(w).find(t=>t.id===p.project.parcel)
  if(!gift||gift.who!==p.id||gift.key!==e.item||gift.attempt?.id!==p.project.first||!e.prev.includes(p.project.first))return
  gift.tried=ref(e)
}
// The public handover connects three people across time. The original
// maker isn't at that meeting, and the recipient's own result stays private
// until an in-person conversation with the protagonist.
export function cameBack(w,who,met){
  const gift=baskets(w).findLast(t=>t.who===who&&t.tried&&!t.told)
  if(!gift||gift.tried.tick+3>w.tick||w.tick-gift.tried.tick>duration*28||w.hands.noteBack||
    w.hands.notice||w.hands.folding||w.tick-w.hands.lastReply<32)return false
  w.hands.noteBack={id:gift.id,met}
  return true
}
export function hearBack(j){
  const w=j.w,s=w.hands,q=s?.noteBack
  if(!q)return
  delete s.noteBack
  const r=baskets(w).find(t=>t.id===q.id)
  if(!r?.tried||r.told||s.next||s.notice||s.folding)return
  const who=cast[r.who].name,g=recipes[r.key],other=recipes[r.attempt.other]
  const e=j.emit('handParcel',[0,r.who],q.met.place,who+'照着回礼做了一回',
    '“上次你带来的'+g.name+'，我也做出来啦。”'+who+'总算遇到'+w.name+'，把这件事说了出来。',
    '当时'+who+'原本更想动手做'+other.name+'，后来想起那份回礼，先试了'+g.name+'。',
    '送出去的东西，在另一双手里又做了一回。',{field:g.field,item:g.id,prev:[q.met.id,r.tried.id,r.attempt.id,r.id],weight:7})
  r.told={...ref(e),met:q.met}
  s.lastReply=w.tick
}

export function parcelPins(w){
  return baskets(w).flatMap(r=>[r.id,r.a,r.b,r.work,r.from,r.tasted?.id,r.attempt?.id,r.tried?.id,r.told?.met.id,r.told?.id]).filter(Boolean)
}
export function checkParcels(w,errors){
  const s=w.hands,all=threads(w),sent=baskets(w)
  if(!sent.length&&!s.wrappers?.length)return
  if(sent.length>retain||s.wrappers?.length>retain*2||s.wrappers?.some(m=>!needed(s,m)))errors.push('parcel shelf')
  for(const [i,r] of sent.entries()){
    const a=all.find(t=>t.id===r.a),b=all.find(t=>t.id===r.b)
    const food=recipes[r.key]?.food
    if(!a||!b||!exchanged(a)||!exchanged(b)||a.who===b.who||a.source===b.source||a.k===b.k||
        a.who!==r.who||b.who!==r.teacher||b.key!==r.key||r.who===r.teacher||
        r.prior.type==='share'&&r.prior.who===r.who||i&&r.tick-sent[i-1].tick<duration*18||
        Math.max(a.returned.id,a.habit.id)>=b.id||Math.max(b.returned.id,b.habit.id)>=r.from||
        !(r.from<r.work&&r.work<r.id&&r.id<=w.eid)||
        r.tasted&&(!food||r.tasted.id<=r.id)||
        r.attempt&&(food&&!r.tasted||r.attempt.id<=(r.tasted?.id||r.id)||r.attempt.other===r.key||
          r.attempt.gap>r.attempt.gain+.001||!r.attempt.decisive)||
        r.tried&&(!r.attempt||r.tried.id<=r.attempt.id)||
        r.told&&(!r.tried||r.told.met.id<=r.tried.id||r.told.met.id>=r.told.id||r.told.tick!==r.told.met.tick))errors.push('return parcel '+r.id)
  }
}
