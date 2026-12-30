// Offline, disposable browser journey. Set TOWN_PLAYWRIGHT to an installed
// index.mjs if Playwright is not on the Node search path. No real user state.
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {serve} from '../src/server.mjs'
import {App} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
const {chromium} = await import(
  process.env.TOWN_PLAYWRIGHT ? pathToFileURL(process.env.TOWN_PLAYWRIGHT).href : 'playwright'
)

export async function preview(which,journey){
  const out = process.env.TOWN_REPORT || join(tmpdir(), 'S17-'+which+'-preview')
  mkdirSync(out, {recursive: true})
  const app = new App({store: new Store(':memory:')})
  app.town.opts = {
    key: '',
    fetch: () => {
      throw Error('Network disabled in browser QA')
    }
  }
  const server = serve({app, port: 0, townOnly: true})
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port
  const state = () => app.town.run('lab').town
  const report = {external: [], errors: [], journey: [], photos: [], witness: [], frames: {}, ok: false}
  let browser, page
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath:
        process.env.TOWN_CHROME ||
        (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
          ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
          : undefined),
      args: ['--enable-unsafe-swiftshader']
    })
    const viewport = {width: 1512, height: 900}
    const phone = {width: 390, height: 844}
    page = await browser.newPage({viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference'})
    page.setDefaultTimeout(22000)
    await page.route('**/*', r => {
      const request = r.request().url()
      if (request.startsWith(url + '/') || /^(data|blob):/.test(request)) return r.continue()
      report.external.push(new URL(request).hostname)
      return r.abort()
    })
    page.on('pageerror', err => report.errors.push(err.stack || err.message))
    page.on('console', m => {
      if (m.type() === 'error') report.errors.push(m.text().slice(0, 200))
    })
    const wait = ms => page.waitForTimeout(ms)
    const ready = () => page.waitForSelector('#portFocus button', {timeout: 38000})
    const close = () => page.keyboard.press('Escape')
    const click = async a => {
      const key = '[data-a="' + a + '"]:visible'
      await page
        .locator('dialog[open] ' + key + ', body:not(:has(dialog[open])) #harbor ' + key)
        .first()
        .click()
    }
    const shot = async (name, delay = 520) => {
      await wait(delay)
      const size = await page.evaluate(() => ({screen: innerWidth, content: document.documentElement.scrollWidth}))
      assert.ok(size.content <= size.screen + 1, 'Horizontal overflow ' + name)
      const photo = await page.screenshot({path: join(out, name + '.jpg'), quality: 93})
      assert.ok(photo.length > 12000, 'Empty screen ' + name)
      report.photos.push(name)
      console.log('OK', name)
    }
    const reload = async () => {
      await page.goto(url + '/town')
      await ready()
    }
    await journey({page, app, url, ready, close, click, shot, reload, wait, state, report, phone, viewport})
    assert.deepEqual(report.external, [])
    assert.deepEqual(report.errors, [])
    report.ok = true
    console.log('Journey OK', report.photos.length, 'screens')
  } catch (error) {
    if (page && !page.isClosed()) {
      await page.screenshot({path: join(out, 'failed.jpg')}).catch(() => {})
      console.error('Last screen', report.photos.at(-1), report.errors.slice(0, 2))
    }
    throw error
  } finally {
    writeFileSync(join(out, which+'-check.json'), JSON.stringify(report, null, 2) + '\n')
    await browser?.close()
    await new Promise(done => server.close(done))
  }
}
