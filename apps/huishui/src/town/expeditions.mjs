// Calendar outings and stage rehearsals share a field guide, never state.
// One half-hour decision per step. Every letter, arrival and souvenir refers
// to the earlier fact that caused it. No camera or network required.
import {foldPage} from './paper-gardens.mjs'
import {cap,clamp,noise,TICK,time} from '../common.mjs'
import {episodes,allowed,chooseEvent} from '../../web/port/almanac.js'
import {cast,vocations} from './catalog.mjs'
import {name,period,adjust,shift,bond,score,rand,sleepTime} from './world.mjs'
import {inclination,available,feeling} from './kinship.mjs'
import {mark} from './identity.mjs'
import {decorate} from './notebook.mjs'

const names=(w,ids)=>ids.map(i=>name(w,i)).join('、')
const member=(w,p)=>w.promises.some(r=>p.id===r.a||p.id===r.b)
const marketSoon=(w,p)=>{
 const q=w.markets?.current
 return q&&!q.outcome&&(!p.id||p.id===q.friend)&&q.due<=w.tick+11&&q.due+3>=w.tick
}
function needed(w,p,leadTime=0){
  if(p.action==='sleep'||sleepTime(w,p))return '还在休息'
  if(p.n.food-3*leadTime<56)return '想先吃点东西'
  if(p.n.rest-2*leadTime<46)return '想留点力气'
  if(p.n.safe-leadTime<35||p.coins<5)return '要打理住处'
  if(member(w,p)||marketSoon(w,p))return '已经和别人约好'
  if(w.orders.some(t=>t.from===p.id||t.claim===p.id)||p.project?.order)return '要守着委托交接'
  if(p.project?.wait>0||p.project?.phase==='sale'||p.project?.labor)return '手上的活还不能放'
  if(p.bag.some(t=>t.end&&t.end<w.tick+11&&p.project))return '得先用掉快过期的材料'
  return ''
}
function interest(w,p,v){
 const i=p.id,c=cast[i],n=w.circle
 return (p.focus===v.field?12:0)+(p.penchant===v.field?9:0)+c.curious*.14+
   Math.min(19,(w.tick-n.last[i])/12)-Math.min(16,Math.max(0,n.visits[i]-Math.min(...n.visits))*4.1)
}
function pitch(j){
 const w=j.w,c=w.circle,h=period(w)
 if(c.trip||c.offered===w.day||h<8||h>16.5)return
 // Some letters are invitations for the evening boat. An outing lasts
 // five hours. Anyone who would miss bedtime stays in town.
 const dusk=noise(w.seed,w.day,'luminous-tide')<.266
 if(!dusk&&h>15)return
 const start=dusk?15.5+Math.floor(noise(w.seed,w.day,'last-ferry')*3)*.5:
     8+Math.floor(noise(w.seed,w.day,'outdoor-time')*10)/2
 if(h<start||w.street?.current?.phase==='carry')return
 if(c.completed>1&&w.day-c.routes.at(-1)?.day===1&&noise(w.seed,'a-day-at-home',w.day)<.19)return
 const back={at:w.at+10*TICK,tz:w.tz}
 const ready=w.people.filter(p=>!needed(w,p,1)&&!sleepTime(back,p)&&available(w,p.id)&&w.tick-c.last[p.id]>=36)
 if(ready.length<2)return
 const last=c.routes.at(-1)?.k
 const weighted=(p,k)=>interest(w,p,{field:k})+rand(w,'wanderlust',p.id)*23
 const anchor=ready.map(p=>({i:p.id,n:weighted(p,p.focus)})).sort((a,b)=>b.n-a.n)[0].i
 const lead=w.people[anchor]
 const k=chooseEvent(w,h+2.5,rand(w,'destination'),last,lead.focus)
 if(!k)return
 const v=episodes[k],a=lead.id
 const choices=ready.filter(p=>p!==lead).map(q=>{
   const b=q.id
   return {b,score:rand(w,'companion',a,b)*36+interest(w,q,v)+inclination(w,a,b,'outing')*.72+
     score(w,a,b)*.24+(q.place===lead.place?9:0)+(feeling(w,a,b).owe?14:0)}
 }).sort((x,y)=>y.score-x.score)
 const b=choices[0].b
 const invited=[a,b]
 let via=null
 if(choices.length>1){
   // A third seat goes to someone one of the two has met, preferably
   // someone the other hasn't spent much time with yet.
   const contacts=choices.slice(1).flatMap(({b:i})=>[[a,b],[b,a]].map(([u,v])=>{
     const t=bond(w,u,i),q=bond(w,v,i)
     return {i,u,v,met:t.eid,ok:t.count>0&&t.value>=7,
       rank:Math.min(25,t.value*.84)-Math.min(33,q.count*2.2)+(q.value<10?12:0)+rand(w,'third',u,i)*28}
   })).filter(t=>t.ok).sort((a,b)=>b.rank-a.rank)
   const t=contacts[0]
   if(t&&rand(w,'spare-seat')<.73){
     invited.push(t.i)
     via={friend:t.u,newTo:t.v,guest:t.i,id:t.met,first:!bond(w,t.v,t.i).count}
   }
 }
 const debt=feeling(w,a,b).owe
 const cause=debt?.id||bond(w,a,b).eid
 const reason=debt?name(w,b)+'前阵子帮过忙，'+name(w,a)+'想把第一张票留给对方。':
    score(w,a,b)>25?name(w,a)+'跟'+name(w,b)+'合作过，出门也想带上这个搭档。':
    lead.focus===v.field?'近来在练'+vocations[v.field].skill+'，想换个地方找灵感。':
    name(w,a)+'想去镇外走走，看看'+name(w,b)+'平常留意什么。'
 const note=via?name(w,via.friend)+'又留了个位置给'+name(w,via.guest)+'。':''
 const e=j.emit('fieldInvite',invited,lead.place,name(w,a)+'想去'+v.where,
   '打算'+v.plan+'。'+note,reason,'约好 '+time(w.at+TICK,w.tz)+' 出发，等大家各自看完手上的安排。',
   {field:v.field,weight:3,episode:k,prev:[cause,via?.id,w.weatherId]})
 c.trip={k,token:w.day+'-'+e.id,phase:'invite',invited,group:[],responses:[],point:v.point,area:v.area,
   day:w.day,tick:w.tick,invite:e.id,reason:cause,rationale:reason,via,lead:a,starts:w.tick+5,by:w.tick+10}
 c.planned++;c.invitations+=invited.length;c.offered=w.day
}
export function outingOption(w,p){
 const c=w.circle,t=c?.trip
 if(!c?.on||!t||t.phase!=='invite'||t.tick+1!==w.tick||!t.invited.includes(p.id))return null
 const reason=needed(w,p),v=episodes[t.k]
 if(reason)return null
 const host=p.id===t.lead
 const opinion=host?0:inclination(w,p.id,t.lead,'outing')
 // A guest who invests an afternoon here can miss a lesson, a workshop
 // shift or time for a different idea. A trusted invitation usually wins.
 const fit=rand(w,'take-seat',p.id,t.invite)*23
 const occupied=p.project?13:p.idea?.until>w.tick||p.fieldIdea?.until>w.tick?7:0
 return {id:'field',k:'social',title:'去'+v.where,value:Math.round(58+fit+interest(w,p,v)*.62+(host?14:opinion*.592-occupied)),
   why:host?t.rationale:opinion>6?'上次搭档很合拍，想跟'+name(w,t.lead)+'再走一趟。':
   '想'+v.plan+'，也有空一起去。'}
}
function cancel(j,t,why,actors=t.invited){
 const w=j.w,v=episodes[t.k]
 const e=j.emit('fieldDelay',actors,cast[t.lead].base,v.title+'这趟改期了',why,
   '先照顾眼前的人和事。','没有人因此被记成失约。',{prev:[t.depart,t.invite,w.weatherId],field:v.field,weight:3,episode:t.k})
 t.delay=e.id;t.note=why;w.circle.delayed++
}
function finish(w,t){
 cap(w.circle.routes,{...t,phase:t.open?'home':'later'},14)
 w.circle.trip=null
}
function launch(j,t,next){
 const w=j.w,c=w.circle,v=episodes[t.k]
 for(const i of t.invited){
   const p=w.people[i],decision=next[i]
   const no=needed(w,p)||(decision.id!=='field'?decision.title:'')
   t.responses.push({i,yes:!no,why:no||decision.why})
   if(!no)t.group.push(i);else c.declined++
 }
 const enough=t.group.length>=2&&t.group.includes(t.lead)
 const weather=allowed(v,period(w)+2,w.sky)
 if(!enough||!weather){
   const reason=!weather?'天气变了，路上不合适。':t.responses.filter(r=>!r.yes).map(r=>name(w,r.i)+'打算先'+r.why.replace(/^(已经|要|得先|想先|想|先)/,'')).join('，')+'。'
   cancel(j,t,reason)
   next.forEach((d,i)=>{if(d.id==='field')next[i]=w.people[i].options.find(u=>u.id!=='field')||{id:'wait',why:'今天改期，顺路转转。'}})
   finish(w,t);return false
 }
 t.phase='travel'
 const e=j.emit('depart',t.group,w.people[t.lead].place,names(w,t.group)+'结伴出发',
   '收好随身的东西，一起往'+v.where+'走。',t.rationale,
   '预计 '+time(w.at+4*TICK,w.tz)+' 到。',{episode:t.k,prev:[t.invite],field:v.field,weight:3})
 t.depart=e.id
 for(const i of t.group)c.last[i]=w.tick
 return true
}
function arrive(j,t){
 const w=j.w,c=w.circle,v=episodes[t.k]
 if(!allowed(v,period(w),w.sky)){
   cancel(j,t,'路上天气变了，大家商量着一起折返。',t.group)
   t.phase='return';t.by=w.tick+3;return
 }
 t.phase='open'
 const via=t.via&&t.group.every(i=>t.invited.includes(i))&&t.group.length===3?t.via:null
 const intro=via?.first&&bond(w,via.guest,via.newTo).count===0
 const title=names(w,t.group)+'赶上了'+v.title
 const links=[],prev=[t.depart,t.invite]
 for(const [n,a] of t.group.entries()){
   c.visits[a]++
   const p=w.people[a]
   for(const b of t.group.slice(n+1)){
     prev.push(bond(w,a,b).eid)
     links.push(shift(w,a,b,7,'excursion'))
   }
   adjust(p,{social:24,pride:7})
   p.spark[v.field]=clamp(p.spark[v.field]+12)
 }
 const note=intro?name(w,via.friend)+'第一次把'+name(w,via.guest)+'介绍给'+name(w,via.newTo)+'。':''
 const ev=j.emit('excursion',t.group,v.point,title,v.memory+note,t.rationale,'大家把'+v.token+'带回镇上。',
   {episode:t.k,prev,field:v.field,weight:7,bond:links[0],links:links.slice(1)})
 t.open=ev.id;t.met=!!intro
 if(intro)c.introduced++
 mark(w,ev,'social',t.group.find(i=>i!==0))
 c.completed++;c.seen[t.k]=(c.seen[t.k]||0)+1
}
const ideas=['用三种颜色描出它的轮廓','拿油纸拓下它的形状','给它写一张像模像样的来历卡','找来一张晒干的叶子作底','照它的轮廓定出几颗星位','把背面写成一封短短的信','在纸上画出它的结构','照着它的纹路编一个绳结','把细节画在茶单背面','把颜色记在果园日历上','拿纸包好，标明日期和分量','把见到它那一刻的声音谱成两小节']
function home(j,t){
 const w=j.w,v=episodes[t.k]
 if(t.open){
   const carrier=t.group.slice().sort((a,b)=>(w.people[a].total.outdoorArt||0)-(w.people[b].total.outdoorArt||0)||
      noise(t.token,w.seed,a)-noise(t.token,w.seed,b))[0]
   const p=w.people[carrier]
   const title=v.where+'手记'
   const e=j.emit('fieldBack',[carrier],p.place,name(w,carrier)+'收好了'+title,
     '这一趟带回'+v.token+'。'+name(w,carrier)+'决定'+ideas[carrier]+'。','回了镇上，还想把这段经历留久一点。',
     '手记收在住处。接下来做东西时，可能还会想起这次出门。',
     {prev:[t.open],field:v.field,episode:t.k,weight:5})
   t.carrier=carrier;t.back=e.id
   // Some pages never leave the writer's home. Others are for one fellow
   // enthusiast or for the next curious neighbour, while the ink is fresh.
   const share=noise(w.seed,'readership',t.token,carrier)
   t.readers=share<.24?'home':share<.77?'peers':'any'
   p.total.outdoorArt=(p.total.outdoorArt||0)+1
   decorate(p,{title,id:e.id,at:w.at,day:w.day,via:'outing',motif:t.k})
   p.fieldIdea={field:v.field,id:e.id,until:w.tick+96,k:t.k}
 }
 finish(w,t)
}
// Settle after promises and the market. The approach and walk home use
// real time slots, so nobody can trade across the bay while they are away.
export function settleOuting(j,next,fixed){
 const w=j.w,c=w.circle,t=c?.trip
 if(!c?.on||!t)return
 if(t.phase==='invite'&&!launch(j,t,next))return
 const v=episodes[t.k]
 if(t.phase==='travel'&&w.tick>=t.starts)arrive(j,t)
 if(t.phase==='open'&&w.tick>=t.starts+3)t.phase='return'
 for(const i of t.group){
   const p=w.people[i]
   fixed.add(i)
   const going=t.phase==='travel',back=t.phase==='return'
   const verb=going?'动身去'+v.where:back?'从'+v.where+'回镇':'和'+names(w,t.group.filter(a=>a!==i))+'看'+v.title
   p.action=going?'depart':back?'returning':'excursion'
   p.place=back?cast[i].base:v.point
   p.why=t.responses.find(r=>r.i===i)?.why||t.rationale
   p.doing=verb
   p.options=[{id:p.action,k:'social',title:verb,why:p.why,value:100}]
   p.lastCoop=w.tick
   if(!back)adjust(p,{rest:1})
   if(w.tick>=t.by){
     p.action='rest';p.doing='回到镇上，放下行囊';adjust(p,{rest:10});p.options=[{id:'rest',k:'rest',value:100,title:p.doing,why:p.why}]
   }
 }
 if(w.tick>=t.by)home(j,t)
}
const zKnows=(w,i,id)=>w.tide.memory[i].some(t=>t.id===id)||w.tide.known.some(t=>t.to===i&&t.id===id)
export function fieldStep(j){
 const w=j.w,c=w.circle
 if(!c?.on)return
 pitch(j)
 // The sketch has to be real, the reader was not on the trip and both
 // must be awake in the same place. A second-hand story is not a witness.
 for(const t of c.routes.slice(-4).reverse()){
    if(!t.back||t.after||t.readers==='home'||w.tick<=t.by+3||w.tick-t.by>86)continue
    const a=t.carrier,p=w.people[a],v=episodes[t.k]
    if(!available(w,a)||p.action==='sleep'||p.action==='meet'||p.lastCoop===w.tick||
       !p.books.some(b=>b.id===t.back))continue
    const q=w.people.filter(q=>!t.group.includes(q.id)&&available(w,q.id)&&q.place===p.place&&
       (t.readers==='any'||q.focus===v.field||q.penchant===v.field)&&
       q.lastCoop<w.tick&&q.action!=='sleep'&&q.n.rest>=22&&q.n.food>=24)
       .sort((x,y)=>inclination(w,a,y.id,'viewer')-inclination(w,a,x.id,'viewer')||
         rand(w,'viewer',x.id)-rand(w,'viewer',y.id))[0]
    if(!q||rand(w,'unfold',a)<.764||zKnows(w,q.id,t.open))continue
    const b=q.id
    const e=j.emit('postTrip',[a,b],p.place,name(w,a)+'把'+v.where+'手记翻给'+name(w,b)+'看',
       '翻到画着'+v.token+'的那一页。'+name(w,b)+'问起路上见到的'+v.title+'。',
       '回来后一直想把这段经历讲给没去成的人。',name(w,b)+'听说了这件事，也想试试'+vocations[v.field].skill+'。',
       {episode:t.k,prev:[t.back,t.open,bond(w,a,b).eid],field:v.field,weight:5,bond:shift(w,a,b,4,'postTrip')})
    t.after=e.id;t.reader=b;c.shared++
    foldPage(j,t)
    p.lastCoop=w.tick;q.lastCoop=w.tick
    adjust(q,{social:8});adjust(p,{social:5});q.spark[v.field]=clamp(q.spark[v.field]+8)
    q.fieldIdea={field:v.field,id:e.id,until:w.tick+68,k:t.k}
    const z=w.tide
    if(z&&!z.memory[b].some(m=>m.id===t.open)){
      const ref={id:t.open,type:'excursion',place:t.point,day:t.day,via:e.id,from:a,to:b,told:w.day,how:'听说',open:false}
      cap(z.memory[b],ref,16);cap(z.known,ref,14)
    }
    break
 }
}
