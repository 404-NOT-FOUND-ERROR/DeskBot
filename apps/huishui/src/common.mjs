import { randomUUID, createHash } from 'node:crypto'
export const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR, TICK = HOUR / 2
export const clamp = (x, a=0, b=100) => Math.max(a,Math.min(x,b))
export const id = () => randomUUID()
export const digest = s => createHash('sha256').update(typeof s === 'string' ? s : JSON.stringify(s)).digest('hex')
export const local = (at, tz) => new Date(at+tz*MIN).toISOString()
export const day = (at,tz) => local(at,tz).slice(0,10)
export const time = (at,tz) => local(at,tz).slice(11,16)
export const hour = (at,tz) => (at+tz*MIN) / HOUR % 24
export const cap = (a,item,n=100) => {a.push(item); if(a.length>n) a.splice(0,a.length-n); return item}
export const uniq = a => [...new Set(a)]
export function check(ok,message='参数不正确',status=400){if(!ok) throw Object.assign(new Error(message),{status})}
export function str(v,max=60,min=1) {
  check(typeof v==='string' && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E]/.test(v),'请输入有效文字')
  const s=v.trim().normalize('NFC')
  check(s.length>=min&&s.length<=max,'文字长度应在 '+min+' 至 '+max+' 之间')
  return s
}
export function num(v,a,b){check(Number.isSafeInteger(v)&&v>=a&&v<=b,'请输入 '+a+' 至 '+b+' 之间的整数');return v}
export const one = (v,options) => {check(options.includes(v),'暂不支持这个选项');return v}
export const flag = v => {check(typeof v==='boolean');return v}
export const find = (a,k) => {const x=a.find(t=>t.id===k);check(x,'找不到这条记录',404);return x}
export function noise(...parts){
  let h=2166136261
  for(const part of parts){const s=String(part);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^255,16777619)}
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)/4294967296
}
export const choose = (items,...seed) => items[Math.floor(noise(...seed)*items.length)]
