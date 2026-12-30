import { cap, clamp, choose, day, hour, HOUR, DAY, noise, one, check, find, str } from './common.mjs'
import { titles, tracks } from './worlds.mjs'

// Continuity is carried by concrete things: a reply, a rescheduled visit,
// a habit evidenced by repeated choices, a small thing kept on the desk.
export const growth=()=>({mail:[],returnVisit:[],letters:[],habits:[],lastTurn:0,worn:[],markers:[],kept:null,
  causes:[],crafting:[],changes:{care:0,curious:0,craft:0,energy:0},nextReturn:0})
export function ensure(w){
  w.growth??=growth()
  return w.growth
}
const impacts={
  beacon:['把它挂到门口，等最晚回来的那个人','借着它的光找回了一把钥匙','把它带去了没有路灯的拐角','拿它和对岸打起了信号'],
  whale:['录下了屋檐下的第一场雨','用它接住了远处的一声口哨','在晚饭后给邻居听了听','把它放在窗边，听到了风换方向'],
  orbit:['用它记下了昨晚最亮的那颗星','找到了地图上没有的路','照着它走回了家','用它找到了北边的方向'],
  peach:['用它照看了门口那排新芽','拿它送了一份礼物给花房','把它带到了小小的苗圃','拿它去照料一株快干掉的薄荷']
}
const detailByThing={
  '暮色灯罩':'把小灯罩架在台阶旁，这回没有刺眼的光','折光灯':'用那盏灯照亮了一个岔路口','萤火路牌':'照着路牌领回了迷路的客人',
  '口袋灯':'第一次在黑暗里摸准了钥匙孔','星点投影灯':'说天花板上有一颗星像极了我','归途小夜灯':'说灯光刚好落在门槛边',
  '听雨罐':'把雨声留给了没赶上雨季的朋友','回声贝':'听见了隔壁传来的一句晚安','风铃':'说今天风里有两个音符',
  '留声匣':'把上次聚会的笑声送了回来','鲸歌哨':'吹了一段很像鲸歌的低音','雾笛':'用雾笛迎回了迟到的朋友',
  '寻星仪':'用它找到了最暗的那颗星','轨道钟':'第一次没错过远星经过的时刻','望远镜':'说月亮上真有一片海',
  '星图盘':'靠着盘上的北极星找回了方向','天线帽':'收到了一个很远很远的晚安','流星笔':'寄回一张画着流星的纸',
  '育苗盒':'说盒子里的第一颗芽破土了','露珠漏斗':'接住一整勺露水，足够浇一盆薄荷','风播篮':'在小径尽头看见了新芽',
  '花瓣压片夹':'寄回一朵压平的干花','小小温室':'说温室里的小苗长出了第二片叶子','滴灌壶':'帮邻居照看了三天的花'
}
export function sendWork(w,g){
  const l=ensure(w)
  const delay=(1+Math.floor(noise(w.seed,g.id,'post')*3))*DAY
  const pos=l.worn.findLast(x=>x.at<=w.at&&x.model===w.wear?.model)
  const outfit=pos&&w.wear&&w.wear.head===g.track?w.wear.head:null
  cap(l.mail,{at:w.at,due:w.at+delay,recipient:g.recipient,region:g.recipientRegion??w.p.name,obj:g.obj,arc:g.id,track:g.track,outfit},36)
  cap(l.crafting,{at:w.at,arc:g.id,track:g.track,obj:g.obj,failures:g.failures,friend:g.withFriend||false},40)
}
export function missed(w,f,act){
  const l=ensure(w)
  const debt={name:f.name,region:w.p.name,act,at:w.at,earliest:w.at+HOUR*2,expires:w.at+4*DAY}
  cap(l.returnVisit,debt,12)
}
export function apology(w){
  const debt=ensure(w).returnVisit.find(x=>x.earliest<=w.at&&x.expires>w.at)
  if(!debt)return null
  const f=w.people.find(x=>x.name===debt.name&&debt.region===w.p.name)
  return {debt,person:f,can:f?f.available:hour(w.at,w.tz)>=8&&hour(w.at,w.tz)<17}
}
export function makeUp(w,record){
  const {person:f,debt}=apology(w)
  w.doing=f?'去找'+f.name+'重新约时间':'给'+debt.name+'寄一封道歉信'
  w.location=f?.place??w.p.mail
  if(f){f.bond=clamp(f.bond+3,-30,100);f.met++}
  w.company=clamp(w.company-20)
  const l=ensure(w)
  l.returnVisit.splice(l.returnVisit.indexOf(debt),1)
  w.totals.repairs=(w.totals.repairs||0)+1
  record(w,'repair',f?'终于见到'+debt.name+'，把上次失约的事解释清楚了。':'给'+debt.name+'寄了一封道歉信。','那次约好'+debt.act+'，我却没赶上。',{highlight:true,arc:null,track:null})
}
export function pendingReply(w){
  return ensure(w).mail.find(x=>x.due<=w.at)
}
export function reply(w,record){
  const l=ensure(w),m=pendingReply(w)
  l.mail.splice(l.mail.indexOf(m),1)
  const f=w.people.find(f=>f.name===m.recipient&&w.p.name===m.region)
  if(f)f.bond=clamp(f.bond+2,-30,100)
  w.location=w.p.mail;w.doing='在读'+m.recipient+'的回信'
  w.interest[m.track]=clamp(w.interest[m.track]+2)
  w.curiosity=clamp(w.curiosity-22)
  const prior=l.letters.some(x=>x.obj===m.obj&&x.recipient===m.recipient)
  const effect=prior?'又用上了我做的'+m.obj+'，还把旧的也留着':detailByThing[m.obj]||choose(impacts[m.track],w.seed,m.arc)
  const line=m.recipient+'回信了，'+effect+'。'
  const turn=record(w,'reply',line,'那件'+m.obj+'送到了'+m.region+'。'+(m.outfit?'当时我穿着'+titles[m.outfit]+'。':''),{highlight:true,arc:m.arc,track:m.track})
  const arc=w.history.find(x=>x.arc===m.arc)
  const memory=w.shared.find(n=>n.project?.arc===m.arc)
  if(memory)Object.assign(memory.project,{replyAt:w.at,reply:line})
  if(arc){arc.log.push(turn);arc.returned=true}
  const item=w.room.find(x=>x.arc===m.arc)
  if(item)item.reply=turn.line
  cap(l.letters,{...m,read:w.at,detail:turn.line},28)
  recallOutfit(w,m,turn)
  w.totals.replies=(w.totals.replies||0)+1
}

