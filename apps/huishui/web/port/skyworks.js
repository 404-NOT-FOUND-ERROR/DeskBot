// The ride collection. +Z faces the lane, the origin is the centre of
// the foundation. buildRide returns a pure time sampler, never an interval.
// The same meshes drive the town, the close-up inspection and the asset shelf.
import {exhibitRates} from './tidecraft.js'
import {rayPace,cloudRay} from './skates.js'
import {sprout,passenger} from './sprout.js'
import {T,pi,tau,group,loose,mesh,box,ball,cyl,ring,rod,bar,cord,star,moon,merge,
  cream,brass,wood,gold,dark,navy,sea,shade,grid} from './form.js'

const blue=0x29899b,pearl=0xfff9df,mint=0x7bd4b6,berry=0xdf5349,indigo=0x374d80
const circle=(n,f)=>{for(let i=0;i<n;i++){const a=i*tau/n;f(Math.sin(a),Math.cos(a),i,a)}}
function pivot(p,x,y,z) {
  const root=loose(group(p,x,y,z))
  root.userData.sunTrack=true
  return root
}
function starPin(g,x,y,z,r) {
  star(g,gold,x,y,z,r)
  ball(g,cream,x,y,z+r*.136,r*.176,r*.174,r*.121,7)
}
function button(g,c,x,y,z,r,w=.089,n=24) {
  const b=cyl(g,c,x,y,z,r,w,r,n)
  b.rotation.x=pi/2
  return b
}
function podium(g,r,c) {
  cyl(g,0x795154,0,-.344,0,r*.99,1.06,r,32)
  cyl(g,cream,0,.118,0,r,.17,r,32)
  cyl(g,c,0,.226,0,r*.958,.12,r*.976,32)
  ring(g,gold,0,.272,0,r*.931,.038,true,32)
}
// The hinges live between two hoops. Nominal clearances are in scene units.
// The big ring sits near the roofs rather than in front of the passengers.
export const ferris=Object.freeze({shaft:5.625,radius:3.512,platform:.342,drop:1.61,axial:.754,cab:.62,speed:.152})
function landing(g,beam,ink,glass) {
  const W=8.32
  box(g,dark,0,-.471,0,W,1.202,2.347)
  box(g,cream,0,.121,0,W+.051,.182,2.388)
  box(g,beam,0,.226,0,W+.12,.101,2.427)
  // Chamfered step edges and a cane-height entrance. Leave one clear gate.
  for(let j=-11;j<=11;j++){
    box(g,j%3?0xb96e41:0xc6824f,j*.358,.307,0,.351,.07,1.713)
  }
  for(const s of [-1,1]){
    for (const t of [-1,1]){
      const bay=group(g,t*2.535,0,s*1.003,s<0?pi:0)
      box(bay,beam,0,.307,0,3.234,.07,.391)
      box(bay,brass,0,.222,.187,3.236,.064,.06)
    }
    box(g,0xa8603e,0,.253,.923*s,1.899,.093,.246)
    box(g,cream,0,.161,1.128*s,1.899,.101,.177)
    box(g,gold,0,.279,1.05*s,1.902,.038,.037)
    for(const t of [-1,1]){
      // Short rails straddle the accessible break and terminate in cast finials.
      for (const u of [1.012,1.818,3.032,3.91]){
        const post=group(g,t*u,.342,s*.963)
        cyl(post,beam,0,.326,0,.039,.653,.053,8)
        cyl(post,brass,0,.58,0,.063,.07,.063,8)
        ball(post,gold,0,.702,0,.075,.075,.075,8)
      }
      for(const [a,b] of [[1.014,1.82],[3.032,3.911]]){
        for (const h of [.551,.973])rod(g,h<.8?beam:brass,[a*t,h,.963*s],[b*t,h,.963*s],h<.8?.023:.032)
        for(let j=1;j<4;j++)rod(g,beam,[t*(a+(b-a)*j/4),.551,s*.963],[t*(a+(b-a)*j/4),.973,s*.963],.018)
      }
      for (let i=0;i<7;i++) {
        const x=t*(1.271+.41*i)
        ball(g,i%2?gold:glass,x,.22,1.222*s,.046,.049,.026,7)
      }
    }
  }
  for (const t of [-1,1])for(let j=-1;j<=1;j++){
    bar(g,beam,[t*3.973,.345,j*.921],[t*3.973,.932,j*.921],.058)
    if(j<1)rod(g,brass,[t*3.973,.932,j*.921],[t*3.973,.932,(j+1)*.921],.04)
  }
}
function basket(seat,p,k,dye,beam) {
  const {glass,variant}=p, top=0xfff6d7
  // Pivot plate, gold yoke and vent cap. Metal above the roof;
  // no support runs down the centre of a passenger's head.
  for(const s of [-1,1]){
    rod(seat,brass,[0,0,s*.354],[0,-.201,s*.426],.032)
    ball(seat,cream,0,-.009,s*.35,.071,.066,.051,7)
  }
  cyl(seat,gold,0,-.16,0,.12,.093,.195,12)
  const roof=cyl(seat,dye,0,-.233,0,.178,.141,.664,16)
  roof.scale.z*=.914
  const cornice=cyl(seat,top,0,-.318,0,.662,.066,.659,16)
  cornice.scale.z*=.914
  const trim=ring(seat,brass,0,-.352,0,.626,.026,true,16)
  trim.scale.y*=.915
  for(const x of [-1,1])for(const z of [-1,1]){
    bar(seat,beam,[x*.435,-1.21,z*.282],[x*.44,-.335,z*.28],.059,.062)
    ball(seat,glass,x*.44,-.397,z*.28,.053,.063,.056,7)
    cyl(seat,brass,x*.435,-1.136,z*.282,.051,.119,.052,8)
  }
  // A real recessed bench, sill and footwell, open above the mid rail.
  cyl(seat,beam,0,-1.56,0,.486,.1,.378,14).scale.z*=.948
  cyl(seat,wood,0,-1.548,0,.512,.039,.486,14).scale.z*=.93
  ring(seat,dye,0,-1.493,0,.497,.065,true,14).scale.y*=.95
  box(seat,0x864338,0,-1.409,-.125,.672,.065,.378)
  box(seat,0xb56546,0,-1.283,-.308,.647,.235,.078)
  const guest=k%4===2?null:passenger(seat,p,(k+variant)%4)
  const r=.571
  circle(14,(_,__,i,a)=>{
    const angle=a+pi/14,cap=group(seat,r*Math.sin(angle),-1.311,.947*r*Math.cos(angle),angle)
    box(cap,dye,0,-.02,0,.265,.369,.051)
    box(cap,cream,0,.119,.022,.269,.058,.04)
    box(cap,brass,0,-.133,.004,.264,.031,.063)
    if (i%2===0)ball(cap,cream,0,-.007,.044,.026,.026,.016,7)
  })
  ring(seat,top,0,-1.128,0,r,.041,true,14).scale.y*=.946
  for(const s of [-1,1]){
    button(seat,beam,0,-1.294,s*.558,.127,.082,12)
    button(seat,brass,0,-1.294,s*.598,.101,.023,12)
    const emblem=group(seat,0,-1.294,s*.614,s<0?pi:0)
    star(emblem,top,0,0,0,.082,(variant+k)%2===1?4:5)
    const u=group(seat,0,-1.108,s*.421)
    rod(u,brass,[-.35,0,0],[.35,0,0],.025)
    for (const sign of [-1,1])rod(u,beam,[.35*sign,0,0],[.431*sign,.175,-s*.142],.024)
  }
  if(guest) {
    // Passenger's paws close over a shallow inner handrail.
    rod(seat,brass,[-.436,-1.123,.214],[.436,-1.123,.214],.021)
  }
  return guest
}
function wheel(g,p) {
  const {ink,trim,glass,variant}=p
  const {shaft:y,radius:r,axial:w,speed}=ferris
  const n=variant%2?10:8,spokes=n*2
  const beam=variant%2?indigo:0x266074
  const colors=[0xda5251,0xeca333,0x347b99,0x288683,0xdc7440,0x8669a8]
  landing(g,beam,ink,glass)
  for(const sign of [-1,1]){
    const z=1.045*sign
    for (const t of [-1,1]){
      bar(g,beam,[2.422*t,.337,z],[0,y,z],.271,.202)
      bar(g,gold,[2.422*t,.36,z+.107*sign],[0,y,z+.107*sign],.042,.046)
      const boot=group(g,2.403*t,.561,z,sign<0?pi:0)
      box(boot,beam,0,.074,-.008,.527,.601,.346)
      box(boot,brass,0,.381,0,.532,.077,.35)
      box(boot,cream,0,.101,.177,.393,.279,.038)
      star(boot,ink,0,.1,.204,.112,4)
      for (let j=1;j<=5;j++){
        const q=j/6
        button(g,j%2?glass:cream,2.422*t*(1-q),.36+(y-.36)*q,sign*1.188,.064,.061,10)
      }
    }
    // Keep the boarding bay open from the front.
    bar(g,beam,[-1.118,3.344,z],[1.118,3.344,z],.139,.16)
    for(const t of [-1,1])bar(g,cream,[t*.942,3.51,z],[0,4.208,z],.094)
  }
  button(g,brass,0,y,0,.231,2.552)
  const rotor=pivot(g,0,y,0),cabins=[]
  for(const s of [-1,1]){
    const z=s*w
    ring(rotor,beam,0,0,z,r+.251,.076,false,80)
    ring(rotor,cream,0,0,z,r-.102,.049,false,80)
    ring(rotor,ink,0,0,z,1.318,.064,false,44)
    circle(spokes,(x,y,i,a)=>{
      const p=[x*(r-.102),y*(r-.102),z],t=a+tau/spokes/2
      rod(rotor,i%2?cream:gold,[0,0,z],p,i%2?.019:.035,.026,6)
      for (const u of [t,t-tau/spokes])
        rod(rotor,brass,p,[(r+.249)*Math.sin(u),(r+.249)*Math.cos(u),z],.024,.024,6)
      ball(rotor,glass,x*(r+.25),y*(r+.25),z+s*.077,.074,.074,.05,7)
      if(i%2===0)button(rotor,beam,x*r,y*r,z,.102,.163,10)
    })
    const face=group(g,0,y,s*1.268,s<0?pi:0)
    button(face,beam,0,0,0,.928,.129,32)
    ring(face,gold,0,0,.055,.896,.046,false,36)
    button(face,0x243958,0,0,.075,.719,.072,32)
    ring(face,cream,0,0,.122,.704,.023,false,36)
    moon(face,gold,-.051,.006,.151,.516,-.41)
    starPin(face,.242,.13,.166,.187)
    star(face,cream,.364,-.122,.164,.068,4)
    circle(16,(x,y,i)=>ball(face,i%2?gold:glass,x*.8,y*.8,.094,.051,.051,.041,7))
  }
  circle(n,(x,h,i,a)=>{
    const color=colors[(i+variant)%colors.length]
    const seat=pivot(rotor,x*r,h*r,0)
    button(rotor,brass,x*r,h*r,0,.049,1.608,10)
    const guest=basket(seat,p,i,color,beam)
    merge(seat)
    seat.userData.coach=i
    cabins.push({seat,a,guest})
  })
  merge(rotor)
  const animate=(t,{pace=1})=>{
    const ang=-t*pace*speed
    rotor.rotation.z=ang
    for(const {seat,a,guest} of cabins){
      // Resultant of gravity and the rotating frame's acceleration. A
      // gondola does not spin with the wheel, nor oscillate as a metronome.
      const theta=a-ang,k=r*speed**2
      const cant=Math.atan2(k*Math.sin(theta),9.81-k*Math.cos(theta))
      seat.rotation.z=-ang+cant+.0034*Math.sin(3*theta+a)
      guest?.pose(theta)
    }
  }
  animate.station={kind:'wheel',g,rotor,seats:cabins,speed}
  return animate
}

