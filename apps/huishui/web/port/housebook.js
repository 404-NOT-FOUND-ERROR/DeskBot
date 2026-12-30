// The register and its on-site reader use the same saved entries. No
// alternate timeline, simulated visitors or local random events in the UI.
import {s,w,D,lab,I,e,$,btn,link,title,place,hm,close,openDialog,sprite} from '../town/ui.js'
import {cabinet} from './folds.js'
import {shelfFor,editions} from './pegs.js'
import {siteType,openTerrain,phasesOf,publicWorks} from './commons.js'
import {banks,bankKeys,phases,treatments,workshop,pagesFor,anEntry,shoreAt,lastJourney} from './survey.js'
import {districts} from './districts.js'
import {wilds} from './ranges.js'
import {objects,skies,tagName,storedLetter} from './omens.js'
import {rewind} from './rewind.js'
import {strandFor,strandCover,turtleStory} from './strand.js'
const area=k=>wilds[k]?.name||districts[k]?.name||place(k)
const entry=id=>anEntry(w(),id)
const book=()=>w()?.estates
const plots=()=>book()?.lands||{}
const house=i=>book()?.houses[i]
const who=i=>e(title(+i))
const call=(arg,t,k='right',cl='btn primary')=>btn('port:'+arg,t,k,cl)
const sub=(arg,t,k='right')=>link('port:'+arg,t,k)
const age=r=>'第 '+r.day+' 天 · '+hm(r.at)
const fig=(k,c='')=>`<img class="${c}" src="/art/homes/${k}.webp" alt="">`
const types={driftOff:'洄游',drawCommon:'合议',commonsBridge:'接路',commonsBuild:'共建',commonsOpen:'建成',shoreHarvest:'收获',draftHouse:'打算',shoreUp:'新岸',furnish:'添置',openRoom:'开张',hospitality:'来客',crossing:'搭桥',carpentry:'架屋',openLot:'开店',breakage:'风浪',mending:'修补',mended:'重开'}
const kind={communal:'合建',tend:'收公用材料',tools:'添置家什',room:'收拾屋子',table:'招待客人',annex:'上岸盖屋',patch:'修屋'}
const badge={communal:'town',tend:'leaf',tools:'bag',room:'home',table:'feast',annex:'town',patch:'gear'}
const preference={quiet:'喜欢钻研手艺',host:'喜欢在家招待朋友',far:'想走得更远些'}
const pages=k=>pagesFor(w(),k)
const where=r=>r.phase===0?'旧滩已没入水下':r.common?openTerrain(r).stages[r.phase]+' · '+openTerrain(r).name:r.damage?'停业 · 还差 '+r.damage.left+' 次修补':r.phase===6?workshop(r).cottage:phases[r.phase]
const offshoot=r=>r.stage===2?workshop(r).room:r.stage===1?workshop(r).name:'起居室'
const amount=(n,t)=>`<span><b>${n}</b>${t}</span>`
const lost=i=>i==='delayed'?'<p class="ashHint">等了约好的天数，街坊还没达成这个打算。这里保留着这段时间里发生的事。</p>':i?'<p class="ashHint">这页已经存进旧镇史。翻翻这片岸上最近的变化。</p>':''
const latest=()=>[...(book()?.log||[])].reverse()
const hand=(t,v)=>t==='draftHouse'?'想法':t==='breakage'?'转折':types[t]||v
const comeBack=()=>`<div class="ashBtns memoBack">${sub('inbox','翻天外来物','mail')}${rewind()}</div>`
function direct(id){return storedLetter(w(),id)}
function seeFrom(t){
 if(!t||!objects[t.k])return ''
 const d=direct(t.from)
 const label=objects[t.k].item
 const cue=t.carrier&&skies[t.carrier]?skies[t.carrier][0]+' · ':''
 const f=d?sub('relic:'+d.id,'看流转簿','mail'):t.from?link('event:'+t.from,'追到当时','mail'):''
 return `<div class="foundThing">${I('mail')} <span>${e(tagName(d||t))}　/　${cue}<b>${label}</b></span>${f}</div>`
}
function nav(active){
 return `<div class="ashTabs">${[['notes','筑屋记'],['rooms','十二户'],['chart','岸线图'],['change',lab()?'试风浪':'风浪']].map(([k,n])=>
    `<button data-a="port:houses:${k}" aria-pressed="${active===k}">${n}</button>`).join('')}</div>`
}
const show=(active,body)=>openDialog('沿岸筑屋记',nav(active)+body,'coastPage')
const part=(a,b='')=>`<div class="ashPart"><h3>${a}</h3>${b}</div>`
function summary(){
 const v=book(),a=v?.houses||[],r=Object.values(plots())
 return `<div class="ashFigures">${amount(a.filter(h=>h.stage).length,'户添了家什')}${amount(r.length,'片新岸')}${amount(r.filter(x=>!x.common&&x.phase===6&&!x.damage).length,'间岸边小店')}${amount(v?.totals.publicWorks||0,'处合建')}</div>`
}
function panel(row){
 if(!row)return ''
 const key=row.lot||row.owner
 const front=entry(row.id)
 const k=hand(row.type,'手记')
 return `<div class="ashRow" data-kind="${row.type}">
   <span class="ashSeal">${k}</span><button data-a="port:pageLot:${row.id}"><small>${age(row)} · ${e(place(row.place))}</small>
   <b>${e(row.title)}</b></button>
   <div>${front?call('yardClip:'+row.id,'回看','play','coatEye'):sub((row.lot?'deed:':'tenancy:')+key,'去看看')}</div></div>`
}
function timeline(a,n=12){
 return `<div class="ashTime">${a.slice(0,n).map(panel).join('')}</div>`
}
function tasks(a){
 if(!a.length)return ''
 return `<div class="ashTasks">${a.map(t=>{
   const lab=t.arrived?.team?.map(who).join('、')||who(t.who)
   return `<button data-a="port:${t.lot?'deed:'+t.lot:'tenancy:'+t.who}">${I(badge[t.kind])}<span><b>${lab} · ${kind[t.kind]}</b><small>${e(t.why||'等有空了就动手。')}</small></span>${I('right',16)}</button>`
 }).join('')}</div>`
}
function available(){return (book()?.houses||D().cast).filter(h=>!h.lot)}
function yarn(k,brief=false){
 const cover=strandCover(w(),k)
 if(!cover)return brief?'':sub('shoreThread:'+k,'从来物看起','movie')
 const label=cover.item==='一卷韧藤'?'一卷藤，两片岸':cover.title
 return `<button class="strandPost" data-a="port:shoreThread:${k}">
     <span class="twine">${I('leaf',25)}</span><span><small>${e(cover.label)}</small>
     <b>${e(label)}</b></span><span class="windPlay">${I('play',18)}<strong>从来物看起</strong></span></button>`
}
function passageBox(t,k){
 if(!t)return ''
 const {from,to,began,due,held,depart}=t
 const current=book().passage?.depart===depart
 const phrase=current?'潮背龟还在海上':'潮背龟走过的海路'
 const before=entry(depart)
 const subhead=current?'还有 '+(due-w().tick)/2+' 小时靠岸。':'那次游了 '+(due-began)/2+' 小时。'
 return `<div class="voyageBar"><div class="voyageText"><b>${phrase}</b><span>${banks[from].name}　→　${banks[to].name}</span></div>
 <div class="voyageNote">${before?'第 '+before.day+' 天，':''}${objects[t.source.k].item}唤醒了空了 ${held} 天的浅滩。${subhead}</div>
 <div class="ashBtns">${current?call('bank:'+from+'.sail','跟着游一段','eye'):''}
 ${before?sub('turtleLog:'+depart,'看这趟洄游','movie'):''}
 ${k!==from?sub('deed:'+from,'从哪儿来','pin'):''}${k!==to?sub('deed:'+to,current?'要去哪儿':'后来呢','right'):''}
 ${current&&lab()?sub('growLot:moored.'+to,'留档并等靠岸','bookmark'):''}</div></div>`
}
function notes(missed){
 const a=book(),l=latest(),damaged=Object.values(plots()).find(r=>r.damage)
 const founder=Object.values(plots()).find(r=>r.style==='frog'&&r.phase===6)
 const sheet=damaged||founder||Object.values(plots()).find(r=>!r.common&&r.phase===6)
 const commons=Object.values(plots()).filter(r=>r.common)
 const shared=commons.findLast(r=>r.loans.length)
 const pathway=sheet&&strandCover(w(),sheet.k)?sheet:shared
 const roof=sheet?.history?.find(t=>t.type==='openLot')
 const guest=l.find(t=>t.type==='hospitality')
 const pending=a?.jobs||[]
 const want=available()[0]
 let cover,action='',more='',body,head,lead
 if(sheet){
    const key=sheet.k,v=workshop(sheet)
    cover=damaged?'spark':sheet.style==='frog'?'frog':'bridge'
    lead=banks[key].name+'　/　'+who(sheet.who)
    head=damaged?'招牌先收起来了':v.cottage
    body=damaged?treatments[sheet.damage.type][0]+'。屋里还能接待朋友。修好这里，还得再来 '+sheet.damage.left+' 趟。':
       '从家里摆下第一件家什，到跨过水面接待客人。这里已经招待了 '+sheet.visits+' 位来客。'
    action=damaged&&lab()?call('growLot:mended.'+key,'留档并等修好','bookmark'):call('yardReel:'+(roof?.id||sheet.history.at(-1)?.id),'从头看这家店','movie')
    more=sub('deed:'+key,'到岸上看看','pin')
 }else if(lab()&&want){
    const j=want.who??want.id
    cover='bowl';lead='演练提案　/　'+who(j)
    head='要是青蛙开一家小食堂'
    body='把一张蛙掌印捎给'+who(j)+'。看看谁来喝第一碗汤，谁赶来架桥。会先留档，最多等 20 天。'
    action=call('growLot:frog..'+j,'留档并等荷叶小食堂','bookmark')
    more=sub('houses:rooms','换个人试试','people')
 }else if(guest){
    cover='pantry';lead='家里来了客人　/　'+who(guest.owner)
    head=e(guest.title);body=e(guest.story)
    action=call('yardClip:'+guest.id,'进屋看看','home')
    more=sub('tenancy:'+guest.owner,'这间屋的故事')
 }else{
    cover='bridge';lead='第 '+w().day+' 天　/　日常镇'
    head='第一间小屋会开在哪儿'
    body='先留意谁在反复做同一门手艺。有了工具、熟客和余钱，有人才想出海搭桥。'
    action=call('houses:rooms','看看十二户','people')
    more=sub('inbox','看一件来物','mail')
 }
 const extra=lab()?`<div class="ashBtns nudge">${sub('growLot:next','留档并等下一次变化','next')}${sub('growLot:openLot','留档并等下一间开店','home')}</div>`:''
 show('notes',`${missed?'<p class="ashHint">等到约好的日期了，事情还没发生。镇上的其他事已经记在下面。</p>':''}
 <div class="ashCover">${fig(cover)}
   <div><small>${lead}</small><h3>${head}</h3><p>${body}</p><div class="ashBtns">${action}${more}</div></div>
 </div>
 ${summary()}${passageBox(a?.passage)}${pathway?yarn(pathway.k,true):''}${extra}
 ${'<a class="cinemaLink" href="/shore.html?slot='+s.slot+'" target="_blank" rel="noopener">'+I('movie',21)+'<span><b>沿岸放映室</b><small>换一片岸，或换一种来物。回看演练，不动存档。</small></span>'+I('right',16)+'</a>'}
 ${commons.length?part('一起建的地方')+'<div class="ashCommons">'+commons.map(sharedRow).join('')+'</div>':''}
 ${pending.length?part('今天还惦记着',`<small>木料库 · ${a.supply} 块</small>`)+tasks(pending):''}
 ${part('岸边新事',sub('houses:chart','在地图上看','map'))}
 ${l.length?timeline(l):`<p class="ashHint">还没有人动工。手头的作品、捡到的东西和朋友的邀约，会慢慢改变一间屋。${lab()?'先试一次提案，或等下一次自然变化。':''}</p>`}${comeBack()}`)
}
function rooms(){
 const a=book()
 const list=D().cast.map(({id,base})=>{
    const h=house(id),x=h&&plots()[h.lot],r=a?.jobs.find(t=>t.who===id)
    const hint=r?kind[r.kind]:x?where(x):h?preference[h.intent]:place(base)
    const name=h?offshoot(h):'起居室'
    return `<button class="ashRoom" data-a="port:tenancy:${id}">
      ${sprite(id,49)}<span><small>${who(id)}　·　${name}</small><b>${e(hint)}</b>
      <i>${[1,2,3].map(n=>`<s class="${n<=h?.stage||n===3&&x?.phase===6?'ready':''}"></s>`).join('')}</i></span>${I('right',16)}</button>`
 }).join('')
 show('rooms',part('今晚，谁家有客人？',sub('houses:notes','最近的事'))+
   `<p>从一件工具到一桌招待，再到另一片岸。有人就爱安静地在家做手艺。</p><div class="ashFamilies">${list}</div>${comeBack()}`)
}
function tenancy(i,missed){
 const h=house(i),base=D().cast[i]?.base
 if(!base)return rooms()
 const a=pages(i),v=h&&workshop(h),r=h&&plots()[h.lot],job=book()?.jobs.filter(t=>t.who===i)||[]
 const scene=h?.history.findLast(b=>!b.lot&&b.type!=='draftHouse')
 const guest=h?.history.find(x=>x.type==='hospitality'&&!x.lot)
 const samples=editions(h),works=h?.proof.filter(m=>m.id&&m.f===h.field)||[]
 const bench=h?.stage?'添了'+v.furniture+'。'+(h.stage>1?'已经请过 '+h.guests+' 次客。':'有空就会来练手。'):
    '家里还照旧。'+(samples.length?'最近做得最多的一门手艺，也许会搬进这间房。':'多做几件喜欢的作品，或许会想添些东西。')
 const trial=lab()&&!r?call('growLot:frog..'+i,'留档并试小食堂','bookmark','btn lineButton'):''
 const attached=h?.pieces?.filter(m=>m.id!==h.display?.id).slice(-2).reverse()||[]
 show('rooms',`<div class="ashIntro">
  ${sprite(i,75)}<div><small>${e(place(base))}　/　${h?preference[h.intent]:'在家'}</small>
  <h3>${who(i)}的${h?offshoot(h):'起居室'}</h3><p>${bench}</p></div></div>
  <div class="ashBtns">${h?call('workroom:'+i,'看看现在的屋子','home'):sub('site:'+base,'到家门口','home')}
   ${h&&cabinet(w(),i).length?sub('workroom:'+i+'.fold','一起折的纸饰','stars'):''}${h&&shelfFor(w(),i).length?sub('workroom:'+i+'.pane','近看窗台','focus'):''}${i===0?sub('sill','窗边手记','bookmark'):''}${a.length?sub('yardReel:'+a[0].id,'一路看下来','movie'):''}${sub('follow:'+i,'去找'+title(i),'focus')}${r?sub('deed:'+r.k,banks[r.k].name,'map'):''}</div>
  ${lab()?`<div class="ashBtns nudge">${trial}${sub('growLot:family..'+i,'留档并等这户有变化','next')}</div>`:''}
  ${lost(missed)}
  ${tasks(job)}
  ${scene?`<div class="ashHint">${works.length?'最近留下的作品中，有 '+works.length+' 件和'+v.name+'有关。':''}${e(scene.why)} ${guest?sub('yardClip:'+guest.id,'看第一次请客','play'):''}</div>`:''}
  ${samples.length?part('作品小样',sub('workroom:'+i+'.case','近看陈列架','focus'))+'<div class="ashBtns">'+samples.map(m=>link('event:'+m.id,'第 '+m.day+' 天 · '+D().recipes[m.k].name,'shelf')).join('')+'</div>':''}
  ${h?.display||attached.length?part('架上的来物')+seeFrom(h?.display)+attached.map(seeFrom).join(''):''}
  ${a.length?part('这户人家的变化',sub('houses:rooms','回十二户','people'))+timeline(a.slice().reverse(),28):''}
  ${comeBack()}`)
}


