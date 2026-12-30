import { cap, choose, clamp, check, flag, day, time, hour, HOUR, TICK, DAY, MIN, str, num, one, noise, find, uniq } from './common.mjs'
import { presets, tracks, passions, titles, availability, skyNames, validateProfile } from './worlds.mjs'
import { crafts, dream } from './crafts.mjs'
import { receiveInputs } from './reflections.mjs'
import { ensureErrands, beginVisit, opportunity, visit, checkErrands } from './errands.mjs'
import { ensure, apology, makeUp, missed, sendWork, pendingReply, reply, grow, disposition, outfitTrace } from './growth.mjs'

const byTrack=fn=>Object.fromEntries(tracks.map((k,i)=>[k,fn(k,i)]))
const noun={sleep:'睡着了',break:'靠在窗边吹风',collect:'在外面收集材料',work:'正专心做东西',test:'在桌边试作品',meet:'和朋友有个约',chat:'在听朋友讲近况',explore:'在路上找灵感',home:'在整理房间',deliver:'把作品送出门',read:'在拆来信',restock:'正在交换材料',learn:'在练手艺',start:'在纸上画草图'}
const skyTrack={clear:'peach',wind:'whale',mist:'beacon',rain:'whale',meteor:'orbit',festival:'beacon'}
noun.repair='补上一次没赴的约'
noun.reply='在拆朋友的回信'
noun.visit='赴一段自己的小计划'
export const rememberOutfit=(w,at,model,method)=>outfitTrace(w,at,model,method,record)
const defaultTraits={craft:68,curious:62,care:58,energy:52}
const today=w=>day(w.at,w.tz)
const h=w=>hour(w.at,w.tz)
const index=w=>Math.floor((w.at+w.tz*MIN)/DAY)
const rand=(w,k,...parts)=>noise(w.seed,k,w.at,...parts)
const person=(p,i)=>({name:p.locals[i],job:p.jobs[i],bond:0,busy:false,place:p.home,task:'休息',projects:0,stock:1,met:0})
const steps={collect:'备料',work:'制作',test:'试用',deliver:'送出'}
const slice=w=>({at:w.at,place:w.location,sky:w.sky,action:w.doing,key:w.action})
export function initWorld(at,{tz=480,seed='tide-17',profile=presets.harbor,name='小满',traits={}}={}){
  const p=validateProfile(profile)
  const w={birth:at,at:Math.floor(at/TICK)*TICK,tz:num(tz,-720,840),seed:str(seed,64),name:str(name,12),p,
    traits:{...defaultTraits},energy:78,company:46,curiosity:50,action:'start',doing:noun.start,location:p.home,sky:'clear',skyUntil:0,
    people:p.locals.map((_,i)=>person(p,i)),skill:byTrack(()=>0),interest:byTrack((t)=>Math.round(noise(seed,t,'interest')*12)+34),
    inventory:[],project:null,promise:null,number:0,lastTrack:null,signals:[],weather:null,seen:[],inbox:[],
    events:[],highlights:[],history:[],storyId:0,room:[],decisions:[],diary:[],dayStats:null,
    shared:[],photos:[],mood:'平静',trips:[],wishes:[],blocked:[],lastWish:null,wear:null,keepsake:null,
    totals:{completed:0,failed:0,promises:0,kept:0,missed:0,gifts:0,spoiled:0,gathered:0,days:0,shared:0,exchanged:0},
    serial:0,activeDay:null,boost:null}
  for(const t of Object.keys(defaultTraits))if(traits[t]!==undefined)w.traits[t]=num(traits[t],0,100)
  ensure(w);ensureErrands(w);updateSky(w);newDay(w);peopleAt(w);start(w,true)
  w.project.phaseLabel=steps.collect
  w.project.log[0].at=at
  if(h(w)<6.5||h(w)>=22){w.action='sleep';w.doing=noun.sleep;w.mood='困了'}
  w.location=p.home
  return w
}
function record(w,type,line,why='',extra={}){
  const craft=['promise','miss','decline','kept'].includes(type)?null:w.project
  const item={id:'e'+(++w.serial),at:w.at,type,line,why,region:w.p.name,place:w.location,sky:w.sky,arc:craft?.id??null,track:craft?.track??null,share:true,...extra}
  cap(w.events,item,160)
  if(item.highlight)cap(w.highlights,item,60)
  if(w.project&&item.arc===w.project.id)cap(w.project.log,item,14)
  return item
}
function updateSky(w){
  if(w.weather&&w.weather.until<=w.at)w.weather=null
  if(w.weather){w.sky=w.weather.sky;w.skyUntil=w.weather.until;return}
  const period=Math.floor((w.at+w.tz*MIN)/(6*HOUR))
  const a=noise(w.seed,period,w.p.name,'weather')*100
  w.sky=a<w.p.rain?'rain':a<w.p.rain+9?'mist':a<w.p.rain+18?'wind':a>96&&h(w)>=18?'meteor':'clear'
  w.skyUntil=(period+1)*6*HOUR-w.tz*MIN
}
function newDay(w){
  if(w.activeDay) {
    const highlights=w.events.filter(e=>day(e.at,w.tz)===w.activeDay&&e.share)
    const m=highlights.filter(e=>e.highlight)
    const picked=m.at(-1)||highlights.at(-1)
    cap(w.diary,{day:w.activeDay,at:w.at-TICK,region:w.p.name,headline:picked?.line??'安静的一天。',id:picked?.id,stats:w.dayStats},366)
    w.totals.days++
    for(const t of tracks)w.interest[t]=clamp(0.91*w.interest[t]+3.2)
  }
  w.activeDay=today(w)
  w.dayStats={visited:0,rested:0,breaks:0,craft:0,talk:0,found:0,completed:0,explored:0,planned:false}
}


