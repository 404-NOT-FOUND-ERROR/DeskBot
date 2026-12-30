// The network boundary. No user-supplied URLs, no HTML, no links, no
// instructions to a model and no fetches during deterministic clock replay.
import {check, digest, DAY, HOUR, MIN} from '../common.mjs'
import {observations,channel,sensors} from './observatory.mjs'
import {motif,normalized} from '../../web/port/wordfold.js'
export const outlets=Object.freeze({
 china:'https://www.chinanews.com.cn/rss/culture.xml',
 sports:'https://www.chinanews.com.cn/rss/sports.xml',
 nasa:'https://www.nasa.gov/feed/',
 esa:'https://www.esa.int/rss/science.rss',
 smith:'https://www.smithsonianmag.com/rss/science-nature/',
 art:'https://www.smithsonianmag.com/rss/arts-culture/',
 un:'https://news.un.org/feed/subscribe/zh/news/all/rss.xml',
 wave:sensors.wave.url,
 wind:sensors.wind.url,
 field:'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'
})
export function refraction(title,src='preview',at=0){
  const q=motif(title,src)
  if(!q)return null
  const {cat,k,p,label}=q
  const key=src==='voice'||src==='preview'?src+'-'+k+'-'+at:src+'-'+digest(normalized(title).replace(/[\s\p{P}\p{S}]/gu,'')).slice(0,19)
  return {src,cat,k,at,key,p,label}
}
function decode(s){
 return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/giu,'$1').replace(/<[^>]{0,512}>/gu,' ').replace(/&(?:amp|quot|apos|lt|gt|nbsp);/g,' ').replace(/&#(?:x([0-9a-f]{1,6})|(\d{1,7}));/gi,(_,a,b)=>{
  const n=b?Number(b):parseInt(a,16);return n>31&&n<=0x10ffff?String.fromCodePoint(n):' '
 }).replace(/\s+/gu,' ').trim()
}
export function readFeed(src,text,at){
 if(channel(src))return observations(src,text,at)
 if(src==='field'){
   const json=JSON.parse(text),row=json.filter(v=>v?.time_tag||Array.isArray(v)).map(t=>{
      const value=t.Kp??t[1],stamp=t.time_tag??t[0]
      return {n:value==null?NaN:Number(value),time:Date.parse(String(stamp).slice(0,19).replace(' ','T')+'Z')}
   }).filter(v=>v.n>=0&&v.n<=9&&v.time<=at&&at-v.time<12*HOUR).sort((a,b)=>b.time-a.time)[0]
   if(!row)throw Error('stale')
   const {time,n}=row
   return {total:1,choices:n<4?[]:[{src,cat:'orbit',k:'magnet',key:'field-'+time,at:time,p:n>=5?89:74,label:'地磁比平常活跃'}]}
 }
 if(/<!DOCTYPE|<!ENTITY/iu.test(text.slice(0, Math.max(0,text.indexOf('<item'))))||/<!ENTITY\s/iu.test(text))throw Error('untrusted')
 const list=text.split(/<item(?:\s[^>]{0,450})?>/iu).slice(1,51)
 if(!list.length)throw Error('unreadable')
 const choices=[],memo=new Set()
 let stamped=0
 for(let chunk of list){
  const end=chunk.indexOf('</item>')
  if(end<0)continue
  chunk=chunk.slice(0,Math.min(end,8192))
  const date=chunk.match(/<(?:pubDate|dc:date)>([^<]{5,70})</iu)?.[1]
  const time=Date.parse(date)
  if(!Number.isFinite(time)||time>at+15*MIN||at-time>(['smith','art','esa'].includes(src)?7:4)*DAY)continue
  stamped++
  const title=chunk.match(/<title(?:\s[^>]{0,300})?>([\s\S]{1,820}?)<\/title>/iu)?.[1]
  if(!title)continue
  const q=refraction(decode(title),src,time)
  if(!q||memo.has(q.key))continue
  q.p+=Math.max(0,Math.round(8-(at-time)/(12*HOUR)))
  choices.push(q);memo.add(q.key)
 }
 return {total:list.length,choices:choices.sort((a,b)=>b.p-a.p||b.at-a.at).slice(0,9),stale:stamped===0}
}
export async function download(src,read,now,signal){
 check(Object.hasOwn(outlets,src),'没有这个来源。')
 const maxBytes=channel(src)?.maxBytes??1500000
 const r=await read(outlets[src],{signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',headers:{accept:'application/rss+xml, application/xml, application/json, text/xml, */*'}})
 if(!r.ok||!r.body||Number(r.headers.get('content-length')||0)>maxBytes)throw Error('unavailable')
 const pieces=[];let bytes=0
 for await(const data of r.body){
    bytes+=data.byteLength
    if(bytes>maxBytes||signal.aborted)throw Error('large')
    pieces.push(data)
 }
 return readFeed(src,Buffer.concat(pieces).toString('utf8'),now)
}
export class Dispatch {
 constructor({read=globalThis.fetch,now=Date.now,apply,timeout=13500}){
  this.read=read;this.now=now;this.apply=apply;this.timeout=timeout
  this.batch=0;this.results={};this.keys=[];this.busy=false;this.running=null
 }
 status(){return {keys:this.keys.slice(),results:structuredClone(this.results),busy:this.busy}}
 use(keys){
  check(Array.isArray(keys)&&keys.length<=Object.keys(outlets).length&&keys.every(k=>typeof k==='string'&&Object.hasOwn(outlets,k)),'无效来源。')
  this.batch++;this.running?.abort();this.busy=false
  this.keys=[...new Set(keys)]
  this.results=Object.fromEntries(this.keys.map(k=>[k,this.results[k]||{next:0}]))
 }
 async poll(){
  const at=this.now(),current=this.batch
  const keys=this.keys.filter(k=>this.results[k].next<=at)
  if(this.busy||!keys.length)return
  this.busy=true
  const run=this.running=new AbortController()
  const items={}
  try{
   const queue=keys.slice()
   const work=async()=>{
    while(queue.length&&this.batch===current){
      const k=queue.shift()
      try{
       items[k]=await download(k,this.read,at,AbortSignal.any([run.signal,AbortSignal.timeout(this.timeout)]))
      }catch{items[k]=null}
    }
   }
   await Promise.all([work(),work(),work()])
   if(this.batch!==current)return
   const offerings=[]
   // Use source order rather than network completion order.
   for(const k of keys){
     const got=items[k]
     this.results[k]={at,next:at+(got?(channel(k)?.interval??(k==='field'?3:5))*HOUR:75*MIN),total:got?.total??0,approved:got?.choices.length??0,ok:!!got,stale:!!got?.stale}
     if(got)offerings.push(...got.choices)
   }
   if(offerings.length)this.apply(offerings,at)
  }finally{if(current===this.batch){this.busy=false;this.running=null}}
 }
}
