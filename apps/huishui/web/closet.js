import {I,esc,cmd,btn,input,field,form,pick,segment,pill,stamp,clock,fmt,date,blank,tile,iconOf} from './ui.js'
import {title} from './world.js'
import {fieldNotice} from './desk.js'
const views={mesh:'可旋转',hero:'成品参考',clay:'打印素模',side:'侧面',back:'背面',explode:'分件',interior:'内腔'}
export const colors={original:'参考涂装',clay:'原色',milk:'奶油',coral:'珊瑚',indigo:'靛蓝'}
export const bodies={stand:'并足',cloud:'枕云',tide:'星潮斗篷'}
export const statusName={open:'刚许下的愿望',later:'留着以后再说',agreed:'约好了',worn:'穿过了',declined:'放下了'}
export function closet(u){
  const {catalog,state:s}=u,w=s.world
  const wish=w.wishes.findLast(x=>!['worn','declined'].includes(x.status))
  const m=catalog.models.find(x=>x.id===u.model)
  const live=w.wear?.model===m.id
  const models=catalog.models.filter(q=>q.body===m.body)
  const view=u.view
  return `<div class="frame subpage">
    ${title('愿望衣橱',w.wear?'现在穿着 · '+w.wear.label+' · '+bodies[w.wear.body]:'今天穿着原来的小白壳',
      cmd('wishlog',I('heart',16)+' 愿望簿','soft')+cmd('magnet',I('scan',17)+' 识别外壳','primary'))}
    ${wish?`<button class="wishbox" data-do="openWish:${wish.id}">${tile(wish.track,24)}<div><small>${esc(w.name)} · ${statusName[wish.status]}</small><strong>${esc(wish.line)}</strong></div><span>查看愿望 ${I('next',15)}</span></button>`:''}
    ${fieldNotice(s)}
    <div class="closetgrid">
      <section class="viewer panel">
        <div class="vbar">${Object.entries(views).map(([k,v])=>cmd('view:'+k,v,k===view?'vactive':'')).join('')}</div>
        <div class="vstage">
          ${view==='mesh'?`<div id="viewer3d"></div>`:`<button class="photo-btn" data-do="zoom"><img class="photo" src="/models/${m.id}/${view}.${u.defs.media.previews}" alt="${m.title} · ${views[view]}">${I('fullscreen',20)}</button>`}
        </div>
        ${view==='mesh'?`<div class="viewercontrols">
          <div class="row"><div class="paints">${Object.entries(colors).map(([k,v])=>cmd('paint:'+k,'','swatch '+k+(u.paint===k?' on':''),'aria-label="'+v+'" title="'+v+'"')).join('')}</div>
          <span>${colors[u.paint]} · 可拖动环视</span>${btn('recenter','reset','复位视图','iconbtn tiny')}</div>
          <div class="ranges"><label>拆分 <input aria-label="拆分" type="range" min="0" max="100" value="0" data-range="split"></label>
          <label>转头 <input aria-label="转头" type="range" min="-50" max="50" value="0" data-range="spin"></label>
          <label>缩放 <input aria-label="缩放" type="range" min="0.7" max="2.3" step=".05" value="1" data-range="zoom"></label></div>
        </div>`:''}
        <small class="viewhint">${view==='mesh'?'模型按实物网格显示。涂装为预览，转头角度仅用于观察。':'来自这套装配模型的渲染图。彩色效果需要另行上色。'}</small>
      </section>
      <aside class="panel library">
        <h2>${esc(m.title)}</h2>
        <div class="modelstrip">${models.map(x=>cmd('model:'+x.id,`<img src="/models/${x.id}/cover.${u.defs.media.previews}" alt=""><span>${esc(u.defs.titles[x.head])}</span>`,x.id===u.model?'sel':'' )).join('')}</div>
        <div class="row"><b>衣身</b>${segment('body',bodies,m.body)}</div>
        <div class="specs">
          <div><span>成品尺寸</span><b>${m.mm.map(n=>Math.round(n)).join(' × ')} mm</b></div>
          <div><span>试切片估算</span><b>${m.grams.toFixed(1)} g · ${Math.floor(m.seconds/3600)} 小时 ${Math.floor(m.seconds%3600/60)} 分</b></div>
          <div><span>识别磁铁</span><b>衣身内侧 · ${m.holes.length} 颗</b></div>
        </div>
        <div class="wrap">${cmd(live?'removeWear':'puton',I('shirt',17)+(live?'换回原来的壳':u.lab?'试穿到副本':'手动确认穿上'),'primary grow')}
        ${cmd('guide',I('box',17)+' 装配与试印','outline grow')}</div>
        <p class="subtle">${I('info',14)} A1 mini · 0.4 mm · PLA。已核对数字模型，尚未做实机试装。</p>
        <div class="row">${cmd('brief','导出创作资料 '+I('download',15),'textbtn')}${cmd('magnet','磁场登记 '+I('next',15),'textbtn')}</div>
      </aside>
    </div>
  </div>`
}
