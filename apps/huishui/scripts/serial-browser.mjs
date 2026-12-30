// One pair can be followed through the lab and the real-time calendar.
// Only the injected in-memory world clock advances. Chrome keeps its own time.
import {preview} from './port-preview.mjs'
import {serials} from '../web/port/afterward.js'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

await preview('serials',async({app,url,page:p,ready,close,click,shot,reload,state,report,phone,viewport})=>{
 const seen=sel=>p.waitForSelector(sel)
 const active=()=>p.locator('.pinPair').getAttribute('data-a').then(t=>t.split(':').at(-1))
 const toggle=async id=>{await click('port:dogear:'+id);await seen('.pinPair[aria-pressed=true]')}
 const fit=async()=>assert.ok(await p.locator('.dlgBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 const cover=async()=>{
   await p.keyboard.press('k')
   await seen('.serialReader')
   await fit()
   return active()
 }
 const play=async id=>{
   await click('port:showPair:'+id)
   await seen('.chapterMain')
   const n=await p.locator('.chapterDots button').count()
   assert.ok(n>=1&&n<=4)
   for(let i=0;i<n;i++){
     await shot('act-'+i,1183)
     assert.ok((await p.locator('.chapterMain h3').innerText()).length>2)
     await click('port:chapter:next')
   }
   await seen('.serialReader')
   return n
 }
 const move=(body)=>app.town.run('lab',{body,expected:app.town.run('lab').revision,rid:randomUUID()})
 move({op:'nextFlight'})
 await reload()
 const start=state(),id=await cover()
 await shot('edition')
 await toggle(id)
 await shot('pinned')
 await click('port:nextStory:'+id)
 await seen('.pinPair:not([data-a="port:dogear:'+id+'"])')
 await click('port:later:'+id)
 await seen('[data-a="port:dogear:'+id+'"]')
 const n=await play(id)
 await click('port:chooseDate:'+id)
 await shot('question')
 await click('port:waitPair:'+id)
 await seen('.pairVisit')
 await shot('reply')
 const after=state()
 assert.ok(after.tick>start.tick&&after.tick<=start.tick+7*48)
 const present=await p.locator('.pairVisit [data-a^="port:follow"]').count()
 if(present){
   await p.locator('.pairVisit [data-a^="port:follow"]').click()
   await shot('face-to-face',3600)
 }else await close()
 await p.setViewportSize(phone)
 await reload()
 assert.equal(await cover(),id)
 await seen('.pinPair[aria-pressed=true]')
 await shot('narrow')
 const which=p.locator('.pairPick').first()
 const other=await which.getAttribute('data-other')
 const newId=[...Array(12).keys()].find(i=>!id.split('.').includes(String(i)))
 await which.selectOption(String(newId))
 const selected=[newId,+other].sort((a,b)=>a-b).join('.')
 await seen('.pinPair[data-a="port:dogear:'+selected+'"]')
 await toggle(selected)
 await fit()
 await shot('second')
 await click('port:later:'+id)
 await seen('.pinPair[data-a="port:dogear:'+id+'"]')
 await click('port:dogear:'+id)
 await seen('.pinPair[aria-pressed=false]')
 await p.locator('.pairBottom [data-a^="restore:"]').click()
 await p.getByRole('button',{name:'从这里开始'}).click()
 await p.waitForSelector('dialog[open]',{state:'hidden'})
 await ready()
 assert.deepEqual(state().circle,start.circle)
 assert.equal(state().tick,start.tick)
 await click('roster')
 await click('port:later')
 await seen('.serialReader')
 assert.equal(await p.locator('.shelfRow').count(),0,'A new branch cannot inherit a future cursor')
 await close()
 report.journey.push({lab:id,moments:n,from:start.tick,to:after.tick,met:!!present,restore:state().tick})

 let now=Date.UTC(2026,4,2,5,0)
 app.town.clock=()=>now
 app.town.run('live')
 now+=86400000*6
 await p.setViewportSize(viewport)
 await p.goto(url+'/town?slot=live')
 await ready()
 const watched=await cover()
 assert.equal(await p.locator('[data-a^="port:chooseDate"]').count(),0)
 await toggle(watched)
 const then=app.town.run('live').town
 const old=serials(then).find(row=>row.id===watched).latest
 await close()
 await p.goto('about:blank')
 let unread,day=0
 do{
   now+=86400000
   const today=app.town.run('live').town
   unread=serials(today,{[watched]:old}).find(q=>q.unread)
 }while(!unread&&++day<35)
 assert.ok(unread)
 await p.goto(url+'/town?slot=live')
 await ready()
 await shot('returning')
 await click('roster')
 await seen('[data-a="port:later"]')
 assert.match(await p.locator('dialog [data-a="port:later"]').innerText(),/有下文/)
 await shot('new-story')
 await click('port:later')
 await seen('.serialReader .pairBeat.fresh')
 assert.equal(await active(),watched)
 await shot('read')
 await close()
 await click('roster')
 assert.doesNotMatch(await p.locator('dialog [data-a="port:later"]').innerText(),/有下文/)
 await close()
 assert.equal(app.town.run('lab').town.tick,start.tick)
 report.journey.push({live:watched,from:old,found:unread.latest})
})
