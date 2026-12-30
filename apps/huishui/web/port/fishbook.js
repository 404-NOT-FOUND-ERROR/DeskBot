import {w, D, I, e, title, btn, link, openDialog, toast} from '../town/ui.js'
const book = () => D().portCatalog.fishBook
const hex = n => '#' + n.toString(16).padStart(6, '0')
const pond = () => w().tide.pond
const go = (a, b, c = 'right') => btn('port:' + a, b, c, 'btn primary')
const act = (a, b, c = 'right') => link('port:' + a, b, c)
const svg = (f, size = 83, mystery = false) => {
  const c = mystery ? '#97aaa6' : hex(f.body),
    a = mystery ? '#668a83' : hex(f.fin),
    b = mystery ? '#c2d2bd' : hex(f.spot)
  const s = f.shape
  const top = {
    puff: 'M30 31L23 15L36 21L39 8L47 18L56 10L58 23L72 14L66 31Z',
    ray: 'M36 31Q21 2 62 6Q40 17 58 23L69 20Q64 37 36 31Z',
    petal: 'M37 27C16 16 30 1 41 14C40 0 56 3 52 15C67 4 68 22 51 26Z',
    horn: 'M40 25Q46 10 25 9Q47 1 58 26Z',
    wing: 'M36 25Q10 19 8 4Q37 3 53 23Z',
    star: 'M52 27L49 13L41 10L51 8L55 0L58 7L67 8L60 14L62 20L55 17Z',
    bead: 'M44 27Q46 8 36 14A8 8 0 1 1 51 9L51 26Z',
    dart: 'M30 26Q40 9 12 6Q49 6 59 29Z'
  }[s]
  return `<svg width="${size}" height="${size * 0.82}" viewBox="-5 -3 98 80" aria-hidden="true">
 <g fill="${a}"><path d="M31 37Q19 19 4 20Q-1 34 8 41Q-4 57 8 62Q22 60 31 37Z"/><path d="${top}"/></g>
 <ellipse fill="${c}" cx="50" cy="40" rx="33" ry="${s === 'puff' ? 29 : 22}"/>
 <path d="M23 49Q64 59 82 42Q81 60 51 63Q29 61 23 49Z" fill="${b}"/>
 <path d="M46 39Q29 38 24 50Q41 54 46 39Z" fill="${a}"/>
 <g fill="${b}"><circle cx="37" cy="29" r="3"/><circle cx="46" cy="26" r="3"/><circle cx="54" cy="30" r="2.4"/></g>
 <g fill="#233946"><circle cx="67" cy="36" r="5"/><circle cx="68" cy="34" r="1.7" fill="#fffbe3"/><path d="M76 45Q79 44 83 45" fill="none" stroke="#233946" stroke-width="1.8" stroke-linecap="round"/></g></svg>`
}
function fishBook(inPool) {
  const a = pond(),
    current = w().shoal
  const available = f => current.swim.indexOf(f.key)
  const card = f => {
    const it = a.book.find(t => t.key === f.key),
      now = available(f) >= 0
    const action =
      !it && !now
        ? ''
        : it
          ? 'port:scale:' + f.key
          : now && inPool
            ? 'port:cast:' + available(f)
            : 'port:pocket:pond'
    return `<button data-a="${action}" class="fishCard ${it ? 'seen' : now ? 'here' : ''}" ${!it && !now ? 'disabled' : ''}>${svg(f, 65, !it && !now)}
   <b>${it || now ? e(f.name) : '待相遇'}</b><small>${it ? '第 ' + it.day + ' 天 · ' + it.phase : now && inPool ? '投光引它来' : now ? '此刻在潮池' : '随潮水轮换'}</small></button>`
  }
  openDialog(
    '潮池拓影册',
    `<div class="stack stories"><div class="linehead"><h3>${current.phase} · 这会儿游来三条鱼</h3><span>${a.book.length} / 8</span></div>
 <p class="dim">${inPool ? '点水面投光。等金圈亮起来，再点一次收光。慢慢来，没有时间限制。' : '每隔六个镇上小时，潮水会带来另一群鱼。每天同一时间也能遇到新面孔。'}</p>
 <div class="fishGrid">${[...current.swim, ...Object.keys(book()).filter(k => !current.swim.includes(k))].map(k => card(book()[k])).join('')}</div>
 <div class="actions">${inPool ? btn('close', '回到水边', 'left', 'btn primary') : go('pocket:pond', '去流光池', 'stars')}${act('bridge', '去月牙桥', 'home')}${act('travel', '码头', 'wind')}</div></div>`
  )
}
function scale(key, fresh = false) {
  const f = book()[key],
    z = pond(),
    q = z.book.find(b => b.key === key)
  if (!q) return fishBook(false)
  const lamps = z.lamps
    .map((lamp, n) => {
      const a = lamp?.key === key
      return `<button class="fishSlot" data-a="port:light:${n}.${a ? 'off' : key}" aria-pressed="${a}">
   ${lamp ? svg(book()[lamp.key], 43) : I('plus', 22)}
   <b>${n + 1} · ${a ? '收起' : lamp ? '换灯' : '挂灯'}</b></button>`
    })
    .join('')
  openDialog(
    fresh ? '鱼儿回去了，光留下了' : f.name,
    `<div class="stack stories">
 <div class="inkHero muted">${svg(f, 113)}<span><small>第 ${q.day} 天 · ${q.phase} · ${D().skyNames[q.sky]}</small><b>${e(f.name)}</b><span>${e(f.line)}</span></span></div>
 <section><h3>给月牙桥挂一盏鱼灯</h3><div class="fishLamp">${lamps}</div>
 <p class="dim">从左到右，选一个灯位。挂好的灯可以换，也可以收起。${q.noticed ? e(title(0)) + '已经认出了它。' : '等' + e(title(0)) + '路过码头，也许会留意到。'}</p></section>
 <div class="actions">${go('bridge', '去桥上看', 'focus')}${act('fishbook', '翻拓影册', 'shelf')}${q.noticed ? link('event:' + q.noticed, '看它发现灯的那一刻', 'heart') : ''}${link('close', '收好', 'close')}</div></div>`
  )
}
export const waterModes = new Set(['rub', 'light', 'scale', 'fishbook'])
export async function waterAction(arg, v, {respond, act, pause}, inPool) {
  pause()
  if (arg === 'fishbook') return fishBook(inPool)
  if (arg === 'scale') return scale(v)
  if (arg === 'rub') {
    const first = !pond().book.some(a => a.key === v)
    if (first && !(await act({op: 'tide', kind: 'rub', fish: v}))) return
    return scale(v, first)
  }
  if (arg === 'light') {
    const [i, k] = v.split('.'),
      old = pond().lamps[i]
    const r = await act({op: 'tide', kind: 'lamp', slot: Number(i), fish: k === 'off' ? null : k}, {keep: true})
    if (r) {
      scale(k === 'off' ? old.key : k)
      toast(r.result.title)
    }
  }
}
