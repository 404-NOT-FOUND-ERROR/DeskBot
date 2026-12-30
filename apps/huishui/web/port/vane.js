// Tiny travelling shop, built around a plumb, world-aligned spindle.
// Fixed compass, freely turning hull, interchangeable signs. Local +Z is
// the printed face; the windward tip is -X. One scene unit is about a metre.
import {T,pi,tau,V,clamp,group,mesh,box,ball,flat,cyl,lathe,rod,ring,cord,moon,star,canvasTexture,merge,clear} from './form.js'
import {windReading,steer,arc,yawFor} from './roofwind.js'
import {tattoo} from './etchings.js'

const teal=0x11656d,blue=0x194462,night=0x222c48,leaf=0x58a37a,ice=0x8fd5c8
const red=0xe14734,tin=0xa45d39,brass=0xec9136,honey=0xffcb51,cream=0xffe7a6,milk=0xfff3d3
const sides=[-1,1]
function cut(g,c,p,d=.032,b=.007,z=0) {
 const f=flat(g,c,p,d,b)
 f.position.z=z-d/2
 return f
}
function coin(g,c,r,d,z=0){
 const m=cyl(g,c,0,0,z,r,d,r,36)
 m.rotation.x=pi/2
}
function mount(root,angle){
 const p=group(root)
 // Coped saddle and four fasteners over the teal ridge cap.
 cyl(p,night,0,-.032,0,.179,.162,.217,36)
 for(const s of sides)for(const t of sides)ball(p,honey,.113*s,.055,.113*t,.021)
 lathe(p,teal,0,0,0,[[.164,.05],[.161,.09],[.11,.12],[.083,.171],[.072,.238],[.054,.402],[.048,.551]],28)
 for(const [y,r,t]of [[.062,.156,.022],[.126,.11,.012],[.414,.065,.023],[.486,.08,.018]])
   ring(p,honey,0,y,0,r,t,true,28)
 ball(p,brass,0,.449,0,.089,.072,.089,18)
 cyl(p,tin,0,.656,0,.039,.447,.047,20)
 // North has a red kite, the other points end in a brass bead.
 const rose=group(p,0,.628,0,-angle)
 for(let i=0;i<4;i++){
   const spoke=group(rose,0,(i%2)*.047,0,-i*pi/2)
   rod(spoke,night,[0,0,0],[0,0,-.369],.019)
   rod(spoke,brass,[0,0,-.207],[0,0,-.362],.023,.016)
   ball(spoke,honey,0,0,-.374,i===0?.044:.036)
   if(i===0){
     const k=group(spoke,0,0,-.417,pi/2)
     cut(k,red,[[-.089,0],[.008,.064],[.049,0],[.008,-.064]],.045,.006)
     for(const s of sides)ball(k,cream,0,0,.029*s,.015)
   }
 }
 // Embossed collar between fixed and moving portions.
 for(const [y,c,r,h]of [[.694,honey,.061,.162],[.778,tin,.082,.039],[.828,teal,.074,.068],[.868,honey,.088,.033]])
    cyl(p,c,0,y,0,r,h,r,24)
 merge(p)
}
function badge(g,note,yaw){
 // The mark sits proud of the saddle, bolted through the central boss.
 const base=group(g,0,.266,0,yaw)
 coin(base,blue,.071,.116,.047)
 const b=group(base,0,0,.066)
 coin(b,tin,.181,.084,.04);coin(b,honey,.176,.031,.094)
 coin(b,blue,.158,.014,.112);coin(b,milk,.133,.022,.124)
 ring(b,honey,0,0,.138,.136,.008,false,36)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   ball(b,i%3===0?milk:brass,.153*Math.cos(a),.153*Math.sin(a),.122,.006)
 }
 if(!note){
    moon(b,teal,0,0,.148,.084,-.3)
    star(b,brass,.052,.035,.154,.03)
 }else{
    const map=canvasTexture(192,192,c=>{
      c.fillStyle='#ffefc7';c.fillRect(0,0,192,192)
      tattoo(c,note)
    })
    const mat=new T.MeshLambertMaterial({map})
    mesh(b,new T.CircleGeometry(.13,48),mat,0,0,.137)
    g.userData.film=mat
 }
 merge(g)
}
function skiff(g){
 // The steel tenon enters both the bearing and the lower keel.
 cyl(g,night,0,-.059,0,.044,.164,.044,16)
 cyl(g,tin,0,-.044,0,.116,.064,.079,24)
 ring(g,honey,0,-.079,0,.081,.009,true,28)
 // Fine point, broad swallowtail. The silhouette on the aft side
 // catches the breeze; the brass point aims toward the source.
 rod(g,tin,[-.621,.011,0],[.595,.011,0],.027,.027,12)
 rod(g,honey,[-.605,.021,.001],[.583,.021,.001],.022,.022,12)
 cut(g,red,[[-.778,.011],[-.545,.11],[-.58,.009],[-.545,-.086]],.059,.009)
 for(const s of sides){
   cut(g,honey,[[-.748,.011],[-.59,.054],[-.615,.011],[-.59,-.034]],.008,.004,.043*s)
   ball(g,milk,-.588,.011,.043*s,.014)
 }
 for(const x of [-.504,-.467,.481])cyl(g,honey,x,.011,0,.046,.026,.046,14).rotation.z=pi/2
 cut(g,brass,[[.497,.105],[.737,.165],[.663,.005],[.732,-.146],[.497,-.084]],.039,.01)
 for(const s of sides){
   cut(g,red,[[.514,.092],[.705,.137],[.642,.005],[.704,-.116],[.514,-.073]],.009,.003,s*.033)
   star(g,cream,.576,.008,s*.042,.052,4).rotation.y=s<0?pi:0
 }
 // Broad double-ended brass boat with flared strakes and three lights.
 const hull=[[-.438,.226],[-.353,.05],[-.246,-.002],[.216,-.002],[.341,.043],[.439,.225],[.211,.17],[-.223,.17]]
 cut(g,teal,hull,.157,.024)
 for(const s of sides){
   cord(g,honey,[[-.468,.236,s*.101],[-.214,.18,s*.105],[0,.173,s*.105],[.214,.18,s*.105],[.46,.236,s*.101]],.021,21)
   cord(g,blue,[[-.34,.056,s*.095],[0,.016,s*.102],[.322,.051,s*.095]],.014)
   for(let i=-1;i<=1;i++){
     const x=i*.199,y=.088+Math.abs(i)*.016
     ball(g,honey,x,y,s*.106,.042,.042,.013)
     ball(g,i?milk:red,x,y,s*.117,.026,.026,.013)
   }
 }
 for(const s of sides)ball(g,honey,.45*s,.227,0,.058,.057,.153,20)
}
function sails(g,m){
 const wheel=m?.k==='tool',spoon=m?.k==='waxing'
 rod(g,tin,[-.382,.222,0],[.354,.214,0],.014,.014,10)
 for(const a of [-.324,.254])rod(g,tin,[a,.142,0],[a,.229,0],.014)
 cord(g,tin,[[-.444,.234,0],[-.248,.354,0],[-.031,.59,0],[.24,.355,0],[.435,.231,0]],.008)
 for(const h of [.293,.51])rod(g,honey,[-.126,h,0],[.081,h,0],.009)
 rod(g,blue,[-.031,.13,0],[-.031,.628,0],.022,.015)
 ball(g,honey,-.031,.63,0,.029)
 cut(g,red,[[-.016,.622],[.118,.583],[-.016,.55]],.026,.004)
 const creamSail=new T.Shape()
 creamSail.moveTo(-.09,.532);creamSail.quadraticCurveTo(-.247,.434,-.344,.252)
 creamSail.lineTo(-.079,.219);creamSail.closePath()
 cut(g,milk,creamSail,.048,.017)
 const sail=new T.Shape()
 sail.moveTo(.021,.516);sail.quadraticCurveTo(.28,.439,.308,.235)
 sail.lineTo(.008,.211);sail.quadraticCurveTo(.054,.388,.021,.516);sail.closePath()
 cut(g,wheel?blue:honey,sail,.061,.017)
 for(const s of sides){
   const badge=group(g,.131,.329,s*.051,s<0?pi:0)
   if(wheel){
     for(let i=0;i<10;i++)if(i!==2){
        const a=tau*i/10
        box(badge,cream,.067*Math.sin(a),.067*Math.cos(a),.008,.021,.028,.012).rotation.z=-a
     }
     ring(badge,honey,0,0,.011,.051,.016,false,28)
     ball(badge,red,0,0,.009,.021)
     star(badge,red,.076,.023,.012,.018,4)
   }else if(spoon){
     badge.rotation.z=-.72
     moon(badge,blue,0,.037,.01,.059,-.721)
     cord(badge,blue,[[0,.026,.012],[0,-.012,.012],[-.006,-.065,.012]],.012)
     ball(badge,red,-.005,-.068,.013,.017)
   }else star(badge,red,0,0,.004,.064,4)
   cord(g,ice,[[-.134,.436,s*.044],[-.19,.369,s*.044],[-.263,.287,s*.044]],.014)
 }
}
function orchard(g){
 const curves=[[-.02,.144,0],[.028,.307,0],[.135,.46,0],[.25,.509,0]]
 cord(g,blue,curves,.023)
 for(const [x,y,r,a] of [[-.115,.326,.194,-.61],[.205,.358,.155,.639],[-.049,.468,.109,-1.11]]){
   const b=group(g,x,y,0);b.rotation.z=a
   ball(b,a>0?leaf:ice,0,0,0,r,r*.489,r*.491,18)
   for(const s of sides)cord(b,teal,[[-.7*r,0,s*r*.35],[0,0,s*r*.498],[.69*r,0,s*r*.35]],.009)
 }
 const bud=group(g,.161,.492,0)
 for(let i=0;i<5;i++){
    const a=tau*i/5
    ball(bud,red,.082*Math.sin(a),.082*Math.cos(a),0,.049,.075,.052,12).rotation.z=-a
 }
 ball(bud,cream,0,0,0,.066,.066,.073,18)
 ball(g,honey,-.212,.56,0,.042)
 cord(g,teal,[[-.212,.56,0],[-.167,.506,0],[-.145,.411,0]],.012)
}
function observatory(g){
 const b=group(g,0,.378,0)
 ring(b,honey,0,0,0,.225,.021,false,48)
 const hoop=ring(b,ice,0,0,0,.282,.017,false,40)
 hoop.rotation.order='ZXY';hoop.rotation.x=1.314;hoop.rotation.z=.42
 rod(b,teal,[0,-.22,0],[0,.216,0],.012)
 star(b,honey,0,0,-.014,.152)
 for(const s of sides)ball(b,red,0,0,.03*s,.042)
 ball(b,red,-.241,-.112,0,.064,.064,.064,16)
 ball(b,cream,.237,.107,0,.037)
 ball(b,teal,0,.217,0,.031)
}
function pan(g){
 for(const s of sides){
   const k=group(g,.293*s,.294,0);k.rotation.z=-.315*s
   rod(k,tin,[0,-.145,0],[0,.174,0],.012)
   for(const t of sides)for(let i=0;i<3;i++){
     const q=ball(k,i%2?brass:honey,.037*t,.132-.073*i,0,.029,.066,.028,10)
     q.rotation.z=-t*.579
   }
   ball(k,cream,0,.213,0,.033,.073,.032)
 }
 const b=group(g,0,.322,0)
 ball(b,brass,0,0,0,.266,.182,.141,30)
 ball(b,honey,0,.044,0,.244,.143,.131,30)
 for(const x of [-.103,0,.103]){
    const a=-x*2.2
    const t=group(b,x,.174-x*x*1.45,.032);t.rotation.z=a
    ball(t,tin,0,0,0,.033,.027,.086,14)
    ball(t,cream,0,.005,0,.021,.025,.077,14)
 }
}
function lullaby(g){
 cord(g,teal,[[-.285,.413,0],[-.192,.295,0],[0,.168,0],[.14,.361,0],[.196,.548,0]],.016)
 moon(g,milk,-.061,.387,.013,.197,-.136)
 star(g,honey,.146,.398,-.018,.119)
 ball(g,ice,.196,.548,0,.024);star(g,red,-.285,.413,0,.054)
}

