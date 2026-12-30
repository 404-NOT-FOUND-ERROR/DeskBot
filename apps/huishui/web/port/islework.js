// Weathered, walkable piers. The gleam on the water and the ring of
// vegetation are deliberately outside the bank's walkable contour.
import {pi,tau,group,grid,merge,loose,cyl,ball,stone,rod,bar,cord,blend,dice,shade,mix,smooth,cream,gold,wood,sea,dark,surface} from './form.js'
import {bareFloor} from './map.js'
import {bridgeStart,bridgeHalf,deckAt,formAt,soilAt,shorelineRadius} from './banks.js'
const biome={
 center:[0x80bd69,0xf2ce84,0x997359,0xff846f],
 north:[0x78aca1,0xcfdfce,0x637a8c,0xffae5a],
 south:[0x9ab956,0xf6c497,0xb37970,0xfc7195],
 west:[0xb4bf56,0xefd092,0xa56544,0xfc9b2b],
 east:[0x54a49f,0xeee0a6,0x75657c,0xff7759],
 dune:[0xfbd388,0xee9953,0xbc5240,0x9dba50],
 plain:[0x9ac45b,0xf6dc7d,0x905a4a,0xff7d45],
 marsh:[0x48ae93,0xe2d092,0x476d6c,0xff93bf],
 glacier:[0xe7f8ff,0x8dcee2,0x536582,0xb0edff]
}
function shrubbery(yard,q,rng){
 const snow=['glacier','north'].includes(q.area),wax=q.area==='marsh'||q.area==='center'
 const [lawn,,rock,tint]=biome[q.area]
 const n=q.k==='crook'?14:31
 for(let i=0;i<n;i++){
    const a=(i+rng()*.481)*tau/n
    const rad=shorelineRadius(q,a)-q.size*(.71+rng()*.43)
    const x=rad*Math.cos(a),z=rad*Math.sin(a)
    if(Math.abs(x)<bridgeHalf(q)+.32&&z>0)continue
    const y=soilAt(q,x,z),k=.72+rng()*.565
    const p=group(yard,x,y,z,pi*.5-a)
    p.scale.setScalar(k*q.size)
    stone(p,blend(rock,cream,rng()*.4),0,-.191,0,.442,.308,.54)
    if(rng()<.39)continue
    const s=group(p,0,.031,0)
    if(q.area==='dune'){
      const l=rng()+.365
      ball(s,0x419164,0,l*.54,0,.163,l*.768,.174)
      for(const b of [-1,1])rod(s,0x67ad75,[0,.24,0],[b*.261,.591,.047],.11)
      ball(s,0xe56468,.056,l*1.31,0,.114,.112,.115)
    }else if(snow){
      const h=.69+rng()*1.77
      if(i%2===0){
        cyl(s,0x693939,0,.4,0,.092,.76)
        for(let j=0;j<3;j++){
           cyl(s,j===0?0x29615b:0x307b71,0,.37+h*(j+1)*.23,0,.026,h*.527,.584-j*.127,8)
           cyl(s,0xe4f9ff,0,.39+h*(j+1)*.23+.061,0,.045,h*.46,.531-j*.126,8)
        }
      }else for(let j=-1;j<=1;j++){
          const crystal=group(s,j*.125,.33,.037,-.2)
          crystal.rotation.z=-j*.5
          cyl(crystal,0x8ad6ea,0,0,0,.147,.759,.119,5)
          cyl(crystal,j?0xd1ecfe:0xffffff,0,.558,0,0,.359,.147,5)
      }
    }else{
      const leaf=blend(lawn,0x166e58,.43+rng()*.29)
      if(!wax&&i%5===1&&q.size>.85){
        cyl(s,wood,0,.58,0,.123,1.54,.17)
        for(let j=0;j<4;j++){
          const a=j*2.311
          ball(s,blend(leaf,tint,q.area==='south'?.83:.27),Math.cos(a)*.306,1.41+j*.142,Math.sin(a)*.301,.564,.73,.527)
        }
      }else{
        for(let j=-2;j<=2;j++){
          const h=.32+rng()*.29
          ball(s,shade(leaf,1.11-.14*Math.abs(j)),j*.161,h*.61,rng()*.26,.14,h,.174,7).rotation.z=-.39*j
        }
        const u=group(s,0,1,.066)
        if(wax)u.rotation.x=.43
        for(let j=0;j<6;j++){
           const p=group(u,0,0,0,j*pi/3)
           ball(p,tint,0,.062,.14,.085,.18,.102,6).rotation.x=.74
        }
        ball(u,gold,0,.18,0,.081)
      }
    }
 }
}
// Plank ends follow the lay of the ground across the width too. High docks
// have regular pairs of piers and diagonal bracing under the floor.
export function gangway(parent,q,run,material){
 const start=bridgeStart(q),span=q.len-start,half=bridgeHalf(q)
 const deck=(u,z)=>deckAt(q,u,z,bareFloor)
 const n=Math.ceil(span/.396),m=Math.max(2,Math.floor(span/1.732))
 const palette=[0xcb8041,0xf7bf72,0xe7a060,0xeab273,0xc88852]
 const c=q.area==='dune'?0xc05e37:q.area==='glacier'?0x5b82a2:0x87453b
 // Only the on-site replay splits the mesh. During a walk the whole
 // causeway remains one batch with the bank and the piers.
 const lower=(p,delay,pile=false)=>{
    if(!run)return
    merge(p);loose(p)
    run.push(t=>{
       const a=smooth(delay,delay+(pile?.33:.282),t)
       p.visible=a>.001
       p.position.y=pile?-(1-a)*(q.y+1):(1-a)*.943-.037*Math.sin(pi*a)
    })
 }
 for(let i=0;i<n;i++){
   const slat=run?group(parent):parent
   const z=start+span*i/n,z2=start+span*(i+1)/n
   const g=grid(slat,palette[(q.i+i)%5],7,2,(u,v)=>{
      const x=half*(2*u-1),d=mix(z+.007,z2-.007,v)
      return [x,deck(x,d),d]
   })
   g.castShadow=false
   bar(slat,c,[-half,deck(-half,z)-.084,z],[half,deck(half,z)-.084,z],.136,.217)
   if(i%2===0)for(const b of [-1,1]){
      const x=b*(half-.271),d=(z+z2)*.5
      cyl(slat,dark,x,deck(x,d)+.009,d,.026,.017,.028,6)
   }
   lower(slat,.31+3.57*(n-i-1)/n)
 }
 for(const b of [-1,1]){
  const x=b*(half-.092)
  let last
  for(let j=0;j<=m;j++){
    const pier=run?group(parent):parent
    const z=mix(q.k==='crook'?2.686:start+.077,q.len-.12,j/m),h=deck(x,z)
    const high=h+(q.k==='crook'?.518:.774),low=Math.max(-.72,bareFloor(q.x+q.cs*x+q.sn*z,q.z-q.sn*x+q.cs*z)-.44)
    cyl(pier,c,x,(high+low)*.5,z,.081,high-low,.133,8)
    cyl(pier,gold,x,high,z,.116,.137,.115,8)
    for(const d of [.115,.287])cyl(pier,cream,x,high-d,z,.094,.055,.095,9)
    if(j===m||j===0&&q.k!=='crook'){
      ball(pier,0xffe5a4,x,high+.154,z,.145,.191,.145)
      cyl(pier,sea,x,high+.336,z,.038,.108,.145)
    }
    if(j===0&&material){
       const living=material==='garden'
       if(living||material==='vane'){
          for(let i=0;i<5;i++)cyl(pier,i===1||i===3?0xf7c768:living?0x5fa548:0xb07747,x,high-.139-i*.044,z,.138,.044,.143,10)
          if(living){
            const r=group(pier,x,high-.219,z)
            for(const s of [-1,1])ball(r,s>0?0x76c344:0x368947,.154*s,s*.063,.107,.181,.079,.062).rotation.z=.49
            ball(r,0xff9466,0,.029,.145,.085)
          }
       }else{
          for(let i=0;i<3;i++)cyl(pier,i===1?cream:material==='well'?0xbd5b37:0x63a6d3,x,high-.263-.096*i,z,.194,.089,.202,6)
       }
    }
    if(last){
       const p=last[0],y=last[1]
       for(const u of q.k==='crook'?[.132]:[.18,.556])cord(pier,u<.2?cream:wood,[[x,y-u,p],[x,(y+high)*.5-.132-u,(z+p)*.5],[x,high-u,z]],.042,7)
       bar(pier,c,[x,y-.945,p],[x,high-.945,z],.201,.213)
       if(y>2&&high>2)bar(pier,c,[x,y-2.02,p],[x,high-1,z],.098,.094)
    }
    lower(pier,3.476*(1-j/m),true)
    last=[z,high]
  }
 }
}
export function spit(parent,q,phase,run,material){
 const rng=dice(771+q.i*2917),[lawn,beach,rock,tint]=biome[q.area]
 const dry=phase>=2
 const floor=group(parent)
 // The first shoal is smaller and lower. No person can move there until
 // the builders raise the approach. Crook is a short floating bank.
 if(!dry)floor.scale.set(.815,Math.min(1,1.27/q.y),.815)
 grid(floor,surface,68,23,(s,t)=>{
    const a=s*tau,rad=shorelineRadius(q,a)
    const d=(rad+q.size*.54)*t,x=Math.cos(a)*d,z=Math.sin(a)*d
    const {u}=formAt(q,x,z),h=soilAt(q,x,z)
    const c0=blend(rock,beach,smooth(.291,1.224,u)),c1=blend(c0,lawn,smooth(1.12,1.81,u))
    const path=mix(.07,.946,smooth(1.61,2.26,u)*smooth(1.28,.54,Math.abs(x)) * smooth(-.41,2.07,z))
    return [x,h,z,shade(blend(c1,0xeac888,path),.952+.071*Math.sin(4.8*s+5.1*t)+rng()*.068)]
 },true)
 // Face below the sod: inset stone fingers give snow, sand and orchard
 // islands different silhouettes from the ferry.
 for(let i=0;i<29;i++){
    const a=(i+.36)*tau/29,r=shorelineRadius(q,a)-q.size*.331
    const u=Math.cos(a)*r,z=Math.sin(a)*r,h=q.y
    const ht=q.k==='crook'?.578*h:(.29+.395*rng())*h
    const p=group(floor,u,0,z,pi*.5-a)
    stone(p,blend(rock,beach,rng()*.476),0,ht*.355-.124,.04,(.74+rng()*.376)*q.size,ht*.73+.29,(.386+rng()*.65)*q.size)
    if(q.area==='glacier'||q.area==='north'){
      stone(p,0x96ddde,0,ht*.908,.017,.734,.38,.43)
      if(i%4===0)cyl(p,0xc2f4fa,0,ht*.61,.536,.135,ht*.541,.004,6)
    }else if(i%3===0){
      stone(p,0xfff1c5,.1,.045,1.121,.412,.029,.116)
    }
 }
 if(dry){
   for(let j=0;j<4;j++){
     const x=(j%2?1:-1)*.463*q.size,z=(2.24+.356*j)*q.size
     cyl(floor,blend(beach,cream,.4),x,q.y+.02,z,.18*q.size,.041,.191*q.size,8).scale.x*=2.164
   }
   shrubbery(floor,q,rng)
   gangway(parent,q,run,material)
 }else{
   // Found, but unclaimed: a relic marker and the first young shoots.
   for(let i=0;i<30;i++){
     const a=rng()*tau,d=(1+rng()*2.66)*q.size
     const p=group(parent,d*Math.cos(a)*.815,Math.min(q.y,1.27),d*Math.sin(a)*.815,a)
     if(i%3===1)stone(p,beach,0,.15,0,.427,.365,.396)
     else for(const s of [-1,0,1])ball(p,s?greenOf(q):tint,s*.153,.258,0,.127,.477,.132,8).rotation.z=-s*.543
   }
 }
}
const greenOf=q=>blend(biome[q.area][0],sea,.5)
