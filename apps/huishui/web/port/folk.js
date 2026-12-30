import {bear,greet,handsUp,softenJoints} from './manners.js'
import {weekend,orientCompass} from './wayfarer.js'
import {placeFeet} from './footfalls.js'
import {goods as miniatures,miniature} from './crafts.js'
import {
  T,
  pi,
  tau,
  clamp,
  shade,
  blend,
  grid,
  group,
  loose,
  box,
  cyl,
  ball,
  rod,
  ring,
  bar,
  cord,
  merge,
  ao,
  star,
  moon,
  wood,
  brass,
  gold,
  cream,
  red,
  green,
  flat,
  clear
} from './form.js'
import {atPortraitScale,canvasTexture} from './form.js'
import {partnerHeading,partners,neighbours,gesture} from './conversations.js'
import {garment} from './prints.js'
import {floor,canWalk,patioCell,veranda} from './map.js'
import {sites,paths,standing as spots} from './fieldwalk.js'
import {clearWay} from './paths.js'
import {lookouts} from './ranges.js'
import {walker, stride, send, halt, face, exitAt} from './traffic.js'
const snow = 0xfff3da,
  ink = 0x392338,
  rose = 0xff8b80,
  blue = 0x3c5090,
  mint = 0x7abb64,
  lilac = 0x9e70c2,
  honey = 0xffb535
