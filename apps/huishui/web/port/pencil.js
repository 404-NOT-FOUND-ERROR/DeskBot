// The margin belongs to the maker. The recipient's private work is not a
// reply. Only an actual later conversation can put it on this side of the page.
export const stamp=e=>({id:e.id,day:e.day,tick:e.tick})
export const notebook=()=>({v:1,pages:[],openness:0,lastTalk:-1000})
export function lean(book,n){book.openness=Math.max(-2,Math.min(2,book.openness+n))}
export function sourceOf(paths){
  const a=paths?.find(t=>t.changed&&t.who)||paths?.find(t=>t.changed)||paths?.find(t=>t.who)||paths?.[0]
  if(!a)return
  // No letter, task text, sign or free-form conversation is copied.
  if(a.meeting?.id&&a.who)return {id:a.meeting.id,who:a.who,item:a.item,idea:a.meeting.idea,changed:a.changed,other:a.other,day:a.meeting.day}
  if(a.root&&a.via==='desk')return {id:a.root,desk:true,day:a.day,label:a.label,changed:a.changed,other:a.other}
  if(a.root&&a.item)return {id:a.ids?.at(-1)||a.root,item:a.item,day:a.day,changed:a.changed,other:a.other}
}
export function openPage(book,fault,done,paths){
  const note={...stamp(done),key:done.item,fault:stamp(fault),source:sourceOf(paths),before:book.openness}
  if(book.model&&done.day-book.model.day<=14)note.reminds={...book.model}
  lean(book,-1)
  note.atFix=book.openness
  book.pages.push(note)
  if(book.pages.length>8){
    const free=book.pages.findIndex(a=>a.back||!a.show||done.tick-a.show.tick>14*48)
    book.pages.splice(free>=0&&free<8?free:0,1)
  }
  return note
}
export function given(book,note,e,who){
  if(!note||note.gift||!who)return
  lean(book,1)
  note.gift={...stamp(e),who}
}
export function heard(book,e,who){
  if(!who)return
  lean(book,1)
  book.echo={...stamp(e),who}
}
// Compatibility for the still-running edition and existing saves. We can
// pair an old failure only with a retry of that exact start, never by title.
// Do not invent a past conversation or rerun a decision during migration.
export function recollect(w){
  if(w.pencil)return w.pencil
  if(w.edition!==4||w.pencil===false)return notebook()
  const book=notebook(),facts=w.tide?.facts||[],works=w.identity?.round?.works||[]
  for(const e of facts){
    if(e.who!==0)continue
    if(e.type==='echo'&&w.tide?.work?.some(a=>a.told?.id===e.id))heard(book,e,e.friend)
    if(e.type==='ready'){
      const work=works.find(a=>a.retry&&a.id===e.id&&a.key===e.item)
      const fault=work&&facts.findLast(a=>a.who===0&&a.type==='fail'&&a.item===e.item&&a.id>work.start&&a.id<e.id)
      if(fault)openPage(book,fault,e,work.paths)
    }
    if(e.type==='share'){
      const n=book.pages.at(-1)
      const last=facts.findLast(a=>a.id<e.id&&a.who===0&&a.type==='ready')
      if(n&&n.id===last?.id&&n.key===e.item&&e.tick-n.tick<=48)given(book,n,e,e.friend)
    }
  }
  const p=w.people?.[0]?.project
  const f=p?.rework&&p.phase==='work'&&facts.findLast(a=>a.type==='fail'&&a.who===0&&a.id>p.first&&a.item===p.key)
  if(f)book.unfinished={...stamp(f),key:p.key,start:p.first}
  return book
}
export function lastWord(n){
  return [n.back,n.redone,n.show,n.gift,n].filter(Boolean).sort((a,b)=>b.id-a.id)[0]
}
export const pagesOf=w=>[...recollect(w).pages].sort((a,b)=>lastWord(b).id-lastWord(a).id)
export const mentions=(n,id)=>[n,n.fault,n.gift,n.show,n.back,n.again,n.redone].some(a=>a?.id===id)
export function pageWords(n,defs){
  const g=defs.recipes[n.key],name=i=>defs.cast[i]?.name,who=name(n.show?.who),recipient=name(n.gift?.who)
  const line=n.key==='bell'?'可要画在纸上，我还想画那两片挤在一起的。':
    n.key==='jelly'?'收得正好的果酱谁都爱看。稀得往下滴的那一勺呢？':
    n.key==='scope'?'那颗重影的星，我想在纸上留一对。':
    n.key==='puff'?'画得最像的，偏偏是扁下去的那一只。':
    n.key==='basket'?'我想把那颗漏下去的籽也画进去。':
    n.key==='flower'?'花瓣上那道折线，画出来倒像条小河。':
    ({gear:'卡住的那颗齿，我想在旁边点个小红点。',dial:'我想把两道影子都留着，一长一短。',cake:'要是翻过来看，第一块米糕的底下少了个角就好玩了。',loaf:'我想在旁边画两只胖一点的面团，慢慢等它们醒。',tart:'卷起来的那个角，倒像一弯小月亮。',pie:'我想给流出来的那滴果汁画个小尾巴。',card:'那团墨，远远看倒像片星云。',chart:'船得画在旁边。万一下回又认错了呢？',light:'歪着的那根灯芯，好像在听人说话。',mintpot:'我想把盆底也画出来。最要紧的一笔，偏偏在底下。',drink:'我想在第一杯旁边画张皱起鼻子的脸。',coat:'那根不听话的线头，正好能画个问号。',sail:'我想把它走歪的那条路也画在水上。',soup:'我想给那圈油花画一对圆眼睛。'})[n.key]||'我想把改过的地方也留在纸边。'
  const origin=n.source
  const from=origin?.who?'和'+name(origin.who)+'聊起'+(origin.item||'那件事')+'，'+
    (origin.changed&&defs.recipes[origin.other]?'我把'+defs.recipes[origin.other].name+'往后排了。':'我也想试试。'):
    origin?.desk?(origin.label||'你捎来的那句话')+'，我还记得。':
    origin?.item?'想起镇里的'+origin.item+'，我也想动手。':''
  const correction=g.flaw+'。后来我试着'+g.fix+'，这次成了。'
  const past=n.reminds?'我想起'+name(n.reminds.who)+'来。上回那页翻过去，后来我们俩都做成了'+defs.recipes[n.reminds.key].name+'。':
    n.before>0?'我以为自己已经敢把画坏的地方摊开了。':n.before<0?'那天，我还想把不顺手的那一笔藏起来。':'那时候总觉得，做好了才好意思给人看。'
  const note=n.answer?.kind==='slow'?'你说可以慢慢来。我想先自己留一阵。':n.answer?.kind==='same'?'听你说也重来过，我就没那么怕人看见了。':''
  const thanks=recipient?'后来我把'+g.name+'送给了'+recipient+'。':''
  const changed=n.back?(n.result?.retry?'我一直以为，做得顺才值得讲给人听。下回碰见'+who+'，想问问那一步是怎么改的。':
    n.back.other?'没想到，我想藏起来的那一笔，倒让'+who+'改了主意。下次，我想先把这一步讲给人听。':
    '原来我费劲改的那一步，也值得讲给人听。下次想把两张一起带上。'):
    n.show?'已经给'+who+'看了。我有点想知道，换成'+who+'会怎么做。':
    note|| (recipient?'给'+recipient+'的是做好的那份。哪天碰见，我想把改过的地方也指给'+recipient+'看。':
    n.atFix<0?'先给我自己留一页吧。等我愿意了，再拿出来。':'要是有人也卡在这一步，我想把这页翻给人家看。')
  const why=n.back?who+'后来跟我说，'+g.name+'也做成了。'+(n.result?.retry?'原来，别人也有要重来一次的时候。':'我老想藏的那一步，也许正是旁人用得上的。'):
    n.show?'我把做'+g.name+'时不顺的地方讲给'+who+'听了。讲出来，好像也没那么难。':
    recipient?g.name+'送给'+recipient+'了。'+(n.key==='bell'?'要是只画最后那一稿，谁能看出我为什么把绳结分开呢？':'我想把头一回也留着。不然下次我就只记得做成的样子了。'):
    line+'下回再做'+g.name+'，我想一眼就找到上次卡住的地方。'
  const next=n.back?who+'亲口告诉我，后来也做成了'+g.name+'。'+(n.result?.retry?'也返工了一回。':n.back.other?'还说原本先想做'+defs.recipes[n.back.other].name+'呢。':'') :
    n.show?'我给'+who+'看过那一页了。后来有没有试，我还没听到回音。':
    thanks+(note||'改过的那一页还在我这儿。')
  const action=n.redone?(n.again.changed&&defs.recipes[n.again.other]?'本来想做'+defs.recipes[n.again.other].name+'。':'')+'又做了一回'+g.name+'。'+(n.redone.retry?'这回也不大顺手，我又改了一遍。':'这次一回就成了。'):''
  const whisper=n.back?who+'也做成了'+g.name+'，是'+who+'自己告诉我的。':
    n.show?'做'+g.name+'时改过的地方，我给'+who+'看了。':
    n.redone?'我又做了一遍'+g.name+'。那一页没白留。':
    n.key==='bell'?'两片贝壳挨得太紧的那一稿，我倒想留着。':g.name+'改过的那一笔，我想留着。'
  return {from,correction,past,note,thanks,changed,why,next,action,whisper,line}
}
// A disposition is a way of speaking, not a new fact for the model.
export function innerVoice(w){
  const b=w.pencil
  if(!b?.pages?.length)return ''
  if(b.openness>0)return '有点愿意把不顺手的那一步也讲给朋友听。'
  if(b.openness<0)return '遇到不顺的地方，想先自己琢磨，不急着给人看。'
  return '想让朋友看见做好的东西，又有点舍不得擦掉修改的痕迹。'
}
const local=(line,event,leaf)=>({source:'local',line,event,leaf})
// Specific questions stay on the chosen page, even after a change of outfit.
// In particular, a neighbour can't quote a page that hasn't been shown.
export function pencilReply(w,q,defs){
  const ask=q.question,person=q.who??0
  if(typeof ask!=='string'||!ask.trim()||ask.length>160||!w.people?.[person])return
  const explicit=q.leaf
  const general=/最近在意什么|最在意的事|(?:什么|这|那)件?事.*对你.*重要|为什么.*(?:在意这|舍不得那一)|你最舍不得|最近.*改观|想法.*变了|你变了吗|有什么心里话|心里最惦记/
  const subject=/那一稿|改过的那|画坏的|第一稿|留着.*稿|试稿|旧稿|不顺手的那|纸背|那一页你|重来那次|失败的那|改坏的|做坏的那/
  const follow=/^.{1,23}$/
  if(!general.test(ask)&&!subject.test(ask)&&!(explicit&&follow.test(ask)&&/^(?:那|所以)?(?:为什么|后来|然后|接着)(?:呢|呀|啊|怎么样了)?[?？。！]*$|改过|重来|再做|又做|原先|最初|我.*那句|你现在呢|后来.*呢|在意的|舍不得|跟.*说了|谁.*知道|谁.*见过|想法|哪一步|为什么.*在意|谁看|给谁看|怎么想|知道了吗|愿意|回音|怎么改|谁.*影响|什么变/.test(ask)))return
  const pages=pagesOf(w)
  const item=Object.values(defs.recipes).find(r=>ask.includes(r.name))
  const named=defs.cast.find(c=>c.id&&c.id!==person&&ask.includes(c.name))
  const n=pages.find(n=>(!explicit||explicit===n.id)&&(!q.event||mentions(n,q.event))&&(!item||item.id===n.key)&&
    (!named||[n.show?.who,n.gift?.who,n.source?.who].includes(named.id))&&(!person||n.show?.who===person||n.gift?.who===person))
  if(!n)return explicit||subject.test(ask)?local('这页的事，我还说不准。',null):undefined
  const g=defs.recipes[n.key],v=pageWords(n,defs)
  if(person){
    if(n.show?.who!==person)return local('我收到过'+g.name+'。怎么改的，我可没看过那一页。',n.gift.id,n.id)
    if(n.result)return local('那页上写着「'+g.fix+'」。我后来也做成了'+g.name+'。'+(n.result.retry?'我也重来了一回。':n.try?.changed?'本来想先做'+defs.recipes[n.try.other].name+'来着。':''),n.result.id,n.id)
    if(n.try)return local('我也动手试了试。还没做完，等一等再看吧。',n.try.id,n.id)
    return local('那页上写着「'+g.fix+'」。我看过，轮到自己做会怎样，得试了才知道。',n.show.id,n.id)
  }
  if(/我.*那句/.test(ask)){
    if(!n.answer)return local('这页边上还空着呢。',n.id,n.id)
    if(n.show?.encouraged)return local('那天碰见'+defs.cast[n.show.who].name+'，我差点就翻过去了。想起你说，你也会重来好几次，我才把手指停在那一行。',n.show.id,n.id)
    if(n.show&&n.answer.kind==='slow')return local('你说不用急，我就把它收了几天。后来碰到'+defs.cast[n.show.who].name+'，是我自己想讲了。',n.show.id,n.id)
    return local(n.show?'记得。你也重来过。可那天想给'+defs.cast[n.show.who].name+'看，还有我自己的缘故。':v.note,n.show?.id||null,n.id)
  }
  if(named&&n.show?.who!==named.id&&/知道|说了|给谁看|见过/.test(ask)){
    const line=n.gift?.who===named.id?'我把'+g.name+'送给'+named.name+'了。':''
    return local(line+'改过的那页，我还没给'+named.name+'看过。',n.gift?.who===named.id?n.gift.id:n.id,n.id)
  }
  if(/你现在呢/.test(ask))return local(v.changed,lastWord(n).id,n.id)
  if(/回音|后来|接着|然后|给谁|谁看|知道|说过|说了|见过/.test(ask))return local(v.next,n.back?.id||n.show?.id||n.gift?.id||n.id,n.id)
  if(/怎么改|哪一步|怎么做|怎么重来|怎么补/.test(ask))return local(v.correction,n.id,n.id)
  if(/以前|原先|最初|开头|谁.*影响/.test(ask))return local((v.from||'')+v.past,n.source?.id||n.fault.id,n.id)
  if(/再做|又做/.test(ask)&&n.redone)return local(v.action,n.redone.id,n.id)
  if(/改观|变了吗|想法|愿意|怎么想/.test(ask))return local(v.past+v.changed,lastWord(n).id,n.id)
  return local(v.why,n.back?.id||n.show?.id||n.gift?.id||n.id,n.id)
}
