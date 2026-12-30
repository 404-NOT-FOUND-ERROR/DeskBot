// Shared shores are open-air structures. Keep the feet of every support
// inside the reserved rectangle of the surveyed site. Moving parts have
// independent pivots, while the rest batches with the quay.
import {T,pi,tau,group,box,bar,cyl,rod,ball,stone,cord,ring,star,moon,flat,grid,merge,loose,
 shade,cream,brass,gold,wood,sea,navy,red,dark} from './form.js'
import {sprout,flower,pinion} from './roofline.js'
const aqua=0x40c9c9,ivory=0xfff7da,ochre=0xd77b43,leaf=0x68a934,koi=0xf55949,sage=0x208b75,
  grape=0x9f5492,rose=0xff8087,wine=0xad4558,nut=0x793f36,cedar=0xb56636,teal=0x197886,periwinkle=0x688ed9
const glint=new T.MeshLambertMaterial({color:0xffea84,emissive:0xffd264,emissiveIntensity:.53})
function pool(g,h,c,r=1.537){
   const a=group(g,0,0,-.25)
   const colors=[0xeadab2,0xb0dfd1,0xffe9bb,0xbcd7c4]
   cyl(a,c,0,h*.477,0,r,.892*h,r*.96,28).scale.z*=.835
   for(let i=0;i<22;i++){
      const t=i*tau/22,x=r*Math.sin(t),z=.832*r*Math.cos(t)
      box(a,colors[i%4],x,h*.5,z,r*(.283-.036*Math.sin(t)**2),h,.245,t)
   }
   ring(a,brass,0,h-.034,0,r+.108,.039,true,32).scale.y*=.843
   cyl(a,aqua,0,h-.109,0,r-.047,.062,r-.056,36).scale.z*=.836
   for(let j=0;j<3;j++){
      ring(a,0xacefd8,.315,h-.069,.382,.143+.207*j,.021,true).scale.y*=.624
      stone(a,j%2?cream:0xabd299,1.455-.213*j,.182,.353+.328*j,.286,.134,.142)
   }
}
function post(g,x,y,z,c=wood){
 cyl(g,c,x,y*.5,z,.092,y,.147,9)
 for(const b of [.279,.434,y-.24,y-.097])cyl(g,b<.31?dark:gold,x,b,z,.149,.081,.159,9)
 ball(g,brass,x,y+.017,z,.106)
}
function flag(g,x,y,z,c){
 rod(g,wood,[x,y,z],[x,y+1.513,z],.044)
 ball(g,gold,x,y+1.527,z,.078)
 const h=group(g,x,y+1.425,z,.385)
 flat(h,c,[[0,0],[.631,-.218],[0,-.407]],.033,.011)
 star(h,ivory,.186,-.187,.058,.106,4)
}
function packageBox(g,r){
 const {bundle,common}=r
 const t=group(g,1.151,.026,.971,-.212)
 box(t,nut,0,.096,0,.818,.139,.574)
 for(const a of [-1,1])for(const j of [0,1]){
   box(t,cedar,a*.412,.18+j*.131,0,.067,.114,.581)
   box(t,j?ochre:wood,0,.18+j*.131,a*.299,.889,.115,.046)
   ball(t,gold,.367*a,.18+j*.131,.328,.024)
 }
 if(!bundle)return
 if(common==='well'||common==='chimes'){
    for(let i=0;i<3;i++)box(t,common==='well'?0xd47149:0x7bb4d2,0,.224+i*.155,0,.721,.148,.412,-.1+.125*i)
    for(const s of [-1,1])box(t,cream,.21*s,.553,0,.058,.046,.444,.152)
 }else{
   for(let j=0;j<6;j++)ring(t,j%2?common==='garden'?leaf:brass:0xf5d076,0,.219+j*.053,.011,.209,.039,true).scale.x*=1.59
   rod(t,gold,[-.28,.31,.227],[-.28,.493,-.092],.027)
 }
}
function perched(g,x,y,z,k,yaw,action,c=koi){
 const a=group(g,x,y,z,yaw)
 a.scale.setScalar(k)
 const body=group(a)
 for(let j of [-1,1])rod(a,ochre,[j*.134,.014,0],[j*.123,.312,0],.027)
 ball(body,c,0,.449,0,.377,.388,.45)
 ball(body,ivory,0,.401,.233,.317,.312,.304)
 for(let j of [-1,1]){
    ball(body,shade(c,.81),j*.321,.49,-.026,.113,.196,.307).rotation.x=-.47
    ball(body,navy,j*.156,.588,.42,.043,.054,.052)
 }
 ball(body,gold,0,.471,.528,.094,.054,.11)
 for(let j of [-1,1])ball(body,c,j*.082,.828,.021,.057,.114,.068).rotation.z=-j*.49
 ball(body,c,0,.534,-.438,.154,.126,.359).rotation.x=.363
 merge(body);loose(body)
 action.push(t=>{body.rotation.y=.257*Math.sin(t*1.873);body.rotation.x=.027+.078*Math.cos(t*3.025)})
}
function nursery(g,r,animate){
 const {phase}=r
 pool(g,.466,sea)
 if(phase<4)return
 const stand=group(g,-.238,0,-.135,-.168)
 for(const s of [-1,1]){
    for(const b of [-1,1])bar(stand,nut,[s*.839,.296,b*.565],[0,1.961,b*.565],.166)
    bar(stand,brass,[s*.603,.899,-.693],[s*.603,.899,.663],.09)
 }
 const wheel=group(stand,0,1.895,0)
 for(const s of [-1,1]){
    ring(wheel,wood,0,0,s*.328,1.42,.097,false,36)
    ring(wheel,ochre,0,0,s*.336,1.312,.04,false,36)
    ring(wheel,brass,0,0,s*.34,.402,.064)
    for(let j=0;j<12;j++){
       const p=group(wheel,0,0,s*.334)
       p.rotation.z=j*tau/12
       box(p,j%2?0xc27632:0xe6974f,0,.782,0,.111,1.268,.097)
       ball(p,gold,0,1.414,s*.074,.061)
    }
 }
 for(let j=0;j<24;j++){
    const p=group(wheel)
    p.rotation.z=j*tau/24
    box(p,j%2?red:cedar,0,1.425,0,.137,.217,.816)
 }
 rod(stand,wood,[0,1.896,-.767],[0,1.896,.875],.205)
 const n=pinion(wheel,0,0,.612,.313,gold)
 n.rotation.z=.152
 ball(wheel,koi,0,0,.828,.191)
 merge(wheel,{back:true});loose(wheel)
 animate.push(t=>wheel.rotation.z=phase>=6?t*.457:.246)
 if(phase<5)return
 const trellis=group(g,0,0,-1.051)
 for(let b of [-1,1]){
    post(trellis,b*1.398,3.474,0)
    bar(trellis,ochre,[b*1.398,2.387,.014],[b*.631,3.518,.01],.093)
 }
 for(let j=0;j<8;j++){
    box(trellis,wood,(j-3.5)*.422,3.535,.288,.129,.155,1.58)
    bar(trellis,brass,[(j-3.5)*.422,3.54,.886],[(j-3.5)*.422,3.44,.886],.15)
 }
 for(const s of [0,.852])box(trellis,cedar,0,3.396,s,3.542,.176,.148)
 if(phase<6)return
 for(let j=0;j<21;j++){
    const x=1.52*Math.cos(j*1.761),z=.313+.632*Math.sin(j*1.761)
    ball(trellis,shade(j%2?leaf:sage,1+.17*Math.sin(1.79*j)),x,3.67+.119*Math.sin(j*1.167),z,.336,.273,.316,7)
    if(j%2===0)flower(trellis,x,3.848,z+.213,j%3?rose:gold,.787)
 }
 for(const b of [-1,1])for(let j=0;j<6;j++){
    const x=b*(1.533-.194*Math.cos(j*1.131)),y=3.419-j*.23
    ball(trellis,j%2?leaf:sage,x,y,.551,.159,.203,.178,7)
    if(j%3===1)flower(trellis,x,y,.746,rose,.58)
 }
 for(let j=0;j<5;j++){
    const s=j%2?1:-1,x=s*(1.39-.207*(j%3)),z=.181+j*.155
    ball(g,leaf,x,.439,z,.304,.042,.23)
    if(j>1)flower(g,x,.557,z,j===2?rose:gold,.622)
 }
 for(const s of [-1,1])sprout(g,s*1.586,.057,-.523,s>0?koi:gold,.918)
 perched(g,-.876,3.871,-.353,.974,.492,animate,0x338ea1)
 for(let i=0;i<9;i++){
    const a=loose(ball(g,0x9eede5,0,0,0,.082,.169,.093))
    animate.push(t=>{
       const y=(t*.938+i/9)%1
       a.position.set(-1.47+.183*Math.sin(i*1.59)-.153*y*y,1.321-.891*y*y,-.23+.44*Math.cos(i*2.17))
    })
 }
}
function copperLily(g,r,animate){
 const {phase}=r
 pool(g,.59,0xbf704c)
 if(phase<4)return
 const p=group(g,0,0,-.347)
 cyl(p,sage,0,1.64,0,.162,2.664,.284)
 for(let j=0;j<6;j++){
    const z=group(p,0,0,0,j*tau/6)
    cord(z,j%2?teal:0x2c9a82,[[0,.456,.766],[0,.967,.39],[0,1.938,.249],[0,2.926,.844]],.094)
    ball(z,leaf,0,1.587,.436,.198,.37,.085).rotation.x=.52
    ball(z,gold,0,1.88,.609,.071)
 }
 for(const y of [.637,1.193,2.121,2.509])ring(p,brass,0,y,0,y>2?.333:.379,.059,true)
 const tube=group(p,0,2.328,0,.799)
 cord(tube,brass,[[0,0,.121],[0,.093,.661],[0,-.014,1.225],[0,-.24,1.36]],.087)
 ring(tube,gold,0,-.233,1.352,.11,.046,true)
 for(const s of [-1,1])sprout(g,s*1.54,.037,-.26,s===1?rose:gold,1.088)
 if(phase<5)return
 for(let j=0;j<10;j++){
    const a=tau*j/10
    const h=group(p,0,2.423,0,a)
    const rim=j%2?1.073:1.291
    const path=(u,v)=>{
       const w=(u-.5)*2
       const q=.877*Math.sin(v*pi)**.702
       return [w*q*.862,rim*v**1.7-.14*Math.cos(v*1.467)+w*w*.213*q,.114+v*1.905]
    }
    grid(h,j%2?wine:grape,12,12,path)
    const inner=group(h,0,.039,0)
    grid(inner,j%2?0xff8176:0xffad79,12,12,path)
    inner.scale.x=.937
    for(const u of [0,.5,1])cord(h,u===.5?ivory:gold,Array.from({length:11},(_,i)=>path(u,i/10)),u===.5?.021:.035)
    ball(h,gold,0,rim-.014,2,.115,.115,.122)
 }
 if(phase<6)return
 const dew=loose(group(p,0,3.62,0))
 ball(dew,aqua,0,-.072,0,.42,.431,.434)
 cyl(dew,0x6de2dc,0,.264,.006,.012,.721,.413,18)
 ball(dew,ivory,-.197,.084,.304,.058,.122,.056)
 for(let i=0;i<8;i++)star(dew,glint,.902*Math.cos(i*tau/8),.45*Math.sin(i*3.173),.789*Math.sin(i*tau/8),.081,4)
 merge(dew);animate.push(t=>{
    dew.rotation.y=t*.228
    dew.position.y=3.636+.161*Math.cos(t*2)
 })
 for(let j=0;j<3;j++){
    const a=loose(ball(tube,0x84e4e6,0,0,1.36,.058))
    animate.push(t=>{
       const u=(t*.89+j/3)%1
       a.position.y=-.33-u*u*1.47
       a.scale.set(.085,.119+u*.103,.081)
    })
 }
 perched(g,-1.133,.58,.591,.814,.351,animate,0x7a73d9)
}


