import {T,V,tau,group,ball,rod,ring,cord,moon,star,cyl,flat,lathe,merge,color,clear,clamp,light,loose} from './form.js'
import {streets,ateliers} from './shopbook.js'

// Coordinates are local to each roof. The lighthouse uses
// an outrigger to avoid its moving optics. Nothing is added at foot level.
const sockets={
  oven:[0,4.57,1.16,1.01,.382,.218],
  garden:[0,4.05,1.49,1.025,-.197,.178],
  stage:[0,4.58,.731,1.15,.21,.185],
  lodge:[0,4.35,.712,.98,-.234,.21],
  tower:[0,5.604,0,1.05,-.19,.205],
  dock:[0,3.992,1.077,.969,-.21,.189],
  boats:[0,4.335,1.023,1.017,.194,.17],
  beacon:[1.72,4.53,1.568,1.06,.36,.119]
}
const oldGold=0xb9712d,gilt=0xffca56,vanilla=0xfff2cf,snow=0xfff9ec,navy=0x243754,
  plum=0x613441,rose=0xff8f89,aqua=0x61dfce,teal=0x147173,leaf=0x8cd95b,tangerine=0xf37639,
  ink=0x2b1e36,cloud=0xaddcf2
export const glazes=[0xff7484,0xffa94e,0x73d3af,0x56badd,0x9e98f3,0xe6a0da,0xffce58]
const season={春:0x88e894,夏:0x6cdded,秋:0xffb74f,冬:0xffddd1}
const sides=[-1,1]
function ellipse(p,c,x,y,z,a,b,d,rz=0){
  const m=ball(p,c,x,y,z,a,b,d,14);m.rotation.z=rz
  return m
}
function cut(p,c,points,x=0,y=0,z=0,r=.033,d=.043){
  const m=flat(p,c,points,d,r);m.position.set(x,y,z);return m
}
function face(p,x,y,z,size=.9,c=ink,smile=true){
  const g=group(p,x,y,z);g.scale.setScalar(size)
  for(const s of sides){
    ellipse(g,c,s*.138,.022,0,.038,.054,.032)
    ball(g,snow,s*.138-.008,.044,.03,.013,.014,.01)
    ellipse(g,rose,s*.2,-.036,-.008,.053,.024,.019)
  }
  if(smile)cord(g,c,[[-.043,-.022,.011],[0,-.044,.023],[.043,-.022,.011]],.011,8)
}
function petal(p,c,x,y,z,r){
  const g=group(p,x,y,z);g.scale.setScalar(r)
  for(let j=0;j<5;j++){
    const k=group(g);k.rotation.z=tau*j/5
    ball(k,c,0,.57,0,.391,.532,.201)
  }
  ball(g,gilt,0,0,.165,.419,.419,.216)
}
function wings(p,x,y,z,s,body){
  const k=loose(group(p,s*x,y,z))
  body(k,s)
  merge(k)
  return k
}
function cloudlet(p,x,y,z,r){
  const g=group(p,x,y,z);g.scale.setScalar(r)
  for(const i of sides)ellipse(g,snow,i*.364,0,0,.34,.219,.264)
  ball(g,snow,-.061,.065,0,.396,.33,.333,12)
  ellipse(g,0xf2ebf7,.136,-.097,.084,.532,.169,.226)
}
// Golden laminated crescent. The little feathers are articulated at the
// shoulder, so the silhouette is still readable from behind a cottage.
function oven(g,inked,glow){
  const fly=group(g,0,-.02,0)
  for(let n=-3;n<=3;n++){
    const a=n*.477,x=.534*Math.sin(a),b=Math.abs(n)
    const m=ellipse(fly,[0xeda045,0xf5ae4d,0xe48628,0xca6423][b],x,.427*Math.cos(a)-.216,0,.311-b*.0498,.439-b*.104,.359-b*.081,-a*.752)
    for(const s of sides){
      const v=group(fly,x,m.position.y,0);v.rotation.z=m.rotation.z
      ellipse(v,s===1?0xffd482:0xf3ad50,s*(.146-b*.018),.175-b*.04,.217-b*.054,.037,.173-b*.042,.062,-s*.237)
    }
  }
  for(const s of sides){
    const point=[[s*.617,-.157,.004],[s*.529,-.328,0],[s*.377,-.428,.015]]
    rod(fly,0xd97c25,point[0],point[1],.139,.101,12)
    rod(fly,0xe79733,point[1],point[2],.111,.023,12)
  }
  face(fly,0,.127,.362,.877)
  star(fly,glow,0,.813,-.011,.133,4)
  const pair=sides.map(s=>wings(fly,.45,.107,-.079,s,(p,d)=>{
    for(let i=0;i<3;i++){
      const r=ellipse(p,[snow,vanilla,0xffdeb0][i],d*(.235+i*.031),.464-i*.139,0,.135,.407-i*.077,.127,-d*(.603+i*.327))
      r.rotation.y=d*.23
    }
    ball(p,inked,d*.071,.15,.121,.095)
  }))
  return t=>pair.forEach((v,i)=>{v.rotation.y=sides[i]*(.283+.34*Math.cos(3.8*t));v.rotation.z=sides[i]*.125*Math.cos(t*3.8)})
}
function garden(g,inked,glow){
  const a=group(g,0,-.105,0)
  for(const s of sides){
    ellipse(a,0xc73146,s*.224,.015,-.057,.541,.609,.519,-s*.242)
    ellipse(a,0xff7571,s*.223,.021,.219,.485,.543,.292,-s*.247)
    ellipse(a,0xffdf9d,s*.205,.014,.286,.459,.488,.26,-s*.254)
  }
  rod(a,0x874226,[.005,.405,-.058],[.131,.84,-.05],.078,.066)
  ellipse(a,0x309957,.334,.711,-.042,.329,.158,.094,.378)
  ellipse(a,leaf,-.171,.769,-.063,.25,.1,.085,-.543)
  ellipse(a,teal,0,.002,.434,.509,.433,.135)
  for(const s of sides)ellipse(a,s>0?0x4fa953:leaf,s*.153,-.171,.518,.313,.165,.103,s*.206)
  const house=group(a,-.084,-.132,.612)
  cyl(house,vanilla,0,.095,0,.14,.247,.161)
  cyl(house,tangerine,0,.28,0,.025,.17,.225)
  ring(house,plum,0,.213,0,.21,.017,true)
  ball(house,glow,0,.087,.147,.056,.09,.025)
  ball(house,gilt,0,.362,0,.038)
  for(let i=0;i<3;i++){
    const x=[-.318,.142,.294][i],y=[.063,.245,.146][i]
    rod(a,teal,[x,-.116,.621],[x,y,.621],.012)
    petal(a,[inked,snow,gilt][i],x,y,.625,.072)
  }
  const bee=loose(group(g))
  ball(bee,gilt,0,0,0,.096,.079,.072)
  ball(bee,ink,.045,0,0,.061,.066,.058)
  for(const s of sides)ellipse(bee,snow,s*.045,.084,-.031,.039,.076,.022,-s*.547)
  merge(bee)
  return t=>bee.position.set(Math.sin(t*1.515)*.549,.466+.163*Math.cos(t*3.03),.578+.133*Math.cos(t*1.515))
}
function stage(g,inked,glow){
  cloudlet(g,0,-.393,.053,1.097)
  const body=loose(group(g,0,.084,.062))
  for(const s of sides)for(const z of [-.13,.145])ellipse(body,navy,.244*s,-.223,z,.069,.152,.069,s*.215)
  ball(body,snow,0,.086,0,.52,.404,.399,16)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    ball(body,i%3?vanilla:snow,.427*Math.cos(a),.076+.311*Math.sin(a),.107,.176,.179,.202,12)
  }
  ellipse(body,0x79555a,0,.012,.359,.329,.269,.173)
  for(const s of sides){
    ellipse(body,0x694958,.373*s,.137,.359,.169,.079,.073,-.438*s)
    ellipse(body,rose,.381*s,.147,.417,.088,.035,.025,-.416*s)
    ring(body,gilt,.331*s,.257,.356,.121,.052)
    ball(body,oldGold,.331*s,.257,.342,.065)
    ball(body,inked,.329*s,-.224,.22,.073)
  }
  for(let i=-1;i<=1;i++)ball(body,snow,.139*i,.288-.035*Math.abs(i),.48,.131,.147,.122)
  face(body,0,-.013,.53,.748,ink,false)
  ball(body,plum,0,-.017,.545,.039,.029,.024)
  cord(body,plum,[[0,-.028,.545],[0,-.067,.533],[.037,-.074,.523]],.009,6)
  star(body,glow,.313,.439,.508,.081)
  merge(body)
  return t=>{body.position.y=.076+.114*Math.abs(Math.sin(t*1.474));body.rotation.z=Math.sin(t*1.474)*.101}
}
function lodge(g,inked,glow){
  const cup=group(g,0,-.289,0,-.145)
  ring(cup,gilt,.531,.047,0,.211,.067).scale.y=.24
  lathe(cup,0x31a390,0,0,0,[[.001,-.27],[.263,-.27],[.48,-.148],[.556,.099],[.57,.242],[.54,.282],[.45,.246],[.002,.19]],28)
  for(const [y,r,t]of [[.261,.55,.037],[-.283,.259,.04],[-.131,.486,.018]])ring(cup,gilt,0,y,0,r,t,true,30)
  cyl(cup,0x6cc1b5,0,.244,0,.517,.017,.511,30)
  for(let i=-2;i<=2;i++){
    const p=group(cup,0,0,0,i*.442)
    star(p,i%2?glow:vanilla,0,.069,.562,.078,i%2?4:6)
  }
  ellipse(g,leaf,0,.022,0,.407,.147,.311)
  ball(g,0xb98049,.166,.064,-.005,.156,.149,.138,8)
  const tree=loose(group(g,-.08,.074,0))
  cyl(tree,0x814529,0,.232,0,.053,.438,.088)
  for(const i of [-1,0,1]){
    rod(tree,0x894423,[0,.236,0],[i*.19,.346,0],.039,.022)
    ball(tree,[0x73bd53,0xb4dd68,0x509853][i+1],i*.174,.517-.162*Math.abs(i),0,.215,.214,.227)
    petal(tree,i?inked:snow,i*.205,.515-.154*Math.abs(i),.215,.051)
  }
  merge(tree)
  for(const x of [-.32,.321])star(g,glow,x,.681,.22,.091,4)
  return t=>tree.rotation.z=.142*Math.sin(1.71*t)
}
function tower(g,inked,glow){
  moon(g,0xffc351,-.054,0,-.171,.701,.087)
  moon(g,glow,-.019,.008,-.039,.643,.127)
  for(const s of sides){
    ellipse(g,inked,.1+s*.057,-.264,.081,.16,.061,.018,.4*s)
    ball(g,snow,-.401*s,.647,.045,.039)
  }
  cord(g,ink,[[-.505,-.044,.09],[-.462,-.075,.116],[-.391,-.042,.095]],.018)
  ellipse(g,rose,-.448,-.129,.101,.068,.033,.017)
  const orbit=loose(group(g,0,.02,0))
  orbit.rotation.z=.315
  ring(orbit,gilt,0,0,0,.889,.022,true,42)
  ball(orbit,inked,.889,0,0,.144,.144,.144,16)
  ring(orbit,gilt,.889,0,0,.179,.015,true,21).rotation.x=-.989
  star(orbit,glow,-.889,0,0,.112,4)
  merge(orbit)
  cloudlet(g,.285,-.539,.175,.517)
  star(g,glow,.363,.332,0,.232)
  return t=>orbit.rotation.set(.214+.1*Math.sin(t),t*.773,.284,'ZXY')
}
function dock(g,inked,glow){
  const fish=group(g,-.061,0,.085,-.107)
  fish.rotation.z=-.123
  const tail=loose(group(fish,.388,0,0))
  for(const s of sides){
    const v=ellipse(tail,s===1?0xee6337:0xff9a44,.238,s*.196,0,.366,.134,.087,s*.813)
    v.rotation.y=-.129*s
    ellipse(tail,gilt,.29,s*.246,.053,.261,.049,.05,s*.813)
  }
  merge(tail)
  ellipse(fish,vanilla,-.059,.014,0,.581,.389,.323)
  ellipse(fish,0xe94b35,-.306,.15,.024,.339,.283,.329)
  for(const s of sides){
    ellipse(fish,snow,-.427,.041,.272*s,.106,.114,.054)
    ball(fish,ink,-.453,.036,.321*s,.061)
    ball(fish,vanilla,-.477,.064,.371*s,.016)
    ellipse(fish,gilt,.197,-.15,.313*s,.218,.084,.051,-.451)
    ellipse(fish,tangerine,.098,-.147,.339*s,.142,.061,.053,-.421)
  }
  for(const [x,y,r,c] of [[.003,.189,.133,tangerine],[.167,.173,.094,inked],[.252,.011,.102,0xf1702e]]){
    ellipse(fish,c,x,y,.24,r,r,.083)
    ellipse(fish,c,x,y,-.24,r,r,.083)
  }
  ellipse(fish,tangerine,.129,.379,-.019,.229,.121,.052,-.27)
  for(const s of sides)ellipse(fish,rose,-.625,-.062+s*.029,.041,.067,.036,.087)
  for(const [x,y,r] of [[-.689,.235,.047],[-.758,.418,.079],[-.569,.539,.049]]){
    ring(g,aqua,x,y,.271,r,.018)
    ball(g,glow,x-r*.5,y+r*.5,.277,.025)
  }
  star(g,glow,.206,-.535,.11,.089,4)
  return t=>tail.rotation.y=.604*Math.sin(t*3.87)
}
function boats(g,inked,glow){
  const sail=loose(group(g,-.025,0,.041,-.22))
  ellipse(sail,0xaa5b37,0,-.251,0,.614,.224,.337)
  ellipse(sail,0x296383,0,-.189,0,.667,.151,.367)
  cord(sail,gilt,[[-.749,-.128,0],[-.5,-.141,.247],[0,-.183,.36],[.497,-.157,.244],[.776,-.053,0]],.039)
  for(let n=-1;n<=1;n++){
    const z=n?.33:.371
    ring(sail,gilt,.248*n,-.243,z,.053,.018)
    ball(sail,glow,.25*n,-.243,z,.044,.044,.021)
  }
  rod(sail,oldGold,[-.079,-.169,0],[-.067,.743,0],.037)
  ball(sail,gilt,-.067,.742,0,.062)
  cut(sail,inked,[[-.032,.714],[.263,.639],[-.031,.574]],0,0,0,.021)
  cut(sail,vanilla,[[.005,.514],[.571,-.011],[.094,-.064]],0,0,0,.025)
  cut(sail,0xe86a40,[[-.163,.387],[-.493,.004],[-.132,-.06]],0,0,0,.023)
  star(sail,gilt,.202,.129,.078,.11)
  const spoon=group(sail,-.587,-.142,0)
  spoon.rotation.z=-.423
  rod(spoon,gilt,[-.233,0,0],[.233,0,0],.039)
  ellipse(spoon,gilt,-.209,0,0,.084,.059,.08)
  merge(sail)
  for(const i of [-2,-1,0,1,2])ellipse(g,i%2?aqua:cloud,i*.247,-.516,.135,.207,.091,.176,.169)
  return t=>sail.rotation.z=Math.sin(t*1.655)*.133
}
function beacon(g,inked,glow){
  const flaps=sides.map(s=>wings(g,.051,.116,-.042,s,(p,d)=>{
    for(const [x,y,r,rot]of [[.37,.251,.517,.768],[.33,-.276,.379,-.768]]){
      ellipse(p,navy,x*d,y,0,r,r*.546,.097,d*rot)
      ellipse(p,y>0?inked:0x8b84d7,x*d,y,.035,r*.916,r*.459,.083,d*rot)
      ellipse(p,glow,(x+.092)*d,y*1.19,.116,r*.267,r*.139,.029,d*rot)
      ellipse(p,vanilla,(x-.093)*d,y*.745,.121,r*.178,r*.097,.024,d*rot)
    }
    for(let i=0;i<4;i++)ball(p,gilt,d*(.363+.089*i),-.061+.074*i,.099,.028)
  }))
  ellipse(g,navy,0,-.083,.086,.176,.434,.152)
  for(const s of sides){
    const end=[s*.248,.653,.055]
    cord(g,plum,[[s*.073,.225,.055],[s*.134,.517,.05],end],.023)
    ball(g,glow,...end,.059)
  }
  ball(g,vanilla,0,.203,.167,.252,.238,.192,16)
  face(g,0,.19,.357,.739)
  ball(g,glow,0,-.186,.311,.248,.269,.177,20)
  for(const s of sides)ellipse(g,vanilla,s*.211,-.121,.397,.067,.157,.066,-s*.44)
  star(g,0xffb63f,0,-.189,.491,.133,4)
  return t=>flaps.forEach((p,i)=>p.rotation.y=sides[i]*(-.217+.417*Math.sin(t*3.74)))
}
const design={oven,garden,stage,lodge,tower,dock,boats,beacon}

