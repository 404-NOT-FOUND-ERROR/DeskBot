// Scripted walk from the copperworker's room to the companion's. Both
// visitations execute against a throwaway, real 9-day archive.
import {strict as assert} from 'node:assert'
import {randomUUID} from 'node:crypto'
import {cases,playMessage} from './firstprints.mjs'
import {preview} from './port-preview.mjs'
import {shelfFor,editions} from '../web/port/pegs.js'
await preview('windows',async({page:p,app,url,shot,click,close,wait,viewport,phone,state,report})=>{
  assert.equal(app.town.store.db.prepare('pragma database_list').get().file,'')
  const {w,m,events}=playMessage(cases[0],cases[0].words[0],9)
  const run=randomUUID()
  const db=app.town.archive
  const sink=db.sink(run)
  for(const e of events.values())sink.event(e)
  sink.frame(w)
  db.set.run('lab',run,1,JSON.stringify(w))
  assert(m.answer&&!m.returned)
  const host=m.who
  assert(shelfFor(w,host).some(x=>x.id===m.id))
  assert(shelfFor(w).some(x=>x.id===m.id))
  const startTick=state().tick
  const mode=async s=>{
    await p.goto(url+'/town?slot=lab&spot=room-'+s+'#port',{timeout:75000})
    await p.waitForSelector('.roofStrip .roofDesc',{timeout:49000})
  }
  const step=async text=>{
    const el=p.locator('.wbStops [aria-current="step"]')
    await el.waitFor({timeout:9200})
    assert.equal(await el.innerText(),text)
  }
  p.setDefaultTimeout(13500)
  await mode(host)
  await shot('neighbour',1209)
  await click('port:workroom:'+host+'.pane')
  await shot('sail',875)
  await p.mouse.click(viewport.width*.501,viewport.height*.494)
  await step('回去试')
  await shot('reply')
  await click('port:workroom:0.pane')
  await shot('ours',957)
  await p.mouse.click(viewport.width*.504,viewport.height*.498)
  await step('习惯')
  await shot('souvenir')
  await close()
  await p.setViewportSize(phone)
  await shot('phone')
  await click('port:workroom:0')
  await shot('phone-room')
  await p.setViewportSize(viewport)
  await mode(host+'-pane')
  await shot('fast')
  await p.mouse.click(viewport.width*.494,viewport.height*.628)
  await step('回去试')
  await close()
  const rack=editions(w.estates.houses[0])
  assert.equal(rack.length,3)
  await mode('0-case')
  await shot('samples',1271)
  const inspectJob=async(i,x,y)=>{
    const receipt=p.waitForResponse(q=>q.url().includes('detail')||q.request().postData()?.includes('detail'),{timeout:10200})
    await p.mouse.click(x,y)
    const res=await receipt
    const ev=(await res.json()).event
    assert.equal(ev.id,rack[i].id)
    assert.equal(ev.item,rack[i].k)
    await p.waitForSelector('.storyDialog')
    await shot('work'+i)
    await close()
  }
  await inspectJob(1,viewport.width*.5,viewport.height*.353)
  await inspectJob(0,viewport.width*.392,viewport.height*.325)
  await inspectJob(2,viewport.width*.609,viewport.height*.333)
  await p.setViewportSize(phone)
  await shot('samples-phone')
  await p.setViewportSize(viewport)
  await click('port:workroom:0')
  await shot('room-again')
  assert.equal(state().tick,startTick)
  report.witness.push({entry:m.id,heard:m.returned?.id??null,friendFinished:m.answer.id,day:w.day,peerCards:shelfFor(w,host).length,homeCards:shelfFor(w).length})
})
