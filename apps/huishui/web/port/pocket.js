import {T, V, pi, tau, dice, clamp, mix, color, group, canvasTexture, clear} from './form.js'
import {cabin, cell} from './cabin.js'
import {glasshouse, voyage} from './islets.js'
import {fitting, models} from './fitting.js'
import {poolScene} from './spark.js'
import {greet} from './manners.js'
import {portraitDoll as doll, pose, wardrobe} from './folk.js'

function backdrop(x) {
  const c = x.scene,
    night = x.key === 'starlit' || (x.key === 'pond' && x.weather),
    classroom = x.key === 'home',
    garden = x.key === 'garden'
  const palette = models.includes(x.key)
    ? ['#375b68', '#6da4a1', '#e9d493', '#bf8856']
    : night
      ? ['#111437', '#303871', '#736fac', '#da8c9e']
      : garden
        ? ['#74b8be', '#acd5bc', '#e2e69b', '#b4d484']
        : classroom
          ? x.weather
            ? ['#292048', '#354269', '#716383', '#a05f6d']
            : ['#598c9d', '#93bdb9', '#d9d9aa', '#e9be91']
          : ['#439cb5', '#93deed', '#ffdfb4', '#fff1ba']
  const im = canvasTexture(1280, 840, (g, w, h) => {
    const rng = dice(7474)
    const ramp = g.createLinearGradient(0, 0, 0, h)
    palette.forEach((t, i) => ramp.addColorStop(i / 3, t))
    g.fillStyle = ramp
    g.fillRect(0, 0, w, h)
    if (!night && !garden && !classroom && !models.includes(x.key)) {
      for (let n = 0; n < 17; n++) {
        const x = rng() * w,
          y = rng() * h
        g.fillStyle = 'rgba(255,247,219,.225)'
        g.beginPath()
        for (let j = -3; j <= 3; j++) {
          g.ellipse(x + j * 53, y + j * j * 3, 77, 72 - j * j * 5, 0, 0, tau)
        }
        g.fill()
      }
    }
    for (let i = 0; i < (night ? 705 : 161); i++) {
      const xx = rng() * w,
        y = rng() * h,
        r = rng() * (night ? 2.55 : 7) + 0.404
      const a = rng()
      g.fillStyle = 'rgba(255,249,213,' + a * (night ? 0.74 : 0.23) + ')'
      g.beginPath()
      g.arc(xx, y, r, 0, pi * 2)
      g.fill()
      if (i % 9 === 0 && night) {
        g.fillStyle = 'rgba(255,238,200,.42)'
        g.fillRect(xx - 0.5, y - r * 3, 1, r * 6)
        g.fillRect(xx - r * 3, y - 0.5, r * 6, 1)
      }
    }
    const vignette = g.createRadialGradient(0.51 * w, 0.36 * h, 60, 0.51 * w, 0.36 * h, w * 0.69)
    vignette.addColorStop(0.15, '#ffffec23')
    vignette.addColorStop(0.99, '#28103d39')
    g.fillStyle = vignette
    g.fillRect(0, 0, w, h)
  })
  c.background = im
  x.pool.push(im)
  c.fog = new T.Fog(new T.Color(night ? 0x7271ac : 0xffefd6), 20, 42)
  const base = new T.HemisphereLight(
    night ? 0xc2ddff : 0xfff4de,
    night ? 0xd49ebf : 0xffc5b4,
    night ? 0.563 : 0.557
  )
  c.add(base)
  const sun = new T.DirectionalLight(night ? 0x98c9ff : 0xffedc5, night ? 0.87 : 0.883)
  c.add(sun)
  sun.position.set(6, 11, 4.697)
  sun.castShadow = true
  const sh = sun.shadow
  sh.camera.left = -7.65
  sh.camera.right = 7.65
  sh.camera.bottom = -7.65
  sh.camera.top = 7.65
  sh.camera.near = 0.4
  sh.camera.far = 35
  sh.camera.updateProjectionMatrix()
  sh.mapSize.set(1536, 1536)
  sh.normalBias = 0.029
  sh.bias = -0.00021
  sh.radius = 2
  x.sun = sun
  const bounce = new T.DirectionalLight(0xffb570, night ? 0.32 : 0.245)
  bounce.position.set(-6, 4, -4)
  c.add(bounce)
  if (night || classroom) {
    const lamp = new T.PointLight(night ? 0xff9354 : 0xffb951, night ? 1.142 : 0.514, 8, 1.17)
    lamp.position.set(...(night ? [-0.39, 3.641, -2.837] : [0, 3.4, -1.592]))
    c.add(lamp)
  }
  // Keep the soft studio flecks on the background. A moving particle
  // between the lens and the screen otherwise looks like a dead pixel.
  if(models.includes(x.key))return
  const ambient = group(c),
    r = dice(456)
  const dots = []
  for (let i = 0; i < (night ? 103 : 41); i++) {
    const p = V((r() - 0.5) * (night ? 12 : 8), r() * 4.46 + 0.16, (r() - 0.5) * (night ? 11 : 6))
    dots.push([p, r() * tau])
  }
  const mat = new T.MeshBasicMaterial({
    color: color(0xffdf94),
    transparent: true,
    opacity: 0.88,
    depthWrite: false
  })
  x.pool.push(mat)
  const batch = new T.InstancedMesh(new T.SphereGeometry(0.016, 6, 4), mat, dots.length)
  ambient.add(batch)
  const m = new T.Object3D()
  x.motion.push(t => {
    dots.forEach(([p, u], j) => {
      m.position.set(p.x + 0.293 * Math.sin(t * 0.38 + u), p.y + 0.31 * Math.cos(t * 0.61 + u), p.z)
      m.scale.setScalar(0.811 + Math.sin(t * 1.16 + u) * 0.643)
      m.updateMatrix()
      batch.setMatrixAt(j, m.matrix)
    })
    batch.instanceMatrix.needsUpdate = true
  })
}

