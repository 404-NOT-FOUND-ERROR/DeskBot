import {T,group} from './form.js'
// Fit a model by its actual support plane, preserving all three axes.
export function setPiece(p,x,y,z,yaw,span,high,depth,draw,ticks){
  const base=group(p,x,y,z,yaw)
  const content=group(null)
  const sample=draw(content)
  if(typeof sample==='function')sample(0)
  // Rotated parts (a swaying lantern, a spoon or angled sail) make
  // axis-aligned object bounds unreliable at the base of a model.
  const bounds=new T.Box3(),v=new T.Vector3()
  content.updateMatrixWorld(true)
  content.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent)return
    const pos=mesh.geometry.attributes.position
    for(let i=0;i<pos.count;i++)bounds.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld))
  })
  const c=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
  const scale=Math.min(span/size.x,high/size.y,depth/size.z)
  base.add(content)
  base.scale.setScalar(scale)
  content.position.set(-c.x,-bounds.min.y,-c.z)
  if(typeof sample==='function')ticks.push(sample)
  return base
}
