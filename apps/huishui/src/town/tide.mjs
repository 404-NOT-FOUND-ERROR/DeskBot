// The workshop keeps working if nobody answers a wish. All consequences are
// facts committed by the simulation. A thought can bias a decision, never create a result.
import {terraceCatalog,yardDay,setYard,yardPins,checkYard} from './terrace.mjs'
import {fishBook,playPond,prints,noticeLamp,auditPond} from './tidelights.mjs'
import {cap,choose,noise,check,num,one,find,digest,hour,clamp} from '../common.mjs'
import {cast,fields,places,recipes,goods,vocations,looks} from './catalog.mjs'

export const flowers={
  honey:{name:'奶糖蓟',field:'baker',tint:0,detail:'花蕊有一股焦糖香'},
  star:{name:'坠星兰',field:'sky',tint:1,detail:'花瓣上藏着一圈亮点'},
  tide:{name:'青潮铃',field:'maker',tint:2,detail:'吹过花心的小风会响'},
  mist:{name:'雾桃菊',field:'botany',tint:3,detail:'一朵花里叠了两种春天'}
}
export const islets={
  bell:{name:'听风礁',mark:'铜铃',seed:'tide',finds:['浮鲸留下的水纹','系在树梢的铜铃','一片蜷起来的浪花']},
  starlit:{name:'落星庭',mark:'星砂',seed:'star',finds:['星盘下的一弯新月','一块热乎乎的星砂','飞不走的蓝蝴蝶']}
}
export const hues=['橘子蜜','星蓝','湖心绿','胭脂桃','紫苏','珊瑚']
export const icons={baker:'面包云',sky:'星轨',maker:'螺旋贝',botany:'双生叶'}
export const furniture=['seat','table','pot','radio','shelf','lamp','print']
export const glints=['月光','橘子汽水','青瓷','葡萄夜']
export const portCatalog={yard:terraceCatalog,fishBook,flowers,islets,icons,hues,glints,furniture}
const objectNames={seat:'云朵沙发',table:'茶几',pot:'花盆',radio:'留声机',shelf:'书架',lamp:'月牙灯',print:'画架'}
const positions=[[1,1],[1,2],[3,0],[0,2],[0,0],[0,1],[3,1]]
export function newHome(){
  return {palette:0,spots:Object.fromEntries(furniture.map((k,i)=>[k,{x:positions[i][0],z:positions[i][1],r:0}])),art:null,vase:null}
}
export function initTide(w){
  const z=w.tide??={v:1,thoughts:[],work:[],facts:[],memory:cast.map(()=>[]),lastShare:-9,notes:[],trips:[],garden:[null,null,null],seeds:{honey:2,star:0,tide:0,mist:2},house:newHome(),stamps:[],letters:[],imported:[],seen:[],known:[],made:0,used:0,ideas:0}
  if(!z.pond)prints(z)
  return z
}
const moment=(e)=>({id:e.id,day:e.day,tick:e.tick,type:e.type,item:e.item,field:e.field,place:e.place,who:e.actors[0]})
const marked=new Set(['nightMail','cornerLook','paperFold','paperFound','shopRead','shopSketch','shopLater','excursion','fieldBack','postTrip','thanks','repair','laneFair','yardStop','yardRead','lamp','ready','fail','fair','sign','meet','compete','deliver','share','chapter','borrow','sell','witness','print','copy','adopt','bloom','vase','visit','remember','souvenir','gift','sow','pattern','wish','response','wear','found','postal','echo','trial','rethink','doubt','promiseKept'])
const significant=new Set(['cornerLook','paperFold','paperFound','shopSketch','excursion','fieldBack','postTrip','thanks','repair','laneFair','yardRead','lamp','print','copy','adopt','bloom','gift','remember','wish','wear','trial','echo','postal','doubt','found','rethink','promiseKept'])
const privateTypes=new Set(['paperFold','shopRead','shopSketch','shopLater','fieldBack','thanks','repair','yardStop','yardRead','lamp','trial','doubt','wish','wear','sign','sow','vase','souvenir','rethink','found','postal','echo','remember','promiseKept','gift','pattern','bloom'])
const canObserve=(p,e)=>!['depart','returning'].includes(p.action)&&!privateTypes.has(e.type)&&p.action!=='sleep'&&p.place===e.place&&e.place!=='home'
const co=(p,h)=>p.id!==h.id&&p.place===h.place&&h.action!=='sleep'&&p.action!=='sleep'
const relevant=e=>e.actors.includes(0)
const own=(w,who,id)=>w.tide?.memory[who]?.find(s=>s.id===id)
export function awareness(w,i,e){
  if(!e)return null
  if(e.actors.includes(i))return {id:e.id,how:'在场',day:e.day}
  if(['nightMail','shopLit','festival','weather','request'].includes(e.type))return {id:e.id,how:'公告',day:e.day}
  return own(w,i,e.id)||w.tide?.known?.findLast(t=>t.to===i&&t.id===e.id)||null
}
// Record only bounded references. Retellings cite the real conversation in which they travelled.
export function observe(w,e){
  const z=w.tide
  if(!z)return
  if(marked.has(e.type)){
    if(relevant(e)){
      if(significant.has(e.type))cap(z.notes,{...moment(e),title:e.title,story:e.story,prev:e.prev,others:e.actors.filter(i=>i)},40)
      if(['laneFair','ready','fail','fair','sign','meet','compete','share','deliver','adopt','bloom','gift','found','echo','lamp','yardRead','chapter','borrow','postal','promiseKept'].includes(e.type))
        cap(z.facts,{...moment(e),friend:e.actors.find(i=>i!==0),key:e.type==='fair'&&e.weight===9&&e.story.includes('认出')?'recognized':undefined},28)
    }
    if(relevant(e)||e.weight>=7||['cornerLook','paperFold','paperFound','shopRead','shopSketch','shopLater','laneFair','thanks','repair','fieldBack','postTrip'].includes(e.type))for(const p of w.people){
      const actor=e.actors.includes(p.id)
      if(actor||canObserve(p,e))cap(z.memory[p.id],{id:e.id,day:e.day,how:actor?'在场':'路过',type:e.type,place:e.place,open:!privateTypes.has(e.type)&&e.place!=='home'},16)
    }
  }
  if(['meet','talk','chapter','help'].includes(e.type)&&e.actors.length===2&&z.lastShare+4<=w.tick){
    const [a,b]=e.actors
    if(!co(w.people[a],w.people[b]))return
    for(const [from,to] of [[a,b],[b,a]]){
      const t=z.memory[from].findLast(t=>t.open&&t.how!=='听说'&&t.id!==e.id&&t.day>=w.day-4&&!own(w,to,t.id))
      if(t){
        const q={...t,how:'听说',via:e.id,from,told:w.day,open:false}
        cap(z.memory[to],q,16);cap(z.known,{...q,to},14);z.lastShare=w.tick;break
      }
    }
  }
  const t=z.thoughts.at(-1)
  if(!t||e.actors[0]!==0||e.item!==t.key)return
  if(e.type==='start'&&t.status==='open'&&e.prev.includes(t.id)){t.start=e.id;t.status='trying'}
  if(t.status==='trying'&&e.type==='fail'){t.fault=e.id;t.mishaps++}
  if(t.status==='trying'&&e.type==='ready'&&e.prev.includes(t.start)){t.status='done';t.finish=e.id;t.end=w.tick}
}

