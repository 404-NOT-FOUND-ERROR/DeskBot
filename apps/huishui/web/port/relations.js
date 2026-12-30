import {rewind} from './rewind.js'
import {s,w,lab,e,I,btn,link,sprite,title,place,kind,related,openDialog,close,toast,means,hm,inTicks} from '../town/ui.js'
import {partners} from './conversations.js'
import {galleryBook} from './letters.js'
import {episodes,fieldsByName} from './almanac.js'
import {mySide,sideOf,pageOf,topic,titles} from './perspectives.js'
import {workers,producers,role,packages,gets} from './guild.js'
import {outNames} from './districts.js'

let storyId=null,pivot=0,other=null,tab='ring',viewRun=''
import {oldNote,currentWork} from './cornerbook.js'
import {byPair,allPlants} from './paperplants.js'
import {specimenLink} from './bloom.js'
export const socialModes=new Set(['circle','side','pivot','mirror','socialTab','outings','toField','outdo','joinLives','onward','nextOut','afterWalk','followOut','clan'])
const person=i=>e(title(i))
const seat=i=>w().people[i]
const selected=(k,v)=>k===v?' aria-pressed="true"':' aria-pressed="false"'
const stateName={invite:'等大家答复',travel:'结伴在路上',open:'正在看',return:'回镇途中',home:'已回到镇上',later:'等下次机会'}
const ready=t=>t&&t.phase==='open'&&t.open
const iconRows=[['ring','谁和谁','network'],['trips','郊游手记','path'],['changes','最近的变化','heart'],['crew','当班搭档','flag'],['windows','橱窗来信','mail']]
const current=()=>w().circle
const index=(a,b)=>a+'.'+b
const nameOf=k=>outNames[k]||place(k)
const pLink=(id,alt)=>id?link('event:'+id,alt||'翻到那一页','right'):''
const gotoLink=(i,t)=>link('port:follow:'+i,t||'看'+title(i),'focus')
const chip=(i,a,label,titleText='')=>`<button class="kinChip" data-a="${a}" title="${e(titleText)}">${sprite(i,29)}${e(label||title(i))}</button>`
function style(a,b){
 const u=sideOf(w(),a,b),v=sideOf(w(),b,a),edge=related(a,b)
 if(!edge)return 'light'
 if(u?.grudge||v?.grudge||edge.value< -8)return 'problem'
 if(w().promises.some(t=>(t.a===a&&t.b===b)||(t.b===a&&t.a===b))||
     current().trip?.group.includes(a)&&current().trip?.group.includes(b))return 'plan'
 if(u?.owe||v?.owe)return 'favor'
 return edge.value>=36?'closeby':'light'
}
function choosePeer(a){
 const q=partners(w()).get(a)
 if(q)return q.who
 const score=t=>t.last*.6+t.value*.3+(t.count?29:0)+(style(t.a,t.b)==='problem'?24:0)+(style(t.a,t.b)==='favor'?27:0)
 const t=w().ties.filter(t=>t.a===a||t.b===a).sort((x,y)=>score(y)-score(x))[0]
 return t.a===a?t.b:t.a
}
function ring(a,b){
 const members=w().people.filter(p=>p.id!==a).map(p=>p.id)
 const pts=members.map((i,j)=>{
   const t=j*2*Math.PI/members.length-Math.PI/2
   const r=39.93
   return {i,x:50+r*Math.cos(t),y:49.19+r*Math.sin(t),k:style(a,i)}
 })
 const edges=pts.map(({i,x,y,k})=>{
   const cx=(50+x)*.5+(y-49)*.17,cy=(49+y)*.5+(50-x)*.17
   return `<path class="edge ${k} ${i===b?'picked':''}" d="M50,49 Q${cx},${cy} ${x},${y}"/>`
 }).join('')
 const nodes=pts.map(({i,x,y,k})=>`<button data-a="port:side:${i}" class="kinPoint ${k}" style="left:${x}%;top:${y}%" aria-label="看${person(a)}和${person(i)}的关系" ${selected(i,b)}>${sprite(i,'var(--head)')}<b>${person(i)}</b></button>`).join('')
 const count=w().ties.filter(t=>(t.a===a||t.b===a)&&t.count).length
 return `<section class="kinStar"><div class="kinOrbits">
   <svg aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="49" r="39.93" class="kinOrbit"/><circle cx="50" cy="49" r="27" class="kinOrbit inner"/>${edges}</svg>
   ${nodes}<button class="kinHub" data-a="port:pivot:${a}" title="选择另一位居民">${sprite(a,'var(--hub)')}<b>${person(a)} ${I('down',11)}</b><small>来往过 ${count} 人</small></button>
   </div><div class="kinLegend">${[['closeby','熟悉'],['favor','人情'],['plan','有约'],['problem','介意'],['light','街坊']].map(([k,n])=>`<span class="${k}"><i></i>${n}</span>`).join('')}</div>
 </section>`
}
function portrait(a,b){
 const m=sideOf(w(),a,b),q=mySide(w(),a,b,title(b))
 const hint=m.trust>=10?'更愿意相约':m.trust<=-6?'再约会多想一下':m.warmth>=8?'遇上会想多聊几句':'按眼下的安排决定'
 return `<article class="kinVoice">
    <div>${sprite(a,42)}<span><b>${person(a)}</b> <em>${e(q.tag)}</em></span>${q.id?pLink(q.id,'出处'):''}</div>
    <p>${e(q.line)}</p><small>${hint}　·　守约 ${m.kept} 次　·　一起出门 ${m.trips||0} 次</small>
 </article>`
}
function pastRow(e0){
 const {id,day,type,by}=e0
 return `<button class="kinRow" data-a="event:${id}"><span>第 ${day} 天</span><b>${e(topic(e0))}</b><small>${person(by)}${['offer','thanks','help','repair','share'].includes(type)?'先开口':''}</small>${I('right',15)}</button>`
}
function bookmarks(a,b){
 const m=w().windows
 if(!m)return ''
 const choices=[...m.pending,...m.history.slice().reverse()]
 const notes=[a,b].map(i=>choices.find(q=>q.by===i&&q.read)).filter(Boolean)
 return notes.length?'<div class="kinJump kinMail">'+notes.map(q=>link('port:window:'+q.shop+'.'+q.post,title(q.by)+'和'+role(q.writer).name+'的信','mail')).join('')+'</div>':''
}
function detail(a,b){
 const d=related(a,b),m=pageOf(w(),a,b),t=current().trip
 const mutual=w().people.filter(p=>p.id!==a&&p.id!==b).map(({id:i})=>({i,left:related(a,i),right:related(b,i)}))
   .filter(t=>t.left.count&&t.right.count&&t.left.value>=12&&t.right.value>=12)
   .sort((t,n)=>Math.min(n.left.value,n.right.value)-Math.min(t.left.value,t.right.value))
 const text=mutual[0]?`<span>都熟悉</span>${mutual.slice(0,2).map(({i})=>chip(i,'port:side:'+i)).join('')}`:''
 const now=partners(w()).get(a)
 const moment=now?.who===b?gotoLink(a,'看看两人 · '+topic(now.e)):t&&t.group.includes(a)&&t.group.includes(b)?link('port:outings',stateName[t.phase],'path'):''
 return `<section class="kinStory">
   <div class="kinPair"><h3>${person(a)} <em>和</em> ${person(b)}</h3><span>${e(d.rank)} · ${d.count} 次来往</span></div>
   ${portrait(a,b)}${portrait(b,a)}
   <div class="kinJump">${btn('port:mirror','围着'+title(b)+'看','network','btn primary')}${link('port:later:'+index(a,b),'后来呢？','bookmark')}${gotoLink(b)}${link('chat:'+b,'聊聊','chat')}</div>
   ${text||moment?'<div class="kinTogether">'+text+moment+'</div>':''}
       ${oldNote(a,b)}
   ${specimenLink(byPair(w(),a,b),'两人折过的纸种')}
  ${bookmarks(a,b)}
    <details class="kinLog"><summary>共同经历　${m.log.length?'最近 '+m.log.length+' 件':'暂时没有'}</summary>
    ${m.log.slice().reverse().map(pastRow).join('')}
    ${m.first&&!m.log.some(t=>t.id===m.first.id)?pLink(m.first.id,'最早保留下来的一次'):''}
   </details>
 </section>`
}
function socialList(){
 const list=w().ties
 const edits=current().recent.slice().reverse()
 const dates=[...partners(w())].filter(([i,m])=>i<m.who)
 const here=dates.length?`<h3>此刻碰面</h3>${dates.map(([a,{who:b,e:v}])=>`<div class="kinNews"><button data-a="port:follow:${a}">${sprite(a,34)}${sprite(b,34)}<span><b>${person(a)}和${person(b)}</b><small>${e(nameOf(v.place))} · ${e(topic(v))}</small></span></button>${link('port:clan:'+index(a,b),'往来','network')}</div>`).join('')}` : ''
 return `${currentWork()}<div class="kinJump cornerLink">${link('port:corners','两人的老地方','movie')}${link('port:buds','纸上开花','leaf')}</div><div class="kinChanges"><section>${here}<h3>有些事后来有了回音</h3><p>${edits.length?'点开一段关系，看看双方各自记下了什么。':'有了回礼、和解或一起出门的记录，就会留在这里。'}</p>
   ${edits.map(({a,b,type,id,day,prev})=>`<div class="kinNews"><button data-a="port:clan:${index(a,b)}">${sprite(a,34)}${sprite(b,34)}<span><b>${person(a)}和${person(b)}</b><small>第 ${day} 天 · ${titles[type]||'相互照应'}</small></span></button>${prev?pLink(prev,'前因'):''}${pLink(id,'经过')}</div>`).join('')}
   </section><section><h3>全镇 ${list.length} 对街坊</h3><p>按最近一次来往排序。选任意两人，查看他们的往来。</p>
   <div class="kinAll">${list.slice().sort((a,b)=>b.last-a.last||b.count-a.count).map(t=>`<button class="${style(t.a,t.b)}" data-a="port:clan:${index(t.a,t.b)}"><i></i><b>${person(t.a)} · ${person(t.b)}</b><small>${t.count?t.rank:'还没来往'}</small></button>`).join('')}</div></section></div>`
}
function travelChip(t){
 if(!t)return ''
 const a=episodes[t.k],group=t.phase==='invite'?t.invited:t.group
 return `<button class="tripTease" data-a="port:outings">
    <img src="/art/field/${t.k}.webp" alt=""><span><small>${stateName[t.phase]} · ${a.where}</small>
    <b>${e(means(group))} · ${a.title}</b></span>${I('right',16)}</button>`
}
function askTrip(t){
 if(!t.open)return ''
 const spectators=t.group.map(i=>chip(i,'askEvent:'+t.open+':'+i,title(i),'问问当事人')).join('')
 const off=w().people.find(p=>!t.group.includes(p.id)&&p.id!==t.reader&&!w().tide.memory[p.id].some(x=>x.id===t.open)&&!w().tide.known.some(x=>x.to===p.id&&x.id===t.open))
 return `<div class="kinTalk"><div>当时在场　${spectators}</div>
   ${t.reader!=null?'<div>翻过手记　'+chip(t.reader,'askEvent:'+t.open+':'+t.reader)+'</div>':''}
   ${off?'<div>没去那趟　'+chip(off.id,'askEvent:'+t.open+':'+off.id,title(off.id)+'听说了吗？')+'</div>':''}
 </div>`
}
function tripStory(t,live){
 if(!t)return ''
 const v=episodes[t.k],group=t.phase==='invite'||t.delay&&!t.depart?t.invited:t.group
 const friend=t.via
 const soon=live&&!t.open&&!t.delay&&t.starts>w().tick
 const occasion=ready(t)?btn('port:toField','去现场','focus','btn primary'):
   live&&t.group.length?btn('port:followOut:'+t.group[0],'跟着走','path','btn primary'):''
 const done=live&&t.open&&lab()&&!t.back
 const read=t.back?'<p>'+person(t.carrier)+'把'+e(v.token)+'收进了手记。'+(t.after?person(t.reader)+'翻过那一页。':t.readers==='home'?'这页只打算留给自己。':w().tick<=t.by+86?'还没遇见合适的读者。':'这张手记后来留在了家里。')+'</p>':''
 return `<article class="kinTrip ${live?'happening':''}">
    <div class="tripView"><img src="/art/field/${t.k}.webp" alt=""><small>${fieldsByName[t.area]} · ${v.where}</small></div>
    <section><div class="kinPair"><b>${v.title}</b><span>第 ${t.day} 天 · ${stateName[t.phase]}</span></div>
      <h3>${e(means(group))}</h3><p>${e(t.note||t.rationale)}${soon?'预计 '+hm(inTicks(t.starts))+' 到。':''}</p>
      ${t.met&&friend?'<p>'+person(friend.friend)+'把'+person(friend.newTo)+'和'+person(friend.guest)+'介绍给了彼此。</p>':''}
      ${read}
      ${t.seed?specimenLink(allPlants(w()).find(q=>q.id===t.seed),'这页手记又去了哪里'):''}
      ${t.saw?specimenLink(allPlants(w()).find(q=>q.flower===t.saw),'这趟读到的落款'):''}
      ${live?'<div class="kinJump">'+occasion+(soon&&lab()?btn('port:onward','演练到抵达','next'):done?btn('port:afterWalk','演练到回镇','next'):'')+'</div>':''}
      <div class="kinRefs">${live||t.back?rewind():''}${[['invite','邀约'],['depart','动身'],['delay','改期'],['open','见闻'],['back','手记'],['after','后来']].map(([key,label])=>pLink(t[key],label)).join('')}</div>
      ${t.responses?.length?'<details '+(live?'open':'')+'><summary>谁有空去</summary>'+t.responses.map(r=>'<div class="kinResponse">'+sprite(r.i,24)+'<b>'+person(r.i)+'</b><em>'+(r.yes?'愿意去':'这趟没空')+'</em><span>'+e(r.why)+'</span></div>').join('')+'</details>':''}
      ${t.open?'<details><summary>问问当事人和没去的街坊</summary>'+askTrip(t)+'</details>':''}
    </section>
  </article>`
}
function outings(){
 const c=current()
 return `<div class="kinJournal"><div class="kinIntro"><div><b>出过 ${c.completed} 趟门　·　改期 ${c.delayed} 次</b>
   <p>${c.on?'有人先想到目的地，街坊再看自己的体力和约定。留下的手记，还可能成为下一件作品的起点。':'这本演练存档保留了原来的一段生活。开启结伴后，旧经历会影响居民接下来的选择。'}</p></div>
   <div class="kinJump">${link('port:buds','纸上开花','leaf')}   ${lab()?btn('port:nextOut','演练到下次郊游','next','btn primary'):link('port:events','看看郊外','stars')}</div></div>
   ${tripStory(c.trip,true)}
   ${c.routes.slice().reverse().sort((a,b)=>Number(b.open===storyId)-Number(a.open===storyId)).map(t=>tripStory(t,false)).join('')}
   ${!c.routes.length&&!c.trip?'<div class="futureRoutes">'+Object.entries(episodes).slice(0,4).map(([k,v])=>'<button data-a="port:look:'+v.point+'"><img alt="" src="/art/field/'+k+'.webp"><span>'+v.where+I('right',14)+'</span></button>').join('')+'</div>':''}
 </div>`
}

