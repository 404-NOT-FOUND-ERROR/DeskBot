// Dual reading of the same twenty days. The events in each pane refer to
// that copy only. Do not infer a conversation from two similar outcomes.
import {objects} from './omens.js'
import {ideaOf} from './handmarks.js'
import {windowStory,eventTime} from './windowstory.js'
import {cases} from './outsets.js'
export const stops={arrival:'来信',split:'分岔',neighbour:'街坊',try:'试做',diary:'看每天',end:'二十天后'}
export function copyExample(i=0,start){
  const row=cases[i%cases.length]
  return {start:start||row.key,owner:!!row.owner,words:row.words.slice(),example:i%cases.length}
}

export function linkLetters(result,words,D){
  for(const [i,p]of result.paths.entries()){
    p.text=words[i].trim()
    p.story=p.note?windowStory(p,D):null
  }
  return result
}
export const minutes=(at,tz)=>new Date(at+tz*60000).getUTCHours()*60+new Date(at+tz*60000).getUTCMinutes()
const quietReason={
  off:'这里的镇外来物已关闭，消息没有入镇。',
  waiting:'没赶上当天的递送。相同的题材、其他候选和每日限额都会影响投递。',
  full:'还有一句桌边话没拆，或刚刚才说过这件事。这次没再捎进去。',
  duplicate:'已有相同的来物在等候，没再送一遍。',
  silent:'没有另捎这封信。节气、镇上的天气和街坊的生活仍然照常。'
}
function moment(d,path,at,day,place,title,text,cast,look='moon',product,field='sky'){
  const mark={field:d.recipes[product]?.field||field}
  const hour=minutes(at,path.tz)
  return {mark,page:{head:title,day,at:eventTime(at,path.tz),look,cast,place:d.places[place]?.name||'洄水镇',
    evening:hour>=1080||hour<360,stage:'diary',product,dial:product?undefined:hour},text}
}
function entry(d,path,index){
  const t=path.summary.daily[index],product=t.type==='ready'?t.item:undefined
  const message=t.count?'当天做成了 '+t.count+' 件作品。'+(t.count>1?'这里是第一件。':''):
    t.score===2?'这一天没有完工。记下了一次碰面。':'当天没有完工，翻到正午那一刻。'
  const v=moment(d,path,t.at,t.day,t.place,t.title,message,t.actors,t.look,product,t.field)
  v.page.action=t.type
  return v
}
// Jump through actual changes in either branch. The thumb can still land
// on any half-hour, including an interval when both companions are asleep.
export function frameAt(pair,i){
  const t=Math.max(0,Math.min(pair.days*48-1,Math.trunc(i||0)))
  return {index:t,at:pair.epoch+(t+1)*1800000,
    rows:pair.paths.map(p=>p.summary.changes.findLast(([n])=>n<=t)[1])}
}
export function stepFrame(pair,index,dir){
  const ends=pair.paths.map(p=>dir<0?p.summary.changes.findLast(([n])=>n<index)?.[0]??0:
    p.summary.changes.find(([n])=>n>index)?.[0]??pair.days*48-1)
  return dir<0?Math.max(...ends):Math.min(...ends)
}
function watch(d,p,frame,i){
  const [place,action,key,doing,day,look,scene]=frame.rows[i]
  const actors=scene?.other!=null?[0,scene.other]:[0]
  const active=scene?.sketch||key
  const message=scene?.text||(
    action==='sleep'?'睡着了。两边的时钟都还在走。':
    scene?.kind==='study'?'趁这会儿有空，给自己留一页笔记。':
    active?'还惦记着没做完的'+d.recipes[active].name+'。':
    '这一刻，'+p.name+'在'+(d.places[place]?.name||'洄水镇')+'。')
  const v=moment(d,p,frame.at,day,place,doing,message,actors,look,scene?.product,
    scene?.field||d.recipes[active]?.field)
  // Follow only the trail that has actually arrived by this half-hour.
  // For example a split can precede the first conversation with the hero.
  const checkpoint=p.story?.pages?.findLast(s=>s.when<=frame.at)
  if(checkpoint){
    const pal=id=>id===0?p.name:d.cast[id]?.name||'街坊'
    const tag=checkpoint.stage,who=checkpoint.cast.map(pal)
    v.link=tag==='arrival'?'送到'+checkpoint.place:
      tag==='find'?who[0]+'收下了来物':
      tag==='pass'?'转交给了'+who[1]:
      tag==='made'?who[0]+'做成了'+checkpoint.head:
      tag==='meet'?'和'+p.story.pal+'碰面':
      tag==='gone'?checkpoint.head:
      '第'+checkpoint.day+'天 · '+checkpoint.label
    v.open=checkpoint.id
    v.when=checkpoint.when
  }else if(p.story)v.waiting=true
  v.page.action=action
  v.page.sketch=scene?.sketch||(scene?.kind==='study'?scene.field:null)
  return v
}
export function comparison(pair,stop,index,d,beat=pair.first?.index??0){
  const {first}=pair
  const frame=stop==='split'?frameAt(pair,beat):null
  const momentFor=(p,i)=>{
    const m=p.note,story=p.story,linked=m&&!m.traceOnly
    const other=p.summary.other.at(-1)
    const cards=story?.pages||[]
    const owner=id=>id===0?p.name:d.cast[id]?.name||'一位街坊'
    const find=stage=>cards.find(t=>t.stage===stage)
    const page=(a,text,head=a.head)=>({mark:m,page:{...a,head},text,open:a.stage})
    if(frame)return watch(d,p,frame,i)
    if(stop==='diary')return entry(d,p,index)
    if(stop==='end'){
      const v=p.vow
      const prefix=p.name+'在窗边多夹了 '+p.summary.learned+' 张画。'
      const intro=p.summary.learned?prefix:'这段日子没有添新的小习惯。'
      if(v){
        const linkedPin=v.via&&linked&&v.via===m.id
        const n=minutes(v.at,p.tz)
        return {mark:{field:d.looks[v.look].field,...v.pin},
          page:{head:'想试试'+d.looks[v.look].name,at:eventTime(v.at,p.tz),day:v.day,place:'愿望 · 试穿预览',evening:n>=1080||n<360,
            cast:[0],preview:true,style:v.style,ink:v.print,stage:'wish',look:v.look,product:v.pin?.key,dial:v.pin?undefined:n},
          text:linkedPin?story.pal+'和'+p.name+'聊过的「'+story.idea.title+'」，变成了新衣上的'+story.idea.feature+'。':
            intro+(v.pin?'衣服上的'+v.pin.feature+'来自另一次碰面。':'这个愿望来自好些天的积累，没有从这封信取花样。'),
          open:linkedPin?'wish':undefined}
      }
      const latest=linked&&(find('returned')||find('again'))
      if(latest)return page(latest,intro+'没提新的换装愿望。'+(latest.stage==='returned'?story.pal+'也试过了。':'窗边多了'+story.idea.feature+'。'))
      const last=entry(d,p,p.summary.daily.length-1)
      last.text=intro+'没提新的换装愿望。'+(other?'还有一笔「'+ideaOf(other).title+'」来自别处。':'')
      return last
    }
    if(!story){
      const first=entry(d,p,0)
      first.text=quietReason[p.status]||'这封信没有入镇。'
      return first
    }
    if(stop==='arrival'){
      const a=find('arrival')
      return page(a,story.via+'带来'+objects[m.k].item+'。'+(m.found==null?'一直没等到人。':'最先拿到它的是'+owner(m.found)+'。'))
    }
    if(!linked){
      const last=cards.at(-1)
      return page(last,'它在镇上有了去向。二十天里，'+p.name+'没有因它记下新的做法。')
    }
    if(stop==='neighbour'){
      const a=find('meet')
      return page(a,(m.maker===m.who?story.pal:owner(m.maker))+'做出了'+objects[m.k].work+'。'+p.name+'想试试「'+story.idea.title+'」。')
    }
    const t=find('try')||find('plan')
    if(!t)return page(find('meet'),p.name+'记住了「'+story.idea.title+'」。后来忙起别的事，这件活还没动手。','先把想法夹在手记里')
    const extra=m.habit?'后来又做了一回。':m.first?'暂时只试了一次。':'还没做成。'
    return page(t,(t.choice?.lead?'想起'+story.pal+'，从'+t.choice.other+'改做'+story.thing+'。':'本来就想做'+story.thing+'。')+extra)
  }
  const hero=pair.paths[0].name
  const notes={
    arrival:'同一个清晨，只改变'+(pair.owner?'一句桌边话。':'一条镇外消息。')+'信能不能送到，由两边的生活决定。',
    split:!first?'两边每半小时的地点、行动和手上的活都相同。仍可以拖动时间，看看日常。':
      beat===first.index?'这是'+hero+'的地点、行动或手上的活第一次出现差别。拖动时间，或用两侧箭头看下一处变化。':
      beat<first.index?'这里还没分岔。箭头会跳到最近一次变化，点「初次分岔」回到那一刻。':
      '两边对准同一刻。箭头跟着行动变化，时间每格半小时。点「初次分岔」回到起点。',
    neighbour:'各自翻到这件来物与街坊的一次相遇。没写进手记的，就停在来物的最后一站。',
    try:'只看这次选择。没有开工的念头，也有它自己的去向。',
    diary:'两边看同一天。先看完工的第一件东西，没有就看一次碰面或正午的日常。',
    end:'先看这二十天里许的第一个愿望。没有新愿望，就看留下的习惯和日常。'
  }
  const photos=pair.paths.map(momentFor)
  return {photos,note:notes[stop]}
}
