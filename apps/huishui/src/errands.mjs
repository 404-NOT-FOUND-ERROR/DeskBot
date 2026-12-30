import { DAY, HOUR, TICK, cap, choose, clamp, noise, day, hour } from './common.mjs'

// These are opportunities whose availability depends on the existing clock,
// people, weather and facilities. A journey may end without producing anything.
const programs=[
  {id:'sketch',track:'peach',title:'等一张想画的侧脸',kind:'portrait',
    plans:['画下朋友专心工作时的侧脸','用炭笔留下这条街的早晨','给刚搬来的人画张合影'],
    stages:[['field','day','坐下来练习画光影'],['mail','friend','请对方挑一个舒服的坐姿'],['home','day','把画翻过来，隔一天再看']],
    result:'把速写夹进抽屉，打算下次再给人看。',souvenir:'铅笔画的侧脸'},
  {id:'supper',track:'beacon',title:'学着照顾晚归的人',kind:'kitchen',
    plans:['学着给晚归的人留一碗热汤','研究怎么让一份点心不受潮','学做一份从前没吃过的夜宵'],
    stages:[['mail','friend','在摊位旁请教了配方'],['home','day','小火试了第一锅'],['mail','evening','把还温着的那份端了出去']],
    result:'最后一份也被吃光了，我记住了那个火候。',souvenir:'一张沾了油的食谱'},
  {id:'walk',track:'whale',title:'把一段路听完',kind:'sound',
    plans:['听清楚风从哪边拐弯','记下一个地方清早和傍晚的声音','听听关门以后街上还剩下什么声音'],
    stages:[['field','morning','听完了清早的声音'],['field','evening','在同一个地方待到傍晚'],['home','day','把两段不同的声音对起来听']],
    result:'我能从回声里听出一天的早晚了。',souvenir:'一段画在纸上的声音'},
  {id:'post',track:'orbit',title:'替一封信找归处',kind:'post',
    plans:['找找那封没有门牌号的信该送去哪里','把一张外地明信片传给没见过远方的人','给很久没联系的人捎张画'],
    stages:[['mail','open','在柜台登记了邮戳'],['field','dry','晴隙里去旧路口认了门牌'],['mail','friend','和朋友一起送完了那封信']],
    result:'有人收下了信，请我捎一句谢谢。',souvenir:'一张歪歪的邮戳'},
  {id:'rest',track:'peach',title:'给家里留一个空位',kind:'room',
    plans:['把窗下那块地方留给来坐坐的朋友','给喜欢晒太阳的东西腾出整面窗台','腾出一小片书架留给新故事'],
    stages:[['home','day','把几件旧物收进箱子'],['home','morning','清早量了量窗影落在哪边'],['home','friend','和朋友试着挪了几次家具']],
    result:'原来留空一点也挺好，屋里亮了许多。',souvenir:'一张手绘的房间平面图'},
  {id:'night',track:'orbit',title:'守在窗前等一颗星',kind:'sky',
    plans:['看看每晚同一片天空的变化','找齐屋顶上方的四颗星','和朋友试着给星星取名字'],
    stages:[['mail','friend','和朋友挑了一处没有遮挡的屋顶'],['field','stars','在夜里记下星星的位置'],['home','evening','趁天色刚暗又对照了一遍']],
    result:'星星的位置和我猜的差了一小截，明年再看看。',souvenir:'一页屋顶观星笔记'},
  {id:'neighbor',track:'beacon',title:'跟着邻居上一天班',kind:'help',
    plans:['去帮朋友收拾一间总是很忙的工坊','看看朋友的工作到底难在哪里','跟着朋友从开门忙到收摊'],
    stages:[['mail','friend','和朋友说好去搭把手'],['shop','open','去工坊清点东西'],['home','evening','把今天没做完的事整理好交还']],
    result:'终于明白那份工作有多少琐碎的事了。',souvenir:'磨旧的临时工牌'},
  {id:'listen',track:'whale',title:'听一段没讲完的故事',kind:'story',
    plans:['问问邻居小时候住在哪里','了解一件旧物的来历','替朋友把家里的旧事记下来'],
    stages:[['mail','friend','听到一半，对方就去忙了'],['home','day','照着听来的线索写了几行'],['mail','friend','终于等到朋友有空，听完了结尾']],
    result:'结局和想的不一样，记在了本子的最后一页。',souvenir:'一页折角的旧事'}
]
export const ensureErrands=w=>{
  w.side??={active:null,history:[],next:1,serial:0,finished:0,paused:0}
  return w.side
}
export function beginVisit(w,record){
  const side=ensureErrands(w)
  if(side.active||w.totals.completed<side.next)return
  const local=(w.p.activities||[]).map(p=>({...p,id:'local_'+p.id,local:true}))
  const available=[...programs,...local].filter(x=>!side.history.slice(-4).some(y=>y.program===x.id))
  const rank=p=>noise(w.seed,'errand',side.serial,p.id)+w.interest[p.track]*.005+
    (w.wear?.head===p.track? .18 : 0)+(w.boost?.track===p.track? .3 : 0)+(p.local? .43 : 0)
  const item=available.sort((a,b)=>rank(b)-rank(a))[0]
  const friend=choose(w.people,w.seed,side.serial,'privateTime')
  const plan=choose(item.plans,w.seed,side.serial,'plan')
  const task={program:item.id,id:'v'+(++side.serial),at:w.at,track:item.track,title:item.title,plan,
    index:0,friend:friend.name,region:w.p.name,due:w.at+6*DAY,next:w.at+3*HOUR,log:[],waits:[]}
  if(item.local)task.activity=structuredClone(item)
  side.next=w.totals.completed+(noise(w.seed,side.serial,'breather')>.68?2:1)
  side.active=task
  const e=record(w,'pursuit','想抽点时间，'+plan+'。','和'+friend.name+'说过这个念头。我想自己试一试。',{highlight:true,track:item.track,arc:task.id})
  task.log.push(e)
}
export function opportunity(w){
  const x=w.side?.active
  if(!x||x.next>w.at)return null
  const job=x.activity??programs.find(v=>v.id===x.program)
  const [where,r,label]=job.stages[x.index]
  const t=hour(w.at,w.tz),f=w.people.find(j=>j.name===x.friend)
  const gates={
    day:[t>=7&&t<20,'等白天再去'],friend:[f?.available,'要等'+x.friend+'忙完手头的事'],
    dry:[['clear','festival'].includes(w.sky)&&t<18,'要等天放晴'],
    stars:[t>=19&&['meteor','clear','festival'].includes(w.sky),'等一个能看见星星的夜晚'],
    evening:[t>=17&&t<21,'要到傍晚'],morning:[t>=6.5&&t<10.5,'等清早光线合适的时段'],
    open:[t>=w.p.open&&t<w.p.close,'等开门']
  }
  const [can,reason]=gates[r]
  return {key:r,can:!!can,why:can?'之前就想着'+x.plan+'，现在有机会。':reason+'。',label,friend:f,where:w.p[where],job}
}


