import { name, rand, period, pick, adjust, station } from './world.mjs'
import { vocations, cast, places } from './catalog.mjs'
import { move } from './work.mjs'
// Idle time belongs to each resident too. Each pair is a real destination and a small habit.
const habits=[
  [['home','给新月描一圈金边'],['dock','数穿过拱桥的小船'],['post','画一张只有自己看得懂的明信片']],
  [['oven','给明天的酥皮试折痕'],['home','把没用完的纸袋折平'],['garden','挑下一炉要放的香草']],
  [['square','给旧物件换价签'],['mill','看铜件在光下的颜色'],['post','翻码头寄来的旧目录']],
  [['garden','把幼苗挪到有光的地方'],['home','替朝北的窗台量尺寸'],['post','按产地整理种子袋']],
  [['tower','给镜筒掸灰'],['post','抄一份旧星历'],['dock','看星星在水里晃动']],
  [['post','把回信封好'],['dock','等晚班船的邮包'],['home','把借来的信纸送回去']],
  [['dock','在沙地上画修船图'],['mill','给旧扳手上油'],['home','擦掉工具包底的沙子']],
  [['dock','把小船的绳结再紧一紧'],['garden','看水缸里新长出来的浮萍'],['tower','认一认夜航时用的星星']],
  [['square','给空茶杯排个队'],['garden','闻一闻新茶的香气'],['oven','研究茶和点心的搭配']],
  [['garden','给最早结果的树系一段线'],['oven','看果酱在锅里冒泡'],['home','翻去年的果树日历']],
  [['mill','把几种麦粉分开称重'],['dock','听水车起落的节拍'],['oven','比较两炉面包的切面']],
  [['mill','听钟摆有没有慢半拍'],['tower','和观星台的钟对时'],['post','替邮差检查门铃']]
]
export function wander(j,p){
  const w=j.w
  if(p.project){
    move(p,station(w,p.place).open?p.place:cast[p.id].base,'wait','等个合适的时间')
    adjust(p,{rest:9,pride:1})
    return
  }
  const old=p.outing
  if(!old||old.until<w.tick||!station(w,old.place).open){
    const choices=habits[p.id].filter(([k])=>station(w,k).open&&k!==old?.place)
    const [place,text]=pick(w,choices.length?choices:[['home','在屋檐下听街上的动静']],'hobby',p.id)
    p.outing={place,text,until:w.tick+2+Math.floor(rand(w,'free',p.id)*3)}
    if(p.id===0&&rand(w,'habit')<.4){
      const f=p.focus,purpose=vocations[f].skill
      p.outing={place:'home',text:'把'+purpose+'的小窍门画进本子里',until:w.tick+2}
      if(w.edition>=4)p.outing.sketch=f
    }
  }
  const s=p.outing
  if(p.action!=='stroll'||p.doing!==s.text){
    j.emit('stroll',[p.id],s.place,name(w,p.id)+'在'+places[s.place].name,s.text+'。',cast[p.id].aim,'这段空闲留给自己。')
  }
  move(p,s.place,'stroll',s.text,'今天手上的事告一段落。'+cast[p.id].aim)
  adjust(p,{rest:7,pride:1})
}
