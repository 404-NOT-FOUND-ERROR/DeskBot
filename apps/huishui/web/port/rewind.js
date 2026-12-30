import {s,lab,link} from '../town/ui.js'
// The dawn snapshots rotate during a jump. Use the explicit pre-flight
// snapshot, never the newest mark in the list.
export function rewind(){
 if(!lab())return ''
 const q=s.data?.marks?.find(m=>m.kind==='auto')
 if(!q||q.tick>s.data.town.tick||!/^(?:筑屋前|岸边试演前|等下一件来物前|等碰面前|等夜邮前|去老地方前|去看纸花前|去看橱窗前|追下一次郊游前|开启结伴生活前) · 第 \d+ 天$/.test(q.label))return ''
 return link('restore:'+q.id,'回到'+q.label,'back')
}
