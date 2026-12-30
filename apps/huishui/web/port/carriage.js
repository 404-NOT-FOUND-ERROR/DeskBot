import {coach,steelRails} from './windcoach.js'
import {commuters} from './commuters.js'
import {publicInk} from './railprint.js'
import {T,pi,smooth,mesh,canvasTexture,group,cyl,box,ball,ring,rod,bar,star,merge,cream,wood,brass,gold,navy,sea,red,dark,ao} from './form.js'
import {circuit,railLength} from './ranges.js'
import {stopNames,stopsAt,service,pedestrian} from './tramline.js'
import {floor} from './map.js'
import {lamp,clock,occlude,pad,bunting,focus} from './outdoors.js'

const railY=2.359
// Pedestrians use the actual level crossing. The passengers live in commuters.js.
export function traveller(p,tone,ears,c=cream){
 const g=group(p),clothes=group(g)
 ball(clothes,tone,0,.398,0,.271,.292,.231,9)
 ball(clothes,c,0,.756,.026,.357,.314,.32,11)
 for(let a of [-1,1]){
   ball(clothes,c,a*.186,1.032,0,.105,ears?.287:.123,.087,8).rotation.z=-a*.189
   ball(clothes,0xffb599,a*.186,1.035,.06,.065,ears?.207:.064,.038,7).rotation.z=-a*.189
   ball(clothes,dark,a*.118,.774,.321,.033,.051,.028,7)
   ball(clothes,0xffab91,a*.19,.697,.286,.046,.025,.016,6)
   ball(clothes,c,a*.25,.43,.064,.077,.089,.09,6)
 }
 ball(clothes,0x925445,0,.705,.342,.033,.026,.017,7)
 ring(clothes,gold,0,.552,0,.241,.053,true,14)
 cyl(clothes,tone,0,1.015,0,.217,.16,.293,10)
 cyl(clothes,tone,0,.977,.145,.226,.04,.267,10)
 ball(clothes,brass,0,1.118,0,.068)
 merge(clothes)
 const feet=[-1,1].map(a=>ball(g,dark,.123*a,.09,.056,.099,.108,.141,7))
 return {g,walk(d,walk){
  const phase=d*7.871
  clothes.position.y=walk?.053*Math.abs(Math.cos(phase)):0
  for(let i=0;i<2;i++){
    const u=walk?(i===1?-1:1)*Math.sin(phase):0
    feet[i].position.z=.056+.146*u;feet[i].position.y=.096+.077*Math.max(0,u)
  }
 }}
}
function stopBoard(g,j,c){
 const tex=canvasTexture(768,168,(p,w,h)=>{
    p.fillStyle='#133852';p.fillRect(0,0,w,h)
    p.lineWidth=5;p.strokeStyle='#ffe6a3';p.strokeRect(7,7,w-14,h-14)
    p.fillStyle='#ffd56b';p.beginPath();p.arc(88,84,48,0,2*pi);p.fill()
    p.fillStyle='#113b53';p.font='bold 72px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(j+1,88,89)
    p.font='bold 89px "Microsoft YaHei","PingFang SC",sans-serif'
    p.fillStyle='#fff2c4';p.fillText(stopNames[j],442,91)
 })
 const board=group(g,-2.654,1.536,0,pi/2)
 box(board,c,0,0,0,2.267,.565,.132)
 const ink=mesh(board,new T.PlaneGeometry(2.16,.473),new T.MeshBasicMaterial({map:tex}),0,0,.072)
 ink.castShadow=false
 for(let i=0;i<4;i++){
   const pin=group(board,.461*(i-1.5),-.471,0)
   cyl(pin,i===j?red:brass,0,0,.072,i===j?.089:.057,.078,undefined,14).rotation.x=pi/2
   if(i===j)ring(pin,cream,0,0,.115,.067,.015,false,17)
 }
 box(board,cream,0,-.471,.03,1.735,.032,.045)
}
function transitStation(p,f){
 const g=group(p),clocks=[],shelters=[]
 for(const [j,s]of stopsAt.entries()){
   const [x,z,a]=circuit(s)
   const station=group(p,x,railY,z,a+pi),floorway=group(p,x,railY,z,a+pi)
   const c=[sea,red,0x517856,0x3b5799][j]
   const A=(u,v)=>[x-u*Math.cos(a)-v*Math.sin(a),z-v*Math.cos(a)+u*Math.sin(a)]
   // Wide steps are kept clear around a pair of columns.
   box(floorway,0xae7656,-2.19,-.437,0,2.388,1.033,4.779)
   box(floorway,0xf2d29a,-2.184,.117,0,2.224,.113,4.767)
   box(floorway,gold,-1.265,.176,0,.084,.035,4.493)
   for(let s of [-1,1]){
     box(station,c,-2.911,1.239,1.89*s,.144,2.529,.147)
     pad(...A(-2.911,1.89*s),.361)
     bar(station,wood,[-2.95,1.87,1.89*s],[-1.991,2.541,1.89*s],.111)
   }
   // Keep the curb and its paint when the canopy recedes.
   for(let t=-5;t<=5;t++)box(floorway,cream,-1.429,.18,t*.397,.084,.019,.169)
   merge(floorway)
   const roof=group(station,-2.307,2.59,0)
   roof.rotation.z=.139
   box(roof,cream,0,0,0,2.063,.102,4.649)
   for(let i=0;i<15;i++)box(roof,i%2===1?c:i%4?cream:c,0,.056,-2.18+i*.31,2.158,.15,.313)
   for(let i=0;i<8;i++)box(roof,c,.981,-.127,-2.18+i*.62,.149,.256,.306)
   box(station,wood,-2.849,.911,0,.105,1.604,3.828)
   stopBoard(station,j,c)
   for(let n=0;n<4;n++)box(station,0xbd7750,-2.793+.119*n,.555,0,.103,.094,3.628)
   for(let s of [-1,1]){
     box(station,c,-2.608,.381,s*1.508,.341,.339,.121)
     box(station,brass,-2.608,.648,s*1.508,.339,.051,.085)
   }
   for(let j=-3;j<=3;j++)pad(...A(-2.767,j*.585),.514)
   const sign=group(station,-1.348,2.596,0,pi/2)
   clocks.push(clock(sign,0,0,0,.423,navy,true))
   merge(station)
   station.userData.railCanopy=true
   const [u,v]=A(-2.231,0)
   shelters.push({station,x:u,z:v})
   occlude(f,station,2.832,1.412,...A(-2.231,0))
   if(!j)focus(f,'station',station,1.479,1.681)
 }
 for(let i=0;i<4;i++){
  const s=i*railLength/4,[x,z,a]=circuit(s)
  const o=group(g,x,railY,z,a)
  for(let m of [-1,1]){
    const k=m*2.194,b=m*2.725
    box(o,navy,k,.916,b,.111,1.951,.111)
    box(o,cream,k,1.519,b,.117,.597,.116)
    const board=group(o,k,1.989,b,pi/2)
    for(let d of [-1,1])box(board,d>0?red:cream,0,0,d*.052,.137,1.18,.056).rotation.z=d*.78
    pad(x+k*Math.cos(a)+b*Math.sin(a),z+b*Math.cos(a)-k*Math.sin(a),.364)
  }
 }
 for(let j=0;j<20;j++){
   const s=j*railLength/20
   if(j%5===0||j%5===4)continue
   const [x,z]=circuit(s,2.263)
   lamp(g,f,x,floor(x,z),z,sea,1.086);pad(x,z,.402)
 }
 // A weather vane under a tooth-edged canopy at the north terminus.
 const house=group(p,-54.648,floor(-54.648,31.412),31.412,.119)
 box(house,0xb96043,0,1.043,0,3.458,3.217,2.467)
 box(house,0xffe8b6,0,1.32,1.186,3.361,2.273,.199)
 for(let i=-1;i<=1;i++){
    box(house,wood,i*1.046,1.28,1.336,.941,i?1.37:2.089,.139)
    box(house,i?f.glass:sea,i*1.046,1.29,1.431,.741,i?1.216:1.837,.07)
    if(i)box(house,wood,i*1.046,1.287,1.479,.066,1.242,.072)
 }
 cyl(house,sea,0,3.334,0,.606,1.764,2.871,4).rotation.y=pi/4
 cyl(house,gold,0,2.513,0,2.816,.091,2.978,4).rotation.y=pi/4
 cyl(house,cream,0,4.052,0,.642,.946,.668,8)
 cyl(house,sea,0,4.886,0,.039,1.058,.856,8)
 ball(house,brass,0,5.426,0,.12)
 clocks.push(clock(house,0,3.041,1.62,.575,navy,true))
 bunting(house,[-1.904,2.452,1.972],[1.904,2.452,1.972],.379,7)
 merge(house);occlude(f,house,5.507,2.27)
 for(let i=-1;i<=1;i++)for(let j of [0,1])pad(-54.648+i*1.181,30.741+j*1.248,.985)
 merge(g)
 return {clocks,shelters,posts:g}
}
export function depot(f){
 const p=f.country.plain.g
 const {clocks,shelters,posts}=transitStation(p,f)
 steelRails(p)
 const c=[red,sea,brass,0x6b629a]
 const walkers=c.map((k,i)=>traveller(p,k,i%2))
 const cars=[coach(p,f,0),coach(p,f,1)],crowd=commuters(p)
 const group1=group(p),signals=[]
 for(let i=0;i<4;i++){
    const [x,z,y]=circuit(i*railLength/4)
    const m=group(group1,x,railY,z,y)
    const lights=[]
    for(let s of [-1,1])lights.push(ball(m,f.glass,s*2.194,1.371,s*2.725,.123,.127,.16,7))
    signals.push(lights)
 }
 const active=new T.MeshBasicMaterial({color:0xff3610})
 const draw=(line,w)=>{
    const night=f.sky?.material.uniforms.night.value||0
    for(const c of line.trams)cars[c.id].update(c,night)
    crowd.draw(line,cars,night)
    if(w)for(const clock of clocks)clock(w)
    for(let i=0;i<4;i++){
       const p=walkers[i],q=pedestrian(line.post[i])
       p.g.position.set(q.x,floor(q.x,q.z)+.016,q.z);p.g.rotation.y=q.yaw
       p.walk(q.step,q.walking)
       for(const b of signals[i])b.material=line.lights[i]?active:f.glass
    }
 }
 draw(service())
 // Only the roof and uprights can sit between a viewer and the door.
 // Keep ground and passengers in place, including the slow approach.
 function frame(sight,loc,dir){
    const len=Math.hypot(dir.x,dir.z)||1
    for(const {station,x,z} of shelters){
      const u=x-loc.x,v=z-loc.z,depth=(u*dir.x+v*dir.z)/len
      const side=Math.abs(u*dir.z-v*dir.x)/len
      const k=smooth(-.88,.85,depth)*smooth(loc.dist*len+3.96,loc.dist*len+2.31,depth)*smooth(5.59,2.976,side)
      sight.curtain(station,loc.dist-depth,k)
    }
    sight.add(posts,.1);sight.add(group1,.1)
 }
 function sync(w){
   const ink=publicInk(w)
   for(const c of cars)c.print(ink)
 }
 return {draw,cars,crowd,frame,sync}
}
