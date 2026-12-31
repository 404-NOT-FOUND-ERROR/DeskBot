import {emblems} from '../../web/port/monograms.js'
import {noise} from '../common.mjs'
import {recipes,vocations,cast,looks} from './catalog.mjs'
import {dream} from './dreams.mjs'
import {wearing} from './role-choices.mjs'

export const laterLife=w=>w.edition===4&&!!(w.identity.round?.n||w.identity.changes.length)
const evidence=(w,f)=>w.identity.progress[f].evidence
const works=(w,f)=>(w.identity.round?.works||[]).filter(t=>w.day-t.day<=42&&recipes[t.key].field===f)
const validFriend=t=>t.kind==='social'&&t.friend>0
const importance=path=>path.changed?9:path.who?5:3
const strongest=t=>Math.max(0,...(t.paths||[]).map(importance))
const tints=['杏仁黄','雾蓝','奶油白','湖水绿','树莓红','焦糖色']

// Lifetime fluency still matters. A new wish additionally needs practice
// since the last *new* outfit. Trying an old favourite never resets it.
// The waiting period is only a floor, never an alarm. A wish gets voiced
// on the heels of a small achievement, not on the first tick of day twelve.
function recurring(work,t=work.at(-1)){
  if(!t)return []
  const days=new Map()
  for(const a of work)if(a.key===t.key)days.set(a.day,a)
  return [...days.values()]
}
function occasion(w,work,friends,days){
  const t=work.at(-1),s=w.identity.round
  if(!s||!t||w.tick-t.tick>12||t.tick-s.tick<10*48)return null
  // Returning of one's own accord, well after the original suggestion,
  // matters more than completing three commissions in an afternoon.
  const again=recurring(work,t)
  const first=again[0],elapsed=t.day-first.day
  if(elapsed<5||again.length<2)return null
  const shared=again.some(q=>q.paths?.some(a=>a.who||a.via==='desk'))
  if(first.prior)return '上次许愿时惦记的事，过了 '+elapsed+' 天，还想再做'
  if(again.length>=3&&t.retry)return '这回做坏了也没舍得放下，终于做成了'
  if(again.length>=3&&first.paths?.some(p=>p.changed))return '头一回是临时改了主意。这次是自己又惦记起来了'
  if(again.length>=4&&elapsed>=8)return '数了数，这段日子有 '+again.length+' 天又选了它'
  if(again.length>=3&&shared&&friends&&elapsed>=9)return '刚学来时只想试试，隔了 '+elapsed+' 天还愿意再做'
  if(days>=10&&elapsed>=14)return '换过好几门手艺，绕了一圈，又回到了它这里'
  return null
}
export function windowOf(w,f){
  const z=w.identity,s=z.round
  const work=works(w,f)
  const days=new Set(work.map(t=>t.day)).size
  const from=s?.from??z.changes.at(-1)?.id??0
  const now=evidence(w,f).filter(t=>t.id>from&&w.day-t.day<=42)
  const friends=new Set(now.filter(validFriend).map(t=>t.friend)).size
  const trouble=now.filter(t=>t.kind==='failure').length
  const signals=new Set(work.flatMap(t=>t.paths?.map(p=>p.root)||[])).size
  const changed=work.filter(t=>t.changed||t.paths?.some(p=>p.changed)).length
  const cooldown=Math.ceil(Math.max(0,10*48-(w.tick-(s?.tick??w.tick)))/48)
  const recent=work.length>0&&w.day-work.at(-1).day<=4
  const cause=occasion(w,work,friends,days)
  const ready=days>=3&&work.length>=4&&recent&&(friends||trouble||days>=5)&&cause
  const look=vocations[f].look
  const recentLooks=z.wishes.filter(q=>q.status==='worn').slice(-2).map(q=>q.look)
  const variety=!z.collection.includes(look)?6:recentLooks.at(-1)===look?-12:recentLooks.includes(look)?-4:0
  const inclination=Math.min(8,days)*2+Math.min(10,work.length)+Math.min(6,2*friends+trouble)+
    Math.min(6,signals*2+changed)+variety+noise(w.seed,'interest',from,f)
  return {days,count:work.length,cause,friends,trouble,signals,changed,recent,ready:!!ready&&!cooldown,cooldown,
    since:s?.day??w.day,inclination:+inclination.toFixed(3)}
}
export function nextVocation(w,all){
  if(!laterLife(w))return all.find(a=>a.ready&&!a.muted&&!a.owned)
  return all.filter(a=>a.ready&&a.current?.ready&&!a.muted)
    .sort((a,b)=>b.current.inclination-a.current.inclination)[0]
}

