// Widths are full metres of paving. Distinguish the track, the shoulder
// and the junction before rendering or routing. All art uses the same curves.
import {T,V} from './form.js'
import {circuit,railLength,lookouts} from './ranges.js'

export const surfaces={
 plaza: [3.21,'琥珀大街','#98634b','#ce8751','#e2a15b','#f5c374','#ffe1a0','#ffebbe'],
 street:[2.29,'蜂蜜石街','#bc8254','#e6b061','#f1c879','#f2c887','#ffe5ad','#f6d490'],
 lane: [1.29,'花园小巷','#b98c50','#e3ae65','#efc781','#ffe2a0','#ffe8ad','#ffe9b8'],
 dirt:[2.12,'农场车辙','#ba8649','#d2994f','#e7b76d','#ecbb61','#f4cc7c','#f7d88e'],
 cart:[3.38,'货运大道','#965434','#c17c45','#eabb7b','#edbf77','#efc785','#f7d590'],
 brick:[2.58,'蔷薇砖路','#9f5b60','#f8c589','#d97d65','#e79876','#eead89','#f4b296'],
 jetty:[2.42,'潮汐木街','#77503c','#87543b','#c48552','#d99b5e','#ecb777','#d69051'],
 slate:[2.16,'青石山路','#607177','#afb39c','#9fa7a2','#bfbdab','#d2cdbc','#b3bfba'],
 stair:[1.37,'嵌石步道','#948459','#b3b779','#bab68b','#e6d6ad','#f4dfa5','#cdd3b7'],
 grass:[1.17,'踏草径','#87a14a','#b2bc5e','#bfbb68','#efd189','#f7df9c','#e8c780'],
 boulevard:[3.86,'四风大道','#846551','#efd194','#b58a6b','#d2ac83','#ebcda4','#dfba90'],
 track:[3.67,'有轨环线','#827659','#c39757','#d1ac74','#cba477','#dcbe8a','#efcb95'],
 sand:[1.52,'驼铃沙线','#d39151','#e3a552','#f4bf6f','#f1b765','#f4cd7a','#ffd689'],
 basalt:[2.77,'赤陶古道','#a35643','#efb662','#d08451','#d6945d','#e3a467','#efa968'],
 frost:[1.542,'雪地足迹','#a6bdcd','#d4e7ee','#dcf0f8','#d9ebf7','#f8fbff','#edf7ff'],
 pine:[2.361,'松木雪道','#776459','#eeeeec','#bc8b6f','#d2a389','#c69268','#e6b48d'],
 nacre:[2.625,'贝母长街','#28696b','#ffc78d','#b8ded3','#b5d5c0','#dbddab','#68b2ab','#9ad0bd','#ebdfa6'],
  ripple:[1.437,'莲叶汀步','#386461','#4f7d60','#519675','#83bd79','#c5dd82','#7ec089','#77c39c','#9cdcae'],
 span:[2.68,'桥','#8d6850','#cf9a6d','#d28d5c','#dd9452','#cc834f','#eeb372']
}
const town=['street','lane','plaza','lane','street','street','lane','stair','stair','lane','plaza','street','street','plaza','plaza','slate','slate','lane','lane','lane','street','span']
const outer=[
 'plaza','plaza','slate','brick',
 'cart','dirt','cart','grass','grass','dirt','dirt','grass','dirt',
 'jetty','jetty','slate','jetty','jetty',
 'slate','pine','grass','slate','stair','grass','stair',
 'brick','lane','grass','lane','brick','grass'
]
export function dress(lanes){
 const types=[...town,...outer]
 for(const [i,l] of lanes.entries()){
   if(!l.kind)l.kind=types[i]||'span'
   if(l.a.startsWith('start')&&l.b.startsWith('end'))l.kind='span'
   l.w=surfaces[l.kind][0]*.5
   l.ratio=.96/l.w
 }
 return lanes
}
export const crossings=[
 ['east',5.36,1.08,1.4,.146],['grain',-36.77,-1.02,1.54,.34],
 ['ship',30.72,1.35,1.41,.028],['rill',2.56,-28.41,1.12,.149],
 ['marsh',31.671,40.551,1.37,.214],['garden',-3.147,31.04,1.13,.569],['cross',-46,43.5,2.565,0],
 ['dune',36.5,-36.93,1.62,.248],['ice',-42,-32.788,1.125,-.129]
]
export function fieldRoads(nodes){
 const stops={...nodes,...Object.fromEntries(Object.entries(lookouts).map(([id,[,,x,z]])=>[id,[x,z]])),
    sunlane:[36.5,-36.93], pinelane:[-42,-32.788]}
 const lines=[
  ['dirt','bale',[-35.75,8.742],'start6'],
  ['brick','hearth',[-10.566,37.813],'start7'],
  ['slate','salt',[38.271,-9.65],'start8'],
  ['stair','tea',[12.671,-31.116],[14.274,-33.037],[14.386,-35.558],[14.319,-36.52],'start9'],
  ['dirt','barn',[-44.609,-4.53],[-44.74,-9.537],'start10'],
  ['slate','grotto',[-7.633,-31.238],[-7.47,-31.892],[-8.878,-35.631],[-11.193,-38.394],'start11'],
  ['dirt','end6',[-40.3,30.699],[-46,31.423],'station'],
  ['boulevard',[-46,31.423],[-46,35.7],'cross',[-46,51.3],[-46.532,55.434]],
  ['boulevard','end7',[-28.366,42.749],[-30.607,43.5],'cross',[-61.4,43.5],[-65.181,44.6]],
  ['lane','station',[-51.432,30.756],[-53.548,28.249],[-56.728,28.966],[-58.571,31.403],[-61.543,33.428]],
  ['grass',[-65.181,44.6],[-64.69,50.183],[-63.494,53.846],'cedar'],
  ['grass','cedar',[-51.41,57.741],[-46.532,55.434],[-40.687,55.744],'field'],
  ['grass','field',[-30.78,48.594],[-28.366,42.749]],
  ['grass',[-46.532,55.434],[-48.716,60.319],[-53.491,62.63]],
  ['basalt','end8',[39.562,-32.12],'sunlane',[35.61,-41.527],'sundial',[36,-47.99],[35.64,-51.614],[39.383,-54.111],[46.36,-53.847],[52.492,-52.16],[58.954,-51.19],'arch'],
  ['basalt','end9','sunlane',[41.229,-35.80],[45.86,-37.049],[48.691,-36.774],'camp'],
  ['sand',[41.229,-35.80],[43.839,-39.97],'spring'],
  ['sand','spring',[46.158,-41.324],[43.169,-41.251],[41.743,-44.65],'sundial'],
  ['sand','sundial',[40.173,-45.049],[41.326,-49.764],[43.488,-51.575],[46.36,-53.847]],
  ['sand','arch',[61.511,-49.618],[62.53,-45.758],[62.39,-37.041],[61.611,-34.356],[59.713,-34.338],'camp'],
  ['sand','arch',[56.646,-60.44],[51.23,-61.402],[46.36,-53.847]],
  ['sand','camp',[53.261,-37.842],[49.19,-39.553],'spring'],
  ['pine','end10','pinelane','lakehouse',[-44.196,-36.241],[-47.732,-36.429],[-52.49,-38.121],[-56.616,-41.715],[-56.189,-46.883]],
  ['slate','end11',[-33.725,-39.24],[-37.349,-34.238],'pinelane',[-49.32,-32.456],[-52.49,-38.121]],
  ['frost',[-56.189,-46.883],[-57.351,-49.302],[-55.864,-51.531],[-56.722,-54.163],'summit'],
  ['frost','summit',[-51.642,-59.311],[-49.131,-57.694],[-46.256,-54.164],[-41.512,-53.991],'chime'],
  ['stair','chime',[-33.231,-46.884],[-32.582,-42.62],[-33.725,-39.24]],
  ['frost','chime',[-36.533,-44.128],[-38.136,-40.97],'lakehouse'],
  ['jetty','boats',[33.902,10.154],'start12'],
  ['lane',[11.538,30.246],[12.91,31.336],[13.313,33.399],[15.122,34.873],'start13'],
  ['nacre','end13',[31.671,40.551],[34.521,37.119],[35.86,33.101],[38.264,30.423],[40.396,27.562],'end12'],
  ['nacre',[38.264,30.423],[41.686,30.791],'canopy',[48.341,31.773],[54.342,31.132],[58.165,34.296],'tidepool'],
  ['ripple','tidepool',[63.483,36.27],[64.291,29.717],[60.288,27.289],[54.342,31.132]],
  ['ripple','canopy',[41.097,26.955],[40.396,27.562]],
  ['nacre',[31.671,40.551],'lotus',[35.369,49.05],[38.284,53.397],[43.685,55.832],'shellhall'],
  ['ripple','shellhall',[54.172,55.028],[60.872,53.062],[62.052,50.056],[65.013,50.83]],
  ['ripple',[38.284,53.397],[39.747,58.51],[44.176,60.731],[46.694,58.679],'shellhall'],
  ['ripple',[31.671,40.551],[29.545,45.243],[31.498,47.832],[35.369,49.05]]
 ]
 const strip=(id,kind,curve)=>({a:id,b:id+'End',kind,curve,pts:curve.getPoints(Math.ceil(curve.getLength()*4)),outer:true})
 const way=p=>{const [x,z]=stops[p]||p;return V(x,0,z)}
 const tracks=Array.from({length:160},(_,i)=>way(circuit(i*railLength/160)))
 return [...lines.map(([kind,...line],i)=>strip('walk'+i,kind,new T.CatmullRomCurve3(line.map(way)))),
         strip('tram','track',new T.CatmullRomCurve3(tracks,true))]
}
