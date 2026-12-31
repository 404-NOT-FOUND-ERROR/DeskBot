// Describe the recorded chain without interpreting an unseen news item,
// an unrelated coincidence or a wish as something already accomplished.
export function strand(q,who,item){
  const r=q?.role
  if(!r)return []
  const out=[],self=who(0),goal=item(r.goal),friend=r.who&&who(r.who)
  function line(k,o,head,note,ids=[],teaser){
    out.push({k,head,note,teaser,id:o.id,day:o.day,ids:[...new Set([...ids,o.id].filter(Boolean))]})
  }
  for(const t of [r.also,r.origin].filter(Boolean)){
    const main=t.id===r.work
    for(const a of t.paths||[]){
      const found=a.found==null?null:who(a.found)
      const intro=a.via==='desk'?a.label:a.item?'「'+a.item+'」':a.label
      const story=a.item?[
        a.carrier&&a.via!=='desk'?a.carrier+'带到镇上':'',
        found?found+'收下了它':'',
        a.who?who(a.who)+'和'+self+'碰面，谈起了它的用法':''
      ].filter(Boolean).join('。')+'。':a.pencil?'又翻到改过的那一页，想亲手再试一次。':a.via==='desk'?'选进了这次的手艺练习。':'一封约稿信，带来了一点想法。'
      const teaser=a.item?(a.carrier&&a.via!=='desk'?a.carrier+'带来':'镇上收到')+intro:undefined
      line(a.via,{id:a.root,day:a.day||t.day},intro,story,a.ids,teaser)
    }
    const decisive=t.paths?.find(a=>a.changed)
    const other=decisive&&item(decisive.other)
    const note=other?'这一次，'+item(t.key)+'超过了原本排在前面的'+other+'。':
      t.paths?.some(p=>p.other)?'这一次，原先排在前面的也是它。':t.changed?'上一次的愿望影响了这回的选题。':
        main?'这件做完的作品，后来出现在草图里。':'也是这段日子里练过的一门手艺。'
    line('made',t,'做成了'+item(t.key),note,[t.start])
  }
  const m=r.meeting||q.events?.find(a=>a.id===r.contact)
  if(m&&friend){
    const title=m.idea?friend+'和'+self+'聊起「'+m.idea+'」':self+'和'+friend+'一起做过的事'
    line('meeting',m,title,m.title+'。',[m.idNote])
  }
  if(r.turn&&r.turn.id!==r.work)
    line('again',r.turn,'又做了一回'+item(r.turn.key),r.turn.why+'。',r.visits?.map(a=>a.id))
  line('idea',q,'想成为'+r.name,q.story,r.sketch?[r.sketch.fault,r.sketch.id,r.sketch.show,r.sketch.back]:[])
  if(r.worn)line('worn',r.worn,'换上了新造型','带着原来的记忆，惦记上了'+goal+'。')
  if(r.fulfilled&&r.done?.id!==r.fulfilled.id)
    line('fulfilled',r.fulfilled,'做出了'+goal,'那天想试的东西已经做出来了。这一次由手头的安排决定先做什么。',[r.fulfilled.start])
  if(r.done)line('done',r.done,(r.fulfilled?.id<r.done.id?'又做了一回':'做出了')+goal,r.done.changed?'这身造型让它放下了原先更想做的'+item(r.done.other)+'，先试了'+goal+'。':'喜欢的事刚好和愿望合上了。',[r.done.start])
  if(r.shown)line('visit',r.shown,'把做法讲给'+friend,'见面时，'+self+'摊开两张草图，讲起了'+item(r.key)+'和'+goal+'。',[r.shown.met])
  if(r.neighbour&&r.answer?.id!==r.neighbour.id)
    line('neighbour',r.neighbour,friend+'也做了'+goal,'这时'+self+'还没听说。这一回按'+friend+'自己的安排动手。',[r.neighbour.start])
  if(r.answer)line('answer',r.answer,friend+(r.neighbour?.id<r.answer.id?'又做了':'也做了')+goal,
    (r.answer.changed?'那次聊天让'+friend+'改变了主意，原先想做的是'+item(r.answer.other)+'。':'这件事也合'+friend+'的心意。')+'这时'+self+'还不知道。',[r.answer.start])
  if(r.heard)line('heard',r.heard,'碰面，听到回音',friend+'亲口告诉'+self+'，自己也做了'+goal+'。'+self+'又想动手试一回了。',[r.heard.met])
  return out.sort((a,b)=>a.id-b.id)
}
