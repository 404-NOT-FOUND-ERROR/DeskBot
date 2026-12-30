import {receipt} from './strand.js'
import {objects,skies,storedLetter,sources,tagName} from './omens.js'

// These are annotations for the fictional fixtures in scripts/daybook.mjs.
// They must never be inferred from an unknown real-world headline.
const motive={
 discover:'远处的望远镜看见了新的星群',
 art:'有人开了一场肖像画展',
 migration:'候鸟越冬多了一条新路',
 relay:'有人同队友一起跑完接力',
 music:'一座剧院开始演奏新曲子',
 seed:'远方的兰花第一次开了',
 contest:'跑道上多了一项纪录',
 detour:'有条航线临时绕了弯',
 return:'一艘飞船完成了回航',
 comet:'到了往年英仙座流星雨活跃的时节',
 full:'月亮快圆了',
 sun:'夏天的白昼比夜晚长',
 hearth:'中午有人说，想在下班后留碗热汤给小满'
}
export const posts=['6','3','10','local','0']
export const postalDay=d=>d.day===1?'8 月 12 日':d.day===2?'次日':'8 月 '+(11+d.day)+' 日'
const hour=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai',hourCycle:'h23'})
const stamp=r=>(r.day===1?'':postalDay(r)+' ')+hour.format(r.at)
const list=w=>w.tidings.recent
const title=k=>k==='local'?'只看天色':k==='0'?'只收桌边':k+' 件上限'
const stage={waiting:'送到',kept:'拾起',shared:'转交',made:'做成',gone:'离开'}
export function postOptions(index,key){
 return posts.map(k=>{
   const d=index[k]
   const label=d.people?d.out+' 件 · '+d.people+' 人捡到':'外界暂停 · 桌边 1 件'
   return [k==='local'?'moon':k==='0'?'heart':+k,title(k),label,'post/'+k,k===key]
 })
}
export function postRows(world,names,places){
 const notes=list(world)
 return notes.flatMap(d=>d.route.map((q,i)=>{
    const r=receipt(d,i,names),v=objects[d.k]
    const personal=d.owner!==undefined
    const external=Object.hasOwn(sources,d.src)
    const txt=motive[d.k]
    const from=skies[d.carrier][0]
    const note=personal?'桌边捎话':external?'模拟来信':tagName(d)
    const recipient=d.find?names(d.find.who):''
    r.tag=note
    if(q.kind==='waiting'){
       r.story=personal?'午间有人想为小满留一碗热汤。这件桌边的心意单独算。':
          (txt?txt+'。':'')+v.text
    }else if(q.kind==='kept'){
       if(personal)r.title=recipient+'拆开了桌边的心意'
       const delta=(q.tick-d.tick)/2
       const when=delta===.5?'半个钟头':delta+' 个小时'
       r.story=personal?recipient+'走到'+places(q.place)+'才有空，揣好暖面团，继续忙手边的事。':
         v.item+'在'+places(q.place)+'等了'+when+'，'+recipient+'正好路过，才把它带走。'
    }else if(q.kind==='shared'){
       r.story='在'+places(q.place)+'碰面时，'+names(q.who)+'看出了'+v.item+'的另一种用法。'
    }else if(q.kind==='made'){
       r.story=personal?'午间从桌边捎来的心意，终于在'+places(q.place)+'有了形状。':
          (d.find.who!==d.work.who?recipient+'转交的':from+'捎来的')+v.item+'，在'+places(q.place)+'派上了用场。'
    }
    return r
 })).sort((a,b)=>a.id-b.id)
}

export function postFacts(world,r,paper,key,rows,names,places,e){
 const notes=list(world),d=storedLetter(world,r.delivery)
 const v=objects[d.k]
 const text=paper.local?'只保留本机历法、月相和镇内天色，上限仍为 10 件。':
   key==='0'?'外界的来物暂停。桌边捎话照常。':
   '分三次送来 '+paper.read+' 个虚构标题，去重、按主题筛过剩下 '+paper.classified+' 条。它们还要同当天的天象一起排队。'
 const along=d.route.map(q=>{
    const i=rows.findIndex(p=>p.id===q.id)
    const what=q.kind==='waiting'?skies[d.carrier][0]:q.kind==='gone'?(d.find?'旧物箱':'无人拾取'):names(q.who)
    const state=q.id===r.id?' aria-current="true"':''
    return `<button data-route="post/${key}/${i}"${state}><time>${stamp(q)}</time><b>${e(what)} · ${stage[q.kind]}</b><span>${e(places(q.place))}</span></button>`
 }).join('')
 const sent=notes.map(t=>{
    const i=rows.findIndex(q=>q.id===t.id)
    return `<button data-route="post/${key}/${i}"${t.id===d.id?' aria-current="true"':''}><time>${stamp(t)}</time><b>${e(objects[t.k].item)}</b><span>${e(t.owner!==undefined?'桌边':t.find?names(t.find.who):'错过')}</span></button>`
 }).join('')
 const hint=Object.hasOwn(sources,d.src)?'虚构标题 · '+tagName(d):tagName(d)
 const who=d.owner!==undefined?'单独捎给'+names(d.owner)+'，不占外界的名额。':d.reason
 const count=paper.out?'这次有 '+paper.people+' 位居民捡到 '+(paper.out-paper.missed)+' 件来物，转手 '+paper.shared+' 次。'+(paper.missed?paper.missed+' 件无人拾取。':'')+(paper.shelved?paper.shelved+' 件暂时用不上，存进旧物箱。':''):'午间的一句话就够了。'
 return `<small>${e(hint)}　/　${postalDay(r)}　${hour.format(r.at)}</small>
   <h2>${e(v.item)} → ${d.work?e(v.work):d.find?'旧物箱':'无人拾取'}</h2>
   <p>${e(motive[d.k]||v.text.replace(/。$/u,''))}。${e(who)}</p>
   <div class="postLinks" aria-label="这件来物的去向">${along}</div>
   <h3>8 月 12 日 · 外界 ${paper.out} 件，桌边 1 件</h3>
   <p>${text}${count}</p>
   <div class="postLinks" aria-label="这一天的来物">${sent}</div>
   <p class="archive">五次推演从同一个早晨开始，中午都给小满捎了话。每天 6:30 到 21:30 自动投递，至少相隔 90 分钟。信件可能到第二天才用上，也可能被搁置。所有来源都在本地模拟，流星雨和月相只取大致时节。这段回看不会更改你的设置或存档。</p>`
}