function sharedRow(r){
 const v=openTerrain(r)
 const piece=r.bundle?'还存着'+v.item:r.phase<6?v.stages[r.phase]:'上次的材料已经用上了'
 return `<button data-a="port:deed:${r.k}">${I(v.icon,22)}<span><b>${v.name}</b><small>${banks[r.k].name} · ${piece}</small></span>${I('right',15)}</button>`
}
const pinState=r=>r?.common?'copied':!r?'asleep':r.damage?'disaster':r.phase===6?'complete':r.phase>1?'beam':'silt'
async function chart(){
 const {bankChart,paintBanks}=await import('./cartography.js')
 const all=plots(),trip=lastJourney(w())
 const list=bankKeys.map((k,i)=>{
    const q=banks[k],r=all[k]
    return `<button class="ashItem" data-a="port:deed:${k}"><b class="${pinState(r)}">${i+1}</b><span>${q.name}<small>${r?where(r):book()?.passage?.to===k?'将要靠岸':book()?.beds?.[k]?'涨潮没过了旧滩':e(area(q.area))}</small></span></button>`
 })
 show('chart',part('水往哪里退，路就往哪里长')+
   `<p>每个数字代表一处岸。水退以后，也许有人在这里开店。也许隔几天，另一件来物让大伙想一起造点什么。</p>
   <div class="ashPair"><div>${bankChart(all)}
   <div class="ashKey">${[['asleep','水下'],['silt','新地'],['beam','动工'],['copied','合建'],['complete','开张'],['disaster','待修']].map(([cl,q])=>`<span><i class="${cl}"></i>${q}</span>`).join('')}</div></div>
   <div class="ashIslandList">${list.join('')}</div></div>
   <div class="ashBtns">${lab()&&!all.plume?sub('deed:plume','去萤草屿试试','leaf'):''}${lab()?call('growLot:move','留档并等下一次岸线变化','bookmark'):''}${sub('map','回全镇地图','map')}${rewind()}</div>
   ${passageBox(trip)}<p class="ashHint">潮背龟偶尔会带走闲置的自然浅滩。至少要空 32 天，还得有另一块空地。选过址、接过桥或手动试出来的地都会留下。两次起身至少相隔 45 天。</p>`)
 paintBanks($('#bankAtlas'),all,trip,w().tick)
}
function deed(k,missed){
 const r=plots()[k],q=banks[k],t=lastJourney(w(),k),bed=book()?.beds?.[k]
 if(!q)return chart()
 const sailing=t&&book()?.passage?.depart===t.depart
 if(!r){
   show('chart',`<div class="ashCover cool">${fig('shoal')}<div><small>${e(area(q.area))}　/　勘察草图</small>
    <h3>${q.name}${bed?'又回到了':'还在'}水面下</h3><p>${q.note}</p><p>${siteType(q.area)?'要是后来又有合适的来物，街坊也许会合建'+publicWorks[siteType(q.area)].name+'。也可能先有人来开店。':'留给喜欢在面包房边做饭的街坊。'}</p>
    <div class="ashBtns">${lab()&&!sailing?call('weatherLot:river.'+k,'留档并试水退','bookmark'):''}
    ${sub('district:'+q.area,'看原来的地形','map')}</div></div></div>${passageBox(t,k)}${bed?timeline(bed.history.slice().reverse()):''}${comeBack()}`);return
 }
 const common=openTerrain(r)
 const proposal=publicWorks[siteType(q.area)]
 const newSite=r.phase===1
 const approach=r.phase>=2
 const owner=r.who!==undefined
 const damage=r.damage,logs=pages(k),h=house(r.who)
 const jobs=book().jobs.filter(t=>t.lot===k)
 const doing=common?common.name+' · '+who(r.steward)+'提议':owner?who(r.who)+' · '+where(r):'还没有定下屋主'
 const fx=r.fixes.map(t=>treatments[t][1]).join('、')
 const details=damage?treatments[damage.type][0]+'。修好前不开门。':q.note
 const next=damage?'mended':!owner?'move':'next'
 const wait=damage?'等修好':newSite?'等有人动工':'等下一步'
 const weather=!common&&r.phase===6&&!damage
 show('chart',`<div class="ashPart"><small>${e(area(q.area))}　/　${doing}</small>${sub('houses:chart','回岸线图','map')}</div>
  <div class="ashLead"><h3>${q.name}</h3><p>${details}${r.repairs?' 修过 '+r.repairs+' 次，留下了'+fx+'。':''}</p></div>
  <div class="ashSteps">${phasesOf(r,phases).slice(1).map((t,i)=>`<span class="${r.phase>i?'done':''}">${r.phase>i?I('check',14):i+1} ${t}</span>`).join('')}</div>
  <div class="ashBtns">${call('bank:'+k,'看现在','eye')}
   ${sub('bank:'+k+'.pan','看地形','map')}${approach?sub('wanderLot:'+k,'沿路走去','path'):''}
   ${h?sub('tenancy:'+h.who,'看'+title(h.who)+'的家','home'):''}
   ${logs.length?sub('yardReel:'+logs[0].id,'从头回看','movie'):''}</div>
  ${strandCover(w(),k)?yarn(k):'<div class="ashBtns">'+yarn(k)+'</div>'}
  ${common?commonNote(r):''}${passageBox(t,k)}
  ${lab()&&(!common||r.phase<6)?`<div class="ashBtns nudge">
  ${proposal&&!owner&&!Object.values(plots()).some(m=>m.k!==k&&m.common===siteType(q.area))?sub('growLot:commons.'+k,'留档并等合建'+proposal.name,'leaf'):''}
  ${weather?call('winds:'+k,'试一次风浪','wind','btn lineButton'):sub('growLot:'+next+'.'+k,'留档并'+wait,'next')}${rewind()}</div>`:''}
  ${lost(missed)}${tasks(jobs)}${seeFrom(damage?.from||r.first||r.display)}${common?seeFrom(r.proposal):''}
  ${part('这片岸的来历',sub('houses:notes','回手记'))}
  ${timeline(logs.slice().reverse(),40)}`)
}
function commonNote(r){
 const v=openTerrain(r)
 const material=r.phase<6?'还在搭。建好后，能给街坊准备'+v.item+'。':r.bundle?'库里留着'+v.item+'。等有人搭房或修屋时就能用上。':'上次存的材料已经用了。还得有人再来'+v.verb+'。'
 return `<div class="ashHint"><b>${v.prompt}</b><p>${material}</p>
    ${r.loans.map(m=>`<p>第 ${m.day} 天 · ${banks[m.lot].name} 来借料　${entry(m.id)?sub('pageLot:'+m.id,'到用上那天','right'):link('event:'+m.id,'看记录')}</p>`).join('')}</div>`
}
function point(id){
 const row=entry(id)
 if(!row)return notes(true)
 const back=row.lot?'deed:'+row.lot:'tenancy:'+row.owner
 const source=row.source||row.idea&&house(row.owner)?.pieces.find(t=>t.k===row.idea)
 const names=row.actors.map(i=>`<button data-a="port:tenancy:${i}">${sprite(i,42)}${who(i)}</button>`).join('')
 show(row.lot?'chart':'rooms',`<div class="ashPart">${sub(back,row.lot?banks[row.lot].name:title(row.owner)+'的家','left')}<small>${age(row)} · ${e(place(row.place))}</small></div>
 <div class="ashLead"><h3>${e(row.title)}</h3><p>${e(row.story)}</p><p>${e(row.impact)}</p></div>
 <div class="ashBtns">${call('yardClip:'+row.id,'看这一幕','play')}${sub('yardReel:'+row.id,'从头回看','movie')}${link('event:'+row.id,'当天的记录','shelf')}</div>
 ${names?`<div class="ashPeople">${names}</div>`:''}${seeFrom(source)}
 ${row.turtle?passageBox(row.turtle,row.lot):''}
  ${row.borrow?`<div class="foundThing">${I('leaf')}这次用了${banks[row.borrow.k].name}的材料 ${sub('deed:'+row.borrow.k,'去看它从哪里来')}</div>`:''}
 <div class="ashHint">${e(row.why)} ${row.actors.length?link('askEvent:'+row.id+':'+row.actors[0],'问问'+title(row.actors[0]),'chat'):''}</div>
 ${comeBack()}`)
}
const trials=[
 ['magnet','stars','会颤的北针','星灯落火，停业重建'],
 ['snow','snow','六角雪扣','雪沿落在屋檐上'],
 ['squall','wind','打卷的风尾','散瓦落进岸边草丛'],
 ['rain','rain','打拍子的水珠','水冲开了一堵木墙'],
 ['heat','sun','晒卷的铜箔','遮阳棚发脆掉落']
]
function weather(key){
 const which=Object.values(plots())
 const damage=which.filter(r=>r.damage)
 const list=which.filter(r=>!r.common&&!r.damage&&r.phase===6)
 const valid=list.find(r=>r.k===key)||list[0]
 const on=book()?.events!==false
 const tk=w().tidings,budget=(tk?.limit??10)-(tk?.count||0)
 const tip=`<div class="ashPolicy"><div><b>日常风浪 · ${on?'开启':'已关'}</b>
 <p>隔至少 8 天，镇上才可能再有一间店受损。同一间至少隔 21 天。有人还在修屋时，其他分店不受影响。原住处和收藏都保留。暂停也会让潮背龟暂缓出发，已启程的照常到岸。</p></div>
 ${call('shoreRule:'+(on?'off':'on'),on?'暂停风浪':'恢复风浪','wind','btn lineButton')}</div>`
 const open=lab()&&valid
 const play=`<div class="ashWeather"><div>
   <small>${lab()?'演练镇　/　选择一件来物':'日常镇　/　顺其自然'}</small><h3>一粒星火之后</h3>
   <p>${lab()?'演练可以指定事件。先留档，再用掉今日一份外界来物。店会关门，什么时候修好要看居民。':'雨雪、酷热、风和星空的消息各有可能留下痕迹。只会影响后来盖的分店。'}</p></div>${fig('spark')}</div>`
 const choices=lab()?`<div class="ashBtns nudge">${bankKeys.some(k=>!plots()[k])?sub('houses:chart','选一片水面试水退','map'):''}${!valid?sub('houses:notes','等一间新店','home'):''}${rewind()}</div>`:''
 const recovery=damage.map(r=>`<div class="ashPolicy"><div><b>${banks[r.k].name} · ${where(r)}</b><p>${treatments[r.damage.type][0]}　${sub('deed:'+r.k,'看进度')}</p></div>
 ${lab()?call('growLot:mended.'+r.k,'留档并等修好','bookmark'):''}</div>`).join('')
 const form=open?`<div class="ashWeatherPick"><label>在哪间小屋试
 <select id="ashLot">${list.map(x=>`<option value="${x.k}" ${valid===x?'selected':''}>${banks[x.k].name} · ${workshop(x).cottage}</option>`).join('')}</select></label>
 <small>${budget>0?'今天还可投 '+budget+' 件':'今天的名额用完了'}</small></div>
 <div class="ashTests">${trials.map(([k,i,n,t])=>`<button ${budget<=0?'disabled':''} data-a="port:weatherLot:${k}">${I(i,21)}<span><b>${n}</b><small>${t}</small></span><i>留档并试</i></button>`).join('')}</div>`:''
 show('change',play+recovery+form+choices+tip)
}


