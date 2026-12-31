import {handPins} from './influence.mjs'
import {pencilPins} from './pencil.mjs'
import {yardPins} from './foreshore.mjs'
import {tideBoxPins} from './current.mjs'
import {nightPins} from './night-mail.mjs'
import {cornerPins} from './corners.mjs'
import {gardenPins} from './paper-gardens.mjs'
import {shopPins} from './showcases.mjs'
import {circlePins} from './kinship.mjs'
import {tidePins} from './tide.mjs'
import {deflateRawSync,inflateRawSync} from 'node:zlib'
import { check, num, str, one, id, TICK, DAY, clamp } from '../common.mjs'
import {pins} from './keepsakes.mjs'
import {frame,period} from './world.mjs'
import {cast,places,activityNames} from './catalog.mjs'
export const retention=45*48
const decode=r=>r?JSON.parse(r.payload):null
const unpack=row=>row&&JSON.parse(inflateRawSync(row.pack).toString('utf8'))
const compress=x=>deflateRawSync(JSON.stringify(x),{level:1})
const person=n=>num(n,0,cast.length-1)
const positive=n=>num(n,0,Number.MAX_SAFE_INTEGER)

// Old objects and promises are still clickable after the continuous recording expires.
// Keep their source ticks plus their direct causes. Do not grow a never-ending chain.
import {rolePins} from './role-choices.mjs'
export function memoryIds(w){
  const ids=new Set(),add=id=>{if(Number.isSafeInteger(id)&&id>0)ids.add(id)}
  for(const p of w.people){
    for(const b of [...p.books,...p.stored||[]])add(b.id)
    for(const b of p.study?.books||[])add(b.id)
    for(const r of p.study?.now.refs||[])add(r)
    for(const t of Object.values(p.study?.works||{})){add(t.first);add(t.last)}
  }
  for(const x of Object.values(w.ties))add(x.eid)
  add(1)
  rolePins(w,add)
  pencilPins(w,add)
  for(const k of pins(w))add(k)
  for(const k of tidePins(w))add(k)
  for(const k of circlePins(w))add(k)
  for(const k of shopPins(w))add(k)
  for(const k of nightPins(w))add(k)
  for(const k of gardenPins(w))add(k)
  for(const k of cornerPins(w))add(k)
  for(const k of tideBoxPins(w))add(k)
  for(const k of handPins(w))add(k)
  for(const k of yardPins(w))if(k>0)add(k)
  for(const sig of w.markets?.named||[])add(sig.id)
  for(const p of w.promises)add(p.id)
  for(const m of w.inputs){add(m.id);add(m.reply);for(const e of m.echoes||[])add(e.id)}
  for(const m of w.pages||[]){add(m.id);add(m.last)}
  for(const a of Object.values(w.identity.progress)){
    add(a.first?.id)
    for(const t of a.evidence)add(t.id)
  }
  for(const a of w.identity.wishes){add(a.id);for(const e of a.events)add(e.id)}
  for(const m of w.identity.changes)add(m.id)
  const z=w.markets
  if(z){
    for(const s of Object.values(z.latest))add(s.id)
    for(const t of [...z.kept,z.current,z.last].filter(Boolean)){
      add(t.id);add(t.last);add(t.sign?.id);add(t.reserve?.id);add(t.outcome?.id);add(t.receipt)
    }
  }
  return [...ids]
}

