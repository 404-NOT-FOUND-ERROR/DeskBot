// Glyphs are drawn on one texture, shared by the outfit and the S17 preview.
import {glyph as goalStitch} from './monograms.js'
import {cuts} from './etchings.js'
export function garment(g,style,suit){
  if(style.dream){
    const light=((suit>>16)*.3+((suit>>8)&255)*.59+(suit&255)*.11)>167
    const also=style.ink||style.seam
    g.save()
    if(also){
      g.translate(58,8);g.scale(.72,.72)
      stitches(g,style,suit)
      g.restore();g.save()
      g.translate(215,253);g.scale(3.84,3.84)
    }else{g.translate(23,23);g.scale(7.28,7.28)}
    goalStitch(g,style.dream.goal,light);g.restore()
    return
  }
  stitches(g,style,suit)
}
function stitches(g,style,suit){
  const both=style.ink&&style.seam
  if(style.ink){
    g.save()
    if(both){g.translate(96,0);g.scale(.625,.625)}
    embroidery(g,style.ink.pattern)
    g.restore()
  }
  if(!style.seam)return
  g.save()
  const light=((suit>>16)*.3+((suit>>8)&255)*.59+(suit&255)*.11)>167
  const n=both?212:438
  g.translate((512-n)/2,both?299:37)
  g.scale(n/64,n/64)
  const d=cuts(style.seam).map(t=>new Path2D(t))
  g.lineCap='round';g.lineJoin='round'
  for(const [w,palette] of [[9.1,light?['#fff4d8','#fff4d8']:['#713a33','#713a33']],
    [5.98,light?['#085b60','#da542b']:['#fff4ca','#ffd14a']]]){
    for(const [i,line]of d.entries()){
      g.lineWidth=w;g.strokeStyle=palette[i?1:0];g.stroke(line)
    }
  }
  g.lineWidth=1.13;g.setLineDash([.63,2.06])
  g.strokeStyle=light?'#fff7dba9':'#99532a74'
  for(const line of d)g.stroke(line)
  g.restore()
}

// One drawing definition is used in the album, cloth signs, studio and the room.
export const paint = ['#df842b', '#4161ac', '#137775', '#e55881', '#87559b', '#dc5340']
const detail = {baker: '#dc843b', botany: '#589746', sky: '#465eaa', maker: '#388c99'}
const ink = '#452c36',
  paper = '#fff3d2'
