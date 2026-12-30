// Independent source-to-object rehearsal. A saved result is evidence of
// one seeded run, not an input to the real save. On import, rerun the recipe.
import {I,D,e,$,openDialog,query,btn} from '../town/ui.js'
import {objects} from './omens.js'
const cases={swell:'长浪',stillSea:'静海',sunBraid:'太阳风',quiet:'短暂起伏'}
const pigments={swell:'sky',stillSea:'lagoon',sunBraid:'frost'}
const names={waiting:'抵达',kept:'拾到',shared:'转交',made:'完工',gone:'离开'}
const number=n=>n<10?'0'+n:String(n)
function clock(tick){
  const t=tick+12
  return '第 '+(1+Math.floor(t/48))+' 天　'+number(Math.floor(t/2)%24)+':'+(t%2?'30':'00')
}
function plot(v){
  const numbers=v.values,wind=v.channel==='wind'
  const lo=wind?300:0,hi=wind?500:Math.max(...numbers)>4?5:Math.max(...numbers)>2?4:1.2
  const x=i=>52+354*i/(numbers.length-1)
  const y=t=>139-110*(t-lo)/(hi-lo)
  const points=numbers.map((t,i)=>x(i)+','+y(t)).join(' ')
  const grid=[0,1,2,3,4].map(j=>{
    const a=lo+j*(hi-lo)/4
    return `<path d="M52 ${y(a)}H406"/><text x="41" y="${y(a)+4}" text-anchor="end">${+a.toFixed(2)}</text>`
  }).join('')
  const dots=numbers.map((a,i)=>wind&&i%9?'':
     `<circle cx="${x(i)}" cy="${y(a)}" r="${wind?2.7:4.4}" fill="#ffda89"/>`).join('')
  const b=wind?'#e69df5':'#79e3d2'
  return `<svg viewBox="0 0 452 179" role="img" aria-label="模拟观测从 ${numbers[0]} 到 ${numbers.at(-1)} ${v.unit}">
    <defs><linearGradient id="stationSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${b}" stop-opacity=".45"/><stop offset="100%" stop-color="${b}" stop-opacity="0"/></linearGradient></defs>
    <g class="stationGrid">${grid}</g>
    <polygon points="52,139 ${points} 406,139" fill="url(#stationSea)"/>
    <polyline points="${points}" fill="none" stroke="${b}" stroke-width="2.5" stroke-linejoin="round"/>${dots}
    <text x="52" y="161">${(numbers.length-1)*v.stepMinutes} 分钟前</text>
    <text x="406" y="161" text-anchor="end">最近一次</text>
    </svg>`
}
function playbill(v){
  return v.route.map((d,i)=>{
    const l=D().places[d.place]?.name||'镇上',n=d.name||'街坊'
    const from=v.route[i-1]?.name
    const into={whale:'云鲸把信送到',ferry:'小船把它捎到',owl:'夜鸟衔着它飞到',bottle:'漂流瓶停在'}[v.carrier]
    const text={waiting:into+l,kept:n+'在'+l+'收起了它',
      shared:(from||'街坊')+'把它交给'+n,made:n+'做成了'+v.result,
      gone:v.ending||(i===1?'没等到人，东西又离开了':'没找到合适的空当，收进了旧物箱')}[d.kind]
    return {kind:names[d.kind],clock:clock(d.tick),text}
  })
}
function content(v){
  const wind=v.channel==='wind'
  const rec=playbill(v).map(row=>`<li><b>${row.kind}</b><div><small>${row.clock}</small><strong>${e(row.text)}</strong></div></li>`).join('')
  const measure=wind?'相隔半小时的两段记录，近期速度中位数增加了 76 千米 / 秒以上。':
    v.scenario==='quiet'?'只有中间一次突然抬高。按最近五次的中位数，不会送信。':
    v.scenario==='swell'?'五次里有四次浪高超过 2.5 米，浪周期中位数达到 13 秒。':'五次里有四次浪高不超过 0.82 米，浪周期中位数达到 9 秒。'
  const explanation={filtered:'只有一阵高浪。候选队列没有新增消息，居民照常过日子。',
    off:'每日额度设为零。观测达到了条件，但没有投入小镇。',
    expired:'别的消息先被选中了。这份观测已经过期，不留到明天。',
    delivered:objects[v.trigger]?.text}[v.filter]
  const title=v.item||({off:'今天不收信',filtered:'这一回没有来信',expired:'错过了送达时段'}[v.filter]||'等待筛选')
  return `<div class="stationFork">
    <div class="stationSource ${wind?'stationNight':''}">
      <small>${wind?'太阳风速度':'远洋浮标浪高'}　/　${v.unit}</small><h3>${v.title}</h3>
      ${plot(v)}
      <p>${measure}</p><div class="stationMeta">${v.samples} 次模拟观测　·　间隔 ${v.stepMinutes} 分钟</div>
    </div>
    <div class="stationStory"><small>${v.filter==='delivered'?'镇里的去向':'筛选结果'}</small>
    <h3>${title}</h3><p>${explanation}</p>
    ${rec?'<ol>'+rec+'</ol>':'<div class="stationSilence">'+I('wind',28)+'<span>本次样本没有进入镇史</span></div>'}
    ${v.item?'<div class="stationModels"><button class="seedBtn main" id="boxOpen">'+I('movie',15)+'放映</button><button class="seedBtn" data-form="1">'+I('glass',15)+'看原物</button>'+
      (v.result?'<button class="seedBtn" data-form="0">'+I('glass',15)+'看作品</button>':'')+'</div>':''}
    </div></div>`
}
function download(v) {
  const file=new Blob([JSON.stringify(v,null,2)+'\n'],{type:'application/json'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file)
  a.download='Huishui-'+v.scenario+'-'+v.limit+'-'+v.seed.replace(/[^\p{L}\p{N}_-]/gu,'_')+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
export async function station(seed,initial='swell',saved=null,openPlay=false) {
  let result=saved,selected=Object.hasOwn(cases,initial)?initial:'swell',serial=0
  const bars=Array.from({length:11},(_,i)=>'<option value="'+i+'">'+(i===0?'暂停':i+' 件')+'</option>').join('')
  openDialog('海天观测室',`<div class="stationTitle">
      <div class="samplePicks" role="group" aria-label="观测样本">${Object.entries(cases).map(([k,t])=>'<button data-sample="'+k+'">'+t+'</button>').join('')}</div>
      <span>离线演练　/　不改存档</span>
    </div><div class="stationSettings"><label for="tideSeed">演练种子</label>
      <input id="tideSeed" value="${e(seed)}" maxlength="32" spellcheck="false" autocomplete="off">
      <label for="tideLimit">每天最多</label><select id="tideLimit">${bars}</select>
      <button class="seedBtn main" id="tideRun">${I('play',14)}推演</button>
    </div>
    <div class="stationReport" aria-live="polite"></div>
    <div class="stationExplain">模拟数值经过正式筛选，和镇上的其他消息竞争名额。谁会捡到取决于当时的位置和手头的事。</div>
    <div class="stationFooter">${btn('port:inbox','天外来物','back','link')}
       <input type="file" accept=".json,application/json" id="tideRead" hidden>
       <span id="stationTip" role="status"></span>
       <button class="link" id="tideLoad">${I('arrowup',14)} 读入重演</button>
       <button class="link" id="tideSave">${I('download',14)} 存结果</button></div>`,'gardenStudio stationSheet')
  const panel=$('.stationSheet')
  const name=$('#tideSeed'),limit=$('#tideLimit'),run=$('#tideRun'),output=$('.stationReport'),save=$('#tideSave')
  const action=$('#tideRead'),buttons=[...panel.querySelectorAll('[data-sample]')]
  limit.value=String(result?.limit??10)
  const hint=msg=>{const h=$('#stationTip',panel);if(h)h.textContent=msg}
  const style=()=>{for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.sample===selected))}
  function present(v) {
    result=v
    selected=v.scenario
    name.value=v.seed
    limit.value=String(v.limit)
    style()
    output.innerHTML=content(v)
    save.disabled=false
    hint('已推演 '+v.total/2+' 个镇上小时')
    const play=$('#boxOpen',output)
    if(play){
      play.onclick=async()=>{
        try{
          const {theatre}=await import('./storytheatre.js')
          if(!play.isConnected||!panel.open||v!==result)return
          theatre(v,playbill(v),()=>station(v.seed,v.scenario,v),()=>download(v))
        }catch(err){hint(err.message)}
      }
      if(openPlay){openPlay=false;play.click()}
    }
    for(const b of output.querySelectorAll('[data-form]')){
      b.onclick=async()=>{
        const {studio}=await import('./gardenstudio.js')
        if(!b.isConnected||!panel.open||v!==result)return
        studio({feature:v.trigger,biome:pigments[v.trigger],hub:{variation:+b.dataset.form,scale:1}},
          ()=>station(v.seed,v.scenario,v),'观测室')
      }
    }
  }
  const submit=async()=>{
    const id=++serial
    const fields={scenario:selected,seed:name.value,limit:+limit.value}
    style()
    hint('正在推演…')
    output.setAttribute('aria-busy','true')
    save.disabled=run.disabled=true
    try{
      const data=await query('station',fields)
      if(id!==serial||!run.isConnected||!panel.open)return
      present(data)
    }catch(err){if(id===serial)hint(err.message)}
    finally{if(id===serial){output.removeAttribute('aria-busy');run.disabled=false}}
  }
  for(const b of buttons)b.onclick=()=>{selected=b.dataset.sample;submit()}
  name.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();submit()}}
  name.oninput=limit.onchange=()=>{
    serial++;run.disabled=false;save.disabled=true
    output.removeAttribute('aria-busy')
    hint('参数有改动，推演后更新下方结果。')
  }
  save.onclick=()=>{if(result)download(result)}
  run.onclick=submit
  $('#tideLoad').onclick=()=>action.click()
  action.onchange=async()=>{
    const file=action.files[0];action.value=''
    if(!file)return
    try{
      if(file.size>32768)throw Error()
      const v=JSON.parse(await file.text())
      if(!action.isConnected)return
      if(v?.format!=='huishui.observation/1'||typeof v.seed!=='string'||[...v.seed].length>32||
        !Object.hasOwn(cases,v.scenario)||!Number.isInteger(v.limit)||v.limit<0||v.limit>10)throw Error()
      selected=v.scenario;name.value=v.seed;limit.value=String(v.limit)
      await submit()
    }catch{hint('请选由观测室保存的 JSON 结果。')}
  }
  if(saved)present(saved)
  else await submit()
}
