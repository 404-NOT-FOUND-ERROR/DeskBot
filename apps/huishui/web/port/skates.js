// A flying animal of the western ridge. The two tapered, cambered fins
// are lofted as closed sections; each wing and each part of the tail has
// a local joint. The stage and the town use the same time function.
import {pi,group,loose,grid,ball,cyl,ring,cord,star,moon,merge,
        cream,brass,wood,gold,mix,smooth} from './form.js'
export const rayPace=.672
export const rayNames=['星帆鳐','麦穗鳐','花窗鳐','雪灯鳐']
const milk=0xfff2d2,blue=0x20365c
const joint=(p,name,x=0,y=0,z=0)=>{
  const g=loose(group(p,x,y,z))
  g.userData.sunTrack=true
  g.name=name
  return g
}
// A swept leading edge and a concave trailing edge form a soft wing tip.
function wing(g,s,paint,mode){
  const {ink,trim,glass}=paint
  const leaf=mode===2,cold=mode===3
  const c=leaf?0xf6a49e:cold?0x94dee4:mode===1?0xffbf68:0x70cec9
  const reach=[1.99,1.883,1.706,1.942][mode]
  const tip=leaf?.373:cold?.48:.176
  const spec=u=>{
    const breadth=.013+(.985-.57*u)*Math.pow(1-u,.568)
    const a=.147+.351*Math.sin(pi*u*.85)-(.62+.12*mode)*u*u
    const arch=.234*Math.sin(u*pi)+tip*u**3
    return [s*u*reach,breadth,a,arch]
  }
  const pt=(u,t,side,amt=0)=>{
    const [x,b,z,y]=spec(u),k=pi*t
    return [x,y+b*.134*Math.sin(k)+amt*side,z+b*Math.cos(k)]
  }
  // u runs out along the span, v around its cross-section. The inner
  // edges are swallowed by the body. The strip along the nose is brass.
  const shell=(color,start,stop,n,offset=0)=>{
    grid(g,color,17,n,(u,v)=>pt(u,mix(start,stop,v),1,offset),s===1)
  }
  shell(ink,.054,.828,7)
  shell(c,.828,1.1,5)
  shell(milk,1.1,1.928,7)
  shell(gold,1.928,2.054,3)
  ball(g,ink,0,0,.147,.082,.136,1.012,12)
  const end=pt(1,.5,1)
  ball(g,trim,...end,.059,.066,.105,8)
  const stripes=mode===1?4:3
  for(let j=0;j<stripes;j++){
    const a=.261+j*(mode===1?.184:.211)
    const y=leaf?.561:.454
    const points=Array.from({length:13},(_,i)=>{
      const p=i/12
      return pt(a-.136*p+.017*Math.sin(p*pi),.109+p*.695,1,.004)
    })
    cord(g,j===1?cream:c,points,.024,13)
    for(const face of [1,-1]){
      const t=face===1?y:2-y
      const [x,h,z]=pt(a+.035,t,face,.016)
      const r=.082-.011*j
      ball(g,face===1?milk:trim,x,h,z,r,r*.37,r*1.22,9)
    }
  }
  for(let j=0;j<6;j++){
    const u=.22+j*.109
    ball(g,j%3===1?glass:gold,...pt(u,.746,1,.009),.039,.03,.036,7)
  }
  if(cold||leaf){
    for(let i=0;i<3;i++){
      const u=.846-i*.142,[x,y,z]=pt(u,1,-1)
      const a=ball(g,i===1?trim:c,x,y,z-.138,.113,.071,.346-.061*i,10)
      a.rotation.y=-s*.331
      ball(g,glass,x+s*.067,y,z-.326+.05*i,.052,.05,.062,8)
    }
  }
}

