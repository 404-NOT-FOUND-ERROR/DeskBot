import { check, num, str, one, choose, noise } from './common.mjs'

export const tracks=['beacon','whale','orbit','peach']
export const artKeys=['harbor','orbit','garden']
export const titles={beacon:'潮汐灯塔',whale:'驮雨鲸',orbit:'初行星',peach:'桃露花灵'}
export const passions={beacon:'给人留一盏灯',whale:'收集声音和雨',orbit:'追踪远方的信号',peach:'照料一颗种子'}
export const skyNames={clear:'晴',rain:'小雨',mist:'薄雾',wind:'起风',meteor:'流星雨',festival:'灯节'}
export const presets={
  harbor:{
    schema:1,art:'harbor',name:'潮间岛',home:'海边的阁楼',shop:'旧船坞',field:'浅滩',mail:'漂流邮局',
    rule:'tide',locals:['阿屿','苔米','北北'],jobs:['掌灯人','渡船木匠','潮汐记录员'],
    material:'海玻璃',machine:'磨轮',paper:'航海笺',open:8,close:18,slots:1,need:3,fresh:0,rain:24,period:6,width:3,
    note:'潮退才能捡到海玻璃。岛上只有一台磨轮，得和修船的人错开。'
  },
  orbit:{
    schema:1,art:'orbit',name:'近星台',home:'观测舱',shop:'中继站',field:'接收阵列',mail:'信号塔',
    rule:'signal',locals:['阿澈','白露','弦'],jobs:['译码员','舱外技师','星图员'],
    material:'回波',machine:'解码盘',paper:'频谱卡',open:7,close:21,slots:2,need:3,fresh:16,rain:9,period:5,width:2,
    note:'远星转入视野时才收得到回波。回波会消散，流星雨能延长接收时段。'
  },
  garden:{
    schema:1,art:'garden',name:'云上果园',home:'树梢的小屋',shop:'花房',field:'云梯田',mail:'风筝驿站',
    rule:'bloom',locals:['杏秋','檀','南枝'],jobs:['育苗师','酿露人','护林员'],
    material:'露珠',machine:'蒸馏壶',paper:'叶脉笺',open:7,close:19,slots:1,need:2,fresh:7,rain:36,period:8,width:4,
    note:'清早和下雨时能收露珠。晴天午后要抢在蒸发前带回花房。'
  }
}
const label=(x,n=14)=>{
  const y=str(x,n)
  check(!/[<>{}\[\]\n\r]/.test(y),'名称中请不要使用标签、括号或换行')
  return y
}
// A region can add activities using existing resource and time gates.
// The file is data only. No template code, URLs or callbacks are evaluated.
function activity(raw){
  check(raw&&typeof raw==='object'&&typeof raw.id==='string'&&/^[a-z][a-z0-9_]{1,23}$/.test(raw.id),'活动代号请用 2 至 24 位小写英文和数字或下划线。')
  check(Array.isArray(raw.plans)&&raw.plans.length>0&&raw.plans.length<=6,'给每种活动留 1 至 6 个动机。')
  check(Array.isArray(raw.stages)&&raw.stages.length>=2&&raw.stages.length<=5,'一段活动需要 2 至 5 个阶段。')
  const stages=raw.stages.map(stage=>{
    check(Array.isArray(stage)&&stage.length===3,'活动每一阶段需要地点、时机和经过。')
    const [place,gate,step]=stage
    return [one(place,['field','shop','mail','home']),one(gate,['day','morning','evening','friend','open','dry','stars']),label(step,35)]
  })
  return {id:raw.id,track:one(raw.track,tracks),title:label(raw.title,18),plans:raw.plans.map(p=>label(p,32)),stages,result:label(raw.result,48),souvenir:label(raw.souvenir,18)}
}
export function validateProfile(x) {
  check(x&&typeof x==='object'&&!Array.isArray(x)&&x.schema===1,'请选择同桌地区文件，格式版本为 1')
  const out={schema:1,art:one(x.art,artKeys),rule:one(x.rule,['tide','signal','bloom'])}
  for(const f of ['name','home','shop','field','mail','material','machine','paper'])out[f]=label(x[f])
  for(const f of ['locals','jobs']){
    check(Array.isArray(x[f])&&x[f].length===3,'每个地区需要三位居民及其职业')
    out[f]=x[f].map(t=>label(t,10))
  }
  check(new Set(out.locals).size===3,'居民不能同名')
  out.open=num(x.open,6,14);out.close=num(x.close,out.open+4,22)
  out.slots=num(x.slots,1,3);out.need=num(x.need,1,4);out.rain=num(x.rain,0,80)
  out.period=num(x.period,3,10);out.width=num(x.width,1,out.period-1)
  out.fresh=num(x.fresh,0,72)
  check(out.fresh===0||out.fresh>=out.need+1,'保鲜时间太短，请给收集和制作留些余量')
  out.note=label(x.note,110)
  if(x.activities!==undefined){
    check(Array.isArray(x.activities)&&x.activities.length<=10,'每个地区最多补充十种本地活动。')
    out.activities=x.activities.map(activity)
    check(new Set(out.activities.map(a=>a.id)).size===out.activities.length,'活动代号不能重复。')
  }
  return out
}
export function generateProfile(seed,art=choose(artKeys,seed,'art')){
  const p=structuredClone(presets[one(art,artKeys)])
  const n=(lo,hi,k)=>lo+Math.floor((hi-lo+1)*noise(seed,art,k))
  p.name=choose(['七月','落羽','琥珀','月白','鲸眠','绒雪','风铃','久晴'],seed,art,'name')+{harbor:'湾',orbit:'星港',garden:'浮庭'}[art]
  p.locals=['岑','阿秋','云生','灯芯','一禾','谷雨','小九','鹤','一苇','余弦','初八'].sort((a,b)=>noise(seed,a)-noise(seed,b)).slice(0,3)
  p.open=n(7,10,'open');p.close=n(17,21,'close');p.slots=n(1,2,'slots')
  p.rain=n(9,46,'rain');p.need=n(2,4,'need');p.period=n(4,7,'period');p.width=n(2,p.period-1,'width')
  p.note=p.field+'的收集条件随天象改变。'+p.shop+'有 '+p.slots+' 台'+p.machine+'，开门时间 '+p.open+' 点至 '+p.close+' 点。'
  return validateProfile(p)
}
export const ruleText=p=>({
  tide:'每天退潮时段会漂移，每 '+p.period+' 小时有 '+p.width+' 小时可采集，风天浪大会封滩。',
  signal:'每 '+p.period+' 小时有 '+p.width+' 小时可接收，流星雨增加接收机会，浓雾会干扰信号。',
  bloom:'清晨 6 至 11 点、傍晚 17 至 19 点或下雨时可收集，雨天收成翻倍，正午蒸发更快。'
})[p.rule]
export function availability(p,h,index,sky){
  const phase=(Math.floor(h)+index)%p.period, open=phase<p.width
  if(p.rule==='tide') return {ok:open&&sky!=='wind',why:sky==='wind'?'风太大，浅水区封了':open?'潮水刚刚退下去':'还没退潮',gain:1,age:1}
  if(p.rule==='signal')return {ok:sky==='meteor'||(open&&sky!=='mist'),why:sky==='meteor'?'流星经过，回波很强':sky==='mist'?'雾里听不清信号':open?'远星正好转到头顶':'远星还没转过来',gain:sky==='meteor'?2:1,age:1}
  const wet=sky==='rain',can=wet||(h>=6&&h<11)||(h>=17&&h<19)
  return {ok:can,why:wet?'雨正好落进叶子里':can?'叶尖挂满水珠':'要等露水凝出来',gain:wet?2:1,age:!wet&&h>=11&&h<16?2:1}
}
