import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {mkdtempSync,rmSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Store} from '../src/store.mjs'
import {App} from '../src/app.mjs'
import {serve} from '../src/server.mjs'
import {TICK,DAY,MIN} from '../src/common.mjs'
import {begin,advance,step,audit} from '../src/town/engine.mjs'
import {Journal,station,shift,give} from '../src/town/world.mjs'
import {TownService,startTime,sampleSteps,library} from '../src/town/service.mjs'
import {paperTopics} from '../src/town/paper.mjs'
import {memoryIds,retention} from '../src/town/archive.mjs'
import {post,applyWeather} from '../src/town/signals.mjs'
import {consider} from '../src/town/plan.mjs'
import {book} from '../src/town/work.mjs'
import {expireOrders} from '../src/town/commissions.mjs'
import {brief,adapt} from '../src/town/voice.mjs'
import {proposeDetail} from '../src/town/identity.mjs'
import {weekendIntent,reserve,rendezvous} from '../src/town/market.mjs'

const fresh=(seed='白帆与麦香',sink={})=>begin({at:startTime,tz:480,seed},sink)
const request=(expected,body)=>({expected,rid:randomUUID(),body})
function harness(t,opts={}){
  const store=new Store(':memory:'),env={now:startTime}
  t.after(()=>store.close())
  const svc=new TownService(store,()=>env.now,480,{key:'',...opts})
  const view=(slot='lab')=>svc.run(slot)
  const act=(body,slot='lab')=>svc.run(slot,request(view(slot).revision,body))
  const query=(op,q={},slot='lab')=>svc.query(slot,{op,...q})
  return {svc,env,store,view,act,query,skip:ticks=>act({op:'advance',ticks})}
}

test('洄水镇 · 12 位居民、66 对关系、48 种物资，每份成品都能追到原料',()=>{
  const j=fresh()
  assert.equal(library.cast.length,12)
  assert.equal(library.tiers.length,4)
  assert.equal(Object.keys(j.w.ties).length,66)
  assert.equal(Object.keys(library.items).length,48)
  assert.equal(Object.keys(library.recipes).length,20)
  for(const r of Object.values(library.recipes)){
    assert.ok(r.inputs.every(k=>library.items[k]?.kind==='raw'))
    assert.ok(library.places[r.place].slots)
  }
  const a=advance(j,7*48)
  assert.deepEqual(a.w,advance(fresh(),7*48).w)
  assert.notDeepEqual(a.w,advance(fresh('另一条河'),7*48).w)
  assert.equal(a.frames.length,7*48+1)
  assert.ok(a.events.every((e,i)=>e.id===i+1&&e.prev.every(id=>id>0&&id<e.id)&&library.activityNames[e.type]))
  assert.ok(a.w.people.every(p=>p.total.finished>0))
  assert.ok(a.w.stats.miss&&a.w.stats.meet&&a.w.stats.fail&&a.w.stats.compete)
})

test('决策有成本，温饱优先。砖炉同一时段不能给两个人，易腐实物按时间清理',()=>{
  const j=fresh(),w=j.w,p=w.people[0]
  w.at+=6*TICK;w.tick=6
  p.n.food=7
  assert.equal(consider(w,p)[0].id,'eat')
  p.n.food=90
  for(const i of [0,1]){
    const a=w.people[i];a.project={key:'tart',last:1,first:1,wait:0,labor:0,phase:'work',cost:4}
    a.options=[{why:'试验炉子'}];give(a,'butter',w.tick);give(a,'flour',w.tick)
    book(j,a)
  }
  assert.deepEqual(w.busy.oven,[0])
  assert.equal(w.people[1].project.wait,1)
  assert.equal(w.people[1].action,'compete')
  assert.equal(w.people[1].bag.filter(a=>a.key==='butter').length,1)
  assert.equal(p.bag.filter(a=>a.key==='butter').length,0)
  const old=give(w.people[4],'fish',w.tick,w.tick+1)
  step(j);assert(!w.people[4].bag.includes(old))
  assert.deepEqual(audit(w),[])
})

test('规则随地区和天气改变，库存有限，关系有正负上下界',()=>{
  const j=fresh(),w=j.w;advance(j,4)
  const count=w.stock.seed
  applyWeather(w,'rain');assert.ok(w.stock.seed>=count)
  const once=w.stock.seed
  applyWeather(w,'clear');applyWeather(w,'rain');assert.equal(w.stock.seed,once)
  applyWeather(w,'wind');assert.equal(station(w,'dock').open,false)
  const before=station(w,'garden').slots
  w.region='orchard';assert.equal(station(w,'garden').slots,before+1)
  w.region='star';w.at=startTime+26*TICK;assert.ok(station(w,'tower').slots>=2)
  assert.equal(shift(w,0,1,500,'help').value,100)
  assert.equal(shift(w,0,1,-900,'miss').value,-100)
})

test('到期的委托只退款一次，逾期认领者损失信任',()=>{
  const j=fresh(),w=j.w
  const p=w.people[8],money=p.coins
  p.coins-=9
  w.orders.push({id:1,from:8,key:'bell',text:'铃铛',claim:2,expiry:-1,pledge:9})
  expireOrders(j);expireOrders(j)
  assert.equal(p.coins,money)
  assert.equal(w.orders.length,0)
  assert.equal(j.events.at(-1).type,'miss');assert(j.events.at(-1).bond.d<0)
})

test('周末摊位需要两人同时在场，储备在最晚开摊时仍须新鲜',()=>{
  const j=fresh(),w=j.w,t=w.markets.current,a=w.people[0],b=w.people[t.friend]
  w.tick=t.due-4
  const g=library.recipes.tart
  assert.equal(reserve(j,a,{cost:6},g,{key:'tart',end:t.due+2}),false)
  assert.equal(reserve(j,a,{cost:6},g,{key:'tart',end:t.due+15}),true)
  w.tick=t.due;w.at=t.at
  const choices=w.people.map(()=>({id:'eat'}))
  choices[0]=weekendIntent(w,a);const fixed=new Set()
  rendezvous(j,choices,fixed)
  assert(fixed.has(0));assert.equal(t.outcome,null);assert.equal(a.place,'square')
  choices[b.id]=weekendIntent(w,b)
  w.tick++;w.at+=TICK
  rendezvous(j,choices,new Set())
  assert.ok(t.outcome)
  assert.equal(a.place,b.place);assert.equal(a.action,'fair');assert.equal(b.action,'fair')
  assert.equal(a.bag.includes(t.reserve.lot),t.outcome.result!=='sold')
})

