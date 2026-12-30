// Every movement is a function of local elapsed time. Rehearsals can stop,
// rewind or jump to a phrase without resetting the people on the islands.
import {T,pi,tau,group,merge,ball,box,rod,bar,cyl,ring,star,light,cord,grid,clamp,dice,smooth,color,blend,cream,brass,navy,gold,wood} from './form.js'
import {floor} from './map.js'
import {singingAt} from './almanac.js'
import {flower} from './lotus.js'

const rose=0xff7381,berry=0x943f61,warm=0xfff5ce,iris=0x8d71cc,leaf=0x3eae85
const appear=(u,b=.12,e=.896)=>smooth(0,b,u)*smooth(1,e,u)
const wrap=s=>s-Math.floor(s)
const tone=(c,a)=>new T.MeshLambertMaterial({color:color(c),emissive:color(c),emissiveIntensity:a})

// A caravan of merchants that walk sideways on paired legs and carry their
// awnings with them. The stall nearest the road is always the sweet stall.
function merchant(p,f,j){
 const g=group(p),body=group(g),shell=group(body)
 const hats=[0x188d84,0xe4414d,0x7c68af,0x398857]
 const hue=hats[j],skin=[0xf0783e,0xe5473b,0xf16b64,0xdc4643][j]
 ball(shell,skin,0,.522,0,.691,.427,.457,13)
 ball(shell,0xffbaa0,0,.523,.168,.554,.341,.347,11)
 const legs=[],arms=[],flags=[]
 for(const side of [-1,1]){
   const a=side*.257
   rod(shell,skin,[a,.581,.283],[a*1.082,.983,.396],.065,.112)
   ball(shell,warm,a*1.109,.951,.391,.159,.179,.14,9)
   ball(shell,navy,a*1.108,.957,.507,.073,.099,.056,8)
   ball(shell,warm,a*1.108-.017,.983,.561,.022)
   ball(shell,rose,a*1.39,.638,.43,.097,.046,.034,8)
   const arm=group(body,side*.469,.382,.18)
   arms.push(arm)
   rod(arm,skin,[0,0,0],[side*.361,.164,.277],.078,.095)
   ball(arm,skin,side*.415,.225,.333,.209,.197,.167,9)
   for(let a of [-1,1]){
      ball(arm,a>0?skin:0xff8163,side*.438+.109*a,.371,.342,.093,.211,.102,8).rotation.z=-a*.503
   }
   merge(arm)
   for(let i=0;i<3;i++){
     const leg=group(g,.369*side,.397,(i-1)*.266)
     const bend=[side*(.345+.072*i),-.096,(i-1)*.119]
     rod(leg,skin,[0,0,0],bend,.086,.066)
     rod(leg,skin,bend,[side*.508,-.39,(i-1)*.118],.074,.031)
     merge(leg);legs.push(leg)
   }
 }
 cord(shell,berry,[[-.107,.617,.497],[0,.564,.519],[.105,.611,.499]],.027,9)
 const cart=group(shell,0,.922,-.206)
 box(cart,wood,0,0,0,1.374,.302,.698)
 box(cart,gold,0,.058,.346,1.414,.087,.048)
 for(let j=0;j<6;j++)for(let l=0;l<2;l++)ball(cart,[rose,0xedaa37,0xf3da85,leaf][(j+l)%4],(j-2.5)*.192,.241+.166*l,-.064+.178*l,.122,.131,.116,8)
 for(const side of [-1,1])cyl(cart,wood,side*.601,.439,0,.045,.923,.044,7)
 for(let i=0;i<7;i++){
   const a=group(cart,(i-3)*.216,.967,0),c=i%2?cream:hue
   for(let j of [-1,1])box(a,c,0,-.078,j*.256,.221,.074,.563).rotation.x=j*.322
   ball(a,c,0,-.188,.528,.114,.128,.052,8)
 }
 if(j===1){
   const stick=group(cart,0,1.047,0)
   cyl(stick,gold,0,.209,0,.034,.482,.034,6)
   ball(stick,rose,0,.522,0,.261,.269,.11,12)
   const pts=Array.from({length:45},(_,k)=>{
     const a=k*.278,r=.017+k*.0047
     return [r*Math.cos(a),.522+r*Math.sin(a),.102]
   })
   cord(stick,cream,pts,.028,44)
 }else flower(cart,0,1.098,0,.393,hue,f.glass)
 merge(shell)
 for(const side of [-1,1]){
   const flag=group(body,side*.593,1.781,-.251)
   cyl(flag,brass,0,.368,0,.019,1.136,.023,6)
   box(flag,hue,side*.198,.741,0,.391,.354,.063)
   star(flag,cream,.201*side,.739,.04,.138,4)
   ball(flag,f.glass,0,.963,0,.077)
   flags.push(merge(flag))
 }
 return (x,z,t,u,speed,show)=>{
   g.position.set(x,floor(x,z)+.051,z);g.rotation.y=1.368-.17*Math.cos(j*1.594)
   const step=t*8.142+j*1.673,beat=t*4.574+.128*j
   g.scale.setScalar(show*(j===1?1:.823))
   g.visible=show>.001
   body.position.y=.042*speed*Math.abs(Math.cos(step))+.031*Math.sin(beat)
   body.rotation.z=.064*Math.sin(speed*step+j)
   for(const [i,l] of legs.entries()){
     l.rotation.z=speed*(.258*Math.sin(step+i*pi))
     l.position.y=.386+.128*speed*Math.max(0,Math.cos(step+i*pi))
   }
   for(let i=0;i<2;i++){
     const h=i?1:-1
     arms[i].rotation.z=h*(.421+.417*Math.sin(beat+i*2.438+Math.sin(u*14))-.458*speed)
     flags[i].rotation.z=-h*.197+.152*Math.sin(t*2.976)
     flags[i].scale.y=.193+.863*smooth(.174,.37,u)*smooth(.935,.81,u)
   }
 }
}
export function crab(p,f){
 const market=Array.from({length:4},(_,i)=>merchant(p,f,i))
 const sweets=Array.from({length:9},(_,i)=>{
   const g=group(p)
   ball(g,[rose,gold,leaf,iris][i%4],0,0,0,.138,.127,.111,8)
   for(const side of [-1,1])rod(g,cream,[side*.09,0,0],[side*.214,0,0],.03,.113,5)
   return merge(g)
 })
 return (a,t,u)=>{
   for(let i=0;i<4;i++){
     const v=clamp((u-.018*(3-i))/.946)
     const z=48.416-i*2.017+5.671*smooth(.28,0,v)-5.816*smooth(.761,1,v)
     const d=31.06+.665*Math.cos((z-45.715)*.61)+.319*Math.cos(1.071*i)
     market[i](d,z,t,v,1-smooth(.091,.307,v)*smooth(.99,.774,v),appear(v,.122,.892))
   }
   for(const [i,o] of sweets.entries()){
     const l=wrap((u-.383)*3.874+i*.486),k=appear((u-.34)/.52,.19,.783)
     o.position.set(31.394+Math.sin(l*pi)*(.6+.502*(i%3)),2.034+.673*l+1.216*Math.sin(l*pi),46.991-l*3.95+.12*i)
     o.rotation.set(l*7.89,i,l*11.36)
     o.scale.setScalar(k*appear(l,.092,.911));o.visible=o.scale.x>.01
   }
 }
}

