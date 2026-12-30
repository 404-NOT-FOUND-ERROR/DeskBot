import {pi,loose,group,box,flat,bar,cord,cyl,ball,ring,star,merge,gold,brass,wood,cream,sea,navy,mix} from './form.js'

import {baluster,timber,lantern,landingInset} from './balustrade.js'
import {crest,crestFor} from './bridgecrest.js'

// The older suspension bridges give way to stone arches, a carpet runner,
// and timber arcades. All visible edges follow the deck including its rake.
export function crossing(p,b,f){
 const {len,r,height,type}=b,deck=group(p,b.x,0,b.z,b.yaw)
 const sun=type==='sun',meadow=type==='meadow',rug=type==='rug',ice=type==='ice',snow=type==='snow',petal=type==='petal'
 const weir=type==='weir',bamboo=type==='bamboo'
 const masonry=sun||meadow||ice||weir
 const inks=b.inks|| (weir?[0x36656e,0xd6ead5,0x70b2a8,0xffdf9d,0x347576]:bamboo?[0x4a724b,0xfeda95,0xca9952,0xffeba7,0x93603d]:sun?[0xb75a39,0xf2b961,0xd68149,0xed9f54,0x9b4b38]:meadow?[0x9b794f,0xe6c088,0xbfa36e,0xf5d499,0x916947]:
    ice?[0x516389,0xc4e9ec,0x879cbe,0xe9f7ff,0x375776]:snow?[0x4a777a,0xc89c73,0xa5856c,0xe5e5d4,0x65494c]:
    petal?[0xb7484e,0xe69971,0xcc805c,0xfac18e,0x7a3b53]:[0x954955,0xefa747,0xdc6945,0x814157,0x644457])
 const trim=b.trim|| (weir?0xf9976a:bamboo?0x24907a:meadow?0x398759:sun?0x237878:snow?0x256673:ice?0x54bfd3:petal?0xffcf70:0x33a399)
 const n=Math.ceil(len/(masonry?.542:.338)),gap=len/n
 for(let i=0;i<n;i++){
   const u=(i+.5)*gap,h=height(u),ra=Math.atan2(height(u-.5*gap)-height(u+.5*gap),gap)
   const band=group(deck,0,h,u)
   band.rotation.x=ra
   const d=gap/Math.cos(ra)
   box(band,masonry?inks[1]:i%3===0?inks[1]:inks[2],0,-.148,0,(r+timber)*2,.285,d-(masonry?.001:.004))
   if(masonry)for(let j=-2;j<=2;j++)
    box(band,inks[(Math.abs(j+i)+i)%5===2?3:j===0?1:2],j*r*.31,-.009,0,r*.298,.018,d-.022)
   if(bamboo){
     cyl(band,i%3?0xb3ad63:0xc0c06e,0,-.139,0,.145,r*2-.212,.145,9).rotation.z=pi/2
     for(const s of [-1,1])box(band,0xac763d,s*(r-.264),-.012,0,.071,.052,d)
   }
   if(weir&&i%5===2){
     ring(band,trim,0,.011,0,.188,.037,true,12)
     cyl(band,f.glass,0,.022,0,.113,.017,.113,6)
   }
   if(rug){
     box(band,i%6===3?inks[3]:i%6===0?trim:0xc64c35,0,-.012,0,r*1.48,.042,d)
     for(const s of [-1,1])box(band,gold,.57*s,.018,0,.065,.02,d)
     if(i%3===0)box(band,cream,0,.014,0,.271,.015,.271,pi/4)
   }
   for(const side of [-1,1]){
     const a=side*(r+baluster)
     box(band,inks[0],a,-.211,0,.316,.467,d)
     if(masonry)box(band,inks[3],a,.091,0,.286,.20,d-.015)
     if(i%3===1||masonry)box(band,sun?gold:inks[4],a,-.203,0,.335,.078,d)
   }
 }
 // Draw real openings beneath the causeway instead of a solid skirt.
 if(masonry){
  // Lay out complete bays even on a custom short span. Build the soffit
  // in deck-relative coordinates: no stone can protrude through the road
  // or hang below the common footing as length and camber change.
  const bays=Math.max(1,Math.round(len/(weir?2.55:meadow?3.47:sun?4.88:4.21)))
  const w=len/bays,base=-.868
  for(let i=0;i<=bays;i++){
    const z=i*w,h=height(z),top=Math.min(h,height(z-w*.11),height(z+w*.11))-.208
    const width=w*.186
    box(deck,inks[0],0,(base+top)/2,z,r*1.88,top-base,width)
    box(deck,inks[0],0,base+.129,z,r*1.974,.258,width*1.193)
    for(let y=top-.481;y>base+.319;y-=.661)box(deck,inks[2],0,y,z,r*1.922,.063,width*1.093)
    if(!i)continue
    const slice=(ink,depth,xy)=>{
      // Extrusion along local +X with the profile following local +Z.
      const stone=flat(deck,ink,xy.map(([t,y])=>[-t,y]),depth,0)
      stone.rotation.y=pi/2
      stone.position.x=-depth/2
    }
    const mid=z-w*.5,cap=.494
    const rise=Math.min(w*.393,Math.min(height(z-w),h)-base-.926)
    const point=(a,outer)=>{
      const t=mid+w*(outer?.461:.404)*Math.cos(a)
      return [t,height(t)-cap-(1-Math.sin(a))*rise-(outer?0:.248)]
    }
    const pieces=13
    const outline=[]
    for(let j=0;j<=pieces;j++)outline.push(point(j*pi/pieces,false))
    const cover=outline.slice().reverse().map(([t])=>[t,height(t)-.16])
    slice(inks[0],r*1.827,[...outline,...cover])
    for(let j=0;j<pieces;j++){
      const a=pi*(j+.02)/pieces,b=pi*(j+.98)/pieces
      const key=j===6
      const [x,y]=point(a,true),[X,Y]=point(b,true)
      const add=key?.131:0
      slice(key?inks[1]:j%3?inks[2]:inks[0],r*(key?2.02:1.967),
        [[x,y+add],[X,Y+add],point(b,false),point(a,false)])
    }
  }
 }
 // Separate overhead signs and lanterns from the walkable deck.
 const g=f.cuts?loose(group(deck)):deck
 const m=Math.ceil(len/(masonry?1.884:1.57)),interval=(len-2*landingInset)/m
 for(let s of [-1,1]){
   const x=s*(r+baluster),rim=s*(r+lantern)
   for(let i=0;i<=m;i++){
     const z=landingInset+i*interval,h=height(z),l=z+interval,y=height(l)
     const cap=i===0||i===m||i%4===2
     if(!masonry&&(i%2===0||i===m)){
      cyl(g,inks[4],x,h/2-.38,z,.157,h+.62,.228,7)
      if(i<m){
        const next=landingInset+Math.min(m,i+2)*interval
        bar(g,wood,[x,Math.max(-.5,h-2),z],[x,height(next)-.28,next],.132)
      }
     }
     const H=cap?1.184:.804
     box(g,inks[0],x,H/2+h-.077,z,.181,H+.113,.18)
     box(g,trim,x,H+h-.106,z,.231,.145,.226)
     box(g,rug?brass:inks[3],x,H+h,z,.239,.086,.232)
     if(i<m){
       const a=[x,h+.686,z],v=[x,y+.686,l]
       if(bamboo){
         cord(g,0x613b35,[a,[x,(h+y)*.5+.39,(z+l)*.5],v],.056,7)
         cord(g,0xc5935d,[[x,h+.91,z],[x,(h+y)*.5+.7,(z+l)*.5],[x,y+.91,l]],.047,7)
         if(i%2===0){
           ball(g,f.glass,x,(h+y)*.5+.598,(z+l)*.5,.139,.184,.139,8)
           cyl(g,trim,x,(h+y)*.5+.79,(z+l)*.5,.081,.116,.185,7)
         }
       }else if(rug||snow)cord(g,wood,[a,[x,(h+y)*.5+.49,(z+l)*.5],v],.064,6)
       else{
         bar(g,inks[0],a,v,.112,.14)
         bar(g,inks[2],[x,h+.311,z],[x,y+.311,l],.089)
         if(petal||ice)for(let j of [.25,.5,.75])box(g,trim,x,mix(h,y,j)+.482,mix(z,l,j),.087,.357,.066)
       }
       if(petal){
         const z1=(z+l)*.5,y1=(h+y)*.5
         box(g,wood,x+s*.211,y1+.663,z1,.375,.32,.962)
         for(let j=0;j<5;j++)ball(g,[0xffebb5,0xea6c91,0xeb574a][j%3],x+s*.266,y1+.81+.073*(j%2),z1+(j-2)*.204,.15,.153,.135,6)
       }
     }
     if(cap){
       box(g,inks[0],x+s*.085,h+1.126,z,.353,.097,.197)
       if(weir){
         ball(g,f.glass,rim,h+1.286,z,.191,.194,.191,8)
         cyl(g,0x278d82,rim,h+1.124,z,.266,.124,.145,6)
       }else if(ice) {
         cyl(g,0x94d9ee,rim,h+1.511,z,.037,.732,.198,6)
         ball(g,f.glass,rim,h+1.579,z,.132,.258,.141,6)
       }else if(sun) {
         ring(g,gold,rim,h+1.469,z,.233,.052,false,12)
         star(g,f.glass,rim,h+1.475,z,.141,4)
       }else{
         cyl(g,f.glass,rim,h+1.39,z,.142,.34,.129,8)
         cyl(g,trim,rim,h+1.612,z,.047,.184,.259,8)
         ball(g,gold,rim,h+1.742,z,.067)
       }
     }
   }
 }
 if(ice||snow){
   for(let j=0;j<3;j++){
     const z=len*(.158+j*.342),y=height(z)
     for(let s of [-1,1]){
       box(g,inks[4],s*(r+baluster),y+1.63,z,.156,3.415,.195)
       box(g,trim,s*(r+baluster),y+2.88,z,.233,.24,.24)
       bar(g,inks[0],[s*(r+baluster),y+2.28,z],[s*.394,y+3.051,z],.151)
       box(g,ice?navy:sea,s*(r+.287)*.533,y+3.324,z,1.423*(r+.277),.184,.98).rotation.z=-s*.335
       box(g,0xeaf7ff,s*(r+.287)*.533,y+3.418,z,1.434*(r+.277),.143,.996).rotation.z=-s*.335
     }
     box(g,inks[0],0,y+3.017,z,2*r+.87,.159,.234)
     cyl(g,gold,0,y+2.745,z,.129,.347,.226,9)
     ball(g,brass,0,y+2.549,z,.087)
   }
 }
 const fitting=b.fitting??crestFor(f,b)
 const garland=f.cuts?loose(group(deck)):g
 crest(garland,b,ice||snow?fitting%3:fitting,inks[0],f.glass)
 if (f.cuts) {
   merge(g)
   const x=b.x+Math.sin(b.yaw)*len*.5,z=b.z+Math.cos(b.yaw)*len*.5
   merge(garland)
   ;(f.portals??=[]).push({model:garland,x,z,d:len*.5+r+3.31})
   f.portals.push({model:g,x,z,y:height(len*.5),d:len*.5+r+1.8,h:4.5})
 }
 merge(deck)
 return deck
}