test('纸条投喂产生两条独立未来，画圈确认后只写入实际发生的一条',t=>{
  const {view,act,skip,query}=harness(t)
  const received=act({op:'post',kind:'paper',value:'尺寸草图',text:'不能写入的原文'})
  const id=received.result.id
  skip(2)
  const v=view(),fork=query('drafts',{id})
  assert.equal(fork.choices.length,2)
  assert.deepEqual(fork.choices.map(c=>c.events.find(e=>e.type==='ready')?.item),['gear','puff'])
  const chain=fork.choices[1].events.map(e=>e.type)
  assert.ok(chain.indexOf('compete')>chain.indexOf('start')&&chain.indexOf('compete')<chain.indexOf('ready'))
  assert.ok(fork.choices[1].events.some(e=>e.type==='sell'&&e.item==='puff'))
  assert.deepEqual(view().town,v.town)
  assert.equal(view().revision,v.revision)
  assert.throws(()=>act({op:'circle',id,who:3}))
  act({op:'circle',id,who:1})
  skip(96)
  const real=query('echo',{id}).events
  assert(real.some(x=>x.type==='ready'&&x.item==='puff'))
  assert(!real.some(x=>x.item==='gear'))
  assert(!JSON.stringify(view()).includes('不能写入的原文'))
  assert.throws(()=>act({op:'circle',id,who:2}),/已经商量好/)
  assert.throws(()=>query('drafts',{id},'live'))
})

test('没人点开，纸条也能自己有下文。来自唱片的哼唱在次日发生',()=>{
  const j=advance(fresh(),sampleSteps)
  const n=post(j,{kind:'paper',value:paperTopics[0]})
  const tune=post(j,{kind:'music',value:'爵士'})
  advance(j,96)
  const chain=n.echoes.map(x=>j.events[x.id-1])
  assert(chain.some(e=>e.type==='borrow'));assert(chain.some(e=>e.type==='ready'))
  const after=j.events.find(x=>x.type==='inspire'&&x.prev.includes(tune.reply))
  assert.equal(after.day,tune.day+1)
  assert(tune.echoes.some(r=>r.id===after.id))
})

test('作息按天记，七天内三次夜灯才约观星。重复点十次不会代替三天',()=>{
  const j=fresh(),signal=()=>post(j,{kind:'rhythm',value:'深夜还亮着灯'})
  for(let i=0;i<10;i++)signal()
  assert.equal(j.w.promises.length,0)
  advance(j,48);signal();advance(j,48)
  j.w.promises=[]
  const n=signal(),appointment=j.w.promises.find(b=>b.id===n.reply)
  assert.ok(appointment);assert.equal(appointment.place,'tower')
  advance(j,48)
  assert(j.events.some(e=>e.prev.includes(n.reply)&&['meet','miss'].includes(e.type)))
})

test('日常时间由系统时钟推进。无操作不会误开日常镇，也无法用演练操作改它',t=>{
  const {svc,view,act,env,skip}=harness(t)
  const first=view()
  svc.beat();assert.equal(svc.archive.get.get('live'),undefined)
  const real=view('live')
  assert.notEqual(first.run,real.run)
  assert.equal(real.town.tick,0)
  const snap=JSON.stringify(real.town)
  skip(96);assert.equal(JSON.stringify(view('live').town),snap)
  assert.throws(()=>act({op:'advance',ticks:1},'live'),/演练镇/)
  env.now+=9*TICK+MIN*4;svc.beat()
  assert.equal(view('live').town.tick,9)
  env.now-=7*TICK;assert.equal(view('live').town.tick,9)
})

test('重复回执、过期窗口和非法操作不能多走一步，试演不写回',t=>{
  const {svc,view,query}=harness(t)
  const v=view(),r=request(v.revision,{op:'advance',ticks:3})
  const a=svc.run('lab',r),b=svc.run('lab',r)
  assert(b.duplicate);assert.deepEqual(a.town,b.town)
  assert.throws(()=>svc.run('lab',{...r,body:{op:'advance',ticks:5}}),/冲突/)
  assert.throws(()=>svc.run('lab',request(v.revision,{op:'mark'})),/另一个窗口/)
  assert.throws(()=>svc.run('lab',request(a.revision,{op:'post',kind:'recipe',value:'铜丝'})))
  const what={hours:24,input:{kind:'weather',value:'wind'}}
  const branches=query('compare',what)
  assert.equal(branches.frames.length,48);assert.ok(branches.first.any)
  assert.deepEqual(query('compare',what),branches)
  assert.deepEqual(view().town,a.town)
})

test('愿望来自作品、相处或挫折。形象可逆，经历、友谊与手艺不随换装丢失',t=>{
  const {view,act,query,skip,svc}=harness(t)
  const original=view().town,q=original.identity.wishes.at(-1)
  assert.equal(q.look,'frog');assert.equal(q.from,'town');assert.ok(q.events.length>1)
  assert(q.events.every(r=>query('detail',{id:r.id}).event.id<q.id))
  act({op:'answer',id:q.id,answer:'later'})
  assert.throws(()=>act({op:'wear',look:'frog'}))
  act({op:'answer',id:q.id,answer:'agreed'})
  const a=act({op:'wear',look:'frog'}).town
  assert.deepEqual(a.ties,original.ties)
  assert.deepEqual(a.people[0].skills,original.people[0].skills)
  assert.equal(a.identity.wear,'frog')
  act({op:'wear',look:'moon'})
  assert.equal(view().town.identity.changes.length,2)
  assert.equal(view().town.identity.wishes[0].status,'worn')
  skip(6*48);assert.equal(view().town.pending,undefined)
  const v=act({op:'wish',look:'cosmo'}).town
  assert.equal(v.identity.wishes.at(-1).from,'user')
  act({op:'answer',id:v.pending,answer:'declined'})
  assert(view().town.identity.declined.includes('cosmo'))
  assert(!act({op:'unmute',look:'cosmo'}).town.identity.declined.includes('cosmo'))
})

