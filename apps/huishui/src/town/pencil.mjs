// A repair leaves a private working note. A conversation may make it useful
// to somebody else. Someone else's success isn't the hero's knowledge.
import {check,one} from '../common.mjs'
import {recipes,cast,specialty} from './catalog.mjs'
import {stamp,lean,openPage,given,heard,recollect} from '../../web/port/pencil.js'

const day=48
const occasions=new Set(['talk','help','meet','chapter','thanks','repair'])
const active=(w,n)=>n.tick<w.tick&&w.tick-n.tick<=10*day
const trust=(w,i)=>w.ties[i]?.value||0
const awake=(p,place)=>p.place===place&&!['sleep','depart','returning','excursion'].includes(p.action)
export function unfold(w){
  if(w.edition!==4||w.pencil!==undefined)return false
  w.pencil=recollect(w)
  return true
}
export function answerPage(j,id,kind){
  const {w}=j,n=w.pencil?.pages?.find(t=>t.id===id)
  check(n&&!n.answer&&!n.show&&w.tick-n.tick<=10*day,'这一页已经翻过去了，看看新一页吧。',409)
  one(kind,['same','slow'])
  // This is a private annotation, not a town action. A journal id would
  // reseed e.g. the next boat invitation, even if nobody read the note.
  n.answer={after:w.eid,tick:w.tick,day:w.day,kind}
  return {id:n.id}
}

