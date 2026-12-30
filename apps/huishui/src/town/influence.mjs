// A meeting may leave a working habit. There is no global awareness of
// the news, no extra recipient roll, and no extra turn or source credit.
import {tendRoof,saveRoofPage,checkRoof} from './rooftop.mjs'
import {fileWrapper,considerParcel,cameBack,hearBack,parcelPins,checkParcels} from './parcels.mjs'
import {bindFirst,preserve,foldVisit,foldPaper,checkCabinet} from './folds.mjs'
import {noise} from '../common.mjs'
import {cast,recipes,specialty} from './catalog.mjs'
import {notice,recognize,sharedPins,checkShared} from './partners.mjs'
import {threads} from '../../web/port/pegs.js'
import {objects} from '../../web/port/omens.js'
import {handmarks,variations,ideaOf} from '../../web/port/handmarks.js'

const conversations=new Set(['meet','talk','help','repair','chapter','thanks'])
const history=()=>({v:1,pages:[],shelf:{},last:-999,lastReply:-999})
const port=(w,a)=>cast[a]?.name
const sheet=(w,id)=>w.hands?.pages.find(p=>p.id===id)
const fact=e=>({id:e.id,tick:e.tick,day:e.day,at:e.at,place:e.place,...(e.sky?{sky:e.sky}:{}),...(e.outfit||e.look?{look:e.outfit||e.look}:{})})
const standing=(w,who)=>w.ties[who]?.value||0
const ongoing=(w,m)=>m.until>=w.tick&&!m.habit&&!m.closed
const seen=(w,m)=>w.hands?.pages.some(t=>t.from===m.from)
const visitor=(w,d)=>w.people[d]?.id===d&&d!==0
const grace=48*7
// A sheet can outlive the wish which once held it. Move it to another
// edition of the same motif, a friend's cabinet or a retained parcel.
export function retireSheet(w,saved){
  if(!saved||!w.hands)return
  const wish=w.identity.wishes.findLast(q=>q.habit?.id===saved.id)
  if(wish)wish.folded=saved
  else if(!preserve(w,saved)){
    fileWrapper(w.hands,saved)
    saveRoofPage(w.hands,saved)
  }
}
const compact=w=>{
  const s=w.hands
  while(s.pages.length>14) {
    const keep=new Set(Object.values(s.shelf))
    for(const m of s.pages)if(m.invite&&!m.market)keep.add(m.id)
    const i=s.pages.findIndex(p=>!keep.has(p.id)&&!ongoing(w,p)&&!p.active&&!p.taken&&!p.returning&&!p.branching)
    if(i<0)break
    const [saved]=s.pages.splice(i,1)
    retireSheet(w,saved)
  }
}

// One object can suggest two different uses. A neighbour's trade, their
// practice and our own work so far tip the choice. Read the facts at the
// meeting and store the winning lens, without drawing from the town RNG.
export function interpret(w,who,m,recent=[]){
  const friend=cast[who],self=w.people[0]
  const routes=[handmarks[m.k],variations[m.k]].flatMap((idea,i)=>{
    const key=idea?.key,r=recipes[key]
    if(!r||recent.some(t=>t.key===key&&ongoing(w,t)))return []
    const field=r.field
    const familiar=w.people[who].study?.works[key]?.count||0
    const practice=self.study?.works[key]?.count||0
    const local=specialty[who]?.includes(key)
    const match=friend.field===field
    const score=(i?0:3)+(local?6:0)+(match?7:0)+(self.focus===field?2:0)+
      Math.min(familiar,4)+(practice?1:0)+4*noise(w.seed,'facet',who,m.id,key)-
      (recent.some(t=>t.key===key)?6:0)-(recent.at(-1)?.field===field?2:0)
    return [{otherWay:!!i,key,field,sourceField:m.field,familiar,practice,match,local,score}]
  }).sort((a,b)=>b.score-a.score)
  if(!routes.length)return
  const {score,...picked}=routes[0]
  return picked
}

