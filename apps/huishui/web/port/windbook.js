// A small lens on the actual house. The comparison volume only supplies
// the sign and wind inside this lens. No actions, switches or state writes.
import {w,D,s,e,title,place,link,openDialog,close,I,hm} from '../town/ui.js'
import {stamp} from './etchings.js'
import {ideaOf} from './handmarks.js'
import {threads} from './pegs.js'
import {objects,storedLetter,skies,visitEnd} from './omens.js'
import {windReading,roofTypes,bearingText} from './roofwind.js'
let book,request=0
const chapters=[['start','信到之前'],['turn','绕个弯'],['straight','照常送']]
const proven=(world,r)=>r&&threads(world).find(m=>m.id===r.id)
const personal=v=>!v.sample||v.sample.past
const fire=(action,inner,cl='',label='',more='')=>`<button type="button" class="${cl}" data-a="port:${action}"${label?' aria-label="'+e(label)+'" title="'+e(label)+'"':''} ${more}>${inner}</button>`
const mark=(m,size=28)=>m?stamp(m):I('moon',size)
const resident=(i,own)=>i===0?(own?title(0):book.name):title(i)
const color=r=>r?.field||'plain'
const line=(n,t)=>`<li><time>第 ${n} 天</time><span>${e(t)}</span></li>`
const sampleFor=k=>k==='start'?book.start:k==='turn'||k==='straight'?book[k].after:
  /^earlier[0-9]$/.test(k)?book.early[+k.slice(-1)]:null
