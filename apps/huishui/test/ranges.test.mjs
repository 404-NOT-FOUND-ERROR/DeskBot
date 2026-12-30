import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync,existsSync} from 'node:fs'
import {allowed,chooseEvent,episodes,singingAt} from '../web/port/almanac.js'
import {boats,period,moorings,serviceAt,quay} from '../web/port/lagoon.js'
import {places} from '../src/town/catalog.mjs'
globalThis.window={}
vm.runInNewContext(readFileSync(new URL('../web/vendor/three.min.js',import.meta.url),'utf8'),window)
const {wildShore,lookouts}=await import('../web/port/ranges.js')
const {openAir,rehearse,advanceAir,cue}=await import('../web/port/oddities.js')
const w={day:2,tick:87,at:Date.UTC(2026,5,3,13),tz:480,season:'夏',sky:'clear'}

test('每个奇遇都在场景、旅行日历和旧地图中指向同一地标，有实景小图和四段说明',()=>{
  assert.equal(Object.keys(episodes).length,12)
  for(const [k,v]of Object.entries(episodes)){
    assert.equal(lookouts[v.point][0],v.area)
    assert.equal(lookouts[v.point][1],v.where)
    assert.equal(places[v.point].name,v.where)
    assert.equal(v.line.length,4)
    assert.ok(v.line.every(s=>s.length>=8))
    assert.ok(existsSync(new URL('../web/art/field/'+k+'.webp',import.meta.url)))
    assert.ok(allowed(v,v.hours[0],v.weather[0]))
    assert.ok(!allowed(v,v.hours[1],v.weather[0]))
    assert.ok(!allowed(v,v.hours[0],'absent'))
    assert.equal(allowed(v,0,v.weather[0]),v.hours[0]>v.hours[1])
  }
  assert.equal(singingAt(23),null)
  assert.equal(singingAt(24).slot,5)
  for(const sky of episodes.jelly.weather){
    const first=chooseEvent({...w,sky},2.5,.37)
    assert.ok(['jelly','fawn'].includes(first))
    assert.notEqual(chooseEvent({...w,sky},2.5,.37,first),first)
  }
})

test('十二场试演能回到同一帧，交换场次、暂停和收场都不会替人记一次郊游',()=>{
 const base=openAir('青莲渡'),before=structuredClone(w)
 advanceAir(base,17.4,w)
 const old=structuredClone(base)
 for(const k of Object.keys(episodes)){
   const a=rehearse(base,k,919),b=rehearse(base,k,919)
   const duration=episodes[k].duration
   advanceAir(a,duration*.5,w,[],true)
   for(let i=0;i<duration*24;i++)advanceAir(b,1/48,w,[],true)
   assert.deepEqual(a.line,b.line)
   assert.deepEqual(a.active,b.active)
   advanceAir(a,0,w,[],true)
   advanceAir(a,50,w,[],true)
   assert.ok(a.active.done)
   assert.ok(!a.active.closed)
   assert.equal(a.events.at(-1).k,k)
   assert.deepEqual(base,old)
   assert.deepEqual(w,before)
 }
 assert.equal(rehearse(base,'never'),null)
 assert.notEqual(rehearse(base,'random',15,'chime').active.k,'chime')
})
test('居民实地抵达优先于普通偶遇，读档取消过街时立刻放行电车',()=>{
 const s=openAir('海灯岬')
 cue(s,'jelly')
 const v={...w,circle:{trip:{phase:'open',k:'flock',token:'7-201'}}}
 for(let i=0;i<48*33&&!s.active.closed;i++)advanceAir(s,1/48,v)
 assert.equal(s.active.k,'flock')
 assert.ok(s.active.closed)
 const last=s.active
 advanceAir(s,0,v)
 assert.equal(s.active,last)
 advanceAir(s,0,w)
 assert.equal(s.active,null)
 assert.equal(s.token,null)
 advanceAir(s,1,w)
 assert.ok(s.line.trams.every(c=>c.hold!=='等小羊过街'))
})
test('两船停靠三个码头，完整船身不触岸，不穿过跳板，跨圈速度连续',()=>{
 const stops=boats.map(()=>new Set()),step=1/60
 let min=Infinity,dist=Infinity,high=0
 for(let i=0;i<Math.ceil(period/step);i++){
   const a=serviceAt(i*step),b=serviceAt(i*step,1)
   dist=Math.min(dist,Math.hypot(a.x-b.x,a.z-b.z))
   for(const [n,v]of [a,b].entries()){
     const near=serviceAt((i+1)*step,n)
     high=Math.max(high,Math.hypot(near.x-v.x,near.z-v.z)/step)
     if(v.wait>.001){
        stops[n].add(v.from.name)
        const q=v.from
        assert.ok(Math.hypot(q.x+q.len*q.dx-v.x,q.z+q.len*q.dz-v.z)<1.229)
        assert.equal(v.speed,0)
     }
     for(let j=0;j<28;j++){
       const p=j*Math.PI/14,w=.98*Math.sin(p),d=1.7*Math.cos(p)
       const x=v.x+Math.cos(v.yaw)*w+Math.sin(v.yaw)*d
       const z=v.z-Math.sin(v.yaw)*w+Math.cos(v.yaw)*d
       min=Math.min(min,-wildShore('marsh',x,z))
       assert.equal(quay(x,z),null)
     }
   }
 }
 assert.ok(min>.68&&dist>11&&high<1.41)
 for(const log of stops)assert.deepEqual(log,new Set(moorings.map(d=>d.name)))
})
