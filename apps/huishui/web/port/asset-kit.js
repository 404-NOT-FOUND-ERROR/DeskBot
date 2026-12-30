// Public, engine-independent recipe. No save IDs, real-world sources, world
// coordinates or clock readbacks are included in a portable asset.
import {T,tau,V,group,merge,clear} from './form.js'
import {catalog} from './parcels.js'
import {paintFor,makeAsset,schemes,studioGlass} from './frontage.js'
import {exhibitNames} from './tidecraft.js'
import {rayNames} from './skates.js'
import {localBridge,bridgeSize,bridgeTitle} from './bridge-kit.js'
import {angularSpeed} from './skyworks.js'

export const kitVersion='huishui.street/1'
export const finishes=Object.freeze({
  honey:'梨花蜜',sky:'雨后蓝',frost:'雪松',apple:'苹果派',lagoon:'潮池',pine:'深林',amber:'麦芽',clover:'苜蓿',coral:'珊瑚糖'
})
export function recipe(raw={}) {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('请选择街景配方。')
  const {kind='wheel',biome='sky',variation=1,scale=1}=raw
  if(raw.format!==undefined&&raw.format!==kitVersion)throw Error('这个配方的版本不同。')
  if(typeof kind!=='string'||typeof biome!=='string'||!Object.hasOwn(catalog,kind)||!Object.hasOwn(schemes,biome))throw Error('选一种已有的街景与配色。')
  if(!Number.isInteger(variation)||variation<0||variation>99)throw Error('款式编号应在 0 到 99 之间。')
  if(!Number.isFinite(scale)||scale<.4||scale>2)throw Error('比例应在 40% 到 200% 之间。')
  return {format:kitVersion,kind,biome,variation,scale,...(kind==='bridge'?bridgeSize(raw):{})}
}
export function assemble(raw){
  const config=recipe(raw)
  const {kind,biome,variation,scale}=config
  const desc=catalog[kind],glass=studioGlass()
  const root=group(null)
  root.name=kind==='cloudRay'?rayNames[variation%4]:exhibitNames[kind]?.[variation%2]||desc.name
  const paint=paintFor(biome,variation,glass)
  let run
  if(kind==='bridge'){
    localBridge(root,config,paint)
    root.name=bridgeTitle(variation)
  }else run=makeAsset(root,kind,paint)
  merge(root)
  root.scale.setScalar(scale)
  const pace={pace:1}
  const sample=time=>run?.(time,pace)
  sample(0)
  let triangles=0
  const pivots=[]
  root.traverse(m=>{
    if(m.userData.sunTrack){
      pivots.push(m)
      m.name=kind+'-pivot-'+pivots.length
    }
    if(m.isMesh)triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
  })
  const duration=run?tau/angularSpeed[kind]:0
  if(!Number.isFinite(duration))throw Error('构件缺少循环周期。')
  const bounds=new T.Box3()
  // Include the full sweep in reported dimensions and the viewer framing.
  const samples=run?36:1
  for(let i=0;i<samples;i++){
    sample(i*duration/samples)
    root.updateMatrixWorld(true)
    bounds.expandByObject(root)
  }
  sample(0)
  root.updateMatrixWorld(true)
  const extent=bounds.getSize(V())
  const meta={
    ...config, name:root.name,front:'+Z',up:'+Y',ground:0,
    size:extent.toArray().map(n=>+n.toFixed(4)),
    duration:+duration.toFixed(6),pivots:pivots.length,triangles
  }
  const dispose=()=>{root.parent?.remove(root);clear(root);glass.dispose()}
  return {root,config,meta,sample,duration,pivots,glass,bounds,extent,dispose,station:run?.station}
}
export function label(config) {
  const {kind,biome,variation,scale}=config
  return ['Huishui',kind,biome,String(variation).padStart(2,'0'),Math.round(scale*1000),
    ...(kind==='bridge'?[config.length,config.width,config.arch].map(v=>Math.round(v*100)):[])].join('-')
}
