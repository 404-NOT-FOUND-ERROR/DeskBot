import {T,pi,tau,V,group,loose,clear,merge,stone,ball,box,bar,star,moon,ring,lathe,cyl,rod,cord,flat,cream,wood,gold,brass,sea,navy,light,clamp,dice} from './form.js'
import {pad} from './outdoors.js'
import {floor} from './map.js'
import {episodes} from './almanac.js'
import {plants,leavesByHand,activePlants} from './paperplants.js'
import {flower} from './lotus.js'

// Each plot is a real uneven spot off the footpath. The foundation stays
// put even in winter or after restoring an earlier save. Nobody is pushed
// out of a new obstacle when the calendar advances.
export const plots={
 flock:[-50.18,39.16,.09],whale:[-57.24,54.19,2.338],kite:[-35.99,58.31,-.465],
 sand:[38.27,-40.7,.34],bloom:[46.27,-39.68,-.68],caravan:[54.69,-30.83,-.24],
 chime:[-31.27,-44,.46],skate:[-52.17,-40.52,.025],
 crab:[32.91,49.99,1.041],jelly:[59.57,39.71,-.89],fawn:[42.22,35.3,-.26],conch:[53.04,53.35,-2.499]
}
const green=0x249377,deep=0x227568,lime=0x92ce58,pink=0xff7f81,berry=0xc83f54,milk=0xfff3d8
const shades=[green,0x4eae80,lime,0x58c084,0x459b76]
export function inlay(f){
 for(const [k,[x,z,r]]of Object.entries(plots)){
   const v=episodes[k]
   const g=group(f.country[v.area].detail,x,floor(x,z),z,r)
   pad(x,z,.924)
   const base=({glacier:0x7baacc,dune:0xc47549,plain:0x849650,marsh:0x348486})[v.area]
   stone(g,base,0,-.269,0,.708,.516,.706,1)
   cyl(g,0x4e5f66,0,.137,0,.568,.118,.694,12)
   cyl(g,0xc58750,0,.214,0,.481,.068,.526,12)
   ring(g,gold,0,.244,0,.483,.024,true,22)
   for(let i=0;i<6;i++){
     const a=i*tau/6
     stone(g,i%2?0xffdfa2:plants[k].ink,.242*Math.cos(a),.261,.242*Math.sin(a),.084,.038,.162).rotation.y=pi/2-a
     ball(g,gold,.437*Math.cos(a),.252,.437*Math.sin(a),.026,.027,.026,6)
   }
   merge(g)
 }
}
function leaf(p,x,y,z,dir,tilt,r,c,s=.43){
 const h=group(p,x,y,z,dir)
 const g=group(h)
 g.rotation.x=-tilt
 ball(g,c,0,.068,.366,s,.114,.619,9).rotation.x=-.141
 rod(g,c,[0,.099,.54],[0,.219,1.192],.191,.01,7)
 cord(g,0xbbdf79,[[0,.186,-.063],[0,.188,.258],[0,.254,.736],[0,.219,1.184]],.018,8)
 g.scale.setScalar(r)
}
function leafEnvelope(p,f,r,tint){
 const g=group(p)
 box(g,milk,0,0,0,1.212,.76,.103)
 box(g,tint,0,0,-.035,1.273,.814,.074)
 for(const s of [-1,1])bar(g,brass,[0,-.118,.071],[s*.57,.339,.071],.036)
 cyl(g,berry,0,-.101,.094,.126,.102,.126,12).rotation.x=pi/2
 star(g,f.glass,0,-.09,.163,.097,4)
 g.scale.setScalar(r)
 return g
}
function ringPetals(p,r,c,trim,n=8){
 const g=group(p)
 for(let j=0;j<n;j++){
   const a=group(g);a.rotation.z=tau*j/n
   ball(a,j%2?c:trim,0,.622,-.067,.242,.554,.14,10).rotation.x=.228
   ball(a,j%2?trim:milk,0,.539,.075,.124,.342,.064,7).rotation.x=.217
   ball(a,0xab7839,0,.317,.176,.048,.05,.077,7)
 }
 g.scale.setScalar(r)
 return g
}
function bell(p,f,c){
 const a=group(p)
 lathe(a,c,0,0,0,[[.289,-.527],[.307,-.434],[.239,-.37],[.183,-.074],[.077,-.006],[.012,0]],12)
 ring(a,gold,0,-.488,0,.28,.027,true,14)
 ball(a,f.glass,0,-.61,0,.079,.136,.078,8)
 return a
}
function candy(p,c,x,y){
 ball(p,c,x,y,0,.259,.245,.233,10)
 for(const a of [-1,1])rod(p,milk,[x+a*.171,y,0],[x+a*.396,y,0],.045,.184,6)
 ring(p,milk,x,y,.195,.124,.043,false,12)
}
function rayFan(p,f,k,c,ink,move){
 const g=group(p)
 if(k==='kite'){
    for(let i=0;i<3;i++){
       const h=loose(group(g,0,.006,.133*i))
       h.rotation.z=i*2.09
       const w=group(h,.438,.512,0)
       ball(w,i===0?ink:i===1?c:0x6ed9db,0,0,0,.413,.229,.164,9)
       for(let b of [-1,1])rod(w,milk,[.254,0,0],[.498,b*.19,.004],.077,.038,7)
       const tail=cord(w,i===2?ink:cream,[[.362,0,0],[.67,.088,.16],[.966,.238,.096],[1.314,.078,0]],.036,14)
       tail.scale.x=.864
       ball(w,navy,-.186,.062,.153,.042)
       ball(w,cream,-.193,.071,.192,.019)
       rod(w,gold,[0,-.106,.089],[.132,-.351,.039],.101,.015,6)
       merge(h);move.push(t=>{h.rotation.z=i*2.094+.573*t;h.position.y=.106*Math.cos(t*1.313+i)})
    }
    star(g,f.glass,0,0,.353,.233,4)
 }else if(k==='whale'){
    const fan=loose(group(g,0,.059,-.126))
    const vane=[[-.036,.092],[-.119,.59],[-.517,.676],[-.502,1.122],[-.143,.998],[0,.858],[.239,1.219],[.433,1.23],[.339,.649],[.116,.506],[.039,.081]]
    for(let j=0;j<5;j++){
      const stick=group(fan);stick.rotation.z=j*tau/5
      flat(stick,j%2?ink:c,vane,.101,.028)
      ball(stick,milk,.203,.902,.134,.06,.063,.066,6)
    }
    merge(fan);move.push(t=>fan.rotation.z=-.421*t)
    ring(g,gold,0,0,.055,.417,.043,false,24)
    leafEnvelope(g,f,.583,sea).position.z=.167
 }else{
   ringPetals(g,.883,ink,c,10)
   for(let i=0;i<3;i++){
     const b=group(g,(i-1)*.545,.183-.283*(i%2),.156+(i%2)*.242)
     const hull=group(b)
     for(let j=0;j<9;j++){
       const a=tau*j/9
       ball(hull,milk,.241*Math.cos(a),.246*Math.sin(a),.082,.215,.202,.215,8)
     }
     ball(hull,0xce8352,0,0,.203,.254,.278,.143)
     for(let s of [-1,1]){
       ball(hull,navy,s*.099,.041,.343,.029,.037,.026,7)
       ball(hull,pink,.152*s,-.032,.313,.038,.018,.017,7)
       ball(hull,0xb37b4f,.217*s,.162,.224,.122,.058,.096,7).rotation.z=.59*s
     }
     ball(hull,berry,0,-.056,.343,.033,.031,.02,6)
     hull.scale.setScalar(.891-i*.036)
     loose(b);merge(b);move.push(t=>{b.rotation.z=Math.sin(t*2.217+i)*.216;b.position.y=.183-.283*(i%2)+.089*Math.sin(t*2.217+i)})
   }
 }
 merge(g,{back:true})
}
function duneBud(p,f,k,c,ink,move){
 const g=group(p)
 if(k==='caravan'){
   const line=[[-1.155,.291,0],[-.571,.022,.08],[0,-.071,.106],[.571,.022,.08],[1.155,.291,0]]
   cord(g,green,line,.053,25)
   for(let i=-2;i<=2;i++){
     const b=loose(group(g,i*.534,-.064+i*i*.072,.155))
     const t=bell(b,f,i%2?c:gold)
     t.scale.setScalar(i===0?1.37:.854)
     const a=group(b,0,-(i===0?.99:.78),0)
     stone(a,ink,0,0,0,.086,.171,.091)
     merge(b)
     move.push(t=>b.rotation.z=.164*Math.sin(3.318*t+i*.461))
   }
   cord(g,wood,[[-1.144,.31,0],[-.665,.701,0],[0,1.013,0],[.665,.701,0],[1.144,.31,0]],.029,22)
   for(let i=-3;i<=3;i++){
     const x=.268*i
     const h=cyl(g,i%3?ink:c,x,.823-.437*Math.abs(x),0,.151,.342,.011,4)
     h.scale.z=.016
   }
 }else{
   const head=loose(group(g))
   ringPetals(head,.969,c,ink,k==='bloom'?11:8)
   if(k==='bloom'){
     moon(head,gold,0,.041,.211,.435)
     star(head,f.glass,.22,.161,.302,.209,4)
   }else{
     ball(head,gold,0,.018,.117,.41,.398,.178,14)
     ring(head,berry,0,0,.26,.362,.037,false,23)
     for(let i=0;i<12;i++)ball(head,milk,.271*Math.cos(tau*i/12),.271*Math.sin(tau*i/12),.273,.031)
     const hand=group(head,0,0,.303)
     bar(hand,navy,[0,0,0],[0,.29,0],.046);star(hand,berry,0,0,.04,.136,6)
   }
   merge(head)
   move.push(t=>head.rotation.z=k==='sand'?-t*.158:.113*Math.sin(.688*t))
 }
 merge(g)
}
function frozen(p,f,k,c,ink,move){
 const g=group(p)
 if(k==='chime'){
   const a=Array.from({length:7},(_,j)=>[(j-3)*.39,.928-(j-3)**2*.093,Math.cos(j*.831)*.082])
   cord(g,green,[[0,-.821,0],[-1.206,-.096,0],...a,[1.214,-.137,0],[0,-.821,0]],.051,28)
   for(const [i,v] of a.entries()){
      const b=loose(group(g,...v))
      bell(b,f,i%2?c:ink).scale.setScalar(.677)
      const L=.511+.104*i
      cyl(b,gold,0,-L*.5,0,.015,L,.014,5)
      stone(b,i%2?f.phosphor.blue:f.glass,0,-L-.174,0,.113,.213,.104)
      merge(b)
      move.push(t=>b.rotation.z=.149*Math.sin(2.436*t+i*1.03))
   }
   star(g,f.glass,0,1.201,0,.231,5)
 }else{
   ringPetals(g,.796,c,ink,8)
   star(g,f.phosphor.blue,0,0,.217,.47,6)
   for(let j=0;j<2;j++){
      const b=loose(group(g))
      ring(b,j?f.phosphor.blue:gold,0,0,0,1.087+j*.184,.031,false,36)
      star(b,j?gold:cream,0,1.087+j*.184,0,.177,4)
      merge(b);move.push(t=>b.rotation.set(.41*Math.sin(t*.973+j),.49*Math.sin(t*.69+j),j?-t*.54:t*.736))
   }
 }
 merge(g)
}


