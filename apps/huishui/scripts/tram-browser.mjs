// See a real journey in an empty world, then one after the two makers
// actually ran a Saturday stall. No write to either user slot or network.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {join} from 'node:path'
import {preview} from './port-preview.mjs'
import {cases,playMessage} from './firstprints.mjs'
import {advance,audit} from '../src/town/engine.mjs'
import {publicInk} from '../web/port/railprint.js'

await preview('tram',async({app,url,page:p,click,shot,close,state,report,phone,viewport})=>{
  p.setDefaultTimeout(52000)
  const go=async tag=>{
    await p.goto(url+'/town?slot=lab&spot=tram'+tag+'#port',{timeout:96000})
    await p.waitForSelector('.onTrack [data-a="port:rideTicket"]')
    await p.waitForFunction(()=>document.querySelector('#fieldLive')?.textContent.trim())
  }
  const frame=async(name,pause=453)=>{
    await shot(name,pause)
    const fit=await p.evaluate(()=>{
       const a=document.querySelector('dialog[open] .dlgBody')||document.querySelector('.fieldControls')
       if(!a)return true
       const b=a.getBoundingClientRect()
       const buttons=Array.from(a.querySelectorAll('button'),v=>v.getBoundingClientRect()).filter(v=>v.width)
       return a.scrollWidth<=a.clientWidth+1&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&
           buttons.every(v=>v.right<=b.right+1&&v.left>=b.left-1)
    })
    assert(fit,'Outer controls at '+name)
  }
  const ticket=async(name,token)=>{
    await click('port:rideTicket')
    await p.waitForSelector('.railSlip canvas')
    const caption=await p.locator('.railSlip p').innerText()
    assert(caption.includes(token),caption)
    const mark=await p.locator('.railSlip canvas').evaluate(o=>[o.width,o.height,o.getAttribute('aria-label')])
    assert.deepEqual(mark.slice(0,2),[2100,975])
    assert(mark[2].includes(token))
    report.journey.push(mark[2])
    await frame(name)
  }
  const keep=async(name)=>{
    const [ticket]=await Promise.all([p.waitForEvent('download'),p.locator('.railKeep').click()])
    assert(ticket.suggestedFilename().startsWith('风筝原-'))
    if(process.env.TOWN_REPORT)await ticket.saveAs(join(process.env.TOWN_REPORT,name+'.png'))
  }
  await go('')
  const before=state()
  await frame('coach')
  await click('port:saloon')
  await p.waitForSelector('[aria-label="盖回车顶"]')
  await frame('aisle',830)
  await ticket('citrus','两瓣蜜柑')
  await keep('orange')
  assert.equal(await p.locator('.railBtns [data-a^="port:sill"]').count(),0)
  await close()
  await click('port:cab:1')
  await p.waitForSelector('[aria-label="盖回车顶"]')
  await frame('change')
  await click('port:saloon')
  await frame('mint')
  await ticket('mint-green','两片薄荷叶')
  await close()
  await click('port:reset')
  assert.equal(state().tick,before.tick)
  assert.deepEqual(state().hands,before.hands)
  const c=cases[2],{w,j,m,events}=playMessage(c,c.words[1],17.5)
  assert(!publicInk(w))
  advance(j,58)
  assert.equal(publicInk(w)?.id,m.id)
  const run=randomUUID(),a=app.town.archive,sink=a.sink(run)
  for(const e of events.values())sink.event(e)
  sink.frame(w)
  a.set.run('lab',run,1,JSON.stringify(w))
  await go('&car=1&inside=1')
  await frame('two')
  await click('port:saloon')
  await frame('after-shop',1487)
  await ticket('stamp',publicInk(w).feature)
  await keep('stub')
  await click('port:sill:market.'+m.id)
  await p.waitForSelector('.wbStops [aria-current="step"]')
  assert.equal(await p.locator('.wbStops [aria-current="step"]').innerText(),'早市')
  await shot('that-day',863)
  await close()
  await p.setViewportSize(phone)
  await frame('phone')
  await ticket('pop',publicInk(w).feature)
  await close()
  await click('port:saloon')
  await frame('open')
  for(const [width,height] of [[360,742],[320,601],[530,370],[761,501],[847,589],[980,735]]){
      await p.setViewportSize({width,height})
      await frame('w'+width)
      if(width===320||width===530){await ticket('pop'+width,publicInk(w).feature);await close()}
  }
  await p.setViewportSize(viewport)
  await click('port:reset')
  await click('port:events')
  await click('port:cab:0')
  await p.waitForSelector('[aria-label="看车厢"]')
  await frame('reset')
  const current=JSON.parse(a.get.get('lab').body)
  assert.equal(current.eid,w.eid)
  assert.deepEqual(audit(current),[])
})