// The in-world reader advances on scene pulses. Opening a ledger, leaving
// the tab or jumping to a different save never runs simulation time.
let reader=null
const sheetAt=id=>reader?.cut?.get(+id)||entry(id)
const activeLetter=last=>last?.lens==='drift'&&reader?.cut?.get(reader.id)?.type==='receipt'&&
  reader.run===s.data.run&&reader.slot===s.slot&&last.focus===focus(reader.cut.get(reader.id))
export const onShore=last=>!!last&&!last.pocket&&(['quayhouse','studio'].includes(last.lens)||!!activeLetter(last))
function watch(last){
 if(!onShore(last))return {}
 if(activeLetter(last)){
    const row=sheetAt(reader.id)
    return {row,key:row.delivery,receipt:true,name:row.tag}
 }
 const [key,n,pal]=String(last.focus).split('.')
 const lot=last.lens==='quayhouse',r=lot?shoreAt(w(),key):null
 const a=lot?r?.who:+key,h=house(a)
 const row=n&&n!=='pan'&&n!=='pane'&&n!=='case'&&n!=='fold'?sheetAt(n):null
 const name=lot?banks[key]?.name:h?title(a)+' · '+offshoot(h):'起居室'
 return {row,a,lot,key,r,h,fold:n==='fold',pal:+pal,pane:n==='pane',rack:n==='case',far:n==='pan',atSea:n==='sail',name:n==='sail'?'潮背龟的航程':name}
}
const chapter=r=>r.lot?r.lot:r.owner
const cmd=r=>r.delivery?'drift':r.lot?'quayhouse':'studio'
const focus=r=>r.delivery?r.delivery+'.'+r.index:chapter(r)+'.'+r.id
const visible=(last,r)=>r&&onShore(last)&&last.lens===cmd(r)&&last.focus===focus(r)
function extracts(r){
 const unique=new Map()
 for(const d of [...pages(chapter(r)),r])unique.set(d.id,d)
 const full=Array.from(unique.values()).sort((a,b)=>a.id-b.id)
 const firstVisit=new Set()
 return full.filter(d=>{
   const x=d.lot||'interior'
   if(d.type==='hospitality'||d.type==='shoreHarvest'){
      const occurred=firstVisit.has(x)
      firstVisit.add(x)
      return r.id===d.id||!occurred
   }
   return d.type!=='draftHouse'||r.id===d.id||d.stage===0&&!d.lot
 })
}
function refreshReader(last){
 if(reader&&(reader.run!==s.data.run||reader.slot!==s.slot||!visible(last,sheetAt(reader.id))))reader=null
 if(!onShore(last))return
 const {row}=watch(last)
 if(!row)return
 if(!reader)reader={run:s.data.run,slot:s.slot,id:row.id,list:extracts(row).map(q=>q.id),go:false}
 return reader
}
function setBookmark(r,view,play=false,series,cut){
 if(!r)return notes(true)
 const seq=series||extracts(r).map(d=>d.id)
 reader={id:r.id,list:seq,cut,go:play,stamp:performance.now(),elapsed:0,run:s.data.run,slot:s.slot}
 view?.command(cmd(r),focus(r))
}
function movePage(v,view,last){
 const active=refreshReader(last)
 if(!active)return
 const list=active.list.filter(id=>{const q=sheetAt(id);return q?.delivery?direct(q.delivery):entry(id)})
 const i=list.indexOf(active.id)
 if(v==='swap'){
    if(i===list.length-1&&!active.go)return setBookmark(sheetAt(list[0]),view,true,list,active.cut)
    active.go=!active.go;active.stamp=performance.now()
    if(active.go)active.elapsed=0
    return
 }
 const d=v==='prev'?i-1:v==='next'?i+1:i
 if(d>=0&&d<list.length)setBookmark(sheetAt(list[d]),view,active.go,list,active.cut)
 else active.go=false
}
export function coastPulse(last,view){
 const q=reader
 if(!q?.go||!onShore(last))return
 const t=performance.now(),delta=t-q.stamp;q.stamp=t
 if(document.hidden||$('dialog[open]')||s.busy||delta>1900)return
 const d=sheetAt(q.id)
 if(!visible(last,d)){reader=null;return}
 q.elapsed+=delta
 const duration=d.turtle?8430:q.cut?(d.type==='breakage'?8430:d.phase===2?6310:d.type==='receipt'?4470:5265):
   d.type==='breakage'?10000:d.type==='shoreUp'||d.type==='hospitality'?7450:6070
 const bar=$('.leafTime span')
 if(bar)bar.style.transform='scaleX('+Math.min(1,q.elapsed/duration)+')'
 if(q.elapsed<duration)return
 movePage('next',view,last)
 if(!q.go){
    const root=$('#shoreDock')
    if(root)root.innerHTML=shoreHUD(last)
 }
}
const action=(k,text,icon,disabled=false)=>`<button type="button" data-a="port:yardTurn:${k}" aria-label="${text}" title="${text}" ${disabled?'disabled':''}>${I(icon,18)}</button>`
function foot({lot,key,a,r,h,far,pane,rack,name,atSea,fold,pal}){
 if(lot&&r?.phase===0){
    const t=book().passage
    const sailing=atSea&&key===t?.from
    return '<div class="roofStrip"><button data-a="port:deed:'+key+'" class="roofDesc">'+I('boat',24)+'<span><b>'+name+'</b><small>'+
      (sailing?'再游 '+(t.due-w().tick)/2+' 小时到'+banks[t.to].name:'这片滩沉回了水下。')+
      '</small></span></button><div class="leafControls">'+call('houses:chart','岸线图','map','coatFoot')+call('deed:'+key,'手记','shelf','coatFoot')+'</div></div>'
 }
 const end=lot?'deed:'+key:'tenancy:'+a
 const lights=lot?[]:cabinet(w(),a)
 if(fold&&lights.length){
   const index=Math.max(0,lights.findIndex(p=>p.who===pal))
   const p=lights[index]
   const url='sill:fold.'+p.b.id
   const hop=delta=>'workroom:'+a+'.fold.'+lights[(index+lights.length+delta)%lights.length].who
   const mate=a===0?p.who:0
   const next=lights.length>1?call(hop(1),'换一件','right','coatFoot'):call('workroom:'+mate+'.fold.'+p.who,'去对方家','path','coatFoot')
   return `<div class="roofStrip">
    <button data-a="port:${url}" class="roofDesc">${sprite(mate,46)}
      <span><b>${e(p.name)} ${I('right',15)}</b><small>第 ${p.day} 天 · ${e(title(a))}和${e(title(mate))}一起折的</small></span></button>
    <div class="leafControls">${call('workroom:'+a,'看全屋','home','coatFoot')}${next}${call(url,'两张旧纸','shelf','coatFoot')}</div></div>`
 }
 const cards=lot?[]:shelfFor(w(),a)
 const samples=lot?[]:editions(h)
 const hint=rack?(samples.length?'点上层的作品小样，翻到做成那一天':'这里还没有作品小样'):pane&&cards.length?'点小画或模型，翻到当时那一页':lot?where(r):h?offshoot(h)+' · '+(h.pieces.length?'架上有 '+h.pieces.length+' 件来物':'家里的手艺角'):'起居室'
 const step=lot?r.phase>=2&&!far?call('wanderLot:'+key,'走过去','path','coatFoot'):call('bank:'+key+(far?'':'.pan'),far?'到门前':'看地形','map','coatFoot'):
       h.lot?call('bank:'+h.lot,'去新岸','pin','coatFoot'):call('follow:'+a,'去找它','focus','coatFoot')
 const recent=r?.history.at(-1)||h?.history.at(-1)
 const zoom=pane||rack?call('workroom:'+a,'看全屋','home','coatFoot'):cards.length?call('workroom:'+a+'.pane','近看窗台','focus','coatFoot'):samples.length?call('workroom:'+a+'.case','陈列架','focus','coatFoot'):''
 const arc=recent?call('yardReel:'+recent.id,'从头看','movie','coatFoot'):''
 return `<div class="roofStrip">
  <button data-a="port:${end}" class="roofDesc">${a!==undefined?sprite(a,46):I('map',24)}
   <span><b>${e(name)} ${I('right',15)}</b><small>${e(hint)}</small></span></button>
  <div class="leafControls">${zoom||arc}${lights.length?call('workroom:'+a+'.fold','看纸饰','stars','coatFoot'):!rack&&samples.length&&cards.length?call('workroom:'+a+'.case','陈列架','shelf','coatFoot'):step}${call(end,'手记','shelf','coatFoot')}</div></div>`
}
export function shoreHUD(last){
 const active=refreshReader(last)
 if(!onShore(last))return ''
 const info=watch(last)
 const {row,lot,key,a}=info
 if(!info.receipt&&(lot&&!info.r||!lot&&!info.h))return ''
 if(!row||!active)return foot(info)
 const ids=active.list,i=ids.indexOf(active.id)
 const card=info.receipt?'relic:'+row.delivery:'pageLot:'+row.id
 const back=info.receipt?'inbox:logs':lot?'deed:'+key:'tenancy:'+a
 const hit=info.receipt?'houses:notes':lot?'bank:'+key:'workroom:'+a
 const ends=i===ids.length-1
 const titleLine=(row.tag||types[row.type])+'　/　'+age(row)+(row.exercise?'　·　演练':'')
 const small=info.receipt?sub(card,'流转簿','mail'):ends&&lab()&&info.r?.damage?sub('growLot:mended.'+key,'留档并等修好','next'):
   ends&&lab()&&!info.r?.common&&info.r?.phase===6?sub('winds:'+key,'试风浪','wind'):sub('pageLot:'+row.id,'为什么','info')
 return `<div class="bookViewer">
   <div class="leafStory"><small>${titleLine}</small>
   <button data-a="port:${card}"><b>${e(row.title)} ${I('right',14)}</b><span>${e(row.story)}</span></button></div>
   <div class="leafNav"><div class="leafControls">${action('prev','上一页','left',i<=0)}
    ${action('swap',active.go?'暂停翻页':ends?'从头看':'自动翻页',active.go?'pause':ends?'redo':'play')}
    <small>${i+1} / ${ids.length}</small>
    ${action('next','下一页','right',ends)}
    ${action('repeat','重看这页','movie')}</div>
   <div class="leafLinks">${small}${sub(hit,info.receipt?'筑屋记':'看现在','eye')}${sub(back,info.receipt?'来物':'手记','shelf')}</div></div>
   ${active.go?'<div class="leafTime"><span></span></div>':''}</div>`
}
export const shoreLabel=last=>{
 const {name,row}=watch(last)
 if(row?.delivery)return '来物 · '+place(row.place)
 return row?'筑屋回忆 · '+(row.lot?banks[row.lot].name:place(row.place)):name
}
export const coastModes=new Set('houses tenancy deed workroom bank wanderLot pageLot yardClip yardReel yardTurn shoreThread turtleLog growLot weatherLot shoreRule winds'.split(' '))
export async function coastAction(k,v,{view,act,go,pause}){
 const last=view?.state()
 if(k==='houses'){
    if(v==='rooms')return rooms()
    if(v==='chart')return chart()
    if(v==='change')return weather()
    return notes()
 }
 if(k==='deed')return deed(v)
 if(k==='winds')return weather(v)
 if(k==='tenancy')return tenancy(+v)
 if(k==='pageLot')return point(v)
 if(k==='shoreRule'){
    const data=await act({op:'shorePolicy',enabled:v==='on'})
    if(data)return weather()
    return
 }
 if(k==='yardTurn'){
   movePage(v,view,last)
   const bar=$('#shoreDock')
   if(bar)bar.innerHTML=shoreHUD(view.state())
   return
 }
 const wait=k==='growLot',trial=k==='weatherLot'
 if(wait||trial){
    if(s.busy||!lab())return
    const [target,bank,id]=String(v).split('.')
    const lot=bank||trial&&$('#ashLot')?.value
    const op=trial?'shoreTrial':'followYard'
    const data=await act({op,target,...(lot?{lot}:{}),...(id?{who:+id}:{})})
    if(!data)return
    const a=data.result
    if(!a?.found){
      if(lot&&plots()[lot])return deed(lot,'delayed')
      return notes(true)
    }
    k=target==='frog'?'yardReel':'yardClip'
    v=a.id
 }
 if(s.page!=='port')await go('port')
 pause();close()
 if(k==='shoreThread'||k==='turtleLog'){
    const pages=k==='turtleLog'?turtleStory(w(),entry(v)?.turtle,title):strandFor(w(),v,title)
    if(!pages.length)return notes(true)
    const cut=new Map(pages.map(r=>[r.id,r]))
    return setBookmark(pages[0],view,!last?.reduced,pages.map(q=>q.id),cut)
 }
 if(k==='yardClip'||k==='yardReel'){
    const row=entry(v)
    if(!row)return notes(true)
    if(k==='yardClip')return setBookmark(row,view)
    const list=extracts(row)
    return setBookmark(list[0],view,!last?.reduced,list.map(q=>q.id))
 }
 reader=null
 if(k==='workroom'){
    if(!house(String(v).split('.')[0]))return rooms()
    return view?.command('studio',v)
 }
 const bankName=String(v).split('.')[0]
 if(!plots()[bankName]&&!(k==='bank'&&book()?.beds?.[bankName]))return chart()
 if(k==='bank'&&v===book()?.passage?.from)v+='.sail'
 if(k==='bank')return view?.command('quayhouse',v)
 if(k==='wanderLot')return view?.command('dockWalk',v)
}
