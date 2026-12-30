import {sides} from './recollections.js'
import {cabinet} from './folds.js'
import {notice,bindClip,clip,turnPage} from './ribbon.js'
import {keepsake,savePrint} from './imprint.js'
import {visit,newsOf,threads} from './pegs.js'
import {motif} from './wordfold.js'
import {copyExample,linkLetters,stops,stepFrame} from './twoletters.js'
import {writing,fromForm,hints,duetInfo,trackTime} from './writingdesk.js'
import {$,s,w,D,lab,I,e,query,openDialog,toast,sprite,title} from '../town/ui.js'
import {thisTown,windowStory,phase} from './windowstory.js'
import {objects,tagName} from './omens.js'
import {stamp} from './etchings.js'
import {ideaOf} from './handmarks.js'
import {parlour} from './parlour.js'

const names={river:'运河与老剧院',pond:'你在桌边说的话',bakery:'同一件衣服，两处针脚',salt:'兜了一圈的盐'}
const mark=n=>String(n).padStart(2,'0')
const icon=(i,n=17)=>I(i,n)
const press=(key,label,which='',cl='',attr='')=>'<button type="button" data-wb="'+key+'" class="'+cl+'" '+attr+'>'+(which?icon(which):'')+e(label)+'</button>'
const action=(key,label,which='')=>'<button type="button" data-a="'+key+'" class="wbBare">'+(which?icon(which):'')+e(label)+'</button>'
const radio=(id,text,on)=>press(id,text,'','wbTab','aria-pressed="'+!!on+'"')
const hero=()=>e(title(0))
const btnBack=()=>press('read','回到这页','left','wbBare wbBack')
const rec=()=>[...threads(w())].reverse()
const waitLabel=()=>w().edition===4&&w().tidings?'留档，等一次相遇':'留档，从今天开始等'
let library,almanac,active
async function volumes(){
  if(!library){
    const r=await fetch('/art/shorebook/firstprints.json')
    if(!r.ok)throw Error('没取到离线手记。')
    library=await r.json()
  }
  return library
}
const actors=(p,look='moon')=>p.map(i=>sprite(i,31,'',look)).join('')
const nameFrom=(view,i)=>i?D().cast[i].name:view.name
const relate=(m,index,book)=>'<div class="wbSeal" aria-hidden="true">'+stamp(m)+'</div>'+
  '<span><b>'+e(ideaOf(m).title)+'</b><small>'+e(book)+' · 第 '+m.day+' 天</small></span>'+icon('right')

function indexMarkup(book,trial){
  const story=book.story,logs=rec()
  const local=lab()?'演练镇':'日常镇'
  const intro=trial?'平行试演':'窗边的纸片'
  const h='<div class="wbLabel">'+(story?btnBack():'')+'</div><h3>'+intro+'</h3>'
  const annual=press('season','一份面包的来路 · 169 天','shelf','wbOutline')
  if(trial)return h+'<div class="wbCluster">'+press('write','自己写两封','pen','wbOutline')+'</div><p>同一个开局，只换掉最初的消息。每条路都让十二位居民自己过了二十天。</p>'+
    '<div class="wbRows">'+library.map((r,i)=>'<button data-wb="pair.'+i+'"><i>'+stamp(r.paths[0].note)+'</i><span><b>'+names[r.key]+'</b><small>'+e(r.paths[0].seed)+' · '+r.date+'</small></span>'+icon('right')+'</button>').join('')+'</div><p class="wbMuted">离线试演只供翻阅，不写进你的镇史。</p><div class="wbCluster">'+annual+action('port:windPage:start','改了邮路的风标','wind')+'</div>'
  const lights=cabinet(w())
  const overview='<div class="wbCluster">'+(lights.length?action('port:workroom:0.fold','一起折过的 '+lights.length+' 件纸饰','stars'):'')+
      action('port:vane:here',w().hands?.ridges?.length?'去看屋顶的新花样':'到屋顶看风','wind')+'</div>'
  return h+overview+(logs.length?'<p class="wbMuted">'+local+' · 新近的想法和放了许久的旧纸片</p>':
    '<p>等'+hero()+'和街坊聊起一件用过的来物，就会在这里记下一笔。亲手做过，隔天还想再做，窗边才会多一张小画。</p>')+
    (lab()?'<div class="wbCluster">'+press('askWait',waitLabel(),'next','wbOutline')+'</div>':'')+
    (logs.length?'<div class="wbRows">'+logs.map(m=>'<button data-wb="mine.'+m.id+'">'+relate(m,m.id,(w().identity.wishes.some(q=>q.folded?.id===m.id)?'衣橱旧页':phase(m))+' · '+title(m.who))+'</button>').join('')+'</div>':
      '<div class="wbCluster">'+press('samples','翻翻平行试演','shelf','wbGo')+action('port:inbox','看镇外来物','mail')+'</div>')+
    (logs.length?'<div class="wbCluster">'+action('port:tenancy:0','去家里看','home')+action('port:inbox','看镇外来物','mail')+'</div>':'')
}

