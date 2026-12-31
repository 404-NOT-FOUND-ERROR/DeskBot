import {s,w,D,e,I,btn,link,lab,sprite,title,openDialog} from './ui.js'
import {emblems} from '../port/monograms.js'
import {pagesOf,pageWords,lastWord} from '../port/pencil.js'
import {tabFor,seeTab} from '../port/pencil-tab.js'

const art=(key,small=false)=>{
  const [base,detail]=emblems[key]
  const drawing=key==='bell'&&!small?`<path d="M47 18 Q72 -1 97 18 M35 20 Q69 24 109 19 M49 21 L49 57 M73 23 L73 70 M98 21 L98 46" stroke="#415a52"/>
   <g transform="rotate(-14 48 64)"><path d="M47 54 C39 57 31 65 35 70 Q39 75 43 73 Q49 79 53 74 Q60 76 62 69 Q59 58 47 54Z" fill="#edaf86"/><path d="M47 55 L44 71 M48 55 L53 71"/></g>
   <g transform="rotate(13 75 68)"><path d="M73 68 Q58 75 62 84 Q66 88 70 85 Q76 91 79 86 Q85 87 86 81 Q83 72 73 68Z" fill="#86bdac"/><path d="M73 69 L70 83 M75 70 L79 84"/></g>
   <path d="M98 44 Q85 51 87 61 Q91 67 96 63 Q101 68 104 63 Q111 63 110 57 Q108 49 98 44Z" fill="#f5d180"/>
   <path d="M98 45 L95 61 M99 46 L104 61 M22 60 Q24 68 27 69 M17 62 L20 68 M117 51 L122 46 M120 57 L127 56" />
   <path d="M62 36 l-6 4 6 4 M56 40 h13 M79 36 l6 4-6 4 M85 40 H73" stroke="#b56246" />`:
    `<g transform="translate(38 17) rotate(-8 32 32)"><path fill="#f6d796" d="${base}"/><path stroke="#ab5a3c" d="${detail}"/></g>`
  return `<svg class="pencilArt" viewBox="0 0 140 100" aria-hidden="true" fill="none" stroke="#375952" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 33 Q14 24 20 23 Q15 22 13 15 Q12 23 6 24 Q12 26 12 33 M123 70 L124 80 M119 75 L129 75" stroke="#c4853d"/>
    ${drawing} <path d="M32 91 Q70 87 106 92" stroke="#bb986f" opacity=".55" stroke-width="1.4"/>
  </svg>`
}
export function pencilStrip(read=0){
  const pages=pagesOf(w()),tab=tabFor(w(),s.data.run,pages)
  if(!pages.length)return ''
  const n=tab?.fresh?tab.page:pages[0]
  const tag=tab?.fresh?'夹着的那一页有下文了':'草稿背面'
  const pinned=tab&&!tab.fresh?link('pencil:'+tab.page.id,'夹着的草稿 · '+D().recipes[tab.page.key].name,'bookmark'):''
  if(!tab?.fresh&&lastWord(n).id<=read)return pinned||link('pencil:'+n.id,'翻翻草稿背面','pen')
  return `<button class="pencilStrip" data-a="pencil:${n.id}" type="button">${art(n.key,true)}<span><small>${lastWord(n).day===w().day?'今天':'第 '+lastWord(n).day+' 天'} · ${tag}</small><b>${e(pageWords(n,D()).whisper)}</b></span>${I('right',16)}</button>${pinned&&tab.page.id!==n.id?pinned:''}`
}
export function pencilBook(id){
  const t=w(),pages=pagesOf(t),tab=tabFor(t,s.data.run,pages)
  const n=pages.find(p=>p.id===id)||tab?.page||pages[0]
  const heading=t.name+'的草稿背面'
  if(!n){
    openDialog(heading,`<div class="stack"><p>这一页还空着。等${e(t.name)}亲手把没做好的东西改好，再回来看看。</p><div class="actions">${link('lately','看看近况')}${link('chat:0','聊两句')}</div></div>`)
    return
  }
  const a=pageWords(n,D()),g=D().recipes[n.key],i=pages.indexOf(n)
  const label=n.back?'碰面后，又添了一行':n.show?'这一页，我没翻过去':n.redone?'我又试了一回':n.answer?'读到你的话':'改好以后'
  const pinned=seeTab(t,s.data.run,n)
  const row=(v,k,line)=>v?`<button type="button" class="pencilRow" data-a="event:${v.id}:${n.id}"><span>第 ${v.day} 天</span><span><strong>${e(k)}</strong>${line?'　'+e(line):''}</span>${I('right',15)}</button>`:''
  const history=[
    [n.source,'起因',a.from],[n.fault,'没做好',g.flaw+'。'],[n,'改好了',g.fix+'。'],
    [n.gift,'送出去','把'+g.name+'送给了'+title(n.gift?.who)+'。'],
    [n.answer,'你捎的话',n.answer?.kind==='same'?'我也有重来好几次的时候。':'不急着给别人看。'],
    [n.show,'说给'+title(n.show?.who)+'听',n.show?.encouraged?'想起你说过，你也会重来。':'把改过的地方也讲了。'],
    [n.back,'再碰面',a.next],
    [n.redone,'又试了一回',a.action]
  ].filter(v=>v[0])
  const eligible=t.pencil&&!n.answer&&!n.show&&t.tick-n.tick<=480
  const near=[...new Set([n.show?.who,n.gift?.who].filter(Boolean))]
  const closed=!n.show&&t.tick-n.tick>480
  const waiting=n.show&&!n.back&&t.day>n.show.day
  const wish=t.identity.wishes.findLast(q=>q.role?.sketch?.id===n.id)
  if(wish)history.push([wish,'那次愿望','想成为'+wish.role.name+'。'+wish.role.sketch.memory])
  const order=a=>a.id??a.after+.5
  history.sort((x,y)=>order(x[0])-order(y[0]))
  const prev=pages[i+1],next=pages[i-1]
  const start=lab()&&s.data.marks?.find(m=>m.id===s.data.pencilStart)
  openDialog(heading,`<div class="pencilBook">
    <div class="pencilNav"><span>${start?'离线演练':lab()?'演练镇':'日常镇'}　/　第 ${t.day} 天</span>
      <div>${prev?btn('pencil:'+prev.id,'前一页','','quickQ'):''}<small>${pages.length-i} / ${pages.length}</small>${next?btn('pencil:'+next.id,'后一页','','quickQ'):''}</div>
    </div>
    <article class="pencilPaper">
      <div class="pencilTop"><div><small>${label}</small><h3>${e(g.name)}</h3><p>${e(a.past)}</p></div>${art(n.key)}</div>
      <p>${e(a.correction)}${e(a.line)}</p>
      <p class="pencilNow">${e((n.back?a.next:n.redone&&!n.show?a.action:'')+a.changed)}</p>
      <div class="pencilSign">${btn('pinDraft:'+n.id,pinned?'已夹好':tab?'改夹这一页':'夹住这页','bookmark','draftClip','aria-pressed="'+pinned+'"')}<span>${e(t.name)} ${I('pen',16)}</span></div>
    </article>
    <div class="pencilPeople">${btn('askPencil:'+n.id+':0','为什么舍不得？','chat','btn primary')}${near.map(id=>`<button type="button" data-a="askPencil:${n.id}:${id}" class="btn lineButton">${sprite(id,30)} 问问${e(title(id))}</button>`).join('')}</div>
    ${eligible?`<details class="pencilReply"><summary>在页边留一句话</summary><div>${btn('notePencil:'+n.id+':same','我也有重来好几次的时候。','','quickQ')}${btn('notePencil:'+n.id+':slow','不急着给别人看。','','quickQ')}</div><small>选一句留在本机。听完以后怎么做，由${e(t.name)}自己决定。</small></details>`:''}
    ${lab()&&t.pencil?`<div class="pencilWait">
      ${closed?`<small>已经过了十天，这页还留在${e(t.name)}自己手里。</small>`:waiting?`<small>第 ${n.show.day} 天给${e(title(n.show.who))}看过。到今天，${e(t.name)}还没听到回音。</small>`:''}
      <div class="pencilFoot">${!closed&&!n.back?link('nextPencil:'+n.id,'等这页有下文 · 最多七天','next'):''}
      ${start&&(n.answer||t.tick>start.tick)?link('rewindPencil','回到留言前','back'):''}</div>
      ${start?'<small>只推进演练副本，日常镇照常生活。</small>':''}
    </div>`:''}
    <section class="pencilHistory"><h4>这页是怎么来的</h4>${history.map(x=>x[0]===n.answer?
      `<div class="pencilRow"><span>第 ${x[0].day} 天</span><span><strong>${e(x[1])}</strong>　${e(x[2])}</span>${I('pen',14)}</div>`:row(...x)).join('')}</section>
    <div class="pencilFoot">${link('lately','回到近况','bookmark')}${!lab()?link('post:letter','给它捎封信','mail'):''}</div>

  </div>`,'pencilDialog')
}
