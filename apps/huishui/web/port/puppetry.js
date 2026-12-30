// Miniature theatre props are visual metaphors. The cast and script are
// taken from the record, including the empty place at a missed meeting.
import {miniature} from './crafts.js'
import {group,rod,ball,cyl,bar,box,ring,star,merge,brass,cream,red,navy,green,wood,gold,pi,tau,smooth} from './form.js'
const rose=0xec7260,mint=0xb0dfbf,ice=0xb6e1f1,glaze=0x60acb4
function alarm(root){
 const g=group(root),dial=group(g,0,.25,0)
 ball(dial,brass,0,0,0,.219,.217,.108,26)
 ball(dial,cream,0,0,.051,.189,.189,.072,24)
 ring(dial,navy,0,0,.09,.183,.016)
 for(let i=0;i<12;i++){
   const a=i*tau/12
   ball(dial,navy,.153*Math.sin(a),.153*Math.cos(a),.1,i%3===0?.016:.008)
 }
 for(const s of [-1,1]){
   rod(g,wood,[s*.129,0,0],[s*.071,.118,0],.025)
   rod(dial,wood,[s*.14,.185,0],[s*.096,.121,0],.013)
   ball(dial,red,s*.156,.183,0,.09,.048,.074,18).rotation.z=-s*.69
 }
 bar(dial,navy,[0,0,.132],[-.078,.046,.124],.024)
 ball(dial,red,0,0,.136,.026)
 merge(g)
 const hand=group(dial,0,0,.129)
 box(hand,red,0,.069,0,.018,.135,.018)
 return t=>{hand.rotation.z=-Math.floor(t*3)*pi/16;dial.rotation.z=Math.sin(t*2)*.045}
}
function bundle(root,c){
 const g=group(root)
 box(g,c,0,0,0,.385,.302,.31)
 box(g,cream,0,.135,0,.407,.064,.331)
 box(g,red,0,.011,0,.063,.318,.336)
 for(const i of [-1,1])ring(g,red,i*.067,.208,0,.058,.016).rotation.y=.1
 ball(g,red,0,.191,0,.04)
 star(g,gold,0,.011,.178,.066)
 merge(g)
}
function book(root){
 const g=group(root,0,.041,0)
 g.rotation.x=.58
 const bound=0x24665e
 for(const i of [-1,1]){
   const part=group(g,i*.165,0,0,-i*.18)
   box(part,bound,0,.009,-.02,.345,.361,.064)
   box(part,cream,0,.008,.021,.307,.316,.026)
   for(let j=0;j<4;j++)box(part,brass,.015*(j%2),.038-.045*j,.04,j%2?.194:.213,.01,.008)
   if(i===1)star(part,red,.004,.103,.039,.056)
 }
 merge(g)
 const flap=group(g,0,0,.059)
 box(flap,0xffefd3,.139,0,0,.274,.311,.011)
 for(let j=0;j<4;j++)box(flap,glaze,.14,.106-j*.053,.007,j%2?.148:.204,.011,.004)
 star(flap,red,.14,.056,-.016,.062)
 merge(flap)
 return t=>{flap.rotation.y=-.21-smooth(.55,2.6,t%4.3)*2.73}
}
function kettle(root){
 const g=group(root)
 for(const s of [-1,1]){
   const x=s*.185
   cyl(g,cream,x,.018,0,.115,.021,.125,18)
   cyl(g,s<0?glaze:rose,x,.086,0,.092,.123,.056,18)
   cyl(g,wood,x,.149,0,.074,.006,.07,18)
   ring(g,cream,x,.153,0,.082,.007,true,16)
   ring(g,s<0?glaze:rose,x+s*.087,.094,0,.038,.012)
 }
 merge(g)
 const steam=Array.from({length:4},(_,i)=>ball(root,cream,i<2?.184:-.184,.15,0,.015,.045,.016))
 return t=>steam.forEach((g,i)=>{
   const n=(t*.69+i*.47)%1
   g.position.y=.172+n*.202
   g.position.x=(i<2?.184:-.184)+.025*Math.sin(t*3+i)
   g.scale.setScalar(.021*Math.sin(n*pi))
 })
}
function help(root){
 const g=group(root)
 for(const z of [-.118,.118]){
   for(let i=0;i<3;i++)box(g,i%2?0xb76a3e:0xe5a754,0,i*.067+.044,z,.45,.059,.04)
 }
 for(const s of [-1,1]){
   box(g,wood,s*.199,.109,0,.036,.207,.242)
   box(g,cream,s*.136,.117,.141,.03,.213,.016)
   for(const z of [-.056,.048]){
     const x=s*.095
     ball(g,z>0?red:brass,x,.223,z,.079,.071,.076,15)
     ball(g,green,x+.02,.303,z,.061,.024,.031).rotation.z=.33
   }
 }
 merge(g)
}
function tie(root){
 const g=group(root)
 for(const i of [-1,1]){
   ring(g,honey,i*.096,.156,0,.097,.023).rotation.y=i*.23
   rod(g,honey,[0,.158,0],[i*.096,.029,.088],.022)
   ball(g,red,i*.096,.024,.088,.034)
 }
 ball(g,red,0,.158,.047,.053)
 merge(g)
}
const honey=0xdca03f
function table(root,stool=false){
 const g=group(root)
 cyl(g,wood,0,.313,0,.398,.069,.399,24)
 cyl(g,0xeab37a,0,.353,0,.401,.016,.401,24)
 if(stool)for(let i=0;i<3;i++)ring(g,brass,-.224,.127+.042*i,-.15,.052,.012,true)
 ring(g,brass,0,.282,0,.356,.021,true)
 for(const x of [-.2,.2])for(const z of [-.13,.13])
   rod(g,wood,[x*1.17,-.012,z*1.22],[x,.302,z],.038,.045)
 merge(g)
}
export function propPlay(parent,event){
 const {title='',type,item}=event
 const root=group(parent)
 const solo=type==='miss',bookish=['postTrip','copy','offer'].includes(type)||/货单|菜单|速写|明年的信|招牌|草图/.test(title)
 const give=['share','trade','deliver'].includes(type)
 const clock=solo||type==='compete',time=clock?5.74:4.98
 table(root,/桌腿/.test(title))
 const prop=group(root,0,.363,0)
 let animate,lay=false
 if(clock)animate=alarm(prop)
 else if(bookish)animate=book(prop)
 else if(give){
   lay=miniature(prop,item)
   if(!lay)bundle(prop,type==='trade'?mint:ice)
 }
 else if(/绳结|水手结/.test(title))tie(prop)
 else if(/面包/.test(title))miniature(prop,'loaf')
 else if(/望远镜|擦镜片/.test(title))miniature(prop,'scope')
 else if(/风铃/.test(title))miniature(prop,'bell')
 else if(/船灯|晚班船/.test(title))miniature(prop,'light')
 else if(/种子|篮底/.test(title))miniature(prop,'basket')
 else if(/木箱/.test(title)){
    const second=group(prop,-.142,0,0,.057)
    const first=group(prop,.139,0,0,-.095)
    for(const g of [first,second]){help(g);g.scale.setScalar(.576)}
 }
 else if(/桌腿/.test(title)){
    rod(prop,wood,[-.094,0,.024],[.115,.305,.031],.027)
    rod(prop,navy,[.048,.327,.026],[.177,.24,.032],.05)
 }
 else animate=kettle(prop)
 const sparks=[]
 if(!solo&&type!=='compete')for(const [i,x] of [-.224,0,.214].entries()){
   const glint=group(root,x,.823,0)
   star(glint,i===1&&(give||type==='repair')?rose:gold,0,0,0,i===1?.091:.049,4)
   merge(glint);sparks.push(glint)
 }
 return {root,update(t,actors){
   const f=t%time/time
   animate?.(t)
   const z=smooth(.12,.48,f)*(1-smooth(.54,.88,f))
   if(give){
     prop.position.x=-.185+.363*z
     prop.position.y=(lay?.363:.52)+.052*Math.sin(pi*z)
     prop.rotation.y=.28-.56*z
   }
   sparks.forEach((o,i)=>{
     const amount=Math.max(0,Math.sin(t*1.69-.36*i))
     o.position.y=(give||bookish?.789:.682)+amount*.211+Math.sin(i*1.56)*.04
     o.rotation.z=.3*Math.sin(t+2*i);o.scale.setScalar(.06+amount*.906)
   })
   actors.forEach((o,i)=>{
     const sign=i===0?1:-1
     const who=(Math.sin(t*1.45+i*pi)+1)/2
     const tip=give?(i===0?1-z:z):who
     o.head.rotation.y+=sign*(solo?.262*Math.sin(t*1.84):.123*who)
     o.head.rotation.x+=solo?.144+.126*Math.cos(t*2.43):(bookish?.187:.023)+who*.112
     o.head.rotation.z+=sign*(solo?.061:.033)*Math.sin(t*1.79)
     const arm=o.arms[i===0?1:0]
     arm.rotation.z=sign*(.21+.34*tip)
     arm.rotation.x=-.265-(bookish||give?.974:.625)*tip
   })
 }}
}
