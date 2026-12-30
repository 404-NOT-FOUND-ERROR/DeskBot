import {
  T,
  V,
  pi,
  tau,
  dice,
  mix,
  smooth,
  color,
  shade,
  blend,
  group,
  box,
  cyl,
  stone,
  ball,
  rod,
  bar,
  cord,
  mesh,
  merge,
  wood,
  dark,
  brass,
  gold,
  cream,
  grid,
  canvasTexture
} from './form.js'
import {
  masses,
  zone,
  shoreline,
  altitude,
  lake,
  lakeLevel,
  pondLevel,
  brook,
  spans,
  span,
  dryLand
} from './terrain.js'
import {crossing} from './viaduct.js'
import {timber,baluster,lantern,landingInset} from './balustrade.js'
import {crest,crestFor} from './bridgecrest.js'
import {pave} from './paving.js'
import {atVerge} from './links.js'
import {pier, road, lanes, floor, obstacle, blocks} from './map.js'
import {quarters, regionPlaces, outlots} from './districts.js'
import {sand, leaves} from './climate.js'

const palettes = {
  west: ['#b1ce60', '#ebe269', '#acba4b', '#82ba4a', '#a2cb5c', '#d1d870'],
  north: ['#8bbf75', '#5ea077', '#84b356', '#76bc85', '#b3dd93', '#81ad78'],
  east: ['#a4cb72', '#99c56d', '#76b567', '#86cf7b', '#d0d77b', '#69b67d'],
  south: ['#a5cd67', '#77ae5e', '#abcb50', '#e1e37b', '#d3da68', '#7dd17f']
}
const surf = [0xf4d696, 0xffecb5, 0xffedab, 0xe9c687]
const stoneTints = [0xb58265, 0xc98e6f, 0xe9ad83, 0x96727a]
const basalt = [0x797791, 0x74758a, 0x5b6782, 0x8692a1]
const fields = [
  [-44.06, -1.866, 3.92, 2.26, 0.173, 'grain'],
  [-36.43, -9.44, 2.49, 3.44, -0.123, 'grain'],
  [-40.26, -12.392, 1.796, 1.376, 0.21, 'grain'],
  [-25.72, -3.056, 2.406, 2.76, -0.291, 'grain'],
  [-46.27, 3.01, 2.698, 4.61, -0.34, 'pasture'],
  [-36.14, 10.87, 3.721, 2.33, 0.09, 'orchard'],
  [-10.51, 31.98, 3.43, 1.933, -0.132, 'bloom'],
  [11.38, 23.56, 3.468, 2.01, 0.424, 'bloom'],
  [-4.581, 41.68, 4.085, 2, 0.11, 'bloom'],
  [6.73, -35.82, 1.813, 2.608, -0.35, 'leaf']
]
const siteFields = k => fields.filter(a => zone(a[0], a[1]) === k)
const point = ([x, z, w, d, a], u, v) => [
  x + u * Math.cos(a) + v * Math.sin(a),
  z + v * Math.cos(a) - u * Math.sin(a)
]
const radius = 22
function skin(k, q) {
  const [cx, cz] = masses[k],
    p = palettes[k]
  return canvasTexture(1280, 1280, (g, n) => {
    g.fillStyle = p[0]
    g.fillRect(0, 0, n, n)
    g.save()
    g.translate(n * 0.5, n * 0.5)
    g.scale(n / 44, n / 44)
    g.translate(-cx, -cz)
    for (let i = 0; i < 2800; i++) {
      g.fillStyle = p[1 + (i % 5)]
      g.globalAlpha = 0.09 + 0.27 * q()
      g.beginPath()
      g.ellipse(cx + q() * 40 - 20, cz + q() * 40 - 20, 0.34 + q() * 1.43, 0.199 + q() * 0.974, q() * pi, 0, tau)
      g.fill()
    }
    for (const [x, z, w, d, r, c] of siteFields(k)) {
      g.save()
      g.translate(x, z)
      g.rotate(-r)
      g.globalAlpha = 0.647
      g.fillStyle = c === 'grain' ? '#dab553' : c === 'bloom' ? '#779c51' : '#82c157'
      g.beginPath()
      g.roundRect(-w, -d, 2 * w, 2 * d, 0.786)
      g.fill()
      g.globalAlpha = 0.43
      g.fillStyle = c === 'grain' ? '#a4753a' : '#587646'
      for (let j = -d + 0.38; j < d - 0.38; j += 0.46) g.fillRect(-w + 0.05, j, w * 2 - 0.1, 0.135)
      g.restore()
    }
    g.globalAlpha = 1
    pave(g,lanes,regionPlaces(k).map(id=>outlots[id]),cx,cz,radius,k)
    for (let i = 0; i < 12038; i++) {
      g.globalAlpha = 0.083 + q() * 0.21
      g.fillStyle = i % 3 ? '#fffddd' : '#694b3a'
      g.fillRect(cx - 20 + q() * 40, cz - 20 + q() * 40, 0.043 + 0.071 * q(), 0.04 + 0.084 * q())
    }
    g.restore()
  })
}
export function ground(p, k, f, q) {
  const [x, z] = masses[k],
    map = skin(k, q)
  map.flipY = false
  const m = new T.MeshLambertMaterial({map, vertexColors: true})
  sand(f, m)
  const rocky = k === 'north' || k === 'west'
  const tint = rocky ? 0x9d837d : 0xd2a182
  const n = k === 'north' ? 182 : 162
  const g = grid(p, m, n, n, (u, v) => {
    const a = x + (2 * u - 1) * radius,
      b = z + (2 * v - 1) * radius
    const d = shoreline(k, a, b),
      h = altitude(k, a, b, d)
    const c = blend(tint, 0xffffff, smooth(-0.09, rocky ? 0.921 : 0.596, d))
    const r = rocky ? 0 : k === 'east' ? smooth(31, 40, a) * smooth(-1, 4, b) : smooth(18, 29, b)
    c.lerp(color(0xffe299).multiplyScalar(1.46), r * smooth(2.8, 0.05, d))
    if (k === 'north') c.lerp(color(0xd8f2ff).multiplyScalar(1.18), 0.64 * smooth(10, 13.2, h))
    if (k === 'south') c.lerp(color(0xffcc89), 0.55 * smooth(0.56, 0, brook(a, b)))
    return [a, h, b, c]
  })
  g.castShadow = false
  if(f.survey)atVerge(f.survey,(_,cut)=>{
    const a=g.geometry.attributes.position
    for (let i=0;i<a.count;i++)a.setY(i,a.getY(i)+cut(a.getX(i),a.getZ(i)))
    g.geometry.computeVertexNormals()
  })
  // Small angular facets at the waterline, with a shallow bank at the beach.
  const rim = group(p),
    spray = group(p)
  for (let i = 0; i < 4542; i++) {
    const a = x + (q() * 2 - 1) * 20.81,
      b = z + (q() * 2 - 1) * 20.22,
      d = shoreline(k, a, b)
    if (d < -0.946 || d > 0.54) continue
    if (d < 0.08) {
      const r = 0.09 + 0.37 * q()
      stone(spray, f.foam, a, 0.013, b, r, 0.013, r * (0.48 + 0.26 * q()))
    }
    if (q() < 0.267 || span(a, b)) continue
    const h = altitude(k, a, b, 2),
      r = 0.245 + q() * 0.516
    const s = rocky ? Math.max(0.2, h) : Math.min(h, 1.637)
    const pal = k === 'north' ? basalt : k === 'south' && b > 28 ? surf : stoneTints
    const hfrac = 0.373 + 0.281 * q(),
      cut = q() < 0.17,
      ang = q() * tau
    if (s > 3.27) {
      // Break the steeper rock into squat, interlocking slabs with their
      // taller ends buried in the grassy bank, including across the inlet.
      const l = Math.max(0.27, r * 0.91),
        n = Math.ceil(s / 2.79)
      for (let j = 0; j < n; j++) {
        const u = j / n,
          rad = Math.min(0.872, 0.391 + l * 0.77 + 0.157 * (1 - u)),
          rise = s / n
        const x1 = a + Math.sin(ang + j) * 0.215,
          z1 = b + Math.cos(ang + j) * 0.198
        const y = rise * (j + 0.21) * (0.68 + hfrac * 0.31)
        const boulder = stone(
          rim,
          pal[(i + j) % 4],
          x1,
          y,
          z1,
          rad + 0.129,
          Math.max(0.36, rise * (hfrac + 0.086)),
          rad,
          cut ? 1 : 0
        )
        boulder.rotation.y = ang + j * 0.268
      }
    } else
      stone(
        rim,
        pal[i % 4],
        a,
        s * 0.293,
        b,
        r + 0.143,
        Math.max(0.175, s * hfrac),
        r,
        cut || s > 2.6 ? 1 : 0
      ).rotation.y = ang
  }
  // Allow the full length and roll of the mail boat at low water.
  // Seat only the stones along the inner end of the berth farther back.
  if(k==='east')for(const m of rim.children){
    if(m.position.x>42)continue
    const d=Math.abs(m.position.z-6.62)
    const bank=38.203-m.scale.x
    m.position.x=mix(m.position.x,Math.min(m.position.x,bank),smooth(3.07,1.78,d))
  }
  if(f.survey)for(const m of rim.children.slice()){
    if(f.survey.ground(m.position.x,m.position.z)?.edge>.51)rim.remove(m)
  }
  merge(rim, {cast: false})
  merge(spray, {cast: false, receive: false})
}
export function bridges(scene, f) {
  for (const b of spans) {
    if(b.i>=6){crossing(scene,b,f);continue}
    const {len, r} = b
    const deck = group(scene, b.x, 0, b.z, b.yaw)
    const n = Math.ceil(len / 0.357),
      dz = len / n,
      stoneway = b.type === 'ridge',
      paint = b.type === 'bloom' ? 0xbc4a53 : b.type === 'port' ? 0x2c878e : stoneway ? 0x28505e : 0xa64d36
    const planks = stoneway ? [0xc1ab8e, 0xbfa789, 0xb89b84, 0xd7b69c] : [0xc28756, 0xefaf68, 0xe9ae72, 0xd39361]
    for (let i = 0; i < n; i++) {
      const z = (i + 0.5) * dz,
        h = b.height(z),
        rake = Math.atan2(b.height(z - dz * 0.5) - b.height(z + dz * 0.5), dz)
      const plank = box(deck, planks[i % 4], 0, h - 0.132, z, (r+timber)*2, 0.25, dz / Math.cos(rake) - 0.008)
      plank.rotation.x = rake
      if (stoneway && i % 3 === 1) box(deck, 0xc6a977, 0.32, h - 0.008, z, 0.018, 0.015, dz).rotation.x = rake
    }
    merge(deck)
    const g=group(deck), garland=group(deck)
    const x=b.x+Math.sin(b.yaw)*len*.5,z=b.z+Math.cos(b.yaw)*len*.5
    ;(f.portals??=[]).push({model:g,x,z,y:b.height(len*.5),d:len*.5+r+1.8,h:4.5})
    const m = Math.ceil(len / 1.73)
    for (const s of [-1, 1]) {
      const x = s * (r+baluster), rim=s*(r+lantern)
      for (let i = 0; i <= m; i++) {
        const z = landingInset+((len-2*landingInset)*i)/m,
          h = b.height(z),
          next = landingInset+((len-2*landingInset)*(i+1))/m,
          h2 = b.height(next)
        const pole = i === 0 || i === m || i % 4 === 1
        const h1 = pole ? 1.1 : 0.86
        box(g, paint, x, h + 0.27, z, 0.168, 1.33, 0.168)
        box(g, gold, x, h + 0.736, z, 0.205, 0.084, 0.199)
        if (pole) {
          box(g,paint,x+s*.069,h+.802,z,.314,.094,.193)
          cyl(g, dark, rim, h + 0.869, z, 0.237, 0.105, 0.146, 7)
          cyl(g, f.glass, rim, h + 1.142, z, 0.165, 0.431, 0.145, 7)
          cyl(g, paint, rim, h + 1.439, z, 0.057, 0.218, 0.257, 7)
          ball(g, gold, rim, h + 1.586, z, 0.071)
        } else ball(g, brass, x, h + h1, z, 0.113)
        if(i%2===0||i===m){
          cyl(g,stoneway?0x8e746a:wood,x,h*.5-.36,z,.213,h+.39,.292,8)
          cyl(g,stoneway?0xb3967e:wood,x,.118,z,.364,.547,.48,8)
          if(i<m)bar(g,wood,[x,h-1.22,z],[x,h2-.22,next],.177)
          if(i>0)bar(g,wood,[x,h-1.22,z],[x,b.height(2*z-next)-.22,2*z-next],.177)
        }
        if (i === m) continue
        bar(g, paint, [x, h - 0.174, z], [x, h2 - 0.174, next], 0.256)
        bar(g, paint, [x, h + 0.719, z], [x, h2 + 0.719, next], 0.115)
        if (b.i === 4 || b.type === 'port')
          cord(
            g,
            0xbb7d4c,
            [
              [x, h + 0.479, z],
              [x, (h + h2) * 0.5 + 0.196, (z + next) / 2],
              [x, h2 + 0.479, next]
            ],
            0.042,
            7
          )
        else
          for (let j = 1; j < 4; j++)
            box(g, wood, x, mix(h, h2, j / 4) + 0.296, mix(z, next, j / 4), 0.058, 0.74, 0.058)
      }
      if (b.i >= 4) {
        let prev
        for (const u of [0.18, 0.82]) {
          const z = len * u,
            y = b.height(z)
          box(g, paint, x, y + 1.761, z, 0.308, 4.66, 0.308)
          cyl(g, brass, x, y + 4.13, z, 0.06, 0.65, 0.279, 6)
          if (s > 0) bar(g, paint, [-x, y + 3.693, z], [x, y + 3.693, z], 0.238)
          if (prev)
            cord(
              g,
              wood,
              [
                [x, prev[1], prev[0]],
                [x, (prev[1] + y) * 0.5 + 0.229, len * 0.5],
                [x, y + 3.931, z]
              ],
              0.069,
              26
            )
          else bar(g, wood, [x,b.height(landingInset)+.67,landingInset], [x, y + 3.931, z], 0.143)
          prev = [z, y + 3.931]
        }
        bar(g, wood, [x,b.height(len-landingInset)+.67,len-landingInset], [x, prev[1], prev[0]], 0.143)
      }
    }
    crest(garland,b,crestFor(f,b),paint,f.glass)
    merge(garland)
    f.portals.push({model:garland,x,z,d:len*.5+r+3.31})
    merge(g)
  }
}

