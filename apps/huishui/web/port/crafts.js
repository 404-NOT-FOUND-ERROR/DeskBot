// Palm-size replicas of the twenty local crafts. All models share a floor
// at y = 0. Keep the whole object on its stand as the exchange takes place.
import {surface,blend,group,grid,box,ball,star,flat,ring,moon,lathe,cyl,bar,rod,cord,merge,green,navy,sea,cream,red,wood,brass,gold,tau} from './form.js'
const mint=0x69ab79,pale=0xfff6d5,berry=0xbe4a64,honey=0xd98535,ice=0x8adada,bronze=0x9f612c
const point=(r,i,n)=>[Math.cos(tau*i/n)*r,Math.sin(tau*i/n)*r]
const sides=[-1,1]
function sprig(g,x,y,z,r=.08){
 rod(g,green,[x,y,z],[x,y+r*1.73,z],r*.111)
 for(const s of sides){
    const leaf=ball(g,s<0?mint:0x509550,x+s*r*.596,y+r*(.918+.225*s),z,r,r*.503,r*.469,16)
    leaf.rotation.z=s*.52
 }
}
function blossom(g,x,y,z,size,c=berry){
 const q=group(g,x,y,z)
 for(let i=0;i<5;i++){
   const [u,v]=point(size*.627,i,5)
   ball(q,c,u,v,0,size*.533,size*.367,size*.213,12).rotation.z=tau*i/5
 }
 ball(q,gold,0,0,size*.097,size*.423,size*.423,size*.245)
}
function dish(g){
 lathe(g,sea,0,0,0,[[0,0],[.113,0],[.13,.003],[.226,.035],[.217,.046],[.147,.029],[0,.023]],28)
 ring(g,pale,0,.04,0,.214,.009,true,26)
}
// Batard with shallow ears. Spikelets meet in pairs; leaving the centre
// intact makes a single slender stalk instead of one wide split.
function wheat(g){
 const point=(x,t,d,c)=>{
   const r=Math.pow(Math.max(0,1-x*x),.49)
   const z=(.138*r+d)*Math.sin(t)
   const radius=Math.hypot(.228*x,z)
   const base=radius<.147?.023+.006*radius/.147:.029+.017*(radius-.147)/.07
   return [.228*x,Math.max(base+.00037,.116+(.142*r+d)*Math.cos(t)),z,c]
 }
 grid(g,surface,36,44,(u,v)=>{
   const x=Math.sin((u-.5)*tau*.5),t=(v-.333)*tau
   const c=blend(0x963a16,0xea8935,.1+.84*Math.max(0,Math.cos(t))*(1-.65*x*x))
   return point(x,t,0,c)
 })
 const mark=(x,side,tip=false)=>{
   grid(g,surface,13,8,(u,v)=>{
     const w=2*v-1,b=Math.pow(Math.max(0,Math.sin(u*Math.PI)),.766)
     const l=tip?.246:.291,sw=tip?0:side*(.425*u+.082)
     const t=.756-.029*x+sw+w*b*(tip?.117:.128)
     const tint=Math.abs(w)>.77?0xb8541f:Math.abs(w)>.51?0xe99d48:Math.abs(w)>.21?0xffd787:0xf5be70
     return point(x+l*u-(tip?0:side*w*b*.046),t,.002+.008*b*(1-Math.abs(w*w-.55)),tint)
   })
 }
 for(let i=0;i<5;i++)for(const sign of sides)mark(-.742+.259*i,sign)
 mark(.538,0,true)
 for(let i=0;i<24;i++){
   const x=.84*Math.sin(i*47),t=.716+(i%2?1:-1)*(.644+.198*Math.sin(i*21))
   const [xx,y,z]=point(x,t,0)
   if(y>.051)ball(g,i%3===0?pale:0xffc56b,xx,y,z,.0036+i%3*.001,.0039,.0039,7)
 }
}
function bakery(g,k,mark){
 dish(g)
 if(k==='tart'){
   const q=group(g,0,.162,.015,-.13)
   q.rotation.x=-.309
   moon(q,honey,0,0,0,.175,-.4)
   moon(q,0xf7af54,0,.021,.031,.169,-.4)
   star(q,red,.066,-.009,.067,.052,5)
 }else if(k==='loaf'){
   if(mark?.k==='harvest'&&mark.key==='loaf')return wheat(g)
   ball(g,honey,0,.149,0,.227,.125,.133,24)
   for(let i=-1;i<=1;i++)ball(g,0xffd784,i*.09,.2,.048,.024,.079,.069,16).rotation.z=-.36
 }else if(k==='puff'){
   for(const s of sides){
     const q=group(g,s*.096,.015,s*.025)
     for(const [y,c] of [[.072,honey],[.108,pale],[.151,0xe8a64c]])ball(q,c,0,y,0,.106,.046,.104,20)
     ball(q,pale,0,.192,0,.046,.044,.044)
     ball(q,red,.019,.233,0,.031)
   }
 }else if(k==='cake'){
   for(let i=0;i<3;i++){
     const a=group(g,i===2?0:i?.081:-.081,i===2?.145:.034,0,i*.124)
     box(a,pale,0,.054,0,.159,.108,.198)
     box(a,0xffda8a,0,.036,0,.16,.016,.199)
     blossom(a,.019,.107,.063,.041,brass)
     ball(a,mint,-.027,.112,-.014,.037,.021,.018).rotation.y=-.727
   }
 }else{
   cyl(g,honey,0,.086,0,.191,.095,.14,24)
   cyl(g,0xc85536,0,.133,0,.167,.025,.161,22)
   ring(g,0xf5ae57,0,.14,0,.171,.022,true,22)
   for(const s of sides)for(let n=-1;n<=1;n++)box(g,0xffcf76,n*.048,.159+.01*s,n*.048*s,.029,.014,n?.257:.326,s*.79)
   sprig(g,.049,.156,0,.048)
 }
}
function garden(g,k){
 if(k==='drink'){
   dish(g)
   cyl(g,cream,0,.123,0,.137,.169,.087,21)
   ring(g,sea,.14,.137,0,.059,.012)
   cyl(g,0x91a447,0,.209,0,.117,.009,.115,22)
   ring(g,sea,0,.207,0,.13,.009,true,24)
   sprig(g,-.043,.207,.018,.052)
 }else if(k==='jelly'){
   lathe(g,0xf0794e,0,0,0,[[0,0],[.084,0],[.118,.031],[.118,.202],[.092,.239],[0,.239]],22)
   cyl(g,cream,0,.131,0,.12,.103,.12,24)
   blossom(g,0,.129,.123,.045)
   cyl(g,berry,0,.249,0,.111,.051,.123,16)
   ring(g,gold,0,.218,0,.119,.009,true)
   sprig(g,.011,.265,0,.038)
 }else if(k==='mintpot'){
   cyl(g,0xc8633b,0,.104,0,.151,.206,.096,16)
   cyl(g,cream,0,.18,0,.16,.055,.16,18)
   cyl(g,wood,0,.213,0,.139,.012,.141,18)
   star(g,cream,.002,.089,.129,.046)
   sprig(g,0,.211,0,.114)
   sprig(g,-.046,.205,.041,.072)
   sprig(g,.066,.2,.052,.068)
   ball(g,green,.003,.39,-.006,.038,.088,.03,16).rotation.z=.239
 }else if(k==='basket'){
   ring(g,honey,0,.147,0,.16,.016)
   cyl(g,honey,0,.077,0,.2,.15,.169,18)
   for(let i=0;i<10;i++){
     const [x,z]=point(.195,i,10)
     rod(g,0xf1c677,[x*.86,.016,z*.86],[x,.143,z],.017)
   }
   for(const y of [.03,.088,.15])ring(g,0xdf994d,0,y,0,.166+y*.2,.014,true,18)
   cyl(g,wood,0,.16,0,.182,.009,.177,20)
   for(let i=0;i<3;i++)sprig(g,(i-1)*.096,.16,i===1?-.034:.042,i===1?.082:.06)
 }else{
   const q=group(g,0,.164,0,.116)
   q.rotation.x=-.449;q.rotation.z=-.222
   box(q,sea,0,0,0,.155,.365,.021)
   box(q,pale,0,0,.011,.13,.333,.013)
   rod(q,mint,[0,-.136,.03],[.004,.039,.033],.006)
   blossom(q,0,.032,.034,.049)
   ring(q,gold,0,.127,.022,.022,.007)
   cord(q,red,[[0,.128,.023],[0,.223,.043],[.087,.225,.011],[.13,.099,.025]],.009)
   cyl(q,red,.13,.082,.025,.013,.061,.028,10)
 }
}
function stars(g,k){
 if(k==='scope'){
   for(let i=0;i<3;i++){
     const [x,z]=point(.162,i+.28,3)
     rod(g,bronze,[x,0,z],[0,.25,0],.015)
   }
   const a=[-.168,.217,-.065],b=[.126,.369,.129]
   rod(g,navy,a,b,.05,.088,18)
   rod(g,brass,[-.185,.208,-.08],a,.063,.063,16)
   rod(g,gold,b,[.158,.386,.152],.1,.1,20)
   rod(g,ice,[.158,.386,.152],[.163,.389,.156],.077,.077,20)
   ball(g,brass,0,.247,0,.047)
 }else if(k==='card'||k==='chart'){
   const a=group(g,0,.161,0,-.14)
   a.rotation.x=-.451
   const b=k==='card'?.257:.388
   box(a,cream,0,0,0,b,.335,.031)
   box(a,navy,0,0,.016,b-.025,.306,.018)
   if(k==='chart')for(const s of sides)cyl(a,honey,s*(b/2-.012),0,.037,.026,.36,.026,13)
   const stamps=[[-b*.374,-.058,.034],[-b*.194,.053,.034],[b*.084,.012,.034],[b*.319,.086,.034]]
   for(let i=0;i<4;i++){
     star(a,gold,...stamps[i],i===1?.041:.023,4)
     if(i)rod(a,cream,stamps[i-1],stamps[i],.004)
   }
   box(a,brass,0,-.109,.027,b*.56,.01,.005)
 }else if(k==='dial'){
   cyl(g,bronze,0,.032,0,.181,.063,.19,28)
   const q=group(g,0,.169,0,-.12);q.rotation.x=.72
   cyl(q,brass,0,0,0,.19,.063,.19,24)
   cyl(q,navy,0,.032,0,.168,.01,.168,24)
   for(let i=0;i<12;i++){
     const [x,z]=point(.136,i,12);ball(q,gold,x,.045,z,.009)
   }
   const b=flat(q,gold,[[-.08,.039],[.092,.039],[-.031,.174]],.018,.006)
   b.position.z=-.009
 }else{
   ball(g,0xffcb6b,0,.185,0,.143,.152,.143,20)
   ring(g,navy,0,.242,0,.176,.017)
   for(const y of [.049,.316]){
     cyl(g,navy,0,y,0,.136,.05,.149,16)
     ring(g,brass,0,y+.012,0,.143,.009,true)
   }
   for(const s of sides)rod(g,brass,[s*.118,.056,.077],[s*.118,.316,.077],.012)
   star(g,pale,.001,.18,.142,.082,4)
 }
}
function sailboat(g,paint){
  // A shallow clinker hull, bent sails and a rudder with its own tiller.
  const ox=-.023
  lathe(g,0x9e5035,0,0,0,[[0,0],[.074,0],[.101,.034],[.123,.092],[.116,.103],[.087,.094],[0,.094]],32).scale.x=1.946
  for(const [y,r,c,th]of [[.092,.121,gold,.008],[.026,.095,0x307b7b,.009],[.042,.102,pale,.004]])
    ring(g,c,0,y,0,r,th,true,36).scale.x*=1.946
  const floor=cyl(g,honey,0,.094,0,.106,.009,.108,28)
  floor.scale.x*=1.966
  for(let i=-1;i<=1;i++){
    const a=i*.703
    const p=group(g,.212*Math.sin(a),.067,.113*Math.cos(a),a*.66)
    ring(p,brass,0,0,.001,.014,.0037,false,14)
    ball(p,navy,0,0,.002,.0119,.0122,.004,14)
    ball(p,pale,-.004,.004,.005,.004,.004,.002,8)
  }
  for(let i=-2;i<=2;i++)box(g,cream,.062*i,.10,0,.055,.008,.164-.016*i*i)
  rod(g,bronze,[ox,.077,0],[ox,.468,0],.012,.0082,12)
  cyl(g,brass,ox,.141,0,.017,.081,.018,12)
  rod(g,wood,[ox,.133,0],[.193,.147,0],.0072)
  rod(g,cream,[-.224,.099,0],[ox,.382,0],.0042)
  rod(g,cream,[.181,.147,0],[.118,.099,0],.0042)
  ball(g,brass,.182,.147,0,.009)
  const sail=(u,v,side=1)=>{
    const right=side>0
    const x=ox+side*(.005+(.168+(right?.026:-.013))*u*(1-.972*v))
    const y=right?.137+.263*v+(1-v)*.012*u:.163+.204*v-(1-v)*.01*u
    const z=.009+(1-v)*((right?.034:.026)*Math.sin(u*Math.PI)+.003)
    return [x,y,z]
  }
  const sewed=(side,start,end,c)=>{
    const sample=(u,v)=>sail(u,start+(end-start)*v,side)
    for(const face of [-1,1])grid(g,c,10,3,(u,v)=>{
      const [x,y,z]=sample(u,v)
      return [x,y,face*z]
    },side*face>0)
    for(const edge of [0,1])grid(g,c,3,1,(v,w)=>{
      const [x,y,z]=sample(edge,v)
      return [x,y,z*(w*2-1)]
    },(edge?1:-1)*side>0)
    for(const edge of [0,1])if((edge?end:start)===edge)
      grid(g,c,10,1,(u,w)=>{
        const [x,y,z]=sample(u,edge)
        return [x,y,z*(w*2-1)]
      },(edge?-1:1)*side>0)
  }
  for(const [side,start,end,c]of [[1,0,.11,red],[1,.11,1,pale],[-1,0,.61,0x298b91],[-1,.61,.72,cream],[-1,.72,1,sea]])sewed(side,start,end,c)
  for(const [side,u]of [[1,1],[-1,1],[-1,0]]){
    const p=sail(u,0,side)
    rod(g,brass,[...p.slice(0,2),-.009],[...p.slice(0,2),.012],.006)
  }
  for(const s of [-1,1]){
    const b=group(g,.045,.23,s*.036,s<0?Math.PI:0)
    b.rotation.y-=.17
    if(paint)for(const t of [-1,1])cord(b,t===1?0x166c85:red,
      Array.from({length:10},(_,k)=>[-.037+.008*k,.009*t-.009*Math.sin(.688*k+.75),.012-.00063*(k-4.5)**2]),.0045,12)
    else star(b,brass,0,0,.005,.029,4)
  }
  flat(g,red,[[ox,.401],[.064,.422],[.046,.436],[.077,.453],[ox,.462]],.008,.002).position.z=-.003
  ball(g,gold,ox,.469,0,.014)
  box(g,brass,.222,.091,0,.061,.017,.032)
  flat(g,0x256b75,[[.243,.117],[.264,.112],[.279,.018],[.243,.012]],.015,.004).position.z=-.007
  rod(g,wood,[.252,.118,0],[.198,.123,0],.007)
}
function stitchCoat(q,pocket){
 const body=[[.21,0],[.179,.126],[.135,.236],[.076,.28],[0,.28]]
 const cloth=(y,t,d=0)=>{
   const h=y-.028,i=body.findIndex(p=>p[1]>=h)
   const [r,lo]=body[Math.max(i-1,0)],[w,hi]=body[Math.max(0,i)]
   const radius=r+(w-r)*(h-lo)/(hi-lo||1)+d
   return [Math.sin(t)*radius,y,Math.cos(t)*radius]
 }
 lathe(q,berry,0,.028,0,body,40)
 ring(q,cream,0,.028,0,.206,.021,true,32)
 ring(q,pale,0,.271,0,.103,.039,true,28)
 for(const s of sides){
   cord(q,pale,[0,.21,.38,.58,.83,1].map(u=>cloth(.263-.231*u,s*.384*u,.001)),.013,18)
   for(let i=0;i<10;i++){
     const h=.244-i*.021
     ball(q,0xe58c64,...cloth(h,(.141+.316*i/9)*s,.002),.0031,.006,.0034,7)
   }
 }
 star(q,gold,0,.226,.157,.045)
 if(!pocket)return
 // A curved welt, topstitch and the end of a bookmark. It hugs the wool
 // instead of floating in front of the rotating cloak.
 const pt=(u,v,d=0)=>{
   const t=u*2-1
   const y=.066+.054*t*t+(.071-.025*t*t)*v
   return cloth(y,-.965+t*.425,.003+d+.011*(1-t*t)*v)
 }
 grid(q,0x5b3150,32,8,(u,v)=>pt(.024+.952*u,v*(.856+.144*Math.sin(Math.PI*u))),true)
 grid(q,0xda7650,32,8,(u,v)=>pt(u,v*.861,.002),true)
 for(const [y,h,c] of [[.05,.005,0xf89861],[.81,.008,pale]]){
   cord(q,c,Array.from({length:17},(_,i)=>pt(i/16,y,.003)),h,36)
   for(const u of [0,1])ball(q,c,...pt(u,y,.003),h,h,h,12)
 }
 for(const u of [0,1])cord(q,0xe48959,[.068,.34,.624,.8].map(v=>pt(u,v,.002)),.0033,10)
 for(let i=0;i<9;i++){
   const [x,y,z]=pt(.07+.106*i,.24,.004)
   ball(q,cream,x,y,z,.0034,.002,.0031,7)
 }
 const flag=group(q,...cloth(.144,-1.05,.003),-1.05)
 flag.rotation.z=-.23
 box(flag,0x337488,0,.008,0,.03,.068,.005)
 box(flag,brass,0,.033,.003,.031,.007,.004)
}
function workshop(g,k,mark){
 if(k==='soup'){
   lathe(g,0x458e95,0,0,0,[[0,0],[.108,0],[.149,.023],[.19,.094],[.208,.179],[.19,.179],[.15,.07],[0,.07]],28)
   ring(g,pale,0,.181,0,.201,.012,true,28)
   ring(g,navy,0,.05,0,.163,.012,true,26)
   for(const s of sides)ring(g,sea,.203*s,.134,0,.042,.012)
   star(g,pale,0,.112,.192,.039,4)
   cyl(g,0xf6bf67,0,.16,0,.19,.008,.19,24)
   for(let i=0;i<8;i++){
     const [x,z]=point(.107,i,8)
     box(g,[cream,red,mint][i%3],x,.168,z,.041,.025,.031,i*.819)
   }
   rod(g,bronze,[.098,.157,-.061],[.224,.374,-.103],.014,.021)
   ball(g,honey,.226,.38,-.102,.023,.026,.024)
  }else if(k==='sail'){
   sailboat(g,mark?.k==='river'&&!mark.otherWay)
  }else if(k==='bell'){
   const stem=group(g)
   ring(stem,bronze,0,.207,0,.199,.019)
   bar(stem,wood,[-.17,.047,0],[.17,.047,0],.031,.123)
   rod(g,gold,[0,.209,.014],[0,.412,.014],.006)
   lathe(g,ice,0,.191,.014,[[.099,0],[.084,.017],[.078,.068],[.051,.1],[0,.112]],22)
   ball(g,red,0,.166,.012,.032)
   box(g,cream,0,.111,.016,.065,.093,.026)
 }else if(k==='gear'){
   const q=group(g,0,.197,0,.302);q.rotation.x=-.231
   ring(q,brass,0,0,0,.153,.031)
   ring(q,gold,0,0,.031,.144,.013)
   for(let i=0;i<12;i++){
     const [x,y]=point(.179,i,12)
     box(q,brass,x,y,0,.046,.048,.054).rotation.z=tau*i/12
   }
   const pts=[]
   for(let i=0;i<70;i++)pts.push([...point(.011+i*.00167,i,27),0])
   cord(q,gold,pts,.011,65)
   ball(q,navy,0,0,0,.026)
 }else{
   stitchCoat(group(g),mark?.k==='waning')
 }
}
const groups=[
 ['tart','puff','cake','loaf','pie'],['mintpot','basket','flower','jelly','drink'],
 ['scope','card','chart','dial','light'],['bell','coat','gear','sail','soup']
]
export const goods=groups.flat()
export function miniature(root,k,mark){
 const ix=groups.findIndex(v=>v.includes(k))
 if(ix<0)return false
 const g=group(root)
 ;[bakery,garden,stars,workshop][ix](g,k,mark)
 merge(g)
 return true
}
