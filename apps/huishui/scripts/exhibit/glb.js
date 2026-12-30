function glb(bytes){
  const bin=new DataView(bytes.buffer),length=bin.getUint32(12,true)
  const json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)))
  const attrs=json.accessors.map(a=>{
    const b=json.bufferViews[a.bufferView]
    const ArrayType=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
    const width=({SCALAR:1,VEC3:3,VEC4:4})[a.type]
    return new T.BufferAttribute(new ArrayType(bytes.buffer,28+length+(b.byteOffset||0)+(a.byteOffset||0),a.count*width),width)
  })
  const materials=json.materials.map(m=>new T.MeshLambertMaterial({
    color:new T.Color().fromArray(m.pbrMetallicRoughness.baseColorFactor),
    emissive:new T.Color().fromArray(m.emissiveFactor),
    side:m.doubleSided?T.DoubleSide:T.FrontSide
  }))
  const geometry=json.meshes.map(m=>{
    const p=m.primitives[0],g=new T.BufferGeometry()
    const {POSITION,NORMAL,COLOR_0}=p.attributes
    g.setAttribute('position',attrs[POSITION])
    g.setAttribute('normal',attrs[NORMAL])
    if(COLOR_0!=null){g.setAttribute('color',attrs[COLOR_0]);materials[p.material].vertexColors=true}
    g.setIndex(attrs[p.indices])
    return {g,m:materials[p.material]}
  })
  const nodes=json.nodes.map(n=>{
    const part=geometry[n.mesh]
    const o=part?new T.Mesh(part.g,part.m):new T.Group()
    o.name=n.name
    o.position.fromArray(n.translation)
    o.quaternion.fromArray(n.rotation)
    o.scale.fromArray(n.scale)
    if(part)o.castShadow=o.receiveShadow=true
    return o
  })
  json.nodes.forEach((n,i)=>n.children?.forEach(j=>nodes[i].add(nodes[j])))
  const root=nodes[json.scenes[0].nodes[0]]
  const anim=json.animations?.[0]
  const tracks=anim?.channels.map(c=>{
    const sampler=anim.samplers[c.sampler],o=nodes[c.target.node]
    const prop={rotation:'quaternion',translation:'position',scale:'scale'}[c.target.path]
    const Track=prop==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
    const key=new Track(prop,attrs[sampler.input].array,attrs[sampler.output].array)
    const curve=key.createInterpolant()
    return t=>o[prop].fromArray(curve.evaluate(t))
  })||[]
  return {root,materials,pose(t){for(const set of tracks)set(t)},dispose(){
    root.parent?.remove(root)
    for(const {g} of geometry)g.dispose()
    for(const m of materials)m.dispose()
  }}
}
