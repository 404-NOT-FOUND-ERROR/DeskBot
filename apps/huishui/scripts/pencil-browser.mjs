// Public, deterministic story. No user database, external service or model.
// TOWN_PLAYWRIGHT and TOWN_REPORT use the same conventions as port-preview.
import {preview} from './port-preview.mjs'
import {windChime} from './pencil-rehearsal.mjs'
import {pagesOf} from '../web/port/pencil.js'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

await preview('chime',async({page,app,ready,state,url,report,shot,close,click,phone,viewport,wait})=>{
  windChime(app)
  const id=pagesOf(state())[0].id
  const current=()=>pagesOf(state()).find(n=>n.id===id)
  const book=page.locator('dialog[open] .pencilBook')
  const last=page.locator('.fromTown span').last()
  // Count actual WebGL clear calls rather than inferring work from a CSS class.
  await page.addInitScript(()=>{
    const stats=window.drawing={clears:0,start:0}
    for(const proto of [WebGLRenderingContext.prototype,WebGL2RenderingContext.prototype]){
      const orig=proto.clear
      proto.clear=function(...args){
        if(this.canvas.closest('#harbor'))stats.clears++
        return orig.apply(this,args)
      }
    }
    const observe=new MutationObserver(()=>{
      if(document.querySelector('dialog[open] .pencilBook')){
        stats.start=performance.now()
        observe.disconnect()
      }
    })
    observe.observe(document,{attributes:true,childList:true,subtree:true,attributeFilter:['open']})
  })
  const clears=()=>page.evaluate(()=>window.drawing.clears)
  const show=async()=>{
    await book.waitFor()
    assert.doesNotMatch(await book.innerText(),/undefined|null|NaN|\[object/)
    assert(await book.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  }
  const open=async()=>{
    await page.goto(url+'/town?slot=lab&spot=pencil#port')
    await show()
    await ready()
    await page.waitForFunction(()=>window.drawing.clears>0)
    await wait(1100)
  }
  const again=async()=>{
    await click('rewindPencil')
    await click('accept')
    await book.locator('.pencilReply summary').waitFor()
    assert(!current().show&&!current().answer)
    assert.equal(state().day,3)
  }
  const advance=async()=>{
    const at=state().tick
    const reply=page.waitForResponse(r=>r.url().includes('/api/town/act'))
    await click('nextPencil:'+id)
    assert((await reply).ok())
    await page.waitForFunction(day=>document.querySelector('.pencilNav span')?.innerText.includes('第 '+day+' 天'),state().day)
    await show()
    assert(state().tick>at)
    report.journey.push([state().day,current().show?.who,current().back?.day])
  }
  await open()
  const before=await clears()
  await wait(3000)
  const after=await clears()
  report.frames={paperMs:Math.round(await page.evaluate(()=>window.drawing.start)),restClears:after-before}
  assert.equal(after,before)
  await shot('chime-start')
  await click('pinDraft:'+id)
  assert.equal(await book.locator('.draftClip').getAttribute('aria-pressed'),'true')
  await book.locator('.pencilRow').first().click()
  await click('pencil:'+id)
  await show()
  await book.locator('.pencilReply summary').click()
  await click('notePencil:'+id+':same')
  await book.locator('.pencilReply').waitFor({state:'detached'})
  // While reading, a new event in another session must not replace the page.
  const a=app.town.run('lab')
  app.town.run('lab',{rid:randomUUID(),expected:a.revision,body:{op:'pencilLater',id}})
  assert.match(await book.innerText(),/读到你的话/)
  await close()
  await page.waitForFunction(n=>window.drawing.clears>n,after)
  const refresh=async()=>{
    const response=page.waitForResponse(r=>r.url().includes('/api/town/state'))
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
    return (await response).status()
  }
  assert.equal(await refresh(),200)
  const slip=page.locator('.wbSlip [data-a="pencil:'+id+'"]')
  await slip.waitFor()
  await shot('chime-news')
  assert.equal(await refresh(),304)
  await slip.click()
  await show()
  assert(current().show.encouraged)
  await page.reload()
  await ready()
  await show()
  assert.equal(await book.locator('.draftClip').getAttribute('aria-pressed'),'true')
  await page.setViewportSize(phone)
  await shot('chime-pocket')
  await click('askPencil:'+id+':0')
  await page.getByRole('button',{name:'还记得我那句话吗？',exact:true}).click()
  assert.match(await last.innerText(),/停在那一行/)
  await shot('chime-answer')
  await page.locator('dialog [data-a="pencil:'+id+'"]').last().click()
  await advance()
  assert(current().result&&!current().back)
  await click('askPencil:'+id+':6')
  assert.match(await last.innerText(),/也做成了/)
  await shot('chime-friend')
  await click('pencil:'+id)
  await click('askPencil:'+id+':0')
  await page.getByRole('button',{name:'后来呢？',exact:true}).click()
  assert.match(await last.innerText(),/没听到回音/)
  await shot('chime-waiting')
  await page.locator('dialog [data-a="pencil:'+id+'"]').last().click()
  await advance()
  assert.equal(current().back.day,12)
  await shot('chime-return')
  await page.setViewportSize(viewport)
  await shot('chime-reply')
  await again()
  await advance()
  assert.equal(current().show.who,current().gift.who)
  assert.equal(state().day,6)
  await click('lately')
  await shot('chime-lately')
  assert(!app.town.archive.get.get('live'))
  console.log('Measurements',report.frames)
})
