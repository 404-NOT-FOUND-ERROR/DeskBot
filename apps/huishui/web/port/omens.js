// Only these keys cross the boundary into the simulation. No source
// sentence, external picture, free-form name or URL is a town fact.
export const streams={
 weather:['窗外天气','上海或选择的城市。天色照常更新，明显变化才会带来东西。'],
 orbit:['日月与地磁','晨昏和月相独立推算。可另接空间天气观测。'],
 calendar:['节气与节日','公历、农历和二十四节气在本机换算。'],
 space:['太空来讯','新发现、远行和回航。'],
 earth:['自然观察','鸟群、草木、水流和季节里的新发现。'],
 culture:['手艺与艺术','展览、乐曲、修复和口味。'],
 games:['比赛与相逢','接力、配合、相遇和打破纪录。'],
 civic:['遥远的城镇','只借用分配、协商、改道和重逢这样的关系。'],
 owner:['桌边的话','自己选中一句话的意思，不记原句。'],
 rehearsal:['演练样本','只在这次演练里有这件事。']
}
export const skies={
 mail:['白帆邮差','信封从邮差的帆布包里滑了出来。','post'],
 whale:['云鲸投信','背着红顶邮局的云鲸经过，一封小信打着旋落下。','home'],
 bottle:['潮汐漂流瓶','最后一朵浪花退下时，一只瓶子留在岸边。','dock'],
 ferry:['小船捎来','靠岸的小船把最后一只木匣推上了岸。','dock'],
 flake:['雪里掉下','一团雪轻轻裂开，里面还有一样没融化的东西。','square'],
 owl:['星夜飞羽','夜鸟绕着塔尖转了两圈，松开爪子。','tower'],
 chute:['纸鸢空投','一串彩线从云层垂下来，细绳上的结自己松了。','garden'],
 leaf:['风中旅人','一片大叶子在街角兜了几圈，忽然合上了翅膀。','garden'],
 train:['沿线货筐','车铃响了两声，有只小筐从行李架滑到了站台。','mill'],
 dew:['露珠滚落','露珠滚过花架，把一样亮晶晶的东西留在了叶尖。','garden'],
 lantern:['灯影来客','一盏灯向街上投了个影子。灯一走，影子里竟然留下了东西。','square'],
 chimney:['炉边来客','一阵暖风卷着纸包穿过烟囱，落在了炉边的木箱上。','oven']
}
// shape, raw artefact, second life, craft, in-world dilemma, preferred carriers,
// consequence for loose soil or vulnerable outbuildings (never a copied headline).
const rows={
 swell:['boat','一把长浪梭','起伏的折页小船','maker','潮水把木梭递了三次。最后一次，它在堤上多留了一会儿。','bottle ferry','shoal'],
 stillSea:['drop','一片不晃的海','能照见云底的浅盘','botany','海把最平的一小片水面装进了贝壳，连云也没洒出来。','ferry bottle'],
 sunBraid:['wind','太阳的发辫','绕星的风琴弦','sky','天上没有一丝云，观星台那根金线却扭成了麻花。','whale owl'],
 snow:['snow','六角雪扣','会透光的糖霜窗','baker','雪落到热锅旁边，最外面一层还是凉的。','flake','snow'],
 squall:['wind','打卷的风尾','双向风标','maker','东边的幌子和西边的幌子，忽然朝两个方向飞。','chute leaf','gale'],
 rain:['drop','打着拍子的水珠','檐下雨琴','botany','三片屋瓦下面，雨声各有各的拍子。','dew bottle','wash'],
 heat:['sun','晒卷的铜箔','折扇形遮阳棚','maker','遮阳篷把自己卷成了一个小筒。','chute ferry','heat'],
 fog:['cloud','没有影子的绒球','低雾引航灯','sky','钟楼的影子暂时走丢了。','owl bottle'],
 frost:['snow','结霜的叶脉','保温叶套','botany','小叶子把昨夜的寒意留到了早饭后。','flake dew','snow'],
 clear:['sun','一粒蜂蜜光','向阳暖盘','baker','雨停以后，木盘上攒了一粒揉不开的金光。','whale dew'],
 dew:['drop','装着早晨的露珠','一线滴灌壶','botany','叶尖那滴水，一直到午后还没掉。','dew leaf'],
 sun:['sun','日影尺','晒果子的小窗','baker','同一扇窗，今天多晒了一小会儿太阳。','whale leaf'],
 dark:['moon','黄昏的衣角','暮光提灯','sky','店门口的影子先一步回家了。','owl lantern'],
 newMoon:['moon','空白月币','一只留白的盘子','baker','今晚有一张空白的脸，正等人画第一笔。','owl whale'],
 waxing:['moon','半枚银钩','认路的弯勺','maker','少掉的半个圆，恰好够做一把勺。','whale lantern'],
 full:['moon','圆月糕印','团圆小模具','baker','一张圆桌上，多出一个几乎透明的盘子。','lantern bottle'],
 waning:['moon','反过来的半月','夜读书挡','sky','窗外那道弯，换了个方向靠着书。','owl lantern'],
 magnet:['wind','会颤的北针','旋转星铃','sky','几只罗盘同时轻轻偏了半拍。','owl whale','spark'],
 early:['flower','藏春的芽','第一只育苗杯','botany','第一枚新芽把窗缝顶宽了一点。','leaf dew'],
 lush:['leaf','折起来的长夏','会扇风的香草架','botany','几株草一块儿抽了条，快够到晒衣绳了。','leaf ferry'],
 harvest:['bun','金穗的耳朵','小小的收麦篮','baker','晒场上的籽粒一翻身，发出沙沙的响声。','train chimney'],
 hush:['snow','一小截冬眠','厚棉储藏袋','maker','仓门多了一层绒，风钻不进去。','mail chimney'],
 feast:['bun','半张团圆食谱','多一双筷子的桌子','baker','家家在摆长桌，总有人多放了一双筷子。','chimney ferry'],
 festival:['bell','彩灯的流苏','纸穗长灯','maker','巷口挂起一串灯，最后一盏还没有名字。','lantern mail'],
 affection:['leaf','两根交缠的藤','双生花架','botany','河两岸的藤蔓，终于在桥心碰了面。','leaf mail'],
 comet:['star','带尾巴的砂砾','长尾星图','sky','一颗赶路的小星星在屋檐边留下了碎屑。','owl whale'],
 discover:['star','新星的拓片','望远镜小镜盖','sky','星图上空着的那一格，昨夜多了个点。','whale owl'],
 voyage:['boat','远行小帆','折叠迎风帆','maker','很远的岛上有人升起第一面新帆。','ferry whale','shoal'],
 return:['boat','回航的船票','旧船时刻牌','maker','一条很久没走过的航路，又传来船铃。','ferry bottle','shoal'],
 seed:['flower','远方花粉','彩色育苗格','botany','有种花开的方向，和窗前的花正相反。','leaf mail','sprout'],
 migration:['leaf','鸟群留下的羽签','檐下小巢','botany','南来的鸟带回一条尚未落在图上的路线。','chute owl','sprout'],
 sea:['drop','听见深海的贝壳','会讲潮声的花盆','botany','海底的小邻居给岸上留了个壳。','bottle ferry','shoal'],
 river:['drop','改道的水纹','引水小槽','maker','水里的沙脊露出了一线新弯道。','bottle ferry','shoal'],
 tool:['gear','缺一齿的样机','慢转的小磨盘','maker','旧轮子试了个新转法，漏下一枚铜齿。','train mail'],
 book:['book','没有结尾的书页','会续写的菜单','baker','一条街的人正在接力写一本书。','mail whale'],
 art:['flower','跑出画框的颜色','会变色的招牌','botany','一场展览散了以后，最后一抹颜色跟着人散了步。','mail leaf'],
 mending:['gear','两片错开的花纹','旧物拼接台','maker','两个村子各自存了纹样的一半，这回终于接上了。','train mail'],
 music:['bell','会唱歌的铜扣','点单铃','baker','墙那边在排练，有个音符钻进了墙缝。','whale chimney'],
 recipe:['bun','一粒远方的盐','盐花味碟','baker','远方的师傅愿意拿一种味道换另一种。','chimney ferry'],
 relay:['wind','系着结的接力带','换班铃绳','maker','谁也没走完全程，一根彩带却先到了。','chute train'],
 contest:['gear','刻着新刻度的木尺','开合计时器','maker','镇外的小跑道上，终点的风铃早响了半拍。','train chute'],
 together:['book','写了两遍的桌号','能拼在一起的小桌','baker','两家店都想用同一处树荫，互相写了张换班条。','mail ferry'],
 share:['bun','分成四份的票根','轮流取用的小柜','baker','一份点心要分给两班船，晚到的那班也该尝到。','mail chimney'],
 detour:['boat','改道的路签','双面路牌','maker','山口换了走法，早班车在等一张新图。','train bottle'],
 truce:['book','盖了两枚章的旧约','拼拢的值日牌','sky','两座钟楼各报各的点，今天商量着轮流敲。','mail owl'],
 hearth:['bun','一小块暖面团','一直温着的汤盅','baker','有人想在忙完后，为朋友留一份热的。','chimney mail'],
 frog:['leaf','一张蛙掌印','荷叶等位牌','baker','一只想学做饭的青蛙，趴在食堂窗沿等开门。','dew mail'],
 cabin:['gear','空地的草图','小屋门牌','maker','有人想知道，这里能不能长出第二个家。','mail train']
}
export const objects=Object.fromEntries(Object.entries(rows).map(([k,[shape,item,work,field,text,by,force]])=>[k,{k,shape,item,work,field,text,by:by.split(' '),force}]))
// Short-lived, unsolicited dispatches. A season, the resident's own
// experiments and a note addressed to someone are not passing bulletins.
// Pickup windows are expressed in local half hours, never wall-clock timers.
export const visits={
  whale:[26,'邮袋跟着云鲸去了下一站'],mail:[32,'末班邮车带走了信袋'],
  bottle:[10,'下一次涨潮把瓶子带回了海里'],ferry:[18,'木匣搭晚一班船走了'],
  owl:[15,'夜鸟转了一圈，又把东西衔走了'],chute:[12,'风筝线一收，纸包也飞高了'],
  leaf:[10,'叶片搭了阵风，飘过了山谷'],train:[14,'小筐跟着返程车走了'],
  flake:[7,'雪团化开，渗进了石板缝'],dew:[6,'最后一颗露珠也晒干了'],
  chimney:[18,'炉边的木箱送回了仓库'],lantern:[8,'提灯走远，影子也淡了']
}
export const visitEnd=d=>d.find?'没等到合适的空当，收进了旧物箱':d.pickBy?visits[d.carrier][1]:'没人路过，又随风走了'
export const placesByPort={home:'月牙巷',oven:'苏打面包房',square:'三色集市',dock:'回声码头',mill:'齿轮工坊',post:'白帆邮局',garden:'玻璃温室',tower:'北坡观星台'}
export const sources={
 china:['中新网 · 文化','culture'],sports:['中新网 · 体育','games'],nasa:['NASA · 航天','space'],esa:['欧空局 · 深空','space'],
 smith:['史密森 · 自然','earth'],art:['史密森 · 艺术','culture'],un:['联合国新闻 · 中文','civic'],wave:['NOAA · 远洋浮标','earth'],wind:['NOAA · 太阳风','orbit'],field:['NOAA · 地磁','orbit']
}
export const howCame={meteor:'流星雨季',solar:'节气',lunar:'农历节日',holiday:'公历节日',moon:'月相估算',daylight:'日照估算',window:'窗外天气',model:'镇内气候',voice:'桌边捎话',preview:'演练样本'}
export const tagName=q=>sources[q.src]?.[0]||howCame[q.src]||'小镇'
export const statusName={waiting:'等人拾取',kept:'已经拾到',shared:'转交朋友',made:'有了用处',gone:'已经离开'}
export const safety='只取变化和主题。外界的原句、姓名、阵营、链接不会写进镇史。'


// Old receipts are read-only. They do not take part in ranking, handoffs,
// the day's allowance or the current state of anyone's inventory.
export const storedLetter=(w,id)=>{
 const b=w?.tidings
 if(!b||!id)return
 return b.recent.find(t=>t.id===+id)||b.scraps?.find(t=>t.id===+id)
}
