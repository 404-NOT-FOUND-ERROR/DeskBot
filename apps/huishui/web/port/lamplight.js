import {clamp, mix, smooth, color} from './form.js'
import {stops} from './map.js'
import {openAt} from './districts.js'
export const wallHour = w => {
  const a = new Date(w.at + w.tz * 60000)
  return a.getUTCHours() + a.getUTCMinutes() / 60
}
export function lamplight(f) {
  const lots = Object.values(f.lots)
  for (const lot of lots) lot.porch = stops[lot.key]
  let dusk = 0,
    hour = 13,
    once = true,
    weather = 'clear'
  const dark = color(0x49546f),
    warm = color(0xffcc67)
  function sync(w, preset) {
    hour = wallHour(w)
    weather = w.sky
    const showHour = preset ?? hour
    dusk = clamp(smooth(17, 19.5, showHour) + 1 - smooth(4.8, 7, showHour))
    for (const a of lots) {
      a.open = w.stations[a.key]?.open ?? openAt(a.key, hour)
      a.busy = w.people.some(p => p.place === a.key && p.action !== 'sleep')
      if (a.key === 'home') a.open = a.busy || (hour > 6 && hour < 22)
      a.dwell = ['home', 'hearth', 'inn', 'lodge', 'ranch'].includes(a.key)
      if (a.key === 'belfry' && a.hour != null && a.hour !== Math.floor(hour)) a.chime = 1
      a.hour = Math.floor(hour)
    }
  }
  function update(t, dt, actors, visitor, activity = {}) {
    for (const a of lots) {
      const {
        key,
        porch: [x, z]
      } = a
      let found = false
      if (a.doors.length) {
        if (visitor && (visitor.x - x) ** 2 + (visitor.z - z) ** 2 < 1.64) found = true
        if (!found)
          for (const o of actors.values()) {
            if (!o.root.visible) continue
            const p = o.root.position
            if ((p.x - x) ** 2 + (p.z - z) ** 2 < (o.at === key ? 0.72 : 0.372)) {
              found = true
              break
            }
          }
      }
      const state = activity[key],
        worked = state?.work || a.busy || a.serving
      const swing = state?.threshold || (a.open && (state?.open || (found && !a.near)))
      a.near = found
      if (!a.open && !state?.threshold && a.hold > 0.57) a.hold = 0.57
      if (swing) a.hold = 2.43
      a.hold = Math.max(0, a.hold - dt)
      const use = a.hold > 0
      a.door = mix(a.door, use ? 1 : 0, once ? 1 : 1 - Math.exp(-dt * (use ? 6.7 : 3.41)))
      for (const g of a.doors) g.rotation.y = -1.296 * a.door
      a.awning = mix(a.awning, a.open ? 1 : 0.173, once ? 1 : 1 - Math.exp(-dt * 2.8))
      for (const g of a.shades) {
        g.scale.z = a.awning
        g.scale.y = 0.214 + 0.786 * a.awning
      }
      let on =
        state?.threshold || (a.dwell ? (hour >= 6 && hour < 23) || worked || state?.home : a.open || worked)
      const intensity = on
        ? f.glass.emissiveIntensity * (a.serving ? 1.57 : worked || a.dwell ? 1.04 : 0.816)
        : 0.018
      a.windows.emissiveIntensity = mix(
        a.windows.emissiveIntensity,
        intensity,
        once ? 1 : 1 - Math.exp(-dt * 3.64)
      )
      a.windows.color.copy(warm).lerp(dark, on ? 0 : 0.609 + 0.36 * dusk)
      for (const chimney of a.chimneys)
        chimney.visible = worked || (a.open && (a.dwell || !!state?.warming || key === 'oven' || key === 'mill'))
      const gust = 0.81 + 0.17 * Math.cos(1.09 * t) + 0.1 * Math.sin(1.21 * t)
      if (a.fan)
        a.fan.rotation.z -=
          dt * (a.open ? 0.47 : 0.113) * gust * (weather === 'wind' ? 1.49 : 1) * (state?.work ? 1.5 : 1)
      if (a.beacon) {
        const {mat, lightwheel, lens} = a.beacon
        lightwheel.rotation.y = t * 0.547
        mat.uniforms.bright.value = 0.017 + 0.242 * dusk + (weather === 'fog' ? 0.08 : 0)
        lens.emissiveIntensity = 0.437 + dusk * 1.52
      }
      if (a.bell) {
        if (a.chime) a.chime = Math.max(0, a.chime - dt * 0.12)
        a.bell.rotation.z = Math.sin(t * 3.17) * (0.117 + 0.618 * (a.chime || 0))
      }
      if (a.curtains) {
        for (const cloth of a.curtains)
          cloth.scale.x = mix(
            cloth.scale.x,
            state?.show ? 0.101 : a.open ? 0.307 : 1,
            once ? 1 : 1 - Math.exp(-dt * 1.76)
          )
      }
    }
    once = false
  }
  return {sync, update}
}
