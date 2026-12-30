// Meteorological bearings are clockwise FROM north. Our world is east +X,
// north -Z and the gilded nose points down local -X. A parent house may
// face any way, including on an island generated from a different seed.
const tau=2*Math.PI
export const yawFor=(degrees,parent=0)=>-degrees*tau/360-Math.PI/2-parent
export const arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const cardinal=a=>['北','东北','东','东南','南','西南','西','西北'][Math.round(a/45)%8]
export const roofTypes={baker:'麦穗',sky:'星轨',botany:'新叶',maker:'小帆'}
const weather={rain:15,wind:35,snow:8,cloud:11,clear:6}
export function windReading(w){
 const sky=w?.linkedSky
 if(sky&&sky.until>=w.at&&w.skySource==='窗外同步'&&Number.isFinite(sky.direction)&&
    sky.speed>=0&&Number.isFinite(sky.speed)){
    return {degrees:sky.direction,speed:sky.speed,synced:true,at:sky.measured}
 }
 // No network lookup. One deterministic, slow prevailing wind per town.
 const town=String(w?.seed||'月牙巷')
 let a=0
 for(const c of town)a=(a*31+c.codePointAt(0))%6283
 const t=(w?.tick||0)/48,f=a/1000
 const degrees=(360+Math.round(252+69*Math.sin(f+1.117*t)+46*Math.sin(.469*t)+
   13*Math.cos(.517*f+2.93*t)+.81*t))%360
 return {degrees,speed:weather[w?.sky]||7,synced:false}
}
export function bearingText(reading){
 const {degrees,speed,synced}=reading
 return (synced?'窗外':'镇里')+(speed<.6?'风停了':'吹'+cardinal(degrees)+'风')
}
// Critical damping integrated analytically; no velocity kick across 0°.
// No wind means no commanded bearing, not a reset to north.
export function steer(state,target,speed,dt,reduced=false){
 if(!Number.isFinite(state.yaw)){state.yaw=target;state.rate=0;return}
 if(!(speed>=.6)){state.rate=0;return}
 const d=arc(state.yaw,target)
 if(reduced){state.yaw+=d;state.rate=0;return}
 if(dt<=0)return
 const omega=Math.min(5.7,1.62+speed*.13),h=Math.min(.08,dt)
 const decay=Math.exp(-omega*h),b=state.rate-omega*d
 state.yaw+=d+(-d+b*h)*decay
 state.rate=(state.rate-omega*b*h)*decay
}
