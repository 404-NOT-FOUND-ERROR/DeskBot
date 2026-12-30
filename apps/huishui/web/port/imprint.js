// The print is a snapshot of one leaf. No advance, hidden future
// outcomes, device identifiers, message text, or external service.
import {ideaOf} from './handmarks.js'
import {objects,skies} from './omens.js'
import {cuts} from './etchings.js'
const ink='#103f42',rust='#b74621',hair='#c3af88',paper='#fff8e7',wood='#6e553e'
const face='"Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",system-ui,sans-serif'
const numerals='"Trebuchet MS",Arial,sans-serif'
const pair=n=>String(n).padStart(2,'0')

export function keepsake(story,pos,view,sandbox){
  const p=story.pages[pos],m=p.basis||story.note,o=objects[m.k]
  const before=story.pages.slice(0,pos+1),meet=before.find(t=>t.stage==='meet')
  const past=before.slice(1,-1).filter(q=>q!==meet)
  const last=before.at(-1)
  const rows=[before[0],meet&&meet!==last?meet:past.at(-1),pos?last:null].filter(Boolean)
  const date=new Date(p.when+view.tz*60000)
  const on=Number.isFinite(+date)?date.toISOString().slice(0,10).replaceAll('-','.'):('第 '+p.day+' 天')
  return {
    name:story.name,place:p.place,head:p.head,label:p.label,
    issue:view.longStory?'小镇长卷 · 试演':story.trial?'平行试演':sandbox?'演练镇':'日常镇',
    poster:p.parcel?'两张纸上的回礼':p.preview?'试穿预览':p.stage==='worn'?'模拟换装':p.ornament&&meet?(p.basis?ideaOf(m).feature:story.idea.feature):o.item,
    day:p.day,at:p.at,date:on,stage:p.stage,late:p.evening,
    story:p.stage==='arrival'?o.text+' '+skies[m.via][1]:p.text,
    rows:rows.map(q=>[q.day,q.label,q.head]),
    type:meet?m.field:'sky',die:cuts(meet?m:{k:m.k})
  }
}

