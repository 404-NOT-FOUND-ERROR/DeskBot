// Short, quiet gestures for the *open* page of the shore book. The same
// acoustic cues can be rendered on an OfflineAudioContext. No audio assets,
// microphones, external requests or state changes in the town.
import {anEntry} from './survey.js'
import {storedLetter} from './omens.js'
export function cueAt(w,view){
 const [k,ix]=String(view.focus).split('.')
 if(view.lens==='drift'){
    const d=storedLetter(w,k)
    const q=d?.route[ix]
    if(q)return {id:q.id,type:q.kind,carrier:d.carrier,item:d.k}
 }
 if(view.lens!=='quayhouse'&&view.lens!=='studio')return
 if(!ix&&w.estates?.lands[k]?.common==='garden')return {id:'mill-'+k,type:'wheel'}
 const r=anEntry(w,ix)
 if(r)return {id:r.id,type:r.turtle?r.type==='driftOff'?'ebb':'incoming':r.type,item:r.source?.k,peril:r.damage,phase:r.phase}
}
const pitch=i=>261.625565*2**(i/12)
// The final number describes a pitch glide. 'hush' voices use filtered noise.
export function strokes(q){
 const a=[]
 const bell=(at,n,l=1,g=.07,p=0,b=1,t='sine')=>a.push({at,f:pitch(n),l,g,p,b,t})
 const sip=(at,n,p=0)=>bell(at,n,.192,.045,p,1.786)
 const tap=(at,n,p)=>{
   bell(at,n,.173,.092,p,.616)
   bell(at+.002,n+13,.114,.042,p,.657)
   bell(at,n+21,.101,.036,p,.66,'hush')
 }
 const splash=(at,h,p)=>{
   bell(at,h+8,1.131,.059,p,.374,'hush')
   for(let j=0;j<5;j++)sip(at+.071+j*.099,h+4+j%3*3,p+j*.063)
 }
 let seed=(Number(q.id)||7)+13
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 switch(q.type){
   case 'waiting':
     if(q.carrier==='whale'){
        bell(.083,-9,2.134,.119,-.34,1.438);bell(.123,3,1.905,.056,-.21,1.379)
        bell(1.044,0,1.636,.089,.03,.739)
     }else if(q.carrier==='bottle')splash(.05,4,-.42)
     else if(q.carrier==='owl'){
        bell(.094,1,.576,.068,-.356,.928)
        bell(.526,6,.906,.055,-.222,.839)
     }else if(q.carrier==='dew'){sip(.163,9,-.379);sip(.973,12,-.221)}
     else{bell(.073,17,.964,.056,-.41,.501,'hush');bell(.761,15,.713,.05,-.072,.429,'hush')}
     bell(1.941,7,.596,.08,.231,1.003);bell(2.166,16,1.349,.071,.322)
     break
   case 'kept':case 'shared':case 'made':
     bell(.123,7,.811,.066,-.204)
     bell(.34,q.type==='shared'?9:12,1.222,.072,.07)
     if(q.type==='made')bell(.549,16,1.482,.044,.241)
     if(q.item==='rain')for(let i=0;i<3;i++)sip(1.1+i*.262,9+i*2,-.38+i*.38)
     break
   case 'ebb':case 'incoming':{
     const out=q.type==='ebb'
     const sign=out?1:-1
     splash(.114,-3,-sign*.43)
     for(const [i,n] of (out?[7,4,0,-5]:[-5,0,4,7]).entries()){
        bell(.732+i*.432,n,1.733,.055,sign*(i-1.5)*.31)
        bell(.78+i*.432,n-19,1.886,.078,sign*(i-1.5)*.31,1.168)
     }
     splash(2.83,out?-5:0,sign*.38)
     if(!out){sip(3.486,14,.11);sip(3.77,16,.21)}
     break
   }
   case 'wheel':case 'shoreUp':
     splash(.362,4,-.327);splash(.971,2,.214)
     if(q.type==='shoreUp')bell(1.59,7,2.068,.058,.089)
     break
   case 'draftHouse':case 'drawCommon':
     for(const [i,n]of [0,7,12,19].entries())bell(.363+i*.219,n,1.563,.065,i*.185-.282)
     break
   case 'commonsBridge':case 'crossing':
     for(let i=0;i<7;i++)tap(.126+i*.521+rnd()*.077,i%2?-3:0,.42-i*.122)
     break
   case 'breakage':
     if(q.peril==='blaze'){
        bell(.431,-2,2.416,.126,.18,1.846,'hush')
        for(let j=0;j<27;j++)bell(.865+rnd()*2.092,11+rnd()*18,.13+rnd()*.09,.044,rnd()-.5,.443,'hush')
        splash(2.738,7,-.54);splash(3.226,1,.246)
     }else if(q.peril==='wash')splash(1.509,0,-.337)
     else bell(.243,9,2.173,.134,-.136,.267,'hush')
     tap(2.286,-8,-.104);tap(2.532,-12,.25)
     break
   case 'openLot':case 'commonsOpen':case 'mended':case 'openRoom':
     for(const [i,n]of [-5,4,7,12,16].entries())bell(1.144+i*.172,n,1.735,.083,-.372+i*.196)
     break
   case 'commonsBuild':case 'carpentry':case 'furnish':case 'mending':
     tap(.404,-5,-.342);tap(.655,0,.188);tap(1.482,2,.044)
     if(q.phase===4)tap(1.868,-10,-.126)
     break
   case 'hospitality':
     bell(.803,14,1.391,.064,-.283);bell(.906,19,1.116,.033,.186)
     bell(1.438,12,1.248,.042,.241)
     break
   case 'shoreHarvest':
     bell(.071,9,.878,.044,-.31,.433,'hush')
     bell(.503,16,1.516,.067,.126)
 }
 return a
}
export function soundsOn(c,bus){
 let noise
 function color(){
    if(noise)return noise
    noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
    const ch=noise.getChannelData(0)
    let r=40078
    for(let i=0;i<ch.length;i++)ch[i]=(r=Math.imul(r,48271)>>>0)/2147483648-1
    return noise
 }
 return function cue(q,when=c.currentTime+.009){
    const voices=[]
    for(const {at,f,l,g,p,b,t} of strokes(q)){
       const h=t==='hush',v=h?c.createBufferSource():c.createOscillator()
       const x=c.createGain(),pan=c.createStereoPanner?.()
       const target=h?c.createBiquadFilter():v
       const begin=when+at,end=begin+l
       if(h){
         v.buffer=color()
         target.type='bandpass';target.Q.value=.61
         v.connect(target)
       }
       target.frequency.setValueAtTime(f,begin)
       target.frequency.exponentialRampToValueAtTime(f*b,begin+l*.82)
       x.gain.setValueAtTime(.00001,begin)
       x.gain.linearRampToValueAtTime(g,begin+Math.min(.058,l*.049))
       x.gain.exponentialRampToValueAtTime(.00001,end)
       target.connect(x)
       if(pan){pan.pan.value=p;x.connect(pan);pan.connect(bus)}
       else x.connect(bus)
       voices.push({v,x})
       v.start(begin);v.stop(end+.024)
    }
    return ()=>{const t=c.currentTime
       for(const {v,x} of voices){
          x.gain.cancelScheduledValues(t)
          x.gain.setTargetAtTime(0,t,.014)
          v.stop(t+.071)
       }
    }
 }
}
