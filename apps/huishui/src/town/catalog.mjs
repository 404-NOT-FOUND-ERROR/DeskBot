// The simulation uses stable IDs. Names, images and story copy live in this pack.
import {shoreSites} from '../../web/port/survey.js'
import {episodes} from '../../web/port/almanac.js'
// The older 2D chart only displays the active rural landmark, at the
// margin nearest the road leading out of town.
const rural=Object.fromEntries(Object.values(episodes).map(v=>{
 const [x,y]=({marsh:[88,86],plain:[11,86],dune:[88,17],glacier:[11,17]})[v.area]
 return [v.point,{name:v.where,x,y,sign:[x<50?12:87,y>50?92:10],rural:v.area,note:v.plan+'。'}]
}))
export const places = {
  home:    {name:'月牙巷', x:23, y:79, sign:[21,64], note:'门廊上钉一排小木钩，谁的小物件都能挂。'},
  oven:    {name:'苏打面包房', x:21, y:53, sign:[20,35], note:'一台砖炉。六点开门，傍晚七点熄火。', open:6, close:19, slots:1, machine:'砖炉'},
  garden:  {name:'玻璃温室', x:24, y:26, sign:[22,10], note:'晴天要浇水，雨后可以多摘一篮。', open:6, close:20, slots:2, machine:'育苗台'},
  tower:   {name:'北坡观星台',x:53,y:24, sign:[51,8],note:'屋顶有一架黄铜望远镜。入夜后才能拓星图。',open:8, close:23,slots:1,machine:'观测镜'},
  post:    {name:'白帆邮局',x:81,y:27,sign:[82,10],note:'一楼收发信件，楼上是晒纸的阁楼。',open:7,close:20,slots:2,machine:'压印机'},
  square:  {name:'三色集市',x:49,y:54,sign:[50,35],note:'早上七点开市。雨天摊子搬进拱廊。',open:7,close:20,slots:2,machine:'摊位'},
  mill:    {name:'齿轮工坊',x:77,y:54,sign:[81,36],note:'水车带动两张工台，木匠和铜匠轮流用。',open:7,close:20,slots:2,machine:'水力工台'},
  ...rural,...shoreSites,
  dock:    {name:'回声码头',x:73,y:79,sign:[75,65],note:'早班渔船日出离港，风浪大时会收起栈桥。',open:6,close:19,slots:2,machine:'修船架'}
}
export const vocations = {
  baker: {name:'点心师',place:'oven',motif:'泡芙裂开的酥皮',skill:'烘焙',look:'frog'},
  sky: {name:'观星人',place:'tower',motif:'一枚偏心的星环',skill:'观星',look:'cosmo'},
  botany:{name:'园艺师',place:'garden',motif:'一对嫩叶',skill:'栽培',look:'leaf'},
  maker:{name:'手艺人',place:'mill',motif:'一团柔软的卷毛',skill:'手作',look:'lamb'}
}
export const fields=Object.keys(vocations)
export const luggage={
  baker:{item:'paper',name:'一张折过的糖纸',story:'口袋里有一张糖纸。摊平以后，背面还留着半行点心的做法。'},
  sky:{item:'lens',name:'一枚小透镜',story:'行李最里头躺着一枚透镜。隔着它看，北坡上那颗小星星大了一圈。'},
  botany:{item:'seed',name:'一小包种子',story:'纸袋里装着种子，没写是什么。想找一扇有太阳的窗，慢慢等它发芽。'},
  maker:{item:'brass',name:'一片黄铜',story:'带来的黄铜敲起来像一只很小的钟。或许能把这声响留在屋里。'}
}
export const looks={
  moon:{name:'月亮保管员',voice:'嘴上总说只喜欢一点点，眼睛先笑。',phrase:'一点点就够了。',effect:'把四种手艺都试一遍。',color:'#334d80'},
  frog:{name:'气鼓鼓泡芙蛙',field:'baker',voice:'说话短脆，喜欢用烘焙打比方。',phrase:'这炉的火候正好。',effect:'在面包房做点心时，返工概率降低。',color:'#679844'},
  cosmo:{name:'胶囊宇航员',field:'sky',voice:'像在做电台通联，轻轻停顿再报位置。',phrase:'收到，向月亮报到。',effect:'在观星台校准镜片时，返工概率降低。',color:'#6484c0'},
  leaf:{name:'叶子背带兔',field:'botany',voice:'语气轻，喜欢记着第一片新叶的样子。',phrase:'刚好冒出一点新绿。',effect:'在温室栽培时，返工概率降低。',color:'#45947a'},
  lamb:{name:'云朵小羊',field:'maker',voice:'慢条斯理，对修好的小东西很得意。',phrase:'又缝好了一小处。',effect:'在工坊做手工时，返工概率降低。',color:'#b7795c'}
}
// Cast order matches the original 4 × 3 atlas. NPCs keep individual goals even when off camera.
export const cast=[
  ['小满','月亮保管员','home','baker','嘴上说一般，喜欢的东西会悄悄画上三遍。','把做的第一件东西送给朋友。',67,68,72],
  ['苏打','面点师','oven','baker','急脾气，肯把烤好的第一盘分给来得最早的人。','试出一种放凉了也松软的酥皮。',48,91,40],
  ['阿野','旧货商','square','maker','眼尖，会替一个掉漆的铁盒起三个名字。','攒出一间以物易物的小铺。',76,50,88],
  ['老林','花匠','garden','botany','耐心，喜欢把种子按来处分装。','替每扇朝北的小窗养一盆花。',81,79,32],
  ['周游','观测员','tower','sky','夜里精神最好，记得半年前一颗星的位置。','找到隔着云也能辨认的星群。',36,89,85],
  ['北北','邮差','post','sky','走得快，回信却写得很长。','给错过末班船的人送一张星图。',87,55,72],
  ['苔米','修船匠','dock','maker','遇到难题就把扳手当笔，在沙地上画图。','让最老那条渡船再跑一个夏天。',58,86,55],
  ['阿屿','渔夫','dock','maker','话少，总是把最好的一尾鱼留给朋友。','为每条小船装上不怕风的船灯。',74,61,49],
  ['瓷音','茶铺掌柜','square','botany','擅长听人说话，习惯把茶留到客人落座才倒。','收齐镇上每个人爱喝的茶。',92,65,42],
  ['雪梨','果农','garden','botany','热情，记得每棵果树哪一年开了花。','把春天的果香留到入冬。',72,64,74],
  ['阿麦','磨坊主','mill','baker','对斤两格外认真，收工时喜欢给邻居送面包。','磨出最适合做点心的一袋粉。',60,83,38],
  ['叮当','铜匠','mill','maker','动作利落，能听出哪枚齿轮少了一齿。','为整点钟找回走丢的半拍。',51,87,68]
].map(([name,job,base,field,persona,aim,warmth,drive,curious],id)=>({id,name,job,base,field,persona,aim,warmth,drive,curious}))
export const skyNames={clear:'晴朗',rain:'小雨',wind:'起风',stars:'流星夜',feast:'节庆',cloud:'多云',snow:'落雪'}
export const needs={food:'饱腹',rest:'精力',safe:'安稳',social:'归属',pride:'成就'}
export const tiers=[
  {name:'温饱',keys:['food','rest'],desc:'饿了吃饭，累了歇脚。'},
  {name:'安全',keys:['safe'],desc:'维护住处，留足明天的口粮。'},
  {name:'归属',keys:['social'],desc:'有人愿意和它见面，也有人等它交货。'},
  {name:'实现',keys:['pride'],desc:'把手艺变成作品，找到自己想成为的样子。'}
]
export const itemKinds={raw:'原料',food:'食物',goods:'制品'}
// [id, name, source, value in shells, shelf life in hours (0 = durable), nourishment]
const raw=[
 ['flour','面粉','mill',2,0,0],['egg','鸡蛋','square',2,72,0],['milk','牛奶','square',2,36,13],['sugar','砂糖','square',2,0,0],
 ['butter','黄油','oven',3,96,0],['wheat','小麦','garden',2,0,0],['mint','薄荷','garden',2,24,0],['peach','蜜桃','garden',2,30,26],
 ['osmanthus','桂花','garden',2,40,0],['tea','茶叶','garden',2,0,0],['seed','种子','garden',1,0,0],['soil','陶土','garden',1,0,0],
 ['brass','黄铜','mill',3,0,0],['wire','铜丝','mill',2,0,0],['glass','玻璃','tower',3,0,0],['timber','木板','dock',2,0,0],
 ['cloth','棉布','square',2,0,0],['wool','羊毛','square',2,0,0],['cord','麻绳','dock',2,0,0],['shell','海螺','dock',2,0,0],
 ['paper','纸张','post',1,0,0],['ink','墨水','post',2,0,0],['magnet','磁石','tower',3,0,0],['lens','透镜','tower',4,0,0],
 ['rice','糯米','square',2,0,0],['fish','海鱼','dock',3,18,0],['wax','蜂蜡','post',2,0,0],['coal','木炭','mill',2,0,0]
]

