import {serialNotice,laterLink} from './serials.js'
import {lookouts} from './ranges.js'
import {lettersOf,messengers} from './nightmail.js'
import {
  s,
  w,
  D,
  lab,
  $,
  I,
  e,
  hm,
  title,
  place,
  btn,
  link,
  query,
  close,
  toast,
  openDialog,
  sprite
} from '../town/ui.js'
import {episodes} from './almanac.js'
import {customs,findCorner,cornerPages,chapters} from './traditions.js'
import {plants,allPlants} from './paperplants.js'
import {ateliers,signature} from './shopbook.js'
import {stampURL} from './prints.js'

// One bookmark per world on this device. Never put a name, a sentence,
// an event, a cloud credential or the entire state into web storage.
let current,
  bookmark,
  news,
  offered,
  story,
  token = 0,
  display = null
const read = () => {
  try {
    return JSON.parse(localStorage.getItem('port.bookmarks')) || {}
  } catch {
    return {}
  }
}
function mark(run, record) {
  try {
    const cache = Object.entries(read())
      .filter(([id]) => id !== run)
      .slice(-7)
    localStorage.setItem('port.bookmarks', JSON.stringify(Object.fromEntries([...cache, [run, record]])))
  } catch {}
}
import {models} from './folds.js'
import {newsOf} from './pegs.js'
import {ideaOf} from './handmarks.js'
function entries(after) {
  const t = w().tide,
    list = [],
    used = new Set(),
    types = new Set()
  const add = (v, href, rank, art) => {
    if (!v || v.id <= after || used.has(v.id) || !v.title) return
    used.add(v.id)
    list.push({...v, rank, art, href: href || 'event:' + v.id})
  }
  const c=w().circle
  // A finished private attempt next door isn't something the companion
  // could tell you yet. Only its own practice or a real meeting belongs here.
  for(const {at,m,stage} of newsOf(w())){
    const who=title(m.who),idea=ideaOf(m)
    if(stage==='parcel'||stage==='told'){
      const dear=w().hands.parcels.find(r=>r.b===m.id)
      const to=title(dear.who),bread=D().recipes[m.key].name
      add({id:at.id,day:at.day,type:'window-note',title:stage==='parcel'?'给'+to+'的回礼':to+'也动手做了',
        story:stage==='parcel'?title(0)+'把和'+who+'练过的'+bread+'送给了'+to+'。':'碰见'+to+'才知道，那份'+bread+'又被做了一回。'},
        'port:sill:'+stage+'.'+m.id,15)
      continue
    }
    if(stage==='fold'){
      add({id:at.id,day:at.day,type:'window-note',title:who+'和'+title(0)+'一起折了'+models[m.field].name,
        story:'两张旧纸挂在了灯串上。找找「'+idea.title+'」旁边的另一张。'},'port:sill:fold.'+m.id,16)
      continue
    }
    if(stage==='noticed'){
      add({id:at.id,day:at.day,type:'window-note',title:who+'认出了衣角的记号',
        story:'以前一起琢磨过的'+idea.feature+'，今天被'+who+'认出来了。'},'port:sill:noticed.'+m.id,15)
      continue
    }
    if(stage==='market'){
      const t=m.market
      add({id:at.id,day:at.day,type:'window-note',
        title:t.result==='missed'?'没赶上的早市':title(0)+'和'+who+'出摊了',
        story:t.result==='missed'?'周六没能碰头。那块招牌只好先收起来。':'在'+t.origin+'的招牌上，画着两人当初聊过的'+idea.feature+'。'},
        'port:sill:market.'+m.id,14)
      continue
    }
    add({id:at.id,day:at.day,type:'window-note',
      title:stage==='returned'?who+'带回了一点心得':stage==='again'?'窗边多了一张小画':'老手艺派上了新用场',
      story:stage==='returned'?who+'也试了「'+idea.title+'」，这回亲口告诉了'+title(0)+'。':
      stage==='again'?title(0)+'又试了一次，把'+idea.feature+'夹在了窗边。':
      title(0)+'把和'+who+'聊过的做法用到了另一件作品上。'},
      'port:sill:'+stage+'.'+m.id,stage==='returned'?14:12)
  }
  // A brief return visit gets a few dated, clickable changes. A drawing,
  // its new roof light and the framing of one visit should not wind up as
  // three announcements for the very same thing.
  for(const q of cornerPages(w())){
    if(!q.done||q.done<=after)continue
    const v=customs[q.k]
    add({id:q.done,type:'corner',day:q.dayEnd,photo:'/art/corners/'+q.k+'.webp',
      title:title(q.a)+'和'+title(q.b)+'第三次碰头',
      story:'「'+v.name+'」做好了。'+(q.readerEvent?title(q.guest)+'还特地停下来看了。':'看看这三回各做了什么。')},
      'port:corner:'+q.id,q.a===0||q.b===0?12:9)
  }
  for(const p of allPlants(w())){
    if(!p.flower||p.flower<=after)continue
    add({id:p.flower,type:'paperBloom',day:p.opened,photo:'/art/bloom/'+p.k+'.webp',
      title:episodes[p.k].where+'的'+plants[p.k].name+'开了',
      story:title(p.a)+'和'+title(p.b)+'一起折的纸种。'+(p.seen? '后来还有人读到了落款。':p.end?'一片纸瓣留在了花册。':'还在路边，可以去看看。')},
      'port:petal:'+p.id,p.a===0||p.b===0?12:8)
  }
  for(const q of lettersOf(w()))add({id:q.id,type:'nightMail',day:q.day,photo:'/art/night/'+q.shape+'.webp',
       title:messengers[q.shape].name+'来取夜信',story:q.route.map(t=>title(t.by)).join('、')+'的灯在广场上空连成一线。'},
       'port:nightDesk:'+q.id,q.watchers.includes(0)?16:13)
  const issues=Object.values(w().windows?.displays||{})
  for(const q of issues){
    if(q.sketch)used.add(q.sketch)
    add({id:q.id,type:'window',day:q.hung,photo:'/art/window/'+q.shop+'.webp',
      title:ateliers[q.shop].name+'换了新灯',story:title(q.by)+'画的「'+q.title+'」，由'+signature(q)+'挂上屋顶。'},
      'port:window:'+q.shop+'.'+q.post,q.by===0?11:8)
  }
  if(c){
    for(const trip of [c.trip,...c.routes]){
      if(!trip?.open)continue
      const a=episodes[trip.k]
      const group=trip.group.map(title).join('、')
      const shared=trip.after&&trip.reader===0
      if(trip.open>after){used.add(trip.back);if(trip.reader!==0)used.add(trip.after)}
      add({id:shared?trip.after:trip.open,type:'outing',day:trip.day,photo:'/art/field/'+trip.k+'.webp',
        title:shared?title(0)+'读到一页郊游手记':group+'去了'+a.where,
        story:shared?title(trip.carrier)+'说起了'+a.title+'。':trip.back?title(trip.carrier)+'把'+a.token+'带回来了。':'一起看了'+a.title+'。'},
        'port:outings:'+trip.open,trip.group.includes(0)||shared?10:7)
    }
    for(const r of c.recent){
      if(r.a&&r.b||!['thanks','repair'].includes(r.type))continue
      const pair=title(0)+'和'+title(r.a||r.b)
      add({id:r.id,type:'bond',day:r.day,title:pair+(r.type==='repair'?'把话说开了':'又见面了'),
        story:r.type==='repair'?'那次没见成，后来又有了机会。':'上一次有人伸了手，这一次记得还那份人情。'},'port:clan:0.'+(r.a||r.b),10)
    }
  }
  for (const a of t.work) {
    if (a.told)
      add(
        {
          id: a.told.id,
          day: a.told.day,
          type: 'trail',
          title: title(a.told.by) + '有话带给' + title(0),
          story: '「' + a.title + '」用来做了' + a.use.as + '。'
        },
        'port:stroll:' + a.id,
        12,
        a
      )
    else
      add(
        {
          id: a.id,
          day: a.day,
          type: 'trail',
          title: '留下了一张「' + a.title + '」',
          story: '去看看画里的细节是从哪里来的。'
        },
        'port:art:' + a.id,
        8,
        a
      )
  }
  for (const v of w().identity.wishes)
    if (v.status === 'open')
      add({id: v.id, day: v.day, type: 'wish', title: '想试一身新打扮', story: v.voice}, 'port:fit:' + v.look, 11)
  for (const v of t.notes) add(v, null, ['revisit', 'answer', 'echo', 'trial'].includes(v.type) ? 8 : 6)
  for (const v of [...w().highlights, ...w().lastHero]) {
    if (!v.actors.includes(0)) continue
    add(v, null, v.weight || 2)
  }
  return list
    .sort((a, b) => b.rank - a.rank || b.id - a.id)
    .filter(a => !types.has(a.type) && types.add(a.type))
    .slice(0, 3)
    .sort((a, b) => a.id - b.id)
}
function updateVisit() {
  if (!s.data?.run) return
  const run = s.data.run,
    q = w()
  if (current !== run) {
    current = run
    bookmark = read()[run]
    news = null
    offered = null
    if (!bookmark && lab() && q.day > 5) offered = q.tide.work.findLast(a => a.told)
    else if (bookmark && q.tick > bookmark.tick && q.eid > bookmark.eid) {
      const rows = entries(bookmark.eid)
      if (rows.length) news = {rows, from: bookmark.day}
    }
  }
  if (!document.hidden) mark(run, {eid: q.eid, day: q.day, tick: q.tick})
}
function arrive() {
  if (!s.data || s.data.behind || document.hidden || lab() || !current || s.data.run !== current) return
  const latest = read()[current]
  if (latest && w().tick > latest.tick && w().eid > latest.eid) {
    const rows = entries(latest.eid)
    if (rows.length) news = {rows, from: latest.day}
  }
}
let wasAway = false
document.addEventListener('visibilitychange', () => {
  if (document.hidden) wasAway = true
})
export function resume() {
  // Wait for the last catch-up chunk before setting a bookmark.
  if(s.data?.behind)return
  if (wasAway && !document.hidden) {
    arrive()
    wasAway = false
  }
  updateVisit()
}
export function teaser() {
  if (!news && !offered) return serialNotice()
  const q = offered
  const label = q
    ? title(q.told.by) + '把画带去了哪儿？'
    : '你离开后的' + ['', '一', '两', '三'][news.rows.length] + '件事'
  return `<div class="portInvite"><button data-a="port:${q ? 'stroll:' + q.id : 'return'}">${q ? '<img src="' + stampURL(q.pattern) + '" alt="">' : I('mail', 18)}<span>${e(label)}</span>${I('right', 14)}</button><button data-a="port:notnow" aria-label="收起提示">${I('close', 14)}</button></div>`
}
function dismiss() {
  news = offered = null
  $('#helm .portInvite')?.remove()
}
function summary() {
  if (!news) return
  const {rows, from} = news
  dismiss()
  openDialog(
    '这阵子，镇上有些小事',
    `<div class="stack stories"><div class="inkTip">${sprite(0, 73)}<div><small>第 ${from} 天到第 ${w().day} 天</small><h3>${e(title(0))}这会儿在${e(place(w().people[0].place))}</h3><p>${e(w().people[0].doing)}</p></div></div>
 ${rows.map(q => `<button class="driftLine" data-a="${q.href}"><span class="driftMark">${q.photo?'<img src="'+q.photo+'" class="streetThumb" width="56" height="48" alt="">':q.art ? '<img class="sealPic" width="48" src="' + stampURL(q.art.pattern) + '" alt="">' : I(q.type === 'wish' ? 'stars' : 'shelf', 21)}</span><span><b>${e(q.title)}</b><small>${e(q.story || '翻开那一天')}</small></span>${I('right', 14)}</button>`).join('')}
 <div class="actions">${btn('port:follow:0', '跟着它看一会儿', 'focus', 'btn primary') + link('port:trail', '更多近况')+laterLink()}</div></div>`
  )
}
async function panels(art) {
  const ids = art.visits ? [...art.visits.map(t=>t.id),art.readerEvent].filter(Boolean) : [art.trial, art.id, art.borrow?.id, art.use?.id, art.told?.id].filter(Boolean)
  const list = await Promise.all(
    ids.map(async id => {
      try {
        const q = await query('scene', {id})
        const recorded=art.visits?.find(t=>t.id===id)
        return {art,tz:w().tz,event:q.event,frame:q.frames.find(m=>m.tick===q.event.tick)||(recorded?{sky:recorded.sky}:null)}
      } catch {
        return null
      }
    })
  )
  return list.filter(q => q?.event?.actors?.length && q.event.place && q.event.story)
}
const scenes = {trial: '最早的念头', print: '第一张图样', copy: '借走的拓片', adopt: '新去处', echo: '后来的回音'}
const small = (a, t, i) => btn(a, t, i, 'memoryButton')
export function storyHUD() {
  if (!story) return ''
  const {art, parts, n} = story,
    p = parts[n],
    v = p.event,
    done = n === parts.length - 1
  const names = (p.cast|| (art.told?.post && v.type === 'echo' ? [0] : v.actors)).map(title).join('、')
  return `<div class="sceneBadge">${I('movie', 16)}<b>三维回忆</b>　${e(art.title)}</div>
 <div class="memoryTools">${small('event:' + v.id, '当天记录', 'shelf') + small('port:snapshot', '拍照', 'photo') + small('port:end', '回小镇', 'close')}</div>
 <article class="storyCard" aria-live="polite">
  <div class="chapterTab"><span>${n + 1} / ${parts.length}　${e(p.stamp?(v.type==='miss'?'独自等候':p.stamp.label):v.scenelet?(chapters[v.scenelet.n]||'后来经过的人'):(scenes[v.type] || '记得这一天'))}</span><small>第 ${v.day} 天　${e(hm(v.at))}　·　${e(lookouts[v.place]?.[1]||place(v.place))}</small></div>
  <div class="chapterMain"><div class="chapterFace">${p.cast ? sprite(p.cast[0],62) : v.scenelet ? sprite(v.scenelet.reply??v.actors[0],62) : v.type === 'trial' ? sprite(0, 69) : '<img src="' + stampURL(art.pattern) + '" width="69" height="69" alt="' + e(art.title) + '">'}</div>
   <div><h3>${e(v.title)}</h3><p>${e(v.story)}</p></div>
  </div>
  <div class="chapterRow">
   ${btn('port:chapter:prev', n ? '上一幕' : '返回', 'left', 'memoryPrev')}
   <div class="chapterDots">${parts.map((x, i) => `<button class="${i === n ? 'chosen' : ''}" aria-label="第 ${i + 1} 幕" data-a="port:chapter:${i}"><i></i></button>`).join('')}</div>
   ${btn('port:chapter:next', done ? (art.serial?'回到书页':art.visits?'翻看记录':'打开图样') : '下一幕', done ? (art.serial||art.visits?'shelf':'pen') : 'right', 'memoryNext')}
  </div>
 </article><div class="chapterFoot">${e(names)}　·　根据当天记录重演</div>`
}
export function endMemory() {
  story = null
  token++
  if (display) {
    $('#memoryScene').replaceChildren()
    display = null
  }
}
export const memoryActions = new Set(['duet','stroll', 'return', 'notnow', 'chapter', 'end'])
export async function remember(arg, v, api) {
  const {pause, respond, go, camera} = api
  if (arg === 'notnow') return dismiss()
  if (arg === 'return') return summary()
  if (arg === 'end') {
    endMemory()
    return camera('reset')
  }
  pause()
  if(arg==='playPair'){
    if(!v?.parts?.length)return
    ++token
    close()
    if(s.page!=='port')await go('port')
    story={parts:v.parts,art:v.art,n:0}
  }else if (arg==='stroll'||arg==='duet') {
    const q=arg==='duet'?findCorner(w(),v):null
    if(arg==='duet'&&!q)return toast('这段往事已经收起来了。')
    const art=q?{...q,title:customs[q.k].name}:w().tide.work.find(a => a.id === Number(v))
    if (!art) return toast('这张画已经收进旧册了。')
    if(q&&!q.visits.length)return toast('等他们第一次都能到场，就能重看当时的故事。')
    const nonce = ++token,
      run = s.data.run,
      page = s.page
    const parts = await panels(art)
    if (nonce !== token || s.data.run !== run || page !== s.page) return
    if (parts.length < 1) return toast('这段回忆暂时没有找到。')
    dismiss()
    close()
    if (s.page !== 'port') await go('port')
    story = {parts, art, n: 0}
  } else {
    if (!story) return
    const n = v === 'next' ? story.n + 1 : v === 'prev' ? story.n - 1 : Number(v)
    if (n === story.parts.length) {
      const id = story.art.serial||story.art.id,kind=story.art.serial?'later':story.art.visits?'corner':'art'
      endMemory()
      camera('reset')
      return respond('port:'+kind+':' + id)
    }
    if (n < 0 || !story.parts[n]) {
      endMemory()
      return camera('reset')
    }
    story.n = n
  }
  display = story.parts[story.n]
  camera('memory', display)
}
