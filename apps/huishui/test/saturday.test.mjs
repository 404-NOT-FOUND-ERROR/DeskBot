import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,playMessage} from '../scripts/firstprints.mjs'
import {advance,audit} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {volunteer,forSaturday} from '../src/town/partners.mjs'
import {handPins} from '../src/town/influence.mjs'
import {catalog,recipes} from '../src/town/catalog.mjs'
import {learnedAnswer} from '../src/town/voice.mjs'
import {wishAnswer,wear} from '../src/town/identity.mjs'
import {marketDay,nameSign} from '../src/town/market.mjs'
import {windowStory,thisTown} from '../web/port/windowstory.js'
import {threads,pageFor} from '../web/port/pegs.js'
import {keepsake} from '../web/port/imprint.js'
const play=(i,b,d=20)=>playMessage(cases[i],cases[i].words[b],d)
const ask=({w,events},who,question,after=null,event=null)=>learnedAnswer(w,{question,after,event},who,events.get(event),id=>events.get(id))
test('回话、跨日练习和亲耳听到缺一不可。手头的打算和别人的意愿能阻止邀约',()=>{
  const {w,m}=play(1,1,4)
  const pick=()=>volunteer(w,'baker')
  assert(m.habit&&m.returned)
  w.hands.pages=[m]
  assert.equal(pick()?.id,m.id)
  for(const tag of ['reply','answer','returned','habit']){
    const prev=m[tag];delete m[tag];assert(!pick());m[tag]=prev
  }
  for(const who of [0,m.who]){
    const p=w.people[who],idea=p.idea
    p.idea={field:'sky',until:w.tick+71}
    assert(!pick())
    p.idea=idea
  }
  w.ties[m.who].value=-1
  assert(!pick())
})
test('两户做过同样的东西，换了搭档，没备出货也照实记。早市不能凭空添一份存货',()=>{
  const a=play(1,1,12),{m,w,events}=a
  assert.notEqual(m.invite.usual.friend,m.who)
  assert.notEqual(m.invite.usual.field,m.field)
  const booked=events.get(m.invite.id)
  assert(booked.prev.includes(m.habit.id)&&booked.prev.includes(m.returned.id))
  assert.deepEqual(booked.actors,[0,m.who])
  assert.equal(m.stock,undefined)
  assert.equal(m.market.result,'empty')
  const page=windowStory(thisTown(w,m),catalog).pages.find(q=>q.stage==='market')
  assert(!page.product&&page.awning)
  assert.match(page.text,/空着/)
  assert.equal(ask(a,m.who,'那次为什么一起摆摊？')?.event,m.invite.id)
  assert.equal(ask(a,1,'那次为什么一起摆摊？')?.event,null)
  const t={shared:{key:'soup'},friend:m.who,due:w.tick+38}
  assert(!forSaturday(w,t,{id:0},recipes.soup))
  t.due=w.tick+8
  assert(forSaturday(w,t,{id:m.who},recipes.soup))
  assert(!forSaturday(w,t,{id:1},recipes.soup))
})
test('摊名留在本机。卖的是实际留下的那份食物。备货只由经手的人记得',()=>{
  const sample=play(2,1,17.5),{w,j,m,events}=sample
  const sign='金鱼吃米糕'
  nameSign(j,sign)
  advance(j,40)
  assert.equal(w.markets.current.sign.name,sign)
  assert.equal(m.stock.key,'cake')
  assert.notEqual(m.stock.key,m.key)
  assert.deepEqual(events.get(m.stock.id).actors,[m.stock.by])
  const made=events.get(m.stock.work)
  assert.equal(made.type,'ready')
  assert.equal(made.item,m.stock.key)
  assert(made.actors.includes(m.stock.by))
  const view=thisTown(w,m),story=windowStory(view,catalog)
  const ix=story.pages.findIndex(p=>p.stage==='market')
  assert(ix>0&&story.pages[ix].product===m.stock.key)
  assert.equal(pageFor(w,m.stock.id),'stock.'+m.id)
  assert.equal(pageFor(w,m.market.id),'market.'+m.id)
  for(const record of [events.get(m.market.id),keepsake(story,ix,view,true),...story.pages])
    assert(!JSON.stringify(record).includes(sign))
  assert(!JSON.stringify(w.diary).includes(sign))
  for(const who of [0,m.who]){
    const result=ask(sample,who,'后来呢？',m.invite.id)
    assert.equal(result.event,who===m.stock.by?m.stock.id:m.market.id)
  }
  assert.deepEqual(audit(w),[])
})
test('错过约定时不展示开张。旧记录可以存读，不能补造没发生的销售',()=>{
  const {w,m}=play(2,1,17)
  const j=new Journal(w)
  w.tick=w.markets.current.due+4
  marketDay(j,true)
  const p=windowStory(thisTown(w,m),catalog).pages.find(t=>t.stage==='market')
  assert(p.shut&&!p.awning&&!p.product)
  assert.equal(p.cast.length,0)
  assert(!m.stock)
  assert(w.markets.current.outcome.result==='missed')
})
test('答应换装不等于已经穿上。见到本人之前问两边都不会抢答。归档后仍能找到原来的事件',()=>{
  const a=play(0,0),{j,w,m,events}=a
  const q=w.identity.wishes[0],question='衣角上的记号有人认出来吗？'
  wishAnswer(j,{id:q.id,answer:'agreed'})
  assert(!m.worn&&!m.noticed)
  const event=wear(j,q.look)
  assert.equal(m.worn.id,event.id)
  assert(!m.noticed)
  for(const who of [0,m.who])assert.equal(ask(a,who,question)?.event,null)
  advance(j,48*96)
  const p=threads(w).find(t=>t.id===m.id)
  assert(p.noticed&&q.folded)
  assert(p.noticed.id>p.noticed.met.id&&p.noticed.met.id>p.worn.id)
  assert.deepEqual(events.get(p.noticed.id).actors,[0,m.who])
  assert.deepEqual(new Set(events.get(p.noticed.met.id).actors),new Set([0,m.who]))
  const pins=handPins(w)
  for(const n of [p.noticed.id,p.noticed.met.id,event.id])assert(pins.includes(n)&&events.has(n))
  for(const who of [0,m.who])assert.equal(ask(a,who,question).event,p.noticed.id)
  assert.equal(ask(a,0,'后来呢？',null,event.id).event,p.noticed.id)
  assert.equal(ask(a,3,question).event,null)
  assert.equal(pageFor(w,p.noticed.id),'noticed.'+p.id)
  wear(j,'moon');const second=wear(j,q.look)
  assert.notEqual(second.id,event.id)
  assert.equal(p.worn.id,event.id)
  assert.deepEqual(audit(w),[])
})