// The maker and the protagonist must both be at a real encounter. A note
// entrusted to a different resident stays out of the protagonist's notebook.
function findThread(w,e,who) {
  const journal=w.hands
  if(journal&&(w.tick-journal.last<106||journal.pages.filter(m=>ongoing(w,m)).length>=2))return
  if(standing(w,who)<-4||!w.tidings?.kept?.length)return
  const recent=journal?.pages.slice(-4)||[]
  const options=[]
  for(const m of w.tidings.kept){
    if(m.who!==who&&m.who!==0||m.tick>=w.tick||w.tick-m.tick>grace||seen(w,m))continue
    if(recent.some(t=>t.k===m.k))continue
    const lens=interpret(w,who,m,recent)
    if(!lens)continue
    const d=w.tidings.recent.find(t=>t.id===m.from)
    if(!d?.work||d.work.id!==m.id||d.owner!==undefined&&d.owner!==0||d.find?.who==null)continue
    // Memories with a real intermediary, the right craft or a handmade
    // example on hand are easier to recall. Ties use stable local noise.
    const score=(d.ridge?(m.who===who?17:9):0)+(m.who===who?11:0)+(d.owner===0?12:0)+(m.field===e.field?6:0)+
      (m.field===cast[who].field?6:0)+(d.use?2:0)+
      (recent.at(-1)?.field===m.field?-8:0)-(w.tick-m.tick)/48+
      5*noise(w.seed,'learn',who,m.id,e.tick)
    options.push({m,d,score,lens})
  }
  return options.sort((a,b)=>b.score-a.score)[0]
}

export function witness(w,e){
  if(w.edition!==4||!w.tidings||e.actors.length!==2||!e.actors.includes(0))return
  const who=e.actors.find(i=>i!==0)
  if(!visitor(w,who))return
  const s=w.hands
  if(e.type==='miss'||e.type==='compete'){
    const old=s?.pages.findLast(p=>p.who===who&&ongoing(w,p))
    if(old&&!old.break){old.break=fact(e);old.pause=w.tick+24}
    return
  }
  if(!conversations.has(e.type)||e.actors.some(i=>w.people[i].place!==e.place||w.people[i].action==='sleep'))return
  if(standing(w,who)<-4)return
  notice(w,e,who)
  if(s?.next)return
  // A response needs another conversation after the first successful try.
  const previous=s?.pages.findLast(p=>p.who===who&&!p.reply&&p.first&&w.tick-p.first.tick>=8&&
    w.tick-p.first.tick<=48*10&&w.tick>=(p.pause||0))
  if(previous&&w.tick-s.lastReply>=72&&standing(w,who)>=0){
    s.next={reply:previous.id,met:fact(e),who}
    return
  }
  // The companion doesn't learn of a neighbour's result at a distance.
  const returner=s?.pages.findLast(p=>p.who===who&&!p.returned&&p.answer&&
    w.tick>p.answer.tick&&w.tick-p.answer.tick<=48*14&&w.tick>=(p.pause||0))
  if(returner&&w.tick-s.lastReply>=72&&standing(w,who)>=0){
    s.next={returned:returner.id,met:fact(e),who}
    return
  }
  const q=findThread(w,e,who)
  if(!q){
    if(standing(w,who)>=2&&cameBack(w,who,fact(e)))return
    if(standing(w,who)>=6&&['meet','talk','thanks','chapter'].includes(e.type))foldVisit(w,who,fact(e))
    return
  }
  const {d,m,lens}=q
  const h=w.hands??=history()
  h.next={who,from:d.id,...lens,k:m.k,source:d.src,category:d.cat,
    via:d.carrier,...(d.ridge?{ridge:d.ridge}:{}),owner:d.owner===0,found:d.find.who,maker:m.who,inlay:m.id,met:fact(e),
    topic:e.title,trail:d.route.map(t=>({kind:t.kind,who:t.who,...fact(t)}))}
}

// Option scoring is local to the choice of recipe. Fatigue, appointments,
// stock, work sites, unfinished jobs and player requests keep their priority.
function bonus(w,p,m) {
  if(m.pause>w.tick||w.tick-m.met.tick<1||p.idea?.recipe&&p.idea.until>=w.tick)return 0
  if(p.id) {
    if(m.who!==p.id||!m.reply||m.taken||m.answer||w.tick-m.reply.tick>192)return 0
    return 10+(p.focus===m.field?2:0)
  }
  if(m.habit){
    if(w.hands.shelf[m.field]!==m.id)return 0
    return Math.max(0,5-Math.floor((w.day-m.habit.day)/6))
  }
  if(!ongoing(w,m)||m.active||m.first?.day===w.day)return 0
  const affinity=Math.min(5,Math.max(0,Math.floor(standing(w,m.who)/16)))
  return 15+affinity+(m.reply?4:0)+(m.first?2:0)-Math.floor(Math.max(0,w.tick-m.met.tick)/88)
}

