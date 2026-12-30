// A view onto one of the actual moving seats. Never creates another ride,
// passenger, timeline or event in the resident ledger.
import {V,clamp,pi} from './form.js'

export const onTheBill=Object.freeze({wheel:'月牙灯轮',carousel:'旋转木鲸'})
const names=['小芽','灯芯','栗伞','阿月']
const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
const pad=n=>String(n).padStart(2,'0')

export function ridealong(parks,key,clock) {
  const park=parks?.plots[key]
  if (!park||!onTheBill[park.feature])return null
  const model=parks.models.find(m=>m.item.id===park.hub.id&&m.station)
  if (!model) return null
  const {station,item}=model
  const {seats,rotor,kind,speed}=station,wh=kind==='wheel'
  const at=wh?-2.257-clock*speed:.694+clock*speed+park.viewAngle-item.angle
  const onBoard=seats.filter(s=>s.guest)
  if (!onBoard.length) return null
  const order=onBoard.sort((a,b)=>Math.abs(angle(a.a,at))-Math.abs(angle(b.a,at)))
  let index=0, panorama=false, pan=0,tilt=0,zoom=1
  let glance=0,lift=0,scale=1,spin=0
  const point=V()
  const clear=()=>{
    pan=tilt=glance=lift=spin=0
    zoom=scale=1
  }
  function adjust(dx,dy){
    pan=clamp(pan-.0053*dx,...(panorama?[-1.197,1.197]:wh?[-.528,.528]:[-.15,.56]))
    tilt=clamp(tilt+.0037*dy,-.22,.349)
    spin=0
  }
  function info(){
    const {seat,guest}=order[index]
    return {kind,key,title:onTheBill[kind],park:park.name,panorama,
      companion:names[guest.type],no:pad(seat.userData.coach+1)}
  }
  function camera(width,height,dt,snap=false) {
    const {seat,a}=order[index]
    const f=snap?1:1-Math.exp(-dt*10.6)
    glance+=f*(pan-glance)
    lift+=f*(tilt-lift)
    scale+=f*(zoom-scale)
    const sway=spin?.289*Math.sin(spin+=dt*.405):0
    const base=item.angle+(wh?0:a+rotor.rotation.y)
    const turn=a-rotor.rotation.z
    // Every pose is derived from the same frame as the mesh, including
    // the rotation of the suspended car and the saddle crank.
    seat.updateWorldMatrix(true,false)
    const {x,y,z}=seat.localToWorld(panorama
      ?wh?point.set(.065,-.814,1.276):point.set(.496,.862,.414)
      :wh?point.set(0,-.834,0):point.set(.471,.384,0))
    const tide=wh?.5+.5*Math.cos(turn):.5+.5*Math.cos(a+rotor.rotation.y)
    const pitch=clamp((panorama?wh?.072+.279*tide:.115:
      wh?.091+.128*tide:.116+.061*tide)+lift,panorama?-.089:-.048,.566)
    const yaw=base+glance+sway+(panorama?pi+(wh?-.247+.165*Math.sin(turn):-.211):
      wh?-.225+.116*Math.sin(turn):-.668+.051*Math.sin(a+rotor.rotation.y))
    const dist=(panorama?7.2:(wh?3.793:3.856)*clamp(.987*height/width,1,1.718))*item.scale
    if(panorama) {
      // Keep the lens on the car. Its focal plane is a point in front.
      const d=dist*Math.cos(pitch)
      return {x:x-d*Math.sin(yaw),y:y-dist*Math.sin(pitch),z:z-d*Math.cos(yaw),yaw,pitch,dist}
    }
    return {x,y,z,yaw,pitch,dist:dist*scale}
  }
  const scrim=[...station.g.children,...rotor.children].filter(m=>m.isMesh)
  return {
    model,camera,info,adjust,
    get panorama(){return panorama},
    get magnify(){return panorama?scale:1},
    frame(sight,dist){
      if (panorama||!wh) return
      for(const m of scrim)sight.add(m,dist-1.12)
    },
    zoom(by) {zoom=clamp(zoom*by,panorama?.665:.693,panorama?1.3:2.626)},
    spin(on) {spin=on?.00001:0},
    reverse() {panorama=!panorama;clear()},
    swap() {index=(index+1)%order.length;panorama=false;clear()}
  }
}
