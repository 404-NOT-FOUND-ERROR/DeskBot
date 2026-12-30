// Each square borrows a pavement trade from its landmark. The local origin
// and axes are also the foundation axes. No second, floating street mesh.
import {T,tau,pi,blend,color,mesh,surface} from './form.js'
import {canWalk,land,oldLand,oldStreet} from './map.js'
import {span} from './terrain.js'
import {chance,gardenSoil} from './basin.js'

const css=(c,v=1)=>'#'+color(c).multiplyScalar(v).convertLinearToSRGB().getHexString()
const cream='#fff2c9',shade='#84524b',rust='#d88152'
export function square(c,r,q,palette,roadLight) {
  const [roof,trim,,,,road]=palette,a=r.plaza
  const {feature,biome}=r,slate=biome==='frost'||biome==='clover'
  const hub=feature==='wheel',mill=feature==='mill',clock=feature==='orrery',pool=feature==='palmhouse'
  const tile=css(blend(road,slate?0xd1cabc:0xffe2a3,slate?.729:.28))
  const ink=css(blend(roof,road,.16)),mint=css(blend(trim,0xfff0cd,.173))
  c.save()
  c.translate(r.x,r.z)
  c.rotate(-r.yaw)
  c.globalAlpha=1
  function path(rad,n=0){
    c.beginPath()
    if(!n){c.arc(0,0,rad,0,tau);return}
    for(let i=0;i<n;i++){
      const u=(i+.5)*tau/n
      c.lineTo(rad*Math.sin(u),rad*Math.cos(u))
    }
    c.closePath()
  }
  function panel(rad,fill,shape=0){
    path(rad,shape);c.fillStyle=fill;c.fill()
  }
  function line(rad,w,tint,shape=0) {
    path(rad,shape)
    c.lineWidth=w;c.strokeStyle=tint;c.stroke()
  }
  function each(n,fn){
    for(let j=0;j<n;j++){
      c.save();c.rotate(j*tau/n);fn(j);c.restore()
    }
  }
  const tip=(z,t,h,tint)=>{
    c.fillStyle=tint;c.beginPath()
    c.moveTo(0,z-h);c.lineTo(t,z);c.lineTo(0,z+h);c.lineTo(-t,z);c.closePath();c.fill()
  }
  const dot=(x,z,r,tint)=>{
    c.fillStyle=tint;c.beginPath();c.arc(x,z,r,0,tau);c.fill()
  }
  if(mill){
    // A work yard worn by wagon tracks. No formal kerb in the valley.
    c.globalAlpha=.118
    for(let i=0;i<284;i++){
      const u=q()*tau,d=Math.sqrt(q())*(a-.18)
      dot(Math.sin(u)*d,Math.cos(u)*d,.38+q()*.552,q()<.63?roadLight:css(road))
    }
    c.globalAlpha=.87
    panel(a*.817,roadLight)
    line(a*.74,.088,css(road,.766))
    line(a*.695,.05,css(road,.74))
    each(28,()=>{
      c.fillStyle=q()<.4?'#eac08b':'#efcf9d'
      c.fillRect(-.202,a*.57,.413,.383)
    })
    c.globalAlpha=.337
    for(let i=0;i<257;i++){
      const u=q()*tau,d=Math.sqrt(q())*a
      dot(Math.sin(u)*d,Math.cos(u)*d,.031+q()*.084,q()<.63?cream:shade)
    }
  }else{
    const n=hub?10:clock?12:pool?8:0
    c.globalAlpha=.186;panel(a+.35,shade,n)
    c.globalAlpha=1
    panel(a+.17,css(road,.74),n);panel(a+.039,cream,n);panel(a-.123,tile,n)
    c.save()
    path(a-.163,n);c.clip()
    const count=hub?14:clock?16:12
    if(hub||clock)each(count,j=>{
      c.globalAlpha=clock?.317:.281
      c.beginPath();c.moveTo(0,0);c.arc(0,0,a,0,tau/count)
      c.fillStyle=clock?(j%2?'#80aab0':'#fff3c0'):(j%2?cream:rust)
      c.fill()
    })
    if(pool){
      c.fillStyle='#86c7ba'
      c.fillRect(-a,-a,2*a,2*a)
      for(let j=-8;j<=8;j++)for(let i=-6;i<=6;i++){
        const x=(i+(j&1)*.5)*.869,y=j*.568
        c.beginPath();c.arc(x,y,.553,pi,2*pi)
        c.fillStyle=q()<.56?'#86cbb2':'#76bbaf'
        c.fill();c.lineWidth=.062;c.strokeStyle='#dff6cf';c.stroke()
      }
    }
    c.restore()
    c.globalAlpha=1
    if(clock){
      line(a-.515,.192,mint,n);line(a-.486,.072,cream,n);line(a*.644,.113,ink)
      each(16,j=>{
        tip(a*.7,j%2?.177:.296,j%2?.346:.624,j%2?mint:ink)
        dot(0,a*.7,.099,cream)
      })
    }else if(hub){
      line(a-.52,.175,ink,n);line(a-.694,.098,cream,n)
      each(10,()=>{
        tip(a-.307,.321,.147,ink);tip(a-.307,.134,.091,cream)
        for(let k=1;k<6;k++){
          c.fillStyle=k%2?cream:'#ebb279'
          for(const j of [-1,1])c.fillRect(j*k*.375-.147,a-.483,.289,.227)
        }
      })
      line(a*.71,.178,cream)
      each(28,i=>dot(0,a*.711,.13,i%2?ink:mint))
    }else if(pool){
      line(a-.496,.277,cream,8)
      each(8,()=>{tip(a-.774,.339,.504,mint);dot(0,a-.759,.112,cream)})
    }else{
      line(a*.784,.175,ink);line(a*.934,.155,cream)
      each(32,j=>{
        c.fillStyle=j%2?cream:mint
        c.fillRect(-.356,a*.859-.166,.712,.343)
        if(j%2)dot(0,a*.859,.086,rust)
      })
    }
  }
  c.restore()
}

