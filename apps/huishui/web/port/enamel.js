// Miniature scale. A finished piece stands on y=0, its front faces +Z.
// Moving groups are separate from the enamel body and have absolute poses.
import {group,flat,merge,loose,ball,cyl,ring,box,star,pi,tau,cord,rod,cream,wood,navy,gold} from './form.js'
export const peach=0xfa7853,rose=0xf28394,ruby=0xbb4042,milk=0xfff6de,
  leaf=0x7fbf55,fern=0x26836b,lake=0x2697aa,ice=0xa3e6ee,lilac=0x8575c1,umber=0x663936
export const pair=[-1,1]
export const disc=(p,c,x,y,z,r,w,n=18)=>{
  const m=cyl(p,c,x,y,z,r,w,r,n)
  m.rotation.x=pi/2
  return m
}
export function each(n,fn,offset=0){
  for(let i=0;i<n;i++){
    const a=(i+offset)*tau/n
    fn(Math.sin(a),Math.cos(a),i,a)
  }
}
export function movement(){
  const joints=[]
  const axis=(p,name,x,y,z,pose)=>{
    const g=loose(group(p,x,y,z))
    g.name=name
    g.userData.sunTrack=true
    joints.push({g,pose})
    return g
  }
  function apply(root,secs=6.4){
    if(!joints.length)return
    for(const {g} of joints.slice().reverse())merge(g,{back:true})
    root.userData.loop=secs
    const tick=root.userData.sample=t=>{
      const a=t*tau/secs
      for(const {g,pose} of joints)pose(g,a)
    }
    tick(0)
  }
  return {axis,apply}
}
export function pearl(p,x,y,z,r=.051,c=milk){
  return ball(p,c,x,y,z,r,r,r*.64,8)
}
export function blossom(p,x,y,z,r,c=rose,core=gold,n=6){
  const g=group(p,x,y,z)
  each(n,(u,v,j,a)=>{
    const petal=ball(g,c,r*.637*u,r*.637*v,0,r*.258,r*.427,r*.19,8)
    petal.rotation.z=-a
  })
  ball(g,core,0,0,r*.117,r*.357,r*.357,r*.236)
  pearl(g,-r*.12,r*.17,r*.294,r*.073)
  return g
}
export function green(p,x,y,z,r,angle=.23,c=leaf){
  const g=group(p,x,y,z)
  g.rotation.z=angle
  ball(g,c,0,r*.48,0,r*.226,r*.515,.112*r)
  rod(g,fern,[0,0,r*.038],[0,r*.866,r*.133],.023*r,.01*r,6)
  return g
}
export function spark(p,x,y,z,r){
  const g=group(p,x,y,z)
  each(8,(u,v,j,a)=>{
    const drop=ball(g,j%2?gold:peach,u*r*.839,v*r*.839,0,.093*r,.218*r,.079*r,7)
    drop.rotation.z=-a
  })
  ball(g,gold,0,0,0,.562*r,.562*r,.192*r,14)
  pearl(g,-r*.152,r*.18,r*.172,r*.117)
  return g
}
export function smile(p,x,y,z,r){
  for(const s of pair){
    ball(p,navy,x+s*.244*r,y,z,r*.057,r*.072,r*.071)
    pearl(p,x+s*.244*r-r*.019,y+r*.023,z+.062*r,r*.02)
    ball(p,rose,x+s*.345*r,y-r*.088,z-.019*r,r*.069,r*.032,r*.032)
  }
  cord(p,umber,[[-.093*r+x,y,z],[x,y-.05*r,z+.02*r],[.093*r+x,y,z]],r*.016,7)
}
export function shell(p,x,y,z,r){
  const g=group(p,x,y,z)
  for(let j=-4;j<=4;j++){
    const piece=group(g)
    piece.rotation.z=.286*j
    const b=r*(1-Math.abs(j)*.036)
    ball(piece,j%2?0xffb09a:0xffdcac,0,b*.436,0,r*.177,b*.517,r*.249,12)
    pearl(piece,0,b*.815,b*.176,.037*r)
  }
  for(const s of pair)ball(g,rose,s*r*.217,.033*r,0,r*.238,r*.164,r*.169)
  return g
}
export function bell(p,x,y,z,r,c=gold){
  const g=group(p,x,y,z)
  g.scale.setScalar(r)
  ball(g,c,0,-.387,0,.418,.397,.417,16)
  cyl(g,c,0,-.538,0,.397,.372,.552,18)
  ring(g,cream,0,-.718,0,.522,.055,true)
  ball(g,peach,0,-.782,0,.149)
  star(g,milk,0,-.361,.412,.142,4)
  return g
}
export function legs(p,w,d,h,c=wood){
  for(const x of pair)for(const z of pair){
    const a=x*w,b=z*d
    rod(p,c,[a*1.042,.023,b*1.036],[a,h,b],.047,.056,9)
    cyl(p,gold,a*1.042,.039,b*1.036,.05,.04)
  }
}
export function tabletop(p,w,d,h,c=wood){
  legs(p,w*.365,d*.367,h)
  box(p,c,0,h,0,w,.091,d)
  box(p,gold,0,h-.048,0,w*.971,.026,d*.962)
  box(p,cream,0,h+.049,0,w*.986,.021,d*.983)
}
export function crock(p,x,y,z,r,h,c=fern){
  const g=group(p,x,y,z)
  cyl(g,c,0,.457*h,0,r,.917*h,r*.717,18)
  ring(g,cream,0,h*.247,0,r*.778,r*.048,true)
  cyl(g,umber,0,h*.909,0,r*.935,.022,r*.938,16)
  ring(g,gold,0,h*.915,0,r*.97,r*.118,true)
  return g
}
export function fruit(p,x,y,z,r,c=peach){
  ball(p,c,x,y,z,r,r*.908,r,12)
  pearl(p,x-.314*r,y+.314*r,z+r*.857,.133*r)
  green(p,x,y+.84*r,z,.696*r,-.981)
}
export function book(p,c,x,y,z,w,h,d){
  const b=group(p,x,y,z)
  box(b,cream,0,h*.49,0,w*.903,h*.906,d*.849)
  box(b,c,0,h*.496,d*.442,w,h*.987,d*.083)
  box(b,c,0,h*.496,-d*.442,w,h*.987,d*.083)
  cyl(b,c,-w*.483,h*.496,0,d*.486,h*.987)
  for(const u of [.194,.869])ring(b,gold,-w*.483,h*u,0,d*.501,.012,true,12)
  return b
}
export function tile(p,c,x,y,z,w,h,d,r=.068){
  const g=group(p,x,y,z)
  const corners=[]
  for(let j=0;j<4;j++){
    const x=(w/2-r)*(j>1?-1:1),y=(h/2-r)*(j===1||j===2?-1:1)
    for(let i=0;i<=5;i++){
      const a=pi*(j+i/5)/2
      corners.push([x+r*Math.sin(a),y+r*Math.cos(a)])
    }
  }
  const plate=flat(g,c,corners,d,0)
  plate.position.z=-d*.5
  return g
}
