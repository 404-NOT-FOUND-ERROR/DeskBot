import { DAY, MIN, day, time, check, id, num, one, flag, str, cap, find } from './common.mjs'

export const initTools=()=>({timer:null,alarms:[],tasks:[],notes:[],carry:null,rounds:[],totals:{focus:0,minutes:0,done:0,carried:0}})
const cn = {focus:'专注',break:'休息'}
function nextClock(hhmm,at,tz) {
  check(typeof hhmm==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(hhmm),'请输入有效的时分')
  const ts=Date.parse(day(at,tz)+'T'+hhmm+':00Z')-tz*MIN
  return ts>at?ts:ts+DAY
}
const receipt=(type,required,at,more={})=>({type,at,required,...more})
export const left=(timer,at)=>timer?Math.max(0,timer.end===null?timer.remaining:timer.end-at):0
const dueTime=(v,now)=>v===null||v===undefined?null:num(v,now+1,now+DAY*365*5)
function add(arr,value,n=300){check(arr.length<n,'列表已满，请先整理');arr.unshift(value);return value}
function del(arr,k){arr.splice(arr.indexOf(find(arr,k)),1)}
export function advanceTools(s,now,tz){
  const events=[], t=s.timer
  if(t&&t.end!==null&&t.end<=now){
    s.timer=null
    cap(s.rounds,{end:t.end,minutes:t.minutes,kind:t.kind,task:t.task},512)
    if(t.kind==='focus'){s.totals.focus++; s.totals.minutes+=t.minutes}
    events.push(receipt(t.kind+'.elapsed',t.minutes+' 分钟的'+cn[t.kind]+'计时到了。',t.end,{minutes:t.minutes,ref:t.id,task:t.task}))
  }
  for(const a of s.alarms){
    const fire=(when,kind)=>events.push(receipt('alarm.elapsed',time(when,tz)+'，闹钟响了。',when,{ref:a.id,ring:kind}))
    if(a.enabled&&a.next<=now){
      const at=a.next+(a.daily?Math.floor((now-a.next)/DAY)*DAY:0)
      fire(at,'clock')
      a.enabled=a.daily; a.next=a.daily?at+DAY:null
    }
    if(a.snooze!==null&&a.snooze<=now){fire(a.snooze,'snooze');a.snooze=null}
  }
  for(const task of s.tasks) if(!task.done&&task.due!==null&&!task.sent&&task.due<=now){
    task.sent=true
    events.push(receipt('task.due',time(task.due,tz)+'，有一项待办到时间了。',task.due,{ref:task.id}))
  }
  return events.sort((a,b)=>a.at-b.at)
}
export function actTools(s,a,now,tz) {
  const say=(required,more={})=>receipt(a.op,required,now,more)
  const t=s.timer
  switch(a.op){
    case 'timer.start': {
      check(!t,'计时正在进行，请先结束当前一轮',409)
      const minutes=num(a.minutes,1,180),kind=one(a.kind??'focus',['focus','break'])
      if(a.task) check(!find(s.tasks,a.task).done,'这条待办已完成')
      s.timer={id:id(),minutes,kind,task:a.task||null,end:now+minutes*MIN,remaining:null,start:now}
      return say(minutes+' 分钟'+cn[kind]+'计时已开始。',{minutes})
    }
    case 'timer.pause':
      check(t&&t.end!==null,'没有可暂停的计时',409)
      t.remaining=left(t,now);t.end=null
      return say('计时已暂停。')
    case 'timer.resume':
      check(t&&t.end===null,'没有暂停的计时',409)
      t.end=now+t.remaining;t.remaining=null
      return say('继续计时。')
    case 'timer.stop':
      check(t,'计时已结束',409);s.timer=null
      return say('计时已取消。')
    case 'alarm.add': {
      const next=nextClock(a.clock,now,tz),daily=flag(a.daily??false)
      check(!s.alarms.some(x=>x.clock===a.clock&&x.enabled),'这个时间已有闹钟',409)
      add(s.alarms,{id:id(),clock:a.clock,daily,enabled:true,next,snooze:null,label:str(a.label??'',50,0)},32)
      return say((daily?'每天':day(next,tz)===day(now,tz)?'今天':'明天')+a.clock+' 的闹钟已设好。')
    }
    case 'alarm.toggle': {
      const x=find(s.alarms,a.id);x.enabled=flag(a.on)
      if(a.on) check(!s.alarms.some(y=>x.id!==y.id&&y.clock===x.clock&&y.enabled),'这个时间已有闹钟',409)
      x.next=x.enabled?nextClock(x.clock,now,tz):null;x.snooze=null
      return say(x.enabled?'闹钟已开启。':'闹钟已关闭。')
    }
    case 'alarm.snooze': {
      const x=find(s.alarms,a.id)
      x.snooze=now+5*MIN
      return say('5 分钟后再提醒。')
    }
    case 'alarm.remove':del(s.alarms,a.id);return say('闹钟已删除。')
    case 'task.add':
      add(s.tasks,{id:id(),text:str(a.text,160),created:now,done:false,due:dueTime(a.due,now),sent:false})
      return say(a.due?'待办已添加，会在 '+day(a.due,tz).slice(5)+' '+time(a.due,tz)+' 提醒。':'待办已添加。')
    case 'task.edit': {
      const x=find(s.tasks,a.id);x.text=str(a.text,160)
      if(a.due!==undefined&&a.due!==x.due){x.due=dueTime(a.due,now);x.sent=false}
      return say('待办已更新。')
    }
    case 'task.toggle': {
      const x=find(s.tasks,a.id)
      x.done=flag(a.done)
      if(x.done&&!x.finished){x.finished=now;s.totals.done++}
      if(x.due&&x.due<=now)x.sent=true
      return say(x.done?'已勾选。':'放回待办了。')
    }
    case 'task.remove':
      del(s.tasks,a.id); if(t?.task===a.id)t.task=null
      for(const r of s.rounds)if(r.task===a.id)r.task=null
      return say('待办已删除。')
    case 'note.add':add(s.notes,{id:id(),text:str(a.text,2000),at:now});return say('已记下。')
    case 'note.edit':Object.assign(find(s.notes,a.id),{text:str(a.text,2000),at:now});return say('已改好。')
    case 'note.remove':del(s.notes,a.id);return say('记录已删除。')
    case 'carry.save':case 'carry.take':case 'carry.clear': {
      const holder=a.task?find(s.tasks,a.task):s
      check(!holder.done,'已完成的事项不再显示下一步。')
      if(a.op==='carry.save'){
        holder.carry={text:str(a.text,160),at:now}
        return say('下次从这里接着做。')
      }
      if(a.op==='carry.take'){check(holder.carry,'没有未取回的下一步');s.totals.carried++}
      holder.carry=null
      return say('这一步已收起。')
    }
    default:check(false,'未知的日常操作')
  }
}