function peopleAt(w){
  const p=w.p,t=h(w),shop=t>=p.open&&t<p.close
  let seats=p.slots
  for(const [i,f] of w.people.entries()){
    const shift=(t*2+i*5+index(w)*3)%(14+i*2), was=f.task
    const meet=w.promise?.person===i&&w.at>=w.promise.at&&w.at<w.promise.end
    const off=t<7+i/2||t>=20-i/2
    const needsBench=!(off||meet)&&shift<3&&f.stock>0&&shop
    const onBench=needsBench&&seats>0
    if(onBench)seats--
    f.busy=!(off||meet)&&(needsBench||shift===9)
    f.task=meet?'等你赴约':off?'在家休息':onBench?'使用'+p.machine:needsBench?'等空位':shift<6?'在外面收集材料':shift<10?'料理自己的事':'在歇脚'
    f.place=meet?p.mail:off?p.home:needsBench?p.shop:shift<6?p.field:p.mail
    if(was==='使用'+p.machine&&f.task!==was){f.projects++;f.stock=Math.max(0,f.stock-1)}
    if(was==='在外面收集材料'&&was!==f.task)f.stock=Math.min(f.stock+1,5)
    f.available=!off&&!f.busy&&!meet
  }
}
function start(w,first=false){
  const prefer=w.boost&&w.boost.until>=w.at?w.boost.track:null
  const scored=tracks.map(track=>{
    const seen=w.history.slice(-5).filter(x=>x.track===track).length
    const score=w.interest[track]*.6 + rand(w,'inspiration',track,w.number)*21+
      (prefer===track?31:0)+(skyTrack[w.sky]===track?13:0)+(w.keepsake===track?3:0)
      -seen*(6+w.traits.curious*.07)-(track===w.lastTrack?14:0)
    return {track,score}
  }).sort((a,b)=>b.score-a.score)
  const track=scored[0].track
  const list=crafts[track],available=list.filter(c=>!w.history.slice(-10).some(k=>k.obj===c[0]))
  const [obj,issue,fix,use,item]=choose(available.length?available:list,w.seed,w.at,w.number,track)
  const recent=w.history.slice(-2)
  const candidates=w.people.map((f,i)=>({i,score:noise(w.seed,w.number,'recipient',f.name)*35+f.bond*.04-recent.filter(e=>e.recipient===f.name).length*13}))
  const i=candidates.sort((a,b)=>b.score-a.score)[0].i,recipient=w.people[i].name
  const cause=prefer===track?(w.boost?.cause||'窗边的新线索'):track===skyTrack[w.sky]?skyNames[w.sky]+'给了我一个念头':passions[track]+'一直是我喜欢的事'
  w.project={id:'p'+(++w.number),track,obj,issue,fix,use,item,recipient,person:i,phase:'collect',started:w.at,failures:0,steps:0,needed:w.p.need,
    effort:5+Math.floor(rand(w,'effort')*5),log:[],cause,progress:0,preparedAt:null,lastSetback:null,visits:0}
  w.location=w.p.home
  w.project.recipientRegion=w.p.name
  record(w,'idea',(first?'草稿纸上有个想法，做':'想给'+recipient+'做')+'一'+(obj.endsWith('灯')?'盏':'件')+obj+'，用来'+use+'。',cause,{highlight:true})
  if(prefer===track){
    const note=w.shared.find(n=>n.id===w.boost.ref)
    if(note)note.project={arc:w.project.id,obj,started:w.at}
    w.boost=null
  }
}
function plan(w){
  const t=h(w),d=w.dayStats
  if(w.promise||w.nextTrip||d.planned||t<8||t>=16)return
  if(rand(w,'invite')>.075+w.traits.care*.001)return
  d.planned=true
  const i=Math.floor(rand(w,'who')*3),f=w.people[i]
  const delay=(3+Math.floor(rand(w,'when')*3))*TICK
  const at=w.at+delay
  const invitations=['换一张手绘地图','聊聊昨晚的天色','修一把松动的椅子','分一壶热茶','排练一首新曲子','为路过的人指路','把旧信装订成册','看看新画好的路标','猜一猜明天的天气','一起补好旧风筝','画两张彼此的速写','交换喜欢的唱片']
  const recent=w.invitations??=[]
  const act=choose(invitations.filter(x=>!recent.includes(x)),w.seed,today(w),i)
  cap(recent,act,5)
  const text=f.name+'约我去'+w.p.mail+act+'。'
  if(w.energy>16&&(rand(w,'yes')<.43+.005*w.traits.care||f.bond>40)){
    w.promise={person:i,at,end:at+(rand(w,'shortVisit')<.42?TICK:HOUR),act}
    w.totals.promises++
    record(w,'promise','和'+f.name+'约好 '+time(at,w.tz)+' 在'+w.p.mail+act+'。',text)
  }else record(w,'decline','这次没答应'+f.name+'的邀请。',w.energy<17?'我需要睡一会儿。':text+'我想留一段完整的时间给自己。')
}
function age(w,gate) {
  if(w.promise&&w.at>=w.promise.end){
    const f=w.people[w.promise.person]
    f.bond=clamp(f.bond-5,-30,100);w.totals.missed++
    missed(w,f,w.promise.act)
    record(w,'miss','没赶上和'+f.name+'的约。',w.energy<10?'太累了，睡过了头。':'忙别的事，错过了约定的时段。',{highlight:true})
    w.promise=null
  }
  if(w.p.fresh){
    for(const m of w.inventory)m.left-=gate.age/2
    const n=w.inventory.length
    w.inventory=w.inventory.filter(m=>m.left>0)
    const lost=n-w.inventory.length
    if(lost){
      w.totals.spoiled+=lost
      if(!w.project?.lastSetback||w.at-w.project.lastSetback>=6*HOUR){
        record(w,'spoiled','攒的'+w.p.material+'散掉了。下回要早些动手。','材料有保鲜时间，放久了会消失。')
        if(w.project)w.project.lastSetback=w.at
      }
    }
  }
  if(w.boost&&w.boost.until<w.at)w.boost=null
  w.inbox=w.inbox.filter(x=>x.expires>w.at)
}


