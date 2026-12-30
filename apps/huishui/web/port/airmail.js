// Couriers appear in the street until someone actually picks the object up.
// The theatre above the same roof reads snapshots; replay is never a pickup.
import {storedLetter} from './omens.js'
import {T,V,pi,group,cyl,ring,merge,box,rod,ball,clear,star,cream,brass,gold,sea,navy,mix,smooth,clamp} from './form.js'
import {sites} from './fieldwalk.js'
import {floor} from './map.js'
import {doll,pose} from './folk.js'
import {relic,vehicle,envelope} from './relics.js'
function erase(g){
 if(!g)return
 g.removeFromParent?.()
 if(g.parent)g.parent.remove(g)
 g.traverse(n=>{if(n.isSprite)n.material.dispose()})
 clear(g)
}
function spot(place,n=0){
 const [x,z,a,,d,h]=sites[place]??sites.post
 const s=Math.sin(a),c=Math.cos(a)
 const height=floor(x,z)+Math.max(2.13,h||0)
 return [x+s*(d+.37)+c*n,height,z+c*(d+.37)-s*n,a]
}
function platform(p,r=1.8){
 const g=group(p)
 cyl(g,navy,0,-.26,0,r,.335,r-.244,48)
 cyl(g,sea,0,-.123,0,r+.036,.137,r,48)
 ring(g,gold,0,-.139,0,r+.039,.039,true,52)
 cyl(g,cream,0,-.047,0,r-.042,.094,r,48)
 ring(g,brass,0,.002,0,r-.158,.023,true,48)
 for(const a of [-.927,-.48,0,.48,.927]){
   const h=group(g,0,0,0,a)
   star(h,gold,0,-.273,r-.098,.081)
 }
 merge(g)
}
// A letter that ran out of time has no completed prop. The lid turns on
// the rear hinge after the trinket is completely below the lip of the box.
function retired(root){
 const chest=group(root,0,.457,.17),lid=group(chest,0,.615,-.414)
 const walnut=0x844b36,edge=0x482e2b,ink=0x17565c
 for(const s of [-1,1]){
   box(chest,walnut,.569*s,.29,0,.064,.592,.844)
   box(chest,ink,0,.29,.397*s,1.101,.598,.06)
   for(const x of [-.454,.454]){
     box(chest,brass,x,.306,s*.428,.058,.597,.036)
     for(const y of [.132,.439])ball(chest,gold,x,y,s*.449,.018)
   }
   box(chest,edge,0,.566,s*.396,1.219,.059,.077)
   box(chest,brass,.561*s,.31,0,.084,.097,.292)
   box(lid,brass,.445*s,.067,.405,.067,.111,.866)
 }
 box(lid,walnut,0,.056,.415,1.237,.096,.886)
 box(lid,gold,0,.022,.872,.199,.148,.041)
 box(chest,brass,0,.452,.434,.286,.184,.036)
 ball(chest,edge,0,.45,.456,.035,.045,.019)
 rod(chest,gold,[-.65,.613,-.414],[.65,.613,-.414],.038)
 merge(lid);return lid
}
function vignette(parent,d,i){
 const q=d.route[i],start=q.kind==='waiting',done=q.kind==='made',pair=q.kind==='shared'
 const [x,y,z,a]=spot(q.place)
 const root=group(parent,x,y+2.83,z,a)
 const fill=new T.PointLight(0xffe0ab,1.28,6.5)
 fill.position.set(-1.34,3,2.11);root.add(fill)
 const radius=pair?2.02:1.823
 platform(root,radius)
 const arch=group(root)
 ring(arch,brass,0,1.001,-.698,radius*.92,.048,false,62)
 ring(arch,gold,0,1.001,-.696,radius*.963,.023,false,62)
 for(let i=0;i<13;i++){
    const t=(i-6)*pi/10
    star(arch,i%2?cream:gold,(radius*.94)*Math.sin(t),1.001+radius*.94*Math.cos(t),-.684,i===6?.141:.067)
 }
 const belt=group(arch,0,.12,.076)
 cyl(belt,0x834639,0,.1,0,.496,.418,.51,24)
 cyl(belt,gold,0,.317,0,.545,.079,.528,24)
 cylinderLetter(belt)
 merge(arch)
 const movers=[]
 const away=q.kind==='gone',boxLid=away&&d.find?retired(root):null
 if(!start){
    const actors=pair?[d.find.who,q.who]:[boxLid?d.holder:q.who]
    for(const [j,id] of actors.entries()){
      if(!Number.isInteger(id))continue
      const player=doll(id,q.look||'moon'),s=j===1?1:-1
      player.root.position.set(s*(pair?1.132:1.02),.045,-.043)
      player.root.scale.setScalar(.926)
      player.root.rotation.y=-s*.732
      root.add(player.root)
      movers.push(t=>pose(player,t,false,done?'make':pair?'deliver':'talk'))
    }
 }
 const arm=group(root,start?-.288:1.04,start?1.644:1.331,-.099)
 const run=vehicle(arm,d.carrier)
 arm.scale.setScalar(start?.88:pair?0:.51)
 if(pair||boxLid)arm.visible=false
 const gift=group(root)
 const model=relic(gift,d.k,done,done?.935:.823)
 if(model.userData.sample)movers.push(model.userData.sample)
 const dots=Array.from({length:15},(_,i)=>star(root,i%2?gold:cream,0,0,0,[.03,.073,.046][i%3]))
 return {root,cam:{x,z,y:y+4.07,yaw:a,pitch:.189},animate(t){
   run(t)
   for(const move of movers)move(t)
   const fly=smooth(.04,2.09,t)
   arm.position.x=start?mix(-1.49,-.782,fly)+Math.cos(t*1.758)*.108:1.091
   arm.position.y=(start?mix(1.925,1.643,fly):1.451)+Math.cos(t*2.59)*.082
   arm.rotation.z=.096*Math.sin(t*2.289)
   arm.rotation.y=.319*Math.sin(t*1.387)
   const fall=smooth(1.167,2.395,t)
   gift.position.set(start?mix(-.179,.736,fall):.002,(start?mix(1.653,1.021,fall):1.109)+.07*Math.sin(t*3.12),.35)
   gift.scale.setScalar(start?mix(.004,1,fall):1)
   gift.rotation.y=.299*Math.sin(t*2.36)
   if(away){
     if(boxLid){
       const lower=smooth(.47,1.94,t)
       boxLid.rotation.x=-1.68*(1-smooth(2.04,3.35,t))
       gift.scale.setScalar(.49)
       gift.position.set(0,mix(1.62,.779,lower),.17)
     }else{
       const take=smooth(.13,1.92,t),leave=smooth(1.88,4.2,t)
       arm.position.set(mix(-.62,.036,take)+leave*1.299,1.587+.175*leave+.047*Math.cos(2.41*t),-.09)
       arm.scale.setScalar(.69)
       gift.position.set(arm.position.x*take,.92+.22*take+.165*leave+.047*Math.cos(2.41*t),.21)
       gift.scale.setScalar(.62)
     }
   }
   for(const [i,w] of dots.entries()){
     const a=i*2.399+t*.343,b=.738+(i%4)*.103
     w.position.set(gift.position.x+b*Math.sin(a),1.07+.8*Math.sin(t*.689+i*1.39),.232+.487*Math.cos(a))
     w.rotation.z=t+i;w.scale.setScalar((away?1-smooth(.32,2.5,t):1)*[.03,.073,.046][i%3]*(.58+.4*Math.cos(t*3.4+i)))
   }
 }}
}
function cylinderLetter(group){
 envelope(group,0,.118,.499,.391)
}
export function landingStage(scene){
 const flying=new Map()
 let record=null,elapsed=0,screen=null,tag=''
 const close=()=>{erase(screen?.root);screen=null;tag=''}
 function start(world,key,width,height){
    close()
    const [id,n]=String(key).split('.').map(Number)
    const row=storedLetter(world,id)
    if(!row||!row.route[n])return null
    screen=vignette(scene,row,n);elapsed=0;tag=key;record=world
    screen.receipt=row.route[n]
    screen.animate(0)
    return {...screen.cam,dist:distance(width,height)}
 }
 function distance(width,height){
    return (screen?.receipt.kind==='waiting'?6.395:6.178)*clamp(.958*height/width,1,2.58)
 }
 function sync(world){
   record=world
   const wanted=world.tidings?.recent.filter(d=>d.state==='waiting'&&d.owner===undefined)||[]
   for(const [id,q] of flying){
     if(wanted.some(d=>d.id===id&&d.k===q.k&&d.carrier===q.carrier))continue
     erase(q.root);flying.delete(id)
   }
   for(const d of wanted){
     if(flying.has(d.id))continue
     const [x,y,z,a]=spot(d.place,.984)
     const root=group(scene,x,y+.044,z,a)
     const holder=group(root,0,.451,0)
     const run=vehicle(holder,d.carrier)
     const pack=group(root,0,-.823,0)
     envelope(pack,0,0,0,.876);merge(pack)
     holder.scale.setScalar(.84)
     flying.set(d.id,{root,holder,run,pack,k:d.k,carrier:d.carrier,id:d.id,t:0})
   }
 }
 return {sync,start,close,distance,get receipt(){return screen?.receipt},
   update(dt,cover,reduced){
     if(screen){
       screen.root.visible=!cover
       elapsed+=dt
       screen.animate(reduced?3.599:elapsed)
     }
     for(const q of flying.values()){
       q.root.visible=!cover&&!screen
       if(!q.root.visible)continue
       q.t+=dt;const t=reduced?4.01:q.t
       q.run(t)
       q.holder.position.x=(1-smooth(0,3,t))*3.721
       q.holder.position.y=.562+.124*Math.cos(2.45*t)
       q.holder.rotation.y=.238*Math.sin(t*1.67)
       q.pack.position.y=-.564+.12*Math.cos(2.33*t)
       q.pack.rotation.z=.097*Math.sin(t*2.314)
     }
   },
   valid(){return screen&&!!storedLetter(record,tag.split('.')[0])},
   hit(ray){
     for(const q of flying.values())if(q.root.visible&&ray.distanceToPoint(q.holder.getWorldPosition(V()))<.83)return q.id
   }
 }
}
