// Warm the wood and passengers close to the two ceiling lamps without
// putting extra point lights on every draw call in the whole port. The
// local falloff is evaluated on the carriage, even as the car turns.
// On the moving passenger it is sampled at their actual crossing point.
export function cabinLights(group,interior=false){
 const power={value:0}
 const cache=new Map()
 const key=interior?'saloon-falloff-1':'wool-falloff-1'
 for(const q of interior?group.children:parts(group)){
   const original=q.material
   if(!q.isMesh||!original?.vertexColors||!original.isMeshLambertMaterial||original.transparent)continue
   if(!cache.has(original)){
     const mat=original.clone()
     mat.customProgramCacheKey=()=>key
     mat.onBeforeCompile=shader=>{
       shader.uniforms.saloon=power
       shader.vertexShader='varying vec3 lampAt;\n'+shader.vertexShader.replace('#include <begin_vertex>',
           '#include <begin_vertex>\n lampAt=position;')
       const fade=interior?`
         float pool=1.-smoothstep(.624,.778,abs(lampAt.x));
         pool*=1.-smoothstep(1.354,1.578,abs(lampAt.z));
         pool*=.54+.46*smoothstep(.38,1.14,lampAt.y);
       `:'float pool=.885;'
       shader.fragmentShader='uniform float saloon; varying vec3 lampAt;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          ${fade}
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(.622,.39,.173)*pool*saloon;
       `)
     }
     cache.set(original,mat)
   }
   q.material=cache.get(original)
 }
 return power
}
function parts(group){
 const meshes=[]
 group.traverse(o=>{if(o.isMesh)meshes.push(o)})
 return meshes
}
