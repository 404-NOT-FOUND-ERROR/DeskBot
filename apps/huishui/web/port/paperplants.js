// A field-note supplies the silhouette, its co-author supplies a colour.
// Kept free of WebGL and browser globals so that the clock can run headless.
export const plants={
 flock:{name:'绵球蒲公英',clue:'起风时，一朵绵球会带着另外两朵转向。',ink:0xfffaf1},
 whale:{name:'云鲸风轮花',clue:'鲸尾形的翅片把风送进小小的信箱。',ink:0x74cfff},
 kite:{name:'飞鱼花',clue:'细叶卷成彩带，托起一群会转向的小鱼。',ink:0xff915a},
 sand:{name:'日环仙掌',clue:'花冠是一只小日晷，影子扫过叶缘的金点。',ink:0xffb642},
 bloom:{name:'蓝月金盏',clue:'瓷蓝色的外瓣里藏着一弯金月亮。',ink:0x78c5ff},
 caravan:{name:'驼铃果',clue:'花瓣藏着肉桂色的铃果，枝头挂着商队的三角旗。',ink:0xff7c50},
 chime:{name:'七音冰铃',clue:'七颗铃兰排着队，每颗都垂着一块冰晶。',ink:0x7bf6ff},
 skate:{name:'星镜雪莲',clue:'冰上的两道弧线绕成了薄荷色的星环。',ink:0xb7a1ff},
 crab:{name:'小贩糖灯菜',clue:'两只蟹钳托着一颗糖，外面包了层柚子色的纸。',ink:0xff7052},
 jelly:{name:'漂灯莲',clue:'灯罩下长出珍珠串，随潮水一齐明灭。',ink:0xec84e1},
 fawn:{name:'鹿枝萤兰',clue:'萤火从枝杈聚到角尖，像白鹿走过时那样。',ink:0xcdff83},
 conch:{name:'海歌扇贝花',clue:'扇形花冠托着一颗会发光的珍珠。',ink:0xff9fb7}
}
export const leavesByHand=[0xf4a05c,0xe39666,0xf16967,0x58d884,0xafa2ff,0x58b0ff,0xfac950,0x5ae1d7,0xe683b2,0xf7b454,0x8fc4cf,0x9677e4]
// Only a fulfilled common action can open a flower. An invitation, a rumour
// or a plan to do something does not count.
export const deeds={meet:'按约碰面',share:'分了一份心意',gift:'把礼物送到',thanks:'回了一份人情',repair:'把心结说开',help:'一起搭了把手',
 deliver:'完成一笔委托',fair:'一起出摊',trade:'做成一笔买卖',project:'合力做镇里的事',excursion:'结伴去看风景',adopt:'用了对方的设计',copy:'一起印拓片',sign:'借来招牌'}
export const plantStages={paper:'纸种在路上',bud:'初生',flower:'正开花',kept:'收进花册',dry:'留作书签'}
export const activePlants=w=>Object.values(w.gardens?.plots||{})
export const allPlants=w=>[...activePlants(w),...(w.gardens?.book||[])]
export const byPair=(w,a,b)=>allPlants(w).filter(p=>p.a===a&&p.b===b||p.b===a&&p.a===b).sort((a,b)=>b.id-a.id)[0]
