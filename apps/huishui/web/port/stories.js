import {laterLink} from './serials.js'
import {
  s,
  w,
  D,
  lab,
  $,
  $$,
  I,
  e,
  sprite,
  title,
  look,
  stamp,
  place,
  empty,
  btn,
  link,
  inTicks,
  request,
  query,
  openDialog,
  toast
} from '../town/ui.js'
import {paint, stampURL, saveInk} from './prints.js'

const desk = () => w().tide,
  cat = () => D().portCatalog
const recipe = k => D().recipes[k]?.name || '手艺'
const big = (a, b, c = '') => btn(a, b, c, 'btn primary')
const soft = (a, b, c = '') => btn(a, b, c, 'btn lineButton')
const task = (a, b, c = '') => big('port:' + a, b, c)
const dot = (a, b, c = 'right') => link('port:' + a, b, c)
const what = (id, text = '看当天') => (id ? link('event:' + id, text, 'right') : '')
const buttons = ls => '<div class="actions">' + ls.filter(Boolean).join('') + '</div>'
const tagWhen = t => (t ? '第 ' + t.day + ' 天' : '')
const galleryPic = (a, width = 90) =>
  `<img width="${width}" height="${width}" class="sealPic" src="${stampURL(a.pattern)}" alt="${e(a.title)}">`
