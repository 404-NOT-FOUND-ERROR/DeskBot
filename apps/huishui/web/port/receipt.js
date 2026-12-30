// The local ledger is the source for the shop window, the parcel lens and
// receipts. Nothing that happens on this clock awards a journal entry or item.
import {openAt, outposts} from './districts.js'
import {gets, keyOf, role, shiftOpen, workers, packages} from './guild.js'

export const docks = ['dock', 'net', 'boats']
export const shops = {
  'inn/bun': ['公寓厨房', '分到住客的早餐篮里', 'cat', 0xe9a35a, 0xb84a47],
  'loom/cider': ['织工的小桌', '倒进了织工歇手时的小杯子', 'lamb', 0xfff0cf, 0x9456ab],
  'stage/scarf': ['剧场后台', '裁成了下一场戏的帷幕', 'hare', 0xf4b4bc, 0x3c76a6],
  'stage/flowers': ['剧场花台', '插进了舞台边的花瓶', 'lamb', 0xffefd6, 0xd0627e],
  'stage/poster': ['剧场前台', '留给了下一场来的观众', 'cat', 0xd5a37e, 0x39837b],
  'lodge/tea': ['驿站茶房', '倒进了歇脚客的茶盏', 'hare', 0xffedd3, 0x458a69],
  'lodge/letter': ['驿站信箱', '交给了山里等信的客人', 'cat', 0x90b2bc, 0x3c6798],
  'boats/salt': ['船坞库房', '装进了下一趟的船粮箱', 'cat', 0xe7af73, 0x466da0],
  'boats/nail': ['修船棚', '交给了补船板的木匠', 'otter', 0xc58254, 0x3c6798],
  'hearth/fish': ['小筑餐桌', '端上了街坊共用的餐桌', 'otter', 0xb5714f, 0x458a69],
  'post/paper': ['邮局分信台', '铺在了邮差分信的桌上', 'hare', 0xe4b991, 0x38888b],
  'belfry/letter': ['山钟值班室', '交给了山上核对灯号的守钟人', 'lamb', 0xedcebd, 0x3c6798],
  'beacon/letter': ['灯塔值班室', '送进了夜巡人的值班室', 'cat', 0x90b2bc, 0xc54647]
}
export function shiftBlock(j, w, hour) {
  if (!shiftOpen(j, hour)) return 'shift'
  if (w.sky === 'wind' && (docks.includes(j.from) || docks.includes(j.to))) return 'wind'
  if (j.start > j.end) return null
  for (const k of [j.from, j.to]) if (outposts[k] ? !openAt(k, hour) : w.stations[k]?.open === false) return k
  return null
}
const consumer = Object.fromEntries(workers.filter(j => j.need).map(j => [gets(j), j]))
export function waiting(j, w, place) {
  const d = new Date(w.at + w.tz * 60000)
  const block = shiftBlock(j, w, d.getUTCHours() + d.getUTCMinutes() / 60)
  if (!block) return ''
  if (block === 'shift') return j.name + '已收工，' + j.start + ' 时起当班'
  if (block === 'wind') return '风浪大，' + j.name + '等靠岸'
  return place(block) + '休息中，' + j.name + '等开门'
}
export const legName = leg => packages[leg.goods]?.slice(2) || '货'
export function arrival(b, stage, w, place) {
  if (!b || !b.parcel.legs.length) return null
  const leg = b.parcel.legs.at(-1),
    key = keyOf(role(leg.who))
  const shop = shops[key]
  if (b.state === 'done' && shop) {
    const age = stage.t - b.parcel.used
    return {shop, taking: age >= 0 && age < 1.82, text: shop[1]}
  }
  if (b.state !== 'shelf') return null
  if (shop) {
    const due = stage.orders.find(o => o.key === key)
    const soon = b.rank === 0 && due && due.at - stage.t < 1.65
    return {shop, soon, text: soon ? '小掌柜来取' + legName(leg) + '了' : '等' + shop[0] + '来取'}
  }
  const j = consumer[key]
  if (!j) return null
  const why = waiting(j, w, place)
  if (why) return {closed: true, text: why}
  const a = stage.stock[keyOf(j)] + (stage.inbound[keyOf(j)] || 0)
  if (a >= 4) return {text: place(j.to) + '的货架满了，等腾出位置'}
  return {text: '等' + j.name + '来取'}
}
