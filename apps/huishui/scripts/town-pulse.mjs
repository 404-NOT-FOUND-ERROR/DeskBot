// Offline, same 30-day town and same number of reads on each run.
// Contains no fixtures from live users. Run from the package root with npm run bench:town.
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {serve} from '../src/server.mjs'
import {App} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {startTime} from '../src/town/service.mjs'
import {begin,advance} from '../src/town/engine.mjs'
import {TICK} from '../src/common.mjs'

const clock=()=>startTime+30*48*TICK
const app=new App({store:new Store(':memory:'),tz:480,clock})
app.town.opts={key:''}
const archive=app.town.archive,run='pulse'
const j=begin({at:startTime,tz:480,seed:'风铃和海',edition:4,frontier:true,circle:true,pencil:true},archive.sink(run))
advance(j,30*48)
archive.set.run('live',run,0,JSON.stringify(j.w))
const before=archive.get.get('live').body
const server=serve({app,townOnly:true,port:0})
try{
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port+'/api/town/state?slot=live'
  const headers={'X-Tablemate':'1'}
  const read=async()=>{
    const start=performance.now()
    const r=await fetch(url,{headers,cache:'no-store'})
    const size=(await r.arrayBuffer()).byteLength
    assert([200,304].includes(r.status))
    if(r.headers.has('etag'))headers['If-None-Match']=r.headers.get('etag')
    return {size,status:r.status,ms:performance.now()-start}
  }
  const initial=await read()
  assert.equal(initial.status,200)
  for(let i=0;i<5;i++)await read()
  for(const conditional of [false,true]){
    const rows=[],service=[]
    for(let i=0;i<60;i++){
      if(!conditional)delete headers['If-None-Match']
      rows.push(await read())
      const start=performance.now()
      const {data}=app.town.readState('live',null,conditional?headers['If-None-Match']:undefined)
      if(data)JSON.stringify(data)
      service.push(performance.now()-start)
      assert.equal(!!data,!conditional)
    }
    const ms=rows.map(r=>r.ms).sort((a,b)=>a-b)
    service.sort((a,b)=>a-b)
    console.log(JSON.stringify({day:j.w.day,conditional,firstBytes:initial.size,reads:rows.length,
      unchanged:rows.filter(r=>r.status===304).length,bodyBytes:rows.reduce((s,v)=>s+v.size,0),
      serviceP50ms:+service[29].toFixed(3),serviceP95ms:+service[56].toFixed(3),
      httpP50ms:+ms[29].toFixed(3),httpP95ms:+ms[56].toFixed(3)}))
  }
  const t=performance.now()
  for(let i=0;i<80;i++)app.town.beat()
  const beats=(performance.now()-t)/80
  assert.equal(archive.get.get('live').body,before)
  console.log(JSON.stringify({beatMeanMs:+beats.toFixed(3)}))
}finally{
  server.close()
  await once(server,'close')
}
