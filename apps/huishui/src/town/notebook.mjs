import {available} from './kinship.mjs'
import {cap,clamp,noise,TICK,hour,time} from '../common.mjs'
import {cast,specialty,recipes,places,fields,vocations} from './catalog.mjs'

// A resident writes about things they actually made. Skills are lifetime records. Fluency
// and obsession vary with practice and people they have really met.
const openings=[
  ['第一件给谁','总想把最喜欢的一小份先留给熟人。'],
  ['留到放凉再吃','试试哪道折痕，放到傍晚也还松软。'],
  ['旧物的第二个名字','摊主把新的价签翻过来，想在背面写物件的来历。'],
  ['一扇朝北的窗','朝北的住处，也该有一点嫩绿。'],
  ['云后面那颗星','先把认得的几颗星标在纸上，下次阴天也能用。'],
  ['末班船过后','为错过船的人留一张能带走的星空。'],
  ['再陪渡船一个夏天','最常磨损的地方，最好能在岸边修好。'],
  ['小船过夜的地方','出海的人天不亮就醒了，想留点热乎的东西。'],
  ['镇上有几种口味','给每个人记一张自己喜欢的茶单。'],
  ['把春天留到冬天','想留住第一批果子熟透时的颜色。'],
  ['第一袋面粉','试着让每个人都尝到最喜欢的那一炉。'],
  ['找回半个节拍','想知道整点的钟为什么总像慢了半拍。']
]
const name=(w,i)=>i?cast[i].name:w.name
const first=i=>({part:1,day:1,aim:specialty[i]?.[0]||null,heading:openings[i][0],line:openings[i][1],
  days:[],made:0,hits:0,refs:[],met:[],missed:0})
