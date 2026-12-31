import {windDock,lookUp} from './windbook.js'
import {cueAt,soundsOn} from './foley.js'
import {notice,eventTitle,clip,turnPage,personalPages,restToday,quietDay} from './ribbon.js'
import {tabFor,tabTitle} from './pencil-tab.js'
import {stamp as stampNote} from './etchings.js'
import {onShore,shoreHUD,shoreLabel,coastModes,coastAction,coastPulse} from './housebook.js'
import {inletModes,inletAction,airHUD} from './inlets.js'
import {nightAction,nightFilm,nightPulse,postModes} from './nightdesk.js'
import {partners} from './conversations.js'
import {skyAction,skyModes} from './skybook.js'
import {socialAction,socialModes} from './relations.js'
import {letterAction,letterModes} from './letters.js'
import {ateliers} from './shopbook.js'
import {cornerModes,cornerAction,byHouse} from './cornerbook.js'
import {customs,oldSpot,inWindow,cornerPages} from './traditions.js'
import {bloomAction,bloomModes} from './bloom.js'
import {plants,activePlants} from './paperplants.js'
import {singingAt,episodes} from './almanac.js'
import {fieldbook,fieldHUD,pulseField} from './fieldbook.js'
import {director} from './roam.js'
import {workers, role} from './guild.js'
import {
  isShift,
  shiftSummary,
  shiftTools,
  promenade,
  streetCommands,
  refreshStreet,
  stockView
} from './promenade.js'
import {wilds,lookouts} from './ranges.js'
import {districts as townAreas, quarters, outposts, regionPlaces, regionOf, outNames, openAt} from './districts.js'
import {baseYard, yardHUD, yardAction, yardModes} from './yard.js'
import {teaser, resume, endMemory, remember, storyHUD, memoryActions} from './pages.js'
import {models} from './fitting.js'
import {fashion, fashionModes, outfitHUD} from './dresser.js'
import {waterAction, waterModes} from './fishbook.js'
import {serialModes,serialAction} from './serials.js'
import {outside} from './lived.js'
import {furnishings, enterBy, info} from './cabin.js'
import {stories, routes} from './stories.js'
import {
  s,
  w,
  D,
  lab,
  $,
  I,
  e,
  md,
  hm,
  sprite,
  title,
  place as coreName,
  where,
  pending,
  btn,
  link,
  openDialog,
  close,
  toast,
  night,
  today
} from '../town/ui.js'
import {profile} from '../town/atlas.js'
let gardenBook = null, landing = '', printNumber=0
let drawChart = null
let view,
  loading,
  attached = false,
  fail = false,
  err = '',
  last = null,
  photo = null

let act, respond, pause, go, refresh
const places = {
  home: 'home',
  oven: 'bread',
  square: 'bag',
  garden: 'leaf',
  mill: 'gear',
  post: 'mail',
  tower: 'stars',
  dock: 'wind'
}
const districts={...townAreas,...wilds}
const pointKeys=k=>Object.keys(lookouts).filter(q=>lookouts[q][0]===k)
const place = k => k==='gardens'?'游园与街区':lookouts[k]?.[1]||outNames[k] || districts[k]?.name || coreName(k)
const symbols = {gardens:'stars',marsh:'moon',plain:'wind',dune:'stars',glacier:'moon',barley: 'bread', west: 'leaf', north: 'wind', east: 'flag', south: 'home', center: 'map'}
const nowHour = () => new Date(w().at + w().tz * 60000).getUTCHours()
const mininav = [
  ['port:map', '地图', 'map'],
  ['port:gardens', '游园', 'stars'],
  ['port:street', '街上', 'flag'],
  ['roster', '居民', 'people'],
  ['port:trail', '近况', 'shelf'],
  ['port:studio', '作品', 'pen'],
  ['goto:wishes', '愿望', 'wish'],
  ['post:letter', '寄信', 'mail']
]
const extra = {
  photo: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  walk: 'M16 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 13l1-4 5-1 3 4h3m-6-4-2 7-5 6m6-7 4 2 1 5',
  sound: 'M11 4 6 9H3v6h3l5 5zM15 8q4 4 0 8m3-11q7 7 0 14',
  hush: 'M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6',
  glass: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zm-6-4-3 6-5 2 3-6z',
  time: 'M4 12a8 8 0 1 0 8-8c-5 0-7 3-8 6m0-6v6h6m2-3v5l3 2'
}
const icon = (k, n = 18) =>
  extra[k]
    ? `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${extra[k]}"/></svg>`
    : I(k, n)
const control = (a, txt, k, style = '', label = false, n = 19) =>
  `<button class="hc ${style}" type="button" data-a="${e(a)}" aria-label="${e(txt)}" title="${e(txt)}">${icon(k, n)}${label ? ' <span>' + e(txt) + '</span>' : ''}</button>`
const shortcut = (a, t, k) =>
  `<button class="portTile" data-a="${a}">${icon(k, 21)}<span>${e(t)}</span>${icon('right', 16)}</button>`
