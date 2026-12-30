// Three-dimensional, reversible local happenings. Only the stage owns these
// meshes. A photograph, a free camera and a road user see the same event.
import {pi,tau,mix,clamp,smooth,group,merge,ball,cyl,star,rod,cord,flat,box,bar,stone,ring,light,cream,sea,gold,navy,red,wood,brass,dark} from './form.js'
import {floor} from './map.js'
import {lookouts,lakeEdge,iceLevel,oasisLevel} from './ranges.js'
import {episodes} from './almanac.js'
import {progress,sheepAt} from './oddities.js'
import {crab,jelly,fawn,conch} from './estuary-events.js'
import {floatingWhale} from './meadow.js'
import {traveller} from './carriage.js'
const lilac=0xab76df
const appear=(t,l=.111,r=.888)=>smooth(0,l,t)*smooth(1,r,t)
const white=0xeaffff
function critter(p,long=false,i=0){
 const g=group(p),body=group(g),longColor=[0xc56c3b,0xe39a5e,0xaf583b][i%3]
 const ink=long?longColor:0xfff4dc,c=long?0x984533:0x6e4442
 ball(body,ink,0,long?.855:.57,0,long?.506:.441,long?.472:.374,long?.739:.515,10)
 const feet=[]
 for(const s of [-1,1]){
   for(const b of [-1,1]){
     const foot=group(g,.21*s,long?.684:.349,b*(long?.421:.219))
     const h=foot.position.y
     cyl(foot,c,0,-.466*h,0,.076,h*.839,.066,7)
     ball(foot,dark,0,-.842*h,.033,.095,.083,.128,7)
     merge(foot);feet.push({foot,side:s*b})
   }
 }
 const high=long?1.603:.714,z=long?.987:.465
 if(long){
    rod(body,ink,[0,.875,.441],[0,1.535,.884],.288,.184)
    ball(body,ink,0,1.223,-.156,.384,.353,.399,9)
    for(const s of [-1,1]){
      box(body,i%2?red:sea,.441*s,.842,-.134,.333,.59,.726)
      for(const j of [-1,1])box(body,gold,.447*s,.862,-.132+j*.219,.38,.629,.06)
      box(body,cream,.61*s,.831,-.123,.077,.191,.223)
    }
    box(body,wood,0,1.364,-.093,.875,.148,.73)
    cyl(body,0xc95a35,0,1.591,-.08,.158,.553,.304,9)
    ring(body,gold,0,1.813,-.08,.185,.039,true)
    ball(body,0x6e9949,0,1.847,-.08,.14)
 }else{
   for(let j=0;j<8;j++)ball(body,ink,.353*Math.cos(tau*j/8),.648,.36*Math.sin(tau*j/8),.203,.219,.215,7)
   ball(body,ink,0,.687,-.516,.157)
 }
 ball(body,long?longColor:c,0,high,z,.244,.23,.291,9)
 ball(body,long?0xf4c38f:0x9c6250,0,high-.066,z+.212,.213,.124,.139,8)
 for(const s of [-1,1]){
   ball(body,white,.138*s,high+.012,z+.226,.05,.069,.038,7)
   ball(body,navy,.137*s,high+.011,z+.262,.03,.049,.021,6)
   ball(body,c,.138*s,high+.181,z-.058,.08,long?.223:.162,.087,7).rotation.z=-s*(long?.21:1.239)
 }
 if(!long)for(let i=-1;i<=1;i++)ball(body,cream,i*.124,high+.199,z+.065,.118,.103,.177,7)
 ring(body,i%2?sea:red,0,high-.179,z-.15,.232,.054,true,12)
 cyl(body,gold,0,high-.244,z+.142,.072,.145,.103,7)
 merge(body)
 return {g,step(d,m){
    body.position.y=m*.058*Math.sin(d*2.13)
    for(const {foot,side}of feet)foot.rotation.x=m*.515*side*Math.sin(d)
 }}
}
function flock(p){
 const wool=Array.from({length:8},(_,i)=>critter(p,false,i))
 const keeper=traveller(p,red,true)
 return (a,t,v)=>{
  for(const [j,o]of wool.entries()){
    const {x,z,s,face}=sheepAt(a,j)
    o.g.visible=j<a.n
    o.g.position.set(x,floor(x,z)+.01,z)
    o.g.rotation.y=face+.116*Math.cos(t*3+j)
    o.g.scale.setScalar((j%3?.727:.923)*appear(v))
    o.step(49*s,Math.sin(pi*s))
  }
  const y=35.7+4.116*a.sign
  keeper.g.position.set(-47.91,floor(-47.91,y),y)
  keeper.g.rotation.y=a.sign===1?2.61:.61
  keeper.g.scale.setScalar(appear(v))
 }
}
function whale(p,f){
 const o=floatingWhale(p,f)
 const mail=Array.from({length:13},(_,i)=>{
    const b=group(p)
    box(b,i%3?cream:0xa2e6ef,0,0,0,.612,.409,.043)
    for(const s of [-1,1])bar(b,brass,[s*.305,.19,.032],[0,-.05,.033],.029)
    ball(b,red,0,-.045,.056,.06,.067,.037,6)
    return merge(b)
 })
 const stars=group(p)
 for(let i=0;i<25;i++)star(stars,f.glass,Math.cos(i*2.39)*1.72,.573*Math.sin(i*3.3),-2.604-i*.38,.061+.013*(i%8),4)
 merge(stars);o.g.add(stars)
 const path=u=>[-65.214+Math.sin(u*pi)*10.697+1.48*u,14.867+1.68*Math.sin(u*7.922),63.84-u*23.248]
 return (a,t,v)=>{
   const [x,y,z]=path(v),[x1,,z1]=path(v+.001)
   o.g.position.set(x,y,z);o.g.rotation.y=Math.atan2(x1-x,z1-z);o.pose(t)
   o.g.scale.setScalar(appear(v,.15,.787)*1.238)
   for(const [j,m]of mail.entries()){
     const k=.254+j*.025,u=clamp((v-k)/.337)
     const [px,py,pz]=path(k)
     const h=9.581+(j%4)*.749
     m.position.set(mix(px,-61.21+3*Math.cos(j*2.04),u)+.397*Math.sin(8*u+j),mix(py,h,u)+Math.sin(pi*u)*1.269,mix(pz,58.24+2.363*Math.sin(2.04*j),u))
     m.rotation.set(.454*Math.cos(t*2.837+j),2.5+.516*Math.sin(j+t*2),.575*Math.cos(j+u*11))
     m.scale.setScalar(smooth(0,.047,u)*smooth(1,.884,v))
   }
 }
}
function kites(p){
 const kites=[],people=[]
 for(let i=0;i<7;i++){
  const g=group(p),hue=[red,lilac,sea,gold][i%4]
  ball(g,hue,0,0,0,.894,.512,.251,11)
  for(const s of [-1,1]){
    const m=flat(g,hue,[[-.593,0],[-1.408,.524*s],[-1.343,.047*s]],.144,.033)
    m.position.z=-.079
    ball(g,cream,.419,.164,.205*s,.128,.136,.034,7)
    ball(g,navy,.457,.17,.228*s,.069,.071,.023,7)
  }
  for(const x of [-.413,-.183])ring(g,cream,x,0,0,.485,.064,false,15).rotation.y=pi/2
  for(let j=0;j<3;j++)cord(g,j%2?hue:cream,[[-1.32,.347-j*.34,0],[-1.916,.391-j*.524,.16],[-2.609,.236-j*.359,-.23]],.023,7)
  kites.push(merge(g))
  if(i<3)people.push(traveller(p,hue,true))
 }
 return (a,t,v)=>{
   for(const [i,g]of kites.entries()){
     const u=clamp(v*1.354-i*.046)
     const x=-39.447+i*1.35+1.986*Math.sin(t*.414+i),z=56.609-6*u+.918*Math.cos(i*1.37)
     const f=appear(u,.233,.777)
     g.position.set(x,Math.max(floor(x,z)+.844,4.03)+(4.442+.77*(i%3))*f+.28*Math.sin(t*3.776+i),z)
     g.scale.setScalar(f*.886);g.rotation.set(.167*Math.sin(i+t*.344),2.94+.21*a.sign,.147*Math.cos(i+t*2))
   }
   for(const [i,m]of people.entries()){
    const x=-35.852-1.448*i-2.36*Math.sin(v*3.818),z=56.79-v*1.444
    m.g.position.set(x,floor(x,z)+.017,z);m.g.rotation.y=-pi*.746
    m.g.scale.setScalar(appear(v));m.walk(t*.794,true)
   }
 }
}
function caravan(p){
 const camels=[0,1,2].map(i=>critter(p,true,i))
 const merchant=traveller(p,brass,true)
 return (a,t,v)=>{
   const z=-34.687
   merchant.g.position.set(55.11,floor(55.11,z),z);merchant.g.rotation.y=2.342
   merchant.g.scale.setScalar(appear(v))
   for(const [j,o]of camels.entries()){
    const u=smooth(.03,.497,v-j*.038),d=smooth(.694,.94,v-j*.025)
    const x=42.58+u*15.266+d*5.781-j*3.062,z=-35.416-.328*Math.cos(x*.612)+d*1.861
    o.g.position.set(x,floor(x,z),z);o.g.rotation.y=pi/2-.281*d
    o.g.scale.setScalar(appear(v,.142,.878)*(j===a.n-1?.909:1))
    o.g.visible=j<a.n
    o.step((x-42.58)*4.439,Math.max(Math.sin(u*pi),Math.sin(d*pi)))
   }
 }
}
function dust(p,f){
 const rings=[]
 for(let i=0;i<10;i++){
   const g=group(p)
   for(let j=0;j<11;j++){
     const a=j*2.404
     const r=.75+i*.116
     const m=stone(g,[0xe58b45,0xffd670,0xe0aa54,cream][j%4],r*Math.cos(a),j%3*.266,r*Math.sin(a),.086,.121,.331)
     m.rotation.y=-a
   }
   rings.push(merge(g))
 }
 const altar=group(p,36,0,-47.135)
 for(let j=0;j<12;j++){
    const a=group(altar)
    a.rotation.z=j*tau/12
    const b=star(a,j%2?f.glass:gold,0,1.549,0,.188,4)
    b.rotation.y=pi*.14
 }
 star(altar,f.glass,0,0,0,.883,7)
 light(altar,0xffb333,0,0,.15,5.2,.7)
 merge(altar)
 const porter=traveller(p,sea,false)
 return (a,t,v)=>{
   const u=smooth(.054,.696,v),progress=appear(v,.21,.686)
   const x=39.372-u*3.42+.685*Math.sin(t*1.67),z=-39.681-u*7.414
   for(const [i,g] of rings.entries()){
     g.position.set(x+i*.044,floor(x,z)+.367*i+.741*Math.sin(i-v*4)*.161,z)
     g.scale.setScalar(progress);g.rotation.y=a.sign*(t*3.021+i*.68)
   }
   altar.position.y=floor(36,-47.93)+4.36
   altar.rotation.z=-a.sign*t*1.23
   altar.scale.setScalar(smooth(.326,.563,v)*smooth(.934,.772,v))
   const px=37.62+smooth(.13,.354,v)*2.86
   porter.g.position.set(px,floor(px,-43.5),-43.5)
   porter.g.rotation.y=v<.361?pi/2:-pi*.723
   porter.g.scale.setScalar(appear(v));porter.walk(t, v>.124&&v<.36)
 }
}

