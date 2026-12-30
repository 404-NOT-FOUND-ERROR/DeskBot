// A tiny letterpress souvenir. The ink comes from the very same public
// page as the THREE car, never from the book of examples or a conversation.
import {w,e,$,I,btn,title,lab,openDialog,toast} from '../town/ui.js'
import {stopNames,fleet} from './tramline.js'
import {publicInk,seal,enamel} from './railprint.js'

const timeText=d=>d.toISOString().slice(11,16)
const dateText=d=>d.toISOString().slice(0,10).replaceAll('-','.')
const two=n=>String(n).padStart(2,'0')

export function ticketAt(world,tram,trial){
 const ink=publicInk(world),n=tram.id,at=tram.at
 const when=new Date(world.at+60000*world.tz)
 return {n,at,trial,ink,day:world.day,name:fleet[n],time:timeText(when),date:dateText(when),
  start:stopNames[at],end:stopNames[(at+1)%4],feature:ink?.feature||enamel[n].name,
  serial:two(n+1)+' · '+two(at+1)+' — '+two((at+1)%4+1),
  dark:when.getUTCHours()<6||when.getUTCHours()>=19}
}

export function engrave(el,t){
 const W=1400,H=650,pi=Math.PI,tau=2*pi
 el.width=W*1.5;el.height=H*1.5
 const c=el.getContext('2d')
 c.scale(1.5,1.5)
 const p=enamel[t.n],cream='#fff1cc',ink=p.night,paper='#fff5d8',accent=t.dark?'#ffd675':p.car
 const box=(x,y,w,h,b,k=0)=>{
   c.fillStyle=b;c.beginPath()
   if(k)c.roundRect(x,y,w,h,k)
   else c.rect(x,y,w,h)
   c.fill()
 }
 const dot=(x,y,r,b,ry=r)=>{
   c.fillStyle=b;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill()
 }
 const path=(color,cmd,line=0)=>{
   const poly=new Path2D(cmd)
   if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke(poly)}
   else {c.fillStyle=color;c.fill(poly)}
 }
 const text=(str,x,y,size,b,max=900,align='left',em=700,face='"Microsoft YaHei","PingFang SC",sans-serif')=>{
    c.font=em+' '+size+'px '+face
    c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=b
    c.fillText(str,x,y,max)
 }
 const number=(s,x,y,size,b,m,align)=>text(s,x,y,size,b,m,align,700,'Consolas, monospace')
 const star=(x,y,r,color)=>{
   c.save();c.translate(x,y)
   c.fillStyle=color;c.beginPath()
   for(let i=0;i<8;i++){
     const a=i*pi/4,r1=i%2?r*.25:r
     c.lineTo(r1*Math.cos(a),r1*Math.sin(a)*1.175)
   }
   c.closePath();c.fill();c.restore()
 }
 const cloud=(x,y,l,color)=>{
   c.save();c.translate(x,y);c.scale(l,l)
   path(color,'M0 20Q-4 0 21 4Q26 -14 45 -8Q58 -54 92 -29Q102 -24 104 -10Q131 -16 133 3Q158 0 160 20Z')
   c.restore()
 }
 const tree=(x,y,k,b)=>{
   c.save();c.translate(x,y);c.scale(k,k)
   box(-3,-48,6,52,ink)
   for(const [i,j] of [[-11,-37],[10,-36],[0,-57]])dot(i,j,17,b,26)
   c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(0,-9);c.lineTo(0,-54);c.moveTo(0,-24);c.lineTo(14,-40);c.stroke()
   c.restore()
 }
 function vane(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k)
   path(paper,'M-17 0L-10 -79L10 -79L17 0Z')
   path(p.car,'M-16 -69L0 -95L16 -69Z')
   box(-4,-28,8,29,p.ink,3)
   c.translate(0,-72);c.rotate(.458)
   for(let j=0;j<4;j++){
     path(ink,'M0 0V-60',3);box(1,-55,10,40,p.car,2)
     for(let l=0;l<3;l++)box(0,-48+l*12,11,2,cream)
     c.rotate(pi/2)
   }
   dot(0,0,7,ink);dot(0,0,3,p.light)
   c.restore()
 }
 function train(x,y){
   c.save();c.translate(x,y)
   const wheel=u=>{
     dot(u,0,17,ink);dot(u,0,11,p.light);dot(u,0,8,p.ink);dot(u,0,4,cream)
   }
   box(-12,-16,240,11,ink,4);wheel(40);wheel(175)
   box(-5,-109,222,95,p.car,7)
   box(0,-106,212,60,cream)
   for(let i=0;i<8;i++){
     const a=5+i*26
     box(a,-94,20,41,ink,3)
     box(a+3,-90,14,4,p.hill,1)
     if([1,4,6].includes(i)){
       dot(a+9,-64,8,p.light)
       dot(a+5,-71,3,p.light);dot(a+14,-71,3,p.light)
       dot(a+12,-64,1.6,ink)
     }
   }
   box(0,-47,212,5,p.light)
   box(0,-23,212,3,p.light)
   box(57,-96,45,81,p.car,2)
   for(let i=0;i<2;i++){
     box(61+i*21,-91,16,42,cream,1)
     box(63+i*21,-89,12,38,ink,1)
   }
   box(78,-49,3,31,p.ink);box(212,-54,9,16,p.light,4)
   box(-12,-110,237,10,ink,4)
   box(-5,-117,223,9,p.car,4);box(13,-124,178,8,p.light,4)
   for(let j of [17,183])dot(j,-121,7,p.light)
   for(const s of [-1,1]){
     dot(101+12*s,-148,16,ink);dot(101+12*s,-148,12,'#eca743');dot(101+12*s,-148,9,t.dark?'#294956':'#fff0c9')
   }
   box(97,-147,8,19,ink);box(89,-132,24,10,p.light,4)
   star(151,-32,9,cream)
   c.restore()
 }
 c.lineCap=c.lineJoin='round'
 box(0,0,W,H,paper,31)
 box(14,14,1372,622,ink,21)
 box(18,18,1364,614,paper,18)
 // Upper masthead and route.
 box(30,30,1000,94,ink,12)
 for(const i of [59,75,91])box(53,i,46,6,p.light,3)
 dot(84,78,19,p.light);star(84,78,11,ink)
 text('风 筝 原   /   环 线 电 车',119,91,37,paper,419)
 number('KITE   MEADOW',570,87,27,'#eed5aa',253)
 box(828,44,186,66,p.car,8)
 text(t.name,921,90,37,'#fffce9',161,'center')
 // Landscape with one hard printing edge. The month, clock and service
 // direction change independently of the coat of paint.
 c.save();c.beginPath();c.roundRect(30,135,1000,482,12);c.clip()
 const sky=t.dark?'#294956':p.paper
 const type=t.dark?paper:ink
 box(30,135,1000,482,sky)
 for(let i=0;i<75;i++){
   const x=(i*119)%974+46,y=299+Math.sin(i*7.2)*11+(i*41%101)
   if(t.dark&&i%8===6)star(x,y,4+(i%4),p.light)
   else dot(x,y,1.36,t.dark?'#ffecb4':'#fff7d3')
 }
 text(t.start,240,236,65,type,329,'center',800)
 text(t.end,820,236,65,type,329,'center',800)
 path(accent,'M445 212H615M583 193L619 212L583 231',9)
 dot(446,212,13,accent);dot(446,212,6,sky)
 for(let i=0;i<2;i++){
   const x=240+580*i
   box(x-57,254,114,34,i?accent:type,17)
   number(two((t.at+i)%4+1),x,281,28,i&&t.dark?ink:sky,75,'center')
 }
 dot(708,387,76,t.dark?'#fff7c6':'#ef9e3d')
 if(t.dark)dot(674,361,64,sky)
 cloud(542,368,.641,t.dark?'#506b73':paper);cloud(749,395,.48,t.dark?'#658186':paper)
 cloud(150,365,.686,t.dark?'#4a6873':paper)
 path(t.dark?'#526f81':t.n?'#8fc5b2':'#e6bd78','M-10 432 Q137 274 325 388T652 397Q800 332 1100 452V648H0Z')
 path(p.hill,'M0 415 Q118 353 306 435 T664 449 Q833 357 1074 399V638H0Z')
 vane(164,426,.98);vane(920,412,.75)
 for(let i=0;i<36;i++){
   const x=i*30
   tree(x,487+Math.sin(i*.62)*9,.56+.47*(1+Math.sin(i*4.171))*.5,p.near)
 }
 box(24,459,1040,179,p.near)
 for(let j=0;j<9;j++)for(let i=0;i<13;i++)box(40+77*i+(j%2)*25,468+10*j,(i+j)%2?42:18,2,'#699e89')
 // Arches and an actual pair of winding loops.
 box(12,448,1041,18,ink);box(12,450,1041,4,p.light)
 for(let i=0;i<10;i++){
   const x=-15+i*117
   path(cream,`M${x} 466h117v67h-10q-4-55-49-55q-47 0-49 55h-9Z`)
 }
 train(361+t.at*21,432)
 box(10,540,1044,80,ink)
 text(t.trial?'演练镇':'生活镇',63,593,30,p.light,130)
 number(t.date+'   '+t.time,212,593,36,paper,446)
 text('第 '+t.day+' 天',988,592,31,paper,231,'right')
 c.restore()
 // Detachable stub, hand-embossed in two inks.
 for(let y=46;y<625;y+=17)box(1048,y,3,8,p.ink)
 for(let n=0;n<22;n++){
   c.beginPath();c.strokeStyle=n%2?p.paper:'#ecd8a6';c.lineWidth=1.6
   for(let i=0;i<=288;i++){
     const a=i*pi/144,r=91+n*1.85+Math.cos(a*16+n*.226)*10
     c.lineTo(1212+r*Math.cos(a),277+r*Math.sin(a))
   }
   c.stroke()
 }
 text('环 线  纪 念 票',1212,90,31,p.ink,231,'center')
 number(t.serial,1212,134,25,ink,211,'center')
 seal(c,t.ink,t.n,1212,277,104)
 text(t.feature,1212,466,36,ink,252,'center')
 text(t.ink?'第 '+t.ink.day+' 天 · 早市':'风筝原 · 常设',1212,511,25,p.ink,251,'center')
 for(let i=0;i<4;i++){
   const x=1104+i*72
   if(i<3)box(x,566,72,4,ink)
   dot(x,568,16,ink);dot(x,568,12,i===t.at?p.car:paper)
   if(i===(t.at+1)%4)star(x,568,10,p.car)
 }
 c.globalCompositeOperation='destination-out'
 for(const y of [0,H])dot(1050,y,27,'black')
 for(let i=1;i<18;i++)dot(1050,i*36,3.5,'black')
 c.globalCompositeOperation='source-over'
 return el
}

