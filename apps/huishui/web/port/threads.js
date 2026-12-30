// Calendar links and passing greetings have different lifetimes. The rota is
// only useful for identifying colleagues. It can never stand in for a meeting.
import {workers,role} from './guild.js'
import {ordered,pageOf} from './perspectives.js'
import {shopOf} from './shopbook.js'
export const population=[...Array.from({length:12},(_,i)=>i),...workers.map(j=>j.id)]
export const townsfolk=new Set(population)

function signed(w,a,b){
 const m=w.windows
 const all=[...Object.values(m?.displays||{}),...(m?.history||[])].filter(q=>{
   const p=[q.by,q.writer,q.partner]
   return q.lit&&p.includes(a)&&p.includes(b)
 }).sort((v,t)=>t.lit-v.lit)
 const q=all[0]
 if(q)return {event:q.lit,day:q.closed.day,k:q.shop,post:q.post,mail:true}
 const last=m?.links?.[ordered(a,b)]
 if(last)return {event:last.event,day:last.day,k:last.shop,post:last.post}
 return {k:shopOf(b)}
}
export function threads(w,shift){
 const edges=new Map(),friends=new Map(population.map(i=>[i,[]]))
 function tie(a,b,detail){
   if(a===b||!friends.has(a)||!friends.has(b)||!detail.count)return
   const key=ordered(a,b)
   const old=edges.get(key)
   if(old){
     if(detail.type==='hello')old.greet=detail
     return
   }
   const link={a:Math.min(a,b),b:Math.max(a,b),key,...detail}
   edges.set(key,link)
   friends.get(a).push({id:b,link})
   friends.get(b).push({id:a,link})
 }
 for(const d of Object.values(w.ties)){
    const {a,b,count}=d
    const log=pageOf(w,a,b)?.log.at(-1)
    tie(a,b,{type:'neighbour',count,rank:d.rank,score:d.value,
      event:log?.id||d.eid,day:log?.day,what:log,at:d.last})
 }
 for(const [n,p] of Object.entries(w.windows?.crew||{})){
    const b=+n
    for(const [i,count]of Object.entries(p.contacts))tie(+i,b,{type:'drawing',count,...signed(w,+i,b)})
    for(const [i,count]of Object.entries(p.partners))if(+i<b)tie(+i,b,{type:'makers',count,...signed(w,+i,b)})
 }
 for(const [code,v] of Object.entries(shift?.pairs||{})){
    const [a,b]=code.split('.').map(Number)
    if(role(a)&&role(b))tie(a,b,{type:'hello',count:v.count,k:v.place,when:v.when})
 }
 const score=d=>(d.type==='hello'?-.24:0)+Math.log(1+d.count)+(d.day?Math.max(0,2-(w.day-d.day)*.12):0)
 for(const list of friends.values())list.sort((x,y)=>score(y.link)-score(x.link)||x.id-y.id)
 const direct=(a,b)=>edges.get(ordered(a,b))
 // Shortest evidence chain. Within a length, prefer archived evidence to
 // an encounter on this shift, then prefer frequent and recent contacts.
 function routes(start){
    const found=new Map([[start,{path:[start],links:[],quality:0}]])
    if(!friends.has(start))return found
    let layer=[start]
    while(layer.length){
       const next=new Set()
       for(const i of layer){
         const state=found.get(i)
         for(const {id,link}of friends.get(i)){
            const old=found.get(id)
            const quality=state.quality+score(link)-(link.type==='hello'?25:0)
            if(old&&(old.path.length<=state.path.length||old.quality>=quality))continue
            found.set(id,{path:state.path.concat(id),links:state.links.concat(link),quality})
            next.add(id)
         }
       }
       layer=Array.from(next)
    }
    return found
 }
 const via=(a,b)=>friends.get(a)?.filter(({id})=>direct(id,b)).map(({id})=>id)||[]
 const peers=(i)=>role(i)?workers.filter(p=>p.id!==i&&shopOf(p.id)===shopOf(i)).map(q=>q.id):[]
 return {friends,direct,edges,routes,via,peers}
}
