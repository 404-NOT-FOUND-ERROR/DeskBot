// The world pack. All geometry is measured in the same (east,south)
// coordinates as the harbour. Avoid occupied banks, trails, trams and ships.
// [shoreX,shoreZ,islandX,islandZ] — the door always looks back at its bank.
// These are *possible* banks. Nothing is cut into an existing static island.
const shores={
 crook:['月牙洄湾','center','oven','baker','莲叶和浮木绕过面包房，在湾里打了个结。',-13.84,-3.59,-18.47,-3.59],
 spool:['麦尾岬','west','mill','maker','收麦后，田埂外的细草一丛一丛地留住泥沙。',-46,10.9,-59.48,10.9],
 oat:['牛奶坡','west','oven','baker','麦秸落进浅滩，几窝野燕麦先在那里扎了根。',-48.38,-8.18,-61.86,-8.18],
 steppe:['霜钟台','north','tower','sky','从山脊滑下来的薄冰，托出一块带青苔的台地。',10.46,-45.1,10.46,-58.58],
 tiller:['船灯汀','east','dock','maker','顺着回港的船，贝壳和桅杆碎片漂到了一起。',42.19,-2.47,57.75,-2.47],
 petals:['落英洲','south','garden','botany','一条被花瓣染粉的沙线，渐渐露到水面上。',-2.22,43.88,-2.22,57.35],
 breeze:['纸鸢坪','plain','station','maker','风筝断线缠住芦茎，拢起了一座毛绒绒的草坪。',-69.74,44.24,-83.22,44.24],
 wheat:['金毯滩','plain','cedar','baker','金黄的穗子把松土铺成了一条毯子。',-54.38,64.97,-54.38,78.45],
 bower:['南风畦','plain','field','botany','南坡的根须爬过石缝，长出了小小一片新土。',-32.87,60.85,-32.87,74.33],
 ember:['琥珀脊','dune','camp','maker','沙粒一层层结成了琥珀色的薄岩。',72.86,-39.93,86.34,-39.93],
 mirage:['星砂屿','dune','spring','sky','风揭开沙幕，一道亮晶晶的石脊伸到海里。',56.54,-67.81,56.54,-81.28],
 mica:['云母架','glacier','chime','sky','散落的蓝晶片冻结在一起，像一排露天的琴键。',-69.69,-60.65,-83.16,-60.65],
 birch:['霜糖台','glacier','ice','baker','冻硬的白雪抱住石坡，外圈结着一层糖粒似的冰。',-63.53,-67.45,-63.53,-80.93],
 rim:['听雪角','glacier','ice','maker','断崖下面的碎石填平了半个雪窝。',-67.69,-32.55,-81.16,-32.55],
 plume:['萤草屿','marsh','lotus','botany','发亮的小水草扣住泥沙，连成了萤火虫的落脚地。',33.96,58.84,33.96,72.33],
 conch:['螺纹洲','marsh','shellhall','botany','螺壳在水底排成圈，圈里长满了圆叶子。',62.41,59.72,62.41,73.2]
}
const compass={center:[9,53],east:[92,49],west:[8,48],north:[51,9],south:[50,91],plain:[11,85],marsh:[87,85],glacier:[11,16],dune:[88,16]}
export const banks=Object.fromEntries(Object.entries(shores).map(([k,[name,area,from,field,note,a,b,x,z]],i)=>{
 const len=Math.hypot(a-x,b-z),sn=(a-x)/len,cs=(b-z)/len,yaw=Math.atan2(sn,cs)
 // A tiny terrace in the channel, and open island lots elsewhere.
 const size=k==='crook'?.57:1
 const y={north:7.62,glacier:k==='rim'?4.98:9.842,dune:k==='mirage'?5.26:2.75,center:1.49,west:3.137,plain:2.316,marsh:1.51,east:2.13,south:1.574}[area]
 return [k,{name,k,i,area,from,note,field,a,b,x,z,y,yaw,sn,cs,len,size}]
}))
export const bankKeys=Object.keys(banks)
export const shoreSites=Object.fromEntries(Object.values(banks).map(q=>{
 const [x,y]=compass[q.area]
 return [q.k,{name:q.name,x,y,sign:[x,y],rural:q.area,note:q.note}]
}))
export const bankPoint=(q,u,d)=>[q.x+q.cs*u+q.sn*d,q.z-q.sn*u+q.cs*d]
export const gate=q=>bankPoint(q,0,q.size*2.43+(q.k==='crook'?.16:.56))
export const within=(q,x,z)=>[q.cs*(x-q.x)-q.sn*(z-q.z),q.sn*(x-q.x)+q.cs*(z-q.z)]
export const phases=['水边有了动静','露出浅滩','立桩搭桥','打好地基','梁柱落位','合上屋顶','开门迎客']
export const treatments={
 frost:['雪沿滑到了门廊','接住积雪的双层檐','snow'],
 gust:['一阵大风卷走了屋瓦','迎风的交叉撑','gale'],
 wash:['檐水冲开了木墙','引水的铜管','wash'],
 blaze:['星火点着了屋顶','隔火的青瓦脊','spark'],
 sun:['晒裂的遮雨棚掉了下来','会转的遮阳篷','heat']
}
export const studios={
 baker:{name:'厨房',furniture:'小铜锅和面板',room:'月牙私厨',cottage:'炉火面包屋',skill:'烤一炉新口味',gift:'刚出炉的小面包',activity:'尝第一口',quality:'面包还热，就有人来分。',accent:'#a45129'},
 botany:{name:'花房',furniture:'扦插台和育苗罐',room:'嫩芽茶房',cottage:'花信温室',skill:'留几株新苗',gift:'一束带根的薄荷',activity:'换小苗',quality:'两盆苗走出房门，回来的时候多了一种叶子。',accent:'#477843'},
 sky:{name:'星图阁',furniture:'星盘和小望远镜',room:'星光放映间',cottage:'夜航观测屋',skill:'补上一笔星图',gift:'今晚的手印星图',activity:'认一颗星',quality:'同一颗星，两个人各自画了一次。',accent:'#63529b'},
 maker:{name:'工作间',furniture:'小台钳和齿轮架',room:'巷口修补铺',cottage:'风车工坊',skill:'试一次新结构',gift:'会转的小零件',activity:'修一件旧物',quality:'一声咔嗒，卡住的地方又能转了。',accent:'#277575'}
}
export const workshop=h=>h?.style==='frog'?{...studios.baker,name:'蛙掌厨房',furniture:'荷叶盘和汤锅',room:'蛙掌私厨',cottage:'荷叶小食堂',gift:'一小碗荷叶汤',activity:'喝碗热汤',quality:'汤面冒起的第一个泡泡，像极了青蛙。'}:studios[h?.field]||studios.baker


