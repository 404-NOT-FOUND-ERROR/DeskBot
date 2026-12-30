// The two authors do not need to be at the flowerbed. The paper flies back
// to the place on the sketch. A later joint action is the second condition.
// Never assign either author a sighting unless an actual party is there.
import {cap,clamp,noise} from '../common.mjs'
import {name,period} from './world.mjs'
import {pair,feeling} from './kinship.mjs'
import {episodes} from '../../web/port/almanac.js'
import {plants,deeds,activePlants,allPlants} from '../../web/port/paperplants.js'

const records=()=>({version:1,plots:{},book:[],folded:0,bloomed:0,missed:0,kept:0,visits:0,latest:0,counts:{}})
const side=(w,m)=>name(w,m.a)+'和'+name(w,m.b)
const seedStyle=(w,id,a,b)=>Math.floor(noise(w.seed,'fold',id,a,b)*65536)
export function foldPage(j,t){
 const w=j.w
 if(!w.circle?.on||!t.after||t.readers==='home'||t.group.includes(t.reader)||!t.group.includes(t.carrier))return
 const g=w.gardens??=records(),{k,carrier:a,reader:b}=t,v=episodes[k],q=plants[k]
 const pa=w.people[a],pb=w.people[b]
 if(!pa||!pb||pa.place!==pb.place||t.seed||g.plots[k])return
 if(feeling(w,a,b)?.grudge||feeling(w,b,a)?.grudge)return
 // One unfinished fold per pair. Not every public page gets folded.
 if(activePlants(w).some(p=>!p.flower&&((p.a===a&&p.b===b)||(p.a===b&&p.b===a))))return
 if(g.folded&&noise(w.seed,t.after,'save-the-page')<.24)return
 const art=seedStyle(w,t.after,a,b)
 const d={k,a,b,art,original:t.open,return:t.back,shared:t.after,day:w.day,tick:w.tick,status:'paper',until:w.tick+48*8}
 const e=j.emit('paperFold',[a,b],pa.place,side(w,d)+'折了一枚纸种',
    name(w,a)+'画下'+v.where+'的轮廓，'+name(w,b)+'涂了颜色。两人把草图折好，托风送回画里的地方。',
    '读完了同一页手记，一人想多添一笔。','等两人再一起做成一件事，纸种才有机会长成'+q.name+'。',
    {episode:k,field:v.field,weight:5,prev:[t.after,t.back]})
 d.id=e.id;t.seed=e.id;g.plots[k]=d;g.folded++
}
const pleasant=(w,k)=>{
 const h=period(w)
 if(w.sky==='wind')return false
 if(k==='jelly'||k==='fawn')return h>=18||h<5.5
 if(k==='skate'||k==='conch')return h>=14&&h<21.5
 if(k==='crab')return h>=6&&h<12
 return h>=7&&h<19
}
function land(j,m,v){
 const w=j.w
 m.bud=j.emit('paperLand',[],v.point,'一枚纸种落在'+v.where,
    '风沿着折缝把纸摊开，纸背沾了露水，折角冒出一片新叶。','两个街坊之前合画了一张草图。',
    m.joint?'纸上已有了第二笔，还要等时辰和天气。':'等画画的两个人再一起做成一件事。',
    {prev:[m.id],episode:m.k,field:v.field,weight:2}).id
 m.landed=w.tick;m.status='bud'
}
function open(j,m,v){
 const w=j.w,g=w.gardens,q=plants[m.k]
 const e=j.emit('paperBloom',[],v.point,v.where+'的'+q.name+'开了',
   '花下的落款是'+side(w,m)+'。'+q.clue,'他们共同画下的纸种已经发芽，后来又有了新的交集。',
   '留在这里几天。经过这里的人可以亲眼看见。',{prev:[m.bud,m.joint.id,m.id],episode:m.k,field:v.field,weight:6})
 m.status='flower';m.flower=e.id;m.when=w.tick;m.opened=w.day
 m.until=w.tick+48*(6+m.art%4)
 g.bloomed++;g.latest=e.id
 g.counts[m.k]=(g.counts[m.k]||0)+1
}
function press(j,m,v){
 const w=j.w,g=w.gardens,full=!!m.flower
 m.end=j.emit('paperKeep',[],v.point,full?plants[m.k].name+'收回了花瓣':'纸种折回了书签',
    full?'花影淡下去，一片干燥的纸瓣留在花册里。':'这枚纸种没赶上开花，留下了一张两人一起画过的书签。',
    full?'这一季的花期到了。':'纸上只留八天的露水。','原来的手记还在，两人的约定也不受影响。',
    {prev:[m.flower||m.bud||m.id,m.joint?.id,m.id],episode:m.k,field:v.field,weight:2}).id
 m.status=full?'kept':'dry'
 m.last=w.day
 cap(g.book,m,18)
 if(full)g.kept++;else g.missed++
 delete g.plots[m.k]
}
function found(j,t,m,v){
 const w=j.w,q=plants[m.k]
 if(m.seen||!m.flower||t?.k!==m.k||t.phase!=='open'||!t.open||t.open===m.original||w.tick<m.when)return
 if(!t.group.every(i=>w.people[i].place===v.point&&w.people[i].action==='excursion'))return
 const names=t.group.map(i=>name(w,i)).join('、')
 const e=j.emit('paperFound',t.group.slice(),v.point,names+'读到了花下的名字',
    '在'+v.where+'看到了'+q.name+'。纸叶上写着'+side(w,m)+'的名字。','这回刚好在花期经过。','这趟路上又多了一件可以带回去讲的事。',
    {prev:[t.open,m.flower],episode:m.k,field:v.field,weight:6})
 m.seen=e.id;m.guests=t.group.slice();t.saw=m.flower
 w.gardens.visits++
 for(const i of t.group){
   const p=w.people[i]
   p.spark[v.field]=clamp(p.spark[v.field]+5,0,60)
 }
}
export function plantStep(j){
 const w=j.w
 if(!w.circle?.on||!w.gardens)return
 for(const m of activePlants(w)){
    const v=episodes[m.k]
    if(w.tick>=m.until){press(j,m,v);continue}
    if(!m.joint){
      const entry=pair(w,m.a,m.b).log.find(n=>n.id>m.id&&n.tick>=m.tick+4&&n.delta>=0&&Object.hasOwn(deeds,n.type))
      if(entry)m.joint={id:entry.id,type:entry.type,day:entry.day,tick:entry.tick,title:entry.title||null}
    }
    if(m.status==='paper'&&w.tick-m.tick>=6&&(w.sky!=='rain'||w.tick-m.tick>=32))land(j,m,v)
    if(m.status==='bud'&&m.joint&&w.tick>m.joint.tick&&w.tick>=m.landed+8&&pleasant(w,m.k))open(j,m,v)
    if(m.status==='flower')found(j,w.circle.trip,m,v)
 }
}
export function* gardenPins(w){
 for(const m of allPlants(w)){
   for(const k of ['id','original','return','shared','bud','flower','seen','end'])yield m[k]
   yield m.joint?.id
 }
}
export function auditPlots(w,fail){
 const g=w.gardens
 if(!g)return
 const live=activePlants(w)
 if(live.length>Object.keys(plants).length||g.book.length>18||
    g.folded!==g.missed+g.kept+live.length||g.bloomed!==g.kept+live.filter(m=>m.flower).length||
    g.visits>g.bloomed)fail.push('paper garden totals')
 for(const m of allPlants(w)){
   if(!plants[m.k]||!w.people[m.a]||!w.people[m.b]||m.a===m.b||!(m.original<m.return&&m.return<m.shared&&m.shared<m.id&&m.id<=w.eid))
     fail.push('paper authors')
   if((m.bud&&m.bud<=m.id)||(m.joint&&(!deeds[m.joint.type]||m.joint.id<=m.id))||
      (m.flower&&!(m.bud>m.id&&m.joint?.id>m.id&&m.flower>Math.max(m.joint.id,m.bud)&&m.when>m.joint.tick))||
      (m.seen&&!(m.seen>m.flower&&m.guests?.length>1))||(m.status==='dry'&&m.flower))
      fail.push('paper garden chronology')
 }
}
