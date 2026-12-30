import {messengers,postInSky,isFlying} from './nightmail.js'
import {s, w, $, $$, I, e, place as baseName, title, btn, link, openDialog, close, toast} from '../town/ui.js'
import {districts, regionOf, outNames} from './districts.js'
import {role, workers, parties, packages, intention, findBatch} from './guild.js'
import {arrival, waiting, shops, legName} from './receipt.js'
import {lastOuting} from './keepsigns.js'
const place = k => outNames[k] || districts[k]?.name || baseName(k)
const meal = {
  grain: 'leaf',
  flour: 'bread',
  bun: 'bread',
  tea: 'leaf',
  star: 'stars',
  letter: 'mail',
  paper: 'map',
  poster: 'pen',
  flowers: 'leaf',
  scarf: 'wish',
  wool: 'wish',
  net: 'wind',
  nail: 'gear',
  plank: 'gear',
  wick: 'moon'
}
const symbol = g => meal[g] || 'bag'
const phases = {pack: '在准备', carry: '路上了', open: '现在可以去', after: '陆续散场', raincheck: '改日再约'}
const scenes = {invite: '在招呼街坊', show: '正在热闹', closing: '快散场了'}
const ribbon = (a, b, i = 'right', primary = false) => btn(a, b, i, 'btn' + (primary ? ' primary' : ''))
const label = (j, n = 29) =>
  `<span class="jobEmblem" style="--coat:#${j.coat.toString(16).padStart(6, '0')}">${I(symbol(j.goods), n)}</span>`
export const isShift = i => Number(i) >= 20 && !!role(Number(i))
const siteLinks = (j, n) =>
  `<div class="streetBreadcrumb"><button data-a="port:site:${j.from}">${e(place(j.from))}</button>${I('right', 14)}<button data-a="port:site:${j.to}">${e(place(j.to))}</button>${n != null ? '<small>已送达 ' + n + ' 趟</small>' : ''}</div>`