test('同义指令、反向视角、撤回、取消、隔天记得与造型隔离',t=>{
  const {view,query,act,skip}=harness(t)
  const v=view(),q=v.town.identity.wishes.at(-1),id=q.id
  for(const text of ['这顶不要牙印','别留牙印','做光滑的边','把这个缺口去掉'])assert.equal(query('sketch',{text}).style.notch,false)
  for(const text of ['泡芙帽左侧保留牙印','记得把月亮的齿印留在这个帽子上'])assert.equal(query('sketch',{text}).style.notch,true)
  const want=query('sketch',{text:'从我这边看在左边，改成焦糖色，把牙印保留'})
  assert.equal(want.style.side,'right')
  assert.equal(query('sketch',{text:'只是随口说说，先不改'}).cancelled,true)
  assert.throws(()=>query('sketch',{text:'左右两侧都要'}))
  assert.equal(view().revision,v.revision)
  const old=query('brief',{look:'moon'})
  act({op:'style',id,...want.style})
  assert.equal(query('brief',{look:q.look}).appearance.palette,'焦糖色')
  act({op:'style',id,...want.style,notch:false})
  skip(48)
  const after=query('brief',{look:q.look})
  assert.equal(after.appearance.side,null)
  assert.doesNotMatch(after.appearance.motif,/齿印|牙印|缺口/)
  assert.deepEqual(query('brief',{look:'moon'}),old)
  assert.deepEqual(query('sketch',{text:'恢复之前的样子'}).style,want.style)
  act({op:'style',id,undo:true})
  assert.equal(query('brief',{look:q.look}).appearance.side,'right')
  assert.equal(after.separateBadge,false)
})

test('给摊位取名、卖不出去也会被记住。换回来还能回答，摊名不进模型请求',async t=>{
  let calls=0
  const {view,act,query,skip,svc}=harness(t,{key:'local-only',fetch:()=>{calls++;throw Error()}})
  const original=view().town,sign='下雨也营业'
  act({op:'sign',text:sign})
  const v=skip(original.markets.current.due-original.tick+20).town,townFair=v.markets.last
  const e=query('detail',{id:townFair.outcome.id}).event
  assert(townFair.receipt);assert(e.prev.includes(townFair.sign.id))
  assert(!JSON.stringify(e).includes(sign));assert.equal(townFair.sign.name,sign)
  if(townFair.outcome.result!=='missed'){
    const scene=query('scene',{id:e.id}).frames.find(f=>f.tick===e.tick)
    assert(e.actors.every(i=>scene.people[i].action==='fair'&&scene.people[i].place==='square'))
  }
  act({op:'answer',id:v.pending,answer:'agreed'});act({op:'wear',look:'frog'});act({op:'wear',look:'moon'})
  const r=await svc.ask('lab',{question:'你还记得我给摊位取的摊名吗？',remote:true,consent:true})
  assert(r.line.includes(sign));assert.equal(calls,0)
})

test('信件正文与经历分开保存。删除后恢复旧档也取不回正文，撤回不触发送达',t=>{
  const {view,act,query,skip,store}=harness(t)
  const text='只给本机看的明信片'
  const sent=act({op:'post',kind:'letter',value:'种点东西',text})
  const key=sent.result.id
  const mark=act({op:'mark',label:'信已写好'}).result.id
  assert.equal(view().town.inputs.at(-1).text,text)
  assert(!store.db.prepare('SELECT body FROM town_slots WHERE slot=?').get('lab').body.includes(text))
  assert(!JSON.stringify(query('detail',{id:key})).includes(text))
  act({op:'forget',id:key});skip(6)
  assert(!view().town.inputs.some(n=>n.id===key))
  assert(!query('history',{after:key,limit:100}).events.some(e=>e.signal===key))
  const now=act({op:'restore',id:mark})
  assert.equal(now.town.inputs.at(-1).text,'')
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM town_letters').get().n,0)
  skip(4);assert.equal(view().town.inputs.at(-1).status,'received')
})

test('回到同一个半小时的存档也不会混入它之后的动作，可撤回返回',t=>{
  const {act,query,view}=harness(t)
  const mark=act({op:'mark',label:'给这半小时打个结'})
  const e0=mark.town.eid
  act({op:'sign',text:'只吃一块'})
  const arrival=act({op:'restore',id:mark.result.id})
  assert.notEqual(arrival.run,mark.run);assert.equal(arrival.town.eid,e0)
  assert.throws(()=>query('detail',{id:e0+1}),/回放/)
  assert.throws(()=>query('scene',{run:mark.run,id:e0}),/存档已切换/)
  const back=act({op:'restore',id:arrival.result.backup})
  assert.equal(back.town.markets.current.sign.name,'只吃一块')
  assert.equal(view().town.eid,e0+1)
})

test('超过 45 天后，初次愿望、屋里的物件仍能回到当时，分支存档也不丢',t=>{
  const {act,skip,view,query,svc}=harness(t)
  const id=view().town.identity.wishes[0].events[0].id
  const item=view().town.people[0].books.at(-1)
  for(let i=0;i<5;i++)skip(14*48)
  const a=view(),scene=query('scene',{id})
  assert(scene.saved);assert.equal(scene.frames[0].tick,scene.event.tick)
  if(a.town.people[0].books.some(b=>b.id===item.id))assert(query('scene',{id:item.id}).saved)
  const fresh=query('scene')
  assert.equal(fresh.max-fresh.min,retention)
  const mark=act({op:'mark',label:'旧日纪念'}).result.id
  skip(12);act({op:'restore',id:mark})
  assert.deepEqual(query('scene',{id}),scene)
  const row=svc.archive.get.get('lab')
  for(const m of memoryIds(JSON.parse(row.body)))assert.ok(svc.archive.one(row.run,m),'missing event '+m)
})

