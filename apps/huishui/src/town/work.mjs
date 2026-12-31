import {trackStart,projectSource,roleWork} from './role-choices.mjs'
import {pencilStart} from './pencil.mjs'
import {returnTo,tieRibbon,beginCopy,finishCopy} from './parcels.mjs'
import {ideaOf} from '../../web/port/handmarks.js'
import {started,completion} from './influence.mjs'
import {finished} from './foreshore.mjs'
import {attachWork} from './current.mjs'
import {hand,trained,decorate} from './notebook.mjs'
import {clamp,cap,choose} from '../common.mjs'
import {cast,items,recipes,places,looks,vocations} from './catalog.mjs'
import {name,adjust,rand,station,shift,missing,give,take,bagHas,score,pick,bond,rank,period,activeOrders,clockLabel} from './world.mjs'
import {mailSketch} from './showcases.mjs'
import {selectProject,partner} from './plan.mjs'
import {reserve} from './market.mjs'
import {fulfill} from './commissions.mjs'
import {mark} from './identity.mjs'
export function move(p,place,action,doing,why){
  p.place=place;p.action=action;p.doing=doing;p.why=why||p.options[0].why
}
const learn=(p,f,n)=>{p.skills[f]=clamp(p.skills[f]+n)}
export function start(j,p){
  const w=j.w,opts=selectProject(w,p),selection=opts[0],g=recipes[selection.key]
  const paths=projectSource(w,p,selection,p.idea?.until>=w.tick?p.idea:null)
  p.focus=g.field;p.lastStart=w.tick
  if(p.idea?.field===g.field)p.idea=null
  p.project={key:g.id,start:w.tick,phase:'parts',by:w.tick+22,last:0,delay:0,wait:0,labor:0,rework:false,cost:0,stockout:0,origin:selection.why}
  p.goals=opts.map(a=>({key:a.key,value:Math.round(a.value),why:a.why}))
  move(p,cast[p.id].base,'start','画'+g.name+'的草图',selection.why)
  const e=j.emit('start',[p.id],p.place,name(w,p.id)+'想做'+g.name,'在纸角记下了'+g.inputs.map(k=>items[k].name).join('、')+'。',p.why,'先把材料准备齐。',{field:g.field,item:g.id,prev:selection.prev})
  p.project.last=e.id;p.project.first=e.id
  started(w,p,e,selection.trace)
  trackStart(w,p,selection,e,paths)
  pencilStart(w,p,selection,e)
  beginCopy(w,p,selection.parcel,e)
  if(p.brought)attachWork(w,p,e)
  if(selection.letter)p.project.letter=selection.letter
  if(selection.order){
    selection.order.claim=p.id;selection.order.start=e.id
    p.project.order=selection.order.id;p.project.by=selection.order.expiry
  }
  if(e.prev.length&&p.id===0)mark(w,e,'inspiration')
}
export function collect(j,p){
  const w=j.w,q=p.project,g=recipes[q.key],a=name(w,p.id)
  const parts=missing(p,g)
  if(!parts.length){
    q.phase='work'
    move(p,g.place,'gather','把'+g.name+'的材料排好','材料已经备齐了。')
    return
  }
  const available=k=>w.stock[k]>0&&station(w,items[k].source).open
  const part=parts.find(available)||parts[0],it=items[part],shop=it.source
  const pool=w.people.filter(x=>x.id!==p.id&&bagHas(x,part)&&!recipes[x.project?.key]?.inputs.includes(part)&&x.action!=='sleep'&&score(w,p.id,x.id)>-20)
  const supplier=partner(w,p,pool,'supply')
  const fromPartner=supplier&&(score(w,p.id,supplier.id)>24||!available(part)||rand(w,'supply',p.id)<.33)
  const paid=it.price
  if(p.coins<paid){
    move(p,'square','help','帮忙收拾货箱','买'+it.name+'还缺钱，先挣点贝币。');p.coins+=4
    adjust(p,{rest:-2,safe:7})
    return
  }
  const a0=p.id
  let e
  if(fromPartner){
    const b=supplier.id,prev=bond(w,a0,b).eid,d=shift(w,a0,b,4,'trade')
    const lot=take(supplier,part)
    p.bag.push(lot);p.coins-=paid;supplier.coins+=paid;q.cost+=paid
    adjust(p,{social:5});adjust(supplier,{social:4})
    p.total.trades++;supplier.total.trades++
    move(p,supplier.place,'trade','向'+name(w,b)+'买'+it.name,'正好有人愿意分出一份。')
    e=j.emit('trade',[a0,b],p.place,name(w,b)+'匀出一份'+it.name,a+'把 '+paid+' 枚贝币交给了'+name(w,b)+'。','还差一份材料才能接着做'+g.name+'。','材料换了主人，原来的保鲜期限不变。',{field:g.field,item:part,prev:[q.last,prev],bond:d,weight:4})
    mark(w,e,'social',a0===0?b:a0)
  }else if(available(part)||q.stockout>=2){
    const imported=!available(part)
    const sum=paid+Number(imported&&p.coins>paid)
    if(!imported)w.stock[part]--
    p.coins-=sum;q.cost+=sum
    give(p,part,w.tick)
    const why=imported?'本地暂时缺货，前两次没等到，改托邮局从外地捎来。':it.name+'还有存货，先拿够这一次的量。'
    move(p,imported?'post':shop,'buy',(imported?'收到了':'买一份')+it.name,why)
    e=j.emit('buy',[a0],p.place,a+'收到了'+it.name,'为'+g.name+'备货。',why,'花了 '+sum+' 枚贝币。',{prev:[q.last],field:g.field,item:part,weight:imported?3:1})
    q.stockout=0
  }else{
    q.stockout++
    const why=!station(w,shop).open?places[shop].name+station(w,shop).why+'。':it.name+'今天已经卖完了。'
    move(p,'post','ask','托人捎'+it.name,why)
    e=j.emit('ask',[a0],'post',a+'没买到'+it.name,'在白帆邮局留下了取货单。',why,'晚点再找，等不及就从镇外补货。',{field:g.field,prev:[q.last,w.weatherId],item:part,weight:2})
  }
  q.last=e.id
  if(!missing(p,g).length)q.phase='work'
}
export function book(j,p){
  const w=j.w,q=p.project,g=recipes[q.key],a=p.id,me=name(w,a)
  if(!q.labor&&!q.rework&&missing(p,g).length){q.phase='parts';return collect(j,p)}
  const loc=g.place,facility=station(w,loc),busy=w.busy[loc]??=[]
  const at=places[loc],machine=at.machine
  if(busy.length>=facility.slots){
    const b=busy[0],them=name(w,b)
    const other=w.people[b]
    q.wait++;p.delay++;const previous=bond(w,a,b).eid
    const d=shift(w,a,b,-(q.wait>1?7:4),'compete')
    adjust(p,{social:-6,pride:-2})
    move(p,loc,'compete','等'+them+'用完'+machine,them+'先排到了，'+machine+'没有空位。')
    const e=j.emit('compete',[a,b],loc,me+'让出了'+machine,them+'先用，'+g.name+'只能晚一点。',p.why,'等了 '+q.wait+' 轮，下轮排队会优先。',{field:g.field,item:g.id,prev:[q.last,other.last,previous],bond:d,weight:6})
    q.last=e.id;mark(w,e,'failure',a===0?b:a)
    return
  }
  busy.push(a)
  if(!q.labor&&!q.rework){
    for(const k of g.inputs)take(p,k)
    q.workedAt=w.tick
  }
  adjust(p,{rest:-2,food:-1})
  p.worked++
  const retry=q.rework
  q.labor++;q.wait=0
  const involved=g.inputs.length===3||p.skills[g.field]<30
  if(involved&&q.labor===1&&!retry){
    move(p,loc,'work','在'+machine+'边做'+g.name)
    q.last=j.emit('work',[a],loc,me+'用上了'+machine,'把'+g.inputs.map(k=>items[k].name).join('、')+'都用上了。',p.why,'还差半小时的工夫。',{field:g.field,item:g.id,prev:[q.last],weight:1}).id
    return
  }
  const fit=(!a&&looks[w.identity.wear].field===g.field)
  const touch=hand(p,w.day)[g.field].skill
  const probability=clamp(.32-touch*.0028-(trained(p,g.id)?.05:0)+(p.n.rest<36?.13:0)-(fit?.1:0),.035,.47)
  if(!retry&&rand(w,'flaw',a,g.id)<probability){
    q.rework=true;p.failed++;p.total.fail++
    adjust(p,{pride:-9})
    move(p,loc,'fail','琢磨怎么补救'+g.name,g.flaw+'。')
    const e=j.emit('fail',[a],loc,g.flaw,me+'把'+g.name+'翻来覆去看了两遍。',p.n.rest<36?'手上有活，精神却跟不上了。':'这一步还得练。','下一次试试'+g.fix+'。',{field:g.field,item:g.id,prev:[q.last],weight:7})
    learn(p,g.field,1);q.last=e.id;mark(w,e,'failure')
    return
  }
  q.done=w.tick;q.phase='sale'
  const first=p.total.finished===0
  p.made++;p.total.finished++;cap(p.prev,g.id,9)
  const gain=p.skills[g.field]<65?3:1;learn(p,g.field,gain);adjust(p,{pride:26,safe:4})
  give(p,g.id,w.tick)
  move(p,loc,'ready',retry?g.name+'终于好了':'做完了'+g.name,retry?g.fix+'，这次有用。':q.origin)
  const e=j.emit('ready',[a],loc,(retry?'这一次，':'')+me+'做成了'+g.name,
    retry?'上次'+g.flaw+'，这回学会了'+g.fix+'。':first?'第一件作品，特意留了个记号。':me+'把做好的'+g.name+'收进篮子里。',
    p.why,vocations[g.field].skill+'熟练度 '+p.skills[g.field]+'，准备带去分享或售卖。',
    {field:g.field,item:g.id,prev:[q.last,q.first],weight:retry||first?7:3})
  q.last=e.id;mark(w,e,'work')
  roleWork(w,p,e)
  completion(w,p,e)
  finishCopy(w,p,e)
  finished(w,p,e)
  mailSketch(j,p,g,e)
}

