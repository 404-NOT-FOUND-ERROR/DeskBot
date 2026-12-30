// A tiny house spirit is part of a receiving counter, not an extra pedestrian.
// Its paws and the visible basket use the very same moment as the FIFO take.
// Time is always street time, so pausing freezes the whole exchange.
import {group, ball, cyl, star, merge, gold, cream, brass, smooth, mix, pi} from './form.js'
import {poseOnTray,cursor} from './displayrack.js'
import {shops} from './receipt.js'

const espresso = 0x442b34,
  milk = 0xfff5db,
  shell = 0xfb9982,
  stripe = 0x985340
function makeClerk(g, id) {
  const [, , type, coat, fabric] = shops[id]
  const root = group(g),
    body = group(root),
    head = group(root),
    face = group(head),
    eyes = group(head)
  const paws = [],
    ears = type === 'hare' ? 0.189 : 0.101
  const cat = type === 'cat',
    otter = type === 'otter',
    lamb = type === 'lamb'
  cyl(body, fabric, 0, 0.066, -0.027, 0.188, 0.576, 0.239)
  ball(body, fabric, 0, 0.22, 0, 0.226, 0.34, 0.161)
  ball(body, cream, 0, 0.179, 0.097, 0.159, 0.236, 0.089)
  for (const side of [-1, 1]) {
    const cuff = group(body, side * 0.114, 0.256, 0.132)
    ball(cuff, fabric, 0, 0, 0, 0.036, 0.185, 0.044)
    ball(cuff, gold, 0, 0.04, 0.046, 0.034)
    const ear = group(face, side * 0.213, 0.198, 0)
    ear.rotation.z = -side * (cat ? 0.41 : type === 'hare' ? 0.215 : 0.57)
    if (cat) {
      cyl(ear, coat, 0, 0.049, 0, 0.018, 0.264, 0.137, 8)
      cyl(ear, shell, 0, 0.04, 0.045, 0.011, 0.167, 0.084, 8)
    } else {
      ball(ear, coat, 0, 0.021, 0, 0.098, ears, 0.072)
      ball(ear, otter ? stripe : shell, 0, 0.032, 0.04, 0.058, ears * 0.69, 0.048)
    }
    if (lamb) {
      ear.rotation.z = -side * 1.31
      ear.position.set(0.281 * side, 0.053, 0)
    }
    ball(eyes, espresso, side * 0.123, 0, 0.224, 0.03, 0.047, 0.023)
    ball(eyes, milk, side * 0.123 - 0.006, 0.014, 0.244, 0.009)
    ball(face, shell, side * 0.192, -0.042, 0.193, 0.048, 0.024, 0.017).rotation.y = side * 0.61
    if (cat)
      for (let k = 0; k < 2; k++)
        ball(face, stripe, side * 0.235, 0.051 + k * 0.059, 0.152 - k * 0.015, 0.044, 0.015, 0.018).rotation.y =
          side * 0.7
    const paw = group(g)
    ball(paw, fabric, 0, -0.033, -0.033, 0.091, 0.084, 0.098)
    ball(paw, milk, 0, 0.011, 0.029, 0.077, 0.086, 0.076)
    merge(paw)
    paws.push(paw)
  }
  ball(face, coat, 0, 0, 0, 0.321, 0.264, 0.245, 16)
  ball(face, milk, 0, -0.064, 0.213, otter ? 0.136 : 0.096, 0.071, 0.046)
  ball(face, espresso, 0, -0.038, 0.256, 0.032, 0.024, 0.022)
  for (const sign of [-1, 1])
    ball(face, espresso, sign * 0.012, -0.079, 0.258, 0.013, 0.008, 0.006).rotation.z = sign * 0.34
  if (lamb)
    for (let i = -2; i <= 2; i++) {
      ball(face, milk, 0.108 * i, 0.242 - i * i * 0.018, 0.064, 0.11)
    }
  const cap = group(face, 0.006, 0.217 + (lamb ? 0.069 : 0), 0.084, 0.14)
  cap.rotation.z = -0.078
  const cook = id === 'inn/bun' || id === 'hearth/fish'
  if (cook) {
    cyl(cap, milk, 0, 0.037, 0, 0.153, 0.15)
    cyl(cap, fabric, 0, 0.016, 0, 0.156, 0.044)
    for (let i = -1; i <= 1; i++) ball(cap, milk, i * 0.115, 0.139 - 0.032 * Math.abs(i), 0, 0.109, 0.106, 0.137)
  } else {
    ball(cap, fabric, 0, 0.018, 0, 0.192, 0.084, 0.157)
    ball(cap, fabric, 0, -0.019, 0.11, 0.169, 0.024, 0.107)
    ball(cap, brass, 0, 0.101, 0, 0.034)
    star(cap, gold, 0, 0.042, 0.145, 0.043, 5)
  }
  merge(body)
  merge(face)
  merge(eyes, {cast: false})
  const joy = group(root)
  for (let i = -1; i <= 1; i++)
    star(joy, i === 0 ? gold : milk, 0.171 * i, 0.064 - 0.106 * Math.abs(i), 0.13, i === 0 ? 0.094 : 0.053, 4)
  merge(joy, {cast: false})
  joy.position.y = 1.13
  root.visible = false
  return {root, head, eyes, joy, paws}
}