// Pulsing translucent bells and ribbons. The underbell contracts before the
// highest part of the stroke, the trailing tentacles lag by a quarter beat.
function bell(p,f,i){
 const g=group(p),crown=group(g),rim=group(crown)
 const inks=[0xff889d,0x82edff,0xc699ff,0xffbb5b,0x77ffcf]
 const c=inks[i%5],plume=tone(c,.92),edge=[f.phosphor.peach,f.phosphor.blue,f.glass][i%3]
 const iridescent=new T.MeshLambertMaterial({vertexColors:true,emissive:color(c),emissiveIntensity:.442,transparent:true,opacity:.814,depthWrite:false,side:T.DoubleSide})
 const point=(u,v)=>{
   const a=u*tau,h=v*pi*.586,r=(1.018+.082*Math.sin(10*a)*v*v)*Math.sin(h)
   return [r*Math.cos(a),.413+Math.cos(h)*.944+.059*v*Math.sin(10*a),r*Math.sin(a)]
 }
 grid(crown,iridescent,40,11,(u,v)=>[...point(u,v),blend(0xfff3cf,c,smooth(.06,.75,v)).multiplyScalar(1+.231*Math.sin(12.566*u*5))])
 cord(rim,plume,Array.from({length:61},(_,k)=>point(k/60,1)),.031,68)
 for(let i=0;i<10;i++){
   const a=group(rim,0,0,0,tau*i/10)
   ball(a,edge,.132,.171,.961,.143,.089,.097,8)
   if(i%2){
     ball(a,edge,0,.861,.876,.059,.161,.036,7).rotation.x=-.56
     ball(a,edge,.133,.671,.961,.042,.041,.046,7)
   }
 }
 const eye=group(rim,0,.398,0)
 ball(eye,plume,0,0,0,.438,.461,.475,10)
 ring(eye,cream,0,-.411,0,.249,.043,true,16)
 merge(rim)
 const halo=light(g,c,0,.535,0,4.551,.588)
 const ribbons=[]
 for(let j=0;j<5;j++){
   const arc=group(g,.561*Math.cos(tau*j/5),.19,.562*Math.sin(tau*j/5),tau*j/5)
   const r=group(arc)
   const pts=Array.from({length:10},(_,l)=>[.131*Math.sin(l*.89+j),-l*.12,.073*Math.sin(-l*.913)])
   cord(r,j%2?plume:edge,pts,.043,11)
   merge(r)
   const tail=group(r,...pts.at(-1))
   const more=pts.map(([x,y,z])=>[x-pts[0][0],y*(.832+.358*Math.sin(j*1.42+i)),z])
   cord(tail,j%2?edge:plume,more,.024,11)
   ball(tail,edge,...more.at(-1),.072,.103,.075,7)
   merge(tail)
   ribbons.push([r,tail])
 }
 const skin=i===0?1.37:i===1?.928:.37+((i*317)%497)/961
 return (x,y,z,t,v,gate)=>{
   g.visible=gate>.014
   if(!g.visible)return
   g.position.set(x,y,z)
   const beat=t*2.62+v*1.748+i*2.317
   const w=Math.sin(beat)
   g.scale.setScalar(skin*gate)
   g.rotation.set(-.278+.172*Math.sin(v+1.128),.14*t+.342*i,.371*Math.sin(1.173*v))
   crown.scale.set(1+w*.146,1-w*.103,1+w*.146)
   halo.material.opacity=.397+.156*w
   for(const [j,[r,tail]] of ribbons.entries()){
     const b=j*.656+beat
     r.rotation.x=.531*Math.cos(b);r.rotation.z=.271*Math.sin(b+.388)
     tail.rotation.x=.534*Math.cos(b-1.328);tail.rotation.z=.437*Math.sin(b-1)
   }
 }
}
export function jelly(p,f){
 const swimmers=Array.from({length:13},(_,i)=>bell(p,f,i))
 const beads=[]
 for(let i=0;i<63;i++)beads.push(ball(p,i%3===2?f.glass:f.phosphor.blue,0,0,0,.06,.06,.063,6))
 return (a,t,u)=>{
   for(const [i,swim] of swimmers.entries()){
     const lead=i===0,s=lead?0:i===1?-.057:(i*9%17)*.0184-.077
     const v=clamp((u-s)/(1-s))
     const x=lead?62.652:62.371+6.341*Math.cos(i*2.373)
     const z=lead?44.72:44.803+(i%5-2)*1.077
     const rise=smooth(0,.859,v)
     swim(x-7.538*(rise-.611)+.439*Math.sin(t*.7+i),-1.155+10.428*rise+
       (i?1.372*Math.sin(i*1.169):0)+.285*Math.sin(t*2.62+i)+8.11*smooth(.781,1,v),z+1.069*Math.sin(v*4+i),
       t,5*v+i,appear(v,.117,.865))
   }
   for(let i=0;i<beads.length;i++){
     const b=beads[i],v=wrap(i*.771+t*.175),r=.034+(i%4)*.019
     b.position.set(65.632-7.269*u+4.769*Math.cos(i*1.336)+.146*Math.sin(t*2.62+i),v*(2.752+12.073*u),44.54+(i%13-6)*.351)
     b.scale.setScalar(appear(v)*appear(u)*r)
   }
 }
}