// Prefer a recipient or the person who suggested this work, then somebody
// with a related craft. Openness persists through outfits and can go either way.
function atMeeting(w,e){
  const b=w.pencil
  if(b.pending||e.actors.length!==2||!e.actors.includes(0)||!e.actors.every(i=>awake(w.people[i],e.place)))return
  const who=e.actors.find(i=>i!==0),bond=trust(w,who)
  if(!who||bond<0||e.type==='repair')return
  const returns=b.pages.findLast(n=>n.show?.who===who&&!n.back&&n.result&&n.result.tick<w.tick&&
    w.tick-n.result.tick<=day*18)
  if(returns){
    b.pending={leaf:returns.id,who,met:e.id,place:e.place,tick:w.tick,back:true}
    return
  }
  if(w.tick-b.lastTalk<3*day||w.people[0].n.food<=24||w.people[0].n.rest<=16)return
  if(b.pages.some(n=>n.show?.who===who&&!n.back&&w.tick-n.show.tick<=day*6))return
  const options=[]
  for(const n of b.pages){
    if(n.show||!active(w,n)||w.tick-n.tick<5)continue
    const age=w.tick-n.tick,personal=n.gift?.who===who,mentor=n.source?.who===who
    const craft=cast[who].field===recipes[n.key].field||specialty[who].includes(n.key)
    if(!personal&&!mentor&&!craft&&bond<24)continue
    const note=n.answer&&w.tick-n.answer.tick<3*day?n.answer.kind:null
    if(note==='slow'&&w.tick-n.answer.tick<2*day)continue
    // A first reaction is not a permanent trait. Facing a second setback
    // can make it harder to talk, a real reply later can make it easier.
    const base=(personal?6:0)+(mentor?4:0)+(craft?3:0)+Math.min(5,bond/8)+
      b.openness+(b.echo?.who===who&&w.tick-b.echo.tick<day*8?2:0)+
      Math.min(2,age/(day*2))
    const strength=base+(note==='same'?3:0)
    if(strength>=6)options.push({leaf:n.id,strength,encouraged:base<6,who,met:e.id,place:e.place,tick:w.tick})
  }
  if(options.length)b.pending=options.sort((a,b)=>b.strength-a.strength||b.leaf-a.leaf)[0]
}
export function pencilEvent(w,e){
  const b=w.pencil
  if(!b)return
  if(occasions.has(e.type))return atMeeting(w,e)
  const i=e.actors[0],key=e.item
  if(i===0&&e.type==='echo'&&e.actors[1]&&w.tide?.work.some(a=>a.use?.by===e.actors[1]&&e.prev.includes(a.use.id)))heard(b,e,e.actors[1])
  if(i===0&&e.type==='start'){delete b.unfinished;return}
  if(!recipes[key])return
  const task=w.people[i]?.project
  if(e.type==='fail'&&i===0&&task?.first&&key===task.key){
    b.unfinished={...stamp(e),start:task.first,key}
    return
  }
  if(e.type==='share'&&i===0){
    const n=b.pages.findLast(n=>n.key===key&&e.prev.includes(n.id))
    given(b,n,e,e.actors[1])
    return
  }
  if(e.type!=='ready'||!task?.first||!e.prev.includes(task.first)||key!==task.key)return
  const link=task.sketch
  if(link){
    const n=b.pages.find(t=>t.id===link.leaf&&key===t.key)
    if(n&&i&&n.show?.who===i&&n.try?.id===task.first&&!n.result)n.result={...stamp(e),retry:!!task.rework}
    if(n&&!i&&n.again?.id===task.first&&!n.redone)n.redone={...stamp(e),retry:!!task.rework}
  }
  const f=b.unfinished
  if(!i&&f?.start===task.first&&f.key===key&&task.rework){
    openPage(b,f,e,task.paths)
    delete b.unfinished
  }
}
// Materialise after the encounter which caused it. No encounter is
// scheduled for the notebook and a missing reply never means a rejection.
export function speakPencil(j){
  const {w}=j,b=w.pencil,t=b?.pending
  if(!t)return
  delete b.pending
  const n=b.pages.find(p=>p.id===t.leaf)
  if(!n||w.tick!==t.tick)return
  const g=recipes[n.key],who=t.who,person=cast[who].name
  if(t.back){
    if(n.show?.who!==who||!n.result||n.back)return
    const r=n.result,other=n.try.changed?recipes[n.try.other]?.name:null
    const reply=r.retry?'我也在这儿重来了一次。':other?'本来先想做'+other+'，想起你翻过来的那页，就换了。':'我原来也想试这个。'
    const e=j.emit('sketchBack',[0,who],t.place,person+'提起那张改过的草稿',
      person+'说：“'+g.name+'，我也做成了。'+reply+'”',
      '第 '+r.day+' 天做成的。今天再碰面，才把这件事讲出来。',
      '下回再碰到不顺手的地方，愿意把修改的过程也讲出来。',{field:g.field,item:n.key,prev:[t.met,n.show.id,r.id],weight:7})
    n.back={...stamp(e),met:t.met,...(other&&!r.retry&&{other:n.try.other})}
    lean(b,2)
    b.model={...stamp(e),key:n.key,who}
  }else{
    if(n.show)return
    const e=j.emit('sketchShare',[0,who],t.place,'把'+g.name+'改过的那一页翻给了'+person,
      '“这里。'+g.flaw+'。后来我试了试，'+g.fix+'，就好了。”',
      t.encouraged?'要翻过去时，想起桌边那句“我也有重来好几次的时候”。':
      n.gift?.who===who?'那次只把做好的那一份送给了'+person+'。这回想连不顺手的地方也说说。':
      n.source?.who===who?'最早就是和'+person+'聊到的。':'刚好谈得来，也许这一步对别人有用。',
      person+'听过了。要不要试，得看自己的打算。',{field:g.field,item:n.key,prev:[t.met,n.id,n.fault.id,n.gift?.id,b.model?.id],weight:5})
    n.show={...stamp(e),met:t.met,who,...(t.encouraged&&{encouraged:true})}
  }
  b.lastTalk=w.tick
}

