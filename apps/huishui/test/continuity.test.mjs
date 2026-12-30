import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {App,defs,LAB_START} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {initWorld,advanceWorld,memory,signal,enterRegion} from '../src/life.mjs'
import {disposition} from '../src/growth.mjs'
import {DAY,HOUR,TICK,digest,MIN} from '../src/common.mjs'
import {validateProfile,presets} from '../src/worlds.mjs'
import {parseFeed,adjustInputs} from '../src/reflections.mjs'
import {desk,header} from '../web/desk.js'
import {popup} from '../web/dialogs.js'
import {lab} from '../web/lab.js'
import {world} from '../web/world.js'
const catalog=JSON.parse(readFileSync(new URL('../web/models/catalog.json',import.meta.url)))
const setUp=t=>{
 let time=LAB_START
 const a=new App({store:new Store(':memory:'),clock:()=>time,tz:480})
 t.after(()=>a.close())
 return {a,go:(op,data={},slot='lab')=>a.do(slot,{op,...data}),move:dt=>{time+=dt;return a.run('live')}}
}
const ui=r=>({...r,defs,catalog,model:'peach-cloud',page:'desk',lab:r.slot==='lab',worldTab:'shared',kind:'focus',minutes:{focus:25},tab:'tasks',paint:'original',view:'mesh'})

