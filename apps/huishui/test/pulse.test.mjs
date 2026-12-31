import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {App} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {serve} from '../src/server.mjs'
import {TICK} from '../src/common.mjs'
import {startTime} from '../src/town/service.mjs'
import {windChime} from '../scripts/pencil-rehearsal.mjs'
import {bindTab,tabFor,seeTab,tabTitle} from '../web/port/pencil-tab.js'
import {pagesOf,pencilReply} from '../web/port/pencil.js'
import {catalog} from '../src/town/catalog.mjs'
import {restToday,quietDay} from '../web/port/ribbon.js'

function town(t,path=':memory:'){
  let now=startTime
  const app=new App({store:new Store(path),clock:()=>now,tz:480})
  app.town.opts={key:'',fetch(){throw new Error('unexpected network')}}
  t.after(()=>app.close())
  return {app,service:app.town,skip:ticks=>{now+=ticks*TICK}}
}

test('轮询只在时间、存档、天气和连接状态都没变时跳过，版本标识不跨镇',t=>{
  const {service:s,skip}=town(t)
  const read=(tag,slot='live')=>s.readState(slot,undefined,tag)
  const first=read()
  assert.equal(first.data.slot,'live')
  const raw=s.archive.get.get('live')
  assert.equal(read(first.tag).data,undefined)
  assert.equal(read().tag,first.tag)
  assert.equal(read(first.tag,'lab').data.slot,'lab')
  assert.equal(read(first.tag).data.slot,'live')
  const stable=read()
  s.configure({op:'set',key:randomUUID(),model:'deepseek-flash'})
  const cloud=read(stable.tag)
  assert(cloud.data.cloud.ready)
  assert.equal(read(cloud.tag).data,undefined)
  s.configure({op:'clear'})
  const cleared=read(cloud.tag)
  assert(!cleared.data.cloud.ready)
  s.dispatch.busy=true
  const news=read(cleared.tag)
  assert(news.data.news.busy)
  s.dispatch.busy=false
  const sky=read(news.tag)
  const old=s.weather.status.bind(s.weather)
  s.weather.status=()=>({...old(),issue:'暂时离线'})
  assert.equal(read(sky.tag).data.weather.issue,'暂时离线')
  assert.deepEqual(s.archive.get.get('live'),raw)
  const before=read()
  skip(1)
  const later=read(before.tag)
  assert.equal(later.data.town.tick,first.data.town.tick+1)
  assert.equal(later.data.revision,first.data.revision)
  assert.equal(read(later.tag).data,undefined)
  skip(16*48)
  const catchup=read(later.tag)
  assert(catchup.data.behind)
  assert.equal(catchup.tag,undefined)
  assert.equal(read(later.tag).data.behind,0)
})

test('自动生活空闲时照样轮询外界，跨进程同版本写入和下一个半小时都能唤醒',t=>{
  const dir=mkdtempSync(join(tmpdir(),'town-conditional-'))
  const file=join(dir,'w.sqlite')
  const {service:s,skip}=town(t,file)
  const other=town(t,file).service
  // The two connection cleanup hooks run first, releasing Windows file locks.
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  let weather=0,dispatch=0
  s.weather.poll=async()=>{weather++}
  s.dispatch.poll=async()=>{dispatch++}
  const before=s.readState('live')
  const sync=s.sync.bind(s)
  let count=0
  s.sync=(...a)=>{count++;return sync(...a)}
  s.beat();s.beat()
  assert.equal(count,1)
  assert.equal(weather,2)
  assert.equal(dispatch,2)
  const row=other.archive.get.get('live'),w=JSON.parse(row.body)
  w.name='小溪'
  other.archive.set.run('live',row.run,row.revision,JSON.stringify(w))
  s.beat()
  assert.equal(count,2)
  const after=s.readState('live',null,before.tag)
  assert.equal(after.data.town.name,'小溪')
  assert.equal(s.readState('live',null,after.tag).data,undefined)
  skip(1)
  s.beat()
  assert.equal(JSON.parse(s.archive.get.get('live').body).tick,before.data.town.tick+1)
})