// Tufts, seed heads and straw share one gust direction. The phase belongs to
// the world, so stalks bend as a wave rather than all at once.
export function sprayMesh(p, positions, cols, width, f) {
  const geo = new T.BufferGeometry(),
    n = positions.length / 3
  const normal = new Float32Array(n * 3)
  for (let i = 1; i < n * 3; i += 3) normal[i] = 1
  for (const [k, a] of Object.entries({position: positions, color: cols, normal}))
    geo.setAttribute(k, new T.Float32BufferAttribute(a, 3))
  geo.setAttribute('flex', new T.Float32BufferAttribute(width, 1))
  const mat = new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide})
  mat.onBeforeCompile = shader => {
    shader.uniforms.gust = f.gust
    shader.vertexShader =
      'uniform float gust; attribute float flex;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float a=gust*1.34+position.z*.68-position.x*.852;
      transformed.x+=flex*(.145+.14*sin(a)+.069*cos(a*2.66));
      transformed.z+=flex*.075*cos(a*.91);
   `
      )
  }
  mat.customProgramCacheKey = () => 'swaying-hill'
  const obj = mesh(p, geo, mat)
  obj.castShadow = false
  return obj
}
function inField(x, z) {
  return fields.some(
    ([a, b, w, d, c]) =>
      Math.abs((x - a) * Math.cos(c) - (z - b) * Math.sin(c)) < w + 0.35 &&
      Math.abs((z - b) * Math.cos(c) + (x - a) * Math.sin(c)) < d + 0.35
  )
}
function pasture(root, a, f, q) {
  const [x, z, w, d, r, style] = a,
    g = group(root)
  const bloom = style === 'bloom',
    wheat = style === 'grain',
    tea = style === 'leaf'
  const pos = [],
    co = [],
    flex = [],
    buds = group(root)
  const step = tea ? 0.35 : wheat ? 0.171 : 0.324
  const kinds = [0xe47baa, 0xf98653, 0xfada78, 0xfea8b9, 0x97a5f9, 0xf9dcea]
  const bloomStart = Math.floor(q() * kinds.length)
  if (wheat || bloom || tea)
    for (let v = -d + 0.25; v < d - 0.21; v += wheat ? 0.232 : 0.419) {
      const o = Math.floor((v + d) * 1.15)
      for (let u = -w + 0.16; u < w - 0.19; u += step) {
        const [a, b] = point([x, z, w, d, r], u + q() * 0.163, v + q() * 0.084)
        if (road(a, b) < 1.16 || obstacle(a, b, 0.063) || !dryLand(zone(x, z), a, b)) continue
        const y = floor(a, b)
        if (tea) {
          stone(g, o % 2 ? 0x639e43 : 0x78b043, a, y + 0.15, b, 0.27, 0.27 + q() * 0.21, 0.256)
          continue
        }
        const h = (bloom ? 0.33 : 0.59) + 0.22 * q()
        const base = color(bloom ? 0x558033 : 0xad6e25),
          tip = shade(bloom ? 0xb3d535 : 0xffca39, 0.88 + q() * 0.32)
        for (let j = 0; j < 4; j++) {
          const angle = q() * tau,
            dx = 0.115 * Math.cos(angle),
            dz = 0.115 * Math.sin(angle),
            k = h * (j === 0 ? 1 : 0.63 + q() * 0.3)
          pos.push(
            a + dz * 0.45,
            y - 0.094,
            b - dx * 0.45,
            a + dx,
            y + k,
            b + dz,
            a - dz * 0.45,
            y - 0.094,
            b + dx * 0.45
          )
          co.push(...base.toArray(), ...tip.toArray(), ...base.toArray())
          flex.push(0, k, 0)
        }
        if (wheat) {
          const head = shade([0xf7b627, 0xe8981f, 0xffde6b, 0xf9c949][Math.floor(q() * 4)], 1.15)
          for (let j = 0; j < 3; j++) {
            const t = j * 1.047,
              dx = Math.cos(t) * 0.079,
              dz = Math.sin(t) * 0.079
            pos.push(
              a,
              y + h - 0.14,
              b,
              a + dx + 0.04,
              y + h + 0.075,
              b + dz,
              a - dx + 0.04,
              y + h + 0.075,
              b - dz,
              a + dx + 0.04,
              y + h + 0.075,
              b + dz,
              a + 0.11,
              y + h + 0.239,
              b,
              a - dx + 0.04,
              y + h + 0.075,
              b - dz
            )
            co.push(
              ...tip.toArray(),
              ...head.toArray(),
              ...head.toArray(),
              ...head.toArray(),
              ...color(0xffef87).toArray(),
              ...head.toArray()
            )
            flex.push(h - 0.14, h + 0.08, h + 0.08, h + 0.08, h + 0.34, h + 0.08)
          }
        }
        if (bloom) {
          const c = kinds[(bloomStart + o) % kinds.length]
          stone(buds, c, a, y + h, b, 0.137, 0.135, 0.135)
          stone(buds, gold, a, y + h + 0.108, b + 0.027, 0.083, 0.041, 0.082)
        }
      }
    }
  if (style === 'pasture' || style === 'orchard') {
    for (let j = 0; j < 4; j++) {
      const n = j % 2 ? Math.ceil(w * 1.34) : Math.ceil(d * 1.34)
      let prev
      for (let i = 0; i <= n; i++) {
        const [a, b] = point(
          [x, z, w, d, r],
          j % 2 ? w * ((2 * i) / n - 1) : j ? w : -w,
          j % 2 ? (j === 1 ? d : -d) : d * ((2 * i) / n - 1)
        )
        if (road(a, b) < 1.46 || obstacle(a, b, 0.2) || !dryLand(zone(x, z), a, b) || i === Math.floor(n * 0.5)) {
          prev = null
          continue
        }
        const y = floor(a, b)
        box(g, wood, a, y + 0.347, b, 0.131, 0.865, 0.131)
        box(g, cream, a, y + 0.794, b, 0.157, 0.122, 0.165)
        blocks.push([a, b, 0.391])
        if (prev)
          for (const h of [0.29, 0.595])
            bar(g, h < 0.5 ? 0xd6944e : 0xfdecad, [prev[0], prev[1] + h, prev[2]], [a, y + h, b], 0.098)
        if (prev) blocks.push([(a + prev[0]) * 0.5, (b + prev[2]) * 0.5, 0.451])
        prev = [a, y, b]
      }
    }
  }
  if (pos.length) {
    const blades = sprayMesh(root, pos, co, flex, f)
    f.crops.push({blades, style, original: blades.geometry.attributes.color.array.slice()})
  }
  merge(g)
  merge(buds)
  f.buds.push(buds)
}
function grove(g, k, f, q) {
  const [x, z] = masses[k],
    conifer = k === 'north',
    cherry = k === 'south',
    all = []
  const wild = group(g),
    shrubs = group(g),
    pos = [],
    co = [],
    flex = []
  function tree(a, b, r, style, fruit = false) {
    const h = floor(a, b),
      root = group(g, a, h, b, q() * tau),
      pine = style === 2
    root.scale.setScalar(r)
    const trunk=cyl(root, 0x875337, 0, 0.739, 0, 0.167, 2.33, 0.242, 7)
    const colorway =
      style === 2
        ? [0x347473, 0x328264, 0x256462, 0x4d9160]
        : style === 1
          ? [0xf58a97, 0xfbb29e, 0xffb4ca, 0xff9f90]
          : [0x73ac36, 0x559843, 0x81b640, 0x43854e]
    const c = colorway[Math.floor(q() * 4)]
    if (pine) {
      for (let j = 0; j < 4; j++) {
        const p = 0.389 + 0.252 * (3 - j)
        const b = cyl(root, shade(c, 0.84 + 0.117 * j), 0, 1.992 + j * 0.677, 0, 0.029, 2.036 - j * 0.116, p, 9)
        b.rotation.y = j * 0.35
        for (let i = 0; i < 5 - j; i++) {
          const a = (tau * i) / (5 - j)
          cyl(
            root,
            shade(c, 0.923 + j * 0.113),
            Math.cos(a) * p * 0.741,
            1.247 + j * 0.678,
            Math.sin(a) * p * 0.741,
            0.012,
            0.941,
            0.319,
            6
          )
        }
      }
    } else {
      ball(root, c, 0, 2.35, 0, 1.136, 1.303, 1.09, 8)
      for (let i = 0; i < 8; i++) {
        const a = i * 1.382,
          h = 1.747 + i * 0.184,
          rad = Math.sin((i + 0.5) * 0.326) * 0.46 + 0.332
        const u = Math.cos(a) * rad,
          v = Math.sin(a) * rad,
          R = 0.488 + 0.304 * q()
        ball(root, shade(c, 0.817 + q() * 0.37), u, h, v, R, 0.648 + q() * 0.13, R, 7)
        if (fruit || style === 1)
          for (let j = 0; j < 2; j++) {
            const t = a + (j - 0.5) * 1.3
            ball(
              root,
              fruit ? 0xf1542f : 0xffd6cd,
              u + R * Math.cos(t),
              h + 0.023 * j,
              v + R * Math.sin(t),
              fruit ? 0.136 : 0.098,
              0.122,
              0.111,
              6
            )
          }
      }
    }
    const season=Math.floor(q()*9123)
    const stand={model:root,x:a,z:b,y:h,h:(pine?4.94:3.88)*r,d:(pine?1.14:1.48)*r}
    f.cuts.push(stand)
    // Pathside trees are pleached above head height. Keep the trunk anchored
    // and the seed stream identical whether or not a path reaches the grove.
    atVerge(f.survey,(away,cut)=>{
      root.position.y+=cut(a,b)
      stand.y=root.position.y
      if(away(a,b)<stand.d+1.326) {
        const rise=Math.max(.043,1.888/r-(pine?.831:1.123))
        for(const part of root.children) if(part!==trunk) part.position.y+=rise
        if (rise>.52) {
          for(const s of [-1,1]) {
            const branch=rod(root,0x874934,[0,rise+.192,0],[s*.376,rise+1.426,s*.232],.104,.063,7)
            branch.position.x*=.97
          }
        }
        trunk.position.y+=rise*.5
        trunk.scale.y*=1+rise/2.33
        stand.h+=rise*r
      }
      merge(root)
      leaves(f,root,style,season)
    })
    all.push([a,b,r])
    const trunkSpace=[a,b,.352+.254*r]
    trunkSpace.tree=true
    blocks.push(trunkSpace)
  }
  for (const a of siteFields(k)) {
    if (a[5] === 'orchard')
      for (const u of [-2.41, 0, 2.41])
        for (const v of [-1.1, 1.036]) {
          const [x, z] = point(a, u, v)
          if (road(x, z) > 1.34 && dryLand(k, x, z)) tree(x, z, 0.66 + q() * 0.23, 0, true)
        }
  }
  for (let i = 0; i < 1004 && all.length < (conifer ? 55 : cherry ? 33 : 31); i++) {
    const a = x + (q() * 2 - 1) * 19.36,
      b = z + (q() * 2 - 1) * 17.325
    if (
      pier(a, b) ||
      !dryLand(k, a, b) ||
      road(a, b) < 1.87 ||
      span(a, b) ||
      obstacle(a, b, 1.263) ||
      inField(a, b)
    )
      continue
    if (
      (k === 'east' && a > 35 && b > 0) ||
      (k === 'north' && Math.abs(a + 4.13) < 5.27 && b < -36) ||
      (k === 'west' && a < -43 && b > 1)
    )
      continue
    const r = 0.62 + q() * (conifer ? 0.77 : 0.586)
    if (all.some(([x, z, s]) => Math.hypot(x - a, z - b) < (r + s) * 1.074)) continue
    tree(a, b, r, conifer || q() < 0.19 ? 2 : (cherry && q() < 0.773) || q() < 0.22 ? 1 : 0)
  }
  for (let i = 0; i < 5749; i++) {
    const a = x + (q() * 2 - 1) * 19.63,
      b = z + (q() * 2 - 1) * 17.725
    if (pier(a, b) || !dryLand(k, a, b) || obstacle(a, b, 0.2) || inField(a, b) || span(a, b)) continue
    const d = road(a, b)
    if (d < 1.031) continue
    const h = floor(a, b)
    if (i % 17 === 0 && d > 1.77) {
      const r = 0.216 + 0.347 * q(),
        base = conifer ? 0x33735f : 0x6ca33f
      for (let j = 0; j < 3; j++)
        stone(
          shrubs,
          shade(base, 0.76 + 0.2 * j),
          a + 0.7 * (q() - 0.5),
          h + r * 0.231,
          b + 0.56 * (q() - 0.5),
          r,
          r * 0.84,
          r
        )
    }
    const r = 0.09 + q() * 0.17
    const c1 = color(k === 'north' ? 0x31622f : 0x549533),
      c2 = color(k === 'north' ? 0x93c770 : 0xdeed68)
    for (let j = 0; j < 3; j++) {
      const t = q() * pi * 2,
        u = r * Math.sin(t),
        v = r * Math.cos(t)
      pos.push(
        a + v * 0.17,
        h - 0.07,
        b - u * 0.17,
        a + u * 0.61,
        h + r,
        b + v * 0.61,
        a - v * 0.17,
        h - 0.07,
        b + u * 0.17
      )
      co.push(...c1.toArray(), ...c2.toArray(), ...c1.toArray())
      flex.push(0, r, 0)
    }
    if (i % 13 === 0) {
      const c = (cherry ? [0xffb1cd, 0xf06484, 0xfffdf5, 0xa593ed] : [0xffab6b, 0xffce52, 0xffeed6, 0xffabab])[
        Math.floor(q() * 4)
      ]
      for (let j = 0; j < 4; j++)
        stone(
          wild,
          c,
          a + 0.413 * (q() - 0.5),
          h + 0.161 + 0.13 * q(),
          b + 0.46 * (q() - 0.5),
          0.087,
          0.094,
          0.088
        )
    }
  }
  atVerge(f.survey,(away,cut)=>{
    for(const [border,width] of [[shrubs,1.435],[wild,1.045]]) {
      for (const o of border.children.slice()) {
        if(away(o.position.x,o.position.z)<width)border.remove(o)
        else o.position.y+=cut(o.position.x,o.position.z)
      }
    }
    let n=0
    for(let i=0;i<pos.length;i+=9){
      if(away(pos[i],pos[i+2])<.916)continue
      const raised=cut(pos[i],pos[i+2])
      if (raised) for(let j=1;j<9;j+=3)pos[i+j]+=raised
      if(n!==i) {
        pos.copyWithin(n,i,i+9)
        co.copyWithin(n,i,i+9)
        flex.copyWithin(n/3,i/3,i/3+3)
      }
      n+=9
    }
    pos.length=co.length=n
    flex.length=n/3
    const grass = sprayMesh(g, pos, co, flex, f)
    merge(shrubs, {cast: false})
    merge(wild, {cast: false})
    leaves(f, shrubs, 4, 1)
    leaves(f, grass, 4, 2)
    f.buds.push(wild)
  })
}

// Water in the uplands is level. Its outline is the actual cut in the earth.
function waters(g, k, q, f) {
  if (k !== 'north' && k !== 'south') return
  const north = k === 'north',
    Y = north ? lakeLevel : pondLevel,
    X = north ? -4.08 : 12.9,
    Z = north ? -35.93 : 38.4
  const radius = north ? 4.31 : 3.06
  const fn = north ? lake : brook
  const surf = grid(g, f.water, 72, 72, (u, v) => {
    const x = X + (2 * u - 1) * radius,
      z = Z + (2 * v - 1) * (north ? radius : 2.56),
      r = fn(x, z)
    return [x, Y - smooth(-0.11, 0.18, r) * 0.69, z]
  })
  surf.castShadow = surf.receiveShadow = false
  const edge = group(g)
  for (let i = 0; i < 240; i++) {
    const a = q() * tau,
      r = (north ? 3.794 : 2.95) + q() * 0.51,
      x = X + r * Math.sin(a),
      z = Z + (r * Math.cos(a)) / (north ? 1.05 : 1.28)
    if (fn(x, z) > 0.51 || fn(x, z) < -0.35) continue
    const c = (north ? basalt : surfColors)[i % 4],
      h = 0.122 + q() * 0.256
    stone(edge, c, x, Y + 0.096, z, h, h * 0.771, h * 0.84)
    if (!north && i % 4 === 0)
      for (let j = 0; j < 5; j++) {
        const y = Y + 0.477 + q() * 0.58
        rod(edge, 0x73973c, [x, Y - 0.226, z], [x + 0.039 * j, y, z + 0.071 * j], 0.024)
        rod(
          edge,
          0x9a6543,
          [x + 0.039 * j, y - 0.15, z + 0.071 * j],
          [x + 0.039 * j, y + 0.063, z + 0.071 * j],
          0.046
        )
      }
  }
  for (let i = 0; i < (north ? 13 : 24); i++) {
    const a = q() * tau,
      r = radius * (0.36 + q() * 0.446),
      x = X + r * Math.sin(a),
      z = Z + r * Math.cos(a)
    if (fn(x, z) > -0.32) continue
    cyl(edge, i % 3 ? 0x66aa51 : 0xa5c865, x, Y + 0.012, z, 0.113 + 0.186 * q(), 0.022, 0.18, 9)
    if (i % 4 === 0)
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 7
        ball(edge, 0xffcbcb, x + 0.086 * Math.cos(a), Y + 0.069, z + 0.086 * Math.sin(a), 0.065, 0.095, 0.073, 6)
      }
  }
  merge(edge, {cast: false})
  if (!north) return
  const shelf = group(g)
  for (const sign of [-1, 1])
    for (let i = 0; i < 15; i++) {
      const r = 1.291 + q() * 0.912,
        x = X + sign * (2.64 + q() * 1.28),
        z = -46.9 + 0.487 * i
      const h = altitude('north', x, z) + 1.14 + q() * 1.57
      stone(shelf, basalt[i % 4], x, h * 0.475, z, r * 0.736, h * 0.5, r * 0.681)
      stone(shelf, 0xc4e3df, x, h - 0.527, z, r * 0.326, 0.226, r * 0.403)
      blocks.push([x, z, 1.054])
    }
  for (let i = 0; i < 17; i++) {
    const x = X + q() * 7 - 3.5,
      z = -45.5 - q() * 2.4,
      h = 14.221 + q() * 2.4
    stone(shelf, basalt[i % 4], x, 7.024, z, 1.264, h - 7.036, 1.167)
    stone(shelf, 0xe3f3ff, x, h - 0.81, z, 0.92, 1.17, 0.76)
    blocks.push([x, z, 0.97])
  }
  merge(shelf)
  // A perforated veil, one sheet and narrow falling threads behind the foam.
  const pour = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    uniforms: {t: f.gust, mist: f.water.uniforms.frost, deep: f.water.uniforms.deep, sky: f.water.uniforms.sky},
    vertexShader: `varying vec2 v;
   void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float t;uniform vec3 mist,sky,deep;varying vec2 v;
    void main(){
      float x=v.x, y=v.y-t*.47;
      float s=.5+.5*sin(x*82.+.27*sin(y*7.))*.7+.15*sin(157.*x+.61*cos(y*19.));
      vec3 water=mix(sky,deep,.48*(1.-s));
      float a=smoothstep(.48,.835,s+.2*cos(y*31.+x*40.));
      float foam=.176+.65*a+.39*smoothstep(.83,1.,v.y)+.3*(1.-smoothstep(.0,.07,min(x,1.-x)));
      gl_FragColor=vec4(mix(water,mist,clamp(foam,0.,1.)),.913);
      #include <encodings_fragment>
    }`
  })
  const flow = new T.CatmullRomCurve3([
    V(0, 13.341, -45.91),
    V(0, 13.264, -42.665),
    V(0, 12.691, -41.49),
    V(0, 8.04, -40.313),
    V(0, 5.721, -39.665),
    V(0, 4.831, -38.124)
  ])
  const water = grid(g, pour, 36, 52, (u, v) => {
    const p = flow.getPointAt(v)
    return [
      X + (u - 0.5) * (2.861 + 0.348 * Math.sin(v * 7.7) + v * v * 1.125),
      p.y + 0.093 * Math.sin(65 * u + v * 4.2),
      p.z + 0.124 * Math.cos(43 * u + v * 2)
    ]
  })
  water.castShadow = false
  const foam = group(g)
  for (let i = 0; i < 67; i++)
    stone(
      foam,
      i % 2 ? 0xe2fcf3 : 0xa6f7ea,
      X + 0.066 * (i - 33),
      Y + 0.133 + q() * 0.163,
      -38.389 + 0.37 * q(),
      0.18 + q() * 0.292,
      0.17 + q() * 0.26,
      0.236 + q() * 0.297,
      1
    )
  merge(foam, {cast: false})
  const bubbles = new Float32Array(72 * 3)
  for (let i = 0; i < bubbles.length; i++) bubbles[i] = q()
  const spray = new T.BufferGeometry()
  spray.setAttribute('position', new T.BufferAttribute(bubbles, 3))
  const vapor = new T.Points(
    spray,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {t: f.gust, foam: f.water.uniforms.frost},
      vertexShader: `uniform float t;varying float a;
    void main(){
      vec3 p=position;float v=fract(p.z+t*.716);
      a=.49*(1.-v);
      vec3 r=vec3(-4.09+(p.x-.5)*(3.89+v*1.97),5.033+v*(.93+p.y*1.86),-38.3+v*1.37+sin(p.y*7.)*.576);
      vec4 mv=modelViewMatrix*vec4(r,1.);gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((1.+4.*v)*127./-mv.z,1.,92.);
    }`,
      fragmentShader: `uniform vec3 foam;varying float a;
    void main(){gl_FragColor=vec4(foam,a*(1.-smoothstep(.269,.5,length(gl_PointCoord-.5))));
      #include <encodings_fragment>
    }`
    })
  )
  vapor.frustumCulled = false
  g.add(vapor)
}
const surfColors = [0xe9c181, 0xc59477, 0xf0ca91, 0xebbe8d]
export function regionGround(scene, f) {
  f.gust = {value: 0}
  f.crops = []
  f.buds = []
  f.zones = {}
  f.trees = []
  bridges(scene, f)
  let salt = 91031
  for (const key of quarters) {
    const block = (f.zones[key] = group(scene)),
      q = dice((salt += 17891))
    ground(block, key, f, q)
    for (const a of siteFields(key)) pasture(block, a, f, q)
    grove(block, key, f, q)
    waters(block, key, q, f)
  }
}
