// One transparent draw for the entire fair. Discover individual bulbs in
// the emissive geometry, so the *same* effect follows the joints of an
// exported GLB. Nothing here contributes a shadow or a collision volume.
// Standalone by design. park-assets embeds this function in the offline book.
export function festivalLights(T,scene,root) {
  const groups=[]
  let count=0
  root.traverse(node=>{
    const mat=node.material
    if(!node.isMesh||!mat?.emissive||mat.emissive.getHex()===0)return
    const a=node.geometry.attributes.position,index=node.geometry.index?.array
    // Coordinate welds unite the sides of a flat-shaded box. They are
    // temporary and do not alter normals, topology or the downloadable file.
    const parent=Int32Array.from({length:a.count},(_,i)=>i),weld=new Map()
    function find(i){
      let p=i
      while(p!==parent[p])p=parent[p]
      while(i!==p){const n=parent[i];parent[i]=p;i=n}
      return p
    }
    const v=new T.Vector3()
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i)
      const key=[v.x,v.y,v.z].map(n=>Math.round(n*1e4)).join()
      if(weld.has(key))parent[i]=weld.get(key)
      else weld.set(key,i)
    }
    for(let j=0;j<(index?.length??a.count);j+=3){
      const u=find(index?index[j]:j)
      parent[find(index?index[j+1]:j+1)]=u
      parent[find(index?index[j+2]:j+2)]=u
    }
    const boxes=new Map(),bulbs=[]
    for(let i=0;i<a.count;i++){
      const head=find(i)
      if(!boxes.has(head))boxes.set(head,new T.Box3())
      boxes.get(head).expandByPoint(v.fromBufferAttribute(a,i))
    }
    for(const box of boxes.values()){
      box.getSize(v)
      const d=Math.max(v.x,v.y,v.z)
      if(d<.077||d>1.57)continue
      const reach=box.getCenter(new T.Vector3())
      bulbs.push([reach,Math.min(.932,d*.933+.247),d*.562+.026])
    }
    if(!bulbs.length)return
    groups.push({node,bulbs})
    count+=bulbs.length
  })
  if(!count)return null
  // Use camera-facing triangles instead of GL_POINTS to avoid point-size
  // clamping at close range. Depth-test just in front of each shade.
  const geom=new T.BufferGeometry()
  const attr=n=>new T.BufferAttribute(new Float32Array(4*count*n),n).setUsage(T.DynamicDrawUsage)
  const position=attr(3),dimensions=attr(2)
  const corners=new T.BufferAttribute(new Int8Array(8*count),2),idx=[]
  for(let i=0;i<count;i++){
    const n=i*4
    corners.array.set([-1,-1,1,-1,1,1,-1,1],8*i)
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  geom.setAttribute('position',position)
  geom.setAttribute('corner',corners)
  geom.setAttribute('beam',dimensions)
  geom.setIndex(idx)
  const brightness={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{brightness},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`attribute vec2 corner, beam;
      varying vec2 v;
      varying float gain;
      void main(){
        v=corner;
        vec4 p=modelViewMatrix*vec4(position,1.);
        bool perspective=projectionMatrix[2][3]<0.;
        float d=-p.z;
        if(perspective) p.xyz*=max(.12,1.-beam.y/max(d,.001));
        else p.z+=beam.y;
        p.xy+=corner*beam.x;
        gain=perspective?(1.-smoothstep(36.,83.,d))*smoothstep(.12,1.3,d):1.;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec2 v;
      varying float gain;
      uniform float brightness;
      void main(){
        float r2=dot(v,v);
        float a=.227*exp(-4.8*r2)+.531*exp(-22.*r2);
        gl_FragColor=vec4(1.,.588,.204,a*gain*brightness);
      }`
  })
  const lights=new T.Mesh(geom,material)
  lights.name='洄水 · 园灯'
  lights.frustumCulled=false
  lights.renderOrder=3
  lights.visible=false
  scene.add(lights)
  const pt=new T.Vector3()
  function update(amount) {
    if(!(amount>.015)){lights.visible=false;return}
    brightness.value=Math.min(1,amount)
    let n=0
    for(const {node,bulbs} of groups){
      let p=node
      while(p&&p.visible&&p!==scene)p=p.parent
      if(p!==scene)continue
      node.updateWorldMatrix(true,false)
      const matrix=node.matrixWorld
      const scale=matrix.getMaxScaleOnAxis()
      for(const [c,r,b] of bulbs){
        pt.copy(c).applyMatrix4(matrix)
        for(let k=0;k<4;k++){
          dimensions.setXY(n,r*scale,b*scale)
          position.setXYZ(n++,pt.x,pt.y,pt.z)
        }
      }
    }
    lights.visible=n>0
    geom.setDrawRange(0,n*1.5)
    position.needsUpdate=true
    dimensions.needsUpdate=true
  }
  return {count,update,dispose(){scene.remove(lights);geom.dispose();material.dispose()}}
}