const strokes = {
  baker:
    'M-29 13C-43 13 -46 -5 -34 -12 C-33 -25 -22 -30 -11 -25 C-6 -38 12 -37 17 -23 C30 -24 37 -18 36 -8 C47 -3 43 13 31 14Q29 25 19 25 H-17Q-27 24 -29 13 Z',
  sky: 'M0 -38 Q5 -8 37 -2 Q8 2 0 36 Q-4 3 -36 -2 Q-6 -7 0 -38Z',
  maker: 'M0 31 C-28 26 -41 -1 -27 -21 C-13 -39 15 -34 27 -19 C37 -5 34 10 24 22 Q36 25 28 32 L2 31Z',
  botany: 'M-2 12 Q-47 17 -38 -25 Q-4 -31 0 0 Q0 -34 38 -30 Q49 12 3 12 L3 30 Q-1 35 -5 30 Z'
}
const touches = {
  baker: 'M-29 13Q-20 21 -10 13Q0 22 10 13 Q20 21 31 14 M-15 -20 Q-24 -19 -26 -12 M-7 -8L-1 -15L4 -11L9 -20',
  sky: 'M-30 -13C-62 13 20 30 39 8 M-22 23 L-19 24 M21 -18 L25 -23',
  maker: 'M24 22 Q-7 41 -18 11 C-27 -16 -1 -25 11 -14 C22 -4 12 9 4 9 Q-7 8 -3 1',
  botany: 'M-28 -17 Q-13 -9 -3 9 M28 -20 L3 9 M19 -10 L17 -19 M-13 -2L-23 -1'
}
function glyph(g, k, c) {
  g.save()
  g.fillStyle = c
  g.strokeStyle = ink
  g.lineWidth = 3
  g.lineJoin = g.lineCap = 'round'
  const path = new Path2D(strokes[k])
  g.save()
  g.translate(0.2, 3)
  g.fillStyle = '#552f303b'
  g.fill(path)
  g.restore()
  g.fill(path)
  g.stroke(path)
  g.strokeStyle = k === 'sky' ? ink : paper
  g.stroke(new Path2D(touches[k]))
  g.restore()
}
export function drawInk(g, a) {
  g.save()
  g.scale(g.canvas.width / 180, g.canvas.height / 180)
  g.translate(90, 90)
  const c = paint[a.tint]
  const r = (n, fill, stroke = '', width = 1, x = 0, y = 0) => {
    g.beginPath()
    g.arc(x, y, n, 0, Math.PI * 2)
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = width
      g.stroke()
    }
  }
  g.fillStyle = paper
  g.strokeStyle = c
  g.lineWidth = 3
  if (a.edge === 1) {
    for (let k = 0; k < 18; k++) {
      const t = (k * Math.PI) / 9
      r(14, c, '', 0, 73 * Math.cos(t), 73 * Math.sin(t))
    }
    r(74, paper)
  } else if (a.edge === 2) {
    g.save()
    g.rotate(0.07)
    g.beginPath()
    g.roundRect(-76, -76, 152, 152, 30)
    g.fill()
    g.stroke()
    g.restore()
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI * 0.5)
      r(5, c, '', 1, 60, 56)
    }
  } else r(81, paper, c, 4)
  r(68, '', c, 2)
  g.setLineDash([2, 5])
  r(63, '', c, 1.55)
  g.setLineDash([])
  const n = [...a.item].reduce((v, x) => v + x.charCodeAt(0), 0)
  for (let k = 0; k < 7; k++) {
    const theta = (Math.PI * k) / 4 + 0.15
    r(1.4 + ((n + k) % 3), '#e6a344', '', 1, 54 * Math.cos(theta), 54 * Math.sin(theta))
  }
  g.save()
  g.translate(-6, -6)
  g.rotate(((n % 5) - 2) * 0.082)
  g.scale(1.14, 1.14)
  glyph(g, a.shape, c)
  g.restore()
  g.translate(30, 30)
  g.rotate(0.32)
  r(22, paper, ink, 1.5)
  g.scale(0.41, 0.41)
  glyph(g, a.detail, detail[a.detail])
  g.restore()
}
export function inkURL(a, res = 300) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = res
  drawInk(canvas.getContext('2d'), a)
  return canvas.toDataURL('image/png')
}
const cache = new Map()
export function stampURL(a) {
  const key = [a.shape, a.tint, a.edge, a.item, a.detail].join('_')
  if (!cache.has(key)) {
    if (cache.size >= 64) cache.delete(cache.keys().next().value)
    cache.set(key, inkURL(a, 224))
  }
  return cache.get(key)
}
export function saveInk(a, title) {
  const x = document.createElement('a')
  x.href = inkURL(a, 1600)
  x.download = title + '-纹样.png'
  x.click()
}

// The same artwork as a dye layer. The paper card and border belong to the
// page; cloth keeps the motif, its guest motif, palette and border stitches.
export function embroidery(g, a) {
  g.save()
  g.scale(g.canvas.width / 180, g.canvas.height / 180)
  g.translate(90, 90)
  const c = paint[a.tint],
    n = [...a.item].reduce((v, s) => v + s.charCodeAt(0), 0)
  function thread(k, fill) {
    g.save()
    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = paper
    g.lineWidth = 8
    g.stroke(new Path2D(strokes[k]))
    g.stroke(new Path2D(touches[k]))
    glyph(g, k, fill)
    g.restore()
  }
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6,
      x = Math.cos(t),
      y = Math.sin(t)
    g.save()
    const r = a.edge === 2 ? 67 / Math.pow(x ** 4 + y ** 4, 0.25) : a.edge === 1 ? (i % 2 ? 63 : 71) : 68
    g.translate(r * x, r * y)
    const d = i % 3 === 0 ? 6 : 3.5
    g.beginPath()
    g.moveTo(0, -d * 1.3)
    g.lineTo(d, 0)
    g.lineTo(0, d * 1.3)
    g.lineTo(-d, 0)
    g.closePath()
    g.fillStyle = i % 3 === 0 ? c : '#eda443'
    g.strokeStyle = paper
    g.lineWidth = 2.5
    g.stroke()
    g.fill()
    g.restore()
  }
  g.save()
  g.translate(-6, -3)
  g.rotate(((n % 5) - 2) * 0.082)
  g.scale(1.28, 1.28)
  thread(a.shape, c)
  g.restore()
  g.translate(36, 33)
  g.rotate(0.32)
  g.scale(0.53, 0.53)
  thread(a.detail, detail[a.detail])
  g.restore()
}
