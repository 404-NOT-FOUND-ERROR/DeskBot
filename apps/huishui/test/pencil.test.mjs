import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {begin,step,advance,audit} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {activeWish,wear,wishAnswer} from '../src/town/identity.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {pencilBid,unfold,answerPage} from '../src/town/pencil.mjs'
import {selectProject} from '../src/town/plan.mjs'
import {possible} from '../src/town/think.mjs'
import {conversation} from '../src/town/voice.mjs'
import {memoryIds} from '../src/town/archive.mjs'
import {catalog} from '../src/town/catalog.mjs'
import {innerVoice,pagesOf,pageWords,pencilReply,recollect} from '../web/port/pencil.js'
import {TICK} from '../src/common.mjs'

const start={edition:4,pencil:true,circle:true,frontier:true,at:startTime,seed:'信笺0',tz:480}
const silent={event(){},frame(){}}
const fresh=()=>begin(start,silent)
const ask=(w,leaf,question,who=0)=>pencilReply(w,{leaf,question,who},catalog)
function until(j,condition,max=48*28){
  for(let i=0;i<max;i++){
    const q=activeWish(j.w)
    if(q&&q.day<j.w.day){
      wishAnswer(j,{id:q.id,answer:'agreed'})
      wear(j,q.look,q.id)
    }
    step(j)
    const hit=condition(j.w.pencil.pages)
    if(hit)return hit
  }
  assert.fail('没有等到正在核对的这段经历')
}
test('旧镇按开工编号、失败和返工配对，重读与换装都不补造往事',()=>{
  const w=advance(fresh(),66).w
  const original=pagesOf(w)
  assert(original.length)
  delete w.pencil
  const before=JSON.stringify(w)
  const notes=recollect(w)
  assert.equal(JSON.stringify(w),before)
  assert(notes.pages.length>0)
  for(const a of notes.pages)assert.equal(a.fault.id,original.find(t=>t.id===a.id).fault.id)
  const broken=structuredClone(w)
  for(const a of broken.identity.round.works)a.start=a.id-1
  assert.equal(recollect(broken).pages.length,0)
  assert(unfold(w));assert(!unfold(w))
  assert.deepEqual(w.pencil,notes)
  assert.deepEqual(audit(w),[])
})
test('只有下一次碰面才知道对方做成了。相同的草稿从三个人嘴里听到的事不同',()=>{
  const j=fresh(),w=j.w
  const n=until(j,pages=>pages.find(n=>n.result&&!n.back))
  const who=n.show.who
  assert(n.show.met>n.id&&n.show.id<n.try.id&&n.try.id<n.result.id)
  const question='后来呢？'
  const before=ask(w,n.id,question)
  assert.equal(before.event,n.show.id)
  assert.match(before.line,/还没听到回音/)
  const erased=structuredClone(w)
  delete erased.pencil.pages.find(p=>p.id===n.id).result
  assert.deepEqual(ask(erased,n.id,question),before)
  const other=ask(w,n.id,'你看过那一稿吗？',who)
  assert.equal(other.event,n.result.id)
  assert.match(other.line,/也做成了/)
  const absent=w.people.find(p=>p.id&&![who,n.gift?.who].includes(p.id))
  assert.equal(ask(w,n.id,'你看过那一稿吗？',absent.id).event,null)
  assert.equal(ask(w,n.id,'今天送了雪梨什么？'),undefined)
  const later=until(j,pages=>pages.find(p=>p.id===n.id&&p.back))
  assert(later.back.met>n.result.id)
  assert.match(ask(w,n.id,question).line,/亲口告诉我/)
  assert.equal(ask(w,n.id,question).event,later.back.id)
  assert.match(pageWords(n,catalog).changed,/讲给人听/)
  assert.deepEqual(audit(w),[])
})
test('能追问自己的留言，知道谁只收到成品，也不会把所有勇气都归功于主人',()=>{
  const j=fresh(),w=j.w
  const n=until(j,pages=>pages.find(n=>!n.show))
  assert(ask(w,n.id,'为什么这件事对你这么重要？').line)
  assert.match(ask(w,n.id,'还记得我那句话吗？').line,/空着/)
  answerPage(j,n.id,'same')
  assert.match(ask(w,n.id,'还记得我那句话吗？').line,/没那么怕/)
  const page={...n,show:{who:2,id:w.eid+2},gift:{who:1,id:w.eid+1}}
  const sample={...w,pencil:{...w.pencil,pages:[page]}}
  assert.match(ask(sample,n.id,'还记得我那句话吗？').line,/自己的缘故/)
  page.show.encouraged=true
  assert.match(ask(sample,n.id,'还记得我那句话吗？').line,/手指停在那一行/)
  const gift=ask(sample,n.id,catalog.cast[1].name+'知道了吗？')
  assert.equal(gift.event,page.gift.id)
  assert.match(gift.line,/还没给/)
  assert.match(ask(sample,n.id,'那你现在呢？').line,/已经给/)
  assert.equal(ask(sample,n.id,'你最初怎么想的？').event,n.source?.id||n.fault.id)
})
test('桌边的一句话只影响开口意愿，不能替人安排见面、写出答复或改动已定计划',()=>{
  const j=fresh(),w=j.w
  const n=until(j,pages=>pages.find(n=>!n.show))
  const plans=structuredClone(w.people.map(p=>p.project)),old=w.eid,people=w.people.length
  assert.throws(()=>answerPage(j,n.id,'tellEveryone'))
  assert.equal(w.eid,old)
  answerPage(j,n.id,'slow')
  assert.equal(old,w.eid)
  assert.equal(w.people.length,people)
  assert.deepEqual(w.people.map(p=>p.project),plans)
  assert.throws(()=>answerPage(j,n.id,'same'))
  advance(j,95)
  assert.equal(n.show,undefined)
  assert.equal(n.back,undefined)
  const backup=JSON.stringify(w)
  for(let i=0;i<10;i++){pagesOf(w);ask(w,n.id,'为什么那一稿对你这么重要？');selectProject(w,w.people[0])}
  assert.equal(backup,JSON.stringify(w))
})
test('私人留言不重抽出游和日程。移除这一笔，镇史逐条相同。留下它，第一处分歧是当面翻开草稿',()=>{
  const j=begin({...start,seed:'信笺3'},silent)
  const page=until(j,p=>p[0])
  const bare=structuredClone(j.w),logs=[[],[],[]]
  const choices=logs.map(log=>new Journal(structuredClone(bare),{event:t=>log.push(t),frame(){}}))
  const [a,b,c]=choices
  for(const x of [b,c])answerPage(x,page.id,'same')
  delete c.w.pencil.pages[0].answer
  assert.deepEqual(a.w,c.w)
  let seen
  for(let i=0;i<3*48;i++){
    for(const x of choices)step(x)
    seen=b.w.pencil.pages[0].show
    if(seen)break
  }
  assert(seen?.encouraged)
  assert(logs[0].some(t=>t.id===seen.met&&t.actors.includes(seen.who)))
  assert.deepEqual(logs[1].slice(0,logs[0].length),logs[0])
  assert.equal(logs[1][logs[0].length].type,'sketchShare')
  assert.deepEqual(logs[2],logs[0])
  assert.deepEqual(a.w,c.w)
  assert(!a.w.pencil.pages[0].show)
})
test('只有严格改变排序才算改主意，可追到那一页。新造型也保留旧记忆',()=>{
  const events=new Map(),j=begin(start,{event:e=>events.set(e.id,e),frame(){}})
  const w=j.w,n=until(j,pages=>pages.find(t=>t.again?.changed&&t.redone))
  const event=events.get(n.again.id)
  assert.notEqual(n.again.other,n.key)
  assert(event.prev.includes(n.id)||event.prev.includes(n.back?.id))
  const history=w.identity.round.works.find(t=>t.id===n.redone.id)
  assert(history.paths.some(p=>p.changed&&p.pencil&&p.other===n.again.other))
  const q=until(j,()=>activeWish(w))
  assert(q.role.sketch)
  const fact=structuredClone(q.role.sketch)
  wishAnswer(j,{id:q.id,answer:'agreed'})
  wear(j,q.look,q.id)
  advance(j,48*32)
  assert.deepEqual(q.role.sketch,fact)
  assert(memoryIds(w).includes(fact.fault))
  assert.deepEqual(audit(w),[])
})
test('注意力有限，明确安排、低体力、约会和未兑现的自主想法保留优先级',()=>{
  const j=fresh(),w=j.w,p=w.people[0]
  until(j,()=>pencilBid(w,p))
  const row=structuredClone(w)
  for(const update of [(w,p)=>{p.n.food=10},(w,p)=>{p.n.rest=10},(w,p)=>{p.coins=0},(w,p)=>{p.idea={until:w.tick+1}},w=>{w.promises.push({a:1,b:0})},w=>{w.tide.thoughts.push({status:'open',until:w.tick+5})}]){
    const v=structuredClone(row)
    update(v,v.people[0]);assert(!pencilBid(v,v.people[0]))
  }
  assert(!pencilBid(w,p,{kind:'self'}))
})
test('模型只收到主角当前的态度，纸页、未听到的回音和桌边原话不随它出门',()=>{
  const j=fresh(),w=j.w
  const n=until(j,pages=>pages.find(n=>n.result&&!n.back))
  const t=innerVoice(w)
  assert(t)
  const clean=possible(w).payload
  assert(clean.habit.endsWith(t))
  const q={question:'在忙什么？',who:0}
  assert(conversation(w,q,null,[]).payload.voice.includes(t))
  assert(!conversation(w,{...q,who:n.show.who},null,[]).payload.voice.includes(t))
  const local='手写的草稿和桌边原话不能发出去'
  n.result.private=local;n.source={item:local};n.personal=local
  assert.deepEqual(possible(w).payload,clean)
  assert(!JSON.stringify(conversation(w,q,null,[]).payload).includes(local))
})
test('演练镇可以等消息、回档再试，日常镇不能快进或被改写',t=>{
  const store=new Store(':memory:')
  t.after(()=>store.close())
  const service=new TownService(store,()=>startTime,480,{key:''})
  const act=(slot,body)=>service.run(slot,{rid:randomUUID(),body,expected:service.run(slot).revision})
  const live=service.run('live')
  assert(live.town.pencil)
  assert.throws(()=>act('live',{op:'pencilLater',id:1}),/日常镇/)
  const {run,w}=service.newBook('lab',start)
  const j=advance(new Journal(w,service.archive.sink(run)),73)
  service.archive.set.run('lab',run,0,JSON.stringify(j.w))
  const page=pagesOf(w)[0]
  act('lab',{op:'sketchNote',id:page.id,kind:'same'})
  const a=act('lab',{op:'pencilLater',id:page.id})
  assert(a.result.ticks>=1&&a.result.ticks<=336)
  const restored=act('lab',{op:'restore',id:a.result.backup})
  assert.equal(restored.town.tick,w.tick)
  const b=act('lab',{op:'pencilLater',id:page.id})
  assert.deepEqual(b.town.pencil,a.town.pencil)
  assert.deepEqual(service.run('live').town,live.town)
})
test('新规则跨 127 天重启和一次推进完全一致，剪掉旧回放时保留每个仍引用的编号',t=>{
  const store=new Store(':memory:')
  t.after(()=>store.close())
  let now=startTime
  const service=()=>new TownService(store,()=>now,480,{key:''})
  let srv=service()
  const run='pencil-world'
  const j=begin(start,srv.archive.sink(run))
  srv.archive.set.run('live',run,0,JSON.stringify(j.w))
  const compare=new Journal(structuredClone(j.w),silent)
  for(const days of [7,29,3,47,41]){
    now+=days*48*TICK
    srv=service()
    for(let i=0;i<Math.ceil(days/14);i++)srv.beat()
    advance(compare,days*48)
    const saved=JSON.parse(srv.archive.get.get('live').body)
    assert.deepEqual(saved,JSON.parse(JSON.stringify(compare.w)))
    assert(saved.pencil.pages.length<=8)
    assert.deepEqual(audit(saved),[])
    for(const id of memoryIds(saved))assert(srv.archive.one(run,id),'找不到 '+id)
  }
  assert(compare.w.stats.sketchBack>0)
})
