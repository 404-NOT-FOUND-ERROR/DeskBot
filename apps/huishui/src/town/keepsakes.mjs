import {cap,check,num,flag} from '../common.mjs'
import {dressed} from '../../web/port/dresses.js'
import {looks,recipes,cast,places,vocations} from './catalog.mjs'

// A bookmark holds ids, never the private text that was in a letter. Keep the first
// experience in each category, a bounded set of recent ones and the owner's favourites.
function book(w){return w.album??={first:{},recent:[],favorites:[]}}
const name=(w,i)=>i?cast[i].name:w.name
function keep(w,e,group,kind,onlyFirst=false,key=null,signal=null){
  const m=book(w),first=!m.first[kind]
  const ref={id:e.id,group,kind,look:key||w.identity.wear,signal}
  if(first)m.first[kind]=ref
  else if(!onlyFirst)cap(m.recent,ref,60)
}
export function remember(w,e){
  const h=e.actors.includes(0),t=e.type,own=e.actors[0]===0
  if(e.id===1&&t==='change')return keep(w,e,'home','搬进小镇')
  if(e.signal&&t!=='post'){
    const m=w.inputs.find(n=>n.id===e.signal)
    if(m&&(h||['paper','borrow','inspire','rhythm'].includes(t))){
      if(t==='borrow')return keep(w,e,'shared','纸条的去向',false,null,m.id)
      if(t==='paper')return keep(w,e,'shared',e.actors.length===3?'两种猜想':'你画的小圈',false,null,m.id)
      if(t==='rhythm')return keep(w,e,'shared','作息相逢',false,null,m.id)
      if(!m.reply)return keep(w,e,'shared',({letter:'漂流信',music:'一支曲子',focus:'一起专注',recipe:'食谱夹页',visitor:'远客',alarm:'晨钟',season:'节气'})[m.k]||'来信',m.k==='focus'||m.k==='alarm',null,m.id)
    }
  }
  if(!h)return
  if(t==='wear')return keep(w,e,'wear','换上新衣')
  if(t==='wish'||t==='style'){
    const wish=w.identity.wishes.find(q=>q.id===(t==='wish'?e.id:e.prev[0]))
    return keep(w,e,'wear',t==='style'?'你改的细节':e.manual?'你的提议':'它的愿望',false,wish?.look||vocations[e.field]?.look)
  }
  if(t==='sign'&&e.title.includes('你取的'))return keep(w,e,'shared','一起起名')
  if(t==='inspire')return keep(w,e,'shared','第二天的口哨')
  if(t==='souvenir')return keep(w,e,'friends','周末早市')
  if(t==='chapter'&&own)return keep(w,e,'craft','交换手艺')
  if(t==='ready'&&own&&recipes[e.item])return keep(w,e,'craft','做成'+recipes[e.item].name,true)
  if(t==='fail'&&own)return keep(w,e,'craft','小小挫折',true)
  if(t==='home')return keep(w,e,'home','小屋添置',true)
  if(t==='repair')return keep(w,e,'friends','和好',true)
  if(['share','meet','compete'].includes(t))return keep(w,e,'friends',({share:'一份礼物',meet:'赴约',compete:'争工位'})[t],true)
  if(e.bond&&e.bond.old<36&&e.bond.value>=36)return keep(w,e,'friends','熟络起来',true)
}
export const pins=w=>w.album?[...Object.values(w.album.first),...w.album.recent,...w.album.favorites].map(r=>r.id):[]
export function favorite(w,a,lookup){
  const id=num(a.id,1,w.eid),enabled=flag(a.enabled)
  const m=book(w),selected=m.favorites.find(r=>r.id===id)
  if(enabled&&!selected){
    check(m.favorites.length<48,'最多留 48 枚书签。先摘下一枚吧。')
    const event=lookup(id)
    check(event,'这段回放已经不在了。',404)
    const live=[...Object.values(m.first),...m.recent].find(t=>t.id===id)
    const past=w.identity.changes.findLast(x=>x.id<=id)
    m.favorites.push(live||{id,group:'saved',kind:'我留下的',look:past?.look||'moon'})
  }else if(!enabled)m.favorites=m.favorites.filter(r=>r.id!==id)
  return {id,enabled}
}
export function pages(w,lookup){
  const m=w.album
  if(!m)return []
  const first=Object.values(m.first),set=new Set(m.favorites.map(r=>r.id))
  return [...new Map([...m.favorites,...m.recent,...first].map(r=>[r.id,r])).values()].sort((a,b)=>b.id-a.id)
    .map(r=>{
      const event=lookup(r.id)
      return event?{...r,event,favorite:set.has(r.id),first:first.some(t=>t.id===r.id),
        tracked:!!r.signal&&w.inputs.some(n=>n.id===r.signal)}:null
    }).filter(Boolean)
}
// Follow an explicit link to a product, page or change of outfit. No loose semantic
// matching on private notes, URLs, coordinates, user names or saved chat transcripts.
export function recall(w,question,who,lookup){
  if(typeof question!=='string'||question.length>160)return null
  const q=question,p=w.people[who],local=s=>s.replaceAll(name(w,who),'我')
  const at=(id,line)=>{const fact=id&&lookup(id);return fact?{fact,line:typeof line==='function'?line(fact):line}:null}
  const first=/第一次|最先|最初|第一张|第一回|最早|刚来|第一件|第一份/.test(q)
  const back=/记得|还记|之前|以前|过去|上回|上次|那次|那张|后来|原来|后来呢|当时|那块|还留着/.test(q)||first
  const n=p.study?.now,b=p.study?.books.at(-1)
  if(/手记|这本|正在学|最近学|跟谁学|拿手|在学什么|在练什么/.test(q)&&n?.aim){
    const learned=b&&b.learned===n.aim
    const line=(learned?'上次和'+name(w,b.friend)+'碰头，记下了'+recipes[n.aim].name+'的做法。':'这本叫《'+n.heading+'》。')+
      (n.hits?'这阵子我做了 '+n.hits+' 次'+recipes[n.aim].name+'。':'我想把'+recipes[n.aim].name+'好好练一遍。')
    return at(n.refs.at(-1)||b?.id||1,line)
  }
  if(back&&!who&&/招牌|取的名字|摊名|起的名字/.test(q)){
    const signs=(w.markets?.named||[]),sig=first?signs[0]:signs.findLast(t=>q.includes(t.name))||signs.at(-1)
    if(sig)return at(sig.id,'记得。你起的「'+sig.name+'」，边上留了个地方画'+sig.drawing+'。')
  }
  if(back&&!who&&/纸条|草图|尺寸|清单|色样|路线|那张图|字条|卡扣|漂流信|写的信|唱片|那首歌|那支曲/.test(q)){
    const kind=/漂流信|写的信/.test(q)?'letter':/唱片|那首歌|那支曲/.test(q)?'music':'paper'
    const all=w.inputs.filter(t=>t.k===kind&&t.receiver===0&&t.reply)
    const list=all.filter(t=>q.includes(t.value))
    const hit=list.length?list:all
    const t=first?hit[0]:hit.at(-1)
    if(t){
      const trace=(t.echoes||[]).map(e=>lookup(e.id)).filter(Boolean)
      const last=trace.findLast(r=>['sell','ready','share','trade','deliver','reserve','meet','borrow','fail','inspire','wish','start'].includes(r.type))
      return at(last?.id||t.reply,r=>'记得，'+(kind==='paper'?'那张':kind==='music'?'那段':'信里的')+t.human+'。'+local(r.id===t.reply?r.story:r.title+'。'))
    }
    const label={paper:'两种猜想',music:'一支曲子',letter:'漂流信'}[kind]
    const old=w.album?.first[label]
    if(old)return at(old.id,r=>'我还记得第一次。'+local(r.story))
  }
  const named=back&&!who&&w.identity.changes.findLast(c=>c.role&&q.includes(c.role))
  if(back&&!who&&(named||/以前穿|以前的样子|换装|换壳|换过|青蛙|泡芙蛙|宇航员|小羊|背带兔|月亮保管员|前一身|上一身/.test(q))){
    const now=dressed(w.identity)?.role?.name||looks[w.identity.wear].name
    const key=[['frog',/泡芙蛙|青蛙/],['cosmo',/宇航/],['lamb',/羊/],['leaf',/兔/],['moon',/月亮保管员/]].find(([,re])=>re.test(q))?.[0]
    const history=w.identity.changes.filter(t=>named?t.role===named.role:!key||t.look===key)
    const old=first?history[0]:history.at(-1)
    if(old)return at(old.id,'那天我从'+(old.fromRole||looks[old.from].name)+'换成了'+(old.role||looks[old.look].name)+'。现在穿的是'+now+'。')
    if(key==='moon')return at(1,'刚搬来那天，我就抱着那颗月亮。')
    if(key&&w.identity.collection.includes(key)){
      const also=w.identity.wishes.find(a=>a.status==='worn'&&a.look===key)
      return at(also?.id||1,'记得，'+looks[key].name+'还在衣橱里呢。')
    }
    if(key)return {line:'我还没穿过'+looks[key].name+'。现在这身是'+now+'。',fact:null}
  }
  if(back){
    const key=Object.keys(p.study?.works||{}).find(k=>q.includes(recipes[k].name))
    if(key){
      const rec=p.study.works[key]
      return at(first?rec.first:rec.last,r=>'第 '+r.day+' 天，在'+places[r.place].name+'。'+local(r.title)+'。'+local(r.story))
    }
  }
  return null
}
