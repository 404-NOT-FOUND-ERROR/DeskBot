// A genuine open week in a private in-memory run. No fast-forward of a
// user save and no fake sale. The owner can supply a private sign.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {preview} from './port-preview.mjs'
import {cases,playMessage} from './firstprints.mjs'
import {audit} from '../src/town/engine.mjs'
await preview('ribbon',async({app,url,page:p,click,shot,close,state,report,phone,viewport})=>{
  const c=cases[2],{w,m,events}=playMessage(c,c.words[1],17.5)
  assert(m.invite&&!m.market)
  const run=randomUUID(),a=app.town.archive,sink=a.sink(run)
  assert.equal(app.town.store.db.prepare('pragma database_list').get().file,'')
  for(const e of events.values())sink.event(e)
  sink.frame(w)
  a.set.run('lab',run,1,JSON.stringify(w))
  const go=k=>p.goto(url+'/town?slot=lab&spot='+k+'#port',{timeout:103000})
  const book=()=>p.waitForSelector('.wbStops [aria-current="step"]',{timeout:55000})
  const current=()=>p.locator('.wbStops [aria-current="step"]').innerText()
  const enter=async()=>{
    await p.goto(url+'/town?slot=lab#port',{timeout:102000})
    await p.waitForSelector('#portFocus .wbBookmark')
  }
  await enter()
  await shot('unread',1050)
  await go('notes&entry=invite.'+m.id)
  await book()
  assert.equal(await current(),'约摊')
  await p.locator('[data-wb=ribbon]').click()
  assert.equal(await p.locator('[data-wb=ribbon]').getAttribute('aria-pressed'),'true')
  await shot('fold')
  assert.equal(JSON.parse(a.get.get('lab').body).tick,w.tick)
  await close()
  await p.reload()
  await book()
  await close()
  await enter()
  assert.equal(await p.locator('.wbSlip:visible').count(),0)
  await click('port:sill')
  await book()
  assert(['留货','约摊'].includes(await current()))
  await click('market')
  await p.waitForSelector('.fairPair')
  await click('toMarket')
  await p.waitForSelector('[data-a="port:sill:market.'+m.id+'"]')
  const after=JSON.parse(a.get.get('lab').body)
  assert.deepEqual(audit(after),[])
  assert.equal(after.markets.current.shared.id,m.id)
  await enter()
  const link='#portFocus .wbSlip button[data-a^="port:glance"]'
  await p.waitForSelector(link,{timeout:10000})
  report.first=await p.locator(link).innerText()
  await shot('market',715)
  const token=await p.locator(link).getAttribute('data-a')
  const now=after.hands.pages.find(q=>q.id===m.id)
  assert.equal(token,'port:glance:'+now.market.id)
  for(const size of [{width:1024,height:712},{width:768,height:890},{width:360,height:720},phone]){
    await p.setViewportSize(size)
    await shot('w'+size.width,573)
    assert(await p.locator(link).isVisible())
    const targets=await p.evaluate(()=>{
      const els=['#portFocus','#portNav','#portTools','.wbSlip','#portGuide'].map(q=>document.querySelector(q))
      return els.map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})
    })
    for(let i=0;i<4;i++)for(let j=i+1;j<5;j++){
      const [l,t,r,b]=targets[i],[x,y,z,u]=targets[j]
      if(z>x)assert.ok(r<=x||z<=l||b<=y||u<=t,JSON.stringify({targets,i,j,size}))
    }
  }
  await p.locator(link).click()
  await book()
  assert(['早市','错过'].includes(await current()))
  await shot('read')
  await close()
  await enter()
  assert.equal(await p.locator(link).count(),0)
  const folded=JSON.parse(await p.evaluate(()=>localStorage.getItem('huishui.sill.fold.1')))[0]
  assert.equal(folded.id,m.id)
  assert.equal(folded.seen,now.market.id)
  assert(!JSON.stringify(folded).includes(w.name))
  await click('port:sill')
  await book()
  assert(['早市','错过'].includes(await current()))
  await p.locator('[data-wb=ribbon]').click()
  assert.equal(await p.locator('[data-wb=ribbon]').getAttribute('aria-pressed'),'false')
  await close()
  assert.equal(JSON.parse(a.get.get('lab').body).tick,after.tick)
  report.journey.push('夹书签、重开、过早市、看新纸条、收起、取下书签，阅读不动日历')
})
