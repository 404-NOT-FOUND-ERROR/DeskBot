// Inspect every travelling stage, raw find and moving miniature, including
// combinations that are rare in the actual saved stories.
import {parkKit} from './park-kit.mjs'
import {surfaceCheck} from './surface-check.mjs'
import {objects,skies} from '../web/port/omens.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {catalog} from '../src/town/catalog.mjs'
import {windowStory} from '../web/port/windowstory.js'
import {thumbnails} from '../web/port/sketchpad.js'
import {handmarks} from '../web/port/handmarks.js'
const {THREE:T}=await parkKit()
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
const {theatre}=await import('../web/port/cove.js')
const scene=new T.Scene(),detector=surfaceCheck(T)
const steps=+(process.argv[2]||60)
const filter=process.argv[3]&&new RegExp(process.argv[3])
const prop=root=>({root,feet:[],arms:[]})
const record={scenes:0,frames:0,tests:0,issues:0,details:[],touches:[],limits:[Infinity,-Infinity,Infinity,-Infinity],trips:0}
function bounds(g){
  const box=new T.Box3()
  g.updateWorldMatrix(true,true)
  const a=new T.Vector3()
  g.traverse(v=>{
    if(!v.isMesh||v.material.transparent||!v.visible)return
    const p=v.geometry.attributes.position
    for(let k=0;k<p.count;k++)box.expandByPoint(a.fromBufferAttribute(p,k).applyMatrix4(v.matrixWorld))
  })
  return box
}
function check(key,page,m,n){
  if(filter&&!filter.test(key))return
  if(record.scenes%25===0)console.error('Testing',key,record.scenes,record.frames,record.issues)
  const box=theatre(scene,page,m),item=prop(box.item),body=prop(box.scenery)
  record.scenes++
  const fails=new Set()
  let low=99,high=-99
  for(let i=0;i<=n;i++){
    record.frames++
    box.spin(i/n*7.27)
    detector.frame()
    const b=bounds(box.item)
    assert.ok(Number.isFinite(b.min.y))
    for(const actor of box.cast)for(const shoe of actor.feet){
      const y=bounds(shoe).min.y-.126
      if(y<-.001||y>.012)record.trips++
    }
    const gap=b.min.y-box.deck
    low=Math.min(gap,low);high=Math.max(gap,high)
    const pair=(a,b,label)=>{
      record.tests++
      const q=detector.pair(a,b)
      if(!q)return
      record.issues++
      if(fails.has(label))return
      if(record.details.length<200)record.details.push([key,label,q.a,q.b,i,q.point.map(x=>+x.toFixed(4))])
      fails.add(label)
    }
    // Item/support contact is checked by gap; back wall by actual geometry.
    pair(item,body,'set')
    for(const actor of box.cast){
      pair(actor,item,'prop')
      pair(actor,body,'mill')
    }
    if(box.cast.length===2)pair(box.cast[0],box.cast[1],'friends')
  }
  const a=record.limits
  a[0]=Math.min(a[0],low);a[1]=Math.max(a[1],low)
  a[2]=Math.min(a[2],high);a[3]=Math.max(a[3],high)
  if(low<-.003||low>.026||high-low>.03)record.touches.push([key,+low.toFixed(4),+high.toFixed(4)])
  box.dispose()
  assert.equal(scene.children.length,0)
}
const rows=JSON.parse(readFileSync(new URL('../web/art/shorebook/firstprints.json',import.meta.url)))
for(const l of rows)for(const path of l.paths){
  const story=windowStory(path,catalog)
  for(const p of story.pages)check(l.key+'-'+path.note.k+'-'+p.stage,p,path.note,steps)
}
const long=windowStory(JSON.parse(readFileSync(new URL('../web/art/shorebook/longstory.json',import.meta.url))),catalog)
for(const [i,p] of long.pages.entries())check('summer-'+i+'-'+p.stage,p,p.basis||long.note,steps)
for(const via of Object.keys(skies))check(via,{stage:'arrival',look:'moon',cast:[]},{via,k:'snow',field:'sky'},steps)
for(const [i,t] of Object.values(objects).entries()){
  const {k,field}=t
  for(const done of [false,true])check(k+'-'+Number(done),{stage:done?'meet':'pass',cast:[0,1+i%11],item:k,look:'moon',done},{k,field},Math.ceil(steps*.4))
}
for(const g of Object.values(catalog.recipes)){
  const k=Object.keys(handmarks).find(k=>handmarks[k].key===g.id)||'sun'
  check(g.id,{stage:'try',cast:[0],product:g.id,look:catalog.vocations[g.field].look},{k,field:g.field},Math.ceil(steps*.5))
}
// A personal find doesn't require a second character. Its plinth is
// taller, so also exercise the wide, high set of each travelling prop.
for(const [i,t] of Object.values(objects).entries()){
  check('solo-'+t.k,{stage:'pass',cast:[0],item:t.k,look:'moon',done:false},{k:t.k,field:t.field},Math.ceil(steps*.25))
}
assert.deepEqual([...thumbnails].sort(),Object.keys(catalog.recipes).sort())
function still(label,action,look,cast,field='sky',sketch=null){
  check('clock-'+label,{stage:'diary',action,cast,look,sketch,dial:851},{field},Math.ceil(steps*.58))
}
for(const g of Object.values(catalog.recipes))
  still('sketch-'+g.id,'start',catalog.vocations[g.field].look,[0],g.field,g.id)
