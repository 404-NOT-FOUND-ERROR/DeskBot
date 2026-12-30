import {I,esc,cmd,stamp,date,tile,blank} from './ui.js'
const marks={beacon:'sun',whale:'drop',orbit:'orbit',peach:'spark'}
export function displayed(w){
  const l=w.growth
  if(l?.kept)return l.kept
  const v=[w.room.at(-1),l?.markers?.at(-1)].filter(Boolean)
  return v.sort((a,b)=>b.at-a.at)[0]
}
export function card(x){
  const k=marks[x.track]||'spark'
  return `<span class="keepsake ${x.track}"><span class="picture">${I(k,32)}<i></i><i></i></span><span class="scratches"></span></span>`
}
export function desktopMemento(u){
  const item=displayed(u.state.world)
  if(!item||u.state.dialogue.prefs.expression==='A')return ''
  return cmd('memoryCard',card(item),'keepsakeBtn','title="桌上的纪念卡 · '+esc(item.item)+'" aria-label="看看桌上的纪念卡，'+esc(item.item)+'"')
}
export function room(u){
  const w=u.state.world,d=w.tz,l=w.growth||{},kept=l.kept
  const table=[...(l.markers||[]),...w.room].sort((a,b)=>b.at-a.at)
  const last=l.habits?.at(-1)
  return `<div class="room">
  <div class="roomintro"><b>${esc(w.p.home)}</b>${last?`<p>${esc(last.ritual)}</p>`:'<p>给路上带回来的小东西，留一面墙。</p>'}</div>
  ${kept?cmd('memoryCard','桌上留着 · '+esc(kept.item)+' '+I('next',14),'soft'):''}
  ${table.length?`<div class="shelf">${table.map(x=>`<button data-do="memoryCard:${x.model||x.arc}">
    <span class="slit">${card(x)}</span><b>${esc(x.item)}</b><small>${esc(x.where)} · ${date(x.at,d)}</small>
  </button>`).join('')}</div>`:blank('柜子里还空着','等第一件作品做好，伙伴会把留下的小物件摆进屋子。')}
  ${l.habits?.length?'<h3>慢慢养成的习惯</h3>'+l.habits.slice(-4).reverse().map(h=>`<details class="habit"><summary>${esc(h.label)} · ${date(h.at,d)}</summary>
    <p>${esc(h.reason)}。${esc(h.ritual)}</p><small>${h.evidence.map(esc).join(' · ')}</small>
  </details>`).join(''):''}
  </div>`
}
export function reminisce(u,key){
  const w=u.state.world,l=w.growth||{},d=w.tz
  const x=!key?displayed(w):[...w.room,...(l.markers||[])].reverse().find(item=>(item.model||item.arc)===key)
  if(!x)return ['纪念卡',blank('已经收进抽屉了')]
  const selected=l.kept&&(l.kept.model||l.kept.arc)===(x.model||x.arc)
  const arc=w.history.find(a=>a.arc===x.arc)??w.side?.history.find(a=>a.id===x.arc),log=arc?.log||x.log||[]
  const letter=l.letters?.find(a=>a.arc===x.arc)
  const few=log.filter(v=>['idea','fail','pass','deliver','reply','pursuit','visit','visitEnd'].includes(v.type))
  return [x.item,`<div class="paperstrip">${card(x)}<div><b>${esc(x.source)}</b><p>${esc(x.ritual||x.why||'做这件作品留下的小物件。')}</p><small>${stamp(x.at,d)} · ${esc(x.where)}</small></div></div>
    ${few.map(v=>`<div class="story"><small>${stamp(v.at,d)} · ${esc(v.region)}</small><p>${esc(v.line)}</p></div>`).join('')}
    ${!few.length&&letter?`<p>${esc(letter.detail)}</p>`:''}
    <div class="wrap">${cmd(selected?'releaseCard':'pin:'+ (x.model||x.arc),selected?'随生活自动更换':'把这张卡留在桌上','primary')}${cmd('room','看看房间','outline')}</div>`]
}