function intro(v){
 const r=v.roof,kind=v.sample?.code
 if(!r)return {title:'月牙初上',story:'这只船还挂着月亮。等'+title(0)+'和一位朋友都试过同一种做法，又见面聊过，屋顶才会有第一枚花样。'}
 const name=ideaOf(r).feature
 if(kind==='start')return {title:'弯月勺柄',story:'阿野也试过那把弯勺，回来和小满对了对做法。今天，邮差带着一件缺了齿的样机，认出了屋顶的手艺船。'}
 if(kind==='turn')return {title:name,story:'雪梨在月牙巷把样机递给了苔米。小满学会了用手指找缺齿，还把这点手感用在了贝壳风铃上。'}
 if(kind==='straight')return {title:name,story:'样机到了阿野手里。后来，小满和老林聊起在阴凉处泡茶。茶杯上的扇影成了屋顶的新花样，小满又编了只育苗篮。'}
 if(!personal(v))return {title:name,story:ideaOf(r).want}
 const note=proven(w(),r),receipt=storedLetter(w(),r.letter)
 if(receipt){
    const d=receipt,thing=objects[d.k].item
    return {title:name,story:skies[d.carrier][0]+'认出了这枚花样，把'+thing+'改送到月牙巷。'+
     (d.state==='gone'?visitEnd(d)+'。':d.work?title(d.find.who)+'捡到后，'+title(d.work.who)+'用它做了'+objects[d.k].work+'。':d.find?title(d.find.who)+'先收了起来。':'还在等一个腾得出手的人。')}
 }
 return {title:name,story:note?title(note.who)+'也试过了，碰面那天，两个人在纸上各添了一笔。'+ideaOf(r).want:ideaOf(r).want}
}
export function windDock(view){
 if(view.lens!=='vane'||view.pocket||!view.windmark)return ''
 const v=view.windmark,r=v.roof,sample=v.sample,k=sample?.code,own=personal(v)
 const comparison=chapters.some(([id])=>k===id)
 const lead=intro(v)
 const wind=v.wind,now=wind.synced&&wind.speed>=.6?' · '+wind.speed+' km/h':''
 const label=own?(sample?'旧花样':'月牙巷'):'演练 · '+book.seed
 const titleLine=!r?'第一枚风标':roofTypes[r.field]+'风标'
 const when=sample?.day||w().day
 const action=!sample?fire('windPage:start',I('mail',16)+'看一封改道的信','windCta'):
   fire('vane:here',I('home',16)+(sample?.past?'回到今天':'回自家屋顶'),'windCta')
 return `<div class="windHead">${fire('site:home',I('left',17)+'月牙巷','windBack')}
   <div class="windTools">${fire('ridge:weather','<i>'+I('wind',17)+'</i>'+e(bearingText(wind)+now),'windTemp','风从哪里来')}
   ${fire('clean',I('eye',18),'','收起界面')}${fire('snapshot',I('camera',18),'','拍照')}</div></div>
   <section class="windPage" data-tone="${color(r)}" data-paper="${k||'today'}" aria-label="屋脊风标">
    <div class="windLabel"><span>${e(label)} · 第 ${when} 天</span><b>${e(titleLine)}</b></div>
    <div class="windEntry" aria-live="polite">
      <div class="windSeal">${mark(r,38)}</div>
      <div><h3>${e(lead.title)}</h3><p>${e(lead.story)}</p></div>
    </div>
    ${comparison?`<div class="windTabs" role="group" aria-label="一封信的两条路">${chapters.map(([id,name])=>fire('windPage:'+id,name,'',name,'aria-pressed="'+(id===k)+'"')).join('')}</div>`:''}
    <div class="windLinks">${fire('ridge:open',I('bookmark',15)+(comparison?'对照两条路':'看它的来历'),'windText')}
       ${fire('ridge:album',I('shelf',15)+'翻看花样','windText')}</div>
    <div class="windEnd">${action}</div>
   </section>`
}
function paper(v){
 const sample=v.sample,r=v.roof,own=personal(v),m=own?proven(w(),r):sample.note
 const d=own?storedLetter(w(),r?.letter):null
 if(!m||!r)return `<h3>先攒下一件两个人都做过的事</h3>
  <p>窗边有张白纸。${e(title(0))}要在不同日子做过两次，还得等一起琢磨这件事的街坊亲手试过，再碰面说起。</p>
  <p>天晴些、回到家、有空的时候，屋脊上才会换一幅新花样。没换外壳，街坊也能看出这阵子忙过什么。</p>
  <p>有时邮差、夜鸟或纸鸢会认出上面的手艺，把相近的东西改送到这里。来物的总数照旧，谁捡到得看谁有空。</p>
  <div>${link('port:windPage:start','看看桔灯镇那封信','mail')}${link('port:sill','翻开窗边手记','shelf')}</div>`
 const me=resident(0,own),friend=resident(m.who,own),item=D().recipes[m.key].name,sign=ideaOf(m)
 const days=[[m.day,'在'+place(m.met.place)+'碰上'+friend+'，说起了'+objects[m.k].work+'。'],
  [m.first.day,me+'第一次试着把这个想法用在'+item+'上。'],
  [m.habit.day,'另一天又做了'+item+'，窗边多了一张画着'+sign.feature+'的纸片。'],
  [m.answer.day,friend+'回去后也试了一次。'],
  [m.returned.day,'在'+place(m.returned.place)+'重逢，'+friend+'当面说起了结果。'],
  [r.day,me+'回到月牙巷，屋脊有了这枚新图案。']]
 return `<div class="windPaperTitle"><div class="windSeal">${mark(r)}</div><div><small>${own?'月牙巷':'桔灯镇 · 演练'}　/　${e(roofTypes[r.field])}风标</small><h3>${e(sign.feature)}</h3></div></div>
  <p>${e(sign.want)}</p><ol>${days.sort((a,b)=>a[0]-b[0]).map(([n,t])=>line(n,t)).join('')}</ol>
  <div>${own?link('port:sill:returned.'+m.id,'重看那次碰面','bookmark'):''}
  ${d?link('port:relic:'+d.id,'看改道的来信','mail'):''}${link('port:ridge:album','其他花样','shelf')}</div>`
}
function branches(code){
 const m=book.turn.after.note
 return `<small>桔灯镇　/　同一个早晨的两次推演</small><h3>谁收到了那枚缺齿的样机？</h3>
 <p>第 100 天早上九点，小满家挂着弯月勺柄。两次都投进同一封演练信，只改邮差停的地方。接下来的十四天，各自照常过。</p>
 <div class="routesPair">${chapters.slice(1).map(([k,label])=>{
  const {letter:d,after:a}=book[k],n=a.note,i=ideaOf(n)
  const path=d.route.map(q=>q.kind==='waiting'?place(q.place):q.kind==='made'?objects[d.k].work:title(q.who)).join(' → ')
  const ell=k==='turn'?'苔米做成的小磨盘，后来成了两人聊天的话题。':'这件样机到了阿野手里。小满屋顶的新花样另有来历。'
  return `<section data-picked="${k===code}"><b>${label}</b><div class="windSeal">${mark(n)}</div><h4>${e(i.feature)}</h4><p>${e(path)}</p><p>${ell}</p><p class="windWork">第 114 天 · ${e(D().recipes[book.turns[k].note.branch.start.key].name)}</p>${link('port:windStory:'+k,'重看这十四天','movie')}${link('port:windPage:'+k,'看第 '+a.day+' 天的风标','right')}</section>`
 }).join('')}</div>
 <h4>再顺着苔米这条路走</h4>
 <ol>${line(m.day,'在'+place(m.met.place)+'碰上苔米，小满记住了先用手慢慢转一圈的做法。')}
 ${line(m.first.day,'小满本来就打算做黄铜发条。这回试了苔米的手法。')}
 ${line(m.habit.day,'又用了一次，窗边那张纸上画的是一只缺了齿的小轮。')}
 ${line(m.returned.day,'在回声码头，苔米说自己也试过了。这一天，小满把原本想做的蜜桃派换成了贝壳风铃。')}</ol>
 <p>两条路都由小镇自己走完。翻到手记最后一页，可以看当时拿掉手记的影响，小满原本会选什么。试演不会改变你的镇。</p>
 <div>${link('port:windPage:start','再看先前的弯月勺柄','left')}${link('port:vane:here','回自家屋顶','home')}</div>`
}
function itemButton(r,action,cue){
 const name=r?ideaOf(r).feature:'月牙初上'
 return fire(action,`<span class="windSeal">${mark(r)}</span><span><b>${e(name)}</b><small>${e(cue)}</small></span>${I('right',14)}`,'windItem',name)
}
function album(){
 const own=w().hands?.ridges||[]
 const other=book.early.map((page,i)=>itemButton(page.roof,'windPage:earlier'+i,'第 '+page.roof.day+' 天 · '+roofTypes[page.roof.field]+'风标')).join('')
 return `<h3>${e(title(0))}家的屋脊</h3>
 <p>屋顶最多记下最近四次变化，至少隔两周才换一幅。来送东西的信使有时会记住这些记号。</p>
 <div class="windItems">${own.length?own.slice().reverse().map(m=>itemButton(m,m===own.at(-1)?'vane:here':'pastRoof:'+m.id,'第 '+m.day+' 天 · '+title(m.who))).join(''):itemButton(null,'vane:here','现在的屋顶')}</div>
 <h4>桔灯镇的花样　·　离线演练</h4>
 <p>在另一座小镇，同一户人家先后挂过这些花样。选一枚，借眼前这座屋顶看一看。</p>
 <div class="windItems">${other}</div>
 <div>${link('port:windPage:start','看一封改道的信','mail')}</div>`
}
async function library(){
 if(!book){
   const res=await fetch('/art/shorebook/roof.json')
   if(!res.ok)throw Error('演练手札没能打开。请稍后再试。')
   book=await res.json()
 }
}
export async function lookUp(op,id,view,act){
 const call=++request,world=w(),run=s.data.run
 let v=view.state().windmark
 if(op==='windStory'||op==='windPage'||(op==='ridge'&&id==='album'))await library()
 if(call!==request||run!==s.data.run||s.page!=='port')return
 if(op==='windStory'&&(id==='turn'||id==='straight')){
   const {windowBook}=await import('./windowbook.js')
   if(call!==request||run!==s.data.run||s.page!=='port')return
   return windowBook(null,{act,wind:{volumes:book.turns,side:id,show:k=>view.command('vane',{...sampleFor(k),code:k})}})
 }
 if(op==='windPage'||op==='pastRoof'){
    const roof=op==='pastRoof'&&world.hands?.ridges?.find(t=>t.id===+id)
    const page=roof?{day:roof.day,roof,wind:roof.wind||windReading({...world,tick:roof.tick,linkedSky:null}),past:true}:
      op==='windPage'?sampleFor(id):null
    if(!page)return
    close()
    return view.command('vane',{...page,code:roof?'past':id})
 }
 if(!v)return
 const show=(heading,html)=>openDialog(heading,`<article class="roofPaper">${html}</article>`,'windArchive',false)
 if(id==='album')return show('屋脊手札',album())
 if(id==='weather'){
    const b=v.wind
    return show('风从哪里来',`<h3>${e(bearingText(b))}</h3>
     <p>${b.synced?'取自你已开启的天气同步。Open-Meteo 当地时间 '+e(hm(b.at))+'，十米高度风速 '+b.speed+' km/h。':
        v.sample&&!v.sample.past?'这里展示的是演练镇当天的风向。':'这是小镇自己推演的风。日常镇开启天气同步、拿到有效风向后，才会跟着窗外的风转。'}</p>
     <p>金边箭头朝来风，红色小菱形指北。${b.speed<.6?'风停时，船会留在上一次的方向。':'风来自正北顺时针 '+b.degrees+'°，小船会随阵风轻轻偏转。'}</p>
     <p>船身对应手艺，底座的白瓷圆牌记着共同试过的细节。风向只管船头，花样得靠日子慢慢换。</p>
     <div>${link('port:ridge:open','看这枚花样','bookmark')}</div>`)
 }
 const k=v.sample?.code
 return chapters.some(([code])=>code===k)?show('一封改道的信',branches(k)):show('屋脊上的图案',paper(v))
}
