// Follow a single, reproducible season and then the corresponding real
// diary in memory. No shortcuts into the renderer or pre-rendered screens.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {oldDays} from './parcelbook.mjs'
import {preview} from './port-preview.mjs'
await preview('parcel',async({app,url,page:p,click,shot,close,state,report,phone,viewport})=>{
  const book=(k)=>p.goto(url+'/town?slot=lab&spot='+k+'#port',{timeout:99000})
  const press=k=>p.locator('[data-wb="'+k+'"]').first().click()
  const heading=()=>p.locator('.wbLeaf h3').innerText()
  const current=()=>p.locator('.wbStops [aria-current="step"]').innerText()
  const tick=()=>JSON.parse(app.town.archive.get.get('lab').body).tick
  const home=state().tick
  const live=()=>app.town.archive.get.get('live')?.body
  const original=live()
  const warnings=[]
  p.on('console',m=>{if(m.text().includes('小景未开启'))warnings.push(m.text())})
  await book('sill&book=parcel')
  await p.waitForSelector('.wbStops [aria-current="step"]')
  const lab=tick()
  for(const [i,label] of ['入镇','拾起','碰面','习惯','回音','入镇','拾起','碰面','起稿','习惯','回音','回礼','尝过','照做','当面'].entries()){
    if(i)await press('next')
    assert.equal(await current(),label)
    if([3,7,9,11,12,13,14].includes(i))await shot('p'+i,622)
    assert.equal(await p.locator('.wbCanvas:visible').count(),1)
    if(i===11){
      await press('closer')
      await shot('stamps')
      await press('freeze')
      const [card]=await Promise.all([p.waitForEvent('download'),press('print')])
      if(process.env.TOWN_REPORT)await card.saveAs(join(process.env.TOWN_REPORT,'present.png'))
      await press('trace')
      assert.match(await p.locator('.wbLeaf').innerText(),/卖掉/)
      await press('read')
    }
    if(i===13){
      await press('trace')
      assert.match(await p.locator('.wbRank').innerText(),/泡芙/)
      await shot('compare')
      await press('read')
    }
  }
  await press('samples')
  await press('season')
  assert.equal(await current(),'入镇')
  await close()
  assert.equal(tick(),lab)
  assert.equal(state().tick,home)
  const {events,w}=oldDays(190)
  const run=randomUUID(),a=app.town.archive,sink=a.sink(run)
  assert.equal(app.town.store.db.prepare('pragma database_list').get().file,'')
  for(const e of events.values())sink.event(e)
  sink.frame(w)
  a.set.run('lab',run,1,JSON.stringify(w))
  const r=w.hands.parcels.find(t=>t.told&&t.key==='loaf')
  await book('notes&entry=parcel.'+r.b)
  await p.waitForSelector('.wbStops [aria-current="step"]')
  assert.match(await heading(),/麦穗面包/)
  await shot('local')
  await press('mine.'+r.a)
  assert.equal(await current(),'习惯')
  await press('next')
  while(await current()!=='回音'&&await p.locator('[data-wb=next]').count())await press('next')
  await press('present.'+r.b)
  assert.equal(await current(),'回礼')
  await p.setViewportSize(phone)
  await shot('phone-local')
  await p.setViewportSize({width:360,height:650})
  await book('sill&book=parcel&page=copied')
  await p.waitForSelector('.wbStops [aria-current="step"]')
  assert.equal(await current(),'照做')
  await shot('phone-rank')
  assert.deepEqual(warnings,[])
  assert.equal(live(),original)
  assert.equal(state().tick,w.tick)
  assert.equal(tick(),w.tick)
  report.when={day:r.day,key:r.key,attempt:r.attempt.day,reported:r.told.day}
})
