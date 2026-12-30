// A signed-off neighbourhood is rebuilt from the seed, its market corner,
// and at most two construction phases. The outside world, actors and their
// memories never enter this model. The third mode is a design demonstration.
import {T,group,tau,V,merge,clear,smooth} from './form.js'
import {mapCode,chartVersion,numberOf,chance} from './basin.js'
import {allotment,milestones,construction} from './gardenworks.js'
import {paintFor,makeAsset,studioGlass} from './frontage.js'
import {angularSpeed} from './skyworks.js'
import {districtBase} from './district-base.js'
import {catalog} from './parcels.js'

export const miniatureVersion='huishui.district/1'
export const modelModes={progress:'按镇史',complete:'建成后',grow:'看生长'}
const round=n=>+n.toFixed(6)
const identity=r=>{
  const record=r.sites.map(({kind,variation,x,y,z,angle,scale})=>[kind,variation,...[x,y,z,angle,scale].map(round)])
  return numberOf(JSON.stringify(record)).toString(36)
}
const valid=v=>{
  if(!v)throw Error('请使用这版街区沙盘导出的蓝图。')
}
export function districtOptions(seed,r,mode='complete',state={}) {
  valid(typeof mode==='string'&&Object.hasOwn(modelModes,mode))
  const sites=milestones(allotment(seed,r),state).plans
  return {format:miniatureVersion,edition:chartVersion,seed,district:r.key,mode,
    parcels:identity(r),phases:mode==='progress'?sites.map(q=>q.phase):[]}
}
export function readDistrict(v,plan) {
  valid(v&&v.format===miniatureVersion&&v.edition===chartVersion)
  valid(typeof v.seed==='string'&&mapCode(v.seed)===v.seed&&v.seed===plan.seed)
  valid(typeof v.district==='string'&&typeof v.mode==='string')
  const r=plan.regions.find(r=>r.key===v.district)
  valid(r&&r.sites)
  const cfg=districtOptions(plan.seed,r,v.mode)
  valid(Array.isArray(v.phases)&&v.phases.length===cfg.phases.length&&v.phases.every(i=>Number.isInteger(i)&&i>=0&&i<=3))
  if(cfg.parcels!==v.parcels)throw Error('可用地块与蓝图有出入。请在原版地图上打开，或直接使用 GLB。')
  return {...cfg,phases:[...v.phases]}
}

export function assembleDistrict(plan,input) {
  const cfg=readDistrict(input,plan)
  const {seed,district,mode}=cfg
  const r=plan.regions.find(r=>r.key===district)
  const oneShot=mode==='grow'
  const glass=studioGlass(),root=group(null),isle=group(root)
  root.name=r.name+' · '+modelModes[mode]
  isle.name='Survey'
  const {cx,cz,radius,frame}=districtBase(isle,r,seed)
  isle.position.set(-cx,0,-cz)
  const layout=allotment(seed,r)
  const records=[],pivots=[],steps=[],drives=[]
  const q=chance(seed,district+'/raising')
  const duration=oneShot?14:tau/angularSpeed[r.feature]
  // Keep the foundation as an independent node. The published GLB keeps
  // every named placement under its own transform instead of fusing a town.
  for(const site of r.sites) {
    const {x,y,z,kind,scale,variation,angle,id}=site
    const zone=group(isle,x,y,z,angle)
    zone.scale.setScalar(scale)
    zone.userData.plot=id
    zone.name=id+' · '+catalog[kind].name
    const pigment=paintFor(r.biome,variation,glass)
    const phase=cfg.phases[layout.lots.findIndex(l=>l.id===id)]??3
    if(phase<3){
      const change=construction(zone,kind,pigment.ink)
      change(phase)
      for(const obj of zone.children.slice())if(!obj.visible){clear(obj);zone.remove(obj)}
    }else{
      const play=makeAsset(zone,kind,pigment)
      if(play)drives.push(play)
      merge(zone)
    }
    zone.traverse(o=>{
      if(o.userData.sunTrack){
        o.name=id+'-joint-'+pivots.length
        pivots.push(o)
      }
    })
    const range=Math.min(1,Math.hypot(x-r.x,z-r.z)/Math.max(8,radius))
    const offset=kind==='tree'?.418+2.43*range+q()*.69:
      kind==='shop'||kind==='cabin'?3.228+(1-range)*1.132+q()*.961:
        r.feature===kind?7.86:5.563+q()*1.362
    const seconds=kind==='tree'?.891:kind===r.feature?1.915:1.037
    if(oneShot){
      pivots.push(zone)
      steps.push({zone,offset,seconds,scale})
    }
    records.push({id,kind,variation,phase,position:[x-cx,y,z-cz].map(round),yaw:round(angle),scale:round(scale)})
  }
  const pace={pace:1}
  const sample=time=>{
    for(const {zone,offset,seconds,scale} of steps) {
      const u=smooth(offset,offset+seconds,time)
      const a=scale*(.0001+.9999*u)
      zone.scale.setScalar(a)
    }
    for(const spin of drives)spin(time,pace)
  }
  let triangles=0
  root.traverse(obj=>{if(obj.isMesh)triangles+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3})
  const bounds=new T.Box3()
  for(let j=0;j<16;j++){
    sample(oneShot?duration:duration*j/16)
    root.updateMatrixWorld(true)
    bounds.expandByObject(root)
    if(oneShot)break
  }
  const extent=bounds.getSize(V())
  const meta={...cfg,name:root.name,front:'+Z',up:'+Y',ground:0,townOrigin:[round(cx),0,round(cz)],
    size:extent.toArray().map(round),pivots:pivots.length,triangles,duration:round(duration),oneShot,
    lots:records,landUse:{green:r.summary.green,park:r.summary.park,street:r.summary.street}}
  const dispose=()=>{root.parent?.remove(root);clear(root);glass.dispose()}
  sample(0);root.updateMatrixWorld(true)
  return {root,config:cfg,meta,glass,duration,oneShot,pivots,sample,bounds,extent,radius,frame,dispose}
}