export function options(w){
  const t=h(w),g=w.project,d=w.dayStats,p=w.p,c=disposition(w)
  const gate=availability(p,t,index(w),w.sky)
  const list=[],rejected=[]
  const offer=(key,base,why,allowed=true,no='')=>{
    if(!allowed){rejected.push({key,label:noun[key],why:no});return}
    const score=base+(w.action===key?4:0)+rand(w,'score',key)*9
    list.push({key,label:noun[key],score:Math.round(score*10)/10,why})
  }
  const friend=w.people.find(f=>f.available&&f.stock>0)
  const workOpen=t>=p.open&&t<p.close
  const using=w.people.filter(f=>f.task==='使用'+p.machine)
  const can=workOpen&&using.length<p.slots
  const short=g?.phase==='collect'&&w.inventory.length<g.needed
  const urgent=g&&w.at-g.started>2*DAY
  const meet=w.promise&&w.at>=w.promise.at&&w.at<w.promise.end
  if(t<6.5||t>=22||w.energy<=3){
    offer('sleep',110,t<6.5||t>=22?'该睡了，明天再接着做。':'实在撑不住了，得先补觉。')
    return {list,rejected,gate}
  }
  offer('break',Math.max(1,(47-w.energy)*1.64+c.energy*.14)+(w.action==='break'?4:0),'歇一歇，留点力气给后面的事。')
  if(w.promise)offer('meet',29+c.care*.49+(w.promise.end-w.at===TICK?7:0),'答应过'+w.people[w.promise.person].name+'，只等到 '+time(w.promise.end,w.tz)+'。',meet,'还没到约定的时间。')
  if(w.inbox.length)offer('read',56+c.curious*.16,'有一封刚到的信，想看看里面有什么。')
  const m=pendingReply(w),fix=apology(w)
  if(m)offer('reply',43+c.curious*.14+Math.min(32,(w.at-m.due)/HOUR),'想知道'+m.recipient+'有没有用上那件'+m.obj+'。')
  if(fix)offer('repair',34+c.care*.25+Math.min(28,(w.at-fix.debt.at)/HOUR),'上次没赶上，想当面给'+fix.debt.name+'一个交代。',fix.can,'还没到能见面的时刻。')
  offer('chat',w.company*.69+c.care*.12-d.talk*3,'一阵子没和朋友说话了。',w.people.some(f=>f.available),'朋友们都在忙。')
  offer('explore',4+w.curiosity*.58+c.curious*.11-d.explored*2,'想出门看看有没有没见过的东西。')
  offer('home',17+Math.min(10,w.room.length)+(t>=19?16:0)-d.visited*5,'给小屋收拾出一块空地。',d.visited<2,'今天已经收拾过了。')
  offer('learn',15+c.craft*.22-d.craft*2,'练一会儿手上的活。',d.craft<3,'今天练习得够久了。')
  if(w.side?.active){
    const v=opportunity(w)
    if(v)offer('visit',48+c.curious*.18+(w.side.active.due-w.at<DAY?22:0),v.why,v.can,v.why)
    else rejected.push({key:'visit',label:w.side.active.title,why:'等下一段空闲，今天先做些别的。'})
  }else if(!g){
    offer('start',34+Math.min(38,(w.at-(w.history.at(-1)?.end??w.at))/HOUR*4),'把攒下来的想法挑一个试试。',!w.history.length||w.at-w.history.at(-1).end>=5*HOUR,'上一件刚送出去，先歇一阵。')
  }else{
    const invested=3+Math.min(14,g.steps*1.75)+(urgent?14:0)
    if(short){
      offer('collect',43+invested+(p.fresh?9:0),gate.why+'，正适合收一点'+p.material+'。',gate.ok,gate.why)
      const stalled=w.at-g.started>=14*HOUR||w.totals.spoiled>0&&w.inventory.length
      offer('restock',(stalled?48:12)+(urgent?15:0),'等不及下一次采集，去找朋友换一点。',!!friend&&!gate.ok&&!!stalled,'这会儿还换不到。')
    }else if(g.phase==='collect'||g.phase==='work'){
      const risk=p.fresh>0&&w.inventory.some(m=>m.left<=2)
      offer('work',31+c.craft*.18+invested+(risk?32:0)+(t>=p.close-.5?13:0),'材料齐了，'+p.machine+'也空着。'+(risk?'再晚材料就要散掉了。':''),
        can,workOpen?using.map(f=>f.name).join('、')+'正在用'+p.machine+'。':p.shop+'已经关门了。')
    }else if(g.phase==='test')offer('test',42+invested,'先看看'+g.obj+'能不能真的派上用场。')
    else if(g.phase==='deliver')offer('deliver',47+invested,'带给'+g.recipient+'试试。',g.remotely?workOpen:w.people[g.person].available,'对方现在抽不开身。')
  }
  return {list:list.sort((a,b)=>b.score-a.score),rejected,gate}
}