// Practice transfers to other work in the same craft. A first-hand
// exchange reinforces that for a while, even if nobody changes clothes.
// Only the strongest influence counts. This avoids a positive feedback
// loop from piling up many souvenirs or repeatedly talking to one person.
function transfer(w,p,m){
  if(p.id||!m.habit||w.hands.shelf[m.field]!==m.id||w.tick<(m.pause||0)||
    p.idea?.field&&p.idea.until>=w.tick)return 0
  const anchor=m.returned||m.habit
  const strength=7+(m.reply?2:0)+(m.returned?3:0)
  return Math.max(0,strength-Math.floor(Math.max(0,w.day-anchor.day)*1.5))
}

export function weigh(w,p,list) {
  const s=w.hands
  const rank=(a,b)=>b.value-a.value
  if(!s)return list.sort(rank).slice(0,3)
  const base=list.reduce((x,y)=>x.value>=y.value?x:y)
  const other=base.key,score=base.value
  const preferred=new Map(),school=new Map()
  for(const m of s.pages){
    const cross=transfer(w,p,m)
    if(cross>(school.get(m.field)?.add||0))school.set(m.field,{m,add:cross,branch:true})
    const add=bonus(w,p,m)
    if(!add||add<=(preferred.get(m.key)?.add||0))continue
    preferred.set(m.key,{add,m})
  }
  for(const item of list){
    const classmate=school.get(recipes[item.key].field)
    if(classmate&&classmate.m.key!==item.key&&classmate.add>(preferred.get(item.key)?.add||0))preferred.set(item.key,classmate)
    const a=preferred.get(item.key)
    if(a)item.value+=a.add
  }
  list.sort(rank)
  const chosen=list[0],a=preferred.get(chosen.key)
  if(a){
    const {m,add}=a,idea=ideaOf(m)
    const origin=p.id?m.reply.id:m.returned?.id||m.habit?.id||m.reply?.id||m.first?.id||m.id
    const decisive=other!==chosen.key
    // These are paired rankings of exactly this tick's unaltered candidates.
    // Never turn a tie or a consensual rerun into a fictitious life event.
    chosen.trace={id:m.id,...(a.branch?{branch:true}:{}),other,decisive,gain:add,gap:+Math.max(0,score-(chosen.value-add)).toFixed(3)}
    chosen.prev=[origin,...chosen.prev]
    if(decisive)chosen.why=p.id?'上次和'+w.name+'说起「'+idea.title+'」，我也想试试。':
      a.branch?'上回练过'+recipes[m.key].name+'。这回我想把「'+idea.title+'」用在'+recipes[chosen.key].name+'上。':
      m.habit?'又想照着「'+idea.title+'」的老习惯做一回。':
      m.first?'上次和'+port(w,m.who)+'说起的「'+idea.title+'」，我想再做一回。':
      '记得和'+port(w,m.who)+'说起的'+objects[m.k].work+'。'+idea.want
  }
  if(p.id&&s.parcels?.length)considerParcel(w,p,list,preferred)
  return list.slice(0,3)
}

export function started(w,p,e,trace) {
  if(!trace)return
  const m=sheet(w,trace.id)
  if(!m||m.field!==e.field||m.key!==e.item&&!trace.branch)return
  const {other,gain,gap,decisive}=trace
  const row={...fact(e),other,gain,gap,decisive}
  if(trace.branch)m.branching={...row,key:e.item}
  else if(p.id)m.taken=row
  else if(m.habit)m.returning=row
  else {
    m.active=row
    m.plan??=row
    if(decisive&&!m.switched)m.switched=row
  }
  p.project.imprint=m.id
}

export function completion(w,p,e){
  const m=sheet(w,p.project?.imprint)
  if(!m||!e.prev.includes(p.project.first))return
  if(!p.id&&m.branching?.id===p.project.first&&m.branching.key===e.item){
    if(!m.branch||!m.branch.start.decisive&&m.branching.decisive)m.branch={...fact(e),start:m.branching}
    delete m.branching
    return
  }
  if(e.item!==m.key)return
  const row=p.id?m.taken:m.active||m.returning
  if(row?.id!==p.project.first)return
  if(p.id){
    m.answer={...fact(e),start:row}
    delete m.taken
  }else if(m.habit){
    m.recalled={...fact(e),start:row}
    delete m.returning
  }else{
    const attempt={...fact(e),start:row}
    if(!m.first)m.first=attempt
    else if(m.first.day!==w.day)m.repeat=attempt
    delete m.active
  }
}

