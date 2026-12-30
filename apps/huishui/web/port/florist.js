// Botanical keepsakes. Each moving detail uses a whole number of strokes
// in a loop. A static home gets the same model in its rest position.
import {group,ball,cyl,box,bar,star,ring,cord,rod,cream,brass,gold,wood,navy,sea} from './form.js'
import {pair,each,disc,pearl,crock,blossom,shell,smile,green,tabletop,legs,
  rose,lake,peach,milk,ice,leaf,fern,lilac,umber} from './enamel.js'

function stem(p,x,y,z,h,dir,color){
  const g=group(p,x,y,z)
  cord(g,fern,[[0,0,0],[-dir*.044,.4*h,0],[dir*.067,.68*h,.004],[dir*.091,h,0]],.021)
  green(g,-.01,h*.265,.011,.206,-dir*.995)
  green(g,-.026,h*.408,.018,.22,dir*.731,fern)
  if(color)blossom(g,dir*.091,h,0,.193,color,gold)
  return g
}
function eaves(p,height=1.062){
  for(const s of pair){
    rod(p,wood,[s*.47,0,-.094],[s*.47,height,-.094],.047)
    rod(p,brass,[s*.46,height-.263,-.092],[s*.271,height,-.092],.016)
    cyl(p,gold,s*.47,.091,-.094,.074,.156)
  }
  box(p,wood,0,height,-.08,1.184,.089,.472)
  for(let i=-3;i<=3;i++){
    const t=box(p,i%2?sea:lake,i*.162,height+.063,-.072,.163,.081,.53)
    t.rotation.x=.245
    rod(p,i%2?lake:sea,[i*.163,height+.142,-.312],[i*.163,height+.004,.173],.062)
    pearl(p,i*.163,height+.004,.182,.034,gold)
  }
}
function rain(p,axis){
  eaves(p)
  for(let j=-2;j<=2;j++){
    const y=.369+.119*(j+2),x=.177*j
    const pipe=axis(p,'Rain note '+j,x,1.038,.054,(g,a)=>{g.rotation.z=.13*Math.sin(2*a+j*1.134)})
    rod(pipe,umber,[0,0,0],[0,-.174,0],.012)
    cyl(pipe,[lilac,lake,peach,fern,gold][j+2],0,-y*.5-.069,0,.056,y-.142)
    for(const h of [-.166,-y+.037])ring(pipe,gold,0,h,0,.057,.014,true,12)
    ball(pipe,ice,0,-y-.045,0,.047,.075,.048)
    const drop=axis(p,'Drip '+j,x,.451,.233,(g,a)=>{
      const u=(a*3/Math.PI+j*.155+2)%1
      const k=.0005+Math.sin(Math.PI*u)
      g.position.y=1.095-.973*u*u
      g.scale.setScalar(k)
    })
    ball(drop,ice,0,0,0,.035,.047,.038)
  }
  // A shallow catch basin follows the full width of the eaves.
  box(p,sea,0,.071,.106,.947,.138,.407)
  box(p,ice,0,.144,.107,.877,.017,.364)
  for(const z of [-.089,.299])box(p,brass,0,.145,z,.96,.024,.025)
}
function nest(p,axis){
  eaves(p,1.029)
  for(const i of pair)rod(p,brass,[.358*i,.996,-.002],[.287*i,.29,.077],.018)
  const bowl=axis(p,'Cradle',0,.29,.067,(g,a)=>{g.rotation.z=.062*Math.sin(2*a)})
  ball(bowl,wood,0,.024,0,.383,.183,.324,16)
  for(let i=0;i<4;i++){
    const straw=ring(bowl,i%2?brass:gold,0,-.08+i*.055,0,.297+i*.023,.035,true)
    straw.scale.y*=.827
  }
  for(let j=-1;j<=1;j++){
    const bird=group(bowl,.208*j,.184-.039*j*j,.052)
    ball(bird,j?milk:gold,0,0,0,.124,.161,.121,14)
    pearl(bird,-.041,.027,.102,.014,navy)
    pearl(bird,.041,.027,.102,.014,navy)
    ball(bird,peach,0,-.007,.124,.038,.02,.025)
    green(bird,.016,.13,.01,.083,-.719)
  }
  blossom(p,.453,.797,.031,.116,rose)
  for(const i of pair)green(p,i*.411,.104,.043,.274,-i*.344)
}
function mist(p,axis){
  const can=axis(p,'Irrigation pot',-.126,.387,-.058,(g,a)=>{g.rotation.z=-.12-.17*Math.sin(2*a)})
  ball(can,lake,0,.047,0,.37,.308,.296,18)
  ring(can,wood,-.321,.12,0,.201,.039)
  cyl(can,gold,0,.307,0,.212,.096,.193)
  ring(can,cream,0,.362,0,.204,.029,true)
  green(can,0,.366,0,.251,-.446)
  green(can,0,.383,0,.215,.713,fern)
  cord(can,lake,[[.206,.021,0],[.401,.191,0],[.573,.231,0],[.654,.178,0]],.056)
  rod(can,brass,[.595,.201,0],[.674,.126,0],.067,.108,12)
  blossom(can,0,.074,.302,.127,milk,peach)
  for(let i=0;i<3;i++){
    const drop=axis(can,'Drops '+i,.681,.082,.012,(g,a)=>{
      const u=.5+.5*Math.cos(a*4+i*2.09)
      g.position.y=.078-.229*u
      g.position.x=.68+.047*u
      g.scale.setScalar(.001+4*u*(1-u))
    })
    ball(drop,ice,0,0,0,.029,.039,.028)
  }
  crock(p,.411,.012,.092,.152,.187,peach)
  for(const s of pair)green(p,.412,.183,.096,.163,s*.683)
  cyl(p,wood,-.161,.071,0,.296,.133,.26)
}
function paint(p,axis){
  legs(p,.464,.172,1.021,fern)
  for(const s of pair)bar(p,wood,[s*.407,.131,0],[s*.407,1.082,0],.076)
  box(p,lake,0,1.113,0,1.038,.096,.185)
  blossom(p,-.39,1.125,.1,.145,rose)
  for(let j=-2;j<=2;j++){
    const turn=axis(p,'Four sides '+j,j*.15,.613,.018,(g,a)=>{
      // Pause when the four painted faces meet, then flip one slat at a time.
      const x=a+.093*j
      g.rotation.y=x-.229*Math.sin(4*x)
    })
    box(turn,umber,0,0,0,.086,.681,.086)
    each(4,(x,z,i,a)=>{
      const h=group(turn,.047*x,0,.047*z,a)
      box(h,[lake,lilac,peach,fern][i],0,0,0,.093,.661,.013)
      pearl(h,0,.174*Math.cos(j+i),.016,.038,milk)
      for(const s of pair)box(h,gold,0,s*.276,.009,.096,.023,.012)
    })
  }
  box(p,wood,0,.204,.003,.886,.075,.187)
}
export function florist(k,p,axis) {
  switch(k){
  case 'rain':return rain(p,axis)
  case 'migration':return nest(p,axis)
  case 'dew':return mist(p,axis)
  case 'art':return paint(p,axis)
  case 'early':{
    crock(p,0,.02,0,.353,.482,lake)
    ring(p,gold,.349,.281,.002,.127,.041)
    smile(p,0,.312,.305,.518)
    const bud=axis(p,'First bud',0,.472,0,(g,a)=>{g.rotation.z=.181*Math.cos(a)})
    stem(bud,0,0,0,.53,1,rose)
    green(bud,.012,.021,-.041,.442,-.963)
    green(bud,-.017,.049,-.062,.374,.921)
    return
  }
  case 'frost':{
    crock(p,0,.006,0,.306,.39,fern)
    for(let i=0;i<6;i++){
      const j=i%3
      green(p,(j-1)*.094,.322,i<3?.043:-.044,i<3?.577:.712,(1-j)*(i<3?.48:.708),[leaf,fern,leaf][j])
    }
    for(let j=0;j<5;j++){
      const yarn=ring(p,j%2?ice:milk,0,.162+j*.081,0,.308+j*.012,.058,true,28)
      yarn.rotation.y=.037*j
    }
    for(let j=-1;j<=1;j++)box(p,j?lake:ice,-.136+j*.065,.144,.348,.061,.233,.076)
    star(p,peach,.144,.364,.355,.097)
    return
  }
  case 'lush':{
    tabletop(p,1.078,.531,.343,fern)
    for(let i=-1;i<=1;i++){
      crock(p,.334*i,.388,0,.146,.209,i?lake:peach)
      for(const j of pair)green(p,.317*i,.578,0,.27,.339*j)
    }
    rod(p,wood,[0,.347,-.175],[0,.997,-.175],.042)
    const fan=axis(p,'Herb fan',0,.988,-.117,(g,a)=>{g.rotation.z=2*a})
    each(6,(x,y,j,a)=>green(fan,0,0,0,.343,-a,j%2?leaf:fern))
    disc(fan,gold,0,0,.033,.069,.129)
    return
  }
  case 'affection':{
    for(const s of pair){
      crock(p,s*.261,.018,0,.211,.282,s>0?rose:lake)
      cord(p,fern,[[s*.261,.256,0],[s*.164,.46,-s*.062],[-s*.18,.749,-s*.062],[-s*.257,.891,0]],.027)
      green(p,.233*s,.379,0,.274,-s*.705)
      green(p,-.164*s,.677,-s*.061,.257,s*.749)
      const fl=axis(p,'Twins '+s,-.274*s,.943,0,(g,a)=>{g.rotation.z=s*.261*Math.cos(a)})
      blossom(fl,0,0,0,.218,s>0?peach:rose,milk,8)
    }
    ring(p,gold,0,.61,0,.489,.021,false,38)
    return
  }
  case 'seed':{
    tabletop(p,1.08,.619,.16)
    for(let i=0;i<6;i++){
      const x=(i%3-1)*.342,z=i>2?-.148:.171,y=i>2?.436:.224
      if(i>2)box(p,fern,x,.33,z,.341,.214,.319)
      crock(p,x,y,z,.144,.207,[rose,lake,gold,lilac,peach,fern][i])
      green(p,x,y+.188,z,.181+(i%3)*.057,-.538)
      green(p,x,y+.188,z,.173,.496,fern)
      if(i>2)blossom(p,x+.097,y+.422,z,.099,i===4?milk:rose)
    }
    return
  }
  case 'sea':{
    crock(p,0,0,0,.412,.479,lake)
    shell(p,0,.066,.386,.393)
    ball(p,milk,0,.15,.489,.091)
    for(const s of pair){
      green(p,s*.061,.412,.039,.731,-s*.409,s<0?leaf:fern)
      green(p,s*.132,.428,.087,.537,-s*.818)
    }
    const flower=axis(p,'Tideflower',0,.724,.16,(g,a)=>{g.rotation.z=.221*Math.cos(a)})
    rod(flower,fern,[0,0,0],[0,.22,0],.025)
    shell(flower,0,.126,0,.311)
    pearl(flower,0,.173,.064,.079)
    return
  }}
  throw Error('未登记的花房物件 '+k)
}
