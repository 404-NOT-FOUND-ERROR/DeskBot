// Two numeric public feeds. Their output is always selected from a local
// vocabulary. These are storytelling thresholds, never forecasts or alerts.
// Both sensors are opt-in and policy/replay use the exact same tide queue.
import {MIN,HOUR} from '../common.mjs'

export const sensors = Object.freeze({
  wave:{url:'https://www.ndbc.noaa.gov/data/realtime2/51001.txt',maxBytes:1500000,interval:4,valid:10},
  wind:{url:'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json',maxBytes:6220000,interval:4,valid:8}
})
export function channel(src) {
  return Object.hasOwn(sensors,src) ? sensors[src] : null
}
const median=vs=>{
  const a=vs.slice().sort((a,b)=>a-b), n=a.length
  return n?(a[(n-1)>>1]+a[n>>1])/2:NaN
}
const newest=(a,b)=>b.time-a.time
function batch(src,rows,k,p,label) {
  const total=rows.length,at=rows[0]?.time
  if(!total)return {total:0,stale:true,choices:[]}
  return {total,choices:k?[{src,cat:src==='wave'?'earth':'orbit',k,p,label,
    key:src+'-'+k+'-'+Math.floor(at/(6*HOUR)),at}]:[]}
}
function ocean(text,now) {
  const lines=text.trim().split(/\r?\n/)
  const head=lines[0].trim().split(/\s+/), ix=head.indexOf('WVHT'), sec=head.indexOf('DPD')
  if(!/^#(YYYY|YY) MM DD hh mm /.test(head.join(' '))||ix<5||sec<5)throw Error('wave header')
  const units=lines[1]?.trim().split(/\s+/)
  if(units?.[ix]!=='m'||units[sec]!=='sec')throw Error('wave units')
  const rows=new Map()
  for(const line of lines.slice(2,451)){
    if(line.length>512)continue
    const v=line.trim().split(/\s+/)
    if(!/^\d{4}$/.test(v[0])||v.length<=Math.max(ix,sec)||v.slice(1,5).some(d=>!/^\d{1,2}$/.test(d)))continue
    const [y,m,d,h,b]=v.slice(0,5).map(Number)
    const time=Date.UTC(y,m-1,d,h,b), height=Number(v[ix]),period=Number(v[sec])
    if(!(m>=1&&m<=12&&h>=0&&h<24&&b>=0&&b<60&&new Date(time).getUTCDate()===d&&
      now>=time&&now-time<3*HOUR&&height>=0&&height<=32&&period>=1&&period<36))continue
    rows.set(time,{height,period,time})
  }
  const valid=[...rows.values()].sort(newest).slice(0,5)
  if(valid.length<3||valid[0].time-valid.at(-1).time<40*MIN||now-valid[0].time>94*MIN)
    return batch('wave',[])
  const height=median(valid.map(s=>s.height)), period=median(valid.map(s=>s.period))
  if(height>=2.5&&period>=12)return batch('wave',valid,'swell',72,'远海浮标 · 长浪接连经过')
  if(height<=.82&&period>=7)return batch('wave',valid,'stillSea',66,'远海浮标 · 连续几次浪很低')
  return batch('wave',valid)
}
function solarWind(text,now) {
  const log=JSON.parse(text)
  if(!Array.isArray(log))throw Error('wind data')
  const bins=new Map()
  for(const r of log.slice(0,12200)){
    if(!r||r.active!==true||typeof r.time_tag!=='string'||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z?$/.test(r.time_tag))continue
    const time=Date.parse(r.time_tag.endsWith('Z')?r.time_tag:r.time_tag+'Z')
    if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,19)!==r.time_tag.slice(0,19))continue
    const v=r.proton_speed
    if(!(Number.isFinite(v)&&v>120&&v<2400&&now>=time&&now-time<=90*MIN&&
      (r.proton_sample_size??1)>0 && (r.max_data_flag??0)===0 && (r.max_convergence_flag??0)===0))continue
    const key=Math.floor(time/MIN)
    if(!bins.has(key)||bins.get(key).time<time)bins.set(key,{time,v})
  }
  const list=[...bins.values()].sort(newest)
  if(!list.length||now-list[0].time>25*MIN)return batch('wind',[])
  const valid=list.filter(s=>list[0].time-s.time<55*MIN)
  const head=valid.filter(s=>list[0].time-s.time<18*MIN)
  const tail=valid.filter(s=>list[0].time-s.time>=31*MIN)
  if(head.length<7||head[0].time-head.at(-1).time<6*MIN)return batch('wind',[])
  const speed=median(head.map(m=>m.v))
  const growth=tail.length>=7&&speed-median(tail.map(m=>m.v))>=76
  if(speed>=528||growth)return batch('wind',valid,'sunBraid',growth?79:71,
    growth?'太阳风 · 一小段加速':'太阳风 · 好一阵子都跑得快')
  return batch('wind',valid)
}
export function observations(src,text,at) {
  if(src==='wave')return ocean(text,at)
  if(src==='wind')return solarWind(text,at)
  throw Error('unknown observation')
}
