// One unmodified town, forked immediately before the same delivery.
// Only the destination changes. Keep the routes separate from players' saves.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {begin,step,audit} from '../src/town/engine.mjs'
import {Journal,period} from '../src/town/world.mjs'
import {testLetter} from '../src/town/current.mjs'
import {threads} from '../web/port/pegs.js'
import {objects} from '../web/port/omens.js'
import {windowStory} from '../web/port/windowstory.js'
import {catalog} from '../src/town/catalog.mjs'
import {windReading} from '../web/port/roofwind.js'

export const file=new URL('../web/art/shorebook/roof.json',import.meta.url)
export const settings={seed:'桔灯',frontier:true,circle:true,tz:480,at:Date.parse('2026-04-07T06:00:00+08:00')}
const noLog={frame(){},event(){}}
const pick=w=>w.hands?.ridges?.at(-1)
function point(w){
 const roof=structuredClone(pick(w)),m=threads(w).find(t=>t.id===roof.id)
 const {id,day,who,k,key,source,found,maker,otherWay,from}=m
 const note={id,day,who,k,key,source,found,maker,otherWay,from}
 for(const name of ['met','first','reply','habit','answer','returned']){
    const {day,place,id}=m[name]
    note[name]={id,day,place}
 }
 note.pivot=!!m.first.start.decisive
 note.original=m.first.start.other
 return {day:w.day,wind:windReading(w),roof,note}
}
export function morning(log=noLog){
 const j=begin(settings,log),w=j.w,early=[]
 while(w.day<100||period(w)<9){
   step(j)
   if(pick(w)?.tick===w.tick&&!early.some(r=>r.roof.field===pick(w).field))early.push(point(w))
 }
 assert.deepEqual(audit(w),[])
 return {w,early}
}
export function fork(w,straight=false,log=noLog){
 const events=new Map()
 const town=structuredClone(w),j=new Journal(town,{frame:log.frame,event:e=>{events.set(e.id,e);log.event(e)}})
 // This is a disclosed rehearsal motive, never a fake live article.
 const d=testLetter(j,{k:'tool',cat:'rehearsal',dispatch:true},'mail',straight)
 const first=structuredClone(d)
 const changes=[]
 while(town.day<114||period(town)<21){
    step(j)
    if(pick(town)?.tick===town.tick)changes.push(point(town))
 }
 assert.deepEqual(audit(town),[])
 const end=point(town)
 const {id,place,k,day,route,carrier,work,find}=d
 return {end,changes,town,first,events,delivery:d,letter:{id,place,k,day,carrier,work:work?.who,find:find?.who,
   route:route.map(({id,who,day,kind,place})=>({id,who,day,kind,place}))}}
}
function retell(out,route){
 const {town:w,end,events,delivery:d}=out
 const note=threads(w).find(m=>m.id===end.note.id)
 const view={windpage:route,cutAt:end.roof.at,seed:w.seed,name:w.name,day:w.day,tz:w.tz,note,proof:[]}
 if(note.from!==d.id){
   view.prelude={traceOnly:true,field:objects[d.k].field,source:d.src,maker:d.work.who,found:d.find.who,
     k:d.k,via:d.carrier,trail:d.route}
 }
 const story=windowStory(view,catalog)
 for(const page of story.pages){
   const {id,type,day,title,actors,place,story,prev}=events.get(page.id)
   assert.equal(day,page.day)
   view.proof.push({id,type,day,title,actors,place,story,prev})
 }
 assert.equal(story.pages[0].id,d.id)
 assert(story.pages.some(p=>p.id===note.returned.id))
 assert.equal(story.pages.at(-1).id,note.branch.id)
 assert(story.pages.at(-1).choice.lead)
 return view
}
export function roofBook(){
 const {w,early}=morning()
 const start=point(w)
 const alone=new Journal(structuredClone(w),noLog)
 while(alone.w.day<114||period(alone.w)<21)step(alone)
 early.push(point(alone.w))
 const a=fork(w),b=fork(w,true)
 assert(a.first.ridge&&!b.first.ridge)
 assert.equal(a.first.id,b.first.id)
 assert.equal(a.end.note.from,a.first.id)
 assert.equal(a.end.note.returned.id,a.end.roof.news)
 assert.notEqual(a.end.note.id,b.end.note.id)
 return {seed:w.seed,name:w.name,day:w.day,at:w.at,start,
    turns:{turn:retell(a,'turn'),straight:retell(b,'straight')},
    turn:{letter:a.letter,after:a.end},straight:{letter:b.letter,after:b.end},
    early:early.filter(r=>![a.end.roof.field,start.roof.field].includes(r.roof.field))}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const book=roofBook()
 writeFileSync(file,JSON.stringify(book)+'\n')
 for(const m of [book.start,book.turn.after,book.straight.after,...book.early])
    console.log(m.roof.day,m.roof.field,m.note.k,m.note.key,m.note.who,m.note.from,m.note.day,m.note.habit.day,m.note.returned.day)
}
