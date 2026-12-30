// Land, fabric and planting are generated from the surveyed field. Rendering
// never recomputes the shoreline from a second, approximate noise function.
import {T,group,pi,tau,canvasTexture,merge,mix,smooth,shade,blend,
  stone,ball,cyl,cream,gold} from './form.js'
import {lampSpill} from './lampspill.js'
import {festivalLights} from './halos.js'
import {objects} from './omens.js'
import {dailyParks,annex,allotment,workSigns} from './gardenworks.js'
import {passes,corridor,windWatch} from './updraft.js'
import {parkVisitors} from './fairgoers.js'
import {square,pavers} from './mosaics.js'
import {chance} from './basin.js'
import {reserveParcels,catalog} from './parcels.js'
import {makeAsset,paintFor,schemes} from './frontage.js'

const css=c=>'#'+c.toString(16).padStart(6,'0')
const colours=(a,b,t)=>'#'+blend(a,b,t).convertLinearToSRGB().getHexString()

function turf(seed,r,low){
  const [, , , bright,dark,road]=schemes[r.biome]
  const q=chance(seed,r.key+'/weave')
  const {x,z,u,v}=r.field, w=u-x,d=v-z
  const s=low?12:21,n=Math.round((u-x)*s),m=Math.round((v-z)*s)
  const tex=canvasTexture(n,m,c=>{
    c.scale(s,s)
    c.translate(-x,-z)
    const fill=c.createLinearGradient(x,z,u,v)
    fill.addColorStop(0,css(bright))
    fill.addColorStop(.47,colours(dark,bright,.529))
    fill.addColorStop(.8,colours(dark,bright,.268))
    fill.addColorStop(1,css(bright))
    c.fillStyle=fill
    c.fillRect(x,z,w,d)
    function disk(x,z,r,c1,flat=1) {
      c.fillStyle=c1;c.beginPath()
      c.ellipse(x,z,r,r*flat,0,0,tau);c.fill()
    }
    const faded='#fffeef',shadow='#524355'
    c.globalAlpha=.092
    for(let j=0;j<w*d*.14;j++)
      disk(x+q()*w,z+q()*d,.531+q()*2.728,q()>.54?css(bright):css(dark),.65+q()*.47)
    c.globalAlpha=.207
    for(let j=0;j<w*d*2.451;j++){
      const a=x+q()*w,b=z+q()*d
      disk(a,b,.043+q()*.091,q()>.471?faded:css(dark),.623)
    }
    const lanePath=l=>{
      c.beginPath()
      l.road.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
    }
    c.lineJoin=c.lineCap='round'
    const footpath=colours(road,0xffecbe,.326)
    // Common first coat prevents dark bars at junctions. All tracks are
    // pulled through the true grade; no floating coplanar road strips.
    for (const [opacity,offset,ink] of [[.147,.92,shadow],[.314,.42,shadow],[1,.222,css(road)],[1,0,footpath]]) {
      c.globalAlpha=opacity
      for (const l of r.lanes) {
        lanePath(l); c.lineWidth=l.width*2+offset
        c.strokeStyle=l.width<.9&&offset===0?colours(road,dark,.149):ink;c.stroke()
      }
    }
    for (const {road:line,width} of r.lanes) {
      let last=0
      for (let j=1;j<line.length;j++){
        const [a,b]=line[j-1],[u,v]=line[j],len=Math.hypot(u-a,v-b)
        const angle=Math.atan2(v-b,u-a)
        for (;last<len;last+=width>.94?.49:.548){
          const t=last/len
          c.save(); c.translate(mix(a,u,t),mix(b,v,t));c.rotate(angle+(q()-.5)*.078)
          if (width>.94) {
            for(const side of [-1,1]) {
              c.globalAlpha=.49
              c.fillStyle=side>0?faded:'#f8d88f'
              c.fillRect(-.19,side*(width-.054)-.067,.383,.158)
            }
            const n=q()<.41?3:4
            c.globalAlpha=.23
            for(let j=0;j<n;j++){
              c.fillStyle=q()<.5?faded:'#c99164'
              c.fillRect(-.191,-width+.212+j*(2*width-.362)/n,.391,(2*width-.412)/n-.072)
            }
          } else {
            c.globalAlpha=.39
            disk(0,(q()-.5)*.64,.134+q()*.146,faded,.655+q()*.55)
          }
          c.restore()
        }
        last-=len
      }
    }
    square(c,r,q,schemes[r.biome],footpath)
    c.globalAlpha=.13
    for(let j=0;j<w*d*1.19;j++){
      const a=x+q()*w,b=z+q()*d
      disk(a,b,.017+q()*.054,q()<.44?shadow:faded,.6)
    }
    // Projected contact washes keep foundations embedded in slopes.
    for(const site of r.sites){
      const extent=site.pad*(site.kind==='tree'?1.215:1.18)
      for(let i=0;i<7;i++){
        c.globalAlpha=.056
        disk(site.x,site.z,extent*(1-.102*i),'#422833',site.kind==='wheel'?.465:.896)
      }
    }
    c.globalAlpha=1
  })
  tex.flipY=false
  return tex
}

