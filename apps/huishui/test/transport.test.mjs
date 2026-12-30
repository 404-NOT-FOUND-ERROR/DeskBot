import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { mkdtempSync,rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { App } from '../src/app.mjs'
import { Store } from '../src/store.mjs'
import { serve } from '../src/server.mjs'
import { id } from '../src/common.mjs'
const entry=fileURLToPath(new URL('../src/mcp.mjs',import.meta.url))
test('stdio 进程能握手、列出单一工具、拒绝私事和在授权后返回语义',t=>{
  const folder=mkdtempSync(join(tmpdir(),'tablemate-smoke-')),db=join(folder,'mcp.sqlite')
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const requests=[
    {id:1,method:'initialize',params:{protocolVersion:'2025-06-18',capabilities:{}}},
    {method:'notifications/initialized'},
    {id:2,method:'tools/list'},
    {id:3,method:'tools/call',params:{name:'tablemate_context',arguments:{semantic:'番茄钟时间到'}}},
    {id:4,method:'tools/call',params:{name:'tablemate_context',arguments:{semantic:'闹钟时间到',text:'不应出现的具体事项-S17-1776'}}}
  ].map(row=>JSON.stringify({jsonrpc:'2.0',...row})).join('\n')+'\n'
  const call=()=>{
    const child=spawnSync(process.execPath,[entry],{input:requests,encoding:'utf8',timeout:12000,env:{...process.env,TABLEMATE_DB:db}})
    assert.equal(child.status,0,child.stderr)
    return child.stdout.trim().split('\n').map(r=>JSON.parse(r))
  }
  const a=call()
  assert.equal(a.length,4);assert.equal(a[0].result.protocolVersion,'2025-06-18')
  assert.equal(a[1].result.tools.length,1);assert.equal(a[2].result.isError,true)
  assert.equal(a[3].error.code,-32602)
  const app=new App({store:new Store(db)})
  app.do('live',{op:'prefs',mcp:true,allowHistory:true,night:false})
  app.do('live',{op:'note.add',text:'不应出现的具体事项-S17-1776'})
  const b=call()
  assert(!JSON.stringify(b).includes('不应出现的具体事项-S17-1776'))
  const reply=JSON.parse(b[2].result.content[0].text)
  assert.equal(reply.required,'番茄钟时间到了。')
  assert.equal(reply.device_duration_min,null)
  assert.equal(app.run('live').state.dialogue.counts.spoken,0)
  app.close()
})
test('仅本机网页可以改存档，数据与源码不作为静态文件提供',async t=>{
  const app=new App({store:new Store(':memory:')})
  const server=serve({app,port:0});t.after(()=>server.close())
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  const headers={'x-tablemate':'1','content-type':'application/json'}
  const action={method:'POST',headers,body:JSON.stringify({body:{op:'task.add',text:'test'},rid:id()})}
  assert.equal((await fetch(url+'/')).status,200)
  assert.equal((await fetch(url+'/api/state')).status,403)
  assert.equal((await fetch(url+'/api/act',{...action,headers:{...headers,Origin:'https://example.org'}})).status,403)
  assert.equal((await fetch(url+'/api/act',action)).status,200)
  assert.equal((await fetch(url+'/api/act',action)).status,200)
  assert.equal((await (await fetch(url+'/api/state',{headers})).json()).state.tools.tasks.length,1)
  assert.equal((await fetch(url+'/src/app.mjs')).status,404)
  assert.equal((await fetch(url+'/data/tablemate.sqlite')).status,404)
  const {media}=await (await fetch(url+'/api/defs',{headers})).json()
  assert(['local','absent'].includes(media.plates))
  for(const path of ['peach-cloud/A1mini.zip','fit.zip']){
    const zip=await fetch(url+'/models/'+path,{method:'HEAD'})
    assert.equal(zip.status,media.plates==='local'?200:404)
    if(zip.ok)assert.equal(zip.headers.get('content-type'),'application/zip')
  }
  const image=await fetch(url+'/models/peach-cloud/cover.'+media.previews,{method:'HEAD'})
  assert.equal(image.status,200)
  assert.equal(image.headers.get('content-type'),'image/'+media.previews)
})

test('退出请求只关闭同路径同端口的本机服务，存档和其他程序保持原样',async t=>{
  const {allowExit,requestExit}=await import('../scripts/town-session.mjs')
  const dir=mkdtempSync(join(tmpdir(),'deskbot-stop-'))
  const file=join(dir,'demo.sqlite'),other=join(dir,'separate.sqlite')
  const server=serve({app:new App({store:new Store(':memory:')}),port:0,townOnly:true})
  await once(server,'listening')
  t.after(async()=>{
    if(server.listening)await new Promise(done=>server.close(done))
    rmSync(dir,{recursive:true,force:true})
  })
  const port=server.address().port
  allowExit(server,port,file)
  assert.equal(await requestExit(port,other),false)
  assert.equal(await requestExit(port===65535?port-1:port+1,file),false)
  assert.equal(server.listening,true)
  assert.equal(await requestExit(port,file),true)
  assert.equal(server.listening,false)
  assert.equal(await requestExit(port,file),false)
})
