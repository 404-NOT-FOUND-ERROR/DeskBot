import { DAY, TICK, MIN, cap, check, choose, clamp, str, time, day } from '../common.mjs'
import {cast, places, recipes, items, vocations, fields} from './catalog.mjs'
import {give,take,name,adjust,stamp,rand,bond,shift,pick,score,period,station} from './world.mjs'
import {decorate} from './notebook.mjs'
import {mark} from './identity.mjs'
import {invite,volunteer,bookPair,setAside,closeFair} from './partners.mjs'
// Market day is a date, not a required story. It competes with meals, appointments and workshop time.
export const booths={
  baker:{title:'桥头点心摊',friend:1,host:'oven',sound:'揭开第一只纸袋',object:'烤盘',doodle:'半个小月亮',signs:['只尝一口','咬过归你','热的时候吃','偷尝也算一口']},
  sky:{title:'夜航小铺',friend:4,host:'tower',sound:'展开手里的小星图',object:'镜筒',doodle:'三颗排歪的小星星',signs:['今晚抬头','借一颗星','找月亮的人']},
  botany:{title:'窗台花市',friend:3,host:'garden',sound:'给叶子洒上几点水',object:'花盆',doodle:'一对新芽',signs:['带一片绿走','发芽再付钱','春天有找零']},
  maker:{title:'一日修理铺',friend:11,host:'mill',sound:'把扳手擦得发亮',object:'小工具箱',doodle:'一枚会转的扣子',signs:['今天修点啥','再敲一下','补一补还能用']}
}
const personalize=t=>t.user?'你取的摊名':'「'+t.name+'」'
export function openWeek(j){
  const w=j.w
  w.markets??={kept:[],issues:0,latest:{},last:null}
  const z=w.markets
  const dt=new Date(stamp(w))
  let till=((6-dt.getUTCDay()+7)%7)*48+18-Math.round(period(w)*2)
  if(till<1)till+=48*7
  const p=w.people[0],mood=p.idea&&p.idea.until>=w.tick?p.idea.field:p.focus
  const regular=z.issues?((z.last?.field===mood&&rand(w,'another')<.6)?pick(w,fields.filter(k=>k!==mood),'nextMarket'):mood):(w.keepsake||'baker')
  const m=volunteer(w,regular),f=m?.field||regular
  const b=booths[f],usual=booths[regular].friend
  const a=m&&invite(w,m,regular,usual,b)
  const who=a?.who??b.friend,friend=name(w,who)
  const e=j.emit('fair',[0,who],b.host,a?.title||friend+'约'+w.name+'周六摆摊',
    a?.story||'周六早上九点，三色集市见。',a?.why||'这周的空摊位分给了'+b.title+'。',
    '先想一块招牌，开市前还得留一件成品。',{field:f,weight:a?7:5,prev:[...(a?.prev||[]),z.last?.receipt]})
  const sign=z.latest[f]?{...z.latest[f]}:null
  if(sign)sign.drawing=a?.feature||b.doodle
  z.current={issue:++z.issues,id:e.id,last:e.id,field:f,friend:who,at:w.at+till*TICK,due:w.tick+till,title:b.title,
    sign,reserve:null,outcome:null,draft:false,...(a?{shared:a.shared}:{})}
  if(a)bookPair(m,z.current,e)
}
export function nameSign(j,proposal){
  const w=j.w,t=w.markets.current
  check(!t.outcome,'这次早市已经收摊了，等下一次开张。',409)
  const text=str(proposal,14)
  check(/^[\p{Script=Han}A-Za-z0-9 ·，。！？、…「」『』~～&+\-]+$/u.test(text),'给招牌取个简短的名字，最多 14 个字。')
  check(text!==t.sign?.name||!t.sign.user,'这一块已经写好了。')
  // The text itself is local. The event body, model prompt and tool replies use a neutral reference.
  const e=j.emit('sign',[0],t.draft?'square':'home',w.name+'把你取的摊名描了一遍','字挤得太近，又换了一张纸，边上空出一点画画的地方。',
    '这是你明确留给'+t.title+'的名字。','这次出摊会带上它。',{field:t.field,prev:[t.last],weight:6})
  t.sign={id:e.id,name:text,user:true,at:w.at,drawing:t.shared?.feature||booths[t.field].doodle}
  t.last=e.id
  cap(w.markets.named??=[],t.sign,24)
  w.markets.latest[t.field]=t.sign
  mark(w,e,'input')
  return e
}
function sketch(j,t){
  const w=j.w,b=booths[t.field],p=w.people[0]
  const borrowed=!t.sign&&p.coins>=3&&score(w,0,2)>=0
  const saved=t.sign
  if(!t.sign){
    const k=pick(w,b.signs,'sign')
    if(borrowed)p.coins-=2
    t.sign={id:w.eid+1,name:k,user:false,at:w.at,drawing:t.shared?.feature||b.doodle}
  }
  t.material=saved?.user?'共同画的木牌':borrowed?'借来的旧招牌':'纸袋背面'
  const actors=borrowed?[0,2]:[0]
  const e=j.emit('sign',actors,borrowed?'square':'home',borrowed?'阿野借出一块旧木牌':w.name+'画好了摊位招牌',
    w.name+'把'+personalize(t.sign)+'写在'+t.material+'上，边上画了'+t.sign.drawing+'。',saved?'那张草图一直夹在本子里。':'摊位明天就得开张了。',
    borrowed?'花两枚贝币付了租金。':'客人远远就能看见这个记号。',{field:t.field,prev:[t.last,t.sign.id],weight:5,bond:borrowed?shift(w,0,2,4,'sign'):null})
  t.draft=true;t.last=e.id;mark(w,e,'input')
}
// Move a real lot into the stand. Its expiry and the owner's cost are preserved.
export function reserve(j,p,q,g,lot){
  const w=j.w,t=w.markets?.current
  if(!t||t.outcome||g.field!==t.field||t.reserve||![0,t.friend].includes(p.id))return false
  const until=t.due-w.tick
  if(until<0||until>52||lot.end&&lot.end<=t.due+4)return false
  const who=name(w,p.id)
  const saved=g.price-p.coins<=6||until<=20
  if(!saved||p.id&&until>26)return false
  t.reserve={lot,by:p.id,cost:q.cost}
  const e=j.emit('reserve',[p.id],booths[t.field].host,who+'给周六留了'+g.name,'收进摊位的储物箱，先不拿去卖。','这份'+g.name+'能放到开市以后。','少了一笔现钱，早市有了着落。',{field:t.field,item:g.id,prev:[t.last,q.last],weight:6})
  t.reserve.id=e.id;t.last=e.id
  if(t.shared)setAside(w,t,q,e)
  p.action='reserve';p.place=booths[t.field].host;p.doing='给早市留一份'+g.name;p.why='备好这一份，周六才有东西摆出来。'
  p.project=null
  return true
}
export function weekendIntent(w,p){
  const t=w.markets?.current
  if(!t||![0,t.friend].includes(p.id)||t.outcome||w.tick<t.due||w.tick>t.due+3)return null
  const pressure=78+(t.reserve?.by===p.id?22:0)+(w.tick-t.due)*10+(t.sign?.user?8:0)
  return {id:'fair',title:'去摆周末摊',k:'social',value:pressure,why:'答应了'+name(w,p.id?0:t.friend)+'，周六开'+t.title+'。'}
}
export function rendezvous(j,choices,fixed){
  const w=j.w,t=w.markets.current
  if(t.outcome||w.tick<t.due||w.tick>t.due+3)return
  const here=[0,t.friend].filter(i=>choices[i].id==='fair'&&!fixed.has(i))
  for(const i of here){
    const p=w.people[i],other=i?0:t.friend
    fixed.add(i)
    p.lastCoop=w.tick
    if(here.length<2){
      p.place='square';p.action='wait';p.doing='在摊前等'+name(w,other)
      p.why='摆摊需要两个人，另一位还没来。'
      if(!t.wait||t.wait.by!==i){
        const e=j.emit('fair',[i],'square',name(w,i)+'先到了摊前','把招牌扶正，给搭档留了半张凳子。',
          p.why,'最迟等到十点半。',{field:t.field,weight:4,prev:[t.last,w.people[other].last]})
        t.wait={id:e.id,by:i};t.last=e.id
      }
    }
  }
  if(here.length===2)marketDay(j)
}
export function marketDay(j,late=false){
  const w=j.w,z=w.markets,t=z.current,b=booths[t.field],h=w.people[0]
  if(!t.draft)sketch(j,t)
  const friend=name(w,t.friend),wet=w.sky==='rain',wind=w.sky==='wind'
  const origin=wet?'桥下的拱廊':wind?'背风的墙根':'喷泉边'
  const held=t.reserve
  const item=held&&recipes[held.lot.key],was=held?.by
  const owner=held?w.people[was]:null
  const attention=clamp(47+(t.sign.user?22:t.material==='纸袋背面'?0:10)+(wet?-17:wind?-12:0)+(w.sky==='feast'?20:0)+Math.floor(h.skills[t.field]*.2),15,99)
  const seen=rand(w,'public',t.id)*100<attention
  const success=!late&&seen&&!!item
  let story,impact
  if(late){
    story=t.wait?name(w,t.wait.by)+'留在摊前的半张凳子一直没等到人。':'两个人都被别的事绊住了，招牌没能挂出来。'
    impact='这周没赶上，约好下次早点碰面。';h.total.missed++
  }else if(!held){
    story=friend+'等来了'+w.name+'，储物箱却还空着。两个人改成在摊前'+b.sound+'。'
    impact='没有能卖的东西，今天只收了几个问题。';h.total.kept++
  }else if(!success){
    story='两个人守着'+item.name+'坐了好久，经过的人没留意到'+personalize(t.sign)+'。'
    impact='没有卖出去，东西还给了'+name(w,was)+'。';h.total.kept++
  }else{
    const amount=item.price+(t.sign.user?4:2)
    owner.coins+=amount;owner.total.trades++;h.total.kept++
    story='有位客人认出了'+personalize(t.sign)+'，停下来买走了'+item.name+'。'
    impact=name(w,was)+'收了 '+amount+' 枚贝币。两个人把第一张小票留了下来。'
  }
  if(!success&&owner&&(!held.lot.end||held.lot.end>w.tick)){
    if(item.food)owner.bag.push(held.lot)
    else {
      decorate(owner,{item:item.id,title:item.name,id:w.eid+1,via:'fair',at:w.at,day:w.day})
      impact+=name(w,was)+'把'+item.name+'带回了家。'
    }
  }
  const mate=w.people[t.friend]
  if(late)mate.total.missed++
  if(!late){
    h.place='square';h.action='fair';h.doing='和'+friend+'在'+origin+'摆摊';h.why='周六早上是两个人约好的时间。'
    adjust(h,{social:24,pride:success?19:-4,rest:-4});h.skills[t.field]=clamp(h.skills[t.field]+2)
    mate.place='square';mate.action='fair';mate.doing='和'+w.name+'在'+origin+'摆摊';mate.why=h.why
    mate.total.kept++;adjust(mate,{social:24,pride:success?16:-3,rest:-4})
  }
  const title=late?'这周早市没能碰头':success?'第一位客人停下来了':held?'今天没卖出那份'+item.name:'摊位开了，储物箱却空着'
  const d=shift(w,0,t.friend,late?-6:success?13:5,'fair')
  const e=j.emit('fair',[0,t.friend],'square',title,story,late?'手头的安排撞到了一起。':(wet?'下雨了，早市搬进桥下。':'今天的摊位在'+origin+'。')+(t.sign.user?'带了你起名的招牌。':'带上了'+t.material+'。'),impact,
    {field:t.field,item:item?.id,weight:9,bond:d,prev:[t.id,t.last,t.sign.id,held?.id,w.weatherId]})
  t.outcome={result:late?'missed':success?'sold':held?'quiet':'empty',weather:w.sky,origin,title,story,impact,id:e.id,at:w.at,item:item?.id}
  if(t.shared)closeFair(w,t,e)
  t.last=e.id;mark(w,e,success?'social':'failure',t.friend)
  if(success||!late)w.markets.latest[t.field]=t.sign
}
export function visitMarket(j){
  const w=j.w,t=w.markets.current
  if(w.tick>=t.due-31&&!t.draft)sketch(j,t)
  if(w.tick>t.due+3&&!t.outcome)marketDay(j,true)
  if(w.tick>=t.due+16&&t.outcome&&!t.receipt){
    const sold=t.outcome.result==='sold',o=t.outcome
    const title=sold?'早市的小票夹进了手账':'小满在招牌背后留了句话'.replace('小满',w.name)
    const story=sold?'把'+personalize(t.sign)+'又描了一次，旁边画了'+t.sign.drawing+'。':
      {quiet:'“下次挂高些，从桥那边也能看到。”',missed:'“下周六，先把上午空出来。”',empty:'“想开店，得先备好东西呀。”'}[o.result]
    const e=j.emit('souvenir',[0],'home',title,story,'记住这次在'+o.origin+'的经历。','换一身衣服也会记得。',{prev:[o.id,t.sign.id],field:t.field,weight:7})
    t.receipt=e.id;cap(w.markets.kept,{...t},24);w.markets.last=t
  }
  if(w.tick>=t.due+44&&t.receipt)openWeek(j)
}
