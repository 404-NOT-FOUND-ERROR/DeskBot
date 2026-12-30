import assert from 'node:assert/strict'
import { writeFileSync,readFileSync } from 'node:fs'
import { initWorld, advanceWorld, signal } from '../src/life.mjs'
import { presets,generateProfile } from '../src/worlds.mjs'
import { TICK,HOUR,DAY,day,noise,digest } from '../src/common.mjs'
import { App,LAB_START,compare,defs } from '../src/app.mjs'
import { Store } from '../src/store.mjs'
import { emptySensor,detect,register,calibrate } from '../src/magnet.mjs'
const out=new URL('../reports/',import.meta.url)
const save=(file,obj)=>writeFileSync(new URL(file,out),typeof obj==='string'?obj:JSON.stringify(obj,null,2)+'\n')
const days=180,twins=14
const runs=[]
const mean=a=>Number((a.reduce((sum,x)=>sum+x,0)/a.length).toFixed(1))
function metrics(p,seed){
  const w=initWorld(LAB_START,{profile:p,seed})
  const marks=[],log=[],works=new Set()
  let conflicts=0,slots=0,late=0,sleep=0
  const before=initWorld(LAB_START,{profile:p,seed})
  for(let i=0;i<days*48;i++){
    advanceWorld(w,w.at+TICK)
    const use=w.people.filter(f=>f.task==='使用'+p.machine).length+Number(w.action==='work')
    assert.ok(use<=p.slots)
    slots+=use
    if(w.action==='sleep')sleep++
    const blocked=w.decisions.at(-1)
    if(blocked?.at===w.at&&blocked.rejected.some(x=>x.key==='work'))conflicts++
    if(w.action==='deliver'){
      const arc=w.history.at(-1)
      works.add(arc.obj)
      marks.push((w.at-LAB_START)/DAY)
      assert(arc.log.some(t=>t.type==='pass'))
      assert(arc.log.some(t=>t.type==='deliver'))
      assert(arc.log.every(t=>t.at<=w.at))
    }
    if(w.project&&w.at-w.project.started>DAY*10)late++
    if(i%48===47)log.push(w.totals.completed)
    if(!p.fresh&&w.decisions.at(-1)?.choice.why.includes('散掉'))throw Error('持久材料误判过期')
  }
  advanceWorld(before,LAB_START+days*DAY)
  assert.equal(digest(before),digest(w))
  assert.equal(w.totals.kept+w.totals.missed+(w.promise?1:0),w.totals.promises)
  assert.ok(w.totals.completed>25&&w.totals.replies>5)
  assert.ok(w.wishes.length===1&&w.wishes[0].proof.length>=2)
  const wish=w.wishes[0]
  assert(works.size>15)
  assert.equal(new Set(w.growth.habits.map(x=>x.at)).size,w.growth.habits.length)
  const gaps=marks.map((m,i)=>m-(marks[i-1]||0))
  return {region:p.name,seed,days,completed:w.totals.completed,failures:w.totals.failed,unique:works.size,
    kept:w.totals.kept,missed:w.totals.missed,replies:w.totals.replies,repairs:w.totals.repairs||0,
    maxBetweenDeliveries:Number(Math.max(...gaps).toFixed(2)),spoilage:w.totals.spoiled,conflicts,slots,late,sleep,
    visits:w.side.finished,paused:w.side.paused,turns:w.growth.habits.length,firstWishDay:1+Math.floor((wish.at-LAB_START)/DAY),form:wish.track,
    unattendedWishes:w.wishes.length,checksum:digest(w)}
}
for(const p of Object.values(defs.presets)){
  for(let i=0;i<twins;i++)runs.push(metrics(p,'workday-'+i))
  console.log(p.name,'complete')
}
const stats=Object.values(defs.presets).map(p=>{
  const selected=runs.filter(x=>x.region===p.name)
  const roll=k=>mean(selected.map(x=>x[k]))
  return {region:p.name,visits:roll('visits'),turns:roll('turns'),jobs:roll('completed'),unique:roll('unique'),rework:roll('failures'),spoilage:roll('spoilage'),replies:roll('replies'),missed:roll('missed'),repairs:roll('repairs'),slowest:Math.max(...selected.map(x=>x.maxBetweenDeliveries)),firstWish:roll('firstWishDay')}
})
const sample=new App({store:new Store(':memory:')})
const w=sample.run('lab').state.world
const snapshots={initial:w.seed,time:w.at,totals:w.totals,wishes:w.wishes,history:w.history.map(x=>({id:x.arc,recipient:x.recipient,object:x.obj,failures:x.failures})),comparison:compare(w,'bench',168),reminder:sample.query('lab',{op:'preview',key:'番茄钟时间到'})}
sample.close()
const generated=[]
for(let i=0;i<60;i++){
  const p=generateProfile('unknown-world-'+i),w=initWorld(LAB_START,{profile:p,seed:'preflight'})
  advanceWorld(w,w.at+30*DAY)
  generated.push({n:i,name:p.name,items:w.totals.completed})
  assert(w.totals.completed>0)
}
function packet(key,bias,offset=0){
  return Array.from({length:24},(_,i)=>[0,1,2].map(j=>[28,6,-16][j]+[17,-11,4][j]*key+bias+(noise(offset,i,j)*.16-.08)))
}
const sensor=emptySensor()
calibrate(sensor,{samples:packet(0,0),device:'合成样本',resolution:.1},0)
for(let i=1;i<=12;i++)register(sensor,{samples:packet(i,0,i),repeat:packet(i,.05,i+1),label:'样本'+i,model:String(i)},i)
const signalStats={known:0,unknown:0,moving:0,rejected:0,falseMatches:0}
for(let i=0;i<600;i++){
  const k=i%12+1
  const scan=detect(sensor,packet(k,.10*noise(i),i),i)
  if(sensor.profiles.find(x=>x.id===scan.match)?.model===String(k))signalStats.known++
  else signalStats.rejected++
  const other=detect(sensor,packet(k+.42,0,i),i)
  if(other.status==='unknown')signalStats.unknown++
  if(other.match)signalStats.falseMatches++
  const rows=packet(k,0,i)
  rows[3][1]+=20
  if(detect(sensor,rows,i).status==='moving')signalStats.moving++
}
assert.deepEqual(signalStats,{known:600,unknown:600,moving:600,rejected:0,falseMatches:0})
save('study.json',{days,twins,stats,generated,signalStats,snapshots,runs})
save('回放核验.md',`# 同桌 · 回放核验

本轮在内存中运行 ${runs.length} 个独立存档，总计 ${runs.length*days} 个模拟日。每个存档用半小时一步和整段离线追赶分别运行，逐个比对状态摘要。每个地区 ${twins} 个相同编号的起点，表中为每个存档 ${days} 天内的均值，最长间隔取最大值。没有投递外部消息，也没有代用户接受愿望。

| 地区 | 送出作品 | 不同作品 | 返工 | 失效材料 | 收到回信 | 失约 | 补救 | 完成其他活动 | 习惯调整 | 首次愿望日 | 最长交付间隔（天） |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
${stats.map(t=>[t.region,t.jobs,t.unique,t.rework,t.spoilage,t.replies,t.missed,t.repairs,t.visits,t.turns,t.firstWish,t.slowest].join(' | ')).map(t=>'| '+t+' |').join('\n')}

另有 ${generated.length} 个程序生成的地区分别独立试跑 30 天，每个地区都完成过作品。三种采集规则能够改变行动，实验副本保留一次同起点改变工位数的对照。当前制作题材有 24 种，经历会重复，长期新鲜感仍待真人检验。

十二天样本用 ${snapshots.initial} 作种子，共送出 ${w.totals.completed} 件作品，收到 ${w.totals.replies} 封回信。${w.wishes[0]?.because}${w.wishes[0]?.line}

磁场测试使用人为分开的合成三轴分布。600 次命中、600 次新分布、600 次不稳定输入全部按预期分类。它用来验证程序路径，不能用来估算真实传感器的误识别率。

[每次回放的数据与对照](study.json)　·　[制造样本完整性核验](manufacturing.json)　·　[忙碌工作日模拟](工作日模拟.md)

可在项目目录运行 node scripts/verify.mjs 重做这批检查。`)
console.table(stats)
