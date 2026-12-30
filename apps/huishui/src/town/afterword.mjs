// A receipt is a bookmark, never another inbox or a second copy of a letter.
// Rebuild its present-day ending on demand. No note, task, mail body, candidate
// action, private attempt or unobserved NPC discovery enters the spoken reply.
import {threads,pageFor} from '../../web/port/pegs.js'
import {windowStory,thisTown} from '../../web/port/windowstory.js'
import {ideaOf} from '../../web/port/handmarks.js'
import {objects} from '../../web/port/omens.js'
import {catalog,cast,recipes,places} from './catalog.mjs'

const key=f=>f?.arc==='town'&&/^town-\d+$/.test(f.id)?Number(f.id.slice(5)):0
const known=new Set('meet try reply returned again branch noticed fold parcel told'.split(' '))
const witnessed=p=>known.has(p.stage)&&p.cast.includes(0)
function page(w,id){
  const entry=pageFor(w,id)
  if(!entry)return
  const [stage,n]=entry.split('.')
  if(['answer','taste','copied'].includes(stage))return
  const m=threads(w).find(v=>v.id===+n)
  if(m)return {m,entry,stage}
}

// Keep the object and the person in the same breath. Never imply that
// something was learned or finished when only a plan was recorded.
export function deskLine(w,id){
  const at=page(w,id)
  if(!at)return
  const {m,stage}=at,who=cast[m.who].name,thing=recipes[m.key].name
  const {feature}=ideaOf(m),item=objects[m.k].item
  const gift=w.hands.parcels?.find(t=>t.b===m.id),friend=cast[gift?.who]?.name
  const s={
    meet:'和'+who+'聊起'+item+'，我想试试做'+thing+'。',
    try:m.first?.start?.decisive?'我改主意啦，先做了和'+who+'聊过的'+thing+'。':'和'+who+'聊过的'+thing+'，我做出来啦。',
    reply:who+'把纸上的'+feature+'描走了，也想试试。',
    returned:who+'说也做了'+thing+'。那张纸又多了两笔。',
    again:'又做了一回'+thing+'。我把画着'+feature+'的纸夹在窗边了。',
    branch:'跟'+who+'学的花样，这回我用在了'+recipes[m.branch?.start?.key]?.name+'上。',
    noticed:who+'认出我衣角上的'+feature+'啦。',
    parcel:'跟'+who+'琢磨的'+thing+'，我给'+friend+'留了一份。',
    told:'上回送的'+thing+'，'+friend+'说自己也做出来了。'
  }[stage]
  if(s&&s.length<=36&&!s.includes('undefined'))return s
}

const entryOf=(m,p)=>p.stage+'.'+m.id
function entries(w,note){
  const paths=[note]
  for(const r of w.hands?.parcels||[]){
    if(r.a!==note.id)continue
    const b=threads(w).find(m=>m.id===r.b)
    if(b)paths.push(b)
  }
  const rows=[]
  for(const m of paths){
    for(const p of windowStory(thisTown(w,m),catalog).pages){
      if(m!==note&&!['parcel','told'].includes(p.stage))continue
      if(witnessed(p)&&pageFor(w,p.id)===entryOf(m,p))rows.push({...p,entry:entryOf(m,p)})
    }
  }
  return rows.sort((a,b)=>a.id-b.id)
}
function locate(w,f){
  const id=key(f),p=page(w,id)
  if(!p)return
  const list=entries(w,p.m)
  const picked=list.find(t=>t.id===id&&t.when===f.at)
  if(picked)return {...p,picked,list}
}

// When the owner asks, prefer a real development to restating the anecdote.
// No additional interruption and no softening of quiet-mode / time quotas.
export function followed(w,ctx,now){
  if(!w.hands)return
  const seen=new Set(ctx.recent.map(x=>x.fact))
  for(const t of [...ctx.delivery].reverse()){
    if(!key(t.fact)||t.source!=='desk'||!t.displayed&&!t.spoken||t.failed)continue
    const v=locate(w,t.fact)
    const next=v?.list.findLast(p=>p.id>v.picked.id&&p.when>t.created&&p.when<=now&&now-p.when<=7*86400000)
    if(!next||seen.has('town-'+next.id))continue
    const line=deskLine(w,next.id)
    if(!line||ctx.recent.some(x=>x.text===line))continue
    return {id:next.id,at:next.when,line,kind:'followed'}
  }
}

// First-person, intentionally shorter than the all-resident, illustrated book.
export function afterword(w,f,read){
  const id=key(f),event=id?read(id):null
  if(!event||event.at!==f.at||!event.actors.includes(0))return {archived:true}
  const at=places[event.place]?.name
  const base={day:event.day,at,head:event.title}
  const v=locate(w,f)
  if(!v)return base
  const {m,list,picked}=v
  const who=cast[m.who].name,thing=recipes[m.key].name,item=objects[m.k]
  const maker=m.maker?cast[m.maker].name:'我'
  const intro=maker+'把「'+item.item+'」做成了'+item.work+'。'+(maker===who?'跟'+who+'聊完，我':'我和'+who+'聊起它，')+'想试做'+thing+'。'
  const start=m.first?.start
  const before=start?.decisive&&m.first.id<=id?'原本打算做'+recipes[start.other].name+'，这回先做了'+thing+'。':''
  const next=list.findLast(t=>t.id>id)
  return {...base,entry:picked.entry,thread:m.id,from:m.owner?'来自桌边的谈话':windowStory(thisTown(w,m),catalog).src,
    feature:ideaOf(m).feature,idea:m.k,other:!!m.otherWay,intro,before,who,
    then:next?{at:next.when,day:next.day,entry:next.entry,line:deskLine(w,next.id)||next.text}:null}
}
