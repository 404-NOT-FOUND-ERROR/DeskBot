import {pickPastime,findCoauthor,takeSeat,tableOf,sceneLine,collectStep} from './corners.mjs'
import {available,feeling} from './kinship.mjs'
import { time,TICK,clamp,cap } from '../common.mjs'
import { cast,places,gatherings,vocations,recipes } from './catalog.mjs'
import {finishLesson} from './notebook.mjs'
import { mark } from './identity.mjs'
import { move } from './work.mjs'
import { partner,booked } from './plan.mjs'
import { name,adjust,pick,period,score,shift,station,rand,bond,activeOrders } from './world.mjs'

function common(w,p,q){
  const f=[p.focus,q.focus,p.penchant??cast[p.id].field,q.penchant??cast[q.id].field]
  return f.find(x=>f.indexOf(x)!==f.lastIndexOf(x))||p.focus
}
export function chat(j,p,plan){
  const w=j.w,a=p.id,me=name(w,a),work=plan.id==='help'
  const candidates=w.people.filter(t=>t.id!==a&&available(w,t.id)&&t.action!=='sleep'&&t.lastCoop<w.tick)
  const mend=candidates.filter(t=>score(w,a,t.id)<-8)
  const friend=partner(w,p,mend.length&&p.n.social<48?mend:candidates,work&&w.circle?.on?'help':'chat')
  if(!friend){move(p,'home','rest','喝一口热水','朋友们暂时都在忙。');adjust(p,{rest:12,social:3});return}
  const b=friend.id,them=name(w,b),other=bond(w,a,b)
  const previous=other.eid
  const awkward=other.value<=-8&&!work
  const f=common(w,p,friend)
  const type=work?'help':awkward?'repair':'talk'
  const d=shift(w,a,b,work?2:awkward?10:3,type)
  const subject=work?pick(w,['搬了两只木箱','补好一条桌腿','把货单按街道排好','把雨棚的绳结系紧'],'job',a):
    awkward?'把之前的误会说开了':pick(w,['聊起'+vocations[f].skill+'里的小窍门','一起认了认天边的云','在台阶上分了两口茶','说好了下回再一起逛集市','交换了最近在做的东西的草图'],'talk',a,b)
  adjust(p,{social:work?9:31,pride:work?7:1});adjust(friend,{social:work?5:9})
  p.lastCoop=w.tick;friend.lastCoop=w.tick
  if(work){p.coins+=3;p.visits++;adjust(p,{rest:-3})}else p.chats++
  move(p,friend.place,type,work?'帮'+them+'搭把手':'和'+them+(awkward?'和好':'闲聊'))
  const e=j.emit(type,[a,b],p.place,me+(work?'帮':'和')+them+subject,
    awkward?them+'听完，往旁边挪了挪，给'+me+'留出个位置。':work?'顺道还能挣三枚贝币。':'手上的事先放一放，坐下来聊一会儿。',
    p.why,awkward?'关系缓和了一点。':work?'手头又宽裕了一点。':'两个人都轻松了一点。',{prev:[previous],field:f,bond:d,weight:awkward?6:work?2:1})
  if(awkward)mark(w,e,'social',a? a:b)
}
export function invite(j,p){
  const w=j.w,a=p.id
  if(booked(w,a))return chat(j,p,{id:'talk'})
  const pool=w.people.filter(t=>t.id!==a&&!booked(w,t.id)&&t.action!=='sleep'&&w.tick-t.lastCoop>1&&t.visits<3)
  const friend=findCoauthor(w,p,pool)||partner(w,p,pool,'ask')
  if(!friend)return chat(j,p,{id:'talk'})
  const b=friend.id,other=bond(w,a,b)
  const recent=[...(p.recentDates||[]),...(friend.recentDates||[]),...(other.dates||[])]
  const fresh=gatherings.filter(([title])=>!recent.includes(title))
  const due=w.tick+Math.max(1,Math.min(Math.floor((21.5-period(w))*2),2+Math.floor(rand(w,'later',a)*6)))
  const draft=pickPastime(w,p,friend,due)
  const [verb,place]=draft?[draft.verb,draft.place]:pick(w,fresh.length?fresh:gatherings.filter(([title])=>!other.dates?.includes(title)),'when',a,b)
  cap(p.recentDates??=[],verb,3);cap(friend.recentDates??=[],verb,3);cap(other.dates??=[],verb,4)
  const hm=time(w.at+(due-w.tick)*TICK,w.tz),f=draft?.f||common(w,p,friend)
  const d=shift(w,a,b,1,'offer')
  move(p,friend.place,'offer','约'+name(w,b)+'见面')
  adjust(p,{social:6});p.visits++;p.lastCoop=w.tick
  const e=j.emit('offer',[a,b],friend.place,name(w,a)+'约'+name(w,b)+' '+hm+' 见',name(w,a)+'想一起'+verb+'。',draft?.why||p.why,'见面地点是'+places[place].name+'。',{field:f,prev:[other.eid,draft?.q.last,draft?.q.cause,draft?.q.via],bond:d,weight:3})
  if(draft)takeSeat(w,draft,a,e)
  w.promises.push({id:e.id,a,b,due,place,verb,f,...(draft?{corner:draft.q.id}:{}),at:w.at+(due-w.tick)*TICK})
}
// Simultaneous intentions, then a single resolution: being invited does not teleport the guest.
export function settle(j,decisions){
  const w=j.w,engaged=new Set()
  for(const t of w.promises.filter(a=>a.due<=w.tick)){
    const {a,b,place,verb,f}=t,p=w.people[a],q=w.people[b],me=name(w,a),them=name(w,b)
    const pa=decisions[a].id==='meet',pb=decisions[b].id==='meet'
    const open=station(w,place).open
    const met=pa&&pb&&open,prev=bond(w,a,b).eid
    const d=shift(w,a,b,met?9:w.circle?.on?(!open?0:!pa&&!pb?-1:-7):open?-9:-2,met?'meet':'miss')
    d.closed=!open
    d.arrived=[pa,pb]
    if(pa)engaged.add(a)
    if(pb)engaged.add(b)
    const s=pa?b:a
    const missed=!open?places[place].name+station(w,place).why+'。':!pa&&!pb?'两边的时间都撞车了。':name(w,s)+'得先去'+decisions[s].title+'，赶不上了。'
    const shared=tableOf(w,t),scene=met&&shared?sceneLine(w,shared):null
    const title=met?me+'和'+them+'一起'+verb:me+'和'+them+'没碰上面'
    const why=scene?scene.why:met?'两个人都记得约定，手里的活儿也能往后放放。':missed
    for(const [u,v,here] of [[p,b,pa],[q,a,pb]]){
      if(here)move(u,place,met?'meet':'miss',met?'和'+name(w,v)+verb:'等'+name(w,v),why)
      u.lastCoop=w.tick
      if(met){adjust(u,{social:38,pride:10});u.total.kept++;u.skills[f]=clamp(u.skills[f]+1)}
      else{adjust(u,{social:here?-8:-4});u.total.missed++}
    }
    const e=j.emit(met?'meet':'miss',[a,b],place,title,scene?scene.story:met?'到了说好的地方，正好都在。':'约好要'+verb+'，今天没能做成。',why,
      scene?scene.impact:met?'两个人都学会了一点'+vocations[f].skill+'。':!open?'改天再来。':'这件事会影响下一次约谁。',{field:f,scenelet:scene?.part,prev:[t.id,prev,shared?.visits.at(-1)?.id,!open&&w.weatherId,!pa&&p.project?.last,!pb&&q.project?.last],bond:d,weight:met?6:8})
    if(shared)collectStep(w,shared,e,met)
    if(t.lesson)finishLesson(j,t,e,met)
    mark(w,e,met?'social':'failure',a===0?b:a)
  }
  w.promises=w.promises.filter(t=>t.due>w.tick)
  return engaged
}
export function contribute(j,p){
  const w=j.w,t=w.community
  if(!activeOrders(w))return chat(j,p,{id:'talk'})
  const a=p.id,other=t.helpers.at(-1),prev=t.last||t.eid
  const d=other!==undefined?shift(w,a,other,5,'project'):null
  t.helpers.push(a);p.helped++;p.total.contributed++;p.skills[t.field]=clamp(p.skills[t.field]+1)
  adjust(p,{rest:-2,social:18,pride:14})
  move(p,t.place,'project',t.verb)
  const e=j.emit('project',d?[a,other]:[a],t.place,name(w,a)+'来帮忙'+t.verb,'大家在为'+t.name+'做准备。',p.why,
    '已有 '+t.helpers.length+' / '+t.target+' 位街坊参与。',{bond:d,prev:[prev],field:t.field,weight:4})
  t.last=e.id;mark(w,e,'social',a?a:other)
  if(t.helpers.length>=t.target){
    t.done=true
    w.improvement={place:t.place,until:t.until,source:t.name}
    for(const i of t.helpers){adjust(w.people[i],{pride:18,social:13});w.people[i].coins+=3}
    const e2=j.emit('festival',[...t.helpers],t.place,t.name+'开张了',t.prize+'终于做好了。','八位街坊一起出力，'+t.goal+'。',places[t.place].name+'多出一个工位，直到这轮活动结束。',{field:t.field,weight:8,prev:[e.id,t.eid]})
    cap(w.completed,{id:e2.id,name:t.name,prize:t.prize,day:w.day,helpers:t.helpers},16)
    mark(w,e2,'social')
  }
}


