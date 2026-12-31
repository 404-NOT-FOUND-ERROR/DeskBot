import {dressed as wearing} from '../../web/port/dresses.js'
import {cap} from '../common.mjs'
import {cast,recipes} from './catalog.mjs'
import {ideaOf} from '../../web/port/handmarks.js'
import {objects,skies,tagName} from '../../web/port/omens.js'

// Save evidence at the time of deciding, before the idea and found object
// are consumed. A headline, a letter body and a focus task never belong here.
const desk={recipe:'你递来的配方',focus:'一起专注的那一会儿',letter:'你寄来的信',alarm:'一次闹钟响起',
  music:'你捎来的曲子',visitor:'桌边请来的访客',season:'你寄来的明信片',rhythm:'一起定的作息'}
const stamp=e=>({id:e.id,day:e.day,at:e.at,place:e.place})
const points=(...ids)=>[...new Set(ids.filter(Boolean))]
const short=(m,n,k)=>({
  via:m.owner===0||m.owner===true?'desk':m.source==='model'||m.src==='model'?'local':'world',
  label:m.owner===0||m.owner===true?'桌边捎话':tagName({src:m.source||m.src}),
  item:objects[m.k].item,carrier:skies[m.via||m.carrier]?.[0],found:m.found??m.find?.who,
  root:n,k,day:m.trail?.[0]?.day??m.day
})
export function projectSource(w,p,pick,target) {
  if(p.id||w.edition!==4)return
  const g=recipes[pick.key],f=g.field,paths=[]
  const prompt=target?.field===f&&target.id
  // Only the idea actually referenced at project start can be credited.
  // A more recent focus or alarm in the same field is a separate input.
  const input=prompt&&pick.invited&&w.inputs.findLast(s=>s.reply===prompt&&s.receiver===0&&s.f===f&&desk[s.k])
  if(input)paths.push({via:'desk',label:desk[input.k],root:input.id,day:input.day,ids:[input.id,input.reply],
    other:pick.invited.other,changed:pick.invited.changed})
  const m=pick.trace&&w.hands?.pages.find(t=>t.id===pick.trace.id)
  if(m&&m.met.id<m.id&&m.field===f){
    paths.push({...short(m,m.from,m.k),who:m.who,met:m.met.id,meeting:{id:m.met.id,day:m.met.day,title:m.topic,idea:ideaOf(m).title,idNote:m.id},
      ids:points(...m.trail.map(t=>t.id),m.met.id,m.id),
      other:pick.trace.other,changed:pick.trace.decisive})
  }
  if(p.brought?.field===f&&p.brought.until>=w.tick){
    const d=w.tidings?.recent.find(d=>d.work?.id===p.brought.id)
    if(d)paths.push({...short(d,d.id,d.k),ids:points(...d.route.map(r=>r.id)),...pick.brought})
  }
  if(pick.letter)
    paths.push({via:'town',label:'橱窗里的一封约稿信',root:pick.letter,day:pick.letterDay,ids:[pick.letter]})
  const note=pick.sketch
  if(note){
    const label=note.after?'朋友捎回的试做心得':'自己留下的修改稿'
    paths.push({via:'town',pencil:true,label,root:note.id,day:note.day,ids:points(note.leaf,note.id),
      changed:note.changed,other:note.other})
  }
  if(paths.length)return paths
}

// Compare only the score of this one decision. Future events are not
// predicted, and a winning tie is never described as a switch.
function without(list,pick,term){
  const score=a=>a.value-(a[term]||0)
  const other=list.reduce((a,b)=>score(a)>=score(b)?a:b)
  return {other:other.key,changed:other.key!==pick.key&&score(other)>score(pick)}
}
export function receipts(w,p,picks,full,bid){
  if(w.edition!==4)return picks
  const pick=picks[0]
  if(pick.inviteWeight)pick.invited=without(full,pick,'inviteWeight')
  if(pick.memoryWeight)pick.brought=without(full,pick,'memoryWeight')
  if(bid&&pick.key===bid.key&&pick.roleWeight){
    const trace=without(full,pick,'roleWeight')
    pick.path={id:bid.id,kind:bid.kind,...trace}
    pick.prev=points(bid.origin,...pick.prev)
    if(trace.changed)pick.why=bid.line
  }
  return picks
}
export {wearing}
function recent(w){
  const z=w.identity
  if(z.round)return z.round
  const previous=z.changes.at(-1)
  // Legacy towns retain everything, but a past choice cannot be reverse
  // engineered from a title. Only capture work witnessed after upgrading.
  return z.round={n:previous?1:0,from:previous?.id||0,day:previous?.day||1,tick:previous?w.tick:0,works:[]}
}
export function nextRound(w,q,e){
  const z=w.identity
  z.round={n:(z.round?.n||0)+1,from:e.id,day:e.day,tick:w.tick,works:[]}
  if(q.role)q.role.worn={...stamp(e),tick:w.tick}
}

