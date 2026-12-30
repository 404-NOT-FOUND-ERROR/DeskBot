import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Store} from '../src/store.mjs'
import {TICK,HOUR,DAY} from '../src/common.mjs'
import {begin,advance,step,audit} from '../src/town/engine.mjs'
import {TownService,startTime,sampleSteps} from '../src/town/service.mjs'
import {awareness,postcard,tideAction,initTide,auditPort,tidePins} from '../src/town/tide.mjs'
import {brief,adapt} from '../src/town/voice.mjs'
import {wear,wishAnswer} from '../src/town/identity.mjs'
import {possible,think} from '../src/town/think.mjs'
import {cast} from '../src/town/catalog.mjs'

function lab(t,opts={}){
  const s=new Store(':memory:'),clock={now:startTime}
  t.after(()=>s.close())
  const app=new TownService(s,()=>clock.now,480,{key:'',...opts})
  const view=(slot='lab')=>app.run(slot)
  const op=(body,slot='lab')=>app.run(slot,{rid:randomUUID(),expected:view(slot).revision,body})
  const take=(kind,args={},slot)=>op({op:'tide',kind,...args},slot)
  const query=(op,data={},slot='lab')=>app.query(slot,{op,...data})
  const skip=ticks=>op({op:'advance',ticks})
  return {s,clock,app,view,op,take,query,skip}
}
const sample=()=>advance(begin({at:startTime,tz:480}),sampleSteps)
const act=(j,kind,fields={})=>tideAction(j,{kind,...fields})
const event=(j,id)=>j.events.find(e=>e.id===id)

