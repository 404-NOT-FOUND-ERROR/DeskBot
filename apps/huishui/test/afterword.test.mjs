import test from 'node:test'
import assert from 'node:assert/strict'
import {App} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {MIN,DAY} from '../src/common.mjs'
import {afterword,deskLine,followed} from '../src/town/afterword.mjs'
import {atTable,firstGift} from '../scripts/receipt-fixture.mjs'
import {threads,pageFor} from '../web/port/pegs.js'

let sample
function home(t){
  const app=new App({store:new Store(':memory:')})
  t.after(()=>app.close())
  const tools=atTable(app,sample??=firstGift())
  return {app,...tools}
}
test('同一张桌边回音会长出后来。主动问起才讲，朋友未开口的三天里不透露试做',t=>{
  const {app,prefs,desk,at,receipt,gift:g}=home(t)
  const secret='这条纪事只留在我这里'
  desk({op:'note.add',text:secret})
  assert.equal(app.run().current.town,null)
  prefs({lifeTools:true})
  assert.equal(app.run().current.town.name,sample.w.name)
  const m=desk({op:'hello'}),id=m.offer_id
  assert.equal(m.fact.id,'town-'+g.id)
  assert.match(m.fallback,/苏打.*麦穗面包.*苔米/)
  assert.equal(receipt(id).then,null)
  desk({op:'receipt',id,status:'displayed'})
  assert.throws(()=>app.town.query('lab',{op:'heard',id}),/演练镇/)
  assert.throws(()=>app.town.query('live',{op:'heard',id:g.id}),/没有这条/)
  const w=at(g.tried.at)
  assert(w.hands.parcels.some(r=>r.id===g.id&&r.tried&&!r.told))
  assert.equal(deskLine(w,g.tried.id),undefined)
  assert.equal(deskLine(w,g.tasted.id),undefined)
  assert.equal(receipt(id).then,null)
  assert.doesNotMatch(desk({op:'hello'}).fallback,/自己也做|苔米说/)
  const future=at(g.told.at)
  const r=receipt(id)
  assert.equal(r.from,'节气')
  assert.match(r.intro,/金穗.*苏打.*麦穗面包/)
  assert.match(r.before,/贝壳风铃/)
  assert.equal(r.entry,pageFor(future,g.id))
  assert.equal(r.then.entry,pageFor(future,g.told.id))
  assert.equal(r.then.day,g.told.day)
  const ctx=app.run().state.dialogue
  assert.equal(followed(future,{...ctx,delivery:ctx.delivery.map(v=>({...v,displayed:null}))},g.told.at),undefined)
  const next=desk({op:'hello'})
  assert.equal(next.fact.id,'town-'+g.told.id)
  assert.equal(next.fallback,r.then.line)
  assert.equal(next.fact.type,'followed')
  assert.doesNotMatch(JSON.stringify([m,r,next]),new RegExp(secret))
  assert.notEqual(desk({op:'hello'}).fact?.id,next.fact.id)
  assert.equal(receipt(id).then.line,r.then.line)
  prefs({lifeTools:false})
  assert.equal(app.run().current.town,null)
  assert.deepEqual(receipt(id),{disabled:true})
})
test('同一早晨先专注 25 分钟，工作内容留在工具。没有发生的回信不能强行结尾',t=>{
  const {app,prefs,desk,at,receipt,gift:g}=home(t)
  prefs({lifeTools:true})
  desk({op:'timer.start',minutes:25})
  at(g.at+25*MIN)
  const m=app.run().original[0]
  assert.match(m.required,/25/)
  assert.equal(m.fact.id,'town-'+g.id)
  assert.equal(m.text,m.required+m.fact.line)
  assert.equal(app.run().original.length,0)
  desk({op:'receipt',id:m.id,status:'displayed'})
  assert.equal(receipt(m.id).then,null)
  let w
  for(const d of [3,5,8,12,22,34,48,62])w=at(g.at+d*DAY)
  const r=w.hands.parcels.find(x=>x.id===g.id)
  assert.equal(w.focusMinutes,25)
  assert(r.tasted&&!r.tried&&!r.told)
  assert.equal(receipt(m.id).then,null)
  assert.equal(receipt(m.id).entry,'parcel.'+g.b)
  assert.equal(afterword(w,{...m.fact,at:m.fact.at-1},i=>sample.events.get(i)).archived,true)
  desk({op:'prefs',showLife:false})
  assert.equal(app.run().current.town,null)
  assert.deepEqual(receipt(m.id),{disabled:true})
})
test('小智和本地书桌同意范围分开。只读事件的短句，不夹带其他人的记录',t=>{
  const {app,prefs,desk,receipt,gift:g}=home(t)
  prefs({lifeTools:true,share:false})
  desk({op:'prefs',mcp:true,allowHistory:true})
  assert.notEqual(desk({op:'mcp',key:'主动问近况'}).fact?.arc,'town')
  prefs({lifeTools:false,share:true})
  const m=desk({op:'mcp',key:'主动问近况'})
  assert.equal(m.fact.id,'town-'+g.id)
  assert.equal(receipt(m.offer_id).entry,'parcel.'+g.b)
  assert.equal(app.run().current.town,null)
  desk({op:'prefs',allowHistory:false})
  assert.deepEqual(receipt(m.offer_id),{disabled:true})
  const {w,events}=sample
  for(const n of threads(w)){
    for(const f of [n,n.first,n.returned,n.branch,n.habit,n.reply,n.noticed]){
      if(!f)continue
      const line=deskLine(w,f.id)
      if(line)assert(line.length<=36&&!line.includes('undefined'))
      const source=afterword(w,{id:'town-'+f.id,at:f.at,arc:'town'},i=>events.get(i))
      assert.equal(source.entry,pageFor(w,f.id))
    }
    if(n.answer)assert.equal(deskLine(w,n.answer.id),undefined)
  }
})
