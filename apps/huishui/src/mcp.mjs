// stdio only. Never opens a network connection or an ESP tool channel.
import { createInterface } from 'node:readline'
import { App } from './app.mjs'
import { events } from './context.mjs'

const app=new App()
const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const tool={name:'tablemate_context',
  description:'仅在明确收到同名提醒语义，或用户直接询问伙伴近况时调用一次。只能取得可选的短句，不能执行计时、闹钟、记录、换装或推断用户情况。输入不得附带聊天和私事。',
  inputSchema:{type:'object',additionalProperties:false,properties:{semantic:{type:'string',enum:Object.keys(events)}},required:['semantic']},
  annotations:{title:'同桌的一句话',readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false}}
const reply=(id,result)=>({jsonrpc:'2.0',id,result})
const failure=(id,code,message)=>({jsonrpc:'2.0',id,error:{code,message}})
let ready=false
function handle(req){
  const {id,method,params={}}=req||{}
  if(req?.jsonrpc!=='2.0'||typeof method!=='string')return failure(id??null,-32600,'Invalid request')
  if(id===undefined)return null
  if(method==='initialize'){
    ready=true
    return reply(id,{protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:'2025-06-18',serverInfo:{name:'tablemate-s17',version:'1.0.0'},capabilities:{tools:{}}})
  }
  if(method==='ping')return reply(id,{})
  if(!ready)return failure(id,-32002,'Initialize first')
  if(method==='tools/list')return reply(id,{tools:[tool]})
  if(method!=='tools/call')return failure(id,-32601,'Method not found')
  const args=params?.arguments
  if(params?.name!==tool.name||!args||Object.keys(args).length!==1||!Object.hasOwn(events,args.semantic)||typeof args.semantic!=='string')return failure(id,-32602,'Invalid tool or semantic')
  try {
    const r=app.do('live',{op:'mcp',key:args.semantic},undefined,undefined,{small:true})
    return reply(id,{content:[{type:'text',text:JSON.stringify(r.result)}]})
  }catch(e){
    return reply(id,{content:[{type:'text',text:e.status===403?'未授权情境信息。请按原始工具结果简短回复。':'情境暂不可用，请仅使用原始工具结果。'}],isError:true})
  }
}
const input=createInterface({input:process.stdin,crlfDelay:Infinity})
for await(const line of input){
  if(!line.trim())continue
  let out
  try {out=line.length>16384?failure(null,-32600,'Message too large'):handle(JSON.parse(line))}
  catch{out=failure(null,-32700,'Parse error')}
  if(out)process.stdout.write(JSON.stringify(out)+'\n')
}
app.close()
