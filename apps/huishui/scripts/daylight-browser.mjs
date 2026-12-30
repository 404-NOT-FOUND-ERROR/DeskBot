// The only probe is an in-memory edit of the local module response. No test
// hook, WebGL methods, screenshots or frame data are exposed by a given town.
import assert from 'node:assert/strict'
import {preview} from './port-preview.mjs'
await preview('daylight',async({page:p,url,shot,report})=>{
  await p.setViewportSize({width:1100,height:728})
  p.setDefaultTimeout(75000)
  await p.route('**/port/scene.js*',async route=>{
    const response=await route.fetch()
    const anchor='function sync(data, options) {'
    const source=await response.text()
    assert(source.includes(anchor))
    const probe=`globalThis.lightBench={
      renderer,scene,f,camera,traveler,visitor,view,frame,sunlight,
      stop(){cancelAnimationFrame(id)},get stamp(){return last}
    };`
    await route.fulfill({response,body:source.replace(anchor,probe+anchor)})
  })
  await p.goto(url+'/town?slot=lab#port',{timeout:95000})
  await p.waitForFunction(()=>globalThis.lightBench?.sunlight.stats.frames>=2)
  const at=await p.evaluate(()=>{
    const b=globalThis.lightBench
    b.view('walk')
    return {x:b.visitor.x,z:b.visitor.z,n:b.sunlight.stats.frames}
  })
  await p.keyboard.down('w')
  await p.waitForFunction(n=>globalThis.lightBench.sunlight.stats.frames>n+5,at.n)
  await p.keyboard.up('w')
  await shot('walker',125)
  const result=await p.evaluate(()=>{
    const lab=globalThis.lightBench
    const {renderer:r,scene,f,camera,traveler:actor,visitor,sunlight}=lab
    lab.stop()
    for(let j=0;j<4;j++){lab.frame(lab.stamp+60);lab.stop()}
    const a=f.sun.shadow.map
    const len=a.width*a.height
    const read=()=>{
      const bytes=new Uint8Array(len*4)
      r.readRenderTargetPixels(f.sun.shadow.map,0,0,a.width,a.height,bytes)
      return bytes
    }
    const base=read(),start=actor.root.position.clone()
    const T=window.THREE
    const heading=actor.root.rotation.y,gesture=actor.arms[1].rotation.x
    // A carried sign travels with the hand. The untagged crate starts
    // stationary, moves, then vanishes. It must leave no cached silhouette.
    const box=(x,y,z)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(x,y,z),new T.MeshLambertMaterial({color:0xe88a6a}))
      mesh.castShadow=true
      return mesh
    }
    const sign=box(.25,.68,.29)
    sign.position.set(.22,.17,.163)
    actor.prop.add(sign)
    const crate=box(.82,.9,.79)
    scene.add(crate)
    const poses=[[1,0],[1.11,.19],[0,0],[0,0,1],[0,0,2],[0,0,3],[0,0,4],[0,0,5],[0,0,0]]
    const move=([x,z,i=0])=>{
      actor.root.rotation.y=heading+(i?.927:0)
      actor.arms[1].rotation.x=gesture+(i>1?1.337:0)
      sign.visible=!!i
      crate.position.copy(start)
      crate.position.y+=.468
      crate.position.x-=i<4?1.82:2.43
      crate.visible=i===3||i===4
      actor.root.position.set(start.x+x,start.y,start.z+z)
      scene.updateMatrixWorld(true)
      r.render(scene,camera)
      return read()
    }
    // A whole step, a small forward step, then back on the original mark.
    // Then a turn, gesture, untracked move and removal without an explicit bake.
    const cache=poses.map(move)
    const stats={...sunlight.stats}
    sunlight.dispose()
    const pixels=[]
    const depth=(b,k)=>b[k+3]+b[k+2]/256+b[k+1]/65536+b[k]/16777216
    for(const [i,loc] of poses.entries()){
      r.shadowMap.needsUpdate=true
      const old=i?cache[i-1]:base,next=cache[i],native=move(loc)
      let equal=0,diff=0,changed=0,erased=0,returned=0
      for(let k=0;k<old.length;k+=4){
        const s=depth(next,k),d=depth(native,k),b=depth(old,k)
        if(s===d)equal++
        if(Math.abs(s-d)>.0001)diff++
        if(Math.abs(s-b)>.0001){changed++;if(s>b)erased++}
        if(s===depth(base,k))returned++
      }
      pixels.push({equal,diff,changed,erased,returned})
    }
    for(const m of [sign,crate]){m.parent.remove(m);m.geometry.dispose();m.material.dispose()}
    return {stats,len,pixels,x:visitor.x,z:visitor.z,error:r.getContext().getError()}
  })
  report.frames.daylight=result
  console.log(JSON.stringify(result))
  assert.equal(result.error,0)
  assert(result.stats.bakes<result.stats.frames&&result.stats.active>0)
  assert(Math.hypot(at.x-result.x,at.z-result.z)>.02)
  for(const [i,{diff,changed,erased}] of result.pixels.entries()){
    assert(diff<=5,'stale shadow on frame '+i)
    assert(changed>25,'pose did not affect the scene '+i)
    if(i!==5)assert(erased>12,'old silhouette not cleared on '+i)
  }
  assert.equal(result.pixels[2].returned,result.len)
  assert.equal(result.pixels.at(-1).returned,result.len)
})
