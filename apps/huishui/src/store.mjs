import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import { check, digest, id } from './common.mjs'

export const defaultPath=()=>process.env.TABLEMATE_DB||fileURLToPath(new URL('../data/tablemate.sqlite',import.meta.url))

// All reads, replay of elapsed time, validation and side effects are in a single local transaction.
// No chat transcript, private form or API response is logged in the idempotency table.
export class Store {
  constructor(path=defaultPath()){
    if(path!==':memory:')mkdirSync(dirname(path),{recursive:true})
    this.db=new DatabaseSync(path)
    this.db.exec('PRAGMA busy_timeout=4000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON;')
    this.db.exec([
      'CREATE TABLE IF NOT EXISTS slots (slot TEXT PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)',
      'CREATE TABLE IF NOT EXISTS receipts (rid TEXT PRIMARY KEY, slot TEXT NOT NULL, digest TEXT NOT NULL, changed INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS checkpoints (id TEXT PRIMARY KEY, at INTEGER NOT NULL, label TEXT NOT NULL, body TEXT NOT NULL)'
    ].join(';'))
    this.read=this.db.prepare('SELECT * FROM slots WHERE slot=?')
    this.save=this.db.prepare('INSERT OR REPLACE INTO slots VALUES (?,?,?)')
    this.once=this.db.prepare('SELECT * FROM receipts WHERE rid=?')
    this.writeReceipt=this.db.prepare('INSERT INTO receipts VALUES (?,?,?,?)')
  }
  tx(f){
    this.db.exec('BEGIN IMMEDIATE')
    try{const r=f();this.db.exec('COMMIT');return r}
    catch(e){this.db.exec('ROLLBACK');throw e}
  }
  change(slot,init,advance,action,request=null){
    return this.tx(()=>{
      const row=this.read.get(slot),rev=row?.revision??0
      let s=row?JSON.parse(row.body):init()
      const original=advance(s)
      let result=null,duplicate=false
      if(request){
        const {rid,expected,body}=request
        check(typeof rid==='string'&&/^[A-Za-z0-9_-]{12,100}$/.test(rid),'请刷新页面后重试')
        const token=digest(body),old=this.once.get(rid)
        if(old){
          check(old.slot===slot&&old.digest===token,'操作标识冲突',409)
          duplicate=true
        }else{
          if(expected!==undefined)check(expected===rev,'另一个窗口刚刚更新了这里，已重新读取，请再试一次。',409)
          const applied=action(s,body,original)
          s=applied?.replace??s;result=applied?.result??null
          this.writeReceipt.run(rid,slot,token,Date.now())
          this.db.exec('DELETE FROM receipts WHERE rowid <= (SELECT MAX(rowid) FROM receipts) - 6000')
        }
      }
      const text=JSON.stringify(s)
      // Ticking time must never invalidate a pending edit. Only explicit changes update the edit version.
      const passive=request?.body.op==='receipt'&&request.body.status!=='ack'
      const revision=rev+Number(!!request&&!duplicate&&!passive)
      // A page heartbeat may only update wall-clock time. Do not rewrite unchanged daybooks on every tick.
      const onlyTime=row&&!request&&!original?.length&&row.body.replace(/"at":\d+/,'"at":'+s.at)===text
      if(!onlyTime&&(!row||row.body!==text||rev!==revision)) this.save.run(slot,revision,text)
      return {state:s,revision,result,duplicate,original}
    })
  }
  checkpoint(lab,label){
    const key=id()
    this.db.prepare('INSERT INTO checkpoints VALUES(?,?,?,?)').run(key,lab.at,label,JSON.stringify(lab))
    this.db.exec('DELETE FROM checkpoints WHERE rowid NOT IN (SELECT rowid FROM checkpoints ORDER BY rowid DESC LIMIT 12)')
    return key
  }
  list(){return this.db.prepare('SELECT id,at,label FROM checkpoints ORDER BY rowid DESC').all()}
  getCheckpoint(key){
    const r=this.db.prepare('SELECT body FROM checkpoints WHERE id=?').get(key)
    check(r,'找不到实验存档',404)
    return JSON.parse(r.body)
  }
  clearCheckpoints(){this.db.exec('DELETE FROM checkpoints')}
  close(){this.db.close()}
}