// An old outfit can come to mind again. This stays local, expires quietly
// and never replaces the original wish or creates a manufacturing request.
function recallOutfit(w,mail,turn){
  const l=ensure(w)
  const track=mail.track
  if(w.wear?.head===track||w.blocked.includes(track))return
  if(w.wishes.some(x=>x.status==='open'||x.track===track&&['agreed','later'].includes(x.status)))return
  const first=w.wishes.findLast(x=>x.status==='worn'&&x.track===track)
  if(!first||mail.at<=first.worn||w.at-(w.lastWish??first.worn)<28*DAY)return
  const seen=l.recalls?.at(-1)
  const previous=l.worn.findLast(x=>x.track===track)
  if(seen&&w.at-seen.at<28*DAY||w.at-(previous?.at??first.worn)<28*DAY)return
  const anchor=first.proof.find(x=>x.obj===mail.obj)||
    first.proof.find(x=>x.recipient===mail.recipient&&x.region===mail.region)
  if(!anchor||anchor.arc===mail.arc)return
  // Do not surface the same memory twice for identical items and recipients.
  if(l.recalls?.some(x=>x.track===track&&(w.at-x.at<90*DAY||x.obj===mail.obj&&x.recipient===mail.recipient&&x.region===mail.region)))return
  const model=first.track+'-'+first.body
  const link=anchor.obj===mail.obj?'以前也做过一件'+mail.obj+'，还记得那时候的样子。':'那时我也给'+anchor.recipient+'做过'+anchor.obj+'。'
  cap(l.recalls??=[],{id:turn.id,at:w.at,track,model,wish:first.id,anchor:anchor.arc,arc:mail.arc,region:mail.region,
    recipient:mail.recipient,obj:mail.obj,letter:turn.line,link,line:mail.recipient+'来信说起'+mail.obj+'。我有点想念那身'+titles[track]+'了。'},12)
}


