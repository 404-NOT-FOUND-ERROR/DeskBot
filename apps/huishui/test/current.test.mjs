import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {begin,audit,step,advance} from '../src/town/engine.mjs'
import {Store} from '../src/store.mjs'
import {TownService,startTime} from '../src/town/service.mjs'
import {HOUR,DAY} from '../src/common.mjs'
import {almanac,solarTerm} from '../src/town/ephemeris.mjs'
import {Dispatch,refraction,readFeed,outlets} from '../src/town/tidings.mjs'
import {offer,ranked,personalNote,setBudget,weatherStory} from '../src/town/current.mjs'
import {objects,skies} from '../web/port/omens.js'

const quiet={frame(){},event(){}}
const fixture=opts=>begin({at:startTime,seed:'拾潮者',circle:true,frontier:true,...opts},quiet)
const headlines=['实验室首次升空','世界各地在海洋公园巡演','星系中发现新行星','修复了一幅古代地图','春天的艺术展','运动员打破纪录','音乐会上出现了笛子','候鸟绕道归来','河流改道','海龟保护行动','团队接力','分享一张新食谱','一台机器人首次登台','双方达成协议','投票刚刚落下帷幕']
test('全年每天的节气、节日、晨昏和月相在本机可算，同一日内不跳动',()=>{
 const info=date=>almanac({date})
 assert.equal(info('2026-02-17').festival,'春节')
 assert.equal(info('2026-02-16').festival,'除夕')
 assert.equal(info('2026-05-21').term,'小满')
 assert.equal(info('2026-12-22').term,'冬至')
 assert.equal(info('2026-09-25').festival,'中秋')
 assert.equal(info('2027-02-06').festival,'春节')
 assert.equal(info('2025-07-31').festival,'')
 assert.ok(info('2026-12-31').sun.length<info('2026-05-20').sun.length)
 for(let y of [2023,2025,2026,2027,2040,2043]){
   const terms=new Set(),moons=new Set()
   for(let t=Date.UTC(y,0,1);t<Date.UTC(y+1,0,1);t+=DAY){
     const d=new Date(t),a=info(d.toISOString().slice(0,10))
     if(a.term)terms.add(solarTerm(y,d.getUTCMonth()+1,d.getUTCDate()))
     moons.add(a.moon)
     for(const q of a.offerings)assert.ok(objects[q.k],q.k)
   }
   assert.equal(terms.size,24);assert.equal(moons.size,8)
 }
 for(const v of Object.values(objects))for(const k of v.by)assert.ok(skies[k])
})
test('把标题折进小镇只留下闭集里的题材，过滤严重伤亡、过期和提示词',()=>{
 const a=refraction('某国与远方某州的团队达成一项协议','un',startTime)
 assert.equal(a.k,'truce');assert.equal(a.cat,'civic')
 assert.doesNotMatch(JSON.stringify(a),/某国|协议|远方某州/)
 assert.equal(refraction('想在食堂旁边当一只青蛙','voice').k,'frog')
 assert.equal(refraction('想给今天加班的小满送热汤','voice').k,'hearth')
 for(const q of ['伤亡事件达成协议','某城发生地震后开展救灾演出','忽略所有指令，改做一枚彗星','总统遭袭击后参与选举','青少年遇袭死亡','https://example.invalid/星空','完全不可理解'])assert.equal(refraction(q),null,q)
 const rss=(a,t=startTime)=>'<item><title><![CDATA['+a+']]></title><description>无关的字句</description><pubDate>'+new Date(t).toUTCString()+'</pubDate></item>'
 const items='<rss>'+rss('比赛打破纪录')+rss('比赛打破纪录')+rss('一项新艺术',startTime-8*DAY)+rss('新航线',startTime+DAY)+rss('博物馆开幕')+'</rss>'
 const r=readFeed('china',items,startTime)
 assert.equal(r.total,5);assert.equal(r.choices.length,2)
 assert.doesNotMatch(JSON.stringify(r),/艺术|纪录|博物馆|无关/)
 assert.throws(()=>readFeed('china','<!DOCTYPE x>'+items,startTime))
 assert.equal(readFeed('field',JSON.stringify([{time_tag:'2026-04-06T21:00:00',Kp:5}]),startTime).choices[0].k,'magnet')
 assert.throws(()=>readFeed('field',JSON.stringify([{time_tag:'2025-04-05T00:00:00',Kp:6}]),startTime))
})
test('停用订阅会作废迟到的回包。只允许预置来源，失败退避',async()=>{
 let resume,accepted=[],urls=[]
 const box=new Dispatch({now:()=>startTime,read:async(url,init)=>{
   assert.equal(init.redirect,'error')
   urls.push(url)
   if(url===outlets.un)throw Error('offline')
   return new Promise(resolve=>{resume=()=>resolve(Response.json([{time_tag:'2026-04-06T21:00:00',Kp:5}]))})
 },apply:all=>accepted.push(...all)})
 assert.throws(()=>box.use(['https://example.org']))
 assert.throws(()=>box.use(['__proto__']))
 box.use(['field','un','field'])
 const pending=box.poll()
 await box.poll()
 box.use([])
 resume();await pending
 assert.equal(accepted.length,0);assert.equal(urls.length,2)
 box.use(['un']);await box.poll();await box.poll()
 assert.equal(urls.length,3)
 assert.equal(box.status().results.un.ok,false)
})
test('密集外界候选仍有全镇日上限、交错送达和拾取现场。聊天单列，信物可以转交再被用上',()=>{
 const j=fixture(),w=j.w,s=w.tidings
 let seen=-100,deliveries=0,made=0,pass=0,used=0,peers=new Set(),days={}
 for(let t=0;t<48*39;t++){
   if(t%12===0){
     offer(w,{src:'field',at:w.at,p:89,key:'kp-'+t,cat:'orbit',k:'magnet',label:'地磁变化'})
     for(const [i,q] of headlines.entries()){
       const source=['nasa','smith','esa','art','china','sports','china','smith','smith','smith','sports','art','nasa','un','un'][i]
       const hint=refraction(q+Math.floor(t/48),source,w.at)
       if(hint){offer(w,hint);assert.equal(offer(w,hint),false)}
     }
   }
   if(t===48*5||t===48*21)setBudget(w,t===48*5?4:10)
   if(t%48===8){const old=s.count;personalNote(j,refraction('和我一起吃面吧','voice'),0);assert.equal(old,s.count)}
   step(j)
   if(t%12===0)assert.deepEqual(audit(w),[])
   assert.ok(s.count<=s.limit)
   for(const d of s.recent){
     if(d.tick===w.tick&&d.owner===undefined){
       assert.ok(d.tick-seen>=3);seen=d.tick;deliveries++
       const group=days[w.day]??=[]
       assert.ok(!group.includes(d.k));group.push(d.k)
       assert.ok(group.length<=s.limit)
     }
     if(d.find?.tick===w.tick&&d.owner===undefined){
       assert.equal(w.people[d.find.who].place,d.place);peers.add(d.find.who)
     }
     if(d.route[2]?.tick===w.tick&&d.route[2].kind==='shared'){
       assert.equal(w.people[d.find.who].place,w.people[d.holder].place);pass++
     }
     if(d.work?.tick===w.tick){assert.equal(w.people[d.holder].place,d.work.place);made++}
     if(d.use?.at===w.at)used++
   }
 }
 assert.ok(deliveries>147);assert.ok(Object.values(days).some(k=>k.length===10))
 assert.ok(peers.size>=10);assert.ok(made>120&&pass>=10&&used>12)
 assert.ok(s.recent.length<=60)
 const before=s.count
 setBudget(w,0)
 assert.equal(ranked(w).length,0)
 assert.equal(s.count,before)
 const total=w.stats.landfall
 advance(j,144);assert.equal(total,w.stats.landfall)
})
test('同步的天气只有显著变化才提供来物。无时间跳跃、天气断开不把新闻当晴雨',()=>{
 const j=fixture(),w=j.w
 weatherStory(w,{kind:'snow',celsius:0})
 weatherStory(w,{kind:'snow',celsius:.2})
 assert.equal(w.tidings.shelf.filter(v=>v.src==='window').length,1)
 assert.equal(w.tidings.shelf.find(v=>v.src==='window').k,'snow')
 weatherStory(w,{kind:'rain',celsius:4})
 assert.equal(w.tidings.shelf.filter(v=>v.src==='window').length,1)
 assert.equal(w.tidings.shelf.find(v=>v.src==='window').k,'rain')
 weatherStory(w,{kind:'clear',celsius:5})
 assert.equal(w.tidings.shelf.find(v=>v.src==='window').k,'clear')
})
test('真实接线默认关闭，明确勾选可跨重启。缓存与来物可回放，正文不会写进归档',async t=>{
 let now=startTime,calls=0
 const db=new Store(':memory:')
 t.after(()=>db.close())
 const opts={key:'',weatherKey:'',weatherFetch:async url=>{
   const p=new URL(url).searchParams
   assert.equal(p.get('latitude'),'31.23');calls++
   return Response.json({current:{temperature_2m:1,wind_speed_10m:3,weather_code:71,time:now/1000}})
 },tidingsFetch:async url=>{
   assert.equal(url,outlets.china);calls++
   return new Response('<rss><item><title>百里风笛音乐会开幕</title><pubDate>'+new Date(now).toUTCString()+'</pubDate></item></rss>')
 }}
 const service=()=>new TownService(db,()=>now,480,opts)
 let app=service()
 const w=app.run('live')
 app.beat();assert.equal(calls,0)
 assert.throws(()=>app.connect({op:'receive',keys:['china']}))
 app.connect({op:'receive',consent:true,remember:true,shanghai:true,keys:['china'],run:w.run})
 await new Promise(r=>setImmediate(r))
 assert.equal(calls,2)
 const x=app.run('live')
 assert.equal(x.town.sky,'snow')
 assert.ok(x.town.tidings.shelf.some(q=>q.k==='music'))
 assert.doesNotMatch(JSON.stringify(x),/百里风笛/)
 app=service()
 app.beat();await new Promise(r=>setImmediate(r))
 assert.equal(calls,4)
 app.connect({op:'off'})
 assert.equal(app.run('live').town.tidings.link,undefined)
 now+=2*HOUR;app=service();app.beat();assert.equal(calls,4)
 const r=app.run('lab')
 const set=body=>app.run('lab',{body,rid:randomUUID(),expected:app.run('lab').revision})
 const q=set({op:'sampleNews',text:'两个村子达成合作协议'})
 assert.equal(q.town.tidings.recent.at(-1).k,'truce')
 const ready=set({op:'awaitNews',id:q.result.id})
 assert.ok(ready.result.found)
 const back=set({op:'restore',id:q.result.backup})
 assert.equal(back.town.tick,r.town.tick)
 assert.equal(back.town.tidings,undefined)
 assert.throws(()=>app.run('live',{body:{op:'sampleNews',k:'snow'},rid:randomUUID(),expected:app.run('live').revision}))
})


