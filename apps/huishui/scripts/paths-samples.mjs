// An offline edition of actual, reproducible journal entries. Only events
// in the runs below can land in this book. No access to the live service.
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cast,recipes,vocations,looks,places} from '../src/town/catalog.mjs'
import {play,arms,names,visits} from './life-branches.mjs'
import {at} from './press-day.mjs'
export const seeds=[18,3,12].map(i=>names[i])
export const file=new URL('../web/art/shorebook/paths.json',import.meta.url)

export function edition(seed,arm,days=90){
  const {info,w,totals,events}=play(seed,arm,days,true)
  const keep=new Set()
  const pin=a=>{if(a?.id)keep.add(a.id)}
  function work(t){
    if(!t)return
    pin(t)
    if(t.start)keep.add(t.start)
    if(t.met)keep.add(t.met)
    for(const p of t.paths||[])for(const id of p.ids)keep.add(id)
  }
  const stages=info.map(q=>{
    const r=q.role
    pin(q)
    for(const a of [r.origin,r.also,r.worn,r.fulfilled,r.done,r.shown,r.neighbour,r.answer,r.heard,r.turn,...(r.visits||[])])work(a)
    if(r.contact)keep.add(r.contact)
    assert.equal(events.get(r.work).item,r.key)
    assert.equal(events.get(r.origin.start).type,'start')
    assert(r.origin.start>r.from)
    if(r.heard)assert(events.get(r.heard.id).actors.includes(r.who))
    const {look,id,day,voice,story,role,style,habit,print,status}=q
    return {look,id,day,voice,story,role,style,habit,print,status}
  })
  const notes=w.inputs.map(t=>{pin(t);return {day:t.day,id:t.id,k:t.k,label:t.human,to:t.receiver}})
  const log=[...events.values()]
  const missed=log.find(t=>t.type==='tideOut'&&!t.actors.length&&events.get(t.prev[0])?.type==='landfall')
  if(missed){pin(missed);keep.add(missed.prev[0])}
  const gone=missed?[missed.prev[0],missed.id]:null
  const proofs=Object.fromEntries([...keep].map(k=>{
    const {id,day,at,place,actors,title,story,type,item}=events.get(k)
    return [id,{day,at,place,actors,title,story,type,item}]
  }))
  return {arm,stages,proofs,notes,gone,carry:w.keepsake,totals}
}
export function pages(){
  const paths=seeds.map(seed=>{
    const lives=arms.map(arm=>edition(seed,arm))
    assert(lives.every(a=>a.carry===lives[0].carry))
    return {seed,lives}
  })
  const dict=map=>Object.fromEntries(Object.entries(map).map(([k,v])=>[k,v.name]))
  return {v:1,at,days:90,paths,arms,visits,cast:cast.map(t=>t.name),recipes:dict(recipes),fields:dict(vocations),looks:dict(looks),places:dict(places)}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const data=pages()
  writeFileSync(file,JSON.stringify(data)+'\n')
  console.log(data.paths.map(a=>[a.seed,...a.lives.map(t=>t.stages[0].role.name)]))
}
