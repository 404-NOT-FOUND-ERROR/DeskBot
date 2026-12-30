// Visual wrap for the five S17 looks. All dimensions in the display
// coordinate system of web/port/s17.bin, in millimetres. This never
// modifies a part or produces a manufacturing mesh.
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {deflateSync} from 'node:zlib'

import {mantle,tunic} from '../web/port/coat-cut.js'
export {mantle,tunic}
const {abs,min,max,sqrt}=Math
// Surface nets. One vertex per intersected cell. Project towards the
// analytic iso-surface; estimate normals on the continuous field so that
// low raking light reveals no steps at the mouth of a port.
export function sample(field,lower,upper,h){
  const [nx,ny,nz]=lower.map((l,i)=>2+Math.ceil((upper[i]-l)/h))
  const [x0,y0,z0]=lower
  const slab=nx*ny,L=slab*nz,step=[1,nx,slab],axis=[1,2,4]
  const jump=Array.from({length:8},(_,i)=>(i&1)+(i>>1&1)*nx+(i>>2)*slab)
  const grid=new Float32Array(L)
  for(let k=0,p=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    grid[p++]=field(x0+i*h,y0+j*h,z0+k*h)
  }
  // Resolve ambiguous checkerboards where the level set skims a cell
  // face. The smaller displacement retains the local tangent; each net
  // edge then has exactly two incident quads.
  let flips=0
  for(let pass=0;pass<6;pass++){
    let count=0
    for(let p=0;p<L;p++){
      const sign=grid[p]<0
      if(abs(grid[p])>h*.89)continue
      for(let j=0;j<3;j++){
        const b=p+step[j],d=p+step[(j+1)%3],a=b+step[(j+1)%3]
        if((grid[b]<0)===sign||(grid[d]<0)===sign||(grid[a]<0)!==sign)continue
        let nearest=p
        for(const k of [a,b,d])if(abs(grid[k])<abs(grid[nearest]))nearest=k
        grid[nearest]=grid[nearest]<0?h*.11:-h*.11
        count++
        break
      }
    }
    flips+=count
    if(!count)break
    if(pass===5)throw Error('Ambiguous level set '+flips)
  }
  const xyz=[],norm=[],index=[],ids=new Int32Array(L).fill(-1),e=.01983
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const p=i+j*nx+k*slab
    let mask=0
    for(let f=0;f<8;f++)if(grid[p+jump[f]]<0)mask|=1<<f
    if(mask===0||mask===255)continue
    let x=0,y=0,z=0,n=0
    for(let f=0;f<7;f++)for(let b=0;b<3;b++){
      if(f&axis[b])continue
      const other=f|axis[b]
      if(!((mask>>f^mask>>other)&1))continue
      const u=grid[p+jump[f]],v=grid[p+jump[other]],t=u/(u-v)
      x+=(f&1)+(b===0?t:0)
      y+=(f>>1&1)+(b===1?t:0)
      z+=(f>>2)+(b===2?t:0)
      n++
    }
    x=x0+(i+x/n)*h;y=y0+(j+y/n)*h;z=z0+(k+z/n)*h
    let a,b,d,r
    for(let l=0;l<2;l++){
      a=(field(x+e,y,z)-field(x-e,y,z))/(2*e)
      b=(field(x,y+e,z)-field(x,y-e,z))/(2*e)
      d=(field(x,y,z+e)-field(x,y,z-e))/(2*e)
      r=sqrt(a*a+b*b+d*d)||1
      if(!l){
        const scale=max(-.18*h,min(.18*h,field(x,y,z)/r))/r
        x-=scale*a;y-=scale*b;z-=scale*d
      }
    }
    const id=ids[p]=xyz.length/3
    xyz.push(x,y,z);norm.push(a/r,b/r,d/r)
    for(let q=0;q<3;q++){
      if(!((mask^mask>>axis[q])&1))continue
      const A=step[(q+1)%3],B=step[(q+2)%3]
      const w=ids[p-A-B],u=ids[p-A],v=ids[p-B]
      if(w<0||u<0||v<0)throw Error('Sampling grid needs a larger boundary')
      if(mask&1)index.push(id,u,w,id,w,v)
      else index.push(id,v,w,id,w,u)
    }
  }
  // Relax very thin quads along the surface. Project back to the
  // analytical shape on every pass to keep port dimensions unchanged.
  const avg=new Float64Array(xyz.length),cnt=new Uint32Array(xyz.length/3)
  for(let pass=0;pass<3;pass++){
    avg.fill(0);cnt.fill(0)
    for(let m=0;m<index.length;m++){
      const u=index[m],k=index[m%3===2?m-2:m+1]
      cnt[u]++
      for(let d=0;d<3;d++)avg[3*u+d]+=xyz[3*k+d]
    }
    for(let j=0;j<cnt.length;j++){
      const p=3*j,f=.55
      let x=xyz[p]*(1-f)+avg[p]*f/cnt[j],y=xyz[p+1]*(1-f)+avg[p+1]*f/cnt[j],z=xyz[p+2]*(1-f)+avg[p+2]*f/cnt[j]
      const a=(field(x+e,y,z)-field(x-e,y,z))/(2*e)
      const b=(field(x,y+e,z)-field(x,y-e,z))/(2*e)
      const d=(field(x,y,z+e)-field(x,y,z-e))/(2*e)
      const r=sqrt(a*a+b*b+d*d)||1
      const scale=field(x,y,z)/(r*r)
      xyz[p]=x-scale*a;xyz[p+1]=y-scale*b;xyz[p+2]=z-scale*d
      norm[p]=a/r;norm[p+1]=b/r;norm[p+2]=d/r
    }
  }
  return {xyz,norm,index}
}
export const surfaces=()=>[
 sample(mantle,[-42.19,38.99,-38.006],[42,112,35],.545),
 sample(tunic,[-34.226,-2.467,-33.512],[34,42,33],.5525)
]
export function encode(all){
  const bytes=[],add=v=>bytes.push(Buffer.from(v.buffer,v.byteOffset,v.byteLength))
  for(const {xyz,norm,index} of all){
    add(new Uint32Array([xyz.length/3,index.length]))
    add(new Float32Array(xyz))
    add(Int16Array.from(norm,t=>Math.round(32767*t)))
    if(norm.length%2)add(new Uint16Array([0]))
    add(new Uint32Array(index))
  }
  return deflateSync(Buffer.concat(bytes),{level:8})
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const data=surfaces()
  const raw=encode(data)
  writeFileSync(new URL('../web/port/s17-cloth.bin',import.meta.url),raw)
  console.log(data.map(t=>[t.xyz.length/3,t.index.length/3]),raw.length)
}
