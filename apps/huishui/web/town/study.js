import {w,D,e,md,stamp,sprite,title,field,link,openDialog,inTicks,btn,tag,I} from './ui.js'
import {treasureIcon} from './room.js'

function nextPage(p,g){
  const n=p.study.now
  if(n.due)return '已经和'+title(n.partner)+'约好 '+stamp(inTicks(n.due))+' 交换做法。'
  if(!g)return '等第一件成品出炉，再给手记写个开头。'
  if(n.missed)return '上回没碰上，先把做法记清楚，等老朋友也有空再约。'
  if(n.hits<3)return '想多试几次'+g.name+'，好把做法讲给朋友听。'
  if(n.days.length<9||w().day-n.day<13)return '这阵子常做'+g.name+'。再攒几页，带去和熟人换个新点子。'
  return '手记写得差不多了，最近正在找有空交换做法的熟人。'
}
function portfolio(p){
  return Object.values(D().recipes).map(g=>{
    const k=g.id,done=p.study.works[k],learned=p.study.mastered.includes(k)
    return `<button data-a="craft:${p.id}:${k}" class="albumCard ${!done?'notYet':''} ${learned?'learned':''}" title="${e(g.name+(learned?' · 拿手作品':''))}">
    ${learned?I('star',14):''}${treasureIcon(k)}<b>${e(g.name)}</b><small>${done?done.count+' 次':'还没做过'}</small></button>`
  }).join('')
}
export function study(i){
  const p=w().people[i],s=p.study,n=s.now,g=D().recipes[n.aim]
  const older=s.books.slice().reverse().map(b=>`<button data-a="event:${b.id}" class="chapter">
    ${treasureIcon(b.aim)}<span><b>第 ${b.part} 本　${e(b.heading)}</b>
    <small>${md(b.at)} · 从${e(title(b.friend))}那里学到${e(D().recipes[b.learned].name)}${b.missed?' · 曾经错过 '+b.missed+' 回':''}</small></span>${I('right',15)}</button>`).join('')
  openDialog(title(i)+'的手艺手记',`<div class="stack">
    <div class="studyCover">
      <div>${tag('第 '+n.part+' 本　·　写了 '+(w().day-n.day+1)+' 天')}
        <h2>${e(n.heading)}</h2><p>${e(n.line)}</p></div>
      <span class="heroWork">${g?treasureIcon(g.id):sprite(p.id,96)}</span>
    </div>
    <div><div class="linehead"><b>${g?e(g.name)+' · 做成 '+n.hits+' 次':'准备动手'}</b>
    ${n.refs.length?link('event:'+n.refs.at(-1),'看最近一次'):''}</div>
    <p>${e(nextPage(p,g))}</p></div>
    <div><div class="linehead"><h3>这两周的手感</h3><small>练习天数 · 当前手感</small></div>
    <div class="fluency">${D().fields.map(f=>{const v=s.form[f];return `<div>
      <b>${e(field(f))}</b><span><i style="width:${v.skill}%"></i></span>
      <small>${v.days} 天</small><strong>${v.skill}</strong></div>`}).join('')}
    </div>
    <p class="dim">练过的手艺记得住。两周后，最近常做什么也会影响下一次的成败。</p></div>
    <div><div class="linehead"><h3>做过的东西</h3>${tag(Object.keys(s.works).length+' / '+Object.keys(D().recipes).length+' 种')}</div>
    <div class="workAlbum">${portfolio(p)}</div></div>
    ${older?`<section><div class="linehead"><h3>写完的手记</h3><small>已写完 ${s.total} 本</small></div>${older}</section>`:''}
    <div class="actions">${btn('room:'+i,'回小屋','home','btn lineButton')}${btn('stories:'+i,'看过往经历','movie','btn primary')}</div>
    </div>`,'roomy studyView')
}
export function craft(i,key){
  const p=w().people[i],s=p.study,g=D().recipes[key],v=s.works[key],b=s.books.findLast(b=>b.aim===key)
  if(!g)return
  openDialog(g.name,`<div class="stack">
   <div class="mementoArt">${treasureIcon(key)}</div>
   <div><h3>${e(title(i))}${v?'做了 '+v.count+' 次':'还没做过这件作品'}</h3>
    <p>${e(D().places[g.place].name)} · ${g.inputs.map(k=>e(D().items[k].name)).join('、')}</p>
    ${s.mastered.includes(key)?'<p>和朋友交换过做法，已经是拿手作品。</p>':''}</div>
   ${v?`<div class="actions">${btn('event:'+v.first,'第一次做成','movie','btn primary')}${v.last!==v.first?btn('event:'+v.last,'最近一次','movie','btn lineButton'):''}${b?btn('event:'+b.id,'那次交换手艺','network','btn'):''}</div>`:''}
   ${link('study:'+i,'翻回手记','back')}</div>`,'compactDialog')
}
