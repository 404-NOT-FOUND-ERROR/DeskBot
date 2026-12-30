// Closed, anonymised motifs from a single editorial rehearsal, 2026-12-29.
// The real filter yielded 27 candidates across six channels. Compare
// identical input times, ranking assumptions and town seeds. No feed access.
import {sources} from '../web/port/omens.js'
import {inspectInputs} from './observe-public.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export const at=Date.parse('2026-12-29T14:00:00+08:00')
const groups={
  china:'music book art art return music truce music book',
  sports:'relay contest relay relay return relay contest contest relay',
  nasa:'discover discover discover discover comet discover',
  esa:'voyage',un:'share',wave:'swell'
}
export const sample=Object.entries(groups).flatMap(([src,list])=>list.split(' ').map((k,n)=>({
  k,src,cat:k==='truce'?'civic':sources[src][1],at:at-n*600000,p:src==='wave'?82:74,key:src+'-town-'+n,label:'远地见闻'
})))
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log(JSON.stringify(inspectInputs(sample,at)))
}