// The bottom enamel is determined by the actual recipe in the archive.
// It travels with the image when a newer edition replaces it in the street.
function hallmark(p,k,lamp){
  const g=group(p,0,-1.016,.179)
  rod(g,navy,[0,0,-.129],[0,0,0],.212,.216,24)
  ring(g,gilt,0,0,.002,.213,.025)
  const point=(x,y,r=.018,c=lamp)=>ball(g,c,x,y,.027,r,r,.022)
  const stroke=(pts,r=.012,c=lamp)=>cord(g,c,pts.map(([x,y])=>[x,y,.027]),r,13)
  switch(k){
    case 'tart':moon(g,gilt,0,0,.017,.139,0);break
    case 'cake':petal(g,gilt,0,0,.017,.131);break
    case 'puff':cloudlet(g,0,0,.024,.204);break
    case 'loaf':
      stroke([[-.033,-.139],[0,0],[0,.107]])
      for(const s of sides)for(let i=-1;i<=1;i++)ellipse(g,vanilla,s*.042,.067*i,.035,.021,.049,.019,-.64*s)
      break
    case 'pie':
    case 'basket':for(const s of sides)for(let i=-1;i<=1;i++){
      const v=group(g);v.rotation.z=s*.773;rod(v,gilt,[i*.073,-.114,.022],[i*.073,.114,.022],.011)
    }break
    case 'card':
    case 'chart':{
      const pts=k==='chart'?[[-.134,-.048],[-.041,.093],[.038,-.05],[.146,.026]]:[[-.117,-.064],[.017,.092],[.131,-.081]]
      stroke(pts,.009)
      for(const [x,y] of pts)point(x,y,.026)
      break
    }
    case 'scope':ring(g,gilt,0,0,.023,.115,.023);star(g,lamp,.002,.004,.051,.064,4);break
    case 'dial':ring(g,gilt,0,0,.021,.122,.012);stroke([[-.047,-.07],[0,0],[.121,.105]],.016);break
    case 'light':star(g,lamp,0,0,.023,.138,4);point(.096,.078);point(-.098,-.079);break
    case 'flower':petal(g,rose,0,0,.021,.131);break
    case 'mintpot':
    case 'drink':for(const s of sides)ellipse(g,k==='drink'?aqua:leaf,s*.049,.014,.014,.049,.091,.025,-s*.785)
      stroke([[0,.01],[0,-.046],[-.046,-.104]]);break
    case 'jelly':ellipse(g,rose,0,-.02,.012,.1,.095,.038);ellipse(g,leaf,.042,.097,.022,.073,.026,.02,.617);break
    case 'coat':for(const s of sides)ring(g,lamp,s*.061,0,.021,.055,.016);break
    case 'gear':
      stroke(Array.from({length:20},(_,i)=>[.0068*i*Math.cos(i*.584),.0068*i*Math.sin(i*.584)]),.013);break
    case 'bell':
      for(let i=-2;i<=2;i++)stroke([[0,-.101],[.039*i,.011],[.065*i,.091-.029*Math.abs(i)]],.016)
      break
    case 'sail':cut(g,vanilla,[[-.067,-.081],[.106,-.05],[-.036,.118]],0,0,.028,.015,.009);break
    case 'soup':for(const s of sides)stroke([[.051*s,-.108],[.051*s-.026,-.024],[.051*s+.022,.029],[.051*s,.106]],.017);break
  }
}
function mount(f,k,q,key){
  const [x,y,z,r]=sockets[k],parent=f.houses[k],h=ateliers[k]
  const g=group(parent,x,y+1.578*r,z,k==='beacon'?.27:0)
  g.userData.window=k
  g.scale.setScalar(r)
  const lamp=new T.MeshLambertMaterial({color:color(0xffed97),emissive:color(0xffbd46)})
  const inked=glazes[q.variant]||h.color
  const trim=season[q.season]||aqua
  const base=group(g,0,-1.462,0)
  if(k==='beacon'){
    rod(base,oldGold,[-.795,-.124,-.81],[0,-.124,0],.089)
    rod(base,navy,[-.821,-.809,-.873],[0,-.18,0],.074)
  }
  cyl(base,navy,0,-.068,0,.289,.367,.317,16)
  for(const [i,c] of [oldGold,inked,gilt].entries())cyl(base,c,0,.071+i*.067,0,.428-i*.055,.076,.412-i*.05,16)
  cyl(base,navy,0,.281,0,.17,.152,.248)
  ring(g,navy,0,0,-.083,1.059,.071,false,48)
  ring(g,oldGold,0,0,-.023,1.097,.027,false,48)
  ring(g,lamp,0,0,-.02,1.02,.019,false,48)
  for(let i=0;i<16;i++){
    if(i===8)continue
    const a=tau*i/16
    if(i%4===0){
      star(g,gilt,Math.sin(a)*1.06,Math.cos(a)*1.06,.043,.144,4)
      ball(g,trim,Math.sin(a)*1.06,Math.cos(a)*1.06,.082,.051)
    }else ball(g,i%2?gilt:trim,Math.sin(a)*1.063,Math.cos(a)*1.063,.009,.033)
  }
  // Pearls mark the first, second and subsequent editions.
  for(const s of sides)for(let i=0;i<Math.min(3,q.edition);i++){
    const a=.337+.106*i
    ball(g,inked,s*Math.sin(a)*1.191,-Math.cos(a)*1.191,0,.047)
  }
  hallmark(g,q.own,lamp)
  const performer=loose(group(g))
  const dance=design[k](performer,inked,lamp)
  merge(performer)
  const mover=loose(group(g))
  for(let i=0;i<5;i++){
    const a=tau*i/5
    star(mover,i%2?lamp:trim,1.282*Math.sin(a),1.282*Math.cos(a),.114,.033+.014*i,4)
  }
  merge(mover,{cast:false})
  const bloom=light(g,0xffa94d,0,0,.379,4.22,.2)
  const sparkle=light(g,0xffefad,0,1.063,.163,1,.61)
  merge(g)
  const artwork=new T.MeshLambertMaterial({vertexColors:true})
  g.traverse(obj=>{
    if(obj.isMesh&&obj.material.vertexColors)obj.material=artwork
  })
  return {key,g,k,
    animate(t,night){
      const f=t+q.variant
      performer.position.y=.041*Math.sin(f*2.46)
      performer.rotation.y=.132*Math.sin(f*1.162)
      dance(f)
      mover.rotation.z=f*.179
      mover.position.y=Math.sin(t*1.521)*.039
      lamp.emissiveIntensity=.203+night*(1.014+.126*Math.cos(f*1.737))
      artwork.emissive.setRGB(.029*night,.019*night,.015*night)
      bloom.material.opacity=night*.239
      sparkle.material.opacity=.07+night*.421
    },
    dispose(){
      clear(g)
      lamp.dispose();bloom.material.dispose();sparkle.material.dispose();artwork.dispose()
      parent.remove(g)
    }}
}
export function windowLights(f){
  const byKey=new Map()
  return {
    sync(w,run){
      for(const k of streets){
        const q=w.windows?.displays[k]
        const key=q&&[run,q.id,q.own,q.variant,q.edition].join('/')
        const old=byKey.get(k)
        if(old?.key===key)continue
        if(old){old.dispose();byKey.delete(k)}
        if(q)byKey.set(k,mount(f,k,q,key))
      }
    },
    camera(k,width,height){
      const o=byKey.get(k)
      if(!o)return null
      const [,,,r,yaw,pitch]=sockets[k]
      const {x,y,z}=o.g.getWorldPosition(V())
      return {x,y:y-.15,z,dist:5.217*r*clamp(.83*height/width,1,2.39),pitch,yaw:f.houses[k].rotation.y+o.g.rotation.y+yaw}
    },
    update(t,hide,eye){
      const night=f.sky.material.uniforms.night.value
      const first=f.lots.tower?.originalMark
      if(first)first.visible=hide||!byKey.has('tower')
      for(const art of byKey.values()){
        art.g.visible=!hide&&art.g.getWorldPosition(V()).distanceToSquared(eye)<126*126
        if(art.g.visible&&art.g.parent.visible)art.animate(t,night)
      }
    }
  }
}