test('选择相同形象的其他衣身可直接兑现愿望，重穿不改首次日期，拒绝过的愿望不自动改写',t=>{
 const {a,go}=setUp(t)
 const original=a.run('lab').state.world, x=original.wishes[0]
 const identity=w=>digest([w.seed,w.name,w.people,w.project,w.shared,w.history,w.side,w.promise,w.growth.habits,w.wishes[0].proof])
 const other=x.body==='stand'?'cloud':'stand'
 const wear={model:x.track+'-'+other,color:'indigo',confirm:true}
 const r=go('wear',wear)
 assert.equal(identity(r.state.world),identity(original))
 const wish=r.state.world.wishes[0]
 assert.equal(wish.status,'worn')
 assert.equal(wish.proposedBody,x.body)
 assert.equal(wish.body,other)
 assert.equal(r.state.world.wear.color,'indigo')
 assert(!desk(ui(r)).includes('有一个新愿望'))
 go('wear',{model:null});go('lab.advance',{minutes:1440})
 const restored=go('wear',wear)
 assert.equal(restored.state.world.wishes[0].worn,wish.worn)
 go('lab.reset',{example:true})
 go('wish',{id:x.id,decision:'declined'})
 assert.equal(go('wear',wear).state.world.wishes[0].status,'declined')
 assert.throws(()=>go('wear',{...wear,color:'unknown'}))
})
test('便笺只在真正促成创作时连到作品和回信，修改和遗忘不会改写已经发生的事',t=>{
 const trace=topic=>{
  const w=initWorld(LAB_START)
  const item=signal(w,{kind:'message',track:topic,consent:true,text:'只有我和你知道的暗号'},w.at)
  advanceWorld(w,w.at+DAY*9)
  assert(w.shared[0].readAt>w.birth)
  assert(!JSON.stringify(w.history).includes('暗号'))
  return {w,item}
 }
 const {w,item}=trace('peach'),g=w.shared[0].project
 assert(g.started<g.delivered&&g.replyAt>g.delivered)
 const h=w.history.find(v=>v.arc===g.arc)
 assert(h.log.some(e=>e.type==='reply'&&e.line===g.reply))
 const original=digest(w.history)
 memory(w,{op:'memory.edit',id:item.ref,text:'后来改的字'})
 assert.equal(digest(w.history),original)
 memory(w,{op:'memory.forget',id:item.ref})
 assert(!JSON.stringify(w).includes('后来改的字'))
 assert.equal(digest(w.history),original)
 assert.equal(trace('whale').w.shared[0].project,undefined)
 const {go,move}=setUp(t)
 go('input',{kind:'message',track:'peach',consent:true,text:'藏在架子下面'},'live')
 const u=ui(move(DAY*9))
 const html=popup(u,'followNote',u.state.world.shared[0].id).join('')
 assert.match(html,/送出/);assert.match(html,/回信/)
 assert(!JSON.stringify(go('lab.fork').state).includes('藏在架子下面'))
})
test('半年日常包含多天的个人安排、回信和有依据的习惯，基础个性不被强制替换',()=>{
 const w=initWorld(LAB_START,{seed:'open-sea'})
 const before={...w.traits}
 advanceWorld(w,w.at+180*DAY)
 assert(w.growth.habits.length>4&&w.side.history.length>5)
 assert(w.side.history.some(x=>x.done&&x.end-x.at>=DAY))
 for(const h of w.growth.habits)assert(h.evidence.length>=3)
 for(const [k,n] of Object.entries(disposition(w)))assert(Math.abs(n-before[k])<=8)
 assert.deepEqual(w.traits,before)
 assert.equal(w.wishes.length,1)
 assert(w.totals.replies>15)
 assert(w.totals.kept+w.totals.missed+(w.promise?1:0)===w.totals.promises)
})
test('地区包可扩展有条件的活动，来源文件不会被当成脚本执行',()=>{
 const p=defs.presets.afterlight,w=initWorld(LAB_START,{profile:p})
 advanceWorld(w,w.at+30*DAY)
 assert.equal(new Set(w.side.history.filter(x=>x.done&&x.program.startsWith('local_')).map(x=>x.program)).size,3)
 const invalid=structuredClone(p)
 invalid.activities[0].stages[0][1]='execute'
 assert.throws(()=>validateProfile(invalid))
 invalid.activities[0].stages[0]=['mail','friend','<data>']
 assert.throws(()=>validateProfile(invalid))
 const x=initWorld(LAB_START)
 const source=x.project.recipient
 enterRegion(x,{...presets.orbit,locals:[source,'立夏','清河']})
 assert(x.project.remotely)
})
test('天气与时序输入由文件控制，拒收原始新闻、冲突时刻和超限输入，取消后不改过去',t=>{
 const {a,go}=setUp(t)
 const feed=defs.signalSample
 assert.equal(parseFeed(feed).entries.length,5)
 assert.throws(()=>parseFeed({schema:feed.schema,entries:[{afterMinutes:30,type:'letter',text:'新闻全文'}]}))
 assert.throws(()=>parseFeed({schema:feed.schema,entries:[feed.entries[0],feed.entries[0]]}))
 assert.throws(()=>parseFeed({schema:feed.schema,entries:[{afterMinutes:10,type:'wind'}]}))
 const before=digest(a.run('live').state)
 const start=go('outside.add',{feed})
 assert.equal(start.state.world.outside.pending.length,5)
 assert.throws(()=>go('outside.add',{feed}))
 const a1=go('lab.advance',{minutes:30})
 assert.equal(a1.state.world.sky,'rain')
 assert.equal(a1.state.world.outside.recent[0].type,'rain')
 const end=go('outside.clear').state.world
 assert.equal(end.outside.pending.length,0)
 assert.equal(end.outside.recent.length,1)
 assert.equal(digest(a.run('live').state),before)
})
test('月历可选，接收到的外界变化不需要用户登录或在线',()=>{
 const w=initWorld(LAB_START),u=structuredClone(w)
 adjustInputs(w,{op:'outside.calendar',on:true},w.at)
 adjustInputs(w,{op:'outside.add',feed:defs.signalSample},w.at)
 const x=structuredClone(w)
 advanceWorld(w,w.at+31*DAY)
 for(let i=0;i<31*48;i++)advanceWorld(x,x.at+TICK)
 assert.equal(digest(w),digest(x))
 assert.equal(w.outside.recent.length,6)
 assert(w.outside.recent.at(-1).calendar)
 advanceWorld(u,u.at+31*DAY)
 assert(!u.outside)
})
test('工作时收起手记，手动开启近况仍可查看，桌角只渲染一只钟',t=>{
 const {a,go}=setUp(t)
 const deskView=ui(a.run('lab'))
 assert.match(desk(deskView),/手记/)
 const live=ui(a.run('live'))
 const corner={...live,corner:true}
 assert.equal(header(corner),'')
 assert.equal(desk(corner).match(/id="topclock"/g).length,1)
 const on=ui(go('timer.start',{minutes:25}))
 assert.doesNotMatch(desk(on),/有一个新愿望|手记|keepsakeBtn/)
 assert.match(desk(on),/陪你专注/)
 const off=ui(go('lab.advance',{minutes:25}))
 assert.match(desk(off),/手记/)
 const muted=ui(go('prefs',{showLife:false}))
 assert.doesNotMatch(desk(muted),/手记/)
 assert.match(world(muted),/小世界/)
})
test('三档语义预览不冒充播放，只有可分享的手记可追溯',t=>{
 const {a}=setUp(t)
 const u=ui(a.run('lab'))
 u.preview=a.query('lab',{op:'preview',key:'番茄钟时间到'})
 assert.equal(u.preview[0].fact,null)
 assert.equal(u.preview[1].fact,null)
 const x=u.preview[2].fact
 assert(x&&u.state.world.events.some(f=>f.id===x.id&&f.share&&f.line===x.line))
 assert.match(lab(u),/看出处/)
 const text=popup(u,'source',x.id).join('')
 assert(text.includes(x.line))
 assert.equal(a.run('lab').state.dialogue.counts.received,0)
})