// Young sika deer. The hooves stay below the body as the shoulder and hip
// pairs alternate. The ears follow the head, the rear tufts follow the hips.
function hart(p,f){
 const g=group(p),sway=group(g),body=group(sway)
 const coat=tone(0xfce1bc,.27),shade=0xe7b681,ivory=tone(0xfff9e4,.324),horns=f.phosphor.peach
 const neck=group(sway,0,1.331,.532)
 rod(neck,coat,[0,0,0],[0,.901,.516],.432,.247,11)
 ball(neck,ivory,0,.344,.411,.323,.555,.203,10).rotation.x=.511
 const head=group(neck,0,.994,.639)
 ball(head,coat,0,0,0,.515,.533,.583,16)
 ball(head,ivory,0,-.201,.327,.366,.312,.459,13)
 ball(head,bark,0,-.123,.731,.166,.119,.107,9)
 ball(head,warm,-.093,-.092,.829,.024)
 star(head,horns,0,.236,.516,.152,4)
 ball(body,coat,0,1.262,-.079,.467,.558,.948,14)
 ball(body,ivory,0,1.086,-.031,.437,.352,.834,13)
 ball(body,shade,0,1.676,-.265,.29,.144,.603,12)
 const tail=ball(sway,ivory,0,1.515,-.934,.192,.172,.319,10)
 const legs=[],ears=[],tips=[]
 for(const side of [-1,1]){
   const eye=group(head,.349*side,.011,.373,side*.682)
   ball(eye,navy,0,0,.019,.122,.166,.075,11)
   ball(eye,warm,.045,.069,.083,.043,.049,.022,8)
   ball(eye,rose,.047*side,-.148,-.031,.103,.058,.037,8)
   const ear=group(head,side*.367,.184,-.131)
   ears.push(ear)
   ball(ear,coat,0,.226,0,.141,.333,.121,10)
   ball(ear,0xf69c97,0,.236,.037,.087,.239,.107,8)
   ear.rotation.z=-side*1.097;merge(ear)
   const antler=group(head,side*.241,.351,.064)
   const tip=[side*.658,1.062,-.227]
   const points=[[0,0,0],[side*.17,.4,-.136],[side*.541,.637,-.253],tip]
   for(let i=1;i<4;i++){
      rod(antler,gold,points[i-1],points[i],.101-.014*i,.089-.014*i,8)
      if(i<3)ball(antler,gold,...points[i],.093-.013*i)
   }
   const extra=[[side*.219,.91,-.389],[side*.86,.735,-.333],[side*.349,1.019,-.072]]
   for(const [i,twig] of extra.entries()){
      rod(antler,gold,points[1+i%2],twig,.061,.018,8)
      ball(antler,horns,...twig,.067,.096,.068,8)
   }
   ball(antler,f.phosphor.lime,...tip,.096,.134,.096,9)
   tips.push(group(antler,...tip))
   for(let j=0;j<6;j++){
     const u=j*.244-.707
     ball(body,ivory,side*(.438-.204*u*u),1.424+.114*(j%2),u,.077,.055,.069,8)
   }
   for(let j of [-1,1]){
     const leg=group(g,.252*side,1.293,.558*j),knee=group(leg,0,-.687,.117*j)
     ball(leg,coat,0,-.218,0,.201,.442,.242,10)
     rod(leg,coat,[0,-.259,0],[0,-.702,.124*j],.168,.071)
     ball(knee,shade,0,0,0,.103,.107,.081,8)
     rod(knee,coat,[0,0,0],[0,-.517,-.123*j],.088,.056)
     ball(knee,navy,0,-.526,.045-.123*j,.102,.086,.131,9)
     legs.push([leg,knee,side*j])
   }
 }
 merge(body)
 ring(sway,jade,0,1.731,.781,.359,.066,true,17).rotation.x=pi/2+.423
 ball(sway,gold,0,1.727,1.181,.102)
 return {g,tips,step(d,u,t,v){
   const wave=Math.sin(d*4.028)
   for(const [leg,knee,s] of legs){
     leg.rotation.x=s*.422*v*wave
     knee.rotation.x=v*Math.max(0,s*Math.cos(d*4.028))*.291
   }
   const bow=smooth(.191,.273,u)*smooth(.415,.318,u)
   neck.rotation.x=.063*Math.cos(t*2.042)+1.528*bow-.191*smooth(.451,.552,u)*smooth(.849,.596,u)
   neck.rotation.y=.327*Math.sin(t*1.027)
   tail.rotation.z=.482*Math.sin(t*4.19)
   tail.rotation.x=.621+.212*Math.sin(t*2.747)
   for(let i=0;i<2;i++)ears[i].rotation.x=.301*Math.sin(t*2.363+i)
   sway.position.y=.073*Math.abs(wave)*v+.029*Math.sin(t*2.797)
   head.rotation.z=.163*Math.cos(t*1.27)
 }}
}
const jade=0x15887c,bark=0x693345
export function fawn(p,f){
 const deer=hart(p,f),q=dice(22817)
 const motes=[]
 for(let j=0;j<183;j++){
   const a=tau*q(),r=.585+q()*4.811
   const b=ball(p,[f.phosphor.lime,f.glass,f.phosphor.blue][j%3],0,0,0,.047,.073,.061,6)
   motes.push([b,44.144+Math.sin(a)*r,5.414+q()*7.291,26.442+Math.cos(a)*r,q()])
 }
 const flashes=deer.tips.map(a=>light(a,0xc2ff5c,0,0,0,1.491,.477))
 const pt=new T.Vector3(),ends=deer.tips.map(()=>pt.clone())
 const halo=light(p,0xadffd9,0,0,0,7.54,.011)
 return (a,t,u)=>{
   const dir=a.version%2?1:-1
   const s=smooth(0,.238,u),e=smooth(.767,1,u)
   const x=44.381+dir*((s-1)*6.381+e*6.091)
   const z=29.672+.534*Math.sin((x-44.28)*.37)
   const glow=smooth(.268,.486,u)*smooth(.936,.741,u)
   const speed=smooth(.253,.186,u)+smooth(.759,.838,u)
   const th=dir*(1.426-.754*(1-speed)+.103*Math.sin(1.373*t))
   const y=floor(x,z)
   deer.g.position.set(x,y+.027,z)
   deer.g.rotation.y=th
   deer.g.scale.setScalar(appear(u,.116,.886)*1.107)
   deer.g.visible=deer.g.scale.x>.001
   deer.step(x-38,u,t,speed)
   for(let j=0;j<2;j++){
     flashes[j].material.opacity=.234+.518*glow
     deer.tips[j].getWorldPosition(ends[j])
   }
   halo.position.set(x,y+2.32,z);halo.material.opacity=glow*.199
   for(const [j,[b,tx,ty,tz,n]] of motes.entries()){
     const v=smooth(.274+n*.266,.572+n*.236,u)
     const amp=.382+v*1.171,psi=t*(.621+n*.854)+j*1.237
     const src=ends[j%2]
     b.position.set(src.x*(1-v)+tx*v+Math.sin(psi)*amp,src.y*(1-v)+v*ty+.543*Math.cos(psi+n),src.z*(1-v)+v*tz+amp*Math.sin(psi*.863))
     b.scale.setScalar((.064+.046*Math.sin(psi*2.29))*smooth(.268+n*.266,.331+n*.266,u)*smooth(1,.798+n*.122,u))
     b.visible=b.scale.x>.001
   }
 }
}

