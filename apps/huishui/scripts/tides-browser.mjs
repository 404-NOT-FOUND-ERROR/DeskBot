// End-to-end checks for both shore players in a disposable town.
import assert from 'node:assert/strict'
import {preview} from './port-preview.mjs'
import {offshore} from './natural-shore.mjs'
import {turtleStory} from '../web/port/strand.js'
import {audit} from '../src/town/engine.mjs'
await preview('tides',async({app,url,page:p,wait,click,close,reload,shot,report,state,viewport,phone})=>{
 const {half,arrival}=offshore()
 const v=app.town.run('lab'),t=half.estates.passage
 const fill=w=>app.town.archive.set.run('lab',v.run,v.revision+1,JSON.stringify(w))
 const tab=async()=>{await p.keyboard.press('p');await p.locator('dialog .ashTabs').waitFor()}
 const act=q=>click('port:'+q)
 const watch=async name=>{
   await p.locator('#shoreDock .bookViewer').waitFor()
   await shot(name,3031)
 }
 const clean=async()=>{
    const boxes=await p.locator('header nav,header .toolbar,header .brand').evaluateAll(ns=>ns.filter(n=>n.offsetParent).map(n=>n.getBoundingClientRect().toJSON()))
    for(const b of boxes)for(const a of boxes)if(a!==b){
       const ux=Math.min(a.right,b.right)-Math.max(a.left,b.left)
       const uy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
       assert.ok(ux<=1||uy<=1,'header collision '+JSON.stringify(boxes))
    }
 }
 const api=[]
 const auditRequest=req=>{
    if(!req.url().startsWith(url+'/')||req.url().includes('/api/')||req.method()!=='GET')api.push(req.url())
 }
 p.on('request',auditRequest)
 await p.goto(url+'/shore.html#turtle')
 await p.waitForSelector('body[data-state=ready]')
 assert.equal(await p.locator('#filmstrip button').count(),14)
 for(const [sel,name,time] of [[0,'dew'],[1,'petals'],[3,'awaken',3627],[4,'traveller',1682],[5,'moon',2415],[6,'sunlight',1155],[7,'plate'],[8,'plan'],[13,'bloom',2983]]){
    await p.locator('#filmstrip [data-seek="'+sel+'"]').click()
    await shot(name,time||1455)
    const title=await p.locator('#titles').innerText()
    assert.doesNotMatch(title,/undefined|NaN|null/)
    report.journey.push([sel,title])
 }
 const facts=async sel=>{
    await p.locator('#filmstrip [data-seek="'+sel+'"]').click()
    await p.locator('#details').click();await p.waitForSelector('#source[open]')
    assert.match(await p.locator('#facts').innerText(),/自然推演/)
    await shot('facts-'+sel);await close()
 }
 await facts(4)
 await facts(3)
 for(const [width,height] of [[320,680],[360,780],[390,844],[745,912],[780,550],[813,900],[901,638],[1024,766],[1178,630],[1389,950]]){
    await p.setViewportSize({width,height});await wait(130);await clean()
 }
 await p.setViewportSize(phone)
 await p.locator('[data-route="turtle/3"]').click()
 await shot('phone-awake',3131)
 await p.locator('#next').click()
 await shot('phone-ride',1950)
 await p.locator('#next').click()
 await shot('phone-arrive',2213)
 await p.locator('[data-page=story]').click()
 await p.waitForFunction(()=>document.querySelector('#filmstrip').children.length===26)
 await p.locator('[data-page=turtle]').click()
 await p.waitForFunction(()=>document.querySelector('#filmstrip').children.length===14)
 await p.locator('#paths button').last().click();await p.waitForSelector('#titles:has-text("合建")')
 await shot('phone-plans',2354)
 assert.deepEqual(api,[])
 p.removeListener('request',auditRequest)

 fill(half)
 await p.setViewportSize(viewport)
 await reload()
 await tab()
 await p.locator('.voyageBar').waitFor()
 await shot('town')
 await act('houses:chart')
 await p.locator('#bankAtlas').waitFor()
 await shot('sailing')
 await act('deed:'+t.from)
 await p.locator('.voyageBar').waitFor()
 assert.equal(await p.locator('dialog [data-a*="weatherLot:"]').count(),0)
 await shot('old-bank')
 await act('bank:'+t.from+'.sail')
 await p.locator('.roofStrip').waitFor()
 await shot('live',1691)
 assert.equal(half.tick,state().tick)
 await act('deed:'+t.from)
 await act('turtleLog:'+t.depart)
 await p.locator('#shoreDock .bookViewer').waitFor()
 assert.equal(state().tick,half.tick)
 await tab()
 await p.locator('.voyageBar').waitFor()
 await act('growLot:moored.'+t.to)
 await p.locator('#shoreDock .leafStory:has-text("停下")').waitFor()
 await watch('landed')
 const after=state()
 assert.equal(after.tick,t.due)
 assert.ok(after.estates.lands[t.to]&&!after.estates.passage)
 assert.deepEqual(audit(after),[])
 await act('deed:'+t.to)
 await shot('seedling')
 await act('growLot:commons.'+t.to)
 await watch('opening')
 assert.equal(state().estates.lands[t.to].opened,arrival.estates.lands[t.to].opened)
 await reload()
 await tab()
 await act('houses:chart')
 await p.locator('#bankAtlas').waitFor()
 await shot('chart')
 await act('deed:'+t.from)
 await p.locator('.voyageBar').waitFor()
 await shot('where')
 await act('deed:'+t.to)
 await p.locator('dialog .ashSteps').waitFor()
 await shot('new')
 const film=turtleStory(state(),t,i=>i)
 assert.equal(film.length,13)
 await act('turtleLog:'+t.depart)
 await p.locator('#shoreDock .bookViewer').waitFor()
 await p.locator('#shoreDock [aria-label="下一页"]').click()
 await shot('seen')
 await p.setViewportSize(phone)
 await tab()
 await act('houses:chart');await p.locator('#bankAtlas').waitFor()
 await shot('phone-chart')
 await act('deed:'+t.to)
 await p.locator('dialog .ashSteps').waitFor()
 await shot('phone-here')
 report.witness.push('First 155 days, including the sea passage, reproduced after restoring halfway')
})
