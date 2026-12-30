import {s,w,D,lab,$,e,I,date,hm,md,place,query,openDialog,title,look,sprite,link,btn} from './ui.js'
import {treasureIcon} from './room.js'
const tabs={change:'搬家',wish:'愿望',wear:'换装',chapter:'手记',sign:'招牌'}
const recent=()=>s.monthMemo?.run===s.data.run&&s.monthMemo.tick===w().tick&&s.monthMemo.rev===s.data.revision
const whoElse=t=>t.actors.find(i=>i>0)
function decor(leaf,size,main=false){
  const t=leaf.event
  if(['wear','wish','style','change'].includes(t.type)){
    const k=t.type==='wish'?D().vocations[t.field]?.look:leaf.look
    return sprite(0,size,'',k||leaf.look)
  }
  const icon=treasureIcon(t.item)||treasureIcon(w().inputs.find(n=>n.id===t.signal)?.value)
  const friend=whoElse(t)
  if(icon)return `<i class="calToy" style="--icon:${size}px">${icon}</i>`
  if(friend)return sprite(friend,size)
  return main?sprite(0,size,'',leaf.look):I(({inspire:'music',home:'home',rhythm:'moon',post:'mail',sleep:'moon',sign:'pen',souvenir:'bookmark',fail:'bread'})[t.type]||'star',20)
}
export function sampleCover(){
  openDialog('书桌与聚形域的三十天',`<div class="stack">
  <div class="monthArt">${sprite(0,78,'','moon')}${sprite(1,77)}${sprite(2,82)}</div>
  <div><h2>三十天后，它还记得第一块招牌吗？</h2>
  <p>替它取一个摊名，寄出一张尺寸草图。等小镇过完一个月，翻到你最好奇的那天。</p></div>
  <p class="dim">这是独立的演练样本。书桌上的来信、计时、摊名和前两次答应换衣已安排好。谁借走纸、哪天出错、它先想变成谁，都交给居民自己过出来。</p>
  <p class="dim">会给当前演练进度留一份自动备份，可从书签恢复。日常镇和真实工具保持原样。</p>
  <div class="actions">${btn('startMonth','走过三十天','play','btn primary')}${btn('month','只看现在的月历','bookmark','btn lineButton')}</div>
  </div>`,'storyDialog')
}
function drawCalendar(m,d){
  const lead=(date(m.days[0].at).getUTCDay()+6)%7
  return `<div class="calDates">${[...'一二三四五六日'].map(c=>`<b>${c}</b>`).join('')}
  ${'<i></i>'.repeat(lead)}${m.days.map(t=>{
    const shown=t.events[0],dt=date(t.at),key=t.day===d.day
    const label=md(t.at)+' · 第 '+t.day+' 天 · '+(shown?.event.title||'还很安静')
    const notable=t.events.some(x=>x.event.type==='wish'||x.event.type==='wear')
    return `<button type="button" class="calDate ${notable?'starDay':''}" data-a="monthDay:${t.day}" aria-pressed="${key}" aria-label="${e(label)}" title="${e(label)}">
    <span>${dt.getUTCDate()===1||(t.day===m.from&&m.days.length<8)?(dt.getUTCMonth()+1)+'/':''}${dt.getUTCDate()}</span>
    <div>${shown?decor(shown,32):''}</div></button>`
  }).join('')}</div>`
}
function page(d,pick){
  const leaf=d.events.find(x=>x.event.id===pick)||d.events[0]
  if(!leaf)return `<div class="calStory"><small>${md(d.at)}　·　第 ${d.day} 天</small>${sprite(0,85)}<p>这天还没记下新的事情。</p></div>`
  const t=leaf.event
  const note=t.type==='wish'?'那时想换一身，穿的还是'+look(leaf.look).name:'那时的'+look(leaf.look).name
  return `<section class="calStory" aria-live="polite">
     <div class="linehead"><b>第 ${d.day} 天</b><small>${md(t.at)}　${hm(t.at)}</small></div>
     <div class="calHero">${decor(leaf,80,true)}<span>${e(place(t.place))}<br><small>${e(note)}</small></span></div>
     <div><h3>${e(t.title)}</h3><p>${e(t.story)}</p></div>
     <div class="calBtns">${btn('playAt:'+t.id,'回到这一刻','movie','btn primary')}${btn('event:'+t.id,'看前后','path','btn lineButton')}</div>
     ${d.events.length>1?`<div class="calList"><small>同一天的片段</small>${[...d.events].sort((a,b)=>a.event.id-b.event.id).map(({event:r})=>`<button type="button" data-a="monthDay:${d.day}:${r.id}" aria-pressed="${t.id===r.id}"><small>${hm(r.at)}</small><span>${e(r.title)}</span></button>`).join('')}</div>`:''}
  </section>`
}
function sheet(m,day=0,id=0){
  const d=m.days.find(x=>x.day===day)||m.days.at(-1)
  const first=m.days[0],last=m.days.at(-1)
  const who=m.familiar?.[0],demo=w().edition==='month'
  const through=md(first.at)+' 至 '+md(last.at)
  const footprints=m.milestones.map(t=>btn('monthDay:'+t.day+':'+t.id,'第 '+t.day+' 天 · '+tabs[t.type],'','miniStep','title="'+e(t.title)+'" aria-pressed="'+(t.day===d.day&&(!id?t.id===d.events[0]?.event.id:t.id===id))+'"')).join('')
  return `<div class="calWrap">
   <section class="calGrid">
    <div class="calTitle">${sprite(0,62)}<div><h3>${e(w().name)}的 ${m.days.length} 天</h3><small>${m.days.length>1?through:md(d.at)}${demo?'　·　三十天演练':''}</small></div></div>
    <p class="calCount">做好 <b>${m.made}</b> 件作品　写下 <b>${m.wishes}</b> 个愿望　换过 <b>${m.wears}</b> 次衣服</p>
    ${drawCalendar(m,d)}
    <small class="calHint">${who?'这段时间和'+e(title(who))+'碰面最多。':''}点一天，翻看那时的小事。</small>
   </section>
   ${page(d,id)}
  </div>
  ${footprints?`<div class="calSteps">${footprints}</div>`:''}
  <div class="calLinks">${link('album','回忆册','bookmark')}
  ${w().markets?.named?.length?link('monthSign','还记得第一块招牌吗？','chat'):''}
  ${lab()&&!demo?link('monthCover','体验三十天样本','play'):''}
  ${lab()&&demo?link('marks','存档与回溯','back'):''}</div>`
}
export async function month(day=0,id=0,show=false){
  if(!recent()){
    const run=s.data.run,tick=w().tick,rev=s.data.revision
    const data=await query('month')
    if(run!==s.data.run)return
    s.monthMemo={run,tick,rev,data}
  }
  const m=s.monthMemo.data
  if(show){
    const selected=m.milestones.findLast(t=>t.type==='wish')
    if(selected){day=selected.day;id=selected.id}
  }
  const html=sheet(m,day,id)
  const dlg=$('#dialog')
  if(day&&dlg.open&&s.panel==='monthDialog'){
    const body=$('.dlgBody',dlg),sy=body.scrollTop,pos=$('.calSteps',dlg)?.scrollLeft||0
    body.innerHTML=html;body.scrollTop=sy
    const steps=$('.calSteps',dlg)
    if(steps)steps.scrollLeft=pos
    const focus=$('[data-a="monthDay:'+day+(id?':'+id:'')+'"]',dlg)
    focus?.focus({preventScroll:true})
    if(innerWidth<760&&(!id||$('.calStory',dlg)?.getBoundingClientRect().top<0||$('.calStory',dlg)?.getBoundingClientRect().top>innerHeight*.6))
      $('.calStory',dlg)?.scrollIntoView({block:'nearest'})
  }else openDialog('生活月历',html,'monthDialog')
}
