import {s,w,D,lab,$,I,e,tag,stamp,hm,dayAt,inTicks,kind,doer,title,sprite,btn,link,query,openDialog} from './ui.js'
import {art,treasureIcon} from './room.js'

function directions(page){
  return `<section class="paperContest">
    <div class="linehead"><h3>谁先借这张纸？</h3>${tag('商量到 '+stamp(inTicks(page.until)))}</div>
    <div class="rivals">${page.options.map(t=>{
     const chosen=page.prefer===t.who
     return `<article ${chosen?'class="circled"':''}><div class="craftHead">${sprite(t.who,63)}<div><h3>${e(title(t.who))}</h3><small>想做${e(D().items[t.key].name)}</small></div></div>
       <p>“${e(t.line)}”</p>
       ${chosen?`<b>${I('pen',15)} 圈了这个想法</b>`:btn('circle:'+page.id+':'+t.who,'圈这个想法','pen','btn lineButton')}</article>`
    }).join('')}</div>
    <small>画圈是给他们一点鼓励，也可以让他们自己商量。手头的约定、材料、钱和空闲都会影响选择。</small>
    ${lab()?btn('drafts:'+page.id,'先看看两种可能','network','btn alternative'):''}</section>`
}
function weave(events){
  const visible=events.filter(r=>!['buy','work','ask'].includes(r.type))
  const nodes=visible.map(r=>{
    const who=doer(r)
    const icon=r.type==='post'?art(11):r.type==='ready'?(treasureIcon(r.item)||art(9)):sprite(who,44)
    const caption=r.type==='start'?r.why:r.type==='post'?r.impact:
      ['ready','sell','borrow','deliver','fail'].includes(r.type)?r.impact:r.story
    return `<button data-a="event:${r.id}" class="echoNode">
      <span class="echoFace">${icon}</span>
      <span><small>${stamp(r.at)}　${e(kind(r.type))}</small><b>${e(r.title)}</b><span>${e(caption)}</span></span>
      ${I('right',17)}</button>`
  }).join('')
  const misc=events.filter(r=>!visible.includes(r))
  return `<div class="echoNodes">${nodes}</div>${misc.length?`<details class="supplyNotes"><summary>另有 ${misc.length} 条备料与制作记录</summary>${misc.map(r=>link('event:'+r.id,stamp(r.at)+' · '+r.title)).join('')}</details>`:''}`
}
function jump(n,p){
  if(!lab())return ''
  const arrival=n.status==='queued'
  const ticks=arrival?n.when-w().tick:p?p.until-w().tick:48
  if(ticks<1||w().at-n.at>1000*3600*96)return ''
  const label=arrival?'走到送达时刻':p?p.prefer===undefined?'让他们自己商量':'看看最后谁借走了':'再过一天看看'
  return btn('follow:'+n.id+':'+ticks,label,'clock','btn primary')
}
export async function echo(id){
  const t=w().inputs.find(m=>m.id===id)
  if(!t)return
  const {events,page}=await query('echo',{id})
  const highlight=events.findLast(r=>['wish','share','sell','trade','ready','deliver','borrow','inspire','miss','meet'].includes(r.type))
  const titleText=t.status==='queued'?'北北已经出发了':page?'集市上来了两位街坊':highlight?.title||events.at(-1).title
  const intro=page?'他们对同一张纸条有了不同的解释。':t.status==='queued'?'预计 '+stamp(inTicks(t.when))+' 送达。':
    (highlight?.type==='borrow'?highlight.impact:highlight?.story)||events.at(-1).impact
  openDialog('后来呢 · '+t.human,`<div class="stack">
    <div class="echoLead"><span>${treasureIcon(t.value)||art(11)}</span><div><small>${e(D().labels[t.k][0])}　${stamp(t.at)}</small>
      <h3>${e(titleText)}</h3><p>${e(intro)}</p></div></div>
    ${page?directions(page):''}
    <div class="actions apart">${link('mailbox','全部信件','mail')}${jump(t,page)}</div>
    <div><div class="linehead"><h3>这一路发生的事</h3>${tag(events.length+' 条')}</div>${weave(events)}</div>
    <small>只列能从记录追溯到这份灵感的事。一次相遇可能同时受到天气、朋友或其他约定的影响。</small>
  </div>`,'echoDialog')
}
export async function drafts(id){
  const {choices,start,end}=await query('drafts',{id})
  openDialog('画圈之前，先看两天',`<div class="stack">
  <p>从${stamp(start)} 到 ${stamp(end)}，试演两次。两边只改你圈的想法，眼下的小镇会留在原处。</p>
  <div class="rivals forecast">${choices.map(t=>{
    const v=t.events,final=v.findLast(x=>x.type==='ready'),who=final?.actors[0]??v[0]?.actors[0]??t.who
    const item=final?.item
    const subtitle=final?title(who)+'做成了'+D().items[item].name:v.at(-1)?.title||'还没有后续'
    return `<article><div class="craftHead">${sprite(t.who,55)}
        <div><small>圈${e(title(t.who))}的想法</small><h3>${e(subtitle)}</h3></div>${item?`<span class="previewWork">${treasureIcon(item)}</span>`:''}</div>
      <div class="possibleFlow">${v.map(x=>`<div class="${x.type==='fail'?'setback':x.type==='ready'?'payoff':''}"><small>${stamp(x.at)}</small><b>${e(x.title)}</b></div>`).join('')||'这两天还没起色。'}</div>
      ${w().pages?.find(x=>x.id===id)?.prefer===t.who?tag('已经圈好'):btn('circle:'+id+':'+t.who,'给'+title(t.who)+'画圈','pen','btn lineButton')}
    </article>`
  }).join('')}</div>
  <div class="actions apart">${link('echo:'+id,'回纸条再想想','back')}<small>以上是试演，未写入回放。</small></div>
  </div>`,'roomy paperPreview')
}
