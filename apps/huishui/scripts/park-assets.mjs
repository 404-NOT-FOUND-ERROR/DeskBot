// node scripts/park-assets.mjs <new folder>
// No browser, dependency download, database, network, credentials or GL context.
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {rehearse} from '../src/town/station.mjs'
import {festivalLights} from '../web/port/halos.js'
import {districtSet} from './exhibit/districts.mjs'
import {parkKit} from './park-kit.mjs'
import {selection,readings,categories} from './exhibit/selection.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const version=JSON.parse(read('../package.json')).version
const out=resolve(process.argv[2]||'dist/Huishui-'+version+'-models')
if(existsSync(out))throw Error('选择一个新的输出目录，以免覆盖旧的版本。')
const streets=await districtSet()
const {assemble,packAsset,storybox,recipe,finishes,souvenir}=await parkKit()
const {collection}=await import('./exhibit/collection.mjs')
const files={},entries=[],base={}
const write=(name,body)=>{
  if(Object.hasOwn(files,name))throw Error('Duplicate '+name)
  writeFileSync(join(out,name),body,{flag:'wx'})
  files[name]=createHash('sha256').update(body).digest('hex')
}
const pretty=obj=>JSON.stringify(obj,null,2)+'\n'
const add=(item,config,asset,file,archive={entries,base,folder:''})=>{
  try{
    const {family,title,detail,partner,label}=item
    const bytes=Buffer.from(packAsset(asset))
    const meta=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))).scenes[0].extras.recipe
    const id=item.id??String(archive.entries.length+1).padStart(2,'0')
    const stem=family+'/'+id+'-'+file
    archive.entries.push({id,file:stem,category:family,name:title||meta.name,detail,config,meta,partner,label,frame:family==='district'||family==='growth'?asset.frame.map(p=>p.map(n=>+n.toFixed(3))):undefined,bytes:bytes.length})
    archive.base[id]=bytes.toString('base64')
    write(archive.folder+stem+'.glb',bytes)
    write(archive.folder+stem+'.json',pretty(config))
  }finally{asset.dispose()}
}
mkdirSync(out,{recursive:true})
for(const key of Object.keys(categories))mkdirSync(join(out,key))
for(const family of Object.keys(categories)){
  for(const item of selection.filter(x=>x.family===family)){
    const cfg=recipe(item.config)
    add(item,cfg,assemble(cfg),[cfg.kind,cfg.biome,cfg.variation].join('-'))
  }
}
for(const sample of readings){
  const v=rehearse(sample)
  if(!v.result)throw Error('Expected a finished rehearsal')
  const names=v.route.filter(m=>m.kind==='kept'||m.kind==='shared').map(m=>m.name)
  const arrival=v.messenger==='小船捎来'?'小船靠了岸，留下「'+v.item+'」。':
    v.messenger==='云鲸投信'?'云鲸路过，把「'+v.item+'」放进了信箱。':'这趟「'+v.messenger+'」带来「'+v.item+'」。'
  const detail=arrival+names[0]+'先捡到，'+(names.length>1?'再交给'+names[1]+'，':'')+'最后做成了「'+v.result+'」。'
  add({family:'play',title:sample.title,detail},v,storybox(v),'play-'+v.scenario)
}
write('play/quiet.json',pretty(rehearse({scenario:'quiet',seed:'海盐汽水'})))
const license=read('../web/vendor/THREE-LICENSE.txt')
write('THREE-LICENSE.txt',license)
const inline=src=>src.replace(/<\/script/gi,'<\\/script')
function buildPage(name,archive,labels){
 const data={version,categories:labels,finishes,entries:archive.entries}
 write(archive.folder+'catalog.json',pretty(data))
 const encoded=JSON.stringify({data,base:archive.base}).replaceAll('<','\\u003c')
 const html=read('./exhibit/layout.html')
 .replaceAll('街景模型馆',name)
 .replace('/*SKIN*/',()=>read('./exhibit/skin.css'))
 .replace('/*ENGINE*/',()=>inline('/*\n'+license+'\n*/\n'+read('../web/vendor/three.min.js')))
 .replace('/*VIEWER*/',()=>inline(festivalLights.toString()+'\n'+read('./exhibit/viewer.js').replace('/*GLB*/',()=>read('./exhibit/glb.js').trim())))
 .replace('/*CONTENT*/',()=>encoded)
 write(archive.folder+name+'.html',html)
 const items=archive.entries
 return {models:items.length,loops:items.filter(m=>m.meta.duration).length,bytes:items.reduce((n,e)=>n+e.bytes,0),html:Buffer.byteLength(html)}
}
const town=buildPage('街景模型馆',{entries,base,folder:''},categories)
const sets=collection()
const parts={entries:[],base:{},folder:'来物馆/'}
for(const part of Object.keys(sets.categories))mkdirSync(join(out,parts.folder,part),{recursive:true})
for(const item of sets.entries){
  const {part,key}=item.config
  add({...item,family:part},item.config,souvenir(part,key),part+'-'+key,parts)
}
const props=buildPage('来物与作品馆',parts,sets.categories)
const maps={entries:[],base:{},folder:'街区馆/'}
for(const family of Object.keys(streets.categories))mkdirSync(join(out,maps.folder,family),{recursive:true})
for(const item of streets.entries)add(item,item.config,item.create(),item.file,maps)
const districts=buildPage('新岸沙盘馆',maps,streets.categories)
write('先读我.txt',[
  '洄水镇　/　街景模型馆　'+version,
  '',
  '双击「街景模型馆.html」即可离线查看 '+entries.length+' 个模型。也可以把这一个网页单独带走。',
  '打开「来物馆」文件夹，双击「来物与作品馆.html」探索 '+props.models+' 件单独的原物、作品和信使。两个展馆都可以单独带走。',
  '打开「街区馆」里的「新岸沙盘馆.html」，查看 7 个建成的街区和用 3 颗种子生长出的蜜栗埠。生长片段在本馆中只播放一次。',
  '街区 GLB 在节点名称中保留地块编号。旁边的 JSON 可在小镇按 Y，进入街区沙盘后读入。不会影响当前地图。第三方播放器可能默认循环。',
  '来物与作品馆按 Tab 可以找到对照按钮，或按 T，切换同一物件的前后两种形态。信使会带你去看它能送达的一件原物。',
  '拖动模型旋转，滚轮缩放，方向键切换，空格暂停，Home 恢复视角。小剧场可以停在任何一幕。',
  '在目录中找到对应编号的 GLB，直接导入支持 glTF 2.0 的三维软件。Y 朝上，正面朝 +Z。静态件没有动画。',
  '这些是数字场景资产。尺寸为镇内的世界单位，未做制造壁厚、机械配合或打印检查。',
  '',
  '街屋与桥梁等构件旁的同名 JSON 是配方，在本机洄水镇按 Y，打开「看模型」后选择「读入配方」。',
  '小剧场旁的 JSON 是演练记录，在「海天观测室」选择「读入重演」。观测值为模拟样本，不会改变正在生活的小镇。',
  '来物馆中 JSON 记录道具类别和键名。使用随项目附送的 parkKit，调用 souvenir(part,key) 可重建单件，供程序复用。',
  'play/quiet.json 是反例。单次峰值被过滤，没有信物和对应影片。',
  'catalog.json 含作品题名、尺寸、动画长度、参数和分幕表。SHA256SUMS.txt 用于校验文件。',
  '模型由洄水镇生成。离线网页内的 three.js 许可见 THREE-LICENSE.txt。'
].join('\r\n')+'\r\n')
write('SHA256SUMS.txt',Object.entries(files).map(([f,h])=>h+'  '+f).join('\n')+'\n')
console.log(JSON.stringify({out,town,props,districts,files:Object.keys(files).length}))
