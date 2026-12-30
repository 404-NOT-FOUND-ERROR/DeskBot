import {I,esc,cmd,btn,input,numbox,field,form,pick,segment,pill,stamp,clock,fmt,date,blank,tile,iconOf,yes} from './ui.js'
import {events} from './world.js'
import {bodies,colors,statusName} from './closet.js'
import {reminisce} from './memory.js'
import {target,freshRecall} from './desk.js'
export const choice=(name,opts,v)=>`<select name="${name}">${pick(opts,v)}</select>`
const area=(name,content,ph='',rows=4,max=150)=>`<textarea required name="${name}" placeholder="${esc(ph)}" rows="${rows}" maxlength="${max}">${esc(content)}</textarea>`
const tip=x=>`<p class="muted">${esc(x)}</p>`
const line=(k,v)=>`<div class="row statline"><span>${esc(k)}</span><b>${esc(v)}</b></div>`
const heading=t=>`<h3 class="minor">${esc(t)}</h3>`
const subtext=t=>`<div class="accentbox">${esc(t)}</div>`
const reasons=(e)=>e.map(item=>`<div class="story"><b>${esc(item.label)}</b><p>${esc(item.why)}</p></div>`).join('')
const packetGuide=()=>tip('本地只接收你输入的数据。请在同一台设备、同一位置和相同头部姿态下采样。每行一组三轴读数，至少 8 行，可用空格、逗号或制表符。')
const sample=(k,label)=>field(label,area(k,'','12.3, -8.1, 32.7',5,18000))
export const hours=Object.fromEntries(Array.from({length:24},(_,h)=>[h,String(h).padStart(2,'0')+':00']))
const statusText={moving:'读数不稳定，请放稳后再试。',bare:'接近裸机读数。',ambiguous:'识别范围有重叠，需要重新采样。',unknown:'出现新的稳定读数，可以尝试登记。',match:'发现已登记的外壳，确认后再换装。'}
const introS=`<p class="muted">外壳改变穿着和说话节奏，名字、记忆、朋友和手头的事都留下。暂时不打印也可以继续生活。</p>`
const deleteNames={delTask:'待办',delNote:'纪事',delAlarm:'闹钟',forget:'共享便笺',dropMag:'磁场登记'}
export function popup(u,key,id){
 const {state:s,defs}=u,w=s.world,ctx=s.dialogue,p=ctx.prefs,t=s.tools,q=w.p,d=w.tz,sen=s.sensor
 const find=arr=>arr.find(x=>x.id===id),m=u.catalog.models.find(x=>x.id===u.model)
 const tasks=t.tasks.filter(x=>!x.done)
 if(deleteNames[key])return ['删除'+deleteNames[key]+'？',tip(key==='forget'?'正文和未拆的便笺会移除。已经发生的选择会保留，实验快照可在实验室单独清空。':'删除后无法在当前存档中撤回。')+cmd('delete:'+key+':'+id,'确认删除','danger')]
 switch(key){
  case 'memoryCard':return reminisce(u,id)
  case 'duration':return ['自定计时',form('duration',field('时长（分钟）',numbox('minutes',u.minutes[u.kind],1,180))+field('关联一项待办',choice('link',{'':'不关联',...Object.fromEntries(tasks.map(x=>[x.id,x.text]))},u.link)),'应用')]
  case 'addTask':case 'editTask':{
    const x=find(t.tasks)
    return [x?'修改待办':'新待办',form('task',field('要做的事',input('text',x?.text??u.draft,'写下一件小事',160,'required'))+
      field('提醒时间（可选）',`<input type="datetime-local" name="due" value="${x?.due?fmt(x.due,d).slice(0,16).replace(' ','T'):''}">`,'只在指定时间提醒，不自动标记为完成。'),'保存')]
  }
  case 'addNote':case 'editNote':{
    const x=find(t.notes)
    return [x?'修改纪事':'写一条纪事',form('note',field('只留给自己',area('text',x?.text,'记下现在想到的…',6,2000),'只写入本机存档。'),'保存')]
  }
  case 'addAlarm':
    return ['新闹钟',form('alarm',field('响铃时间',`<input required type="time" name="clock" value="${clock(s.at+10*60000,d)}">`)+field('名称（可选）',input('label','','起身走一走',50))+yes('daily','每天重复')+
      tip('提醒需要页面和本机服务在运行。当前'+(u.current.quiet||p.sound==='silent'?'只显示屏幕提醒。':'已允许声音，安静时段只显示屏幕提醒。')),'设好')]
  case 'carry':
    return ['下次从这里继续',form('carry',field(target(u,id).text||'留给下次坐下的自己',area('text',target(u,id).carry?.text,'比如，先检查后壳左侧的接缝。',3,160),id?'只在关联这件待办时出现。':'仅在本机展示，随时可以收起。'),'夹好这一页',target(u,id).carry?cmd('clearCarry:'+id,'清空','outline'):'')]
  case 'sound':return ['声音与提醒',form('sound',
    field('到点时',choice('sound',{silent:'只显示在屏幕上',tone:'播放短铃声',speech:'朗读提醒（限本机中文语音）'},p.sound))+
    yes('quiet','保持安静',p.quiet,'只显示提醒，不发声、不带故事。')+yes('night','夜间安静',p.night)+
    `<div class="formcols">${field('从',choice('nightFrom',hours,String(p.nightFrom)))}${field('到',choice('nightTo',hours,String(p.nightTo)))}</div>`+
    tip('需保持页面运行。系统休眠、浏览器后台节流或禁播可能影响声音。请勿用作唯一闹钟。'),'保存',cmd('testSound',I('sound',15)+' 试听','outline'))]
  case 'settings':return ['偏好设置',form('settings',
    field('伙伴的名字',input('name',w.name,'名字',12,'required'))+field('提醒里的陪伴感',choice('expression',{A:'A · 只说工具结果',B:'B · 有自己的口吻',C:'C · 偶尔带一句近况'},p.expression))+
    `<div class="formcols">${field('每天至多几次近况',numbox('maxStories',Math.min(p.maxStories,2),0,2))}${field('间隔（分钟）',numbox('cooldown',Math.max(p.cooldown,120),120,720))}</div>`+
    tip('设为 0 时不主动带近况。只想听计时结果，可选 A。')+
    yes('showLife','在书桌上展示近况',p.showLife!==false,'专注计时中自动收起手记和纪念卡。关掉之后仍可在小世界查看。')+
    yes('showRecall','在手记里偶尔想起旧衣服',p.showRecall!==false,'有相关回信时才会出现，不发出声音。')+
    yes('motion','桌面小动作',p.motion)+
    (u.lab?tip('实验里的设备语义都在本机模拟。'):yes('mcp','允许小智查询同桌',p.mcp,'默认关闭。需另行接入桥接，不接管固件工具。')+yes('allowHistory','允许查询近期公开经历',p.allowHistory,'仅分享可选片段。便笺正文、纪事和待办不会传出。'))+
    `<div class="wrap">${cmd('sound','声音与提醒','textbtn')}${cmd('statistics','使用回顾','textbtn')}${cmd('localData','本机数据','textbtn')}${cmd('about','接入说明','textbtn')}</div>`,'保存设置')]
  case 'facts':return [w.name+'的近况',subtext(w.doing+' · '+w.location)+events(w.events.filter(x=>x.share),d,5)+`<div class="wrap">${cmd('why','为什么这么安排','outline')}${cmd('toworld','去小世界 '+I('next',15),'primary')}</div>`]
  case 'why':{
    const decision=w.decisions.at(-1)
    const snap=decision??{choice:{label:w.doing,why:'刚开始生活，先按当地时间安顿下来。'},other:[],rejected:[],at:s.at}
    return ['这次是怎样选的',tip(stamp(snap.at,d)+' · 上一次改变安排时')+subtext(snap.choice.label+'。'+snap.choice.why)+
      (snap.other.length?heading('当时还可以')+reasons(snap.other):'')+(snap.rejected.length?heading('暂时做不了')+reasons(snap.rejected):'')+
      tip('规则先筛掉做不了的事，再比较精力、偏好、承诺、时间窗口和已投入的工夫。')+(u.lab?cmd('traits','在副本调整偏好','soft'):'')]
  }


  case 'friend':{
    const f=w.people[Number(id)]
    return [f.name+' · '+f.job,subtext(f.place+' · '+f.task)+line('一起度过的片段',f.met+' 次')+line('自己做过的活',f.projects+' 次')+events(w.events.filter(x=>x.line.includes(f.name)),d,5)]
  }
  case 'arc':{
    const arc=w.project?.id===id?w.project:w.history.find(x=>x.arc===id)??(w.side?.active?.id===id?w.side.active:w.side?.history.find(x=>x.id===id))
    return [arc?.obj??arc?.title??'这段经历',tip('最新的事情在上面。')+events(arc?.log||w.events.filter(e=>e.arc===id),d,18)]
  }
  case 'followNote':{
    const n=find(w.shared)
    if(!n)return ['便笺',tip('这张便笺已不在这里。')]
    const g=n.project,wish=g&&w.wishes.find(x=>x.proof.some(y=>y.arc===g.arc))
    const waiting=w.inbox.some(x=>x.ref===n.id)
    return ['后来怎么样了',subtext(n.text)+line(stamp(n.at,d)+' · 投递',defs.passions[n.track])+
      (n.readAt?line(stamp(n.readAt,d)+' · 拆信','想起了这件事'):tip(waiting?'还在信箱里，等它自己去看。':'这次没赶上拆信。'))+
      (g?line(stamp(g.started,d)+' · 新念头',g.obj):n.readAt?tip('这封信带来一个联想。下一件想做什么，由它自己决定。'):'')+
      (g?.delivered?line(stamp(g.delivered,d)+' · 送出','给了'+g.to):'')+
      (g?.reply?heading(stamp(g.replyAt,d)+' · 一封回信')+tip(g.reply):'')+
      (wish?cmd('openWish:'+wish.id,'这件作品成了一个愿望 '+I('next',15),'soft'):'')+
      '<div class="wrap">'+(g&&(w.project?.id===g.arc||w.history.some(h=>h.arc===g.arc))?cmd('arc:'+g.arc,'看制作经过','soft'):'')+cmd('editMemory:'+n.id,'修改原文','outline')+cmd('forget:'+n.id,'忘记便笺','textbtn')+'</div>']
  }
  case 'source':{
    const m=ctx.delivery.find(x=>x.id===id)
    const f=m?.fact??u.preview?.find(x=>x.fact?.id===id)?.fact
    if(!f)return ['这句从哪里来',tip('这条记录已经归档。')]
    const a=[w.project,...w.history,w.side?.active,...(w.side?.history||[])].find(h=>h&&f.arc&&(h.id===f.arc||h.arc===f.arc))
    const e=w.events.find(e=>e.id===f.id)??a?.log.find(e=>e.id===f.id)??w.highlights.find(e=>e.id===f.id)
    return ['这句从哪里来',subtext(f.line)+line('发生时间',stamp(f.at,d))+(e?line('地点',e.region+' · '+e.place)+tip(e.why):tip('原手记已归档，保留了提醒送出时的记录。'))+
      (a?cmd('arc:'+f.arc,'看到这件事的前后 '+I('next',15),'primary'):'')+
      tip(m?'这是当时选中的一条经历，提供给设备不等于已经播出。':'这是模拟预览，不会计入提醒次数。')]
  }
  case 'editMemory':case 'share':{
    const x=find(w.shared)
    return ['给'+w.name+'留张便笺',form('memory',field('想分享的一句话',area('text',x?.text,'比如，今天雨落在铁皮屋顶上，真好听。',4,160))+
      (x?tip('修改你留下的文字。不会改变已经发生的事。'):field('希望它联想到',choice('track',defs.passions,'whale'),'它会自己决定什么时候读这封信。')+yes('consent','同意保存在我们的便笺中',false,'正文只保存在本机。只有你选的联想会影响生活。')),x?'更新':'放进信箱')]
  }
  case 'outside':{
    const x=w.outside??{pending:[],recent:[]}
    const r=defs.reflections
    return ['窗外的消息',tip('把现实中的变化带进小世界。只收天气和事件类型，不读定位、聊天、新闻或真实日程。')+
      form('calendar',yes('on','跟随本地月份',!!x.calendar,'每月第一天上午九点左右，送来一封虚构的月历信。'),'保存月历设置')+
      heading('接下来 · '+x.pending.length+' 件')+
      x.pending.map(e=>line(stamp(e.at,d),r[e.type].title+(e.hours?' · '+e.hours+' 小时':''))).join('')+
      '<div class="wrap">'+(u.lab?cmd('week','试试一周来信','primary'):'')+cmd('importFeed','导入消息','outline')+cmd('sampleFeed','下载样例','textbtn')+(x.pending.length?cmd('clearFeed','取消未送达的消息','textbtn'):'')+'</div>'+
      (x.recent.length?heading('最近收到的')+x.recent.slice(-5).reverse().map(e=>line(stamp(e.at,d)+(e.calendar?' · 月历':''),e.missed?'信箱已满，错过了':r[e.type].line)).join(''):'')]
  }
  case 'importFeed':return ['导入消息',form('feed',tip('先读取文件，确认内容后才会带入当前世界。只允许约定的类别和相对时间。')+'<input name="file" type="file" accept=".json,application/json" required>','检查内容')]
  case 'clearFeed':return ['取消还没送达的消息？',tip('已经发生的事情保留。月历设置不会改变。')+cmd('clearFeedYes','取消后续投递','danger')]
  case 'reviewFeed':return ['看看世界将收到什么',tip('从下个半点或整点起算，天气会改变采集条件，信件由伙伴自行决定何时打开。')+
    u.feedDraft.entries.map(e=>line(e.afterMinutes/60+' 小时后 · '+defs.reflections[e.type].title,defs.reflections[e.type].line)).join('')+cmd('postFeed','带入'+(u.lab?'实验副本':'日常'),'primary')]
  case 'weather':return ['告诉它窗外的天气',form('weather',tip('由你选择当下的天气。不会自动读取位置。')+
    field('天色',choice('sky',defs.skyNames,w.sky))+field('持续多少小时',numbox('hours',6,1,48)),'带进小世界')]
  case 'sendSignal':return ['从外面寄来',form('signal',field('让世界收到什么',choice('kind',{letter:'一次远方的来信',visitor:'一位过路访客的留言',sky:'星象台的流星雨预报',season:'节令明信片',holiday:'灯节请柬'},'letter'))+
    field('带来的灵感',choice('track',defs.passions,'orbit'))+tip('来信进入当地信箱。星象预报或节日会额外改变五小时的天色。'),'投递')]
  case 'travel':return ['去另一个地方',tip('名字、朋友的往事、手艺和作品都保留。还没加工的原料留在当地，未赴的约要先处理。')+
    `<div class="destinations">${Object.entries(defs.presets).map(([k,x])=>cmd('destination:'+k,`<img src="/art/${x.art}.png" alt=""><div><b>${esc(x.name)}</b><small>${esc(x.note)}</small></div>${I('next',16)}`,'',q.name===x.name&&q.locals.join('')===x.locals.join('')?'disabled':'')).join('')}</div>`+
    cmd('uploadRegion',I('upload',15)+' 导入地区文件','outline')]
  case 'destination':case 'reviewRegion':{
    const region=key==='destination'?defs.presets[id]:u.regionDraft
    return ['去'+region.name+'？',subtext(region.note)+(u.regionReport?tip('独立试跑 30 天，共送出 '+u.regionReport.totals.completed+' 件作品。'):'')+
      (w.nextTrip?tip('这会替代原本去'+w.nextTrip.profile.name+'的安排。'):'')+
      (w.promise?tip('答应了'+w.people[w.promise.person].name+'，'+clock(w.promise.at,d)+' 去'+w.promise.act+'。可以等到 '+clock(w.promise.end,d)+' 再去新地方。')+cmd('goAfter:'+id,'约定结束后出发','primary'):
      tip('可以返回原地区，发生过的经历不会消失。')+cmd('go:'+id,'出发','primary'))]
  }
  case 'uploadRegion':return ['导入地区',form('upload',tip('先读取本机 JSON 并做三十天试跑。通过后才会询问是否出发。')+'<input type="file" name="file" accept=".json,application/json" required>','检查地区')]
  case 'recall':{
    const r=find(w.growth?.recalls??[])
    if(!r)return ['又想起一件旧衣服',tip('这段回忆已经收起来了。')]
    const old=w.wishes.find(x=>x.id===r.wish)
    const origin=old?.proof.find(x=>x.arc===r.anchor)
    return ['想起了'+defs.titles[r.track],subtext(r.line)+
      heading(date(r.at,d)+' · '+r.obj+'的回信')+tip(r.letter)+tip(r.link)+
      (old&&origin?heading(date(old.worn,d)+' · 当时穿上了这件衣服')+tip('“'+old.line+'”')+cmd('openWish:'+r.wish,'翻翻当初的愿望','textbtn'):'')+
      (r.worn?tip('后来又穿上了这件衣服。'):tip('可以再穿原来那一套。不需要打印，也可以就把信收好。'))+
      '<div class="wrap">'+cmd('modelJump:'+r.model,'看看原来那件','primary')+
      (freshRecall(s)?.id===id?cmd('foldRecall:'+r.id,'这次收好信','outline'):'')+'</div>']
  }
  case 'openWish':{
    const x=find(w.wishes)
    return [x.role,subtext(x.line)+tip(x.because)+
    `<div class="proof">${x.proof.map(e=>`<details><summary>${date(e.at,d)} · ${esc(e.obj)} · ${e.failures?'改过 '+e.failures+' 次':'一次做好'}</summary>${e.trace.map(f=>`<p>${esc(f.line)}</p>`).join('')}</details>`).join('')}</div>`+introS+
    (['open','later'].includes(x.status)?form('wish',`<div class="formcols">${field('衣身',choice('body',bodies,x.body))}${field('想要的颜色',choice('color',{original:'参考涂装',milk:'奶油',indigo:'靛蓝',coral:'珊瑚'},x.color??'original'))}</div>`,'一起看看',cmd('decline:'+x.id,'这次不了','textbtn')+cmd('later:'+x.id,'以后再说','outline')):cmd('modelJump:'+x.track+'-'+x.body,'看看这套外壳','primary')+(x.status==='agreed'?'<div class="wrap">'+cmd('later:'+x.id,'先缓一缓','outline')+cmd('decline:'+x.id,'放下这个愿望','textbtn')+'</div>':''))]
  }
  case 'wishlog':return ['愿望簿',introS+(w.wishes.length?`<div class="wishlist">${[...w.wishes].reverse().map(x=>cmd('openWish:'+x.id,`${tile(x.track)}<div><b>${esc(x.role)}</b><small>${date(x.at,d)} · ${statusName[x.status]}</small></div>${I('next',16)}`)).join('')}</div>`:blank('还没许下愿望','等同一种兴趣在不同日子里留下作品，才可能有穿上它的想法。'))+
    (w.growth?.recalls?.length?heading('回信里的旧衣服')+'<div class="wishlist">'+[...w.growth.recalls].reverse().map(r=>cmd('recall:'+r.id,tile(r.track)+'<div><b>'+esc(r.recipient)+'的回信 · '+esc(r.obj)+'</b><small>'+date(r.at,d)+' · '+(r.worn?'又穿了一次':freshRecall(s)?.id===r.id?'想再穿一次':'已收好')+'</small></div>'+I('next',16))).join('')+'</div>':'')+
    (w.blocked.length?heading('已放下的方向')+w.blocked.map(t=>cmd('unblock:'+t,'重新允许 · '+defs.titles[t],'soft')).join(''):'')]
  case 'decline':return ['把这个愿望放下？',tip('之后不会再提这个方向。随时可以在愿望簿重新允许，生活会继续。')+cmd('declineYes:'+id,'先放下','primary')]
  case 'zoom':return [m.title,`<img class="detailphoto" src="/models/${m.id}/${u.view}.${defs.media.previews}" alt="${m.title}">`,true]
  case 'puton':return [u.lab?'试穿到副本？':'已穿好这套外壳？',subtext(m.title)+line('神态',defs.expressionProfiles[m.head].gesture)+line('口吻',defs.dream[m.head][3])+
    tip('“'+defs.expressionProfiles[m.head].catchphrase+'”')+introS+
    (w.wishes.some(x=>x.track===m.head&&['open','later','agreed'].includes(x.status))?tip('这一身正好是我许过的愿。确认后，愿望簿会记下今天。'):'')+tip(u.lab?'这是实验副本里的手动试穿。':'这会手动记录已穿上。只有磁场登记后，才能通过采样识别。')+cmd('wearYes','确认穿上','primary')]
  case 'guide':return ['装配与试印',`<img class="detailphoto assembly" src="/models/${m.id}/explode.${defs.media.previews}" alt="分件装配图">`+
    line('打印机',m.machine)+line('耗材',m.filament)+line('样本最薄位置',m.sampled_wall_min_mm.toFixed(2)+' mm')+line('头壳增重估算',m.head_added_g.toFixed(1)+' g')+
    line('内侧识别磁铁 X / Z（mm）',m.holes.map(x=>x.join(' / ')).join('，'))+
    (defs.media.plates==='local'?
    tip('先打两块配合试片。确认间隙、插销和磁铁固持后，再打开整套的 3 个 3MF 工程复核切片。')+
    tip('头套和衣身分别合拢，装配细节以包内说明为准。装机前复核接口、麦克风、扬声器和转动避让。几何核查不能代替实测。')+
    `<div class="wrap"><a class="outline" download href="/models/fit.zip">${I('download',16)}试片</a><a class="primary" download href="/models/${m.id}/A1mini.zip">${I('download',16)}整套试印包</a></div>`:
    tip(defs.media.plates==='incomplete'?'试片和分盘文件还没配齐，先查看装配预览。':'这份版本可查看分件、内腔和磁铁位置。试印文件单独保管，尚未完成实物验证。'))]


  case 'magnet':{
    const last=sen.last,x=sen.profiles.find(z=>z.id===last?.match)
    const stream=last?.via==='stream',valid=last&&s.at>=last.at&&s.at-last.at<=120000
    return ['磁场识别',tip('识别依据是安装后的实测三轴磁场。磁铁孔位仅供制造，不保证读数唯一。')+
    (u.lab?subtext('实验副本 · 可用模拟读数把整个流程试一遍。'):'')+
    (sen.baseline?line('裸机基线',sen.baseline.device+' · '+sen.baseline.n+' 组')+`<div class="wrap">${cmd('detect','采集识别','primary')}${cmd('bind','登记新壳','outline')}${!sen.profiles.length?cmd('base','重采基线','textbtn'):''}</div>`:cmd('base','先标定裸机','primary'))+
    (last?`<div class="accentbox"><b>${valid?esc(statusText[last.status]):'这组读数已过期'}</b><p>${stream?'连续输入 · ':''}相对裸机 ${last.signal} · 最大波动 ${last.spread}</p>
     ${valid&&x?cmd('confirmScan:'+last.id,'确认穿上 '+esc(x.label),'primary'):''}
     ${valid&&stream&&last.status==='unknown'?(last.ready?cmd('enroll:'+last.id,'两次装配已核对，去登记','primary'):tip('先取下，等显示裸机，再把同一套外壳装回。')):''}
     ${valid&&last.status==='bare'&&w.wear?cmd('removeWear','确认换回小白壳','soft'):''}</div>`:'')+
    heading('已登记 · '+sen.profiles.length)+
    (sen.profiles.length?sen.profiles.map(q=>`<div class="row statline"><div><b>${esc(q.label)}</b><small> · ${esc(u.catalog.models.find(m=>m.id===q.model)?.title)}</small></div>${btn('dropMag:'+q.id,'delete','删除登记')}</div>`).join(''):tip('重复安装两次，确认信号可复现后再登记。'))]
  }
  case 'enroll':return ['登记刚才的外壳',form('enroll',tip('已收到两次稳定的装配读数，中间检测到了裸机。请核对实际穿戴。')+
    field('外壳',choice('model',Object.fromEntries(u.catalog.models.map(x=>[x.id,x.title])),m.id))+
    field('给这件衣服起个名字',input('label',m.title,'',28,'required'))+yes('confirm','确认登记并穿上',false),'登记并穿上')]
  case 'base':return ['裸机标定',form('base',packetGuide()+field('这台设备',input('device','','我的 S17',40,'required'))+
    field('分辨率',`<input name="resolution" type="number" step="any" min=".000001" required placeholder="按实际传感器填写">`,'采样和分辨率需使用相同单位。')+
    sample('samples','裸机读数'),'保存基线',u.lab?cmd('fake:base','填模拟数据','outline'):'')]
  case 'bind':return ['登记新壳',form('bind',packetGuide()+field('外壳',choice('model',Object.fromEntries(u.catalog.models.map(x=>[x.id,x.title])),m.id))+
    field('给这件衣服起个名字',input('label',m.title,'',28,'required'))+sample('samples','第一次装好，待稳定后采集')+sample('repeat','取下重装，再采一组')+yes('confirm','确认登记并穿上',false,'只登记这台设备的读数。'),
    '确认登记',u.lab?cmd('fake:bind','填模拟数据','outline'):'')]
  case 'detect':return ['采集识别',form('detect',packetGuide()+sample('samples','当前已稳定的读数'),'识别',u.lab?cmd('fake:detect','填模拟数据','outline'):'')]
  case 'snapshots':return ['实验存档',form('saveSlot',field('存档名',input('label','第 '+(w.totals.days+1)+' 天 · '+clock(s.at,d),'',32,'required')),'存一份')+
    tip('最多保留 12 份。恢复前会先备份当前副本，不影响日常存档。')+
    u.checkpoints.map(x=>`<div class="row statline"><div><b>${esc(x.label)}</b><small> · ${stamp(x.at,d)}</small></div>${cmd('restore:'+x.id,'恢复','soft')}</div>`).join('')+cmd('clearLab','清空副本和实验快照','textbtn')]
  case 'clearLab':return ['清空所有实验数据？',tip('仅删除实验副本和它的快照。这个操作不能恢复。')+cmd('clearLabYes','全部清空','danger')]
  case 'fork':return ['复制日常世界？',tip('先备份当前副本。只带上伙伴的生活经历，私人便笺正文、工具记录和磁场标定都留在日常。')+cmd('forkYes','复制到实验副本','primary')]
  case 'resetLab':return ['新实验',form('resetLab',field('地区',choice('art',Object.fromEntries(Object.entries(defs.presets).map(([k,x])=>[k,x.name])),Object.keys(defs.presets).find(k=>defs.presets[k].name===q.name)??q.art))+
    field('起点编号',input('seed',w.seed,'随便写一个稳定的名字',64,'required'),'相同编号和地区会重现相同选择。更改编号可遇到不同的开局。')+tip('会先保存当前实验。起始日期为 4 月 7 日 09:00。'),'从第一天开始',cmd('example','打开十二天样本','outline'))+heading('回信里的旧衣服')+tip('从十二天样本接着过。假定每次许愿都选了试穿，直到一封回信让它想起旧衣服。只替换实验副本，自动保留当前进度。')+cmd('wardrobeExample','打开旧衣服样本','outline')]
  case 'advance':return ['快进一段时间',form('advance',field('分钟',numbox('minutes',60,1,527040)),'快进')]
  case 'traits':return ['动机与偏好',form('traits',tip('调高一种倾向只会改变选择权重。时间、地点和资源的限制始终有效。')+
    Object.entries({craft:'想把手艺练好',curious:'想弄清新事物',care:'在意朋友的约定',energy:'愿意留力气休息'}).map(([k,v])=>field(v,numbox(k,w.traits[k],0,100))).join(''),'应用到未来')]
  case 'editWorld':{
    const f=u.regionDraft||q
    return ['设计一个地区',`<div class="wrap">${cmd('randomRegion','随机生成地区','soft')}${cmd('uploadRegion','导入 JSON','outline')}</div>`+
      form('profile',
      (f.activities?.length?tip('这里会保留原有的 '+f.activities.length+' 项活动。需要修改活动细节时，请编辑并导入地区文件。'):'')+
      field('地区名',input('name',f.name,'',14,'required'))+
      `<div class="formcols">${field('画面',choice('art',{harbor:'海湾',orbit:'星空',garden:'果园'},f.art))}${field('采集规则',choice('rule',{tide:'潮汐',signal:'信号窗口',bloom:'露珠凝结'},f.rule))}</div>`+
      `<div class="formcols">${Object.entries({home:'家',shop:'工坊',field:'采集点',mail:'会面点',material:'材料',machine:'公用工具',paper:'交换物'}).map(([k,n])=>field(n,input(k,f[k],'',14,'required'))).join('')}</div>`+
      `<div class="formcols">${f.locals.map((name,i)=>field('居民 '+(i+1),input('name'+i,name,'',10,'required'))+field('职业',input('job'+i,f.jobs[i],'',10,'required'))).join('')}</div>`+
      `<div class="formcols">${Object.entries({open:['开门',6,14],close:['关门',10,22],slots:['工位数',1,3],need:['每件所需材料',1,4],fresh:['保鲜小时，0 为不限',0,72],rain:['下雨概率 %',0,80],period:['潮汐或信号周期',3,10],width:['每段窗口小时数',1,9]}).map(([k,[name,a,b]])=>field(name,numbox(k,f[k],a,b))).join('')}</div>`+
      field('地区描述',area('note',f.note,'',3,110)),'试跑 30 天',cmd('downloadRegion','导出地区','outline'))]
  }


  case 'seeJSON':return ['交给小智的语义示例',tip('这些内容在本机按模拟语义产生，没有向外发送。')+`<pre>${esc(JSON.stringify(u.preview?.[2],null,2))}</pre>`]
  case 'study':return ['回来后从哪一步开始',tip('比较自然离开和留一句再离开。分别记录开始收尾、离开、回来、恢复动作的现实时间。不采集桌面内容。')+
    `<div class="wrap">${segment('studyMode',{plain:'直接离开',carry:'留一句再走'},u.study)}</div><div class="wrap">${Object.entries({start:'开始收尾',leave:'离开',return:'回来',continue:'恢复动作',abandon:'放弃',error:'走错一步'}).map(([k,v])=>cmd('studyRecord:'+k,v,'outline')).join('')}</div>`+
    Object.entries({plain:'直接离开',carry:'留一句'}).map(([k,v])=>{
      const m=s.measures.filter(x=>x.mode===k)
      const mean=(a,b)=>{
        const times=m.flatMap((x,i)=>x.tag===a&&m[i+1]?.tag===b?[m[i+1].stamp-x.stamp]:[])
        return times.length?(times.reduce((x,y)=>x+y,0)/times.length/1000).toFixed(1)+' 秒（'+times.length+' 次）':'尚未记录'
      }
      return heading(v)+line('收尾耗时',mean('start','leave'))+line('回来至恢复',mean('return','continue'))+line('错误或放弃',m.filter(x=>['error','abandon'].includes(x.tag)).length)
    }).join('')+cmd('exportStudy',I('download',15)+' 导出观察','soft')]
  case 'statistics':{
    const n=ctx.counts
    return ['使用回顾',line('计时到点',t.totals.focus+' 轮')+line('取回下一步',t.totals.carried+' 次')+line('曾勾选过的事项',t.totals.done+' 条')+
      heading('提醒与反馈')+line('准备过的经历',n.offered+' 条')+line('记录到的显示回执',n.displayed+' 次')+line('本机朗读结束',n.spoken+' 次')+line('明确回应',n.answered+' 次')+line('过期未补播',n.expired+' 次')+
      tip('准备短句、显示和播放是不同动作。程序不会把播放当成你已经听见。')+
      ['A','B','C'].map(mode=>line('模式 '+mode,ctx.feedback.filter(x=>x.mode===mode).length+' 条反馈')).join('')+
      `<div class="wrap">${cmd('exportStudy','导出匿名统计','soft')}${cmd('recent','近期提醒','outline')}</div>`]
  }
  case 'recent':return ['近期提醒',ctx.delivery.filter(m=>m.timed||m.source==='demo').slice(-20).reverse().map(m=>`<article class="story"><small>${stamp(m.at,d)} · ${m.late?'过期':m.ack?'已收起':m.source==='mcp'?'已提供上下文':'本机'}</small><p>${esc(m.text)}</p>${m.fact?cmd('source:'+m.id,'看出处','textbtn'):''}${cmd('rate:'+m.id,'留反馈','textbtn')}</article>`).join('')||blank('还没有提醒')]
  case 'rate':return ['刚才的提醒怎么样？',`<div class="wrap">${Object.entries({nice:'喜欢',clear:'说清楚了',interrupt:'有点打扰',wrong:'说错了',repeat:'重复了',quiet:'安静两小时'}).map(([k,v])=>cmd('rateYes:'+id+':'+k,v,'outline')).join('')}</div>`]
  case 'localData':return ['本机数据',tip('正式和实验使用本机独立存档。导出包含私人内容的文件时请妥善保管。')+
    `<div class="wrap">${cmd('exportWorld','导出公开生活手记','soft')}${cmd('exportPrivate','导出私人日常数据','outline')}</div>`+
    tip('可以在各列表逐条删除。存档保存在项目 data 文件夹中，没有云同步。')]
  case 'about':return ['同桌与小智',tip('本地日常和生活引擎可独立使用。需要小智时，在设置里打开查询权限，再用项目 examples 中的 stdio 配置接到自己的桥接。')+
    subtext('设备发来的语义 → 取一条允许分享的事实 → 小智组织短句。')+tip('设备工具继续归原设备。这里不会代替设备设闹钟、唤醒、上传私事或自动打印。语义预演可在实验副本查看。')+
    `<a href="#lab" class="textbtn">去实验室 ${I('next',15)}</a>`]
  default:return ['同桌',tip('这个操作暂不可用，请刷新后再试。')]
 }
}
