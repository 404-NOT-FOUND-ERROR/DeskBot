import { test } from 'node:test'
import assert from 'node:assert/strict'
import { App,LAB_START } from '../src/app.mjs'
import { Store } from '../src/store.mjs'
import { MIN, HOUR, DAY, digest, id } from '../src/common.mjs'
import { semantic, compose, initDialogue } from '../src/context.mjs'
const make=t=>{
  let now=LAB_START
  const app=new App({store:new Store(':memory:'),clock:()=>now,tz:480})
  t.after(()=>app.close())
  return {app,advance:dt=>{now+=dt;return app.run('live')},do:(op,v={})=>app.do('live',{op,...v})}
}
test('重复点击、冲突、非法输入均不重复或伪造写入',t=>{
  const {app}=make(t)
  const body={op:'note.add',text:'只写一次'},key=id()
  const a=app.do('live',body,0,key),b=app.do('live',body,0,key)
  assert.equal(a.state.tools.notes.length,1);assert.equal(b.state.tools.notes.length,1)
  assert.equal(b.duplicate,true)
  assert.throws(()=>app.do('live',{...body,text:'第二个'},1,key),/标识冲突/)
  assert.throws(()=>app.do('live',body,0),/窗口/)
  assert.throws(()=>app.do('live',{op:'timer.start',minutes:-1}))
  assert.throws(()=>app.do('live',{op:'lab.advance',minutes:30}))
  assert.equal(app.run('live').state.dialogue.delivery.length,1)
})
test('工具内容和共享原文不进入跨设备上下文或副本',t=>{
  const x=make(t),secret='档案正文【#456】'
  x.do('task.add',{text:secret})
  x.do('note.add',{text:secret})
  x.do('carry.save',{text:secret})
  x.do('input',{kind:'message',track:'peach',text:secret,consent:true})
  assert.throws(()=>x.do('mcp',{key:'番茄钟时间到'}),/已关闭/)
  x.advance(3*DAY)
  x.do('prefs',{mcp:true})
  assert.equal(x.do('mcp',{key:'主动问近况'}).result.fact,null)
  x.do('prefs',{allowHistory:true})
  const {result:r}=x.do('mcp',{key:'番茄钟时间到'})
  assert.equal(r.device_duration_min,null)
  assert(!JSON.stringify(r).includes(secret))
  assert(!r.required.includes('分钟'))
  assert.equal(compose(r,'你完成工作了！'),r.required)
  const lab=x.app.do('lab',{op:'lab.fork'})
  assert(!JSON.stringify(lab.state).includes(secret))
  assert.equal(lab.state.sensor.baseline,null)
})
test('工具先交付，安静、撞车、过期时不补故事，播报只允许领一次',t=>{
  const x=make(t)
  x.do('prefs',{sound:'speech'})
  x.do('timer.start',{minutes:2})
  x.do('alarm.add',{clock:'09:02'})
  const dual=x.advance(2*MIN)
  assert.equal(dual.original.length,2)
  assert(dual.original.every(m=>m.fact===null&&m.text===m.required))
  const ref=dual.original[0].id
  assert(x.do('receipt',{id:ref,status:'claimed'}).result.granted)
  assert(!x.do('receipt',{id:ref,status:'claimed'}).result.granted)
  x.do('timer.start',{minutes:1})
  const late=x.advance(10*MIN).original[0]
  assert(late.late&&late.channel==='silent'&&!late.fact)
  x.do('prefs',{quiet:true})
  x.do('timer.start',{minutes:1})
  const quiet=x.advance(MIN).original[0]
  assert(quiet.quiet&&quiet.channel==='silent'&&!quiet.fact)
  assert.equal(x.app.run().state.dialogue.counts.spoken,0)
})
test('单一事实、冷却期、三档表达和已播放严格分开',t=>{
  const {app}=make(t)
  const s=app.run('lab').state
  const ctx=s.dialogue
  const r=semantic(s.world,ctx,'番茄钟时间到',s.at,{commit:true})
  assert(r.fact&&s.world.events.some(e=>e.id===r.fact.id&&e.share))
  assert.equal(ctx.counts.offered,1);assert.equal(ctx.counts.spoken,0)
  assert.equal(semantic(s.world,ctx,'番茄钟时间到',s.at+MIN).fact,null)
  assert.equal(semantic(s.world,ctx,'闹钟时间到',s.at+5*HOUR).fact,null)
  assert.equal(semantic(s.world,initDialogue(),'番茄钟时间到',s.at,{mode:'A'}).fallback,'番茄钟时间到了。')
})
test('试验快照可复原原本轨迹，不改变日常记录',t=>{
  const x=make(t)
  x.do('note.add',{text:'今天'})
  const before=digest(x.app.run('live').state)
  const {state:from,result:key}=x.app.do('lab',{op:'lab.save',label:'出发'})
  const jump={op:'lab.advance',minutes:1440*30}
  const a=x.app.do('lab',jump)
  const b=x.app.do('lab',{op:'lab.restore',id:key})
  assert.equal(digest(from),digest(b.state))
  const replay=x.app.do('lab',jump)
  assert.equal(digest(a.state.world),digest(replay.state.world))
  assert.equal(before,digest(x.app.run('live').state))
})
