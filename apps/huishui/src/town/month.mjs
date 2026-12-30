import { step } from './engine.mjs'
import { period } from './world.mjs'
import { post } from './signals.mjs'
import { activeWish, style, wishAnswer, wear } from './identity.mjs'
import { nameSign } from './market.mjs'
import { TICK, DAY } from '../common.mjs'

// The script supplies ONLY the fictional visitor's side. Residents, their projects,
// friendships, wishes, sales and setbacks are all computed by the regular scheduler.
const deskVisits=new Map([
  ['1/8','alarm|早安'],['1/16.5','focus|25'],['2/9','paper|尺寸草图'],
  ['3/18','music|爵士'],['4/12','recipe|牛奶'],['7/20','letter|去认星星'],
  ['9/19.5','sky|流星雨'],['11/22','rhythm|深夜还亮着灯'],['12/17','music|民谣'],
  ['13/22','rhythm|深夜还亮着灯'],['15/22','rhythm|深夜还亮着灯'],
  ['17/13','visitor|巡回花匠'],['19/8','season|春播'],['21/16','paper|尺寸草图'],
  ['23/14','focus|45'],['24/10','letter|修小玩意'],['26/12','festival|灯会'],
  ['28/18','music|爵士']
])
export function rehearseMonth(j){
  const w=j.w
  w.edition='month'
  let accepted=0
  while(w.day<30||period(w)<19){
    if(w.tick>=30*48)throw Error('演练时钟异常')
    step(j)
    const when=w.day+'/'+period(w),v=deskVisits.get(when)
    let touched=false
    if(v){
      const [kind,value]=v.split('|')
      post(j,{kind,value},'三十天样本里的书桌')
      touched=true
    }
    if(when==='2/16'){
      nameSign(j,'只尝一口')
      touched=true
    }
    const q=activeWish(w)
    if(q&&period(w)===18.5&&accepted<2){
      if(q.status==='open'&&w.day>q.day){
        style(j,{id:q.id,notch:!accepted,side:'left',color:accepted?'雾蓝':'焦糖色',base:accepted?'云团':'一体'})
        wishAnswer(j,{id:q.id,answer:'agreed'})
        touched=true
      }else if(q.status==='agreed'&&w.day>=q.day+3){
        wear(j,q.look)
        accepted++
        touched=true
      }
    }
    if(touched)j.capture()
  }
}

const emphasis={wish:120,wear:118,chapter:108,repair:102,borrow:100,style:95,sign:82,change:74,
  paper:89,rhythm:86,inspire:88,souvenir:84,lesson:82,meet:73,share:71,home:69,fail:63,compete:60,
  reserve:58,ready:47,sell:38,trade:32,post:30,request:26,fair:35,respond:9,sleep:1,eat:1,buy:2}
// Make an index over real events. The archive remains authoritative for every detail.
// Deliberately no use of letter bodies, private sign text, model calls or simulated futures.
export function readMonth(db,run,w){
  const day0=Math.max(1,w.day-29),startOfDay=Math.floor((w.at+w.tz*60000)/DAY)*DAY-w.tz*60000
  const start=startOfDay-(w.day-day0)*DAY
  const lo=Math.max(0,w.tick-Math.ceil((w.at-start)/TICK)-1)
  const days=Array.from({length:w.day-day0+1},(_,i)=>({day:day0+i,at:start+i*DAY,events:[],made:0,met:0}))
  const query=db.prepare(`SELECT payload FROM town_events WHERE run=? AND tick BETWEEN ? AND ?
    AND ((actors & 1) = 1 OR kind IN ('post','borrow','paper','inspire','rhythm')) ORDER BY tick,eid`)
  const people=new Map(),first=new Set(),milestones=[],kinds=new Map()
  let made=0,wears=0,wishes=0
  for(const row of query.iterate(run,lo,w.tick)){
    const event=JSON.parse(row.payload),d=days[event.day-day0]
    if(!d||event.at>w.at||event.id>w.eid)continue
    const {id,actors,type,weight}=event,own=actors[0]===0
    if(['borrow','paper','inspire','rhythm'].includes(type)&&!actors.includes(0)&&!event.signal)continue
    if(own&&type==='wear')wears++
    if(own&&type==='wish')wishes++
    if(own&&type==='ready'){made++;d.made++}
    if(actors.includes(0)&&actors.length>=2&&['meet','trade','share','lesson','chapter','talk','repair','compete','souvenir'].includes(type)){
      d.met++
      for(const a of actors)if(a)people.set(a,(people.get(a)||0)+1)
    }
    const kind=type==='ready'?type+'-'+event.item:type
    const score=(emphasis[type]??12)+weight+(id===1?100:0)+(!first.has(kind)?18:0)
      +(event.signal&&type!=='post'?7:0)-(type==='sign'&&!event.title.includes('你取的')?39:0)
    first.add(kind)
    const look=event.outfit||w.identity.changes.findLast(z=>z.id<=id)?.look||w.identity.changes[0]?.from||'moon'
    const leaf={score,event,look}
    if(id===1||own&&['wear','wish','chapter'].includes(type)||type==='sign'&&event.title.includes('你取的'))milestones.push({id,day:event.day,type,title:event.title})
    d.events.push(leaf)
  }
  for(const d of days){
    // Keep a variety of episodes instead of filling every page with the most frequent event.
    for(const leaf of d.events)leaf.score-=Math.min(24,(kinds.get(leaf.event.type)||0)*6)
    const take=[]
    for(const leaf of d.events.sort((a,b)=>b.score-a.score||a.event.id-b.event.id)){
      if(take.some(r=>r.event.type===leaf.event.type))continue
      take.push(leaf)
      if(take.length===4)break
    }
    d.events=take
    if(take.length){
      const type=take[0].event.type
      kinds.set(type,(kinds.get(type)||0)+1)
    }
  }
  const visible=new Set(days.flatMap(d=>d.events.map(t=>t.event.id)))
  const familiar=[...people.entries()].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]
  return {days,from:day0,until:w.day,made,wishes,wears,familiar,milestones:milestones.filter(m=>visible.has(m.id))}
}
