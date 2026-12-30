// A draft is an ordinary data object. Previewing one does not mount the
// collision map, move residents, save preferences or consume life-engine RNG.
import {s,w,$,e,I,openDialog,toast,link,title} from '../town/ui.js'
import {mapCode,firstMap,landscapePlan} from './basin.js'
import {bankSurvey} from './map.js'
import {catalog,planGardens} from './parcels.js'
import {ink} from './cartography.js'
import {objects} from './omens.js'
import {onTheBill} from './ridealong.js'
export {onTheBill}
import {gardenId} from './parkland.js'

const presets=[firstMap,'海盐汽水','星屑落在钟楼','原海图']
const favourite='town.garden.favourite.v1'
export function preferredLand(){
  const seed=new URLSearchParams(location.search).get('land')
  try{return mapCode(seed||localStorage.getItem(favourite))}catch{return mapCode(seed)}
}
const keyAt=key=>key.replace(/^(?:grove|gust)-/,'')
const heading=['蓝莓','坠星','海盐','云朵','彩虹','木棉','风车','鲸尾','洋梨','栗子','薄荷','苜蓿','麦浪','夏夜','落霞','莓果']
const endings=['和猫','公社','浮桥','来信','巡演','灯会','列车','花园','街角','游记','雨巷','糖铺','星图','唱片']
function randomSeed(){
  const n=crypto.getRandomValues(new Uint16Array(3))
  return heading[n[0]%heading.length]+endings[n[1]%endings.length]+' '+String(n[2]%10000).padStart(4,'0')
}
let sheet=null
function gameUrl(seed,key){
  const u=new URL(location.href)
  u.searchParams.set('land',seed)
  u.searchParams.set('slot',s.slot)
  u.searchParams.delete('tour')
  if(key)u.searchParams.set('spot',gardenId(key))
  else u.searchParams.set('spot','atlas')
  u.hash='port'
  return u
}
const action=(id,label,icon,style='')=>`<button type="button" data-a="port:${id}" class="seedBtn ${style}">${I(icon,17)}${e(label)}</button>`
function updateCard(){
  const {active,plan,key}=sheet
  const rows=plan.regions
  const chosen=rows.find(r=>r.key===key)||rows[0]
  const target=$('#gardenCard')
  if(!target)return
  for(const b of $('.seedSpots').querySelectorAll('[data-garden]'))b.setAttribute('aria-pressed',b.dataset.garden===chosen?.key?'true':'false')
  for(const b of $('.seedIndex').querySelectorAll('[data-garden]'))b.setAttribute('aria-pressed',b.dataset.garden===chosen?.key?'true':'false')
  if(!chosen){
    target.innerHTML=`<h3>原海图</h3><p>只保留原有的五片街区与四片原野。旧桥、码头和居民建房的岸线都还在。</p>${action(active?'atlas':'plantMap',active?'俯瞰原海图':'换回原海图','map','main')}`
    return
  }
  const v=chosen.summary, id=gardenId(chosen.key)
  const pass=active&&sheet.view.grounds().winds?.[chosen.key]
  const item=catalog[chosen.feature]
  const phase=active?sheet.view.grounds().growth?.(id):null
  target.innerHTML=`<div class="seedCaption"><h3>${chosen.name}</h3><small>${item.name}</small></div>
    <p>${chosen.story}</p>
    <div class="useBand" aria-hidden="true"><i style="width:${v.green}%"></i><i style="width:${v.street}%"></i><i style="width:${v.park}%"></i></div>
    <div class="useInfo"><span>自然 ${v.green}%</span><span>街屋与路 ${v.street}%</span><span>游乐 ${v.park}%</span></div>
    <p class="seedFacts">${v.homes} 栋街屋　·　${v.trees} 棵树　·　${v.stops} 处街边设施</p>
    ${phase?'<p class="seedGrowth">'+I('leaf',15)+e(phase.text)+'</p>':''}
    ${phase?.news?'<button type="button" class="seedShow" data-a="port:relic:'+phase.news.from+'">'+I('mail',15)+e(title(phase.news.who))+'的「'+e(objects[phase.news.k].work)+'」在展 '+I('right',14)+'</button>':''}
    ${pass?'<div class="gustRow">'+action('look:'+pass.key,'追随'+pass.name,'wind')+action('route:'+pass.key,'走到风口','walk')+'</div>':''}
    <div class="seedGo">
    ${active&&onTheBill[chosen.feature]?action('ride:'+id,'坐'+onTheBill[chosen.feature],'stars','main'):''}
    ${active?action('look:'+id,'去看一眼','focus','main')+action('route:'+id,'沿路走去','walk'):action('plantMap','换用这张地图','check','main')}
    ${action('miniature:'+chosen.key,'街区沙盘','island')}${action('shelf:'+chosen.key,'看模型','glass')}
    </div>`
}
function select(key) {
  if(!sheet)return
  sheet.key=keyAt(key)
  const tour=$('.gardenBook [data-a^="port:parkTour:"]')
  if(tour)tour.dataset.a='port:parkTour:'+sheet.key
  updateCard()
}
function renderBook(view,plan,key,previous=null){
  const live = view.grounds().plan,active=plan.seed===live.seed
  const rows=plan.regions
  const index=rows.some(r=>r.key===key)?key:rows[0]?.key||''
  const img=previous?.plan===plan?previous.img:ink(plan)
  sheet={view,active,plan,key:index,img}
  const extra=rows.reduce((n,r)=>n+r.summary.homes,0)
  const n=rows.length
  const show=rows.map((r,i)=>`<button type="button" style="left:${(420+3.764*r.x)/8.4}%;top:${(370+3.764*r.z)/7.4}%" data-garden="${r.key}" data-a="port:grove:${r.key}" aria-label="${r.name}" title="${r.name}">${i+1}</button>`).join('')
  let remembered=false
  try{remembered=localStorage.getItem(favourite)===plan.seed}catch{}
  const indexHtml=rows.map((r,i)=>`<button type="button" data-garden="${r.key}" data-a="port:grove:${r.key}"><i>${i+1}</i>${r.name}</button>`).join('')
  openDialog('游园图',`<div class="seedTools">
    <div class="seedBar"><label for="gardenSeed">地图种子</label><input id="gardenSeed" value="${e(plan.seed)}" maxlength="32" autocomplete="off" spellcheck="false">${action('draft','预览','map','main')}${action('mysteryMap','随机','stars')}</div>
    <div class="seedChoices">${presets.map((name,i)=>'<button data-a="port:pictureMap:'+i+'" aria-pressed="'+(name===plan.seed)+'">'+name+'</button>').join('')}</div></div>
    <div class="seedGrid"><div class="seedLeft">
    <div class="seedSpots"><canvas id="gardenMap" width="840" height="740" aria-label="根据当前种子绘制的街道、海岸与游园位置"></canvas>${show}
    <span class="seedStamp">${active?'正在使用':'预览'}　·　${e(plan.seed)}</span></div>
    <div class="seedLegend"><b>${n?'新增 '+n+' 处游园 · '+extra+' 栋街屋':'最初的岛屿与桥梁'}</b><span>${active?'当前镇日 '+w().day:'尚未换图'}</span></div></div>
    <div class="seedRight"><div class="seedIndex">${indexHtml}</div><div id="gardenCard" aria-live="polite"></div></div></div>
    <div class="seedFooter"><span>${active?'比例按新增地面的规划用途估算。换种子保留镇史、关系和居民自建房。':'换图会重新载入三维场景。居民、镇史和已建房屋都保留。'}</span>
    <div>${!active?link('port:gardens','回到当前图','back'):n?link('port:parkTour:'+index,'巡游一圈','path'):''}${link('port:keepMap',remembered?'取消默认':'设为默认','bookmark')}${link('port:copyMap','复制链接','share')}</div></div>`,'gardenBook')
  $('#gardenMap').getContext('2d').drawImage(img,0,0)
  const input=$('#gardenSeed')
  input.addEventListener('keydown',e=>{
    if(!e.isComposing&&e.key==='Enter'){e.preventDefault();$('#gardenSeed').parentNode.querySelector('button').click()}
  })
  input.addEventListener('input',()=>{
    $('#gardenSeed').parentNode.querySelector('.main').classList.toggle('marked',input.value!==plan.seed)
  })
  updateCard()
}
async function preview(view,value) {
  const current=sheet,seed=mapCode(value)
  const book=$('.gardenBook')
  if(!book||book.getAttribute('aria-busy')==='true')return
  const card=$('#gardenCard')
  book.setAttribute('aria-busy','true')
  card.insertAdjacentHTML('beforeend','<span class="seedWait">正在勘测河岸…</span>')
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  try{
    if(sheet!==current||!book.open||book!==$('.gardenBook'))return
    const live=view.grounds().plan
    const plan=seed===live.seed?live:landscapePlan(seed,bankSurvey)
    if(plan!==live)planGardens(plan)
    renderBook(view,plan,sheet?.key)
  }finally{book.removeAttribute('aria-busy');$('.seedWait')?.remove()}
}
export const gardenModes=new Set('gardens grove draft mysteryMap pictureMap plantMap copyMap keepMap shelf miniature returnMap'.split(' '))
export async function gardenAction(k,v,view){
  if(k==='gardens'){
    const key=keyAt(view.state()?.focus?.toString()||'')
    return renderBook(view,view.grounds().plan,key)
  }
  if(k==='miniature'){
    const origin=v&&sheet?.view===view&&$('#dialog.gardenBook[open]')?sheet:null
    const plan=origin?.plan||view.grounds().plan
    const params=new URLSearchParams(location.search)
    const key=v||params.get('district')||'belfry'
    const selected=plan.regions.find(r=>r.key===key)||plan.regions[0]
    if(!selected)return renderBook(view,plan,'',origin)
    const asked=!v&&params.get('mode')
    const mode=['grow','complete','progress'].includes(asked)?asked:'complete'
    const {table}=await import('./modeltable.js')
    if(origin&&!$('#dialog.gardenBook[open]'))return
    return table(plan,selected,(plan,key)=>renderBook(view,plan,key,origin),mode)
  }
  if(k==='shelf'){
    const origin=v&&sheet?.view===view&&$('#dialog.gardenBook[open]')?sheet:null
    const plan=origin?.plan||view.grounds().plan
    const flight=v&&v.startsWith('gust-')&&view.grounds().winds?.[keyAt(v)]?.recipe
    const ask=!v&&new URLSearchParams(location.search).get('asset')
    const region=flight?{feature:flight.kind,hub:flight,biome:flight.biome}:ask&&Object.hasOwn(catalog,ask)?{feature:ask,hub:{variation:0}}:plan.regions.find(r=>r.key===v)||plan.regions[0]
    const {studio}=await import('./gardenstudio.js')
    return studio(region,()=>origin?renderBook(view,origin.plan,origin.key,origin):gardenAction('gardens',null,view))
  }
  if(!sheet)return
  const {plan,key}=sheet
  if(k==='grove')return select(v)
  if(k==='draft')return preview(view,$('#gardenSeed').value)
  if(k==='mysteryMap')return preview(view,randomSeed())
  if(k==='pictureMap')return preview(view,presets[+v])
  if(k==='keepMap'){
    try{
      if(localStorage.getItem(favourite)===plan.seed){
        localStorage.removeItem(favourite)
        toast('已取消默认图。')
      }else{
        localStorage.setItem(favourite,plan.seed)
        toast('这个浏览器下次会用这张图。带种子的链接优先。')
      }
      renderBook(view,plan,key,sheet)
    }catch{toast('浏览器暂时不能记住设置。可以复制含种子的链接。')}
    return
  }
  if(k==='copyMap'){
    const url=gameUrl(plan.seed,key).href
    try{await navigator.clipboard.writeText(url);toast('已复制本机地图链接。只含种子与位置，不含存档。')}
    catch{
      const p=$('.seedFooter>span')
      p.innerHTML='<input readonly aria-label="本机地图链接" value="'+e(url)+'">'
      $('input',p).select()
    }
    return
  }
  if(k==='plantMap'){
    view.hide()
    location.assign(gameUrl(plan.seed,key))
  }
}
