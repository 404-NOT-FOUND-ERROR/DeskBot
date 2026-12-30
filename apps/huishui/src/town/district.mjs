import {check,str,one,num,choose} from '../common.mjs'
import {districts,places,items,vocations,fields} from './catalog.mjs'
import {Journal} from './world.mjs'
import {advance,audit} from './engine.mjs'

export const regionFormat='deskbot-district-1'
const sources=[...new Set(Object.values(items).filter(it=>it.kind==='raw').map(it=>it.source))]
const machines=Object.keys(places).filter(k=>places[k].machine)
const group=key=>districts.find(x=>x.id===key)||districts[0]
export const basic=key=>({format:regionFormat,name:group(key).name,region:group(key).id,rain:group(key).rain,
  market:0,workshop:'oven',extra:0,plenty:'',scarce:'',craft:''})
const allowed=Object.keys(basic('harbor'))
export function validateRegion(record){
  check(record&&typeof record==='object'&&!Array.isArray(record)&&record.format===regionFormat,'请选择从地区工坊导出的 JSON 文件。')
  check(Object.keys(record).every(key=>allowed.includes(key)),'地区文件里有多余字段，只允许小镇规则。')
  const name=str(record.name,8)
  check(/^[\p{Script=Han}a-zA-Z0-9 ·]+$/u.test(name),'地名限八字，可以用汉字、字母、数字和间隔号。')
  const region=one(record.region,districts.map(x=>x.id)),plenty=one(record.plenty,['',...sources]),scarce=one(record.scarce,['',...sources])
  check(!plenty||scarce!==plenty,'同一处货架不能既加量又减量。')
  return {format:regionFormat,name,region,rain:num(record.rain,0,60),market:one(record.market,[0,5,7,10,14]),
    workshop:one(record.workshop,machines),extra:num(record.extra,0,2),plenty,scarce,craft:one(record.craft,['',...fields])}
}
export const workshop={bases:districts.map(t=>basic(t.id)),machines,sources}
export function draftRegion(seed){
  const word=str(seed,40),pick=(list,tag)=>choose(list,word,tag)
  const region=pick(districts,'base').id,plenty=pick(sources,'more')
  return validateRegion({...basic(region),name:pick(['蜜栗','白枫','黄铜','月桂','流萤','松针','灯火','纸鹤','南风'],'name')+pick(['群岛','花市','湾','渡口','镇','坡','溪谷'],'end'),
    rain:pick([4,12,20,33,45],'rain'),market:pick([5,7,10,14],'market'),extra:pick([1,2],'size'),workshop:pick(machines,'bench'),craft:pick(fields,'craft'),
    plenty,scarce:pick(sources.filter(k=>k!==plenty),'less')})
}
export function installRegion(j,data){
  const w=j.w,pack=validateRegion(data)
  const desc=group(pack.region)
  const isDefault=JSON.stringify(pack)===JSON.stringify(basic(pack.region))
  const prev=w.policy?.name||group(w.region).name
  w.region=pack.region
  w.policy=isDefault?null:pack
  w.rezone=w.tick
  const note=[desc.text,'基础雨天概率 '+pack.rain+'%。']
  if(pack.market)note.push('每逢第 '+pack.market+' 天的倍数赶大集。')
  if(pack.extra)note.push(places[pack.workshop].name+'多开 '+pack.extra+' 个工位。')
  if(pack.plenty)note.push(places[pack.plenty].name+'增加补货。')
  if(pack.scarce)note.push(places[pack.scarce].name+'减少补货。')
  if(pack.craft)note.push('镇上对'+vocations[pack.craft].skill+'更感兴趣。')
  return j.emit('change',[],'square','启用'+pack.name+'的生活规则',note.join(''),'从'+prev+'带来所有伙伴和过往经历。','新工位和偏好从下一轮开始影响决定，补货和天色从次日生效。',{weight:3})
}
function observe(w,proposal){
  const clone=structuredClone(w),j=new Journal(clone,{frame:()=>{}})
  if(proposal)installRegion(j,proposal)
  const before=clone.people.map(p=>p.total.finished)
  const events=advance(j,48*7).events
  check(!audit(clone).length,'这次试演不完整，请换一组条件。')
  const tally=k=>events.reduce((n,t)=>n+Number(t.type===k),0)
  const jobs=events.filter(t=>t.type==='ready'&&t.actors[0]===0).map(t=>t.item)
  return {name:clone.policy?.name||group(clone.region).name,items:jobs,days:events.filter(r=>r.type==='weather'&&r.title.startsWith('早班来信')).map(r=>r.title.split(' · ').at(-1)),
    stats:{work:tally('ready'),rework:tally('fail'),queue:tally('compete'),met:tally('meet'),personal:clone.people[0].total.finished-before[0]}}
}
export function compareRegions(w,raw){
  const config=validateRegion(raw)
  return {from:w.tick,config,baseline:observe(w),trial:observe(w,config)}
}
