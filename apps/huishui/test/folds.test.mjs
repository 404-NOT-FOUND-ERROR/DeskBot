import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,audit,advance} from '../src/town/engine.mjs'
import {catalog,cast} from '../src/town/catalog.mjs'
import {handPins} from '../src/town/influence.mjs'
import {foldVisit} from '../src/town/folds.mjs'
import {learnedAnswer} from '../src/town/voice.mjs'
import {pageFor,threads} from '../web/port/pegs.js'
import {cabinet} from '../web/port/folds.js'
import {clip,bindClip,notice,turnPage} from '../web/port/ribbon.js'
import {thisTown,windowStory} from '../web/port/windowstory.js'
import {ideaOf} from '../web/port/handmarks.js'

test('两张旧纸要隔三周。即使纸已经在手里，也得等对方做了、亲口告诉我，再相遇',()=>{
  const part=(id,k)=>({k,id,tick:id,habit:{tick:id+13},returned:{tick:id+20},who:1,field:'maker'})
  const a=part(1,'clear'),b=part(1152,'rain')
  const w={tick:1213,hands:{firsts:{1:1},pages:[a,b]}}
  const attempt=(change,expect=false)=>{
    const v=structuredClone(w)
    change(v,v.hands.pages[1],v.hands.pages[0])
    foldVisit(v,1,{id:94,place:'home',tick:v.tick})
    assert.equal(!!v.hands.folding,expect)
  }
  attempt(()=>{},true)
  attempt((w,m)=>delete m.habit)
  attempt((w,m)=>delete m.returned)
  attempt((w,m,a)=>delete a.returned)
  attempt((w,m)=>m.who=2)
  attempt((w,m)=>m.k='clear')
  attempt((w,m)=>m.tick=974)
  attempt((w,m)=>m.returned.tick=1209)
  attempt((w,m)=>m.pause=1218)
  attempt(w=>w.hands.made={1:b.id})
  attempt(w=>w.hands.foldTick=1191)
  attempt(w=>w.tick+=48*25)
})

test('长期离开后，两个人的物件仍指向真实的两次实践。旁人不能代答，重读不能改变历史',()=>{
  const events=new Map()
  const j=begin({seed:'晴梨与风铃',frontier:true,circle:true,tz:480,at:Date.parse('2026-04-07T06:00:00+08:00')},
    {frame(){},event(e){if(e.type.startsWith('hand')||e.actors.includes(0))events.set(e.id,e)}})
  const w=j.w,run='cabinet-recovery'
  advance(j,44*48)
  assert.deepEqual(cabinet(w),[])
  const a=threads(w).find(t=>t.id===w.hands.firsts[1])
  assert.ok(a.returned&&a.habit)
  bindClip(w,run,a,true)
  assert.equal(notice(w,run),undefined)
  advance(j,4*48)
  const [first]=cabinet(w)
  assert.equal(first.a.id,a.id)
  assert.equal(first.who,1)
  assert.equal(notice(w,run).stage,'fold')
  assert.equal(clip(w,run).m.id,a.id)
  turnPage(w,run,notice(w,run))
  assert.equal(notice(w,run),undefined)
  assert.equal(clip(w,run).m.id,a.id)
  bindClip(w,run,a,false)
  assert.equal(notice(w,run),undefined)
  advance(j,101*48)
  assert.deepEqual(audit(w),[])
  const copy=JSON.parse(JSON.stringify(w))
  const before=JSON.stringify(copy),pins=new Set(handPins(copy))
  const records=cabinet(copy)
  const ask=(who,q)=>learnedAnswer(copy,{question:q},who,null,id=>events.get(id))
  assert.ok(records.length>=2)
  assert.equal(cabinet(copy,1)[0].id,first.id)
  assert.ok(!copy.hands.pages.find(t=>t.id===a.id))
  assert.equal(new Set(records.map(q=>q.who)).size,records.length)
  for(const [i,p] of records.entries()){
    if(i)assert.ok(records[i-1].b.fold.tick-p.b.fold.tick>=12*48)
    const {a,b,who,id}=p,row=events.get(id)
    assert.equal(a.who,b.who)
    assert.notEqual(a.k,b.k)
    assert.deepEqual(row.actors,[0,who])
    assert.ok(b.tick-Math.max(a.habit.tick,a.returned.tick)>=21*48)
    assert.ok(b.fold.tick-Math.max(b.habit.tick,b.returned.tick)>=8)
    const why=[b.fold.met.id,a.habit.id,a.returned.id,b.habit.id,b.returned.id]
    for(const k of why){assert.ok(pins.has(k)&&row.prev.includes(k)&&events.has(k))}
    assert.ok(pins.has(id))
    assert.equal(pageFor(copy,id),'fold.'+b.id)
    const story=windowStory(thisTown(copy,b),catalog)
    const beat=story.pages.find(s=>s.id===id)
    assert.equal(beat.duo.a.id,a.id)
    assert.equal(beat.duo.b.id,b.id)
    const question='和'+cast[who].name+'折的纸饰是怎么来的？'
    for(const i of [0,who]){
      const answer=ask(i,question)
      assert.equal(answer.event,id)
      for(const x of [a,b])assert.ok(answer.line.includes(ideaOf(x).feature))
    }
    const outsider=who===1?2:1
    assert.equal(ask(outsider,question).event,null)
    assert.equal(learnedAnswer(copy,{question},0,null,()=>null).event,null)
  }
  assert.equal(before,JSON.stringify(copy))
})
