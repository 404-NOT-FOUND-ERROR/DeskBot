// A headland stays a meadow. Its flight corridor begins above the highest
// local canopy. A warm current or an incoming storm changes the rhythm
// gradually, without spending a message slot or spawning a new delivery.
import {group,tau,clamp,mix} from './form.js'
import {land} from './map.js'
import {chance} from './basin.js'
import {paintFor} from './frontage.js'
import {cloudRay,rayNames} from './skates.js'

const notes={wind:'逆风爬升',snow:'贴着雪光盘旋',rain:'在雨下收帆',clear:'乘上暖气流'}
export function passes(plan){
  const eligible=plan.regions.filter(r=>r.outlook)
  const random=chance(plan.seed,'rays/shore')
  const count=Math.min(eligible.length,eligible.length>=5?3:2)
  return eligible.map(r=>[r,random()]).sort((a,b)=>a[1]-b[1]).slice(0,count).map(p=>p[0].key)
}
export function corridor(r,layout,seed){
  const [x,z]=r.outlook
  const turn=chance(seed,r.key+'/gale')
  const variation=({belfry:0,fir:1,quilt:2,coral:2,high:3,tea:0,ochre:1,harp:1,hazel:2})[r.key]+4*Math.floor(turn()*3)
  const scale=.89+.099*turn()
  // All samples of a travelling ray fit in a cylinder of radius 5.62 and
  // height 5.8. Leave a clear walk underneath, including just over a ridge.
  const pad=5.62
  let base=land(x,z)+3.48
  for(let a=-6;a<=6;a+=.6)for(let b=-6;b<=6;b+=.6)
    if(a*a+b*b<36)base=Math.max(base,land(x+a,z+b)+2.48)
  for(const p of layout.sites)
    if(Math.hypot(p.x-x,p.z-z)<p.pad+pad)base=Math.max(base,p.y+p.h+.41)
  const biome=r.biome
  const name=rayNames[variation%4]
  const coast=Math.hypot(x,z)>61
  const yaw=(coast?Math.atan2(-x,-z):Math.atan2(x-r.x,z-r.z))+(coast?.018:.247)+turn()*.318
  return {key:'gust-'+r.key,name,x,z,y:base+.991,pad,h:5.8,yaw,coast,phase:turn()*tau,
    recipe:{kind:'cloudRay',variation,scale,biome}}
}
export function windWatch(parent,f,pass){
  const {x,y,z,phase,yaw,recipe}=pass
  const mount=group(parent,x,y,z,yaw)
  const animal=group(mount)
  animal.userData.sunTrack=true
  animal.scale.setScalar(recipe.scale)
  const show=cloudRay(animal,paintFor(recipe.biome,recipe.variation,f.glass))
  let local=phase*4,gain=1,sky='clear',last=null,heat=1
  const climate=w=>{
    sky=w.sky
    gain=({snow:.814,rain:.744,wind:1.364})[sky]||1
    pass.caption=notes[sky]||notes.clear
  }
  function update(t){
    // Do not jump phase when weather or speed changes.
    const elapsed=last==null?0:clamp(t-last,0,.12)
    heat=mix(heat,gain,1-Math.exp(-1.3*elapsed))
    local+=elapsed*heat
    last=t
    const s=local*.263+phase
    animal.position.set(1.654*Math.sin(s),.298*Math.sin(s*2)+.459*(heat-1),.617*Math.cos(s*2))
    animal.rotation.y=.44*Math.cos(s)
    animal.rotation.z=.103*Math.sin(s)+.062
    show(local)
  }
  update(0)
  return {pass,animal,climate,update}
}
