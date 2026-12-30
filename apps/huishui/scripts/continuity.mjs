// Long-form offline trials. Each sibling starts with exactly the same town.
// Nothing here contacts external feeds or changes the user's calendar.
import {begin,advance,audit} from '../src/town/engine.mjs'
import {refraction} from '../src/town/tidings.mjs'
import {threads} from '../web/port/pegs.js'
import {handPins} from '../src/town/influence.mjs'
import {offer,personalNote} from '../src/town/current.mjs'
import {Journal} from '../src/town/world.mjs'
import {wishAnswer,wear} from '../src/town/identity.mjs'
import assert from 'node:assert/strict'

const days=+(process.argv[2]||365),size=+(process.argv[3]||48)
const base=Date.parse('2026-04-07T06:00:00+08:00')
const messages=['发现一条新的运河','山谷观测站发现一颗彗星','老剧院重新开幕','古瓷片修复展览开幕','面包烘焙节开幕','深海发现新种珊瑚','发现了新的小行星']
const seeds=['晴梨与风铃','雾灯','白夜航路','海盐汽水','半颗月桂','彩虹刨冰','初夏','三点零五','暗礁','石榴面包']
const tried=()=>({stories:0,heard:0,tried:0,repeat:0,shift:0,reply:0,answer:0,back:0,branch:0,idle:0,tailor:0,invited:0,changedPartner:0,changedBooth:0,otherCraft:0,methodForSale:0,seen:0})
function simulate(seed,at,duration,mode,first,stats){
  const sink={frame(){},event(){}},notes=new Map(),types=new Set(),visitors=new Set(),teachers=new Set(),sources=new Set()
  let j=begin({seed,at,frontier:true,circle:true,tz:480},sink)
  let peak=0,out=0,owner=0,book=0,switched=0,rollovers=0
  if(first)assert(offer(j.w,refraction(first,'preview',at)))
  for(let d=0;d<duration;d++){
    const w=j.w
    if(mode==='mixed'){
      if(d%3===0)offer(w,refraction(messages[d%messages.length],'preview',w.at))
      if(d%19===0)personalNote(j,refraction(d%2?'我想去看湿地':'菜地里有只青蛙','voice',w.at),0)
      if(d%10===9){
        const q=w.identity.wishes.at(-1)
        if(q?.status==='open'){
          wishAnswer(j,{id:q.id,answer:'agreed'})
          wear(j,q.look)
        }
      }
    }
    for(let half=0;half<2;half++){
      advance(j,half?17:31)
      assert.deepEqual(audit(w),[],seed+' · '+d)
      const s=w.tidings
      const h=w.hands?.pages||[]
      assert.ok(s.count<=s.limit&&s.count<=10)
      peak=Math.max(peak,s.count)
      book=Math.max(book,h.length)
      for(const m of h){
        if(m.otherWay)assert.ok(m.key)
        const old=notes.get(m.id)
        if(old)assert.equal(m.from,old.from)
        notes.set(m.id,m)
        if(m.switched&&m.switched.day===w.day)switched=m.id
        types.add(m.k)
        teachers.add(m.who)
        sources.add(m.source)
      }
      if(!half){out+=s.count;owner+=s.personal}
      for(const a of s.recent)if(a.find)visitors.add(a.find.who)
    }
    if(d%37===36){
      j=new Journal(JSON.parse(JSON.stringify(w)),sink)
      assert.deepEqual(handPins(w),handPins(j.w))
      rollovers++
    }
  }
  const w=j.w
  const habit=w.identity.wishes.filter(v=>v.habit)
  for(const m of threads(w))notes.set(m.id,m)
  const rows=[...notes.values()]
  const co=rows.filter(m=>m.market)
  const shared={partners:[...new Set(co.map(m=>m.who))],outcomes:{}}
  for(const m of co){
    const k=m.market.result
    shared.outcomes[k]=(shared.outcomes[k]||0)+1
    if(m.invite.usual.friend!==m.who)stats.changedPartner++
    if(m.invite.usual.field!==m.field)stats.changedBooth++
    if(m.stock&&k!=='missed'){
      if(m.stock.key===m.key)stats.methodForSale++
      else stats.otherCraft++
    }
  }
  const info={shared,notes:rows.length,items:types.size,sources:[...sources].sort(),teachers:teachers.size,finders:visitors.size,peak,arrivals:out,personal:owner,maxBook:book,
    continued:rollovers,appearances:w.identity.collection,firstLook:w.identity.wishes[0]?.look,firstK:rows.find(p=>p.source==='preview')?.key}
  stats.stories++
  stats.heard+=rows.length
  for(const [k,v]of Object.entries({tried:'first',shift:'switched',repeat:'habit',reply:'reply',answer:'answer',back:'returned',branch:'branch',invited:'invite',seen:'noticed'}))
    stats[k]+=rows.filter(m=>m[v]).length
  stats.tailor+=habit.length
  stats.idle+=rows.filter(m=>m.closed&&!m.habit).length
  if(mode!=='pair')assert.ok(out>0&&book<=16&&teachers.size>1&&switched)
  return {...info,stats}
}
for(const [seed,mode] of [['晴梨与风铃','quiet'],['白夜航路','mixed']]){
  console.log(JSON.stringify({days,mode,seed,...simulate(seed,base,days,mode,null,tried())}))
}
const counted=tried(),agg={size,days:20,wishMatch:0,different:0,oneWaits:0,bothWait:0,twoHeard:0,neitherHeard:0,oneHeard:0}
const looks={}
for(let i=0;i<size;i++){
  const [a,b]=[0,2].map(j=>simulate(seeds[i%seeds.length],base+i*7*864e5,20,'pair',messages[(i+j)%7],counted))
  if(a.firstLook&&b.firstLook)agg[a.firstLook===b.firstLook?'wishMatch':'different']++
  else agg[a.firstLook||b.firstLook?'oneWaits':'bothWait']++
  for(const r of [a,b])looks[r.firstLook||'pending']=(looks[r.firstLook||'pending']||0)+1
  agg[a.firstK&&b.firstK?'twoHeard':a.firstK||b.firstK?'oneHeard':'neitherHeard']++
}
if(size)console.log(JSON.stringify({cohort:agg,looks,allStories:counted}))
