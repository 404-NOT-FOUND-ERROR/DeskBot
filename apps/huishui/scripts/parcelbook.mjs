// A long run, not a screenplay. Save two linked public threads, the
// actual gift lot and public evidence. No user saves or imported messages.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {catalog} from '../src/town/catalog.mjs'
import {threads,parcelFor} from '../web/port/pegs.js'
import {windowStory} from '../web/port/windowstory.js'

export const file=new URL('../web/art/shorebook/longstory.json',import.meta.url)
export function oldDays(n=169){
  const events=new Map(),at=Date.parse('2026-04-07T06:00:00+08:00'),seed='窗前的风'
  const j=begin({seed,frontier:true,circle:true,tz:480,at},
    {frame(){},event:e=>events.set(e.id,e)})
  advance(j,48*(n-1))
  assert.deepEqual(audit(j.w),[])
  return {j,w:j.w,events}
}
export function volume({w,events}=oldDays(170)){
  const r=w.hands.parcels.find(t=>t.told&&t.key==='loaf')
  assert(r&&r.a!==r.b)
  const note=threads(w).find(t=>t.id===r.b)
  const parcel=parcelFor(w,note)
  const view={longStory:true,name:w.name,seed:w.seed,day:r.told.day,tz:w.tz,note,parcel,proof:[]}
  const pages=windowStory(view,catalog).pages
  const ids=new Set([r.from,r.work,r.attempt.id,r.told.met.id])
  for(const ref of [parcel.a,note]){
    for(const p of [ref.met,ref.first,ref.answer,ref.returned,ref.habit,ref.reply,...ref.trail]){
      for(const t of [p,p?.start,p?.met])if(t)ids.add(t.id)
    }
  }
  for(const page of pages)ids.add(page.id)
  for(const id of [...ids].sort((a,b)=>a-b)){
    const {day,type,place,actors,title,story,prev}=events.get(id)
    view.proof.push({id,day,type,place,actors,title,story,prev})
  }
  assert.equal(pages.at(-1).id,r.told.id)
  return view
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const data=volume()
  writeFileSync(file,JSON.stringify(data)+'\n')
  for(const p of windowStory(data,catalog).pages)console.log(p.day,p.stage,p.head)
}
