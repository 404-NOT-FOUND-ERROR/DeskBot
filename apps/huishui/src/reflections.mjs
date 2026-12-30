import { TICK, MIN, cap, day, hour, num, one, check, flag } from './common.mjs'

// Only a category and its time cross the boundary. People, locations and
// incoming sentences are not part of the accepted vocabulary.
export const reflections={
  sun:{title:'放晴',kind:'weather',sky:'clear',track:'beacon',line:'窗帘边缘镶了一圈金色'},
  rain:{title:'降雨',kind:'weather',sky:'rain',track:'whale',line:'雨点在窗台上敲出了不同的音高'},
  wind:{title:'起风',kind:'weather',sky:'wind',track:'whale',line:'晾在窗边的信纸翻了面'},
  fog:{title:'雾天',kind:'weather',sky:'mist',track:'beacon',line:'远处只剩下一小点暖光'},
  sky:{title:'星象消息',kind:'sky',track:'orbit',line:'星象台送来一张今晚的观测票'},
  celebration:{title:'节日',kind:'holiday',track:'beacon',line:'街角送来一张写着点灯时间的请柬'},
  sprout:{title:'季节变化',kind:'season',track:'peach',line:'一张明信片里夹着一颗种子'},
  visitor:{title:'有访客来过',kind:'visitor',track:'whale',line:'过路人留下一段没唱完的旋律'},
  letter:{title:'远方的消息',kind:'letter',track:'orbit',line:'一张没有署名的地图漂到了岸边'}
}
export function parseFeed(input){
  check(input&&input.schema==='tablemate.signals/1'&&Array.isArray(input.entries)&&input.entries.length>=1&&input.entries.length<=32,'请选择含有 1 至 32 条信息的同桌信号文件。')
  check(Object.keys(input).every(k=>['schema','entries'].includes(k)),'只接收类别和时距，不需要原文或地点。')
  const set=new Set()
  const entries=input.entries.map(e=>{
    check(e&&typeof e==='object'&&Object.keys(e).every(k=>['afterMinutes','type','hours'].includes(k)),'请只提供时距、类别和天气持续时长。')
    const type=one(e.type,Object.keys(reflections)),afterMinutes=num(e.afterMinutes,30,90*1440)
    check(afterMinutes%30===0,'时距需为 30 分钟的整倍数。')
    check(!set.has(afterMinutes),'同一时刻只能安排一件事。')
    set.add(afterMinutes)
    const weather=reflections[type].kind==='weather'
    check(weather||e.hours===undefined,'只有天气可以设置持续时间。')
    return weather?{afterMinutes,type,hours:num(e.hours??6,1,48)}:{afterMinutes,type}
  })
  return {schema:input.schema,entries:entries.sort((a,b)=>a.afterMinutes-b.afterMinutes)}
}
export function adjustInputs(w,a,now){
  const f=w.outside??={calendar:false,pending:[],recent:[]}
  if(a.op==='outside.calendar'){f.calendar=flag(a.on);return}
  if(a.op==='outside.clear'){f.pending=[];return}
  check(a.op==='outside.add')
  const clean=parseFeed(a.feed)
  const anchor=Math.ceil(now/TICK)*TICK
  const rows=clean.entries.map(e=>({type:e.type,at:anchor+e.afterMinutes*MIN,...(e.hours?{hours:e.hours}:{})}))
  check(f.pending.length+rows.length<=32,'待投递记录超过 32 条。')
  check(!f.pending.some(t=>rows.some(x=>x.at===t.at)),'这段时间已经安排了来信，未重复保存。')
  f.pending=f.pending.concat(rows).sort((a,b)=>a.at-b.at)
  return rows.length
}
const monthly=['celebration','letter','sprout','sprout','visitor','letter','visitor','sky','sprout','letter','sky','celebration']
export function receiveInputs(w,post,record){
  const f=w.outside
  if(!f)return
  // A simulated half-hour is the minimum granularity. An imported event
  // takes precedence over a calendar card on the same turn.
  let e=f.pending[0]?.at<=w.at?f.pending.shift():null
  const date=day(w.at,w.tz)
  if(!e&&f.calendar&&date.endsWith('-01')&&hour(w.at,w.tz)>=9&&hour(w.at-TICK,w.tz)<9){
    e={type:monthly[Number(date.slice(5,7))-1],at:w.at,calendar:true}
  }
  if(!e)return
  const r=reflections[e.type],weather=r.kind==='weather'
  const missed=!weather&&w.inbox.length>=16
  if(!missed){
    const item=post(w,{...r,hours:e.hours},w.at)
    if(!weather){
      item.scene=r.line
      record(w,'post',r.line+'。','信封还没有拆，暂时不会影响手头的心愿。',{track:r.track,arc:null,share:false})
    }
  }
  cap(f.recent,{at:e.at,type:e.type,calendar:!!e.calendar,missed},16)
}
