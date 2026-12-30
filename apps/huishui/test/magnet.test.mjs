import test from 'node:test'
import assert from 'node:assert/strict'
import { emptySensor, calibrate, register, detect,verifyMatch } from '../src/magnet.mjs'
import { App, LAB_START as t } from '../src/app.mjs'
import { Store } from '../src/store.mjs'
import { digest } from '../src/common.mjs'

const data=(i=0,x=0,v=.12)=>Array.from({length:18},(_,k)=>[13+i+x,31+i/4,-27+i/3].map((a,j)=>a+Math.sin(k+j)*v))
const bare={samples:data(),device:'试验台',resolution:.1}
const spec={samples:data(17),repeat:data(17,.01),model:'peach-cloud',label:'花灵'}
test('识别只给出候选，裸机、运动、混淆、新壳、重装差异与过期均区分',()=>{
  const s=emptySensor()
  assert.throws(()=>detect(s,data(),t))
  calibrate(s,bare,t)
  assert.equal(detect(s,data(),t).status,'bare')
  assert.equal(detect(s,data(17),t).status,'unknown')
  assert.equal(detect(s,data(17,0,1.5),t).status,'moving')
  assert.throws(()=>register(s,{...spec,repeat:data(10)},t))
  const x=register(s,spec,t)
  assert.throws(()=>register(s,spec,t))
  const recognized=detect(s,data(17,.13),t)
  assert.equal(recognized.status,'match')
  assert.equal(recognized.match,x.id)
  assert.throws(()=>verifyMatch(s,{scan:recognized.id},t+120001))
  assert.deepEqual(verifyMatch(s,{scan:recognized.id},t+100),x)
  assert.throws(()=>verifyMatch(s,{scan:recognized.id},t+130))
  assert.equal(detect(s,data(17,.68),t).status,'ambiguous')
  assert.equal(detect(s,data(29),t).status,'unknown')
})
test('换装、脱下、再次识别不替换记忆、朋友和进展',()=>{
  const a=new App({store:new Store(':memory:'),clock:()=>t})
  const go=body=>a.do('lab',body)
  const core=w=>digest([w.history,w.shared,w.people,w.project,w.name,w.seed,w.traits])
  const initial=core(a.run('lab').state.world)
  go({op:'sensor.base',...bare})
  assert.throws(()=>go({op:'sensor.bind',...spec,confirm:false}))
  const bound=go({op:'sensor.bind',...spec,confirm:true})
  assert.equal(bound.state.world.wear.model,spec.model)
  go({op:'wear',model:null})
  const scan=go({op:'sensor.detect',samples:data(17)})
  assert.equal(scan.state.world.wear,null)
  const end=go({op:'sensor.confirm',scan:scan.result.id})
  assert.equal(end.state.world.wear.model,spec.model)
  assert.equal(core(end.state.world),initial)
  a.close()
})