const coats = [
  [snow, blue, gold],
  [0xea7430, 0xffedc5, red],
  [0xb3947e, 0x72494b, 0xd14544],
  [0xffe8ba, 0x559e54, 0xabbc43],
  [0x5b4783, 0x443574, 0xffbe4d],
  [0xfff5dc, 0x5167a4, red],
  [0x9bcd5b, 0xd36328, 0xf9af32],
  [0xb96d3b, blue, 0xffc94d],
  [snow, lilac, 0x9874b3],
  [0xffb3b2, 0xeb718e, 0xffdb77],
  [0xffc964, snow, 0xef9b4a],
  [0x553347, 0x914231, 0xfb9534],
  [snow, 0xef7356, 0xffdb62]
]
const outfits = {
  frog: [snow, cream, mint],
  cosmo: [snow, blue, cream],
  leaf: [snow, green, 0xffd16f],
  lamb: [snow, red, honey]
}
function flower(p, x, y, z, r, c) {
  for (let i = 0; i < 5; i++)
    ball(
      p,
      c,
      x + r * 0.66 * Math.sin((i * tau) / 5),
      y + r * 0.66 * Math.cos((i * tau) / 5),
      z,
      r * 0.44,
      r * 0.44,
      r * 0.35,
      7
    )
  ball(p, honey, x, y, z + r * 0.24, r * 0.41, r * 0.41, r * 0.29, 7)
}
function glasses(p, x, y, z, r) {
  for (const i of [-1, 1]) {
    const m = group(p, x + i * r * 0.995, y, z, i * 0.28)
    ring(m, honey, 0, 0, 0, r, 0.027)
    ball(m, 0x60445a, 0, 0, 0, r * 0.91, r * 0.91, 0.035, 10)
    ball(m, snow, -0.024, 0.032, 0.036, 0.031, 0.016, 0.012, 6).rotation.z = 0.62
  }
}
function straw(p, c, y, tilt, band) {
  const h = group(p, 0, y, 0)
  h.rotation.z = tilt
  cyl(h, c, 0, 0, 0, 0.655, 0.069, 0.631, 22)
  ring(h, shade(c, 0.78), 0, 0.021, 0, 0.64, 0.031, true, 24)
  ball(h, c, 0, 0.045, 0, 0.468, 0.268, 0.44, 14)
  cyl(h, band, 0, 0.091, 0, 0.458, 0.089, 0.471, 17)
  return h
}
function puff(p, c, r = 0.47, y = 0, n = 10, m = 8) {
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n
    ball(
      p,
      shade(c, 1 - (i % 3) * 0.021),
      Math.sin(a) * r,
      y + Math.cos(a) * r * 0.89,
      0.048,
      0.163,
      0.153,
      0.262,
      m
    )
  }
}
// The inset follows the hood continuously. It avoids the serrated intersection of
// two spheres and gives cheeks and facial details a well-defined attachment point.
function skin(x, y) {
  const rr = (x / 0.413) ** 2 + ((y + 0.051) / 0.31) ** 2
  const shell = -0.013 + 0.48 * Math.sqrt(Math.max(0, 1 - (x / 0.579) ** 2 - ((y - 0.033) / 0.517) ** 2))
  return shell + 0.012 + 0.037 * (1 - rr)
}
function hood(p, fabric, face) {
  ball(p, fabric, 0, 0.033, -0.013, 0.579, 0.517, 0.48, 64)
  const point = (s, r) => {
    const x = 0.413 * Math.cos(s * tau) * r,
      y = -0.051 + 0.31 * Math.sin(s * tau) * r
    return [x, y, skin(x, y)]
  }
  grid(p, face, 92, 22, (s, r) => point(s, r))
  cord(
    p,
    shade(fabric, 0.83),
    Array.from({length: 61}, (_, i) => point(i / 60, 1.008)),
    0.012,
    96
  )
}
export function charm(p, style, x, y, z, r) {
  // +x is the wearer's left in a front view. The indentation cuts all the
  // way through the crescent, independently of its albedo and camera angle.
  const side = style.side === 'right' ? -1 : 1
  const sh = new T.Shape()
  sh.moveTo(0.16, 0.97)
  sh.bezierCurveTo(0.58, 0.93, 0.939, 0.546, 0.976, 0.226)
  if (style.notch) {
    sh.bezierCurveTo(0.728, 0.258, 0.64, 0.05, 0.801, -0.058)
    sh.bezierCurveTo(0.613, -0.052, 0.597, -0.33, 0.878, -0.372)
  } else sh.quadraticCurveTo(1.038, -0.068, 0.878, -0.372)
  sh.bezierCurveTo(0.578, -1.229, -0.786, -1.16, -0.975, -0.111)
  sh.bezierCurveTo(-0.34, -0.55, 0.27, 0.263, 0.16, 0.97)
  const m = flat(p, gold, sh, 0.179, 0.035)
  m.position.set(x, y, z)
  m.rotation.y = side < 0 ? pi : 0
  m.rotation.z = side * 0.12
  m.scale.setScalar(r)
  star(p, cream, x - side * r * 0.38, y + r * 0.46, z + 0.03, r * 0.266, 4)
}
export function puffHat(p, style) {
  const side = style.side === 'right' ? -1 : 1
  const g = group(p, 0, 0.064, -0.018)
  // Layered choux with a pair of rounded bites in its brim.
  const rim = Array.from({length: 132}, (_, i) => {
    const a = (i * tau) / 132,
      b = Math.atan2(Math.sin(a - 0.466), Math.cos(a - 0.466))
    const n = style.notch
      ? Math.max(0, ...[-0.117, 0.117].map(v => Math.sqrt(Math.max(0, 0.0188 - (b - v) ** 2))))
      : 0
    const radius = 0.316 + 0.009 * Math.cos(12 * a) - n * 0.6
    return [side * radius * Math.cos(a), -radius * Math.sin(a)]
  })
  const m = flat(g, 0xce7230, rim, 0.054, 0.012)
  m.rotation.x = -pi * 0.5
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    ball(g, 0xffefd1, 0.166 * Math.cos(a), 0.091, 0.166 * Math.sin(a), 0.092, 0.062, 0.092, 14)
  }
  ball(g, 0xe19343, 0, 0.147, 0, 0.227, 0.102, 0.235, 28)
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8
    ball(g, 0xeaa354, Math.cos(a) * 0.114, 0.177, Math.sin(a) * 0.114, 0.091, 0.066, 0.09, 16)
  }
  ball(g, red, 0, 0.248, 0, 0.079, 0.073, 0.078, 18)
  ball(g, 0x629b58, 0.071, 0.305, 0.006, 0.063, 0.026, 0.038, 14).rotation.z = 0.416
}
// The seams are drawn into one cloth surface. There is no pendant,
// fastening disc or floating decal. A chosen town print has priority.
function onCloth(p,style,out,hem,middle,suit){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return
  const map=canvasTexture(512,512,g=>garment(g,style,suit))
  const mat=new T.MeshLambertMaterial({map,alphaTest:.346})
  // The coat has a lower hem in the fitting room. Use the same radii
  // as the actual torso for both walking and fitting poses.
  const surf=grid(p,mat,24,24,(u,v)=>{
     const x=(u-.5)*.387,y=.439+(v-.5)*.37
     return [x,y,.329*Math.sqrt(1-(x/.397)**2-((y-middle)/hem)**2)+.0046]
  },true)
  surf.castShadow=surf.receiveShadow=false
  out.push(mat,map)
}
import {wardrobe} from './dresses.js'
export {wardrobe}
export function portraitDoll(i,look,style){
  return doll(i,look,style,true,true)
}
export function doll(i, look = 'moon', style = {}, footmark = true,portrait=false) {
  if (i !== 0) {
    look = 'moon'
    style = style?.ensemble ? style : {}
  }
  const root = group(null),
    rig = group(root),
    torso = footmark ? group(rig) : rig,
    coat = group(torso),
    head = group(torso, 0, 0.99, 0)
  const [fur, suit, trim] = style.ensemble || (!i && outfits[look]) || coats[i]
  const ears = i === 8 || (!i && look === 'leaf')
  const outfit = !i && look !== 'moon'

  const hero = i === 0
  const face = hero ? 0xfff1e2 : i === 4 ? 0xffe5b0 : i === 2 ? 0xf1dbcc : fur
  const matSuit =
    {奶油白: 0xffead9, 杏仁黄: 0xffda84, 焦糖色: 0xc77b47, 湖水绿: 0x5cc8ac, 雾蓝: 0x79a9d4, 树莓红: 0xc74168}[
      style?.color
    ] || suit
  // Torso, feet, arms and a separate head joint
  const printed=!!(style.seam||style.ink||style.dream)
  const hem=footmark?.338:.415,middle=footmark?.459:.433
  let needle=null
  ball(coat,matSuit,0,middle,0,.397,hem,.329,hero||i===12?38:18)
  ball(coat, trim, 0, hero ? 0.682 : 0.635, 0, 0.39, hero ? 0.082 : 0.123, 0.34, hero ? 26 : 10)
  if (hero && look === 'moon' && !style.ink) {
    for (let j=0;j<4;j++){
      const x=(j-1.5)*.152,y=.363-.087*Math.cos(j*2.05)
      const z=.329*Math.sqrt(1-(x/.397)**2-((y-middle)/hem)**2)
      const st=star(coat,gold,x,y,z-.003,.043,4)
      st.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),
        new T.Vector3(x/.397**2,(y-middle)/hem**2,z/.329**2).normalize())
    }
  }
  if (i === 7 || i === 5 || i === 12 || (look === 'cosmo' && !printed))
    for (const y of [0.284, 0.442]) {
      grid(coat, snow, 40, 4, (f, g) => {
        const h = y + 0.072 * (g - 0.5),
          r = Math.sqrt(1 - ((h - middle) / hem) ** 2)
        return [0.402 * r * Math.cos(tau * f), h, 0.334 * r * Math.sin(tau * f)]
      })
    }
  if (i === 2 || i === 6 || i === 11 || i === 10 || i === 1 || (hero && look === 'frog')) {
    const y = printed ? 0.223 : 0.308
    if (hero) {
      const belt = cyl(coat, trim, 0, y, 0, printed ? 0.368 : 0.397, 0.055, printed ? 0.327 : 0.37, 42)
      belt.scale.z *= 0.86
    } else box(coat, i === 1 ? 0xf9bd68 : trim, 0, y, 0.302, 0.653, 0.067, 0.074)
    box(coat, brass, 0, y, printed ? 0.305 : 0.348, 0.09, 0.062, 0.03)
    for (let s of [-1, 1]) {
      bar(
        coat,
        i === 1 || i === 10 ? 0xb06a38 : trim,
        [s * 0.188, 0.382, 0.273],
        [s * 0.253, 0.648, 0.182],
        0.073
      )
      ball(coat, gold, s * 0.2, 0.483, 0.303, 0.033)
    }
  }
  const feet = [],
    arms = [],
    eyes = [],
    legsShade = i === 5 || i === 4 ? honey : fur
  for (const s of [-1, 1]) {
    const foot = group(footmark?root:rig, s * 0.184, 0.196, 0.03)
    if (footmark) {
      // A fine leather welt below the padded boot keeps the toe legible
      // against pale paving. Both halves rotate about the ankle.
      const sides=hero||i===12?16:10
      const boots=i===12
      const leather=boots?0xba5434:legsShade
      ball(foot,leather,0,-.061,.007,.143,.118,.171,sides)
      ball(foot,boots?0x67372d:blend(legsShade,0x874331,.614),0,-.159,.023,.141,.034,.173,sides)
      ball(foot,boots?0xffdc9e:blend(legsShade,cream,.287),0,-.134,.024,.142,.031,.176,sides)
      const sock=cyl(foot,boots?0xfff1c5:legsShade,0,.059,-.014,.086,.198,.105,boots?16:8)
      if(boots){
        ring(foot,0x8d4029,0,-.017,-.012,.103,.017,true,18)
        for(const z of [.099,.137])rod(foot,0xffd47d,[-.055,-.002,z-.012],[.055,-.002,z-.012],.009)
      }
    } else ball(foot, legsShade, 0, -0.061, 0.012, 0.147, 0.13, 0.186, hero ? 24 : 10)
    feet.push(foot)
    const arm = group(torso, s * 0.317, 0.563, 0.012)
    ball(arm, matSuit, s * 0.06, -0.079, 0.043, 0.121, 0.151, 0.133, hero ? 24 : 10)
    ball(arm, fur, s * 0.061, -0.151, 0.151, 0.108, 0.118, 0.111, hero ? 24 : 10)
    arm.rotation.x = -0.38
    arms.push(arm)
  }
  // Cheeks and highlights sit on the shell of a plush oval.
  if (!outfit) ball(head, fur, 0, 0.016, 0, 0.526, 0.462, 0.444, hero || i===12 ? 46 : 26)
  if (i === 4 || i === 2)
    for (let s of [-1, 1]) ball(head, face, s * 0.163, 0.008, 0.278, 0.257, 0.291, 0.167, 14)
  if (hero) {
    if (look === 'moon') puff(head, 0xfff2e1, 0.422, 0.017, 10, 20)
    else hood(head, look === 'lamb' ? cream : trim, face)
  }
  if (i === 1) {
    for (let s of [-1, 1]) {
      const cheek = ball(head, snow, s * 0.235, -0.136, 0.235, 0.289, 0.163, 0.193, 10)
      cheek.rotation.z = s * 0.188
      ball(head, snow, s * 0.213, 0.165, 0.376, 0.066, 0.029, 0.039).rotation.z = s * 0.42
    }
    ball(coat, fur, 0.333, 0.492, -0.308, 0.171, 0.34, 0.206).rotation.z = -0.48
    ball(coat, snow, 0.465, 0.736, -0.324, 0.162, 0.193, 0.173)
  }
  if (i === 2)
    for (let s of [-1, 1])
      ball(head, 0x63434a, s * 0.195, 0.024, 0.392, 0.173, 0.126, 0.069).rotation.z = -s * 0.122
  if (i === 9) {
    puff(head, 0xffc5b7, 0.394, 0)
    ball(head, cream, 0, -0.018, 0.258, 0.382, 0.315, 0.226, 13)
  }
  for (const s of [-1, 1]) {
    const z = hero && outfit ? skin(0.165, 0.007) : i === 4 || i === 9 || i === 2 ? 0.451 : 0.426
    const eye = group(root, s * 0.165, 0.007, z)
    head.add(eye)
    const r = i === 4 || i === 11 ? 0.081 : i === 1 ? 0.058 : 0.052
    if (i === 11) ball(eye, 0xffbe45, 0, 0.001, -0.009, 0.109, 0.11, 0.049)
    ball(eye, ink, 0, 0, 0, r * 0.85, r * 1.19, 0.043, hero ? 20 : 10)
    ball(eye, 0xfff9f7, -0.012, 0.02, 0.041, 0.014, 0.017, 0.01, 9)
    eyes.push(eye)
    if (i === 1) ball(head, ink, s * 0.164, 0.072, z + 0.022, 0.081, 0.019, 0.009, 7).rotation.z = 0.332 * s
    if (i !== 4 && i !== 11 && i !== 2)
      ball(
        head,
        rose,
        s * 0.284,
        -0.087,
        outfit ? skin(0.284, -0.087) : z - 0.061,
        0.072,
        0.04,
        0.028,
        hero ? 24 : 10
      ).rotation.y = hero ? s * 0.608 : 0
    if ([1, 4, 11].includes(i)) {
      const a = group(head, s * 0.356, 0.337, -0.015)
      a.rotation.z = -s * 0.396
      cyl(a, i === 1 ? 0xb64929 : fur, 0, 0.084, 0, 0.013, 0.542, 0.217, 8)
      cyl(a, i === 4 ? fur : 0xffb99f, 0, 0.055, 0.08, 0.025, 0.341, 0.118, 6)
    }
    if ([2, 7, 10, 12].includes(i)) {
      ball(head, fur, s * 0.394, 0.32, 0, 0.182, 0.202, 0.134,i===12?22:12)
      ball(head, i === 2 ? ink : 0xfc9388, s * 0.394, 0.32, 0.063, 0.115, 0.143, 0.099,i===12?20:12)
    }
    if (ears) {
      const ear = group(head, s * (hero ? 0.44 : 0.243), hero ? 0.165 : 0.369, -0.072)
      ear.rotation.z = -s * (i === 8 ? 0.33 : 1.329)
      ball(ear, snow, 0, hero ? 0.139 : 0.216, 0, 0.135, hero ? 0.246 : 0.334, 0.126, hero ? 22 : 10)
      ball(ear, 0xf7b69d, 0, hero ? 0.147 : 0.209, 0.051, 0.087, hero ? 0.178 : 0.254, 0.089, hero ? 20 : 10)
    }
  }
  const mz = hero && outfit ? skin(0, -0.109) : i === 9 ? 0.477 : 0.448
  if (i === 4 || i === 5) ball(head, brass, 0, -0.073, mz, 0.086, 0.052, 0.091)
  else {
    if ([1, 2, 7, 10, 11, 12].includes(i)) ball(head, ink, 0, -0.061, mz, 0.045, 0.033, 0.022, 8)
    cord(
      head,
      ink,
      [
        [-0.046, -0.103, mz],
        [0, i === 1 ? -0.074 : -0.129, mz + 0.009],
        [0.046, -0.103, mz]
      ],
      0.012,
      7
    )
  }
  if (i === 1 || (hero && look === 'frog')) {
    const cap = group(head, 0, 0.44, 0)
    if (i === 1) {
      cyl(cap, snow, 0, 0.055, 0, 0.284, 0.212, 0.267)
      for (let j = -1; j < 2; j++) ball(cap, snow, 0.18 * j, 0.185 - 0.033 * Math.abs(j), 0, 0.189, 0.167, 0.233)
    } else {
      for (const s of [-1, 1]) {
        ball(head, mint, s * 0.352, 0.338, 0.169, 0.167, 0.17, 0.149, 28)
        ball(head, gold, s * 0.352, 0.347, 0.274, 0.121, 0.122, 0.069, 24)
        ball(head, ink, s * 0.352, 0.347, 0.331, 0.072, 0.081, 0.046, 22)
        ball(head, snow, s * 0.352 - 0.023, 0.37, 0.375, 0.017)
      }
      puffHat(cap, style)
    }
  } else if (i === 3 || i === 7 || i === 9 || look === 'leaf') {
    const t = straw(head, trim, 0.352, i === 7 ? 0.14 : -0.095, i === 3 ? ivyColor() : red)
    if (hero) charm(t, style, 0.246, 0.147, 0.361, 0.128)
    else flower(t, 0.275, 0.14, 0.347, 0.107, i === 7 ? 0x77bdfa : cream)
    if (i === 3 || look === 'leaf') {
      for (let j of [-1, 1]) ball(t, 0x70b433, j * 0.109, 0.364, 0, 0.188, 0.067, 0.084).rotation.z = j * 0.67
    }
  } else if (i === 4 || i === 11) {
    glasses(head, 0, 0.34, 0.289, 0.146)
    if (i === 4) for (let s of [-1, 1]) star(coat, gold, s * 0.234, 0.407, 0.285, 0.061, 4)
  } else if (i === 5 || i === 12 || i === 2) {
    ball(head, trim, 0, 0.339, 0.01, 0.471, 0.232, 0.393, i === 12 ? 32 : 14)
    if(i===12)needle=weekend(head,coat)
    else if (i === 2) {
      for (let j = -2; j < 3; j++) star(head, cream, j * 0.123, 0.382, 0.376 - Math.abs(j) * 0.033, 0.042, 4)
    } else {
      ball(head, trim, 0, 0.312, 0.332, 0.391, 0.062, 0.269)
      box(head, gold, 0, 0.441, 0.359, 0.187, 0.126, 0.039)
    }
  } else if (i === 6) {
    for (const s of [-1, 1]) {
      ball(head, fur, s * 0.31, 0.287, 0.009, 0.209, 0.235, 0.22)
      ball(head, 0xffd868, s * 0.31, 0.305, 0.192, 0.123, 0.132, 0.076)
      ball(head, ink, s * 0.31, 0.302, 0.242, 0.062, 0.092, 0.047)
    }
  } else if (i === 8) flower(head, -0.328, 0.327, 0.176, 0.141, lilac)
  else if (i === 10) {
    const a = group(head, 0, 0.42, 0)
    ball(a, cream, 0, 0, 0, 0.312, 0.17, 0.275)
    for (let j = -1; j <= 1; j++)
      ball(a, gold, j * 0.063, 0.046, 0.26, 0.026, 0.075, 0.016).rotation.z = -j * 0.351
  } else if (look === 'cosmo') {
    ring(head, gold, 0, 0, 0.31, 0.466, 0.044)
    ring(head, blue, 0, 0, 0.278, 0.527, 0.052)
    for (let s of [-1, 1]) ball(head, blue, s * 0.539, 0, 0, 0.163, 0.197, 0.179)
    charm(head, style, 0, 0.485, 0.335, 0.108)
  } else if (look === 'lamb') {
    puff(head, snow, 0.428, 0.017, 10, 20)
    for (let s of [-1, 1]) ring(head, gold, s * 0.419, 0.235, 0.16, 0.158, 0.069)
    ball(head, red, 0, 0.486, 0, 0.294, 0.128, 0.287, 36)
    charm(head, style, 0.0, 0.484, 0.3, 0.095)
  } else if (hero) star(head, gold, 0.352, 0.359, 0.277, 0.097, 4)
  if (i === 0 && !style.ink && look === 'moon') charm(coat, style, 0, 0.453, 0.352, 0.172)
  else if (!printed && (hero || i === 4)) moon(coat, gold, 0, 0.459, 0.344, 0.151)
  if (i === 5 || i === 12) {
    const mail = group(coat, i===12?.103:.156, i===12?.44:.409, i===12?.316:.341, 0.17)
    mail.rotation.z = 0.162
    if(i===12)mail.scale.setScalar(.832)
    box(mail, cream, 0, 0, 0, 0.348, 0.217, 0.056)
    for (let s of [-1, 1]) bar(mail, brass, [s * 0.16, 0.079, 0.038], [0, -0.013, 0.038], 0.017)
    ball(mail, red, 0, -0.021, 0.045, 0.038)
  }
  // Independent pivots allow blinks, a bow, footsteps, waving and props.
  for (const obj of [...feet, ...arms, ...eyes]) loose(obj)
  if(portrait)atPortraitScale(root)
  for (const item of [...feet, ...arms, ...eyes, head, coat]) merge(item)
  const dressing = []
  if (hero && printed) onCloth(coat,style,dressing,hem,middle,matSuit)
  const prop = group(arms[1], 0, -0.132, 0.205),
    shadow = footmark ? ao(root, 0, 0.031, 0, 0.557, 0.409, 0.54) : null
  root.userData.actor = i
  for (const o of [head, ...eyes])
    o.traverse(m => {
      if (m.isMesh) m.receiveShadow = false
    })
  const api = {
    dressing,needle,
    shape:i,torso:footmark?torso:null,
    root,
    rig,
    head,
    arms,
    feet,
    eyes,
    prop,
    shadow,
    i,
    look,
    tool: null,
    walk: 0,
    phase: i * 2.57
  }
  return api
}
function ivyColor() {
  return 0x4e8f43
}