const mapIcon = key => places[key] || symbols[regionOf(key)] || 'pin'
export function portBindings(api) {
  ;({act, respond, pause, go, refresh} = api)
}
const stroll = director()
export function portHide() {
  stopTour()
  view?.hide()
  attached = false
  $('#harbor').hidden = true
  document.body.classList.remove('atPort')
  sound?.mute(true)
}
function skeleton() {
  const root = $('#harbor')
  root.innerHTML = `<canvas class="portCanvas" aria-label="可旋转的小镇。可按 W A S D 移动，F 跟随小满，V 散步，R 回到全景" tabindex="0"></canvas>
 <div class="portPins"></div><div class="portShade"></div><div class="byEar" hidden><div><b></b><span></span></div></div>
 <div id="deckTop" class="portStrip"></div><div class="portView" id="helm"></div>
 <div class="portBottom"><div id="portFocus"></div><div id="portNav"></div><div id="portTools"></div></div>
 <div id="streetLead"></div><div id="freight"></div><div id="memoryScene"></div><div id="portGuide"></div><div class="hudReturn">${control('port:clean', '恢复界面', 'eye', 'opaque', true)}${control('port:snapshot', '拍照', 'photo', 'opaque')}</div>
 <div id="windRose"></div><div id="shoreDock"></div><div id="fieldDock"></div><div id="roaming" hidden></div><div id="portLoad"><img src="/town/moon.svg" width="72" height="72" alt=""><b>沿着河岸，走进洄水镇</b><i></i></div>`
}
function notify(a) {
  switch (a.type) {
    case 'pulse':
      if (attached && last) {
        if (stroll.active) tourTick()
        const street = view.street()
        if (sound?.on) sound.pulse(last, street)
        refreshStreet(last, street)
        pulseField(last,street)
        coastPulse(last,view)
        if(last.lens==='flight')nightPulse(view.state().nightPost)
        if (drawChart) drawChart(street, last)
      }
      break
    case 'view':
      last = a
      if (attached) paintHUD()
      break
    case 'action':
      respond(a.action).catch(error => toast(error.message))
      break
    case 'pick':
      respond('port:select:' + a.key).catch(error => toast(error.message))
      break
    case 'photo': {
      if(a.ticket){
        const seq=++printNumber
        import('./rideprint.js').then(m=>m.printTicket(a.blob,a.ticket)).then(print=>{
          if(seq!==printNumber||!attached||last?.lens!=='ride')return
          if(photo)URL.revokeObjectURL(photo)
          photo=URL.createObjectURL(print)
          openDialog('今天的游园票',
            `<div class="stack"><img class="portImage" src="${photo}" alt="${e(a.ticket.park)}，和${e(a.ticket.companion)}在${e(a.ticket.title)}上的纪念票"><div class="actions end"><a class="btn primary" href="${photo}" download="洄水镇-第${a.ticket.day}天-${e(a.ticket.title)}-${a.ticket.no}.png">${I('download')}保存纪念票</a></div></div>`)
        }).catch(()=>toast('车票没有印好，请再试一次。'))
        break
      }
      printNumber++
      if (photo) URL.revokeObjectURL(photo)
      photo = URL.createObjectURL(a.blob)
      openDialog(
        '刚刚拍下的风景',
        `<div class="stack"><img class="portImage" src="${photo}" alt="刚刚的三维小镇场景"><div class="actions end"><a class="btn primary" href="${photo}" download="洄水镇-第${w().day}天-${hm().replace(':', '')}分.png">${I('download')}保存到本机</a></div></div>`
      )
      break
    }
    case 'note':
      toast(a.text)
      break
    case 'lost':
      errorPage('浏览器暂时失去图形加速。')
      break
    case 'recover':
      fail = false
      $('#portLoad').hidden = true
      if (attached) portPaint()
      break
  }
}
function errorPage(message) {
  fail = true
  err = message
  const el = $('#portLoad')
  el.hidden = false
  el.innerHTML = `<img src="/town/moon.svg" width="61" alt=""><h2>${e(message)}</h2><p>可以继续使用手绘地图，所有人的生活照常进行。</p><div class="actions">${btn('goto:town', '打开手绘地图', 'map', 'btn primary') + btn('port:retry', '重新加载', 'redo', 'btn lineButton')}</div>`
}
async function init() {
  try {
    const {createScene} = await import('./scene.js')
    gardenBook = await import('./gardenbook.js')
    landing = new URLSearchParams(location.search).get('spot')||''
    view = createScene($('.portCanvas'),notify,title,null,gardenBook.preferredLand())
    $('#portLoad').hidden = true
  } catch (error) {
    console.error(error)
    errorPage('暂时无法打开三维场景')
  }
}
export async function portPaint({skip = false} = {}) {
  const here = $('#harbor')
  if (!$('.portCanvas')) {
    skeleton()
    tourBindings()
  }
  document.body.classList.add('atPort')
  $('#app').innerHTML = ''
  here.hidden = false
  attached = true
  document.title = where().name + ' · 三维漫游 · 聚形域'
  if (!loading) loading = init()
  await loading
  if (!attached) return
  if (fail) return errorPage(err)
  resume()
  view.sync(s.data, {
    baseYard: baseYard(),
    reduced: s.muting || matchMedia('(prefers-reduced-motion:reduce)').matches,
    play: s.playing,
    speed: s.speed,
    skip
  })
  if(landing){
    const owed=landing
    landing=''
    if(owed==='tram'){
       const q=new URLSearchParams(location.search)
       view.command('cab',q.get('car')==='1'?1:0)
       if(q.get('inside')==='1')view.command('saloon')
    }
    else if(owed==='vane')view.command('vane')
    else if(owed==='windbook'){
       const page=new URLSearchParams(location.search).get('page')||'start'
       portAction('windPage',page).catch(err=>toast(err.message))
    }else if(owed==='sill'||owed==='notes'){
      const q=new URLSearchParams(location.search)
      const show=owed==='sill'?'read.'+(q.get('book')||'river')+'.'+(q.get('side')==='1'?1:0)+'.'+(q.get('page')||'meet'):q.get('entry')||''
      portAction('sill',show).catch(err=>toast(err.message))
    }else if(/^room-(?:[0-9]|1[01])(?:-(?:pane|case))?$/.test(owed)){
      const [,who,pane]=owed.split('-')
      view.command('studio',who+(pane?'.'+pane:''))
    }else if(owed==='park-tour'){
      last=view.state()
      tourAction('parkTour','belfry')
    }else if(owed==='atlas')view.command('atlas')
    else if(owed==='station'||owed==='storybox')portAction(owed==='station'?'station':'storyBox',new URLSearchParams(location.search).get('sample')||'swell').catch(err=>toast(err.message))
    else if(owed==='studio')gardenBook.gardenAction('shelf',null,view).catch(err=>toast(err.message))
    else if(owed==='miniature')gardenBook.gardenAction('miniature',null,view).catch(err=>toast(err.message))
    else if(owed==='gardens')gardenBook.gardenAction('gardens',null,view)
    else if(owed.startsWith('ride-')&&Object.hasOwn(lookouts,owed.slice(5)))view.command('ride',owed.slice(5))
    else if(Object.hasOwn(lookouts,owed))view.command('look',owed)
  }
  last = view.state()
  const nodes = $('.portPins')
  nodes.innerHTML =
    Object.keys({...places, ...outNames})
      .map(
        k =>
          `<button hidden data-location="${k}" data-a="port:site:${k}">${icon(mapIcon(k), 14)} ${e(place(k))}</button>`
      )
      .join('') +
    w()
      .people.map(
        p =>
          `<button hidden class="actorLabel ${p.id === 0 ? 'ownerLabel' : ''}" data-location="p${p.id}" data-a="port:follow:${p.id}">${p.action === 'sleep' ? icon('moon', 13) : p.id === 0 ? icon('star', 13) : ''}${e(title(p.id))}${p.action === 'sleep' ? ' · 休息中' : ''}</button>`
      )
      .join('')
  nodes.innerHTML += Object.keys(lookouts).map(k=>'<button hidden data-location="'+k+'" data-a="port:look:'+k+'">'+icon(symbols[lookouts[k][0]],14)+' '+place(k)+'</button>').join('')
  nodes.innerHTML += workers
    .map(
      j =>
        `<button hidden class="actorLabel" data-location="p${j.id}" data-a="port:follow:${j.id}">${e(j.name)}</button>`
    )
    .join('')
  view.labels([...nodes.children])
  paintHUD()
  sound?.mute(false)
  sound?.sky(w().sky, night())
}
function sleeve(){
  const run=s.data.run,world=w(),pinned=clip(world,run)
  const show=!s.data.behind&&(last.lens==='pan'||last.lens==='follow')&&!last.pocket
  const cue=show&&notice(world,run)
  const note=cue&&eventTitle(cue,D())
  const pin=pinned?' onClip':''
  const btn=control('port:sill','窗边手记','bookmark','wbBookmark'+pin,false,18)
    .replace('</button>','<span>手记</span></button>')
  // Share the existing quiet corner. Keep the window journal's explicit
  // bookmark first, and respect the same daily dismissal for either sheet.
  const tab=show&&!pinned&&!quietDay(world,run)&&tabFor(world,run)
  if(tab?.fresh)return btn+`<span class="wbSlip onClip"><button type="button" data-a="pencil:${tab.page.id}">${I('pen',17)}<small>有下文了</small><b>${e(tabTitle(tab.page,D()))}</b>${I('right',13)}</button><button type="button" data-a="port:hushTab" aria-label="今天收起纸条" title="今天收起纸条">${I('close',14)}</button></span>`
  if(!note)return btn
  const day=cue.at.day===world.day?'今天':cue.at.day===world.day-1?'昨天':'第 '+cue.at.day+' 天'
  return btn+`<span class="wbSlip${pin}"><button type="button" data-a="port:glance:${cue.at.id}" aria-label="窗边手记，${day}，${e(note)}">${stampNote(cue.m)}<small>${day}</small><b>${e(note)}</b>${I('right',13)}</button><button type="button" data-a="port:hushSlip:${cue.at.id}" aria-label="今天收起纸条" title="今天收起纸条">${I('close',14)}</button></span>`
}
export function paperChanged(){
  const el=$('#portFocus')
  if(el?.querySelector('.wbBookmark')&&w()&&last&&!last.pocket)el.innerHTML=selectSummary()
}
function selectSummary() {
  if(last.lens==='vane')return control('port:site:home','回到月牙巷','home')
  if(last.lens==='drift')return airHUD(last,control)
  if(last.lens==='keepsake'&&oldSpot(w(),last.focus)){
    const k=last.focus,q=oldSpot(w(),k)
    return `<button class="portFocusIn" data-a="port:corner:${q.id}"><span class="hlPortrait lampAvatar"><img src="/art/corners/${k}.webp" alt=""></span><span class="portWho"><strong>${customs[k].name} ${I('right',13)}</strong><small>${e(title(q.a))} 和 ${e(title(q.b))} · 三次赴约</small></span></button>`+control('port:corners','老地方','movie','solid')
  }
  if(last.lens==='plant'&&w().gardens?.plots[last.focus]){
    const k=last.focus,q=w().gardens.plots[k]
    return `<button class="portFocusIn" data-a="port:petal:${q.id}"><span class="hlPortrait lampAvatar"><img src="/art/${q.flower?'bloom':'field'}/${k}.webp" alt=""></span><span class="portWho"><strong>${q.flower?plants[k].name:'发芽的纸种'} ${I('right',13)}</strong><small>${e(title(q.a))} 和 ${e(title(q.b))} · ${q.flower?'第 '+q.opened+' 天开花':'正在等待花期'}</small></span></button>`+control('port:buds','纸上开花','leaf','solid')
  }
  if(last.lens==='window'&&w().windows?.displays[last.focus]){
    const k=last.focus,q=w().windows.displays[k]
    return `<button class="portFocusIn" data-a="port:window:${k}.${q.post}"><span class="hlPortrait lampAvatar"><img src="/art/window/${k}.webp" alt=""></span><span class="portWho"><strong>${e(q.title)} ${I('right',13)}</strong><small>${e(title(q.by))} 画稿 · ${role(q.writer).name} 和 ${role(q.partner).name} 制灯</small></span></button>`+control('port:socialTab:windows','橱窗来信','mail','solid')
  }
  if (last.lens === 'follow' && isShift(last.watch)) return shiftSummary(view.street(), last.watch)
  if(last.riding){
    const r=last.riding
    return `<button class="portFocusIn" data-a="port:seat" aria-label="换一位同行的小乘客"><span class="hlPortrait">${icon('stars',26)}</span><span class="portWho"><strong>${e(r.title)} · ${r.no} 号 ${I('right',13)}</strong><small>和${r.companion}同行　·　换个伴</small></span></button>`+
      control('port:ashore','回到站台','close','solid')
  }
  if (last.lens === 'look'||(last.lens==='walk'&&lookouts[last.focus])) {
    const [k,title]=lookouts[last.focus]
    const grow=view.grounds()?.growth(last.focus)
    if(last.lens==='walk'&&!last.heading&&rideName(last.focus)){
      return `<button class="portFocusIn" data-a="port:ride:${e(last.focus)}"><span class="hlPortrait">${icon('stars',26)}</span><span class="portWho"><strong>坐${rideName(last.focus)} ${I('right',13)}</strong><small>${e(title)} · 一起兜风</small></span></button>`
    }
    if(grow)return '<button class="portFocusIn" data-a="port:gardens"><span class="hlPortrait">'+icon('stars',28)+'</span><span class="portWho"><strong>'+e(title)+' '+I('right',13)+'</strong><small>'+e(grow.caption)+'</small></span></button>'+control('port:shelf:'+(grow.flight?last.focus:last.focus.slice(6)),'打开造物架','glass','solid')
    return '<button class="portFocusIn" data-a="port:area:'+k+'"><span class="hlPortrait">'+icon(symbols[k],29)+'</span><span class="portWho"><strong>'+title+' '+I('right',13)+'</strong><small>'+place(k)+'</small></span></button>'+control('port:area:'+k,'附近有什么','map','solid')
  }
  if (last.lens === 'district') {
    const a = last.focus
    return (
      '<button class="portFocusIn" data-a="port:area:' +
      a +
      '"><span class="hlPortrait">' +
      icon(symbols[a], 29) +
      '</span><span class="portWho"><strong>' +
      e(place(a)) +
      ' ' +
      I('right', 13) +
      '</strong><small>' +
      e(districts[a].short) +
      '</small></span></button>' +
      control('port:area:' + a, '附近有什么', 'map', 'solid')
    )
  }
  if (last.lens === 'site' && outposts[last.focus]) {
    const k = last.focus
    return (
      '<button class="portFocusIn" data-a="port:outpost:' +
      k +
      '"><span class="hlPortrait">' +
      icon(mapIcon(k), 28) +
      '</span><span class="portWho"><strong>' +
      e(place(k)) +
      ' ' +
      I('right', 13) +
      '</strong><small>' +
      place(regionOf(k)) +
      ' · ' +
      (openAt(k, nowHour()) ? '开着门' : '已打烊') +
      '</small></span></button>' +
      control('port:outpost:' + k, '看看这里', 'right', 'solid')
    )
  }
  if (last.lens === 'site') {
    const k = last.focus,
      at = w().people.filter(t => t.place === k),
      station = w().stations[k]
    return `<button data-a="port:details:${k}" class="portFocusIn"><span class="hlPortrait">${icon(mapIcon(k), 32)}</span><span class="portWho"><strong>${e(place(k))} ${I('right', 13)}</strong><small>${
      at.length
        ? at
            .slice(0, 2)
            .map(p => e(title(p.id)))
            .join('、') +
          (at.length > 2 ? ' 等 ' + at.length + ' 人' : '') +
          '在这里'
        : '现在没人'
    }${D().places[k].slots ? ' · ' + e(station.why) : ''}</small></span></button>${control('port:action:' + k, '看看这里', 'right', 'solid')}`
  }
  if(last.lens==='walk'&&w().estates?.lands[last.focus]&&!last.heading){
    const k=last.focus
    return `<button class="portFocusIn" data-a="port:bank:${k}"><span class="hlPortrait">${icon('home',28)}</span><span class="portWho"><strong>到达 ${e(place(k))} ${I('right',13)}</strong><small>点这里看新岸 · 散步可以继续</small></span></button>`+control('port:deed:'+k,'看这里的来历','shelf','solid')
  }
  if (last.lens === 'walk') {
    return `<button class="portFocusIn" data-a="port:${last.focus ? 'site:' + last.focus : 'map'}"><span class="hlPortrait">${icon('walk', 29)}</span><span class="portWho"><strong>${last.heading ? '走去 ' + e(place(last.heading)) : last.focus ? '到达 ' + e(place(last.focus)) : '自由散步'} ${I('right', 13)}</strong><small>${last.heading ? '按方向键或点地面可以改道' : '点地面走近 · 拖动转向'}</small></span></button>`
  }
  const i = last.lens === 'follow' ? last.watch : 0,
    p = w().people[i],
    buddy = last.lens==='follow' && partners(w()).get(i)
  return `<button class="portFocusIn" data-a="port:${last.lens === 'follow' ? 'details:p' : 'follow:'}${i}" title="${last.lens === 'follow' ? '看看它在想什么' : '跟随它'}"><span class="hlPortrait">${sprite(i, 56)}</span>
 <span class="portWho"><strong>${e(title(i))}${buddy?'和'+e(title(buddy.who)):''} <em>${e(place(p.place))}</em> ${I('right', 13)}</strong><small>${e(p.doing)}</small></span></button>${i===0?sleeve():''}${control('chat:' + i, '和' + title(i) + '聊聊', 'chat', 'solid', false, 21)}`
}
export function clockHUD() {
  if (last?.lens === 'yard' && !last.pocket) return
  if (!attached || !last || !w() || !$('#deckTop')) return
  const sky = w().sky,
    mode = lab()
  $('#deckTop').innerHTML = `<div class="portLeft">
   <button type="button" class="portClock" data-a="${mode ? 'post:weather' : 'weatherDialog'}" title="${mode ? '切换天气' : '管理天气'}">
   <span class="portEmblem"><img src="/town/moon.svg" alt=""></span>
   <span><b>${e(where().name)} <i>第 ${w().day} 天</i></b>
   <small>${md()} ${today()} <u></u> ${icon(night() && sky === 'clear' ? 'moon' : sky, 16)} ${D().skyNames[sky]}</small></span></button>
   <div class="portTime"><button data-a="mode" class="portMode" title="切换演练镇和日常镇">${mode ? '演练' : '日常'} ${icon('down', 13)}</button><strong>${hm()}</strong>
   ${mode ? control('play', s.playing ? '暂停' : '自动推进', s.playing ? 'pause' : 'play', 'hcPlay', false, 14) + `<button data-a="speed" class="hcSpeed" title="切换速度">${s.speed}×</button>` + control('port:time', '向后快进', 'next', '', false, 15) : control('lately', '近况', 'bookmark', 'hcLately', true, 15)}</div>
  </div>
  <div class="portRight">${!last.pocket ? control('port:houses','筑屋','home','round roofsEntry',true) + control('port:inbox','来物','mail','round exteriorNav',true) + control('port:events','奇遇','stars','round fieldEntry',true) + control('port:roam', '漫游', 'path', 'round roamEntry', true) : ''}${last.pocket ? control('port:map', '地图', 'map', 'round', true) : control('port:walk', last.lens === 'walk' ? '退出散步' : '散步', 'walk', 'round ' + (last.lens === 'walk' ? 'on' : ''), true)}
  ${control('port:sound', sound?.on ? '关闭环境音' : '开启环境音', sound?.on ? 'sound' : 'hush', 'round')}
  ${control('port:photo', '相机和光线', 'photo', 'round')}
  ${control('port:menu', '小镇菜单', 'gear', 'round')}
  </div>`
}
function paintHUD() {
  if (view && last && w()) refreshStreet(last, view.street())
  const el = $('#harbor')
  if (!last || !el || !attached || !w()) return
  el.classList.toggle('clean', !!last.hudOff)
  el.classList.toggle('inPocket', !!last.pocket)
  el.classList.toggle('atRoof',last.lens==='vane'&&!last.pocket)
  const roofUI=$('#windRose'),wind=windDock(last)
  if(roofUI._page!==wind){roofUI.innerHTML=wind;roofUI._page=wind}
  el.classList.toggle('inShore',onShore(last))
  $('#shoreDock').innerHTML=shoreHUD(last)
  const inField=!last.pocket&&['happening','cab','lift','skiff'].includes(last.lens)
  el.classList.toggle('inField',inField)
  $('#fieldDock').innerHTML=inField?fieldHUD(last,view.street(),control):''
  const isYard = last.lens === 'yard' && !last.pocket
  el.classList.toggle('inYard', isYard)
  const isMemory = last.lens === 'memory'||last.lens==='flight'
  el.classList.toggle('inMemory', isMemory)
  if (isMemory) {
    $('#memoryScene').innerHTML = last.lens==='flight'?nightFilm(last.nightPost):storyHUD()
    return
  }
  endMemory()
  if($('#memoryScene .flyingFoot'))$('#memoryScene').replaceChildren()
  if (isYard) return yardHUD(control)
  clockHUD()
  if (last.pocket) return pocketHUD()
  pulseField(last,view.street())
  const note =
    last.nightOverride != null
      ? '退出取景预览'
      : last.lens === 'follow'
        ? '跟着 ' + (role(last.watch)?.name || title(last.watch))
        : last.lens === 'walk'
          ? last.heading
            ? '走去 ' + place(last.heading)
            : '访客视角'
          : onShore(last) ? shoreLabel(last)
          : last.lens==='drift' ? '天外来物 · 回忆'
          : last.lens==='keepsake' ? place(customs[last.focus].place)
          : last.lens==='plant' ? episodes[last.focus].where
          : last.lens==='window' ? ateliers[last.focus].name
          : last.lens === 'site' || last.lens === 'district'|| last.lens==='look'
            ? place(last.focus)
            : last.lens === 'atlas'
              ? '洄水群岛'
              : last.lens === 'bridge'
                ? '月牙桥'
                : null
  $('#portFocus').innerHTML = selectSummary()
  $('#portNav').innerHTML = mininav
    .map(([a, b, c]) =>
      control(a, b, c, a === 'goto:wishes' && pending()?.status === 'open' ? 'alertPin' : '', true, 22)
    )
    .join('')
  $('#portTools').innerHTML =
    control('port:labels', last.labeled ? '收起地名' : '显示地名', 'label', last.labeled ? 'on' : '') +
    control('port:reset', '回到全景', 'compass', 'homeCtl', false, 23) +
    control('port:zoom:0.8', '拉近', 'plus') +
    control('port:zoom:1.25', '拉远', 'minus')
  $('#helm').innerHTML = note
    ? `<button class="placechip" data-a="${last.nightOverride != null ? 'port:sky:auto' : 'port:reset'}">${icon('close', 14)} ${e(note)}</button>`
    : last.lens === 'pan'
      ? teaser()
      : ''
  $('#portGuide').innerHTML =
    last.lens === 'walk'
      ? `<div class="pad">${[
          [-1.57, 'left'],
          [3.14159, 'arrowup'],
          [0, 'down'],
          [1.57, 'right']
        ]
          .map(([k, c]) =>
            control(
              'port:step:' + k,
              {left: '向左走', right: '向右走', down: '后退', arrowup: '前进'}[c],
              c,
              'round'
            )
          )
          .join('')}</div>`
      : last.riding
        ? '<div class="followTools rideTools">'+
          control('port:outlook',last.riding.panorama?'看同伴':'看风景',last.riding.panorama?'people':'eye','round',true)+
          control('port:ticket','印车票','photo','round ridePrint',true)+
          control('port:ashore','下车','left','round',true)+'</div>'
      : last.lens === 'bridge'
        ? '<div class="followTools">' +
          control('port:pocket:pond', '去流光池', 'stars', 'round', true) +
          control('port:fishbook', '挂鱼灯', 'pen', 'round', true) +
          control(
            last.nightOverride == null ? 'port:sky:21' : 'port:sky:auto',
            last.nightOverride == null ? '看夜景' : '还原光线',
            'moon',
            'round',
            true
          ) +
          '</div>'
        : last.lens==='drift'?airTools(last.focus)
        : last.lens==='keepsake'?smallTools(last.focus)
        : last.lens==='plant'?flowerTools(last.focus)
        : last.lens==='window'?windowTools(last.focus)
        : last.lens === 'district'||last.lens==='look'
          ? districtActions(last.focus)
          : last.lens === 'site'
            ? siteActions(last.focus)
            : last.lens === 'follow' && isShift(last.watch)
              ? shiftTools(last.watch)
              : last.lens === 'follow'
                ? `<div class="followTools">${friendTool(last.watch)+control('port:tenancy:'+last.watch,'去它家','home','round',true)+control('port:details:p' + last.watch, '查看生活', 'heart', 'round', true) + control('thinking:' + last.watch, '在想什么', 'stars', 'round', true)}</div>`
                : ''
}
function airTools(key){
 const [id,i]=String(key).split('.').map(Number)
 return '<div class="followTools lampTools">'+
   (i?control('port:parcelView:'+id+'.'+(i-1),'上一幕','left','round',true):'')+
   control('port:relic:'+id,'流转簿','shelf','round',true)+
   control('port:inbox','今天收到的','mail','round',true)+'</div>'
}
function friendTool(i){
  const q=partners(w()).get(i)
  return q?control('port:clan:'+i+'.'+q.who,'两人的故事','network','round',true):''
}
function smallTools(k){
  const q=oldSpot(w(),k)
  if(!q)return ''
  return '<div class="followTools lampTools">'+control('port:duet:'+q.id,'重看故事','movie','round',true)+
    control('port:corner:'+q.id,'碰面记录','shelf','round',true)+
    (cornerPages(w()).filter(q=>inWindow(w(),q)).length>1?control('port:byWay:'+k,'下一件','next','round',true):'')+'</div>'
}
function flowerTools(k){
  const q=w().gardens?.plots[k]
  if(!q)return ''
  return '<div class="followTools lampTools">'+control('port:petal:'+q.id,'看落款','mail','round',true)+
    control('port:buds','花册','leaf','round',true)+
    (activePlants(w()).filter(a=>a.bud).length>1?control('port:flipBud:'+k,'下一朵','next','round',true):'')+'</div>'
}
function windowTools(k){
  const q=w().windows?.displays[k]
  if(!q)return ''
  return '<div class="followTools lampTools">'+control('port:window:'+k+'.'+q.post,'看这封信','mail','round',true)+
    control(last.nightOverride==null?'port:sky:21':'port:sky:auto',last.nightOverride==null?'看夜景':'还原光线','moon','round',true)+
    (Object.keys(w().windows.displays).length>1?control('port:turnLight:'+k,'看下一盏','next','round',true):'')+'</div>'
}
function rideName(area){return gardenBook?.onTheBill?.[view?.grounds()?.plots[area]?.feature]}
function districtActions(area) {
  const ride=rideName(area)
  if(view?.grounds()?.plots[area])return '<div class="followTools">'+(ride?control('port:ride:'+area,'坐'+ride,'stars','round ridePrint',true):'')+control('port:route:'+area,'沿路走去','walk','round',true)+control('port:gardens','游园图','map','round',true)+'</div>'
  if(lookouts[area])return '<div class="followTools">'+control('port:route:'+area,'走过去','walk','round',true)+control('port:area:'+lookouts[area][0],'逛一逛','map','round',true)+'</div>'
  return (
    '<div class="followTools">' +
    control('port:route:' + districts[area].stop, '沿路走去', 'walk', 'round', true) +
    control('port:area:' + area, '逛一逛', 'map', 'round', true) +
    '</div>'
  )
}
function districtDialog(area) {
  if (!districts[area]) return
  const walk = last.lens === 'walk' && !last.pocket
  openDialog(
    place(area),
    '<div class="stack"><div class="portLinks">' +
      (wilds[area]?pointKeys(area):area === 'center' ? Object.keys(places) : regionPlaces(area))
        .map(k => shortcut('port:' + (walk ? 'route:' : wilds[area]?'look:':'site:') + k, place(k), symbols[area]))
        .join('') +
      '</div><div class="actions">' +
      (area==='marsh'?link('port:skiff:0','坐莲叶船','moon'):area==='plain'?link('port:cab:0','跟着电车','flag'):area==='glacier'?link('port:lift:0','坐缆车','wind'):'')+
      (wilds[area]?link('port:events','试演奇遇','stars'):'')+
      link('port:district:' + area, '看这一带', 'focus') +
      link('port:map', '去别处', 'map') +
      '</div></div>'
  )
}
function outpostPage(key) {
  const [area, name, , , , , , , a, b, info] = outposts[key]
  openDialog(
    name,
    '<div class="stack"><p>' +
      place(area) +
      ' · ' +
      (a === 0 && b === 24 ? '全天' : a + ' 时至 ' + b + ' 时') +
      '</p><p>' +
      e(info) +
      '</p>' +
      stockView(key, view.street()) +
      '<div class="actions">' +
      btn('port:route:' + key, '从这里走过去', 'walk', 'btn primary') +
      link('port:area:' + area, '附近有什么', 'map') +
      '</div></div>',
    'compactDialog'
  )
}
function siteActions(site) {
  if (outposts[site])
    return (
      '<div class="followTools">' +
      control('port:route:' + site, '走过去', 'walk', 'round', true) +
      control('port:outpost:' + site, '看看这里', 'info', 'round', true) +
      control('port:district:' + regionOf(site), '看这一带', 'map', 'round', true) +
      '</div>'
    )
  const art = outside(w(), site)
  const duo=byHouse(site)
  const label = {
    home: '进屋布置',
    garden: '进去种花',
    dock: '坐船登岛',
    post: '看信箱',
    mill: '看铜匠的作品',
    oven: '看苏打的手艺',
    tower: '寄一封星信',
    square: '看看集市'
  }[site]
  return (
    '<div class="followTools">' +
    control('port:route:' + site, '走过去', 'walk', 'round', true) +
    (site === 'home' ? control('port:vane:here','屋脊风标','wind','round',true)+control('port:tenancy:0', '屋里的变化','home','round',true)+control('port:yard', '小院', 'leaf', 'round', true) : '') +
    (site !== 'home' ? control('port:atDoor:' + site, '门前', 'bag', 'round', true) : '') +
    (w().windows?.displays[site]?control('port:windowFocus:'+site,'看屋顶','stars','round',true):'')+
    (duo?control('port:keepsake:'+duo.k,'两人的作品','movie','round',true):'')+
    (art ? control('port:art:' + art.id, '门口的画', 'pen', 'round', true) : '') +
    control('port:details:' + site, '在这里的人', 'people', 'round', true) +
    control('port:action:' + site, label, mapIcon(site), 'round', true) +
    '</div>'
  )
}
function townMenu() {
  const entries = [
    ['lately', title(0)+'的近况', 'bookmark'],
    ['port:how', '怎样逛小镇', 'info'],
    ['port:sill','窗边手记','bookmark'],
    ['port:gardens','游园图 · 地图种子','stars'],
    ['port:shelf','街景造物架','glass'],
    ['port:station','海天观测室','wind'],
    ['port:houses','沿岸筑屋记','home'],
    ['port:inbox','天外来物','mail'],
    ['port:later', '后来呢？', 'bookmark'],
    ['port:circle', '街坊关系簿', 'network'],
    ['port:neighbours','全镇关系图','people'],
    ['port:vane:here','屋脊风标','wind'],
    ['port:nightDesk','屋顶夜邮','moon'],
    ['port:socialTab:windows','橱窗来信','mail'],
    ['port:corners','两人的老地方','movie'],
    ['port:buds','纸上开花','leaf'],
    ['port:events', '旷野奇遇', 'stars'],
    ['port:roam', '自动漫游', 'path'],
    ['port:yard', '海风小院', 'leaf'],
    ['port:pocket:home', '布置小屋', 'home'],
    ['port:pocket:garden', '去种花', 'leaf'],
    ['port:travel', '登岛寻宝', 'wind'],
    ['port:pocket:pond', '流光池', 'stars'],
    ['port:fishbook', '桥边的灯', 'moon'],
    ['port:fit', '立体试装台', 'wish'],
    ['mode', lab() ? '去日常镇' : '去演练镇', 'clock'],
    ['goto:town', '手绘地图', 'map'],
    ['port:trail', '近期牵挂', 'shelf'],
    ['port:studio', '作品与远方', 'pen'],
    ['goto:graph', '关系图谱', 'network'],
    ['goto:theater', '回放剧场', 'movie'],
    ['market', '三色集市', 'flag'],
    ['desk:focus', '桌边试演', 'chat'],
    ['mailbox', '信箱', 'mail'],
    ['cloudSettings', 'DeepSeek', 'stars'],
    ['settings', '小镇设置', 'gear']
  ]
  if (lab())
    entries.push(
      ['marks', '存档与回溯', 'bookmark'],
      ['newBook', '新世界', 'town'],
      ['counter', '如果当时', 'path'],
      ['workshop', '地区工坊', 'map']
    )
  openDialog(
    '洄水镇手册',
    `<div class="stack"><div class="portLinks">${entries.map(a => shortcut(...a)).join('')}</div><div class="actions">${link('port:economy', '切换画质与省电', 'energy')}<a class="btn lineButton" href="/" target="_blank" rel="noopener">同桌工具台 ${I('right', 14)}</a></div></div>`
  )
}
function help() {
  openDialog(
    '在这里，时间自己走',
    `<div class="stack">
   <div class="panelHint"><b>试试先跟着${e(title(0))}</b><p>点居民，镜头会跟上它。再点左下角的头像，翻翻它的口袋、看正在忙的事。点建筑就能看谁在这里。</p>${btn('port:follow:0', '带我去找它', 'focus', 'btn primary')}</div>
   <p>按住鼠标左键转动，右键平移，滚轮缩放。触屏可用一根手指旋转，两根手指平移和缩放。</p>
   <p>按 Y 展开游园图。换一颗种子，先看海岸、街屋和绿地，再决定要不要换图。选一处游园，就能从那里出发巡游，也能在造物架拆看模型、调色、导出。</p>
   <p>按 P 看「沿岸筑屋记」。翻十二户的家，看看谁带朋友来吃饭，谁把店开到了新岸上。回忆里可以按左右键翻页、空格暂停。演练镇可以留档再试一次水退、落雪或星火。</p>
   <p>按 O 看「天外来物」。在「海天观测室」里用种子试演波浪、太阳风，保存去向或导出模型。落雪、节气和一件遥远的事，会变成谁捡到的东西？在演练里试投，或在日常镇选择接收来源。</p>
   <p>按 K 打开「后来呢？」。选两位常住街坊，给他们夹上书签，下一回就能接着看。</p>
   <p>按 N 翻「街坊关系簿」，点两张头像看各自记得什么。按 J 看「橱窗来信」，可以追到画稿和屋顶的灯。按 G 打开「旷野奇遇」，一次试演不会改变镇上的记忆。</p>
   <p>按 T 自动漫游。镜头会去找真正开场的活动，偶尔跟着出门的居民。用方向右键换一站，按 Esc 留在眼前的地方。漫游不翻动日历。</p>
   <p>按 V 进入散步。点前方地面或用 WASD 走路，Q 和 E 转身。散步时从地图选地点，会自己沿路走过去。F 找${e(title(0))}，R 回到全景，H 隐藏或恢复界面。Esc 离开当前视角。</p>
   <p>演练镇可以按空格推进或暂停。每一回合是镇上的半小时。停下日历后，街上依然会有人送货和招呼客人。想停住所有动作，在「街上」里选暂停街景。日常镇按本机时间生活。</p>
   <p>在「街上」选「跟一批货走」，看麦子变成公寓的面包。点画面上方的货物看交接单，也能在「交接记录」里翻看最近签收的五单。有的街区沿桥相连，有的走过山脚就到了。</p><p>相机可以预览早晚光线，不会改动居民的时间。环境音默认关闭。</p>
   <div class="actions">${link('port:menu', '回到手册') + link('port:walk', '去街上散步')}</div></div>`
  )
}
async function townMap() {
  const {islandChart, fillAtlas} = await import('./cartography.js')
  const walk = last.lens === 'walk' && !last.pocket
  const areas = ['center',...Object.keys(wilds), ...quarters]
  const a = area =>
    '<button class="regionCard" data-a="port:' +
    (walk ? 'area:' : area === 'center' ? 'reset' : 'district:') +
    (area === 'center' && !walk ? '' : area) +
    '" style="--clr:' +
    districts[area].color +
    '"><i>' +
    icon(symbols[area], 23) +
    '</i><span><b>' +
    place(area) +
    '</b><small>' +
    districts[area].short +
    '</small></span>' +
    icon('right', 16) +
    '</button>'
  const links = [
    ['pocket:home', '进小屋', 'home'],
    ['yard', '海风小院', 'leaf'],
    ['pocket:garden', '去种花', 'leaf'],
    ['fit', '立体试装台', 'wish'],
    ['fishbook', '翻拓影册', 'shelf'],
    ['pocket:pond', '去流光池', 'stars'],
    ['bridge', '逛月牙桥', 'moon'],
    ['travel', '坐船登岛', 'wind'],
    ['studio', '逛画室', 'pen']
  ]
  const center = Object.keys(places)
    .map(k => shortcut('port:' + (walk ? 'route:' : 'site:') + k, place(k), mapIcon(k)))
    .join('')
  const extra = quarters
    .map(
      k =>
        '<details class="islandList"><summary>' +
        place(k) +
        ' · ' +
        regionPlaces(k).length +
        ' 处</summary><div class="portLinks">' +
        regionPlaces(k)
          .map(p => shortcut('port:' + (walk ? 'route:' : 'site:') + p, place(p), symbols[k]))
          .join('') +
        '</div></details>'
    )
    .join('')
  const panel =
    '<section class="chartHead">' +
    islandChart(walk,w().estates?.lands) +
    '<div class="chartAreas">' +
    areas.map(a).join('') +
    '<div class="actions">' +
    link('port:gardens','游园图与种子','leaf') +
    link('port:atlas', '群岛俯瞰', 'map') +
    link('port:events','旷野奇遇','stars')+
    link('port:street', '街上动态', 'flag') +
    '</div></div></section>'
  openDialog(
    walk ? '从这里走去哪里' : '洄水群岛',
    panel +
      '<div class="chartTabs"><button data-a="port:roam">' +
      icon('path', 17) +
      ' 自动漫游</button><button data-a="port:follow:0">' +
      icon('focus', 17) +
      ' 找' +
      e(title(0)) +
      '</button><button data-a="port:labels">' +
      icon('label', 17) +
      ' 切换地名</button><button data-a="goto:town">' +
      icon('map', 17) +
      ' 手绘地图</button></div><div class="stack"><h3>洄水街</h3><div class="portLinks">' +
      center +
      '</div>' +
      extra +
      '<h3>去做点什么</h3><div class="portLinks">' +
      links.map(([k, n, i]) => shortcut('port:' + k, n, i)).join('') +
      '</div></div>',
    'islandChart'
  )
  drawChart = (data,last)=>fillAtlas(data,last,w().estates?.lands)
  drawChart(view.street(), last)
}
function timePanel() {
  openDialog(
    '把日历往后翻',
    `<div class="stack"><p>每一步都会保留生活记录。需要回来的话，先留一份存档。</p><div class="portLinks">${
      [
        [1, '半小时'],
        [6, '三小时'],
        [12, '六小时'],
        [24, '十二小时'],
        [48, '明天此时'],
        [144, '三天后'],
        [336, '一周后']
      ]
        .map(([n, k]) => shortcut('skip:' + n, k, 'next'))
        .join('') + shortcut('marks', '存档与回溯', 'bookmark')
    }</div></div>`,
    'compactDialog'
  )
}
function photoPanel() {
  if (last.pocket)
    return openDialog(
      '旅行相机',
      '<div class="stack"><p>按住拖动就能转动视角。拍照会自动去掉菜单和布置方格。</p><div class="actions">' +
        btn('port:clean', '隐藏界面', 'eye', 'btn lineButton') +
        btn('port:spin', last.spin ? '停止环绕' : '自动环绕', 'redo', 'btn lineButton') +
        btn('port:snapshot', '拍一张', 'stars', 'btn primary') +
        '</div></div>'
    )
  openDialog(
    '小镇相机',
    `<div class="stack"><p>以下仅供取景。小镇的时间、天气与日程不受影响。</p><div class="portLinks">${[
      ['auto', '跟着镇上的时间'],
      [6.15, '破晓'],
      [12, '午后'],
      [17.72, '落日'],
      [19.15, '蓝调时刻'],
      [22, '深夜']
    ]
      .map(([a, b]) => shortcut('port:sky:' + a, b, a > 18 ? 'moon' : 'clear'))
      .join('')}</div>
  <h3>换个季节取景</h3><div class="portLinks">${[
    ['summer', '盛夏海风', 'clear'],
    ['rain', '玻璃雨季', 'rain'],
    ['maple', '枫糖下午', 'leaf'],
    ['festival', '集市灯会', 'flag'],
    ['winter', '屋檐初雪', 'snow'],
    ['stars', '极光与流星', 'stars']
  ]
    .map(([k, b, c]) => shortcut('port:season:' + k, b, c))
    .join('')}</div>
  <div class="actions">${btn('port:clean', '隐藏界面', 'eye', 'btn lineButton') + btn('port:spin', last.spin ? '停止环绕' : '自动环绕', 'redo', 'btn lineButton') + btn('port:snapshot', '拍一张', 'stars', 'btn primary')}</div></div>`
  )
}
function details(k) {
  const actor = k.startsWith('p') && Number.isInteger(+k.slice(1))
  s.where = actor ? null : k
  if (actor) s.who = +k.slice(1)
  const name = actor ? title(s.who) : place(k)
  const a = actor ? 'thinking:' + s.who : 'port:action:' + k
  const b = actor
    ? '它的打算'
    : {
        oven: '烘焙手艺',
        home: '拜访小屋',
        square: '这周的集市',
        tower: '从星象寄信',
        post: '翻开信箱',
        garden: '看看花草',
        mill: '这间工坊',
        dock: '坐船出海'
      }[k]
  openDialog(
    name,
    `<div class="portDetails">${profile()}<div class="actions">${btn(a, b, 'star', 'btn primary') + link('port:map', '去别处', 'map')}</div></div>`,
    'compactDialog'
  )
}

