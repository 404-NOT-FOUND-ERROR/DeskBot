import test from 'node:test'
import assert from 'node:assert/strict'
import {portFixture} from '../scripts/port-fixture.mjs'

const {map,paths,traffic,plan,f}=await portFixture('晴梨与风铃')
const {mapCode,firstMap,watershed,chance,gardenSoil,landscapePlan}=await import('../web/port/basin.js')
const {catalog,planGardens,gatePads}=await import('../web/port/parcels.js')
const {allotment,milestones}=await import('../web/port/gardenworks.js')
const {exportGlb}=await import('../web/port/parcel-glb.js')
const {assemble,kitVersion,recipe}=await import('../web/port/asset-kit.js')

test('the seed describes a repeatable coastline with local independent random streams',()=>{
  assert.equal(mapCode(' \n\u200d '),firstMap)
  assert.equal(mapCode('\u0065\u0301'),mapCode('é'))
  assert.equal(mapCode('🍐'.repeat(33)),'🍐'.repeat(32))
  const a=chance('a','banks'),b=chance('a','banks'),decor=chance('a','trees')
  for(let i=0;i<30;i++){decor();assert.equal(a(),b())}
  assert.deepEqual(watershed('原海图'),[])
  assert.deepEqual(watershed('晴梨与风铃'),watershed(firstMap))
  assert.notDeepEqual(watershed('海盐汽水'),watershed(firstMap))
  const districts=new Set()
  for(let i=0;i<95;i++){
    const rows=watershed('乐园'+i)
    assert(rows.length===7||rows.length===8)
    const rides=rows.map(r=>r.feature)
    assert(rides.includes('wheel')&&rides.includes('carousel'))
    districts.add(rows.map(r=>r.key).join())
    for(const r of rows)assert(r.village>0&&r.village<=1&&r.woods>=0&&r.woods<=1)
  }
  assert(districts.size>=5)
})
test('seed preview matches streets after installation, protects every sight line, and has walkable approaches',()=>{
  const {sites,report}=f.parks.layout
  const n=map.blocks.length
  const preview=landscapePlan(firstMap,map.bankSurvey)
  const again=planGardens(preview)
  assert.equal(map.blocks.length,n)
  assert.deepEqual(again.sites,sites)
  assert.deepEqual(again.report,report)
  assert(new Set(sites.map(s=>s.id)).size===sites.length)
  const range=report.map(s=>s.green)
  assert(Math.max(...range)-Math.min(...range)>25)
  for(const row of report)assert.equal(row.street+row.green+row.park,100)
  const widths=plan.regions.flatMap(r=>r.links.map(d=>d.width))
  assert(Math.max(...widths)>1.46*Math.min(...widths))
  for(const r of plan.regions) {
    assert(gardenSoil(r,r.x,r.z))
    assert(map.canWalk(...r.entry))
    assert(paths.walkPath([-2.67,8.465],r.entry).length)
    if(r.outlook)assert(paths.walkPath(r.entry,r.outlook).length)
    for(const s of r.sites){
      for(const [x,z,size] of gatePads(s)){
        assert(size>0)
        assert(!map.canWalk(x,z),s.id)
        assert(map.around(x,z).some(p=>p.parcel===s.id))
      }
    }
  }
})
test('building progress and its temporary exhibition can run backwards without touching town history',()=>{
  const a=allotment(firstMap,plan.regions.find(r=>r.feature==='wheel'))
  assert(a.lots.length)
  const goal=a.lots[0].goal
  const w={stats:{[a.event]:0},tick:100,tidings:{kept:[{from:4,tick:98,k:'swell',field:a.field}]}}
  assert.equal(milestones(a,w).news.from,4)
  for(const [fraction,phase] of [[0,0],[.456,1],[.85,2],[1,3],[0,0]]){
    w.stats[a.event]=Math.ceil(fraction*goal)
    const frozen=JSON.stringify(w)
    const lot=milestones(a,w).plans[0]
    assert.equal(lot.phase,phase)
    assert(lot.remaining>=0)
    assert.equal(JSON.stringify(w),frozen)
  }
  w.tick=98+5*48
  assert.equal(milestones(a,w).news,undefined)
  w.tick=96
  assert.equal(milestones(a,w).news,undefined)
})
test('travellers take separate paths around an opposing guest without a snap on arrival',()=>{
  const at=plan.regions.find(r=>r.feature==='carousel').entry
  const next=[at[0]+1.56,at[1]+.681]
  assert(map.canWalk(...next))
  const a=traffic.walker(19,...at),b=traffic.walker(2000,...next)
  b.tourist=true
  traffic.shareSidewalk(a,[b])
  assert(traffic.send(a,next))
  assert(traffic.send(b,at))
  let nearest=Infinity
  for(let i=0;i<270;i++){
    traffic.stride(a,1/30,[a])
    traffic.stride(b,1/30,[a,b])
    const d=Math.hypot(a.x-b.x,a.z-b.z)
    nearest=Math.min(nearest,d)
    for(const o of [a,b])assert(map.canWalk(o.x,o.z))
  }
  assert(nearest>=traffic.narrowPass-1e-6)
  assert(a.distance+b.distance>1)
})
test('portable street models have a closed animation, a usable recipe and no external reference',()=>{
  for(const kind of Object.keys(catalog)){
    const options={kind,biome:'apple',variation:0,scale:.964}
    const bytes=exportGlb(options)
    const ints=new DataView(bytes.buffer)
    assert.equal(ints.getUint32(0,true),0x46546c67)
    assert.equal(ints.getUint32(4,true),2)
    assert.equal(ints.getUint32(8,true),bytes.length)
    const n=ints.getUint32(12,true)
    const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)))
    assert(!doc.buffers.some(b=>b.uri)&&!doc.images)
    assert(doc.meshes.length&&doc.materials.length&&doc.nodes.length)
    const meta=doc.scenes[0].extras.recipe
    assert.equal(meta.format,kitVersion)
    assert.deepEqual(recipe(meta),recipe(options))
    assert(meta.size.every(t=>t>0))
    assert(meta.triangles>0&&Number.isInteger(meta.triangles))
    const a=assemble(options)
    try {
      if(a.duration){
        assert(doc.animations?.[0]?.channels.length)
        const matrices=a.pivots.map(m=>m.matrixWorld.clone())
        a.sample(a.duration)
        a.root.updateMatrixWorld(true)
        a.pivots.forEach((m,i)=>m.matrixWorld.elements.forEach((v,j)=>
          assert(Math.abs(v-matrices[i].elements[j])<.00001,kind+' loop')))
      }else assert(!doc.animations)
    }finally{a.dispose()}
    assert.equal(ints.getUint32(20+n,true),doc.buffers[0].byteLength)
  }
  for(const v of [null,[],{format:'v0'},{kind:'toString'},{kind:['wheel']},{scale:0},{scale:2.5},{variation:7.2},{biome:'None'}])
    assert.throws(()=>recipe(v))
})


