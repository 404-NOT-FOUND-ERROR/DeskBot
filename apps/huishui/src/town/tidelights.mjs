import {num,one,check,hour} from '../common.mjs'

// The natural tide changes at dawn, noon, dusk and midnight. Every species
// visits each time of day over eight days. No real-time alarm or streak required.
const fishes=[
 ['croissant','黄油角','头顶的角，一到太阳底下就像抹过一层蜂蜜。','baker',0,0xffb134,0xdc4a28,0xffed92,'horn'],
 ['lunar','月纱鳐','游过水面时，尾巴会把月亮缝回去。','sky',1,0x7692fe,0x7155ac,0xb7fcff,'ray'],
 ['gong','铜铃鲀','肚皮鼓起来，就有一阵没来由的小风。','maker',2,0x21c0b5,0x087982,0xffd56e,'puff'],
 ['peony','海桃花','你以为是花瓣落了，其实是它正好游到这里。','botany',3,0xff969e,0xe64766,0xffd9b0,'petal'],
 ['plum','紫苏飞鱼','两片翅膀对折，藏进看上去很小的浪里。','botany',4,0xb988ef,0x7944a7,0xffc1f1,'wing'],
 ['fire','小炉火','别急着吹掉它尾巴上的火星，那是它的晚饭。','baker',5,0xf66042,0xb22f47,0xffdb71,'bead'],
 ['needle','织潮梭','尾鳍分成两股，是为了把晚霞编成辫子。','maker',2,0x40c5e1,0x2468aa,0xf6f2b5,'dart'],
 ['comet','彗星灯','游得越慢，身后的星星反而越多。','sky',1,0x5a67ca,0x362e84,0xfed354,'star']
]
export const fishBook=Object.fromEntries(fishes.map(([key,name,line,field,tint,body,fin,spot,shape])=>[key,{key,name,line,field,tint,body,fin,spot,shape}]))
export function shoal(w){
  const time=Math.floor(hour(w.at,w.tz)/6),i=(w.day+time*2)%8
  const next=['雨雾','落雪'].includes(w.sky)||['rain','snow','cloud'].includes(w.sky)?3:w.sky==='stars'?5:4
  return {phase:['子夜','清晨','午后','入夜'][time],at:time,swim:[i,(i+1)%8,(i+next)%8].map(k=>fishes[k][0])}
}
export function prints(z){return z.pond??={book:[],lamps:[null,null,null,null,null]}}
export function playPond(j,a){
  const w=j.w,z=w.tide,p=prints(z)
  if(a.kind==='rub'){
    const here=shoal(w)
    const key=one(a.fish,here.swim),f=fishBook[key]
    check(!p.book.some(t=>t.key===key),'这条鱼的拓影已经留在册子里。')
    const e=j.emit('glint',[],'dock','拓下「'+f.name+'」的影子',f.line+' 鱼儿游回深水了。','你把一束光投进潮池。','把它做成一盏桥灯，或留在册子里。',{field:f.field,weight:3})
    p.book.push({key,id:e.id,day:w.day,phase:here.phase,sky:w.sky})
    return e
  }
  check(a.kind==='lamp')
  const n=num(a.slot,0,p.lamps.length-1),old=p.lamps[n],key=a.fish==null?null:one(a.fish,Object.keys(fishBook))
  check((old?.key||null)!==key,'这个位置已经是这样了。')
  const saved=key&&p.book.find(a=>a.key===key)
  check(!key||saved,'还没见过这条鱼。')
  const f=fishBook[key]
  const e=j.emit('lantern',[],'dock',key?'桥头多了一盏「'+f.name+'」':'收起一盏鱼灯',key?'照着拓影描了灯面。傍晚经过时，灯就亮了。':'拓影还在册子里。','你重新布置了月牙桥。','镇上的桥也跟着变了。',{field:f?.field,weight:2,prev:[saved?.id,old?.id]})
  p.lamps[n]=key?{key,id:e.id}:null
  return e
}
// The resident must actually go down to the waterfront before noticing a lamp.
export function noticeLamp(j){
  const w=j.w,p=w.people[0],z=w.tide.pond
  if(!z||!z.lamps.some(Boolean)||p.place!=='dock'||p.action==='sleep'||w.day===z.seenDay)return
  const token=z.book.find(a=>!a.noticed&&z.lamps.some(b=>b?.key===a.key))
  if(!token)return
  const f=fishBook[token.key],lamp=z.lamps.find(b=>b?.key===token.key)
  const e=j.emit('lamp',[0],'dock',w.name+'瞧见了「'+f.name+'」','“咦，桥头的灯变了。我也想把这条鱼画下来。”','经过码头，刚好能望见这盏灯。','那一点颜色可以借给下一幅画。',{field:f.field,weight:5,prev:[lamp.id,token.id]})
  token.noticed=e.id;z.seenDay=w.day
}
export function auditPond(z,fail){
  const p=z.pond
  if(!p)return
  if(p.book.length>8||new Set(p.book.map(a=>a.key)).size!==p.book.length||p.book.some(a=>!Object.hasOwn(fishBook,a.key)))fail.push('shore album')
  if(p.lamps.length!==5||p.lamps.some(t=>t&&!p.book.some(a=>a.key===t.key&&a.id<t.id)))fail.push('unearned lamp')
}