const byId = id => [...desk().work, ...desk().imported].find(t => t.id === +id)
function line(id, name, body, lead = '') {
  return `<button class="driftLine" data-a="event:${id}"><span class="driftMark">${lead || I('clock', 20)}</span><span><b>${e(name)}</b><small>${e(body)}</small></span>${I('right', 14)}</button>`
}
function chapterHead(t) {
  if (!t)
    return `<div class="inkTip">${sprite(0, 59)}<div><b>先过几天自己的日子</b><p>有过两件值得记下的经历，${e(title(0))}才会动笔。可以先一起在玻璃温室种一枝花。</p>${dot('pocket:garden', '去温室')}</div></div>`
  const result = {open: '惦记着', trying: '已经动手', done: '画进了本子', changed: '先搁一搁'}[t.status]
  const art = desk().work.find(a => a.id === t.print)
  return `<div class="inkTip">${art ? galleryPic(art, 89) : sprite(0, 67)}<div>
   <small>第 ${t.day} 天　·　${result}　·　${t.by === 'deepseek' ? 'DeepSeek 参与' : '自己想到的'}</small>
   <h3>${e(t.thought)}</h3>
   <p>${e(t.why)}${t.status === 'done' ? '这回试的是' + recipe(t.key) + '。' : t.status === 'changed' ? '这次没赶上，纸还留着。' : e(t.expect)}</p>
   ${buttons([art ? dot('art:' + art.id, '打开图样', 'pen') : what(t.id, '念头的来历'), dot('wonder', '其他念头', 'stars')])}
 </div></div>`
}
function trail() {
  const z = desk(),
    p = w().people[0],
    hint = z.notes.slice(-12).reverse()
  const last = z.work.findLast(a => a.told)
  const next = w().promises.filter(t => [t.a, t.b].includes(0) && t.due >= w().tick)
  const kept = z.loans?.find(a => !a.back)
  const candidates = z.thoughts.slice(-6).reverse()
  openDialog(
    '这几天，' + title(0) + '在忙什么',
    `<div class="stack stories">
 ${chapterHead(candidates[0])}
 ${buttons([task('follow:0', '跟着它', 'focus'), soft('chat:0', '聊一句', 'chat'), dot('pocket:home', '去家里看看', 'home')])}
 ${last ? `<section><h3>作品有了去处</h3><button class="inkNews" data-a="port:art:${last.id}">${sprite(last.borrow.by, 51)}<span><b>${e(title(last.borrow.by))}用上了「${e(last.title)}」</b><small>${e(last.told.line)}</small></span>${I('right')}</button></section>` : ''}
 ${next.length || kept ? `<section><h3>还记得的约定</h3>${next.map(t => line(t.id, stamp(inTicks(t.due)) + ' · 约了' + title(t.a || t.b), place(t.place) + '，' + (t.verb || '见一面'), sprite(t.a || t.b, 35))).join('')}${kept ? line(kept.sign, '阿野的木牌还在这里', '收摊以后再见到阿野，就会还回去。', sprite(2, 35)) : ''}</section>` : ''}
 <section><div class="linehead"><h3>从各自的角度听</h3>${dot('knows', '谁听谁说的')}</div><p class="dim">${e(p.doing)}。${e(p.why)}</p></section>
 <section><div class="linehead"><h3>日子里的小变化</h3><div class="kinJump">${laterLink()}${link('month', '看生活月历')}</div></div>
 <div class="inkList">${
   hint.length
     ? hint
         .map(t =>
           line(
             t.id,
             '第 ' + t.day + ' 天 · ' + t.title,
             t.story,
             t.others.length
               ? sprite(t.others[0], 36)
               : I(t.type === 'echo' ? 'mail' : t.type === 'bloom' ? 'leaf' : 'stars', 18)
           )
         )
         .join('')
     : w()
         .lastHero.map(t => line(t.id, t.title, t.story))
         .join('')
 }</div></section>
 ${candidates.length ? `<details class="printMore"><summary>那些试过的想法 · ${z.ideas} 次</summary>${candidates.map(t => line(t.id, recipe(t.key) + ' · ' + {open: '还在想', trying: '正在做', done: '已画出来', changed: '先收起来'}[t.status], t.why)).join('')}</details>` : ''}
 ${buttons([link('hooks', '工具会怎么说', 'chat'), link('goto:theater', '回放剧场', 'movie'), link('goto:wishes', '愿望簿', 'wish')])}</div>`
  )
}
async function hears() {
  const z = desk(),
    history = z.known.slice(-6).reverse()
  const entries = await Promise.all(history.map(t => query('detail', {id: t.id}).catch(() => null)))
  openDialog(
    '一件事，几种说法',
    `<div class="stack stories"><p>有人在场，有人只是经过。听别人说的，会记得消息是从谁那里来的。</p>${
      history.length
        ? history
            .map((a, k) => {
              const ev = entries[k]?.event
              if (!ev) return ''
              const i = ev.actors[0] ?? a.from
              const stranger = w().people.find(
                p => !ev.actors.includes(p.id) && !z.memory[p.id].some(t => t.id === ev.id)
              )
              return `<section class="reportCard"><div class="linehead"><strong>${e(ev.title)}</strong>${what(a.id)}</div><div class="inkActors">${sprite(a.from, 39)}${e(title(a.from))} ${I('right', 16)} ${sprite(a.to, 39)}${e(title(a.to))} ${what(a.via, '第 ' + a.told + ' 天聊过')}</div>${buttons([link('askEvent:' + a.id + ':' + i, '问' + title(i), 'chat'), link('askEvent:' + a.id + ':' + a.to, '问' + title(a.to), 'chat'), stranger && link('askEvent:' + a.id + ':' + stranger.id, '也问问' + title(stranger.id), 'chat')])}</section>`
            })
            .join('')
        : empty('等街坊们聊到一件亲眼见过的事。', 'chat')
    }${buttons([dot('trail', '回到近况'), link('goto:graph', '关系图谱')])}</div>`
  )
}
function studio() {
  const z = desk(),
    recent = [...z.work, ...z.imported].sort((a, b) => b.id - a.id)
  const a = z.work.findLast(t => t.told) || z.work.at(-1)
  openDialog(
    '桌边画室',
    `<div class="stack stories">
   ${a ? `<button class="inkHero" data-a="port:art:${a.id}">${galleryPic(a, 112)}<span><small>${tagWhen(a)}　/　${a.told ? '远处的回音' : '最近的原稿'}</small><b>${e(a.title)}</b><span>${a.told ? e(title(a.told.by)) + '拿去做了' + e(a.use.as) + '。' : e(D().recipes[a.pattern.item].motif) + '，画了整整三遍。'}</span><em>沿着图样走一遍 ${I('right', 16)}</em></span></button>` : chapterHead(z.thoughts.at(-1))}
   ${buttons([task('pocket:home', '布置小屋', 'home'), soft('port:travel', '从码头出发', 'wind'), dot('letter', '收发拓片', 'mail')])}
   <div class="linehead"><h3>${e(title(0))}的画册</h3><span class="dim">${z.made} 张原稿　${z.used} 份已用上</span></div>
   ${recent.length ? `<div class="inkWall">${recent.map(a => `<button type="button" data-a="port:art:${a.id}">${galleryPic(a)}<b>${e(a.title)}</b><small>${a.code ? '远方寄来' : a.edition === true ? '与我合印' : a.told ? '已有回音' : a.borrow ? '借去拓印' : a.kept ? '留在家里' : tagWhen(a)}${z.house.art?.id === a.id ? ' · 展出中' : ''}</small></button>`).join('')}</div><small class="dim">留在手边的最近 18 张作品和 12 张来稿。喜欢的图样可以保存到电脑。</small>` : empty('有了作品，会在这里看到第一张画稿。', 'pen')}
   ${buttons([dot('pocket:garden', '种一枝花', 'leaf'), dot('trail', '最近的想法', 'shelf'), link('goto:wishes', '看看愿望', 'wish')])}</div>`.replace(
      '小满的画册',
      e(title(0)) + '的画册'
    )
  )
}
function drawArt(id) {
  const a = byId(id)
  if (!a) return studio()
  const q = w().tide.thoughts.find(t => t.id === a.trial)
  const g = D().recipes[a.pattern.item],
    shape = cat().icons[a.pattern.detail],
    recipient = a.borrow?.by
  const ferry = desk().letters.find(l => l.id === a.sent)
  const islet = cat().islets[ferry?.to]
  const card = desk().house.art?.id === a.id
  const owner = w().identity.wishes.find(t => t.print?.id === a.id)
  openDialog(
    a.title,
    `<div class="stack stories">
 <div class="inkHero muted">${galleryPic(a, 126)}<span><small>${tagWhen(a)}　/　${a.code ? '来自另一座镇子' : a.edition === true ? '一起拓印' : '画册原稿'}</small><b>${e(g.name)}</b><span>${e(g.motif)}。右下角藏着一枚${e(shape)}。</span></span></div>
 ${buttons([a.trial && task('stroll:' + a.id, '沿街看回忆', 'movie'), soft('port:hang:' + a.id, card ? '去小屋看' : '挂到小屋', 'home'), !a.edition && !a.code && soft('port:ink:' + a.id, '一起合印', 'pen'), dot('png:' + a.id, '保存图样', 'download')])}
 <section class="inkList">
 ${q ? line(q.id, '起初的念头', q.thought + ' ' + q.why, sprite(0, 38)) : ''}
 ${q?.start ? line(q.start, '动手试了试', q.expect, I('stars', 20)) : ''}
 ${q?.fault ? line(q.fault, '中间出了点小岔子', g.flaw + '。', I('clock', 18)) : ''}
 ${line(a.id, a.code ? '打开信封' : a.edition === true ? '和你一起拓印' : '画好一张新图样', a.title, I('pen', 19))}
 ${a.kept ? '<p class="dim" style="padding:12px">先留给自己。' + e(a.kept.why) + '</p>' : ''}
 ${a.borrow ? line(a.borrow.id, '在' + place(a.borrow.place) + '碰见' + title(recipient), title(recipient) + '拓了一份。', sprite(recipient, 38)) : ''}
 ${a.use ? line(a.use.id, '第 ' + a.use.day + ' 天 · ' + place(a.use.place), '用在了' + a.use.as + '上。' + (a.told ? '' : '画图的人还不知道。'), I('home', 20)) : ''}
 ${a.told ? line(a.told.id, title(recipient) + (a.told.post ? '托邮局捎了话' : '亲口说'), a.told.line, sprite(recipient, 38)) : ''}
 ${owner ? line(owner.id, '走进一页愿望', '给' + look(owner.look).name + '留一枚只有这段日子才有的图案。', I('wish', 19)) : ''}
 ${ferry ? line(ferry.returned || ferry.id, '寄往' + islet.name, ferry.answer || '随渡船出海，最快 ' + stamp(inTicks(ferry.due)) + ' 回港。', I('mail', 19)) : ''}
 ${a.receipt ? line(a.receipt, '收到了展出回执', '它在另一座镇子住过。', I('mail', 19)) : ''}
 </section>
 ${recipient ? buttons([soft('askEvent:' + a.borrow.id + ':' + recipient, '听' + title(recipient) + '讲', 'chat'), dot('site:' + (a.use?.place || a.borrow.place), '去那里看看')]) : ''}
 ${!a.code && !a.sent ? `<section><h3>随渡船出发</h3><p class="dim">寄给镇外的虚构邻居。过一天，等白天的回船。</p>${buttons(Object.entries(cat().islets).map(([k, v]) => soft('port:ship:' + a.id + '.' + k, v.name, 'wind')))}</section>` : ''}
 ${buttons([!a.code && dot('export:' + a.id + '.print', '导出给朋友的拓片', 'download'), a.code && a.display && dot('export:' + a.id + '.receipt', '导出展出回执', 'download'), dot('studio', '回到画册')])}</div>`
  )
}

