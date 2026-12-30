// Bridge factory for the workshop. It calls the same viaduct builder as the
// island routes. World endpoints stay surveyed; a workshop design is local.
import {T,pi,clamp} from './form.js'
import {crossing} from './viaduct.js'

const variations=[
  ['meadow',1,'日晷石堤'],['petal',2,'花篮木桥'],['bamboo',3,'萤火索桥'],['rug',1,'织毯小桥'],
  ['sun',2,'古渠拱道'],['ice',1,'冰灯廊桥'],['weir',0,'潮石堰'],['snow',2,'松间雪廊'],
  ['petal',3,'花灯渡'],['rug',2,'风帆桥'],['meadow',3,'星河长堤'],['bamboo',1,'竹节栈桥']
]
export const bridgeOptions=Object.freeze({
  length:['跨度',6,24,11.5,.25],width:['路面宽',1.9,4.3,2.7,.05],arch:['拱高',0,1.25,.55,.05]
})
export function bridgeSize(raw){
  const shape={}
  for(const [key,[label,min,max,def]] of Object.entries(bridgeOptions)){
    const v=raw[key]===undefined?def:raw[key]
    if(!Number.isFinite(v)||v<min||v>max)throw Error(label+'应在 '+min+' 到 '+max+' 之间。')
    shape[key]=Math.round(v*100)/100
  }
  return shape
}
export const bridgeTitle=n=>variations[n%variations.length][2]
export function bridgePlan(cfg,paint) {
  const {length:len,width,arch}=bridgeSize(cfg)
  const [type,fitting,caption]=variations[cfg.variation%variations.length]
  const {ink,wall,trim}=paint
  const base=(type==='sun'||type==='meadow'?2.416:type==='ice'?3.066:1.474)*clamp(len/11,.66,1)
  const spec={
    len,type,fitting,trim,r:width*.5,x:-len*.5,z:0,yaw:pi*.5,
    inks:[ink,wall,0xca935c,0xffeca9,0x704234],
    height:t=>base+arch*Math.sin(pi*clamp(t/len))
  }
  return {spec,caption}
}
export function localBridge(root,cfg,paint) {
  const {spec,caption}=bridgePlan(cfg,paint)
  const g=crossing(root,spec,{glass:paint.glass})
  g.name=caption
  g.position.y=-new T.Box3().setFromObject(g).min.y
}
