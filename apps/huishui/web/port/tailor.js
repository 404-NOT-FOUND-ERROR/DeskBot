// Surface studies on the measured S17. The head turns about its real axis.
// These sculpted pieces serve as a visual brief, not print files.
import {T,group,mesh,ball,rod,star,ring,lathe,cyl,box,shade,tau,pi,gold,brass,cream} from './form.js'
import {mantle,tunic} from './coat-cut.js'
import {puffHat,charm} from './folk.js'

const ice=0xfff1d6,white=0xfffcf2,amber=0xf39836,honey=0xffc24c,red=0xc63e30,leaf=0x67a644,
  dark=0x332447,corn=0xffcd57,porcelain=0xffeece,blue=0x374c87
const dot=(g,c,x,y,z,a,b=a,d=a,n=30)=>ball(g,c,x,y,z,a,b,d,n)
const {cos,sin,pow,abs}=Math
const two=[-1,1]

// Sweep tapered horns and stems with parallel-transported sections.
function sweep(g,c,line,radius,n=55,k=16){
  const curve=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p)))
  const shape=new T.TubeGeometry(curve,n,1,k,false)
  const pos=shape.attributes.position,p=new T.Vector3(),q=new T.Vector3()
  for(let i=0;i<=n;i++){
    curve.getPointAt(i/n,p)
    for(let j=0;j<=k;j++){
      const a=i*(k+1)+j
      q.fromBufferAttribute(pos,a).sub(p).multiplyScalar(radius(i/n)).add(p)
      pos.setXYZ(a,q.x,q.y,q.z)
    }
  }
  shape.computeVertexNormals()
  mesh(g,shape,c)
  for(const j of [0,1])dot(g,c,...line[j?line.length-1:0],radius(j),radius(j),radius(j),20)
}
function orbit(g,c,curve,r,n=128){
  const path=new T.CatmullRomCurve3(Array.from({length:n},(_,i)=>new T.Vector3(...curve(tau*i/n))),true)
  return mesh(g,new T.TubeGeometry(path,n,r,10,true),c)
}
function cuff(g,c,y,r=.62){
  const f=1-.242*pow(y/40,2.34)
  const edge=a=>{
    const z=sin(a),x=cos(a),gain=f/pow(pow(abs(x),2.5)+pow(abs(z),2.5),.4)
    return [x*gain*30.97,y,z*gain*29.49]
  }
  if(y>12)return orbit(g,c,edge,r,100)
  const points=Array.from({length:115},(_,i)=>edge((i/114-.5)*(tau-.951)+pi*.5))
  sweep(g,c,points,()=>r,116,12)
}
// Lay an extrusion across the convex face of a garment, following the
// support under each vertex. The star and both corners of a crescent
// stay seated even when the detail is mirrored.
function inlay(q,field,thickness,depth=.259){
  q.updateMatrix()
  const v=new T.Vector3(),p=v.clone(),inverse=new T.Matrix4()
  const axis=new T.Vector3(0,0,1).transformDirection(q.matrix)
  for(const obj of q.children){
    if(!obj.isMesh)continue
    obj.updateMatrix()
    inverse.copy(obj.matrix).invert()
    const pos=obj.geometry.attributes.position
    const point=t=>field(p.x+axis.x*t,p.y+axis.y*t,p.z+axis.z*t)
    let lo=1e5,hi=-1e5
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(obj.matrix)
      lo=Math.min(lo,v.z);hi=Math.max(hi,v.z)
    }
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(obj.matrix)
      const amount=(v.z-lo)/(hi-lo)
      v.z=0;p.copy(v).applyMatrix4(q.matrix)
      let left=11
      while(left>-13&&point(left)>0)left-=.435
      if(left<=-13)continue
      let right=left+.435
      for(let j=0;j<9;j++){
        const mid=(left+right)*.5
        if(point(mid)>0)right=mid
        else left=mid
      }
      v.z=left+amount*(obj===q.children[0]?thickness:.608)-depth
      v.applyMatrix4(inverse)
      pos.setXYZ(i,v.x,v.y,v.z)
    }
    obj.geometry.computeVertexNormals()
    obj.geometry.boundingBox=obj.geometry.boundingSphere=null
  }
}
function shellBack(x,y){
  return -1.1-33.48*pow(Math.max(.0001,1-pow(abs(x/38.34),2.5)-pow(abs((y-70)/38.25),2.5)),.4)
}
function speaker(g,k,rim,accent){
  const locus=(t,r=14.64)=>{
    const x=r*cos(t),y=71.315+r*sin(t)
    return [x-.23799,y,shellBack(x,y)]
  }
  orbit(g,rim,t=>locus(t),.687)
  for(let i=0;i<12;i++){
    const p=locus(i*tau/12)
    if(i%3===0)dot(g,accent,...p,1.27,1.27,1.172,20)
    else if(k==='cosmo')dot(g,gold,...p,.779)
  }
  const q=group(g,-.238,89.626,shellBack(0,89.626),pi)
  q.rotation.order='YXZ';q.rotation.x=-.326
  for(let j=-1;j<=1;j++)star(q,j?rim:accent,4.51*j,-.14*abs(j),.17,j?1.44:2.558,4)
  inlay(q,mantle,.831,.201)
}
function collar(g,c,b,field,style,suit){
  cuff(g,b,36.38,1.14)
  cuff(g,cream,34.87,.509)
  cuff(g,b,1.94,.712)
  for(const s of two){
    const lap=style.base==='坐姿',lift=lap?1:style.base==='云团'?.52:0
    const sleeve=group(g,s*(23.999-lift*1.25),22.472+lift*3.758,17.44+lift*.98,s*.117)
    sleeve.rotation.order='YXZ'
    sleeve.rotation.z=-s*(.566+.18*lift)
    sleeve.rotation.x=-.721-.405*lift
    dot(sleeve,shade(suit,.899),0,0,0,7.368,11.31,7.668)
    ring(sleeve,b,0,-5.844,0,6.467,.796,true,46)
    dot(sleeve,ice,0,-9.641,.199,6.211,6.749,6.623)
    dot(sleeve,ice,-s*3.28,-9.526,3.74,2.655,3.716,2.846,22)
    if(field==='cosmo')ring(sleeve,white,0,-4.28,0,6.911,.818,true,46)
  }
  if(style.base==='坐姿'){
    for(const s of two){
      const f=group(g,18.98*s,8.632,24.868,.182*s)
      dot(f,b,0,0,0,9.184,7.915,9.83)
      dot(f,cream,0,-.691,6.072,8.963,6.93,6.588)
      dot(f,shade(c,.63),0,-1.086,9.635,7.341,5.753,4.754)
      for(let i=-1;i<=1;i++)dot(f,shade(c,.488),1.47*s,2.97*i-.874,14.021-.572*i*i,4.123-abs(i),.607,.388,16)
    }
  }else if(style.base==='云团'){
    for(let j=-5;j<=5;j++){
      const a=j*.436,gain=1/(abs(cos(a))**2.5+abs(sin(a))**2.5)**.4,h=5.939-1.56*cos(5*a)
      dot(g,white,30.334*gain*sin(a),h+.203,29.335*gain*cos(a),9.416,h,8.223)
      const u=a+.203
      if(j!==5)dot(g,ice,33.944*sin(u),4.276,32.658*cos(u),6.521,3.965,6.123)
    }
  }
}
function beret(g,style){
  const cap=group(g,-1.044,111.667,-.737,.046)
  cap.rotation.z=-.094
  dot(cap,0x972f2c,0,.8,0,19.783,4.423,16.361,48)
  dot(cap,red,-.243,3.796,0,21.81,6.814,17.92,48)
  dot(cap,red,-.83,10.735,-.54,2.718,1.86,2.478)
  const clasp=group(cap,2.457,4.117,17.382)
  clasp.rotation.x=-.135
  charm(clasp,style,0,0,0,3.853)
  inlay(clasp,(x,y,z)=>Math.hypot((x+.243)/21.81,(y-3.796)/6.814,z/17.92)-1,1.072)
  for(const d of [-2,-1,1,2])dot(cap,cream,2+5.197*d,3.879,17.963*Math.sqrt(1-((2.24+5.197*d)/21.81)**2),.73)
}
function lamb(g,style){
  const yarn=0xffeccd
  for(const s of two){
    for(const [a,b,z,r]of [
      [9.91,107.471,6.021,8.016],[21.052,103.416,.232,7.708],
      [31.885,94.711,-5.619,8.327],[38.191,80.36,-10.171,7.481],
      [37.871,68.817,-1.94,6.674],[36.19,59.947,3.81,6.969],
      [34.992,55.41,-7.499,6.891],[34.984,66.913,-16.227,8.151],
      [32.289,80.776,-20.434,8.877],[26.282,93.158,-20.539,9.473],
      [9.27,102.43,-21.13,9.332],[12.515,94.183,-26.071,7.1]
    ])dot(g,yarn,s*a,b,z,r,r*.99,r*.887)
    const wool=group(g,38.063*s,80.204,6.238,s*.556)
    wool.rotation.order='YXZ'
    dot(wool,0xe89a38,0,0,0,10.549,10.154,7.313)
    const turn=Array.from({length:18},(_,i)=>{
      const f=i/17,a=-2.506+f*8.608,r=9.074-7.465*f
      return [s*r*cos(a),r*sin(a),f*8.347]
    })
    sweep(wool,0xffbf52,turn,t=>4.51-2.872*t,72,20)
    const ear=group(g,s*39.248,67.33,6.572)
    ear.rotation.z=s*.566
    dot(ear,ice,s*1.546,-.684,.047,7.626,4.212,4.034)
    dot(ear,0xf4a974,s*3.073,-.741,3.231,4.538,2.132,1.079)
  }
  beret(g,style)
}
function frog(g,style){
  for(const s of two){
    const eye=group(g,22.751*s,105.455,1.672,.163*s)
    eye.rotation.order='YXZ';eye.rotation.x=-.208
    dot(eye,0x83c450,0,0,0,11.73,11.676,10.82,42)
    dot(eye,honey,0,.747,7.115,8.615,8.558,5.171,40)
    dot(eye,dark,0,1.112,11.155,4.641,5.668,2.475,36)
    dot(eye,white,-1.212,2.864,13.148,1.243)
    dot(eye,ice,1.576,.025,13.198,.704)
    const cheek=group(g,35.28*s,68.212,13.686,.974*s)
    dot(cheek,0xf48965,0,0,0,5.62,2.682,2.271)
    for(const d of [-1,1])dot(cheek,cream,d*1.524,.081,2.086,.493,.954,.463,16).rotation.z=-.21
  }
  const cake=group(g,.11,104.63,-5.11)
  cake.rotation.x=.038
  cake.scale.setScalar(45.25)
  puffHat(cake,style)
}
function mintCap(g,style){
  const cap=group(g,-1.77,108.14,-4.945,.118)
  cap.rotation.z=-.055;cap.rotation.x=-.171
  dot(cap,0xeaaa3b,0,0,0,39.246,3.518,31.288,52)
  dot(cap,0xffd363,0,1.174,0,39.171,2.814,31.19,54)
  lathe(cap,0xffc958,0,0,0,[[0,0],[26,0],[24,7],[23,12],[20.675,14],[18,15.64],[0,16.1]],56)
  cyl(cap,red,0,6.517,0,23.746,5.313,25.146,60)
  ring(cap,brass,0,9.349,0,23.688,.484,true,58)
  const pin=group(cap,12.91,8.49,20.45,.576)
  charm(pin,style,0,0,0,5.62)
  inlay(pin,(x,y,z)=>Math.hypot(x,z)-Math.max(0,Math.min(25.146,25.146-(y-3.86)*.2694,
      y<9.35?32:y<12?24-(y-7)/5:y<14?23-1.1625*(y-12):20.675-1.63*(y-14))),1.35,.343)
  for(const s of two){
    const branch=group(cap,s*6.927,19.321,-.83)
    branch.rotation.z=s*.535
    dot(branch,leaf,0,0,0,9.94,3.917,4.375)
    dot(branch,0xaaca4d,0,-.092,3.472,7.827,.466,.864)
  }
}
function helmet(g,style){
  for(const s of two){
    const e=group(g,s*37.747,74.98,-3.221,pi*.5*s)
    for(const [r,y,t,c] of [[12,0,7.382,blue],[10.518,4.74,3.132,0x607fae],[8.731,6.42,2.145,ice],[5.581,7.91,1.778,0x307ba3]]){
      cyl(e,c,0,0,y,r,t,r*.935,44).rotation.x=pi/2
    }
    star(e,gold,0,0,8.84,4.117,4)
    if(s<0){
      rod(e,amber,[0,9,0],[-3,28.6,0],1.324)
      dot(e,gold,-3,28.6,0,4)
      ring(e,blue,-3,28.6,0,4.394,.869,true,39)
    }
  }
  const badge=group(g,-.238,107.102,6.366)
  badge.rotation.x=-.697
  charm(badge,style,0,0,0,2.968)
  inlay(badge,mantle,1.142)
}
function moonrise(g,style){
  for(const s of two){
    const t=group(g,21.872*s,102.935,-3.418)
    t.rotation.z=-s*.606
    dot(t,ice,0,0,0,7.831,12.642,7.11)
    dot(t,0xf4b19b,0,2,5.411,4.339,7.313,2.686)
  }
  for(const [x,y,z,r]of [[16.413,104.735,7.694,2.697],[10.449,105.549,7.621,1.984],[4.638,106.07,7.046,1.307]]){
    const p=group(g,x,y,z,.218)
    p.rotation.x=-.836
    star(p,honey,0,0,0,r,4)
    inlay(p,mantle,.876)
  }
}
// Shape the contact surfaces of hand-built trimmings around the lining.
// Work in part space so hood yaw and the position of the display plinth
// never affect the fit. Shared primitives are left intact for other scenes.
function conform(root,top){
  const v=new T.Vector3(),d=new T.Matrix4(),b=new T.Matrix4()
  root.updateWorldMatrix(true,true)
  const origin=root.matrixWorld.clone().invert()
  root.traverse(o=>{
    if(!o.isMesh)return
    d.multiplyMatrices(origin,o.matrixWorld);b.copy(d).invert()
    let dirty=false
    let pos=o.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(d)
      let scale=1
      if(top){
        const x=v.x+.23799,y=v.y-70,z=v.z+1.1
        const r=pow(pow(abs(x/35.45),2.5)+pow(abs(y/35.36),2.5)+pow(abs(z/30.48),2.5),.4)
        if(r>=1.034)continue
        scale=1.034/r
        v.set(x*scale-.23799,y*scale+70,z*scale-1.1)
      }else{
        const w=1-.242*pow(Math.max(v.y,0)/40,2.34)
        const r=pow(pow(abs(v.x/28.1),2.5)+pow(abs(v.z/26.7),2.5),.4)
        if(r>=w+.0395)continue
        scale=(w+.0395)/r;v.x*=scale;v.z*=scale
      }
      if(!dirty&&o.geometry.userData.template){
        o.geometry=o.geometry.clone();o.geometry.userData={};pos=o.geometry.attributes.position
      }
      dirty=true;v.applyMatrix4(b);pos.setXYZ(i,v.x,v.y,v.z)
    }
    if(dirty){o.geometry.boundingBox=null;o.geometry.boundingSphere=null}
  })
}
export function dressShell(hood,coat,k,style,colors,suit){
  const [,base,accent]=colors
  speaker(hood,k,k==='cosmo'?blue:shade(accent,.803),gold)
  collar(coat,base,accent,k,style,suit)
  if(!style.ink&&!style.seam&&!style.dream){
    const front=group(coat,0,18.21,28.984)
    front.rotation.x=-.153
    charm(front,style,0,0,0,7.749)
    inlay(front,tunic,1.47)
  }
  ;({lamb,frog,cosmo:helmet,leaf:mintCap,moon:moonrise})[k](hood,style)
  conform(hood,true);conform(coat,false)
}
