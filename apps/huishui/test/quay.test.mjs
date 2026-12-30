import test from 'node:test'
import assert from 'node:assert/strict'
import {craneClock,berth,circuit,dockPose} from '../web/port/dockwork.js'
import {surfaceCheck} from '../scripts/surface-check.mjs'
import {parkKit} from '../scripts/park-kit.mjs'

test('小船往返只搬一个箱子，停工要等落稳，重开不能跳帧',()=>{
  for(const phase of [0,13.6,14.7,19.32,24.44,31.3,38.7,51.11,67,73.76,86.5,92]){
    const winch=craneClock(phase)
    let prev=dockPose(phase,0),low=Infinity,high=-Infinity
    const dt=1/60
    for(let k=1;k<=60*136;k++){
      const t=k*dt,a=winch(t,dt,k>60*52,k%190<95)
      const max=Math.hypot(prev.x-a.x,prev.y-a.y,prev.z-a.z)/dt
      assert(max<2.56)
      assert((prev.phase-a.phase+circuit)%circuit===0||Math.abs((a.phase-prev.phase+circuit)%circuit)<.021)
      if(k===60*52){
        assert(a.state==='deck'||a.state==='quay')
        assert.equal(a.phase,prev.phase)
        assert(a.free===0&&a.close===0)
      }
      if(a.state==='sling'){
        assert.equal(a.close,1)
        assert(Math.abs(a.y+berth.bail-berth.y-a.hook)<1e-8)
      }
      if(k>60*52){low=Math.min(low,a.phase);high=Math.max(high,a.phase)}
      prev=a
    }
    assert(high-low>80)
  }
})

test('朝下的笔尖、朝上的圆锥和圆柱都保有有限端面',async()=>{
  const {THREE:T}=await parkKit()
  const {cyl}=await import('../web/port/form.js')
  for(const [r,b] of [[.021,0],[0,.052],[.861,.72],[.19,.19]]){
    const model=cyl(null,0xffdd55,0,0,0,r,1,b,12)
    model.updateMatrixWorld(true)
    const coords=model.geometry.attributes.position,top=[],base=[]
    for(let k=0;k<coords.count;k++){
      const v=new T.Vector3().fromBufferAttribute(coords,k).applyMatrix4(model.matrixWorld)
      assert(Number.isFinite(v.x+v.y+v.z))
      if(Math.abs(v.y)>.49)(v.y>0?top:base).push(Math.hypot(v.x,v.z))
    }
    assert(Math.abs(Math.max(...top)-r)<.0005)
    assert(Math.abs(Math.max(...base)-b)<.0005)
  }
})

test('铜匠墙上的大轮转过完整一齿时，两边小轮都转过一齿，齿面不相穿',async()=>{
  const {THREE:T}=await parkKit()
  const {arbors,drive,clockTrain}=await import('../web/port/clockbench.js')
  const root=new T.Group(),spins=[]
  const det=surfaceCheck(T)
  const wheels=clockTrain(root,spins)
  const actors=wheels.map(root=>({root,feet:[],arms:[]}))
  for(const [i,x] of arbors.entries()){
    const diff=drive(i,Math.PI*2/arbors[0].n)-drive(i,0)
    assert(Math.abs(x.n*diff-(i?-1:1)*2*Math.PI)<1e-7)
    if(!i)continue
    const space=Math.hypot(x.x-arbors[0].x,x.y-arbors[0].y)
    assert(space>arbors[0].pitch+x.pitch&&space<arbors[0].pitch+x.pitch+.006)
  }
  for(let n=0;n<=120;n++){
    det.frame()
    spins[0](n/120*2*Math.PI/arbors[0].n/.389)
    for(const j of [1,2])assert.deepEqual(det.pair(actors[0],actors[j]),null)
  }
})
