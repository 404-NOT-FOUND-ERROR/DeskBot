// A chapter describes an attempt, not its outcome. The simulation chooses
// the pair, invitation, time and attendance. Only a kept date adds a page.
export const customs={
  bun:{
    name:'晚安面包艇', place:'oven', field:'baker', color:0xffb24c,
    hook:'发酵篮里的面团，总是往窗外轻轻拱。',
    steps:[
      ['给面团捏一个船头','把切口朝上，等它自己张帆。','面团真的鼓起一片小白帆。'],
      ['替面包艇缝好帆角','这边多撒一粒糖，试试能不能拐弯。','船头沿着案板，一点一点朝窗户转。'],
      ['送第一只面包艇离开案板','松手吧。明早让它自己认路。','小艇升到烤箱上方，经过的地方落下几颗面包星。']
    ],
    trace:'一只小面包艇浮在发酵篮上方，草莓糖是它的舷灯。'
  },
  parasol:{
    name:'蘑菇收雨铺',place:'garden',field:'botany',color:0xf87f6a,
    hook:'雨过天晴，有朵蘑菇还在轻轻打嗝。',
    steps:[
      ['给打嗝的蘑菇撑一把小伞','听，伞面上还有雨声。','一颗雨珠从地上跳回了伞里。'],
      ['给伞沿缝三个水兜','这颗装清早的雨，那颗给午后。','三颗水珠亮起了不一样的颜色。'],
      ['把晴天第一滴雨借给蘑菇','把伞倒过来，别惊动下面那棵小苗。','蘑菇打了最后一个嗝，伞下落了一场手掌大的雨。']
    ],
    trace:'一朵蘑菇撑着红伞，伞沿垂着三颗有颜色的雨珠。'
  },
  calf:{
    name:'鲸鱼座少了一颗星',place:'tower',field:'sky',color:0x86c8ff,
    hook:'有一颗星夜里乱跑，画好的星图总缺一角。',
    steps:[
      ['比着星图弯出一条鲸尾','缺的那一颗，像不像在往海里钻？','黄铜圈里晃了晃，浮出一截蓝尾巴。'],
      ['为星图里的鲸鱼画一条回路','这里留个口子，游累了它会回来。','一颗星停在尾鳍旁，绕了一小圈。'],
      ['等鲸鱼座游回黄铜圈','尾巴回来了。这次连它的影子也画上。','整条星鲸从镜片里跃了出来，背上正是走丢的那颗星。']
    ],
    trace:'一只蓝鲸在黄铜圈里游，背上的星星会慢半拍。'
  },
  swift:{
    name:'认路的信封',place:'post',field:'sky',color:0x72c8be,
    hook:'晒信纸的绳子上，有个空信封一见海风就扑腾。',
    steps:[
      ['给空信封折一双翅膀','左边再压一道折痕。它自己挑了方向。','信封轻轻抬起了两只纸翼。'],
      ['用一枚旧邮票教小燕子认路','记住屋瓦的颜色，找不到家就绕钟楼。','信封朝邮局转了身，脚下留了两点蓝墨。'],
      ['放飞准备回信的纸燕子','它衔了一张新纸。你说，会是谁先回信？','它绕着两人飞了一圈，落回晒纸绳。']
    ],
    trace:'一只邮票作尾巴的纸燕子，衔着空白回信纸。'
  },
  beetle:{
    name:'慢半拍的发条虫',place:'mill',field:'maker',color:0x88c35a,
    hook:'工坊最小的齿轮滚到街口，等了两个钟点才肯回来。',
    steps:[
      ['给迷路的齿轮配一双脚','每转半圈，先迈右脚。','两只小脚齐齐向前，齿轮翻了个跟头。'],
      ['替发条虫试一对新翅膀','再慢半拍。这样它就跟得上自己的影子了。','翼片一开一合，终于对上了脚步。'],
      ['陪发条虫走完第一圈','别给它上满劲，让它自己停下来看看。','发条虫飞到两人之间，停了一拍，向他们各鞠一个躬。']
    ],
    trace:'有只铜绿色的发条虫，走三步就停下来向人鞠躬。'
  },
  koi:{
    name:'回游灯鱼',place:'dock',field:'maker',color:0xff834a,
    hook:'船灯一亮，水里的倒影就叼着光游远了。',
    steps:[
      ['给一盏旧船灯绑上鱼尾','别拴死，尾巴得能摆。','橙色尾巴在风里试着甩了两下。'],
      ['给灯鱼嵌一对贝壳眼睛','一只认潮水，另一只看回来的船。','贝壳上映出了两片不同的海。'],
      ['试着让灯鱼认得归帆','它会跟着亮光回来。你先把手挪开。','小鱼游出一串金泡泡，在两人手心之间亮了起来。']
    ],
    trace:'一盏橙色的鱼形船灯，沿着两只木桩来回游。'
  },
  cloud:{
    name:'云朵慢茶铺',place:'square',field:'baker',color:0xf5a8d4,
    hook:'刚泡好的茶上飘着一小团云。旁边那杯也想要。',
    steps:[
      ['等杯子里的第一朵云升起来','慢一点搅，云就能在杯口站稳。','奶色的小云沿着杯沿打了个转。'],
      ['把一朵茶云分成两半','你托住那头，我在中间吹口气。','两朵小云一边一个，谁都舍不得先走。'],
      ['给两朵茶云安排换座','杯子别动，等它们自己交换位置。','小云绕了一圈，在彼此的杯口降下一阵糖星。']
    ],
    trace:'两只杯子上方，各有一朵正等着交换位置的小茶云。'
  },
  seed:{
    name:'菜篮里的热气球',place:'square',field:'botany',color:0xffc850,
    hook:'摊位上最轻的一篮种子，每天都比昨天高出一点。',
    steps:[
      ['给篮子拴一根蒲公英绳','飞之前，至少得有根线能牵住它。','小篮子悬在半空，轻轻地转了一面。'],
      ['用花片补好漏风的气囊','再补一片红的，让远处也能看见。','一颗种子从缝里探出头，长出了两只小叶子。'],
      ['送一篮种子去够风','瞧，已经比我站得高了。','篮子慢慢升起来，嫩芽在空中画出一条绿弧。']
    ],
    trace:'一篮会飞的幼苗，气球上缝着不同颜色的花片。'
  }
}
export const chapters=['初次动手','再赴老地方','两个人的成品']
export const duetOf=(w,a,b)=>[...(w.corners?.working||[]),...(w.corners?.pages||[]).slice().reverse()].find(q=>q.a===a&&q.b===b||q.a===b&&q.b===a)
export const cornerPages=w=>[...(w.corners?.working||[]),...(w.corners?.pages||[])].sort((a,b)=>b.last-a.last)
export const findCorner=(w,id)=>cornerPages(w).find(c=>c.id===+id)
export const inWindow=(w,q)=>!!q?.done&&q.until>w.tick&&w.corners?.windows[q.k]===q.id
export const atWork=(w,q)=>q?.visits.at(-1)?.tick===w.tick&&[q.a,q.b].every(i=>w.people[i].place===customs[q.k].place&&w.people[i].action==='meet')
export const oldSpot=(w,k)=>cornerPages(w).find(q=>q.k===k&&inWindow(w,q))
