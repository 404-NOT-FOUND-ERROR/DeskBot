import {s,$,$$,D,w} from './ui.js'
// Navigation follows the paths painted on the river map, including the little stone bridge.
const points={
  home:[24,81],oven:[20,55],garden:[24,28],tower:[51,23],post:[81,29],square:[50,54],mill:[78,55],dock:[73,81],
  lane:[31,59],turn:[36,33],steps:[55,31],cross:[65,33],lm:[38,53],rm:[60,54],bend:[68,57],
  wood:[37,74],lbank:[44,69],bridge:[50,66],rbank:[57,69],house:[64,77],cliff:[83,57],slope:[69,45]
}
const roads='home-wood wood-lbank lbank-bridge bridge-rbank rbank-house house-dock house-bend wood-lane lane-oven lane-lm lm-square square-rm rm-bend bend-mill bend-slope garden-turn turn-oven turn-lm turn-tower tower-steps steps-cross cross-post cross-slope steps-rm'.split(' ').map(r=>r.split('-'))
const dist=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*.7)
const path=(a,b)=>{
  if(!a||a===b)return []
  const done=new Set(),cost={[a]:0},parent={}
  while(!done.has(b)){
    const k=Object.keys(cost).filter(p=>!done.has(p)).sort((x,y)=>cost[x]-cost[y])[0]
    if(!k)return []
    done.add(k)
    for(const edge of roads.filter(r=>r.includes(k))){
      const to=edge[0]===k?edge[1]:edge[0],score=cost[k]+dist(points[k],points[to])
      if(!(to in cost)||score<cost[to]){cost[to]=score;parent[to]=k}
    }
  }
  const out=[]
  for(let cur=b;parent[cur]&&parent[cur]!==a;cur=parent[cur])out.unshift(points[parent[cur]])
  return out
}
export const readCrowd=()=>$$('#app .walker').map(el=>({id:Number(el.dataset.pid),place:el.dataset.place,x:parseFloat(el.style.left),y:parseFloat(el.style.top)}))
export function travel(old,maxms=850){
  if(!old?.length||matchMedia('(prefers-reduced-motion: reduce)').matches||s.muting)return
  for(const el of $$('#app .walker')){
    const a=old.find(r=>r.id===+el.dataset.pid);if(!a)continue
    const dest=el.dataset.place
    const pts=[[a.x,a.y],...path(a.place,dest),[parseFloat(el.style.left),parseFloat(el.style.top)]]
    let d=0
    const keyframes=pts.map(([x,y],i)=>{
      if(i)d+=dist(pts[i-1],pts[i])
      return {left:x+'%',top:y+'%',offset:d}
    })
    if(d<1)continue
    keyframes.forEach(k=>k.offset/=d)
    const duration=Math.min(maxms,170+d*15)
    el.animate(keyframes,{duration,easing:'cubic-bezier(.31,.15,.31,.96)'})
    el.querySelector('.floater').animate([{transform:'rotate(-6deg)'},{transform:'translateY(-6%) rotate(6deg)'},{transform:'rotate(-6deg)'}],{duration:220,iterations:Math.floor(duration/220)})
  }
}
export function zoom(level,anchor=null){
  const m=$('.atlas.live'),chart=$('.atlas.live .chart')
  if(!m||!chart)return
  const z=Math.min(2.5,Math.max(1,level)),xMax=(z-1)/2*m.clientWidth,yMax=(z-1)/2*m.clientHeight
  if(anchor){
    s.tx=(s.tx||0)*z/s.zoom+anchor.x*(1-z/s.zoom)
    s.ty=(s.ty||0)*z/s.zoom+anchor.y*(1-z/s.zoom)
  }
  s.zoom=z;s.tx=Math.min(xMax,Math.max(-xMax,s.tx||0));s.ty=Math.min(yMax,Math.max(-yMax,s.ty||0))
  chart.style.transform='translate('+s.tx+'px,'+s.ty+'px) scale('+z+')'
  chart.dataset.zoom=z
}
export function bindDrag(){
  let drag=null,block=false
  document.addEventListener('pointerdown',ev=>{
    if(s.zoom===1||!ev.target.closest('.atlas.live .chart'))return
    drag={x:ev.clientX,y:ev.clientY,tx:s.tx,ty:s.ty,el:ev.target.closest('.chart'),pointer:ev.pointerId}
  })
  document.addEventListener('pointermove',ev=>{
    if(!drag||ev.pointerId!==drag.pointer)return
    const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y
    if(!block&&Math.hypot(dx,dy)<5)return
    block=true;drag.el.setPointerCapture(ev.pointerId)
    drag.el.classList.add('dragging');s.tx=drag.tx+dx;s.ty=drag.ty+dy
    zoom(s.zoom)
  })
  for(const kind of ['pointerup','pointercancel'])document.addEventListener(kind,()=>{
    drag?.el.classList.remove('dragging');drag=null
    setTimeout(()=>block=false,30)
  })
  document.addEventListener('click',ev=>{if(block){ev.stopImmediatePropagation();ev.preventDefault()}},true)
  document.addEventListener('wheel',ev=>{
    const m=ev.target.closest('.atlas.live')
    if(!m||!s.expand&&!ev.altKey)return
    ev.preventDefault()
    const b=m.getBoundingClientRect()
    zoom(s.zoom+(ev.deltaY>0?-.25:.25),{x:ev.clientX-b.x-b.width/2,y:ev.clientY-b.y-b.height/2})
  },{passive:false})
  window.addEventListener('resize',()=>zoom(s.zoom))
}
