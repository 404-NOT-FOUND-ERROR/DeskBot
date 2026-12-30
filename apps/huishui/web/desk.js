import {deskBookmark} from './afterword.js'
import {I,esc,cmd,btn,fmt,clock,stamp,pill,segment,tile,timerText} from './ui.js'
import {desktopMemento} from './memory.js'
export function tools(u){
  const {state:s,tab}=u,t=s.tools,w=s.world
  let list='',action=''
  if(tab==='tasks'){
    const done=t.tasks.filter(x=>x.done)
    const item=x=>`<li class="entry ${x.done?'checked':''}">
      ${cmd('toggle:'+x.id,x.done?I('check',14):'','checkbox','aria-label="'+(x.done?'重新打开':'完成这条待办')+'"')}
      <button class="etext" data-do="editTask:${x.id}">${esc(x.text)}${x.due?`<small class="${x.sent&&!x.done?'overdue':''}">${stamp(x.due,w.tz)}${x.sent?' · 已到点':''}</small>`:''}</button>
      ${!x.done&&x.carry?btn('carry:'+x.id,'pin','查看这件事的下一步','iconbtn pin-on tiny'):''}
      ${!x.done&&!t.timer?btn('link:'+x.id,'timer','关联番茄钟','iconbtn tiny'):''}
      ${btn('delTask:'+x.id,'delete','删除待办','iconbtn tiny')}</li>`
    action=`<form data-form="quick" class="quick">${I('plus',17)}<input required name="text" placeholder="加一件待办，回车保存" maxlength="160" aria-label="待办内容">
      ${btn('addTask','alarm','设置提醒时间','iconbtn tiny')}<button class="iconbtn tiny" aria-label="保存待办">${I('arrowup',16)}</button></form>`
    list=`<ul>${t.tasks.filter(x=>!x.done).map(item).join('')}</ul>`+
      (done.length?`<details><summary>已完成 · ${done.length}</summary><ul>${done.map(item).join('')}</ul></details>`:'')
  }else if(tab==='notes'){
    action=cmd('addNote',I('plus',17)+' 写一条纪事','lightadd')
    list=`<ul>${t.notes.map(x=>`<li class="entry"><button class="etext note" data-do="editNote:${x.id}">${esc(x.text)}<small>${stamp(x.at,w.tz)}</small></button>${btn('delNote:'+x.id,'delete','删除纪事','iconbtn tiny')}</li>`).join('')}</ul>`
  }else{
    action=cmd('addAlarm',I('plus',17)+' 设个闹钟','lightadd')
    list=`<ul>${t.alarms.map(x=>`<li class="entry"><div class="etext"><b class="alarmtime">${x.clock}</b> ${x.daily?'每天':'单次'} <span>${esc(x.label)}</span>${x.snooze?`<small>稍后提醒 · ${clock(x.snooze,w.tz)}</small>`:x.enabled?`<small>下次 · ${stamp(x.next,w.tz)}</small>`:''}</div>
    <label class="yes"><input type="checkbox" aria-label="开启闹钟" data-switch="${x.id}" ${x.enabled?'checked':''}></label>
    ${btn('delAlarm:'+x.id,'delete','删除闹钟','iconbtn tiny')}</li>`).join('')}</ul>`
  }
  return `<section id="tools" class="panel tools">
    <div class="tabs">${Object.entries({tasks:['task','待办'],notes:['book','纪事册'],alarms:['alarm','闹钟']}).map(([k,[icon,label]])=>cmd('tab:'+k,I(icon,17)+label,k===tab?'selected':'','aria-pressed="'+(k===tab)+'"')).join('')}</div>
    ${action}<div class="scrolllist">${list}</div>
    <small class="privacy">${I(tab==='alarms'?'info':'lock',13)}${tab==='alarms'?'提醒需要本机服务和页面保持运行。':'只保存在本机，正文不会分享给伙伴。'}</small>
    </section>`
}
export function freshRecall(s){
  const w=s.world,r=w.growth?.recalls?.at(-1)
  return r&&s.at-r.at<72*3600000&&!r.worn&&!r.dismissed&&r.track!==w.wear?.head&&!w.blocked.includes(r.track)?r:null
}
function tinyStory(u){
  if(u.current.town)return deskBookmark(u)
  const w=u.state.world,g=w.project,news=w.events.filter(x=>x.highlight&&x.share).at(-1)
  const wish=w.wishes.findLast(x=>x.status==='open'&&u.state.at-x.at<72*3600000)
  const recall=!wish&&u.state.dialogue.prefs.showRecall!==false&&freshRecall(u.state)
  const item=wish||recall
  return `<section class="panel news">
    <div class="row"><h2>${I('book',20)}${esc(w.name)}的手记</h2><a href="#world" class="textbtn">去小世界 ${I('next',15)}</a></div>
    <button class="newsline" data-do="${wish?'openWish:'+wish.id:recall?'recall:'+recall.id:'facts'}">
      ${tile(item?.track??news?.track??g?.track,24)}
      <div><small>${wish?'有一个新愿望':recall?'想起了一件旧衣服':(news?clock(news.at,w.tz)+' · '+esc(news.place):esc(w.p.name))}</small><p>${esc(item?.line??news?.line??w.doing)}</p></div>${I('next',17)}
    </button>
    <div class="newstools">${cmd('hello',I('talk',16)+' 最近怎么样？','plainbtn')}${cmd('share',I('mail',16)+' 留张便笺','plainbtn')}</div>
  </section>`
}
export function fieldNotice(s){
  const q=s.sensor.last
  if(q?.via!=='stream'||s.at-q.at>120000)return ''
  const wear=s.world.wear
  const label=q.status==='match'&&q.match!==wear?.record?'认出一套衣服，等你确认':
    q.status==='bare'&&wear?'感应到裸机，要换回小白壳吗？':
    q.status==='unknown'?q.ready?'新外壳重复装配通过，可以登记了':'发现新外壳，取下再装一次就能核对':
    q.status==='ambiguous'?'这次读数接近，暂时没有换装':''
  return label?cmd('magnet',I('scan',18)+esc(label)+I('next',16),'sensorhint'):''
}
export function target(u,link){
  const t=u.state.tools,ref=link??t.timer?.task??u.link
  return (ref&&t.tasks.find(x=>!x.done&&x.id===ref))||t
}
export function desk(u){
  const {state:s}=u,t=s.tools
  if(u.corner){
    const tm=t.timer
    return `<div class="cornerdesk">${scene(u)}
       <div class="cornerbar"><span>${tm?'<b data-countdown></b>':'<b id="topclock"></b>'}</span>
       ${cmd('timer:'+(tm?tm.end===null?'resume':'pause':'start'),I(tm&&tm.end!==null?'pause':'play',14)+(tm?(tm.end===null?'继续':'暂停'):'专注 25 分钟'),'soft')}
       ${tm?btn('timer:stop','reset','取消计时','iconbtn tiny'):''}${btn('expand','desk','回到书桌','iconbtn tiny')}
       </div></div>`
  }
  if(u.full)return `<div class="immersive">${scene(u,true)}</div>`
  const holder=target(u),carry=holder.carry,showLife=s.dialogue.prefs.showLife!==false&&t.timer?.kind!=='focus'
  return `<div class="frame dashboard">
    ${scene(u)}${focus(u)}
    <div class="under">${t.timer?'':fieldNotice(s)}${showLife?tinyStory(u):''}
    <section class="panel carry row">
      ${I('pin',21)}
      <div><strong>${holder.id?'下一步 · '+esc(holder.text):'下次从这里继续'}</strong>${carry?`<p>${esc(carry.text)}</p>`:''}</div>
      ${carry?btn('carry:'+(holder.id||''),'edit','修改下一步')+cmd('take:'+(holder.id||''),'已接上','soft'):cmd('carry:'+(holder.id||''),I('plus',16)+' 留一句','soft')}
    </section></div>
    ${tools(u)}
  </div>`
}

