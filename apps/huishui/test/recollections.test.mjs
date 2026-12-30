import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {file} from '../scripts/parcelbook.mjs'
import {file as album,morning,fork} from '../scripts/roof-samples.mjs'
import {atTable} from '../scripts/receipt-fixture.mjs'
import {sides} from '../web/port/recollections.js'
import {windowStory,thisTown} from '../web/port/windowstory.js'
import {threads} from '../web/port/pegs.js'
import {catalog} from '../src/town/catalog.mjs'
import {App} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
const volume=JSON.parse(readFileSync(file)),wind=JSON.parse(readFileSync(album))
const last=volume.parcel.r
const page=(book,k)=>windowStory(book,catalog).pages.find(p=>p.stage===k)
const read=(view,k,who)=>sides(view,page(view,k),catalog).find(t=>t.as===who)
function desk(t){
 const app=new App({store:new Store(':memory:')})
 app.town.opts={key:'off',fetch:async()=>assert.fail('No external conversations')}
 t.after(()=>app.close())
 return app
}
test('翻旧页只用当时的事实。尝过和照做都不会改变送礼人的话或链接',()=>{
 const hero=read(volume,'parcel',0)
 assert.equal(hero.event,last.id)
 for(const k of ['taste','copied'])assert.deepEqual(read(volume,k,0),hero)
 assert.equal(read(volume,'copied',last.who).event,last.tried.id)
 assert.equal(read(volume,'told',0).event,last.told.id)
 const partial=structuredClone(volume)
 for(const k of ['tasted','attempt','tried','told'])delete partial.parcel.r[k]
 assert.deepEqual(read(partial,'parcel',0),hero)
 for(const v of [volume,...Object.values(wind.turns)]){
    const story=windowStory(v,catalog)
    for(const p of story.pages){
       const pair=sides(v,p,catalog)
       if(!pair)continue
       assert.equal(pair.length,2)
       assert.notEqual(pair[0].as,pair[1].as)
       for(const line of pair){
          assert(line.event<=p.id)
          assert(line.day<=p.day)
          assert.doesNotMatch(line.line,/未定义|undefined|null|NaN/)
          if(v.windpage)assert(v.proof.find(t=>t.id===line.event).actors.includes(line.as))
       }
    }
 }
})
test('同一件事回到今天再问。到见面那半小时才会得到写着后来的一页',async t=>{
 const app=desk(t),{run,at,gift,town}=atTable(app)
 const ask=(who,event)=>app.town.ask('live',{who,event,question:'还记得这件事吗？现在呢？',run})
 const before=await ask(0,gift.id)
 assert.equal(before.event,gift.id)
 at(last.tried.at)
 const w=town().town
 const a=await ask(last.who,gift.id)
 assert.equal(a.event,last.tried.id)
 assert.match(a.line,/泡芙/)
 assert.deepEqual(await ask(0,gift.id),before)
 const outsider=await ask(0,last.tried.id)
 assert.notEqual(outsider.event,last.tried.id)
 assert.doesNotMatch(outsider.line,/奶油泡芙|先做了|还没告诉/)
 const state=await ask(3,gift.id)
 assert.doesNotMatch(state.line,/认出来|奶油泡芙|先做了|还没告诉/)
 assert.deepEqual(w,town().town)
 at(last.told.at-1)
 assert.deepEqual(await ask(0,gift.id),before)
 const now=at(last.told.at)
 const later=await ask(0,gift.id)
 assert.equal(later.event,last.told.id);assert.match(later.line,/也做了一回/)
 assert.equal(later.source,'local')
 const m=threads(now).find(t=>t.id===gift.b)
 assert.deepEqual(read(thisTown(now,m),'copied',0),read(volume,'parcel',0))
})
test('换过风标才能说起它的来路。只有两个人都接触过的那封信能跟上',async t=>{
 const events=new Map(),sink={frame(){},event:e=>events.set(e.id,e)}
 const part=morning(sink)
 const f=fork(part.w,false,sink),w=f.town,app=desk(t)
 const {run}=atTable(app,{w,gift:w,events})
 const ask=(who,question='屋顶小船的图案是怎么来的？')=>app.town.ask('live',{who,question,run})
 const note=threads(w).find(a=>a.from===f.delivery.id)
 const r=w.hands.ridges.at(-1)
 assert.equal((await ask(0)).event,note.returned.id)
 assert.equal((await ask(r.who)).event,note.returned.id)
 assert.equal((await ask(3)).event,null)
 assert.match((await ask(0)).line,/缺口小轮/)
 assert.equal((await ask(0,'风标上弯月勺柄带来的信呢？')).event,note.id)
 assert.equal((await ask(3,'风标上弯月勺柄带来的信呢？')).event,null)
 const a=read(wind.turns.turn,'answer',0)
 assert(a.event<note.answer.id)
 assert.equal(read(wind.turns.turn,'answer',r.who).event,note.answer.id)
 assert.equal(read(wind.turns.turn,'returned',0).event,note.returned.id)
 for(const m of threads(w)){
   const view=thisTown(w,m),list=windowStory(view,catalog).pages
   for(const page of list)for(const x of sides(view,page,catalog)||[]){
     assert(events.get(x.event)?.actors.includes(x.as),JSON.stringify({x,page}))
   }
 }
})
