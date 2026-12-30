import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rehearse} from '../src/town/station.mjs'
import {parkKit} from '../scripts/park-kit.mjs'

const {packAsset,storybox,sceneletFormat}=await parkKit()
const inverse=o=>{o.updateMatrix();return o.matrix.elements.slice()}
const tolerance=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-6)
for(const [seed,scenario] of [['海盐汽水','stillSea'],['风来8','swell'],['风来11','sunBraid']]){
  test('a finished '+scenario+' clip follows its own cast and can be rewound exactly',()=>{
    const v=rehearse({seed,scenario})
    const a=storybox(v)
    try{
      const objects=[]
      a.root.traverse(o=>objects.push(o))
      const initial=objects.map(inverse)
      const kind=v.route.map(m=>m.kind)
      assert.deepEqual(a.marks.map(m=>m.kind),kind)
      assert.equal(a.marks.at(-1).stop,a.duration)
      const who=v.route.filter(m=>m.kind==='kept'||m.kind==='shared')
      assert.equal(objects.filter(o=>/^Character [AB]$/.test(o.name)).length,who.length)
      const at=t=>{a.sample(t);return objects.map(inverse)}
      const end=at(a.marks.at(-1).focus)
      const early=at(a.marks[0].focus)
      assert(early.some((row,i)=>!tolerance(row,end[i])))
      assert.deepEqual(at(a.marks.at(-1).focus),end)
      for(const t of [0,.11*a.duration,.83*a.duration,a.duration,0]){
        at(t).forEach((row,i)=>{
          assert(row.every(Number.isFinite))
          if(t===a.duration||!t||!a.pivots.includes(objects[i]))assert(tolerance(row,initial[i]),objects[i].name+' at '+t)
        })
      }
      const bytes=packAsset(a)
      const n=new DataView(bytes.buffer).getUint32(12,true)
      const doc=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+n)))
      const meta=doc.scenes[0].extras.recipe
      assert.equal(meta.format,sceneletFormat)
      assert.equal(meta.scenario,scenario)
      assert.equal(meta.carrier,v.carrier)
      assert(!('seed' in meta))
      assert(!('route' in meta))
      assert(!JSON.stringify(doc).includes(seed))
      assert.deepEqual(meta.chapters.map(m=>m.kind),kind)
      assert(doc.animations[0].channels.length>10)
      assert(doc.buffers.every(b=>!b.uri))
      assert.deepEqual(packAsset(a),bytes)
    }finally{a.dispose()}
  })
}
test('a rejected reading cannot become an invented performance',()=>{
  const v=rehearse({scenario:'swell'})
  assert.throws(()=>storybox(rehearse({scenario:'quiet'})))
  assert.throws(()=>storybox(rehearse({scenario:'swell',limit:0})))
  for(const patch of [{synthetic:false},{carrier:'not-a-courier'},{route:[]},{trigger:'toString'},
    {route:[{kind:'madeUp'}]},{route:[{kind:'kept',person:24}]}])assert.throws(()=>storybox({...v,...patch}))
})
