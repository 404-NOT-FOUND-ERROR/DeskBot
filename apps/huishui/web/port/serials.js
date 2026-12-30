import {s,w,lab,$,I,e,hm,title,place,btn,link,query,toast,openDialog} from '../town/ui.js'
import {rewind} from './rewind.js'
import {serials,edition,two,pickPages} from './afterward.js'
import {topic} from './perspectives.js'
import {goods} from './crafts.js'
import {lookouts} from './ranges.js'
import {partners} from './conversations.js'
export const serialModes=new Set(['later','newPaper','dogear','chooseDate','waitPair','showPair','nextStory'])
const key='port.pairs.1'
let panel=0,openPage,cache,muted,rotation=0
// Store two public resident indices and an event cursor, never the words or
// names on a page. Forks get a fresh namespace, just like the event archive.
function box(){
 try{
   const obj=JSON.parse(localStorage.getItem(key))
   if(obj&&typeof obj==='object'&&!Array.isArray(obj))return obj
 }catch{}
 return {}
}
function read(){
 const data=box()[s.data?.run]
 if(!data||typeof data!=='object')return {}
 return Object.fromEntries(Object.entries(data).filter(([k,v])=>two(w(),k)===k&&Number.isSafeInteger(v)&&v>=0&&v<=w().eid))
}
function write(id,last,quiet=false){
 const run=s.data.run
 if(two(w(),id)!==id)return
 const row=read(),books=Object.entries(box()).filter(([k])=>k!==run).slice(-7)
 if(last===null)delete row[id]
 else row[id]=Math.max(last,row[id]||0)
 try{
   localStorage.setItem(key,JSON.stringify(Object.fromEntries([...books,[run,row]])))
   cache=undefined
   $('#helm .serialInvite')?.remove()
   return true
 }catch{
   if(!quiet)toast('浏览器没有保存这枚书签。')
   return false
 }
}
const people=r=>title(r.a)+'和'+title(r.b)
function portrait(i){
 const skin=w().identity.wear
 return '<img draggable="false" alt="" src="/art/people/'+(!i&&['leaf','cosmo','lamb','frog'].includes(skin)?skin:i)+'.webp">'
}
const href=q=>'port:later:'+q.id
const now=e=>e.day===w().day?'今天':e.day===w().day-1?'昨天':'第 '+e.day+' 天'
const locationOf=v=>lookouts[v]?.[1]||place(v)
const logo=r=>'<span class="doubleFaces">'+portrait(r.a)+portrait(r.b)+'</span>'
const select=(r,n)=>`<label><span>${n===r.a?'第一位':'第二位'}</span><select class="pairPick" data-other="${n===r.a?r.b:r.a}" aria-label="${n===r.a?'第一位':'第二位'}居民">
 ${w().people.map(({id:i})=>`<option value="${i}" ${i===n?'selected':i===r.a||i===r.b?'disabled':''}>${e(title(i))}</option>`).join('')}</select></label>`
