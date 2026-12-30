// Modular forms for the street edge. Every element is built in local space,
// with the front at +Z. Palettes are linearised in the shared mesh builder.
import {T,pi,group,box,ball,stone,cyl,ring,rod,bar,star,moon,flat,
  cream,brass,wood,gold,green,shade,color} from './form.js'
import {fascia,shopWindow} from './merchants.js'
import {tidecraft} from './tidecraft.js'
import {buildRide} from './skyworks.js'
import {catalog} from './parcels.js'

// [roof, secondary, wall, high meadow, low meadow, road, blossoms, leaf]
export const schemes={
  honey:  [0xbb4438,0x297974,0xffebb0,0xcadd67,0x7db350,0xe7b269,0xffa489,0x75b455],
  sky:    [0x347c9c,0xd7664c,0xffe4b0,0xcbd878,0x88ba6a,0xe5ba82,0xffc665,0x50a675],
  frost:  [0x3e567c,0xb04a47,0xf9e4ca,0xf4fcff,0x97bfdb,0xd1b6a4,0xbcb4f8,0x367389],
  apple:  [0x9c4337,0x607d45,0xffde99,0xc9db68,0x8ab153,0xeec274,0xffb7a7,0x8fbb42],
  lagoon: [0x398b81,0xde7954,0xffeed6,0x95d480,0x53ae8c,0xf3cd92,0xffa2b9,0x419b73],
  pine:   [0x3d7269,0xcd8341,0xfce3a8,0xadce8d,0x6eab83,0xcba374,0xffbc8e,0x448078],
  amber:  [0xb64839,0x1b7a84,0xffdd91,0xffcd80,0xe78d56,0xf3be7a,0xf87345,0x80944b],
  clover: [0x447d70,0xd84445,0xffebbf,0xd7e776,0x86b950,0xe3b270,0xffbe6c,0x61a960],
  coral:  [0xd65c63,0x409784,0xffecbc,0xa8df81,0x70b88b,0xffce8e,0xff9e8d,0x3ba984]
}
const porcelain=0xfff7df,teak=0x824232,trimBrown=0x633e3b,windowBlue=0x235565
export function studioGlass() {
  return new T.MeshLambertMaterial({color:color(0xffca6c),emissive:color(0xffae46),emissiveIntensity:.246})
}
function disk(g,c,x,y,z,r,w=.094) {
  cyl(g,c,x,y,z,r,w,r,14).rotation.x=pi/2
}
function shutters(g,n,x,y,z,w,h,p) {
  const {ink,glass}=p
  const frame=group(g,x,y,z)
  box(frame,trimBrown,0,0,0,w+.12,h+.127,.119)
  box(frame,n%3?glass:windowBlue,0,0,.073,w,h,.082)
  box(frame,cream,0,0,.119,.053,h,.044)
  box(frame,wood,0,h*.5+.073,.031,w+.199,.082,.171)
  box(frame,shade(ink,1.144),0,h*.5+.118,.063,w+.277,.054,.219)
  box(frame,cream,0,.031,.119,w,.047,.047)
  for (const s of [-1,1]){
    const wing=group(frame,s*(w/2+.129),0,.035,s*.277)
    box(wing,ink,0,0,0,.203,h+.046,.061)
    for(let j=-1;j<=1;j++)box(wing,shade(ink,j===0?.869:.689),0,j*h*.358,.039,.196,j?.063:.048,.041)
    if(n%2)for(const k of [-1,1])box(wing,shade(ink,1.237),0,k*h*.182,.049,.146,.117,.047).rotation.x=.111
  }
  box(frame,wood,0,-h/2-.096,.111,w+.221,.087,.316)
  if(n%2===0){
    box(frame,ink,0,-h/2,.173,w+.156,.166,.24)
    for(let j=-2;j<=2;j++){
      const u=j*w*.176
      ball(frame,j%2===0?0x6d9940:0x8eb148,u,-h/2+.123,.183,.118,.124,.127,6)
      ball(frame,j%2===0?gold:0xfc765f,u,-h/2+.19,.243,.081,.089,.078,6)
    }
  }
}
function arch(g,x,z,ink,glass,v) {
  const door=group(g,x,0,z)
  door.scale.x=1.104
  box(door,trimBrown,0,1.081,0,1.055,1.805,.134)
  disk(door,trimBrown,0,1.931,0,.526,.134)
  box(door,ink,0,1.078,.087,.857,1.636,.099)
  disk(door,ink,0,1.892,.088,.432,.099)
  disk(door,glass,0,1.759,.158,.268,.063)
  ring(door,gold,0,1.76,.187,.281,.032)
  if(v%3===0){
    for(const s of [-1,1])box(door,cream,0,1.759,.206,.038,.524,.038).rotation.z=s*.784
  }else if(v%3===1){
    moon(door,cream,-.021,1.775,.212,.172,-.142)
    star(door,gold,.109,1.831,.221,.068,4)
  }else{
    box(door,wood,0,1.761,.207,.512,.042,.039)
    box(door,wood,0,1.759,.206,.042,.512,.034)
  }
  box(door,shade(ink,1.175),0,.698,.143,.752,.701,.019)
  box(door,trimBrown,0,.372,.162,.742,.06,.039)
  for(const t of [.492,1.286])box(door,brass,-.329,t,.164,.165,.052,.041)
  disk(door,shade(ink,.661),.302,1.213,.157,.118,.048)
  box(door,cream,-.079,1.264,.149,.365,.113,.046)
  box(door,brass,-.079,1.264,.175,.307,.067,.023)
  box(door,trimBrown,-.079,1.247,.192,.251,.029,.019)
  for(let j=-1;j<=1;j++)box(door,shade(ink,.85),.236*j,.713,.141,.187,.629,.028)
  ball(door,gold,.302,1.213,.241,.071,.067,.079,10)
  box(door,0x9e6742,0,-.26,.198,1.193,.887,.471)
  box(door,cream,0,.172,.181,1.198,.157,.485)
  box(door,0xb27b5b,0,.277,.179,1.163,.066,.474)
  box(door,0xcd9b62,0,.077,.349,1.222,.094,.26)
  box(door,shade(ink,.678),0,.319,.259,.639,.021,.212)
  for(const s of [-1,1])box(door,gold,s*.276,.332,.257,.022,.009,.21)
}

