import {esc as e,I,cmd,stamp} from './ui.js'
import {stamp as print} from './port/etchings.js'
const map='/town?slot=live&spot=notes'
const open=(path,label,cl='textbtn')=>'<a class="'+cl+'" target="_blank" rel="noopener" href="'+path+'#port">'+label+' '+I('next',15)+'</a>'
const ink=(idea,other)=>'<i class="inkMark">'+(idea?print({k:idea,otherWay:other}):I('book',25))+'</i>'
export const townFact=t=>t?.fact?.arc==='town'&&!t.failed
const sent=t=>t.source==='desk'&&(t.displayed||t.spoken)
const label=t=>t.source==='mcp'?'提供给小智':t.type==='ask'?'问起近况':'计时结束'

export function deskBookmark(u){
  const {day,name,place,activity}=u.current.town
  const {dialogue:c,world:w}=u.state
  const saved=c.delivery.filter(t=>townFact(t)&&sent(t))
  const m=saved.at(-1)
  const body=ink()+`<div><small>${m?stamp(m.at,w.tz)+' · '+label(m):'第 '+day+' 天 · '+e(place)}</small>
    <p>${e(m?.fact.line||activity)}</p></div>`
  return `<section class="panel news atDesk">
    <div class="row"><h2>${I('book',20)}${e(name)}的手记</h2>${open(map,'回小镇')}</div>
    ${m?cmd('source:'+m.id,body+I('next',16),'newsline'):open(map,body,'newsline')}
    <div class="newstools">${cmd('hello',I('talk',16)+' 最近怎么样？','plainbtn')}
     ${saved.length?cmd('heard',I('mail',16)+' 桌边回音','plainbtn'):''}</div>
  </section>`
}

export function bookIndex(u){
  const {dialogue:c,world:w}=u.state
  return ['桌边回音','<div class="deskThreads">'+c.delivery.filter(t=>townFact(t)&&sent(t)).reverse().map(t=>cmd('source:'+t.id,
    `<div><small>${stamp(t.at,w.tz)} · ${label(t)}</small><p>${e(t.fact.line)}</p></div>`+I('next',16),'newsline')).join('')+'</div>']
}

const link=(entry,text)=>open(map+'&amp;entry='+encodeURIComponent(entry),text,'soft')
export function speechPage(t,tz,r){
  const sentTo=t.source==='mcp'
  const heading=sentTo?'提供给小智的片段':'那天在桌边'
  const date=stamp(t.at,tz)
  const card=`<div class="deskCard">
    <div class="row"><small>${date}　${label(t)}</small>${ink(r?.idea,r?.other)}</div>
    <p>${e(t.fact.line)}</p>
    ${sentTo?'<small>实际播报由小智决定</small>':''}</div>`
  const hint=!r?'正在翻找手记…':r.disabled?'关联已关闭，保留当时的片段。':r.archived?'当时的手记已经收起。':r.failed?'暂时没有取到手记。':''
  const more=r?.then
  const from=r?.entry?`<li><small>${e(r.from)}　·　${e(r.feature)}</small>
    <p>${e(r.intro)}</p>${r.before?'<p>'+e(r.before)+'</p>':''}</li>`:''
  const here=hint?'':`<li><small>第 ${r.day} 天　·　${e(r.at||'洄水镇')}　·　${stamp(t.fact.at,tz)}</small>
    <p>${e(r.head)}</p></li>`
  const after=more?`<li class="deskNow"><small>后来　·　第 ${more.day} 天　·　${stamp(more.at,tz)}</small><p>${e(more.line)}</p></li>`:''
  const links=hint?'':(r.entry?link(r.entry,'翻到那一页')+(more?link(more.entry,'去看后来'):''):open('/town?slot=live&spot=room-0','看看现在的家','soft'))
  return [heading,card+(hint?'<p class="muted" role="status">'+hint+'</p>':'<ol class="deskRoute">'+from+here+after+'</ol>')+
    '<div class="wrap deskLinks">'+links+(sent(t)&&!r?.disabled&&!more?cmd('heard','桌边回音','textbtn'):'')+'</div>']
}