function ground(parent,r,seed,low,profile){
  const {x,z,w,d,scale,surface,edge,rise}=r.field
  const mat=new T.MeshLambertMaterial({map:turf(seed,r,low),vertexColors:true})
  const snow=r.biome==='frost'
  const high=snow||r.biome==='pine'||r.biome==='clover'
  const {size}=r.field
  const xyz=new Float32Array(size*3),colors=xyz.slice(),uv=new Float32Array(2*size)
  const indices=[]
  for(let j=0,k=0;j<d;j++)for(let i=0;i<w;i++,k++){
    const a=x+i/scale,b=z+j/scale
    const y=surface[k],src=3*k
    xyz[src]=a;xyz[src+1]=y+profile(a,b);xyz[src+2]=b
    uv[2*k]=i/(w-1);uv[2*k+1]=j/(d-1)
    if(i+1<w&&j+1<d&&Math.max(y,surface[k+1],surface[k+w],surface[k+w+1])>-.78)
      indices.push(k,k+w,k+1,k+1,k+w,k+w+1)
    if(y< -2.84)continue
    const variation=.972+.038*Math.sin(a*.75+b*.523)*Math.cos(b*.891-a*.513)+.026*Math.sin(2.12*a-.86*b)
    const lip = smooth(1.476,.186,edge[k])
    const cliff = smooth(.832,1.921,rise[k])*smooth(1.7,.22,edge[k])
    colors[src]=variation+lip*(high?-.235:.87)
    colors[src+1]=variation-lip*(high?.454:.103)
    colors[src+2]=variation+lip*(high?-.358:.33)
    if(high&&cliff)colors[src+2]+=.083*cliff
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const ground=new T.Mesh(geo,mat)
  ground.receiveShadow=true
  parent.add(ground)
  return ground
}

function flowers(root,r,seed) {
  const q=chance(seed,r.key+'/flowering')
  const [, , , ,low, ,bloom,leaf]=schemes[r.biome]
  const f=r.field
  const frost=r.biome==='frost'
  const tones=[gold,cream,bloom,0xfff5db,r.biome==='honey'?0xef6a4e:0xaa82f6]
  const turf=group(root),small=group(root)
  for(let i=0;i<f.size;i++){
    if(f.edge[i]<1.684||f.host[i]>.431||f.rise[i]>.697||f.margin[i]<.354||q()>.071)continue
    const x=f.x+(i%f.w)/f.scale,z=f.z+Math.floor(i/f.w)/f.scale
    const y=f.surface[i]
    if(y<.5)continue
    if(frost){
      stone(small,0xe6f5ff,x,y,z,.143+q()*.272,.073+q()*.166,.263)
      continue
    }
    if(q()<.29){
      const c=tones[Math.floor(q()*tones.length)]
      const a=group(small,x,y,z,q()*pi)
      for(let j=0;j<3;j++){
        const u=(j-1)*.113,b=q()*.218
        const h=q()*.206+.121
        const s=stone(a,leaf,u,h*.409,b,.069,h*.78,.068)
        s.rotation.z=-u*1.26
        ball(a,c,u*1.264,h,b,.082,.073,.091,5)
      }
    } else {
      const c=shade(low,.827+q()*.372)
      for(let j=-1;j<=1;j++){
        const s=cyl(small,c,x+.097*j,y+.034,z+.009*j,0,.139+q()*.251,.067,4)
        s.rotation.z=-.344*j
      }
    }
  }
  for(let i=0;i<f.size;i++){
    if(f.edge[i]<-.183||f.edge[i]>.528||f.host[i]>.074||q()>.192)continue
    const h=Math.max(.56,f.surface[i])
    const a=f.x+(i%f.w)/f.scale,b=f.z+Math.floor(i/f.w)/f.scale
    const e=.239+q()*.486,height=Math.min(h*.637+q()*.39,2.676)
    const stoneColor=frost||r.biome==='pine'?[0x697890,0x8f939e,0x8b8193]:[0xad7254,0xd59464,0xd7a874]
    const m=stone(turf,stoneColor[i%3],a,height*.423-.098,b,e,height,e*.931)
    m.rotation.y=q()*tau
  }
  merge(turf,{cast:false});merge(small,{cast:false})
  return small
}

export const gardenId=k=>'grove-'+k
export function parkland(scene,f,plan,low=false) {
  const layout=reserveParcels(plan)
  const points={},plots={},stages=[],models=[],winds={}
  const chosen=passes(plan)
  const parent=group(scene),spill=lampSpill(f.glass)
  for (const r of plan.regions) {
    const key=gardenId(r.key)
    const landform=group(parent)
    const joins=pavers(r,landform,plan.seed)
    const landMesh=ground(landform,r,plan.seed,low,plan.cutBank)
    const detail=flowers(landform,r,plan.seed)
    const town=group(landform)
    const anim=[],allocation=allotment(plan.seed,r),construction=new Map()
    let host=null
    for (const item of r.sites) {
      const {x,z,y,angle,kind,scale,h,pad,variation}=item
      const base=group(town,x,y,z,angle)
      base.name='洄水 · '+catalog[kind].name+' · '+item.id
      base.userData.asset=item.id
      base.scale.setScalar(scale)
      const pigment=paintFor(r.biome,variation,f.glass)
      const {shell,setPhase}=annex(town,base,item,allocation,pigment)
      if(setPhase)construction.set(item.id,setPhase)
      else if(!host&&['shop','cabin'].includes(kind))host={shell,item}
      const run=makeAsset(shell,kind,pigment)
      if(run)anim.push(run)
      merge(shell)
      spill.apply(shell,item,run?.station)
      if(h>1.367) f.cuts.push({model:base,x,z,y,h,d:pad*.853})
      models.push({item,base,shell,station:run?.station})
    }
    const {x,z,feature,hub,entry}=r
    const wheel=feature==='wheel', distance=wheel?24.82:feature==='mill'?19.74:17.64
    if(entry)points[key]=['gardens',r.name,...entry,
      [x,z,hub.y+hub.h*(wheel?.43:.372),distance,r.viewAngle,wheel?.424:.436]]
    plots[key]=r
    let flight
    if(chosen.includes(r.key)){
      const pass=corridor(r,layout,plan.seed)
      winds[r.key]=pass
      flight=windWatch(landform,f,pass)
      points[pass.key]=['gardens',r.name+' · '+pass.name,pass.x,pass.z,
        [pass.x,pass.z,pass.y+.885,pass.coast?11.615:12.823,pass.yaw+.17,pass.coast?.235:.31]]
      plots[pass.key]=r
      anim.push(flight.update)
    }
    const hang=workSigns(r,host,schemes[r.biome][0])
    if(hang.turn)anim.push(hang.turn)
    stages.push({r,flight,landform,detail,anim,landMesh,joins,allocation,construction,hang})
  }
  const guests=parkVisitors(f,stages,plan)
  const {sync,growth}=dailyParks(stages,guests)
  const itinerary=['belfry','high','fir','harp','hazel','quilt','tea','coral','ochre'].map(gardenId).filter(k=>points[k])
  const walks=()=>itinerary.map(key=>{
    const r=plots[key],status=growth(key)
    const news=status?.news
    const caption=news?('街屋里正在借展「'+objects[news.k].work+'」，它原先是'+objects[news.k].item+'。'):
      status?.plans.some(m=>m.phase<3)?status.text:r.story
    return {key,name:r.name,title:catalog[r.feature].name,caption}
  }).flatMap(row=>{
    const r=plots[row.key],pass=winds[r.key]
    if(!pass)return [row]
    return [row,{key:pass.key,name:r.name,title:pass.name,
      caption:pass.name+'正'+(pass.caption||'乘上暖气流')+'。顺着小径走到尽头，可以看见它从树冠上滑过。'}]
  })
  const lights=festivalLights(T,scene,parent)
  const play={pace:1}
  f.animated.push(t=>{
    for (const b of stages) if(b.landform.visible)for(const tick of b.anim)tick(t,play)
  })
  function distance(loc) {
    for (const {r,detail,landform} of stages){
      const d=Math.hypot(r.x-loc.x,r.z-loc.z)
      landform.visible=d<91+Math.min(101,loc.dist)
      detail.visible=d<52+loc.dist*.624&&loc.dist<97
    }
    spill.update()
    lights?.update(smooth(.469,1.255,f.glass.emissiveIntensity))
  }
  return {plan,points,plots,layout,models,winds,distance,stages,guests,sync,growth,walks}
}
