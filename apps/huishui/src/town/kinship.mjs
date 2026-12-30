// Two memories for each household pair. They live with the calendar, not
// the camera. Never invent a reason for an old aggregate friendship score.
import {cap,clamp,noise} from '../common.mjs'
import {cast} from './catalog.mjs'
const key=(a,b)=>Math.min(a,b)*100+Math.max(a,b)
const name=(w,i)=>i===0?w.name:cast[i].name
const seat=()=>({trust:0,warmth:0,received:0,returned:0,kept:0,missed:0,madeUp:0})
export function initCircle(w,active=false,records=[]){
  if(w.circle)return w.circle
  const c=w.circle={version:1,on:!!active,since:w.tick,linked:active?w.tick:null,pairs:{},routes:[],trip:null,
    recent:[],seen:{},visits:w.people.map(()=>0),last:w.people.map(()=>-999),planned:0,completed:0,delayed:0,
    invitations:0,declined:0,introduced:0,returned:0,reunited:0,shared:0}
  for(const t of Object.values(w.ties))c.pairs[key(t.a,t.b)]={sides:[seat(),seat()],log:[]}
  let day=0
  for(const e of records){
    if(!e.bond&&!e.links)continue
    if(!day)day=e.day
    while(day<e.day&&day<w.day)cool(c,++day)
    recordMeeting(w,e,true)
  }
  if(day)for(let i=day+1;i<=w.day;i++)cool(c,i)
  return c
}
export const pair=(w,a,b)=>w.circle?.pairs[key(a,b)]
export const feeling=(w,a,b)=>pair(w,a,b)?.sides[Number(a>b)]
export const afield=p=>['depart','excursion','returning'].includes(p.action)
export const traveling=(w,i)=>!!(w.circle?.trip?.group?.includes(i)&&['travel','open','return'].includes(w.circle.trip.phase))
export const available=(w,i)=>!traveling(w,i)&&!afield(w.people[i])&&!(w.estates&&w.people[i].lastCoop===w.tick&&['pioneer','build','raise','host','stopBy','restoreHouse'].includes(w.people[i].action))
const age=(x,k)=>x>0?Math.max(x-k,0):Math.min(x+k,0)
function cool(c,day){
  for(const o of Object.values(c.pairs))for(const m of o.sides){
    m.warmth=age(m.warmth,m.warmth>=20?2:1)
    // Old trust fades slowly. Strong recent confidence needs recurring
    // evidence, so two busy co-workers need not end up unquestioning friends.
    const quiet=day-(o.log.at(-1)?.day||day)
    if(day%3===0||m.trust>24||m.trust>=15&&quiet>=2)m.trust=age(m.trust,1)
    if(m.grudge&&day-m.grudge.day>6)delete m.grudge
    if(m.regret&&day-m.regret.day>6)delete m.regret
    if(m.owe&&day-m.owe.day>10)delete m.owe
  }
}
export function coolCircle(w){
  if(w.circle)cool(w.circle,w.day)
}
const warmth=(m,n)=>m.warmth=clamp(m.warmth+n,-30,30)
const trust=(m,n)=>{
  // Routine work alone can earn basic trust. Only substantial reciprocal
  // gestures can deepen it. A missed commitment still counts in full.
  const bump=n===1&&m.trust>=15?0:n>=2&&m.trust>=24?Math.ceil(n*.55):n
  m.trust=clamp(m.trust+bump,-36,36)
}
const kindness=new Set(['share','help','gift'])
function impression(w,d,e,historical){
  const {a,b}=d,s=w.circle
  if(a===b||!Number.isInteger(a)||!Number.isInteger(b)||!e.actors.includes(a)||!e.actors.includes(b))return
  const t=pair(w,a,b)
  if(!t||t.log.at(-1)?.id===e.id)return
  const x=feeling(w,a,b),y=feeling(w,b,a)
  const {type,id,tick,day,field,place}=e
  const entry={id,tick,day,type,by:a,place,delta:d.d}
  if(field)entry.field=field
  if(e.item)entry.item=e.item
  if(e.episode)entry.k=e.episode
  if(e.scenelet){entry.corner=e.scenelet.id;entry.piece=e.scenelet.k;entry.act=e.scenelet.n}
  if(w.gardens&&Object.values(w.gardens.plots).some(m=>!m.joint&&((m.a===a&&m.b===b)||(m.a===b&&m.b===a))))entry.title=e.title
  const mark={id,tick,day,type}
  if(e.item)mark.item=e.item
  const old=[x.warmth,y.warmth,x.trust,y.trust]
  if(kindness.has(type)){
    warmth(x,1);warmth(y,type==='help'?4:6);trust(y,1)
    y.received++
    // Gifts cancel an earlier kindness first. They never force a return
    // gift, nor do they recursively create new debts in both directions.
    if(x.owe&&x.owe.tick<tick){
      entry.cause=x.owe.id;entry.kind='returned';x.returned++
      delete x.owe;s.returned++;trust(y,3)
    }else if(!y.owe&&(type!=='help'||noise(w.seed,'remember-the-errand',a,b,tick)<.26+cast[b].warmth*.0018))y.owe=mark
  }else if(type==='thanks'){
    entry.cause=x.owe?.id||e.prev[0]
    delete x.owe;x.returned++;s.returned++
    warmth(x,3);warmth(y,5);trust(y,3)
  }else if(type==='meet'||type==='excursion'||type==='promiseKept'){
    for(const m of [x,y]){
      warmth(m,type==='excursion'?5:3)
      trust(m,type==='meet'?5:3)
      if(type==='meet')m.kept++
      if(type==='excursion')m.trips=(m.trips||0)+1
      if(m.grudge?.type==='miss'||m.regret?.type==='miss'){
        entry.keptAgain=(m.grudge||m.regret).id
        delete m.grudge;delete m.regret
      }
    }
  }else if(type==='miss'){
    if(d.closed)entry.kind='weather'
    else if(d.arrived&&d.arrived[0]!==d.arrived[1]){
      const left=d.arrived[0]?x:y,absent=left===x?y:x
      entry.waited=left===x?a:b
      left.missed++;left.grudge=mark;absent.regret=mark
      trust(left,-11);warmth(left,-4);warmth(absent,-1)
    }else if(d.order){
      x.grudge=mark;y.regret=mark;entry.waited=a;x.missed++
      trust(x,-6);warmth(x,-2)
    }else entry.kind='unknown'
  }else if(type==='compete'){
    warmth(x,-5)
    if((!x.grudge||x.grudge.type==='compete')&&(d.d<=-6||noise(w.seed,'a-bit-annoyed',a,b,tick)<.364))x.grudge=mark
    // First in the queue is not at fault for the machine being occupied.
    if(x.grudge?.id===id)entry.kind='stung'
  }else if(type==='repair'){
    const note=x.regret||y.grudge||x.grudge||y.regret
    if(note)entry.cause=note.id
    for(const m of [x,y]){
      trust(m,m.grudge?4:1);warmth(m,4);m.madeUp++
      delete m.grudge;delete m.regret
    }
    s.reunited++
  }else if(type==='deliver'){trust(y,4);warmth(y,2);warmth(x,1)}
  else if(type==='offer'){warmth(y,2);warmth(x,1)}
  else if(type==='fair'&&d.d<0){warmth(y,-2);warmth(x,-2)}
  else if(type==='postTrip'){warmth(x,4);warmth(y,4);trust(x,2);trust(y,2)}
  else if(d.d>=0){
    const amount=type==='talk'?3:type==='project'||type==='fair'?2:1
    warmth(x,amount);warmth(y,amount)
    if(['trade','project','fair','hospitality','crossing','carpentry','openLot','openRoom','mended','mending'].includes(type)){trust(x,1);trust(y,1)}
  }
  entry.changes=[x.warmth,y.warmth,x.trust,y.trust].map((n,i)=>n-old[i])
  cap(t.log,entry,5)
  if(!t.first)t.first={id,day,type}
  if(!historical&&e.links)w.ties[key(a,b)].eid=id
  if(!historical&&(entry.cause||entry.keptAgain||type==='excursion'||type==='postTrip'||type==='miss'&&entry.waited!=null))
    cap(s.recent,{a,b,id,day,type,prev:entry.cause||entry.keptAgain||0},12)
}
export function recordMeeting(w,e,historical=false){
  if(!w.circle)return
  if(e.bond)impression(w,e.bond,e,historical)
  for(const d of e.links||[])impression(w,d,e,historical)
}
// A directed signal helps rank *available* partners. There is no friendship
// threshold for participation and no penalty for a weather cancellation.
export function inclination(w,a,b,purpose){
  if(!w.circle?.on||a===b)return 0
  const m=feeling(w,a,b)
  if(!m)return 0
  const asks=purpose==='ask'||purpose==='outing'
  const last=pair(w,a,b).log.at(-1)
  const cooling=last&&w.tick-last.tick<6
  const fold=w.gardens&&!m.grudge&&!cooling&&Object.values(w.gardens.plots).some(t=>!t.joint&&((t.a===a&&t.b===b)||(t.a===b&&t.b===a)))
  const t=w.ties[key(a,b)]
  return (fold?13:0)+m.trust*(asks?.691:.353)+m.warmth*.531+
    (m.owe?(purpose==='gift'?40:purpose==='help'?32:asks?5:9):0)-
    (m.grudge?(asks?19:8):0)-(cooling?23:0)+
    (t.count===0||w.tick-t.last>96?cast[a].curious*.239:0)
}
export function makeAmends(w,p){
  const c=w.circle
  if(!c?.on||!available(w,p.id)||p.n.food<39||p.n.rest<34||p.n.safe<25||p.lastCoop>=w.tick-2||p.chats>=3||
     w.tick-(p.lastCall??-96)<47||p.project?.wait>0)return
  const preferred=[]
  for(const q of w.people){
    if(q===p||!available(w,q.id)||q.action==='sleep'||q.lastCoop>=w.tick-1||q.n.food<23||q.n.rest<18)continue
    const m=feeling(w,p.id,q.id)
    const note=m.regret||(m.grudge?.type==='compete'?m.grudge:null)||m.owe
    if(!note||w.tick-note.tick<8||(!m.regret&&w.tick-note.tick<13))continue
    const repair=note!==m.owe
    const repeat=noise(w.seed,'knock',Math.floor(w.tick/2),p.id,q.id)
    if(repeat>(repair?.24:.057)+cast[p.id].warmth*.00077)continue
    if(!repair&&noise(w.seed,'chance-to-thank',p.id,note.tick)>.62+cast[p.id].warmth*.002)continue
    const title=repair?'和'+name(w,q.id)+'把话说开':'去给'+name(w,q.id)+'搭把手'
    const why=note.type==='compete'?'上回等工位心里有点急，想一起想个排班办法。':
      repair?'上次让'+name(w,q.id)+'等了，想当面说一声。':
      name(w,q.id)+(note.type==='help'?'上次帮过忙':'之前分了东西给我')+'，今天轮到我出点力。'
    preferred.push({id:'revisit',title,why,k:'social',value:Math.round(42+(repair?14:0)+cast[p.id].warmth*.191+
      (p.place===q.place?7:0)+Math.min(9,(w.tick-note.tick)*.18)-repeat*11),other:q.id,cause:note.id,repair})
  }
  return preferred.sort((a,b)=>b.value-a.value)[0]
}
export function* circlePins(w){
  if(!w.circle)return
  for(const v of Object.values(w.circle.pairs)){
    if(v.first)yield v.first.id
    for(const e of v.log){yield e.id;yield e.cause;yield e.keptAgain}
    for(const m of v.sides){yield m.owe?.id;yield m.regret?.id;yield m.grudge?.id}
  }
  for(const e of w.circle.recent){yield e.id;yield e.prev}
  for(const trip of [w.circle.trip,...w.circle.routes]){
    if(!trip)continue
    for(const k of ['invite','depart','open','delay','back','after','reason'])yield trip[k]
  }
}
export function verifyCircle(w,fail){
  const c=w.circle
  if(!c)return
  const t=c.trip
  if(Object.keys(c.pairs).length!==Object.keys(w.ties).length||c.routes.length>14||c.recent.length>12)fail.push('neighbours')
  if(t&&(new Set(t.group).size!==t.group.length||!t.group.every(i=>t.invited.includes(i)&&w.people[i])))fail.push('excursion group')
  for(const p of w.people){
    const away=traveling(w,p.id)
    if(away!==afield(p))fail.push('in two places '+p.id)
    if(away&&w.promises.some(t=>t.a===p.id||t.b===p.id))fail.push('outing double booked '+p.id)
  }
  for(const t of Object.values(c.pairs)){
    if(t.log.length>5||t.sides.some(m=>Math.abs(m.trust)>36||Math.abs(m.warmth)>30||m.returned>m.received))fail.push('sentiment')
  }
}