// Cut the cobbles to the grade, bevel their rims and splay the joints
// at a turn. Night light can graze the same relief seen at midday.
export function pavers(r,root,seed) {
  const q=chance(seed,r.key+'/pavers'), continuations=[]
  const warm=[0xe8b778,0xf1c587,0xffdba7,0xf9d399,0xeec58c,0xe7ac72]
  const cool=[0xdcc6a5,0xdabb9e,0xeed9af,0xe9c996,0xf0deb9,0xcaa691]
  const palette=['frost','pine','sky','clover'].includes(r.biome)?cool:warm
  const positions=[],colours=[],prior=[]
  function tri(a,b,c,ink,gain=1){
    positions.push(...a,...b,...c)
    for(let i=0;i<3;i++) colours.push(ink.r*gain,ink.g*gain,ink.b*gain)
  }
  function slab(pt,ink){
    const center=pt(0,0,0),top=[],edge=[],low=[]
    for(const [i,j] of [[-.77,-1],[-1,-.78],[-1,.78],[-.77,1],[.77,1],[1,.78],[1,-.78],[.77,-1]]){
      const a=pt(i,j,-.024)
      top.push(pt(i*.876,j*.871,.002))
      edge.push(a)
      low.push([a[0],a[1]-.114,a[2]])
    }
    for(let i=0;i<8;i++){
      const n=(i+1)%8
      tri(center,top[i],top[n],ink)
      tri(top[i],edge[i],edge[n],ink,.966)
      tri(top[i],edge[n],top[n],ink,.966)
      tri(edge[i],low[i],low[n],ink,.726)
      tri(edge[i],low[n],edge[n],ink,.726)
    }
  }
  for(const {touch,width,fork} of r.approaches) {
    continuations.push(touch.p)
    const len=touch.getLength(),count=width>.91?4:fork?3:2
    const n=Math.ceil(len/.488), spacing=len/n, pitch=count===2?.514:.448
    const track=[]
    function lane(at){
      const sample=d=>touch.getPointAt((at+d)/len)
      const a=sample(-1.08),b=sample(1.08),mid=sample(0)
      const d=Math.hypot(b.x-a.x,b.z-a.z)||1
      return {x:(a.x+b.x+mid.x*3)*.2,z:(a.z+b.z+mid.z*3)*.2,u:(b.z-a.z)/d,v:(a.x-b.x)/d}
    }
    for(let j=0;j<n;j++){
      const at=(j+.5)*spacing
      const {x,z}=lane(at),soil=gardenSoil(r,x,z)
      if(soil.shore<-.38&&soil.kerb<.16||span(x,z)||oldStreet(x,z)<.697)continue
      const a=lane(at-.47*spacing),b=lane(at+.47*spacing)
      const curve=Math.hypot(a.u-b.u,a.v-b.v)
      for(let k=0;k<count;k++){
        const s=(k-(count-1)*.5)*pitch
        const across=s*(1-Math.min(.15,curve*.44)),extra=q()*.008
        const pt=(i,j,offset)=>{
          const u=across+i*pitch*.478*(1-Math.min(.15,curve*.44)),t=.5+j*.5
          const x=(a.x+a.u*u)*(1-t)+(b.x+b.u*u)*t
          const z=(a.z+a.v*u)*(1-t)+(b.z+b.v*u)*t
          return [x,land(x,z)+.047+offset+extra,z]
        }
        const [u,y,v]=pt(0,0,0)
        if(!canWalk(u,v)||span(u,v)||oldStreet(u,v)<.655||y<.47)continue
        if(Math.abs(y-oldLand(u,v))>1.62&&soil.shore<.09)continue
        if(prior.some(([x,z])=>(x-u)**2+(z-v)**2<.357**2))continue
        const l=pt(0,-1,0),m=pt(0,1,0)
        if(Math.hypot(l[0]-m[0],l[2]-m[2])<.267||Math.abs(l[1]-m[1])>.277)continue
        track.push([u,v])
        slab(pt,color(palette[Math.floor(q()*palette.length)]))
      }
    }
    prior.push(...track)
  }
  if(positions.length){
    const paving=new T.BufferGeometry()
    paving.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    paving.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    paving.computeVertexNormals()
    const bed=mesh(root,paving,surface)
    bed.name=r.name+' · 手凿坡道'
    bed.castShadow=false
  }
  return continuations
}
