import {
  T,
  pi,
  tau,
  color,
  shade,
  group,
  box,
  cyl,
  ball,
  rod,
  ring,
  mesh,
  merge,
  ao,
  star,
  moon,
  brass,
  gold,
  cream,
  navy,
  canvasTexture
} from './form.js'
import {gestureAt} from './manners.js'
import {portraitDoll as doll, wardrobe} from './folk.js'
import {dressShell} from './tailor.js'
import {garment} from './prints.js'

// The display cut-out is registered to the actual exterior geometry. The
// animation is a screen study and never writes back to the manufacturing meshes.
let sample=null,plates = null,
  promise = null
export const models = ['moon', 'frog', 'cosmo', 'lamb', 'leaf']
const palette = {
  奶油白: 0xfff4dc,
  杏仁黄: 0xffc85c,
  焦糖色: 0xd48346,
  湖水绿: 0x52bea2,
  雾蓝: 0x85a8d9,
  树莓红: 0xe55474
}
const theme = {
  moon: [0xfff0df, 0x385790, 0xf3ae3e, 0x293e66, 0xffdb7c],
  frog: [0x9bd675, 0xfee6b9, 0xcb7335, 0x285d4a, 0xf8d26d],
  cosmo: [0xffebd8, 0x374c87, 0x749ddd, 0x35356a, 0x8fe8fe],
  lamb: [0xffeace, 0xd4513e, 0xffb44d, 0x6a3643, 0xffdf97],
  leaf: [0xffd461, 0x438468, 0x9ccd64, 0x345b43, 0xe4ff96]
}
function decode(raw,n,pos){
  const v=new DataView(raw),layers=[]
  for(let i=0;i<n;i++){
    const count=v.getUint32(pos,true),faces=v.getUint32(pos+4,true)
    pos+=8
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(raw,pos,count*3),3))
    pos+=count*12
    g.setAttribute('normal',new T.BufferAttribute(new Int16Array(raw,pos,count*3),3,true))
    pos=(pos+count*6+3)&~3
    g.setIndex(new T.BufferAttribute(new Uint32Array(raw,pos,faces),1))
    pos+=faces*4
    g.userData.template=true
    layers.push(g)
  }
  if(pos!==raw.byteLength)throw Error('S17 预览资源需要重新载入。')
  return layers
}
async function shellModel(){
  if(typeof DecompressionStream!=='function')return null
  const f=await fetch(new URL('./s17-cloth.bin',import.meta.url))
  if(!f.ok)throw Error('没取到概念衣壳。')
  const buf=await new Response(f.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
  return decode(buf,2,0)
}
export function loadPlates() {
  if (plates) return Promise.resolve(plates)
  if (promise) return promise
  promise=Promise.all([fetch(new URL('./s17.bin',import.meta.url)),shellModel().catch(err=>{
    console.warn('仅显示内核',err);return null
  })]).then(async ([res,outer])=>{
      if (!res.ok) throw Error('找不到本机 S17 预览资源。')
      const raw = await res.arrayBuffer(),
        v = new DataView(raw)
      if (v.byteLength < 44 || v.getUint32(0) !== 0x5331374d) throw Error('S17 预览文件不完整。')
      sample=outer
      return (plates=decode(raw,5,4))
    })
    .finally(() => {
      promise = null
    })
  return promise
}
function painted(x, c, style) {
  const mat = new T.MeshPhongMaterial({color: color(c), specular: color(0x75697a), shininess: 41})
  x.pool.push(mat)
  if (!style?.ink && !style?.seam && !style?.dream) return mat
  const m = canvasTexture(512, 512, g=>garment(g,style,c))
  x.pool.push(m)
  mat.onBeforeCompile = shader => {
    shader.uniforms.inkS17 = {value: m}
    shader.vertexShader =
      'varying vec3 onS17;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nonS17=position;')
    const fragment = `#include <map_fragment>
     vec2 uvI=(onS17.xy-vec2(0.,18.9))/24.+.5;
     if(onS17.z>1.&&min(uvI.x,uvI.y)>=0.&&max(uvI.x,uvI.y)<=1.){
      vec4 pl=texture2D(inkS17,uvI);
      diffuseColor.rgb=mix(diffuseColor.rgb,pow(pl.rgb,vec3(2.2)),pl.a);
     }`
    shader.fragmentShader =
      'varying vec3 onS17;\nuniform sampler2D inkS17;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', fragment)
  }
  mat.customProgramCacheKey = () => 'S17-print'
  return mat
}
const hex = c => '#' + c.toString(16).padStart(6, '0')
function screen(x, p, k, colors) {
  const [, , , night, text] = colors
  const g = group(p, -0.238, 67.958, -0.24335)
  g.rotation.x = -pi / 9
  const map = canvasTexture(512, 512, () => {})
  x.pool.push(map)
  const mat = new T.MeshBasicMaterial({map, toneMapped: false})
  x.pool.push(mat)
  const glass = mesh(g, new T.CircleGeometry(26.96, 96), mat, 0, 0, 14.104)
  glass.receiveShadow = glass.castShadow = false
  const ctx = map.image.getContext('2d')
  let drawn = -5
  function paint(t) {
    if (Math.abs(drawn - t) < 1 / 19) return
    drawn = t
    const b = (Math.sin(t * 1.87) + 1) * 0.5
    const smile = gestureAt(x,t)
    const blink = Math.max(0.052, 1 - Math.pow(b, 72))
    const fg = hex(text)
    ctx.save()
    ctx.translate(256, 256)
    const bg = ctx.createRadialGradient(0, -95, 24, -8, -33, 322)
    bg.addColorStop(0, hex(night))
    bg.addColorStop(1, '#10142d')
    ctx.fillStyle = bg
    ctx.fillRect(-256, -256, 512, 512)
    ctx.translate(Math.sin(t * 0.7) * 9, 6 * Math.cos(t * 1.164))
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let s of [-1, 1]) {
      const left = s * 93
      ctx.fillStyle = '#ff907e'
      ctx.beginPath()
      ctx.ellipse(left + s * 34, 54, 28, 12, 0, 0, tau)
      ctx.fill()
      ctx.fillStyle = fg
      ctx.shadowColor = fg
      ctx.shadowBlur = 13
      ctx.beginPath()
      if (smile>=.445) {
        ctx.globalAlpha=Math.min(1,.6+smile)
        ctx.moveTo(left - 32, -7)
        ctx.quadraticCurveTo(left, -13-50*smile, left + 32, -7)
        ctx.strokeStyle = fg
        ctx.lineWidth = 19
        ctx.stroke()
      } else {
        ctx.ellipse(left,-21+smile*16,25,Math.max(4,52*blink*(1-smile*1.88)),0,0,tau)
        ctx.fill()
      }
      ctx.shadowBlur = 0
      if (k === 'frog') {
        ctx.strokeStyle = '#ffc37f'
        ctx.lineWidth = 10
        ctx.beginPath()
        ctx.moveTo(left - s * 24, -96)
        ctx.lineTo(left + s * 25, -119)
        ctx.stroke()
      } else if (k === 'leaf') {
        ctx.fillStyle = fg
        ctx.beginPath()
        ctx.ellipse(left * 0.64, -124, 26, 11, s * 0.48, 0, tau)
        ctx.fill()
      } else if (k === 'lamb') {
        ctx.fillStyle = fg
        for (let q = 0; q < 3; q++) {
          ctx.beginPath()
          ctx.arc(left - 23 + 23 * q, -103 - Math.sin(q * 1.5) * 9, 15, 0, tau)
          ctx.fill()
        }
      } else if (k === 'cosmo') {
        ctx.fillStyle = '#efffff'
        ctx.beginPath()
        for (let i = 0; i <= 8; i++) {
          const a = (i * pi) / 4,
            r = i % 2 ? 7 : 27
          ctx.lineTo(left * 1.46 + r * Math.cos(a), -94 + r * Math.sin(a))
        }
        ctx.fill()
      }
    }
    if (k === 'moon') {
      ctx.save()
      ctx.translate(30, -138)
      ctx.rotate(-0.267)
      ctx.beginPath()
      ctx.arc(0, 0, 33, 0.38, 4.3)
      ctx.quadraticCurveTo(-14, 14, 31, 11)
      ctx.fillStyle = fg
      ctx.fill()
      ctx.restore()
    }
    ctx.strokeStyle = fg
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.moveTo(-34, 40)
    if (k === 'frog' && !smile) ctx.quadraticCurveTo(0, 28, 34, 40)
    else if (k === 'lamb' && !smile) {
      ctx.quadraticCurveTo(-15, 70, 0, 41)
      ctx.quadraticCurveTo(15, 70, 34, 40)
    } else ctx.quadraticCurveTo(0, smile ? 107 : 78, 34, 40)
    ctx.stroke()
    ctx.restore()
    map.needsUpdate = true
  }
  paint(0)
  x.motion.push(paint)
}
function core(x, w, k, style, colors) {
  if (!plates) return
  const [main, body] = colors
  const r = group(x.dais, 2.217, 0.434, 0.152, -0.292)
  r.scale.setScalar(sample?.0378:.0426)
  r.userData.action = 'port:hello'
  const p = group(r)
  // The button shows the same physical unit under every costume.
  const ceramic=sample?0xe8e8d9:main
  const mats = [
    painted(x, ceramic),
    painted(x, 0x1b1d2e),
    painted(x, ceramic),
    sample?painted(x,ceramic):painted(x, palette[style.color] || body, style),
    painted(x, 0x505569)
  ]
  for (const [i, a] of plates.entries()) {
    const m = mesh(i < 3 ? p : r, a, mats[i])
    m.castShadow = false
  }
  if(sample){
    const [head,body]=sample
    const hat=group(p),tunic=group(r)
    const coatColor=palette[style.color]||colors[1]
    const cap=painted(x,main)
    const dye=painted(x,coatColor,style)
    for(const m of [cap,dye]){
      m.specular=color(0x4a3940);m.shininess=28
    }
    mesh(hat,head,cap)
    mesh(tunic,body,dye)
    const crown=group(hat),hem=group(tunic)
    dressShell(crown,hem,k,style,colors,coatColor)
    merge(crown);merge(hem)
    x.outside=[hat,tunic]
  }
  screen(x, p, k, colors)
  x.things.push(r)
  x.motion.push(t => {
    p.rotation.y = 0.113 * Math.sin(t * 0.834) + gestureAt(x,t)*.181*Math.sin(5*t)
  })
  ao(x.dais, 2.217, 0.44, 0.144, 1.372, 1.327, 0.671)
}
function stand(p, c, r, x, z) {
  const stage = group(p, x, 0, z)
  cyl(stage, navy, 0, 0.119, 0, r, 0.417, r * 0.955, 72)
  cyl(stage, c, 0, 0.361, 0, r, 0.144, r, 72)
  ring(stage, brass, 0, 0.309, 0, r, 0.037, true, 68)
  ring(stage, gold, 0, -0.038, 0, r * 0.966, 0.028, true, 70)
  ring(stage, gold, 0, 0.443, 0, r * 0.875, 0.019, true, 70)
  for (let j = 0; j < 40; j++) {
    const b = group(stage, 0, 0.139, 0, (j * tau) / 40)
    box(b, j % 5 === 0 ? gold : brass, 0, 0, r * 0.99, 0.025, j % 5 === 0 ? 0.18 : 0.092, 0.024)
  }
}
export function fitting(x, w) {
  const k = x.key,
    c = theme[k],
    o = x.gallery=group(x.scene)
  const style = wardrobe(w, k, true)
  const body = group(o)
  const ink = style.ink
  stand(body, 0xffedc9, 2.09, -2.065, 0.083)
  x.dais=group(x.scene)
  const plinth=group(x.dais)
  stand(plinth,0xffedc9,1.989,2.217,.152)
  merge(plinth)
  const halo = group(body, 0, 2.26, -2.464)
  // A freestanding crescent mobile can be turned with the rest of the exhibit.
  for (const s of [-1, 1]) {
    const m = group(halo, s * 2.08, 0.275, 0, -s * 0.207)
    ring(m, brass, 0, 0, 0, 2.328, 0.038, false, 72)
    ring(m, c[2], 0, 0, 0, 2.124, 0.026, false, 69)
    for (let i = 0; i < 9; i++) {
      const b = group(m)
      b.rotation.z = (i * tau) / 9
      star(b, i % 2 ? gold : cream, 0, 2.223, 0, i % 3 === 0 ? 0.143 : 0.088, 4)
    }
    rod(m, brass, [0, -2.326, 0], [0, -2.76, 0], 0.069)
  }
  for (const s of [-1, 1]) {
    const g = group(body, 4.134 * s, 0.238, -0.528)
    for (let i of [-2, -1, 0, 1, 2]) {
      const q = group(g, 0, 0, 0, i * 2.107)
      ball(q, i % 2 ? shade(c[2], 0.64) : c[2], 0, 0.403, 0.253, 0.149, 0.567, 0.192).rotation.x = 0.63
    }
    star(g, gold, 0, 1.03, 0.012, 0.248)
  }
  merge(body)
  // A pendant joins the stands. Its shadow moves along the rear of the stage.
  const picture = group(o, 0, 3.56, -2.45)
  rod(picture, brass, [0, 0, 0], [0, -1.214, 0], 0.016)
  for (let i = 0; i < 3; i++)
    ball(picture, i === 1 ? c[2] : gold, 0, -0.09 - i * 0.211, 0, 0.056, 0.075, 0.058, 14)
  moon(picture, gold, 0, -1.539, 0, 0.365)
  star(picture, c[2], 0.115, -1.468, 0.044, 0.133, 4)
  merge(picture)
  x.motion.push(t => {
    picture.rotation.z = 0.042 * Math.sin(t * 1.82)
    picture.rotation.y = 0.18 * Math.sin(t * 1.15)
  })
  if (ink) {
    x.things.push(picture)
    picture.userData.action = 'event:' + ink.id
  }
  const actor = doll(0, k, style)
  const h = k === 'leaf' ? 2.024 : k === 'lamb' ? 2.281 : 2.41
  actor.root.position.set(-2.065, 0.455, 0.08)
  actor.root.scale.setScalar(h)
  actor.root.rotation.y = 0.209
  actor.root.userData.action = 'port:hello'
  o.add(actor.root)
  x.actors.push(actor)
  x.things.push(actor.root)
  if (style.base === '坐姿') {
    actor.sit = true
  } else if (style.base === '云团') {
    const cloud = group(o, -2.065, 0.571, 0.08)
    for (let i = 0; i < 11; i++)
      ball(
        cloud,
        0xfff4df,
        Math.sin((i * tau) / 11) * 1.18,
        0.027,
        Math.cos((i * tau) / 11) * 0.84,
        0.524,
        0.26,
        0.416
      )
    merge(cloud)
  }
  x.greet = -1
  x.motion.push(t => {
    actor.root.rotation.y = 0.143 + 0.216 * Math.sin(t * 0.598)
  })
  core(x, w, k, style, c)
}
