// Street banter is an ephemeral portrayal of a logged interaction. It never
// changes anybody's memory. The quoted line of a keepsake always uses the
// exact words and speaker of the scene the pair actually reached.
import {customs,findCorner} from './traditions.js'
import {episodes} from './almanac.js'

const first={
  bun:['切口也能当船帆吗？','可它只会往前走呀。','要是它今晚就想出海呢？'],
  parasol:['天都晴了，它还在打嗝。','三个小兜，怎么分？','嘘。它又想喝雨了。'],
  calf:['看，这条尾巴少了颗星。','它还认得回来的路吗？','镜片上，什么东西动了！'],
  swift:['给它左边也折道翅膀？','要是它飞过头了呢？','咦，它嘴里多了什么？'],
  beetle:['脚是装好了，先迈哪只？','翅膀怎么比脚还急呀？','还要再拧一圈吗？'],
  koi:['鱼尾的结打紧些？','两只眼睛各看一边？','我挡着它的路了吗？'],
  cloud:['等一下，这茶里有朵云。','两个人，只有一朵云呀。','它们都想坐对面。'],
  seed:['要给菜篮拴根绳子吗？','这里漏风，用什么颜色补？','它会飞得比我们高吗？']
}
const timeAt=(at,tz)=>{
 const d=new Date(at+tz*60000)
 return d.getUTCHours()+' 点'+(d.getUTCMinutes()?'半':'')
}
const tastes=[
  ['就一小会儿。再待一小会儿。','嗯。让我也多看一眼。'],
  ['快说，趁这会儿有空。','好！就一小会儿。'],
  ['这事儿，我想给它起个名。','名字先欠着，慢慢想。'],
  ['慢慢来，赶着说容易漏。','嗯，我听着呢。'],
  ['你发现没有？再往上看一点。','就这么一点？看见了。'],
  ['要写下来，我得用两页纸。','好，我等你说完。'],
  ['我比划给你看，更好懂。','你画慢点儿，等一下。'],
  ['你看。','嗯。'],
  ['坐这儿吧，慢慢讲。','好。让我想想从哪儿说起。'],
  ['我可记得一清二楚。','你说，我听着！'],
  ['让我数一数……','不急，一个一个来。'],
  ['你听，像不像少了一拍？','再来一次，听见了。']
]
const help=[
  '来，我也搭一把手。','来来来，这头交给我。','我瞧瞧，哪儿能用上我？','你歇一歇，我来。','分我一半，刚好。','我来，很快的！',
  '这边我来，你顾好那头。','我来。','让我帮你松口气。','再多两只手就容易啦。','一人一半，正好。','一、二，搭手！'
]
const relief=[
  '嘿，省了我一点点力气。','来得正好！','好眼力，正缺个帮手。','慢着点，别累着。','嗯，这下省事多了。','等我腾出手，再好好谢你。',
  '稳当多了。','谢了。','那我就歇口气。','有你就快多啦！','行，这份心意记下了。','嘿，正合拍。'
]
const light=[
  ['你也来得这么早？','怕让你等呀。'],
  ['这边，这边！','老远就看见你招手了。'],
  ['我还怕走错地方呢。','这就对了，刚好。'],
  ['等久了吗？','刚好歇了会儿。']
]
const peace=[
  ['上回的事，我想说清楚。','嗯，坐近些说。'],
  ['那天，我心里一直别扭。','我也想听听你的意思。'],
  ['我是不是急了点？','听着呢。慢慢说。']
]
const gift=[
  ['喏，分给你。','那我就收下啦。'],
  ['藏在手里，猜猜是什么？','我可要睁眼看了啊。'],
  ['这个，给你。','给我？那我收好了。']
]
const odd=[
  ['这事儿你怎么看？','还真叫我想了一会儿。'],
  ['瞧，手上的活儿先放一放。','好，你说。'],
  ['有件事，想听听你的主意。','有意思，接着说。']
]
export function exchange(w,id,item){
 if(!item)return null
 const {who,e:v}=item
 if(v.tick!==w.tick||id===who||![id,who].includes(v.by))return null
 const a=v.by,b=a===id?who:id
 if([a,b].some(n=>w.people[n]?.place!==v.place||w.people[n].action==='sleep'))return null
 const before=w.recent?.find(o=>o.id===v.id)
 const pick=bunch=>bunch[(v.id+3*a+b*11+v.day)%bunch.length]
 const written=(left,right,words)=>[{s:left,line:words[0]},{s:right,line:words[1]}]
 const say=words=>written(a,b,words)
 if(v.piece){
   const q=findCorner(w,v.corner)
   const act=v.act
   if(q?.k!==v.piece||q.visits[act]?.id!==v.id||!first[v.piece]?.[act])return null
   const reply=before?.scenelet?.reply??(act===1?q.a:q.b)
   return written(reply===a?b:a,reply,[first[v.piece][act],customs[v.piece].steps[act][1]])
 }
 if(v.type==='offer'){
   const appt=w.promises.find(t=>t.id===v.id)
   if(!appt)return null
   return say([timeAt(appt.at,w.tz)+'，一起'+appt.verb+'？',['我记下时间了。','好，我记着。','到时候见。'][b%3]])
 }
 if(v.type==='postTrip'&&episodes[v.k]){
   const ep=episodes[v.k]
   return say(['你看，'+ep.where+'的这一页。',ep.title+'？再讲一点。'])
 }
 if(v.type==='meet')return say(v.keptAgain?['这一次，两个人都到了。','刚才听见脚步，就猜是你。']:pick(light))
 if(v.type==='repair')return say(before?.title?.includes('轮流')?['下次咱们轮着来？','好，先说说各要用多久。']:
    before?.title?.includes('抱歉')?['上回让你等了。对不住。','过来吧，坐这边。']:pick(peace))
 if(v.type==='help'||v.type==='thanks')return say([v.type==='thanks'||v.kind==='returned'?
    ['上回多亏了你。换我来。','这回轮到我帮你了。','欠你一回，今天补上。'][v.id%3]:help[a],relief[b]])
 if(v.type==='give'||v.type==='share'||v.type==='gift')return say(pick(gift))
 if(v.type==='talk'){
   const what=before?.title||''
   if(what.includes('天边'))return say(['那朵云，你猜像什么？','像一艘歪歪的小船。'])
   if(what.includes('茶'))return say(['分一点给我尝尝？','慢点喝。'])
   if(what.includes('草图'))return say(['我的先给你看。','换你猜我画了什么。'])
   if(what.includes('集市'))return say(['下回一起逛集市？','好，咱们一起去。'])
   return say(v.id%2?tastes[a]:pick(odd))
 }
 if(v.type==='trade'||v.type==='deliver')return say(pick([
   ['这一份，点点看。','收到了。'],['请收好。','嗯，正合适。'],['都在这儿了。','好，交给我。']
 ]))
 if(v.type==='copy')return say(['借我再看一眼？','看吧，这个角最有意思。'])
 return null
}

