// Use the actual port and rigged cargo. Ground() consumes all texture
// random numbers but no raster output is needed for a triangle sweep.
import {parkKit} from './park-kit.mjs'
import {surfaceCheck} from './surface-check.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const {THREE:T}=await parkKit()
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
const {wharf}=await import('../web/port/freighter.js')
const {berth:b,circuit}=await import('../web/port/dockwork.js')
const {skuas}=await import('../web/port/wildlife.js')
const {ground}=await import('../web/port/fields.js')
const {quarters}=await import('../web/port/districts.js')
const {dice}=await import('../web/port/form.js')
const fps=Number(process.argv[2]||24)
assert(Number.isInteger(fps)&&fps>=3&&fps<=120)
const root=new T.Group(), land=new T.Group(),flock=new T.Group()
const f={foam:0xfffdee,glass:0xffdd99,glows:[]}
ground(land,'east',f,dice(91031+17891*(quarters.indexOf('east')+1)))
const play=wharf(root,f,0),birds=skuas(flock)
const actor=root=>({root,feet:[],arms:[]})
const [pier,base,arm,box,tug]=root.children.map(actor)
const shelf=actor(land.children[1]),hill=actor(land.children[0])
const gulls=flock.children.map(actor)
tug.root.getObjectByName('Foam').visible=tug.root.getObjectByName('Steam').visible=false
const detector=surfaceCheck(T)
const report={fps,frames:0,tests:0,intersections:{},problems:[],maxJump:0,maxSlip:0,maxDockError:0}
const p=new T.Vector3(), last=new T.Vector3(), hook=new T.Vector3()
function check(left,right,id,time){
  report.tests++
  const hit=detector.pair(left,right)
  if(hit){
    if(!report.intersections[id])report.problems.push({id,time,at:hit.point.map(n=>+n.toFixed(4))})
    report.intersections[id]=(report.intersections[id]||0)+1
  }
}
for(let i=0;i<=fps*circuit;i++){
  const t=i/fps,a=play(t,i?1/fps:0,true,false)
  birds(t)
  detector.frame()
  report.frames++
  check(tug,shelf,'tug-rock',t)
  check(tug,hill,'tug-bank',t)
  check(tug,pier,'tug-pier',t)
  check(tug,arm,'tug-crane',t)
  check(box,shelf,'cargo-rock',t)
  check(box,base,'cargo-base',t)
  check(box,hill,'cargo-bank',t)
  if(a.state!=='quay'&&a.y>b.quay+.001)check(box,pier,'cargo-pier',t)
  if(a.state!=='deck'&&a.y>b.deck+a.heave+.001)check(box,tug,'cargo-tug',t)
  for(let k=0;k<gulls.length;k++){
    const g=gulls[k]
    for(let j=0;j<k;j++)check(g,gulls[j],'birds '+j+'-'+k,t)
    check(g,arm,'bird-crane',t)
    check(g,tug,'bird-tug',t)
    check(g,box,'bird-cargo',t)
  }
  box.root.getWorldPosition(p)
  if(i)report.maxJump=Math.max(report.maxJump,p.distanceTo(last)*fps)
  last.copy(p)
  if(a.state==='sling'){
    arm.root.localToWorld(hook.set(0,a.hook,b.r))
    p.y+=b.bail
    report.maxSlip=Math.max(report.maxSlip,p.distanceTo(hook))
  }
  if(a.state==='deck'){
    tug.root.worldToLocal(p)
    report.maxDockError=Math.max(report.maxDockError,p.distanceTo(hook.set(b.hold,b.deck,0)))
  }
}
console.log(JSON.stringify(report,null,2))
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n')
assert(report.maxSlip<1e-5&&report.maxDockError<1e-5&&report.maxJump<3)
assert.equal(report.problems.length,0)
