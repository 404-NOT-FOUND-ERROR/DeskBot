// Shared vocabulary of carved and spun shapes. All coordinates are world units.
// Static meshes are batched by district so the renderer can cull an entire block.
export const T = window.THREE
export const tau = Math.PI * 2,
  pi = Math.PI,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, t) => a + (b - a) * t
export function smooth(a, b, x) {
  const k = clamp((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}
export function dice(seed = 5001) {
  let n = seed
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export const color = v => (v?.isColor ? v.clone() : new T.Color(v).convertSRGBToLinear())
export const shade = (v, a = 1) => color(v).multiplyScalar(a)
export const blend = (c, d, t) => color(c).lerp(color(d), t)
export const wood = 0x995436,
  dark = 0x563444,
  brass = 0xe99538,
  gold = 0xffce67,
  cream = 0xffecc2,
  sea = 0x217581,
  red = 0xc54942,
  navy = 0x243459,
  green = 0x549950
const cache = new Map(),
  mats = new Map()
function geom(k, fn) {
  if (!cache.has(k)) {
    const g = fn()
    g.userData.template = true
    cache.set(k, g)
  }
  return cache.get(k)
}
// Only the actor on a close-up stage needs the higher-resolution profile.
// Keep the template under the same local transform as its low-cost sibling.
export function atPortraitScale(root){
  root.traverse(o=>{
    const g=o.geometry
    if(!g?.userData.template||!g.parameters)return
    const p=g.parameters,size=Math.max(o.scale.x,o.scale.z)
    if(g.type==='SphereGeometry'){
      const n=Math.max(size>.295?48:size>.145?32:size>.071?24:16,p.widthSegments)
      if(n>p.widthSegments)o.geometry=geom('b'+n,()=>new T.SphereGeometry(1,n,Math.floor(n*.65)))
    }else if(g.type==='CylinderGeometry'&&size>.036&&p.radialSegments>7){
      const n=size>.263?48:size>.074?28:18
      const {radiusTop:t,radiusBottom:b}=p
      if(n>p.radialSegments)o.geometry=geom('y'+n+'-'+t+'-'+b,()=>new T.CylinderGeometry(t,b,1,n))
    }else if(g.type==='TorusGeometry'&&size>.046){
      const n=Math.max(size>.146?64:36,p.tubularSegments)
      o.geometry=geom('rim'+n+'-'+p.tube,()=>new T.TorusGeometry(1,p.tube,10,n))
    }
  })
}
export function material(c) {
  if (c?.isMaterial) return c
  if (c?.isColor) return new T.MeshLambertMaterial({color: c})
  if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({color: color(c)}))
  return mats.get(c)
}
export function place(parent, obj, x, y, z, angle = 0) {
  parent?.add(obj)
  obj.position.set(x, y, z)
  obj.rotation.y = angle
  return obj
}
export const group = (p, x = 0, y = 0, z = 0, angle = 0) => place(p, new T.Group(), x, y, z, angle)
export function mesh(p, g, c, x = 0, y = 0, z = 0) {
  const m = place(p, new T.Mesh(g, material(c)), x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
export function box(p, c, x, y, z, w, h, d, ry = 0) {
  const m = mesh(
    p,
    geom('b', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z
  )
  m.scale.set(w, h, d)
  m.rotation.y = ry
  return m
}
export function ball(p, c, x, y, z, w, h = w, d = w, n = 10) {
  const m = mesh(
    p,
    geom('b' + n, () => new T.SphereGeometry(1, n, Math.max(4, Math.floor(n * 0.65)))),
    c,
    x,
    y,
    z
  )
  m.scale.set(w, h, d)
  return m
}
export function stone(p, c, x, y, z, w, h = w, d = w, f = 0) {
  const m = mesh(
    p,
    geom('s' + f, () => new T.DodecahedronGeometry(1, f)),
    c,
    x,
    y,
    z
  )
  m.scale.set(w, h, d)
  return m
}
export function cyl(p, c, x, y, z, r, h, b = r, n = 12) {
  // Either end of a cone may be a point. Keep a nonzero template
  // scale so a tip that points down never writes Infinity to the mesh.
  const scale=b||r||1, low=b===0?0:1
  const k = r === 0 ? 0 : +(r / scale).toFixed(3)
  const m = mesh(
    p,
    geom('y' + n + '-' + k + '-' + low, () => new T.CylinderGeometry(k, low, 1, n)),
    c,
    x,
    y,
    z
  )
  m.scale.set(scale, h, scale)
  return m
}
const up = V(0, 1, 0)
export function rod(p, c, a, b, r, r2 = r, n = 8) {
  const v = V(...b).sub(V(...a)),
    m = cyl(
      p,
      c,
      ...v
        .clone()
        .multiplyScalar(0.5)
        .add(V(...a))
        .toArray(),
      r2,
      v.length(),
      r,
      n
    )
  m.quaternion.setFromUnitVectors(up, v.normalize())
  return m
}
export function bar(p, c, a, b, w, d = w) {
  const v = V(...b).sub(V(...a)),
    m = box(
      p,
      c,
      ...v
        .clone()
        .multiplyScalar(0.5)
        .add(V(...a))
        .toArray(),
      w,
      v.length(),
      d
    )
  m.quaternion.setFromUnitVectors(up, v.normalize())
  return m
}
export function ring(p, c, x, y, z, r, t = 0.04, hor = false, n = 20) {
  const k = +(t / r).toFixed(4),
    m = mesh(
      p,
      geom('o' + n + '-' + k, () => new T.TorusGeometry(1, k, 6, n)),
      c,
      x,
      y,
      z
    )
  m.scale.setScalar(r)
  if (hor) m.rotation.x = -pi / 2
  return m
}
export function cord(p, c, list, r = 0.02, seg = 14) {
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(list.map(a => V(...a))), seg, r, 5, false)
  return mesh(p, g, c)
}
export function flat(p, c, points, depth = 0.1, round = 0.02) {
  const s = points instanceof T.Shape ? points : new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth,
      steps: 1,
      bevelEnabled: !!round,
      bevelThickness: round,
      bevelSize: round,
      bevelSegments: 1,
      curveSegments: 14
    }),
    c
  )
}
export function moon(p, c, x, y, z, r, angle = -0.18) {
  const sh = new T.Shape()
  sh.moveTo(0.35, 0.94)
  sh.bezierCurveTo(-0.9, 1.28, -1.63, -0.46, -0.39, -0.94)
  sh.bezierCurveTo(0.37, -1.23, 1.08, -0.51, 0.92, 0.16)
  sh.bezierCurveTo(0.48, -0.48, -0.82, 0.34, 0.35, 0.94)
  const m = flat(p, c, sh, 0.17, 0.042)
  m.position.set(x, y, z)
  m.scale.setScalar(r)
  m.rotation.z = angle
  return m
}
export function star(p, c, x, y, z, r, round = 5) {
  const m = flat(
    p,
    c,
    Array.from({length: round * 2}, (_, i) => [
      Math.sin((i * pi) / round) * (i % 2 ? 0.47 : 1),
      Math.cos((i * pi) / round) * (i % 2 ? 0.47 : 1)
    ]),
    0.18,
    0.05
  )
  m.scale.setScalar(r)
  m.position.set(x, y, z)
  return m
}
export function lathe(p, c, x, y, z, profile, n = 20) {
  const m = mesh(
    p,
    new T.LatheGeometry(
      profile.map(a => new T.Vector2(...a)),
      n
    ),
    c,
    x,
    y,
    z
  )
  return m
}
export function grid(p, c, n, m, fn, flip = false) {
  const xyz = [],
    cols = [],
    ix = [],
    uv = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y, z, tint] = fn(i / n, j / m, i, j)
      xyz.push(x, y, z)
      uv.push(i / n, j / m)
      if (tint) cols.push(...color(tint).toArray())
      if (i < n && j < m) {
        const a = j * (n + 1) + i,
          b = a + n + 1
        ix.push(...(flip ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1]))
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(ix)
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (cols.length) g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  g.computeVertexNormals()
  return mesh(p, g, c)
}
export function canvasTexture(w, h, draw) {
  const e = document.createElement('canvas')
  e.width = w
  e.height = h
  draw(e.getContext('2d'), w, h)
  const map = new T.CanvasTexture(e)
  map.encoding = T.sRGBEncoding
  map.anisotropy = 4
  return map
}
let soft
export function spotTex() {
  if (!soft)
    soft = canvasTexture(64, 64, g => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      for (const [q, a] of [
        [0, 1],
        [0.45, 0.64],
        [0.76, 0.22],
        [1, 0]
      ])
        r.addColorStop(q, 'rgba(255,255,255,' + a + ')')
      g.fillStyle = r
      g.fillRect(0, 0, 64, 64)
    })
  return soft
}
const dots = new Map()
export function ao(p, x, y, z, w, d = w, k = 0.42) {
  if (!dots.has(k))
    dots.set(
      k,
      new T.MeshBasicMaterial({
        color: color(0x403134),
        map: spotTex(),
        transparent: true,
        opacity: k,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      })
    )
  const m = mesh(
    p,
    geom('shadow', () => new T.PlaneGeometry(2, 2)),
    dots.get(k),
    x,
    y + 0.014,
    z
  )
  m.scale.set(w, d, 1)
  m.rotation.x = -pi / 2
  m.castShadow = m.receiveShadow = false
  return m
}
export function light(p, c, x, y, z, r, opacity = 0.45) {
  const m = new T.Sprite(
    new T.SpriteMaterial({
      color: color(c),
      map: spotTex(),
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending
    })
  )
  m.scale.setScalar(r)
  return place(p, m, x, y, z)
}
export const surface = new T.MeshLambertMaterial({vertexColors: true})
const double = surface.clone()
double.side = T.DoubleSide
const leafMat = new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide})
// Keep animation pivots, picking volumes and unique textures independent.
export function loose(obj) {
  obj.userData.loose = true
  return obj
}
export function merge(root, {cast = true, receive = true, back = false} = {}) {
  const parts = new Map(),
    remove = []
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  function walk(obj) {
    if (obj !== root && obj.userData.loose) return
    if (obj.isMesh && !obj.isInstancedMesh && !Array.isArray(obj.material)) {
      const mat = obj.material
      const useColor =
        mat.isMeshLambertMaterial &&
        !mat.map &&
        !mat.transparent &&
        mat.emissive.getHex() === 0 &&
        mat !== surface &&
        mat !== double
      const key = useColor ? (back ? double : surface) : mat
      if (!parts.has(key)) parts.set(key, [])
      parts.get(key).push({obj, useColor})
      remove.push(obj)
    }
    obj.children.forEach(walk)
  }
  walk(root)
  for (const [material, list] of parts) {
    let nv = 0,
      ni = 0
    for (const {obj} of list) {
      const g = obj.geometry
      nv += g.attributes.position.count
      ni += g.index?.count ?? g.attributes.position.count
    }
    const combined = new T.BufferGeometry(),
      pos = new Float32Array(nv * 3),
      ns = new Float32Array(nv * 3),
      cs = material.vertexColors && new Float32Array(nv * 3),
      uv = material.map && new Float32Array(nv * 2),
      ix = nv >= 65535 ? new Uint32Array(ni) : new Uint16Array(ni)
    const v = V(),
      m4 = new T.Matrix4(),
      m3 = new T.Matrix3()
    let vi = 0,
      ii = 0
    for (const {obj} of list) {
      m4.multiplyMatrices(inv, obj.matrixWorld)
      m3.getNormalMatrix(m4)
      const g = obj.geometry,
        a = g.attributes,
        n = a.position.count,
        tint = obj.material.color
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(a.position, i)
          .applyMatrix4(m4)
          .toArray(pos, 3 * (i + vi))
        if (a.normal)
          v.fromBufferAttribute(a.normal, i)
            .applyNormalMatrix(m3)
            .toArray(ns, 3 * (i + vi))
        if (cs) {
          if (a.color) v.fromBufferAttribute(a.color, i).toArray(cs, 3 * (i + vi))
          else tint.toArray(cs, 3 * (i + vi))
        }
        if (uv && a.uv) {
          uv[(vi + i) * 2] = a.uv.getX(i)
          uv[(vi + i) * 2 + 1] = a.uv.getY(i)
        }
      }
      const count = g.index?.count ?? n
      for (let i = 0; i < count; i++) ix[ii++] = vi + (g.index ? g.index.array[i] : i)
      vi += n
      if (!g.userData.template) g.dispose()
    }
    combined.setAttribute('position', new T.BufferAttribute(pos, 3))
    combined.setAttribute('normal', new T.BufferAttribute(ns, 3))
    if (cs) combined.setAttribute('color', new T.BufferAttribute(cs, 3))
    if (uv) combined.setAttribute('uv', new T.BufferAttribute(uv, 2))
    combined.setIndex(new T.BufferAttribute(ix, 1))
    combined.computeBoundingSphere()
    const m = mesh(root, combined, material)
    m.castShadow = cast && !material.transparent
    m.receiveShadow = receive && !material.transparent
  }
  remove.forEach(o => o.parent?.remove(o))
  function trim(p) {
    for (const q of p.children.slice())
      if (q.isGroup && !q.userData.loose) {
        trim(q)
        if (!q.children.length) q.parent?.remove(q)
      }
  }
  trim(root)
  return root
}
export function clear(p) {
  p.traverse(o => {
    if (o.isMesh && o.geometry && !o.geometry.userData.template) o.geometry.dispose()
  })
  p.clear()
}
export {double, leafMat}
