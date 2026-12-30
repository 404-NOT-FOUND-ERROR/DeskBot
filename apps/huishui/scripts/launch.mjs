import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {serve,instanceKey} from '../src/server.mjs'

function openPage(url) {
  if(process.platform!=='win32')return
  const child=spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore'})
  child.on('error',()=>console.log('可在浏览器中手动打开 '+url))
  child.unref()
}
export async function launch({open=true,fresh=false,town=false,port=Number(process.env.TABLEMATE_PORT||43717)}={}){
  if(!Number.isSafeInteger(port)||port<1024||port>65535)throw Error('端口号不正确。')
  const origin='http://127.0.0.1:'+port+'/'
  const url=origin+(town?'town?door=home#port':'')
  async function status(){
    try{
      const response=await fetch(origin+'api/health',{redirect:'error',signal:AbortSignal.timeout(1800)})
      if(!response.ok)return false
      const v=await response.json()
      return v.app==='tablemate'&&v.version===1&&(!town||v.town===2)&&v.instance===instanceKey()
    }catch{return false}
  }
  if(!fresh&&await status()){
    console.log('同桌已在运行。 '+url)
    if(open)openPage(url)
    return null
  }
  const server=serve({port,townOnly:town})
  try{await once(server,'listening')}
  catch(e){
    server.close()
    if(e.code==='EADDRINUSE')throw Error('这个端口已被另一份程序占用。请先关闭旧的服务窗口。')
    throw e
  }
  if(!(await status())){server.close();throw Error('本地服务暂不可用。')}
  console.log('同桌 · S17  '+url+'\n使用提醒时请保留服务窗口和浏览器页面。按 Ctrl+C 退出。')
  if(open)openPage(url)
  const stop=()=>{server.close();server.closeIdleConnections()}
  server.once('close',()=>{process.off('SIGINT',stop);process.off('SIGTERM',stop)})
  for(const sig of ['SIGINT','SIGTERM'])process.on(sig,stop)
  return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{await launch({open:!process.argv.includes('--no-open')})}
  catch(e){console.error(e.message);process.exitCode=1}
}