test('落盘后重新打开仍能接上断点。日常和演练存档各自独立',()=>{
  const dir=mkdtempSync(join(tmpdir(),'town-state-'))
  let a
  try{
    const path=join(dir,'example.sqlite')
    a=new Store(path)
    const live=new TownService(a,()=>startTime,480)
    const w=live.run('lab');live.run('live')
    const lab=live.run('lab',request(w.revision,{op:'post',kind:'music',value:'民谣'}))
    a.close();a=new Store(path)
    const v=new TownService(a,()=>startTime+DAY*3,480)
    assert.deepEqual(v.run('lab').town,lab.town)
    assert.equal(v.run('live').town.tick,144)
  } finally {
    a?.close()
    for(const f of ['example.sqlite','example.sqlite-shm','example.sqlite-wal'])rmSync(join(dir,f),{force:true})
    rmdirSync(dir)
  }
})

test('DeepSeek 按次确认，提示仅带这次问题、有限公开依据。密钥不进响应或数据库',async t=>{
  const sent=[],key='fake-unit-test-token-not-for-an-api'
  const {view,act,svc,store}=harness(t,{fetch:async(url,opts)=>{
    assert.equal(url,'https://api.deepseek.com/chat/completions')
    assert.equal(opts.headers.Authorization,'Bearer '+key)
    const body=JSON.parse(opts.body),data=JSON.parse(body.messages[1].content)
    sent.push(body)
    return Response.json({choices:[{message:{content:JSON.stringify({line:'刚才就想起这件事。',event:data.facts[0]?.id,suggest:'去认星星'})}}]})
  }})
  const query={who:1,question:'昨天做了点什么？',remote:true,consent:true}
  assert.equal((await svc.ask('lab',query)).source,'local')
  act({op:'post',kind:'letter',value:'一起做点心',text:'不能送出去的文字'})
  act({op:'sign',text:'私人的摊名'})
  assert.equal(svc.configure({op:'set',key}).source,'session')
  assert.throws(()=>svc.configure({op:'set',key:'incorrect key text!'}))
  const v=view()
  assert.equal((await svc.ask('lab',{...query,remote:false})).source,'local')
  await assert.rejects(svc.ask('lab',{...query,consent:false}),/确认/)
  assert.equal(sent.length,0)
  const out=await svc.ask('lab',query)
  assert.equal(out.source,'deepseek');assert.equal(out.suggest,'去认星星');assert.ok(out.event)
  const raw=JSON.stringify([out,sent,v])
  assert(!JSON.stringify(sent).includes('不能送出去的文字'));assert(!JSON.stringify(sent).includes('私人的摊名'))
  assert(!raw.includes(key))
  assert(!store.db.prepare('SELECT body FROM town_slots WHERE slot=?').get('lab').body.includes(key))
  const data=JSON.parse(sent[0].messages[1].content)
  assert(data.facts.length<=5)
  assert.equal(data.resident,'苏打')
  for(const r of data.facts)assert(svc.archive.one(v.run,r.id).actors.includes(1))
  assert.equal(v.revision,view().revision)
  assert.equal(svc.configure({op:'clear'}).ready,false)
  assert.equal((await svc.ask('lab',query)).source,'local')
  assert.equal(sent.length,1)
})

test('错误引用、伪造工具执行、异常返回、限流与网络失败都回到本地事实',async t=>{
  const mocks=[{line:'这是我自己的事。',event:999999999},{line:'已经帮你设置好了闹钟。'},'Bad JSON',null,new Error('network offline')]
  const {svc,env,view}=harness(t,{key:'dummy-offline',fetch:async()=>{
    const item=mocks.shift()
    if(item instanceof Error)throw item
    if(item===null)return new Response('',{status:429})
    return Response.json({choices:[{message:{content:typeof item==='string'?item:JSON.stringify(item)}}]})
  }})
  const before=view()
  while(mocks.length){
    env.now+=2000
    const r=await svc.ask('lab',{remote:true,consent:true,question:'你为什么在这儿？'})
    assert.equal(r.source,'local');assert.ok(r.reason)
    await assert.rejects(svc.ask('lab',{remote:true,consent:true,question:'再说说看？'}),e=>e.status===429)
  }
  assert.deepEqual(view().town,before.town)
})

test('本机计时与语义桥只收授权的时间，安静时段只保留计时事实，用户原文不串入',t=>{
  const env={now:startTime+4*60*MIN}
  const app=new App({store:new Store(':memory:'),clock:()=>env.now,tz:480})
  t.after(()=>app.close())
  const desk=body=>app.run('live',request(app.run().revision,body))
  const town=()=>app.town.run('live')
  const opts=body=>app.town.run('live',request(town().revision,{op:'prefs',...body}))
  const privateText='原始工作内容只给工具'
  desk({op:'note.add',text:privateText})
  assert.equal(app.town.query('live',{op:'notes'})[0].text,privateText)
  assert.throws(()=>app.town.query('lab',{op:'notes'}))
  assert.throws(()=>desk({op:'mcp',key:'主动问近况'}))
  desk({op:'timer.start',minutes:25})
  env.now+=25*MIN
  const first=app.run().original[0]
  assert.ok(first.required.includes('25'));assert.equal(town().town.focusMinutes,undefined)
  opts({lifeTools:true,name:'纸飞机',share:true})
  desk({op:'prefs',quiet:true,mcp:true,allowHistory:true})
  desk({op:'timer.start',minutes:25});env.now+=25*MIN
  const timer=app.run().original[0]
  assert.equal(timer.type,'focus.elapsed');assert.equal(timer.channel,'silent')
  assert.equal(timer.text,timer.required);assert(timer.text.includes('25'))
  assert.equal(town().town.focusMinutes,25)
  assert.equal(town().town.inputs.at(-1).arrived,env.now)
  assert.equal(app.town.query('live',{op:'detail',id:town().town.inputs.at(-1).reply}).event.at,env.now)
  assert(!JSON.stringify(town()).includes(privateText));assert.equal(app.run().original.length,0)
  const quiet=desk({op:'mcp',key:'番茄钟时间到'}).result
  assert.equal(quiet.fallback,'番茄钟时间到了。')
  assert.equal(quiet.device_duration_min,null)
  desk({op:'prefs',quiet:false})
  const explicit=desk({op:'mcp',key:'主动问近况'}).result
  assert.equal(explicit.companion.name,'纸飞机')
  assert(!JSON.stringify(explicit).includes(privateText))
  desk({op:'prefs',allowHistory:false})
  assert.notEqual(desk({op:'mcp',key:'主动问近况'}).result.companion?.name,'纸飞机')
})

