import {s, w, $, I, e, title, look, pending, btn, link, openDialog, close, toast} from '../town/ui.js'
import {threads} from './pegs.js'
import {stampURL} from './prints.js'
import {loadPlates, models} from './fitting.js'
import {sketchOf} from './dresses.js'
const find = k => sketchOf(w().identity,k)
const owned = k => w().identity.collection.includes(k)
const go = (a, b, c = 'right') => btn(a, b, c, 'btn primary')
const text = (a, b, c = 'right') => link(a, b, c)
const icon = (q, k) =>
  q
    ? {open: '想和你一起做', later: '夹在书里', agreed: '约好要做', worn: '在衣柜里'}[q.status]
    : owned(k)
      ? '在衣柜里'
      : '试试新样子'
const actions = a => '<div class="actions">' + a.filter(Boolean).join('') + '</div>'
let entering = false
export function outfitHUD(k, control,last) {
  const q = find(k),
    n = models.indexOf(k),
    now = w().identity.wear === k && pending()?.look !== k,
    usable = pending()?.look === k
  const back = 'port:fit:' + models[(n + models.length - 1) % models.length],
    next = 'port:fit:' + models[(n + 1) % models.length]
  const label = now ? '现在穿的' : q?.status === 'agreed' || !usable && owned(k) ? '换这身' : usable ? '看愿望' : '看来历'
  const action = !now && (q?.status === 'agreed' || !usable && owned(k)) ? 'wear:' + k+(q?.id?':'+q.id:'') : 'port:soul:' + k
  const nav = [
    [back, '上一身', 'left'],
    ['port:soul:' + k, '造型故事', 'shelf'],
    [action, label, 'wish'],
    ['port:motif:' + k, '纹样', 'pen'],
    [next, '下一身', 'right']
  ]
  $('#portFocus').innerHTML =
    `<button data-a="port:soul:${k}" class="portFocusIn"><span class="hlPortrait">${I('stars', 30)}</span><span class="portWho"><strong>${e(q?.role?.name||look(k).name)} ${I('right', 14)}</strong><small>${e(q?.print ? '「' + q.print.title + '」' : icon(q, k))}</small></span></button>`
  $('#portNav').innerHTML = nav
    .map(([a, b, c]) => control(a, b, c, b === '换这身' ? 'shine' : '', true, 20))
    .join('')
  $('#portTools').innerHTML =
    control('port:turn:-1', '向左转', 'left') +
    control('port:angle', '恢复视角', 'compass', 'homeCtl', false, 23) +
    control('port:turn:1', '向右转', 'right') +
    control('port:zoom:0.87', '拉近', 'plus') +
    control('port:zoom:1.16', '拉远', 'minus')
  $('#helm').innerHTML =
    `<button class="placechip" data-a="port:reset">${I('left', 16)} 试装台 · 返回小镇</button>`
  $('#portGuide').innerHTML =
    `<div class="followTools">${control('port:near',last.closeup?'看一对':'单看桌宠','focus','round',true)}${last.clothes?control('port:uncover',last.bare?'穿外壳':'看内核','eye','round',true):''}${control('port:explain', last.clothes?'外壳概念':'内核概念', 'info', 'round', true)}</div>`
}
function motif(k) {
  const q = find(k),
    can = q && q.id === pending()?.id
  const t = w().tide,
    art = q?.print
  const picture = (a, n = 74) =>
    `<img class="sealPic" width="${n}" height="${n}" src="${stampURL(a.pattern)}" alt="${e(a.title)}">`
  openDialog(
    '把哪段回忆穿在身上',
    `<div class="stack stories">
 ${art ? `<button class="inkHero" data-a="event:${art.id}">${picture(art, 90)}<span><small>${q.manualPrint ? '你挑的图样' : '它自己挑的图样'}</small><b>${e(art.title)}</b><span>从第一次落笔看起 ${I('right', 14)}</span></span></button>` : ''}
 <p>${can ? '挑一张原稿或你们的合印，在衣服和底座预览上一起看看。选定的纹样随设计意向单保存。' : owned(k) ? '穿过的衣服保留当时的纹样。新愿望可以重新挑选。' : '有了这身的愿望，就能把画册里的图样用在衣服上。'}</p>
 ${
   can && t.work.length
     ? `<div class="inkWall">${[...t.work]
         .reverse()
         .map(
           a =>
             `<button data-a="port:applyprint:${a.id}">${picture(a)}<b>${e(a.title)}</b><small>第 ${a.day} 天 · ${a.edition === true ? '合印' : a.told ? '有人用过' : '原稿'}</small></button>`
         )
         .join('')}</div>`
     : ''
 }
 ${actions([can && q.print && text('port:applyprint:clear', q.habit||q.role?'移除主纹样':'只留素色', 'close'), can && q.printEdits?.length && text('port:applyprint:back', '撤回上次选择', 'undo'), can && text('style', '底色与小细节', 'pen'), text('port:studio', '去画室', 'shelf'), text('port:soul:' + k, '看这身的来历')])}</div>`
  )
}
function soul(k) {
  const q = find(k),
    a = pending(),
    v = look(k),
    now = w().identity.wear === k && a?.look !== k
  const f = w().tide.seen.findLast(t => t.look === k)
  let ask = ''
  if (!now && (a?.look !== k && owned(k) || q?.status === 'agreed')) ask = go('wear:' + k+(q?.id?':'+q.id:''), '在镇上换这身', 'wish')
  else if (a?.look === k) ask = go('answer:agreed', '约好一起做', 'heart')
  else if (!owned(k) && !a) ask = go('suggest:' + k, '提议这身造型', 'wish')
  else if (a && a.look !== k) ask = go('port:fit:' + a.look, '看看现在的愿望', 'wish')
  openDialog(
    q?.role?.name||v.name,
    `<div class="stack stories">
 <div class="inkHero muted"><span><small>${e(title(0))}　/　${e(icon(q, k))}${now ? '　·　正在穿' : ''}</small>
 <b>${e(q?.voice || v.phrase)}</b>${q?.role?'<span>'+e(q.story)+'</span>':''}<span>${e(q?.cause || v.voice)}</span></span></div>
 ${q?.habit&&threads(w()).some(m=>m.id===q.habit.id)?`<button class="inkNews" data-a="port:sill:wish.${q.habit.id}">${I('pen',22)}<span><b>${e(q.habit.feature)}是怎么来的</b><small>第 ${q.habit.day} 天 · 和${e(title(q.habit.who))}的手记</small></span>${I('right',16)}</button>`:''}
 ${actions([ask, q && a?.id === q.id && q.status !== 'later' && text('answer:later', '先收好'), a?.look === k && text('style', '改细节', 'pen'), text('port:motif:' + k, '看纹样', 'stars')])}
 ${f ? `<button class="inkNews" data-a="event:${f.id}">${I('people', 22)}<span><b>第 ${f.day} 天 · ${e(title(f.friend))}${f.prev ? '又见到这身' : '见过这身'}</b><small>看看当时发生了什么</small></span></button>` : ''}
 <section><div class="linehead"><h3>沿路留下的事</h3>${text('port:page:' + k, '去愿望簿')}</div>
 <div class="inkList">${(q?.events || w().lastHero)
   .slice(-4)
   .reverse()
   .map(
     h =>
       `<button class="driftLine" data-a="event:${h.id}"><span class="driftMark">${I('pen', 17)}</span><span><b>${e(h.title)}</b><small>第 ${h.day} 天</small></span>${I('right', 14)}</button>`
   )
   .join('')}</div></section>
 <p class="dim">镇里换上衣服，记忆、朋友和正在做的事都跟着它。桌上是 S17 外观试色，还需要单独设计可装配的外壳。</p>
 ${actions([(owned(k) || q) && text('design:' + k, '查看设计意向单', 'download'), text('port:explain', '预览范围', 'info'), text('close', '回试装台')])}</div>`
  )
}
export const fashionModes = new Set(['fit', 'soul', 'motif', 'explain', 'page', 'applyprint'])
export async function fashion(arg, v, {go, respond, act, pause}, key) {
  pause()
  if (arg === 'fit') {
    if (entering) return
    const k = v || pending()?.look || w().identity.wear
    if (!models.includes(k)) return
    entering = true
    try {
      await loadPlates()
      return await respond('port:pocket:' + k)
    } finally {
      entering = false
    }
  }
  if (arg === 'explain')
    return openDialog(
      '试装台能看什么',
      `<div class="stack stories"><div class="inkTip">${I('stars', 32)}<div><b>左边是镇上的它，右边是桌上的它</b><p>点「单看桌宠」后拖动，可以看背面。点「看内核」能对照原形。轻点角色或圆屏，它会跟你打招呼。</p></div></div>
 <p>使用你定型的 S17 方案前壳、圆屏、后壳、底座和底盖。配色、曲面纹样和屏幕表情用于预览。两边为方便比较分别缩放。</p>
 <p>外壳轮廓只供试装预览，原内核文件不变。还需设计分件、配合和磁铁槽，验证转动、拾音和切片后才能试印。</p>
 ${actions([text('close', '继续试装'), text('port:page:' + key, '打开愿望簿')])}</div>`,
      'compactDialog'
    )
  if (arg === 'page') {
    s.currentWish = v
    return go('wishes', {keep: true})
  }
  if (arg === 'soul') return soul(v || key)
  if (arg === 'motif') return motif(v || key)
  if (arg === 'applyprint') {
    const q = pending()
    if (!q || q.look !== key) return
    if (v === String(q.print?.id) && q.manualPrint) return close()
    const data = await act({
      op: 'changePrint',
      id: q.id,
      art: ['clear', 'back'].includes(v) ? null : +v,
      undo: v === 'back'
    })
    if (data) toast(data.result.title)
  }
}