function stripedShade(g,x,y,z,w,c,n=9) {
  const step=w/n
  const flounce=Array.from({length:9},(_,i)=>[Math.cos(pi*i/8)*step*.499,-Math.sin(pi*i/8)*.099-.021])
  const edge=[[-step*.499,.113],[step*.499,.113],...flounce]
  for(let j=0;j<n;j++){
    const col=j%2?porcelain:c
    const u=x+((j+.5)/n-.5)*w
    box(g,col,u,y+.053,z-.164,step,.08,.427).rotation.x=.23
    box(g,col,u,y-.076,z+.201,step,.086,.392).rotation.x=.442
    const valance=flat(g,col,edge,.046,.003)
    valance.position.set(u,y-.21,z+.328)
    box(g,col,u,y-.141,z+.355,step,.071,.079)
    box(g,shade(col,.884),u,y-.199,z+.383,step,.021,.014)
  }
  rod(g,wood,[x-w*.5,y-.184,z+.27],[x+w*.5,y-.184,z+.27],.036)
  for(const s of [-1,1]){
    const sx=x+s*w*.448
    rod(g,brass,[sx,y-.563,z-.291],[sx,y-.179,z+.304],.029)
    ball(g,gold,x+s*(w/2+.008),y-.183,z+.268,.048,.061,.049,8)
  }
}

