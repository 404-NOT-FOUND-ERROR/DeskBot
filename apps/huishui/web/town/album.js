import {s,w,D,lab,e,I,sprite,title,stamp,link,openDialog,query,btn,empty,tab,tag,place} from './ui.js'
import {treasureIcon} from './room.js'
const categories={all:'全部',shared:'和你',craft:'手艺',friends:'街坊',wear:'造型',home:'小屋',saved:'书签'}
function picture(r) {
  const t=r.event,k=r.group,other=t.actors.find(i=>i)
  const recipe=treasureIcon(t.item)
  const letter=treasureIcon(w().inputs.find(n=>n.id===r.signal)?.value)
  if(k==='wear')return sprite(0,'90%','',r.look)
  if(k==='shared')return letter||I(t.type==='sign'?'pen':t.type==='inspire'?'music':'mail',34)
  if(recipe)return recipe
  if(k==='friends'&&other)return sprite(other,'90%')
  if(t.type==='home')return I('home',37)
  return sprite(0,'90%','',r.look)
}
function entry(r) {
  const t=r.event
  return `<button class="albumEntry ${r.group}" data-a="memory:${t.id}">
    <span class="albumPic">${picture(r)}</span>
    <span><small>${r.favorite?I('bookmark',14):''}第 ${t.day} 天 · ${e(stamp(t.at))}</small>
    <b>${e(t.title)}</b><span>${e(t.type==='style'||t.type==='chapter'||t.type==='wish'?t.story:r.kind+'　·　'+place(t.place))}</span></span>
    ${I('right',16)}
  </button>`
}
export function savedButton(id){
  const is=w().album?.favorites.some(r=>r.id===id)
  return btn('pinEvent:'+id,is?'摘下书签':'放枚书签','bookmark','btn '+(is?'lineButton':''))
}
export async function album(lens='all',jump=0){
  if(!Object.hasOwn(categories,lens))lens='all'
  s.albumTab=lens
  const rows=await query('album')
  const list=rows.filter(t=>lens==='all'||(lens==='saved'?t.favorite:t.group===lens))
  s.albumRows=rows
  const filters=Object.entries(categories).map(([k,t])=>tab('album:'+k,t,lens===k)).join('')
  const wear=w().identity.collection.length-1
  openDialog('我们的回忆册',`<div class="stack">
    <div class="memoryBand">
      <div>${sprite(0,76,'','moon')}${wear?sprite(0,78,'',w().identity.wear==='moon'?w().identity.collection.at(-1):w().identity.wear):''}</div>
      <span><h2>和${e(w().name)}相遇的第 ${w().day} 天</h2>
      <p>${wear?'从抱着月亮那天起，已经一起试过 '+wear+' 身新造型。':'从月牙巷的第一扇空窗台开始。'}</p></span>
    </div>
    <div class="linehead monthAccess">${link('month','翻生活月历','bookmark')}${lab()&&w().edition!=='month'?link('monthCover','体验三十天样本','play'):''}</div>
    <div class="albumTabs">${filters}</div>
    <div class="albumList">${list.map(entry).join('')||empty(lens==='saved'?'在任意一段经历里放枚书签，这里替你留着。':lens==='shared'?'寄张字条过去，等它有了回音再来翻翻。':'这一页还在等第一件小事。',lens==='saved'?'bookmark':'shelf')}</div>
    <div class="linehead"><small>收录初次经历和最近的片段。你能另外留下 48 枚书签。</small>${link('post:paper','寄一张字条','pen')}</div>
    </div>`,'roomy albumDialog')
  if(jump)document.querySelector('[data-a="memory:'+jump+'"]')?.scrollIntoView({block:'center'})
}
export function memory(id){
  const r=s.albumRows?.find(row=>row.id===id)
  if(!r)return album(s.albumTab)
  const t=r.event
  const display=lookLabel(r)
  openDialog(r.kind,`<div class="stack">
    <div class="memoryNote ${r.group}">
      <div class="albumPic">${picture(r)}</div>
      <div>${tag('第 '+t.day+' 天 · '+stamp(t.at))}<h2>${e(t.title)}</h2><small>${e(place(t.place))}${display?'　·　'+e(display):''}</small></div>
    </div>
    <div class="memoryText"><p>${e(t.story)}</p><p>${e(t.why)}</p><p>${e(t.impact)}</p></div>
    <div class="actions">
      ${btn('playAt:'+id,'回到这一刻','movie','btn primary')}
      ${r.tracked?btn('echo:'+r.signal,'这封信后来呢','mail','btn lineButton'):btn('event:'+id,'看前因后续','path','btn lineButton')}
      ${savedButton(id)}
    </div>
    ${link('album:'+s.albumTab+':'+id,'翻回回忆册','back')}
   </div>`,'storyDialog memoryModal')
}
function lookLabel(r){
  const l=D().looks[r.look]
  if(!l)return ''
  if(r.group==='wear')return l.name
  return r.event.actors.includes(0)?'那时的'+l.name:''
}
