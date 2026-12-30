import {existsSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {dirname,join,resolve} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {defaultPath} from '../src/store.mjs'
import {digest} from '../src/common.mjs'

// Local stop request only. Never terminate a PID and never expose a shutdown route
// to a browser. Each listener watches only its own per-launch random file.
function session(port,file){
  if(!Number.isSafeInteger(port)||port<1024||port>65535)throw Error('端口号不正确。')
  return join(dirname(resolve(file)),'.town-'+digest(resolve(file)).slice(0,20)+'-'+port)
}
function read(file){
  try{return readFileSync(file,'utf8')}catch{return ''}
}
function drop(file,value){
  try{if(read(file)===value)unlinkSync(file)}catch{}
}
const valid=id=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)
export function allowExit(server,port,file=defaultPath()){
  const base=session(port,file),id=randomUUID(),watch=base+'-'+id+'.close'
  const old=read(base)
  if(valid(old))drop(base,old)
  try{writeFileSync(base,id,{flag:'wx',mode:0o600})}
  catch{console.warn('此目录不能使用退出快捷方式，关闭服务请按 Ctrl+C。');return}
  const timer=setInterval(()=>{
    if(!existsSync(watch)||read(watch)!==id)return
    clearInterval(timer)
    server.close()
    server.closeIdleConnections()
  },750)
  timer.unref()
  server.once('close',()=>{
    clearInterval(timer);drop(watch,id);drop(base,id)
  })
}
export async function requestExit(port,file=defaultPath()){
  const base=session(port,file),id=read(base)
  if(!valid(id))return false
  const watch=base+'-'+id+'.close'
  if(read(watch)!==id)writeFileSync(watch,id,{flag:'wx',mode:0o600})
  for(let n=0;n<150;n++){
    if(read(base)!==id)return true
    await sleep(100)
  }
  drop(watch,id)
  throw Error('没有收到本机服务的退出确认。若服务窗口仍在，请在窗口按 Ctrl+C。')
}
