// Walk from the original harbour into each seeded district. Keep the
// original street graph and rebuild only the new terrain and its parcels.
import {portFixture} from './port-fixture.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const samples=Number(process.argv[2]??12)
if(!Number.isSafeInteger(samples)||samples<1)throw Error('需要一个正整数作为地图数量')
const {map,paths}=await portFixture('')
const {reserveParcels}=await import('../web/port/parcels.js')
const {gardenSoil}=await import('../web/port/basin.js')
const {passes}=await import('../web/port/updraft.js')
const original=map.blocks.length
const preset=['晴梨与风铃','星屑落在钟楼','海盐汽水','麦浪与云','南风不睡','梨子汽水','风车','小岛']
const detail=[],issues=[]
const totals={samples,districts:0,links:0,outlooks:0,flybys:0,builds:0,failed:0}
function landing(u,v){
  // The centre of an old square may have a fountain or a lamp.
  for(let i=0;i<105;i++){
    const x=u+.218*Math.sqrt(i)*Math.sin(2.4*i),z=v+.218*Math.sqrt(i)*Math.cos(2.4*i)
    if(map.canWalk(x,z))return [x,z]
  }
}
function distance(route){
  let len=0
  for(let i=1;i<route.length;i++)len+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1])
  return len
}
for(let i=0;i<samples;i++){
  const seed=preset[i]||'testpoint-'+i
  map.blocks.length=original
  map.reindex()
  const plan=map.surveyBasins(seed)
  const {sites,report}=reserveParcels(plan)
  paths.refreshPaths()
  const winds=passes(plan),prior=issues.length
  totals.flybys+=winds.length
  totals.builds+=sites.length
  if(new Set(sites.map(s=>s.id)).size!==sites.length)issues.push({seed,reason:'duplicate ID'})
  const row={seed,winds,regions:report.map(r=>({
    key:r.key,area:r.area,street:r.street,green:r.green,park:r.park,homes:r.homes,trees:r.trees
  }))}
  detail.push(row)
  for(const r of plan.regions){
    const problem=(reason,extra)=>issues.push({seed,key:r.key,reason,extra})
    totals.districts++
    if(!r.entry){problem('entrance absent');continue}
    if(!paths.walkPath([-2.67,8.465],r.entry).length)problem('no route from harbour')
    if(r.summary.green+r.summary.street+r.summary.park!==100)problem('land use')
    const y=gardenSoil(r,r.x,r.z).y,rad=r.feature==='wheel'?4.28:r.hub.solid
    // Measure the ground immediately outside the foundation at 64 angles.
    let hi=-Infinity,lo=Infinity
    for(let j=0;j<64;j++){
      const x=r.x+Math.sin(j*Math.PI/32)*rad,z=r.z+Math.cos(j*Math.PI/32)*rad
      const h=map.land(x,z)
      lo=Math.min(lo,h);hi=Math.max(hi,h)
    }
    if(y-lo>.79||hi-y>.334)problem('exposed footing',[y-lo,hi-y])
    for(const {end} of r.links){
      totals.links++
      const target=landing(...end)
      if(!target){problem('old street has no landing',end);continue}
      const len=distance(paths.walkPath(r.entry,target))
      const direct=Math.hypot(r.entry[0]-target[0],r.entry[1]-target[1])
      if(len>direct*1.8+6.5||!len)problem('detour',{end,len,direct})
    }
    if(r.outlook){
      totals.outlooks++
      if(!map.canWalk(...r.outlook)||!paths.walkPath(r.entry,r.outlook).length)problem('meadow unreachable')
    }else if(winds.includes(r.key))problem('animal above inaccessible slope')
  }
  totals.failed+=Number(issues.length>prior)
  if(i%16===15||i===samples-1)console.log(i+1,'/',samples,issues.length,'issues')
}
console.log(JSON.stringify(totals))
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify({totals,issues,detail})+'\n',{flag:'wx'})
assert.equal(issues.length,0,JSON.stringify(issues.slice(0,8)))
