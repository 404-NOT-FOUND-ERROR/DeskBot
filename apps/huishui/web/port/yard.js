import {s, w, D, $, I, e, title, btn, link, openDialog, close, toast, sprite} from '../town/ui.js'
import {stampURL} from './prints.js'
import {fabrics} from './balcony.js'
const yard = () => w().tide?.yard,
  cat = () => D().portCatalog.yard
const arts = () => [...w().tide.work, ...w().tide.imported].reverse()
const pos = t => t.x + 6 * t.z
const clone = v => JSON.parse(JSON.stringify(v))
const cell = i => ({x: i % 6, z: Math.floor(i / 6)})
const symbol = {
  tent: 'flag',
  stool: 'home',
  tea: 'heart',
  tree: 'leaf',
  planter: 'leaf',
  pond: 'rain',
  lamp: 'moon',
  scope: 'stars',
  music: 'music',
  wheel: 'wind',
  kite: 'wind',
  art: 'pen',
  buns: 'bread',
  beacon: 'moon',
  comet: 'stars',
  seedling: 'leaf'
}
const go = (key, text, icon = 'right') => btn('port:' + key, text, icon, 'btn lineButton')
const light = (key, text, icon = 'right') => btn('port:' + key, text, icon, 'btn primary')
const active = () => state?.items.find(v => pos(v) === index)
let book = null,
  state = null,
  index = -1,
  editing = false,
  history = [],
  redo = [],
  changed = false