function bloom(p,f){
 const x=52.24,z=-46.255,y=oasisLevel+.055
 const petal=[0x76cdff,0xf68af1,0xa5a0fe,0x6df1e7]
 const flowers=[]
 for(let j=0;j<36;j++){
   const a=-3.21+j*.124
   let r=4.71
   for(;r<8.5&&lakeEdge('dune',51.36+Math.cos(a)*r/.85,-45.278+Math.sin(a)*r/1.13)<.19;r+=.035){}
   const px=51.36+Math.cos(a)*r/.85,pz=-45.278+Math.sin(a)*r/1.13
   const m=group(p,px,floor(px,pz)-.01,pz)
   cyl(m,0x469c78,0,.276,0,.033,.585,.053,7)
   for(let i=0;i<5;i++){
     const o=group(m,0,0,0,i*tau/5)
     ball(o,petal[j%4],.292,.745,0,.279,.104,.164,9).rotation.z=.61
     ball(o,0x4bab72,.184,.263,0,.269,.062,.145,8).rotation.z=.53
   }
   ball(m,f.glass,0,.695,0,.164)
   if(j%3===0)light(m,petal[j%4],0,.84,0,1.661,.74)
   flowers.push(merge(m))
 }
 const beads=[],threads=[]
 for(let i=0;i<9;i++){
   const m=group(p,x,y,z,i*tau/9)
   const h=1.623+(i%3)*.692,r=1.265+(i%4)*.37
   const arc=Array.from({length:12},(_,k)=>[r*k*k/121,4*h*k*(11-k)/121,0])
   cord(m,i%2?0x62e3f8:f.glass,arc,.035)
   for(const k of [2,4,7,9])ball(m,0xd3ffff,...arc[k],.067)
   threads.push(merge(m))
   beads.push(ball(p,i%2?f.glass:0x7befef,0,0,0,.142))
 }
 const rays=group(p,x,y,z)
 for(let j=0;j<4;j++)ring(rays,0xc4ffff,0,.034*j,0,.3+.366*j,.026,true,36)
 light(rays,0x50fbff,0,.56,0,3.667,.57)
 merge(rays)
 return(a,t,v)=>{
    const h=appear(v,.338,.721)
    for(const [j,m] of flowers.entries()){
       const u=smooth(.166+j*.014,.289+j*.014,v)*smooth(.995,.819,v)
       m.scale.setScalar(u*(.704+.366*(.5+.5*Math.cos(6.964*j))))
       m.rotation.z=.164*Math.cos(2.67*t+j*.56)
    }
    for(const [j,m] of threads.entries()){
       m.scale.set(h,h*(1+.226*Math.sin(t*3+j*.41)),h)
       const u=(t*1.648+j/9)%1,r=u*u*1.845,b=beads[j]
       b.position.set(x+Math.cos(j*2.399)*r,y+u*(1-u)*11.9*h,z+Math.sin(j*2.399)*r)
       b.scale.setScalar(h*.132)
    }
    rays.scale.setScalar((1+.46*Math.cos(3.279*t))*h)
 }
}
function chime(p,f){
 const x=-34.228,z=-51.871,y=floor(x,z)
 const voices=[],waves=[]
 for(let i=0;i<7;i++){
   const m=group(p),c=[gold,0x84f7f9,0xffadca,cream,0x80bfff,0xb892fa,0x64fed0][i]
   ball(m,c,0,0,0,.198,.154,.086).rotation.z=.28
   cyl(m,c,.151,.327,0,.049,.733)
   ball(m,c,.29,.628,0,.184,.084,.06).rotation.z=-.321
   light(m,c,.123,.136,0,1.066,.571)
   voices.push(merge(m))
 }
 for(let j=0;j<3;j++){
   const m=group(p,x,y+1.784,z)
   for(let i=0;i<18;i++){
     const a=group(m,0,0,0,i*tau/18)
     const h=Math.sin(i*pi/3)*.158
     star(a,i%2?f.glass:0xb5eeff,1.709,h,0,.057,4).rotation.y=pi/2
   }
   ring(m,f.glass,0,0,0,1.738,.019,true,38)
   waves.push(merge(m))
 }
 return(a,t,v)=>{
   const h=appear(v,.202,.789)
   for(const [j,m]of voices.entries()){
     const u=(t*.474+j*.347)%1,l=(j-3)*.81
     m.position.set(x+l+.43*Math.sin(t*1.927+j),y+2.234+u*(3.166+.28*Math.cos(j*1.863)),z+l*.268+1)
     m.scale.setScalar(1.48*h*Math.sin(pi*u))
     m.rotation.z=.28*Math.sin(j*3+t*5)
   }
   for(const [j,m]of waves.entries()){
     const u=(t*.442+j*.336)%1
     m.scale.setScalar(h*(.274+1.862*u)*smooth(1,.857,u))
     m.position.y=y+1.656+1.889*u
     m.rotation.set(.15*Math.sin(t+j),t*.61+j*.28,.181*Math.sin(t*3+j))
   }
   f.crystals?.forEach((m,j)=>m.emissiveIntensity+=h*(1.824+1.801*Math.sin(t*4.286+j*1.377)))
 }
}
function skate(p,f){
 const x=-46.351,z=-44.85,y=iceLevel+.061
 const actors=[red,sea].map((c,i)=>traveller(p,c,!i))
 const path=(u,j)=>[x+Math.sin(u)*(j?3.161:5.427),z+Math.cos(u)*(j?-1.629:3.387)]
 const sky=Array.from({length:49},(_,i)=>star(p,i%3?f.glass:0x80ddff,0,0,0,.088+.019*(i%5),4))
 const skates=[0,1].map(i=>Array.from({length:24},()=>ball(p,i?0xaffff7:0xffdf8d,0,0,0,.111,.028,.096,7)))
 const rings=[0,1].map(i=>ring(p,i?0xd5feff:f.glass,0,0,0,.98,.039,true,28))
 return(a,t,v)=>{
   const h=appear(v,.298,.829)
   for(let j=0;j<2;j++){
     const u=a.sign*mix(-.734,tau*2.567,smooth(.088,.917,v))+j*1.481
     const [px,pz]=path(u,j),[cx,cz]=path(u+.01*a.sign,j)
     const m=actors[j],q=j?1:-1
     m.g.position.set(px,y+.039,pz)
     m.g.rotation.order='YXZ'
     m.g.rotation.set(.163*h,Math.atan2(cx-px,cz-pz),.175*q*h,'YXZ')
     m.g.scale.setScalar(1.058*appear(v,.188,.875))
     m.walk(t*.491,true)
     for(const [n,k]of skates[j].entries()){
       const [x,z]=path(u-a.sign*.049*(n+1),j)
       k.position.set(x,y,z);k.scale.set(.111*(1-n/24)*h,.027*h,.094*(1-n/24)*h)
     }
     const r=rings[j],e=(t*.453+j*.5)%1
     r.position.set(x,y+.02,z)
     r.scale.setScalar(3.64*e*h*smooth(1,.9,e))
   }
   for(const [j,k]of sky.entries()){
     const u=(t*.207+j*.3281)%1,phi=t*.636+tau*j/49,r=(1+2.759*(.5+.5*Math.cos(j*3.518)))
     k.position.set(x+1.378*r*Math.sin(phi),y+(j%3?.063:4.72*Math.pow(u,1.594)+.117),z+r*Math.cos(phi))
     k.rotation.set(j%3?-pi*.5:0,-.64,phi*3)
     k.scale.setScalar((.116+.021*(j%5))*h*Math.sin(pi*u))
   }
 }
}
const stage={crab,jelly,fawn,conch,flock,whale,kite:kites,caravan,sand:dust,bloom,chime,skate}
export function encounters(scene,f){
 const store=new Map()
 let shown=null
 return a=>{
   const k=a&&!a.done?a.k:null
   if(shown!==k){
     if(shown)store.get(shown).root.visible=false
     shown=k
     if(!k)return
     if(!store.has(k)){
       const root=group(scene)
       store.set(k,{root,step:stage[k](root,f)})
     }
     store.get(k).root.visible=true
   }
   if(shown)store.get(shown).step(a,a.t,progress(a))
 }
}
export function eventView(k){
 return {
   crab:[31.361,45.295,2.344,11.608,1.117,.293],
   jelly:[62.315,44.075,4.731,22.32,.918,.173],
   fawn:[44.412,29.512,4.569,12.331,.221,.176],
   conch:[49.834,59.731,4.117,11.782,3.363,.267],
   flock:[-46.221,35.71,3.118,13.714,-.897,.492],
   whale:[-57.879,55.92,12.59,26.13,1.62,.238],
   kite:[-36.445,53.629,6.276,18.746,.005,.177],
   caravan:[54.883,-35.572,5.481,14.215,.46,.453],
   sand:[36.719,-45.483,5.845,17.173,.553,.339],
   bloom:[51.928,-45.633,3.638,18.421,-.29,.624],
   chime:[-34.451,-51.754,16.66,12.424,-.179,.251],
   skate:[-46.326,-44.899,7.277,17.584,-1.08,.569]
 }[k]||lookouts[episodes[k].point][4]
}