function biasFor(wind,angle){
 // Camera on the open side of the roof. Choose the nearer broadside.
 const a=yawFor(wind.degrees,angle)
 const wide=-pi/2+arc(-pi,2*a)*.5
 const front=wide>-1.91
 const val=clamp(wide+(front?.27:-.27),-2.51,-.60)
 return front?Math.max(-.868,val):Math.min(-2.165,val)
}
export function rooftop(parent){
 const root=group(parent,-2.023,2.883,-.32)
 root.userData.ridge=true
 const angle=parent.rotation.y
 mount(root,angle)
 const arm=group(root,0,.994,0),pin=group(root)
 arm.userData.sunTrack=true;pin.userData.sunTrack=true
 const state={yaw:NaN,rate:0}
 let reading=windReading(),sample=null,key=null,world,chosen=null,phase=0,local=true
 function choose(cut=false){
   const current=world?.hands?.ridges
   chosen=sample?.roof||current?.at(-1)||null
   reading=sample?.wind||windReading(world)
   const k=chosen?[chosen.k,+chosen.otherWay,chosen.field].join('.'):'moon'
   if(key!==k){
      key=k
      if(pin.userData.film){
        pin.userData.film.map.dispose();pin.userData.film.dispose();delete pin.userData.film
      }
      clear(pin);clear(arm)
      badge(pin,chosen,-1.377)
      skiff(arm)
      const build=({maker:sails,sky:observatory,botany:orchard,baker:pan})[chosen?.field]||lullaby
      build(arm,chosen);merge(arm)
   }
   if(cut||!Number.isFinite(state.yaw)){
     state.yaw=yawFor(reading.degrees,angle);state.rate=0;phase=0
     arm.rotation.y=state.yaw
   }
 }
 return {
   sync(w,cut){
      world=w
      if(cut&&local)sample=null
      choose(cut)
   },
   mode(page){
      sample=page||null;local=!sample
      choose(true)
   },
   now(){return {sample,roof:chosen,wind:reading}},
   // The star and the moon peak 2.5 m above the saddle, on the +X
   // side of this roof. Bank up *before* the gable reaches the view.
   // Keep the user's requested pitch separate, so it comes back in full.
   pitch(yaw,asked,sx,sy){
     const a=yaw-angle
     const toward=Math.sin(a)+Math.max(0,sx*Math.cos(a))
     const u=clamp((toward+.29)/1.16,0,1)
     const floor=.043+(1.071+sy)*u*u*(3-2*u)
     const gap=asked-floor
     return Math.max(asked,floor)+Math.pow(Math.max(0,.093-Math.abs(gap)),2)/.372
   },
   camera(width,height){
     const p=root.localToWorld(V(0,.846,0))
     const below=width<552||width/height<1.04
     const dist=below?Math.max(height<672?5.32:4.426,2.693*height/width):Math.max(3.196,4.07*height/width)
     return {x:p.x,y:p.y,z:p.z,dist,yaw:angle+biasFor(reading,angle),pitch:.144}
   },
   update(dt,reduced,hide=false){
     root.visible=!hide
     if(hide)return
     if(!reduced)phase+=Math.min(.08,dt)
     const r=reading,t=phase
     const stir=(reduced?0:1)*Math.min(.079,.009*r.speed)*
        (.731*Math.sin(t*1.548)+.289*Math.sin(t*3.249)+.964*Math.sin(t*.616))
     steer(state,yawFor(r.degrees,angle)+stir,r.speed,dt,reduced)
     arm.rotation.y=state.yaw
   }
 }
}
