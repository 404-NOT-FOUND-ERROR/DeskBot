// The shoreline advances by facts. A tide can reveal a shelf. Only people
// can pay for a crossing, lay a floor or make a damaged building useful again.
import {cap,check,noise} from '../common.mjs'
import {siteType} from '../../web/port/commons.js'
import {cast,recipes} from './catalog.mjs'
import {name,period,rand} from './world.mjs'
import {banks,bankKeys,workshop,treatments} from '../../web/port/survey.js'
import {objects,storedLetter} from '../../web/port/omens.js'
const closed=r=>r.phase!==6||r.damage||!!r.common
export const occupied=(s,a)=>s.jobs.some(t=>t.who===a)
function inclination(w,p){
 const c=cast[p.id],a=noise(w.seed,'settle',p.id)+(c.curious-50)*.0034+(p.id===0?.123:0)
 return a<.265?'quiet':a<.618?'host':'far'
}
export function establish(w){
 if(w.estates)return w.estates
 const s=w.estates={v:1,born:w.tick,houses:w.people.map(p=>({
   who:p.id,base:cast[p.id].base,intent:inclination(w,p),stage:0,field:p.penchant,style:'local',since:w.day,
   proof:p.prev.map(k=>({k,f:recipes[k].field})),pieces:[],guests:0,history:[],seen:0,
   bills:0,hosts:[],opened:0
 })),lands:{},jobs:[],log:[],scan:0,supply:18,lastSupply:w.day,
   lastPlan:w.tick-6,lastRise:w.tick-280,lastPlot:w.tick-480,lastRoom:w.tick-56,lastMeal:w.tick-9,
   lastLoss:w.tick-480,events:true,totals:{shores:0,bridges:0,tools:0,rooms:0,tables:0,cottages:0,storms:0,rebuilt:0,shifts:0}}
 return s
}
export function finished(w,p,e){
 const h=w.estates?.houses[p.id]
 if(!h)return
 cap(h.proof,{k:e.item,f:e.field,id:e.id,day:e.day},26)
 if(h.invite?.until>=w.tick&&e.field===h.invite.field&&!h.invite.work){
   h.invite.work=e.id
   h.invite.k=e.item
 }
}
function file(holder,d,n){
 const a=holder.history
 a.push(d)
 // Keep the founding, the first visitor and the latest repair; later
 // visits must not scrub out the story of how a place was made.
 if(a.length<=n)return
 if(holder.seed&&a[0].id<holder.seed){a.shift();return}
 const visitor=a.find(x=>x.type==='hospitality')
 let i=a.findIndex(x=>x.type==='shoreHarvest'&&x!==d)
 if(i<0)i=a.findIndex(x=>x.type==='hospitality'&&x!==visitor&&x!==d)
 if(i<0)i=a.findIndex(x=>['mending','draftHouse'].includes(x.type)&&x!==d)
 if(i<0)i=a.findIndex(x=>['breakage','mended'].includes(x.type)&&x!==d)
 a.splice(i<0?0:i,1)
}
export function chronicle(w,e,r,h,extra={}){
 const s=w.estates
 const d={id:e.id,day:e.day,tick:e.tick,at:e.at,sky:w.sky,type:e.type,title:e.title,prev:e.prev,actors:e.actors,
   place:e.place,story:e.story,why:e.why,impact:e.impact,look:w.identity.wear,
   ...(r?.common&&{common:r.common,steward:r.steward,bundle:r.bundle}),
   ...(r&&{lot:r.k,phase:r.phase,damage:r.damage?.type,breakage:r.damage?.left,fixes:r.fixes.slice(),owner:r.who}),
   ...(h&&!r&&{shelf:h.pieces.map(m=>m.k)}),
   ...(h&&{owner:h.who,style:h.style,field:h.field,stage:h.stage,display:h.display?.k}),...extra}
 cap(s.log,d,63)
 if(r){r.last=e.id;file(r,d,22)}
 if(h){h.last=e.id;file(h,d,16)}
 return d
}
export function linkArtifact(w,d,e,lot,owner){
 const b=storedLetter(w,d?.from||d?.id)
 if(!b)return
 b.links??=[]
 if(!b.links.some(a=>a.id===e.id))cap(b.links,{id:e.id,type:e.type,title:e.title,lot,owner},5)
}
// Only keep the closed vocabulary needed to reconstruct a past scene.
export const ticket=d=>d?{from:d.from||d.id,k:d.k,src:d.src,carrier:d.carrier}:undefined
export function expose(j,k,{d,hero,turtle}={}){
 const w=j.w,s=establish(w),q=banks[k]
 check(q&&!s.lands[k],'这块岸地已经出水了。')
 const a=hero?.who
 const history=s.beds?.[k]?.history||[]
 if(s.beds)delete s.beds[k]
 const r=s.lands[k]={k,phase:1,day:w.day,history,fixes:[],repairs:0,visits:0,first:ticket(d)}
 const how=d?objects[d.k].item+'到来时，水线也变了。':name(w,a)+'沿岸走了一遍，想找间能多添几张凳子的地方。'
 const came=turtle&&banks[turtle.from]
 if(came)r.turtle=turtle
 const e=j.emit('shoreUp',[],k,came?'潮背龟在'+q.name+'停下了':q.name+'露出了水面',
    came?'从'+came.name+'带来的草籽卡在石缝里，截住了一圈新的沙。'+q.note:q.note,
    came?objects[d.k].item+'让潮背龟醒了。它游了 '+(w.tick-turtle.began)/2+' 小时，把旧岸的一小块土留在了这里。':how,
    '还没有能走的路。得有人愿意动手，才能把栈桥从对岸接过来。',
    {prev:[turtle?.depart,d?.id,hero?.last],field:q.field,weight:4})
 r.seed=e.id;s.lastRise=w.tick;s.totals.shores++
 chronicle(w,e,r,null,{source:r.first,scout:a,...(turtle&&{turtle})})
 linkArtifact(w,d,e,k)
 return r
}
const reservedBank=(s,k)=>s.passage&&(k===s.passage.to||k===s.passage.from)
export function newBank(w,field,k){
 if(k==='frog'&&!w.estates.lands.crook)return 'crook'
 // The little reach beside the bakery is reserved for a cook's proposal.
 const s=w.estates,earlier=Object.values(s.lands).map(r=>banks[r.k].area)
 return bankKeys.filter(a=>!s.lands[a]&&!reservedBank(s,a)&&a!=='crook'&&(!s.beds?.[a]||w.day-s.beds[a].faded>=9)).map(a=>{
    const b=banks[a]
    return {a,score:(b.field===field?26:0)+(earlier.includes(b.area)?-16:6)+rand(w,'bank',k,a)*21}
 }).sort((a,b)=>b.score-a.score)[0]?.a
}
export function bankToClaim(w,h){
 const s=w.estates
 return Object.values(s.lands).filter(r=>!r.common&&r.phase===1&&!Number.isInteger(r.who)&&
    (r.k!=='crook'||h.style==='frog'||(w.day-r.day>=20&&h.field==='baker')))
    .map(r=>({r,value:(banks[r.k].field===h.field?15:0)+rand(w,'plot',r.k,h.who)*11+(r.k==='crook'?40:0)+Math.min(12,.44*(w.day-r.day))}))
    .sort((a,b)=>b.value-a.value)[0]?.r
}
const perils={spark:'blaze',heat:'sun',snow:'frost',gale:'gust',wash:'wash'}
const shocks={
 blaze:['屋顶的星灯把火星抖进了干草，火光顺着木梁跑了一圈。','邻居们提水浇灭了火，收起旧招牌，只剩一圈石脚。'],
 gust:['整片屋瓦掀了起来，排成一列飞进海面。','先把没刮走的瓦摞起来，今天不能坐在这里了。'],
 wash:['水挤进了木板缝，南墙的三排木条散了架。','大家在岸边晾起长长一排湿木头。'],
 sun:['遮雨布卷了起来，架子也跟着歪到了门前。','把门口空出来，等有了遮阴再开。'],
 frost:['屋脊的雪忽然坍下来，带走了一半的屋檐。','凳子都被雪埋了，要挖出来再砌上檐边。']
}
export function vulnerable(w,k){
 const s=w.estates
 if(!s)return []
 return Object.values(s.lands).filter(r=>!closed(r)&&(!k||r.k===k))
}
function damage(j,d,r,type,script){
 const w=j.w,s=w.estates,h=s.houses[r.who],v=workshop(r),old=r.last
 // An unopened cottage and an in-progress repair are never damage targets.
 // Stopping a future seating does not cancel a meeting already recorded.
 s.jobs=s.jobs.filter(t=>!(t.lot===r.k&&t.kind==='table'))
 r.damage={type,at:w.at,day:w.day,tick:w.tick,from:ticket(d),left:type==='blaze'?4:type==='sun'?2:3}
 r.hit=w.tick;s.lastLoss=w.tick;s.totals.storms++
 const [what,then]=shocks[type]
 const because=type==='blaze'?objects[d.k].item+'在小镇的星灯里留下一点跳动的火花。':objects[d.k].text
 // Only an awake person at the cottage can be credited in the report.
 // An unattended lamp tips the rain jars hung beside it.
 const present=type==='blaze'?w.people.filter(p=>p.place===r.k&&p.action!=='sleep').slice(0,2).map(p=>p.id):[]
 const response=type!=='blaze'?then:present.length?present.map(i=>name(w,i)).join('和')+'提水浇灭了火，收起旧招牌，只剩一圈石脚。':
    '檐下的雨瓮翻下来，水浇熄了火。原来的屋子只剩一圈石脚。'
 const e=j.emit('breakage',present,r.k,banks[r.k].name+' · '+treatments[type][0],what+response,
    (script?'演练中，':'')+because,'「'+v.cottage+'」暂停接客。原住处还能用，修好前只能在家里摆桌。',{prev:[d.id,old],weight:6,field:h.field})
 r.damage.id=e.id
 chronicle(w,e,r,h,{source:ticket(d),exercise:!!script,field:r.field,style:r.style})
 linkArtifact(w,d,e,r.k,h.who)
 return e
}
function natural(w,d,type){
 const s=w.estates
 if(!s.events||w.tick-s.lastLoss<8*48||Object.values(s.lands).some(r=>r.damage))return null
 const list=vulnerable(w).filter(r=>w.tick-r.open>=72&&w.tick-(r.hit??-2000)>=48*21)
 if(!list.length)return null
 const exposure=r=>{
   const {area}=banks[r.k]
   const high=type==='frost'?['north','glacier']:type==='gust'?['plain','west','north']:type==='wash'?['marsh','east','south']:['dune','glacier','north']
   return (high.includes(area)?1.45:1)*(r.fixes.includes(type)?.26:1)
 }
 const r=list.map(r=>({r,t:noise(w.seed,'lee',d.id,r.k)*exposure(r)})).sort((a,b)=>b.t-a.t)[0].r
 const p=type==='blaze'?.25:type==='frost'?.147:type==='wash'?.077:.125
 return noise(w.seed,'displace',d.id)<p*exposure(r)?r:null
}
// A living shoal is protected the moment anyone claims it. Only the
// oldest unoccupied strip of sand can leave, never a site placed by hand.
// Travel takes several town hours. Reserve the far end before departing.
function wander(j,d){
 const w=j.w,s=w.estates
 if(!s.events||s.passage||d.src==='preview'||d.owner!==undefined||d.cat==='civic')return false
 const season=['full','newMoon'].includes(d.k)
 if(!season&&!['migration','sea','river','voyage','return'].includes(d.k))return false
 if(w.tick-(s.lastDrift??-9000)<45*48||w.tick-s.lastRise<9*48||w.tick-s.lastLoss<72)return false
 const all=Object.values(s.lands)
 if(all.some(r=>r.damage))return false
 const wild=all.filter(r=>r.phase===1&&!r.common&&!r.bridge&&r.who===undefined&&r.k!=='crook'&&
    !s.jobs.some(t=>t.lot===r.k||t.near===r.k)&&!w.people.some(p=>p.place===r.k))
 if(wild.length<2)return false
 const available=new Set(all.map(r=>r.common).filter(Boolean))
 const r=wild.filter(r=>r.first&&r.first.src!=='preview'&&w.day-r.day>=32&&
    (available.has(siteType(banks[r.k].area))||w.day-r.day>=64)).sort((a,b)=>a.seed-b.seed)[0]
 if(!r||rand(w,'stir',d.id,r.k)>(season?.64:.23))return false
 const q=banks[r.k]
 const places=bankKeys.filter(k=>k!=='crook'&&!s.lands[k]&&banks[k].area!==q.area)
 if(!places.length)return false
 const nearest=all.filter(x=>x!==r).map(x=>banks[x.k].area)
 const score=k=>{
    const v=banks[k],b=s.beds?.[k]
    const newWork=available.has(siteType(v.area))?0:38
    const change=nearest.includes(v.area)?0:13
    const echo=b?Math.min(0,(w.day-b.faded-157)*.245):11
    return newWork+change+echo+rand(w,'returning',d.id,k)*12+(v.field===objects[d.k].field?6:0)
 }
 const next=places.sort((a,b)=>score(b)-score(a))[0],bank=banks[next]
 const time=6+Math.ceil(Math.hypot(q.x-bank.x,q.z-bank.z)/13)
 const journey={from:r.k,to:next,began:w.tick,due:w.tick+time,seed:r.seed,held:w.day-r.day,source:ticket(d)}
 const e=j.emit('driftOff',[],r.k,'潮背龟从'+q.name+'起身了',
    '水草下睁开了一双眼睛。原来浅滩长在龟背上！它正驮着草籽游向'+bank.name+'。',
    objects[d.k].item+'一到，潮声就变了。这块沙地已经空了 '+journey.held+' 天，没有人选址，也没有通往它的桥。',
    '旧滩沉回水下。大约 '+time/2+' 小时后，草籽会在另一片岸落下。',{prev:[d.id,r.seed],field:bank.field,weight:4})
 journey.depart=e.id
 s.passage=journey
 s.lastDrift=w.tick
 s.totals.sailings=(s.totals.sailings||0)+1
 delete s.lands[r.k]
 s.beds??={}
 s.beds[r.k]=r
 r.phase=0
 r.faded=w.day
 chronicle(w,e,r,null,{source:ticket(d),turtle:journey})
 linkArtifact(w,d,e,r.k)
 return true
}
function dock(j,s){
 const t=s.passage
 if(!t||j.w.tick<t.due)return
 const d={...t.source,id:t.source.from}
 expose(j,t.to,{d,turtle:t})
 s.totals.landings=(s.totals.landings||0)+1
 delete s.passage
}
export function watershed(j,d,script){
 const w=j.w,s=establish(w),k=d.k
 s.scan=Math.max(s.scan,d.id)
 if(d.owner!==undefined||d.cat==='civic'||d.src==='voice')return
 const force=objects[k].force||(k==='comet'?'spark':null)
 const type=perils[force]
 if(type){
   const r=script?vulnerable(w,script.lot)[0]:natural(w,d,type)
   if(r)return damage(j,d,r,type,script)
   if(script)check(false,'等一间已经开门的分店，再试这场风浪。')
 }
 if(!script&&wander(j,d))return
 if(script||force==='shoal'||force==='sprout'||force==='wash'||force==='snow'){
   const vacancies=Object.values(s.lands).filter(m=>!m.common&&m.phase===1&&m.who===undefined)
   // Incoming objects never imply an automatic house or a daily disaster.
   if(!script&&(s.passage||vacancies.length>=2||w.tick-s.lastRise<168||rand(w,'silt',d.id)>(force==='shoal'?.79:force==='sprout'?.56:.24)))return
   const to=script?.lot||newBank(w,objects[k].field,k)
   if(to&&!reservedBank(s,to)&&!s.lands[to])return expose(j,to,{d})
   if(script)check(false,'这里已经没有一片空着的岸了。')
 }
}
export function replenishYard(j){
 const w=j.w,s=w.estates
 dock(j,s)
 if(w.day!==s.lastSupply&&period(w)>=7){
   s.lastSupply=w.day
   // A shared store of planks: slow in high winds, stock cannot accumulate forever.
   s.supply=Math.min(26,s.supply+(w.sky==='wind'?1:2))
 }
 for(const d of w.tidings?.recent||[])if(d.id>s.scan)watershed(j,d)
 for(const m of w.tidings?.kept||[]){
    const h=s.houses[m.who]
    if(h.seen>=m.id)continue
    const d=w.tidings.recent.find(b=>b.id===m.from)
    const a={...ticket(d||m),id:m.id,field:m.field,day:m.day}
    cap(h.pieces,a,5);h.seen=m.id
    if(['frog','cabin','hearth'].includes(m.k)){
      h.spark=a
      // A proposal changes an interest. It cannot put on an outfit or
      // replace a kitchen by itself.
    }
 }
}