// Each scallop joins two actual canopy ribs. The turned-under edge reads
// in silhouette and the same roof can be reused on a kiosk at half scale.
export function pavilion(g,top,r,h,n,c1,c2,glass) {
  for(let j=0;j<n;j++){
    const color=j%2?c2:c1
    grid(g,color,5,7,(u,v)=>{
      const a=(j+u)*tau/n
      const s=r*(.088+.912*v),b=Math.sin(u*pi)
      const y=top-h*(1-(1-v)**1.62)+.061*b*v
      return [s*Math.sin(a),y,s*Math.cos(a)]
    })
    // Faces point upwards and outwards, the valance shadows the underside.
    const a=(j+.5)*tau/n
    const lip=group(g,r*.981*Math.sin(a),top-h-.023,r*.981*Math.cos(a),a)
    ball(lip,color,0,0,0,r*Math.sin(pi/n)*1.075,.196,.125,8)
    ball(lip,glass,0,-.136,.105,.076,.089,.072,8)
  }
  cyl(g,shade(c1,.69),0,top-h-.025,0,r*.98,.101,r*.991,2*n)
  ring(g,brass,0,top-h-.086,0,r*.918,.061,true,2*n)
  cyl(g,brass,0,top+.053,0,r*.069,.168,r*.125,12)
}

