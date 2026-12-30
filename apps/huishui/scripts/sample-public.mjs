// Opt-in manual network check. No save, owner text, keys or live clock needed.
// No raw titles or bodies are printed or cached.
import {download,outlets} from '../src/town/tidings.mjs'
const groups=Object.keys(outlets),accepted=[]
const jobs=async()=>{while(groups.length){
 const src=groups.shift()
 const now=Date.now(),signal=AbortSignal.timeout(11500)
 try{
  const read=async(url,init)=>{
    const r=await fetch(url,init)
    if(!r.ok)throw Error('http-'+r.status)
    return r
  }
  const r=await download(src,read,now,signal)
  accepted.push(...r.choices)
  console.log([src,r.total,r.choices.length,r.stale?'old':'ok',r.choices.map(t=>t.k).join(' ')].join(' · '))
 }catch(e){
   const reason=(e.cause?.code||/^(?:http-\d+|unavailable|large|unreadable|stale)$/.test(e.message)&&e.message||e.name)
   console.log(src,reason)
 }
}}
await Promise.all([jobs(),jobs(),jobs(),jobs()])
if(process.argv.includes('--rehearse')){
  const {inspectInputs}=await import('./observe-public.mjs')
  if(!accepted.length){
    console.error('No fresh public candidates')
    process.exitCode=1
  }else {
    const now=Date.now()
    // Optional reproduction recipe. Strictly the in-game vocabulary, score,
    // anonymous deduplication ID and sample time. No article or user text.
    const projected=accepted.map(({src,k,cat,at,p,key})=>({src,k,cat,at,p,key}))
    if(process.argv.includes('--projections'))console.log(JSON.stringify({now,projected}))
    console.log(JSON.stringify(inspectInputs(projected,now)))
  }
}
