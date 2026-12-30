import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {places} from '../src/town/catalog.mjs'
import {objects,skies} from '../web/port/omens.js'
import {festivalLights} from '../web/port/halos.js'
import {parkKit} from '../scripts/park-kit.mjs'
const {packAsset,storybox,souvenir,readReel,fromReceipt,programme,reelFormat,propFormat,THREE:T}=await parkKit()
const {collection}=await import('../scripts/exhibit/collection.mjs')

const receipt={
  k:'frog',carrier:'dew',name:'纸团私信',url:'https://local.invalid/message',tick:57,
  route:[
    {kind:'waiting',day:13,place:'garden',at:'20:27',who:null},
    {kind:'kept',day:13,place:'garden',at:'20:40',who:3,look:'moon'},
    {kind:'shared',day:14,place:'square',at:'08:51',who:0,look:'frog',note:'纸团私信'},
    {kind:'made',day:14,place:'oven',at:'09:00',who:0,look:'frog'}
  ]
}
const clock=s=>s
const sample=()=>fromReceipt(receipt,places,clock)
const json=bytes=>JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+new DataView(bytes.buffer).getUint32(12,true))))
test('a keepsake imports only ordered directions, with the receiver and the wardrobe at the time of the gift',()=>{
  const rec=sample()
  assert.equal(rec.format,reelFormat)
  assert(!JSON.stringify(rec).includes('私信')&&!JSON.stringify(rec).includes('https'))
  assert.deepEqual(rec.route[1],{kind:'kept',place:'garden',person:3,day:13,hour:'20:40'})
  assert.equal(rec.route[2].look,'frog')
  const old=structuredClone(receipt)
  old.route[2].look=undefined
  assert.equal(fromReceipt(old,places,clock).route[2].look,'moon')
  const parsed=readReel({...rec,input:'secret',route:rec.route.map(t=>({...t,text:'secret'}))},places)
  assert.deepEqual(parsed,rec)
  const {clip,lines}=programme(parsed,i=>'人'+i,id=>places[id].name)
  assert.equal(clip.result,objects.frog.work)
  assert.equal(lines[2].text,'人3交给了人0')
  assert.equal(lines[2].clock,'第 14 天　08:51')
  for(const patch of [{format:'other'},{carrier:'owl'},{trigger:'toString'},{route:[]},{trigger:['frog']},
    {route:rec.route.concat(rec.route[3])},{route:[rec.route[1]]},{route:[rec.route[0],rec.route[3]]}]){
    assert.throws(()=>readReel({...rec,...patch},places))
  }
  for(const [index,change] of [[1,{day:12}],[1,{hour:'20:14'}],[2,{hour:'24:00'}],[0,{hour:'x[7]'}],
    [0,{person:2}],[0,{place:'toString'}],[1,{look:'leaf'}],[2,{look:'none'}],[2,{person:3,look:undefined}],
    [1,{person:12}],[1,{person:2.3}],[2,{place:'<script>'}],[3,{person:8,look:undefined}]]){
    const bad=sample()
    Object.assign(bad.route[index],change)
    assert.throws(()=>readReel(bad,places))
  }
})

test('a pending or lost gift has no fabricated handoff, work or onlooker',()=>{
  const [a,b,c,d]=sample().route
  const gone={kind:'gone',hour:'09:20',place:'square',day:14}
  for(const route of [[a],[a,gone],[a,b],[a,b,gone],[a,b,{...d,person:3,look:undefined}],[a,b,c],[a,b,c,gone],[a,b,c,d]]){
    const reel=readReel({...sample(),route},places)
    const {clip,lines}=programme(reel,i=>'私信'+i,id=>id)
    assert.equal(lines.length,route.length)
    const made=route.at(-1).kind==='made'
    assert.equal(!!clip.result,made)
    const stage=storybox(clip)
    try{
      const doc=json(packAsset(stage))
      const meta=doc.scenes[0].extras.recipe
      assert.deepEqual(meta.chapters.map(c=>c.kind),route.map(c=>c.kind))
      assert.equal(doc.nodes.filter(n=>/^Character [AB]$/.test(n.name)).length,
        route.filter(c=>['kept','shared'].includes(c.kind)).length)
      assert(!JSON.stringify(doc).includes('私信'))
      assert(!('route' in meta))
      assert.equal(doc.nodes.some(n=>n.name===objects.frog.work),made)
    }finally{stage.dispose()}
  }
})

