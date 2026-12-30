// Pitch, overhang, post and counter measured on a common plane. Adjacent
// tents have independent legs and a small gap between the canvas edges.
import {pi,group,grid,lathe,box,bar,rod,cyl,ball,star,shade,wood,brass,cream,red,gold,dark} from './form.js'
const maple=0xe69751, chestnut=0x874127, wax=0xffe7af
const fabric=[0x199c8a,0xe84b30,0xf6a51e]
const produce=[[0x8cbf3b,0xaacc4a,0xbad64b],[0xeb4223,0xd63621,0xf65432],[0xffb32a,0xff9230,0xf88334]]
const peak=2.649,edge=2.178,foot=.8,run=1.012,middle=.091
export const tentCenters=[-1,0,1].map(i=>[i*2.051,.162*i*i,-i*.117])
export const standPlane={peak,edge,foot,run,middle,counter:.824,width:1.88}
const pair=[-1,1]
function frame(b){
  for(const s of pair){
    const x=foot*s
    box(b,chestnut,x,1.314,middle,.102,2.664,.113)
    box(b,wood,x,2.122,middle,.095,.102,2.047)
    for(const d of pair){
      const z=middle+d*(run-.036)
      bar(b,wood,[x,peak-.042,middle],[x,edge-.047,z],.07,.075)
      bar(b,maple,[x,1.684,middle],[x,2.116,middle+d*.54],.056,.06)
    }
    cyl(b,brass,x,1.529,middle,.08,.093,.08,8)
    for (const z of [-.24,.738]) {
      box(b,chestnut,x,.33,z,.14,.898,.137)
      box(b,dark,x,.053,z,.155,.106,.16)
    }
    box(b,chestnut,0,2.122,middle+s*(run-.037),1.822,.081,.08)
  }
  box(b,wood,0,peak-.034,middle,1.86,.082,.088)
}
// Smoothly scalloped valance with continuous woven edge. Two layers give the
// roof an underside at eye level without double-sided materials on the block.
function canopy(b,tint){
  const w=1.88/7
  for(const d of pair){
    const z=middle+d*run
    for(let j=0;j<7;j++){
      const c=j%2?wax:tint,ax=(j-3.5)*w
      const y=(u,v)=>peak+(edge-peak)*v-.036*Math.sin(pi*v)-.016*Math.sin(pi*u)*(.35+v*.65)
      const lip=u=>edge-.102-.115*Math.sqrt(1-(2*u-1)**2)
      for(const side of pair){
        const outside=side===1
        grid(b,outside?c:shade(c,.762),6,6,(u,v)=>[ax+w*u,y(u,v)+side*.019,middle+d*run*v],d!==side)
        grid(b,outside?c:shade(c,.82),10,2,(u,v)=>[ax+w*u,y(u,1)*(1-v)+v*lip(u),z+d*(.011*side+.039*v)],d!==side)
      }
      grid(b,shade(c,.82),10,1,(u,v)=>[ax+w*u,lip(u),z+d*(.028+v*.022)],d===1)
      grid(b,wax,10,1,(u,v)=>[ax+w*u,lip(u)+.014+v*.016,z+d*.053],d===1)
      if(!(j%2)){
        star(b,wax,ax+.5*w,edge-.108,z+d*.049,.039,4)
      }
      if(j===0||j===6){
        const s=j===0?0:1
        grid(b,c,1,6,(u,v)=>[ax+w*s,y(s,v)+(u*2-1)*.019,middle+d*run*v],(d===1)===!!s)
      }
    }
  }
}
function pear(b,i,j,k,top,z){
  const n=j+5*k+11*i,tint=produce[i][(n*37+k)%3],h=i===1?.128:.114
  const a=group(b,(j-2)*.291,top+h*.964,z+.012*Math.sin(n*5.19),.72*Math.sin(9.38*n))
  // A single profile from stalk to blossom prevents a seam on the skin.
  const profile=[
    [[0,-.105],[.054,-.114],[.098,-.081],[.119,-.024],[.114,.039],[.082,.091],[.058,.16],[.039,.177],[0,.163]],
    [[0,-.103],[.061,-.128],[.092,-.117],[.127,-.042],[.135,.032],[.122,.099],[.087,.13],[.052,.136],[0,.101]],
    [[0,-.106],[.059,-.114],[.098,-.086],[.128,-.036],[.132,.025],[.113,.073],[.068,.106],[0,.102]]
  ]
  lathe(a,tint,0,0,0,profile[i],13)
  const y=[.164,.109,.107][i]
  rod(a,wood,[0,y-.036,0],[.018,y+.043,0],.017,.011,6)
  if(i===2)ball(a,0x63833a,0,y,0,.042,.019,.041,7)
  if((j+k)%3!==2){
    const s=n%2?1:-1
    ball(a,n%2?0x548838:0x78a33c,s*.061,y+.039,.003,.082,.024,.04,8).rotation.z=s*.413
  }
}
function shop(b,i,f,lantern){
  const tint=fabric[i]
  box(b,0xb86438,0,.401,.288,1.76,.703,1.157)
  for(let j=0;j<8;j++)
    box(b,j%2?0xc5743b:0xda8843,(j-3.5)*.224,.405,.888,.213,.688,.066)
  for(const y of [.104,.735])box(b,chestnut,0,y,.892,1.826,.095,.09)
  for(const s of pair){
    box(b,wood,.837*s,.413,.948,.096,.68,.055)
    for (const y of [.182,.668])ball(b,brass,.837*s,y,.979,.028)
  }
  box(b,maple,0,.777,.29,1.86,.094,1.334)
  for(let k=0;k<3;k++){
    const z=.74-k*.31,top=standPlane.counter+.071+k*.153,h=.071+.153*k
    box(b,wood,0,top-h/2,z,1.446,h,.308)
    box(b,k===0?tint:maple,0,top-.011,z+.146,1.497,.168,.042)
    box(b,cream,0,top+.054,z+.17,1.493,.016,.016)
    for(const s of pair)box(b,maple,s*.724,top-h/2+.028,z,.038,h+.1,.302)
    for(let j=0;j<5;j++)pear(b,i,j,k,top,z)
  }
  if(i!==1){
    const s=i-1
    const x=.784*s
    // Hanger terminates at the lantern cap. No free-floating light.
    rod(b,brass,[x,2.142,.917],[x,1.828,.917],.018)
    cyl(b,brass,x,1.852,.917,.043,.086)
    lantern(b,x,1.641,.917,f,.699)
  }
}
export function market(parent,f,lantern,pennon){
  for(const [i,[x,z,a]] of tentCenters.entries()){
    const b=group(parent,x,0,z,a)
    frame(b)
    canopy(b,fabric[i])
    shop(b,i,f,lantern)
    if(i===1)pennon(b,0,peak-.039,middle,red,f)
  }
}
