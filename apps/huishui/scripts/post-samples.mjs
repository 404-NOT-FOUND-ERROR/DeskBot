// Five independent engine runs from the same morning. The player only ever
// receives the closed labels and route records, never a title or RSS text.
import {mkdirSync,writeFileSync} from 'node:fs'
import {sceneFacts} from '../src/town/service.mjs'
import {oneDay,queues} from './daybook.mjs'
import assert from 'node:assert/strict'

const out=new URL('../web/art/shorebook/',import.meta.url)
mkdirSync(out,{recursive:true})
const index={}
for(const key of queues){
  const {w,receipt}=oneDay(key)
  const t=sceneFacts(w)
  for(const k of ['recent','highlights','memories','diary','explain'])delete t[k]
  const json=JSON.stringify(t)
  assert.ok(!json.includes('http://')&&!json.includes('https://'))
  index[key]=receipt
  writeFileSync(new URL('post-'+key+'.json',out),json+'\n')
  console.log(key,receipt.out,'outside,',receipt.people,'people,',receipt.shared,'passes,',json.length)
}
writeFileSync(new URL('post.json',out),JSON.stringify(index)+'\n')
