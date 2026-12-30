// A souvenir is made only on request, in the visitor's browser. The stock
// is drawn at export size. The picture is a clean frame of the live camera.
const tau=2*Math.PI
const two=v=>String(v).padStart(2,'0')
const weather={rain:'细雨',clear:'晴空',cloud:'云影',cloudy:'云影',snow:'飘雪',stars:'星夜',wind:'风起',feast:'灯会',fog:'薄雾'}
const cjk='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
const mono='"Consolas","Courier New",monospace'

export async function printTicket(blob,data){
  const image=await createImageBitmap(blob)
  const {kind,day,park,no,companion,title,preview,hue,season,stamp}=data
  const wh=kind==='wheel',wide=image.width/image.height>=1.21
  const paper='#fff1cc',dark='#1b3445',ink=wh?'#224778':'#006865',trim=wh?'#d35338':'#c54a39',gold='#f4b546'
  const d=new Date(stamp),minutes=preview!=null?Math.round(preview*60):d.getUTCHours()*60+d.getUTCMinutes()
  const time=two(Math.floor(minutes/60)%24)+':'+two(minutes%60)
  const c=document.createElement('canvas')
  const W=c.width=wide?1960:1160,H=c.height=wide?1100:1910
  const ctx=c.getContext('2d')
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  ctx.textBaseline='middle'
  ctx.lineJoin='round';ctx.lineCap='round'
  const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const label=(s,x,y,size,color=dark,align='left',weight=700,font=cjk,max=1000)=>{
    ctx.font=weight+' '+size+'px '+font;ctx.textAlign=align;ctx.fillStyle=color
    ctx.fillText(s,x,y,max)
  }
  const circle=(x,y,r,color,line=0)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,tau)
    if(line){ctx.lineWidth=line;ctx.strokeStyle=color;ctx.stroke()}
    else{ctx.fillStyle=color;ctx.fill()}
  }
  const line=(x,y,x1,y1,color,lw=3)=>{
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke()
  }
  const glint=(x,y,r,color)=>{
    ctx.fillStyle=color;ctx.beginPath()
    for(let k=0;k<8;k++){
      const a=k*tau/8,s=r*(k%2?.327:1)
      ctx.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)
    }
    ctx.closePath();ctx.fill()
  }
  const badge=(x,y,size=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(size,size)
    circle(0,0,134,paper);circle(0,0,131,ink,4);circle(0,0,120,ink,2)
    for(let k=0;k<64;k++){
      const a=k*tau/64
      circle(126*Math.sin(a),126*Math.cos(a),k%4?1.66:3,ink)
    }
    if(wh){
      circle(0,-12,71,ink,5);circle(0,-12,58,ink,2)
      for(let k=0;k<10;k++){
        const a=k*tau/10,u=71*Math.sin(a),v=71*Math.cos(a)-12
        line(0,-12,u,v,ink,2.7)
        circle(u,v,10,paper);circle(u,v,8,k%2?trim:ink)
        line(u-10,v-7,u+10,v-7,paper,2.5)
      }
      for(const s of [-1,1])line(0,-12,s*49,83,ink,8)
      circle(0,-12,29,paper);circle(0,-12,24,ink)
      circle(-3,-10,13,gold);circle(4,-14,11.5,ink)
      glint(9,-11,5.5,paper);line(-62,83,62,83,ink,7)
      glint(-88,-49,11,gold);glint(76,58,12,trim)
    }else{
      ctx.save();ctx.translate(-6,0)
      ctx.fillStyle=ink
      ctx.fill(new Path2D('M-84 17C-90-44-13-62 23-22Q59 17 65-5Q60-20 56-36Q74-38 81-16Q96-28 108-21Q105-4 81 2Q77 62-9 61Q-76 61-84 17Z'))
      ctx.fillStyle=paper
      ctx.fill(new Path2D('M-82 24Q-47 51 11 46Q-54 79-82 24Z'))
      circle(-50,6,8,paper);circle(-50,6,4,ink);circle(-38,18,5.7,trim)
      glint(4,3,21,gold);glint(-15,-70,17,trim);glint(63,48,12,gold)
      for(let j=0;j<3;j++)line(-28,-49,-42+j*14,-65-(1-j%2)*7,ink,4.5)
      ctx.restore()
      for(let i=0;i<4;i++){
        ctx.beginPath();ctx.strokeStyle=ink;ctx.lineWidth=4
        ctx.moveTo(-65+i*32,71);ctx.quadraticCurveTo(-49+i*32,84,-33+i*32,71);ctx.stroke()
      }
    }
    ctx.restore()
  }
  // Crop horizontally for an ultrawide screen and vertically for portrait.
  // The seated guest, just above the middle, always stays in the frame.
  const body=wide?1474:W,foot=wide?H:1428,margin=57
  const x=margin,y=166,pw=body-2*margin,ph=foot-y-167,fold=wide?body:foot
  fill(paper,0,0,W,H)
  fill(ink,wide?body:0,wide?0:foot,wide?W-body:W,wide?H:H-foot)
  ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.strokeRect(29,29,body-58,foot-58)
  ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.strokeRect(wide?body+28:29,wide?29:foot+28,wide?W-body-57:W-58,wide?H-58:H-foot-57)
  for(let i=0;i<20;i++){
    const u=81+36*i
    if(u<body-600)glint(u,119,i%2?4.8:7.2,i%2?trim:gold)
  }
  label('洄水游园',63,80,57,ink)
  label('HUI SHUI   /   FAIR',333,81,31,ink,'left',700,mono)
  label(park,body-61,86,50,dark,'right',750,cjk,333)
  ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.strokeRect(x-4,y-4,pw+8,ph+8)
  const scale=Math.max(pw/image.width,ph/image.height),sw=pw/scale,sh=ph/scale
  ctx.drawImage(image,(image.width-sw)*.5,(image.height-sh)*.46,sw,sh,x,y,pw,ph)
  image.close()
  const bottom=foot-94
  fill(trim,59,bottom-30,104,60)
  label(preview!=null?'取景':'当日',111,bottom+1,33,paper,'center')
  label('第 '+day+' 天',186,bottom,38,dark,'left',700,cjk,226)
  label(time,424,bottom+1,45,dark,'left',700,mono)
  glint(body-405,bottom,17,trim)
  label((season||'')+'日  /  '+(weather[hue]||'风物'),body-63,bottom,40,ink,'right',700,cjk,287)
  const mx=wide?body+(W-body)/2:242,my=wide?261:foot+227
  badge(mx,my,wide?1.17:1.136)
  if(wide){
    label(title,mx,544,79,paper,'center',800,cjk,359)
    label('和'+companion+'同行',mx,660,46,paper,'center')
    line(mx-154,742,mx-27,742,gold,2);line(mx+27,742,mx+154,742,gold,2)
    glint(mx,742,13,gold)
    label(wh?'车 厢  /  CAR':'座 位  /  SEAT',mx,839,29,paper,'center')
    label(no,mx,957,145,gold,'center',700,mono)
  }else{
    label(title,436,foot+162,79,paper,'left',800,cjk,368)
    label('和'+companion+'同行',438,foot+311,50,paper)
    line(827,foot+93,827,H-93,gold,2)
    label('座 位',966,foot+159,37,paper,'center')
    label(no,966,foot+289,135,gold,'center',700,mono)
  }
  const length=wide?H:W
  ctx.save()
  if(wide){ctx.translate(fold,0);ctx.rotate(Math.PI/2)}else ctx.translate(0,fold)
  for(let i=30;i<length-24;i+=19)circle(i,0,4.6,'#b48756')
  ctx.globalCompositeOperation='destination-out'
  for(const u of [0,length])circle(u,0,28,dark)
  ctx.restore()
  ctx.globalCompositeOperation='destination-out'
  for(let j=0;j<=length;j+=20)for(const a of [0,wide?W:H])circle(wide?a:j,wide?j:a,7.1,dark)
  return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG export failed')),'image/png'))
}
