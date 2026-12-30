// All plans go through the same existing building / dock exclusions as the
// browser's preview. No save file is opened and no project is commissioned.
import {portFixture} from '../port-fixture.mjs'

export async function districtSet(){
  const {plan,map}=await portFixture('晴梨与风铃')
  const {planGardens,catalog}=await import('../../web/port/parcels.js')
  const {landscapePlan}=await import('../../web/port/basin.js')
  const {districtOptions,assembleDistrict}=await import('../../web/port/diorama.js')
  const categories={district:'七处新岸',growth:'三种蜜栗埠'}
  const entries=[]
  function region(chart,r,family){
    const index=entries.length+1
    const grow=family==='growth'
    const {green,street,park,trees,homes}=r.summary
    const config=districtOptions(chart.seed,r,grow?'grow':'complete')
    const landmark=catalog[r.feature].name
    const title=grow?chart.seed:r.name
    const label=grow?r.name:landmark
    const detail=(grow?'同在蜜栗埠，这一次建起了'+landmark+'。':'这片新岸有 '+homes+' 栋街屋、'+trees+' 棵树。')+
      '自然 '+green+'%，街屋与路 '+street+'%，游乐 '+park+'%。'+
      (grow?'拖动时间轴可以在任一步停下。':'每棵树、每栋房屋都能在 GLB 里单独取出。')
    const file=r.key+'-'+config.parcels+'-'+config.mode
    const create=()=>assembleDistrict(chart,config)
    const partner=index===1?'08':index===8?'01':undefined
    entries.push({family,title,label,detail,config,file,create,partner})
  }
  for(const r of plan.regions)region(plan,r,'district')
  for(const seed of [plan.seed,'海盐汽水','星屑落在钟楼']){
    const draft=seed===plan.seed?plan:landscapePlan(seed,map.bankSurvey)
    if(draft!==plan)planGardens(draft)
    region(draft,draft.regions.find(r=>r.key==='hazel'),'growth')
  }
  return {categories,entries}
}