function twoPaths(pair,selected){
  const [first]=pair.paths
  const d=D()
  return '<div class="wbLabel">'+btnBack()+press('write','自己写两封','pen','wbBare')+'</div><h3>如果那天，收到的是……</h3>'+
    '<p class="wbMuted">'+pair.date+' · '+e(first.seed)+'<br>起点、居民和行李相同。只换这一条'+(pair.owner?'桌边的话':'镇外消息')+'，再各自过二十天。</p>'+
    '<div class="wbFork">'+pair.paths.map((path,i)=>{
      const m=path.note,p=path.vow,learned=p?.via===m.id
      return '<button data-wb="swap.'+i+'" aria-pressed="'+(selected===i)+'"><span class="wbSeal">'+stamp(m)+'</span><span><b>'+e(path.text)+'</b><small>与'+e(nameFrom(path,m.who))+'聊起「'+e(ideaOf(m).title)+'」</small><small>'+
        (p?'第 '+p.day+' 天，想试'+e(d.looks[p.look].name):'还没提出愿望')+'</small><strong>'+
        (learned?'想把'+e(ideaOf(m).feature)+'藏在新衣上':m.habit?'留下习惯，衣服的灵感另有来处':'想法先搁下，新衣另有来处')+'</strong></span>'+icon('right')+'</button>'
    }).join('')+'</div><p class="wbMuted">这是两个可以重演的故事。这里没有更改日常镇或演练镇的生活。</p>'
}

