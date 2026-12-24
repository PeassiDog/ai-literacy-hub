function mediaFor(a,w){
 const m=typeof DATA!=='undefined'&&DATA.media;
 if(!m)return null;
 if(w&&m.byWord?.[w.id])return m.byWord[w.id];
 if(w&&w.lens?.mediaWord&&m.byWord?.[w.lens.mediaWord])return m.byWord[w.lens.mediaWord];
 if(a&&!a.word&&m.byArticle?.[a.id])return m.byArticle[a.id];
 return null
}
function hasAnimMedia(a){
 if(!Atlas.ready('articles'))return DATA.animated.includes(a.id);
 const m=mediaFor(a,null);
 return m?m.mode==='animated':!!a?.animation
}
function mediaByCode(code){
 return DATA.media.byCode[code]||null
}
// Multiple articles and terms can display the same file. Describe that file
// consistently even when the referring entry describes a different example.
const mediaDescriptions={
 '134':'赛艇 AI 为反复得分而绕圈，没有驶过终点。改成完赛才计分后，船驶向终点。',
 '135':'以光合作用为例，依次演示用示范答案、人的偏好反馈和自动验算结果调整模型。',
 '136':'同一个网格里，广度优先逐层找到 4 步路线，深度优先沿岔路探索、退回，先找到 8 步路线。',
 '137':'每千只保温杯有 10 只漏水。全部放行会漏掉所有坏杯。图中调整训练后，坏杯进入拦截筐。',
 '138':'AI 摘要称科技馆全年周一开放。右侧公告写明平时周一闭馆，开放例外仅限本次国庆假期的周一。',
 '139':'群里用积水照片声称本地昨晚淹街。按天桥、站台等线索反向搜图，查到三年前外地的报道，再核对本地天气。',
 '140':'AI 先把蓝鲸归为哺乳动物，受到提问者的错误暗示后改口说是鱼。要求核对证据后，回答回到哺乳动物。',
 '141':'示例中，检测器给真人作文打出 78% 的疑似 AI 分数，改写的 AI 稿却只有 6%。下方列出提纲、修改记录和口头讲解三类核验线索。',
 '142':'陌生来电模仿爸爸的声音索要验证码。接听者挂断，用通讯录里原来保存的号码回拨核实身份。',
 '143':'左侧是深夜沉迷虚拟陪伴、泄露隐私等风险。右侧是用 AI 辅助学习，遇到烦恼向家人或老师求助。',
 '144':'同一幅灯塔插画在发布时保留 AI 生成标识并主动声明，在校园报告中另列配图来源和本人完成的实验。',
 '145':'智能体报告整理完毕。打开报名表发现漏掉两位跳远选手，原始名单也进了回收站。恢复原稿、补齐记录后再核验。',
 '146':'两款字幕工具的公开榜单排名和校园实测结果不同。比较普通话、反应速度、方言识别和断网可用性，工具 B 更适合本次使用。',
 '147':'地铁进入无信号隧道，手机在本机处理录音。恢复网络后，用户确认脱敏，再把文献综述任务交给云端。',
 '148':'机械臂先预演绕开水杯的路线。红方块移动后，它重新定位，调整抓取路径，把方块放进托盘。'
};
function renderMediaFigure(m,altText=''){
 const description=mediaDescriptions[m.code];
 if(description)altText=m.title+'：'+description;
 const isAnim=m.mode==='animated';
 const steps=isAnim&&Array.isArray(m.steps)?m.steps:[];
 const dur=Number(m.duration)||18;
 const hasVideo=isAnim&&!!m.videoPath;
 const stageInner=hasVideo
  ?'<video class="mediaVideo" src="'+esc(m.videoPath)+'" poster="'+esc(m.posterPath||'')+'" preload="metadata" playsinline muted aria-label="'+esc(altText||m.headline||m.title)+'"></video>'
  :'<img class="mediaImg" src="'+esc(m.path)+'" data-src="'+esc(m.path)+'" alt="'+esc(altText||m.headline||m.title)+'" loading="eager" decoding="async">';
 const playBtn=hasVideo?btn('mediaPlay',icon('play',15,true)+'<span>开始</span>','mediaBtn mediaPrimaryBtn','开始播放动图'):'';
 const scrub=hasVideo?'<div class="mediaScrubWrap"><input class="mediaScrub" type="range" min="0" max="'+dur+'" step="0.02" value="0" aria-label="动图进度"></div>':'';
 const stepStrip=hasVideo&&steps.length
  ?'<div class="mediaSteps" style="--n:'+steps.length+'">'+steps.map((s,i)=>btn('mediaStep:'+i,'<i>'+(i+1)+'</i><span>'+(typeof grouped==='function'?grouped(s.label):esc(s.label))+'</span>','mediaCue','跳到第 '+(i+1)+' 步：'+esc(s.label),'aria-pressed="'+(i===0)+'"')).join('')+'</div>'
  :'';
 return '<figure class="artbook mediaPlate'+(isAnim?' isAnimPlate':' isStaticPlate')+'" data-media-code="'+esc(m.code)+'" data-media-mode="'+esc(m.mode)+'" data-media-path="'+esc(m.path)+'" data-media-title="'+esc(m.title)+'" data-duration="'+dur+'">'+
  '<div class="mediaStage" title="点击全屏放大细看">'+stageInner+'</div>'+
  '<div class="mediaBar">'+playBtn+scrub+'<div class="mediaTools">'+
  btn('enlargeArt',icon('expand',15)+'<span>放大细看</span>','mediaBtn','全屏放大细看')+
  btn('saveMedia:'+m.code,icon('save',15)+'<span>保存图片</span>','mediaBtn','保存本地高清图片')+
  '</div></div>'+stepStrip+'</figure>'
}
function mediaStepIdx(steps,t,playing,lockIdx){
 if(!steps.length)return 0;
 if(!playing&&Number.isInteger(lockIdx)&&lockIdx>=0&&lockIdx<steps.length){
   const s=steps[lockIdx];
   if(t>=s.start-0.08&&t<=s.end+0.12)return lockIdx;
 }
 if(t<=0.02)return 0;
 if(!playing){
   for(let i=0;i<steps.length;i++)if(t<=steps[i].end+0.05)return i;
 }
 for(let i=steps.length-1;i>=0;i--)if(t>=steps[i].start-0.05)return i;
 return 0
}
function syncMediaPlate(fig){
 if(!fig||fig._retired)return;
 const ui=fig._controls||(fig._controls={
   video:fig.querySelector('.mediaVideo'),button:fig.querySelector('[data-act="mediaPlay"]'),
   scrub:fig.querySelector('.mediaScrub'),steps:fig.querySelectorAll('.mediaCue'),active:-1,
   item:mediaByCode(fig.dataset.mediaCode)
 });
 const v=ui.video;if(!v)return;
 const m=ui.item;
 const steps=m?.steps||[];
 const dur=Number(fig.dataset.duration)||v.duration||18;
 const playing=!v.paused&&!v.ended;
 const t=Math.min(dur,Math.max(0,v.currentTime||0));
 const playBtn=ui.button;
 if(playBtn){
   const lbl=playing?'暂停':'开始';
   if(playBtn.dataset.state!==lbl){
     const changed=!!playBtn.dataset.state;
     playBtn.dataset.state=lbl;
     playBtn.innerHTML=icon(playing?'pause':'play',15,true)+'<span>'+lbl+'</span>';
     playBtn.setAttribute('aria-label',playing?'暂停播放':'开始播放动图');
     playBtn.title=playing?'暂停播放':'开始播放动图';
     if(changed)settleItem(playBtn.firstElementChild);
   }
 }
 const scrub=ui.scrub;
 if(scrub&&!fig._scrubbing){
   if(dur&&Number(scrub.max)!==dur)scrub.max=dur;
   const value=t.toFixed(2);
   if(ui.clock!==value||ui.duration!==dur){
     ui.clock=value;ui.duration=dur;scrub.value=value;
     const scale=scrub.parentElement;
     scale?.style.setProperty('--done',dur?t/dur:0);
     const second=Math.floor(t);
     if(scale&&ui.second!==second){
       ui.second=second;
       scale.dataset.clock=Math.floor(second/60)+':'+String(second%60).padStart(2,'0');
       scrub.setAttribute('aria-valuetext',scale.dataset.clock)
     }
   }
 }
 const idx=mediaStepIdx(steps,t,playing,fig._stepLockIdx);
 if(ui.active!==idx){
   ui.steps[ui.active]?.setAttribute('aria-pressed','false');
   ui.steps[idx]?.setAttribute('aria-pressed','true');
   if(ui.active>=0&&!fig._scrubbing&&!ui.scrub?.matches(':active'))settleItem(ui.steps[idx]?.querySelector('i'));
   ui.active=idx
 }
}
function stopMediaWatch(fig){
 if(fig&&fig._raf){cancelAnimationFrame(fig._raf);fig._raf=0}
}
function startMediaWatch(fig){
 stopMediaWatch(fig);
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 const tick=()=>{
   if(!fig.isConnected||v.paused||v.ended){stopMediaWatch(fig);syncMediaPlate(fig);return}
   if(fig._stepEnd!=null&&v.currentTime>=fig._stepEnd-0.03){
     const target=Math.min(v.duration||fig._stepEnd,fig._stepEnd);
     v.pause();
     try{v.currentTime=target}catch{}
     fig._stepEnd=null;
     stopMediaWatch(fig);syncMediaPlate(fig);return
   }
   syncMediaPlate(fig);
   fig._raf=requestAnimationFrame(tick);
 };
 fig._raf=requestAnimationFrame(tick);
}
function cancelMediaSeek(fig){
 const pending=fig._pendingSeek;
 if(!pending)return;
 pending.video.removeEventListener('loadedmetadata',pending.apply);fig._pendingSeek=null
}
function releaseMedia(root){
 for(const audio of root.querySelectorAll('audio')){
   audio.pause();audio.removeAttribute('src');audio.load()
 }
 for(const fig of root.querySelectorAll('.mediaPlate')){
   if(fig._retired)continue;
   fig._retired=true;
   cancelMediaSeek(fig);stopMediaWatch(fig);
   const v=fig.querySelector('video');
   if(v){
     v.pause();v.removeAttribute('src');v.removeAttribute('poster');v.load()
   }
   fig._controls=null;fig._startGif=null
 }
}
function missingMedia(fig){
 if(!fig.isConnected||fig._retired)return;
 const note=document.createElement('span');note.className='mediaFallback';note.setAttribute('role','status');
 note.textContent='配图无法加载，请检查同目录的可视化原理图文件夹';
 fig.querySelector('.mediaStage')?.replaceChildren(note);
 fig.querySelector('.mediaBar')?.remove();fig.querySelector('.mediaSteps')?.remove();
 appear(note)
}
function bindMediaPlate(fig){
 if(!fig||fig._bound)return;
 const v=fig.querySelector('.mediaVideo');
 fig._bound=true;
 if(!v){
   const image=fig.querySelector('.mediaImg');
   if(image?.complete&&!image.naturalWidth)missingMedia(fig);
   else image?.addEventListener('error',()=>missingMedia(fig),{once:true});
   return
 }
 const fallback=()=>{
   const st=fig.querySelector('.mediaStage'),p=fig.dataset.mediaPath;
   if(!st||!p||!st.contains(v)||fig._retired||!fig.isConnected)return;
   const requested=!!fig._pendingSeek||fig._requested;
   cancelMediaSeek(fig);fig._controls=null;
   if(fig.closest('#popup'))resetMagnifier();
   stopMediaWatch(fig);fig._stepEnd=null;fig._stepLockIdx=null;v.pause();
   fig.querySelectorAll('.mediaSteps,.mediaScrubWrap').forEach(x=>x.remove());
   const img=new Image();img.className='mediaImg';img.alt=v.getAttribute('aria-label')||fig.dataset.mediaTitle||'';
   if(v.poster)img.src=v.poster;
   st.replaceChildren(img);
   fig._startGif=()=>{
     if(!fig.isConnected||fig._retired)return;
     fig._startGif=null;
     fig.querySelector('.mediaPrimaryBtn')?.remove();
     const note=document.createElement('span');
     note.className='mediaFallback';note.setAttribute('role','status');
     note.textContent='当前播放 GIF，无法暂停或分步播放';
     fig.querySelector('.mediaBar')?.prepend(note);appear(note);
     img.onerror=()=>missingMedia(fig);
     img.src=p
   };
   if(requested)fig._startGif();
   if(fig.closest('#popup')){pop.querySelector('.magButton')?.remove();bindMagnifier(pop)}
 };
 if(v.error){fallback();return}
 v.addEventListener('error',fallback,{once:true});
 v.addEventListener('loadedmetadata',()=>{
   if(fig._retired||!fig.isConnected)return;
   if(Number.isFinite(v.duration)&&v.duration>0){
     fig.dataset.duration=String(v.duration);
     const sc=fig.querySelector('.mediaScrub');if(sc)sc.max=v.duration;
   }
   syncMediaPlate(fig);
 });
 v.addEventListener('play',()=>{if(!fig.isConnected||fig._retired||document.hidden){v.pause();return}syncMediaPlate(fig);startMediaWatch(fig)});
 v.addEventListener('pause',()=>{stopMediaWatch(fig);syncMediaPlate(fig)});
 v.addEventListener('ended',()=>{fig._stepEnd=null;fig._stepLockIdx=null;stopMediaWatch(fig);syncMediaPlate(fig)});
 v.addEventListener('timeupdate',()=>syncMediaPlate(fig));
 syncMediaPlate(fig);
}
function pauseAllMedia(exceptFig=null){
 document.querySelectorAll('.mediaPlate').forEach(fig=>{
   if(fig===exceptFig||fig._retired)return;
   cancelMediaSeek(fig);fig._requested=false;
   const v=fig.querySelector('.mediaVideo');
   fig._stepEnd=null;stopMediaWatch(fig);
   if(v&&!v.paused)v.pause();
   syncMediaPlate(fig);
 });
}
function mediaPlayToggle(b){
 const fig=b?.closest?.('.mediaPlate')||$('.mediaPlate');if(!fig)return;
 bindMediaPlate(fig);
 cancelMediaSeek(fig);
 if(fig._startGif){fig._startGif();return}
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 pauseAllMedia(fig);
 if(!v.paused&&!v.ended){
   fig._stepEnd=null;v.pause();syncMediaPlate(fig);return
 }
 fig._stepEnd=null;fig._stepLockIdx=null;
 const dur=Number(fig.dataset.duration)||v.duration||18;
 if(v.ended||v.currentTime>=dur-0.08){try{v.currentTime=0}catch{}}
 fig._requested=true;
 const p=v.play();if(p&&p.catch)p.catch(()=>{if(!fig._retired)syncMediaPlate(fig)});
 syncMediaPlate(fig);
}
function mediaPlayStep(b,idx){
 const fig=b?.closest?.('.mediaPlate')||$('.mediaPlate');if(!fig)return;
 bindMediaPlate(fig);
 cancelMediaSeek(fig);
 if(fig._startGif){fig._startGif();return}
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 const m=mediaByCode(fig.dataset.mediaCode);
 const steps=m?.steps||[];
 if(!steps[idx])return;
 pauseAllMedia(fig);
 const s=steps[idx];
 if(!v.paused&&!v.ended&&fig._stepLockIdx===idx&&fig._stepEnd!=null){
   fig._stepEnd=null;v.pause();syncMediaPlate(fig);return
 }
 fig._stepLockIdx=idx;
 fig._stepEnd=s.end;
 const go=()=>{
   fig._pendingSeek=null;
   if(fig._retired||!fig.isConnected||document.hidden||!fig.contains(v))return;
   try{v.currentTime=Math.max(0,s.start)}catch{}
   fig._requested=true;
 const p=v.play();if(p&&p.catch)p.catch(()=>{if(!fig._retired)syncMediaPlate(fig)});
   syncMediaPlate(fig);
 };
 if(v.readyState>=1)go();
 else{fig._pendingSeek={video:v,apply:go};v.addEventListener('loadedmetadata',go,{once:true});if(v.networkState!==2)v.load()}
}
function mediaScrubInput(inp){
 const fig=inp?.closest?.('.mediaPlate');if(!fig)return;
 bindMediaPlate(fig);
 cancelMediaSeek(fig);
 if(fig._startGif){fig._startGif();return}
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 fig._scrubbing=true;fig._stepEnd=null;fig._stepLockIdx=null;
 if(!v.paused)v.pause();
 const val=Number(inp.value)||0;
 try{v.currentTime=val}catch{}
 const dur=Number(fig.dataset.duration)||v.duration||18;
 inp.parentElement?.style.setProperty('--done',dur?val/dur:0);
 syncMediaPlate(fig);
 fig._scrubbing=false;
}
function saveMedia(code){
 const m=mediaByCode(code);
 if(!m){toast('未找到可保存的媒体文件');return}
 const a=document.createElement('a');
 a.href=m.path;a.download=m.file;
 if(location.protocol==='file:'){a.target='_blank';a.rel='noopener'}
 a.click();
 toast(location.protocol==='file:'?'已在新标签页打开 '+m.file+'（右键图片即可另存为）':'已请求保存 '+m.file)
}