test('先赴约再搬家，可随时取消，离线推进也只出发一次',t=>{
 const {a,go}=setUp(t)
 const s=a.run('lab').state,q=s.world.promise
 assert(q&&q.at>s.at)
 const change={profile:defs.presets.afterlight,wait:true}
 const move=go('visit',change)
 assert(move.result.waiting)
 assert.equal(move.state.world.nextTrip.after,q.end)
 assert.equal(move.state.world.p.name,s.world.p.name)
 assert.equal(go('visit.cancel').state.world.nextTrip,undefined)
 go('visit',change)
 const kept=go('lab.advance',{minutes:(q.end-s.at)/MIN})
 const w=kept.state.world
 assert.equal(w.p.name,change.profile.name);assert(!w.nextTrip)
 const index=w.events.findLastIndex(x=>x.type==='travel')
 assert(index>0&&w.events[index].at===q.end)
 assert(w.events.slice(0,index).some(e=>e.type==='kept'&&e.at===q.at))
 assert.equal(go('lab.advance',{minutes:3*24*60}).state.world.trips.length,1)
})
test('近期收到的邀请没有紧接着重复相同活动',()=>{
 const w=initWorld(LAB_START)
 advanceWorld(w,w.at+90*DAY)
 assert.equal(w.invitations.length,5)
 assert.equal(new Set(w.invitations).size,w.invitations.length)
})


test('未回应的愿望三天后让出书桌，衣橱仍然可查。已经约好的也可延期与放下',t=>{
 const {a,go}=setUp(t)
 const initial=a.run('lab'), x=initial.state.world.wishes[0]
 assert.match(desk(ui(initial)),/有一个新愿望/)
 const later=go('lab.advance',{minutes:1440*100})
 const w=later.state.world
 assert.equal(w.wishes.length,1)
 assert.equal(w.wishes[0].status,'open')
 assert.doesNotMatch(desk(ui(later)),/有一个新愿望/)
 assert.match(popup(ui(later),'wishlog')[1],/刚许下的愿望/)
 const choose=decision=>go('wish',{id:x.id,decision,body:'stand',color:'indigo'})
 const yes=choose('agreed')
 assert.match(popup(ui(yes),'openWish',x.id)[1],/先缓一缓/)
 const pause=choose('later')
 assert.equal(pause.state.world.wishes[0].color,'indigo')
 assert.equal(pause.state.world.wishes[0].status,'later')
 choose('agreed')
 const no=choose('declined')
 assert.deepEqual(no.state.world.blocked,[x.track])
 assert.equal(no.state.world.wear,null)
 assert.deepEqual(no.state.world.wishes[0].proof,x.proof)
 assert.throws(()=>choose('agreed'))
})

test('旧衣服样本来自真实的回信与首次手记，重穿不增加愿望或重写穿戴日',t=>{
 const {a,go}=setUp(t)
 const before=a.run('live').state
 const sample=go('lab.reset',{example:'wardrobe'})
 const {world:w}=sample.state,r=w.growth.recalls.at(-1)
 const first=w.wishes.find(x=>x.id===r.wish)
 assert(first&&first.status==='worn')
 const proof=first.proof.find(x=>x.arc===r.anchor)
 assert(proof.obj===r.obj||proof.recipient===r.recipient&&proof.region===r.region)
 assert(w.growth.letters.some(x=>x.arc===r.arc&&x.detail===r.letter))
 assert.equal(r.model,first.track+'-'+first.body)
 assert.equal(w.wishes.length,4)
 assert.equal(sample.state.installed.length,4)
 assert.match(desk(ui(sample)),/想起了一件旧衣服/)
 const text=popup(ui(sample),'recall',r.id)[1]
 assert(text.includes(r.letter)&&text.includes(first.line)&&text.includes('不需要打印'))
 assert.equal(digest(a.run('live').state),digest(before))
 assert.throws(()=>go('lab.reset',{example:'wardrobe'},'live'))
 const save=go('lab.save',{label:'想起旧衣服'}).result
 const mute=go('prefs',{showRecall:false})
 assert.doesNotMatch(desk(ui(mute)),/想起了一件旧衣服/)
 assert.equal(digest(mute.state.world),digest(w))
 go('prefs',{showRecall:true})
 const closed=go('recall.dismiss',{id:r.id})
 assert.doesNotMatch(desk(ui(closed)),/想起了一件旧衣服/)
 assert.deepEqual(closed.state.world.wear,w.wear)
 assert.match(popup(ui(closed),'wishlog')[1],/已收好/)
 go('lab.restore',{id:save})
 const later=go('lab.advance',{minutes:3*1440})
 assert.doesNotMatch(desk(ui(later)),/想起了一件旧衣服/)
 go('lab.restore',{id:save})
 const repeat=go('wear',{model:r.model,confirm:true})
 const after=repeat.state.world
 assert.equal(after.growth.recalls.at(-1).worn,after.at)
 assert.deepEqual(after.wishes,w.wishes)
 assert.deepEqual(after.people,w.people)
 assert.doesNotMatch(desk(ui(repeat)),/想起了一件旧衣服/)
 const year=go('lab.advance',{minutes:365*1440}).state.world
 const recalls=year.growth.recalls
 assert(recalls.length>1)
 for(let i=1;i<recalls.length;i++){
   assert(recalls[i].at-recalls[i-1].at>=28*DAY)
   const prev=recalls.slice(0,i).findLast(x=>x.track===recalls[i].track)
   if(prev)assert(recalls[i].at-prev.at>=90*DAY)
 }
 assert.deepEqual(year.wishes,w.wishes)
 assert.equal(year.wear.model,r.model)
})
