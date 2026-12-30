// Bind a visible gesture to the two people in the recorded encounter.
// Sharing a plaza is not enough. Interactions that happened at a distance,
// a missed date and a bystander reading the notice board never count.
const priority={meet:10,repair:9,thanks:8,postTrip:7,gift:6,talk:6,help:5,share:5,trade:3,offer:3,copy:3,deliver:2}
const ignore=new Set(['depart','returning','excursion','sleep','miss','laneFair','eat'])
export function partners(w){
 const picked=new Map()
 if(!w?.circle?.pairs)return picked
 const pairs=[]
 for(const t of Object.values(w.ties)){
   if(t.a==null||t.b==null)continue
   const a=w.people[t.a],b=w.people[t.b]
   if(a.place!==b.place||ignore.has(a.action)||ignore.has(b.action))continue
   const p=w.circle.pairs[Math.min(t.a,t.b)*100+Math.max(t.a,t.b)]
   const e=p?.log.filter(v=>v.tick===w.tick&&v.place===a.place&&priority[v.type]).sort((u,v)=>priority[v.type]-priority[u.type]||v.id-u.id)[0]
   if(!e)continue
   pairs.push({a:a.id,b:b.id,e})
 }
 for(const {a,b,e} of pairs.sort((x,y)=>priority[y.e.type]-priority[x.e.type]||y.e.id-x.e.id)){
   if(picked.has(a)||picked.has(b))continue
   picked.set(a,{who:b,e})
   picked.set(b,{who:a,e})
 }
 return picked
}
// Put each pair close by at the doorway, leaving unoccupied positions for
// on-duty visitors. Kept dates take precedence if two groups share the spot.
export function neighbours(crowd,records,spots,street=[],yaw=0,visible=()=>true){
 const seats=new Map()
 const free=Array.from({length:Math.max(spots.length,crowd.length)},(_,i)=>i)
 const take=(id,slot=free[0])=>seats.set(id,free.splice(free.indexOf(slot),1)[0])
 const c=Math.cos(yaw),s=Math.sin(yaw)
 for(const [id,buddy] of records){
   if(seats.has(id)||!crowd.some(p=>p.id===id)||!crowd.some(p=>p.id===buddy.who))continue
   const a=street.find(p=>p.id===id),b=street.find(p=>p.id===buddy.who)
   // The far end of the lawn is overflow space for a full crowd.
   // Never send a pair there while the front of the porch is still free.
   const near=free.filter(i=>spots[i]&&(i<11||crowd.length>11||free.length<3||
      Math.hypot(spots[i][0]-spots[0][0],spots[i][1]-spots[0][1])<5.8)).map(i=>{
     const [x,z]=spots[i]
     let penalty=i*.079
     for(const q of street){
       if(q===a||q===b||q.hidden)continue
       const close=(u,v)=>Math.hypot(x-u,z-v)<1.073
       if(q.target&&close(...q.target))penalty+=9
       if(close(q.x,q.z))penalty+=q.route?1:12
     }
     return {i,x,z,penalty}
   })
   let best=Infinity,first=free[0],second=free[1]
   const cost=(b,p)=>!b||b.hidden?0:Math.min(28,Math.hypot(p.x-b.x,p.z-b.z))*.177
   for(const p of near)for(const q of near){
      if(p===q)continue
      const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)
      // Give a seated pair room for their hats and a clear sight line. They
      // should face across the porch instead of standing in the same queue.
      const fee=4.91*Math.abs(d-1.695)+.92*(1-Math.abs(dx*c-dz*s)/d)+
        (d>2.031?7:0)+p.penalty+q.penalty+cost(a,p)+cost(b,q)
      if(fee<best&&visible(spots[p.i],spots[q.i])){best=fee;first=p.i;second=q.i}
   }
   take(id,first)
   take(buddy.who,second)
 }
 for(const p of crowd)if(!seats.has(p.id))take(p.id)
 return seats
}
// An open angle lets both faces be seen over a crowded stall.
export function partnerHeading(a,b,front){
 const yaw=Math.atan2(b.x-a.x,b.z-a.z)
 return yaw+.292*Math.sin(front-yaw)
}
export function gesture(o,b,t){
 if(!o.encounter||!b||b.route||b.hidden)return
 const dx=b.x-o.body.x,dz=b.z-o.body.z
 if(dx*dx+dz*dz>6.25)return
 const {by,id,type}=o.encounter.e
 // A person speaks, the other answers a beat later. The shorter gesture
 // belongs to the listener. Leave pauses in which neither is talking.
 const leading=o.replyAt?.first??(o.i===by)
 const cycle=o.replyAt?t-o.replyAt.start:(t+id*.291)%11.1
 const start=leading?0:3.4
 const h=Math.max(0,Math.min(1,(cycle-start)/2.732))
 const beat=Math.sin(h*Math.PI)**2
 const listening=Math.max(0,1-Math.abs(cycle-(leading?5.976:2.661))/.714)
 const gentle=type==='repair'||type==='thanks'
 o.head.rotation.x+=.218*listening+.061*beat*Math.sin(h*16)
 o.head.rotation.z+=(leading?1:-1)*(.081*beat-.063*listening)
 o.rig.rotation.x+=beat*(gentle?.132:.061)
 const hand=o.arms[1]
 hand.rotation.x-=beat*(gentle?.618:1.027)
 hand.rotation.z+=beat*(.229+.11*Math.cos(h*9.5))
}
