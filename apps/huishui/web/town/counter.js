import {s,w,D,lab,$,$$,I,e,hm,md,sprite,title,look,stamp,place,empty,btn,ico,pill,kind,tag,tab,field,link,sign,shortTime,inTicks,item,cue,query,option,residents,means,openDialog,close,toast,dif,request,avatars,where} from './ui.js'
import {optionsFor} from './letters.js'
const kinds=['weather','letter','recipe','music','visitor','sky','festival']
export function counter(id=null){
  const marks=s.data.marks
  const first=marks.find(q=>q.kind==='dawn'&&q.tick<=w().tick)
  const pick=id||first?.id||''
  openDialog('如果当时…',`<form class="stack" id="whatIf">
    <p>从同一时刻出发，让两份小镇各自生活一段时间。其中一份加入你选的变化，另一份不干预。两段试演都不会写回存档。</p>
    <label class="formBlock">从哪一刻开始<select name="id" aria-label="开始时刻">${option('','此刻 · '+stamp(w().at),pick)}${marks.map(t=>option(t.id,t.label+' · '+stamp(t.at),pick)).join('')}</select></label>
    <div class="twinFields"><label class="formBlock">改一个条件<select name="kind" data-change="compareKind">${kinds.map(k=>option(k,D().topics[k].name,'weather')).join('')}</select></label>
     <label class="formBlock">送到小镇<select id="variant" name="value">${optionsFor('weather',w().sky==='wind'?'rain':'wind')}</select></label></div>
    <label class="formBlock">让时间走多远<select name="hours">${[6,12,24,48].map(h=>option(h,'往后 '+h+' 小时',12)).join('')}</select></label>
    <button class="btn primary">${I('path')}看看会发生什么</button>
    <small>从清晨开始时，当天后来手动送入的消息不会自动加入这两份试演。</small></form>`,'compactDialog')
}
function col(o,name){
  const top=o.figures
  return `<section class="compareCol"><div class="linehead"><h3>${e(name)}</h3>${pill(D().skyNames[o.sky],o.sky)}</div>
    <div class="figures"><span><b>${top.works}</b>件作品</span><span><b>${top.met}</b>次兑现</span><span><b>${top.missed}</b>次错过</span></div>
    <p class="dim">${o.works.length?'做了'+e(o.works.join('、')):'这段时间没完成新作品。'}</p>
    ${o.highlights.map(r=>`<div class="miniEntry"><small>${stamp(r.at)}</small><strong>${e(r.title)}</strong><small>${e(r.why)}</small></div>`).join('')}
    </section>`
}
function firstLine(z){
  if(!z)return '这一段时间，它做的事和去的地方都没有分岔。'
  const t=stamp(z.at)
  return `<b>${t}　${e(title(z.who))}</b><p>原计划是“${e(z.base.doing)}”。变化发生后，在${e(place(z.alt.place))}的安排变成了“${e(z.alt.doing)}”。</p>`
}
export function counterFrame(i){
  const row=s.comparison.frames[i]
  const read=(set)=>`<div class="littleMap">${Object.entries(D().places).filter(([,p])=>!p.rural).map(([id,position])=>{
    const n=set.filter(k=>k===id).length
    if(!n)return ''
    return `<span class="tinySpot" style="left:${position.x}%;top:${position.y}%" title="${e(set.map((v,i)=>v===id?title(i):null).filter(Boolean).join('、'))}">${set[0]===id?sprite(0,37):''}${n>1||set[0]!==id?`<b>${n}</b>`:''}</span>`
  }).join('')}</div>`
  return `<div class="miniMaps"><section>${read(row.base)}<small>原来 · ${e(row.heroA)}</small></section>
    <section>${read(row.alt)}<small>改变后 · ${e(row.heroB)}</small></section></div><div class="linehead"><strong>${stamp(row.at)}</strong><small>${row.changed.length} 位居民此刻的行动有变化</small></div>`
}
export async function runComparison(data){
  const alt={kind:data.kind,value:data.value}
  const v=await query('compare',{id:data.id,input:alt,hours:Number(data.hours)})
  if(!$('#whatIf'))return
  s.comparison=v
  const i=Math.max(0,v.frames.findIndex(r=>r.at===(v.first.hero?.at??v.first.any?.at)))
  openDialog('另一种可能 · '+v.signal.value,`<div class="stack">
    <div class="panelHint">${firstLine(v.first.any)}${v.first.hero&&v.first.any?.who!==0?firstLine(v.first.hero):!v.first.hero&&v.first.any?'这段时间里，'+e(w().name)+'的行动暂时没变。':''}</div>
    <div><div id="compareFrame">${counterFrame(i)}</div>
      <input class="slider" type="range" aria-label="比较时刻" id="compareAt" min="0" max="${v.frames.length-1}" value="${i}"></div>
    <div class="comparisons">${col(v.base,'照常生活')}${col(v.alt,'加入'+v.signal.value)}</div>
    <small>作品、兑现与错过均计本次试演新增的记录。比较时间为 ${stamp(v.start)} 到 ${stamp(v.end)}。</small>
    <section><h3>两份小镇里关系差得最多的街坊</h3>${v.changes.slice(0,4).map(d=>`<div class="linehead fine">${avatars([d.a,d.b],34)}<span class="grow">${e(means([d.a,d.b]))}</span><span>${sign(d.before)} → ${sign(d.after)} ${dif(d.d)}</span></div>`).join('')||empty('这次相处的结果相同。','network')}</section>
    <div class="actions end">${btn('counter','换个条件','back','btn lineButton')}${btn('close','回到原来的小镇','check','btn primary')}</div></div>`,'roomy')
}