export const shoreAt=(w,k)=>w?.estates?.lands[k]||w?.estates?.beds?.[k]
export function lastJourney(w,k){
 const s=w?.estates
 if(!s)return
 let latest
 const select=r=>{
    const t=r.turtle
    if(!t||k&&k!==t.from&&k!==t.to||latest?.depart>=t.depart)return
    latest=t
 }
 if(s.passage)select({turtle:s.passage})
 for(const r of [...Object.values(s.lands),...Object.values(s.beds||{})])r.history.forEach(select)
 return latest
}
export const anEntry=(w,id)=>{
 const s=w?.estates
 if(!s||!id)return
 for(const l of [s.log,...s.houses.map(h=>h.history),...Object.values(s.lands).map(r=>r.history),...Object.values(s.beds||{}).map(r=>r.history)]){
   const d=l.find(e=>e.id===+id)
   if(d)return d
 }
}
export const pagesFor=(w,k)=>{
 const s=w?.estates
 if(!s)return []
 const h=typeof k==='string'&&banks[k]?s.houses[s.lands[k]?.who]:s.houses[k]
 const r=banks[k]?shoreAt(w,k):s.lands[h?.lot]
 return Array.from(new Map([...(r?.history||[]),...(h?.history||[])].map(e=>[e.id,e])).values()).sort((a,b)=>a.id-b.id)
}
export function memoryFor(w,focus){
 const [k,n]=String(focus).split('.')
 const row=anEntry(w,n)
 const r=shoreAt(w,k)
 return {r,q:banks[k],k,row,snapshot:r&&row?{...r,first:row.type==='shoreUp'?row.source:r.first,turtle:row.turtle||(row.id>=r.seed?r.turtle:null),phase:row.type==='driftOff'?1:row.phase,damage:row.damage?{type:row.damage,left:row.breakage}:null,
  common:row.common,steward:row.steward,bundle:row.bundle,
   fixes:row.fixes||[],style:row.style||r.style,field:row.field||r.field,who:row.owner,display:row.display?{k:row.display}:null}:r}
}
