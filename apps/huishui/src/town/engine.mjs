import {checkRoles} from './roles.mjs'
import {unfold,speakPencil,checkPencil} from './pencil.mjs'
import {showWork} from './role-choices.mjs'
import {taste} from './parcels.mjs'
import {finishImpressions,checkHands} from './influence.mjs'
import {establish,checkYard} from './foreshore.mjs'
import {estateBids,agree,settleYard,yardsStep} from './raising.mjs'
import {takeTurn,auditBox,tideBox} from './current.mjs'
import {nightStep,auditFlights} from './night-mail.mjs'
import {cornerStep,auditCorners} from './corners.mjs'
import {plantStep,auditPlots} from './paper-gardens.mjs'
import {shopStep,auditWindows} from './showcases.mjs'
import {initCircle,verifyCircle} from './kinship.mjs'
import {fieldStep,settleOuting} from './expeditions.mjs'
import {scheduleSky} from './world.mjs'
import {initCrossroads,streetStep,verifyStreet} from './crossroads.mjs'
import {tideStep,auditPort} from './tide.mjs'
import {TICK, DAY, cap, clamp, check, time, hour} from '../common.mjs'
import { cast,places,items,recipes,homes,luggage,needs,skyNames,vocations } from './catalog.mjs'
import { adjust, createTown, Journal, give, shift, rand, pick, name, period, bagHas, newDay, today,noticeBoard, sleepTime, missing, feel, station } from './world.mjs'
import {closingTime,decorate,canFurnish} from './notebook.mjs'
import {openWeek,rendezvous,visitMarket} from './market.mjs'
import {wander} from './routine.mjs'
import { move, start, collect, book, sell } from './work.mjs'
import { consider } from './plan.mjs'
import { chat, settle, invite, contribute, revisit } from './social.mjs'
import {expireOrders,placeOrder} from './commissions.mjs'
import { checkPost } from './signals.mjs'
import { considerWish } from './identity.mjs'

