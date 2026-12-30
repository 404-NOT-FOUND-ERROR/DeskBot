// Built-in joinery, a shelf at eye level, and a hanging pictogram.
// The same ornaments can be used by carts and small street fixtures.
// Dimensions are local to the frontage, interior faces +Z into the street.
import {pi,tau,group,box,ball,cyl,ring,rod,bar,cord,star,moon,flat,
  cream,brass,wood,gold,green,navy,shade} from './form.js'

const catalogue=['tea','brass','florist','binder','buns','glazier',
  'florist','tea','binder','brass','buns','glazier']
export const stalls=Object.freeze({
  tea:'山茶糖水铺',brass:'晚风乐器行',florist:'芽芽花房',
  binder:'装订小屋',buns:'月牙面包坊',glazier:'星砂玻璃铺'
})
export const tradeAt=v=>catalogue[v%catalogue.length]
const stool=0x995131,grain=0xb86c3c,rust=0x7c3e31,umber=0x532f37,red=0xc24443,
  ivory=0xfff9df,duck=0x2b7880,pine=0x21464c,leaf=0x60a05c,lavender=0x8270a5
const palette=[0xd85844,0xf4bb56,0x387c74,0x785987,0xb0cb71,0x5082a0]
const disc=(p,c,x,y,z,r,d=.051,n=20)=>{const m=cyl(p,c,x,y,z,r,d,r,n);m.rotation.x=pi/2;return m}
function emblem(root,trade) {
  if(trade==='buns'){
    moon(root,gold,-.016,.003,.001,.189,-.221)
    star(root,ivory,.109,.088,.002,.069,4)
    star(root,ivory,.071,-.013,.003,.027,4)
  }else if(trade==='binder'){
    for(const s of [-1,1]){
      const page=group(root,s*.098,.01,.012,-s*.23)
      page.rotation.z=-s*.105
      box(page,gold,0,0,-.018,.217,.252,.046)
      box(page,ivory,0,.017,.007,.179,.235,.037)
      for(let j=0;j<2;j++)box(page,brass,.006,j*.061,.027,.106,.016,.014)
    }
    box(root,red,.05,-.072,.046,.025,.145,.017)
  }else if(trade==='brass'){
    for(const s of [-1,1]){
      const u=s*.087
      ball(root,gold,u-.029,-.119+s*.024,.012,.083,.06,.035,9).rotation.z=.38
      box(root,ivory,u+.031,.025+s*.024,.001,.037,.258,.031)
    }
    box(root,ivory,.031,.161,.003,.206,.056,.037).rotation.z=.237
  }else if(trade==='tea'){
    ring(root,gold,.125,-.022,.024,.073,.019,false,12)
    cyl(root,ivory,-.03,-.042,.013,.136,.143,.082,14).scale.z*=.457
    box(root,gold,0,-.138,.007,.361,.029,.051)
    for(let j=-1;j<=1;j++){
      const u=-.021+j*.074
      cord(root,gold,[[u,.058,.018],[u-.012,.112,.021],[u+.009,.165,.013]],.012,5)
    }
  }else if(trade==='glazier'){
    box(root,gold,0,.124,.01,.076,.125,.068)
    box(root,ivory,0,.184,.011,.114,.037,.073)
    disc(root,ivory,0,-.041,.012,.147,.062,16)
    disc(root,duck,0,-.04,.031,.107,.063,16)
    star(root,gold,0,-.031,.068,.087,4)
    star(root,gold,.15,.139,.016,.042,4)
    star(root,cream,-.157,.113,.016,.026,4)
  }else{
    for(let j=0;j<6;j++){
      const a=tau*j/6
      ball(root,ivory,Math.sin(a)*.119,Math.cos(a)*.119,.008,.063,.088,.044,8).rotation.z=-a
    }
    disc(root,gold,0,0,.037,.079,.059,14)
  }
}

