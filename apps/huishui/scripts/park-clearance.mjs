// Probe meshes in their local frame against the actual gates used by A*.
// The radius is a standing pedestrian envelope at five height bands. It does
// not model thin scarf ends, every possible pose, or individual facial hairs.
import {parkKit} from './park-kit.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {assemble,gatePads,THREE:T}=await parkKit()
const kinds={
  tree:[.569,.711,.829,.918,.924,1.121,1.242],shop:[.743,.814,.969],cabin:[.743,.814,.969],
  cart:[.788,.849,.968],bench:[.788,.915,.968],lamp:[.788,.88,.968],wheel:[.987],
  mill:[.904,.942,.986],carousel:[.904,.986],palmhouse:[.904,.986],orrery:[.904,.986]
}
const total={models:0,views:0,probes:0,leaks:0,worstGap:0,byKind:[]}
const radius=y=>y<-.1||y>2.16?0:y<.22?.278:y<.58?.41:y<1.66?.51:y<1.88?.43:.237
const a=new T.Vector3(),b=a.clone(),c=a.clone(),v=a.clone()
for(const [kind,scales] of Object.entries(kinds)){
  const m={kind,models:0,views:0,probes:0,leaks:0,worstGap:-Infinity}
  const variants=kind==='tree'?10:kind==='cabin'||kind==='shop'?12:6
  for(const scale of scales)for(let variation=0;variation<variants;variation++){
    for(const biome of kind==='tree'?['sky','lagoon','pine','frost','coral']:['honey']){
      const obj=assemble({biome,kind,scale,variation})
      m.models++
      const zones=gatePads({x:0,z:0,angle:0,scale,kind,variation,biome})
      const count=obj.duration?(kind==='mill'||kind==='wheel'?48:16):1
      const probe=p=>{
        const {x,y,z}=p
        const r=radius(y)
        if(!r)return
        let surplus=Infinity
        for(const [u,w,d] of zones)surplus=Math.min(surplus,Math.hypot(x-u,z-w)+r-d)
        m.probes++
        if(surplus>.001)m.leaks++
        if(surplus>m.worstGap){
          m.worstGap=surplus
          m.where={scale,variation,biome,x,y,z}
        }
      }
      function edge(p,q){
        // Interpolate across tall columns and over the gap between the two
        // nearest discs, even where both ends of a beam are already inside.
        const low=Math.min(p.y,q.y),high=Math.max(p.y,q.y)
        if(low>2.16||high<-.1)return
        const n=Math.ceil(p.distanceTo(q)*3.55)
        for(let i=1;i<n;i++)probe(v.lerpVectors(p,q,i/n))
      }
      for(let i=0;i<count;i++){
        m.views++
        obj.sample(obj.duration*i/count)
        obj.root.updateMatrixWorld(true)
        obj.root.traverse(o=>{
          if(!o.isMesh)return
          if(i!==0){
            let n=o
            while(n&&!n.userData.sunTrack)n=n.parent
            if(!n)return
          }
          const g=o.geometry,positions=g.attributes.position,idx=g.index?.array
          const point=(j,p)=>p.fromBufferAttribute(positions,idx?idx[j]:j).applyMatrix4(o.matrixWorld)
          for(let j=0;j<(idx?.length??positions.count);j+=3){
            point(j,a);point(j+1,b);point(j+2,c)
            if(Math.min(a.y,b.y,c.y)>2.16||Math.max(a.y,b.y,c.y)<-.1)continue
            probe(a);probe(b);probe(c)
            edge(a,b);edge(a,c);edge(b,c)
            probe(v.copy(a).add(b).add(c).multiplyScalar(1/3))
          }
        })
      }
      obj.dispose()
    }
  }
  total.byKind.push(m)
  for(const k of ['views','models','probes','leaks'])total[k]+=m[k]
  total.worstGap=Math.max(total.worstGap,m.worstGap)
  console.log(kind,m.probes,m.leaks,+m.worstGap.toFixed(4),m.leaks?JSON.stringify(m.where):'')
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(total,null,2)+'\n')
const counts={...total}
delete counts.byKind
console.log(JSON.stringify(counts))
assert.equal(total.leaks,0)
