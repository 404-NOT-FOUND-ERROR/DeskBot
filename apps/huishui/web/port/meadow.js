import {pi,tau,dice,cyl,ball,group,box,stone,rod,cord,ring,flat,lathe,merge,star,moon,wood,cream,navy,red,brass,sea,gold} from './form.js'
import {floor} from './map.js'
import {wildShore,roadbed} from './ranges.js'
import {occlude,pad,keepOpen,focus,lamp,sign} from './outdoors.js'

function mushroom(p,f,x,z,s,c,a=0){
 const g=group(p,x,floor(x,z),z,a)
 pad(x,z,.326+.341*s)
 g.scale.setScalar(s)
 cyl(g,0xf3d7ae,0,.53,0,.314,1.57,.414,9)
 cyl(g,0xe9af7f,0,1.256,0,1.146,.254,.364,11)
 cyl(g,cream,0,1.411,0,1.122,.128,1.153,11)
 ball(g,c,0,1.516,0,1.149,.741,1.136,11)
 for(let i=0;i<9;i++){
   const u=Math.sin(i*tau/9),v=Math.cos(i*tau/9)
   const r=i%2?.749:1.064
   ball(g,i%3?cream:0xffdfa3,u*r,i%2?2.067:1.743,v*r,.13,.083,.12,6)
 }
 if(s>1){
  box(g,wood,0,.422,.392,.416,.842,.166)
  box(g,0x326f72,0,.431,.493,.362,.718,.069)
  ball(g,gold,.113,.442,.556,.04)
  for(const i of [-1,1]){
    const b=group(g,0,.85,0,i*.894)
    cyl(b,wood,0,0,.363,.153,.127,.157,10).rotation.x=pi*.5
    cyl(b,f.glass,0,0,.442,.116,.068,.118,9).rotation.x=pi*.5
    box(b,wood,0,0,.48,.024,.224,.018)
  }
  cyl(g,navy,.44,2.23,-.196,.089,.618,.086,7)
  cyl(g,cream,.44,2.527,-.196,.136,.089,.136,8)
 }
 return g
}
function wishTree(g,f,q){
 const x=-61.206,z=58.318,y=floor(x,z)
 const p=group(g,x,y,z,2.583)
 const bark=0x834a3c
 pad(x,z,1.93)
 const crown=[0xf79c7d,0xffbe7d,0xee6963,0xff8381,0xfb7986]
 cyl(p,bark,0,1.373,0,1.043,6.049,1.476,10)
 for(let i=0;i<12;i++){
   const a=i*tau/12
   const m=group(p,0,0,0,a)
   rod(m,bark,[0,1.716,0],[0,-.461,1.866+q()*.547],.441,.232)
   const s=.68+q()*.45,o=2.714*s
   const h=4.725+q()*1.426
   rod(m,bark,[0,2.34,0],[0,h-.811,o*.76],.489,.298)
   rod(m,bark,[0,h-.861,o*.674],[0,h+.38,o*1.38],.34,.121)
   rod(m,bark,[0,h-1,o*.772],[.843,h+.48,o*.93],.287,.119)
   const c=crown[i%5]
   for(let j=0;j<4;j++){
      const r=1.053+q()*1.046
      stone(m,c,.812*q()-.338,h+q()*1.506,o+q(),r,r*.812,r*.93,1)
   }
   for(let j=0;j<3;j++){
      const u=q()*1.337-.609,b=o+.492*q()+.936
      const l=(q()+.296)*1.217,low=h-l-.764
      rod(m,brass,[u,h+.6,b],[u,low,b],.018)
      if(j===0){
        ball(m,f.glass,u,low,b,.159,.249,.181,8)
        ring(m,gold,u,low,b,.17,.026,true,10)
        cyl(m,gold,u,low-.362,b,.042,.319,.01,6)
      }else{
        box(m,j===1?cream:red,u,low,b,.151,.471,.031)
        box(m,gold,u,low+.154,b,.156,.046,.051)
      }
   }
 }
 for(let i=0;i<18;i++){
   const a=i*2.397,r=2.218*Math.sin(i*.326)
   stone(p,crown[(i*3)%5],r*Math.cos(a),7.236+q()*1.388,r*Math.sin(a),1.878,1.461,1.721,1)
 }
 const gable=group(p,0,.258,1.293)
 box(gable,wood,0,.702,.097,1.223,1.988,.603)
 box(gable,sea,0,.742,.411,.947,1.793,.178)
 moon(gable,0xffd570,0,1.065,.518,.29)
 box(gable,wood,0,.032,.497,1.557,.382,.78)
 ball(gable,gold,.301,.55,.531,.068)
 for(let j=0;j<9;j++){
   const r=group(p,0,.23+(.131*j),0,.91+.491*j)
   box(r,wood,0,0,1.395,.649,.104,.604)
 }
 cyl(p,cream,0,2.196,0,1.762,.121,1.771,13)
 cyl(p,sea,0,2.269,0,1.82,.122,1.786,13)
 const win=group(p,0,2.96,1.118)
 cyl(win,f.glass,0,0,.096,.41,.181,.407,12).rotation.x=pi/2
 ring(win,brass,0,0,.246,.425,.083,false,16)
 box(win,wood,0,0,.29,.818,.052,.031);box(win,wood,0,0,.29,.055,.807,.041)
 merge(p)
 occlude(f,p,9.217,3.454);focus(f,'cedar',p,2.975,4.48)
}
function pinwheel(p,f,x,z,s,q){
 const y=floor(x,z),g=group(p,x,y,z,q()*.81-.191),h=s*2.676
 f.country.plain.scenery.push(g)
 pad(x,z,.319)
 cyl(g,wood,0,h/2,0,.055,h+.426,.083,8)
 const wheel=group(g,0,h,.043)
 const pal=[0xf07647,0xffd064,0x43b59d,0xfcebbb]
 for(let i=0;i<4;i++){
    const m=group(wheel)
    m.rotation.z=i*pi/2
    flat(m,pal[i],[[0,0],[-.433,.604],[.442,.617]],.056,.019)
    flat(m,pal[(i+1)%4],[[0,0],[.438,.61],[.366,.066]],.071,.015).rotation.y=-.33
 }
 ball(wheel,brass,0,0,.11,.123)
 wheel.scale.setScalar(s)
 merge(wheel)
 f.animated.push(t=>{wheel.rotation.z=t*(1.743+s*.894)+z})
}
function kite(p,f,x,z,dx,dz,y,hue){
 const h=floor(x,z)
 pad(x,z,.38)
 const k=group(p,x,h,z)
 cyl(k,wood,0,.365,0,.069,1.4,.071,8)
 const colors=[cream,hue,gold,0x36b5b1]
 const kite=group(p,x+dx,h+y,z+dz,-.18)
 f.country.plain.scenery.push(k,kite)
 kite.rotation.x=.385
 for(let i=0;i<4;i++){
   const pennant=group(kite)
   pennant.rotation.z=pi/2*i
   flat(pennant,colors[i],[[0,0],[0,1.066],[1.066,0]],.027,.014)
 }
 kite.scale.y=1.324
 for(let j=0;j<4;j++){
   const leaf=group(kite)
   leaf.rotation.z=pi/2*j
   box(leaf,wood,0,.53,-.042,.031,1.207,.034)
 }
 star(kite,navy,0,0,.092,.252,4)
 const line=cord(k,cream,[[0,.812,0],[.39*dx,y*.365,.39*dz],[dx,y,dz]],.013,12)
 line.castShadow=false
 const tail=group(kite,0,-1.081,0)
 cord(tail,cream,[[0,0,0],[.278,-.746,-.134],[.891,-1.492,.364],[1.74,-1.747,.128]],.022,12)
 for(const [j,[a,b,c]]of [[.185,-.624,-.124],[.611,-1.193,.174],[1.235,-1.684,.346],[1.721,-1.766,.12]].entries()){
   for(const s of [-1,1]){
     const m=flat(tail,colors[j],[[0,0],[s*.201,-.128],[s*.201,.133]],.017,.01)
     m.position.set(a,b,c);m.rotation.z=.43
   }
 }
 merge(tail)
 f.animated.push(t=>{kite.rotation.z=.189*Math.sin(t*2+x)+.213;kite.rotation.x=.289+.199*Math.cos(t*1.281+z);tail.rotation.x=.213*Math.cos(t*2.263+x)})
}
export function floatingWhale(p,f){
 const g=group(p)
 // Discrete transverse rings maintain the belly silhouette through a tail beat.
 const back=0x37639a,blue=0x4f88b9
 const body=group(g)
 const whale=lathe(body,blue,0,0,0,[[0,-3.827],[.329,-3.427],[.446,-2.56],[.79,-1.968],[1.16,-1.313],[1.436,-.416],[1.477,.46],[1.35,1.482],[1.01,2.206],[.51,2.58],[0,2.703]],22)
 whale.rotation.x=pi/2
 ball(body,0xfff0cd,0,-.489,.531,1.417,1.124,2.138,18)
 for(const s of [-1,1]){
   ball(body,back,1.068*s,.093,1.328,.316,.544,.629,10)
   ball(body,navy,1.332*s,.15,1.413,.126,.209,.213,10)
   ball(body,cream,1.433*s,.267,1.453,.044,.061,.053,7)
   ball(body,0xffae94,1.377*s,-.096,1.111,.042,.099,.16,8)
   for(let i=0;i<6;i++){
      const b=group(body,s*1.394,.555,0)
      b.rotation.y=pi*.5*s
      star(b,i%3===1?gold:cream,i*.346*s-.453*s,.153*Math.sin(i*1.738),-.126*i*.62,.082+.053*(i%2),4)
   }
 }
 const fins=[-1,1].map(s=>{
   const o=group(g,s*1.16,-.312,.336)
   ball(o,blue,s*.984,0,-.508,1.438,.189,.536,13).rotation.y=s*.559
   ball(o,cream,s*1.104,-.069,-.551,1.205,.152,.418,11).rotation.y=s*.559
   return merge(o)
 })
 const tail=group(g,0,.06,-3.241)
 for(const s of [-1,1])ball(tail,blue,s*.769,0,-.453,1.144,.184,.528,12).rotation.y=s*.544
 merge(tail)
 box(body,wood,0,1.376,0,2.052,.208,1.724)
 cyl(body,0xf3c467,0,1.815,0,.664,.946,.721,9)
 cyl(body,red,0,2.62,0,.064,1.012,.94,9)
 for(let i=0;i<5;i++){
    const a=group(body,0,0,0,tau*i/5)
    box(a,navy,0,1.854,.637,.227,.457,.062)
    box(a,f.glass,0,1.869,.694,.179,.29,.038)
 }
 rod(body,wood,[0,3,0],[0,3.909,0],.047)
 box(body,gold,0,3.723,-.373,.05,.33,.737)
 merge(body)
 return {g,pose(time){
   tail.rotation.x=.416+.348*Math.sin(time*2.107)
   for(const [i,m]of fins.entries())m.rotation.z=(2*i-1)*(.182+.349*Math.cos(time*1.881))
   g.rotation.z=.076*Math.sin(time*1.734)
 }}
}
export function grassHills(f){
 const {g,detail}=f.country.plain,q=dice(62944)
 wishTree(g,f,q)
 for(const [x,z,r,c,a]of [[-57.267,59.639,1.836,red,2.719],[-54.879,54.771,1.349,0x7959aa,1.929],[-61.742,53.683,1.51,brass,1.394],
  [-33.749,33.274,1.387,red,-.09],[-62.822,39.157,1.427,sea,.68]]){
   const model=mushroom(g,f,x,z,r,c,a)
   merge(model);occlude(f,model,r*2.236,r*.941)
 }
 const meadow=group(detail)
 // The whole merged copse, and the independent swinging parts, can
 // pass very close to a circling lens at the top of the bend.
 f.country.plain.scenery=[meadow]
 for(let i=0;i<156;i++){
   const x=-70+q()*48,z=20.5+q()*46
   if(wildShore('plain',x,z)<2.211||!keepOpen(x,z,.665)||roadbed(x,z)<4.351)continue
   const n=q()
   if(n<.268)mushroom(meadow,f,x,z,.214+q()*.663,[red,brass,0xad69af][i%3],q()*tau)
   else if(n<.867){
     const h=floor(x,z),r=q()*.835+.448
     pad(x,z,.474+r*.237)
     rod(meadow,wood,[x,h-.361,z],[x+.16,h+1.651*r,z],.183*r,.076,7)
     const c=[0x629d38,0xabc03c,0x579649,0x4ba458,0xd6b146][i%5]
     for(let j=0;j<3;j++)stone(meadow,c,x+.516*r*Math.cos(j*2.09),h+(1.751+j*.253)*r,z+.426*r*Math.sin(j*2.09),r,r*1.036,r,1)
   }
 }
 for(const [x,z,r] of [[-48.679,39.352,.861],[-42.914,47.2,.636],[-51.983,47.439,1.097],[-27.068,45.141,.913],[-38.214,29.679,.927],[-49.517,58.428,1.273],[-34.649,58.623,1.04],[-36.62,55.63,.738]]){
   if(keepOpen(x,z,.141))pinwheel(g,f,x,z,r,q)
 }
 kite(g,f,-34.64,56.236,3.582,-3.684,7.37,red)
 kite(g,f,-39.66,58.15,1.684,-5.642,5.536,0x7768d5)
 kite(g,f,-34.29,31.113,4.134,-1.723,8.215,sea)
 sign(meadow,-43.507,40.764,.11,sea);sign(meadow,-48.633,46.37,-2.2,red)
 for(const [x,z] of [[-63.32,41.251],[-64.098,45.54],[-49.184,55.385],[-37.164,50.442],[-48.536,37.735]]){
  if(!keepOpen(x,z,.141))continue
  lamp(meadow,f,x,floor(x,z),z,sea,.871);pad(x,z,.389)
 }
 merge(meadow)
}
