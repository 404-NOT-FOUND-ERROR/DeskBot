// Walk between actual homes after a long unattended season. Keep the clock,
// database and contacts completely separate from the two persistent towns.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {preview} from './port-preview.mjs'
import {begin,audit,advance} from '../src/town/engine.mjs'
import {cabinet} from '../web/port/folds.js'

await preview('folds',async({app,url,page:p,click,shot,close,state,report,phone,viewport})=>{
  const run=randomUUID(),a=app.town.archive,sink=a.sink(run)
  assert.equal(app.town.store.db.prepare('pragma database_list').get().file,'')
  const seed='窗前的风'
  const j=begin({seed,frontier:true,circle:true,at:Date.parse('2026-04-07T06:00:00+08:00'),tz:480},{event:sink.event,frame(){}})
  advance(j,190*48)
  const {w}=j
  assert.deepEqual(audit(w),[])
  const lights=cabinet(w)
  assert.equal(new Set(lights.map(q=>q.field)).size,4)
  sink.frame(w)
  a.set.run('lab',run,1,JSON.stringify(w))
  const lab=state().tick,live=app.town.archive.get.get('live')?.body
  const go=k=>p.goto(url+'/town?slot=lab&spot='+k+'#port',{timeout:94000})
  const step=async t=>{
    const el=p.locator('.wbStops [aria-current="step"]')
    await el.waitFor({timeout:12500})
    assert.equal(await el.innerText(),t)
  }
  const home=async()=>p.waitForSelector('.roofStrip .roofDesc',{timeout:30000})
  const who=(q,i=0)=>'port:workroom:'+i+'.fold.'+q.who
  await go('room-0')
  await home()
  await shot('ceiling',1333)
  await click('port:workroom:0.fold')
  for(const [i,t] of lights.entries()){
    await home()
    await shot(t.field,935)
    assert.ok((await p.locator('.roofStrip').innerText()).includes(t.name))
    if(i===0)await p.mouse.click(viewport.width*.5,viewport.height*.485)
    else await p.locator('.leafControls [data-a="port:sill:fold.'+t.b.id+'"]').click()
    await step('合折')
    await shot('made-'+t.field,864)
    if(i===0){
      await p.locator('[data-wb="mine.'+t.a.id+'"]').click()
      await step('习惯')
      await shot('source')
      await p.locator('[data-wb="keepsake.'+t.b.id+'"]').click()
      await step('合折')
      await click(who(t,t.who))
      await home()
      await shot('other',1270)
      await click(who(t))
      await home()
    }else await close()
    if(i+1<lights.length)await click(who(lights[i+1]))
  }
  await p.setViewportSize(phone)
  await shot('phone',1188)
  const old=lights.at(-1)
  await p.locator('.leafControls [data-a="port:sill:fold.'+old.b.id+'"]').click()
  await step('合折')
  await shot('phone-fold')
  await p.locator('[data-wb="mine.'+old.b.id+'"]').click()
  await step('习惯')
  await shot('phone-later')
  await go('notes&entry=fold.'+old.b.id)
  await step('合折')
  assert.equal(state().tick,lab)
  assert.equal(app.town.archive.get.get('live')?.body,live)
  assert.equal(JSON.parse(a.get.get('lab').body).tick,w.tick)
  report.lights=lights.map(t=>[t.who,t.name,t.a.day,t.b.day,t.day])
})
