// A first and a later piece of paper across the same table. The room hangs
// them from a wire. On the small memory stage the wire has a wooden foot.
import {T,pi,tau,loose,group,grid,lathe,ring,cyl,ball,rod,cord,box,star,moon,flat,shade,merge,cream,navy,wood,brass,gold} from './form.js'
import {disc,pair} from './enamel.js'
import {painted} from './enamelpin.js'
import {models} from './folds.js'
const bark=0x6a3533,milk=0xffefc5,dawn=0xffaa40,teal=0x147877,scarlet=0xd44432,sky=0x367eb0,ice=0x8ee4d5
const cone=(p,c,x,y,z,r,h,b,n=10)=>cyl(p,c,x,y,z,r,h,b,n)
function wheel(g,one,two,moves){
  // Each petal is a cut quadrant. The free corner curls back to the pin.
  const tail=-.158
  rod(g,brass,[0,.472,tail],[0,.004,tail],.019)
  rod(g,brass,[0,0,tail],[0,0,.089],.034)
  for(const z of [tail,-.042])disc(g,bark,0,0,z,.071,.036,20)
  const axle=loose(group(g))
  axle.name='Wind'
  for(let i=0;i<4;i++){
    const wing=group(axle)
    wing.rotation.z=i*pi/2
    const coat=i%2?one:two
    const arc=new T.CubicBezierCurve3(new T.Vector3(-.326,.309,0),new T.Vector3(.268,.316,-.071),new T.Vector3(.299,.136,.293),new T.Vector3(.015,.019,.067))
    const point=(u,v)=>{
      const a=arc.getPoint(u)
      return [a.x*v,a.y*v+(1-v)*.013,a.z*v+.021*Math.sin(pi*v)*Math.sin(pi*u)]
    }
    grid(wing,coat,26,5,point)
    grid(wing,i%2?milk:dawn,26,1,(u,v)=>point(u,1+.037*v))
    for(const f of [.45,.65,.85])ball(wing,milk,...point(.045,f),.017,.017,.021,10)
    const [x,y,z]=point(.073,.742)
    star(wing,dawn,x,y,z+.009,.045,4)
  }
  disc(axle,brass,0,0,.084,.112,.048,26)
  disc(axle,milk,0,0,.109,.088,.018,26)
  ball(axle,scarlet,0,0,.126,.067,.067,.042,18)
  merge(axle,{back:true})
  // Wind torque is continuous and never reverses the angular speed.
  moves.push(t=>axle.rotation.z=-1.06*t-.636*Math.sin(.911*t))
}

function lamp(g,one,two,moves){
  const drum=loose(group(g))
  drum.name='Lamp'
  const count=8,r=.332
  const a=r*Math.cos(pi/count)
  rod(g,brass,[0,.41,0],[0,-.383,0],.026)
  for(let i=0;i<count;i++){
    const q=group(drum,0,0,0,i*tau/count)
    const c=i%2?milk:shade(two,1.141)
    box(q,c,0,0,a,.253,.458,.011)
    const x=-.127
    rod(q,one,[x,-.236,a],[x,.239,a],.015)
    if(i%2){
      if(i%4===1)moon(q,scarlet,-.005,0,a+.009,.089,.014)
      else star(q,one,0,0,a+.01,.086)
    }else{
      const rabbit=group(q,0,-.056,a+.003)
      ball(rabbit,milk,0,0,0,.083,.092,.02,16)
      for(const s of pair){
        ball(rabbit,milk,s*.037,.093,0,.026,.079,.017,14).rotation.z=-s*.179
        ball(rabbit,bark,s*.033,.009,.02,.009)
      }
    }
    for(const s of pair)ball(q,gold,0,s*.188,a+.003,.025,.027,.019,12)
    const vent=box(q,i%2?scarlet:dawn,.018,.297,.171,.139,.018,.285)
    vent.rotation.z=.41
    vent.rotation.x=.384
  }
  for(const s of pair){
    cone(drum,bark,0,s*.236,0,.361,.04,.361,8).rotation.y=pi/8
    cone(drum,dawn,0,s*.259,0,.342,.026,.342,8).rotation.y=pi/8
    cone(drum,scarlet,0,s*.282,0,s>0?.293:.138,.036,s>0?.138:.293,8).rotation.y=pi/8
  }
  cone(drum,gold,0,.358,0,.064,.082,.096,16)
  cone(drum,brass,0,-.335,0,.093,.086,.047,16)
  merge(drum,{back:true})
  moves.push(t=>drum.rotation.y=.412*t+.152*Math.sin(1.23*t))
}

