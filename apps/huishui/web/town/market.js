import {s,w,D,lab,$,$$,I,e,hm,md,sprite,title,look,stamp,place,empty,btn,ico,pill,kind,tag,tab,field,link,sign,shortTime,inTicks,item,cue,query,option,residents,means,openDialog,close,toast,dif,request,avatars,where} from './ui.js'

import {stamp as signDrawing} from '../port/etchings.js'
import {pageFor} from '../port/pegs.js'
function sharedBooth(t){
  if(!t.shared)return ''
  const page=pageFor(w(),t.outcome?.id||t.id)
  return '<section class="fairPair"><i>'+signDrawing(t.shared)+'</i><div><strong>招牌上的'+e(t.shared.feature)+'</strong><p>'+
    e(title(0)+'和'+title(t.friend)+'都试过'+D().recipes[t.shared.key].name+'。又碰到时，彼此说起了做法。')+'</p>'+
    (page?link('port:sill:'+page,'从哪里学来的？'):'')+'</div></section>'
}
function result(t){
  const o=t.outcome
  return `<button type="button" class="pastReceipt" data-a="event:${o.id}"><span><small>${stamp(o.at)}　${e(t.title)} · ${e(o.origin)}</small>
    <b>${e(t.sign.name)} · ${e(o.title)}</b><p>${e(o.impact)}</p></span>${I('right',16)}</button>`
}
import {treasureIcon} from './room.js'
export function market(){
  const m=w().markets,t=m.current,u=t.reserve,g=u&&D().items[u.lot.key],k=t.field
  const lead=t.sign?.name||'招牌还空着'
  const refs=[{id:t.id,name:'谁约的'},...(t.reserve?[{id:t.reserve.id,name:'谁备的货'}]:[]),...(t.sign?[{id:t.sign.id,name:'谁写的招牌'}]:[])]
  const old=m.kept.filter(x=>x.id!==t.id).reverse()
  const hint=t.outcome?'这次早市已经结束了。':t.sign?.user?'会带着你起的名字去早市。':t.sign?'直接用旧招牌也可以，或者给它换个新名字。':'还没有摊名。你可以给它起一个，也可以等街坊自己想。'
  const suggestion={baker:'只尝一口',sky:'借我一颗星',botany:'明天要发芽',maker:'小修小补'}[k]
  openDialog('周末摊位 · 第 '+t.issue+' 回',`<div class="stack">
    <div class="standee">
      <div class="marketAwning"></div>
      <div class="shopFriends">${sprite(0,83)}${g?`<span class="stallWork">${treasureIcon(g.id)}</span>`:''}${sprite(t.friend,79)}</div>
      <span class="marketPlaque">${e(lead)}</span>
    </div>
    <section class="marketCopy"><div class="linehead"><h3>${e(t.title)}</h3>${tag(t.outcome?'已收摊':'周六 '+stamp(t.at))}</div>
      <p>${e(title(0)+'和'+title(t.friend))}约好一起出摊。${g?e(title(u.by))+'专门留了一份'+e(g.name)+'。':'还没留出一件能摆上摊的作品。'}${e(hint)}</p></section>
    ${sharedBooth(t)}
    <div class="actions">${refs.map(x=>link('event:'+x.id,x.name)).join('')}</div>
    ${t.outcome?result(t):`<form id="sign" class="stack">
      <label class="formBlock">一起给小摊起个名字<input name="text" id="stallName" maxlength="14" required value="${e(t.sign?.user?t.sign.name:'')}" placeholder="比如，${e(suggestion)}"></label>
      <div class="actions apart">${btn('suggestName:'+suggestion,'试试「'+suggestion+'」','','link')}<button type="submit" class="btn primary">${I('pen',16)}写在招牌上</button></div>
      <small>会存进这座镇子的手账，换装以后也能问起。摊名留在本机。</small></form>
      ${lab()?btn('toMarket','走到收摊，看看结果','clock','btn lineButton'):''}`}
      ${old.length?`<section><h3>上几回的手账</h3>${old.map(result).join('')}</section>`:''}
      ${btn('askSign','还记得招牌吗？','chat','btn')}</div>`,'marketDialog')
}
