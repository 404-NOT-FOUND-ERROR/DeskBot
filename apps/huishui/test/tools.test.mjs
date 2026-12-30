import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initTools,advanceTools,actTools,left } from '../src/tools.mjs'
import { MIN,DAY } from '../src/common.mjs'
const now=Date.parse('2026-11-04T01:00:00Z'),tz=480
const tools=()=>{
  const state=initTools()
  return {state,do:(op,p={},d=0)=>actTools(state,{op,...p},now+d*MIN,tz),advance:(d)=>advanceTools(state,now+d*MIN,tz)}
}
test('计时只用绝对截止时间，到点不代办，暂停重启不偷走时间',()=>{
  const t=tools(); t.do('task.add',{text:'最后一次打样'})
  const task=t.state.tasks[0].id
  t.do('timer.start',{minutes:25,task})
  assert.throws(()=>t.do('timer.start',{minutes:2}),/计时正在/)
  t.do('timer.pause',{},5)
  assert.equal(left(t.state.timer,now+DAY),20*MIN)
  assert.deepEqual(t.advance(80),[])
  t.do('timer.resume',{},80)
  const restored=JSON.parse(JSON.stringify(t.state))
  assert.equal(advanceTools(restored,now+100*MIN-1,tz).length,0)
  const r=advanceTools(restored,now+100*MIN,tz)
  assert.equal(r.length,1)
  assert.equal(r[0].type,'focus.elapsed')
  assert.equal(restored.tasks[0].done,false)
  assert.equal(advanceTools(restored,now+DAY,tz).length,0)
  assert.equal(restored.totals.minutes,25)
})
test('三项同时到时，重启、稍后提醒、跨日和每日闹钟均可重放',()=>{
  const t=tools()
  t.do('timer.start',{kind:'break',minutes:5})
  t.do('alarm.add',{clock:'09:05',daily:true,label:'私密'})
  t.do('task.add',{text:'私密',due:now+5*MIN})
  const id=t.state.alarms[0].id
  const r=t.advance(5)
  assert.equal(r.length,3)
  assert(!JSON.stringify(r).includes('私密'))
  assert.equal(t.state.totals.focus,0)
  t.do('alarm.snooze',{id},6)
  assert.equal(t.advance(10).length,0)
  assert.equal(t.advance(11)[0].ring,'snooze')
  assert.equal(t.advance(1440*9+6).length,1)
  assert.equal(t.state.alarms[0].next,now+DAY*10+5*MIN)
  t.do('alarm.toggle',{id,on:false},1440*10)
  assert.equal(t.advance(1440*30).length,0)
})
test('纪事和待办仅在本地，删除后不留关联',()=>{
  const t=tools()
  assert.throws(()=>t.do('note.add',{text:'   '}))
  assert.throws(()=>t.do('alarm.add',{clock:'24:00'}))
  assert.throws(()=>t.do('timer.start',{minutes:400}))
  assert(!JSON.stringify(t.do('note.add',{text:'纸上秘密'})).includes('秘密'))
  t.do('note.remove',{id:t.state.notes[0].id})
  t.do('task.add',{text:'纸上秘密'})
  const id=t.state.tasks[0].id
  t.do('timer.start',{minutes:2,task:id})
  t.do('task.remove',{id})
  assert.equal(t.state.timer.task,null)
  t.do('timer.stop');assert.equal(t.advance(100).length,0)
  assert(!JSON.stringify(t.state).includes('秘密'))
})
