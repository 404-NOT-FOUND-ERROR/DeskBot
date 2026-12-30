// Compact stage directions for a single discovered item. Imported plays
// never enter the simulation or its event ledger. Rebuild a new object from
// enumerated keys; never pass through free text, owner names or timestamps.
import {objects,skies} from './omens.js'

export const reelFormat='huishui.parcel/1'
const wardrobe=['moon','frog','lamb','leaf','cosmo']
const transitions={
  open:['waiting'],waiting:['kept','gone'],kept:['shared','made','gone'],
  shared:['made','gone'],made:[],gone:[]
}
const inside=(value,dict)=>typeof value==='string'&&Object.hasOwn(dict,value)
function need(ok){if(!ok)throw Error('场记不完整，或不是这版小镇里的物件。')}
export function readReel(v,places){
  need(v?.format===reelFormat&&inside(v.trigger,objects)&&inside(v.carrier,skies))
  need(objects[v.trigger].by.includes(v.carrier))
  need(Array.isArray(v.route)&&v.route.length>=1&&v.route.length<=4)
  let last='open',holder=null,day=0,clock=''
  const route=[]
  for(const row of v.route){
    need(transitions[last].includes(row?.kind))
    need(Number.isSafeInteger(row.day)&&row.day>=Math.max(1,day)&&row.day<=9999999)
    need(typeof row.hour==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.hour))
    need(row.day>day||row.hour>=clock)
    need(inside(row.place,places))
    const {kind,place,hour,person,look}=row
    day=row.day
    clock=row.hour
    const action={kind,day,hour,place}
    if(kind==='waiting'||kind==='gone')need(person==null&&look==null)
    else{
      need(Number.isInteger(person)&&person>=0&&person<12)
      if(kind==='shared')need(holder!==person)
      if(kind==='made')need(holder===person)
      holder=person
      action.person=person
      if(person===0){
        need(wardrobe.includes(look))
        action.look=look
      }else need(look==null)
    }
    last=kind
    route.push(action)
  }
  return {format:reelFormat,trigger:v.trigger,carrier:v.carrier,route}
}
export function fromReceipt(t,places,time){
  return readReel({format:reelFormat,trigger:t.k,carrier:t.carrier,
    route:t.route.map(({kind,who,day,at,place,look})=>({
      kind,day,place,hour:time(at),person:who,look:who===0?look??'moon':undefined
    }))},places)
}
const scenes={waiting:'抵达',kept:'拾到',shared:'转交',made:'完工',gone:'离开'}
export function programme(reel,nickname,where){
  const {item,work}=objects[reel.trigger]
  const last=reel.route.at(-1)
  const lines=reel.route.map((row,i)=>{
    const who=row.person==null?null:nickname(row.person)
    const at=where(row.place)
    const text={
      waiting:skies[reel.carrier][0]+'，落在'+at,
      kept:who+'在'+at+'收起了它',
      shared:row.kind==='shared'?nickname(reel.route[i-1].person)+'交给了'+who:'',
      made:who+'做成了'+work,
      gone:i===1?'还没等到人收下，它又离开了':'暂时用不上，收入了旧物箱'
    }[row.kind]
    return {text,clock:'第 '+row.day+' 天　'+row.hour,kind:scenes[row.kind]}
  })
  const clip={...reel,title:item,scenario:reel.trigger,item,outcome:last.kind}
  if(last.kind==='made')clip.result=work
  return {clip,lines}
}
