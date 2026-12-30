import {rewind} from './rewind.js'
import {w,s,lab,I,link,e,title,btn,means,avatars,openDialog,close,toast} from '../town/ui.js'
import {plants,plantStages,deeds,activePlants,allPlants} from './paperplants.js'
import {episodes,fieldsByName} from './almanac.js'

export const bloomModes=new Set(['buds','petal','seekBud','nextBud','flipBud','botany'])
const both=m=>[m.a,m.b]
const authors=m=>e(title(m.a))+'和'+e(title(m.b))
const pic=k=>`<img src="/art/bloom/${k}.webp" alt="${plants[k].name}的花样">`
const skip=()=>lab()?btn('port:nextBud','演练到下次花开','next','btn primary'):''
const specimen=m=>'port:petal:'+m.id
const isHere=m=>!m.end&&m.bud&&w().gardens?.plots[m.k]?.id===m.id
const goFlower=m=>isHere(m)?btn('port:plant:'+m.k,m.flower?'去花旁边':'去看嫩芽','focus','btn primary'):''
const named=m=>m.flower?plants[m.k].name:m.status==='dry'?'没有开花的书签':m.bud?'发芽的纸种':'乘风的纸种'
const foot=()=>`<div class="letterFoot">${link('port:buds','回花册','left')}${link('port:outings','郊游手记','path')}${rewind()}${skip()}</div>`
const timeLeft=m=>{
  const d=m.until-w().tick
  if(d<=0)return '正在收起花瓣'
  const more=d>=48?Math.floor(d/48)+' 天':d>=2?Math.floor(d/2)+' 小时':'半小时'
  return m.flower?'还会开约 '+more:'还可以等 '+more
}
export function specimenLink(m,label){
  return m?link(specimen(m),label||named(m),'leaf'):''
}
function book(){
  const g=w().gardens,open=activePlants(w()).sort((a,b)=>(b.flower||0)-(a.flower||0)||b.id-a.id)
  const old=g?.book.slice().reverse()||[],counts=g?.counts||{}
  const line=g?.folded?'一起折过 '+g.folded+' 枚纸种，开过 '+(g.bloomed||0)+' 次花。'+(g.visits?'有 '+g.visits+' 次被后来的旅人读到落款。':''):''
  const lead=`<div class="kinIntro budIntro"><div><h3>手记的下一页，长在路边</h3>
   <p>有人带回风景，有人读完帮忙上色。他俩以后再一起做成一件事，纸种才可能开花。${line}</p></div>
   <div class="kinJump">${link('port:outings','看郊游手记','path')}${skip()}</div></div>`
  const live=open.length?`<div class="plantShow">${open.map(m=>`<article>
    <div class="plantPhoto"><img src="/art/${m.flower?'bloom':'field'}/${m.k}.webp" alt=""><small>${episodes[m.k].where} · ${plantStages[m.status]}</small></div>
    <section><small>第 ${m.opened||m.day} 天　·　${timeLeft(m)}</small><h3>${named(m)}</h3>
     <div class="plantSign">${avatars(both(m))} <b>${authors(m)}</b></div>
     <p>${m.seen?e(means(m.guests))+'后来读到了花下的落款。':m.flower?plants[m.k].clue:m.joint?'两人已经有了新的交集，等一阵好天气。':'等他们下次相遇，看看两人会做些什么。'}</p>
     <div class="kinJump">${specimenLink(m,'谁折的纸种')} ${goFlower(m)}</div></section>
    </article>`).join('')}</div>`:`<p class="waitingBud">${!w().circle?.on?'演练镇开启结伴生活以后，街坊会相约出门。':'这会儿没有开花的纸种。'} 有些手记只留给自己，有些才会传给朋友。</p>`
  const entries=`<div class="plantLibrary">
    <h3>沿路十二种花 <small> · 开过 ${Object.keys(counts).length} 种</small></h3>
    <p>这是花样图鉴。选一朵翻看线索，实际颜色还会随画它的人变化。</p>
    <div class="plantTiles">${Object.entries(plants).map(([k,{name}])=>`<button data-a="port:botany:${k}">${pic(k)}<b>${name}</b>
      <small>${episodes[k].where} · ${counts[k]?'开过 '+counts[k]+' 次':'未开过'}</small></button>`).join('')}</div></div>`
  const album=old.length?`<div class="plantClips"><h3>压在书页里的 <small> · 最近 ${old.length} 枚</small></h3>
   ${old.map(m=>`<button data-a="${specimen(m)}"><small>第 ${m.last} 天</small><b>${named(m)}</b><span>${authors(m)}</span>${I('right',16)}</button>`).join('')}</div>`:''
  openDialog('纸上开花',lead+live+entries+album,'kinDialog')
}
function botany(k){
  if(!plants[k])return book()
  const p=plants[k],v=episodes[k],all=allPlants(w()).filter(m=>m.k===k).sort((a,b)=>b.id-a.id)
  openDialog(p.name,`<div class="budCard">
   <div class="plantPhoto">${pic(k)}<small>花样图鉴 · ${fieldsByName[v.area]} / ${v.where}</small></div>
   <section><h3>从「${v.title}」里长出来</h3><p>${p.clue}</p>
    <p>一趟郊游，带回${v.token}。之后要看谁读到了那一页。</p>
    <div class="kinJump">${link('port:look:'+v.point,'看看这里','map')}${link('port:trial:'+k,'试演这场奇遇','movie')}</div>
    <p>试演只给你看风景，不会替居民写手记。</p>
    <div class="kinJump">${all.map(m=>specimenLink(m,'第 '+m.day+' 天 · '+means(both(m))+' · '+plantStages[m.status])).join('')||'暂时没有相关的纸种。'}</div>
   </section></div>${foot()}`,'kinDialog')
}
function leaf(id){
  const m=allPlants(w()).find(q=>q.id===+id)
  if(!m)return book()
  const v=episodes[m.k],a=e(title(m.a)),b=e(title(m.b))
  const route=[
    [m.original,'看见','在'+v.where+'遇见「'+v.title+'」'],
    [m.return,'带回',a+'把'+v.token+'收进手记'],
    [m.shared,'读到',b+'听'+a+'讲了路上的事'],
    [m.id,'折纸','第 '+m.day+' 天，'+a+'勾轮廓，'+b+'添颜色'],
    [m.bud,'落地','纸种飞回'+v.where+'，折缝里钻出嫩芽'],
    [m.joint?.id,'再会',m.joint?'第 '+m.joint.day+' 天，'+(m.joint.title?e(m.joint.title):'两人'+deeds[m.joint.type]):''],
    [m.flower,'开花','第 '+m.opened+' 天，'+plants[m.k].name+'开了'],
    [m.seen,'发现',m.seen?e(means(m.guests))+'读到了落款':''],
    [m.end,'留存',m.flower?'一片纸花瓣留在了花册里':'八天过去，纸种留作了书签']
  ].filter(([id])=>id).sort(([a],[b])=>a-b)
  const now=m.end?'第 '+m.last+' 天 · '+plantStages[m.status]:timeLeft(m)
  openDialog(named(m),`<div class="budCard"><aside>
   <div class="plantPhoto"><img src="/art/${m.flower?'bloom':'field'}/${m.k}.webp" alt=""><small>${v.where} · ${plantStages[m.status]}</small></div>
   <div class="plantSign">${avatars(both(m),40)} <b>${authors(m)}</b></div>
   <p>${now}。${m.flower?plants[m.k].clue:m.end?'就算没开花，也留下了这张画。':m.joint?'两人已经一起做成过一件事，接下来等天时。':'还要等两人一起做成一件事。'}</p>
   <div class="kinJump">${link('port:clan:'+m.a+'.'+m.b,'他俩的来往','network')}${goFlower(m)}</div>
   <div class="kinJump budQuestions"><span>问问</span>${both(m).map((i,n)=>link('askEvent:'+m.id+':'+i,title(i)+(n?'怎么上色的':'画了什么'),'chat')).join('')}${m.seen?link('askEvent:'+m.seen+':'+m.guests[0],title(m.guests[0])+'看见了什么','chat'):''}</div>
  </aside><section><h3>顺着纸上的折痕</h3><div class="foldTrail">${route.map(([id,label,text])=>`<button data-a="event:${id}"><span>${label}</span><b>${text}</b>${I('right',15)}</button>`).join('')}</div>
  </section></div>${foot()}`,'kinDialog')
}
export async function bloomAction(arg,v,{view,act,go}){
  switch(arg){
    case 'buds':return book()
    case 'botany':return botany(v)
    case 'petal':return leaf(v)
    case 'flipBud':{
      const here=activePlants(w()).filter(isHere)
      if(here.length)return view?.command('plant',here[(here.findIndex(q=>q.k===v)+1)%here.length].k)
      return book()
    }
    case 'nextBud':
      if(!lab())return
      return openDialog('演练到下次花开',`<div class="stack">
       <p>先留存档，再让街坊按日程生活，直到下一朵花开放。最多演练十天，镇上的其他事也会继续发生。</p>
       <p>${w().circle.on?'':'这份演练也会开启结伴生活。'}可以从存档回到这里。日常镇的时间不受影响。</p>
       <div class="kinJump">${btn('port:buds','回花册','left')}${btn('port:seekBud','留档并等花开','bookmark','btn primary')}</div>
      </div>`,'compactDialog')
    case 'seekBud':{
      if(!lab())return
      const result=await act({op:'nextBloom'},{keep:true})
      if(!result)return
      close()
      const m=w().gardens?.plots?.[result.result.k]
      if(!m){book();return toast('这十天没有新开花的纸种，看看谁在出游。')}
      if(s.page!=='port')await go('port')
      view?.command('plant',m.k)
      toast('第 '+m.opened+' 天 · '+episodes[m.k].where+'的'+plants[m.k].name+'开了')
    }
  }
}