function make(key, w) {
  const scene = new T.Scene()
  const d = new Date(w.at + w.tz * 60000),
    hour = d.getUTCHours() + d.getUTCMinutes() / 60
  const x = {
    scene,
    key,
    w,
    hour,
    motion: [],
    walls: [],
    things: [],
    tiles: [],
    pool: [],
    hot: [],
    actors: [],
    weather: hour < 6 || hour > 18.5
  }
  backdrop(x)
  if (models.includes(key)) {
    fitting(x, w)
    return x
  }
  if (key === 'home') cabin(x, w)
  else if (key === 'garden') glasshouse(x, w)
  else if (key === 'pond') poolScene(x, w)
  else voyage(x, w)
  const put = (n, xx, yy, z, r, scl) => {
    const o = doll(n, w.identity.wear, wardrobe(w, w.identity.wear))
    o.root.position.set(xx, yy, z)
    o.root.rotation.y = r
    o.root.scale.setScalar(scl)
    o.root.userData.action = n === 12 ? 'port:travel' : 'chat:' + n
    x.things.push(o.root)
    scene.add(o.root)
    x.actors.push(o)
    return o
  }
  if (key === 'home') {
    const cells = Object.values(w.tide.house.spots)
    const [i, j] = [
      [2, 1],
      [1, 1],
      [2, 2],
      [2, 0],
      [3, 1],
      [1, 0],
      [1, 2],
      [3, 2],
      [0, 0],
      [3, 0],
      [0, 1],
      [0, 2]
    ].find(([i, j]) => !cells.some(o => o.x === i && o.z === j))
    const [a, b] = cell(i, j)
    const o = put(w.people[0].place === 'home' ? 0 : 12, a, 0.141, b, 0.25, 1.043)
    if (o.i === 12) o.root.userData.action = 'port:trail'
  } else if (key === 'garden') {
    const at = w.people.find(p => p.place === 'garden')
    const o = put(at?.id ?? 12, 2.15, 0.127, 1.897, -0.28, 0.851)
    if (o.i === 12) o.root.userData.action = 'port:travel'
  } else if (key === 'pond') {
    const o = put(12, -1.922, 0.505, 3.031, 2.422, 1.128)
    o.root.userData.action = 'port:fishbook'
  } else {
    const o = put(12, 0, 0.3, 3.886, pi * 0.81, 0.837)
    o.root.userData.action = 'port:travel'
    x.visitor = o
    if (key === 'bell') o.root.rotation.y = pi - 0.17
  }
  return x
}
function dispose(x) {
  x.scene.traverse(o => {
    if (o.isSprite) o.material.dispose()
    if (o.isInstancedMesh) o.dispose?.()
  })
  for (const a of x.actors) a.dressing?.forEach(o => o.dispose())
  x.sun.shadow.map?.dispose()
  x.pool.forEach(v => v.dispose())
  clear(x.scene)
}
const plane = new T.Plane(V(0, 1, 0), -0.152)
export function openPocket(renderer, key, w, emit, start, tell, draw) {
  let x = make(key, w)
  const camera = new T.PerspectiveCamera(39, 1, 0.1, 125),
    ray = new T.Raycaster()
  const room = key === 'home',
    house = key === 'garden',
    pool = key === 'pond',
    dress = models.includes(key),
    isle = !room && !house && !pool && !dress
  const startYaw = dress ? 0.017 : room ? 0.475 : house ? -0.079 : pool ? 0.107 : key === 'bell' ? 0.197 : -0.244
  const reset = () => ({
    yaw: startYaw,
    tilt: dress ? 0.196 : room ? 0.529 : house ? 0.469 : pool ? 0.744 : 0.554,
    zoom: 1
  })
  const cam = reset(),
    target = reset()
  let selection = null,
    closeup = false,
    bare=false,solo=0,
    CW = 1,
    CH = 1,
    nx = 0,
    ny = 0
  let to = null,
    clock = 0,
    spin = false,
    wish = null,
    phase = 0

  const open = () => ({pocket: key, picked: selection, closeup, spin, bare,clothes:!!x.outside, ...x.game?.state()})
  function update(town) {
    const time = new Date(town.at + town.tz * 60000).getUTCHours()
    const identity = JSON.stringify([
      key,
      town.day,
      dress
        ? [wardrobe(town, key, true)]
        : pool
          ? [town.shoal, time, town.sky]
          : key === 'home'
            ? [
                town.tide.house,
                town.estates?.houses[0]?.pieces.map(m=>m.id),
                town.estates?.houses[0]?.display?.k,
                town.tide.work.slice(-3).map(a => a.id),
                town.people[0].place === 'home',
                town.identity.wear,
                town.people[0].books.map(a => a.id),
                wardrobe(town, town.identity.wear),
                time
              ]
            : key === 'garden'
              ? [town.tide.garden, town.people.find(p => p.place === 'garden')?.id]
              : [town.tide.trips.length, town.tide.letters.map(l => l.returned), town.tide.trips.at(-1)?.id]
    ])
    w = town
    if (wish && wish !== identity) {
      const prev = x.visitor?.root.position.clone(),
        ang = x.visitor?.root.rotation.y
      dispose(x)
      x = make(key, w)
      if(bare)for(const part of x.outside||[])part.visible=false
      if (prev && x.visitor) {
        x.visitor.root.position.copy(prev)
        x.visitor.root.rotation.y = ang
      }
      renderer.shadowMap.needsUpdate = true
      if (selection) mark(selection)
    }
    x.w = town
    x.say = tell
    x.fire = a => emit({type: 'action', action: a})
    wish = identity
  }
  update(w)
  const fire = a => emit({type: 'action', action: a})
  function mark(k) {
    selection = k
    if (room)
      for (const tile of x.tiles) {
        const [i, j] = tile.userData.cell,
          p = w.tide.house.spots[k]
        tile.visible = !!p
        tile.material.opacity = p && i === p.x && j === p.z ? 0.71 : 0.229
        tile.material.color.copy(color(p && i === p.x && j === p.z ? 0xffc258 : 0xffffe3))
      }
  }
  function command(k, v) {
    if (k === 'hello' && dress) {
      greet(x,phase,1.675)
      x.greet=x.wave
      for(const actor of x.actors)greet(actor,phase,1.675)
      return
    }
    if (k === 'cast' && pool) return x.game.tap(null, v == null ? null : Number(v))
    if (k === 'uncast' && pool) return x.game.cancel()
    if (k === 'spin') spin = !spin
    if (k === 'pick') {
      mark(v || null)
      if (v) closeup = false
    }
    if(k==='uncover'&&x.outside){
      bare=!bare
      for(const part of x.outside)part.visible=!bare
      renderer.shadowMap.needsUpdate=true
    }
    if(k==='near'){
      closeup=!closeup
      if(dress){target.zoom=1;target.yaw=closeup?-.268:startYaw;target.tilt=.191}
    }
    if (k === 'turn') target.yaw += Number(v) * 0.561
    if (k === 'angle') {
      Object.assign(target, reset())
      spin = false
      closeup = false
    }
    if (k === 'zoom') target.zoom = clamp(target.zoom * Number(v), 0.464, 1.404)
    if (k === 'selected') return selection
    if (k === 'walk') to = null
    tell()
  }
  function drag(dx, dy) {
    spin = false
    target.yaw -= dx * 0.0098
    target.tilt = clamp(target.tilt + dy * 0.0077, 0.165, 1.229)
  }
  function picking(clientX, clientY, over = false) {
    const rect = renderer.domElement.getBoundingClientRect()
    nx = ((clientX - rect.left) / rect.width) * 2 - 1
    ny = 1 - ((clientY - rect.top) / rect.height) * 2
    ray.setFromCamera({x: nx, y: ny}, camera)
    const ground = ray.ray.intersectPlane(plane, V())
    const hits = ray.intersectObjects(dress&&x.gallery.visible===false?x.things.filter(g=>g.parent===x.dais):x.things, true)
    let obj = hits.find(h => !h.object.material?.transparent && !h.object.isSprite)?.object
    while (obj && !obj.userData.action && !obj.userData.furniture) obj = obj.parent
    if (!obj && !room)
      for (const a of x.hot) {
        const u = V(a.x, a.y, a.z).project(camera)
        if (Math.hypot((u.x - nx) * CW, (u.y - ny) * CH) < Math.min(100, CW * 0.133)) obj = a.obj
      }
    if (over) return !!(obj || (selection && ground) || (pool && ground && Math.hypot(ground.x, ground.z) < 4.6))
    if (pool) {
      if (obj?.userData.action === 'port:fishbook' && !x.game.state().casting) return fire('port:fishbook')
      const a = obj?.userData.action
      return x.game.tap(ground, a?.startsWith('fish:') ? Number(a.slice(5)) : null)
    }
    if (selection && room && ground) {
      const {x: xx, z} = ground
      const ac = obj?.userData.furniture
      const [i, j] = ac
        ? [w.tide.house.spots[ac].x, w.tide.house.spots[ac].z]
        : [Math.round(xx / 1.86 + 1.5), Math.round(z / 1.82 + 1)]
      if (ac === selection) return command('pick', null)
      if (i >= 0 && j >= 0 && i <= 3 && j <= 2) {
        const who = selection
        mark(null)
        tell()
        return fire('port:moveItem:' + who + '.' + i + '.' + j)
      }
      return command('pick', null)
    }
    if (obj?.userData.furniture) return command('pick', obj.userData.furniture)
    if (obj?.userData.action) {
      if (isle && Number.isInteger(obj.userData.site)) {
        const p = obj.position
        to = {x: p.x * 0.79, z: p.z + 0.883, action: obj.userData.action}
        return
      }
      return fire(obj.userData.action)
    }
    if (isle && ground && ground.x ** 2 + ground.z ** 2 < 21.12) to = {x: ground.x, z: ground.z}
  }
  function pace(t, dt, keys, reduced) {
    const q = x.visitor.root,
      vel = (keys.has('ShiftLeft') ? 5.3 : 3.226) * dt
    let a = +keys.has('KeyD') - keys.has('KeyA') + keys.has('ArrowRight') - keys.has('ArrowLeft')
    let b = +keys.has('KeyS') - keys.has('KeyW') + keys.has('ArrowDown') - keys.has('ArrowUp')
    const n = Math.hypot(a, b) || 1
    let dx = (vel * (a * Math.cos(cam.yaw) + b * Math.sin(cam.yaw))) / n,
      dz = (vel * (-a * Math.sin(cam.yaw) + b * Math.cos(cam.yaw))) / n
    if (a || b) to = null
    if (to) {
      const xx = to.x - q.position.x,
        zz = to.z - q.position.z,
        k = Math.hypot(xx, zz)
      if (k < 0.079 || reduced) {
        q.position.set(to.x, 0.157, to.z)
        const finish = to.action
        to = null
        if (finish) {
          greet(x.visitor,t,1.1)
          fire(finish)
        }
      } else {
        dx = xx * Math.min(1, vel / k)
        dz = zz * Math.min(1, vel / k)
      }
    }
    const going = Math.abs(dx) + Math.abs(dz) > 0.0003
    if (going) {
      let xx = q.position.x + dx,
        zz = q.position.z + dz
      if (xx * xx + zz * zz <= 20 || (Math.abs(xx) < 0.76 && zz > 3.46 && zz < 5.872)) {
        q.position.x = xx
        q.position.z = zz
      } else to = null
      q.position.y = q.position.z > 4 ? 0.292 : 0.12
      const turn = Math.atan2(dx, dz) - q.rotation.y
      q.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14.5)
    }
    return going
  }
  function render(t, dt, keys, opts = {}) {
    const {width, height, reduced, flat} = opts
    CW = width
    CH = height
    const scaleBG = (width * 840) / (height * 1280)
    x.scene.background.repeat.set(Math.min(1, scaleBG), Math.min(1, 1 / scaleBG))
    x.scene.background.offset.set((1 - x.scene.background.repeat.x) / 2, (1 - x.scene.background.repeat.y) / 2)
    const ratio = width / Math.max(height, 1),
      landscape = width > 580
    if (camera.aspect !== ratio) {
      camera.aspect = ratio
      camera.updateProjectionMatrix()
    }
    if(dress){
      // Change focus along the display shelf without sending the second
      // stand through the first one. Both the sculpture and its shadow travel.
      solo=mix(solo,closeup?1:0,reduced?1:1-Math.exp(-10*dt))
      const u=solo*solo*(3-2*solo)
      x.gallery.position.x=-12.62*u
      x.gallery.visible=u<.988
      x.dais.position.x=-2.217*u
    }
    if (spin && !reduced) target.yaw += dt * 0.178
    if (keys.has('KeyQ')) target.yaw += dt * 1.343
    if (keys.has('KeyE')) target.yaw -= dt * 1.343
    phase = t
    const moving = isle && pace(t, dt, keys, reduced)
    for (const k of Object.keys(cam)) cam[k] = mix(cam[k], target[k], reduced ? 1 : 1 - Math.exp(-11 * dt))
    const tilt = cam.tilt,
      yaw = cam.yaw
    const scale = clamp((dress ? 1.143-.423*solo : pool ? 0.985 : isle ? 1.006 : 1.08) / ratio, 1, 3.76)
    const base = dress?1-.222*solo:closeup ? 0.647 : 1
    const distance =
      (dress ? 11.973 : room ? 15.418 : house ? 13.416 : pool ? 16.167 : 18.76) * scale * cam.zoom * base
    const sx = Math.sin(yaw) * Math.cos(tilt),
      sz = Math.cos(yaw) * Math.cos(tilt)
    const center = V(
      0,
      dress ? 2.582+.076*solo : room ? 1.412 : house ? 0.934 : pool ? 0.644 : key === 'bell' ? 1.196 : 0.98,
      room ? 0.074 : house ? 0.136 : 0.154
    )
    if (closeup && isle) {
      center.x = x.visitor.root.position.x
      center.y = 0.86
      center.z = x.visitor.root.position.z
    }
    if (selection && room) center.y = 1.079
    if (!landscape && !flat) center.y += 0.14
    camera.position.set(center.x + distance * sx, center.y + distance * Math.sin(tilt), center.z + distance * sz)
    camera.lookAt(center)
    x.scene.fog.near = distance + 6.02
    x.scene.fog.far = distance + 26
    for (const a of x.walls) {
      const show = a.back ? sz > -0.04 : (a.side ? sx : sz) > -0.186
      if (show !== a.g.visible) {
        a.g.visible = show
        renderer.shadowMap.needsUpdate = true
      }
    }
    for (const o of x.actors) {
      pose(o, t, !!moving, dress ? 'stroll' : pool && x.game.state().casting ? 'work' : w.people[o.i]?.action)
    }
    if (pool) x.game.step(t, dt, reduced, !!document.querySelector('dialog[open]') || opts.flat)
    for (const m of x.motion) m(t, yaw)
    if (clock < t || (dress||moving||x.actors.length)&&!reduced || dress&&solo>.0001&&solo<.9999) {
      clock = t + (moving ? 0.094 : 0.48)
      renderer.shadowMap.needsUpdate = true
    }
    if (flat) for (const b of x.tiles) b.visible = false
    draw(x.scene, camera)
    if (flat && selection) mark(selection)
  }
  renderer.shadowMap.needsUpdate = true
  return {state: open, render, command, picking, update, drag, dispose: () => dispose(x), key}
}
