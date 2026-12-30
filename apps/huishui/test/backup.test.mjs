import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {duplicate,inspectSave,sandboxCopy} from '../scripts/saves.mjs'
import {App,LAB_START} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {digest} from '../src/common.mjs'
test('正在运行的 WAL 存档能完整备份，查看副本与日常隔离，并关闭声音和远端授权',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'s17-backup-'))
 const db=join(dir,'source.sqlite')
 const a=new App({store:new Store(db),clock:()=>LAB_START})
 t.after(()=>{a.close();rmSync(dir,{recursive:true,force:true})})
 a.do('live',{op:'prefs',sound:'speech',mcp:true,allowHistory:true})
 a.do('live',{op:'note.add',text:'明早要记得的字条'})
 a.do('lab',{op:'lab.save',label:'离开之前'})
 const before=digest(a.run().state),saved=await duplicate(db,dir)
 assert.equal(inspectSave(saved.dest).length,2)
 const copy=await sandboxCopy(saved.dest,dir)
 const b=new App({store:new Store(copy.dest),clock:()=>LAB_START})
 try{
   const state=b.run().state
   assert.equal(state.tools.notes.at(0).text,'明早要记得的字条')
   assert.equal(state.dialogue.prefs.sound,'silent')
   assert(!state.dialogue.prefs.mcp)
   assert.equal(b.run('lab').checkpoints[0].label,'离开之前')
   b.do('live',{op:'note.add',text:'这条只在副本里'})
 }finally{b.close()}
 assert.equal(before,digest(a.run().state))
 const c=new App({store:new Store(saved.dest),clock:()=>LAB_START})
 try{assert.equal(digest(c.run().state),before)}
 finally{c.close()}
})
test('只有小镇的存档也可以备份，查看副本保留个人收藏，工具与对外连接关闭',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'town-copy-'))
  const db=join(dir,'town.sqlite')
  const a=new App({store:new Store(db),clock:()=>LAB_START})
  t.after(()=>{a.close();rmSync(dir,{recursive:true,force:true})})
  const change=(body,rid,slot='live')=>a.town.run(slot,{rid,body,expected:a.town.run(slot).revision})
  change({op:'prefs',share:true,lifeTools:true},'local-prefs-for-copy')
  change({op:'favorite',id:1,enabled:true},'bookmark-for-review','lab')
  const before=a.town.run('live').town
  const saved=await duplicate(db,dir),copy=await sandboxCopy(saved.dest,dir)
  assert.deepEqual(saved.entries.map(t=>t.slot).sort(),['town-lab','town-live'])
  const b=new App({store:new Store(copy.dest),clock:()=>LAB_START})
  try{
    assert.equal(b.town.run('live').town.prefs.share,false)
    assert.equal(b.town.run('live').town.prefs.lifeTools,false)
    assert(b.town.query('lab',{op:'album'}).find(t=>t.id===1).favorite)
  }finally{b.close()}
  assert.deepEqual(a.town.run('live').town,before)
  assert(a.town.run('live').town.prefs.share)
})