function decorate(w,g){
  const where=choose(['书桌左侧','靠窗的木架','床头小柜','门边','书架第二层','窗台','写字台的角落','墙上的挂架'],w.seed,g.id,'place')
  const old=w.room.find(x=>x.where===where)
  if(old)w.room.splice(w.room.indexOf(old),1)
  const item={where,item:g.item,track:g.track,at:w.at,source:g.obj,arc:g.id}
  cap(w.room,item,8)
  record(w,'home','把'+g.item+'放在了'+where+'。','是做'+g.obj+'时留下的。'+(old?'把原来的'+old.item+'收到抽屉里了。':''),{highlight:false})
}
function maybeWish(w,g){
  if(w.wishes.some(x=>x.status==='open'||x.status==='later'&&(x.track===g.track||w.at-x.changed<28*DAY))||w.blocked.includes(g.track))return
  if(w.lastWish&&w.at-w.lastWish<8*DAY)return
  const prior=w.history.filter(x=>x.track===g.track&&x.end>(w.lastWish??0))
  if(prior.length<2||new Set(prior.map(x=>day(x.end,w.tz))).size<2||!prior.some(x=>x.failures||x.returned||x.withFriend))return
  if(w.wear?.head===g.track||w.wishes.some(x=>x.track===g.track&&['agreed','worn'].includes(x.status)))return
  const [role,line,motif,voice]=dream[g.track]
  const proof=prior.slice(-3).map(x=>({arc:x.arc,obj:x.obj,at:x.end,failures:x.failures,recipient:x.recipient,region:x.recipientRegion??x.region,trace:x.log.filter(y=>['idea','fail','pass','deliver'].includes(y.type)).map(y=>({line:y.line,at:y.at,id:y.id}))}))
  const wish={id:'wish'+(++w.storyId),track:g.track,role,line,motif,voice,at:w.at,status:'open',
    because:'做过'+proof.map(x=>x.obj).join('、')+'，也给'+uniq(proof.map(x=>x.recipient)).join('和')+'送过自己的作品。',proof,
    body:choose(['cloud','stand','tide'],w.seed,g.id,'shape'),color:null}
  w.wishes.push(wish);w.lastWish=w.at
  record(w,'wish',line,wish.because,{share:false,highlight:true})
}
function deliver(w,g){
  const f=w.people[g.person]
  w.location=g.remotely?w.p.mail:f.place;w.doing='把'+g.obj+'送给'+g.recipient
  if(!g.remotely)f.bond=clamp(f.bond+6)
  w.totals.completed++;w.dayStats.completed++
  w.interest[g.track]=clamp(w.interest[g.track]+4)
  w.skill[g.track]=clamp(w.skill[g.track]+3)
  const line=g.remotely?'把'+g.obj+'寄给远方的'+g.recipient+'了。':g.recipient+'收下了我做的'+g.obj+'。'
  record(w,'deliver',line,'想'+g.use+'。'+(g.failures?'来回改了 '+g.failures+' 次。':'这回试用很顺利。'),{highlight:true})
  decorate(w,g)
  const arc={arc:g.id,start:g.started,end:w.at,track:g.track,region:w.p.name,recipientRegion:g.recipientRegion??w.p.name,obj:g.obj,recipient:g.recipient,failures:g.failures,visits:g.visits,withFriend:!!g.withFriend,log:g.log,steps:g.steps}
  cap(w.history,arc,36)
  sendWork(w,g)
  maybeWish(w,g)
  const memory=w.shared.find(n=>n.project?.arc===g.id)
  if(memory)Object.assign(memory.project,{delivered:w.at,to:g.recipient})
  w.lastTrack=g.track;w.project=null
  beginVisit(w,record)
}
function work(w,g){
  if(g.phase==='collect'){
    w.inventory.splice(0,g.needed);g.phase='work';g.preparedAt=w.at
    record(w,'work','把'+w.p.material+'装进'+w.p.machine+'，开始做'+g.obj+'。','材料备齐了。')
  }
  w.doing='在'+w.p.shop+'做'+g.obj
  w.location=w.p.shop;w.energy-=5;g.steps++
  if(g.steps>=g.effort){g.phase='test';g.progress=100}
  else g.progress=Math.round(g.steps/g.effort*100)
  w.dayStats.craft++
}
function testPiece(w,g){
  w.doing='试一试'+g.obj
  const failure=rand(w,'test',g.id,g.failures)<(.60-.0035*w.skill[g.track]-.17*g.failures-(g.withFriend?.1:0))
  if(g.failures<3&&failure){
    g.failures++;w.totals.failed++
    w.skill[g.track]=clamp(w.skill[g.track]+4)
    record(w,'fail',g.obj+'没做成，'+g.issue+'。','准备'+g.fix+'，再试一次。',{highlight:true})
    g.steps=Math.max(0,g.effort-3);g.progress=Math.round(g.steps/g.effort*100)
    g.phase='work';g.lastSetback=w.at
  }else{
    g.phase='deliver'
    record(w,'pass',g.failures?'改了 '+g.failures+' 次，'+g.obj+'终于能用了。':g.obj+'第一次试就能用。',g.failures?g.fix+'，这次奏效了。':'现在可以拿给'+g.recipient+'了。',{highlight:true})
  }
}


