import {Reader} from '../scripts/field.mjs'
import {App,LAB_START} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {MIN} from '../src/common.mjs'
import {fieldNotice} from '../web/desk.js'
import test from 'node:test'
import assert from 'node:assert/strict'

const pack=(delta,jitter=.01)=>Array.from({length:24},(_,i)=>[4+delta,-11+delta*.1,16].map((x,j)=>x+jitter*Math.sin(i+j)))
function make(t){
 let now=LAB_START
 const a=new App({store:new Store(':memory:'),clock:()=>now})
 t.after(()=>a.close())
 const cmd=(op,arg)=>a.do('live',{op,...arg})
 cmd('sensor.base',{device:'A',samples:pack(0),resolution:.1})
 const reader=new Reader(a,'live','A')
 const send=(x,jitter)=>pack(x,jitter).map(row=>reader.push(row.join(','),now)).at(-1)
 const state=()=>a.run().state
 return {a,cmd,reader,send,state,jump:n=>now+=n*MIN}
}
test('连续输入只产生候选，裸机隔开两次装配、本人确认后才可以绑定与重认',t=>{
 const {a,cmd,reader,send,state}=make(t)
 assert.throws(()=>new Reader(a,'live','B'),/同名裸机/)
 assert.equal(reader.push('1,,3').status,'invalid')
 assert.equal(send(24).status,'unknown')
 assert(!state().sensor.last.ready)
 assert.equal(send(24),null)
 assert.equal(state().world.wear,null)
 assert.equal(send(0).status,'bare')
 assert.equal(send(24).ready,true)
 assert.match(fieldNotice(state()),/可以登记/)
 const data={model:'whale-stand',color:'milk',label:'小鲸',scan:state().sensor.last.id}
 assert.throws(()=>cmd('sensor.enroll',data))
 cmd('sensor.enroll',{...data,confirm:true})
 assert.equal(state().world.wear.model,'whale-stand')
 assert(!state().sensor.capture)
 cmd('wear',{model:null})
 assert.equal(send(24).status,'match')
 assert.equal(state().world.wear,null)
 const scan=state().sensor.last.id
 cmd('sensor.confirm',{scan})
 assert.equal(state().world.wear.color,'milk')
 assert.throws(()=>cmd('sensor.confirm',{scan}))
 assert.equal(send(0).status,'bare')
 assert.equal(state().world.wear.label,'小鲸')
 assert(!JSON.stringify(state().sensor).includes('24.00,'))
})
test('连续输入拒绝不一致的两件衣服，动作中的样本和过期读数都不能绑定',t=>{
 const {cmd,send,state,jump}=make(t)
 send(17);send(0)
 assert.equal(send(60).ready,false)
 send(0);assert(send(60).ready)
 const first=state().sensor.last.id
 const bind=scan=>cmd('sensor.enroll',{model:'orbit-tide',label:'新',confirm:true,scan})
 assert.equal(send(31,2).status,'moving')
 assert.throws(()=>bind(first))
 send(0);send(60)
 const second=state().sensor.last.id
 jump(3)
 assert.throws(()=>bind(second))
 assert.equal(state().sensor.profiles.length,0)
 jump(10);send(0)
 assert(!send(60).ready)
})
