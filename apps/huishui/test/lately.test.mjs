import assert from 'node:assert/strict'
import test from 'node:test'
import {cast,recipes} from '../src/town/catalog.mjs'
import {play} from '../scripts/life-branches.mjs'
import {lately} from '../web/port/lately.js'
import {seeds} from '../scripts/paths-samples.mjs'
const sheet=(w,id=0)=>lately(w,id,i=>i?cast[i].name:w.name,i=>recipes[i].name)
const run=days=>play(seeds[0],'together',days,true)

test('一张近况只讲小满知道的事，街坊做完到真正告知之前不剧透',()=>{
  const {w,events}=run(9)
  const q=w.identity.wishes[0],r=q.role
  assert(r.heard&&r.heard.id>r.answer.id)
  const previous={...w,eid:r.answer.id}
  assert(!sheet(previous,r.shown.id).rows.some(a=>a.id===r.answer.id||a.id===r.heard.id))
  const before=JSON.stringify(w)
  const a=sheet(w,r.answer.id)
  const after=a.rows.find(x=>x.id===r.heard.id)
  assert.match(after.headline,/雪梨也做了羊毛披肩/)
  assert.equal(events.get(after.id).day,after.day)
  assert.deepEqual(sheet(w,a.now).rows,[])
  assert.deepEqual(sheet(w,w.eid+1),sheet(w))
  assert.equal(JSON.stringify(w),before)
})
test('读到这里可以跨镇日追溯，自己的来信和镇外来物有不同证据，正文不带入',()=>{
  const a=run(3),b=run(5)
  a.w.inputs[0].text='私人的便笺不能放到近况里'
  const day=sheet(a.w)
  const letter=day.rows.find(t=>t.kind==='desk')
  assert(letter&&letter.root===a.w.inputs[0].id&&letter.link===a.w.inputs[0].reply)
  assert.match(letter.line,/我本来就想做这个/)
  assert(!JSON.stringify(day).includes('私人的便笺'))
  const later=sheet(b.w,day.now)
  assert.equal(later.rows.length,3)
  assert(later.rows.every(t=>t.id>day.now))
  const color=later.rows.find(t=>t.kind==='world')
  assert.equal(color.source,'中新网 · 文化')
  assert.match(color.line,/雪梨.*跑出画框的颜色/)
  assert.equal(b.events.get(color.link).type,'handNote')
  assert(later.rows.some(t=>t.kind==='ask'))
})
test('空镇保持空白，日常页的跳转逐个对应已提交事件，关闭外界仍能萌生兴趣',()=>{
  const {w}=run(1)
  const fallback={eid:0,day:1,identity:{wishes:[]}}
  assert.deepEqual(sheet(fallback).rows,[])
  for(const arm of ['alone','desk','outside','together']){
    const {w,events}=play(seeds[0],arm,64,true)
    const day=sheet(w)
    assert(day.rows.length>0&&day.rows.length<=3)
    for(const t of day.rows){
      assert.equal(events.get(t.id)?.day,t.day)
      if(t.link)assert(events.has(t.link))
      if(arm==='alone')assert(!['desk','world','met'].includes(t.kind))
    }
    assert(!JSON.stringify(day).includes('undefined'))
    assert(w.identity.wishes.filter(a=>a.role).length>1)
  }
})
