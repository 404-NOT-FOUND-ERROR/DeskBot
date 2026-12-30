// Only a drawing that was actually used can appear outside a workshop.
// These meshes follow their host roof when the camera cuts it away.
import {
  T,
  pi,
  group,
  box,
  ball,
  rod,
  ring,
  cyl,
  mesh,
  merge,
  clear,
  cream,
  gold,
  brass,
  wood,
  dark,
  canvasTexture
} from './form.js'
import {medallion} from './saturday.js'
import {lastOuting, keepsign} from './keepsigns.js'
import {bridgeLamp} from './spark.js'
import {emblem, blossom} from './cabin.js'
const sockets = {
  home: [1.94, 1.43, 2.084],
  oven: [2.135, 1.32, 2.364],
  post: [0.168, 2.477, 2.043],
  tower: [1.977, 1.51, 1.733],
  garden: [2.387, 1.49, 2.28],
  mill: [1.942, 1.347, 2.11],
  dock: [1.399, 1.174, 1.928],
  square: [2.479, 2.604, 1.491]
}
export function outside(w, site) {
  const z = w?.tide
  if (!z) return null
  if (site === 'home') return z.house.art
  let last = null
  for (const a of z.work) if (a.use?.place === site && (!last || last.use.id < a.use.id)) last = a
  return last
}
function tag(parent, site, art, pool) {
  const [x, y, z] = sockets[site],
    r = site === 'dock' || site === 'post' ? 0.349 : 0.408
  const p = group(parent, x, y, z, -0.19)
  p.userData.art = art.id
  const bracket = group(p)
  const line = (a, b, c, d, e, f, t = 0.037, m = dark) => rod(bracket, m, [a, b, c], [d, e, f], t)
  if(site==='square'){
    // The name disc sits on the rafter, above the bread handover.
    for(const i of [-1,1]){
      line(i*.232,-.494,-.42,i*.232,.166,-.075,.043,wood)
      line(i*.232,-.496,-.42,i*.232,-.255,-.055,.023,brass)
    }
  }else{
  // The two little brass pins go through the top lip, clear of the print.
  line(-0.1, 0.704, -1.04, 0, 0.704, 0.104, 0.046)
  line(-0.092, 0.38, -0.706, 0, 0.702, -0.114, 0.029, brass)
  for (const h of [-1, 1]) {
    line(0, 0.7, 0, h * 0.184, 0.368, 0, 0.017, brass)
    ball(bracket, gold, h * 0.184, 0.362, 0.029, 0.039)
  }
  ball(bracket, gold, 0, 0.706, 0.104, 0.071)
  }
  cyl(bracket, wood, 0, 0, 0, r + 0.042, 0.126, r + 0.042, 22).rotation.x = pi / 2
  cyl(bracket, cream, 0, 0, 0.068, r, 0.016, r, 32).rotation.x = pi / 2
  ring(bracket, brass, 0, 0, 0.062, r + 0.016, 0.032, false, 27)
  merge(bracket)
  const pic = emblem(p, art, 0, 0, 0.082, r * 2.07, pool)
  pic.material.color.setRGB(0.89, 0.89, 0.88)
}
function marketLabel(p, sign, pool, m) {
  const n = group(p, 0, 2.494, 1.221)
  for (const s of [-1,1]){
    const x=s*.804
    box(n,wood,x,-.13,-.142,.084,.538,.099)
    rod(n,brass,[x,-.326,-.613],[x,.072,-.142],.035)
    box(n,brass,x,.13,-.096,.148,.073,.139)
  }
  box(n, dark, 0, 0, 0, 2.52, 0.59, 0.11)
  box(n, brass, 0, 0, 0.058, 2.48, 0.548, 0.076)
  for (let i of [-1, 1]) ball(n, gold, i * 1.19, 0, 0.114, 0.051)
  // Keep the owner's local name on the live board, never in the postcard.
  if(m){
    rod(n,brass,[-.337,.239,.018],[.337,.239,.018],.031)
    medallion(n,m,pool,0,.463,.05,.221)
  }
  const map = canvasTexture(768, 158, g => {
    g.fillStyle = '#174657'
    g.fillRect(0, 0, 768, 158)
    g.fillStyle = '#fff2c6'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 102px "Microsoft YaHei",sans-serif'
    g.fillText(sign.name, 384, 83, 684)
  })
  const mat = new T.MeshBasicMaterial({map})
  pool.push(mat, map)
  const panel = mesh(n, new T.PlaneGeometry(2.273, 0.469), mat, 0, 0, 0.102)
  panel.castShadow = false
}
export function lived(f) {
  const mounts = new Map(),
    lights = new Map()
  function refresh(k, parent, id, build) {
    const old = mounts.get(k)
    if (old && old.id === id) return
    if (old) {
      old.p.parent?.remove(old.p)
      clear(old.p)
      for (const item of old.pool) item.dispose()
      mounts.delete(k)
    }
    if (id == null) return
    const p = group(parent),
      pool = []
    build(p, pool)
    mounts.set(k, {id, p, pool})
  }
  const update = (w, run) => {
    const z = w.tide
    if (!z) return
    for (const [site, parent] of Object.entries(f.houses)) {
      const art = outside(w, site)
      const trace = lastOuting(w, site)
      refresh('lane-' + site, parent, trace ? [run, trace.token, trace.id, trace.phase].join(':') : null, p =>
        keepsign(p, trace)
      )
      refresh(site, parent, art ? run + ':' + art.id + ':' + JSON.stringify(art.pattern) : null, (p, pool) =>
        tag(p, site, art, pool)
      )
    }
    for (const [n, lamp] of (z.pond?.lamps || []).entries()) {
      const k = 'fish' + n
      if (!lamp) lights.delete(n)
      refresh(k, f.houses.dock.parent, lamp?.key, (p, pool) => bridgeLamp(p, n, lamp.key, pool, lights))
    }
    const m = w.markets?.current
    const sign = m?.draft ? m.sign : null
    const painted=m?.outcome?.result==='missed'?null:m?.shared
    refresh('market', f.houses.square, sign?[sign.id,sign.name,painted?.id].join('/') : null, (p, pool) => marketLabel(p,sign,pool,painted))
    const blooms = z.garden.map(a => (a?.bloom ? a.key : null))
    refresh('flowers', f.houses.garden, blooms.some(Boolean) ? blooms.join('-') : null, p => {
      const tint = {honey: 0xffb931, star: 0x9784ed, tide: 0x5ccede, mist: 0xff809d}
      blooms.forEach((k, i) => {
        if (k) blossom(p, tint[k], -2.32 + i * 0.606, 1.05, 2.163, 1.02)
      })
      merge(p)
    })
  }
  update.stage = show => {
    for (const {p} of mounts.values()) p.visible = show
  }
  update.turn = t => {
    for (const [i, m] of lights) {
      m.tier.rotation.z = Math.sin(1.834 * t + 0.671 * i) * 0.122
      m.tier.rotation.y = 0.282 * Math.sin(t * 0.852 + 3 * i)
      m.glow.material.opacity = 0.09 + f.stars.material.opacity * 0.689
      m.m.tail.rotation.y = 0.266 * Math.sin(i + t * 3.45)
    }
  }
  return update
}
