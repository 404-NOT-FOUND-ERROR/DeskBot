import {w,lab,btn,e,I,link,openDialog,$,title} from '../town/ui.js'
import {episodes,fieldsByName,allowed} from './almanac.js'
import {noteFor,progress} from './oddities.js'
import {nextSailing,boats} from './lagoon.js'
import {riderNames} from './commuters.js'
import {halt} from './midway.js'
import {railCaption,where} from './tramline.js'
const transit=k=>k==='cab'||k==='lift'||k==='skiff'
const icons={plain:'wind',dune:'stars',glacier:'moon',marsh:'moon'}
const steps=['初遇','动身','盛景','尾声']
const sky=w=>new Date(w.at+w.tz*60000)
const tag=(k,label,action)=>`<button class="fieldPass" data-a="port:${action}">${I(k,18)}${e(label)}${I('right',14)}</button>`
const fmt=h=>Math.floor(h)+(h%1?':30':':00')
export function fieldbook(street){
  const a=street.air.active,now=sky(w()),hour=now.getUTCHours()+now.getUTCMinutes()/60
  const active=a&&!a.done?episodes[a.k]:null
  const trip=w().circle?.trip
  const here=active?.title
  const hero=here?`<button class="fieldHead" data-a="port:incident" style="--bg:url(/art/field/${a.k}.webp)"><span>${a.token?'结伴途中':'正在发生'}　·　${active.where}</span><b>${here}</b><small>${e(noteFor(a))}</small><i>去看看　${I('right',16)}</i></button>`:''
  const cards=Object.entries(episodes).map(([k,v])=>{
    const good=allowed(v,hour,w().sky),current=here===v.title
    return `<button data-a="port:trial:${k}" class="fieldCard ${v.area}" title="${v.plan}　${fmt(v.hours[0])} 至 ${v.hours[0]>v.hours[1]?'次日 ':''}${fmt(v.hours[1])}" aria-label="试演${v.title}">
      <div><img loading="lazy" src="/art/field/${k}.webp" alt=""><small>${I(icons[v.area],13)}${fieldsByName[v.area]}</small></div>
      <span><b>${v.title}</b><small>${v.where} · ${v.duration} 秒</small></span>
      <i>${I('play',14)}</i>
      ${(current||good)?'<em title="'+(current?'正在发生':'此刻的天气和时段适合这场奇遇')+'"></em>':''}
    </button>`
  }).join('')
  const entries=street.air.events.slice(-3).reverse().map(q=>link('port:look:'+episodes[q.k].point,episodes[q.k].title,'pin')).join('')
  const lead=trip&&episodes[trip.k]?tag('people',(trip.group.length?trip.group:trip.invited).map(title).join('、')+'的郊游','outings'):''
  openDialog('旷野奇遇',`<div class="fieldShelf">
    ${hero}
    <div class="fieldIntro"><div><b>挑一场试演</b><p>可以暂停、分段看，或换个角度重看。退出后电车回到原进度，居民不会记下试演。</p></div>
    ${btn('port:trial:random','随机来一场','stars','btn primary')}</div>
    <div class="fieldGrid">${cards}</div>
    <div class="fieldFooter"><span><i></i>当地时段和天气适合自然发生</span><span>按 G 打开奇遇</span></div>
    <div class="fieldTrains">${tag('flag','跟着环线电车','cab:0')}${tag('wind','乘缆车看雪峰','lift:0')}${tag('moon','乘莲叶船听潮','skiff:0')}${tag('leaf','纸上开花','buds')}${lead}</div>
    ${entries?'<div class="fieldFoot">刚刚经过　'+entries+'</div>':''}
  </div>`,'fieldDialog')
}
export function fieldHUD(last,street,control){
  if(last.pocket||!['happening','cab','lift','skiff'].includes(last.lens))return ''
  const touring=transit(last.lens)
  const a=(street.trial||street.air).active
  const k=last.focus
  const station=last.lens==='cab',sailing=last.lens==='skiff'
  const item=touring?null:episodes[k]
  const labelTitle=sailing?boats[k]:station?street.line.trams[k].name:touring?'镜雪峰缆车':item?.title
  const trip=w().circle?.trip
  const withGroup=!last.trial&&trip?.phase==='open'&&trip.k===k&&a?.token===trip.token
  const label=withGroup?trip.group.map(title).join('、')+' · '+item.where:touring?(sailing?'潮萤泽渡船':station?'风筝原环线':'山谷索道'):(last.trial?'奇遇试演':a?.token?'结伴郊游':'旷野偶遇')+' · '+item?.where
  const c=(k,t,icon)=>control('port:'+k,t,icon,'round',false,18)
  return `<aside class="fieldControls${station?' onTrack':''}">
    <div class="fieldText"><div><b>${e(labelTitle)}</b><em>${label}</em></div><span id="fieldLive"></span></div>
    <div class="fieldKeys">${touring?
    (station?control('port:saloon',last.cutaway?'盖回车顶':'看车厢',last.cutaway?'redo':'eye','opaque openTop',true,17):'')+
    (station?control('port:rideTicket','车票','ticket','round stubLink',true,18):'')+
    c(last.lens+':'+(1-k),sailing?'换一艘莲叶船':station?'跟另一辆电车':'切换另一节车厢','redo')+
    c('area:'+(sailing?'marsh':station?'plain':'glacier'),'探索沿途','map'):
    last.trial?
    c('eventHold',last.held?'继续试演':'暂停试演',last.held?'play':'pause')+
    c('nextPart','下一段','next')+
    `<button class="hc round" data-a="port:eventPace" title="试演速度" aria-label="试演速度">${last.rate}×</button>`+
    c('again','从头看','redo')+c('trial:random','换个奇遇','stars'):
    withGroup?control('port:outings','看手记','shelf','round fieldMemo',true,16)+(lab()?c('afterWalk','演练到回镇','next'):''):
    c('trial:'+k,'单独试演这一场','play')+c('route:'+item.point,'沿路走过去','path')}
    ${withGroup?'':c('events','全部奇遇','shelf')}
    ${control(touring?'port:reset':'port:endTrial',touring?'结束跟拍':last.trial?'退出试演':'离开','close','opaque leaveField',true,16)}
    </div>${touring?'':'<div class="progressField"><i id="fieldProgress"></i></div>'}
  </aside>`
}
function stationLine(c,line){
  const k=halt-c.dwell
  if(!c.dwell)return (c.hold||'下一站 · '+where(c))+'　·　'+riderNames[c.rider]+'在车上'
  if(k<.389||k>halt-.46)return railCaption(c)
  return where(c)+'　·　'+(k<2.556?riderNames[c.rider]+'下车':riderNames[line.bays[c.at].rider]+'上车')
}
const set=(el,txt)=>{if(el&&el.textContent!==txt)el.textContent=txt}
export function pulseField(last,street){
 const event=street.air.active,current=event&&!event.done&&!street.trial
 const badge=$('.fieldEntry')
 if(badge){
   const text=current?episodes[event.k].title:'奇遇'
   badge.classList.toggle('ripe',!!current)
   set($('span',badge),'奇遇')
   badge.title=current?'正在发生 · '+text:'旷野奇遇 · G'
 }
 const on=last.lens==='happening',header=$('#fieldLive')
 if(!header)return
 if(transit(last.lens)){
   const c=street.line.trams[last.focus]
   set(header,last.lens==='skiff'?nextSailing(street.skiffs[last.focus]):last.lens==='cab'?stationLine(c,street.line):'白桦站　⇄　观星台地')
   return
 }
 if(!on)return
 const a=(street.trial||street.air).active,same=a?.k===last.focus
 const done=!same||a.done
 const lead=done?'落幕':a.mode==='wait'?'等候':steps[a.phase]
 const txt=done&&a?.delays>.01&&same?'羊群已过街，电车等了 '+a.delays.toFixed(1)+' 秒':same?noteFor(a):'这一场结束了，可以在奇遇里重看。'
 set(header,lead+' · '+txt)
 const meter=$('#fieldProgress')
 if(meter)meter.style.transform='scaleX('+(same?progress(a):1)+')'
 const b=$('[data-a="port:eventHold"]')
 if(b){
   const label=done?'从头试演':last.held?'继续试演':'暂停试演'
   if(b.title!==label){
     b.setAttribute('aria-label',label);b.title=label
     b.innerHTML=I(done?'redo':last.held?'play':'pause',18)
   }
 }
}