export class Archive{
  constructor(db){
    this.db=db
    db.exec(`CREATE TABLE IF NOT EXISTS town_slots(slot TEXT PRIMARY KEY,run TEXT NOT NULL,revision INTEGER NOT NULL,body TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS town_events(run TEXT NOT NULL, eid INTEGER NOT NULL, tick INTEGER,kind TEXT,actors INTEGER,place TEXT,weight INTEGER,payload TEXT NOT NULL,PRIMARY KEY(run,eid)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS town_tick ON town_events(run,tick);
      CREATE TABLE IF NOT EXISTS town_frames(run TEXT NOT NULL,tick INTEGER NOT NULL,pack BLOB NOT NULL,PRIMARY KEY(run,tick)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS town_marks(id TEXT PRIMARY KEY, run TEXT, tick INTEGER,eid INTEGER,at INTEGER,kind TEXT,label TEXT,pack BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS town_letters(key TEXT PRIMARY KEY, body TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS town_ops(id TEXT PRIMARY KEY,slot TEXT,digest TEXT);
    `)
    this.get=db.prepare('SELECT * FROM town_slots WHERE slot=?')
    // Count writes from this connection and commits from other connections.
    // A read costs the same with an empty diary or a year of activity.
    this.changes=db.prepare('SELECT total_changes() AS own, data_version AS other FROM pragma_data_version')
    this.set=db.prepare('INSERT OR REPLACE INTO town_slots VALUES(?,?,?,?)')
    this.event=db.prepare('INSERT INTO town_events VALUES(?,?,?,?,?,?,?,?)')
    this.snap=db.prepare('INSERT OR REPLACE INTO town_frames VALUES(?,?,?)')
    this.mark=db.prepare('INSERT INTO town_marks VALUES(?,?,?,?,?,?,?,?)')
    this.readMark=db.prepare('SELECT * FROM town_marks WHERE id=?')
    this.find=db.prepare('SELECT payload FROM town_events WHERE run=? AND eid=?')
    this.texts=db.prepare('SELECT body FROM town_letters WHERE key=?')
  }
  // Within the caller's transaction; an aborted action cannot leave stray replay events.
  sink(run,lab=false,cut=-1){
    return {
      event:e=>{
        if(e.tick<cut)return
        const mask=e.actors.reduce((n,a)=>n|1<<a,0)
        this.event.run(run,e.id,e.tick,e.type,mask,e.place,e.weight,JSON.stringify(e))
      },
      frame:w=>{
        if(w.tick<cut)return
        this.snap.run(run,w.tick,compress(frame(w)))
        if(lab&&period(w)===6)this.save(run,w,'清晨 · 第 '+w.day+' 天','dawn')
      }
    }
  }
  save(run,w,label,kind='user'){
    const k=id()
    this.mark.run(k,run,w.tick,w.eid,w.at,kind,label,compress(w))
    const max=kind==='dawn'?6:kind==='auto'?4:12
    if(kind==='dawn'){
      this.db.prepare('DELETE FROM town_marks WHERE kind=? AND run=? AND rowid NOT IN (SELECT rowid FROM town_marks WHERE kind=? AND run=? ORDER BY rowid DESC LIMIT ?)').run(kind,run,kind,run,max)
    }else this.db.prepare('DELETE FROM town_marks WHERE kind=? AND rowid NOT IN (SELECT rowid FROM town_marks WHERE kind=? ORDER BY rowid DESC LIMIT ?)').run(kind,kind,max)
    return k
  }
  marks(run){
    return this.db.prepare("SELECT id,kind,tick,at,label FROM town_marks WHERE run=? AND kind='dawn' OR kind IN ('user','auto') ORDER BY rowid DESC").all(run)
  }
  // A new run inherits frozen history only up to the checkpoint. Its future cannot modify the old run.
  fork(mark,newRun){
    const {run,tick,eid}=mark
    const w=unpack(mark)
    const pins=this.memoryTicks(run,new Set(memoryIds(w)))
    this.db.prepare('INSERT INTO town_events SELECT ?,eid,tick,kind,actors,place,weight,payload FROM town_events WHERE run=? AND eid<=? AND (tick>=? OR tick IN (SELECT value FROM json_each(?)))').run(newRun,run,eid,tick-retention,pins)
    this.db.prepare('INSERT INTO town_frames SELECT ?,tick,pack FROM town_frames WHERE run=? AND tick<? AND (tick>=? OR tick IN (SELECT value FROM json_each(?)))').run(newRun,run,tick,tick-retention,pins)
    this.sink(newRun,true).frame(w)
    return w
  }
  load(id){
    const r=this.readMark.get(str(id,60))
    check(r,'找不到这个时间点。',404)
    return r
  }
  getMark(id){return unpack(this.load(id))}
  memoryTicks(run,ids){
    const rows=this.db.prepare(`WITH roots AS (SELECT tick,payload FROM town_events WHERE run=? AND eid IN (SELECT value FROM json_each(?)))
      SELECT tick FROM roots UNION SELECT tick FROM town_events WHERE run=? AND eid IN
        (SELECT p.value FROM roots r, json_each(r.payload,'$.prev') p)`).all(run,JSON.stringify([...ids]),run)
    return JSON.stringify(rows.map(x=>x.tick))
  }
  tidyLetters(){
    if(!this.db.prepare('SELECT 1 FROM town_letters LIMIT 1').get())return
    const kept=new Set()
    const visit=w=>{for(const m of w.inputs)if(m.textKey)kept.add(m.textKey)}
    for(const slot of this.db.prepare('SELECT body FROM town_slots').all())visit(JSON.parse(slot.body))
    for(const m of this.db.prepare('SELECT pack FROM town_marks').iterate())visit(unpack(m))
    this.db.prepare('DELETE FROM town_letters WHERE key NOT IN (SELECT value FROM json_each(?))').run(JSON.stringify([...kept]))
  }
  clean(run,w,drop=false){
    const floor=w.tick-retention
    if(floor>0){
      // Separate bounded windows, so keeping an early save never retains all intervening years.
      const ids=new Set(memoryIds(w)),ranges=[],args=[]
      for(const m of this.db.prepare('SELECT tick,pack FROM town_marks WHERE run=?').iterate(run)){
        for(const k of memoryIds(unpack(m)))ids.add(k)
        ranges.push(' AND tick NOT BETWEEN ? AND ?')
        args.push(m.tick-retention,m.tick)
      }
      const pins=this.memoryTicks(run,ids)
      const where=' WHERE run=? AND tick<? AND tick NOT IN (SELECT value FROM json_each(?))'+ranges.join('')
      for(const table of ['town_events','town_frames'])this.db.prepare('DELETE FROM '+table+where).run(run,floor,pins,...args)
    }
    if(drop){
      this.db.exec(`DELETE FROM town_marks WHERE kind='dawn' AND run NOT IN (SELECT run FROM town_slots);
        DELETE FROM town_events WHERE run NOT IN (SELECT run FROM town_marks UNION SELECT run FROM town_slots);
        DELETE FROM town_frames WHERE run NOT IN (SELECT run FROM town_marks UNION SELECT run FROM town_slots);`)
    }
  }
  search(run,q={}){
    const filters=['run=?'],args=[run],condition=(s,v)=>{filters.push(s);args.push(v)}
    if(q.person!=null)condition('(actors & ?) != 0',1<<person(q.person))
    if(q.other!=null)condition('(actors & ?) != 0',1<<person(q.other))
    if(q.place)condition('place=?',one(q.place,Object.keys(places)))
    if(q.kind)condition('kind=?',one(q.kind,Object.keys(activityNames)))
    if(q.min!=null)condition('weight>=?',num(q.min,0,10))
    if(q.before!=null)condition('eid<?',positive(q.before))
    if(q.after!=null)condition('eid>?',positive(q.after))
    if(q.lo!=null)condition('tick>=?',positive(q.lo))
    if(q.hi!=null)condition('tick<=?',positive(q.hi))
    if(q.text)condition('instr(payload,?)>0',str(q.text,36))
    const limit=num(q.limit??40,1,100)
    const sql='SELECT payload FROM town_events WHERE '+filters.join(' AND ')+' ORDER BY eid '+(q.asc?'ASC':'DESC')+' LIMIT ?'
    const items=this.db.prepare(sql).all(...args,limit+1).map(decode)
    return {events:items.slice(0,limit),more:items.length>limit}
  }
  one(run,id){return decode(this.find.get(run,positive(id)))}
  echo(run,w,id){
    const n=w.inputs.find(m=>m.id===positive(id))
    check(n,'找不到这条信件，可能已经移除。',404)
    const page=w.pages?.find(m=>m.id===id)
    const ids=[id,n.reply,...(n.echoes||[]).map(t=>t.id)].filter(Boolean)
    return {id,page,events:ids.map(k=>this.one(run,k)).filter(Boolean)}
  }
  linked(run,id){
    const e=this.one(run,id)
    check(e,'这件事已不在近期回放里。',404)
    const prev=e.prev.map(k=>this.one(run,k)).filter(Boolean)
    const trail=this.db.prepare("SELECT payload FROM town_events WHERE run=? AND eid>? AND EXISTS (SELECT 1 FROM json_each(town_events.payload,'$.prev') WHERE value=?) ORDER BY eid LIMIT 10").all(run,id,id).map(decode)
    return {event:e,prev,trail}
  }
  show(run,q){
    const max=this.db.prepare('SELECT max(tick) AS t FROM town_frames WHERE run=?').get(run).t
    const data=q.id?this.linked(run,q.id):null
    const min=Math.max(0,max-retention)
    if(data&&data.event.tick<min){
      const tick=data.event.tick
      const f=unpack(this.db.prepare('SELECT pack FROM town_frames WHERE run=? AND tick=?').get(run,tick))
      const events=this.db.prepare('SELECT payload FROM town_events WHERE run=? AND tick=? ORDER BY eid').all(run,tick).map(decode)
      return {min:tick,max:tick,tick,frames:f?[f]:[],events,saved:true,...data}
    }
    const tick=clamp(positive(data?.event.tick??q.tick??max),min,max)
    const low=Math.max(min,tick-4),high=Math.min(max,tick+8)
    const frames=this.db.prepare('SELECT pack FROM town_frames WHERE run=? AND tick>=? AND tick<=? ORDER BY tick').all(run,low,high).map(unpack)
    const events=this.db.prepare('SELECT payload FROM town_events WHERE run=? AND tick>=? AND tick<=? ORDER BY eid').all(run,low,high).map(decode)
    return {min,max,tick,frames,events,...data}
  }
}
