// Jobs compete with the same food, appointment and craft decisions as all
// other plans. Helpers are residents. There are no anonymous build timers.
import {publicShift,drawSupplies,recordUse,tendBanks} from './commons.mjs'
import {openTerrain} from '../../web/port/commons.js'
import {cap} from '../common.mjs'
import {cast,places,recipes} from './catalog.mjs'
import {adjust,period,rand,score,shift,name,sleepTime} from './world.mjs'
import {available} from './kinship.mjs'
import {chronicle,linkArtifact,replenishYard} from './foreshore.mjs'
import {neighbour,outfitHome,planHome} from './homelife.mjs'
import {banks,phases,workshop,treatments} from '../../web/port/survey.js'

const duo=t=>t.kind!=='tools'
const lumber=t=>t.kind==='table'||t.kind==='tend'?0:t.kind==='annex'?2:1
const travel=(r,t)=>t.lot&&banks[r.k].area!=='center'?['plain','glacier','marsh','dune'].includes(banks[r.k].area)?3:2:1
function free(w,p){
 if(!available(w,p.id)||sleepTime(w,p)||p.n.food<38||p.n.rest<32||p.n.safe<28)return false
 if(w.promises.some(t=>t.a===p.id||t.b===p.id))return false
 if(w.circle?.trip?.invited?.includes(p.id))return false
 const q=w.markets?.current
 if(q&&!q.outcome&&(!p.id||p.id===q.friend)&&q.due<=w.tick+5&&q.due>=w.tick-1)return false
 const g=p.project
 if(g?.order||g?.labor||g?.wait>0||g?.phase==='sale'||g?.by<=w.tick+3||
    w.orders.some(t=>t.claim===p.id)||g&&p.bag.some(t=>t.end&&t.end<=w.tick+6))return false
 return true
}
function taskName(t,r){
 if(r?.common){const v=openTerrain(r);return t.kind==='tend'?v.verb:v.stages[Math.min(6,r.phase+1)]}
 const v=workshop(t)
 return t.kind==='patch'?'修复'+v.cottage:t.kind==='table'?v.activity:t.kind==='tools'?'布置'+v.name:
    t.kind==='room'?'搭一张小桌':phases[Math.min(6,r.phase+1)]
}
function clearSky(w,t,r){
 if(!t.lot)return true
 if(w.sky==='wind'&&(t.kind==='table'||t.kind==='tend'||r.phase<4||r.damage))return false
 return true
}
export function estateBids(w){
 const s=w.estates,turn=new Map(),h=period(w)
 if(!s||h<7||h>20||!s.jobs.length)return turn
 const candidates=w.people.filter(p=>free(w,p))
 const rank=t=>(t.arrived?900:0)+(t.kind==='patch'?54:0)+Math.min(180,(w.tick-t.at)*1.5)
 let timber=s.supply
 for(const t of [...s.jobs].sort((u,v)=>rank(v)-rank(u))){
   if(t.due>w.tick||h>18&&!t.arrived||turn.size>=4||timber<lumber(t))continue
   const a=t.who,r=s.lands[t.lot]
   if(!clearSky(w,t,r)||turn.has(a)||!candidates.some(p=>p.id===a)||w.people[a].coins<t.fee+4)continue
   const all=candidates.filter(p=>!turn.has(p.id))
   const b=duo(t)?t.arrived?.team[1]??neighbour(w,t,all):undefined
   if(duo(t)&&(!all.some(p=>p.id===b)||t.kind==='table'&&w.people[b].coins<6))continue
   const team=duo(t)?[a,b]:[a]
   const onSite=t.arrived&&t.arrived.due<=w.tick
   const quiet=t.kind==='table'
   const place=t.lot&&r.phase>=2?t.lot:t.near
   const job=taskName(t,r)
   const term=places[place].name
   for(const i of team){
     const mine=i===a
     const why=mine?t.why:name(w,a)+(t.kind==='tend'?'找我去'+job+'，正好一起去。':quiet?'想请我去'+job+'。':'一个人架不稳，去帮忙扶一把。')
     const idle=mine?6:score(w,a,i)*.17
     const value=t.arrived?124:Math.min(118,Math.round((quiet?76:t.kind==='patch'?101:83)+idle+rand(w,'volunteer',i,t.id)*14+Math.min(19,(w.tick-t.at)*.75)))
     const id=!onSite?'pioneer':quiet?mine?'host':'stopBy':t.kind==='patch'?'restoreHouse':t.lot?'raise':'build'
     const title=!onSite?(t.arrived?'在去'+term+'的路上':'去'+term+' · '+job):quiet&&mine?'招待'+name(w,b):job
     turn.set(i,{id,title,why,value,k:quiet?'social':'pride',shift:t.id,team,place})
   }
   timber-=lumber(t)
 }
 return turn
}
// The second choice is still available when a companion chose to rest.
// Resolve this before ordinary appointments so they never lose their slot.
export function agree(w,next){
 for(const p of w.people){
   const bid=next[p.id]
   if(bid.shift===undefined)continue
   if(!bid.team.every(a=>next[a].shift===bid.shift)){
     p.options=p.options.filter(t=>t.shift!==bid.shift)
     next[p.id]=p.options[0]
   }
 }
}
const boards=['','拉一根引绳，再从岸上逐根铺过去。','把桩钉在牢实的地方，栈桥终于接到了新岸。','铺板时留了一道缝，等雨后的木头自己胀紧。','一个人扶柱，另一个人把梁架上去。','瓦片咬住瓦片，雨顺着最外面一排落到地里。','最后把桌子抬过桥，挂上只属于这里的招牌。']
function cost(w,loan,surplus){
 if(!loan)return surplus?'领了两捆公用木料。':'公库匀了一捆木料。'
 const r=w.estates.lands[loan.k],p=openTerrain(r)
 return '用上了'+banks[r.k].name+'送来的'+p.item+'，'+p.use+'，省了一捆木料。'
}
function raise(j,t,r,h,team,proof,loan){
 const w=j.w,s=w.estates,q=banks[r.k],v=workshop(r)
 r.phase++
 const done=r.phase===6,who=team.map(i=>name(w,i)).join('和')
 const result=done?'以后街坊也能来这里'+v.activity+'。':r.phase===2?'这条路从此走得通了。':'下回要做的是「'+phases[r.phase+1]+'」。'
 const e=j.emit(done?'openLot':r.phase===2?'crossing':'carpentry',team,
    r.phase===2?t.near:r.k,who+(done?'开了「'+v.cottage+'」':'在'+q.name+' · '+phases[r.phase]),boards[r.phase],
    cost(w,loan,true)+t.why,result,{...proof,field:t.f,weight:done?7:5})
 if(r.phase===2){r.bridge=e.id;s.totals.bridges++}
 if(done){
   r.open=w.tick;r.opened=e.id;s.totals.cottages++
   if(r.display)linkArtifact(w,r.display,e,r.k,h.who)
 }
 chronicle(w,e,r,h,{field:r.field,style:r.style,display:r.display?.k})
 return {e,done}
}
function mend(j,t,r,h,team,proof,loan){
 const w=j.w,s=w.estates,q=banks[r.k],d=r.damage
 const fix=treatments[d.type][1]
 const done=!--d.left
 const title=done?q.name+'重新开门了':q.name+' · '+(d.left===3?'清走焦木':d.left===2?'换上新梁':'把墙和屋顶补好')
 const story=done?'屋檐多了'+fix+'。旧招牌还挂在原来的位置。':d.left===3?'挑出还能再用的石块，沿着原来的地脚码好。':d.left===2?'两个人把断掉的部分换了下来。':'把留下的旧木和新来的板子拼在一起，给新屋檐留了位置。'
 if(done){
   if(!r.fixes.includes(d.type))r.fixes.push(d.type)
   r.repairs++;s.totals.rebuilt++;r.open=w.tick;delete r.damage
 }
 const e=j.emit(done?'mended':'mending',team,r.k,title,story,
    cost(w,loan,false)+t.why,done?'下回遇上同样的天气，会更经得住一点。':'还差 '+d.left+' 道工序。',{...proof,prev:[...proof.prev,d.id],weight:done?6:4,field:r.field})
 if(done){r.cured=e.id;linkArtifact(w,d.from,e,r.k,h.who)}
 chronicle(w,e,r,h,{source:d.from,peril:d.type,field:r.field,style:r.style})
 return {e,done}
}
function host(j,t,r,h,team,proof){
 const w=j.w,s=w.estates,[a,b]=team,p=w.people[a],g=w.people[b]
 const v=workshop(t),cafe=r?v.cottage:v.room
 const guest=s.houses[b]
 const note=guest.invite?.who===a&&guest.invite.work?guest.invite:null
 const thanks=note?'还带了上次回来后自己做的'+recipes[note.k].name+'给店主看。':''
 const paid=g.coins>=9?2:1
 g.coins-=paid;p.coins+=paid
 adjust(p,{social:19,pride:12,safe:2})
 const gain={baker:{food:20},maker:{safe:13},botany:{rest:13},sky:{pride:13}}[t.f]
 adjust(g,{social:21,...gain})
 const effect={baker:'不那么饿了',maker:'用起来安心多了',botany:'坐了一会儿，精神好多了',sky:'很想自己也画一张'}[t.f]
 const e=j.emit('hospitality',team,r?r.k:cast[a].base,name(w,b)+'到'+name(w,a)+'的「'+cafe+'」坐了一会儿',
   v.quality+thanks+name(w,b)+'接过'+v.gift+'，留下了 '+paid+' 枚贝币。',t.why,name(w,b)+effect+'。',{...proof,prev:[...proof.prev,note?.id,note?.work],field:t.f,weight:4})
 if(note)cap(h.answers??=[],{id:e.id,from:b,k:note.k,work:note.work},6)
 guest.invite={id:e.id,who:a,field:t.f,until:w.tick+104}
 if(r)r.visits++
 h.guests++;h.served=w.tick;h.lastVisit=e.id;s.totals.tables++
 cap(h.hosts,b,8)
 chronicle(w,e,r,h,{field:t.f,style:t.style,paid,reply:note?.k})
 return e
}
function carry(j,t,team,bid,r){
 const w=j.w
 if(t.arrived)return
 const span=travel(r,t)
 const who=team.map(i=>name(w,i)).join('和')
 const e=j.emit('gatherCrew',team,bid.place,who+'往'+places[bid.place].name+'去',
    t.kind==='table'?'趁两个人都不忙，约着去坐坐。':'收好卷尺和工具，趁手上的事有个空当。',
    t.why,'还要等他们到齐，才能'+taskName(t,r)+'。',{prev:[t.last],field:t.f})
 t.arrived={team,id:e.id,tick:w.tick,due:w.tick+span}
}
export function settleYard(j,next,fixed){
 const w=j.w,s=w.estates
 if(!s)return
 const keep=[]
 for(const t of s.jobs){
   const h=s.houses[t.who],r=s.lands[t.lot],bid=next[t.who]
   if(bid.shift!==t.id||bid.team.some(i=>fixed.has(i)||next[i].shift!==t.id)){
     if(t.arrived){
        if(!clearSky(w,t,r))t.weather=w.weatherId
        delete t.arrived
     }
     keep.push(t)
     continue
   }
   const team=bid.team,[a,b]=team
   for(const i of team){
     const p=w.people[i],c=next[i]
     fixed.add(i);p.lastCoop=w.tick
     Object.assign(p,{place:c.place,action:c.id,doing:c.title,why:c.why})
     adjust(p,{rest:-1,social:1})
   }
   if(bid.id==='pioneer'){
      carry(j,t,team,bid,r);keep.push(t);continue
   }
   // No bill, friendship, planks or completed object before this point.
   w.people[a].coins-=t.fee;h.bills+=t.fee;t.fee=0
   const loan=drawSupplies(w,t)
   s.supply-=lumber(t)-(loan?1:0);s.totals.shifts++
   if(t.kind!=='table'){
     adjust(w.people[a],{pride:13,safe:5,rest:-3})
     if(team.length===2)adjust(w.people[b],{social:9,pride:9,rest:-2})
   }
   const proof={prev:[t.last,t.arrived.id,t.weather],bond:b===undefined?undefined:shift(w,a,b,t.kind==='table'?3:2,'neighbours')}
   if(t.kind==='tools'||t.kind==='room')outfitHome(j,t,team,proof)
   else if(t.kind==='table')host(j,t,r,h,team,proof)
   else{
     if(loan)proof.prev.push(loan.from)
     const result=r?.common?publicShift(j,t,r,team,proof):t.kind==='annex'?raise(j,t,r,h,team,proof,loan):mend(j,t,r,h,team,proof,loan)
     if(loan)recordUse(w,loan,t,result.e)
     if(!result.done){
       t.last=result.e.id
       delete t.arrived
       t.due=w.tick+(t.kind==='patch'?3:t.kind==='communal'?7:9)
       keep.push(t)
     }
   }
 }
 s.jobs=keep
}
export function yardsStep(j){
 const w=j.w
 if(!w.estates)return
 replenishYard(j)
 planHome(j)
 tendBanks(j)
}
