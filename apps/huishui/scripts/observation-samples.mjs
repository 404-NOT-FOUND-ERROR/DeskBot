// node scripts/observation-samples.mjs [new-collection.html]
// Every row is a fresh simulation. Reuse only byte-identical GLB fragments.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {rehearse,trials} from '../src/town/station.mjs'
import {places} from '../src/town/catalog.mjs'
import {parkKit} from './park-kit.mjs'
import assert from 'node:assert/strict'
const dest=process.argv[2]
if(dest&&(!/\.html$/i.test(dest)||existsSync(dest)))throw Error('请指定一个新的 .html 文件。')
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const out={rows:[],parts:[],clips:[],places:Object.fromEntries(Object.entries(places).map(([k,v])=>[k,v.name]))}
const stats={},ids=new Map(),films=new Map()
const hash=b=>createHash('sha256').update(b).digest('hex')
const {storybox,packAsset}=dest?await parkKit():{}
let bytes=0
function part(b){
  const key=hash(b)
  if(!ids.has(key))ids.set(key,out.parts.push(b.toString('base64'))-1)
  return ids.get(key)
}
function store(v){
  const a=storybox(v)
  try{
    const b=Buffer.from(packAsset(a))
    bytes+=b.length
    const key=hash(b)
    if(films.has(key))return films.get(key)
    const start=28+b.readUInt32LE(12)
    const doc=JSON.parse(b.toString('utf8',20,start-8))
    const cuts=[0,...doc.bufferViews.map(q=>start+(q.byteOffset||0)),b.length]
    const pieces=cuts.slice(1).map((u,i)=>part(b.subarray(cuts[i],u)))
    assert(Buffer.concat(pieces.map(i=>Buffer.from(out.parts[i],'base64'))).equals(b))
    const id=out.clips.push({pieces,size:b.length,key,marks:a.marks,duration:a.duration})-1
    films.set(key,id)
    return id
  }finally{a.dispose()}
}
for(let i=0;i<60;i++)for(const scenario of Object.keys(trials)){
  const seed=['晴梨与风铃','海盐汽水','星屑落在钟楼'][i]||'风来'+i
  const row=rehearse({seed,scenario})
  const s=stats[scenario]??={count:0,made:0,shared:0,filtered:0}
  s.count++
  if(row.outcome==='made')s.made++
  if(row.outcome==='filtered')s.filtered++
  if(row.route.some(p=>p.kind==='shared'))s.shared++
  out.rows.push({v:row,id:dest&&row.item?store(row):null})
}
console.log(JSON.stringify(stats))
if(dest){
  const engine='/*\n'+read('../web/vendor/THREE-LICENSE.txt')+'\n*/\n'+read('../web/vendor/three.min.js')
  const viewer=read('./exhibit/projection.js').replace('/*GLB*/',()=>read('./exhibit/glb.js').trim())
  const html=read('./exhibit/projection.html')
    .replace('/*THEME*/',()=>read('./exhibit/projection.css'))
    .replace('/*ENGINE*/',()=>engine.replace(/<\/script/gi,'<\\/script'))
    .replace('/*VIEWER*/',()=>viewer.replace(/<\/script/gi,'<\\/script'))
    .replace('/*CONTENT*/',()=>JSON.stringify(out).replaceAll('<','\\u003c'))
  writeFileSync(dest,html,{flag:'wx'})
  console.log(JSON.stringify({rows:out.rows.length,models:films.size,parts:ids.size,bytes,packed:Buffer.byteLength(html)}))
}
