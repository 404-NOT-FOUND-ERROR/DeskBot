import {openingDetail,roundWindow,counterBay} from './bays.js'
// The small outbuildings. Each profession has a roofline readable from
// across the water. No navigation data is inferred from these triangles.
import {T,pi,tau,cyl,box,ball,bar,rod,grid,flat,stone,ring,cord,star,moon,group,loose,merge,
  dice,shade,blend,brass,gold,wood,red,dark,cream,navy,green} from './form.js'
const nut=0x7d3f31,cedar=0xb35e3e,chalk=0xfff5dc,shell=0xffc887,sage=0x419573
const plaster=[0xffd59a,0xffe2b8,0xffebca,0xffdea3]
export const roofs={
 baker:[0xc94a35,0xff9653,0x126665,0xffcd68],
 frog:[0x478d3d,0x91c942,0x247d69,0xf76671],
 botany:[0x1b9673,0x70bb96,0x46776a,0xff7693],
 maker:[0x276d7e,0x51aaa0,0x923f2c,0xffb74f],
 sky:[0x28375f,0x5063a3,0x265e74,0xf7ba50]
}
export const tone=h=>roofs[h.style==='frog'?'frog':h.field]||roofs.baker
export function flower(p,x,y,z,hue,k=1){
 const f=group(p,x,y,z)
 f.scale.setScalar(k)
 for(let j=0;j<6;j++){
   const a=j*pi/3
   ball(f,hue,.113*Math.cos(a),.113*Math.sin(a),0,.091,.091,.081,7)
 }
 ball(f,gold,0,0,.075,.075)
 return f
}
export function sprout(p,x,y,z,hue,size=.69){
 const r=group(p,x,y,z,.159)
 r.scale.setScalar(size)
 cyl(r,0xd66a44,0,.186,0,.294,.365,.214)
 cyl(r,0xf18c4f,0,.323,0,.315,.101,.314)
 cyl(r,nut,0,.367,0,.282,.042)
 for(let j=0;j<7;j++){
   const a=group(r,0,.36,0,j*2.416)
   ball(a,[0x82b644,0x368452,0x55a070][j%3],0,.174,.185,.106,.275,.101,7).rotation.x=.83
 }
 rod(r,sage,[0,.4,0],[0,.972,.009],.028)
 flower(r,0,.976,.065,hue)
}
export function bread(p,x,y,z,size=1){
 const g=group(p,x,y,z,-.36)
 g.scale.setScalar(size)
 ball(g,0xe39239,0,.032,0,.338,.206,.228)
 for(const s of [-1,0,1])ball(g,shell,s*.138,.183,.03,.044,.044,.116,7).rotation.y=-.34
}
export function pinion(p,x,y,z,size=.21,tint=brass){
 const g=group(p,x,y,z)
 g.scale.setScalar(size)
 ring(g,tint,0,0,0,.755,.225)
 for(let j=0;j<9;j++){
   const a=group(g);a.rotation.z=j*tau/9
   box(a,tint,0,.994,0,.309,.395,.253)
   if(j%3===0)box(a,tint,0,.36,0,.151,.689,.173)
 }
 ball(g,gold,0,0,.052,.263,.245,.214)
 return g
}
function arch(p,c,x,y,z,w,h,d=.059){
 const r=w/2,b=h-r
 const sh=new T.Shape()
 sh.moveTo(-r,0);sh.lineTo(-r,b);sh.absarc(0,b,r,pi,0,true);sh.lineTo(r,0);sh.closePath()
 flat(p,c,sh,d,.022).position.set(x,y,z)
}
function opening(p,accent,x,z,w){
 arch(p,wood,x,.228,z,w+.211,2.195)
 arch(p,shade(accent,.46),x,.238,z+.087,w,2.088)
 arch(p,accent,x,.253,z+.127,w-.127,2.002)
 const r=w*.257
 ball(p,0xffd678,x,1.643,z+.268,r,r,.041)
 ring(p,gold,x,1.643,z+.284,r,.039)
 for(const k of [-1,1]){
    box(p,nut,x+k*w*.188,.731,z+.224,.033,.906,.026)
    box(p,cream,x+k*w*.423,.77,z+.237,.073,.087,.029)
 }
 ball(p,brass,x+w*.288,.999,z+.288,.082)
 star(p,cream,x,1.643,z+.329,.136)
}
const glow=new T.MeshLambertMaterial({color:0xffdb84,emissive:0xf28a2a,emissiveIntensity:.382})
function casement(p,x,y,z,width,hue){
 const g=group(p,x,y,z)
 g.scale.setScalar(width)
 box(g,nut,0,0,0,1.019,.994,.073)
 box(g,glow,0,0,.046,.894,.866,.081)
 for(const i of [-1,0,1]){
    box(g,cream,0,i*.459,.089,1.011,.074,.073)
    box(g,cream,i*.459,0,.091,.061,.954,.07)
 }
 box(g,wood,0,-.545,.064,1.19,.114,.334)
 for(const s of [-1,1]){
    box(g,hue,s*.597,0,-.025,.185,.987,.082)
    for(let j=-1;j<=1;j++)box(g,shade(hue,.65),s*.597,j*.223,.024,.165,.052,.022)
 }
}
function awning(g,c,x,z){
 const a=group(g,x,2.03,z)
 a.rotation.x=.36
 for(let j=-2;j<=2;j++){
   const u=j*.229,col=j%2?chalk:c
   box(a,col,u,0,.195,.23,.077,.568)
   ball(a,col,u,-.055,.477,.116,.136,.049)
 }
 box(a,wood,0,.064,-.077,1.277,.126,.098)
}
function crown(p,r,animate){
 const [base,light]=tone(r)
 const c=group(p,0,0,0)
 const pos=(a,t)=>{
    const w=.116*Math.sin(4*a-.3)+.071*Math.cos(8*a)
    return [(2.352+.097*Math.sin(5*a))*Math.cos(a)*t,
       2.632+.125*t-.19*Math.sin(t*pi)+t*t*w,1.99*Math.sin(a)*t]
 }
 // A fluted lotus pad. A tiny upturned brim catches the gold stripe.
 cyl(c,0x276450,0,2.464,0,2.073,.281,2.115,36).scale.z=.842
 ring(c,0xb9d462,0,2.363,0,2.093,.074,true,36).scale.y*=.844
 grid(c,base,72,9,(i,t)=>pos(i*tau,t),true)
 const trim=[]
 for(let j=0;j<=72;j++)trim.push(pos(j*tau/72,1))
 cord(c,light,trim,.074,94)
 for(let j=0;j<12;j++){
   const a=tau*j/12
   cord(c,0xb7d96c,[.577,.745,.97].map(t=>{const [x,y,z]=pos(a,t);return [x,y+.012,z]}),.022,6)
 }
 ball(c,light,0,2.579,0,1.936,1.107,1.573,26)
 // Eye turrets carry the silhouette. A gold window and an off-white
 // highlight are separate surfaces, including at a grazing angle.
 for(const s of [-1,1]){
   const eye=group(c,s*.922,3.472,.512,s*.19)
   if(r.k==='crook')eye.scale.set(1.058,.927,1)
   ball(eye,base,0,0,0,.619,.669,.584,16)
   ball(eye,light,0,.018,.059,.597,.626,.566,16)
   ball(eye,0xffeea8,0,.056,.355,.469,.48,.314,16)
   ball(eye,0x2f3b39,-s*.044,.044,.556,.266,.314,.168,16)
   ball(eye,chalk,-s*.044-.061,.159,.692,.074,.081,.06)
   ball(c,0xff9676,s*1.072,3.043,1.151,.205,.091,.086)
 }
 cord(c,0x315441,[[-.443,3.171,1.293],[-.251,3.102,1.366],[0,3.198,1.339],[.251,3.102,1.366],[.443,3.171,1.293]],.039,19)
 for(let j=-1;j<=1;j++)ball(c,base,j*.245,3.681-Math.abs(j)*.054,.097,.089,.044,.144)
 const stem=loose(group(c,-1.654,2.759,-.422))
 rod(stem,green,[0,0,0],[-.414,.694,-.064],.061)
 const bud=group(stem,-.434,.628,-.053)
 for(let j=0;j<7;j++){
   const s=group(bud,0,0,0,tau*j/7)
   ball(s,j%2?0xf36584:0xffa1b1,0,.106,.18,.111,.311,.111).rotation.x=.83
 }
 ball(bud,gold,0,.247,0,.128)
 merge(stem);animate.push(t=>{stem.rotation.z=-.073*Math.sin(t*2.15)})
}
function chef(g,r,animate){
 const [b,l]=tone(r)
 // A glazed pastry spiral sits on an oven-red roof. The crimped pale
 // edge is interrupted by a pale sweep of icing.
 for(let i=0;i<5;i++){
   const size=2.223-i*.303,y=2.588+i*.264
   cyl(g,blend(b,l,i*.21),0,y,0,size-.312,.311,size,34).scale.z=.84
   ring(g,i?0xf08e44:nut,0,y-.147,0,size,.076,true,34).scale.y*=.84
 }
 for(let j=0;j<27;j++){
   const a=j*tau/27
   ball(g,j%3?0xffe0a8:chalk,2.141*Math.sin(a),2.469,1.8*Math.cos(a),.288,.169,.242,8)
 }
 const swirl=[]
 for(let j=0;j<=44;j++){
    const a=j*.379,t=j/44,s=.821-.761*t
    swirl.push([s*Math.cos(a),3.796+t*.647,s*Math.sin(a)])
 }
 cord(g,shell,swirl,.131,51)
 ball(g,red,0,4.569,0,.291,.29,.291)
 cord(g,0x435b31,[[0,4.765,0],[0,4.995,-.083],[.17,5.144,-.095]],.035)
 ball(g,0x60963f,.31,5.08,-.107,.216,.084,.109).rotation.z=-.35
 box(g,0x9d5333,-1.21,3.181,-.552,.513,1.65,.475)
 box(g,0x743b36,-1.21,3.986,-.552,.682,.185,.625)
 smoke(g,animate,-1.21,4.166,-.552)
 bread(g,0,2.465,1.741,1.34)
}
function nursery(g,r,animate){
 const [a,b]=tone(r)
 cyl(g,a,0,2.543,0,2.024,.289,2.174,30).scale.z=.864
 ball(g,b,0,2.595,0,1.887,1.367,1.577,24)
 for(let k=0;k<12;k++){
    const a=tau*k/12
    const pts=[]
    for(let j=0;j<=9;j++){
      const t=j*pi/18
      pts.push([1.912*Math.cos(t)*Math.cos(a),2.598+1.39*Math.sin(t),1.596*Math.cos(t)*Math.sin(a)])
    }
    cord(g,cream,pts,.056,10)
 }
 ring(g,gold,0,3.19,0,1.713,.038,true,30).scale.y*=.84
 for(let j=0;j<13;j++){
   const h=group(g,0,2.428,0,j*tau/13)
   ball(h,j%2?a:0x54a441,0,.124,1.972,.461,.128,.566).rotation.x=.323
 }
 const petal=loose(group(g,0,3.948,0))
 for(let j=0;j<7;j++){
   const h=group(petal,0,0,0,j*tau/7)
   ball(h,j%3===0?0xffadab:0xe95074,0,.204,.531,.343,.649,.186,13).rotation.x=.964
 }
 ball(petal,gold,0,.316,0,.45,.38,.45)
 for(let j=0;j<11;j++)ball(petal,brass,.343*Math.cos(j*.571),.525,.343*Math.sin(j*.571),.071)
 merge(petal);animate.push(t=>{petal.rotation.y=t*.127})
}
function orrery(g,r,animate){
 const [b,l]=tone(r)
 cyl(g,b,0,2.51,0,2.06,.323,2.19,32).scale.z=.852
 ring(g,brass,0,2.57,0,2.106,.083,true,36).scale.y*=.852
 ball(g,l,0,2.66,0,1.943,1.513,1.575,26)
 for(let j=0;j<16;j++){
   const a=j*tau/16
   star(g,j%2?cream:gold,1.867*Math.sin(a),3+.086*Math.sin(j*1.54),1.516*Math.cos(a),j%2?.104:.162,4).rotation.y=a
 }
 const sky=loose(group(g,0,4.121,0))
 ring(sky,brass,0,.067,0,1.079,.06,true).rotation.x=-.934
 ring(sky,gold,0,.035,0,.897,.044,true).rotation.z=.76
 moon(sky,gold,0,.414,0,.754,-.472)
 star(sky,cream,.38,.537,.203,.274)
 ball(sky,0xed7253,-.955,.366,-.41,.129)
 merge(sky,{back:true});animate.push(t=>{sky.rotation.y=.356*Math.sin(t*.562)})
 const scope=group(g,-.875,3.442,1.055,-.583)
 scope.rotation.x=1.153
 cyl(scope,navy,0,.189,0,.248,1.448,.287)
 for(const y of [.13,.66,.96])cyl(scope,brass,0,y,0,y>.72?.42:.298,.16)
 cyl(scope,0x83cec3,0,1.067,0,.328,.074)
}
function sails(g,r,animate){
 const [a,b]=tone(r)
 for(let j=0;j<4;j++){
    const size=2.237-.419*j
    cyl(g,j%2?b:a,0,2.622+.357*j,0,size-.532,.435,size,10).scale.z=.867
 }
 cyl(g,gold,0,4.173,0,.104,.471,.45,9)
 for(const s of [-1,1]){
   const c=group(g,s*1.52,2.712,-.491)
   for(const i of [-1,1]){
      cyl(c,0xb7784a,i*.137,.231,0,.124,1.19+i*.22)
      cyl(c,brass,i*.137,.823+i*.112,0,.142,.111)
   }
 }
 const blades=loose(group(g,0,3.433,1.932))
 pinion(blades,0,0,.106,.33,brass)
 for(let j=0;j<4;j++){
   const p=group(blades);p.rotation.z=tau*j/4
   board(p)
   function board(u){
    box(u,wood,.041,1.073,0,.078,1.764,.081)
    const f=flat(u,j%2?0xfcbe4a:cream,[[.062,.47],[.226,.692],[.501,1.657],[.424,1.896],[.063,1.91]],.058,.031)
    f.position.z=-.059
    for(let i=0;i<3;i++)box(u,cedar,.22,1.154+.325*i,.03,.371,.048,.044)
   }
 }
 merge(blades,{back:true});animate.push(t=>{blades.rotation.z=-t*.624})
}
function smoke(g,animate,x,y,z){
 const p=loose(group(g,x,y,z))
 for(let i=0;i<4;i++){
   const m=ball(p,0xffeacd,0,0,0,.01)
   animate.push(t=>{
      const s=(i*.25+t*.416)%1
      m.position.set(.46*s*s,.118+1.124*s,-.189*s)
      m.scale.setScalar(.156*Math.sin(pi*s))
   })
 }
}


