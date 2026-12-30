import {cap,check,choose,noise,num,one} from '../common.mjs'
import {cast} from './catalog.mjs'

// The yard belongs to the public lane. An unlocked gift is a display object,
// not an item in the town economy. Putting a bench down never summons an NPC.
const decor={
 stool:['面包长凳','baker'],tea:['双人茶桌','baker'],lamp:['暖黄路灯','sky'],
 scope:['看海望远镜','sky'],tree:['蜜桃盆树','botany'],planter:['风铃花箱','botany'],
 music:['小小留声机','maker'],tent:['条纹货车','baker'],art:['街角画架','maker'],
 kite:['鱼尾风向标','sky'],pond:['睡莲水缸','botany'],wheel:['纸风车','maker'],
 buns:['奶香烤篮','baker',1],seedling:['一只芽杯','botany',1],
 comet:['口袋星盘','sky',1],beacon:['彩窗船灯','maker',1]
}
const parcel={baker:'buns',botany:'seedling',sky:'comet',maker:'beacon'}
const seasons=['蜂蜜木板','薄荷瓷砖','晚霞方砖','蓝莓石板']
const templates={
 tea:['海边茶会',0,'tea22 stool12c stool32a tree00 planter40 lamp50 tent10 tree53 planter03'],
 sky:['星光露台',3,'scope40 kite00 lamp50 stool12 planter52 tree01 pond10 wheel03'],
 art:['海风画市',2,'tent10 art20 lamp50 music40 planter03 tree53 wheel00 stool32 pond51']
}
export const terraceCatalog={width:6,depth:4,limit:17,items:decor,floors:seasons,templates:Object.fromEntries(Object.entries(templates).map(([k,[name,floor,line]])=>[k,{name,floor,items:line.split(' ').map((a,i)=>{
 const match=a.match(/^([a-z]+)(\d)(\d)([a-d])?$/)
 return {key:match[1],x:+match[2],z:+match[3],r:match[4]?match[4].charCodeAt(0)-96:0,tint:Math.floor(i/2)%5}
})}]))}
const name=k=>decor[k][0]
export function yardState(){
 return {floor:0,items:[],edit:0,revision:0,book:[],gifts:{},slot:null,seen:{},arrived:null,received:0,last:-128}
}
const order=(a,b)=>a.z*6+a.x-(b.z*6+b.x)
const key=item=>item.x+item.z*6
export function setYard(j,a){
 const w=j.w,z=w.tide,r=z.yard??=yardState()
 check(a.edit===r.edit,'院子刚被调整过，请重新打开布置。',409)
 const draft=a.layout
 check(draft&&Array.isArray(draft.items)&&draft.items.length<=terraceCatalog.limit,'小院至少留七格空地给街坊走动。')
 const cells=new Set(),floor=num(draft.floor,0,seasons.length-1)
 const items=draft.items.map(t=>{
   check(t&&typeof t==='object','家具信息不完整。')
   const k=one(t.key,Object.keys(decor)),x=num(t.x,0,5),z=num(t.z,0,3)
   const item={key:k,x,z,r:num(t.r,0,3),tint:num(t.tint,0,4)}
   check(!decor[k][2]||Object.hasOwn(r.gifts,k),'先收到这份礼物才能摆出来。')
   check(!cells.has(key(item)),'两件家具不能放在同一格。')
   cells.add(key(item));return item
 }).sort(order)
 const prev=[r.edit]
 let art=null
 if(items.some(t=>t.key==='art')&&draft.art!=null){
    const id=num(draft.art,1,w.eid)
    const v=[...z.work,...z.imported,r.art].find(v=>v?.id===id)
    check(v,'请从自己的画册或收到的拓片里选画。')
    art={id:v.id,title:v.title,pattern:{...v.pattern}}
    prev.push(id)
 }
 check(floor!==r.floor||JSON.stringify(items)!==JSON.stringify(r.items)||art?.id!==r.art?.id,'院子还是原来的样子。')
 const list=[...new Set(items.map(o=>name(o.key)))].slice(0,3).join('、')
 const e=j.emit('yard',[],'home',r.edit?'重新布置了海风小院':'月牙巷多了一座小院',
  items.length?'摆了'+list+(items.length>3?'等，共 '+items.length+' 件':'')+'。':'把地面收拾干净，留了块空地。',
  '你在小屋外的露台上改了布置。',items.some(v=>!decor[v.key][2])?'路过的街坊也许会停一会儿。':'可以随时再来布置。',{prev})
 Object.assign(r,{items,floor,edit:e.id,revision:r.revision+1,art,arrived:null})
 return e
}

