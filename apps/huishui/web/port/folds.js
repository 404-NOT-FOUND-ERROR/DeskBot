// A keepsake joins two *different* exchanges with the same person. Only
// recorded work qualifies. Reading a cabinet never advances a resident.
import {threads} from './pegs.js'
export const models={
  baker:{name:'糖纸走马灯',turn:'让灯转一圈，两幅画就一前一后地亮起来。',hue:0xdb6038},
  sky:{name:'小小星仪',turn:'沿着两道弧线，旧事和新事隔一会儿就能碰面。',hue:0x6760bb},
  maker:{name:'口袋风车',turn:'一人折两片纸叶，风一吹，就分不清哪一片是谁的了。',hue:0x188c83},
  botany:{name:'纸翼蝶',turn:'一人折了半边翅膀，轻轻一碰，整只蝴蝶就醒了。',hue:0x6f9d3e}
}
export function diptych(w,m,all=threads(w)){
  if(!m?.fold)return
  const a=all.find(t=>t.id===m.fold.old)
  if(!a?.returned||!a.habit||a.who!==m.who||m.k===a.k||!models[m.field])return
  return {a,b:m,...models[m.field],field:m.field,who:m.who,id:m.fold.id,day:m.fold.day}
}
export function cabinet(w,i=0){
  const all=threads(w)
  return all.filter(t=>t.fold&&(!i||t.who===i)).map(t=>diptych(w,t,all)).filter(Boolean).sort((a,b)=>b.id-a.id)
}
