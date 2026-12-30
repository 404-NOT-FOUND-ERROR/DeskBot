// Inspection only. Selections below are presentation state, never a command
// to the town service. A district blueprint may refer to a different chart.
import {I,$,e,w,openDialog} from '../town/ui.js'
import {planGardens,catalog} from './parcels.js'
import {mapCode,landscapePlan} from './basin.js'
import {bankSurvey} from './map.js'
import {buildView,tool,save,studio} from './gardenstudio.js'
import {packAsset} from './parcel-glb.js'
import {modelModes,districtOptions,readDistrict,assembleDistrict,miniatureVersion} from './diorama.js'
import {phases} from './gardenworks.js'

export function table(chart,first,back,mode='complete',saved=null,selection=null){
  let plan=chart,region=first,config,chosen=selection,active,imported=saved
  const option=(k,txt)=>'<option value="'+e(k)+'">'+e(txt)+'</option>'
  openDialog('街区沙盘',`<div class="kitLayout">
    <section class="kitView">
      <canvas tabindex="0" aria-label="旋转沙盘。点建筑看它的名字，用方向键转动，加减键缩放，Home 键复位。"></canvas>
      <span class="kitStamp" id="landStamp"></span>
      <span id="landFlag" hidden></span>
      <div class="kitControls">${tool('light','入夜','moon')}${tool('play','暂停','pause')}${tool('reset','复位','focus')}</div>
      <span id="kitDrag">拖动旋转 · 点选构件</span>
    </section>
    <section class="kitPanel">
      <div class="kitCap"><label for="landPart">选一片街区</label><span id="landCount"></span></div>
      <select id="landPart"></select>
      <div class="landSwitch" role="group" aria-label="展示方式">${Object.entries(modelModes).map(([key,title])=>'<button data-mode="'+key+'">'+title+'</button>').join('')}</div>
      <p id="landNote"></p>
      <div class="landTrack"><label for="landTime" id="landMoment"></label><output id="landClock"></output></div>
      <input type="range" min="0" max="1000" step="1" id="landTime">
      <div id="landUsage"></div>
      <div class="kitCap"><label for="landObject">构件</label><span id="landTotal"></span></div>
      <div class="landPicker"><select id="landObject"></select>${tool('locate','找它','focus')}${tool('single','看单件','glass')}</div>
      <div class="kitDownloads">${tool('model','导出街区 GLB','download','main')}${tool('recipe','存蓝图','pen')}</div>
      <input type="file" hidden id="landFile" accept=".json,application/json">
      <div id="landResult" role="status"></div>
    </section></div>
    <footer class="kitFooter"><button data-kit="back" class="link">${I('back',15)} 游园图</button><span>沙盘单独展示新岸地块。预览和读入蓝图都不会改动居民或镇史。</span><button class="link" data-kit="read">${I('arrowup',15)} 读入蓝图</button></footer>`,'gardenStudio landTable')
  const panel=$('.landTable'),canvas=$('.kitView',panel)
  const el=k=>$('#land'+k,panel)
  const by=k=>$('[data-kit="'+k+'"]',panel)
  const tell=txt=>{el('Result').textContent=txt}
  const marker=el('Flag'),which=el('Object')
  const result=()=>region.sites.find(q=>q.id===chosen)||region.hub
  const partName=item=>catalog[item.kind].name+' '+String(item.id.split('-').at(-1)).padStart(2,'0')
  function readout(meta,running){
    active=meta
    const ended=meta.oneShot&&Number(el('Time').value)>=999
    by('play').innerHTML=running?I('pause',15)+'暂停':ended?I('redo',15)+'重看':I('play',15)+'播放'
    by('play').setAttribute('aria-pressed',String(running))
  }
  function progress(t,playing){
    if(!active)return
    el('Time').value=1000*t/active.duration
    el('Clock').textContent=t.toFixed(1)+' / '+active.duration.toFixed(1)+' s'
    const text=!active.oneShot?'游具运转':t<.7?'铺路':t<3.44?'种树':t<5.66?'沿街建屋':t<7.86?'布置街角':t<9.78?'装起游具':'开园'
    if(el('Moment').textContent!==text)el('Moment').textContent=text
    if(!playing)readout(active,false)
  }
  const view=buildView(canvas,readout,{district:true,progress,
    create:q=>assembleDistrict(plan,q),pick:id=>{
      if(!id){view.locate(null);marker.hidden=true;return}
      chosen=id;highlight(false)
    }
  })
  function highlight(focus) {
    const item=result(),record=active.lots.find(s=>s.id===item.id)
    chosen=item.id
    marker.textContent=record.phase===3?partName(item):phases[record.phase]+' · '+partName(item)
    marker.dataset.node=chosen+' · '+catalog[item.kind].name
    which.value=chosen
    view.locate(chosen,marker,focus)
    by('single').title=record.phase===3?'单独调整这件构件':'单独看这栋房屋建成时的样式'
  }
  function show(next){
    config=next
    tell('')
    active=null
    marker.hidden=true
    view.change(config)
    const {homes,street,park,green,trees}=region.summary
    el('Part').innerHTML=plan.regions.map(r=>option(r.key,r.name+' · '+catalog[r.feature].name)).join('')
    el('Part').value=region.key
    el('Count').textContent=homes+' 栋街屋　'+trees+' 棵树'
    el('Total').textContent=active.lots.length+' 件'
    el('Stamp').textContent=region.name+'　/　'+plan.seed
    el('Usage').innerHTML=`<div class="useBand" aria-hidden="true"><i style="width:${green}%"></i><i style="width:${street}%"></i><i style="width:${park}%"></i></div>
      <div class="useInfo"><span>自然 ${green}%</span><span>街屋与路 ${street}%</span><span>游乐 ${park}%</span></div>`
    which.innerHTML=region.sites.map(s=>option(s.id,partName(s))).join('')
    for(const b of panel.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===config.mode))
    const counts=config.phases.map(i=>phases[i])
    const where=imported===config?'蓝图存下的工地':'按镇上活动推算的工地'
    el('Note').textContent={
      grow:'14 秒演示从铺路到开园的顺序。末帧是建成时的全景，循环与否由播放器决定。',
      complete:'规划中的街屋都已建好，游具按镇里的速度运转。导出为循环动画。',
      progress:counts.length?where+'进度为'+counts.join('、')+'。':'这片街区留着空地，目前没有在建街屋。'
    }[config.mode]
    if(chosen&&region.sites.some(s=>s.id===chosen))highlight(false)
    else {chosen=region.hub.id;which.value=chosen}
  }
  function choose(k) {
    const record=k==='progress'&&imported?.mode==='progress'&&region.key===imported.district&&imported.seed===plan.seed
    show(record?imported:districtOptions(plan.seed,region,k,w()))
  }
  el('Part').onchange=()=>{
    region=plan.regions.find(r=>r.key===el('Part').value)
    chosen=null
    choose(config.mode)
  }
  for(const b of panel.querySelectorAll('[data-mode]'))b.onclick=()=>choose(b.dataset.mode)
  which.onchange=()=>{chosen=which.value;highlight(false)}
  el('Time').oninput=()=>view.seek(active.duration*Number(el('Time').value)/1000)
  by('locate').onclick=()=>{
    if(active.oneShot&&Number(el('Time').value)<710)view.seek(10.4)
    highlight(true)
  }
  by('light').onclick=()=>{by('light').innerHTML=view.light()?I('clear',15)+'白天':I('moon',15)+'入夜'}
  by('reset').onclick=()=>{view.locate(null);marker.hidden=true;view.reset()}
  by('play').onclick=()=>view.play()
  by('back').onclick=()=>{view.dispose();back(plan,region.key)}
  by('single').onclick=()=>{
    const item=result()
    view.dispose()
    studio({feature:item.kind,biome:item.biome,hub:item},()=>table(plan,region,back,config.mode,config,chosen),'街区沙盘')
  }
  const name=()=>['Huishui',config.district,config.parcels,config.mode].join('-')
  by('model').onclick=()=>{
    let d
    try{
      d=assembleDistrict(plan,config)
      const bytes=packAsset(d)
      save(name()+'.glb','model/gltf-binary',bytes)
      tell('已导出 '+region.name+' · '+(bytes.length/1048576).toFixed(2)+' MB')
    }catch(err){tell(err.message)}finally{d?.dispose()}
  }
  by('recipe').onclick=()=>{
    save(name()+'.json','application/json',JSON.stringify(config,null,2)+'\n')
    tell('蓝图已保存，含地图种子和当前展示方式。')
  }
  const file=el('File')
  by('read').onclick=()=>file.click()
  file.onchange=async()=>{
    const input=file.files?.[0]
    file.value=''
    if(!input)return
    if(input.size>4096)return tell('请选择街区沙盘生成的蓝图 JSON。')
    try{
      const v=JSON.parse(await input.text())
      if(!file.isConnected)return
      if(v?.format!==miniatureVersion||typeof v.seed!=='string'||mapCode(v.seed)!==v.seed)throw Error('请选择街区沙盘保存的蓝图。')
      const draft=plan.seed===v.seed?plan:landscapePlan(v.seed,bankSurvey)
      if(draft!==plan)planGardens(draft)
      const next=readDistrict(v,draft)
      plan=draft;region=plan.regions.find(r=>r.key===next.district)
      imported=next;chosen=null
      show(next)
      tell('已读入 '+region.name+'，当前小镇没有换图。')
    }catch(err){if(file.isConnected)tell(err instanceof SyntaxError?'蓝图内容无法识别。':err.message)}
  }
  choose(mode)
}
