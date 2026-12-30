// The same world geometry, access rules and route planner as the app.
// This is a stress fixture. All possible banks are present simultaneously.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {portFixture} from './port-fixture.mjs'
import {course} from '../web/port/fairway.js'
import {banks,bankPoint,gate,treatments} from '../web/port/survey.js'
const {map,paths}=await portFixture()
const {activeSoil,surveyGround}=await import('../web/port/banks.js')
const {standing}=await import('../web/port/fieldwalk.js')
const {floor,bareFloor,canWalk}=map
const list=Object.values(banks)
const w={estates:{lands:Object.fromEntries(list.map(q=>[q.k,{k:q.k,phase:6,who:q.i%12,
 style:q.k==='crook'?'frog':'local',field:q.field,history:[],fixes:[]}]))}}
const before={}
for(const q of list){
 const ar=before[q.k]=[]
 for(let i=-6;i<=6;i+=.25)for(let j=-6;j<=q.len+1;j+=.25){
   const p=bankPoint(q,i,j)
   if(canWalk(...p))ar.push([...p,floor(...p)])
 }
 assert.ok(!canWalk(...gate(q)),q.k+' crossed before the bridge')
}
function places(w){if(surveyGround(w,bareFloor))paths.refreshPaths()}
places(w)
const report={trails:[],samples:0,off:0,lost:0,shapes:0,models:0,invalid:0}
function walkRoute(q,start,end){
 const walk=paths.walkPath(start,end)
 assert.ok(walk.length>1,'no path '+q.k)
 const last=walk.at(-1)
 assert.ok(Math.hypot(last[0]-end[0],last[1]-end[1])<.21,'missed '+q.k)
 let step=0,len=0
 for(let i=1;i<walk.length;i++){
   const [x,z]=walk[i-1],dx=walk[i][0]-x,dz=walk[i][1]-z
   len+=Math.hypot(dx,dz)
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*25))
   let v=floor(x,z)
   for(let j=1;j<=n;j++){
     const u=x+dx*j/n,t=z+dz*j/n,y=floor(u,t)
     report.samples++
     if(activeSoil(u,t))step=Math.max(step,Math.abs(y-v))
     if(!canWalk(u,t)||!Number.isFinite(y))report.off++
     v=y
   }
 }
 return {len:+len.toFixed(1),step:+step.toFixed(3)}
}
for(const q of list){
 const g=gate(q),p=standing(q.k,15)
 assert.ok(canWalk(...g)&&p.length>=10&&p.every(pt=>canWalk(...pt)),q.k+' entrance')
 assert.ok(!canWalk(q.x,q.z),'walked through a building')
 const lost=before[q.k].filter(([x,z])=>!canWalk(x,z)).length
 report.lost+=lost
 report.trails.push({bank:q.k,places:p.length,before:before[q.k].length,lost,
    to:walkRoute(q,map.paths.home,g),back:walkRoute(q,g,map.paths.home)})
}
places({})
for(const q of list){
 assert.ok(!canWalk(...gate(q)),'ghost bridge after restore')
 assert.ok(before[q.k].every(([x,z,y])=>canWalk(x,z)&&floor(x,z)===y))
}
// Sample the outside edge of the swimmer's paddles, not only its centre.
const wet=report.sailing={routes:0,samples:0,hits:0,contacts:0,margin:999}
const sailed=list.filter(q=>q.k!=='crook')
for(const a of sailed)for(const b of sailed){
 if(a.area===b.area)continue
 const path=course({from:a.k,to:b.k})
 wet.routes++
 for(let i=0,n=Math.ceil(2*path.length);i<=n;i++){
    const {x,z,yaw}=path.sample(i/n)
    if(!i||i===n){
       const end=i?b:a
       assert.ok(Math.hypot(end.x-x,end.z-z)<.001)
    }
    assert.ok(Number.isFinite(x+z+yaw))
    wet.samples++
    for(const q of sailed){
       if(a===q||b===q)continue
       const d=Math.hypot(q.x-x,q.z-z)
       wet.margin=Math.min(wet.margin,d-6.43-3.32)
       if(d<9.75)wet.contacts++
    }
    for(let u=0;u<9;u++){
       const f=u*Math.PI/4,r=u===8?0:3.32
       const h=bareFloor(x+r*Math.cos(f),z+r*Math.sin(f))
       if(!Number.isFinite(h)||h>=0)wet.hits++
    }
 }
}
assert.ok(!wet.contacts&&!wet.hits,JSON.stringify(wet))
const {waterfront}=await import('../web/port/sitefilm.js')
const {lofts}=await import('../web/port/loft.js')
const {group}=await import('../web/port/form.js')
const seen=new WeakSet()
function verify(node){
 node.updateWorldMatrix(true,true)
 report.models++
 node.traverse(o=>{
   if(!o.matrixWorld.elements.every(Number.isFinite))report.invalid++
   if(!o.geometry||seen.has(o.geometry))return
   seen.add(o.geometry)
   report.shapes++
   for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))report.invalid++
   if(o.geometry.index){
     const n=o.geometry.attributes.position.count
     if(!o.geometry.index.array.every(i=>i<n))report.invalid++
   }
 })
}
const g=group(null)
const {lands}=w.estates
w.estates.log=[]
w.estates.houses=Array.from({length:12},(_,who)=>({who,history:[],pieces:[],field:'baker',stage:1,base:'home'}))
w.people=w.estates.houses.map(h=>({id:h.who,place:'home'}))
w.identity={wear:'moon'}
const port=waterfront(g)
for(let phase=1;phase<=6;phase++){
 for(const r of Object.values(lands))r.phase=phase
 port.sync(w);port.update(.125,false,false);verify(g)
}
for(const [k,type] of Object.entries({plume:'garden',wheat:'vane',birch:'chimes',mirage:'well'})){
 const r=lands[k]
 Object.assign(r,{common:type,bundle:61,steward:2})
 for(let phase=1;phase<=6;phase++){
    Object.assign(r,{phase,history:[{id:987,lot:k,phase,type:['','drawCommon','commonsBridge','commonsBuild','commonsBuild','commonsBuild','commonsOpen'][phase],actors:[2,3],steward:r.steward,common:type,bundle:phase===6?61:null,fixes:[],source:{k:'rain',carrier:'dew'}}]})
    port.sync(w)
    port.start(k+'.987',1304,854,false)
    for(const dt of [.7,1.138,1.962,2.5]){
      port.update(dt,false,false)
      verify(g)
    }
    port.close()
 }
}
for(const type of Object.keys(treatments)){
 const r=lands.crook
 const id=902
 r.damage={type,left:3}
 r.history=[{id,type:'breakage',lot:r.k,phase:6,damage:type,breakage:3,fixes:r.fixes,actors:[],source:{k:'magnet',carrier:'owl'}}]
 port.sync(w);port.start('crook.'+id,1480,900,false)
 for(const dt of [.5,1.3,2.5,2.3]){port.update(dt,false,false);verify(g)}
 port.close()
 delete r.damage;r.fixes.push(type)
}
port.sync(w);verify(g)
port.sync({})
const travel={from:'petals',to:'mirage',began:3,due:21,depart:19,seed:11,held:63,source:{k:'newMoon',from:17}}
const past={k:travel.from,phase:0,seed:11,fixes:[],history:[{id:19,type:'driftOff',phase:0,lot:travel.from,actors:[],turtle:travel,source:travel.source}]}
const toy={tick:3,estates:{log:[],houses:[],passage:travel,beds:{petals:past},lands:{}}}
for(let n=3;n<travel.due;n++){
 toy.tick=n;port.sync(toy)
 const camera=port.start('petals.sail',1008,814,false)
 assert.ok(Object.values(camera).every(Number.isFinite))
 port.update(.46,false,false);verify(g)
}
port.start('petals.19',943,1208,false)
for(const dt of [.142,1,1.7,2.66]){port.update(dt,false,false);verify(g)}
port.close();port.sync({})
assert.equal(g.children.length,0)
const room=lofts(g)
for(const k of ['baker','frog','maker','botany','sky'])for(const stage of [0,1,2]){
 Object.assign(w.estates.houses[0],{field:k==='frog'?'baker':k,style:k==='frog'?'frog':'local',stage,
   pieces:[{k:'snow'},{k:'magnet'},{k:'frog'}]})
 room.sync(w);room.start('0',1452,960);room.update(.9,false);verify(g);room.close()
}
assert.equal(report.lost,0)
assert.equal(report.invalid,0)
assert.equal(report.off,0)
assert.equal(g.children.length,0)
writeFileSync(new URL('../reports/isle-trails.json',import.meta.url),JSON.stringify(report,null,2)+'\n')
console.log('islands',report.trails.length,report.samples,'samples',report.shapes,'unique geometries',report.off,'off trail')
