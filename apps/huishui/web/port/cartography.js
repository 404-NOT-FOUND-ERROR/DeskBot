import {course,sailed} from './fairway.js'
import {banks} from './survey.js'
import {pi, tau, dice} from './form.js'
import {districts as townAreas} from './districts.js'
import {wilds,lakeEdge,lookouts} from './ranges.js'
const districts={...townAreas,...wilds}
import {shoreline, lake, brook, zone, altitude, spans} from './terrain.js'
import {basins, buildingsAll, lanes, patio, blocks, inland, terrace} from './map.js'
const W = 840,
  H = 740,
  side = 3.764
const U = x => 420 + x * side,
  V = z => 370 + z * side
const anchors = {
  marsh:[49.725,47.966],glacier:[-47.5,-56.61],dune:[49.7,-56.41],plain:[-46.8,53.21],
  west: [-48.17, -7.814],
  north: [-1.14, -51.82],
  east: [48.8,-6.42],
  south: [0.75, 44.11],
  center: [.31, .22]
}
export function islandChart(walk = false,lands) {
  return `<div class="islandWrap" aria-label="洄水群岛实景导览"><canvas width="840" height="740" id="areaChart" aria-label="五片街区、四片原野、十四条跨海通道，亮点是街上正走动的人"></canvas>${Object.keys(
    districts
  )
    .map(k => {
      const [x, z] = anchors[k]
      return `<button style="--clr:${districts[k].color};left:${U(x) / 8.4}%;top:${V(z) / 7.4}%" data-a="port:${k === 'center' ? (walk ? 'area:center' : 'reset') : (walk ? 'area:' : 'district:') + k}">${districts[k].name}</button>`
    })
    .join('')}${Object.values(lands||{}).map(r=>pin(banks[r.k],r,walk?'walk':'chart')).join('')}<span class="chartKey"><i></i>街坊 <i></i>${walk ? '你在这里' : '正在关注'}</span></div>`
}
let painted = null
export function ink(plan=basins) {
  const out = document.createElement('canvas')
  out.width = W
  out.height = H
  const g = out.getContext('2d'),
    q = dice(134)
  function circle(x, z, r, c) {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, z, r, 0, tau)
    g.fill()
  }
  function line(p, width, c) {
    g.beginPath()
    g.strokeStyle = c
    g.lineWidth = width
    p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)))
    g.stroke()
  }
  g.lineCap = g.lineJoin = 'round'
  const paper = g.createLinearGradient(0, 0, W, H)
  paper.addColorStop(0, '#8fd9d4')
  paper.addColorStop(0.6, '#6cbdc4')
  paper.addColorStop(1, '#60abc0')
  g.fillStyle = paper
  g.fillRect(0, 0, W, H)
  g.save()
  for (let i = 0; i < 1633; i++) {
    const x = W * q(),
      z = H * q(),
      r = 3 + q() * 5
    g.globalAlpha = 0.19 + q() * 0.24
    g.strokeStyle = i % 2 ? '#def5e3' : '#418d9f'
    g.lineWidth = 0.8 + q()
    g.beginPath()
    g.moveTo(x - r, z)
    g.quadraticCurveTo(x - r * 0.46, z + 2, x, z)
    g.quadraticCurveTo(x + r * 0.59, z + 2, x + r, z)
    g.stroke()
  }
  g.restore()
  const hues = {
    marsh:[85,184,155],plain:[152,199,74],dune:[237,161,61],glacier:[161,199,217],center: [169, 197, 107],
    west: [201, 192, 93],
    north: [100, 174, 137],
    south: [151, 193, 115],
    east: [154, 189, 118]
  }
  const shapes = g.getImageData(0, 0, W, H),
    b = shapes.data
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = (i - 420) / side,
        z = (j - 370) / side,
        k = zone(x, z)
      let d = k === 'center' ? inland(x, z) : shoreline(k, x, z)
      const over=plan?.ground(x,z)
      if(over && over.y>0)d=Math.max(d,over.edge)
      if (d < -4.74) continue
      const n = (i + j * W) * 4
      const lakeShore = k === 'north' ? lake(x, z) : k === 'south' ? brook(x, z) : wilds[k]?lakeEdge(k,x,z):6
      const water = d < 0 || lakeShore < 0
      const v = q() * 7 - 4
      if (water) {
        const h = lakeShore < 0 ? 0.36 : Math.min(1, Math.abs(d) / 4.68)
        const lace = lakeShore >= 0 && (Math.abs(d + 0.979) < 0.154 || Math.abs(d + 2.642) < 0.107)
        for (let a = 0; a < 3; a++)
          b[n + a] = lace ? 222 + (a === 1 ? 17 : 9) : v + b[n + a] * h + [138, 229, 199][a] * (1 - h)
      } else {
        const h = over?.y>0?over.y:k === 'center' ? terrace(x, z) : altitude(k, x, z, d)
        const border = Math.min(d, lakeShore)
        const main =
          border < 0.174
            ? [138, 110, 74]
            : border < 0.96
              ? [255, 231, 154]
              : over?.y>0?({high:[158,200,211],quilt:[180,202,97],ochre:[239,181,95],tea:[94,183,144],coral:[115,182,127],fir:[94,161,129]})[over.district.key]||[173,196,99]
              : wilds[k]?hues[k]: h > 10.5
                ? [190, 222, 198]
                : h > 8
                  ? [123, 185, 163]
                  : h > 6
                    ? [124, 181, 151]
                    : hues[k]
        for (let a = 0; a < 3; a++) b[n + a] = v + main[a] + Math.min(19, Math.floor(h) * 3.36)
      }
    }
  g.putImageData(shapes, 0, 0)
  // Paths and precise door fronts share the coordinates used for navigation.
  for (const [w, c] of [
    [14, '#c79e6e'],
    [11, '#ffe0a2']
  ]) {
    for (const l of lanes) {
      if (l.a.startsWith('start')) continue
      line(
        l.pts.map(v => [U(v.x), V(v.z)]),
        w*l.w*.64,
        l.kind==='track'?'#96654b':c
      )
    }
  }
  for(const r of plan?.regions||[]){
    for(const l of r.lanes) {
      const p=l.road.map(([x,z])=>[U(x),V(z)])
      line(p,l.width*7.03+1.69,'#bf9f63')
      line(p,l.width*7.03,'#ffe5ab')
    }
    circle(U(r.x),V(r.z),r.plaza*side,'#ffe0a5')
    for(const site of r.sites||[]){
      const {x,z,pad,kind}=site
      if(kind==='tree'){
        circle(U(x),V(z)+1.55,pad*side*1.13,'#377c62')
        circle(U(x),V(z)-1.01,pad*side*1.04,r.key==='high'?'#e8f5ff':'#74b878')
      }
      if (['shop','cabin'].includes(kind)) {
        g.save()
        g.translate(U(x),V(z));g.rotate(-site.angle)
        g.fillStyle='#815a42';g.fillRect(-6,-3,12,10)
        g.fillStyle=site.variation%2?'#d85941':'#27768b';g.fillRect(-6,-6,12,10)
        g.fillStyle='#fff2c6';g.fillRect(-5,-5,10,2);g.restore()
      }
    }
  }
  for (const b of [...spans, {x: -2.43, z: 8.36, u: 5.3, v: 8.36}]) {
    const p = [
      [U(b.x), V(b.z)],
      [U(b.u), V(b.v)]
    ]
    line(p, 12, '#855d48')
    line(p, 9, '#ebbe7b')
    g.setLineDash([2, 5])
    line(p, 9, '#ce965d')
    g.setLineDash([])
    for (const [x, z] of p) circle(x, z, 5, '#fff3cc')
  }
  g.fillStyle = '#bd894b'
  g.fillRect(U(patio.x) - 23, V(patio.z) - 13, 47, 29)
  for (const b of blocks.filter(o=>!o.parcel)){
    const [x,z,r]=b
    if (r > 0.485 && r < 0.94) {
      circle(U(x), V(z) + 1.91, 5.8, '#42785e')
      circle(U(x), V(z) - 1, 5.2, q() > 0.5 ? '#67a554' : '#6ab172')
      circle(U(x) - 1, V(z) - 3.7, 2.7, '#99ce6d')
    }
  }
  for (const [id, [x, z, a, w, d]] of Object.entries(buildingsAll)) {
    const radius = w * side - 0.04,
      X = U(x),
      Y = V(z)
    g.save()
    g.translate(X, Y)
    g.rotate(-a)
    g.fillStyle = '#a2714b'
    g.beginPath()
    g.roundRect(-radius, -d * side, 2 * radius, 2 * d * side + 4, 4)
    g.fill()
    g.fillStyle = '#ffe7a0'
    g.fillRect(3 - radius, 0, radius * 2 - 6, d * side + 2)
    g.fillStyle = '#664843'
    g.fillRect(-2.1, 2, 4.2, d * side)
    const roof =
      {
        mill: '#36628a',
        home: '#218886',
        garden: '#6ec2ad',
        belfry: '#437f8e',
        stage: '#ed7257',
        loom: '#98549d',
        florist: '#f77d9a',
        net: '#1b9e96'
      }[id] || '#cb5340'
    g.fillStyle = roof
    g.beginPath()
    g.moveTo(-radius - 1.7, 4)
    g.lineTo(0, -d * side - 5)
    g.lineTo(radius + 1.7, 4)
    g.closePath()
    g.fill()
    if (id === 'tower' || id === 'belfry' || id === 'windmill' || id === 'beacon') {
      circle(0, -4, radius * 0.834, '#ffe6a0')
      circle(0, -4, radius * 0.697, id === 'tower' ? '#345880' : roof)
      circle(0, -5, 3, '#ffdf8a')
    }
    g.restore()
  }
  // An old brass compass, and a pair of sailboats.
  g.save()
  g.translate(58, 79);g.scale(.71,.71)
  circle(0, 0, 36, '#477a87')
  circle(0, 0, 34, '#fff0ca')
  circle(0, 0, 31, '#6baeb5')
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i === 0 ? '#e35742' : i % 2 ? '#347786' : '#fdf0c9'
    g.beginPath()
    g.moveTo(-7, 0)
    g.lineTo(0, i % 2 ? -18 : -41)
    g.lineTo(7, 0)
    g.fill()
    g.rotate(pi / 4)
  }
  circle(0, 0, 6, '#265862')
  g.fillStyle = '#296177'
  g.textAlign = 'center'
  g.font = 'bold 18px Georgia'
  g.fillText('N', 0, -48)
  g.restore()
  for (const [x, y] of [
    [583, 546],
    [697, 303],
    [185, 358]
  ]) {
    line(
      [
        [x - 13, y],
        [x - 7, y + 7],
        [x + 8, y + 7],
        [x + 14, y]
      ],
      3,
      '#8c5a3f'
    )
    line(
      [
        [x, y],
        [x, y - 23]
      ],
      2,
      '#80554b'
    )
    g.beginPath()
    g.moveTo(x - 12, y - 3)
    g.lineTo(x - 2, y - 25)
    g.lineTo(x - 2, y - 3)
    g.fillStyle = '#fff1d1'
    g.fill()
    g.beginPath()
    g.moveTo(x + 2, y - 2)
    g.lineTo(x + 2, y - 21)
    g.lineTo(x + 13, y - 2)
    g.fillStyle = '#e97856'
    g.fill()
  }
  for(const [k,,x,z] of Object.values(lookouts)){
    if(k==='gardens')continue
    circle(U(x),V(z),7.1,'#fefcf0')
    circle(U(x),V(z),5.4,'#254454')
    circle(U(x),V(z),3.5,k==='marsh'?'#ffe29c':k==='dune'?'#faa03d':k==='plain'?'#f5dc3b':'#6bc7f6')
  }
  for(const r of plan?.regions||[]){
    circle(U(r.x),V(r.z),9,'#ffffeb')
    circle(U(r.x),V(r.z),7.1,'#da764d')
    circle(U(r.x),V(r.z),3.281,'#ffde7a')
  }
  if(plan===basins)painted = out
  return out
}
export function fillAtlas(data, last,lands) {
  const node = document.getElementById('areaChart')
  if (!node || !node.closest('dialog[open]')) return
  const g = node.getContext('2d')
  paintBanks(node,lands)
  function marker(b, c, r, line = '#fff9df') {
    if (!b || b.hidden) return
    g.fillStyle = c
    g.strokeStyle = line
    g.lineWidth = 2
    g.beginPath()
    g.arc(U(b.x), V(b.z), r, 0, tau)
    g.fill()
    g.stroke()
  }
  for (const p of data.residents) marker(p.walk, '#314859', 4.284)
  for (const p of data.core) marker(p, '#106d73', 4.694)
  const sel =
    last.lens === 'walk'
      ? data.at
      : [...data.core, ...data.residents.map(p => p.walk)].find(
          p => p.id === (last.lens === 'follow' ? last.watch : 0)
        )
  if (sel && !sel.hidden) {
    marker(sel, '#ffc34b', 10, '#532e24')
    marker(sel, '#ec5438', 5)
  }
}


