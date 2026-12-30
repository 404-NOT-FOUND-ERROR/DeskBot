import { clamp, cap, check, num, TICK } from '../common.mjs'
import { cast,places,vocations,recipes } from './catalog.mjs'
import { Journal, name, clockLabel, score } from './world.mjs'
import { advance } from './engine.mjs'
import { post } from './signals.mjs'
import { circle } from './paper.mjs'
import { opportunities } from './identity.mjs'

const track=w=>w.people.map(p=>({place:p.place,action:p.action,doing:p.doing,why:p.why}))
// The exact same transaction and decision code runs in both branches. Only a circled idea changes.
export function pageFutures(start,id){
  const pg=start.pages?.find(p=>p.id===id)
  check(pg&&pg.until>start.tick&&start.inputs.some(n=>n.id===id),'他们已经拿定主意了。',409)
  const choices=pg.options.map(option=>{
    const sim=new Journal(structuredClone(start))
    if(option.who!==pg.prefer)circle(sim,id,option.who)
    advance(sim,96)
    const ids=new Set(sim.w.inputs.find(n=>n.id===id)?.echoes?.map(e=>e.id))
    const events=sim.events.filter(x=>ids.has(x.id)&&!['buy','ask','work','paper'].includes(x.type))
    // Only labels, never fabricated branches' event IDs, may reach the live timeline.
    return {who:option.who,events:events.map(({at,title,type,story,impact,actors,item})=>({at,title,type,story,impact,actors,item}))}
  })
  return {choices,start:start.at,end:start.at+96*TICK}
}
const deltas=(timeline,w,start)=>{
  const r=w.people[0],baseline=start.people[0].total
  const set=new Set()
  const important=timeline.events.filter(e=>e.actors.includes(0)&&e.weight>=4).sort((a,b)=>b.weight-a.weight||a.id-b.id).filter(e=>{
    if(set.has(e.type))return false;set.add(e.type);return true
  }).slice(0,4).sort((a,b)=>a.id-b.id)
  return {at:w.at,sky:w.sky,ending:track(w)[0],place:r.place,coins:r.coins,skills:r.skills,
    highlights:important,wished:w.identity.wishes.at(-1)?.look,top:opportunities(w)[0],
    figures:{works:r.total.finished-baseline.finished,met:r.total.kept-baseline.kept,missed:r.total.missed-baseline.missed,conflict:timeline.events.filter(e=>e.type==='compete'&&e.actors.includes(0)).length},
    works:timeline.events.filter(e=>e.type==='ready'&&e.actors.includes(0)).map(e=>recipes[e.item]?.name)}
}
export function possibilities(start,input,hours=12){
  num(hours,2,48)
  const a=new Journal(structuredClone(start)),b=new Journal(structuredClone(start))
  check(['weather','letter','music','festival','recipe','visitor','sky'].includes(input?.kind),'选择一个可观察的条件。')
  const signal=post(b,input)
  advance(a,hours*2);advance(b,hours*2)
  const frames=[]
  const first={}
  for(let k=0;k<a.frames.length;k++){
    const x=a.frames[k],y=b.frames[k]
    const changed=[]
    for(let i=0;i<x.people.length;i++){
      const l=x.people[i],r=y.people[i]
      if(l.doing===r.doing&&l.place===r.place)continue
      const entry={who:i,at:x.at,base:l,alt:r};changed.push(i)
      if(!first.any)first.any=entry
      if(!i&&!first.hero)first.hero=entry
    }
    frames.push({at:x.at,base:x.people.map(r=>r.place),alt:y.people.map(r=>r.place),changed,heroA:x.people[0].doing,heroB:y.people[0].doing})
  }
  const changes=Object.entries(a.w.ties).map(([k,pair])=>{
    const t=b.w.ties[k]
    return {a:t.a,b:t.b,before:pair.value,after:t.value,d:t.value-pair.value}
  }).filter(c=>c.d).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d))
  return {start:start.at,end:a.w.at,signal:{value:signal.human,type:signal.k},frames,first,changes,base:deltas(a,a.w,start),alt:deltas(b,b.w,start)}
}