test('高光每日最多三条，最近说过的工具小事不重复，也不超过用户设置',()=>{
  const {w}=advance(fresh(),sampleSteps)
  const bag=Object.groupBy(w.highlights,x=>x.day)
  assert(Object.values(bag).every(v=>v.length<=3))
  assert(brief(w).selected.length<=3)
  const ctx={recent:[],delivery:[],counts:{offered:0},prefs:{maxStories:1,showLife:true,cooldown:50}}
  const a=()=>({required:'25 分钟时间到。',mayExtend:true,quiet:false,mode:'C'})
  const m=a();adapt(w,ctx,'番茄钟时间到',w.at,m)
  assert.ok(m.fact)
  const repeated=a();adapt(w,ctx,'番茄钟时间到',w.at+MIN,repeated)
  assert.equal(repeated.fact,null)
  assert.equal(repeated.text,repeated.required)
  const empty=a();empty.quiet=true;assert.equal(adapt(w,ctx,'番茄钟时间到',w.at,empty),false)
})

test('HTTP 只接受本机来源，临时密钥操作不需要也不返回存档，禁止网页冒用 MCP',async t=>{
  const app=new App({store:new Store(':memory:')});app.town.opts.key=''
  const server=serve({app,port:0})
  await once(server,'listening')
  t.after(async()=>{server.closeAllConnections();await new Promise(done=>server.close(done))})
  const url='http://127.0.0.1:'+server.address().port
  const post=(path,origin,body)=>fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json','X-Tablemate':'1',...(origin?{origin}:{})},body:JSON.stringify(body)})
  const api='/api/town/session'
  const key='mock-browser-token'
  const set={op:'set',key}
  assert.equal((await fetch(url+'/api/town/state')).status,403)
  assert.equal((await post(api,'http://example.org',set)).status,403)
  assert.equal((await post(api,null,set)).status,403)
  const r=await post(api,url,set)
  assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store')
  const state=await r.json()
  assert(state.ready);assert(!JSON.stringify(state).includes(key))
  assert.equal(app.town.archive.get.get('lab'),undefined)
  assert.equal((await post('/api/act',url,{body:{op:'mcp',key:'主动问近况'}})).status,403)
  assert.equal((await post(api,url,{op:'clear'})).status,200)
})

test('从聊天进入招牌、试衣和局部细节时，先看草稿，不借说话改状态',async t=>{
  const {view,svc,act,query}=harness(t)
  const before=view(),ask=question=>svc.ask('lab',{question})
  assert.equal((await ask('招牌叫只尝一口')).draft.text,'只尝一口')
  assert.equal((await ask('给我看看宇航员')).draft.look,'cosmo')
  assert.equal((await ask('这顶别留牙印了，旧的照旧。')).draft.type,'style')
  assert.equal((await ask('我就随口说说，先别改。')).draft,undefined)
  assert.deepEqual(before.town,view().town)
  const q=before.town.identity.wishes[0]
  const save=text=>act({op:'style',id:q.id,...query('sketch',{text}).style})
  save('泡芙帽左边留个月亮的牙印。')
  save('这顶别留牙印了，旧的照旧。')
  assert.equal(query('brief',{look:'frog'}).appearance.notch,false)
  save('还是用上一版，改成焦糖色。')
  const a=query('brief',{look:'frog'}).appearance
  assert.equal(a.palette,'焦糖色');assert.equal(a.side,'left')
  assert.equal(query('brief',{look:'moon'}).appearance.palette,'原色')
})

test('模型只能从当前备选中挑打算，确认时重新算，隔了半小时要重新听',async t=>{
  let expected
  const {svc,env,view,act,skip}=harness(t,{key:'local-plan',fetch:async(url,opts)=>{
    const p=JSON.parse(JSON.parse(opts.body).messages[1].content).plans.at(-1)
    expected=p.key
    return Response.json({choices:[{message:{content:JSON.stringify({line:'这回想做'+p.name+'。',idea:p.key})}}]})
  }})
  const ask=()=>svc.ask('lab',{question:'接下来想做什么？',remote:true,consent:true})
  const {revision,town}=view(),r=await ask()
  assert.equal(r.draft.key,expected);assert.equal(r.source,'deepseek')
  assert.equal(view().revision,revision)
  assert.throws(()=>act({op:'consider',key:'does-not-exist',tick:town.tick}))
  skip(1);assert.throws(()=>act({op:'consider',key:r.draft.key,tick:town.tick}))
  env.now+=2000
  const choice=(await ask()).draft
  const start=act({op:'consider',key:choice.key,tick:choice.tick})
  assert.equal(start.town.people[0].idea.recipe,choice.key)
  assert.deepEqual(start.town.people[0].bag,view().town.people[0].bag)
  assert.throws(()=>act({op:'consider',key:choice.key,tick:choice.tick}))
})