const lastOf=(z)=>z.thoughts.at(-1)
const pair=(a,b)=>Math.min(a,b)*100+Math.max(a,b)
const interest=(w,p)=>w.ties[pair(0,p.id)]?.value||0
const useAs=['','面包袋的封口','旧货架的签条','育苗盆的标签','夜航图的图例','送件单上的路标','船帆的补丁','装鱼的木箱','茶罐的封签','果酱瓶上的纸标','面粉袋的记号','工具匣的锁扣']
const tell=['','今天最后一只面包，我把封口那一截剪下来留了。','有个铁盒一直没名字。现在叫它小小画廊。','这盆朝北。等它开花，我再画一笔。','星图上，贴着它的地方可以靠岸。','就算下雨把字淋花了，我还认得这个记号。','补在帆角，往回开的时候，岸上先看见它。','木箱能还我，画先留你那里。','还没点茶，熟客就指着那罐笑了。','最后一勺果酱都刮干净了，瓶子舍不得扔。','面粉再白，也盖不住那个印子。','刻的时候，最小那一笔差点听漏了。']
const pattern=(w,item,source,refs)=>{
  const g=recipes[item],z=w.tide,story=z.facts.findLast(f=>['found','bloom','gift','echo'].includes(f.type)&&refs.includes(f.id))
  const echo=z.letters.find(t=>t.returned===story?.id)?.pattern
  return {shape:g.field,tint:(source?.tint??echo?.tint??Math.floor(noise(w.seed,'ink',z.made,item)*hues.length)),edge:Math.floor(noise(w.seed,'scallop',z.made,item)*3),detail:story?.field||choose(fields,w.seed,z.made,'ink'),item}
}
const desc=x=>hues[x.tint]+icons[x.shape]
const cardKind=(f)=>({baker:'一张烘焙纸',sky:'一张夜航图',maker:'一块木片',botany:'一页压花纸'})[f]
export function effort(w,p,g){
  const t=w.tide&&lastOf(w.tide)
  if(!p.id&&t&&t.status==='open'&&t.key===g.id&&t.until>=w.tick)
    return {value:t.score,why:t.why,prev:t.id}
  const u=w.tide?.work.findLast(a=>a.use?.by===p.id&&a.use.day+2>=w.day&&a.pattern.shape===g.field)
  if(u)return {value:6,why:'还想再用一次那枚'+desc(u.pattern)+'。',prev:u.use.id}
  const h=w.tide?.gifts?.findLast(a=>a.friend===p.id&&a.until>=w.tick&&flowers[a.key].field===g.field)
  if(h)return {value:11,why:'想把收到的'+flowers[h.key].name+'也画进去。',prev:h.arrived}
}
const eligible=(w,t)=>!t||t.status==='done'&&t.end+48<=w.tick||t.status==='changed'&&t.end+24<=w.tick
const persona=[
  '我想让人一眼认出我的那一份。','先把这点不顺手弄明白。','我想把两种手艺画在同一张纸上。','要是能给别人派上用场就好了。'
]
// These are the only targets a model may suggest. Titles, player names and
// private mail are deliberately absent. The sign and order ids are not prompts.
export function candidates(w,manual=false){
  const z=w.tide,now=w.tick,rows=z.facts.filter(x=>now-x.tick<=336),t=lastOf(z)
  const life=rows.filter(f=>recipes[f.item]&&f.who===0&&['ready','fail','compete','share','deliver'].includes(f.type))
  if(!life.length||rows.length<2)return []
  if(!manual&&!eligible(w,t))return []
  if(manual&&t?.status==='trying')return []
  const recent=z.thoughts.slice(-3).map(q=>q.key),p=w.people[0],list=[]
  const add=(g,reason,a,b,line,base)=>{
    if(!g||!a||!b||a.id===b.id||list.some(l=>l.key===g.id)||p.project?.key===g.id)return
    const refs=[a,b].map(e=>e.id)
    const evidence=[a,b].map(e=>({id:e.id,type:e.type,day:e.day,item:recipes[e.item]?.name,skill:vocations[e.field]?.skill,sign:e.key}))
    const score=base-recent.filter(k=>k===g.id).length*17+noise(w.seed,'notion',a.id,b.id,g.id)*12
    list.push({key:g.id,skill:vocations[g.field].skill,name:g.name,refs,reason,thought:persona[reason],why:line,expect:'找机会再做'+g.name+'，把'+g.motif+'画成记号。',evidence,score})
  }
  const before=(a)=>rows.findLast(f=>f.id!==a.id&&f.field&&f.type!=='sign')||rows.findLast(f=>f.id!==a.id)
  const latest=life.at(-1)
  const market=rows.findLast(f=>f.key==='recognized')
  if(market){
    const a=life.findLast(f=>f.field===market.field)||latest
    add(recipes[a.item],0,market,a,'客人认得招牌，我也想有自己的记号。',40)
  }
  const fail=life.findLast(f=>f.type==='fail'&&!life.some(b=>b.id>f.id&&b.item===f.item&&b.type==='ready'))
  if(fail)add(recipes[fail.item],1,fail,before(fail),'上次'+recipes[fail.item].flaw+'，还想试试'+recipes[fail.item].fix+'。',38)
  const fair=rows.findLast(f=>f.type==='laneFair'&&f.field)
  if(fair){
    const g=choose(goods.filter(g=>g.field===fair.field&&g.id!==p.project?.key&&!recent.includes(g.id)),w.seed,fair.id,'outing')
    const note=z.notes.find(f=>f.id===fair.id)
    if(note)add(g,2,fair,latest,'那回去「'+note.title+'」，'+note.story+'想把那一幕画下来。',37)
  }
  const u=rows.findLast(f=>['bloom','gift','found','echo','lamp','yardRead','postal','adopt'].includes(f.type))
  if(u&&u.field){
    const g=choose(goods.filter(g=>g.field===u.field&&g.id!==p.project?.key&&!recent.includes(g.id)),w.seed,u.id,z.ideas)
    add(g,2,u,latest,({yardRead:'门边那条留言，我还想了一路。',lamp:'想把月牙桥上的鱼灯画进来。',bloom:'把花园的颜色借来用一用。',gift:'想给送出去的花再配一张图。',found:'想把小岛上的发现带进下一件作品。',postal:'想到远方寄来的那份图样。',adopt:'有人借走了图样，我也想再试一种画法。',echo:u.friend?cast[u.friend].name+'用过我的画了。下一张给谁呢？':'借远方寄回来的纹样试试。'})[u.type],34)
  }
  for(const a of life.slice(-5).reverse()){
    const b=before(a),g=recipes[a.item],cross=b?.field&&b.field!==a.field
    add(g,a.friend?3:cross?2:0,a,b,a.friend?'有人接过我的'+g.name+'，下次想留个认得出的记号。':cross?'想试试把'+vocations[b.field].skill+'里的线条借来，画在'+g.name+'旁边。':'给'+g.name+'画个记号，哪天又见了，一眼就能认出来。',a.friend?26:23)
  }
  // Cross disciplines after repeating a motif. A person who used a piece is a
  // reason to learn their craft, even when the wardrobe stays exactly the same.
  const echo=rows.findLast(f=>f.type==='echo'&&f.friend)
  const recentShapes=z.work.filter(a=>!a.edition).slice(-2).map(q=>q.pattern.shape)
  if(recentShapes.length===2&&recentShapes[1]===recentShapes[0]){
    const borrowed=echo&&cast[echo.friend].field
    const peer=rows.findLast(f=>f.field&&f.field!==recentShapes[0])
    const next=borrowed&&borrowed!==recentShapes[0]?borrowed:peer?.field||choose(fields.filter(f=>f!==recentShapes[0]),w.seed,w.season,z.ideas)
    const target=choose(goods.filter(g=>g.field===next&&g.id!==p.project?.key&&!recent.includes(g.id)),w.seed,z.ideas,'friend')
    const clue=echo||peer||before(latest)
    if(clue)add(target,2,clue,latest,'连画两张'+icons[recentShapes[0]]+'，这回想借一点'+vocations[next].skill+'的线条。',45)
  }
  const fallback=choose(goods.filter(g=>g.field===latest.field&&g.id!==p.project?.key&&!recent.includes(g.id)),w.seed,latest.id,'try')
  if(fallback)add(fallback,0,latest,before(latest),'想换一种办法练'+vocations[fallback.field].skill+'。',14)
  return list.sort((a,b)=>b.score-a.score).slice(0,5)
}
export function propose(j,choice,by='local',message=null){
  const w=j.w,z=w.tide,t=lastOf(z),g=recipes[choice.key]
  const replacing=t?.status==='open'
  if(t?.status==='trying')return
  const thought=message||choice.thought
  const e=j.emit(replacing?'rethink':'trial',[0],w.people[0].place,replacing?'换个主意，试试'+g.name:'第一笔先画'+g.name,thought+' '+choice.expect,choice.why,'接下来三天会偏爱它，饿了、约了人或缺料，照旧先顾眼前。',{field:g.field,item:g.id,weight:4,prev:[...choice.refs,replacing&&t.id]})
  if(replacing){t.end=w.tick;t.status='changed';t.stop=e.id}
  const penalty=z.thoughts.slice(-4).filter(q=>q.key===g.id&&q.status==='changed').length*6
  z.ideas++
  return cap(z.thoughts,{id:e.id,key:choice.key,day:w.day,at:w.tick,status:'open',refs:choice.refs,why:choice.why,thought,expect:choice.expect,by,until:w.tick+144,score:Math.max(9,31-penalty),mishaps:0},12)
}
// Keep the actively displayed original accessible even after several seasons.
function collect(z,a){
  const list=a.code?z.imported:z.work
  list.push(a)
  if(list.length>(a.code?12:18)){
    const n=list.findIndex(t=>t.id!==z.house.art?.id&&(a.code||t.kept||t.told))
    list.splice(n>=0?n:list.findIndex(t=>t.id!==z.house.art?.id),1)
  }
}
function artistDay(j){
  const w=j.w,z=w.tide,t=lastOf(z),p=w.people[0]
  if(t&&(t.status==='open'&&w.tick>t.until||t.status==='trying'&&p.project?.first!==t.start)){
    t.status='changed';t.end=w.tick
    t.stop=j.emit('doubt',[0],p.place,'那张草图先收起来','这回没做完'+recipes[t.key].name+'。换个念头也好。','另有安排或手边的活没赶上。','再有灵感，也会少押一点在同一件事上。',{item:t.key,field:recipes[t.key].field,prev:[t.fault||t.start,t.id],weight:3}).id
  }
  if(t?.finish&&!t.print){
    const g=recipes[t.key],origin=z.facts.findLast(f=>t.refs.includes(f.id)&&f.type==='found')
    const see=z.pond?.book.find(b=>t.refs.includes(b.noticed))
    const source=see?fishBook[see.key]:origin&&z.trips.find(f=>f.id===origin.id)
    const ink=pattern(w,g.id,source,t.refs)
    const field=z.facts.find(f=>t.refs.includes(f.id)&&f.field!==g.field&&f.field)?.field
    if(field)ink.detail=field
    const title=desc(ink)+(z.work.some(a=>a.title===desc(ink))?' · '+g.name:'')
    const a=j.emit('print',[0],p.place,'画出了「'+title+'」','把'+g.motif+'描到'+cardKind(g.field)+'上。底色用'+hues[ink.tint]+'，角落里藏着一枚'+icons[ink.detail]+'。',t.why,'图样收进了画册，遇到合适的街坊，可以借他们拓一份。',{field:g.field,item:g.id,weight:6,prev:[t.finish,t.id,...t.refs]})
    t.print=a.id;z.made++
    const art={id:a.id,title,day:w.day,tick:w.tick,pattern:ink,trial:t.id,refs:[t.finish,t.id,...t.refs]}
    collect(z,art)
    if(!z.house.art?.pinned)z.house.art={...art}
  }
  if(p.action!=='sleep'&&w.day>=2&&eligible(w,t)&&w.tick%6===0){
    const next=candidates(w)
    if(next.length)propose(j,next[0])
  }
}


