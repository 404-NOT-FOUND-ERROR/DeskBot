import {chanceToTell} from './role-choices.mjs'
import {pencilEvent} from './pencil.mjs'
import {witness} from './influence.mjs'
import {recordMeeting,coolCircle} from './kinship.mjs'
import {observe,initTide} from './tide.mjs'
import {remember} from './keepsakes.mjs'
import {noteEvent} from './notebook.mjs'
import { DAY, TICK, MIN, day, time, hour, choose, noise, clamp, cap } from '../common.mjs'
import {cast, places, fields, luggage, vocations, items, recipes, skyNames, looks, projects, districts, needs} from './catalog.mjs'

export const name=(w,i)=>i===0?w.name:cast[i].name
export const dateIndex=(at,tz)=>Math.floor((at+tz*MIN)/DAY)
export const period=w=>hour(w.at,w.tz)
export const today=w=>day(w.at,w.tz)
export const clockLabel=w=>time(w.at,w.tz)
export const round=(at,tz)=>Math.floor((at+tz*MIN)/TICK)*TICK-tz*MIN
export const stamp=w=>w.at+w.tz*MIN
export const sleepTime=(w,p)=>period(w)<(p.id===4?8:p.id===1?5.5:6.5)||period(w)>=(p.id===4?23.5:p.id===1?21:22)
export const rand=(w,...parts)=>noise(w.seed,w.tick,...parts)
export const pick=(w,list,...parts)=>choose(list,w.seed,w.tick,...parts)
export const bagHas=(p,key)=>p.bag.some(it=>it.key===key)
export function give(p,key,tick,expires){
  const it=items[key]
  if(!it)throw new Error('unknown item')
  const lot={key,end:expires??(it.life?tick+it.life*2:0)}
  p.bag.push(lot)
  return lot
}
export function take(p,key){
  const i=p.bag.findIndex(it=>it.key===key)
  if(i<0)throw new Error('empty inventory: '+key)
  return p.bag.splice(i,1)[0]
}
export const adjust=(p,delta)=>{for(const [k,n] of Object.entries(delta))p.n[k]=clamp(p.n[k]+n)}
export const pairKey=(a,b)=>Math.min(a,b)*100+Math.max(a,b)
export const bond=(w,a,b)=>w.ties[pairKey(a,b)]
export const score=(w,a,b)=>bond(w,a,b)?.value??0
export function rank(n){
  return n>=65?'默契搭档':n>=36?'好朋友':n>=16?'熟人':n<=-36?'有隔阂':n<=-9?'闹别扭':'街坊'
}
export function shift(w,a,b,d,kind){
  const t=bond(w,a,b)
  const old=t.value
  // Familiarity makes small encounters less and less decisive. Disappointments still sting.
  if(d>0&&old>21)d=Math.max(0,Math.round(d*(100-old)/111))
  if(d<0&&old<-40)d=Math.round(d*(100+old)/60)
  t.value=clamp(old+d,-100,100)
  t.last=w.tick;t.count++;t.kind=kind
  if(d<0)t.bad++
  if(d>0)t.good++
  return {a,b,old,value:t.value,d:t.value-old,rank:rank(t.value)}
}
export const activeOrders=w=>w.community&&w.community.until>=w.tick&&!w.community.done
export const district=w=>districts.find(x=>x.id===w.region)??districts[0]
export function station(w,id) {
  const a=places[id],h=period(w)
  const wind=id==='dock'&&w.sky==='wind'
  let slots=(a.slots||0)+Number((id==='tower'&&w.region==='star'&&h>=18)||(id==='garden'&&w.region==='orchard'&&h<18)||(id==='square'&&w.sky==='feast'))+
    Number(w.improvement?.place===id&&w.improvement.until>=w.tick)
  if(w.policy?.workshop===id)slots+=w.policy.extra
  if(w.rezone===w.tick)slots=Math.max(slots,w.busy[id]?.length||0)
  const open=!a.slots||(!wind&&a.open<=h&&h<a.close)
  return {open,slots,why:open?'开放':wind?'风浪大，暂停靠岸':a.open+' 点再开门'}
}
export function facilities(w) {
  return Object.fromEntries(Object.keys(places).map(k=>[k,{...station(w,k),busy:w.busy[k]||[]}]))
}
export function scheduleSky(w){
  if(w.policy?.market&&w.day%w.policy.market===0)return 'feast'
  const r=noise(w.seed,'climate',w.date)*100,t=w.policy?.rain??district(w).rain
  return r<t?'rain':r<t+13?'wind':r<t+23?'stars':r<t+28?'feast':'clear'
}
export function replenish(w){
  const mon=new Date(stamp(w)).getUTCMonth()
  w.season=['冬','冬','春','春','春','夏','夏','夏','秋','秋','秋','冬'][mon]
  for(const it of Object.values(items)){
    if(it.kind!=='raw')continue
    let amount=2+Math.floor(rand(w,'stock',it.id)*4)
    if(it.source==='garden'&&(w.sky==='rain'||w.region==='orchard'||w.season==='春'))amount+=2
    if(it.source===w.policy?.plenty)amount+=2
    if(it.source===w.policy?.scarce)amount=Math.max(0,amount-2)
    if(it.source==='dock'&&w.sky==='wind')amount=0
    if(it.id==='flour'||it.id==='milk'||it.id==='paper'||it.id==='cord')amount+=2
    if(it.id==='peach'&&w.season==='夏'||it.id==='osmanthus'&&w.season==='秋')amount+=2
    w.stock[it.id]=Math.min(9,amount+(it.life?0:Math.min(w.stock[it.id]||0,2)))
  }
}
export function newDay(w){
  w.date=today(w);w.day=dateIndex(w.at,w.tz)-w.origin+1
  w.sky=scheduleSky(w);w.skySource='小镇'; w.hooks={date:w.date,ids:[],keys:[]}
  if(w.linkedSky?.until>=w.at){w.sky=w.linkedSky.kind;w.skySource='窗外同步'}
  replenish(w)
  coolCircle(w)
  for(const t of Object.values(w.ties)){
    if(t.value&&w.tick-t.last>=48)t.value-=Math.sign(t.value)
    // Recurring errands are familiar. Keeping a particularly strong tie
    // takes continued attention, even in a busy town years later.
    if(w.circle?.on&&t.value>47&&w.tick-t.last>=24)t.value-=1+Number(t.value>76)
  }
  for(const p of w.people){
    // Room and board, plus a share of surplus to buy next day's supplies.
    p.upkeep=w.tick?Math.min(Math.max(p.coins-5,0),4+Math.floor(Math.max(0,p.coins-12)*.30)):0
    p.coins-=p.upkeep
    p.made=0;p.visits=0;p.failed=0;p.chats=0;p.worked=0;p.helped=0;p.spent=0
    for(const f of fields)p.spark[f]=Math.floor(p.spark[f]*.76)
  }
  w.dailies=[]; w.weatherId=0
}
export function noticeBoard(w,n=0){
  const season=w.season
  const seasonal={春:2,夏:1,秋:0,冬:3}[season]
  const pickId=rand(w,'theme',n)<.35?seasonal:Math.floor(rand(w,'theme2',n)*projects.length)
  const idx=pickId===w.community?.idx?(pickId+1)%projects.length:pickId
  const [name,place,field,prize,verb,goal]=projects[idx]
  w.community={idx,name,place,field,prize,verb,goal,start:w.tick,until:w.tick+144,target:8,helpers:[],done:false,eid:0}
}
export function createTown({at,tz=480,seed='白帆与麦香',name='小满',region='harbor',carry='auto'}){
  const start=round(at,tz)
  const keepsake=fields.includes(carry)?carry:choose(fields,seed,'travel')
  const w={v:2,seed,keepsake,at:start,tz,origin:dateIndex(start,tz),tick:0,eid:0,region,name,
    people:[],ties:{},stock:{},busy:{},promises:[],inputs:[],appointments:[],highlights:[],diary:[],completed:[],stats:{},last:{},
    identity:{wear:'moon',collection:['moon'],changes:[],wishes:[],progress:{},lastOffer:-500,style:{notch:true,color:'原色',base:'一体'},edits:[],declined:[]},
    prefs:{share:false,lifeTools:false},room:[],atHome:[],dailies:[],focus:[],requests:[],orders:[],lastSignal:0}
  for(const c of cast){
    const {id:i}=c
    const penchant=i?c.field:keepsake
    const rr=k=>noise(seed,'entry',i,k)
    const p={id:i,n:{food:60+Math.floor(rr('food')*32),rest:69+Math.floor(rr('rest')*25),safe:55+Math.floor(rr('money')*34),social:41+Math.floor(rr('talk')*43),pride:36+Math.floor(rr('aim')*45)},
      coins:11+Math.floor(rr('coins')*9),bag:[],skills:{},spark:{},place:c.base,action:'wake',doing:'收拾随身的东西',why:'刚搬来，先认认路。',options:[],project:null,
      prev:[],goals:[],last:0,delay:0,made:0,chats:0,visits:0,worked:0,helped:0,spent:0,failed:0,books:[],idea:null,
      total:{finished:0,fail:0,trades:0,kept:0,missed:0,contributed:0},lastCoop:-100,lastStart:-100,focus:penchant,penchant}
    for(const f of fields){p.skills[f]=(penchant===f?(i?37:9):1)+Math.floor(rr(f)*10);p.spark[f]=0}
    give(p,'loaf',0);give(p,i?choose(Object.values(items).filter(v=>v.kind==='raw'&&v.source===c.base).map(v=>v.id).concat('paper'),seed,i):luggage[keepsake].item,0)
    w.people.push(p)
    for(let j=0;j<i;j++){
      const familiar=w.people[j].penchant===penchant||cast[j].base===c.base
      const val=(familiar?10:-5)+Math.floor(noise(seed,i,j,'tie')*14)
      w.ties[pairKey(i,j)]={a:j,b:i,value:val,last:0,count:0,good:0,bad:0,kind:'',eid:0}
    }
  }
  for(const f of fields)w.identity.progress[f]={field:f,days:[],made:0,help:0,friction:0,friends:[],evidence:[],last:-1}
  initTide(w);newDay(w); noticeBoard(w)
  return w
}
export const quick=(p)=>({id:p.id,place:p.place,action:p.action,doing:p.doing,n:{...p.n},why:p.why,last:p.last,coins:p.coins,project:p.project?.key||null})
export const frame=w=>({at:w.at,tick:w.tick,eid:w.eid,day:w.day,sky:w.sky,wear:w.identity.wear,name:w.name,region:w.region,people:w.people.map(quick)})
export function summarize(w,e){
  return {id:e.id,tick:e.tick,at:e.at,day:e.day,type:e.type,actors:e.actors,place:e.place,title:e.title,story:e.story,why:e.why,impact:e.impact,bond:e.bond,prev:e.prev,weight:e.weight,field:e.field,item:e.item,signal:e.signal}
}
// Follow explicit provenance only. Purchases are links along the route, not separate highlights.
function traceInput(w,e){
  if(!e.prev.length||!w.inputs.length)return
  for(let i=w.inputs.length-1;i>=0;i--){
    const m=w.inputs[i]
    if(!m.reply||e.id===m.reply)continue
    if(w.at-m.at>5*DAY&&e.type!=='wish')continue
    const own=e.signal===m.id,trace=m.echoes
    const direct=e.prev.includes(m.reply)
    const root=trace?.findLast(t=>e.prev.includes(t.id))
    if(!own&&!direct&&!root)continue
    // Relationship references alone are not proof of influence.
    if(!own&&e.type!=='wish'){
      if(direct&&!['start','meet','miss','inspire','fair','rhythm','ask'].includes(e.type))continue
      if(!direct){
        if(!['buy','trade','ask','work','ready','compete','fail','share','sell','miss','deliver','lost','start','reserve','meet','fair','souvenir'].includes(e.type))continue
        if(!['borrow','rhythm','start','buy','trade','ask','work','compete','fail','ready','reserve','fair'].includes(root.type))continue
        if(!['fair','souvenir','meet'].includes(e.type)&&root.who!==e.actors[0])continue
        if(e.type==='start'&&!['borrow','rhythm'].includes(root.type))continue
        if(e.type==='trade'&&e.prev[0]!==root.id)continue
        // Waiting for the other stallholder cites their previous action for context.
        // A page they handled on their way does not cause a sale at the market.
        if(e.type==='fair'&&!['reserve','fair'].includes(root.type))continue
      }
    }
    cap(m.echoes??=[],{id:e.id,who:e.actors[0],type:e.type,parent:root?.id||m.reply},30)
  }
}
// One event can be the result of a reservation, weather, a parcel and a previous interaction.
export class Journal {
  constructor(w,{event,frame:saveFrame}={}){
    this.w=w;this.write=event;this.saveFrame=saveFrame;this.events=[];this.frames=[]
  }
  emit(type,actors,place,title,story,why,impact='',options={}){
    const w=this.w,id=++w.eid
    const prev=[...new Set((options.prev||[]).filter(v=>v&&v<id))].slice(0,5)
    const e={id,tick:w.tick,at:this.receivedAt??w.at,day:w.day,type,actors,place,title,story,why,impact,prev,weight:options.weight||1}
    if(actors.includes(0)||options.signal)e.outfit=w.identity.wear
    if(options.item)e.item=options.item
    if(options.field)e.field=options.field
    if(options.bond){
      e.bond=options.bond
      bond(w,e.bond.a,e.bond.b).eid=id
    }
    if(options.links?.length)e.links=options.links
    if(options.episode)e.episode=options.episode
    if(options.scenelet)e.scenelet=options.scenelet
    if(options.window)e.window=options.window
    if(options.night)e.night=options.night
    if(options.crew)e.crew=options.crew
    recordMeeting(w,e)
    if(options.signal)e.signal=options.signal
    if(options.effect)e.effect=options.effect
    traceInput(w,e)
    if(options.manual)e.manual=true
    observe(w,e)
    remember(w,e)
    noteEvent(w,e)
    witness(w,e)
    chanceToTell(w,e)
    pencilEvent(w,e)
    w.stats[type]=(w.stats[type]||0)+1
    for(const i of actors){const p=w.people[i]; p.last=id}
    if(actors.includes(0)){
      w.last[type]=id
      if(e.weight>=3){
        cap(w.diary,summarize(w,e),36)
        if(!['post','weather','style','wear','change','respond'].includes(type)){
          cap(w.dailies,summarize(w,e),40)
          const selected=selectHighlights(w.dailies)
          w.highlights=w.highlights.filter(t=>t.day!==w.day&&w.day-t.day<=7).concat(selected)
        }
      }
    }
    if(this.write)this.write(e);else this.events.push(e)
    return e
  }
  capture(){if(this.saveFrame)this.saveFrame(this.w);else this.frames.push(frame(this.w))}
}
export function selectHighlights(list){
  const bag=[],seen=new Set()
  const sorted=[...list].sort((a,b)=>(b.weight-a.weight)||(b.id-a.id))
  for(const e of sorted){
    const key=e.type+(e.field||e.actors.find(i=>i!==0)||'')
    if(seen.has(key))continue
    seen.add(key);bag.push(e)
    if(bag.length===3)break
  }
  return bag.sort((a,b)=>a.id-b.id)
}
export const missing=(p,r)=>r.inputs.filter(k=>!bagHas(p,k))
export const mood=p=>p.n.food<26?'肚子空空':p.n.rest<24?'困了':p.action==='fail'?'不服气':p.action==='compete'?'有点急':p.n.social<32?'想找人聊聊':p.n.pride>80?'很得意':p.n.social>73?'心情好':'心里有谱'
export const feel=(p)=>{
  const c=cast[p.id],a=p.n
  return Object.keys(needs).map(k=>({k,value:a[k],u:Math.round((100-a[k])*({food:1.1,rest:1,safe:.92,social:.5+c.warmth/135,pride:.6+c.drive/150}[k]))})).sort((x,y)=>y.u-x.u)
}
