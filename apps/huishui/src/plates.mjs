// The public source distribution includes the measured previews. A complete
// calibration and plate set can be installed locally, in the same layout.
import {statSync} from 'node:fs'
const here=new URL('../web/models/',import.meta.url)
const present=f=>statSync(new URL(f,here),{throwIfNoEntry:false})?.isFile()===true
export function wardrobeMedia(ids,has=present){
  const zipped=['fit.zip',...ids.map(id=>id+'/A1mini.zip')]
  const n=zipped.filter(f=>has(f)).length
  return {
    previews:ids.every(id=>has(id+'/cover.png'))?'png':'webp',
    plates:n===zipped.length?'local':n?'incomplete':'absent'
  }
}