export function contactBias(w,a,b){
  if(a&&b||!w.hands)return 0
  const p=w.hands.pages.findLast(m=>m.who===(a||b)&&m.first&&!m.reply&&w.tick-m.first.tick<240)
  const ordinary=p&&(!p.pause||p.pause<=w.tick)?8:0
  // A neighbour can recognize the addressee from the impression on
  // the envelope. This only breaks ties in an existing choice of partner.
  // Nobody travels or drops a prior commitment just because of a mark.
  const who=a||b,s=w.hands
  if(w.people[a].place!==w.people[b].place||standing(w,who)<0)return ordinary
  const answer=s.pages.findLast(m=>m.ridge&&m.who===who&&m.answer&&!m.returned&&
    w.tick>m.answer.tick&&w.tick-m.answer.tick<=48*14&&w.tick>=(m.pause||0))
  if(answer&&w.tick-s.lastReply>=72)return Math.max(ordinary,12)
  if(w.tick-s.last<106||!w.tidings||s.pages.filter(m=>ongoing(w,m)).length>=2)return ordinary
  const mail=w.tidings.kept.findLast(t=>t.stamp&&t.who===who&&w.tick>t.tick&&w.tick-t.tick<=grace)
  if(!mail||seen(w,mail)||s.pages.slice(-4).some(v=>v.k===mail.k))return ordinary
  return Math.max(ordinary,16-1.5*(w.tick-mail.tick)/48)
}

function conversation(j,q){
  const w=j.w,s=w.hands
  if(q.returned){
    const m=sheet(w,q.returned)
    if(!m||!m.answer||m.returned)return
    const who=port(w,m.who),idea=ideaOf(m),item=recipes[m.key]
    const e=j.emit('handReturn',[0,m.who],q.met.place,who+'捎回了一点心得',
      who+'把纸角摊开，指着'+idea.feature+'。做'+item.name+'时，'+who+'也照着试了一次。',
      '上回听'+w.name+'说起，回去亲手做过，今天又碰见了。','两个人在纸上各添了一笔。',
      {prev:[q.met.id,m.answer.id,m.reply.id],weight:6,field:m.field,item:m.key})
    m.returned={...fact(e),met:q.met}
    s.lastReply=w.tick
    return
  }
  if(q.reply){
    const m=sheet(w,q.reply)
    if(!m||m.reply)return
    const item=recipes[m.key],idea=ideaOf(m)
    const e=j.emit('handReply',[0,m.who],q.met.place,port(w,m.who)+'也想试一遍',
      w.name+'说起上回做的'+item.name+'。'+port(w,m.who)+'在纸角描了'+idea.feature+'，说想带回去试一试。',
      '又见面了，第一回试的做法终于有人听。','对方还要看手里的活儿和材料。',
      {prev:[q.met.id,m.first.id,m.id],weight:4,field:m.field,item:m.key})
    m.reply={...fact(e),met:q.met}
    s.lastReply=w.tick
    return
  }
  const {who,k,maker,met,inlay,key,field}=q,v=objects[k],idea=ideaOf(q)
  const a=maker===0?w.name:port(w,maker)
  const pal=cast[who],name=pal.name
  const hint=q.familiar?name+'聊起自己做过的'+recipes[key].name+'。':
    q.match?name+'从'+pal.job+'的角度想了个用法。':
    name+'在纸上画出'+ideaOf(q).feature+'。'
  const e=j.emit('handNote',[0,who],met.place,'记下「'+idea.title+'」',
    (q.ridge?'看着信封上的'+ideaOf(q.ridge).feature+'，':'')+a+'提起用'+v.item+'做的'+v.work+'。'+hint+w.name+'想了想，“'+idea.want+'”',
    q.topic+'。','想找个空当试做'+recipes[key].name+'，先把眼下的事办完。',{prev:[met.id,inlay],field,item:key,weight:4})
  s.pages.push({...q,...fact(e),until:w.tick+48*8})
  s.last=w.tick
}

