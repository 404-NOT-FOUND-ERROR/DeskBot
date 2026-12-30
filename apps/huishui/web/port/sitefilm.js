// Reenact saved construction stages. The real walk mesh and the simulation
// stay where they are; replaying the fire never burns the same house twice.
import {T,pi,tau,group,box,cyl,ball,stone,merge,clear,ring,star,
 clamp,mix,smooth,cream,brass,gold,sea,red,navy,wood,dice,V} from './form.js'
import {course,sailed} from './fairway.js'
import {journey,seedling,oceanTraveller} from './terrapin.js'
import {siteType} from './commons.js'
import {landmark} from './landmarks.js'
import {roofline,tone,bread,pinion,flower} from './roofline.js'
import {lilyBowl} from './bays.js'
import {spit} from './islework.js'
import {banks,memoryFor,shoreAt} from './survey.js'
import {surveyGround,deckAt,bridgeStart} from './banks.js'
import {bareFloor} from './map.js'
import {refreshPaths} from './paths.js'
import {portraitDoll as doll,pose} from './folk.js'
import {relic,vehicle} from './relics.js'
function discard(root){
 if(!root)return
 if(root.parent)root.parent.remove(root)
 root.traverse(t=>{
   if(t.userData.transient&&t.material)t.material.dispose()
 })
 clear(root)
}
const sectionHeight=q=>q.k==='crook'?.755:q.size
const vGround=(q,r)=>r.phase===1?Math.min(1.27,q.y):q.y
function dwelling(p,q,r,animate){
 const g=group(p,0,q.y,0)
 g.scale.set(q.size===1?1:.648,sectionHeight(q),q.size)
 if(r.common&&r.phase>2)landmark(g,r,animate)
 else roofline(g,r,animate)
 merge(g,{back:true})
 return g
}
function block(scene,r,local=false){
 const q=banks[r.k],root=group(scene,q.x,0,q.z,q.yaw),animate=[]
 const slab=group(root)
 const tie=r.history?.find(v=>v.type==='crossing'&&v.borrow)?.borrow
 const material=tie&&siteType(banks[tie.k].area)
 spit(slab,q,r.phase,local&&r.phase===2?animate:null,material)
 if(r.turtle){
    const h=vGround(q,r)
    const z=r.phase>1?-.47:.864
    seedling(slab,r.turtle.from,-2.476,h,z,1.052)
    seedling(slab,r.turtle.from,-2.284,h,z+.548,.648)
    seedling(slab,r.turtle.from,-2.001,h,z-.611,.77)
 }
 merge(slab)
 const body=dwelling(root,q,r,animate)
 if(r.phase===1&&!local){
   const pin=group(root,0,vGround(q,r)+.88,0)
   if(r.first)relic(pin,r.first.k,false,.714)
   else{star(pin,gold,0,0,0,.348);merge(pin)}
   animate.push(t=>{pin.position.y=vGround(q,r)+1+.133*Math.sin(t*1.265+q.i);pin.rotation.y=.852*t})
 }
 return {q,root,slab,body,animate,dispose:()=>discard(root)}
}
const flashes=[0xf15324,0xff890d,0xffd143,0xffeda5].map(color=>new T.MeshBasicMaterial({color}))
function rainJar(p){
 const b=group(p)
 cyl(b,0x315f84,0,0,0,.306,.416,.219,10)
 for(const [y,r] of [[.204,.319],[-.171,.241]])cyl(b,brass,0,y,0,r,.043,r,10)
 cyl(b,0x8bdff3,0,.23,0,.289,.021,.29,10)
 for(const s of [-1,1])ball(b,cream,s*.277,.081,0,.07,.078,.078)
 ring(b,wood,0,.211,0,.269,.018)
 merge(b)
 return b
}
function pour(root,row,compact,anim){
 const sides=[]
 const ids=row.actors.length?row.actors.slice(0,2):[null,null]
 for(const [i,id] of ids.entries()){
   const s=i===0?-1:1,u=compact?.858:.973,reach=compact?1.467:1.806
   const x=s*reach,z=compact?1.809:2.316
   const body=group(root)
   body.scale.setScalar(u)
   const a=id===null?null:doll(id,row.look||'moon')
   if(a){
     body.add(a.root)
   }else{
     cyl(body,wood,0,.521,0,.079,1.042,.123)
     cyl(body,brass,0,1.04,0,.173,.16,.167)
   }
   const jar=rainJar(body)
   const start=.387+i*.271
   sides.push([x*.81,z*.74,start,u])
   anim.push(t=>{
      const approach=a?smooth(start,start+1.76,t):1
      const retire=a?smooth(5.812,7.537,t):0
      body.visible=t>=start||!a
      const f=approach*(1-retire*.59)
      body.position.set(mix(s*.328,x,f),.049+(a?0:.059),mix(3.913,z,f))
      body.rotation.y=pi-s*(.214+f*.436)
      const lift=smooth(start+1.54,start+2.186,t)*(1-smooth(4.5,4.942,t))
      const tip=smooth(start+1.952,start+2.435,t)*(1-smooth(4.079,4.382,t))
      jar.position.set(0,(a?.605:1.29)+.532*lift,a?.556+.225*lift:.096)
      jar.rotation.x=-.035+1.483*tip
      if(a){
        pose(a,t,approach<.972||retire>.029,'help')
        a.rig.rotation.x=.185*tip
        for(const arm of a.arms)arm.rotation.x=-.86-lift*1.102
      }
   })
 }
 return sides
}
function fire(groupRoot,dims,anim,row){
 const taps=pour(groupRoot,row,dims<1,anim)
 const flame=group(groupRoot)
 const rng=dice(951)
 const warm=new T.PointLight(0xff671d,1.48,dims*7)
 warm.position.set(0,1.764,2.475)
 flame.add(warm)
 const strokes=[],soot=[],drops=[]
 for(let i=0;i<12;i++){
    const a=tau*i/12,x=Math.cos(a)*1.592,z=Math.sin(a)*1.229-.225
    const p=group(flame,x,.33+rng()*.905,z,a)
    ball(p,flashes[0],0,.543,0,.425,.793,.411)
    ball(p,flashes[1],0,.866,.023,.34,.715,.437)
    ball(p,flashes[2],.018,.407,.041,.371,.687,.444)
    ball(p,flashes[3],0,.256,.123,.216,.441,.341)
    cyl(p,flashes[1],.016,1.599,0,.01,1.27,.312).rotation.z=.242
    merge(p)
    strokes.push({p,i:i*27.67,y:p.position.y})
 }
 for(let i=0;i<18;i++){
    const a=stone(flame,[0x665563,0x837180,0xbda29b,0xead0ac][i%4],0,0,0,.131)
    soot.push({a,angle:i*7.393,j:rng()})
 }
 for(let i=0;i<39;i++){
    const a=ball(flame,i%3?0x73cded:0xe0fcff,0,0,0,.071)
    drops.push({a,j:rng(),side:i%taps.length,k:(rng()-.5)*.611})
 }
 anim.push(t=>{
    flame.visible=t>.62&&t<6.1
    if(!flame.visible)return
    const a=smooth(.62,1.555,t)*(1-smooth(2.642,4.2,t))
    warm.intensity=(2.286+.54*Math.sin(t*12))*a
    for(const {p,i,y} of strokes){
       const u=clamp(t-3)
       p.position.y=y*(1-u*.74)
       p.scale.set(a,a*(.767+.226*Math.sin(i+7*t)+.241*Math.cos(i*1.13+t*3.411))*(1+.744*Math.sin(u*pi)),a)
       p.rotation.z=.282*Math.sin(i+t*6)
    }
    for(const {a:p,angle,j} of soot){
       const u=(j+t*.529)%1
       const x=clamp((t-.57)/1.229)*(1-smooth(3.7,5.96,t))
       p.position.set(1.065*Math.cos(angle)+1.02*u,1.32+3.642*u,.841*Math.sin(angle)-.434*u)
       p.scale.setScalar(x*(.269+.337*j)*Math.sin(pi*u))
    }
    for(const {a:p,j,side,k} of drops){
       const [x,z,start,u]=taps[side]
       const f=(j+t*1.326)%1
       const depart=t-f/1.326
       const travel=mix(u*(row.actors.length?1.21:1.915),.491,f)
       p.position.set(mix(x,k,f)+k*f,travel+(6.428+2*k)*f*(1-f),mix(z,-.348+k,f))
       p.scale.setScalar(.119*Math.sin(pi*f)*smooth(start+1.862,start+2.352,depart)*(1-smooth(3.847,4.272,depart)))
    }
 })
}
function shards(parent,row,r,animate){
 const root=group(parent),rng=dice(row.id+2837)
 const parts=[],loss=row.type==='breakage',type=row.damage
 const snow=type==='frost',gust=type==='gust',wet=type==='wash'
 for(let i=0;i<(loss?30:22);i++){
    const a=tau*rng(),v=.458+rng()*.585,x=Math.cos(a)*v,z=Math.sin(a)*v
    const p=group(root)
    if(loss){
       if(snow||wet)ball(p,snow?0xf7fbff:0x6bc6ea,0,0,0,.123+.275*rng(),snow?.289:.132,.206)
       else if(type==='blaze')stone(p,i%2?0x592d28:0xd9642d,0,0,0,.234,.153,.195)
       else box(p,i%2?tone(r)[0]:tone(r)[1],0,0,0,.413,.129,.446)
    }else{
       if(i%4===0)star(p,cream,0,0,0,.137)
       else box(p,[gold,sea,red][i%3],0,0,0,.093,.188,.043)
    }
    parts.push({p,x,z,t:rng(),v:rng()})
 }
 animate.push(t=>{
   for(const {p,x,z,t:i,v} of parts){
      const f=(t-(loss?snow?1.128:2.092:.54)-i*.626)/(1.147+v*1.149)
      p.visible=f>0&&f<1
      if(!p.visible)continue
      const d=f*4.266+(loss?.36:0),u=loss?0:1.67
      const y=snow?5.727*(1-f*f):wet?(.39+Math.sin(pi*f)*.726):loss?2.393+f*1.77*v-3.94*f*f:
        .685+f*12.787-10.82*f*f
      p.position.set(gust?x+f*4.349:(d+u)*x,y,z*(d+u))
      p.rotation.set(v+f*6,1.649*i,6.541*f)
      p.scale.setScalar(smooth(0,.157,f)*(1-smooth(.71,1,f)))
   }
 })
}
function apparition(g,q,r,row,animate){
 const d=row.source||r.first
 if(!d&&row.phase!==1)return
 const first=group(g)
 const drift=group(first)
 const k=d?.k
 const carrier=group(first)
 const fly=d?.carrier?vehicle(carrier,d.carrier):null
 carrier.scale.setScalar(.755)
 if(k)relic(drift,k,false,.627)
 else{star(drift,gold,0,0,0,.376);ring(drift,cream,0,0,0,.559)}
 const arrival=row.type==='shoreUp'
 animate.push(t=>{
    const u=smooth(0,1.85,t)
    first.visible=arrival||t<2.147
    carrier.visible=t<3.2&&!!fly
    if(carrier.visible){
       fly(t)
       carrier.position.set(2.4-1.876*t,3.682+.168*Math.sin(t*4),1.415)
       carrier.rotation.y=-.611
    }
    drift.scale.setScalar(arrival?1:1-smooth(1,1.877,t))
    drift.rotation.y=.618*t
    drift.position.set(mix(1.634,0,u),mix(3.271,arrival?1.16:1.99,u)+.144*Math.sin(t*3),1.71-u*(arrival?1.71:.08))
 })
}
function draft(p,r,row,animate){
 // The model on the drafting plinth is built with the very same
 // dimensions as the future house. It never changes the real terrain.
 const plinth=group(p)
 cyl(plinth,navy,0,-.211,0,1.325,.222,1.244,28)
 cyl(plinth,cream,0,-.064,0,1.262,.102,1.319,28)
 ring(plinth,brass,0,-.056,0,1.315,.043,true,32)
 for(let i=0;i<22;i++){
    const z=group(plinth,0,0,0,tau*i/22)
    box(z,i%3?sea:brass,0,0,1.104,.035,.035,i%3?.083:.189)
 }
 const t=group(plinth)
 t.scale.setScalar(.49)
 const sketch={...r,phase:6,damage:null,fixes:[],bundle:null}
 if(r.common)landmark(t,sketch,animate)
 else roofline(t,sketch,animate)
 merge(plinth,{back:true})
 const pieces=[]
 for(const m of [r.first,row.source||row.idea&&{k:row.idea}]){
    if(m?.k)pieces.push(relic(p,m.k,false,.589))
 }
 animate.push(t=>{
    const k=smooth(.55,1.64,t)
    const y=.852+.123*Math.cos(t*1.937)
    plinth.position.y=y
    plinth.rotation.y=.332*Math.sin(t*.708)-.213
    plinth.scale.setScalar(Math.max(.001,k))
    for(let i=0;i<pieces.length;i++){
       const d=pieces[i]
       d.position.set((i===0?-1:1)*(.482+1.299*k),y+.251+.205*Math.sin(i+t*1.63),.235)
       d.rotation.y=t*1.719
    }
 })
}
function counter(root,q,row,run,scale){
 const table=group(root,0,q.y+.041,2.217*q.size+.461,.08)
 table.scale.setScalar(scale)
 const [c,d]=tone(row)
 cyl(table,wood,0,.339,0,.116,.628,.166,10)
 cyl(table,c,0,.118,0,.28,.122,.462,18)
 cyl(table,brass,0,.639,0,.599,.135,.557,24)
 cyl(table,d,0,.718,0,.649,.095,.64,24)
 ring(table,cream,0,.771,0,.506,.017,true)
 if(row.style==='frog')lilyBowl(table,0,.769,0,1.29)
 else if(row.field==='sky'){
    const disc=cyl(table,navy,0,1.089,0,.389,.087,.389,16)
    disc.rotation.x=pi*.437
    star(table,gold,0,1.103,.076,.188)
 }else if(row.field==='maker'){
    pinion(table,0,1.086,.051,.268)
 }else if(row.field==='botany')flower(table,0,.763,0,0xff916d,1.34)
 else bread(table,0,.786,0,.837)
 merge(table)
 const steam=row.style==='frog'?Array.from({length:6},()=>ball(table,cream,0,0,0,.058)):[]
 run.push(t=>{
    const a=smooth(1.137,1.85,t)
    table.scale.setScalar(Math.max(.0001,scale*a*(1+.056*Math.sin(a*pi))))
    table.visible=a>.01
    for(const [j,n] of steam.entries()){
       const h=(j/6+.439*t)%1
       n.position.set(.14*Math.sin(4*h+7*j+t),1.183+.601*h,.097*Math.cos(t*1.339+j*4))
       n.scale.setScalar(.051*Math.sin(pi*h))
    }
 })
}
function players(root,q,row,run){
 const scale=q.size===1?.958:.679
 if(row.type==='hospitality')counter(root,q,row,run,scale)
 for(const [i,id] of row.actors.slice(0,2).entries()){
   const a=doll(id,row.look||'moon')
   const s=i===1?1:-1
   root.add(a.root)
   const share=['openLot','hospitality','mended','commonsOpen','shoreHarvest'].includes(row.type)
   const x=(share?1.18:1.483)*s*(q.size===1?1:.736)
   const z=(share?2.217:2.094)*q.size+.298
   a.root.scale.setScalar(scale)
   a.root.rotation.y=-s*(row.type==='hospitality'?1.158:share?.537:1.87)
   const hand=group(a.arms[1])
   if(!share){
     cyl(hand,wood,.01,-.278,.288,.044,.585)
     box(hand,navy,0,.037,.281,.356,.144,.174)
     if(i===1&&row.borrow){
         const stock=siteType(banks[row.borrow.k].area),bale=group(a.rig,0,.734,-.419,.063)
         if(stock==='garden'||stock==='vane'){
            for(let j=0;j<5;j++)ring(bale,j%2?0xffd46c:stock==='garden'?0x569c42:wood,0,.076,-.047*j,.344,.055)
            for(const x of [-1,1])box(bale,cream,x*.348,.074,-.103,.101,.108,.355)
            if(stock==='garden')for(const x of [-1,1])
              ball(bale,x>0?0xa4cb43:0x339562,x*.119,.412,-.21,.18,.085,.056).rotation.z=x*.47
         }else{
            for(let j=0;j<3;j++)box(bale,stock==='well'?0xe4764a:0x76acce,0,-.123+j*.163,-.131,.668,.148,.301)
            for(const x of [-1,1])box(bale,cream,x*.174,.041,-.13,.061,.494,.336)
         }
         merge(bale)
      }
      merge(hand)
   }
    if(row.phase===2){
       // Start on the old bank and only tread upon completed boards.
       const u=s*(q.size===1?.492:.323)
       run.push(t=>{
         const start=1.195+i*.407
         const v=smooth(start,start+3.85,t)
         const d=mix(q.len,bridgeStart(q),v)
         const step=smooth(start+3.78,start+4.316,t)
         const y=deckAt(q,u,d,bareFloor)
         a.root.position.set(mix(u,x,step),mix(y,q.y,step)+.033,mix(d,z,step))
         a.root.rotation.y=mix(pi+s*.11,pi+s*1.374,step)
         pose(a,t,t>start&&step<1,'make')
         if(step>=1)a.arms[1].rotation.x=-.91-.466*Math.sin(t*5.13+i)
       })
       continue
    }
    run.push(t=>{
       const by=smooth(.17,1.393,t)
      a.root.position.set(x*by,q.y+.039,z+(1-by)*1.413)
      pose(a,t,t<1.44,share?'talk':'make')
      if(!share)a.arms[1].rotation.x=-.899-.553*Math.sin(t*4.396+id)
   })
 }
}
function story(scene,r,row,reduce){
 const b=block(scene,r,true),{root,slab,body,animate,q}=b
 const local=group(root,0,vGround(q,r),0)
 local.scale.setScalar(q.size===1?1:.793)
 if(row.turtle){
    journey(b,row)
 }else if(row.type==='shoreUp'){
   apparition(local,q,r,row,animate)
   animate.push(t=>{slab.position.y=-1.86*(1-smooth(.222,1.865,t))})
 }else if(row.type==='breakage'){
   const before=dwelling(root,q,{...r,damage:null},animate)
   const slide=row.damage==='gust'
   const snow=row.damage==='frost'
   apparition(local,q,r,row,animate)
   if(row.damage==='blaze')fire(local,q.size,animate,row)
   shards(local,row,r,animate)
   animate.push(t=>{
     const v=smooth(snow?1.794:2.044,snow?2.967:3.166,t)
     body.visible=v>.317
     before.visible=v<1
     before.position.y=q.y-v*sectionHeight(q)*4.824
     before.rotation.z=(-.07+v*(slide?-.38:.334))*v+.017*Math.sin(t*12)*smooth(.791,1.6,t)
   })
 }else if(row.type==='draftHouse'||row.type==='drawCommon'){
   draft(local,r,row,animate)
 }else{
   players(root,q,row,animate)
   if(row.type!=='hospitality'&&row.type!=='shoreHarvest'){
     const old=row.type==='mending'||row.type==='mended'?
        {...r,damage:{type:row.peril,left:(row.breakage||0)+1},fixes:r.fixes.filter(q=>q!==row.peril)}:
        {...r,phase:row.phase-1}
     const before=dwelling(root,q,old,animate)
     animate.push(t=>{
        const u=smooth(1.16,2.169,t)
        before.visible=u<.786
        body.visible=u>.392
        body.position.y=q.y+.61*Math.sin(pi*u)*(1-u)
     })
     if(['mended','openLot','commonsOpen'].includes(row.type))shards(local,row,r,animate)
   }
 }
 const fill=new T.PointLight(0xffdd9e,1.164,8.648)
 fill.position.set(-1.933,q.y+3.711,3.251);root.add(fill)
 b.still=row.turtle?2.981:6.61
 b.time=reduce?b.still:0
 for(const f of animate)f(b.time)
 return b
}
function camera(q,r,w,h,pan=false){
 const size=clamp(.836*h/w,1,2.33)
 const compact=q.k==='crook'
 if(r.phase===0)return {x:q.x+q.sn*4.2,z:q.z+q.cs*4.2,y:1.08,pitch:.65,yaw:q.yaw+1.183,dist:20.331*size}
 const wide=pan||r.phase===2
 const [span,y,pitch]=wide?[compact?11.87:24.41,compact?1.433:1.769,.654]:
    r.phase===1?[compact?8.331:12.773,.593,.487]:
    r.damage?[compact?8.321:11.217,1.581,.488]:[compact?9.482:r.common?12.301:r.field==='maker'||r.field==='sky'?11.214:10.634,
     r.phase<=4?1.611:r.common?2.352:r.field==='maker'||r.field==='sky'?2.31:1.942,compact?.358:.288]
 const u=wide?q.len*.37:compact?.501:.29
 return {x:q.x+q.sn*u,z:q.z+q.cs*u,y:vGround(q,r)+y*sectionHeight(q)-(wide?0:r.phase>=2?(compact?.329:r.common?.643:.369):.1),pitch,yaw:q.yaw+(pan?1.012:compact?-.364:wide?.672:.424),dist:span*size}
}
const viewKey=r=>[r.phase,r.common,r.bundle,r.field,r.who,r.style,r.damage?.type,r.damage?.left,r.fixes.join('_'),r.first?.k,r.turtle?.depart].join('/')
export function waterfront(scene){
 const buildings=new Map()
 let play,world,elapsed=0,voyage
 function close(){
   if(!play)return
   buildings.get(play.q.k)?.root&&(buildings.get(play.q.k).root.visible=true)
   play.dispose()
   play=null
 }
 function sync(w){
    world=w
    if(surveyGround(w,bareFloor))refreshPaths()
    const t=w.estates?.passage
    if(voyage&&(!t||t.depart!==voyage.t.depart||t.from!==voyage.t.from||t.to!==voyage.t.to)){
       discard(voyage.root)
       voyage=null
    }
    if(t){
       if(!voyage){
          const root=group(scene)
          voyage={root,t,path:course(t),swim:oceanTraveller(root,t)}
       }
       const v=voyage
       v.progress=sailed(t,w.tick)
       v.pose=v.path.sample(v.progress)
    }
    const all=w.estates?.lands||{}
    for(const [k,b] of buildings)if(!all[k]||viewKey(all[k])!==b.key){b.dispose();buildings.delete(k)}
    for(const r of Object.values(all)){
       if(buildings.has(r.k))continue
       const g=block(scene,r)
       if(play?.q.k===r.k)g.root.visible=false
       buildings.set(r.k,{...g,key:viewKey(r)})
    }
    if(play&&!shoreAt(w,play.q.k))close()
 }
 function start(key,w,h,reduce){
   close()
   const {q,row,snapshot:r}=memoryFor(world,key)
   if(!q||!r)return
   if(row){
      play=story(scene,r,row,reduce)
      const current=buildings.get(q.k)
              if(current)current.root.visible=false
   }
   return shot(key,w,h)
 }
 function update(dt,hidden,reduced){
   elapsed+=dt
   for(const g of buildings.values())if(g.root.visible)for(const f of g.animate)f(reduced?0:elapsed)
   if(voyage){
       const v=voyage
       v.root.visible=!hidden&&!play
       if(v.root.visible){
          const shift=reduced?0:Math.sin(elapsed*.215)*.831/v.path.length
          const point=v.path.sample(Math.max(0,v.progress+shift))
          v.swim(reduced?1.58:elapsed,point.x,point.z,point.yaw)
       }
    }
    if(play){
       play.root.visible=!hidden
      play.time=reduced?play.still:play.time+dt
      if(!hidden)for(const f of play.animate)f(play.time)
   }
 }
 function hit(ray){
   if(voyage?.root.visible&&ray.ray.distanceToPoint(voyage.root.position)<3.691&&ray.intersectObject(voyage.root,true).length)return voyage.t.from
   let first,distance=Infinity
   for(const b of buildings.values()){
     const {q,body,root}=b
     if(!root.visible)continue
     const y=vGround(q,world.estates.lands[q.k])+1.47
     const center=V(q.x,y,q.z)
     if(ray.ray.distanceToPoint(center)>3.8)continue
     const mesh=body.children.length?body:b.slab
     const m=ray.intersectObject(mesh,true)[0]
     if(m&&m.distance<distance){first=q.k;distance=m.distance}
   }
   return first
 }
 function shot(key,w,h){
    const {q,row,snapshot:r}=memoryFor(world,key)
    if(voyage&&key===voyage.t.from+'.sail'){
       const {x,z,yaw}=voyage.pose
       const turns=[-1,1].map(dir=>{
          const a=yaw+dir*.842
          const u=x+Math.sin(a)*8
          const v=z+Math.cos(a)*8
          return {a,h:bareFloor(u,v),far:Math.hypot(u,v)}
       }).sort((a,b)=>b.far-a.far+20*(a.h-b.h))
       return {x,z,y:1.069,yaw:turns[0].a,dist:10.196*clamp(.82*h/w,1,2.091),pitch:.305}
    }
    if(q&&r&&row?.turtle){
       const run=row.type==='driftOff',u=run?.651:-.361
       const k=clamp(.81*h/w,1,2.092)
       return {x:q.x+q.cs*u+q.sn*.533,z:q.z-q.sn*u+q.cs*.533,y:1.714,yaw:q.yaw+(run?-.119:.978),dist:(run?13.967:14.994)*k,pitch:.295}
    }
    return q&&r?camera(q,r,w,h,String(key).endsWith('.pan')):null
 }
 return {sync,start,close,camera:shot,hit,update,get acting(){return !!play}}
}