function hold(o, s) {
  const gkey = s.project?.key
  const e=o.encounter?.e
  const item=e?.by===o.i&&['share','deliver','trade'].includes(e.type)?e.item:
      !e&&s.action==='ready'?gkey:null
  if(miniatures.includes(item)){
    if(o.tool==='item-'+item)return
    clear(o.prop)
    const hand=group(o.prop,.018,-.009,.069,.08)
    hand.scale.setScalar(.835)
    miniature(hand,item)
    o.tool='item-'+item
    return
  }
  const key = gkey
    ? 'cake puff tart loaf pie'.split(' ').includes(gkey)
      ? 'oven'
      : 'mintpot jelly drink basket flower'.split(' ').includes(gkey)
        ? 'garden'
        : 'card scope dial chart light'.split(' ').includes(gkey)
          ? 'tower'
          : gkey === 'soup' || gkey === 'sail'
            ? 'dock'
            : 'mill'
    : null
  const p=s.action==='pioneer'?'timber':['build','raise','restoreHouse'].includes(s.action)?'mill':
    ['host','stopBy'].includes(s.action)?'oven':['sleep', 'stroll', 'wait', 'rest', 'talk', 'wake'].includes(s.action)
    ? ''
    : s.action === 'eat'
      ? 'oven'
      : ['offer', 'start', 'home', 'inspire'].includes(s.action)
        ? 'book'
        : ['work', 'ready', 'practice', 'sell', 'share', 'buy', 'trade', 'gather', 'project'].includes(
              s.action
            ) && key
          ? key
          : s.place
  if (p === o.tool) return
  o.tool = p
  o.prop.rotation.set(0,0,0)
  const g = o.prop
  clear(g)
  if (!p) return
  if(p==='timber'){
    for(let i=0;i<3;i++)box(g,i%2?0xcc9051:0xeeb369,0,i*.073-.068,.086,.753,.071,.216)
    for(const i of [-1,1])box(g,wood,i*.207,.007,.09,.046,.25,.244)
  } else if (p === 'oven') {
    ball(g, 0xc57033, 0, 0, 0.024, 0.23, 0.119, 0.13)
    for (let i = -1; i < 2; i++)
      ball(g, honey, i * 0.081, 0.028, 0.097, 0.049, 0.097, 0.057, 8).rotation.z = -0.22
  } else if (p === 'tower') {
    star(g, gold, 0, 0.123, 0.043, 0.142)
    rod(g, brass, [0, -0.139, 0], [0, 0.131, 0], 0.028)
  } else if (p === 'post') {
    box(g, cream, 0, 0.072, 0, 0.371, 0.227, 0.065)
    ball(g, red, 0, 0.076, 0.042, 0.054)
  } else if (p === 'mill') {
    rod(g, wood, [0, -0.102, 0], [0, 0.254, 0], 0.029)
    box(g, brass, 0, 0.24, 0, 0.293, 0.139, 0.116)
  } else if (p === 'garden') {
    cyl(g, brickColor(), 0, 0, 0, 0.117, 0.155, 0.083)
    rod(g, green, [0, 0.01, 0], [0, 0.231, 0], 0.021)
    flower(g, 0, 0.224, 0, 0.108, 0xff9487)
  } else if (p === 'dock') {
    ball(g, 0x64aec2, 0, 0, 0, 0.191, 0.105, 0.097)
    cyl(g, 0x4186b9, 0.186, 0.017, 0, 0.037, 0.136, 0.107, 6).rotation.z = 1.34
    ball(g, ink, -0.092, 0.032, 0.085, 0.012)
  } else if (p === 'square') {
    ball(g, 0xe35237, 0, 0.056, 0, 0.117, 0.116, 0.109)
    ball(g, green, 0.054, 0.176, 0, 0.084, 0.05, 0.043).rotation.z = 0.479
  } else if (s.action !== 'stroll') {
    box(g, 0x874844, 0, 0.062, 0.058, 0.272, 0.108, 0.175)
    box(g, cream, 0, 0.126, 0.058, 0.247, 0.055, 0.153)
  }
  merge(g)
}
function brickColor() {
  return 0xbe6a3c
}
export function pose(o, t, moving, activity, look = 0) {
  const v = t + o.phase
  const sleeping = activity === 'sleep',
    working = ['work', 'make', 'ready', 'start', 'project', 'buy', 'eat', 'deliver', 'trade', 'help','build','raise','restoreHouse','host'].includes(
      activity
    )
  if(o.needle)orientCompass(o,o.root.rotation.y,clamp(t-(o.compassTime??-1),0,1))
  o.compassTime=t
  const feet = placeFeet(o,t,moving)
  const stride = Math.sin(o.body?.step ?? t * 13 + o.phase),
    step = feet?.step ?? (moving ? stride * (o.body?.gait ?? 1) : 0)
  const blink = clamp((Math.cos(v * 1.68) - 0.985) * 75)
  o.rig.position.y = feet ? feet.bob + (1-feet.amount)*.011*Math.sin(v*2.86) : moving ? 0.054 * Math.abs(step) : 0.011 * Math.sin(v * 2.86)
  o.rig.rotation.z = moving ? 0.042 * step : 0.021 * Math.sin(v * 2)
  o.rig.rotation.x = sleeping ? -0.156 : 0
  o.head.rotation.x = sleeping
    ? 0.32
    : working && !moving
      ? 0.121 + 0.135 * Math.cos(v * 3.73)
      : -0.083 + 0.047 * Math.sin(v * 2.3)
  o.head.rotation.y = look + 0.091 * Math.sin(v * 1.31)
  o.head.rotation.z = sleeping ? 0.166 : 0.054 * Math.sin(v * 1.73)
  for (const [j, s] of [
    [0, -1],
    [1, 1]
  ]) {
    o.eyes[j].scale.y = sleeping ? 0.094 : 1 - 0.9 * blink
    if (!feet) o.feet[j].rotation.x = o.sit ? -0.788 : step * s * 0.87
    if (!feet) o.feet[j].position.set(
      s * (o.sit ? 0.208 : 0.184),
      o.sit ? 0.219 : 0.196 + Math.max(0, step * s) * 0.094,
      o.sit ? 0.277 : 0.03
    )
    o.arms[j].rotation.x = moving
      ? -0.12 - step * s * 0.529
      : sleeping
        ? 0.19
        : working
          ? -0.406 + Math.sin(v * 3.773 + j * 0.4) * 0.23
          : -0.3 + 0.096 * Math.sin(v * 2.15 + j)
    const side=s*(.052+Math.sin(v*2.6)*.074)
    o.arms[j].rotation.z=j===0?handsUp(o,t,side):side
  }
}

