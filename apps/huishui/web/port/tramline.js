// One clockwise running line with four staffed halts and four crossings.
// The driver and the signals observe the same moving footprints. No drawing,
// frame count, wall clock or model output participates in the timetable.
import {railLength as L,circuit} from './ranges.js'
import {halt as STOP,openDoor,bays,exchange} from './midway.js'
import {clamp,smooth} from './form.js'
export const stopNames=['云穗车站','花车渡口','追风坡','许愿树下']
export const stopsAt=stopNames.map((_,i)=>L*i/4-5.21)
export const fleet=['蜜柑号','薄荷号']
export const corner=s=>((s%L)+L)%L
export const ahead=(from,to)=>corner(to-from)
export const crossingAt=i=>L*i/4
export const where=d=>stopNames[(d.at+(d.dwell>0?0:1))%4]
export function service(){
 return {
   time:0,elapsed:0,stops:0,rides:0,waits:0,bays:bays(),transfers:0,
   trams:fleet.map((name,i)=>({name,id:i,s:stopsAt[i*2],speed:0,distance:0,dwell:i?1.73:STOP-.253,door:openDoor(i?1.73:STOP-.253),at:i*2,rider:i+4,acceleration:0,
      count:0,itinerary:0,hold:'',brake:false})),
   post:[0,0,0,0].map((at,i)=>({i,turn:i,move:0,since:0,pending:2.72+2.37*i})),
   lights:[false,false,false,false]
 }
}
// The passenger platform is on the outer side of the line. The doors
// always open there. Rectangular clearance includes both projecting ends.
export function atCar(d,x,z,padding=.33,length=0){
 const [a,b,r]=circuit(d.s),dx=x-a,dz=z-b
 if(dx*dx+dz*dz>(length+padding+2.88)**2)return false
 const c=Math.cos(r),s=Math.sin(r)
 const along=dx*s+dz*c
 return along> -1.806-padding&&along<1.806+padding+length&&Math.abs(dx*c-dz*s)<.883+padding
}
export function blocked(line,x,z,r=.388){
 return line.trams.some(car=>atCar(car,x,z,r))
}
// A tab may be re-opened with its couriers halfway through a crossing,
// while local rolling stock is dispatched from the depot again. Start the
// affected car at an empty platform before the first frame is drawn.
export function dispatch(line,people){
 if(!line||line.time>0)return
 const busy=s=>people.some(p=>!p.hidden&&atCar({s},p.x,p.z,.48))
 for(const car of line.trams){
   if(!busy(car.s))continue
   const clear=s=>!busy(s)&&!line.trams.some(o=>o!==car&&Math.min(ahead(o.s,s),ahead(s,o.s))<5.16)
   const bay=stopsAt.findIndex(clear)
   if(bay!==-1){car.at=bay;car.s=stopsAt[bay];continue}
   // In the unlikely case all platforms are occupied, wait on open track.
   for(let i=0;i<48;i++){
     const s=corner(i*L/48)
     if(!clear(s))continue
     const at=stopsAt.reduce((prev,v,n)=>ahead(v,s)<ahead(stopsAt[prev],s)?n:prev,0)
     Object.assign(car,{s,at,dwell:0,door:0})
     break
   }
 }
}
// Use the actual proposed footstep, not the projection onto the route.
// On a diagonal crossing the route may dip under a tram while the person's
// feet are well outside it. Keep enough room to walk round a stopped nose.
export function railSpace(line,x,z){
 if(!line||x< -66||x> -26||z<30||z>57)return null
 const close=[]
 for(const car of line.trams){
   const [px,pz,r]=circuit(car.s)
   if((x-px)**2+(z-pz)**2>4.75**2)continue
   const dx=Math.sin(r),dz=Math.cos(r)
   const margin=(u,v)=>Math.max(Math.abs((u-px)*dx+(v-pz)*dz)-1.806,
                                     Math.abs((u-px)*dz-(v-pz)*dx)-.883)
   close.push({margin,car,px,pz,dx,dz,limit:Math.min(.428,margin(x,z))-.000001})
 }
 if(!close.length)return null
 return {
   // A walker whose route points directly through a waiting cab commits to
   // one side. Without that choice, projecting every step back onto the
   // centreline makes the walker oscillate across the same paving stone.
   shoulder:(body,u,v,canStep)=>{
     const c=close.find(t=>t.car.id===body.around?.id)||close[0]
     const {px,pz,dx,dz,car}=c
     const front=(x-px)*dx+(z-pz)*dz
     const side=(x-px)*dz-(z-pz)*dx
     const onward=(u-x)*dx+(v-z)*dz
     const toward=(u-x)*dz-(v-z)*dx
     const winding=body.around?.id===car.id
     // On a bend the walker can meet the middle of a waiting tram
     // without ever walking past its nose. Pick one pavement and
     // commit until the trailing corner clears. Otherwise they both
     // brake, and steering towards the route crosses the body again.
     const flank=winding&&body.around.flank
     if(flank||(!winding&&front> -2.08&&front<1.98&&Math.abs(side)>1.236&&
        Math.abs(side)<1.846&&toward*side<-.064&&onward<.21&&car.speed<1.73)){
       if(front< -2.5||Math.abs(side)>2.36||front>2.33){
         body.around=null
         return
       }
       const dir=flank?body.around.dir:Math.sign(side)
       const f=front-1.177
       for(const offset of [1.73,1.577,1.467]){
         const u=px+f*dx+offset*dir*dz,v=pz+f*dz-offset*dir*dx
         if(canStep(u,v)){
           if(!flank)body.around={id:car.id,dir,flank:true}
           return [u,v]
         }
       }
       if(flank)body.around=null
       return
     }
     if(front< -2.47||front>3.474||Math.abs(side)>2.223||onward>.317||
       (!winding&&(front<1.463||Math.abs(side)>1.469||car.speed>1.42||
         onward>-.071||Math.abs(toward)>Math.abs(onward)*1.48))){
       body.around=null
       return
     }
     let dir=body.around?.id===car.id?body.around.dir:null
     if(!dir){
       const [a,b]=body.route.read(body.progress+2.447)
       const prefer=(a-px)*dz-(b-pz)*dx
       dir=Math.sign(Math.abs(side)>.719?side:Math.abs(prefer)>.319?prefer:side)||1
     }
     const beside=front>2.16&&side*dir<1.489
     const goal=(f,l)=>[px+f*dx+l*dz,pz+f*dz-l*dx]
     if(beside&&body.slow>.948&&(!body.around||!body.around.switched)) {
       body.around={id:car.id,dir:-dir,switched:true}
       dir=-dir
     }
     const h=beside?Math.max(2.483,front-.174):front-1.275
     const target=goal(h,dir*1.773)
     if(!canStep(...target))return
     if(!body.around||body.around.id!==car.id)body.around={id:car.id,dir}
     return target
   },
   safe:(u,v)=>close.every(c=>c.margin(u,v)>=c.limit),
   cost:(u,v)=>close.reduce((n,c)=>n+25*Math.max(0,.601-c.margin(u,v))**2,0)
 }
}
export function pedestrian(a){
 const t=clamp(a.move/3.629)
 const side=(a.turn%2?1:-1),d=(smooth(0,1,t)*2-1)*3.123*side
 const [x,z,yaw]=circuit(crossingAt(a.i)+(a.i===0?1.248:.376),d)
 // Face the opposite verge. A just-arrived walker turns on the far curb.
 const turn=smooth(0,.673,a.settle||0)
 return {id:70+a.i,x,z,yaw:yaw+side*(.5-turn)*Math.PI,walking:t>0&&t<1,step:Math.abs(d+side*3.123)}
}
function approach(car,point){
 const d=ahead(car.s,point)
 return d>L-2.533||d<(car.dwell>0?3.638:8.123)
}
export function tickRail(line,dt,people=[],closure=null){
 line.time+=dt
 const near=people.filter(p=>!p.hidden&&p.x>-65&&p.x< -27.6&&p.z>31&&p.z<56.5)
 for(const a of line.post){
   if(a.settle>0)a.settle=Math.max(0,a.settle-dt)
   if(a.move>0){
      a.move+=dt
      if(a.move>=3.629){
        a.settle=.673
      a.turn++
        a.move=0
        a.pending=3.56+(a.i*13+a.turn*17)%11
      }
   }else{
      a.pending-=dt
      const point=crossingAt(a.i)
      if(a.pending<=0&&!line.trams.some(c=>approach(c,point))&&closure?.i!==a.i){a.move=.0001;a.since=line.time}
   }
   line.lights[a.i]=!!a.move||closure?.i===a.i
   if(a.move>0)near.push(pedestrian(a))
 }
 for(const car of line.trams){
   const n=(car.at+1)%4,s=stopsAt[n]
   car.previousSpeed=car.speed
   car.previousTilt=car.acceleration
   car.previousDistance=car.distance
   car.previousDwell=car.dwell
   if(car.dwell>0){
     car.dwell=Math.max(0,car.dwell-dt)
     car.door=openDoor(car.dwell)
     car.acceleration*=Math.exp(-dt*10)
     if(!car.dwell)exchange(line,car)
     continue
   }
   const until=ahead(car.s,s)
   let free=until,why=''
   const stop=(distance,reason)=>{
     if(distance<free){free=Math.max(0,distance);why=reason}
   }
   for(const other of line.trams)if(other!==car)stop(ahead(car.s,other.s)-5.06,'等前车离开')
   for(let i=0;i<4;i++)if(line.lights[i]){
     const d=ahead(car.s,crossingAt(i))
     // An occupied crossing can only be released by the last walker.
     if(d<13.231)stop(d-(closure?.i===i?3.893:3.079),closure?.i===i?closure.label:'礼让过街的街坊')
   }
   for(const actor of near){
     if(!atCar(car,actor.x,actor.z,.518,6.3))continue
     const [x,z,r]=circuit(car.s)
     const forward=(actor.x-x)*Math.sin(r)+(actor.z-z)*Math.cos(r)
     if(forward>0)stop(forward-2.669,'等行人走开')
   }
   const current=car.speed
   const target=Math.min(3.847,Math.sqrt(2*2.394*free))
   car.speed=clamp(target,Math.max(0,current-dt*3.074),current+dt*1.973)
   let moved=Math.min(free,dt*(car.speed+current)/2)
   const next={s:corner(car.s+moved)}
   if(near.some(p=>atCar(next,p.x,p.z,.372)&&!atCar(car,p.x,p.z,.372))){
     moved=0;car.speed=0;why='等行人走开'
   }
   car.s=corner(car.s+moved)
   car.distance+=moved
   car.brake=car.speed+.011<current||!!why&&free<.323
   if(why&&free<.025)car.speed=0
   if(!car.hold&&why&&car.speed<.092)line.waits++
   car.hold=car.speed<.092?why:''
   if(!why&&until-moved<.0001){
     car.s=corner(s);car.at=n;car.dwell=STOP;car.speed=0;car.door=0;car.hold=''
     car.count++;line.stops++;line.rides++;car.itinerary++
   }
   car.acceleration+=(clamp((car.speed-current)/dt,-3.1,2)-car.acceleration)*(1-Math.exp(-dt*9))
 }
}
export function advanceRail(line,dt,people,closure){
 const tick=1/48
 line.elapsed+=dt
 while(line.elapsed+1e-10>=tick){tickRail(line,tick,people,closure);line.elapsed-=tick}
}
// Hold one physics tick for interpolation. Never feed these coordinates
// back into signalling, street crossings, queueing or resident decisions.
export function railFrame(line,remainder){
 if(line.time<=0)return line
 const lag=1-clamp(remainder*48)
 const trams=line.trams.map(d=>{
   if(d.previousDistance==null)return d
   const back=lag*(d.distance-d.previousDistance)
   const dwell=d.dwell&&d.previousDwell?d.dwell+lag*(d.previousDwell-d.dwell):d.dwell
   return {...d,s:corner(d.s-back),distance:d.distance-back,dwell,door:openDoor(dwell),
      speed:d.speed+lag*(d.previousSpeed-d.speed),
      acceleration:d.acceleration+lag*(d.previousTilt-d.acceleration)}
 })
 const post=line.post.map(a=>a.move?{...a,move:Math.max(0,a.move-lag/48)}:
    a.settle?{...a,settle:a.settle+lag/48}:a)
 return {...line,trams,post,time:line.time-lag/48}
}
export function railCaption(c){
 return c.dwell>0?where(c)+(c.door>.247?' · 停站上下客':c.dwell>STOP/2?' · 到站':' · 准备发车'):c.hold||'下一站 · '+where(c)
}
