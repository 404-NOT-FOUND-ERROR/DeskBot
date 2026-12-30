import {s,w,D,lab,$,$$,I,e,md,hm,nowLook,today,sprite,title,look,night,dayAt,stamp,place,empty,where,pending,who,btn,ico,pill,kind,tag,tab,field,link,sign,related,avatars,shortTime,inTicks,doer,item,cue} from './ui.js'
import {roomArt,treasureIcon} from './room.js'
const colors={food:['bread','#d99a52'],rest:['energy','#dcaf4f'],safe:['safe','#5aa390'],social:['heart','#ce7872'],pride:['star','#8c8ec4']}
const nav=[['town','小镇现场','town'],['graph','关系图谱','network'],['theater','回放剧场','movie'],['wishes','愿望簿','wish']]
export function mast(){
  return `<div class="wrap mastInner"><a class="brand" href="#town" title="回到小镇"><img src="/town/moon.svg" width="42" height="42" alt=""><strong>聚形域</strong><span>DESKBOT</span></a>
  <nav aria-label="小镇视图"><a href="#port">${I('stars',19)}三维漫游</a>${nav.map(([a,b,c])=>`<a href="#${a}" ${s.page===a?'aria-current="page"':''}>${I(c,19)}${b}${a==='wishes'&&pending()?.status==='open'?'<i class="unread"></i>':''}</a>`).join('')}</nav>
  <div class="mastTools"><button type="button" class="selectMode ${lab()?'':'daily'}" data-a="mode">${I(lab()?'flask':'clock',16)}${lab()?'演练镇':'日常镇'}${I('down',14)}</button>
  ${ico('settings','小镇设置','gear','settingsBtn',20)}
  ${btn('post:letter','寄封信','mail','btn primary postBtn')}</div></div>`
}
export function transport(){
  return lab()?`<div class="transport">
    <button class="ctrlGo" data-a="play" aria-label="${s.playing?'暂停':'自动推进'}" title="${s.playing?'暂停':'自动推进'}">${I(s.playing?'pause':'play',17)}</button>
    <button class="ctrlSpeed" data-a="speed" title="切换推进速度">${s.speed}×</button>
    <span class="vr"></span>${[1,6,48].map((n,i)=>btn('skip:'+n,['+ 30 分','+ 3 小时','+ 1 天'][i],'','skip')).join('')}
  </div>`:`<div class="liveTip"><i></i>跟随本机时间 · 每半小时更新</div>${btn('desk:focus','桌边试演','play','btn lineButton')}`
}
export function dayHead(){
  const k=w().sky
  return `<div class="dayhead">
    <div class="datePlace"><h1>${e(where().name)}</h1><span class="dayTag">第 ${w().day} 天</span>
    <span class="date">${md()}<span> ${today()}</span></span><b class="actualClock">${hm()}</b>
    <button data-a="${lab()?'post:weather':'weatherDialog'}" title="${lab()?'送来天气':'管理窗外天气'}" aria-label="${e(D().skyNames[k])} · 管理天气" class="sky ${k}">${I(night()&&k==='clear'?'moon':k,20)}${e(D().skyNames[k])}</button></div>
    <div class="times">${lab()?btn('counter','如果当时','path','btn lineButton'):''}${transport()}${lab()?ico('marks','存档与清晨回溯','bookmark','lineButton markBtn',19):''}</div>
  </div>`
}
function groupAt(key,people,selected){
  const p=people.filter(r=>r.place===key)
  const pos=D().places[key]
  const n=p.length
  const cols=n<=3?n:n<=6?3:4
  const rowN=Math.ceil(n/cols)
  return p.map((r,k)=>{
    const row=Math.floor(k/cols),pieces=Math.min(cols,n-row*cols)
    const offset=k%cols-(pieces-1)/2
    const step=n<4?6.8:n<=6?6.2:5.3
    const chosen=selected===r.id
    const x=pos.x+offset*step+(key==='tower'?-1:0)
    const y=pos.y+2+(row-(rowN-1)/2)*7.8+(Math.abs(offset)>.6?-1:0)
    return {r,x,y,chosen,scale:n<4?1:n<7?.88:.76}
  })
}
const locationTitle=(r)=>title(r.id)+' · '+r.doing
export function drawMap(frame=w(),{select=s.who,mode='live'}={}){
  const folks=frame.people,light=night(frame.at),dark=frame.sky==='rain',wear=frame.wear||nowLook()
  const dots=Object.keys(D().places).flatMap(key=>groupAt(key,folks,select))
  const mark=select!==null&&folks.find(p=>p.id===select)
  const focus=s.where&&mode==='live'?s.where:mark?.place
  const chips=Object.entries(D().places).filter(([k,a])=>!a.rural||folks.some(p=>p.place===k)).map(([k,a])=>`<button type="button" data-a="${mode==='live'?'place':'reelPlace'}:${k}" style="left:${a.sign[0]}%;top:${a.sign[1]}%" class="siteSign ${focus===k?'here':''}">${e(a.name)}</button>`).join('')
  const chars=dots.map(({r,x,y,chosen,scale})=>`<button type="button" class="walker ${chosen?'tracked':''} ${r.action==='sleep'?'sleeping':''} ${r.id===0?'hero':''}"
      style="left:${x}%;top:${y}%;--depth:${Math.round(y)};--scale:${scale};--drift:-${r.id*.47}s" data-place="${r.place}" data-pid="${r.id}" data-a="${mode==='live'?'person':'reelPerson'}:${r.id}"
      aria-label="${e(locationTitle(r))}" title="${e(locationTitle(r))}">
    <span class="floater">${sprite(r.id,'100%','',wear)}</span>
    <span class="badge">${e(title(r.id))}</span>
    ${chosen&&r.action!=='sleep'?`<span class="chosenMark">${I('down',15)}</span>`:''}
    ${r.action==='sleep'?'<span class="zzz">zᶻ</span>':''}
    </button>`).join('')
  return `<div class="atlas ${mode} ${mode==='live'&&s.expand?'expanded':''} ${s.labels?'':'noLabels'}" data-sky="${frame.sky}">
    <div class="chart" data-zoom="${mode==='live'?s.zoom:1}">
      <div class="ground ${light?'atNight':''} ${dark?'isRain':''}"></div>
      <div class="weatherLayer ${light?'nightGlow':''} ${dark?'showRain':''}">
      ${light?Object.entries(D().places).filter(([,v])=>!v.rural).map(([k,v])=>`<i class="lamp" style="left:${v.x}%;top:${v.y-9}%"></i>`).join(''):''}
      ${dark?'<i class="drops"></i>':frame.sky==='snow'?'<i class="snowflakes"></i>':frame.sky==='stars'?'<i class="starlight"></i>':''}</div>
      <div class="siteLayer">${chips}</div><div class="crowd">${chars}</div>
    </div>
    ${mode==='live'?`<div class="mapBottom"><button data-a="roster" class="mapCount">${I('people',17)} 12 位居民 ${I('right',13)}</button>
      <aside>${ico('labels',s.labels?'隐藏地点名':'显示地点名','label',s.labels?'on':'',17)}<i></i>${ico('zoomOut','缩小','minus')+ico('zoomIn','放大','plus')}<i></i>${ico('expand',s.expand?'退出大地图':'大地图',s.expand?'collapse':'expand')}</aside></div>
      ${s.expand?`<div class="widebar">${pill(hm()+' · '+D().skyNames[w().sky],'clock')}${transport()}</div>`:''}`:''}
  </div>`
}
export function needsBlock(p,action=true){
  return `<div class="needsBars">${Object.keys(D().needs).map(k=>{
    const n=p.n[k],[symbol,color]=colors[k]
    return `<div style="--bar:${color}" class="nbar"><span>${I(symbol,16)}${e(D().needs[k])}</span><div role="meter" aria-label="${e(D().needs[k])}" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="100"><b style="width:${n}%"></b></div><strong>${n}</strong></div>`
  }).join('')}</div>`
}
function bag(p){
  const g=D().recipes[p.project?.key]
  return `<div class="peekBag"><div class="linehead"><b>手边的材料</b>${pill(p.coins+' 贝币','coin')}</div>
    <div class="bagGrid">${p.bag.map(g=>`<div>${treasureIcon(g.key)||I(D().items[g.key].food?'bread':'bag',19)}<b>${e(D().items[g.key].name)}</b><small>${g.end?'还剩 '+((g.end-w().tick)/2)+' 小时':'可久放'}</small></div>`).join('')||empty('口袋暂时空着','bag')}</div>
    ${g?`<div class="panelHint"><b>${e(g.name)}</b><p>${g.inputs.map(k=>e(D().items[k].name)).join('、')} · ${e({parts:'收集材料',work:'动手制作',sale:'准备交付'}[p.project.phase])}</p></div>`:''}
    <div class="linehead">${link('materials','镇上 48 种物资')}${link('study:'+p.id,'手艺手记')}</div></div>`
}
function room(p){
  return `<div class="peekRoom"><div class="linehead"><b>${e(title(p.id))}的小屋</b>${tag(p.books.length+' 件摆设')}</div>
   <button class="peekInside" data-a="room:${p.id}" title="进去看看">${roomArt(p,true)}<b>${I('expand',14)} 进去看看</b></button>
   <div class="linehead">${p.id===0&&w().markets?link('market','周末手账'):''}${link('study:'+p.id,'手艺手记')}</div></div>`
}
export function profile(){
  if(s.where)return location(s.where)
  const p=who(),c=D().cast[s.who],hero=p.id===0
  const booking=w().promises.find(t=>[t.a,t.b].includes(p.id))
  const todo=booking?title(booking.a===p.id?booking.b:booking.a)+booking.verb:null
  const text=p.why
  const fair=w().markets?.current
  const near=hero&&fair&&!fair.outcome&&fair.due<=w().tick+48
  return `<section class="inspector paper">
    <div class="personal"><button class="face" aria-label="选择居民" data-a="roster">${sprite(p.id,'100%')}</button>
      <div class="personalInfo"><div class="personName"><h2>${e(title(p.id))}</h2>${ico('roster','切换居民','down','switchPerson',17)}</div>
      <p>${e(hero?look().name:c.job)}</p><span class="mood"><b></b>${e(p.mood)}</span></div>
      ${ico('graph:'+p.id,'查看关系图谱','network','toGraph',18)}
    </div>
    <button type="button" class="doing" data-a="place:${p.place}">${I('pin',17)}<span>${e(place(p.place))}</span><em>·</em><strong>${e(p.doing)}</strong>${I('right',14)}</button>
    <div class="switchTabs">${[['now','此刻','clear'],['bag','口袋','bag'],['home','小屋','home']].map(([k,t,i])=>tab('tab:'+k,t,k===s.tab,i)).join('')}</div>
    <div class="peek">${s.tab==='now'?`<div class="linehead"><b>生活状态</b>${link('thinking:'+p.id,'为什么这样做')}</div>
      ${needsBlock(p)}
      ${near?`<button class="reason marketCall" data-a="market"><span>${I('flag',16)} 周六 · ${e(fair.title)} ${I('right',14)}</span><p>${fair.sign?.user?'招牌上写着「'+e(fair.sign.name)+'」。':fair.reserve?'点心留好了。招牌上写点什么呢？'.replace('点心',e(D().items[fair.reserve.lot.key].name)):'小摊还缺件作品，一起去看看？'}</p></button>`:`<div class="reason"><span>${I(booking?'clock':'star',16)}${booking?hm(booking.at)+' 的约定':'这会儿的念头'}</span>
      <p>${e(todo?'和'+todo+'。':text)}</p></div>`}`:s.tab==='home'?room(p):bag(p)}</div>
    <div class="inspectFoot">
      ${btn('chat:'+p.id,'和'+title(p.id)+'聊聊','chat','btn primary wide')}
      ${ico('stories:'+p.id,'查看个人经历','movie','lineButton',20)}
    </div></section>`
}
function location(k){
  const a=D().places[k],shelf=w().stations[k],people=w().people.filter(t=>t.place===k)
  const supply=Object.keys(w().stock).filter(i=>D().items[i].source===k)
  return `<section class="inspector paper siteInfo"><div class="linehead"><h2>${e(a.name)}</h2>${ico('goPerson','返回居民','close')}</div>
    <p>${e(a.note)}</p>
    ${a.slots?`<div class="localState">${tag(shelf.why,shelf.open?'':'warm')}<b>${e(a.machine)} · ${shelf.busy.length}/${shelf.slots} 使用中</b></div>`:''}
    <div class="linehead"><b>在这里的居民</b>${pill(people.length+' 位','people')}</div>
    <div class="hereList">${people.map(p=>`<button data-a="person:${p.id}">${sprite(p.id,41)}<span><b>${e(title(p.id))}</b><small>${e(p.doing)}</small></span>${I('right',15)}</button>`).join('')||empty('这会儿没人，去别处找找。','pin')}</div>
    ${supply.length?`<div class="linehead"><b>货架余量</b>${link('materials','全部物资')}</div><div class="goods">${supply.map(i=>pill(D().items[i].name+' × '+w().stock[i])).join('')}</div>`:''}
    ${btn('placeStories:'+k,'看看这里发生的事','movie','btn primary wide')}</section>`
}
export function stories(){
  const v=w().highlights.slice(-3).reverse(),t=w().community
  const last=w().inputs.findLast(m=>m.source==='你')
  return `<section class="moments"><div class="linehead"><h2>${I('star',21)}小镇拾光</h2><div class="echoNav">${last?link('echo:'+last.id,'上次的回音','mail'):link('post:paper','漂流字条','pen')}${link('album','回忆册','bookmark')}${link('goto:theater','全部经历')}</div></div>
    <div class="momentList">${v.map(r=>`<button data-a="event:${r.id}" class="moment paper"><span class="tinyface">${sprite(doer(r),47)}</span><span class="grow"><small>${shortTime(r.at)}<em>·</em>${e(kind(r.type))}</small><strong>${e(r.title)}</strong></span>${I('right',16)}</button>`).join('')||`<button class="moment paper" data-a="event:1">${sprite(0,44)}搬来的第一天，先去认识街坊。${I('right')}</button>`}
    <button data-a="board" class="moment boardNote"><span class="tinyface">${I('flag',22)}</span><span class="grow"><small>镇上公告 · ${w().orders.length} 份委托</small><strong>${e(t.name)} · ${t.done?'已开张':t.helpers.length+'/'+t.target}</strong></span>${I('right',16)}</button></div>
  </section>`
}
export function liveView(){
  return `<section class="liveView">${dayHead()}<div class="atlasLayout">${drawMap()}${profile()}</div>${stories()}</section>`
}
