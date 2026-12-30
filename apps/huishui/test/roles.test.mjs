import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {arms,play} from '../scripts/life-branches.mjs'
import {edition,file,seeds} from '../scripts/paths-samples.mjs'
import {Journal} from '../src/town/world.mjs'
import {activeWish,wear,wishAnswer,design,opportunities,style} from '../src/town/identity.mjs'
import {advance,audit} from '../src/town/engine.mjs'
import {conversation,roleReply} from '../src/town/voice.mjs'
import {memoryIds} from '../src/town/archive.mjs'
import {recipes,cast} from '../src/town/catalog.mjs'
import {dream} from '../src/town/dreams.mjs'
import {emblems} from '../web/port/monograms.js'
import {strand} from '../web/port/lifeline.js'
import {wardrobe} from '../web/port/dresses.js'

const sink={event(){},frame(){}}
const clone=w=>new Journal(JSON.parse(JSON.stringify(w)),sink)
const seed=seeds[0]

test('每个起点和下一件事都是真正可做的手艺，衣摆图样与意向单来自同一套笔画',()=>{
  const keys=Object.keys(recipes)
  assert.equal(keys.length,20)
  const names=new Set()
  for(const key of keys)for(const b of [0,1]){
    const v=dream(key,b)
    assert(recipes[v.goal]);assert.notEqual(v.goal,key)
    assert(emblems[v.goal].every(t=>t.startsWith('M')))
    assert(!names.has(v.name));names.add(v.name)
  }
})
test('同一棵种子只改输入，离线手记逐条复算，来历只引用真实事件',()=>{
  const saved=JSON.parse(readFileSync(file,'utf8'))
  const row=saved.paths[0]
  assert.equal(row.seed,seed)
  for(const [index,arm] of arms.entries()){
    const b=edition(seed,arm)
    assert.deepEqual(JSON.parse(JSON.stringify(b)),row.lives[index])
    assert.equal(b.carry,row.lives[0].carry)
    assert.equal(b.totals.notes,[0,5,0,5][index])
    assert(b.totals.peak<=10)
    if(index<2)assert(!b.totals.entries)
  }
  for(const a of saved.paths)for(const b of a.lives){
    for(const q of b.stages){
      const r=q.role
      assert(q.day<=saved.days&&r.from<r.origin.start&&r.origin.start<r.work&&r.work<q.id)
      const lines=strand(q,i=>cast[i].name,k=>recipes[k].name)
      if(r.contact&&r.who){
        assert(lines.some(t=>t.ids.includes(r.contact)))
        assert([0,r.who].every(n=>b.proofs[r.contact].actors.includes(n)))
      }
      for(const t of lines){
        assert.equal(t.day,b.proofs[t.id].day,a.seed+' '+b.arm+' #'+t.id)
        for(const id of t.ids)assert(b.proofs[id],a.seed+' #'+id)
        assert(!/\b(?:undefined|null|NaN)\b/.test(t.head+t.note))
      }
      if(r.n>1)assert(r.visits.at(-1).day-r.visits[0].day>=5)
      if(r.fulfilled){
        assert(r.fulfilled.start>r.worn.id&&r.fulfilled.id>r.fulfilled.start)
        assert.equal(b.proofs[r.fulfilled.id].item,r.goal)
        assert(b.proofs[r.fulfilled.id].actors.includes(0))
      }
      if(r.neighbour){
        assert(r.neighbour.start>r.shown.id&&r.neighbour.id>r.neighbour.start)
        assert.equal(b.proofs[r.neighbour.id].item,r.goal)
        assert(b.proofs[r.neighbour.id].actors.includes(r.who))
      }
      if(r.done)assert(r.done.start>r.worn.id&&r.done.id>r.done.start)
      if(r.shown)assert(r.shown.met>r.done.id&&b.proofs[r.shown.met].actors.includes(r.who))
      if(r.heard)assert(r.heard.met>r.answer.id&&r.answer.start>r.shown.id)
    }
  }
  assert.equal(new Set(row.lives.map(b=>b.stages[0].role.name)).size,4)
})
test('来信、街坊和个人习惯留有不同的证据。隔壁试做后没有碰面，小满不能提前知道',()=>{
  const {w,events}=play(seed,'together',9,true)
  const q=w.identity.wishes[0],r=q.role,a=r.origin.paths[0]
  assert.equal(r.name,'花瓣补衣兔')
  assert.equal(r.also.paths[0].via,'desk')
  assert.equal(a.via,'world');assert.equal(a.who,9);assert.equal(a.changed,false)
  assert.equal(events.get(a.root).type,'landfall')
  assert.equal(events.get(a.met).actors.includes(0),true)
  assert.deepEqual([r.worn.day,r.done.day,r.shown.day,r.answer.day,r.heard.day],[7,8,8,9,9])
  assert.equal(events.get(r.done.id).item,'coat')
  assert.equal(r.done.other,'card');assert(r.done.changed)
  assert.equal(events.get(r.answer.id).actors[0],r.who)
  const question='换上之后试过了吗'
  const still=clone(w).w
  delete still.identity.wishes[0].role.heard
  const local=roleReply(still,0,question)
  assert.equal(local.ref.id,r.shown.id);assert.match(local.line,/还没听说/)
  assert.equal(roleReply(still,r.who,question).ref.id,r.answer.id)
  assert.equal(roleReply(still,3,question),undefined)
  const heard=conversation(w,{who:0,question})
  assert.equal(heard.fallback.event,r.heard.id);assert(heard.localOnly)
  assert.match(heard.fallback.line,/雪梨/)
  const pins=new Set(memoryIds(w))
  for(const id of [...a.ids,r.work,r.worn.id,r.done.id,r.shown.id,r.answer.id,r.heard.id])assert(pins.has(id))
})
test('同一基础轮廓的新愿望需要另行同意。预览、回穿和再出发不互相冒充',()=>{
  const {w}=play(seed,'together',32)
  const j=new Journal(w,sink),z=w.identity,q=activeWish(w),first=z.wishes[0]
  assert(q&&q.look===first.look&&q.role.name!==first.role.name)
  assert.equal(q.status,'open')
  const before=structuredClone(wardrobe(w,q.look))
  assert.deepEqual(before.dream.key,first.role.key)
  assert.equal(wardrobe(w,q.look,true).dream.key,q.role.key)
  assert.throws(()=>wear(j,q.look),/先答应/)
  wishAnswer(j,{id:q.id,answer:'later'})
  assert.throws(()=>wear(j,q.look,q.id),/先答应/)
  const earlier=z.round.from
  wear(j,q.look,first.id)
  assert.equal(q.status,'later');assert.equal(z.round.from,earlier)
  assert.deepEqual(wardrobe(w,q.look),before)
  const old=design(w,first.look,first.id)
  style(j,{id:q.id,base:'坐姿',notch:false,color:'杏仁黄'})
  assert.deepEqual(design(w,first.look,first.id),old)
  const brief=design(w,q.look,q.id)
  assert.equal(brief.character.name,q.role.name)
  assert.deepEqual(brief.character.embroidery.paths,emblems[q.role.goal])
  assert.equal(brief.separateBadge,false)
  assert.doesNotMatch(JSON.stringify(brief),/种点东西|一起专注|跑出画框的颜色/)
  wishAnswer(j,{id:q.id,answer:'agreed'})
  const held=structuredClone(z.collection)
  const e=wear(j,q.look,q.id)
  assert.deepEqual(z.collection,held)
  assert.equal(z.round.from,e.id);assert.equal(z.round.works.length,0)
  assert(opportunities(w).every(a=>!a.current.ready))
  assert.deepEqual(wardrobe(w,q.look),wardrobe(w,q.look,true))
  assert.throws(()=>wear(j,q.look,q.id),/现在就是/)
  assert.throws(()=>wear(j,q.look,q.id+1))
  const copy=clone(w)
  advance(j,48*15);advance(copy,48*15)
  assert.deepEqual(audit(w),[])
  assert.equal(JSON.stringify(w),JSON.stringify(copy.w))
  for(const later of z.wishes.filter(a=>a.id>e.id))assert(later.role.origin.start>e.id)
})
test('可以搁置和拒绝。没有答应不会自行穿衣，世界还会继续过日子',()=>{
  const {w}=play(seed,'together',5)
  const j=new Journal(w,sink),q=activeWish(w),n=w.people[0].total.finished
  wishAnswer(j,{id:q.id,answer:'later'});advance(j,48*22)
  assert.equal(q.status,'later');assert.equal(activeWish(w).id,q.id)
  assert.equal(w.identity.wear,'moon');assert(w.people[0].total.finished>n)
  wishAnswer(j,{id:q.id,answer:'declined'});advance(j,48*21)
  assert(w.identity.declined.includes(q.look))
  assert.notEqual(activeWish(w)?.look,q.look)
  assert.equal(w.identity.wear,'moon')
})
