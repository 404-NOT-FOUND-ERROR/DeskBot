// Reproducible, offline, memory-only. No browser profile, user database or API key is opened.
import {begin,step,audit} from '../src/town/engine.mjs'
import {hand} from '../src/town/notebook.mjs'
import {wear,wishAnswer} from '../src/town/identity.mjs'
import {post} from '../src/town/signals.mjs'
import {pins} from '../src/town/keepsakes.mjs'
import {startTime} from '../src/town/service.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {TICK} from '../src/common.mjs'
const runs=Number(process.argv[2]||12),days=Number(process.argv[3]||365)
assert(Number.isInteger(runs)&&runs>=1&&runs<=512&&Number.isInteger(days)&&days>=1&&days<=3650)
const report={runs,days,people:12,turns:0,events:0,goals:{},minFood:100,maxBag:0,eventsByType:{},outcomes:[]}
const topics=['一起做点心','去认星星','种点东西','修小玩意']
for(let i=0;i<runs;i++){
  const seed=i?'harbor-'+i:'白帆与麦香',region=['harbor','harbor','star','orchard'][i%4]
  let caught=0
  const j=begin({seed,region,at:startTime,tz:480},{event:r=>{
    assert.equal(caught+1,r.id)
    for(const parent of r.prev)assert(parent<r.id&&parent>0)
    caught=r.id
  },frame:()=>{}})
  const w=j.w,p=w.people[0]
  const feed=i%4===2?'mixed':i%2===1?'letter':'none'
  const changes=i%6!==0
  const snapshots=[]
  for(let t=0;t<days*48;t++){
    if(feed==='letter'&&(t+13)%50===0)post(j,{kind:'letter',value:topics[i%4]})
    if(feed==='mixed'&&t%48===20){
      const stamp=Math.floor(t/48)
      post(j,({0:{kind:'paper',value:'尺寸草图'},1:{kind:'rhythm',value:'深夜还亮着灯'},
        2:{kind:'music',value:'民谣'},3:{kind:'recipe',value:'牛奶'},4:{kind:'focus',value:'25'},
        5:{kind:'rhythm',value:'深夜还亮着灯'},6:{kind:'rhythm',value:'深夜还亮着灯'}})[stamp%7])
    }
    step(j)
    const issues=audit(w)
    if(issues.length)throw new Error(JSON.stringify({region,seed,t,issues}))
    report.turns++
    assert.equal(w.at,startTime+(t+1)*TICK)
    const wish=w.identity.wishes.at(-1)
    if(wish?.status==='open'&&changes){
      wishAnswer(j,{id:wish.id,answer:'agreed'})
      wear(j,wish.look)
    }
    report.minFood=Math.min(report.minFood,...w.people.map(a=>a.n.food))
    report.maxBag=Math.max(report.maxBag,...w.people.map(a=>a.bag.length))
    if((t+1)%(30*48)===0||t===days*48-1){
      const money=w.people.reduce((v,x)=>v+x.coins,0),chapter=p.study?.total||0
      snapshots.push({days:(t+1)/48,totalCoins:money,chapter,looks:w.identity.collection.length})
      for(const x of w.people){
        const s=x.study
        assert.equal(Object.values(s?.works||{}).reduce((sum,n)=>sum+n.count,0),x.total.finished)
        if(s)for(const r of s.books)assert(r.hits>=3&&r.day>=r.first+13)
        assert(x.books.every(b=>b.id>0&&b.id<=w.eid))
      }
      assert(pins(w).every(n=>n<=w.eid))
      assert.equal(w.eid,caught)
    }
  }
  const values=Object.values(w.ties).map(b=>b.value)
  const work=Object.fromEntries(Object.entries(hand(p,w.day)).map(([k,t])=>[k,t.skill]))
  assert.deepEqual(audit(w),[])
  for(const [k,n] of Object.entries(w.stats))report.eventsByType[k]=(report.eventsByType[k]||0)+n
  const first=w.identity.wishes[0]
  if(first)report.goals[first.look]=(report.goals[first.look]||0)+1
  report.events+=caught
  report.outcomes.push({seed,region,feed,autoDress:changes,events:caught,wishes:w.identity.wishes.map(r=>[r.day,r.look]),activeWork:p.study?.now.aim,skills:work,
    books:w.people.map(p=>p.study?.total||0),relations:[Math.min(...values),Math.max(...values)],snapshots})
  console.log(seed,region,feed,w.eid,'events',p.study?.total||0,'books')
}
assert.equal(report.turns,runs*days*48)
assert.equal(report.events,Object.values(report.eventsByType).reduce((a,b)=>a+b,0))
report.ok=true
if(process.argv[4])writeFileSync(process.argv[4],JSON.stringify(report,null,2)+'\n',{flag:'wx'})
console.log(JSON.stringify({...report,outcomes:undefined}))