function row(person, stage) {
  const j = role(person.id)
  return `<button data-a="port:follow:${j.id}" class="shiftPerson">${label(j, 21)}<span><b>${j.name} <em>${j.job}</em></b><span data-intent="${j.id}">${e(intention(person, stage, place))}</span></span>${I('focus', 17)}</button>`
}
function storyLink(a) {
  if (!a) return ''
  const target = a.phase === 'pack' ? a.from : a.place
  const b = phases[a.phase]
  const stamped = w().street.stamps?.some(t => t.token === a.token)
  const line =
    a.phase === 'after'
      ? a.after
      : a.phase === 'raincheck'
        ? '今天没赶上开场，东西先收好'
        : a.phase === 'open'
          ? a.story
          : a.pack
  return `<section class="localEvent"><small>${I('flag', 16)} 第 ${a.day} 天 · ${b} · ${e(place(target))}</small><h3>${e(a.title)}</h3><p>${e(line)}。</p><div class="actions">${ribbon('port:site:' + target, '去看看', 'focus', true)}${link('port:streetEvent', '前因后果', 'shelf')}${stamped ? '<b class="stampInk">已盖章</b>' : ''}</div></section>`
}
function tableau({stage}) {
  const a = stage.party
  if (!a) return ''
  const show = parties[a.key]
  return `<button data-a="port:site:${show.site}" class="shiftRibbon">${I('flag', 23)}<span><b>${show.title} · ${scenes[a.phase]}</b><small>${place(show.site)} · ${show.story}</small></span>${I('right', 18)}</button>`
}
export function shiftSummary(data, id) {
  const a = data.residents.find(a => a.id === id),
    j = role(id)
  return `<button class="portFocusIn" data-a="port:shift:${id}" title="看看这一班"><span class="hlPortrait">${label(j, 29)}</span><span class="portWho"><strong>${j.name} <em>${j.job}</em> ${I('right', 13)}</strong><small data-intent="${id}">${e(intention(a, data.stage, place))}</small></span></button><button class="hc solid" data-a="port:shift:${id}" title="工作和来路" aria-label="工作和来路">${I('right', 20)}</button>`
}
export function shiftTools(id) {
  return `<div class="followTools"><button class="hc round" data-a="port:shift:${id}">${I('shelf', 17)} 看这一班</button><button class="hc round" data-a="port:street">${I('people', 17)} 街上动态</button></div>`
}
function progress(a) {
  let n =
    a.mode === 'unload'
      ? 3
      : a.cargo
        ? 2
        : a.preparing
          ? 1
          : ['greet', 'homeward', 'indoors'].includes(a.mode)
            ? 4
            : 0
  return `<div class="shiftStages" aria-label="当前进度">${['备料', '动手', '赶路', '交接', '送达'].map((name, i) => `<span class="${i < n ? 'passed' : i === n ? 'current' : ''}">${name}</span>`).join('')}</div>`
}
function logLine(t) {
  const where = place(t.place),
    things = packages[t.goods]

  switch (t.kind) {
    case 'hello':
      return (t.left > 1 ? '又在' : '在') + where + '遇到' + role(t.why).name + '，停下来聊了会儿'
    case 'drop':
      return where + '收到' + things + '，货架上有 ' + t.left + ' 份'
    case 'lift':
      return '带上' + things + '，从' + where + '出发'
    case 'work':
      return t.left == null ? '在' + where + '开始备货' : '从' + where + '领到' + things
    case 'take':
      return where + '收到' + things + '，' + (shops[t.place + '/' + t.goods]?.[1] || '已经取用')
    case 'finish':
      return parties[t.why].line
    case 'invite':
      return parties[t.why].title + '开始招呼街坊'
    case 'perform':
      return parties[t.why].title + '开场了'
    default:
      return ''
  }
}
function shelfText(j, stage) {
  const key = j.to + '/' + j.goods,
    goods = packages[j.goods].substring(2)
  return (
    '送往' +
    place(j.to) +
    ' · ' +
    goods +
    '架上 ' +
    stage.stock[key] +
    ' 份，备货和在途 ' +
    (stage.inbound[key] || 0) +
    ' 份'
  )
}
function recent(log) {
  return `<ol class="shiftLedger">${log
    .slice(-5)
    .reverse()
    .map(
      t =>
        `<li>${t.who ? '<button data-a="port:follow:' + t.who + '">' + role(t.who).name + '</button>' : '<b>' + e(place(t.place)) + '</b>'}<span>${e(logLine(t))}</span></li>`
    )
    .join('')}</ol>`
}
function shop(j, a, s) {
  const p = a.parcel
  return `<section class="shiftBody" data-job="${a.id}"><div class="shiftHeading">${label(j, 26)}<span><b>${e(intention(a, s, place))}</b><small>${a.mode === 'indoors' ? place(j.home) + ' · ' + j.start + ' 时出门' : shelfText(j, s)}</small></span></div>${progress(a)}${siteLinks(j, a.done)}<div class="actions">${ribbon('port:follow:' + a.id, '跟着' + j.name, 'focus', true)}${p ? ribbon('port:trace:' + p.n, '跟这批货', 'bag') : link('port:chain:' + a.id, '看一批货怎么走', 'path')}</div></section>${a.log.length ? '<h3>这一班的脚印</h3>' + recent(a.log) : ''}`
}
const duty = (a, k) => (a.walk.hidden ? null : a.to || a.at)
const flag = {west: 'leaf', east: 'wind', south: 'home', north: 'stars', center: 'bag'}
function onDuty(residents, tab) {
  return residents.filter(a =>
    tab === 'any' ? !a.walk.hidden : tab === 'off' ? a.walk.hidden : !a.walk.hidden && regionOf(duty(a)) === tab
  )
}
function staff(chosen, stage) {
  return chosen.map(a => row(a, stage)).join('') || '<p>这一带暂时清静，待会儿再来。</p>'
}
function sheet(data, tab = 'any') {
  const {residents, stage} = data,
    post = w().street.current
  const locals = residents.filter(a => !a.walk.hidden)
  const chosen = onDuty(residents, tab)
  const tabs = [['any', '当班'], ...Object.keys(districts).map(k => [k, districts[k].name]), ['off', '休息']]
  const stamp = w().street.stamps.length
  return `<div class="stack">${tab === 'any' ? storyLink(post) : ''}<div id="liveMeeting">${tableau(data)}</div>
 <div class="streetHeader"><h3 id="shiftCount">${locals.length} 人当班</h3>${link('port:keepsakes', '群岛印记 · ' + stamp, 'shelf')}</div>
 <div class="actions">${ribbon('port:chain', '跟一批货走', 'bag', true)}${link('port:socialTab:crew','看谁在搭档','network')}${link('port:still', data.paused ? '继续街景' : '暂停街景', data.paused ? 'play' : 'pause')}${link('port:ledger', '交接记录', 'shelf')}</div>
 ${!w().street.linked && tab === 'any' ? '<div class="streetBridge">' + link('port:joinStreet', '让告示也影响居民日程', 'flag') + '</div>' : ''}<div class="shiftTabs">${tabs.map(([k, t]) => `<button data-a="port:street:${k}" aria-pressed="${tab === k}">${t}</button>`).join('')}</div>
 <div class="shiftRows" data-duty="${e(tab)}" data-list="${chosen.map(a => a.id).join()}">${staff(chosen, stage)}</div>
  <p class="shiftTip">这 24 位轮班街坊和镇上的 12 位常住居民共用道路。街景随观看推进，暂存于当前标签页。作息、天气与大活动跟镇上的日历走，街景里的小额交易不会改动居民背包。</p></div>`
}
function routes(data, requested) {
  const examples = [
    [20, '麦子去哪儿了', '谷仓 · 风磨 · 面包房 · 集市 · 公寓'],
    [32, '从海里到餐桌', '鱼市 · 码头 · 集市 · 小筑'],
    [26, '给戏台做新帷幕', '牧场 · 织屋 · 剧场'],
    [28, '山上的一壶茶', '茶寮 · 听泉亭 · 驿站'],
    [30, '把星光画进地图', '钟舍 · 观星台 · 邮局'],
    [36, '铜钉上船', '船坞 · 工坊 · 船坞'],
    [35, '夜班的灯信', '盐仓 · 灯塔 · 钟舍']
  ]
  const {residents, stage} = data
  const list = residents
    .flatMap(a => (a.parcel ? [a.parcel] : []))
    .concat(Object.values(stage.boxes).flat())
    .filter(a => a.legs.length)
  const code = p => p.legs[0].who
  const chosen = +requested
  const rendered = examples.map(([id, name, story]) => {
    const j = role(id),
      p = list.filter(p => code(p) === id).sort((x, y) => y.n - x.n)[0]
    const owner = p && findBatch(data, p.n)
    const next = owner?.owner
    const walking = next && data.residents[next - 20]
    const m = 'port:trace:' + (p ? p.n : -id)
    const why = p ? arrival(owner, stage, w(), place) : null
    const blocked = p ? why?.closed : waiting(j, w(), place)
    const note = walking
      ? role(next).name + ' · ' + intention(walking, stage, place)
      : p
        ? why?.text || '在' + place(owner.place) + '等交接'
        : blocked || '跟着' + j.name + '等下一批'
    return {
      id,
      weight: Number(!!blocked) * 10 - Number(id === chosen),
      html: `<button data-a="${m}" class="traceChoice" data-line="${id}" data-closed="${!!blocked}">${label(j, 26)}<span><b>${name}</b><small>${story}</small><small class="jobNow">${e(note)}</small></span>${I('right', 19)}</button>`
    }
  })
  return `<div class="stack" data-offers="${chosen || 0}"><p>跟着一批货换人，直到小掌柜接走它。点画面上方的货物，可以看交接单。${rendered.some(a => a.weight > 1) ? '灰色的线路在等开工，加速不会改变开门时间。' : ''}</p>${rendered
    .sort((a, b) => a.weight - b.weight)
    .map(a => a.html)
    .join('')}<div class="actions">${link('port:street', '街上动态', 'left')}</div></div>`
}
function moreNotices() {
  if (s.slot !== 'lab') return ''
  return '<div class="actions">' + link('port:nextNotice', '演练到下一张告示', 'next') + '</div>'
}
function joinControl() {
  return `<section class="joinLife"><b>让居民自己决定去不去</b><p>这份演练保留了原来的经历。接入后，空闲的居民会看告示，赶去赴会，带着亲眼见到的事继续生活。</p>${ribbon('port:joinStreet', '看看会改变什么', 'flag')}</section>`
}
function atOpening(a) {
  if (!a.opening || !a.visitors?.length) return ''
  const replies = a.visitors.map(i => link('askEvent:' + a.opening + ':' + i, '问' + title(i), 'chat')).join('')
  const others = a.visitors.includes(0)
    ? ''
    : link('askEvent:' + a.opening + ':0', title(0) + '听说了吗？', 'chat')
  return (
    '<div class="streetTalk"><h3>问问当时在场的人</h3><div class="actions">' + replies + others + '</div></div>'
  )
}
function eventPage() {
  const a = w().street.current
  if (!a) return keepsakes()
  const old = w().street.stamps.some(t => t.token === a.token)
  const present = a.visitors.map(i => title(i)).join('、')
  const origin = place(a.from),
    dest = place(a.place),
    linked = w().street.linked && !a.separate
  const onPurpose = (a.arrivals || []).map(i => title(i))
  const till = 2 - (w().tick - a.tick)
  const step =
    s.slot === 'lab' && till > 0 ? ribbon('port:toMeeting', '演练到开场 · ' + till * 30 + ' 分钟', 'play') : ''
  const lately = onPurpose.length ? '专程赶来的有' + onPurpose.join('、') + '。' : ''
  const members = (a.visitors || []).map(i => link('port:follow:' + i, '跟着' + title(i), 'focus')).join('')
  const label =
    a.phase === 'open' && !old
      ? ribbon('port:stamp:' + a.token, '盖一枚印记', 'bookmark', true)
      : old
        ? link('port:keepsakes', '已收进群岛印记', 'shelf')
        : ''
  const notes = [
    ['起因', a.why + '。' + a.pack + '。'],
    ['在路上', origin + '出发，送往' + dest + '。'],
    [
      '到场',
      a.canceled
        ? '当天不便开场，这一趟没交货。'
        : a.story +
          '。' +
          lately +
          (present ? '开场时在旁边的有' + present + '。' : '开场时没有常住居民在旁边。') +
          (a.topUp ? '缺货的公共货架补上了一份。' : '')
    ],
    ['散场', a.after + '。']
  ]
  return openDialog(
    a.title,
    `<div class="stack"><div class="streetHeader"><b>第 ${a.day} 天 · ${phases[a.phase]}</b>${label}</div><ol class="outingSteps">${notes
      .slice(0, {pack: 1, carry: 2, open: 3, after: 4, raincheck: 3}[a.phase])
      .map(([t, line]) => `<li><b>${t}</b><p>${e(line)}</p></li>`)
      .join(
        ''
      )}</ol><div class="actions">${ribbon('port:site:' + a.place, '去' + dest, 'focus', true)}${link('port:site:' + a.from, origin, 'home')}${step}</div>${members ? `<div class="actions">${members}</div>` : ''}${atOpening(a)}${w().street.linked ? '' : joinControl()}<small class="shiftTip">${linked ? '只有在场的居民才会记得自己听见了什么。' : '这场延续了演练本原来的进度，没有改动居民经历。'}印记由你收藏。</small>${till <= 0 ? moreNotices() : ''}</div>`,
    'compactDialog'
  )
}
function keepsakes() {
  const a = w().street,
    stamps = a.stamps.slice(-32).reverse()
  return openDialog(
    '群岛印记',
    `<div class="stack"><p>开场后可以盖章。这里留着最近 32 枚印记。</p><div class="stampWall">${stamps.map(t => `<button data-a="port:site:${t.place}">${I(flag[regionOf(t.from)] || 'leaf', 28)}<b>${e(t.title)}</b><small>第 ${t.day} 天</small></button>`).join('')}</div>${storyLink(a.current)}${moreNotices()}<h3>最近散场</h3>${
      a.history
        .slice(-7)
        .reverse()
        .map(
          t =>
            `<div class="stampRow"><small>第 ${t.day} 天</small><b>${e(t.title)}</b><p>${t.canceled ? '改期，原料未送达。' : e(t.after) + '。'}</p>${t.canceled ? '' : link('port:site:' + t.place, lastOuting(w(), t.place)?.token === t.token ? '去看看留下的东西' : '去' + place(t.place), 'focus')}</div>`
        )
        .join('') || '<p>今天还没有活动散场。</p>'
    }<div class="actions">${link('port:street', '街上动态', 'left')}</div></div>`
  )
}

