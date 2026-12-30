// Play one real batch and its no-batch control from the same local instant.
// Reports in-world object keys and simulated routes only.
import assert from 'node:assert/strict'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {offer} from '../src/town/current.mjs'
import {outlets} from '../src/town/tidings.mjs'
import {threads} from '../web/port/pegs.js'
import {cast,recipes} from '../src/town/catalog.mjs'
import {HOUR,TICK} from '../src/common.mjs'

export function inspectInputs(batch,now,count=24,days=24){
  const at=Math.floor(now/TICK)*TICK
  const facts=[...batch].sort((a,b)=>a.src.localeCompare(b.src)||b.p-a.p||b.at-a.at)
  const totals={at:new Date(at),count,days,read:facts.length,peak:0,entered:0,picked:0,carried:0,worked:0,passed:0,shelved:0,open:0,spoke:0,tried:0,shift:0,repeated:0,returned:0,unrelated:0,sameWish:0,newWish:0,idle:0}
  const bySource={},actors=new Set(),paths=[]
  for(let i=0;i<count;i++){
    const seed=['窗前的风','晴梨与风铃','白夜航路','槐花','晚风','桃子汽水'][i%6]+' · '+(i+1)
    const start=()=>begin({seed,at,frontier:true,circle:true,tz:480},{frame(){},event(){}})
    const j=start(),other=start(),w=j.w
    const routes=new Map(),notes=new Map()
    for(const f of facts)offer(w,f)
    for(let d=0;d<days;d++){
      for(let h=0;h<4;h++){
        advance(j,HOUR*6/TICK)
        for(const e of w.tidings.recent)if(Object.hasOwn(outlets,e.src))routes.set(e.id,e)
        for(const m of threads(w))if(routes.has(m.from))notes.set(m.id,m)
      }
    }
    advance(other,48*days)
    assert.deepEqual(audit(w),[])
    assert.deepEqual(audit(other.w),[])
    const lim=w.tidings.limit,log=w.tidings.used,perDay={}
    for(let z=0;z<log.length;z++){
      if(z)assert(log[z].tick-log[z-1].tick>=3)
      const day=Math.floor((at+8*HOUR+log[z].tick*TICK)/(24*HOUR))
      perDay[day]=(perDay[day]||0)+1
      totals.peak=Math.max(totals.peak,perDay[day])
      assert(perDay[day]<=lim)
    }
    const wishes=[j,other].map(a=>a.w.identity.wishes.find(r=>r.from!=='user')?.look)
    totals[wishes[0]===wishes[1]?(wishes[0]?'sameWish':'idle'):'newWish']++
    if(!notes.size)totals.unrelated++
    for(const r of routes.values()){
      totals.entered++;bySource[r.src]=(bySource[r.src]||0)+1
      if(r.find){totals.picked++;actors.add(r.find.who)}
      if(r.route.some(t=>t.kind==='shared'))totals.carried++
      if(r.work)totals.worked++
      else totals[r.state!=='gone'?'open':r.find?'shelved':'passed']++
    }
    for(const m of notes.values()){
      const route=routes.get(m.from)
      assert.equal(m.source,route.src)
      assert.equal(route.work.id,m.inlay)
      assert(m.trail[0].id===route.id&&m.met.id>m.inlay)
      totals.spoke++
      if(m.first)totals.tried++
      if(m.first?.start.decisive)totals.shift++
      if(m.habit)totals.repeated++
      if(m.returned)totals.returned++
      if(m.who&&m.first?.start.decisive)paths.push({
        seed,src:m.source,k:m.k,via:m.via,picked:cast[m.found].name,made:cast[m.maker].name,
        pal:cast[m.who].name,met:m.day,instead:recipes[m.first.start.other].name,
        madeByHero:recipes[m.key].name,first:m.first.day,habit:m.habit?.day,
        heard:m.returned?.day,firstLook:wishes[0],control:wishes[1]})
    }
  }
  assert.equal(totals.entered,totals.worked+totals.passed+totals.shelved+totals.open)
  return {totals,bySource,recipients:actors.size,examples:paths.sort((a,b)=>(b.heard||0)-(a.heard||0)).slice(0,4)}
}
