import {detour,noteDetour} from './rooftop.mjs'
import {DAY,HOUR,noise,choose,cap,check,num} from '../common.mjs'
import {cast,places,skyNames,vocations} from './catalog.mjs'
import {name,period,score,shift,adjust} from './world.mjs'
import {channel} from './observatory.mjs'
import {almanac} from './ephemeris.mjs'
import {objects,skies,sources,placesByPort,visits,visitEnd} from '../../web/port/omens.js'

// The editor deals in motives, never words. Catch-up reads exactly the same
// accepted candidates, at their original times. Never fetch while replaying.
export function tideBox(w){
  if(w.tidings)return w.tidings
  const s=w.tidings={v:1,began:w.tick,limit:10,owner:false,shelf:[],recent:[],used:[],last:-40,handled:{},kept:[],turn:0}
  reset(w,s)
  return s
}
function reset(w,s){
 const now=almanac(w)
 s.chart=now;s.count=0;s.today=[];s.personal=0;s.strays=0
 s.revived=w.tick
 s.shelf=s.shelf.filter(t=>t.expires>=w.at)
 for(const t of now.offerings)offer(w,t)
}
export function offer(w,t){
 const s=tideBox(w)
 if(!s.limit||!objects[t.k]||s.shelf.some(d=>d.key===t.key)||s.used.some(e=>t.key===e.key))return false
 const external=Object.hasOwn(sources,t.src)
 const lifetime=channel(t.src)?.valid*HOUR||(t.k==='magnet'?11*HOUR:7*DAY)
 const expires=external?Math.min(t.at+lifetime,w.at+32*HOUR):w.at+(24-period(w))*HOUR-1
 if(expires<w.at)return false
 // At most one pending variation per source and motif.
 const i=s.shelf.findIndex(m=>m.src===t.src&&m.k===t.k)
 if(i>=0&&(t.p<s.shelf[i].p||t.p===s.shelf[i].p&&t.at<=s.shelf[i].at))return false
 if(i>=0)s.shelf.splice(i,1)
 const clone={...t,expires,madeAt:w.at,at:t.at??w.at,when:t.when??6.5}
 s.shelf.push(clone)
 s.shelf.sort((a,b)=>b.p-a.p||b.at-a.at)
 if(s.shelf.length>54)s.shelf.pop()
 return true
}
export function weatherStory(w,sample,source='window'){
 const s=w.tidings
 if(!s)return
 const c=sample?.celsius
 const k=sample?.kind||w.sky
 const tag=k==='wind'?'squall':k==='snow'?'snow':k==='rain'?'rain':
   c>=34?'heat':c<=0?'frost':s.climate&&s.climate.kind!=='clear'&&k==='clear'?'clear':k==='cloud'?'fog':''
 const changed=!s.climate||k!==s.climate.kind||Number.isFinite(c)&&Math.abs(c-s.climate.temp)>=6
 if(changed||!s.climate||s.climate.day!==w.day){
   s.climate={kind:k,temp:c??null,day:w.day}
   if(tag&&changed){
     s.shelf=s.shelf.filter(q=>q.cat!=='weather')
     offer(w,{src:source,cat:'weather',k:tag,key:source+'-'+w.date+'-'+tag,p:tag==='fog'?56:86,label:skyNames[k]+(Number.isFinite(c)?' · '+c+'℃':''),when:6.5})
   }else if(changed)s.shelf=s.shelf.filter(q=>q.cat!=='weather')
 }
}
export function dropSources(w,on){
 const s=w.tidings
 if(s)s.shelf=s.shelf.filter(q=>!Object.hasOwn(sources,q.src)||on.includes(q.src))
}
export function setBudget(w,n){
 const s=tideBox(w)
 s.limit=num(n,0,10)
 if(!n)s.shelf=[]
}
const caps={weather:2,orbit:2,calendar:2,culture:2,space:2,games:1,earth:2,civic:1}
export function ranked(w){
 const s=w.tidings
 if(!s||s.limit<=s.count)return []
 const today=s.today,h=period(w)
 return s.shelf.filter(q=>{
   if(q.expires<w.at||q.when>h||q.at>w.at||q.madeAt>w.at||q.at<w.at-7*DAY)return false
   if(today.some(t=>t.k===q.k)||today.filter(t=>t.cat===q.cat).length>=(caps[q.cat]||1))return false
   if(channel(q.src)&&s.used.some(t=>t.src===q.src&&w.tick-t.tick<96))return false
   const highlySeasonal=['solar','holiday','lunar'].includes(q.src)
   if(!highlySeasonal&&s.used.some(t=>t.k===q.k&&w.tick-t.tick<(q.src==='window'?30:q.src==='daylight'||q.src==='moon'?104:88)))return false
   if(Object.hasOwn(sources,q.src)&&today.filter(t=>t.src===q.src).length>=2)return false
   return true
 }).map(q=>{
   const last=s.used.slice(-7)
   const same=last.filter(p=>p.cat===q.cat).length
   const fresh=!today.some(t=>t.cat===q.cat)
   const p=q.p+(fresh?9:-4)-same*2+noise(w.seed,'editor',q.key,w.date)*7
   return {...q,priority:Math.round(p),why:([q.p>=83?'遇上一次明显的变化':q.p>=65?'有一件值得试试的事':'今天天色里的一点不同',fresh?'今天头一次捎来这类消息':'换一个方向看看',!s.used.slice(-17).some(p=>p.k===q.k)?'最近很少见':'已经隔了一阵']).join('，')+'。'}
 }).filter(q=>q.priority>=45).sort((a,b)=>b.priority-a.priority||a.at-b.at)
}
const story=(w,tag)=>places[tag]?.name||placesByPort[tag]
const events={waiting:'还没有人去拿。',gone:'后来路过的人只看见一片空地。'}
// Retain the arrival route of anything that changed a home or a shore.
// The tiny archive excludes original text, candidates, labels and notes.
// A cook can still tell the story of the first plate next spring.
function saveSlip(w,s,b){
 const a=w.estates
 if(!a)return
 const ties=new Set((w.hands?.ridges||[]).map(t=>t.letter).filter(Boolean))
 const add=m=>{if(m?.from)ties.add(m.from)}
 for(const h of a.houses){add(h.display);add(h.spark)}
 for(const t of a.jobs)add(t.idea)
 for(const r of [...Object.values(a.lands),...Object.values(a.beds||{})]){
    add(r.history.findLast(e=>e.turtle)?.source)
    add(r.first);add(r.proposal);add(r.display);add(r.damage?.from)
    add(r.history.findLast(e=>e.type==='breakage'||e.type==='mended')?.source)
 }
 if(!ties.has(b.id)&&!b.links?.length)return
 const {id,src,cat,k,carrier,place,day,tick,at,state,route,owner,find,holder,work,use,links,pickBy,ridge}=b
 const keep=s.scraps??=[]
 keep.push({id,src,cat,k,carrier,place,day,tick,at,state,route,owner,find,holder,work,use,links,pickBy,ridge,archived:true})
 if(keep.length>112){
    const i=keep.findIndex(t=>!ties.has(t.id))
    keep.splice(i<0?0:i,1)
 }
}
function air(j,q,{owner,preview,place,carrier}={}){
 const w=j.w,s=tideBox(w),v=objects[q.k]
 const personal=owner!==undefined
 if(!personal&&(s.count>=s.limit||s.count>=10))return null
 const seen=s.recent.slice(-3).map(t=>t.carrier)
 const ways=v.by.filter(m=>!seen.includes(m))
 const by=carrier||choose(ways.length?ways:v.by,w.seed,'arrival',q.key,w.tick)
 const [who,scene,here]=skies[by]
 const news=Object.hasOwn(sources,q.src)||preview&&q.dispatch
 const turn=!personal&&!place&&news&&detour(w,v.field,by)
 const point=personal?w.people[owner].place:turn?'home':place||here
 const n=j.emit('landfall',[],point,who+'带来了'+v.item,(turn?turn.scene:scene)+v.text,
   turn?turn.why:personal?'从桌边聊过的话里，挑了一个念头。':preview?'这是演练镇手工放入的样本。':'一阵来自镇外的变化。',personal?'等'+name(w,owner)+'有空再拆。':events.waiting,
   {field:v.field,weight:2,prev:turn?[turn.r.news,turn.r.practice]:q.cat==='weather'?[w.weatherId]:[]})
 const b={id:n.id,src:q.src,cat:q.cat,k:q.k,carrier:by,place:point,day:w.day,tick:w.tick,at:w.at,
   label:q.label,reason:q.why||'桌边专门捎来的。',state:'waiting',route:[{id:n.id,place:point,tick:w.tick,day:w.day,at:w.at,sky:w.sky,kind:'waiting'}]}
 if(turn)noteDetour(w,b,turn)
 if(!personal&&(news||q.src==='window'))b.pickBy=w.tick+visits[by][0]
 if(personal){b.owner=owner;s.personal++}
 else{
  s.last=w.tick;s.count++
  const take={k:q.k,src:q.src,cat:q.cat,tick:w.tick,key:q.key}
  cap(s.used,take,150);s.today.push(take)
 }
 // Keep every in-flight object. The active horizon is short and bounded.
 s.recent.push(b)
 while(s.recent.length>60){
   const i=s.recent.findIndex(r=>r.state==='made'||r.state==='gone')
   if(i<0)break
   saveSlip(w,s,s.recent.splice(i,1)[0])
 }
 s.turn=n.id
 return b
}
export function testLetter(j,q,carrier,straight=false){
 check(q&&Object.hasOwn(objects,q.k),'这段话没有适合传进镇里的变化，换一条试试。')
 const s=tideBox(j.w)
 check(s.limit>s.count,'今天的外界来信已经够了，明天再试。',409)
 if(carrier)check(objects[q.k].by.includes(carrier),'这种东西换一位合适的信使试试。')
 return air(j,{...q,src:'preview',label:'演练样本',why:'在演练镇单独递进来，和其他外来消息合用今天的名额。',key:'demo-'+j.w.tick+'-'+q.k},{preview:true,carrier,place:straight&&carrier?skies[carrier][2]:undefined})
}
export function personalNote(j,q,person){
 const w=j.w,s=tideBox(w)
 if(!q||!objects[q.k]||s.recent.some(d=>d.owner===person&&(d.tick===w.tick||d.state==='waiting'||d.k===q.k&&w.tick-d.tick<24)))return null
 return air(j,q,{owner:num(person,0,w.people.length-1)})
}
// Commissioned work and a friend's promise take precedence over passing
// news. A person with a full pocket cannot carry two live dispatches.
function freeHand(w,p){
  if(p.n.food<23||p.n.rest<22||['start','work','eat','help','repair','meet','teach','fair','laneFair','deliver','trade'].includes(p.action))return false
  return !w.tidings.recent.some(t=>t.holder===p.id&&(t.state==='kept'||t.state==='shared'))
}
function workBreak(w,p,field){
  if(p.n.food<27||p.n.rest<25||p.project)return false
  if(!['home','stroll','ready','practice','rest','wait'].includes(p.action))return false
  const base=cast[p.id].base
  const here=p.place===vocations[field].place
  const trained=p.focus===field||p.skills[field]>=28||cast[p.id].field===field
  if(here)return period(w)>=places[p.place].open&&period(w)<places[p.place].close
  return trained&&(p.place===base||p.place==='home'||p.action==='home')
}
function chooseRecipient(w,d,adults,occupied){
 const s=w.tidings,v=objects[d.k]
 const candidates=adults.filter(p=>!occupied.has(p.id)&&(!d.pickBy||freeHand(w,p))&&(d.owner!==undefined?p.id===d.owner:p.place===d.place)&&
   (d.owner!==undefined||s.recent.filter(m=>m.find?.who===p.id&&m.find.day===w.day&&m.owner===undefined).length<2))
 return candidates.map(p=>({p,value:(p.focus===v.field?8:0)+(cast[p.id].field===v.field?4:0)+
    Math.min(33,(w.tick-(s.handled[p.id]??-32))*.68)+noise(w.seed,'find',p.id,d.id)*20})).sort((a,b)=>b.value-a.value)[0]?.p
}
function log(w,s,d,id,kind,p){
 const rec={id,kind,tick:w.tick,day:w.day,at:w.at,sky:w.sky,look:w.identity.wear,place:p?.place??d.place}
 if(p){rec.who=p.id;d.holder=p.id}
 d.route.push(rec);d.state=kind;s.turn=id
 return rec
}
function receive(j,s,d,p){
 const w=j.w,v=objects[d.k],a=p.id,me=name(w,a)
 const e=j.emit('foundling',[a],p.place,me+'收起了'+v.item,
  d.owner!==undefined?'桌边提到的一件事，变成了手边这件小东西。':me+'路过'+story(w,p.place)+'，碰巧看见了。'+v.text,
  d.owner!==undefined?'这是捎给自己的。':'刚好在这里，也腾得出手。','先揣在口袋里，等有空再想怎么用。',{field:v.field,prev:[d.id],weight:3})
 d.find=log(w,s,d,e.id,'kept',p)
 s.handled[a]=w.tick
}
function recycle(j,s,d,p,adults,occupied){
 const w=j.w,v=objects[d.k],last=d.route.at(-1),dt=w.tick-last.tick,a=p.id,me=name(w,a)
 if(dt<2||occupied.has(a))return
 const f=v.field
 if(d.state==='kept'&&dt<42&&d.owner===undefined&&p.focus!==f){
  const friend=adults.filter(n=>n.id!==a&&n.place===p.place&&!occupied.has(n.id)&&(!d.pickBy||freeHand(w,n))&&
    (n.focus===f||cast[n.id].field===f)&&score(w,a,n.id)>=5&&(w.tick-(s.handled[n.id]??-100)>7))
   .sort((u,t)=>score(w,a,t.id)-score(w,a,u.id))[0]
  if(friend&&noise(w.seed,'pass',d.id,friend.id,dt)>.27){
    const b=friend.id
    const e=j.emit('passOn',[a,b],p.place,me+'把'+v.item+'交给'+name(w,b),
       '两人在'+story(w,p.place)+'碰见。'+name(w,b)+'把它翻过来，已经看出了另一种用法。','手边正有合适的工具。','现在换了一个人保管。',{field:f,prev:[last.id],weight:4,bond:shift(w,a,b,2,'passOn')})
    log(w,s,d,e.id,'shared',friend);s.handled[b]=w.tick;occupied.add(b);occupied.add(a);return
  }
 }
 const bench=['home','ready','practice','work','start','secure','rest','wait','stroll','revisit'].includes(p.action)
 if(dt<5)return
 // A passing bulletin needs a free bench. Almanac and personal keepsakes
 // are smaller exercises, improvised wherever the resident has a moment.
 if(d.pickBy?!workBreak(w,p,f):!bench&&(dt<28||!['eat','help','talk','meet'].includes(p.action)))return
 if(!['maker','baker','botany','sky'].includes(f))return
 const e=j.emit('inlay',[a],p.place,me+'做成了'+v.work,
  '把'+v.item+'翻过来，试了试它的形状。'+me+'说，终于找到放它的地方了。',v.text,'这份灵感留在手边，可能跟着下一件作品或下一处住处走。',
  {field:f,weight:4,prev:[last.id,d.id]})
 d.work=log(w,s,d,e.id,'made',p)
 adjust(p,{pride:2})
 // A preference in the normal project choice, not an instruction to drop a promise.
 const m={id:e.id,from:d.id,day:w.day,field:f,k:d.k,who:a,tick:w.tick,until:w.tick+76,...(d.ridge?{stamp:d.ridge.id}:{})}
 p.brought=m
 cap(s.kept,m,56)
 s.handled[a]=w.tick;occupied.add(a)
}
export function takeTurn(j){
 const w=j.w,s=w.tidings
 if(!s)return
 const stale=s.chart.day!==w.date
 if(stale)reset(w,s)
 const local=w.skySource==='小镇'
 if(local&&(stale||!s.climate))weatherStory(w,null,'model')
 const h=period(w)
 s.shelf=s.shelf.filter(t=>t.expires>=w.at)
 const avail=w.people.filter(p=>!['sleep','depart','returning','excursion','pioneer','build','raise','host','stopBy','restoreHouse'].includes(p.action)&&
    p.n.rest>=14&&p.n.food>=15)
 const occupied=new Set()
 for(const d of s.recent){
   if(d.state==='gone'||d.state==='made'||d.tick>=w.tick)continue
   if(d.state==='waiting'){
      const elapsed=w.tick>(d.pickBy??d.tick+44)
      const p=d.pickBy&&elapsed?null:chooseRecipient(w,d,avail,occupied)
      if(p){receive(j,s,d,p);occupied.add(p.id)}
      else if(elapsed){
        const e=j.emit('tideOut',[],d.place,objects[d.k].item+'离开了',d.pickBy?visitEnd(d)+'。':events.gone,'一直没有遇到合适的人。','没人因此得到一段记忆。',{prev:[d.id]})
        log(w,s,d,e.id,'gone');s.strays++
      }
   }else{
     const p=avail.find(v=>v.id===d.holder)
     if(p)recycle(j,s,d,p,avail,occupied)
     if(w.tick-d.tick>144&&d.state!=='made'){
       const e=j.emit('tideOut',[d.holder],w.people[d.holder].place,objects[d.k].item+'被收了起来','一直没有合适的机会用上。','先收进旧物箱。','等有新主意再说。',{prev:[d.route.at(-1).id]})
       log(w,s,d,e.id,'gone').place=w.people[d.holder].place
     }
   }
 }
 // At most one exterior event per 90 simulated minutes; distribute small
 // budgets across the day. A late login does not trigger a backlog burst.
 if(s.count>=s.limit||h<6.5||h>21.5||w.tick-s.last<3)return
 if(h<6.5+s.count*(15/Math.max(1,s.limit)))return
 const q=ranked(w)[0]
 if(!q)return
 s.shelf=s.shelf.filter(t=>t.key!==q.key)
 air(j,q)
}
export function attachWork(w,p,e){
 const m=p.brought,s=w.tidings
 if(!m||!s||m.until<w.tick||e.field!==m.field)return
 const b=s.recent.find(q=>q.work?.id===m.id)
 if(b&&!b.use){b.use={id:e.id,at:w.at,day:w.day,who:p.id,place:e.place,item:e.item}}
 delete p.brought
}
export function tideBoxPins(w){
 const s=w.tidings,ids=[]
 if(!s)return ids
 for(const r of s.recent.concat(s.scraps||[])){ids.push(...r.route.map(t=>t.id),r.use?.id,r.ridge?.news,r.ridge?.practice,...(r.links||[]).map(t=>t.id))}
 for(const m of s.kept)ids.push(m.id,m.from)
 for(const p of w.people)if(p.brought)ids.push(p.brought.id)
 return ids.filter(Number.isInteger)
}
export function auditBox(w,fail){
 const s=w.tidings
 if(!s)return
 if(s.today.length!==s.count||s.count>10||s.limit>10||s.limit<0||s.shelf.length>54||s.used.length>150||s.kept.length>56||s.recent.length>125)fail.push('tide-box')
 if(s.scraps?.length>112||s.scraps?.some(t=>!t.archived||!['made','gone'].includes(t.state)||t.label||t.reason)||
    s.scraps&&new Set(s.scraps.concat(s.recent).map(d=>d.id)).size!==s.scraps.length+s.recent.length)fail.push('old receipts')
 for(const d of s.recent.concat(s.scraps||[])){
   if(!objects[d.k]||!skies[d.carrier]||!places[d.place]||d.route.some((r,i)=>!places[r.place]||r.id>w.eid||i&&r.id<=d.route[i-1].id))fail.push('unknown-arrival')
   if(d.owner===undefined&&d.find&&d.find.place!==d.place)fail.push('wrong-finder')
   if(d.ridge&&(d.place!=='home'||d.owner!==undefined||!d.pickBy||d.ridge.via!==skies[d.carrier]?.[2]||
     !['mail','owl','chute'].includes(d.carrier)||d.ridge.day>d.day||d.ridge.news>=d.id||d.ridge.practice>=d.id))fail.push('wrong-detour')
   if(d.work&&(!d.find||d.work.who!==d.holder||d.work.id<=d.find.id))fail.push('wrong-maker')
 }
}
