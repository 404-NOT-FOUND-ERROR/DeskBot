import {s,w,D,lab,$,$$,I,e,sprite,title,stamp,btn,ico,pill,tag,link,openDialog,query,option,residents} from './ui.js'
import {optionsFor} from './letters.js'

// Runs in the browser. Source text and files never enter a POST or a URL.
const lexicon=[
  [/卡扣|公差|尺寸|标注|毫米|零件图|图纸|mm\b/iu,'paper','尺寸草图'],
  [/清单|购物|采购|列表|代办|待办/iu,'paper','一张清单'],
  [/路线|行程|交通|旅行|攻略|线路/iu,'paper','一条路线'],
  [/色卡|配色|主题色|颜料|色彩/iu,'paper','一段色样'],
  [/桂花|米糕|糯米/iu,'recipe','糯米','cake'],[/泡芙|奶油/iu,'recipe','牛奶','puff'],
  [/月牙酥|黄油|曲奇/iu,'recipe','黄油','tart'],[/蜜桃派|苹果派|派皮/iu,'recipe','面粉','pie'],
  [/烘焙|蛋糕|蛋挞|面包|点心|饼干|食谱|pastry|cake|bread|面粉/iu,'recipe','鸡蛋'],
  [/爵士|萨克斯|jazz|saxophone/iu,'music','爵士'],[/民谣|folk/iu,'music','民谣'],[/摇滚|rock/iu,'music','摇滚'],
  [/钢琴|piano/iu,'music','钢琴'],[/歌单|唱片|音乐|music|\.mp3|\.wav|\.flac|\.m4a/iu,'music','轻快'],
  [/流星|天文|日食|星空|星座|星图|银河|卫星|彗星|meteor|星河/iu,'sky','流星雨'],
  [/雨|rain/iu,'weather','rain'],[/大风|风速|大浪|wind/iu,'weather','wind'],[/晴|sunny/iu,'weather','clear'],
  [/春节|节日|中秋|国庆|市集|元旦|庆典|开市|万圣|圣诞/iu,'festival','开市'],
  [/春分|立春|春天|立夏|芒种|谷雨|惊蛰/iu,'season','春播'],[/秋分|处暑|立秋|霜降|落叶/iu,'season','秋收'],
  [/冬至|大雪|冬天|立冬|腊八/iu,'season','冬藏'],[/夏至|大暑|小暑|夏天/iu,'season','避暑'],
  [/种植|园艺|花园|果树|栽培|花盆|叶子|薄荷|花卉|garden/iu,'letter','种点东西'],
  [/螺钉|打印|卡扣|公差|零件|激光|模型|修理|工坊|图纸|扳手|齿轮|电路|传感器|手作|工艺|装配|3d|cad/iu,'letter','修小玩意'],
  [/讲座|博物馆|旅行|来客|出差|朋友/iu,'visitor','行脚厨师']
]
export function interpretThing(value){
  const tags=[]
  for(const [rx,k,v,r] of lexicon){
    if(rx.test(value)&&!tags.some(t=>t.k===k&&t.v===v))tags.push({k,v,r})
    if(tags.length===5)break
  }
  return tags
}
const types=['letter','paper','rhythm','recipe','music','sky','visitor','season','festival','weather']
function showPreview(text='',arr=null){
  const target=$('#transformed')
  if(!target)return
  const tags=arr||interpretThing(text)
  const k=tags[0]?.k||'letter',v=tags[0]?.v
  s.localHints=tags
  const name=t=>t.r?D().recipes[t.r].name:D().skyNames[t.v]||t.v
  target.innerHTML=`<div class="stack"><div><h3>${tags.length?'可以捎过去的念头':'自己挑一个主题'}</h3>
    <div class="actions hintTags">${tags.map((t,i)=>btn('hint:'+i,name(t),D().topics[t.k].symbol,'btn lineButton')).join('')}</div>
    <p class="dim">${tags.length?'选一个喜欢的，可以再改。':'没找到熟悉的关键词。镇子不会收到原文或附件。'}</p>
    </div>
    <form id="transfer" class="stack"><div class="twinFields">
    <label class="formBlock">怎么送过去<select name="kind" data-change="transfer">${types.map(x=>option(x,D().topics[x].name,k)).join('')}</select></label>
    <label class="formBlock">送什么<select name="value" data-change="transferValue">${optionsFor(k,v)}</select></label></div>
    <label class="formRow" id="transferTo" ${k==='letter'?'':'hidden'}>交给谁<select name="to">${residents(0)}</select></label>
    <div class="panelHint" id="willSend"></div><button class="btn primary">${I('send')}确认，只送这份灵感</button>
    </form></div>`
  renderSelection(tags[0]?.r)
}
export function renderSelection(recipe){
  const f=$('#transfer');if(!f)return
  const k=f.elements.kind.value,v=f.elements.value.value
  $('#transferTo').hidden=k!=='letter'
  s.selectedRecipe=recipe||null
  const msg=[D().topics[k].name,D().skyNames[v]||v,k==='letter'?title(Number(f.elements.to.value)):'',recipe?D().items[recipe].name:''].filter(Boolean)
  $('#willSend').innerHTML='<small>小镇只会收到</small><b>'+e(msg.join(' · '))+'</b>'
}
export function hint(i){
  const t=s.localHints[i],f=$('#transfer')
  f.elements.kind.value=t.k;f.elements.value.innerHTML=optionsFor(t.k,t.v)
  renderSelection(t.r)
}
export function localDrop(){
  openDialog('投喂箱',`<div class="stack">
    <p>给另一边的世界一件小事。只在浏览器里找关键词，网页不会自动打开，文件和正文不会传给模型。</p>
    <div class="dropzone" id="dropzone">
      <div>${I('mail',32)}<span><b>拖入文字、网页标题、图片或音乐</b><small>图片与音频只看文件名，暂不分析内容。</small></span></div>
      <input type="file" id="feedingFile" accept=".md,.txt,.url,image/*,audio/*" hidden>
      <textarea maxlength="5000" id="localText" aria-label="给投喂箱的内容" rows="2" placeholder="也能粘贴一段文字，比如「老式桂花米糕做法」"></textarea>
      <div class="actions apart">${btn('file','选文件','shelf','link')}${!lab()?btn('notes','从同桌纪事里挑','bookmark','link'):''}${btn('readLocal','提取主题','star','btn primary')}</div>
    </div>
    <div id="transformed"></div>
    </div>`,'dropDialog')
}
export async function showNotes(){
  const result=await query('notes')
  if(!$('#transformed'))return
  // Only approved topics are derived; this local list is discarded with the dialog.
  $('#transformed').innerHTML=`<div class="noteOptions"><b>选一个片段</b>${result.map((t,i)=>`<button data-a="useNote:${i}"><small>${e(stamp(t.at))}</small><span>${e(t.text)}</span></button>`).join('')||'<p>同桌工具台还没有纪事。</p>'}</div>`
}
export function useNote(i){
  const value=$$('.noteOptions button')[i]?.querySelector('span')?.textContent||''
  $('#localText').value=value
  showPreview(value)
}
export function readLocal(){
  const val=$('#localText')?.value||''
  showPreview(val)
}
export async function localFile(f){
  if(!f||!$('#localText'))return
  let text=f.name
  if(/\.(md|txt|url)$/i.test(text))text=(await f.slice(0,18000).text()).slice(0,5000)
  if(!$('#localText'))return
  $('#localText').value=text;showPreview(text)
}
export function bindDrop(){
  document.addEventListener('dragover',evt=>{
    if(!s.data||$('#dialog').open&&!$('#dropzone'))return
    evt.preventDefault()
    if($('#dropzone'))$('#dropzone').classList.add('target')
  })
  document.addEventListener('dragleave',()=>$('#dropzone')?.classList.remove('target'))
  document.addEventListener('drop',async evt=>{
    evt.preventDefault()
    if(!s.data||$('#dialog').open&&!$('#dropzone'))return
    if(!$('#dropzone'))localDrop()
    $('#dropzone').classList.remove('target')
    const data=evt.dataTransfer
    if(data?.files?.length){try{await localFile(data.files[0])}catch{$('#transformed').textContent='文件没有读到，试试选一段文字。'};return}
    let txt=(data?.getData('text/plain')||data?.getData('text/uri-list')||'').slice(0,5000)
    if(/^https?:/i.test(txt))try{txt=decodeURIComponent(txt)}catch{}
    $('#localText').value=txt;showPreview(txt)
  })
}
