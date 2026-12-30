export const packages = {
  grain: '一捆麦穗',
  flour: '一袋面粉',
  bun: '一篮圆面包',
  cider: '一瓶苹果汁',
  wool: '一包羊毛',
  scarf: '一卷花布',
  leaf: '一包茶叶',
  tea: '一壶山茶',
  star: '一枚星铃',
  letter: '一封蓝信',
  fruit: '一篮苹果',
  ink: '一瓶靛墨',
  net: '一篓鲜鱼',
  salt: '一罐海盐',
  fish: '一盒盐渍鱼',
  wick: '一只灯盏',
  plank: '一块船板',
  nail: '一盒铜钉',
  flowers: '一捧绣球花',
  poster: '一叠节目单',
  parcel: '一件包裹',
  song: '一张船票',
  paper: '一幅地图',
  milk: '一瓶牛奶'
}
// name, vocation, style, coat, workbench, receiving shelf, output, input,
// home, shift start/end, speed, work.
const book = [
  ['麦芽', '收麦人', 3, 0x538947, 'barn', 'windmill', 'grain', null, 'barn', 6, 19, 2.024, '把晾干的麦子扎成捆'],
  [
    '布谷',
    '磨粉师',
    10,
    0x407dae,
    'windmill',
    'oven',
    'flour',
    'grain',
    'windmill',
    6,
    20,
    2.232,
    '摇筛子，把粗麦粒分开'
  ],
  [
    '栗卷',
    '面包学徒',
    1,
    0xe78948,
    'oven',
    'square',
    'bun',
    'flour',
    'inn',
    6,
    20,
    2.188,
    '裹上糖粉，等面包出炉'
  ],
  ['雪绒', '早点铺跑堂', 8, 0x7062b2, 'square', 'inn', 'bun', 'bun', 'inn', 7, 20, 2.47, '挑一篮给住客的面包'],
  [
    '梨汁',
    '果园采摘员',
    9,
    0xc85a44,
    'orchard',
    'barn',
    'fruit',
    null,
    'orchard',
    7,
    19,
    2.048,
    '挑出有红晕的苹果'
  ],
  [
    '小扁',
    '榨汁人',
    2,
    0x929c51,
    'barn',
    'loom',
    'cider',
    'fruit',
    'hearth',
    7,
    19,
    2.42,
    '把苹果碾碎，拧紧瓶盖'
  ],
  ['朵朵', '牧羊人', 7, 0xdc7741, 'ranch', 'loom', 'wool', null, 'ranch', 6, 19, 1.881, '把轻飘飘的羊毛捆好'],
  ['线团', '织工', 8, 0xa14664, 'loom', 'stage', 'scarf', 'wool', 'hearth', 7, 20, 1.978, '量好尺寸，收起织梭'],
  ['茶白', '焙茶师', 6, 0x52934c, 'tea', 'grotto', 'leaf', null, 'tea', 7, 21, 1.831, '翻一翻刚焙好的茶叶'],
  ['石泉', '煮茶人', 3, 0x478a96, 'grotto', 'lodge', 'tea', 'leaf', 'lodge', 7, 20, 2.067, '等泉水刚好冒起小泡'],
  ['悠塔', '守钟学徒', 4, 0x4e84be, 'belfry', 'tower', 'star', null, 'belfry', 8, 22, 2.433, '校准星铃的音高'],
  ['青柚', '山间邮差', 5, 0x239586, 'post', 'lodge', 'letter', null, 'lodge', 7, 20, 2.511, '给山里的信盖邮戳'],
  ['沙丁', '赶海人', 7, 0x247c8e, 'net', 'dock', 'net', null, 'net', 5, 19, 2.298, '给鱼篓里铺一层湿草'],
  ['小咸', '晒盐人', 2, 0xc1784c, 'salt', 'boats', 'salt', null, 'salt', 6, 19, 1.86, '把细盐封进陶罐'],
  [
    '白浪',
    '鱼市掌勺',
    10,
    0x4798b8,
    'dock',
    'square',
    'fish',
    'net',
    'hearth',
    6,
    19,
    2.233,
    '把海鱼抹上盐，装进木盒'
  ],
  ['灯豆', '掌灯人', 11, 0x42688e, 'salt', 'beacon', 'wick', null, 'beacon', 16, 6, 1.953, '换好灯芯，擦亮灯罩'],
  ['舟子', '船匠', 6, 0x885335, 'boats', 'mill', 'plank', null, 'boats', 6, 20, 2.091, '刨掉木板边的毛刺'],
  ['铜雀', '工坊信使', 5, 0xb55a3e, 'mill', 'boats', 'nail', 'plank', 'boats', 7, 20, 2.268, '把船钉数进木盒'],
  [
    '团花',
    '花店学徒',
    9,
    0x529673,
    'florist',
    'stage',
    'flowers',
    null,
    'hearth',
    7,
    21,
    2.022,
    '用旧信纸包好绣球花'
  ],
  ['阿笺', '剧场报幕员', 4, 0x994765, 'post', 'stage', 'poster', null, 'inn', 8, 20, 2.377, '把节目单一张张叠齐'],
  [
    '桃米',
    '花巷管家',
    8,
    0x9a7046,
    'square',
    'hearth',
    'fish',
    'fish',
    'hearth',
    7,
    20,
    2.071,
    '替邻居挑一份晚餐'
  ],
  ['小鹿', '绘图员', 3, 0x7381b7, 'tower', 'post', 'paper', 'star', 'inn', 8, 20, 2.316, '照着星铃描一张新地图'],
  [
    '萤石',
    '夜巡员',
    11,
    0x275563,
    'beacon',
    'belfry',
    'letter',
    'wick',
    'beacon',
    17,
    7,
    2.273,
    '记下灯塔的交班时间'
  ],
  ['弯月', '寄夜信的人', 2, 0x48508d, 'inn', 'beacon', 'letter', null, 'inn', 20, 6, 2.077, '封好写给守灯人的信']
]
export const workers = book.map(
  ([name, job, shape, coat, from, to, goods, need, home, start, end, speed, task], i) => ({
    id: i + 20,
    name,
    job,
    shape,
    coat,
    from,
    to,
    goods,
    need,
    home,
    start,
    end,
    speed,
    task
  })
)
export const role = id => workers[id - 20]
export const stationKey = (k, g) => k + '/' + g
export const producers = Object.fromEntries(workers.map(j => [stationKey(j.to, j.goods), j]))
export const shiftOpen = (job, h) =>
  job.start < job.end ? h >= job.start && h < job.end : h >= job.start || h < job.end
