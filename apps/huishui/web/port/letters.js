import {rewind} from './rewind.js'
import {w,s,lab,btn,I,link,e,title,place,sprite,stamp,openDialog,close,toast} from '../town/ui.js'
import {ateliers,streets,shopOf,signature} from './shopbook.js'
import {role,shiftOpen} from './guild.js'
import {outNames} from './districts.js'

export const letterModes=new Set(['window','clerk','lightNext','openStreet','windowGuide','turnLight'])
const gallery=()=>w().windows
const icon=(k,style='')=>`<img class="${style}" src="/art/window/${k}.webp" alt="${ateliers[k].shape}">`
const hours=()=>((w().at+w().tz*60000)/3600000)%24
const actor=i=>e(title(i))
const pen=i=>role(i).name
const word={sent:'信在路上',read:'正在找灵感',posted:'画稿已寄出',lit:'已经亮灯',later:'这回缓一缓'}
const waiting=k=>gallery()?.pending.find(l=>l.shop===k)
const onRoof=k=>gallery()?.displays[k]
const when=q=>'第 '+q.day+' 天'
const recentWord=q=>q?word[q.phase]:'尚未约稿'
const showNext=()=>lab()?btn('port:lightNext','演练到下次亮灯','next','btn primary'):''
const route=q=>'port:window:'+q.shop+'.'+q.post
const article=(id,label)=>id?link('event:'+id,label,'right'):''
const smallTime=t=>`<small>${when(t)}　·　${stamp(t.at)}</small>`
const track=(i,label=pen(i))=>link('port:clerk:'+i,label,'right')
const roof=(k,label='去看这盏灯')=>btn('port:windowFocus:'+k,label,'focus','btn primary')
const byVisit=()=>Object.values(gallery()?.displays||{}).sort((a,b)=>b.id-a.id)
const writer=q=>q?`${pen(q.writer)} × ${actor(q.by)}`:''
export function galleryBook(){
 const m=gallery(),pending=m?.pending||[],list=byVisit()
 const intro=m?.latest?'屋檐上已有 '+list.length+' 盏灯，街坊合做过 '+m.lit+' 次。':'从一封写给街坊的信，到屋檐上的一盏灯。'
 const current=list[0]
 return `<div class="atelierBook">
  <div class="kinIntro"><div><h3>屋顶的小小灯会</h3><p>${intro} 选一家店，看灯样和来信。</p></div>
    <div class="kinJump">${link('port:windowGuide','怎么亮灯','info')}${link('port:nightDesk','屋顶夜邮','moon')}${showNext()}</div>
  </div>
  ${current?`<div class="letterBanner">
    ${icon(current.shop)}<div><small>最近亮起　·　${when(current.closed)}</small>
    <b>${current.title}</b><span>${actor(current.by)}画稿，${signature(current)}制灯</span></div>
    <div class="kinJump">${link(route(current),'拆开信看','mail')}${roof(current.shop)}</div>
  </div>`:''}
  ${pending.length?'<div class="openLetters">'+pending.map(q=>`<button data-a="${route(q)}">${I('mail',15)} ${writer(q)} · ${q.wind?'等风停':word[q.phase]} ${I('right',13)}</button>`).join('')+'</div>':''}
  <div class="lampBlocks">${streets.map(k=>{
    const g=ateliers[k],next=waiting(k),q=onRoof(k),last=m?.history.findLast(t=>t.shop===k)
    return `<button data-a="port:window:${k}" class="lampShop ${q?'ready':''}" style="--glaze:${g.ink}">
      <span>${icon(k)}<small>${next?'有新信':q?'第 '+q.edition+' 版':last?'在等下一回':'灯样'}</small></span>
      <b>${g.name} ${I('right',15)}</b>
      <em>${q?writer(q):g.shape}</em>
    </button>`
   }).join('')}</div>
   <div class="letterFoot">${link('port:clerk','街上的 24 位伙伴','people')}
   <small>${!w().circle.on?'当前演练保留原日程。打开结伴生活，街坊才会互通橱窗信。':m?.held?'已改期 '+m.held+' 次，手头忙的日子也可以留到下回。':'每盏灯的底纹都来自一件真的做成过的作品。'}</small>
   ${!w().circle.on&&lab()?link('port:joinLives','开启结伴生活','heart'):lab()?link('marks','存档','bookmark'):''}</div>
  </div>`
}
function chapter(q){
  const a=role(q.writer),b=role(q.partner),who=actor(q.by)
  const mark=(t,day,label,body)=>`<li><b>${label}</b>${smallTime(day)}<p>${body}</p>${article(t,'翻到这一页')}</li>`
  return `<article class="shopPaper">
   <div class="shopLevel"><span>${when(q)} · ${recentWord(q)}</span>${I('mail',19)}</div>
   <h3>${q.title}</h3>
   <p>${e(q.premise)} ${q.night?(w().nights?.letters.some(v=>v.id===q.night.id)?link('port:nightDesk:'+q.night.id,'回看那次夜邮','moon'):link('event:'+q.night.id,'翻看夜邮记录','moon')):''}</p>
   <blockquote><b>${who}，</b><p>${e(q.letter)}</p><cite>${a.name} · ${a.job}</cite></blockquote>
   <div class="kinJump">${article(q.post,'看寄出的那一页')}${q.read?article(q.read,'拆信记录'):''}
     ${q.prior?'以前也一起点过灯':''}</div>
   <ol>
   ${!q.read?'<li>邮局还在投递，等收信人歇下来再拆。</li>':''}
   ${q.phase==='read'?`<li>${who}还在想画法。希望赶在 ${stamp(q.expires)} 前寄出去。</li>`:''}
   ${q.sketch?mark(q.sketch,q.drawn,who+'交了画稿',q.message)+
      '<div class="kinJump">'+article(q.work,'开工')+article(q.ready,'看看原作')+'</div>':''}
   ${q.phase==='posted'?`<li>${q.wind?'外面起了大风，还要加固灯座。':''}等${a.name}和${b.name}当班时一起挂灯。</li>`:''}
   ${q.lit?mark(q.lit,q.closed,'屋顶亮起来了',a.name+'和'+b.name+'把灯挂好。'+a.name+'说，「'+e(q.quote)+'」'):''}
   ${q.later?mark(q.later,q.closed,'留到下回',e(q.note)):''}
   </ol>
   <div class="kinJump">${q.read?btn('askEvent:'+(q.later||q.sketch||q.read)+':'+q.by,'问问'+title(q.by),'chat','btn')+link('port:circle:'+q.by,'看街坊关系','network'):''}
    ${track(a.id,'找'+a.name)}${track(b.id,'找'+b.name)}</div>
  </article>`
}
function inspect(k,post){
  if(!Object.hasOwn(ateliers,k))return
  const m=gallery(),g=ateliers[k],hung=onRoof(k)
  const past=(m?.history||[]).filter(t=>t.shop===k).reverse()
  const all=[waiting(k),...past].filter(Boolean)
  if(hung&&!all.some(t=>t.lit===hung.id))all.push(hung)
  const q=all.find(t=>t.post===+post)||all[0]
  const text=all.length?chapter(q):`<article class="shopPaper"><div class="shopLevel">等第一封信${I('pen',19)}</div>
    <h3>会是谁先动笔呢？</h3><p>${g.staff.map(pen).join('、')}想在屋顶做一盏「${g.shape}」。轮到谁先写信，要看这几天谁有空，还要看看当班的时候能不能遇上搭档。</p>
    <p>${!w().circle.on?'目前是演练样本。可以先留档，再看看接下来会亮起哪一盏。':'收信人手上有活，可以等一等再画。风大时，搭灯架也得慢一点。'}</p>
    <div class="kinJump">${showNext()} ${link('port:site:'+k,'去那里看看','pin')}</div></article>`
  openDialog(g.name,`<div class="windowSplit"><section>
    <div class="roofHero">${icon(k)}<small>灯样　·　${g.shape}</small></div>
    ${hung?`<div class="hungNow"><small>现在的屋顶　·　第 ${hung.edition} 版</small>
      <h3>${hung.title}</h3><p>灯底的小章取自${actor(hung.by)}画的${hung.motif}。</p>
      <div class="kinJump">${roof(k)}${hung.post!==q.post?link(route(hung),'这一版的信','mail'):''}</div></div>`:''}
    <div class="kinJump">${g.staff.map(i=>track(i)).join('')}</div>
   </section>
   <section>${text}
    ${all.length>1?'<div class="priorLetters"><small>再翻一封</small>'+all.filter(t=>t.post!==q.post).slice(0,5).map(t=>link(route(t),when(t)+' · '+pen(t.writer)+'给'+title(t.by),'mail')).join('')+'</div>':''}
   </section></div>
   <div class="letterFoot">${link('port:socialTab:windows','全部橱窗','left')} ${link('port:clerk','当班伙伴','people')} ${rewind()}${lab()&&q?showNext():''}</div>`,'kinDialog')
}
function register(i){
 const m=gallery()
 const shifts=hours()
 const staff=streets.map(k=>{
   const g=ateliers[k]
   return `<section><button data-a="port:window:${k}">${icon(k)}${g.name} ${I('right',14)}</button>${g.staff.map(n=>{
     const a=role(n),v=m?.crew[n],d=shiftOpen(a,shifts)
     return `<button class="deskCard" data-a="port:clerk:${n}"><span><b>${a.name}</b><small>${a.job}</small></span><span>${d?'当班':'休息'}<small>${v?.built+v?.helps?'合作 '+(v.built+v.helps)+' 次':'还没挂过灯'}</small></span></button>`
   }).join('')}</section>`
 }).join('')
 if(!role(i))return openDialog('街上的 24 位伙伴',`<div class="kinJump">${link('port:socialTab:windows','橱窗来信','mail')}${link('port:socialTab:crew','这一班的搭档','people')}${link('port:neighbours','全镇 36 人','network')}</div>
 <p>店里会收好最近的信和当前的灯样。街上的交接和打招呼随这一班变化。</p><div class="shopRegister">${staff}</div>`,'kinDialog')
 const j=role(i),k=shopOf(i),c=m?.crew[i]
 const exchanges=x=>Object.entries(x||{}).sort((a,b)=>b[1]-a[1])
 const people=exchanges(c?.contacts)
 const recent=[...(m?.pending||[]),...(m?.history.slice().reverse()||[])].filter(q=>q.partner===i||q.writer===i)
 const here=shiftOpen(j,shifts)
 const loc=t=>outNames[t]||place(t)
 openDialog(j.name+' · '+j.job,`<div class="deskSpread">
   <aside><div class="roofHero">${icon(k)}<small>${ateliers[k].name}</small></div>
     <p>${j.start} 时到${j.end<j.start?'次日':''} ${j.end} 时　·　${here?'当班中':'休息中'}</p>
     <h3>${e(loc(j.from))} ${I('right',15)} ${e(loc(j.to))}</h3><p>${e(j.task)}。</p>
     <div class="kinJump">${btn('port:follow:'+i,'去找'+j.name,'focus','btn primary')}${link('port:window:'+k,'看橱窗','mail')}</div>
   </aside>
   <section><h3>一起点过灯的人</h3>
    <p>${c?('寄过 '+c.sent+' 封信，和搭档点过 '+(c.built+c.helps)+' 次灯。'):'等有了第一件合作，这里会留下各自的名字。'}</p>
    ${people.length?'<div class="kinJump">'+people.map(([n,count])=>`<button data-a="port:circle:${n}" class="kinChip">${sprite(+n,31)}${actor(+n)} · ${count} 次</button>`).join('')+'</div>':''}
    <div class="kinJump">${exchanges(c?.partners).map(([n,total])=>track(+n,pen(+n)+' · 同班制灯 '+total+' 次')).join('')}</div>
    <div class="priorLetters"><h3>这阵子忙过的事</h3>${recent.slice(0,5).map(q=>link(route(q),when(q)+' · '+q.title+' · '+recentWord(q),'mail')).join('')||'<p>最近还没收到新邀约。</p>'}</div>
    <div class="kinJump">${link('port:neighbours:'+i,'从'+j.name+'看全镇','network')}${link('port:clerk','看所有伙伴','people')} ${link('port:socialTab:crew','当班的搭档','flag')}</div>
   </section></div>`,'kinDialog')
}
export async function letterAction(arg,v,{view,go,act}){
 switch(arg){
  case 'window':return inspect(...String(v).split('.'))
  case 'clerk':return register(+v)
  case 'turnLight':{
    const available=byVisit()
    if(!available.length)return
    const k=available[(available.findIndex(q=>q.shop===v)+1)%available.length].shop
    return view?.command('windowFocus',k)
  }
  case 'windowGuide':return openDialog('从一封信到一盏灯',`<div class="stack">
    <p>面包学徒会问，「能不能把一只可颂挂到天上？」轮到谁写这封信，看季节、天色和当班的人。也有整天安安静静的时候。</p>
    <p>信送到后，街坊自己挑什么时候开工。要真做出一件作品，才会照着它画稿。东西仍然归自己，寄出去的只有图样。赶不上就回信约下回。</p>
    <p>等寄信人和搭档都轮到当班，再一起挂灯。灯座上的小章跟着原作变。走近屋顶的灯，点一下就能看到这段来往。</p>
    <div class="kinJump">${link('port:socialTab:windows','回到橱窗','left')}${showNext()}</div></div>`,'compactDialog')
  case 'lightNext':
    if(!lab())return
    return openDialog('演练到下次亮灯',`<div class="stack">
      <p>先留一份存档，再让街坊按正常日程生活，直到有一盏新灯挂上屋顶。最多等五天，其他邀约、买卖和早市也会继续。</p>
      <p>${w().circle.on?'能从存档回到这里。':'这份演练也会开启结伴出游和邻里回访。'}</p>
      <div class="kinJump">${btn('port:socialTab:windows','先不等了','left')}${btn('port:openStreet','留档并等灯亮','bookmark','btn primary')}</div>
    </div>`,'compactDialog')
  case 'openStreet':{
    if(!lab())return
    const result=await act({op:'nextWindow'},{keep:true})
    if(!result)return
    close()
    if(!result.result.found)return toast('这几天还没换灯，打开橱窗来信看看进度。')
    const k=result.result.shop,q=onRoof(k)
    if(s.page!=='port')await go('port')
    view?.command('windowFocus',k)
    toast('第 '+q.hung+' 天 · '+ateliers[k].name+'亮起了「'+q.title+'」')
  }
 }
}
