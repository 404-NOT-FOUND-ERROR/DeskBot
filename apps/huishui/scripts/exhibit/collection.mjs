// A reversible index over the very same object keys used in the simulation.
// These labels describe possible outcomes. No receipt is invented.
import {objects,skies,placesByPort} from '../../web/port/omens.js'
import {families,propFormat} from '../../web/port/souvenirs.js'

const fields={maker:'工坊',baker:'厨房',sky:'观星台',botany:'花房'}
const list=['frog',...Object.keys(objects).filter(k=>k!=='frog')]
const firstMail=k=>list.find(id=>objects[id].by.includes(k))
export function collection(){
  const entries=[]
  for(const part of Object.keys(families)){
    const mail=part==='courier',work=part==='work'
    for(const key of mail?Object.keys(skies):list){
      const item=objects[key]
      const label=mail?placesByPort[skies[key][2]]:fields[item.field]
      const detail=mail?skies[key][1]:item.text+(work?'它最初只是「'+item.item+'」。':'它可能会变成「'+item.work+'」。')
      const twin=mail?firstMail(key):key
      const target=work?'arrival':mail?'arrival':'work'
      const config={format:propFormat,part,key}
      entries.push({category:part,config,detail,label,twin,target})
    }
  }
  const get=(part,key)=>entries.find(x=>x.config.key===key&&x.category===part)
  for(const [i,e] of entries.entries())e.id=String(i+1).padStart(3,'0')
  for(const e of entries){
    const item=get(e.target,e.twin)
    if(item)e.partner=item.id
    delete e.twin
    delete e.target
  }
  return {entries,categories:families}
}
