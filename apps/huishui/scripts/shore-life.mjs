// Seeded, disposable worlds. Even seeds use only the offline almanac.
// Odd seeds see a crowded candidate feed of invented, timestamped headlines.
// No explicit assignments of a house, craft, friendship, accident or owner.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {refraction} from '../src/town/tidings.mjs'
import {offer} from '../src/town/current.mjs'
import {banks,anEntry} from '../web/port/survey.js'
const count=Number(process.argv[2]||8)
const days=Number(process.argv[3]||365)
if(!Number.isInteger(count)||count<1||!Number.isInteger(days)||days<1)throw Error('enter two positive integers')
const inputs=[
 '实验室首次升空','世界各地在海洋公园巡演','星系中发现新行星','修复了一幅古代地图','春天的艺术展',
 '运动员打破纪录','音乐会上出现了笛子','候鸟绕道归来','河流改道','海龟保护行动','团队接力','分享一张新食谱',
 '一台机器人首次登台','双方达成协议','投票刚刚落下帷幕','种子库收藏了银色种子','森林花开','新航线启航'
]
const feeds=['china','sports','nasa','esa','smith','art']
function crowd(w,n){
 for(let i=0;i<inputs.length;i++){
    const src=feeds[(i+n)%feeds.length]
    const r=refraction(inputs[i],src,w.at)
    if(r)offer(w,{...r,key:'qa-'+i+'-'+n})
 }
 if(n%7===1)offer(w,{src:'field',cat:'orbit',label:'测试',k:'magnet',key:'north-'+n,at:w.at,p:83})
}
function update(obj,k){obj[k]=(obj[k]||0)+1}
function add(a,k){if(!a.includes(k))a.push(k)}
const reports=[]
for(let k=0;k<count;k++){
 const seed='water'+(k+3),dense=k%2===1
 const j=begin({seed,frontier:true,circle:true,at:Date.parse('2027-01-01T00:00:00+08:00'),tz:480},{frame(){},event(){}})
 const w=j.w,s=w.estates
 const r={seed,dense,events:0,days,counts:{},out:0,max:0,interval:9999,couriers:[],objects:[],finders:{},makers:{},
   shared:0,made:0,unclaimed:0,accidents:{},rebuiltIn:[],areas:[],builders:[],houseTypes:{},helpers:{},commons:{},materials:0,firstGuest:0,
   guestBeforeShop:0,voyages:[],houses:[],maxAge:0,backlog:0,byDay:{}}
 let after=0,seq=0,previous=-500,hit=-400
 const attempts=new Map(),finds=new Set(),deposits=new Set(),retried={},promises={},offered={}
 for(let day=0;day<days;day++){
    if(dense)crowd(w,day)
    for(let tick=0;tick<48;tick++){
       advance(j,1)
       const box=w.tidings
       if(box.recent.at(-1)?.id>after)for(const d of box.recent){
          if(d.id<=after)continue
          after=d.id
          assert.equal(d.owner,undefined)
          assert.ok(w.tick-previous>=3,'over frequency')
          if(previous>=0)r.interval=Math.min(r.interval,w.tick-previous)
          previous=w.tick;r.out++
          add(r.couriers,d.carrier);add(r.objects,d.k)
          update(r.byDay,d.day);update(r.counts,d.src)
          assert.ok(r.byDay[d.day]<=10)
       }
       if(tick%6===0||tick===47)for(const d of box.recent){
          if(d.find&&!finds.has(d.id)){finds.add(d.id);update(r.finders,d.find.who)}
          if(d.state!=='made'&&d.state!=='gone'||deposits.has(d.id))continue
          deposits.add(d.id)
          if(d.state==='made'){
            update(r.makers,d.work.who);r.made++
            if(d.find.who!==d.work.who)r.shared++
          }else r.unclaimed++
       }
       r.max=Math.max(r.max,box.count)
       assert.ok(box.count<=10)
       if(s.log.at(-1)?.id>seq)for(const t of s.log){
          if(t.id<=seq)continue
          seq=t.id
          if(t.type==='driftOff'){
             const p=t.turtle
             const last=r.voyages.at(-1)
             if(last)assert.ok(t.tick-last.tick>=45*48)
             assert.equal(t.phase,0)
             assert.ok(p.held>=32&&p.source.src!=='preview')
             assert.ok(t.prev.includes(p.seed)&&t.prev.includes(p.source.from))
             assert.ok(s.beds[p.from]&&!s.lands[p.from]&&!s.lands[p.to])
             assert.ok(p.from!=='crook'&&p.to!=='crook'&&banks[p.from].area!==banks[p.to].area)
             assert.equal(s.beds[p.from].bridge,undefined)
             assert.ok(!s.jobs.some(q=>q.lot===p.from||q.lot===p.to))
             r.voyages.push({id:t.id,day:t.day,tick:t.tick,from:p.from,to:p.to,held:p.held,motif:p.source.k,src:p.source.src,due:p.due})
          }
          if(t.type==='shoreUp'&&t.turtle){
             const v=r.voyages.at(-1)
             assert.equal(v.id,t.turtle.depart)
             assert.equal(t.source.from,t.turtle.source.from)
             assert.ok(!v.arrived&&t.lot===v.to&&t.tick===v.due&&t.prev.includes(v.id))
             v.arrived=t.id
          }
          if(['drawCommon','draftHouse','crossing','commonsBridge','commonsOpen','openLot'].includes(t.type)&&t.lot){
             const v=r.voyages.findLast(p=>p.to===t.lot&&p.arrived===s.lands[t.lot]?.seed)
             if(v)v.use=t.type
          }
          if(t.type==='hospitality'){
             if(!r.firstGuest)r.firstGuest=t.day
             if(!t.lot)offered[t.owner]=t.id
             else assert.ok(!attempts.has(t.lot))
          }
          if(t.type==='commonsOpen'){
             assert.ok(t.common&&t.source)
             assert.ok(!r.commons[t.common])
             r.commons[t.common]=[t.day,t.lot]
          }
          if(t.borrow){
             r.materials++
             assert.ok(t.prev.includes(t.borrow.from))
          }
          if(t.type==='crossing'){
             assert.ok(offered[t.owner])
             promises[t.lot]=true
             add(r.areas,banks[t.lot].area)
          }
          if(['crossing','carpentry','openLot','mending','mended'].includes(t.type)){
            assert.equal(t.actors.length,2)
            assert.ok(promises[t.lot]&&offered[t.owner])
            assert.equal(t.actors[0],t.owner)
            assert.notEqual(t.actors[0],t.actors[1])
            add(r.builders,t.actors[0]);update(r.helpers,t.actors[1])
          }
          if(t.type==='openLot')r.guestBeforeShop++
          if(t.type==='breakage'){
            assert.equal(attempts.size,0);assert.ok(t.source.from&&t.source.k&&!t.exercise)
            assert.ok(t.tick-hit>=8*48)
            assert.ok(t.tick-(retried[t.lot]??-1999)>=21*48)
            retried[t.lot]=hit=t.tick;attempts.set(t.lot,t.tick)
            update(r.accidents,t.damage)
          }
          if(t.type==='mended'){
            const a=attempts.get(t.lot)
            assert.ok(a&&a<t.tick)
            r.rebuiltIn.push(t.tick-a)
            attempts.delete(t.lot)
          }
       }
       r.maxAge=Math.max(r.maxAge,...s.jobs.map(m=>w.tick-m.at))
       const errors=audit(w)
       if(errors.length)throw Error(JSON.stringify({day,seed,tick,errors}))
    }
 }
 r.active=Object.keys(s.lands).length
 assert.equal(r.active,s.totals.shores-(s.totals.sailings||0))
 assert.equal(r.voyages.length,s.totals.sailings||0)
 r.events=w.eid;r.totals={...s.totals}
 r.backlog=s.jobs.length
 r.unfinishedRepairs=attempts.size
 r.max=Math.max(...Object.values(r.byDay),0)
 r.fullDays=Object.values(r.byDay).filter(n=>n===10).length
 r.emptyDays=days-Object.keys(r.byDay).length
 delete r.byDay
 for(const h of s.houses){
    update(r.houseTypes,h.field)
    const b=h.lot&&s.lands[h.lot]
    if(b?.opened){
      assert.ok(anEntry(w,b.opened))
      assert.ok(anEntry(w,b.seed))
    }
    assert.ok(h.history.length<=16)
    r.houses.push({who:h.who,stage:h.stage,intent:h.intent,field:h.field,shop:h.lot,guests:h.guests,kept:h.pieces.length})
 }
 assert.equal(s.totals.supplied||0,r.materials)
 assert.equal(Object.keys(r.commons).length,s.totals.publicWorks||0)
 assert.equal(s.totals.rebuilt+attempts.size,s.totals.storms)
 assert.equal(s.totals.cottages,r.guestBeforeShop)
 assert.equal(s.totals.bridges,r.builders.length)
 // A cutoff can fall between a roof coming off and a neighbour coming
 // round to help. Keep the original period totals intact. Follow only
 // the jobs already open at midnight for another week, with the same inputs.
 r.followUp=[]
 const inFlight=s.passage
 const pending=new Map(attempts)
 for(let next=0;next<7*48&&(pending.size||s.passage&&s.passage===inFlight);next++){
    if(dense&&next%48===0)crowd(w,days+next/48)
    advance(j,1)
    assert.deepEqual(audit(w),[])
    for(const [lot,hit] of pending){
       if(s.lands[lot].damage)continue
       const e=s.lands[lot].history.findLast(x=>x.type==='mended')
       assert.ok(e&&e.tick>hit)
       r.followUp.push({lot,hit,reopened:e.tick,day:e.day})
       pending.delete(lot)
    }
 }
 assert.equal(pending.size,0,'year-end damage still outstanding after 7 days')
 if(inFlight)assert.equal(s.lands[inFlight.to]?.turtle?.depart,inFlight.depart)
 reports.push(r)
 console.log(k,r.dense?'crowded':'offline',r.out,'accepted, peak',r.max,'guests',r.totals.tables,'shops',r.totals.cottages,'storms',r.totals.storms,'reopened',r.totals.rebuilt,'drifts',r.voyages.length)
}
writeFileSync(new URL('../reports/shore-life.json',import.meta.url),JSON.stringify({days,count,
 note:'Fixtures use an offline almanac and, in odd-indexed seeds, synthetic editorial candidates. No real users, APIs or forced construction. Intervals and repair durations are half-hour ticks.',reports},null,2)+'\n')