// Only show a short exchange on a deliberately followed close shot. The
// same encounter will not repeat indefinitely on a paused calendar.
export function byEar(canvas,name){
 const el=canvas.parentElement.querySelector('.byEar')
 const who=el.querySelector('b'),sentence=el.querySelector('span')
 const reset=()=>{el.hidden=true;el.classList.remove('reply')}
 const heard=new Set()
 let id=null,clip=null,age=0,index=-1
 function hide(){
   if(!clip&&el.hidden)return
   if(clip)for(const o of clip.cast)delete o.replyAt
   clip=null;index=-1;id=null;reset()
 }
 function draw(w,run,cast,watch,t,cam,width,height){
   const a=cast.get(watch),pair=a?.encounter
   const b=pair&&cast.get(pair.who)
   if(!a?.root.visible||!b?.root.visible||b.encounter?.who!==watch||
     a.body.route||b.body.route||a.root.position.distanceToSquared(b.root.position)>6.25){
      if(clip)hide()
      return
   }
   const token=run+'.'+pair.e.id
   if(token!==id){
     hide()
     if(heard.has(token))return
     const words=exchange(w,watch,pair)
     if(!words)return
     id=token
     clip={cast:[a,b],words,start:t}
     for(const o of clip.cast)o.replyAt={start:t+.607,first:o.i===words[0].s}
   }
   age=t-clip.start
   if(age>7.453){
     heard.add(token)
     if(heard.size>26)heard.delete(heard.values().next().value)
     hide()
     return
   }
   const next=age<.607||age>3.698&&age<4.013?-1:age<3.7?0:1
   if(index!==next){
     index=next
     reset()
     if(next>=0){
       const word=clip.words[next]
       who.textContent=name(word.s)
       sentence.textContent=word.line
       el.classList.toggle('reply',!!next)
       el.dataset.talker=word.s
     }
   }
   if(index<0)return
   const r=cast.get(clip.words[index].s).root.position.clone()
   r.y+=1.986
   r.project(cam)
   const u=Math.round((r.x+1)*width*.5),v=Math.round((1-r.y)*height*.5)
   if(r.z<0||r.z>1||u<21||u>width-21||v<92||v>height*.78){el.hidden=true;return}
   const half=Math.min(125,width*.31)
   const x=Math.round(Math.max(half+11,Math.min(width-half-11,u)))
   const y=Math.max(Math.min(height*.39,width<630?194:157),v-6)
   el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)'
   el.style.setProperty('--at',Math.max(17-half,Math.min(half-17,u-x))+'px')
   el.hidden=false
 }
 return {draw,hide,revisit(token){
   hide()
   heard.delete(token)
 }}
}
