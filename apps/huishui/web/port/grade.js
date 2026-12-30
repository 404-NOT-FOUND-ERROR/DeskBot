import {clamp,smooth,mix} from './form.js'
import {oldStreet,land,obstacle,around} from './map.js'
import {span} from './terrain.js'

// Earthworks on the short new hillside paths. Relax the line grade, roll
// off the shoulders, leave the old sills, bridgeheads and parcel pads fixed.
// The saved value is a *displacement*. Where two meshes meet, apply the
// same offset to both banks and all walking and placement queries.
export function earthwork(lines){
  const scale=5, key=(i,j)=>(i+1024)*2048+j+1024
  const pavement=new Map(),slabs=new Set()
  for(const {pts,w} of lines){
    const h=pts.map(({x,z})=>land(x,z)),n=h.length-1
    for(let t=0;t<20;t++) {
      const old=h.slice()
      for(let j=1;j<n;j++)h[j]=.36*old[j]+.32*(old[j-1]+old[j+1])
    }
    for(let j=0;j<=n;j++){
      const {x,z}=pts[j],reach=clamp(w,.7,1.17)+1.07
      const r=Math.ceil(reach*scale),a=Math.round(x*scale),b=Math.round(z*scale)
      for(let i=a-r;i<=a+r;i++)for(let k=b-r;k<=b+r;k++){
        const u=i/scale,v=k/scale,d=(x-u)**2+(z-v)**2
        if(d>=reach*reach)continue
        const id=key(i,k)
        let s=pavement.get(id)
        if(!s){s={i,k,y:0,weights:0,power:0};pavement.set(id,s)}
        const w0=(1-d/(reach*reach))**4
        s.y+=h[j]*w0;s.weights+=w0
        s.power=Math.max(s.power,smooth(reach,reach-1.21,Math.sqrt(d)))
      }
    }
  }
  const patch=new Map()
  for(const {i,k,y,power,weights} of pavement.values()){
    const x=i/scale,z=k/scale,base=land(x,z)
    if(base<.13||span(x,z)||obstacle(x,z,.14))continue
    let control=power*smooth(.34,1.335,oldStreet(x,z))*smooth(.13,.71,base)
    for(const post of around(x,z))if(post.parcel)control*=smooth(post[2]-.33,post[2]+.373,Math.hypot(x-post[0],z-post[1]))
    const shift=control*clamp(y/weights-base,-.923,.828)
    if(Math.abs(shift)<.001)continue
    patch.set(key(i,k),shift)
    for(const dx of [0,-1])for(const dz of [0,-1])slabs.add(key(Math.floor((i+dx)/scale),Math.floor((k+dz)/scale)))
  }
  const sample=(i,j)=>patch.get(key(i,j))||0
  return (x,z)=>{
    if(!slabs.has(key(Math.floor(x),Math.floor(z))))return 0
    const i=Math.floor(x*scale),j=Math.floor(z*scale),s=x*scale-i,t=z*scale-j
    return mix(mix(sample(i,j),sample(i+1,j),s),mix(sample(i,j+1),sample(i+1,j+1),s),t)
  }
}