test('未安家和还未到自主思考时间时省去反复读取。安家、下一刻和改名仍能唤醒',t=>{
  const {service:s,skip}=town(t)
  const sync=s.sync.bind(s)
  let count=0
  s.sync=(...a)=>{count++;return sync(...a)}
  s.beat();s.beat()
  assert.equal(count,1)
  const a=s.run('live')
  s.configure({op:'set',key:randomUUID(),model:'deepseek-flash'})
  s.configure({op:'auto',enabled:true,consent:true})
  s.beat()
  const first=count
  assert.equal(first,3)
  for(let i=0;i<20;i++)s.beat()
  assert.equal(count,first)
  skip(1)
  s.beat();s.beat()
  assert.equal(count,first+1)
  s.run('live',{expected:a.revision,rid:randomUUID(),body:{op:'prefs',name:'小溪',lifeTools:false,share:false}})
  const next=count
  s.beat();s.beat()
  assert.equal(count,next+1)
  assert.equal(s.cloud().automaticDay,'')
})

test('HTTP 未变化无正文，普通读取仍返回完整状态。日常镇的操作立即可见',async t=>{
  const app=new App({store:new Store(':memory:'),clock:()=>startTime,tz:480})
  app.town.opts={key:''}
  const server=serve({app,townOnly:true,port:0})
  await once(server,'listening')
  t.after(()=>new Promise(done=>server.close(done)))
  const url='http://127.0.0.1:'+server.address().port+'/api/town/state?slot=live'
  const get=tag=>fetch(url,{headers:{'X-Tablemate':'1',...(tag&&{'If-None-Match':tag})},cache:'no-store'})
  const first=await get()
  assert.equal(first.headers.get('cache-control'),'no-store')
  const a=await first.json(),tag=first.headers.get('etag')
  assert(tag&&!tag.includes(a.run))
  const confirmed=await get(tag)
  assert.equal(confirmed.status,304)
  assert.equal((await confirmed.arrayBuffer()).byteLength,0)
  const full=await get()
  assert.deepEqual((await full.json()).town,a.town)
  app.town.run('live',{expected:a.revision,rid:randomUUID(),body:{op:'prefs',name:'小溪',lifeTools:false,share:false}})
  const next=await get(tag)
  assert.equal(next.status,200)
  assert.equal((await next.json()).town.name,'小溪')
  assert.notEqual(next.headers.get('etag'),tag)
})

test('公开风铃故事用新种子，书签等主人公获知才更新，另开一条生活时互不影响',t=>{
  const {app,service}=town(t)
  const {save,run}=windChime(app)
  let r=service.run('lab')
  const act=body=>r=service.run('lab',{expected:r.revision,rid:randomUUID(),body})
  const w=()=>r.town
  const first=pagesOf(w())[0],id=first.id
  const page=()=>pagesOf(w()).find(n=>n.id===id)
  const wait=()=>act({op:'pencilLater',id})
  assert.equal(first.key,'bell')
  assert(!first.show&&first.gift)
  bindTab(w(),run,first)
  assert.equal(tabFor(w(),run).fresh,false)
  act({op:'sketchNote',id,kind:'same'})
  assert.equal(tabFor(w(),run).fresh,false)
  wait()
  const p=page(),who=p.show.who
  assert(p.show.encouraged)
  assert.equal(w().day,4)
  assert.equal(who,6)
  assert(tabFor(w(),run).fresh)
  assert.match(tabTitle(p,catalog),/苔米/)
  restToday(w(),run)
  assert(quietDay(w(),run))
  assert(seeTab(w(),run,p))
  wait()
  assert(!quietDay(w(),run))
  assert(page().result&&!page().back)
  assert.equal(w().day,11)
  assert.equal(tabFor(w(),run).fresh,false)
  const ask=who=>pencilReply(w(),{who,leaf:id,question:'后来呢？'},catalog).line
  assert.match(ask(0),/没听到回音/)
  assert.match(ask(who),/做成了/)
  wait()
  assert(page().back)
  assert.equal(page().back.day,12)
  assert.match(ask(0),/亲口告诉我/)
  assert(tabFor(w(),run).fresh)
  act({op:'restore',id:save})
  assert.notEqual(r.run,run)
  assert(!tabFor(w(),r.run))
  assert.deepEqual(page(),first)
  wait()
  assert.equal(page().show.who,first.gift.who)
  assert.equal(page().show.day,6)
  assert(!service.archive.get.get('live'))
})
