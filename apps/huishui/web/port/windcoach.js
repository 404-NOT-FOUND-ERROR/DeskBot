// Two little wind-up cars. Coordinates in metres, upper rail surface y=0,
// platform side +X. The top lifts as a single viewing layer in the cutaway.
import {T,loose,pi,tau,mix,clamp,group,mesh,box,flat,cyl,ball,lathe,ring,rod,bar,star,merge,shade,cream,wood,brass,gold,navy,sea,red,dark,ao,canvasTexture} from './form.js'
import {gauge,axle,rideHeight,tyre,doorZ,deck,step,chord,rolling} from './midway.js'
import {circuit,railLength} from './ranges.js'
import {stopNames} from './tramline.js'
import {cabinLights} from './lampshade.js'
import {commuter} from './commuters.js'
import {seal} from './railprint.js'
const sides=[-1,1],iron=0x283847,coffee=0x793e31,buff=0xeabb75,leaf=0x549b78
const penny=0xb36032,honey=0xfbab39,glass=0x306578,parchment=0xffedb4,china=0xfff6dd
function plinth(p,c,x,y,z,w,h,d,b){
 const a=w/2-b,l=d/2-b
 const f=flat(p,c,[[-a,-l],[a,-l],[a,l],[-a,l]],h-2*b,b)
 f.position.set(x,y+h/2-b,z);f.rotation.x=pi/2
 return f
}
function hoop(p,c,x,y,z,r,w){
 const g=group(p,x,y,z,pi/2)
 ring(g,c,0,0,0,r,w,false,24)
}
function face(p,c,x,y,z,r,h){
 cyl(p,c,x,y,z,r,h,r,24).rotation.x=pi/2
}
function wheel(car,side,end){
 const axle=group(car),rotor=group(axle)
 cyl(rotor,iron,0,0,0,tyre,.124,tyre,28).rotation.z=pi/2
 cyl(rotor,penny,.065*side,0,0,.164,.017,.164,24).rotation.z=pi/2
 hoop(rotor,coffee,.08*side,0,0,.139,.016)
 // Raised hub and four radial ribs on the outer wheel face.
 for(let i=0;i<4;i++){
   const a=i*pi/2+.294,x=.087*side
   rod(rotor,honey,[x,0,0],[x,.137*Math.cos(a),.137*Math.sin(a)],.017)
 }
 cyl(rotor,brass,.091*side,0,0,.054,.043,.054,14).rotation.z=pi/2
 ball(rotor,gold,.119*side,0,0,.023)
 merge(rotor)
 return {axle,rotor,side,end}
}
function saloon(body,tone,base){
 // The floor, open centre gangway and cotter steps are continuous solids.
 plinth(body,navy,0,deck-.053,0,1.609,.098,3.351,.043)
 for(let i=0;i<9;i++){
    box(body,i%2?0xc28049:0xd18a50,(i-4)*.166,deck-.014,0,.16,.028,3.09)
 }
 // Longitudinal cushions on the inner wall. The central bay faces the door.
 for(const z of [-1.075,doorZ,.451]){
   plinth(body,wood,-.426,.533,z,.467,.169,.69,.046)
   plinth(body,buff,-.417,.625,z,.48,.134,.691,.058)
   for(let i=0;i<4;i++){
     box(body,0xa65732,-.461,.689,z+(i-1.5)*.139,.391,.016,.019)
   }
   plinth(body,tone,-.664,.729,z,.116,.409,.708,.044)
   rod(body,brass,[-.615,.913,z-.341],[-.615,.913,z+.341],.026)
 }
 // A transverse luggage seat. Keep both feet clear of the driver’s bench.
 {
    const z=-1.139
    plinth(body,wood,.347,.522,z,.583,.162,.363,.043)
    plinth(body,base,.351,.615,z,.571,.132,.372,.048)
    plinth(body,buff,.347,.754,z-.165,.576,.384,.108,.036)
    for(const a of sides)rod(body,brass,[.347+a*.276,.549,z-.032],[.347+a*.276,.853,z-.18],.02)
 }
 const sack=group(body,.35,.71,-1.113,-.081)
 plinth(sack,coffee,0,.127,0,.44,.253,.22,.046)
 for(const a of sides)box(sack,gold,a*.118,.119,0,.036,.24,.231)
 rod(sack,brass,[-.082,.271,0],[.082,.271,0],.022)
 for(const a of sides)rod(sack,brass,[a*.082,.225,0],[a*.082,.269,0],.019)
 const pilot=commuter(body,6,.884)
 pilot.g.remove(pilot.pad)
 pilot.g.position.set(.082,deck,1.049)
 pilot.pose({sat:1,walk:0,step:0})
 plinth(body,coffee,.082,.55,1.037,.425,.271,.354,.043)
 // Brass hand controller, turn wheel and two colour-coded knobs.
 box(body,wood,0,.793,1.482,1.271,.43,.126)
 box(body,buff,0,1.025,1.474,1.258,.052,.206)
 rod(body,iron,[.082,.902,1.465],[.082,1.071,1.379],.025)
 ring(body,navy,.082,1.091,1.381,.123,.021,true,19)
 for(const a of sides){
   rod(body,brass,[.082,1.091,1.381],[.082+.12*a,1.091,1.381],.012)
   cyl(body,navy,-.338+a*.086,1.066,1.376,.034,.061,.042)
   ball(body,a===1?gold:red,-.338+a*.086,1.109,1.376,.039)
 }
 const tourist=commuter(body,base===sea?7:8,.867)
 tourist.g.remove(tourist.pad)
 tourist.g.position.set(-.366,deck,.45)
 tourist.pose({sat:1,walk:0,step:0})
 tourist.g.rotation.y=pi*.426
}
function winders(lid,j,tone){
  // Ventilator and a toy key. The frame has no overhead catenary.
  const base=group(lid,0,2.145,-.247)
  plinth(lid,baseBlue(j),0,1.991,0,1.761,.157,3.586,.062)
  plinth(lid,tone,0,2.079,0,1.64,.143,3.385,.062)
  plinth(lid,cream,0,2.153,-.09,1.131,.085,2.183,.035)
  for(const side of sides){
    for(let i=0;i<10;i++){
      const z=-1.027+i*.208
      box(lid,brass,side*.44,2.195,z,.191,.039,.084)
    }
  }
  for(const z of [-1.345,1.287]){
     cyl(lid,shade(tone,.75),0,2.165,z,.147,.098,.192,21)
     cyl(lid,honey,0,2.203,z,.178,.039,.19,21)
     ball(lid,brass,0,2.232,z,.144,.087,.144,16)
     ball(lid,coffee,0,2.325,z,.044)
  }
  cyl(base,navy,0,.09,0,.226,.071,.261,32)
  cyl(base,gold,0,.135,0,.206,.056,.217,32)
  for(let n=0;n<8;n++)ball(base,coffee,.172*Math.sin(n*pi/4),.163,.172*Math.cos(n*pi/4),.016)
  cyl(base,iron,0,.18,0,.093,.06,.116,20)
  merge(lid)
  const key=group(lid,0,2.345,-.247)
  cyl(key,penny,0,.085,0,.054,.188,.061,21)
  cyl(key,honey,0,.072,0,.083,.046,.084,24)
  ball(key,gold,0,.234,0,.086,.093,.073,15)
  for(const s of sides){
    const x=.162*s
    ring(key,brass,x,.291,0,.16,.041,false,26)
    for(const d of sides)ring(key,gold,x,.291,d*.033,.159,.015,false,25)
    const pin=group(key,.055*s,.189,0)
    pin.rotation.z=-s*.52
    cyl(pin,brass,0,0,0,.051,.13,.05,13)
  }
  merge(key)
  return key
}
const baseBlue=j=>j?0x1b4657:0x253454
function paint(j){
  return j?0x16817b:0xd94530
}
function cabin(body,upper,f,tone,base,j){
 for(const side of sides){
   // Individual waist panels leave a real opening up to the door lintel.
   const solid=side===1?[[-1.529,doorZ-.458],[doorZ+.458,1.527]]:[[-1.524,1.524]]
   const x=side*.731
   for(const [l,r]of solid){
      const z=(r+l)*.5,d=r-l
      box(body,tone,x,.653,z,.109,.457,d)
      box(body,brass,x+side*.052,.506,z,.021,.05,d)
      box(body,cream,x,.875,z,.134,.11,d)
      box(body,wood,x,.922,z,.158,.038,d)
      for(let n=0;n<Math.floor(d/.507);n++){
        const width=d/Math.floor(d/.507)
        const label=group(body,x+side*.058,.681,l+width*(n+.5),side*pi/2)
        box(label,shade(tone,.8),0,0,0,width-.056,.222,.013)
        box(label,tone,0,0,.008,width-.106,.182,.018)
        ball(label,brass,-width*.312,.012,.017,.016)
        ball(label,brass,width*.312,.012,.017,.016)
      }
   }
   // Glazed transoms above open windows. No opaque sheets through riders.
   const jambs=side>0?[-1.49,-.807,.187,.853,1.49]:[-1.49,-.706,.078,.807,1.49]
   for(let i=0;i<jambs.length;i++){
     const z=jambs[i]
     box(upper,cream,x,1.362,z,.114,.979,.09)
     box(upper,buff,side*.788,1.372,z,.024,.836,.045)
     if(!i||side>0&&i===2)continue
     const a=jambs[i-1],width=z-a,mid=a+width*.5
     box(upper,glass,x,1.736,mid,.049,.14,width-.064)
     box(upper,brass,x,1.651,mid,.109,.034,width-.04)
     box(upper,cream,x,1.783,mid,.097,.037,width-.04)
   }
   box(upper,tone,x,1.879,0,.138,.184,3.217)
   box(upper,honey,x+side*.086,1.82,0,.038,.033,3.209)
   for(const k of sides){
     const x=side*.605,z=k*.848
     cyl(upper,coffee,x,1.895,z,.088,.044,.088,16)
     cyl(upper,brass,x,1.856,z,.058,.036,.093,16)
     ball(upper,f.glass,x,1.807,z,.063,.072,.063,15)
   }
   box(body,base,x,.408,side===1?.859:0,.11,.064,side===1?1.378:3.31)
   for(let k=0;k<4;k++){
     const z=.412+k*.287
     const h=group(upper,side*.788,1.888,z,side*pi/2)
     if(k===j+1)star(h,gold,0,0,0,.063,4)
     else ball(h,cream,0,0,.009,.023)
   }
   // Sections at either end and rolled corner posts.
   const end=group(body,0,0,1.547*side,side<0?pi:0)
   plinth(end,tone,0,.675,0,1.631,.54,.257,.063)
   plinth(end,brass,0,.515,0,1.667,.086,.301,.037)
   plinth(end,cream,0,.984,.02,1.65,.112,.26,.042)
   const cap=group(upper,0,0,1.547*side,side<0?pi:0)
   box(cap,tone,0,1.874,0,1.593,.199,.247)
   box(cap,brass,0,1.787,0,1.59,.053,.231)
   for(const a of sides){
     cyl(cap,cream,a*.725,1.396,.032,.091,.79,.091,16)
     box(cap,brass,a*.677,1.38,.113,.026,.746,.032)
     box(cap,glass,a*.358,1.709,.085,.584,.084,.023)
     box(cap,brass,a*.358,1.65,.081,.611,.036,.068)
     const light=group(end,.511*a,.746,.13)
     face(light,base,0,0,.023,.135,.078)
     ring(light,gold,0,0,.066,.103,.02,false,18)
     ball(light,side<0?0xf24b39:f.glass,0,0,.063,.089,.089,.06,16)
   }
   box(cap,cream,0,1.386,.063,.077,.893,.096)
   face(end,base,0,.739,.121,.163,.054)
   ring(end,brass,0,.739,.154,.15,.016,false,24)
   if(j)for(const a of sides)ball(end,0x96deb4,a*.045,.74,.159,.052,.108,.026,13).rotation.z=-a*.6
   else {
      face(end,0xff9522,0,.721,.159,.099,.025)
      ball(end,leaf,.036,.818,.177,.063,.029,.02,9).rotation.z=.569
   }
   const wing=group(cap,0,1.851,.20)
   box(wing,base,0,0,0,1.062,.211,.146)
   for(const a of sides)ring(wing,honey,.427*a,0,.076,.043,.013,false,15)
 }
}
function gates(parent,tone){
 return sides.map(s=>{
   const g=group(parent,.856,1.129,doorZ)
   const upper=loose(group(g))
   box(g,shade(tone,.65),0,-.354,0,.059,.745,.444)
   box(g,tone,.024,-.362,0,.046,.713,.409)
   box(g,shade(tone,.82),.051,-.387,0,.016,.431,.309)
   box(g,tone,.059,-.387,0,.022,.39,.27)
   box(g,buff,.052,-.659,0,.021,.047,.398)
   const rim=shade(tone,.7)
   for(const k of sides){
      box(upper,rim,0,.362,k*.187,.059,.737,.07)
      box(upper,cream,.034,.332,k*.167,.034,.649,.032)
   }
   box(upper,rim,0,.667,0,.068,.127,.427)
   box(upper,cream,.033,.621,0,.031,.047,.346)
   box(upper,cream,.033,.034,0,.031,.047,.36)
   box(upper,brass,.047,.558,0,.032,.022,.326)
   g.upper=merge(upper)
   box(g,gold,.06,-.096,-s*.151,.046,.198,.033)
   for(const y of [-.166,-.03])ball(g,penny,.085,y,-s*.151,.014)
   return merge(g)
 })
}
function indicator(p){
 const texture=canvasTexture(1024,128,()=>{})
 const mat=new T.MeshBasicMaterial({map:texture})
 for(const s of sides){
    const n=mesh(p,new T.PlaneGeometry(.666,.169),mat,0,1.849,s*1.826)
    n.rotation.y=s<0?pi:0
    n.castShadow=false
 }
 let last
 return d=>{
    const text=stopNames[(d.at+1)%4]
    if(last===text)return
    const c=texture.image.getContext('2d')
    c.fillStyle='#213850';c.fillRect(0,0,1024,128)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff4bc'
    c.font='bold 112px "Microsoft YaHei","PingFang SC",sans-serif'
    c.save();c.translate(512,70);c.scale(1.88,1);c.fillText(text,0,0);c.restore()
    texture.needsUpdate=true;last=text
 }
}
// A real enamel disk on each flank and a larger one on the wind-up car's
// roof. Repaint only when the public design changes, reusing one texture.
function printer(body,lid,j){
 const tex=canvasTexture(256,256,()=>{})
 const material=new T.MeshLambertMaterial({map:tex,alphaTest:.4})
 function plate(parent,x,y,z,r,yaw,pitch){
   const badge=mesh(parent,new T.PlaneGeometry(r,r),material,x,y,z)
   badge.rotation.set(pitch,yaw,0,'YXZ')
   badge.castShadow=false
 }
 plate(lid,0,2.198,.669,.554,pi/2,-pi/2)
 for(const s of sides)plate(body,s*.819,.669,s>0?.837:0,.256,s*pi/2,0)
 let previous
 const print=ink=>{
   const key=ink?ink.k+'-'+ink.otherWay:'blank'
   if(key===previous)return
   const c=tex.image.getContext('2d')
   c.clearRect(0,0,256,256);seal(c,ink,j,128,128,128)
   tex.needsUpdate=true;previous=key
 }
 print()
 return print
}
export function coach(parent,f,j){
 const car=group(parent),body=group(car),pan=group(car)
 car.userData.sunTrack=true
 const tone=paint(j),base=baseBlue(j)
 const wheels=sides.flatMap(d=>sides.map(k=>wheel(car,d,k)))
 box(pan,iron,0,.299,0,.82,.158,3.21)
 for(const s of sides){
   box(pan,iron,0,.35,s*1.619,1.463,.115,.236)
   plinth(pan,navy,0,.299,s*1.66,1.499,.098,.256,.041)
   box(pan,buff,0,.301,s*1.788,.639,.065,.031)
   box(pan,coffee,s*.63,.289,0,.089,.118,1.356)
   for(let i=0;i<3;i++)box(pan,brass,s*.682,.259+.029*i,0,.072,.021,.699-.05*i)
 }
 merge(pan)
 // Double doors, treads and benches are separate. No old skirt under the door.
 saloon(body,tone,j?navy:sea)
 const upper=loose(group(body))
 cabin(body,upper,f,tone,base,j)
 merge(upper)
 merge(body)
 const warm=cabinLights(body,true)
 const door=gates(body,tone),foot=group(body)
 plinth(foot,navy,0,step-.044,doorZ,.376,.084,1.001,.035)
 box(foot,gold,.155,step-.013,doorZ,.057,.045,.946)
 for(let r=0;r<5;r++)box(foot,wood,.094-.058*r,step,doorZ,.028,.017,.889)
 merge(foot)
 const lid=group(body),key=winders(lid,j,tone)
 const sign=indicator(upper),print=printer(body,lid,j)
 const shadow=ao(car,0,.001,0,2.08,3.81,.469)
 const update=(d,night)=>{
    warm.value=night
    const s=chord(d.s)
    car.position.set(s.x,rideHeight,s.z);car.rotation.y=s.yaw
    const cos=Math.cos(s.yaw),sin=Math.sin(s.yaw)
    for(const w of wheels){
      const [x,z,r]=circuit(d.s+w.end*axle,w.side*gauge),dx=x-s.x,dz=z-s.z
      w.axle.position.set(dx*cos-dz*sin,tyre,dx*sin+dz*cos)
      w.axle.rotation.y=r-s.yaw
      w.rotor.rotation.x=rolling(d,w.end,w.side)
    }
    for(let i=0;i<2;i++)door[i].position.z=doorZ+sides[i]*(.224+.449*d.door)
    foot.position.x=.677+(.23-.5*s.offset)*d.door
    foot.scale.x=1+Math.abs(s.offset)*2.44*d.door
    key.rotation.y=d.distance*.395+j*.579
    const a=circuit(d.s-.94)[2],b=circuit(d.s+.94)[2]
    const inMotion=clamp(d.speed/1.34)
    body.rotation.z=-.043*Math.sin(a-b)*inMotion
    body.rotation.x=clamp(d.acceleration||0,-3.1,2)*-.004*inMotion
    body.position.y=.0034*Math.sin(d.distance*5.38)*inMotion
    sign(d)
 }
 function section(open){
   lid.visible=upper.visible=!open
   for(const leaf of door)leaf.upper.visible=!open
 }
 return {car,body,door,foot,shadow,lid,wheels,key,update,section,print}
}
export function steelRails(g){
  // Follow the same centre lines as the paving texture, with the tangent
  // cap at the actual rolling height. Do not add thousands of draw calls.
  for(const side of sides){
    const pts=[],idx=[]
    const n=384
    for(let k=0;k<=n;k++){
      for(const h of [-.029,.029]){
        const [x,z]=circuit(railLength*k/n,side*gauge+h)
        pts.push(x,rideHeight,z)
      }
      const i=2*k
      if(k<n)idx.push(i,i+2,i+1,i+1,i+2,i+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setIndex(idx);geo.computeVertexNormals()
    const m=mesh(g,geo,0xa9bfbb);m.castShadow=false
  }
}
