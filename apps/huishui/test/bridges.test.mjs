import test from 'node:test'
import assert from 'node:assert/strict'
import {parkKit} from '../scripts/park-kit.mjs'
const {recipe,assemble,THREE}=await parkKit()
const {bridgePlan,bridgeSize}=await import('../web/port/bridge-kit.js')
const {bridges}=await import('../web/port/fields.js')
const {spans}=await import('../web/port/terrain.js')
const {group,clear}=await import('../web/port/form.js')
const {studioGlass}=await import('../web/port/frontage.js')

// Test rendered geometry instead of advisory clearances in the asset list.
// Sample the vertices AND the middle of every face in local span coordinates.
function passage(root,b,world=false){
  let tests=0
  const t=new THREE.Vector3(),points=[]
  const inv=root.matrixWorld.clone().invert()
  const check=(x,y,z)=>{
    const s=world?z:x+b.len/2
    const a=world?x:z
    if(!Number.isFinite(s+a+y))assert.fail('invalid point')
    tests++
    if(Math.abs(a)>b.r-.018||s<0||s>b.len)return
    const height=y-b.height(s)
    if(height>.079&&height<2.095)assert.fail([b.type,b.len,b.r,'deck obstruction',x,y,z,height].join(' '))
  }
  root.traverse(o=>{
    if(!o.isMesh)return
    const transform=inv.clone().multiply(o.matrixWorld)
    const p=o.geometry.attributes.position,index=o.geometry.index
    for(let j=0;j<p.count;j++){
      t.fromBufferAttribute(p,j).applyMatrix4(transform)
      check(t.x,t.y,t.z)
      points[3*j]=t.x;points[3*j+1]=t.y;points[3*j+2]=t.z
    }
    const n=index?.count??p.count
    const avg=(i,j,k)=>(points[i]+points[j]+points[k])/3
    for(let j=0;j<n;j+=3){
      const a=3*(index?.getX(j)??j),c=3*(index?.getX(j+1)??j+1),d=3*(index?.getX(j+2)??j+2)
      check(avg(a,c,d),avg(a+1,c+1,d+1),avg(a+2,c+2,d+2))
    }
  })
  assert(tests>200)
  return tests
}
test('formatted bridge dimensions survive import without leaking into non-bridge recipes',()=>{
  const spec={length:8.75,width:3.55,arch:.85}
  const input={...spec,kind:'bridge'}
  assert.deepEqual(bridgeSize(recipe(input)),spec)
  assert(!('width' in recipe({...spec,kind:'lamp'})))
  for(const patch of [{length:5.99},{length:25},{length:null},{width:Infinity},{width:1.89},{arch:-.01},{arch:1.26},{arch:'1'}])
    assert.throws(()=>recipe({...input,...patch}))
})
test('all workshop bridges keep the deck clear at both limits of span, camber and width',t=>{
  let checks=0,count=0
  for(let variation=0;variation<12;variation++)for(const length of [6,24])for(const width of [1.9,4.3])for(const arch of [0,1.25]){
    const cfg=recipe({kind:'bridge',variation,length,width,arch})
    const a=assemble(cfg)
    try{
      const {spec}=bridgePlan(cfg,{})
      assert(Math.abs(a.bounds.min.y)<.001)
      assert(a.extent.x>=length-.1)
      assert(a.extent.z>=width)
      assert.equal(a.meta.arch,arch)
      assert.equal(a.meta.length,length)
      assert.equal(a.meta.width,width)
      checks+=passage(a.root.children[0]?.isGroup?a.root.children[0]:a.root,{...spec,height:s=>spec.height(s)+(a.root.children[0]?.isGroup?0:['meadow','sun','ice','weir'].includes(spec.type)?.868:.69)})
      count++
    }finally{a.dispose()}
  }
  t.diagnostic(count+' variants, '+checks+' sampled points')
})
test('the actual surveyed island bridges leave headroom across all the lanes',t=>{
  const root=group(null),glass=studioGlass()
  let checks=0
  try{
    for(const seed of ['晴梨与风铃','海盐汽水','小岛']){
      bridges(root,{glass,survey:{regions:[1],seed}})
      root.updateMatrixWorld(true)
      assert.equal(root.children.length,spans.length)
      for(let i=0;i<spans.length;i++)checks+=passage(root.children[i],spans[i],true)
      clear(root)
    }
    t.diagnostic('42 crossings, '+checks+' sampled points')
  }finally{clear(root);glass.dispose()}
})
