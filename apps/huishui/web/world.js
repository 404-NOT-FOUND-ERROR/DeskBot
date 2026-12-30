import {I,esc,cmd,btn,input,field,form,pick,segment,pill,stamp,clock,fmt,date,blank,tile,iconOf} from './ui.js'
import {room} from './memory.js'
export const weather={clear:'sun',rain:'rain',mist:'moon',meteor:'spark',festival:'spark',wind:'globe'}
const typeNames={idea:'新念头',work:'开工',pass:'试用',fail:'返工',deliver:'送出去',help:'一起想办法',kept:'赴约',promise:'约定',decline:'推掉邀请',miss:'失约',home:'小屋',collect:'采集',restock:'交换',spoiled:'材料失效',read:'读信',see:'见闻',travel:'远行',weather:'天色',gift:'礼物',wish:'愿望',reply:'回音',repair:'补救'}
typeNames.habit='习惯'
typeNames.wear='换装'
typeNames.post='来信'
Object.assign(typeNames,{pursuit:'想试一试',visit:'在路上',visitEnd:'小结',setAside:'放一放',waiting:'等一等'})
export const title=(main,subtitle='',extra='')=>`<div class="pagehead"><div><h1>${esc(main)}</h1>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div><div class="wrap">${extra}</div></div>`
export function events(items,tz,limit=10){
  const rows=items.slice(-limit).reverse()
  return rows.length?`<div class="timeline">${rows.map(x=>`<details class="event">
    <summary><i class="pip ${esc(x.track)}"></i><div><small>${stamp(x.at,tz)} · ${esc(typeNames[x.type]||x.type)} · ${esc(x.place??x.region)}</small><p>${esc(x.line)}</p></div>${I('down',15)}</summary>
    <div class="why">${esc(x.why||x.region)} ${x.arc?cmd('arc:'+x.arc,'看看这段经历 '+I('next',14),'textbtn'):''}</div></details>`).join('')}</div>`:blank('还没写上第一行','等它带点新见闻回来吧。')
}
function project(u){
  const w=u.state.world,g=w.project,p=w.p,goal=g?g.obj:w.history.at(-1)?.obj
  if(w.side?.active){
    const v=w.side.active
    const waiting=u.current.rejected?.find(x=>x.key==='visit')
    return `<section class="panel plan">
      <div class="row">${pill(iconOf(v.track),'最近的牵挂')}${cmd('why','此刻为什么？ '+I('next',15),'textbtn')}</div>
      <h2>${esc(v.title)}</h2>
      <p>${esc(v.plan)}。</p>
      <div class="observe">${esc(v.log.filter(e=>e.type==='visit').at(-1)?.line??'等个合适的时刻去看看。')}</div>
      <small>${esc(waiting?.why||'正好有机会去做这件事。')}</small>
      ${cmd('arc:'+v.id,'查看前因后果 '+I('arrow',15),'textbtn tracklink')}</section>`
  }
  return `<section class="panel plan">
    <div class="row">${pill(iconOf(g?.track),g?'手头的事':'刚送出去','softpill')}${cmd('why','此刻为什么？ '+I('next',15),'textbtn')}</div>
    <h2>${esc(goal||'下一张草图')}</h2>
    ${g?`<p>想把它送给${esc(g.recipient)}，${esc(g.use)}。</p>
    <div class="flow">${['collect','work','test','deliver'].map((key,i)=>`<span class="${i<=['collect','work','test','deliver'].indexOf(g.phase)?'reached':''}"><i></i>${['备料','制作','试用','送出'][i]}</span>`).join('')}</div>
    <div class="observe">${g.phase==='collect'?esc(p.material)+' · '+w.inventory.length+' / '+g.needed:g.phase==='work'?'已做 '+g.steps+' / '+g.effort+' 道工序':g.phase==='test'?'试试看能不能用':'准备带去给'+esc(g.recipient)}${g.failures?' · 已改过 '+g.failures+' 次':''}</div>`:'<p>作品已经送出去了。留点时间，让新的念头慢慢冒出来。</p>'}
    ${goal?cmd('arc:'+(g?.id||w.history.at(-1)?.arc),'查看前因后果 '+I('arrow',15),'textbtn tracklink'):''}
  </section>`
}
export function world(u){
  const {state:s,defs}=u,w=s.world,p=w.p,d=w.tz,art=p.art==='harbor'&&[0,1,2,3,4,5,19,20,21,22,23].includes(Number(clock(s.at,d).slice(0,2)))?'night':p.art
  const section=u.worldTab
  let detail=''
  if(section==='events')detail=events(w.events,d,u.eventCount)+(u.eventCount<w.events.length?cmd('moreevents','再看一些','lightadd'):'')
  if(section==='room')detail=room(u)
  if(section==='shared')detail=`<div class="row"><p class="muted">只有你明确分享的便笺会放在这里。</p>${cmd('share',I('plus',15)+' 留便笺','soft')}</div>`+
    (w.shared.length?`<ul>${w.shared.map(m=>`<li class="entry">${tile(m.track)}<button class="etext" data-do="followNote:${m.id}">${esc(m.text)}<small>${stamp(m.at,d)} · ${m.project?.reply?'收到了回信':m.project?.delivered?'已送出'+esc(m.project.obj):m.project?'想到了'+esc(m.project.obj):w.inbox.some(x=>x.ref===m.id)?'信箱里':m.readAt?'已拆开':'已存档'}</small></button>${btn('forget:'+m.id,'delete','让伙伴忘记')}</li>`).join('')}</ul>`:blank('还没有共享的便笺','你可以写下一个念头，再选它会让伙伴联想到什么。'))
  if(section==='days')detail=w.diary.length?`<div class="diaries">${w.diary.slice(-40).reverse().map(x=>`<article><small>${esc(x.day)} · ${esc(x.region)}</small><p>${esc(x.headline)}</p></article>`).join('')}</div>`:blank('第一天还没过完','每天结束时，会从真的发生过的事情中留下一句。')
  const promise=w.promise
  return `<div class="frame subpage">
    ${title(w.name+'的小世界','第 '+(w.totals.days+1)+' 天 · '+date(s.at,d)+' · '+clock(s.at,d),
      cmd('sendSignal',I('mail',17)+' 投递一封信','soft')+cmd('travel',I('globe',17)+' 换个地区','primary'))}
    ${w.nextTrip?'<section class="row tripnote"><div>'+I('globe',17)+' '+esc(stamp(w.nextTrip.after,d))+' 约定结束后去'+esc(w.nextTrip.profile.name)+'</div>'+cmd('cancelTrip','先留在这里','soft')+'</section>':''}
    <div class="worldgrid">
      <section class="worldhero" style="background-image:url(/art/${art}.png)">
        <div class="location">${I(weather[w.sky])} ${defs.skyNames[w.sky]} <span></span> ${esc(p.name)}</div>
        <div class="caption"><small>${esc(w.location)} · ${esc(w.mood)}</small><h2>${esc(w.name)}${w.doing.startsWith('在')||w.doing.startsWith('正')||w.doing.startsWith('睡')?'':' · '}${esc(w.doing)}</h2></div>
      </section>
      ${project(u)}
      <section class="panel journal">
        <div class="tabs">${Object.entries({events:'生活手记',room:'房间',shared:'我们的便笺',days:'日历'}).map(([key,label])=>cmd('worldtab:'+key,label,section===key?'selected':'')).join('')}</div>
        ${detail}
      </section>
      <aside class="stack">
        ${promise?`<div class="panel notice"><h3>${I('alarm',18)} 下一场约定</h3><p>${clock(promise.at,d)} 和${esc(w.people[promise.person].name)}在${esc(p.mail)}${esc(promise.act)}。</p></div>`:''}
        <section class="panel people"><h2>${I('friends')} 邻居们</h2>
        ${w.people.map((x,i)=>`<button data-do="friend:${i}"><span class="avatar a${i}">${esc(x.name[0])}</span><div><b>${esc(x.name)} <small>${esc(x.job)}</small></b><p>${esc(x.task)}</p></div>${I('next',16)}</button>`).join('')}</section>
        <section class="panel rules"><h2>${I('globe')} 这里的日常</h2>
        <p>${esc(u.current.rule)}</p><p>${esc(p.shop)}每天 ${p.open} 点至 ${p.close} 点开放，${p.slots} 台${esc(p.machine)}供居民共用。</p>
        ${p.fresh?`<p>${esc(p.material)}能保存 ${p.fresh} 小时。</p>`:''}
        ${p.activities?.length?'<p>这里还能试试'+p.activities.map(a=>esc(a.title)).join('、')+'。</p>':''}
        ${cmd('weather','同步一次天气 '+I('next',16),'textbtn')}
        ${cmd('outside','窗外的消息 '+I('next',16),'textbtn')}
        </section>
      </aside>
    </div>
  </div>`
}
