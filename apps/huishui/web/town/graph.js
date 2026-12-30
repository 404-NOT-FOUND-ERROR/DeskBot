import {s,w,D,lab,$,$$,I,e,hm,md,sprite,title,look,stamp,place,empty,where,pending,who,btn,ico,pill,kind,tag,tab,field,link,sign,related,avatars,shortTime,inTicks,doer,item,cue,query,pageTitle,option,residents} from './ui.js'

const band=t=>t.value<0?'cold':t.value>=30?'close':t.value>=13?'known':'new'
const shade={cold:'#d96547',close:'#318361',known:'#90ad73',new:'#c5cbbc'}
export const others=(a)=>w().people.filter(x=>x.id!==a).map(x=>({p:x,t:related(a,x.id)}))
const line=(a,b)=>a<b?[a,b]:[b,a]
export function selectPair(){
  const a=s.focus
  if(s.pair===null||a===s.pair)s.pair=others(a).sort((x,y)=>y.t.value-x.t.value)[0].p.id
}
function network(){
  const a=s.focus,b=s.pair
  const layout={[a]:[50,49]}
  const ids=D().cast.map(p=>p.id).filter(k=>k!==a)
  ids.forEach((i,k)=>{
    const theta=k*Math.PI*2/ids.length-Math.PI/2
    layout[i]=[50+39*Math.cos(theta),49+37*Math.sin(theta)]
  })
  const edges=w().ties.filter(t=>{
    const center=t.a===a||t.b===a
    const pair=center&&(t.a===b||t.b===b)
    return pair||s.graph==='all'||s.graph==='focus'&&center||s.graph==='cold'&&t.value<0
  }).sort((l,t)=>Number(t.a!==a&&t.b!==a)-Number(l.a!==a&&l.b!==a))
  const lines=edges.map(t=>{
    const [x1,y1]=layout[t.a],[x2,y2]=layout[t.b]
    const center=t.a===a||t.b===a,active=center&&(t.a===b||t.b===b)
    const dashed=t.value<0||t.value===0
    return `<line x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%" stroke="${shade[band(t)]}" stroke-opacity="${active?1:s.graph==='cold'?.8:center?.62:.22}" stroke-linecap="round" ${dashed?'stroke-dasharray="6 7"':''}
      stroke-width="${active?4.5:1.3+Math.min(2.4,Math.abs(t.value)*.035)}" data-a="pairLine:${t.a}:${t.b}" />`
  }).join('')
  const faces=Object.entries(layout).map(([k,[x,y]])=>{
    const i=+k,t=i===a?null:related(a,i),c=t&&band(t)
    return `<button class="node ${i===a?'center':i===b?'chosen':''}" data-a="${i===a?'person':'pair'}:${i}" style="left:${x}%;top:${y}%;--ring:${t?shade[c]:'var(--brand)'}"
       aria-label="${e(title(i)+(t?' 关系 '+sign(t.value):'，当前中心'))}">
      <span>${sprite(i,'100%')}</span><b>${e(title(i))} ${t?`<em class="${t.value<0?'negative':''}">${sign(t.value)}</em>`:''}</b></button>`
  }).join('')
  return `<div class="network"><svg width="100%" height="100%" aria-hidden="true">${lines}</svg>${faces}</div>`
}
export function pairPanel(){
  const [a,b]=[s.focus,s.pair],t=related(a,b)
  const stat=t.value<0?'negative':''
  const last=t.count?'最近一次'+e(kind(t.kind)):'还没单独相处过'
  const names=title(a)+'和'+title(b)
  return `<section class="pairPanel paper">
    <div class="pairIntro">
      <div class="pairFaces"><button data-a="person:${a}" aria-label="查看${e(title(a))}">${sprite(a,83)}</button>
      <span class="score ${stat}">${I(t.value<0?'energy':'heart',23)}<strong>${sign(t.value)}</strong></span>
      <button data-a="person:${b}" aria-label="查看${e(title(b))}">${sprite(b,83)}</button></div>
      <h2>${e(names)}</h2><p>${e(t.rank)} · 相处过 ${t.count} 次</p>
      <div class="scaleBond ${stat}"><span>−100</span><div><i style="left:${50+Math.min(t.value,0)*.5}%;width:${Math.abs(t.value)/2}%"></i></div><span>+100</span></div>
    </div>
    <div class="pairActions">${btn('center:'+b,'以'+title(b)+'为中心','swap','btn')}${btn('person:'+b,'去找它','pin','btn lineButton')}</div>
    <div class="linehead"><b>共同经历</b>${link('together:'+a+':'+b,'一起回看')}</div>
    <div class="pairHistory" aria-live="polite">${empty('翻开来往记录…','shelf')}</div>
  </section>`
}
export function renderGraph(){
  selectPair()
  const n=others(s.focus).filter(x=>x.t.value>=30).length
  return `<section>${pageTitle('关系图谱','12 位居民 · 66 对关系',`<div class="actions"><label for="centerWho">以谁为中心</label><select id="centerWho" data-change="center">${residents(s.focus)}</select></div>`)}
    <div class="atlasLayout socialGrid"><div class="graphMap paper">
      <div class="graphHead"><div class="switchTabs">${[['focus','身边的人'],['all','全镇往来'],['cold','有分歧']].map(([k,v])=>tab('filter:'+k,v,s.graph===k)).join('')}</div>
        ${link('bondInfo','关系怎么变','info')}</div>
      ${network()}
      <div class="graphFooter"><span><i></i>亲近</span><span><i></i>熟悉</span><span><i></i>初识</span><span><i></i>有隔阂</span></div>
    </div>${pairPanel()}</div>
    <section class="moments"><div class="linehead"><h2>${I('network')}最近的相处</h2>${link('allSocial','看看全镇')}</div>
    <div class="wireLog"></div></section></section>`
}
export async function fillGraph(){
  const a=s.focus,b=s.pair,token=++s.graphRev|| (s.graphRev=1)
  const [history,other]=await Promise.all([query('history',{person:a,other:b,limit:10}),query('history',{limit:70,min:3})])
  if(token!==s.graphRev||s.page!=='graph')return
  $('.pairHistory').innerHTML=history.events.filter(t=>t.bond||t.actors.length===2).slice(0,5).map(x=>item(x)).join('')||empty('还没有两个人的回忆。','people')
  const different=other.events.filter(t=>t.bond&&t.bond.d!==0)
  $('.wireLog').innerHTML=different.slice(0,4).map(r=>`<button class="paper" data-a="pairLine:${r.bond.a}:${r.bond.b}">${avatars([r.bond.a,r.bond.b],38)}<span><small>${e(shortTime(r.at))} · ${e(kind(r.type))}</small><strong>${e(title(r.bond.a))} × ${e(title(r.bond.b))}</strong></span><span class="change ${r.bond.d<0?'neg':''}">${sign(r.bond.d)}</span></button>`).join('')||empty('住久了，就有故事了。','network')
}