export function conch(p,f){
 const y=floor(49.793,60.41)+.268
 const stage=group(p,49.793,y,60.41,pi+.076)
 const singers=[],bubbles=[]
 const palette=[rose,0x6ebace,0xf6c26d,iris,leaf,0xfe7864]
 for(let j=0;j<6;j++){
   const c=palette[j],x=(j-2.5)*.758,z=1.377-.161*x*x
   const g=group(stage,x,0,z),face=group(g)
   ball(face,c,0,.426,0,.309,.411,.307,13)
   ball(face,warm,0,.442,.126,.263,.293,.245,10)
   for(let k of [-1,1]){
     ball(face,navy,k*.117,.538,.341,.037,.058,.032,8)
     ball(face,rose,k*.153,.462,.319,.058,.027,.024,7)
     ball(face,c,k*.263,.361,.098,.125,.061,.142,8)
   }
   flower(face,0,.788,0,.302,c,f.glass,7)
   merge(face)
   const mouth=ball(g,berry,0,.423,.362,.058,.051,.034,9)
   singers.push([g,mouth])
 }
 for(let j=0;j<24;j++){
   const g=group(stage)
   ring(g,f.phosphor.blue,0,0,0,.319,.013,false,22)
   ball(g,f.glass,-.134,.177,0,.038,.078,.028,7)
   ball(g,palette[j%6],-.056,-.086,0,.116,.078,.064,9)
   rod(g,warm,[.039,-.107,0],[.039,.196,0],.026)
   bar(g,warm,[.039,.169,0],[.121,.123,0],.047)
   merge(g);bubbles.push(g)
 }
 return (a,t,u)=>{
    const song=singingAt(t)
    for(const [j,[g,b]] of singers.entries()){
       const on=j===song?.slot,beat=Math.sin(t*9.002+.566*j)
       const scale=smooth(.023*j,.023*j+.123,u)*smooth(.999,.951,u)
       g.visible=scale>.01
       g.scale.setScalar(scale)
       g.position.y=(on?.196:.023)*(.5+.5*beat)
       g.rotation.z=beat*(on?.323:.087)
       g.rotation.x=.932*smooth(.892,.943,u)*smooth(.986,.936,u)
       b.scale.y=on?.103:.019;b.scale.x=on?.084:.049
    }
    for(const [j,o] of bubbles.entries()){
       const n=j===23?23.48:5.39+.737*j
       const v=clamp((t-n)/(j===23?4.31:6.516)),k=singingAt(n+.184)?.slot||0
       o.position.set((k-2.5)*.751+.376*Math.sin(j+v*6.47),.661+4.973*v,1.831+.131*Math.sin(t+j))
       o.scale.setScalar(appear(v,.261,.743)*(j===23?1.541:.867+j%3*.166))
       o.visible=o.scale.x>.01
       o.rotation.z=.488*Math.sin(t*1.674+j)
    }
 }
}