function whale(g,c,fin) {
  // Pear-shaped hull with a continuous underside, a narrow tail stock
  // and paired porcelain flukes. Nose points in -X, along the tangent.
  const body=(u,v)=>{
    const angle=u*tau,lat=pi*(v-.5)
    const x=Math.sin(lat),round=Math.cos(lat)*(1-.216*x)
    return [.602*x-.016,.066*x+.011+.37*round*Math.cos(angle),.356*round*Math.sin(angle)]
  }
  // Share the seam instead of laying the cream paint on top of the blue.
  grid(g,c,16,16,(u,v)=>body((u-.5)*.588,v),true)
  grid(g,pearl,12,16,(u,v)=>body(.294+u*.412,v),true)
  rod(g,c,[.312,.044,0],[.692,.283,0],.218,.101,12)
  ball(g,c,.666,.266,0,.119,.119,.122,10)
  for(const s of [-1,1]){
    const tail=ball(g,c,.729,.344,s*.135,.154,.083,.199,14)
    tail.rotation.z=.54;tail.rotation.y=s*.57
    const wing=ball(g,fin,.265,-.063,s*.306,.193,.055,.104,10)
    wing.rotation.z=.287
    ball(g,navy,-.362,.044,s*.328,.047,.069,.034,12)
    ball(g,pearl,-.37,.069,s*.357,.017,.023,.012,7)
    ball(g,0xf88a71,-.262,-.053,s*.38,.062,.034,.018,9)
    for(let j=0;j<3;j++) {
      const x=.321+.102*j
      ball(g,0xffeca5,x,.153+.011*j,s*(.262-.045*j),.023,.021,.018,7)
    }
    // Saddle blanket and stirrups are attached to the moving horse.
    const side=group(g,.111,.162,s*.302,s<0?pi:0)
    ball(side,brass,0,0,0,.245,.194,.053,14)
    ball(side,fin,0,.012,.016,.224,.176,.055,14)
    star(side,gold,0,.014,.077,.073,4)
    rod(g,0x673937,[.057,.249,s*.293],[-.041,.059,s*.389],.026)
    bar(g,gold,[-.211,.061,s*.381],[.056,.061,s*.381],.042,.124)
  }
  ball(g,brass,.084,.298,0,.281,.083,.354,14)
  ball(g,0x8e4630,.092,.326,0,.229,.067,.332,14)
  ball(g,fin,.303,.367,0,.076,.132,.263,12)
  const smile=[]
  for(let j=-5;j<=5;j++){
    const t=j/5,z=t*.142,y=-.084+.049*t*t
    const edge=Math.sqrt(Math.max(0,1-(z/.428)**2-((y+.054)/.44)**2))
    smile.push([-.015-.604*edge,y,z])
  }
  cord(g,navy,smile,.012,15)
}
// Alternating boards with a brass star inlaid around the drum.
function roundel(table) {
  const surface=.468
  cyl(table,0x984533,0,.381,0,2.548,.156,2.587,60)
  ring(table,gold,0,.421,0,2.545,.033,true,60)
  ring(table,cream,0,.322,0,2.561,.022,true,60)
  circle(36,(x,z,i,angle)=>{
    const tone=[0xd98c50,0xe69757,0xd98848,0xd78143][i%4]
    grid(table,tone,3,1,(u,v)=>{
      const a=angle+(u*.973-.487)*tau/36,k=.723+1.805*v
      return [Math.sin(a)*k,surface,Math.cos(a)*k]
    })
    if(i%3===0){
      const tile=group(table,0,0,0,angle)
      const piece=star(tile,cream,0,.473,1.13,.172,4)
      piece.rotation.x=-pi/2
      piece.scale.z=.021
    }
  })
  for (const [r,c] of [[1.351,gold],[2.343,cream],[2.43,gold]])
    ring(table,c,0,.465,0,r,.019,true,60)
}
function cornice(table,glass,hue){
  const rail=2.466
  for(const [height,r,t]of [[3.258,2.291,.041],[3.101,2.343,.036],[3.064,1.001,.058]]){
    ring(table,gold,0,height,0,r,t,true,36)
  }
  cyl(table,0x974534,0,3.218,0,2.388,.173,2.348,36)
  circle(18,(x,z,i,a)=>{
    const h=group(table,x*rail,3.258,z*rail,a)
    ball(h,i%2?cream:hue,0,-.081,.003,.421,.136,.091,12)
    ball(h,glass,0,-.171,.064,.054,.054,.047,8)
    if(i%3===0){
      const panel=group(h,0,-.018,.191)
      ball(panel,gold,0,0,0,.303,.22,.065,14)
      ball(panel,0x236473,0,0,.029,.254,.18,.071,13)
      if(i%2)moon(panel,cream,-.019,.006,.106,.119,-.39)
      else starPin(panel,0,0,.118,.101)
      for(const s of [-1,1])ball(panel,glass,s*.178,0,.09,.035,.037,.032,7)
    }
    rod(table,gold,[x*.817,3.061,z*.817],[x*2.34,3.106,z*2.34],.027)
    for(const r of [1.115,1.61,2.109])ball(table,glass,x*r,3.057,z*r,.039,.039,.039,6)
    const seam=[]
    for(let j=0;j<=8;j++){
      const v=j/8,r=2.716*(.088+.912*v)
      seam.push([x*r,4.644-1.25*(1-(1-v)**1.62),z*r])
    }
    cord(table,0xe0a13b,seam,.021,18)
  })
}
export const merry=Object.freeze({speed:.295, radius:1.814, shaft:-.448, low:1.177, high:1.581, deck:.468, soffit:3.008})
function carousel(g,p) {
  const {ink,trim,glass,variant}=p
  const {speed,radius,shaft,low,high,deck}=merry
  const rim=variant%2?0x277a86:berry, hues=[blue,0x45ac92,0x8d70b6,0xd95f7c,0xf3a139,0x458bc1]
  podium(g,2.814,ink)
  cyl(g,0x704239,0,.304,0,2.403,.065,2.406,42)
  cyl(g,brass,0,2.203,0,.19,4,.21)
  // Fixed plinth. The moving floor, seats and canopy turn together.
  circle(36,(x,z,i,a)=>{
    const r=2.712
    ball(g,i%3?cream:glass,x*r,.207,z*r,.056,.056,.056,7)
    if(i%6===0){
      const door=group(g,x*2.685,0,z*2.685,a)
      box(door,wood,0,.277,0,.817,.083,.174)
      box(door,brass,0,.311,.076,.808,.027,.043)
    }
  })
  const carousel=pivot(g,0,0,0),seats=[]
  roundel(carousel)
  cyl(carousel,trim,0,1.892,0,.733,2.964,.769,12)
  for(const h of [.567,.786,2.772,3.078])ring(carousel,gold,0,h,0,.771,.056,true,12)
  circle(12,(x,z,i,a)=>{
    const d=group(carousel,x*.731,1.729,z*.731,a)
    box(d,shade(ink,.577),0,0,.009,.381,1.882,.081)
    box(d,0x28646d,0,.053,.056,.293,1.542,.035)
    if(i%2)moon(d,cream,0,0,.094,.136,-.41)
    else starPin(d,0,0,.096,.129)
    for(const s of [-1,1]){
      ball(d,glass,0,s*.542,.095,.061,.061,.043,7)
      cyl(d,cream,s*.184,.006,.084,.027,1.949,.031,7)
    }
    ball(d,gold,0,.913,.063,.089,.113,.088,8)
  })
  pavilion(carousel,4.621,2.716,1.25,18,ink,cream,glass)
  cornice(carousel,glass,ink)
  circle(6,(x,z,i,a)=>{
    const slip=group(carousel,radius*x,0,radius*z,a)
    const pole=group(slip,shaft,0,0)
    cyl(pole,brass,0,1.832,0,.041,2.786,.041,12)
    for(const h of [.55,2.969]){
      cyl(pole,gold,0,h,0,.081,.148,.098,10)
      for(const d of [-1,1])ring(pole,0x8e493d,0,h+d*.061,0,d<0?.099:.086,.012,true,12)
    }
    // An offset sliding post in front of the saddle gives the passenger's
    // face and scarf room. No fixed pole goes through a rider.
    const seat=pivot(pole,0,(low+high)/2,0)
    const horse=group(seat,-shaft,0,0)
    const fin=i%2?rim:0xb34543
    whale(horse,hues[i],fin)
    cyl(horse,gold,shaft,.242,0,.079,.171,.097,12)
    rod(horse,brass,[shaft,.354,0],[-.22,.526,0],.033,.042)
    rod(horse,wood,[-.22,.526,-.26],[-.22,.526,.26],.034)
    for (const s of [-1,1])ball(horse,gold,-.22,.526,s*.26,.047,.047,.047,9)
    const guest=i%3===2?null:passenger(horse,p,i+variant,true)
    merge(seat)
    seat.userData.coach=i
    seats.push({seat,a,guest})
  })
  cyl(carousel,brass,0,4.962,0,.046,.681,.064)
  ball(carousel,glass,0,4.814,0,.094,.098,.094,10)
  for(const a of [0,pi*.5])starPin(group(carousel,0,0,0,a),0,5.225,0,.396)
  merge(carousel)
  const animate=(t,{pace=1})=>{
    const phase=speed*t*pace
    carousel.rotation.y=-phase
    for(const {seat,a,guest} of seats){
      const heave=phase*3+a*3
      seat.position.y=(low+high)*.5+.5*(high-low)*Math.sin(heave)
      seat.rotation.z=.042*Math.cos(heave)
      guest?.pose(phase+a)
    }
  }
  animate.station={kind:'carousel',g,rotor:carousel,seats,speed}
  return animate
}

