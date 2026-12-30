import {
  pi,
  tau,
  group,
  ball,
  box,
  bar,
  rod,
  ring,
  star,
  cyl,
  wood,
  brass,
  gold,
  navy,
  red,
  sea,
  cream,
  merge
} from './form.js'
import {buildingsAll as lots, trays, floor} from './map.js'
import {producers} from './shift.js'
import {shops} from './receipt.js'
import {cursor,occupied,poseOnTray,riser} from './displayrack.js'
import {tender} from './tenders.js'
const honey = 0xf5ab36,
  white = 0xfff4d9,
  plank = 0xc17b42
function basket(g) {
  cyl(g, wood, 0, -0.021, 0, 0.311, 0.168, 0.242, 10)
  for (let j = 0; j < 2; j++)
    ring(g, j ? plank : brass, 0, -0.04 + 0.08 * j, 0, 0.286 + 0.032 * j, 0.024, true, 10)
}
export function pack(p, id, x = 0, y = 0, z = 0) {
  const g = group(p, x, y, z),
    j = group(g)
  if (id === 'grain' || id === 'flowers') {
    for (let k = -2; k <= 2; k++) {
      const c = id === 'grain' ? honey : [0xff7799, 0xc49bff, white, 0xf67789, 0xff9383][k + 2]
      const b = group(j, 0.049 * k, 0.04, 0.063 * Math.cos(k * 3))
      b.rotation.z = -k * 0.18
      cyl(b, id === 'grain' ? 0xd39743 : 0x568653, 0, 0, 0, 0.031, 0.427, 0.038, 5)
      if (id === 'grain') {
        for (let i = 0; i < 4; i++)
          for (const s of [-1, 1])
            ball(b, i % 2 ? honey : gold, s * 0.034, 0.121 + i * 0.053, 0, 0.043, 0.082, 0.047, 6).rotation.z =
              -0.53 * s
      } else {
        for (let i = 0; i < 5; i++)
          ball(
            b,
            c,
            0.083 * Math.sin((i * tau) / 5),
            0.266 + 0.079 * Math.cos((i * tau) / 5),
            0.05,
            0.063,
            0.073,
            0.056,
            6
          )
        ball(b, gold, 0, 0.266, 0.093, 0.057)
      }
    }
    box(j, red, 0, 0, 0, 0.362, 0.074, 0.183)
    ball(j, gold, 0, 0.002, 0.107, 0.052)
  } else if (id === 'flour' || id === 'salt') {
    const tone = id === 'salt' ? 0x88bbb7 : 0xffe6ae
    ball(j, tone, 0, 0.041, 0, 0.249, 0.229, 0.226)
    cyl(j, tone, 0, 0.267, 0, 0.149, 0.155, 0.074, 8)
    ring(j, red, 0, 0.211, 0, 0.104, 0.025, true, 9)
    star(j, id === 'salt' ? sea : brass, 0, 0.066, 0.219, 0.117, 4)
  } else if (['bun', 'fruit', 'leaf', 'wool', 'net', 'fish'].includes(id)) {
    basket(j)
    if (id === 'bun')
      for (let k = -1; k <= 1; k++) {
        const b = group(j, k * 0.119, 0.119, 0.032)
        b.rotation.x = 0.84
        ball(b, 0xc7722a, 0, 0, 0, 0.093, 0.199, 0.092, 8)
        for (let i = -1; i < 2; i++) ball(b, gold, 0, i * 0.076, 0.073, 0.07, 0.023, 0.023, 7).rotation.z = -0.286
      }
    if (id === 'fruit' || id === 'leaf' || id === 'wool')
      for (let k = 0; k < 4; k++) {
        const x = 0.136 * Math.sin((k * pi) / 2),
          z = 0.127 * Math.cos((k * pi) / 2)
        ball(j, id === 'fruit' ? 0xea4638 : id === 'leaf' ? 0x769c36 : white, x, 0.147, z, 0.13, 0.128, 0.123, 7)
        if (id === 'wool') ring(j, 0xd5ac91, x, 0.146, z, 0.099, 0.012, true, 8)
        else ball(j, 0x428157, x + 0.035, 0.278, z, 0.116, 0.043, 0.065, 6).rotation.z = 0.427
      }
    if (id === 'net' || id === 'fish')
      for (let d of [-1, 1]) {
        const fish = group(j, 0, 0.113, d * 0.098)
        fish.rotation.z = 0.224 * d
        fish.rotation.y = d>0 ? pi : 0
        ball(fish, id==='fish'?0x7086bc:0x58b8c5, 0, 0.02, 0, 0.256, 0.11, 0.094, 10)
        cyl(fish, sea, 0.273, 0, 0, 0.091, 0.141, 0.027, 6).rotation.z = -pi * 0.5
        for (const s of [-1,1]){
          ball(fish,white,-.143,.038,s*.076,.032)
          ball(fish,navy,-.143,.038,s*.095,.018)
          ball(fish,cream,.03,.018,s*.08,.092,.021,.012)
        }
        ball(fish,sea,.026,.122,0,.076,.046,.024).rotation.z=-.26
      }
  } else if (['cider', 'tea', 'ink', 'milk'].includes(id)) {
    const c = id === 'cider' ? honey : id === 'tea' ? teal : 0x44628d
    cyl(g, c, 0, 0.028, 0, 0.16, 0.279, 0.185, 9)
    cyl(g, cream, 0, 0.176, 0, 0.082, 0.086, 0.161, 9)
    cyl(g, wood, 0, 0.252, 0, 0.087, 0.112, 0.079)
    ring(g, cream, 0, 0.02, 0, 0.175, 0.036, true, 12)
    if (id === 'tea') {
      ring(g, wood, 0.151, 0.08, 0, 0.116, 0.029)
      rod(g, c, [-0.12, 0.035, 0], [-0.272, 0.171, 0], 0.079, 0.038)
    }
  } else if (id === 'wick' || id === 'star') {
    if (id === 'star') star(g, gold, 0, 0.156, 0, 0.23, 5)
    else cyl(g, 0xffc25d, 0, 0.084, 0, 0.122, 0.281, 0.134, 8)
    cyl(g, navy, 0, -0.063, 0, 0.162, 0.063, 0.12, 8)
    cyl(g, red, 0, 0.271, 0, 0.045, 0.11, 0.171, 8)
    ring(g, brass, 0, 0.36, 0, 0.075, 0.024)
  } else if (id === 'letter' || id === 'poster' || id === 'paper') {
    if (id === 'poster' || id === 'paper') {
      for (let k = -1; k <= 1; k++) {
        cyl(g, cream, 0, k * 0.115 + 0.051, 0, 0.065, 0.488, 0.059, 9).rotation.z = pi / 2
        box(g, red, 0, k * 0.115 + 0.053, 0.055, 0.054, 0.12, 0.032)
      }
    } else {
      box(j, 0xa0d6df, 0, 0.017, 0, 0.473, 0.31, 0.068)
      for (const s of [-1, 1]) bar(j, white, [s * 0.233, 0.171, 0.042], [0, -0.022, 0.042], 0.031)
      ball(j, red, 0, 0.007, 0.066, 0.054, 0.051, 0.022)
    }
  } else if (id === 'scarf') {
    for (let k = -1; k <= 1; k++)
      cyl(j, [0xf077ac, 0xffc54b, 0x66c5a3][k + 1], k * 0.163, 0.009, 0, 0.091, 0.441, 0.091, 8).rotation.x =
        0.833
    box(j, white, 0, 0.019, 0.083, 0.511, 0.078, 0.044)
  } else {
    for (let i = -1; i < 2; i++)
      box(j, i % 2 ? plank : wood, 0, 0.006 + 0.122 * i, 0, id === 'plank' ? 0.745 : 0.456, 0.117, 0.238)
    for (let i of [-1, 1]) box(j, id === 'nail' ? brass : cream, i * 0.127, 0.006, 0, 0.044, 0.403, 0.249)
  }
  merge(g)
  return g
}
const teal = 0x6a9a77