// A new form can nudge a later decision, never assign a job, grant
// ingredients, reserve a station, or conceal an unfinished project.
export function roleBid(w,p){
  const z=w.identity
  if(w.edition!==4||!z.round?.n||p.idea&&p.idea.until>=w.tick)return
  if(!p.id){
    const q=wearing(z),r=q?.role
    if(!r?.worn||r.done||w.tick-r.worn.tick>48*9)return
    return {id:q.id,origin:r.worn.id,key:r.goal,kind:'self',add:Math.max(4,17-2*(w.day-r.worn.day)),
      line:'那天说想当'+r.name+'。现在，想试试做'+recipes[r.goal].name+'了。'}
  }
  const note=p.reminded
  if(!note||note.until<w.tick)return
  const q=z.wishes.find(q=>q.id===note.wish),r=q?.role
  if(!r?.shown||r.who!==p.id||r.answer)return
  return {id:q.id,origin:r.shown.id,key:r.goal,kind:'other',add:Math.max(5,18-2*(w.day-r.shown.day)),
    line:'上回听'+w.name+'说起'+recipes[r.goal].name+'，我也想试试看。'}
}
export function trackStart(w,p,pick,e,paths){
  if(w.edition!==4)return
  if(!p.id&&paths)p.project.paths=paths
  const link=pick.path
  if(!link)return
  const r=w.identity.wishes.find(q=>q.id===link.id)?.role
  if(!r||r.goal!==e.item)return
  p.project.rolePlan={...link,start:e.id}
}
export function roleWork(w,p,e){
  if(w.edition!==4)return
  const z=w.identity,t=p.project
  if(!t||!t.first||!e.prev.includes(t.first))return
  const plan=t.rolePlan
  if(plan?.start===t.first){
    const q=z.wishes.find(q=>q.id===plan.id),r=q?.role
    const done={...stamp(e),start:plan.start,other:plan.other,changed:plan.changed,retry:!!t.rework}
    if(r&&e.item===r.goal){
      if(!p.id&&plan.kind==='self'&&r.worn?.id<plan.start&&!r.done)r.done=done
      if(p.id===r.who&&plan.kind==='other'&&r.shown?.id<plan.start&&!r.answer){
        r.answer=done
        if(p.reminded?.wish===q.id)delete p.reminded
      }
    }
  }
  // A commission, a meal promised to someone, or a choice made long
  // after the outfit bonus expired can still fulfil what was asked for.
  // Keep the first actual result separately. It must never add a vote or
  // give another resident knowledge of the result at a distance.
  const chapter=z.round?.from&&z.wishes.findLast(q=>q.role?.worn?.id===z.round.from)?.role
  if(chapter?.goal===e.item&&t.first>chapter.worn.id){
    const result={...stamp(e),start:t.first,retry:!!t.rework}
    if(!p.id&&!chapter.fulfilled)chapter.fulfilled=result
    if(p.id&&p.id===chapter.who&&t.first>chapter.shown?.id&&!chapter.neighbour)
      chapter.neighbour=result
  }
  if(p.id)return
  const h=recent(w)
  if(t.first<=h.from)return
  cap(h.works,{...stamp(e),key:e.item,start:t.first,tick:w.tick,...(t.rework&&{retry:true}),...(t.paths&&{paths:t.paths}),
    ...(plan&&{prior:plan.id,changed:plan.changed})},96)
}
const conversations=new Set(['meet','talk','help','repair','chapter','thanks'])
export function chanceToTell(w,e){
  const z=w.identity
  if(w.edition!==4||!z.round?.n||!conversations.has(e.type)||e.actors.length!==2||
    !e.actors.includes(0)||e.actors.some(i=>w.people[i].place!==e.place||w.people[i].action==='sleep'))return
  const who=e.actors.find(i=>i!==0)
  if(!who||w.ties[who]?.value<0||z.tell)return
  const answer=z.wishes.findLast(q=>q.role?.who===who&&q.role.answer?.id<e.id&&
    !q.role.heard&&w.day-q.role.answer.day<=21)
  if(answer){
    z.tell={q:answer.id,met:stamp(e),tick:w.tick,back:true}
    return
  }
  const q=z.wishes.findLast(q=>{
    const r=q.role
    return r?.done&&r.done.id<e.id&&!r.shown&&r.who===who&&w.day-r.done.day<=18
  })
  if(q)z.tell={q:q.id,met:stamp(e),tick:w.tick}
}
export function showWork(j){
  const w=j.w,z=w.identity,c=z.tell
  if(!c)return
  delete z.tell
  const q=z.wishes.find(q=>q.id===c.q),r=q?.role
  if(!r?.done||c.tick!==w.tick)return
  const i=r.who,p=w.people[i],g=recipes[r.goal]
  // Only a later face-to-face conversation crosses the knowledge boundary.
  // A next-door success alone cannot appear in the hero's recollections.
  if(c.back&&r.answer&&!r.heard){
    const e=j.emit('roleReturn',[0,i],c.met.place,cast[i].name+'也做了'+g.name,
      '“你上回摊开的那两张草图，我一直记着呢。'+(r.answer.retry?'头一回'+g.flaw+'。'+g.fix+'，这才成了。':
        '后来我也做了一回'+g.name+'。')+'”',
      '第 '+r.answer.day+' 天，'+cast[i].name+'已经亲手做过。今天碰面才说起这件事。',
      w.name+'重新对'+g.name+'起了兴趣。',{field:g.field,item:g.id,weight:7,prev:[c.met.id,r.answer.id,r.shown.id]})
    r.heard={...stamp(e),met:c.met.id}
    const hero=w.people[0]
    hero.spark[g.field]=Math.min(60,hero.spark[g.field]+6)
    return
  }
  if(r.shown)return
  const e=j.emit('roleShare',[0,i],c.met.place,'把'+g.name+'的做法讲给了'+cast[i].name,
    '“你还记得我做的'+recipes[r.key].name+'吗？我后来又试了'+g.name+'。”'+w.name+'把两张草图并排摊开。',
    '换上'+r.name+'后，亲手做出了那天说的东西。这回正好遇上了'+cast[i].name+'。',
    '这件事会让'+cast[i].name+'惦记几天。要不要动手，得看手头的活儿。',{field:g.field,item:g.id,weight:6,prev:[c.met.id,r.done.id,r.worn.id,r.contact,r.work]})
  r.shown={...stamp(e),met:c.met.id}
  p.reminded={wish:q.id,until:w.tick+48*6}
}
export function rolePins(w,add){
  const keep=t=>{
    add(t.id);add(t.start);add(t.prior)
    for(const path of t.paths||[])for(const id of path.ids)add(id)
  }
  for(const t of w.identity.round?.works||[])keep(t)
  for(const p of w.people)if(p.project)keep({start:p.project.first,paths:p.project.paths})
  for(const q of w.identity.wishes){
    const r=q.role
    if(!r)continue
    keep(r.origin)
    if(r.sketch)for(const id of [r.sketch.id,r.sketch.fault,r.sketch.show,r.sketch.back])add(id)
    if(r.also)keep(r.also)
    for(const t of r.visits||[])add(t.id)
    for(const t of [r.worn,r.fulfilled,r.done,r.shown,r.neighbour,r.answer,r.heard])if(t){add(t.id);add(t.start);add(t.met)}
    for(const id of [r.from,r.contact,r.work,r.previous])add(id)
  }
}
