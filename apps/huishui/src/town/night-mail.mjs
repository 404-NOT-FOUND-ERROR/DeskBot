// Public phenomena can grow from ordinary work. No one is teleported to
// the square, and an illustration credit is not proof that its artist came.
import {cap,noise} from '../common.mjs'
import {period,name,sleepTime} from './world.mjs'
import {available,pair} from './kinship.mjs'
import {ateliers,shopOf} from '../../web/port/shopbook.js'
import {birdOf,flightHour,readySky,messengers,postInSky,gapNights} from '../../web/port/nightmail.js'
const days=12
const linkWeight={repair:8,thanks:7,meet:6,excursion:6,deliver:5,share:5,postTrip:5,project:4,help:3,talk:2}
function connection(w,a,b,last){
  const p=pair(w,a,b)
  if(!p||p.sides.some(s=>s.grudge||s.regret))return
  const recent=p.log.filter(v=>linkWeight[v.type]&&v.delta>=0&&w.tick-v.tick<=48*days&&v.tick<=w.tick)
  if(!recent.length)return
  const score=v=>linkWeight[v.type]*1.45+(days-(w.tick-v.tick)/48)*.46-(v.id<=last?5:0)
  const v=recent.sort((a,b)=>score(b)-score(a)||b.id-a.id)[0]
  return {v,cost:score(v),a,b}
}
// Two distinct encounters, neither inferred from jobs nor selected just
// because offices are adjacent. The middle artist links the other two.
export function choosePost(w){
  if(!w.circle?.on||!readySky(w)||gapNights(w))return
  const roof=Object.values(w.windows?.displays||{}).filter(q=>q.lit&&q.sketch&&birdOf(q.field))
  const before=postInSky(w),last=before?.id||0
  if(roof.length<3||!roof.some(t=>t.lit>last))return
  const used=Object.fromEntries((before?.route||[]).map(t=>[t.shop,t]))
  const previous=w.nights?.letters.slice(-2)||[]
  let best=-Infinity, choice
  for(const m of roof){
    const edges=roof.filter(q=>q.by!==m.by).map(q=>({q,e:connection(w,m.by,q.by,last)})).filter(x=>x.e)
    if(edges.length<2)continue
    const shape=birdOf(m.field)
    for(const [i,d]of edges.entries())for(const f of edges.slice(i+1)){
      if(d.q.by===f.q.by||d.e.v.id===f.e.v.id)continue
      const [first,final]=d.q.lit<f.q.lit?[d,f]:[f,d]
      const r=[first.q,m,final.q],via=[first.e,final.e]
      if(!r.some(t=>t.lit>last)||!via.some(t=>t.v.id>last))continue
      const score=via.reduce((n,g)=>n+g.cost,0)+r.reduce((n,t)=>n+
        (t.lit>last?4:0)-(used[t.shop]?3:0)-Math.min(w.day-t.hung,60)*.21,0)+
        noise(w.seed,'evening',m.lit,first.q.lit,final.q.lit)*3-
        previous.reduce((n,q)=>n+(q.shape===shape?11:0)+(q.route[1].by===m.by?4:0),0)
      if(score<=best)continue
      best=score
      choice={shape,route:r.map(({shop,by,own,writer,partner,post,sketch,lit,variant,edition,title,season,hung})=>
        ({shop,by,own,writer,partner,post,sketch,lit,variant,edition,title,season,hung})),
        links:via.map(({a,b,v})=>({a,b,id:v.id,day:v.day,tick:v.tick,type:v.type,by:v.by,place:v.place}))}
    }
  }
  return choice
}
export function nightStep(j){
  const w=j.w
  if(!w.circle?.on||Math.floor(period(w)*2)!==flightHour(w)*2)return
  const q=choosePost(w)
  if(!q)return
  const m=w.nights??={count:0,letters:[],dispatches:{},answered:0}
  const {route,links,shape}=q
  const [a,b,c]=route.map(t=>name(w,t.by)),spirit=messengers[shape]
  const watchers=w.people.filter(p=>p.place==='square'&&available(w,p.id)&&p.action!=='sleep'&&!sleepTime(w,p)).map(p=>p.id)
  const shops=route.map(q=>ateliers[q.shop].name)
  const story=shops.join('、')+'各寄出一点灯火。三封信在广场上空拼成了一只'+spirit.name+'。'
  const why=b+'最近和'+a+'、'+c+'分别有过来往，三人的画稿又都挂在屋檐下。'
  const e=j.emit('nightMail',watchers,'square',spirit.name+'来取夜信',story,why,spirit.quote,{
    prev:[...route.map(q=>q.lit),...links.map(t=>t.id)],weight:7,night:shape
  })
  Object.assign(q,{id:e.id,tick:w.tick,day:w.day,at:w.at,sky:w.sky,season:w.season,watchers,
     n:++m.count,next:w.day+3+Math.floor(noise(w.seed,'rest',w.day)*3)})
  m.dispatches[shape]=(m.dispatches[shape]||0)+1
  cap(m.letters,q,7)
}
// Just one subsequent commission can take up a public design. It must be an
// actual letter addressed on the following days, not a new automatic gift.
export function inspiration(w){
  const q=postInSky(w)
  if(!q||q.reply||w.day<=q.day||w.day-q.day>4)return
  return q
}
export function* nightPins(w){
  for(const q of w.nights?.letters||[]){
    yield q.id
    yield q.reply?.post
    for(const t of q.route){yield t.lit;yield t.sketch;yield t.post}
    for(const t of q.links)yield t.id
  }
  for(const q of [...(w.windows?.pending||[]),...(w.windows?.history||[]),...Object.values(w.windows?.displays||{})])yield q.night?.id
}
export function auditFlights(w,fail){
 const m=w.nights
 if(!m)return
 if(m.letters.length>7||m.answered>m.count||Object.values(m.dispatches).reduce((a,b)=>a+b,0)!==m.count)fail.push('night schedule')
 for(const [i,q]of m.letters.entries()){
   const {route:r,watchers,links:v}=q
   if(!messengers[q.shape]||!readySky(q)||q.id>w.eid||q.tick>w.tick||i&&q.day<m.letters[i-1].next||
       q.next<q.day+3||q.next>q.day+5||r.length!==3||v.length!==2||v[0].id===v[1].id||
       new Set(r.map(t=>t.shop)).size!==3||new Set(r.map(t=>t.by)).size!==3||
       r.some(t=>!w.people[t.by]||shopOf(t.writer)!==t.shop||shopOf(t.partner)!==t.shop||
                   !t.post||t.post>=t.sketch||t.sketch>=t.lit||t.lit>=q.id)||
       v.some((t,i)=>t.a!==r[1].by||t.b!==r[i*2].by||!linkWeight[t.type]||t.id>=q.id||t.tick>q.tick||q.tick-t.tick>days*48)||
       watchers.some(a=>!w.people[a])||q.reply&&(q.reply.post<=q.id||q.reply.post>w.eid||q.reply.day<=q.day)){
         fail.push('night post '+q.id)
   }
 }
}