function tidal(p,f,k,c,ink,move){
 const g=group(p)
 if(k==='jelly'){
   const h=loose(group(g,0,.231,0))
   lathe(h,c,0,0,0,[[.92,0],[1,.188],[.798,.621],[.341,.836],[.012,.884]],20)
   for(let i=0;i<12;i++){
     const a=group(h,0,0,0,tau*i/12)
     ball(a,i%2?ink:cream,0,.004,.89,.229,.201,.153,9)
     const L=.714+.354*Math.cos(i*2)
     cord(a,i%2?c:gold,[[0,0,.913],[.053,-L*.44,.771],[.134,-L,.915]],.021,10)
     ball(a,f.phosphor.blue,.135,-L,.913,.063,.114,.066,7)
     ball(a,f.phosphor.peach,0,.481,.879,.043,.073,.066,7)
   }
   ball(h,f.glass,0,.079,0,.561,.425,.551,12)
   merge(h,{back:true})
   move.push(t=>{h.position.y=.231+.177*Math.sin(2.732*t);h.rotation.y=t*.363})
 }else if(k==='fawn'){
   const twig=group(g,0,-.49,.073)
   const roots=[[0,-.26,0],[.492,.36,0],[.877,.677,.073],[1.114,1.639,.096]]
   for(const v of [-1,1]){
     const s=group(twig,0,0,0,v<0?pi:0)
     for(let j=1;j<4;j++)rod(s,gold,roots[j-1],roots[j],.113-.021*j,.092-.021*j)
     for(const [i,a] of [[.414,1.22,0],[.736,1.837,0],[1.415,1.159,0],roots[3]].entries()){
       if(i<3)rod(s,brass,roots[1+Number(i>0)],a,.063,.024)
       ball(s,i%2?f.phosphor.peach:f.phosphor.blue,...a,.095,.173,.099,10)
       leaf(s,a[0]-.099,a[1]-.223,0,pi*.5,.57,.357,i%2?ink:c)
     }
   }
   moon(g,f.glass,0,.17,.248,.391,.132);star(g,ink,.216,.322,.331,.169,4)
 }else if(k==='conch'){
   for(let i=-5;i<=5;i++){
     const b=group(g,0,-.812,0)
     b.rotation.z=i*.224
     ball(b,i%2?ink:c,0,.85,0,.177,.951,.186,10)
     ball(b,f.glass,0,1.557,.145,.042,.061,.035,6)
   }
   ring(g,gold,0,-.378,.223,.422,.061)
   ball(g,f.phosphor.blue,0,-.39,.278,.364,.349,.363,13)
 }else{
   for(let s of [-1,1]){
     const h=group(g)
     h.rotation.z=-.332*s
     rod(h,green,[0,-.742,0],[.7*s,.116,0],.142,.122,9)
     ball(h,c,s*.708,.132,.074,.287,.264,.161)
     for(let a of [-1,1])ball(h,ink,.732*s+.156*a,.372,.083,.126,.332,.109).rotation.z=-a*.466
   }
   candy(g,c,0,.211)
   candy(g,ink,.041,.764)
 }
 flower(g,0,-.844,.161,.577,ink,f.glass)
 merge(g)
}
function flourish(f,m){
 const {k,art}=m,[x,z,dir]=plots[k],area=episodes[k].area
 const g=group(f.country[area].g,x,floor(x,z)+.251,z,dir)
 const q=dice(art+1),move=[]
 const c=plants[k].ink,accent=leavesByHand[m.b],stem=leavesByHand[m.a]
 const growing=m.status==='bud'
 const trunk=group(g)
 for(let i=0;i<9;i++){
   const a=i*tau/9
   leaf(trunk,0,0,0,a,.229+.461*q(),.547+.34*q(),shades[i%5],.326)
   if(i%2===0)flower(trunk,.549*Math.sin(a),.146,.549*Math.cos(a),.224,i%3?accent:stem,f.glass,6)
 }
 const bend=(m.a%2?1:-1)*(.243+q()*.164)
 const stalk=[[0,.031,0],[bend,.801,.058],[-.131,1.293,-.097],[0,1.762,0]]
 cord(trunk,deep,stalk,.108,23)
 cord(trunk,green,stalk.map(([x,y,z])=>[x-.047,y,z+.05]),.079,21)
 if(area==='dune'){
    ball(trunk,green,0,.877,-.106,.404,.958,.299,12)
    for(const a of [1,-1]){
      ball(trunk,a===1?lime:deep,a*.411,.989,-.111,.294,.489,.181,10).rotation.z=-a*.989
      for(let i=0;i<9;i++)ball(trunk,gold,.224*a,.339+i*.115,.159,.029,.043,.024,7)
    }
 }
 for(const s of [-1,1]){
   leaf(trunk,bend,.781,0,s*1.753,.411+q()*.197,.928,shades[(m.b+s+6)%5],.35)
   leaf(trunk,0,.538,.089,s*1.184,.137,.748,s>0?stem:accent,.283)
 }
 const crown=group(g,0,2.528,0),base=group(g)
 // An envelope near the roots is a visual cue that this flower has a story.
 const note=leafEnvelope(base,f,.453,accent)
 note.position.set(.113,.471,.781);note.rotation.x=-.117;note.rotation.z=-.186
 merge(trunk);merge(base)
 if(growing){
   ball(crown,green,0,-.161,0,.684,.971,.68)
   for(let i=0;i<6;i++){
      const o=group(crown,0,0,0,tau*i/6)
      ball(o,i%2?stem:c,0,.048,.424,.363,.796,.272,9).rotation.x=-.162
   }
   ball(crown,f.glass,0,.791,0,.114,.151,.118,9);merge(crown)
 }else{
   const shape=({plain:rayFan,dune:duneBud,glacier:frozen,marsh:tidal})[area]
   shape(crown,f,k,c,accent,move)
   const motes=group(g,0,2.151,0)
   for(let j=0;j<11+(art%8);j++){
     const r=1.249+q()*.504,a=q()*tau
     const b=group(motes,r*Math.sin(a),q()*2.837-1.239,r*Math.cos(a),a)
     if(j%4)stone(b,j%3?f.glass:f.phosphor.blue,0,0,0,.046,.067,.046)
     else star(b,accent,0,0,0,.079,4)
   }
   merge(motes,{cast:false})
   move.push(t=>{motes.rotation.y=t*.288;motes.position.y=2.192+.146*Math.sin(t)})
   const halo=light(g,c,0,2.362,.44,4.77,.142)
   move.push(t=>halo.material.opacity=(.091+.066*Math.sin(t*1.266))*(1+f.sky.material.uniforms.night.value))
 }
 const update=t=>{
   const s=growing?.627:1
   crown.position.y=2.528*s
   crown.scale.setScalar(s)
   trunk.scale.setScalar(s)
   crown.rotation.z=.051*Math.cos(t*1.172+art)
   crown.rotation.y=.122*Math.sin(t*.887)
   for(const cb of move)cb(t)
 }
 return {g,update,m,point:g.position.clone().add(V(0,growing?.917:1.782,0)),radius:growing?.927:1.614}
}
export function roadside(f){
 const live=new Map()
 const dispose=k=>{
   const {g}=live.get(k)
   g.traverse(a=>{if(a.isSprite)a.material.dispose()})
   g.parent?.remove(g);clear(g);live.delete(k)
 }
 return {
   sync(w){
     const plots=w.gardens?.plots
     for(const [k,v]of live){
       if(v.m.id!==plots?.[k]?.id||v.m.status!==plots?.[k]?.status||v.m.art!==plots?.[k]?.art)dispose(k)
     }
     for(const m of activePlants(w))if(m.bud&&!live.has(m.k))live.set(m.k,flourish(f,m))
   },
   update(t,memory,camera){
     for(const {g,point,update} of live.values()){
       g.visible=!memory&&camera.distanceToSquared(point)<120*120
       if(g.visible&&g.parent.visible)update(t)
     }
   },
   camera(k,width,height){
     const v=live.get(k)
     if(!v)return null
     const {x,y,z}=v.point
     return {x,y,z,yaw:plots[k][2],pitch:.217+clamp(height/width-1,0,1.18)*.195,dist:(v.m.flower?7.941:5.027)*clamp((height/width)*.80,1,1.987)}
   },
   hit(ray){
     const pt=V()
     for(const [k,{point,radius,g}] of live){
       if(g.visible&&g.parent.visible&&ray.origin.distanceToSquared(point)<49*49&&ray.intersectSphere(new T.Sphere(point,radius),pt))return k
     }
     return null
   }
 }
}