export function tender(g, id, held) {
  const {root, head, eyes, joy, paws} = makeClerk(g, id)
  const side = id === 'stage/poster' ? -1 : 1
  let book,
    last,
    greetAt = -100,
    used = -100
  held.visible = false
  return s => {
    const t = s.t
    if (book !== s) {
      book = s
      last = s.imports[id] || 0
      greetAt = -100
      used = -100
      for (const box of s.finished) {
        const leg = box.legs.at(-1)
        if (leg && leg.to + '/' + leg.goods === id && Number.isFinite(box.used)) used = box.used
      }
    }
    if ((s.imports[id] || 0) > last) {
      greetAt = t
      last = s.imports[id]
    }
    const recent = s.finished.at(-1)
    if (recent?.used >= t - 0.36)
      for (let i = s.finished.length - 1; i >= 0; i--) {
        const p = s.finished[i]
        if (!(p.used >= t - 0.36)) break
        const q = p.legs.at(-1)
        if (q.to + '/' + q.goods === id) used = p.used
      }
    const soon = s.orders.find(o => o.key === id)
    const age = t - used < 2.89 ? t - used : t - (soon?.at ?? 1e8)
    const serving = age >= -1.657 && age < 2.85
    // Peeks out after delivery and comes back only for an actual collection.
    const greet = t - greetAt
    const show = serving
      ? smooth(-1.657, -1.037, age) * (1 - smooth(1.93, 2.824, age))
      : smooth(0, 0.414, greet) * (1 - smooth(1.613, 2.095, greet))
    held.visible = serving && age >= 0 && age < 2.18
    root.visible = show > 0.012
    for (const paw of paws) paw.visible = root.visible
    if (!root.visible) return false
    const reach = serving ? smooth(-0.619, -0.046, age) * (1 - smooth(0.035, 0.777, age)) : 0
    const presented = serving ? smooth(0, 0.825, age) : 0
    const turn = serving ? smooth(1.467, 2.209, age) : 0
    const back = serving ? smooth(1.724, 2.318, age) : 0
    const bob = 0.026 * Math.sin(t * 5.84) + 0.047 * Math.sin(presented * pi)
    const y = 0.21 + 0.49 * show - 0.205 * reach + bob
    root.position.set(0.003 * side - 0.084 * reach + 0.068 * turn, y, -0.316 + reach * 0.044 - back * 0.122)
    root.rotation.y = 0.099 * side - 0.225 * reach + turn * 0.789
    root.scale.setScalar(0.54 + 0.46 * show)
    head.position.set(0, 0.548, 0.043 + 0.066 * reach)
    head.rotation.x = 0.151 + 0.519 * reach + (serving ? 0.167 : 0.136) * Math.cos(t * 7.328)
    head.rotation.z = (serving ? -1 : 1) * 0.119 * Math.sin(t * 4.993)
    eyes.scale.y = 1 - 0.945 * Math.pow(Math.max(0, Math.cos(4.873 * t)), 17)
    joy.visible = serving && age > 0.661 && age < 1.783
    if (joy.visible) joy.scale.setScalar(Math.sin((pi * (age - 0.661)) / 1.122))
    const src=poseOnTray(held,cursor(s,id,age>=0?-1:0))
    const x=mix(src.x,-.073,presented)+.123*turn
    const basketY=mix(src.y,y+.254,smooth(0,.516,age))+.064*Math.sin(pi*presented)
    const z=mix(src.z,.169,smooth(.247,.836,age))-back*.466
    if(held.visible){
      held.position.set(x,basketY,z)
      held.rotation.set(0,presented*.09+turn*.381,0)
      held.scale.setScalar(src.s*(1-back))
    }
    const grip = serving ? smooth(-0.619, -0.011, age) * (1 - smooth(1.78, 2.26, age)) : 0
    for (const [i, paw] of paws.entries()) {
      const sign = i === 0 ? -1 : 1
      const wave = !serving && i === 1 ? Math.sin(Math.min(1, smooth(0.197, 1.678, greet)) * pi) : 0
      paw.position.set(
        mix(sign * (0.225 + wave * 0.121), x + sign * 0.208, grip),
        mix(y + 0.18 + wave * (0.426 + 0.082 * Math.sin(t * 21)), basketY + 0.018, grip),
        mix(-0.127, z + 0.035, grip)
      )
      paw.scale.setScalar(show)
    }
    return true
  }
}