function load() {
  const a = yard() || cat()?.templates.tea
  if (!a) return
  state = clone({floor: a.floor, items: a.items, art: a.art || null})
  book = {edit: yard()?.edit || 0, run: s.data.run}
  index = -1
  editing = false
  history = []
  redo = []
  changed = false
}
export const baseYard = () => cat()?.templates?.tea
export function yardDirty() {
  return editing && changed && book?.run === s.data.run
}
function memory() {
  history.push({state: clone(state), index})
  if (history.length > 32) history.shift()
  redo = []
  changed = true
}
function stock(i) {
  const q = active(),
    available = t => !cat().items[t][2] || yard()?.gifts?.[t]
  const names = Object.keys(cat().items).filter(available)
  openDialog(
    q ? '换一件摆设' : '想放点什么',
    `<div class="stack">
 <p>第 ${1 + Math.floor(i / 6)} 排，第 ${(i % 6) + 1} 格。摆好以后，点空地就可以把它挪过去。</p>
 <div class="yardGoods">${names.map(k => `<button data-a="port:furnish:${k}">${I(symbol[k], 26)}<b>${e(cat().items[k][0])}</b>${cat().items[k][2] ? '<small>街坊的礼物</small>' : ''}</button>`).join('')}</div>
 <div class="actions">${go('yardPlain', '暂时不放', 'left') + go('layout', '换一套布置', 'home')}</div></div>`
  )
}
function grid() {
  openDialog(
    '小院平面图',
    `<div class="stack"><p>点已有物件来选中它，再点另一格就能移过去。两格都有东西时会交换。</p>
 <div class="yardPlan">${Array.from({length: 24}, (_, i) => {
   const t = state.items.find(o => pos(o) === i),
     txt = t ? cat().items[t.key][0] : '空地'
   return `<button data-a="port:cell:${i}" aria-label="第 ${1 + Math.floor(i / 6)} 排，第 ${(i % 6) + 1} 格，${e(txt)}" class="${i === index ? 'active' : ''}">${t ? I(symbol[t.key], 21) + e(txt) : I('plus', 16)}</button>`
 }).join('')}</div>
 <div class="actions">${go('yardPlain', '取消选择') + go('layout', '换一套布置', 'home')}</div></div>`
  )
}
function layout() {
  openDialog(
    '给小院换个样子',
    `<div class="stack"><b>从一套摆法开始</b>
 <div class="portLinks">${
   Object.entries(cat().templates)
     .map(([k, t], j) => go('plan:' + k, t.name, ['heart', 'moon', 'pen'][j]))
     .join('') + go('plan:clear', '清空摆设', 'trash')
 }</div>
 <b>挑一块地面</b><div class="portLinks">${cat()
   .floors.map((t, j) => (j === state.floor ? light : go)('pave:' + j, t, 'home'))
   .join('')}</div>
 <p>确认之前都可以撤销。画架上的画可以从小满的画册里选。巷口、走道和栏杆保留给街坊通行。</p></div>`.replace(
      '小满的画册',
      e(title(0)) + '的画册'
    )
  )
}
function gallery() {
  const art = arts()
  if (!art.length) return toast('等有了第一张图样再挂上吧。')
  openDialog(
    '把图样挂到门外',
    `<div class="stack"><p>小院里的画架会一起换画。</p><div class="inkWall">${art.map(t => `<button data-a="port:yardPrint:${t.id}"><img class="sealPic" width="82" src="${stampURL(t.pattern)}" alt=""><b>${e(t.title)}</b></button>`).join('')}</div></div>`
  )
}
function visits() {
  const y = yard(),
    entries = [...(y?.book || [])].reverse(),
    gifts = Object.keys(y?.gifts || {})
  openDialog(
    '门边的留言簿',
    `<div class="stack stories">
 <div class="inkTip">${I('mail', 32)}<div><b>${gifts.length ? '摆件 · ' + gifts.map(t => e(cat().items[t][0])).join('、') : '给路过的人留个座'}</b>
 <p>${y ? '只有路过月牙巷、手头有空又对摆设感兴趣的街坊，才可能停下来。小满回家翻到留言，才会知道这里发生了什么。' : '小院还没有开放。选定摆设，点「开放小院」，街坊就有机会来看看。'}</p></div></div>
 ${entries
   .map(
     t => `<div class="yardLetter">${sprite(t.by, 50)}<div><small>第 ${t.day} 天 · ${e(title(t.by))}在${e(t.what)}旁</small>
 <p>${e(t.line)}</p>${t.read ? '<small>第 ' + t.readDay + ' 天，' + e(title(0)) + '读过了。' + (t.gift ? '收到了' + e(cat().items[t.gift][0]) + '。' : '') + '</small>' : '<small>还在等' + e(title(0)) + '回家翻到这页。</small>'}
 <div class="actions">${link('event:' + t.id, '那天的来访') + (t.read ? link('event:' + t.read, '读到的那一刻') : '') + link('chat:' + t.by, '聊一句', 'chat')}</div></div></div>`
   )
   .join('')}
 <div class="actions">${go('yardEdit', '去布置', 'home') + go('yard', '回到小院', 'left')}</div>
 </div>`.replace('小满回家', e(title(0)) + '回家')
  )
}
export function yardHUD(control) {
  if (!state || book?.run !== s.data.run) load()
  if (!state) return
  const current = active(),
    house = yard(),
    g = house?.book.at(-1),
    i = current?.key
  const label = i ? cat().items[i][0] : editing ? '布置小院' : '海风小院'
  const help = current
    ? '点另一格移动 · 再点取消'
    : editing
      ? '点空地添加 · 点摆设调整'
      : !house
        ? '样板摆法 · 开放后街坊可以来访'
        : g
          ? title(g.by) + '在' + g.what + '旁留过言'
          : '沿着木栈道，等街坊路过'
  const buttons = editing
    ? current
      ? [
          ['yardTurn', '转向', 'redo'],
          ['yardDye', '换色', 'pen'],
          ['yardShop', '替换', 'bag'],
          ...(i === 'art' ? [['yardGallery', '选画', 'shelf']] : []),
          ['yardAway', '收起', 'trash'],
          ['yardPlain', '完成', 'check']
        ]
      : [
          ['yardGrid', '平面图', 'map'],
          ['layout', '整套', 'home'],
          ['yardUndo', '撤销', 'undo'],
          ['yardRedo', '重做', 'redo'],
          ['yardView', '预览', 'eye']
        ]
    : [
        ['yardEdit', '布置', 'home'],
        ['visits', '留言簿', 'mail'],
        ['yardSave', !house ? '开放小院' : changed ? '保存改动' : '已开放', 'check'],
        ['photo', '拍照', 'photo']
      ]
  const render = ([a, t, k]) => control('port:' + a, t, k, '', true, 21)
  $('#portNav').innerHTML = buttons.map(render).join('')
  $('#portFocus').innerHTML =
    `<button class="portFocusIn" data-a="port:${editing ? 'yardGrid' : 'visits'}"><span class="hlPortrait">${I(symbol[i] || 'home', 28)}</span>
  <span class="portWho"><strong>${e(label)} ${I('right', 12)}</strong><small>${e(help)}</small></span></button>`
  $('#helm').innerHTML = `<button class="placechip" data-a="port:leaveYard">${I('left', 16)} 返回小镇</button>`
  $('#portTools').innerHTML =
    control('port:turn:-1', '左转', 'left') +
    control('port:yardAngle', '俯瞰', 'compass') +
    control('port:turn:1', '右转', 'right') +
    control('port:zoom:0.86', '拉近', 'plus') +
    control('port:zoom:1.16', '拉远', 'minus')
  const row = editing
    ? [['yardSave', house ? '保存改动' : '开放小院', 'check'], ...(current ? [['yardUndo', '撤销', 'undo']] : [])]
    : []
  $('#portGuide').innerHTML =
    '<div class="followTools">' +
    row.map(([a, b, c]) => control('port:' + a, b, c, 'round', true)).join('') +
    '</div>'
  $('#deckTop').innerHTML =
    `<span class="yardBadge">${I('leaf', 19)} 海风小院　${state.items.length} / ${cat().limit}</span><div class="portRight">${control('port:photo', '拍照', 'photo', 'round') + control('port:leaveYard', '离开', 'close', 'round')}</div>`
}
export const yardModes = new Set(
  'yard yardView yardAngle yardDye yardEdit yardTurn yardAway yardPlain yardGrid yardShop yardUndo yardRedo yardSave layout plan pave cell furnish visits yardGallery yardPrint leaveYard giveUp'.split(
    ' '
  )
)
export async function yardAction(arg, v, {camera, act, pause, go: move}) {
  pause()
  if (!cat()) return toast('正在载入小院。请刷新后再试。')
  if (!state || book?.run !== s.data.run || (!yardDirty() && book.edit !== (yard()?.edit || 0))) load()
  function refresh(reset = false) {
    close()
    camera('yard', {yard: state, index, editing, reset})
  }
  switch (arg) {
    case 'leaveYard':
      if (changed)
        return openDialog(
          '还没保存这次布置',
          `<div class="stack"><p>保留原来的样子，或保存这次改动。</p><div class="actions">${go('giveUp', '放弃改动', 'left') + light('yardSave', '保存改动', 'check') + btn('close', '再看看')}</div></div>`,
          'compactDialog'
        )
    // fall through
    case 'giveUp':
      load()
      close()
      return camera('reset')
    case 'yard':
      if (s.page !== 'port') await move('port')
      if (!changed) load()
      break
    case 'yardAngle':
      return refresh(true)
    case 'visits':
      return visits()
    case 'yardEdit':
      editing = true
      index = -1
      break
    case 'yardView':
      editing = false
      index = -1
      break
    case 'yardPlain':
      index = -1
      break
    case 'yardGrid':
      return grid()
    case 'layout':
      return layout()
    case 'plan': {
      memory()
      index = -1
      editing = true
      if (v === 'clear') state.items = []
      else {
        const t = clone(cat().templates[v])
        state.items = t.items
        state.floor = t.floor
        if (v === 'art') state.art = arts()[0] || null
      }
      break
    }
    case 'pave':
      memory()
      state.floor = +v
      break
    case 'cell': {
      if (!editing) {
        if (state.items.find(t => pos(t) === +v)?.key === 'art' && state.art && !changed)
          return (
            s.page === 'port' &&
            openDialog(
              state.art.title,
              `<div class="stack stories"><div class="inkHero muted"><img src="${stampURL(state.art.pattern)}" width="121" alt=""><b>${e(state.art.title)}</b></div><div class="actions">${go('yardEdit', '更换摆设') + go('visits', '看看留言')}</div></div>`,
              'compactDialog'
            )
          )
        editing = true
      }
      if (v === 'open') {
        index = -1
        break
      }
      const n = +v,
        t = active(),
        u = state.items.find(t => pos(t) === n)
      if (t) {
        if (n === index) index = -1
        else {
          memory()
          Object.assign(t, cell(n))
          if (u) Object.assign(u, cell(index))
          index = n
        }
      } else {
        index = n
        if (!u) {
          refresh()
          return stock(n)
        }
      }
      break
    }
    case 'yardShop':
      return stock(index)
    case 'yardGallery':
      return gallery()
    case 'yardPrint':
      memory()
      state.art = arts().find(t => t.id === +v)
      break
    case 'furnish': {
      if (!active() && state.items.length >= cat().limit) return toast('给街坊留条小路吧，先收一件再放。')
      memory()
      const t = {...cell(index), key: v, tint: 0, r: 0}
      if (active()) Object.assign(active(), t)
      else state.items.push(t)
      if (v === 'art') state.art ??= arts()[0] || null
      break
    }
    case 'yardTurn':
      if (active()) {
        memory()
        active().r = (active().r + 1) % 4
      }
      break
    case 'yardDye':
      if (active()) {
        memory()
        active().tint = (active().tint + 1) % fabrics.length
      }
      break
    case 'yardAway':
      if (active()) {
        memory()
        state.items = state.items.filter(t => pos(t) !== index)
        index = -1
      }
      break
    case 'yardUndo':
    case 'yardRedo': {
      const undo = arg === 'yardUndo',
        save = (undo ? history : redo).pop()
      if (!save) return toast(undo ? '已经回到开始了。' : '没有可以重做的改动。')
      ;(undo ? redo : history).push({state, index})
      state = save.state
      index = save.index
      changed = history.length > 0
      break
    }
    case 'yardSave': {
      if (!changed && yard()) return visits()
      if (
        yard() &&
        state.floor === yard().floor &&
        JSON.stringify(state.items.slice().sort((a, b) => pos(a) - pos(b))) === JSON.stringify(yard().items) &&
        state.art?.id === yard().art?.id
      ) {
        load()
        refresh()
        return toast('和原来一样，小院已经开放。')
      }
      const data = await act({
        op: 'tide',
        kind: 'yard',
        edit: book.edit,
        layout: {floor: state.floor, items: state.items, art: state.art?.id}
      })
      if (data) {
        load()
        toast('布置好了。等街坊自己逛过来吧。')
      }
      break
    }
  }
  refresh()
}