let sound = null
function shoreSounds() {
  const c = new AudioContext(),
    bus = c.createGain(),
    hiss = c.createGain(),
    wind = c.createBiquadFilter()
  const line=soundsOn(c,bus)
  let onPage,fadePage
  function accompany(view){
    const token=view?.lens+'.'+view?.focus
    if(token===onPage)return
    onPage=token
    fadePage?.()
    fadePage=null
    const q=view&&cueAt(w(),view)
    if(q)fadePage=line(q)
  }
  bus.gain.value = 0.23
  bus.connect(c.destination)
  const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate),
    a = b.getChannelData(0)
  let v = 0
  for (let i = 0; i < a.length; i++) {
    v = v * 0.975 + (Math.random() - 0.5) * 0.078
    a[i] = v
  }
  const source = c.createBufferSource()
  source.buffer = b
  source.loop = true
  source.connect(wind)
  wind.connect(hiss)
  hiss.connect(bus)
  wind.type = 'lowpass'
  wind.frequency.value = 520
  hiss.gain.value = 0.363
  source.start()
  let sceneNight = false,
    on = false,
    muted = false,
    step = 0
  function note(t, hz, len, v, glide = 1) {
    const o = c.createOscillator(),
      g = c.createGain()
    o.connect(g)
    g.connect(bus)
    o.type = 'sine'
    o.frequency.setValueAtTime(hz, t)
    o.frequency.exponentialRampToValueAtTime(hz * glide, t + len * 0.79)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(v, t + 0.048)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.start(t)
    o.stop(t + len + 0.05)
  }
  function tick() {
    if (!on || muted || document.hidden) return
    const time = c.currentTime,
      seq = [0, 7, 12, 14, 7, 4, 9, 2, 14, 9, 7, 2],
      hz = (sceneNight ? 196 : 261.626) * 2 ** (seq[step % seq.length] / 12)
    if (step % 2 === 0) note(time, hz / 2, 4, 0.086)
    note(time, hz, 2.76, 0.082)
    note(time + 0.284, hz * 2, 2.26, 0.023)
    if (step % 4 === 0 && !sceneNight)
      for (let i = 0; i < 3; i++) note(time + 1.36 + i * 0.139, 1180 + i * 196, 0.144, 0.035, 1.61)
    step++
  }
  setInterval(tick, 3233)
  let ledger = null,
    heard = 0,
    lastHour = null,
    nextCue = 0, lastBeat = '', lastDock = '', aboard = null
  // Local, opt-in details. No backlog of bells when returning to the page.
  function pulse(last, {stage, paused, air, trial, held, skiffs, line}) {
    // Ring only when we actually witnessed the doors close. Clicking a
    // second car, going back to the tab or opening a ticket is silent.
    const tram=last.lens==='cab'&&line?.trams[last.focus]
    const rolling=tram&&aboard?.tram===tram&&aboard.at===tram.at&&aboard.dwell>0&&
      !tram.dwell&&line.time-aboard.time<.51&&line.time>aboard.time
    aboard=tram&&!document.hidden&&!muted&&!paused&&!$('dialog[open]')
       ?{tram,at:tram.at,dwell:tram.dwell,time:line.time}:null
    if(!muted&&!document.hidden&&!$('dialog[open]'))accompany(last)
    const hour = Math.floor((w().at + w().tz * 60000) / 3600000)
    const prev = heard,
      first = ledger !== stage
    const chime = lastHour != null && hour === lastHour + 1
    heard = stage.eid
    ledger = stage
    lastHour = hour
    if (
      first ||
      paused ||
      muted ||
      last.pocket ||
      last.lens === 'memory' ||
      document.hidden ||
      $('dialog[open]') ||
      c.currentTime < nextCue
    )
      return
    if(tram){
      if(rolling){
        const hz=tram.id?659.25:523.25
        for(const [at,v] of [[0,.059],[.161,.034]]){
           note(c.currentTime+at,hz,1.15,v)
           note(c.currentTime+at,hz*2.016,.56,v*.38)
           note(c.currentTime+at,hz*3.58,.25,v*.16)
        }
      }
      return
    }
    if(last.lens==='happening'){
      const a=(trial||air)?.active
      if(held||!a||a.done||last.focus!==a.k)return
      const beat=singingAt(a.t)
      const key=a.k==='conch'?beat&&a.k+beat.index:a.k+a.phase
      if(!key||key===lastBeat)return
      lastBeat=key
      const frequency=({crab:587,jelly:392,fawn:523,whale:174,kite:659,chime:784,bloom:440,skate:523,caravan:294,sand:220,flock:349})[a.k]
      const time=c.currentTime+.012
      if(a.k==='conch'){
        const hz=[392,440,493.883,587.33,659.255,783.99][beat.slot]
        note(time,hz,.813,.088)
        note(time+.056,hz*2,.586,.024)
      }else if(frequency){
        note(time,frequency,1.77,.066)
        note(time+.186,frequency*1.498,1.05,.032)
      }
      return
    }
    if(last.lens==='skiff'&&skiffs?.[last.focus]?.wait>0){
      const stop=last.focus+'.'+skiffs[last.focus].stop
      if(stop!==lastDock){
        lastDock=stop
        note(c.currentTime,698,1.224,.066)
        note(c.currentTime+.264,523,1.577,.051)
      }
      return
    }
    const here = k =>
      last.lens === 'district' ? last.focus === regionOf(k) : last.lens === 'site' && last.focus === k
    const t = c.currentTime
    if (chime && here('belfry')) {
      note(t, 392, 3.218, 0.142)
      note(t, 787, 1.434, 0.036)
      note(t + 0.401, 588, 2.518, 0.088)
      nextCue = t + 2.5
      return
    }
    if (prev === heard) return
    const near = stage.log.findLast(
      a =>
        a.id > prev &&
        (here(a.place) || (a.who === last.watch && last.lens === 'follow')) &&
        ['drop', 'perform', 'hello'].includes(a.kind)
    )
    if (!near) return
    if (near.kind === 'perform') {
      const intro = near.place === 'stage' ? [523.25, 659.25, 784, 1046.5] : [392, 587.33, 784]
      intro.forEach((hz, i) => note(t + i * 0.18, hz, 1.12, i === 0 ? 0.088 : 0.065))
    } else if (near.kind === 'hello') {
      note(t, 587, 0.197, 0.041, 1.33)
      note(t + 0.237, 698, 0.21, 0.039, 0.79)
    } else {
      note(t, 195, 0.168, 0.061, 0.712)
      note(t + 0.121, 294, 0.164, 0.029, 0.833)
    }
    nextCue = t + 1.9
  }
  function sync() {
    if (!on || muted || document.hidden){accompany(null);c.suspend().catch(() => {})}
    else c.resume().catch(() => {})
  }
  document.addEventListener('visibilitychange', sync)
  return {
    pulse,
    get on() {
      return on
    },
    toggle() {
      on = !on
      ledger = null
      sync()
      if (on) tick()
    },
    mute(k) {
      muted = k
      sync()
    },
    sky(k, n) {
      sceneNight = n
      wind.frequency.setTargetAtTime(k === 'rain' ? 5200 : k === 'wind' ? 1566 : 551, c.currentTime, 0.5)
      hiss.gain.setTargetAtTime(k === 'rain' ? 0.82 : 0.363, c.currentTime, 0.8)
    }
  }
}
export function portDetails() {
  details(s.where || 'p' + s.who)
}
export async function portAction(arg, v) {
  if(arg==='parkTour')return tourAction('parkTour',v)
  if (arg === 'roam' || arg === 'nextStop' || arg === 'holdTour' || arg === 'exitTour') return tourAction(arg)
  if (stroll.active) stopTour()
  if(['ridge','windPage','windStory','pastRoof'].includes(arg))return lookUp(arg,v,view,act)
  if(arg==='made'){
    const {eventDetail}=await import('../town/theater.js')
    return eventDetail(+v)
  }
  if(arg==='hushTab'){
    restToday(w(),s.data.run)
    return paperChanged()
  }
  if(arg==='glance'||arg==='hushSlip'){
    const q=notice(w(),s.data.run)
    if(!q||q.at.id!==+v){paperChanged();return}
    if(arg==='hushSlip'){
      turnPage(w(),s.data.run,q,true)
      return paperChanged()
    }
    v=q.stage+'.'+q.m.id
    arg='sill'
  }
  if(arg==='sill'){
    const {windowBook}=await import('./windowbook.js')
    if(!v){
      const pin=clip(w(),s.data.run)
      if(pin){
        const now=personalPages(w(),pin.m).at(-1)
        v=now?now.stage+'.'+pin.m.id:String(pin.id)
      }
    }
    return windowBook(v,{act,paperChanged})
  }
  if(arg==='area'&&v==='gardens')arg='gardens'
  if(gardenBook?.gardenModes.has(arg))return gardenBook.gardenAction(arg,v,view)
  if(coastModes.has(arg))return coastAction(arg,v,{view,act,pause,go})
  if(inletModes.has(arg))return inletAction(arg,v,{view,act,pause,go,refresh})
  if(serialModes.has(arg))return serialAction(arg,v,{pause,act,view,go,
    remember:book=>remember('playPair',book,{pause,go,respond,camera:(k,p)=>view?.command(k,p)})})
  if(postModes.has(arg))return nightAction(arg,v,{pause,act,view,go})
  if(skyModes.has(arg))return skyAction(arg,v,view)
  if(cornerModes.has(arg))return cornerAction(arg,v,{act,view,go,respond})
  if(bloomModes.has(arg))return bloomAction(arg,v,{view,act,go})
  if(letterModes.has(arg))return letterAction(arg,v,{view,go,act})
  if(socialModes.has(arg)){
    if(!view&&s.page!=='port')await go('port')
    return socialAction(arg,v,{view,act,go})
  }
  if(arg==='rideTicket'&&view?.state().lens==='cab'){
    const d={...view.street().line.trams[view.state().focus]}
    const {ticketWindow}=await import('./tramstub.js')
    return ticketWindow(d)
  }
  if(arg==='events')return fieldbook(view.street())
  if(arg==='trial')pause()
  if (arg === 'menu') return townMenu()
  if (arg === 'retry') {
    location.reload()
    return
  }
  if (arg === 'how') return help()
  if (streetCommands.has(arg)) return promenade(arg, v, {view, act})
  if (arg === 'map') return townMap()
  if (arg === 'area') return districtDialog(v)
  if (arg === 'outpost') return outpostPage(v)
  if (arg === 'photo') return photoPanel()
  if (arg === 'time') return timePanel()
  if (arg === 'details') {
    s.tab = 'now'
    return details(v)
  }
  if (arg === 'decor') return homePanel()
  if (arg === 'fresh')
    return openDialog(
      '家具回到原位',
      '<div class="stack"><p>会恢复搬来时的墙色和家具位置，画架上的画和花都留着。</p><div class="actions">' +
        btn('close', '先等等') +
        btn('port:freshOK', '恢复原位', 'redo', 'btn primary') +
        '</div></div>',
      'compactDialog'
    )
  if (arg === 'freshOK' || arg === 'palette' || arg === 'moveItem' || arg === 'rotateItem') {
    const [key, x, z] = String(v).split('.')
    const data = await act({
      op: 'tide',
      ...{
        freshOK: {kind: 'reset'},
        palette: {kind: 'palette', value: +v},
        moveItem: {kind: 'move', key, x: +x, z: +z},
        rotateItem: {kind: 'turn', key}
      }[arg]
    })
    if (data) {
      if (arg === 'freshOK') view?.command('pick')
      toast(data.result.title)
    }
    return
  }
  if (yardModes.has(arg)) return yardAction(arg, v, {pause, go, act, camera: (k, p) => view?.command(k, p)})
  if (memoryActions.has(arg)) return remember(arg, v, {pause, go, respond, camera: (k, p) => view?.command(k, p)})
  if (fashionModes.has(arg)) return fashion(arg, v, {respond, act, pause, go}, last?.pocket)
  if (waterModes.has(arg)) return waterAction(arg, v, {respond, act, pause}, last.pocket === 'pond')
  if (routes.has(arg)) return stories(arg, v, {respond, act, go, pause, refresh})
  if (arg === 'action') {
    const k = v || last.focus
    return respond(
      {
        home: 'port:pocket:home',
        oven: 'study:1',
        mill: 'study:11',
        garden: 'port:pocket:garden',
        tower: 'post:sky',
        post: 'mailbox',
        square: 'market',
        dock: 'port:travel'
      }[k]
    )
  }
  if (arg === 'select') return portAction(/^p\d+$/.test(v) ? 'follow' : 'site', /^p\d+$/.test(v) ? v.slice(1) : v)
  if (arg === 'sound') {
    sound ??= shoreSounds()
    sound.sky(w().sky, night())
    sound.toggle()
    clockHUD()
    return
  }
  if (arg === 'economy') toast('已切换三维渲染精度。')
  if (arg === 'follow' && !isShift(v)) s.who = Number(v)
  if (arg === 'pocket') pause()
  close()
  if (s.page !== 'port') await go('port')
  view?.command(arg, v)
}

