import {visitEnd} from './omens.js'
import {ideaOf} from './handmarks.js'
import {threads} from './pegs.js'
import {s,w,D,lab,I,e,$,$$,btn,link,title,place,hm,stamp,close,openDialog,request,query,toast,residents} from '../town/ui.js'
import {anEntry} from './survey.js'
import {rewind} from './rewind.js'
import {streams,objects,skies,sources,storedLetter,tagName,statusName,safety} from './omens.js'
import {readReel,programme,fromReceipt} from './storyrecord.js'
const short=d=>d.owner!==undefined?'桌边':d.src==='preview'?'样本':streams[d.cat][0]
const shot={whale:'whale',mail:'whale',bottle:'jelly',train:'flock',owl:'chime',ferry:'crab',leaf:'kite',flake:'skate',chute:'kite',dew:'fawn',lantern:'conch',chimney:'caravan'}
const artwork=(k,tag='')=>`<img ${tag} src="/art/field/${shot[k]||'whale'}.webp" alt="">`
const find=id=>storedLetter(w(),id)
const writing=d=>d.route.at(-1)
const show=(body)=>openDialog('天外来物',body,'inletPage')
const by=a=>e(title(a))
const call=(key,t,i='right')=>btn('port:'+key,t,i,'btn primary')
const name=d=>objects[d.k].item
const made=d=>objects[d.k].work
const work=d=>d.state==='made'?made(d):name(d)
const note=d=>d.state==='made'?by(d.holder)+'用'+name(d)+'做成了'+made(d):
  d.state==='shared'?by(d.find.who)+'把'+name(d)+'交给了'+by(d.holder):
  d.state==='gone'?name(d)+(d.find?'已经收起':'已经离开'):d.state==='kept'?by(d.holder)+'拾到了'+name(d):
  d.owner!==undefined?'一件留给'+by(d.owner)+'的东西':skies[d.carrier][0]+'落在'+e(place(d.place))