export function fascia(root,p,side,z,tall){
  const {ink,variant:v}=p
  const pylon=group(root,-side*(tall?1.403:1.449),tall?2.724:2.623,z)
  // The full bracket starts at the wall, with a real return brace.
  box(pylon,umber,0,-.067,.057,.167,.34,.124)
  box(pylon,stool,0,0,.308,.097,.093,.653)
  rod(pylon,brass,[0,-.214,.119],[0,-.028,.391],.028)
  ball(pylon,gold,0,.002,.637,.063,.072,.066,8)
  const face=group(pylon,0,tall?-.491:-.446,tall?.479:.451,-side*.392)
  const size=tall?.344:.297
  rod(face,brass,[0,size-.032,0],[0,tall?.498:.45,0],.03)
  disc(face,umber,0,0,0,size,.107,22)
  disc(face,gold,0,0,.042,size-.034,.066,22)
  disc(face,shade(ink,.689),0,0,.061,size-.061,.081,22)
  const motif=group(face,0,0,.102)
  motif.scale.setScalar(tall?1:.879)
  emblem(motif,tradeAt(v))
  for(const s of [-1,1])disc(face,ivory,s*(size-.052),0,.086,.017,.036,7)
}
function book(g,x,y,z,c,h,w,tilt=0) {
  const b=group(g,x,y,z)
  b.rotation.z=tilt
  box(b,c,0,h*.5,0,w,h,.135)
  for(const s of [-1,1])box(b,gold,0,h*(.5+s*.327),.068,w+.002,.016,.014)
  box(b,cream,0,h*.595,.07,w*.62,.041,.016)
}
function vase(g,x,y,z,c,s){
  const pot=group(g,x,y,z)
  pot.scale.setScalar(s)
  cyl(pot,c,0,.103,0,.136,.206,.096,10)
  cyl(pot,cream,0,.199,0,.148,.044,.145,10)
  cyl(pot,umber,0,.223,0,.121,.016,.121,10)
  for(let i=0;i<5;i++){
    const a=tau*i/5,b=group(pot,0,.21,0,a)
    ball(b,i%2?green:leaf,0,.094,.093,.058,.159,.048,6).rotation.x=.59
  }
  for(let i=-1;i<=1;i++){
    const h=i? .438:.582
    rod(pot,pine,[0,.231,0],[i*.117,h,0],.014)
    const bulb=group(pot,i*.117,h,0,.19*i)
    bulb.rotation.z=-i*.418
    const petal=i===1?gold:i?ivory:0xf86461
    ball(bulb,petal,0,0,0,.082,.08,.074,7)
    for(const s of [-1,1])ball(bulb,petal,.048*s,.027,.006,.049,.077,.065,6).rotation.z=-s*.397
  }
}
export function bottle(g,x,y,z,c,s) {
  const vial=group(g,x,y,z)
  vial.scale.setScalar(s)
  cyl(vial,c,0,.032,0,.113,.064,.095,12)
  ball(vial,c,0,.125,0,.134,.152,.125,10)
  cyl(vial,c,0,.27,0,.048,.15,.069,10)
  cyl(vial,gold,0,.323,0,.069,.033,.071,10)
  cyl(vial,stool,0,.371,0,.045,.073,.043,8)
  disc(vial,cream,0,.135,.121,.063,.029,10)
  ball(vial,ivory,-.064,.206,.084,.023,.044,.018,6).rotation.z=-.454
}