function orrery(g,one,two,moves){
  const axle=loose(group(g)),tilt=group(axle)
  axle.name='Sky'
  tilt.rotation.z=-.404
  ring(g,one,0,0,0,.427,.023,false,56)
  for(const s of pair){
    cyl(g,brass,0,s*.393,0,.033,.114)
    ball(g,dawn,s*.433,0,0,.038)
  }
  const moonRing=loose(group(axle))
  ring(axle,gold,0,0,0,.371,.017,false,48)
  ring(tilt,two,0,0,0,.325,.029,true,48)
  ring(tilt,brass,0,.012,0,.322,.014,true,48)
  for(let i=0;i<20;i++)ball(tilt,milk,Math.cos(i*tau/20)*.329,0,Math.sin(i*tau/20)*.329,.013)
  rod(tilt,brass,[0,-.323,0],[0,.326,0],.014)
  // Attach the inclined armillary band to the ring at two brass pivots.
  for(const s of pair){
    rod(tilt,brass,[.305*s,0,0],[s*.366,0,0],.019)
    ball(tilt,scarlet,.333*s,0,0,.033)
    rod(tilt,brass,[0,.249*s,0],[0,.363*s,0],.017)
  }
  ball(moonRing,two,0,0,0,.194,.194,.194,32)
  ring(moonRing,one,0,0,0,.189,.016,true,34)
  for(const s of pair){
    const pic=group(moonRing,0,0,0,s===1?0:pi)
    moon(pic,milk,0,.071,.172,.089,.21)
    star(pic,gold,.095,-.064,.154,.051,4)
  }
  merge(axle);merge(moonRing)
  moves.push(t=>{
    axle.rotation.y=.6*Math.sin(.68*t)-.23
    moonRing.rotation.set(0,.82*t,tilt.rotation.z,'ZYX')
  })
}

function butterfly(g,one,two,moves){
  for(const s of pair){
    const x=s*.036
    const wing=loose(group(g,x,0,0))
    wing.name=s<0?'Port':'Starboard'
    const half=group(wing)
    half.scale.x=s
    const leaf=(x,y,w,h,r,c)=>{
      const p=group(half,x,y,0)
      p.rotation.z=r
      const shape=new T.Shape()
      shape.moveTo(0,0)
      shape.bezierCurveTo(-w,.29*h,-w*.838,h*.854,-w*.173,h)
      shape.bezierCurveTo(w*.738,1.14*h,w*.832,h*.522,0,0)
      flat(p,c,shape,.024,.009)
      for(const k of [.17,.42,.68])rod(p,shade(c,.783),[0,.04,.035],[(k-.39)*w,h*k,.034],.008)
      disc(p,milk,-.04*w,h*.672,.027,w*.304,.014,20)
      disc(p,two,-.04*w,h*.672,.037,w*.176,.017,20)
      for(const k of [-.32,.115])ball(p,milk,k*w,h*.885,.03,.015)
    }
    leaf(0,.001,.228,.503,-.976,one)
    leaf(.002,-.006,.177,.392,-2.153,two)
    // The two wings meet the stationary paper thorax at a pin hinge.
    merge(wing,{back:true})
    moves.push(t=>wing.rotation.y=-s*(.41+.288*Math.cos(t*2.72)+.114*Math.sin(t*4.198)))
    cord(g,bark,[[x*.33,.149,0],[s*.048,.269,.001],[s*.129,.326,.01]],.009,9)
    ball(g,dawn,s*.129,.326,.011,.028)
  }
  rod(g,brass,[0,.468,-.017],[0,-.134,0],.012)
  ball(g,bark,0,-.008,0,.068,.227,.069,18)
  for(let i=0;i<3;i++)ball(g,dawn,0,-.02-.064*i,.038,.042,.022,.033)
  ball(g,navy,0,.158,0,.092,.098,.088,18)
  for(const s of pair)ball(g,milk,s*.04,.171,.081,.013)
}

