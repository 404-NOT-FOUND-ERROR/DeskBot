// Real frames in a private, empty preview. The probe is inserted in the test
// response only. Compare the moving shadow against a complete second render.
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {preview} from './port-preview.mjs'
const out=process.env.TOWN_REPORT||join(tmpdir(),'S17-roof-motion-preview')
const n=Number(process.env.SWING_FRAMES)||270
mkdirSync(out,{recursive:true})
await preview('roof-motion',async({page:p,url,click,report})=>{
 await p.setViewportSize({width:768,height:480})
 p.setDefaultTimeout(90000)
 await p.route('**/port/scene.js*',async route=>{
   const response=await route.fetch()
   const src=await response.text()
   const hook='function sync(data, options) {'
   const inject=`globalThis.instrument={renderer,scene,f,camera,roof,sunlight,native,
      advance(){cancelAnimationFrame(id);dirty=true;frame(last+1000/30);cancelAnimationFrame(id)}
   };`
   assert(src.includes(hook))
   await route.fulfill({response,body:src.replace('sunlight = daylight(','native=renderer.shadowMap.render.bind(renderer.shadowMap), sunlight = daylight(').replace(hook,inject+hook)})
 })
 await p.goto(url+'/town?slot=lab&spot=windbook#port')
 await p.waitForSelector('.windPage')
 await click('port:windPage:turn')
 await p.waitForSelector('.windPage[data-paper=turn]')
 const dims=await p.evaluate(()=>{
   const T=window.THREE,{renderer:r,f,roof,advance,scene,camera,native}=instrument
   const sun=f.sun,home=f.houses.home
   const pivot=home.children.find(k=>k.userData.ridge),arm=pivot.children[1]
   const cfg=roof.now().wind
   cfg.degrees=358;cfg.speed=11
   advance()
   const a=sun.shadow.map,truth=a.clone(),gl=r.getContext()
   const focus=arm.localToWorld(new T.Vector3(0,.229,0)).applyMatrix4(sun.shadow.matrix)
   const side=Math.ceil(2.7*a.width/(sun.shadow.camera.right-sun.shadow.camera.left))
   const x=Math.floor(focus.x*a.width-side/2),y=Math.floor(focus.y*a.height-side/2)
   const bytes=target=>{
      const b=new Uint8Array(4*side*side)
      r.readRenderTargetPixels(target,x,y,side,side,b)
      return b
   }
   const delta=(u,v)=>{
      let d=0
      if(u&&v)for(let i=0;i<u.length;i+=4)if(u[i]!==v[i]||u[i+1]!==v[i+1]||u[i+2]!==v[i+2])d++
      return d
   }
   // Other moving silhouettes (e.g. neighbours below the eaves) can share
   // this crop. A separate pass containing only the arm tests stillness.
   let previous,lastShadow,lastAlone
   const single=new T.Scene()
   single.children.push(arm)
   const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
   const frame=()=>{const b=new Uint8Array(width*height*4);gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,b);return b}
   instrument.check=i=>{
      if(i===37)cfg.degrees=2
      if(i===64){cfg.degrees=96;cfg.speed=19}
      if(i===122){cfg.degrees=273;cfg.speed=10}
      if(i===211){cfg.degrees=65;cfg.speed=0}
      if(i===237){cfg.degrees=312;cfg.speed=14}
      const prev=arm.rotation.y
      advance()
      const image=r.domElement.toDataURL('image/jpeg',.962)
      const current=frame(),observed=bytes(a)
      let lit=0,mad=0,flashed=0
      for(let j=0;j<current.length;j+=4){
         if(current[j+1]>20)lit++
         if(previous){
           const d=Math.abs(previous[j]-current[j])+Math.abs(previous[j+1]-current[j+1])+Math.abs(previous[j+2]-current[j+2])
           mad+=d;if(d>201)flashed++
         }
      }
      const travel=arm.rotation.y-prev
      const shifted=delta(lastShadow,observed)
      const actual=r.shadowMap.render
      sun.shadow.map=truth;r.shadowMap.render=native
      try{
        r.shadowMap.needsUpdate=true
        r.render(scene,camera)
      }finally{sun.shadow.map=a;r.shadowMap.render=actual}
      const mismatch=delta(observed,bytes(truth))
      let drift=null
      if(i>=210&&i<237){
        sun.shadow.map=truth
        r.shadowMap.render=(lights,town,cam)=>native(lights,single,cam)
        try{
           r.shadowMap.needsUpdate=true
           r.render(scene,camera)
           const alone=bytes(truth)
           drift=delta(lastAlone,alone);lastAlone=alone
        }finally{sun.shadow.map=a;r.shadowMap.render=actual}
      }
      previous=current;lastShadow=observed
      return {image,row:{i,travel,drift,yaw:arm.rotation.y,shifted,mismatch,
        lit:lit/(width*height),flashed:flashed/(width*height),mad:mad/(width*height*3)}}
   }
   return {side,x,y,size:a.width,width,height}
 })
 console.log('Reading',dims)
 assert(dims.x>0&&dims.y>0&&dims.side>10)
 report.dims=dims
 const shots=new Set([0,36,45,63,68,74,86,101,121,129,134,142,148,176,195,222,242,n-1])
 const rows=report.journey
 for(let i=0;i<n;i++){
    const {image,row}=await p.evaluate(k=>instrument.check(k),i)
    rows.push(row)
    if(shots.has(i)||process.env.KEEP_FRAMES==='1'){
       const name='turn-'+String(i).padStart(3,'0')
       writeFileSync(join(out,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'));report.photos.push(name)
    }
    if(i%45===0)console.log('frame',i,row.mismatch,row.shifted)
 }
 const high=field=>Math.max(...rows.map(r=>Math.abs(r[field])))
 const summary={travel:high('travel'),mismatch:high('mismatch'),shifted:high('shifted'),changed:rows.filter(r=>r.shifted>0).length,flashed:high('flashed'),mad:high('mad'),lit:Math.min(...rows.map(r=>r.lit))}
 report.summary=summary;console.log('Per-frame peak',summary)
 assert(summary.lit>.75)
 assert(summary.travel<.153)
 assert(summary.flashed<.13)
 assert(summary.mad<12)
 assert(summary.changed>n*.35,'Moving shadow never changed')
 assert.equal(summary.mismatch,0)
 assert(rows.filter(r=>r.i>=211&&r.i<237).every(r=>r.travel===0&&r.drift===0),'The vane did not stop')
})
