// A pair of first-person reconstructions. Every line has a witness and
// the ID of the last thing *that witness* could know from this exchange.
// Shared by the illustrated book, local chat and the desk. Never access
// the following page, the original message, a model or the private feed.
import {objects} from './omens.js'
import {ideaOf} from './handmarks.js'

const flavour=[
 '', '趁热呀，快！', '嘿，给它取个名字吧。', '跟等一粒种子似的，得慢慢来。', '这下可有东西跟星星炫耀了。',
 '真要写成信，我能写好几页。', '哈，拿扳手的手也会这一招。', '嗯。挺好。', '坐，慢慢说。', '这回可得记住是哪一天！',
 '要说有几分高兴，我可称不准。', '成了。听这两个字多脆！'
]
const known=(a,until)=>a?.id>0&&a.id<=until
const word=(as,ref,phase,line)=>({as,event:ref.id,day:ref.day,phase,line})
const gifts=new Set(['parcel','taste','copied','told'])
const exchanges=new Set(['meet','try','again','answer','reply','returned','branch','plan','recall'])
const result=(who,thing)=>'我也做出'+thing+'啦。'+(flavour[who]||'还真做成了！')
function towardGift(book,r,at,{cast,recipes}){
  const {name,parcel}=book
  const guest=r.who,pal=cast[guest]?.name
  if(!pal||!known(r,at)||!parcel?.a||!known(parcel.a,at)||!known(parcel.b,at))return
  const thing=recipes[r.key].name
  const before=ideaOf(parcel.a).feature
  if(known(r.told,at))return [
    word(guest,r.told,'说给你听','还记得那份'+thing+'吗？我自己也照着做过了。'+(flavour[guest]||'成了！')),
    word(0,r.told,'当面听到','给你的时候我只想着那张包纸。没想到，连'+thing+'你也做了一回。')
  ]
  // Neither progress, nor a change in phrasing, nor even a new link on
  // the giver's side may disclose anything that happened in private.
  const me=word(0,r,'送出那天','那份'+thing+'的包纸上有我画的'+before+'。不知道'+pal+'认出来没有。')
  if(known(r.tried,at)){
     const other=known(r.attempt,at)&&recipes[r.attempt.other]?.name
     return [word(guest,r.tried,'自己做成了',(other?'本来想做'+other+'。':'')+
       (known(r.tasted,at)?'一想起那一口，':'看到那份回礼，')+'先做了'+thing+'。成了！还没告诉'+name+'。'),me]
  }
  if(known(r.tasted,at))return [word(guest,r.tasted,'尝到的那一刻',name+'那份'+thing+'，我吃到啦。'+before+'我认得，是我们俩的。'),me]
  return [me,word(guest,r,'刚收到',name+'给我留了一份'+thing+'。你看包纸上那个'+before+'，我还记得呢。')]
}
function towardCraft(book,m,at,{cast,recipes}){
  if(!known(m,at)||m.traceOnly||!m.who||!cast[m.who]||!recipes[m.key])return
  const {name}=book,friend=m.who,pal=cast[m.who].name
  const thing=recipes[m.key].name,work=objects[m.k].work
  const {want,feature}=ideaOf(m)
  const ref=known(m.reply,at),answer=known(m.answer,at),back=known(m.returned,at)
  const last=known(m.branch,at)?m.branch:known(m.recalled,at)?m.recalled:null
  let me=word(0,m,'刚聊过',want)
  let other=word(friend,m,'碰面那天',(m.maker===friend?'我拿'+objects[m.k].item+'做了'+work+'。':'那件'+work+'，')+'和'+name+'聊起来，倒是越说越有意思。')
  if(known(m.plan,at))me=word(0,m.plan,'先画草图','跟'+pal+'说起的'+thing+'，我想先画下来。画好再开工。')
  if(known(m.first,at))me=word(0,m.first,'试过一回','做出来了，'+thing+'！怎么样？我觉得一般。嗯……是比一般好一点。')
  if(ref){
    me=word(0,m.reply,'刚刚说起','我跟'+pal+'说了做'+thing+'的事。那张纸，'+pal+'也描了一遍。成不成，我还不知道。')
    other=word(friend,m.reply,'想试试','原来'+name+'真做了'+thing+'。等我把'+feature+'描下来，回去也试试。')
  }
  if(answer)other=word(friend,m.answer,'还没说出口',result(friend,thing)+'还没告诉'+name+'呢。')
  if(back){
    me=word(0,m.returned,'终于听到了','原来'+pal+'也做了'+thing+'！我在'+feature+'边上添一笔，你也添一笔。')
    other=word(friend,m.returned,'终于碰上了','上回描走的'+feature+'，你瞧。'+result(friend,thing))
  }
  if(known(m.habit,at)&&m.habit.id>me.event)
    me=word(0,m.habit,'留在窗边','又做了一回'+thing+'。只想试试的，结果连'+feature+'都画到窗边去了。')
  if(last&&last.id>me.event&&known(last.start,at)){
    const next=recipes[last.start.key]?.name
    if(next)me=word(0,last,'又想起来了',last===m.branch?'做'+next+'的时候，手先想起来了。这一招，是从'+thing+'上练出来的。':'又挑中了'+thing+'。谁让我还惦记着那点'+feature+'呢。')
  }
  return other.event>me.event||back&&other.event===me.event?[other,me]:[me,other]
}
export function sides(view,page,D){
  if(!view||!page||!Number.isInteger(page.id))return
  if(page.earlier&&!page.basis)return
  if(gifts.has(page.stage)&&view.parcel?.r)return towardGift(view,view.parcel.r,page.id,D)
  if(exchanges.has(page.stage))return towardCraft(view,page.basis||view.note,page.id,D)
}
// Look up one speaker, after verifying the event which opened chat. Never
// use a question to reveal whether another person has tried the recipe.
export function catchUp(view,anchor,i,now,D){
 const a=view.parcel?.r,m=view.note
 const gift=a&&[a,a.tasted,a.tried,a.told].some(t=>t?.id===anchor)
 if(!gift&&![m,m.plan,m.first,m.reply,m.habit,m.answer,m.returned,m.branch,m.recalled].some(t=>t?.id===anchor))return
 if(i!==0&&i!==(gift?a.who:m.who))return
 const voices=gift?towardGift(view,a,now,D):towardCraft(view,m,now,D)
 return voices?.find(t=>t.as===i)
}
