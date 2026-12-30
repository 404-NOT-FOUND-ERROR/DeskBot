// Street coordinates are shared by cartography, simulation, footpaths and art.
// x is east, z is south. The third coordinate of each lot faces out the door.
export const districts = {
  center: {
    name: '洄水街',
    color: '#e3a44d',
    short: '钟楼和集市',
    focus: [-0.6, -0.1, 1.8, 34.17, -0.157, 0.684],
    stop: 'square'
  },
  west: {
    name: '金穗原',
    color: '#d28330',
    short: '风车、麦田和牧场',
    focus: [-36.17, -2.39, 4.93, 35.84, -0.239, 0.591],
    stop: 'windmill'
  },
  north: {
    name: '云栈岭',
    color: '#568a91',
    short: '瀑布、天池和山钟',
    focus: [-0.25, -35.136, 7.64, 37.16, 0.177, 0.546],
    stop: 'belfry'
  },
  east: {
    name: '潮灯港',
    color: '#427aa4',
    short: '船坞、鱼市和灯塔',
    focus: [37.19, -1.13, 4.74, 34.78, 0.366, 0.612],
    stop: 'beacon'
  },
  south: {
    name: '花眠洲',
    color: '#cb757f',
    short: '花街、邻居和露天剧场',
    focus: [0.57, 31.95, 2.88, 31.218, -0.232, 0.664],
    stop: 'stage'
  }
}
export const quarters = Object.keys(districts).slice(1)
export const outposts = {
  barn: [
    'west',
    '麦穗谷仓',
    -41.51,
    -7.85,
    0.32,
    2.37,
    1.73,
    5.26,
    6,
    19,
    '割下来的麦子先在檐下晒干，才装袋去磨。'
  ],
  windmill: [
    'west',
    '白翼风磨',
    -31.82,
    -7.48,
    -0.21,
    2.19,
    1.89,
    8.79,
    6,
    20,
    '风把磨盘推起来，新磨的粉送到洄水街烤第一炉。'
  ],
  ranch: [
    'west',
    '棉云牧场',
    -42.28,
    2.05,
    0.54,
    2.32,
    1.61,
    5.15,
    6,
    19,
    '小羊在矮墙后晃荡。剪下的羊毛沿海岸去找织工。'
  ],
  orchard: [
    'west',
    '苹果压榨坊',
    -32.32,
    5.87,
    -0.19,
    1.91,
    1.57,
    4.97,
    7,
    20,
    '掉在草里的果子会沾露水，榨出来的汁带一点青草味。'
  ],
  grotto: ['north', '听泉亭', -10.37, -32.89, 0.37, 1.92, 1.66, 4.8, 6, 21, '用一根空心芦管就能听见湖底的回声。'],
  belfry: [
    'north',
    '云海钟舍',
    3.34,
    -43.64,
    -0.07,
    2.42,
    1.92,
    8.38,
    6,
    22,
    '每逢换班，钟声沿着山脊去叫醒下一班人。'
  ],
  tea: [
    'north',
    '青釉茶寮',
    10.63,
    -34.57,
    -0.38,
    2.49,
    1.82,
    5.63,
    7,
    21,
    '山上的茶要先摊凉，焙好后才交给送茶人。'
  ],
  lodge: [
    'north',
    '雪松驿站',
    -3.03,
    -26.44,
    0.14,
    1.9,
    1.38,
    4.92,
    6,
    22,
    '出岭的人在这里换一双干袜子，再把信件带下山。'
  ],
  net: [
    'east',
    '鱼汛摊',
    28.83,
    -4.65,
    0.22,
    2.12,
    1.43,
    3.81,
    5,
    19,
    '鱼筐前有一道蓝漆，每天第一船靠岸就擦掉一截。'
  ],
  beacon: [
    'east',
    '晚星灯塔',
    43.14,
    -8.02,
    -0.48,
    1.98,
    1.87,
    9.43,
    0,
    24,
    '灯芯藏在旋转的玻璃罩里。船回港时，守灯人会等到最后。'
  ],
  salt: ['east', '蓝瓦盐仓', 34.45, -11.16, 0.028, 2.08, 1.66, 5.13, 6, 19, '盐和木匣先在这里分好，等船工来领。'],
  boats: ['east', '贝壳船坞', 34.02, 6.31, -0.17, 2.42, 1.69, 5.64, 6, 20, '拉索一紧，木箱就从栈台落到船上。'],
  loom: [
    'south',
    '双梭织屋',
    -9.88,
    26.68,
    0.39,
    2.14,
    1.62,
    5.13,
    7,
    20,
    '织工爱把故事藏进花纹里。这里的布会做成戏台的帷幕。'
  ],
  inn: [
    'south',
    '风铃公寓',
    -0.3,
    23.87,
    0.04,
    2.56,
    1.72,
    5.93,
    0,
    24,
    '夜里从门前过，哪扇窗还亮着，就知道谁还没睡。'
  ],
  florist: [
    'south',
    '绣球花屋',
    9.29,
    26.86,
    -0.43,
    2.09,
    1.59,
    5.19,
    7,
    21,
    '花束用旧信纸包好，常常在下一场演出前送到。'
  ],
  stage: [
    'south',
    '潮汐剧场',
    2.94,
    32.14,
    -0.12,
    2.68,
    1.48,
    4.86,
    8,
    22,
    '弧形屋顶把歌声送到海面上。赶上彩排可以听到第一段。'
  ],
  hearth: [
    'south',
    '落霞小筑',
    -8.32,
    34.93,
    0.29,
    2.36,
    1.69,
    5.51,
    0,
    24,
    '洗衣绳上晾着几条小围巾。邻居们在同一个炉子边吃晚饭。'
  ]
}
export const outlots = {},
  entrances = {}
for (const [k, [, , x, z, a, b, d, h]] of Object.entries(outposts)) {
  outlots[k] = [x, z, a, b, d, h]
  entrances[k] = [x + (d + 1.38) * Math.sin(a), z + (d + 1.38) * Math.cos(a)]
}
export const outNames = Object.fromEntries(Object.entries(outposts).map(([k, v]) => [k, v[1]]))
export const openAt = (key, hour) => !!outposts[key] && hour >= outposts[key][8] && hour < outposts[key][9]
export const regionOf = k => outposts[k]?.[0] || 'center'
export const regionPlaces = k => Object.keys(outposts).filter(p => regionOf(p) === k)
