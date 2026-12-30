import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from '../scripts/life-branches.mjs'
import {at} from '../scripts/press-day.mjs'
import {begin,advance} from '../src/town/engine.mjs'
import {post} from '../src/town/signals.mjs'
import {roleReply} from '../src/town/voice.mjs'
import {recall} from '../src/town/keepsakes.mjs'
import {Journal} from '../src/town/world.mjs'
import {wear} from '../src/town/identity.mjs'
import {personalPages,eventTitle} from '../web/port/ribbon.js'
import {strand} from '../web/port/lifeline.js'
import {recipes,cast} from '../src/town/catalog.mjs'

test('同一门手艺连续收到信和专注记录，只把来历指回实际采用的念头',()=>{
  const j=begin({at,seed:'掌心小镇',frontier:true,circle:true},{frame(){},event(){}})
  advance(j,1)
  post(j,{kind:'letter',value:'种点东西'})
  advance(j,2)
  post(j,{kind:'focus',value:'25'},'同桌计时')
  advance(j,48)
  const [a,b]=j.w.inputs
  assert.equal(a.f,b.f)
  const work=j.w.identity.round.works.find(t=>t.key==='flower')
  assert(work.start>b.reply)
  assert.deepEqual(work.paths.map(t=>t.ids),[[a.id,a.reply]])
  assert.equal(work.paths[0].changed,false)
})
test('履行了一份委托也算做成了愿望中的作品，不能把这次选题说成是衣服的功劳',()=>{
  const {w,events,info}=play('放映室','desk',80,true)
  const q=info.at(-1),r=q.role
  assert.equal(recipes[r.goal].name,'夜航图')
  assert.equal(r.fulfilled.day,80)
  assert.equal(events.get(r.fulfilled.id).item,r.goal)
  assert(!r.done&&!r.shown)
  const reply=roleReply(w,0,'愿望之后做到了吗')
  assert.match(reply.line,/做完的夜航图/)
  assert.equal(reply.ref.id,r.fulfilled.id)
  const lines=strand(q,i=>cast[i].name,k=>recipes[k].name)
  assert(lines.some(t=>t.k==='fulfilled'&&t.id===reply.ref.id))
  assert(!lines.some(t=>t.k==='done'))
})
test('初次见到同轮廓的新角色，再穿回原来那身，各自接续真正的相遇',()=>{
  const {w,events,info}=play('掌心小镇','together',36,true)
  const [initial,,fresh]=info
  assert.equal(initial.look,fresh.look)
  assert.notEqual(initial.role.name,fresh.role.name)
  const original=w.tide.seen.find(t=>t.wish===initial.id),first=w.tide.seen.at(-1)
  assert.equal(first.wish,fresh.id)
  assert.equal(events.get(first.id).type,'witness')
  assert(events.get(first.id).title.includes(fresh.role.name))
  const change=w.identity.changes.find(t=>t.wish===initial.id)
  const m={id:initial.habit?.id||1,k:'snow',key:initial.role.key,who:1,
    worn:{id:change.id,at:change.at,day:change.day,look:change.look}}
  const entry=personalPages(w,m).find(t=>t.stage==='worn')
  assert.equal(eventTitle(entry,{cast,recipes}),'我穿上了'+initial.role.name)
  assert(!('role' in m.worn))
  const ref=recall(w,'你还记得以前穿的'+initial.role.name+'吗',0,id=>events.get(id))
  assert(ref.line.includes(initial.role.name)&&ref.line.includes(fresh.role.name))
  assert.equal(ref.fact.id,initial.role.worn.id)
  // Even a save from before per-wish witnesses can recover the actual change.
  delete original.wish
  const j=new Journal(w,{frame(){},event(e){events.set(e.id,e)}})
  const now=wear(j,initial.look,initial.id)
  assert.equal(w.tide.returning.from,original.id)
  assert.equal(w.tide.returning.friend,original.friend)
  const memory=recall(w,'你还记得上次换装吗',0,id=>events.get(id))
  assert.equal(memory.fact.id,now.id)
  assert(memory.line.includes('从'+fresh.role.name+'换成了'+initial.role.name))
})
