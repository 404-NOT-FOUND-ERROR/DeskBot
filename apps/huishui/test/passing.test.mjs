import test from 'node:test'
import assert from 'node:assert/strict'
import {parkKit} from '../scripts/park-kit.mjs'
import {surfaceCheck} from '../scripts/surface-check.mjs'

const {THREE:T}=await parkKit()
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
const {doll,pose}=await import('../web/port/folk.js')
const {passing,thresholdTravel}=await import('../web/port/passing.js')

function feet(o){
  o.root.updateMatrixWorld(true)
  return o.feet.flatMap(f=>f.matrixWorld.toArray())
}
function travel(a,b,x,z){
  a.root.position.set(x,0,z)
  b.root.position.set(x+1.107,0,z)
  pose(a,.23,true,'walk');pose(b,.23,true,'walk')
}
test('brims clear at passing distance with exactly the same planted feet',()=>{
  const a=doll(3),b=doll(7),check=surfaceCheck(T)
  travel(a,b,-4,12)
  const first=feet(a),second=feet(b)
  check.frame()
  const contact=check.pair(a,b)
  assert.equal(contact.a,'head')
  assert.equal(contact.b,'head')
  passing(new Set([a,b]))
  check.frame()
  assert.equal(check.pair(a,b),null)
  assert.deepEqual(first,feet(a))
  assert.deepEqual(second,feet(b))
  assert(a.torso.rotation.z>0&&b.torso.rotation.z<0)
  assert(a.torso.rotation.z<.17)
  const q=a.head.matrixWorld.toArray()
  for(let tick=0;tick<80;tick++)passing(new Set([b,a]))
  a.root.updateMatrixWorld(true)
  assert.deepEqual(a.head.matrixWorld.toArray(),q)
  b.root.visible=false
  passing(new Set([a,b]))
  assert.equal(a.torso.position.length(),0)
  assert.equal(Math.abs(a.torso.rotation.z),0)
})
test('a third neighbour, including the player, participates independent of enumeration order',()=>{
  const a=doll(3),b=doll(7),c=doll(12)
  travel(a,b,0,0)
  c.root.position.set(2.391,0,.423)
  const prior=[a,b,c].map(o=>feet(o))
  const after=(order,guest)=>{
    passing(new Set(order),guest)
    return [a,b,c].flatMap(o=>(o.head.updateWorldMatrix(true,false),o.head.matrixWorld.toArray()))
  }
  const result=after([a,b],c)
  assert.deepEqual(result,after([c,b,a]))
  assert.deepEqual(prior,[a,b,c].map(o=>feet(o)))
  assert(c.torso.position.x>0)
})
test('the illustrated step through a door stops short of any passing body',()=>{
  const b={x:0,z:0}
  for(const a of [0,.567,1.78,3.691,-1.202]){
    const x=3*Math.cos(a),z=3*Math.sin(a)
    const near={x:x*.55,z:z*.55}
    const busy=thresholdTravel(b,x,z,[b,near])
    assert(busy>0&&busy<.3)
    assert(Math.hypot(x*busy-near.x,z*busy-near.z)>1.1)
    assert.equal(thresholdTravel(b,x,z,[b,{...near,hidden:true}]),1)
    assert.equal(thresholdTravel(b,x,z,[b,{x:-near.x,z:-near.z}]),1)
    assert.equal(thresholdTravel(b,0,0,[b,near]),1)
  }
})
