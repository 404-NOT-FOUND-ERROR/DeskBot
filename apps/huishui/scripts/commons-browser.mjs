// Two different shores sharing one batch, from the empty marsh to the cook's door.
import {preview} from './port-preview.mjs'
import assert from 'node:assert/strict'
await preview('commons', async({page:p,click,reload,close,wait,state,shot,report,phone,viewport})=>{
 const see=sel=>p.waitForSelector(sel)
 const action=q=>click('port:'+q)
 const go=async(k,v)=>p.evaluate(async([k,v])=>(await import('/port/hud.js')).portAction(k,v),[k,v])
 const open=async()=>{await p.keyboard.press('p');await see('dialog .ashTabs')}
 const view='#shoreDock .bookViewer'
 const read=async(name,sel='dialog .dlgBody',delay=650)=>{
    await see(sel)
    await shot(name,delay)
    const r=await p.locator(sel).first().evaluate(n=>[n.scrollWidth,n.clientWidth,n.getBoundingClientRect().top,n.getBoundingClientRect().bottom,innerHeight])
    assert.ok(r[0]<=r[1]+1&&r[2]>=-1&&r[3]<=r[4]+1,name+' bounds '+r)
 }
 const bank=()=>state().estates.lands.plume
 const record=()=>state().estates.houses[0]
 const bankSheet=async()=>{await action('deed:plume');await see('.ashSteps')}
 await reload()
 await open()
 await action('houses:chart');await action('deed:plume')
 await read('waters')
 await action('weatherLot:river.plume')
 await read('shoal',view,2615)
 await bankSheet()
 await read('potential')
 assert.equal(bank().phase,1)
 await action('growLot:commons.plume')
 await read('wheel',view,2978)
 const r=bank()
 assert.ok(r.common&&r.bundle&&r.phase===6)
 assert.ok(r.proposal.from!==r.first.from&&r.history.some(e=>e.type==='commonsBridge'))
 report.journey.push(...r.history.map(e=>[e.day,e.title]))
 await bankSheet()
 assert.equal(await p.locator('.foundThing').count(),2)
 await read('two-moments')
 await action('bank:plume.pan');await read('island','.roofStrip',1731)
 const time=state().tick
 await p.keyboard.press('t')
 await see('#roaming .roamName')
 let shown=false
 for(let q=0;q<9;q++){
   await wait(400)
   const label=await p.locator('#roaming .roamName').innerText()
   if(/萤草屿|水车苗圃/.test(label)){
      await read('roam','#roaming',1180)
      shown=true
      break
   }
   await p.keyboard.press('ArrowRight')
 }
 assert.ok(shown,'The resident tour could not find the new shore')
 await p.keyboard.press('t')
 assert.equal(state().tick,time)
 await open()
 await action('houses:rooms')
 await action('tenancy:0')
 await action('growLot:frog..0')
 await see(view)
 await wait(805)
 const h=record(),depot=bank(),loan=depot.loans[0]
 assert.ok(loan&&!depot.bundle&&loan.lot===h.lot&&loan.day>r.history.at(-1).day)
 const log=state().estates.lands[h.lot].history
 assert.ok(log.some(v=>v.borrow?.k==='plume'&&v.id===loan.id))
 report.journey.push(...log.map(e=>[e.day,e.title]))
 await open();await action('houses:notes')
 await read('neighbors')
 const now=state().tick
 await action('shoreThread:'+h.lot);await see(view)
 await wait(435)
 await action('yardTurn:swap')
 await read('intro',view,1960)
 assert.match(await p.locator('.leafStory').innerText(),/改道的水纹/)
 await action('yardTurn:next')
 await read('second-page',view,2407)
 assert.match(await p.locator('.leafStory').innerText(),/露出了水面/)
 await action('yardTurn:prev');await wait(490)
 await action('relic:'+r.first.from)
 await read('source')
 await action('shoreThread:plume')
 await see(view);await wait(690)
 await action('yardTurn:swap')
 const count=Number((await p.locator('.leafControls small').innerText()).split('/').at(-1))
 assert.ok(count>=13)
 let looted=false
 await go('sound')
 for(let i=1;i<count;i++){
   await action('yardTurn:next')
   await wait(474)
   const text=await p.locator('.leafStory').innerText()
   if(text.includes('韧藤')){
      await read('used-on-bridge',view,2621)
      assert.match(text,/省下/)
      looted=true
   }
   if(text.includes('雨琴'))await read('rain',view,727)
 }
 await read('last',view,2207)
 assert.ok(looted)
 assert.match(await p.locator('.leafStory').innerText(),/荷叶小食堂/)
 await go('sound')
 assert.equal(state().tick,now)
 await open()
 await action('houses:chart');await bankSheet()
 await read('loan')
 await action('pageLot:'+loan.id)
 await read('used-here')
 assert.match(await p.locator('dialog[open]').innerText(),/韧藤/)
 await bankSheet()
 await p.setViewportSize(phone)
 await read('phone-ledger')
 await action('bank:plume')
 await read('phone-wheel','.roofStrip',2244)
 await open();await action('houses:rooms');await action('tenancy:0')
 await read('phone-house')
 await p.setViewportSize(viewport)
 await action('workroom:0')
 await read('chef-room','.roofStrip',1437)
 await go('site','home')
 await shot('hanging-sign',2424)
 await go('pocket','home')
 await shot('keepsakes',1944)
 await reload()
 assert.deepEqual(bank().loans,depot.loans)
 await open();await action('houses:chart');await bankSheet()
 await read('persisted')
 await close()
})
