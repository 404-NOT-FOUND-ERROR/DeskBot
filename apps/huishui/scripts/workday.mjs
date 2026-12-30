import {defs,LAB_START} from '../src/app.mjs'
import {initWorld,advanceWorld} from '../src/life.mjs'
import {initDialogue,prepare,logDelivery} from '../src/context.mjs'
import {DAY,MIN,time,digest} from '../src/common.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const cases=[],schedule=[25,80,255,405,560,810]
const days=28,seeds=8
const bins={A:{},B:{},C:{}}
const count=(o,k)=>{o[k]=(o[k]||0)+1}
const plus=(o,k,n)=>o[k]=(o[k]||0)+n
const label={A:'只报结果',B:'稳定口吻',C:'可带近况'}
const sample=[],timed={type:'focus.elapsed',minutes:25,required:'25 分钟的专注计时到了。'}
for(const [key,profile] of Object.entries(defs.presets)){
 for(let seed=0;seed<seeds;seed++){
  const w=initWorld(LAB_START,{seed:'trial-'+seed,profile})
  const twin=initWorld(LAB_START,{seed:'trial-'+seed,profile})
  const cx={A:initDialogue(),B:initDialogue(),C:initDialogue()}
  const seen=new Set(),modes=['A','B','C'],items=[]
  let prev=-Infinity
  for(let d=0;d<days;d++){
   let daily=0
   for(const minute of schedule){
    const at=LAB_START+DAY*d+minute*MIN
    advanceWorld(w,at-25*MIN)
    for(const mode of modes){
      const ctx=cx[mode]
      const start=prepare(w,ctx,{type:'timer.start',at:at-25*MIN,required:'25 分钟专注计时已开始。'},at-25*MIN,{mode,focus:true})
      assert(!start.fact)
      logDelivery(ctx,start)
    }
    advanceWorld(w,at)
    const lines={}
    for(const mode of modes){
      const ctx=cx[mode],b=bins[mode]
      const m=logDelivery(ctx,prepare(w,ctx,{...timed,at},at,{mode}))
      assert(m.text.startsWith(timed.required))
      count(b,'total');plus(b,'chars',m.text.length)
      if(m.text!==m.required)count(b,'longer')
      if(m.quiet){
        count(b,'quiet')
        assert(!m.fact&&m.text===m.required)
      }
      if(m.fact){
        assert.equal(mode,'C')
        assert(at-prev>=120*MIN)
        assert(++daily<=2)
        prev=at
        const source=w.events.find(e=>e.id===m.fact.id)
        assert(source&&source.share&&source.at===m.fact.at&&source.line===m.fact.line)
        assert(source.at<=at&&source.at>=at-14*60*MIN)
        assert(!seen.has(m.fact.id))
        seen.add(m.fact.id)
        count(b,'facts')
        if(source.arc)count(b,'arc')
        items.push({at,day:d+1,id:m.fact.id,type:source.type,line:source.line,age:(at-source.at)/MIN,arc:source.arc})
      }
      lines[mode]=m.text
    }
    assert.equal(lines.B!==lines.A,lines.C!==lines.A)
    if(seed===0&&key==='harbor'&&d===0)sample.push({clock:time(at,w.tz),...lines})
   }
  }
  advanceWorld(twin,w.at)
  assert.equal(digest(w),digest(twin))
  cases.push({region:profile.name,seed,days,offered:items.length,distinct:new Set(items.map(e=>e.line)).size,
    fromSameArc:items.filter((e,i)=>e.arc&&items.slice(0,i).some(x=>x.arc===e.arc)).length,events:items.map(({day,type,id,age})=>({day,type,id,age}))})
 }
}
const base=cases.length*days,round=n=>Number(n.toFixed(2))
const stats=Object.entries(bins).map(([mode,b])=>({mode,name:label[mode],total:b.total,quiet:b.quiet,added:b.longer||0,fromWorld:b.facts||0,perDay:round((b.facts||0)/base),length:round(b.chars/b.total)}))
const countTotal=cases.reduce((x,y)=>x+y.offered,0)
const repeat=cases.reduce((x,y)=>x+y.offered-y.distinct,0)
const fromSameArc=cases.reduce((x,y)=>x+y.fromSameArc,0)
const out=new URL('../reports/',import.meta.url)
writeFileSync(new URL('workday.json',out),JSON.stringify({days,seeds,schedule,stats,repeat,fromSameArc,sample,cases},null,2)+'\n')
writeFileSync(new URL('工作日模拟.md',out),`# 一个月里只用番茄钟，会碰到几次生活片段？

在同一条生活轨迹上分别运行三种本地提醒。四个地区各八个起点，合计 ${base} 个模拟日。一天六次专注计时，最后一次在夜间安静时段。每轮含开始和到点两个事件。没有主动提问或打开手记。表中仅统计到点提示。

| 表达 | 到点 | 静默时段 | 多说了一句 | 其中有出处的经历 | 日均经历 | 平均字数（含标点） |
|---|---:|---:|---:|---:|---:|---:|
${stats.map(b=>'| '+[b.mode+' · '+b.name,b.total,b.quiet,b.added,b.fromWorld,b.perDay,b.length].join(' | ')+' |').join('\n')}

每条都保留了时长和计时结果。在相同存档中没有重复使用同一条事件，同一天至多两次，间隔至少两小时，经历发生在十四小时内。夜间只报结果。无人交互的对照存档与使用工具的世界状态逐一相同。

不同日子仍可能重现相似的句子。${countTotal} 次经历里，同一条人生中有 ${repeat} 次字面重复，有 ${fromSameArc} 次接着过去提过的作品或活动。这是内容库和节奏的诊断，不等同于真人听到或记住了这些话。

## 一天的完整对照

| 时刻 | A | B | C |
|---|---|---|---|
${sample.map(r=>'| '+[r.clock,r.A,r.B,r.C].join(' | ')+' |').join('\n')}

## 试用中需要留意

B 和 C 在完全相同的时机多说一句，程序在每次计时结束时都会核对。两档平均句长仍不同。真人比较还应尽量匹配音长，再问哪段还记得、哪次漏掉了工具结果。此处不推断留存率，也没有通过小智合成语音。

[调整前的实测汇总](workday-before.json) · [完整模拟明细](workday.json) · [六个月回放](回放核验.md)
`)
console.log(JSON.stringify({stats,repeat,fromSameArc}))
