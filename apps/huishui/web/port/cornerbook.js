import {rewind} from './rewind.js'
import {w,s,lab,link,I,e,title,place,btn,avatars,hm,openDialog,close,toast} from '../town/ui.js'
import {customs,chapters,findCorner,cornerPages,duetOf,atWork,inWindow} from './traditions.js'

export const cornerModes=new Set(['corners','corner','nextCorner','oldSpot','byWay','tryCorner'])
const here=q=>inWindow(w(),q)
const duo=q=>[q.a,q.b]
const authors=q=>e(title(q.a))+'和'+e(title(q.b))
const photograph=k=>`<img loading="lazy" src="/art/corners/${k}.webp" alt="${customs[k].name}">`
const trace=q=>'port:corner:'+q.id
const turn=q=>'port:duet:'+q.id
const view=q=>'port:keepsake:'+q.k
const clip=(id,label)=>id?link('event:'+id,label,'shelf'):''
const cast=q=>`<div class="plantSign">${avatars(duo(q))} <b>${authors(q)}</b></div>`
const replay=q=>q.visits.length?btn(turn(q),q.done?'重看这段故事':'回看做到哪了','movie','btn primary'):''
const nearby=q=>here(q)?btn(view(q),'去看成品','focus'):''
const next=()=>lab()?btn('port:nextCorner','演练到下件成品','next','btn primary'):''
const path=q=>link('port:clan:'+q.a+'.'+q.b,'他俩的来往','network')
const visit=q=>q.offer&&w().promises.find(v=>v.id===q.offer)
const current=q=>q.setAside?'暂时搁下':atWork(w(),q)?q.done?'刚做完':'这会儿正碰头':here(q)?'挂在街上':q.done?'收进记忆':q.offer?'约好了 '+hm(visit(q)?.at??w().at):'等下次都有空'
const where=q=>e(place(customs[q.k].place))
const after=q=>q.readerEvent?e(title(q.guest))+'后来停在这里，看见了他们的作品。':q.done?(here(q)?'架子上还留着他们两个人的名字。':'老地方的作品已经收好了。'):
   q.setAside?'没能等到合适的日子，这一回就先搁下。':q.visits.length?'下回想一起'+customs[q.k].steps[q.visits.length][0]+'。':customs[q.k].hook
