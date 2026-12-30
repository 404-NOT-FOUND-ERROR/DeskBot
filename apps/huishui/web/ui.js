const paths={
  picture:'M3 4h18v16H3Zm9 8h6v5h-6Z',
  desk:'M3 13h18M5 13l-1 8m15-8 1 8M8 10V4h8v6M6 7H3v3m18 0V7h-3',
  globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM2 12h20m-10-10c6 5 6 15 0 20C6 17 6 7 12 2Z',
  shirt:'m8 3-6 3 2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0Z',
  flask:'M8 3h8m-6 0v7L4 19q-.6 2 2 2h12q2.6 0 2-2l-6-9V3M8 14h8',
  settings:'M10 2h4l.6 2.3 2.2 1.2L19 5l2 3-1.6 1.9v3.7L21 16l-2 3-2.4-.6-2 1.3L14 22h-4l-.6-2.3-2-1.3L5 19l-2-3 1.6-2.4V10L3 8l2-3 2.2.5 2.2-1.2L10 2Zm5.5 10a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  bell:'M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4v-4m5 11h4',
  mute:'M3 3l18 18M6 6q-1 1-1 5v3l-2 4h14M10 21h4M9 4q9-3 10 6v4',
  timer:'M19.8 13.5a7.8 7.8 0 1 1-15.6 0 7.8 7.8 0 0 1 15.6 0ZM9 2h6m-3 0v3m6 2 2-2m-8 5v4l2 1',
  alarm:'M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM2 6l4-4m12 0 4 4M12 9v4l3 1M7 20l-1 2m11-2 1 2',
  book:'M5 20V5a2 2 0 0 1 2-2h13v18H7a2 2 0 0 1 0-4h13M9 7h7m-7 4h4',
  note:'M5 3h14q2 0 2 2v10l-6 6H5q-2 0-2-2V5q0-2 2-2Zm9 18v-6h7M7 8h10m-10 4h5',
  task:'M9 6h12M9 12h12M9 18h12M2.5 6l1.4 1.4L6 4.8M2.5 12l1.4 1.4L6 10.8M2.5 18l1.4 1.4L6 16.8',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  back:'M20 12H4m6-6-6 6 6 6',
  next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',
  check:'m4 12 5 5L20 6',edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1 1-5Zm10-10 4 4',
  delete:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  play:'M7 4v16l13-8Z',pause:'M7 5v14M17 5v14',reset:'M3 4v6h6m-6 0a9 9 0 1 1 2 8',
  fullscreen:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',exit:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
  heart:'M12 21 3 12Q0 6 6 4q3-1 6 2 3-3 6-2 6 2 3 8Z',
  spark:'M11 4q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8Zm8-2v5m-2.5-2.5h5M19 17v4m-2-2h4',
  pin:'M19 10q0 5-7 12-7-7-7-12a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  mail:'M3 5h18v14H3ZM3 6l9 7 9-7',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  moon:'M21 15q-10 3-12-11A9 9 0 1 0 21 15Z',
  rain:'M6 15a5 5 0 0 1 0-10 6 6 0 0 1 11 3 4 4 0 1 1 1 7m-9 0-1 3m5-2-1 4m5-1-1 3',


  house:'M3 10l9-7 9 7v11h-7v-7h-4v7H3Z',
  friends:'M14 21H2v-3a6 5 0 0 1 12 0Zm-2-14a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm4-3q6 2 1 7m0 3q5 1 5 6',
  download:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',upload:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',
  scan:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M2 12h20',
  drop:'M12 2q7 8 7 13a7 7 0 0 1-14 0q0-5 7-13Z',
  lock:'M6 11h12q2 0 2 2v6q0 2-2 2H6q-2 0-2-2v-6q0-2 2-2Zm1 0V7a5 5 0 1 1 10 0v4m-5 4v2',
  info:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM12 11v5m0-9v.5',
  arrowup:'m6 11 6-6 6 6m-6-6v15',
  skip:'m3 6 8 6-8 6Zm10 0 8 6-8 6Z',
  box:'m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5',
  talk:'M3 9q0-6 9-6t9 9q0 7-9 7H8l-5 2 1-5q-1-3-1-7ZM8 11h.2m3.8 0h.2m3.8 0h.2',
  resetclock:'M3 6v5h5M3 11a9 9 0 1 1 3 8M12 7v5l4 2',
  history:'M4 4v16m4-15h12m-12 7h8m-8 7h10',
  sound:'M3 9v6h4l6 5V4L7 9H3Zm14-1q4 4 0 8m2-11q6 7 0 14',
  orbit:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 5C7 0 26 15 21 19S-1 10 3 5Zm18 0c4 5-14 19-18 14S17 0 21 5Z'
}
export const I=(name,size=19)=>'<svg class="ico ico-'+name+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='pause'?4:1.85)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[name]||paths.spark)+'"/></svg>'
export const esc=v=>String(v??'').replace(/[&"'<>\u0060]/g,c=>'&#'+c.charCodeAt(0)+';')
export const $=(q,p=document)=>p.querySelector(q)
export const $$=(q,p=document)=>Array.from(p.querySelectorAll(q))
export const cmd=(op,text,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+esc(op)+'" '+attrs+'>'+text+'</button>'
export const btn=(op,icon,label,cls='iconbtn',attrs='')=>cmd(op,I(icon),cls,'aria-label="'+esc(label)+'" title="'+esc(label)+'" '+attrs)
export const fmt=(x,tz=480)=>new Date(x+tz*60000).toISOString().replace('T',' ')
export const clock=(x,tz)=>fmt(x,tz).slice(11,16)
export const date=(x,tz)=>fmt(x,tz).slice(5,10).replace('-',' 月 ')+' 日'
export const stamp=(x,tz)=>fmt(x,tz).slice(5,16)
export const opt=(key,name,selected)=>'<option value="'+esc(key)+'" '+(key===selected?'selected':'')+'>'+esc(name)+'</option>'
export const pick=(items,selected)=>Object.entries(items).map(([key,name])=>opt(key,name,selected)).join('')
export const pill=(icon,label,cls='')=>'<span class="pill '+cls+'">'+(icon?I(icon,15):'')+esc(label)+'</span>'
export const field=(title,control,hint='')=>'<label class="field"><span>'+esc(title)+'</span>'+control+(hint?'<small>'+esc(hint)+'</small>':'')+'</label>'
export const form=(key,inner,submit,extra='')=>'<form data-form="'+esc(key)+'">'+inner+'<div class="formfoot">'+extra+'<button class="primary">'+submit+'</button></div></form>'
export const blank=(title,text='')=>'<div class="blank"><b>'+esc(title)+'</b><p>'+esc(text)+'</p></div>'
export const segment=(group,items,key)=>'<div class="segment">'+Object.entries(items).map(([k,v])=>cmd(group+':'+k,v,k===key?'on':'','aria-pressed="'+(k===key)+'"')).join('')+'</div>'
export function saveFile(name,data,type='application/json'){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type}))
  link.download=name;link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),6000)
}
export const moods={beacon:'sun',whale:'drop',orbit:'orbit',peach:'spark'}
export const iconOf=t=>moods[t]||'spark'
export const tile=(track,n=21)=>'<span class="tile '+esc(track)+'">'+I(iconOf(track),n)+'</span>'
export const input=(name,value='',ph='',max=80,extra='')=>'<input name="'+esc(name)+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="'+esc(ph)+'" '+extra+'>'
export const numbox=(name,value,lo,hi)=>'<input type="number" name="'+name+'" value="'+value+'" min="'+lo+'" max="'+hi+'" required>'
export const yes=(name,title,on=false,summary='')=>'<label class="yes"><span><b>'+esc(title)+'</b>'+(summary?'<small>'+esc(summary)+'</small>':'')+'</span><input type="checkbox" name="'+name+'" '+(on?'checked':'')+'></label>'
export const timerText=ms=>{
  const sec=Math.max(0,Math.ceil(ms/1000))
  return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
}
