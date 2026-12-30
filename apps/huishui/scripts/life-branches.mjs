// Four arms, same seed, same start, same opt-in choices. No network or DB.
// The only simulated responses are explicit here. Nothing accepts a wish in
// the live town or advances it while someone is reading this experiment.
import {begin,step,audit} from '../src/town/engine.mjs'
import {post} from '../src/town/signals.mjs'
import {activeWish,wear,wishAnswer} from '../src/town/identity.mjs'
import {offer,setBudget} from '../src/town/current.mjs'
import {period} from '../src/town/world.mjs'
import {at,sample} from './press-day.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

export const names=['小小的风','看云的猫','潮水琴','放映室','桔灯','桥洞里的星星','蓝窗','贝壳信箱','七分甜','退潮之前','慢慢发芽','灯塔边上',
  '草叶手账','晚安曲','旧唱片','热牛奶','麦子和月亮','白帆与麦香','掌心小镇','盐风','极光邮局','空玻璃罐','赤豆冰','海鸟手册']
export const arms=['alone','desk','outside','together']
export const visits=[
  {day:2,h:9,kind:'letter',value:'种点东西'},
  {day:5,h:14,kind:'focus',value:'25',field:'botany'},
  {day:11,h:10,kind:'recipe',value:'牛奶',recipe:'puff'},
  {day:19,h:15,kind:'letter',value:'去认星星',to:6},
  {day:29,h:9,kind:'letter',value:'修小玩意'}
]
export function play(seed,arm,days=62,record=false){
  assert(arms.includes(arm))
  const outside=arm==='outside'||arm==='together',desk=arm==='desk'||arm==='together'
  const events=new Map(),totals={entries:0,peak:0,notes:0,repeats:0,offers:0,wears:0}
  const book=begin({at,seed,frontier:true,circle:true},{frame(){},event(e){
    if(record)events.set(e.id,e)
    if(e.type==='landfall')totals.entries++
  }})
  const w=book.w
  setBudget(w,outside?10:0)
  if(outside)for(const m of sample)offer(w,m)
  const info=[],daily=[]
  for(let i=0;i<days*48&&w.day<=days;i++){
    if(w.day===days&&period(w)===23.5)break
    const h=period(w)
    if(desk){
      const v=visits.find(t=>t.day===w.day&&t.h===h)
      if(v){post(book,v,'桌边演练');totals.notes++}
    }
    const q=activeWish(w)
    if(q&&h===18.5&&w.day>q.day){
      if(q.status==='open')wishAnswer(book,{id:q.id,answer:'agreed'})
      else if(q.status==='agreed'){
        if(w.identity.collection.includes(q.look))totals.repeats++
        wear(book,q.look,q.id)
        totals.wears++
      }
    }
    step(book)
    const a=activeWish(w)
    if(a&&a.id!==info.at(-1)?.id){
      assert(a.role,seed+' must have a finished work')
      info.push(a);totals.offers++
    }
    totals.peak=Math.max(totals.peak,w.tidings.count)
    if(period(w)===23.5){
      assert.deepEqual(audit(w),[],seed+'/'+arm+' d'+w.day)
      if(record)daily.push({day:w.day,weather:w.sky,life:w.people[0].total.finished,focus:w.people[0].focus})
    }
  }
  assert(totals.peak<=10)
  if(!outside)assert.equal(totals.entries,0)
  return {w,info,events,totals,daily}
}
export function report(seed,arm,days){
  const {w,info,totals}=play(seed,arm,days)
  const stages=info.map(({day,look,role:r})=>({day,look,name:r.name,key:r.key,goal:r.goal,
    from:r.origin.paths?.map(t=>[t.via,t.label,t.changed?1:0,t.who??0]),who:r.who,
    fulfilled:r.fulfilled?.day||r.done?.day||0,done:r.done?.changed?2:r.done?1:0,shown:r.shown?.day||0,neighbour:r.neighbour?.day||r.answer?.day||0,answer:r.answer?.changed?2:r.answer?1:0,heard:r.heard?.day||0,also:r.also?.paths[0].label}))
  return {seed,arm,days,...totals,forms:w.identity.collection.length,stages}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [count=6,days=62,offset=0,mode='all']=process.argv.slice(2)
  for(let i=+offset;i<+offset+Number(count);i++)
    for(const arm of mode==='all'?arms:[mode])
      console.log(JSON.stringify(report(names[i]||'风灯'+i,arm,+days)))
}
