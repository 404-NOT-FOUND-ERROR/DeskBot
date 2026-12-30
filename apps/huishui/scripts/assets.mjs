import { readFileSync as read,copyFileSync as cp,mkdirSync,writeFileSync as write } from 'node:fs'
import { inflateSync,inflateRawSync,crc32,deflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { modelIds } from '../src/app.mjs'
import { presets } from '../src/worlds.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const source=resolve(process.argv[2]??resolve(root,'../S17-OrbitForms'))
const src=p=>resolve(source,p),dst=p=>resolve(root,p)
const json=p=>JSON.parse(read(src(p)))
const put=(p,v)=>write(dst(p),JSON.stringify(v,null,2)+'\n')
const hash=v=>createHash('sha256').update(v).digest('hex')
const release=json('out/release.json'),geo=json('build/web-geometry.json')
for(const x of ['web/models','web/mesh','web/vendor','reports','profiles'])mkdirSync(dst(x),{recursive:true})
for(const [key,p] of Object.entries(presets))put('profiles/'+key+'.json',p)
for(const file of ['three.min.js','THREE-LICENSE.txt'])cp(src('web/vendor/'+file),dst('web/vendor/'+file))
// Only consume already generated manufacturing geometry and original images.
// Parse the binary payload as data. Never import or evaluate scripts from another project.
function archive(bytes){
  const out=new Map(),end=bytes.lastIndexOf(Buffer.from([80,75,5,6]))
  assert(end>=0)
  let pos=bytes.readUInt32LE(end+16)
  for(let i=0;i<bytes.readUInt16LE(end+10);i++){
    assert.equal(bytes.readUInt32LE(pos),0x02014b50)
    const local=bytes.readUInt32LE(pos+42)
    const offset=local+30+bytes.readUInt16LE(local+26)+bytes.readUInt16LE(local+28)
    const n=bytes.readUInt16LE(pos+28),name=bytes.toString('utf8',pos+46,pos+46+n)
    const method=bytes.readUInt16LE(pos+10)
    let data=bytes.subarray(offset,offset+bytes.readUInt32LE(pos+20))
    if(method===8)data=inflateRawSync(data)
    else assert.equal(method,0)
    assert.equal(data.length,bytes.readUInt32LE(pos+24))
    assert.equal(crc32(data),bytes.readUInt32LE(pos+16))
    assert(!out.has(name)&&!name.includes('..'))
    out.set(name,data)
    pos+=46+n+bytes.readUInt16LE(pos+30)+bytes.readUInt16LE(pos+32)
  }
  return out
}
const catalog={common:geo.common.filter(m=>['front','rear','base','glass','lid'].includes(m.id)),frame:geo.frame,models:[],packets:{}}
const audit=[]
for(const id of modelIds){
  const folder='build/'+id+'/'
  const zip=read(src('out/'+id+'-A1mini.zip')),sha=hash(zip)
  const metrics=release.cases[id]
  assert.equal(sha,metrics.package_sha256,id+' archive digest')
  const entries=archive(zip)
  const get=p=>JSON.parse(entries.get('audit/'+p+'.json'))
  const m=get('manifest'),s=get('slice'),plate=get('plate-match')
  assert(m.geometry_validated&&s.slice_ok&&plate.all_match&&!m.hardware_validated)
  assert.equal(m.id,id)
  for(const [part,h] of Object.entries(m.sha256)){
    assert.equal(hash(entries.get('stl/'+part+'.stl')),h,part+' STL')
  }
  for(const plate of s.projects)assert.equal(hash(entries.get('plates/'+plate.project)),plate.sha256,plate.project)
  const data={id,title:m.title,head:m.head,body:m.body,core:m.core,mm:m.dimensions_mm,
    holes:m.identity.layout.points,mount:m.identity.layout.mount,validated:m.hardware_validated,
    machine:s.printer.machine,filament:s.printer.filament,grams:s.total_grams,seconds:s.total_seconds,
    ...metrics,pieces:geo.cases[id].filter(x=>x.type!=='screen')}
  mkdirSync(dst('web/models/'+id),{recursive:true})
  for(const view of ['hero','clay','explode','interior','back','cover','side']){
    const file=view+'.png'
    const bytes=entries.get(file)||read(src(folder+file))
    write(dst('web/models/'+id+'/'+file),bytes)
  }
  write(dst('web/models/'+id+'/A1mini.zip'),zip)
  catalog.models.push(data)
  audit.push({id,sha,items:entries.size,triangulations:Object.keys(m.sha256).length,plates:s.projects.length,plateError:plate.max_vertex_error_mm,modelVerified:m.geometry_validated,physicalTest:false})
}
assert.equal(new Set(catalog.models.map(x=>x.core)).size,1)
const fit=read(src('out/S17-Fit-A1mini.zip')),fitEntries=archive(fit)
catalog.fit={digest:hash(fit),files:[...fitEntries.keys()].filter(k=>k.endsWith('.3mf'))}
write(dst('web/models/fit.zip'),fit)


// Bake the existing coating fields into an RGB vertex buffer for quick offline rendering.
// The manufacturing files are byte-for-byte copied. The shading is an approximation.
function color(bytes,paint,n){
  const result=Buffer.alloc(n*3),channels=Math.ceil(paint.sizes.reduce((a,b)=>a+b,0)/4)
  assert.equal(bytes.length,n*(16*channels+1))
  const masks=new Float32Array(bytes.buffer,bytes.byteOffset,n*channels*4)
  const rgb=s=>[1,3,5].map(i=>Math.pow(parseInt(s.slice(i,i+2),16)/255,2.2))
  const base=rgb(paint.base),colors=paint.stops.map(rgb)
  for(let i=0;i<n;i++){
    let k=0
    const pixel=base.slice()
    for(let j=0;j<paint.sizes.length;j++){
      let x=Infinity
      for(let q=0;q<paint.sizes[j];q++){
        x=Math.min(x,masks[(k>>2)*4*n+i*4+(k%4)])
        k++
      }
      let f=Math.min(1,Math.max(0,.5+x*.5/paint.widths[j]))
      f=f*f*(3-2*f)
      for(let c=0;c<3;c++)pixel[c]+=(colors[j][c]-pixel[c])*f
    }
    for(let c=0;c<3;c++)result[i*3+c]=Math.round(pixel[c]*bytes[n*channels*16+i])
  }
  return result
}
for(const part of [...catalog.common,...catalog.models.flatMap(x=>x.pieces)]){
  const key=part.packet
  if(catalog.packets[key]){delete part.paint;continue}
  const text=read(src('web/mesh/'+key+'.js'),'utf8')
  const extract=word=>{
    const line=text.split('\n').find(t=>t.startsWith('window.ORB_'+word+'["'+key+'"]'))
    if(!line)return null
    const encoded=line.split('="')[1].split('"')[0]
    return inflateSync(Buffer.from(encoded,'base64'))
  }
  const b=extract('PACK'),metadata=geo.packets[key]
  const n=b.readUInt32LE(0),f=b.readUInt32LE(4)
  assert.equal(n,metadata.vertices);assert.equal(f,metadata.triangles)
  assert.equal(b.length,n*18+f*12+8)
  const faces=new Uint32Array(b.buffer,b.byteOffset+8+n*12,f*3)
  for(const v of faces)assert(v<n)
  const colors=part.paint?color(extract('COAT'),part.paint,n):null
  const packed=deflateSync(colors?Buffer.concat([b,colors]):b,{level:4})
  write(dst('web/mesh/'+key+'.bin'),packed)
  catalog.packets[key]={n,f,rgb:!!colors,sha:hash(packed)}
  delete part.paint
}
put('web/models/catalog.json',catalog)
const report={sets:audit.length,checked:audit,meshes:Object.keys(catalog.packets).length,calibration:catalog.fit,physicalTest:false}
put('reports/manufacturing.json',report)
console.log('S17',report.sets,'sets,',report.meshes,'packets;',report.calibration.files)
