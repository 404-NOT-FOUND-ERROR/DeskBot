import test from 'node:test'
import assert from 'node:assert/strict'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {cast,recipes} from '../src/town/catalog.mjs'
import {giftScope,giftMemory,groundedGift} from '../web/port/gift-memory.js'

const defs={cast,recipes}
const w={name:'小满',people:cast,day:4}
const bell={id:13,day:4,type:'share',actors:[0,9],item:'bell',place:'square',weight:6,
  title:'小满把贝壳风铃送给了雪梨',why:'想让熟悉的人先试试。',prev:[],
  story:'雪梨接过来的时候，说了两遍谢谢。',impact:'摆在了雪梨的住处。'}
const past=[{...bell,id:15,item:'cake',actors:[9,0],impact:'放进了小满的口袋。'},
  {...bell,id:14,type:'trade'},bell,{...bell,id:12,item:'cake',day:3,impact:'放进了雪梨的口袋。'}]
function ask(who,question,extra={}){
  const scope=giftScope(w,{question,who,...extra},defs)
  return scope&&giftMemory(scope,past,defs)
}
test('同一天互送过东西，能分清谁送给谁，提到昨天时不套用今天的事',()=>{
  assert.equal(ask(0,'小满，你今天送了雪梨什么？').event.id,13)
  assert.equal(ask(9,'小满今天送了你什么？').event.id,13)
  assert.equal(ask(0,'你今天收到雪梨什么礼物？').event.id,15)
  assert.equal(ask(0,'你昨天送给雪梨什么？').event.id,12)
  assert.equal(ask(0,'你前天送给雪梨什么？').reply.event,null)
  assert.equal(ask(0,'你送给老林什么？').reply.event,null)
  assert.equal(ask(0,'你今天送给雪梨薄荷盆栽了吗？').reply.event,null)
})
test('追问同一份礼物的去向和反应，收礼人用自己的口吻，旁观者不冒认',()=>{
  const after=bell.id
  const where=ask(0,'那她把这件礼物放在哪儿了？',{after}).reply
  assert.equal(where.event,after)
  assert.match(where.line,/贝壳风铃.*雪梨的住处/)
  assert.match(ask(0,'她收到的时候什么反应？',{after:where.event}).reply.line,/雪梨.*两遍谢谢/)
  assert.match(ask(9,'你收到的时候说了什么？',{after}).reply.line,/我接过来.*两遍谢谢/)
  assert.match(ask(9,'那件礼物你放哪了？',{after}).reply.line,/我的住处/)
  assert.match(ask(0,'她放哪了？',{after:12}).reply.line,/口袋/)
  assert.equal(ask(3,'她放哪了？',{after}),undefined)
  assert.equal(ask(3,'你收到了什么？',{event:after}),undefined)
  assert.equal(ask(0,'那她放哪了？',{after:14}),undefined)
})
test('新话题、镇外来信、回赠和下一次打算不被上一条礼物记录打断',()=>{
  for(const q of ['想给谁送什么好？','你今天收到什么信？','昨天收到了哪些新闻？','明天要送什么？','云鲸送了什么？','你准备回赠什么礼物？','你最近在忙什么？','我送给你的东西呢？']){
    assert.equal(ask(0,q,{after:13}),undefined,q)
  }
})
test('即使模型回复流畅，缺少依据或位置有误时也换成本机记录',()=>{
  const item=ask(0,'你今天送了雪梨什么？')
  const ok={source:'deepseek',event:13,line:'我把贝壳风铃送给雪梨了。'}
  assert.equal(groundedGift(item,ok),ok)
  for(const a of [{...ok,event:14},{...ok,line:'送给雪梨一件手作。'},{...ok,line:ok.line+'她放在抽屉里了。'},{...ok,line:ok.line+'她放进口袋了。'},{...ok,source:'local',reason:'离线'}]){
    const b=groundedGift(item,a)
    assert.equal(b.source,'local')
    assert.equal(b.event,13)
    assert.match(b.line,/贝壳风铃.*雪梨/)
    assert.equal(b.reason,a.reason)
  }
})
test('独立服务从五条近况之外找到交接，只有第一问使用 Flash，后两问不再外发',async t=>{
  const db=new Store(':memory:')
  t.after(()=>db.close())
  const requests=[]
  let first
  const service=new TownService(db,()=>startTime,480,{key:'offline-fixture',model:'deepseek-flash',
    fetch:async(url,opts)=>{
      requests.push(JSON.parse(opts.body))
      const content=JSON.stringify({line:'贝壳风铃，我送给雪梨啦。',event:first.id,suggest:null})
      return {ok:true,json:async()=>({choices:[{message:{content}}]})}
    }})
  const {town,run}=service.run('lab')
  const a=service.archive,sink=a.sink(run),row=a.get.get('lab'),raw=JSON.parse(row.body)
  first={...bell,id:town.eid+1,day:town.day,tick:town.tick,at:town.at}
  sink.event(first)
  for(let n=1;n<=7;n++)sink.event({...first,id:first.id+n,type:'ready',actors:[0],item:'tart',
    title:'小满做好了另一件作品',story:'今天很顺利。',impact:'放进了口袋。'})
  raw.eid=first.id+7
  a.set.run('lab',run,row.revision,JSON.stringify(raw))
  const args={run,who:0,remote:true,consent:true}
  const answer=await service.ask('lab',{...args,question:'小满，你今天送了雪梨什么？'})
  assert.equal(answer.source,'deepseek')
  assert.equal(answer.event,first.id)
  const where=await service.ask('lab',{...args,question:'她把这件礼物放在哪儿了？',after:answer.event})
  const reaction=await service.ask('lab',{...args,question:'她收到的时候什么反应？',after:where.event})
  assert.match(where.line,/雪梨的住处/)
  assert.match(reaction.line,/两遍谢谢/)
  for(const a of [where,reaction]){
    assert.equal(a.source,'local')
    assert.equal(a.event,first.id)
  }
  const fromHer=await service.ask('lab',{...args,who:9,remote:false,question:'小满今天送了你什么？'})
  assert.match(fromHer.line,/小满送了我贝壳风铃/)
  const unrelated=await service.ask('lab',{...args,who:3,question:'你收到了什么？',event:first.id})
  assert.equal(unrelated.source,'local')
  assert.doesNotMatch(unrelated.line,/我收到|送了我/)
  assert.equal(requests.length,1)
  assert.equal(requests[0].model,'deepseek-flash')
  const facts=JSON.parse(requests[0].messages[1].content).facts
  assert.equal(facts[0].id,first.id)
  assert.equal(JSON.parse(a.get.get('lab').body).eid,raw.eid)
})