function chooseWork(w,f){
  const z=w.identity,list=works(w,f)
  const recent=z.wishes.filter(q=>q.role&&q.status==='worn').slice(-8)
  const linked=z.round.n?recurring(list):[]
  const options=(linked.length?linked:list).map(t=>{
    const reps=new Set(list.filter(a=>a.key===t.key).map(a=>a.day)).size
    const chain=t.prior?5:0
    const repeats=recent.filter(q=>q.role.key===t.key).length
    const score=2*Math.min(3,reps)+chain+strongest(t)+(z.round.n&&t===list.at(-1)?1:0)+Math.max(0,3-(w.day-t.day)*.28)-
        Math.min(18,repeats*7)+noise(w.seed,'kept',t.id,t.key)
    return {t,score}
  })
  return options.sort((a,b)=>b.score-a.score)[0]?.t
}
function chooseDream(w,t,who){
  const z=w.identity,past=z.wishes.filter(q=>q.role&&q.status==='worn')
  return [0,1].map(branch=>{
    const d=dream(t.key,branch),next=recipes[d.goal].field
    const distance=past.slice().reverse().findIndex(q=>q.role.name===d.name)
    const curious=who&&cast[who]?.field===next?3:0
    const familiar=z.round.works.filter(s=>s.key===d.goal).length
    const score=(distance<0?12:Math.min(10,distance))+curious-Math.min(3,familiar)+
      noise(w.seed,'sequel',t.id,who,branch)*2
    return {...d,score,branch}
  }).sort((a,b)=>b.score-a.score)[0]
}
const asWork=t=>({id:t.id,title:'做成了'+recipes[t.key].name,type:'ready',day:t.day,item:t.key,kind:'work',at:t.at})
const merge=rows=>rows.filter((r,i,a)=>r&&a.findIndex(t=>t?.id===r.id)===i).sort((a,b)=>a.id-b.id)
const craftNames={frog:'泡芙帽',leaf:'那对长耳朵',lamb:'那圈卷毛',cosmo:'圆头盔',moon:'怀里的月亮'}