function homePanel() {
  const h = w().tide.house
  openDialog(
    '给小屋换个样子',
    `<div class="stack stories">
 <div class="inkTip">${sprite(0, 54)}<div><b>挑一件家具，再点一格地板</b><p>两个位置都有东西时，家具会互换。点一次「转向」就能换个朝向。也可以直接在房间里点选。</p></div></div>
 <h3>墙纸和地毯</h3>
 <div class="inkChoose">${D()
   .portCatalog.glints.map(
     (t, i) =>
       `<button data-a="port:palette:${i}" aria-pressed="${h.palette === i}"><i style="background:${['#184464', '#de6953', '#278679', '#a466a0'][i]}"></i>${e(t)}</button>`
   )
   .join('')}</div>
 <div class="portLinks">${Object.keys(h.spots)
   .map(a => shortcut('port:pick:' + a, furnishings[a], a === 'print' ? 'pen' : 'home'))
   .join('')}</div>
 <div class="actions">${link('port:tenancy:0','屋里的手艺角','home')+link('room:0', '看它带回来的收藏', 'shelf') + link('port:fresh', '恢复家具原位', 'undo')}</div></div>`
  )
}
function pocketHUD() {
  const key = last.pocket,
    z = w().tide,
    home = key === 'home',
    farm = key === 'garden',
    isle = D().portCatalog.islets[key],
    pick = last.picked
  if (models.includes(key)) return outfitHUD(key, control,last)
  if (key === 'pond') return pondHUD()
  const count = z.trips.filter(t => t.site === key && t.day === w().day).length

  const name = home ? title(0) + '的小屋' : farm ? '玻璃温室' : isle?.name
  const hint = home
    ? pick
      ? '点地板或另一件家具换位'
      : '点家具布置 · 拖动旋转'
    : farm
      ? '点花盆播种、浇水或摘花'
      : count === 3
        ? '今天的三处发现已收好'
        : '走近发光的东西 · ' + count + ' / 3'
  const h = home
    ? pick
      ? enterBy[pick]
      : 'port:decor'
    : farm
      ? 'port:garden:' +
        Math.max(
          0,
          z.garden.findIndex(t => !t)
        )
      : 'port:travel'
  const btns = home
    ? pick
      ? [
          ['port:pick', '取消', 'close'],
          ['port:rotateItem:' + pick, '转向', 'redo'],
          [h, info(pick), 'stars']
        ]
      : [
          ['port:decor', '布置', 'home'],
          ['port:studio', '挂画', 'pen'],
          ['port:pocket:garden', '种花', 'leaf'],
          w().estates?.houses[0]?.stage?['port:tenancy:0','手艺角','shelf']:['room:0', '收藏', 'shelf']
        ]
    : farm
      ? [
          ...z.garden.map((f, i) => [
            'port:garden:' + i,
            f?.bloom ? '摘花' : f?.water ? '生长中' : f ? '浇水' : '第' + (i + 1) + '盆',
            f && !f.water ? 'rain' : 'leaf'
          ]),
          ['port:travel', '找花籽', 'wind'],
          ['port:pocket:home', '回家', 'home']
        ]
      : [
          ['port:near', last.closeup ? '全景' : '跟随', 'focus'],
          ['port:travel', '换岛', 'wind'],
          ['port:pocket:garden', '去种花', 'leaf'],
          ['port:studio', '画室', 'pen']
        ]
  $('#portFocus').innerHTML =
    `<button data-a="${h}" class="portFocusIn"><span class="hlPortrait">${icon(home ? 'home' : farm ? 'leaf' : 'wind', 30)}</span><span class="portWho"><strong>${e(pick ? furnishings[pick] : name)} ${I('right', 14)}</strong><small>${e(hint)}</small></span></button>`
  $('#portNav').innerHTML = btns.map(([a, b, c]) => control(a, b, c, '', true, 21)).join('')
  $('#portTools').innerHTML =
    control('port:turn:-1', '向左转', 'left') +
    control('port:angle', '恢复视角', 'compass', 'homeCtl', false, 23) +
    control('port:turn:1', '向右转', 'right') +
    control('port:zoom:0.87', '拉近', 'plus') +
    control('port:zoom:1.16', '拉远', 'minus')
  $('#helm').innerHTML = `<button class="placechip" data-a="port:reset">${I('left', 16)} 返回小镇</button>`
  $('#portGuide').innerHTML = ''
}

