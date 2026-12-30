// Four physical berths per destination. Use the same FIFO cursor as the
// freight ledger so collecting the oldest basket never shifts its neighbours.
export const berths=4
export function cursor(s,key,shift=0){
  const first=(s.consumed[key]||0)+(s.purchases[key]||0)
  return (first+shift+berths)%berths
}
export function occupied(start,n,at){
  return (at+berths-start)%berths<n
}
export function riser(square){
  return square?.033:.439
}
// A pack is already merged into one geometry. Measure once, accounting for
// uneven pivots, whether it is in the street, on display or at the window.
export function poseOnTray(item,index,square=false){
  const a=item.children[0].geometry
  if(!a.boundingBox)a.computeBoundingBox()
  const {min,max}=a.boundingBox
  const s=Math.min(.66,.346/(max.x-min.x),.314/(max.z-min.z),.357/(max.y-min.y))
  const rear=index>=2
  const x=(index%2-.5)*.381
  const top=riser(square)+(rear?.126:0)
  return {x:x-s*(min.x+max.x)*.5,y:top-min.y*s,z:(rear?-.002:.347)-s*(min.z+max.z)*.5,s,top}
}