function crew(view){
 const stage=view?.street()?.stage
 const meetings=Object.entries(stage?.pairs||{}).map(([k,v])=>({pair:k.split('.').map(Number),...v})).sort((a,b)=>b.when-a.when)
 return `<div class="kinChanges"><section><h3>谁把货交给谁</h3>
 <p>看前一道工序和下一道工序的交接。点名字就能跟着走。</p>
 ${workers.filter(j=>gets(j)&&producers[gets(j)]).map(j=>{
   const source=producers[gets(j)]
   return `<div class="crewEntry"><button data-a="port:follow:${source.id}">${source.name}<small>${source.job}</small></button>
   <span>${packages[j.need]}${I('right',14)}<small>${e(nameOf(j.from))}</small></span>
   <button data-a="port:follow:${j.id}">${j.name}<small>${j.job}</small></button></div>`
 }).join('')}<div class="kinJump">${link('port:chain','跟一批货走','bag')}</div></section>
 <section><div class="kinJump">${link('port:neighbours','全镇关系图','network')}${link('port:clerk','街上的 24 位伙伴','people')}${link('port:socialTab:windows','橱窗来信','mail')}</div><h3>这一班碰过面的街坊</h3>
 <p>看见彼此、手上有空才会停下打招呼。这里记的是当前街景中发生的偶遇。</p>
 ${meetings.length?meetings.slice(0,18).map(({pair:[a,b],count,place:k})=>`<div class="crewEntry"><button data-a="port:follow:${a}">${role(a).name}</button><span>碰面 ${count} 次<small>${k?e(nameOf(k)):''}</small></span><button data-a="port:follow:${b}">${role(b).name}</button></div>`).join(''):'<p class="crewWaiting">这班还没有遇上能停下来聊两句的人。可以先跟一批货走，过一会儿再来看。</p>'}
 <div class="kinJump">${link('port:socialTab:crew','再看看','redo')}${link('port:street','街上动态','flag')}</div>
 </section></div>`
}
function draw(view){
 const c=current()
 if(!c)return toast('请刷新页面，载入这座镇的关系记录。')
 if(!seat(pivot))pivot=0
 if(!Number.isInteger(other)||!seat(other)||pivot===other)other=choosePeer(pivot)
 const a=pivot,b=other
 const top=`<div class="kinTabs">${iconRows.map(([k,n,i])=>`<button data-a="port:socialTab:${k}" ${selected(k,tab)}>${I(i,16)}${n}</button>`).join('')}</div>`
 const actions=lab()?(!c.on?btn('port:joinLives','开启结伴生活','heart','btn primary'):'')+
    btn('port:nextOut','演练到下次郊游','next',c.on?'btn primary':'btn'):link('port:outings','看看大家去过哪儿','path')
 const footer=`<div class="kinFoot"><div>${link('port:neighbours:'+a,'全镇 36 人','network')}${link('roster','居民名册','people')}${link('port:corners','老地方','movie')}${lab()?link('marks','存档','bookmark'):''}</div>${rewind()}${actions}</div>`
 const body=tab==='windows'?galleryBook():tab==='crew'?crew(view):tab==='trips'?outings():tab==='changes'?socialList():
   `${travelChip(c.trip)}<div class="kinLayout">${ring(a,b)}${detail(a,b)}</div>
   <p class="kinHint">点外围头像看两个人的往来，点中央头像换人。${!c.on?'这段演练先保留原日程。开启结伴后，街坊会根据这些经历回礼、解开心结或相约出游。':'这些经历会影响居民下一次找谁。'}</p>${footer}`
 openDialog('街坊关系簿',top+body,'kinDialog')
}
function confirmOut(skip){
 const c=current()
 openDialog(skip?'演练到下次郊游':'开启结伴生活',
 `<div class="stack"><p>先自动留一份当前存档。${!c.on?'街坊今后会根据相处经历优先选择有空的同伴，也会主动回礼和解开心结。':''}</p>
  <p>${skip?'演练镇照常生活，走到下一次有人亲自抵达郊外，最多推进三天。约定和订单也会往前走，如果都没约成，会保留改期的原因。':'这一步不推进时间。打开自动推进后，居民会自己找时间出门。'}</p>
  <div class="kinJump">${btn('port:circle','返回','left')}${btn('port:outdo:'+(skip?'skip':'link'),skip?'留档并出发':'留档并开启','bookmark','btn primary')}</div></div>`,'compactDialog')
}
export async function socialAction(arg,v,{view,act,go}){
 if(viewRun!==s.data.run){pivot=0;other=null;storyId=null;tab='ring';viewRun=s.data.run}
 if(!current())return toast('刷新后可查看街坊关系。')
 const c=current()
 switch(arg){
   case 'circle':
     if(v!=null&&seat(+v)){pivot=+v;other=null}
     tab='ring';break
   case 'pivot':
     return openDialog('想先看谁',`<div class="kinChoose">${w().people.map(({id:i})=>`<button data-a="port:circle:${i}">${sprite(i,40)}<span><b>${person(i)}</b><small>${e(kind(seat(i).action))} · ${e(place(seat(i).place))}</small></span></button>`).join('')}</div>`)
   case 'clan':[pivot,other]=String(v).split('.').map(Number);tab='ring';break
   case 'side':other=+v;tab='ring';break
   case 'mirror':[pivot,other]=[other,pivot];tab='ring';break
   case 'socialTab':storyId=null;tab=v;break
   case 'outings':storyId=Number(v)||null;tab='trips';break
   case 'joinLives':case 'nextOut':if(lab())return confirmOut(arg==='nextOut');return
   case 'onward':case 'afterWalk':{
      if(!lab()||!c.trip)return
      const ticks=(arg==='onward'?c.trip.starts:c.trip.by)-w().tick
      if(ticks<1||ticks>12)return
      const changed=await act({op:'advance',ticks},{keep:true})
      if(!changed)return
      tab='trips'
      if(arg==='afterWalk'){
        const story=current().routes.find(q=>q.token===c.trip.token)
        if(story?.carrier!=null)view?.command('follow',story.carrier)
      }
      if(arg==='onward'&&ready(current().trip))return socialAction('toField',null,{view,act,go})
      break
   }
   case 'outdo':{
     if(!lab())return
     const skip=v==='skip'
     const changed=await act({op:skip?'nextOuting':'weave'},{keep:true})
     if(!changed)return
     if(skip&&changed.result.found){
        await socialAction('toField',null,{view,act,go})
        toast('第 '+w().day+' 天 · '+means(current().trip.group)+'到了'+episodes[current().trip.k].where)
        return
     }
     if(skip){toast('这几天没赶上，一起看看为什么。');tab='trips'}
     else{toast('已留档。下次做选择时，街坊会考虑之前的经历。');tab='ring'}
     break
   }
   case 'followOut':case 'toField':{
     close()
     if(s.page!=='port')await go('port')
     if(arg==='followOut')return view?.command('follow',+v)
     const trip=current().trip
     if(!ready(trip))return toast('这一趟还没开场，先看看行程。')
     return view?.command('observeTrip',trip)
   }
 }
 draw(view)
}