function pondHUD() {
  const st = last.casting,
    current = D().portCatalog.fishBook[last.fish],
    count = w().tide.pond.book.length
  const btns = [
    [
      'port:cast',
      st === 'lure' ? '等鱼来' : st === 'lift' ? '拓印中' : st === 'ready' ? '收光' : '投光',
      st === 'ready' ? 'pen' : 'stars'
    ],
    ...(st ? [['port:uncast', '收手', 'close']] : []),
    ['port:fishbook', '拓影册', 'shelf'],
    ['port:bridge', '月牙桥', 'moon'],
    ['port:travel', '码头', 'wind']
  ]
  const msg =
    st === 'lure'
      ? '光落下来了，等鱼靠近'
      : st === 'lift'
        ? '看它跃出水面'
        : st === 'ready'
          ? '亮起来了！点水面收光'
          : '点鱼投光 · 已收录 ' + count + ' / 8'
  $('#portFocus').innerHTML =
    `<button data-a="port:fishbook" class="portFocusIn"><span class="hlPortrait">${icon('stars', 30)}</span><span class="portWho"><strong>流光池 · ${current?.name || w().shoal.phase} ${I('right', 14)}</strong><small>${msg}</small></span></button>`
  $('#portNav').innerHTML = btns
    .map(([a, b, c]) => control(a, b, c, st === 'ready' && a === 'port:cast' ? 'shine' : '', true, 21))
    .join('')
  $('#portTools').innerHTML =
    control('port:turn:-1', '向左转', 'left') +
    control('port:angle', '恢复视角', 'compass', 'homeCtl', false, 23) +
    control('port:turn:1', '向右转', 'right') +
    control('port:zoom:0.87', '拉近', 'plus') +
    control('port:zoom:1.16', '拉远', 'minus')
  $('#helm').innerHTML = `<button class="placechip" data-a="port:reset">${I('left', 16)} 返回小镇</button>`
  $('#portGuide').innerHTML = st === 'ready' ? control('port:cast', '收光', 'stars', 'round shine', true) : ''
}

