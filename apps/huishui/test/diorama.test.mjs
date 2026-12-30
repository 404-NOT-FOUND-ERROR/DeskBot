import test from 'node:test'
import assert from 'node:assert/strict'
import {portFixture} from '../scripts/port-fixture.mjs'

const {plan,map}=await portFixture('晴梨与风铃')
const {landscapePlan}=await import('../web/port/basin.js')
const {planGardens}=await import('../web/port/parcels.js')
const {allotment}=await import('../web/port/gardenworks.js')
const {assembleDistrict,districtOptions,readDistrict}=await import('../web/port/diorama.js')
const {packAsset}=await import('../web/port/parcel-glb.js')
const cfg=(region,mode,w)=>districtOptions(plan.seed,region,mode,w)
const hazel=plan.regions.find(r=>r.key==='hazel')
const almost=(x,y)=>assert(Math.abs(x-y)<.000003,x+' ≠ '+y)
const parse=bytes=>{
  const buf=Buffer.from(bytes)
  assert.equal(buf.readUInt32LE(8),buf.length)
  const end=buf.readUInt32LE(12)+20
  const doc=JSON.parse(buf.toString('utf8',20,end))
  const values=n=>{
    const a=doc.accessors[n],view=doc.bufferViews[a.bufferView]
    const offset=end+8+(view.byteOffset||0)+(a.byteOffset||0)
    const count=a.count*({SCALAR:1,VEC3:3,VEC4:4}[a.type])
    assert.equal(a.componentType,5126)
    return Array.from(new Float32Array(buf.buffer,buf.byteOffset+offset,count))
  }
  return {doc,values}
}

test('street plan round trips independently of the currently displayed garden',()=>{
  const draft=landscapePlan(plan.seed,map.bankSurvey)
  planGardens(draft)
  for(const r of plan.regions){
    const sample=cfg(r,'complete')
    assert.deepEqual(readDistrict({...sample,extra:'not retained'},draft),sample)
    assert.deepEqual(readDistrict(sample,plan),sample)
  }
  const value=cfg(hazel,'complete')
  for(const key of ['edition','format','district','seed','parcels','mode','phases']){
    assert.throws(()=>readDistrict({...value,[key]:'constructor'},plan))
  }
  for(const phases of [1,{},null,[.5],[4],[-1],['2'],[null]]){
    assert.throws(()=>readDistrict({...cfg(hazel,'progress'),phases},plan))
  }
})

test('only the projected phases leave the town, never the history',()=>{
  const {event,lots}=allotment(plan.seed,hazel)
  assert(lots.length>0)
  for(const [i,part] of [0,.51,.88,1].entries()){
    const state={stats:{[event]:Math.ceil(lots[0].goal*part)},owner:'PRIVATE',tidings:{kept:[{who:'PRIVATE'}]}}
    const before=JSON.stringify(state)
    const recipe=cfg(hazel,'progress',state)
    assert.equal(recipe.phases[0],i)
    const asset=assembleDistrict(plan,recipe)
    try {
      assert.equal(asset.meta.lots.find(q=>q.id===lots[0].id).phase,i)
      const {doc}=parse(packAsset(asset))
      assert.equal(doc.animations[0].name,'Loop')
      assert(!JSON.stringify(doc).includes('PRIVATE'))
      assert.equal(JSON.stringify(state),before)
      assert.deepEqual(readDistrict(doc.scenes[0].extras.recipe,plan),recipe)
    } finally {asset.dispose()}
  }
})

test('all districts retain site IDs, scale, yaw, soil height and a complete final pose',()=>{
  for(const r of plan.regions){
    const asset=assembleDistrict(plan,cfg(r,'grow'))
    try {
      const {doc,values}=parse(packAsset(asset))
      const {lots,townOrigin}=doc.scenes[0].extras.recipe
      const clip=doc.animations[0]
      assert.equal(lots.length,r.sites.length)
      assert.equal(clip.name,'Growth')
      const paths=clip.channels.filter(m=>m.target.path==='scale')
      for(const site of r.sites){
        const {id,x,y,z,scale,angle}=site
        const lot=lots.find(l=>l.id===id)
        assert.equal(lot.kind,site.kind)
        assert.equal(lot.phase,3)
        almost(lot.scale,scale);almost(lot.yaw,angle)
        const idx=doc.nodes.findIndex(n=>n.name.startsWith(id+' · '))
        const node=doc.nodes[idx]
        node.scale.forEach(s=>almost(s,scale))
        node.translation.forEach((v,j)=>{
          almost(v,[x,y,z][j])
          almost(v,lot.position[j]+townOrigin[j])
        })
        const track=clip.samplers[paths.find(p=>p.target.node===idx).sampler]
        const samples=values(track.output)
        assert(samples[0]<.001)
        almost(samples.at(-1),scale)
        almost(values(track.input).at(-1),14)
        for(let j=3;j<samples.length;j+=3)assert(samples[j]>=samples[j-3])
      }
    } finally {asset.dispose()}
  }
})
