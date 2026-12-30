import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {oneDay,queues} from '../scripts/daybook.mjs'
import {postRows,posts} from '../web/port/postday.js'
import {cast,places} from '../src/town/catalog.mjs'
const json=file=>JSON.parse(readFileSync(new URL('../web/art/shorebook/'+file+'.json',import.meta.url),'utf8'))
test('鲸背邮局的五种早晨可离线复算，只有桌边的话不占名额',()=>{
 const catalog=json('post')
 assert.deepEqual(queues,posts)
 for(const k of posts){
   const {w,receipt}=oneDay(k),saved=json('post-'+k)
   assert.deepEqual(catalog[k],receipt)
   assert.equal(receipt.out,k==='local'?2:+k)
   assert.equal(receipt.classified,k==='local'?0:19)
   const arrivals=w.tidings.recent
   assert.equal(arrivals.filter(q=>q.owner===0).length,1)
   assert.equal(arrivals.find(q=>q.owner===0).k,'hearth')
   assert.deepEqual(saved.tidings.recent,JSON.parse(JSON.stringify(arrivals)))
   const cut=postRows(saved,i=>cast[i].name,p=>places[p].name)
   assert.equal(cut.length,(receipt.out+1)*3+receipt.shared-receipt.missed)
   assert.equal(cut.filter(t=>t.kind==='gone').length,receipt.missed+receipt.shelved)
   assert.equal(receipt.missed,k==='10'?1:0)
   assert.equal(receipt.shelved,k==='6'?1:0)
   for(const [i,t] of cut.entries()){
      assert.ok(t.id>0&&(!i||t.id>cut[i-1].id))
      assert.doesNotMatch(t.title+' '+t.story,/\b(undefined|null|NaN)\b/)
      const d=arrivals.find(q=>q.id===t.delivery)
      assert.equal(t.id,d.route[t.index].id)
   }
   if(k==='6'){
      assert.equal(arrivals[0].carrier,'whale')
      assert.equal(arrivals[0].find.who,0)
      assert.equal(arrivals[0].work.who,4)
      assert.equal(arrivals.at(-1).k,'comet')
      assert.equal(arrivals.at(-1).work.day,1)
      assert.equal(arrivals[0].work.day,2)
      const stored=arrivals.find(d=>d.state==='gone')
      assert.equal(stored.k,'art');assert.equal(stored.find.who,5);assert.ok(!stored.work)
      assert.equal(stored.route.at(-1).day,4)
   }
 }
})
