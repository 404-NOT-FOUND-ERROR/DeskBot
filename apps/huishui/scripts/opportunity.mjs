// Paired policy replay. Both desks see the same simulated town, tool schedule and
// message cadence. The only parameter that changes is a wish's useful lifetime.
// Counts refer to local output, not delivery confirmation or a person hearing it.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {begin,step,audit} from '../src/town/engine.mjs'
import {post} from '../src/town/signals.mjs'
import {adapt} from '../src/town/voice.mjs'
import {initDialogue,prepare,logDelivery} from '../src/context.mjs'
import {DAY,HOUR} from '../src/common.mjs'
const start=Date.parse('2026-04-06T00:00:00+08:00')
const local=t=>new Date(t+8*HOUR)
const workday=t=>![0,6].includes(local(t).getUTCDay())
const rows=[]
const n=Number(process.argv[2]||20)
assert(Number.isInteger(n)&&n>0&&n<=100)
const required='番茄钟时间到了。'
for(let i=0;i<n;i++)for(let offset=0;offset<7;offset++){
 const at=start+offset*DAY,seed=i?'harbor-'+i:'白帆与麦香'
 const j=begin({at,tz:480,seed,region:'harbor'},{write:()=>{}}),w=j.w
 const desk={seed:'desk-'+seed+'-'+offset,events:[],tz:480}
 const ctx=[initDialogue(),initDialogue()],lines=[[],[]]
 const windows=[24,72]
 while(w.at<at+35*DAY){
    const now=w.at,d=local(now)
    if(workday(now)&&[10,16].includes(d.getUTCHours())&&d.getUTCMinutes()===30){
      const messages=ctx.map(c=>prepare(desk,c,{type:'focus.elapsed',at:now,required},now))
      post(j,{kind:'focus',value:'25'},'同桌计时')
      for(const [i,m] of messages.entries()){
        logDelivery(ctx[i],m)
        adapt(w,ctx[i],'番茄钟时间到',now,m,false,windows[i])
        assert(m.text.startsWith(required))
        assert(!m.fact||m.mayExtend)
        lines[i].push({now,ok:m.mayExtend,id:m.fact?.id,line:m.text})
      }
    }
    step(j)
 }
 assert.equal(lines[0].length,50);assert.equal(lines[1].length,50)
 assert.deepEqual(lines[0].map(a=>a.ok),lines[1].map(a=>a.ok))
 assert.deepEqual(audit(w),[])
 assert(w.identity.wishes.length<=1)
 const q=w.identity.wishes[0]
 const eligible=!!q&&q.at<at+28*DAY
 const summary=(calls,i)=>{
   const wish=eligible?calls.filter(x=>x.id==='town-'+q.id):[]
   assert(wish.length<=1)
   const wait=wish.length?(wish[0].now-q.at)/HOUR:null
   assert(wait===null||wait>=0&&wait<windows[i])
   return {outputs:calls.filter(x=>x.id).length,wait,example:wish[0]?.line}
 }
 rows.push({seed,offset,eligible,weekend:eligible&&!workday(q.at),look:q?.look,first:q?.day,offered:lines[0].filter(x=>x.ok).length,
   slots:eligible?lines[0].filter(x=>x.ok&&x.now>=q.at&&x.now<q.at+72*HOUR).length:0,
   narrow:summary(lines[0],0),extended:summary(lines[1],1),art:w.tide.made,used:w.tide.used,heard:w.stats.echo||0,kept:w.tide.kept||0})
}
function report(ls){
 const ok=ls.filter(a=>a.eligible),sum=f=>ls.reduce((n,q)=>n+f(q),0)
 return {worlds:ls.length,scheduled:ls.length*50,opportunities:sum(a=>a.offered),eligible:ok.length,
   slots72:ok.filter(a=>a.slots).length,
   natural24:ok.filter(a=>a.narrow.wait!==null).length,natural72:ok.filter(a=>a.extended.wait!==null).length,
   story24:sum(a=>a.narrow.outputs),story72:sum(a=>a.extended.outputs),
   drawn:sum(a=>a.art),used:sum(a=>a.used),told:sum(a=>a.heard),kept:sum(a=>a.kept)}
}
const summary={conditions:'35 days each. 25 min focus timer at 10:30 and 16:30 on weekdays only. First organic wish through day 28. No other inputs. No device delivery implied.',all:report(rows),weekend:report(rows.filter(q=>q.weekend))}
console.log(JSON.stringify(summary))
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify({summary,rows},null,2)+'\n',{flag:'wx'})
