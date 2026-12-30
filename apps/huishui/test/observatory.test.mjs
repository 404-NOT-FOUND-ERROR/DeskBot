import test from 'node:test'
import assert from 'node:assert/strict'
import {HOUR,MIN} from '../src/common.mjs'
import {trials,fixture,rehearse} from '../src/town/station.mjs'
import {sensors,observations,channel} from '../src/town/observatory.mjs'
import {readFeed,download,Dispatch} from '../src/town/tidings.mjs'
import {offer,ranked,dropSources,setBudget} from '../src/town/current.mjs'
import {begin} from '../src/town/engine.mjs'

const now=Date.parse('2026-06-04T03:26Z')
const check=(id,at=now)=>readFeed(trials[id].src,fixture(trials[id],now),at)
test('weather station keeps independent readings, rejects singleton spikes and stale series',()=>{
  for(const id of ['swell','stillSea','sunBraid']){
    const {total,choices}=check(id)
    assert.equal(total,id==='sunBraid'?55:5)
    assert.deepEqual(choices.map(x=>x.k),[id])
    assert.equal(choices[0].at,now)
    const later=check(id,now+4*HOUR)
    assert(later.stale)
    assert.deepEqual(later.choices,[])
  }
  assert.equal(check('quiet').total,5)
  assert.deepEqual(check('quiet').choices,[])
  const text=fixture(trials.swell,now), lines=text.split('\n')
  const read=s=>observations('wave',s,now)
  assert.throws(()=>read(text.replace('WVHT','heat')))
  assert.throws(()=>read(text.replace('m sec','ft sec')))
  assert.deepEqual(read([...lines.slice(0,2),...Array(8).fill(lines.at(-1))].join('\n')).choices,[])
  assert.deepEqual(read(text.replace(/2\.\d+|3\.\d+/g,'MM')).choices,[])
  assert.deepEqual(read([lines[0],lines[1],...lines.slice(2).reverse()].join('\n')),read(text))
  assert.deepEqual(read(fixture(trials.swell,now+4*HOUR)).choices,[])
  assert.deepEqual(read(text.replaceAll('2026 06 04','2026 06 44')).choices,[])
  assert.deepEqual(read(text.replaceAll('2026 06 04','2026 06 04.1')).choices,[])
})
test('particle samples are binned by minute, only active good observations count',()=>{
  const rows=JSON.parse(fixture(trials.sunBraid,now))
  const read=(log,at=now)=>observations('wind',JSON.stringify(log),at)
  for(const patch of [
    {active:false},{proton_speed:null},{proton_speed:1e7},{max_data_flag:1},
    {proton_sample_size:0},{max_convergence_flag:1},{time_tag:'no date'}
  ])assert.deepEqual(read(rows.map(v=>({...v,...patch}))).choices,[])
  assert.deepEqual(read(Array(16).fill(rows.at(-1))).choices,[])
  assert.deepEqual(read(rows,now+26*MIN).choices,[])
  assert.deepEqual(read(rows.map((s,i)=>({...s,proton_speed:i===50?780:337}))).choices,[])
  assert.equal(read(rows.map(s=>({...s,proton_speed:545}))).choices[0].k,'sunBraid')
  assert.deepEqual(read([...rows].reverse()),read(rows))
  assert.equal(channel('toString'),null)
  assert.throws(()=>observations('other','',now))
})
test('opt-in observation has a fixed source, no outgoing user data and no second delivery within 48 hours',async()=>{
  const calls=[]
  const proxy=async(url,options)=>{
    calls.push(url)
    assert(!options.body&&options.credentials==='omit'&&options.redirect==='error')
    return new Response(fixture(url===sensors.wave.url?trials.stillSea:trials.sunBraid,now))
  }
  const d=new Dispatch({read:proxy,now:()=>now,apply:()=>{}})
  await d.poll()
  assert.deepEqual(calls,[])
  d.use(['wave','wind','wave'])
  await d.poll()
  await d.poll()
  assert.deepEqual(calls.sort(),Object.values(sensors).map(s=>s.url).sort())
  for(const row of Object.values(d.status().results)){
    assert(row.ok&&row.approved===1)
    assert.equal(row.next,now+4*HOUR)
  }
  const tooBig=async()=>new Response('..',{headers:{'content-length':sensors.wave.maxBytes+1}})
  await assert.rejects(download('wave',tooBig,now,new AbortController().signal))
  const {w}=begin({seed:'window',at:now,tz:480,circle:true,frontier:true})
  const candidate=check('swell').choices[0]
  const can=()=>ranked(w).some(s=>s.key===candidate.key)
  assert(offer(w,candidate))
  assert(!offer(w,candidate))
  // The town clock is on the previous half hour. Never admit a future reading.
  assert(!can())
  w.at+=30*MIN
  w.tick++
  assert(can())
  w.tidings.used.push({src:'wave',k:'stillSea',tick:w.tick-95,key:'yesterday'})
  assert(!can())
  w.tidings.used.at(-1).tick--
  assert(can())
  w.at+=sensors.wave.valid*HOUR+MIN
  assert(!can())
  dropSources(w,[])
  assert(!w.tidings.shelf.some(d=>d.src==='wave'))
  setBudget(w,0)
  assert(!offer(w,{...candidate,key:'new',at:w.at}))
})
test('a rehearsal is a reproducible journal with safe settings and no forced recipient',()=>{
  const a={scenario:'stillSea',seed:'海盐汽水'}
  const one=rehearse(a),two=rehearse({...a,limit:10})
  assert.deepEqual(JSON.parse(JSON.stringify(one)),JSON.parse(JSON.stringify(two)))
  assert.deepEqual(one.route.map(h=>h.kind),['waiting','kept','shared','made'])
  assert.notEqual(one.route[1].person,one.route[2].person)
  assert(one.total>0&&one.total<=176)
  assert(one.result&&one.filter==='delivered'&&one.synthetic)
  assert.equal(rehearse({...a,limit:0}).filter,'off')
  assert.equal(rehearse({scenario:'quiet'}).filter,'filtered')
  assert.equal(rehearse({scenario:'quiet',seed:'\u200d ab '}).seed,'ab')
  for(const v of [{scenario:'toString'},{limit:11},{limit:.33},{seed:'a'.repeat(37)},{scenario:false},{limit:-1}])
    assert.throws(()=>rehearse(v))
})
