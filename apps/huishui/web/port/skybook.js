import {w,s,D,e,title,link,place,openDialog,lab,I} from '../town/ui.js'
import {threads,population,townsfolk} from './threads.js'
import {ateliers} from './shopbook.js'
import {workers,role,shiftOpen} from './guild.js'
import {outNames} from './districts.js'
import {topic} from './perspectives.js'
import {partners} from './conversations.js'
import {rewind} from './rewind.js'

const nightName=i=>role(i)?.name||title(i)
const who=i=>e(nightName(i))
const titleOf=i=>role(i)?.job||D().cast[i].job
const portrait=i=>{
 const wear=w().identity.wear
 return '<img draggable="false" alt="" src="/art/people/'+(!i&&['leaf','cosmo','lamb','frog'].includes(wear)?wear:i)+'.webp">'
}
const jump=(i,txt)=>link((role(i)?'port:clerk:':'port:circle:')+i,txt||(role(i)?'工作与来信':'在意的人'),'right')
const pathName=(a,b)=>'port:neighbours:'+a+'.'+b
const timeOf=()=>((w().at+60000*w().tz)/3600000)%24
const active=i=>role(i)?shiftOpen(role(i),timeOf()):w().people[i]?.action!=='sleep'
const where=k=>outNames[k]||place(k)
let source=0,target=null,run=null,turn=0
const classes={neighbour:'往来',drawing:'画灯',makers:'合做',hello:'碰面'}
const hues={neighbour:'#ffcb7e',drawing:'#80e6cd',makers:'#80e6cd',hello:'#c4baef'}
const group=Object.values(ateliers).flatMap(q=>q.staff)
const locations=new Map()
for(const [i,list]of [population.slice(0,12),group].entries())for(const [n,id]of list.entries()){
 const theta=2*Math.PI*(n+(i?.5:0))/list.length
 locations.set(id,{x:300+Math.sin(theta)*(i?260:148),y:300-Math.cos(theta)*(i?260:148),depth:i})
}
// Leave space for the centre medallion. The node names are real buttons,
// the vector layer just draws the proof path between them.
function line(start,finish,color,style,seq=0,others=[]){
 const a=locations.get(start),b=locations.get(finish)
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
 const x=(b.x+a.x)/2,y=(b.y+a.y)/2
 const dot=(300-x)*dy-(300-y)*dx
 let h=(dot<0?-1:1)*(Math.abs(dot/d)<91&&d>193?Math.min(236,d*.553):d*.097)
 if(style.includes('picked')){
    // Keep highlighted arcs clear of badges and of each other. A line
    // through a third portrait could imply an introduction that never took place.
    let min=Infinity,best=[]
    for(let k=-12;k<=12;k++){
       const bend=k*29
       if(Math.abs(bend)>d*1.25)continue
       let cost=Math.abs(bend)*.021
       const pts=[]
       for(let j=1;j<=22&&cost<min;j++){
         const u=j/23,w=2*(1-u)*u*bend/d
         const px=a.x+u*dx-w*dy,py=a.y+u*dy+w*dx
         pts.push([px,py])
         const delta=(px-300)**2+(py-300)**2
         if(delta<83**2)cost+=20
         if(delta>287**2||Math.max(Math.abs(px-300),Math.abs(py-300))>288)cost+=31
         for(const [i,p]of locations){
           if(i===start||i===finish)continue
           const d2=(p.x-px)**2+(p.y-py)**2
           if(d2<32**2)cost+=.13*(32-Math.sqrt(d2))
         }
         for(const [x,y]of others){
           const d2=(x-px)**2+(y-py)**2
           if(d2<14**2)cost+=.13*(14-Math.sqrt(d2))
         }
       }
       if(cost<min){min=cost;h=bend;best=pts}
    }
    others.push(...best)
 }
 const path='M'+a.x+','+a.y+' Q'+(x-dy/d*h)+','+(y+dx/d*h)+' '+b.x+','+b.y
 return `<path class="${style}" d="${path}" style="stroke:${color};--start:${seq*.116}s" />`
}
function observe(g,fa,fb,route){
 const actors=new Set(route?.path||[fa])
 const reach=g.friends.get(fa),routes=route?.links||[]
 const stars=Array.from({length:111},(_,i)=>`<circle cx="${(i*139+315)%597}" cy="${(i*i*31+53)%592}" r="${i%8===0?1.55:.73}" opacity="${.13+i%5*.097}"/>`).join('')
 const lines=reach.filter(q=>!routes.includes(q.link)).map(q=>line(fa,q.id,hues[q.link.type],q.link.type==='hello'?'passing':'faint'))
 const used=[]
 const lit=routes.map((d,i)=>line(route.path[i],route.path[i+1],hues[d.type],d.type==='hello'?'picked passing':'picked',i,used))
 const dots=population.map(i=>{
   const {x,y,depth}=locations.get(i),d=g.direct(fa,i)
   const step=route?.path.indexOf(i)??-1
   const label=nightName(i)+' · '+titleOf(i)+(i===fa?' · 起点':i===fb?' · 选中':d?' · '+classes[d.type]:'')
   return `<button type="button" data-a="port:findWho:${i}" class="starPerson ${depth?'far':'near'} ${actors.has(i)?'bright':''} ${i===fa?'anchor':i===fb?'finish':''} ${d?'contact':''}" title="${e(label)}" aria-label="${e(label)}" aria-pressed="${i===fb}" style="left:${x/6}%;top:${y/6}%;--stroke:${hues[d?.type]||'#9dadbe'}"><i>${portrait(i)}</i><b>${who(i)}</b>${step>=0?`<small>${step===0?'起':step===route.path.length-1?'终':step}</small>`:''}</button>`
 }).join('')
 return `<section class="nightWheel"><div class="wheelSky">
  <svg aria-hidden="true" viewBox="0 0 600 600"><g fill="#e8fbef">${stars}</g>
   <g fill="none" stroke-width="1" stroke="#80c6cd" stroke-opacity=".192"><circle r="258" cx="300" cy="300"/><circle r="148" cx="300" cy="300" stroke-dasharray="4 4"/><circle r="97" cx="300" cy="300" stroke-dasharray="1 9" stroke-width="5"/><circle r="87" cx="300" cy="300"/></g>
   <g fill="none" stroke-linecap="round">${lines.join('')}${lit.join('')}</g>
  </svg>
  ${dots}<button type="button" class="starCentre" data-a="port:findWho:${fa}" title="查看${who(fa)}的所有来往">
    ${portrait(fa)}<strong>${who(fa)}</strong><small>与 ${reach.length} 人有来往</small>
  </button></div>
  <div class="wheelGuide"><span>街坊来往</span><span>一起做灯</span><span>当班碰面</span></div>
 </section>`
}
const choose=(i,clue)=>`<button class="findStar" data-a="port:findWho:${i}">${portrait(i)}<span>${who(i)}${clue?'<small>'+e(clue)+'</small>':''}</span></button>`
function selectors(id,ends){
 const options=(list)=>list.map(i=>`<option value="${i}" ${id===i?'selected':''}>${who(i)}　·　${e(titleOf(i))}</option>`).join('')
 return `<select data-sky="${ends?'to':'from'}" aria-label="${ends?'想找谁':'从谁出发'}">${ends?'<option value="">想找谁</option>':''}<optgroup label="常住居民">${options(population.slice(0,12))}</optgroup><optgroup label="轮班伙伴">${options(workers.map(p=>p.id))}</optgroup></select>`
}
function someone(i){
 const j=role(i)
 const whereNow=j?(active(i)?'当班 · '+where(j.from)+'到'+where(j.to):'休息中 · '+j.start+' 点上班'):where(w().people[i].place)+' · '+w().people[i].doing
 return `<div class="skyID"><div>${portrait(i)}</div><section><h3>${who(i)} <small>${e(titleOf(i))}</small></h3>
    <p>${e(whereNow)}</p><div>${link('port:follow:'+i,active(i)?'跟拍':'看住处','focus')}${jump(i)}${i!==source?link('port:starHome:'+i,'以此人为起点','network'):''}</div></section></div>`
}
const shorthand=t=>t.type==='neighbour'?t.rank||'街坊':t.type==='drawing'?'帮忙画灯':t.type==='makers'?'同班制灯':'当班碰面'
function proof(t,a,b,i){
 let what=shorthand(t),more='',action=''
 const p=partners(w()).get(a)
 if(t.type==='neighbour'){
   what=t.day?'第 '+t.day+' 天 · '+topic(t.what):'留下过 '+t.count+' 次记录'
   more=(t.rank||'街坊')+' · '+t.count+' 次来往'
   action=link('port:clan:'+a+'.'+b,'两人各自记得什么','heart')+link('port:later:'+a+'.'+b,'后来呢？','bookmark')+
      (t.event?link('event:'+t.event,'翻记录','shelf'):'')+
      (p?.who===b?link('port:follow:'+a,'看此刻相遇','focus'):'')
 }else if(t.type==='hello'){
   what='这一班在'+where(t.k)+'打过招呼'
   more='这班碰面 '+t.count+' 次 · 只记在街景里'
   action=link('port:follow:'+a,'跟着'+nightName(a),'focus')
 }else{
   const joined=t.type==='drawing'?'画稿和制灯':'同班挂灯'
   what=(t.day?'第 '+t.day+' 天 · ':'')+ateliers[t.k].name
   more=joined+' · 合作 '+t.count+' 次'+(t.greet?' · 这班也碰过面':'')
   action=(t.mail?link('port:window:'+t.k+'.'+t.post,'看那一封信','mail'):'')+
       (t.event?link('event:'+t.event,'亮灯记录','shelf'):link('port:clerk:'+t.b,'合作记录','shelf'))
 }
 return `<article class="streetProof">
   <div><i style="--stroke:${hues[t.type]}">${i+1}</i><button data-a="port:findWho:${a}">${who(a)}</button>${I('right',14)}<button data-a="${i===0&&a===source&&b===target?'port:starHome:'+b:pathName(a,b)}">${who(b)}</button>
     <small>${e(more)}</small></div>
   <p>${e(what)}</p><section>${action}</section></article>`
}
function links(g,a,b,route){
 if(b==null){
   const ties=g.friends.get(a)
   const mates=g.peers(a).filter(i=>!g.direct(i,a))
   return `<h4>${ties.length?'有记录的往来':'还没留下往来记录'}</h4>
    <div class="streetFriends">${ties.map(t=>choose(t.id,shorthand(t.link)+' · '+t.link.count)).join('')}</div>
    ${mates.length?'<h4>同一家店 · 还没一起做事</h4><div class="streetFriends">'+mates.map(i=>choose(i,titleOf(i))).join('')+'</div>':''}
    <p class="streetTip">点一个头像，查看他们的关系。两人从没碰过面，也可以沿一件件真事找中间的人。</p>`
 }
 if(!route){
   const share=g.peers(a).includes(b)
   return `<div class="nightNothing"><h4>${share?'同一家店，还没一起做过灯':'还找不到相连的记录'}</h4>
    <p>${share?'同店不代表碰过面。轮到同班挂灯或打过招呼，才会有一条线。':'一次来信、一幅画稿或同班挂灯，都可能把两边的人连起来。'}</p>
    <div>${link('port:socialTab:windows','橱窗来信','mail')}${lab()?link('port:lightNext','演练到下次亮灯','next'):''}</div>
    ${g.friends.get(b).length?'<h4>'+who(b)+'认识的人</h4><div class="streetFriends">'+g.friends.get(b).slice(0,4).map(q=>choose(q.id,shorthand(q.link))).join('')+'</div>':''}</div>`
 }
 const mid=route.path.slice(1,-1)
 const shared=g.via(a,b).filter(i=>!mid.includes(i))
 return `<h4>${mid.length?'中间隔着 '+mid.length+' 个人':'两人有直接来往'}</h4>
    ${mid.length?'<p class="streetTip">从'+who(a)+'出发，顺着记录可以找到'+who(b)+'。这两人还没有直接来往的记录。</p>':''}
    ${route.links.map((t,i)=>proof(t,route.path[i],route.path[i+1],i)).join('')}
    ${shared.length?'<h4>还和谁都有往来</h4><div class="streetFriends">'+shared.slice(0,4).map(i=>choose(i,titleOf(i))).join('')+'</div>':''}`
}
function present(view,list){
 const g=list||threads(w(),view?.street()?.stage)
 const route=target!=null?g.routes(source).get(target):null
 const markup=`<div class="skySpread">${observe(g,source,target,route)}<section class="nightProof">
   <div class="skySearch">${selectors(source,false)}<button data-a="port:reverseStars" aria-label="交换两人" title="交换起点和终点" ${target==null?'disabled':''}>${I('redo',18)}</button>${selectors(target,true)}</div>
   <div class="skySub"><button data-a="port:starHome:${source}">${I('focus',14)}从${who(source)}出发</button>${link('port:anyRoute','随便看一段','stars')}</div>
       <button class="nightBridge" data-a="port:nightDesk">${I('moon',15)} 屋顶夜邮 <span>${w().nights?.count?'第 '+w().nights.count+' 趟 · 查落款':'看往来怎样点亮夜空'}</span>${I('right',13)}</button>
    ${someone(target??source)}
   ${links(g,source,target,route)}
   <footer>${link('port:circle','街坊关系簿','network')}${link('port:clerk','轮班名册','people')}${link('port:socialTab:windows','橱窗来信','mail')}${rewind()}</footer>
   </section></div>
   <p class="skyLegend">内圈是 12 位常住居民，外圈是 24 位轮班伙伴。实线跟着存档走，虚线只显示这一班的相遇。选中一人看往来，再选一人找交集。</p>`
 openDialog('全镇关系图',markup,'kinDialog skyBook')
 const d=document.querySelector('#dialog')
 d.querySelectorAll('[data-sky]').forEach(el=>{
    el.addEventListener('change',()=>{
       if(el.dataset.sky==='from')source=+el.value
       else target=el.value===''?null:+el.value
       if(target===source)target=null
       present(view)
       d.querySelector('[data-sky="'+el.dataset.sky+'"]')?.focus({preventScroll:true})
    })
 })
}
export const skyModes=new Set(['neighbours','findWho','starHome','reverseStars','anyRoute'])
export function skyAction(arg,v,view){
 if(run!==s.data.run){source=0;target=null;run=s.data.run;turn=0}
 const g=threads(w(),view?.street()?.stage)
 if(arg==='neighbours'&&v!=null&&v!==''){
   const [a,b]=String(v).split('.').map(Number)
   if(townsfolk.has(a))source=a
   target=townsfolk.has(b)&&b!==source?b:null
 }else if(arg==='findWho')target=townsfolk.has(+v)&&+v!==source?+v:null
 else if(arg==='starHome'&&townsfolk.has(+v)){source=+v;target=null}
 else if(arg==='reverseStars'&&target!=null)[target,source]=[source,target]
 else if(arg==='anyRoute'){
    const featured=[]
    for(const start of population){
      for(const [end,t] of g.routes(start)){
        if(end<=start||t.links.length>4)continue
        const includes=t.links.some(l=>l.type==='drawing')
        const quality=(includes?18:0)+(t.links.length>1?8:0)+(t.links.length===2?2:0)+t.quality*.044
        featured.push({start,end,quality})
      }
    }
    featured.sort((a,b)=>b.quality-a.quality)
    if(featured.length){const r=featured[turn++%featured.length];source=r.start;target=r.end}
 }
 present(view,g)
}
