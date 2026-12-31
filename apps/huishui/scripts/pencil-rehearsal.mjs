// Private rehearsal. Read one consistent snapshot without copying mail,
// connections, other slots, personal notes, keys or browser history to disk.
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {Store,defaultPath} from '../src/store.mjs'
import {App} from '../src/app.mjs'
import {serve} from '../src/server.mjs'
import {unfold} from '../src/town/pencil.mjs'
import {check} from '../src/common.mjs'
import {startTime} from '../src/town/service.mjs'
import {advance,begin} from '../src/town/engine.mjs'

// A public starting point. Only the elapsed time and seed are fixed. The
// opening and every later turn run through the regular engine and archive.
export function windChime(app){
  const run=randomUUID(),r=app.town.archive
  const save=app.store.tx(()=>{
    check(!r.get.get('lab'),'请用空的演练镇打开风铃故事。')
    const j=begin({at:startTime,tz:480,seed:'风来信笺272',edition:4,pencil:true,circle:true,frontier:true},r.sink(run,true))
    advance(j,115)
    r.set.run('lab',run,0,JSON.stringify(j.w))
    return r.save(run,j.w,'送出风铃 · 第 '+j.w.day+' 天','user')
  })
  app.town.pencilStart=save
  return {run,save}
}

export function rehearsePencil(app,file=defaultPath()){
  const source=new DatabaseSync(file,{readOnly:true})
  try{
    source.exec('BEGIN')
    const current=source.prepare("SELECT run,body FROM town_slots WHERE slot='live'").get()
    check(current,'先打开日常镇，等它安家。')
    const w=JSON.parse(current.body),run=randomUUID(),r=app.town.archive
    check(w.edition===4,'日常镇需要先开启持续生活。')
    for(const x of w.inputs){delete x.text;delete x.textKey}
    if(w.tidings){delete w.tidings.link;w.tidings.owner=false}
    delete w.linkedSky
    w.prefs={lifeTools:false,share:false}
    unfold(w)
    const save=app.store.tx(()=>{
      check(!r.get.get('lab'),'演练需要空的临时工作区。')
      const events=source.prepare('SELECT payload FROM town_events WHERE run=? AND eid<=? ORDER BY eid')
      const frames=source.prepare('SELECT tick,pack FROM town_frames WHERE run=? AND tick<=?')
      const sink=r.sink(run)
      for(const row of events.iterate(current.run,w.eid))sink.event(JSON.parse(row.payload))
      for(const row of frames.iterate(current.run,w.tick))r.snap.run(run,row.tick,row.pack)
      r.set.run('lab',run,0,JSON.stringify(w))
      return r.save(run,w,'刚翻开草稿 · 第 '+w.day+' 天','user')
    })
    app.town.pencilStart=save
    return {run,save}
  }finally{source.close()}
}

export function rehearsal(port=0,sample=false){
  const app=new App({store:new Store(':memory:')})
  app.town.opts={key:''}
  const offline=()=>check(false,'这里是离线副本。连接请回日常镇设置。',403)
  app.town.configure=offline
  app.town.connect=offline
  app.town.city=offline
  if(sample)windChime(app)
  else rehearsePencil(app)
  const server=serve({app,port,townOnly:true})
  const close=setTimeout(()=>server.close(),4*60*60*1000)
  close.unref()
  server.on('request',()=>close.refresh())
  server.on('close',()=>clearTimeout(close))
  server.once('listening',()=>console.log('http://127.0.0.1:'+server.address().port+'/town?slot=lab&spot=pencil#port'))
  return server
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const args=process.argv.slice(2)
  const server=rehearsal(Number(args.find(a=>a!=='--sample')||0),args.includes('--sample'))
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close())
}
