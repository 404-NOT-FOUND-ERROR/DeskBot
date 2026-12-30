import assert from 'node:assert/strict'
import {preview} from './port-preview.mjs'
import {atTable} from './receipt-fixture.mjs'
import {readFileSync} from 'node:fs'
import {file} from './parcelbook.mjs'
await preview('voices',async({page:p,app,url,report,shot,click,close,phone,viewport,wait})=>{
 const link=(q,live=false)=>{
   const at=url+'/town?slot='+(live?'live':'lab')+'&spot='+q+'#port'
   return p.url()===at?p.reload({timeout:100000}):p.goto(at,{timeout:100000})
 }
 const press=k=>p.locator('[data-wb="'+k+'"]').first().click()
 const turn=()=>press('hear')
 const active=p.locator('.wbStops [aria-current="step"]')
 const own=i=>p.locator('.wbAside[data-as="'+i+'"]')
 const part=async i=>own(i).locator('p').innerText()
 const open=async(key,live=false)=>{
    await link(key,live)
    await active.waitFor({timeout:60000})
    await turn()
    assert.equal(await p.locator('.wbAside').count(),2)
    assert(!await p.locator('.wbFlat').count())
 }
 const hero=()=>part(0)
 const check=async(name,trial=true)=>{
   const issues=await p.evaluate(()=>{
     const cs=[...document.querySelectorAll('.wbAside,.wbAsideHead,.wbEar,.wbSpeaking,.wbLeaf,.wbLabel,.wbRead,.wbButtons button')]
     return cs.filter(c=>c.scrollWidth>c.clientWidth+1||/undefined|NaN|null/.test(c.innerText)).map(c=>[c.className,c.innerText.slice(0,38),c.clientWidth,c.scrollWidth])
   })
   assert.deepEqual(issues,[])
   const mark=await active.boundingBox()
   assert(mark.x>=0&&mark.y>=0&&mark.y+mark.height<=p.viewportSize().height&&mark.x+mark.width<=p.viewportSize().width)
   const pos=await p.locator('.wbAside p').evaluateAll(nodes=>nodes.map(n=>{
     const r=n.getBoundingClientRect(),a=n.closest('.wbLeaf').getBoundingClientRect()
     return Math.round(r.bottom-a.bottom)
   }))
   report.journey.push({name,pos})
   if(trial)assert.equal(await p.locator('[data-a^="askToday:"]').count(),0)
   await shot(name,260)
 }
 await open('sill&book=parcel&page=copied')
 assert.equal(await active.innerText(),'照做')
 const before=await hero()
 assert(!/自己也|做成|吃到/.test(before))
 assert.match(await part(6),/泡芙|成了/)
 await check('apart')
 await press('prev')
 assert.equal(await hero(),before)
 await check('bite')
 await press('next');await press('next')
 assert.equal(await active.innerText(),'当面')
 assert.match(await hero(),/也做了一回/)
 await check('told')
 await p.setViewportSize(phone)
 await check('phone')
 await turn()
 assert.equal(await p.locator('.wbAside').count(),0)
 await close()
 await p.setViewportSize(viewport)
 await link('windbook')
 await p.waitForSelector('.windPage')
 await click('port:ridge:open');await click('port:windStory:turn')
 await p.locator('.wbStops button').nth(10).click()
 await turn()
 assert.equal(await active.innerText(),'回去试')
 await check('tooth')
 await press('next');await check('met')
 await press('next');await check('chime')
 await close()
 const t=atTable(app)
 const all=JSON.parse(readFileSync(file)).parcel.r
 t.at(all.tried.at)
 const view='notes&entry=copied.'+all.b
 await open(view,true)
 const count=()=>app.town.archive.get.get('live').revision
 const revision=count()
 await check('current',false)
 assert.equal(await hero(),before)
 for(const [width,height]of [[320,602],[390,812],[690,398],[768,1024],[1150,716]]){
   await p.setViewportSize({width,height});await wait(178)
   await check('real-'+width,false)
 }
 await p.setViewportSize(viewport)
 const ask=async(who,id)=>{
   await own(who).locator('button').first().click()
   const q=p.locator('.chatLog .fromTown').last()
   await q.locator('small').waitFor()
   assert.doesNotMatch(await q.innerText(),/没送到|undefined|没记全/)
   assert(await q.locator('[data-a="event:'+id+'"]').count())
   return q.innerText()
 }
 assert((await ask(0,all.id)).includes(before))
 await shot('today-hero')
 await close()
 await open(view,true)
 assert.match(await ask(6,all.tried.id),/泡芙/)
 await shot('today-guest')
 await close()
 assert.equal(count(),revision)
 t.at(all.told.at)
 await open(view,true)
 assert.equal(await hero(),before)
 assert.match(await ask(0,all.told.id),/也做了一回/)
 await shot('today-later')
 await click('port:sill:told.'+all.b)
 assert.equal(await active.innerText(),'当面')
 await shot('today-source')
})