function perishable(j,p){
  const w=j.w,q=p.project
  const bad=p.bag.filter(it=>it.end&&it.end<=w.tick)
  if(bad.length){
    p.bag=p.bag.filter(it=>!it.end||it.end>w.tick)
    const used=q&&bad.some(l=>l.key===q.key||recipes[q.key].inputs.includes(l.key))
    if(q?.phase==='sale'&&!bagHas(p,q.key))p.project=null
    if(q?.phase==='work'&&!q.labor&&missing(p,recipes[q.key]).length)q.phase='parts'
    const e=j.emit('lost',[p.id],p.place,name(w,p.id)+'清理了口袋',bad.map(it=>items[it.key].name).join('、')+'放得太久了。','保鲜时间已过。',used?'下次先用快过期的。':'腾出了一点地方。',{prev:[used&&q.last],item:bad[0].key,weight:used?4:1})
    if(used)q.last=e.id
  }
}
function breakfast(j,p){
  const w=j.w,q=p.project,g=recipes[q?.key],hero=name(w,p.id)
  const edible=p.bag.filter(it=>items[it.key].food&&!g?.inputs.includes(it.key))
    .sort((a,b)=>a.end-b.end)
  let lot=edible[0],meal,free=false,cost=0
  if(lot){p.bag.splice(p.bag.indexOf(lot),1);meal=items[lot.key]}
  else if(p.coins>=3){p.coins-=3;cost=3;meal=items.loaf}
  else {free=true;meal=items.drink}
  const own=!lot?.parcel&&q?.phase==='sale'&&q.key===meal.id
  adjust(p,{food:free?30:meal.food,rest:6,pride:own?5:0})
  move(p,lot?p.place:free?'home':'square','eat',free?'在邻里饭桌喝茶':'吃'+meal.name,own?'等不及出摊了，给自己留一份。':p.options[0].why)
  const e=j.emit('eat',[p.id],p.place,hero+(free?'去邻里饭桌坐了坐':'吃了'+meal.name),free?'大家给晚到的人留了一份。':lot?'从口袋里挑了最早要过期的一份。':'在街口花三枚贝币买了面包。',p.why,'饱腹回到 '+p.n.food+'。',{item:meal.id,weight:own?4:1,prev:[lot?.parcel,own&&q?.last]})
  taste(w,p,lot,e)
  if(own)p.project=null
}
function routine(j,p,act){
  const w=j.w,c=cast[p.id],who=name(w,p.id),a=act.id
  switch(a){
    case 'sleep':{
      const just=p.action!=='sleep'
      move(p,p.id?c.base:'home',a,'睡着了')
      adjust(p,{rest:7,safe:1})
      if(just)j.emit('sleep',[p.id],p.place,who+'睡下了','把手边的东西收好，留到明天。',p.why,'休息时慢慢恢复精力。')
      return
    }
    case 'rest':move(p,p.place,'rest','找了个安静的角落歇脚');adjust(p,{rest:29});return
    case 'laneFair':{
      const a=w.street.current
      move(p,a.place,'laneFair','逛'+a.title,act.why)
      adjust(p,{social:13,pride:p.focus===a.field?6:2,rest:-1})
      return
    }
    case 'wait':return wander(j,p)
    case 'eat':return breakfast(j,p)
    case 'secure':{
      const poor=p.coins<6
      p.coins+=poor?7:-2
      adjust(p,{safe:poor?21:36,rest:poor?-3:-1})
      move(p,poor?'square':c.base,'secure',poor?'替摊主搬货':'修补住处')
      j.emit('secure',[p.id],p.place,who+(poor?'接了趟搬货的活':'补齐了家里的用度'),poor?'把货箱送到摊位。':'擦擦桌子，也把旧窗闩修好了。',p.why,poor?'挣了七枚贝币。':'花了两枚贝币，安稳感回升。')
      return
    }
    case 'practice':{
      const f=p.focus,k=vocations[f]
      const h=w.estates?.houses[p.id]
      const local=h?.stage&&h.field===f&&(!station(w,k.place).open||rand(w,'in-studio',p.id)<.64)
      move(p,local?c.base:station(w,k.place).open?k.place:c.base,'practice',(local?'在家':'')+'练习'+k.skill)
      adjust(p,{pride:16,rest:-1});p.worked++
      if(p.skills[f]<(local?66:50))p.skills[f]++
      j.emit('practice',[p.id],p.place,who+'练了会儿'+k.skill,local?'把家里的工具取下来，再试一遍。':'先拿草稿试一遍。',p.why,'下次动手就更有把握。',{field:f,prev:[local&&h.tools]})
      return
    }
    case 'home':{
      // A trade may already have used this resident's money or last free shelf this turn.
      if(p.coins<16||!canFurnish(w,p)){
        move(p,c.base,'rest','重新量了量屋里的位置','成交后再看，还是先把钱和位置留出来。')
        adjust(p,{rest:8})
        return
      }
      const opts=homes.filter(k=>!p.books.some(t=>t.title===k))
      const title=pick(w,opts.length?opts:homes,'home',p.id)
      const existing=[p.stored,p.books].find(l=>l?.some(b=>b.title===title))
      if(existing){
        const [b]=existing.splice(existing.findIndex(b=>b.title===title),1)
        decorate(p,b,w.day);adjust(p,{safe:11,pride:8})
        move(p,c.base,'home','重新摆好'+title)
        j.emit('home',[p.id],c.base,who+'重新摆好了'+title,existing===p.stored?'想起之前收起来的那一件，又搬出来了。':'擦了擦灰，换个位置看着也新鲜。',p.why,'这回没花钱。',{prev:[b.id],weight:3})
        return
      }
      const souvenir={at:w.at,day:w.day,title,id:w.eid+1}
      decorate(p,souvenir);p.coins-=12;adjust(p,{safe:18,pride:6})
      move(p,c.base,'home','摆好'+title)
      j.emit('home',[p.id],c.base,who+'添了'+title,'花了十二枚贝币，把它放到最顺眼的角落。',p.why,'住处多了一点自己的样子。',{weight:4})
      return
    }
    case 'start':return start(j,p)
    case 'gather':return collect(j,p)
    case 'work':return book(j,p)
    case 'sell':return sell(j,p)
    case 'revisit':return revisit(j,p,act)
    case 'offer':return invite(j,p)
    case 'help':case 'talk':return chat(j,p,act)
    case 'project':return contribute(j,p)
    default:throw new Error('unresolved decision '+a)
  }
}
function announcement(j){
  const w=j.w,t=w.community
  t.eid=j.emit('request',[],t.place,t.name+'招募街坊','这次要做的是'+t.prize+'。','想'+t.goal+'。','三天内凑齐八位帮手。',{field:t.field,weight:3}).id
}
export function begin(options={},sink={}){
  const w=createTown(options),j=new Journal(w,sink)
  j.emit('change',[0],'home',w.name+'在月牙巷安了家',luggage[w.keepsake].story,'刚到小镇。','和另外十一位街坊一起过日子。',{weight:3,item:luggage[w.keepsake].item})
  initCircle(w,options.circle===true)
  // Fixed rehearsal scripts remain reproducible until someone opens this frontier.
  w.edition=options.edition===3?3:4
  // Keep the low-level replay API stable for the published seed books.
  // Interactive towns opt in at creation. Absence in a pre-feature save
  // means migrate it, while false explicitly keeps the old scoring rules.
  if(options.pencil)unfold(w)
  else if(w.edition===4)w.pencil=false
  if(options.frontier){tideBox(w);establish(w)}
  announcement(j);openWeek(j);initCrossroads(w)
  for(const p of w.people)if(sleepTime(w,p)){p.action='sleep';p.doing='睡着了';p.why='到了休息的时间。'}
  j.capture()
  return j
}
export function step(j){
  const w=j.w
  // Also covers old direct simulation snapshots with no service attached.
  if(w.tidings&&w.pencil===undefined)unfold(w)
  w.at+=TICK;w.tick++;w.busy={}
  if(w.date!==today(w)){newDay(w);w.bonusRain=w.sky==='rain'}
  if(w.linkedSky?.until<w.at){
    if(w.skySource==='窗外同步'){w.sky=scheduleSky(w);w.skySource='小镇'}
    delete w.linkedSky
  }
  if(w.tick>w.community.until){noticeBoard(w);announcement(j)}
  if(period(w)===6)w.weatherId=j.emit('weather',[],'post','早班来信 · '+skyNames[w.sky],w.season+'日的第一个早班到了。','天亮了，邮局挂出天气牌。','原料货架已经补齐。',{prev:[w.weatherId]}).id
  expireOrders(j)
  if([7,11.5,16].includes(period(w)))placeOrder(j)
  checkPost(j)
  if(!w.markets)openWeek(j)
  visitMarket(j)
  if(w.tidings&&!w.estates)establish(w)
  const bids=estateBids(w)
  const next=[]
  for(const p of w.people){
    perishable(j,p)
    if(p.action==='sleep')adjust(p,{food:w.tick%2?-1:0})
    else adjust(p,{food:-3,rest:-2,safe:-1-(w.sky==='wind'&&w.tick%5===0?1:0),social:-2,pride:-2})
    if(p.project&&w.tick-p.project.start>=50){
      const g=recipes[p.project.key]
      j.emit('miss',[p.id],p.place,g.name+'的订单过期了',name(w,p.id)+'把还没用的材料收进了口袋。','已经等过了一整天。','先换件手头有材料的事。',{prev:[p.project.last],weight:4,field:g.field})
      p.project=null;adjust(p,{pride:-9})
    }
    p.options=consider(w,p,bids.get(p.id))
    next.push(p.options[0])
  }
  if(bids.size)agree(w,next)
  const fixed=settle(j,next)
  rendezvous(j,next,fixed)
  settleOuting(j,next,fixed)
  settleYard(j,next,fixed)
  // Everyone chooses before anyone acts. Waiting gets priority, then the seeded draw breaks ties.
  const order=w.people.map(p=>({p,value:(p.project?.wait||0)*2+rand(w,'queue',p.id)})).sort((x,y)=>y.value-x.value)
  for(const {p} of order)if(!fixed.has(p.id))routine(j,p,next[p.id])
  closingTime(j)
  streetStep(j)
  fieldStep(j)
  plantStep(j)
  shopStep(j)
  nightStep(j)
  cornerStep(j)
  tideStep(j,shift)
  takeTurn(j)
  finishImpressions(j)
  showWork(j)
  speakPencil(j)
  yardsStep(j)
  if(!sleepTime(w,w.people[0]))considerWish(j)
  j.capture()
  return w
}
export function advance(j,ticks){
  check(Number.isInteger(ticks)&&ticks>=0&&ticks<=48*370,'推进的步数超出范围。')
  for(let n=0;n<ticks;n++)step(j)
  return j
}
export function audit(w){
  const fail=[]
  for(const p of w.people){
    const a=p.id
    if(p.coins<0||!Number.isInteger(p.coins))fail.push('coins '+a)
    if(p.bag.some(it=>!items[it.key]||it.end&&it.end<=w.tick))fail.push('bag '+a)
    if(p.books.length>8||p.stored?.length>12)fail.push('room '+a)
    if(p.study?.now.due&&!w.promises.some(r=>r.a===a&&r.lesson&&r.due===p.study.now.due))fail.push('lesson '+a)
    if(p.bag.length>20)fail.push('overflow '+a)
    for(const [k,n] of Object.entries({...p.n,...p.skills}))if(!Number.isInteger(n)||n<0||n>100)fail.push('bounds '+a+' '+k)
    if(!places[p.place])fail.push('place '+a)
    if(p.project?.phase==='sale'&&!bagHas(p,p.project.key))fail.push('phantom '+a)
  }
  const slots=w.promises.flatMap(b=>[b.a,b.b])
  if(new Set(slots).size!==slots.length)fail.push('double booking')
  for(const [place,list] of Object.entries(w.busy))if(list.length>station(w,place).slots)fail.push('capacity '+place)
  if(Object.values(w.ties).some(t=>t.value<-100||t.value>100))fail.push('bond')
  if(Object.values(w.stock).some(t=>t<0))fail.push('empty shelves')
  verifyCircle(w,fail)
  auditWindows(w,fail)
  auditFlights(w,fail)
  auditPlots(w,fail)
  auditCorners(w,fail)
  auditBox(w,fail)
  checkRoles(w,fail)
  checkPencil(w,fail)
  checkHands(w,fail)
  checkYard(w,fail)
  verifyStreet(w,fail)
  return auditPort(w,fail)
}
