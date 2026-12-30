import {visitEnd} from '../../web/port/omens.js'
// Play a numeric observation through the same filter, candidate ranking and
// resident decisions as the real town. This journal has no SQLite sink, no
// API credentials and no network reader. The sample script never forces a
// recipient, a carrier, a delivery or a happy ending.
import {MIN,check} from '../common.mjs'
import {begin,step,audit} from './engine.mjs'
import {offer} from './current.mjs'
import {observations} from './observatory.mjs'
import {name} from './world.mjs'
import {objects,skies} from '../../web/port/omens.js'

const anchor=Date.parse('2026-04-07T06:00:00+08:00')
export const trials=Object.freeze({
  swell:{name:'长浪抵岸',src:'wave',unit:'米',values:[2.1,2.62,2.83,3.17,2.74],period:[10,14,13,13,15]},
  stillSea:{name:'海面像镜子',src:'wave',unit:'米',values:[.93,.82,.76,.65,.61],period:[10,9,10,11,9]},
  sunBraid:{name:'太阳风加速',src:'wind',unit:'千米 / 秒',values:Array.from({length:55},(_,i)=>
    Math.round(357+104*Math.min(1,Math.max(0,(i-18)/18))+Math.cos(i*1.63)*7))},
  quiet:{name:'短暂起伏',src:'wave',unit:'米',values:[1.34,1.48,4.19,1.61,1.26],period:[7,7,15,8,9]}
})
export function fixture(script,at=anchor){
  const {src,values,period}=script
  const stamp=i=>new Date(at-(values.length-i-1)*MIN*(src==='wave'?30:1)).toISOString()
  if(src==='wind')return JSON.stringify(values.map((v,i)=>({
    active:true,time_tag:stamp(i),proton_speed:v,proton_sample_size:30,max_data_flag:0,max_convergence_flag:0
  })))
  return ['#YYYY MM DD hh mm WVHT DPD','#yr mo dy hr mn m sec',...values.map((v,i)=>
    stamp(i).slice(0,16).replace(/[-T:]/g,' ')+' '+v+' '+period[i])].join('\n')
}

export function rehearse({scenario='swell',seed='晴梨与风铃',limit=10}={}){
  check(typeof scenario==='string'&&Object.hasOwn(trials,scenario),'没有这次观测。')
  check(typeof seed==='string'&&[...seed].length<=36,'试验种子太长。')
  seed=[...seed.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim()].slice(0,32).join('')||'晴梨与风铃'
  check(Number.isInteger(limit)&&limit>=0&&limit<=10,'每天可收 0 到 10 件。')
  const ex=trials[scenario]
  const j=begin({seed,at:anchor,tz:480,circle:true,frontier:true})
  const w=j.w,box=w.tidings
  box.limit=limit
  const batch=observations(ex.src,fixture(ex),w.at)
  const candidate=batch.choices[0]
  const accepted=candidate&&offer(w,candidate)
  const out={format:'huishui.observation/1',synthetic:true,scenario,seed,limit,anchor,
    title:ex.name,channel:ex.src,unit:ex.unit,values:ex.values.slice(),period:ex.period?.slice(),
    samples:batch.total,stepMinutes:ex.src==='wind'?1:30,trigger:candidate?.k||null,
    label:candidate?.label,filter:!candidate?'filtered':!accepted?'off':'queued',
    route:[],total:0,outcome:!candidate?'filtered':!accepted?'off':'expired'}
  if(!accepted)return out
  let piece=null
  for(let i=0;i<176;i++){
    step(j)
    if(!piece)piece=box.recent.find(m=>m.k===candidate.k&&m.src===candidate.src)
    if(!piece&&!box.shelf.some(t=>t.key===candidate.key))break
    if(piece&&['gone','made'].includes(piece.state))break
  }
  const errors=audit(w)
  if(errors.length)throw Error('Observation invariant '+errors[0])
  out.total=w.tick
  out.admitted=box.used.length
  if(!piece)return out
  out.filter='delivered'
  out.reason=piece.reason
  out.outcome=piece.state
  if(piece.state==='gone')out.ending=visitEnd(piece)
  out.carrier=piece.carrier
  out.messenger=skies[piece.carrier][0]
  out.route=piece.route.map(({tick,kind,place,who})=>{
    const row={tick,kind,place}
    if(who!=null){row.person=who;row.name=name(w,who)}
    return row
  })
  out.item=objects[piece.k].item
  if(piece.state==='made')out.result=objects[piece.k].work
  return out
}
