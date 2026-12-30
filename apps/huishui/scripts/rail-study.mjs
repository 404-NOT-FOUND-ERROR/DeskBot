// Probe the actual WebGL passenger/axle transforms with no window, database
// or clock. Distances are in town units. Tests use a conservative envelope
// around the wooden sill and tread, not their rounded mesh corners.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {portFixture} from './port-fixture.mjs'
const {f}=await portFixture()
const T=window.THREE
const {circuit}=await import('../web/port/ranges.js')
const {riders,openDoor,deck,step,platform,chord,halt,tyre,axle,gauge,rideHeight,doorZ}=await import('../web/port/midway.js')
const {stopsAt,service,tickRail,railFrame,where}=await import('../web/port/tramline.js')
const {cars,crowd,draw}=f.depot,move=new T.Vector3(),mat=new T.Matrix4()
const fine=n=>+n.toFixed(6)
const report={stationFrames:0,riderFrames:0,soleVertices:0,doorPoints:0,minDoor:5,minGap:5,maxSeatJump:0,maxVelocity:0,maxBootRate:0,maxTurn:0,airSteps:0,maxSuspended:0,footFaults:0,maxSink:0,deckOffset:0,examples:[],rail:[]}
function probe(n=120){
 for(const [at,s] of stopsAt.entries())for(let side of [1,-1]){
    const line=service(),d=line.trams[0],bay=line.bays[at]
    line.trams[1].at=(at+2)%4
    line.trams[1].s=stopsAt[line.trams[1].at]
    d.s=s;d.at=at;bay.side=side
    const [x,z,yaw]=circuit(s),delta=chord(s).offset
    const place=new T.Matrix4().makeRotationY(yaw).setPosition(x,rideHeight,z).invert()
    const prev=new Map(),before=new Map()
    for(let k=0;k<=Math.ceil(halt*n);k++){
      const t=Math.min(k/n,halt-1e-7)
      d.dwell=halt-t;d.door=openDoor(d.dwell)
      line.time=t;draw(line)
      const pair=riders(line).filter(q=>q.station===at)
      assert.equal(pair.length,2)
      const [a,b]=pair
      report.minGap=Math.min(report.minGap,Math.hypot(a.x-b.x,a.z-b.z))
      const left=cars[0].door[0].position.z+.222,right=cars[0].door[1].position.z-.222
      for(const q of pair){
        const m=crowd.guests[q.rider],r=prev.get(q.rider)
        m.g.updateWorldMatrix(true,true)
        if(r){
          const dx=Math.hypot(q.x-r.x,q.z-r.z,q.y-r.y)
          report.maxVelocity=Math.max(report.maxVelocity,n*dx)
          report.maxTurn=Math.max(report.maxTurn,n*Math.abs(Math.atan2(Math.sin(q.yaw-r.yaw),Math.cos(q.yaw-r.yaw))))
          if(Math.abs(r.sat-q.sat)>.001)report.maxSeatJump=Math.max(report.maxSeatJump,dx)
        }
        prev.set(q.rider,q)
        assert(m.g.visible)
        report.riderFrames++
        let contact=1
        m.g.traverse(o=>{
          if(!o.isMesh||o.material.transparent)return
          const boot=m.shoes.indexOf(o.parent)
          const door=Math.abs(q.x-.835-delta)<.507
          if(boot<0&&!door)return
          mat.multiplyMatrices(place,o.matrixWorld)
          let low=3,high=0
          const p=o.geometry.attributes.position
          for(let j=0;j<p.count;j++){
             move.fromBufferAttribute(p,j).applyMatrix4(mat)
             const x=move.x-delta,y=move.y,z=move.z
             if(door&&x>.673&&x<.931){
               const end=Math.min(z-left,right-z)
               report.doorPoints++
               report.minDoor=Math.min(report.minDoor,end)
             }
             if(boot<0)continue
             report.soleVertices++
             const tread=cars[0].foot
             const limit=tread.position.x+.188*tread.scale.x
             let ground=0
             if(x<.8045)ground=deck
             else if(x<=limit&&Math.abs(z-doorZ)<.501)ground=step+.008
             else if(move.x>=.996)ground=platform
             low=Math.min(low,y-ground)
             high=Math.max(high,y)
          }
          if(boot<0)return
          if(low<-.001){
             report.footFaults++
             if(-low>report.maxSink){
                report.maxSink=-low
                report.examples.push({at,side,t:fine(t),r:q.phase,leg:boot,depth:fine(-low)})
             }
          }
          if(!q.sat)contact=Math.min(contact,low)
          const mKey=q.rider*2+boot,last=before.get(mKey)
          const pos=move.set(0,0,.046).applyMatrix4(mat).clone()
          if(last)report.maxBootRate=Math.max(report.maxBootRate,last.distanceTo(pos)*n)
          before.set(mKey,pos)
        })
        if(q.sat===0&&contact>.006){
           report.airSteps++
           report.maxSuspended=Math.max(report.maxSuspended,contact)
        }
      }
      report.stationFrames++
    }
 }
}
probe()
function run(rate,duration=110){
 const line=service(),last=new Map(),previous=new Map()
 const trace={rate,frames:0,axles:0,riders:0,unchangedCruise:0,vary:0,maxTyreError:0,slip:0,maxRiderMove:0,maxYaw:0,visits:new Set()}
 for(let i=0;i<=rate*duration;i++){
   const t=i/rate
   while(line.time+1/48<=t+1e-8)tickRail(line,1/48)
   const frame=railFrame(line,t-line.time)
   draw(frame)
   const ps=riders(frame)
   assert.equal(ps.length,6)
   assert.equal(new Set(ps.map(q=>q.rider)).size,6)
   for(const q of ps){
      const g=crowd.guests[q.rider].g,l=last.get(q.rider)
      assert(g.visible&&g.position.toArray().every(Number.isFinite))
      if(l){
        trace.maxRiderMove=Math.max(trace.maxRiderMove,l.position.distanceTo(g.position))
        const dy=Math.abs(Math.atan2(Math.sin(l.angle-g.rotation.y),Math.cos(l.angle-g.rotation.y)))
        trace.maxYaw=Math.max(trace.maxYaw,dy)
      }
      last.set(q.rider,{position:g.position.clone(),angle:g.rotation.y})
      trace.riders++
   }
   for(const d of frame.trams){
      const car=cars[d.id]
      if(d.dwell)trace.visits.add(where(d))
      assert(!d.door||!d.speed)
      car.car.updateWorldMatrix(true,true)
      const prev=previous.get(d.id)
      if(prev?.speed>3.84699&&d.speed>3.84699){
        const v=(d.distance-prev.distance)*rate
        trace.unchangedCruise+=v<.01?1:0
        trace.vary=Math.max(trace.vary,Math.abs(v-d.speed))
      }
      const axlePoints=[]
      for(const w of car.wheels){
        const [x,z]=circuit(d.s+w.end*axle,w.side*gauge)
        const dot=move.setFromMatrixPosition(w.axle.matrixWorld).clone()
        const err=Math.hypot(x-dot.x,dot.y-tyre-rideHeight,z-dot.z)
        trace.maxTyreError=Math.max(err,trace.maxTyreError)
        const stamp={dot,ang:w.rotor.rotation.x}
        if(prev){
            const a=prev.points[axlePoints.length]
            trace.slip=Math.max(trace.slip,Math.abs(dot.distanceTo(a.dot)-(stamp.ang-a.ang)*tyre))
        }
        axlePoints.push(stamp)
        trace.axles++
      }
      previous.set(d.id,{speed:d.speed,distance:d.distance,points:axlePoints})
   }
   trace.frames++
 }
 return {...trace,visits:[...trace.visits],transfers:line.transfers}
}
for(const rate of [24,30,48,60,120])report.rail.push(run(rate))
report.examples=report.examples.slice(-7)
const raw=JSON.stringify(report,(k,v)=>typeof v==='number'?fine(v):v,2)
if(process.argv[2])writeFileSync(process.argv[2],raw+'\n')
console.log(raw)
assert(report.minDoor>0&&report.minGap>.742&&report.airSteps===0&&report.footFaults===0&&report.maxVelocity<2.75)
for(const r of report.rail)assert(r.maxTyreError<1e-5&&r.slip<3e-5&&r.maxRiderMove*r.rate<4.322&&r.vary<.001&&r.unchangedCruise===0&&r.visits.length===4&&r.transfers>=12)
