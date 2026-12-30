import {createInterface} from 'node:readline'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import {App} from '../src/app.mjs'
import {defaultPath} from '../src/store.mjs'
import {check} from '../src/common.mjs'
import {classify} from '../src/magnet.mjs'

// A local adapter or a user-owned sensor program can pipe one X,Y,Z per line.
// The reader cannot register an identity or change clothes. No network or raw log.
export class Reader{
  constructor(app,slot,device){
    check(['live','lab'].includes(slot)&&device,'请选择 --lab 或 --live 并提供与基线一致的设备名称。')
    this.app=app;this.slot=slot;this.device=device;this.rows=[];this.prev=null
    this.sensor=this.load()
  }
  load(){
    const row=this.app.store.read.get(this.slot)
    check(row,'请先打开对应的日常或实验副本。')
    const sensor=JSON.parse(row.body).sensor
    check(sensor.baseline&&sensor.baseline.device===this.device,'请先标定同名裸机。')
    return sensor
  }
  push(line,now=Date.now()){
    const text=String(line).trim()
    if(!text)return null
    if(this.t!==undefined&&now-this.t>2500)this.rows.length=0
    this.t=now
    const row=text.split(/(?:\s*[,，;]\s*|\s+)/)
    if(text.length>120||row.length!==3||!row.every(x=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?$/.test(x)&&Math.abs(+x)<=1e7)){
      this.rows.length=0
      return {status:'invalid'}
    }
    this.rows.push(row.map(Number))
    if(this.rows.length<24)return null
    const samples=this.rows.splice(0)
    const sensor=this.load()
    const r=classify(sensor,samples)
    const prev=this.prev
    const key=r.status+'-'+r.match
    if(prev&&key===prev.key&&now-prev.at<75000&&sensor.last?.via==='stream'&&
      (r.status!=='unknown'||Math.hypot(...r.delta.map((x,i)=>x-prev.delta[i]))<sensor.jitter*2))return null
    const res=this.app.do(this.slot,{op:'sensor.frame',samples,device:this.device},undefined,undefined,{small:true})
    this.prev={key,at:now,delta:r.delta}
    return res.result
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  let app
  try{
    const [, , mode, device]=process.argv
    check(mode==='--lab'||mode==='--live','用法：node scripts/field.mjs --lab "与基线相同的设备名称"')
    check(existsSync(defaultPath()),'请先在同桌中标定裸机。')
    app=new App()
    const reader=new Reader(app,mode.slice(2),device)
    process.stderr.write('同桌磁场输入已就绪。每行 X,Y,Z。停止时按 Ctrl+C。\n')
    for await(const s of createInterface({input:process.stdin,crlfDelay:Infinity})){
      const result=reader.push(s)
      if(result)process.stdout.write(JSON.stringify(result)+'\n')
    }
  }catch(e){
    console.error(e.status?e.message:'读数未能处理。请检查本机存档与设备。')
    process.exitCode=1
  }finally{app?.close()}
}
