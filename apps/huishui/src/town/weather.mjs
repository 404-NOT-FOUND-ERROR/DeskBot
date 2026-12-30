import { check, id, str, HOUR, MIN } from '../common.mjs'

// Maps forecast categories to the small set of town rules. These are story conditions,
// not safety thresholds or instructions for real journeys.
export function townSky(s){
  const {weather_code:code,wind_speed_10m:wind,temperature_2m:temp,wind_direction_10m:direction,time}=s||{}
  check(Number.isInteger(code)&&code>=0&&code<=99&&Number.isFinite(wind)&&wind>=0&&Number.isFinite(temp)&&Number.isFinite(time),'没有拿到完整的天气。')
  const kind=wind>=30||code>=95?'wind':code>=71&&code<=77||code===85||code===86?'snow':
    code>=51?'rain':code>=2?'cloud':'clear'
  return {kind,at:time*1000,celsius:Math.round(temp*10)/10,
    ...(Number.isFinite(direction)&&direction>=0&&direction<=360?{direction:direction%360,speed:Math.round(wind*10)/10}:{})}
}
const safeText=x=>typeof x==='string'?x.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,38):''
const human=o=>[...new Set([o.name,o.admin1,o.country].map(safeText).filter(Boolean))].join(' · ')
export class WeatherLink {
  #key
  #place=null
  #searches=new Map()
  #last=null
  #next=0
  #error=''
  #lastSearch=-Infinity
  #serial=0
  #loading=false
  constructor({clock,read,apply,key=process.env.OPEN_METEO_API_KEY||'',timeout=6000}){
    this.clock=clock;this.read=read||globalThis.fetch;this.apply=apply;this.timeout=timeout
    this.#key=key
  }
  status(){
    return {commercial:!!this.#key,enabled:!!this.#place,label:this.#place?.label,
      current:this.#last,next:this.#next,loading:this.#loading,issue:this.#error}
  }
  async #get(host,path,params){
    const url=new URL('https://'+(this.#key?'customer-':'')+host+'.open-meteo.com/v1/'+path)
    url.search=new URLSearchParams(params)
    if(this.#key)url.searchParams.set('apikey',this.#key)
    const r=await this.read(url.href,{signal:AbortSignal.timeout(this.timeout),redirect:'error'})
    if(!r.ok)throw Error('unavailable')
    return r.json()
  }
  startShanghai(){
    this.#serial++;this.#last=null;this.#next=0;this.#loading=false;this.#error=''
    this.#place={label:'上海 · 中国',latitude:'31.23',longitude:'121.47'}
  }
  async command(x){
    if(x.op==='off'){
      this.#serial++;this.#place=null;this.#searches.clear();this.#last=null;this.#next=0;this.#error='';this.#loading=false
      this.apply(null)
      return this.status()
    }
    check(x.consent===true,'需要你先同意这条天气连接。',403)
    if(x.op==='search'){
      const name=str(x.name,40,2)
      check(/^[\p{L}\p{N} ·,，.'-]+$/u.test(name),'请输入城市名。')
      check(this.clock()-this.#lastSearch>=1800,'刚刚查过一次，稍后再试。',429)
      this.#lastSearch=this.clock()
      const seq=this.#serial
      let data
      try{data=await this.#get('geocoding-api','search',{name,language:'zh',count:7,format:'json'})}
      catch{check(false,'暂时无法查询城市。也可以手动送一条天气。',503)}
      check(seq===this.#serial,'设置已经变化。',409)
      this.#searches.clear()
      const results=[]
      for(const p of Array.isArray(data?.results)?data.results.slice(0,7):[]){
        if(!p||!safeText(p.name)||!Number.isFinite(p.latitude)||Math.abs(p.latitude)>90||!Number.isFinite(p.longitude)||Math.abs(p.longitude)>180)continue
        const label=human(p),token=id()
        this.#searches.set(token,{label,latitude:p.latitude.toFixed(2),longitude:p.longitude.toFixed(2),at:this.clock()})
        results.push({label,token})
      }
      return {results}
    }
    check(x.op==='on','没有这种天气操作。')
    const place=this.#searches.get(x.token)
    check(place&&this.clock()-place.at<15*MIN,'城市列表已过期，请重新查找。',409)
    this.#searches.clear()
    this.#serial++;this.#last=null;this.#next=0;this.#place=place;this.#loading=false
    await this.poll()
    return this.status()
  }
  async poll(){
    if(!this.#place||this.#loading||this.clock()<this.#next)return
    const {latitude,longitude}=this.#place,seq=this.#serial
    this.#loading=true;this.#next=this.clock()+15*MIN
    try{
      const data=await this.#get('api','forecast',{latitude,longitude,current:'temperature_2m,weather_code,wind_speed_10m,wind_direction_10m',temperature_unit:'celsius',wind_speed_unit:'kmh',timeformat:'unixtime',timezone:'GMT'})
      if(seq!==this.#serial)return
      const sample=townSky(data?.current)
      if(sample.at>this.clock()+15*MIN||sample.at<this.clock()-3*HOUR)throw Error('outdated')
      this.apply(sample.kind,sample)
      this.#last=sample;this.#next=this.clock()+HOUR;this.#error=''
    }catch{
      if(seq!==this.#serial)return
      this.#error='天气暂时没连上，约十五分钟后再试。'
      if(!this.#last||this.clock()-this.#last.at>3*HOUR){
        this.#last=null
        try{this.apply(null)}catch{/* A future tick can retry. */}
      }
    }finally{if(seq===this.#serial)this.#loading=false}
  }
}
