import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {inflateSync} from 'node:zlib'
import {modelIds,defs} from '../src/app.mjs'
import {wardrobeMedia} from '../src/plates.mjs'
const file=path=>new URL('../'+path,import.meta.url)
const read=path=>readFileSync(file(path))
const json=path=>JSON.parse(read(path))
const sha=buffer=>createHash('sha256').update(buffer).digest('hex')
const catalog=json('web/models/catalog.json')
const report=json('reports/manufacturing.json')
const media=wardrobeMedia(modelIds)
test('没有试片或缺少分盘时，不开放整套试印下载',()=>{
  assert.equal(wardrobeMedia(modelIds,()=>false).plates,'absent')
  assert.equal(wardrobeMedia(modelIds,p=>p!=='fit.zip').plates,'incomplete')
  assert.equal(wardrobeMedia(modelIds,p=>p!=='peach-cloud/A1mini.zip').plates,'incomplete')
  assert.equal(wardrobeMedia(modelIds,()=>true).plates,'local')
})
test('装配视图与磁铁对应同一套内核，制造包完整时逐一验散列，公开版逐一核对缺席',()=>{
  const local=existsSync(file('web/models/fit.zip'))
  assert.equal(media.plates,local?'local':'absent')
  const sorted=a=>[...a].sort()
  const keys=catalog.models.map(m=>m.id)
  assert.deepEqual(sorted(keys),sorted(modelIds))
  assert.equal(report.sets,12)
  assert.equal(new Set(catalog.models.map(x=>x.core)).size,1)
  assert.equal(new Set(catalog.models.map(x=>JSON.stringify(x.holes))).size,12)
  let plates=0
  for(const m of catalog.models){
    const checked=report.checked.find(q=>q.id===m.id)
    const prefix='web/models/'+m.id+'/'
    assert.match(m.package_sha256,/^[a-f0-9]{64}$/)
    if(local)assert.equal(sha(read(prefix+'A1mini.zip')),m.package_sha256)
    else assert(!existsSync(file(prefix+'A1mini.zip')))
    assert.equal(checked.sha,m.package_sha256)
    assert(m.holes.length>=1&&m.holes.length<=2)
    assert(m.holes.every(p=>p.length===2&&p.every(Number.isFinite)))
    assert.equal(checked.physicalTest,false);assert(checked.modelVerified)
    assert(m.max_plate_error_mm<.001)
    plates+=m.plate_count
    assert(m.machine.includes('A1 mini'))
    assert(defs.expressionProfiles[m.head].light)
    assert(m.pieces.every(p=>catalog.packets[p.packet]))
    for(const view of ['cover','hero','clay','explode','side','back','interior']){
      assert(statSync(file(prefix+view+'.'+media.previews)).size>1000)
    }
  }
  assert.equal(plates,36)
  assert.match(report.calibration.digest,/^[a-f0-9]{64}$/)
  if(local)assert.equal(sha(read('web/models/fit.zip')),report.calibration.digest)
  assert.equal(report.calibration.files.length,2)
})
test('全部显示网格可解压，顶点、法线、颜色和三角面索引范围正确',()=>{
  const references=new Set([...catalog.common,...catalog.models.flatMap(m=>m.pieces)].map(x=>x.packet))
  assert.equal(Object.keys(catalog.packets).length,report.meshes)
  for(const [k,p] of Object.entries(catalog.packets)){
    assert(references.has(k))
    const bits=read('web/mesh/'+k+'.bin')
    assert.equal(sha(bits),p.sha)
    const raw=inflateSync(bits)
    const n=raw.readUInt32LE(0),f=raw.readUInt32LE(4)
    assert(n===p.n&&f===p.f&&n>0&&f>0)
    assert.equal(raw.length,8+n*(p.rgb?21:18)+f*12)
    for(let i=8;i<8+n*12;i+=4)if(!Number.isFinite(raw.readFloatLE(i)))assert.fail(k+' invalid vertex')
    for(let i=8+n*12;i<8+(n+f)*12;i+=4)if(raw.readUInt32LE(i)>=n)assert.fail(k+' invalid face')
  }
})
