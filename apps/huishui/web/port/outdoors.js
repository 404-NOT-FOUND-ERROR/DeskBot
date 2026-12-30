// A small set of construction details shared by the mountain, grassland and sand sea.
import {loose,group,flat,cyl,ball,box,bar,stone,ring,merge,cord,pi,tau,cream,wood,dark,gold,brass,red,sea} from './form.js'
import {blocks,road,floor,canWalk} from './map.js'
import {span} from './terrain.js'
import {lookouts} from './ranges.js'
export const pad=(x,z,r)=>blocks.push([x,z,r])
export function fenceLine(x,z,a,b,r=.46){
 const N=Math.ceil(Math.hypot(x-a,z-b)/(r*1.11))
 for(let i=0;i<=N;i++)pad(x+(a-x)*i/N,z+(b-z)*i/N,r)
}
export function keepOpen(x,z,r=.76){
 return !span(x,z)&&road(x,z)>1.08+r*.78&&canWalk(x,z)&&
 Object.values(lookouts).every(([,,a,b])=>(x-a)**2+(z-b)**2>(1.364+r)**2)
}
export function occlude(f,model,h,d,x=model.position.x,z=model.position.z){
 f.cuts.push({model,x,z,h,d,y:floor(x,z)})
}
export function focus(f,key,obj,radius,offset){
 const u=obj.position
 f.focusPoints.push({key,model:obj,x:u.x,y:u.y+offset,z:u.z,r:radius})
}
export function lamp(p,f,x,y,z,c=sea,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 cyl(g,wood,0,.95,0,.067,2.325,.086,8)
 cyl(g,c,0,.241,0,.133,.628,.193,8)
 cyl(g,brass,0,.497,0,.142,.065,.149,8)
 cyl(g,dark,0,1.854,0,.239,.132,.163,8)
 cyl(g,f.glass,0,2.102,0,.221,.375,.192,8)
 cyl(g,c,0,2.446,0,.062,.334,.344,8)
 ball(g,gold,0,2.663,0,.069,.126,.069,7)
}
export function bunting(p,a,b,sag=.344,n=8,pal=[red,cream,sea,gold]){
 const [x,y,z]=a,[u,v,w]=b,ang=Math.atan2(z-w,u-x)
 const pt=t=>[x+(u-x)*t,y+(v-y)*t-4*sag*t*(1-t),z+(w-z)*t]
 cord(p,wood,[pt(0),pt(.25),pt(.5),pt(.75),pt(1)],.021,n*2)
 for(let i=0;i<n;i++){
   const t=(i+.5)/n,flag=group(p,...pt(t),ang)
   const L=Math.min(.254,Math.hypot(u-x,w-z)/n*.43)
   flag.rotation.x=-.18-.124*Math.cos(i*7)
   flag.rotation.z=Math.atan2(v-y-4*sag*(1-2*t),Math.hypot(u-x,w-z))
   const c=cyl(flag,pal[i%pal.length],0,-L*.673,0,L,L*1.528,.022,4)
   c.scale.z=.046
 }
}
export function clock(p,x,y,z,r,c=dark,driven=false){
 const g=group(p,x,y,z)
 cyl(g,c,0,0,0,r,.194,r,20).rotation.x=pi/2
 cyl(g,cream,0,0,.099,r*.901,.052,r*.901,20).rotation.x=pi/2
 ring(g,gold,0,0,.148,r*.904,r*.061,false,25)
 for(let i=0;i<12;i++){
   const h=group(g)
   h.rotation.z=i*tau/12
   box(h,c,0,r*.729,.144,r*.043,i%3?r*.109:r*.224,.037)
 }
 if(driven){
   const h=loose(group(g,0,0,.174)),m=loose(group(g,0,0,.207))
   box(h,c,0,.182*r,0,.099*r,.593*r,.022)
   box(m,c,0,.279*r,0,.069*r,.842*r,.021)
   ball(g,brass,0,0,.227,r*.105)
   ball(g,red,0,0,.258,r*.065)
   return w=>{
     const minute=(Math.floor(w.at/60000)+w.tz)%720
     h.rotation.z=-tau*minute/720
     m.rotation.z=-tau*(minute%60)/60
   }
 }
 bar(g,c,[0,0,.167],[-r*.46,r*.311,.167],.052)
 bar(g,c,[0,0,.167],[r*.239,r*.593,.167],.05)
 ball(g,red,0,0,.208,r*.103)
}
export function sign(p,x,z,yaw,c=sea,h=1.78,back=false){
 pad(x,z,.39)
 const g=group(p,x,floor(x,z),z,yaw)
 cyl(g,wood,0,h*.439,0,.064,h*1.322,.092,7)
 box(g,wood,0,h-.081,0,1.39,.587,.166)
 box(g,c,0,h-.081,.09,1.307,.488,.055)
 const q=back?-1:1
 bar(g,cream,[-.391*q,h-.082,.142],[.392*q,h-.082,.142],.076)
 for(const a of [-1,1])bar(g,cream,[.159*q,h-.082+a*.151,.142],[.396*q,h-.082,.142],.094)
 ball(g,gold,0,h+.288,0,.09)
 return g
}
export function pine(p,x,z,s,snow=true,q=0){
 const g=group(p,x,floor(x,z),z,q*5),c=[0x345e61,0x257570,0x1a6659,0x3e8761][Math.floor(q*4)%4]
 pad(x,z,.298+s*.197)
 g.scale.setScalar(s)
 cyl(g,wood,0,.519,0,.135,1.957,.23,7)
 for(let i=0;i<3;i++){
   const r=1.081-i*.19,h=1.53+i*.739
   cyl(g,i===2?0x508867:c,0,h,0,.036,2.064,r,8)
   if(snow)cyl(g,0xe9fbff,0,h+.309,0,.017,1.924,r*.884,8)
 }
 if(snow)stone(g,0xe2f4ff,0,.063,0,.742,.218,.632)
 return g
}
export function cot(p,f,x,z,ang,{base=wood,roof=red,trim=cream,w=3.14,d=2.9,h=2.78,snow=false}={}){
 const y=floor(x,z),g=group(p,x,y,z,ang)
 const q=(u,v)=>[x+u*Math.cos(ang)+v*Math.sin(ang),z-u*Math.sin(ang)+v*Math.cos(ang)]
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)pad(...q(i*(w/2-.38),j*(d/2-.38)),.93)
 box(g,0x705251,0,-.674,0,w+.23,1.862,d+.23)
 box(g,base,0,h/2,0,w,h,d)
 for(let i=0;i<8;i++)box(g,i%2?0x925541:0xaf6544,0,.319+i*.256,0,w+.024,.046,d+.04)
 const a=.832,r=(w*.5+.481)/Math.cos(a)
 const gable=flat(g,base,[[-w*.5,h-.897],[w*.5,h-.897],[0,h+.596+r*.5*Math.sin(a)]],d+.014,0);gable.position.z=-d/2-.007
 for(let s of [-1,1]){
   box(g,trim,0,h-.367,d/2+.101,w+.087,.102,.131)
   box(g,roof,s*r*.5*Math.cos(a),h+.59,0,r,.236,d+.884).rotation.z=-a*s
   for(let i=0;i<4;i++){
    const m=group(g,s*r*.5*Math.cos(a),h+.59,0)
    m.rotation.z=-a*s
    box(m,snow?0xeaf9ff:roof,-s*r*.36+i*.229*s*r,.144,0,r*.251,.153,d+.994)
   }
   box(g,trim,s*r*.5*Math.cos(a),h+.56,d*.5+.458,r+.106,.202,.185).rotation.z=-s*a
   for(const j of [-1,1])box(g,wood,s*w*.491,h*.465,j*d/2,.194,h*.96,.159)
   const win=group(g,s*w*.315,h*.514,d*.5+.178)
   box(win,trim,0,0,0,.664,.938,.091)
   box(win,f.glass,0,0,.06,.548,.76,.048)
   box(win,wood,0,0,.09,.048,.76,.045);box(win,wood,0,0,.09,.548,.05,.045)
   box(win,roof,0,-.523,0,.838,.119,.4)
 }
 box(g,trim,0,.975,d*.5+.059,1.138,1.824,.115)
 box(g,roof,0,.934,d*.5+.153,.953,1.731,.113)
 ball(g,gold,.322,.976,d*.5+.227,.084)
 box(g,wood,0,.196,d/2+.396,1.27,.276,.635)
 box(g,0x87564c,-w*.318,h+.921,-.38,.574,2.89,.552)
 box(g,snow?0xecf8fc:roof,-w*.318,h+2.33,-.38,.705,.184,.699)
 const smoke=group(g,-w*.318,h+2.41,-.38)
 f.smoke.push(smoke)
 merge(g)
 if(!smoke.parent)g.add(smoke)
 occlude(f,g,h+2.38,w*.626)
 return g
}