const fresh=()=>serials(w(),read())
const notice=()=>{
 if(!w()?.circle||!s.data)return
 if(!cache||cache.world!==w()||cache.eid!==w().eid){
    const pins=read(),row=Object.keys(pins).length?serials(w(),pins).find(t=>t.unread):null
    cache={world:w(),eid:w().eid,row}
 }
 return cache.row
}
if(typeof window!=='undefined')window.addEventListener('storage',ev=>{if(ev.key===key)cache=undefined})
export function serialNotice(){
 const q=notice()
 if(!q||muted===s.data.run+':'+q.latest)return ''
 return `<div class="portInvite serialInvite"><button data-a="${href(q)}">${I('bookmark',17)}${e(people(q))}有下文了 ${I('right',14)}</button><button data-a="port:newPaper" aria-label="先收起">${I('close',14)}</button></div>`
}
export function laterLink(){
 const q=notice()
 return link('port:later',q?people(q)+'有下文了':'后来呢？','bookmark')
}
function shelf(list,row){
 const marked=list.filter(q=>q.saved)
 if(!marked.length)return `<p class="serialGuide">${I('bookmark',15)} 喜欢哪一对，就夹一枚书签。下次有了新往来，回来就能看见。</p>`
 return `<div class="pairShelf">${marked.map(q=>`<button class="shelfRow" data-a="${href(q)}" aria-pressed="${q.id===row.id}">
 ${logo(q)}<span>${e(people(q))}</span>${q.unread&&q.id!==row.id?'<i>新</i>':''}</button>`).join('')}</div>`
}
function headline(events,r){
 const latest=events.at(-1)?.event,log=r.pair.log
 if(!latest)return '等一次偶遇'
 const evt=log.findLast(t=>t.cause||t.keptAgain)
 if(evt&&events.some(q=>q.event.id===evt.id)&&events.some(q=>q.event.id===(evt.cause||evt.keptAgain))){
   const prev=events.find(t=>t.event.id===(evt.cause||evt.keptAgain))?.event
   if(evt.keptAgain)return '这一次，终于碰上了'
   if(evt.type==='repair')return prev?.type==='compete'&&events.find(q=>q.event.id===evt.id)?.event.title.includes('轮流')?'这回，说好轮流来':'坐下来，把话说开'
   if(prev?.type==='help')return '上回搭的那把手'
   return '还记得那份心意'
 }
 return ({miss:'那场没碰上的约会',meet:'说好了在这里见',excursion:'一起去远一点的地方',compete:'刚好都想用',repair:'坐下来，把话说开',postTrip:'借你翻一页手记',help:'路过，顺手帮个忙',share:'给你也留了一份',offer:'约了下回见',thanks:'还记得那份心意'})[latest.type]||topic(log.at(-1))
}
function page(entry){
 const {event:v,stamp,cast}=entry
 const later=stamp.fresh?'<i>新</i>':''
 const detail=v.bond?.closed?'场地关闭':v.type==='miss'&&cast.length===1?'只有'+title(cast[0])+'到场':null
 return `<li class="pairBeat${stamp.fresh?' fresh':''}"><button data-a="event:${v.id}"><small>${later}${e(now(v))}　${e(hm(v.at))}　·　${e(locationOf(v.place))}</small>
    ${goods.includes(v.item)&&['share','deliver','trade'].includes(v.type)?'<img class="beatItem" src="/art/goods/'+v.item+'.webp" alt="">':''}<b>${e(v.title)}</b><p>${e(v.story)}</p></button>
    <span>${detail?e(detail):e(stamp.label)} ${I('right',14)}</span></li>`
}
function render(list,row,events,hit,failed){
 const {a,b,id}=row,current=partners(w()).get(a)
 const saved=!!row.saved
 const allowed=events.filter(q=>q.cast.length).length
 const placeNow=current?.who===b?link('port:follow:'+a,'去看两人碰面','focus'):''
 const timing=hit?hit.found?'在第 '+w().day+' 天遇上了。镜头停在他们碰面的地方。':'等了七天，没赶上两人碰面。看看这周各自在忙什么。':''
 const unread=row.unread&&events.some(q=>q.stamp.fresh)
 const btnSave=btn('port:dogear:'+id,saved?'已夹书签':'夹书签','bookmark','pinPair','aria-pressed="'+saved+'" title="'+(saved?'取下这对街坊的书签':'记住这对街坊')+'"')
 const next=lab()?btn('port:chooseDate:'+id,'演练到下次碰面','next','btn lineButton'):''
 const note=failed?'<p class="paperNote">有几页暂时没能取到。'+link(href(row),'重新翻看')+'</p>':''
 const info=lab()?'书签只存在这台设备的这份存档里。读档后会另起一本。':'日常镇跟着本地时间走。这里的书签只在这台设备上提醒你。'
 openDialog('后来呢？',`<div class="serialReader">
   <div class="serialTop"><div class="pairSelectors">${select(row,a)}${I('heart',15)}${select(row,b)}</div>
    <div>${link('port:nextStory:'+id,'换一段','redo')}${btnSave}</div></div>
   ${timing?'<div class="pairVisit">'+timing+' '+placeNow+'</div>':''}
   <div class="serialSpread">
    <aside class="bookCover" data-color="${(a*5+b)%4}">
      <small>${unread?'有下文了':'洄水镇　·　双人小传'}</small>
      <h3>${e(headline(events,row))}</h3>
      <div class="pairStudio" aria-hidden="true"><div></div>${portrait(a)}${portrait(b)}</div>
      <h4>${e(title(a))} <em>和</em> ${e(title(b))}</h4>
      <p>${e(row.rank)}　·　${row.count?'来往 '+row.count+' 次':'还没留下共同记录'}</p>
      ${allowed?btn('port:showPair:'+id,'看两人的小剧场','movie','pairMovie'):btn('port:follow:'+a,'去看看'+title(a),'focus','pairMovie')}
    </aside>
    <section class="serialText">
      ${events.length?'<ol class="pairMoments">'+events.map(page).join('')+'</ol>':'<p class="emptyEdition">两人还没留下共同记录。'+e(title(a))+'这会儿'+e(w().people[a].doing)+'，'+e(title(b))+'在'+e(locationOf(w().people[b].place))+'。</p>'}
      ${note}
      <div class="kinJump">${link('port:clan:'+id,'两人的想法','heart')}${!timing&&placeNow?placeNow:link('port:neighbours:'+id,'全镇关系图','network')}${next}</div>
    </section>
   </div>
   ${shelf(list,row)}
   <div class="pairBottom"><small>${e(info)}</small>${rewind()}</div>
 </div>`,'serialDialog')
 $('#dialog').querySelectorAll('.pairPick').forEach(el=>el.addEventListener('change',()=>{
   show(el.value+'.'+el.dataset.other).catch(err=>toast(err.message))
 }))
}
async function show(which,hit){
 const list=fresh(),id=two(w(),which),row=list.find(q=>q.id===id)||list[0]
 if(!row)return toast('这座镇还没开始记事。')
 const stamp=++panel,run=s.data.run,page=s.page,book=w()
 const ids=edition(row,hit?.id)
 const anchor=$('#dialog')
 const waiting=anchor.open
 const start=anchor.firstElementChild
 let failed=false
 const found=await Promise.all(ids.map(async stamp=>{
   try{return {stamp,data:await query('scene',{id:stamp.id})}}
   catch{failed=true;return {stamp}}
 }))
 if(stamp!==panel||run!==s.data.run||s.page!==page||waiting&&!anchor.open||start!==anchor.firstElementChild)return
 const events=pickPages(book,row.a,row.b,found)
 if(!failed&&events.some(q=>q.event.id===row.latest)&&row.saved&&row.unread)write(row.id,row.latest,true)
 openPage={row,events,run,list,hit,failed}
 render(list,row,events,hit,failed)
}
function confirm(row){
 const line=w().circle.on?'':'沿用这本镇志的旧经历，开启结伴生活。'
 openDialog('等'+e(people(row))+'再碰面',`<div class="stack">
    <p>先保留现在的进度。${line}接着让全镇照常过日子，看到两人在同一个地方有来往就停下，最多等七天。</p>
    <p>他们可能各有各的忙。即使没碰上，也可以从书页下方回到出发前。</p>
    <div class="kinJump">${btn(href(row),'先不等','left')}${btn('port:waitPair:'+row.id,'留档并等碰面','bookmark','btn primary')}</div>
   </div>`,'compactDialog')
}
export async function serialAction(arg,v,{act,pause,view,go,remember}){
 if(arg==='newPaper'){
   const q=notice()
   if(q)muted=s.data.run+':'+q.latest
   $('#helm .serialInvite')?.remove()
   return
 }
 pause()
 if(!view&&s.page!=='port')await go('port')
 if(arg==='later')return show(v)
 const list=fresh(),row=list.find(r=>r.id===two(w(),v))
 if(!row)return toast('请重新选两位街坊。')
 if(arg==='nextStory'){
   const choices=list.filter(q=>q.id!==row.id&&q.latest)
   const pick=choices[rotation++%Math.min(15,choices.length)]
   return pick?show(pick.id):toast('先让大家有点来往吧。')
 }
 if(arg==='chooseDate'&&lab())return confirm(row)
 if(arg==='waitPair'&&lab()){
   const data=await act({op:'nextPair',first:row.a,second:row.b})
   if(!data?.result)return
   if(data.result.found)view?.command('follow',row.a)
   return show(row.id,data.result)
 }
 if(!openPage||openPage.run!==s.data.run||openPage.row.id!==row.id)return show(row.id)
 if(arg==='dogear'){
    const save=!row.saved
    if(write(row.id,save?openPage.row.latest:null)){
       const now=fresh(),here=now.find(r=>r.id===row.id)
       openPage.row=here
       render(now,here,openPage.events,openPage.hit,openPage.failed)
       toast(save?'下次有新来往，书签处会留个记号。':'已经取下书签。')
    }
 }
 if(arg==='showPair'){
   const parts=openPage.events.filter(q=>q.cast.length)
   const art={serial:row.id,title:people(row)}
   return remember({art,parts:parts.map(q=>({...q,art}))})
 }
}
