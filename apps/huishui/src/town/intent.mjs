import {check,str,clamp} from '../common.mjs'
import {recipes,items,looks} from './catalog.mjs'
import {activeWish,proposeDetail} from './identity.mjs'
import {selectProject} from './plan.mjs'

// A chat can open a draft. Neither a model response nor an unconfirmed utterance writes a record.
export function draftInChat(w,question){
  const market=w.markets?.current,q=activeWish(w)
  const sign=question.match(/(?:招牌|摊位|摊子|摊名|小摊|店名)(?:上)?(?:就|想|改|可以)?(?:写着|写上|写|叫做|叫|改成|用|取名为|取名|起名叫|起名)?[“「『"：:\s]*([^。！？，、？,.!?”」』"]{1,15})[”」』"]?[。！!]*$/u)
  if(/随口|算了|先别改|说着玩|先不改|别当真/u.test(question))return {line:'好呀，先搁一搁。原来的照旧。'}
  if(sign&&/(?:写|叫|改成|取名|起名)/u.test(question)&&!/叫什么|叫什么名字|什么|记得|别叫|不要|以前|上次|之前|为什么/u.test(question)&&market){
    const text=sign[1].trim().replace(/^就叫|^改成|^叫/u,'')
    if(!/^[\p{Script=Han}A-Za-z0-9 ·~～&+\-]{1,14}$/u.test(text))return {line:'招牌上能写十四个字。换个短一点的名字试试？'}
    if(market.outcome)return {line:'这回收摊了。下次约好出摊，再来改招牌吧。'}
    if(market.sign?.user&&market.sign.name===text)return {line:'记得呀，招牌上已经写着「'+text+'」啦。',event:market.sign.id}
    return {line:'「'+text+'」。我想在旁边画个小记号。就写在这块招牌上，好吗？',draft:{type:'sign',text,issue:market.issue}}
  }
  if(/(?:看看|看一下|给我看|试试|预览|想看|试穿|想变成)/u.test(question)){
    const k=[['cosmo',/宇航|太空|胶囊/],['leaf',/兔|背带/],['frog',/蛙|青蛙|点心师/],['lamb',/羊/],['moon',/月亮保管员/]].find(([k,re])=>re.test(question))?.[0]
    if(k)return {line:'我把「'+looks[k].name+'」那张翻出来给你看。先看样子，身上这套照旧。',draft:{type:'outfit',look:k}}
  }
  if(/牙印|齿印|缺口|焦糖色|上一版|前一版|这顶帽子/u.test(question)&&/改|留|删|去掉|拿掉|恢复|一版|想要|不要|别做|换成|做成|加上|去除/u.test(question)){
    if(!q)return {line:'先在愿望簿里挑一身要改的样子吧。',draft:{type:'wardrobe'}}
    if(/泡芙|蛙/u.test(question)&&q.look!=='frog')return {line:'手头这页是'+looks[q.look].name+'。我先把泡芙蛙那张找出来，免得改错。',draft:{type:'outfit',look:'frog'}}
    try{
      const parsed=proposeDetail(w,question)
      if(parsed.cancelled)return {line:'先放一放。原来的照旧。'}
      const a=parsed.style,mark=a.notch?'齿印留在我'+(a.side==='left'?'左':'右')+'边':'边缘收光滑'
      return {line:'只改这身'+looks[q.look].name+'。'+mark+'，配色用'+a.color+'。你先看一眼？',draft:{type:'style',id:q.id,revision:q.revision||0}}
    }catch{
      return {line:'我怕弄错，咱们在图上指一下要改的位置？',draft:{type:'tailor',id:q.id,revision:q.revision||0}}
    }
  }
  return null
}
export const wantsIdea=s=>/接下来|下一件|下一个|你有什么打算|明天.{0,4}(想|打算|做)|下回.{0,4}想|想做点什么/u.test(s)
export function availablePlans(w){
  const p=w.people[0]
  if(p.idea&&p.idea.until>=w.tick)return []
  return selectProject(w,p).map(({key,why})=>{
    const g=recipes[key]
    return {key,name:g.name,why,needs:g.inputs.map(i=>items[i].name)}
  })
}
export function ideaDraft(w,plan){
  return {type:'idea',key:plan.key,tick:w.tick,label:plan.name}
}
export function recordIdea(j,a){
  const w=j.w,p=w.people[0]
  check(a.tick===w.tick,'已经过了半小时，让它按现在的情况再想一次。',409)
  const plan=availablePlans(w).find(t=>t.key===a.key)
  check(plan,'现在的打算变了，听它再讲一次吧。',409)
  const r=recipes[plan.key]
  const e=j.emit('inspire',[0],p.place,w.name+'在草稿上画了'+r.name,
    '在纸边记下了'+plan.needs.join('、')+'。',plan.why,
    '下一次挑手艺活时会先考虑这件。还要备料、排队和动手。',{field:r.field,item:r.id,prev:[p.last],weight:5})
  p.idea={field:r.field,recipe:r.id,id:e.id,until:w.tick+72,source:'刚才聊到的'+r.name}
  p.spark[r.field]=clamp(p.spark[r.field]+8,0,60)
  return e
}
