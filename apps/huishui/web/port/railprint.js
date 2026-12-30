// The only payload on a passenger's ticket is a catalogue drawing, route
// and town time. Never print user signs, names, letters or external text.
import {threads} from './pegs.js'
import {ideaOf} from './handmarks.js'
import {cuts} from './etchings.js'

const finished=new Set(['sold','empty','quiet'])
export function publicInk(w){
 if(!w?.hands)return
 let last
 for(const m of threads(w)){
   const t=m.market
   // The stall must actually have opened. In particular a shared rota or
   // a visit by just one of the two is not enough to publish a motif.
   if(!t||!finished.has(t.result)||!m.invite||!m.returned||!m.habit||
      t.tick>w.tick||t.at>w.at||t.tick<Math.max(m.returned.tick,m.habit.tick,m.invite.tick)||
      !ideaOf(m)||!cuts(m).length||last&&last.market.id>=t.id)continue
   last=m
 }
 if(!last)return
 return {id:last.id,at:last.market.at,day:last.market.day,who:last.who,
    k:last.k,otherWay:!!last.otherWay,feature:ideaOf(last).feature}
}
export const enamel=[
 {ink:'#912b25',car:'#d34729',light:'#fba741',paper:'#ffe6ba',night:'#193f49',hill:'#477c6b',near:'#164f51',dot:'#df5938',name:'两瓣蜜柑'},
 {ink:'#005652',car:'#0c877d',light:'#e8b444',paper:'#daf0d7',night:'#183e51',hill:'#428683',near:'#265167',dot:'#e57f35',name:'两片薄荷叶'}
]
const tau=2*Math.PI
export function seal(c,ink,n,x,y,r){
  const p=enamel[n]
  c.save();c.translate(x,y);c.scale(r/50,r/50)
  const ring=(rad,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(0,0,rad,0,tau);c.fill()
  }
  ring(49,p.night);ring(47,p.light);ring(44,p.ink);ring(36,'#fff1cb')
  for(let i=0;i<32;i++){
    c.save();c.rotate(i*tau/32);c.translate(40,0)
    ring(i%4===0?1.9:.87,'#fff0c5');c.restore()
  }
  if(ink){
    c.translate(-32,-32)
    c.lineWidth=4.9;c.lineJoin='round';c.lineCap='round'
    cuts(ink).forEach((d,i)=>{
       c.strokeStyle=i?'#da592d':'#0a635f'
       c.stroke(new Path2D(d))
    })
  }else if(!n){
    c.save();c.rotate(-.28)
    for(const side of [-1,1]){
       c.save();c.translate(side*7,side*4+4);c.rotate(side*.21)
       ring(15.3,p.ink);ring(13.7,'#f59b23')
       c.fillStyle='#fff0b4';c.beginPath();c.ellipse(-7,-5,1.5,3,.43,0,tau);c.fill()
       c.restore()
    }
    c.fillStyle='#247a55';c.beginPath();c.ellipse(7,-16,12,5,-.48,0,tau);c.fill();c.restore()
  }else{
    for(const a of [-1,1]){
       c.save();c.scale(a,1);c.translate(10,-a*5)
       c.rotate(.51);c.fillStyle=a<0?'#64ac50':p.car
       c.beginPath();c.moveTo(0,-22);c.bezierCurveTo(12,-17,14,9,0,20);c.bezierCurveTo(-12,10,-13,-10,0,-22);c.fill()
       c.strokeStyle='#fff3cd';c.lineWidth=2;c.lineCap='round'
       c.beginPath();c.moveTo(0,-10);c.lineTo(0,16);c.moveTo(0,7);c.lineTo(6,0);c.stroke();c.restore()
    }
  }
  c.restore()
}
