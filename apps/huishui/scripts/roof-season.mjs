// Reproducible stress calendar, all data synthetic. No network, app or
// owner save. Uses ordinary offers, not forced deliveries or a second clock.
import {begin,advance,audit} from '../src/town/engine.mjs'
import {Journal} from '../src/town/world.mjs'
import {offer,personalNote} from '../src/town/current.mjs'
import {sources} from '../web/port/omens.js'
import {threads} from '../web/port/pegs.js'
import {choose,noise} from '../src/common.mjs'
import assert from 'node:assert/strict'

const days=+(process.argv[2]||365),n=+(process.argv[3]||8)
const batches={china:['art','music','book','mending'],nasa:['discover','voyage','comet'],esa:['return','discover','voyage'],
   art:['art','tool','book','music','recipe'],smith:['seed','sea','migration','river'],sports:['contest','relay','together'],
   un:['truce','detour','share'],field:['magnet'],wind:['sunBraid'],wave:['swell','stillSea']}
const seeds=['桔灯','春天的邮票','扫帚星','晴梨与风铃','小潮音','雾灯','一勺海盐','灯火']
function run(seed,i){
 const totals={days,candidates:0,accepted:0,external:0,owner:0,marks:0,friends:0,detours:0,pass:0,shelved:0,works:0,
     pickedByNPC:0,relayed:0,met:0,tried:0,decisive:0,habit:0,back:0,another:0,peak:0}
 const sink={event(){},frame(){}}
 let j=begin({seed,at:Date.parse('2026-04-07T06:00:00+08:00')+i*7*86400000,tz:480,frontier:true,circle:true},sink)
 const watched=new Map(),notes=new Map(),marks=new Map(),couriers=new Set()
 const collect=()=>{
    const w=j.w,s=w.tidings
    assert.deepEqual(audit(w),[],seed+' '+w.day)
    for(const d of s.recent)if(d.ridge)watched.set(d.id,d)
    for(const m of threads(w))if(m.ridge)notes.set(m.id,m)
    for(const r of w.hands?.ridges||[])marks.set(r.id,r)
    totals.peak=Math.max(totals.peak,s.count)
    assert(s.count<=10)
 }
 for(let day=1;day<=days;day++){
    const w=j.w
    for(const [src,a]of Object.entries(batches)){
      if(noise('daily',src,w.date)<(a.length<2?.88:.52))continue
      const k=choose(a,'dispatch',w.date,src)
      const q={k,src,cat:sources[src][1],p:65+Math.round(noise('p',src,w.date)*19),label:'离线试演',
        at:w.at,key:src+'-'+w.date}
      totals.candidates+=+offer(w,q)
    }
    advance(j,12)
    if(day%11===4)personalNote(j,{k:choose(['hearth','cabin','frog'],seed,'desk',w.date),src:'owner',cat:'owner',key:'desk-'+day},0)
    advance(j,22);collect()
    totals.external+=w.tidings.today.filter(t=>Object.hasOwn(sources,t.src)).length
    totals.accepted+=w.tidings.count
    totals.owner+=w.tidings.personal
    advance(j,14)
    if(!(day%31))j=new Journal(JSON.parse(JSON.stringify(w)),sink)
 }
 collect()
 let prior,example
 for(const d of watched.values()){
    assert(!prior||d.tick-prior.tick>=12*48)
    prior=d;couriers.add(d.carrier)
    assert.equal(d.place,'home')
    const r=marks.get(d.ridge.id)
    assert(r&&r.tick<d.tick&&r.practice===d.ridge.practice&&r.news===d.ridge.news)
    if(!d.find){if(d.state==='gone')totals.pass++;continue}
    if(d.find.who!==0)totals.pickedByNPC++
    if(d.route.some(p=>p.kind==='shared'))totals.relayed++
    if(d.work)totals.works++
    if(d.state==='gone')totals.shelved++
 }
 for(const m of notes.values()){
    const d=watched.get(m.from)
    assert(d?.work&&m.maker===d.work.who&&m.who>0&&m.met.id>d.work.id)
    if(m.first)totals.tried++
    if(m.first?.start.decisive)totals.decisive++
    if(m.habit)totals.habit++
    if(m.returned)totals.back++
    const r=marks.get(m.id)
    if(r){
      totals.another++
      example??={from:d.ridge.id,day:d.day,carrier:d.carrier,k:d.k,find:d.find.who,made:d.work.who,
        met:m.who,practice:m.habit.day,heard:m.returned.day,newMark:r.day}
    }
 }
 totals.marks=marks.size;totals.friends=new Set([...marks.values()].map(r=>r.who)).size
 totals.met=notes.size;totals.detours=watched.size
 console.log(JSON.stringify({seed,totals,couriers:[...couriers],example}))
 return totals
}
const z={}
for(let i=0;i<n;i++){
 const r=run(seeds[i%seeds.length]+(i>=seeds.length?' · '+i:''),i)
 for(const [k,v]of Object.entries(r))z[k]=k==='peak'?Math.max(z[k]||0,v):(z[k]||0)+v
}
console.log(JSON.stringify({n,totals:z}))
