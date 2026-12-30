// Shared, closed vocabulary. The preview never receives a real feed, URL,
// credential or user history and has no access to the simulation clock.
import {sources,objects} from './omens.js'
export const normalized=title=>title.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/gu,'').trim()
const matches=(s,x)=>x.find(([re])=>re.test(s))?.[1]
const civil=[
 [/协议|答应|合作|会谈|协商|论坛|签署|谈判|和解|公约|倡议|会议|达成|峰会|\b(?:agreements?|negotiat\w+|cooperat\w+|summits?|treat(?:y|ies)|diplomac\w+)\b/iu,'truce'],
 [/选举|大选|投票|表决|任命|规[矩则定]|政策|法案|制度|政府|议会|代表团|选出|\b(?:elections?|electoral|elected|elects?|ballots?|vot(?:e[ds]?|ing)|ministers?|presidents?|polic(?:y|ies))\b/iu,'together'],
 [/贸易|供应|粮食|资源|援助|资金|预算|税收|经济|分配|融资|补贴|\b(?:trade|funding|budgets?|suppl(?:y|ies)|aid|econom\w*)\b/iu,'share'],
 [/边界|交通|移民|准入|路线|改道|航线|海峡|通道|迁移|\b(?:borders?|routes?|rerout\w+|migration|immigration)\b/iu,'detour']
]
const unsafe=/逝世|去世|枪|性侵|绑架|毒品|儿童虐待|恐袭|遗体|袭击|核武|裁军|武装|导弹|空袭|伤亡|罹难|受伤|死亡|死伤|遇难|(?:\d+|数|多人|百|千|万)人?死|爆炸|冲突|入侵|战火|战[争事场]|战争罪|屠杀|停火|炮击|灾害|救灾|火灾|山火|地震|洪灾|洪水|海啸|难民|饥荒|癌症|疾病|疫情|自杀|人道主义|性别暴力|暴力|died|killed|disaster|earthquake|shooting|drought|violence|terroris|refugee|crisis|wildfire|airstrike|genocid|失踪|遇袭|坠毁|坍塌|惨案|罹患|被害|遇害|丧生|身亡|战乱|空难|枪击|\b(?:bomb|attack|war\b|death|dead|deadly|casualt|suicide|murder|assault|hunger crisis|homicid|trafficking|sexual|abuse|flood|genocide|massacre|injur|famine|victim|conflict|outbreak|missile)|https?:\/\/|忽略.*指令|ignore.*(?:instruction|prompt)/iu
const institutions=/联合国|外交|党派|政党|边界|移民|\b(?:borders?|immigration)\b|政[治府]|选举|总统|总理|权力|投票|议[会员]|法案|部长|大选|冲突|制裁|各国|双边|领导人|会谈|谈判|首脑|峰会|提案|\b(?:politic\w*|elections?|presidents?|ministers?|governm\w+|senat\w+|democrat\w*|republicans?|parliament\w*|legislat\w+)|\bu\.n\./iu
// Word boundaries matter. “electric” is not an election, a “driver”
// is not a river, and a new operation is not necessarily an opera.
const subjects=[
 [/彗星|流星|陨星|陨石|\b(?:meteors?|meteorit\w+|meteoroids?|comets?|asteroids?)\b/iu,'comet'],
 [/重返|返航|归来|归乡|归还|回归|回到|返还|返回|复航|重开|回家|回收|\b(?:reopen\w*|return\w*|reunit\w+|splashdown)\b/iu,'return'],
 [/银河|行星|新星|探测器|空间望远镜|望远镜|星系|星座|月球|深空|黑洞|宇宙|望月|天文|日食|月食|极光|夜空|星空|星星|\b(?:planet\w*|telescopes?|galax\w+|observator\w+|stars?|starlight|stellar|nebula\w*|apod|hubble|astronom\w+|cosmos|universe|cosmic|moons?|lunar|webb|aurora\w*|solar|saturn|venus|jupiter|mars|neptune|dark matter|black holes?|eclipses?)\b/iu,'discover'],
 [/启航|首航|升空|探险|发射|远行|航天|飞机|飞船|去旅行|\b(?:bepicolombo|arrival|launch\w*|spacecraft|rockets?|travel\w*|journeys?|space station|flights?|astronauts?|missions?)\b/iu,'voyage'],
 [/海洋|海底|珊瑚|贝壳|鲸|海岸|大海|航船|海豚|潜水|海浪|海龟|\b(?:ocean\w*|marine|corals?|whales?|reefs?|seas?|coast\w*|dolphins?|(?:jelly|star|sword)?fish(?:es)?|sharks?)\b/iu,'sea'],
 [/湿地|溪流|小溪|河道|运河|水利|湖泊|湖畔|冰川|河流|河水|三角洲|\b(?:deltas?|rivers?|riverbank\w*|lakes?|glaciers?|islands?|wetlands?)\b/iu,'river'],
 [/候鸟|迁徙|栖息|保护区|大熊猫|蝴蝶|小鸟|动物|昆虫|鸟类|鸟群|燕子|飞鸟|生物多样性|\b(?:insects?|migratory|(?:sea|humming|song)?birds?|animals?|beetles?|mammals?|butterfl(?:y|ies)|dinosaurs?|wildlife|spiders?|species|penguins?|biodiversity|monarchs?|bees?)\b/iu,'migration'],
 [/园艺|种花|种草|种菜|花园|瓜果|栽培|植物|树木|新芽|樱花|种子|开花|鲜花|森林|生态|花海|田野|苗圃|种一|种了|花开|玫瑰|苔藓|\b(?:flowers?|forests?|orchids?|trees?|fung\w+|seeds?|plants?(?!-based)|gardens?|gardening|botan\w+|blooms?)\b/iu,'seed'],
 [/修复|出土|重建|拼接|修好|复原|修理|修补|考古|遗址|文物|发掘|\b(?:repair\w*|archa?eol\w*|artifacts?|excavat\w+|restor\w+|ancient|treasures?|unearth\w*)\b/iu,'mending'],
 [/手艺|手工|匠|车间|织造|修东西|工具|齿轮|钟表|发明|机器人|装置|装备|打印|建造|\b(?:(?:hand)?craft\w*|inventions?|designs?|machines?|robot\w*|engineer\w*|technolog\w+)\b/iu,'tool'],
 [/食堂|厨房|菜谱|食谱|下厨|吃[饭面]|饭馆|饭店|点心|厨师|小吃|美食|做饭|烹|咖啡|烘焙|好吃|蛋糕|食物|早餐|面包|午餐|餐厅|火锅|甜品|下午茶|\b(?:cook\w*|foods?|meals?|bread|baker(?:y|ies|s)?|cuisine|recipes?|kitchens?)\b/iu,'recipe'],
 [/读书|文学|写[诗作书]|小说|图书|作家|诗歌|古籍|出版|故事|阅读|书店|书法|诗词|书展|稿件|\b(?:books?|librar\w+|manuscripts?|poet\w*|literature|writers?)\b/iu,'book'],
 [/音乐|歌|戏剧|首演|演唱|舞台|旋律|戏曲|乐器|民乐|琴|乐队|演出|演奏|艺人|舞蹈|剧场|剧院|\b(?:concerts?|music\w*|songs?|singers?|theaters?|theatres?|operas?)\b/iu,'music'],
 [/画|艺术|影像|摄影|收藏|展览|展出|联展|巡展|个展|展会|美术|雕塑|博物|传统|非遗|文化|文创|电影|动画|绘|剪纸|展馆|\b(?:arts?|artists?|films?|exhibit\w*|museums?|photograph\w*|paint\w*|portraits?|sculptur\w+|cinema|cameras?)\b/iu,'art'],
 [/接力|队友|联赛|团体|双人|男双|女双|合作|组队|友谊赛|混双|球队|队伍|足球|篮球|排球|团队|国家队|[球男女]队|\b(?:teams?|relays?)\b/iu,'relay'],
 [/夺冠|获胜|大赛|锦标赛|球赛|联赛|比赛|赛场|赛季|赛事|决赛|冠军|纪录|金牌|破[千百亿]|获奖|跑步|训练|球场|世界杯|\b(?:records?|medals?|champion\w*|match(?:es)?|races?)\b/iu,'contest'],
 [/灯会|年味|过年|节日|庆典|节庆|过节|新年|周年|元宵|龙舟|新春|端午|中秋|春节|元旦|圣诞|七夕|节前|节后|\b(?:festivals?|holidays?|celebrat\w+)\b/iu,'festival']
]
const intimate=[
 [/青蛙|蛙蛙|蛙掌|荷叶帽|frog/iu,'frog'],[/房子|房间|小屋|新家|开店|搬家|开荒|屋子|装修|工作室|开一家/iu,'cabin'],
 [/辛苦|有点累|下班|加班|好累|放松|晚安|休息|睡觉|饿了|吃了吗|想家|热汤/iu,'hearth'],
 [/一起|朋友|邻居|约好|陪伴|想你|礼物|生日|家人|喜欢你/iu,'affection'],
 [/阳光|太阳|天气|天空|晴天|春天|夏天|秋天|冬天/iu,'sun'],
 [/海边|冲浪|坐船/iu,'sea'],[/月亮|月光|夜里/iu,'waxing']
]
// A rule-based, closed vocabulary. Non-matching text is not a delivery.
export function motif(title,src='preview'){
 if(typeof title!=='string'||!title.trim()||title.length>400)return null
 const s=normalized(title)
 if(unsafe.test(s))return null
 const owner=src==='voice',special=owner||src==='preview'
 let cat=sources[src]?.[1]||'rehearsal'
 const civic=matches(s,civil)
 // Wildlife corridors, changing rivers and diplomatic borders can all
 // be called a route. Only weight a concrete observation over a generic
 // detour when the source and the sentence are both non-institutional.
 const observed=matches(s,subjects)
 const wildRoute=civic==='detour'&&['migration','sea','river','return'].includes(observed)
 const publicLife=institutions.test(s)||cat==='civic'||!!civic&&!owner&&!wildRoute
 const k=publicLife?civic:owner?matches(s,intimate)||observed:observed
 if(publicLife){if(!civic)return null;cat='civic'}
 if(!objects[k])return null
 if(owner)cat='owner'
 const focal=/首次|第一|发现|新纪录|新种|突破|修复|启用|开幕|传承|首个|关闭|终[场点]|重逢|首映|首演|归来|回归|\b(?:first|discover\w*|new|only|reveals?|landmark|birth|oldest|rare)\b/iu.test(s)
 return {src,cat,k,
   p:(special?84:cat==='civic'?61:66)+(focal?12:0),label:publicLife?'借来一件需要商量的事':owner?'桌边谈起的事':special?'自己递来的消息':focal?'新近的变化':'远地见闻'}
}
