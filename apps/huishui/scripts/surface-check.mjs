// Offline narrow phase for animated figures. Test visible triangles, not the
// billboards or the painted shadow. Contacts tangent along a seam don't count.
// Bounding trees are per mesh. Only overlapping branches get world matrices.
export function surfaceCheck(T){
  const v=()=>new T.Vector3()
  const ray=new T.Ray(),hit=v(),a=[v(),v(),v()],b=[v(),v(),v()]
  const indexes=new WeakMap()
  const invalid=new WeakMap()
  let serial=0
  function pierces(vertices,tri){
    for(let i=0;i<3;i++){
      const p=vertices[i],q=vertices[(i+1)%3]
      ray.origin.copy(p)
      ray.direction.subVectors(q,p)
      if(ray.direction.lengthSq()<1e-14)continue
      ray.direction.normalize()
      if(ray.intersectTriangle(tri[0],tri[1],tri[2],false,hit)&&
          hit.distanceToSquared(p)>1e-12&&hit.distanceToSquared(q)>1e-12&&
          hit.distanceToSquared(p)<p.distanceToSquared(q))return true
    }
    return false
  }
  // Only expand branches reached by a pair. The merged backdrops are
  // large, but almost all their faces are too far from either figure.
  const scratch=v()
  function branch(obj,box,ids){
    return {box,volume:box.getSize(scratch).lengthSq(),obj,stamp:0,outer:new T.Box3(),ids}
  }
  function tree(obj){
    const geom=obj.geometry
    if(invalid.get(obj)===geom)return indexes.get(obj)
    if(!geom.boundingBox)geom.computeBoundingBox()
    const root=branch(obj,geom.boundingBox)
    indexes.set(obj,root)
    invalid.set(obj,geom)
    return root
  }
  function expand(node){
    if(node.faces||node.left)return
    const {obj,box}=node,geom=obj.geometry,p=geom.attributes.position,index=geom.index?.array
    const ids=node.ids??Uint32Array.from({length:Math.floor((index?.length??p.count)/3)},(_,k)=>k*3)
    node.ids=null
    const coord=(target,i)=>target.fromBufferAttribute(p,index?index[i]:i)
    if(ids.length<=5){
      node.faces=Array.from(ids,j=>({tri:[coord(v(),j),coord(v(),j+1),coord(v(),j+2)]}))
      return
    }
    const size=box.getSize(scratch)
    const axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z'
    const center=(box.max[axis]+box.min[axis])*1.5
    let cut=0
    for(let i=0;i<ids.length;i++){
      const j=ids[i]
      if(coord(scratch,j)[axis]+coord(scratch,j+1)[axis]+coord(scratch,j+2)[axis]<center){
        ids[i]=ids[cut]
        ids[cut++]=j
      }
    }
    if(cut===ids.length||cut===0)cut=ids.length>>1
    function half(sub){
      const out=new T.Box3()
      for(const i of sub)for(let j=0;j<3;j++)out.expandByPoint(coord(scratch,i+j))
      return branch(obj,out,sub)
    }
    node.left=half(ids.subarray(0,cut))
    node.right=half(ids.subarray(cut))
  }
  function bounds(node){
    if(node.stamp!==serial){
      node.stamp=serial
      node.outer.copy(node.box).applyMatrix4(node.obj.matrixWorld)
    }
    return node.outer
  }
  function intersect(first,second){
    if(!bounds(first).intersectsBox(bounds(second)))return false
    expand(first);expand(second)
    if(first.left&&(!second.left||first.volume>=second.volume))
      return intersect(first.left,second)||intersect(first.right,second)
    if(second.left)return intersect(first,second.left)||intersect(first,second.right)
    for(const aa of first.faces){
      for(let k=0;k<3;k++)a[k].copy(aa.tri[k]).applyMatrix4(first.obj.matrixWorld)
      for(const bb of second.faces){
        for(let k=0;k<3;k++)b[k].copy(bb.tri[k]).applyMatrix4(second.obj.matrixWorld)
        if(pierces(a,b)||pierces(b,a))return true
      }
    }
    return false
  }
  // Drop all references to live instances between samples except weak keys.
  const memo=new WeakMap()
  function shapes(actor){
    const prev=memo.get(actor)
    if(prev?.stamp===serial)return prev.nodes
    actor.root.updateWorldMatrix(true,true)
    const nodes=[]
    function visit(obj,kind){
      if(!obj.visible||obj===actor.shadow||obj===actor.signal)return
      if(obj===actor.head)kind='head'
      if(actor.feet.includes(obj))kind='foot'
      if(actor.arms.includes(obj))kind='arm'
      if(obj===actor.plate)kind='tray'
      if(obj===actor.prop||obj===actor.cargo||obj===actor.raw)kind='item'
      if(obj.isMesh&&obj.material.visible)nodes.push({node:tree(obj),kind})
      for(const sub of obj.children)visit(sub,kind)
    }
    visit(actor.root,'body')
    memo.set(actor,{nodes,stamp:serial})
    return nodes
  }
  return {
    frame(){serial++},
    pair(left,right){
      for(const p of shapes(left))for(const q of shapes(right)){
        if(intersect(p.node,q.node))return {a:p.kind,b:q.kind,point:hit.toArray()}
      }
      return null
    }
  }
}
