// Layout pass only. No scene graph, textures, dates or resident state.
// All measurements below are in world units. 'pad' protects architecture and
// overhangs. 'solid' already contains room for the shoulders of a walker.
import {chance,gardenSoil} from './basin.js'
import {clamp,mix,tau,pi} from './form.js'
import {blocks,around,obstacle,canWalk,reindex} from './map.js'
import {span} from './terrain.js'
import {stitch} from './links.js'

export const catalog = Object.freeze({
  swell:     {name:'折页小船',pad:.72,solid:.74,height:1.47,family:'exhibit'},
  stillSea:  {name:'映云浅盘',pad:.74,solid:.79,height:1.2,family:'exhibit'},
  sunBraid:  {name:'绕星风琴',pad:.78,solid:.8,height:1.45,family:'exhibit'},
  bridge:    {name:'跨岸桥梁',pad:0,solid:0,height:0,family:'link'},
  cloudRay:  {name:'候风鳐',pad:0,solid:0,height:3.3,family:'sky'},
  sprout:    {name:'巡园芽仔', pad:.51,solid:.54,height:1.4,family:'guest'},
  wheel:     {name:'候风灯轮', pad:4.92,solid:0,   height:10.46, family:'park'},
  carousel:  {name:'木鲸巡游', pad:2.86,solid:3.04,height:5.86,  family:'park'},
  orrery:    {name:'星轨花钟', pad:2.54,solid:2.51,height:6.64,  family:'park'},
  mill:      {name:'四季磨坊', pad:2.91,solid:2.32,height:7.68,  family:'street'},
  palmhouse: {name:'贝叶温房', pad:2.62,solid:2.99,height:5.55,  family:'park'},
  shop:      {name:'连廊铺屋', pad:2.55,solid:2.41,height:6.23,  family:'street'},
  cabin:     {name:'尖顶小屋', pad:2.27,solid:2.24,height:5.15,  family:'street'},
  tree:      {name:'季节树丛', pad:1.31,solid:.813,height:5.02,  family:'green'},
  lamp:      {name:'引路风灯', pad:.453,solid:.659,height:3.24, family:'street'},
  bench:     {name:'望远长椅', pad:1.12,solid:1.37,height:1.07, family:'park'},
  cart:      {name:'风帆推车', pad:1.28,solid:1.53,height:2.94, family:'street'}
})

