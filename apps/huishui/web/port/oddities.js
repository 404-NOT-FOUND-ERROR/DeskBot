import {episodes,chooseEvent,drawEvent,stageAt} from './almanac.js'
import {service,advanceRail,ahead,atCar,crossingAt} from './tramline.js'
import {clamp,smooth} from './form.js'
import {railLength} from './ranges.js'

const tick=1/48
function sample(s){
 s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0
 return s.seed/4294967296
}
export function seedOf(word){
 let v=311
 for(const c of String(word))v=(Math.imul(v,33)+c.codePointAt(0))>>>0
 return v||17
}
export function openAir(word='风筝原'){
 return {line:service(),seed:seedOf(word),idle:17,events:[],active:null,step:0,last:null,token:null,tick:0}
}
export function cue(s,k,{token='',trial=false,seed}={}){
 if(!Object.hasOwn(episodes,k))return false
 const a=s.active={k,token,trial,t:0,seed:seed??s.seed,defer:0,phase:0,delays:0,closed:false,
   observed:s.line.waits,option:0,mode:'start',extended:false}
 const die={seed:a.seed}
 a.n=k==='flock'?5+Math.floor(sample(die)*4):k==='caravan'?2+Math.floor(sample(die)*2):3+Math.floor(sample(die)*5)
 a.tint=Math.floor(sample(die)*4)
 a.sign=sample(die)>.5?1:-1
 a.version=Math.floor(sample(die)*9971)
 s.last=k
 s.idle=37+Math.floor(sample(s)*53)
 return true
}
// Lab trials use a clone of just the stage, down to the phase of each wheel.
// Advancing it never advances the town, its social log, or the original line.
export function rehearse(s,k,seed=0,avoid){
 const t=structuredClone(s)
 t.seed=seed>>>0
 const which=k==='random'?drawEvent(Object.keys(episodes).map(k=>[k,1]),avoid||t.last,sample(t)):k
 if(!cue(t,which,{trial:true}))return null
 return t
}
export const progress=a=>!a?0:clamp(a.t/episodes[a.k].duration)
export function noteFor(a){
 if(!a)return null
 const v=episodes[a.k]
 if(a.done)return a.k==='flock'?'最后一只小羊已离开轨道，环线恢复通行。':v.line[3]+'。'
 if(a.mode==='wait')return '等这一趟车和过街的街坊先通过'
 return v.line[stageAt(progress(a))]
}
// A blocked crossing cannot interrupt a car that is already inside it.
// Wait for a gap, reserve the crossing, and release it after the last hoof.
function flock(s,a){
 const p=progress(a)
 if(p>=.182&&p<.812){
   if(!a.closed){
     if(s.line.post[0].move>0||s.line.trams.some(c=>{
        const l=ahead(c.s,crossingAt(0))
        return l>railLength-4.137||l<4.369||l<6.527&&c.speed>1.072
      })){
       a.mode='wait';a.defer+=tick;return false
     }
     a.closed=true;a.mode='stop'
   }
   for(const c of s.line.trams)if(c.hold==='等小羊过街')a.delays+=tick
 }else if(p>.811&&a.closed){a.closed=false;a.mode='go'}
 return true
}
function advance(s,w,actors,trial){
 const a=s.active
 if(a&&!a.done){
   if(a.k!=='flock'||flock(s,a))a.t+=tick
   a.phase=stageAt(progress(a))
   if(a.t+1e-8>=episodes[a.k].duration){
     a.t=episodes[a.k].duration
     a.done=true;a.closed=false
     s.events.push({k:a.k,seed:a.seed,at:w.tick,wait:Math.round(10*a.delays)/10,token:a.token})
     if(s.events.length>8)s.events.shift()
   }
 }else if(!trial){
    s.idle-=tick
    if(s.idle<=0){
      const dt=new Date(w.at+w.tz*60000)
      const k=chooseEvent(w,dt.getUTCHours()+dt.getUTCMinutes()/60,sample(s),s.last)
      if(k)cue(s,k)
      else s.idle=14
    }
 }
 advanceRail(s.line,tick,actors,s.active?.closed?{i:0,label:'等小羊过街'}:null)
}
// The dated outing outranks ambient shows. It is only shown once per token.
export function advanceAir(s,dt,w,people=[],trial=false){
 const trip=w.circle?.trip
 // Advancing past the outing (or restoring a different day) releases
  // its crossing immediately. A rehearsal always owns a separate clock.
  if(!trial&&s.active?.token&&(trip?.phase!=='open'||trip.token!==s.active.token)){
    s.active=null
    s.idle=Math.max(14,s.idle)
  }
  if(!trial&&trip?.phase!=='open')s.token=null
  if(!trial&&trip?.phase==='open'&&s.token!==trip.token){
    s.token=trip.token
    cue(s,trip.k,{token:trip.token,seed:seedOf(trip.token)})
 }
 s.step+=dt
 while(s.step>=tick-1e-9){
   if(trial&&s.active?.done){s.step=0;break}
   s.step-=tick
   advance(s,w,people,trial)
 }
}
export function sheepAt(a,i){
 const p=progress(a)
 const u=clamp((p-.193)/.604),sign=a.sign
 const rows=Math.ceil(a.n/2)
 const step=smooth(0,1,u)
 // All rows follow the same arc length, including both waiting areas.
 const d=step*(6.418+1.199*(rows-1))-3.209-Math.floor(i/2)*1.199
 return {x:-46.746+(i%2)*.994+.076*Math.sin(i*14+u*4)*Math.sin(u*Math.PI),
         z:35.7+sign*(d+.179*(i%2)),s:u,face:sign===1?0:Math.PI}
}
export function clearOfTrams(s,x,z,r=.375){return !s.line.trams.some(c=>atCar(c,x,z,r))}
