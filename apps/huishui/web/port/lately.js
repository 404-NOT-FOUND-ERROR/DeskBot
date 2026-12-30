// What can this particular resident tell me? Only use settled facts known
// to them. A neighbour making an object isn't a reply until they meet again.
import {objects,tagName} from './omens.js'
import {strand} from './lifeline.js'
import {ideaOf} from './handmarks.js'

const fact=(e,kind,rank,headline,line,who=0,work=0)=>({
  id:e.id,day:e.day,kind,rank,headline,line,who,work
})
function evidence(t,who,item){
  const paths=t.paths||[]
  const p=paths.find(a=>a.changed)||paths.find(a=>a.who)||paths[0]
  const name=item(t.key)
  if(!p)return null
  const line=p.who?who(p.who)+'和我聊过'+(p.item?'「'+p.item+'」':'这个办法')+'。':
    p.via==='desk'?p.label+'也在我考虑的事情里。':
    p.item?'我想起了「'+p.item+'」。':'我还记得'+p.label+'。'
  const result=p.changed&&p.other?'我原先最想做的是'+item(p.other)+'，临时换了主意。':
    p.other===t.key?'我本来就想做这个，正好。':'后来我动手试了试。'
  const source=p.via==='world'?p.label:''
  return {...fact(t,p.via,71+(p.changed?12:0),'做成了'+name,line+result,p.who,t.id),
    source,link:p.ids?.at(-1)||p.root,root:p.root}
}

// Keep this a view. No RNG, requests, clock, acknowledgements or writes.
export function lately(w,read,who,item){
  const z=w.identity
  const now=w.eid
  const boundary=Number.isSafeInteger(read)&&read>=0&&read<=now?read:0
  const journal=[]
  const add=r=>{if(r&&r.id>boundary&&r.id<=now&&w.day-r.day<=42)journal.push(r)}
  const work=(z.round?.works||[]).filter(t=>w.day-t.day<=42)
  const seen=new Set()
  // Retain the most recent proof from each prior outfit when a new
  // round has already replaced the everyday workbench.
  for(const q of z.wishes){
    const r=q.role
    if(!r)continue
    if(q.status==='open'||q.status==='agreed'||q.status==='later'){
      const t=q.status==='agreed'?'我们约好了':q.status==='later'?'夹在书里的念头':'有件事想跟你商量'
      add(fact(q,'ask',103,t,'我想成为「'+r.name+'」。'+q.story))
    }
    for(const step of strand(q,who,item)){
      const friend=r.who&&who(r.who),goal=item(r.goal)
      if(step.k==='heard'&&r.answer)add(fact(step,'life',96,friend+'也做了'+goal,
        '碰面时，'+friend+'才告诉我，上次的两张草图一直记着呢。'+(r.answer.retry?'第一回没做好，重试才成。':'我又想动手试一回了。'),r.who))
      if(step.k==='visit')add(fact(step,'life',73,'把两张草图摊开',
        '碰见'+friend+'，我把'+item(r.key)+'和'+goal+'的做法讲了一遍。',r.who))
      if(step.k==='fulfilled')add(fact(step,'life',80,step.head,'换上'+r.name+'时惦记的那件东西，这次也做出来了。',0,step.id))
      if(step.k==='done')add(fact(step,'life',85,step.head,r.done.changed?
        '原先想做'+item(r.done.other)+'。可我还记得，换上'+r.name+'时说过要试一试这个。':'换上'+r.name+'时惦记的事，我试过啦。',0,step.id))
      if(step.k==='worn')add(fact(step,'life',62,'换上了'+r.name,'衣服是新的，还记得以前的事。接下来，想试试'+goal+'。'))
    }
    for(const t of [r.origin,r.also].filter(Boolean))if(!seen.has(t.id)){
      seen.add(t.id)
      add(evidence(t,who,item))
    }
  }
  for(const t of work)if(!seen.has(t.id)){
    add(evidence(t,who,item))
    const former=work.find(a=>a.key===t.key&&a.day<t.day)
    if(former)add(fact(t,'again',53,'又做了一回'+item(t.key),
      '第 '+former.day+' 天做过一回。'+(t.retry?'这回做坏了一次，返工才做好。':'隔了 '+(t.day-former.day)+' 天，这一页又画上了它。'),0,t.id))
    else add(fact(t,'hands',37,'做成了'+item(t.key),t.retry?'做坏了一次，返工才做好。':'手边又多了一件成品。',0,t.id))
  }
  for(const m of w.hands?.pages||[]){
    const object=objects[m.k]
    if(!object||!m.met||!m.who)continue
    const person=who(m.who)
    const source=m.owner===true||m.owner===0?'桌边捎话':tagName({src:m.source})
    const maker=m.maker===0?'我':who(m.maker)
    if(m.habit)add(fact(m.habit,'habit',79,'窗边多了'+ideaOf(m).feature,'又做了一回'+item(m.key)+'，想起和'+person+'聊过的事。「'+ideaOf(m).title+'」，这张纸片我要留着。',m.who,m.repeat?.id))
    add({...fact(m,'met',64,'和'+person+'聊起'+object.item,
      maker+'用它做了'+object.work+'。见面时，我们想到了'+item(m.key)+'。',m.who),
      source,root:m.from,link:m.met.id})
  }
  // Never fill an empty page with unrelated headlines, imagined dialogue
  // or the contents of an unsent letter. Select one of each kind, prefer
  // fresh evidence, and display the selected events in time order.
  const weight=t=>t.rank-Math.min(90,Math.max(0,w.day-t.day)*7)
  const selected=[],used=new Set(),types=new Set(),sources=new Set(),headlines=new Set()
  for(const t of journal.sort((a,b)=>weight(b)-weight(a)||b.id-a.id)){
    const what=t.headline.replace(/^又做了一回|^做成了|^做出了/,'')
    if(types.has(t.kind)||headlines.has(what)||used.has(t.work||t.id)||t.root&&sources.has(t.root))continue
    headlines.add(what)
    selected.push(t);types.add(t.kind);used.add(t.work||t.id);if(t.root)sources.add(t.root)
    if(selected.length===3)break
  }
  const recent=work.filter(t=>w.day-t.day<7)
  const counts=new Map()
  for(const t of recent)counts.set(t.key,(counts.get(t.key)||0)+1)
  const best=[...counts].sort((a,b)=>b[1]-a[1]||recent.findLast(t=>t.key===b[0]).id-recent.findLast(t=>t.key===a[0]).id)[0]
  const remembered=best&&best[1]>=2?{key:best[0],name:item(best[0]),count:best[1],days:new Set(recent.filter(t=>t.key===best[0]).map(t=>t.day)).size}:null
  return {rows:selected.sort((a,b)=>a.id-b.id),remembered,cut:boundary,now}
}