test('两件经历 → 选择 → 动手 → 成品 → 新画，借用、试用和回信各有前因',()=>{
  const j=sample(),w=j.w,z=w.tide
  assert(z.work.length>=3)
  for(const a of z.work){
    const t=z.thoughts.find(t=>t.id===a.trial)
    assert.equal(t.status,'done')
    assert.equal(t.refs.length,2)
    assert.notEqual(...t.refs)
    assert(t.refs.every(id=>event(j,id)?.actors.includes(0)&&id<t.id))
    assert.equal(event(j,t.start)?.type,'start')
    assert(event(j,t.start).prev.includes(t.id))
    const ready=event(j,t.finish)
    assert.equal(ready.type,'ready')
    assert(ready.prev.includes(t.start))
    assert(event(j,a.id).prev.includes(t.finish))
    if(a.use){
      const b=event(j,a.borrow.id),u=event(j,a.use.id)
      assert.deepEqual(b.actors,[0,a.use.by])
      assert(b.prev.includes(a.id)&&u.prev.includes(b.id))
      assert.deepEqual(u.actors,[a.use.by])
      assert(u.day>b.day&&u.place===cast[a.use.by].base)
      if(a.told){
        const r=event(j,a.told.id)
        assert(r.tick>u.tick&&r.prev.includes(u.id))
        assert(r.actors.includes(0)&&r.actors.includes(a.use.by))
      }
    }
  }
  assert(z.work.some(q=>q.told))
  assert.deepEqual(audit(w),[])
  assert(tidePins(w).every(n=>n>0&&n<=w.eid))
  const other=sample()
  assert.deepEqual(other.w.tide,z)
})
test('没答应换装也能继续生活，下一季仍能找到挂在家里的旧画',()=>{
  const j=sample(),w=j.w,z=w.tide,a=z.work[0],n=z.made,first=w.identity.wishes[0]
  act(j,'hang',{id:a.id})
  advance(j,48*75)
  assert.equal(w.identity.wear,'moon')
  assert.equal(w.identity.wishes[0].id,first.id)
  assert(z.made>n+18&&z.kept>=1)
  assert(z.work.length<=18&&z.work.some(q=>q.id===a.id))
  assert.equal(z.house.art.id,a.id)
  assert.deepEqual(postcard(w,a.id).pattern,a.pattern)
  assert(z.loans.some(q=>q.back>q.sign&&event(j,q.back).prev.includes(q.sign)))
  assert.deepEqual(auditPort(w),[])
})
test('知道、路过、听说和不知情，不能穿透私人经历或接续一个没听过的故事',async t=>{
  let calls=0
  const {view,query,app}=lab(t,{key:'fake-provider-do-not-use',fetch:async()=>{calls++;throw Error()}})
  const w=view().town,priv=w.identity.wishes[0],knowledge=w.tide.known
  const hearsay=knowledge.findLast(k=>!query('detail',{id:k.id}).event.actors.includes(k.to))
  assert(hearsay)
  const by=await app.ask('lab',{event:hearsay.id,who:hearsay.to,question:'那天呢？',remote:true,consent:true})
  assert.equal(by.via,hearsay.via)
  assert.match(by.line,/跟我提过/)
  assert.equal(awareness(w,1,query('detail',{id:priv.id}).event),null)
  for(const q of [{event:priv.id,question:'说说这件事'},{after:priv.id,question:'后来呢'}]){
    const r=await app.ask('lab',{...q,who:1,remote:true,consent:true})
    assert.equal(r.event,null)
    assert.doesNotMatch(r.line,/泡芙蛙|愿望|换装/)
  }
  assert.equal(calls,0)
})
test('旧衣服被原来见过的人认出，认出以前不会提前写进档案',()=>{
  const j=sample(),w=j.w,z=w.tide,q=w.identity.wishes.at(-1)
  wishAnswer(j,{id:q.id,answer:'agreed'})
  wear(j,q.look)
  advance(j,72)
  const first=z.seen.find(a=>a.look===q.look)
  assert(first)
  wear(j,'moon');advance(j,60)
  const at=wear(j,q.look)
  assert.equal(z.returning.friend,first.friend)
  assert(!j.events.some(e=>e.type==='remember'&&e.id>=at.id))
  advance(j,48*12)
  const a=z.seen.find(t=>t.change===at.id)
  assert.equal(a.friend,first.friend)
  assert.equal(a.prev,first.id)
  const e=event(j,a.id)
  assert.equal(e.type,'remember')
  assert(e.prev.includes(first.id)&&e.prev.includes(at.id))
})
test('房间调色、交换、四向旋转、重复提交和分支回退不会丢物品',t=>{
  const {app,take,op,view}=lab(t)
  const before=view(),original=before.town.tide.house
  const {result:m}=op({op:'mark',label:'风铃摆在桌上'})
  const rid=randomUUID(),cmd={expected:view().revision,rid,body:{op:'tide',kind:'turn',key:'lamp'}}
  const v=app.run('lab',cmd)
  assert(app.run('lab',cmd).duplicate)
  assert.equal(view().town.tide.house.spots.lamp.r,1)
  assert.throws(()=>app.run('lab',{...cmd,body:{...cmd.body,key:'radio'}}),/冲突/)
  assert.throws(()=>app.run('lab',{...cmd,rid:randomUUID()}),/窗口/)
  assert.throws(()=>take('move',{key:'pot',x:-1,z:1}))
  assert.equal(v.revision,view().revision)
  const swap=take('move',{key:'pot',...original.spots.seat}).town.tide.house
  assert.deepEqual(swap.spots.seat,original.spots.pot)
  assert.deepEqual(swap.spots.pot,original.spots.seat)
  for(let i=0;i<3;i++)take('turn',{key:'lamp'})
  take('palette',{value:3})
  const back=op({op:'restore',id:m.id})
  assert.notEqual(back.run,before.run)
  assert.deepEqual(back.town.tide,before.town.tide)
  assert.equal(op({op:'restore',id:back.result.backup}).town.tide.house.palette,3)
  assert.deepEqual(take('reset').town.tide.house,original)
})
test('岛上六份发现一天只收一次，种下、雨浇、次日开、寄花、摆花和留种',t=>{
  const {view,take,skip}=lab(t)
  for(const site of ['bell','starlit'])for(let index=0;index<3;index++)take('find',{site,index})
  const state=view(),z=state.town.tide
  assert.equal(z.stamps.length,6)
  assert.throws(()=>take('find',{site:'bell',index:2}),/看过这里/)
  assert.deepEqual(state.town.tide,view().town.tide)
  for(let i=0;i<3;i++)take('sow',{seed:'tide',index:i})
  assert.throws(()=>take('sow',{seed:'mist',index:0}))
  take('water',{index:0})
  assert.throws(()=>take('water',{index:0}))
  assert.throws(()=>take('vase',{index:0}),/还没开花/)
  skip(48)
  const all=view().town.tide.garden
  assert(all.every(f=>f.bloom&&f.water&&f.bloomDay>f.day))
  take('gift',{index:0,who:3})
  assert.throws(()=>take('gift',{index:1,who:3}),/路上/)
  assert(view().town.tide.garden[1])
  take('vase',{index:1});take('vase',{index:2})
  const b=skip(48).town.tide
  assert(b.gifts[0].arrived)
  assert.equal(b.seeds.tide,z.seeds.tide)
  assert.equal(b.house.vase.key,'tide')
  assert.equal(take('find',{site:'bell',index:2}).town.tide.stamps.length,6)
  const j=sample()
  act(j,'sow',{index:0,seed:'honey'});j.w.sky='rain';step(j)
  assert.equal(j.w.tide.garden[0].water,'雨水')
})
test('合印保留原稿，随船过一昼夜后收到种子。另一镇只看到图案，挂出后才能回执',t=>{
  const {view,take,query,skip}=lab(t)
  const a=view().town.tide.work[0],opt={id:a.id,...a.pattern}
  assert.throws(()=>take('imprint',opt),/换一种/)
  opt.tint=(opt.tint+1)%6
  const edition=take('imprint',opt).town.tide.work.at(-1)
  assert.equal(edition.edition,true)
  assert.deepEqual(view().town.tide.work[0].pattern,a.pattern)
  assert.throws(()=>take('imprint',opt))
  take('ship',{id:edition.id,to:'bell'})
  assert.throws(()=>take('ship',{id:edition.id,to:'bell'}))
  const letter=()=>view().town.tide.letters.at(-1)
  skip(47);assert(!letter().returned)
  skip(1);assert(letter().returned)
  assert.equal(view().town.tide.seeds.tide,1)
  const card=query('postcard',{id:edition.id})
  assert.deepEqual(Object.keys(card).sort(),['code','format','kind','pattern'])
  assert.deepEqual(Object.keys(card.pattern).sort(),['detail','edge','item','shape','tint'])
  assert.throws(()=>take('receive',{card:{...card,pattern:{...card.pattern,tint:9}}},'live'))
  assert.throws(()=>take('receive',{card:{...card,code:'incorrect'}},'live'))
  const id=take('receive',{card:{...card,note:'不许带过去'}},'live').result.id
  assert(!JSON.stringify(view('live')).includes('不许带过去'))
  assert.throws(()=>take('receive',{card},'live'),/已经有/)
  const receipt=()=>query('postcard',{kind:'receipt',id},'live')
  assert.throws(receipt,/先在/)
  take('hang',{id},'live')
  const ack=receipt(),r=take('receive',{card:ack})
  assert.equal(r.town.tide.work.find(x=>x.id===edition.id).receipt,r.result.id)
  assert.throws(()=>take('receive',{card:ack}),/已经收下/)
})


