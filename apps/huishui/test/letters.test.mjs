import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {letterPlan,twoLetters} from '../src/town/other-letter.mjs'
import {frameAt,comparison,stepFrame,linkLetters} from '../web/port/twoletters.js'
import {cases} from '../web/port/outsets.js'
import {begin,advance} from '../src/town/engine.mjs'
import {windowStory} from '../web/port/windowstory.js'
import {catalog} from '../src/town/catalog.mjs'

const args=c=>({start:c.key,owner:!!c.owner,words:c.words})
const canned=JSON.parse(readFileSync(new URL('../web/art/shorebook/firstprints.json',import.meta.url)))
test('用户写信与八条离线记录走同一套引擎，试演每天都有记录，比较不预定第一处分歧',()=>{
  for(const [i,c] of cases.entries()){
    const pair=twoLetters(letterPlan(args(c)))
    assert.equal(pair.date,c.date)
    assert.equal(pair.days,20)
    for(const [n,path] of pair.paths.entries()){
      const other=canned[i].paths[n]
      assert.deepEqual(JSON.parse(JSON.stringify(path.note)),other.note)
      assert.equal(path.vow?.look,other.vow?.look)
      assert.equal(path.vow?.via,other.vow?.via)
      assert.ok(path.summary.daily.every((entry,n)=>entry.at&&entry.day===n+1&&entry.title))
      for(const p of windowStory(path,catalog).pages)assert.ok(path.proof.some(q=>p.id===q.id))
    }
    linkLetters(pair,c.words,catalog)
    const pivot=pair.first.index
    assert.deepEqual(frameAt(pair,pivot).rows,pair.first.rows)
    assert.equal(pair.first.at,frameAt(pair,pivot).at)
    assert(stepFrame(pair,pivot,-1)<pivot)
    assert(stepFrame(pair,pivot,1)>pivot)
    for(let k=0;k<960;k++){
      const frame=frameAt(pair,k)
      const {photos}=comparison(pair,'split',0,catalog,k)
      for(const [n,pic] of photos.entries()){
        const row=frame.rows[n],hero=pic.page
        assert.equal(row[3],hero.head)
        assert.deepEqual(hero.cast,row[6]?.other==null?[0]:[0,row[6].other])
        assert.equal(hero.product,row[1]==='ready'?row[6]?.product:undefined)
        if(hero.action==='start')assert.equal(hero.sketch,row[2])
        if(pic.open){
          assert(pic.when<=frame.at)
          const page=pair.paths[n].story.pages.find(t=>t.id===pic.open)
          assert.equal(page.when,pic.when)
        }
      }
    }
    if(c.key==='river'){
      const [a,b]=comparison(pair,'split',0,catalog).photos
      assert.equal(a.page.sketch,'sky')
      assert.deepEqual(b.page.cast,[0,3])
      assert.match(b.link,/阿麦/)
      assert(b.when<pair.paths[1].note.met.at)
    }
    assert.ok(pair.first&&pair.first.rows[0].slice(0,3).some((v,k)=>v!==pair.first.rows[1][k]))
  }
})

test('本地句子只用来辨认来物，不写回原文。收信关闭时两条路能完全一致',()=>{
  const secret='珍藏的旧地名ABC'
  const args={start:'here',owner:false,words:['发现一条新的运河'+secret,'']}
  const plan=letterPlan(args)
  assert.ok(!JSON.stringify(plan).includes(secret))
  const w=begin({seed:'一片叶子',at:startTime,circle:true,frontier:true}).w
  w.tidings.limit=0;w.tidings.shelf=[]
  const body=JSON.stringify(w)
  const pair=twoLetters(plan,w)
  assert.deepEqual(pair.paths.map(p=>p.status),['off','silent'])
  assert.equal(pair.first,null)
  assert.ok(!JSON.stringify(pair).includes(secret))
  assert.equal(JSON.stringify(w),body)
  assert.throws(()=>letterPlan({...args,words:[args.words[0],args.words[0]]}),/送法/)
  assert.throws(()=>letterPlan({...args,words:['','']}),/第一句/)
  assert.throws(()=>letterPlan({...args,words:[{},'']}))
  assert.throws(()=>letterPlan({...args,start:'n/a'}))
})

test('在送达的镇里，其他居民的收获与主角确实参与的事分开记录',()=>{
  const j=begin({seed:'海盐汽水',at:startTime,frontier:true,circle:true},{frame(){},event(){}})
  advance(j,22*48)
  const plan=letterPlan({start:'here',owner:false,words:['发现一条新的运河','']})
  const pair=twoLetters(plan,j.w)
  assert.equal(pair.initialDay,23)
  const [path,quiet]=pair.paths
  assert.equal(path.note.traceOnly,true)
  assert.equal(path.status,'made')
  assert.ok(!quiet.note)
  const story=windowStory(path,catalog)
  assert.ok(story.pages.length>1)
  for(const p of story.pages){
    assert.ok(!['meet','reply','again','wish'].includes(p.stage))
    assert.ok(path.proof.some(e=>e.id===p.id))
  }
  assert.deepEqual(twoLetters(plan,JSON.stringify(j.w)),pair)
})

test('用户改信的隔离线程不占用真实时钟，不写任何存档、来信或历史',async t=>{
  const db=new Store(':memory:')
  t.after(()=>db.close())
  const service=new TownService(db,()=>startTime,480)
  for(const slot of ['live','lab']){
    const {run,revision}=service.run(slot)
    const get=()=>service.archive.get.get(slot)
    const before=get(),writes=()=>db.db.prepare('SELECT total_changes() n').get().n,n=writes()
    const input={...args(cases[1]),start:'here',run,revision}
    await assert.rejects(service.tryLetters(slot,{...input,revision:-1}),/进展/)
    const reading=service.tryLetters(slot,input)
    await assert.rejects(service.tryLetters(slot,input),/上一次/)
    const result=await reading
    assert.equal(result.paths.length,2)
    assert.equal(writes(),n)
    assert.deepEqual(before,get())
    assert.ok(result.paths.every(p=>p.summary.daily.length===20))
    assert.ok(!JSON.stringify(result).includes(input.words[0]))
  }
})