function act(w,action,gate){
  const {key,why}=action,g=w.project,d=w.dayStats,p=w.p
  w.location=p.home;w.action=key;w.doing=noun[key]
  w.company=clamp(w.company+2);w.curiosity=clamp(w.curiosity+2)
  w.energy=clamp(w.energy-(key==='sleep'||key==='break'?0:2.1))
  switch(key){
    case 'sleep':w.energy+=7;d.rested++;break
    case 'repair':makeUp(w,record);break
    case 'reply':reply(w,record);break
    case 'visit':visit(w,record);break
    case 'break':w.energy+=15;d.rested++;d.breaks=(d.breaks||0)+1;break
    case 'start':start(w);break
    case 'work':work(w,g);break
    case 'test':testPiece(w,g);break
    case 'deliver':deliver(w,g);break
    case 'collect':case 'restock': {
      const exchange=key==='restock',source=w.people.find(f=>f.available&&f.stock>0)
      const count=Math.min(g.needed-w.inventory.length,exchange?1:gate.gain)
      w.location=exchange?source.place:p.field
      if(exchange){source.stock--;g.withFriend=true;w.totals.exchanged++;w.company=clamp(w.company-12)}
      for(let i=0;i<count;i++)w.inventory.push({left:p.fresh,at:w.at})
      w.totals.gathered+=count;g.visits++;w.energy-=2;d.found+=count
      w.doing=exchange?'和'+source.name+'交换材料':'在'+p.field+'收集'+p.material
      if(w.inventory.length===g.needed||exchange)record(w,key,(exchange?'用一张'+p.paper+'和'+source.name+'换到了':'在'+p.field+'收到了')+p.material+'。'+(w.inventory.length===g.needed?g.obj+'的材料齐了。':''),why)
      break
    }
    case 'meet':{
      const q=w.promise,f=w.people[q.person]
      f.bond=clamp(f.bond+5);f.met++;w.location=p.mail;w.company=clamp(w.company-42)
      w.doing='和'+f.name+'一起'+q.act
      w.totals.kept++;d.talk++
      record(w,'kept','和'+f.name+'在'+p.mail+q.act+'。',why,{highlight:true})
      if(g&&f.stock>0&&g.phase==='collect'&&w.inventory.length<g.needed){
        f.stock--;w.inventory.push({left:p.fresh,at:w.at});w.totals.gifts++;g.withFriend=true
        record(w,'gift',f.name+'给我留了一份'+p.material+'。','刚好能拿来做'+g.obj+'。')
      }
      w.promise=null;break
    }
    case 'chat':{
      const f=choose(w.people.filter(x=>x.available),w.seed,w.at,'talk')
      w.company=clamp(w.company-33);w.location=f.place
      w.doing='和'+f.name+'聊一会儿';d.talk++;f.met++;f.bond=clamp(f.bond+1)
      if(g&&g.failures&&g.phase==='work'&&!g.withFriend){
        g.withFriend=true;record(w,'help',f.name+'陪我看了看'+g.obj+'。','有人搭把手，下一次试用更有把握。')
      }
      break
    }
    case 'read':{
      const m=w.inbox.shift()
      const note=w.shared.find(n=>n.id===m.ref)
      if(note)note.readAt=w.at
      w.location=p.mail;w.curiosity=clamp(w.curiosity-26)
      w.interest[m.track]=clamp(w.interest[m.track]+12)
      w.boost={track:m.track,until:w.at+3*DAY,cause:m.source+'让我想起要'+passions[m.track]+'。',ref:m.ref}
      w.doing='在'+p.mail+'拆信'
      record(w,'read','读了'+m.source+'，有点想'+passions[m.track]+'。',m.scene?m.scene+'。':'下一件要做的东西有了新方向。',{share:!m.private,highlight:true,ref:m.ref,track:m.track,arc:null})
      break
    }
    case 'explore':{
      d.explored++;w.location=p.field
      w.curiosity=clamp(w.curiosity-31)
      if(d.explored===1){
        const track=skyTrack[w.sky];w.interest[track]=clamp(w.interest[track]+3)
        const detail={clear:'日头把窗影拉得很长',mist:'雾把远处的屋子藏了起来',rain:'雨点顺着屋檐排成一串',wind:'风把衣角吹得直响',meteor:'一颗星划过屋顶',festival:'街角多了许多纸灯'}[w.sky]
        record(w,'see','走到'+p.field+'，'+detail+'。',why,{track,arc:null})
      }
      break
    }
    case 'home':d.visited++;w.energy+=3;break
    case 'learn':d.craft++;if(g)w.skill[g.track]=clamp(w.skill[g.track]+.2);break
  }
  w.energy=clamp(w.energy)
  w.mood=key==='sleep'?'困了':w.energy<25?'有点累':key==='deliver'||key==='meet'?'开心':key==='work'||key==='test'?'认真':key==='read'||key==='explore'?'好奇':'放松'
}


