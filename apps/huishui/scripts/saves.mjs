import {DatabaseSync,backup} from 'node:sqlite'
import {existsSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {defaultPath} from '../src/store.mjs'
import {check,id} from '../src/common.mjs'

const data=fileURLToPath(new URL('../data/',import.meta.url))
const hasTown=db=>!!db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='town_slots'").get()
export function inspectSave(file){
  check(existsSync(file),'还没有这份存档。请先打开同桌。')
  const db=new DatabaseSync(file,{readOnly:true})
  try{
    check(db.prepare('PRAGMA quick_check').get().quick_check==='ok','数据库校验失败。')
    const entries=db.prepare('SELECT slot, revision, body FROM slots').all()
    const towns=hasTown(db)?db.prepare('SELECT slot,revision,body FROM town_slots').all():[]
    check(entries.length<=2&&towns.length<=2&&entries.length+towns.length>=1,'存档没有可读的世界。')
    for(const entry of towns){
      const w=JSON.parse(entry.body)
      check(['live','lab'].includes(entry.slot)&&w.v===2&&w.people?.length===12&&w.identity&&w.prefs&&Number.isSafeInteger(w.tick),'小镇存档不可用。')
    }
    for(const entry of entries){
      const s=JSON.parse(entry.body)
      check(['live','lab'].includes(entry.slot)&&s?.schema===1&&s.world&&s.dialogue&&s.tools&&s.sensor&&Number.isSafeInteger(s.at),'这不是可用的同桌存档。')
    }
    return entries.map(x=>({slot:x.slot,revision:x.revision})).concat(towns.map(x=>({slot:'town-'+x.slot,revision:x.revision})))
  }finally{db.close()}
}
// A consistent SQLite backup includes committed WAL pages, even if the desk is open.
export async function duplicate(file,folder,role='saved'){
  inspectSave(file)
  mkdirSync(folder,{recursive:true})
  const stamp=new Date().toISOString().replace(/[^\d]/g,'').slice(0,14)
  const dest=join(folder,role+'-'+stamp+'-'+id().slice(0,8)+'.sqlite')
  check(!existsSync(dest),'请再试一次。不会覆盖旧存档。')
  const db=new DatabaseSync(file,{readOnly:true})
  try{await backup(db,dest)}
  finally{db.close()}
  const entries=inspectSave(dest)
  return {dest,entries}
}
export async function sandboxCopy(file,folder=data){
  // Restore into another file. Never replace, roll back or re-enable remote access for live.
  const result=await duplicate(file,folder,'review')
  const db=new DatabaseSync(result.dest)
  try{
    db.exec('BEGIN IMMEDIATE')
    const set=db.prepare('UPDATE slots SET body=? WHERE slot=?')
    for(const row of db.prepare('SELECT slot,body FROM slots').all()){
      const state=JSON.parse(row.body)
      Object.assign(state.dialogue.prefs,{mcp:false,allowHistory:false,sound:'silent'})
      for(const d of state.dialogue.delivery)d.channel='silent'
      set.run(JSON.stringify(state),row.slot)
    }
    if(hasTown(db)){
      const write=db.prepare('UPDATE town_slots SET body=? WHERE slot=?')
      for(const row of db.prepare('SELECT slot,body FROM town_slots').all()){
        const w=JSON.parse(row.body)
        Object.assign(w.prefs,{share:false,lifeTools:false})
        write.run(JSON.stringify(w),row.slot)
      }
    }
    db.exec('COMMIT')
  }finally{db.close()}
  return result
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const file=process.argv[2]
    if(!file){
      const saved=await duplicate(defaultPath(),join(data,'backups'))
      console.log('已备份并核验 '+saved.entries.length+' 份存档。备份包含私人内容，请在本机妥善保存。\n'+saved.dest)
    }else{
      const result=await sandboxCopy(resolve(file))
      console.log('已复制到 '+result.dest+'\n原来的日常存档保持不变。这里的声音和小智授权已关闭。')
      process.env.TABLEMATE_DB=result.dest
      process.env.TABLEMATE_PORT='43719'
      delete process.env.DEEPSEEK_API_KEY
      const {launch}=await import('./launch.mjs')
      await launch({open:!process.argv.includes('--no-open'),fresh:true})
    }
  }catch(e){console.error(e.status?e.message:'备份或打开未成功，请检查存档与服务端口。');process.exitCode=1}
}