// Work uses finite shared stations. A bad batch takes time to fix, it never fabricates new ingredients.
const recipeRows=[
 ['tart','月牙酥','baker','oven','flour butter',14,40,42,'酥皮的角卷起来了','把折痕压浅一点','一条细细的齿印'],
 ['puff','奶油泡芙','baker','oven','egg milk flour',18,24,50,'泡芙一出炉就塌了','晾凉了再挤奶油','两颊鼓起来的泡芙'],
 ['cake','桂花米糕','baker','oven','rice osmanthus sugar',17,30,46,'米糕粘住了竹屉','在笼底铺一层湿布','金黄的桂花帽檐'],
 ['loaf','麦穗面包','baker','oven','wheat flour',13,48,47,'面包中间还不够松软','再醒一小会儿面','一朵裂开的面包云'],
 ['pie','蜜桃派','baker','oven','peach sugar flour',17,24,45,'果汁从边缘流出来了','封边时多压一圈','一圈圆滚滚的花边'],
 ['card','星座卡','sky','post','ink paper',12,0,0,'小星点晕成了一团','换细一号的笔再描','一簇银色星点'],
 ['scope','短筒望远镜','sky','tower','lens brass',18,0,0,'同一颗星看出了两个影子','把两片透镜对齐','一只圆圆的大目镜'],
 ['dial','日晷','sky','tower','magnet timber',14,0,0,'刻度偏离了正北','照着正午的影子重刻','弯弯的刻度环'],
 ['chart','夜航图','sky','tower','paper lens ink',17,0,0,'把西边的灯船认成了星星','等船开走再核一次','一片折起的星图'],
 ['light','星砂灯','sky','tower','glass wire wax',18,0,0,'灯芯在玻璃里歪着','绕一圈铜丝固定灯芯','玻璃盔里的一点金光'],
 ['mintpot','薄荷盆栽','botany','garden','soil mint',13,0,0,'根部积了太多水','给盆底补一个小孔','两片薄荷叶'],
 ['basket','育苗篮','botany','garden','seed cord',12,0,0,'籽粒从篮底掉下去了','把编织的缝再收紧些','一副编织背带'],
 ['flower','压花书签','botany','post','osmanthus paper wax',15,0,0,'花瓣压出一道折线','夹好纸再慢慢压平','一瓣金色小花'],
 ['jelly','蜜桃果酱','botany','garden','peach sugar',14,72,31,'果酱有些稀','再慢慢收一会儿汁','蜜桃色的脸颊'],
 ['drink','薄荷茶','botany','garden','mint tea',12,12,24,'头泡有些涩','水凉了一点才放叶子','一双新叶耳朵'],
 ['coat','羊毛披肩','maker','mill','wool cloth',13,0,0,'袖边的线往外冒','把收针藏进褶子里','松松的卷毛边'],
 ['gear','黄铜发条','maker','mill','coal brass wire',19,0,0,'上完发条卡了一下','把齿尖磨圆','一枚旋转的小铜扣'],
 ['bell','贝壳风铃','maker','mill','shell cord',13,0,0,'两片贝壳挨得太紧','把绳结分开一点','两颗小小的螺旋角'],
 ['sail','口袋帆船','maker','dock','timber cloth cord',18,0,0,'下水就偏航','把风帆挪到中间','一只藏在领口的小帆'],
 ['soup','渔夫浓汤','maker','dock','fish milk',15,10,56,'汤面浮起了一层油','把火拧小些慢慢煮','一圈软乎乎的白围巾']
]
export const recipes=Object.fromEntries(recipeRows.map(([id,name,field,place,input,price,life,food,flaw,fix,motif])=>[id,{id,name,field,place,inputs:input.split(' '),price,life,food,flaw,fix,motif}]))
export const items=Object.fromEntries(raw.map(([id,name,source,price,life,food])=>[id,{id,name,source,price,life,food,kind:'raw'}]))
for (const r of Object.values(recipes)) items[r.id]={id:r.id,name:r.name,source:r.place,price:r.price,life:r.life,food:r.food,kind:r.food?'food':'goods'}
export const specialty=[[],['tart','puff','cake'],['gear','bell','card'],['mintpot','basket','flower'],['chart','scope','dial'],['card','chart','light'],['sail','gear','bell'],['soup','sail'],['drink','flower'],['jelly','mintpot','pie'],['loaf','cake','pie'],['gear','bell','light']]
export const gatherings=[
  ['交换一张手绘菜单','oven'],['修好路边的木招牌','mill'],['试喝一壶新茶','garden'],['给晚班船点灯','dock'],
  ['合写一封寄给明年的信','post'],['画一张双人速写','square'],['搭个遮雨棚','square'],['替望远镜擦镜片','tower'],
  ['交换口袋里的种子','garden'],['给旧风铃换根线','mill'],['把第一炉面包分了','oven'],['学打水手结','dock']
]
export const activityNames={
  sketchShare:'翻到草稿背面',sketchBack:'草稿的回音',
  roleShare:'讲给老相识',roleReturn:'老相识的回音',
  handHabit:'窗边的纸片',handReturn:'带回心得',handReply:'再碰面',handNote:'记下念头',handNotice:'认出衣纹',
  landfall:'落在镇里',foundling:'路过拾到',passOn:'转交朋友',inlay:'物尽其用',tideOut:'收起来了',
  nightMail:'屋顶夜邮',cornerLook:'路边的发现',paperFold:'折出纸种',paperLand:'风吹发芽',paperBloom:'纸花开了',paperKeep:'花期结束',paperFound:'看见纸花',
  shopPost:'橱窗寄信',shopRead:'收到约稿',shopSketch:'画稿回信',shopLit:'橱窗亮灯',shopLater:'约稿改期',
  fieldInvite:'郊游邀约',depart:'结伴在路上',excursion:'一起看奇遇',fieldDelay:'郊游改期',returning:'结伴回镇',fieldBack:'收好手记',postTrip:'分享见闻',thanks:'回了人情',revisit:'去见街坊',field:'准备出门',
  lanePlan:'街坊邀约',laneFair:'街头小会',laneEnd:'散场',laneDelay:'改期',
  lamp:'看见鱼灯',lantern:'挂桥灯',glint:'拓鱼影',trial:'新主意',rethink:'改主意',doubt:'搁下',print:'画图样',copy:'拓印',adopt:'街坊借用',gift:'送花',send:'寄花',sow:'播种',water:'浇花',vase:'插花',bloom:'花开',witness:'看见新装',remember:'认出旧装',found:'出海发现',room:'布置小屋',pattern:'一起合印',ship:'寄图样',postal:'远方的信',echo:'回音',promiseKept:'归还',
  lesson:'约学',chapter:'手记',
  paper:'漂流纸条',borrow:'借阅',rhythm:'作息',
  yard:'小院布置',yardRead:'院里的留言',yardStop:'路过小院',fair:'早市',reserve:'留货',souvenir:'纪念',sign:'招牌',stroll:'闲时',sleep:'睡觉',wake:'醒来',rest:'歇脚',eat:'吃饭',secure:'修补',gather:'备料',trade:'交易',buy:'赶集',work:'动手',practice:'练习',
  ready:'完工',fail:'返工',offer:'邀约',meet:'赴约',miss:'错过',share:'赠予',compete:'争用',wait:'等候',ask:'求助',repair:'和好',
  talk:'闲聊',teach:'传授',start:'起稿',sell:'出摊',help:'帮忙',inspire:'灵感',post:'来信',weather:'天气',wish:'愿望',wear:'换装',
  project:'共建',festival:'节庆',home:'布置',respond:'回信',deliver:'交付',visit:'造访',style:'造型',lost:'过期',change:'变动',request:'委托'
}
export const topics={
  paper:{name:'字条',symbol:'pen'},rhythm:{name:'作息',symbol:'clock'},
  weather:{name:'天气',symbol:'sun'},music:{name:'唱片',symbol:'music'},letter:{name:'信件',symbol:'mail'},recipe:{name:'食谱',symbol:'bread'},
  sky:{name:'星讯',symbol:'star'},festival:{name:'节庆',symbol:'flag'},visitor:{name:'访客',symbol:'people'},focus:{name:'专注',symbol:'timer'},
  alarm:{name:'晨钟',symbol:'bell'},season:{name:'时令',symbol:'leaf'}
}
export const goods = Object.values(recipes)
export const homes=['木头小圆桌','夹着干花的窗帘','一块软坐垫','画满名字的木牌','月牙靠枕','藤编灯罩','半墙手绘地图','能晒太阳的躺椅']
export const districts=[
  {id:'harbor',name:'洄水镇',rule:'潮汐',text:'渔船随潮水进港。雨天温室多收一份，风天码头暂停作业。',rain:24,field:'maker'},
  {id:'star',name:'月栖港',rule:'星潮',text:'天色一暗，观星台多开一面镜子。流星夜的星图更受欢迎。',rain:10,field:'sky'},
  {id:'orchard',name:'四季庭',rule:'花期',text:'白天温室多开一张育苗台。晴天果树也有额外收成。',rain:31,field:'botany'}
]
export const projects=[
  ['桥头早餐摊','oven','baker','一块路过就能认出的酥皮招牌','烤一盘试吃装','把摊位摆到拱桥下'],
  ['夜航灯会','tower','sky','一排引路的船灯','校正沿河的灯位','让晚班船看清靠岸的位置'],
  ['种子交换日','garden','botany','一面带着名字的种子墙','分装不同的种子','在温室摆满小花盆'],
  ['海边修理铺','mill','maker','一张谁都能用的修理台','拆解坏掉的发条','把木桌搬到旧码头']
]
export const catalog={places,vocations,fields,luggage,looks,cast,needs,tiers,items,recipes,topics,skyNames,activityNames,districts}
