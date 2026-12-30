import {inspiration} from './night-mail.mjs'
import {messengers} from '../../web/port/nightmail.js'
// One clock for gifts, promises and craft. The renderer's delivery loops
// never earn a commission. They can be stopped, hidden or replayed freely.
import {cap,noise,TICK} from '../common.mjs'
import {name,period,sleepTime,rand} from './world.mjs'
import {available} from './kinship.mjs'
import {recipes,vocations} from './catalog.mjs'
import {ordered} from '../../web/port/perspectives.js'
import {workers,role,shiftOpen} from '../../web/port/guild.js'
import {briefs,ateliers,streets,shopOf,signName,signature} from '../../web/port/shopbook.js'

const record=()=>({sent:0,helps:0,postponed:0,built:0,latest:0,last:-999,contacts:{},partners:{}})
const init=()=>({pending:[],history:[],displays:{},count:{},address:{},helpers:{},
  crew:Object.fromEntries(workers.map(j=>[j.id,record()])),planned:0,lit:0,held:0,schedule:-1})
const quiet=(w,p)=>available(w,p.id)&&!sleepTime(w,p)&&p.action!=='sleep'&&
  !['work','meet','fail','ready','share','repair','deliver','order'].includes(p.action)&&p.lastCoop!==w.tick
const letterPhrases={
  春:'能不能添些新芽？风一吹就像刚睡醒。',
  夏:'能不能掺一点汽水的颜色？这样看着凉快。',
  秋:'这次想留一点金黄，就像落日挂在屋檐上。',
  冬:'这次请留下些暖色。希望晚归的人远远就能看到。'
}
const seasonName={春:'新芽',夏:'碧浪',秋:'落日',冬:'暖灯'}
const pattern=q=>({
  baker:'沿着'+q+'的外轮廓描了一条金边',
  sky:'照着'+q+'画了星光落下的位置',
  maker:'从'+q+'上找了一个适合迎风摆动的弧度',
  botany:'挑了'+q+'最耐看的颜色'
})
const sources={
  tart:'酥皮卷里的弯月',puff:'泡芙上那圈奶油褶',cake:'洒在米糕上的桂花',loaf:'面包上的麦穗纹',pie:'派皮的一排小缺口',
  card:'星座卡上连起的小点',scope:'镜筒上细细的铜圈',dial:'日晷上斜斜的一笔',chart:'图上弯曲的航线',light:'灯里最亮的一颗砂',
  mintpot:'薄荷嫩叶的边缘',basket:'柳条编的菱格',flower:'压花留下的一抹粉',jelly:'果酱里透亮的一小块桃肉',drink:'映在茶面上的一抹青',
  coat:'披肩一角的结',gear:'发条最里层的弯钩',bell:'贝壳上的一道光',sail:'小帆的弧线',soup:'汤面升起的一缕热气'
}
const canWork=(q,w)=>shiftOpen(role(q.partner),period(w))&&shiftOpen(role(q.writer),period(w))
const postmark=w=>({tick:w.tick,day:w.day,at:w.at})
const roll=(a,f)=>a.map(v=>[v,f(v)]).sort((a,b)=>b[1]-a[1])[0]?.[0]
const amount=(a,k)=>a[k]||0
const increment=(a,k)=>a[k]=amount(a,k)+1
function send(j){
  const w=j.w,m=w.windows
  if(m.pending.length>=5||m.schedule===w.day)return
  // Day and overnight shifts each have an overlapping mail collection.
  // The writers who haven't had a turn lately get the first pick.
  const h=period(w),both=(h>=8&&h<16)||(h>=20&&h<22)
  if(!both)return
  const eager=Object.keys(m.displays).length<6
  // Mail depends on who is working. Late in the season, leave ordinary
  // quiet days between commissions. A market brings a little extra mail.
  const gap=w.sky==='feast'?.08:w.sky==='rain'||w.sky==='wind'?.47:.31
  if(!eager&&noise(w.seed,'letters-today',w.day)<gap)return
  const nightShift=(w.day+Math.floor(noise(w.seed,'nightpost')*7))%7===0
  if((h<20&&nightShift)||(h>=20&&!nightShift)||h<8+Math.floor(noise(w.seed,'send',w.day)*7))return
  const open=k=>!m.pending.some(q=>q.shop===k)&&(!m.displays[k]||w.day-m.displays[k].hung>=3)
  const pool=workers.filter(o=>{
    const k=shopOf(o.id)
    return open(k)&&shiftOpen(o,h)&&ateliers[k].staff.some(i=>i!==o.id&&shiftOpen(role(i),h))
  })
  if(!pool.length)return
  const writer=roll(pool,o=>{
    const k=shopOf(o.id),x=m.crew[o.id]
    return rand(w,'writer',o.id)*25-x.sent*24+(m.displays[k]?Math.min(w.day-m.displays[k].hung,22)*2:72)
      +Math.min(16,(w.tick-x.last)/32)+Number(!x.built)*12
  })
  const a=writer.id,k=shopOf(a),g=ateliers[k],r=m.crew[a]
  const b=roll(g.staff.filter(t=>t!==a&&shiftOpen(role(t),h)),i=>
    -m.crew[i].helps*3.6-rand(w,'partner',i)*31+Math.min(12,amount(r.partners,i)*4))
  const prev=m.displays[k],choices=w.people.filter(p=>
    !m.pending.some(q=>q.by===p.id)&&available(w,p.id)&&
    (g.neighbors.includes(p.id)||p.focus===g.field||p.penchant===g.field||!p.id))
  if(!choices.length)return
  const night=inspiration(w)
  const low=Math.min(...choices.map(p=>amount(m.address,p.id)))
  const by=roll(choices,p=>{
    const i=p.id
    const friend=amount(r.contacts,i),s=p.skills[g.field]
    return rand(w,'address',a,i)*26+Number(g.neighbors.includes(i))*16+(p.focus===g.field?8:0)+s*.133-
      Math.min(29,(amount(m.address,i)-low)*5.7)+Math.min(15,friend*6)+(p.project?-4:5)
      +(night?.watchers.includes(i)?12:0)-(i===prev?.by?18:0)+(p.fieldIdea?.field===g.field&&p.fieldIdea.until>w.tick?24:0)
  }).id
  const day=w.day,n=amount(m.count,k),again=amount(r.contacts,by)
  const q={shop:k,writer:a,partner:b,by,field:g.field,phase:'sent',day,tick:w.tick,at:w.at,season:w.season,
    letter:briefs[a][1],edition:n+1,prior:again,delay:w.tick+2+Math.floor(rand(w,'stamp')*6),
    title:briefs[a][0]+(r.built?' · '+seasonName[w.season]:''),variant:Math.floor(noise(w.seed,k,day,'glaze')*7)}
  if(r.built){
    const prior=again?'你上次画的那张，我还留着。':'最近想给「'+signName(q)+'」添一点变化。'
    q.letter=prior+letterPhrases[w.season]
  }
  const me=name(w,by)
  // Show a premise that really occurred, not an invented encounter.
  const weather={rain:'这场雨把客人留在了屋檐下。',stars:'今晚是观星的好天气。',feast:'赶上集日，街坊会从这里经过。',wind:'起了大风，适合先在室内把灯架做好。'}
  q.premise=prev&&again?me+'之前帮过忙，'+writer.name+'还记得这个落款。':
    weather[w.sky]||(!prev?'想给这条街添一盏自己的灯。':'上一盏还亮着，想试试新的花样。')
  if(night){
    const spirit=messengers[night.shape]
    q.night={id:night.id,shape:night.shape,day:night.day}
    q.premise='邮局贴出了第 '+night.day+' 天的夜邮照片，'+writer.name+'认出了'+spirit.mark+'。'
    q.letter='夜邮里那只'+spirit.name+'，你在告示上看到了吗？'+spirit.ask
  }
  q.post=j.emit('shopPost',[],'post',writer.name+'寄出一封橱窗信',
    '信封上写着「'+me+'收」，盖着'+g.name+'的戳。',q.premise,
    '信送到以后，由收信人决定什么时候动笔。',{window:k,crew:[a,b],prev:[r.latest,prev?.id,night?.id],weight:2}).id
  if(night){night.reply={post:q.post,shop:k,writer:a,by,day};w.nights.answered++}
  increment(m.address,by)
  r.sent++;r.last=w.tick;r.latest=q.post
  m.planned++;m.schedule=day
  m.pending.push(q)
}
function read(j,q,p){
  const w=j.w,a=role(q.writer),g=ateliers[q.shop]
  if(w.tick<q.delay||!quiet(w,p))return
  q.read=j.emit('shopRead',[q.by],p.place,name(w,q.by)+'拆开了'+a.name+'的信',
    a.name+'写道，「'+q.letter+'」',g.name+'想做一盏新灯，缺一张画稿。','下次选活时，会多留意'+vocations[q.field].skill+'。不耽误已经接下的委托。',
    {window:q.shop,crew:[q.writer],weight:4,prev:[q.post],field:q.field}).id
  q.seen=postmark(w);q.phase='read';q.until=w.tick+44+Math.floor(rand(w,'print run',q.post)*34)
  q.expires=w.at+(q.until-w.tick)*TICK
}
export function pendingDesign(w,p){
  if(!w.circle?.on)return
  return w.windows?.pending.find(q=>q.by===p.id&&q.phase==='read'&&q.until>=w.tick)
}
// A draft never unlocks a window on its own. The selected resident has
// to finish a related piece, including any retries. Their goods stay theirs.
export function mailSketch(j,p,g,e){
  const w=j.w,q=pendingDesign(w,p)
  if(!q||q.field!==g.field||p.project?.letter!==q.read||p.project.start<=q.seen.tick)return
  q.own=g.id;q.ready=e.id;q.motif=sources[g.id]
  q.work=p.project.first
  q.message=pattern(g.name)[g.field]+'，把'+q.motif+'也描进去了。'
  q.sketch=j.emit('shopSketch',[q.by],p.place,name(w,q.by)+'把画稿寄给'+role(q.writer).name,
    q.message,'信里提到的「'+signName(q)+'」，终于找到了落笔的地方。','寄去的是图样。'+g.name+'还在自己手里。',
    {window:q.shop,weight:4,prev:[q.read,e.id,q.work],field:q.field,crew:[q.writer]}).id
  q.phase='posted';q.drawn=postmark(w);q.stamp=w.tick+4+Math.floor(rand(w,'hung',q.post)*8)
}
function hold(j,q,p){
  const w=j.w,m=w.windows,r=m.crew[q.writer]
  const why=p.project?.letter===q.read&&!p.project.done?'这件作品还没做完，没法把图样寄出去。':
    p.project?'手头还有活，赶不上这回布置了。':'这几天没找到合适的花样，先把信夹进本子里。'
  q.note=why
  q.later=j.emit('shopLater',[q.by],p.place,name(w,q.by)+'把这次约稿往后放了放',why,
    '赶不上这次换灯，先回封短信让对方放心。','沿用原来的布置。以后有空再合做。',
    {window:q.shop,weight:3,prev:[q.read],crew:[q.writer]}).id
  q.phase='later';r.latest=q.later;r.postponed++;m.held++
  q.closed=postmark(w)
}
function hang(j,q){
  const w=j.w,m=w.windows,g=ateliers[q.shop],a=role(q.writer),b=role(q.partner)
  if(w.tick<q.stamp||!canWork(q,w))return
  // Outdoor hanging waits for the wind. If it lasts a full day, place
  // the piece on a secured bracket during the next joint shift.
  if(w.sky==='wind'&&w.tick-q.stamp<48){q.wind=true;return}
  const text=name(w,q.by)+'提供了画稿，'+signature(q)+'把它做成了「'+q.title+'」。'
  q.quote=briefs[q.writer][2]
  const e=j.emit('shopLit',[],'post',g.name+'亮起了新灯',text,
    (q.wind?'把灯座加固后，':'')+b.name+'和'+a.name+'终于碰上了同一班。',
    '沿街找找'+g.shape+'。'+a.name+'说，「'+q.quote+'」',
    {window:q.shop,crew:[q.writer,q.partner],prev:[q.sketch,q.ready,q.read,m.displays[q.shop]?.id],field:q.field,weight:5})
  q.lit=e.id
  q.phase='lit';q.closed=postmark(w)
  const x=m.crew[q.writer],y=m.crew[q.partner]
  x.built++;y.helps++;x.latest=y.latest=e.id
  increment(x.contacts,q.by);increment(y.contacts,q.by)
  increment(x.partners,q.partner);increment(y.partners,q.writer)
  // A signed receipt survives the short letter shelf. Keep just the last
  // witnessed collaboration per pair, so each route can open its source.
  const links=m.links??={}
  const receipt={event:e.id,day:w.day,post:q.post,shop:q.shop,writer:q.writer,partner:q.partner,by:q.by}
  for(const [a,b] of [[q.writer,q.by],[q.partner,q.by],[q.writer,q.partner]])links[ordered(a,b)]=receipt
  increment(m.helpers,q.by);increment(m.count,q.shop);m.lit++
  m.displays[q.shop]={...q,id:e.id,hung:w.day}
  m.latest=e.id
}
export function shopStep(j){
  const w=j.w
  if(!w.circle?.on)return
  const m=w.windows??=init()
  for(const q of m.pending){
    const p=w.people[q.by]
    if(q.phase==='sent')read(j,q,p)
    else if(q.phase==='read'&&w.tick>q.until&&quiet(w,p))hold(j,q,p)
    else if(q.phase==='posted')hang(j,q)
    if(q.closed)cap(m.history,q,14)
  }
  m.pending=m.pending.filter(q=>!q.closed)
  send(j)
}
export function* shopPins(w){
  const m=w.windows
  if(!m)return
  for(const j of Object.values(m.crew))yield j.latest
  for(const row of Object.values(m.links||{}))yield row.event
  for(const q of [...m.pending,...m.history,...Object.values(m.displays)])
    for(const key of ['post','read','work','ready','sketch','lit','later'])yield q[key]
}
export function auditWindows(w,fail){
  const m=w.windows
  if(!m)return
  if(m.pending.length>5||m.history.length>14||m.lit+m.held+m.pending.length!==m.planned||
    new Set(m.pending.map(q=>q.by)).size!==m.pending.length||new Set(m.pending.map(q=>q.shop)).size!==m.pending.length)
      fail.push('window schedule')
  for(const q of [...m.pending,...Object.values(m.displays)]){
    if(!w.people[q.by]||shopOf(q.writer)!==q.shop||shopOf(q.partner)!==q.shop||
      q.writer===q.partner||!q.post||q.post>w.eid||q.phase==='posted'&&!q.sketch||
      q.sketch&&!(q.post<q.read&&q.read<q.work&&q.work<q.ready&&q.ready<q.sketch&&recipes[q.own]?.field===q.field)||
      q.lit&&!(q.lit>q.sketch&&q.lit<=w.eid))fail.push('window history')
  }
  for(const [code,row]of Object.entries(m.links||{})){
    const a=Math.floor(+code/100),b=+code%100
    if(!(a<b&&b>=20&&m.crew[b]&&[row.writer,row.partner,row.by].includes(a)&&
      [row.writer,row.partner,row.by].includes(b)&&row.event>row.post&&row.event<=w.eid&&
      (a<12?m.crew[b].contacts[a]:m.crew[b].partners[a])))fail.push('window signature')
  }
  if(Object.values(m.count).reduce((a,v)=>a+v,0)!==m.lit||Object.keys(m.displays).some(k=>!streets.includes(k)))fail.push('window display')
}