function trace(book,page){
  const {view,story}=book
  const m=page.basis||story.note
  const tick=page.choice
  const fact=view.proof?.find(a=>a.id===page.id)
  const who=page.cast.map(i=>e(nameFrom(view,i))).join('、')
  const count=view.longStory?'小镇长卷 · 试演':story.trial?'平行试演':lab()?'演练镇':'日常镇'
  return '<div class="wbLabel">'+btnBack()+'</div><h3>当时发生了什么</h3><p class="wbMuted">'+count+'　/　镇史 '+page.id+'　/　第 '+page.day+' 天 '+page.at+'</p>'+
   (fact?'<div class="wbSlip"><b>'+e(fact.title)+'</b><p>'+e(fact.story)+'</p></div>':story.trial?'':'<div class="wbCluster">'+action('event:'+page.id,'翻到原来的记录','bookmark')+'</div>')+
   (tick?'<div class="wbRank"><div><small>'+(page.guest?'去掉回礼的影响':'去掉手记的影响')+'</small><b>'+e(tick.other)+'</b></div>'+icon('right')+'<div><small>当时选了</small><b>'+e(tick.pick)+'</b></div></div>'+
    '<p>在选活那一刻，保留相同的材料、订单、体力和其他选项，只拿掉'+(page.guest?'收到回礼':'窗边手记')+'给做法的加分。'+(tick.lead?'排在第一的会换成'+e(tick.other)+'。':'排在第一的还是这件活。')+'</p>'+
    '<p class="wbMuted">这是同一刻的两个排序，只能说明那一次选择。'+(story.trial?'':' '+action('event:'+tick.id,'看动笔那天','pen'))+'</p>':
    '<p>'+e(page.earlier?tagName({src:m.source}):story.src)+'留下的灵感成了'+e(objects[m.k].item)+'。'+(who?who+'在这页出现。':'这时候还没有人捡到它。')+'</p>')+
    (page.instead?'<p>按交到谁手上那一刻的情况，保留相同的顾客、库存和约定，单独去掉回礼的念头，这一份会'+e(page.instead)+'。当时订单和早市都没有留它。</p>':'')+
    (page.preview?'<p>'+e(view.vow.cause)+'</p>':'')+
   '<p class="wbMuted">木偶小景按记录重现人物和物件，动作与布景为示意。</p>'+(!story.trial?'<div class="wbCluster">'+action('port:inbox','天外来物','mail')+action('port:tenancy:0','去看窗边','home')+'</div>':'')
}
function bothHouses(story,page){
  if(story.trial||!w().estates?.houses)return ''
  const basket=w().hands?.parcels?.find(r=>r.b===story.note.id||r.a===story.note.id)
  if(page.parcel){
    const {a,b}=page.parcel
    return '<div class="wbWindows"><small>包纸上的两笔</small>'+[a,b].map(t=>press('mine.'+t.id,'第 '+t.day+' 天的纸','','wbBare')).join('')+'</div>'
  }
  if(basket&&page.stage==='returned')return '<div class="wbWindows"><small>还有一份回礼</small>'+press('present.'+basket.b,'翻到第 '+basket.day+' 天','stars','wbBare')+'</div>'
  const p=cabinet(w()).find(q=>q.a.id===story.note.id||q.b.id===story.note.id)
  if(p&&page.duo)return '<div class="wbCluster">'+
    press('mine.'+p.a.id,'第 '+p.a.day+' 天的纸','bookmark','wbOutline')+
    press('mine.'+p.b.id,'第 '+p.b.day+' 天的纸','bookmark','wbOutline')+'</div>'+
    '<div class="wbWindows"><small>挂在家里</small>'+[0,p.who].map(i=>
    action('port:workroom:'+i+'.fold.'+p.who,title(i)+'家','home')).join('')+'</div>'
  if(p&&['again','returned','branch'].includes(page.stage))
    return '<div class="wbWindows"><small>后来</small>'+press('keepsake.'+p.b.id,'两张纸折成了'+p.name,'stars','wbBare')+'</div>'
  if(!['answer','returned','again','branch','wish','noticed','worn','market'].includes(page.stage))return ''
  const m=story.note
  const links=[0,m.who].filter(i=>visit(w(),m,i))
  if(!links.length)return ''
  return '<div class="wbWindows"><small>现在的窗台</small>'+links.map(i=>
    action('port:workroom:'+i+'.pane',title(i)+'家','home')).join('')+'</div>'
}
function clipButton(book){
  if(book.trial)return ''
  const kept=clip(w(),book.run)
  const selected=kept?.id===book.story.note.id
  const label=selected?'已夹好':kept?'移到这里':'夹书签'
  return press('ribbon',label,'bookmark','wbClip','aria-pressed="'+selected+'" title="'+(selected?'取下书签':'有下文时，把纸条留在小满身旁')+'"')
}
function twoVoices(book,page,pair){
  const own=!book.trial&&!book.story.trial
  return '<section class="wbSpeaking" aria-label="同一刻，两个人各自的见闻">'+pair.map(r=>{
    const who=nameFrom(book.view,r.as)
    const ask=own?action('askToday:'+r.as+':'+r.event,'现在问'+who,'chat'):''
    return '<div class="wbAside" data-as="'+r.as+'"><span class="wbPortrait">'+sprite(r.as,40,'',r.as?'moon':page.look)+'</span>'+
      '<div><div class="wbAsideHead"><b>'+e(who)+'</b><span>'+e(r.phase)+'</span>'+ask+'</div><p>'+e(r.line)+'</p></div></div>'
  }).join('')+'<small>根据两人当时各自知道的事拟写。</small></section>'
}
function read(book,page){
  const {view,story}=book,m=story.note
  const line=page.cast.length?'<span class="wbFaces">'+actors(page.cast,page.look)+'</span>'+page.cast.map(i=>e(nameFrom(view,i))).join(' 和 '):
    icon('mail',19)+e(story.via)
  const voices=sides(view,page,D())
  const listen=voices&&book.hear
  const lead=listen?'<span class="wbThen">'+e(page.head)+'</span><span class="wbWas">'+line+'</span>':line
  const ear=voices?press('hear',listen?'看原页':'听两边',listen?'bookmark':'chat','wbEar','aria-pressed="'+!!listen+'"'):''
  const pick=!listen&&page.choice
  const trial=page.stage==='worn'?'<span class="wbBadge">模拟换装</span>':page.preview?'<span class="wbBadge">'+stamp(m)+'试穿预览</span>':''
  return '<div class="wbLabel">'+lead+trial+ear+clipButton(book)+'</div><h3>'+e(page.head)+'</h3>'+
    (listen?twoVoices(book,page,voices):'<p>'+e(page.text)+'</p>')+
    (!listen&&page.quote?'<blockquote>“'+e(page.quote)+'”<cite>— '+e(page.speaker||view.name)+'</cite></blockquote>':'')+
    (page.preview?'<div class="wbInsignia">'+stamp(m)+'<span><b>'+e(story.idea.feature)+'</b>新衣想法 · 试穿预览</span></div>':'')+
    (pick?'<button data-wb="trace" class="wbReason">'+icon('path',20)+'<span><small>'+(pick.lead?'这页手记改变了当时的选择':'这页手记也派上了用场')+'</small><b>'+
    (pick.lead?'从'+e(pick.other)+'到'+e(pick.pick):'原本也打算做'+e(pick.pick))+'</b></span>'+icon('right')+'</button>':'')+
    (page.stage==='arrival'?'<p class="wbMuted">'+(story.trial?'试演设定 · '+e(view.seed):e(story.src))+'　·　'+e(page.via||story.via)+'</p>':'')+
    (['invite','stock','market'].includes(page.stage)&&!story.trial&&m.invite.id===w().markets?.current?.id?'<div class="wbCluster">'+action('market','这周的摊位','flag')+'</div>':'')+
    ((page.preview||page.dressed)&&!story.trial&&view.vow.state!=='declined'?'<div class="wbCluster">'+
      action('port:fit:'+view.vow.look,'立体试装','stars')+action('design:'+view.vow.look,'造型意向单','shelf')+'</div>':'')+
    (listen?'':bothHouses(story,page))+
    (!listen&&!book.trial&&['returned','branch','again'].includes(page.stage)&&w().hands?.ridges?.some(r=>r.id===m.id)?
      '<div class="wbCluster">'+action('port:pastRoof:'+m.id,'后来挂到了屋顶','wind')+'</div>':'')+
    (book.pos+1===story.pages.length&&m.closed?'<p class="wbPost">这张纸先夹回书里了。有些念头，到这一步就已经很好。</p>':'')
}

