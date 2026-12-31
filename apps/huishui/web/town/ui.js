import {dressed} from '../port/dresses.js'
import {I} from './icons.js'
export {I}
export const $=(sel,el=document)=>el.querySelector(sel)
export const $$=(sel,el=document)=>[...el.querySelectorAll(sel)]
const safe={'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}
export const e=s=>String(s??'').replace(/[&<>'"]/gu,c=>safe[c])
export const s={
  defs:null,data:null,w:null,slot:new URLSearchParams(location.search).get('slot')==='live'?'live':'lab',
  page:'town',who:0,where:null,tab:'now',speed:1,playing:false,labels:true,zoom:1,expand:false,
  focus:0,pair:null,graph:'close',event:null,lens:{person:0,min:3},list:[],more:true,scene:null,tick:null,
  currentWish:null,post:'letter',chat:[],comparing:false,muting:false
}
export const w=()=>s.w, D=()=>s.defs
export const lab=()=>s.slot==='lab'
export const title=i=>i===0?w().name:D().cast[i]?.name||'街坊'
export const place=k=>D().places[k]?.name||'小镇'
export const where=()=>w().policy||D().districts.find(d=>d.id===w().region)
export const date=(ms=w().at)=>new Date(ms+60000*w().tz)
export const hm=ms=>date(ms).toISOString().slice(11,16)
export const md=ms=>(date(ms).getUTCMonth()+1)+'月'+date(ms).getUTCDate()+'日'
export const stamp=ms=>md(ms)+' '+hm(ms)
export const inTicks=t=>w().at+(t-w().tick)*1800000
export const night=ms=>date(ms).getUTCHours()<6||date(ms).getUTCHours()>=19
export const today=()=>('周'+'日一二三四五六'[date().getUTCDay()])
export const who=()=>w().people[s.who]
export const nowLook=()=>w().identity.wear
export const look=k=>{
  const base=D().looks[k??nowLook()],role=k==null&&dressed(w().identity)?.role
  return role?{...base,name:role.name,phrase:role.phrase||base.phrase}:base
}
export const pending=()=>w().identity.wishes.find(x=>x.id===w().pending)
export const active=(a,b)=>a===b?' chosen':''
export const sign=n=>n>0?'+'+n:String(n)
export const related=(a,b)=>w().ties.find(t=>t.a===Math.min(a,b)&&t.b===Math.max(a,b))
export function sprite(i=0,size=52,cl='',outfit=nowLook()){
  const k=i===0?['frog','cosmo','leaf','lamb'].indexOf(outfit):-1
  const pos=k<0?[i%4*100/3,Math.floor(i/4)*50]:[(k%2)*100,Math.floor(k/2)*100]
  return `<i class="sprite ${k<0?'':'costume look'+k} ${cl}" style="--size:${typeof size==='string'?size:size+'px'};--px:${pos[0]}%;--py:${pos[1]}%" aria-hidden="true"></i>`
}
export function btn(action,label,icon='',cl='btn',rest=''){
  return `<button type="button" class="${cl}" data-a="${e(action)}" ${rest}>${icon?I(icon):''}${e(label)}</button>`
}
export const ico=(action,label,key,cl='',size=18)=>`<button type="button" class="icon ${cl}" data-a="${e(action)}" aria-label="${e(label)}" title="${e(label)}">${I(key,size)}</button>`
export const empty=(label,symbol='mail')=>`<div class="empty">${I(symbol,27)}${e(label)}</div>`
export const link=(a,b,k='right')=>`<button class="link" type="button" data-a="${a}">${e(b)}${I(k,15)}</button>`
export const tag=(label,cl='')=>`<span class="tag ${cl}">${e(label)}</span>`
export const pill=(label,k='')=>`<span class="pill">${k?I(k,14):''}${e(label)}</span>`
export const shortTime=at=>dayAt(at)===dayAt(w().at)?hm(at):stamp(at)
export const dayAt=at=>date(at).toISOString().slice(0,10)
export const dif=d=>d?`<b class="change ${d<0?'neg':''}">${d>0?'+':''}${d}</b>`:''
export const kind=k=>D().activityNames[k]||k
export const field=f=>D().vocations[f]?.skill||'日常'
export const means=ids=>ids.map(i=>title(i)).join('、')
export const option=(value,text,on)=>`<option value="${e(value)}" ${String(on)===String(value)?'selected':''}>${e(text)}</option>`
export const residents=(on,all='')=>(all?option('',all,on):'')+D().cast.map(c=>option(c.id,title(c.id),on)).join('')
export const doer=(r)=>r.actors.length?r.actors.find(i=>i>0)??0:5
export const avatars=(arr,size=33)=>`<span class="avatars">${arr.slice(0,3).map(i=>sprite(i,size)).join('')}</span>`
export function item(r,action='event',alt=false){
  return `<button class="storyline ${r.id===s.event&&action==='pickStory'?'current':''}" type="button" data-a="${action}:${r.id}">
    <span class="tinyface">${sprite(doer(r),38)}</span>
    <span class="grow"><small>${e(shortTime(r.at))} <em>·</em> ${e(place(r.place))} ${r.bond?dif(r.bond.d):''}</small><strong>${e(r.title)}</strong>${alt?`<span>${e(r.impact)}</span>`:''}</span>${I('right',15)}</button>`
}
export function pageTitle(heading,desc,extra=''){
  return `<div class="pageTitle"><div><h1>${e(heading)}</h1><span>${e(desc)}</span></div>${extra}</div>`
}
export function toast(message,duration=3000){
  const el=$('#toast')
  el.textContent=message;el.classList.add('visible')
  clearTimeout(s.toast);s.toast=setTimeout(()=>el.classList.remove('visible'),duration)
}
export function openDialog(label,html,cl='',lock=true){
  const d=$('#dialog')
  s.panel=cl
  if(lock){s.playing=false;s.reel=false;window.dispatchEvent(new Event('pauseTown'))}
  d.className=cl;d.innerHTML=`<header class="dlgTop"><h2 id="dialogTitle">${e(label)}</h2>${ico('close','关闭窗口','close','',21)}</header><div class="dlgBody">${html}</div>`
  if(!d.open)d.showModal()
  $('.dlgBody',d).scrollTop=0
}
export const close=()=>{$('#dialog').close();s.panel=null}
export async function request(path,body,slot=s.slot,previous){
  const headers={'X-Tablemate':'1'}
  if(path==='state'&&previous?.slot===slot&&previous.tag)headers['If-None-Match']=previous.tag
  if(body)headers['Content-Type']='application/json'
  const life=path==='state'&&slot==='lab'&&(new URLSearchParams(location.search).get('door')==='home'||s.slot==='live')
  const res=await fetch('/api/town/'+path+'?slot='+slot+(life?'&opening=life':''),{headers,method:body?'POST':'GET',body:body&&JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(26000)})
  if(res.status===304&&headers['If-None-Match'])return null
  const data=await res.json()
  if(!res.ok)throw Object.assign(Error(data.error||'连接暂时中断'),{status:res.status})
  if(path==='state'&&res.headers.has('etag'))data.tag=res.headers.get('etag')
  return data
}
export const query=(op,body={})=>request('query',{op,run:s.data?.run,...body})
export const numVal=(sel,v=0)=>Number($(sel)?.value??v)
export const tab=(key,text,selected,icon)=>btn(key,text,icon,'subtab'+(selected?' chosen':''),'aria-pressed="'+!!selected+'"')
export const cue=(label,k,txt='')=>`<span class="cue">${I(k,16)}${e(label)}${txt}</span>`