// Captured at the flower stall during a seven-day run. Two people are
// talking by the fence; the others fill the two usual escape lanes.
function jamTest(){
  const hits=[]
  for(const [x,z] of [[-7.88,-5.6],[-7.95,-5.71],[-7.89,-5.48],[-7.92,-5.56],[-8.09,-5.39],[-9.86,-7.33]]){
    const stops=[[-7.65,-6.71,9,8],[-5.93,-7.24,8,9],[-8.59,-8.31,3],[-6.01,-6.11,10]]
    const a=traffic.walker(0,x,z,2.11,1.886)
    const party=[a,...stops.map(([u,v,id,q])=>Object.assign(traffic.walker(id,u,v),{chatWith:q}))]
    a.chatWith=7
    if(!traffic.send(a,[8.91,8.75]))throw Error("no route")
    let open=0,near=99,off=0
    for(let j=0;j<480;j++){
      for(const p of party){
        traffic.stride(p,1/30,party,p===a?2.142:1)
        if(!map.canWalk(p.x,p.z))off++
        for(const b of party)if(b!==p)near=Math.min(near,Math.hypot(b.x-p.x,b.z-p.z))
      }
      if(!open&&Math.hypot(x-a.x,z-a.z)>1.2)open=(j+1)/30
    }
    hits.push({x,z,open,near,off,end:Math.hypot(8.91-a.x,8.75-a.z)})
  }
  return hits
}
test('the pinched corner at the garden does not trap someone leaving for the harbour',()=>{
  for(const {x,z,open,near,off,end} of jamTest()){
    assert(open>0&&open<5,'stalled at '+[x,z])
    assert(near>=traffic.narrowPass-1e-6)
    assert.equal(off,0)
    assert(end<.08)
  }
})

test('all four flying silhouettes stay in the advertised volume as weather changes',async()=>{
  const {passes,corridor,windWatch}=await import('../web/port/updraft.js')
  const {THREE:T}=window
  const flight=passes(plan)
  assert(flight.length>=2&&flight.includes('belfry'))
  assert.deepEqual(flight,passes(plan))
  assert.equal(new Set(flight).size,flight.length)
  const max=[],v=new T.Vector3()
  for(const key of flight){
    const district=plan.regions.find(r=>r.key===key)
    const pass=corridor(district,f.parks.layout,plan.seed)
    assert(map.canWalk(pass.x,pass.z))
    assert(paths.walkPath(district.entry,[pass.x,pass.z]).length)
    assert.equal(pass.key,'gust-'+key)
    for(const p of f.parks.layout.sites)
      if(Math.hypot(p.x-pass.x,p.z-pass.z)<pass.pad+p.pad)assert(pass.y-.991>=p.y+p.h+.4)
    max.push(pass)
  }
  for(let variation=0;variation<4;variation++){
    const pass=max[variation%max.length]
    const root=new T.Group()
    const view=windWatch(root,f,{...pass,recipe:{...pass.recipe,variation,scale:1}})
    let lo=Infinity,hi=-Infinity,d2=0
    for(let j=0;j<412;j++){
      if(j%103===0){
        const at=view.animal.position.clone()
        view.climate({sky:['rain','wind','snow','clear'][j/103]})
        view.update(j? (j-1)*.118:0)
        assert(view.animal.position.equals(at))
      }
      view.update(j*.118)
      root.updateMatrixWorld(true)
      root.traverse(o=>{
        if(!o.isMesh)return
        const pos=o.geometry.attributes.position
        for(let k=0;k<pos.count;k++){
          v.fromBufferAttribute(pos,k).applyMatrix4(o.matrixWorld)
          d2=Math.max(d2,(v.x-pass.x)**2+(v.z-pass.z)**2)
          lo=Math.min(lo,v.y-pass.y);hi=Math.max(hi,v.y-pass.y)
        }
      })
    }
    assert(Math.sqrt(d2)<pass.pad)
    assert(lo>-.991&&hi<pass.h-.991)
  }
})