// Shared by core decisions and errands. No character is moved by the camera.
const pleasure = new Set([
  'laneFair',
  'rest',
  'talk',
  'stroll',
  'inspire',
  'offer',
  'meet',
  'share',
  'teach',
  'home',
  'ask',
  'fair',
  'wait',
  'help',
  'wake',
  'sleep',
  'repair',
  'gather'
])
const conversation = new Set(['thanks','excursion','depart',
  'laneFair',
  'talk',
  'ask',
  'share',
  'offer',
  'teach',
  'meet',
  'fair',
  'help',
  'repair',
  'trade',
  'deliver'
])
export function citizens(parent) {
  const actors = new Map(),
    section = group(parent),
    pockets = {}

  let core = [],
    squad = [],
    world,
    rate = 1,
    t = 0,
    follow = null, rails=null

  const show = o => {
    const b = o.body
    o.root.position.set(b.x, floor(b.x, b.z) + 0.034, b.z)
    o.root.rotation.y = b.a
  }
  function sync(w, now, immediate) {
    world = w
    t = now
    const old = actors.get(0)
    const wear = w.identity.wear,
      style = wardrobe(w, wear)
    if (old && (old.look !== wear || old.key !== JSON.stringify(style))) {
      old.dressing.forEach(q => q.dispose())
      clear(old.root)
      section.remove(old.root)
      actors.delete(0)
    }
    core = []
    const meetings=partners(w)
    for (const key of Object.keys(sites)) {
      const crowd = w.people.filter(a => a.place === key)
      if(!crowd.length)continue
      const pos = (pockets[key] ??= spots(key, 15))
      const places=neighbours(crowd,meetings,pos,immediate?[]:squad,sites[key][2],clearWay)
      const reserved=new Set(crowd.filter(p=>meetings.has(p.id)).map(p=>pos[places.get(p.id)]))
      for (const p of crowd) {
        const index=places.get(p.id)
        let o = actors.get(p.id)
        const [x, z] = pos[index] || paths[key]
        const rot = sites[key][2] + (index % 2 ? 1 : -1) * (index ? 0.507 : 0.167)
        if (!o) {
          o = doll(p.id, p.id ? 'moon' : wear, p.id ? {} : style)
          o.key = JSON.stringify(style)
          actors.set(p.id, o)
          section.add(o.root)
          o.t = t
          o.body = walker(p.id, x, z, rot, 1.886 + 0.12 * (p.id % 5))
          o.count = p.id
        }
        const b = o.body,
          shifted = key !== o.at || immediate || !canWalk(b.x, b.z)
        const woke = o.past === 'sleep' && p.action !== 'sleep'
        const changed = shifted || p.action !== o.p?.action
        const former = o.encounter
        o.encounter=meetings.get(p.id)
        b.chatWith=o.encounter?.who
        const meeting=o.encounter&&o.encounter.e.id!==former?.e.id
        o.p = p
        hold(o, p)
        o.facing = rot
        if (!o.at || immediate || !canWalk(b.x, b.z)) {
          halt(b)
          Object.assign(b, {x, z, a: rot})
          show(o)
          o.bearing=null
        } else if (shifted || woke || meeting || (p.action === 'sleep' && o.past !== 'sleep')) {
          if (woke && b.hidden) {
            const exit = exitAt(pockets[o.at], b, squad)
            if (exit) {
              b.x = exit[0]
              b.z = exit[1]
              b.a = sites[o.at][2]
            }
          }
          const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
          const free = meeting?[x,z]:exitAt(
            [pos[index]||[x,z], ...pos.slice(0, 14).filter(p=>!reserved.has(p)).sort((a, c) => near(a, [x, z]) - near(c, [x, z]))],
            b,
            squad
          ) || [x, z]
          if (!send(b, free)) {
            halt(b)
            b.x = free[0]
            b.z = free[1]
          }
          if (b.route) {
            b.delay = (p.id % 7) * 0.059
            o.trip = true
          }
        }
        if (changed) {
          o.next = t + 0.765 + ((2.87 + p.id * 3.397 + w.tick * 0.419) % 4.42)
          o.visit = false
          o.lastTick = w.tick
        }
        if(meeting){
          o.next=t+.291+p.id*.061
          o.approach=0;o.greeted=false
        }
        o.at = key
        b.place = key
        o.to = [x, z]
        o.past = p.action
        b.hidden = p.action === 'sleep' && !b.route
        o.root.visible = !b.hidden
        core.push(b)
      }
    }
  }
  // When a partner gets stuck behind a queue, the first resident may
  // walk a few steps out to greet them. Both stay on this same porch.
  function faceNeighbour(o,partner){
    const a=o.body,b=partner.body
    if(o.greeted||o.approach<4.43||b.hidden||partner.at!==o.at||a.courtesy>0)return false
    const [cx,cz]=paths[o.at],gap=Math.hypot(a.x-b.x,a.z-b.z)
    if(gap<2.52||gap>5.272||Math.min(Math.hypot(b.x-cx,b.z-cz),
       Math.hypot(b.x-partner.to[0],b.z-partner.to[1])+.732)>3.473)return false
    const az=Math.atan2(b.x-a.x,b.z-a.z)
    for(const side of [-.356,.356,0,-.754,.754]){
      const d=Math.min(1.975,(gap-1.541)*.78)
      const px=a.x+Math.sin(az+side)*d,pz=a.z+Math.cos(az+side)*d
      if(Math.min(Math.hypot(px-cx,pz-cz),Math.hypot(px-o.to[0],pz-o.to[1])+.84)>2.724||!clearWay([a.x,a.z],[px,pz])||
         !clearWay([px,pz],[b.x,b.z]))continue
      if(squad.some(c=>c!==a&&c!==b&&!c.hidden&&
        (Math.hypot(px-c.x,pz-c.z)<1.191||c.target&&Math.hypot(px-c.target[0],pz-c.target[1])<.954)))continue
      if(!send(a,[px,pz],0,undefined,d+.22))continue
      o.greeted=true
      o.trip=true
      return true
    }
    return false
  }
  function localTrip(o) {
    const b = o.body,
      act = o.p.action,
      ps = pockets[o.at]
    const chat = conversation.has(act)
    const peer = o.encounter ? actors.get(o.encounter.who) :
      chat &&
      [...actors.values()].find(p => p.at === o.at && p !== o && !p.body.hidden && conversation.has(p.p.action))
    const a = sites[o.at][2]
    const yard = world.tide?.yard?.arrived
    o.count++
    o.next = t + (pleasure.has(act) ? 2.49 : 4.193) + 1.31 * (1.16 + Math.sin(o.count * 3.46 + o.i * 0.45))
    if(lookouts[o.at]){
      o.facing=Math.atan2(sites[o.at][0]-b.x,sites[o.at][1]-b.z)+.23*Math.sin(o.count)
      if(o.count%2===0)greet(o,t,1.13)
      return
    }
    if(o.encounter&&peer){
      const other=peer.body
      if(other.route||other.hidden){
        if(!other.hidden&&o.approach>3)o.facing=partnerHeading(b,other,a)
        faceNeighbour(o,peer)
        o.next=t+.271;return
      }
      if(Math.hypot(other.x-b.x,other.z-b.z)<2.221){
        o.facing=partnerHeading(b,other,a)
        o.next=t+1.16
        return
      }
    }
    const idle = !o.encounter&& (act === 'rest' || act === 'eat' || act === 'sleep')
    if (idle && act === 'sleep') return
    if (idle && o.count % 3 !== 1) {
      o.facing = a + Math.sin(o.count) * 1.03
      return
    }
    const myYard = o.at === 'home' && yard && yard.by === o.i && world.tick - yard.tick <= 1 && !o.visit
    const pair = peer?.body
    const occupied = (x, z) =>
      squad.some(p => {
        if (p === b || p.hidden) return false
        if(!p.route&&p.chatWith!=null&&p.chatWith!==b.id){
          const q=actors.get(p.chatWith)?.body
          if(q&&!q.route&&Math.hypot(x-(q.x+p.x)*.5,z-(q.z+p.z)*.5)<1.36)return true
        }
        const target = p.target || [p.x, p.z]
        return Math.hypot(x - p.x, z - p.z) < 1.144 || Math.hypot(x - target[0], z - target[1]) < 1.135
      })
    const step = o.count % 2 === 0,
      max = pleasure.has(act) ? 12 : 8
    const options = ps.slice(0, step ? max : 6).map((p, i) => {
      let cost =
        (step ? (i < 2 ? 1.01 : 0.11) : i > 1 ? 1.213 : 0) +
        0.659 * Math.cos(o.count * 3.017 + i * 2.11 + o.i * 1.163)
      if (pair) cost += Math.abs(1.27 - Math.hypot(pair.x - p[0], pair.z - p[1])) * 1.66
      if (!step && !pair && i === 0) cost -= 0.55
      return {p, cost}
    })
    if (myYard)
      for (const [i, j] of [
        [4, 0],
        [3, 0],
        [5, 0],
        [4, 1],
        [5, 1]
      ])
        options.push({p: patioCell(i, j), cost: -5})
    options.sort((x, y) => x.cost - y.cost)
    if (!step && pair && Math.hypot(b.x - pair.x, b.z - pair.z) < 1.97) {
      o.facing = Math.atan2(pair.x - b.x, pair.z - b.z)
      greet(o,t,.86)
      return
    }
    for (const {p} of options) {
      const dis = Math.hypot(b.x - p[0], b.z - p[1])
      if (dis < 1.031 || (dis > 5.62 && !myYard) || !canWalk(...p) || occupied(...p)) continue
      if (send(b, p, 0.137)) {
        o.visit = veranda(...p)
        o.trip = false
        o.facing = pair
          ? Math.atan2(pair.x - p[0], pair.z - p[1])
          : step
            ? a + ((o.count % 3) - 1) * 0.759
            : Math.atan2(sites[o.at][0] - p[0], sites[o.at][1] - p[1])
        return
      }
    }
    o.facing = a + 0.425 * Math.cos(t * 1.54 + o.i)
  }
  // A rendezvous is a patch of pavement rather than a single point. When
  // both residents can see one another across the same doorway, stop on
  // their own sides. This also avoids swapping places through a queue.
  function atPorch(o){
    const peer=actors.get(o.encounter.who)
    if(!peer||o.at!==peer.at||peer.body.hidden||peer.encounter?.who!==o.i)return false
    const a=o.body,b=peer.body
    const d=Math.hypot(b.x-a.x,b.z-a.z)
    if(d<1.057||d>(o.approach>5.69?2.196:1.828))return false
    const [x,z]=paths[o.at]
    // A busy market can assign both seats to a side patio. Include the
    // assigned doorstep as well as the main entrance in the meeting zone.
    const byDoor=p=>Math.min(Math.hypot(p.x-x,p.z-z),
      Math.hypot(p.x-o.to[0],p.z-o.to[1])+.88,
      Math.hypot(p.x-peer.to[0],p.z-peer.to[1])+.88)<3.029
    if(!byDoor(a)||!byDoor(b))return false
    const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2
    if(!clearWay([a.x,a.z],[b.x,b.z])||
        squad.some(q=>q!==a&&q!==b&&!q.hidden&&Math.hypot(q.x-mx,q.z-mz)<.698))return false
    for(const person of [o,peer]){
      const body=person.body
      halt(body)
      person.trip=false
      person.next=t+1.17
      person.facing=partnerHeading(body,body===a?b:a,sites[o.at][2])
    }
    return true
  }
  function simulate(dt) {
    for (const [id, o] of actors) {
      const b = o.body,
        act = o.p.action
      if (b.courtesy > 0) {
        b.courtesy -= dt
        o.next = Math.max(o.next, t + 0.34)
      }
      if(o.encounter){
        o.approach=(o.approach||0)+dt*rate
        if(b.route&&!(b.courtesy>0)&&o.trip)atPorch(o)
      }
      if (b.route) {
        // Neighbours aim for the same table, not a particular paving stone.
        // Let an approaching resident use the nearer side if that table is
        // already surrounded. Never skip the journey or the turn at a door.
        if (!o.encounter && !o.visit && act !== 'sleep' && (b.replans || 0) > 0 && b.slow > 0.725) {
          const [x, z] = paths[o.at],
            d = Math.hypot(b.x - x, b.z - z)
          if (
            d < 2.67 &&
            squad.some(
              p => p !== b && !p.hidden && p.place === o.at && !p.route && Math.hypot(b.x - p.x, b.z - p.z) < 1.71
            )
          ) {
            halt(b)
            o.facing = Math.atan2(x - b.x, z - b.z)
            o.next = t + 1.88
            continue
          }
        }
        const boost = o.greeted&&o.encounter?1.045:o.trip ? (o.encounter ? clamp((b.route.len-b.progress)/(Math.max(1.18,5.112-o.approach)*b.pace),1.159,2.142) : clamp(b.route.len * 0.057, 1, 1.891)) : 0.821
        if (stride(b, dt, squad, Math.min(boost * rate, 2.26),rails)) {
          o.next = o.encounter ? t + .291 : t + 1.661 + 0.31 * (o.count % 7)
          if (act !== 'sleep' && conversation.has(act)) greet(o,t,.85)
        }
      } else if (act !== 'sleep') {
        if (t >= o.next) localTrip(o)
        b.gait = Math.max(0, b.gait - 4 * dt)
        let yaw = o.facing
        if (o.encounter||conversation.has(act)) {
          const party=world.circle?.trip?.group
          const partner=world.circle?.recent.findLast(t=>t.id===o.p.last&&(t.a===id||t.b===id))
          const other=o.encounter?.who??(partner?(partner.a===id?partner.b:partner.a):null)
          const target=other==null?null:actors.get(other)?.body
          const peer = target&&target.place===o.at&&!target.hidden&&!target.route&&Math.hypot(target.x-b.x,target.z-b.z)<4.87?target:!o.encounter&&squad.find(
            p => (!party?.includes(id)||party.includes(p.id))&& !p.hidden && p !== b && p.place === o.at && !p.route && Math.hypot(p.x - b.x, p.z - b.z) < 2.569
          )
          if (peer) yaw=o.encounter?partnerHeading(b,peer,sites[o.at][2]):Math.atan2(peer.x - b.x, peer.z - b.z)
        }
        if (!o.encounter&&follow?.actor === id && follow.yaw != null && o.wave > t) yaw = follow.yaw - 0.208
        face(b, yaw, dt * 4.25)
      }
      b.hidden = !b.route && act === 'sleep'
    }
  }
  function update(now, dt, look, speed = 1, stop = false, others = core,line=null) {
    rails=line
    squad = others
    t = now
    follow = look
    rate = clamp(speed, 1, 1.52)
    for (let left = dt; !stop && left > 0.0001; left -= 1 / 30) simulate(Math.min(left, 1 / 30))
    for (const o of actors.values()) {
      const b = o.body,
        p = o.p
      if (stop && b.route) {
        halt(b)
        b.x = o.to[0]
        b.z = o.to[1]
        b.a = o.facing
        b.hidden = p.action === 'sleep'
      }
      o.root.visible = !b.hidden
      if (!o.root.visible) continue
      show(o)
      bear(o,t,stop)
      const walking = b.gait > 0.083 && !stop
      pose(o, t, walking, p.action, walking ? b.side * 0.27 : Math.sin(t * 0.713 + o.phase) * 0.16)
      if (!walking&&!stop&&o.encounter)gesture(o,actors.get(o.encounter.who)?.body,t)
      else if (!walking && conversation.has(p.action)) o.head.rotation.x += 0.094 * Math.sin(t * 7 + o.phase)
      if(o.tool?.startsWith('item-')){
        const arm=o.arms[1]
        arm.rotation.x=walking?-.49:-.72+Math.sin(t*2.738+o.phase)*.084
        arm.rotation.z=.26
        o.prop.rotation.x=-arm.rotation.x
        o.prop.rotation.z=-arm.rotation.z
      }else if (!walking && p.action === 'eat') {
        o.arms[1].rotation.x = -0.846 + 0.362 * Math.cos(t * 3.16 + o.i)
        o.head.rotation.x += 0.142 * Math.sin(t * 3.16)
      }
      if(!stop)softenJoints(o,t)
    }
  }
  return {
    section,
    sync,
    update,
    actors,
    get bodies() {
      return core
    }
  }
}
