import { check, find, id, MIN, str } from './common.mjs'

const magnitude=v=>Math.hypot(...v)
const minus=(a,b)=>a.map((x,i)=>x-b[i])
const distance=(a,b)=>magnitude(minus(a,b))
const mean=rows=>[0,1,2].map(i=>rows.reduce((s,r)=>s+r[i],0)/rows.length)
const round=x=>Number(x.toFixed(3))
const v3=a=>Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e7)
export function summarize(rows){
  check(Array.isArray(rows)&&rows.length>=8&&rows.length<=512,'每次采集需包含 8 至 512 组三轴读数。')
  check(rows.every(v3),'每行都需要三个有限数字 X、Y、Z。')
  const center=mean(rows),spread=Math.max(...rows.map(row=>distance(row,center)))
  const half=Math.floor(rows.length/2)
  const drift=distance(mean(rows.slice(0,half)),mean(rows.slice(half)))
  return {center,spread,drift,n:rows.length}
}
export const emptySensor=()=>({baseline:null,jitter:0,profiles:[],last:null,serial:0})
const radius=(measurement,sensor)=>Math.max(3*sensor.jitter,3*measurement.spread,2*measurement.drift)
export function calibrate(sensor,{samples,device,resolution},now){
  check(!sensor.profiles.length,'请先移除已有登记，再重新标定裸机。')
  const base=summarize(samples)
  check(typeof resolution==='number'&&Number.isFinite(resolution)&&resolution>0&&resolution<=1e5,'请填写传感器的正分辨率，单位应与读数一致。')
  sensor.baseline={...base,device:str(device,40),at:now,resolution}
  sensor.jitter=Math.max(resolution,base.spread,base.drift)
  sensor.last=null
  delete sensor.capture
}
function measure(sensor,samples){
  const base=sensor.baseline
  check(base,'先取下外壳，在同一地点、同一姿态采集裸机基线。')
  const m=summarize(samples)
  const vector=minus(m.center,base.center)
  return {vector,spread:m.spread,drift:m.drift,n:m.n,radius:radius(m,sensor),
    stable:m.spread<=sensor.jitter*3&&m.drift<=sensor.jitter*3}
}
export function classify(sensor,samples){
  return classifyStats(sensor,measure(sensor,samples))
}
function classifyStats(sensor,m){
  const fits=sensor.profiles.map(p=>({id:p.id,d:distance(m.vector,p.vector),r:p.radius}))
    .sort((a,b)=>a.d-b.d)
  const first=fits[0],base=magnitude(m.vector)
  const overlaps=fits.filter(x=>x.d<=x.r+m.radius)
  let status='unknown'
  if(!m.stable)status='moving'
  else if(base<=3*sensor.jitter)status='bare'
  else if(base<=m.radius+3*sensor.jitter)status='ambiguous'
  else if(first&&first.d<=first.r&&overlaps.length===1)status='match'
  else if(overlaps.length)status='ambiguous'
  return {status,match:status==='match'?first.id:null,signal:round(base),spread:round(m.spread),drift:round(m.drift),
    nearest:first?round(first.d):null,bands:overlaps.length,delta:m.vector.map(round)}
}
export function register(sensor,{samples,repeat,label,model},at){
  return registerStats(sensor,measure(sensor,samples),measure(sensor,repeat),label,model,at)
}
function registerStats(sensor,a,b,label,model,at){
  check(sensor.profiles.length<100,'登记数量已达上限。')
  const check1=classifyStats(sensor,a),check2=classifyStats(sensor,b)
  check(check1.status==='unknown'&&check2.status==='unknown','基线太近、尚未稳定或靠近已有外壳，请重新采集。')
  const diff=distance(a.vector,b.vector)
  check(diff<=Math.max(a.radius,b.radius)*1.5,'两次装配的差异偏大，请检查姿态和磁铁是否固定。')
  const vector=mean([a.vector,b.vector]),r=Math.max(a.radius,b.radius)+diff/2
  check(magnitude(vector)>2*r+3*sensor.jitter,'信号相对裸机基线太弱。')
  check(sensor.profiles.every(x=>distance(x.vector,vector)>x.radius+r+3*sensor.jitter),'和已有外壳的识别范围重合，请调整后重试。')
  const record={id:id(),model,label:str(label,28),vector,radius:r,at,repeatError:round(diff),samples:[a.n,b.n]}
  sensor.profiles.push(record);sensor.last=null;delete sensor.capture
  return record
}
export function detect(sensor,samples,at){
  const result=classify(sensor,samples)
  delete sensor.capture
  sensor.last={...result,id:id(),at}
  return sensor.last
}
// Unknown shells require removal and a second stable installation. Store
// summaries only. No incoming sensor frame has authority to choose a wearer.
export function streamReading(sensor,{samples,device},at){
  check(sensor.baseline&&device===sensor.baseline.device,'设备名与当前裸机基线不符。')
  const m=measure(sensor,samples),result=classifyStats(sensor,m)
  const old=sensor.capture
  if(old&&at-old.at>10*MIN)delete sensor.capture
  if(result.status==='unknown'){
    const c=sensor.capture
    const similar=c&&distance(c.first.vector,m.vector)<=Math.max(c.first.radius,m.radius)*1.5
    if(!similar)sensor.capture={at,first:m,detached:false}
    else if(c.detached)c.second=m
    result.ready=!!sensor.capture.second
  }else if(result.status==='bare'&&sensor.capture){
    sensor.capture.detached=true
    delete sensor.capture.second
  }else if(['match','ambiguous'].includes(result.status))delete sensor.capture
  sensor.last={...result,id:id(),at,via:'stream'}
  return {status:result.status,ready:!!result.ready}
}
export function bindStream(sensor,a,at){
  const c=sensor.capture,m=sensor.last
  check(c?.second&&c.detached&&m?.status==='unknown'&&m.ready&&m.id===a.scan&&m.at<=at&&at-m.at<=2*MIN&&at-c.at<=10*MIN,'采集已更新或超时，请重新装配两次。',409)
  return registerStats(sensor,c.first,c.second,a.label,a.model,at)
}
export function verifyMatch(sensor,a,now){
  const m=sensor.last
  check(m&&m.id===a.scan&&m.status==='match'&&m.at<=now&&now-m.at<=2*60000,'请重新采集这套外壳的读数。')
  const match=find(sensor.profiles,m.match)
  sensor.last=null
  return match
}
