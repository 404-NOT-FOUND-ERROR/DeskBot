// Check the actual rendered frame, the view bounds and an independent
// full shadow replay. No changes to the shipped page or any save.
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {preview} from './port-preview.mjs'

const out=process.env.TOWN_REPORT||join(tmpdir(),'S17-tram-motion')
const portrait=!!process.env.RAIL_PORTRAIT
const size=portrait?{width:320,height:630}:{width:816,height:510}
const n=Number(process.env.RAIL_STEPS)||1640
mkdirSync(out,{recursive:true})
await preview('tram-motion',async({page:p,url,report})=>{
 await p.setViewportSize(size)
 p.setDefaultTimeout(82000)
 await p.route('**/port/scene.js*',async route=>{
   const response=await route.fetch()
   const src=await response.text(),hook='function sync(data, options) {'
   const inject=`globalThis.instrument={renderer,scene,f,camera,view,show,command,native,get mode(){return lens},
       step(){cancelAnimationFrame(id);dirty=true;frame(last+1000/30);cancelAnimationFrame(id)},
       stop(){cancelAnimationFrame(id)}
   };`
   assert(src.includes(hook))
   await route.fulfill({response,body:src.replace('sunlight = daylight(','native=renderer.shadowMap.render.bind(renderer.shadowMap), sunlight = daylight(').replace(hook,inject+hook)})
 })
 await p.goto(url+'/town?slot=lab&spot=tram#port')
 await p.waitForSelector('[data-a="port:saloon"]')
 report.summary=await p.evaluate(portrait=>{
   const T=window.THREE,{renderer:r,scene,f,show,view,camera,command,native,step,stop}=instrument
   stop();show.reset('环线验收');view('cab',0)
   if(portrait)command('saloon')
   step()
   const sun=f.sun,a=sun.shadow.map,truth=a.clone(),gl=r.getContext()
   const car=f.depot.cars[0],side=Math.ceil(5.24*a.width/(sun.shadow.camera.right-sun.shadow.camera.left))
   const bytes=(target,x,y)=>{
      const b=new Uint8Array(4*side*side)
      r.readRenderTargetPixels(target,x,y,side,side,b);return b
   }
   const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
   let prior,prevP
   const grab=()=>{const b=new Uint8Array(width*height*4);gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,b);return b}
   instrument.check=(i,keep)=>{
     step()
     const current=grab()
     const pos=car.car.position
     const pivot=pos.clone().add(new T.Vector3(0,.841,0)).applyMatrix4(sun.shadow.matrix)
     const x=Math.floor(pivot.x*a.width-side/2),y=Math.floor(pivot.y*a.height-side/2)
     const actual=r.shadowMap.render,observed=bytes(a,x,y)
     const img=keep?r.domElement.toDataURL('image/jpeg',.966):null
     const h=car.lid.visible?2.18:1.615
     let left=1,right=-1,low=1,high=-1
     const points=[]
     for(const u of [-.899,.899])for(const v of [-1.793,1.793])for(const t of [.181,h])points.push([u,t,v])
     if(car.lid.visible)points.push([0,2.842,-.247])
     for(const arr of points){
        const p=car.car.localToWorld(new T.Vector3(...arr)).project(camera)
        left=Math.min(left,p.x);right=Math.max(right,p.x);low=Math.min(low,p.y);high=Math.max(high,p.y)
     }
     let lit=0,white=0,mad=0,big=0,drift=0
     for(let j=0;j<current.length;j+=4){
        lit+=Number(current[j+1]>20);white+=Number(current[j]>251&&current[j+1]>251&&current[j+2]>251)
        if(prior){
           const d=Math.abs(prior[j]-current[j])+Math.abs(prior[j+1]-current[j+1])+Math.abs(prior[j+2]-current[j+2])
           mad+=d;if(d>219)big++
        }
     }
     prior=current
     sun.shadow.map=truth;r.shadowMap.render=native
     try{
       r.shadowMap.needsUpdate=true
       r.render(scene,camera)
     }finally{sun.shadow.map=a;r.shadowMap.render=actual}
     const ref=bytes(truth,x,y)
     for(let j=0;j<ref.length;j+=4)
       if(ref[j]!==observed[j]||ref[j+1]!==observed[j+1]||ref[j+2]!==observed[j+2])drift++
     const count=width*height
     const d=show.line.trams[0]
     const row={i,mode:instrument.mode,time:show.line.time,stops:d.count,at:d.at,dwell:d.dwell,speed:d.speed,
       dist:prevP?prevP.distanceTo(pos):0,drift,lit:lit/count,white:white/count,big:big/count,mad:mad/(count*3),
       left,right,low,high}
     prevP=pos.clone()
     return {img,row}
   }
   return {width,height,side,portrait}
 },portrait)
 const rows=[]
 const all=process.env.RAIL_FRAMES==='all'
 for(let i=0;i<n;i++){
   const keep=all||!(i%31)||[5,11,22,33,45,122,159,161,170].includes(i)
   const {img,row}=await p.evaluate(opts=>instrument.check(...opts),[i,keep])
   if(img)writeFileSync(join(out,'tram'+String(i).padStart(4,'0')+'.jpg'),Buffer.from(img.split(',').pop(),'base64'))
   rows.push(row)
   if(i%72===0)console.log('Frame',i,'stop',row.stops,'off pixels',row.drift,'changed',(100*row.big).toFixed(2))
 }
 writeFileSync(join(out,'run.json'),JSON.stringify(rows))
 const max=k=>Math.max(...rows.map(r=>r[k])),min=k=>Math.min(...rows.map(r=>r[k]))
 const summary=Object.assign(report.summary,{frames:rows.length,stops:max('stops'),different:rows.reduce((n,r)=>n+r.drift,0),
    pixels:rows.length*report.summary.side**2,minLit:min('lit'),maxJump:max('dist'),left:min('left'),right:max('right'),top:max('high'),
    bottom:min('low'),maxBright:max('white'),maxChange:max('big'),maxDiff:max('mad')})
 console.log(summary)
 assert(rows.every(r=>r.mode==='cab'&&r.lit>.77&&r.dist<=.13))
 assert.equal(summary.different,0)
 assert(summary.left> -1&&summary.right<1&&summary.top<1&&summary.bottom> -1)
 if(n>485)assert(summary.stops>=1)
})
