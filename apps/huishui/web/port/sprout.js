// Local visitors have their own geometry, not recoloured permanent cast
// members. Keeping the origin between the shoes also makes the walking cycle
// portable to the asset studio and other towns.
import {tau,group,loose,smooth,merge,ball,cyl,ring,box,rod,star,moon,shade,
        cream,brass,wood,gold,navy,red} from './form.js'

function joint(p,x,y,z){
  const g=loose(group(p,x,y,z))
  g.userData.sunTrack=true
  return g
}

function features(head,type,dye,face,shoe,{ink,trim,leaf,glass}) {
  const eyes=joint(head,0,-.01,.359)
  ball(head,dye,0,0,-.021,.403,.356,.345,16)
  ball(head,face,0,-.039,.101,.367,.287,.287,16)
  for(const s of [-1,1]){
    ball(head,0xe88d69,s*.21,-.101,.319,.069,.037,.021,8)
    ball(eyes,navy,s*.141,0,0,.043,.066,.032,10)
    ball(eyes,0xfffdee,s*.141+.008,.024,.029,.013,.016,.008,6)
    if(type===0||type===3){
      const flap=group(head,s*.274,.21,-.074)
      flap.rotation.z=-s*(type===0?.664:.452)
      ball(flap,dye,0,.071,0,.105,type===0?.156:.229,.091,9)
      ball(flap,face,0,.091,.045,.067,type===0?.092:.143,.049,8)
    }
  }
  ball(head,type===1?brass:shoe,0,-.089,.392,type===1?.055:.034,.022,.026,7)
  if(type===0) {
    ring(head,0x497c56,0,.274,0,.211,.051,true)
    cyl(head,leaf,0,.389,0,.018,.287,.036,7).rotation.z=.148
    for(const s of [-1,1]) ball(head,s===1?0x8cd150:0x519d55,s*.106,.487,0,.094,.186,.058,9).rotation.z=-s*1.09
    ball(head,red,-.091,.367,.118,.075,.083,.075,8)
  } else if(type===1){
    cyl(head,ink,0,.221,0,.451,.056,.47,16)
    cyl(head,cream,0,.298,0,.217,.127,.346,12)
    cyl(head,trim,0,.341,0,.234,.051,.268,12)
    ball(head,ink,0,.38,0,.222,.088,.219,10)
    star(head,gold,0,.297,.326,.096,5)
    rod(head,brass,[0,.369,0],[0,.546,0],.016)
    ball(head,glass,0,.561,0,.073,.073,.073,9)
  } else if(type===2){
    const shell=group(head,0,.206,-.061)
    shell.rotation.z=-.191
    ball(shell,trim,0,.089,0,.464,.238,.398,14)
    ring(shell,cream,0,-.025,0,.357,.03,true)
    for(let j=0;j<7;j++){
      const x=Math.sin(j*tau/7),z=Math.cos(j*tau/7)
      ball(shell,cream,.364*x,.212,.309*z,.077,.052,.062,7)
    }
    ball(shell,cream,.039,.318,.046,.103,.034,.088,9)
  }else{
    cyl(head,navy,0,.258,0,.231,.073,.333,14)
    moon(head,gold,0,.239,.276,.116,-.21)
    for(let j=0;j<3;j++)star(head,cream,.107*j-.1,.285,.207,.04,4)
  }
  merge(eyes,{receive:false})
  // Close both lids on the same cycle, with a small rounded hold.
  return angle=>{
    const d=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))
    eyes.scale.y=.091+.909*smooth(.016,.169,d)
  }
}