test('城市天气只在同意后按需同步，天气标签影响日常镇，城市与坐标不写存档',async t=>{
  const requests=[]
  let down=false
  const {view,svc,env,store}=harness(t,{weatherKey:'',weatherFetch:async(url,opts)=>{
    requests.push(new URL(url))
    assert.equal(opts.redirect,'error')
    if(down)throw Error('offline')
    if(url.includes('geocoding'))return Response.json({results:[{name:'测试城市',latitude:31.123,longitude:121.567,country:'示例'}]})
    return Response.json({current:{temperature_2m:20.6,time:env.now/1000,wind_speed_10m:37,weather_code:1}})
  }})
  const wx=svc.weather
  view('live');svc.beat()
  await assert.rejects(wx.command({op:'search',name:'示例城市'}),/同意/)
  assert.equal(requests.length,0)
  const cities=await wx.command({op:'search',name:'示例城市',consent:true})
  assert(!JSON.stringify(cities).includes('31.123'))
  const state=await wx.command({op:'on',token:cities.results[0].token,consent:true})
  assert.equal(state.enabled,true);assert.equal(state.current.kind,'wind')
  assert.equal(requests[1].hostname,'api.open-meteo.com')
  assert.equal(requests[1].searchParams.get('latitude'),'31.12')
  assert.equal(view('live').town.stations.dock.open,false)
  assert.equal(view().weather,undefined)
  assert(!store.db.prepare("SELECT body FROM town_slots WHERE slot='live'").get().body.includes('测试城市'))
  await wx.poll();assert.equal(requests.length,2)
  down=true;env.now+=4*60*MIN
  await wx.poll();assert.equal(wx.status().current,null)
  assert.notEqual(view('live').town.skySource,'窗外同步')
  await wx.command({op:'off'});assert(!wx.status().enabled)
  env.now+=60*MIN;await wx.poll();assert.equal(requests.length,3)
})

test('关闭同步时刚好收到的旧响应不能改天色',async t=>{
  let finish
  const {svc,view}=harness(t,{weatherKey:'',weatherFetch:async url=>url.includes('geocoding')?
    Response.json({results:[{name:'示例',latitude:0,longitude:1}]}):
    new Promise(resolve=>{finish=resolve})})
  const initial=view('live')
  const wx=svc.weather,match=await wx.command({op:'search',name:'示例',consent:true})
  const old=wx.command({op:'on',token:match.results[0].token,consent:true})
  await wx.command({op:'off'})
  finish(Response.json({current:{temperature_2m:14,wind_speed_10m:6,time:startTime/1000,weather_code:71}}))
  await old
  assert.deepEqual(view('live').town,initial.town)
  assert.equal(wx.status().enabled,false)
})

test('换装后能回忆一张旧草图，记得谁拿走、做了什么和第一次的摊名。按旧事追问只沿直接记录',async t=>{
  let calls=0
  const {view,svc,act,query,skip}=harness(t,{key:'mock',fetch:()=>{calls++;throw Error('not requested')}})
  const lab=view().town
  act({op:'sign',text:'只尝一口'})
  const note=act({op:'post',kind:'paper',value:'尺寸草图'}).result
  skip(note.when-lab.tick)
  act({op:'circle',id:note.id,who:1})
  skip(96)
  const seq=query('echo',{id:note.id}).events
  const borrowed=seq.find(r=>r.type==='borrow'),at=seq.find(r=>r.type==='ready')
  assert(borrowed&&at)
  const newer=act({op:'answer',id:lab.pending,answer:'agreed'})
  assert.equal(newer.town.pending,lab.pending)
  act({op:'wear',look:'frog'});act({op:'wear',look:'moon'})
  const ask=(question,after)=>svc.ask('lab',{question,after,remote:true,consent:true})
  const answer=await ask('你还记得那张尺寸草图吗？')
  assert.match(answer.line,/苏打/)
  assert(seq.some(r=>r.id===answer.event))
  assert.match((await ask('上回那块招牌还记得吗？')).line,/只尝一口/)
  assert.match((await ask('以前穿的泡芙蛙还记得吗？')).line,/泡芙蛙/)
  const after=await ask('后来呢',borrowed.id)
  assert.equal(calls,0)
  assert(query('detail',{id:borrowed.id}).trail.some(r=>r.id===after.event))
  const list=query('album')
  assert(list.some(r=>r.id===borrowed.id&&r.tracked))
  const worn=list.filter(r=>r.event.type==='wear')
  assert.deepEqual(worn.map(s=>s.look),['moon','frog'])
  assert.equal(list.filter(r=>r.event.type==='wish')[0].look,'frog')
  assert.match((await ask('你最近在学什么？')).line,/这本|次|练一遍/)
})

test('书签可留住四十五天前的普通事件，回退后仍能看到当时的地图，收藏只作用于这个存档',t=>{
  const {view,act,query,skip}=harness(t)
  const event=query('history',{kind:'eat',asc:true,person:8}).events[0]
  const id=event.id
  act({op:'favorite',id,enabled:true});act({op:'favorite',id,enabled:true})
  assert.equal(view().town.album.favorites.length,1)
  assert.throws(()=>act({op:'favorite',id:9999999,enabled:true}))
  for(let i=0;i<4;i++)skip(48*13)
  const mark=act({op:'mark',label:'还在这里'}).result.id
  const shot=query('scene',{id})
  assert(shot.saved);assert.equal(shot.frames[0].at,event.at)
  assert.equal(query('album').find(r=>r.favorite).id,id)
  act({op:'favorite',id,enabled:false})
  assert(!query('album').some(r=>r.favorite))
  act({op:'restore',id:mark})
  assert(query('album').some(r=>r.id===id&&r.favorite))
  assert.equal(query('scene',{id}).frames[0].at,event.at)
  assert(!query('album',{},'live').some(r=>r.favorite))
})