function ink(a) {
  if (!a || a.code || a.edition) return studio()
  const draft = {...a.pattern, tint: (a.pattern.tint + 1) % paint.length}
  openDialog(
    '挑一种颜色，一起合印',
    `<div class="stack stories">
  <div id="inkStage" class="inkHero muted">${galleryPic({pattern: draft, title: a.title}, 157)}<span><small>沿用原稿的轮廓</small><b id="inkName"></b><span>画架会换上这张新稿，原稿留在画册。也可能有街坊来借走一份。</span></span></div>
  ${[
    ['tint', '油墨', cat().hues],
    ['edge', '纸边', ['双圈', '花瓣', '方笺']],
    ['detail', '角落的纹样', D().fields.map(f => cat().icons[f])]
  ]
    .map(
      ([k, text, options]) =>
        `<div><h3>${text}</h3><div class="inkChoose">${options.map((o, i) => `<button type="button" data-swatch="${k}" value="${i}">${k === 'tint' ? '<i style="background:' + paint[i] + '"></i>' : ''}${e(o)}</button>`).join('')}</div></div>`
    )
    .join('')}
  <div class="actions end">${dot('art:' + a.id, '回到原稿')}<button id="pressInk" type="button" class="btn primary">${I('pen')}印一张</button></div></div>`
  )
  const set = () => {
    $('#inkStage img').src = stampURL(draft)
    $('#inkName').textContent = cat().hues[draft.tint] + cat().icons[draft.shape]
    for (const b of $$('[data-swatch]'))
      b.setAttribute(
        'aria-pressed',
        String(draft[b.dataset.swatch] === (b.dataset.swatch === 'detail' ? D().fields[+b.value] : +b.value))
      )
    $('#pressInk').dataset.a = 'port:imprint:' + a.id + '.' + draft.tint + '.' + draft.edge + '.' + draft.detail
  }
  for (const b of $$('[data-swatch]'))
    b.onclick = () => {
      draft[b.dataset.swatch] = b.dataset.swatch === 'detail' ? D().fields[+b.value] : +b.value
      set()
    }
  set()
}
function letter(call) {
  openDialog(
    '和另一座小镇交换',
    `<div class="stack stories">
  <div class="inkTip">${I('mail', 39)}<div><b>给朋友寄一枚拓片</b><p>打开自己的图样，点「导出给朋友的拓片」。把那个小文件交给朋友，由对方在这里收下。朋友挂上画以后，能再导出一张展出回执。</p>${dot('studio', '挑一幅画')}</div></div>
  <label class="printDrop">${I('download', 23)} 选择拓片或展出回执
  <input id="fromAway" type="file" accept=".json,application/json" aria-label="选择拓片或回执"></label><p id="fileTip" role="status"></p>
  <small>两个小镇不必同时在线。文件中只有图案、色号、制品代号和格式信息。回执只按图样匹配，无法核验对方身份。没有自动上传。</small>
  ${buttons([dot('travel', '和故事里的小岛通信', 'wind'), dot('studio', '回到画室')])}</div>`
  )
  const field = $('#fromAway'),
    tip = $('#fileTip'),
    run = s.data.run
  field.onchange = async () => {
    try {
      const f = field.files?.[0]
      if (!f) return
      if (f.size > 2070) throw Error('文件太大。只接受小镇导出的拓片或回执。')
      const card = JSON.parse(await f.text())
      if (!field.isConnected || run !== s.data.run) return
      if (
        card?.format !== 'huishui-print-1' ||
        !card.pattern ||
        typeof card.code !== 'string' ||
        card.code.length !== 16
      )
        throw Error('请选洄水镇的拓片文件。')
      const {shape, detail, item, tint, edge} = card.pattern
      tip.innerHTML = ''
      const node = document.createElement('button')
      node.className = 'btn primary'
      node.innerText = card.kind === 'receipt' ? '确认收下展出回执' : '确认收下这枚拓片'
      node.onclick = async () => {
        if (s.data.run !== run) return
        const data = await call({
          kind: 'receive',
          card: {
            kind: card.kind,
            format: card.format,
            code: card.code,
            pattern: {shape, detail, item, tint, edge}
          }
        }).catch(error => {
          tip.textContent = error.message
        })
        if (data) {
          if (card.kind === 'print') drawArt(data.result.id)
          else studio()
        }
      }
      tip.appendChild(node)
    } catch (error) {
      tip.textContent = error instanceof SyntaxError ? '文件格式无法读取。' : error.message
    }
  }
}
function travel() {
  const z = desk()
  openDialog(
    '回声码头 · 往返小岛',
    `<div class="stack stories">
  <div class="portLinks">${Object.entries(cat().islets)
    .map(
      ([k, a], i) => `<button data-a="port:pocket:${k}" class="lilIsland lil-${k}">
    <strong>${a.name}</strong><small>${i ? '在星盘与流萤间找花籽' : '找一阵会唱歌的海风'}</small>
    <span>${I(i ? 'stars' : 'wind', 61)}</span>
    <em>${z.stamps.filter(t => t.site === k).length} / 3　·　登岛 ${I('right', 15)}</em></button>`
    )
    .join('')}</div>
  <button class="inkNews" data-a="port:pocket:pond">${I('stars', 28)}<span><b>旁边还有一座流光池</b><small>投光，等鱼靠近，把它的灯影带回月牙桥。</small></span>${I('right', 17)}</button>
  <p>你以访客身份出海，${e(title(0))}继续在镇上生活。点小岛上的光点，把见到的东西带回来，送它一个新念头。每处每天可以发现一次。</p>
  ${z.trips
    .slice(-3)
    .reverse()
    .map(a => line(a.id, a.name, cat().islets[a.site].name + ' · ' + tagWhen(a), I('wind', 19)))
    .join('')}
  ${buttons([dot('pocket:garden', '去种花', 'leaf'), dot('studio', '带作品去交换', 'pen'), dot('site:dock', '回码头')])}</div>`
  )
}
function flowerPlot(index) {
  const z = desk(),
    p = z.garden[index],
    f = cat().flowers[p?.key],
    seeds = Object.keys(z.seeds)
  openDialog(
    '玻璃温室 · 第 ' + (index + 1) + ' 盆',
    `<div class="stack stories">
  ${
    !p
      ? `<h3>想种什么？</h3><div class="portLinks">${seeds
          .map(k => {
            const a = cat().flowers[k]
            return `<button data-a="port:sow:${index}.${k}" class="portTile seedTile" ${z.seeds[k] ? '' : 'disabled'}><i style="--fl:${paint[a.tint]}">✿</i><span>${e(a.name)} × ${z.seeds[k]}<small>${e(z.seeds[k] ? a.detail : k === 'tide' ? '去听风礁找种子' : '去落星庭找种子')}</small></span></button>`
          })
          .join(
            ''
          )}</div><p>种好后浇一次水。过夜、长够五小时，最早清晨六点开花。下雨或第二天老林到点浇水，也能自己长。摘花时会收回一粒种子。</p>`
      : `<div class="inkTip"><i class="bud" style="--fl:${paint[f.tint]}">✿</i><div><b>${f.name}　·　${p.bloom ? '开花了' : p.water ? '正在长大' : '刚刚播种'}</b><p>${p.bloom ? f.detail + '。带回家，或寄给一位朋友。' : p.water ? '第 ' + p.day + ' 天种下，由' + p.water + '浇过水。等过了夜，最早 ' + stamp(inTicks(Math.max(p.tick + 10, p.wet + 2))) + ' 之后，白天来看。' : '给它浇一点水吧。'}</p>${p.water ? '' : task('water:' + index, '浇一次水', 'rain')}</div></div>
  ${
    p.bloom
      ? `<div class="actions">${task('vase:' + index, '带回小屋插花', 'home') + what(p.bloom, '回想花开的那天')}</div>
  <h3>也可以寄给朋友</h3><div class="castGifts">${D()
    .cast.slice(1)
    .map(a => `<button data-a="port:gift:${index}.${a.id}">${sprite(a.id, 42)}${e(a.name)}</button>`)
    .join('')}</div>`
      : ''
  }`
  }
  ${buttons([dot('travel', '去小岛找稀有种子', 'wind'), lab() && soft('skip:48', '到明天这时', 'next'), link('close', '回温室')])}</div>`,
    'compactDialog'
  )
}
async function wonder() {
  const pkg = await query('thoughts'),
    c = s.data.cloud,
    z = desk(),
    current = z.thoughts.at(-1)
  openDialog(
    '如果换个主意',
    `<div class="stack stories">
 <div class="inkTip">${sprite(0, 63)}<div><b>${current ? recipe(current.key) + ' · ' + {open: '还在想', trying: '正在动手', done: '已有作品', changed: '先搁着'}[current.status] : '刚刚安家'}</b><p>${e(current?.thought || '等攒到两件新经历再开始。')}</p></div></div>
 ${
   pkg.options.length
     ? `<h3>手边还有这些可能</h3>${pkg.options.map(a => `<section class="reportCard"><b>${a.name}</b><p>${e(a.hint)}</p>${buttons(a.evidence.map(t => what(t.id, '第 ' + t.day + ' 天 · ' + t.type)))}</section>`).join('')}
 <small>这次会带上生活习惯、季节、天气、最近三次尝试和这些备选的事实编号、日期、品类与缘由。不会带聊天、手记、姓名或信件正文。计一次 API 调用，可能付费。它只能挑一项，说说想法，接下来做什么仍由镇上的生活决定。</small>
 <details class="printMore"><summary>查看会发出的生活资料</summary><pre>${e(JSON.stringify(pkg, null, 2))}</pre></details>`
     : empty(
         current?.status === 'trying' ? '手头的活还没做完，忙完以后再想吧。' : '等有了新经历，再来想一想。',
         'stars'
       )
 }
 ${buttons([c.ready && pkg.options.length ? task('dream', '同意并试想一次', 'stars') : '', soft('cloudSettings', c.ready ? '模型设置' : '配置 DeepSeek', 'gear'), dot('trail', '回近况')])}
 </div>`
  )
}