export function sprout(parent,{variant:v,ink,trim,glass,leaf}) {
  const face=0xffefc3, shoe=0x664050
  const type=v%4
  const rig=joint(parent,0,.37,0)
  const head=joint(rig,0,.383,.028)
  const dye=[0xffb357,ink,0x73bfab,0xce706b][type]
  ball(rig,ink,0,.031,0,.289,.298,.241,12)
  for(let i=0;i<2;i++)ball(rig,gold,0,.039-.089*i,.233,.023,.023,.027,7)
  cyl(rig,trim,0,.171,0,.283,.087,.295,16)
  ball(rig,trim,.123,.112,.211,.057,.154,.039,8).rotation.z=.371
  // A satchel with a different flap and stamp for each school.
  box(rig,wood,0,.003,-.251,.329,.314,.149)
  box(rig,shade(trim,.831),0,.087,-.289,.357,.164,.099)
  ball(rig,gold,0,.026,-.344,.043,.038,.029,8)
  for(const s of [-1,1])rod(rig,brass,[s*.134,-.026,-.302],[s*.232,.145,-.082],.024)
  const wink=features(head,type,dye,face,shoe,{ink,trim,leaf,glass})
  const arms=[],feet=[]
  for(const s of [-1,1]){
    const arm=joint(rig,.243*s,.118,0)
    ball(arm,ink,.045*s,-.078,.016,.092,.137,.097,8)
    ball(arm,face,.059*s,-.176,.036,.084,.095,.084,8)
    if(s>0&&type===1){
      rod(arm,wood,[.061,-.107,.076],[.061,-.241,.144],.017)
      cyl(arm,glass,.061,-.254,.14,.061,.105,.053,6)
      cyl(arm,trim,.061,-.196,.14,.029,.053,.083,6)
    }
    const foot=joint(parent,s*.119,.178,0)
    cyl(foot,cream,0,0,0,.061,.237,.064,8)
    ball(foot,shoe,0,-.081,.032,.105,.097,.157,9)
    ball(foot,trim,0,-.088,.146,.074,.032,.045,7)
    merge(arm);merge(foot)
    arms.push(arm);feet.push(foot)
  }
  merge(head);merge(rig)
  const tick=(t,{pace=1,gait=1,step=t*6.29*pace,nod=step,interest=0,contact=null}={})=>{
    const s=contact?.step??Math.sin(step),bob=Math.abs(s)
    wink((contact?nod*.798:step)+type*1.697+1.6)
    if(contact)gait=contact.amount
    rig.position.y=.37+(contact?.bob!=null?.729*contact.bob:.051*bob*gait)+.012*Math.cos(nod)*(1-gait)
    rig.rotation.z=.039*s*gait
    head.rotation.y=.111*Math.sin(nod)+interest
    head.rotation.x=.044*Math.cos(2*nod)*gait-.095*(1-gait)
    head.rotation.z=.033*Math.sin(nod*.71)*(contact?1-gait:0)
    for(let i=0;i<2;i++){
      const phase=i?s:-s
      if(!contact){
        feet[i].position.set((i?1:-1)*.119,.178+.069*Math.max(0,phase)*gait,phase*.158*gait)
        feet[i].rotation.x=.18*phase*gait
      }
      arms[i].rotation.x=-.319+(contact?-.634*phase:.765*phase*gait)-(i===1?.71:0)*(1-gait)*(.5+.5*Math.sin(2*nod))
    }
  }
  tick.rig={root:parent,torso:rig,head,arms,feet,small:true}
  return tick
}

// Seat height is the local datum. Feet either rest on a cab floor or straddle
// the saddle. Only the head turns; the grip stays with the bar when it rocks.
export function passenger(parent,p,which,saddle=false) {
  const type=which%4,face=0xffefc3,shoe=0x633845
  const ink=[0x25747a,0xbe4545,0x346197,0xd68440][(which+1)%4]
  const trim=[0xf7ab41,0xffdc91,0xe75452,0x2b8b86][(which+1)%4]
  const size=saddle?.819:.757
  const body=group(parent,saddle?.089:0,saddle?.339:-1.378,saddle?0:-.052,saddle?-Math.PI*.5:0)
  body.scale.setScalar(size)
  const head=joint(body,0,.61,.015)
  const dye=[0xffb357,0x725476,0x73bfab,0xca706a][type]
  const wink=features(head,type,dye,face,shoe,{...p,ink,trim})
  merge(head)
  ball(body,ink,0,.226,0,.271,.27,.216,12)
  cyl(body,trim,0,.344,0,.256,.076,.29,12)
  ball(body,trim,-.097,.241,.204,.052,.113,.032,7).rotation.z=-.162
  ball(body,gold,0,.169,.216,.024,.026,.019,6)
  for(const s of [-1,1]){
    const wrist=saddle?[s*.218,.228,.377]:[s*.211,.337,.351]
    rod(body,ink,[s*.214,.281,0],wrist,.092,.069)
    ball(body,face,...wrist,.083,.079,.081,8)
    const knee=saddle?[s*.347,.021,.139]:[s*.128,.041,.234]
    const ankle=saddle?[s*.431,-.209,.177]:[s*.128,-.107,.212]
    rod(body,navy,[s*.144,.121,-.014],knee,.095,.08)
    rod(body,cream,knee,ankle,.077,.059)
    ball(body,shoe,ankle[0],ankle[1],ankle[2]+.047,.103,.092,.133,9)
    ball(body,trim,ankle[0],ankle[1],ankle[2]+.147,.072,.047,.039,7)
  }
  return {head,size,type,pose(turn){
    const k=turn*2+which*1.847
    wink(turn*(saddle?5:9)+which*2.468+1.136)
    head.rotation.y=.273*Math.sin(k)+.084*Math.sin(k*2.5)
    head.rotation.z=.047*Math.cos(k*1.5)
    head.rotation.x=-.078+.064*Math.sin(k*2)
  }}
}