export const keyOf = j => stationKey(j.to, j.goods)
export const gets = j => j.need && stationKey(j.from, j.need)
export const takenBy = new Set(workers.map(gets).filter(Boolean))
export const parties = {
  firstLoaf: {
    title: '第一篮出炉',
    site: 'square',
    who: [22, 23],
    prop: 'bun',
    story: '面包的香气把早客从拱廊里引出来。',
    line: '分完热面包，把干净的篮子套在一起。'
  },
  masks: {
    title: '小小彩排',
    site: 'stage',
    who: [27, 38, 39],
    prop: 'scarf',
    needs: ['poster', 'flowers'],
    story: '新帷幕到了。报幕员先试一句开场白，等伙伴接唱。',
    line: '散了场，外套和花束留在后台。'
  },
  teaBreak: {
    title: '亭下分茶',
    site: 'lodge',
    who: [28, 29, 31],
    prop: 'tea',
    story: '壶嘴刚冒白汽。送信的先把邮包放下来。',
    line: '空壶吹凉了，下一趟带回山里。'
  },
  harbor: {
    title: '给第一条船引航',
    site: 'boats',
    who: [33, 36, 37],
    prop: 'nail',
    needs: ['salt'],
    story: '船钉和盐罐都齐了。大家抬手给湾里的船摇旗。',
    line: '用过的木箱堆回吊机旁。'
  },
  sails: {
    title: '蓝旗鱼市',
    site: 'dock',
    who: [32, 34, 40],
    prop: 'net',
    story: '渔汛正好，鲜鱼的第一筐要开秤了。',
    line: '码头小贩掸了掸蓝旗上的水。'
  },
  starNight: {
    title: '巡灯碰头会',
    site: 'beacon',
    who: [35, 42, 43],
    prop: 'wick',
    story: '晚班的街坊在塔下对一遍灯号。',
    line: '最后一盏灯亮起，夜巡又出发了。'
  },
  daySweep: {
    title: '风磨换班',
    site: 'windmill',
    who: [20, 21, 24],
    prop: 'grain',
    story: '换班前，把漏下的麦粒分给小鸟。',
    line: '地面扫净了，等下一阵风。'
  }
}
export const modeName = {
  chat: '和街坊打招呼',
  indoors: '在家休息',
  rest: '收拾随身物品',
  toWork: '去开工',
  queue: '在门前等候',
  wait: '等下一批原料',
  work: '动手做东西',
  carry: '送货中',
  unload: '交到收货人手里',
  greet: '和店里的人打招呼',
  homeward: '收工回家',
  enter: '推门回家',
  leave: '出门上工',
  wander: '在附近歇一会儿',
  browse: '在店前走走',
  gather: '去赴约',
  watch: '在看热闹',
  retry: '等路口空出来'
}
export function intention(person, book, place) {
  const j = role(person.id),
    k = person.mode
  if (k === 'chat')
    return (
      (person.chat.count > 1 ? '又碰见了' : '和') +
      role(person.chat.with).name +
      (person.chat.count > 1 ? '，停下来聊两句' : '打招呼')
    )
  if (k === 'carry' || k === 'retry') return '把' + packages[j.goods] + '送去' + place(j.to)
  if (k === 'work') return j.task
  if (k === 'homeward') return '忙完了，回' + place(j.home)
  if (k === 'toWork') return '回' + place(j.from) + (j.need ? '接下一份活' : '备货')
  if (k === 'wait') return j.need && !book.stock[gets(j)] ? '还缺' + packages[j.need] : '让收货处先腾出位置'
  if (k === 'watch' || k === 'gather')
    return (k === 'watch' ? '参加' : '赶去') + (parties[book.party?.key]?.title || '街坊聚会')
  if (k === 'indoors') return '在' + place(j.home) + '休息'
  return modeName[k] || '歇一会儿'
}

// Follow a real batch even between two people. A shelf is a first-in,
// first-out queue, so an earlier customer's cargo can't be mistaken for it.
export function findBatch({residents, stage}, n) {
  if (!n) return null
  for (const a of residents)
    if (a.parcel?.n === n) return {state: a.cargo ? 'carry' : 'work', owner: a.id, parcel: a.parcel, place: a.at}
  for (const [key, rows] of Object.entries(stage.boxes)) {
    const p = rows.find(a => a.n === n)
    if (p) return {state: 'shelf', owner: null, place: key.split('/')[0], parcel: p, rank: rows.indexOf(p)}
  }
  const p = stage.finished.find(t => t.n === n)
  return p ? {state: 'done', owner: null, place: p.legs.at(-1).to, parcel: p} : null
}