// Add one small, expiring preference *only* when selecting a free project.
// Work already under way, physical needs, promises, orders, and the user's
// explicit plan are decided elsewhere. Read-only calls never consume it.
export function pencilBid(w,p,role){
  const b=w.pencil
  if(!b||role||p.project||p.idea?.until>=w.tick||p.n.rest<=20||p.n.food<=24||p.coins<6||
    w.promises?.some(t=>t.a===p.id||t.b===p.id))return
  if(!p.id){
    const t=w.tide?.thoughts.at(-1)
    if(t?.status==='open'&&t.until>=w.tick)return
  }
  const pick=b.pages.findLast(n=>p.id?
    n.show?.who===p.id&&!n.try&&w.tick>n.show.tick&&w.tick-n.show.tick<=day*6:
    !n.again&&((n.back&&w.tick>n.back.tick&&w.tick-n.back.tick<=day*5)||
    (!n.show&&active(w,n)&&w.tick-n.tick>=day&&w.tick-n.tick<=day*4&&
      (b.openness<0||n.answer?.kind==='slow'))))
  if(!pick)return
  const prev=p.id?pick.show:pick.back||pick
  const since=!p.id&&!pick.back&&pick.answer?pick.answer:prev
  const add=(p.id?19:pick.back?15:12)-Math.floor((w.tick-since.tick)/day)
  const g=recipes[pick.key]
  const why=p.id?'上回'+w.name+'摊开那一页，讲到「'+g.fix+'」。我也想试试'+g.name+'。':
    pick.back?cast[pick.show.who].name+'也做成了'+g.name+'。我想把我的办法再试一回。':
    '上次'+g.flaw+'。我想自己再试一次，看看还会不会卡在这里。'
  return {leaf:pick.id,key:pick.key,id:prev.id,day:prev.day,add,why,after:!!pick.back}
}
export function pencilPick(w,p,list,bid){
  if(!bid)return
  const pick=list[0]
  if(!pick.pencilWeight)return
  const old=list[1]
  const changed=!!old&&old.value>pick.value-pick.pencilWeight+1e-8
  const other=changed?old.key:pick.key
  pick.sketch={leaf:bid.leaf,id:bid.id,day:bid.day,other,changed,after:bid.after}
  pick.prev=[bid.id,...pick.prev]
  if(changed)pick.why=bid.why
}
export function pencilStart(w,p,choice,e){
  const hint=choice.sketch
  if(!hint)return
  const n=w.pencil.pages.find(t=>t.id===hint.leaf)
  if(!n)return
  const row={...stamp(e),other:hint.other,changed:hint.changed}
  if(p.id)n.try=row
  else n.again=row
  p.project.sketch={leaf:hint.leaf}
}
export function pencilPins(w,add){
  const b=w.pencil
  if(!b)return
  for(const n of b.pages){
    for(const f of [n,n.fault,n.gift,n.show,n.try,n.result,n.back,n.again,n.redone,n.source,n.reminds]){
      if(f){add(f.id);add(f.met)}
    }
  }
  for(const r of [b.model,b.echo,b.unfinished])if(r)add(r.id)
}
export function checkPencil(w,fail){
  const b=w.pencil
  if(!b)return
  if(b.v!==1||b.pages.length>8||!Number.isInteger(b.openness)||Math.abs(b.openness)>2||new Set(b.pages.map(n=>n.id)).size!==b.pages.length)fail.push('sketchbook')
  for(const n of b.pages){
    const bad=f=>f&&(!Number.isSafeInteger(f.id)||f.id>w.eid||!Number.isInteger(f.day)||f.day>w.day)
    const a=n.answer
    if(!recipes[n.key]||!(n.fault?.id<n.id)||[n,n.fault,n.gift,n.show,n.try,n.result,n.back,n.again,n.redone].some(bad)||
      n.gift&&(!(n.id<n.gift.id)||!n.gift.who)||
      a&&(!['same','slow'].includes(a.kind)||bad({...a,id:a.after})||a.after<n.id||n.show&&a.after>=n.show.id||!Number.isInteger(a.tick)||a.tick<n.tick||a.tick>w.tick)||
      n.show&&(!(n.show.met>n.id&&n.show.id>n.show.met)||!n.show.who||!cast[n.show.who])||
      n.try&&!(n.try.id>n.show?.id)||n.result&&!(n.result.id>n.try?.id)||
      n.back&&!(n.back.met>n.result?.id&&n.back.id>n.back.met)||n.again&&!(n.again.id>n.id)||
      n.redone&&!(n.redone.id>n.again?.id))fail.push('sketch sequence '+n.id)
  }
}
