import {cap,noise,check} from '../common.mjs'
import {period,station} from './world.mjs'
import {items,places} from './catalog.mjs'

// One shared notice at a time. These are half-hour town decisions, persisted
// and replayable with the other events. No graphics, model or HTTP clock here.
export const outings={
   bread:['小麦出炉日','windmill','oven','flour','baker','风磨把第一袋粉系上红线','刚掰开的餐包会发出一点脆响','面包师把剩下的红线系在窗边'],
   apples:['苹果换书摊','orchard','square','sugar','baker','果坊把压好的一罐糖浆送下坡','用一句喜欢的话换一片糖苹果','摊主把大家写下的句子装订成册'],
   fleece:['织云补衣会','loom','square','wool','maker','织屋把不同颜色的线团缠成一束','路过的人把一块补丁接成小帆','摊位上多了一面由碎布缝成的帆'],
   garden:['一条街的花','florist','garden','seed','botany','花屋把一批绣球种子装进旧纸袋','每个纸袋里都附了一张颜色猜想','温室把空出来的花篮挂到了门口'],
   chimes:['山钟的回声','belfry','tower','glass','sky','守钟人带来会唱歌的琉璃片','风一吹，屋檐下像落了几粒星星','观星台把一片玻璃留给夜班'],
   catch:['归帆鱼市','net','dock','fish','baker','港口用湿布把刚起网的鱼裹好','鱼市把最小的一条放回了海里','收起的蓝旗还沾着一点咸味'],
   cloud:['雨檐茶会','tea','garden','tea','botany','茶寮把新焙的茶叶塞进防水罐','倒茶的第一声被雨点接住了','温室门廊留下了一只倒扣的茶杯'],
   stage:['海风排练场','stage','post','paper','maker','剧场托邮差捎来一叠空白节目单','节目单上只写了开头，结尾由听众接下去','邮局把空白的那一页留给下一位来客'],
   salt:['修船小课堂','boats','mill','brass','maker','船工把卸下的黄铜件擦得发亮','有人把废旧的舵片磨成了风向标','一只黄铜小鱼留在了工坊的窗台'],
   glow:['追光人来信','beacon','tower','lens','sky','守灯人送来一枚磨好的备用透镜','透过小小的镜片，能数出海平线上的灯','观星台在地图边缘添了一串光点'],
   cotton:['冬夜暖炉','ranch','square','milk','baker','牧场装好一罐温牛奶','茶壶上咕嘟咕嘟冒着白汽','散场时还剩半壶热牛奶，交给夜班取暖'],
   skiff:['贝壳听音会','boats','dock','shell','sky','船坞捎来一篓洗过的海螺','三种海螺发出了不同的回声','码头在护栏上挂了一串空贝壳']
}
export function initCrossroads(w,linked=true){
 return w.street??={v:1,linked,current:null,history:[],stamps:[],seen:{},due:w.tick,held:0,restocked:0,postponed:0}
}
function plan(w,s,h){
 const morning=h>=7.5&&h<10.5,evening=h>=13.5&&h<=16.5
 if(!morning&&!evening||w.tick<s.due)return
 if(w.markets?.current&&Math.abs(w.markets.current.due-w.tick)<=4)return
 const dayKey=w.date+(morning?'/am':'/pm')
 if(s.dayKey===dayKey)return
 const chance=noise(w.seed,'lantern-day',dayKey)
 if(morning&&chance>.603||evening&&chance>.893&&s.history.at(-1)?.day===w.day)return
 const when=(morning?7.5:13.5)+Math.floor(5*noise(w.seed,'whistle',dayKey))*.5
 if(h<when)return
 const entries=[]
 for(const [id,[,from,place,item]] of Object.entries(outings)){
   const end=places[place].close
   if(!station(w,place).open||end&&end<h+1.5||w.tick-(s.seen[id]??-299)<87)continue
   if(w.sky==='wind'&&['net','boats','beacon','belfry'].includes(from))continue
   if(id==='cotton'&&w.season!=='冬'&&w.sky!=='snow'||id==='cloud'&&w.sky!=='rain'&&w.sky!=='cloud')continue
   let p=noise(w.seed,'market-invitation',id,dayKey)
   if(w.stock[item]===0)p+=.213
   if(w.sky==='stars'&&['chimes','glow'].includes(id)||w.sky==='rain'&&id==='cloud'||w.sky==='feast'&&id==='stage'||w.sky==='snow'&&id==='cotton')p+=.926
   if(s.history.at(-1)?.place===place)p-=.29
   entries.push([id,p])
 }
 if(!entries.length)return
 const best=entries.sort((a,b)=>b[1]-a[1])[0][0]
 s.dayKey=dayKey
 return best
}
const reason={stars:'入夜有流星',snow:'街上落了雪',wind:'风把船留在了岸边',rain:'雨让大家往屋檐下聚',cloud:'今天多云，适合在外面坐坐',feast:'正逢节日',clear:'今天晴朗，适合出门'}
const heldBack=(w,a)=>!station(w,a.place).open||w.sky==='wind'&&['net','boats','beacon','belfry'].includes(a.from)
export function linkStreet(j){
 const w=j.w,s=initCrossroads(w,false),a=s.current
 check(!s.linked,'这座镇的活动已经会影响居民生活。')
 // Joining the rehearsed sample never creates witnesses to a past event.
 s.linked=true
 if(a){
   if(['pack','carry'].includes(a.phase)){
     const line=a.phase==='pack'?'还有一小时开场。':'还有半小时开场。'
     a.prev=j.emit('lanePlan',[],a.place,a.title+'的告示',a.pack+'。',a.why+'。',line,{weight:2,field:a.field,prev:[w.weatherId]}).id
     a.token=a.prev
   }else a.separate=true
 }
 return {title:a?.separate?'从下次告示起，居民可以自己决定是否赴会。':'居民会照自己的日程决定去不去。'}
}
export function invitation(w,p){
 const s=w.street,a=s?.current
 if(!a||!s.linked||a.separate||w.tick-a.tick!==2||heldBack(w,a))return null
 if(p.n.food<35||p.n.rest<35||p.n.safe<32||p.project?.phase==='sale'||p.project?.wait>0)return null
 // A few neighbours notice the sign. A real commitment or urgent need is
 // resolved first in the ordinary planner. Walk-ins count at opening too.
 const interest=p.focus===a.field,close=p.place===a.place
 const fit=noise(w.seed,'go-out',a.token,p.id)
 if(fit>(interest?.55:close?.36:.091))return null
 const draw=o=>noise(w.seed,'go-out',a.token,o.id)-(o.focus===a.field?.14:0)-(o.place===a.place?.09:0)
 const rank=draw(p)
 if(w.people.filter(o=>draw(o)<rank).length>=3)return null
 return {id:'laneFair',title:'去看'+a.title,k:'social',value:Math.round(38+(interest?27:0)+(close?7:0)+p.n.rest*.067+17*(1-fit)),
   why:(interest?'对这门手艺有点好奇':close?'正好走到门前':'想趁空去街上看一眼')+'，'+a.title+'快开场了。'}
}
export function streetStep(j){
 const w=j.w,s=initCrossroads(w),h=period(w)
 // Authored old rehearsal books keep their original chronology and random
 // streams. They still run a street calendar, without adding story ids or
 // changing the shelves used by the replay. Fresh worlds and live towns link.
 const connected=s.linked&&!s.current?.separate
 const record=connected?j:{emit:()=>({id:w.tick+1})}
 if(!s.current){
   const id=plan(w,s,h)
   if(!id)return
   const [title,from,place,item,field,pack,story,after]=outings[id]
   const why=w.stock[item]===0?items[item].name+'刚好用完了':reason[w.sky]||'街坊换了班'
   const e=record.emit('lanePlan',[],place,title+'要来了',pack+'。',why+'。','约好一小时后在'+places[place].name+'碰面。',{weight:2,field,prev:[w.weatherId]})
   s.current={id,token:e.id,title,from,place,item,field,pack,story,after,why,tick:w.tick,day:w.day,phase:'pack',until:w.tick+6,prev:e.id,sky:w.sky,visitors:[]}
   s.seen[id]=w.tick
   return
 }
 const a=s.current,age=w.tick-a.tick
 if(age===1)a.phase='carry'
 if(age>=2&&!a.open&&!a.canceled){
   if(heldBack(w,a)){
     a.canceled=true;a.phase='raincheck';a.until=w.tick+1;s.postponed++
     a.prev=record.emit('laneDelay',[],a.place,a.title+'改期了','这一趟没有卸货，原料还在送货人手里。',station(w,a.place).why==='开放'?'风浪太大。':station(w,a.place).why,'等下一次合适的天气。',{prev:[a.prev,w.weatherId],weight:2}).id
   }else{
     const actors=w.people.filter(p=>p.place===a.place&&!['sleep','depart','returning','excursion'].includes(p.action)).map(p=>p.id)
     a.open=w.tick;a.phase='open';a.visitors=actors
     a.arrivals=connected?actors.filter(i=>w.people[i].action==='laneFair'):[]
     // A special delivery replaces at most one missing unit. Normal work and
     // commissions can consume it from the following half-hour onwards.
     a.topUp=w.stock[a.item]===0&&connected?1:0
     if(a.topUp){w.stock[a.item]++;s.restocked++}
     const impact=a.topUp?'缺货的'+items[a.item].name+'补上一份。':'带来的这份留在现场，和大家一起用。'
     a.prev=record.emit('laneFair',actors,a.place,a.title,a.story+'。',a.why+'。',impact,{prev:[a.prev],weight:actors.includes(0)?3:2,field:a.field,item:a.item}).id
     if(connected)a.opening=a.prev
     s.held++
   }
 }
 if(age>=5&&!a.canceled&&a.phase!=='after'){
   a.phase='after'
   a.prev=record.emit('laneEnd',[],a.place,a.title+'散场',a.after+'。','大家要回去换班了。','门口还能看见今天留下的东西。',{prev:[a.prev],weight:1,field:a.field}).id
 }
 if(w.tick>=a.until){
   cap(s.history,{...a,end:w.tick},10)
   s.current=null;s.due=w.tick+6
 }
}
export function takeStamp(j,token){
 const {w}=j,s=initCrossroads(w),a=s.current||null
 check(a&&a.token===token&&a.phase==='open','这次活动已经散场了，去看看新的告示吧。',409)
 check(!s.stamps.some(t=>t.token===token),'这一次已经盖过章。')
 const entry={token,id:a.id,title:a.title,day:w.day,at:w.at,place:a.place,from:a.from,line:a.story}
 cap(s.stamps,entry,32)
 // A visitor's souvenir belongs to the player. It does not give the hero
 // knowledge of an event they did not personally witness.
 return {title:'已收进群岛印记',entry}
}
export function verifyStreet(w,fail){
 const s=w.street
 if(!s)return
 if(s.history.length>10||s.stamps.length>32||s.held<s.restocked||new Set(s.stamps.map(a=>a.token)).size!==s.stamps.length)fail.push('street')
 const a=s.current
 if(a&&(!outings[a.id]||a.opening&&(!a.open||!s.linked||a.opening>w.eid||a.opening>a.prev)||a.tick>w.tick||a.until<=w.tick||s.linked&&!a.separate&&a.prev>w.eid||a.canceled&&a.open||!items[a.item]||!places[a.place]))fail.push('street plan')
}
