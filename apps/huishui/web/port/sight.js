import {T} from './form.js'

// Fade foreground paint in the camera only. The originals still feed all
// light-space passes, collision queries and picking. No near-plane cutout
// can punch through a second layer of trees, wall or road.
export function viewfinder() {
  const eye = new T.Vector4(), aim = new T.Vector3(), covers = new Map(), tagged = []
  const dims = new T.Vector2(), screens = new WeakMap(), carriage={value:0}
  // At a door the whole intervening facade needs to recede. Keep one
  // material per active opacity and paint, never tint the same paint on a different
  // facade, and leave shadow-caster visibility unchanged.
  const facade=new Map(),paints=new WeakMap(),seen=new Set()
  let shade,world=null,frame=0
  function curtain(model,near,amount){
    if(!world||!model.visible||amount<=0)return
    covers.set(model,near)
    facade.set(model,amount)
  }
  function drop(source){
    let shelf=paints.get(source)
    if(!shelf){
      shelf={current:new Map(),slots:[],frame:-1}
      paints.set(source,shelf)
      source.addEventListener('dispose',()=>{
        shelf.slots.forEach(m=>m.dispose())
        paints.delete(source)
      })
    }
    if(shelf.frame!==frame){shelf.current.clear();shelf.frame=frame}
    let m=shelf.current.get(shade)
    if(m)return m
    m=shelf.slots[shelf.current.size]
    if(!m){
      m=source.clone()
      m.transparent=true
      shelf.slots.push(m)
    }
    shelf.current.set(shade,m)
    m.visible=source.visible
    m.map=source.map
    m.opacity=source.opacity*(1-shade)
    m.color?.copy(source.color)
    if(m.emissive){m.emissive.copy(source.emissive);m.emissiveIntensity=source.emissiveIntensity}
    m.depthWrite=shade<.998&&source.depthWrite
    m.colorWrite=shade<.998&&source.colorWrite
    return m
  }
  const street={value:0}, stepDepth=new T.Vector2()
  function point(scene, camera, center, walking=false, rail=false) {
    carriage.value=rail?camera.projectionMatrix.elements[5]*1.202:0
    street.value=walking?1:0
    world = scene
    covers.clear();facade.clear()
    if (!scene) return
    const depth = -aim.copy(center).applyMatrix4(camera.matrixWorldInverse).z
    // Use horizontal depth on steep streets. The crown of a tree on the
    // far side of the path can be closer to the eye than the traveller.
    const e=camera.matrixWorld.elements
    const tilt=e[9]/Math.max(.07,Math.hypot(e[8],e[10]))
    const rise=camera.position.y-center.y
    stepDepth.set(tilt/camera.projectionMatrix.elements[5],depth*(1+tilt*tilt)-rise*tilt*Math.hypot(1,tilt))
    aim.copy(center).project(camera)
    eye.set(.5+.5*aim.x, .5+.5*aim.y, depth, camera.aspect)
  }
  let depthOrder=0
  function add(model, near) {
    if (world && model.visible && near<eye.z+1.4) covers.set(model,near)
  }
  function windowPaint(source) {
    if(!source||Array.isArray(source))return source
    if (!(source?.isMeshLambertMaterial || source?.isMeshBasicMaterial ||
          source?.isMeshPhongMaterial || source?.isMeshStandardMaterial)) return source
    let film = screens.get(source)
    if (!film) {
      film = source.clone()
      film.transparent = true
      film.onBeforeCompile = shader => {
        source.onBeforeCompile(shader)
        shader.uniforms.sightEye={value:eye}
        shader.uniforms.sightWalk=street
        shader.uniforms.sightRail=carriage
        shader.uniforms.sightGrade={value:stepDepth}
        shader.uniforms.viewportPx={value:dims}
        shader.fragmentShader=`uniform vec4 sightEye;
          uniform vec2 viewportPx;
          uniform float sightWalk;
          uniform float sightRail;
          uniform vec2 sightGrade;
        `+shader.fragmentShader.replace('#include <dithering_fragment>',`
          #include <dithering_fragment>
          float fromEye=1./gl_FragCoord.w;
          vec2 delta=(gl_FragCoord.xy/viewportPx-sightEye.xy)*vec2(sightEye.w,.76);
          float clearRadius=clamp(1.16/max(sightEye.z,.5),.107,.33);
          clearRadius=max(clearRadius,min(.63,sightRail/sightEye.z));
          float toward=1.-smoothstep(clearRadius,clearRadius+.378,length(delta));
          float face=1.-smoothstep(.87,2.528,fromEye);
          if(sightRail>.0)face=max(face,1.-smoothstep(.51,.924,fromEye/sightEye.z));
          float streetD=fromEye*(1.+(2.*gl_FragCoord.y/viewportPx.y-1.)*sightGrade.x);
          float front=mix(sightEye.z-fromEye,sightGrade.y-streetD,sightWalk);
          float behind=smoothstep(.056,.77,front);
          // Clear the near wall and its far skin together in a narrow alley.
          float closeUp=clamp(sightEye.z,3.5,7.2);
          float alley=sightWalk*(1.-smoothstep(.65,.91,streetD/closeUp));
          float mist=1.-max(alley,max(face,toward))*behind;
          if(mist<.073) discard;
          gl_FragColor.a*=mist*mist;
        `)
      }
      film.customProgramCacheKey = ()=>'sight-v4-'+source.customProgramCacheKey()
      source.addEventListener('dispose',()=>{film.dispose();screens.delete(source)})
      screens.set(source,film)
    }
    film.visible=source.visible
    film.map=source.map
    film.opacity=source.opacity
    film.color.copy(source.color)
    if(film.emissive){film.emissive.copy(source.emissive);film.emissiveIntensity=source.emissiveIntensity}
    return film
  }
  function tag(o) {
    if (!o.isMesh || !o.material || o.material.userData?.viewOnly) return
    if(seen.has(o)||Array.isArray(o.material))return
    seen.add(o)
    const paint=shade?drop(o.material):windowPaint(o.material)
    if (paint!==o.material) {
      paint.userData.viewOnly=true
      tagged.push(o, o.material,o.renderOrder)
      o.renderOrder=depthOrder
      o.material=paint
    }
  }
  function draw(renderer, scene, camera) {
    renderer.getDrawingBufferSize(dims)
    frame++
    try {
      for (const [model,near] of covers) {
        // Three's transparent sort uses a merged mesh origin. A bridge's
        // origin is at its landing. Sort its cable by its own front edge.
        depthOrder=-Math.max(.1,near)
        shade=facade.get(model)
        model.traverseVisible(tag)
      }
      renderer.render(scene, camera)
    } finally {
      for (let j=tagged.length-3; j>=0; j-=3) {
        tagged[j].material=tagged[j+1]
        tagged[j].renderOrder=tagged[j+2]
      }
      tagged.length=0
      seen.clear()
    }
  }
  return {point,add,curtain,draw,active:scene=>scene===world&&covers.size>0}
}
