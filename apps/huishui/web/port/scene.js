import {banks,bankKeys,gate,memoryFor} from './survey.js'
import {rooftop} from './vane.js'
import {lofts,shingle} from './loft.js'
import {waterfront} from './sitefilm.js'
import {landingStage} from './airmail.js'
import {skyStage} from './postflight.js'
import {postInSky} from './nightmail.js'
import {byEar} from './murmur.js'
import {corners} from './miniatures.js'
import {customs} from './traditions.js'
import {roadside} from './garden-art.js'
import {windowLights} from './lanterns.js'
import {coastalLife} from './freighter.js'
import {findBatch, keyOf, role} from './guild.js'
import {shops} from './receipt.js'
import {passing} from './passing.js'
import {streetcast} from './streetcast.js'
import {districts as townAreas} from './districts.js'
import {wilds,lookouts,bounds} from './ranges.js'
import {blocked} from './tramline.js'
import {showtime,travelling} from './impromptu.js'
import {episodes} from './almanac.js'
import {wilderness,countryDistance} from './wildscape.js'
const districts={...townAreas,...wilds}
const aimOf=k=>banks[k]?banks[k].yaw:lookouts[k]?lookouts[k][4][4]-.14:sites[k][2]
import {regionGround} from './fields.js'
import {hillBuildings} from './hillside.js'
import {lamplight} from './lamplight.js'
import {terraceScene} from './balcony.js'
import {weatherProps} from './climate.js'
import {stageMemory} from './remembrance.js'
import {models} from './fitting.js'
import {lived} from './lived.js'
import {glaze} from './glass.js'
import {openPocket} from './pocket.js'
import {T, V, pi, clamp, mix, smooth, color, group, ring, star} from './form.js'
import {buildingsAll as sites, stops as paths, land, floor, canWalk, blocks, patio, trays} from './map.js'
import {walker, send, stride, halt, exitAt, personalSpace} from './traffic.js'
import {refreshPaths, clearWay} from './paths.js'
import {landscape, greenbelt, crossing, sailing} from './shore.js'
import {buildings} from './buildings.js'
import {atmosphere, makeFX, season, animateWeather, panorama} from './sky.js'
import {landscapePlan,firstMap,mapCode} from './basin.js'
import {bankSurvey,surveyBasins} from './map.js'
import {ridealong} from './ridealong.js'
import {parkland} from './parkland.js'

export function scenery(renderer, low, seed=null) {
  const scene = new T.Scene(),
    f = makeFX()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.outputEncoding = T.sRGBEncoding
  blocks.length = 0
  surveyBasins(null)
  f.survey=seed?landscapePlan(seed,bankSurvey):null
  atmosphere(scene, f, low)
  landscape(scene, f)
  greenbelt(scene, f)
  crossing(scene, f)
  sailing(scene, f)
  buildings(scene, f)
  regionGround(scene, f)
  hillBuildings(f)
  wilderness(scene,f)
  if(f.survey){
    surveyBasins(seed,f.survey)
    f.parks=parkland(scene,f,f.survey,low)
    Object.assign(lookouts,f.parks.points)
  }
  panorama(scene, f)
  weatherProps(scene, f)
  refreshPaths()
  season(scene, f, 15.5, 'clear', '春', renderer)
  animateWeather(f, 1)
  return {scene, f}
}