function pin(q,r,mode){
 const n=q.i+1
 const phase=!r?'asleep':r.damage?'disaster':r.phase===6?'complete':r.phase>1?'beam':'silt'
 const action=mode==='walk'&&r.phase>1?'wanderLot':'deed'
 return `<button class="bankPin ${phase}" title="${q.name}" aria-label="${q.name}" data-a="port:${action}:${q.k}" style="left:${U(q.x)/8.4}%;top:${V(q.z)/7.4}%">${n}</button>`
}
export function bankChart(lands){
 return `<div class="shoreInk"><canvas width="840" height="740" id="bankAtlas" aria-label="九个地区的岸线与 16 处浅滩"></canvas>${Object.values(banks).map(q=>pin(q,lands[q.k],'survey')).join('')}</div>`
}
export function paintBanks(node,lands,trace,tick){
 if(!node)return
 const g=node.getContext('2d')
 g.drawImage(painted||ink(),0,0)
 if(trace){
    const route=course(trace)
    const progress=sailed(trace,tick)
    const {x,z,yaw}=route.sample(progress)
    g.save()
    g.strokeStyle='#1d5868'
    g.lineWidth=6.4
    g.lineJoin='round'
    g.lineCap='round'
    g.beginPath()
    for(const [i,[a,b]] of route.points.entries())g[i?'lineTo':'moveTo'](U(a),V(b))
    g.stroke()
    g.setLineDash([9,12]);g.lineWidth=3.6;g.strokeStyle='#ffdf90';g.stroke()
    g.setLineDash([])
    if(progress>0&&progress<1){
       g.translate(U(x),V(z))
       g.rotate(-yaw)
       for(const [a,b,r] of [[-13,-8,5],[-13,6,7],[13,-8,5],[13,6,7],[0,16,9],[0,0,15],[0,0,10]]){
          g.beginPath()
          g.arc(a,b,r,0,tau);g.fillStyle=r>12?'#10846e':r===10?'#ffde85':'#99dfaa'
          g.fill();g.strokeStyle='#214a49';g.lineWidth=2.7;g.stroke()
       }
    }
    g.restore()
 }
 for(const r of Object.values(lands||{})){
   const q=banks[r.k]
   if(!q)continue
   if(r.phase>1){
     g.beginPath();g.moveTo(U(q.a),V(q.b));g.lineTo(U(q.x),V(q.z))
     g.strokeStyle='#754c44';g.lineWidth=11;g.stroke()
     g.strokeStyle='#ffd39c';g.lineWidth=7;g.stroke()
   }
   for(const [d,c] of [[27,'#ffedbe'],[24,r.damage?'#eb8b5d':r.phase>1?'#9fc87d':'#edd6a4']]){
     g.beginPath()
     g.arc(U(q.x),V(q.z),q.size*d,0,tau);g.fillStyle=c;g.fill()
   }
 }
}