function observatory(g,r,animate){
 const {phase}=r
 const p=group(g,0,0,-.331,.106)
 for(const [y,t,m,h] of [[.13,navy,1.672,.236],[.263,brass,1.628,.077],[.37,teal,1.515,.158],[.455,periwinkle,1.348,.044]]){
   cyl(p,t,0,y,0,m,h,m+.054,28).scale.z*=.89
 }
 for(let i=0;i<24;i++){
    const q=group(p,0,0,0,i*tau/24)
    box(q,i%3?cream:gold,0,.489,1.17-.114*Math.cos(i*tau/12),.065,.049,i%3?.11:.29)
 }
 if(phase<4)return
 for(const s of [-1,1]){
   post(p,1.292*s,2.217,0,navy)
   cyl(p,0x869bed,s*1.292,.873,0,.169,.936,.271,7)
   ring(p,brass,s*1.292,1.312,0,.193,.032,true)
   ball(p,gold,s*1.292,2.147,.098,.168)
 }
 const center=group(p,0,2.256,0)
 for(const a of [-.399,.409]){
    const ringBase=group(center,0,0,0,a)
    ring(ringBase,teal,0,0,0,1.482,.092,false,36)
    ring(ringBase,gold,0,0,.068,1.493,.033,false,36)
    for(let j=0;j<9;j++){
       const line=group(ringBase)
       line.rotation.z=(j-4)*.326
       ball(line,j%2?0x98f4eb:brass,0,1.504,0,.086,.12,.103)
    }
 }
 if(phase<5)return
 for(let i=0;i<8;i++){
    const dx=(i-3.5)*.32
    const dy=Math.sqrt(1.43**2-dx**2)
    const x=dx*.927
    const pivot=group(center,x,dy,-dx*.371)
    const h=.241+Math.abs(i-3.5)*.23
    cyl(pivot,cream,0,-.139,0,.013,.279)
    cyl(pivot,gold,0,-.244,0,.126,.099,.111,8)
    cyl(pivot,i%2?0x93ddd8:0x77caee,0,-.266-h*.349,0,.104,h*.721,.108,6)
    cyl(pivot,ivory,0,-.233-h*.802,0,.117,.282,.008,6)
    merge(pivot);loose(pivot)
    animate.push(t=>{pivot.rotation.z=.088*Math.cos(t*2.541+i*.68)})
 }
 const o=group(center)
 ring(o,brass,0,0,0,.899,.053,false,32)
 for(let j=0;j<8;j++){
    const a=j*tau/8
    star(o,cream,.907*Math.sin(a),.907*Math.cos(a),.125,.098,4)
 }
 merge(o);loose(o)
 animate.push(t=>o.rotation.y=t*.444)
 if(phase<6)return
 const shine=group(center)
 moon(shine,glint,-.081,.032,.111,.696,-.492)
 star(shine,ivory,.197,.156,.139,.266)
 for(let i=0;i<5;i++){
    const a=i*tau/5
    star(shine,glint,.521*Math.sin(a),.489*Math.cos(a),.228,.071,4)
 }
 merge(shine);loose(shine)
 animate.push(t=>{shine.position.y=.101*Math.cos(t*2.1);shine.rotation.y=.267*Math.sin(t*.961)})
 star(center,gold,0,1.918,0,.269)
 rod(center,brass,[0,1.481,0],[0,1.893,0],.029)
 for(let s of [-1,1])for(let j=0;j<7;j++){
    const q=group(p,(1.024+.444*Math.cos(j*.582))*s,.4,.594-.124*j,.716*j)
    const h=.271+.513*Math.sin(.91*j)**2
    q.rotation.z=s*(.103-.511*Math.sin(j*1.72))
    cyl(q,j%2?0x95f2ed:0x6f9ddc,0,h*.45,0,.101,h,.138,6)
    cyl(q,ivory,0,h+.029,0,.009,.25,.114,6)
 }
 perched(p,-.832,.511,.826,.811,.491,animate,teal)
}
function windLoom(g,r,animate){
 const {phase}=r
 const p=group(g,0,.01,-.327)
 for(let j=0;j<11;j++){
   const x=(j-5)*.328
   box(p,j%2?wood:ochre,x,.169,0,.313,.298,2.52-.029*(j-5)**2)
 }
 for(const s of [-1,1]){
   box(p,nut,0,.181,s*1.232,2.017,.209,.109)
   box(p,brass,s*.81,.355,0,.064,.064,2.374)
 }
 if(phase<4)return
 const crank=group(p,0,1.37,0)
 for(const s of [-1,1]){
    post(p,s*.982,1.78,0,teal)
    for(let j of [-1,1])bar(p,cedar,[s*.962,.314,j*.872],[s*.962,1.389,0],.168)
    rod(crank,red,[.814*s,0,0],[.93*s,0,0],.799)
    const dial=pinion(crank,s*1.186,0,0,.551,brass)
    dial.rotation.y=pi*.5
    ball(crank,red,1.305*s,.542,0,.16)
 }
 rod(crank,navy,[-1.354,0,0],[1.357,0,0],.108)
 rod(crank,cedar,[-.827,0,0],[.827,0,0],.364)
 for(let j=0;j<14;j++){
    const a=ring(crank,j%3?cream:gold,(j-6.5)*.105,0,0,.522+.056*Math.sin(j),.072)
    a.rotation.y=pi*.506
 }
 merge(crank);loose(crank)
 animate.push(t=>crank.rotation.x=phase<6?0:t*.86)
 if(phase<5)return
 for(const s of [-1,1])post(p,s*1.414,2.689,-.738)
 bar(p,teal,[-1.562,2.55,-.738],[1.562,2.55,-.738],.166)
 const anchor=group(p,0,0,-.671)
 const sail=group(anchor,0,3.794,0)
 // Ribbon lines keep the tether in contact as the paper bird banks.
 for(const s of [-1,1]){
    const half=group(sail)
    half.scale.x=s
    flat(half,s===1?0xe24f3d:0xef8832,[[0,.414],[.856,.738],[1.98,.956],[1.45,-.036],[.846,-.167],[.126,-.749],[0,-.406]],.064,.029)
    flat(half,ivory,[[.359,.202],[1.721,.793],[1.304,.211],[.86,.062],[.193,-.458]],.061,.019).position.z=.077
    flat(half,teal,[[.072,-.713],[.496,-.381],[.648,-.421],[.241,-.821]],.048,.014).position.z=.071
    ball(half,navy,.418,.206,.158,.141,.141,.055)
    ball(half,cream,.366,.25,.225,.037,.038,.019)
    star(half,glint,1.13,.459,.192,.168,4)
    for(let i=0;i<4;i++)ball(half,gold,.769+i*.132,-.046+.057*i,.121,.035)
    cord(sail,s<0?gold:koi,[[s*.643,-.254,.102],[s*.99,-.75,.276],[s*1.66,-.871,.679],[s*1.827,-1.307,.423]],.039)
    cord(anchor,cream,[[0,3.57,.048],[s*.577,2.781,.441],[s*.68,1.413,.952]],.023)
 }
 flat(sail,brass,[[-.17,.164],[.174,.164],[0,-.16]],.081,.013).position.z=.181
 ball(sail,teal,0,.581,.063,.112,.183,.114)
 merge(sail,{back:true});loose(sail)
 animate.push(t=>{
    sail.rotation.z=.121*Math.cos(t*2.433)
    sail.rotation.x=.061*Math.cos(t*1.959)
    sail.position.y=phase<6?3.59:3.912+.165*Math.sin(t*2.138)
 })
 if(phase<6)return
 for(const s of [-1,1]){
    sprout(p,s*1.452,.338,.415,s>0?red:gold,.643)
    const banner=group(p,s*1.424,1.945,-.726)
    flag(banner,0,0,0,s===1?teal:koi)
 }
 perched(p,-.618,.303,1.037,.899,.213,animate,red)
}
export function landmark(g,r,animate){
 if(r.phase<3)return
 const fn={garden:nursery,chimes:observatory,well:copperLily,vane:windLoom}[r.common]
 fn?.(g,r,animate)
 if(r.phase===6)packageBox(g,r)
}
