import {s,w,D,$,$$,I,e,hm,md,sprite,title,look,stamp,place,empty,btn,ico,pill,kind,tag,tab,field,link,sign,related,avatars,shortTime,inTicks,doer,item,cue,query,pageTitle,option,residents,means,openDialog,close,toast,dif,nowLook,pending,lab} from './ui.js'
import {currentDraft,onBody,historyCards,footnotes,nextWish} from './wishtrail.js'
import {threads} from '../port/pegs.js'
const label={open:'想和你说',agreed:'正在筹备',later:'夹在书里',declined:'已收好',worn:'穿过的样子'}
const hue={原色:'#f7f1df',奶油白:'#fff9e5',杏仁黄:'#f6d287',焦糖色:'#c57d38',湖水绿:'#9ad0b1',雾蓝:'#a6c4e6',树莓红:'#d67f7f'}
export const outfits=()=>Object.keys(D().looks)
export const owned=k=>w().identity.collection.includes(k)
export const getWish=currentDraft
export function reasonLine(q){
  if(!q)return ''
  return q.from==='user'?'你先提的想法':'小满自己的愿望'.replace('小满',w().name)
}
const buttons=(key,q)=>{
  const open=pending(),nick=look(key).name
  const handle=key+(q?.id?':'+q.id:'')
  const apply=btn('wear:'+handle,'在镇上换这身','star','btn primary')
  if(owned(key)&&(!q||q.status==='worn'))return `<div class="actions">${onBody(key,q)?tag('现在穿着这身'):apply}${btn('design:'+handle,'看设计单','shelf','btn lineButton')}</div>`
  if(q){
    return `<div class="actions wishChoices">${q.status==='agreed'?apply:q.status==='later'?btn('answer:open','再聊聊','wish','btn primary'):btn('answer:agreed','我们一起做吧','heart','btn primary')}
    ${q.status!=='later'?btn('answer:later','先放一放','','btn lineButton'):''}${btn('answer:declined','收起来','','link')}</div>`
  }
  return open?btn('outfit:'+open.look,'先看看手上的愿望','wish','btn primary'):btn('suggest:'+key,'提议这身造型','star','btn primary')
}
function evidence(q){
  if(q?.events.length)return `<ol class="traces">${q.events.map(t=>`<li><button data-a="event:${t.id}"><small>第 ${t.day} 天 · ${e(kind(t.type))}</small><strong>${e(t.title)}</strong><span>${I('right',17)}</span></button></li>`).join('')}</ol>`
  return empty(q?.from==='user'?'你们先有了想法，今后再慢慢积攒经历。':'刚启程，未来的故事会写在这里。','wish')
}
function shelf(k){
  const v=look(k),q=getWish(k),arc=w().opportunities.find(a=>a.look===k),now=nowLook()===k,show=s.currentWish===k
  const status=pending()?.look===k?label[pending().status]:now?'穿着呢':owned(k)?'已收藏':q?label[q.status]:arc?.muted?'已收好':'可提议'
  return `<button type="button" class="wantCard ${show?'selected':''}" data-a="outfit:${k}" style="--washlook:${v.color}">
    <span class="costumeThumb">${sprite(0,'78%','',k)}</span><span><b>${e(v.name)}</b><small>${e(status)}${arc&&!owned(k)&&!q?' · '+arc.value+'%':''}</small></span>${I('right',16)}</button>`
}
function progress(k,arc){
  const f=arc.f,p=w().identity.progress[f],stars=w().people[0].skills[f]
  return `<div class="experience">
    <div class="linehead"><b>${field(f)}的积累</b>${link('howWish','愿望从哪里来')}</div>
    <div class="progressSegments">${[[arc.experience,50,'作品经历'],[arc.skill,35,'职业专精'],[arc.adaption,15,'共同经历']].map(([n,total,t])=>`<div><span><b>${n}</b>/${total}</span><meter min="0" max="${total}" value="${n}"></meter><small>${t}</small></div>`).join('')}</div>
    <p>在 ${p.days.length} 个日子里完成了 ${p.made} 件作品，熟练度 ${stars}。${arc.missing.length?'还要'+e(arc.missing[0])+'。':'这门手艺已经很熟悉了。'}</p>
    ${arc.muted?btn('unmute:'+k,'允许它主动重提','redo','link'):''}
  </div>`
}
function collection(){
  const list=w().identity.changes.slice().reverse().filter(a=>!a.wish||!w().identity.wishes.find(q=>q.id===a.wish)?.role)
  return `<section class="past paper"><div class="linehead"><h2>衣橱里的时间</h2>${tag('换过 '+(w().identity.round?.n||w().identity.collection.length-1)+' 回新装')}</div>
    <div class="shelfTrail">${historyCards()}${list.map(a=>`<button data-a="event:${a.id}">${sprite(0,42,'',a.look)}<span><b>${e(a.role||look(a.look).name)}</b><small>第 ${a.day} 天 · ${stamp(a.at)}</small></span>${I('right',15)}</button>`).join('')}
       <button data-a="outfit:moon">${sprite(0,42,'','moon')}<span><b>月亮保管员</b><small>第 1 天 · 初次相见</small></span>${I('right',15)}</button></div></section>`
}
export function wishes(){
  const z=w().identity,q0=pending()
  if(!s.currentWish||!outfits().includes(s.currentWish))s.currentWish=q0?.look||nowLook()
  const k=s.currentWish,q=getWish(k),v=look(k),arc=w().opportunities.find(a=>a.look===k)
  const style=q?.style||z.style
  const outfitTitle=q?.status==='agreed'?'已经约好一起做':q?.status==='later'?'留到以后再聊':q?.status==='worn'?'这件留在衣橱里':q?reasonLine(q):k==='moon'?'一直在身边的它':'一个新的可能'
  const thought=q?.voice||(k==='moon'?'月亮这里，像被谁偷偷咬了一小口。':v.phrase)
  return `<section class="dreams">
    ${pageTitle('愿望簿','换一身喜欢的样子，也记得来时的路。',q0&&q0.id!==q?.id?btn('outfit:'+q0.look,'回到当下愿望','wish','btn primary'):btn('howWish','愿望怎么来','info','btn lineButton'))}
    <div class="dreamLayout">
      <div class="featureLook paper" style="--washlook:${v.color}">
        <div class="printArt ${q?.role?'newPortrait':''}"><span class="stampNo">Nº 0${outfits().indexOf(k)+1}</span><span class="bigShine">${I('star',54)}</span>
          ${q?.role?`<div class="dreamTurn">${sprite(0,'83%','',k)}</div>
          ${q.role.who?`<button class="wishGuest">和${e(title(q.role.who))}合影</button>`:''}
          <span class="underTitle">${e(D().recipes[q.role.key].name)}　→　${e(D().recipes[q.role.goal].name)}</span>`:
          `${sprite(0,'83%','',k)}<span class="underTitle">${e(w().name)} · 造型手绘稿</span>`}
        </div>
        <div class="lookCopy">
          <div class="linehead">${tag(outfitTitle)}<small>${q?'写于第 '+q.day+' 天':''}</small></div>
          <h2>${e(q?.role?.name||v.name)}</h2>
          <blockquote>“${e(thought)}”</blockquote>
          <p>${e(q?.story||v.voice)}</p>
          <p class="effect">${I('star',17)}${e(v.effect)}</p>
          ${q&&q.status!=='worn'?`<div class="preferences">${[style.color,style.base,style.notch?'月牙小齿印':'光滑月牙边'].map(t=>pill(t)).join('')}${ico('style','更改细节','pen','edit',17)}</div>`:''}
          <div class="actions">${q?.id&&q.status==='worn'&&q.id!==w().identity.wishes.findLast(a=>a.look===k&&a.status!=='declined')?.id&&!onBody(k,q)?'':btn('port:fit:'+k,'立体试装','stars','btn lineButton')}${q?.habit&&threads(w()).some(t=>t.id===q.habit.id)?link('port:sill:wish.'+q.habit.id,'翻到这道纹样的来历','pen'):''}${q?.print?link('event:'+q.print.id,'纹样「'+q.print.title+'」','pen'):''}</div>
          ${buttons(k,q)}
          ${q&&q.status!=='worn'?link('design:'+k,'查看设计意向单'):''}
        </div>
      </div>
      <aside class="wardrobe paper"><div class="linehead"><h2>造型衣橱</h2><small>${z.collection.length} 种基础轮廓</small></div>
         ${outfits().map(shelf).join('')}${nextWish()}</aside>
      <section class="evidence paper">
        <div><h2>${q?'它怎么有了这个念头':'沿路留下的痕迹'}</h2><p>${e(q?.cause||(k==='moon'?'小满住在月牙巷，有些喜欢的东西，要悄悄画上三遍。'.replace('小满',w().name):'从已经发生过的事里，找找它对'+field(arc.f)+'的兴趣。'))}</p></div>
        ${q?evidence(q):k==='moon'?`<div class="homeMoments">${w().lastHero.slice(0,3).map(r=>item(r)).join('')||empty('搬家第一天，刚刚放下行李。','home')}</div>`:evidence({events:z.progress[arc.f].evidence.slice(-4)})}
        ${footnotes(q)}${arc?progress(k,arc):''}
      </section>
      ${collection()}
    </div>
  </section>`
}
function detailSvg(t,view='front',piece='frog'){
  const face=view==='front',left=t.side!=='right',x=face?(left?132:48):90
  const mini=piece!=='frog'
  const color=t.color==='原色'?(mini?'#ffcb5e':'#e8b372'):hue[t.color]||'#ecd5b7'
  const notch=t.notch?`l ${x-41} 0q2 -9 10 -8q-1 -7 7 -7q10 -1 12 8q7 0 9 7H157`:'H157'
  const body=mini?'M41 91Q18 68 52 45Q73 26 89 42Q112 26 134 45Q164 62 157 91Z':'M37 80Q16 73 32 55Q43 42 62 43Q66 21 92 26C134 15 132 45 151 48Q184 59 163 80Z'
  return `<figure><svg viewBox="0 0 200 119" aria-hidden="true">
    <g stroke="#84603d" fill="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${body}"/>
    <path d="M43 58Q51 53 64 54M71 39Q88 30 105 41M123 49Q130 58 127 63" stroke-width="3" stroke="#fff8df" fill="none" opacity=".9"/>
    <path d="M41 96${notch}Q169 96 169 83Q168 72 156 72H41Q29 72 29 83Q29 96 41 96Z"/>
    </g>
    ${t.notch?`<path d="M${x+16} 105v-8" stroke="#346c53" stroke-width="1.5"/><circle cx="${x+16}" cy="106" r="3" fill="#397054"/>`:''}
    </svg><figcaption>${face?'正面':(left?'角色左侧':'角色右侧')} · ${t.notch?face?(left?'画面右边':'画面左边'):'小齿印':'连续边缘'}</figcaption></figure>`
}
function sketch(t,k){
  return `<div class="notchViews">${detailSvg(t,'front',k)+detailSvg(t,'side',k)}</div>`
}
export function updateDrawing(){
  const f=$('#tailor')
  if(!f)return
  const data=Object.fromEntries(new FormData(f));data.notch=data.notch==='true'
  $('#detailViews').innerHTML=sketch(data,pending().look)
}
export async function interpret(phrase){
  const data=await query('sketch',{text:phrase})
  if(data.cancelled){close();toast('草稿已收起，原来的选择没变。');return}
  const f=$('#tailor')
  if(!f||pending()?.id!==data.id)return
  for(const [k,v] of Object.entries(data.style))if(f.elements[k])f.elements[k].value=String(v)
  updateDrawing()
  $('#drawingTip').textContent=(data.back?'已取回上次的形状。':'')+'先看两张局部图，确认保存后才会生效。'
}
export function tailor(){
  const q=pending(),style={side:'left',...q.style},edits=q.edits||[],opt=D().styleOptions
  openDialog('一起改张草图',`<div class="stack">
    <p class="dim">只改这身${e(look(q.look).name)}。下方是${q.look==='frog'?'帽檐':'月牙装饰'}的局部轮廓示意，手绘稿保留原画。</p>
    <form id="detailAsk" class="markBox"><input name="phrase" placeholder="比如，这顶别留牙印了" aria-label="用一句话改造型" required maxlength="120"><button class="btn">读一读</button></form>
    <form id="tailor" class="stack"><div id="detailViews">${sketch(style,q.look)}</div><small id="drawingTip">左右以角色自身为准。正面看时，角色左边在画面右边。</small>
    <fieldset><legend>月牙细节</legend><div class="chips">
     <label><input type="radio" name="notch" value="true" ${style.notch?'checked':''}><span>留小齿印</span></label><label><input type="radio" name="notch" value="false" ${!style.notch?'checked':''}><span>做光滑的边缘</span></label>
     <label><input type="radio" name="side" value="left" ${style.side==='left'?'checked':''}><span>角色左侧</span></label><label><input type="radio" name="side" value="right" ${style.side==='right'?'checked':''}><span>角色右侧</span></label>
    </div></fieldset>
    <fieldset><legend>主色</legend><div class="chips palette">${opt.palette.map(x=>`<label><input type="radio" name="color" value="${x}" ${style.color===x?'checked':''}><span><i style="background:${hue[x]}"></i>${x}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>身体轮廓</legend><div class="chips">${opt.shapes.map(x=>`<label><input type="radio" name="base" value="${x}" ${style.base===x?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset>
    <div class="actions end">${edits.length?btn('undoStyle','撤回上次修改','back','btn lineButton'):''}<button class="btn primary">保存细节</button></div></form>
    </div>`,'detailEditor')
}
export async function designCard(k,id){
  const b=await query('brief',{look:k,...(id&&{wish:id})}),a=b.appearance
  s.design=b
  const m=(id?w().identity.wishes.find(t=>t.id===id):getWish(k))?.habit
  const book=m&&threads(w()).some(t=>t.id===m.id)
  openDialog('造型意向单',`<div class="stack">
    <div class="postIntro">${sprite(0,108,'',k)}<div><h2>${e(b.character?.name||b.name)}</h2><p>${e(a.motif)}</p><small>${b.core} · ${b.printer}</small></div></div>
    <div class="goods">${[a.palette,a.silhouette,a.request].map(x=>pill(x)).join('')}</div>
    ${sketch({notch:a.notch,side:a.side,color:a.palette},k)}
    ${b.stitch?`<div class="postIntro">
     <svg width="78" height="78" viewBox="0 0 64 64" role="img" aria-label="衣纹图样" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">${b.stitch.paths.map((p,i)=>'<path d="'+e(p)+'" stroke="'+(i?'#d15623':'#126260')+'"/>').join('')}</svg>
     <div><h3>${e(b.stitch.feature)}</h3><p>${e(b.stitch.scope)}。图样路径已包含在意向单里。</p>
       ${book?link('port:sill:wish.'+m.id,'翻到愿望那天','shelf'):link('event:'+b.stitch.from,'那天的记录','shelf')}</div></div>`:''}
    ${b.character?`<p>这次从${e(b.character.from)}想到${e(b.character.try)}，意向单带有这件作品的衣摆线稿。基础轮廓沿用${e(b.name)}。</p>`:''}
    <p>${e(b.voice)} “${e(b.phrase)}”</p>
    <div><h3>后续建模要保留的地方</h3><p>${e(b.locked.join('、'))}。磁铁放在壳内，正面不加识别挂件。</p></div>
    <div class="panelHint">这是给外壳工作台的意向记录。装配、活动避让和切片仍需验证。</div>
    <div class="actions end">${pending()?.look===k&&(!id||pending().id===id)?btn('style','修改细节','pen','btn lineButton'):''}${btn('download','导出 JSON','download','btn primary')}</div>
  </div>`)
}
export const howWish=()=>openDialog('愿望从哪里来',`<div class="stack prose"><h3>它自己攒起兴趣</h3><p>烘焙、观星、栽培、手作各自记账。作品经历占 50 分，职业专精占 35 分，共同经历和克服的困难占 15 分。</p><p>至少在 5 个不同的日子里完成 7 件作品，共同经历达到 6 分，总计达到 83 分，才可能主动提出。要等上一件愿望有了答复，两次自发提议之间也得留出 8 天。</p><h3>换上之后，继续生活</h3><p>换上新造型，下一页从那天起重新观察。至少过十天，在不同的日子里亲手做出四件作品，隔了几天又回到同一样东西上，才可能有新念头。回穿旧衣服不会重置经历。</p><h3>你也可以先提议</h3><p>在衣橱里选一身，和它商量。先放一放会保留这一页，收起来会让它停止主动提这身，随时能再打开。</p><h3>一直是同一位伙伴</h3><p>本机模拟换装会变更小镇形象、说话习惯和对应手艺的返工几率。不会清空友谊和经历，也不会替你确认实物识别。</p></div>`)