function gable(g,w,d,h,rise,p,steep) {
  const {ink,variant}=p
  const peak=flat(g,cream,[[-w/2,0],[0,rise],[w/2,0]],d-.073,.012)
  peak.position.set(0,h,-d/2+.035)
  const half=w*.5+.218, theta=Math.atan2(rise,half),len=Math.hypot(half,rise)
  for(const s of [-1,1]) {
    const wing=group(g,s*half*.5,h+rise*.514,0)
    wing.rotation.z=-theta*s
    box(wing,trimBrown,0,-.118,0,len+.069,.16,d+.599)
    const rows=steep?6:4
    for(let i=0;i<rows;i++){
      const outer=(i+.5)/rows-.5
      const coat=shade(ink,.877+.049*(i%3)),slope=-.069*s
      box(wing,coat,s*len*outer,.024,0,len/rows+.036,.182,d+.64).rotation.z=slope
      const strip=group(wing,s*len*outer,.117,0)
      strip.rotation.z=slope
      const span=d+.54,tiles=steep?7:6,unit=span/tiles,offset=i%2?.5:0
      for(let j=0;j<=tiles;j++){
        const a=Math.max(0,j-offset),b=Math.min(tiles,j+1-offset)
        if(b<=a)continue
        const u=((a+b)/2-tiles*.5)*unit
        const dye=shade(ink,.896+.041*((j*7+i*3+variant)%4))
        box(strip,dye,0,.001,u,len/rows+.011,.029,unit*(b-a)-.014)
        if((j+variant+i)%3===0)box(strip,shade(ink,1.13),s*(len/rows*.474),.009,u,.041,.023,unit*(b-a)-.035)
      }
      for (const k of [-1,1])
        box(wing,shade(ink,1.163),s*len*outer,.038,k*(d/2+.306),len/rows+.012,.197,.092)
    }
    bar(wing,cream,[-len/2+s*.087,-.132,d/2+.325],[len/2+s*.087,-.132,d/2+.325],.091,.096)
  }
  const ridge=cyl(g,shade(ink,.673),0,h+rise+.122,0,.159,d+.816,.159,10)
  ridge.rotation.x=pi/2
  for(const s of [-1,1]){
    const beam=group(g,0,h,s*(d/2+.061),s<0?pi:0)
    for(const t of [-1,1])bar(beam,wood,[.687*t,.005,0],[1.028*t,.368,0],.079,.08)
    ball(g,shade(ink,.897),0,h+rise+.117,s*(d/2+.393),.166,.159,.127,9)
    disk(g,gold,0,h+rise+.117,s*(d/2+.516),.055,.038)
  }
  if(rise>1.025) {
    const z=d/2+.012,y=h+rise*.342
    disk(g,trimBrown,0,y,z,.326)
    disk(g,p.glass,0,y,z+.066,.243)
    ring(g,brass,0,y,z+.134,.244,.038)
    const pin=variant%2?star:moon
    pin(g,cream,0,y,z+.171,.155)
  }
  if(variant%3!==1){
    const chimney=group(g,variant%2?.879:-.879,h+rise-.169,-.472)
    box(chimney,teak,0,0,0,.429,1.348,.473)
    for(let j=0;j<3;j++)
      box(chimney,0xd58a57,0,.286*j-.135,.232,.452,.071,.067)
    box(chimney,porcelain,0,.682,0,.572,.177,.59)
    box(chimney,trimBrown,0,.793,0,.351,.077,.393)
    for(const s of [-1,1])for(let j=0;j<2;j++)box(chimney,0xb96544,s*.218,.279*j+.005,.063*s,.027,.126,.231)
  }
}