const tag=d=>`<span class="currentTag">${short(d)} · ${d.day===w().day?hm(d.at):stamp(d.at)}</span>`
const thumb=d=>`<button data-a="port:relic:${d.id}" class="inletTile">${artwork(d.carrier)}<span>${tag(d)}<b>${note(d)}</b><small>${e(place(writing(d).place))}　·　${statusName[d.state]}</small></span>${I('right',16)}</button>`
const heading=(focus='today')=>`<div class="inletNav">${[['today','今天'],['logs','流转簿'],['lab',lab()?'折一条消息':'捎句话'],['sources','接收设置']].map(([k,v])=>`<button data-a="port:inbox:${k}" aria-pressed="${k===focus}">${v}</button>`).join('')}</div>`
const inbox=(k='today')=>{
 if(k==='sources')return settings()
 if(k==='lab')return fold()
 const box=w().tidings,records=(box?.recent||[]).slice().reverse()
 if(k==='logs'){
  show(heading(k)+`<div class="inletHeader"><b>最近 ${records.length} 件</b><button id="reelLoad" type="button" class="link">${I('movie',15)} 读入场记</button><input type="file" hidden id="reelData" accept=".json,application/json">${rewind()}</div>
   <div class="inletGrid">${records.map(thumb).join('')||'<p>还没有东西落下。有人真的经过，才可能把它带回家。</p>'}</div>`)
  const file=$('#reelData')
  $('#reelLoad').onclick=()=>file.click()
  file.onchange=async()=>{
    const one=file.files[0];file.value=''
    if(!one)return
    try{
      if(one.size>12288)throw Error()
      const replay=readReel(JSON.parse(await one.text()),D().places)
      if(file.isConnected)await showReel(replay)
    }catch{toast('请选择流转簿导出的场记 JSON。')}
  }
  return
 }
 const first=records.find(t=>t.state==='waiting')||records.find(d=>d.state==='made')||records[0]
 const lim=box?.limit??10,sky=s.data.clouds?.chart
 const recent=records.filter(v=>v!==first).slice(0,6)
 const lead=first?note(first):'鲸背上，有间小邮局'
 const line=first?objects[first.k].text:'云鲸经过，会捎来远方的变化。它可能落进一个人的院子，也可能被另一个人捡走。'
 const tell=sky?.festival||sky?.term||sky?.moon
 const remain=box?.count??0
 show(heading()+`<div class="inletBanner">
    <div><small>${e(w().date)}　/　${e(tell)}　/　${e(D().skyNames[w().sky])}</small>
    <h3>${lead}</h3><p>${line}</p>${lab()&&w().edition!==4?link('startLife','从这一天开始，让旧镇继续长出新的愿望','bookmark'):''}
    <div class="inletBtns">${first?call('relic:'+first.id,'看去向','path'):lab()?call('fold:snow','试一场落雪','stars'):call('inbox:sources','选择来源','gear')}
    ${first?link('port:parcelView:'+first.id+'.0','看它怎么来','movie'):link('port:trial:whale','看云鲸','play')}</div></div>
    ${artwork(first?.carrier||'whale')}</div>
    <div class="inletBudget"><div><b>今天全镇收到 ${remain} 件</b> <span>${lim?'上限 '+lim+' 件':'已暂停外界来物'}</span></div>
    <div class="measure" aria-label="已收到 ${remain} 件">${Array.from({length:10},(_,i)=>`<i class="${i<remain?'full':i>=lim?'no':''}"></i>`).join('')}</div></div>
    <div class="inletHeader"><small>桌边捎话 ${box?.personal||0} 次，单独计算。${lab()?'演练镇不读取在线消息。':s.data.news?.keys?.length?'公共来源已开启。':'公共来源未打开。'}</small>
    ${link('port:sill','窗边手记','bookmark')}
    ${link('port:station','海天观测室','wind')}
    ${lab()?btn('port:awaitCurrent:0','演练到下一件','next'):link('port:inbox:sources','看看来源','gear')}</div>
    <a href="/shore.html?slot=${s.slot}#post/6" target="_blank" rel="noopener" class="cinemaLink postalLink">${I('movie',21)}<span><b>鲸背邮局的一天</b><small>同一天，试着让全镇收 3 件、6 件或 10 件。只看回放，不改设置。</small></span>${I('right',16)}</a>
    ${recent.length?`<div class="inletGrid">${recent.map(thumb).join('')}</div>`:''}
    ${s.data.clouds?.candidates?.length?`<details class="currentWhy"><summary>为什么先捎这件？</summary><p>先看稀有度和新鲜程度，今天见过的主题就跳过。两次自动投递至少隔一个半小时。以下是现在的候选，还不一定会来。</p>${s.data.clouds.candidates.map(d=>`<p><b>${objects[d.k].item}</b>　${tagName(d)} · ${d.why}</p>`).join('')}</details>`:''}
    <div class="inletBtns">${rewind()}${link('port:events','旷野奇遇','stars')}${link('port:nightDesk','屋顶夜邮','moon')}</div>`)
}
const textStage=(q,t)=>q.kind==='waiting'?qText(t):q.kind==='kept'?by(q.who)+'把'+name(t)+'收进口袋':q.kind==='shared'?by(t.find.who)+'递给了'+by(q.who):q.kind==='made'?by(q.who)+'做成了'+made(t):visitEnd(t)
function qText(d){return d.owner!==undefined?'捎给'+by(d.owner)+'的'+name(d):skies[d.carrier][0]+' · '+name(d)}
function details(t){
 if(!t)return inbox('logs')
 const q=objects[t.k],next=t.state!=='made'&&t.state!=='gone'
 const bank=t.links?.findLast(v=>v.lot&&(w().estates?.lands[v.lot]||w().estates?.beds?.[v.lot]))
 show(`<div class="inletHeader">${link('port:inbox:logs','回流转簿','left')}${tag(t)}</div>
    <div class="inletBanner inside"><div><small>${tagName(t)}　/　${t.archived?'墙上的旧信':e(t.label)}</small><h3>${name(t)}</h3><p>${q.text}</p>
    <div class="inletBtns">${call('parcelView:'+t.id+'.0','看第一幕','play')}${link('port:reel:'+t.id,'发条小剧场','movie')}${t.use?link('event:'+t.use.id,'影响了下一件作品','shelf'):''}</div></div>
    ${artwork(t.carrier)}</div>
    ${t.ridge?`<div class="inletHouses"><b>邮路拐了一个弯</b><p>原本该去${e(place(t.ridge.via))}。${e(skies[t.carrier][0])}认出${e(title(0))}和${e(title(t.ridge.who))}试过的${e(ideaOf(t.ridge).feature)}，把它带到了月牙巷。</p>
    ${w().hands?.ridges?.some(r=>r.id===t.ridge.id)?link('port:pastRoof:'+t.ridge.id,'看当时的屋顶','wind'):''}
    ${threads(w()).some(r=>r.id===t.ridge.id)?link('port:sill:returned.'+t.ridge.id,'看图案的来历','bookmark'):''}</div>`:''}
    <ol class="parcelSteps">${t.route.map((r,i)=>`<li><small>第 ${r.day} 天　${hm(r.at)}　·　${e(place(r.place))}</small><strong>${textStage(r,t)}</strong>
      <div>${r.kind!=='gone'?link('port:parcelView:'+t.id+'.'+i,'看这一幕','movie'):''}
      ${r.who!==undefined?link('askEvent:'+r.id+':'+r.who,'问问'+title(r.who),'chat'):link('event:'+r.id,'当天记录','shelf')}</div></li>`).join('')}</ol>
    ${t.links?.length?'<div class="inletHouses"><b>后来，岸边也变了</b>'+(bank?link('port:shoreThread:'+bank.lot,'连起来看','movie'):'')+t.links.map(row=>link(anEntry(w(),row.id)?'port:pageLot:'+row.id:'event:'+row.id,row.title,'home')).join('')+'</div>':''}
    <p class="inletHint">${t.archived?'这件来物已经收进筑屋记，不会再投递。':e(t.reason)}${next?t.state==='waiting'&&t.pickBy?'要在 '+stamp(t.at+(t.pickBy-t.tick)*1800000)+' 前等到腾得出手的路人。':'还要看谁有空、手边有没有合适的活。':''}</p>
    <div class="inletBtns">${lab()&&next?call('awaitCurrent:'+t.id,'留档并看看后来','next'):''}
     ${t.holder!==undefined?link('port:follow:'+t.holder,'去找'+title(t.holder),'focus'):link('port:site:'+t.place,'去落点看看','map')}${rewind()}</div>`)
}
const examples=[['snow','雪扣','一团雪里滚出一颗扣子'],['voyage','远行','外海有一艘新船启航'],['discover','星光','望远镜有了新的发现'],['truce','商量','两个地方刚达成协议'],['river','改道','水面浮出一条沙脊'],['magnet','磁针','远处的罗盘偏了一点'],['squall','大风','风卷走了幌子'],['frog','厨房','小青蛙想学做饭'],['swell','长浪','远洋浮标连续记下几阵长浪'],['stillSea','静海','远处的浪一阵比一阵低'],['sunBraid','太阳风','高空的粒子风加快了']]
function fold(choose,voice=false){
 const q=objects[choose]
 const personal=!lab()||voice
 const who=Number($('#inletWho')?.value||0)
 show(heading('lab')+`<div class="inletFold">
    <h3>${personal?'把一小段想法捎进来':'试着把一件事折进镇里'}</h3>
    <p>${personal?'选一个收信人。捎话独立于全镇的十条外来消息。':'写一句消息，先看看镇里能听懂什么。严重伤亡、暴力和解释不了的内容会被放下。'}
    只在本机提取主题。${safety}</p>
    ${personal?`<label class="inletHeader">想捎给谁<select id="inletWho">${residents(who)}</select></label>`:''}
    <div class="inletLine"><input id="inletText" maxlength="240" autocomplete="off" aria-label="想折进小镇的一句话" placeholder="${personal?'我想在食堂边当一只青蛙':'两座城市签下了合作协议'}">
    ${btn('port:translate:'+(personal?'voice':'sample'),'先看看','pen')}</div>
    ${!personal?`<div class="foldSet">${examples.map(([k,label,tip])=>`<button title="${tip}" aria-pressed="${k===choose}" data-a="port:fold:${k}">${label}</button>`).join('')}</div>`:''}
    </div>
    ${q?`<div class="inletBanner"><div><small>镇里听见的事　·　${skies[q.by[0]][0]}</small><h3>${q.item}</h3><p>${q.text}</p><div class="inletBtns">
    ${!personal&&['swell','stillSea','sunBraid'].includes(choose)?link('port:station:'+choose,'先做离线推演','wind'):''}${call(personal?'giveSpark:'+choose:'plantRelic:'+choose,personal?'把这份灵感捎给它':'留档并投递','mail')}</div></div>${artwork(q.by[0])}</div>
    <small class="inletHint">${personal?'同一个人刚收过相似的灵感，或者前一件还没拆，会先留点空。':'手动试投会占用一个外界名额。落下后等路过的街坊发现，有些东西可能随风离开。'}</small>`:''}
    <div class="inletBtns">${lab()?link(personal?'port:inbox:lab':'port:whisper',personal?'试折外界的消息':'也试试桌边捎话','chat'):link('port:inbox:sources','接外界消息','gear')}${rewind()}</div>`)
}
function settings(){
 const ds=s.data.news||{},wx=s.data.weather||{},box=w().tidings,lim=box?.limit??10
 const shanghai=wx.enabled&&wx.label==='上海 · 中国'
 show(heading('sources')+`<div class="receiveRules">
   <div class="inletHeader"><h3>给镇上留一点安静</h3><label>每天最多 <select id="inletMax">${[10,9,8,7,6,5,4,3,2,1,0].map(n=>`<option ${lim===n?'selected':''} value="${n}">${n||'暂停'}</option>`).join('')}</select> 件</label></div>
   <label><input id="inletChat" type="checkbox" ${box?.owner?'checked':''}> 我在小镇对话框里手写的消息，可以留下一件灵感</label>
   <p>时间随${lab()?'演练日历':'本机'}走。${lab()?'这里不会联网。':'上海时间为东八区。'}节气、农历节日与月相在本机换算。聊天和主动寄信另算，自动折话默认关。调低名额会保留已收到的东西。</p>
   <div class="inletBtns">${btn('port:keepRules','保存接收规则','check')}</div></div>
   ${lab()?`<div class="inletFold"><h3>实际的天气和新闻</h3><p>演练里可以自己投一条，试试谁会捡到。左上角换到日常镇，再按 O，就能按来源打开真实天气和远方消息。</p>${link('port:inbox:lab','去折消息','pen')}　${link('mode','切换镇','clock')}</div>`:
   `<div class="receiveRules" id="receiveNet">
     <div class="inletHeader"><h3>窗外与远方</h3>${link('port:reloadSources',ds.busy||wx.loading?'正在收取 · 更新进度':'查看最新状态','right')}</div>
     <label class="cityIn"><input id="inletCity" type="checkbox" ${shanghai?'checked':''}> 上海市天气　<small>${wx.current&&shanghai?e(wx.current.celsius+'℃ · '+D().skyNames[wx.current.kind]):wx.enabled?e(wx.issue||wx.label):'未连接'}</small></label>
     <p>每小时用上海市级坐标查询一次 <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>。天色持续变化，明显转折才有来物。${link('weatherDialog','另选城市','map')}</p>
     <div id="receiveList">${Object.entries(sources).map(([k,[label]])=>{
       const g=ds.results?.[k]
       const msg=!g?.at?ds.keys?.includes(k)?'正在收取':'未开启':g.ok?g.stale?'最近没有新条目':'本次候选 '+g.approved+' / '+g.total:'暂时收不到，稍后再试'
       return `<label><input type="checkbox" data-channel="${k}" ${ds.keys?.includes(k)?'checked':''}><span>${label}<small>${msg}</small></span></label>`
     }).join('')}</div>
     <p>${link('port:allInlets','勾选全部','check')}　每三小时查看地磁，每四小时查看远洋浮标与太阳风，每五小时查看资讯。观测只取数值和时间，新闻只读标题。不会把小镇信息发给来源网站。${safety}</p>
     <label><input id="inletKeep" type="checkbox" ${box?.link?'checked':''}> 记住这些公开来源和上海天气，下次打开服务时沿用</label>
     <div class="inletBtns">${call('openInlets','同意并应用勾选的连接','check')}${btn('port:offInlets','断开天气和全部来源')}</div>
   </div>`}`)
}
export function airHUD(last,control){
 const [id,index]=String(last.focus).split('.').map(Number),d=find(id)
 if(!d)return ''
 const q=d.route[index]
 if(!q)return ''
 const b=index+1<d.route.length&&d.route[index+1].kind!=='gone'?index+1:null
 return `<button class="portFocusIn" data-a="port:relic:${id}"><span class="hlPortrait lampAvatar">${artwork(d.carrier)}</span>
   <span class="portWho"><strong>${index===0?name(d):work(d)} ${I('right',13)}</strong><small>${index+1} / ${d.route.length}　·　${textStage(q,d)}</small></span></button>`+
   (b?control('port:parcelView:'+d.id+'.'+b,'下一幕','next','solid'):control('port:relic:'+id,'看去向','shelf','solid'))
}
async function showReel(reel,origin){
  const file=!origin
  const base=$('#dialog .dlgBody')?.firstElementChild
  const [{theatre},{save}]=await Promise.all([import('./storytheatre.js'),import('./gardenstudio.js')])
  if(!base?.isConnected||!$('#dialog[open].inletPage'))return
  const actor=file?i=>i===0?'主角':D().cast[i]?.name||'街坊':title
  const {clip,lines}=programme(reel,actor,place)
  const source=file?'本地场记 · 仅放映':lab()?'演练镇 · 流转簿':'生活镇 · 流转簿'
  theatre(clip,lines,()=>file?inbox('logs'):details(find(origin.id)),()=>{
    save('Huishui-reel-'+reel.trigger+'-'+reel.route[0].day+'.json','application/json',JSON.stringify(reel,null,2)+'\n')
  },source)
}
export const inletModes=new Set('reel storyBox station inbox parcelView relic fold translate whisper keepRules openInlets offInlets allInlets reloadSources giveSpark plantRelic awaitCurrent'.split(' '))
export async function inletAction(k,v,{view,go,pause,act,refresh}){
 if(k==='station'||k==='storyBox'){
    const {station}=await import('./station.js')
    return station(view?.grounds()?.plan?.seed||'晴梨与风铃',v,null,k==='storyBox')
 }
 if(k==='inbox')return inbox(v)
 if(k==='fold'||k==='whisper')return fold(v,k==='whisper')
 if(k==='relic')return details(find(v))
 if(k==='reel'){
    const letter=find(v)
    if(!letter)return inbox('logs')
    try{await showReel(fromReceipt(letter,D().places,hm),letter)}
    catch(err){toast(err.message)}
    return
 }
 if(k==='translate'){
    const voice=v==='voice',text=$('#inletText').value
    const a=await query('fold',{text,voice})
    if(!$('#inletText')||$('#inletText').value!==text)return
    if(!a)return toast('没找到适合折进镇里的主题，试试另一件小事。')
    return fold(a.k,voice)
 }
 if(k==='keepRules'){
    await act({op:'intakePolicy',limit:+$('#inletMax').value,owner:$('#inletChat').checked})
    toast('接收规则已保存。');return settings()
 }
 if(k==='allInlets'){
    for(const node of $$('#receiveList input,#inletCity'))node.checked=true
    return
 }
 if(k==='openInlets'||k==='offInlets'||k==='reloadSources'){
    if(k!=='reloadSources'){
      await request('connect',k==='offInlets'?{op:'off',run:s.data.run}:{op:'receive',consent:true,run:s.data.run,
        keys:$$('#receiveList input:checked').map(q=>q.dataset.channel),shanghai:$('#inletCity').checked,remember:$('#inletKeep').checked})
      toast(k==='offInlets'?'已断开。接下来的事留给镇里自己。':'已应用选择。收取后可以查看状态。')
    }
    await refresh(true);return settings()
 }
 if(k==='giveSpark'){
   const data=await act({op:'entrust',k:v,consent:true,who:+$('#inletWho').value})
   const d=find(data?.result?.id)
   if(!d)toast('已经有很像的灵感，或还没拆开上一件，先让它忙一会儿。')
   return d?details(d):inbox()
 }
 if(k==='parcelView'){
    if(s.page!=='port')await go('port')
    const [id]=String(v).split('.')
    if(!find(id))return inbox()
    pause();close();return view?.command('drift',v)
 }
 if(k==='plantRelic'||k==='awaitCurrent'){
   const single=k==='plantRelic'
   if(!single&&!v)return inbox()
   if(!single&&v==='0'){
     show(heading()+`<div class="inletFold"><h3>等下一件东西落下来</h3><p>会先留档，最多等五个镇日。有些来物会被做成作品，有些会错过。其他人照常过日子。</p>${call('awaitCurrent:go','留档并等一等','bookmark')}</div>`)
     return
   }
   const data=await act(single?{op:'sampleNews',k:v,carrier:objects[v]?.by[0]}:{op:'awaitNews',id:v==='go'?0:+v})
   const d=find(data?.result?.id)
   if(!d){toast('这几天没有新的来物。');return inbox()}
   if(d.state==='gone')return details(d)
    return inletAction('parcelView',d.id+'.'+(d.route.length-1),{view,pause,go})
 }
}