import {daylight} from './daylight.js'
import {greet} from './manners.js'
import {citizens, doll, pose} from './folk.js'
const nearAngle = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a))
export function createScene(canvas, emit, name, projector=null, terrainCode=firstMap) {
  const murmurs=byEar(canvas,name)
  const low = !!(navigator.deviceMemory && navigator.deviceMemory < 4)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false
  })
  const lensFX = glaze(renderer)
  if (low || new URLSearchParams(location.search).has('eco')) lensFX.on(false)
  const {scene, f} = scenery(renderer, low,projector?null:mapCode(terrainCode)),
    sunlight = daylight(renderer,scene,f.sun),
    people = citizens(scene),
    refreshTown = lived(f),
    lamps = lamplight(f),
    harbor = coastalLife(f)
  const show=showtime(scene,f),shopfronts=windowLights(f),herbs=roadside(f),keeps=corners(scene,f)
  const evening=skyStage(scene,shopfronts)
  const air=landingStage(scene),shoreline=waterfront(scene),house=lofts(scene),plate=shingle(f.houses.home),roof=rooftop(f.houses.home)
  const life = streetcast(scene, f),
    cast = new Map(life.actors)
  let dolly = 0,
    cut = false
  let freight = 0,
    pace = 1,
    lastPulse = 0,
    still = false,
    manual = 0,
    tracked = false
  const camera = new T.PerspectiveCamera(40, 1, 0.071, 734)
  const ray = new T.Raycaster()
  const yard = terraceScene(scene)
  let plot = null,
    editing = false
  const traveler = doll(12)
  scene.add(traveler.root)
  traveler.root.visible = false
  const ringNode = group(scene)
  const pinMat = new T.MeshBasicMaterial({
    color: color(0xfff9d3),
    transparent: true,
    opacity: 0.82,
    depthWrite: false
  })
  const highlight = ring(ringNode, pinMat, 0, 0.076, 0, 0.662, 0.033, true, 32)
  highlight.castShadow = false
  const goal = group(scene),
    goalMat = new T.MeshBasicMaterial({color: color(0xffdf76), depthWrite: false})
  ring(goal, goalMat, 0, 0.088, 0, 0.386, 0.028, true, 36).castShadow = false
  star(goal, goalMat, 0, 0.115, 0, 0.175, 4).rotation.x = -pi * 0.5
  goal.visible = false
  const loc = {x: -0.77, z: -0.13, y: 1.42, dist: 31, yaw: 0.105, pitch: 0.658}
  const dest = {...loc},
    visitor = walker(19, -2.67, 8.465, pi, 2.73)
  visitor.nav = null
  traveler.body = visitor
  let width = 0,
    height = 0,
    active = false,
    t = 0,
    last = 0,
    dirty = 1,
    id = 0,
    w = null,
    medium = 1,
    run = null,
    reduced = false,
    timePlay = 1
  let ride = null
  let lens = 'pan',
    watch = 0,
    focus = null,
    hover = '',
    labeled = false,
    fast = false,
    dragging = false,
    spin = false
  let hudOff = false,
    nightOverride = null,
    preset = null,
    busy = false,
    skyMemo = '',
    showroom = null,
    memory = null
  const keys = new Set(),
    fingers = new Map(),
    markers = new Map()

  const setLight = () => {
    const story=lens==='quayhouse'?memoryFor(w,focus).row:lens==='drift'?air.receipt:house.row
    const a = memory?.event.at ?? story?.at ?? evening.record?.at ?? w.at,
      at = new Date(a + w.tz * 60000)
    const local = at.getUTCHours() + at.getUTCMinutes() / 60
    const screen = show.rehearsing && !memory ? ({jelly:20.17,fawn:19.76,conch:17.42,crab:13.5})[show.present?.k] : null
    const n = memory ? local : evening.record ? Math.max(20.27,local) : nightOverride ?? screen ?? local
    const sky = memory ? memory.frame?.sky || w.sky : evening.record?.sky ?? preset?.[1] ?? story?.sky ?? w.sky
    const term = memory || story
      ? ['冬', '冬', '春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬'][at.getUTCMonth()]
      : evening.record?.season ?? preset?.[2] ?? w.season
    const key = [n, sky, term].join('/')
    f.parks?.sync(w,n)
    lamps.sync(w,evening.record||story?n:nightOverride??screen)
    if (key !== skyMemo) {
      season(scene, f, n, sky, term, renderer)
      f.baseFog = scene.fog.density
      skyMemo = key
      dirty = 1
    }
  }
  const state = () => ({
    ...show.state(),
    nightPost:evening.info(),
    windmark:lens==='vane'?roof.now():null,
    riding:ride?.info(),
    freight,
    pace,
    still,
    reduced,
    lens,
    watch,
    focus,
    nightOverride,
    spin,
    labeled,
    hudOff,
    busy,
    heading: visitor.nav?.site,
    ...showroom?.state()
  })
  function changed() {
    if(lens!=='cab'&&show.state().cutaway){show.section();renderer.shadowMap.needsUpdate=true}
    dirty = 1
    emit({type: 'view', ...state()})
  }
  function ori() {
    const fit = clamp(1.32 / (width / height), 1, 2.323)
    return {
      x: -0.72,
      z: -0.186,
      y: 1.82,
      dist: 34.17 * fit,
      yaw: width / height < 1 ? -0.135 : -0.157,
      pitch: 0.684
    }
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    width = w
    height = h
    camera.aspect = w / h
    if(projector){
       const screen=innerWidth/innerHeight
       camera.fov=projector.edge||screen<.61?40:screen<.94?44:innerHeight<585?55:innerHeight<760?51.4:49.8
    }
    camera.updateProjectionMatrix()
    const max = low ? 1350000 : 2650000
    renderer.setPixelRatio(
      Math.max(0.64, Math.min(devicePixelRatio || 1, 1.62, Math.sqrt(max / (w * h))) * medium)
    )
    renderer.setSize(w, h, false)
    if (lens === 'pan') {
      Object.assign(dest, ori())
      Object.assign(loc, dest)
    }
    if(lens==='drift'&&air.receipt){
      dest.dist=air.distance(width,height)
      loc.dist=dest.dist
    }
    if(lens==='studio'&&house.opened)Object.assign(dest,house.camera(width,height))
    if(lens==='quayhouse'&&w){const cam=shoreline.camera(focus,width,height);if(cam)Object.assign(dest,cam)}
    if(lens==='cab')Object.assign(dest,railShot())
    if(lens==='happening')Object.assign(dest,show.camera(focus,width,height))
    if(lens==='window')Object.assign(dest,shopfronts.camera(focus,width,height))
    if(lens==='plant')Object.assign(dest,herbs.camera(focus,width,height))
    if(lens==='vane')Object.assign(dest,roof.camera(width,height))
    if(lens==='keepsake')Object.assign(dest,keeps.camera(focus,width,height))
    if (lens === 'yard') {
      Object.assign(dest, yardView())
      Object.assign(loc, dest)
    }
    if (memory) {
      Object.assign(dest, memory.camera(width, height))
      Object.assign(loc, dest)
    }
    dirty = 1
    wakeCanvas()
  }
  const obs = new ResizeObserver(size)
  obs.observe(canvas)
  function reenact(c) {
    if(ride||evening.record||lens==='studio'||lens==='quayhouse'||lens==='drift')view()
    show.exit()
    freight = 0
    if (showroom) exitRoom()
    if (memory) memory.dispose()
    clearKeys()
    visitor.nav = null
    goal.visible = false
    traveler.root.visible = false
    memory = stageMemory(scene, c, t)
    if (!memory) return view()
    lens = 'memory'
    focus = memory.event.place
    hudOff = false
    spin = false
    people.section.visible = false
    life.stage(false)
    refreshTown.stage(false)
    Object.assign(dest, memory.camera(width, height))
    Object.assign(loc, dest)
    if (!reduced) {
      loc.dist *= 1.104
      loc.pitch += 0.066
    }
    for (const el of markers.values()) el.hidden = true
    setLight()
    renderer.shadowMap.needsUpdate = true
    changed()
  }
  function yardView() {
    return {
      x: patio.x,
      y: patio.y + 0.666,
      z: patio.z + 0.285,
      dist: Math.max(editing ? 9.9 : 9.172, ((editing ? 11.84 : 11.3) * height) / width),
      pitch: editing ? 1.009 : 0.528,
      yaw: editing ? 0.001 : -0.24
    }
  }
  function railShot(){
    const inside=show.state().cutaway
    const wide=clamp(((inside?1.19:1.021)*height)/width,1,4.1)
    return {dist:(inside?5.514:8.242)*wide,pitch:inside?.811:.431}
  }
  let pairDistance=null,manualZoom=false,settleYaw=null
  function view(next = 'pan', n = 0) {
    if(ride){ride=null;cut=true;renderer.shadowMap.needsUpdate=true}
    if(next!=='happening')show.exit()
    if(next==='cab'||lens==='cab'||show.state().cutaway){
      show.section(next==='cab'&&show.state().cutaway&&lens==='cab'?+n===1?1:0:-1)
      cut=true;renderer.shadowMap.needsUpdate=true
    }
    if(lens==='vane'&&next!=='vane'){roof.mode(null);cut=true}
    const priorLetter=lens==='drift'
    if(next!=='drift')air.close()
    const priorScene=lens==='quayhouse'||lens==='studio'
    if(priorScene){shoreline.close();house.close();cut=true;renderer.shadowMap.needsUpdate=true}
    if(evening.record&&next!=='flight'){
       evening.end()
       evening.sync(w,run)
       setLight()
       renderer.shadowMap.needsUpdate=true
    }
    if (!tracked) {
      freight = 0
      pace = 1
    }
    if (lens === 'yard' && next !== 'yard') {
      editing = false
      yard.display(plot)
      renderer.shadowMap.needsUpdate = true
    }
    if (next === 'yard') Object.assign(dest, yardView())
    if (memory) {
      memory.dispose()
      memory = null
      people.section.visible = true
      life.stage(true)
      refreshTown.stage(true)
      setLight()
      renderer.shadowMap.needsUpdate = true
    }
    if (showroom) exitRoom()
    if(w&&(lens==='happening'||next==='happening'))setLight()
    settleYaw=null
    lens = next
    pairDistance=null;manualZoom=false
    spin = false
    focus = null
    visitor.nav = null
    halt(visitor)
    goal.visible = false
    if (next === 'pan') Object.assign(dest, ori())
    if (next === 'district') {
      if (!districts[n]) return view()
      focus = n
      const [x, z, y, dist, yaw, pitch] = districts[n].focus
      Object.assign(dest, {
        x,
        z,
        y,
        dist: dist * clamp((1.27 * height) / width, 1, 2.02),
        pitch,
        yaw: nearAngle(dest.yaw, yaw)
      })
    }
    if(travelling(next)){
       focus=+n===1?1:0
       manual=0
       Object.assign(dest,next==='cab'?railShot():{dist:width<560?13.598:10.196,pitch:next==='lift'?.297:.433})
       show.onBoard(next,focus,dest,0,true,true)
    }
    if(next==='happening'){
      if(!episodes[n])return view()
      focus=n
      Object.assign(dest,show.camera(n,width,height))
      cut=true
    }
    if(next==='flight'){
       const q=postInSky(w,n)
       if(!q)return view()
       evening.start(q,reduced)
       evening.sync(w,run)
       focus=q.id
       setLight();hudOff=false
       Object.assign(dest,evening.camera(width,height));cut=true
       renderer.shadowMap.needsUpdate=true
    }
    if(next==='quayhouse'||next==='studio'){
      const cam=(next==='studio'?house:shoreline).start(n,width,height,reduced)
      if(!cam)return view()
      focus=n;hudOff=false
      Object.assign(dest,cam,{yaw:nearAngle(dest.yaw,cam.yaw)})
      cut=true;renderer.shadowMap.needsUpdate=true
    }
    if(next==='drift'){
      const pos=air.start(w,n,width,height)
      if(!pos)return view()
      focus=n;hudOff=false
      Object.assign(dest,pos,{yaw:nearAngle(dest.yaw,pos.yaw)})
      cut=true;renderer.shadowMap.needsUpdate=true
    }
    if(priorScene||priorLetter||next==='quayhouse'||next==='studio'||next==='drift')setLight()
    if(next==='vane'){
      roof.mode(n?.roof?n:null)
      focus='home'
      const pose=roof.camera(width,height)
      Object.assign(dest,pose,{yaw:nearAngle(dest.yaw,pose.yaw)})
      cut=true
    }
    if(next==='keepsake'){
      const pose=keeps.camera(n,width,height)
      if(!pose)return customs[n]?view('site',customs[n].place):view()
      focus=n
      Object.assign(dest,pose,{yaw:nearAngle(dest.yaw,pose.yaw)})
      cut=true
    }
    if(next==='plant'){
      const pose=herbs.camera(n,width,height)
      if(!pose)return episodes[n]?view('look',episodes[n].point):view()
      focus=n
      Object.assign(dest,pose,{yaw:nearAngle(dest.yaw,pose.yaw)})
      cut=true
    }
    if(next==='window'){
      const pose=shopfronts.camera(n,width,height)
      if(!pose)return sites[n]?view('site',n):view()
      focus=n
      Object.assign(dest,pose,{yaw:nearAngle(dest.yaw,pose.yaw)})
      cut=true
    }
    if(next==='ride'){
       ride=ridealong(f.parks,n,t)
       if(!ride) return lookouts[n]?view('look',n):view()
       focus=n
       // Make sure the selected station is awake even if we boarded from
       // a distant part of the map. Its one real rig owns the clock.
       f.parks.distance({x:ride.model.item.x,z:ride.model.item.z,dist:22})
       hudOff=false;cut=true;renderer.shadowMap.needsUpdate=true
    }
    if(next==='look'){
       if(!lookouts[n]) return view()
       focus=n
       const [x,z,y,dist,yaw,pitch]=lookouts[n][4]
       Object.assign(dest,{x,z,y,dist:dist*clamp((1.09*height)/width,1,2.146),pitch,yaw:nearAngle(dest.yaw,yaw)})
    }
    if (next === 'atlas') {
      Object.assign(dest, {
        x: 0,
        z: -1.34,
        y: 2.24,
        dist: Math.min(573,Math.max(266, (231 * height) / width)),
        pitch: 1.412,
        yaw: nearAngle(dest.yaw, 0)
      })
    }
    if (next === 'follow') {
      watch = +n
      manual = 0
      const o = cast.get(watch)
      if (!o) return view()
      Object.assign(dest, {
        dist: width < 560 ? 7.132 : freight ? 7.517 : 6.468,
        pitch: freight ? 0.531 : 0.405,
        yaw: nearAngle(dest.yaw, aimOf(o.at) + (o.at === 'oven' ? 0.28 : 0.14))
      })
      greet(o,t,1.43)
    }
    if (next === 'site') {
      focus = n
      if (!sites[n]) return view()
      const [x, z, r, , , h] = sites[n]
      const [dx, dz] = paths[n]
      const fieldAngle =
        {
          inn: -0.35,
          tea: 0.513,
          boats: 0.312,
          mill: -0.199,
          tower: -0.192,
          beacon: 0.351,
          ranch: -0.022,
          loom: -0.144
        }[n] ?? 0.17
      const high = h > 6,
        ratio = clamp((0.925 * height) / width, 1, 1.794)
      Object.assign(dest, {
        x: mix(x, dx, 0.753),
        z: mix(z, dz, 0.753),
        y: land(x, z) + (high ? h * 0.403 : 1.818),
        dist: Math.max((width < 600 ? 13.77 : 12.2) + Math.max(0, h - 5) * 1.193, ratio * 11.34),
        pitch: high ? 0.431 : n === 'stage' ? 0.382 : 0.518,
        yaw: nearAngle(dest.yaw, r + fieldAngle)
      })
    }
    if (next === 'bridge') {
      Object.assign(dest, {
        x: 1.437,
        z: 8.739,
        y: 2.62,
        dist: width < 600 ? Math.min(27.4, (12.23 * height) / width) : 10.718,
        pitch: 0.224,
        yaw: nearAngle(dest.yaw, -0.09)
      })
    }
    if (next === 'walk') {
      const spots = [
        [visitor.x, visitor.z],
        ...Array.from({length: 20}, (_, i) => [
          visitor.x + 1.379 * Math.cos(i * 0.565),
          visitor.z + 1.375 * Math.sin(i * 0.565)
        ]),
        [-2.67, 8.465],
        [-2.73, 6.98]
      ]
      const p = exitAt(spots, visitor, life.line.people) || spots[0]
      if (canWalk(...p)) {
        visitor.x = p[0]
        visitor.z = p[1]
      } else {
        visitor.x = -2.67
        visitor.z = 8.465
      }
      Object.assign(dest, {dist: 6.26, pitch: 0.335, yaw: nearAngle(dest.yaw, 0.04)})
    }
    traveler.root.visible = next === 'walk'
    changed()
  }
  function navigate(end, site) {
    const v = visitor
    if (!end) return
    if (site && sites[site]) {
      const taken = [...cast.values()].filter(o => o.at === site && o.root.visible)
      const a = aimOf(site)
      for (const angle of [0, 0.49, -0.49, 0.97, -0.97, 1.55, -1.55, 2.04, -2.04]) {
        const pt = [end[0] + 1.56 * Math.sin(a + angle), end[1] + 1.56 * Math.cos(a + angle)]
        if (canWalk(...pt) && taken.every(o => Math.hypot(o.to[0] - pt[0], o.to[1] - pt[1]) > 1.08)) {
          end = pt
          break
        }
      }
    }
    if (!send(v, end, 0.193) || !v.route) {
      if (site && Math.hypot(v.x - end[0], v.z - end[1]) < 0.09) view(banks[site]?'quayhouse':lookouts[site]?'look':'site', site)
      else emit({type: 'note', text: '这里走不通。试试点一下附近的小路。'})
      return
    }
    settleYaw=null
    // Preserve the side the visitor chose. Starting towards the viewer
    // should read as a dolly back, never a mandatory orbit around a hat.
    const ahead=v.route.read(Math.min(v.route.len,2.76))
    const bearing=Math.atan2(ahead[0]-v.x,ahead[1]-v.z)
    const reverse=Math.abs(nearAngle(dest.yaw,bearing)-dest.yaw)<1.56
    const bias=clamp(nearAngle(bearing,dest.yaw)-bearing,-.388,.388)
    v.nav = {site,reverse,bias,start:dest.yaw,paused:false,slew:0}
    goal.position.set(end[0], floor(...end), end[1])
    changed()
  }
  function move(direction, amount) {
    const dx = Math.sin(direction) * amount,
      dz = Math.cos(direction) * amount
    if (lens === 'walk') {
      const v = visitor
      const here = [v.x, v.z]
      if (v.nav) {
        v.nav = null
        halt(v)
        changed()
      }
      const free = (x, z) =>
        clearWay(here, [x, z]) && !blocked(show.line,x,z) &&
        life.line.people.concat(f.parks?.guests.bodies||[]).every(b => {
          if (b.hidden || b === v) return true
          // Test the whole segment, even for a long Shift+walk frame.
          const a = b.x-v.x, c = b.z-v.z, u=x-v.x, q=z-v.z
          const k = clamp((a*u+c*q)/(u*u+q*q||1))
          return (a-k*u)**2+(c-k*q)**2 >= Math.min(personalSpace**2,a*a+c*c)-1e-7
        })
      if (free(v.x + dx, v.z + dz)) {
        v.x += dx
        v.z += dz
      } else if (free(v.x + dx, v.z)) v.x += dx
      else if (free(v.x, v.z + dz)) v.z += dz
      const travel = Math.hypot(here[0] - v.x, here[1] - v.z)
      v.step += travel * 5.471
      v.distance += travel
      v.gait = travel > 0.002 ? 1 : 0
      v.speed = 2.58 * v.gait
      v.a = nearAngle(v.a, direction)
    } else {
      if(lens==='happening'){
        dest.x=clamp(dest.x+dx,-bounds,bounds)
        dest.z=clamp(dest.z+dz,-bounds,bounds)
        dirty=1
        return
      }
      if (lens !== 'free') {
        view('free')
        Object.assign(dest, loc)
      }
      dest.x = clamp(dest.x + dx, -bounds, bounds)
      dest.z = clamp(dest.z + dz, -bounds, bounds)
      dest.y = Math.max(1.4, floor(dest.x, dest.z) + 0.641)
    }
    dirty = 1
  }
  function zoomBy(amount) {
    if(ride){ride.zoom(amount);dirty=1;return}
    if(lens==='follow'){manualZoom=true;pairDistance=null}
    dest.dist = clamp(
      dest.dist * amount,
      lens === 'walk' ? 2.63 : lens==='vane'?1.82:3.34,
      lens === 'walk' ? 11.63 : lens==='vane'?Math.max(8.1,1.53*roof.camera(width,height).dist):Math.min(573,Math.max(266,(231*height)/width))
    )
    if (lens === 'pan') {
      lens = 'free'
      changed()
    }
    dirty = 1
  }
  function adjust(dx, dy, pan) {
    if(ride){ride.adjust(dx,dy);spin=false;dirty=1;return}
    if (!memory && lens !== 'yard' && (pan || (lens === 'free' && keys.has('ShiftLeft'))) && lens !== 'walk') {
      const k = (loc.dist / height) * 0.79
      move(loc.yaw + pi / 2, -dx * k)
      move(loc.yaw, -dy * k)
    } else {
      if (lens === 'follow'||travelling(lens)) manual = t + 6.3
      dest.yaw -= dx * 0.0067
      dest.pitch = clamp(dest.pitch + dy * 0.0052, 0.055, 1.435)
      if (lens === 'pan') {
        lens = 'free'
        changed()
      }
    }
    spin = false
    dirty = 1
  }
  // The actor is only a boot away from the ground. A line clear at
  // eye level can still put the lower half of the figure under a hill.
  // Look two short steps down the path, measure the clear tangent from
  // the shoes, then raise the camera on its arc, without changing zoom.
  let ridge=0,crowdLift=0
  // Lift over a nearer hat instead of cutting a bystander in half. Measure
  // the line to the face, not to the feet. A wide shoulder on the curve
  // starts lifting before the two silhouettes overlap, then settles slowly.
  function hats(target,s,c,d,dist){
    const a=target.position,y=a.y+target.scale.y*.999
    let need=0
    for(const actor of cast.values()){
      const t=actor.root,p=t.position
      if(t===target||!t.visible||t.scale.y<.412)continue
      const x=p.x-a.x,z=p.z-a.z
      const front=x*s+z*c
      if(front<.38||front>Math.min(4.9,dist))continue
      const across=Math.abs(x*c-z*s)
      if(across>1.294)continue
      const hat=p.y+1.773*t.scale.y
      const slope=(hat-y)/Math.max(.886,front)
      const line=Math.atan(slope)-Math.asin(clamp((loc.y-y)/(d*Math.hypot(1,slope)),-.7,.7))
      const overlap=(1-smooth(.252,1.176,across))*smooth(.38,.948,front)
      need=Math.max(need,(line+.057-loc.pitch)*overlap)
    }
    return clamp(need,0,.409)
  }
  function clearPitch(target,dt,jump){
    if(!target?.visible||loc.dist>18||loc.pitch>=1.04){ridge=0;crowdLift=0;return loc.pitch}
    const s=Math.sin(loc.yaw),c=Math.cos(loc.yaw),d=loc.dist
    const rail=visitor.nav&&target===traveler.root&&visitor.route
    const dist=Math.min(d*Math.cos(loc.pitch),6.95)
    const path=target.position
    let need=0
    for(let j=0;j<=(rail?2:0);j++){
      const pos=j&&rail.read(Math.min(rail.len,visitor.progress+.51*j))
      const x=j?pos[0]:path.x,z=j?pos[1]:path.z
      const y=j?floor(x,z)+.016:path.y
      const rise=clamp(loc.y-path.y,.26,1.4)/d
      let slope=0
      for(let i=.87;i<=dist;i+=.36){
        const px=x+s*i,pz=z+c*i
        const h=Math.max(floor(px,pz),floor(px+c*.26,pz-s*.26),floor(px-c*.26,pz+s*.26))
        slope=Math.max(slope,(h+.186-y)/i)
      }
      const theta=Math.atan(slope)-Math.asin(rise/Math.hypot(1,slope))
      need=Math.max(need,(theta+.027-loc.pitch)*(1-.086*j))
    }
    need=clamp(need,0,Math.min(.49,1.04-loc.pitch))
    if(jump)ridge=need
    else ridge+=clamp((need-ridge)*(1-Math.exp(-dt*(need>ridge?7.42:3.37))),-.43*dt,.602*dt)
    const lift=hats(target,s,c,d,dist)
    if(jump)crowdLift=lift
    else crowdLift+=clamp((lift-crowdLift)*(1-Math.exp(-dt*(lift>crowdLift?6:2.2))),-.273*dt,.396*dt)
    return Math.min(1.04,loc.pitch+Math.max(ridge,crowdLift))
  }
  function updateView(dt) {
    const v = visitor
    const axis = (p, q) => (keys.has(p) ? 1 : 0) - (keys.has(q) ? 1 : 0)
    const h = axis('KeyD', 'KeyA') || axis('ArrowRight', 'ArrowLeft')
    const j = axis('KeyS', 'KeyW') || axis('ArrowDown', 'ArrowUp')
    const turn = axis('KeyQ', 'KeyE')
    if(ride&&(h||j||turn))adjust(-(h+turn)*dt*183,j*dt*169,false)
    if (!ride&&!memory && lens !== 'yard' && (h || j)) {
      move(
        dest.yaw + Math.atan2(h, j),
        dt * (lens === 'walk' ? 2.58 : Math.max(2, loc.dist * 0.41)) * (keys.has('ShiftLeft') ? 1.6 : 1)
      )
    }
    if (!ride&&(spin || turn)) dest.yaw += dt * (turn ? turn * 1.43 : 0.117)
    if (lens === 'walk') {
      let walking = h || j
      if (walking || dragging || turn || reduced || spin) settleYaw=null
      if (settleYaw!=null) {
        const diff=nearAngle(dest.yaw,settleYaw)-dest.yaw
        dest.yaw+=clamp(diff*(1-Math.exp(-2.68*dt)),-.863*dt,.863*dt)
        if (Math.abs(diff)<.001) settleYaw=null
      }
      if (v.nav) {
        const nav = v.nav
        if(dragging||turn||spin)nav.paused=true
        for (let left = dt; left > 0.0001 && v.route; left -= 1 / 30)
          stride(v,Math.min(left,1/30),life.line.people,1,show.line)
        if (nav.site && !nav.paused && !reduced) {
          const a = v.route?.read(Math.max(0,v.progress-.88))
          const b = v.route?.read(Math.min(v.route.len,v.progress+2.86))
          const bearing=b?Math.atan2(b[0]-a[0],b[1]-a[1]):v.a
          // Keep a loose three-quarter view when approaching the lens.
          const face=nav.reverse
            ? mix(nav.start,nearAngle(nav.start,bearing+nav.bias),.365)
            : nearAngle(dest.yaw,bearing+pi)
          const arrival = nearAngle(face, aimOf(nav.site) + 0.14)
          const ready = 1 - smooth(.28, 6.45, v.route ? v.route.len - v.progress : 0)
          const wish=nearAngle(dest.yaw,mix(face,arrival,ready))
          const speed=clamp((wish-dest.yaw)*2.68,-.863,.863)
          nav.slew+=clamp(speed-nav.slew,-2.644*dt,2.644*dt)
          dest.yaw+=nav.slew*dt
        }
        dirty = 1
        walking = true
        if (!v.route) {
          v.nav = null
          if (nav.site && !nav.paused && !reduced) settleYaw=aimOf(nav.site)+.14
          if(banks[nav.site])emit({type:'note',text:'到了 · '+banks[nav.site].name})
          if(lookouts[nav.site])emit({type:'note',text:'到了 · '+lookouts[nav.site][1]})
          changed()
        }
      }
      if (!walking) {
        v.speed = 0
        v.gait = 0
      }
      goal.visible = !!v.nav && !hudOff
      goal.scale.setScalar(1 + 0.114 * Math.cos(t * 5))
      traveler.root.position.set(v.x, floor(v.x, v.z) + 0.028, v.z)
      traveler.root.rotation.y = mix(
        traveler.root.rotation.y,
        nearAngle(traveler.root.rotation.y, v.a),
        1 - Math.exp(-dt * 12)
      )
      pose(traveler, t, !!walking, 'walk')
      Object.assign(dest, {x: v.x, y: traveler.root.position.y + 1.011, z: v.z})
      const site = Object.keys(paths)
        .filter(k => sites[k])
        .sort(
          (a, b) =>
            Math.hypot(v.x - paths[a][0], v.z - paths[a][1]) - Math.hypot(v.x - paths[b][0], v.z - paths[b][1])
        )[0]
      const key = Math.hypot(v.x - paths[site][0], v.z - paths[site][1]) < 3.4 ? site :
          bankKeys.find(k=>w.estates?.lands[k]?.phase>=2&&Math.hypot(banks[k].x-v.x,banks[k].z-v.z)<banks[k].size*5.4)||
          Object.keys(lookouts).find(k=>Math.hypot(lookouts[k][2]-v.x,lookouts[k][3]-v.z)<3.255)||null
      if (focus !== key) {
        focus = key
        changed()
      }
    }
    if(travelling(lens)) show.onBoard(lens,focus,dest,dt,!reduced&&!dragging&&!turn&&!spin&&manual<t)
    const o = cast.get(watch)
    if (lens === 'follow' && o) {
      const p = o.root.position
      const asleep = o.body?.hidden
      if (asleep) {
        const [x, z, r, , , h] = sites[o.at],
          [u, v] = paths[o.at]
        Object.assign(dest, {
          x: mix(x, u, 0.672),
          z: mix(z, v, 0.672),
          y: floor(x, z) + 1.65,
          dist: Math.max(h + 5.48, 10.72),
          pitch: 0.496,
          yaw: nearAngle(dest.yaw, r + 0.213)
        })
      } else {
        if (o.inside) {
          dest.dist = 6.68
          dest.pitch = 0.471
        }
        Object.assign(dest, {x: p.x, y: p.y + 0.949, z: p.z})
      }
      o.inside = asleep
      const auto = !asleep && !reduced && !still && !dragging && !turn && !spin && manual < t
      if (auto && o.body?.route && o.body.gait > 0.32) {
        const b = o.body,
          v = b.route.read(b.progress + 1.79)
        const yaw = nearAngle(dest.yaw, Math.atan2(v[0] - b.x, v[1] - b.z) + pi + 0.387)
        dest.yaw += clamp(yaw - dest.yaw, -1.06, 1.06) * Math.min(dt * 1.441, 0.166)
      }
      if (auto && o.body) {
        const a = o.body
        const partner = !a.route && o.encounter && cast.get(o.encounter.who)?.body
        if(!manualZoom&&o.i<12){
          const d=partner&&!partner.hidden&&!partner.route?Math.hypot(partner.x-a.x,partner.z-a.z):Infinity
          if(d<2.55){
            pairDistance??=dest.dist
            const wish=Math.max(pairDistance,Math.min(14.2,(d+2.079)*height/width/0.731))
            dest.dist=mix(dest.dist,wish,1-Math.exp(-dt*3))
          }else if(pairDistance!=null){
            dest.dist=pairDistance
            pairDistance=null
          }
        }
        if (partner && !partner.hidden && !partner.route) {
          const dx=partner.x-a.x,dz=partner.z-a.z,d=Math.hypot(dx,dz)
          if (d>.65 && d<2.55) {
            const blend=1-smooth(1.96,2.55,d)
            dest.x+=dx*.5*blend
            dest.z+=dz*.5*blend
            const side=Math.atan2(-dz,dx)
            const face=Math.cos(side-aimOf(o.at))<0?side+pi:side
            const turn=nearAngle(dest.yaw,face)-dest.yaw
            dest.yaw+=clamp(turn,-1.17,1.17)*Math.min(dt*1.75,.159)*blend
          }
        }
        let count = 0
        for (const b of life.line.people)
          if (b !== a && !b.hidden && (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < 7.36) count++
        const up = Math.min(0.321, count * 0.083),
          pick = freight ? 0.462 : 0.36
        dest.pitch = mix(dest.pitch, pick + up, 1 - Math.exp(-dt * 2.071))
        if (!a.route && o.p?.mode && ['work', 'unload', 'queue', 'watch'].includes(o.p.mode)) {
          const face = aimOf(o.at),
            azimuth = a.a - Math.PI
          const side = Math.sin(azimuth - face) < 0 ? 1 : -1
          const yaw = nearAngle(dest.yaw, face + (o.p.mode === 'watch' ? 0.13 : side * 0.793))
          dest.yaw += clamp(yaw - dest.yaw, -1.139, 1.139) * Math.min(dt * 1.478, 0.154)
        }
      }
    }
    if(lens==='flight'&&evening.record){
      const jump=evening.cut
      const state=evening.info()
      if(jump||(!state.held&&!state.done)){
        const shot=evening.camera(width,height)
        Object.assign(dest,shot,{yaw:nearAngle(dest.yaw,shot.yaw)})
        if(jump){cut=true;renderer.shadowMap.needsUpdate=true}
      }
    }
    if (dolly && !projector?.held && !dragging && !reduced && ['pan', 'site', 'district', 'bridge','look','quayhouse','studio'].includes(lens))
      dest.yaw += dt * dolly
    if (ride) {
      const pose=ride.camera(width,height,dt,reduced||cut)
      Object.assign(dest,pose,{yaw:nearAngle(dest.yaw,pose.yaw)})
    }
    const zoom=1/(ride?.magnify||1)
    if (Math.abs(camera.zoom-zoom)>.00001){camera.zoom=zoom;camera.updateProjectionMatrix()}
    const amount =
      ride || reduced || cut ? 1 : 1 - Math.exp(-dt * (dragging ? 32 : lens === 'follow' || lens === 'walk' ? 10 : 6))
    for (const k of Object.keys(loc)) loc[k] = mix(loc[k], dest[k], amount)
    // A time lag on the pivot pushed the lead bumper out of portrait
    // frames. The angular damping is retained. The hinge follows the body.
    if(lens==='cab')Object.assign(loc,{x:dest.x,y:dest.y,z:dest.z})
    const walkingActor=lens==='walk'?traveler.root:lens==='follow'?o?.root:null
    const sideCard=lens==='vane'&&(width>=552&&width/height>=1.04)
    const paperX=sideCard?Math.min(199,Math.max(160,width*.15)):0
    const paperY=lens==='vane'&&!sideCard?Math.min(height*.15,129):0
    const span=2*Math.tan(camera.fov*pi/360)/height
    const pitch=lens==='vane'?roof.pitch(loc.yaw,loc.pitch,paperX*span,paperY*span)
      :clearPitch(walkingActor,dt,cut||reduced)
    cut = false
    const center = V(loc.x, loc.y, loc.z)
    if (f.sun.target.position.distanceToSquared(center) > 12) {
      // The ground atlas shifts in whole light-space texels. Panning or
      // following a resident must not make every roof edge shimmer.
      const target=f.sun.target.position,shadow=f.sun.shadow
      const delta=center.clone().sub(target)
      const axis=f.sun.position.clone().sub(target).normalize()
      const ux=V(0,1,0).cross(axis).normalize(),uy=axis.clone().cross(ux)
      const pitch=(shadow.camera.right-shadow.camera.left)/shadow.mapSize.x
      for(const d of [ux,uy]){
        const a=d.dot(delta)
        delta.addScaledVector(d,Math.round(a/pitch)*pitch-a)
      }
      f.sun.position.add(delta)
      target.add(delta)
      renderer.shadowMap.needsUpdate = true
    }
    f.dust.position.set(loc.x, Math.max(0, loc.y - 1.9), loc.z)
    const dir = V(
      Math.sin(loc.yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(loc.yaw) * Math.cos(pitch)
    )
    // Shift in the image plane so the sign stays clear of the open page,
    // even when guests drag the orbit or switch to a phone.
    if(lens==='vane'&&!hudOff){
      const x=paperX*loc.dist
      const y=paperY*loc.dist
      center.x+=span*(x*Math.cos(loc.yaw)+y*Math.sin(loc.yaw)*Math.sin(pitch))
      center.z+=span*(-x*Math.sin(loc.yaw)+y*Math.cos(loc.yaw)*Math.sin(pitch))
      center.y-=span*y*Math.cos(pitch)
    }
    camera.position.copy(center).addScaledVector(dir, loc.dist)
    // Keep the camera above the rising road behind the walker.
    if (loc.dist < 23 && (lens === 'follow' || lens === 'walk' || lens === 'site')) {
      let extra = 0
      for (let i = 2; i <= 10; i++) {
        const p = i * 0.1,
          l = loc.dist * p
        const high = floor(loc.x + l * dir.x, loc.z + l * dir.z) + 0.311
        extra = Math.max(extra, (high - loc.y - l * dir.y) / p)
      }
      camera.position.y += extra
      if (extra) dir.copy(camera.position).sub(center).normalize()
    }
    f.sky.position.copy(camera.position)
    const clip=Math.max(.071,loc.dist/234);if(camera.near!==clip){camera.near=clip;camera.updateProjectionMatrix()}
    countryDistance(f,loc)
    f.parks?.distance(loc)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    const onRail=lens==='cab'
    const walkingView=onRail||lens==='walk'||lens==='follow'||!!ride
    const atDoor=lens==='site'
    const sight=lensFX.sight, layering=(walkingView||atDoor)&&!memory
    const starTurn=onRail||ride||atDoor?null:lens==='walk'?traveler.root:o?.root
    const aim=starTurn?.visible?starTurn.position.clone():center.clone()
    if (starTurn?.visible) aim.y+=.91
    sight.point(layering&&!ride?.panorama?scene:null,camera,aim,!!walkingActor,onRail)
    if(layering&&f.country.plain.g.visible&&(onRail||walkingActor)&&loc.x< -14&&loc.z>16){
      for(const cluster of f.country.plain.scenery)sight.add(cluster,.03)
    }
    if(ride)ride.frame(sight,loc.dist)
    if(onRail&&layering)f.depot.frame(sight,loc,dir)
    // Only the movable contents of the courtyard can stand in front of a
    // passer-by. Keep the paving and the playable grid on the ground.
    if(layering&&yard.root.visible){
      const d=camera.position.distanceTo(yard.root.position)
      if(d<loc.dist+6.3)sight.add(yard.props,d-4.812)
    }
    if (layering) for (const portal of f.portals||[]) {
      if (Math.hypot(loc.x-portal.x,loc.z-portal.z)<loc.dist+portal.d+3) sight.add(portal.model,Math.hypot(camera.position.x-portal.x,camera.position.z-portal.z)-portal.d)
    }
    for (const g of f.float)
      if (g.userData.airship||g.userData.skyGarden) {
        const d = g.position.clone().sub(center),
          v = d.dot(dir)
        g.visible = layering || !(v > 1 && v < loc.dist + 2 && d.lengthSq() - v * v < Math.pow((g.userData.skyGarden?6.3:3.4) + v * 0.643, 2))
        if (layering && v> -8 && v<loc.dist+9) sight.add(g,loc.dist-v-3)
      }
    scene.fog.density = (f.baseFog || 0.005) * mix(1, 0.292, smooth(55, 126, loc.dist))
    f.water.uniforms.wide.value = smooth(57, 144, loc.dist)
    // Portrait cameras back up for the whole diorama. Cull along
    // the actual viewing corridor even when the camera is beyond the port.
    const dock=lens==='quayhouse',nearDock=lens==='walk'&&banks[focus]||lens==='follow'&&banks[o?.at]
    const unobstructed=dock||lens==='studio'||lens==='drift'
    // Remove an intervening roof only when the point of interest is behind it.
    // Keeping the world intact allows the user to circle back to any side.
    for (const [k, [x, z, a, b, d, h]] of Object.entries(sites)) {
      const model = f.houses[k]
      const u = x - loc.x,
        v = z - loc.z,
        l = dir.x * dir.x + dir.z * dir.z
      const at = (u * dir.x + v * dir.z) / l,
        perp = Math.abs(u * dir.z - v * dir.x) / Math.sqrt(l)
      const projected = Math.abs(Math.cos(loc.yaw - a)) * b + Math.abs(Math.sin(loc.yaw - a)) * d
      const room = unobstructed?2.514:nearDock?1.466:lens==='follow'&&o?.encounter?1.351:lens === 'site' ? 1.007 : freight ? 0.694 : 0.442
      const cut = !layering &&
        (unobstructed||loc.dist < (lens === 'site' ? 22 : 16)) &&
        (!['site','window','vane'].includes(lens) || k !== focus) &&
        at > 1.046 &&
        at < loc.dist + 2.477 &&
        perp < projected + room &&
        loc.y + Math.max(0, at - d - 1.577) * dir.y < land(x, z) + h + 0.261
      if (model.visible === cut) {
        model.visible = !cut
        renderer.shadowMap.needsUpdate = true
      }
      if(atDoor&&layering&&k!==focus){
        const edge=Math.min(22-loc.dist,at-1.046,loc.dist+2.477-at,projected+room-perp,
          land(x,z)+h+.261-loc.y-Math.max(0,at-d-1.577)*dir.y)
        sight.curtain(model,loc.dist-at,smooth(-.75,.046,edge))
      }
      if (layering && !atDoor && at>-(b+d+3) && u*u+v*v<(loc.dist+b+d+4)**2) sight.add(model,Math.hypot(camera.position.x-x,camera.position.z-z)-Math.hypot(b,d))
    }
    for (const {model, x, z, y, h, d} of f.cuts) {
      // The depot has a continuous depth fade during the entire ride.
      // A second visibility decision at the door can flash a solid roof.
      if(onRail&&layering&&model.userData.railCanopy){
        if(!model.visible){model.visible=true;renderer.shadowMap.needsUpdate=true}
        continue
      }
      const u = x - loc.x,
        v = z - loc.z,
        l = dir.x * dir.x + dir.z * dir.z
      const at = (u * dir.x + v * dir.z) / l,
        perp = Math.abs(u * dir.z - v * dir.x) / Math.sqrt(l)
      const cut = !layering &&
        (unobstructed||loc.dist < (lens === 'happening' ? 48 : lens === 'look' ? 29.21 : lens === 'site' ? 20.921 : 13.56)) &&
        at > 0.17 &&
        at < loc.dist + d &&
        perp < d + (unobstructed?1.82:nearDock?1.385:lens==='happening'?2.754:lens==='look'?1.42:lens === 'bridge' ? 3.49 : lens==='follow'&&o?.encounter?1.346:lens === 'site' ? 0.989 : 0.562) &&
        loc.y + Math.max(0, at - d - 0.819) * dir.y < y + h + 0.366
      if (model.visible === cut) {
        model.visible = !cut
        renderer.shadowMap.needsUpdate = true
      }
      if(atDoor&&layering){
        const edge=Math.min(20.921-loc.dist,at-.17,loc.dist+d-at,d+.989-perp,
          y+h+.366-loc.y-Math.max(0,at-d-.819)*dir.y)
        sight.curtain(model,loc.dist-at,smooth(-.44,.023,edge))
      }
      if (layering && !atDoor && model!==ride?.model.base && at>-(d+3) && u*u+v*v<(loc.dist+d+4)**2) sight.add(model,Math.hypot(camera.position.x-x,camera.position.z-z)-d)
    }
    ringNode.visible = !!o?.root.visible && ['follow', 'pan'].includes(lens) && !hudOff
    if (o) ringNode.position.copy(o.root.position)
    highlight.scale.setScalar(0.677 + 0.026 * Math.sin(t * 2.8))
  }
  function paintLabels() {
    if (memory) return
    const cameraTo = V()
    for (const [key, el] of markers) {
      const idx = key.startsWith('p') && Number.isInteger(Number(key.slice(1))) ? +key.slice(1) : null
      const resident = idx == null ? null : cast.get(idx)
      const chosen = resident ? idx === watch && lens === 'pan' : false
      const show =
        !hudOff && lens!=='drift' && lens!=='studio' && lens!=='quayhouse' &&
        !showroom &&
        lens !== 'yard' &&
        (hover === key ||
          labeled ||
          chosen ||
          (!freight && lens === 'site' && resident?.at === focus && resident))
      if (!show || (resident && lens === 'follow' && idx === watch) || (idx == null && !f.houses[key]?.visible&&!lookouts[key])) {
        el.hidden = true
        continue
      }
      if (resident && lens === 'site' && hover !== key && !labeled) {
        const {x, z} = resident.root.position
        if (Math.hypot(x - paths[focus][0], z - paths[focus][1]) > 3.19) {
          el.hidden = true
          continue
        }
      }
      if (resident && !resident.root.visible && idx >= 20) {
        el.hidden = true
        continue
      }
      if (resident && !resident.root.visible) {
        if (!chosen) {
          el.hidden = true
          continue
        }
        const [x, z, , , , h] = sites[resident.at]|| (banks[resident.at]?[...gate(banks[resident.at]),0,0,0,2]:[...lookouts[resident.at].slice(2,4),0,0,0,2])
        cameraTo.set(x, land(x, z) + h + 0.28, z)
      } else if (resident) {
        cameraTo.copy(resident.root.position)
        cameraTo.y += 1.9
      } else if (lookouts[key]) {
        const m=f.focusPoints.find(p=>p.key===key)
        const [,,x,z]=lookouts[key]
        cameraTo.set(m?.x??x,m?m.y+m.r*.72:floor(x,z)+2,m?.z??z)
      } else {
        const [x, z, , , , h] = sites[key]
        cameraTo.set(x, land(x, z) + h - 0.399, z)
      }
      if (
        !chosen &&
        hover !== key &&
        (lens === 'atlas' ||
          cameraTo.distanceToSquared(V(loc.x, loc.y, loc.z)) > Math.pow(Math.min(19, loc.dist * 0.82), 2))
      ) {
        el.hidden = true
        continue
      }
      cameraTo.project(camera)
      el.hidden = cameraTo.z > 1 || cameraTo.z < 0 || Math.abs(cameraTo.x) > 0.948 || Math.abs(cameraTo.y) > 0.88
      if (!el.hidden) {
        const x = Math.round((1 + cameraTo.x) * width * 0.5),
          y = Math.round((1 - cameraTo.y) * height * 0.5)
        el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-100%)'
      }
    }
  }
  function hit(clientX, clientY, ground = false) {
    const r = canvas.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * 2 - 1,
      y = 1 - ((clientY - r.top) / r.height) * 2
    ray.setFromCamera({x, y}, camera)
    if(ride)return null
    if (lens === 'yard') return yard.hit(ray)
    if(lens==='studio'&&!ground)return house.inspect(ray)||'tenancy:'+String(focus).split('.')[0]
    if(lens==='quayhouse'&&!ground&&shoreline.acting)return 'deed:'+String(focus).split('.')[0]
    if (ground) {
      const p = V()
      for (let l = 0.2; l < 60; l += 0.12) {
        ray.ray.at(l, p)
        if (p.y <= floor(p.x, p.z)) return canWalk(p.x, p.z) ? [p.x, p.z] : null
      }
      return null
    }
    // First test the projected faces so clicking a paw doesn't require pixel aim.
    let result = null,
      nearest = Infinity
    for (const [i, o] of cast) {
      if (!o.root.visible) continue
      const center = o.root.position.clone().add(V(0, 0.94, 0)),
        q = center.clone().project(camera)
      const d = Math.hypot((q.x - x) * width * 0.5, (q.y - y) * height * 0.5)
      const radius = clamp((0.86 * height) / camera.position.distanceTo(center), 16, 200)
      if (q.z < 1 && d < radius && d < nearest) {
        nearest = d
        result = 'p' + i
      }
    }
    if (result) return result
    if(lens!=='happening'){
      const cargo=air.hit(ray.ray)
      if(cargo)return 'relic:'+cargo
      const site=shoreline.hit(ray)
      if(site&&lens==='quayhouse'&&String(focus).split('.')[0]===site)return 'deed:'+site
      if(site)return (lens==='walk'&&w.estates?.lands[site]?.phase>=2?'wanderLot:':'bank:')+site
      const sprig=herbs.hit(ray.ray)
      if(sprig)return lens==='plant'&&focus===sprig?'petal:'+w.gardens.plots[sprig].id:'plant:'+sprig
      const key=show.hit(ray.ray,lens==='walk')
      if(key)return key
    }
    const hits = ray.intersectObjects(
      Object.values(f.houses).filter(h => h.visible),
      true
    )
    for (const result of hits) {
      if (result.object.material?.transparent && result.object.material.map) continue
      let item = result.object
      while (item && !item.userData.ridge && !item.userData.keepsake && !item.userData.window && !item.userData.place && !item.userData.art) item = item.parent
      if(item?.userData.ridge&&item.visible)return lens==='vane'?'ridge:open':'vane:here'
      if(item?.userData.keepsake&&item.visible){
        const k=item.userData.keepsake
        if(keeps.at(k))return lens==='keepsake'&&focus===k?'corner:'+keeps.at(k):'keepsake:'+k
      }
      if (item?.userData.window && item.visible) return 'window:' + item.userData.window
      if (item?.userData.art) return 'art:' + item.userData.art
      if (item) return item.userData.place
    }
    return lens === 'walk' ? null : yard.hit(ray)
  }
  const pointer = e => ({x: e.clientX, y: e.clientY})
  let moved = 0,
    pinch,
    lastHover = 0
  function measure() {
    const [a, b] = [...fingers.values()]
    return b ? {d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5} : null
  }
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, pointer(e))
    moved = fingers.size > 1 ? 9 : 0
    pinch = measure()
    dragging = true
    canvas.classList.add('grip')
  })
  canvas.addEventListener('contextmenu', e => e.preventDefault())
  canvas.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId)
    if (!old) {
      if (!projector && performance.now() - lastHover > 112 && !hudOff) {
        lastHover = performance.now()
        hover = showroom ? showroom.picking(e.clientX, e.clientY, true) : hit(e.clientX, e.clientY)
        canvas.style.cursor = hover ? 'pointer' : lens === 'walk' ? 'crosshair' : 'grab'
        dirty = 1
      }
      return
    }
    const dx = e.clientX - old.x,
      dy = e.clientY - old.y
    fingers.set(e.pointerId, pointer(e))
    moved += Math.abs(dx) + Math.abs(dy)
    if (pinch && fingers.size > 1) {
      const now = measure()
      if (now.d > 6 && pinch.d > 6) showroom ? showroom.command('zoom', pinch.d / now.d) : zoomBy(pinch.d / now.d)
      if (!showroom) adjust(now.x - pinch.x, now.y - pinch.y, true)
      pinch = now
      return
    }
    if (moved > 3) {
      dirty = 1
      showroom ? showroom.drag(dx, dy) : adjust(dx, dy, e.buttons === 2 || e.shiftKey || e.buttons === 4)
    }
  })
  function release(e) {
    if (!fingers.has(e.pointerId)) return
    fingers.delete(e.pointerId)
    pinch = measure()
    dragging = !!fingers.size
    if (!dragging) canvas.classList.remove('grip')
    if (projector||moved > 6 || e.type !== 'pointerup' || e.button !== 0 || hudOff) return
    if (showroom) {
      dirty = 1
      return showroom.picking(e.clientX, e.clientY)
    }
    if (memory || lens==='happening') return
    const which = hit(e.clientX, e.clientY)
    if (which?.startsWith('yard:')) {
      emit({type: 'action', action: lens === 'yard' ? 'port:cell:' + which.slice(5) : 'port:yard'})
      return
    }
    if(which?.includes(':')) {
      emit({type: 'action', action: 'port:' + which})
      return
    }
    if (lens === 'walk' && sites[which] && focus !== which) {
      navigate(paths[which], which)
      return
    }
    if (which) {
      emit({type: 'pick', key: which})
      return
    }
    if (lens === 'walk') navigate(hit(e.clientX, e.clientY, true))
    else if (lens === 'site' || lens === 'follow') view()
  }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(k, release)
  canvas.addEventListener('pointerleave', () => {
    hover = ''
    dirty = 1
  })
  canvas.addEventListener(
    'wheel',
    e => {
      e.preventDefault()
      const z = Math.exp(clamp(e.deltaY * 0.0011, -0.417, 0.417))
      showroom ? showroom.command('zoom', z) : zoomBy(z)
    },
    {passive: false}
  )
  const clearKeys = () => {
    keys.clear()
    fingers.clear()
    dragging = false
  }
  window.addEventListener('blur', clearKeys)
  window.addEventListener('keyup', e => keys.delete(e.code))
  window.addEventListener('keydown', e => {
    if(projector)return
    if (
      !active ||
      busy ||
      e.target.closest('input,textarea,select,[contenteditable]') ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      document.querySelector('dialog[open]')
    )
      return
    if (lens === 'yard' && !hudOff && ['KeyR', 'KeyV', 'KeyF', 'Escape'].includes(e.code)) {
      e.preventDefault()
      emit({type: 'action', action: 'port:leaveYard'})
      return
    }
    if (memory) {
      if (e.target.closest('button,a') && e.code === 'Space') return
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault()
        if (!e.repeat)
          emit({type: 'action', action: 'port:chapter:' + (e.code === 'ArrowLeft' ? 'prev' : 'next')})
        return
      }
      if (['KeyV', 'KeyF', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) return
    }
    if (e.code === 'Space' && showroom?.key === 'pond' && !e.target.closest('button,a') && !e.repeat) {
      e.preventDefault()
      showroom.command('cast')
      return
    }
    if (e.code === 'Escape') {
      if (hudOff) {
        hudOff = false
        changed()
      } else if (showroom?.state().casting) showroom.command('uncast')
      else if (showroom?.state().picked) showroom.command('pick')
      else if(ride)view('look',focus)
      else if(lens==='happening')command('endTrial')
      else view()
      return
    }
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'KeyQ',
        'KeyE',
        'ShiftLeft',
        'ArrowRight',
        'ArrowLeft',
        'ArrowUp',
        'ArrowDown'
      ].includes(e.code)
    ) {
      keys.add(e.code)
      e.preventDefault()
    }
    if (e.repeat) return
    if (e.code === 'KeyF') view('follow', 0)
    if (e.code === 'KeyR') view()
    if (e.code === 'KeyH') {
      hudOff = !hudOff
      changed()
    }
    if (e.code === 'KeyV') view(lens === 'walk' ? 'pan' : 'walk')
  })
  function exitRoom() {
    if (showroom) showroom.dispose()
    showroom = null
    renderer.shadowMap.needsUpdate = true
    dirty = 1
  }
  function enterRoom(arg) {
    freight = 0
    if (!['home', 'garden', 'bell', 'starlit', 'pond', ...models].includes(arg)) return
    exitRoom()
    clearKeys()
    spin = false
    hudOff = false
    focus = null
    showroom = openPocket(renderer, arg, w, emit, t, changed, lensFX.draw)
    for (const node of markers.values()) node.hidden = true
    changed()
  }
  // Reading a sheet is common on a desk. Keep the last rendered frame as
  // its backdrop, then resume from that frame without integrating idle time.
  // Leave interactive camera previews and events running in other panels.
  const reader=document.getElementById('dialog')
  const reading=()=>reader?.open&&reader.matches('.dayCard,.pencilDialog,.chatDialog,.letterDialog,.windowBook,.storyDialog')
  let parked=false
  const watchReader=new MutationObserver(()=>{if(!reading())wakeCanvas()})
  function wakeCanvas(){
    if(!parked||!active)return
    watchReader.disconnect()
    parked=false
    last=performance.now()
    id=requestAnimationFrame(frame)
  }
  function frame(stamp) {
    if (!active || !w) return
    if(!dirty&&reading()){
      keys.clear()
      parked=true
      watchReader.observe(reader,{attributes:true,attributeFilter:['open','class']})
      return
    }
    id = requestAnimationFrame(frame)
    if (document.hidden) return
    const dialog = !!document.querySelector('dialog[open]')
    if (dialog) keys.clear()
    const cap = projector?.held&&!dirty&&!dragging?9:dialog
      ? 10
      : reduced && !dirty && !keys.size && !dragging
        ? 7
        : dragging || keys.size
          ? 60
          : fast
            ? 30
            : 60
    if (stamp - last < 1000 / cap - 1 && !dirty) return
    const frameTime = clamp((stamp - last) / 1000, 0.001, 0.12)
    // The read-only shore viewer can hold an exact moment. Orbit and zoom
    // continue in real time. The town has no projector or extra clock.
    const dt=projector?(projector.held?0:frameTime*projector.speed):frameTime
    if(projector)projector.elapsed+=dt
    last = stamp
    if (!reduced && (!still || memory || showroom)) t += dt
    if (showroom) {
      murmurs.hide()
      showroom.render(t, dt, keys, {width, height, reduced})
      dirty = 0
      return
    }
    if (memory) {
      f.parks?.guests.tick(0,life.line.people,loc,false,true)
      memory.update(t, reduced)
    }
    else {
      // A rehearsal has its own clock and trams. Keep the frozen live cast
      // off the rehearsal track and bring it back at the exact same spot.
      const showcase=show.rehearsing||!!evening.record||shoreline.acting||house.opened
      if(people.section.visible===showcase){
        people.section.visible=!showcase
        life.stage(!showcase)
        renderer.shadowMap.needsUpdate=true
      }
      const elapsed = still || showcase ? 0 : dt * (freight ? pace : 1)
      if (lens === 'walk') {
        if (life.line.people.at(-1) !== visitor) life.line.obstacle(visitor)
      } else if (life.line.people.length > cast.size) life.line.obstacle(null)
      f.parks?.guests.tick(still||dialog?0:dt,life.line.people,loc,!showcase,reduced,camera)
      const outdoors=life.line.people.filter(p=>p.x< -24&&p.z>26)
      show.tick(dt,w,outdoors,reduced,still||!!evening.record,dialog)
      life.update(t, elapsed, lens === 'follow' ? watch : null, reduced, show.line)
      people.update(
        t,
        elapsed,
        lens === 'follow' ? {actor: watch, yaw: loc.yaw} : null,
        timePlay,
        reduced,
        life.line.people,
        show.line
      )
      if (stamp - lastPulse > (freight ? 166 : 322)) {
        if (freight) track()
        emit({type: 'pulse'})
        lastPulse = stamp
      }
    }
    if (!reduced) animateWeather(f, t)
    for(const update of f.animated)update(t,dt)
    if(show.paint(memory))renderer.shadowMap.needsUpdate=true
    yard.animate(t, hudOff)
    refreshTown.turn(t)
    evening.update(dt,dialog||(!evening.record&&still),!!memory||show.rehearsing,reduced)
    const playhead=evening.info()
    shopfronts.update(playhead?.time??t,!!memory,camera.position)
    herbs.update(t,!!memory||!!playhead,camera.position)
    plate.update(t)
    roof.update(dialog||still?0:dt,reduced,!!memory||!!playhead||!!showroom||show.rehearsing||house.opened||shoreline.acting)
    house.update(dialog?0:dt,reduced)
    shoreline.update(dialog||still&&lens!=='quayhouse'?0:dt,!!memory||!!showroom,reduced)
    air.update(dialog||still&&lens!=='drift'?0:dt,!!memory||!!playhead||!!showroom||show.rehearsing||house.opened||shoreline.acting,reduced)
    keeps.update(t,!!memory||!!playhead,camera.position,people.actors)
    lamps.update(
      t,
      reduced || still ? 0 : dt,
      cast,
      lens === 'walk' ? visitor : null,
      memory ? {} : life.line.activity
    )
    harbor(w, t, reduced || still || memory ? 0 : dt, life.line.activity, life.line.people)
    updateView(projector?frameTime:dt)
    if(!memory&&people.section.visible)passing(cast,lens==='walk'?traveler:null)
    if (!reduced || dirty || keys.size || dragging||show.present?.trial||playhead&&!playhead.held) {
      sunlight.prepare()
      lensFX.draw(scene, camera, (ride&&!ride.panorama)||lens==='window'||lens==='plant'||lens==='drift'||lens==='quayhouse'||lens==='studio'||lens==='keepsake'||lens==='vane'||lens==='flight'||memory?.serial||memory?.event?.scenelet?loc.dist:0,lens==='studio'&&String(focus).includes('.fold'))
      paintLabels()
      if(lens==='follow'&&watch<12&&!memory&&!hudOff&&!dialog&&!still&&!reduced&&!dragging&&!freight&&loc.dist<(width<height?14.92:10))
        murmurs.draw(w,run,cast,watch,t,camera,width,height)
      else murmurs.hide()
    }
    dirty = 0
  }
  function sync(data, options) {
    const reset = run !== data.run
    const jumped = !!w && (data.town.tick < w.tick || data.town.tick - w.tick > 3)
    if (jumped && freight) {
      freight = 0
      pace = 1
    }
    const watched = lens==='happening' && !show.rehearsing && show.present?.token
    w = data.town
    if((reset||jumped)&&evening.record)evening.end()
    if(reset)show.reset(data.run)
    if(jumped)show.exit()
    show.align(w)
    run = data.run
    reduced = options.reduced
    timePlay = options.play ? Math.pow(options.speed, 0.5) : 1
    plot = w.tide.yard || options.baseYard
    if (lens !== 'yard' || reset) {
      yard.display(plot)
      yard.root.visible = !!plot
    }
    setLight()
    refreshTown(w, run)
    evening.sync(w,run)
    herbs.sync(w)
    keeps.sync(w)
    air.sync(w)
    plate.sync(w)
    roof.sync(w,reset||jumped)
    f.depot.sync(w)
    if(house.sync(w)===false)view()
    shoreline.sync(w)
    if(lens==='quayhouse'){
      const {r,row}=memoryFor(w,focus)
      if(!r||shoreline.acting&&!row)view()
       else if(String(focus).endsWith('.sail')){
          if(focus!==w.estates.passage?.from+'.sail')view()
          else{
            const cam=shoreline.camera(focus,width,height)
            if(cam){Object.assign(dest,cam,{yaw:nearAngle(dest.yaw,cam.yaw)});cut=true}
          }
       }
    }
    if(lens==='drift'&&(reset||!air.valid()))view()
    people.sync(w, t, reset || jumped || options.skip)
    life.sync(w, run, people.bodies, show.line)
    for (const [k, o] of people.actors) cast.set(k, o)
    if (memory) {
      refreshTown.stage(false)
      life.stage(false)
    }
    if (reset) {
      watch = 0
      view()
      Object.assign(loc, dest)
    } else if (showroom) showroom.update(w)
    else if(lens==='flight'&&!evening.record)view()
    else if(lens==='keepsake'&&!keeps.at(focus))view('site',customs[focus].place)
    else if(lens==='plant'&&!w.gardens?.plots[focus]?.bud)view('look',episodes[focus].point)
    else if(lens==='window'&&!w.windows?.displays[focus])view('site',focus)
    else if(watched && watched!==show.present?.token && episodes[focus])view('look',episodes[focus].point)
    else if (jumped||lens==='vane') changed()
    dirty = 1
    renderer.shadowMap.needsUpdate = true
    if (!active) {
      active = true
      size()
      last = performance.now()
      id = requestAnimationFrame(frame)
    }else wakeCanvas()
  }
  function hide() {
    murmurs.hide()
    parked=false
    watchReader.disconnect()
    if(lens==='happening'||lens==='flight')view()
    active = false
    cancelAnimationFrame(id)
    clearKeys()
    life.checkpoint()
  }
  function track() {
    if (freight < 0) {
      const a = life.line.index[-freight]
      if (!a) {
        freight = 0
        pace = 1
        changed()
        return
      }
      if (!a.parcel) {
        tracked = true
        if (lens !== 'follow' || watch !== a.id) view('follow', a.id)
        tracked = false
        return
      }
      freight = a.parcel.n
      changed()
    }
    const item = findBatch(life.publicState(), freight)
    if (!item) {
      freight = 0
      pace = 1
      changed()
      return
    }
    const leg = item.parcel.legs.at(-1)
    const id = leg && keyOf(role(leg.who))
    const counter = id && shops[id] && trays[id]
    const collecting =
      counter &&
      item.state === 'shelf' &&
      !item.rank &&
      life.line.book.orders.some(o => o.key === id && o.at - life.line.book.t < 2.1)
    if ((item.state === 'done' || collecting) && pace > 1) {
      pace = 1
      changed()
    }
    tracked = true
    if (item.owner != null) {
      if (lens !== 'follow' || watch !== item.owner) view('follow', item.owner)
    } else if (lens !== 'site' || focus !== item.place) {
      view('site', item.place)
      if (counter) {
        const [x, z, r] = sites[item.place]
        const [u, v] = counter.center
        Object.assign(dest, {
          x: mix(x, u, 0.943),
          z: mix(z, v, 1.07),
          y: floor(x, z) + 1.058,
          dist: width < 560 ? 5.1 : 5.38,
          pitch: item.place === 'stage' ? 0.512 : 0.342,
          yaw: nearAngle(dest.yaw, r + Math.sign(counter.x) * 0.288)
        })
      }
    }
    tracked = false
  }
  function command(key, arg) {
    if(key==='flight')return view('flight',arg)
    if(key==='flyCue'){
       if(evening.record){evening.control(arg);changed()}
       return
    }
    if (key==='trial'){
      const k=show.demo(arg)
      if(k){hudOff=false;view('happening',k)}
      return
    }
    if(show.control(key,w)){changed();return}
    if(key==='observeTrip'){
      const trip=w.circle?.trip
      if(trip?.token!==arg?.token||trip.phase!=='open')return
      show.showTrip(trip)
      hudOff=false
      return view('happening',trip.k)
    }
    if (key==='incident'){
      show.exit()
      if(show.present)return view('happening',show.present.k)
      return view()
    }
    if (key==='endTrial'){
      const k=show.present?.k||focus
      show.exit()
      return episodes[k]?view('look',episodes[k].point):view()
    }
    if(key==='saloon'&&lens==='cab'){
      show.section(show.state().cutaway?-1:focus)
      Object.assign(dest,railShot())
      manual=0
      show.onBoard('cab',focus,dest,0,true,true)
      cut=true;renderer.shadowMap.needsUpdate=true;changed()
      return
    }
    if (travelling(key))return view(key,arg)
    if (key === 'yard') {
      const fresh = editing !== arg.editing || lens !== 'yard' || arg.reset
      editing = arg.editing
      yard.display(arg.yard, arg.index, arg.editing)
      renderer.shadowMap.needsUpdate = true
      if (fresh) view('yard')
      else changed()
      return
    }
    if (key === 'memory') return reenact(arg)
    if (key === 'pocket') {
      if (ride || memory || lens === 'yard'||lens==='happening'||lens==='flight'||lens==='quayhouse'||lens==='studio') view()
      return enterRoom(arg)
    }
    if (showroom && ['angle', 'zoom', 'turn', 'spin', 'pick', 'near', 'uncover', 'cast', 'uncast', 'hello'].includes(key))
      return showroom.command(key, arg)
    switch (key) {
      case 'roamShot':
        if (!arg) return
        hudOff = false
        view(arg.lens, arg.key)
        if (arg.lens === 'follow') dest.dist = width < 600 ? 8.19 : 7.68
        cut = true
        dirty = 1
        return
      case 'dolly':
        dolly = Number(arg) || 0
        dirty = 1
        return
      case 'pace':
        if (freight) {
          pace = pace === 1 ? 2 : pace === 2 ? 4 : 1
          changed()
        }
        return
      case 'trace':
        freight = Number(arg)
        pace = 1
        if (freight) track()
        changed()
        return
      case 'still':
        still = !still
        life.pause(still)
        break
      case 'studio':return view('studio',arg)
      case 'quayhouse':return view('quayhouse',arg)
      case 'dockWalk':{
        if(!(w.estates?.lands[arg]?.phase>=2))return
        if(lens!=='walk')view('walk')
        const q=banks[arg]
        navigate(gate(q),arg)
        return
      }
      case 'drift':return view('drift',arg)
      case 'vane':return view('vane',arg)
      case 'keepsake':return view('keepsake',arg)
      case 'plant':return view('plant',arg)
      case 'windowFocus':return view('window',arg)
      case 'ride':return view('ride',arg)
      case 'ashore':return ride?view('look',focus):undefined
      case 'seat':
      case 'outlook':
        if(!ride)return
        if(key==='seat')ride.swap()
        else ride.reverse()
        spin=false
        cut=true
        break
      case 'look':return view('look',arg)
      case 'district':
        return view('district', arg)
      case 'atlas':
        return view('atlas')
      case 'reset':
        return view()
      case 'walk':
        return view(lens === 'walk' ? 'pan' : 'walk')
      case 'bridge':
        return view('bridge')
      case 'route':
        if(lookouts[arg]){
          if(lens!=='walk')view('walk')
          navigate(lookouts[arg].slice(2,4),arg)
        }else if (sites[arg]) {
          if (lens !== 'walk') view('walk')
          navigate(paths[arg], arg)
        }
        return
      case 'site':
        return view(banks[arg]?'quayhouse':lookouts[arg]?'look':'site',arg)
      case 'follow':
        if(cast.get(+arg)?.encounter)murmurs.revisit(run+'.'+cast.get(+arg).encounter.e.id)
        return view('follow', +arg)
      case 'zoom':
        return zoomBy(Number(arg))
      case 'turn':
        return adjust(Number(arg) * 121, 0, false)
      case 'clean':
        hudOff = !hudOff
        break
      case 'spin':
        spin = !spin
        ride?.spin(spin&&!reduced)
        break
      case 'labels':
        labeled = !labeled
        break
      case 'season': {
        const look = {
          summer: [13.65, 'clear', '夏'],
          rain: [10.16, 'rain', '夏'],
          festival: [18.52, 'feast', '秋'],
          maple: [16, 'clear', '秋'],
          winter: [11.23, 'snow', '冬'],
          stars: [21.5, 'stars', '冬']
        }
        if (!look[arg]) return
        preset = look[arg]
        nightOverride = preset[0]
        setLight()
        break
      }
      case 'sky':
        preset = null
        nightOverride = arg === 'auto' ? null : +arg
        setLight()
        break
      case 'economy':
        fast = !fast
        lensFX.on(!fast)
        medium = fast ? 0.72 : 1
        size()
        break
      case 'step':
        if (lens === 'walk') {
          const d = Number(arg)
          for (let step = 1.12; step > 0.09; step -= 0.17) {
            const end = [visitor.x + Math.sin(dest.yaw + d) * step, visitor.z + Math.cos(dest.yaw + d) * step]
            if (clearWay([visitor.x, visitor.z], end)) {
              navigate(end)
              break
            }
          }
        }
        break
      case 'ticket':
      case 'snapshot': {
        if(key==='ticket'&&!ride)return
        const ticket=key==='ticket'?{...ride.info(),day:w.day,stamp:w.at+w.tz*60000,
          preview:nightOverride,hue:preset?.[1]??w.sky,season:preset?.[2]??w.season,seed:f.parks.plan.seed}:null
        const v = ringNode.visible,
          mark = goal.visible
        ringNode.visible = false
        goal.visible = false
        yard.hideGrid(true)
        sunlight.prepare()
        if (showroom) showroom.render(t, 0, new Set(), {width, height, reduced, flat: true})
        else lensFX.draw(scene, camera, (ride&&!ride.panorama)||lens==='window'||lens==='plant'||lens==='drift'||lens==='quayhouse'||lens==='studio'||lens==='keepsake'||lens==='vane'||lens==='flight'||memory?.serial||memory?.event?.scenelet?loc.dist:0,lens==='studio'&&String(focus).includes('.fold'))
        canvas.toBlob(b => {
          if (b) emit({type: 'photo', blob: b,ticket})
          else emit({type:'note',text:'未能保存，请再试一次。'})
        }, 'image/png')
        ringNode.visible = v
        goal.visible = mark
        yard.hideGrid(false)
        break
      }
      default:
        break
    }
    changed()
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    hide()
    emit({type: 'lost'})
  })
  canvas.addEventListener('webglcontextrestored', () => {
    sunlight.dispose()
    // Three creates a new shadow manager when the GL context is restored.
    const next=daylight(renderer,scene,f.sun)
    Object.assign(sunlight,next)
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.needsUpdate=true
    emit({type:'recover'})
  })
  return {
    sync,
    hide,
    command,
    state,
    grounds: () => f.parks,
    street: () => ({...life.publicState(),...show.info(),walks:f.parks?.walks(), nightPost:evening.info(), at: {x: visitor.x, z: visitor.z}, core: people.bodies}),
    labels: els => {
      markers.clear()
      for (const el of els) markers.set(el.dataset.location, el)
      dirty = 1
    }
  }
}
