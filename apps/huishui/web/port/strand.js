// A short chronological cut through real receipts and construction records.
// Relationships here are by exact event, job and material IDs. The same
// motif from a later letter is never substituted for a missing receipt.
import {banks,pagesFor,anEntry,shoreAt} from './survey.js'
import {openTerrain} from './commons.js'
import {objects,skies,storedLetter,tagName,visitEnd} from './omens.js'

function labelFor(d,q,name){
 const v=objects[d.k],source=skies[d.carrier][0]
 if(q.kind==='waiting')return [d.owner!==undefined?'捎给'+name(d.owner)+'的'+v.item:source+'带来了'+v.item,v.text]
 if(q.kind==='kept')return [name(q.who)+'捡到了'+v.item,'先带回去，等有空再看看能做什么。']
 if(q.kind==='gone')return [d.find?v.item+'被收进了旧物箱':v.item+'离开了',visitEnd(d)+'。']
 if(q.kind==='shared')return [name(d.find.who)+'把'+v.item+'交给了'+name(q.who),'这份心意被另一双手接住了。']
 return [name(q.who)+'做出了'+v.work,'原料是'+source+'带来的'+v.item+'。']
}
export function receipt(d,ix,name){
 const q=d.route[ix]
 const [title,story]=labelFor(d,q,name)
 return {...q,type:'receipt',delivery:d.id,index:ix,tag:tagName(d),title,story}
}
// A short side story bound by the actual voyage ID. There may be more
// than one visit to the same shore, months apart.
export function turtleStory(w,t,name){
 if(!t)return []
 const a=[]
 const old=anEntry(w,t.seed)
 if(old){
    const letter=storedLetter(w,old.source?.from)
    if(letter&&letter.k===old.source.k)a.push(receipt(letter,0,name))
    a.push(old)
 }
 const d=storedLetter(w,t.source.from)
 if(d?.id===t.source.from&&d.k===t.source.k)a.push(receipt(d,0,name))
 const off=anEntry(w,t.depart)
 if(off?.type==='driftOff')a.push(off)
 const shore=shoreAt(w,t.to)
 const landing=shore?.history.find(v=>v.type==='shoreUp'&&v.turtle?.depart===t.depart)
 if(landing){
    a.push(landing)
    const end=shore.history.find(v=>v.type==='driftOff'&&v.id>landing.id)
    if(shore.proposal&&shore.seed===landing.id){
       const d=storedLetter(w,shore.proposal.from)
       if(d)for(const [i,q] of d.route.entries()){
          if(q.kind!=='kept'&&q.id<=shore.proposal.work)a.push(receipt(d,i,name))
       }
    }
    const phases=shore.history.filter(q=>q.id>landing.id&&(!end||q.id<end.id))
    for(const step of phases){
       if(['drawCommon','commonsBridge','commonsBuild','commonsOpen','draftHouse','crossing','openLot'].includes(step.type))a.push(step)
    }
 }
 return a
}
const houseOf=(w,k)=>w.estates.houses[banks[k]?w.estates.lands[k]?.who:+k]
const siteOf=(w,k)=>shoreAt(w,banks[k]?k:houseOf(w,k)?.lot)
function connection(w,k){
 const r=siteOf(w,k)
 if(!r)return
 if(r.common){
   const m=r.loans?.findLast(v=>anEntry(w,v.id))
   if(m)return {at:m.id,from:m.from,source:r.k,destination:m.lot}
 }
 const h=r.history.findLast(t=>t.borrow&&w.estates.lands[t.borrow.k]?.common)
 if(h)return {at:h.id,from:h.borrow.from,source:h.borrow.k,destination:k===r.k?k:r.k}
}
export function strandCover(w,k){
 const s=w?.estates
 if(!s)return
 const tie=connection(w,k)
 if(!tie)return
 const r=s.lands[tie.source],v=openTerrain(r)
 if(!v)return
 return {...tie,title:v.item+'，两片岸',label:banks[r.k].name+'　→　'+banks[tie.destination].name,item:v.item,day:anEntry(w,tie.at).day}
}

export function strandFor(w,k,name){
 if(!w?.estates)return []
 const s=w.estates
 const tie=connection(w,k)
 const rows=[],ids=new Set()
 const add=q=>{
   if(!q||ids.has(q.id)||q.id>w.eid)return
   ids.add(q.id)
   rows.push(q)
 }
 const addReceipt=(ticket,cutoff=w.eid,first=false)=>{
    const d=storedLetter(w,ticket?.from)
    if(!d||d.id>cutoff||d.k!==ticket.k)return
    const limit=first?Math.min(d.route.length,2):d.route.length
    for(let i=0;i<limit;i++){
       const q=d.route[i]
       if(q.id>cutoff||q.kind==='gone'||!first&&q.kind==='kept'&&d.work&&d.work.id<=cutoff)continue
       add(receipt(d,i,name))
    }
 }
 const draw=(key,limit=w.eid)=>{
    const r=siteOf(w,key),h=houseOf(w,key)
    const pages=pagesFor(w,key).filter(q=>q.id<=limit&&(!q.lot||!r||q.id>=r.seed))
    if(!pages.length)return
    const a=pages.findLast(q=>q.type==='breakage')
    const lastShift=pages.findLast(q=>q.type==='mended')
    const host=pages.find(q=>q.type==='hospitality'&&!q.lot)
    const feast=pages.find(q=>q.type==='hospitality'&&q.lot)
    if(r?.first)addReceipt(r.first,limit,true)
    if(r?.proposal)addReceipt(r.proposal,limit)
    if(a?.source)addReceipt(a.source,a.id,true)
    if(!a&&lastShift?.source)addReceipt(lastShift.source,lastShift.id,true)
    if(h){
       // Only a piece that was actually displayed in this home belongs
       // to its story. A newer object on a shelf may share its motif.
       addReceipt(r?.display||h.display,limit)
       if(r?.display&&r.display.from!==h.display?.from)addReceipt(h.display,limit)
    }
    for(const row of pages){
       if(row.type==='draftHouse'&&(!row.lot||r?.common))continue
       if(row.type==='hospitality'&&row!==host&&row!==feast)continue
       if(row.type==='breakage'&&row!==a)continue
       if(row.type==='mending'&&(!a||row.id<a.id||row.breakage===2))continue
       if(row.type==='mended'&&(a&&row.id<a.id||row!==lastShift))continue
       if(row.type==='shoreHarvest'&&row.id!==tie?.from&&row.id!==r?.bundle)continue
       if(row.type==='commonsBuild'&&row.phase!==4)continue
       if(row.type==='carpentry'&&row.phase!==4&&!row.borrow)continue
       if(row.type==='shoreHarvest')addReceipt(row.source,row.id)
       if(row.id===tie?.at){
          const source=s.lands[tie.source],v=openTerrain(source)
          if(v){
             add({...row,story:banks[tie.source].name+'送来'+v.item+'。'+v.use+'，省下一捆木料。'})
             continue
          }
       }
       add(row)
    }
 }
 if(tie){
    draw(tie.source,tie.from)
    draw(tie.destination)
 }else draw(k)
 return rows.sort((a,b)=>a.id-b.id)
}
