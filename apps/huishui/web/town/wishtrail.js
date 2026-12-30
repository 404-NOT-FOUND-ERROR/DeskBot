import {s,w,D,$,I,e,btn,title,link,look} from './ui.js'
import {strand} from '../port/lifeline.js'
import {sketchOf,dressed} from '../port/dresses.js'
const recipe=k=>D().recipes[k]?.name||D().items[k]?.name
export function currentDraft(k){
  const z=w().identity
  return z.wishes.find(a=>a.look===k&&a.status==='worn'&&a.id===s.oldCostume)||sketchOf(z,k)
}
export function onBody(k,q){
  const z=w().identity
  return z.wear===k&&(!q||q.status==='worn'&&q.id===dressed(z,k)?.id)
}
export function historyCards(){
  const z=w().identity,seen=new Set()
  return z.changes.slice().reverse().map(t=>{
    const q=z.wishes.find(a=>a.id===t.wish)
    if(!q?.role||seen.has(q.id))return ''
    seen.add(q.id)
    const label=onBody(q.look,q)?'身上穿的':'第 '+q.role.worn.day+' 天'
    return `<button class="edition" data-a="outfit:${q.look}:${q.id}"><i style="--pigment:${look(q.look).color}"></i>
      <span><b>${e(q.role.name)}</b><small>${label} · ${e(q.style.color)}</small></span>${I('right',15)}</button>`
  }).join('')
}
export function footnotes(q){
  const r=q?.role
  if(!r)return ''
  const list=strand(q,title,recipe)
  return `<section class="lifeThread"><h3>${r.worn?'换上以后，又发生了什么':'从哪儿冒出来的愿望'}</h3>
    <p>第 ${r.n} 次新造型 · ${e(r.before)} → ${e(r.name)}。${r.worn?'上次的事都记得。':'要等你答应，才会真的穿上。'}</p>
    ${list.map(t=>`<details class="habitTrace" ${['heard','done','fulfilled'].includes(t.k)?'open':''}>
      <summary><time>第 ${t.day} 天</time><b>${e(t.head)}</b></summary><p>${e(t.note)}</p>
      <div class="actions">${[...t.ids].sort((a,b)=>a-b).map((id,i)=>link('event:'+id,t.ids.length>1?'记录 '+(i+1):'看那天的手记','right')).join('')}</div>
    </details>`).join('')}
    ${r.worn&&!r.done&&!r.fulfilled?'<p>还没记下换装后想试的那次成品。缺料、约定和别的新鲜事都可能改变它的计划。</p>':''}
  </section>`
}
export function nextWish(){
  const z=w().identity,s=z.round
  const possibilities=w().opportunities.filter(a=>a.current&&!a.muted).sort((a,b)=>b.current.inclination-a.current.inclination)
  const top=possibilities[0],n=top?.current
  const active=z.wishes.find(a=>a.id===w().pending)
  const work=s?.works?.at(-1)
  const what=s?.n&&n?.count?'换上新造型后，最近常练'+D().vocations[top.f].skill+'。有 '+n.days+' 天动手，做完 '+n.count+' 件，和 '+n.friends+' 位街坊一起做过事。':
      s?.n?'等一件隔了好几天，还想再做的东西。':work?'最近做成了'+recipe(work.key)+'。想再看看，哪件事会一直惦记。':'先从一门喜欢的手艺开始。'
  return `<div class="newInterest"><span>${I('wish',19)}<b>${active?.role?({open:'有一页等你回应',later:'先夹在书里',agreed:'已经约好了'}[active.status]||'最近的愿望'):'这几天在想什么'}</b></span>
    <p>${e(active?.role?active.voice+' '+active.story:what)}</p>
    ${safeslot()==='lab'&&w().edition!==4?btn('startLife','留档，接着生活','bookmark','btn lineButton'):''}
    ${link('lately','这几天的近况','bookmark')}
    <a href="/paths.html?slot=${safeslot()}">同一个小满，四种生活 ${I('right',15)}</a></div>`
}
const safeslot=()=>s.slot==='live'?'live':'lab'
let stage,revision=0
export async function studio(){
  const v=++revision,target=$('.dreamTurn')
  if(!target){stage?.dispose();stage=null;return}
  const q=currentDraft(s.currentWish)
  if(!q?.role)return
  try{
    const {theatre}=await import('../port/wishstage.js')
    if(v!==revision||!target.isConnected)return
    if(!stage){
      const canvas=document.createElement('canvas')
      canvas.setAttribute('aria-label','左右拖动，转动立体合影')
      canvas.tabIndex=0
      target.append(canvas)
      const show=theatre(canvas)
      stage={...show,canvas}
    }else target.append(stage.canvas)
    stage.show(q,false)
    stage.pause(s.muting)
    target.classList.add('ready')
    const button=$('.wishGuest')
    if(button){
      let pair=false
      button.onclick=()=>{
        pair=!pair
        button.textContent=pair?'只看自己':'和'+title(q.role.who)+'合影'
        stage.show(q,pair)
      }
    }
  }catch(error){
    stage?.dispose()
    stage=null
    target.querySelector('canvas')?.remove()
    console.warn('改为显示手绘稿',error)
  }
}
export function removeStudio(){
  revision++
  stage?.dispose()
  stage=null
}
