import { clamp, cap, time,TICK } from '../common.mjs'
import { cast, recipes, items, places, vocations } from './catalog.mjs'
import { name, score, bond, rand, pick, shift, take, adjust, give } from './world.mjs'
import {decorate} from './notebook.mjs'
import { mark } from './identity.mjs'

// Requests are paid from a resident's wallet, never an invented client.
// Deposits stay in escrow until delivery or expiry.
const orders=[
  ['tart','第一次开摊，想给尝第一口的人留一份月牙酥。'],
  ['mintpot','炉子旁太热，想在窗边种一点清凉的薄荷。'],
  ['bell','店里来人时，我在后屋也想听见。'],
  ['basket','第一批种子分好了，还缺一只育苗篮。'],
  ['loaf','今晚要守到很晚，想带点东西垫肚子。'],
  ['chart','末班船的客人想知道回去的路。'],
  ['gear','旧船的发条又慢了半拍。'],
  ['light','船尾的灯前夜被浪打坏了。'],
  ['puff','这壶茶有点涩，配奶油泡芙刚好。'],
  ['flower','想把第一枝花寄给远方的朋友。'],
  ['jelly','明天试面包，还缺一罐果酱。'],
  ['card','想在钟面上刻出镇子上空的星座。']
]
export function placeOrder(j){
  const w=j.w;w.orders??=[]
  const allowed=w.people.filter(a=>a.id&&!['depart','returning','excursion'].includes(a.action)&&a.coins>recipes[orders[a.id][0]].price+5&&!w.orders.some(t=>t.from===a.id))
  if(!allowed.length||w.orders.length>=4)return
  const client=pick(w,allowed,'resident')
  const [key,text]=orders[client.id],r=recipes[key],pledge=r.price-2,expiry=w.tick+31
  client.coins-=pledge
  const order={id:w.eid+1,key,text,from:client.id,pledge,expiry,claim:null}
  w.orders.push(order)
  j.emit('request',[client.id],'post',name(w,client.id)+'想要一份'+r.name,text,'把 '+pledge+' 枚贝币托管在白帆邮局。','过了 '+time(w.at+31*TICK,w.tz)+' 就来不及了。',{field:r.field,item:key,weight:4})
}
export function expireOrders(j){
  const w=j.w
  w.orders??=[]
  for(const t of w.orders.filter(x=>x.expiry<w.tick)){
    const a=t.from,b=t.claim,prev=[t.id,t.start]
    w.people[a].coins+=t.pledge
    const accepted=b!==null&&b!==undefined
    const actors=accepted?[a,b]:[a],d=accepted?shift(w,a,b,-7,'miss'):null
    if(d)d.order=true
    const g=recipes[t.key]
    const e=j.emit('miss',actors,'post',name(w,a)+'没有等到'+g.name,accepted?name(w,b)+'没赶上约好的交付时间。':'还没有人接下这张委托。',
      t.text,'邮局退回了 '+t.pledge+' 枚贝币。',{prev,bond:d,weight:accepted?7:2,item:t.key,field:g.field})
    if(accepted)mark(w,e,'failure',a)
  }
  w.orders=w.orders.filter(t=>t.expiry>=w.tick)
}
export function fulfill(j,p,order,g,lot){
  const w=j.w,a=p.id,b=order.from,client=w.people[b]
  p.coins+=order.pledge
  const relation=shift(w,a,b,11,'deliver')
  adjust(p,{social:18,safe:8,pride:15});adjust(client,{social:16,pride:7})
  if(g.food)client.bag.push(lot)
  else decorate(client,{title:g.name,id:w.eid+1,from:a,at:w.at,item:g.id,day:w.day,via:'order',paid:order.pledge})
  const e=j.emit('deliver',[a,b],places[client.place]?client.place:'post',name(w,b)+'等到了一份'+g.name,
    name(w,a)+'赶在约定的时间前送到了。',order.text,'邮局把 '+order.pledge+' 枚贝币付给了'+name(w,a)+'。',
    {bond:relation,field:g.field,item:g.id,weight:8,prev:[p.project.last,order.id,order.start]})
  p.action='deliver';p.why=order.text;p.place=client.place;p.doing='给'+name(w,b)+'送'+g.name
  w.orders=w.orders.filter(t=>t!==order)
  p.project=null;p.total.trades++;p.total.kept++
  mark(w,e,'social',b)
  return e
}
