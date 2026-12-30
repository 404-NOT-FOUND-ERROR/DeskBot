import {T,ball,group,mesh,canvasTexture,ring,merge,box,cord,brass,wood,cream,dark,gold,red,sea,navy} from './form.js'
import {tattoo} from './etchings.js'

export function painted(g,m,x,y,z,size,pool){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return
  const map=canvasTexture(192,192,c=>tattoo(c,m))
  const mat=new T.MeshLambertMaterial({map,alphaTest:.44})
  const surf=mesh(g,new T.PlaneGeometry(size,size),mat,x,y,z)
  surf.castShadow=surf.receiveShadow=false
  pool.push(mat,map)
}

export {shelfFor} from './pegs.js'
import {peg} from './pegs.js'
export function notesOnLine(root,notes,pool,x=1.362,y=2.385,z=-1.648,scale=1,host=0){
  if(!notes?.length)return []
  const notesByWindow=[]
  const p=group(root,x,y,z);p.scale.setScalar(scale)
  cord(p,dark,[[-1.052,.095,-.117],[-.66,.045,-.078],[0,0,0],[.652,.045,-.078],[1.052,.095,-.117]],.013)
  for(const i of [-1,1])ball(p,brass,1.052*i,.095,-.11,.041)
  const inks=[red,sea,brass,navy]
  for(const [i,m] of notes.entries()){
    const x=(i-(notes.length-1)/2)*.449
    const card=group(p,x,.101*x*x-.174,-.111*x*x+.016)
    card.rotation.z=x*.15+(i%2?.045:-.071)
    box(card,inks[i],0,-.017,-.013,.373,.433,.022)
    box(card,cream,0,0,.005,.362,.418,.024)
    box(card,wood,0,.191,.031,.063,.117,.044)
    ball(card,brass,0,.175,.05,.018)
    painted(card,m,0,-.017,.021,.351,pool)
    card.userData.action='port:sill:'+peg(m,host)
    card.userData.loose=true
    card.userData.note=peg(m,host)
    notesByWindow.push(merge(card))
  }
  return notesByWindow
}
