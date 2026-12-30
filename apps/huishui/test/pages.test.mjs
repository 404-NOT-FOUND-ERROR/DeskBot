import { test } from 'node:test'
import assert from 'node:assert/strict'
import {App,defs} from '../src/app.mjs'
import {Store} from '../src/store.mjs'
import {desk,header,labbar} from '../web/desk.js'
import {world} from '../web/world.js'
import {lab} from '../web/lab.js'
import {popup} from '../web/dialogs.js'
import {closet} from '../web/closet.js'
import {readFileSync} from 'node:fs'
export const catalog=JSON.parse(readFileSync(new URL('../web/models/catalog.json',import.meta.url)))
test('渲染日常、实验副本和移动端共用的四个入口',()=>{
 const a=new App({store:new Store(':memory:')})
 for(const slot of ['live','lab']){
   const u={...a.run(slot),lab:slot==='lab',page:'desk',kind:'focus',minutes:{focus:25},tab:'tasks',worldTab:'events',defs,catalog,model:'beacon-cloud',paint:'original',view:'mesh'}
   for(const plates of ['local','incomplete','absent']){
     const [,guide]=popup({...u,defs:{...defs,media:{previews:'webp',plates}}},'guide',u.model)
     assert.match(guide,/explode\.webp/)
     assert.equal(guide.includes('A1mini.zip'),plates==='local')
     assert.equal(guide.includes('fit.zip'),plates==='local')
   }
   assert.match(header(u),/#world/)
   assert.equal(labbar(u).includes('实验副本'),u.lab)
   for(const [key,view] of Object.entries({desk,world,closet,lab})){
     u.page=key
     const out=view(u)
     assert(out.length>500,key)
     assert.doesNotMatch(out,/undefined|NaN|#\{|`/)
   }
 }
 a.close()
})
