// Slow changes outside the house, once *both* halves of a real exchange
// have finished. The emblem is an interpretation of existing events. It
// neither creates a new craft in inventory nor advances the event counter.
import {hour} from '../common.mjs'
import {threads} from '../../web/port/pegs.js'
import {skies,objects,placesByPort,storedLetter} from '../../web/port/omens.js'
import {windReading} from '../../web/port/roofwind.js'
import {ideaOf} from '../../web/port/handmarks.js'

const days=48, change=14*days, interval=12*days
const readiness=m=>Math.max(m.returned.tick,m.habit.tick)
const inTheYard=new Set(['stroll','home','wait','rest','practice'])

export function tendRoof(w){
  const s=w.hands,p=w.people[0]
  if(!s||p.place!=='home'||!inTheYard.has(p.action)||p.project||p.n.rest<24||p.n.food<24)return
  const clock=hour(w.at,w.tz)
  if(clock<8||clock>=19.5||w.sky==='wind'||w.sky==='rain'||w.sky==='snow')return
  const last=s.ridges?.at(-1)
  if(last&&w.tick-last.tick<change)return
  const options=s.pages.filter(m=>m.returned&&m.habit&&readiness(m)>(last?.tick??-1)&&
    readiness(m)<w.tick&&w.tick-readiness(m)<=days*35&&
    (last?.k!==m.k||!!last.otherWay!==!!m.otherWay))
  if(!options.length)return
  // Give a different craft a slight advantage over another very recent
  // repetition. Ties go to the most recently heard voice.
  const score=m=>readiness(m)+Math.max(m.ridge?6:0,last&&m.field!==last.field?4:0)*days
  const m=options.sort((a,b)=>score(b)-score(a)||b.returned.id-a.returned.id)[0]
  const {id,k,field,who,otherWay}=m
  ;(s.ridges??=[]).push({id,k,field,who,otherWay:!!otherWay,tick:w.tick,at:w.at,day:w.day,
    sky:w.sky,wind:windReading(w),action:p.action,practice:m.habit.id,news:m.returned.id})
  if(s.ridges.length>4)s.ridges.shift()
  if(s.ridgePages)s.ridgePages=s.ridgePages.filter(t=>s.ridges.some(r=>r.id===t.id))
}
export function saveRoofPage(s,m){
  if(s.ridges?.some(r=>r.id===m.id))(s.ridgePages??=[]).push(m)
}

const couriers={
  mail:'邮差认出屋脊上的花样，绕了个弯，把信留在窗下。',
  chute:'放纸鸢的人认出了屋脊上的花样，松了松线。纸包轻轻落在门外。',
  owl:'夜鸟认出熟悉的花样，掠过屋脊，把爪里的东西留在窗台边。'
}
// Only unscheduled public dispatches can be rerouted. Calendars, direct
// conversation, local weather and ground / water deliveries keep their place.
export function detour(w,field,carrier){
  const s=w.hands,r=s?.ridges?.at(-1)
  if(!r||r.field!==field||!Object.hasOwn(couriers,carrier)||r.tick>=w.tick||
    w.tick-(s.lastPost??-interval)<interval)return
  const point=skies[carrier][2],stamp=ideaOf(r).feature
  return {r,point,scene:couriers[carrier],why:'本来要去'+placesByPort[point]+'。第'+r.day+
    '天，'+w.name+'家屋顶换上了'+stamp+'，正好和这件来物是同一门手艺。'}
}
export function noteDetour(w,d,t){
  const {r,point}=t
  d.ridge={id:r.id,k:r.k,who:r.who,otherWay:r.otherWay,day:r.day,via:point,practice:r.practice,news:r.news}
  r.letter=d.id
  w.hands.lastPost=w.tick
}
export function checkRoof(w,errors){
  const s=w.hands
  if(!s?.ridges)return
  const all=threads(w),ids=new Set(s.ridges.map(r=>r.id))
  if(ids.size!==s.ridges.length||ids.size>4||s.ridgePages?.length>4||s.ridgePages?.some(m=>!ids.has(m.id)))errors.push('roof album')
  for(const [i,r] of s.ridges.entries()){
    const m=all.find(p=>p.id===r.id),prior=s.ridges[i-1]
    if(!m||m.returned?.id!==r.news||m.habit?.id!==r.practice||m.field!==r.field||
      m.who!==r.who||m.k!==r.k||!!m.otherWay!==r.otherWay||readiness(m)>=r.tick||r.tick>w.tick||
      prior&&(r.tick-prior.tick<change||readiness(m)<=prior.tick)||!inTheYard.has(r.action))errors.push('roof mark '+r.id)
    if(r.letter){
      const d=storedLetter(w,r.letter)
      if(d?.ridge?.id!==r.id||d.place!=='home'||d.tick<=r.tick||objects[d.k].field!==m?.field)errors.push('roof letter '+r.id)
    }
  }
}