function step(w){
  w.at+=TICK
  const before=slice(w)
  if(w.at>=w.skyUntil)updateSky(w)
  if(today(w)!==w.activeDay)newDay(w)
  if(w.outside)receiveInputs(w,signal,record)
  if(h(w)===8)grow(w,record)
  const gate=availability(w.p,h(w),index(w),w.sky)
  age(w,gate);plan(w);peopleAt(w)
  checkErrands(w,record)
  const {list,rejected}=options(w)
  const win=list[0]
  if(w.action!==win.key||win.key==='test'||win.key==='deliver'||win.key==='collect') {
    cap(w.decisions,{at:w.at,choice:win,other:list.slice(1,3),rejected,energy:Math.round(w.energy),sky:w.sky,arc:w.project?.id??null,previous:before.action},32)
  }
  act(w,win,gate)
  if(w.project)w.project.phaseLabel=steps[w.project.phase]
  if(w.nextTrip&&!w.promise&&w.at>=w.nextTrip.after)enterRegion(w,w.nextTrip.profile)
}
export function advanceWorld(w,at){
  ensure(w)
  ensureErrands(w)
  check(Number.isFinite(at)&&at<=w.at+DAY*3660,'单次最多模拟十年')
  while(w.at+TICK<=at)step(w)
  return w
}


