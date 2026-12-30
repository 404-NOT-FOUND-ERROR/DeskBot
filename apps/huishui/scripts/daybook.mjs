// Same small town, same morning, same conversation. Neither fetching
// from the web nor putting a delivery into anyone's hands is allowed here.
import assert from 'node:assert/strict'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {readFeed,refraction} from '../src/town/tidings.mjs'
import {offer,personalNote,setBudget} from '../src/town/current.mjs'
import {HOUR} from '../src/common.mjs'

// Fictional titles, only used to exercise the normal RSS reader, closed
// vocabulary and prioritization. Only the resulting motives reach the viewer.
const batch=[
  [5.5,'smith','观察员首次发现候鸟越冬新路线'],
  [5.5,'smith','观察员首次发现候鸟越冬新路线'],
  [5.5,'smith','First signs of life on a coral reef'],
  [5.5,'china','铜壶修复后第一次亮相'],
  [5.5,'art','New exhibition of a thousand portraits'],
  [5.5,'sports','接力赛中队友相互配合'],
  [5.5,'sports','选手打破纪录'],
  [5.5,'un','两座城镇签署协议'],
  [5.5,'un','航线临时改道'],
  [5.5,'nasa','First telescope captures stars in a distant galaxy'],
  [5.5,'esa','Small spacecraft launches to test its sails'],
  [11,'china','新食谱收录了许多家常菜'],
  [11,'art','Music in a new theater'],
  [11,'smith','A new orchid blooms'],
  [11,'sports','第二场比赛打破新纪录'],
  [11,'un','几座城市协商粮食分配方案'],
  [15,'china','新书展里有一座小舞台，阅读与故事'],
  [15,'nasa','A spacecraft returns'],
  [15,'china','本月节目中的几个细节'],
  [15,'smith','The river changes course in the delta'],
  [15,'esa','A repair robot learns a trick'],
  [15,'sports','多地联赛决赛因洪水中止']
]
const line='下班想给你留一碗热汤'
const first=Date.parse('2027-08-12T00:00:00+08:00')
function letters(h){
  const now=first+h*HOUR
  const bySource=Object.groupBy(batch.filter(t=>t[0]===h),t=>t[1])
  return Object.entries(bySource).flatMap(([src,pile])=>readFeed(src,'<rss><channel>'+pile.map(([,_,title])=>
     '<item><pubDate>'+new Date(now).toUTCString()+'</pubDate><title>'+title+'</title></item>').join('')+'</channel></rss>',now).choices)
}
export const queues=Object.freeze(['6','3','10','local','0'])
export function oneDay(key,seed='夏天的信箱'){
  assert.ok(queues.includes(key))
  const local=key==='local',limit=local?10:Number(key)
  const j=begin({edition:3,seed,frontier:true,circle:true,at:first,tz:480},{frame(){},event(){}})
  const w=j.w,box=w.tidings
  setBudget(w,limit)
  const receipt={local,limit,first,read:local?0:batch.length,classified:0}
  for(let i=0;i<48;i++){
     const h=i/2
     if(!local&&[5.5,11,15].includes(h)){
        const items=letters(h)
        receipt.classified+=items.length
        for(const t of items)offer(w,t)
     }
     if(h===12)personalNote(j,refraction(line,'voice',w.at),0)
     advance(j,1)
     assert.deepEqual(audit(w),[])
  }
  // Follow those specific deliveries into the next day without counting
  // or showing another day's post. Pausing new arrivals doesn't stop use.
  const arrived=box.recent.filter(d=>d.owner===undefined)
  assert.equal(box.recent.length,arrived.length+1)
  assert.ok(arrived.every((d,i)=>!i||d.tick-arrived[i-1].tick>=3))
  assert.ok(arrived.length<=limit)
  assert.ok(box.recent.some(d=>d.k==='hearth'&&d.at===first+12*HOUR&&d.owner===0))
  setBudget(w,0)
  for(let i=0;i<144&&box.recent.some(d=>!['gone','made'].includes(d.state));i++){
     advance(j,1)
     assert.deepEqual(audit(w),[])
  }
  assert.ok(box.recent.every(t=>t.state==='made'&&t.work&&t.find||t.state==='gone'&&t.pickBy&&!t.work&&t.route.at(-1).kind==='gone'))
  assert.equal(box.recent.find(d=>d.owner===0).state,'made')
  Object.assign(receipt,{out:arrived.length,people:new Set(arrived.filter(d=>d.find).map(d=>d.find.who)).size,
     shared:arrived.filter(d=>d.route.some(r=>r.kind==='shared')).length,
     missed:arrived.filter(d=>!d.find).length,shelved:arrived.filter(d=>d.find&&!d.work).length})
  const json=JSON.stringify(w)
  assert.ok(!json.includes(line)&&batch.every(([,_,v])=>!json.includes(v)))
  return {w,receipt}
}