function rowHouse(g,p,shop) {
  const {variant:v,ink,trim,wall,glass}=p
  const w=shop?3.31:2.921,d=shop?2.716:2.454
  const top=shop&&v%3!==0,h=top?3.831:2.689
  box(g,trimBrown,0,-.52,0,w+.047,1.474,d+.087)
  for(const f of [-1,1]){
    const base=group(g,0,0,f*(d/2+.041),f<0?pi:0)
    for(let j=0;j<5;j++)box(base,j%2?0xa96550:0xb77859,(j-2)*w*.2,.095,0,.194*w,.177,.036)
  }
  box(g,wall,0,(h+.2)*.5,0,w,h-.079,d)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      box(g,teak,s*(w/2-.05),h*.54,k*(d/2-.041),.162,h-.099,.175)
      box(g,0xae704d,s*(w/2-.049),.412,k*(d/2-.045),.214,.376,.224)
    }
    const edge=group(g,s*w/2,0,0,s*pi/2)
    shutters(edge,v+s,0,1.517,0,.951,.834,p)
    if(top)shutters(edge,v,0,3.186,0,.783,.65,p)
  }
  for(const b of top?[.264,2.57,h]:[.263,h])box(g,wood,0,b,0,w+.18,.147,d+.183)
  const side=v%2?1:-1
  arch(g,-side*(shop?.801:.668),d/2+.023,trim,glass,v)
  if(shop){
    shopWindow(g,side*.722,d/2+.017,p)
    stripedShade(g,side*.71,2.219,d/2+.351,1.705,ink,v%3===0?5:7)
    fascia(g,p,side,d/2,top)
  }else shutters(g,v+2,side*.652,1.382,d/2+.033,.777,.857,p)
  if(top)for(const k of [-1,1])shutters(g,v+1,k*.778,3.186,d/2+.044,.759,.628,p)
  const back=group(g,0,0,-d*.5,pi)
  shutters(back,v+1,0,1.443,0,.873,.723,p)
  if(top)shutters(back,v+2,0,3.156,0,1.016,.601,p)
  const tall=v%4===2||!shop&&v%3!==0
  const rise=tall?1.677:1.189
  if(v%4===3) {
    // A tiled lantern hip instead of a gable. The lookout echoes the
    // brass window of the neighbouring steep roofs.
    const base=group(g,0,h,0)
    base.scale.set(1,1,(d+.573)/(w+.573))
    const eaves=group(base,0,0,0,pi*.25)
    box(g,teak,0,h,0,w+.38,.175,d+.39)
    const radius=(w+.573)*Math.SQRT1_2
    for(let t=0;t<5;t++){
      const r=radius*(1-t*.126)
      cyl(eaves,shade(ink,.786+.049*t),0,.14+t*.223,0,r-.337,.279,r,4)
    }
    const lantern=group(g,0,h+1.192,0)
    cyl(lantern,glass,0,.151,0,.443,.452,.449,8)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      cyl(lantern,wood,.448*Math.sin(a),.15,.448*Math.cos(a),.043,.48,.046,6)
    }
    cyl(lantern,trim,0,.438,0,.17,.281,.61,8)
    ball(lantern,gold,0,.641,0,.119,.137,.119,8)
  }else gable(g,w,d,h,rise,p,tall)
  // Raised railings split upper and lower shops from the main street.
  if(top&&v%2===0){
    const porch=group(g,0,2.59,d/2+.211)
    box(porch,teak,0,0,0,2.661,.117,.448)
    for(let j=-5;j<=5;j++)box(porch,j%2?trim:cream,.252*j,.184,.172,.068,.346,.071)
    box(porch,trimBrown,0,.37,.179,2.667,.082,.104)
  }
  if(!shop&&v%2){
    for(let j=-1;j<=1;j++) {
      const awning=group(g,-side*.66+j*.372,2.387,d/2+.202)
      box(awning,j?ink:trim,0,0,0,.383,.151,.614).rotation.x=.267
      ball(awning,gold,0,-.104,.275,.044,.081,.062,7)
    }
  }
  if(shop||v%2===0){
    const drain=group(g,side*(w/2+.092),0,-d/2+.151)
    const start=h-.14
    rod(drain,0x684f48,[0,.219,0],[0,start,0],.059,.065)
    rod(drain,0x684f48,[0,start,0],[side*.179,h+.016,0],.064)
    for(const y of [.41,h*.648,h-.243])cyl(drain,brass,0,y,0,.081,.056,.078,8)
    bar(g,shade(ink,.713),[side*(w/2+.254),h-.054,-d/2-.166],[side*(w/2+.254),h-.054,d/2+.187],.106,.092)
  }
}
function tree(g,{biome,variant:v,leaf,flower}) {
  const frost=biome==='frost',pine=frost||biome==='pine'&&v%3!==2
  const fall=biome==='amber'||biome==='apple'&&v%5===0
  const a=v*.211
  const bark=trimBrown
  cyl(g,bark,0,.657,0,.149,2.746,.242,7)
  const c=fall?0xda7e39:leaf
  if(pine) {
    for(let j=0;j<4;j++){
      const h=1.47+j*.701,r=1.183-j*.22
      const co=shade(c,.674+j*.118)
      cyl(g,co,0,h+.592,0,.046,1.412,r,8)
      if(frost)cyl(g,0xf2fdff,0,h+.806,0,.039,1.219,r*.871,8)
    }
  }else if(biome==='lagoon'&&v%3===0||biome==='coral'&&v%2){
    rod(g,bark,[0,.68,0],[.176,2.946,.122],.186,.112,8)
    for(let j=0;j<8;j++){
      const a=j*2.4,top=group(g,.139,2.863,.082,a)
      const m=stone(top,j%2?0x4da25a:c,0,j%2?-.068:.136,.723,.388,.181,.869)
      m.rotation.x=j%2?.447:-.349
      if(j%3===0)ball(top,0xe3a540,0,-.146,.261,.168,.192,.169,7)
    }
  }else{
    const spring=v%4===0,ink=spring?flower:c
    for(let i=0;i<5;i++){
      const x=Math.cos(i*2.391+a)*.61,z=Math.sin(i*2.391+a)*.61
      const y=2.01+.316*(i%3)
      rod(g,bark,[0,.946,0],[x,y,z],.124,.078,6)
      const m=ball(g,shade(ink,.761+(i%3)*.136),x,y,z,.718,.806,.693,7)
      m.rotation.y=i*1.83
    }
    ball(g,shade(ink,1.114),0,2.952,0,.889,.961,.84,8)
    for(let j=0;j<(spring?12:7);j++){
      const x=Math.sin(j*2.41+a),z=Math.cos(j*2.41+a)
      const h=1.998+.307*(j%4)
      const d=j%4===3?.836:1.066
      ball(g,spring?cream:fall?gold:v%2?0xffb84d:0xe65238,d*x,h,d*z,.119,.123,.114,6)
    }
  }
  for(let i=0;i<3;i++)
    stone(g,i%2?shade(c,.781):c,.316*Math.cos(i*2.1),.061,.316*Math.sin(i*2.1),.281,.243,.317)
}
function amenity(g,{ink,trim,glass,variant:v},kind) {
  if(kind==='lamp') {
    cyl(g,ink,0,.179,0,.184,.742,.259,10)
    cyl(g,trimBrown,0,1.192,0,.082,1.656,.128,8)
    for(const h of [.536,1.74])cyl(g,gold,0,h,0,.136,.084,.146,8)
    if(v%4===2||v%4===3) {
      const own=v%2===0,cap=group(g,0,1.883,0)
      cyl(cap,trimBrown,0,.34,0,.069,.817,.081,8)
      for(const j of own?[-1,1]:[1]){
        bar(cap,ink,[0,.486,0],[j*.438,.825,0],.094)
        box(cap,trim,0,.83,0,1.168,.096,.102)
        const shade=group(cap,j*.455,.421,0)
        cyl(shade,brass,0,.217,0,.029,.357,.025,6)
        ball(shade,glass,0,0,0,.189,.253,.189,10)
        cyl(shade,ink,0,.252,0,.064,.143,.222,8)
        ball(shade,gold,0,-.244,0,.066,.087,.066,7)
      }
      if(!own)moon(cap,gold,-.352,.858,0,.289,-.246)
      star(cap,gold,0,.99,0,.19)
      return
    }
    cyl(g,brass,0,1.874,0,.293,.138,.137,8)
    cyl(g,glass,0,2.179,0,.283,.52,.248,8)
    cyl(g,ink,0,2.547,0,.057,.278,.419,8)
    ball(g,gold,0,2.705,0,.083,.131,.083,7)
    for(let j=0;j<4;j++){
      const a=j*pi/2+.785
      rod(g,wood,[Math.sin(a)*.247,1.937,Math.cos(a)*.247],[Math.sin(a)*.289,2.451,Math.cos(a)*.289],.029)
    }
  }
  if(kind==='bench'){
    for(const s of [-1,1]){
      for(const j of [-1,1])box(g,ink,s*.788,.159,j*.278,.118,.739,.129)
      bar(g,ink,[s*.788,.389,-.233],[s*.788,1.063,-.359],.114)
      box(g,ink,s*.788,.397,0,.13,.141,.784)
    }
    for(let i=-1;i<=1;i++)box(g,0xc27f4b,0,.514,i*.211,1.981,.103,.19)
    if(v%3===1){
      for(let i=-4;i<=4;i++){
        const h=.976+.104*Math.cos(i*.503)
        box(g,i%2?ink:trim,i*.213,.78,-.34,.196,h-.59,.079)
      }
      disk(g,gold,0,.862,-.292,.108,.044)
    }else for(const h of [.783,1.018])box(g,v%2?trim:wood,0,h,-.343,1.981,.196,.081)
    for(const s of [-1,1]){
      box(g,ink,s*.846,.605,.222,.079,.367,.094)
      box(g,trimBrown,s*.846,.781,0,.127,.095,.674)
      for(const j of [0,1])disk(g,gold,s*.762,.776+j*.231,-.291,.033,.037)
    }
  }
  if(kind==='cart'){
    box(g,wood,0,.827,0,1.753,.762,1.024)
    box(g,0x753f35,0,.469,0,1.838,.096,1.09)
    box(g,shade(ink,.827),0,1.145,0,1.831,.079,1.139)
    box(g,0xcd8351,0,1.192,0,1.858,.053,1.135)
    for(const s of [-1,1]) {
      const cap=group(g,s*.883,0,0,s*pi/2)
      for(let j=-2;j<=2;j++)box(cap,j%2?0xaa5833:0xba703d,.187*j,.836,.008,.176,.55,.029)
      bar(cap,shade(trim,.947),[-.429,.579,.027],[.419,1.091,.027],.063,.035)
      rod(g,trimBrown,[s*.607,.372,-.608],[s*.607,.372,.607],.066)
    }
    box(g,trim,0,.857,.532,1.694,.483,.079)
    for(let i=-2;i<=2;i++)star(g,gold,i*.321,.851,.589,.087,4)
    for(const s of [-1,1]){
      for(const j of [-1,1])cyl(g,wood,s*.764,1.873,j*.384,.045,1.587,.052,7)
      for(const t of [-1,1]){
        const wheel=group(g,s*.607,.363,t*.576,t===1?0:pi)
        disk(wheel,trimBrown,0,0,0,.368,.117)
        disk(wheel,ink,0,0,.058,.324,.058)
        ring(wheel,gold,0,0,.079,.298,.029,false,18)
        for(let k=0;k<4;k++){
          const rail=box(wheel,shade(ink,1.68),0,0,.091,.039,.581,.025)
          rail.rotation.z=k*pi/4
        }
        disk(wheel,gold,0,0,.107,.102,.088)
        disk(wheel,wood,0,0,.146,.057,.049)
      }
      for (const t of [-1,1]){
        const brace=group(g,s*.763,0,t*.385)
        cyl(brace,brass,0,1.296,0,.061,.185,.072,8)
        rod(brace,wood,[0,2.198,0],[-s*.374,2.503,0],.031)
      }
    }
    if(v%3===1){
      for(let j=0;j<5;j++){
        const x=.308*(j-2),h=j%2?.321:.215
        cyl(g,j%2?ink:cream,x,1.291,0,.113,h,.141,10)
        for(let k=-1;k<=1;k++){
          rod(g,green,[x,1.339,0],[x+k*.13,1.674+h*.609,.157*k],.017)
          ball(g,[0xe2575b,0xf0af2b,0xffefc8][k+1],x+k*.13,1.674+h*.609,.157*k,.112,.102,.135,7)
        }
      }
    } else if(v%3===2){
      for(let k=-2;k<=2;k++)for(let i=0;i<2;i++){
        const bun=group(g,k*.302,1.278,i*.363-.194,k*.061)
        ball(bun,0xefab56,0,0,0,.144,.105,.214,8)
        for(let s=-1;s<=1;s++)box(bun,0xffde8b,0,.097,.073*s,.149,.019,.024,.173)
      }
    } else for(let i=0;i<3;i++)
      for(let j=0;j<6;j++)
        ball(g,[0xfb9948,0xdd5a3a,0x8ac456][(j+i+v)%3],(j-2.5)*.236,1.283,(i-1)*.263,.143,.139,.149,6)
    for(const s of [-1,1]){
      const top=group(g,0,0,0,s<0?pi:0)
      stripedShade(top,0,2.617,.349,2.002,ink,9)
    }
  }
}

export function paintFor(biome,variation=0,glass=studioGlass()) {
  const [roof,color,wall,,,,flower,leaf]=schemes[biome]||schemes.honey
  const flip = variation%3===1
  const ink=flip?color:roof,trim=flip?roof:color
  return {ink,trim,wall,glass,biome,flower,leaf,variant:variation}
}
export function makeAsset(g,kind,p) {
  if(!Object.hasOwn(catalog,kind))throw Error('未知的街景构件')
  let run
  if(kind==='cabin'||kind==='shop')rowHouse(g,p,kind==='shop')
  else if(kind==='tree')tree(g,p)
  else if(['lamp','cart','bench'].includes(kind))amenity(g,p,kind)
  else if(catalog[kind].family==='exhibit')run=tidecraft(g,kind,p)
  else run=buildRide(g,kind,p)
  return run
}
