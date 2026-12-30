// The same handmade miniature appears in a dated scene, held by an
// actual working pair, and (after the third meeting) outside the shop.
import {T,pi,tau,V,clamp,group,loose,box,cyl,ball,star,moon,bar,cord,rod,ring,lathe,flat,merge,clear,light,ao,gold,cream,wood,brass,navy,red} from './form.js'
import {atWork,inWindow,customs,cornerPages} from './traditions.js'
import {sites} from './map.js'

const dark=0x392541,leaf=0x4eb061,pink=0xf78094,pear=0xfcd24f,blue=0x4089c9
const accent=[0xef5780,0x2ab5ad,0x9488f6,0xd5885c,0x83be49,0x50b8e5,0xeb7551]
const fishFin=(g,c,x,y,z,sz,a)=>{
  const m=ball(g,c,x,y,z,.179*sz,.087*sz,.047*sz,10)
  m.rotation.z=a
}
function eyes(g,x,y,z,r=.043){
  ball(g,dark,x,y,z,r,r*1.2,r*.65,10)
  ball(g,cream,x-.01,y+.014,z+.026,r*.31,r*.31,r*.25,8)
}
function yacht(g,n,ink,move){
  const boat=loose(group(g,0,-.08))
  const bun=group(boat,0,-.12)
  ball(bun,0xbf6328,0,-.06,0,.616,.211,.277,16)
  ball(bun,0xf39439,0,0,0,.609,.192,.274,16)
  for(let i=-2;i<=2;i++){
    const b=group(bun,.223*i,-.019*i*i,.023)
    b.rotation.z=-i*.121
    ball(b,0xffba58,0,.096,0,.148,.083,.204)
    ball(b,cream,0,.135,.127,.118,.016,.032).rotation.y=-.438
  }
  ring(bun,gold,.131,-.03,.269,.068,.016)
  ring(bun,gold,-.131,-.03,.269,.068,.016)
  rod(bun,brass,[-.52,0,0],[-.711,.151,0],.035,.019)
  cyl(bun,wood,.019,.415,.032,.019,.704)
  const banner=loose(group(boat,.019,.563,.037))
  flat(banner,cream,[[0,0],[.292,-.18],[.46,-.434],[.019,-.404]],.033,.014)
  if(n){
    flat(banner,ink,[[-.041,-.073],[-.075,-.434],[-.377,-.484],[-.296,-.28]],.041,.015)
    moon(banner,gold,.192,-.303,.044,.088,.237)
    flat(banner,red,[[0,.141],[0,.011],[-.288,.083]],.028,.018)
  }
  if(n===2){
    for(const s of [-1,1])ball(bun,red,.502*s,.065,.068,.082,.094,.082)
    ball(bun,leaf,.513,.153,.068,.071,.037,.069)
  }
  merge(banner,{back:true});merge(boat)
  move.push(t=>{boat.rotation.z=.134*Math.cos(t*2.36);banner.rotation.y=.267*Math.sin(t*3.88)})
}
function umbrella(g,n,ink,move){
  const s=group(g,-.121,-.311)
  lathe(s,cream,0,0,0,[[.01,-.122],[.203,-.12],[.18,.029],[.123,.216]],14)
  for(const d of [-1,1])eyes(s,d*.067,.019,.157,.023)
  ball(s,0xea8957,0,.192,0,.254,.153,.25)
  for(let i=0;i<9;i++)ball(s,cream,.204*Math.cos(i*2),.224+(i%2)*.034,.187*Math.sin(i*2),.042)
  cord(g,brass,[[.345,-.237,.03],[.231,-.307,.048],[.181,-.224,0],[.162,.391,0]],.03)
  const u=loose(group(g,.125,.314))
  for(let i=0;i<10;i++){
    const r=group(u,0,0,0,i*tau/10)
    ball(r,i%2?0xf85e4e:0xff8566,0,.056,.223,.146,.096,.283).rotation.x=.368
    ball(r,cream,0,-.034,.476,.067,.039,.042)
  }
  ball(u,gold,0,.211,0,.069)
  ball(u,leaf,.109,.278,0,.136,.052,.057).rotation.z=.49
  merge(u)
  move.push(t=>{u.rotation.y=t*.81;u.rotation.z=.19*Math.sin(t*1.613)-.108})
  if(n)for(const d of [-1,0,1]){
    const h=loose(group(g,d*.34+.099,0,.214))
    ball(h,[blue,ink,pear][d+1],0,0,0,.069,.101,.071)
    ball(h,cream,-.029,.031,.067,.016)
    merge(h)
    move.push(t=>h.position.y=n===1?.136+.046*Math.sin(t*3+d):.23-((t*.51+(1+d)*.24)%.7))
  }
}
function swimmer(g,n,ink,move,whale){
  const body=loose(group(g))
  const c=whale?0x498bd3:0xf47b3f,fin=whale?0x5fc2f8:gold
  const tail=loose(group(body,-.443,.077,0))
  for(const v of [-1,1])fishFin(tail,v>0?c:fin,-.113,v*.107,0,1.16,-v*.798)
  merge(tail)
  if(whale){
    const axis=loose(group(g))
    ring(axis,brass,0,0,0,.574,.026,false,30)
    ring(axis,gold,0,0,0,.564,.021,true,34)
    star(axis,cream,0,-.574,0,.104,4)
    for(const s of [-1,1])ball(axis,gold,s*.572,0,0,.054)
    merge(axis)
    move.push(t=>axis.rotation.set(.32*Math.sin(t*1.72)+.17,.28*Math.sin(t*.86),Math.cos(t*.657)*.55))
  }
  if(!whale||n>=1){
    ball(body,c,.072,0,0,.456,.303,.269,16)
    ball(body,whale?0xadeafa:0xffcc6d,.105,-.161,0,.361,.156,.22,14)
    for(const side of [-1,1]){
      const f=group(body,0,0,0,side<0?pi:0)
      fishFin(f,fin,.058*side,-.136,.236,1.124,.583*side)
      if(n)eyes(f,.288*side,.029,.219,.046)
      ball(f,pink,.291*side,-.056,.213,.062,.027,.029)
    }
    if(!whale){
      for(let i=-1;i<=1;i++)ring(body,cream,-.1*i-.036,.111,.256,.048,.014)
      for(let i=0;i<3;i++)fishFin(body,fin,.075*i-.153,.267,0,.5,.896)
      ring(body,brass,.549,0,.03,.091,.026)
      if(n===2)ball(body,cream,.567,0,.031,.066)
    }
  }
  if(n){
    const b=loose(group(body,.155,.398,0))
    star(b,gold,0,0,0,.159,5);merge(b)
    move.push(t=>{b.rotation.z=-t*.883;b.position.y=.405+.053*Math.sin(t*2.7)})
  }
  merge(body)
  move.push(t=>{body.rotation.z=.178*Math.sin(t*1.979);tail.rotation.y=.627*Math.sin(t*4.5)})
}
function bird(g,n,ink,move){
  const letter=group(g,0,-.034,.077)
  box(letter,cream,0,0,0,.676,.414,.083)
  for(const s of [-1,1]){
    bar(letter,0xe9b15a,[s*.328,.192,.057],[0,-.013,.057],.023)
    bar(letter,0xe5c380,[s*.328,-.192,.057],[s*.071,.017,.057],.016)
    const wing=loose(group(g,s*.241,.06,-.009))
    flat(wing,s===1?ink:blue,[[0,0],[s*.57,.447],[s*.45,.151],[s*.267,-.064],[0,-.196]],.024,.012)
    bar(wing,cream,[0,.007,.036],[s*.431,.162,.036],.018)
    merge(wing,{back:true})
    move.push(t=>wing.rotation.z=s*(.22+.382*Math.sin(t*4.899)))
    if(n)flat(g,ink,[[0,-.12],[s*.174,-.216],[s*.236,-.51]],.017,.01)
  }
  ball(letter,red,0,-.022,.065,.089,.086,.026)
  star(letter,gold,0,-.019,.098,.052)
  if(n===2){
    ball(g,blue,0,.226,.065,.164,.151,.144,12)
    ball(g,cream,0,.166,.063,.164,.088,.138)
    eyes(g,.067,.248,.197,.022);eyes(g,-.067,.248,.197,.022)
    rod(g,brass,[0,.207,.186],[0,.18,.357],.051,.009)
  }
}
function clockwork(g,n,ink,move){
  const b=loose(group(g))
  const wheel=loose(group(b,0,.034,.112))
  for(let i=0;i<12;i++){
     const s=group(wheel)
     s.rotation.z=i*tau/12
     box(s,brass,0,.297,0,.097,.109,.12)
     if(i%2)box(s,brass,0,.127,0,.046,.294,.073)
  }
  ring(wheel,gold,0,0,0,.253,.032)
  ball(wheel,gold,0,0,.026,.072,.071,.056)
  merge(wheel)
  move.push(t=>wheel.rotation.z=-t*.875)
  if(n===2){
    ball(b,0x42a889,0,.043,0,.32,.382,.307,15)
    ball(b,0x1b7866,0,.33,.175,.302,.21,.247,13)
    for(const s of [-1,1]){
      rod(b,navy,[s*.115,.468,.139],[s*.22,.663,.182],.018)
      ball(b,gold,s*.22,.663,.182,.043)
      eyes(b,s*.102,.362,.395,.046)
    }
    wheel.scale.setScalar(.696);wheel.position.set(0,-.036,.305)
  }
  for(const s of [-1,1]){
    const leg=loose(group(b,s*.115,-.2,.081))
    rod(leg,brass,[0,0,0],[s*.117,-.188,0],.049)
    ball(leg,navy,s*.14,-.209,0,.111,.069,.116)
    merge(leg)
    move.push(t=>leg.rotation.x=s*.797*Math.sin(t*5.113))
    if(n){
      const wing=loose(group(b,s*.212,.115,-.05))
      ball(wing,ink,s*.198,.092,0,.281,.136,.076).rotation.z=s*.573
      for(let i=0;i<3;i++)ball(wing,cream,s*(.085+i*.115),.036+i*.066,.061,.03)
      merge(wing)
      move.push(t=>wing.rotation.y=s*.769*Math.cos(t*6))
    }
  }
  merge(b)
  move.push(t=>b.rotation.x=.354*Math.pow(Math.max(0,Math.cos(t*1.536)),6))
}
function tea(g,n,ink,move){
  for(const i of (n?[1,-1]:[1])){
    const c=i===1?ink:0xff9eac
    const x=n?.287*i:0
    const teacup=group(g,x,-.272)
    lathe(teacup,c,0,0,0,[[.02,-.137],[.154,-.137],[.202,-.056],[.218,.118],[.19,.118],[.151,.054],[.01,.051]])
    cyl(teacup,wood,0,.081,0,.194,.011)
    ring(teacup,gold,0,.121,0,.21,.013,true)
    ring(teacup,c,(n?i:1)*.236,-.031,0,.08,.021)
    star(teacup,cream,0,-.012,.209,.06)
    const steam=loose(group(g,x,.228))
    for(let a=-1;a<=1;a++)ball(steam,cream,a*.151,a===0?.056:0,0,.129+.052*Number(a===0),.144,.14,14)
    for(const s of [-1,1])eyes(steam,s*.077,.057,.133,.024)
    ball(steam,c,.106,-.01,.124,.037,.016,.017)
    merge(steam)
    move.push(t=>{
      const u=t*.874
      steam.position.set(n===2?x*Math.cos(u):x,.193+.083*Math.sin(t*2+i),n===2?i*.216*Math.sin(u):0)
    })
  }
}
function basket(g,n,ink,move){
 const b=group(g,0,-.372)
 cyl(b,wood,0,0,0,.217,.238,.161)
 for(let i=0;i<3;i++)ring(b,i===1?ink:brass,0,i*.086-.073,0,.176+i*.018,.028,true,14)
 for(const s of [-1,1]){
   rod(b,cream,[s*.192,.081,0],[s*.225,.53,0],.014)
   if(n){
     rod(b,0x41744c,[0,.058,0],[s*.107,.281,.043],.019)
     fishFin(b,leaf,s*.115,.244,.062,.664,s*.786)
   }
 }
 if(n){
   for(let i=0;i<9;i++){
      const m=group(g,0,.251,0,i*tau/9)
      ball(m,i===3?red:i%2?ink:pear,0,.031,.177,.148,.337,.207,10)
      ball(m,cream,0,.014,.37,.034,.046,.036,9)
   }
   cyl(g,gold,0,-.014,0,.163,.076)
   ball(g,brass,0,.611,0,.079)
 }else{
   for(let i=0;i<10;i++){
     const a=i*tau/10,x=.33*Math.cos(a),z=.33*Math.sin(a)
     rod(g,cream,[0,.123,0],[x,.451,z],.011)
     ball(g,cream,x,.451,z,.071)
   }
   rod(g,cream,[0,.123,0],[0,.528,0],.012)
 }
}
export function model(p,k,n,seed=0){
  const g=group(p),s=group(g),move=[]
  const ink=accent[seed%accent.length]
  if(k==='bun')yacht(s,n,ink,move)
  if(k==='parasol')umbrella(s,n,ink,move)
  if(k==='calf'||k==='koi')swimmer(s,n,ink,move,k==='calf')
  if(k==='swift')bird(s,n,ink,move)
  if(k==='beetle')clockwork(s,n,ink,move)
  if(k==='cloud')tea(s,n,ink,move)
  if(k==='seed')basket(s,n,ink,move)
  merge(s,{back:true})
  if(n===2){
    const dust=loose(group(g))
    for(let i=0;i<14;i++){
      const r=group(dust,0,0,0,tau*i/14)
      const y=.471*Math.sin(i*4.182)+.028
      if(i%3)ball(r,i%2?gold:cream,0,y,.671,.022)
      else star(r,gold,0,y,.571,.06,4)
    }
    merge(dust)
    move.push(t=>{dust.rotation.y=t*.877;dust.rotation.z=.17*Math.sin(t*1.415)})
  }
  const flash=light(g,customs[k].color,0,.021,-.39,1.659,.201)
  return {g,update(time,night=0){
      const t=time+(seed%40)*.143
      s.position.y=(n===2?(k==='seed'?.142:.091):.037)*Math.sin(t*2.319)
      s.rotation.y=.167*Math.cos(t*2.206)
      flash.material.opacity=.082+.366*night
      for(const f of move)f(t)
    },release(){flash.material.dispose()}}
}
export function musicTable(p,scenelet){
  const root=group(p)
  const {k,n,art}=scenelet
  const b=group(root)
  for(let i=0;i<3;i++){
    const leg=group(b,0,0,0,i*tau/3)
    rod(leg,wood,[0,.04,.335],[0,.563,.185],.061,.04)
    ball(leg,brass,0,.052,.335,.068,.047,.068)
    rod(leg,brass,[0,.256,.281],[0,.224,0],.028)
    const m=group(leg,0,.483,.448)
    ball(m,i<=n?gold:wood,0,0,0,.058,.058,.026)
    if(i<=n)star(m,cream,0,0,.019,.036)
  }
  cyl(b,navy,0,.473,0,.464,.16,.438,22)
  cyl(b,brass,0,.556,0,.482,.048,.481,22)
  cyl(b,customs[k].color,0,.583,0,.377,.029,.381,22)
  ring(b,cream,0,.598,0,.336,.011,true,31)
  ao(b,0,0,0,.524,.404,.35)
  merge(b)
  const m=model(root,k,Math.min(n,2),art)
  m.g.scale.setScalar(.651)
  m.g.position.y=1.073
  return {root,update(t,night){m.update(t,night)},release:m.release}
}


