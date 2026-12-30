// Two parallel lives start from the very same clock, seed and keepsake.
// Only the first message differs. The resulting file may be read offline.
// No server, user data, secrets, clock or current save participate here.
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {begin,advance,audit} from '../src/town/engine.mjs'
import {offer,personalNote} from '../src/town/current.mjs'
import {refraction} from '../src/town/tidings.mjs'
import {handPins} from '../src/town/influence.mjs'
import {ideaOf} from '../web/port/handmarks.js'

export const file=new URL('../web/art/shorebook/firstprints.json',import.meta.url)
import {cases} from '../web/port/outsets.js'
export {cases}
const name=({k,otherWay})=>ideaOf({k,otherWay}).title
export function playMessage(c,text,days=20){
  const at=Date.parse(c.date+'T06:00:00+08:00'),events=new Map()
  const j=begin({seed:c.seed,at,frontier:true,circle:true,tz:480},{frame(){},event:e=>{events.set(e.id,e)}})
  const w=j.w,q=refraction(text,c.owner?'voice':'preview',at)
  assert(q)
  if(c.owner)assert(personalNote(j,q,0))
  else assert(offer(w,q))
  advance(j,days*48)
  assert.deepEqual(audit(w),[])
  for(const id of handPins(w))assert(events.has(id))
  const m=w.hands.pages.find(t=>t.source===q.src)
  assert(m&&m.k===q.k)
  return {w,m,events,j}
}
export function prints(){
  return cases.map(c=>{
    const paths=c.words.map(text=>{
      const {w,m,events}=playMessage(c,text)
      const wish=w.identity.wishes[0]
      const vow=wish&&{id:wish.id,at:wish.at,day:wish.day,tick:events.get(wish.id).tick,
        place:events.get(wish.id).place,look:wish.look,story:wish.story,cause:wish.cause,voice:wish.voice,
        style:wish.style,print:wish.print&&{pattern:wish.print.pattern},motif:wish.motif,via:wish.habit?.id}
      // Keep the linked trail only. Extra evidence is read directly from the
      // emitted events. Synthetic inputs are stored, personal imports are not.
      const ids=new Set([m.id,m.met.id,...m.trail.map(t=>t.id),vow?.id])
      for(const f of ['plan','first','repeat','break','reply','habit','answer','returned','branch','recalled','invite','stock','market','worn','noticed']){
        const row=m[f]
        if(row)for(const t of [row,row.start,row.met])if(t)ids.add(t.id)
      }
      const proof=[...ids].filter(Boolean).sort((a,b)=>a-b).map(id=>{
        const {day,type,place,actors,title,story,prev}=events.get(id)
        return {id,day,type,place,actors,title,story,prev}
      })
      return {text,seed:w.seed,name:w.name,day:w.day,carry:w.keepsake,tz:w.tz,
        note:m,vow,proof,summary:{notes:w.hands.pages.length,learned:w.hands.pages.filter(t=>t.habit).length}}
    })
    assert.equal(paths[0].carry,paths[1].carry)
    return {key:c.key,date:c.date,owner:!!c.owner,paths}
  })
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const data=prints()
  for(const set of data){
    console.log(set.key,set.date,set.paths.map(r=>name(r.note)+' · '+r.vow?.look+(r.vow?.via===r.note.id?' ✦':'')).join('  /  '))
  }
  writeFileSync(file,JSON.stringify(data)+'\n')
}
