import {s,w,D,e,I,field,place,openDialog,query,btn,tag,option,link} from './ui.js'
import {treasureIcon} from './room.js'
const form=(label,key,content)=>`<label class="formBlock">${label}<select name="${key}">${content}</select></label>`
const blocks=(key,r,empty=false)=>`${empty?option('','照常',r[key]):''}${D().workshop[empty?'sources':'machines'].map(k=>option(k,place(k),r[key])).join('')}`
const count=(label,k,r,opts,tail)=>form(label,k,opts.map(v=>option(v,v?v+tail:'照常',r[k])).join(''))
export function workshop(input){
  const pack=D().workshop,r=input||w().policy||pack.bases.find(t=>t.region===w().region)
  openDialog('地区工坊',`<div class="stack">
    <div class="linehead"><p>改一改另一边的生活条件，先试演七天。</p>${tag('只在演练镇')}</div>
    <div class="districtBases">${D().districts.map(d=>btn('baseRegion:'+d.id,d.name,'','btn lineButton')).join('')}${btn('drawRegion','随机一份','star','btn primary')}</div>
    <form id="districtForm" class="stack">
     <div class="twinFields">
       <label class="formBlock">地名<input name="name" maxlength="8" value="${e(r.name)}" required></label>
       ${form('基础规则','region',D().districts.map(d=>option(d.id,d.name+' · '+d.rule,r.region)).join(''))}
       <label class="formBlock">普通日的下雨概率（%）<input name="rain" type="number" min="0" max="60" step="1" required value="${r.rain}"></label>
       ${count('额外的节庆周期','market',r,[0,5,7,10,14],' 天')}
       ${form('扩充哪处工位','workshop',blocks('workshop',r))}
       ${count('多开几个工位','extra',r,[0,1,2],' 个')}
       ${form('每天多补两份','plenty',blocks('plenty',r,true))}
       ${form('每天少补两份','scarce',blocks('scarce',r,true))}
     </div>
     ${form('最近镇上流行','craft',option('','照常',r.craft)+D().fields.map(f=>option(f,field(f),r.craft)).join(''))}
     <small>工位和手艺偏好从下一轮生效。补货和天气从次日生效。居民和历史会跟来，地图沿用原来的八个地方。</small>
     <div class="actions apart"><label class="btn lineButton">${I('upload',16)}读入 JSON<input type="file" hidden id="regionFile" accept=".json,application/json"></label>
     <button type="submit" class="btn primary">${I('path',17)}比较这一周</button></div>
    </form>
    <small>点最上方的地名可重新载入内置规则。画面里的修改要等比较后由你确认。</small></div>`,'roomy workshopTest')
}
export async function randomRegion(){
  const r=await query('policyDraft',{seed:crypto.randomUUID()})
  if(s.panel==='roomy workshopTest')workshop(r)
}
export async function loadRegion(file){
  if(!file)return
  if(file.size>4096)throw Error('地区规则只接受 4 KB 以内的 JSON 文件。')
  let parsed
  try{parsed=JSON.parse(await file.text())}catch{throw Error('没有读到有效 JSON。请选择地区工坊的规则文件。')}
  if(s.panel==='roomy workshopTest')await compare(parsed)
}
export function saveRegion(){
  const blob=new Blob([JSON.stringify(s.rehearsal.config,null,2)],{type:'application/json'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download='DeskBot-'+s.rehearsal.config.name+'-地区.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
export async function tryRegion(data){
  const pack={...data,format:'deskbot-district-1'}
  for(const k of ['rain','market','extra'])pack[k]=Number(data[k])
  await compare(pack)
}
function route(t){
  const goods=[...new Set(t.items)].slice(0,7)
  return `<article><b>${e(t.name)}</b>
    <div>${goods.map(k=>`<span aria-label="${e(D().recipes[k].name)}" title="${e(D().recipes[k].name)}">${treasureIcon(k)}</span>`).join('')}</div>
    <small>${e(t.days.join(' · '))}</small></article>`
}
const stats={work:'全镇做成的作品',rework:'需要返工',queue:'工位排队',met:'兑现的约定',personal:'伙伴做成的作品'}
async function compare(data){
  const proposal=await query('policyCheck',{data}),{config,baseline,trial}=proposal
  if(s.panel!=='roomy workshopTest')return
  s.rehearsal=proposal
  const rows=Object.entries(stats).map(([k,name])=>{
    const a=baseline.stats[k],b=trial.stats[k],delta=b-a
    return `<tr><td>${name}</td><td>${a}</td><td>${b}</td><td>${delta>0?'+':''}${delta||'—'}</td></tr>`
  }).join('')
  openDialog('同一批居民，两种过法',`<div class="stack">
    <div class="linehead"><p>从第 ${w().day} 天此刻起，各自再过一周。</p>${tag('试演未写入')}</div>
    <div class="townWeeks">${route(baseline)}${route(trial)}</div>
    <table class="weekStats"><thead><tr><th>七天合计</th><th>现在</th><th>新规则</th><th>相差</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="panelHint"><h3>${e(config.name)} · ${e(D().districts.find(d=>d.id===config.region).rule)}</h3>
    <p>平日雨天概率 ${config.rain}%。${config.market?'每 '+config.market+' 天多一次大集。':''}${config.extra?place(config.workshop)+'多开 '+config.extra+' 个工位。':''}${config.plenty?place(config.plenty)+'每天多补两份货。':''}${config.scarce?place(config.scarce)+'每天少补两份货。':''}${config.craft?'最近流行'+field(config.craft)+'。':''}</p></div>
    <div class="actions">${btn('resumeRegion','再调调','back','btn lineButton')}${btn('saveRegion','导出规则','download','btn lineButton')}${btn('applyRegion','从现在启用','check','btn primary')}</div>
    <small>只采用规则，时间不会快进。文件只含你填写的地名和地区规则。</small></div>`,'roomy districtCompare')
}