const caption=q=>`<h3>${customs[q.k].name}</h3><small>${where(q)} · ${current(q)}</small>`
const dots=q=>`<span class="cornerDots" aria-label="已经合做 ${q.visits.length} 次">${[0,1,2].map(i=>`<i class="${i<q.visits.length?'inked':''}"></i>`).join('')}</span>`
export function oldNote(a,b){
 const q=duetOf(w(),a,b)
 return q?`<div class="kinJump">${link(trace(q),'老地方 · '+customs[q.k].name,'movie')}${dots(q)}</div>`:''
}
export function byHouse(k){
 return cornerPages(w()).find(q=>here(q)&&customs[q.k].place===k)
}
export function currentWork(){
 const latest=cornerPages(w()).find(q=>atWork(w(),q))||cornerPages(w()).find(here)
 return `<button class="cornerNow" data-a="${latest?trace(latest):'port:corners'}">
   ${latest?photograph(latest.k):I('movie',26)}<span><b>${latest?authors(latest)+' · '+customs[latest.k].name:'去老地方看一段故事'}</b>
   <small>${latest?current(latest)+'　·　'+where(latest):'三次约在同一个地方，看看两人能做出什么。'}</small></span>${I('right',15)}</button>`
}
function programme(){
 const g=w().corners,list=cornerPages(w()),displays=list.filter(here),other=list.filter(q=>!here(q))
 const board=displays.length?`<div class="plantShow">${displays.map(q=>`<article><button class="plantPhoto" data-a="${view(q)}">${photograph(q.k)}<small>${where(q)}　·　去看成品</small></button>
   <section>${caption(q)}${cast(q)}<p>${after(q)}</p>
   <div class="kinJump">${link(trace(q),'碰面记录','shelf')}${replay(q)}</div></section></article>`).join('')}</div>`:''
 const diary=other.length?`<div class="cornerList"><h3>进行中和收起的故事</h3>
   ${other.map(q=>`<button data-a="${trace(q)}">${avatars(duo(q),31)}<span><b>${authors(q)} · ${customs[q.k].name}</b><small>${where(q)} · ${current(q)}</small></span>${dots(q)}${I('right',15)}</button>`).join('')}</div>`:''
 const gallery=`<div class="plantLibrary"><h3>可能做出的小东西</h3><p>这里是成品样张。每一对街坊在意的细节不同，颜色也会变。</p>
  <div class="plantTiles">${Object.entries(customs).map(([k,x])=>`<button data-a="port:oldSpot:${k}">${photograph(k)}<b>${x.name}</b><small>${place(x.place)} · ${g?.played[k]?'做过 '+g.played[k]+' 回':'还没做过'}</small></button>`).join('')}</div></div>`
 openDialog('两人的老地方',`<div class="kinIntro budIntro"><div><h3>给下次见面留一件小事</h3>
  <p>相处过的两个人约在老地方，分三次做完一件小东西。有人爽约或场地关门，就得另约。成品会在街上留六天。</p>
  ${g?.begun?`<small>合做完成 ${g.finished} 件　·　路人停步 ${g.witnesses} 次　·　启发新约 ${g.shared} 次</small>`:''}</div>
  <div class="kinJump">${link('port:circle','街坊关系簿','network')}${next()}</div></div>
  ${!list.length?'<p class="waitingBud">这份存档里还没有共同制作的记录。'+(w().circle?.on?'等一等，看看谁会开口约人。':'演练时会先存档，再开启结伴生活。')+'</p>':''}
  ${board}${diary}${gallery}`,'kinDialog')
}
function sheet(q){
 if(!q)return programme()
 const spec=customs[q.k],other=cornerPages(w()).find(m=>m.via&&m.via===q.readerEvent)
 const visitRows=q.tries.map(t=>{
   let step=q.visits.findIndex(a=>a.id===t.result)
   const label=t.met?chapters[step]:t.result?'没约成':'等赴约'
   const text=t.met?spec.steps[step][0]:t.result?'查看当时的原因':title(t.a)+'发出了邀请'
   return `<button data-a="event:${t.result||t.book}"><span>${label}</span><b>第 ${t.day} 天　${e(text)}</b>${I('right',14)}</button>`
 }).join('')
 const seen=q.readerEvent?`<button data-a="event:${q.readerEvent}"><span>停下脚步</span><b>${e(title(q.guest))}看到了成品</b>${I('right',15)}</button>`:''
 const answers=q.visits.length?`<div class="kinJump budQuestions">${duo(q).map(i=>link('askEvent:'+q.visits.at(-1).id+':'+i,'问问'+title(i),'chat')).join('')}
   ${q.readerEvent?link('askEvent:'+q.readerEvent+':'+q.guest,title(q.guest)+'看到了什么','chat'):''}</div>`:''
 openDialog(spec.name,`<div class="budCard"><aside>
  <div class="plantPhoto">${photograph(q.k)}<small>${where(q)} · ${q.done?current(q):'成品参考'}</small></div>
  ${cast(q)}<p>${spec.hook}${after(q)===spec.hook?'':after(q)}</p>
  <div class="kinJump">${atWork(w(),q)?btn('port:follow:'+q.a,s.muting||matchMedia('(prefers-reduced-motion:reduce)').matches?'去看两人':'去听两人说话','chat','btn primary'):''}${replay(q)}${nearby(q)}${path(q)}</div>${answers}
  </aside><section><h3>从前一次相遇说起</h3>
  <div class="kinJump">${clip(q.cause,'上次的交集')}${q.via?clip(q.via,'灵感来自「'+customs[q.from].name+'」'):''}
   ${clip(q.id,'最初的邀约')}</div>
  <div class="foldTrail">${visitRows}${seen}</div>
  ${other?`<div class="kinJump">${link(trace(other),'这件作品又启发了「'+customs[other.k].name+'」','stars')}</div>`:''}
  ${q.visits.length?'<p>回看会重演真正赴约的场次。没赶上的日子，留在这张记录里。</p>':'<p>两个人都到场，才会有可以回看的第一幕。</p>'}
  </section></div><div class="letterFoot">${link('port:corners','全部老地方','left')}${rewind()}${next()}</div>`,'kinDialog')
}
function subject(k){
 const v=customs[k],q=cornerPages(w()).filter(a=>a.k===k)
 if(!v)return programme()
 openDialog(v.name,`<div class="budCard"><div class="plantPhoto">${photograph(k)}<small>成品样张 · ${place(v.place)}</small></div>
  <section><h3>${v.hook}</h3><p>第一次，想${v.steps[0][0]}。</p>
  <div class="kinJump">${link('port:site:'+v.place,'到这里走走','map')}</div>
  <div class="kinJump">${q.map(v=>link(trace(v),'第 '+v.day+' 天 · '+title(v.a)+'和'+title(v.b),'movie')).join('')||'<p>这本手记里暂时没有相关的邀约。</p>'}</div></section></div>
  <div class="letterFoot">${link('port:corners','全部老地方','left')}${next()}</div>`,'kinDialog')
}
export async function cornerAction(arg,v,{act,go,view,respond}){
 switch(arg){
   case 'corners':return programme()
   case 'corner':return sheet(findCorner(w(),v))
   case 'oldSpot':return subject(v)
   case 'byWay':{
     const slots=cornerPages(w()).filter(here)
     if(!slots.length)return programme()
     return view?.command('keepsake',slots[(slots.findIndex(q=>q.k===v)+1)%slots.length].k)
   }
   case 'nextCorner':
     if(!lab())return
     return openDialog('演练到下一件成品',`<div class="stack">
       <p>先留存档，等到有一对街坊第三次见面，把手里的东西做完。最多演练十四天，其他居民也会继续生活。</p>
       <p>${w().circle.on?'':'演练同时会开启结伴生活。'}日常镇不受影响。演练镇可以从存档回到此时。</p>
       <div class="kinJump">${btn('port:corners','先看看','left')}${btn('port:tryCorner','留档并等成品','bookmark','btn primary')}</div>
     </div>`,'compactDialog')
   case 'tryCorner':{
     if(!lab())return
     const res=await act({op:'nextCorner'},{keep:true})
     if(!res)return
     close()
     const q=findCorner(w(),res.result.id)
     if(!q){programme();return toast('这段日子暂时没完成新作品，来看看街坊的进度。')}
     if(s.page!=='port')await go('port')
     return respond(turn(q))
   }
 }
}