// This snapshot never searches for future evidence when replayed. New
// actions append receipts to it separately (worn, done, shown, answer).
export function anchorWish(w,q,m){
  if(q.from!=='town'||w.edition!==4)return
  const z=w.identity,s=z.round,f=q.field,t=chooseWork(w,f)
  if(!t)return
  const source=t.paths?.find(a=>a.who&&a.met)
  const ties=evidence(w,f).filter(a=>a.id>s.from&&validFriend(a)&&w.day-a.day<=42)
  const friend=ties.findLast(a=>a.item===t.key)||ties.at(-1)
  const who=source?.who||friend?.friend||null
  const contact=source?.met||friend?.id||null
  const v=chooseDream(w,t,who),before=wearing(z),r=m.current
  const buddy=who?cast[who].name:''
  const prev=before?.role?.name||looks[z.wear].name
  const serial=s.n+1
  const key=t.key,thing=recipes[key].name
  const repeated=z.wishes.some(x=>x.role?.name===v.name&&x.status==='worn')
  const color=repeated?tints[(serial+v.branch)%tints.length]:v.color
  q.role={n:serial,name:v.name,key,goal:v.goal,branch:v.branch,phrase:v.phrase,
    who,contact,...(contact&&{meeting:source?.meeting||(!source&&{id:friend.id,day:friend.day,title:friend.title})||undefined}),from:s.from,since:s.day,previous:before?.id,before:prev,work:t.id,origin:t,
    count:r?.count??works(w,f).length,days:r?.days??new Set(works(w,f).map(t=>t.day)).size}
  q.style={...q.style,color,base:v.base}
  q.motif=q.habit?.feature||recipes[key].motif
  if(s.n){
    const rows=works(w,f)
    const social=source?null:friend
    const visits=recurring(rows,t)
    q.role.visits=visits.map(a=>({day:a.day,id:a.id}))
    q.events=merge([asWork(visits[0]),social,asWork(t),asWork(rows.at(-1)),...q.events.filter(a=>
      a.kind==='habit'||a.kind==='failure'&&a.id>s.from||a.kind==='input'&&t.paths?.some(path=>path.ids.includes(a.id)))])
    q.cause='第 '+s.day+' 天换上新造型后，'+(w.day-s.day>42?'最近六周里，':'')+'有 '+q.role.days+' 天在练'+vocations[f].skill+'，做成了 '+q.role.count+' 件。'
    if(r?.cause){
      q.role.turn={id:rows.at(-1).id,key:rows.at(-1).key,day:rows.at(-1).day,why:r.cause}
      q.cause+='刚做完'+recipes[q.role.turn.key].name+'。'+r.cause+'。'
    }
    if(q.habit)q.cause+='还想保留以前留下的「'+q.habit.title+'」。'
  }else q.events=merge([...q.events,asWork(t)])
  const d=t.paths?.slice().sort((a,b)=>importance(b)-importance(a))[0]
  const all=works(w,f)
  if(d){
    const another=all.findLast(a=>a.id!==t.id&&a.paths?.some(p=>p.via===(d.via==='desk'?'world':'desk')))
    if(another){
      const path=another.paths.find(p=>p.via===(d.via==='desk'?'world':'desk'))
      q.role.also={...another,paths:[path]}
      q.events=merge([...q.events,asWork(another)])
    }
    const link=d.who?'和'+cast[d.who].name+'聊起'+d.item:d.item?'从'+d.item+'想到这门手艺':'想起'+d.label
    q.cause+='第 '+t.day+' 天，'+link+'，'+(d.changed?'那次原本排在前面的是'+recipes[d.other].name+'，最后动手做了':'那次动手做了')+thing+'。'
  }else if(t.prior&&t.changed)q.cause+='上回说想做的'+thing+'，这次亲手做出来了。'
  if(buddy&&!source)q.cause+='还有和'+buddy+'一起做事的那一回。'
  q.voice=(s.n?craftNames[z.wear]+'替我收好呀。':'')+'我想当'+v.name+'。'
  q.story=v.line+(q.habit?'衣角上还想留着'+q.habit.feature+'。':'')
  // Keep the meaning of this particular piece at wish time, never read a
  // future conversation back into an earlier wish or the garment design.
  const page=w.pencil?.pages?.find(n=>n.id===t.id||n.redone?.id===t.id)
  if(page){
    const memory=page.back?cast[page.show.who].name+'后来也试成了。那道改过的线，我想留在草图上。':
      page.show?'我把改过的那一页给'+cast[page.show.who].name+'看过了。':
      '我想把头一回没做好的那一页，也夹在新造型的草图里。'
    q.role.sketch={id:page.id,fault:page.fault.id,day:page.day,show:page.show?.id,back:page.back?.id,memory}
    q.story+=memory
  }
}
export function roleBrief(q){
  const r=q?.role
  if(!r)return
  return {name:r.name,round:r.n,phrase:r.phrase,from:recipes[r.key].name,try:recipes[r.goal].name,
    work:r.work,field:q.field,branch:r.branch,embroidery:{viewBox:[0,0,64,64],paths:emblems[r.goal],placement:'衣摆表面，与主体一体成形'}}
}
export function checkRoles(w,fail){
  const z=w.identity,s=z.round
  if(new Set(z.collection).size!==z.collection.length||!z.collection.includes(z.wear))fail.push('wardrobe')
  if(!s)return
  if(s.works.length>96||s.works.some(t=>!recipes[t.key]||t.id<=t.start||t.start<=s.from||t.id>w.eid))fail.push('work window')
  for(const [look,id] of Object.entries(z.dressed||{}))if(wearing(z,look)?.id!==id)fail.push('outfit '+id)
  for(const q of z.wishes){
    const a=q.role
    if(!a)continue
    const t=a.origin
    if(t.id!==a.work||t.key!==a.key||t.id>=q.id||t.start>=t.id||a.from>=t.start||
      recipes[t.key]?.field!==q.field||!recipes[a.goal]||a.contact>=q.id||
      (q.status==='worn')!==!!a.worn)fail.push('role '+q.id)
    if(t.paths?.some(p=>p.ids.some(id=>id>=t.start||id<1)||p.changed&&(!recipes[p.other]||p.other===a.key)))fail.push('source '+q.id)
    if(a.meeting&&(a.meeting.id!==a.contact||!a.who||a.meeting.day>q.day))fail.push('role contact '+q.id)
    if(a.fulfilled&&!(a.worn?.id<a.fulfilled.start&&a.fulfilled.start<a.fulfilled.id&&(!a.done||a.fulfilled.id<=a.done.id))||
       a.neighbour&&!(a.shown?.id<a.neighbour.start&&a.neighbour.start<a.neighbour.id&&(!a.answer||a.neighbour.id<=a.answer.id)))fail.push('role result '+q.id)
    if(a.worn&&a.worn.id<=q.id||a.done&&!(a.worn?.id<a.done.start&&a.done.start<a.done.id)||
      a.shown&&!(a.done?.id<a.shown.met&&a.shown.met<a.shown.id&&a.who)||
      a.answer&&!(a.shown?.id<a.answer.start&&a.answer.start<a.answer.id)||
      a.heard&&!(a.answer?.id<a.heard.met&&a.heard.met<a.heard.id))fail.push('role order '+q.id)
  }
}
