import {baluster} from './balustrade.js'
import {sand, leaves} from './climate.js'
import {
  T,
  pi,
  tau,
  dice,
  smooth,
  color,
  shade,
  blend,
  grid,
  group,
  loose,
  box,
  cyl,
  stone,
  ball,
  rod,
  ring,
  bar,
  cord,
  mesh,
  merge,
  ao,
  wood,
  dark,
  brass,
  gold,
  cream,
  red,
  navy,
  canvasTexture,
  lathe
} from './form.js'
import {pave} from './paving.js'
import {sites, lanes, land, central, terrace, inland, road, obstacle, blocks, bow, deck, veranda} from './map.js'
const foliage = [0x79b440, 0x469851, 0x95bc35, 0x6daa4b, 0x33845c, 0x82bb46]
const buds = [0xfff2ba, 0xffa29c, 0xffce46, 0xffe6c5, 0xb78adf]
const cell = () => [0xe0ae72, 0xedcb92, 0xffdf9e, 0xe0af6e]
function groundTexture() {
  // Layered sand, cobblestones and paper grain on the curved island terrain.
  return canvasTexture(2048, 2048, (ctx, n) => {
    const q = dice(72614)
    ctx.fillStyle = '#a9cd62'
    ctx.fillRect(0, 0, n, n)
    ctx.save()
    ctx.translate(n / 2, n / 2)
    ctx.scale(n / 40, n / 40)
    for (let i = 0; i < 2600; i++) {
      ctx.globalAlpha = 0.06 + q() * 0.22
      ctx.fillStyle = ['#dcdf5a', '#69aa55', '#58a746', '#b7d66a', '#e6cc53'][i % 5]
      ctx.beginPath()
      ctx.ellipse(q() * 40 - 20, q() * 40 - 20, 0.1 + q() * 1.3, 0.1 + q() * 0.77, q() * pi, 0, tau)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    pave(ctx,lanes,Object.values(sites),0,0,20,'center')
    for (let j = 0; j < 6; j++) {
      const m = 8 + j * 6
      for (let i = 0; i < m; i++) {
        ctx.save()
        ctx.translate(-0.5, 0.15)
        ctx.rotate(((i + (j % 2) * 0.5) * tau) / m)
        ctx.globalAlpha = 0.63
        ctx.fillStyle = i % 3 === 1 ? '#ffe2a1' : '#e4ad6e'
        ctx.beginPath()
        ctx.roundRect(0.33 + 0.4 * j, -0.17, 0.34, 0.32, 0.06)
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.restore()
    const im = ctx.getImageData(0, 0, n, n)
    for (let i = 0; i < im.data.length; i += 4) {
      const v = (q() + q() - 1) * 13
      for (let l = 0; l < 3; l++) im.data[i + l] += v
    }
    ctx.putImageData(im, 0, 0)
  })
}
export function landscape(parent, fx) {
  const q = dice(813)
  const map = groundTexture()
  map.flipY = false
  const mat = (fx.landMat = new T.MeshLambertMaterial({map, vertexColors: true}))
  sand(fx, mat)
  const g = grid(parent, mat, 232, 232, (u, v) => {
    const x = u * 40 - 20,
      z = v * 40 - 20,
      d = inland(x, z),
      a = central(x, z)
    const cliff = blend(0xa2776a, 0xe0b894, smooth(-0.12, 0.38, d))
    const c =
      d < 0.48 ? cliff.multiply(color(0xffefce)).lerp(color(0xffffff), smooth(0.27, 0.48, d)) : color(0xffffff)
    return [x, a, z, c]
  })
  g.castShadow = false
  const p = group(parent)
  for (let i = 0; i < 2200; i++) {
    const x = q() * 36 - 18,
      z = q() * 34 - 17,
      d = inland(x, z)
    if (d < -0.98 || d > 0.12 || deck(x, z) || (Math.abs(z - 8.36) < 1.13 && Math.abs(x) < 5)) continue
    const r = 0.19 + q() * 0.56
    const m = stone(
      p,
      [0xaf7b69, 0xc69270, 0x917068, 0xddb586, 0xc48f66][i % 5],
      x,
      0.1,
      z,
      r,
      terrace(x, z) * (0.58 + 0.37 * q()),
      r * 0.89
    )
    m.rotation.y = q() * 6
    if (q() > 0.65) ball(p, 0x98b758, x, terrace(x, z) * 0.79, z, r * 0.85, 0.14, r * 0.74, 6)
  }
  for (let i = 0; i < 830; i++) {
    const x = q() * 30 - 15,
      z = q() * 30 - 15
    if (inland(x, z) < 0.45 || road(x, z) > 1.64) continue
    const c = cell()[i % 4]
    const m = stone(p, c, x, land(x, z) + 0.017, z, 0.022 + q() * 0.065, 0.011, 0.024 + q() * 0.048)
    m.rotation.y = q() * tau
  }
  if(fx.survey)for(const m of p.children.slice()){
    const {x,z}=m.position
    if(inland(x,z)<.24&&fx.survey.ground(x,z)?.edge>.53)p.remove(m)
  }
  merge(p, {cast: false})
  // A milky turquoise swell with broken crests. The port uses no remote textures.
  const seaMat = (fx.water = new T.ShaderMaterial({
    uniforms: {
      wide: {value: 0},
      now: {value: 0},
      sky: {value: color(0x5bdecb)},
      deep: {value: color(0x1985ac)},
      frost: {value: color(0xf5ffec)},
      haze: {value: color(0xa9dedd)}
    },
    vertexShader: `varying vec3 wp;
   void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader: `varying vec3 wp;uniform float wide,now;uniform vec3 sky,deep,frost,haze;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),u.x),u.y);
   }
   void main(){
    vec2 p=wp.xz;float t=now*.47;
    float d=noise(p*.35+vec2(.11*t,.12*t))*.32+noise(p*.09)*.62;
    float coast=min(min(length((p-vec2(-36.46,-1.72))*vec2(1.,.90)),length((p-vec2(36.49,-1.33))*vec2(.984,.89))),min(length((p-vec2(1.1,-36.22))*vec2(.91,1.05)),length((p-vec2(1.1,32.41))*vec2(.85,1.11))));
    vec3 c=mix(deep,sky,clamp(d+(.44-smoothstep(10.,27.,min(length(p),coast)))*.49,0.,1.));
    float a=noise(p*vec2(1.2,4.7)+vec2(t*.7,t*.48)+vec2(0.,sin(p.x*2.1+t)*.45));
    float b=noise(p*vec2(2.5,7.)+vec2(-t*.79,.2*t));
    c=mix(c,frost,.068*smoothstep(.58,.69,a)+.7*smoothstep(1.54,1.69,a+b));
    c=mix(c,haze,smoothstep(32.,87.,distance(cameraPosition,wp))*(1.-.842*wide));
    // moving, broken bands of shallow water around the shoreline
    float edge=min(coast,length(vec2(p.x/1.095,(p.y+1.)*1.062)));
    float lace=sin((edge+noise(p*.68)*.92-.19*sin(t*1.65)) * 6.);
    float rim=smoothstep(13.2,16.,edge)*(1.-smoothstep(16.3,19.5,edge));
    c=mix(c,frost,(.04+.17*smoothstep(.79,1.,lace))*rim);
    gl_FragColor=vec4(c,1.);
    #include <encodings_fragment>
   }`
  }))
  const w = mesh(parent, new T.PlaneGeometry(370, 370), seaMat)
  w.rotation.x = -pi / 2
  w.castShadow = w.receiveShadow = false
  const bubbles = group(parent),
    splash = new T.MeshBasicMaterial({
      color: color(0xcdffea),
      transparent: true,
      opacity: 0.73,
      depthWrite: false
    })
  fx.foam = splash
  for (let i = 0; i < 6200; i++) {
    const x = q() * 38 - 19,
      z = q() * 35 - 18,
      d = inland(x, z)
    if (d < -0.47 || d > 0 || q() < 0.22) continue
    const r = q() * 0.22 + 0.07
    ball(bubbles, splash, x, 0.018, z, r, 0.009, 0.65 * r, 5)
  }
  merge(bubbles, {cast: false, receive: false})
  for (const [x, z] of [
    [0, 6.04],
    [2.47, 9.45],
    [-0.2, 10.38],
    [4.76, 12.1],
    [12.9, 10.45],
    [-5.98, 13.8],
    [-14, 8.5],
    [14, 5.7],
    [-0.08, 12.23]
  ]) {
    const g = group(parent, x, 0.031, z)
    for (let i = 0; i < 5; i++) {
      const a = q() * 0.94 - 0.47,
        b = q() * 0.86 - 0.43,
        r = 0.11 + q() * 0.18
      cyl(g, i % 2 ? 0x70ac59 : 0x84c85b, a, 0.01, b, r, 0.03, r, 8)
      if (i === 0)
        for (let j = 0; j < 6; j++)
          ball(g, 0xffacbc, a + Math.cos(j) * 0.07, 0.092, b + Math.sin(j) * 0.07, 0.067, 0.099, 0.067, 6)
    }
    merge(g, {cast: false})
    fx.float.push(g)
  }
}
function tree(p, x, z, r, style, q) {
  const a = land(x, z),
    g = group(p, x, a - 0.06, z, q() * tau)
  g.scale.setScalar(r)
  ao(g, 0, 0.06, 0, 1.54, 1.18, 0.44)
  const trunk = 0x875337
  rod(g, trunk, [0, -0.12, 0], [0.06, 1.83, 0], 0.24, 0.135)
  for (let i = 0; i < 3; i++) {
    const t = i * 2.09
    rod(
      g,
      trunk,
      [0, 0.66 + i * 0.18, 0],
      [Math.sin(t) * 0.81, 1.63 + i * 0.18, Math.cos(t) * 0.81],
      0.112,
      0.058,
      7
    )
    rod(g, trunk, [0, 0.42, 0], [Math.sin(t) * 0.48, 0.02, Math.cos(t) * 0.48], 0.112, 0.06, 6)
  }
  if (style === 2) {
    const c = [0x246758, 0x268260, 0x37885c, 0x5da450]
    for (let i = 0; i < 4; i++) {
      const t = cyl(g, c[i], 0, 1.5 + i * 0.55, 0, 0.07, 1.48, 1.06 - 0.16 * i, 9)
      t.rotation.y = 0.45 * i
    }
    return
  }
  const base = (
    style === 1
      ? [0xf69b80, 0xffb08d, 0xfcadab, 0xf59e96]
      : style === 3
        ? [0xdaa041, 0xf5ae47, 0xffc253, 0xec812e]
        : foliage
  )[Math.floor(q() * 4)]
  for (let i = 0; i < 7; i++) {
    const rad = 0.72 + q() * 0.32,
      k = i < 5 ? 0.82 : 0.37
    const px = Math.sin(i * 2.5) * k,
      py = i < 5 ? 1.94 + q() * 0.35 : i === 5 ? 2.76 : 2.6,
      pz = Math.cos(i * 2.5) * k
    const m = ball(g, shade(base, 0.71 + i * 0.072), px, py, pz, rad, rad * 0.98, rad * 0.93, 12)
    m.rotation.y = q() * tau
    if (style !== 2)
      for (let k = 0; k < 6; k++) {
        const j = i * 6 + k,
          t = j * 2.4,
          u = 0.22 + Math.sin(j * 4.61) * 0.64,
          a = Math.sqrt(1 - u * u)
        const lx = px + Math.cos(t) * a * rad * 0.934,
          ly = py + u * rad * 0.937,
          lz = pz + Math.sin(t) * a * rad * 0.876
        const c =
          style === 1 && j % 9 === 0 ? 0xffe9cd : shade(base, 0.972 + 0.185 * Math.sin(j * 5.186) + i * 0.048)
        const sprig = ball(g, c, lx, ly, lz, 0.24, 0.191, 0.209, 7)
        sprig.rotation.z = t
      }
  }
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4,
      r = 1.14 + q() * 0.37,
      y = 1.77 + q() * 0.91
    const h = style === 1 && j % 2 === 0 ? 0xffead7 : j % 4 === 0 && style === 0 ? 0xffb443 : shade(base, 1.25)
    const m = stone(g, h, Math.sin(a) * r, y, Math.cos(a) * r, 0.135, 0.154, 0.116)
    m.rotation.z = a
  }
}
export function greenbelt(parent, fx) {
  const q = dice(434)
  const trees = group(parent),
    petals = group(parent),
    hedge = group(parent),
    grass = group(parent)
  for (const [x, z, r, k] of [
    [-14.24, -5.46, 1.26, 1],
    [-13.32, 1.61, 1.13, 0],
    [-11.86, 4.5, 1.18, 2],
    [-5.52, -3.85, 0.67, 3],
    [-14.1, -9.1, 1.07, 2],
    [-10.6, -13.7, 1.1, 2],
    [-5.77, -11.2, 1.09, 1],
    [-5.49, -8.9, 0.64, 0],
    [2.05, -9.6, 0.96, 0],
    [3.25, -10.73, 0.85, 2],
    [10.58, -7.42, 1.16, 1],
    [12.28, -5.6, 0.82, 2],
    [13.01, 3.65, 0.79, 0],
    [5.43, -4.02, 0.56, 3],
    [1.04, 2.64, 0.4, 0],
    [-12.677, 9.66, 0.855, 1],
    [-11.55, 8.56, 0.86, 0],
    [-3.49, 11.48, 0.639, 0],
    [-2.46, 12.83, 0.712, 2],
    [-1.86, 11.96, 0.68, 3],
    [6.19, 4.24, 0.58, 0],
    [11.64, 7.36, 0.61, 2],
    [12.07, 5.1, 0.7, 1],
    [-11.66, -6.59, 0.73, 0],
    [-2.43, 4.78, 0.58, 1],
    [-1.7, -5.68, 0.44, 0],
    [2.43, -4.33, 0.54, 0],
    [-10.97, 2.98, 0.56, 3],
    [1.94, -12.74, 0.9, 2],
    [-4.48, -13.5, 0.81, 2],
    [0.04, -14.74, 0.78, 0],
    [6.52, -12.7, 0.78, 0],
    [8.03, -13.07, 0.97, 2],
    [9.49, -11.54, 0.69, 0],
    [-14.72, -1.73, 0.94, 2],
    [-15.33, 4.8, 0.83, 0]
  ]) {
    if (inland(x, z) < 0.45 || road(x, z) < 1.044) continue
    const h = loose(group(trees))
    tree(h, x, z, r, k, q)
    merge(h)
    leaves(fx, h, k, Math.round(Math.abs(35 * x + 74 * z)))
    blocks.push([x, z, 0.28 * r + 0.316])
    fx.cuts.push({model: h, x, z, y: land(x, z), h: 3.76 * r, d: 1.46 * r})
  }
  for (let i = 0; i < 230; i++) {
    const x = q() * 34 - 17,
      z = q() * 31 - 16
    if (inland(x, z) < 0.46 || obstacle(x, z, 0.5) || road(x, z) < 1.81 || deck(x, z) || veranda(x, z, 0.31))
      continue
    const r = 0.18 + q() * 0.46
    const c = foliage[i % foliage.length]
    for (let j = 0; j < 4; j++) {
      const a = x + r * (q() - 0.5) * 1.4,
        b = z + r * (q() - 0.5) * 1.4,
        scale = r * (0.5 + q() * 0.37)
      ball(hedge, shade(c, 0.72 + j * 0.12), a, land(a, b) + scale * 0.31, b, scale, scale * 0.96, scale, 7)
    }
    ao(hedge, x, land(x, z), z, r * 1.76, r * 1.64, 0.4)
  }
  // Each tuft is a few triangular blades. A single geometry draws the whole meadow.
  const geo = new T.BufferGeometry(),
    v = [],
    norm = [],
    co = []
  for (let i = 0; i < 5500; i++) {
    const x = q() * 31 - 15.5,
      z = q() * 29 - 15.4
    if (inland(x, z) < 0.51 || obstacle(x, z, 0.27) || road(x, z) < 1.04 || deck(x, z) || veranda(x, z, 0.31))
      continue
    const y = land(x, z),
      r = 0.065 + q() * 0.17,
      k = i % 5,
      fol = color(foliage[k]),
      tip = color(0xe2ed67)
    for (let j = 0; j < 4; j++) {
      const a = q() * tau,
        dx = Math.cos(a) * r,
        dz = Math.sin(a) * r
      v.push(
        x + dx * 0.15,
        y - 0.03,
        z + dz * 0.15,
        x + dx * 0.58,
        y + r * (0.7 + q() * 0.56),
        z + dz * 0.58,
        x + dx * 0.42 + dz * 0.43,
        y - 0.03,
        z + dz * 0.42 - dx * 0.43
      )
      norm.push(0, 1, 0, 0, 1, 0, 0, 1, 0)
      co.push(...fol.toArray(), ...tip.toArray(), ...fol.toArray())
    }
    if (i % 12 === 0) {
      const c = buds[Math.floor(q() * buds.length)]
      for (let k = 0; k < 4; k++) {
        const b = x + (q() - 0.5) * 0.67,
          d = z + (q() - 0.5) * 0.58,
          h = land(b, d) + 0.1 + q() * 0.21
        rod(petals, 0x659a3e, [b, h - 0.35, d], [b, h, d], 0.018, 0.014, 4)
        stone(petals, c, b, h, d, 0.073, 0.061, 0.073)
        if (k === 0)
          for (let j = 0; j < 5; j++)
            stone(
              petals,
              cream,
              b + 0.07 * Math.cos((j * tau) / 5),
              h - 0.025,
              d + 0.07 * Math.sin((j * tau) / 5),
              0.056,
              0.046,
              0.056
            )
      }
    }
  }
  for (const [key, arr] of [
    ['position', v],
    ['normal', norm],
    ['color', co]
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(arr, 3))
  mesh(grass, geo, new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide})).castShadow = false
  merge(hedge, {cast: false})
  merge(trees)
  merge(petals, {cast: false})
  leaves(fx, hedge, 4, 3)
  leaves(fx, grass, 4, 0)
  fx.wildflowers = petals
}
export function crossing(parent, fx) {
  const root = group(parent),
    z = 8.36
  for (let j = 0; j < 21; j++) {
    const x = -2 + (7 * j) / 20
    const a = box(root, j % 2 ? 0xc28148 : 0xda9856, x, bow(x), z, 0.345, 0.162, 2.652)
    a.rotation.z = Math.atan2(bow(x + 0.17) - bow(x - 0.17), 0.34)
    for (const side of [-1, 1]) {
      const s=side*(1+baluster)
      if (j===0||j===20)continue
      if ([1,5,10,15,19].includes(j)) {
        cyl(root, dark, x, bow(x) + 0.04, z + s, 0.102, 1.52)
        cyl(root, brass, x, bow(x) + 0.82, z + s, 0.124, 0.14)
        ball(root, gold, x, bow(x) + 0.94, z + s, 0.112)
      }
      if (j > 1) {
        bar(root, red, [x - 0.35, bow(x - 0.35) + 0.68, z + s], [x, bow(x) + 0.68, z + s], 0.136)
        bar(root, wood, [x - 0.35, bow(x - 0.35) - 0.23, z + s], [x, bow(x) - 0.23, z + s], 0.35)
      }
      if (![1,5,10,15,19].includes(j)) cyl(root, wood, x, bow(x) + 0.28, z + s, 0.04, 0.61)
    }
  }
  for (let i = 0; i < 14; i++)
    box(root, i % 2 ? 0xc38350 : 0xd29561, 6.47 + i * 0.398, 0.89, 10.93, 0.386, 0.155, 2.42)
  for (let i = 0; i < 9; i++) box(root, i % 2 ? 0xb67847 : 0xd99660, 8, 0.89, 12.27 + i * 0.31, 2.03, 0.155, 0.28)
  for (const [x, z] of [
    [6.47, 12.02],
    [7.12, 14.71],
    [8.9, 14.71],
    [9, 12.02],
    [11.6, 12.02],
    [11.6, 9.84],
    [6.42, 9.84]
  ]) {
    blocks.push([x, z, 0.423])
    cyl(root, wood, x, 0.61, z, 0.132, 1.58, 0.16, 10)
    cyl(root, 0xe2b378, x, 1.42, z, 0.165, 0.052)
    for (let i = 0; i < 3; i++) ring(root, cream, x, 1.24 - i * 0.046, z, 0.137, 0.021, true, 9)
  }
  cord(
    root,
    0x9c6e4c,
    [
      [9, 1.23, 12.04],
      [10.25, 1.06, 12.04],
      [11.6, 1.23, 12.04]
    ],
    0.042
  )
  merge(root)
}
export function boat(parent, x, z, angle, scale) {
  const g = group(parent, x, 0.07, z, angle)
  g.scale.setScalar(scale)
  const hull = lathe(
    g,
    wood,
    0,
    0,
    0,
    [
      [0, -0.22],
      [0.46, -0.2],
      [0.66, 0.08],
      [0.74, 0.42],
      [0.64, 0.42],
      [0.61, 0.26],
      [0, 0.26]
    ],
    14
  )
  hull.scale.z = 2.48
  for (const [r, y, c] of [
    [0.725, 0.43, gold],
    [0.689, 0.23, red],
    [0.635, 0.05, navy]
  ])
    ring(g, c, 0, y, 0, r, 0.045, true, 16).scale.z *= 1
  for (const m of g.children.slice(1)) m.scale.y *= 2.48
  rod(g, 0x723f29, [0, 0.15, 0], [0, 3.64, 0], 0.056, 0.038)
  for (const k of [-1, 1]) {
    grid(
      g,
      new T.MeshLambertMaterial({color: color(k === 1 ? 0xffecc0 : 0xf76040), side: T.DoubleSide}),
      8,
      10,
      (u, v) => {
        const l = (1 - v) * 1.22
        return [
          0.29 * Math.sin(pi * u) * (1 - v),
          0.75 + v * (k > 0 ? 2.57 : 2.22) + 0.25 * Math.sin(u * pi) * (1 - v),
          k * (0.085 + u * l)
        ]
      }
    )
    rod(g, dark, [0, 0.71, 0], [0, 0.72, k * 1.4], 0.04)
  }
  const f = flatFlag(g, red, 0, 3.56, 0)
  f.rotation.y = pi / 2
  merge(g)
  return g
}
function flatFlag(p, c, x, y, z) {
  const g = group(p, x, y, z)
  grid(g, new T.MeshLambertMaterial({color: color(c), side: T.DoubleSide}), 6, 1, (u, v) => [
    u * 0.72,
    -v * 0.41 * (1 - u),
    Math.sin(u * 7) * 0.1
  ])
  return g
}
export function sailing(parent, fx) {
  for (const row of [
    [10.82, 13.53, 1.17, 1.09],
    [5.65, 14.67, -0.36, 0.62],
    fx.survey?.regions.length?[-18.4,-10.14,0.52,.83]:[-16.28, 10.4, 0.57, 0.87],
    [16.4, -3.32, 0.22, 0.78],
    fx.survey?.regions.length?[-6.26,16.023,-1.228,.983]:[-12.64, 17.64, -0.89, 1.24]
  ])
    fx.float.push(boat(parent, ...row))
}