export function sell(j,p){
  const w=j.w,q=p.project,g=recipes[q.key],a=p.id,me=name(w,a)
  if(!bagHas(p,g.id)){p.project=null;return}
  // A parcel already in the pantry isn't the fresh batch just made.
  const made=p.bag.findIndex(t=>t.key===g.id&&!t.parcel)
  const lot=made<0?take(p,g.id):p.bag.splice(made,1)[0]
  const order=w.orders.find(t=>t.id===q.order&&t.claim===a&&t.key===g.id)
  if(order)return fulfill(j,p,order,g,lot)
  if(reserve(j,p,q,g,lot))return
  p.project=null
  const base=g.price+(w.sky==='feast'?2:0)+(g.id==='chart'&&w.sky==='stars'?3:0)
  const visitors=w.people.filter(t=>t.id!==a&&t.action!=='sleep'&&t.bag.length<9&&score(w,a,t.id)>-18
    &&(g.food?t.n.food<69&&t.bag.filter(it=>items[it.key].food).length<2:(t.books.length<8||w.day>14&&w.day-(t.lastGift??14)>4)))
  const pool=g.food?visitors:visitors.filter(t=>t.coins>base+9)
  const usual=partner(w,p,pool,'gift')
  const offer=usual&&(p.total.finished===1||p.coins>7&&rand(w,'prefer',a)<cast[a].warmth*.004)
  const share=usual&&(offer||usual.coins>base+6)&&rand(w,'share',a)<(offer?.94:.55)
  const prior=share?{type:offer?'share':'trade',who:usual.id}:{type:'sell'}
  const paper=returnTo(w,p,q,g,visitors,prior)
  const friend=paper?.to||usual,gift=!!paper||offer
  if(paper||share){
    const b=friend.id,them=name(w,b),prev=bond(w,a,b).eid,type=gift?'share':'trade'
    const d=shift(w,a,b,gift?8:5,type)
    if(g.food)friend.bag.push(lot)
    else decorate(friend,{title:g.name,id:w.eid+1,from:a,at:w.at,item:g.id,via:type,paid:gift?0:base,day:w.day})
    adjust(friend,{social:10,safe:g.food?0:8});adjust(p,{social:8,pride:7})
    if(!gift){friend.coins-=base;p.coins+=base;friend.total.trades++;p.total.trades++}
    const thanks=paper?'还记得和'+them+'试过的「'+ideaOf(paper.a).title+'」。这回想把和'+name(w,paper.b.who)+'练过的'+g.name+'带给'+them+'。':''
    move(p,friend.place,type,(paper?'回赠':gift?'送给':'卖给')+them+'一份'+g.name,thanks||(gift?'想让熟悉的人先试试。':'对方正好用得上。'))
    const e=j.emit(type,[a,b],p.place,me+'把'+g.name+(paper?'回赠给了':gift?'送给了':'卖给了')+them,
      paper?'包纸上一边是'+ideaOf(paper.a).feature+'，另一边画着'+ideaOf(paper.b).feature+'。':gift?them+'接过来的时候，说了两遍谢谢。':them+'付了 '+base+' 枚贝币。',p.why,
      g.food?'放进了'+them+'的口袋。':'摆在了'+them+'的住处。',{bond:d,field:g.field,item:g.id,weight:paper?8:gift?6:4,prev:paper?[q.last,paper.a.returned.id,paper.b.returned.id,paper.b.habit.id,prev]:[q.last,prev]})
    if(paper)tieRibbon(w,q,lot,paper,e)
    mark(w,e,'social',a===0?b:a)
    return
  }
  const courier=!station(w,'square').open
  const gain=base-(courier?2:0)
  p.coins+=gain;p.total.trades++;adjust(p,{safe:7,pride:7})
  move(p,courier?'post':'square','sell',(courier?'寄出':'卖掉')+g.name,courier?'集市没开，托邮车送到外镇。':'摊前来了位路过的客人。')
  j.emit('sell',[a],p.place,me+'卖掉了'+g.name,'收下 '+gain+' 枚贝币，这一件的原料花了 '+q.cost+' 枚。',p.why,'手上还有 '+p.coins+' 枚贝币。',{field:g.field,item:g.id,prev:[q.last],weight:2})
}
