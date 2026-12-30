import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,step} from '../src/town/engine.mjs'
import {startTime} from '../src/town/service.mjs'
import {partners,neighbours} from '../web/port/conversations.js'
import {exchange} from '../web/port/murmur.js'
import {customs} from '../web/port/traditions.js'

test('只有亲自碰面的一对才相互回应，路人不会分走赴约者，离开或者入睡后散场',()=>{
 const w={tick:7,ties:[{a:1,b:0},{a:0,b:2},{a:2,b:3}],
   people:[0,1,2,3].map(id=>({id,place:'home',action:'talk'})),circle:{pairs:{}}}
 const add=(k,type,by,id=k)=>{w.circle.pairs[k]={log:[{id,by,type,place:'home',tick:7}]}}
 add(1,'share',0);add(2,'meet',2);add(203,'help',3)
 const q=partners(w)
 assert.equal(q.get(2).who,0)
 assert.equal(q.get(0).who,2)
 assert.equal(q.size,2)
 const crowd=w.people,seat=neighbours(crowd,q,[[0,0],[1.58,0],[3.7,0],[0,2]])
 assert.equal(seat.size,4)
 assert.equal(new Set(seat.values()).size,4)
 assert.equal(Math.abs(seat.get(0)-seat.get(2)),1)
 w.people[2].place='post'
 assert.equal(partners(w).get(0).who,1)
 assert.equal(exchange(w,2,q.get(2)),null)
 w.people[0].action='sleep'
 assert.equal(partners(w).size,0)
 w.people[2].place='home'
 w.tick++
 assert.equal(partners(w).size,0)
})
test('一个季度的街头对白都有来历，同一场碰面从两边跟拍时说话顺序相同，重演保留原话',()=>{
 const j=begin({at:startTime,seed:'鹿眠',circle:true},{frame:()=>{}})
 const w=j.w,types=new Set(),works=new Set(),voices=new Set()
 let seen=0
 for(let tick=0;tick<90*48;tick++){
   step(j)
   const pairs=partners(w)
   if(!pairs.size)continue
   const copy={...w,recent:j.events.slice(-10)}
   for(const [id,p]of pairs){
     if(id>p.who)continue
     const e=j.events[p.e.id-1]
     assert.equal(e.tick,w.tick)
     assert.equal(e.type,p.e.type)
     assert.ok([id,p.who].every(n=>e.actors.includes(n)&&w.people[n].place===e.place))
     const lines=exchange(copy,id,p)
     assert.ok(lines,e.id+' '+e.type)
     assert.deepEqual(lines,exchange(copy,p.who,pairs.get(p.who)))
     assert.deepEqual(new Set(lines.map(q=>q.s)),new Set([id,p.who]))
     for(const {s,line}of lines){
       assert.ok(typeof line==='string'&&line.length>0&&line.length<40&&!/undefined|NaN/.test(line),line)
       voices.add(s)
     }
     if(e.scenelet){
       works.add(e.scenelet.k)
       assert.ok(e.story.includes('「'+lines[1].line+'」'))
       assert.equal(e.scenelet.reply,lines[1].s)
       assert.deepEqual(lines,exchange(w,id,p))
     }
     types.add(e.type)
     seen++
   }
 }
 assert.ok(seen>1350&&types.size>=10)
 assert.equal(voices.size,12)
 assert.deepEqual([...works].sort(),Object.keys(customs).sort())
})