// At least three different moments: take a rubbing, use it at one's own
// workplace, then tell the maker. A use invisible to the maker stays unknown.
function secondLife(j,shift){
  const w=j.w,z=w.tide,h=w.people[0]
  for(const art of z.work){
    const field=art.pattern.shape,item=art.pattern.item
    if(art.told||art.kept||art.tick===w.tick)continue
    if(!art.borrow){
      if(w.tick-art.tick>98){
        // The drawing is not an order. If the right person did not turn up,
        // preserve it on the shelf rather than guaranteeing a taker.
        art.kept={day:w.day,why:'画册带出了门，两天里没遇到正用得上的朋友。'}
        z.kept=(z.kept||0)+1
        continue
      }
      if(['sleep','excursion','depart','returning'].includes(h.action)||h.place==='home'||w.tick-art.tick<2)continue
      const available=w.people.slice(1).filter(p=>co(p,h)&&interest(w,p)>=-12)
      const desire=p=>{
        const craft=recipes[p.project?.key]?.field
        const overlap=cast[p.id].field===field?12:cast[p.id].field===art.pattern.detail?7:0
        const room=p.n.rest<31||p.n.food<34?-25:0
        const apt=craft===field?14:craft===art.pattern.detail?6:0
        const repeat=z.work.slice(-5).some(a=>a.borrow?.by===p.id)?18:0
        return overlap+apt+room+Math.min(5,interest(w,p)*.091)+noise(w.seed,art.tick,p.id,'request')*18-repeat
      }
      const q=available.sort((a,b)=>desire(b)-desire(a))[0]
      if(!q||desire(q)<32||w.promises.some(a=>[a.a,a.b].includes(q.id)&&a.due-w.tick<3))continue
      const by=q.id,person=cast[by].name
      const b=j.emit('copy',[0,by],h.place,person+'借了「'+art.title+'」','两个人在'+places[h.place].name+'碰上。'+person+'拿纸蒙着拓了一份，想试在'+useAs[by]+'上。','刚好遇见画这张图的人。','原稿还在家里，拓片归'+person+'。',{field,item,prev:[art.id],weight:5,bond:shift(w,0,by,2,'copy')})
      art.borrow={by,day:w.day,tick:w.tick,id:b.id,place:h.place}
      break
    }
    const by=art.borrow.by,p=w.people[by],where=cast[by].base,person=cast[by].name
    if(!art.use){
      if(w.day<=art.borrow.day||p.place!==where||p.action==='sleep')continue
      const wornOut=p.n.food<33||p.n.rest<29||['eat','rest','miss'].includes(p.action)
      if(wornOut||where==='dock'&&w.sky==='wind'||!p.worked&&!p.made&&p.action!=='start')continue
      const b=j.emit('adopt',[by],where,person+'用上了「'+art.title+'」','拓片成了'+useAs[by]+'。','把纸压平了一夜，今天正好在这里开工。','接下来两天，做起相关的东西也更有兴致。',{field,item,prev:[art.borrow.id,art.id],weight:5})
      art.use={by,day:w.day,id:b.id,place:where,tick:w.tick,as:useAs[by]};z.used++
      if(z.house.art?.id===art.id)z.house.art.use={...art.use}
      break
    }
    if(h.action==='sleep'||w.tick<=art.use.tick)continue
    const face=co(h,p)
    const post=!face&&w.day>art.use.day&&hour(w.at,w.tz)>=9
    if(!post&&!face)continue
    const b=j.emit('echo',[0,by],face?h.place:'post',person+(post?'寄来一张回执':'叫住了'+w.name),'「'+art.title+'」成了'+useAs[by]+'。'+person+'说，'+tell[by],post?'没遇见，就托邮局捎个信。':'正好在路上遇见了。','这次轮到画图的人听见了。',{field,item,prev:[art.use.id,art.borrow.id,art.id],weight:7})
    art.told={id:b.id,day:w.day,by,post,line:tell[by]}
    const q=w.identity.wishes.findLast(q=>q.field===field&&['open','later'].includes(q.status))
    if(q&&!q.print&&!q.manualPrint)q.print={id:art.id,title:art.title,pattern:art.pattern,use:art.use.id}
    break
  }
}
export function oldLook(j,change){
  const w=j.w,z=w.tide
  if(!z)return
  z.returning=null
  // Friends recognise the specific wish. Several stories can share one silhouette.
  const changes=w.identity.changes,same=a=>a.look===change.look&&(a.wish??0)===(change.wish??0)
  const old=changes.findLast(a=>a.id!==change.id&&same(a))
  if(old){
    const memory=z.seen.findLast(a=>{
      const source=a.wish==null&&changes.find(c=>c.id===a.change)
      return same(source||a)
    })
    z.returning={from:memory?.id||old.id,id:change.id,look:change.look,day:w.day,friend:memory?.friend??null}
  }
}
function returns(j,shift){
  const w=j.w,z=w.tide,h=w.people[0],c=w.identity.changes.at(-1),a=w.people[2],m=w.markets?.current
  if(m?.material==='借来的旧招牌'&&m.draft&&!z.loans?.some(l=>l.sign===m.sign.id))
    cap(z.loans??=[],{sign:m.sign.id,due:m.due+4,day:w.day},8)
  const l=z.loans?.find(t=>!t.back&&w.tick>=t.due)
  if(l&&co(a,h)){
    const e=j.emit('promiseKept',[0,2],a.place,'阿野拿回了旧木牌','木头还回去，画在木头上的图样留在摊主的本子里。','那天借了块招牌，收摊后一直等着见面。','下次还能照着画。',{prev:[l.sign],weight:5,bond:shift(w,0,2,2,'return')})
    l.back=e.id;l.end=w.day
  }
  if(!c||c.look!==w.identity.wear||z.seen.at(-1)?.change===c.id)return
  const t=z.returning
  const p=w.people.slice(1).find(p=>co(p,h)&&(!t||t.friend==null||t.friend===p.id))
  if(!p)return
  const friend=p.id,who=cast[friend].name
  const b=j.emit(t?'remember':'witness',[0,friend],p.place,who+(t&&t.friend?'一眼认出了旧装':'见到了'+(c.role||looks[c.look].name)),t&&t.friend?'「又穿这身呀。我还记得咱们上次见面的样子。」':who+'在'+places[h.place].name+'和'+w.name+'打了照面。','换装后的相遇。','街坊记下了这次相遇。',{prev:[c.id,t?.from],weight:t?6:2})
  cap(z.seen,{id:b.id,change:c.id,look:c.look,...(c.wish&&{wish:c.wish}),...(c.role&&{role:c.role}),friend,day:w.day,prev:t?.from},24);z.returning=null
}