export function* yardPins(w){
 const s=w.estates
 if(!s)return
 for(const r of Object.values(s.lands)){
   yield r.bundle;yield r.proposal?.from;yield r.proposal?.work
   for(const a of r.loans||[]){yield a.id;yield a.from}
   yield r.last;yield r.seed;yield r.bridge;yield r.opened;yield r.first?.from;yield r.display?.id
   yield r.cured;yield r.damage?.id;yield r.damage?.from?.from
 }
 for(const h of s.houses){
   for(const m of h.pieces){yield m.id;yield m.from}
   for(const p of h.proof)yield p.id
   yield h.invite?.id;yield h.invite?.work
   for(const a of h.answers||[]){yield a.id;yield a.work}
   yield h.spark?.id;yield h.display?.id;yield h.tools;yield h.lastVisit;yield h.room
 }
 for(const t of s.jobs){yield t.id>0?t.id:0;yield t.last;yield t.arrived?.id}
 for(const owner of [s,...s.houses,...Object.values(s.lands),...Object.values(s.beds||{})]){
   for(const e of owner.history||owner.log){
     yield e.id;yield* e.prev;yield e.source?.from;yield e.borrow?.from;yield e.turtle?.seed;yield e.turtle?.depart
   }
 }
}
export function checkYard(w,fail){
 const s=w.estates
 if(!s)return
 if(s.supply<0||s.supply>26||s.houses.length!==cast.length||s.log.length>63||
   s.jobs.length!==new Set(s.jobs.map(t=>t.who)).size)fail.push('yard budget')
 const trip=s.passage
 if((s.totals.sailings||0)-(s.totals.landings||0)!==(trip?1:0)||
    (trip&&(!s.beds?.[trip.from]||s.lands[trip.to]||!banks[trip.to]||trip.to==='crook'||
     trip.due<=w.tick||trip.held<32||trip.began>w.tick||trip.source.src==='preview')))fail.push('passage')
 for(const [k,r] of Object.entries(s.beds||{})){
    if(!banks[k]||k==='crook'||s.lands[k]||r.phase!==0||r.common||r.who!==undefined||r.bridge||
       r.history.at(-1)?.type!=='driftOff'||r.history.length>22)fail.push('lost sand '+k)
 }
 const busy=new Set()
 for(const h of s.houses){
    if(h.lot&&s.lands[h.lot]?.who!==h.who||h.stage>2||h.bills<0||h.pieces.length>5||h.proof.length>26)fail.push('house '+h.who)
 }
 for(const r of Object.values(s.lands)){
    if(!banks[r.k]||r.phase<1||r.phase>6||r.damage&&r.phase!==6||r.phase>=2&&!r.bridge||
        r.phase>=2&&!r.common&&s.houses[r.who]?.lot!==r.k||r.phase===6&&!r.opened||r.fixes.length>5)fail.push('site '+r.k)
    if(r.common&&(r.who!==undefined||r.damage||!r.first||!r.proposal||r.first.from>=r.proposal.from||
        r.phase<6&&!s.jobs.some(t=>t.kind==='communal'&&t.lot===r.k)||r.loans.length>5||r.bundle&&r.loans.some(l=>l.from===r.bundle)))fail.push('common bank')
    if(r.phase<6&&r.who!==undefined&&!s.jobs.some(t=>t.kind==='annex'&&t.lot===r.k))fail.push('orphaned site')
    if(r.history.some((d,i)=>i&&r.history[i-1].id>=d.id||d.prev.some(id=>id>=d.id)))fail.push('plot memory')
 }
 for(const t of s.jobs){
   if(t.lot&&!s.lands[t.lot]||!s.houses[t.who])fail.push('unknown site')
   if(t.kind==='table'&&t.lot&&closed(s.lands[t.lot]))fail.push('closed table')
   for(const a of t.arrived?.team||[]){
     if(busy.has(a)||w.people[a].action!=='pioneer'||w.promises.some(u=>u.a===a||u.b===a))fail.push('crew booked twice '+a)
     busy.add(a)
   }
 }
 for(const p of w.people)if(banks[p.place]&&!(s.lands[p.place]?.phase>=2))fail.push('no path to '+p.place)
}
