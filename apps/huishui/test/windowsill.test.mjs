import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TownService} from '../src/town/service.mjs'
import {file,prints,playMessage,cases} from '../scripts/firstprints.mjs'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {cast,recipes} from '../src/town/catalog.mjs'
import {Journal} from '../src/town/world.mjs'
import {wear,wishAnswer,design} from '../src/town/identity.mjs'
import {editions,shelfFor,newsOf,threads} from '../web/port/pegs.js'
import {objects} from '../web/port/omens.js'
import {handmarks,variations,ideaOf} from '../web/port/handmarks.js'
import {checkHands,handPins,witness,interpret,weigh} from '../src/town/influence.mjs'
import {learnedAnswer} from '../src/town/voice.mjs'
import {personalNote,setBudget} from '../src/town/current.mjs'
import {refraction} from '../src/town/tidings.mjs'
const zero=Date.parse('2026-04-07T06:00:00+08:00')
const empty={event(){},frame(){}}
const small=(seed='晴梨与风铃')=>begin({seed,frontier:true,circle:true,at:zero},empty)

test('每一件来物都有两种能动手的读法。同一阵雨，铜匠和花匠带来不同建议',()=>{
  const {w}=small()
  for(const k of Object.keys(objects)){
    for(const x of [handmarks[k],variations[k]]){
      assert.ok(x&&x.title&&x.want&&x.feature,k)
      assert.ok(recipes[x.key],x.key)
    }
    assert.notEqual(handmarks[k].key,variations[k].key,k)
  }
  const rain={id:29,k:'rain',field:'botany'}
  const old=JSON.stringify(w)
  assert.equal(interpret(w,11,rain).key,'bell')
  assert.equal(interpret(w,3,rain).key,'mintpot')
  assert.equal(JSON.stringify(w),old)
})
test('没亲眼见过、没碰面、别人的桌边话，都不能写成自己的小习惯',()=>{
  const {w}=small(),m={k:'rain',tick:42,from:71,field:'botany',who:3,id:86}
  const d={k:'rain',id:71,src:'voice',owner:3,work:{id:86},find:{who:3},route:[]}
  w.tidings.kept=[m];w.tidings.recent=[d]
  w.tick=48
  w.ties[3].value=16
  const e={actors:[3,0],type:'meet',id:94,place:'home',tick:48}
  for(const i of [0,3]){w.people[i].action='chat';w.people[i].place='home'}
  witness(w,e)
  assert.ok(!w.hands)
  delete d.owner
  w.people[3].place='garden';witness(w,e)
  w.people[3].place='home';w.people[0].action='sleep';witness(w,e)
  w.people[0].action='chat';witness(w,{...e,actors:[1,3]})
  w.ties[3].value=-6;witness(w,e)
  assert.ok(!w.hands)
  w.ties[3].value=14;witness(w,e)
  assert.equal(w.hands.next.who,3)
  const before=small(),text='寄到苔米的工作室，不记下我说的私事'
  setBudget(before.w,0)
  const n=personalNote(before,refraction(text,'voice',zero),6)
  assert.ok(n);advance(before,48*11)
  assert.equal(before.w.tidings.count,0)
  assert.ok(!before.w.hands&&!JSON.stringify(before.w).includes(text))
})
test('窗边的四组对照可离线复算。只有与愿望证据相连的一页才会被缝进衣服',()=>{
  const rows=prints()
  assert.deepEqual(JSON.parse(JSON.stringify(rows)),JSON.parse(readFileSync(file,'utf8')))
  for(const {paths}of rows){
    const [a,b]=paths
    assert.equal(a.seed,b.seed)
    assert.equal(a.carry,b.carry)
    for(const {proof,note:m,vow}of paths){
      const entry=n=>proof.find(t=>t.id===n)
      assert.equal(entry(m.from).type,'landfall')
      assert.ok(entry(m.met.id).actors.includes(0))
      assert.ok(entry(m.id).prev.includes(m.met.id)&&entry(m.id).prev.includes(m.inlay))
      assert.ok(entry(m.first.id).prev.includes(m.first.start.id))
      if(m.habit){
        assert.ok(m.first.day<m.repeat.day)
        assert.ok(entry(m.habit.id).prev.includes(m.repeat.id))
      }
      if(m.returned)assert.ok(entry(m.returned.id).prev.includes(m.answer.id))
      if(vow?.via===m.id)assert.equal(vow.motif,ideaOf(m).feature)
    }
  }
  const [a,b]=rows[0].paths
  assert.notEqual(a.vow.look,b.vow.look)
  assert.ok(a.note.answer.start.decisive&&a.note.returned)
  assert.ok(b.note.closed&&!b.note.habit)
  assert.ok(rows.some(s=>s.paths.some(t=>t.note.trail.some(a=>a.kind==='shared'))))
})
test('房间从完工记录做小样，窗边只放屋主已经知道的事',()=>{
  const run=days=>playMessage(cases[0],cases[0].words[0],days)
  const {w,events,m}=run(9)
  const samples=editions(w.estates.houses[0])
  assert.equal(samples.length,3)
  assert.equal(new Set(samples.map(x=>x.k)).size,3)
  assert.deepEqual(editions({proof:[{k:'sail'}]}),[])
  assert.deepEqual(editions({proof:[{k:'sail',id:8},{k:'sail',id:92}]}).map(q=>q.id),[92])
  for(const q of samples){
    const row=events.get(q.id)
    assert.ok(row.actors.includes(0))
    assert.equal(row.item,q.k)
    assert.equal(row.day,q.day)
  }
  assert.ok(m.answer&&!m.returned)
  assert.ok(shelfFor(w).some(n=>n.id===m.id))
  assert.ok(shelfFor(w,m.who).some(n=>n.id===m.id))
  assert.ok(!newsOf(w).some(e=>e.at.id===m.answer.id||e.m.id===m.id&&e.stage==='returned'))
  assert.ok(newsOf(run(15).w).some(e=>e.m.id===m.id&&e.stage==='returned'))
})
test('真实的同刻选择与对照。等接到回复才知道对方试了，没有凭空的回信',()=>{
  const {w,events,m}=playMessage(cases[0],cases[0].words[0])
  const compare=m.first.start
  assert.ok(compare.decisive&&compare.other!==m.key&&compare.gap<=compare.gain)
  const h=small(),r=h.w
  r.tick=m.tick+3;r.day=m.day
  r.hands={pages:[{...m,first:null,repeat:null,habit:null,answer:null,reply:null,returned:null}]}
  const menu=()=>[{key:compare.other,value:compare.gap,prev:[]},{key:m.key,value:0,prev:[]}]
  assert.equal(weigh(r,r.people[0],menu())[0].key,m.key)
  r.people[0].idea={recipe:compare.other,field:recipes[compare.other].field,until:r.tick+4}
  assert.equal(weigh(r,r.people[0],menu())[0].key,compare.other)
  const ask=(who,q)=>learnedAnswer(w,{question:q},who,null,id=>events.get(id))
  assert.ok(ask(0,'叮当教你什么了？').line.includes('叮当'))
  assert.equal(ask(0,'叮当教你什么了？').event,m.returned.id)
  const ans=ask(11,'小满跟谁学的改道的水纹？')
  assert.ok(ans.line.includes(w.name))
  assert.equal(ask(8,'小满跟谁学的改道的水纹？').event,null)
  const past=playMessage(cases[0],cases[0].words[0],9)
  assert.ok(past.m.answer&&!past.m.returned)
  assert.equal(learnedAnswer(past.w,{question:'跟谁学的改道的水纹？'},0,null,id=>past.events.get(id)).event,past.m.habit.id)
  assert.ok(!learnedAnswer(past.w,{question:'跟谁学的改道的水纹？'},0,null,id=>past.events.get(id)).line.includes('试过做'))
})
test('更衣和保存不重写来路，未同意时不能直接换装，随后仍和十一人继续生活',()=>{
  const {w,j}=playMessage(cases[0],cases[0].words[0])
  const q=w.identity.wishes[0],old=structuredClone(w.hands)
  assert.ok(q.habit&&q.story.includes(q.habit.feature))
  assert.throws(()=>wear(j,q.look),/先答应/)
  wishAnswer(j,{id:q.id,answer:'agreed'})
  assert.deepEqual(w.hands,old)
  const {id,at,tick,place,day,outfit:look}=wear(j,q.look)
  // The only addition is a reference to an actual first wear, on its own page.
  old.pages.find(m=>m.id===q.habit.id).worn={id,at,tick,place,day,look}
  assert.deepEqual(w.hands,old)
  const card=design(w,q.look)
  assert.equal(card.stitch.feature,q.habit.feature)
  assert.equal(card.stitch.from,q.habit.evidence)
  assert(card.stitch.paths.every(n=>/^M/.test(n)))
  assert.equal(card.separateBadge,false)
  const clone=new Journal(JSON.parse(JSON.stringify(w)),empty)
  advance(j,48*4);advance(clone,48*4)
  assert.equal(JSON.stringify(clone.w.hands),JSON.stringify(w.hands))
  assert.equal(w.identity.wear,q.look)
  assert.deepEqual(audit(w),[])
  assert.equal(w.people.length,cast.length)
  const issue=[]
  const copy=structuredClone(w)
  const m=copy.hands.pages.find(t=>t.habit)
  m.repeat.day=m.first.day
  checkHands(copy,issue)
  assert.ok(issue.includes('practice '+m.id))
})
test('换装后几个月，日常的习惯会换，衣纹的来历仍能翻开，却不会再干涉工作',()=>{
  const {j,w,m,events}=playMessage(cases[0],cases[0].words[0])
  const q=w.identity.wishes[0]
  assert.ok(q.print&&q.habit)
  wishAnswer(j,{id:q.id,answer:'agreed'});wear(j,q.look)
  advance(j,48*96)
  const after=JSON.parse(JSON.stringify(w))
  assert(!after.hands.pages.some(t=>t.id===m.id))
  assert.equal(threads(after).filter(t=>t.id===m.id).length,1)
  assert.equal(after.identity.wishes[0].folded.returned.id,m.returned.id)
  for(const x of [m.from,m.met.id,m.id,m.first.id,m.habit.id,m.answer.id,m.returned.id]){
    assert(handPins(after).includes(x))
  }
  const ans=learnedAnswer(after,{question:'衣服上的图案是怎么来的？'},0,null,id=>events.get(id))
  assert.equal(ans.event,q.id)
  assert.match(ans.line,/叮当.*双弯水线/)
  assert.deepEqual(audit(after),[])
})
test('演练镇可以留档再等，复原不会捏造窗边纸片。日常镇按自己的时间启用与恢复',async t=>{
  const db=new Store(':memory:')
  t.after(()=>db.close())
  let now=zero
  const create=()=>new TownService(db,()=>now,480,{key:'',fetch:()=>{throw Error('unrequested')}})
  let service=create()
  const get=(slot='lab')=>service.run(slot)
  const run=(body,slot='lab')=>service.run(slot,{body,rid:randomUUID(),expected:get(slot).revision})
  const prev=get()
  const change=run({op:'listenWindow',until:'meeting'})
  assert.ok(change.result.backup&&change.result.ticks>0&&change.result.ticks<=48*7)
  assert.equal(change.town.edition,4)
  const early=change.town
  const replay=run({op:'restore',id:change.result.backup})
  assert.equal(replay.town.tick,prev.town.tick)
  assert.equal(replay.town.edition,3)
  assert.equal(replay.town.hands,undefined)
  const up=run({op:'listenWindow',until:'meeting'})
  assert.deepEqual(up.town.hands,early.hands)
  const a=run({op:'listenWindow',until:'habit'})
  if(a.result.note){
    const ask=await service.ask('lab',{who:0,question:'你有什么新习惯？'})
    assert.ok(ask.line.includes('夹在了窗边'))
    assert.equal(ask.event,a.town.hands.pages.find(p=>p.id===a.result.note).habit.id)
  }
  const live=get('live')
  assert.equal(live.town.edition,4)
  assert.throws(()=>run({op:'listenWindow',until:'habit'},'live'))
  const mark=structuredClone(live.town)
  mark.edition=3
  const real=service.archive.get.get('live')
  const raw=JSON.parse(real.body);raw.edition=3
  service.archive.set.run('live',real.run,real.revision,JSON.stringify(raw))
  service=create()
  assert.equal(get('live').town.eid,mark.eid)
  assert.equal(get('live').town.hands,undefined)
  now+=7*86400000
  const res=get('live')
  assert.equal(res.town.tick,7*48)
  assert.equal(res.town.edition,4)
  for(const id of handPins(res.town))assert.ok(service.archive.one(res.run,id))
})
