// A market invitation has to grow out of both participants' own work.
// A spectator seeing a finished piece next door cannot cause a booking.
import {ideaOf} from '../../web/port/handmarks.js'
import {threads} from '../../web/port/pegs.js'
import {wearing} from './role-choices.mjs'
import {cast,recipes} from './catalog.mjs'
import {feeling,available} from './kinship.mjs'

const when=e=>({id:e.id,at:e.at,tick:e.tick,place:e.place,day:e.day,look:e.outfit})
const find=(w,i)=>w.hands?.pages.find(p=>p.id===i)
const mood=(w,i,a)=>w.circle?.on?feeling(w,i,a):null

// One lesson, one proposal. Most openings still use the regular rota.
// After a recent guest spot a busier week or cold lead can turn it down.
export function volunteer(w,regular){
  const z=w.markets
  if(w.edition!==4||!w.hands||!z?.issues||!available(w,0))return
  const p=w.people[0],wanted=p.idea?.until>=w.tick&&p.idea.field
  const recent=z.kept.slice(-4).filter(q=>q.shared)
  if(recent.length>=2)return
  let best=null,high=-Infinity
  for(const m of w.hands.pages){
    const who=m.who
    if(!m.habit||!m.returned||m.invite||!m.answer||!m.reply||m.pause>w.tick||!available(w,who))continue
    if(wanted&&wanted!==m.field)continue
    const elapsed=w.day-Math.max(m.returned.day,m.habit.day)
    const other=w.people[who]
    const tie=w.ties[who]?.value??0
    const mine=mood(w,0,who),their=mood(w,who,0)
    if(elapsed<0||elapsed>18||tie<0||mine?.grudge||their?.grudge)continue
    if(other.idea?.until>=w.tick&&other.idea.field&&other.idea.field!==m.field)continue
    const taste=(other.focus===m.field?3:0)+(p.focus===m.field?3:0)
    const current=m.noticed&&w.day-m.noticed.day<=7
    if(!taste&&!current&&regular!==m.field&&!other.prev.slice(-2).includes(m.key))continue
    if(z.last?.shared&&(z.last.friend===who||z.last.field===m.field))continue
    const strength=Math.min(4,tie/9)+Math.min(4,(mine?.trust||0)+(their?.trust||0))
    const work=Number(!!other.project)+Number(!!p.project)
    const score=taste+strength-elapsed*.71+(regular===m.field?2:0)+(current?6:0)-
      (z.last?.friend===who?3:0)-(z.last?.shared?5:0)-(w.sky==='wind'?2:0)-work
    if(score>=1&&score>high){high=score;best=m}
  }
  return best
}
export function invite(w,m,regular,usual,booth){
  const actor=cast[m.who].name
  const why=actor+'和'+w.name+'都亲手做过'+recipes[m.key].name+'，又见面聊过做法。'
  const idea=ideaOf(m)
  return {
    who:m.who,field:m.field,feature:idea.feature,
    story:'“还记得'+idea.feature+'吗？把它画在咱俩的招牌上吧。”周六九点，约在三色集市见。',
    title:actor+'想一起开'+booth.title,why,
    shared:{id:m.id,k:m.k,otherWay:m.otherWay,key:m.key,feature:idea.feature,
      usual:{field:regular,friend:usual},returned:m.returned.id,repeat:m.habit.id},
    prev:[m.returned.id,m.habit.id,m.noticed?.id]
  }
}
export function bookPair(m,t,e){
  m.invite={...when(e),date:t.at,due:t.due,title:t.title,usual:t.shared.usual,issue:t.issue}
}
// Preference competes with orders, supplies and remembered techniques.
// Works in either direction. Fresh soup produced too early won't keep.
export function forSaturday(w,t,p,g){
  if(t?.shared?.key!==g.id||t.reserve||t.outcome||p.id&&p.id!==t.friend)return false
  if(p.idea?.until>=w.tick&&(p.idea.field||p.idea.recipe))return false
  const lead=t.due-w.tick
  return lead>1&&lead<=Math.min(g.life?g.life*2+3:42,42)
}
export function setAside(w,t,q,e){
  const m=find(w,t.shared?.id)
  if(m?.invite?.id!==t.id)return
  m.stock={...when(e),by:t.reserve.by,key:t.reserve.lot.key,work:q.last,sketch:q.first}
}
export function closeFair(w,t,e){
  const m=find(w,t.shared?.id)
  if(m?.invite?.id!==t.id)return
  const {origin,result,weather}=t.outcome
  m.market={...when(e),result,origin,weather,sign:t.sign.id,custom:!!t.sign.user,wait:t.wait?.by}
}
export function markWear(w,q,e){
  if(!q?.habit)return
  const m=threads(w).find(m=>m.id===q.habit.id)
  if(m&&!m.worn)m.worn=when(e)
}
export function notice(w,e,who){
  const s=w.hands
  if(!s||s.notice||!e.actors.includes(0))return
  const q=wearing(w.identity)
  if(q?.habit?.who!==who)return
  const m=threads(w).find(t=>t.id===q.habit.id)
  if(!m?.worn||m.noticed||m.pause>w.tick||m.worn.id>=e.id)return
  s.notice={id:m.id,met:when(e)}
}
export function recognize(j){
  const w=j.w,s=w.hands,rec=s?.notice
  if(!rec)return
  delete s.notice
  const m=threads(w).find(t=>t.id===rec.id)
  if(!m||m.noticed||m.worn.look!==w.identity.wear)return
  const q=w.identity.changes.at(-1)
  if(!q||q.look!==m.worn.look||wearing(w.identity)?.habit?.id!==m.id)return
  const who=cast[m.who].name,idea=ideaOf(m)
  const e=j.emit('handNotice',[0,m.who],rec.met.place,who+'认出了衣角的'+idea.feature,
    '“等一下！”'+who+'用手指在空中比画了一遍。“这不就是咱们那天说起的'+recipes[m.key].name+'吗？”',
    '穿上这身后，两个人又当面说起话来。','这回，旧日的合作者也见到了衣服上的记号。',
    {prev:[rec.met.id,q.id,m.worn.id,m.id],field:m.field,item:m.key,weight:6})
  m.noticed={...when(e),met:rec.met,change:q.id}
}
export function sharedPins(m){
  return [m.invite?.id,m.stock?.id,m.stock?.sketch,m.stock?.work,m.market?.id,m.market?.sign,
    m.worn?.id,m.worn?.wish,m.noticed?.id,m.noticed?.met?.id,m.noticed?.change]
}
export function checkShared(w,m,errors){
  const t=m.invite,e=m.market,c=m.stock,r=m.noticed
  if(t&&(!m.habit||!m.returned||m.habit.id>=t.id||m.returned.id>=t.id||
    !e&&w.markets.current.id!==t.id))errors.push('booked '+m.id)
  if(c&&(!t||c.id<=t.id||![0,m.who].includes(c.by)||c.id<=c.work||
    recipes[c.key]?.field!==m.field))errors.push('stock '+m.id)
  if(e&&(!t||e.id<=t.id||e.tick<t.due||!!c!==['quiet','sold'].includes(e.result)&&e.result!=='missed'||
    c&&c.id>=e.id))errors.push('market '+m.id)
  const receipt=m.worn
  const archived=receipt?.wish>m.habit?.id&&receipt.wish<receipt.id&&receipt.pattern===m.habit.id&&
    w.identity.changes.some(t=>t.id===receipt.id&&t.look===receipt.look&&t.wish===receipt.wish)
  const historical=receipt?.wish>m.habit?.id&&receipt.wish<receipt.id&&receipt.pattern===m.habit.id&&
    w.identity.changes[0]?.id>receipt.id&&w.identity.collection.includes(receipt.look)
  if(receipt&&!archived&&!historical&&!w.identity.wishes.some(q=>q.habit?.id===m.id&&q.status==='worn'&&q.look===receipt.look&&q.id<receipt.id))
    errors.push('outfit '+m.id)
  if(r&&(!m.worn||r.change<m.worn.id||r.met.id<=r.change||r.id<=r.met.id||r.look!==m.worn.look))
    errors.push('seen '+m.id)
}