test('拿手作品依赖真实劳动和会面。失约会重约，练习影响手感且不抹去以往成绩',async()=>{
  const {hand,trained}=await import('../src/town/notebook.mjs')
  const {settle}=await import('../src/town/social.mjs')
  const j=fresh(),w=j.w
  advance(j,13*48-1)
  assert(!w.stats.chapter)
  for(let n=0;n<14*48&&!w.promises.some(x=>x.lesson);n++)step(j)
  const date=w.promises.find(t=>t.lesson)
  assert(date)
  const p=w.people[date.a],prev=p.study.total
  assert(p.study.now.hits>=3)
  assert.equal(p.study.works[p.study.now.aim].count,p.study.now.hits)
  assert.equal(j.events[date.lesson.shown-1].actors[0],date.b)
  advance(j,date.due-w.tick-1)
  const clone=new Journal(structuredClone(w))
  clone.w.tick++;clone.w.at+=TICK
  settle(clone,clone.w.people.map(x=>x.id===date.a?{id:'meet'}:{id:'eat',title:'吃午饭'}))
  const alternate=clone.w.people[date.a].study
  assert.equal(alternate.total,prev);assert.equal(alternate.now.missed,1);assert(!alternate.now.due)
  advance(clone,7*48)
  assert(clone.w.stats.lesson>w.stats.lesson)
  advance(j,35*48)
  const h=w.people[0]
  assert(h.study.total>0)
  for(const b of h.study.books){
    assert(b.hits>=3&&b.day-b.first>=13)
    const written=j.events[b.id-1]
    assert.equal(written.type,'chapter');assert.equal(j.events[written.prev[0]-1].type,'meet')
    assert(trained(h,b.aim))
  }
  const primary=h.study.books.at(-1).learned
  assert.equal(h.study.now.aim,primary)
  assert(h.stored.length>0&&h.stored.length<=12)
  assert.equal(h.books.length,8)
  const old=structuredClone(h.skills),levels=hand(h,w.day)
  assert(Object.entries(levels).some(([f,n])=>n.skill<h.skills[f]))
  assert.deepEqual(h.skills,old)
  assert.deepEqual(audit(w),[])
})

test('未售的耐用作品收进小屋，既不凭空售出，也不在口袋无限积累',async()=>{
  const {marketDay}=await import('../src/town/market.mjs')
  const j=fresh(),w=j.w,p=w.people[0]
  w.markets.current.reserve={by:0,lot:{key:'gear',end:0},cost:7}
  w.markets.current.sign={name:'待修的小钟',user:true,id:1}
  const before=p.coins
  marketDay(j,true)
  assert.equal(p.coins,before)
  assert.equal(p.books.at(-1).item,'gear');assert.equal(p.books.at(-1).via,'fair')
  assert(!p.bag.some(r=>r.key==='gear'))
  assert.equal(j.events[p.books.at(-1).id-1].type,'fair')
})

test('六种桌边试演共用生活规则。只演算，不碰外设和真实存档，分钟精度与半小时日程分开',t=>{
  const {view,query,store}=harness(t)
  const original=view(),tool=(key,params={})=>query('desk',{tool:key,...params})
  const focus=tool('focus')
  assert.equal(focus.due-original.town.at,25*MIN)
  assert.equal(focus.moments[0].at,focus.due)
  assert(focus.required.includes('25')&&focus.extra&&focus.mark)
  assert.equal(tool('focus',{quiet:true,value:'45'}).extra,'')
  const note=tool('note')
  assert(note.required.includes('0.15'))
  assert(!JSON.stringify(note.moments).includes('0.15'))
  assert(note.moments.some(t=>t.title.includes('尺寸草图')))
  assert.equal(tool('note',{share:false}).moments.length,0)
  assert(tool('music',{value:'钢琴'}).moments.some(t=>t.at>original.town.at&&t.text.includes('口哨')))
  assert.match(tool('weather',{value:'wind'}).after,/码头/)
  const alarm=tool('alarm',{value:'08:30'})
  assert(alarm.due>original.town.at&&alarm.changedDay)
  assert.match(alarm.moments[0].text,/海螺/)
  assert.equal(tool('quiet').moments.length,0)
  assert.throws(()=>tool('focus',{value:'720'}))
  assert.throws(()=>tool('music',{value:'我的私人歌单'}))
  assert.deepEqual(view().town,original.town)
  assert.equal(store.db.prepare('SELECT count(*) n FROM town_slots').get().n,1)
  assert.equal(store.db.prepare('SELECT count(*) n FROM slots').get().n,0)
})

test('搬家时带来的四样东西改变最初手艺、材料和早市。仅示范镇固定起点',t=>{
  const {act,view}=harness(t)
  const pairs={baker:'paper',sky:'lens',botany:'seed',maker:'brass'}
  for(const [carry,key] of Object.entries(pairs)){
    const a=act({op:'restart',carry,seed:'一小块行李牌'}).town
    assert.equal(a.people[0].penchant,carry)
    assert(a.people[0].bag.some(g=>g.key===key))
    assert.equal(a.markets.current.field,carry)
    assert.equal(a.identity.wear,'moon');assert.equal(a.identity.wishes.length,0)
  }
  assert.equal(act({op:'restart',sample:true}).town.keepsake,'baker')
  const another=harness(t).view('live').town
  assert.notEqual(another.seed,view('live').town.seed)
  assert.equal(view('live').town.keepsake,view('live').town.keepsake)
  assert.throws(()=>act({op:'restart',carry:'extra'}))
})

test('同一周反复寄信不会无限叠加效果，不抹掉已经确认的作品，长期不提后会重新注意',()=>{
  const j=fresh(),p=j.w.people[0],topic='去认星星'
  const twice=()=>{
    const n=post(j,{kind:'letter',value:topic})
    return n
  }
  const a=twice()
  for(let k=0;k<8;k++)twice()
  advance(j,2)
  assert.equal(p.heard.sky.times,9)
  assert.equal(p.spark.sky,28);assert.equal(p.inspiration.eid,a.reply)
  assert.match(j.events[j.w.inputs.at(-1).reply-1].impact,/今天已经记下/)
  advance(j,48*8)
  const b=twice()
  const c=post(j,{kind:'letter',value:'一起做点心'})
  p.idea={recipe:'bell',field:'maker',until:j.w.tick+30,source:'先把钟做好'}
  advance(j,2)
  assert.equal(p.heard.sky.times,1)
  assert.match(j.events[c.reply-1].impact,/先做完/)
  assert(b.reply)
})

