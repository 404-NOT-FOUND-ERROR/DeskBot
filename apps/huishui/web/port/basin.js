// Seeded land growth in harbour coordinates. The immutable survey (old town,
// navigation channels and potential building sites) is shared by all seeds.
// Generation has no access to the life RNG, event queue, clock or storage.
import {dice, clamp, mix, smooth, tau} from './form.js'
import {spans} from './terrain.js'
import {banks} from './survey.js'

export const firstMap = '晴梨与风铃'
export const chartVersion = 1
export function mapCode(v) {
  return [...String(v ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim()].slice(0,32).join('') || firstMap
}
export function numberOf(v) {
  let h = 2166136261
  for (const ch of v) h = Math.imul(h ^ ch.codePointAt(0),16777619)
  h = Math.imul(h ^ (h >>> 16),0x7feb352d)
  h = Math.imul(h ^ (h >>> 15),0x846ca68b)
  return (h ^ (h >>> 16)) >>> 0
}
export const chance = (seed, stream) => dice(numberOf('洄水/' + chartVersion + '/' + seed + '/' + stream))

// Width is determined by neighbourhood type: an arcade, an orchard path or
// a narrow wild trail. The last pair is a surveyed threshold on the old map.
const regions = [
  ['hazel','蜜栗埠','honey',-20,19.8,14.55,12.6,1.89,
    [[-27.4,7.3],[-14.3,5.1],[-10,24],[-29,28.75]], '沿着面包香从谷仓走到花田，路中间是旋转的糖果篷。'],
  ['belfry','晴铃原','sky',20,-18,16.82,14.98,2.95,
    [[13.185,-7.8],[27.39,-8.1],[11.28,-29.8],[32.318,-29.738]], '山脚的灯舱升上去，能看见老城屋顶和沙海的背面。'],
  ['high','白桦天庭','frost',-15.7,-61.1,19.73,16.52,10.57,
    [[-32,-54],[-2.7,-46]], '白桦林深处的观星庭。北坡故意留了很长的一段雪地。'],
  ['quilt','杏花连谷','apple',-15.7,56.9,10.78,22.72,2.25,
    [[-28.8,55.2],[-9.38,40.94]], '果园沿着草坡往南，风一来，磨坊就把田野里的旧故事翻一页。'],
  ['tea','海萤花苑','lagoon',16.6,55.1,12.38,22.92,1.42,
    [[10.85,40.46],[29.3,48.4]], '温房贴着海湾生长，薄荷小径从有光的湿地绕进茶园。'],
  ['fir','鹿角溪','pine',-62.84,-20.57,18.71,9.33,4.64,
    [[-52.8,-30],[-45.91,-11.724]], '山脚的松林里有一座随风转动的木楼。'],
  ['harp','弦月草场','clover',-69.2,25.75,13.26,10.43,3.51,
    [[-65,34.25],[-50.376,26.487]], '越过电车的转弯处，是一整片长风吹动的苜蓿坡。'],
  ['coral','珊瑚园','coral',69.57,19.43,14.49,8.17,2.76,
    [[69.133,31.43],[51.584,27.37]], '红珊瑚色的温室，背靠潮林，向着船来船往的水面。'],
  ['ochre','落日长街','amber',58.3,-18.95,18.78,10.65,3.19,
    [[45,-12],[51,-29]], '暖砂从岩墙流到集市，旅人来这里等日落。']
]
const features = {
  hazel:'carousel', belfry:'wheel', high:'orrery', quilt:'mill', tea:'palmhouse', fir:'mill', ochre:'orrery',harp:'orrery',coral:'palmhouse'
}
export function watershed(code) {
  const seed = mapCode(code)
  if (seed === '原海图') return []
  const pick = chance(seed,'connections')
  const inland = pick() < .5
  const skirt = pick()
  const swap = pick() < .34
  const list = []
  for (const [key,name,biome,x,z,w,d,h,gates,story] of regions) {
    if (key==='fir' && skirt<.35 || key==='ochre' && skirt>.65) continue
    if(key==='harp' && inland || key==='coral' && !inland)continue
    const q = chance(seed,key+'/soil')
    const core = key==='hazel'||key==='belfry'
    const dx = w * (.962+.207*q()), dz = d * (.949+.225*q())
    const a = x + (q()-.5) * Math.min(w*.29,4), b = z + (q()-.5)*Math.min(d*.28,4)
    const extra = key==='hazel' ? !inland : key==='belfry' ? inland : q()<.62
    const ports = gates.slice(0,core ? (extra?4:3):2)
    const ellipse = [[a,b,dx,dz]]
    // Base shape, fingers of alluvium and wooded spurs form a union with
    // continuous shoulders. Protect channels afterwards, never in RNG order.
    const count = 4+Math.floor(q()*4)
    for (let i=0;i<count;i++) {
      const angle = tau * (i+q()*.7)/count, r = .69+q()*.376
      ellipse.push([a+dx*Math.cos(angle)*r,b+dz*Math.sin(angle)*r,
        dx*(.29+q()*.335), dz*(.288+q()*.355)])
    }
    if (key==='high') ellipse.push([-31-q()*8,-68-q()*6,10+q()*8,7+q()*5])
    if (key==='fir') ellipse.push([-68-q()*4,-16-q()*5,7+q()*4,5+q()*3])
    if (key==='ochre') ellipse.push([65+q()*6,-15-q()*4,8+q()*5,6+q()*2])
    // A headland is sometimes meadow, sometimes a deep tidal inlet.
    const phase = q()*tau, angle = q()*tau
    const bay=[a+Math.cos(angle)*dx*1.25,b+Math.sin(angle)*dz*1.25,2.7+q()*3.74]
    const links = ports.map(([u,v],i)=>{
      const l = Math.hypot(u-a,v-b)
      const turn = (q()-.5)*Math.min(7,l*.423)
      const mid = [(a+u)*.5+(b-v)*turn/l, (b+v)*.5+(u-a)*turn/l]
      // Climb above the protected 牛奶坡 shore before descending toward
      // the station. A blind curve below this contour meets a future inlet.
      if(key==='fir'&&i===1)mid[1]=Math.min(mid[1],-19.25)
      return {end:[u,v],mid,r: (core?4.35:5.22)+q()*2.35,width:(core&&i%2===0?1.18:.55)+q()*.34}
    })
    const landuse = chance(seed,key+'/tenure')
    const feature = swap && core ? (key==='hazel'?'wheel':'carousel') : features[key]
    const flavor = landuse()
    const village = core ? .49+flavor*.51 : .11+flavor*.73
    const woods = clamp(.14+landuse()*.71 + (core?0:.11) - .182*village)
    const bounds = [Infinity,Infinity,-Infinity,-Infinity]
    function include(x,z,w,d) {
      bounds[0]=Math.min(bounds[0],Math.floor(x-w-3))
      bounds[1]=Math.min(bounds[1],Math.floor(z-d-3))
      bounds[2]=Math.max(bounds[2],Math.ceil(x+w+3))
      bounds[3]=Math.max(bounds[3],Math.ceil(z+d+3))
    }
    for (const p of ellipse) include(...p)
    for (const {end,mid,r} of links) {include(...end,r,r);include(...mid,r,r)}
    list.push({key,name,biome,x:a,z:b,h,dx,dz,ellipse,phase,bay,links,bounds,feature,village,woods,
      story:swap&&core?(key==='hazel'?'谷仓与花田之间，灯舱沿着晚霞转一圈。':'山和沙海之间，糖果篷下的木鲸绕着灯芯游。'):story})
  }
  return list
}

function seg(ax,az,bx,bz,r) {
  const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz
  return (x,z)=>{
    const u=x-ax,v=z-az
    const t=clamp((u*dx+v*dz)/(l||1))
    const a=u-t*dx,b=v-t*dz
    return Math.sqrt(a*a+b*b)-r
  }
}
// Preserve the river, moored boats, harbour approach and ferry lagoon.
// Each old bridge keeps water at its actual span, not a painted blue decal.
const forbidden = [
  [-3,5,9,16,3.98], [10.82,13.53,11.4,14.48,2.36], [16.4,-3.32,16.4,-3.32,2.13],
  [39.38,6.204,73,6.204,5.916],[43,43,91,44,10.3],[49,21.3,54,23,2.6]
]
for (const {x,z,u,v,r,dx,dz,len} of spans) {
  const delta=Math.min(1.35,len*.12)
  forbidden.push([x+dx*delta,z+dz*delta,u-dx*delta,v-dz*delta,r+1.16])
}
for (const q of Object.values(banks)) {
  const {x,z,a,b,sn,cs,size} = q
  forbidden.push([x,z,x,z,size*6.33],[x,z,a,b,size*3.705])
  if(q.k!=='crook')forbidden.push([x,z,x-sn*105,z-cs*105,4.19])
}
const minSmooth=(a,b,w)=>Math.min(a,b)-.25*w*Math.max(0,1-Math.abs(a-b)/w)**2
function cutouts(rects,bounds,pad=3) {
  const [x,z,u,v]=bounds
  return rects.filter(([a,b,h,k,r])=>Math.min(a,h)-r<u+pad&&Math.max(a,h)+r>x-pad&&
    Math.min(b,k)-r<v+pad&&Math.max(b,k)+r>z-pad).map(d=>seg(...d))
}
export function relief(r) {
  const {x:a,z:b,links,bay,phase,bounds}=r
  const cut=cutouts(forbidden,bounds)
  const legs=links.flatMap(({mid:[p,q],end:[x,z],r})=>[seg(a,b,p,q,r),seg(p,q,x,z,r)])
  const ellipses=r.ellipse.map(([x,z,w,d])=>[x,z,1/w,1/d,Math.min(w,d)])
  return (x,z)=>{
    if(Math.abs(x)>86||Math.abs(z)>83.75)return -4
    let s=-100
    for (const [u,v,w,d,k] of ellipses) {
      const i=(x-u)*w,j=(z-v)*d
      const m=(1-Math.sqrt(i*i+j*j))*k
      s=-minSmooth(-s,-m,2.4)
    }
    const grain=.51*Math.cos(x*.578+z*.219+phase)+.39*Math.sin(z*.74-x*.13-phase)+
      .158*Math.sin(1.43*x-z*1.26)
    s=Math.min(s+grain,Math.hypot(x-bay[0],z-bay[1])-bay[2])
    for (const test of legs) s=-minSmooth(-s,test(x,z)+grain*.43,2.15)
    if (s < -1.9) return -2
    for (const test of cut) s=minSmooth(s,test(x,z)-grain*.146,1.15)
    if (r.key==='hazel') s=minSmooth(s,33.49-z+.564*grain,2)
    if (r.key==='quilt'||r.key==='tea') s=minSmooth(s,z-37.14+grain,2)
    if (r.key==='belfry') s=minSmooth(s,37.21-x+grain,2)
    if (r.key==='ochre') s=minSmooth(s,x-40.44+grain,2)
    if (r.key==='fir') {
      // Extend the toe only at the downhill lane. A straight cut across the
      // hillside could leave a sliver of impassable beach before the station.
      const spur=4.61*smooth(11.4,3.4,Math.abs(x+51.36))
      s=minSmooth(s,-12.56+spur-z+grain*.781,1.75)
    }
    if (r.key==='harp') s=minSmooth(s,z-15.24+grain,2)
    if (r.key==='coral') s=minSmooth(s,z-13.17+grain,2)
    return minSmooth(minSmooth(s,85.132-Math.abs(x)+grain*1.317,3.65),
      82.95-Math.abs(z)+grain*1.283,3.65)
  }
}


// Follow a land bridge through its bend. Width is measured from the
// centreline. End the ink inside existing dry soil and leave the old paving
// alone. The same paths are consumed by the mesh, placement rules and A*.
function roadsFor(r) {
  const {x,z,feature}=r
  const lanes=[]
  for(const {end:[u,v],mid:[p,q],width} of r.links){
    const road=[]
    const n=12
    for(let j=0;j<=n;j++){
      const t=j/n,d=1-t
      road.push([x*d*d+2*p*t*d+u*t*t,z*d*d+2*q*t*d+v*t*t])
    }
    lanes.push({width,road})
  }
  return {lanes,plaza:feature==='wheel'?6.34:feature==='carousel'?4.43:feature==='mill'?3.96:4.296}
}
const density=3
const dimensions=(r,scale)=>{
  const [x,z,u,v]=r.bounds
  const w=Math.round((u-x)*scale)+1,d=Math.round((v-z)*scale)+1
  return {x,z,u,v,w,d,size:w*d,scale}
}
function spreadRoad(field,list) {
  const {x,z,w,d,scale,dist,margin}=field
  for(const {width,road} of list) {
    for(let j=1;j<road.length;j++) {
      const [a,b]=road[j-1],[u,v]=road[j],f=seg(a,b,u,v,0)
      const ii=Math.max(0,Math.floor((Math.min(a,u)-x-4.6)*scale))
      const uu=Math.min(w-1,Math.ceil((Math.max(a,u)-x+4.6)*scale))
      const jj=Math.max(0,Math.floor((Math.min(b,v)-z-4.6)*scale))
      const vv=Math.min(d-1,Math.ceil((Math.max(b,v)-z+4.6)*scale))
      for(let k=jj;k<=vv;k++)for(let i=ii;i<=uu;i++){
        const index=k*w+i,s=f(x+i/scale,z+k/scale)
        dist[index]=Math.min(dist[index],s)
        margin[index]=Math.min(margin[index],s-width)
      }
    }
  }
}
const empty=-3.02
function sample(field,u,v,key,miss=empty) {
  const {x,z,w,d,scale}=field
  const a=(u-x)*scale,b=(v-z)*scale,i=Math.floor(a),j=Math.floor(b)
  if(i<0||j<0||i+1>=w||j+1>=d)return miss
  const k=j*w+i,ar=field[key],s=a-i,t=b-j
  // Triangular interpolation uses the exact diagonal of the display mesh.
  return s+t<=1 ? ar[k]+s*(ar[k+1]-ar[k])+t*(ar[k+w]-ar[k]) :
    ar[k+w+1]+(1-s)*(ar[k+w]-ar[k+w+1])+(1-t)*(ar[k+1]-ar[k+w+1])
}
export function gardenSoil(r,x,z) {
  const f=r.field
  return {y:sample(f,x,z,'surface'),edge:sample(f,x,z,'edge'),shore:sample(f,x,z,'host',4),
    road:sample(f,x,z,'dist',8),kerb:sample(f,x,z,'margin',8),rise:sample(f,x,z,'rise',5)}
}
function carve(r,coast,scale) {
  const f=dimensions(r,scale), {x,z,w,d,size}=f
  const {lanes,plaza}=roadsFor(r)
  Object.assign(r,{field:f,lanes,plaza})
  const arr=()=>new Float32Array(size)
  const height=arr(),hold=arr(),fringe=[]
  const edge=arr().fill(empty),host=arr().fill(5),surface=arr().fill(empty),
    rise=arr().fill(4),dist=arr().fill(8),margin=arr().fill(8)
  Object.assign(f,{edge,host,surface,rise,dist,margin})
  const shape=relief(r),p=r.phase
  // Give longer bays a smaller secondary clearing, rather than narrowing
  // the whole meadow to make room for an unnecessarily large square.
  let best=0,look
  for(let j=0,k=0;j<d;j++)for(let i=0;i<w;i++,k++){
    const u=x+i/scale,v=z+j/scale,s=shape(u,v)
    if(s< -1.81)continue
    const bank=coast(u,v)
    if(bank.d>2.5)continue
    host[k]=bank.d
    edge[k]=s
    const t=Math.hypot(u-r.x,v-r.z)
    const base=r.h+smooth(plaza+.34,plaza+6.41,t)*
      ((r.key==='high'?1.28:.69)*Math.sin(.239*u+p)*Math.cos(.279*v+p*.44)+
       .23*Math.sin(.446*u+.229*v)+.127*Math.cos(v*.431-u*.622))
    const ridge=smooth(plaza+4,plaza+14,t) * smooth(.83,4,s)*Math.max(0,Math.sin(p+u*.194-v*.221))**2
    const y=base+ridge*(r.key==='high'?3.52:r.key==='fir'?2.43:1.232)
    // A pinned boundary continues the old, undropped inland contour. At its
    // inside lip the overlay disappears just beneath the survey mesh.
    const t0=smooth(-6.2,.58,bank.d)
    height[k]=mix(y,bank.h,t0)
    if(bank.d<.56&&bank.d> -6.68)fringe.push(k)
    hold[k]=height[k]
    const mark=smooth(1.9,4.61,s)*smooth(.86,-3.68,bank.d)*t
    if(mark>best&&t>10.53&&s>3.16){best=mark;look=[u,v]}
    margin[k]=Math.min(8,t-plaza)
    dist[k]=Math.min(8,Math.max(0,t-plaza+.76))
  }
  // Blend the banks, using real slopes rather than a vertical seam at the
  // nearest biome. Diffuse over the transition only. No pre-existing
  // building, landmark, doorway or railway moves vertically.
  const pass=Math.round(2.75*scale*scale)
  let a=height,b=hold
  for(let n=0;n<pass;n++){
    for(const k of fringe){
      const k1=host[k-1]>3?a[k]:a[k-1],k2=host[k+1]>3?a[k]:a[k+1]
      const k3=host[k-w]>3?a[k]:a[k-w],k4=host[k+w]>3?a[k]:a[k+w]
      b[k]=(2*a[k]+k1+k2+k3+k4)/6
    }
    const swap=a;a=b;b=swap
  }
  for(let k=0;k<size;k++)if(host[k]<3){
    const radius=Math.hypot(x+k%w/scale-r.x,z+Math.floor(k/w)/scale-r.z)
    const lock = smooth(plaza+3,plaza-.397,radius) * smooth(1.32,-.53,host[k])
    const cap=host[k]>1.19?.12*smooth(1.19,1.78,host[k]):0
    const fall=smooth(-.79,1.28,edge[k])
    surface[k]=mix(empty,mix(a[k],r.h,lock)-cap,fall)-smooth(1.94,2.38,host[k])*3
  }
  for(let j=1;j<d-1;j++)for(let i=1,k=j*w+1;i<w-1;i++,k++){
    if(edge[k]<.96||host[k]>1.716)continue
    rise[k]=Math.hypot(surface[k+1]-surface[k-1],surface[k+w]-surface[k-w])*.5*scale
  }
  // A path to an outlook is optional. A straight line across a tidal bay
  // is rejected even if its two ends are grassy.
  if(look&&best>11.29){
    const road=[]
    for(let i=0;i<=28;i++){
      const u=mix(r.x,look[0],i/28),v=mix(r.z,look[1],i/28)
      if(sample(f,u,v,'edge')<2.31||sample(f,u,v,'rise',4)>.81||sample(f,u,v,'host',4)>.23)break
      road.push([u,v])
    }
    if(road.length>=19 && Math.hypot(road.at(-1)[0]-r.x,road.at(-1)[1]-r.z)>9.64) {
      lanes.push({road,width:.554,view:true})
      r.outlook=road.at(-1)
    }
  }
  spreadRoad(f,lanes)
  for(let k=0;k<size;k++) if(margin[k]>.51)dist[k]=Math.min(8,dist[k]+.43)
  return r
}

export function landscapePlan(code,coast,scale=density) {
  const seed=mapCode(code)
  const regions=watershed(seed).map(r=>carve(r,coast,scale))
  const cells=new Map()
  for(const r of regions){
    const {x,z,u,v}=r.field
    for(let i=Math.floor(x/8);i<=Math.floor(u/8);i++)
      for(let j=Math.floor(z/8);j<=Math.floor(v/8);j++){
        const k=i+j*64
        if(!cells.has(k))cells.set(k,[])
        cells.get(k).push(r)
      }
  }
  function ground(x,z) {
    const area=cells.get(Math.floor(x/8)+Math.floor(z/8)*64)
    if(!area)return
    let node,h=empty
    for(const r of area) {
      const y=sample(r.field,x,z,'surface')
      if(y<=h||y< -1.46)continue
      node=r;h=y
    }
    if(!node)return
    const f=node.field
    const edge=sample(f,x,z,'edge')
    const rise=sample(f,x,z,'rise',4)
    return {y:h,walk:h>.275&&edge>=1.32&&rise<.951,way:sample(f,x,z,'dist',8),edge,rise,district:node}
  }
  return {seed,version:chartVersion,regions,ground}
}
