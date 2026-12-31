import {D,s,w,$,e,I,lab,sprite,pending,title,place,btn,link,openDialog,close,toast} from './ui.js'
import {lately} from '../port/lately.js'
import {pencilStrip} from './margins.js'

const key=()=> 'town.postmark.'+s.slot
function lastPost(){
  try{
    const t=JSON.parse(localStorage.getItem(key()))
    if(t?.run===s.data.run&&t.id<=w().eid&&t.tick<=w().tick&&t.day<=w().day)return t
  }catch{}
}
const book=()=>'<a class="inTownBook" href="/paths.html?slot='+s.slot+'">'+I('movie',16)+'同一个小满，四种生活'+I('right',14)+'</a>'
const labels={again:'又一次',hands:'手边的小事',world:'窗外来的',town:'小镇来信',local:'镇上的天',desk:'从桌边到镇上',life:'换上以后',met:'一次碰面',habit:'留下的习惯',ask:'小小愿望'}
export function daycard(all=false){
  const t=w(),z=t.identity,me=t.people[0],read=lastPost(),active=pending()
  const data=lately(t,all?0:read?.id,title,k=>D().recipes[k]?.name||D().items[k]?.name||'手里的东西')
  const {rows,remembered:h,cut}=data
  const stamp={run:s.data.run,tick:t.tick,id:t.eid,day:t.day}
  const hero=t.name+'的近况'
  const wearing=z.wishes.find(a=>a.id===z.dressed?.[z.wear]&&a.status==='worn')
  const badge=wearing?.role?.name||D().looks[z.wear].name
  const placeName=place(me.place)
  const state=me.action==='sleep'?'已经睡了':me.mood||'正忙着自己的事'
  const mood=h?'这几天，我做了 '+h.count+' 次'+h.name+'。'+(h.days>1?'隔了一阵，又忍不住把它拿出来。':'全是在同一天做的。'):
    active?.status==='open'&&active.role?active.voice:
    z.round?.works?.length?'手里还有几样想试的，慢慢来。':'有空时，给我捎个念头吧。'
  const line=read&&!all?'从第 '+read.day+' 天读到的地方起':all?'最近留下的几件事':'想和你说的几件事'
  const intro=lab()?'演练镇 · 只在这里试一试':'日常镇 · 随本机时间走'
  const ask=active?.status==='agreed'?'去试穿':active?.status==='open'?'看看愿望':'翻愿望簿'
  function slip(r){
    return `<article class="littleFact">
      <div class="stampBuddy">${r.who?sprite(r.who,44):I(({desk:'mail',world:'wind',ask:'wish',habit:'bookmark',life:'stars',again:'redo'})[r.kind]||'pen',20)}</div>
      <div><small>第 ${r.day} 天　·　${labels[r.kind]||'镇上的事'}${r.source?'　/　'+e(r.source):''}</small>
      <b>${e(r.headline)}</b><p>${e(r.line)}</p>
      <div class="littleLinks">${link('event:'+r.id,'看那一刻')}${r.link&&r.link!==r.id?link('event:'+r.link,'从哪里来'):''}</div></div></article>`
  }
  const aside=t.edition===4||!lab()?'':`<div class="littleStart">这座演练镇还用着早期规则。想看这段生活长出新的愿望吗？${btn('startLife','留档，接着生活','bookmark','btn lineButton')}</div>`
  const nothing=cut?'这之后还没有新的手艺、约定或愿望记在这一页。':'先让它逛一逛。等它遇到朋友、试了新做法，或是冒出一个愿望，再来翻这一页。'
  openDialog(hero,`<div class="littleBook">
    <div class="littleLead">
      <span>${sprite(0,76)}</span><div>
        <small>${intro}　/　第 ${t.day} 天</small>
        <h3>${e(badge)}<span>${e(placeName)} · ${e(state)}</span></h3>
        <p>${e(mood)}</p></div>
    </div>
    <div class="littleActions">${btn('post:letter','给它捎句话','mail','btn lineButton')}${btn('goto:wishes',ask,'wish','btn primary')}</div>
    ${aside}
    ${pencilStrip(cut)}
    <section><div class="littleRibbon"><h3>${line}</h3>${read?link('lately:'+(all?'fresh':'all'),all?'只看新鲜事':'翻一翻旧页'):''}</div>
    ${rows.map(slip).join('')||'<p class="littleEmpty">'+nothing+'</p>'}</section>
    <div class="littleEnd">${book()}${(rows.length||!read)&&!all?btn('postmark','读到这里','bookmark','btn lineButton'):''}</div>
    </div>`,'dayCard')
  const mark=$('.dayCard [data-a="postmark"]')
  if(mark)mark.onclick=()=>{
    try{
      if(stamp.run!==s.data.run||stamp.tick>w().tick)return daycard()
      const later=lastPost()
      if(!later||stamp.id>=later.id)localStorage.setItem(key(),JSON.stringify(stamp))
      close();toast('在这台浏览器上，替你夹好书签了。')
    }catch{toast('浏览器未能留下书签。小镇的记录还在。')}
  }
}
