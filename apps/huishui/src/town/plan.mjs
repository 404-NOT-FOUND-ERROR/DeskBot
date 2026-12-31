import {roleBid,receipts} from './role-choices.mjs'
import {pencilPick,pencilBid} from './pencil.mjs'
import {weigh,contactBias} from './influence.mjs'
import {appetite} from './homelife.mjs'
import {objects as artifacts} from '../../web/port/omens.js'
import {pendingDesign} from './showcases.mjs'
import {inclination,makeAmends,available} from './kinship.mjs'
import {outingOption} from './expeditions.mjs'
import {invitation} from './crossroads.mjs'
import {effort} from './tide.mjs'
import {knack,canFurnish} from './notebook.mjs'
import {forSaturday} from './partners.mjs'
import {weekendIntent} from './market.mjs'
import { cast, places, items, goods, recipes, specialty, fields, vocations } from './catalog.mjs'
import { name, feel, station, pick, period, rand, activeOrders, score, missing, district, sleepTime, bagHas } from './world.mjs'

const priority=(t,x)=>Math.round(t+x)
export function selectProject(w,p){
  const c=cast[p.id],self=!c.id, target=p.idea&&p.idea.until>=w.tick?p.idea:null
  const existing=w.identity.collection, a=w.identity.progress
  const letter=pendingDesign(w,p),bid=roleBid(w,p)
  const page=pencilBid(w,p,bid)
  const list=goods.map(g=>{
    const f=g.field,field=vocations[f],current=p.skills[f],familiar=specialty[p.id].includes(g.id)
    const chance=rand(w,'pick hobby',g.id,c.id)*(14+c.curious*.23)
    const recent=p.prev.slice(-4).filter(key=>key===g.id).length
    const order=w.orders.find(t=>t.key===g.id&&t.claim===null&&t.from!==p.id&&t.expiry>w.tick+5)
    const want=target?.field===f
    const familiarField=(p.penchant??c.field)===f
    // The thing brought from home is a head start. Once actual days of
    // practice exist, let them compete for attention on their own merits.
    const fondness=self&&w.edition===4&&w.tidings?Math.max(2,11-(w.day-1)*2):Math.max(4,11-Math.max(0,w.day-14)*.5)
    const bonus=(!self?Number(familiar)*21:0)+(familiarField?(self?fondness:13):0)
    const newForm=self&&existing.length>1&&!existing.includes(field.look)?4:0
    const pressure=activeOrders(w)&&f===w.community.field?5:0
    const season=(w.sky==='rain'&&f==='botany'||w.sky==='stars'&&f==='sky'||w.sky==='feast'&&f==='baker'||w.sky==='wind'&&f==='maker')?7:0
    const suit=w.region!=='harbor'&&district(w).field===f?7:0
    const ready=g.inputs.length-missing(p,g).length
    const cost=(!station(w,g.place).open?5:0)+(g.id==='chart'&&period(w)<15?15:0)+
      (g.place==='dock'&&w.sky==='wind'?27:0)+missing(p,g).filter(i=>!w.stock[i]).length*7
    const curiosity=(100-current)*c.curious/800
    const fair=w.markets?.current
    const stall=fair&&!fair.reserve&&!fair.outcome&&fair.due>w.tick&&fair.due-w.tick<=50&&fair.field===f&&[0,fair.friend].includes(p.id)
    const share=stall&&forSaturday(w,fair,p,g)
    const districtCraft=f===w.policy?.craft?6:0
    const signature=knack(p,w.day,g)
    const spark=effort(w,p,g)
    const travel=p.fieldIdea?.field===f&&p.fieldIdea.until>=w.tick?p.fieldIdea:null
    const keepsake=p.brought?.field===f&&p.brought.until>=w.tick?p.brought:null
    const drawing=letter?.field===f&&letter
    const invitation=w.estates?.houses[p.id]?.invite
    const table=invitation?.field===f&&w.tick<=invitation.until&&!invitation.work&&invitation
    const roleWeight=bid?.key===g.id&&!stall&&!order&&!share&&!table&&!drawing?bid.add:0
    const memoryWeight=keepsake?12:0,inviteWeight=(want?70:0)+(target?.recipe===g.id?66:0)
    const value=roleWeight+appetite(w,p,g)+memoryWeight+(drawing?11+Math.min(9,Math.floor((w.tick-letter.seen.tick)/5)):0)+(travel?16:0)+(spark?.value||0)+chance+districtCraft+signature+bonus+(stall?17:0)+(share?15:0)+(order?18+c.warmth*.09+score(w,c.id,order.from)*.13:0)+inviteWeight+p.spark[f]*.65+pressure+season+suit+ready*3-cost+newForm+curiosity+Math.min(8,current/7)-recent*11
    const why=share?'我和'+name(w,p.id?0:fair.friend)+'都做过'+g.name+'。周六想让大家也看看。':stall?'周六要开'+fair.title+'，想留下一份。':order?name(w,order.from)+'在白帆邮局留了委托。':want?target.source+'让它惦记上了。':p.inspiration?.f===f&&p.inspiration.end>=w.tick?'最近收到的消息让它想试试'+field.skill+'。':
      table?'上回去'+name(w,table.who)+'那儿做客，回来也想试试'+g.name+'。':drawing?'想把'+g.name+'的样子画进「'+drawing.title+'」的回信。':keepsake?'之前做的'+artifacts[keepsake.k].work+'让我想到了'+g.name+'。':travel?'从郊游手记里想到一个新做法，想把它试在'+g.name+'上。':spark?spark.why:districtCraft?'最近镇上流行'+field.skill+'。':signature>=12?'这段时间想把'+g.name+'做出自己的味道。':newForm?'想试试衣橱里还没有的样子。':pressure?'镇上在筹备'+w.community.name+'。':ready?'手里正好有'+g.inputs.filter(k=>bagHas(p,k)).map(k=>items[k].name).join('、')+'。':
        season?'今天的天色很适合'+field.skill+'。':familiar?'手边熟悉的活儿，正好再试一次。':familiarField?'最惦记的是'+field.skill+'，再做一次看看。':'想给自己添一点新本事。'
    const prev=[share&&fair.id,share&&fair.shared.returned,drawing?.read,keepsake?.id,table?.id,travel?.id,spark?.prev,stall&&fair.id,order?.id,want&&target.id,p.inspiration?.f===f&&p.inspiration.end>=w.tick&&p.inspiration.eid,pressure&&w.community.eid,season&&w.weatherId]
    return {key:g.id,value,why,prev,order,...(drawing&&{letter:drawing.read,letterDay:drawing.seen.day}),...(inviteWeight&&{inviteWeight}),...(memoryWeight&&{memoryWeight}),...(roleWeight&&{roleWeight})}
  })
  if(page&&!letter){
    const fair=w.markets?.current,visit=w.estates?.houses[p.id]?.invite
    const waiting=fair&&!fair.reserve&&!fair.outcome&&fair.due>=w.tick&&fair.due-w.tick<=50&&[0,fair.friend].includes(p.id)
    const usual=list.reduce((a,b)=>a.value>=b.value?a:b)
    const option=list.find(a=>a.key===page.key)
    if(option&&!option.order&&!usual.order&&!waiting&&!(visit&&!visit.work&&visit.until>=w.tick)&&workable(w,recipes[option.key])){
      option.pencilWeight=page.add
      option.value+=page.add
    }
  }
  const top=receipts(w,p,weigh(w,p,list),list,bid)
  pencilPick(w,p,top,page)
  return top
}
export const workable=(w,g)=>station(w,g.place).open&&(g.id!=='chart'||w.sky!=='cloud'&&(period(w)>=18||w.sky==='stars'))
export const booked=(w,id)=>w.promises.find(a=>a.a===id||a.b===id)
export function consider(w,p,bid){
  const c=cast[p.id],n=p.n,q=p.project,g=recipes[q?.key],s=station(w,'square')
  const booking=booked(w,p.id),plans=[],h=period(w),sleep=sleepTime(w,p)
  const urge=Object.fromEntries(feel(p).map(e=>[e.k,e.u]))
  const add=(id,title,value,why,k,details)=>plans.push({id,title,value:Math.round(value),why,k,...details})
  const r=key=>rand(w,'plan',p.id,key)
  const market=weekendIntent(w,p)
  if(market)plans.push(market)
  if(!market&&!sleep&&!booking){
    if(bid)plans.push(bid)
    const excursion=outingOption(w,p)
    if(excursion)plans.push(excursion)
    const returnVisit=makeAmends(w,p)
    if(returnVisit)plans.push(returnVisit)
    const fair=invitation(w,p)
    if(fair)plans.push(fair)
  }
  if(sleep)add('sleep','睡觉',n.food<13?82:160,'到了习惯睡觉的时间。','rest')
  const pFood=n.food<=24?156:n.food<44?urgent(urge.food,20):urge.food-20
  const pRest=n.rest<=16?145:n.rest<34?urgent(urge.rest,18):urge.rest-21
  if(n.food<68)add('eat','填饱肚子',pFood,'饱腹还剩 '+n.food+'，再忙下去会饿。','food')
  if(n.rest<61)add('rest','歇一歇',pRest,'忙了半天，精力只剩 '+n.rest+'。','rest')
  if(n.safe<72)add('secure',p.coins<5?'赚点贝币':'收拾住处',(n.safe<=23?122:urge.safe+9+r('safe')*8),'家里的日用品该补了。','safe')
  if(p.coins<6&&!plans.some(x=>x.id==='secure'))add('secure','赚点贝币',86,'只剩 '+p.coins+' 枚贝币，先替集市搬一趟货。','safe')
  if(booking&&booking.due<=w.tick){
    const target=booking.a===p.id?booking.b:booking.a
    const cost=['rain','snow'].includes(w.sky)&&['dock','square','garden'].includes(booking.place)?22:0
    const special=!!g&&q.phase==='work'&&q.wait>0
    const urgency=89+c.warmth*.26+score(w,p.id,target)*.2-cost-(special?19:0)+r('meeting')*14
    add('meet','赴约',urgency,'约好了和'+name(w,target)+booking.verb+'。','social')
  }
  if(!sleep&&h>=6&&h<21&&!booking&&p.visits<2&&w.tick-p.lastCoop>=7&&n.social<69)
    add('offer','约个朋友',urge.social*.83+20+r('offer')*15,'想找个可以一起做事的街坊。','social')
  if(!sleep&&n.social<57&&p.chats<3)add('talk','找人聊聊',urge.social*.8+18+r('talk')*13,'今天还想多听一点别人的近况。','social')
  if(activeOrders(w)&&!w.community.helpers.includes(p.id)&&station(w,w.community.place).open&&p.helped===0&&r('join')<.065+(p.focus===w.community.field?.06:0)){
    add('project','参加'+w.community.name,34+urge.social*.35+c.warmth*.18+(w.community.field===p.focus?12:0)+r('civic')*17,
      '还差 '+(w.community.target-w.community.helpers.length)+' 个人搭把手。','social')
  }
  const pursuit=32+c.drive*.21+urge.pride*.27+r('work')*10
  const allowance=1+Number(rand(w,'extra',p.id,Math.floor(w.tick/48))<.5||p.coins<9||p.idea&&p.idea.until>w.tick)
  if(!q&&p.made<allowance&&h>=5.5&&h<19.5&&w.tick-p.lastStart>=3)add('start','挑件作品',pursuit,'今天还有时间，想亲手完成一件东西。','pride')
  if(q){
    const deadline=Number(w.tick>=q.by-3)*13
    if(q.phase==='parts'){
      const parts=missing(p,g)
      add('gather','为'+g.name+'备料',pursuit+deadline+8,parts.length?'还缺'+parts.map(k=>items[k].name).join('、')+'。':'材料齐了，准备动手。','pride')
    }
    if(q.phase==='work'&&workable(w,g)){
      const close=h>=places[g.place].close-1?16:0
      add('work',q.rework?'返工'+g.name:'做'+g.name,pursuit+8+q.wait*7+close+deadline+(q.rework?9:0),
        close?'快打烊了，要赶在关门前用上'+places[g.place].machine+'。':q.rework?g.fix+'，或许就能做好。':'已经备齐材料，'+places[g.place].name+'还开着。','pride')
    }
    if(q.phase==='sale'&&(s.open||w.tick-q.done>=6||n.food<40&&g.food)){
      add('sell','把'+g.name+'送出去',pursuit+15+(p.coins<7?20:0)+(g.life?10:0),
        g.life?'有保鲜期限，趁新鲜送出去。':'作品完成了，该去找买主了。','safe')
    }
  }
  if(!sleep&&n.pride<68&&p.worked<3)add('practice','练练'+vocations[p.focus].skill,urge.pride*.5+23+r('practice')*10,'想把不太顺手的地方单独练一遍。','pride')
  if(!sleep&&p.coins>21&&canFurnish(w,p)&&p.made>=1)add('home',p.books.length<8?'添置家具':'重新布置屋子',38+r('books')*30,'手头宽裕了一点，想让住处更像自己。','safe')
  if(!sleep&&p.visits<2&&p.coins<25&&h>=7&&h<20)add('help','帮个小忙',33+c.warmth*.1+r('help')*9,'附近有临时零工，顺路捎一趟货。','social')
  let why='暂时没有急事，坐着看看河水。'
  if(q?.phase==='work'&&!workable(w,g))why=(g.id==='chart'&&w.sky==='cloud'?'云层挡住了星星':g.id==='chart'&&h<18?'天还没黑':places[g.place].name+station(w,g.place).why)+'，晚点再做'+g.name+'。'
  else if(q?.phase==='sale'&&!s.open)why='集市收摊了，等下一次开门。'
  add('wait','等一等',28,why,'rest')
  return plans.sort((a,b)=>b.value-a.value).slice(0,4)
}
const urgent=(x,y)=>Math.min(125,x+y)
export function partner(w,p,pool,key){
  const active=w.circle?.on
  if(active)pool=pool.filter(t=>available(w,t.id))
  if(!pool.length)return null
  return pool.map(t=>({p:t,score:rand(w,'partner',p.id,t.id,key)*74+score(w,p.id,t.id)*(active?.23:.39)+inclination(w,p.id,t.id,key)+
    contactBias(w,p.id,t.id)+(p.focus===t.focus?9:0)+(p.place===t.place?11:0)+(cast[p.id].base===cast[t.id].base?3:0)+
    (t.n.social<40?6:0)})).sort((a,b)=>b.score-a.score)[0].p
}