function waitPage(){
  return '<div class="wbLabel">'+btnBack()+'</div><h3>看看日子往哪儿走</h3><p>会先给演练镇留一份可恢复的存档，然后让时间往前走，最多七天。来物照常投递，和谁碰面、会不会再试一次，都由居民自己决定。</p>'+
   '<div class="wbCluster">'+press('wait.meeting','等一个新念头','pen','wbGo')+press('wait.habit','等一张新画','star','wbOutline')+'</div>'+
   '<p class="wbMuted">日常镇的时间和记录不受影响。</p>'
}
const badge=trial=>trial?'平行试演 · 只读':lab()?'演练镇':'日常镇'

export async function windowBook(arg,{act,paperChanged=()=>{},wind}){
  if(s.busy)return
  if(active)active()
  const ctrl=new AbortController()
  let closed=false,book={pos:0,pair:0,side:0,trial:false,panel:'list',story:null,view:null,near:false,run:s.data.run},serial=0
  openDialog('窗边手记',`<div class="wbLayout"><div class="wbTheatre">
    <canvas class="wbCanvas" aria-label="可以左右拖动的三维木偶小景"></canvas><div class="wbSceneNote"></div>
    <button data-wb="print" class="wbPrint" hidden aria-label="将这一页存为纪念照" title="存到这台设备，保留当前角度，照片会完整取景">${icon('download',17)}<span aria-live="polite">纪念照</span></button>
    <div class="wbTools"><button data-wb="freeze"></button><button data-wb="closer"></button></div>
    </div><section class="wbRead"><div class="wbTop"></div>
    <div class="wbLeaf" aria-live="polite"></div>
    <div class="wbFoot"></div></section></div><div class="wbRail"></div>`,'windowBook')
  const dialog=$('#dialog'),root=$('.dlgBody',dialog)
  const heading=$('.dlgTop h2',dialog)
  heading.insertAdjacentHTML('afterbegin',icon('bookmark',22))
  heading.insertAdjacentHTML('afterend','<div class="wbTabs"></div>')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
  const reduced=s.muting||matchMedia('(prefers-reduced-motion: reduce)').matches
  let stage,draft,replay,forked,stampDay=0,beat=0,selected=0,previewKey='',stop='arrival',sending=false,fail='',userStory=false
  const sentences=()=>draft.words.map(t=>motif(t,draft.owner?'voice':'preview'))
  function explain(index,force=false){
    selected=index
    const form=$r('form'),[a,b]=sentences()
    const status=$r('.wbSceneNote'),k=(index?b:a)?.k
    const header='<strong>只读试演</strong>'
    const lines=[a,b].map((f,i)=>f?'可以折成「'+objects[f.k].item+'」':i&&!draft.words[i].trim()?'这一边不捎消息':'还没找到能对应的来物')
    status.innerHTML=header+'<span>'+('甲乙'[index])+' · '+e(lines[index])+'</span>'
    for(const [i,node]of [...form.querySelectorAll('.wbClue')].entries()){
      node.textContent=lines[i]
      node.classList.toggle('matched',!!(i?b:a))
    }
    if(force||previewKey!==k){
      const mark=k?{k,field:objects[k].field,unread:true}:{field:'sky'}
      scene({stage:k?'fold':'empty',cast:[0],look:draft.start==='here'?w().identity.wear:'moon',head:lines[index],item:k},mark)
      previewKey=k
    }
  }
  function writePage(){
    if(!draft)draft=copyExample(book.pair,book.trial?undefined:'here')
    book.trial=true;book.panel='write'
    paint(true)
  }
  function twin(focus=''){
    book.trial=true;book.panel='duet'
    paint(true,focus)
  }
  async function dispatch(form){
    if(sending||s.busy||closed||book.run!==s.data.run)return
    draft=fromForm(form,draft.example)
    const [a,b]=sentences()
    const missing=!a?0:!b&&draft.words[1].trim()?1:-1
    if(missing>=0||b&&a.k===b.k&&(draft.owner||a.p===b.p)){
      fail=missing>=0?'第'+(missing?'二':'一')+'句还没找到合适的来物。写一件具体小事，或换用一组例句。':
        '两边都是「'+objects[a.k].item+'」，送法也相同。可以换句话，或把第二封留空。'
      const line=form.elements[missing===0?'line0':'line1']
      const warning=$r('.wbWarn')
      warning.textContent=fail;warning.hidden=false
      line.focus({preventScroll:true})
      warning.scrollIntoView({block:'nearest'})
      return
    }
    sending=true;fail=''
    const key=++serial
    paint()
    try{
      const result=await query('tryLetters',{start:draft.start,owner:draft.owner,words:draft.words,revision:s.data.revision})
      if(closed||key!==serial)return
      replay=linkLetters(result,draft.words,D())
      stampDay=0;beat=replay.first?.index??0;stop='arrival'
      twin('stop.arrival')
    }catch(err){
      fail=err.message
    }finally{
      sending=false
      if(!closed&&book.panel==='write'){
        paint()
        const warning=$r('.wbWarn')
        if(fail)warning.scrollIntoView({block:'nearest'})
      }
    }
  }
  try {stage=parlour($('.wbCanvas',root),reduced)}catch(error){console.warn('窗边小景未开启',error)}
  const $r=sel=>$(sel,root)
  let printTimer
  const printText=text=>{$r('.wbPrint span').textContent=text}
  const dispose=()=>{
    if(closed)return
    closed=true
    clearTimeout(printTimer)
    ctrl.abort();observer.disconnect();railWatch.disconnect();stage?.dispose()
    if(active===dispose)active=null
  }
  const railHere=$r('.wbRail')
  const centreStop=()=>{
    const b=railHere.querySelector('[aria-current="step"]')
    if(!b||railHere.hidden)return
    const rect=b.getBoundingClientRect(),area=railHere.getBoundingClientRect()
    railHere.scrollLeft+=rect.left+rect.width/2-area.left-area.width/2
  }
  const railWatch=new ResizeObserver(centreStop)
  railWatch.observe(railHere)
  const observer=new MutationObserver(()=>{if(!root.isConnected||!dialog.open)dispose()})
  observer.observe(dialog,{childList:true,attributes:true,attributeFilter:['open']})
  dialog.addEventListener('close',dispose,{signal:ctrl.signal})
  active=dispose
  function scene(page,sample){
    clearTimeout(printTimer)
    printText('纪念照')
    const m=sample||page.basis||(page.stage==='empty'||page.duet?{field:'sky'}:book.story?.note||{field:'sky'})
    const n=$r('.wbTheatre')
    n.dataset.field=m.field
    n.classList.toggle('late',!!page.evening)
    n.classList.toggle('emptyNote',page.stage==='empty')
    const c=$r('.wbCanvas')
    c.setAttribute('aria-label',page.head+'，三维小景，可拖动')
    if(stage)try{stage.change(page,m)}catch(error){console.warn('窗边小景未开启',error);stage.dispose();stage=null}
    if(!stage){
      c.hidden=true
      $r('.wbTools').hidden=true
      $r('.wbPrint').hidden=true
      $('.wbFlat',n)?.remove()
      c.insertAdjacentHTML('afterend',page.duet?'<div class="wbFlat">'+page.duet.map(({page})=>sprite(page.cast[0]||0,105,'',page.look)).join('')+'</div>':'<div class="wbFlat">'+sprite(page.cast[0]||0,138,'',page.look)+(m.k?stamp(m):'')+'</div>')
    }
    book.near=false
    tools()
  }
  function tools(){
    if(!stage)return
    for(const [key,value,i] of [['freeze',stage.paused?'继续动作':'暂停动作',stage.paused?'play':'pause'],['closer',book.near?'看全景':'看近一点',book.near?'minus':'plus']]){
      const b=$r('[data-wb="'+key+'"]')
      b.setAttribute('aria-label',value);b.title=value;b.innerHTML=icon(i,17)
    }
  }
  function paint(refresh=false,focus=''){
    if(closed)return
    const {pos,panel,trial,story,view}=book
    const page=story?.pages[pos],end=page&&pos===story.pages.length-1
    const browse=panel==='read'&&page
    const vane=trial&&!userStory&&view?.windpage
    const long=trial&&!userStory&&view?.longStory
    const pair=trial&&!userStory&&!long&&!vane&&library?.[book.pair]
    const desk=panel==='write'||panel==='duet'||(trial&&userStory&&['trace','read'].includes(panel))
    const status=$r('.wbSceneNote')
    const leaf=$r('.wbLeaf')
    const footer=$r('.wbFoot'),top=$r('.wbTop'),rail=$r('.wbRail')
    $r('.wbPrint').hidden=!browse||!stage
    dialog.classList.toggle('readingNote',!!browse)
    dialog.classList.toggle('comparing',panel==='duet')
    dialog.classList.toggle('writing',panel==='write')
    $('.wbTabs',dialog).innerHTML=radio('home',lab()?'演练镇':'日常镇',!trial)+radio('samples','平行试演',trial&&!desk)+radio('desk','写信',desk)
    if(panel==='duet'){
      forked=duetInfo(replay,stop,stampDay,beat)
      status.innerHTML=forked.head
      top.innerHTML=forked.nav+forked.moment
      leaf.innerHTML=forked.cards;leaf.scrollTop=0
      rail.hidden=false;footer.hidden=true;footer.replaceChildren()
      rail.innerHTML=forked.tail
      scene({stage:'duet',cast:[],head:'两封平行来信',duet:forked.photos})
      if(focus==='day')$r('.wbDay input')?.focus({preventScroll:true})
      else if(focus)$r('[data-wb="'+focus+'"]:not([disabled])')?.focus({preventScroll:true})
      return
    }
    if(panel==='write'){
      status.innerHTML='<strong>只读试演</strong><span>洄水镇邮局</span>'
      top.innerHTML='<div>'+icon('pen',17)+'写信台</div>'+press('samples','看例子','shelf','wbBare')
      leaf.innerHTML=writing(draft,sending,replay)
      hints($r('form'))
      if(fail){
        const warning=$r('.wbWarn')
        warning.hidden=false;warning.textContent=fail
      }
      rail.hidden=true;footer.hidden=true;footer.replaceChildren();rail.replaceChildren()
      explain(selected,refresh)
      return
    }
    status.innerHTML='<strong>'+(vane?'屋脊来信 · 只读':long?'小镇长卷 · 只读':badge(trial))+'</strong>'+(story?'<span>'+e(story.idea.title)+'</span>':'')
    top.innerHTML=(browse?'<div>'+icon('clock',16)+'第 '+page.day+' 天　'+page.at+'<i></i>'+e(page.place)+'</div>':'<div>'+icon('shelf',17)+(trial?'试演手记':'生活手记')+'</div>')+
     (story&&panel!=='list'?desk?press('review','回到对照','path','wbBare'):press('list','目录','shelf','wbBare'):'')
    if(browse&&!trial&&s.data.run===book.run){
      const item=notice(w(),book.run)
      if(item&&item.m.id===story.note.id&&item.at.id===page.id){
        turnPage(w(),book.run,item)
        paperChanged()
      }
    }
    if(browse)leaf.innerHTML=read(book,page)
    else if(panel==='fork')leaf.innerHTML=twoPaths(pair,book.side)
    else if(panel==='trace')leaf.innerHTML=trace(book,page)
    else if(panel==='wait')leaf.innerHTML=waitPage()
    else if(panel==='busy')leaf.innerHTML='<h3>等小满忙完手里的事……</h3><p>正在演练镇里等到下一次变化。</p>'
    else leaf.innerHTML=indexMarkup(book,trial)
    leaf.scrollTop=0
    if(refresh)scene(page||{stage:'empty',cast:[0],look:w().identity.wear,head:'等第一张纸条'})
    const dual=browse&&leaf.querySelector('.wbSpeaking')
    footer.innerHTML=browse?
      '<div class="wbLine">'+(page.choice?dual?press('trace','当时的选择','path','wbBare'):'':press('trace','当时的记录','pen','wbBare'))+
        (vane?press('otherwind','换条邮路','path','wbBare'):long?press('season','从头翻','shelf','wbBare'):desk?press('write','改一改','pen','wbBare'):pair?press('fork','换一条消息','path','wbBare'):press('samples','看平行试演','path','wbBare'))+'</div>'+
      '<div class="wbButtons">'+press('prev','上一页','left','wbOutline',!pos?'disabled':'')+
      '<span>'+mark(pos+1)+' <i>/</i> '+mark(story.pages.length)+'</span>'+
      (end?(vane?press('windend','看屋顶','home','wbGo'):long?press('samples','翻其他试演','shelf','wbGo'):desk?press('review','回到对照','path','wbGo'):trial?press('fork','看另一条路','path','wbGo'):press('list','翻其他手记','shelf','wbGo')):
      '<button data-wb="next" class="wbGo">下一页'+icon('right')+'</button>')+'</div>':''
    if(dual)leaf.append(footer.querySelector('.wbLine'))
    footer.hidden=!browse
    rail.hidden=!browse
    rail.innerHTML=browse?'<div class="wbStops" aria-label="手记页码">'+story.pages.map((t,i)=>
       '<button data-wb="go.'+i+'" title="第 '+t.day+' 天 · '+e(t.head)+'" class="'+(i<=pos?'past':'')+'" aria-current="'+(i===pos?'step':'false')+'"><span></span>'+t.label+'</button>').join('')+'</div>':''
    const current=$r('[aria-current="step"]')
    if(current)centreStop()
    if(focus){
      const b=$r('[data-wb="'+focus+'"]:not([disabled])')||current||$r('button:not([disabled])')
      b?.focus({preventScroll:true})
    }
  }
  function open(view,where='meet'){
    book.view=view;book.story=windowStory(view,D())
    book.pos=Math.max(0,book.story.pages.findIndex(p=>p.stage===where||p.id===where))
    book.panel='read'
    paint(true)
  }
  function goMine(id,where){
    const last=!id?newsOf(w())[0]:null
    const latest=rec()[0]
    const opening=last&&last.at.id>latest?.id
    const m=rec().find(m=>m.id===id)||(opening?last.m:latest)
    if(id&&id!==m?.id){id=0;where=null;toast('那张纸已收起来，翻到最近一页。')}
    userStory=false;book.trial=false
    if(m)return open(thisTown(w(),m),where||(opening?last.stage:id&&m.habit?'again':'meet'))
    book.panel='list';book.view=book.story=null;paint(true)
  }
  async function season(where){
    const n=++serial
    await volumes()
    if(!almanac){
      const r=await fetch('/art/shorebook/longstory.json')
      if(!r.ok)throw Error('没找到这一卷回礼手记。')
      almanac=await r.json()
    }
    if(closed||n!==serial)return
    userStory=false
    book.trial=true
    open(almanac,!where||where==='meet'?'arrival':where)
  }
  async function samples(pair,side=0,where='meet'){
    const n=++serial
    const lib=await volumes()
    if(closed||n!==serial)return
    userStory=false
    book.pair=lib[pair]?pair:0;book.side=side?1:0;book.trial=true
    open(lib[book.pair].paths[book.side],where)
  }
  async function flip(raw,focus){
    const [op,id]=raw.split('.')
    const {story,pos}=book
    if(book.run!==s.data.run){dispose();dialog.close();toast('小镇刚换了存档，请重新翻开手记。');return}
    if(op==='ribbon'&&book.panel==='read'&&story&&!book.trial){
      const kept=clip(w(),book.run)
      const keep=kept?.id!==story.note.id
      bindClip(w(),book.run,story.note,keep)
      const old=$r('.wbClip')
      if(old){old.outerHTML=clipButton(book);$r('.wbClip')?.focus({preventScroll:true})}
      paperChanged()
      toast(keep?'夹好了。有下文时，纸条会留在'+title(0)+'身旁。':'取下了书签，手记仍在目录里。')
      return
    }
    if(op==='print'&&book.panel==='read'&&stage){
      const button=$r('.wbPrint')
      if(button.disabled)return
      button.disabled=true
      clearTimeout(printTimer)
      printText('显影中')
      const request=book.view
      try{
        const card=keepsake(story,pos,book.view,lab())
        await savePrint(card,stage.expose())
        if(!closed&&request===book.view&&book.pos===pos){
          printText('已生成')
          printTimer=setTimeout(()=>printText('纪念照'),2210)
        }
      }catch(error){
        if(!closed)printText('重试')
        throw error
      }finally{button.disabled=false}
      return
    }
    if(op==='closer'&&stage){stage.nearer(book.near=!book.near);tools();return}
    if(op==='freeze'&&stage){stage.sethold(!stage.paused);tools();return}
    if(s.busy||book.panel==='busy')return
    serial++
    if(op==='desk'&&replay)return twin()
    if(op==='write'||op==='desk'){fail='';return writePage()}
    if(op==='review'&&replay)return twin()
    if(op==='openletter'&&replay){
      const p=replay.paths[+id]
      if(!p?.story)return
      book.trial=true;userStory=true
      return open(p,forked.photos[+id].open||'arrival')
    }
    if(op==='clear'){
      const second=$r('[name="line1"]')
      second.value='';draft.words[1]='';second.focus()
      $r('.wbWarn').hidden=true;explain(1)
      return
    }
    if(op==='example'){
      draft=copyExample(draft.example+1,draft.start==='here'?'here':undefined)
      fail='';paint(true);$r('[name="line0"]')?.focus({preventScroll:true})
      return
    }
    if(op==='stop'&&Object.hasOwn(stops,id)){stop=id;return twin(focus?raw:'')}
    if(stop==='split'&&replay&&['initial','backbeat','nextbeat'].includes(op)){
      beat=op==='initial'?replay.first?.index??0:stepFrame(replay,beat,op==='nextbeat'?1:-1)
      return twin(focus?raw:'')
    }
    if(op==='earlier'||op==='later'){
      stampDay=Math.max(0,Math.min(replay.days-1,stampDay+(op==='earlier'?-1:1)))
      return twin(focus?'day':'')
    }
    if(op==='otherwind'&&wind&&book.view?.windpage)return open(wind.volumes[book.view.windpage==='turn'?'straight':'turn'],'arrival')
    if(op==='windend'&&wind&&book.view?.windpage){
      dispose();dialog.close();s.panel=null
      return wind.show(book.view.windpage)
    }
    if(op==='present')return goMine(+id,'parcel')
    if(op==='season')return season()
    if(op==='keepsake')return goMine(+id,'fold')
    if(op==='hear'&&book.panel==='read'){
      book.hear=!book.hear
      paint(false,focus?'hear':'')
      return
    }
    if(op==='home'||op==='mine')return goMine(+id)
    if(op==='samples'&&(userStory||book.panel==='write'||book.panel==='duet'))return samples(book.pair)
    if(op==='samples'&&book.trial){book.panel='list';paint();return}
    if(op==='samples'||op==='pair'||op==='swap')
      return samples(op==='pair'?+id:book.pair,op==='swap'?+id:0,op==='swap'?'arrival':'meet')
    if(op==='wait'&&lab()){
      book.panel='busy';paint()
      try{
        const data=await act({op:'listenWindow',until:id},{keep:true})
        if(!closed&&data){
          goMine(data.result.note)
          if(!data.result.note)toast('七天过去了，还没等到这件事。已经留好原来的存档。')
          else toast('过去了 '+(data.result.ticks*.5)+' 小时，翻到新的一页。')
        }
      }finally{if(!closed&&book.panel==='busy'){book.panel='list';paint()}}
      return
    }
    if(op==='askWait'){book.panel='wait';paint();return}
    if(op==='read'&&!story){book.panel='list';paint();return}
    if(!story)return
    if(['trace','read','fork','list'].includes(op)){
      book.panel=op;paint(false,focus?'read':'')
    }else if(['go','prev','next'].includes(op)){
      const next=op==='go'?+id:pos+(op==='next'?1:-1)
      if(!story.pages[next])return
      book.pos=next;book.panel='read'
      paint(true,focus?(op==='go'?raw:op):'')
    }
  }
  dialog.addEventListener('submit',event=>{
    if(event.target.id!=='wbDispatch')return
    event.preventDefault()
    dispatch(event.target)
  },{signal:ctrl.signal})
  dialog.addEventListener('focusin',event=>{
    const el=event.target
    if(el.form?.id==='wbDispatch'&&el.name.startsWith('line'))explain(+el.name.at(-1))
  },{signal:ctrl.signal})
  dialog.addEventListener('input',event=>{
    const el=event.target
    if(el.id==='wbHalf'&&replay){
      const tip=$r('.wbBeat output')
      tip.textContent=trackTime(replay,+el.value)
      el.setAttribute('aria-valuetext',tip.textContent)
      tip.hidden=false
      return
    }
    if(el.form?.id==='wbDispatch'){
      draft=fromForm(el.form,draft.example)
      hints(el.form)
      $r('.wbWarn').hidden=true
      explain(el.name.startsWith('line')?+el.name.at(-1):selected,el.name==='start')
    }
  },{signal:ctrl.signal})
  dialog.addEventListener('change',event=>{
    if(event.target.matches('.wbDay input')){
      if(event.target.id==='wbHalf')beat=+event.target.value
      else stampDay=+event.target.value
      twin('day')
    }
  },{signal:ctrl.signal})
  dialog.addEventListener('click',event=>{
    const b=event.target.closest('[data-wb]')
    if(b)flip(b.dataset.wb,!event.detail).catch(err=>toast(err.message))
  },{signal:ctrl.signal})
  document.addEventListener('keydown',evt=>{
    if(!dialog.open||!root.isConnected)return
    if(book.panel==='duet'&&!evt.altKey&&!evt.metaKey&&!evt.ctrlKey){
      if(evt.target.matches('input'))return
      if(evt.key==='ArrowLeft'||evt.key==='ArrowRight'){
        const keys=Object.keys(stops),choice=keys[keys.indexOf(stop)+(evt.key==='ArrowLeft'?-1:1)]
        if(choice){evt.preventDefault();evt.stopPropagation();stop=choice;twin('stop.'+choice)}
      }
      return
    }
    if(book.panel!=='read'||evt.metaKey||evt.ctrlKey||evt.altKey)return
    const op={ArrowLeft:'prev',ArrowRight:'next',Home:'go.0',End:'go.'+(book.story?.pages.length-1)}[evt.key]
    if(!op)return
    evt.preventDefault();evt.stopPropagation()
    flip(op,true).catch(err=>toast(err.message))
  },{signal:ctrl.signal})
  if(wind){book.trial=true;open(wind.volumes[wind.side],'arrival')}
  else if(arg==='write'||arg?.startsWith('read.write.')){
    if(arg!=='write')draft=copyExample(0)
    writePage()
  }else if(arg==='trial'||arg?.startsWith('read.')){
    const [,k,i,scene]=String(arg).split('.')
    try{if(k==='parcel')await season(scene)
    else await samples(Math.max(0,Object.keys(names).indexOf(k)),+i,scene||'meet')}
    catch(error){goMine(0);toast(error.message)}
  }else if(/^(parcel|taste|copied|told|fold|wish|answer|returned|again|branch|stock|invite|market|noticed|worn|meet|try|reply)\.\d+$/.test(arg)){
    const [key,id]=arg.split('.')
    goMine(+id,key)
  }else goMine(+arg)
}
