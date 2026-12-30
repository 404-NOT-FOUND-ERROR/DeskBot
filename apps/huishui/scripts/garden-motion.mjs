// Kinematic sweep of both operating rides. Use the actual transformed
// vertices of the coaches, their passengers, the deck and nested joints.
import {parkKit} from './park-kit.mjs'
import {surfaceCheck} from './surface-check.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {assemble,THREE:T}=await parkKit()
const {merry,ferris}=await import('../web/port/skyworks.js')
const steps=Number(process.argv[2]||720)
assert(Number.isInteger(steps)&&steps>=72&&steps<=5000)
const report={steps,runs:[],hits:0,notes:[]}
const actor=root=>({root,feet:[],arms:[]})
const rf=v=>Math.round(v*1e5)/1e5
for(const kind of ['wheel','carousel'])for(let variant=0;variant<4;variant++){
  const art=assemble({kind,biome:kind==='wheel'?'sky':'honey',variation:variant})
  const {seats,rotor}=art.station,detector=surfaceCheck(T),pt=new T.Vector3()
  const list=seats.map(p=>actor(p.seat))
  const anchors=art.root.children.filter(m=>m.isMesh).map(actor)
  const limits={top:-10,bottom:20,radial:0,axial:0,cant:0,travel:0,separation:20,crown:20}
  const wheeled=kind==='wheel'
  let prev
  function clash(q,b,at,t){
    const hit=detector.pair(q,b)
    if(!hit)return
    if(report.hits++<8)report.notes.push({kind,variant,at,t,point:hit.point})
  }
  function detail(){
    const extents=[]
    for(const {seat,a,guest} of seats){
      const box=new T.Box3()
      const m=seat.matrixWorld.elements
      if(wheeled)limits.cant=Math.max(limits.cant,Math.abs(Math.atan2(m[1],m[0])))
      let highest=-20
      seat.traverseVisible(o=>{
        if(!o.isMesh)return
        const pos=o.geometry.attributes.position
        for(let i=0;i<pos.count;i++){
          pt.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
          const {x,y,z}=pt
          if(wheeled){
            limits.axial=Math.max(limits.axial,Math.abs(z))
          }else{
            limits.radial=Math.max(limits.radial,Math.hypot(x,z))
          }
          box.expandByPoint(pt)
          highest=Math.max(highest,y)
        }
      })
      limits.top=Math.max(limits.top,highest)
      limits.bottom=Math.min(limits.bottom,box.min.y)
      if(guest){
        // A rotated axis-aligned bounding box substantially overstates
        // the height of a pointed ear. Project actual vertices on the
        // seat's own normal for the hanging cars.
        const basis=new T.Matrix4(),inv=new T.Matrix4()
        if(wheeled)inv.copy(seat.matrixWorld).invert()
        const cap=wheeled?-.351:merry.soffit
        let peak=-Infinity
        guest.head.traverseVisible(o=>{
          if(!o.isMesh)return
          const pos=o.geometry.attributes.position
          basis.multiplyMatrices(inv,o.matrixWorld)
          const m=basis.elements
          for(let j=0;j<pos.count;j++)peak=Math.max(peak,m[1]*pos.getX(j)+m[5]*pos.getY(j)+m[9]*pos.getZ(j)+m[13])
        })
        limits.crown=Math.min(limits.crown,cap-peak)
      }
      extents.push(box)
    }
    return extents
  }
  function pose(){
    return art.pivots.map(p=>p.matrixWorld.clone())
  }
  art.sample(0)
  art.root.updateMatrixWorld(true)
  const start=pose(),checkpoints=Math.min(steps,144)
  let checks=0
  for(let i=0;i<=steps;i++){
    art.sample(art.duration*i/steps)
    art.root.updateMatrixWorld(true)
    const next=pose()
    if(prev)next.forEach((p,j)=>{
      limits.travel=Math.max(limits.travel,pt.setFromMatrixPosition(p).distanceTo(new T.Vector3().setFromMatrixPosition(prev[j])))
    })
    prev=next
    // Test all phases of the primary drive. Expensive vertex bounds are
    // sampled independently of the whole-period transform checks.
    if(i%Math.max(1,Math.round(steps/checkpoints)))continue
    checks++
    const boxes=detail()
    detector.frame()
    for (let j=0;j<list.length;j++){
      const k=(j+1)%list.length
      const p=boxes[j],q=boxes[k]
      const sep=Math.hypot(...['x','y','z'].map(a=>Math.max(0,p.min[a]-q.max[a],q.min[a]-p.max[a])))
      limits.separation=Math.min(limits.separation,sep)
      if(!sep)clash(list[j],list[k],'adjacent-'+j,i)
      if(wheeled&&p.min.y<2.06)for(const item of anchors)clash(list[j],item,'frame-'+j,i)
    }
  }
  const closure=Math.max(...start.flatMap((p,i)=>p.elements.map((v,j)=>Math.abs(prev[i].elements[j]-v))))
  const row={kind,variant,coaches:seats.length,riders:seats.filter(s=>s.guest).length,checks,closure:rf(closure),
    ...Object.fromEntries(Object.entries(limits).filter(([k])=>!(wheeled&&k==='radial'||!wheeled&&['axial','cant'].includes(k))).map(([k,v])=>[k,rf(v)])),
    deck:rf(limits.bottom-(wheeled?ferris.platform:merry.deck))}
  report.runs.push(row)
  console.log(JSON.stringify(row))
  art.dispose()
}
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n')
console.log(report.hits,JSON.stringify(report.notes))
assert.equal(report.hits,0)
for (const r of report.runs) {
  assert(r.deck>.07&&r.closure<.00001&&r.crown>.04&&r.separation>.025)
  if(r.kind==='wheel')assert(r.cant<.024 && r.axial<ferris.axial-.074)
  else assert(r.radial<2.42&&r.top<merry.soffit)
}
