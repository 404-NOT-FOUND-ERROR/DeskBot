import {w,D,I,e,md,night,sprite,title,stamp,place,empty,btn,tag,link,openDialog} from './ui.js'
const treasures=['card','scope','dial','chart','light','mintpot','basket','flower','coat','gear','bell','sail']
const kitchen=['tart','puff','cake','loaf','pie','jelly','drink','soup','尺寸草图','一张清单','一条路线','一段色样']
const furniture=['木头小圆桌','夹着干花的窗帘','一块软坐垫','画满名字的木牌','月牙靠枕','藤编灯罩','半墙手绘地图','能晒太阳的躺椅']
const positions=[[69,68.8,24],[50,30.5,45.5,58],[40,83,17],[82,48.5,16],[29,80,13],[68,14,12],[18.3,29.5,20],[18,66.5,28]]
export const art=(idx,goods=false)=>`<i aria-hidden="true" class="toy ${goods?'craft':''}" style="--tx:${idx%4*100/3}%;--ty:${Math.floor(idx/4)*50}%"></i>`
export const treasureIcon=key=>treasures.includes(key)?art(treasures.indexOf(key),true):
  kitchen.includes(key)?art(kitchen.indexOf(key)).replace('class="toy ','class="toy food '):null
const icon=b=>b.item?treasureIcon(b.item):art(furniture.indexOf(b.title))
function furnishing(i,spot,action,label,goods=false,cl='',mini=false){
  const [x,y,width,height]=spot
  const pos=`left:${x}%;top:${y}%;width:${width}%;height:${height||width*1.5}%;--at:${Math.round(y)}`
  return mini?`<span class="furnishing ${cl}" style="${pos}">${art(i,goods)}</span>`:
    `<button type="button" class="furnishing ${cl}" data-a="${action}" style="${pos}" title="${e(label)}" aria-label="${e(label)}">${art(i,goods)}</button>`
}
function contents(p){
  const picked=new Map()
  p.books.forEach((b,i)=>picked.set(b.item||b.title,{...b,i}))
  return [...picked.values()]
}
export function roomArt(p,mini=false){
  const own=p.id===0,stuff=contents(p),m=w().markets,atHome=p.place===D().cast[p.id].base
  const has=i=>stuff.find(b=>b.title===furniture[i])
  const items=stuff.filter(b=>b.item).reverse()
  let html=''
  for(const b of stuff.filter(b=>!b.item)){
    const i=furniture.indexOf(b.title)
    if(i<0)continue
    const at=i===4&&has(7)?[19,65,11]:positions[i]
    html+=furnishing(i,at,'memo:'+p.id+':'+b.i,b.title,false,['desk','curtains','cushion','plaque','pillow','lampShade','wallMap','armchair'][i],mini)
  }
  const display=[[74.6,29.3,8.8],[82,29.8,8],[89.6,30.1,7.5],[41,43.8,9.3],[60,44,9],[87,82,13],[13,88,12],[63,88,10]]
  items.forEach((b,k)=>{
    const i=treasures.indexOf(b.item)
    if(i>=0)html+=furnishing(i,display[k],'memo:'+p.id+':'+b.i,b.title,true,'present',mini)
  })
  if(own&&m?.kept?.length)html+=furnishing(8,has(0)?[65,58,8]:[55,86,11],'market','旧摊位的手账',false,'journal',mini)
  if(own&&m?.current?.reserve&&!m.current.outcome){
    const lot=m.current.reserve.lot.key
    if(m.current.reserve.by===0)html+=furnishing(9,has(0)?[74,55,11]:[75,72,14],'market','周六要卖的'+D().items[lot].name,false,'pastry',mini).replace(art(9),treasureIcon(lot)||art(9))
  }
  if(w().inputs.some(n=>n.receiver===p.id&&n.status==='received'&&n.k==='letter'))html+=furnishing(11,[50,45.5,7],'mailbox','收到的信',false,'myLetter',mini)
  const resident=atHome?`<span class="inRoom">${sprite(p.id,'100%')}</span>`:''
  return `<div class="houseScene ${night()?'afterDark':''} ${mini?'miniRoom':''}">
     <div class="inside"></div>${html}${resident}${night()&&has(5)?'<i class="warmLamp"></i>':''}</div>`
}
function what(b){
  const who=b.from===undefined?'':title(b.from)
  const label=({fair:'收摊时自己留下的',share:who+'送的礼物',trade:'从'+who+'手里买来',order:'请'+who+'做的'})[b.via]
  return (label||(who?'来自'+who:'花 12 枚贝币买下'))+' · '+md(b.at)
}
export function roomPanel(i){
  const p=w().people[i],here=p.place===D().cast[i].base
  const stored=(p.stored||[]).map(b=>`<button class="roomObject" data-a="event:${b.id}">${icon(b)}<span><b>${e(b.title)}</b><small>${e(what(b))}</small></span>${I('right',15)}</button>`).reverse()
  const entries=p.books.map((b,k)=>`<button class="roomObject" data-a="memo:${i}:${k}">
   ${icon(b)}<span><b>${e(b.title)}</b><small>${e(what(b))}</small></span>${I('right',15)}</button>`).reverse()
  openDialog(title(i)+'的小屋',`<div class="stack">
   ${roomArt(p)}
   <div class="linehead"><div><b>${e(here?'在家附近':'这会儿在'+place(p.place))}</b><small>　${e(p.doing)}</small></div>${i===0&&w().markets?link('market','周末手账'):link('person:'+i,'去找它')}</div>
   <div class="roomObjectList">${entries.join('')||empty('窗台还空着。它攒够贝币就会添置家具。','home')}</div>
   <div class="linehead"><small>最多摆八件，同款只摆最新一件。点摆件看它怎么来的。</small>${link('study:'+i,'手艺手记')}</div>
   ${stored.length?`<details class="boxHistory"><summary>收纳箱 · ${stored.length} 件</summary><p class="dim">记着最近收起来的十二件，有些过阵子还会拿出来。</p><div class="roomObjectList">${stored.join('')}</div></details>`:''}
  </div>`,'roomy roomDialog')
}
export function itemMemory(i,k){
  const p=w().people[i],b=p.books[k]
  if(!b)return
  openDialog(b.title,`<div class="stack">
   <div class="mementoArt">${icon(b)}</div>
   <h3>${e(what(b))}</h3><p>${e(title(i))}在 ${stamp(b.at)} 把它带回了家。${b.paid?'花了 '+b.paid+' 枚贝币。':''}${b.item?'用到的材料有'+D().recipes[b.item].inputs.map(x=>D().items[x].name).join('、')+'。':''}</p>
   <div class="actions">${btn('room:'+i,'回到小屋','back','btn lineButton')}${b.id?btn('event:'+b.id,'看那天的经过','movie','btn primary'):''}${b.from!==undefined?btn('pairLine:'+i+':'+b.from,'看看两人的关系','network','btn'):''}</div>
  </div>`,'compactDialog')
}