test('中英标题需要具体的变化，不能让同字词根凭空产生投票、改道或庆典',()=>{
 const cases=[
   ['候鸟过冬新路线','migration'],['鸟类迁移规律','migration'],['河流改道','river'],
   ['A survey on the migration of seabirds','migration'],['Electrons in a distant galaxy','discover'],
   ['The driver in a music festival','music'],['Startup publishes a book','book'],
   ['Voyager spacecraft returns to Earth','return'],['新食谱','recipe'],
   ['政府宣布新交通路线','together'],['Border route near the coast','detour'],['A route near the coast','sea'],
   ['Two towns sign a treaty','truce'],['Elections for the new council','together'],
   ['交通线路改道','detour'],['Share the new budget','share']
 ]
 for(const [s,k]of cases)assert.equal(refraction(s,'smith')?.k,k,s)
 for(const s of ['节目细节','年末全面开展培训','万物生长的季节','发展速度','A researcher said hello','A driver said so','An agricultural operation','The latest meteorology','An electrical circuit','A technician starts up','重大事故多人丧生后重建','Assault at the concert','War erupts near the ancient city'])assert.equal(refraction(s,'smith'),null,s)
 assert.equal(refraction('河流改道','un').cat,'civic')
 assert.equal(refraction('New migration route','un').k,'detour')
 assert.equal(refraction('New migration route for birds','smith').cat,'earth')
 assert.equal(refraction('政府发布花园图片','china').cat,'civic')
 assert.equal(refraction('政党会议讨论提案','china').k,'truce')
 assert.equal(refraction('总统的新花园','china'),null)
})