export const DAYS=['周日','周一','周二','周三','周四','周五','周六']
const nav={desk:['desk','书桌'],world:['globe','小世界'],closet:['shirt','衣橱'],lab:['flask','实验室']}
const kindName={focus:'专注',break:'休息'}
export function header(u){
  if(u.corner)return ''
  const {page,lab,state:s}=u,quiet=u.current.quiet
  return `<div class="frame bar">
    <a class="logo" href="#desk"><img src="/mark.svg" alt="">同桌<span>S17</span></a>
    <nav>${Object.entries(nav).map(([k,[i,l]])=>`<a href="#${k}" class="${page===k?'active':''}" ${page===k?'aria-current="page"':''}>${I(i)}${l}</a>`).join('')}<a href="/town?slot=${lab?'lab':'live'}" title="聚形域 · 十二位街坊">洄水镇</a></nav>
    <div class="controls">${lab?cmd('live','回到日常','soft live-link'):`<span class="localclock" id="topclock"></span>`}
      ${lab?'':btn('corner','picture','打开桌角小窗','iconbtn')}
      ${btn('sound',quiet||s.dialogue.prefs.sound==='silent'?'mute':'sound',quiet?'正在安静时段':'声音与提醒','iconbtn')}
    ${btn('settings','settings','偏好设置')}</div>
  </div>`
}
export function labbar(u){
  if(!u.lab)return ''
  const {state:s}=u,w=s.world
  return `<div class="labstrip"><div class="frame strip">
    <b>${I('flask',17)}实验副本</b><span>${stamp(s.at,w.tz)} · 时间已暂停</span>
    <div class="stripbar">${[30,360,1440,10080].map((n,i)=>cmd('jump:'+n,'+'+['30 分钟','6 小时','1 天','7 天'][i])).join('')}
    ${btn('snapshots','resetclock','实验存档与恢复')}</div></div></div>`
}
export function scene(u,full=false){
  const {state:s,defs}=u,w=s.world,t=+clock(s.at,w.tz).slice(0,2),night=t<6||t>=19,sky=w.sky,nightImage=w.p.art==='harbor'&&night
  const art=nightImage?'night':w.p.art,skyIcon=sky==='rain'?'rain':sky==='meteor'?'spark':night?'moon':'sun'
  const timer=s.tools.timer,focusing=timer?.kind==='focus',hidden=s.dialogue.prefs.showLife===false
  const town=u.current.town,asleep=town?town.asleep:w.action==='sleep'
  const activity=focusing?(timer.end===null?'专注已暂停':'陪你专注'):hidden?'在这里':asleep?'睡得正香':town?.activity||w.doing
  return `<section class="land ${full?'big':''} ${night?'dark':''} ${focusing||!s.dialogue.prefs.motion?'still':''} ${sky}" data-bg="${art}" style="background-image:url(/art/${art}.png)">
    <div class="atmos ${night&&!nightImage?'shade':''}"></div>
    <div class="weather-wrap"><div class="location">${I(skyIcon,18)} <b>${town?'洄水镇':esc(w.p.name)}</b><span></span>${town?esc(town.place):night&&sky==='clear'?'晴夜':defs.skyNames[sky]}</div>
    ${btn('full',full?'exit':'fullscreen',full?'退出沉浸':'沉浸模式','glassbtn')}</div>
    <button type="button" class="buddy" data-do="touch" aria-label="轻轻碰一下${esc(town?.name||w.name)}">
      <span class="cast"></span><span class="robot" id="robot"></span><span class="sleepmark" ${asleep?'':'hidden'}>z<sup>z</sup></span></button>
    ${!focusing&&!hidden&&!town?desktopMemento(u):''}
    <div class="statusline">
      <button class="who" data-do="${focusing?'touch':town?'hello':'facts'}"><i></i><strong>${esc(town?.name||w.name)}</strong><span>${esc(activity)}</span>${I('next',15)}</button>
      ${full&&timer?cmd('full',I('timer')+' <span data-countdown></span>','who'):cmd('touch',I('heart',16)+' 摸摸头','pat')}
    </div><span id="bubble" role="status"></span>
  </section>`
}
function focus(u){
  const {state:s}=u,t=s.tools.timer,kind=t?.kind??u.kind,duration=t?.minutes??u.minutes[kind],ms=t?(t.end===null?t.remaining:t.end-s.at):duration*60000
  const count=s.tools.rounds.filter(r=>r.kind==='focus'&&fmt(r.end,s.world.tz).slice(0,10)===u.current.day).length
  const paused=t?.end===null
  const task=t?.task?s.tools.tasks.find(q=>q.id===t.task&&!q.done):s.tools.tasks.find(q=>q.id===u.link&&!q.done)
  return `<section class="focus panel ${kind}">
    <div class="row"><h2>${I('timer',21)} 番茄钟</h2>${btn('duration','settings','自定时长','iconbtn tiny',t?'disabled':'')}</div>
    <div class="fmid">
      ${t?pill(t.end===null?'pause':'timer',paused?'已暂停':kind==='focus'?'专注中':'休息中','tflag'):segment('kind',kindName,kind)}
      <div class="count" data-countdown>${timerText(ms)}</div>
      <div class="meter"><i style="width:${Math.max(0,ms/(duration*600))}%"></i></div>
      ${task?`<span class="tasklink">${I('task',15)} ${esc(task.text)}${!t?btn('unlink','x','取消关联','iconbtn tiny'):''}</span>`:
        !t?`<div class="mins">${(kind==='focus'?[15,25,45]:[5,10,15]).map(n=>cmd('mins:'+n,n+' 分钟',duration===n?'picked':'')).join('')}</div>`:
        `<span class="tasklink">${paused?'这一轮已暂停':clock(t.end,s.world.tz)+' 到点'} · ${t.minutes} 分钟</span>`}
    </div>
    <div class="fcontrols">
      ${cmd('timer:'+(t?paused?'resume':'pause':'start'),I(t&&!paused?'pause':'play',18)+(t?paused?'继续计时':'暂停计时':'开始'+kindName[kind]),'primary large')}
      ${t?btn('timer:stop','reset','取消这一轮','iconbtn end'):''}
    </div>
    <div class="ftip">${I('sun',15)} 今天已计时 ${count} 轮<span>·</span>${cmd('sound',u.current.quiet?'安静时段':{silent:'仅屏幕',tone:'铃声提醒',speech:'语音提醒'}[s.dialogue.prefs.sound],'textbtn')}</div>
  </section>`
}
