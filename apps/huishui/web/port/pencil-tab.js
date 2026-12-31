// A single reading tab per town, in this browser. Only IDs and a reading
// position are retained. Another person's private progress is never news.
import {lastWord,pagesOf} from './pencil.js'
const key='huishui.pencil.tab.1'
let fallback=[]
function read(){
  try{
    const items=JSON.parse(localStorage.getItem(key)||'[]')
    return Array.isArray(items)?items.filter(r=>r&&typeof r.run==='string'):fallback
  }catch{return fallback}
}
function save(run,mark){
  fallback=read().filter(r=>r.run!==run).slice(-9)
  if(mark)fallback.push(mark)
  try{localStorage.setItem(key,JSON.stringify(fallback))}catch{return false}
  return true
}
export function tabFor(w,run,all){
  const mark=read().find(t=>t.run===run)
  if(!mark||mark.tick>w.tick||mark.seen>w.eid)return
  const page=(all||pagesOf(w)).find(p=>p.id===mark.id&&p.tick===mark.started)
  if(!page)return
  const at=lastWord(page)
  return {page,at,fresh:at.id>mark.seen}
}
export function bindTab(w,run,n){
  return save(run,n?{run,id:n.id,started:n.tick,tick:w.tick,seen:lastWord(n).id}:null)
}
export function seeTab(w,run,n){
  const tab=tabFor(w,run,[n])
  if(tab?.fresh)bindTab(w,run,n)
  return !!tab
}
export function tabTitle(n,defs){
  const name=defs.recipes[n.key].name
  if(n.back)return defs.cast[n.show.who].name+'说起了'+name
  if(n.redone&&lastWord(n).id===n.redone.id)return '又试了一回'+name
  if(n.show)return '给'+defs.cast[n.show.who].name+'看了修改稿'
  if(n.gift)return '把'+name+'送给了'+defs.cast[n.gift.who].name
  return name+'的草稿'
}