export function planGardens(plan) {
  const sites=[],report=[]
  const hasRoom=(x,z,pad,other,margin=.045)=>{
    for(const s of other) if((x-s.x)**2+(z-s.z)**2 < (pad+s.pad+margin)**2)return false
    return true
  }
  const orbit=(x,z,a,d)=>[x+d*Math.sin(a),z+d*Math.cos(a)]
  for(const r of plan.regions) {
    const {x,z,field:f,plaza,feature,key}=r
    const q=chance(plan.seed,key+'/frontage'),t=chance(plan.seed,key+'/planting')
    const yaw = (q()-.5)*.922, rows = []
    const sight = yaw+(q()<.5?-.212:.194)
    r.yaw=yaw
    // Reserve a continuous centre strip along every curve. A planter can
    // clear a road vertex and still cut a bend between adjacent samples.
    const walks=[]
    for(const {road,width,view} of r.lanes){
      for(let i=1;i<road.length;i++) {
        const [a,b]=road[i-1],[c,d]=road[i],dx=c-a,dz=d-b
        const len=dx*dx+dz*dz
        if(len>1e-8)walks.push([a,b,dx,dz,len,view?.653:Math.max(.438,width-.476)])
      }
    }
    function onRoad(a,b,rad){
      if((a-x)**2+(b-z)**2<(plaza-.438+rad)**2)return true
      for(const [p,q,dx,dz,len,lane] of walks){
        const t=clamp(((a-p)*dx+(b-q)*dz)/len)
        if((a-p-t*dx)**2+(b-q-t*dz)**2<(rad+lane)**2)return true
      }
      return false
    }
    let ordinal=0
    function mark(kind,u,v,y,angle,scale=1,variation=0) {
      const shape=catalog[kind]
      const value={id:key+'-'+(++ordinal),district:key,biome:r.biome,kind,variation,scale,x:u,z:v,y,angle,
        pad:shape.pad*scale,solid:shape.solid*scale,h:shape.height*scale}
      sites.push(value)
      rows.push(value)
      return value
    }
    const float=(kind,u,v,angle,scale,variation)=>{
      const pad = scale*catalog[kind].pad
      if(r.outlook&&Math.hypot(u-r.outlook[0],v-r.outlook[1])<pad+1.09)return
      if(!hasRoom(u,v,pad,rows)||obstacle(u,v,pad+.764)||span(u,v))return
      for(const item of around(u,v)) {
        if(item.parcel)continue
        const [a,b,d]=item
        if((u-a)**2+(v-b)**2<(pad+d)**2)return
      }
      const s=gardenSoil(r,u,v)
      const wood=kind==='tree', large=kind==='shop'||kind==='cabin'
      const allowance=wood?pad*.68:pad*.84
      if(s.kerb<allowance+.133 || s.edge<1.22+pad*.78 || s.shore>-.49-pad*.52 ||
        s.rise>(wood?.71:large?.265:.392) || s.y<.39)return
      let max=s.y,min=s.y
      for(let i=0;i<8;i++){
        const [X,Z]=orbit(u,v,i*pi/4,pad*.848)
        const e=gardenSoil(r,X,Z)
        if(e.edge<.839||e.kerb<(wood?-.112:.028)||e.shore>.02||!hasRoom(X,Z,.04,rows))return
        if(!wood) {
          max=Math.max(max,e.y)
          min=Math.min(min,e.y)
        }
      }
      if(max-min>(large?.932:.54))return
      const pads=gatePads({kind,x:u,z:v,scale,angle,variation,biome:r.biome})
      for(const [a,b,rad] of pads)if(onRoad(a,b,rad))return
      return mark(kind,u,v,wood?s.y:large?max-.053:mix(s.y,max,.437),angle,scale,variation)
    }
    const hub=gardenSoil(r,x,z)
    const main=mark(feature,x,z,hub.y,yaw,feature==='wheel'?.987:.904+q()*.082,Math.floor(q()*6))
    r.hub=main
    // Candidate frontages are projected onto both sides of the local streets.
    // Large sites have first choice. A leaf or lantern cannot evict a house.
    const lots=[],furniture=[]
    let dry=0
    for(let i=0;i<f.size;i++){
      if(f.edge[i]<1.267||f.host[i]>1.334)continue
      dry++
    }
    const area=dry/(f.scale*f.scale)
    function frontage(x,z,heading,dist) {
      const toward = heading + pi
      const [u,v]=orbit(x,z,heading,dist)
      return {x:u,z:v,toward,sorted:q()}
    }
    for(const {road,width,view} of r.lanes) {
      let left=0
      for(let i=1;i<road.length;i++){
        const [a,b]=road[i-1],[u,v]=road[i]
        const h=Math.atan2(u-a,v-b)
        left+=Math.hypot(u-a,v-b)
        if(left<plaza*.74)continue
        for(const sign of [1,-1]) {
          const angle=h+sign*pi/2
          if(!view)lots.push(frontage(u,v,angle,width+2.07+q()*.349))
          furniture.push(frontage(u,v,angle,width+.75+q()*.376))
        }
      }
    }
    for(let i=0;i<48;i++){
      const h=i*tau/48+yaw
      if(Math.abs(Math.atan2(Math.sin(h-sight),Math.cos(h-sight)))<.875)continue
      lots.push(frontage(x,z,h,plaza+2.114+q()*.32))
      furniture.push(frontage(x,z,h,plaza+1.119+q()*.45))
    }
    const order=(a,b)=>a.sorted-b.sorted
    const max=Math.round(1.01+Math.min(area/82,9.61)*r.village)
    let homes=0
    const away=(a,b)=>{
      const d=Math.atan2(a-x,b-z)-sight
      return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>.698 || Math.hypot(a-x,b-z)>14.34
    }
    for(const h of lots.sort(order)){
      if(homes>=max)break
      if(!away(h.x,h.z))continue
      const kind=q()<r.village*.822?'shop':'cabin'
      const s=.743+q()*.226
      if(float(kind,h.x,h.z,h.toward,s,Math.floor(q()*12)))homes++
    }
    // A bench for rests, a cart at the crossroad and pools of lamplight.
    const stops=[]
    for(const h of furniture.sort(order)){
      if(stops.length>=Math.ceil(3.6+Math.min(6,area/176)))break
      if(stops.some(b=>(h.x-b.x)**2+(h.z-b.z)**2<11.2))continue
      const kind=q()<.43?'lamp':q()<.46?'bench':'cart'
      if(kind!=='bench'&&!away(h.x,h.z))continue
      const s=float(kind,h.x,h.z,h.toward,.788+.18*q(),Math.floor(q()*6))
      if(s)stops.push(s)
    }
    // A patch of trees, then a clearing. Never pack every available cell.
    const clusters=[]
    const trees=Math.round(area*(.011+.047*r.woods))
    let grown=0
    for(let j=0;j<720&&grown<trees;j++){
      let u,v
      if(clusters.length&&t()<.79) {
        const [a,b]=clusters[Math.floor(t()*clusters.length)]
        ;[u,v]=orbit(a,b,t()*tau,1.9+t()*4.37)
      } else {
        u=mix(f.x,f.u,t())
        v=mix(f.z,f.v,t())
      }
      if(!away(u,v)||r.outlook&&Math.hypot(u-r.outlook[0],v-r.outlook[1])<2.54)continue
      const s=.569+t()*.673
      const h=float('tree',u,v,t()*tau,s,Math.floor(t()*10))
      if(!h)continue
      grown++
      if(clusters.length<8)clusters.push([u,v])
    }
    r.sites=rows
    // Derive the legend from sampled soil: cells up to the roof edge are
    // built, approach lanes are street, ride courts and rest stops are park.
    // The remainder is open land, including groves and protected slopes.
    const use={street:0,park:0,green:0}
    const built=rows.filter(s=>!['lamp','tree'].includes(s.kind))
    for(let i=0;i<f.size;i++){
      if(f.edge[i]<1.267||f.host[i]>1.334)continue
      const a=f.x+i%f.w/f.scale,b=f.z+Math.floor(i/f.w)/f.scale
      const special = built.find(s=>(s.x-a)**2+(s.z-b)**2<(s.pad+.572)**2)
      const kind=special?catalog[special.kind].family:
        Math.hypot(a-x,b-z)<=plaza+.573?'park':f.margin[i]<.43?'street':'green'
      use[kind]++
    }
    const street=Math.round(100*use.street/dry),park=Math.round(100*use.park/dry)
    r.summary={key,feature,area:Math.round(area),homes,trees:grown,stops:stops.length,
      street,park,green:100-street-park}
    report.push(r.summary)
    // Visitor threshold and a reserved viewing line are part of the layout.
    r.viewAngle=sight
  }
  return {sites,report}
}