// Layered planetarium: the meridian, inclined lunar track and outer
// ecliptic have distinct periods. The brass feet remain planted.
function orrery(g,{ink,trim,glass,variant}) {
  podium(g,2.148,indigo)
  const y=3.397
  cyl(g,ink,0,.448,0,1.669,.304,1.877,24)
  cyl(g,brass,0,.679,0,1.426,.153,1.666,24)
  cyl(g,indigo,0,.938,0,.583,.493,1.386,24)
  cyl(g,gold,0,1.212,0,.458,.216,.538,16)
  circle(16,(x,z,i)=>ball(g,i%4?gold:glass,x*1.766,.441,z*1.766,.08,.081,.078,7))
  const meridian=pivot(g,0,y,0)
  ring(g,ink,0,y,0,2.226,.111,false,56)
  ring(g,brass,0,y,.071,2.305,.047,false,48)
  circle(16,(x,h,i,a)=>{
    const part=group(g,x*2.26,y+h*2.26,.111)
    part.rotation.z=-a
    if(i%4===0)starPin(part,0,0,.041,.243)
    else box(part,gold,0,0,.013,.055,.169,.057)
  })
  ring(meridian,trim,0,0,0,1.953,.046,false,48)
  const plane=pivot(g,0,y,0)
  plane.rotation.x=.342;plane.rotation.z=.49
  ring(plane,brass,0,0,0,1.749,.074,true,48)
  ring(plane,cream,0,0,0,1.282,.034,true,42)
  for(const [x,c,r] of [[1.75,trim,.273],[-1.27,pearl,.192]]){
    ball(plane,c,x,0,0,r,r,r,14)
    ring(plane,gold,x,0,0,r*1.343,.029,true,22).rotation.z=.34
  }
  circle(16,(x,z,i)=>ball(plane,i%2?glass:ink,x*1.749,0,z*1.749,.072,.072,.072,6))
  ball(meridian,glass,0,0,0,.712,.712,.712,20)
  circle(12,(x,h,i,a)=>{
    const ray=cyl(meridian,gold,x*.835,h*.835,0,.026,.358,.146,6)
    ray.rotation.z=-a
  })
  const crown=group(g,0,y+2.65,0)
  if(variant%2)moon(crown,gold,0,.009,0,.361,-.39)
  else starPin(crown,0,.031,0,.337)
  merge(meridian);merge(plane)
  return (t,{pace=1})=>{
    meridian.rotation.y=.144*t*pace
    plane.rotation.order='ZXY'
    plane.rotation.y=-.576*t*pace
  }
}

