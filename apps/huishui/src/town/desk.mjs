import {one,flag,TICK,MIN,DAY} from '../common.mjs'
import {vocations,places,skyNames} from './catalog.mjs'
import {period,Journal} from './world.mjs'
import {advance} from './engine.mjs'
import {adapt,brief} from './voice.mjs'
import {post,channels} from './signals.mjs'

// Rehearse a short interaction on a private in-memory copy. Real timers, notes,
// audio, hardware, network calls and the town's event cursor are never touched.
const choices={
  focus:{name:'番茄钟',icon:'clock',values:['25','45','60','90'],label:'分钟',note:'本机计时结束后可以自动带回已完成的分钟数。单独收到“时间到”时，不补一个猜测的时长。'},
  note:{name:'记事',icon:'pen',values:channels.paper,note:'例子里的 0.15 毫米只留在账本。选中主题并同意后，纸条才进小镇。'},
  alarm:{name:'闹钟',icon:'bell',values:['07:30','08:30','09:00'],note:'只有真实工具响起才会触发。这里借明天早上的时间，看看一枚小海螺怎么进了口袋。'},
  music:{name:'音乐',icon:'music',values:channels.music,note:'只分享选中的曲风。小镇会把旋律带到第二天。这里不连接播放器。'},
  weather:{name:'天气',icon:'cloud',values:['rain','clear','wind','snow'],note:'这里用示例天气试演。日常镇可以另行开启城市同步。'},
  quiet:{name:'环境声',icon:'moon',values:[],note:'只试画面和用语。没有采集环境音，也不会自动播放。'}
}
export const deskChoices=Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,{...v,values:v.values.map(value=>({value,label:k==='weather'?skyNames[value]:value+(v.label||'')}))}]))
const scenes={home:'窗边翻书',mill:'水车转动',garden:'温室浇水',square:'街角闲谈',oven:'炉膛里的柴火',dock:'浪花拍岸',tower:'高坡的风',post:'纸页轻响'}
const little={moon:'月亮先放在窗边。',frog:'好嘞，开张啦。',cosmo:'到站啦。',leaf:'新叶子醒啦。',lamb:'针线也醒啦。'}
export function deskScene(state,q){
  const key=one(q.tool||'focus',Object.keys(choices)),spec=choices[key],w=structuredClone(state)
  const val=spec.values.length?one(q.value??spec.values[0],spec.values):null
  const quiet=flag(q.quiet??false),share=flag(q.share??true)
  const j=new Journal(w,{frame:()=>{}}),hero=w.people[0],was=w.at,stage=brief(w)
  const original=w.eid
  let start='',required='',after='',elapsed=0,signal=null,extra='',mark=null
  switch(key){
    case 'focus':
      elapsed=Number(val)*MIN
      start='帮我计时 '+val+' 分钟。';required=val+' 分钟的专注计时到了。'
      signal={kind:'focus',value:val}
      break
    case 'note':
      start='周五前，把卡扣公差改成 0.15 毫米。'
      required='记下了。周五前，卡扣公差改成 0.15 毫米。'
      extra='夹在本子里了。'
      signal={kind:'paper',value:val}
      break
    case 'alarm':{
      const [h,m]=val.split(':').map(Number)
      elapsed=DAY+(h*60+m-period(w)*60)*MIN
      start='明早 '+val+' 叫我。';required=val+'，闹钟响了。'
      extra=little[w.identity.wear]
      signal={kind:'alarm',value:'早安'}
      break
    }
    case 'music':
      start='今天来点'+val+(val==='轻快'?'的。':'。');required='来一段'+val+(val==='轻快'?'的音乐。':'。')
      signal={kind:'music',value:val}
      break
    case 'weather':
      start='窗外怎么样？'
      required=({rain:'外面在下雨，出门带把伞。',wind:'外面风大。',snow:'外面下雪了。',clear:'今天是晴天。'})[val]
      signal={kind:'weather',value:val}
      break
    case 'quiet':
      start='放点安静的声音。';required='选了「'+scenes[hero.place]+'」。'
      after='它这会儿在'+places[hero.place].name+'。选环境声只参考地点，不给居民增加任务。'
      break
  }
  const due=was+elapsed
  if(elapsed)advance(j,Math.floor(elapsed/TICK))
  const scene=brief(w)
  let ref=null
  if(key==='focus'){
    const m={required,mayExtend:true,mode:'C',quiet}
    adapt(w,{recent:[],prefs:{showLife:share,maxStories:2,cooldown:120},delivery:[],counts:{offered:0}},'番茄钟时间到',due,m)
    extra=m.text?.slice(required.length)||''
    ref=m.fact?.id||null
    if(ref){
      const eid=Number(ref.slice(5))
      if(eid<=original)mark=eid
    }
  }
  const moments=[]
  if(share&&signal){
    let n
    try{n=post(j,signal)}catch(e){if(e.status!==409)throw e;after=e.message}
    if(n){
      const delayed=key==='note'||key==='music'
      if(delayed)advance(j,96)
      const trace=new Set([n.reply,...(n.echoes||[]).map(t=>t.id)])
      const selected=j.events.filter(t=>trace.has(t.id)&&!['buy','work','ask','trade','start'].includes(t.type))
      for(const t of selected.slice(0,6))moments.push({at:t.id===n.reply&&n.at===t.at?due:t.at,title:t.title,text:t.story,impact:t.impact,place:t.place,icon:t.actors[0]??5,key:t.item})
      after=n.reply?(key==='focus'?'记了 '+val+' 分钟的共同专注。'+vocations[n.f].skill+'也练了一会儿。':
        key==='note'?'只有「'+val+'」这个主题过了桥。':
        key==='weather'?moments[0]?.impact:key==='music'?'一张唱片，第二天还有一声口哨。':moments[0]?.impact):'纸条还没送到。'
    }
  }else if(signal)after='这次只完成工具本身的事，小镇收不到新消息。'
  return {tool:key,value:val,start,required,extra:quiet?'':extra,after,minutes:elapsed/MIN,due,was,quiet,share,moments,mark,look:stage.look,
    simulated:true,context:scene.voice,changedDay:Math.floor((due+w.tz*MIN)/DAY)!==Math.floor((was+w.tz*MIN)/DAY)}
}