// Signs clip to the eaves above pedestrian headroom. Nothing is placed on
// the navigation mesh or in front of a door, and no shop inventory changes.
export const signs={
  bun:[-1.481,3.316,2.346,-.25],parasol:[1.44,3.283,2.494,.24],
  swift:[-1.323,3.439,2.242,-.24],calf:[1.164,3.393,2.484,.27],
  beetle:[1.464,3.386,2.227,.192],koi:[-.954,3.127,1.941,-.269],
  cloud:[-1.837,3.889,1.491,.218],seed:[1.898,3.097,1.574,-.171]
}
function caseOf(f,q){
  const k=q.k,v=customs[k],parent=f.houses[v.place]
  const [x,y,z,dir]=signs[k]
  const g=group(parent,x,y,z,dir)
  const b=group(g)
  g.userData.keepsake=k
  bar(b,wood,[0,-.767,.093],[0,-.767,-1.46],.089)
  if(k==='cloud'){
    // Tea is a clockwork mobile. Clamp it to the centre beam at the ridge.
    rod(b,wood,[0,-.767,-1.27],[0,-1.412,-1.29],.074)
    for(const s of [-1,1]){
      bar(b,wood,[0,-1.037,-1.287],[s*.47,-1.265,-1.281],.076)
      cyl(b,brass,s*.471,-1.24,-1.28,.071,.109)
    }
    cyl(b,gold,0,-.928,-1.277,.092,.068)
  }
  bar(b,brass,[0,-.763,.023],[0,-1.115,-1.22],.067)
  cyl(b,navy,0,-.684,0,.552,.139,.396,24)
  cyl(b,brass,0,-.606,0,.572,.058,.571,24)
  cyl(b,v.color,0,-.563,0,.514,.034,.484,24)
  ring(b,cream,0,-.535,0,.417,.016,true,28)
  /* Hanging brass frame, built like two facing leaves */
  const stem=group(b,0,0,-.282)
  ring(stem,brass,0,.002,0,.762,.033,false,34)
  ring(stem,gold,0,.004,0,.825,.011,false,34)
  for(let i=-1;i<=1;i++){
    const p=group(stem)
    p.rotation.z=i*.311
    star(p,i?v.color:cream,0,.784,.025,i?.074:.115,4)
  }
  for(let j=0;j<9;j++){
    const a=(j-4)*.285
    ball(b,j%2?v.color:gold,.52*Math.sin(a),-.671,.507*Math.cos(a),.033)
  }
  merge(b)
  const item=model(g,k,2,q.art)
  item.g.position.set(0,.035,.111)
  item.g.scale.setScalar(.822)
  const art=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  g.traverse(m=>{if(m.isMesh&&m.material.vertexColors)m.material=art})
  const here=g.getWorldPosition(V())
  return {q,g,here,dir:parent.rotation.y+dir,update(t,night){
    item.update(t,night)
    art.emissive.setRGB(.015+.046*night,.011+.036*night,.008+.025*night)
  },remove(){art.dispose();item.release();clear(g);parent.remove(g)}}
}
export function corners(scene,f){
  const windows=new Map(),nearby=new Map()
  return {
    sync(w){
      const pages=cornerPages(w)
      for(const [k,slot] of windows){
        if(!pages.some(q=>q.k===k&&q.done===slot.q.done&&q.art===slot.q.art&&inWindow(w,q))){
          slot.remove();windows.delete(k)
        }
      }
      for(const [k,o]of nearby){
        if(!pages.some(q=>q.k===k&&q.art===o.q.art&&q.visits.at(-1)?.id===o.q.visits.at(-1)?.id&&atWork(w,q))){
          o.m.release();clear(o.m.g);scene.remove(o.m.g);nearby.delete(k)
        }
      }
      for(const q of pages){
        if(inWindow(w,q)&&!windows.has(q.k))windows.set(q.k,caseOf(f,q))
        if(atWork(w,q)&&!q.done&&!nearby.has(q.k)){
          const m=model(scene,q.k,q.visits.length-1,q.art)
          m.g.scale.setScalar(.618);m.g.visible=false
          nearby.set(q.k,{m,q})
        }
      }
    },
    camera(k,width,height){
      const p=windows.get(k)
      if(!p)return null
      const {x,y,z}=p.here
      return {x,y,z,yaw:p.dir+(k==='beetle'?.142:-.116),pitch:.122,dist:3.646*clamp(.857*height/width,1,2.17)}
    },
    at(k){return windows.get(k)?.q.id},
    update(t,hide,eye,actors){
      const night=f.sky.material.uniforms.night.value
      for(const o of windows.values()){
        o.g.visible=!hide&&o.here.distanceToSquared(eye)<100*100
        if(o.g.visible&&o.g.parent.visible)o.update(t,night)
      }
      for(const {q,m}of nearby.values()){
        const a=actors.get(q.a),b=actors.get(q.b)
        const A=a.root.position,B=b.root.position
        const inReach=!hide&&a.root.visible&&b.root.visible&&!a.body.route&&!b.body.route&&A.distanceToSquared(B)<9.621
        m.g.visible=inReach
        if(inReach){
          m.g.position.copy(A).lerp(B,.5)
          m.g.position.y+=2.166
          m.g.rotation.y=sites[customs[q.k].place][2]
          m.update(t,night)
        }
      }
    }
  }
}