// Rear row is one timber step higher. Front stays open for the hands.
export function shelves(tray,square){
  const top=riser(square)
  if(square){
    box(tray,0xe99b52,0,top-.039,.042,.99,.078,.976)
    for (const s of [-1,1]){
      box(tray,wood,s*.444,top-.201,-.353,.07,.408,.214)
      bar(tray,wood,[s*.444,top-.353,-.339],[s*.444,top-.061,.371],.068)
    }
    box(tray,sea,0,top-.047,.526,.973,.081,.033)
  }
  box(tray,wood,0,top+.063,-.001,.792,.126,.35)
  box(tray,brass,0,top+.08,.174,.793,.023,.014)
  for(const s of [-1,1]){
    box(tray,wood,s*.425,top+.032,.146,.053,.071,.723)
    ball(tray,brass,s*.425,top+.031,.513,.019)
  }
}

// One rack per receiving shelf. A stack changes on hand-over, never on dispatch.
export function counters(f) {
  const land = []
  const interiors = new Set()
  for (const [id, j] of Object.entries(producers)) {
    const key = j.to,
      lot = f.lots[key]
    const {x, z, base, center} = trays[id]
    const g = group(lot.root, x, base, z),
      tray = group(g)
    const depth = Math.max(0.165, floor(...lots[key]) + base - floor(...center) + 0.168)
    ;(lot.racks ??= []).push(g)
    if (key !== 'square') {
      for (const s of [-1, 1])
        for (const a of [-1, 1])
          box(tray, wood, s * 0.408, 0.188 - depth * 0.5, a * 0.23, 0.091, 0.49 + depth, 0.084)
      box(tray, plank, 0, 0.389, .108, 0.997, 0.1, .846)
      for (const side of [-1, 1]) box(tray, wood, side * 0.452, 0.451, .085, 0.049, 0.075, .775)
      box(tray, key === 'stage' ? red : teal, 0, 0.379, 0.531, 0.737, 0.169, 0.042)
      star(tray, gold, 0, 0.391, 0.563, 0.079, 4)
    }
    if (shops[id]) {
      // Return, sill and brass corners support the serving hatch, even
      // against a curved tower or the open stage.
      const paint = key === 'stage' ? red : key === 'beacon' || key === 'belfry' ? navy : teal
      box(tray, wood, 0, 0.285, -0.429, 0.876, 0.623, 0.396)
      box(tray, paint, 0, 0.499, -0.267, 0.894, 0.168, 0.054)
      box(tray, plank, 0, 0.593, -0.489, 0.926, 0.086, 0.523)
      for (const side of [-1, 1]) {
        box(tray, wood, 0.409 * side, 0.516, -0.216, 0.048, 0.162, 0.088)
        ball(tray, brass, 0.409 * side, 0.536, -0.169, 0.028)
      }
    }
    shelves(tray,key==='square')
    merge(tray)
    const stack = []
    for (let i = 0; i < 4; i++) {
      const item = pack(g,j.goods)
      const {x,y,z,s}=poseOnTray(item,i,key==='square')
      item.scale.setScalar(s)
      item.position.set(x,y,z)
      stack.push(item)
    }
    const flare = group(g, 0, 1.27, 0)
    for (let k = -1; k <= 1; k++)
      star(flare, k === 0 ? gold : white, k * 0.322, 0.137 * Math.cos(k * 3), 0.095, k === 0 ? 0.153 : 0.081, 4)
    merge(flare)
    flare.visible = false
    const window = shops[id] ? tender(g, id, pack(g, j.goods)) : null
    if (window) interiors.add(lot)
    land.push({id, key, lot, stack, window, flare, last: null, glow: 0})
  }
  return (s, dt) => {
    for (const lot of interiors) lot.serving = false
    for (const r of land) {
      if (r.window?.(s)) r.lot.serving = true
      const count = s.stock[r.id] || 0
      const next=cursor(s,r.id)
      if (count !== r.last || r.start!==next) {
        if (r.last != null && count > r.last) r.glow = 0.893
        r.start=next
        r.stack.forEach((o,i)=>o.visible=occupied(next,count,i))
        r.last = count
      }
      if (r.glow > 0) {
        r.glow = Math.max(0, r.glow - dt)
        r.flare.position.y = 1.168 + (1 - r.glow) * 0.803
        r.flare.scale.setScalar(Math.sin(pi * r.glow))
      }
      r.flare.visible = r.glow > 0
    }
  }
}
