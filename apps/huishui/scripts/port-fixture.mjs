// Build the same ground, counters, buildings and collision index as WebGL.
// Only the canvas that paints decorative textures is replaced. No browser or
// remote service is needed for the navigation and headless shift tests.
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

let result
let chosen
export function portFixture(seed = process.env.TOWN_LAND) {
  if(result && seed!==chosen)throw Error('Load one street graph per process')
  chosen=seed
  return result ??= build(seed)
}
async function build(seed) {
  globalThis.window = {}
  vm.runInNewContext(readFileSync(new URL('../web/vendor/three.min.js', import.meta.url), 'utf8'), window)
  globalThis.document = {
    createElement: () => ({getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}})})})
  }
  const world = new window.THREE.Scene()
  const f = (await import('../web/port/sky.js')).makeFX()
  const map = await import('../web/port/map.js')
  const {landscapePlan}=await import('../web/port/basin.js')
  const plan=f.survey=seed?landscapePlan(seed,map.bankSurvey):null
  const shore = await import('../web/port/shore.js')
  shore.greenbelt(world, f)
  shore.crossing(world, f)
  ;(await import('../web/port/buildings.js')).buildings(world, f)
  f.water = {uniforms: {}}
  f.foam = 0xffffff
  ;(await import('../web/port/fields.js')).regionGround(world, f)
  ;(await import('../web/port/hillside.js')).hillBuildings(f)
  ;(await import('../web/port/wildscape.js')).wilderness(world, f)
  if(plan) {
    map.surveyBasins(seed,plan)
    f.parks={plan,layout:(await import('../web/port/parcels.js')).reserveParcels(plan)}
  }
  const paths = await import('../web/port/paths.js')
  paths.refreshPaths()
  const {shift, role, workers, parties, PHYSICS_HZ} = await import('../web/port/shift.js')
  const {citizens} = await import('../web/port/folk.js')
  const traffic = await import('../web/port/traffic.js')
  return {world, f, plan, map, paths, traffic, citizens, shift, role, workers, parties, PHYSICS_HZ}
}