const token='dummy-temporary-provider'
function reply(opt){
  return Response.json({choices:[{message:{content:JSON.stringify({key:opt.key,refs:opt.refs,thought:'我想试试把'+opt.name+'画得再圆一点。'})}}]})
}
function askPack(view,slot='lab'){
  const {run,revision}=view(slot)
  return {run,expected:revision,consent:true}
}
test('DeepSeek 只读允许的证据，改一个想法，不能直接完工或改变衣服',async t=>{
  const sent=[]
  const {app,op,query,view,s}=lab(t,{fetch:async(url,opts)=>{
    const body=JSON.parse(opts.body),data=JSON.parse(body.messages[1].content)
    sent.push({url,opts,body,data})
    return reply(data.options.at(-1))
  }})
  op({op:'post',kind:'letter',value:'种点东西',text:'只有玻璃橘子知道这句话'})
  const v=view()
  await assert.rejects(app.reflect('lab',askPack(view)),/还没配置/)
  app.configure({op:'set',key:token})
  const req=askPack(view)
  await assert.rejects(app.reflect('lab',{...req,consent:false}),/确认/)
  await assert.rejects(app.reflect('lab',{...req,expected:0}),/刷新/)
  const content=query('thoughts')
  assert.equal(sent.length,0)
  const result=await app.reflect('lab',req)
  assert.equal(result.changed,true)
  assert.equal(sent.length,1)
  const {url,opts,body,data}=sent[0]
  assert.equal(url,'https://api.deepseek.com/chat/completions')
  assert.equal(opts.headers.Authorization,'Bearer '+token)
  assert.equal(opts.redirect,'error')
  assert.equal(body.model,'deepseek-flash')
  assert.equal(body.response_format.type,'json_object')
  assert.deepEqual(JSON.parse(JSON.stringify(content)),data)
  assert.doesNotMatch(opts.body,/玻璃橘子|dummy-temporary|只尝一口/)
  const q=view().town,idea=q.tide.thoughts.at(-1)
  assert.equal(idea.by,'deepseek')
  assert.equal(idea.id,result.id)
  assert.equal(idea.key,content.options.at(-1).key)
  assert.equal(idea.status,'open')
  assert.deepEqual(q.identity,v.town.identity)
  assert.deepEqual(q.tide.work,v.town.tide.work)
  assert(!JSON.stringify(view()).includes(token))
  assert(!JSON.stringify(s.db.prepare('select body from town_slots').all()).includes(token))
  assert.equal(app.configure({op:'clear'}).ready,false)
})
test('来源、两项证据、限定语和故障逐个校验，不把编造或网络错误写成小镇经历',async()=>{
  const pack=possible(sample().w),q=pack.rows[0],x={key:q.key,refs:q.refs,thought:'我想画一画'+q.name+'。'}
  assert(q)
  for(const patch of [{refs:[q.refs[0],-1]},{refs:[q.refs[0],q.refs[0]]},{key:'unknown'},{action:'wear'},{thought:'我想我刚才做出了'+q.name+'。'},{thought:'已经完成了'+q.name+'。'},{thought:'我想打印机和'+q.name},{thought:'我想画一张与之无关的图。'},{thought:'我想'+q.name+'<button>'}]){
    const r=await think(pack,{key:token,fetch:async()=>Response.json({choices:[{message:{content:JSON.stringify({...x,...patch})}}]})})
    assert.equal(r.source,'local')
  }
  for(const fetch of [async()=>{throw Error('offline')},async()=>Response.json({}),...[401,402,429,503].map(status=>async()=>new Response(null,{status}))]){
    const r=await think(pack,{key:token,fetch})
    assert.equal(r.source,'local')
    assert(r.reason&&!r.reason.includes(token))
  }
})
test('撤销临时密钥和转动时间以后，迟到的模型回复不得覆盖当前状态',async t=>{
  let go
  const {app,clock,view,skip}=lab(t,{fetch:async(url,args)=>{
    const data=JSON.parse(JSON.parse(args.body).messages[1].content)
    return new Promise(res=>{go=()=>res(reply(data.options[0]))})
  }})
  app.configure({op:'set',key:token})
  const first=view(),pending=app.reflect('lab',askPack(view))
  await assert.rejects(app.reflect('lab',askPack(view)),/先等/)
  app.configure({op:'clear'})
  go()
  assert.equal((await pending).changed,false)
  assert.equal(view().revision,first.revision)
  clock.now+=1400;app.configure({op:'set',key:token})
  const next=app.reflect('lab',askPack(view))
  skip(1);const after=view()
  go()
  await assert.rejects(next,/没有覆盖/)
  assert.deepEqual(view().town,after.town)
  assert.equal(app.remoteBusy,false)
})
test('开启每日思考前不触发后台调用，自动思考只在日常镇发生，每天最多一次',async t=>{
  const sent=[]
  const {s,app,view,clock}=lab(t,{fetch:async(url,args)=>{
    const q=JSON.parse(JSON.parse(args.body).messages[1].content)
    sent.push(q)
    return reply(q.options[0])
  }})
  const before=view()
  clock.now=before.town.at
  app.archive.set.run('live',randomUUID(),0,app.archive.get.get('lab').body)
  app.configure({op:'set',key:token})
  app.beat()
  assert.equal(sent.length,0)
  assert.throws(()=>app.configure({op:'auto',enabled:true}),/确认/)
  app.configure({op:'auto',enabled:true,consent:true})
  app.beat();app.beat()
  await new Promise(r=>setImmediate(r))
  assert.equal(sent.length,1)
  assert.equal(view('live').town.tide.thoughts.at(-1).by,'deepseek')
  clock.now+=2*TICK
  app.beat()
  assert.equal(sent.length,1)
  assert.deepEqual(before.town,view().town)
  assert(!app.configure({op:'clear'}).auto)
  clock.now+=DAY
  app.beat()
  assert.equal(sent.length,1)
})
test('番茄钟保留原文，愿望限三天、同一页不追问，静音和闹钟不塞进生活片段',()=>{
  const j=sample(),w=j.w,q=w.identity.wishes.at(-1)
  w.at=q.at+71*HOUR;w.highlights=[]
  const ctx={prefs:{showLife:true,cooldown:0,maxStories:3},counts:{offered:0},recent:[]}
  const timer=()=>({required:'番茄钟时间到了。',mode:'C',mayExtend:true})
  const m=timer()
  assert.equal(brief(w).selected[0].id,q.id)
  assert(adapt(w,ctx,'番茄钟时间到',w.at,m))
  assert.equal(m.fact.id,'town-'+q.id)
  assert(m.text.startsWith(m.required))
  const next=timer()
  adapt(w,ctx,'番茄钟时间到',w.at+TICK,next)
  assert.equal(next.fact,null)
  assert(!adapt(w,ctx,'番茄钟时间到',w.at+TICK,{...timer(),quiet:true}))
  const alarm={...timer(),required:'闹钟响了。'}
  adapt(w,ctx,'闹钟时间到',w.at+TICK,alarm)
  assert.equal(alarm.text,alarm.required)
  w.at+=HOUR
  assert(!brief(w).selected.length)
  w.at=q.at+HOUR
  wishAnswer(j,{id:q.id,answer:'later'})
  assert(!brief(w).selected.some(a=>a.id===q.id))
})
test('可在旧存档上直接开启新体验，不改生日、历史、关系、手艺和衣橱',t=>{
  const {app,view}=lab(t),v=view(),row=app.archive.get.get('lab'),raw=JSON.parse(row.body)
  delete raw.tide
  app.archive.set.run('lab',v.run,v.revision,JSON.stringify(raw))
  const next=view().town
  for(const k of ['at','day','identity','people','ties','recent'])assert.deepEqual(next[k],v.town[k])
  assert.deepEqual(next.tide,initTide({}))
})