function enlargeArt(targetEl){
 const plane=targetEl?.closest?.('.artbook')||$('.artbook');if(!plane)return;
 if(pop.open&&plane.closest('#popup')){dismissLayer();return}
 prepareExclusiveDialog(pop);
 trackLayer('art');
 pop.source=plane.querySelector('.zoomArt,[data-act=enlargeArt]')||plane.querySelector('button');
 if(plane.classList.contains('mediaPlate')){
   const {mediaCode:code,mediaMode:mode,mediaPath:path,mediaTitle:title}=plane.dataset;
   if(mode==='animated'&&plane.querySelector('.mediaVideo')){
     bindMediaPlate(plane);
     const r=plane.getBoundingClientRect();
     const anchor=document.createElement('div');
     anchor.className='mediaAnchor';anchor.style.height=r.height+'px';
     plane.before(anchor);
     pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(title)+'</h2><div>'+btn('saveMedia:'+code,icon('save',16)+'保存动图','plain','保存原版 GIF 动图')+ib('close','close','关闭')+'</div></div><div class="artWall mediaWall isVideoWall"></div>';
     const wall=pop.querySelector('.mediaWall');
     if(wall.moveBefore)wall.moveBefore(plane,null);else wall.append(plane);
     pop.setAttribute('aria-labelledby','popTitle');
     if(!pop.open)pop.showModal();bindMagnifier(pop);syncMediaPlate(plane);moveFrom(r,pop);
     return
   }
   pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(title)+'</h2><div>'+btn('saveMedia:'+code,icon('save',16)+'保存图片','plain','保存高清本地图片')+ib('close','close','关闭')+'</div></div>'+
     '<div class="artWall mediaWall" data-media-code="'+esc(code)+'" data-media-path="'+esc(path)+'"><img class="mediaZoomImg" src="'+esc(path)+'" data-src="'+esc(path)+'" alt="'+esc(plane.querySelector('.mediaImg')?.alt||title)+'"></div>';
   pop.setAttribute('aria-labelledby','popTitle');
   const r=plane.getBoundingClientRect();if(!pop.open)pop.showModal();bindMagnifier(pop);moveFrom(r,pop);
   return
 }
 const a=mountedPlate();
 const dark=document.documentElement.dataset.theme==='night',title=glossary?.name||a.title;
 pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(title)+'</h2><div>'+btn('saveArt',icon('save',16)+'保存图片','plain','保存当前图解为 SVG 图片')+ib('close','close','关闭')+'</div></div><div class="artWall">'+pagePlate(a,false,dark,'wall').svg+pagePlate(a,true,dark,'wall').svg+'</div>';
 pop.setAttribute('aria-labelledby','popTitle');
 const r=plane.getBoundingClientRect();if(!pop.open)pop.showModal();bindMagnifier(pop);moveFrom(r,pop)
}
