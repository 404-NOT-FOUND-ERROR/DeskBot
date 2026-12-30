// Only recorded episodes become pages. Rehearsals and the user's book
// share the exact same reader. A decision is distinct from a finished job.
import {objects,skies,tagName} from './omens.js'
import {parcelFor} from './pegs.js'
import {diptych} from './folds.js'
import {ideaOf} from './handmarks.js'
export function thisTown(w,m){
  const wish=w.identity.wishes.findLast(a=>a.habit?.id===m.id)
  return {note:m,parcel:parcelFor(w,m),duo:diptych(w,m),name:w.name,tz:w.tz,day:w.day,
    vow:wish&&{...wish,via:wish.habit.id,place:wish.place||'home',state:wish.status}}
}
export function phase(m){
  return m.fold?'合折了纸饰':m.market?m.market.result==='missed'?'错过了早市':'赶过集':m.invite?'约好了周六':m.noticed?'认出了衣纹':m.habit?'留了下来':m.closed?'先搁下了':m.first?'试过一回':m.active?'正在做':m.break?'缓一缓':'记下念头'
}
export const eventTime=(ms,tz)=>new Date(ms+60000*tz).toISOString().slice(11,16)
export function windowStory(view,D){
  if(view.windpage){
    // Keep the parcel's destination even when it had no part in the
    // next sign. A different arrival starts a new story.
    const common={...view,windpage:null,season:true}
    const later=windowStory(common,D),before=view.prelude
    const start=before?windowStory({...common,note:before},D).pages.map(p=>({...p,basis:before,earlier:true})):[]
    const pages=later.pages.filter(p=>p.when<=view.cutAt).map(p=>({...p}))
    if(start.length){
      start[0].text='邮差照原路走，把样机留在白帆邮局。'
      start.at(-1).text+=' 小满后来换的风标，来自另一件事。'
      pages[0].text='另一天，镇里又收到了一样东西。'+pages[0].text
    }else pages[0].text='邮差认得屋顶小帆船上的弯月勺柄，临时拐进月牙巷，把这件样机留在了门口。'
    return {...later,pages:[...start,...pages],idea:{...later.idea,title:before?'照常送 · 一角扇影':'绕个弯 · 缺口小轮'}}
  }
  if(view.longStory){
    // Both sheets come from one unattended calendar, not two parallel runs.
    const later=windowStory({...view,text:objects[view.note.k].text,longStory:false,season:true},D)
    const a=view.parcel.a,first=windowStory({...view,text:objects[a.k].text,note:a,parcel:null,duo:null,vow:null,longStory:false,season:true},D)
    const earlier=first.pages.filter(t=>['arrival','find','meet','again','returned'].includes(t.stage))
      .map(t=>({...t,basis:a,earlier:true}))
    const kept=later.pages.filter(t=>['arrival','find','meet','plan','again','returned','parcel','taste','copied','told'].includes(t.stage))
    return {...later,idea:{...later.idea,title:'一份面包的来路'},pages:earlier.concat(kept).sort((a,b)=>a.id-b.id)}
  }
  const {note:m,name,tz,vow}=view,v=objects[m.k]
  const idea=m.traceOnly?{title:v.item}:ideaOf(m)
  const src=m.owner?'桌边的谈话':tagName({src:m.source})
  const via=skies[m.via]?.[0]||'风'
  const person=id=>!id?name:D.cast[id].name
  const pal=m.traceOnly?'':person(m.who),artisan=person(m.maker),thing=D.recipes[m.key]?.name
  const pages=[]
  const put=(ref,stage,label,head,text,cast,extra={})=>{
    if(!ref)return
    const at=eventTime(ref.at,tz),hr=+at.split(':')[0]
    pages.push({id:ref.id,day:ref.day,when:ref.at,at,stage,label,head,text,cast,place:D.places[ref.place]?.name||'洄水镇',
      evening:hr>=18||hr<6,look:stage==='wish'?vow.look:ref.look||'moon',...extra})
  }
  const trial=!!view.proof
  const landing=m.trail[0],grab=m.trail.find(t=>t.kind==='kept')
  const relay=m.trail.filter(t=>t.kind==='shared')
  const origin=m.owner?'桌边':trial&&!view.season?'来信':'入镇'
  const found=person(m.found)
  const one=landing.place===grab?.place
  const source=trial&&!view.season?'「'+view.text+'」':v.text
  put(landing,'arrival',origin,v.item,source+' '+(m.ridge?'信使认出屋顶的花样，临时绕到了月牙巷。':skies[m.via][1]),[],{via,item:m.k})
  put(grab,'find','拾起',found+'收起了'+v.item,
    m.owner?'这是桌边特意捎给'+found+'的心意。'+(trial?v.text:'只留下了这一点灵感。'):
    (one?found+'路过'+(D.places[grab?.place]?.name||'这里')+'时，恰好有空。':found+'收到了这份来物。')+
    (relay.length?'手里这件小东西，后来又到了别人的口袋。':found+'先把它揣在口袋里。'),[m.found],{item:m.k})
  let last=m.found
  for(const a of relay){
    const next=person(a.who)
    put(a,'pass','转交','从'+person(last)+'到'+next,person(last)+'把'+v.item+'交给了'+next+'。这一次，轮到'+next+'琢磨它能派上什么用场了。',[last,a.who],{item:m.k})
    last=a.who
  }
  const made=m.trail.find(t=>t.kind==='made')
  put(made,'made','加工',v.work,artisan+'拿'+v.item+'试了试，做出了'+v.work+'。',[m.maker],{item:m.k,done:true})
  if(m.traceOnly){
    const gone=m.trail.find(t=>t.kind==='gone'),use=m.use
    if(gone)put(gone,'gone','离开',grab?'收进了旧物箱':'又随风走了',
      grab?'一直没有合适的机会用上。':'消失前没等到腾得出手的人，故事也停在这里。',grab?[last]:[],{item:m.k})
    if(use&&D.recipes[use.item])put(use,'try','用上',person(use.who)+'用在了'+D.recipes[use.item].name+'上',
      v.work+'在手边，正好派上了用场。',[use.who],{product:use.item})
    return {pal,thing,via,src,idea,note:m,name,trial,pages}
  }
  const foundHere=D.places[grab?.place]?.name
  const backdrop=m.owner?'桌边说过的话，后来变成了'+v.item+'。':
    found+(foundHere?'在'+foundHere:'先前')+'捡到的'+v.item+'，'+(m.found!==m.maker?'辗转到了'+artisan+'手里，':'')+'做成了'+v.work+'。'
  const context=backdrop+(m.familiar?pal+'正好做过'+thing+'，两个人聊起了做法。':
    '聊起它的时候，'+name+'想到了'+thing+'。')
  put(m,'meet','碰面',m.topic,context,[0,m.who],{quote:idea.want,item:m.k,done:true})
  if(m.break)put(m.break,'pause','波折','先放一放',name+'和'+pal+'之间出了点小岔子。纸上还有这个主意，眼下先各忙各的。',[0],{item:m.k,done:true})
  const choice=(r,key)=>r?{id:r.id,lead:r.decisive,other:D.recipes[r.other].name,pick:D.recipes[key].name}:null
  const start=m.first?.start||m.plan
  if(start)put(start,'plan','起稿','先画'+thing+'的草图',
    name+'把要用的东西列在纸上。'+(m.first?'这份草图还得等材料和工位。':m.closed?'后来这件活没能按原先的设想做完。':'成没成，还得再等等。'),
    [0],{sketch:m.key,action:'start',choice:choice(start,m.key)})
  const materials=D.recipes[m.key].inputs.map(k=>D.items[k]?.name||'').filter(Boolean)
  const list=materials.length>1?materials.slice(0,-1).join('、')+'和'+materials.at(-1):materials[0]
  const line=m.first?.start.decisive?'想起和'+pal+'聊过的'+v.work+'，'+name+'换了个主意。':name+'还惦记着跟'+pal+'聊过的'+v.work+'。'
  put(m.first,'try','试做','这回做了'+thing,
    line+(list?'草图旁边写着'+list+'。':'')+'这天，'+thing+'做成了。',[0],{product:m.key,choice:choice(m.first?.start,m.key)})
  put(m.reply,'reply','再会',pal+'也想试试',
    '再碰面时，'+name+'说起那回做的'+thing+'。'+pal+'在纸角描下'+idea.feature+'。',[0,m.who],{product:m.key})
  put(m.answer,'answer','回去试',pal+'做成了'+thing ,pal+'回去以后，真的试过了。这会儿'+name+'还没听说这件事。',[m.who],{product:m.key,choice:choice(m.answer?.start,m.key)})
  put(m.habit,'again','习惯',idea.title,
    '第'+m.first?.day+'天试过一回。这天'+name+'又做了'+thing+'，把画着'+idea.feature+'的纸片夹在了窗边。',[0],{product:m.key,choice:choice(m.repeat?.start,m.key),ornament:true})
  put(m.returned,'returned','回音','纸角上又多了两笔',
    pal+'把纸角摊开，指着'+idea.feature+'说，自己也照着试过一次。直到这回碰面，'+name+'才知道结果。',[m.who,0],{product:m.key,ornament:true})
  if(m.branch){
    const key=m.branch.start.key,next=D.recipes[key].name
    put(m.branch,'branch','新用法','又用在了'+next+'上',
      '在'+thing+'上练过的手艺，这次用来做了'+next+'。'+(m.branch.start.decisive?'连这回选的活都跟着变了。':'这回原本就想做这件东西。'),[0],{product:key,choice:choice(m.branch.start,key),ornament:true})
  }
  if(m.recalled&&!m.branch)put(m.recalled,'recall','想起','又做了一回'+thing,
    '后来有一天，'+name+'又从一堆活里挑中了'+thing+'。这回用上了自己的老习惯。',[0],{product:m.key,choice:choice(m.recalled.start,m.key),ornament:true})
  if(vow?.via===m.id)put(vow,'wish','愿望','想试试'+D.looks[vow.look].name,vow.story,[0],
    {preview:true,style:vow.style,ink:vow.print,product:m.key,ornament:true,quote:vow.voice})
  if(m.worn&&vow?.via===m.id){
    const coat=D.looks[m.worn.look].name
    put(m.worn,'worn','换装','穿上了'+coat,
      '这次在镇里试穿，'+name+'把'+idea.feature+'缝在了衣角。从前和'+pal+'聊过的'+thing+'，也跟着一起出门了。',
      [0],{product:m.key,ornament:true})
    put(m.noticed,'noticed','认出',pal+'一眼认了出来',
      '这一次碰面，'+pal+'停下来，照着衣角的'+idea.feature+'，用手指在空中比画了一遍。',[0,m.who],
      {quote:'等一下！这不就是咱们那天说起的'+thing+'吗？',speaker:pal,product:m.key,ornament:true})
  }
  if(m.invite){
    const plan=m.invite,changed=plan.usual.friend!==m.who,prior=person(plan.usual.friend)
    const change=changed?'照平常的轮班，这周会和'+prior+'搭档。':'两个人这周正好轮到了一起。'
    put(plan,'invite','约摊','周六一起摆摊吧',
      '这回是'+pal+'来约'+name+'。两人都做过'+thing+'，也见面聊过心得。'+change,[0],
      {sketch:m.key,ornament:true,quote:'把'+idea.feature+'画在招牌上，咱们也去开个'+plan.title+'吧！',speaker:pal})
    if(m.stock){
      const owner=person(m.stock.by),lot=D.recipes[m.stock.key].name
      put(m.stock,'stock','留货','给周六留一份'+lot,
        owner+'把'+lot+'放进了摊位的储物箱。'+(m.key===m.stock.key?'正巧是两人都做过的那件东西。':
        '两人当初是从'+thing+'聊起的。这回带去赶集的，是另一件拿手活。'),[m.stock.by],
        {product:m.stock.key,ornament:true})
    }
    const t=m.market
    if(t){
      const late=t.result==='missed',lot=m.stock?D.recipes[m.stock.key].name:''
      const head={sold:'有位客人停下了',quiet:'等到收摊',empty:'今早只收问题',missed:'半张空凳子'}[t.result]
      const words={sold:'有位客人买走了'+lot+'。两人把第一张小票留了下来。',
        quiet:lot+'摆了许久，收摊时还在原处。',
        empty:'人都到了，储物箱却空着。两人索性和来逛早市的人聊了起来。',
        missed:t.wait!=null?person(t.wait)+'曾经来过，留了半张凳子。两个人没能碰上。':'两个人都被事情绊住了脚。'}[t.result]
      put(t,'market',late?'错过':'早市',head,
        (late?'这一回招牌没挂出来。':name+'和'+pal+'把画着'+idea.feature+'的招牌挂在了'+t.origin+'。')+words,
        late?(t.wait!=null?[t.wait]:[]):[0,m.who],
        {ornament:true,awning:!late,shut:late,product:!late&&m.stock?m.stock.key:null})
    }
  }
  if(vow&&m.worn)for(const p of pages){
    if(p.id>=m.worn.id&&p.look===vow.look&&p.cast.includes(0)){
      p.dressed=true;p.style=vow.style;p.ink=vow.print
    }
  }
  if(view.parcel){
    const {r,a}=view.parcel,friend=person(a.who)
    const old=ideaOf(a),past=person(r.prior.who)
    const ifAway=r.prior.type==='sell'?'带去卖掉':(r.prior.type==='share'?'送给':'卖给')+past
    const prefix='第'+a.day+'天，'+name+'和'+friend+'聊过「'+old.title+'」。'
    put(r,'parcel','回礼','留给'+friend+'的'+thing,
      prefix+'今天，'+name+'把和'+pal+'练过的'+thing+'带给了'+friend+'。包纸上一边是'+old.feature+'，一边是'+idea.feature+'。',
      [0,a.who],{parcel:view.parcel,product:m.key,recipient:friend,instead:ifAway})
    put(r.tasted,'taste','尝过',friend+'吃了那一份',
      friend+'从口袋里挑出最早要吃完的那份，正好是'+name+'送的'+thing+'。这一页是'+friend+'自己的饭桌记录。',[a.who],{sample:true,product:m.key})
    put(r.tried,'copied','照做',friend+'自己做了一回',
      (r.tasted?'想起那一口，':'想起放在屋里的回礼，')+friend+'也试着做了'+thing+'。做成了，'+name+'还没听说。',[a.who],
      {product:m.key,guest:true,choice:choice(r.attempt,m.key)})
    put(r.told,'told','当面',friend+'带来了一句话',
      '送出'+thing+'之后'+(r.told?.day===r.day?'没多久':'过了'+(r.told?.day-r.day)+'天')+'，'+name+'才在碰面时听说，'+friend+'也做了一回。',
      [a.who,0],{quote:'上回你送来的'+thing+'，我自己也做了一回。成啦！',speaker:friend,product:m.key})
  }
  if(view.duo){
    const {a,turn,name:toy}=view.duo
    const days=m.fold.day-a.day
    put(m.fold,'fold','合折','一起折了'+toy,
      '还记得'+days+'天前的「'+ideaOf(a).title+'」吗？'+pal+'和'+name+'把它和「'+idea.title+'」折到了一起。'+turn,[0,m.who],{duo:view.duo})
  }
  return {pal,thing,via,src,idea,note:m,name,trial,pages:pages.sort((a,b)=>a.id-b.id)}
}
