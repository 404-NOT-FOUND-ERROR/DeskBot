// Only the two people in a recorded handoff can tell this story.
// Select the event locally. No previous chat messages leave the browser.
const local=(line,event=null)=>({line,event,source:'local'})
export function giftScope(w,q,defs){
  const text=q.question,person=q.who??0
  if(typeof text!=='string'||text.length>160||!w.people[person])return
  // Leave proposed gifts, mail and returning a favour to their own handlers.
  if(/想送|要送|送什么好|打算|明天|下次|帮我送|回礼|回赠|送花|寄花|邮差|漂流|信件|承诺|许愿|愿望|云鲸|来物|夜邮|邮局|新闻|通知|包裹|收到.*信|寄信|我送|送给我|我收到/.test(text))return
  const where=/[放摆挂藏搁装收塞](?:在|到|进|去|了)?(?:了|在)?(?:哪|什么地方|何处)|礼物.{0,5}(?:在哪|去哪)|[挂放摆藏]在.+吗/.test(text)
  const reaction=/什么反应|接过.*说|收到.*说|说了几遍|怎么道谢|说了什么/.test(text)
  const follow=Boolean(q.event||q.after)&&(where||reaction||/那件礼物|那份礼物|刚才那件/.test(text))
  const handoff=/送了|送过|送给|送出|送的|送谁|收到|收过|谁送|礼物/.test(text)
  if(!handoff&&!follow)return
  if(!follow&&!/谁|什么|哪|几|吗|么|没|[?？]|还记得|礼物呢/.test(text))return
  const names=defs.cast.map((p,i)=>i?p.name:w.name)
  const peers=names.flatMap((name,i)=>i!==person&&text.includes(name)?[i]:[])
  if(peers.length>1)return
  const other=peers[0],peer=names[other]
  const items=Object.values(defs.recipes).filter(g=>text.includes(g.name))
  if(items.length>1)return
  const day=/前天|前晚/.test(text)?w.day-2:/昨天|昨日|昨晚/.test(text)?w.day-1:/今天|今日|今晚/.test(text)?w.day:null
  const compact=text.replace(/今天|今日|今晚|昨天|昨日|昨晚|前天|前晚|刚刚|刚才|上次|最近|到底|\s/g,'')
  let direction
  if(/你送|你有送|送给谁|送出去/.test(compact))direction=0
  else if(/谁送|送给你|送了你|送你的|送你什么|你收到/.test(compact))direction=1
  else if(peer&&compact.includes(peer+'送'))direction=1
  else if(peer&&compact.includes(peer+'收'))direction=0
  else if(/收到|收过/.test(compact)&&!follow)direction=1
  else if(/送[给了过]|送出/.test(compact))direction=0
  if(follow&&/她|他|对方/.test(compact)&&!/你送|你收/.test(compact))direction=undefined
  return {filter:{kind:'share',person,other,limit:80},day,where,reaction,direction,names,handoff,
    anchor:q.event||(follow?q.after:null),explicit:!!q.event,item:items[0]?.id}
}

export function giftMemory(scope,events,defs){
  const {day,anchor,names,filter:{person,other},direction,item}=scope
  const event=events.find(e=>e.type==='share'&&e.actors.length===2&&e.actors.includes(person)&&
    (!anchor||e.id===anchor)&&(day==null||day===e.day)&&(other==null||e.actors.includes(other))&&
    (direction==null||e.actors[direction]===person)&&(!item||item===e.item)&&defs.recipes[e.item])
  if(!event){
    if(scope.explicit||!scope.handoff)return
    return {reply:local(anchor?'你说的是哪份礼物呀？还记得送给了谁吗？':'一时想不起是哪一回了。还记得是和谁，或是哪天吗？')}
  }
  const [giver,receiver]=event.actors,g=defs.recipes[event.item],me=person===giver
  const intro=me?'我把'+g.name+'送给了'+names[receiver]+'。':names[giver]+'送了我'+g.name+'。'
  // A pocket or a home is all we know. No room, hiding spot or dialogue is inferred.
  const placement=event.impact?.replaceAll(names[person],'我')
  const reaction=event.story?.replaceAll(names[person],'我')
  if(scope.where){
    const line=placement?g.name+'呀，'+placement+'再细一点我就说不准啦。':'我只记得那份'+g.name+'，放在哪儿就说不准了。'
    return {reply:local(line,event.id)}
  }
  if(scope.reaction)return {reply:local(reaction||intro+'至于当时说了什么，我记不清了。',event.id)}
  return {event,item:g.name,peer:names[me?receiver:giver],fallback:local(intro+(reaction||''),event.id)}
}

// A fluent reply must still answer the question and cite this very exchange.
export function groundedGift(m,answer){
  if(!m?.event)return answer
  const line=answer?.line||''
  const claimsPlace=/[放摆挂藏搁装塞](?:在|进|到|上|了)|收在|转送/.test(line)
  const statedLocation=m.event.impact?.match(/住处|口袋/)?.[0]
  const consistent=(!claimsPlace||(statedLocation&&line.includes(statedLocation)))&&
    !/柜子|枕头|窗台|抽屉|书架|床头|转送/.test(line)&&
    !['口袋','住处'].some(place=>place!==statedLocation&&line.includes(place))
  if(answer?.source==='deepseek'&&answer.event===m.event.id&&line.includes(m.item)&&
    line.includes(m.peer)&&consistent)return answer
  return {...m.fallback,...(answer?.reason&&{reason:answer.reason})}
}
