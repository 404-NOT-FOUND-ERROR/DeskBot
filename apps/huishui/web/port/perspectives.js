import {messengers} from './nightmail.js'
// Shared, factual vocabulary for a resident's own recollection. The other
// person's private thoughts are never used to build this sentence.
import {customs} from './traditions.js'
import {episodes} from './almanac.js'
export const ordered=(a,b)=>Math.min(a,b)*100+Math.max(a,b)
export const pageOf=(w,a,b)=>w.circle?.pairs[ordered(a,b)]
export const sideOf=(w,a,b)=>pageOf(w,a,b)?.sides[Number(a>b)]
export const titles={
 talk:'闲坐说话',help:'顺路搭手',share:'分了一份心意',gift:'寄花',trade:'做买卖',deliver:'交付委托',copy:'借看拓片',adopt:'用了图样',
 meet:'如约见面',offer:'约好见面',miss:'没能碰面',compete:'工位撞期',repair:'有话说开',thanks:'回了人情',
 project:'一起出力',sign:'借来招牌',borrow:'借了工具',fair:'一起出摊',promiseKept:'兑现承诺',
 excursion:'结伴出门',postTrip:'分享手记',fieldInvite:'发出郊游邀请',depart:'在路上',fieldBack:'带回手记',fieldDelay:'郊游改期'
}
export function topic(entry){
 if(!entry)return '初来乍到'
 if(entry.piece)return customs[entry.piece].name+' · 第 '+(entry.act+1)+' 次'
 if(entry.kind==='weather')return '场地临时关闭'
 if(entry.type==='excursion'&&entry.k)return episodes[entry.k].title
 if(entry.kind==='returned')return '记得这份心意'
 if(entry.type==='miss'&&entry.kind==='unknown')return '错过约定'
 return titles[entry.type]||'一起做事'
}
const keepsakes=[
 '那道轮廓我已经描了好几遍。','你看，连那颜色都像一层刚烤好的糖壳。','换多少贝币，我也舍不得把那一幕卖掉。',
 '我想记住那天的光照。','我在想，从天上往下看又会是什么样。','写进信里估计要占满三页。',
 '真想画张图弄懂它的结构。','有点像小船靠岸那一刻。','这段讲完，茶应该正好能喝。','真想让果园里的大家也看见。',
 '做这页记录可得仔细，连时间我都想标上。','我还记得当时的节奏。'
]
export function witnessLine(e,i,name){
 if(e.type==='nightMail'&&e.actors.includes(i)&&messengers[e.night])return '我那时就在广场。'+messengers[e.night].quote+keepsakes[i]
 const v=episodes[e.episode]
 if(!v||!e.actors.includes(i))return null
   if(e.type==='paperFold')return e.actors[0]===i?'我把'+v.where+'那一页给'+name(e.actors[1])+'看了。我勾轮廓，颜色是对方添的。我们一起给它折了一双翅膀。':
    name(e.actors[0])+'借我看了手记。我帮着涂了颜色，折成纸种送回'+v.where+'。那趟我只在纸上见过。'
  if(e.type==='paperFound')return '我跟'+e.actors.filter(t=>t!==i).map(name).join('、')+'在一起。'+e.story
if(e.type==='excursion'){
   const friends=e.actors.filter(t=>t!==i).map(name).join('、')
   return '我和'+friends+'一起去了'+v.where+'。'+v.memory+keepsakes[i]
 }
 if(e.type==='fieldInvite')return (e.actors[0]===i?'我约了大家':'有人约我')+'去'+v.where+'。当时还得看各自有没有空。'
 if(e.type==='depart')return '那会儿刚出发，大家打算'+v.plan+'。'
 if(e.type==='fieldDelay')return '那一回没看成。'+e.story
 if(e.type==='fieldBack')return '我收着'+v.token+'，就夹在'+v.where+'手记里。'
 if(e.type==='postTrip')return e.actors[0]===i?'我把'+v.where+'那页翻给'+name(e.actors[1])+'看了。':
   name(e.actors[0])+'给我看了手记。我没去那一趟，只见过纸上的'+v.token+'。'
 return null
}
export function mySide(w,i,b,peer){
 const page=pageOf(w,i,b),m=sideOf(w,i,b)
 if(!page||!m)return null
 const pending=w.promises.find(t=>(t.a===i&&t.b===b)||(t.b===i&&t.a===b))
 const latest=page.log.at(-1)
 const say=(line,id=latest?.id,tag='')=>({line,id,tag})
 if(pending)return say('跟'+peer+'约好了'+pending.verb+'，我记着呢。',pending.id,'有约在先')
 if(m.regret)return say('那回没赶上，让'+peer+'白等了。下次碰见要当面说一声。',m.regret.id,'想补一句抱歉')
 if(m.grudge)return m.grudge.type==='compete'?
    say('那天工位已经满了，我得等'+peer+'忙完。下次想早点问问时间。',m.grudge.id,'还惦记着排队'):
    say('上次我等了'+peer+'。再约的话，想先听听哪天有空。',m.grudge.id,'还有点在意')
 if(m.owe)return say(peer+(m.owe.type==='help'?'那次帮了我一个忙':'之前分了东西给我')+'。我也想替对方做点事。',m.owe.id,'记得一份人情')
 if(!latest)return say('还没有留下两个人一起做事的记录。',null,'尚无记录')
 const {type,by,k,id}=latest
 const v=episodes[k],first=by===i
 if(latest.kind==='weather')return say('那天地方没开门。和'+peer+'约的事，只好换个时间啦。',id,'等合适的日子')
 if(type==='meet')return say(first?'我约的，'+peer+'真来了。':'那天我赶上了，'+peer+'也在。',id,'如约见面')
 if(type==='excursion'&&v)return say('我跟'+peer+'一起去了'+v.where+'。'+v.memory,id,'同游'+v.where)
 if(type==='postTrip'&&v)return say(first?'我把那一页给'+peer+'看了，终于有人听我讲这趟了。':peer+'翻开手记给我看，我才知道'+v.where+'有这样的事。',id,'分享手记')
 if(type==='repair')return say(first?'这回我先开了口。后面的事，还要慢慢来。':'我们把那件事聊过了。我愿意再试一次。',id,'说开了')
 if(type==='thanks'||latest.kind==='returned')return say(first?'上次是'+peer+'帮了我，这回总算轮到我了。':peer+'还记得那件小事，原来人家一直没忘。',id,'有来有往')
 if(type==='compete')return say(first?'那回我在等'+peer+'用完工位。':'那回我先用上了工位，'+peer+'在后面等。',id,'工位撞期')
 if(type==='help'||type==='share'||type==='gift')return say(first?'顺手帮了'+peer+'，也没费多少工夫。':peer+'上回替我省了不少事。',id,'互相照应')
 if(type==='miss')return say('约好的事后来没办成，先等等再说吧。',id,'错过一次')
 if(type==='deliver')return say(first?'约好的东西我交给'+peer+'了。':'托'+peer+'做的东西收到了。',id,'委托送到')
 if(m.trust>=14&&m.kept>=2)return say('我和'+peer+'按约碰了 '+m.kept+' 次面了，约时间挺放心。',id,'准时的搭档')
 if(m.trips)return say('我和'+peer+'以前一起出过门。碰头时有旧话能聊。',page.log.findLast(x=>x.type==='excursion')?.id||null,'结伴过')
 if(m.warmth>8)return say('这阵子总能遇见'+peer+'，聊起来顺口多了。',id,'有话聊')
 return say(({offer:'上次商量了什么时候见面。',project:'上回我们都去帮镇里做事了。',trade:'跟'+peer+'做过买卖。',fair:'我们一起为早市忙过。',copy:'我记得跟'+peer+'一起看过图样。',talk:'前阵子和'+peer+'坐下来聊了一会儿。'})[type]||'还在慢慢熟悉'+peer+'的习惯。',id,'慢慢熟悉')
}
