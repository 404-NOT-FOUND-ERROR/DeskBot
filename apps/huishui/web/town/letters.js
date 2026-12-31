import {s,w,D,lab,$,$$,I,e,hm,md,sprite,title,look,stamp,place,empty,btn,ico,pill,kind,tag,tab,field,link,sign,shortTime,inTicks,item,cue,query,option,residents,means,openDialog,close,toast,dif,request} from './ui.js'
import {pageFor,threads} from '../port/pegs.js'
import {giftScope,giftMemory,groundedGift} from '../port/gift-memory.js'
import {pagesOf,pencilReply} from '../port/pencil.js'
const human=(k,v)=>k==='weather'?D().skyNames[v]:k==='focus'?v+' 分钟':v
const messages={
  paper:'把匿名图样夹到集市的木板上。两位街坊会各出一个主意，你也可以替喜欢的想法画个圈。',rhythm:'只记这个作息标签。七天内有三天相似，街坊有空时会约它碰头。',
  music:'选一种曲风，街坊会受它影响。过上一夜，可能还会有人轻轻哼出来。',
  letter:'选一个你愿意分享的念头。收到信的居民会把它放进下一件作品的考虑里。',
  recipe:'随食谱送一份原料。小满会决定把它用在哪里。',sky:'一张天文简报会改变今晚的观测条件。',festival:'镇上的集市多出一个摊位。',visitor:'过路人和镇上的同行一起分享小窍门。',weather:'改变今天余下的时间。小雨有利于收成，起风会让码头暂停。',focus:'把已经结束的一段专注留在镇里。这里不会启动真实计时器。',alarm:'随着晨钟送来一枚海螺。这里只模拟闹钟到点。',season:'给温室捎一张节气明信片，看看大家会学到什么。'
}
export const optionsFor=(k,current)=>D().channels[k].map(x=>option(x,human(k,x),current)).join('')
export function noteOptions(k,current){
  return `<div class="chips topics">${D().channels[k].map((x,i)=>`<label><input type="radio" name="value" value="${e(x)}" ${current?x===current?'checked':'':!i?'checked':''}><span>${e(human(k,x))}</span></label>`).join('')}</div>`
}
export function postForm(k='letter',value=null,to=0){
  s.post=k
  const titleText={paper:'让一张纸条漂去集市',rhythm:'把作息告诉街坊',letter:'给小镇寄封信',weather:'把天气捎到镇上',music:'带一张唱片来',recipe:'寄一张食谱',focus:'一起专注过的时间'}
  const cloud=s.data.cloud.ready
  openDialog(titleText[k]||'带一件新鲜事来',`<div class="stack">
    <div class="postTypes">${Object.entries(D().topics).map(([id,t])=>btn('post:'+id,t.name,t.symbol,'typeBtn'+(id===k?' picked':''))).join('')}</div>
    <button class="feedHint" data-a="dropbox">${I('shelf',19)}<span>投喂箱 · 从文件或一段文字里找灵感</span>${I('right',16)}</button>
    <form class="stack" id="post" data-kind="${k}">
      <div class="postIntro"><div class="mailArt">${sprite(k==='letter'?5:k==='recipe'?1:k==='sky'?4:0,79)}</div><div><h3>${e(D().labels[k][0])}</h3><p>${e(messages[k].replace('小满',w().name))}</p></div></div>
      ${k==='letter'?`<label class="formRow"><b>交给谁</b><select name="to">${residents(to)}</select></label>`:''}
      ${noteOptions(k,value)}
      ${k==='letter'?`<label class="formBlock">想留在本机信封里的话 <small>选填</small>
        <textarea name="text" placeholder="写下是什么让你想到了这件事。" maxlength="72" rows="2"></textarea>
        <small>正文只保存在本机信箱，模拟只使用选中的主题，不会把正文发给模型。</small></label>`:''}
      <div class="actions apart">${link('mailbox','看信箱 · '+w().inputs.length+' 条')}<button class="btn primary">${I('send')}${k==='letter'?'交给北北':'送进小镇'}</button></div>
    </form></div>`,'letterDialog')
}
export function mailbox(){
  const list=w().inputs.slice().reverse()
  openDialog('信箱里的回音',`<div class="stack"><p>未送达的信可以撤回。已送达后可以删除本机正文，已发生的相处、主题和结果仍保留在历史里。</p>
    ${list.map(t=>`<article class="letterRow"><div class="linehead"><b>${I(D().topics[t.k].symbol,17)}${e(D().labels[t.k][0])} · ${e(t.human)}</b>${t.status==='queued'?tag('预计 '+stamp(inTicks(t.when)),'warm'):tag('已送达')}</div>
    <small>${e(stamp(t.at))} · ${e(t.source)} → ${e(t.k==='letter'?title(t.receiver):place(t.place))}</small>
    ${t.text?`<p>${e(t.text)}</p>`:''}
    <div class="linehead">${btn('echo:'+t.id,t.status==='queued'?'跟着它去看看':'看看后来 · '+(t.echoes?.length||0)+' 条记录','movie','btn traceLetter')}</div>
    <div class="actions apart">${link('event:'+(t.reply||t.id),t.reply?'发生了什么':'查看寄出记录')+btn('forget:'+t.id,t.reply?'删除本条':'撤回这封','','link mutedBtn')}</div>
    </article>`).join('')||empty('还没收到来自另一边的消息。','mail')}
    ${btn('post:letter','再寄一封','pen','btn primary')}</div>`,'letterDialog')
}
export function chat(who=0,event=null){
  const cloud=s.data.cloud
  if(!s.peer||s.peer.who!==who||s.peer.slot!==s.slot||s.peer.run!==s.data.run){
    s.chat=[];s.peer={who,slot:s.slot,run:s.data.run}
  }
  const speaker=title(who),p=w().people[who]
  s.context=event
  const pages=threads(w())
  const marked=pages.some(m=>m.worn?.look===w().identity.wear&&(!who||m.who===who))
  const paired=w().markets?.current?.shared&&(!who||w().markets.current.friend===who)
  const personal=marked?'衣角上的记号有人认出来吗？':paired?'周六为什么一起摆摊？':
    pages.some(m=>who?m.who===who:m.habit)?'最近跟谁学了新习惯？':null
  const top=w().hands?.ridges?.at(-1)
  const roof=top&&(!who||who===top.who)?['屋顶小船的图案是怎么来的？']:[]
  const quick=event?['那件事后来呢？']:['你在忙什么？','为什么？',...(personal?[personal]:[]),...roof,'谁和你最熟？',!who?'最近有什么愿望？':'最近有什么故事？',...(!who?['接下来想做什么？']:[]),'最近在学什么？',...(!who&&w().inputs.some(t=>t.k==='paper'&&t.reply)?['还记得那张字条吗？']:[])]
  if(!who&&!event&&pagesOf(w()).length)quick.splice(2,0,'你最近在意什么？')
  openDialog('和'+speaker+'聊聊',`<div class="chatFlex">
    <div class="speaker">${sprite(who,58)}<span><b>${e(speaker)} · ${e(who?D().cast[who].job:look().name)}</b><small>${e(place(p.place))} · ${e(p.doing)}</small></span>
    ${tag(cloud.ready?'可选 DeepSeek':'本机回应')}</div>
    <div class="chatLog" aria-live="polite"></div>
    <div class="quickChat">${quick.map((q,i)=>btn('say:'+i,q,'','quickQ')).join('')}</div>
    <form id="question" class="stack">
      <div class="chatInput"><input name="question" id="questionText" autocomplete="off" placeholder="想知道它今天过得怎么样…" maxlength="160" required><button class="btn primary" type="submit" aria-label="发送">${I('send')}</button></div>
      ${cloud.ready?`<label class="checkLine"><input name="consent" type="checkbox">本次允许把问题、近况、备选打算和最多 5 条经历交给 DeepSeek</label>`:'<small>本机根据小镇记录回答。也可以试试“招牌叫只尝一口”或“给我看看宇航员”。</small>'}
      ${w().tidings?.owner?'<small>手写的这句话可以留下一份灵感。原句不进镇史，可在「天外来物」里关闭。</small>':''}
    </form>
    </div>`,'chatDialog')
  s.quick=s.defaultQuick=quick
  paintChat()
}
function promptAction(r,i){
  const b=r.draft
  if(!b)return ''
  const label={sign:'看招牌草稿',outfit:'看看这身',wardrobe:'打开愿望簿',style:'看局部预览',tailor:'去图上指一指',idea:'记下这个打算 · '+b.label}[b.type]
  return label?btn('draft:'+i,label,'pen','link'):''
}
function notebook(id){
  const page=pageFor(w(),id)
  return page?link('port:sill:'+page,'翻到这页手记'):''
}
export function paintChat(){
  const log=$('.chatLog');if(!log)return
  const peer=s.peer.who
  const p=w().people[peer]
  const intro=peer?D().cast[peer].persona:look().phrase
  const last=s.chat.at(-1)
  const page=!peer&&!s.context&&last?.leaf&&pagesOf(w()).find(n=>n.id===last.leaf)
  const follow=page?['你最初怎么想的？',...(page.answer?['还记得我那句话吗？']:[]),'后来呢？','那你现在呢？']:[]
  s.quick=page?[...follow.filter(q=>!s.chat.slice(-4).some(a=>a.leaf===page.id&&a.question===q)),
   ...s.defaultQuick.filter(q=>!['为什么？','你最近在意什么？'].includes(q))]:s.defaultQuick
  $('.quickChat').innerHTML=s.quick.map((q,i)=>btn('say:'+i,q,'','quickQ')).join('')
  log.innerHTML=(s.chat.length?'':`<div class="bubble fromTown"><span>${e('我在'+place(p.place)+'，'+p.doing+'。'+(!peer?intro:''))}</span></div>`)+s.chat.map((x,i)=>`
    <div class="bubble mine"><span>${e(x.question)}</span></div>
    <div class="bubble fromTown"><span>${e(x.line??'…')}</span>
     ${x.event||x.suggest?`<div class="actions">${x.event?link('event:'+x.event,'看这段经历'):''}${x.suggest?btn('propose:'+x.suggest,'把“'+x.suggest+'”写成信','mail','link'):''}</div>`:''}
     ${x.leaf?link('pencil:'+x.leaf,'翻到草稿背面','pen'):notebook(x.event)}${promptAction(x,i)}
     ${x.source?`<small>${x.source==='deepseek'?'DeepSeek':x.reason?e(x.reason)+' · 本机回应':'本机回应'}</small>`:''}
    </div>`).join('')
  log.scrollTop=log.scrollHeight
  $('#question button').disabled=!!s.talking
}
export async function sendChat(question,leaf=null){
  if(s.talking||!question?.trim())return
  const peer=s.peer,el=$('#question'),remote=!!el?.elements.consent?.checked
  const q={question:question.trim(),who:peer.who,run:peer.run,remote,consent:remote,event:s.context,after:s.chat.at(-1)?.event??null}
  if(el?.elements.consent)el.elements.consent.checked=false
  if(el)el.elements.question.value=''
  const record={question:q.question}
  s.talking=true;s.context=null;s.chat.push(record);if(s.chat.length>24)s.chat.shift()
  paintChat()
  try{
    q.leaf=leaf||(!q.event&&s.chat.at(-2)?.leaf)||undefined
    const line=pencilReply(w(),q,D())
    if(line){
      Object.assign(record,line)
      return record
    }
    delete q.leaf
    const scope=giftScope(w(),q,D())
    let gift
    if(scope){
      const result=await request('query',{op:'history',run:q.run,...scope.filter},peer.slot)
      if(s.peer!==peer||s.data.run!==q.run||s.slot!==peer.slot)return
      gift=giftMemory(scope,result.events,D())
      if(gift?.event)q.event=gift.event.id
    }
    const data=gift?.reply||await request('ask',q,peer.slot)
    Object.assign(record,groundedGift(gift,data))
  }catch(err){record.failed=true;record.line='这一次没送到。'+err.message}
  finally{s.talking=false;paintChat()}
  return record
}
