import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID,randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {App} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {serve} from '../src/server.mjs'

test('Ulemii · 本机授权、跨端重试与日常镇隔离',async t=>{
  const app=new App({store:new Store(':memory:')})
  const focusKey=randomBytes(32).toString('hex')
  const server=serve({app,port:0,townOnly:true,focusKey})
  t.after(()=>server.close())
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/api/town/companion'
  const call=(body,headers={},query='')=>fetch(base+query,{
    method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
    headers:{'X-Tablemate':'1','Content-Type':'application/json','Authorization':'Bearer '+focusKey,...headers}})
  const record={minutes:12,round:'a'.repeat(64)}
  assert.equal((await call(null,{Authorization:'Bearer wrong'})).status,403)
  assert.equal((await call(record,{Origin:'https://invalid.test'})).status,403)
  assert.equal((await call(record,{},'?slot=lab')).status,403)
  assert.equal((await call(record,{Origin:new URL(base).origin})).status,403)
  assert.deepEqual(await (await call()).json(),{town:null})
  assert.deepEqual(await (await call(record)).json(),{status:'disabled'})
  assert.equal(app.town.archive.get.get('live'),undefined)
  const live=()=>app.town.run('live')
  const allow=lifeTools=>app.town.run('live',{rid:randomUUID(),expected:live().revision,
    body:{op:'prefs',lifeTools,name:'纸飞机'}})
  allow(true)
  const view=(await (await call()).json()).town
  assert.equal(view.name,'纸飞机')
  assert.deepEqual(Object.keys(view).sort(),['activity','asleep','day','name','place'])
  for(const data of [{...record,text:'私人内容'},{...record,minutes:0},{...record,minutes:61},
    {...record,minutes:1.1},{...record,round:'other'}]){
    assert.equal((await call(data)).status,400)
  }
  const results=await Promise.all(Array.from({length:5},async()=> (await (await call(record)).json()).status))
  assert.equal(results.filter(r=>r==='recorded').length,1)
  assert.equal(results.filter(r=>r==='duplicate').length,4)
  assert.equal(live().town.focusMinutes,12)
  assert.equal((await call({...record,minutes:30})).status,409)
  allow(false)
  assert.deepEqual(await (await call()).json(),{town:null})
  assert.deepEqual(await (await call({...record,round:'f'.repeat(64)})).json(),{status:'disabled'})
  assert.equal(live().town.focusMinutes,12)
  assert.equal(app.town.archive.get.get('lab'),undefined)
  assert.equal(app.store.read.get('live'),undefined)
})