function gardenDay(j,shift){
  const w=j.w,z=w.tide,h=hour(w.at,w.tz)
  for(const a of z.garden){
    if(!a||a.bloom)continue
    if(!a.water&&(w.sky==='rain'||h===8&&w.day>a.day)){a.water=w.sky==='rain'?'雨水':w.people[3]?.place==='garden'&&w.people[3]?.action!=='sleep'?'老林':'滴灌';a.wet=w.tick}
    if(a.water&&w.day>a.day&&h>=6&&w.tick>=a.tick+10&&w.tick>=a.wet+2){
      const f=flowers[a.key]
      const e=j.emit('bloom',[0],'garden',f.name+'开了',f.detail+'。'+(a.water==='老林'?'老林清早替你浇过水。':a.water==='雨水'?'雨把花盆浇得透透的。':a.water==='滴灌'?'清晨的滴灌替你浇了水。':'还挂着你浇水留下的水珠。'),'天亮了，土也润。','可以带回小屋，或者送一枝给朋友。',{field:f.field,weight:6,prev:[a.id,a.pour]})
      a.bloom=e.id;a.bloomDay=w.day
    }
  }
  for(const g of z.gifts||[]){
    if(g.arrived||w.tick<g.due||w.people[g.friend].action==='sleep'||h<7||h>=19)continue
    const f=flowers[g.key],who=cast[g.friend].name
    const e=j.emit('gift',[0,g.friend],'post',who+'签收了'+f.name,who+'让邮差带回一句话。'+({baker:'我分一瓣夹到食谱里，下回就能翻到那一页。',sky:'凑近了看，和昨晚那颗星真像。',botany:'最底下两片叶子，我想留着扦插。',maker:'这个轮廓，刚好可以描在木头上。'})[cast[g.friend].field],'早先寄出去的花到了。','这朵花会影响接下来两天的选题。',{field:f.field,weight:6,bond:shift(w,0,g.friend,4,'flower'),prev:[g.id]})
    g.arrived=e.id
    g.until=w.tick+96
  }
  for(const l of z.letters){
    if(l.kind!=='pilgrim'||l.returned||w.tick<l.due||h<8||h>18)continue
    const f=l.pattern.shape,name=islets[l.to].name
    const used=l.to==='bell'?'修船人把它印在返航的帆上':'观测员拿它标出了补给点'
    const e=j.emit('echo',[0],'post',name+'寄回了「'+desc(l.pattern)+'」',used+'。寄回来的那页纸还夹了一粒种子。','你让图样坐了一趟船。','花园里可以种下'+flowers[islets[l.to].seed].name+'。',{field:f,prev:[l.id],weight:6})
    l.returned=e.id;l.answer=used;l.dayBack=w.day;const k=islets[l.to].seed;z.seeds[k]=Math.min(99,z.seeds[k]+1)
  }
}
export function tideStep(j,shift){
  const w=j.w
  initTide(w)
  yardDay(j)
  noticeLamp(j)
  gardenDay(j,shift)
  artistDay(j)
  secondLife(j,shift)
  returns(j,shift)
}
export function tidePins(w){
  if(!w.tide)return []
  const z=w.tide,n=yardPins(w.tide.yard)
  for(const f of [...z.facts,...z.notes,...z.trips,...z.imported,...z.stamps,...z.seen,...z.letters,...z.gifts||[],...z.garden,...z.loans||[],z.house.art,z.house.vase].filter(Boolean))
    n.push(f.id,f.pour,f.bloom,f.returned,f.arrived,f.change,f.sign,f.back,f.source,f.receipt,f.display,f.sent,f.trial,...f.refs||[],...f.prev||[])
  for(const f of z.pond?.book||[])n.push(f.id,f.noticed)
  for(const f of z.pond?.lamps||[])if(f)n.push(f.id)
  for(const q of z.thoughts)n.push(q.id,...q.refs,q.start,q.finish,q.fault,q.stop,q.print)
  for(const a of z.work)n.push(a.id,...a.refs,a.borrow?.id,a.use?.id,a.told?.id,a.sent,a.receipt,a.edition===true?null:a.edition)
  for(const x of [...z.memory.flat(),...z.known])n.push(x.id,x.via)
  for(const q of w.identity.wishes){
    n.push(q.print?.id,q.print?.use)
    for(const edit of q.printEdits||[])n.push(edit.old?.id,edit.old?.use)
  }
  return n.filter(Number.isSafeInteger)
}