function end(w,ok,reason,record){
  const s=w.side,x=s.active
  const e=record(w,ok?'visitEnd':'setAside',ok?reason:'先放一放「'+x.title+'」。',ok?x.plan:reason,{highlight:true,track:x.track,arc:x.id})
  x.log.push(e);x.end=w.at;x.done=ok
  if(ok){
    s.finished++
    const item=x.activity??programs.find(v=>v.id===x.program)
    w.interest[x.track]=clamp(w.interest[x.track]+5)
    const old=w.room.findIndex(i=>i.where==='窗边小桌')
    if(old>=0)w.room.splice(old,1)
    cap(w.room,{where:'窗边小桌',item:item.souvenir,track:x.track,at:w.at,source:x.title,arc:x.id},8)
    w.cameBack={at:w.at,why:x.title,track:x.track}
  }else s.paused++
  cap(s.history,x,20)
  s.active=null
}
export function visit(w,record){
  const x=w.side.active
  const q=opportunity(w)
  w.location=q.where;w.doing=x.title
  if(q.key==='friend'){
    q.friend.bond=clamp(q.friend.bond+4,-30,100)
    q.friend.met++;w.company=clamp(w.company-29);w.dayStats.talk++
    q.friend.place=q.where;q.friend.task='和'+w.name+'在一起'
  }
  w.curiosity=clamp(w.curiosity-26)
  const obj=q.label
  x.log.push(record(w,'visit',obj+'。',q.why,{track:x.track,arc:x.id,highlight:true}))
  x.index++
  if(x.index===q.job.stages.length){end(w,true,q.job.result,record);return}
  x.next=w.at+HOUR*(9+Math.floor(noise(w.seed,x.id,x.index)*12))
}
export function checkErrands(w,record){
  const s=ensureErrands(w)
  const x=s.active
  if(!x)return
  if(x.due<=w.at){end(w,false,'几次都没有合适的时机，想换件事做。',record);return}
  if(x.region!==w.p.name){end(w,false,'搬家打断了安排，等以后再回去看看。',record);return}
  const q=opportunity(w)
  if(q&&!q.can&&hour(w.at,w.tz)>7&&hour(w.at,w.tz)<21&&!x.waits.includes(x.index)){
    x.waits.push(x.index)
    x.log.push(record(w,'waiting','还惦记着「'+x.title+'」。',q.why,{track:x.track,arc:x.id,share:false}))
  }
}