function biscuit(g,x,y,z,v){
  const bun=group(g,x,y,z,.303*(v%2?1:-1))
  ball(bun,0xd4762d,0,.061,0,.141,.088,.108,10)
  ball(bun,0xffba56,0,.094,0,.131,.082,.106,10)
  for(let j=-1;j<=1;j++)ball(bun,0xffeb94,.051*j,.163-.011*j*j,0,.016,.014,.072,7).rotation.y=.347
}
function arrangement(g,trade,p){
  if(trade==='binder'){
    for(let i=0;i<5;i++)book(g,i*.113-.539,.842,.185,palette[i],.409+i%3*.072,.106)
    book(g,.055,.842,.185,stool,.491,.115,-.216)
    for(let j=0;j<3;j++){
      const node=group(g,.399,.884+.127*j,.179,-.27+j*.161)
      box(node,cream,0,.015,0,.354,.093,.208)
      const c=palette[3-j]
      for(const s of [-1,1])box(node,c,0,.015+s*.053,0,.389,.024,.224)
      box(node,c,0,.015,.098,.39,.108,.031)
    }
    const page=group(g,.329,1.377,.183)
    page.rotation.z=-.169
    box(page,umber,0,0,.013,.344,.339,.048)
    box(page,cream,0,.004,.042,.292,.291,.037)
    moon(page,0xcd6945,-.009,-.009,.071,.108)
  }else if(trade==='buns'){
    const rack=group(g,0,.907,.173)
    for(const t of [-1,1])box(rack,grain,t*.505,.163,-.041,.061,.469,.162)
    for(let k=0;k<2;k++){
      box(rack,wood,0,.282*k,0,1.174,.061,.283)
      for(let j=-1;j<2;j++)biscuit(rack,j*.335,.282*k+.037,.031,j+k)
      box(rack,0xdb8540,0,.283*k+.019,.149,1.208,.094,.033)
    }
    for(const t of [-1,1])ball(g,gold,t*.512,1.296,.151,.066,.089,.067,7)
  }else if(trade==='florist'){
    for(let i=-1;i<2;i++)vase(g,.388*i,.847,.188,i===0?duck:red,i?.76:1.039)
  }else if(trade==='tea'){
    const pot=group(g,-.242,1.124,.176)
    box(pot,cream,0,-.258,.009,.621,.048,.216)
    ring(pot,duck,.209,.004,.021,.103,.029,false,12)
    rod(pot,duck,[-.165,-.01,0],[-.303,.158,0],.041,.084)
    ball(pot,duck,0,-.034,.016,.219,.202,.166,12)
    cyl(pot,cream,0,.122,0,.11,.055,.174,10)
    ball(pot,brass,0,.17,0,.044,.06,.044,8)
    star(pot,gold,-.003,-.035,.18,.077,4)
    for(let i=0;i<3;i++){
      const u=.216+i*.111,h=.883+i*.131
      cyl(g,brass,u,h,.22,.143,.026,.143,10)
      cyl(g,i%2?red:ivory,u,h+.087,.22,.117,.146,.076,10)
      ring(g,i%2?red:ivory,u+.103,h+.118,.213,.054,.012,false,9)
    }
  }else if(trade==='brass'){
    const holder=group(g,0,.847,.196,-.022)
    box(holder,umber,0,.025,0,1.173,.049,.308)
    for(let i=0;i<7;i++){
      const u=(i-3)*.143,h=.667-i*.052,c=palette[(i+1)%6]
      cyl(holder,c,u,h*.5+.046,0,.061,h,.049,9)
      cyl(holder,gold,u,h+.05,0,.074,.034,.071,9)
      cyl(holder,umber,u,h+.067,0,.057,.013,.057,9)
    }
    box(holder,stool,0,.184,.099,1.124,.137,.055)
    for(let i=-3;i<=3;i++)box(holder,i===1?gold:cream,.138*i,.169,.143,.127,.094,.038)
  }else{
    box(g,stool,0,.907,.087,.634,.127,.227)
    for(let i=-2;i<=2;i++){
      const high=Math.abs(i)===2?.843:.978
      const c=[0x4784b3,0xd06b70,duck,lavender,0x71a34a][i+2]
      bottle(g,.241*i,high,.166+(i%2)*.049,c,[.81,.823,1.205,.817,.879][i+2])
    }
  }
}

export function shopWindow(root,x,z,p) {
  const g=group(root,x,0,z),{ink,variant}=p
  const trade=tradeAt(variant)
  // Back panel, transom, built-up sill, raised field panels and stops.
  box(g,shade(ink,.348),0,1.338,.064,1.276,1.33,.132)
  box(g,pine,0,1.267,.108,1.224,1.043,.061)
  for(let i=-2;i<=2;i++){
    box(g,i%2?cream:p.glass,i*.231,1.802,.139,.211,.246,.038)
    if(i%2===0)star(g,brass,i*.231,1.793,.169,.065,4)
  }
  box(g,grain,0,1.647,.179,1.22,.044,.115)
  box(g,shade(ink,.726),0,.537,.138,1.447,.514,.256)
  for(let j=-1;j<=1;j++){
    box(g,ink,.412*j,.527,.277,.363,.289,.062)
    box(g,shade(ink,.707),.412*j,.527,.312,.296,.218,.023)
    if(!j)glint(g,.519,.332)
  }
  box(g,umber,0,.749,.176,1.486,.097,.45)
  box(g,grain,0,.807,.191,1.482,.071,.466)
  box(g,gold,0,.786,.424,1.418,.023,.019)
  box(g,cream,0,1.981,.183,1.421,.088,.232)
  for(const s of [-1,1]) {
    const post=group(g,s*.663,1.441,.211)
    box(post,ink,0,0,0,.118,1.164,.198)
    box(post,shade(ink,1.284),0,0,.11,.061,1.151,.036)
    for(const t of [-1,1]){
      box(post,shade(ink,.756),0,t*.529,.001,.157,.136,.234)
      box(post,gold,0,t*.467,.011,.146,.029,.237)
    }
  }
  arrangement(g,trade,p)
}
function glint(p,y,z) {
  star(p,gold,0,y,z,.064,4)
  for(const s of [-1,1])disc(p,brass,.091*s,y,z,.013,.022,6)
}