function mill(g,{ink,trim,glass,variant}) {
  const c=variant%2?0xb64935:ink
  podium(g,1.864,c)
  cyl(g,cream,0,2.177,0,1.071,3.82,1.592,16)
  cyl(g,wood,0,.619,0,1.598,.738,1.68,16)
  for (const h of [.97,2.214,3.856]) {
    const r=1.654-h*.13
    ring(g,brass,0,h,0,r,.073,true,16)
  }
  circle(8,(x,z,i,a)=>{
    const t=group(g,1.321*x,2.554,1.321*z,a)
    if (i%2) {
      button(t,wood,0,.339,-.091,.348,.116,14)
      button(t,glass,0,.339,-.012,.259,.079,12)
      box(t,wood,0,.33,.032,.061,.58,.046)
      box(t,wood,0,.33,.038,.584,.051,.049)
    } else rod(t,wood,[0,-2,.268],[0,1.361,-.212],.086,.064)
  })
  cyl(g,shade(c,.64),0,4.135,0,1.292,.289,1.449,16)
  for (let i=0;i<4;i++) {
    const r=1.48-i*.307
    cyl(g,shade(c,.84+.07*i),0,4.394+i*.307,0,r-.39,.361,r,16)
  }
  ring(g,gold,0,4.178,0,1.449,.055,true,16)
  ball(g,gold,0,5.615,0,.174,.253,.174,10)
  box(g,wood,0,1,1.546,.893,1.526,.251)
  box(g,trim,0,.982,1.699,.718,1.324,.085)
  ball(g,gold,.206,1,1.768,.068)
  const v=variant%2?4:5
  button(g,dark,0,4.205,1.253,.187,1.622)
  const blades=pivot(g,0,4.205,2.067)
  circle(v,(x,h,i,a)=>{
    const sail=group(blades)
    sail.rotation.z=-a
    bar(sail,wood,[0,.118,0],[0,2.94,0],.125)
    const end=i%2?gold:trim
    // Battened sails with a stitched trailing stripe.
    box(sail,pearl,.305,1.895,0,.574,1.935,.072)
    box(sail,end,.316,2.651,0,.602,.347,.108)
    for (let j=0;j<6;j++)
      box(sail,wood,.307,1.004+j*.359,.036,.679,.055,.061)
    box(sail,wood,.612,1.892,.031,.065,1.876,.079)
  })
  button(blades,brass,0,0,0,.474,.34,16)
  button(blades,c,0,0,.212,.311,.182,14)
  starPin(blades,0,0,.321,.196)
  merge(blades)
  return (t,{pace=1})=>{blades.rotation.z=-.542*t*pace}
}
function palmhouse(g,{ink,trim,glass,variant}) {
  const water=variant%2?0x54bcae:0x459eb1
  podium(g,2.516,ink)
  const radius=2.216
  cyl(g,shade(ink,.637),0,.647,0,2.289,.826,2.303,20)
  cyl(g,water,0,1.639,0,radius,1.673,radius,20)
  for(const h of [.717,1.121,2.136,2.48])ring(g,h>2?cream:brass,0,h,0,2.225,.076,true,20)
  const n=12
  circle(n,(x,z,i,a)=>{
    const rib=group(g,0,0,0,a)
    cyl(rib,cream,0,1.55,2.2,.069,1.861,.091,7)
    const top=new T.SphereGeometry(radius,5,9,a,tau/n,0,pi/2)
    const pane=mesh(g,top,shade(water,i%2?1.085:.939),0,2.482,0)
    pane.scale.y=.847
    const half=new T.TorusGeometry(radius,.057,5,16,pi/2)
    const m=mesh(rib,half,cream,0,2.482)
    m.scale.y=.847;m.rotation.y=-pi/2
    ball(rib,i%3?gold:glass,0,2.463,2.206,.126,.139,.125,7)
    if(i===0) return
    const petal=group(rib,0,1.357,2.261,.203)
    for(let j=-1;j<=1;j++){
      const leaf=ball(petal,j===0?0x419564:0x8ac458,.104*j,0,0,.143,.371,.101,7)
      leaf.rotation.z=-j*.69
    }
  })
  const entrance=group(g,0,0,2.282)
  box(entrance,ink,0,1.101,0,1.272,1.832,.255)
  button(entrance,ink,0,1.94,.019,.634,.252,16)
  box(entrance,0x295b63,0,1.11,.139,1.037,1.718,.089)
  button(entrance,glass,0,1.893,.15,.487,.127,16)
  ring(entrance,brass,0,1.893,.218,.443,.046)
  box(entrance,cream,0,1.375,.237,.057,2.08,.045)
  for(const s of [-1,1])ball(entrance,gold,s*.144,1.05,.264,.066)
  cyl(g,brass,0,4.376,0,.344,.237,.533,12)
  const flower=pivot(g,0,4.467,0)
  circle(7,(x,z,i,a)=>{
    const petal=group(flower,.394*x,0,.394*z,a)
    ball(petal,i%2?trim:pearl,0,.158,0,.244,.144,.469,8).rotation.x=-.314
  })
  ball(flower,glass,0,.377,0,.271,.411,.271)
  merge(flower)
  return (t,{pace=1})=>{flower.rotation.y=.226*t*pace}
}
// Whole-turn periods. Nested gears and bobs are integral harmonics, so
// one turn can be baked to glTF without a visible jump at the loop point.
export const angularSpeed=Object.freeze({wheel:ferris.speed,carousel:merry.speed,orrery:.144,mill:.542,palmhouse:.226,sprout:6.29,cloudRay:rayPace,...exhibitRates})
const builders={wheel,carousel,orrery,mill,palmhouse,sprout,cloudRay}
export function buildRide(g,kind,palette) {
  return builders[kind]?.(g,palette)
}
