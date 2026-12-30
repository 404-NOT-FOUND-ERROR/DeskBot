import {DAY, HOUR} from '../common.mjs'
// 24 civil dates per year in UTC+8. Date checks against HKO's Gregorian-Lunar
// calendar. Only the day numbers are needed, not any news or editorial text.
// https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2026e.txt
const tables={
 2024:'062004190520041905200521062207220722082307220621',
 2025:'052003180520042005210521072207230723082307220721',
 2026:'052004180520052005210521072307230723082307220722',
 2027:'052004190621052006210621072308230823082307220722',
 2028:'062004190520041905200521062207220722082307220621',
 2029:'052003180520042005210521072207230723082307220721',
 2030:'052004180520052005210521072307230723082307220722',
 2031:'052004190621052006210621072308230823082307220722',
 2032:'062004190520041905200521062207220722082307220621',
 2033:'052003180520042005210521072207230723082307220721',
 2034:'052004180520052005210521072307230723082307220722',
 2035:'052004190621052005210621072307230823082307220722',
 2036:'062004190520041905200521062207220722082307220621',
 2037:'052003180520042005210521072207230723082307220721',
 2038:'052004180520052005210521072307230723082307220722',
 2039:'052004190621052005210621072307230823082307220722',
 2040:'062004190520041905200521062207220722082307220621'
}
const names='小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' ')
const seasonal='hush hush early rain early early seed rain lush lush harvest sun heat heat harvest harvest dew harvest dew frost hush snow snow hush'.split(' ')
const dates={
 '1.1':['元旦','festival'],'2.14':['情人节','affection'],'3.12':['植树节','seed'],'3.21':['世界诗歌日','book'],'3.22':['世界水日','river'],
 '4.22':['地球日','seed'],'4.23':['世界读书日','book'],'5.1':['劳动节','tool'],'5.18':['博物馆日','art'],'6.1':['儿童节','festival'],
 '6.8':['世界海洋日','sea'],'7.20':['国际月球日','discover'],'7.30':['友谊日','affection'],'9.10':['教师节','book'],'10.1':['国庆','festival'],
 '10.31':['万圣夜','festival'],'11.21':['世界问候日','together'],'12.25':['圣诞节','feast'],'12.31':['跨年夜','music']
}
const feasts={'1.0':['除夕','feast'],'1.1':['春节','feast'],'1.15':['元宵','festival'],'2.2':['龙抬头','early'],'5.5':['端午','relay'],'7.7':['七夕','affection'],'8.15':['中秋','full'],'9.9':['重阳','harvest'],'12.8':['腊八','feast']}
// UTC+8 dates derived from regular lunar month starts. Do not celebrate a
// repeat on the intercalary month. Some ICU builds differ by a civil day.
// Each group is MMDD plus an index in keys.
const specialKeys='1.1 1.15 2.2 5.5 7.7 8.15 9.9 12.8 1.0'.split(' ')
const feastDates={
 2024:'101160118702100022410209803112061030810409175',
 2025:'100651029601077012900212101288030120531308294',
 2026:'101860126702170030310216803202061930819409255',
 2027:'100860115702060022010205803092060930808409155',
 2028:'100351026601047012600209101258022620528308264',
 2029:'101660122702130022710212803162061630816409225',
 2030:'100560111702030021710202803052060530805409125',
 2031:'100151024601017012300206101228022220624308244',
 2032:'101260120702110022510210803132061230812409195',
 2033:'100160108701310021410130803022060130801409085',
 2034:'102060127702190030510218803212062030820409275',
 2035:'100960116702080022210207803112061030810409165',
 2036:'100451027601057012800211101278022820530308284',
 2037:'101760123702150030110214803182061830817409245',
 2038:'100760112702040021810203803072060730807409135',
 2039:'100251026601027012400207101238022420527308264',
 2040:'101460121702120022610211803142061430814409205'
}
function calendarKey(y,m,d,at){
 if(!feastDates[y])return lunar(at+DAY)==='1.1'?'1.0':lunar(at)
 const monthDay=m*100+d,list=feastDates[y]
 for(let i=0;i<list.length;i+=5)if(Number(list.slice(i,i+4))===monthDay)return specialKeys[Number(list[i+4])]
}
const fmt=new Intl.DateTimeFormat('en-u-ca-chinese',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric'})
const lunar=at=>{const parts=fmt.formatToParts(at);return ['month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('.')}
const d2r=Math.PI/180,sin=t=>Math.sin(t*d2r)
// Approximate ecliptic longitude from USNO. Only used outside the verified
// civil-date tables. No network call for dawn, the calendar or the moon.
function longitude(at){
 const D=(at-Date.UTC(2000,0,1,12))/DAY,g=357.529+.98560028*D
 return ((280.459+.98564736*D+1.915*sin(g)+.020*sin(2*g))%360+360)%360
}
export function solarTerm(y,m,d){
 const days=tables[y]
 if(days){
   const i=(m-1)*2+Number(d>15)
   return Number(days.slice(i*2,i*2+2))===d?i:-1
 }
 const t=Date.UTC(y,m-1,d)-8*HOUR,a=Math.floor(longitude(t)/15),b=Math.floor(longitude(t+DAY)/15)
 return a!==b?(b+5)%24:-1
}
const moonEpoch=Date.UTC(2000,0,6,18,14)
const moonNames=['新月','蛾眉月','上弦','渐盈凸月','满月','渐亏凸月','下弦','残月']
const moonObjects=['newMoon','waxing','waxing','full','full','waning','waning','newMoon']
export function daylight(at,lat=31.23,lon=121.47,tz=480){
 const D=(at-Date.UTC(2000,0,1,12))/DAY,obl=23.439-.00000036*D,L=longitude(at),dec=Math.asin(sin(obl)*sin(L))
 const ha=(sin(-.833)-sin(lat)*Math.sin(dec))/(Math.cos(d2r*lat)*Math.cos(dec))
 const RA=Math.atan2(Math.cos(obl*d2r)*sin(L),Math.cos(L*d2r))/d2r
 const eq=((280.459+.98564736*D-RA)%360+540)%360-180
 const h=Math.acos(Math.min(1,Math.max(-1,ha)))/d2r/15,noon=12+tz/60-(lon+eq)/15
 return {up:Math.round((noon-h)*60),down:Math.round((noon+h)*60),length:Math.round(h*120)}
}
export function almanac(w){
 // Use noon in the town's civil day so users west of UTC+8 don't oscillate
 // between two dates in a single simulation day.
 const [y,m,d]=w.date.split('-').map(Number)
 const t=Date.UTC(y,m-1,d,4),n=solarTerm(y,m,d),ld=calendarKey(y,m,d,t)
 const days=(t+8*HOUR-moonEpoch)/DAY/29.530588853,i=Math.floor(days*8+.5),phase=((i%8)+8)%8
 const moon=moonNames[phase],switchDay=i!==Math.floor((days-1/29.530588853)*8+.5)
 // Evening moon phase is approximate; the festival uses the calendar directly.
 const feast=feasts[ld]
 const calendar=dates[m+'.'+d]
 const offerings=[]
 const put=(src,p,label,k,when=6)=>offerings.push({src,cat:src==='moon'||src==='daylight'||src==='meteor'?'orbit':'calendar',k,label,p,when,key:src+'-'+w.date})
 if(n>=0)put('solar',88,names[n],seasonal[n],7)
 if(feast)put('lunar',91,feast[0],feast[1],6.5)
 if(calendar)put('holiday',76,calendar[0],calendar[1],8.5)
 // A seasonal prompt, not an exact peak forecast or a sighting. Approximate
 // active periods: science.nasa.gov/solar-system/meteors-meteorites/
 const shower=({'4.22':'天琴座','8.12':'英仙座','10.21':'猎户座','12.14':'双子座'})[m+'.'+d]
 if(shower)put('meteor',86,shower+'流星雨时节 · 历年近似','comet',18)
 if(switchDay||phase%2===0)put('moon',switchDay?68:53,moon+'附近',moonObjects[phase],17)
 const sun=daylight(t)
 const long=sun.length>=720
 put('daylight',40,long?'白昼较长':'天黑得早',long?'sun':'dark',long?7:16)
 return {day:w.date,moon,term:n<0?'':names[n],calibrated:!!tables[y],festival:[feast?.[0],calendar?.[0]].filter(Boolean).join(' · '),sun,offerings}
}
