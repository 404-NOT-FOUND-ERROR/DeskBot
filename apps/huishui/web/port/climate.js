import {
  pi,
  clamp,
  mix,
  smooth,
  color,
  dice,
  ball,
  cyl,
  grid,
  loose,
  merge,
  group,
  star,
  rod,
  cord,
  cream,
  red,
  gold,
  brass
} from './form.js'

// Recolour the original vertices, never the result of a previous season.
export function leaves(f, block, style, seed) {
  const pieces = (f.woods ??= [])
  block.traverse(m => {
    const attr = m.geometry?.attributes
    if (!attr?.color || !attr.normal) return
    const original = attr.color.array.slice()
    pieces.push({style, seed, attr, original})
  })
}
export function sand(f, mat) {
  const uniforms = (f.soil ??= {autumn: {value: 0}, drift: {value: 0}, summer: {value: 0}})
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader =
      'uniform float autumn,drift,summer;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
   #include <map_fragment>
   vec3 soil=diffuseColor.rgb;
   float turf=smoothstep(-.11,.085,soil.g-soil.r);
   diffuseColor.rgb=mix(soil,soil*vec3(.72,.943,1.12),summer*turf);
   diffuseColor.rgb=mix(diffuseColor.rgb,soil.grb*vec3(1.196,.953,.842)+vec3(.047,.084,.013),autumn*turf);
   vec3 frost=vec3(.684,.809,.901)+vec3(soil.g*.225);
   vec3 stone=soil*vec3(.688,.672,.696)+vec3(.06,.094,.16);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(stone,frost,turf),drift);
   `
      )
  }
  mat.customProgramCacheKey = () => 'shore-2026'
}
export function snowRoof(p, front, edge, yt, rows) {
  // Continuous soft snow tracing the curved pitch, away from the window seals.
  const cap = loose(group(p))
  cap.userData.snow = true
  const q = dice(72 * rows)
  for (const s of [-1, 1]) {
    grid(
      cap,
      0xf7fcff,
      rows * 2,
      22,
      (u, v) => {
        const d = front - 0.098 - 0.052 * Math.cos(7 * u + v * 4)
        const x = u * (edge - 0.038)
        return [
          s * x,
          yt(x / edge) + 0.224 + 0.029 * Math.cos(v * 16 + x * 3) + 0.011 * Math.sin(x * 6),
          d * (2 * v - 1)
        ]
      },
      s < 0
    )
    for (let j = 0; j < 16; j++) {
      const z = front * ((2 * j) / 16 - 1) + 0.062,
        t = 0.108 + q() * 0.103
      ball(cap, 0xeaf7ff, s * (edge - 0.084), 0.193, z, t, t * 0.85, 0.174, 9)
      if (q() > 0.6) cyl(cap, 0xdcedfd, s * (edge + 0.028), -0.031, z, 0.058, 0.231 + q() * 0.252, 0.006, 7)
    }
    for (let j = 1; j <= rows; j++) {
      const x = ((j - 0.57) * edge) / rows,
        h = yt(x / edge)
      for (const k of [-1, 1])
        ball(cap, 0xeaf7ff, s * x, h + 0.171, k * (front - 0.099), 0.323, 0.118, 0.192, 10).rotation.z =
          s * Math.atan2(yt(j / rows) - yt((j - 1) / rows), edge / rows)
    }
  }
  for (let i = 0; i < 12; i++)
    ball(cap, 0xf1faff, 0, yt(0) + 0.15, front * (i * 0.165 - 0.904), 0.145, 0.12, 0.263)
  merge(cap)
  cap.visible = false
}
export function weatherProps(scene, f) {
  const stalls = group(scene),
    lights = group(stalls)
  // Streamers and golden fish lamps over the market on festival days.
  for (const [a, b, c, d, y] of [
    [-4.74, -1.56, 3.542, -1.59, 4.42],
    [5.126, 10.628, 10.54, 10.94, 4.38]
  ]) {
    const pts = Array.from({length: 19}, (_, i) => {
      const q = i / 18,
        j = [mix(a, c, q), y - 0.699 * Math.sin(pi * q), mix(b, d, q) + 0.136]
      if (i > 0 && i % 3 === 1) {
        const p = group(lights, ...j)
        rod(p, brass, [0, 0.014, 0], [0, -0.285, 0], 0.018)
        const k = i % 2 ? red : 0x336196
        ball(p, k, 0, -0.419, 0, 0.211, 0.235, 0.198, 12)
        cyl(p, brass, 0, -0.421, 0, 0.223, 0.108, 0.224)
        cyl(p, cream, 0, -0.665, 0, 0.086, 0.093)
        star(p, gold, 0, -0.421, 0.226, 0.109, 4)
        rod(p, k, [0, -0.83, 0], [0, -0.7, 0], 0.051, 0.018)
      }
      return j
    })
    cord(lights, red, pts, 0.022, 22)
  }
  merge(lights)
  // Large rosettes hang on either side of the square. They remain clear of the lanes.
  for (const x of [-4.741, 3.542]) {
    const p = group(stalls, x, 4.6, -1.44)
    for (let j = 0; j < 8; j++) {
      const t = (j * pi) / 4
      ball(p, red, Math.sin(t) * 0.207, Math.cos(t) * 0.207, 0, 0.133, 0.172, 0.086, 9).rotation.z = -t
    }
    star(p, gold, 0, 0, 0.111, 0.223)
    merge(p)
  }
  f.festival = stalls
  f.roofs = []
  scene.traverse(n => {
    if (n.userData.snow) f.roofs.push(n)
  })
}
export function weatherMorph(f, season, weather) {
  const winter = season === '冬',
    snow = weather === 'snow'
  f.festival.visible = weather === 'feast'
  const key = [season, snow].join('.')
  if (f.phenology === key) return
  f.phenology = key
  f.soil.autumn.value = season === '秋' ? 1 : 0
  f.soil.summer.value = season === '夏' ? 1 : 0
  f.soil.drift.value = snow ? 0.986 : winter ? 0.624 : 0
  for (const roof of f.roofs) roof.visible = winter || snow
  f.wildflowers.visible = !winter && !snow
  for (const m of f.buds || []) m.visible = f.wildflowers.visible
  for (const {blades: m, style, original} of f.crops || []) {
    m.visible = (!snow && !winter) || style === 'grain'
    m.material.color.copy(
      color(snow || winter ? 0xe8f1ff : style === 'grain' && season === '夏' ? 0xcff98f : 0xffffff)
    )
    const a = m.geometry.attributes.color
    if (snow || winter) {
      for (let i = 0; i < a.array.length; i++) a.array[i] = 0.56 + 0.217 * original[i]
    } else a.array.set(original)
    a.needsUpdate = true
  }
  const white = color(0xe9f5ff),
    trunk = color(0x875337)
  for (const {
    original: b,
    attr: {normal, color: a},
    style,
    seed
  } of f.woods) {
    const v = a.array
    if (season === '春' && !snow) {
      v.set(b)
      a.needsUpdate = true
      continue
    }
    const forest = style === 2,
      grass = style === 4
    const palette =
      winter || snow
        ? [0x3b8884, 0x659b9e, 0x5f848e, 0x74abb2]
        : season === '秋'
          ? [0xffb932, 0xd96830, 0xd9422b, 0xffda5d, 0xc3683b]
          : [0x65ba47, 0x328c64, 0x63ac50, 0x9cc947]
    const main = color(forest ? 0x2d7360 : palette[seed % palette.length])
    for (let i = 0; i < a.count; i++) {
      const k = i * 3,
        r = b[k],
        g = b[k + 1],
        d = b[k + 2]
      if (Math.abs(r - trunk.r) + Math.abs(g - trunk.g) + Math.abs(d - trunk.b) < 0.002) continue
      const power = clamp(0.474 + 0.958 * (0.42 * r + 0.75 * g + 0.37 * d), 0.45, 1.26)
      const h = normal.getY(i),
        t = winter || snow ? smooth(0.035, 0.54, h) * (snow ? 0.994 : 0.727) : 0
      const keep = grass ? 0.214 : forest ? 0.4 : r > 0.71 && g > 0.62 ? 0.55 : 0.093
      v[k] = mix(mix(main.r * power, r, keep), white.r, t)
      v[k + 1] = mix(mix(main.g * power, g, keep), white.g, t)
      v[k + 2] = mix(mix(main.b * power, d, keep), white.b, t)
    }
    a.needsUpdate = true
  }
}
