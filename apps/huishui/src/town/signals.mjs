import { check, num, str, one, cap, flag, time, clamp } from '../common.mjs'
import { fields, vocations, topics, skyNames, places, items, recipes, cast } from './catalog.mjs'
import {floatPage,negotiate,paperTopics,rhythm,rhythms} from './paper.mjs'
import { mark } from './identity.mjs'
import { rank, shift, give, name, pick, adjust, period, score, station } from './world.mjs'

// Only the user-approved subject of a note crosses into the simulation. Never copy a task or a URL.
export const channels={
  paper:paperTopics,rhythm:rhythms,
  music:['轻快','摇滚','钢琴','民谣','爵士'],letter:['一起做点心','去认星星','种点东西','修小玩意'],
  recipe:['面粉','牛奶','鸡蛋','黄油','糯米'],sky:['流星雨','月食'],festival:['开市','收获节','灯会'],
  visitor:['行脚厨师','星图商人','巡回花匠','钟表匠'],weather:Object.keys(skyNames),
  focus:['25','45','60','90'],alarm:['早安'],season:['春播','避暑','秋收','冬藏']
}
export const labels={
  paper:['漂流字条','字条夹到集市的木板上，两位街坊分别会想到什么？'],rhythm:['一盏灯','只捎一个节律标签。七天里有三天相似，街坊有空时就会来约它。'],
  music:['旧唱片','拱廊里响起一小段旋律。'],letter:['漂流信','海风把一封信送到了邮局。'],
  recipe:['食谱夹页','面包房收到一张食谱和一包原料。'],sky:['星历','观星台提前挂起信号灯。'],
  festival:['节庆请柬','集市腾出了一个临时摊位。'],visitor:['过路的朋友','有位旅人愿意留下一门小手艺。'],
  weather:['窗外天气','小镇的天色跟着变了。'],focus:['一起专注','你忙你的，它在一旁也有了耐心。'],
  alarm:['晨钟','潮水把一枚海螺留在了沙滩上。'],season:['节气明信片','季节的消息送到了温室。']
}
const translation={
  paper:['maker','botany','sky','botany'],rhythm:['sky','baker','botany'],
  music:['botany','maker','sky','baker','baker'],letter:fields,visitor:fields,
  recipe:['baker'],sky:['sky'],focus:[],alarm:['maker'],season:['botany','sky','baker','maker'],
  festival:['baker','botany','sky'],weather:['botany','botany','maker','sky','baker','sky','maker']
}
export const ingredient=['flour','milk','egg','butter','rice']
export function applyWeather(w,key,src='你'){
  const prev=w.sky;w.sky=key;w.skySource=src
  if(key==='rain'&&prev!==key&&!w.bonusRain){
    w.bonusRain=true
    for(const it of Object.values(items))if(it.kind==='raw'&&it.source==='garden')w.stock[it.id]=Math.min(9,w.stock[it.id]+2)
  }
  return {clear:'码头按钟点开放，温室照常收成。',rain:'温室的收成有加成，户外赴约更费力。',wind:'码头暂停靠岸，修船和补货要另想办法。',stars:'星图可以提前拓印，观星台的手艺更受欢迎。',feast:'集市多一个摊位，今天出摊能多赚两枚贝币。',cloud:'云层挡住观测镜，夜航图还得再等等。',snow:'冬天的街道慢了下来，户外赴约更费力。'}[key]
}
export function post(j,a,source='你'){
  const w=j.w,k=one(a.kind,Object.keys(channels))
  const value=k==='focus'&&source==='同桌计时'?String(num(Number(a.value),1,180)):one(a.value,channels[k]), idx=channels[k].indexOf(value)
  const f=k==='focus'?(a.field?one(a.field,fields):w.people[0].focus):translation[k][idx]||translation[k][0]
  // Text remains in the sender's postbox, separately removable. It is never a fact for a model.
  const text=k==='letter'&&a.text?str(a.text,72):''
  const receiver=k==='letter'?num(a.to??0,0,w.people.length-1):0
  check(w.inputs.filter(t=>t.status==='queued').length<20,'信箱有点挤，等镇上收过一趟信吧。',409)
  if(k==='paper')check((w.pages?.length||0)+w.inputs.filter(n=>n.k==='paper'&&n.status==='queued').length<3,'集市的板子快贴满了。等上一轮商量完再来吧。',409)
  const recipe=k==='recipe'&&a.recipe?one(a.recipe,['cake','puff','tart','pie']):null
  if(recipe)check(recipes[recipe].inputs.includes(ingredient[idx]),'原料和配方不匹配。')
  const [label,desc]=labels[k]
  const place=({paper:'square',music:'square',letter:'post',sky:'tower',alarm:'dock',season:'garden',recipe:'oven',festival:'square',visitor:'dock',weather:'home'})[k]||vocations[f].place
  const human=k==='weather'?skyNames[value]:k==='focus'?value+' 分钟':value
  const instant=['focus','weather','festival','alarm','sky','rhythm'].includes(k)
  const offset=instant?0:k==='paper'&&(period(w)<7||period(w)>=18)?Math.ceil(((32-period(w))%24)*2):(period(w)>=20||period(w)<6?Math.ceil(((30-period(w))%24)*2)+2:2)
  const note={id:w.eid+1,k,value,f,receiver,place,day:w.day,at:j.receivedAt??w.at,text,human,source,recipe,when:w.tick+offset,status:'queued'}
  const title=label+' · '+human
  const destination=k==='letter'?name(w,receiver):places[place].name
  j.emit('post',[],place,title,desc,source+'送来了一条消息。',instant?'现在传到'+destination+'。':'预计 '+time(w.at+offset*1800000,w.tz)+' 送到'+destination+'。',{field:f,signal:note.id,weight:2})
  w.inputs.push(note)
  if(w.inputs.length>80)w.inputs.splice(w.inputs.findIndex(n=>n.status!=='queued'),1)
  if(instant)deliver(j,note)
  return note
}
export function deliver(j,n){
  if(n.k==='paper')return floatPage(j,n)
  if(n.k==='rhythm')return rhythm(j,n)
  const w=j.w,{k,f,value,receiver,place}=n,p=w.people[receiver],v=vocations[f]
  const key=channels[k].indexOf(value)
  let why=labels[k][1],story='',impact='',actors=[receiver],friend=null
  let b=null,world=false,weight=5,fresh=true,gain=24
  if(['weather','sky','festival'].includes(k)){
    const sky=k==='weather'?value:k==='sky'?'stars':'feast'
    story='今天的'+skyNames[sky]+'从这一刻起生效。'
    impact=applyWeather(w,sky,n.source);world=true;actors=[]
  }else if(k==='letter'){
    friend=receiver===5?2:5
    const seen=p.heard??={},old=seen[f]
    const times=old&&w.day-old.day<7?old.times+1:1
    const today=old&&old.day===w.day
    seen[f]={day:w.day,times}
    fresh=times===1
    gain=fresh?28:today?0:times===2?5:2
    actors=[receiver,friend];b=shift(w,receiver,friend,fresh?4:today?0:1,'deliver')
    if(fresh){
      story=name(w,friend)+'把写着「'+n.human+'」的纸条塞给了'+name(w,receiver)+'。'
      const busy=p.idea?.recipe&&p.idea.until>=w.tick
      impact=busy?'把信收好，先做完之前说定的'+recipes[p.idea.recipe].name+'。':'下一件作品更可能和'+v.skill+'有关。'
      if(!busy)p.idea={field:f,id:w.eid+1,until:w.tick+72,source:'信里提到的'+v.skill}
      adjust(p,{social:17})
    }else{
      story=name(w,receiver)+'把「'+n.human+'」和上次那封叠在一起，沿着同一条折痕压了压。'
      impact=today?'今天已经记下这件事了。':'又想起了'+v.skill+'。这一次，原来的安排照旧。'
      if(!today)adjust(p,{social:5})
      weight=2
    }
  }else if(k==='music'){
    friend=pick(w,w.people.slice(1).map(x=>x.id),'tunes',n.id)
    b=shift(w,0,friend,5,'talk');actors=[0,friend]
    story=name(w,friend)+'一边哼那段'+value+'，一边教'+w.name+'打拍子。'
    for(const a of w.people){adjust(a,{social:7});if(a.id!==0&&cast[a.id].field===f)a.spark[f]+=6}
    impact='全镇的归属感回升，明天还有人记得这段旋律。'
    cap(w.requests,{type:'tune',value,friend,after:w.tick+Math.ceil((24-period(w)+8)*2),id:w.eid+1},30)
  }else if(k==='visitor'||k==='season'){
    friend=pick(w,cast.slice(1).filter(c=>c.field===f),'mentor',n.id).id
    actors.push(friend);b=shift(w,0,friend,6,'teach')
    story=k==='visitor'?value+'在桥边摆出一张小桌，'+w.name+'和'+name(w,friend)+'一起学了半天。':name(w,friend)+'和'+w.name+'照着寄来的'+value+'明信片，学了个新法子。'
    p.skills[f]=clamp(p.skills[f]+3);w.people[friend].skills[f]=clamp(w.people[friend].skills[f]+1)
    impact=v.skill+'熟练度有了进步。'
  }else if(k==='recipe'||k==='alarm'){
    const material=k==='alarm'?'shell':ingredient[key]
    if(p.bag.length<12){give(p,material,w.tick);impact='口袋里多了'+items[material].name+'。'}
    else {w.stock[material]=Math.min(12,w.stock[material]+1);impact='口袋满了，放进了公共货架。'}
    if(n.recipe)p.idea={field:'baker',recipe:n.recipe,id:w.eid+1,until:w.tick+72,source:'纸上的'+recipes[n.recipe].name+'配方'}
    story=k==='alarm'?w.name+'去海滩走了一趟，捡到一个旋口的海螺。':w.name+'在'+(n.recipe?recipes[n.recipe].name:'')+'配方旁边画了一枚小小的月亮。'
  }else if(k==='focus'){
    w.focusMinutes=(w.focusMinutes||0)+Number(value)
    const gain=Math.min(3,Math.floor(Number(value)/20))
    p.skills[f]=clamp(p.skills[f]+gain)
    story='一起专注了 '+value+' 分钟，'+w.name+'也多练了一会儿'+v.skill+'。'
    impact='一起专注累计 '+w.focusMinutes+' 分钟。'
  }
  if(!world&&k!=='focus')p.spark[f]=Math.min(60,p.spark[f]+gain)
  if(world)for(const a of w.people)a.spark[f]=Math.min(60,a.spark[f]+7)
  const e=j.emit(world?'weather':k==='visitor'?'visit':'deliver',actors,place,world?'小镇收到'+n.human:k==='letter'?name(w,receiver)+'收到了漂流信':labels[k][0]+'有了回音',
    story,why,impact,{prev:[n.id],weight:world?2:weight,field:f,signal:n.id,bond:b})
  n.status='received';n.reply=e.id;n.arrived=e.at
  if(world)w.weatherId=e.id
  if(fresh&&actors.includes(0)){mark(w,e,'input',friend);w.lastSignal=e.id}
  if(fresh)p.inspiration={eid:e.id,f,end:w.tick+48}
  return e
}
export function checkPost(j){
  const w=j.w
  for(const n of w.inputs)if(n.status==='queued'&&n.when<=w.tick)deliver(j,n)
  negotiate(j)
  for(const t of w.requests.filter(r=>r.after<=w.tick)){
    const f=t.friend
    const b=shift(w,0,f,3,'talk')
    j.emit('inspire',[0,f],'square','昨天的曲子还在哼',name(w,f)+'把那段'+t.value+'改成口哨，'+w.name+'一听就认了出来。','昨天一起听过一张唱片。','又多了个两个人都懂的暗号。',{prev:[t.id],bond:b,weight:5})
  }
  w.requests=w.requests.filter(t=>t.after>w.tick)
}
export function removePost(w,id){
  const n=w.inputs.find(x=>x.id===id)
  check(n,'找不到这封信。',404)
  w.inputs=w.inputs.filter(x=>x.id!==id)
  return {sent:n.status!=='queued'}
}