export function entry(p){
  return p.study??={now:first(p.id),books:[],practice:[],works:{},total:0}
}
export function noteEvent(w,e){
  if(!e.actors.length)return
  if(e.type==='ready'&&recipes[e.item]){
    const who=e.actors[0],p=w.people[who],s=entry(p),n=s.now
    const counts=s.works[e.item]??={count:0,first:e.id,last:e.id}
    counts.count++;counts.last=e.id
    if(!n.aim)n.aim=e.item
    n.made++
    if(n.days.at(-1)!==w.day)cap(n.days,w.day,40)
    if(e.item===n.aim){n.hits++;cap(n.refs,e.id,3)}
    cap(s.practice,{key:e.item,day:w.day},48)
  }
  if(e.bond?.d>0){
    const {a,b}=e.bond
    for(const [p,q] of [[a,b],[b,a]]){
      const n=entry(w.people[p]).now
      n.met=n.met.filter(t=>t.who!==q)
      n.met.push({who:q,id:e.id})
    }
  }
}
export const trained=(p,key)=>p.study?.mastered?.includes(key)||p.study?.books.some(b=>b.aim===key)
export const canFurnish=(w,p)=>p.books.length<8||w.day>14&&w.day-(p.lastDecor??14)>=7
export function decorate(p,b,day=b.day) {
  if(p.books.length>=8)cap(p.stored??=[],p.books.shift(),12)
  p.books.push(b)
  if(b.item)p.lastGift=day
  else p.lastDecor=day
}
export function hand(p,day){
  return Object.fromEntries(fields.map(f=>{
    const counts=(p.study?.practice||[]).filter(t=>t.day>day-14&&recipes[t.key].field===f)
    const active=new Set(counts.map(t=>t.day)).size
    // After two weeks, up to 40% of current fluency reflects practice in the last fortnight.
    return [f,{days:active,skill:day<=14?p.skills[f]:Math.round(p.skills[f]*(.60+.40*Math.min(1,active/7)))}]
  }))
}
export function knack(p,day,g){
  if(day<=14)return 0
  const s=p.study?.now
  return (s?.aim===g.id&&s?.hits<3?12:0)+(trained(p,g.id)?3:0)
}
const bond=(w,a,b)=>Object.values(w.ties).find(t=>t.a===Math.min(a,b)&&t.b===Math.max(a,b))
function seek(w,p,n){
  const busy=i=>!available(w,i)||w.promises.some(b=>b.a===i||b.b===i)
  if(busy(p.id)||p.action==='sleep')return null
  const g=recipes[n.aim]
  const out=[]
  for(const {who:b,id} of n.met){
    if(busy(b)||w.people[b].action==='sleep')continue
    const t=bond(w,p.id,b)
    if(!t||t.value<4)continue
    const works=Object.entries(w.people[b].study?.works||{})
    for(const [key,v] of works){
      if(key===n.aim)continue
      const diff=Number(recipes[key].field!==g.field)
      const known=Number(trained(p,key))
      const repeat=Number(p.study.books.slice(-3).some(r=>r.friend===b))
      const strength=t.value*.42+diff*15+Math.min(18,v.count)+noise(w.seed,w.day,p.id,b,key)*9-known*31-repeat*18
      out.push({b,key,id,shown:v.last,strength})
    }
  }
  return out.sort((a,b)=>b.strength-a.strength)[0]
}
// At closing time, a fortnight's practice can lead to a real appointment. Ordinary sleep,
// food, workshop queues and broken promises can postpone it. Only a meeting closes the chapter.
export function closingTime(j){
  const w=j.w
  if(w.day<14||hour(w.at,w.tz)!==20.5)return
  const sorted=w.people.slice().sort((a,b)=>(a.study?.total||0)-(b.study?.total||0)||noise(w.seed,w.day,a.id)-noise(w.seed,w.day,b.id))
  for(const p of sorted){
    const s=entry(p),n=s.now
    if(n.due||n.day+13>w.day||n.days.length<9||n.hits<3)continue
    const mentor=seek(w,p,n)
    if(!mentor)continue
    const {b,key,id,shown}=mentor,a=p.id,g=recipes[n.aim],r=recipes[key]
    const due=w.tick+36,at=w.at+36*TICK,place=['tower','post','garden','oven','mill'].includes(g.place)?g.place:'square'
    const e=j.emit('lesson',[a,b],place,name(w,a)+'约'+name(w,b)+'交换手艺',
      '明天 '+time(at,w.tz)+'，在'+places[place].name+'碰面。',name(w,a)+'已经做过 '+n.hits+' 次'+g.name+'，想知道'+r.name+'是怎么做的。',
      '这回如果能碰头，手记才能翻到下一页。',{prev:[n.refs.at(-1),id,shown],item:g.id,field:g.field,weight:5})
    n.due=due;n.partner=b
    w.promises.push({a,b,id:e.id,at,due,verb:'交换做'+g.name+'和'+r.name+'的心得',place,f:r.field,lesson:{aim:g.id,key,shown}})
  }
}
export function finishLesson(j,booking,result,met){
  const w=j.w,{a,b,lesson}=booking,p=w.people[a],s=entry(p),n=s.now
  delete n.due;delete n.partner
  if(!met){n.missed++;return}
  const g=recipes[n.aim],r=recipes[lesson.key],friend=name(w,b)
  const e=j.emit('chapter',[a,b],booking.place,name(w,a)+'写完了《'+n.heading+'》',
    '画过 '+n.hits+' 次'+g.name+'的做法，今天在空白页记下了'+friend+'的'+r.name+'。',
    '在 '+n.days.length+' 个日子里动过手，和'+friend+'约到了交换手艺的时间。',
    g.name+'成了拿手作品。下本手记从'+r.name+'开始。',{prev:[result.id,lesson.shown,...n.refs],item:g.id,field:g.field,weight:8})
  const record={id:e.id,heading:n.heading,line:n.line,part:n.part,at:w.at,day:w.day,aim:g.id,friend:b,learned:r.id,hits:n.hits,missed:n.missed,first:n.day,refs:n.refs}
  cap(s.books,record,a===0?24:8);s.total++
  const permanent=s.mastered??=[]
  if(!permanent.includes(g.id))permanent.push(g.id)
  s.now={...first(a),part:n.part+1,day:w.day,aim:r.id,heading:friend+'教我的'+r.name,
    line:'上回交换手艺时记在纸上的办法，想从头自己试一试。'}
  p.spark[r.field]=clamp(p.spark[r.field]+14,0,60)
}
export function currentView(p,day){
  const {books,now,total,works}=p.study||{books:[],now:first(p.id),total:0,works:{}}
  return {books,now,total,works,mastered:p.study?.mastered||[],form:hand(p,day)}
}
