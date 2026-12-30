import {T,V,group,clear,light,clamp,mix,smooth,tau,dice,color,star} from './form.js'
import {enamel,fire,emissary,wingedNote} from './couriers.js'
import {glazes} from './lanterns.js'
import {messengers,postInSky,isFlying} from './nightmail.js'

export const flightMarks=[0,4.81,9.62,14.43,20.5]
export const flightStops=[2.43,7.24,12.05,16.38,23.78]
export const duration=28.6
const chapter=t=>Math.max(0,flightMarks.findLastIndex(k=>t>=k))
const final=V(-.71,11.18,-.982)
const sweep=(a,b,t)=>.5-.5*Math.cos(Math.PI*clamp((t-a)/(b-a)))
const fade=t=>t<0?0:t>duration?0:smooth(0,.74,t)*smooth(duration,duration-.84,t)
const smoothOut=(x,k=3)=>1-Math.pow(1-clamp(x),k)
const colors=[0xffdb67,0xa4fbf3,0xffa96f]
function points(root,count){
 const spark=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffffff,fog:false}),count)
 // Three allocates instanceColor from the CURRENT count on its first use.
 // Allocate before the first empty frame shrinks the active draw range.
 spark.setColorAt(0,color(0xffffff))
 spark.instanceColor.setUsage(T.DynamicDrawUsage)
 spark.instanceMatrix.setUsage(T.DynamicDrawUsage)
 spark.frustumCulled=false
 const mat=new T.Matrix4()
 let i=0
 root.add(spark)
 return {
   dot(p,r,h,k=1){
     if(r<.003||i>=count)return
     mat.makeScale(r,r*k,r)
     mat.setPosition(p)
     spark.setMatrixAt(i,mat)
     spark.setColorAt(i++,h)
   },
   end(){
     spark.count=i
     spark.visible=!!i
     spark.instanceMatrix.needsUpdate=true
     if(spark.instanceColor)spark.instanceColor.needsUpdate=true
     i=0
   },
   clear(){root.remove(spark);spark.material.dispose();spark.geometry.dispose();spark.dispose?.()}
 }
}
function build(scene,windows,q){
 const root=group(scene),paint=enamel(),stars=points(root,498)
 const gold=color(0xffd86c),pearl=color(0xfff6ce),aqua=color(0x9bfaf7),sugar=[pearl,gold,aqua,pearl]
 const rng=dice(q.id*127+q.day)
 const letters=q.route.map((p,i)=>{
   const c=glazes[p.variant]||colors[i]
   const camera=windows.camera(p.shop,1,1)
   const {x,y,z,yaw}=camera
   const outward=V(Math.sin(yaw),0,Math.cos(yaw))
   const start=V(x,y+.459,z).addScaledVector(outward,.883)
   const high=start.clone().addScaledVector(outward,1.164)
   high.y+=2.333
   const midpoint=V().lerpVectors(start,final,.58)
   midpoint.y=16.62+i*.886
   const left=(i-1)*1.58+.585
   const aim=V(final.x+5.42*Math.sin(left),final.y+2.4+i*1.1,final.z+5.18*Math.cos(left))
   const path=new T.CatmullRomCurve3([high,high.clone().add(V(.551,2.9,.127)),midpoint,aim])
   const actor=wingedNote(root,c,paint)
   const flare=light(root,c,x,y,z,4.3,.124)
   const target=V()
   function point(t,out=target){
     const s=t-flightMarks[i]
     if(s<3.911){
       out.copy(start)
       const k=sweep(.17,2.86,s)
       out.y+=.896*k+.075*Math.sin(s*4.8)+smoothOut((s-3.18)/.731,1.14)*1.437
       out.addScaledVector(outward,.555*k+.609*smooth(3.12,3.911,s))
       return out.addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),.21*Math.sin(s*2.17+i)*smooth(0,1,s)*smooth(3.86,3.16,s))
     }
     const u=clamp((s-3.911)/(15.81-flightMarks[i]-3.911))
     if(u<1)return path.getPoint(u,out)
     const r=t-15.81,a=left+r*.917+smooth(0,2.31,r)*.66
     const f=1-sweep(.37,2.289,r)
     out.set(5.42*Math.sin(a),2.4+i*1.1-2.91*r,5.18*Math.cos(a))
     return out.multiplyScalar(f).add(final)
   }
   const h=color(c)
   return (t)=>{
      const s=t-flightMarks[i],active=s>.12&&t<18.241
      actor.g.visible=active
      flare.visible=active&&s<5.177
      if(!active)return
      point(t,actor.g.position)
      actor.g.rotation.set(.012-.116*Math.cos(s*3.66),yaw+.15*Math.cos(s*1.989)+1.82*Math.max(0,s-3.57),.113*Math.sin(s*2.71),'YXZ')
      actor.g.scale.setScalar((.817+.437*smooth(3.496,5.197,s))*smooth(.12,1.14,s)*smooth(18.196,17.72,t))
      actor.pose(s)
      flare.position.copy(start).addScaledVector(outward,-.294)
      flare.material.opacity=.453*smooth(.12,1,s)*smooth(5.177,3.131,s)
      for(let j=0;j<32;j++){
         const g=j/32,age=t-g*.961-.018
         if(age<flightMarks[i]+.331)break
         const v=point(age)
         v.x+=g*.181*Math.sin(j+i+t*8)
         v.y+=g*.1*Math.cos(j*.49+t*6.1)
         stars.dot(v,(1-g)*(.042+.027*Math.sin(j*2.926+t*4.71))*(1+smooth(3.48,6,s)),j%3?h:pearl,1.2)
      }
   }
 })
 const hero=emissary(root,q.shape,paint)
 const burst=light(root,0xffde82,...final.toArray(),16,0)
 const wing=color(messengers[q.shape].color)
 const magic=Array.from({length:188},(_,i)=>({h:rng(),a:rng()*tau,r:rng(),z:rng(),col:i%4?sugar[i%4]:wing}))
 const zodiac=group(root)
 zodiac.position.copy(final)
 const charms=Array.from({length:14},(_,i)=>{
    const g=group(zodiac),h=rng(),a=(i+rng()*.56)*tau/14
    star(g,i%3?0xffe29a:0xb6fffa,0,0,0,.142+h*.137,4)
    if(i%2)light(g,0xffb844,0,0,-.196,1.792,.39)
    fire(g,paint)
    return {g,a,h}
 })
 const halo=light(root,messengers[q.shape].color,0,0,0,20.9,.23)
 const scatter=V()
 function draw(t,on,pausedView=false){
    root.visible=on
    if(!on)return
    for(const k of letters)k(t)
    const a=smooth(17.31,19.69,t)
    const k=(a+.097*Math.sin(a*Math.PI)*Math.sin(3*a))*smooth(duration+.5,26.77,t)
    const turn=mix(-.4,.081,sweep(14.42,28.6,t))
    hero.g.visible=k>.001
    if(hero.g.visible){
      const e=t-18
      hero.g.position.copy(final)
      hero.g.position.y+=1.056*k+.392*Math.sin(e*1.36)
      hero.g.rotation.set(-.115+.054*Math.cos(t*.84),turn+.18*Math.sin(e*.86)-2.71*(1-a),.061*Math.sin(e*1.8),'YXZ')
      hero.g.scale.setScalar(k*3.286)
      hero.pose(pausedView?5.81:e)
    }
    const flare=smooth(16.775,18.211,t)*smooth(19.391,18.211,t)
    burst.material.opacity=flare*.938
    burst.visible=flare>.002
    halo.visible=zodiac.visible=hero.g.visible
    if(halo.visible){
       halo.position.copy(hero.g.position);halo.position.z-=3.67
       halo.material.opacity=k*.304
       zodiac.rotation.y=turn
       for(const {g,a,h}of charms){
         const u=a+t*(h*.058+.079),r=6.51+h*2.176
         g.position.set(Math.cos(u)*r,Math.sin(u)*r*.892+.42,-.27+h*1.911)
         g.rotation.z=.661*t
         g.scale.setScalar(k*(.876+.394*Math.sin(t*3.112+h*39)))
       }
    }
    if(t>14.031)for(let i=0;i<magic.length;i++){
        const m=magic[i],j=(t*.149+m.h)%1
        const r=3.7+m.r*9.86
        const g=m.a+t*(.038+.079*m.z)
        scatter.set(r*Math.cos(g),j*14.628-7.163,Math.min(3.51,r*Math.sin(g)*.761)).add(final)
        const size=fade(t)*Math.sin(j*Math.PI)*(.019+m.z*.045)*smooth(14.031,16.47,t)*(.58+.42*k)
        stars.dot(scatter,size,m.col,m.r>.83?2.63:1)
    }
    if(flare>0)for(let i=0;i<111;i++){
       const m=magic[i],r=sweep(17.473,19.522,t)*(.56+m.h)*7.73
       scatter.set(r*Math.cos(m.a),r*Math.sin(m.a),r*(m.r-.5)).add(final)
       stars.dot(scatter,.111*flare,m.col,1.291)
    }
    stars.end()
 }
 function shot(t,width,height){
   const act=chapter(t)
   if(act<3){
      const target=windows.camera(q.route[act].shop,width,height)
      const s=t-flightMarks[act]
      const k=sweep(.51,4.75,s),u=smooth(3.312,4.877,s)
      target.y+=.633+.256*k+2.665*u
      target.pitch+=.037-.119*k
      target.dist*=1.219+.14*Math.cos(k*Math.PI)+.366*u
      target.yaw+=-.218+.292*k
      return target
   }
   const k=sweep(14.47,21.14,t)
   const zoom=clamp(1.054*height/width,1,2.536)
   return {x:final.x,z:final.z,y:final.y-2.448+3.539*k,
       dist:mix(38.18,23.74,k)*zoom,pitch:.508-k*.239+.047*sweep(22,28.599,t),
       yaw:mix(-.4,.081,sweep(14.42,28.6,t))}
 }
 function dispose(){
    scene.remove(root)
    stars.clear()
    root.traverse(v=>{if(v.isSprite)v.material.dispose()})
    clear(root)
    paint.dispose()
 }
 return {draw,shot,dispose}
}

