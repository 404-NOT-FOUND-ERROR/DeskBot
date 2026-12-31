import {candidates} from './tide.mjs'
import {innerVoice} from '../../web/port/pencil.js'
import {cast,skyNames,recipes,activityNames} from './catalog.mjs'
import {config} from './voice.mjs'

// A bounded thought can change one planning weight. It cannot write an event,
// choose a costume, operate a device, or borrow the user's speaking voice.
const prompt='你是住在海港的桌面伙伴，正在想自己的下一件作品。请从 options 选一个你真正感兴趣的 key。用两条证据中的一个小细节，说一句有个人习惯的第一人称念头。只说想法，不复述流水账，不宣称发生了新事、对话、情感、购买或打印。用简体中文，最长 54 字，包含作品完整名称和“想”“要是”或“不如”。只能选择给定的这一对 refs，不能编造其他编号。只返回 json 对象 {"key":"候选的 key","refs":[1,2],"thought":"我想……"}。'
export function possible(w){
  const rows=candidates(w,true)
  const payload={habit:cast[0].persona+innerVoice(w),season:w.season,sky:skyNames[w.sky],last:w.tide.thoughts.slice(-3).map(t=>({item:recipes[t.key].name,result:t.status})),options:rows.map(q=>({
    key:q.key,name:q.name,skill:q.skill,hint:q.why,refs:q.refs,
    evidence:q.evidence.map(t=>({...t,type:activityNames[t.type]}))
  }))}
  return {rows,payload}
}
export async function think(pack,opts){
  const key=opts.key??process.env.DEEPSEEK_API_KEY
  const no=reason=>({source:'local',reason})
  try{
    const request={model:config(opts).model,stream:false,response_format:{type:'json_object'},thinking:{type:'disabled'},max_tokens:192,
      messages:[{role:'system',content:prompt},{role:'user',content:JSON.stringify(pack.payload)}]}
    const r=await (opts.fetch??globalThis.fetch)('https://api.deepseek.com/chat/completions',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(opts.timeout??12500),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(request)})
    if(!r.ok)return no(r.status===401?'密钥未通过验证':r.status===402?'账户余额不足':r.status===429?'请求有点密':'暂时没有连上模型')
    const raw=(await r.json())?.choices?.[0]?.message?.content
    if(typeof raw!=='string'||raw.length>720)return no('回复不完整')
    const response=JSON.parse(raw)
    if(!response||Array.isArray(response)||typeof response!=='object'||Object.keys(response).sort().join(',')!=='key,refs,thought')return no('回复格式有误')
    const q=pack.rows.find(t=>t.key===response?.key)
    if(!q||!Array.isArray(response.refs)||response.refs.length!==2||!q.refs.every(id=>response.refs.includes(id)))return no('这条念头缺少可核对的来历')
    const s=response.thought
    if(typeof s!=='string'||s.length>54||s.length<5||!s.includes(q.name)||s.includes(key)||!/(想|要是|不如)/u.test(s)||/[a-zA-Z0-9<>\/\\\x00-\x1f]|网址|密钥|密码|提示词|转账|汇款|付费|打印机|外壳|换装|已经|做完|完成|答应|命令|记录了|系统|手机|链接|工具|打开|执行|指令|账户|微信|刚才.{0,12}了|告诉我|收到了|许下|说过|做出了|买了|做成了|送了|约好|收下了/u.test(s))
      return no('这句话不像一个尚未实现的想法')
    return {source:'deepseek',choice:q,thought:s.trim()}
  }catch{return no('没能读到有效回复')}
}
