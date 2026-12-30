import {
  pi,
  tau,
  mix,
  smooth,
  group,
  box,
  cyl,
  stone,
  ball,
  rod,
  ring,
  bar,
  cord,
  merge,
  wood,
  brass,
  gold,
  cream,
  red,
  navy,
  lathe
} from './form.js'
import {berth,craneClock} from './dockwork.js'
import {wildlife} from './wildlife.js'
import {lantern} from './buildings.js'
const tar = 0x4a4352,
  orange = 0xe67a2d,
  blue = 0x32678b,
  plank = 0xd79553,
  white = 0xfff5d7
function crate(p, x, y, z, s = 0.73, d = 0, c = plank) {
  const g = group(p, x, y, z, d)
  g.scale.setScalar(s)
  box(g, c, 0, 0.46, 0, 0.97, 0.918, 0.968)
  for (const sign of [-1, 1]) {
    for (const k of [0, 1]) {
      const a = group(g, 0, 0, 0, (k * pi) / 2)
      for (const y of [0.082, 0.838]) box(a, wood, 0, y, 0.485 * sign, 1.02, 0.123, 0.073)
      for (const b of [-1, 1])
        bar(a, 0xffd585, [0.413 * b, 0.119, 0.49 * sign], [-0.413 * b, 0.786, 0.49 * sign], 0.076)
    }
  }
  box(g, brass, 0, 0.953, 0, 0.15, 0.056, 0.966)
}
export function wharf(p, f, phase) {
  const g = group(p)
  for (let j = 0; j < 18; j++)
    box(g, [0xd29052, 0xeeac69, 0xd89b63][j % 3], 36.53 + j * 0.3395, 1.023, 3.492, 0.335, 0.246, 2.725)
  for (let i = 0; i < 4; i++) {
    const x = 36.497 + i * 1.89
    for (const z of [2.259, 4.677]) {
      cyl(g, wood, x, 0.56, z, 0.128, 1.861, 0.183, 8)
      cyl(g, cream, x, 1.483, z, 0.158, 0.067, 0.163, 9)
      for (let j = 0; j < 3; j++) ring(g, cream, x, 1.297 - j * 0.052, z, 0.156, 0.023, true, 9)
      if (i !== 3 && z < 3)
        cord(
          g,
          wood,
          [
            [x, 1.363, z],
            [x + 0.96, 1.209, z],
            [x + 1.89, 1.363, z]
          ],
          0.034,
          8
        )
    }
    bar(g, wood, [x, 0.784, 2.114], [x, 0.784, 4.927], 0.213)
    ring(g, red, x, 0.793, 4.88, 0.277, 0.092)
  }
  for (let z of [2.19, 4.71]) box(g, wood, 39.44, 0.816, z, 6.247, 0.245, 0.171)
  for (let i = 0; i < 3; i++)
    crate(g, 38.8 + i * 0.77, 1.155, 2.555, 0.667, (i - 1) * 0.042, i % 2 ? plank : 0x47a2a5)
  lantern(g, 42.166, 1.863, 4.673, f, 0.986)
  g.name='Pier'
  merge(g)
  const body = group(p, berth.x, 1.139, berth.z)
  cyl(body, tar, 0, 0.157, 0, 0.644, 0.328, 0.697, 12)
  cyl(body, orange, 0, 0.416, 0, 0.522, 0.249, 0.543)
  cyl(body, blue, 0, 1.193, 0, 0.417, 1.44, 0.49, 9)
  cyl(body, tar, 0, 1.836, 0, 0.544, 0.251, 0.518, 12)
  for (const s of [-1, 1]) {
    rod(body, brass, [s * 0.344, 0.321, 0.246], [s * 0.316, 1.777, 0.266], 0.042)
    ring(body, brass, 0, 1.124 + s * 0.49, 0, 0.469, 0.043, true, 9)
  }
  merge(body)
  const swivel = group(p, berth.x, 3.108, berth.z)
  box(swivel, blue, 0, 0.228, -0.368, 0.97, 0.526, 1.653)
  box(swivel, navy, 0, 0.477, -1.186, 1.153, 0.956, 0.761)
  cyl(swivel, brass, 0, 0.51, -0.744, 0.293, 0.533, 0.293, 10).rotation.z = pi / 2
  for (let s of [-1, 1]) {
    bar(swivel, orange, [s * 0.319, 0, -0.289], [s * 0.117, 1.718, 3.27], 0.187)
    rod(swivel, wood, [s * 0.339, 0.028, -0.077], [s * 0.321, 1.957, 0.037], 0.088)
    rod(swivel, tar, [s * 0.31, 1.949, 0], [s * 0.143, 1.714, 3.27], 0.034)
    rod(swivel, tar, [s * 0.28, 1.91, 0], [s * 0.372, 0.766, -1.253], 0.027)
    bar(swivel, orange, [s * 0.348, 0.131, 0.21], [s * 0.14, 0.972, 2.995], 0.096)
  }
  for (let j = 0; j < 6; j++) {
    const u = j / 6
    bar(
      swivel,
      brass,
      [mix(-0.33, -0.129, u), mix(0.133, 1.628, u), 3.182 * u],
      [mix(0.33, 0.129, u), mix(0.133, 1.628, u), 3.182 * u],
      0.083
    )
  }
  for (let s of [-1, 1]) cyl(swivel, navy, s * 0.171, 1.703, 3.232, 0.196, 0.088, 0.196).rotation.z = pi * 0.5
  ball(swivel, red, 0, 2.019, 0, 0.144)
  merge(swivel)
  const rope = cyl(swivel, tar, 0, 0.132, berth.r, 0.022, 1, 0.022, 7)
  const hook = group(swivel, 0, 0, berth.r)
  cyl(hook, orange, 0, .169, 0, .088, .201, .127, 10)
  cyl(hook, navy, 0, .249, 0, .104, .054, .116, 10)
  cyl(hook, gold, 0, .188, 0, .113, .043, .119, 10)
  merge(hook)
  const claws=[-1,1].map(s=>{
    const g=group(hook,.09*s,.107,0)
    bar(g,navy,[0,.028,0],[s*.021,-.137,0],.054)
    bar(g,wood,[s*.027,-.138,0],[-.057*s,-.15,0],.04)
    cyl(g,brass,0,.006,0,.04,.089).rotation.x=pi/2
    merge(g)
    return g
  })
  const cargo = group(p)
  crate(cargo, 0, 0, 0, 0.942, 0, 0xeebe57)
  // Rope bridle, permanent lifting stud and mailmark, visible from the path.
  for (const s of [-1, 1]) {
    rod(cargo,tar,[s*.427,.895,0],[0,1.118,0],.024)
    ball(cargo,brass,s*.427,.911,0,.059)
    box(cargo,cream,.146,.586,.498*s,.378,.248,.025)
    for (const d of [-1,1])
      rod(cargo,red,[.146,.582,.511*s],[.146+d*.178,.694,.511*s],.011)
  }
  cyl(cargo,navy,0,1.143,0,.035,.159,.037,10)
  cyl(cargo,brass,0,berth.bail+.003,0,.068,.052,.077,10)
  merge(cargo)
  const cabin = group(p)
  for(const [node,name] of [[swivel,'Crane'],[cabin,'Tug'],[cargo,'Parcel']]){
    node.name='Harbour / '+name
    node.userData.sunTrack=true
  }
  const hull = lathe(
    cabin,
    0x225c70,
    0,
    0,
    0,
    [
      [0, -0.363],
      [0.846, -0.183],
      [1.07, 0.77],
      [1.038, 0.91],
      [0.921, 0.837],
      [0.924, 0.644],
      [0, 0.66]
    ],
    18
  )
  hull.scale.x = 2.195
  for (const [c, y, r, w] of [
    [white, 0.717, 1.06, 0.062],
    [0xe55a37, 0.374, 0.967, 0.114],
    [gold, 0.888, 1.02, 0.061]
  ]) {
    const rim = ring(cabin, c, 0, y, 0, r, w, true, 18)
    rim.scale.x *= 2.194
  }
  // Nine individual deck planks. Trim the ends to fit between the
  // inner gunwales and seat fittings on top of the planks.
  cyl(cabin, wood, 0, .68, 0, .92, .105, .93, 18).scale.x *= 2.186
  for(let i=-4;i<=4;i++){
    const half=Math.sqrt(.927*.927-(Math.abs(i)*.2+.063)**2)*2.14
    box(cabin,[0xc68549,0xce8d56,0xd99b54][(i+6)%3],0,.737,i*.2,half*2,.038,.192)
  }
  const house = group(cabin,1.034,.756,0)
  box(house,cream,0,.523,0,1.24,1.045,1.409)
  box(house,blue,0,.094,0,1.285,.181,1.452)
  box(house,wood,0,.422,0,1.294,.084,1.45)
  box(house,wood,0,1.051,0,1.554,.12,1.638)
  box(house,red,0,1.146,0,1.617,.165,1.716)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      box(house,navy,k*.275,.731,.705*s,.501,.448,.048)
      box(house,0x276583,k*.275,.743,.719*s,.45,.372,.044)
      box(house,0x48949e,k*.275,.852,.743*s,.45,.133,.011)
      box(house,navy,s*.623,.724,k*.293,.041,.456,.498)
      box(house,0x397b91,s*.642,.724,k*.293,.024,.405,.416)
    }
    // A striped lifering hangs on each side.
    const belt=group(house,-.242,.382,.825*s)
    ring(belt,white,0,0,0,.214,.059,false,24)
    for(let j=0;j<4;j++) {
      const c=group(belt)
      c.rotation.z=(j+.5)*pi/2
      cyl(c,red,.213,0,0,.061,.102)
    }
    rod(house,wood,[-.41,.801,.723*s],[-.409,.51,.833*s],.021)
    rod(house,wood,[-.067,.801,.723*s],[-.067,.51,.833*s],.021)
    const lamp=group(house,.55,1.206,.65*s)
    cyl(lamp,navy,0,.051,0,.087,.082)
    cyl(lamp,s>0?0xf97654:0x50c995,0,.147,0,.063,.112)
    cyl(lamp,brass,0,.219,0,.083,.04)
  }
  box(house,red,0,1.256,0,1.378,.084,1.494)
  cyl(house,navy,.146,1.569,0,.203,.753,.244,16)
  cyl(house,brass,.146,1.308,0,.26,.097,.267,16)
  cyl(house,cream,.146,1.774,0,.225,.149,.226,16)
  cyl(house,red,.146,1.878,0,.234,.076,.23,16)
  ring(house,navy,.146,1.958,0,.197,.041,true,16)
  cyl(house,0x392d3b,.146,1.945,0,.188,.008,.188,16)
  cyl(house,brass,-.357,1.433,.071,.031,.366)
  cyl(house,gold,-.357,1.546,.071,.097,.145,.055,12).rotation.z=pi/2
  crate(cabin, -1.238, .756, -.067, .671, .094, 0x70ad9b)
  cyl(cabin,wood,-1.78,1.531,-.065,.038,1.566,.042,10)
  ball(cabin,gold,-1.78,2.324,-.065,.065)
  // The pennant rolls with the boat.
  box(cabin,red,-1.514,2.093,-.065,.526,.298,.045)
  for(const s of [-1,1])box(cabin,white,-1.566,2.09,-.065+.025*s,.122,.122,.018).rotation.z=.785
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=.925*k
    const fender=group(cabin,x,.509,1.004*s,s*k*.187)
    ring(fender,tar,0,0,0,.218,.067)
    ring(fender,navy,0,0,0,.228,.055)
    rod(fender,cream,[0,.201,0],[0,.433,-s*.111],.025)
    cyl(fender,brass,0,.433,-s*.089,.059,.081,.062)
    cyl(fender,brass,0,.492,-s*.089,.086,.043,.078)
  }
  merge(cabin)
  const spray = group(cabin),
    mist = group(cabin)
  for (let i = 0; i < 26; i++) {
    const a = (tau * i) / 26
    stone(spray, f.foam, 2.055 * Math.sin(a), 0, .935 * Math.cos(a), .254, .048, .096)
  }
  spray.name='Foam'
  mist.name='Steam'
  merge(spray, {cast: false, receive: false})
  const smoke = []
  for (let i = 0; i < 5; i++) smoke.push(ball(mist, 0xf4e9d7, 1.186, 2.425, 0, 0.051, 0.064, 0.061, 7))
  const winch=craneClock(phase)
  return (t,dt,active,handling)=>{
    const a=winch(t,dt,active,handling)
    cabin.position.set(a.bx,a.heave,a.bz)
    cabin.rotation.set(a.heel,0,a.pitch)
    swivel.rotation.y=a.yaw
    rope.position.y=(berth.tip+a.hook+.229)*.5
    rope.scale.y=berth.tip-a.hook-.229
    hook.position.y=a.hook
    claws[0].rotation.z=-.952*(1-a.close)
    claws[1].rotation.z=.952*(1-a.close)
    cargo.position.set(a.x,a.y,a.z)
    cargo.rotation.set(a.roll,a.yaw,a.tilt)
    // Water stays at the waterline. No frame on which the foam pops on.
    spray.quaternion.copy(cabin.quaternion).invert()
    spray.position.y=.009-a.heave
    spray.scale.y=.147+.764*a.free
    for(let i=0;i<smoke.length;i++){
      const u=(t*.427+i*.2)%1, puff=smoke[i]
      puff.position.set(1.18+u*u*1.163,2.697+u*2.361,.116*u*Math.sin(i+t))
      puff.scale.setScalar(Math.sin(pi*u)*.247)
    }
    return a
  }
}

export function coastalLife(f) {
  const dock = wharf(f.zones.east, f),
    animals = wildlife(f)
  return (w, t, dt, activity, people) => {
    animals(t, dt, people)
    dock(t, dt, f.lots.boats.open && w.sky !== 'wind', activity?.boats?.work)
  }
}
