import { createServer } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import { readFileSync, statSync,createReadStream } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve, sep, extname } from 'node:path'
import { App,defs } from './app.mjs'
import { check, TICK, digest } from './common.mjs'
import { library } from './town/service.mjs'
import { defaultPath } from './store.mjs'
export const instanceKey=()=>digest(resolve(defaultPath())).slice(0,20)

const web=fileURLToPath(new URL('../web/',import.meta.url))
const mime={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.zip':'application/zip','.bin':'application/octet-stream','.txt':'text/plain'}
const send=(res,data,status=200)=>{
  const b=Buffer.from(JSON.stringify(data))
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':b.length,'Cache-Control':'no-store'})
  res.end(b)
}
async function requestBody(req){
  const chunks=[];let len=0
  for await(const c of req){len+=c.length;check(len<=120000,'请求内容太大。',413);chunks.push(c)}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
  catch{check(false,'请求格式错误。')}
}
export function serve({app=new App(),port=43717,townOnly=false,focusKey=process.env.ULEMI_TOWN_KEY}={}){
  let deskActive=!townOnly
  function deskResponse(res,slot,body){
    if(slot==='live')deskActive=true
    return send(res,body)
  }
  const server=createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    const mini=req.url==='/corner'
    res.setHeader('X-Frame-Options',mini?'SAMEORIGIN':'DENY')
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; base-uri 'none'; frame-ancestors "+(mini?"'self'":"'none'")+"; form-action 'self'")
    try{
      const host=req.headers.host,listen=server.address().port
      check(host==='localhost:'+listen||host==='127.0.0.1:'+listen,'仅允许本机访问。',403)
      const url=new URL(req.url,'http://'+host)
      const origin=req.headers.origin
      check(!origin||origin==='http://'+host,'来源不匹配。',403)
      check(!['cross-site','same-site'].includes(req.headers['sec-fetch-site'])||req.headers['sec-fetch-mode']==='navigate','请直接打开本地页面。',403)
      const name=url.pathname,slot=url.searchParams.get('slot')??'live'
      if(name.startsWith('/api/')){
        if(name==='/api/health')return send(res,{ok:true,app:'tablemate',version:1,town:2,instance:instanceKey()})
        check(req.headers['x-tablemate']==='1','需要从本机应用请求。',403)
        if(name==='/api/town/companion'){
          const auth=Buffer.from(req.headers.authorization??'')
          const expected=Buffer.from('Bearer '+(focusKey??''))
          check(!origin&&!url.search&&/^[0-9a-f]{64}$/.test(focusKey??'')&&
            auth.length===expected.length&&timingSafeEqual(auth,expected),'请在本机连接 Ulemii。',403)
          if(req.method==='GET')return send(res,{town:app.town.atDesk()})
          check(req.method==='POST'&&req.headers['content-type']==='application/json','需要一份专注记录。',415)
          return send(res,app.town.companionFocus(await requestBody(req)))
        }
        if(req.method==='GET'){
          if(name==='/api/state')return deskResponse(res,slot,app.run(slot))
          if(name==='/api/town/defs')return send(res,library)
          if(name==='/api/town/state')return send(res,app.town.run(slot,undefined,url.searchParams.get('opening')))
          if(name==='/api/defs')return send(res,defs)
          if(name==='/api/clock'){
            const row=app.store.read.get(slot),clock=app.clock()
            const changed=!row||row.revision!==Number(url.searchParams.get('revision'))||clock>=Number(url.searchParams.get('due'))
            return send(res,{changed,clock})
          }
        }
        if(req.method==='POST'){
          check((req.headers['content-type']??'').split(';')[0]==='application/json','只接受 JSON。',415)
          const payload=await requestBody(req)
          check(payload&&typeof payload==='object'&&!Array.isArray(payload))
          if(name==='/api/town/query'){
            if(payload.op==='tryLetters')return send(res,await app.town.tryLetters(slot,payload))
            return send(res,app.town.query(slot,payload))
          }
          if(name==='/api/town/act')return send(res,app.town.run(slot,payload))
          if(name==='/api/town/think'){
            check(origin==='http://'+host,'请在本机小镇页面中确认。',403)
            return send(res,await app.town.reflect(slot,payload))
          }
          if(name==='/api/town/ask')return send(res,await app.town.ask(slot,payload))
          if(name==='/api/town/connect'){
            check(slot==='live'&&origin==='http://'+host,'请在本机日常镇中操作。',403)
            return send(res,app.town.connect(payload))
          }
          if(name==='/api/town/weather'){
            check(slot==='live'&&origin==='http://'+host,'请在本机日常镇中操作。',403)
            return send(res,await app.town.city(payload))
          }
          if(name==='/api/town/session'){
            check(origin==='http://'+host,'请在本机小镇页面中设置。',403)
            return send(res,app.town.configure(payload))
          }
          if(name==='/api/query')return deskResponse(res,slot,app.query(slot,payload))
          if(name==='/api/act'){
            check(payload.body?.op!=='mcp','请通过独立的 MCP 通道连接。',403)
            check(payload.body?.op!=='sensor.frame','连续采样仅通过本机读数程序接收。',403)
            check(payload.body&&typeof payload.rid==='string','需要操作标识。')
            const ephemeral=payload.body.op==='receipt'
            if(ephemeral)delete payload.expected
            return deskResponse(res,slot,app.run(slot,payload,{small:ephemeral}))
          }
        }
        check(false,'未找到接口。',404)
      }
      check(req.method==='GET'||req.method==='HEAD','不支持此方法。',405)
      check(/^\/[a-zA-Z0-9._/-]*$/.test(name)&&!name.includes('..')&&!name.includes('/.'),'路径无效。',404)
      const file=resolve(web,name==='/town'?'town.html':name==='/'||mini?'index.html':name.slice(1))
      const ext=extname(file)
      check(file.startsWith(web)&&mime[ext],'未找到页面。',404)
      const stat=statSync(file,{throwIfNoEntry:false})
      check(stat?.isFile(),'未找到文件。',404)
      const etag='"'+stat.size+'-'+Math.floor(stat.mtimeMs)+'"'
      const headers={'Content-Type':mime[ext],'Content-Length':stat.size,'ETag':etag,
        'Cache-Control':['.png','.bin','.woff2'].includes(ext)?'private,max-age=3600':'no-cache'}
      if(req.headers['if-none-match']===etag){res.writeHead(304,{'ETag':etag});return res.end()}
      if(ext==='.zip')headers['Content-Disposition']='attachment; filename="S17-'+(name.split('/').at(-2)==='models'?'fit':name.split('/').at(-2))+'-A1mini.zip"'
      res.writeHead(200,headers)
      if(req.method==='HEAD')return res.end()
      createReadStream(file).on('error',()=>res.destroy()).pipe(res)
    }catch(e){
      if(!e.status)console.error(e.name,e.code||'',e.message?.slice(0,150))
      if(!res.headersSent)send(res,{error:e.status?e.message:'本地操作未能保存，请稍后重试。'},e.status??500)
    }
  })
  server.listen(port,'127.0.0.1')
  let next=0,nextTown=0
  const beat=setInterval(()=>{
    const now=app.clock()
    if(now>=nextTown){
      try{app.town.beat();nextTown=now+30000}
      catch{nextTown=now+10000}
    }
    if(!deskActive||now<next)return
    try{
      const {state:s}=app.run()
      const t=s.tools
      next=Math.min(s.world.at+TICK,...[t.timer?.end,...t.alarms.flatMap(i=>[i.next,i.snooze]),...t.tasks.map(i=>i.sent||i.done?null:i.due)].filter(Boolean),app.clock()+30000)
    }catch{next=app.clock()+10000}
  },1000)
  beat.unref()
  server.on('close',()=>{clearInterval(beat);app.close()})
  return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const server=serve({port:Number(process.env.TABLEMATE_PORT||43717)})
  server.once('listening',()=>console.log('同桌 · http://127.0.0.1:'+server.address().port+'/'))
  server.once('error',e=>{console.error('本地服务启动失败',e.code);process.exitCode=1})
  for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>server.close())
}
