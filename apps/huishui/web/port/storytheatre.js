// The HUD reads captions from the journal. The GLB carries only geometry,
// animation and neutral beat markers, without personal names or a seed.
import {I,$,e,openDialog} from '../town/ui.js'
import {tool,save,buildView} from './gardenstudio.js'
import {storybox} from './storybox.js'
import {packAsset} from './parcel-glb.js'
import {souvenir,families} from './souvenirs.js'
import {reelFormat} from './storyrecord.js'

export function theatre(v,lines,back,log,source='离线推演') {
  const receipt=v.format===reelFormat
  const parts=['courier','arrival',...(v.result?['work']:[])]
  const asset=storybox(v)
  const {marks,duration}=asset
  const rows=lines.map((line,i)=>`<button data-act="${i}" class="boxCue" aria-pressed="false">
      <span>0${i+1}</span><span><small>${e(line.clock)}　·　${e(line.kind)}</small><strong>${e(line.text)}</strong></span>
      ${I('play',16)}</button>`).join('')
  openDialog('发条小剧场',`<div class="kitLayout">
    <section class="kitView">
      <canvas tabindex="0" aria-label="拖动转台换个角度，按空格暂停，Home 复位"></canvas>
      <div class="kitStamp">${receipt?'流转簿':'海天观测室'}　/　${e(v.title)}</div>
      <div class="kitControls">${tool('light','入夜','moon')}${tool('reset','复位','focus')}</div>
      <span id="kitDrag">拖动转台　·　滚轮缩放</span>
    </section>
    <section class="kitPanel playBill">
      <small>${e(source)}　·　${marks.length} 幕　/　${duration.toFixed(1)} 秒</small>
      <h3>${e(v.item)}的去向</h3>
      <div role="group" class="boxActs" aria-label="跳到一幕">${rows}</div>
      <div class="playConsole">
        ${tool('play','播放','play','main')}
        <input aria-label="剧场进度" id="boxTime" type="range" value="0" min="0" step=".01" max="${duration}">
        <output for="boxTime" id="boxStamp">0.0 秒</output>
      </div>
      <div class="kitDownloads">${tool('story','导出动画 GLB','download','main')}${tool('log',receipt?'存场记':'存记录','pen')}</div>
      <div class="reelParts"><span>单独存模型</span>${parts.map(k=>'<button class="link" data-prop="'+k+'">'+families[k]+I('download',13)+'</button>').join('')}</div>
      <div id="kitStatus" role="status">点一幕可停在那一刻，播放从这一幕继续。</div>
    </section>
    </div>
    <footer class="kitFooter"><button data-kit="back" class="link">${I('back',15)} 返回${receipt?'流转簿':'观测室'}</button>
      <span>${receipt?'场记只存时间、地点和角色编号等舞台信息。可在流转簿读入，不含自取名和对话。':'GLB 含模型与循环动画。另存记录，方便在观测室重演同一份样本。'}</span></footer>`,'gardenStudio storyTheatre')
  const panel=$('.storyTheatre')
  const by=k=>$('[data-kit="'+k+'"]',panel),progress=$('#boxTime'),stamp=$('#boxStamp')
  const cues=[...panel.querySelectorAll('[data-act]')]
  function allow(_,playing){
    by('play').innerHTML=playing?I('pause',15)+'暂停':I('play',15)+'播放'
    by('play').setAttribute('aria-pressed',String(playing))
  }
  let latest=-1
  function show(t){
    const i=marks.findLastIndex(m=>t>=m.start)
    if(i!==latest) {
      for(const [j,cue] of cues.entries())cue.setAttribute('aria-pressed',String(i===j))
      latest=i
    }
    progress.value=t
    stamp.textContent=t.toFixed(1)+' 秒'
  }
  const view=buildView($('.kitView',panel),allow,{film:true,create:()=>asset,progress:show})
  by('play').onclick=()=>view.play()
  by('back').onclick=()=>{view.dispose();back()}
  by('reset').onclick=view.reset
  by('log').onclick=log
  by('light').onclick=()=>{by('light').innerHTML=view.light()?I('clear',15)+'白天':I('moon',15)+'入夜'}
  progress.oninput=()=>view.seek(+progress.value)
  for(const [i,b] of cues.entries())b.onclick=()=>view.seek(marks[i].focus)
  $('canvas',panel).addEventListener('keydown',ev=>{
    if(ev.key===' '){ev.preventDefault();ev.stopPropagation();view.play()}
  })
  for(const button of panel.querySelectorAll('[data-prop]')){
    button.onclick=()=>{
      const part=button.dataset.prop,key=part==='courier'?v.carrier:v.trigger
      const status=$('#kitStatus',panel)
      let model
      try{
        model=souvenir(part,key)
        const bytes=packAsset(model)
        save('Huishui-'+part+'-'+key+'.glb','model/gltf-binary',bytes)
        status.textContent='已生成「'+model.meta.name+'」 · '+Math.ceil(bytes.length/1024)+' KB'
      }catch(err){status.textContent=err.message}
      finally{model?.dispose()}
    }
  }
  by('story').onclick=()=>{
    const status=$('#kitStatus',panel)
    const t=+progress.value
    try{
      const bytes=packAsset(asset)
      save('Huishui-play-'+v.scenario+'-'+v.carrier+'.glb','model/gltf-binary',bytes)
      status.textContent='已生成 '+duration.toFixed(1)+' 秒动画，共 '+(bytes.length/1048576).toFixed(2)+' MB。'
    }catch(err){status.textContent=err.message}
    finally{asset.sample(t)}
  }
  view.change()
  if(v.channel==='wind'||v.trigger==='sunBraid'||receipt&&['owl','lantern'].includes(v.carrier))by('light').click()
}