function memoryByDoor(k, data) {
  const a = lastOuting(w(), k)
  const page = !a
    ? ''
    : a.phase === 'open'
      ? storyLink(a)
      : `<section class="localEvent"><small>${I('bookmark', 16)} 第 ${a.day} 天 · ${e(a.title)}</small><h3>${e(a.after)}</h3><p>${e(a.why)}。${e(a.story)}。</p><p>最近三天留下的东西可以在门口找到。下次活动会换上新的。</p>${a.visitors.length ? '<div class="actions">' + a.visitors.map(n => link('port:follow:' + n, title(n), 'focus')).join('') + '</div>' : ''}</section>`
  return openDialog(
    place(k) + '的门前',
    `<div class="stack">${page}${a ? atOpening(a) : ''}${stockView(k, data)}<div class="actions">${link('port:keepsakes', '群岛印记', 'shelf')}${link('port:street', '街上动态', 'flag')}</div></div>`,
    'compactDialog'
  )
}
export function stockView(k, data) {
  return `<section class="streetSupplies" data-shelves="${e(k)}">${itemsAt(k, data)}</section>`
}
function itemsAt(k, data) {
  const a = data.residents.filter(t => !t.walk.hidden && ((t.at === k && !t.to) || t.to === k))
  const shelves = Object.entries(data.stage.boxes).filter(([key]) => key.startsWith(k + '/'))
  return `<h3>街坊的交接</h3>${shelves
    .map(([id, rows]) => {
      const j = workers.find(t => t.to + '/' + t.goods === id)
      const p = rows.find(p => p.legs.length)
      return `<div class="streetHeader"><span>${packages[j.goods].slice(2)} · 货架 ${rows.length} / 4</span>${p ? link('port:trace:' + p.n, '追这批货', 'bag') : link('port:follow:' + j.id, '看' + j.name, 'focus')}</div>`
    })
    .join('')}${
    a.length
      ? a
          .slice(0, 3)
          .map(a => row(a, data.stage))
          .join('')
      : !shelves.length
        ? '<small>这一会儿门口很安静。</small>'
        : ''
  }`
}
export const streetCommands = new Set([
  'atDoor',
  'nextNotice',
  'skipNotice',
  'joinStreet',
  'joinOK',
  'toMeeting',
  'street',
  'streetEvent',
  'stamp',
  'keepsakes',
  'ledger',
  'chain',
  'receipt',
  'shift',
  'still'
])
export async function promenade(arg, v, {view, act}) {
  const data = view.street()
  if (arg === 'street') return openDialog('街上此刻', sheet(data, v || 'any'), 'streetDialog')
  if (arg === 'streetEvent') return eventPage()
  if (arg === 'atDoor') return memoryByDoor(v, data)
  if (arg === 'joinStreet') {
    return openDialog(
      '让街坊的活动影响生活',
      `<div class="stack"><p>这是演练镇。接入前会自动留一份存档，以后可以在「存档与回溯」回到这里。</p><p>有空的居民会挑自己感兴趣的活动。赴约、吃饭和休息仍然优先。开场时确实在场的人才会记到自己的经历里，缺货的公共货架最多补上一份。</p><p>已经开场的活动从下次算起。你收藏的纪念章只留在你的册子里。</p><div class="actions">${link('port:street', '先看看', 'left')}${ribbon('port:joinOK', '留档并接入', 'flag', true)}</div></div>`,
      'compactDialog'
    )
  }
  if (arg === 'nextNotice' && s.slot === 'lab') {
    return openDialog(
      '去看下一张告示',
      `<div class="stack"><p>演练镇会按半小时过日子，直到新告示贴出，最多走两天。现在的活动可能散场，订单和约定也会照常进行。</p><div class="actions">${link('port:street', '再看看', 'left')}${link('marks', '存档与回溯', 'bookmark')}${ribbon('port:skipNotice', '往后翻', 'next', true)}</div></div>`,
      'compactDialog'
    )
  }
  if (arg === 'skipNotice' && s.slot === 'lab') {
    const r = await act({op: 'nextNotice'}, {keep: true})
    if (r) {
      if (!w().street.current) toast('这两天没有新告示。')
      return eventPage()
    }
    return
  }
  if (arg === 'joinOK') {
    const r = await act({op: 'joinStreet'}, {keep: true})
    if (r) {
      toast(r.result?.title || '已经接入街坊活动。')
      return w().street.current ? eventPage() : openDialog('街上此刻', sheet(data), 'streetDialog')
    }
  }
  if (arg === 'toMeeting') {
    const a = w().street.current
    if (!a || s.slot !== 'lab') return
    const ticks = 2 - (w().tick - a.tick)
    if (ticks > 0) await act({op: 'advance', ticks}, {keep: true})
    return eventPage()
  }
  if (arg === 'stamp') {
    const r = await act({op: 'stamp', token: Number(v)}, {keep: true})
    if (r) {
      toast(r.result?.title || '已收进群岛印记')
      keepsakes()
    }
    return
  }
  if (arg === 'keepsakes') return keepsakes()
  if (arg === 'receipt') {
    const b = findBatch(data, +v)
    if (!b) return openDialog('这张交接单已经收走了', routes(data), 'compactDialog')
    return openDialog(
      '随货的交接单',
      `<div class="stack" data-receipt="${b.parcel.n}">${receipt(b, data)}</div>`,
      'compactDialog'
    )
  }
  if (arg === 'chain') return openDialog('跟一批货走', routes(data, v), 'compactDialog')
  if (arg === 'shift') {
    const j = role(+v),
      a = data.residents.find(t => t.id === j?.id)
    if (!a) return
    return openDialog(
      j.name + ' · ' + j.job,
      `<div class="stack"><div class="stack" data-fact="${j.id}">${shop(j, a, data.stage)}</div><div class="actions">${link('port:street', '街上此刻', 'left')}${link('port:chain', '其他路线', 'path')}</div></div>`,
      'compactDialog'
    )
  }
  if (arg === 'still') {
    view.command('still')
    close()
    toast(data.paused ? '街景继续。' : '街景已停下。打开街上动态可继续。')
    return
  }
  if (arg === 'ledger') {
    return openDialog(
      '交接记录',
      `<div class="stack"><section class="shiftBody"><h3>这一班已送到 <span id="shiftTotal">${data.stage.drops}</span> 份</h3><p>每一趟都得先取货，再走到收货处交接。柜台只能接待一位街坊，满架就先等一会儿。</p></section><div id="liveLedger">${recent(data.stage.log)}</div><div id="lastSigned">${signed(data.stage)}</div><div class="actions">${link('port:street', '街上动态', 'left')}${link('port:chain', '跟一批货走', 'bag')}</div></div>`
    )
  }
}
const replace = (el, html) => {
  if (!el || el._card === html || el.querySelector(':active')) return
  const picked = el.contains(document.activeElement) ? document.activeElement?.dataset?.a : null
  el.innerHTML = html
  el._card = html
  if (picked)
    $$('[data-a]', el)
      .find(a => a.dataset.a === picked)
      ?.focus({preventScroll: true})
}
function refreshDialog(data, meeting) {
  const {residents, stage} = data
  const ticket = $('[data-receipt]')
  if (ticket) {
    const b = findBatch(data, +ticket.dataset.receipt)
    if (b) replace(ticket, receipt(b, data))
  }
  const offers = $('[data-offers]')
  if (offers && !offers.querySelector(':active')) {
    // Keep buttons in place while the user reads, but never offer a stale parcel.
    const card = document.createElement('div')
    card.innerHTML = routes(data, offers.dataset.offers)
    for (const btn of offers.querySelectorAll('.traceChoice')) {
      const current = card.querySelector('[data-line="' + btn.dataset.line + '"]')
      if (!current) continue
      const txt = current.querySelector('.jobNow').textContent
      if (btn.querySelector('.jobNow').textContent !== txt) btn.querySelector('.jobNow').textContent = txt
      if (btn.dataset.a !== current.dataset.a) btn.dataset.a = current.dataset.a
      btn.dataset.closed = current.dataset.closed
    }
  }
  if (meeting) replace(meeting, tableau(data))
  const count = $('#shiftCount')
  if (count) {
    const text = residents.filter(a => !a.walk.hidden).length + ' 人当班'
    if (count.textContent !== text) count.textContent = text
    const box = $('[data-duty]'),
      visible = onDuty(residents, box.dataset.duty),
      ids = visible.map(a => a.id).join()
    if (box.dataset.list !== ids && !box.querySelector(':active')) {
      replace(box, staff(visible, stage))
      box.dataset.list = ids
    }
  }
  const person = $('[data-fact]')
  if (person) {
    const id = +person.dataset.fact,
      a = residents[id - 20]
    if (a) replace(person, shop(role(id), a, stage))
  }
  const total = $('#shiftTotal')
  if (total) {
    if (total.textContent !== String(stage.drops)) total.textContent = stage.drops
    replace($('#liveLedger'), recent(stage.log))
    replace($('#lastSigned'), signed(stage))
  }
  const shelves = $('[data-shelves]')
  if (shelves) replace(shelves, itemsAt(shelves.dataset.shelves, data))
}
export function refreshStreet(last, data) {
  if (!data || !last) return
  const {stage, residents} = data
  for (const el of $$('[data-intent]')) {
    const a = residents[+el.dataset.intent - 20]
    if (!a) continue
    const txt = intention(a, stage, place)
    if (el.textContent !== txt) el.textContent = txt
  }
  const meeting = $('#liveMeeting')
  if ($('#dialog')?.open) refreshDialog(data, meeting)
  const lead = $('#streetLead'),
    guide = $('#freight')
  if (!lead || !guide) return
  let content = '',
    trace = ''
  if (!last.pocket && !last.hudOff && !['memory', 'yard', 'flight'].includes(last.lens)) {
    if (last.reduced && last.freight)
      content = `<button class="streetTag" data-a="port:menu">已减少动态 · 打开设置</button>`
    else if (data.paused)
      content = `<button class="streetTag" data-a="port:still">${I('play', 17)}继续街景</button>`
    else if (!last.freight && ['pan', 'district', 'site', 'atlas'].includes(last.lens)) {
      const meeting = stage.party,
        now = parties[meeting?.key],
        scene = w().street?.current
      const there = k =>
        last.lens === 'district' ? regionOf(k) === last.focus : last.lens === 'site' ? last.focus === k : true
      const fresh = now && there(now.site)
      const outing = scene && there(scene.place)
      const action = fresh ? 'port:site:' + now.site : outing ? 'port:streetEvent' : ''
      const post=postInSky(w())
      if(isFlying(w(),post)&&(there('square')||post.route.some(t=>there(t.shop)))){
        content=`<button class="streetTag" data-a="port:flight:${post.id}"><i>${I('moon',18)}</i><span><b>${messengers[post.shape].name}来取信</b><small>屋顶夜邮 · 跟着信飞</small></span>${I('right',15)}</button>`
      }else if (action) {
        const small = fresh ? scenes[meeting.phase] : phases[scene.phase]
        const text = fresh ? now.title : scene.title
        content = `<button class="streetTag" data-a="${action}"><i>${I(fresh ? 'flag' : 'stars', 18)}</i><span><b>${e(text)}</b><small>${small} · ${place(fresh ? now.site : scene.place)}</small></span>${I('right', 15)}</button>`
      }
    }
    if (last.freight) {
      const b = findBatch(data, last.freight)
      const buttons = `${last.reduced || b?.state === 'done' ? '' : `<button data-a="port:pace" title="加快街坊的行程，不改小镇日历" aria-label="跟拍速度 ${last.pace} 倍" class="streetPace">${last.pace}×</button>`}<button aria-label="结束跟拍" title="结束跟拍" data-a="port:trace:0">${I('close', 17)}</button>`
      if (last.freight < 0) {
        const id = -last.freight,
          j = role(id),
          a = residents[id - 20]
        const text = waiting(j, w(), place) || '等' + j.name + '拿到下一批货'
        trace = `<div class="freightPanel"><button data-a="port:chain">${I(symbol(j.goods), 23)}<span><b>${e(text)}</b><small>${e(intention(a, stage, place))}</small></span></button>${buttons}</div>`
      } else if (b) {
        const leg = b.parcel.legs.at(-1),
          a = b.owner != null ? residents[b.owner - 20] : null
        const info = arrival(b, stage, w(), place)
        const text =
          b.state === 'done'
            ? info?.taking
              ? '小掌柜接过了' + legName(leg)
              : '这批货已经用上了'
            : b.state === 'shelf'
              ? info?.closed || info?.soon
                ? info.text
                : place(b.place) + (b.rank ? ' · 前面还有 ' + b.rank + ' 份' : ' · ' + (info?.text || '等待取用'))
              : role(b.owner).name + ' · ' + intention(a, stage, place)
        const lane = b.parcel.legs
          .map(q => place(q.from))
          .concat(place(leg.to))
          .join(' › ')
        trace = `<div class="freightPanel"><button data-a="port:receipt:${b.parcel.n}" title="看这批货的交接单">${I(symbol(leg.goods), 23)}<span><b>${e(text)}</b><small>${e(b.state === 'done' && !info?.taking && info?.text ? info.text + ' · 看交接单' : lane)}</small></span></button>${buttons}</div>`
      }
    }
  }
  replace(lead, content)
  replace(guide, trace)
}

