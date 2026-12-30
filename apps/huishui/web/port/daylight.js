// A shadow frame uses the exact same world matrices as the colour frame.
// Keep the terrain in a separate PCF depth target. Copy its packed colour AND
// depth before drawing live silhouettes, so a person can walk behind an awning,
// into its shadow and back out without a stale duplicate or a second sun.
const T = window.THREE

function underlay() {
  const depth = new T.ShaderMaterial({
    uniforms: {ground: {value: null}},
    extensions: {fragDepth: true},
    side: T.DoubleSide, blending: T.NoBlending,
    depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth,
    vertexShader: `varying vec2 texel;
      void main(){ texel = position.xy * .5 + .5; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader: `#include <packing>
      uniform sampler2D ground;
      varying vec2 texel;
      void main(){
        vec4 p = texture2D(ground, texel);
        gl_FragColor = p;
        gl_FragDepthEXT = unpackRGBAToDepth(p);
      }`
  })
  // Oversized triangle has no shared diagonal or perspective distortion.
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3))
  const plane = new T.Mesh(geo, depth)
  plane.frustumCulled = false
  plane.castShadow = true
  plane.customDepthMaterial = depth
  return plane
}

export function daylight(renderer, town, sun) {
  const sky = renderer.shadowMap
  const stats = {frames: 0, bakes: 0, active: 0, direct: false}
  // On older hardware do the single native pass on every presented frame.
  // Dropping frames is preferable to presenting yesterday's positions.
  if (!renderer.capabilities.isWebGL2 && !renderer.extensions.has('EXT_frag_depth')) {
    stats.direct = true
    return {stats, prepare(){sky.needsUpdate = true}, dispose(){}}
  }
  const plane = underlay(), movers = new T.Group()
  const track = new WeakMap(), mobile = new WeakSet()
  const shadow = sun.shadow, native = sky.render.bind(sky)
  let ground = null, combined = null, lastCount = 0, count = 0, changed = true

  // A doll is always live, including props carried by a hand. Other new
  // animations are promoted on their first motion, including vehicles, sails
  // and rotating parts of assets provided by a district pack.
  function collect(node) {
    if (!node.visible) return
    const data = node.userData
    if (data.actor !== undefined || data.sunTrack || mobile.has(node)) {
      movers.children.push(node)
      return
    }
    if (node.castShadow && (node.isMesh || node.isPoints || node.isLine)) {
      const prev = track.get(node)
      if (prev && !prev.matrix.equals(node.matrixWorld)) {
        mobile.add(node)
        changed = true
        movers.children.push(node)
        return
      }
      if (!prev || prev.frame !== stats.frames - 1 || prev.shape !== node.geometry ||
          prev.on !== node.material.visible) {
        track.set(node, {matrix: node.matrixWorld.clone(), frame: stats.frames,
          shape: node.geometry, on: node.material.visible})
        changed = true
      } else prev.frame = stats.frames
      count++
    }
    for (const child of node.children) collect(child)
  }

  // r128 asks WebGLShadowMap to render after scene.updateMatrixWorld. Hook
  // just this scene. The lens pass, room view and embedded viewers are free
  // to use their own lights, cameras and independent render targets.
  sky.render = (lights, scene, camera) => {
    if (scene !== town || lights.length !== 1 || lights[0] !== sun || !sky.enabled)
      return native(lights, scene, camera)
    stats.frames++
    count = 0
    // Borrow roots for the shadow traversal only. Never reparent a live mesh.
    movers.children.length = 1
    movers.children[0] = plane
    collect(town)
    stats.active = movers.children.length - 1
    if (!ground || changed || sky.needsUpdate || count !== lastCount) {
      shadow.map = ground
      for (let i = 1; i < movers.children.length; i++) movers.children[i].visible = false
      try {
        sky.needsUpdate = true
        native(lights, scene, camera)
        ground = shadow.map
        if (!combined) combined = ground.clone()
        plane.material.uniforms.ground.value = ground.texture
        lastCount = count
        changed = false
        stats.bakes++
      } finally {
        for (let i = 1; i < movers.children.length; i++) movers.children[i].visible = true
      }
    }
    shadow.map = combined
    sky.needsUpdate = true
    native(lights, movers, camera)
    movers.children.length = 0
  }
  return {
    stats, prepare(){},
    dispose(){
      sky.render = native
      shadow.map = ground
      combined?.dispose()
      plane.material.dispose()
      plane.geometry.dispose()
      movers.children.length = 0
    }
  }
}
