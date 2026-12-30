// A hobby can change a room, open a small business, then grow into a
// second address. Nobody is assigned a job by the incoming-news handler.
import {noise} from '../common.mjs'
import {cast,fields,recipes,vocations} from './catalog.mjs'
import {name,score,period,rand} from './world.mjs'
import {chronicle,bankToClaim,newBank,expose,occupied,linkArtifact} from './foreshore.mjs'
import {objects} from '../../web/port/omens.js'
import {workshop,banks} from '../../web/port/survey.js'

const count=(h,f)=>h.proof.filter(q=>q.f===f)
const sparkOf=h=>h.spark&&h.spark.id!==h.acted?h.spark:null
export function appetite(w,p,g){
 const h=w.estates?.houses[p.id]
 if(!h)return 0
 const a=sparkOf(h)
 const wait=a&&a.field===g.field&&w.day-a.day<9&&a.k!=='cabin'
 return (h.invite?.until>=w.tick&&g.field===h.invite.field&&!h.invite.work?14:0)+(wait&&count(h,g.field).length<2?30:wait?9:0)+(h.stage&&h.field===g.field?2:0)
}
function occupation(w,p,h){
 const a=sparkOf(h)
 if(a&&a.k!=='cabin'&&w.day-a.day<18)return a.field
 if(h.stage)return h.field
 const value=f=>count(h,f).length*5+(f===p.penchant?3:0)+(f===p.focus?1:0)+
    (h.pieces.some(v=>v.field===f)?2:0)+noise(w.seed,'prefer',p.id,f)
 return fields.slice().sort((a,b)=>value(b)-value(a))[0]
}
function evidence(w,p,h){
 const a=sparkOf(h),f=occupation(w,p,h)
 const style=a?.k==='frog'&&f==='baker'?'frog':h.style==='frog'&&f==='baker'?'frog':'local'
 const m=a?.field===f?a:h.pieces.findLast(m=>m.field===f)
 const notes=count(h,f),last=notes.at(-1)
 if(!last)return
 const inspired=!!(a&&a.field===f&&a.k!=='cabin')
 const craft=vocations[f].skill
 const reason=(m?'做出了'+objects[m.k].work+'，':'')+
    (notes.length===1?'自己也试着做成了'+recipes[last.k].name+'。':'最近手边已经留下 '+notes.length+' 件'+craft+'作品，最新一件是'+recipes[last.k].name+'。')
 return {f,style,m,inspired,reason,n:notes.length,prev:[m?.id,last.id,notes.at(-2)?.id,h.last]}
}
const duties={
 tools:['换掉一角的陈设',3],
 room:['添一张给街坊的桌子',4],
 annex:['到水边盖间小屋',7],
 patch:['修好木屋',0],
 table:['请一位客人来坐坐',0]
}
function suggest(w,p,h){
 const s=w.estates,days=w.day-h.since,urge=sparkOf(h),a=evidence(w,p,h)
 if(!a||p.coins<9||p.total.finished<2)return
 const {f,style,inspired,n}=a
 const anew=f!==h.field||style!==h.style
 if(!h.stage||anew){
    if(!inspired&&p.total.finished<2+Math.floor(noise(w.seed,p.id,'settle-in')*6))return
    if(h.stage&&!inspired||n<(inspired?1:2)||days<1&&!inspired)return
    return {...a,kind:'tools',value:(inspired?90:0)+n+Math.min(12,days)}
 }
 const goal=urge?.k==='cabin'||inspired||h.style==='frog'
 // A resident who enjoys a workbench may never want customers. A guest
 // can inspire a change if a later, related craft actually succeeds.
 const shared=h.invite?.work&&h.invite.field===f&&h.pieces.some(m=>m.field===f&&m.day>=h.since)&&
   (w.day-h.since)>=15&&noise(w.seed,'share',h.who)>.56
 if(!goal&&h.intent==='quiet'&&!shared)return
 if(h.stage===1&&days>=(inspired?1:2)&&n>=(inspired?2:3)&&p.coins>=10)
    return {...a,kind:'room',value:(inspired?82:0)+n+days*.62+7}
 const now=h.style==='frog'||urge?.k==='cabin'
 if(!now&&h.intent!=='far'&&!h.answers?.some(d=>noise(w.seed,'run-a-shop',h.who,d.from)>.82))return
 const gap=now?62:48*7
 if(h.stage===2&&!h.lot&&s.lastPlot+gap<=w.tick&&days>=(now?1:7)&&h.guests>=(now?1:2)&&
    p.coins>=13&&p.total.finished>=(now?5:9)&&s.supply>=3){
    const r=bankToClaim(w,h)
    if(!now&&!r&&w.tick-s.lastRise<4*48)return
    return {...a,kind:'annex',bank:r?.k,value:(now?75:0)+days+8*h.guests+9,prev:[urge?.id,h.lastVisit,h.room,h.last],
      reason:'家里已经招待了 '+h.guests+' 次。'+(urge?.k==='cabin'?'小屋门牌有了，还缺一扇能挂它的门。':'屋里多放一张凳子，就够不着柜门了。')}
 }
}
function propose(j,h,t){
 const w=j.w,a=h.who,s=w.estates,v=workshop({field:t.f,style:t.style})
 let r
 if(t.kind==='annex'){
   const k=t.bank||newBank(w,t.f,t.style)
   if(!k)return
   r=s.lands[k]||expose(j,k,{hero:h})
   r.who=a;r.field=t.f;r.style=t.style;r.display=h.display
   h.lot=k;s.lastPlot=w.tick
   if(h.spark?.k==='cabin')h.acted=h.spark.id
 }
 const kind=t.kind,here=r?banks[r.k].from:cast[a].base
 const title=kind==='tools'?'想添一套'+v.furniture:kind==='room'?'想开一间'+v.room:'看中了'+banks[r.k].name
 const story=kind==='annex'?'先从旧岸把路接过去，再给「'+v.cottage+'」打地基。':kind==='room'?'只在空闲的时候开门。第一张桌子想留给熟悉的人。':'把'+v.furniture+'摆在顺手的位置，别的东西照旧留着。'
 const e=j.emit('draftHouse',[a],here,name(w,a)+title,story,t.reason,
    '先列在木工簿上，真动工时才花 '+duties[kind][1]+' 枚贝币。',{field:t.f,prev:[r?.seed,...t.prev],weight:4})
 const job={id:e.id,who:a,kind,at:w.tick,last:e.id,f:t.f,style:t.style,idea:t.m,
     lot:r?.k,fee:duties[kind][1],near:here,why:t.reason,due:w.tick+1}
 s.jobs.push(job)
 chronicle(w,e,r,h,{idea:t.m?.k,sketch:kind})
 if(t.m)linkArtifact(w,t.m,e,r?.k,a)
 s.lastPlan=w.tick
}
function privateTable(w){
 const s=w.estates
 if(w.tick-s.lastMeal<19||s.jobs.some(q=>q.kind==='table'))return
 const all=s.houses.filter(h=>h.stage===2&&!occupied(s,h.who)&&w.tick-(h.served??-777)>=60)
 const elect=h=>Math.min(24,.106*(w.tick-(h.served??h.unlocked)))+
    (h.guests<2?26:0)+(h.style==='frog'&&!h.guests?30:0)+rand(w,'counter',h.who)*13
 const h=all.sort((a,b)=>elect(b)-elect(a))[0]
 if(!h)return
 const a=h.who,r=s.lands[h.lot]
 const out=r?.phase===6&&!r.damage&&(r.visits<=1||w.sky!=='wind'&&rand(w,'location',a)>.24)
 const f=out?r.field:h.field,v=workshop(out?r:h)
 const why=r?.damage?'分店正修着，今天把桌子搬回家。':out?'栈桥通了，想带一位街坊去'+banks[r.k].name+'。':
   h.guests?'又想起了上回那张小桌。':'刚摆好凳子，想请第一位客人来。'
 s.jobs.push({id:-w.tick,kind:'table',who:a,at:w.tick,due:w.tick,last:out?r.last:h.last,near:out?r.k:cast[a].base,
   f,style:out?r.style:h.style,lot:out?r.k:undefined,why,fee:0,title:v.activity})
 s.lastMeal=w.tick
}
export function planHome(j){
 const w=j.w,s=w.estates,hour=period(w)
 if(hour<7||hour>=20)return
 const dayPart=hour>=9&&hour<=18.5
 if(dayPart){
   for(const r of Object.values(s.lands)){
     if(!r.damage||r.hit+4>w.tick||occupied(s,r.who))continue
     s.jobs.push({id:r.damage.id,kind:'patch',who:r.who,at:w.tick,due:w.tick+1,last:r.last,near:r.k,
       lot:r.k,fee:0,f:r.field,style:r.style,why:'木料能从公库里领，得找人一块儿把屋子搭回来。'})
   }
   privateTable(w)
   if(w.tick-s.lastPlan>=28&&s.jobs.filter(q=>q.kind!=='table'&&q.kind!=='patch').length<3){
     const list=[]
     for(const h of s.houses){
       if(occupied(s,h.who))continue
       const ask=suggest(w,w.people[h.who],h)
       if(ask)list.push({h,ask,n:ask.value+rand(w,'desire',h.who)*5})
     }
     const winner=list.sort((u,v)=>v.n-u.n)[0]
     if(winner)propose(j,winner.h,winner.ask)
   }
 }
 // An unused seat can go back on the shelf. Buildings keep their progress.
 s.jobs=s.jobs.filter(t=>t.kind!=='table'||!!t.arrived||w.tick-t.at<52)
}
export function neighbour(w,t,candidates){
 const {who:a,kind}=t,h=w.estates.houses[a]
 const regular=kind==='table'
 return candidates.filter(p=>p.id!==a&&(!regular||p.coins>=7)).map(p=>({
   a:p.id,n:score(w,a,p.id)*.42+rand(w,'call-next-door',t.id,p.id)*28+
     (p.penchant===(regular?t.f:'maker')?11:0)-(regular&&h.hosts.slice(-3).includes(p.id)?19:0)
 })).sort((u,v)=>v.n-u.n)[0]?.a
}
export function outfitHome(j,t,people,proof){
 const w=j.w,s=w.estates,a=t.who,h=s.houses[a]
 const reopen=h.stage===2,tool=t.kind==='tools'
 h.stage=tool?1:2
 h.field=t.f;h.since=w.day;h.style=t.style
 const v=workshop(h)
 if(t.idea)h.display=t.idea
 if(h.spark&&h.spark.k!=='cabin'&&t.idea?.id===h.spark.id&&!tool)h.acted=h.spark.id
 if(reopen&&tool){
   h.guests=0;h.hosts=[];delete h.lastVisit;delete h.served
 }
 const title=tool?'把'+v.furniture+'摆好了':'挂起了「'+v.room+'」的招牌'
 const story=tool?'清出一面墙，正好能放下整套工具。':'窗边多了一张小桌，门外也有了营业的小幌子。'
 const e=j.emit(tool?'furnish':'openRoom',people,cast[a].base,name(w,a)+title,story,t.why,
   tool?'家里现在能练习'+vocations[t.f].skill+'了。':'有空的时候可以约街坊进屋，边聊边'+v.activity+'。',
   {...proof,field:t.f,weight:6})
 if(tool){s.totals.tools++;h.tools=e.id}
 else{s.totals.rooms++;h.room=e.id;h.opened++;h.unlocked=w.tick}
 chronicle(w,e,null,h)
 if(t.idea)linkArtifact(w,t.idea,e,null,a)
 return e
}