// The automatic flight follows the town calendar. Scrubbing a replay moves
// an independent presentation clock. The two never write into the calendar.
export function skyStage(scene,windows){
 let history=null,rig=null,key='',run=null,stamp=0,seen=0,auto=0,current=null,held=false,pace=1,cut=false
 const load=(q,book,scope)=>{
   const id=q&&[book,q.id,scope].join('/')
   if(key===id)return
   rig?.dispose();rig=null
   key=id
   if(q)rig=build(scene,windows,q)
 }
 const info=()=>history?{id:history.id,held,pace,done:stamp>=duration,part:chapter(stamp),time:stamp}:null
 return {
    get record(){return history},
    get cut(){const result=cut;cut=false;return result},
    start(q,reduced){
      history=q;held=reduced;cut=true;pace=1;stamp=reduced?flightStops[0]:.061
    },
    end(){history=null;held=false;cut=false},
    sync(w,book){
      if(run!==book){seen=0;auto=0;run=book}
      current=isFlying(w)?postInSky(w):null
      if(current&&current.id!==seen){seen=current.id;auto=0}
      if(history){
         const displays=Object.fromEntries(history.route.map(t=>[t.shop,{...t,id:t.lit}]))
         windows.sync({windows:{displays}},book)
      }else windows.sync(w,book)
      load(history||current,book,history?'watch':'ambient')
    },
    control(arg){
       if(!history)return
       if(arg==='replay'){stamp=.041;held=false;cut=true}
       if(arg==='pause'){if(stamp>=duration){stamp=.057;held=false;cut=true}else held=!held}
       if(arg==='pace')pace=pace===1?2:1
       if(Number.isInteger(+arg)&&flightStops[+arg]){stamp=flightStops[+arg];held=true;cut=true}
    },
    update(dt,paused,hidden,reduced){
      if(!rig)return
      if(history){
         const last=chapter(stamp)
         if(!held&&!paused&&stamp<duration)stamp=Math.min(duration,stamp+dt*pace)
         if(chapter(stamp)!==last&&last<3)cut=true
         rig.draw(Math.min(stamp,26.135),!hidden,reduced)
      }else if(current){
         if(!paused&&!hidden&&!reduced)auto=Math.min(duration+1,auto+dt)
         const time=reduced?23.816:auto
         rig.draw(time,!hidden&&time<duration)
      }else rig.draw(0,false)
    },
    camera:(width,height)=>rig?.shot(stamp,width,height),info
 }
}
