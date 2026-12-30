import {s,w,D,e,I,hm,stamp,place,btn,tab,sprite,title,openDialog,query,tag,link} from './ui.js'
import {treasureIcon} from './room.js'

let sequence=0
function step(x){
  return `<div class="deskEcho">
    <span>${treasureIcon(x.key)||sprite(x.icon,45)}</span><div><small>${stamp(x.at)} · ${e(place(x.place))}</small>
     <b>${e(x.title)}</b><p>${e(x.text)}</p></div></div>`
}
const toggle=(k,active,t,f)=>`<button data-a="deskToggle:${k}" type="button" class="testSwitch" aria-pressed="${active}"><i aria-hidden="true"></i>${active?t:f}</button>`
export async function deskPanel(tool,index,mode){
  const change=s.panel==='roomy deskTest'
  const old=change?s.desk:{quiet:false,share:true}
  const item=tool||old.tool||'focus',choices=D().deskChoices,spec=choices[item]
  const value=spec.values[index]?.value??(item===old.tool?old.value:null)
  const prefs={tool:item,value,quiet:mode==='quiet'?!old.quiet:old.quiet,share:mode==='share'?!old.share:old.share}
  const order=++sequence
  const r=await query('desk',prefs)
  if(order!==sequence||change&&s.panel!=='roomy deskTest')return
  s.desk={...prefs,value:r.value}
  openDialog('桌边试演',`<div class="stack">
    <div class="linehead"><small>独立试演，不会改动记录或启动真实工具。</small>${link('hooks','看今天的三句话','chat')}</div>
    <div class="deskTypes">${Object.entries(choices).map(([k,x])=>tab('desk:'+k,x.name,item===k,x.icon)).join('')}</div>
    ${spec.values.length?`<div class="deskOptions">${spec.values.map((t,i)=>tab('desk:'+item+':'+i,t.label,t.value===r.value)).join('')}</div>`:''}
    <div class="deskFrame">
      <div class="rehearse"><b>${e(r.start)}</b><small>${hm(r.was)} · 你</small></div>
      <div class="deskAnswer"><div>${sprite(0,81)}<b>${e(title(0))}</b></div>
        <div><small>${r.changedDay?'次日 ':''}${hm(r.due)} · ${r.quiet?'只看屏幕':'用语示例'}${r.tool==='focus'?'　/　'+r.minutes+' 分钟后':''}</small>
        <strong>${e(r.required)}</strong>
        ${r.extra?`<p>${e(r.extra)}</p>`:''}
        ${r.mark?link('event:'+r.mark,'这句话是从哪儿来的','movie'):''}</div>
      </div>
    </div>
    <div class="testFlags">${toggle('quiet',r.quiet,'安静模式','平常说话')}${item!=='quiet'?toggle('share',r.share,'和小镇分享','不和小镇分享'):''}</div>
    <div class="deskResult"><div class="linehead"><h3>小镇里的回音</h3>${tag(r.moments.length?'试演结果':'没有新记录')}</div>
     <p>${e(r.after)}</p>${r.moments.map(step).join('')}</div>
    <p class="dim">${e(spec.note)}试演里的设置只在这个窗口有效。实际的时段、间隔和授权以日常设置为准。</p>
    <div class="actions">${btn('settings','回到设置','gear','btn lineButton')}<a class="btn" href="/" target="_blank" rel="noopener">${I('clock')}打开同桌工具台</a></div>
  </div>`,'roomy deskTest')
}