function lettering(c){
  const font=(size,weight=600,f=face)=>{c.font=weight+' '+size+'px '+f}
  const text=(s,x,y,n,color=ink,max=645,weight=600,align='left',f=face)=>{
    font(n,weight,f)
    if(c.measureText(s).width>max)font(Math.max(18,Math.floor(n*max/c.measureText(s).width)),weight,f)
    c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y,max)
  }
  function paragraph(s,x,y,n,color,w,h,weight,step){
    let lines=[],leading
    const units=Array.from(s.replace(/\s+/gu,' ').trim())
    do{
      lines=[];font(n,weight)
      leading=Math.round(n*step)
      let part=''
      for(let i=0;i<units.length;i++){
        const t=units[i],spill=/[。！，“”？、）…》」]/u.test(units[i+1]||'')?units[i+1]:''
        if(part&&c.measureText(part+t+spill).width>w&&!/[。！，”？、）…》」]/u.test(t)){
          lines.push(part);part=''
        }
        if(part||t!==' ')part+=t
      }
      if(part)lines.push(part)
      if(lines.length*leading<=h||n<20)break
      n--
    }while(n)
    lines.forEach((line,i)=>text(line,x,y+n+leading*i,n,color,w,weight))
    return leading*lines.length
  }
  return {text,paragraph}
}
function paths(c){
  function rect(x,y,w,h,r,color,t=0){
    c.beginPath();c.roundRect(x,y,w,h,r)
    if(t){c.lineWidth=t;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
  function line(x,y,u,v,color,t=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=t;c.stroke()}
  function star(x,y,n,color){
    c.save();c.translate(x,y);c.scale(n,n)
    c.fillStyle=color;c.fill(new Path2D('M0 -1Q.12 -.16 .86 0Q.12 .16 0 1Q-.12 .16 -.86 0Q-.12 -.16 0 -1Z'));c.restore()
  }
  return {rect,dot,line,star}
}

function postal(c,card){
  const {dot,rect,line}=paths(c)
  c.save();c.translate(1608,179);c.rotate(.108)
  rect(-93,-93,186,186,5,'#e0cda5')
  rect(-92,-92,184,184,5,'#fffdf5')
  for(let d=-78;d<82;d+=19.5){
    for(const s of [-1,1]){dot(d,93*s,5.7,paper);dot(93*s,d,5.7,paper)}
  }
  rect(-77,-77,154,154,3,'#fae5be')
  rect(-77,-77,154,154,3,'#ca9860',2)
  dot(0,0,55,'#fffaeb')
  c.save();c.scale(1.68,1.68);c.translate(-32,-32)
  c.lineWidth=4.7;c.lineJoin='round';c.lineCap='round'
  card.die.forEach((d,i)=>{c.strokeStyle=i?rust:ink;c.stroke(new Path2D(d))})
  c.restore()
  for(const x of [-63,63])for(const y of [-63,63])dot(x,y,3.5,'#c98b4e')
  c.restore()
  c.save();c.translate(1506,241);c.rotate(-.112)
  c.globalAlpha=.65
  for(let j=-1;j<=1;j++){
    c.beginPath()
    c.moveTo(-129,10*j)
    for(let k=-129;k<90;k+=62)c.bezierCurveTo(k+22,10*j+12,k+37,10*j-12,k+62,10*j)
    c.strokeStyle=wood;c.lineWidth=2.6;c.stroke()
  }
  c.restore()
}
const tints={maker:['#75c5ba','#fce8ac','#15636a'],botany:['#a8c89d','#fee6a9','#436647'],sky:['#91c9e4','#fae7c1','#255b7a'],
  baker:['#ffb990','#fff0b9','#994523'],late:['#274865','#c4b0bf','#28354e']}
function picture(c,card,portrait){
  const [sky,shore,sea]=tints[card.late?'late':card.type]||tints.maker
  const {rect,dot,line,star}=paths(c),{text}=lettering(c)
  c.save()
  c.beginPath();c.roundRect(45,45,956,1110,33);c.clip()
  const g=c.createLinearGradient(0,46,0,1126)
  g.addColorStop(0,sky);g.addColorStop(.87,shore)
  c.fillStyle=g;c.fillRect(42,42,965,1120)
  const glow=c.createRadialGradient(501,641,45,501,641,571)
  glow.addColorStop(0,'#fffce1b5');glow.addColorStop(1,'#fffce100')
  c.fillStyle=glow;c.fillRect(42,42,965,1120)
  for(let j=0;j<47;j++)for(let i=0;i<41;i++)dot(52+i*24+(j%2)*12,59+j*24,1.55,'#503d2a24')
  for(let j=0;j<44;j++){
    const x=75+(j*413)%891,y=82+(j*217)%1007
    if((x>194&&x<860&&y>242&&y<984)||y<167)continue
    star(x,y,5+(j*11)%19,'#fffde6de')
  }
  rect(75,75,896,1050,19,'#fffbdea8',2)
  for(const [x,y] of [[100,100],[946,100],[100,1100],[946,1100]]){
    star(x,y,10,'#fffbde')
  }
  // Photograph the transparent 3D stage in situ, including the user's angle.
  // Use its alpha, not a predicted turntable width or a crop of the UI.
  const g2=portrait.getContext('2d',{willReadFrequently:true}),n=portrait.width
  const data=g2.getImageData(0,0,n,n).data
  let left=n,right=-1,top=n,bottom=-1
  for(let j=0,i=3;j<n;j++)for(let x=0;x<n;x++,i+=4){
    if(data[i]<9)continue
    if(x<left)left=x
    if(x>right)right=x
    if(j<top)top=j
    bottom=j
  }
  if(bottom<0||right<=left)throw Error('这次没拍到小景，请再试一次。')
  const w=right-left+1,h=bottom-top+1,s=Math.min(844/w,808/h)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(portrait,left,top,w,h,523-w*s*.5,591-h*s*.5,w*s,h*s)
  rect(361,103,324,61,31,sea)
  text('洄水镇　·　'+card.issue,523,145,29,'#fffbe7',303,650,'center')
  text(card.name+' 的窗边手记',523,1087,41,ink,611,800,'center')
  for(const x of [165,881]){star(x,1073,17,sea);dot(x+(x>500?-1:1)*39,1073,4,sea)}
  c.restore()
}
export function postcard(card,portrait){
  const sheet=document.createElement('canvas')
  sheet.width=1800;sheet.height=1200
  const c=sheet.getContext('2d',{alpha:false})
  const {text,paragraph}=lettering(c),{line,star,dot,rect}=paths(c)
  c.fillStyle=paper;c.fillRect(0,0,1800,1200)
  picture(c,card,portrait)
  for(let i=0;i<52;i++)dot(1038,34+i*22.21,2.6,'#d8c69f')
  postal(c,card)
  text('第 '+pair(card.day)+' 天',1092,148,52,ink,353,800)
  text(card.date+'   /   '+card.at,1092,205,27,wood,386,600,'left',numerals)
  text(card.place,1092,255,27,wood,271,500)
  line(1092,311,1716,311,hair)
  rect(1092,349,150,54,27,rust)
  text(card.label,1167,386,27,'#fff9e4',115,700,'center')
  text(card.poster,1269,386,28,rust,438,600)
  const used=paragraph(card.head,1091,429,56,ink,619,148,800,1.25)
  paragraph(card.story,1094,448+used,32,'#365354',617,340-used,500,1.56)
  const n=card.rows.length
  line(1092,816,1716,816,hair)
  text('这一页的来路',1092,878,29,rust,347,700)
  star(1698,867,16,rust);star(1667,856,8,rust)
  const y0=931
  if(n>1)line(1108,y0,1108,y0+(n-1)*78,'#cdb688',3)
  for(const [i,[day,label,head]]of card.rows.entries()){
    const y=y0+i*78,last=i===n-1
    dot(1108,y,12,last?rust:ink)
    if(!last)dot(1108,y,7,paper)
    text(pair(day)+' 天',1135,y+11,26,last?rust:ink,98,700)
    text(label,1253,y+11,25,last?rust:wood,79,600)
    text(head,1341,y+11,29,ink,373,last?700:500)
  }
  return sheet
}

export async function savePrint(card,portrait){
  const canvas=postcard(card,portrait)
  const blob=await new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(Error('没能保存纪念照。')),'image/png'))
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  try{
    a.download='洄水镇-'+card.issue+'-'+card.date+'-'+card.at.replace(':','')+'-'+card.label+'.png'
    a.href=url;document.body.append(a);a.click()
  }finally{
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
}
