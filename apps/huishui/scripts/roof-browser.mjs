import assert from 'node:assert/strict'
import {atTable} from './receipt-fixture.mjs'
import {fork,morning} from './roof-samples.mjs'
import {preview} from './port-preview.mjs'
await preview('roof',async({page:p,url,app,shot,close,report,viewport,wait,click,phone})=>{
  p.on('console',m=>{if(m.type()==='warning'&&/小景|平面|未开启/.test(m.text()))report.errors.push(m.text())})
  const home=async key=>{await p.goto(url+'/town?slot=lab&spot='+key+'#port');await p.waitForSelector('.windPage',{timeout:45000})}
  const see=async (id,word)=>{
     await p.waitForSelector('.windPage[data-paper="'+id+'"]')
     assert((await p.locator('.windEntry h3').innerText()).includes(word))
     assert.doesNotMatch(await p.locator('#windRose').innerText(),/undefined|NaN|null/)
  }
  const open=async (id,word)=>{
     await click('port:windPage:'+id);await see(id,word)
  }
  const enter=async id=>{await click('port:ridge:'+id);await p.waitForSelector('dialog[open] .roofPaper')}
  await home('windbook')
  await see('start','弯月勺柄');await shot('day-99')
  await open('turn','缺口小轮');await shot('day-114')
  await enter('open');await shot('routes')
  await click('port:windStory:turn')
  const pages=async(side,count)=>{
    const r=p.locator('.windowBook[open]')
    await r.locator('.wbStops button').nth(count-1).waitFor()
    assert.equal(await r.locator('.wbStops button').count(),count)
    for(let i=0;i<count;i++){
       if(i)await r.locator('.wbStops button').nth(i).click()
       assert.equal(await r.locator('.wbFlat').count(),0,'Unexpected fallback '+side+i)
       assert(await r.locator('.wbCanvas').isVisible())
       const t=await r.locator('.wbLeaf').innerText()
       assert.doesNotMatch(t,/undefined|NaN|null/)
       await shot(side+i,245)
    }
  }
  await pages('branch',13)
  await p.locator('[data-wb=otherwind]').click()
  await pages('main',16)
  await p.locator('[data-wb=windend]').click()
  await see('straight','一角扇影')
  await open('straight','一角扇影');await shot('straight')
  await enter('weather');await shot('wind');await close()
  for(const [i,word] of ['三粒雨点','一块蜜色圆斑','一片星拓'].entries()){
    await enter('album')
    if(!i)await shot('album')
    await open('earlier'+i,word);await shot(['garden','bakery','sky'][i])
  }
  await click('port:vane:here');await shot('mine')
  await enter('open');await shot('meaning');await close()
  await open('start','弯月勺柄')
  await p.setViewportSize(phone);await shot('narrow')
  await open('turn','缺口小轮')
  await enter('open');await shot('choice');await close()
  for(const [width,height] of [[320,602],[360,720],[640,360],[756,1000],[844,390],[1024,768],[1280,720]]){
     await p.setViewportSize({width,height});await wait(214)
     const check=await p.evaluate(()=>{
       let issues=[]
       for(const b of document.querySelectorAll('.windHead,.windPage,.windPage .windTabs,.windLinks,.windEnd,.windPage button')){
          const a=b.getBoundingClientRect()
          if(a.x<-.1||a.x+a.width>innerWidth+.1||b.scrollWidth>b.clientWidth+1||a.y<-.1)issues.push([b.className,b.textContent.slice(0,13),a.x,a.width,b.scrollWidth,b.clientWidth])
       }
       return issues
     })
     report.journey.push({width,height,check})
     await shot('w'+width,80)
  }
  await p.setViewportSize(viewport)
  await click('port:site:home');await shot('lane')
  await click('port:vane:here')
  await click('port:clean');await shot('clean')
  await p.keyboard.press('Escape')
  await home('vane');await shot('local')
  const events=new Map(),sink={frame(){},event:e=>events.set(e.id,e)}
  const {w}=morning(sink),branch=fork(w,false,sink),town=branch.town
  atTable(app,{gift:{at:town.at},w:town,events})
  const before=app.town.run('live').town
  await p.goto(url+'/town?slot=live&spot=vane#port')
  await p.waitForSelector('.windPage',{timeout:48000})
  await see('today','缺口小轮');await shot('lived')
  await enter('album')
  const id=branch.first.ridge.id
  await click('port:pastRoof:'+id)
  await see('past','弯月勺柄')
  await enter('open');await shot('real-route')
  await click('port:relic:'+branch.first.id)
  await p.waitForSelector('dialog[open] .inletHouses')
  await shot('receipt')
  await click('port:sill:returned.'+id)
  await p.waitForSelector('dialog[open] .wbCanvas')
  await shot('return-proof')
  await close()
  await click('port:vane:here')
  await see('today','缺口小轮');await enter('open')
  await click('port:sill:returned.'+branch.end.roof.id)
  await p.waitForSelector('dialog[open] .wbCanvas')
  await shot('later-proof')
  await close()
  await p.emulateMedia({reducedMotion:'reduce'})
  await home('windbook');await shot('quiet');await open('turn','缺口小轮');await shot('quiet2')
  assert.equal(app.town.run('live').town.eid,before.eid)
  assert.deepEqual(report.journey.flatMap(t=>t.check),[])
})