const notes={
 stool:['这张凳子晒暖了，手心捂上去像抱着一袋刚出炉的小面包。','我往旁边挪了挪，刚好能给另一人留个座。'],
 tea:['杯沿留了一圈光，我差点把它当成柠檬片。','两只茶杯靠在一起，碰出叮的一声。'],
 lamp:['从码头拐上来，晃一下眼睛就是这盏灯。','我在灯下认出了回家的那条小路。'],
 scope:['把镜筒往左挪了一点，远处那艘船有三张帆。','海面反光的时候，镜筒里好像也装了一颗星。'],
 tree:['有片叶子卷成了小船的样子。','树荫正好落在鞋尖上。'],
 planter:['花箱边来了只背着花粉的小客人。','我在花间闻到一点蜜糖味。'],
 music:['曲子快结束的地方有个小小的停顿，我又听了一遍。','听到第三小节，我已经会跟着哼了。'],
 tent:['这辆小车摆在这里，我都想把早餐搬到海边来了。','条纹的影子把地砖切成了一排小饼干。'],
 art:['画框里有个小细节，我转回去又看了一眼。','我试着用一根手指沿轮廓描了一遍。'],
 kite:['风往哪儿吹，我抬头就知道。','鱼尾巴转了半圈，指着海那头。'],
 pond:['水里有一片云，被我轻轻一点就散了。','最小的那片莲叶上有颗滚来滚去的水珠。'],
 wheel:['我在这里数到第十圈，风就停了。','风车哒哒的，像一只走得太快的小钟。']
}
const introductions=['','趁点心放凉，我溜达过来。','我喜欢旧东西有新去处。','路过顺便看了看花。','我把今天的发现也记进本子了。','这回是我来留信。','借块地方画了张草图。','岸边挺好。','要是下次能一起喝茶就好了。','我记下了今天的日子。','这里可以坐坐歇口气。','收工，来听听街上的动静。']
const idle=p=>p.place==='home'&&['stroll','home','rest'].includes(p.action)
export function yardDay(j){
 const w=j.w,c=w.tide?.yard
 if(!c)return
 if(c.arrived&&c.arrived.tick!==w.tick)c.arrived=null
 const m=c.book.find(e=>!e.read)
 // A delayed note is a private experience, not public knowledge.
 if(m&&m.tick<w.tick&&idle(w.people[0])){
   const who=cast[m.by],gift=parcel[m.field],fresh=!c.gifts[gift]
   const v=j.emit('yardRead',[0],'home',w.name+'翻到了'+who.name+'的留言',
    '“'+m.line+'”'+(fresh?'旁边还有一件礼物，'+name(gift)+'。':''),
    '回到月牙巷，才有空翻开门边的留言簿。',fresh?'可以把礼物摆进海风小院。':'这条留言也留进了记忆里。',{weight:6,field:m.field,prev:[m.id]})
   if(fresh)c.gifts[gift]=v.id
   c.received++;m.read=v.id;m.readDay=w.day;m.gift=fresh?gift:null
   return
 }
 if(!c.items.length||c.book.some(t=>!t.read)||c.last+67>w.tick||noise(w.seed,'quiet day',w.day,c.revision)>.536)return
 const options=[]
 for(const p of w.people){
   if(!p.id||!idle(p)||w.day-(c.seen[p.id]||-99)<4)continue
   const v=cast[p.id]
   for(const q of c.items){
     const [,field,decorative]=decor[q.key]
     if(decorative||q.key==='art'&&!c.art)continue
     const recent=c.book.filter(t=>w.day-t.day<18)
     const sun=!['snow','rain','cloud'].includes(w.sky)&&w.season!=='冬'&&((w.at/36e5+w.tz/60)%24)>=7&&((w.at/36e5+w.tz/60)%24)<18
     const choices=notes[q.key].filter(t=>(sun||!/晒暖|树荫|影子/.test(t))&&(w.sky!=='wind'||!t.includes('风就停了'))&&!recent.some(m=>m.line.endsWith(t)))
     if(!choices.length||recent.some(t=>t.by===p.id&&t.what===name(q.key)))continue
     const familiar=field===v.field
     if(!familiar&&noise(w.seed,'wander',w.day,p.id,key(q),q.key)>.066)continue
     if(noise(w.seed,'porch',p.id,key(q),w.tick)>v.curious/100)continue
     const score=(familiar?4:0)+(c.gifts[parcel[field]]?0:1.56)+noise(w.seed,w.tick,'stop',p.id,key(q))
     options.push({p,v,q,score,field,choices})
   }
 }
 const winner=options.sort((a,b)=>b.score-a.score)[0]
 if(!winner)return
 const {p,v,q,field,choices}=winner,copy=choose(choices,w.seed,p.id,q.key,w.tick)
 const temp=w.sky==='snow'?'我把鞋尖的雪蹭掉才上来的。':w.sky==='rain'?'我先把伞靠在了门边。':w.sky==='wind'?'得压着纸角写。':w.sky==='feast'?'趁集市还没散，我来看看。':''
 const previous=c.book.findLast(t=>t.by===p.id)
 const line=(temp&&!c.book.some(t=>t.line.startsWith(temp))?temp:!previous?introductions[p.id]:'')+copy,what=name(q.key)
 const e=j.emit('yardStop',[p.id],'home',v.name+'在小院停了一会儿','在'+what+'旁写了几行字。“'+line+'”',
  v.field===field?'路上正好有空，院里有件合自己心意的东西。':'经过月牙巷，想看看这里的新鲜东西。',
  '留言搁在门边，等'+w.name+'自己来翻。',{prev:[c.edit,q.key==='art'?c.art?.id:null],field,weight:4})
 c.last=w.tick;c.seen[p.id]=w.day
 c.arrived={tick:w.tick,by:p.id,cell:key(q)}
 cap(c.book,{id:e.id,day:w.day,tick:w.tick,by:p.id,line,what,field,edit:c.edit},12)
}
export function yardPins(y){
 return y?[y.edit,y.art?.id,...Object.values(y.gifts),...y.book.flatMap(x=>[x.id,x.read,x.edit])]:[]
}
export function checkYard(y){
 return !y||y.items.length<=17&&new Set(y.items.map(key)).size===y.items.length&&y.book.length<=12&&y.book.filter(t=>!t.read).length<=1&&
  y.book.every(t=>t.id>t.edit&&t.by>0&&(!t.read||t.read>t.id))&&y.items.every(t=>decor[t.key]&&(!decor[t.key][2]||y.gifts[t.key])&&t.x>=0&&t.z>=0&&t.x<6&&t.z<4)
}