test('地区工坊校验规则、用两份七天副本试演，确认时保留全部进度和旧记录',t=>{
  const {query,act,view,skip}=harness(t)
  const entry=view().town
  const sample=query('policyDraft',{seed:'夜航小铺'})
  assert.deepEqual(sample,query('policyDraft',{seed:'夜航小铺'}))
  const data={...sample,workshop:'oven',extra:2,region:'harbor'}
  const scenario=query('policyCheck',{data})
  assert.equal(scenario.trial.days.length,7)
  assert.deepEqual(scenario,query('policyCheck',{data}))
  assert.deepEqual(entry,view().town)
  assert.throws(()=>query('policyCheck',{data:{...data,extra:101}}))
  assert.throws(()=>query('policyCheck',{data:{...data,history:[]}}))
  assert.throws(()=>query('policyCheck',{data:{...data,name:'<script>'}}))
  assert.throws(()=>query('policyCheck',{data:{...data,plenty:'oven',scarce:'oven'}}))
  assert.throws(()=>query('policyCheck',{data},'live'))
  assert.throws(()=>act({op:'policy',data,tick:entry.tick},'live'))
  const changed=act({op:'policy',data,tick:entry.tick}).town
  assert.equal(changed.stations.oven.slots,entry.stations.oven.slots+2)
  assert.deepEqual(changed.people,entry.people)
  assert.deepEqual(changed.ties,entry.ties)
  assert.deepEqual(changed.identity,entry.identity)
  const next=skip(48*7).town
  assert.equal(next.people[0].total.finished-entry.people[0].total.finished,scenario.trial.stats.personal)
  assert.equal(next.stats.ready-entry.stats.ready,scenario.trial.stats.work)
  assert.throws(()=>act({op:'policy',data,tick:entry.tick}))
  assert(!act({op:'district',region:'star'}).town.policy)
})

test('只打开演练镇时计时循环不会新建日常书桌，随后仍可按需启动',async t=>{
  const app=new App({store:new Store(':memory:')})
  const server=serve({app,port:0,townOnly:true})
  await once(server,'listening')
  t.after(async()=>{server.closeAllConnections();await new Promise(done=>server.close(done))})
  const get=path=>fetch('http://127.0.0.1:'+server.address().port+path,{headers:{'X-Tablemate':'1'}})
  assert.equal((await get('/api/town/state?slot=lab')).status,200)
  await new Promise(done=>setTimeout(done,1250))
  assert.equal(app.store.read.get('live'),undefined)
  assert.equal(app.town.archive.get.get('live'),undefined)
  assert.equal((await get('/api/state?slot=live')).status,200)
  assert.ok(app.store.read.get('live'))
})

test('三十天样本 · 第一张纸、两次换装和第三个自发愿望都能回到原现场',async t=>{
  const {svc,view,act,query}=harness(t)
  const before=view(),m0=query('month')
  assert.equal(before.revision,view().revision)
  assert.equal(m0.days.length,11)
  const demo=act({op:'restart',sample:'month'}),m=query('month')
  assert.equal(demo.town.day,30)
  assert.equal(demo.town.edition,'month')
  assert.deepEqual(demo.town.identity.changes.map(t=>[t.day,t.look]),[[9,'frog'],[20,'lamb']])
  assert.equal(m.wishes,3);assert.equal(m.wears,2)
  const [first,second,third]=demo.town.identity.wishes
  assert.match(first.voice,/第一位客人.*摊位/)
  const stalls=query('detail',{id:first.id}).event.prev.map(id=>query('detail',{id}).event)
  for(const type of ['fair','sign'])assert.ok(stalls.some(e=>e.type===type&&e.prev.includes(demo.town.markets.named[0].id)))
  assert.match(second.voice,/泡芙帽.*贝壳/)
  assert.ok(query('detail',{id:second.id}).event.prev.includes(demo.town.identity.changes[0].id))
  assert.match(third.voice,/卷毛.*薄荷茶/)
  assert.ok(query('detail',{id:third.id}).event.prev.includes(demo.town.identity.changes[1].id))
  assert.equal(m.days.length,30)
  for(const x of m.days){
    assert.ok(x.events.length>0&&x.events.length<=4)
    for(const leaf of x.events){
      assert.equal(leaf.event.day,x.day)
      assert.deepEqual(query('detail',{id:leaf.event.id}).event,leaf.event)
      if(leaf.event.actors.includes(0))assert.equal(leaf.event.outfit,leaf.look)
    }
    const first=x.events[0].event,record=query('scene',{id:first.id})
    assert.equal(record.event.id,first.id)
    assert.ok(record.frames.some(f=>f.tick===first.tick))
  }
  assert.match(m.days[1].events[0].event.title,/尺寸草图/)
  assert.match(m.days[27].events[0].event.title,/叶子背带兔/)
  assert.match((await svc.ask('lab',{question:'你还记得第一块招牌吗？'})).line,/只尝一口/)
  assert.equal(view().revision,demo.revision)
  const restored=act({op:'restore',id:demo.result.backup})
  assert.deepEqual(restored.town,before.town)
  assert.deepEqual(query('month'),m0)
})
test('生活月历只读近期实际记录，不把演练选择、未来日期或信件正文带进日常',t=>{
  const {view,query,act,skip}=harness(t)
  const daily=view('live')
  assert.equal(query('month',{},'live').days.length,1)
  assert.throws(()=>act({op:'restart',sample:'month'},'live'),/演练镇/)
  assert.equal(view('live').run,daily.run)
  act({op:'post',kind:'letter',value:'种点东西',text:'仅限私下看甲乙丙'})
  skip(14*48);skip(14*48)
  const state=view(),after=query('month')
  assert.equal(after.from,state.town.day-29)
  assert.equal(after.days.length,30)
  assert.equal(after.until,state.town.day)
  assert.ok(after.days.every(row=>row.events.every(x=>x.event.at<=state.town.at)))
  assert.ok(!JSON.stringify(after).includes('仅限私下看甲乙丙'))
  assert.equal(view('live').town.day,1)
})
