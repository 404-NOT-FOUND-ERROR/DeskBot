// A layered harbour inside the porthole, lit like a cut-paper lantern.
// The glass follows the hour on the entry, including archived rooms.
import {T,pi,tau,group,rod,bar,cyl,ball,box,grid,ring,star,moon,merge,loose,blend,shade,smooth,
  mesh,flat,cord,brass,cream,navy,wood,gold,red,dark} from './form.js'
import {disc} from './enamel.js'
const shell=0xffefd3,teak=0x88412d,deep=0x402935
const backlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const glow=new T.MeshLambertMaterial({color:0xffdd82,emissive:0xffae3e,emissiveIntensity:.61})
const round=x=>Math.sqrt(Math.max(0,.821*.821-x*x))
function backdrop(rim,h,sky,hour,spin){
  const night=sky==='stars'||hour<6||hour>=19
  const edge=!night&&(hour<8||hour>=17),snow=sky==='snow'
  const weather=['rain','cloud','snow'].includes(sky)
  const [top,low,sea,froth]=night?[0x2b2654,0x797ed9,0x206780,0x78d3dc]:
    weather?[0x66889b,0xe1e3c8,0x427f8e,0x88c5b9]:
    edge?[0x448baf,0xffba8d,0x288aa7,0x85dfdb]:[0x278ec7,0xccefe5,0x27aab6,0x89e8dd]
  const glowSky=group(rim)
  grid(glowSky,backlit,14,58,(v,u)=>{
    const a=(u-.5)*pi,y=.826*Math.sin(a)
    return [(v-.5)*1.652*Math.cos(a),y,0,blend(low,top,smooth(-.18,.809,y))]
  },true)
  grid(glowSky,backlit,5,24,(v,u)=>{
    const a=-pi/2+1.342*u,y=.826*Math.sin(a)
    return [(v-.5)*1.652*Math.cos(a),y,.031,blend(sea,froth,.344*u*u*u)]
  },true)
  merge(glowSky,{cast:false,receive:false,back:true});loose(glowSky)
  const left=(h.who%3)===2?1:-1
  if(night){
    moon(rim,glow,-left*.322,.429,.034,.197,-.235)
    for(const [x,y,r] of [[-.39,.49,.044],[0,.709,.028],[.091,.332,.046],[.577,.144,.029],[-.153,.531,.041],[-.561,.267,.023]]){
      star(rim,shell,-left*x,y,.046,r,4)
    }
  }else if(!weather){
    const y=edge?.336:.463
    disc(rim,glow,-left*.365,y,.031,.156,.026,36)
    ring(rim,0xffda89,-left*.365,y,.04,.18,.007,false,48)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      const u=group(rim,-left*.365,y,.048)
      u.rotation.z=a
      box(u,cream,0,.216,0,.013,.029,.012)
    }
  }
  for(let j=0;j<(weather?4:night?0:2);j++){
    const [x,y,s]=[[-.276,.416,1],[-.444,.249,.7],[.385,.353,.93],[.226,.55,1.03]][j]
    const c=group(rim,-left*x,y,.051+.008*j),hue=snow?0xdde3ed:weather?0xb6d1d8:shell
    c.scale.setScalar(s)
    for(const [dx,dy,r]of [[-.144,-.017,.056],[-.081,.007,.083],[.006,.049,.089],[.093,.008,.081],[.158,-.02,.047]])
      ball(c,hue,dx,dy,0,r,r,.022,20)
    box(c,hue,0,-.037,-.004,.308,.06,.022)
    if(weather)for(let i=-1;i<=1;i++){
      if(snow)star(c,shell,.104*i,-.117-i*.016,.019,.016,4)
      else rod(c,0x729eb6,[.092*i,-.108,.019],[.092*i-.025,-.173,.019],.006)
    }
  }
  // The land ends *inside* the circular brass rebate. The turned blade
  // and the foreshore are on separate depth planes.
  for(const [j,col]of [night?0x385078:snow?0xd4e3de:0x70afb0,night?0x2a4661:snow?0xadbdb3:0x618969].entries()){
    grid(rim,col,96,2,(u,v)=>{
      const x=(u-.5)*1.541
      const y=j===0?.108+.085*Math.cos(x*15+h.who)+.056*Math.sin(x*8):-.014+.04*Math.cos(x*13)
      return [x,-.202+v*(.202+y),.062+j*.012]
    },true)
  }
  const shore=group(rim,0,-.168,.086)
  box(shore,night?0x48395b:0xc38655,0,-.024,0,1.528,.055,.035)
  box(shore,snow?shell:0xffcf88,0,.015,.006,1.534,.026,.046)
  const yellow=night?glow:0xffcb63
  for(const [i,x] of [-.641,-.236,.041,.196,.613].entries()){
    const hue=[0xc9513c,0x326b87,0xbd4c3b,0x298586][(h.who+i)%4]
    const roof=group(shore,x*left,.015,.019)
    const wall=.121+(i+h.who)%3*.038, a=.081
    box(roof,i%2?0xffcf8f:0xffeabf,0,wall*.52,0,.136,wall,.04)
    flat(roof,snow?shell:hue,[[-a,wall],[0,wall+.093],[a,wall]],.047,.006).position.z=-.02
    for(const k of [-1,1])bar(roof,hue,[k*.087,wall-.012,.025],[0,wall+.089,.025],.024)
    for(const k of [-1,1])box(roof,night?yellow:navy,k*.031,.085,.023,.029,.051,.014)
    box(roof,teak,0,.031,.024,.032,.07,.018)
  }
  const light=group(shore,left*.433,.025,.039)
  cyl(light,cream,0,.163,0,.059,.322,.118,14)
  for(const y of [.098,.244])cyl(light,red,0,y,0,.123-y*.179,.052,.134-y*.179,14)
  cyl(light,teak,0,.324,0,.097,.028,.091)
  cyl(light,yellow,0,.392,0,.062,.128)
  cyl(light,red,0,.496,0,.006,.084,.104)
  ball(light,gold,0,.553,0,.022)
  if(h.field==='maker'){
    const mill=group(shore,left*-.43,.023,.026)
    cyl(mill,shell,0,.169,0,.066,.337,.108,12)
    cyl(mill,red,0,.397,0,0,.132,.128,12)
    const rotor=loose(group(mill,0,.313,.151))
    rod(mill,wood,[0,.313,0],[0,.313,.151],.019)
    for(let j=0;j<4;j++){
      const sail=group(rotor);sail.rotation.z=j*pi/2
      box(sail,wood,0,.099,0,.018,.213,.017)
      box(sail,paperGold,-.025,.147,0,.056,.131,.021)
    }
    disc(rotor,red,0,0,.008,.034,.037,14)
    merge(rotor)
    spin.push(t=>{rotor.rotation.z=.47-t*(sky==='wind'?.784:.411)})
  }else for(const x of [-.53,-.4,-.347]){
    const y=x===-.4?.094:.041
    cyl(shore,teak,x*left,.077,.051,.013,.143)
    for(const [k,c]of [0x28665a,snow?0xebecd1:0x64a060].entries())
      cyl(shore,c,x*left,.128+.098*k+y,.046,.002,.211,.096-.027*k,9)
  }
  // Little highlights and two tiny anchored boats.
  for(let i=0;i<31;i++){
    const y=-.252-((i*7)%31)*.017
    const x=round(y)*.82*Math.sin(i*7.76)
    box(rim,i%6===0?yellow:froth,x,y,.063,.054+.061*Math.abs(Math.sin(i)),.008,.012)
  }
  for(const [i,x]of [-.489,.401].entries()){
    const boat=group(rim,x,-.336-.086*i,.099)
    boat.scale.setScalar(i?.959:.731)
    flat(boat,red,[[-.125,.029],[.11,.029],[.074,-.016],[-.076,-.016]],.014,.002)
    rod(boat,teak,[0,.017,.014],[0,.203,.014],.008)
    flat(boat,cream,[[.006,.057],[.098,.057],[.006,.195]],.012,0)
    flat(boat,0xf9b54b,[[-.013,.061],[-.011,.15],[-.09,.061]],.012,0)
  }
}

