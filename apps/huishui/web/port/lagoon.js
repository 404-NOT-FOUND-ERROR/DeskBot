// Geometry and timetable shared by the jetty, camera, map and characters.
// (x,z) is the gangway hinge. Its local positive z axis points to the boat.
export const moorings=[
  {name:'青莲渡',point:'lotus',x:34.58,z:44,dx:1,dz:0,len:3.32,angle:0,leave:5.4,time:12.4},
  {name:'青苔阶',point:'canopy',x:48,z:33.64,dx:0,dz:1,len:3.12,angle:Math.PI/2,leave:23.2,time:23.6},
  {name:'听潮埠',point:'shellhall',x:48,z:54.89,dx:0,dz:-1,len:3.65,angle:3*Math.PI/2,leave:52.2,time:12.4}
]
export const period=64.6
export const boats=['红菱号','月白号']
export function quay(x,z){
 if(x<34||x>49.28||z<33.64||z>54.89)return null
 for(const d of moorings){
   const a=(x-d.x)*d.dx+(z-d.z)*d.dz
   const b=(x-d.x)*d.dz-(z-d.z)*d.dx
   if(a>=0&&a<=d.len&&Math.abs(b)<=1.182)return {a,b,d,y:.964}
 }
 return null
}
export function serviceAt(t,i=0){
 const elapsed=t+i*period*.5,lap=Math.floor(elapsed/period),u=elapsed-lap*period
 const j=u<17.8?0:u<46.8?1:2,from=moorings[j],to=moorings[(j+1)%3]
 const wait=Math.max(0,from.leave-u),v=wait?0:(u-from.leave)/from.time
 // Trapezoidal speed profile. Zero slope at both ends of each leg.
 const w=.161,h=1-w
 const s=v<w?v*v/(2*w*h):v>h?1-(1-v)*(1-v)/(2*w*h):(v-w*.5)/h
 const speed=Math.max(0,Math.min(1,v/w,(1-v)/w))
 const angle=from.angle+((to.angle||2*Math.PI)-from.angle)*s
 const x=48-8.89*Math.cos(angle),z=44-6.13*Math.sin(angle)
 const yaw=Math.atan2(8.89*Math.sin(angle),-6.13*Math.cos(angle))
 return {t:u,stop:lap*3+j,x,z,yaw,speed,wait,from,to,index:j}
}
export function nextSailing({from,to,wait}){
 return wait>0?from.name+'靠岸，'+Math.ceil(wait)+' 秒后开往'+to.name:from.name+'　→　'+to.name
}