export function cloudRay(parent,paint){
  const {ink,trim,glass,variant}=paint
  const mode=variant%4
  const base=joint(parent,'Sail',0,1.282,0)
  // The cream belly wraps into the face, with real cheek, eye and brow
  // volumes. Separate fabric layers keep the colours at grazing angles.
  ball(base,ink,0,.059,-.142,.916,.493,1.199,24)
  ball(base,milk,0,-.089,.121,.853,.435,1.066,22)
  ball(base,trim,0,.12,-.532,.736,.363,.879,16)
  const face=group(base,0,-.006,.898)
  const fins=[],eyes=[]
  for(const s of [-1,1]){
    ball(face,cream,s*.648,.011,-.369,.303,.223,.493,15).rotation.z=s*.17
    const eye=group(face,s*.371,.022,.142,s*.452)
    const blink=joint(eye,'Blink '+s)
    eyes.push(blink)
    ball(blink,blue,0,0,0,.087,.112,.071,13)
    ball(blink,0xffffff,-.021,.04,.057,.026,.03,.022,8)
    ball(eye,0xe88870,s*.109,-.114,-.071,.118,.051,.039,9)
    const a=group(base,s*.524,.305,.579,-.08*s)
    a.rotation.z=-s*(mode===1?.66:.32)
    const height=mode===1?.416:.286
    ball(a,trim,0,height*.244,.048,.159,height,.142,13)
    ring(a,gold,0,height*.803,.04,.106,.018,true,16)
    ball(a,glass,0,height*1.097,.059,.082,.101,.083,12)
    if(mode===1)for(let j=0;j<3;j++)ball(a,gold,s*.113,-.026+.098*j,.034,.061,.124,.073,9).rotation.z=-s*.763
    const sail=joint(base,s<0?'Port wing':'Starboard wing',s*.641,.049,-.174)
    wing(sail,s,paint,mode)
    fins.push({s,sail})
    for(let j=0;j<4;j++)ball(base,j%2?gold:cream,s*(.465-.089*j),.477-.033*j,-.124-.209*j,.057,.053,.067,8)
    const flipper=ball(base,ink,s*.57,-.153,-.804,.186,.089,.538,12)
    flipper.rotation.y=-s*.615
  }
  cord(face,wood,[[-.129,-.067,.271],[0,-.121,.285],[.129,-.067,.271]],.019,10)
  const charm=group(base,0,.411,.572)
  charm.rotation.x=-.743
  if(mode===3)moon(charm,gold,0,.033,.066,.163,-.419)
  else star(charm,gold,0,.036,.069,.165,mode===2?6:4)
  ball(charm,glass,0,.036,.095,.05,.05,.042,9)
  ring(base,gold,0,-.458,.197,.091,.023,false,13)
  const bell=joint(base,'Chime',0,-.507,.196)
  cyl(bell,brass,0,-.083,0,.065,.143,.129,10)
  ring(bell,gold,0,-.142,0,.125,.022,true,12)
  ball(bell,glass,0,-.178,0,.071,.073,.07,9)
  const links=[]
  let prev=base
  for(let i=0;i<6;i++){
    const n=joint(prev,'Ribbon '+i,0,i?0:.017,i?-.293:-1.029)
    const w=.137-i*.014
    ball(n,i%3===1?trim:ink,0,0,-.15,w,w*.74,.228,10)
    if(i%2===1){
      const m=ring(n,gold,0,0,-.138,w*.841,.019,false,12)
      m.scale.y*=.841
    }
    prev=n;links.push(n)
  }
  for(const s of [-1,1]){
    const f=ball(prev,trim,s*.146,0,-.418,.133,.047,.328,11)
    f.rotation.y=-s*.694
  }
  star(prev,gold,0,.032,-.478,.139,4).rotation.x=pi/2
  ball(prev,glass,0,.06,-.467,.069,.062,.062,8)
  for(const g of [...fins.map(t=>t.sail),...links,...eyes,bell,base])merge(g)
  return (t,{pace=1}={})=>{
    const a=t*pace*rayPace
    const lid=1-.87*smooth(.989,1,Math.cos(a*2-2.36))
    for(const eye of eyes)eye.scale.y=lid
    base.position.y=1.282+.198*Math.sin(a*2-.352)
    base.position.z=.113*Math.sin(a)
    base.rotation.x=.136+.13*Math.cos(a*2)
    base.rotation.y=.179*Math.sin(a)
    base.rotation.z=.087*Math.sin(a+.638)
    bell.rotation.z=.316*Math.sin(a*4)
    for(const {s,sail} of fins){
      sail.rotation.z=s*(.091+.331*Math.sin(a*2+.287))
      sail.rotation.x=.093*Math.cos(a*2-.67)
    }
    for(const [i,n] of links.entries()){
      n.rotation.y=.131*Math.sin(a*2-.594*i)
      n.rotation.x=.142*Math.cos(a*3-.507*i)+.022
    }
  }
}
