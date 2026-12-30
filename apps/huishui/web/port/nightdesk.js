import {w,s,$,hm,e,title,link,btn,lab,openDialog,toast,I,close} from '../town/ui.js'
import {messengers,forecast,lettersOf,postInSky,isFlying} from './nightmail.js'
import {ateliers,signature} from './shopbook.js'
import {role} from './guild.js'
import {titles} from './perspectives.js'
import {rewind} from './rewind.js'
export const postModes=new Set(['nightDesk','nightNext','nightWait','flight','flightNotes','quitPost'])
const format=(q)=>'第 '+q.day+' 天 · '+hm(q.at)
const photo=(k,lead='')=>`<img class="postPicture ${lead}" src="/art/night/${k}.webp" alt="${messengers[k].name}">`
const name=i=>e(title(i))
const roof=i=>ateliers[i.shop].name
const followUp=()=>lab()?btn('port:nightNext','演练到下次夜邮','next','btn primary'):''
const ago=(n,t)=>btn('port:flight:'+n,t,'movie','btn primary')
const lit=(k,p)=>{const t=w().windows;return t?.displays[k]?.post===p||t?.history.some(v=>v.post===p)||t?.pending.some(v=>v.post===p)}
const toLetter=(k,id)=>lit(k,id)?'port:window:'+k+'.'+id:'event:'+id
function featured(t){
 if(!t)return `<div class="discoverPost"><div><small>洄水镇　·　晴夜限定</small><h3>三盏灯，寄一封天上的信</h3>
   <p>等三家店都点起灯，若一位画稿人最近和另外两位都有过来往，彼此又没闹别扭，就有机会在晴夜等来信使。</p>
   <p class="postStatus">${e(forecast(w()))}</p>
   <div class="kinJump">${followUp()}${link('port:socialTab:windows','看橱窗来信','mail')}</div></div>
   <figure>${Object.keys(messengers).map(k=>photo(k)).join('')}<figcaption>四位信使　·　演练样片</figcaption></figure>
   </div>`
 const v=messengers[t.shape],a=t.route.map(q=>name(q.by))
 return `<div class="postBanner">
  <button data-a="port:flight:${t.id}" aria-label="重看${v.name}来取信">${photo(t.shape)}<i>${I('play',16)}  看夜邮</i></button>
  <div><small>${format(t)}　/　第 ${t.n} 趟</small><h3>${v.name}来取信</h3>
  <p>${a[1]}最近和${a[0]}、${a[2]}都见过面。三人的画稿正好一起挂在屋顶上，${roof(t.route[1])}就成了牵线的那一站。</p>
  <div class="kinJump">${ago(t.id,isFlying(w(),t)?'跟着信飞':'重映这一趟')}${link('event:'+t.id,'当晚记录','shelf')}</div>
  </div></div>`
}
function handoff(q){
  const next=q.reply
  if(!next)return '<p class="afterStar">'+(w().day-q.day<=4?'告示已贴在邮局。过几天再来，看看哪家店把它写进信里。':'这趟夜邮没有留下新的约稿。')+'</p>'
  return `<div class="postAfter">${I('mail',23)}<p>第 ${next.day} 天，${role(next.writer).name}把这趟夜邮写进了给${name(next.by)}的新约稿。</p>
  ${link(toLetter(next.shop,next.post),lit(next.shop,next.post)?'拆开信看':'寄信记录','right')}</div>`
}
function prints(q){
 if(!q)return ''
 const lenses=q.route.map((t,i)=>`<div class="postStamp">
    <img src="/art/window/${t.shop}.webp" alt="">
    <div><small>${i===1?'牵线的店':i===0?'第一封信':'第三封信'}</small>
    <b>${roof(t)}</b><p>${name(t.by)}画稿<br>${e(signature(t))}制灯</p>
    <div class="kinJump">${link('event:'+t.lit,'原灯','shelf')}${link(toLetter(t.shop,t.post),'原信','mail')}</div></div>
  </div>`).join('')
 const ties=q.links.map(v=>`<div class="postTie">
    <span>第 ${v.day} 天</span><strong>${name(v.b)}和${name(v.a)}</strong>
    <div class="kinJump">${link('event:'+v.id,titles[v.type]||'看经过','movie')}${link('port:clan:'+v.a+'.'+v.b,'两人的故事','heart')}</div>
  </div>`).join('')
 const witnesses=q.watchers.map(i=>link('askEvent:'+q.id+':'+i,title(i),'chat')).join('')
 const offsite=q.route.find(v=>!q.watchers.includes(v.by))
 return `<div class="postCredits"><div class="postStampSet">${lenses}</div>
  <h4>哪两件事把他们连在了一起</h4><div class="postTies">${ties}</div>
  <div class="kinJump postWitness">${witnesses?'<b>问问当时在广场的</b>'+witnesses:'广场上没有留下目击记录。'}
   ${offsite?link('askEvent:'+q.id+':'+offsite.by,'听'+title(offsite.by)+'读告示','shelf'):''}</div>${handoff(q)}</div>`
}
function desk(id){
  const row=postInSky(w(),id)||postInSky(w())
  const letters=lettersOf(w()).slice().reverse()
  const archive=letters.length>1?`<div class="nightFiles" role="group" aria-label="最近七趟夜邮">${letters.map(t=>
    `<button data-a="port:nightDesk:${t.id}" aria-pressed="${t.id===row.id}">${photo(t.shape)}<span>第 ${t.day} 天<br>${messengers[t.shape].name}</span></button>`).join('')}</div>`:''
  openDialog('屋顶夜邮',`<div class="nightDesk">
   ${archive}${featured(row)}${prints(row)}
   ${row?'<p class="forecastPost">'+e(forecast(w()))+'</p>':''}
   <div class="letterFoot">${link('port:neighbours','全镇关系图','network')}${row?link('port:socialTab:windows','橱窗来信','mail'):''}${rewind()}${row?followUp():''}</div>
   </div>`,'kinDialog skyDesk')
  const rail=$('.nightFiles'),selected=rail?.querySelector('[aria-pressed=true]')
  if(selected)rail.scrollLeft=Math.max(0,selected.offsetLeft-rail.offsetLeft-(rail.clientWidth-selected.clientWidth)/2)
}
export async function nightAction(arg,v,{pause,act,go,view}){
 const room=async id=>{
   const q=postInSky(w(),id)
   if(!q)return desk()
   pause()
   if(s.page!=='port')await go('port')
   close()
   view?.command('flight',q.id)
 }
 switch(arg){
  case 'nightDesk':return desk(v)
  case 'flightNotes':{
    const t=view.state().nightPost?.id
    view.command('reset')
    return desk(t)
  }
  case 'quitPost':return view.command('reset')
  case 'flight':return room(v)
  case 'nightNext':
    if(!lab())return
    return openDialog('演练到下次夜邮',`<div class="stack">
      <p>先留存档，再推进演练镇，等三盏灯在一个晴夜连起来。最多等待十四个镇日，其他居民也会照常生活。</p>
      <p>${w().circle?.on?'':'演练会开启街坊结伴生活。'}不影响日常镇。看完后点「查落款」，可以从夜邮本回到现在。</p>
      <div class="kinJump">${btn('port:nightDesk','再看看','left')}${btn('port:nightWait','留档并等夜邮','bookmark','btn primary')}</div>
    </div>`,'compactDialog')
  case 'nightWait':{
    if(!lab())return
    const res=await act({op:'nextFlight'},{keep:true})
    if(!res)return
    if(!res.result.found){
        desk()
        return toast('这十四天还没等到夜邮，存档里可以回到出发前。')
    }
    return room(res.result.id)
  }
 }
}
const controls=['一','二','三','合信','信使']
const stageCopy=(q,n)=>{
 const v=messengers[q.shape]
 if(n===4)return [v.name+'来取信',v.quote]
 if(n===3)return ['信到了广场上空',q.route.map(t=>title(t.by)).join('、')+'的画稿，今晚连成了一条线。']
 const p=q.route[n]
 const detail=t=>{
    const from=title(t.by),to=title(t.by===t.a?t.b:t.a)
    if(t.type==='help')return from+'给'+to+'搭了把手'
    if(t.type==='thanks')return from+'还了'+to+'一个人情'
    if(t.type==='share')return from+'分了点东西给'+to
    return title(t.a)+'和'+title(t.b)+({repair:'把心里的疙瘩解开了',meet:'守约见了面',excursion:'一块儿去郊游了',deliver:'交接了约好的东西',postTrip:'翻过同一页手记',project:'为镇上一起出过力',talk:'坐在一起聊过天'})[t.type]
 }
 return [roof(p)+' · '+p.title,
    n===0?title(p.by)+'画的灯亮了。'+signature(p)+'一起把它挂上屋檐。':
    n===1?'上回，'+detail(q.links[0])+'。这盏灯把两站连在一起。':
    title(p.by)+'也寄来了信。还记得吗？'+detail(q.links[1])+'。']
}
export function nightFilm(info){
 const q=postInSky(w(),info?.id)
 if(!q)return ''
 const [head,line]=stageCopy(q,info.part)
 const play=info.done?'再看一遍':info.held?'继续':'暂停'
 const chapters=controls.map((v,i)=>`<button data-a="port:flyCue:${i}" title="${i<3?roof(q.route[i]):v}" aria-pressed="${i===info.part}">${v}</button>`).join('')
 return `<div class="flyingTitle"><b>${I('mail',18)}　屋顶夜邮</b><span>${format(q)} · 重映</span></div>
   <div class="flyingClose"><button data-a="port:clean" title="收起界面" aria-label="收起界面">${I('eye',18)}</button><button data-a="port:quitPost">${I('close',16)} 回到镇上</button></div>
   <div class="flyingFoot" data-head="${info.part}" data-end="${info.done}">
    <div class="flyingWords"><h3>${e(head)}</h3><p>${e(line)}</p></div>
    <div class="flyingStrip">
     <div>${chapters}</div>
     <div><button data-a="port:flyCue:pause">${I(info.held||info.done?'play':'pause',15)}${play}</button>
     <button data-a="port:flyCue:pace" aria-label="切换重映速度">${info.pace}×</button>
     <button data-a="port:flightNotes" class="flyCredits">查落款 ${I('right',14)}</button></div>
    </div>
   </div>`
}
export function nightPulse(info){
 const root=$('#memoryScene')
 if(!info||!root)return
 const node=root.querySelector('.flyingFoot')
 if(node&&(Number(node.dataset.head)!==info.part||node.dataset.end!==String(info.done)))root.innerHTML=nightFilm(info)
}