// The travelling print format has no identity, free-form text, chat history,
// game clock, database ids, or endpoint. A receipt is a keepsake, not authentication.
export function readInk(a){
  check(a&&typeof a==='object'&&!Array.isArray(a),'缺少图样。')
  const item=one(a.item,Object.keys(recipes)),shape=one(a.shape,fields)
  check(recipes[item].field===shape,'图样与手艺不一致。')
  return {shape,tint:num(a.tint,0,hues.length-1),edge:num(a.edge,0,2),detail:one(a.detail,fields),item}
}
export function inkCode(a){return digest(readInk(a)).slice(0,16)}
export function postcard(w,id,kind='print'){
  const z=initTide(w)
  one(kind,['print','receipt'])
  const a=kind==='receipt'?find(z.imported,id):find(z.work,id)
  if(kind==='receipt')check(a.display,'先在自己的小屋里展出，再寄回执。')
  const pattern=readInk(a.pattern)
  return {format:'huishui-print-1',kind,pattern,code:inkCode(pattern)}
}
function fileHome(j,a){
  const w=j.w,z=w.tide,h=z.house
  if(a.kind==='reset'){
    z.house={...newHome(),art:h.art,vase:h.vase}
    return j.emit('room',[],'home','家具回到了原位','墙色和家具回到搬来时的样子。','重新布置。')
  }
  if(a.kind==='palette'){
    h.palette=num(a.value,0,glints.length-1)
    return j.emit('room',[],'home','小屋换成了'+glints[h.palette]+'色','换了地毯和墙纸。','一起布置。')
  }
  if(a.kind==='hang'){
    const art=a.id==null?z.work.at(-1):find([...z.work,...z.imported],a.id)
    check(art,'还没有可挂的画。')
    const e=j.emit('room',[0],'home','画架上多了一幅「'+art.title+'」',art.code?'来自另一座小镇的拓片。':'自己的作品也要好好摆起来。','一起选的画。','小屋里的画跟着换了。',{prev:[art.id]})
    if(art.code)art.display=e.id
    h.art={...art,pinned:a.id!=null}
    return e
  }
  const k=one(a.key,furniture),p=h.spots[k]
  if(a.kind==='turn')p.r=(p.r+1)%4
  else {
    check(a.kind==='move')
    const x=num(a.x,0,3),z=num(a.z,0,2)
    const other=Object.values(h.spots).find(o=>o.x===x&&o.z===z)
    if(other){other.x=p.x;other.z=p.z}
    p.x=x;p.z=z
  }
  return j.emit('room',[],'home',objectNames[k]+(a.kind==='turn'?'转了个方向':'挪了个位置'),'新位置在第'+(p.z+1)+'排，第'+(p.x+1)+'格。','一起布置。')
}
export function tideAction(j,a){
  const w=j.w,z=initTide(w),action=a.kind
  switch(action){
    case 'yard':return setYard(j,a)
    case 'rub':case 'lamp':return playPond(j,a)
    case 'move':case 'turn':case 'reset':case 'palette':case 'hang':return fileHome(j,a)
    case 'sow':{
      const idx=num(a.index,0,2),k=one(a.seed,Object.keys(flowers)),f=flowers[k]
      check(!z.garden[idx],'花盆里已经有东西了。')
      check(z.seeds[k]>0,'这一袋种子用完了。')
      z.seeds[k]--
      const e=j.emit('sow',[0],'garden','种下了'+f.name,'埋在第'+(idx+1)+'只花盆里。','一起种下的。','浇过水，过一夜就能见到花。',{field:f.field,weight:3})
      z.garden[idx]={id:e.id,key:k,tick:w.tick,day:w.day}
      return e
    }
    case 'water':case 'gift':case 'vase':{
      const idx=num(a.index,0,2),p=z.garden[idx]
      check(p,'先种一粒种子。')
      const f=flowers[p.key]
      if(action==='water'){
        check(!p.water,'花盆里已经有水了。')
        p.water='你';p.wet=w.tick
        const e=j.emit('water',[],'garden','给'+f.name+'浇过水了','土的颜色深了一点。','小小照料。','明早再来看。',{prev:[p.id]})
        p.pour=e.id;return e
      }
      check(p.bloom,'还没开花。')
      z.garden[idx]=null;z.seeds[p.key]=Math.min(99,z.seeds[p.key]+1)
      if(action==='gift'){
        const friend=num(a.who,1,cast.length-1)
        check(!(z.gifts||[]).some(a=>a.friend===friend&&!a.arrived),'这位朋友已经有一束花在路上了。')
        const e=j.emit('send',[0],'post','给'+cast[friend].name+'寄了一枝'+f.name,'在信封里垫了张纸。','从花园摘的。','一小时后起，等邮差上班并且对方醒来再交到手里。',{field:f.field,prev:[p.bloom],weight:3})
        cap(z.gifts??=[],{id:e.id,friend,key:p.key,due:w.tick+2},18)
        return e
      }
      const e=j.emit('vase',[0],'home','屋里添了一枝'+f.name,f.detail+'。','从花园带回来的。','在花盆里，还留下一粒种子。',{prev:[p.bloom],field:f.field,weight:4})
      z.house.vase={key:p.key,id:e.id,day:w.day}
      return e
    }
    case 'find':{
      const site=one(a.site,Object.keys(islets)),ix=num(a.index,0,2),s=islets[site],k=s.seed
      check(!z.trips.some(v=>v.site===site&&v.index===ix&&v.day===w.day),'今天已经看过这里了。')
      const f=flowers[k],name=s.finds[ix]
      const e=j.emit('found',[0],'dock','从'+s.name+'带回'+name,'把轮廓记在纸上，还捡到一粒'+f.name+'的种子。','你从回声码头出发，把发现带给同桌。','可以种下它，也可以等它变成下一张画稿的灵感。',{field:f.field,weight:5})
      cap(z.trips,{id:e.id,day:w.day,site,index:ix,name,tint:f.tint},36)
      z.seeds[k]=Math.min(99,z.seeds[k]+1)
      if(!z.stamps.some(o=>o.site===site&&o.index===ix))z.stamps.push({site,index:ix,id:e.id})
      return e
    }
    case 'imprint':{
      const art=find(z.work,a.id),source=art.pattern
      check(!art.edition,'这幅原稿已经一起拓过了。')
      const ink=readInk({...source,tint:a.tint,edge:a.edge,detail:a.detail})
      check(inkCode(source)!==inkCode(ink),'换一种颜色、花边或角落里的小记号吧。')
      const e=j.emit('pattern',[0],'home','合印了「'+desc(ink)+'」','原稿「'+art.title+'」留在画册里。你添上了'+hues[ink.tint]+'色和'+icons[ink.detail]+'。','在原稿旁边试了一张。','可以挂起来，也能随船去远方。',{prev:[art.id],field:ink.shape,item:ink.item,weight:4})
      art.edition=e.id
      const print={id:e.id,pattern:ink,edition:true,title:desc(ink),day:w.day,tick:w.tick,trial:art.trial,refs:[art.id,...art.refs.slice(0,2)]}
      z.house.art={...print,pinned:true};collect(z,print)
      return e
    }
    case 'ship':{
      const art=find(z.work,a.id),to=one(a.to,Object.keys(islets))
      check(!art.sent,'这枚印记已经启航了。')
      check(z.letters.filter(l=>l.kind==='pilgrim'&&!l.returned).length<3,'船上暂时装满了。')
      const e=j.emit('ship',[0],'dock','「'+art.title+'」去了'+islets[to].name,'拓一份，交给小镇的渡船。','你选的航线。','一昼夜后，等白天的回船。',{prev:[art.id],field:art.pattern.shape,weight:3})
      art.sent=e.id
      cap(z.letters,{type:'print',kind:'pilgrim',pattern:art.pattern,id:e.id,source:a.id,to,day:w.day,due:w.tick+48},24)
      return e
    }
    case 'receive':{
      const card=a.card
      check(card&&card.format==='huishui-print-1','请选择由洄水镇导出的拓片文件。')
      const kind=one(card.kind,['print','receipt']),pattern=readInk(card.pattern),code=inkCode(pattern)
      check(code===card.code,'图样与信封不符。')
      if(kind==='receipt'){
        const art=z.work.findLast(t=>inkCode(t.pattern)===code)
        check(art,'最近的画册里没有与之对应的原稿。')
        check(!art.receipt,'这张回执已经收下了。')
        const e=j.emit('postal',[0],'post','「'+art.title+'」在另一间小屋展出过','收到一张与原稿图样匹配的展出回执。','你带回的拓片文件。','只认图样，不记录对方身份。',{field:pattern.shape,prev:[art.id],weight:5})
        art.receipt=e.id;return e
      }
      check(!z.imported.some(q=>q.code===code),'画册里已经有这一枚了。')
      const e=j.emit('postal',[0],'post','收下「'+desc(pattern)+'」','远方的旅人送来一张没有署名的拓片。','你带来的拓片文件。','拿回小屋展出，就能导出一份回执。',{field:pattern.shape,weight:4})
      collect(z,{id:e.id,title:desc(pattern),pattern,code,day:w.day})
      return e
    }
    default:check(false,'没找到这件事。')
  }
}


