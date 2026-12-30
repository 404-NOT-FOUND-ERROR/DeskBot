// The roof at the centre of an introduction determines which messenger can
// answer. Observers see the same forecast as the engine, with no random draw.
export const messengers={
 rabbit:{name:'月桂兔',field:'baker',mark:'垂下来的长耳朵',quote:'耳尖抖了两下，落下来一阵很香的糖霜。',ask:'灯上的月桂叶能不能卷起来一点，像那只兔子的耳尖？',ink:'#e69148',color:0xffb661},
 fox:{name:'花信狐',field:'botany',mark:'缀着花瓣的尾巴',quote:'尾巴从星星底下扫过，花瓣一片片往上飞。',ask:'想在灯边种一圈小花，像那条被春风吹散的尾巴。',ink:'#e07378',color:0xff8477},
 whale:{name:'帆船鲸',field:'maker',mark:'背鳍上的小帆船',quote:'有条小船在鲸背上迎风摆帆，明明离岸那么远。',ask:'给这盏灯也加一面小帆吧，跟鲸背上的一样。',ink:'#308ead',color:0x58dce1},
 bird:{name:'拾星雀',field:'sky',mark:'翅膀下的碎星',quote:'那对翅膀只拍了一下，广场上的影子就晃了一晃。',ask:'我想试试带星斑的羽毛。一片就够，留给走夜路的人看。',ink:'#8167bd',color:0xab9bff}
}
export const birdOf=field=>Object.keys(messengers).find(k=>messengers[k].field===field)
export const flightHour=w=>({春:19.5,夏:20.5,秋:19,冬:18.5})[w.season]??19.5
export const timeTag=w=>{const h=flightHour(w);return Math.floor(h)+(h%1?':30':':00')}
export const lettersOf=w=>w?.nights?.letters||[]
export const postInSky=(w,id)=>id?lettersOf(w).find(q=>q.id===+id):lettersOf(w).at(-1)
export const isFlying=(w,q=postInSky(w))=>!!q&&q.tick<=w.tick&&w.tick-q.tick<3
export const readySky=w=>['clear','stars','feast'].includes(w.sky)
export const gapNights=(w,q=postInSky(w))=>!q?0:Math.max(0,q.next-w.day)
export function forecast(w){
 const last=postInSky(w)
 if(isFlying(w,last))return '今晚的三盏灯，已经把'+messengers[last.shape].name+'请来了。'
 const windows=Object.values(w.windows?.displays||{})
 if(windows.length<3)return windows.length?'有 '+windows.length+' 家店亮着灯，还差 '+(3-windows.length)+' 家。':'还没有亮灯的店。第一步是等一封橱窗约稿。'
 if(new Set(windows.map(t=>t.by)).size<3)return '三盏灯要有三个不同的落款。还在等新画稿。'
 if(gapNights(w,last))return '邮差在歇脚，最快再过 '+gapNights(w,last)+' 天回来。'
 if(last&&!windows.some(t=>t.lit>last.id))return '在等一盏新灯，也在等街坊有新的来往。'
 if(!readySky(w))return '风雨天夜邮停飞，等屋檐干了再看。'
 return '每天 '+timeTag(w)+' 起看落款。还需要三位画稿人在十二天内留下两段相连的新故事。'
}