test('流光池同一时间也能遇齐八种鱼，拓影、换灯、见到桥上的灯是三件事',t=>{
 const {view,take,skip,query}=lab(t)
 const first=view().town
 const key=first.shoal.swim[0],now=first.people[0].place,seen=new Set()
 assert.throws(()=>take('rub',{fish:'nope'}))
 assert.throws(()=>take('lamp',{slot:0,fish:key}),/还没见过/)
 const id=take('rub',{fish:key}).result.id
 assert.throws(()=>take('rub',{fish:key}),/册子/)
 assert.throws(()=>take('lamp',{slot:6,fish:key}))
 assert.deepEqual(query('detail',{id}).event.actors,[])
 const rec=take('lamp',{slot:2,fish:key})
 assert.equal(rec.town.tide.pond.lamps[2].key,key)
 assert(!rec.town.tide.pond.book[0].noticed)
 assert.equal(rec.town.people[0].place,now)
 for(let i=0;i<8;i++){
    const w=view().town
    for(const k of w.shoal.swim)seen.add(k)
    if(i<7)skip(48)
 }
 assert.equal(seen.size,8)
 const noticed=view().town.tide.pond.book[0].noticed
 const e=query('detail',{id:noticed}).event
 assert.equal(e.place,'dock')
 assert(e.prev.includes(rec.result.id)&&e.prev.includes(id))
 assert.deepEqual(e.actors,[0])
 assert.equal(take('lamp',{slot:2,fish:null}).town.tide.pond.lamps[2],null)
 assert.equal(view().town.tide.pond.book.length,1)
})