function sendFile(card, label) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(card, null, 2)], {type: 'application/json'})),
    a = document.createElement('a')
  a.href = url
  a.download = '洄水镇-' + label + '-' + card.code.slice(0, 7) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 12000)
}
export const routes = new Set(
  'trail studio art ship hang ink png imprint export letter travel find garden gift vase sow water wonder dream knows'.split(
    ' '
  )
)
export async function stories(arg, v, {respond, act, go, pause, refresh}) {
  pause()
  const parts = String(v || '').split('.'),
    [id, k, t, d] = parts,
    idx = Number(id),
    j = desk()
  const call = (body, options) => act({op: 'tide', ...body}, options)
  switch (arg) {
    case 'trail':
      return trail()
    case 'knows':
      return hears()
    case 'studio':
      return studio()
    case 'art':
      return drawArt(idx)
    case 'travel':
      return travel()
    case 'garden':
      return flowerPlot(idx)
    case 'letter':
      return letter(call)
    case 'ink':
      return ink(byId(id))
    case 'ship':
      if (await call({kind: 'ship', id: idx, to: k})) drawArt(idx)
      return
    case 'hang': {
      if (j.house.art?.id !== idx || !j.house.art.pinned) if (!(await call({kind: 'hang', id: idx}))) return
      return respond('port:pocket:home')
    }
    case 'imprint': {
      const data = await call({kind: 'imprint', id: idx, tint: +k, edge: +t, detail: d})
      if (data) drawArt(data.result.id)
      return
    }
    case 'export':
      return sendFile(await query('postcard', {id: idx, kind: k}), k === 'receipt' ? '展出回执' : '旅行拓片')
    case 'png': {
      const a = byId(id)
      if (a) saveInk(a.pattern, a.title)
      return
    }
    case 'find': {
      const sky = cat().islets[id],
        day = w().day,
        key = +k
      const seen = j.trips.find(t => t.site === id && t.index === key && t.day === day)
      if (seen) return toast('今天已经带回了' + seen.name + '。明天再来吧。')
      const data = await call({kind: 'find', site: id, index: key})
      if (data) toast('捡到' + sky.finds[key] + '　·　' + cat().flowers[sky.seed].name + ' × 1')
      return
    }
    case 'sow':
      if (await call({kind: arg, index: idx, seed: k}, {message: '种好了。再点花盆可以浇水。'})) return
      return
    case 'water':
    case 'gift':
    case 'vase': {
      const data = await call({kind: arg, index: idx, ...(arg === 'gift' ? {who: +k} : {})})
      if (data) {
        toast(data.result.title)
        if (arg === 'vase') await respond('port:pocket:home')
      }
      return
    }
    case 'wonder':
      return wonder()
    case 'dream': {
      const b = $('[data-a="port:dream"]')
      if (b) {
        b.disabled = true
        b.textContent = '想一想…'
      }
      try {
        const res = await request('think', {run: s.data.run, expected: s.data.revision, consent: true})
        await refresh(true)
        if (b?.isConnected) {
          if (res.changed) trail()
          else {
            const msg = document.createElement('p')
            msg.className = 'dim'
            msg.textContent = res.reason
            b.parentElement.before(msg)
          }
        } else toast(res.line || res.reason)
      } finally {
        if (b?.isConnected) {
          b.disabled = false
          b.textContent = '同意并试想一次'
        }
      }
      return
    }
  }
}
