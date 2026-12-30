// Pure world rules shared by the calendar, the street and the rehearsal
// projector. Picking a spectacle never implies anybody actually saw it.
export const episodes={
 flock:{
    title:'棉团借道',area:'plain',point:'station',field:'maker',duration:26,
    where:'云穗车站',hours:[8,18.5],weather:['clear','cloud','feast','stars'],season:'春',
    plan:'去数一数换牧场的小羊',token:'一团挂在路牌上的羊毛',memory:'最后一只羊又掉头去找同伴，第一辆电车多等了一会儿。',
    line:['牧场开门，领头羊在路边看车','四风路口亮起红灯，电车等候','一群棉团横穿轨道，小羊追着大羊','清点完最后一只，电车重新出发']
 },
 whale:{
    title:'云鲸投信',area:'plain',point:'cedar',field:'sky',duration:32,
    where:'许愿树',hours:[9,21],weather:['clear','stars','cloud','feast','wind','rain'],season:'夏',
    plan:'等背着小邮局的云鲸靠岸',token:'一张被风吹弯的蓝信纸',memory:'有一封信挂上了树梢，邮票背面是一座比叶子还小的岛。',
    line:['远处传来鲸鸣，风把许愿签吹了起来','背着邮局的云鲸越过草坡','信封顺着金色的风落进树冠','鲸尾沉入云海，枝头多了几封信']
 },
 kite:{
    title:'纸鸢逆风',area:'plain',point:'field',field:'maker',duration:24,
    where:'追风坡',hours:[9,19.5],weather:['wind','clear','feast','cloud'],season:'春',
    plan:'去试新绑的风筝骨架',token:'半截橙色的尾带',memory:'第三根线一松，几只鱼形风筝在草坡上空排成了队。',
    line:['放线人扬起了手，彩带开始抖动','第一个纸鸢贴着草尖跑起来','一阵风把整群纸鱼托上了天','收线，坡上留下一条小尾带']
 },
 sand:{
    title:'沙海来客',area:'dune',point:'sundial',field:'sky',duration:29,
    where:'日轮石门',hours:[8,19.5],weather:['wind','clear','feast','stars'],season:'秋',
    plan:'辨一辨日轮门上的星位',token:'一枚烫手的琉璃砂',memory:'一股沙旋拧开了石门里的星盘，影子竟然往回走了三格。',
    line:['风沿着古道聚拢，沙砾开始打转','守门人远离风口，收起遮阳布','风眼露出一圈发光的星位','尘埃落地，石门重新指向日落']
 },
 bloom:{
    title:'月泉一夜花',area:'dune',point:'spring',field:'botany',duration:31,
    where:'月牙泉',hours:[8,21],weather:['rain','feast','stars','clear','cloud'],season:'夏',
    plan:'等月牙泉边的种子开花',token:'一片留着水珠的蓝花瓣',memory:'泉眼冒了三次泡，花从水边一朵接一朵亮到沙丘上。',
    line:['老井旁有细小的水泡','泉水涌起，先润湿靠近水边的沙','月光花沿着弯弯的泉岸次第开放','泉眼安静下来，花合上了叶子']
 },
 caravan:{
    title:'晚霞驼队',area:'dune',point:'camp',field:'baker',duration:30,
    where:'星砂营地',hours:[9,20.5],weather:['clear','feast','stars','cloud'],season:'秋',
    plan:'去星砂营地换一小罐香料',token:'一只沾满桂皮味的布袋',memory:'驮兽晃一晃脖子，整个营地都闻到了烤甜饼的味道。',
    line:['营地把旗子升起来等货','铃声近了，驮兽沿着古道走来','最后一包香料交给了烤饼人','空袋收好，驼队慢慢离开营地']
 },
 chime:{
    title:'醒雪和弦',area:'glacier',point:'chime',field:'maker',duration:26,
    where:'水晶谷',hours:[9,20.5],weather:['wind','snow','clear','stars','cloud','feast'],season:'冬',
    plan:'把山谷的回声写进谱子',token:'一张标出七种音高的纸条',memory:'第二枚铃铛没有响，倒是水晶谷深处接上了空下来的那一拍。',
    line:['最细的冰柱先颤了一下','雪粒往上升，几个高低音轮流亮起','山谷接上漏掉的一拍，回声荡开','最后一枚铃慢慢停下']
 },
 skate:{
    title:'星落冰湖',area:'glacier',point:'ice',field:'sky',duration:33,
    where:'星镜湖',hours:[8,21],weather:['snow','clear','rain','stars','cloud','feast'],season:'冬',
    plan:'去找冰下游过的星群',token:'一幅画在车票背面的冰纹',memory:'两串脚印在湖心打了个结，冰下亮起一条和夜空相反的银河。',
    line:['湖心有一点光，正在冰下游动','两位冰上来客沿着相反的弧线滑出','整片冰面映出流动的星群','星光融进冰层，来客在岸边挥手']
 },
 crab:{
    title:'背壳早市',area:'marsh',point:'lotus',field:'baker',duration:27,
    where:'青莲渡',hours:[5,17],weather:['clear','cloud','feast','wind','stars','rain'],season:'夏',
    plan:'去买渡口的咸柚糖',token:'一张折成蟹钳的糖纸',memory:'早市沿着水边横着走。末尾的小贩把一颗咸柚糖夹到我手心，小旗还在一晃一晃。',
    line:['渡口传来一串小钳子敲地的声音','背着摊位的壳蟹挨个支起了小旗','做糖的蟹举起两把钳子，几颗糖飞过货架','摊子又回到背上，螃蟹横着走远了']
 },
 jelly:{
    title:'水母提灯',area:'marsh',point:'tidepool',field:'sky',duration:34,
    where:'海灯岬',hours:[17.5,7.5],weather:['clear','stars','cloud','feast','rain','wind','snow'],season:'夏',
    plan:'去岬角守候一阵倒流的潮水',token:'一小瓶发蓝光的海盐',memory:'灯塔每转一圈，就有一盏灯离开水面。原来这些灯会伸出长长的触须，逆着潮向云里游。',
    line:['东边的航道里浮起淡蓝的光','第一只水母带着一串珍珠上浮','潮流转了向，整群水母举着灯游进空中','最后一盏小灯追上队伍，海面又暗下来']
 },
 fawn:{
    title:'鹿角点萤',area:'marsh',point:'canopy',field:'botany',duration:32,
    where:'萤冠林',hours:[17,8],weather:['stars','clear','cloud','feast','wind','snow','rain'],season:'春',
    plan:'跟着白鹿去找树下的萤草',token:'一根有三粒光点的草茎',memory:'白鹿低头闻了一下草尖，亮点就顺着鹿角爬到了树上。它走了好久，光还没散。',
    line:['萤草晃动，一对白角从林间探出来','小鹿低头，角尖触到了草丛','一树流萤沿着鹿角亮起来','白鹿轻轻跑回树后，光还浮在半空']
 },
 conch:{
    title:'海螺谢幕曲',area:'marsh',point:'shellhall',field:'maker',duration:28,
    where:'螺音剧场',hours:[11.5,23.5],weather:['feast','clear','rain','cloud','stars','snow'],season:'秋',
    plan:'去听贝壳剧场的最后一句合唱',token:'一块刻着休止符的贝壳片',memory:'排在最边上的那只没赶上最后一个音。大家安静下来，等它自己唱完。',
    line:['露台中央的珍珠亮起来，台上冒出六个小脑袋','小歌手们一左一右地轮唱','音符被泡泡托起，一直浮到大贝壳上面','最右边的歌手单独唱完最后一句，大家鞠躬']
 }
}
export const fieldsByName={plain:'风筝原',dune:'鸣沙海',glacier:'镜雪峰',marsh:'潮萤泽'}
export function allowed(v,h,sky){
 const [open,end]=v.hours
 return v.weather.includes(sky)&&(open<end?open<=h&&h<end:h>=open||h<end)
}
export const stageAt=t=>t<.182?0:t<.376?1:t<.816?2:3
export function drawEvent(rows,key,roll){
 const eligible=rows.filter(([k])=>k!==key)
 const pool=eligible.length?eligible:rows
 if(!pool.length)return null
 let n=roll*pool.reduce((a,[,v])=>a+v,0)
 for(const [k,p]of pool)if((n-=p)<0)return k
 return pool.at(-1)[0]
}
export function chooseEvent(w,h,roll,last,focus){
 const novelty=(k,v)=>{
   if(!focus||!w.circle)return 0
   // The people planning a trip are curious about what they have not seen.
   // An ambient scene is independent of the attendance register.
   const recent=w.circle.routes.slice(-6)
   return (!w.circle.seen[k]?2.752:0)+(recent.some(r=>r.k===k&&r.open)?-.498:.954)
     + (h>=18&&v.hours[0]>v.hours[1]?3.107:0)
 }
 const pool=Object.entries(episodes).filter(([,v])=>allowed(v,h,w.sky)).map(([k,v])=>[k,1+novelty(k,v)+
    (v.season===w.season?1.76:0)+(v.field===focus?.71:0)+(w.sky==='wind'&&k==='kite'?3.51:0)+
    (v.area==='marsh'&&h>=17.5?1.262:0)+(w.sky==='rain'&&k==='bloom'?3:0)+(w.sky==='stars'&&h>=17.5&&k==='skate'?2.77:0)])
 return drawEvent(pool,last,roll)
}

const melody=[0,1,2,1,3,4,2,0,1,3,2,4,0,1,3,0,2,3,4,1,3,4,2,1,0,2,3,1,3,4,0,1,2,3,4,4,0,2,1,3,4,0,1,2,3,4,0,1,2,3,4]
// The last solo deliberately comes after a full beat of silence.
export function singingAt(t){
 if(t>23.481&&t<25.32)return {slot:5,index:melody.length+Math.floor((t-23.481)/.613)}
 const index=Math.floor((t-4.932)/.349)
 return index>=0&&index<melody.length?{slot:melody[index],index}:null
}