export function ticketWindow(tram){
 const t=ticketAt(w(),tram,lab()),ink=t.ink
 const alt=t.name+'，'+t.start+'到'+t.end+'。'+t.date+' '+t.time+'，票章是'+t.feature+'。'
 const origin=ink?'第 '+ink.day+' 天，'+title(0)+'和'+title(ink.who)+'一起摆摊。招牌上的「'+ink.feature+'」也印到了车顶和这张票上。':
    t.name+'的常设票章是「'+t.feature+'」。等两位街坊真的一起摆了摊，车上就会换成他们的图案。'
 openDialog('从风筝原带回来',`<section class="railSlip">
   <div class="railFrame"><canvas role="img" aria-label="${e(alt)}"></canvas></div>
   <div class="railCaption"><strong>${e(t.start)} ${I('right',17)} ${e(t.end)}</strong>
   <span>${e(t.name)}　·　${t.time}</span></div>
   <p>${e(origin)}</p>
   <div class="railBtns">${ink?btn('port:sill:market.'+ink.id,'看那天的早市','bookmark'):btn('close','继续乘车','right')}
     <button class="btn railKeep">${I('download',18)}保存车票</button></div>
 </section>`,'railEnvelope',false)
 const canvas=engrave($('.railSlip canvas'),t)
 $('.railKeep').onclick=()=>{
   const a=document.createElement('a')
   a.download='风筝原-'+t.name+'-'+t.date+'-'+t.time.replace(':','')+'-'+t.start+'.png'
   a.href=canvas.toDataURL('image/png')
   a.click()
   toast('已交给浏览器保存。')
 }
}