export function auditPort(w,fail=[]){
  const z=w.tide
  if(!z)return fail
  auditPond(z,fail)
  const limits={thoughts:12,notes:40,work:18,imported:12,stamps:6,known:14,seen:24,letters:24,trips:36,gifts:18}
  for(const [key,n] of Object.entries(limits))if(z[key]?.length>n)fail.push('unbounded '+key)
  const used=new Set()
  for(const key of furniture){
    const p=z.house.spots[key]
    if(!p||![p.x,p.z,p.r].every(Number.isInteger)||p.x<0||p.x>3||p.z<0||p.z>2||p.r<0||p.r>3||used.has(p.z*4+p.x))fail.push('furniture '+key)
    else used.add(p.z*4+p.x)
  }
  for(const [key,n] of Object.entries(z.seeds))if(!flowers[key]||!Number.isInteger(n)||n<0||n>99)fail.push('seed '+key)
  if(!checkYard(z.yard))fail.push('seaside yard')
  if(z.garden.length!==3||z.garden.some(p=>p&&(!flowers[p.key]||p.bloom&&(!p.water||p.bloomDay<=p.day))))fail.push('greenhouse')
  if(z.memory.some(list=>list.length>16||list.some(k=>k.how==='听说'&&(!k.via||k.via<=k.id||k.open))))fail.push('hearsay')
  for(const x of z.thoughts){
    if(x.refs.length!==2||x.refs[0]===x.refs[1]||x.refs.some(id=>id>=x.id)||!recipes[x.key])fail.push('no references '+x.id)
    if(x.status==='trying'&&!x.start||x.status==='done'&&!(x.finish>x.start&&x.start>x.id)||x.print&&x.print<=x.finish)fail.push('unfinished '+x.id)
  }
  for(const q of z.work){
    if(q.use&&(!q.borrow||q.use.day<=q.borrow.day||q.use.by!==q.borrow.by||q.use.id<=q.borrow.id||q.use.place!==cast[q.use.by]?.base))fail.push('unearned '+q.id)
    if(q.told&&(!q.use||q.told.id<=q.use.id||q.told.by!==q.use.by)||q.kept&&q.borrow)fail.push('unheard '+q.id)
  }
  if(z.used>z.made+z.ideas)fail.push('more uses than drawings')
  return fail
}
