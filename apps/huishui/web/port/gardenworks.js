// Project existing events onto a small number of *reserved* lots. No save
// migration, additional inventory, calendar timer or invented resident action.
// Stats are monotonic within a history. Rewinding a history also rewinds the
// facade; changing a landscape code does not change a single resident stat.
import {group,box,cyl,rod,bar,ball,star,merge,clear,cream,brass,wood,gold} from './form.js'
import {chance} from './basin.js'
import {objects} from './omens.js'
import {relic} from './relics.js'

const trades={
  wheel:['work','工坊开工','maker',12],
  carousel:['ready','做成物件','baker',21],
  mill:['trade','交换材料','baker',2.6],
  palmhouse:['help','街坊互助','botany',13],
  orrery:['project','共建出工','sky',3]
}
export const phases=['留地','打地基','上梁','开门']
export function allotment(seed,r) {
  const rng=chance(seed,r.key+'/building')
  const sites=r.sites.filter(o=>o.kind==='shop'||o.kind==='cabin')
  const [event,label,field,per]=trades[r.feature]
  const lots=[]
  // Most of the high street is established before the new annex is begun.
  const n=sites.length>5?2:sites.length>1?1:0
  for(let i=0;i<n;i++){
    const plot=sites.splice(Math.floor(rng()*sites.length),1)[0]
    const goal=Math.ceil(per*(5.84+7.643*rng()+i*7.198))
    lots.push({id:plot.id,event,goal,label,field})
  }
  return {event,label,field,lots}
}
export function milestones(allocation,w) {
  const {event,label,field,lots}=allocation
  const credit=w.stats?.[event]||0
  const news=w.tidings?.kept?.slice().reverse().find(m=>m.field===field&&objects[m.k]&&
    m.tick<=w.tick&&w.tick-m.tick<48*5)
  const plans=lots.map(l=>{
    const ratio=credit/l.goal
    const phase=ratio>=1?3:ratio>=.709?2:ratio>=.379?1:0
    const next=[.379,.709,1,1][phase]
    return {...l,phase,remaining:Math.max(0,Math.ceil(l.goal*next)-credit)}
  })
  const here=plans.find(o=>o.phase<3)
  const text=here?'街屋正在'+phases[here.phase]+'。再有 '+here.remaining+' 次'+label+'，就能'+phases[here.phase+1]+'。':
    lots.length?'新街屋都开了门。镇上已有 '+credit+' 次'+label+'。':'这里留着一片不盖房的草地。'
  return {text,credit,plans,news}
}
export function construction(grouping,kind,ink){
  const planks=group(grouping),found=group(grouping),frame=group(grouping)
  const x=kind==='shop'?1.47:1.301,z=x-.168
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      cyl(planks,wood,x*s,.079,z*t,.058,1.136,.09,8)
      cyl(planks,cream,x*s,.526,z*t,.077,.167,.077,8)
      box(frame,wood,x*s,1.457,z*t,.163,2.58,.163)
    }
    box(planks,ink,x*s,.464,z,.267,.143,.097)
    rod(planks,gold,[-x,.446,z*s],[x,.446,z*s],.032)
    rod(planks,gold,[s*x,.446,-z],[s*x,.446,z],.032)
    bar(frame,wood,[-x*s,2.71,z*s],[0,3.792,z*s],.157)
    bar(frame,wood,[x*s,2.71,z*s],[0,3.792,z*s],.157)
    box(frame,wood,x*s,2.74,0,.194,.172,z*2+.383)
    box(frame,wood,0,2.74,z*s,x*2+.353,.142,.164)
    box(frame,cream,0,1.428,z*s,x*2+.143,.114,.117)
    bar(frame,wood,[x*s,.336,-z],[x*s,2.727,z],.116)
    box(frame,ink,0,2.321,z*s,2*x-.17,.586,.094)
  }
  box(frame,wood,0,3.807,0,.149,.163,z*2+.444)
  for(let i=-3;i<=3;i++) {
    const t=group(frame,0,2.193,z+.066)
    box(t,i%2?cream:gold,i*x*.224,.1,0,.124,.526,.071).rotation.z=.389
  }
  for(let i=0;i<5;i++)box(planks,i%2?0xc67443:0x88483a,-x*.26,-.012+i*.095,.294,1.662,.101,.616,.094)
  const sign=group(planks,x*.56,0,z*.768)
  cyl(sign,wood,0,.536,0,.064,1.367,.087,8)
  box(sign,ink,0,1.142,0,.853,.564,.11)
  star(sign,gold,0,1.146,.071,.233)
  box(found,wood,0,-.316,0,2*x+.239,1.054,2*z+.168)
  for(let j=-3;j<=3;j++)
    box(found,j%2?0xba8754:0xb67649,0,.245,z*j*.275,2*x+.322,.133,z*.268)
  box(found,cream,0,.389,z-.03,x*2+.206,.211,.136)
  for(const t of [found,planks,frame])merge(t)
  return phase=>{
    planks.visible=phase<3
    found.visible=phase===1||phase===2
    frame.visible=phase===2
  }
}

export function annex(town,base,plot,allocation,paint){
  if(!allocation.lots.some(s=>s.id===plot.id))return {shell:base}
  // The exterior group may be hidden for a camera cut; child visibility
  // belongs to the construction phase and cannot be undone by that cut.
  const shell=group(base)
  const change=construction(base,plot.kind,paint.ink)
  const setPhase=v=>{
    shell.visible=v===3
    change(v)
  }
  return {shell,setPhase}
}

export function workSigns(r,plot,ink) {
  if(!plot)return ()=>{}
  const side=plot.item.variation%2?-1:1
  const deck=group(plot.shell,side*.837,2.517,plot.item.kind==='shop'?1.83:1.636)
  deck.name=r.name+' · 借展'
  deck.visible=false
  box(deck,wood,0,0,0,1.098,.115,.881)
  box(deck,ink,0,.023,.397,1.121,.124,.123)
  for (const s of [-1,1]) {
    rod(deck,brass,[s*.373,-.379,-.377],[s*.373,0,.31],.036)
    ball(deck,gold,s*.46,.037,.43,.067)
  }
  merge(deck)
  const shelf=group(deck,0,.452,.014)
  const spin=group(shelf)
  let last=null,run
  const show=m=>{
    deck.visible=!!m
    if(last===(m?.k??null))return
    clear(spin)
    last=m?.k||null
    run=last?relic(spin,last,true,.647).userData.sample:null
  }
  show.turn=t=>run?.(t)
  return show
}

export function dailyParks(stages,guests) {
  const ledger=new Map()
  function sync(w,local) {
    for (const {r,allocation,construction,hang,flight} of stages){
      if(flight){
        flight.climate(w)
        ledger.set(flight.pass.key,{caption:flight.pass.caption+' · 山野风口',flight:flight.pass})
      }
      const progress=milestones(allocation,w)
      for(const site of progress.plans)construction.get(site.id)?.(site.phase)
      hang(progress.news)
      const crew=guests.byRegion.get(r.key)
      crew.update(w,local,!!progress.news)
      const head=progress.plans.find(o=>o.phase<3)
      const status=head?'街屋'+phases[head.phase]:r.summary.homes+' 栋街屋'
      const title=progress.news?objects[progress.news.k].work+' · 在展':status
      progress.visitors=crew.desired
      progress.caption=title+' · '+crew.desired+' 位芽仔'
      ledger.set('grove-'+r.key,progress)
    }
  }
  return {growth:key=>ledger.get(key),sync}
}
