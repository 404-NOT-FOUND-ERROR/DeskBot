// A negative space left over after the first tide can become a shared
// facility. A maker and a later object must both exist, and a second
// pair of hands still has to volunteer for each shift.
import {cap} from '../common.mjs'
import {period,name,rand} from './world.mjs'
import {banks} from '../../web/port/survey.js'
import {objects} from '../../web/port/omens.js'
import {siteType,publicWorks,openTerrain} from '../../web/port/commons.js'
import {chronicle,occupied,linkArtifact,ticket} from './foreshore.mjs'
const cycle=48
function lead(w,r,v){
 const s=w.estates
 const freshness=r.opened?r.collected:r.seed
 const list=[]
 for(const d of w.tidings.recent){
    if(d.id<=freshness||!d.work||d.owner!==undefined||d.src==='voice'||d.cat==='civic'||d.k===r.first?.k)continue
    if(!v.motifs.split(' ').includes(d.k))continue
    if(d.day<=r.day||d.work.day+9<w.day||occupied(s,d.work.who))continue
    const who=d.work.who,p=w.people[who]
    if(p.coins<5||p.total.finished<2)continue
    const score=(p.penchant===v.field?15:0)+(d.find?.who!==who?4:0)+rand(w,'new-tide',d.id,r.k)*9
    list.push({d,who,score})
 }
 return list.sort((a,b)=>b.score-a.score)[0]
}
function propose(j,r,type,candidate){
 const w=j.w,s=w.estates,v=publicWorks[type],q=banks[r.k]
 const {d,who}=candidate
 const seed={...ticket(d),work:d.work.id,artist:who}
 const why=(r.turtle?'潮背龟从'+banks[r.turtle.from].name+'带来一把草籽。':objects[r.first.k].item+'把这片新地带上岸。')+'隔了一阵，'+name(w,who)+'用'+objects[d.k].item+'做出了'+objects[d.k].work+'，又想起这片空地。'
 Object.assign(r,{common:type,steward:who,field:v.field,proposal:seed,loans:[],pickings:0})
 const e=j.emit('drawCommon',[who],q.from,name(w,who)+'想和大家合建'+v.name,v.prompt,why,
    '先问问谁有空扶梁。以后这里谁都能来。',{prev:[r.seed,d.id,d.work.id],field:v.field,weight:5})
 s.jobs.push({id:e.id,last:e.id,who,kind:'communal',at:w.tick,fee:0,f:v.field,lot:r.k,near:q.from,why,due:w.tick+2})
 chronicle(w,e,r,null,{source:seed})
 linkArtifact(w,d,e,r.k)
 s.lastCommon=w.tick
}
export function tendBanks(j){
 const w=j.w,s=w.estates
 if(!s||!w.tidings||period(w)!==10)return
 const all=Object.values(s.lands),owned=all.filter(r=>r.common)
 if(s.jobs.some(t=>t.kind==='communal'||t.kind==='tend'))return
 // Only one such building of each type. Keep the small reach near the
 // bakery for the resident who wants to run the lily-pad kitchen.
 if(s.supply>=6&&w.tick-(s.lastCommon??-2000)>=24*cycle){
    for(const r of all){
       if(r.phase!==1||r.common||r.who!==undefined||!r.first||r.k==='crook'||w.day-r.day<3)continue
       const type=siteType(banks[r.k].area)
       if(!type||owned.some(x=>x.common===type))continue
       const choice=lead(w,r,publicWorks[type])
       if(choice)return propose(j,r,type,choice)
    }
 }
 if(w.tick-(s.lastPicking??-999)<5*cycle)return
 for(const r of owned.sort((a,b)=>(a.gathered??0)-(b.gathered??0))){
    if(r.phase!==6||r.bundle||w.tick-r.gathered<11*cycle)continue
    const v=openTerrain(r),a=lead(w,r,v)
    if(!a)continue
    const {d,who}=a
    if(!s.jobs.some(t=>t.lot===r.k)){
      s.jobs.push({id:d.work.id,last:r.last,who,kind:'tend',at:w.tick,fee:0,f:v.field,lot:r.k,
        idea:ticket(d),near:r.k,why:objects[d.k].item+'让人想起了'+v.name+'。仓里的那份材料刚好用完了。',due:w.tick+1})
      s.lastPicking=w.tick
      return
    }
 }
}
function bundle(w,r,e){
 r.gathered=w.tick;r.collected=e.id
 r.bundle=e.id
}
export function publicShift(j,t,r,team,proof){
 const w=j.w,s=w.estates,v=openTerrain(r),q=banks[r.k]
 const duo=team.map(i=>name(w,i)).join('和')
 if(t.kind==='tend'){
    const e=j.emit('shoreHarvest',team,r.k,duo+'来'+v.name+v.verb,v.collect,t.why,
      '给下一次开工留了'+v.item+'。',{...proof,prev:[...proof.prev,t.id,t.idea.from],field:t.f,weight:4})
    r.visits++;r.pickings++;bundle(w,r,e)
    chronicle(w,e,r,null,{source:t.idea})
    linkArtifact(w,t.idea,e,r.k)
    return {done:true,e}
 }
 r.phase++
 const done=r.phase===6,bridge=r.phase===2
 const title=duo+(done?'建好了'+v.name:'在'+q.name+' · '+v.stages[r.phase])
 const e=j.emit(done?'commonsOpen':bridge?'commonsBridge':'commonsBuild',team,bridge?t.near:r.k,title,
    bridge?'从陆地这头起桩，一直把小路铺到了新岸上。':v.results[r.phase-3],
    '从公库取了一捆木料。'+t.why,done?'留下'+v.item+'，给后面开工的街坊用。':bridge?'现在能沿着这条路过去了。':'下一步是'+v.stages[r.phase+1]+'。',
    {...proof,field:r.field,weight:done?7:4})
 if(bridge){r.bridge=e.id;s.totals.publicBridges=(s.totals.publicBridges||0)+1}
 if(done){
    r.open=w.tick;r.opened=e.id;bundle(w,r,e)
    s.totals.publicWorks=(s.totals.publicWorks||0)+1
    linkArtifact(w,r.first,e,r.k);linkArtifact(w,r.proposal,e,r.k)
 }
 chronicle(w,e,r,null,{source:r.proposal})
 return {done,e}
}
// A bundle replaces a plank only once, during a completed shift. No stock
// changes for an abandoned approach, an interrupted crew or a cancelled job.
export function drawSupplies(w,t){
 if(!['annex','patch'].includes(t.kind)||t.loan)return
 const s=w.estates
 const r=Object.values(s.lands).filter(r=>r.common&&r.bundle).sort((a,b)=>a.gathered-b.gathered)[0]
 if(!r)return
 const m={k:r.k,from:r.bundle}
 delete r.bundle
 t.loan=m
 return m
}
export function recordUse(w,loan,job,e){
 const s=w.estates,r=s.lands[loan.k]
 const local=s.lands[job.lot]?.history.at(-1)
 if(local&&local.id===e.id)local.borrow=loan
 cap(r.loans,{id:e.id,from:loan.from,lot:job.lot,day:w.day,title:e.title},5)
 s.totals.supplied=(s.totals.supplied||0)+1
}
