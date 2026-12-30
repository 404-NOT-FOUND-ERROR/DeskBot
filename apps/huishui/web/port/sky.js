import {weatherMorph} from './climate.js'
import {
  T,
  pi,
  tau,
  dice,
  smooth,
  color,
  blend,
  group,
  box,
  cyl,
  stone,
  ball,
  rod,
  ring,
  merge,
  wood,
  gold,
  cream,
  red,
  spotTex
} from './form.js'
import './map.js'
export function makeFX() {
  return {
    billboards: [],
    cuts: [],
    float: [],
    flags: [],
    smoke: [],
    houses: {},
    glows: [],
    wheels: [],
    far: [],
    bobs: [],
    dust: [],
    winter: 0
  }
}
export function atmosphere(scene, f, low) {
  const hemi = new T.HemisphereLight(0xfff8ff, 0xffe5db, 1.96)
  scene.add(hemi)
  const sun = new T.DirectionalLight(0xffebc9, 2.14)
  sun.position.set(-18, 29, 13)
  scene.add(sun, sun.target)
  sun.castShadow = true
  const sm = sun.shadow
  sm.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048)
  Object.assign(sm.camera, {left: -23, right: 23, top: 23, bottom: -23, near: 0.5, far: 88})
  sm.camera.updateProjectionMatrix()
  sm.bias = -0.00028
  sm.normalBias = 0.034
  const back = new T.DirectionalLight(0xffeead, 0.45)
  back.position.set(5, 8, -10)
  scene.add(back)
  scene.fog = new T.FogExp2(color(0xffe8c7), 0.012)
  const sky = new T.Mesh(
    new T.SphereGeometry(176, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        high: {value: color(0x338fe5)},
        low: {value: color(0xffedc2)},
        tint: {value: color(0xffb786)},
        night: {value: 0},
        phase: {value: 0},
        aurora: {value: 0}
      },
      vertexShader: `varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
      fragmentShader: `varying vec3 dir;uniform vec3 high,low,tint;uniform float night,phase,aurora;
   void main(){
    vec3 p=normalize(dir);float v=clamp(p.y+.016,0.,1.);
    vec3 c=mix(low,high,pow(min(v*1.72,1.),.74));
    float s=distance(p,normalize(vec3(-.48,.34,-.8)));
    c=mix(c,tint,pow(max(0.,1.-s),5.)*.68);
    c+=mix(vec3(1.,.98,.56),vec3(.87,.94,1.),night)*(1.-smoothstep(.048,.052,s));
    if(aurora>.01){
      float t=phase*.193,q=atan(p.x,p.z+.00002);
      float wave=v-.279-.073*sin(t+q*6.)-.109*sin(2.*q)-.037*sin(q*12.-t);
      float ribbon=smoothstep(-.065,.014,wave)*(1.-smoothstep(-.01,.36,wave));
      float silk=.76+.081*sin(111.*q-t)+.14*sin(38.*q+sin(q*7.)+t);
      c+=aurora*silk*ribbon*mix(vec3(.034,.518,.321),vec3(.219,.048,.354),smoothstep(.01,.24,wave));
      for(int k=0;k<4;k++){
        float dt=mod(phase*.324+float(k)*.711,1.);
        vec2 d=vec2(q+2.73-float(k)*1.32-(dt-.47)*.79,v-.496+.07*float(k)+(dt-.51)*.46);
        float arc=1.-smoothstep(.005,.008,abs(d.y+.58*d.x));
        float tail=smoothstep(-.22,-.01,d.x)*(1.-smoothstep(.0,.006,d.x));
        c+=vec3(.94,.89,.726)*aurora*arc*tail*sin(dt*3.14159);
      }
    }
    gl_FragColor=vec4(c,1.);
    #include <encodings_fragment>
   }`
    })
  )
  sky.frustumCulled = false
  sky.renderOrder = -2
  scene.add(sky)
  Object.assign(f, {sky, sun, back, hemi})
}
export function panorama(scene, f) {
  const q = dice(349),
    layer = group(scene),
    landq = dice(832)
  // A hazy ring of outlying isles, pinned to the horizon.
  for (let i = 0; i < 38; i++) {
    const a = (tau * i) / 38,
      r = 118 + q() * 23,
      h = 5 + q() * 11
    const g = group(layer, Math.sin(a) * r, 0, Math.cos(a) * r, q() * 2)
    const c = i % 3 ? 0x699d91 : 0x468d82
    const rx = 5 + q() * 5,
      rz = 5 + q() * 6
    ball(g, c, 0, -2.96, 0, rx, h, rz, 15)
    for (let j = 0; j < 8; j++) {
      const x = (landq() - 0.5) * rx * 1.21,
        z = (landq() - 0.5) * rz * 1.31
      const y = h * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (z / rz) ** 2)) - 3
      const scale = 0.86 + landq() * 1.83
      cyl(g, j % 2 ? 0x397872 : 0x50846d, x, y + 0.86 * scale, z, 0.039, 2.5 * scale, 0.82 * scale, 8)
    }
  }
  // Distant fishing villages. The bright upper edge of the sea stays clear.
  for (let i = 0; i < 12; i++) {
    const a = i * 2.399963 + 1.52,
      r = 106 + landq() * 6
    const s = group(layer, Math.sin(a) * r, 0, Math.cos(a) * r, a + pi)
    const scale = 0.53 + landq() * 0.552
    s.scale.setScalar(scale)
    ball(s, 0x85b898, 0, -1.18, 0, 5.36, 2.16, 3.57, 17)
    for (let j = -3; j <= 3; j++) {
      const x = j * 1.13,
        z = landq() * 1.31,
        y = 0.97 - Math.abs(j) * 0.17 + 0.16
      if (j % 3) {
        ball(s, 0x3d9880, x, y + 0.39, z, 0.816, 0.849, 0.736)
        cyl(s, 0x378374, x + 0.63, y + 0.81, z - 0.63, 0.013, 2.827, 0.684, 7)
      } else {
        const h = j === 0 ? 2.84 : 1.27
        cyl(s, 0xffe5be, x, y + h * 0.5 - 0.29, z, 0.548, h, 0.776, 13)
        cyl(s, j === 0 ? 0xdd6041 : 0x256387, x, y + h + 0.251, z, 0.012, 1.386, 0.724, 14)
        box(s, 0x75413d, x, y + h - 0.862, z + 0.552, 0.27, 0.521, 0.111)
      }
    }
    ring(s, 0xc8faf0, 0, 0.034, 0, 4.636, 0.069, true, 40).scale.y = 0.778
  }
  merge(layer, {cast: false, receive: false})
  const distant = layer.children[0]?.material?.clone()
  if (distant) {
    distant.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <fog_fragment>',
        '#include <fog_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,0.029+smoothstep(10.0,82.0,fogDepth)*0.85);'
      )
    }
    for (const m of layer.children) if (m.isMesh) m.material = distant
  }
  for (let i = 0; i < 17; i++) {
    const a = (i * tau) / 17,
      r = q() * 31 + 99,
      k = group(scene, Math.sin(a) * r, q() * 15 + 9, Math.cos(a) * r, a)
    for (let j = 0; j < 9; j++) {
      const l = q() * 2.76 + 1
      ball(k, 0xfffcf3, (j - 4) * 1.75, Math.sin((pi * j) / 9) * 1.68, q() * 2, l * 1.65, l, l * 1.47, 8)
    }
    merge(k, {cast: false, receive: false})
    f.far.push(k)
  }
  // Every sky island has a long rocky underside, every balloon has a
  // basket. Check both against the tallest new roof, not just the ground.
  const clearance=(x,y,z,r,below)=>{
    if(!f.parks?.layout.sites.length)return y
    let top=f.survey.ground(x,z)?.y||0
    for(const s of f.parks.layout.sites)
      if((s.x-x)**2+(s.z-z)**2<(s.pad+r+.872)**2)top=Math.max(top,s.h+s.y)
    for(const s of Object.values(f.parks.winds||{}))
      if((s.x-x)**2+(s.z-z)**2<(s.pad+r+.88)**2)top=Math.max(top,s.y+s.h)
    return Math.max(y,top+below+2.65)
  }
  for (const [x, y, z, s] of [
    [-21.826, 20.733, -65.76, .784],
    [25.46, 18.36, -61.82, 0.92],
    [17.94, 16.182, 55.233, 0.816],
    [-27.1, 16, 23.25, 0.77],
    [-8, 18, -55, 0.623]
  ]) {
    const g = group(scene, x, clearance(x,y,z,3.7*s,6.55*s), z)
    if(f.parks?.layout.sites.length)g.userData.skyGarden=true
    g.scale.setScalar(s)
    stone(g, 0x97717a, 0, -1.49, 0, 3.6, 2.469, 3.1)
    cyl(g, 0x6cab62, 0, 0.187, 0, 3.07, 0.58, 3.169, 12)
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6
      cyl(g, 0x447461, 2 * Math.sin(a), 1.19, 2 * Math.cos(a), 0, 2.42, 0.68, 8)
      stone(g, 0x8d6770, 1.65 * Math.sin(a), -2.32, 1.75 * Math.cos(a), 0.93, 2.13 + q() * 2, 0.84)
    }
    cyl(g, cream, 0, 2, 0, 0.89, 3.476, 1.22, 12)
    cyl(g, red, 0, 4.767, 0, 0.065, 2.34, 1.287)
    ball(g, gold, 0, 6.12, 0, 0.19)
    merge(g, {cast: false, receive: false})
    f.float.push(g)
  }
  // Hand-built hot-air delivery vessels.
  for (const [x, y, z, c] of [
    [-16, 4.3, -17, red],
    [17, 5.4, -15, tealColor()],
    [-22, 7, 10, 0xff9633],
    [18, 8, 22, 0xd05960],
    [-53, 8, -5, 0xf05770],
    [30, 12, -17, 0xe29844],
    [18, 16, -30, 0x36799c],
    [-18.69, 7, 20.5, 0xfc8d46]
  ]) {
    const g = group(scene, x, clearance(x,y,z,1.733,3.089), z)
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12
      ball(g, i % 2 ? cream : c, 0.88 * Math.sin(a), 0, 0.88 * Math.cos(a), 0.68, 1.82, 0.68, 9)
      if (i % 3 === 0)
        rod(g, wood, [Math.sin(a), -0.81, Math.cos(a)], [Math.sin(a) * 0.4, -2.52, Math.cos(a) * 0.4], 0.028)
    }
    cyl(g, wood, 0, -2.63, 0, 0.507, 0.675, 0.386, 8)
    ring(g, gold, 0, -1.26, 0, 1.306, 0.066, true)
    merge(g, {cast: false, receive: false})
    f.float.push(g)
    g.userData.airship = true
  }
  const stars = []
  for (let i = 0; i < 700; i++) {
    const a = q() * tau,
      b = q() * 1.407 + 0.074
    stars.push(85 * Math.sin(a) * Math.cos(b), 85 * Math.sin(b), 85 * Math.cos(a) * Math.cos(b))
  }
  const starGeo = new T.BufferGeometry()
  starGeo.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  f.stars = new T.Points(
    starGeo,
    new T.PointsMaterial({
      size: 0.39,
      color: color(0xffefbb),
      transparent: true,
      fog: false,
      depthWrite: false,
      map: spotTex(),
      blending: T.AdditiveBlending
    })
  )
  scene.add(f.stars)
  f.clouds = []
  const fogMaterial = new T.MeshLambertMaterial({
    color: color(0xfff3d1),
    transparent: true,
    opacity: 0.61,
    depthWrite: false
  })
  for (const point of f.smoke)
    for (let i = 0; i < 5; i++) {
      const t = ball(point, fogMaterial, 0, 0, 0, 0.14, 0.14, 0.14, 7)
      t.castShadow = false
      f.clouds.push({t, i})
    }
  for (const o of f.float) o.userData.y = o.position.y
  for (const o of f.far) o.userData.x = o.position.x
  const points = new Float32Array(760 * 3)
  for (let i = 0; i < points.length; i++) points[i] = q()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(points, 3))
  const mat = new T.ShaderMaterial({
    uniforms: {
      t: {value: 0},
      power: {value: 0.76},
      size: {value: 1},
      mode: {value: 0},
      tone: {value: color(0xffda6d)}
    },
    vertexShader: `uniform float t,size,mode;varying float a;
   void main(){
    vec3 p=position;
    if(mode<.5){
      p=(p-vec3(.5,0.,.5))*vec3(34.,5.8,35.);
      p.y+=sin(t*.69+position.x*72.)*.33;p.x+=sin(t*.57+p.z)*.76;
      a=smoothstep(.18,.9,sin(p.x*34.+t*1.77));p.y+=.76;
    }else{
      float sp=mode>1.5?.138:.737;
      p.y=18.*fract(p.y-t*sp);
      p.x=(fract(p.x-t*(mode>1.5?.033:.119))-.5)*42.;p.z=(p.z-.5)*42.;
      if(mode>1.5)p.x+=sin(t*2.+p.z)*.529;
      a=.82;
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*144./-mv.z,2.,16.);
   }`,
    fragmentShader: `uniform float mode,power;uniform vec3 tone;varying float a;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      if(mode>.5&&mode<1.5)uv.x=uv.x*7.+uv.y*2.;
      gl_FragColor=vec4(tone,(1.-smoothstep(.09,.49,length(uv)))*a*power);
      #include <encodings_fragment>
    }`,
    transparent: true,
    depthWrite: false
  })
  f.dust = new T.Points(g, mat)
  f.dust.frustumCulled = false
  scene.add(f.dust)
}
function tealColor() {
  return 0x3d99ad
}
export function season(scene, f, hour, weather, season, renderer) {
  const night = 1 - smooth(4.95, 7, hour) + smooth(17.7, 19.77, hour)
  const fall =
    (1 - smooth(0.16, 1.74, Math.abs(hour - 18.14))) * 0.89 +
    (1 - smooth(0.21, 1.74, Math.abs(hour - 6.34))) * 0.79
  const cloud = {rain: 1, snow: 0.86, cloud: 0.57}[weather] ?? 0
  const c = (day, dusk, n, wet) => blend(blend(blend(day, dusk, fall), wet, cloud), n, night)
  scene.fog.color.copy(c(0xbde2eb, 0xffc796, 0x566494, 0xbacfd9)).convertLinearToSRGB()
  scene.fog.density = 0.00495 + 0.0042 * cloud
  f.hemi.color.copy(c(0xfffaff, 0xffe4ef, 0x8993da, 0xc3dfff))
  f.hemi.groundColor.copy(c(0xf6cec2, 0xff9c77, 0x5e5983, 0xf3dcec))
  f.hemi.intensity = 0.524 + 0.24 * night + 0.149 * cloud
  f.sun.color.copy(c(0xfff0ce, 0xffbf6b, 0x7b8adc, 0xeef9ff))
  f.sun.intensity = (0.887 - 0.438 * night) * (1 - 0.74 * cloud)
  f.sun.position
    .set(Math.sin((hour - 12) * 0.243) * -22, Math.max(14, 32 - Math.abs(12 - hour) * 2.3), 14)
    .add(f.sun.target.position)
  f.back.intensity = 0.169 + 0.097 * fall
  f.back.color.copy(c(0xffebcd, 0xffc165, 0x7483fc, 0x8fb6c3))
  const s = f.sky.material.uniforms
  s.low.value.copy(scene.fog.color).convertSRGBToLinear()
  s.high.value.copy(c(0x3289dd, 0x9e80cb, 0x14183e, 0x6b879f))
  s.night.value = night
  s.tint.value.copy(c(0xffee93, 0xffba52, 0x6a95ce, 0x9cbabf))
  const u = f.water.uniforms
  s.aurora.value = night * (weather === 'stars' ? 1 : season === '冬' && weather === 'clear' ? 0.455 : 0)
  weatherMorph(f, season, weather)
  u.sky.value.copy(c(0x30d8ce, 0xe9a577, 0x2976a6, 0x4abdc3))
  u.deep.value.copy(c(0x178cb5, 0x447aa6, 0x13294f, 0x356283))
  u.haze.value.copy(scene.fog.color).convertSRGBToLinear()
  u.frost.value.copy(c(0xd6ffef, 0xffd79a, 0x71b2c6, 0xcedeea))
  f.foam.opacity = 0.81 - 0.46 * night
  f.glass.emissiveIntensity = 0.19 + 1.119 * night + 0.17 * cloud + 0.34 * fall
  for (const o of f.glows) {
    o.material.opacity = 0.09 + 0.253 * night + 0.072 * cloud
    o.scale.setScalar(1.14 + 1.084 * night + 0.216 * cloud)
  }
  f.landMat.color.copy(color(0xffffff))
  f.landMat.emissive.copy(color(weather === 'snow' ? 0x28353e : 0x000000))
  f.stars.material.opacity = night
  f.stars.visible = night > 0.09
  f.dust.material.uniforms.mode.value = weather === 'rain' ? 1 : weather === 'snow' ? 2 : 0
  f.dust.material.uniforms.size.value = weather === 'rain' ? 2.5 : weather === 'snow' ? 1.28 : 1.44
  f.dust.material.uniforms.power.value =
    weather === 'rain' ? 0.84 : weather === 'snow' ? 0.91 : 0.49 + night * 0.43
  f.dust.material.uniforms.tone.value.copy(
    color(weather === 'rain' ? 0xe3f6ff : weather === 'snow' ? 0xf9fbff : 0xffeb8d)
  )
  f.dust.geometry.setDrawRange(0, weather === 'rain' || weather === 'snow' ? 760 : 320)
  renderer.shadowMap.needsUpdate = true
}
export function animateWeather(f, t) {
  if (f.gust) f.gust.value = t
  f.water.uniforms.now.value = t
  f.dust.material.uniforms.t.value = t
  f.sky.material.uniforms.phase.value = t
  for (const [i, g] of f.float.entries()) {
    g.position.y = g.userData.y + Math.sin(t * 1.1 + i * 4) * (g.userData.y > 1 ? 0.21 : 0.044)
    g.rotation.z = Math.sin(i + t * 0.98) * 0.029
  }
  for (const [i, o] of f.far.entries()) o.position.x = o.userData.x + 3.4 * Math.sin(t * 0.017 + i)
  for (const g of f.wheels) g.rotation.z = t * 0.32
  for (const o of f.flags) o.rotation.y = 0.29 * Math.cos(t * 3.8) + 0.12
  for (const {i, t: o} of f.clouds) {
    const v = (i * 0.2 + t * 0.3) % 1
    o.position.set(0.12 * Math.cos(2 + i + t * 1.66) + 0.89 * v * v, v * 2.09, 0.15 * Math.sin(v * 7))
    o.scale.setScalar(0.028 + 0.265 * Math.sin(pi * v))
  }
}