for(const a of ['sleep','wait','eat','depart','sell','buy','study','work','help','rest']){
  for(const look of Object.keys(catalog.looks))still(a+'-'+look,a,look,[0])
}
for(let n=1;n<catalog.cast.length;n++)still('friend-'+n,'repair','moon',[0,n])
// Test all twelve sellers independently of who actually accepted. Tall
// ears, horns and the brass antenna must not hit the edge of the awning.
for(let n=1;n<catalog.cast.length;n++){
  for(const [look,v] of Object.entries(catalog.looks)){
    const field=v.field||'maker',k=Object.keys(handmarks).find(k=>catalog.recipes[handmarks[k].key].field===field)
    const m={k,field}
    const set=Object.values(catalog.recipes).filter(g=>g.field===field)
    const product=n%6?set[(n-1)%set.length].id:null
    const people=[0,n]
    const page={stage:'market',look,cast:people,awning:true,product,dressed:look!=='moon'}
    check('market-'+n+'-'+look,page,m,Math.ceil(steps*.65))
    if(n===2){
      check('noticed-'+look,{...page,stage:'noticed',awning:false},m,steps)
      check('market-shut-'+look,{...page,cast:[0],awning:false,shut:true},m,steps)
    }
  }
}
for(const [index,field] of ['sky','maker','baker','botany'].entries()){
  const who=[5,8,1,3][index]
  const a={id:202,k:'rain',field:'botany',who}
  const b={id:487,k:'sun',field,who}
  for(const look of Object.keys(catalog.looks)){
    const page={stage:'fold',duo:{a,b,field,who},cast:[0,who],look}
    check('fold-'+field+'-'+look,page,b,steps)
  }
}
for(const k of Object.keys(catalog.recipes)){
  const field=catalog.recipes[k].field,i=Object.keys(catalog.recipes).indexOf(k)
  const m={id:22,k:k==='loaf'?'harvest':'together',field,key:k}
  const parcel={a:{id:6,k:'waning',field:'maker'},b:m}
  const look=Object.keys(catalog.looks)[i%Object.keys(catalog.looks).length]
  check('parcel-'+k,{stage:'parcel',parcel,cast:[0,1+i%11],product:k,look},m,Math.ceil(.45*steps))
  if(catalog.recipes[k].food)check('plate-'+k,{stage:'taste',cast:[1+i%11],product:k,sample:true,look},m,Math.ceil(.3*steps))
}
console.log(JSON.stringify(record))
assert.equal(record.issues,0)
assert.equal(record.touches.length,0)
assert.equal(record.trips,0)
