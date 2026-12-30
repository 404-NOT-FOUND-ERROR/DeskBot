// Keep the model independent of the letter that introduced it. The raw
// object, finished piece and carrier can each stand alone on a local floor.
import {T,tau,group,clear} from './form.js'
import {objects,skies} from './omens.js'
import {relic,vehicle} from './relics.js'
import {exhibitRates} from './tidecraft.js'

export const propFormat='huishui.prop/1'
export const families={arrival:'原物',work:'作品',courier:'信使'}
export function souvenir(part,key){
  const courier=part==='courier'
  if(typeof part!=='string'||typeof key!=='string'||!Object.hasOwn(families,part)||!Object.hasOwn(courier?skies:objects,key))
    throw Error('没有这件道具。')
  const name=courier?skies[key][0]:objects[key][part==='work'?'work':'item']
  const root=group(null),body=group(root)
  root.name=name
  let duration=0,sample=()=>{}
  if(courier){
    sample=vehicle(body,key)
    duration=sample.duration
  }else{
    const piece=relic(body,key,part==='work')
    if(piece.userData.sample){
      sample=piece.userData.sample
      duration=piece.userData.loop||tau/exhibitRates[key]
      if(!Number.isFinite(duration)||duration<=0)throw Error('这个道具没有循环周期。')
    }
  }
  const pivots=[]
  let triangles=0
  body.traverse(o=>{
    if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
    if(o.userData.sunTrack||o.userData.loose){
      pivots.push(o)
      if(!o.name)o.name='Joint '+pivots.length
    }
  })
  const bounds=new T.Box3(),size=new T.Vector3()
  for(let j=0,n=duration?40:1;j<n;j++){
    sample(duration*j/n)
    body.updateMatrixWorld(true)
    bounds.expandByObject(body)
  }
  bounds.getCenter(body.position).negate()
  body.position.y=-bounds.min.y
  bounds.translate(body.position)
  bounds.getSize(size)
  sample(0)
  root.updateMatrixWorld(true)
  const meta={format:propFormat,part,key,name,front:'+Z',up:'+Y',ground:0,
    size:size.toArray().map(v=>+v.toFixed(4)),triangles,pivots:pivots.length,duration:+duration.toFixed(6)}
  const dispose=()=>{root.parent?.remove(root);clear(root)}
  return {root,meta,pivots,duration,sample,dispose,bounds,extent:size}
}
