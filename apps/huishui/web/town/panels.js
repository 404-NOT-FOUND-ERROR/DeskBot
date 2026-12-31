import {s,w,D,lab,$,$$,I,e,hm,md,sprite,title,look,stamp,place,empty,btn,ico,pill,kind,tag,tab,field,link,sign,shortTime,inTicks,item,cue,query,option,residents,means,openDialog,close,toast,dif,request,avatars,where} from './ui.js'
import {laterLink} from '../port/serials.js'
import {treasureIcon} from './room.js'
import {needsBlock} from './atlas.js'
import {optionsFor} from './letters.js'
export function roster(){
  openDialog('今天的街坊',`${w().circle?`<div class="openKin">${btn('port:circle','街坊关系簿','network','btn primary')}${laterLink()}${link('port:outings','郊游手记','path')}${link('port:socialTab:changes','最近的变化','heart')}</div>`:''}<div class="roster">${w().people.map(p=>`<button data-a="person:${p.id}" class="resident">${sprite(p.id,60)}
    <span><b>${e(title(p.id))}</b><small>${e(p.id?D().cast[p.id].job:look().name)}</small><small>${e(place(p.place))} · ${e(kind(p.action))}</small></span>
    ${I('right',16)}</button>`).join('')}</div>`,'roomy')
}
export function thinking(i){
  const p=w().people[i],c=D().cast[i]
  const chosen=p.options[0],top=p.needs[0],q=p.project
  const groups=D().tiers.map((g,h)=>`<div title="${e(g.desc)}"><strong>${e(g.name)}</strong><small>${e(g.keys.map(k=>D().needs[k]).join('与'))}</small><b>${Math.min(...g.keys.map(k=>p.n[k]))}</b></div>`).join('')
  openDialog(title(i)+'刚才怎么想',`<div class="stack">
    <div class="postIntro">${sprite(i,86)}<div><h3>${e(p.doing)}</h3><p>${e(p.why)}</p><small>${e(c.persona)}</small></div></div>
    <div class="tierRows">${groups}</div><p class="dim">越低越需要照顾。温饱看饱腹和精力中较低的一项，眼下最挂心的是${D().needs[top.k]}。</p>
    <div><div class="linehead"><h3>刚才考虑过的选择</h3>${tag('优先分')}</div>
    <div class="planList">${p.options.map((o,k)=>`<div><i class="num">${k+1}</i><span><b>${e(o.title)} ${k===0?tag('先选了它'):''}</b><small>${e(o.why)}</small></span><strong>${o.value}</strong></div>`).join('')||empty('等到第一个半小时，它就开始安排了。','clock')}</div>
    <p class="dim">按当时的需要、性格、开门时间和约定一起比较。排在最前面的计划也可能因排队或同伴失约而改变。</p></div>
    ${q?`<div class="panelHint"><h3>手里的${e(D().recipes[q.key].name)}</h3><p>${e(q.origin)}${q.wait?'已经等了 '+q.wait+' 轮。':''}</p>${link('event:'+q.first,'回到起稿那一刻')}</div>`:''}
    ${!i&&w().keepsake?`<div class="panelHint"><div class="linehead"><b>${e(D().luggage[w().keepsake].name)}</b>${link('event:1','刚搬来那天')}</div><p>${e(D().luggage[w().keepsake].story)}</p></div>`:''}
    <div><div class="linehead"><h3>专长和心愿</h3>${link('study:'+i,'手艺手记')}</div><p>${e(c.aim)}</p><div class="goods">${D().fields.map(f=>pill(field(f)+' '+p.study.form[f].skill)).join('')}</div></div>
    <div class="actions">${btn('stories:'+i,'看看这一段经历','movie','btn primary')}${btn('chat:'+i,'听它自己说','chat','btn lineButton')}</div>
  </div>`,'thinking')
}
export function materials(){
  const w0=w(),list=Object.values(D().items)
  openDialog('镇上的 48 种物资',`<div class="stack"><p>原料货架每天清晨补货。生鲜买回来开始计时，转手不延长保鲜期。每份成品要用掉配方里列出的原料。</p>
    <div class="materialGrid">${Object.keys(D().places).filter(k=>!D().places[k].rural).map(k=>{
      const its=list.filter(a=>a.kind==='raw'&&a.source===k)
      if(!its.length)return ''
      return `<section><div class="linehead"><b>${e(place(k))}</b>${tag(w0.stations[k].why)}</div>${its.map(t=>`<div><span>${e(t.name)} <small>${t.price} 贝币${t.life?' · '+t.life+' 小时':''}</small></span><b>× ${w0.stock[t.id]}</b></div>`).join('')}</section>`
    }).join('')}</div><div><h3>手艺配方</h3>
    <div class="recipeGrid">${Object.values(D().recipes).map(r=>`<div>${treasureIcon(r.id)}<b>${e(r.name)} <small>${r.price} 贝币</small></b><small>${e(r.inputs.map(k=>D().items[k].name).join('、'))}</small><small>${e(place(r.place))}${r.life?' · '+r.life+' 小时':''}</small></div>`).join('')}</div></div>
    </div>`,'roomy')
}
export function board(){
  const t=w().community
  openDialog('镇上公告栏',`<div class="stack">${w().markets?btn('market','小满的周末摊位'.replace('小满',w().name),'flag','btn lineButton'):''}
    <section class="panelHint"><div class="linehead"><h3>${e(t.name)}</h3>${tag(t.done?'已开张':t.helpers.length+'/'+t.target)}</div>
    <p>${e(t.prize)}。${e(t.goal)}。${t.done?e(place(t.place))+'多开了一个工位。':'需要八位街坊参加。'}</p>
    <div class="linehead">${avatars(t.helpers,36)}<small>到 ${e(stamp(inTicks(t.until)))} 结束</small></div>${link('event:'+(t.last||t.eid),'看看怎么开始的')}</section>
    <div><h3>邮局里的委托</h3>${w().orders.map(x=>`<button class="order" data-a="event:${x.start||x.id}">${sprite(x.from,46)}
      <span><b>${e(title(x.from))}需要${e(D().items[x.key].name)}</b><small>${e(x.text)}</small><small>${x.pledge} 贝币 · ${stamp(inTicks(x.expiry))} 前 · ${x.claim!=null?e(title(x.claim))+'接下了':'还没人接'}</small></span>${I('right')}</button>`).join('')||empty('这会儿没有未交付的委托。')}</div>
    <div><h3>还没到点的约定</h3>${w().promises.map(x=>`<button class="order" data-a="event:${x.id}">${avatars([x.a,x.b],34)}<span><b>${e(title(x.a)+'和'+title(x.b))} · ${hm(x.at)}</b>
     <small>${e(place(x.place))} · ${e(x.verb)}</small></span>${I('right')}</button>`).join('')||empty('大家这会儿各有安排。','clock')}</div>
    ${btn('materials','看物资和配方','bag','btn lineButton')}</div>`)
}
export function modeDialog(){
  openDialog('选择要去的小镇',`<div class="stack">
    <p>两份生活各自保存。你随时可以回来，之前的经历都还在。</p>
    ${[['lab','演练镇','flask','从第 11 天的样本开始。能快进、存档、回到清晨试试别的选择。'],['live','日常镇','clock','从今天搬来。和本机时间一起走，离线时间会在下次打开时补足。']].map(([k,t,i,txt])=>`<button class="modeBox ${s.slot===k?'highlighted':''}" data-a="modeSet:${k}">${I(i,28)}<span><b>${t}</b><p>${txt}</p></span>${I(k===s.slot?'check':'right')}</button>`).join('')}
    </div>`,'compactDialog')
}
export function bookmarks(){
  const labels={user:'我的存档',auto:'自动留存',dawn:'清晨'}
  openDialog('存档与清晨回溯',`<div class="stack">
    <form id="bookmark" class="markBox"><input name="label" maxlength="32" placeholder="第 ${w().day} 天 · ${hm()}"><button class="btn primary">${I('bookmark',16)}存下此刻</button></form>
    <div class="linehead monthAccess">${link('month','翻生活月历','bookmark')}${link('monthCover','体验三十天样本','play')}</div>
    <p class="dim">恢复时自动保留当前世界。保留最近 12 个手动存档、4 次切换备份和 6 个清晨。</p>
    ${Object.entries(labels).map(([k,t])=>{
      const list=s.data.marks.filter(q=>q.kind===k)
      return list.length?`<section><h3>${t}</h3>${list.map(x=>`<div class="savedRow"><div class="grow"><b>${e(x.label)}</b><small>${stamp(x.at)}</small></div>${btn('counter:'+x.id,'比较','','link')+btn('restore:'+x.id,'回到这里','back','btn')}${k!=='dawn'?ico('unmark:'+x.id,'删除这个存档','close','',15):''}</div>`).join('')}</section>`:''
    }).join('')}
    <div class="actions">${btn('newBook','从第一天开始','star','btn lineButton')}${btn('sample','重看演练样本','redo','btn lineButton')}</div>
  </div>`)
}
export function createDialog(){
  openDialog('从搬家第一天开始',`<form id="newBook" class="stack"><p>现在的镇子会留一份自动备份。用相同的起点和相同的选择，能重现相同的一段生活。</p>
    <label class="formBlock">伙伴的名字<input name="name" required maxlength="12" value="${e(w().name)}"></label>
    <label class="formBlock">给这次相遇一个名字<input name="seed" required maxlength="36" value="${e(w().seed)}"><small>换一个词，起始关系和天气也会随之改变。</small></label>
    <label class="formBlock">行李里带了什么<select name="carry"><option value="auto">让这次相遇来决定</option>${D().fields.map(k=>option(k,D().luggage[k].name,'auto')).join('')}</select><small>影响初始手艺和第一次摆摊，往后想学什么由它自己决定。</small></label>
    ${regions()}<button class="btn primary">搬进小镇</button></form>`,'compactDialog')
}
function regions(){
  return `<fieldset><legend>生活规则</legend><div class="radioPack">${D().districts.map(x=>`<label><input type="radio" name="region" value="${x.id}" ${w().region===x.id?'checked':''}><span><b>${e(x.name)} · ${e(x.rule)}</b><small>${e(x.text)}</small></span></label>`).join('')}</div></fieldset>`
}
export function settings(){
  const prefs=w().prefs,cloud=s.data.cloud
  openDialog('小镇设置',`<div class="stack">
    <div class="linehead">${pill(lab()?'演练镇 · 本地存档':'日常镇 · 跟随本机时间',lab()?'flask':'clock')}${link('mode','切换小镇')}</div>
    ${lab()?`<div class="linehead"><b>${e(where().name)} · ${w().policy?'自定义地区':'内置地区'}</b>${link('workshop','地区工坊','pen')}</div>`:''}
    <form id="settings" class="stack">
      <label class="formRow"><b>怎么称呼它</b><input name="name" value="${e(w().name)}" maxlength="12" required></label>
      <label class="checkLine"><input type="checkbox" name="reduce" ${s.muting?'checked':''}>减少地图动效</label>
      ${lab()?(w().policy?'<small>当前用的是自定义规则，可以在地区工坊切回内置地区。</small>':regions()):`<section class="consent"><div class="linehead"><h3>窗外的天</h3>${link('weatherDialog',s.data.weather?.enabled?'管理同步':'跟随城市天气')}</div><h3>把小镇带到工具回复里</h3>
        <label class="checkLine"><input type="checkbox" name="lifeTools" ${prefs.lifeTools?'checked':''}>把小镇手记带到同桌，关联计时结束和闹钟</label>
        <p>同桌会显示小镇近况。计时结束偶尔聊一句，点开可以回看后来。只送入分钟数和到点信号，任务名称、备忘正文和聊天记录留在原处。</p>
        <label class="checkLine"><input type="checkbox" name="share" ${prefs.share?'checked':''}>允许小智索取日常镇的简短近况</label>
        <p>还需在同桌的设置里启用 MCP 和生活经历。实际设备是否播报由小智决定。</p></section>`}
      <button class="btn primary">保存设置</button>
    </form>
    <div class="panelHint"><div class="linehead"><b>DeepSeek</b>${tag(cloud.ready?'可按次选择':'未配置密钥',cloud.ready?'':'warm')}</div>
      <p>${cloud.ready?'只在你选择的那一条对话调用 '+e(cloud.model)+'。':'现在根据小镇记录在本机回答。配置后可以按次启用自由对话。'}小镇的时间和规则都在本机运行。</p>
      ${link('cloudSettings',cloud.ready?'管理连接':'配置临时密钥')}</div>
    <div class="quickLinks">${btn('desk:focus','桌边试演','play','btn primary')+btn('hooks','工具回复预览','chat','btn lineButton')+btn('mailbox','信箱记录','mail','btn lineButton')+btn('materials','物资表','bag','btn lineButton')}
     <a class="btn lineButton" href="/" target="_blank" rel="noopener">${I('home')}同桌工具台</a></div>
    <p class="dim">本机时间区 UTC${w().tz>=0?'+':''}${w().tz/60} · 回放至少保留最近 45 天。演练镇不会改动真实待办或设备。</p></div>`)
}
export function cloudSettings(){
  const c=s.data.cloud
  openDialog('和 DeepSeek 一起想一想',`<div class="stack">
    <div class="panelHint"><div class="linehead"><b>${c.ready?e(c.model):'本机回应'}</b>${tag({none:'未配置',session:'临时密钥',environment:'服务端配置'}[c.source])}</div>
    <p>${c.ready?'聊天时单独勾选，发送一条调用一次。生活中的思考单独控制。':'不填也能看小镇、收信、改变造型和回放往事。'}</p></div>
    <form class="stack" autocomplete="off" id="keyEntry">
      <label class="formBlock">DeepSeek API Key<input type="password" maxlength="256" minlength="12" name="secret" spellcheck="false" autocomplete="off" required placeholder="只在本机页面输入密钥"></label>
      <label class="formBlock">对话模型<select name="model">${option('deepseek-flash','DeepSeek Flash',c.model)}${option('deepseek-v4-pro','DeepSeek V4 Pro',c.model)}</select></label>
      <p class="dim">密钥临时存放在本机服务内存中，两个小镇共用。关闭网页后服务仍可能在运行。可以在这里清除，或退出服务。小镇不会写入文件、存档或浏览器存储。</p>
      <button class="btn primary">${c.source==='session'?'替换':'使用'}临时密钥</button>
    </form>
    ${c.source==='session'?btn('forgetKey','清除临时密钥','trash','btn lineButton'):''}
    <section class="panelHint"><div class="linehead"><b>日常镇 · 自主思考</b>${tag(c.auto?'每天最多一次':'默认关闭')}</div>
      <p>只从有来历的选项里挑一个，可能改变下次做什么。会带上近期对返工和分享的态度，草稿和页边的话留在本机。服务退出后自动关闭。每次请求可能付费。</p>
      ${c.report?'<p>'+e(c.report)+'</p>':''}
      <div class="actions">${link('port:wonder','先看候选和发送内容')}${c.ready?btn('autoDream:'+(c.auto?'off':'on'),c.auto?'停止自动思考':'允许每天一次','stars','btn lineButton'):''}</div></section>
    <small>启用的对话会发送当前问题、角色近况和最多五条相关经历，可能产生 API 费用。模型不能自行执行工具或写入事实。问摊名时由本机直接回答。</small>
    <div class="actions">${link('settings','回到设置')}${c.ready?link('chat:0','去聊一句'):''}</div>
  </div>`,'compactDialog')
}
export async function hooks(){
  const data=await query('hooks')
  openDialog('工具回复预览',`<div class="stack">
    <div class="postIntro">${sprite(0,83)}<div><h3>${e(look().name)}</h3><p>${e(data.voice)}</p></div></div>
    <small>先交付工具结果，再看是否适合多说半句。以下是预览，不会触发设备。</small>
    ${btn('desk:focus','试一遍六种桌边互动','play','btn primary')}
    <div class="hooks">${data.samples.map(x=>`<p><b>${e(x.required)}</b><span>${e(x.tail)}</span></p>`).join('')}</div>
    <div><h3>这一天，能讲给你听的</h3><p class="dim">从近 24 小时里选最多三件。主动插话还要服从安静时段和次数限制。</p>
    ${data.selected.map(x=>`<button class="order" data-a="event:${x.id}"><span><b>${e(x.line)}</b><small>${stamp(x.at)} · ${e(x.title)}</small></span>${I('right')}</button>`).join('')||empty('还没有值得捎上的故事。','chat')}</div>
    </div>`,'compactDialog')
}
export function bondInfo(){
  openDialog('关系会怎么变',`<div class="stack prose"><h3>每两位街坊都有自己的来往</h3><p>一次按时赴约会增加信任，失约会让人失望。抢同一个工位也会有摩擦，之后可以通过帮忙和解。关系从 −100 到 +100，亲近后普通闲聊的变化会更小。长时间不见，关系慢慢回到中间。</p><p>分数会影响下次邀请、买卖和接单的选择。图上的数字表示与正中间这位居民的关系。点另一位看两人往来，或改用它作为中心。</p><p>绿色连线越深越亲近，橘色虚线代表分歧。全镇视图也能点两位邻居之间的连线。</p></div>`,'compactDialog')
}
