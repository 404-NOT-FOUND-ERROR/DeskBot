// Exercise four different mechanisms for twenty-four seconds. Check moving
// parts against neighbouring parts, not their own captive hinge or joint.
import {parkKit} from './park-kit.mjs'
import {surfaceCheck} from './surface-check.mjs'
import assert from 'node:assert/strict'
const {THREE:T}=await parkKit()
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
const {paperLight}=await import('../web/port/paperlights.js')
const {clear}=await import('../web/port/form.js')
const fps=+(process.argv[2]||30)
const detector=surfaceCheck(T)
const shape=root=>({root,feet:[],arms:[]})
const report={fps,frames:0,tests:0,problems:{},minGap:100,maxSpeed:0,maxAccel:0}
const movers={baker:['Lamp'],sky:['Sky'],maker:['Wind'],botany:['Port','Starboard']}
for(const [j,[field,parts]] of Object.entries(movers).entries()){
  const group=new T.Group(),pool=[]
  const {root,update}=paperLight(group,{a:{k:'rain',field:'botany'},b:{k:'sun',field,id:421+j},field},pool,{table:true})
  const by=k=>root.getObjectByName(k)
  const stand=shape(by('Stand')),left=shape(by('Before')),right=shape(by('Today')),bar=shape(by('Yoke'))
  const moving=parts.map(p=>shape(by(p)))
  const check=(a,b,label,t)=>{
    report.tests++
    const hit=detector.pair(a,b)
    if(hit){
      const k=field+' '+label
      const r=(report.problems[k]??={hits:0,t,first:hit.point})
      r.hits++
    }
  }
  const points=new Map()
  const track=part=>{
    const p=part.localToWorld(new T.Vector3(.351,.111,.27))
    if(points.has(part)){
      const [q,d]=points.get(part),delta=p.clone().sub(q).multiplyScalar(fps)
      if(d)report.maxAccel=Math.max(report.maxAccel,delta.distanceTo(d)*fps)
      report.maxSpeed=Math.max(report.maxSpeed,delta.length())
      points.set(part,[p,delta])
    }else points.set(part,[p])
  }
  for(let f=0;f<=fps*24;f++){
    const t=f/fps
    report.frames++
    update(t)
    root.updateWorldMatrix(true,true)
    detector.frame()
    for(const a of [left,right,...moving])track(a.root)
    for(const disk of [left,right]){
      const pt=disk.root.localToWorld(new T.Vector3(0,-.242,0))
      report.minGap=Math.min(report.minGap,pt.y-.178-.15)
    }
    check(left,right,'stamps',t)
    check(bar,stand,'frame',t)
    for(const part of moving){
      check(part,stand,'stand',t)
      check(part,bar,'back or stamps',t)
    }
    if(moving.length===2)check(moving[0],moving[1],'wings',t)
  }
  clear(root)
  pool.forEach(p=>p.dispose())
}
console.log(JSON.stringify(report))
assert.ok(report.minGap>0&&report.maxAccel<10&&report.maxSpeed<1.9)
assert.deepEqual(report.problems,{})