// Returning a kindness takes a time slot. It has no price and generates
// no goods, unlike a paid errand or the transfer of a finished product.
const favors=[
  '画了一张清楚的分拣图','把午后要用的纸袋按大小叠好','挑出还能用的几截旧绳','把挡路的花盆搬进阴凉处',
  '记下明天日头最好的时辰','替门口的包裹抄好了去向','把松动的凳脚紧了一遍','把沉甸甸的筐搬过门槛',
  '帮着招呼了一阵客人','把篮底的碎叶扫干净','把货单从头到尾又点了一次','把吱呀响的门轴调顺了'
]
export function revisit(j,p,act){
  const w=j.w,a=p.id,b=act.other,friend=w.people[b]
  const mine=feeling(w,a,b),theirs=feeling(w,b,a)
  const note=[mine?.owe,mine?.regret,mine?.grudge].find(t=>t?.id===act.cause)
  if(!note||!friend||!available(w,b)||friend.action==='sleep'||friend.lastCoop>=w.tick||
       p.lastCoop>=w.tick||booked(w,a)||friend.n.food<22||friend.n.rest<18){
    p.options[0]={id:'rest',k:'rest',title:'稍后再来',why:'两个人还没碰上合适的时间，晚点再说。',value:45}
    adjust(p,{rest:10})
    move(p,p.place,'rest','在路边歇一歇');return
  }
  const me=name(w,a),peer=name(w,b),repair=act.repair,shared=common(w,p,friend)
  const type=repair?'repair':'thanks',prev=bond(w,a,b).eid,queue=note.type==='compete'
  const title=repair?queue?me+'和'+peer+'商量下次轮流用工位':me+'找'+peer+'补了一句抱歉':
    me+'回头帮了'+peer+'一个忙'
  const story=repair?queue?'上回在门边等得着急，这次先各自说了说要用多久。':
    peer+'听见了那句“上回让你等了”，把旁边的椅子拉近了一点。':
    me+favors[a]+'。'+peer+'这回可以早一点歇手了。'
  const impact=repair?'下次再约，仍然要看两人能不能按时到。':'没收工钱，'+peer+'省了一点力气。'
  const d=shift(w,a,b,repair?6:4,type)
  move(p,friend.place,type,act.title,act.why)
  adjust(p,{social:repair?23:14,pride:repair?4:6,rest:repair?0:-2})
  adjust(friend,{social:repair?15:12,rest:repair?1:7})
  p.lastCoop=w.tick;friend.lastCoop=w.tick;p.lastCall=w.tick;p.chats++
  const e=j.emit(type,[a,b],p.place,title,story,act.why,impact,{prev:[note.id,prev,theirs?.grudge?.id],field:shared,bond:d,weight:5})
  mark(w,e,'social',a===0?b:a)
}
