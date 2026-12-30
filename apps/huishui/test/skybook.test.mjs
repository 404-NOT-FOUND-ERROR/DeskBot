import test from 'node:test'
import assert from 'node:assert/strict'
import {threads,population} from '../web/port/threads.js'
import {begin,step,audit} from '../src/town/engine.mjs'
import {startTime} from '../src/town/service.mjs'
import {shopPins} from '../src/town/showcases.mjs'
import {shopOf} from '../web/port/shopbook.js'

test('排班、结伴和轮班相遇使用各自的证据，不会把同店的人记成熟人',()=>{
 const w=begin({at:startTime,circle:true}).w
 const g=threads(w)
 assert.equal(g.friends.size,36)
 assert.ok(g.peers(20).includes(21))
 assert.equal(g.direct(20,21),undefined)
 assert.equal(g.routes(20).size,1)
 const before=structuredClone(w)
 const staff=threads(w,{pairs:{'20.23':{count:2,place:'inn',when:8},'23.30':{count:1,place:'stage',when:18},'20.0':{count:1}}})
 assert.equal(staff.edges.size,2)
 assert.deepEqual(staff.routes(20).get(30).path,[20,23,30])
 assert.deepEqual(staff.via(20,30),[23])
 assert.equal(staff.direct(30,23).type,'hello')
 assert.equal(staff.direct(20,30),undefined)
 assert.equal(threads(w).edges.size,0)
 assert.deepEqual(before,w)
})
test('全镇 36 人有实据的最短交集可追到当次亮灯，旧稿离开信架后保留末次落款',()=>{
 const j=begin({at:startTime,seed:'三色风铃',circle:true},{frame:()=>{}})
 const w=j.w
 for(let i=0;i<48*177;i++)step(j)
 assert.deepEqual(audit(w),[])
 const g=threads(w),pins=new Set(shopPins(w))
 let direct=0,archive=0
 for(const d of g.edges.values()){
    assert.equal(g.direct(d.b,d.a),d)
    if(d.type==='neighbour')continue
    direct++
    if(!d.mail)archive++
    const item=j.events[d.event-1]
    assert.ok(pins.has(item.id))
    assert.equal(item.type,'shopLit')
    assert.equal(item.window,d.k)
    assert.equal(shopOf(d.b),d.k)
    assert.equal(item.day,d.day)
    assert.ok(item.crew.includes(d.b))
    if(d.type==='makers')assert.ok(item.crew.includes(d.a))
    else assert.ok(j.events[item.prev[0]-1].actors.includes(d.a))
 }
 assert.ok(direct>45&&archive>10)
 for(const i of population){
    const map=g.routes(i)
    assert.equal(map.size,36)
    const dist=new Map([[i,0]])
    for(const [id,n] of dist)for(const q of g.friends.get(id))if(!dist.has(q.id))dist.set(q.id,n+1)
    for(const [id,row]of map){
       assert.equal(row.path[0],i)
       assert.equal(row.path.at(-1),id)
       assert.equal(new Set(row.path).size,row.path.length)
       assert.equal(row.links.length,dist.get(id))
       row.links.forEach((d,n)=>assert.equal(d,g.direct(row.path[n],row.path[n+1])))
    }
 }
 const copy=structuredClone(w)
 delete copy.windows.links
 const old=threads(copy)
 assert.deepEqual([...old.edges.keys()].sort(),[...g.edges.keys()].sort())
})
