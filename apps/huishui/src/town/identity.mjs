import {laterLife,windowOf,nextVocation,anchorWish,roleBrief} from './roles.mjs'
import {wearing,nextRound} from './role-choices.mjs'
import {threads} from '../../web/port/pegs.js'
import {cuts} from '../../web/port/etchings.js'
import {habit,retireSheet} from './influence.mjs'
import {markWear} from './partners.mjs'
import {oldLook} from './tide.mjs'
import { check, one, flag, str, cap, num, choose } from '../common.mjs'
import { fields, vocations, cast, looks, recipes, places } from './catalog.mjs'
import { give, name, score, rank, shift, pick, adjust } from './world.mjs'

const palette=['原色','奶油白','杏仁黄','焦糖色','湖水绿','雾蓝','树莓红']
const shapes=['一体','坐姿','云团']
export const styleOptions={palette,shapes}
export const activeWish=w=>w.identity.wishes.findLast(v=>['open','later','agreed'].includes(v.status))
export const lookField=kind=>looks[kind].field
export function mark(w,e,k,friend){
  if(!e.field||!e.actors.includes(0))return
  const arc=w.identity.progress[e.field]
  if(!arc)return
  const projected=e.type!=='meet'||friend!==undefined
  if(k==='work'){
    arc.made++
    if(arc.days.at(-1)!==w.day)cap(arc.days,w.day,60)
  }
  if(k==='social'&&projected)arc.help++
  if(k==='failure')arc.friction++
  if(Number.isInteger(friend)&&friend!==0&&!arc.friends.includes(friend))arc.friends.push(friend)
  arc.last=e.id
  const ref={id:e.id,title:e.title,type:e.type,day:w.day,item:e.item||null,friend:friend||null,kind:k,at:w.at}
  if(!arc.first&&k==='work')arc.first=ref
  cap(arc.evidence,ref,26)
}
export function opportunities(w){
  const p=w.people[0],z=w.identity
  return fields.map(f=>{
    const a=z.progress[f],v=vocations[f]
    const friends=a.friends.filter(i=>score(w,0,i)>=12)
    const experience=Math.min(30,a.made*4)+Math.min(20,a.days.length*3)
    const adaption=Math.min(15,a.help*3+friends.length*4+a.friction*2)
    const skill=Math.min(35,Math.round(p.skills[f]*.82))
    const value=experience+adaption+skill
    const missing=[]
    if(a.days.length<5)missing.push('在不同日子动手（'+a.days.length+'/5）')
    if(a.made<7)missing.push('完成作品（'+a.made+'/7）')
    if(adaption<6)missing.push('和街坊一起做事或解决难题')
    if(value<83)missing.push('积累手艺和心得')
    return {f,look:v.look,value,adaption,experience,skill,friends,missing,ready:!missing.length,
      owned:z.collection.includes(v.look),muted:z.declined.includes(v.look),...(laterLife(w)&&{current:windowOf(w,f)})}
  }).sort((a,b)=>b.value-a.value)
}
const lines={
  frog:['我试过了，鼓着腮帮子可以不偷吃。','想要一顶刚出炉的泡芙帽，守着那炉点心。'],
  cosmo:['月亮到底缺了哪一角，我想上去瞧瞧。','想戴一顶圆头盔，去认更远的星星。'],
  leaf:['今天又多了一片叶子。那盆小的，我也想带上。','想穿一条有口袋的背带裤，装下整个春天。'],
  lamb:['我把线头都藏好了。你摸摸这边。','想穿上自己缝的卷毛，走到哪儿都能借人一团暖和。']
}
function marketReason(w,f,events){
  const t=[...(w.markets?.kept||[]),w.markets?.current].findLast(t=>
    t?.field===f&&t.outcome&&events.some(e=>e.id===t.outcome.id))
  if(!t)return null
  const nameplate=t.sign?.user?'你给摊位取的名字':'我们画的招牌'
  const object={baker:'一顶圆鼓鼓的泡芙帽',maker:'一圈软乎乎的卷毛',botany:'两片会摇晃的叶子',sky:'一只亮晶晶的头盔'}[f]
  const lines={
    sold:'第一位客人认出了'+nameplate+'。下回，让他也能一眼认出我，好不好？',
    quiet:'那天在'+t.outcome.origin+'坐了好久，东西没卖掉。要是我戴着'+object+'，会有人停下来吗？',
    missed:'这回没能一起出摊。下回碰头的时候，我想给搭档一个惊喜。',
    empty:'我们摊前倒有人来问，偏巧没有东西卖。我还想再来一回。'
  }
  return lines[t.outcome.result]||null
}
// Bring one verifiable detail of an older outfit or a shared sign into a later
// wish. Its event id, never a private name, is a clickable link in the replay.
function previousSeason(w,look,events){
  const previous=w.identity.changes.at(-1)
  if(!previous||previous.look==='moon')return null
  const target=events.findLast(x=>x.kind==='work'&&x.item),item=recipes[target?.item]?.name
  const sign=w.markets?.named?.find(t=>t.drawing==='半个小月亮')
  if(look==='cosmo'&&sign)return {id:sign.id,voice:'你起名的那块招牌，边上只画了半个月亮。我想上去找找，另一半在哪儿。'}
  const kept={frog:'泡芙帽别扔呀，下回开摊我还戴。',leaf:'背带裤要留着，口袋里还能装种子。',cosmo:'圆头盔先收好，下次看星星还要戴。',lamb:'那身卷毛留到天凉再穿。'}[previous.look]
  if(!kept)return null
  const spark={
    drink:'要是把薄荷茶里的叶子竖起来，像不像一对耳朵？',basket:'育苗篮的两根带子，正好能改成背带。',flower:'压花书签上的小花，能不能绣在口袋角上？',
    mintpot:'我想给那盆薄荷当个伴，头上也冒两片叶子。',jelly:'要是脸颊有点蜜桃果酱的颜色，应该很好看吧？',
    gear:'黄铜发条能不能缩小一点，做成会转的扣子？',bell:'新衣服上也留两颗小贝壳，走路会不会响？',
    chart:'我想把夜航图折小一点，带上天去对一对。',puff:'要是有顶跟泡芙一样鼓的帽子就好了。'
  }[target?.item]
  return {id:previous.id,voice:kept+(spark||(item?'这次，想把'+item+'也藏进新造型里。':lines[look][0]))}
}
export function createWish(j,look,from='town'){
  const w=j.w,z=w.identity
  one(look,Object.keys(looks).slice(1))
  check(!activeWish(w),'先收好现在的愿望，再试另一种。',409)
  check(!z.collection.includes(look)||from==='town'&&laterLife(w),'已经在衣橱里了。',409)
  const f=lookField(look),p=z.progress[f],v=vocations[f]
  const m=opportunities(w).find(r=>r.f===f)
  const events=[p.first,...['failure','social','input','work'].map(k=>p.evidence.findLast(t=>t.kind===k))]
    .filter((e,i,arr)=>e&&arr.findIndex(t=>t?.id===e.id)===i).sort((a,b)=>a.id-b.id)
  const manual=from==='user'
  const cause=manual?'你先提出了这个造型，小满把它收进愿望簿。'.replace('小满',w.name):
    '在 '+p.days.length+' 个日子里完成了 '+p.made+' 件作品，'+
      (m.friends.length?'还和'+m.friends.map(i=>name(w,i)).join('、')+'熟络起来。':(p.friction?'连不顺手的地方也记住了。':'在镇上帮过几回忙。'))
  const learned=!manual&&habit(w,f)
  if(learned)events.push({id:learned.evidence,title:learned.title,day:learned.day,at:learned.at,friend:learned.who,kind:'habit',type:'handHabit',item:learned.key})
  const callback=!manual&&previousSeason(w,look,events)
  const voice=manual?'你说的这身，能让我先试一试吗？':callback?.voice||marketReason(w,f,events)||lines[look][0]
  const q={id:w.eid+1,look,from,field:f,at:w.at,day:w.day,status:'open',events,voice,story:lines[look][1],cause,score:m.value,style:{...z.style},motif:recipes[events.findLast(e=>e.item&&e.kind==='work')?.item]?.motif||v.motif}
  if(learned){
    q.habit=learned
    q.place=w.people[0].place
    q.cause+='还记得和'+name(w,learned.who)+'聊过的「'+learned.title+'」。'
    q.story+='想在新衣上悄悄藏下'+learned.feature+'。'
    q.motif=learned.feature
    events.sort((a,b)=>a.id-b.id)
  }
  anchorWish(w,q,m)
  check(!z.collection.includes(look)||q.role,'等到又有了新鲜事再来吧。',409)
  const e=j.emit('wish',[0],w.people[0].place,'想成为'+(q.role?.name||looks[look].name),q.voice+q.story,q.cause,'愿望簿里多了一页。',{field:f,prev:[q.role?.work,q.role?.contact,callback?.id,learned?.evidence,...q.events.map(x=>x.id).reverse()],weight:10,manual})
  const art=w.tide?.work.findLast(a=>a.pattern.shape===f&&a.told)
  if(art)q.print={id:art.id,title:art.title,pattern:art.pattern,use:art.use.id}
  // Preserve the original chapter and the selected costumes while keeping
  // the live snapshot bounded. Older journal pages keep their own receipts.
  if(z.wishes.length>=40){
    const keep=new Set(z.collection.map(key=>wearing(z,key)?.id))
    const i=z.wishes.findIndex((a,i)=>i>0&&!keep.has(a.id))
    if(i>=0){
      const past=z.wishes.splice(i,1)[0]
      if(past.habit&&past.status==='worn'){
        const m=past.folded||threads(w).find(t=>t.id===past.habit.id)
        if(m?.worn&&!m.worn.wish&&m.worn.id>past.id){
          m.worn.wish=past.id;m.worn.pattern=past.habit.evidence
        }
      }
      retireSheet(w,past.folded)
    }
  }
  z.wishes.push(q);z.lastOffer=w.tick
  return e
}
export function considerWish(j){
  const w=j.w,z=w.identity
  if(activeWish(w)||w.tick-z.lastOffer<384)return
  if(laterLife(w)&&(!z.round||w.tick-z.round.tick<10*48))return
  const v=nextVocation(w,opportunities(w))
  const stall=w.markets?.current
  if(v&&stall?.field===v.f&&!stall.outcome&&stall.due<=w.tick+36)return
  if(v)createWish(j,v.look)
}
export function wishAnswer(j,{id,answer}){
  const w=j.w,z=w.identity,q=activeWish(w)
  check(q&&q.id===id,'愿望的状态已经变化。',409)
  one(answer,['later','agreed','declined','open'])
  check(q.status!==answer,'已经处理过这个愿望了。',409)
  q.status=answer;q.changed=w.at
  if(answer==='declined'){if(!z.declined.includes(q.look))z.declined.push(q.look);z.lastOffer=w.tick}
  const story={later:'你把愿望夹在书里，等有空再看。',agreed:'你答应一起做这身新造型。',declined:'你收起了这次提议，往后不会主动重提这身。',open:'你重新翻开了这一页。'}[answer]
  return j.emit('respond',[0],'home',(q.role?.name||looks[q.look].name)+' · '+{later:'放一放',agreed:'约好了',declined:'收进抽屉',open:'再看看'}[answer],story,'你给这次愿望的答复。','过去的经历和手艺都留着。',{field:q.field,prev:[q.id],weight:3})
}
export function wear(j,key,wish){
  const w=j.w,z=w.identity,q=activeWish(w)
  one(key,Object.keys(looks))
  const fresh=q?.look===key&&(wish==null||q.id===wish)
  // A pending variation on an owned shell needs consent too. An explicit
  // archived id selects just that former outfit, never the pending one.
  const current=wearing(z,key)
  const related=fresh?q:wish==null?current:z.wishes.find(a=>a.id===wish&&a.status==='worn'&&a.look===key)
  check(fresh?q.status==='agreed':z.collection.includes(key)&&(wish==null||!!related),
    '先答应这个愿望，才可以模拟换装。',409)
  check(key!==z.wear||related?.id!==current?.id,'现在就是这一身。',409)
  const prev=z.wear,fromRole=wearing(z)?.role?.name
  if(fresh){
    q.status='worn';q.changed=w.at
    if(!z.collection.includes(key))z.collection.push(key)
    z.lastOffer=w.tick
  }
  if(related)(z.dressed??={})[key]=related.id
  const memo=related?.events?.at(0),r=related?.role
  z.wear=key
  const note=r?r.phrase+(fresh?'这回想试试'+recipes[r.goal].name+'。':'还记得那次做的'+recipes[r.key].name+'。'):
    looks[key].phrase+(memo?'还记得那天吗？'+memo.title+'。':'')
  const e=j.emit('wear',[0],'home',w.name+'换上了'+(r?.name||looks[key].name),note,
    '你在本机模拟了换装。',looks[key].effect,{field:lookField(key),weight:8,prev:[related?.id]})
  const change=cap(z.changes,{from:prev,...(fromRole&&{fromRole}),look:key,at:w.at,id:e.id,day:w.day,
    ...(related&&{wish:related.id}),...(r&&{role:r.name})},80)
  if(fresh&&w.edition===4)nextRound(w,related,e)
  markWear(w,related,e)
  oldLook(j,change)
  return e
}
export function proposeDetail(w,text){
  const q=activeWish(w)
  check(q,'现在没有要改的造型。',409)
  const phrase=str(text,120)
  if(/随口|暂时不|别改|先不改|不改了|算了|停一下|取消修改/u.test(phrase))return {cancelled:true}
  const before=q.edits?.at(-1)?.before
  const back=/前一版|上[一个次]*版|恢复之前|还原之前|改回上次/u.test(phrase)
  if(back)check(before,'这身还没有更早的版本。')
  const next={side:'left',...(back?before:q.style)}
  const toc=palette.find(x=>phrase.includes(x))
  const form=shapes.find(x=>phrase.includes(x))
  const remove=/(不要|去掉|取消|别留|不留|不保留|抹掉|不要再有|拿掉|不加|不用|别加|别做|不做).{0,9}(牙印|齿印|缺口)|(?:牙印|齿印|缺口).{0,6}(?:别留|去掉|不要|取消)|光滑(?:的)?(?:边|帽檐)/u.test(phrase)
  const stay=/(牙印|齿印|缺口)/u.test(phrase)&&!remove
  const left=phrase.includes('左'),right=phrase.includes('右')
  check(!(left&&right),'同时提到了左右两边，请选希望保留的一侧。')
  check(toc||form||stay||remove||back||left||right,'可以先选颜色、轮廓，或告诉我齿印要留在哪边。')
  if(toc)next.color=toc
  if(form)next.base=form
  if(remove||stay)next.notch=!remove
  if(left||right){
    next.side=left?'left':'right'
    if(/正面看|我这边|我的|面向我|画面|我的视角|我看/u.test(phrase))next.side=left?'right':'left'
  }
  return {style:next,look:q.look,id:q.id,back,confirm:true}
}
export function style(j,a){
  const w=j.w,q=activeWish(w)
  check(q&&(!a.id||a.id===q.id),'请先打开要修改的愿望。',409)
  q.edits??=[]
  const last={side:'left',...q.style}
  const edit=a.undo?q.edits.pop():a.reverse?q.edits.find(t=>t.seq===a.reverse):null
  if(a.undo||a.reverse)check(edit,'没有更早的版本了。',409)
  const next=edit?edit.before:{notch:flag(a.notch),side:one(a.side||last.side,['left','right']),color:one(a.color,palette),base:one(a.base,shapes)}
  if(!a.undo){
    // The first explicit confirmation can match the picture, and is still a real preference.
    check(q.edits.length===0||Object.keys(next).some(k=>last[k]!==next[k]),'和上次的选择相同。')
    cap(q.edits,{at:w.at,before:last,after:next,seq:(q.revision||0)+1},40)
  }
  q.style={...next}
  q.revision=(q.revision||0)+1
  return j.emit('style',[0],'home',edit?'找回上一张草图':'一起改了张草图',[next.color,next.base,next.notch?'角色的'+(next.side==='left'?'左':'右')+'侧留小齿印':'去掉小齿印'].join(' · '),'你亲自选的细节。','只改'+looks[q.look].name+'，旧造型照旧。',{prev:[q.id]})
}
export function changePrint(j,a){
  const w=j.w,q=activeWish(w)
  check(q&&q.id===a.id,'只能调整当前还在商量的愿望。',409)
  const list=q.printEdits??=[]
  const saved=a.undo?list.pop():null
  if(a.undo)check(saved,'没有更早的纹样了。')
  const art=a.art==null?null:w.tide.work.find(t=>t.id===a.art)
  check(art||a.art==null,'只能从本镇画册选择自己的原稿或合印。')
  if(!saved){
    check(!(q.print?.id===art?.id&&q.manualPrint),'已经是这版了。')
    cap(list,{old:q.print??null,manual:!!q.manualPrint},12)
    q.print=art?{id:art.id,title:art.title,pattern:art.pattern,use:art.use?.id}:null
    q.manualPrint=true
  }else{q.print=saved.old;q.manualPrint=saved.manual}
  q.revision=(q.revision||0)+1
  return j.emit('style',[0],'home',saved?'找回了之前的纹样':q.print?'选了「'+q.print.title+'」':'留下素色的衣摆','衣服可以换，一起画过的那张草图还在。','你在试装台选了纹样。','已经更新这身的造型意向单。',{prev:[q.id,q.print?.id]})
}
export function design(w,look,wish){
  const z=w.identity
  one(look,Object.keys(looks))
  const active=activeWish(w)
  const q=wish==null?(active?.look===look?active:wearing(z,look)):z.wishes.find(t=>t.id===wish&&t.look===look&&t.status!=='declined')
  check(wish==null||q,'这页意向单已经收好。',409)
  check(q||z.collection.includes(look),'先发起愿望。',409)
  const style=q?.style||z.style
  return {format:'deskbot-concept-2',purpose:'角色造型意向，未经装配和切片验证',look,name:looks[look].name,companion:w.name,
    // No private signal text or task content is sent to the workbench.
    evidence:(q?.events??[]).map(e=>({day:e.day,id:e.id,type:e.type,material:e.item||null})),
    revision:q?.revision||0,appearance:{side:style.notch?(style.side||'left'):null,scope:look,part:look==='frog'?'泡芙帽檐':look==='moon'?'怀里的月亮':'月牙装饰',motif:!style.notch&&/齿印|牙印|缺口/u.test(q?.motif)?'月牙酥的圆弧':q?.motif||'怀里的小月亮',palette:style.color,silhouette:style.base,notch:style.notch,request:style.notch?'角色自身'+(style.side==='right'?'右':'左')+'侧保留月牙小齿印':'不做齿印，收成连续光滑曲面'},
    stitch:q?.habit?{from:q.habit.evidence,feature:q.habit.feature,
      viewBox:[0,0,64,64],paths:cuts(q.habit),lineCap:'round',lineJoin:'round',strokeWidth:5,
      scope:q.print?'主纹样下方，贴合衣摆的双色线纹':'随衣服曲面延伸的双色线纹',
      placement:'与外壳一体成形，颜色与线宽待试制确认'}:undefined,
    voice:looks[look].voice,phrase:q?.role?.phrase||looks[look].phrase,...(q?.role&&{character:roleBrief(q)}),
    imprint:q?.print?{drawing:q.print.pattern,origin:q.print.id,used:q.print.use,scope:'仅作本体配色与曲面纹样参考',chosen:q.manualPrint?'user':'town'}:undefined,
    core:'S17',printer:'Bambu Lab A1 mini',locked:['四片内壁和卡扣','双麦克风与扬声器','屏幕前框与视角','转轴活动间隙','内置磁铁与接口'],separateBadge:false}
}