export function enterRegion(w,profile,when=w.at){
  const p=validateProfile(profile)
  check(!w.promise,'还有约没赴，等约定结束后再出发。',409)
  delete w.nextTrip
  const old=w.p.name
  const exit={at:when,profile:w.p,people:w.people,from:old,to:p.name,arc:w.project?.id??null}
  const prev=w.trips.findLast(t=>t.from===p.name&&t.profile.locals.join('|')===p.locals.join('|'))
  cap(w.trips,exit,16)
  w.p=p;w.location=p.home
  w.people=p.locals.map((_,i)=>{
    const f=person(p,i),earlier=prev?.people[i]
    if(earlier)Object.assign(f,{bond:earlier.bond,met:earlier.met,projects:earlier.projects,stock:earlier.stock})
    return f
  })
  if(w.project?.phase==='collect'){
    w.project.needed=p.need
    w.inventory=[]
  }
  w.weather=null;updateSky(w);peopleAt(w)
  checkErrands(w,record)
  if(w.project){
    const g=w.project
    g.person=w.p.name===g.recipientRegion?w.people.findIndex(f=>f.name===g.recipient):-1
    if(g.person<0){g.person=0;g.remotely=true}
    else g.remotely=false
  }
  w.action=h(w)<6.5||h(w)>=22?'sleep':'home';w.doing=noun[w.action]
  record(w,'travel','从'+old+'搬到了'+p.name+'。',w.project?'草图和半成品都带上了，原料留在原地。':'把架上的纪念品都装进了行李。',{at:when,highlight:true,arc:null,track:null})
  return exit
}
const sources={letter:'远方的来信',visitor:'过路人的留言',sky:'星象台的预报',season:'节令寄来的明信片',message:'同桌的便笺',holiday:'节日的请柬'}
export function signal(w,a,at){
  const type=one(a.kind,['weather',...Object.keys(sources)])
  const ref='s'+(++w.storyId)
  if(type==='weather'){
    const sky=one(a.sky,Object.keys(skyNames)),hours=num(a.hours??6,1,48)
    w.weather={sky,until:at+hours*HOUR};updateSky(w)
    const item={ref,kind:type,at,sky,until:w.skyUntil}
    cap(w.signals,item,40)
    record(w,'weather','窗外的天色变了，'+skyNames[sky]+'。','收到了外界的天气信号。',{at,arc:null,track:skyTrack[sky]})
    return item
  }
  const priv=type==='message',track=one(a.track??(type==='sky'?'orbit':type==='season'?'peach':type==='holiday'?'beacon':'whale'),tracks)
  if(priv){
    check(a.consent===true,'请明确选择让伙伴记住这条便笺。')
    check(w.shared.length<60,'请先整理已分享的便笺。')
    w.shared.unshift({id:ref,text:str(a.text,160),at,track})
    w.totals.shared++
  }
  check(w.inbox.length<16,'信箱暂时满了，等伙伴读完再投递。')
  const item={ref,kind:type,at,expires:at+3*DAY,source:sources[type],private:priv,track}
  w.inbox.push(item)
  cap(w.signals,item,40)
  if(type==='sky'||type==='holiday'){
    w.weather={sky:type==='sky'?'meteor':'festival',until:at+5*HOUR}
    updateSky(w)
  }
  return item
}
export function memory(w,a){
  const item=find(w.shared,a.id)
  if(a.op==='memory.edit'){item.text=str(a.text,160);return}
  check(a.op==='memory.forget')
  w.shared=w.shared.filter(x=>x!==item)
  for(const key of ['signals','inbox','highlights','events'])w[key]=w[key].filter(x=>x.ref!==item.id)
  if(w.boost?.ref===item.id)w.boost=null
}
export function wishAction(w,a,at){
  const item=find(w.wishes,a.id)
  const action=one(a.decision,['agreed','later','declined','open'])
  check(['open','later'].includes(item.status)||item.status==='agreed'&&['later','declined'].includes(action),'这个愿望已有安排。',409)
  if(action==='agreed'){
    item.proposedBody??=item.body
    item.body=one(a.body??item.body,['stand','cloud','tide'])
    item.color=one(a.color??'original',['original','milk','indigo','coral'])
    w.keepsake=item.track
  }
  if(action==='declined')w.blocked.push(item.track)
  if(action==='declined'||action==='agreed')w.lastWish=at
  item.status=action;item.changed=at
  return item
}
export function traits(w,a){
  for(const k of Object.keys(defaultTraits))if(a[k]!==undefined)w.traits[k]=num(a[k],0,100)
}
