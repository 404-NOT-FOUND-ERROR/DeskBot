import {s,w,D,lab,$,e,btn,link,tag,stamp,openDialog,request,toast} from './ui.js'
const official=`<a class="link" target="_blank" rel="noopener noreferrer" href="https://open-meteo.com/en/docs">Open-Meteo</a>`
export function weatherDialog(){
  const c=s.data.weather
  if(lab()||!c)return
  const active=c.enabled
  const seen=c.current
  openDialog('窗外和镇上的天',`<div class="stack">
  <section class="panelHint">
    <div class="linehead"><b>${e(active?c.label:'小镇自己决定天色')}</b>${tag(active?'已开启':'未连接',active?'':'warm')}</div>
    ${seen?`<p>${stamp(seen.at)} · ${seen.celsius}℃。在镇上画成了「${e(D().skyNames[seen.kind])}」。</p>`:''}
    <p>${e(c.issue||'这会儿镇上是'+D().skyNames[w().sky]+'。')}${active&&c.next?' 下次约 '+stamp(c.next)+' 更新。':''}</p>
    ${active?btn('stopWeather','关闭并清除城市','close','btn lineButton'):link('post:weather','手动捎一个天气','sun')}
  </section>
  <div><h3>跟随一座城市</h3><p>默认关闭。查找时只发送城市名。选中后，本机服务大约每小时向 ${official} 发送一次城市中心的经纬度，服务退出后停止。不会读取设备定位。</p></div>
  <form id="weatherSearch" class="stack">
    <label class="formBlock">城市名<input autocomplete="off" name="city" required minlength="2" maxlength="40" placeholder="例如，上海"></label>
    <label class="checkLine"><input name="consent" type="checkbox" required>${c.commercial?'同意使用已配置的 Open-Meteo 订阅服务。':'这次用于个人非商业体验，并同意连接 Open-Meteo。'}</label>
    <button class="btn primary">查找城市</button>
  </form>
  <div id="cityList"></div>
  <small>这是对天气的简化。比如大风会关闭码头，雨天温室会多收原料。仅小镇天色进入生活记录，城市名、位置和温度不交给对话模型。</small>
  <small>气象数据来自 ${official}，已归为镇上的天气类型。城市数据来自 GeoNames。<a class="link" target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <a class="link" target="_blank" rel="noopener noreferrer" href="https://open-meteo.com/en/terms">服务条款</a>。商业用途请配置订阅密钥。</small>
  </div>`,'compactDialog')
}
export async function searchCity(data){
  const list=$('#cityList')
  const form=$('#weatherSearch'),button=$('button',form)
  if(!data.consent||button.disabled)return
  button.disabled=true;button.textContent='正在查找…'
  try{
    const response=await request('weather',{op:'search',name:data.city,consent:true})
    if(!list.isConnected)return
    $('.dialogError')?.remove()
    const a=response.results
    list.innerHTML=a.length?`<div class="stack"><b>选中后立即开始同步</b>${a.map(x=>btn('city:'+x.token,x.label,'pin','btn lineButton')).join('')}</div>`:'暂时没找到这座城市，可以试试拼音或加上省份。'
    list.scrollIntoView({block:'nearest'})
  }finally{button.disabled=false;button.textContent='查找城市'}
}
export async function weatherToggle(token){
  if(lab())return
  const el=$('#cityList')
  if(el){el.innerHTML=token?'正在连接天气…':'正在断开…'}
  const st=await request('weather',token?{op:'on',token,consent:true}:{op:'off'})
  if(lab())return
  s.data.weather=st
  if(el?.isConnected)weatherDialog()
  toast(st.issue||(token?'开始跟随这座城市的天气。':'已关闭天气同步。'))
}
