import {strand} from './lifeline.js'
import {emblems} from './monograms.js'
const $=s=>document.querySelector(s)
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const strokes={
  alone:'M4 17V9L12 3L20 9V20H4ZM9 20V13H15V20M7 6V3',
  desk:'M3 5H21V19H3ZM3 5L12 13L21 5M3 19L9 11M21 19L15 11',
  outside:'M4 9H16C21 9 21 3 17 3Q14 3 14 6M2 13H20M5 17H13C18 17 16 23 12 21',
  together:'M3 9Q12 10 12 1Q13 10 21 9Q13 10 12 19Q11 10 3 9ZM17 19H23M20 16V22M2 19H6M4 17V21',
  pause:'M8 5V19M16 5V19',play:'M7 4V20L20 12Z',book:'M2 5Q6 3 12 6Q16 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21'
}
const ico=s=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+strokes[s]+'"/></svg>'
const crest=k=>'<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-width="4.4" stroke-linejoin="round" aria-hidden="true">'+emblems[k].map((d,i)=>'<path stroke="'+(i?'#c05c2e':'#226052')+'" d="'+d+'"/>').join('')+'</svg>'
const labels={alone:'自己生活',desk:'只加桌边互动',outside:'只加镇外消息',together:'两者都有'}
const status={worn:'模拟换上',open:'还在等答复',agreed:'约好，尚未换上'}
const query=new URLSearchParams(location.search)
let seed=0,arm=3,page=0,two=false,guest=false,stage,data,rows,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const number=(k,max,fallback=0)=>{
  const n=parseInt(query.get(k),10)
  return n>=0&&n<max?n:fallback
}
const branch=()=>data.paths[seed].lives[arm]
const read=()=>branch().stages[page]
const item=k=>data.recipes[k]
const who=i=>data.cast[i]
const numbered=n=>String(n).padStart(2,'0')
const fmt=at=>new Date(at+28800000).toISOString().slice(11,16)
const dy=n=>'第 '+n+' 天'
function proof(id){
  const v=branch().proofs[id]
  if(!v)return ''
  return `<blockquote><small>${dy(v.day)} · ${fmt(v.at)} · ${escape(data.places[v.place])} · № ${id}</small>
    <b>${escape(v.title)}</b><p>${escape(v.story)}</p></blockquote>`
}
function paper(title,body){
  $('#head').textContent=title
  $('#paper').innerHTML=body
  $('#reader').showModal()
  $('#reader').scrollTop=0
}
function facts(at){
  const q=read(),r=q.role
  paper(r.name+'的来历',`<p class="brief">${escape(q.voice+' '+q.story)}</p>
    <p>${dy(r.since)}起，有 ${r.days} 天练这门手艺，完成 ${r.count} 件作品。点开一行就能看到那天的原话。</p>`+
    rows.map((x,i)=>`<details class="facts" ${at===i?'open':''}><summary><small>${dy(x.day)}</small><span>${escape(x.head)}</span></summary>
      <p>${escape(x.note)}</p>${[...x.ids].sort((a,b)=>a-b).map(proof).join('')}</details>`).join('')+
    `<p>${r.heard?'这两个人已经聊过这件事。':(r.answer||r.neighbour)?'街坊已经试过，小满还没听到回音。':r.shown?'这件事已经讲给朋友听了。':r.done?'这段记录里，还没等到一次合适的碰面。':r.fulfilled?'它也借着手头的活儿，完成了那时想做的东西。':r.worn?'这件事还是念头，手记里还没有这次尝试的成品。':'许愿和换上新造型之间，还要等你答应。'}</p>
    <p>每次比较都只拿走当时的一项加分，保留同一刻的其他条件。隔天会怎样，得让生活重新跑一遍。</p>`)
  if(at!=null)$('#paper details[open]')?.scrollIntoView({block:'center'})
}
function why(){
  paper('四条生活是怎么来的',`<p class="brief">你看到的是四份从同一时刻开始的本机演练。换掉一类输入，看看小满会不会走到别处。</p>
    <h3>不变的部分</h3><p>同一组世界种子里，角色、行李、作息和初始关系相同。2026 年 12 月 29 日下午两点开始，按上海时间，陪它生活到第 90 天夜里。饥饿、约定、缺货和居民之间的往来照常发生。</p>
    <h3>两种可以放进来的东西</h3><p>桌边安排了五次互动，有两封写给小满的信、一起专注、送配方，还有一封寄给苔米的信。另一路放入月相、日照、节令、镇内天气和一批公开消息的主题样本。没有抓取你的私人内容。</p>
    <p>公开消息取自一次采集后的 27 条主题记录。重演统一了时间和权重，只在起点放进候选池。以后主要是日历与镇内天气。每天全镇最多 10 次投递，桌边互动另算，没被捡起的东西可能就此消失。</p>
    <h3>为什么它能一直换下去</h3><p>每项愿望都要有亲手做完的作品。为观察后续，演练在提出愿望的次日晚间模拟答应，再隔一天模拟换上。真实小镇里由你决定。新一轮要重新积累，不能反复使用上一次的成绩。</p>
    <h3>如何读这些分岔</h3><p>画面是换装意向与两件作品的合影，手记来自当时的事件。此处选了三组容易对照的种子，切换条件是在翻阅已经算好的记录。对照同一轮愿望时，每条生活的日期可能不同。这些样本不代表每次都会发生同样的事。</p>`)
}
function inputs(){
  const b=branch(),n=b.totals
  paper(labels[b.arm],`<p class="brief">90 天里，镇外投递 ${n.entries} 次，单日最多 ${n.peak} 次。桌边 ${n.notes} 次。小满许愿 ${n.offers} 次，模拟换装 ${n.wears} 次。</p>`+
    (b.notes.length?'<h3>桌边五次互动</h3>'+b.notes.map(x=>`<details class="facts"><summary><small>${dy(x.day)}</small><span>${escape(b.proofs[x.id].title)} · ${escape(who(x.to))}</span></summary>${proof(x.id)}</details>`).join(''):'<p>这一次没收到桌边来信。</p>')+
    (b.gone?'<h3>也有谁都没捡到的东西</h3><p>这一件没有变成任何居民的手艺。</p>'+b.gone.map(proof).join(''):!n.peak?'<p>镇外投递关闭，天气、日常兴趣和邻里往来照常变化。</p>':'')+
    '<p>试穿来自演练统一安排。这里不会修改任何存档。</p>')
}
function compare(){
  const p=data.paths[seed]
  paper('第 '+(page+1)+' 次愿望',`<p>同一个起点「${escape(p.seed)}」。同一轮愿望可能在不同日期发生。</p>`+
    p.lives.map((b,i)=>{
      const q=b.stages[page],r=q?.role
      return `<button class="compareItem" data-arm="${i}" aria-current="${arm===i}"><div class="rowhead">
      <span>${labels[b.arm]}</span><span>${q?dy(q.day):'还没有这页'}</span></div>
      <h3>${r?escape(r.name):'到第 90 天，只许了 '+b.stages.length+' 次愿'}</h3>
      <span>${r?escape(item(r.key)+'  →  '+item(r.goal)+' · '+((r.done||r.fulfilled)?'已做成':r.worn?'想试一试':'还没换上')):'看最近一次愿望'}</span></button>`
    }).join(''))
}
function stamp(){
  const q=read(),r=q.role
  const g=$('#guest')
  g.hidden=!r.who||!stage
  g.textContent=guest?'只看小满':'和'+who(r.who)+'合影'
  $('#doll').setAttribute('aria-label',r.name+'、'+item(r.key)+'和'+item(r.goal)+'的立体合影。左右方向键可转动，Home 复位。')
  stage?.show(q,guest)
  stage?.pause(paused)
}
function title(){
  const q=read(),r=q.role
  $('#title').textContent=two?(r.heard?'这回，听到回音了':(r.answer||r.neighbour)?'小满还不知道':r.shown?'摊开那两张草图':(r.done||r.fulfilled)?'真的做出来了':r.worn?'还在试呢':'等一个答复'):r.name
  $('#words').textContent=two?(r.heard?who(r.who)+'告诉小满，自己也做了'+item(r.goal)+'。听完，小满又惦记起了这门手艺。':(r.answer||r.neighbour)?who(r.who)+'也试了'+item(r.goal)+'。还没告诉小满，先替它保密吧。':
    r.shown?'碰见'+who(r.who)+'，小满把自己做'+item(r.goal)+'的事讲了一遍。':(r.done||r.fulfilled)?'从'+item(r.key)+'到'+item(r.goal)+'，那天的念头真的做成了。':r.worn?'已经穿上了。至于'+item(r.goal)+'，这本手记里还没有做完的记录。':'这一页只写着愿望。'):'“'+q.story.split('衣角上还想')[0]+'”'
  $('#later').innerHTML=two?'← 回看愿望':'后来呢 →'
  $('#chapter').textContent=two?'第 '+(page+1)+' 次愿望 · '+r.name:dy(q.day)+'　/　第 '+(page+1)+' 次愿望'
  $('#step').textContent=r.worn?dy(r.worn.day)+' 模拟换上':status[q.status]
  const all=rows.map((a,i)=>({...a,i})).filter(a=>two?a.id>q.id:a.id<q.id)
  const base=all.find(a=>a.k==='desk')
  const outside=all.find(a=>a.k==='world'||a.k==='local')
  const origin=all.find(a=>a.id===r.work)
  const meeting=all.find(t=>t.k==='meeting')
  const show=two?all.slice(-4):[...new Set([base,outside,meeting,origin,...all.slice().reverse()].filter(Boolean))].slice(0,base&&outside&&meeting?4:3).sort((a,b)=>a.id-b.id)
  $('#slice').innerHTML=show.map(a=>{
    const line=a.k==='desk'?a.head+' · '+(branch().proofs[a.id]?.title?.split(' · ')[1]||'桌边'):
      a.teaser||a.head
    return `<button data-fact="${a.i}"><small>${dy(a.day)}</small><b>${escape(line)}</b></button>`
  }).join('')||'<p>后面还是空白，等它再过些日子。</p>'
  guest=!!(two&&r.shown)
  stamp()
}
function draw(){
  const b=branch()
  page=Math.max(0,Math.min(page,b.stages.length-1))
  const q=read(),r=q.role
  rows=strand(q,who,item)
  $('#seed').value=seed
  $('#arms').innerHTML=data.arms.map((k,i)=>`<button data-arm="${i}" aria-pressed="${i===arm}">${ico(k)}<span>${labels[k]}</span></button>`).join('')
  $('#spread').dataset.look=q.look
  $('#stamp').innerHTML='<small>DAY</small>'+numbered(q.day)
  $('#goods').innerHTML=`<b><small>做过</small>${item(r.key)}</b><i></i><b><small>想试</small>${item(r.goal)}</b>`
  $('#chapters').innerHTML=b.stages.map((a,i)=>`<button data-page="${i}" aria-current="${i===page}">${crest(a.role.goal)}<span><small>${dy(a.day)}</small><b>${escape(a.role.name)}</b></span></button>`).join('')
  const strip=$('#chapters'),active=strip.children[page]
  if(active.offsetLeft+active.offsetWidth>strip.scrollLeft+strip.clientWidth||active.offsetLeft<strip.scrollLeft+strip.offsetLeft)
    strip.scrollLeft=active.offsetLeft-strip.offsetLeft-strip.clientWidth/2+active.offsetWidth/2
  $('#credit').textContent='离线演练 · '+b.totals.notes+' 次桌边互动，'+b.totals.entries+' 件镇外投递。不会动你的存档。'
  title()
  const url=new URL(location.href)
  for(const [k,v] of Object.entries({seed,arm,page,after:two?1:0}))url.searchParams.set(k,v)
  history.replaceState(null,'',url)
}
function toggle(){
  $('#pose').innerHTML=ico(paused?'play':'pause')
  const label=paused?'继续动作':'暂停动作'
  $('#pose').title=label;$('#pose').setAttribute('aria-label',label)
  stage?.pause(paused)
}
async function open(){
  const res=await fetch('/art/shorebook/paths.json')
  if(!res.ok)throw Error('Missing edition')
  data=await res.json()
  seed=number('seed',data.paths.length)
  arm=number('arm',4,3);page=number('page',12)
  two=!!number('after',2)
  $('#seed').innerHTML=data.paths.map((t,i)=>`<option value="${i}">${escape(t.seed)}</option>`).join('')
  $('#seed').onchange=e=>{seed=+e.target.value;page=0;two=false;draw()}
  if(['live','lab'].includes(query.get('slot')))$('#home').href='/town?slot='+query.get('slot')+'#wishes'
  $('#open').innerHTML=ico('book')+'翻开完整经过'
  $('#open').onclick=()=>facts()
  $('#later').onclick=()=>{two=!two;draw()}
  $('#guest').onclick=()=>{guest=!guest;stamp()}
  $('#pose').onclick=()=>{paused=!paused;toggle()}
  $('#compare').onclick=compare
  $('#method').onclick=why
  $('#branchInfo').onclick=inputs
  $('#close').onclick=()=>$('#reader').close()
  $('#reader').addEventListener('click',e=>{
    const r=e.target.getBoundingClientRect()
    if(e.target===$('#reader')&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))e.target.close()
  })
  document.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if(d.arm!=null||d.page!=null){
      if(d.arm!=null)arm=+d.arm
      else page=+d.page
      $('#reader').close()
      two=false;draw()
      const studio=$('#spread')
      if(d.page!=null&&studio.getBoundingClientRect().top<-90)studio.scrollIntoView({block:'start'})
      else if(!e.detail)$(d.arm!=null?'#arms [aria-pressed=true]':'#chapters [aria-current=true]').focus({preventScroll:true})
    }else if(d.fact!=null)facts(+d.fact)
  })
  try{
    const {theatre}=await import('./wishstage.js')
    stage=theatre($('#doll'))
  }catch(e){
    $('#doll').hidden=true
    $('.scenery').hidden=false
    $('#pose').hidden=true
    console.warn('无法打开立体合影，沿用手绘图。',e)
  }
  toggle()
  draw()
  $('#content').setAttribute('aria-busy','false')
}
open().catch(error=>{
  console.error(error)
  $('#title').textContent='手记没有打开'
  $('#words').textContent='请从小镇的本机地址进入，确认演练资料已经备好。'
})
