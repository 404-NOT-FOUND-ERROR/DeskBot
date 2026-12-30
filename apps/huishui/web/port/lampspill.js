// Soft colour reflected from the practical bulbs in a group. Bake only
// the shape of each pool (one byte per vertex) relative to the coach,
// facade or saddle. Brightness follows the town sky, even in still mode.
import {T,smooth} from './form.js'

export function lampSpill(glass) {
  const faces=new Map(),strength={value:0}
  const inv=new T.Matrix4(),basis=new T.Matrix4(),unit=new T.Matrix3()
  const v=new T.Vector3(),n=new T.Vector3()
  function coloured(source) {
    if(faces.has(source))return faces.get(source)
    const result=source.clone()
    result.name='纸灯的反光'
    result.onBeforeCompile=shader=>{
      shader.uniforms.warmth=strength
      shader.vertexShader='attribute float lantern; varying float vLantern;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\n vLantern=lantern;')
      shader.fragmentShader='varying float vLantern; uniform float warmth;\n'+shader.fragmentShader.replace(
        '#include <envmap_fragment>',
        'outgoingLight+=warmth*vLantern*diffuseColor.rgb*vec3(1.,.532,.239);\n#include <envmap_fragment>')
    }
    result.customProgramCacheKey=()=>'lantern-'+source.side
    faces.set(source,result)
    return result
  }
  function bake(root,lamps,flat=false){
    root.updateWorldMatrix(true,true)
    inv.copy(root.matrixWorld).invert()
    function mark(o){
      if(!o.isMesh||o.geometry.userData.template||!o.material?.isMeshLambertMaterial||
          o.material.emissive.getHex()!==0||o.material.transparent||o.geometry.attributes.lantern)return
      const {position:p,normal}=o.geometry.attributes
      if(!normal)return
      basis.multiplyMatrices(inv,o.matrixWorld)
      unit.getNormalMatrix(basis)
      const values=new Uint8Array(p.count)
      let lit=false
      for(let j=0;j<p.count;j++){
        v.fromBufferAttribute(p,j).applyMatrix4(basis)
        n.fromBufferAttribute(normal,j).applyNormalMatrix(unit)
        let light=0
        for(const [x,y,z,r,level] of lamps){
          const a=x-v.x,b=y-v.y,c=z-v.z
          const d2=a*a+b*b+c*c
          if(d2>=r*r)continue
          const facing=(a*n.x+b*n.y+c*n.z)/Math.sqrt(.013+d2)
          const atten=1-d2/(r*r)
          light+=level*atten*atten*(.228+.772*Math.max(0,facing))
        }
        values[j]=Math.round(255*Math.min(.97,light))
        if(values[j])lit=true
      }
      if(lit){
        o.geometry.setAttribute('lantern',new T.BufferAttribute(values,1,true))
        o.material=coloured(o.material)
      }
    }
    if(flat)root.children.forEach(mark)
    else root.traverse(mark)
  }
  function apply(root,item,station){
    if(station){
      if(station.kind==='wheel') {
        for(const {seat}of station.seats)bake(seat,[
          [-.393,-.421,.358,1.16,.5],[.393,-.421,.358,1.16,.5],[0,-.398,-.12,1.35,.17]
        ])
        bake(root,[[-2.18,1.45,1.32,1.54,.28],[2.18,1.45,1.32,1.54,.28]],true)
      }else{
        for(const {seat}of station.seats)bake(seat,[
          [-.16,1.579,.623,1.94,.593],[.339,.926,-.578,1.28,.273],[-.155,.2,.559,1.16,.236]
        ])
        const circle=Array.from({length:12},(_,j)=>[2.23*Math.cos(j*Math.PI/6),2.93,2.23*Math.sin(j*Math.PI/6),1.76,.284])
        bake(station.rotor,[...circle,[0,2.13,0,2.62,.318]],true)
      }
    }else if(item.kind==='shop'||item.kind==='cabin'){
      const side=item.variation%2?1:-1,deep=item.kind==='shop'?1.888:1.686
      bake(root,[[side*.659,1.924,deep,1.36,.442],[-side*.715,1.84,deep,1.251,.395],
        [0,3.186,deep,1.372,.367],[0,1.491,-deep,1.365,.351],
        [-1.948,1.559,0,1.482,.394],[1.948,1.559,0,1.482,.394]])
    }else if(item.kind==='lamp')bake(root,[[0,2.36,0,1.76,.29]])
  }
  return {apply,update(){strength.value=smooth(.31,1.266,glass.emissiveIntensity)},
    dispose(){for(const m of faces.values())m.dispose();faces.clear()}}
}
