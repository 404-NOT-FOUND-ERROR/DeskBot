// Pictograms are raised enamel reliefs, including the two table numbers.
// No embedded text or texture is needed to read the sign.
import {group,bar,box,rod,ball,ring,cord,flat,star,cream,navy,wood,brass,gold,sea,red} from './form.js'
import {pearl,disc,tile,blossom,green,rose,milk,lake,peach,ruby,fern,ice,umber,pair} from './enamel.js'

function paper(g,c=wood,color=milk,w=.932,h=1.065){
  tile(g,c,0,0,0,w,h,.115,.057)
  tile(g,color,0,0,.066,w-.087,h-.086,.046,.034)
}
function dots(g,x,y,n,d,color){
  for(let j=0;j<n;j++)pearl(g,x+j*d,y,.104,.016,color)
}
function seal(p,x,y,c){
  for(const s of pair)box(p,c,x+s*.071,y-.139,.108,.066,.189,.027).rotation.z=s*.273
  disc(p,c,x,y,.13,.135,.056)
  ring(p,gold,x,y,.158,.095,.011)
  star(p,milk,x,y,.167,.077)
}
function stamp(g){
  paper(g,fern,0xffedb9,.956,1.087)
  const toe=group(g,-.024,.054,.106)
  toe.rotation.z=.181
  ball(toe,fern,0,-.094,.021,.212,.142,.044,16)
  for(let i=-1;i<=1;i++){
    const q=group(toe)
    q.rotation.z=.738*i
    rod(q,fern,[0,-.067,0],[0,.239,0],.052,.031)
    pearl(q,0,.269,0,.082,fern)
  }
  blossom(g,-.298,-.343,.111,.1,rose)
  green(g,.237,-.32,.121,.213,-.676)
  tile(g,brass,0,.463,.114,.271,.144,.092,.034)
  dots(g,-.167,-.381,6,.063,lake)
}
function plan(n){
  paper(n,sea,0x396f97,1.128,.923)
  for(let i=-3;i<=3;i++)box(n,lake,i*.123,0,.096,.011,.727,.017)
  for(let i=-2;i<=2;i++)box(n,lake,0,i*.123,.096,.881,.012,.016)
  for(const i of pair){
    bar(n,milk,[0,.297,.119],[i*.387,.043,.119],.039)
    box(n,milk,.297*i,-.079,.119,.033,.319,.033)
    box(n,gold,i*.078,-.124,.132,.026,.225,.027)
  }
  box(n,milk,0,-.226,.12,.69,.033,.038)
  box(n,gold,0,-.012,.132,.166,.021,.026)
  rod(n,cream,[-.502,-.446,.07],[-.502,.461,.07],.083)
  rod(n,peach,[.309,-.417,.201],[.522,.417,.201],.042)
  rod(n,navy,[.307,-.417,.201],[.28,-.523,.201],.042,.006)
}
function ticket(g){
  paper(g,lake,cream,1.262,.815)
  for(let i=-2;i<=2;i++)box(g,lake,.287,i*.126,.098,.026,.061,.023)
  for(let i=-1;i<=1;i++)pearl(g,.436,.146*i,.119,.046,peach)
  flat(g,sea,[[-.487,-.048],[.174,-.048],[.071,-.187],[-.358,-.187]],.033,.009).position.z=.1
  rod(g,wood,[-.136,-.094,.102],[-.136,.264,.102],.018)
  flat(g,peach,[[-.166,.007],[-.166,.222],[-.386,.007]],.037,.004).position.z=.104
  flat(g,gold,[[-.104,.007],[-.104,.159],[.051,.007]],.037,.004).position.z=.104
  dots(g,-.429,-.262,9,.074,navy)
}
const patterns={
  frog:stamp,cabin:plan,return:ticket,
  truce(p){
    paper(p,brass)
    for(const s of pair){
      rod(p,cream,[-.498,.483*s,.054],[.498,.483*s,.054],.065)
      for(const a of pair)ball(p,wood,.498*a,.483*s,.055,.074)
      seal(p,.193*s,-.151,s===1?lake:red)
    }
    for(let i=0;i<3;i++)box(p,umber,-.044,.122+.101*i,.102,.443+.171*(i%2),.031,.025)
  },
  feast(g){
    flat(g,cream,[[-.373,.543],[.36,.543],[.312,.361],[.413,.157],[.297,-.11],[.389,-.337],[.321,-.538],[-.372,-.538]],.103,.014)
    disc(g,ruby,-.042,.251,.128,.194,.036)
    ball(g,milk,-.044,.249,.154,.144,.093,.044)
    for(let i=-1;i<=1;i++)box(g,wood,-.064,-.156+.099*i,.143,.42-.114*(i%2),.03,.026)
    blossom(g,-.203,-.384,.124,.079)
    ring(g,brass,-.238,.532,.087,.086,.028)
  },
  together(p){
    for(const i of pair){
      const g=group(p,.227*i,0,.078*i)
      g.rotation.z=-i*.259
      const c=i<0?ruby:sea
      paper(g,c,cream,.637,.923)
      ring(g,c,-.137,0,.118,.076,.023).scale.y*=1.76
      bar(g,c,[.038,.123,.118],[.189,.123,.118],.046)
      bar(g,c,[.189,.147,.118],[.071,-.153,.118],.046)
      disc(g,gold,0,.318,.112,.052,.033)
      dots(g,-.148,-.26,5,.074,wood)
    }
    cord(p,wood,[[-.116,.299,.109],[-.019,.555,.069],[.121,.307,.199]],.019)
  },
  share(p){
    for(const x of pair)for(const y of pair){
      const t=group(p,x*.281,y*.237,.014*y)
      t.rotation.z=x*y*.094
      const c=[lake,ruby,fern,rose][(x+1)/2+y+1]
      tile(t,c,0,0,0,.504,.391,.109,.054)
      for(let i=-1;i<=1;i++)pearl(t,-.15,i*.086,.056,.019,cream)
      disc(t,cream,.051,.011,.059,.119,.031)
      star(t,gold,.049,.012,.082,.081)
    }
  },
  detour(g){
    tile(g,wood,0,0,0,.817,1.111,.103,.121)
    tile(g,fern,0,0,.057,.701,.987,.043,.093)
    cord(g,cream,[[-.158,-.309,.102],[-.156,-.096,.102],[.145,-.038,.102],[.141,.211,.102],[-.115,.256,.102]],.042)
    flat(g,milk,[[-.266,.269],[-.061,.356],[-.066,.143]],.063,.009).position.z=.092
    disc(g,peach,-.16,-.316,.116,.077,.054)
    ring(g,gold,0,.557,.011,.096,.031)
  },
  contest(n){
    tile(n,wood,0,0,0,1.58,.409,.168,.06)
    tile(n,gold,0,.035,.088,1.511,.279,.045,.034)
    for(let j=-6;j<=6;j++){
      const h=j%3===0?.154:.079
      box(n,navy,j*.097,.17-h/2,.114,.017,h,.021)
    }
    for(let j=0;j<3;j++)disc(n,peach,j*.131-.136,-.063,.119,.027,.026,10)
  },
  mending(p){
    for(const i of pair){
      const flap=group(p,.242*i,.118*i,.04*i)
      flap.rotation.z=i*.104
      tile(flap,i===1?lake:ruby,0,0,0,.533,.93,.123)
      for(let j=0;j<5;j++){
        box(flap,cream,-i*.199,j*.157-.318,.069,.017,.072,.029)
        pearl(flap,i*.177,j*.157-.318,.069,.024,gold)
      }
      blossom(flap,0,0,.077,.156,i===1?peach:ice)
    }
  },
  relay(p){
    ring(p,gold,0,.313,0,.217,.058)
    for(const s of pair){
      const strip=group(p,0,.173,.066)
      strip.rotation.z=s*.369
      flat(strip,s<0?peach:lake,[[-.109,0],[.104,0],[.122,-.762],[0,-.63],[-.121,-.762]],.091,.011)
      star(strip,cream,0,-.452,.112,.087)
      ball(p,s===1?peach:sea,s*.209,.021,.157,.223,.152,.124).rotation.z=s*.401
    }
    ball(p,gold,0,.012,.25,.138)
  }
}
export function papercraft(p,k){
  if(!Object.hasOwn(patterns,k))return false
  const g=group(p)
  g.rotation.z=({return:.171,cabin:-.094,frog:-.116,feast:.142,detour:.231,contest:.781})[k]||0
  patterns[k](g)
  return true
}
