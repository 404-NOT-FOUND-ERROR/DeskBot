// The four open country districts share continuous terrain with the port.
// Distances are world units. No decorative miniature map or teleport layer.
import {pi,tau,mix,smooth} from './form.js'
export const wilds = {
  plain:{name:'风筝原',short:'长草、环线电车与云鲸',color:'#79ad52',focus:[-46,43,3.52,48.5,-.247,.588],stop:'station'},
  dune:{name:'鸣沙海',short:'红岩、月牙泉与流沙',color:'#db8853',focus:[46.7,-46.4,5.43,49.2,.152,.514],stop:'sundial'},
  glacier:{name:'镜雪峰',short:'松林、冰河与水晶山口',color:'#6999c0',focus:[-47,-46.2,9.96,49.93,.361,.531],stop:'lakehouse'},
  marsh:{name:'潮萤泽',short:'潮汐、夜光林与莲叶渡船',color:'#358c89',focus:[47.23,43.595,3.173,54.77,.571,.661],stop:'lotus'}
}
export const bounds=97
export const wildMasses={plain:[-46,43.7,25.49,24.65],dune:[48,-46,25.23,24.68],glacier:[-47.9,-46.8,24.91,24.4],marsh:[48,44,24.18,22.72]}
export const wildZone=(x,z)=>z < -20.351 ? (x < -20.77?'glacier': x>21.22?'dune':null) : z >17.424 ? (x < -20.907?'plain':x>22.501?'marsh':null):null
const sq=x=>x*x
const hill=(u,v,x,z)=>Math.exp(-sq(u/x)-sq(v/z))
export function wildShore(k,x,z){
 const [a,b,w,d]=wildMasses[k],u=(x-a)/w,v=(z-b)/d,ang=Math.atan2(v,u)
 const t=k==='glacier'?3.7:k==='plain'?2.49:3.08
 const r=1-Math.pow(Math.pow(Math.abs(u),t)+Math.pow(Math.abs(v),t),1/t)
 const c=1.081*Math.sin(4*ang+.95)+.961*Math.cos(5*ang-1.24)+.311*Math.sin(z*.78+x*.448)+.35*Math.cos(x*.813-z*.321)
 if(k==='marsh'){
    // A lagoon open to the sea, with two long spits and an outer fringe
    // of mangroves. The inner shore leaves a measured channel for the ferry.
    const lagoon=Math.hypot((x-48)*.76868,z-44)-8.72+.239*Math.sin(z*.758+x*.14)+.183*Math.sin(x*.73-z*.457)
    const mouth=Math.hypot(Math.min(0,x-54.38),z-44-.808*Math.sin((x-51)*.258))-2.95-.121*Math.max(0,x-56)
    const cove=4.31*hill(x-31,z-55,4.521,4.23)+5.96*hill(x-51,z-23,3.24,5.442)+5.159*hill(x-56,z-63,4.978,3.812)
    return Math.min(r*22.72+c*.896-cove,x-23.746,z-19.611,lagoon,mouth)
 }
 const bay=k==='glacier'?6.582*hill(x+62,z+25,4.87,10.31)+3.74*hill(x+38,z+66,5.061,9.81):
 k==='plain'?7.702*hill(x+64,z-28,13.47,4.73)+4.624*hill(x+39,z-67,4.151,10.28):
 5.5*hill(x-57,z+25,6.154,11.52)+3.98*hill(x-64,z+63,11.91,5.93)
 return Math.min(r*24+c-bay,Math.abs(x)-21.886,(k==='plain'?z-18.632:-z-21.184))
}
// The inhabited part of the meadow is a level former lake-bed. Further out
// wild grass spills over the low hills. A small crown drains the track.
export const rail={x:-46,z:43.5,a:7.6,r:7.8}
export const railLength=4*rail.a+tau*rail.r
export const roadbed=(x,z)=>Math.hypot(Math.max(0,Math.abs(x-rail.x)-rail.a),z-rail.z)-rail.r
// Zero is the north crossing. Positive distance advances clockwise. A
// constant arc length makes motion, braking, painted sleepers and the car
// itself agree on curves, including when crossing back through zero.
export function circuit(s,lateral=0){
 const {x,z,a,r}=rail,L=railLength
 s=((s+a)%L+L)%L
 let dx=1,dz=0,u=s-a,v=-r
 if(s>2*a&&s<2*a+pi*r){
   const t=(s-2*a)/r
   dx=Math.cos(t);dz=Math.sin(t);u=a+dz*r;v=-dx*r
 } else if(s>=2*a+pi*r && s<=4*a+pi*r){
   dx=-1;u=3*a+pi*r-s;v=r
 } else if(s>4*a+pi*r){
   const t=(s-4*a-pi*r)/r
   dx=-Math.cos(t);dz=-Math.sin(t);u=-a+dz*r;v=-dx*r
 }
 return [x+u+lateral*dz,z+v-lateral*dx,Math.atan2(dx,dz)]
}
export const oasisLevel=2.72,iceLevel=6.47
export function lakeEdge(k,x,z){
 if(k==='dune'){
   const u=x-51.36,v=z+45.278
   return Math.max(Math.hypot(u*.85,v*1.13)-5.92,4.653-Math.hypot(u+2.3,v-3.61))+.22*Math.sin(x*1.39-z*.82)
 }
 if(k==='glacier'){
   const u=x+46.351,v=z+44.85
   return Math.hypot(u*.784,v*1.19)-6.58+.5*Math.sin(x*.786+z*.19)+.181*Math.cos(z*1.47-x*.77)
 }
 return 99
}
export function wildHeight(k,x,z){
 if(k==='marsh'){
   const a=.203*Math.sin(x*.517+z*.261)+.211*Math.sin(z*.398-x*.316)
   const h=1.592+a+3.368*hill(x-38,z-26,7.851,6.71)+4.346*hill(x-63,z-28,7.87,6.74)
     +2.772*hill(x-40,z-59,5.85,5.12)+3.091*hill(x-62,z-56,4.77,7.191)
   const platform=Math.max(
      smooth(2.18,1.14,Math.abs(z-44))*smooth(33,34.58,x)*smooth(39.2,37.4,x),
      smooth(2.33,1.16,Math.abs(x-48))*smooth(32,33.64,z)*smooth(56.4,54.89,z))
    return mix(mix(.692,h,smooth(.513,7.87,wildShore(k,x,z))),.953,platform)
 }
 if(k==='plain'){
   const d=roadbed(x,z)
   const wide=2.28+.494*Math.sin(x*.37-z*.18)+.616*Math.sin(x*.238+z*.413)
    +5.457*hill(x+61,z-57,7.92,7.27)+3.84*hill(x+57,z-27,7.91,5.96)
    +2.623*hill(x+31,z-31,5.841,5.18)+2.913*hill(x+32,z-55,6.673,6.02)
   const core=2.344+.08*Math.cos(.28*x-.18*z)*smooth(-1,-5,d)
   return mix(core,wide,smooth(3.026,9.281,d))
 }
 if(k==='dune'){
   const u=x-48,v=z+46,d=lakeEdge(k,x,z)
   const curl= .486*u+.342*v-.81*Math.sin(v*.35+u*.23)
   const wave=.91*Math.pow((1+Math.sin(curl))*.5,2)+.59*Math.cos(curl*.85-.15*v)
   let h=3.26+wave+.58*Math.sin(.38*v-.27*u)+1.636*smooth(-7,7,-v)
     +3.378*hill(x-61,z+54,7.75,6.38)+2.36*hill(x-28,z+44,7,12)+2.19*hill(x-40,z+30,6.8,5.4)
   const shelf=smooth(4.68,13,z*-1-44)*smooth(-2,5,Math.abs(u)-5)
   h+=1.61*shelf
   h=mix(h,4.435,.85*hill(x-36,z+47,6.23,5.839))
   return mix(oasisLevel+.238,h,smooth(.55,5.634,d))
 }
 const u=x+47,v=z+46,d=lakeEdge(k,x,z)
 const ridge=4.78*smooth(-35,-61,z)+7.454*hill(x+53,z+60,9,7.256)+
   10.283*hill(x+64,z+47,6.36,11.047)+5.047*hill(x+34,z+55,7.823,10.46)
 let h=6.14+ridge+1.117*Math.sin(u*.256+v*.21)+.662*Math.cos(.534*u-.232*v)
 h+=2.44*hill(x+56,z+34,5.36,6.37)
 h=mix(h,15.83,.904*hill(x+55,z+59,5.4,5.183))
 return mix(iceLevel+.27,h,smooth(.852,6.76,d))
}
export function finishWild(k,x,z,d,h){
 if(k==='dune'){
    h=mix(oasisLevel-1.24,h,smooth(-.68,.231,lakeEdge(k,x,z)))
    h=mix(.61,h,smooth(.417,4.19,d)*.19+.81)
 }
 if(k==='glacier')h=mix(iceLevel+.012,h,smooth(-.545,.524,lakeEdge(k,x,z)))
 if(k==='marsh')return mix(-1.27,h,smooth(-1.285,1.051,d))
 return mix(-1.896,h,smooth(-.847,k==='glacier'?1.589:1.253,d))
}
export function wildDry(k,x,z){
 if(wildShore(k,x,z)<(k==='glacier'?1.664:1.301))return false
 return k!=='dune'||lakeEdge(k,x,z)>.5
}
// Both a place to stand and a composed view looking toward the landmark.
export const lookouts={
 station:['plain','云穗车站',-49.167,31.768,[-50.568,34.788,3.513,15.326,.347,.413]],
 cross:['plain','四风路口',-46,43.52,[-45.61,43.36,3.39,24.63,-.336,.715]],
 cedar:['plain','许愿树',-59.22,56.196,[-60.482,57.689,9.446,24.663,2.654,.316]],
 field:['plain','追风坡',-33.49,54.06,[-37.9,48,5.482,26.118,.532,.264]],
 sundial:['dune','日轮石门',36.49,-45.3,[36,-47.188,6.8,21.69,.224,.326]],
 spring:['dune','月牙泉',48.53,-42.836,[51.11,-45.617,4.08,22.441,-.428,.566]],
 arch:['dune','驼铃峡',58.65,-55.36,[59.015,-55.829,11.58,17.821,.27,.414]],
 camp:['dune','星砂营地',56.37,-35.243,[56.063,-36.424,5.967,17.672,.071,.44]],
 lakehouse:['glacier','白桦站',-41.48,-35.23,[-42,-36.46,9.23,19.632,-.217,.371]],
 ice:['glacier','星镜湖',-46.351,-44.85,[-46.17,-46.61,8.89,25.272,-.931,.358]],
 summit:['glacier','观星台地',-54.77,-57.6,[-55.846,-59.475,18.97,20.525,-.026,.564]],
 lotus:['marsh','青莲渡',34.129,44.342,[36.82,44.367,2.484,17.878,.657,.398]],
  canopy:['marsh','萤冠林',44.411,31.115,[44.372,27.162,8.4,27.73,.194,.277]],
  tidepool:['marsh','海灯岬',61.045,37.554,[64.24,35.96,4.536,20.343,-.744,.223]],
  shellhall:['marsh','螺音剧场',49.27,56.182,[49.572,59.497,4.005,17.507,3.327,.267]],
 chime:['glacier','水晶谷',-34.7,-49.91,[-34.847,-51.277,16.37,14.493,-.103,.388]]
}
