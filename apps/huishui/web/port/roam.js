import {anEntry,banks,phases,workshop,treatments} from './survey.js'
import {openTerrain,phasesOf} from './commons.js'
import {objects,skies} from './omens.js'
import {messengers,postInSky,isFlying} from './nightmail.js'
// A camera which reads the town, never writes it. Shots come from a live
// shift, a real fair, or a quiet stretch of coast. There's no staged visitor.
import {partners} from './conversations.js'
import {topic} from './perspectives.js'
import {districts, outNames, outposts} from './districts.js'
import {customs,cornerPages,inWindow} from './traditions.js'
import {plants,activePlants} from './paperplants.js'
import {episodes,fieldsByName} from './almanac.js'
import {railCaption} from './tramline.js'
import {ateliers,signature} from './shopbook.js'
import {noteFor} from './oddities.js'
import {intention, role, parties} from './guild.js'
import {place as core, title, hm} from '../town/ui.js'
const places = k => outNames[k] || districts[k]?.name || fieldsByName[k] || core(k)
const journey = [
  'notice',
  'bank',
  'promenade',
  'west',
  'delivery',
  'train',
  'windows',
  'north',
  'grotto',
  'host',
  'parcel',
  'dune',
  'east',
  'buds',
  'quay',
  'delivery',
  'south',
  'marsh',
  'skiff',
  'lift',
  'porch',
  'housework',
  'corners',
  'people',
  'bridge',
  'plain',
  'pan',
  'glacier'
]
const scenic = {
  plain:'低草在枕木间摇晃，绕草场一周恰好经过四站',
  marsh:'莲叶船绕着潟湖航行，晚潮把发光的水母带进港湾',
  dune:'一条驼道穿过红岩和日轮石门，在月牙泉岔成两支',
  glacier:'湖心的冰比边上的薄，隔着冰面能望见星光',
  west: '从金黄的麦田，沿着风磨走到苹果园',
  north: '循着瀑布的声音，沿云栈走到山钟脚下',
  east: '沿礁岸看潮水，绕过塔下的盐仓',
  south: '花街穿过公寓和剧场，一直伸到海边'
}
export function director() {
  let active = false,
    hold = false,
    cursor = 0,
    seen = '',
    lastWorker = -1,
    lit=0,figures=0,petals=0,personCount=0,
    flight=0,wild=null,
    flats=0,ash=0,found=0,called=0,
    program=null,parkPos=0,
    shot = null,
    stamp = 0,
    elapsed = 0,
    night = false
  const runTime = () => shot?.duration ?? 12
  function show(w, d, force = false) {
    if(program?.length){
      const i=cursor++%program.length
      return {lens:'look',key:program[i],duration:10.6,park:i+1,stops:program.length}
    }
    const {stage, residents} = d,
      a = w.street?.current
    const live = stage.party
    const key = live && live.key + ':' + live.at
    const hour = new Date(w.at + w.tz * 60000).getUTCHours()
    night = hour < 6 || hour >= 19
    const parcel=postInSky(w)
    if(isFlying(w,parcel)&&parcel.id!==flight){
       flight=parcel.id
       return {lens:'flight',key:parcel.id,parcel,duration:28.6}
    }
    if (live?.phase === 'show' && seen !== key && (!force || elapsed >= 3)) {
      const q = parties[live.key]
      seen = key
      return {lens: 'site', key: q.site, duration: Math.max(5, 12 - (stage.t - live.started)), show: live.key}
    }
    const happening=d.air?.active
    if(!d.trial&&happening&&happening!==wild&&!happening.done&&episodes[happening.k].duration-happening.t>5){
      wild=happening
      return {lens:'happening',key:happening.k,duration:Math.min(19,episodes[happening.k].duration-happening.t)}
    }
    for (let i = 0; i < journey.length; i++) {
      const type = journey[cursor++ % journey.length]
      if(type==='promenade'&&d.walks?.length)
        return {lens:'look',key:d.walks[parkPos++%d.walks.length].key,duration:11}
      if (type === 'notice' && a && ['open', 'after'].includes(a.phase))
        return {lens: 'site', key: a.place, notice: a.token, duration: 10}
      if(type==='bank'){
        const recent=w.estates?.log.findLast(r=>r.lot&&r.id>ash&&w.tick-r.tick<34&&!['draftHouse','drawCommon'].includes(r.type))
        if(recent){
           ash=recent.id
           return {lens:'quayhouse',key:recent.lot+'.'+recent.id,entry:recent.id,duration:10}
        }
        const sailing=w.estates?.passage
        if(sailing)return {lens:'quayhouse',key:sailing.from+'.sail',pass:sailing.depart,duration:10}
        const land=Object.values(w.estates?.lands||{})
        if(land.length)return {lens:'quayhouse',key:land[flats++%land.length].k,duration:10}
      }
      if(type==='parcel'){
         const r=w.tidings?.recent.findLast(d=>d.id>found&&d.owner===undefined&&w.tick-d.tick<24)
         if(r){
            found=r.id
            return {lens:'drift',key:r.id+'.0',delivery:r.id,duration:9}
         }
      }
      if(type==='housework'){
         const h=w.estates?.log.findLast(r=>!r.lot&&r.id>called&&w.tick-r.tick<76&&['furnish','openRoom','hospitality'].includes(r.type))
         if(h){
            called=h.id
            return {lens:'studio',key:h.owner+'.'+h.id,entry:h.id,duration:10}
         }
      }
      if (type === 'delivery') {
        const moving = residents.filter(a => a.walk.route && !a.walk.hidden && a.id !== lastWorker)
        const pick =
          moving
            .filter(a => a.cargo)
            .sort((a, b) => b.parcel.legs.length - a.parcel.legs.length || a.since - b.since)[0] || moving[0]
        if (pick) {
          lastWorker = pick.id
          return {lens: 'follow', key: pick.id, duration: 13}
        }
      }
      if(type==='corners'){
        const open=cornerPages(w).filter(q=>inWindow(w,q))
        if(open.length)return {lens:'keepsake',key:open[figures++%open.length].k,duration:10}
      }
      if(type==='buds'){
        const gardens=activePlants(w).filter(m=>m.flower).sort((a,b)=>b.flower-a.flower)
        if(gardens.length)return {lens:'plant',key:gardens[petals++%gardens.length].k,duration:11}
      }
      if(type==='windows'){
        const lights=Object.values(w.windows?.displays||{}).sort((a,b)=>b.id-a.id)
        if(lights.length)return {lens:'window',key:lights[lit++%lights.length].shop,duration:10}
      }
      if(type==='people'){
        const dates=[...partners(w)].filter(([i,m])=>i<m.who)
        if(dates.length)return {lens:'follow',key:dates[personCount++%dates.length][0],duration:13}
        const folks=w.people.filter(p=>p.id&&p.action!=='sleep').sort((a,b)=>
          Number(b.lastCoop===w.tick)-Number(a.lastCoop===w.tick)||b.last-a.last)
        if(folks.length)return {lens:'follow',key:folks[personCount++%folks.length].id,duration:11}
      }
      if (type === 'host' && w.people[0].action !== 'sleep') return {lens: 'follow', key: 0, duration: 11}
      if (type==='train'&&d.line?.trams)return {lens:'cab',key:Math.floor(cursor/journey.length)%2,duration:15}
      if (type==='skiff')return {lens:'skiff',key:Math.floor(cursor/journey.length)%2,duration:16}
      if (type==='lift')return {lens:'lift',key:Math.floor(cursor/journey.length)%2,duration:12}
      if (scenic[type]) return {lens: 'district', key: type, duration: 11}
      if (type === 'quay') return {lens: 'site', key: night ? 'beacon' : 'boats', duration: 10}
      if (type === 'grotto') return {lens: 'site', key: night ? 'belfry' : 'grotto', duration: 9}
      if (type === 'porch') {
        const last = w.street?.history.findLast(a => a.open && !a.canceled && w.tick - a.open < 144)
        if (last) return {lens: 'site', key: last.place, porch: last.token, duration: 9}
        return {lens: 'site', key: night ? 'inn' : 'florist', duration: 8}
      }
      if (type === 'bridge') return {lens: 'bridge', duration: 10}
      if (type === 'pan') return {lens: 'pan', duration: 13}
    }
    return {lens: 'pan', duration: 12}
  }
  function caption(w, d) {
    if (!shot) return null
    const {key, lens} = shot
    let head = '',
      line = ''
    if(lens==='look'){
      const region=d.walks?.find(r=>r.key===key)
      if(region){
        head=region.name+' · '+region.title
        line=region.caption
        if(shot.park)return {head,line,time:shot.park+' / '+shot.stops,held:hold,fraction:Math.min(1,elapsed/runTime())}
      }
    }
    if(shot.entry){
      const r=anEntry(w,shot.entry)
      return {head:r?.title||'沿岸筑屋记',line:r?.story||'书页已经翻过去了。',time:r?'第 '+r.day+' 天 '+hm(r.at):hm(),held:hold,fraction:Math.min(1,elapsed/runTime())}
    }
         if(shot.pass){
        const t=w.estates?.passage
        const on=t?.depart===shot.pass
        return {head:on?'潮背龟正绕过群岛':'潮背龟抵岸了',line:on?banks[t.from].name+'到'+banks[t.to].name+'，还要游 '+(t.due-w.tick)/2+' 小时。':'海上只剩几圈白浪。',time:hm(),held:hold,fraction:Math.min(1,elapsed/runTime())}
     }
     if(lens==='quayhouse'){
        const r=w.estates?.lands[key]
       if(r){
         const p=openTerrain(r),q=banks[key]
         head=q.name+' · '+(r.damage?'正在修复':r.phase===6?p?.name||workshop(r).cottage:phasesOf(r,phases)[r.phase])
         line=r.damage?treatments[r.damage.type][0]+'。修完以后才会重新开门。':r.phase<6?q.note:p?
           (r.bundle?'材料箱里留着'+p.item+'，下一位来借料的是谁呢？':p.prompt):title(r.who)+'把家里的手艺带到了这里。'
       }
    }
    if(lens==='drift'){
       const r=w.tidings?.recent.find(v=>v.id===shot.delivery)
       if(r)return {head:skies[r.carrier][0]+' · '+objects[r.k].item,line:objects[r.k].text,time:hm(r.at),held:hold,fraction:Math.min(1,elapsed/runTime())}
    }
    if(lens==='flight'){
      const q=shot.parcel,g=q.route[d.nightPost?.part??0]
      head='夜邮重映 · '+(g?ateliers[g.shop].name:messengers[q.shape].name)
      line=g?title(g.by)+'画的「'+g.title+'」，由'+signature(g)+'一起挂上屋檐。':
        d.nightPost?.part===3?'看，三点灯火飞到广场了。':messengers[q.shape].quote
      return {head,line,time:hm(q.at),held:hold,fraction:Math.min(1,(d.nightPost?.time||0)/runTime())}
    }
    if(lens==='keepsake'){
      const q=cornerPages(w).find(q=>q.k===key&&inWindow(w,q))
      head=places(customs[key].place)+' · '+customs[key].name
      line=q?title(q.a)+'和'+title(q.b)+'第三次赴约做完的。'+customs[key].trace:'这件东西已经从街边收起来了。'
    }
    if(lens==='plant'){
      const m=w.gardens?.plots[key]
      head=episodes[key].where+' · '+plants[key].name
      line=m?title(m.a)+'和'+title(m.b)+'把画稿折成了纸种。'+plants[key].clue:'花瓣已经收进册子里。'
    }
    if(lens==='window'){
      const q=w.windows?.displays[key]
      if(q){
        head=ateliers[key].name+' · '+q.title
        line=title(q.by)+'画稿，'+signature(q)+'一起挂灯。看看灯座上的'+q.motif+'。'
      }else head=places(key)
    }
    if(lens==='cab'){
      const c=d.line.trams[key]
      head=c.name;line='风筝原环线　'+railCaption(c)
    }
    if(lens==='skiff'){head='潮萤泽的莲叶渡船';line='红菱和月白相隔半圈，从青莲渡出发，一路捎客到听潮埠'}
    if(lens==='lift'){head='镜雪峰缆车';line='松林散开，能看见山下的白桦站和冰湖'}
    if(lens==='happening'){
      head=episodes[key].title
      line=d.air?.active?.k===key?noteFor(d.air.active):episodes[key].line[3]
    }
    if (lens === 'district') {
      head = places(key)
      line = scenic[key]
    }
    if (lens === 'site') {
      const a = w.street?.current
      head = places(key)
      if (shot.show) {
        const topic = parties[shot.show]
        const q = d.stage.party
        head = topic.title + ' · ' + head
        line =
          q?.key === shot.show && q.phase === 'show'
            ? topic.story
            : d.stage.lastParty?.reason && d.stage.lastParty.key === shot.show
              ? '这次先散了，大家回去忙了。'
              : topic.line
      } else if (shot.notice && shot.notice === a?.token) {
        head = a.title + ' · ' + head
        line = a.phase === 'open' ? a.story : a.after
      } else {
        const last = w.street?.history.findLast(
          a => a.place === key && a.open && !a.canceled && w.tick - a.open < 144
        )
        line = last?.after || outposts[key]?.[10] || '到门口看看有什么新鲜事。'
      }
    }
    if (lens === 'follow') {
      if (key<20) {
        const p = w.people[key]
        head = title(key) + ' · ' + places(p.place)
        const other=partners(w).get(key)
        if(other)head=title(key)+'和'+title(other.who)+' · '+places(p.place)
        line=other?topic(other.e)+'。'+p.doing:p.doing
      } else {
        const person = d.residents[key - 20],
          j = role(key)
        head = j.name + ' · ' + j.job
        line = intention(person, d.stage, places)
      }
    }
    if (lens === 'bridge') {
      head = '月牙桥'
      line = w.tide?.pond?.lamps?.some(Boolean) ? '自己挂的鱼灯，还在桥边轻轻晃着。' : '从这里能望见流光池。'
    }
    if (lens === 'pan') {
      head = '洄水街'
      line = night ? '大半扇窗已经暗了，远处还有一班人没收工。' : '沿着集市往上走，能看见观星台的金色尖顶。'
    }
    return {head, line, time: hm(), held: hold, fraction: Math.min(1, elapsed / runTime())}
  }
  const next = (w, d, manual = true) => {
    shot = show(w, d, !manual)
    elapsed = 0
    stamp = performance.now()
    return shot
  }
  return {
    get active() {
      return active
    },
    get held() {
      return hold
    },
    start(w, d, reduced = false, startHere = null) {
      program=null
      if(startHere!=null&&d.walks?.length) {
        const keys=d.walks.map(r=>r.key)
        const i=Math.max(0,keys.indexOf(startHere))
        program=keys.slice(i).concat(keys.slice(0,i))
      }
      parkPos=0
      active = true
      hold = reduced
      cursor = 0
      seen = ''
      lastWorker = -1
      lit=personCount=0
      flight=0;wild=null;flats=ash=found=called=0
      return next(w, d)
    },
    stop() {
      active = false
      program=null
      shot = null
    },
    toggle() {
      stamp = performance.now()
      hold = !hold
    },
    next,
    caption,
    pulse(w, d, freeze) {
      if (!active) return
      const now = performance.now()
      if (!hold && !freeze) elapsed += Math.min(0.8, (now - stamp) / 1000)
      stamp = now
      if (hold || freeze) return
      if(program?.length)return elapsed>=runTime()?next(w,d,false):undefined
      if(shot?.lens==='flight')return !d.nightPost||d.nightPost.done?next(w,d,false):undefined
      if(isFlying(w)&&postInSky(w).id!==flight&&elapsed>1.8)return next(w,d,false)
      const q = d.stage.party,
        key = q && q.key + ':' + q.at
      const a=d.air?.active
      if(elapsed>6.5&&a&&!a.done&&a!==wild&&a.t<9)return next(w,d,false)
      if (elapsed >= runTime() || (elapsed > 4.1 && q?.phase === 'show' && seen !== key)) return next(w, d, false)
    }
  }
}