const lines={
  care:['先把给朋友的时间留出来','把原来那场约定圈进了日历。'],
  craft:['把难做的地方先试一遍','动手前先多画了一张草图。'],
  curious:['多绕一条路找灵感','在门边放了一本随身速写册。'],
  energy:['出门前给自己留个空当','在窗下留了一张能歇脚的椅子。']
}
export function grow(w,record){
  const l=ensure(w)
  if(w.totals.days<7||w.at-l.lastTurn<7*DAY)return
  const since=w.at-7*DAY
  const last=l.crafting.filter(x=>x.at>=since)
  const samples={
    craft:last.filter(x=>x.failures>0).map(x=>x.obj),
    care:l.letters.filter(x=>x.read>=since).map(x=>x.recipient+'的回信'),
    curious:[...new Set(last.map(x=>titles[x.track]))],
    energy:w.diary.slice(-7).filter(d=>d.stats.breaks>=8).map(d=>d.day+' 的休息')
  }
  const candidates=Object.entries(samples).filter(([key,items])=>items.length>=3&&!l.habits.some(x=>x.key===key&&w.at-x.at<28*DAY))
  const weight=([key,items])=>Math.min(items.length,4)+noise(w.seed,w.at,key)*1.4+.01*w.traits[key]
  candidates.sort((a,b)=>weight(b)-weight(a))
  const [key,evidence]=candidates[0]||[]
  if(!key)return
  // A single input never rewrites personality. Each adjustment is small, reversible, bounded.
  const strength=3
  for(const k of Object.keys(l.changes))l.changes[k]=clamp(l.changes[k]+(k===key?strength:-1),-8,8)
  l.lastTurn=w.at
  const [label,ritual]=lines[key]
  const reason={craft:'最近返过几次工',care:'接连收到朋友们的回信',curious:'最近试了好几样不同的手艺',energy:'最近常常需要歇一会儿'}[key]
  const line=l.habits.some(h=>h.key===key)?reason+'。又想起那件小事，'+label+'。':reason+'，我想'+label+'。'
  cap(l.habits,{key,label,at:w.at,reason,evidence:evidence.slice(-4),ritual},24)
  record(w,'habit',line,ritual,{highlight:true,arc:null,track:null})
}
export function disposition(w){
  const result={...w.traits}
  for(const [k,n] of Object.entries(ensure(w).changes))result[k]=clamp(result[k]+n)
  return result
}
export function outfitTrace(w,at,model,method,record){
  const l=ensure(w)
  const recent=l.recalls?.at(-1)
  if(recent&&!recent.dismissed&&!recent.worn&&model===recent.model&&at-recent.at<3*DAY)recent.worn=at
  const prev=l.worn.at(-1)
  if(!model||prev?.model===model&&at-prev.at<DAY)return
  const track=model.split('-')[0]
  const count=l.worn.filter(x=>x.model===model).length
  const cause=w.history.findLast(x=>x.track===track)
  cap(l.worn,{at,model,track,method,arc:cause?.arc||null},36)
  const accessory={peach:'桃花色的纸签',whale:'一枚水蓝书签',orbit:'绕一圈的银线',beacon:'一颗琥珀色纽扣'}[track]
  const ritual={peach:'在新草图上画了一朵花',whale:'把今天的风声记在谱子上',orbit:'给下一页添了一颗小行星',beacon:'给窗边的小灯留了一点光'}[track]
  const why=cause?'还记得给'+cause.recipient+'做的'+cause.obj+'。':'今天开始记下这一身衣服的日子。'
  record(w,'wear',(count?'又穿上了':'穿上了')+titles[track]+'，'+ritual+'。',why,{at,track,arc:null,highlight:true,share:false})
  cap(l.markers,{at,model,track,item:accessory,source:titles[track],where:'窗边',arc:cause?.arc??null,why,ritual},12)
}
export function favorite(w,key){
  const l=ensure(w)
  if(key===null){l.kept=null;return}
  const item=w.room.find(x=>x.arc===key)??l.markers.find(x=>x.model===key)
  check(item,'这件纪念物已收进抽屉。',404)
  const arc=w.history.find(x=>x.arc===item.arc)??w.side?.history.find(x=>x.id===item.arc)
  l.kept={...item,log:arc?.log??[],why:item.why??(arc?.recipient?'那一次做给了'+arc.recipient+'。':arc?.plan??'')}
}
