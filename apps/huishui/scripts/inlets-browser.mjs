import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {outlets} from '../src/town/tidings.mjs'
import {fixture,trials} from '../src/town/station.mjs'
import {sensors} from '../src/town/observatory.mjs'
import {preview} from './port-preview.mjs'
await preview('tidings',async({app,page:p,url,reload,ready,click,close,shot,state,report,wait,phone,viewport})=>{
 const see=q=>p.waitForSelector(q)
 const fit=async()=>assert.ok(await p.locator('dialog .dlgBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 const open=async()=>{await p.keyboard.press('o');await see('.inletBanner');await fit()}
 const press=async q=>p.locator('dialog[open] [data-a^="port:'+q+'"]:visible').first().click()
 await reload()
 const kit=action=>p.click('[data-kit="'+action+'"]')
 const prop=part=>p.click('[data-prop="'+part+'"]')
 const capture=async action=>{
   const [download]=await Promise.all([p.waitForEvent('download'),action()])
   const data=readFileSync(await download.path())
   if(download.suggestedFilename().endsWith('.glb')){
     assert.equal(data.readUInt32LE(0),0x46546c67)
     assert.equal(data.readUInt32LE(8),data.length)
     return JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
   }
   return JSON.parse(data)
 }
 let copy,script
 const replay=async data=>p.setInputFiles('#reelData',{name:'replay.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 const first=state().tick
 await open()
 await shot('first')
 await press('inbox:lab');await see('#inletText')
 await p.fill('#inletText','两个地方在河边开会，签署了一份协议')
 await press('translate')
 await see('[data-a="port:plantRelic:truce"]')
 assert.equal(state().tick,first)
 assert.ok(!state().tidings)
 await shot('fold')
 await close()
 for(const k of ['snow','voyage','frog','magnet','discover']){
   await open();await press('inbox:lab');await press('fold:'+k);await fit()
   await press('plantRelic:'+k)
   await see('#portFocus [data-a^="port:relic"]')
   const origin=state().tidings.recent.at(-1)
   assert.equal(origin.state,'waiting')
   await shot(k,3060)
   await click('port:relic:'+origin.id)
   if(k==='snow'){
     await press('reel:')
     await see('#boxTime')
     assert.equal(await p.locator('[data-act]').count(),1)
     assert.equal(await p.locator('[data-prop="work"]').count(),0)
     await kit('back')
     await see('.parcelSteps')
   }
   await press('awaitCurrent:')
   // The fifth object lands on an empty street. Its stay is finite.
   if(k==='discover'){
     await p.waitForFunction(()=>document.querySelector('.parcelSteps')?.textContent.includes('下一站'))
     const missed=state().tidings.recent.find(t=>t.id===origin.id)
     assert.equal(missed.state,'gone')
     assert.deepEqual(missed.route.map(t=>t.kind),['waiting','gone'])
     assert.equal(missed.work,undefined)
     assert.equal(missed.route.at(-1).tick,missed.pickBy+1)
     assert.equal(await p.locator('.parcelSteps [data-a^="port:parcelView"]').count(),1)
     await shot('passed')
     await press('reel:')
     await see('#boxTime')
     assert.equal(await p.locator('[data-prop="work"]').count(),0)
     await kit('back');await see('.parcelSteps');await close()
     continue
   }
   await see('#portFocus [data-a^="port:relic"]')
   const done=state().tidings.recent.find(t=>t.id===origin.id)
   assert.ok(await p.locator('#portFocus [data-a="port:relic:'+origin.id+'"]').count())
   assert.equal(done.id,origin.id)
   assert.equal(done.state,'made')
   await shot(k+'-done',950)
   await click('port:relic:'+origin.id)
   await fit()
   report.journey.push({k,carrier:done.carrier,where:done.place,finder:done.find.who,artist:done.work.who})
   if(k==='frog'||k==='snow')await shot(k+'-log')
   if(k==='frog'){
     const tick=state().tick
     await press('reel:')
     await see('#boxTime')
     assert.equal(await p.locator('[data-act]').count(),done.route.length)
     await p.locator('[data-act]').last().click()
     await shot('frog-clip')
     copy=await capture(()=>kit('log'))
     assert.equal(copy.format,'huishui.parcel/1')
     assert.equal(copy.trigger,k)
     assert.deepEqual(copy.route.map(r=>r.kind),done.route.map(r=>r.kind))
     assert(copy.route.every(r=>!r.name&&!r.label&&!r.at))
     for(const part of ['courier','arrival','work']){
       const m=await capture(()=>prop(part))
       assert.equal(m.scenes[0].extras.recipe.part,part)
     }
     script=await capture(()=>kit('story'))
     assert.equal(script.scenes[0].extras.recipe.scenario,k)
     assert.equal(tick,state().tick)
     await kit('back')
     await see('.parcelSteps')
   }
   await close()
 }
 await p.setViewportSize(phone)
 await open();await press('inbox:logs');await see('#reelLoad')
 const unchanged=state().tick
 await replay({...copy,carrier:'unknown'})
 await wait(175)
 assert.equal(await p.locator('#boxTime').count(),0)
 await replay(copy);await see('#boxTime');await fit()
 await p.locator('[data-act]').last().click()
 assert.deepEqual(await capture(()=>kit('story')),script)
 assert.equal(unchanged,state().tick)
 await shot('phone-reel')
 await kit('back');await see('#reelLoad');await close()
 await open();await shot('phone-inbox')
 await press('inbox:logs');await p.locator('.inletTile').first().click();await fit();await shot('phone-log')
 await press('parcelView');await see('#portFocus [data-a^="port:relic"]')
 await shot('phone-whale',2700)
 await open();await press('inbox:sources');await p.locator('#inletChat').check();await click('port:keepRules')
 await p.waitForFunction(()=>!document.querySelector('dialog[open]')||document.querySelector('#inletChat')?.checked)
 await wait(402)
 assert.ok(state().tidings.owner)
 await close()
 await p.evaluate(async()=>{const m=await import('/town/letters.js');m.chat(0)})
 await p.fill('#questionText','我想在食堂边当一只青蛙')
 await p.locator('form#question button[type="submit"]').click()
 await wait(1308)
 const personal=state().tidings.recent.at(-1)
 assert.equal(personal.k,'frog');assert.equal(personal.owner,0)
 assert.ok(!JSON.stringify(state()).includes('我想在食堂边'))
 await shot('phone-voice')
 await close()
 let calls=0
 app.town.dispatch.read=async url=>{
   calls++
   if(url===sensors.wave.url)return new Response(fixture(trials.swell,Date.now()))
   if(url===sensors.wind.url)return new Response(fixture(trials.sunBraid,Date.now()))
   if(url.includes('swpc'))return Response.json([{Kp:5,time_tag:new Date().toISOString().slice(0,19)}])
   return new Response('<rss><item><title>远方的艺术展</title><pubDate>'+new Date().toUTCString()+'</pubDate></item></rss>')
 }
 app.town.weather.read=async()=>Response.json({current:{temperature_2m:10,wind_speed_10m:3,weather_code:61,time:Math.floor(Date.now()/1000)}})
 await p.goto(url+'/town?slot=live');await ready()
 await open();await press('inbox:sources');await fit()
 await shot('phone-connection')
 await p.setViewportSize(viewport)
 await press('allInlets')
 await p.locator('#inletKeep').check()
 await press('openInlets');await wait(1400)
 await press('reloadSources');await wait(668)
 await shot('linked')
 assert.equal(calls,Object.keys(outlets).length)
 let view=app.town.run('live')
 assert.equal(view.weather.current.kind,'rain')
 assert.deepEqual([...view.news.keys].sort(),Object.keys(outlets).sort())
 for(const name of ['wave','wind'])assert.equal(view.news.results[name]?.approved,1)
 assert.equal(view.town.tidings.link.shanghai,true)
 await press('offInlets');await wait(900)
 view=app.town.run('live')
 assert.deepEqual(view.news.keys,[]);assert.ok(!view.weather.enabled);assert.ok(!view.town.tidings.link)
 await shot('disconnected')
})