// Optional, read-only ambient camera. It does not press Play or tick the town.
let shotNumber = 0
function tourBindings() {
  const leave = () => {
    if (stroll.active) stopTour()
  }
  const canvas = $('.portCanvas')
  canvas.addEventListener('pointerdown', leave)
  canvas.addEventListener('wheel', leave, {passive: true})
  window.addEventListener(
    'keydown',
    e => {
      if (
        !attached ||
        !view ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        $('dialog[open]') ||
        e.target.closest('input,select,textarea,[contenteditable]')
      )
        return
      if (last?.lens === 'yard' || last?.lens === 'memory' || last?.pocket) return
      if(last?.lens==='flight'&&!stroll.active){
        const shot=view.state().nightPost
        const key=e.code
        const jump=key==='ArrowRight'?Math.min(4,shot.part+1):key==='ArrowLeft'?Math.max(0,shot.part-1):null
        if(jump!=null||['Escape','Space'].includes(key)&&!e.target.closest('button,a')){
           e.preventDefault();e.stopImmediatePropagation()
           if(!e.repeat)key==='Escape'?portAction('quitPost'):portAction('flyCue',jump??'pause')
           return
        }
      }
      if(onShore(last)&&$('#shoreDock .bookViewer')&&!e.target.closest('button,a')&&['ArrowLeft','ArrowRight','Space'].includes(e.code)){
        e.preventDefault();e.stopImmediatePropagation()
        if(!e.repeat)portAction('yardTurn',e.code==='Space'?'swap':e.code==='ArrowRight'?'next':'prev').catch(e=>toast(e.message))
        return
      }
      if(e.code==='KeyY'){
        e.preventDefault();e.stopImmediatePropagation()
        if(!e.repeat)portAction('gardens').catch(err=>toast(err.message))
        return
      }
      if(e.code==='KeyP'||e.code==='KeyO'){
        e.preventDefault();e.stopImmediatePropagation()
        if(!e.repeat)portAction(e.code==='KeyP'?'houses':'inbox').catch(e=>toast(e.message))
        return
      }
      if(e.code==='KeyK'){
        e.preventDefault();e.stopImmediatePropagation()
        if(!e.repeat)portAction('later').catch(e=>toast(e.message))
        return
      }
      if(e.code==='KeyL'){
        e.preventDefault()
        if(!e.repeat)portAction('neighbours')
        return
      }
      if(e.code==='KeyN'||e.code==='KeyJ'||e.code==='KeyB'){
        e.preventDefault();e.stopImmediatePropagation()
        if(!e.repeat)e.code==='KeyB'?portAction('buds'):e.code==='KeyJ'?portAction('socialTab','windows'):portAction('circle')
        return
      }
      if(e.code==='KeyG'||(last?.trial&&e.code==='Space'&&!e.target.closest('button,a'))){
        e.preventDefault()
        e.stopImmediatePropagation()
        if(!e.repeat)portAction(e.code==='KeyG'?'events':'eventHold')
        return
      }
      const op =
        e.code === 'KeyT'
          ? stroll.active
            ? 'exitTour'
            : 'roam'
          : !stroll.active
            ? null
            : e.code === 'Escape'
              ? 'exitTour'
              : e.code === 'ArrowRight'
                ? 'nextStop'
                : e.code === 'Space' && !e.target.closest('button,a')
                  ? 'holdTour'
                  : null
      if (op) {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) tourAction(op)
      } else if (
        [
          'KeyF',
          'KeyR',
          'KeyV',
          'KeyW',
          'KeyS',
          'KeyA',
          'KeyD',
          'KeyQ',
          'KeyE',
          'KeyH',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft'
        ].includes(e.code)
      )
        leave()
    },
    true
  )
}
function showStop(shot) {
  if (!shot) return
  const el = $('#roaming')
  view.command('roamShot', shot)
  if(shot.lens==='flight'&&stroll.held&&!last.reduced)view.command('flyCue','pause')
  view.command('dolly', stroll.held ? 0 : shotNumber++ % 2 ? -0.016 : 0.016)
  if (!last.reduced) {
    el.animate?.(
      [
        {opacity: 0, transform: 'translate(-50%,6px)'},
        {opacity: 1, transform: 'translate(-50%,0)'}
      ],
      {duration: 440, easing: 'ease-out'}
    )
    $('.portCanvas').animate?.([{opacity: 0.74}, {opacity: 1}], {duration: 430, easing: 'ease-out'})
  }
}
function stopTour() {
  if (!stroll.active) return
  stroll.stop()
  view.command('dolly', 0)
  $('#roaming').hidden = true
  $('#harbor').classList.remove('touring')
}
function tourTick() {
  if (!stroll.active) return
  const data = view.street()
  const pick = stroll.pulse(w(), data, last.reduced || !!$('dialog[open]'))
  if (pick) showStop(pick)
  const el = $('#roaming'),
    caption = stroll.caption(w(), data)
  if (!el || !caption) return
  const {head, line, time, held, fraction} = caption
  el.style.setProperty('--trip', fraction)
  if ($('.roamName', el)?.textContent !== head) $('.roamName', el).textContent = head
  if ($('.roamNow', el)?.textContent !== time) $('.roamNow', el).textContent = time
  if ($('.roamLine', el)?.textContent !== line) $('.roamLine', el).textContent = line
  const button = $('[data-a="port:holdTour"]', el)
  if (button && button.dataset.held !== String(held)) {
    button.dataset.held = String(held)
    button.title = held ? '继续换景' : '在这里多看一会儿'
    button.setAttribute('aria-label', button.title)
    button.innerHTML = icon(held ? 'play' : 'pause', 18)
  }
}
function tourAction(key,region='belfry') {
  if (key === 'exitTour') return stopTour()
  if (!view) return
  if (key === 'roam'||key==='parkTour') {
    close()
    const shot = stroll.start(w(), view.street(), last?.reduced,key==='parkTour'?'grove-'+region:null)
    const el = $('#roaming')
    $('#harbor').classList.add('touring')
    el.hidden = false
    el.innerHTML = `<div class="roamText"><div><b class="roamName"></b><small class="roamNow"></small></div><span class="roamLine"></span></div><div class="roamOps">${last.reduced ? '' : control('port:holdTour', '在这里多看一会儿', 'pause')}${control('port:nextStop', '下一站', 'next')}${control('port:exitTour', '留在这里', 'close', 'leaveTrip', true)}</div><i></i>`
    showStop(shot)
  } else if (key === 'nextStop' && stroll.active) showStop(stroll.next(w(), view.street()))
  else if (key === 'holdTour' && stroll.active && !last.reduced) {
    stroll.toggle()
    if(last.lens==='flight'&&view.state().nightPost?.held!==stroll.held)view.command('flyCue','pause')
    view.command('dolly', stroll.held ? 0 : 0.016)
  }
  tourTick()
}