test('every arrival has a unique model, a reversible counterpart and a working local download',()=>{
  const {entries}=collection()
  const all=new Map(entries.map(e=>[e.id,e]))
  assert.equal(all.size,Object.keys(objects).length*2+Object.keys(skies).length)
  const shapes=new Map()
  for(const item of entries){
    const {part,key}=item.config
    const to=all.get(item.partner)
    if(part==='courier')assert(objects[to.config.key].by.includes(key))
    else{
      assert.equal(to.partner,item.id)
      assert.equal(to.config.key,key)
      assert.notEqual(to.category,item.category)
    }
    const prop=souvenir(part,key)
    try{
      const bytes=packAsset(prop),doc=json(bytes)
      const meta=doc.scenes[0].extras.recipe
      assert.equal(meta.format,propFormat)
      assert.equal(meta.part,part)
      assert.equal(meta.key,key)
      assert(meta.size.every(x=>Number.isFinite(x)&&x>0))
      assert(doc.buffers.every(b=>!b.uri))
      assert.equal(!!doc.animations?.[0]?.channels.length,!!prop.duration)
      // Compare geometry and poses without the object name, key, material tint
      // or camera. A renamed or recoloured copy does not qualify as a new shape.
      const hash=createHash('sha256')
      const origin=28+new DataView(bytes.buffer).getUint32(12,true)
      for(const node of doc.nodes){
        hash.update(JSON.stringify([node.children,node.translation,node.rotation,node.scale]))
        if(node.mesh==null)continue
        for(const primitive of doc.meshes[node.mesh].primitives){
          const b=doc.bufferViews[doc.accessors[primitive.attributes.POSITION].bufferView]
          const start=origin+(b.byteOffset||0)
          hash.update(bytes.subarray(start,start+b.byteLength))
        }
      }
      const id=hash.digest('hex')
      assert(!shapes.has(id),key+' duplicates '+shapes.get(id))
      shapes.set(id,meta.name)
      if(prop.duration){
        const pose=t=>{
          prop.sample(t);prop.root.updateMatrixWorld(true)
          return prop.pivots.map(q=>q.matrixWorld.elements.slice()).flat()
        }
        const initial=pose(0),last=pose(prop.duration),mid=pose(prop.duration*.281)
        assert(initial.every((x,i)=>Math.abs(x-last[i])<1e-5),key+' end')
        assert(initial.some((x,i)=>Math.abs(x-mid[i])>1e-5),key+' still')
      }
    }finally{prop.dispose()}
  }
  for(const args of [['constructor','frog'],['arrival','__proto__'],['work',['frog']],['courier','frog']])
    assert.throws(()=>souvenir(...args))
})

test('a lantern under a moving joint follows its parent before the next render, even at nightfall',()=>{
  const scene=new T.Scene(),joint=new T.Group()
  const bulb=new T.Mesh(new T.BoxGeometry(.15,.2,.18),new T.MeshLambertMaterial({emissive:0xfed382}))
  scene.add(joint)
  joint.add(bulb)
  bulb.position.x=1
  const rig=festivalLights(T,scene,joint)
  assert.equal(rig.count,1)
  const mesh=scene.children.find(q=>q!==joint)
  const pos=mesh.geometry.attributes.position
  rig.update(0);assert(!mesh.visible)
  rig.update(.86);assert(mesh.visible)
  assert.equal(pos.getX(0),1)
  joint.rotation.y=Math.PI/2
  joint.position.set(2,4,6)
  rig.update(.92)
  assert.deepEqual([pos.getX(0),pos.getY(0),pos.getZ(0)],[2,4,5])
  joint.visible=false;rig.update(1)
  assert(!mesh.visible)
  rig.dispose()
  assert.equal(scene.children.length,1)
  bulb.geometry.dispose()
  bulb.material.dispose()
})