export function gatePads(s) {
  const {kind,x,z,angle:a,scale:k,solid}=s
  if (kind==='wheel') {
    // A broad but shallow rotating wheel. Round supports only at its base
    // would allow visitors to walk straight through a descending gondola.
    const out=[]
    for (let j=-4;j<=4;j++)out.push([x+j*.93*k*Math.cos(a),z-j*.93*k*Math.sin(a),1.25*k+.621])
    return out
  }
  // Convolve local fixtures at head height with the same body clearance
  // used by pedestrians. A child-sized tree still has a full-size visitor.
  const disc=(u,v,r)=>[x+k*(u*Math.cos(a)+v*Math.sin(a)),z+k*(v*Math.cos(a)-u*Math.sin(a)),r*k+.544]
  if(kind==='mill') {
    // Lowest batten sweeps the front approach, outside the circular plinth.
    const pads=[disc(0,0,1.88)]
    for(let i=-4;i<=4;i++)pads.push(disc(.475*i,2.052,.286))
    return pads
  }
  if(kind==='palmhouse')return [disc(0,0,2.586),disc(0,2.25,.556)]
  if(kind==='carousel')return [disc(0,0,2.815)]
  if(kind==='orrery')return [disc(0,0,2.166)]
  if(kind==='cabin'||kind==='shop'){
    const pads=[],wide=kind==='shop'
    const half=wide?1.786:1.558,depth=wide?1.448:1.328
    for(const t of [-1,0,1])for(const u of [-1,0,1])
      pads.push(disc((half-.343)*t,(depth-.288)*u,t&&u?.631:.806))
    // The projecting blind and door sign hang at head height on the
    // smallest shops. Protect the lintel only on the painted front (+Z).
    const side=s.variation%2?1:-1
    if(wide){
      for(const u of [-1.445,-.878,-.285,.285,.86,1.412])
        pads.push(disc(u*side,u<-.414?1.67:1.835,u<-.414?.552:.465))
      if(s.variation%3!==0)pads.push(disc(-side*1.776,1.827,.402))
    }else{
      for(const u of [-1.012,-.43,.273,.954])pads.push(disc(u,1.383,.463))
    }
    return pads
  }
  if(kind==='cart'||kind==='bench'){
    const span=kind==='cart'?.739:.52
    return [-1,0,1].map(i=>disc(i*.675,0,span))
  }
  if(kind==='tree'){
    // Do not suddenly drop the clearance at a scale boundary. A branch
    // is still low enough to brush a hat at the bottom of a rising street.
    const fan=(s.biome==='lagoon'&&s.variation%3===0)||(s.biome==='coral'&&s.variation%2!==0)
    const crown=fan&&k<.919?1.716:1.367-Math.max(0,k-.951)*.356
    return [disc(0,0,crown)]
  }
  if(kind==='lamp'){
    const pads=[disc(0,0,.268)]
    if(s.variation%4>=2&&k<.989)for(const t of [-1,1])pads.push(disc(t*.424,0,.253))
    return pads
  }
  return [[x,z,solid]]
}
export function reserveParcels(plan) {
  const layout=planGardens(plan)
  for(const site of layout.sites)for(const footprint of gatePads(site)){
    footprint.parcel=site.id
    blocks.push(footprint)
  }
  reindex()
  for(const r of plan.regions){
    const [X,Z]=[r.x,r.z], d=r.plaza-.68
    let best=Infinity
    for(let i=0;i<32;i++){
      const angle=r.viewAngle+tau*(i%2?1:-1)*Math.ceil(i/2)/32
      const x=X+Math.sin(angle)*d,z=Z+Math.cos(angle)*d
      if(!canWalk(x,z))continue
      const s=gardenSoil(r,x,z)
      // A valid point may sit in a pocket between a moving blade and a
      // ridge. Prefer a level shoulder wide enough for an arriving visitor.
      let radius=Math.min(1,s.edge-1.32)
      for(const [a,b,d] of around(x,z))radius=Math.min(radius,Math.hypot(x-a,z-b)-d)
      const weight=i*.201+s.rise+Math.max(0,.678-radius)*10
      if(weight<best){r.entry=[x,z];best=weight}
    }
  }
  stitch(plan)
  return layout
}