const paperGold=0xffdc91
function curtain(rim,side,ink,accent){
  const cloth=group(rim)
  const drape=(u,v,offset=0)=>{
    const weight=Math.exp(-Math.pow((v-.573)/.234,2))
    const wave=(u*3.5+.041*Math.sin(v*5.2))*tau
    const width=.679-.115*v-weight*.369
    const x=.945+.087*v+weight*.151+(u-.5)*width
    const fall=(.019+.069*Math.pow(Math.sin((u+.08)*pi),2))*v*v*v
    const y=1.021-v*1.743-fall-.018*Math.sin(3.5*pi*u)**2*(1-v)
    const z=.291+.031*Math.sin(v*pi)+(.071-.045*weight)*Math.cos(wave)+.039*v*v+offset
    return [x*side,y,z]
  }
  grid(cloth,ink,56,39,(u,v)=>{
    const k=1.05-.135*Math.sin(pi*7*u+.917)-.182*Math.sin(v*4.97)+.118*Math.cos(u*3*pi)
    return [...drape(u,v),shade(ink,k)]
  },side<0)
  for(const [u,w] of [[.018,.031],[.953,.019]]){
    grid(cloth,accent,4,40,(n,v)=>drape(u+w*n,v,.005),side<0)
  }
  for(const [a,b,c] of [[.029,.042,gold],[.915,.954,shade(ink,.741)],[.948,.957,accent],[.984,1.001,brass]]){
    grid(cloth,c,56,2,(u,v)=>drape(u,a+v*(b-a),.005),side<0)
  }
  for(let j=0;j<7;j++){
    const u=(j+.48)/7
    const [x,y,z]=drape(u,0)
    const ringlet=ring(rim,brass,x,1.123,.303,.061,.01,false,18)
    ringlet.rotation.y=pi/2
    rod(rim,brass,[x,1.067,.303],[x,y-.009,z],.009)
    box(rim,paperGold,x,y-.019,z+.008,.038,.061,.021)
  }
  for(let i=0;i<7;i++){
    const [x,y,z]=drape((i+.51)/7,.931,.018)
    ball(cloth,cream,x,y,z,.014,.014,.01,8)
  }
  const knot=group(rim,side*1.139,-.032,.354)
  cyl(knot,shade(ink,.67),0,0,0,.161,.123,.156,30).scale.z*=.817
  for(const y of [-.039,.041])ring(knot,brass,0,y,0,.159,.012,true,32).scale.y*=.817
  const path=[[0,.021,.113],[-.038*side,-.168,.171],[side*.016,-.329,.136]]
  cord(knot,gold,path,.011,18)
  cyl(knot,brass,side*.016,-.4,.136,.031,.137,.067,16)
  ball(knot,accent,side*.016,-.328,.136,.047)
  disc(knot,brass,0,0,.121,.079,.046,32)
  disc(knot,ink,0,0,.151,.065,.017,32)
  star(knot,paperGold,0,0,.167,.049,4)
}
export function porthole(g,h,sky,hour,deepInk,accent,spin,filled){
  const rim=group(g,1.362,2.33,-2.131)
  disc(rim,teak,0,0,-.091,.987,.152,80)
  backdrop(rim,h,sky,hour,spin)
  // Laminated timber, seat, turned brass face and eight visible bolts.
  ring(rim,teak,0,0,.063,.889,.119,false,72)
  ring(rim,deep,0,0,.132,.831,.043,false,72)
  ring(rim,paperGold,0,0,.16,.822,.021,false,72)
  ring(rim,brass,0,0,.165,.89,.037,false,72)
  ring(rim,wood,0,0,.122,.967,.031,false,72)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4,x=.892*Math.sin(a),y=.892*Math.cos(a)
    disc(rim,wood,x,y,.199,.039,.016,20)
    disc(rim,gold,x,y,.216,.03,.022,6)
    box(rim,teak,x,y,.227,.032,.006,.006).rotation.z=a
  }
  for(let j=-1;j<2;j++)cyl(rim,j?teak:brass,-.915,.118*j,.208,.052,.112,.052,20)
  for(const y of [-.08,.08])box(rim,brass,-.925,y,.192,.206,.068,.043)
  disc(rim,brass,.916,0,.194,.075,.07,20)
  for(const y of [-1,1])ball(rim,gold,.914+y*.024,y*.045,.252,.029,.057,.025).rotation.z=-.447
  rod(rim,wood,[-1.38,1.123,.303],[1.38,1.123,.303],.039,.039,20)
  for(const sign of [-1,1]){
    const x=sign*1.285
    rod(rim,teak,[x,1.125,-.135],[x,1.125,.298],.046)
    ball(rim,gold,sign*1.387,1.123,.303,.074,.074,.074,20)
    curtain(rim,sign,deepInk,blend(accent,cream,.562))
    if(filled){
      rod(rim,brass,[sign*1.052,.315,-.121],[sign*1.052,.315,.496],.019)
      disc(rim,teak,sign*1.052,.315,.492,.046,.062,16)
      ball(rim,gold,sign*1.052,.315,.531,.034)
    }
  }
  return rim
}
