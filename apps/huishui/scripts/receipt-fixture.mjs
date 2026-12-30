// Opt-in desk journey. Only call on a fresh in-memory test database.
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {advance} from '../src/town/engine.mjs'
import {file,oldDays} from './parcelbook.mjs'

export function firstGift(){
  const gift=JSON.parse(readFileSync(file)).parcel.r
  const {j,w,events}=oldDays(gift.day-1)
  advance(j,gift.tick-w.tick)
  assert.equal(w.hands.parcels.at(-1).id,gift.id)
  return {gift,w,events}
}

export function atTable(app,sample=firstGift()){
  const {gift,w,events}=sample
  const db=app.store.db
  assert.equal(db.prepare('PRAGMA database_list').get().file,'')
  const a=app.town.archive,run=randomUUID()
  let now=gift.at
  app.clock=app.town.clock=()=>now
  app.tz=app.town.tz=480
  const sink=a.sink(run)
  app.store.tx(()=>{
    for(const t of events.values())sink.event(t)
    sink.frame(w)
    a.set.run('live',run,1,JSON.stringify(w))
  })
  const town=()=>app.town.run('live')
  const prefs=v=>app.town.run('live',{body:{op:'prefs',...v},expected:town().revision,rid:randomUUID()})
  const desk=o=>app.do('live',o,app.run('live').revision).result
  const receipt=id=>app.town.query('live',{op:'heard',id})
  function at(t){assert(t>=now);now=t;return town().town}
  return {at,run,gift,town,desk,prefs,receipt}
}
