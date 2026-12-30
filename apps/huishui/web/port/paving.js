// Draw the actual travelled swath into each terrain's albedo map. Rounded
// path ends, portals, crossings and the larger station pads belong to it too.
import {pi,tau,dice} from './form.js'
import {surfaces,crossings} from './roadbook.js'
import {circuit,railLength} from './ranges.js'
function brick(g,x,y,w,d,r,c){
 g.fillStyle=c
 g.beginPath()
 g.roundRect(x-w/2,y-d/2,w,d,r)
 g.fill()
}
function disc(g,x,z,r,c){
 g.beginPath();g.arc(x,z,r,0,tau);g.fillStyle=c;g.fill()
}
function stroke(g,pts,c,w,dash=[]){
 g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash)
 g.beginPath();g.moveTo(pts[0].x,pts[0].z)
 for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].z)
 g.stroke();g.setLineDash([])
}
function walk(g,l,stride,fn){
 const n=Math.max(2,Math.ceil(l.curve.getLength()/stride))
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,p=l.curve.getPointAt(t),d=l.curve.getTangentAt(t)
  g.save()
  g.translate(p.x,p.z)
  g.rotate(Math.atan2(d.z,d.x))
  fn(i)
  g.restore()
 }
}
function flagstones(g,l,p,q){
 const {w,kind:k}=l
 const tiny=k==='lane',clay=k==='brick',wide=k==='plaza'||k==='boulevard'||k==='basalt'
 const margin=wide?.253:.076
 const width=2*(w-margin)
 const n=Math.max(2,Math.floor(width/(clay?.242:wide?.465:.404)))
 const step=clay?.444:wide?.586:tiny?.389:.471
 const col=width/n
 walk(g,l,step,i=>{
   for(let j=0;j<n;j++){
    if(q()<(tiny?.22:clay?.044:.071))continue
    g.globalAlpha=.58+q()*.373
    brick(g,(j%2-.5)*step*.497,(j+.5)*col-width/2,step*(.855+q()*.103),col*(.841+q()*.106),
     clay?.031:tiny?.112:.063,p[3+Math.floor(q()*5)])
   }
   if(wide)for(const s of [-1,1]){
     g.globalAlpha=.973
     brick(g,0,s*(w-.129),step-.036,.173,.04,i%6===2?'#fff1be':k==='basalt'?'#eeb650':'#ffe2a1')
   }
 })
 if(k==='boulevard'||k==='basalt'){
  for(const s of [-1,1])walk(g,l,.703,i=>{
   if(i%4)return
   g.translate(0,s*(w-.477));g.rotate(pi/4);brick(g,0,0,.203,.203,.024,k==='basalt'?'#2a8c88':'#738675')
  })
 }
}
function woodway(g,l,p,q){
 const h=l.w*2
 walk(g,l,.344,i=>{
   brick(g,0,0,.322,h-.088,.038,p[4+Math.floor(q()*4)])
   for(const side of [-1,1]){
     disc(g,0,side*(l.w-.182),.028,'#6e5131')
     brick(g,0,side*(l.w-.361),.329,.036,.01,'#ae7046')
   }
   if(i%4===1)brick(g,0,0,.041,h-.8,.019,'#bc8055')
 })
}
function tracks(g,l,p,q){
 walk(g,l,.372,i=>{
   brick(g,0,0,.341,3.67,.033,p[4+Math.floor(q()*4)])
   for(const s of [-1,1]){
    brick(g,0,s*1.642,.359,.172,.026,i%6===2?'#fff4bf':'#f1ce7c')
    brick(g,0,s*.929,.31,.057,.019,'#99715c')
   }
   brick(g,0,0,.182,1.277,.031,i%2?'#885944':'#765142')
 })
 for(const s of [-1,1]){
  const pts=Array.from({length:302},(_,i)=>{const [x,z]=circuit(i*railLength/301,s*.484);return{x,z}})
  stroke(g,pts,'#694843',.144);stroke(g,pts,'#b7c5c0',.076)
 }
 for(let i=0;i<4;i++){
   const [x,z,r]=circuit(railLength/4*i)
   g.save();g.translate(x,z);g.rotate(-r)
   for(const s of [-1,1]){
    for(let j=0;j<5;j++)brick(g,s*(.75+j*.384),0,.211,2.256,.023,'#ffefbb')
    brick(g,0,s*1.418,3.9,.117,.046,'#ffe79c')
    for(let j=-3;j<=3;j++)disc(g,s*2.419,j*.397,.073,'#315657')
   }
   g.restore()
 }
}
function rural(g,l,p,q){
 const {kind:k,w}=l
 if(k==='frost'||k==='grass'){
   walk(g,l,.334,i=>{
     if(q()<.3)return
     g.globalAlpha=.59
     const side=i%2===0?1:-1
     g.rotate((q()-.5)*.293)
     brick(g,0,side*.079,.169,.097,.048,k==='frost'?'#a0c1d9':'#b1964e')
     if(k==='grass'){
       g.globalAlpha=.785
       disc(g,0,side*(w+.127*q()),.084+q()*.066,q()>.5?'#99b347':'#96b552')
     }
   })
 } else if(k==='stair'){
  walk(g,l,.509,i=>{
   brick(g,0,q()*.128-.064,.417,w*1.95-.31*q(),.13,p[5+i%3])
   brick(g,.139,0,.056,1.069,.022,'#b19f7c')
  })
 } else {
  const c=k==='cart',sand=k==='sand'
  walk(g,l,.43,i=>{
   for(let j=0;j<4;j++){
     g.globalAlpha=.21+.296*q()
     const m=q()*w*(j%2?1:-1)
     brick(g,q()*.42-.204,m,.142+q()*.243,.096+q()*.092,.081,p[q()<.54?2:7])
   }
   for(const s of [-1,1]){
     const a=s*(sand?.28:c?.623:.522)
     g.globalAlpha=sand?.41:.633
     brick(g,0,a,.519,sand?.082:.135,.03,sand?'#e29240':'#c2884e')
     g.globalAlpha=.827
     brick(g,0,a-.079,.377,.037,.01,'#ffe39d')
     if(i%2===1&&q()>.425)disc(g,0,s*w,.059+.112*q(),sand?'#e2974d':'#abac54')
   }
  })
 }
}
// Imbricated scales along the market street. Lily tiles have a small split
// at their outer edge so a walker can tell the two trails apart at dusk.
function estuary(g,l,p,q){
 const {w,kind}=l
 if(kind==='ripple'){
   walk(g,l,.594,i=>{
    const d=(i%2?1:-1)*.086
    g.translate(0,d)
    g.rotate(.23*Math.cos(6.9*i))
    g.scale(.713,1)
    const a=i%2?pi*.5:-pi*.5,r=.565+.048*q()
    disc(g,0,0,r+.034,p[3])
    g.fillStyle=p[5+i%5];g.beginPath()
    g.moveTo(0,0);g.arc(0,0,r,a+.127,a+tau-.127);g.closePath();g.fill()
    disc(g,-.031,.028,.079,'#fee7a4')
    if(i%5===1)disc(g,.091,-.168,.051,'#f3ffe1')
   })
   return
 }
 walk(g,l,.507,(i)=>{
    for(let s of [-1,1]){
      brick(g,0,s*(w-.113),.462,.172,.026,i%5===1?'#ffdf9f':'#f7faf0')
      brick(g,0,s*(w-.245),.513,.057,0,p[2])
    }
    const m=(w-.284)/1.5
    for(let j=-1;j<=1;j++){
      const v=j*m
      g.save();g.translate((j%2)*.134,v)
      g.beginPath();g.moveTo(-.209,-m*.49);g.quadraticCurveTo(.047,0,-.209,m*.49)
      g.bezierCurveTo(.408,m*.51,.408,-m*.51,-.209,-m*.49)
      g.fillStyle=p[j===0&&i%6===3?3:5+(i+j+5)%5]
      g.fill();g.strokeStyle='#71aba3';g.lineWidth=.032;g.stroke()
      if(!j||i%3===2)disc(g,.109,0,!j?.064:.041,'#ffefce')
      g.restore()
    }
 })
}
function crossing(g,[id,x,z,r,a]){
 g.save();g.translate(x,z);g.rotate(a)
 const big=id==='cross',disk=id==='marsh'||id==='dune'||id==='cross'||id==='ice'
 const blue=id==='marsh'||id==='ice'||id==='rill'||id==='ship',c=blue?'#778b91':id==='garden'?'#c77558':'#b07c50'
 const d=blue?'#bdd1cc':id==='garden'?'#f4a881':'#eec178'
 disc(g,0,0,r,c);disc(g,0,0,r*.949,d)
 for(let i=0;i<20;i++){
   g.rotate(tau/20);brick(g,r*.858,0,r*.129,r*.235,.046,i%2?'#ffdf9a':'#fff2c8')
 }
 disc(g,0,0,r*.736,c);disc(g,0,0,r*.693,disk?'#386f76':d)
 for(let i=0;i<(disk?8:4);i++){
   g.rotate(disk?pi/4:pi/2)
   g.beginPath();g.moveTo(0,0);g.lineTo(.205*r,.124*r)
   g.lineTo((disk&&!(i%2)?.462:.636)*r,0);g.lineTo(.205*r,-.124*r)
   g.closePath();g.fillStyle=i%2?'#ffe28f':'#ffefc8';g.fill()
 }
 disc(g,0,0,r*.145,c);disc(g,0,0,r*.102,'#ffd765')
 if(big){
   for(let i=0;i<4;i++){
     g.rotate(pi/2)
     for(let j=-4;j<=4;j++)brick(g,2.867,j*.383,.602,.203,.016,'#fff0c0')
     brick(g,3.483,0,.087,3.43,.021,'#ac6e49')
   }
 }
 g.restore()
}
export function pave(g,paths,sites,cx,cz,radius,k){
 const q=dice(71429)
 const roads=paths.filter(l=>l.kind!=='span'&&l.pts.some(p=>Math.abs(p.x-cx)<radius+2&&Math.abs(p.z-cz)<radius+2))
 // Small alleys terminate under larger roads. Draw their shared shoulders
 // as a union first; then lay the high priority materials and medallions.
 roads.sort((a,b)=>(a.kind==='track')-(b.kind==='track')||a.w-b.w||a.a.localeCompare(b.a))
 g.save();g.lineJoin=g.lineCap='round';g.globalAlpha=1
 const entry=k==='north'?'slate':k==='east'?'jetty':k==='south'?'brick':'street'
 const apron=(step)=>{
   const p=surfaces[entry],w=step*.153
   g.fillStyle=p[4-step]
   for(const [x,z,a,b,d] of sites){
    g.save();g.translate(x,z);g.rotate(-a)
    g.beginPath();g.roundRect(-b-w,-d-w,2*b+w*2,2*d+1.68+w*2,.63);g.fill();g.restore()
   }
 }
 for(const i of [2,1]){
   for(const l of roads){
     const p=surfaces[l.kind]
     g.globalAlpha=i===2?.412:.935
     stroke(g,l.pts,p[4-i],2*l.w+(i===2?.41:.134))
   }
   g.globalAlpha=1;apron(i)
 }
 apron(0)
 for(const l of roads){
  const p=surfaces[l.kind],k=l.kind
  g.globalAlpha=1
  stroke(g,l.pts,p[4],l.w*2)
  if(k==='ripple'||k==='nacre')estuary(g,l,p,q)
   else if(k==='jetty'||k==='pine')woodway(g,l,p,q)
  else if(k==='track')tracks(g,l,p,q)
  else if(['dirt','cart','grass','frost','sand','stair'].includes(k))rural(g,l,p,q)
  else flagstones(g,l,p,q)
 }
 g.globalAlpha=1
 for(const mark of crossings)if(Math.abs(mark[1]-cx)<radius&&Math.abs(mark[2]-cz)<radius)crossing(g,mark)
 if(k==='center'){
   g.save();g.translate(-.45,.17);g.rotate(.08);g.scale(4.06,2.94)
   disc(g,0,0,1.055,'#bf7c4b');disc(g,0,0,1.023,'#ffe49c');disc(g,0,0,.963,'#f1bd76')
   for(let i=0;i<48;i++){g.rotate(tau/48);brick(g,.914,0,.06,.099,.025,i%3?'#fff3c2':'#c97849')}
   g.restore()
 }
 g.restore()
}