test('选纹样、撤回、合印、穿上和旧装锁定，意向单只携带可公开的图样',t=>{
  const {view,op,query,skip}=lab(t)
  const w=view().town,q=w.identity.wishes.at(-1),art=w.tide.work.at(-1)
  const id=q.id,look=q.look
  op({op:'changePrint',id,art:art.id})
  const brief=query('brief',{look})
  assert.equal(brief.core,'S17')
  assert.equal(brief.separateBadge,false)
  assert.deepEqual(brief.imprint.drawing,art.pattern)
  assert.equal(brief.imprint.chosen,'user')
  assert(!Object.keys(brief.imprint).some(k=>/name|text|letter|story|voice/.test(k)))
  op({op:'changePrint',id,undo:true})
  assert.deepEqual(view().town.identity.wishes.at(-1).print||null,q.print||null)
  assert.throws(()=>op({op:'changePrint',id,art:999999999}))
  op({op:'changePrint',id,art:null})
  skip(190)
  assert.equal(query('brief',{look}).imprint,undefined)
  op({op:'changePrint',id,art:art.id})
  op({op:'answer',id,answer:'agreed'})
  op({op:'wear',look})
  assert.throws(()=>op({op:'changePrint',id,art:null}),/只能调整/)
  assert.deepEqual(query('brief',{look}).imprint,brief.imprint)
})
