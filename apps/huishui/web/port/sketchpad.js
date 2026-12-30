// First pencil marks on real paper. Left to right: a wash of colour,
// dark outline, then a few sparks of contrast. Geometry is independent
// of any font or language pack. Sketches never stand in for completed work.
const art={
  tart:['M49 16Q22 26 37 58Q56 80 88 54Q77 91 38 85Q4 76 10 40Q17 11 49 16Z','M20 35L33 38 M21 53L35 51 M31 71L41 63 M51 78L54 68 M68 75L66 67','M57 20L62 33L75 36L62 40L57 52L53 40L41 36L53 33Z'],
  puff:['M13 61Q53 47 86 61Q78 84 52 84Q21 85 13 61ZM12 47Q4 34 25 29Q30 14 44 20Q57 7 69 23Q96 31 87 47Z','M17 49Q19 66 33 52Q42 68 51 52Q67 69 74 51Q88 64 88 46','M26 35L28 32 M44 25L46 23 M67 37L70 34'],
  cake:['M15 32L60 16L86 32V69L43 85L15 69Z','M15 32L43 49L86 32 M43 49V85 M15 54L43 69L86 54','M33 31L47 30 M50 38L57 35 M61 23L68 28'],
  loaf:['M10 53Q16 22 57 19Q95 15 89 49Q88 72 37 82Q3 90 10 53Z','M12 69Q45 65 89 42 M25 37Q37 37 43 50 M45 27Q58 26 63 41 M65 20Q78 21 80 33','M30 76Q66 70 78 61'],
  pie:['M8 45Q50 10 91 45L80 76Q45 93 20 76Z','M11 45Q52 65 88 45 M25 49L45 31 M40 52L62 30 M56 51L74 35 M23 38L42 51 M39 31L62 52 M57 32L77 46','M48 24Q47 10 65 9Q66 21 48 24Z'],
  card:['M18 21L77 14L84 80L24 86Z','M32 61L45 47L56 53L67 31 M27 29L46 26 M51 71L73 68','M30 61H34 M43 46H47 M54 52H58 M65 31H69'],
  scope:['M22 47L74 14L86 34L35 59Z','M22 49L15 54L20 64L31 57 M61 22L72 41 M47 33L58 49 M53 52L36 86 M55 53L73 85 M54 50V75','M12 19L15 27L22 30L15 32L12 40L9 32L3 30L9 27Z'],
  dial:['M8 61C8 31 92 25 92 61C92 91 9 93 8 61Z','M30 75L34 69 M67 74L64 67 M16 59L22 58 M78 56L85 57 M46 61L56 20L64 55Z','M32 51L54 60L46 61 M46 61L56 20'],
  chart:['M10 24L34 14L66 27L90 16L83 75L61 84L31 71L8 84Z','M34 17L31 71 M66 27L61 83 M16 58Q27 35 45 54 M51 58Q61 64 74 49','M68 35L80 44 M70 45L79 33'],
  light:['M32 27H68L81 44L69 76H31L19 44Z','M32 26C25 7 75 7 68 26 M23 34H78 M29 83H72','M50 37L54 49L66 54L54 58L50 69L45 58L34 54L45 49Z'],
  mintpot:['M20 51H82L69 84H31Z','M48 51Q46 12 13 16Q8 42 48 43Q56 13 84 13Q91 44 48 43 M25 60H77','M30 28L47 42L71 26'],
  basket:['M12 46L88 43L76 78L22 81Z','M24 45Q50 1 77 45 M16 58L83 56 M21 69L79 67 M30 47L35 80 M48 47L51 77 M68 46L65 77','M45 42Q49 14 77 11Q79 36 45 42Z'],
  flower:['M26 15H73V89L50 73L26 89Z','M50 62V47Q34 55 40 42Q28 32 42 32Q50 17 56 31Q70 27 61 41Q69 54 50 47 M50 61L39 54','M49 38H51 M49 59L61 51'],
  jelly:['M25 32H75Q83 34 83 47V77Q79 88 64 87H33Q17 87 17 73V46Q17 33 25 32Z','M18 30V16H82V30Z M32 18V28 M47 18V28 M63 18V28 M17 45H83 M18 76H82','M49 68C30 56 43 47 49 55C56 46 70 54 49 68Z'],
  drink:['M12 37H74Q75 78 46 78Q15 78 12 37Z','M74 43Q101 43 88 58Q83 64 71 61 M11 84H87 M29 28Q35 24 28 16 M48 27Q53 19 49 14','M39 48Q55 46 62 55Q47 66 39 48Z'],
  coat:['M12 32L30 17L68 18L88 28L72 80L52 68L33 84Z','M30 18L52 68L68 18 M17 42L33 71 M80 37L68 67 M35 80L38 88 M72 80L69 88','M33 45L45 55L49 46L61 55L69 42'],
  gear:['M12 25H24L28 15L71 14L78 25H89V77H75L68 85H31L25 77H12Z','M26 41C37 11 87 32 69 59C51 88 20 62 36 45C42 36 66 40 56 54L50 52','M18 35V49 M81 50V66'],
  bell:['M24 51Q18 22 50 20Q77 22 75 50L85 59H14Z','M50 19V6 M39 61Q51 78 60 61 M50 69V84 M38 52Q34 36 42 27 M59 51Q65 33 56 27','M46 82H55V94H46Z'],
  sail:['M9 62L89 57L75 79L24 81Z M20 53L47 15V51Z M54 48V18L82 48Z','M52 14V58 M16 71L83 67 M62 19L54 13L71 10Z','M9 88Q20 80 34 88Q47 79 61 86Q76 78 90 85'],
  soup:['M10 47H90Q85 82 48 82Q17 80 10 47Z','M5 40H93 M26 33Q32 29 28 16 M43 33Q53 22 44 13 M62 39L77 15Q85 7 84 21L72 38','M32 58Q42 49 58 58L65 52V66L58 60Q43 71 32 58Z']
}
const samples={baker:'loaf',sky:'card',botany:'mintpot',maker:'gear',moon:'tart'}
export const thumbnails=Object.keys(art)
import {cuts} from './etchings.js'
function margin(g,mark,key){
  if(!mark?.k||key!==mark.key)return
  const icon=cuts(mark)
  if(!icon.length)return
  g.save()
  g.translate(6,6);g.rotate(-.109);g.scale(.368,.368)
  g.lineWidth=3.6
  g.beginPath();g.arc(32,32,30,0,6.2832)
  g.fillStyle='#fffae5';g.fill()
  g.strokeStyle='#d88c5b';g.stroke()
  g.lineWidth=5.3
  for(const [i,path]of icon.entries()){
    g.strokeStyle=i?'#d7522a':'#105857'
    g.stroke(new Path2D(path))
  }
  g.restore()
}
export function pencil(g,key,mark){
  const shapes=art[key]||art[samples[key]||'card']
  g.save()
  const dim=g.canvas.width
  g.scale(dim/100,dim/100)
  g.lineJoin=g.lineCap='round'
  g.fillStyle='#fff2d2'
  g.fillRect(0,0,100,100)
  for(let i=0;i<100;i+=10){
    g.strokeStyle='#e9d7b1';g.lineWidth=.44
    g.beginPath();g.moveTo(0,i);g.lineTo(100,i);g.moveTo(i,0);g.lineTo(i,100);g.stroke()
  }
  const [shape,lines,splash]=shapes.map(a=>new Path2D(a))
  if(key==='sky'||key==='card'){
    g.fillStyle='#285682'
    g.fill(shape)
    g.strokeStyle='#293649';g.lineWidth=4
    g.stroke(shape)
    const stars=[[31,39,7],[48,28,6],[61,49,9],[42,56,5],[35,72,7]]
    g.strokeStyle='#9bd9db';g.lineWidth=2.5;g.beginPath()
    for(const [x,y] of stars)g.lineTo(x,y)
    g.stroke()
    for(const [x,y,r] of stars){
      g.beginPath()
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,d=j%2?r*.414:r
        g.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d)
      }
      g.fillStyle='#ffe495';g.fill()
    }
    margin(g,mark,key)
    g.restore()
    return
  }
  g.fillStyle='#f4bb5b'
  g.fill(shape)
  g.lineWidth=4.9
  g.strokeStyle='#633c32'
  g.stroke(shape)
  if(mark?.k==='harvest'&&!mark.otherWay&&key==='loaf'){
    // The planned cuts and the actual finished loaf share one spine.
    g.strokeStyle='#6b3729';g.lineWidth=3.2
    g.stroke(new Path2D('M12 69Q45 65 89 42 M24 56Q53 46 79 33'))
    g.lineWidth=2.61
    for(let j=0;j<5;j++){
      const x=29+10.11*j,y=54-j*4.15
      g.beginPath();g.moveTo(x,y-2.8)
      g.quadraticCurveTo(x-2,y-10,x+1.8,y-12.8)
      g.moveTo(x+1.8,y+2.6)
      g.quadraticCurveTo(x+6.3,y+7.1,x+10.8,y+5.9);g.stroke()
    }
  }else{g.lineWidth=4.5;g.stroke(lines)}
  g.lineWidth=5.3
  g.strokeStyle='#217b75'
  g.stroke(splash)
  margin(g,mark,key)
  g.restore()
}
