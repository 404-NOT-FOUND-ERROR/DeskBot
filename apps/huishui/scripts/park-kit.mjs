// Load the exact townsfolk, materials and rigs without a page or a GPU.
// This build path has no canvas, network reader or database.
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

export async function parkKit(){
  if(!globalThis.window){
    globalThis.window={}
    vm.runInNewContext(readFileSync(new URL('../web/vendor/three.min.js', import.meta.url),'utf8'),window)
  }
  const [kit,layout,writer,stories,artifacts,pieces,reels]=await Promise.all(
    ['asset-kit','parcels','parcel-glb','storybox','tidecraft','souvenirs','storyrecord'].map(k=>import('../web/port/'+k+'.js'))
  )
  return {...kit,...layout,...writer,...stories,...artifacts,...pieces,...reels,THREE:window.THREE}
}