export function paperLight(parent,piece,pool,{table=false}={}){
  const root=loose(group(parent)),hanger=loose(group(root))
  root.name='Two sheets'
  hanger.name='Hook'
  root.userData.note='fold.'+piece.b.id
  root.userData.action='port:sill:'+root.userData.note
  if(table){
    const a=group(root)
    a.name='Stand'
    lathe(a,wood,0,0,-.194,[[0,0],[.485,0],[.507,.053],[.493,.104],[.434,.15],[0,.15]],40)
    ring(a,brass,0,.093,-.194,.488,.021,true,40)
    rod(a,bark,[0,.132,-.581],[0,1.81,-.581],.041)
    for(const j of [.186,1.321,1.81])cyl(a,gold,0,j,-.581,.075,.051,.075)
    cord(a,brass,[[0,1.604,-.581],[0,1.858,-.601],[0,1.908,-.093],[0,1.837,0]],.032,24)
    ball(a,gold,0,1.835,0,.055)
    merge(a)
    hanger.position.y=1.825
  }
  const ctr=group(hanger,0,-.613,0),moves=[]
  const field=piece.field
  let one=models[piece.a.field].hue,two=models[field].hue
  if(one===two)one={sky:ice,maker:scarlet,botany:teal,baker:sky}[field]
  ring(hanger,brass,0,-.058,0,.061,.014,false,18)
  ball(hanger,dawn,0,-.127,0,.046)
  if(field!=='maker')rod(hanger,brass,[0,-.114,0],[0,-.253,0],.017)
  ;({baker:lamp,sky:orrery,botany:butterfly,maker:wheel})[field](ctr,one,two,moves)
  // Two actual stamps in chronological order on a yoke behind the mobile.
  const back=field==='maker'?-.158:field==='botany'?-.299:-.414
  const arm=loose(group(ctr,0,0,back))
  arm.name='Yoke'
  cord(ctr,brass,[[0,.473,0],[0,.53,back/2],[0,.461,back]],.012,12)
  rod(arm,bark,[0,field==='maker'?.004:.469,0],[0,-.508,0],.013)
  barChain(arm,piece,pool,moves)
  merge(arm)
  merge(hanger,{back:true})
  const phase=.039*(piece.b.id%123)
  return {root,update(t){
    const u=t+phase
    hanger.rotation.z=.046*Math.sin(3.323*u)+.013*Math.cos(3.981*u)
    hanger.rotation.x=.025*Math.cos(u*2.59)
    hanger.rotation.y=.116*Math.sin(u*.954)
    for(const fn of moves)fn(u)
  }}
}
function barChain(arm,piece,pool,moves){
  rod(arm,brass,[-.254,-.501,0],[.254,-.501,0],.017)
  for(const s of pair){
    ball(arm,dawn,s*.256,-.501,0,.027)
    const disk=loose(group(arm,s*.201,-.501,0))
    disk.name=s<0?'Before':'Today'
    ring(disk,bark,0,-.038,0,.036,.011)
    disc(disk,brass,0,-.242,0,.177,.046,32)
    disc(disk,milk,0,-.242,.021,.16,.03,32)
    ring(disk,gold,0,-.242,.041,.164,.011,false,32)
    painted(disk,s<0?piece.a:piece.b,0,-.242,.042,.306,pool)
    merge(disk)
    moves.push(t=>{disk.rotation.z=.049*Math.sin(t*4.283+s*.332)
      disk.rotation.y=.106*Math.sin(.936*t+.43*s)})
  }
}