export function finishImpressions(j) {
  const w=j.w,s=w.hands
  if(!s)return
  hearBack(j)
  foldPaper(j)
  recognize(j)
  if(s.next){const q=s.next;delete s.next;conversation(j,q)}
  for(const m of s.pages){
    for(const [slot,actor]of [['active',0],['branching',0],['returning',0],['taken',m.who]]){
      if(m[slot]&&w.people[actor].project?.first!==m[slot].id)delete m[slot]
    }
    if(!m.habit&&m.repeat){
      const idea=ideaOf(m),item=recipes[m.key]
      const e=j.emit('handHabit',[0],m.repeat.place,'留下了'+idea.feature,
        '第'+m.first.day+'天试过一次。今天又做了'+item.name+'，'+w.name+'把画着'+idea.feature+'的纸片夹在了窗边。',
        '换了个日子，还会自己想起「'+idea.title+'」。','这个小习惯会影响往后的选择，久了也可能淡下来。',
        {prev:[m.repeat.id,m.first.id,m.id],weight:7,field:m.field,item:m.key})
      m.habit=fact(e)
      s.shelf[m.field]=m.id
    }else if(!m.habit&&!m.active&&w.tick>m.until)m.closed??=w.day
  }
  bindFirst(w)
  tendRoof(w)
  compact(w)
}

export function habit(w,field){
  const m=sheet(w,w.hands?.shelf[field])
  if(!m?.habit)return
  const {k,key,who,id}=m
  return {k,key,who,id,otherWay:m.otherWay,day:m.habit.day,at:m.habit.at,evidence:m.habit.id,title:ideaOf(m).title,feature:ideaOf(m).feature}
}

export function handPins(w){
  const pins=parcelPins(w)
  for(const m of threads(w)){
    pins.push(m.fold?.id,m.fold?.met.id,...sharedPins(m),m.id,...m.trail.map(t=>t.id),m.met.id,m.reply?.met.id,m.returned?.met.id)
    for(const f of ['break','plan','switched','active','first','repeat','habit','reply','taken','answer','returned','branching','branch','returning','recalled']){
      const t=m[f]
      if(t)pins.push(t.id,t.start?.id)
    }
  }
  for(const wish of w.identity?.wishes||[])if(wish.habit)pins.push(wish.habit.evidence,wish.habit.id)
  return pins.filter(Boolean)
}
export function checkHands(w,errors){
  const s=w.hands
  if(!s)return
  checkRoof(w,errors)
  checkCabinet(w,errors)
  checkParcels(w,errors)
  const from=new Set()
  for(const q of w.identity.wishes)if(q.folded&&(
    q.folded.id!==q.habit?.id||q.folded.habit?.id!==q.habit.evidence||
    s.pages.some(t=>t.id===q.folded.id)))errors.push('kept page '+q.id)
  for(const m of threads(w)){
    checkShared(w,m,errors)
    if(from.has(m.from)||!visitor(w,m.who)||m.key!==ideaOf(m)?.key||recipes[m.key]?.field!==m.field)errors.push('trace '+m.id)
    if(m.trail[0]?.id!==m.from||m.trail.at(-1)?.id!==m.inlay||m.inlay>=m.met.id||m.met.id>=m.id)errors.push('source '+m.id)
    if(m.habit&&(!m.first||!m.repeat||m.repeat.day<=m.first.day||m.habit.id<=m.repeat.id))errors.push('practice '+m.id)
    for(const t of [m.plan,m.first?.start,m.repeat?.start,m.answer?.start,m.recalled?.start,m.branch?.start])if(t&&
      (t.id<=m.id||t.gap>t.gain+.001||t.decisive!==(t.other!==(t.key||m.key))))errors.push('choice '+t.id)
    if(m.returned&&(!m.answer||m.answer.id>=m.returned.met.id||
       m.returned.met.id>=m.returned.id))errors.push('return '+m.id)
    if(m.branch&&(!m.habit||recipes[m.branch.start.key].field!==m.field||
       m.branch.start.id<=m.habit.id))errors.push('branch '+m.id)
    from.add(m.from)
  }
  for(const [field,id] of Object.entries(s.shelf))if(!sheet(w,id)?.habit||sheet(w,id)?.field!==field)errors.push('shelf '+id)
  if(s.pages.length>16||handPins(w).some(i=>!Number.isSafeInteger(i)||i>w.eid||i<=0))errors.push('hand memory')
}
