import {I,esc,cmd,btn,input,field,form,pick,segment,pill,stamp,clock,date,blank,tile,iconOf} from './ui.js'
import {title} from './world.js'
import {statusName} from './closet.js'
export const variants={bench:'改变工坊设备数量',rain:'连续下雨一天',clear:'放晴一天',friend:'改变赴约意愿',letter:'收到有关种子的信',signal:'出现流星雨',same:'条件完全不变'}
export const semantics=['番茄钟时间到','闹钟时间到','休息时间到','主动问近况']
const answers=['只说结果','固定口吻','带着生活']
export function comparison(c,tz){
  if(!c)return blank('同一个起点，两种走法','对照不会把结果写进存档。')
  return `<div class="comparer">
    <p class="subtle">${stamp(c.start,tz)} 至 ${stamp(c.end,tz)} · ${esc(variants[c.variant])}</p>
    <div class="trialcols">${['a','b'].map((k,i)=>`<article>
      <b>${i?'改变后':'原来的生活'}</b>
      <strong>${esc(c[k].project||c[k].action)}</strong>
      <p>送出 ${c[k].totals.completed} 件 · 返工 ${c[k].totals.failed} 次</p>
      <p>赴约 ${c[k].totals.kept} 次 · 材料失效 ${c[k].totals.spoiled} 份</p>
      <small>${c[k].hash}</small></article>`).join('')}</div>
    ${c.divergence?`<div class="accentbox"><b>${stamp(c.divergence.at,tz)} 第一次走向不同</b>${['a','b'].map((k,i)=>`<p>${i?'改变后':'原来'} · ${esc(c.divergence[k].doing)}，手里有 ${c.divergence[k].materials} 份材料。${esc(c.divergence[k].why)}</p>`).join('')}</div>`:`<p class="muted">${c.a.hash===c.b.hash?'相同起点与条件，回放结果完全一致。':'本次观察期内，行动、项目和存料未出现分歧。其他记录可能有变化。'}</p>`}
  </div>`
}
export function phrases(u){
  return `<div class="phrasegrid">${(u.preview||[]).map((r,i)=>`<div><small>${r.mode} · ${answers[i]}</small><p>${esc(r.fallback)}</p>${r.fact?`${cmd('source:'+r.fact.id,'看出处 · '+stamp(r.fact.at,u.state.world.tz)+' '+I('next',13),'textbtn')}`:''}</div>`).join('')}</div>`
}
export function lab(u){
  if(!u.lab)return `<div class="frame subpage">
    ${title('实验室','加快另一份时间，看看日子会怎么过。')}
    <div class="labwelcome">
      <div class="worldhero" style="background-image:url(/art/orbit.png)"><div class="location">${I('flask',17)} 平行的一天</div></div>
      <div class="panel"><h2>用一份独立存档试试看</h2>
        <p>第一次打开时，小满已独自生活了十二天。看看它为什么许愿，试穿一套外壳，或从一个决定分出两条不同的人生。</p>
        <p class="muted">实验中可以改时间、规则和倾向。日常的提醒仍使用真实时间，副本的闹钟和小智信号只在本地演示。</p>
        <div class="wrap">${cmd('lab','进入实验副本 '+I('arrow'),'primary')}${cmd('fork','从今天复制','outline')}</div>
      </div>
    </div>
    <div class="row below"><h2>日常使用回顾</h2>${cmd('statistics','查看本机记录 '+I('next',16),'textbtn')}</div>
  </div>`
  const w=u.state.world
  return `<div class="frame subpage">
    ${title('实验室','所有页面都在副本中。围绕同一个问题，每次只改一个条件。',
      cmd('fork','复制日常','soft')+cmd('resetLab',I('reset',16)+' 新实验','outline')+cmd('snapshots',I('resetclock',16)+' 存档','primary'))}
    <div class="labgrid">
      <section class="panel labdaily">
        <div class="row"><h2>${I('globe')} ${esc(w.p.name)} · 第 ${w.totals.days+1} 天</h2><a href="#world" class="textbtn">进入小世界 ${I('next',15)}</a></div>
        <p>${esc(w.name)} · ${esc(w.doing)}。${w.side?.active?'最近，'+esc(w.side.active.plan)+'。':w.project&&!w.doing.includes(w.project.obj)?'眼下想做一件'+esc(w.project.obj)+'。':''}</p>
        <div class="wrap">${cmd('jump:25','+ 25 分钟','soft')}${cmd('jump:43200','+ 30 天','soft')}${cmd('advance','自定义快进','outline')}${cmd('why','查看选择','outline')}</div>
        <div class="row asidefoot">${cmd('traits','动机与偏好 '+I('next',15),'textbtn')}${cmd('editWorld','设计地区 '+I('next',15),'textbtn')}${cmd('sendSignal','外来消息 '+I('next',15),'textbtn')}</div>
      </section>
      <section class="panel labdaily">
        <div class="row"><h2>${I('heart')} 愿望与换装</h2><a href="#closet" class="textbtn">打开衣橱 ${I('next',15)}</a></div>
        <p>${w.wishes.length?esc(statusName[w.wishes.at(-1).status]+' · '+w.wishes.at(-1).line):'还没想好。让它经历一些自己的事。'}</p>
        <div class="wrap">${cmd('wishlog','看看愿望的来由','soft')}${cmd('magnet','模拟磁场登记','outline')}</div>
        <div class="row asidefoot">${cmd('statistics','回执与打扰记录 '+I('next',15),'textbtn')}${cmd('study','接续实验 '+I('next',15),'textbtn')}</div>
      </section>
      <section class="panel labpanel">
        <h2>${I('flask')} 如果当时</h2>
        <form data-form="compare" class="inlineform"><select name="variant" aria-label="改变的条件">${pick(variants,u.variant)}</select><select name="hours" aria-label="观察时长">${pick({24:'一天',72:'三天',168:'一周',720:'一个月'},String(u.span))}</select><button class="primary">对照</button></form>
        <div id="compareout">${comparison(u.comparison,w.tz)}</div>
      </section>
      <section class="panel labpanel">
        <h2>${I('talk')} 同一声提醒</h2>
        <div class="inlineform"><select id="semantics" aria-label="模拟设备语义">${pick(Object.fromEntries(semantics.map(x=>[x,x])),u.semantic)}</select>
        ${cmd('sendDemo','模拟送达','primary')}</div>
        <div id="phraseout">${phrases(u)}</div>
        <p class="muted">可以只说结果。安静时段、没有新经历或刚说过时，会收起后半句。</p>
        <div class="row">${cmd('seeJSON','查看语义数据 '+I('next',15),'textbtn')}${cmd('settings','调整表达 '+I('next',15),'textbtn')}</div>
      </section>
    </div>
    </div>`
}
