import {e,D,I,lab,w} from '../town/ui.js'
import {cases} from './outsets.js'
import {eventTime} from './windowstory.js'
import {stops,comparison,frameAt} from './twoletters.js'

const btn=(key,label,cl='',attributes='')=>'<button type="button" data-wb="'+key+'" class="'+cl+'" '+attributes+'>'+label+'</button>'
const place=()=>lab()?'演练镇':'日常镇'
const tags=['甲','乙']
export function writing(draft,busy,saved){
  const where=[['here',place()+'的下一个清晨'],...cases.map(t=>[t.key,t.seed+' · '+t.date])]
  return `<form id="wbDispatch" autocomplete="off">
    <div class="wbTitleLine"><h3>写两封平行来信</h3>${saved?btn('review','看上次结果','wbBare'):''}</div>
    <p class="wbMuted">让同一座镇分别过二十天。第二封留空，就看看没有这句话的日子。</p>
    <fieldset ${busy?'disabled':''}>
    <div class="wbStart"><label>从哪里开始<select name="start" aria-label="试演开局">${where.map(([k,n])=>'<option value="'+k+'" '+(k===draft.start?'selected':'')+'>'+e(n)+'</option>').join('')}</select></label>
      <label>来信方式<select name="channel" aria-label="消息来源">
        <option value="post" ${!draft.owner?'selected':''}>镇外消息</option>
        <option value="owner" ${draft.owner?'selected':''}>桌边谈话</option>
      </select></label>
    </div>
    ${tags.map((tag,i)=>`<label class="wbInput"><i>${tag}</i>
    <input name="line${i}" maxlength="120" ${!i?'required':''} aria-label="第${i?'二':'一'}封" value="${e(draft.words[i])}" placeholder="${i?'留空，不另捎消息':'今天听说了什么？'}">
    ${i?btn('clear','<span aria-hidden="true">×</span>','wbRemove','aria-label="留空第二封" title="留空第二封"'):''}
    </label><small class="wbClue"></small>`).join('')}
    <div class="wbCompose">
      ${btn('example',I('path',17)+'换一组例句','wbBare')}
      <button type="submit" class="wbGo">${busy?'正在过这二十天…':'让他们过二十天'+I('right',17)}</button>
    </div>
    </fieldset>
    <div class="wbWarn" role="alert" hidden></div>
    <p class="wbMuted wbFine" data-policy></p>
  </form>`
}
export function hints(form){
  const f=form.elements,own=f.channel.value==='owner'
  const here=f.start.value==='here'
  form.querySelector('[data-policy]').textContent=(here?
    '取'+place()+'的副本继续，沿用已有的记忆与关系。':'从十二位街坊刚认识的清晨开始。')+
    (own?'捎给'+(here?w().name:'小满')+'的话单独计算。':'镇外消息照常排队，每天最多十件。')+
    '只在本机试演，不联网，不改镇史。关闭后丢弃这两封信。'
}
export function fromForm(form,example){
  const f=form.elements
  return {owner:f.channel.value==='owner',start:f.start.value,words:[f.line0.value,f.line1.value],example}
}
export function trackTime(pair,beat){
  const {rows,at}=frameAt(pair,beat)
  return '第'+rows[0][4]+'天 '+eventTime(at,pair.paths[0].tz)
}
function timeBar(pair,beat){
  const length=pair.days*48-1
  const first=pair.first?.index??0,time=trackTime(pair,beat)
  return '<div class="wbDay wbBeat">'+btn('initial',pair.first?'初次分岔':'第一天','wbJump','aria-pressed="'+(beat===first)+'"')+
    btn('backbeat',I('left',17),'','aria-label="上一处变化" '+(beat===0?'disabled':''))+
    '<label><output for="wbHalf" hidden>'+time+'</output><span style="left:'+100*first/length+'%"></span>'+
    '<input type="range" aria-label="同一时刻，每格半小时" aria-valuetext="'+time+'" min="0" max="'+length+'" value="'+beat+'" id="wbHalf"></label>'+
    btn('nextbeat',I('right',17),'','aria-label="下一处变化" '+(beat===length?'disabled':''))+'</div>'
}
export function duetInfo(pair,stop,index,beat){
  const {photos,note}=comparison(pair,stop,index,D(),beat)
  const head=pair.paths.map((p,i)=>'<div><strong>'+tags[i]+'</strong><span title="'+e(p.text)+'">'+(p.text?e(p.text):'不另捎消息')+'</span></div>').join('')
  const nav='<div class="wbRoute" aria-label="比较两次试演">'+Object.entries(stops).map(([k,label])=>
    btn('stop.'+k,label,'','aria-pressed="'+(stop===k)+'"')).join('')+'</div>'
  const cards=photos.map(({page,text,open},i)=>{
    const path=pair.paths[i]
    return `<article>
      <div class="wbTime"><span>第 ${page.day} 天　${page.at}</span><span>${e(page.place)}</span></div>
      <h3>${e(page.head)}</h3><p>${e(text)}</p>
      ${!path.story?'<small>没有新的投递记录</small>':photos[i].waiting?'<small>这时还没送达</small>':
        btn('openletter.'+i,(photos[i].link?'信 · '+e(photos[i].link):'追这封信')+I('right',15),'wbBare','aria-label="翻开第'+(i?'二':'一')+'封的去向'+(photos[i].link?'，'+e(photos[i].link):'')+'"')}
    </article>`
  }).join('')
  const moment=stop==='split'?timeBar(pair,beat):stop!=='diary'?'<span class="wbSkyDate">'+I('clock',16)+pair.date+'　'+e(pair.paths[0].seed)+'</span>':
    '<div class="wbDay">'+btn('earlier',I('left',18),'','aria-label="前一天" '+(!index?'disabled':''))+
      '<span>第 '+(pair.initialDay+index)+' 天</span>'+
      '<input type="range" aria-label="翻到这一天" min="0" max="'+(pair.days-1)+'" value="'+index+'">'+
      btn('later',I('right',18),'','aria-label="后一天" '+(index===pair.days-1?'disabled':''))+'</div>'
  return {photos,note,head,nav,cards,moment,tail:'<div class="wbEnd">'+btn('write',I('pen',16)+'改一改','wbOutline')+
    '<span>'+e(note)+'</span></div>'}
}
