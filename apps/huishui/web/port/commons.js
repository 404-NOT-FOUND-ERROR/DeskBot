// Four shared uses for an *unclaimed* bank. Watershed, labour, the stage
// and the ledger all use the same names, thresholds and sources of stock.
export const publicWorks={
 garden:{
    name:'水车苗圃',field:'botany',item:'一卷韧藤',verb:'收藤',use:'用韧藤把木头扎在一起',
    areas:['south','marsh','east'],icon:'leaf',prompt:'水边长出来的东西，换到别处能活吗？',
    motifs:'rain frost dew lush early seed migration sea art river affection harvest',
    stages:['','浅滩','铺栈桥','砌水渠','装水车','编花架','小苗扎根'],
    results:['沿着低处的石缝挖了半圈水槽。','对好中轴，两个人轮流试了试水轮。','绑上轻轻的藤架，给小苗留出攀爬的位置。','湿漉漉的根须贴住了木架，水轮把头一捧水送到新叶边。'],
    collect:'一个人扶住花架，另一个人剪下旧藤，拧成紧紧的一卷。'
 },
 well:{
    name:'花瓣接露庭',field:'botany',item:'一块晒干的泥砖',verb:'收砖',use:'用泥砖垫实石脚',
    areas:['dune'],icon:'rain',prompt:'白天这么晒，能不能把夜里的露水接住？',
    motifs:'fog dew clear sun frost heat rain snow dark early seed',
    stages:['','沙洲','架步道','挖石池','立铜管','撑花伞','第一滴露水'],
    results:['沙地松，两个人用整块石头砌出了蓄水的池沿。','把铜管拧在高处，弯头朝向水池。','撑开倒扣的花瓣，最低处留了一个小孔。','攒了一夜的露珠滴进浅池，拌进细沙正好能压头一块砖。'],
    collect:'攒下来的露水拌进了黏土。翻开竹席，上一回晒的砖已经干透。'
 },
 chimes:{
    name:'冰晶听星台',field:'sky',item:'一块云母瓦',verb:'挑薄石',use:'把云母瓦扣在防水的接缝上',
    areas:['glacier','north'],icon:'moon',prompt:'山口的冰晶能留住星光，给晚归的人照一段路吗？',
    motifs:'dark waxing waning full newMoon comet discover magnet snow frost fog',
    stages:['','冰台','接山路','铺石盘','支弧架','挂风铃','星灯亮起'],
    results:['把大小石片排成一圈，留好观星的朝向。','两道铜弧在头顶交叉，恰好能挂下那颗星。','冰棱一根根挂上去，谷里的风试了一遍音。','铜环里亮起一盏星灯。台下的薄石片映出光，正好可以带回去做瓦。'],
    collect:'把碎石对着灯照，最薄又没有裂纹的一片留给了下一间屋子。'
 },
 vane:{
    name:'风筝织场',field:'maker',item:'一束绞好的麻绳',verb:'绞绳',use:'用麻绳加固梁上的活结',
    areas:['west','plain'],icon:'wind',prompt:'风总是扯断线，能不能借它的力气拧出更牢的绳子？',
    motifs:'squall clear festival kite tool waxing hush voyage return mending relay music harvest',
    stages:['','草洲','接木桥','安梁座','立线轴','缝纸翼','风筝起飞'],
    results:['把梁座嵌进旧石头，给长线留了一个孔。','对着风向把木轮架好，两个人轻轻拽了拽绳头。','红黄两块帆布合在一起，风一吹，长尾巴先动了。','风筝飞过了横梁，绞盘也转起来了。第一束新绳比预想得还要结实。'],
    collect:'把麻线绕进绞盘，借这阵风合成一束，整整齐齐盘在手臂上。'
 }
}
export const siteType=area=>Object.keys(publicWorks).find(k=>publicWorks[k].areas.includes(area))
export const openTerrain=r=>publicWorks[r?.common]
export const phasesOf=(r,defaults)=>openTerrain(r)?.stages||defaults
