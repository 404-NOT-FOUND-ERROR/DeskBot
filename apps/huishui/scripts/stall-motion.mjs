import {parkKit} from './park-kit.mjs'
const {THREE:T}=await parkKit()
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
const {little,handOver,recoil}=await import('../web/port/streetcast.js')
const {workers,keyOf,gets,producers}=await import('../web/port/guild.js')
const {poseOnTray,occupied,cursor}=await import('../web/port/displayrack.js')
const {pack,shelves}=await import('../web/port/goods.js')
const {floor,offset,trays,buildingsAll:lots}=await import('../web/port/map.js')

import assert from 'node:assert/strict'
import {surfaceCheck} from './surface-check.mjs'
const {pose}=await import('../web/port/folk.js')
const {merge,box}=await import('../web/port/form.js')
const count=Number(process.argv[2])||45
const measure=surfaceCheck(T)
const actor=root=>({root,feet:[],arms:[]})
const path=[0,1,2,3,4,5,6]
const stat={frames:0,approach:0,receive:0,slots:0,contact:0,pierce:0,rack:0,basket:0,head:0,maxEnd:0,maxt:0}
const details=[],peaks={},matrix=new T.Matrix4()
for(const taking of [false,true])for(const j of workers){
  if(taking&&!j.need)continue
  const goods=taking?j.need:j.goods
  if(process.argv[3]&&!process.argv[3].split(',').includes(goods))continue
  const id=taking?gets(j):keyOf(j),q=trays[id],square=q.k==='square'
  const home=little(j),hand=taking?home.raw:home.cargo,actorGrip=actor(hand)
  hand.visible=true
  const skull=actor(home.head)
  const base=new T.Group()
  base.position.set(q.center[0],floor(...lots[q.k])+q.base,q.center[1])
  base.rotation.y=lots[q.k][2]
  const join=new T.Group()
  base.add(join)
  if(!square)box(join,0xe8ba76,0,.389,.108,.997,.1,.846)
  shelves(join,square)
  merge(join)
  const rack=actor(join)
  const row=[]
  for(let slot=0;slot<4;slot++){
    const stored=pack(base,goods)
    const seat=poseOnTray(stored,slot,square)
    const {x,y,z,s,top}=seat
    stored.position.set(x,y,z)
    stored.scale.setScalar(s)
    const box=stored.children[0].geometry.boundingBox
    const low=box.min.y*s+y
    assert.ok(Math.abs(low-top)<1e-6)
    assert.ok(x+box.min.x*s>-.396&&x+box.max.x*s<.396)
    assert.ok(z+box.min.z*s>(slot>=2?-.176:.176))
    assert.ok(z+box.max.z*s<(slot>=2?.174:.527))
    stat.slots++
    row.push(actor(stored))
  }
  base.updateWorldMatrix(true,true)
  for(let slot=0;slot<4;slot++){
    const goal=row[slot].root.matrixWorld
    const r=cursor({consumed:{[id]:slot+7},purchases:{[id]:1}},id)
    assert.equal(slot,r)
    assert.equal(occupied(slot,3,(slot+3)%4),false)
    for(const side of path){
      const [x,z]=q.spots[side],a=Math.atan2(q.center[0]-x,q.center[1]-z)
      home.root.position.set(x,floor(x,z)+.034,z)
      home.root.rotation.y=a
      let first=null,prev=null
      stat.approach++
      if(taking)stat.receive++
      for(let i=0;i<=count;i++){
        const u=i/count
        const t=6+j.id*1.674+(taking?(1-u):u)*.846
        pose(home,t,false,'work',Math.sin(t*.519+home.phase)*.143)
        home.rig.rotation.x=recoil(u)
        handOver(home,hand,id,slot,u)
        measure.frame()
        const v=hand.getWorldPosition(new T.Vector3())
        if(prev)stat.maxt=Math.max(stat.maxt,v.distanceTo(prev))
        prev=v
        stat.frames++
        if(i===count){
          matrix.copy(hand.matrixWorld)
          const err=Math.max(...matrix.elements.map((x,k)=>Math.abs(x-goal.elements[k])))
          stat.maxEnd=Math.max(err,stat.maxEnd)
          assert.ok(err<1e-6,JSON.stringify([id,matrix.elements,goal.elements]))
          stat.contact++
        }
        if(i===count)continue
        const hit=measure.pair(actorGrip,skull)?'head':measure.pair(actorGrip,rack)?'rack':row.some((o,k)=>k!==slot&&measure.pair(actorGrip,o))?'basket':null
        if(hit){
          stat[hit]++
          if(!first)first={id,slot,side,u,hit,taking}
        }
      }
      if(first){
        stat.pierce++
        const k=id.split('/')[1]
        peaks[k]=(peaks[k]||0)+1
        details.push(first)
      }
    }
  }
}
if(process.env.OUT)await (await import('node:fs/promises')).writeFile(process.env.OUT,JSON.stringify(details))
console.log(JSON.stringify({stat,peaks,details:details.slice(0,6)}))
assert.equal(stat.pierce,0)