function foundation(g,palette){
 for(const b of [-1,1]){
   for(let j=-3;j<=3;j++)box(g,j%2?0x866460:0x9c7467,j*.533,.123,b*1.327,.527,.249,.254)
   box(g,dark,b*1.701,.132,0,.213,.277,2.591)
 }
 for(let j=-3;j<=3;j++)box(g,j%2?0xc07741:0xdd9957,0,.243,j*.396,3.478,.09,.387)
 box(g,palette[2],0,.212,1.322,3.584,.095,.21)
 box(g,0x8f6353,0,.096,1.556,1.42,.187,.429)
 box(g,0xe6b17c,0,.196,1.483,1.341,.08,.37)
}
function carpentry(g,frame,strip){
 for(const s of [-1,1]){
   for(const t of [-1,1]){
     bar(g,wood,[s*1.624,.123,t*1.221],[s*1.664,2.54,t*1.24],.139)
     cyl(g,brass,s*1.633,.5,t*1.248,.132,.143)
     if(frame){
       bar(g,nut,[s*1.628,.32,t*1.192],[s*1.636,2.31,-t*1.17],.109)
       bar(g,wood,[0,3.612,s*1.37],[t*1.97,2.483,s*1.38],.156)
     }
   }
   box(g,cedar,s*1.634,2.393,0,.208,.217,2.822)
   box(g,wood,0,2.371,s*1.301,3.728,.227,.237)
 }
 if(frame)box(g,cedar,0,3.544,0,.174,.174,3.252)
 if(strip)for(let j=0;j<5;j++)box(g,j%2?0xffdb9f:0xebbc7e,0,.443+j*.296,-1.239,3.197,.293,.168)
}
function scaffold(g){
 for(const x of [-1.91,-.899]){
    bar(g,cedar,[x,.082,1.562],[x,3.237,1.223],.082)
    for(const y of [.245,1.781,2.68])cyl(g,brass,x,y,1.57-y*.1,.081,.099)
 }
 for(let j=0;j<8;j++)box(g,0xe9b16d,-1.405,.363+j*.354,1.536-j*.039,.999,.106,.106)
 for(const x of [1.78,2.007]){
    cyl(g,wood,x,1.243,-.66,.061,2.466)
    cyl(g,wood,x,1.243,1.236,.068,2.466)
 }
 for(const y of [.62,1.71,2.416])box(g,0xe79a53,1.912,y,.31,.59,.105,2.35)
 bar(g,nut,[1.999,.642,1.236],[1.999,2.429,-.646],.069)
 bar(g,nut,[2.011,.634,-.664],[2.011,2.429,1.236],.066)
}
function stacks(g,rng,x,z){
 for(let j=0;j<5;j++)box(g,j%2?0xc5773e:0xe9a358,x,.348+j*.098,z,.339,.088,1.379,rng()*.26)
 const kit=group(g,-1.033,.288,.82,-.32)
 box(kit,0xa4452f,0,.193,0,.646,.369,.395)
 bar(kit,dark,[-.217,.364,0],[-.217,.578,0],.052)
 bar(kit,dark,[.217,.364,0],[.217,.578,0],.052)
 box(kit,wood,0,.577,0,.523,.094,.105)
 box(kit,brass,0,.267,.216,.156,.111,.071)
}
function firepit(g,rng,snow){
 const base=snow?0xe4f3ff:0x3d3242
 for(let i=0;i<25;i++){
   const u=(rng()-.5)*3.229,v=(rng()-.5)*2.521
   const a=stone(g,blend(base,snow?0x97c4df:0x966658,rng()*.59),u,.348+rng()*.156,v,.234+rng()*.271,.08+rng()*.294,.286)
   a.rotation.y=i
 }
 for(const s of [-1,1]){
    bar(g,base,[1.47*s,.31,1.008],[1.414*s,.68+rng()*1.14,1.136],.163,.168)
    bar(g,base,[-1.323,.443,-.671*s],[1.414,.792,.713*s],.199,.186)
 }
}
function wreck(g,r){
 const q=r.damage.type
 if(q==='frost')for(let j=-3;j<=3;j++)ball(g,0xf3fbff,j*.561,.527,1.24,.588,.436+.107*(j%2),.567)
 if(q==='wash')for(let j=0;j<7;j++){
   box(g,0x995b40,-.984+j*.316,.488,1.265,.231,.898,1.077,j*.172).rotation.z=.447
 }
 if(q==='gust'||q==='sun')for(let k=0;k<7;k++){
    const p=group(g,-1.074+.353*k,.33,1.35,k*.31)
    box(p,k%2?0xb94739:0xff7c43,0,.113+Math.sin(k)*.14,0,.429,.11,.344).rotation.x=k*.8
 }
}
function braces(g,fixes,r){
 for(const s of [-1,1]){
   if(fixes.includes('gust'))for(const x of [-1,1])
     bar(g,0xcd6134,[s*1.79,.421,x*1.19],[s*1.792,2.226,-x*1.19],.147)
   if(fixes.includes('wash')){
     cyl(g,0x7cb4ad,s*1.717,1.24,1.386,.117,2.292)
     for(const y of [.336,1.526,2.114])cyl(g,brass,s*1.717,y,1.386,.139,.113)
   }
   if(fixes.includes('sun'))awning(g,0x16998c,s*1.06,1.539)
 }
 if(fixes.includes('frost'))box(g,0xffedbe,0,2.546,1.463,4.226,.146,.351)
 if(fixes.includes('blaze')){
    // A hooked eave of individual glazed tiles. The two ends of the ridge
    // project beyond the palm leaf, so it reads even on the small inlet.
    const halo=group(g)
    halo.scale.z=.846
    cyl(halo,0x184466,0,2.363,0,2.297,.287,2.412,40)
    for(let j=0;j<32;j++){
      const a=j*tau/32
      const p=group(halo,2.364*Math.sin(a),2.334,2.364*Math.cos(a),a)
      const c=[0x377fa2,0x55b9c1,0x4596ac,0x63c6c0][j%4]
      box(p,c,0,.06,-.123,.436,.212,.538).rotation.x=.28
      cyl(p,0x23596d,.226,.105,-.131,.085,.592,.086,9).rotation.x=1.876
      ball(p,c,.226,.021,.141,.083,.077,.077)
      ball(p,gold,0,.022,.139,.052)
    }
    star(g,gold,0,2.348,2.183,.172)
 }
}
function facade(g,r){
 const [a,b,c,d]=tone(r),body=r.field==='sky'?0x7888c3:r.field==='maker'?0xe4985e:r.field==='botany'?0xa1cd95:plaster[(r.who||0)%plaster.length]
 box(g,body,0,1.327,0,3.243,2.074,2.461)
 box(g,a,0,.491,0,3.346,.429,2.522)
 for(let j=0;j<3;j++)box(g,j%2?c:a,0,.406+j*.117,0,3.389,.113,2.584)
 for(const s of [-1,1]){
   const aside=group(g,s*1.611,.032,0,s*pi/2)
   casement(aside,0,1.336,.04,.924,c)
   box(aside,a,0,2.083,.146,1.462,.092,.525).rotation.x=.29
   if(r.style==='frog')roundWindow(g,s*1.069,1.39,1.382,.354,glow,c)
   else if(r.field==='sky')roundWindow(g,s*1.079,1.312,1.391,.344,glow,b,true)
   else if(r.field==='baker'&&s===1)counterBay(g,a,bread)
   else if(r.field==='maker'&&s===1)box(g,dark,1.076,1.441,1.231,1.161,1.386,.184)
   else{
     casement(g,s*1.081,1.341,1.274,.717,c)
     box(g,wood,s*1.092,.798,1.396,.861,.261,.337)
     for(let j=-2;j<=2;j++){
        ball(g,j%2?green:0x209676,s*1.096+.156*j,.98,1.438,.114,.145,.142)
        if(j%2)flower(g,s*1.092+.155*j,1.05,1.562,d,.498)
     }
   }
   if(r.phase===6&&r.style!=='frog'&&r.field!=='sky'&&!(r.field==='maker'&&s===1))
     awning(g,s===1?b:a,s*1.089,1.384)
 }
 if(r.phase===6)openingDetail(g,r,tone(r),flower,sprout,pinion)
 opening(g,c,0,1.289,r.k==='crook'?1.118:.983)
 casement(group(g,0,0,-1.274,pi),0,1.415,0,1.067,a)
 if(r.phase===6){
    const pendant=group(g,-1.76,2.195,.51,-pi/2)
    box(pendant,nut,0,.078,.386,.091,.108,.876)
    cyl(pendant,brass,0,-.11,.651,.032,.37)
    ball(pendant,d,0,-.416,.651,.224,.289,.233)
    cyl(pendant,gold,0,-.693,.648,.084,.13)
    if(r.field!=='botany')sprout(g,1.546,.081,1.426,d,.586)
 }
}
export function roofline(parent,r,animate){
 const colors=tone(r),rng=dice(6157+r.who*133)
 const g=group(parent,0,0,-.276)
 if(r.phase<=1)return
 if(r.phase===2){
   for(const s of [-1,1])for(const b of [-1,1]){
     cyl(g,wood,s*1.559,.368,b*1.357,.088,.932)
     cyl(g,cream,s*1.559,.744,b*1.357,.118,.169)
   }
   for(const s of [-1,1]){
     cord(g,gold,[[-1.559,.67,s*1.356],[0,.433,s*1.356],[1.559,.67,s*1.356]],.032)
     cord(g,gold,[[s*1.559,.716,-1.357],[s*1.559,.493,0],[s*1.559,.716,1.357]],.032)
   }
   stacks(g,rng,1.124,.215)
   return
 }
 foundation(g,colors)
 const d=r.damage
 if(d?.type==='blaze'&&d.left===4){
    firepit(g,rng,false)
    return
 }
 if(!d&&r.phase===3||d?.type==='blaze'&&d.left===3){
   stacks(g,rng,1.172,.348)
   for(let j=-2;j<=2;j++)box(g,wood,j*.441,.336,.082,.081,.129,2.381)
   return
 }
 const stucco=!d&&r.phase>=5||d&&d.left===1
 carpentry(g,!stucco,!!d&&d.left>=2)
 if(stucco)facade(g,r)
 if(!d&&r.phase>=5){
   const roof=r.style==='frog'?crown:({baker:chef,botany:nursery,sky:orrery,maker:sails}[r.field]||chef)
   roof(g,r,animate)
   if(r.fixes?.length)braces(g,r.fixes,r)
 }
 if(d&&d.left>1&&d.type!=='blaze')wreck(g,r)
 if(d||r.phase<6)scaffold(g)
 if(!stucco)stacks(g,rng,1.163,.043)
}