function receipt(b, data) {
  const {parcel} = b
  const info = arrival(b, data.stage, w(), place)
  const leg = parcel.legs.at(-1)
  if (!leg) return link('port:chain', '看其他线路', 'path')
  const final = b.state === 'done'
  const title =
    final && info
      ? info.shop[0] + ' · ' + info.text
      : b.state === 'shelf'
        ? info?.text || '已上架'
        : intention(data.residents[b.owner - 20], data.stage, place)
  const rows = parcel.legs.map(q => {
    const j = role(q.who)
    const action = q.dropped != null ? '已送达' : q.left != null ? '在路上' : '备货中'
    return `<li class="receiptLine">${label(j, 24)}<span><b>${j.name} · ${packages[q.goods]}</b><small>${e(place(q.from))}　›　${e(place(q.to))}</small></span><i>${action}</i></li>`
  })
  return `<div class="receiptNote"><small>货单 ${parcel.n}　·　${parcel.legs.length} 人经手</small><h3>${e(title)}</h3></div><ol class="receiptTrack">${rows.join('')}</ol><div class="actions">${ribbon('close', final ? '回到街上' : '继续看', 'focus', true)}${link('port:chain', '跟另一批货', 'path')}${link('port:ledger', '交接记录', 'shelf')}</div>`
}

function signed(stage) {
  if (!stage.finished.length) return ''
  const latest = stage.finished.slice(-5).reverse()
  return `<h3>刚签收的货单</h3><div class="traySlips">${latest
    .map(p => {
      const leg = p.legs.at(-1)
      return `<button data-a="port:receipt:${p.n}">${I(symbol(leg.goods), 17)}<span>${e(place(leg.to))} · ${e(legName(leg))}</span><small>${p.legs.length} 人经手</small>${I('right', 14)}</button>`
    })
    .join('')}</div>`
}
