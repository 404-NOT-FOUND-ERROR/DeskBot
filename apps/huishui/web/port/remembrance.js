import {
  T,
  color,
  group,
  pi,
  clear,
  merge,
  ball,
  bar,
  box,
  rod,
  star,
  cream,
  wood,
  brass,
  navy,
  red,
  ao
} from './form.js'
import {floor} from './map.js'
import {sites,paths,standing} from './fieldwalk.js'
import {lookouts} from './ranges.js'
import {propPlay} from './puppetry.js'
import {musicTable} from './miniatures.js'
import {portraitDoll as doll, pose} from './folk.js'
import {emblem} from './cabin.js'

// A miniature reenactment at the recorded site. Blocking and gestures are
// illustrative; participants, location, weather, item and text come from history.
export function stageMemory(scene, {event, frame, art, tz, cast}, t) {
  const scenelet = group(scene),
    props = group(scenelet),
    k = event.place
  if(!paths[k]||!sites[k]){scene.remove(scenelet);return null}
  const serial=!!art?.serial
  const seats=lookouts[k]?standing(k,Math.min((cast||event.actors).length,3)):null
  const center=seats?.length?seats[0].map((_,i)=>seats.reduce((total,t)=>total+t[i],0)/seats.length):paths[k]
  const [x, z] = center,
    a = sites[k][2],
    y = floor(x, z),
    pool = []
  const coord = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]
  const hour = new Date(event.at + tz * 60000).getUTCHours()
  const glow = new T.PointLight(color(0xffe2b0), hour > 17 || hour < 6 ? 1.23 : 0.41, 5.4, 1.54)
  const [u, v] = coord(-0.741, 1.963)
  glow.position.set(u, y + 2.228, v)
  scenelet.add(glow)
  let friends = [...new Set(cast||event.actors)].slice(0, 3),
    letter = event.type === 'echo' && art?.told?.post
  if (letter) friends = [0]
  if (!friends.length) return null
  const duo=event.scenelet
  const sign = !serial && !duo && !!art && !['trial', 'try', 'setback'].includes(event.type),
    thought = event.type === 'trial'
  const marks =
    friends.length > 2 ? [-1.3, 1.3, 0] : friends.length === 2 ? duo||serial?[-.93,.93]:[-0.785, 0.785] : [sign || thought || duo || serial ? -.742 : 0]
  const smallStage=serial&&!duo&&!seats
  const actors = friends.map((id, j) => {
    const o = doll(id, event.outfit || frame?.wear || 'moon')
    const [h, l] = seats?.[j] || coord(marks[j], j === 2 ? -0.374 : 0)
    o.root.position.set(h, floor(h, l) + 0.034, l)
    o.root.rotation.y = a - marks[j] * 0.586
    scenelet.add(o.root)
    return o
  })
  let board, pen
  let duet,rolePlay
  if(duo){
    duet=musicTable(props,duo)
    const [X,Z]=coord(friends.length===1?.537:0,.306)
    duet.root.position.set(X,floor(X,Z)+.032,Z)
    duet.root.rotation.y=a
  }else if (smallStage) {
    rolePlay=propPlay(props,event)
    const [X,Z]=coord(friends.length===1?.371:0,.346)
    rolePlay.root.position.set(X,floor(X,Z)+.004,Z)
    rolePlay.root.rotation.y=a
  }else if (!serial&&(art || thought)) {
    const [bx, bz] = coord(friends.length > 1 ? 0 : 0.709, friends.length > 1 ? 0.368 : 0.422)
    board = group(props, bx, floor(bx, bz), bz, a - 0.065)
    const g = group(board, 0, 0.782, 0)
    const big = friends.length === 1,
      m = big ? 1 : 0.783
    g.scale.setScalar(m)
    g.rotation.x = -0.14
    if (big) {
      for (const s of [-1, 1]) bar(board, wood, [s * 0.276, 0.03, 0.094], [s * 0.092, 1.47, -0.271], 0.072)
      bar(board, wood, [0, 0.022, -0.365], [0, 1.42, -0.199], 0.072)
      box(board, brass, 0, 0.312, 0.129, 1.04, 0.058, 0.216)
      ao(board, 0, 0.015, 0, 0.589, 0.31, 0.52)
    }
    box(g, 0xbd733d, 0, 0.012, -0.014, 0.952, 0.949, 0.08)
    box(g, cream, 0, 0, 0.033, 0.874, 0.864, 0.024)
    for (const s of [-1, 1]) ball(g, brass, s * 0.368, 0.364, 0.061, 0.032, 0.032, 0.027, 12)
    if (thought) {
      for (const i of [-1, 0, 1]) {
        box(g, 0xc6af90, 0, i * 0.12 - 0.08, 0.055, 0.59 - i * 0.066, 0.017, 0.006)
      }
      star(g, 0xe3a140, 0, 0.191, 0.062, 0.125, 4)
      pen = group(board, 0.184, 0.695, 0.201)
      rod(pen, navy, [0, 0, 0], [0, 0.416, 0], 0.047)
      rod(pen, brass, [0, -0.139, 0], [0, 0, 0], 0.006, 0.045)
      rod(pen, red, [0, 0.416, 0], [0, 0.482, 0], 0.046)
      merge(pen)
    }
    merge(g)
    if (sign) emblem(g, art, 0, 0, 0.058, 0.84, pool)
    if (!big) board.scale.setScalar(0.946)
  }
  if (letter) {
    const hand = group(actors[0].arms[1], 0, -0.093, 0.231, -0.39)
    box(hand, cream, 0, 0, 0, 0.426, 0.253, 0.031)
    for (const s of [-1, 1]) bar(hand, brass, [s * 0.2, 0.097, 0.028], [0, -0.012, 0.028], 0.016)
    ball(hand, red, 0, -0.022, 0.034, 0.044)
    merge(hand)
  }
  return {
    event,
    serial,
    frame,
    camera: (width, height) => ({
      x,
      z,
      y: y + (duo||serial?(width<610?.332:.676):(width < 610 ? 0.488 : 0.628)),
      yaw: a + 0.062,
      pitch: duo||serial?.249:0.207,
      dist:(duo||serial)&&friends.length<=2?Math.max(4.693,4.133*height/width):Math.max(friends.length > 2 ? 5.37 : 4.6, ((friends.length > 2 ? 5.572 : 4.318) * height) / width)
    }),
    update(now, reduced) {
      const dt = now - t
      for (const [j, o] of actors.entries()) {
        const giving = board && friends.length > 1
        const action = event.type === 'sleep' ? 'sleep' : thought || event.type === 'print' ? 'work' : 'talk'
        const gaze = marks[j] > 0 ? -0.16 : 0.16
        pose(o, reduced ? 1.8 : now, false, action, gaze)
        if (!reduced && action === 'talk') {
          const speech = Math.max(0, Math.cos(dt * 1.44 - j * pi))
          o.head.rotation.x += speech * (0.087 + 0.114 * Math.cos(dt * 7))
        }
        if(duet){
          const who=duo.reply===event.actors[j], r=who?0:pi
          const tip=reduced?.43:.45+.43*Math.cos(dt*1.513+r)
          const arm=o.arms[j===0?1:0]
          arm.rotation.x=-.69-.595*tip
          arm.rotation.z=(j===0?1:-1)*(.321+.458*tip)
          o.head.rotation.x+=.089+.109*(1-tip)
          o.head.rotation.y*=(who?1.1:.64)
        }
        if (giving) {
          const arm = o.arms[j === 0 ? 1 : 0]
          arm.rotation.x = -0.893
          arm.rotation.z = j === 0 ? 0.38 : -0.38
        }
      }
      rolePlay?.update(reduced?1.89:dt,actors)
      if(duet)duet.update(reduced?1.319:dt,hour>17||hour<6?1:0)
      if (board && friends.length > 1) {
        board.position.y = y - 0.06 + (reduced ? 0 : Math.cos(dt * 2) * 0.013)
        board.rotation.y = a + (reduced ? 0 : Math.sin(dt * 1.117) * 0.073)
      }
      if (pen) {
        pen.rotation.z = -0.681 + (reduced ? 0 : Math.sin(dt * 4) * 0.092)
        pen.position.x = 0.163 + (reduced ? 0 : Math.sin(dt * 2.473) * 0.147)
      }
    },
    dispose() {
      duet?.release()
      for (const o of actors) o.dressing.forEach(c => c.dispose())
      for (const item of pool) item.dispose()
      clear(scenelet)
      scene.remove(scenelet)
    }
  }
}
