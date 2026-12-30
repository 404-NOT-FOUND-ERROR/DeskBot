import {available} from './kinship.mjs'
import {cap,check,clamp,num,one,TICK,time} from '../common.mjs'
import {cast,recipes,places,items} from './catalog.mjs'
import {name,station,shift,score,period,rand,adjust} from './world.mjs'

// A kind of drawing, never the note itself. Two different interpretations produce
// real competing plans. The winner still needs time, ingredients and a work station.
const proposals={
  尺寸草图:[
    [2,'gear','这些小格子，刚好画一只旧表的发条。'],
    [1,'puff','留这么点空隙？泡芙装进盒子才不会压扁呀。']],
  一张清单:[
    [8,'drink','空了三行，正好记下薄荷的浓淡。'],
    [5,'card','每行一个小点，我看像没连完的星座。']],
  一条路线:[
    [4,'chart','把纸倒过来，这条弯线就能对上北坡的星星。'],
    [6,'sail','你看，两边是岸。让我折只小船顺着走一遍。']],
  一段色样:[
    [3,'flower','像桂花干了以后透出来的黄，我想把它夹进书里。'],
    [9,'jelly','分明是蜜桃收汁前的一秒！我用一小罐来比色。']]
}
export const paperTopics=Object.keys(proposals)
export function floatPage(j,n){
  const w=j.w,options=proposals[n.value].map(([who,key,line])=>({who,key,line}))
  const a=options[0].who,b=options[1].who,detail=options.map(x=>name(w,x.who)+'说， “'+x.line+'”').join(' ')
  const e=j.emit('paper',[0,a,b],'square','一张'+n.value+'，两种看法',detail,
    '北北把没有署名的纸条夹到集市的木板上。','纸条只有一张，先看看谁更用得上。',{signal:n.id,prev:[n.id],weight:6})
  n.reply=e.id;n.status='received';n.arrived=w.at
  const step=period(w)>=16?Math.ceil((24-period(w)+9)*2):6
  const page={id:n.id,last:e.id,subject:n.value,until:w.tick+step,options}
  w.pages??=[]
  w.pages.push(page)
  return e
}
export function circle(j,id,who){
  const w=j.w,p=w.pages?.find(t=>t.id===id)
  check(p&&!p.taken&&p.until>w.tick,'他们已经商量好了，可以看看后来发生了什么。',409)
  const o=p.options.find(t=>t.who===who)
  check(o,'这次只有递来想法的两位可以借走。')
  check(p.prefer!==who,'已经在这个想法边上画了圈。',409)
  const prev=p.last
  p.prefer=who
  const e=j.emit('paper',[0,who],'square','你圈了'+name(w,who)+'的想法',
    '在“'+recipes[o.key].name+'”旁边，'+w.name+'替你描了一个小圈。','你在这张纸条上选了想先试的做法。',
    '街坊会多考虑这一边，手头的活儿和材料也会影响结果。',{prev:[prev],signal:p.id,weight:4})
  p.last=e.id;return e
}
export function negotiate(j){
  const w=j.w
  if(!w.pages?.length)return
  for(const page of w.pages){
    if(w.tick<page.until||page.taken)continue
    if(page.options.some(o=>!available(w,o.who)))continue
    const offers=page.options.map(o=>{
      const p=w.people[o.who],r=recipes[o.key]
      const stock=r.inputs.filter(k=>w.stock[k]>0||p.bag.some(b=>b.key===k)).length
      const busy=!!p.project
      const crowded=!!p.idea&&p.idea.until>=w.tick
      const value=stock*6+p.skills[r.field]*.15+Math.min(16,p.coins)+rand(w,'borrow',o.who,page.id)*12+
        (o.who===page.prefer?33:0)-(busy?12:0)-(crowded?60:0)
      return {...o,value,busy,crowded,stock}
    }).sort((a,b)=>b.value-a.value)
    const [winner,other]=offers,a=winner.who,b=other.who
    const g=recipes[winner.key],p=w.people[a],them=name(w,b),me=name(w,a)
    const enough=winner.stock===g.inputs.length
    const gift=page.prefer===a
    if(winner.crowded&&other.crowded){
      if(!page.delayed){
        const n=j.emit('paper',[a,b],'square','这张纸条先夹回木板','两边手里都有别的事在忙。','还有之前答应做的东西。','后天再碰一次头。',{prev:[page.last],weight:4,signal:page.id})
        page.delayed=true;page.last=n.id;page.until+=96;continue
      }
      j.emit('paper',[a,b],'square','纸条回到了信封里','这一回，两个想法都没来得及试。','两人都还在忙别的约定。','北北把纸条夹回了信封。',{prev:[page.last],weight:4,signal:page.id})
      page.taken=true;continue
    }
    const friendly=score(w,a,b)>=10
    const line=friendly?them+'把纸递过来，说做好了要第一个看。':them+'不太服气，把纸角压了又压才松手。'
    const reasons=[gift?'你在这个想法旁画过小圈':'',enough?'用得上的材料都有着落':'',other.busy?them+'还在赶工':'',!winner.busy?me+'手头有空':''].filter(Boolean)
    const why=reasons.length?reasons.join('，')+'。':'两个人对过手头的空闲和材料，'+me+'更有把握。'
    const e=j.emit('borrow',[a,b],'square',me+'借走了'+page.subject,line,why,'想拿来试试'+g.name+'。能否做成还要看接下来的安排。',
      {field:g.field,item:g.id,weight:7,prev:[page.last],signal:page.id,bond:shift(w,a,b,friendly?4:-3,'borrow')})
    p.idea={field:g.field,recipe:g.id,id:e.id,until:w.tick+72,source:'纸条上的'+page.subject}
    p.spark[g.field]=clamp(p.spark[g.field]+17,0,60)
    adjust(p,{pride:5})
    page.taken=true
  }
  w.pages=w.pages.filter(p=>!p.taken)
}
export const rhythms=['深夜还亮着灯','清晨就开工','午后小憩']
export function rhythm(j,n){
  const w=j.w,i=rhythms.indexOf(n.value),other=[4,1,3][i],f=['sky','baker','botany'][i]
  const p=w.people[0],peer=w.people[other],who=name(w,other)
  const target=['星图','面包','薄荷茶'][i]
  const hh=[19,8,15][i],place=['tower','oven','garden'][i],craft=['看一看夜航图','研究面包的火候','去看看窗台上的薄荷'][i]
  w.rhythm??={}
  const recent=w.rhythm[i]??=[]
  while(recent.length&&recent[0].day<=w.day-7)recent.shift()
  const fresh=w.rhythm['day'+i]!==w.day
  const free=available(w,0)&&available(w,other)&&!w.promises.some(b=>[b.a,b.b].includes(0)||[b.a,b.b].includes(other))
  const booking=fresh&&recent.length>=2&&free
  const due=w.tick+(hh-period(w)+(period(w)>=hh?24:0))*2
  const friend=name(w,other)
  const e=j.emit('rhythm',[0,other],place,booking?friend+'递来一个约定':friend+'留意到'+n.value,
    booking?'这周好几回了，'+friend+'想和'+w.name+'一起'+craft+'。':
      [friend+'在观星台画了一扇亮着灯的小窗。',friend+'在明天的菜单上画了个小太阳。',friend+'把薄荷挪到靠窗的阴凉处。'][i],
    '你分享了一个时间习惯，镇上只知道这个标签。',booking?'约在 '+time(w.at+(due-w.tick)*TICK,w.tz)+'，地点是'+places[place].name+'。':
      fresh?'这周有 '+(recent.length+1)+' 天带来了同样的消息，'+w.name+'想起了'+target+'。':'今天已经记过这一笔。',
    {field:f,weight:booking?7:3,signal:n.id,prev:[n.id,...recent.slice(-2).map(t=>t.id)]})
  if(fresh){
    w.rhythm['day'+i]=w.day
    cap(recent,{day:w.day,id:e.id},7)
    p.spark[f]=clamp(p.spark[f]+12,0,60)
    p.inspiration={eid:e.id,f,end:w.tick+48}
  }
  if(booking){
    w.promises.push({id:e.id,a:other,b:0,due,place,verb:craft,f,at:w.at+(due-w.tick)*TICK})
    recent.length=0
  }
  n.status='received';n.reply=e.id;n.arrived=w.at
  return e
}
