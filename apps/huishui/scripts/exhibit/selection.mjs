// Curated content only. The build gets the geometry and the story from the
// same factories that drive a resident town. No snapshots of a player.
const exhibits=[
  ['rides','wheel','候风灯轮','sky',1,'沿着金色辐条找一轮弯月，看看十只吊舱怎样保持水平。'],
  ['rides','wheel','八舱小轮','pine',0,'少两只舱，窗外的风也显得更宽。'],
  ['rides','carousel','木鲸巡游','apple',0,'红白篷下，木鲸绕着灯芯游。'],
  ['rides','carousel','蓝莓马戏团','sky',3,'把糖果篷换成深蓝色，坐船去逛晚市。'],
  ['rides','orrery','星轨花钟','frost',1,'沿着两重轨道找星星。月牙挂在最外面。'],
  ['rides','orrery','日晷花钟','amber',2,'给温暖的沙海装一座会转的小太阳。'],
  ['rides','mill','四叶磨坊','apple',1,'看风车扇叶轮流掠过门楣。'],
  ['rides','mill','五叶磨坊','pine',4,'松林里多出的一叶，是给下雪天留的。'],
  ['rides','palmhouse','贝叶温房','lagoon',0,'花开在穹顶，旋转的叶冠会带着晨光经过每一面窗。'],
  ['street','shop','谷仓小铺','honey',0,'单层小店，低檐和条纹雨篷把道路让给行人。'],
  ['street','shop','星标杂货铺','sky',2,'住在二楼，楼下卖收到的星光。'],
  ['street','shop','花港商店','coral',5,'把门和招牌安排在街边的另一侧。'],
  ['street','cabin','杏色小屋','apple',3,'暮色里从苹果园回家。'],
  ['street','cabin','松林尖顶','frost',2,'屋檐高一点，雪就滑下来一点。'],
  ['street','cart','晴天推车','honey',0,'停在入口旁的小摊，可以沿街挪动。'],
  ['street','cart','花市推车','coral',1,'换了遮棚，给鲜花留点阴凉。'],
  ['street','cart','漂洋小铺','lagoon',2,'沿着花园的外围，找一处适合停留的地方。'],
  ['street','lamp','引路灯','pine',0,'在白天和蓝调时刻之间切换，试试灯芯。'],
  ['street','lamp','路角风灯','amber',2,'另一种顶盖适合排在拐角。'],
  ['street','bench','望远长椅','pine',2,'木板排成两层靠背，坐下来看船。'],
  ['street','bench','花窗长椅','coral',1,'晴天把一整个下午留在树下。'],
  ['wild','tree','雪松','frost',0,'层叠的松枝托住冬天。'],
  ['wild','tree','山坡常青树','pine',1,'在针叶林里错开高低和朝向。'],
  ['wild','tree','盐湾棕榈','lagoon',0,'风从水边来，树冠在高处打开。'],
  ['wild','tree','杏花树','apple',4,'整片花冠松松地落在树梢。'],
  ['wild','tree','麦芽秋树','amber',1,'和磨坊一起，给秋收季上色。'],
  ['wild','sprout','早起的嫩芽','clover',0,'一株会散步的芽，背着书包。'],
  ['wild','sprout','引星帽','sky',1,'帽檐上有一盏小小的星灯。'],
  ['wild','sprout','蘑菇伞','coral',2,'宽檐菇帽撑着一路的好天气。'],
  ['wild','sprout','长耳旅人','apple',3,'两只长耳跟着脚步轻轻晃。'],
  ['wild','cloudRay','星帆鳐','sky',0,'风从翼尖滑过，身下一枚小铃跟着摆动。'],
  ['wild','cloudRay','麦穗鳐','amber',1,'一对长着麦穗的金角，替山坡上的风指路。'],
  ['wild','cloudRay','花窗鳐','apple',2,'翼缘开出花瓣，尾巴载着一颗小星星。'],
  ['wild','cloudRay','雪灯鳐','frost',3,'夜里找一找眉间的月牙，还有翼下的微光。']
]
const spans=[
 ['honey',13.5,3.55,.39],['coral',13,2.85,.45],['lagoon',17,2.5,.86],['apple',9.75,2.1,.36],
 ['amber',20,3.75,.9],['frost',11.5,2.75,.68],['lagoon',9,3,.15],['pine',16,2.85,.71],
 ['apple',8.5,2.6,.24],['amber',12.5,2.2,.65],['sky',18.75,3.85,.78],['clover',10.75,2.4,.3]
]
export const selection=exhibits.map(([family,kind,title,biome,variation,detail])=>({family,title,detail,config:{kind,biome,variation}}))
for(const [variation,[biome,length,width,arch]] of spans.entries()){
  selection.push({family:'spans',config:{kind:'bridge',biome,variation,length,width,arch},
    detail:'桥面跨度 '+length+'，通行宽度 '+width+'，拱高 '+Number(arch.toFixed(2))+'。尺寸用镇内的世界单位表示。'})
}
export const readings=[
  {scenario:'stillSea',seed:'海盐汽水',biome:'lagoon',title:'海里的一面镜子'},
  {scenario:'swell',seed:'风来8',biome:'apple',title:'给潮汐折一只船'},
  {scenario:'sunBraid',seed:'风来11',biome:'sky',title:'风吹过太阳的发辫'}
]
for(const {scenario:kind,biome} of readings)for(const variation of [1,0]){
  selection.push({family:'finds',config:{kind,biome,variation},
    detail:variation?'这是一件刚到镇上的原物。下一件，是居民用它做出的作品。':'上一件原物变成了这件作品。到「小剧场」看一次完整的推演。'})
}
export const categories={rides:'游园',spans:'桥梁',street:'街屋',wild:'林间',finds:'来物',play:'小剧场'}
