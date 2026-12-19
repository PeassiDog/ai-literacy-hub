/* Standalone layouts for reading, projection and print. Sizes are in viewBox units. */
const illustrations=new Map(),formats=new Map();
function piece(ids,kind,draw){
 for(const id of Array.isArray(ids)?ids:[ids]){
   if(illustrations.has(id))throw Error('Duplicate illustration '+id);
   illustrations.set(id,draw);formats.set(id,kind)
 }
}
function lineWrap(s,count=14){
 const width=x=>glyphUnits(x);
 if(width(s)<=count)return [s];
 const tokens=String(s).match(/[+\-−]?\d+(?:\.\d+)?(?:\s*[%℃]| *(?:个词元|小时|分钟|厘米|千瓦|秒|张|人|道|次|项|倍|度|组))?|[A-Za-z]+|./gu)||[];
 const target=Math.ceil(width(s)/count),preferred=width(s)/target;
 const lines=[];
 while(tokens.length&&width(tokens.join(''))>count){
  let cum=0,pick=1,minCost=1e7;
  for(let j=0;j<tokens.length-1;j++){
   let ch=tokens[j],next=tokens[j+1];cum+=width(ch);
   if(cum>count+.42)break;
   const cost=Math.abs(cum-preferred)+(/[，。、？！：）」”]/u.test(next)?50:0)+(/[（“「]/u.test(ch)?50:0)-(/[，。？！、]/u.test(ch)?4:0);
   if(cost<minCost){minCost=cost;pick=j+1}
  }
  lines.push(tokens.splice(0,pick).join('').trim())
 }
 if(tokens.length)lines.push(tokens.join('').trim());return lines
}
function paperTheme(dark){
 const t=stageTheme(dark);
 return {paper:t.stage,bright:t.card,deep:t.tint,gap:t.track,
   ink:t.ink,sub:t.sub,hint:t.sub,line:t.grid,a:t.blue,b:t.green,c:t.purple,warn:t.amber}
}

function assetUrl(k){return (typeof DATA!=='undefined'&&DATA.assets?.[k])||''}
function pagePlate(a,compact=false,dim=false,prefix='p'){
 const W=compact?420:980,H=compact?356:325,q=compact,prefixId=prefix+(q?'s':'l')+a.id;
 const dark=dim,p=paperTheme(dark),url=n=>'url(#'+prefixId+n+')',mid=W/2;
 const clips=[];
 const photo=(key,x,y,w,h,rad=12,border='',bw=1.5)=>{
   const src=assetUrl(key);if(!src)return box(x,y,w,h,p.deep,rad,border||p.line,bw);
   const cid=prefixId+'img'+clips.length;
   clips.push('<clipPath id="'+cid+'"><rect x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" rx="'+rad+'"/></clipPath>');
   return '<image href="'+src+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+cid+')"/>'+
     (border?box(x,y,w,h,'none',rad,border,bw):'')
 };
 const label=(x,y,t,n=q?20:22,c=p.ink,w=550,anchor='middle')=>{
  let sz=n;
  if(anchor==='middle'&&Math.abs(x-mid)<36){
    const u=glyphUnits(String(t)),avail=W-(q?26:40);
    if(u>0&&u*sz>avail)sz=Math.max(11.5,Math.floor((avail/u)*10)/10);
  }
  return tx(x,y,esc(t),sz,c,w,anchor);
 };
 const group=(x,y,text,max=13,n=21,c=p.ink,w=560,align='middle',leading=1.46)=>{
  const rows=Array.isArray(text)?text:lineWrap(text,max);
  return rows.map((t,i)=>label(x,y+(i-(rows.length-1)*.5)*n*leading,t,n,c,w,align)).join('')
 };
 const numeral=(x,y,t,c=p.ink,n=q?31:36)=>label(x,y,t,n,c,650);
 const key=(x,y,t,c=p.sub,n=q?17:19)=>label(x,y,t,n,c,530);
 const glow=(x,y,r,col=p.a)=>circ(x,y,r,col,dark?.065:.045);
 const beam=(x,y,u,v,c=p.a,t=2.2)=>ln(x,y,u,v,c,t,.67)+put(shape('M-10 -5L1 0L-10 5Z',c),u,v,1,1,Math.atan2(v-y,u-x)*180/Math.PI);
 const pin=(x,y,r,c=p.a)=>glow(x,y,r*2.2,c)+circ(x,y,r,c)+circ(x,y,r*.42,p.paper);
 const frame=(x,y,w,h,col,rad=14)=>box(x,y,w,h,p.bright,rad,col||p.line,1.35);
 const link=(x,y,u,v,col,s,ty=0)=>{
  const n=q?17:19,xx=(x+u)*.5,yy=(y+v)*.5;
  return beam(x,y,u,v,col,2)+key(xx,yy-11+ty,s,col,n);
 };
 const draw=a.word?drawWordPlate:illustrations.get(a.id);
 const canvas={n:a.id,q,W,H,mid,url,dark,p,article:a,label,numeral,key,glow,beam,pin,frame,link,group,photo,prefixId};
 const data=draw?draw(canvas):standardTrace(canvas);
 const ht=data.h||H;
 const defs='<defs>'+
 '<linearGradient id="'+prefixId+'line" x1=".09" y1=".18" x2=".86" y2=".77"><stop stop-color="'+p.a+'"/><stop offset=".47" stop-color="'+p.b+'"/><stop offset="1" stop-color="'+p.c+'"/></linearGradient>'+
 '<pattern id="'+prefixId+'dot" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".85" fill="'+p.hint+'" opacity="'+(dark?.14:.16)+'"/></pattern>'+clips.join('')+(data.defs||'')+'</defs>';
 const quoteFace='<style>@font-face{font-family:CJKQuote;src:local(&quot;PingFang SC&quot;),local(&quot;DengXian&quot;),local(&quot;SimHei&quot;);unicode-range:U+2018-201D}</style>';
 const svg='<svg xmlns="'+document.documentElement.namespaceURI.replace('1999/xhtml','2000/svg')+'" viewBox="0 0 '+W+' '+ht+'" data-paper="'+(dark?'dark':'light')+'" class="vectorPlate '+(q?'narrowPlate':'widePlate')+'" font-family="CJKQuote, PingFang SC, DengXian, Microsoft YaHei, Noto Sans SC, sans-serif" role="img" aria-label="'+esc(a.figure_text)+'">'+quoteFace+defs+
 box(0,0,W,ht,p.paper,q?20:24)+(data.clear?'':box(0,0,W,ht,url('dot'),q?20:24))+
 data.art+'</svg>';
 return {w:W,h:ht,svg,kind:a.word?.lens.plot||formats.get(a.id)||'trace'}
}
function mediaFor(a,w){
 const m=typeof DATA!=='undefined'&&DATA.media;
 if(!m)return null;
 if(w&&m.byWord?.[w.id])return m.byWord[w.id];
 if(w&&w.lens?.mediaWord&&m.byWord?.[w.lens.mediaWord])return m.byWord[w.lens.mediaWord];
 if(a&&!a.word&&m.byArticle?.[a.id])return m.byArticle[a.id];
 return null
}
function hasAnimMedia(a){
 const m=mediaFor(a,null);
 return m?m.mode==='animated':!!a?.animation
}
function mediaByCode(code){
 return (typeof DATA!=='undefined'&&DATA.media?.gallery?.find(x=>x.code===code))||null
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
 if(!fig)return;
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 const m=mediaByCode(fig.dataset.mediaCode);
 const steps=m?.steps||[];
 const dur=Number(fig.dataset.duration)||v.duration||18;
 const playing=!v.paused&&!v.ended;
 const t=Math.min(dur,Math.max(0,v.currentTime||0));
 const playBtn=fig.querySelector('[data-act="mediaPlay"]');
 if(playBtn){
   const lbl=playing?'暂停':'开始';
   if(playBtn.dataset.state!==lbl){
     playBtn.dataset.state=lbl;
     playBtn.innerHTML=icon(playing?'pause':'play',15,true)+'<span>'+lbl+'</span>';
     playBtn.setAttribute('aria-label',playing?'暂停播放':'开始播放动图');
     playBtn.title=playing?'暂停播放':'开始播放动图';
   }
 }
 const scrub=fig.querySelector('.mediaScrub');
 if(scrub&&!fig._scrubbing){
   if(dur&&Number(scrub.max)!==dur)scrub.max=dur;
   scrub.value=t.toFixed(2);
   scrub.parentElement?.style.setProperty('--done',dur?t/dur:0);
 }
 const idx=mediaStepIdx(steps,t,playing,fig._stepLockIdx);
 fig.querySelectorAll('.mediaCue').forEach((c,i)=>c.setAttribute('aria-pressed',String(i===idx)));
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
function bindMediaPlate(fig){
 if(!fig||fig._bound)return;
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 fig._bound=true;
 const fallback=()=>{
   const st=fig.querySelector('.mediaStage'),p=fig.dataset.mediaPath;
   if(!st||!p||!st.contains(v))return;
   if(fig.closest('#popup'))resetMagnifier();
   stopMediaWatch(fig);fig._stepEnd=null;fig._stepLockIdx=null;v.pause();
   fig.querySelectorAll('.mediaSteps,.mediaPrimaryBtn,.mediaScrubWrap').forEach(x=>x.remove());
   const note=document.createElement('span');
   note.className='mediaFallback';note.setAttribute('role','status');
   note.textContent='当前播放 GIF，无法暂停或分步播放';
   fig.querySelector('.mediaBar')?.prepend(note);
   const img=new Image();img.className='mediaImg';img.alt=v.getAttribute('aria-label')||fig.dataset.mediaTitle||'';
   img.onerror=()=>{note.textContent='配图无法加载，请检查同目录的可视化原理图文件夹';img.remove();fig.querySelector('.mediaTools')?.remove()};
   st.replaceChildren(img);img.src=p;
   if(fig.closest('#popup')){pop.querySelector('.magButton')?.remove();bindMagnifier(pop)}
 };
 if(v.error){fallback();return}
 v.addEventListener('error',fallback,{once:true});
 v.addEventListener('loadedmetadata',()=>{
   if(Number.isFinite(v.duration)&&v.duration>0){
     fig.dataset.duration=String(v.duration);
     const sc=fig.querySelector('.mediaScrub');if(sc)sc.max=v.duration;
   }
   syncMediaPlate(fig);
 });
 v.addEventListener('play',()=>{syncMediaPlate(fig);startMediaWatch(fig)});
 v.addEventListener('pause',()=>{stopMediaWatch(fig);syncMediaPlate(fig)});
 v.addEventListener('ended',()=>{fig._stepEnd=null;fig._stepLockIdx=null;stopMediaWatch(fig);syncMediaPlate(fig)});
 v.addEventListener('timeupdate',()=>syncMediaPlate(fig));
 syncMediaPlate(fig);
}
function pauseAllMedia(exceptFig=null){
 document.querySelectorAll('.mediaPlate').forEach(fig=>{
   if(fig===exceptFig)return;
   const v=fig.querySelector('.mediaVideo');
   fig._stepEnd=null;stopMediaWatch(fig);
   if(v&&!v.paused)v.pause();
   syncMediaPlate(fig);
 });
}
function mediaPlayToggle(b){
 const fig=b?.closest?.('.mediaPlate')||$('.mediaPlate');if(!fig)return;
 bindMediaPlate(fig);
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 pauseAllMedia(fig);
 if(!v.paused&&!v.ended){
   fig._stepEnd=null;v.pause();syncMediaPlate(fig);return
 }
 fig._stepEnd=null;fig._stepLockIdx=null;
 const dur=Number(fig.dataset.duration)||v.duration||18;
 if(v.ended||v.currentTime>=dur-0.08){try{v.currentTime=0}catch{}}
 const p=v.play();if(p&&p.catch)p.catch(()=>{});
 syncMediaPlate(fig);
}
function mediaPlayStep(b,idx){
 const fig=b?.closest?.('.mediaPlate')||$('.mediaPlate');if(!fig)return;
 bindMediaPlate(fig);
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
   try{v.currentTime=Math.max(0,s.start)}catch{}
   const p=v.play();if(p&&p.catch)p.catch(()=>{});
   syncMediaPlate(fig);
 };
 if(v.readyState>=1)go();
 else{v.addEventListener('loadedmetadata',go,{once:true});v.load()}
}
function mediaScrubInput(inp){
 const fig=inp?.closest?.('.mediaPlate');if(!fig)return;
 bindMediaPlate(fig);
 const v=fig.querySelector('.mediaVideo');if(!v)return;
 fig._scrubbing=true;fig._stepEnd=null;fig._stepLockIdx=null;
 if(!v.paused)v.pause();
 const val=Number(inp.value)||0;
 try{v.currentTime=val}catch{}
 const dur=Number(fig.dataset.duration)||v.duration||18;
 inp.parentElement?.style.setProperty('--done',dur?val/dur:0);
 fig._scrubbing=false;
 syncMediaPlate(fig);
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
function explainPlate(a){
 const m=mediaFor(a,null);
 if(m)return renderMediaFigure(m,(a.title||'')+(a.figure_text?'：'+a.figure_text:''));
 if(a.animation)return '<ol class="sequenceNotes">'+a.example.map((e,j)=>'<li><i>'+(j+1)+'</i><span>'+esc(e)+'</span></li>').join('')+'</ol>';
 const dim=document.documentElement.dataset.theme==='night';
 const wide=pagePlate(a,false,dim),narrow=pagePlate(a,true,dim);
 return '<figure class="artbook" data-kind="'+wide.kind+'" data-id="'+a.id+'">'+wide.svg+narrow.svg+ib('enlargeArt','expand','放大图解','zoomArt',17)+'</figure>'
}
function redrawPlates(){
 if(typeof page!=='undefined'&&page==='films')for(const poster of $$('.poster')){
    const unit=U[poster.dataset.act.split(':')[1]];if(unit?.animation){const sheet=poster.querySelector('svg.sheet');if(sheet)sheet.outerHTML=filmCover(scenes[unit.animation])}
 }
 const sheet=$('.entryPage .artbook:not(.mediaPlate)');
 if(!sheet)return;
 const a=mountedPlate(),night=document.documentElement.dataset.theme==='night';
 for(const compact of [false,true]){
   const drawing=sheet.querySelector(compact?'.narrowPlate':'.widePlate');
   if(drawing)drawing.outerHTML=pagePlate(a,compact,night).svg
 }
}
function standardTrace({q,W,H,mid,p,article,label,group,beam,pin}){
 const part=article.example;
 return {art:part.map((s,j)=>{
   const x=q?44:178+313*j,y=q?65+111*j:95;
   return pin(x,y,9,p.a)+group(q?76:x,q?y+6:175,s,q?15:12,21,p.ink,560,q?'start':'middle')+(j<2?beam(x+(q?0:21),y+(q?21:0),x+(q?0:288),y+(q?85:0),p.hint,1.6):'')
 }).join('')}
}
piece('x15','network',({q,p,W,H,label,key,beam,frame,glow,pin,url,prefixId})=>{
 const h=q?370:356;
 const X=q?206:449,Y=q?162:132,R=q?41:61;
 let g='';
 const planet=(x,y,r,name,kind)=>{
   let v=glow(x,y,r*1.6,kind==='sun'?p.warn:p.a)+glow(x,y,r*1.21,kind==='sun'?p.warn:p.a)+circ(x,y,r,url(kind));
   if(kind==='globe'){
    for(let j=-2;j<=2;j++){
     const u=j/3,w=r*Math.sqrt(1-u*u);
     v+=path('M'+(x-w)+' '+(y+u*r)+'q'+w+' '+(-u*r*.34)+' '+(w*2)+' 0','#bdf4ff',1,.7);
     v+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r*Math.abs((j+3)*.156)+'" ry="'+r+'" stroke="#b4efff" stroke-width="1" opacity=".47" fill="none"/>'
    }
    v+=circ(x,y,r,'none',1,'#a1fcff',1.7);
   }
   return v+label(x,y+r+(q?27:36),name,q?19:23,p.ink,580)
 };
 const defs=[['globe','#9affee','#2789da','#13286d'],['moon','#f6f6ff','#a7bfdf','#445270'],['sun','#fff9cd','#ffc456','#e7832a']].map(([n,a,b,c])=>'<radialGradient id="'+prefixId+n+'" cx=".29" cy=".22" r=".82"><stop stop-color="'+a+'"/><stop offset=".69" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>').join('');
 const mx=q?49:104,sx=q?366:856,r=q?19:31,s=q?29:52;
 g+=planet(mx,Y,r,'月球','moon')+planet(X,Y,R,'地球','globe')+planet(sx,Y,s,'太阳','sun');
 const l=mx+r+11,u=X-R-11,v=X+R+11,z=sx-s-11;
 g+=beam(l,Y,u,Y,p.a)+key((l+u)/2,Y-15,'绕行',p.a,q?17:21)+beam(v,Y,z,Y,p.a)+key((v+z)/2,Y-15,'绕行',p.a,q?17:21);
 const b=q?49:299;
 if(q)g+=beam(X,110,X,70,p.b)+key(X+40,97,'属于',p.b,17);
 else g+=beam(X+70,Y+63,X+213,b-12,p.b)+key(X+171,227,'属于',p.b,21);
 const bx=q?X:X+280;
 g+=frame(bx-59,b-24,118,48,p.b,24)+label(bx,b+8,'行星',22,p.b,590);
 g+=key(q?210:171,q?323:321,'地球 · 一个节点，三条关系',p.sub,q?17:19);
 return {art:g,defs,h}
});

const tilesData={
 
 'u7j-3':['计算题 · 每格代表一题',['甲组',9,10],['乙组',90,100],'甲组每错一题影响 10 个百分点，乙组每错一题影响 1 个百分点。'],
 'u8j-1':['校园植物识别小程序四组实测 · 跑通不等于认准',['正常返回结果',4,4],['认对真实品种',3,4],'4 次全部顺利弹出名字无闪退，但冬青被错认成了女贞。']
};
piece(['u7j-3','u8j-1'],'parts',({n,q,p,key,W,mid,label,numeral,group})=>{
 const [title,...rest]=tilesData[n],h=q?404:365;
 let g=key(mid,q?36:44,title,p.sub,q?18:21);
 for(let j=0;j<2;j++){
   const [name,good,total]=rest[j],c=j?p.b:p.a,percent=Math.round(good*100/total);
   const x=q?33:68+473*j,y=q?86+(n==='u7j-3'?110:140)*j:109,w=q?352:376;
   const info=name+'　'+good+' / '+total;
   g+=label(x,y,info,q?21:24,p.ink,575,'start')+label(x+w,y,percent+'%',q?25:33,c,660,'end');
   const dense=Math.max(rest[0][2],rest[1][2])>20,cols=dense?20:total<10?total:10,rows=Math.ceil(total/cols),dx=w/cols,space=dense?3:5,dy=dense?Math.min(20,(q?91:118)/5):q?30:44;
   for(let k=0;k<total;k++){
    let u=x+dx*(k%cols),v=y+21+Math.floor(k/cols)*dy;
    g+=box(u,v,dx-space,dy-space,k<good?c:p.gap,Math.max(2,dy*.13),'none',0,k<good?.95:1);
    if(k>=good)g+=ln(u+4,v+dy-space-4,u+dx-space-4,v+4,p.hint,Math.max(1.1,dy*.056),.74)
   }
 }
 if(!q)g+=ln(mid,93,mid,253,p.line,1.3);
 g+=group(mid,q?h-47:h-38,rest[2],q?19:38,q?18:22,p.sub,530);
 return{art:g,h,clear:true}
});
piece('u7h-1','evidence',({q,W,mid,p,label,frame,group})=>{
 const h=q?485:359;
 let art=label(q?mid-15:mid,q?38:51,'证据强弱对比 · 口头印象与对照评测（教学示意）',q?17.5:24,p.ink,630);
 const columns=[
  ['弱证据 · 口头印象','我试了两篇感觉很准','样本仅 2 例 · 无统一标准'],
  ['较强证据 · 对照评测（示意）','假设 AI 与老师各评 200 篇','178 篇同级，一致率 89%（一致≠正确）']
 ];
 columns.forEach(([title,example,scope],i)=>{
   const x=q?22:38+461*i,y=q?63+151*i:85,w=q?376:443,height=q?138:171,c=i?p.b:p.warn;
   const center=x+w/2;
   art+=frame(x,y,w,height,p.line,16)+ln(x+20,y+23,x+20,y+height-23,c,4);
   art+=label(center,y+(q?34:41),title,q?18:21,c,610)
       +label(center,y+(q?75:93),example,q?20:24,p.ink,635)
       +label(center,y+(q?112:139),scope,q?16.5:19,p.sub,540)
 });
 const reason='判断结论是否可靠，要看样本规模、对照方法与适用边界；评分一致不等于客观准确。';
 art+=group(mid,q?407:314,reason,q?18:42,q?17:20,p.sub,540);
 return {h,art,clear:true}
});
piece(['u2p-4','u2h-5','u10h-1'],'scale',({n,q,W,H,mid,p,label,key,group,beam,numeral,glow,frame,pin})=>{
 const spec={
  'u2p-4':['同一张成图用三次',['重复生成','三次都重算','3 次生成',3],['保留成图','后两次读取','1 次生成',1],'少生成 2 次。读取文件本身也会用电。'],
  'u2h-5':['计算题 · 单次用电 × 次数',['原来','1 度 × 10 次','10 度',10],['后来','0.5 度 × 30 次','15 度',15],'每次少用一半，总用电却多了 5 度。'],

  'u10h-1':['计算题 · 每次多等 2 秒',['100 次','2 × 100','200 秒',200],['1 万次','2 × 10000','2 万秒',20000],'总计约 5 小时 33 分，分散在一万次等待中。'],

 }[n];
 const h=q?373:334,peak=Math.max(spec[1][3],spec[2][3]);
 let g=label(mid,q?40:51,spec[0],q?18:22,p.sub,550);
 for(let j=0;j<2;j++){
   const [l,calc,amount,v]=spec[j+1],y=q?98+j*102:130+86*j,c=j?p.b:p.a;
   g+=label(q?32:55,y,l,q?20:23,p.ink,610,'start')+key(q?198:292,y,calc,p.sub,q?18:22)+label(q?387:912,y,amount,q?21:26,c,640,'end');
   const x=q?34:414,base=x,w=q?349:330;
   const y1=q?y+31:y-9;
   g+=ln(x,y1,x+w,y1,p.gap,14);
   const end=x+(w-5)*v/peak;
   if(n!=='u10h-1'||j)g+=ln(base,y1,end,y1,c,14);
   else g+=box(base,y1-7,(w-5)*v/peak,14,c,1)
 }
 g+=group(mid,q?318:292,spec[3],q?19:42,q?18:21,p.sub,550);
 return {art:g,h,clear:true}
});

/* Two branches of the same starting point. Every link has a named operation. */
const forks={
 'u1j-1':['一次答题','能够记录','实际用了多久','本次用时','不能据此断定','不擅长数学','证据不足','一次表现不能定义一个人。'],
 'u4h-6':['客服任务分工','重复留言初分','系统先分报修与咨询','减少机械归类','模糊复杂案例','转交人工客服复核','守住处理质量','岗位中各项任务的比重随人机协作改变。'],
 'u10h-5':['批改写稿权衡','短期视角','本次总用时变化','连校对算总用时','长期视角','撤掉工具独立做题','另做新题复验','短期省时与长期能力须分别检查。'],

 'u4h-1':['公共服务','线上入口','有网络和设备','在线办理','无法联网','检查替代入口','能否线下办','比较两条途径需要的条件，核实谁还能完成。'],
};
piece(Object.keys(forks),'fork',({n,q,p,W,H,mid,label,key,frame,beam,group,glow,pin})=>{
 const [origin,...data]=forks[n],h=q?390:327;
 let g='';
 if(q){
   g+=label(210,44,origin,23,p.ink,650);
   g+=path('M210 61V82M97 103V82H323V103',p.line,2.5);
   for(let j=0;j<2;j++){
     const x=107+206*j,c=j?p.b:p.a;
     g+=pin(x,106,6,c)+label(x,151,data[j*3],Math.min(21,185/glyphUnits(data[j*3])),c,625);
     g+=group(x,205,data[j*3+1],9,18,p.sub,520)+beam(x,236,x,253,c,1.8);
     g+=label(x,289,data[j*3+2],Math.min(23,186/glyphUnits(data[j*3+2])),p.ink,640);
   }
   g+=group(mid,343,data[6],18,17,p.sub,510)
 }else{
   g+=glow(151,140,102,p.a)+glow(151,140,80,p.a);
   g+=label(151,149,origin,Math.min(24,209/glyphUnits(origin)),p.ink,645);
   for(let j=0;j<2;j++){
    const y=76+126*j,c=j?p.b:p.a;
    const d='M265 141C302 141 274 '+y+' 327 '+y;
    g+=path(d,c,2,.75)+pin(329,y,6,c);
    g+=label(364,y+8,data[j*3],22,c,590,'start')+label(641,y+8,data[j*3+1],Math.min(22,209/glyphUnits(data[j*3+1])),p.sub,520);
    g+=beam(752,y,790,y,c,1.8)+label(877,y+8,data[j*3+2],Math.min(23,171/glyphUnits(data[j*3+2])),p.ink,620);
   }
   g+=ln(70,259,910,259,p.line,1.3)+key(490,302,data[6],p.sub,21)
 }
 return {art:g,h}
});

/* Evidence first. The marked part of the source remains visible while the
   small change is isolated, so no one has to recall the previous wording. */
const revisions={
 'u6j-3':['2026 年素养框架 · 核对表头和单位','待核对说法','36 项指标','原文实为 12 项指标','12 × 3 = |36| 条学段要求','每项指标在小学、初中、高中各列一条，36 指学段要求数。'],
 'u7p-4':['使用指南 · 漏掉限定词会改变范围','漏词错写版本','禁止小学生使用（|漏掉独自|）','完整国家原文','禁止学生|独自|使用开放式生成','漏掉独自会把限制错误扩大；原文允许教师课内适当辅助。'],
 'u11p-4':['待检验绝对说法 · 所有会飞的动物都是鸟', '真实反例记录', '蝙蝠会飞却是|哺乳动物|', '能作出的判断', '绝对说法|不成立|', '一条反例即可推翻全都对，但不能由此推出全都错。'],
 'u7j-6':['按不同问题并列查阅两份国家文件','能怎么用 · 2025 使用指南','查|生成工具使用范围|','要学什么 · 2026 素养框架','查|各学段素养要求|','两份文件并列互补而非替代，引用时分别标明版本与条款。'],
 'u4j-1':['原文 · The bank is covered in grass.（grass 是草）','按常见意思直译','银行|上长满了草','结合长草线索复核','河岸|上长满了草','bank 一词多义，长草这条线索支持译成河岸。'],
 'u2h-8':['关键系统升级上线前（例：成绩整理系统）', '变更前留备份', '封存稳定旧版与备份', '遇异常（如漏掉整列）', '立即急停并切回旧版', '事前设清停止条件并演练恢复，把控制权握在人手里。'],

 'u8p-4':['教室智能垃圾箱 · 2 个反光塑料瓶被误认成易拉罐', '直接按识别数统计', '易拉罐|被多算成 6 个|', '定位修错后再重算', '易拉罐|恢复为 4 个|', '顺着流水线找回首次误判的视觉环节，先改错行再重算总数。'],
};
function spanLine(env,x,y,source,shade,limit){
 const {q,p,label}=env;
 const parts=source.split('|'),raw=parts.join(''),leftFirst=parts.length===2&&!/[，、＋]/.test(parts[0])&&
 (parts[0].length<parts[1].length||/^[0-9]|银行|河岸|全体|回答者|校牌|月/.test(parts[0]));
 const pick=parts.length===3?1:parts.length===2?(leftFirst?0:1):-1;
 const size=Math.min(q?24:28,limit/(glyphUnits(raw)+.36));
 let x0=x-glyphUnits(raw)*size/2,g='';
 parts.forEach((s,k)=>{
  if(!s)return;
  const w=glyphUnits(s)*size,c=k===pick;
  if(c)g+=box(x0-3,y-size*.97,w+6,size*1.42,shade,6,'none',1,.085)+ln(x0+1,y+size*.39,x0+w-1,y+size*.39,shade,2);
  g+=label(x0,y,s,size,c?shade:p.ink,c?630:540,'start');x0+=w;
 });return g
}
piece(Object.keys(revisions),'edit',env=>{
 const {q,W,n,p,label,mid,key,beam,group}=env, [start,a,x,b,y,reason]=revisions[n];
 const h=q?372:291;
 let g=group(mid,q?43:49,start,q?19:42,q?18:21,p.sub,540);
 const l=q?mid:240,r=q?mid:742;
 const top=q?99:99,end=q?222:99;
 g+=key(l,top,a,p.sub)+spanLine(env,l,top+45,x,p.warn,q?358:397)+key(r,end,b,p.b)+spanLine(env,r,end+45,y,p.b,q?358:397);
 g+=n==='u7j-6'?(q?ln(60,181,360,181,p.line,1.3):ln(mid,86,mid,168,p.line,1.5)):(q?beam(mid,169,mid,193,p.hint,1.8):beam(471,130,517,130,p.hint,1.8));
 g+=ln(q?27:61,h-84,W-(q?27:61),h-84,p.line,1.2);
 g+=group(mid,h-(q?39:33),reason,q?18:41,q?17:21,p.sub,520);
 return {art:g,h,clear:true}
});

/* Small specimens are plotted in a single, comparable coordinate space. */
function stripLayout(env,data,draw,compare=false){
 const {W,mid,q,p,label,group,key,beam}=env;
 let g='';const h=q?413:312;
 data.forEach(([title,word],j)=>{
   const x=q?93:170+320*j,y=q?66+133*j:134;
   g+=put(draw(j),x,y,q?.68:1);
   if(q){
    g+=label(190,y-16,title,18,p.sub,530,'start')+group(190,y+27,word,10,19,p.ink,570,'start',1.32)
   }else{
    g+=key(x,48,title,p.sub,20)+group(x,249,word,12,22,p.ink,580)
   }
   if(j<2){
    if(compare)g+=q?ln(27,y+66,389,y+66,p.line,1):ln(x+160,61,x+160,255,p.line,1.3);
    else g+=q?beam(94,y+47,94,y+77,p.hint,1.8):beam(x+133,135,x+181,135,p.hint,1.8);
   }
 });
 return {art:g,h}
}
function spectrumMini(p,key='hello'){
 return microform(lessonSound(key),-98,0,196,50,p.b,61)
}
function neuralBadge(p,ins=4){
 let v='';
 const nodes=Array.from({length:3},(_,j)=>Array.from({length:[ins,5,2][j]},(_,i)=>[-78+78*j,(i-([ins,5,2][j]-1)/2)*25]));
 for(let j=0;j<2;j++){
   nodes[j].forEach(([x,y],i)=>nodes[j+1].forEach(([u,w],k)=>v+=ln(x,y,u,w,j?p.b:p.a,(i+k)%2?1.4:2,(i+k)%2?.32:.64)))
 }
 nodes.forEach((row,j)=>row.forEach(([x,y])=>v+=circ(x,y,10,p.paper,1,[p.a,p.b,p.c][j],2.2)+circ(x,y,4,[p.a,p.b,p.c][j])));
 return v
}
/* 04 识别、预测与生成：三幅实景摄影/精绘卡片 + HUD 识别框与趋势叠加 */
piece('u3p-2','functions',env=>{
 const {q,W,mid,p,label,key,frame,photo}=env;
 const h=q?560:406;
 let g=label(mid,q?34:40,'人工智能最常见的三类本领',q?19:23,p.ink,660);
 const cards=[
   {t:'识别',sub:'认出眼前已有的事物',img:'ch1_04_cat',c:p.a,badge:'认出：橘猫 99%',foot:'窗台照片 → 框出橘猫'},
   {t:'预测',sub:'按规律估出未知走势',img:'ch1_04_weather_sky',c:p.c,badge:'明早降雨 80%',foot:'云层气压走势 → 降雨概率'},
   {t:'生成',sub:'按文字创作全新画作',img:'ch1_04_lighthouse',c:p.b,badge:'夕阳下的海边灯塔',foot:'文字要求 → 画出全新海景'}
 ];
 const drawOverlay=(j,x,y,w,ih,c)=>{
   if(j===0){
     const bx=x+w*.24,by=y+ih*.11,bw=w*.46,bh=ih*.80;
     return box(bx,by,bw,bh,'none',8,'#38BDF8',2.4)+
       path('M'+bx+' '+(by+16)+'V'+by+'H'+(bx+16)+'M'+(bx+bw)+' '+(by+16)+'V'+by+'H'+(bx+bw-16)+'M'+bx+' '+(by+bh-16)+'V'+(by+bh)+'H'+(bx+16)+'M'+(bx+bw)+' '+(by+bh-16)+'V'+(by+bh)+'H'+(bx+bw-16),'#FFFFFF',2.6)+
       box(bx,by-2,108,24,'#0284C7',6)+label(bx+54,by+15,'橘猫 · 99%',13,'#FFFFFF',680)
   }
   if(j===1){
     const gx=x+14,gy=y+ih-48,gw=w-28;
     const pts=[[gx+10,gy+26],[gx+gw*.33,gy+20],[gx+gw*.62,gy+8],[gx+gw*.90,gy-6]];
     return box(gx-4,gy-18,gw+8,56,'rgba(15,23,42,.68)',10,'rgba(255,255,255,.22)',1)+
       path('M'+pts[0][0]+' '+pts[0][1]+'L'+pts[1][0]+' '+pts[1][1]+'L'+pts[2][0]+' '+pts[2][1],'#93C5FD',2.6)+
       path('M'+pts[2][0]+' '+pts[2][1]+'L'+pts[3][0]+' '+pts[3][1],'#FBBF24',2.8,1,'5 4')+
       pts.slice(0,3).map(([px,py])=>circ(px,py,3.5,'#93C5FD')).join('')+
       circ(pts[3][0],pts[3][1],4.8,'#FBBF24',1,'#FFF',1.4)+
       label(gx+gw*.5,gy+30,'未来 12 小时降雨概率升至 80%',12.5,'#F8FAFC',620)
   }
   return box(x+12,y+10,w-24,28,'rgba(15,23,42,.74)',14,'rgba(94,234,212,.55)',1.2)+
     label(x+w/2,y+29,'提示：夕阳下的海边灯塔',13,'#5EEAD4',640)
 };
 cards.forEach((item,j)=>{
   if(q){
     const y=56+j*156;
     g+=frame(18,y,384,144,p.line,16);
     g+=photo(item.img,28,y+12,162,120,12,item.c,1.6)+drawOverlay(j,28,y+12,162,120,item.c);
     g+=box(204,y+16,58,24,item.c,12,'none',0,.15)+label(233,y+33,item.t,15,item.c,700);
     g+=label(204,y+64,item.sub,16.5,p.ink,630,'start');
     g+=label(204,y+94,item.foot,14.5,p.sub,530,'start');
     g+=box(204,y+108,184,24,p.deep,8,item.c,1.1)+label(296,y+124,item.badge,13,item.c,640);
   }else{
     const x=34+j*310,w=292,y=62,ih=194;
     g+=frame(x,y,w,300,p.line,18);
     g+=box(x+16,y+14,68,28,item.c,14,'none',0,.14)+label(x+50,y+33,item.t,17,item.c,700);
     g+=label(x+96,y+33,item.sub,15.5,p.sub,560,'start');
     g+=photo(item.img,x+14,y+52,w-28,ih,13,item.c,1.6)+drawOverlay(j,x+14,y+52,w-28,ih,item.c);
     g+=label(x+w/2,y+276,item.foot,16.5,p.ink,610);
   }
 });
 g+=key(mid,h-18,q?'三者常联手：大模型写新句也靠一步步预测下一词。':'三者常配合工作：给陌生照片分类用到预测，大模型写新句子也靠一步步预测下一词。',p.sub,q?14.5:17.5);
 return {art:g,h,clear:true}
});

/* 03 输入、处理与输出：实拍番茄炒蛋照片分两路处理（彻底告别语音重复） */
piece('u9p-5','pipeline',env=>{
 const {q,W,mid,p,label,key,frame,beam,photo}=env;
 const h=q?512:382;
 let g=label(mid,q?34:40,'同一张菜品实拍照片 · 选不同处理程序得到不同结果',q?17:23,p.ink,660);
 if(q){
   g+=key(mid,64,'1. 输入（同一张餐桌照片）',p.a,15.5);
   g+=photo('ch1_03_dish',mid-116,74,232,124,14,p.a,1.8);
   g+=path('M150 202V222H106V238M270 202V222H314V238',p.a,2.1);
   [
     {cx:106,c:p.b,t:'处理 A：热量估算',s:'分析菜量与食材比例',out:'约 380 千卡'},
     {cx:314,c:p.c,t:'处理 B：菜谱识别',s:'辨认菜品并匹配做法',out:'番茄炒蛋 · 3步'}
   ].forEach(b=>{
     g+=frame(b.cx-94,240,188,88,b.c,13)+label(b.cx,272,b.t,16,b.c,670)+key(b.cx,302,b.s,p.sub,14);
     g+=beam(b.cx,332,b.cx,362,b.c,2.1);
     g+=frame(b.cx-94,366,188,64,b.c,13)+label(b.cx,404,b.out,18.5,b.c,700);
   });
   g+=key(mid,470,'输入材料一模一样，结果取决于中间选了哪种处理程序。',p.sub,15);
 }else{
   g+=key(162,74,'输入 · 同一张原始照片',p.a,17.5)+key(508,74,'处理 · 对照片做不同分析',p.sub,17.5)+key(826,74,'输出 · 完全不同的结果',p.sub,17.5);
   g+=frame(36,92,252,216,p.a,16)+photo('ch1_03_dish',48,104,228,158,12,p.line,1.2)+label(162,289,'番茄炒蛋实拍照片',17,p.ink,630);
   const rows=[
     {ry:146,c:p.b,t:'处理 A：营养热量估算',s:'识别番茄与鸡蛋分量，换算热量',o1:'约 380 千卡',o2:'营养参考数值'},
     {ry:258,c:p.c,t:'处理 B：菜谱做法识别',s:'认出菜品名称，调出家庭烹饪步骤',o1:'番茄炒蛋',o2:'备料 → 炒蛋 → 炒匀'}
   ];
   rows.forEach(r=>{
     g+=path('M292 200C332 200 326 '+r.ry+' 364 '+r.ry,r.c,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.c),368,r.ry);
     g+=frame(374,r.ry-44,274,88,r.c,15)+label(511,r.ry-9,r.t,19.5,r.c,670)+key(511,r.ry+22,r.s,p.sub,15.5);
     g+=beam(652,r.ry,702,r.ry,r.c,2.4);
     g+=frame(708,r.ry-44,236,88,r.c,15)+label(826,r.ry-7,r.o1,23,r.c,700)+key(826,r.ry+24,r.o2,p.sub,15);
   });
   g+=ln(46,334,934,334,p.line,1.2)+key(mid,360,'同一张菜品照片交给不同程序，分别输出热量数值与烹饪菜谱。',p.sub,17.5);
 }
 return {art:g,h,clear:true}
});

/* 05 语音合成：精工深色声学合成台（双多音词语境 → 音调声波带 → 柔美发声） */
piece('x02','tts',env=>{
 const {q,W,mid,p,label,key,frame}=env;
 const h=q?476:376;
 let g=box(0,0,W,h,'#0B1528',q?20:24);
 g+=label(mid,q?34:40,'语音合成：先结合前后字定读音与停顿，再生成平滑声波',q?16.5:22, '#F8FAFC',660);
 const smoothRibbon=(x,y,w,amp,col,freq,phase)=>{
   let pts=[];
   for(let k=0;k<=48;k++){
     const u=k/48,envl=Math.sin(Math.PI*u);
     const dy=Math.sin(u*Math.PI*freq+phase)*amp*envl;
     pts.push([r2(x+u*w),r2(y+dy)])
   }
   const d=pts.map(([px,py],i)=>(i?'L':'M')+px+' '+py).join('');
   return path(d,col,8,.16)+path(d,col,2.8,.95)
 };
 const rows=[
   {pre:'音',poly:'乐',py:'yīn yuè',tone:'柔和连读',col:'#38BDF8',freq:8,ph:0},
   {pre:'快',poly:'乐',py:'kuài lè',tone:'轻快收尾',col:'#34D399',freq:11,ph:1.4}
 ];
 if(q){
   rows.forEach((r,j)=>{
     const y=62+j*156;
     g+=box(18,y,384,140,'#132340',15,r.col,1.5);
     g+=box(32,y+18,96,54,'#0E1A30',11,'#273E63',1.2)+label(64,y+54,r.pre,28,'#E2E8F0',600)+box(82,y+24,38,42,r.col,8,'none',0,.2)+label(101,y+54,r.poly,28,r.col,720);
     g+=label(192,y+44,r.py,24,r.col,700)+label(192,y+68,r.tone,14,'#94A3B8',540);
     g+=box(262,y+18,126,54,'#0E1A30',11,r.col,1.2)+smoothRibbon(272,y+45,106,18,r.col,r.freq,r.ph);
     g+=label(210,y+114,j===0?'跟着音字读 yuè → 生成平缓柔美的音乐人声':'跟着快字读 lè → 生成明快上扬的快乐人声',14,'#CBD5E1',550);
   });
   g+=box(40,382,340,48,'#132340',24,'#38BDF8',1.6)+smoothRibbon(64,406,110,12,'#38BDF8',10,0)+label(268,412,'点击下方按钮试听合成人声',15,'#F8FAFC',640);
 }else{
   g+=label(144,74,'1. 结合前后字辨认多音字',16.5,'#94A3B8',580)+label(420,74,'2. 标定读音与轻重声调',16.5,'#94A3B8',580)+label(760,74,'3. 合成连续起伏的自然声波',16.5,'#94A3B8',580);
   rows.forEach((r,j)=>{
     const cy=148+j*118;
     g+=box(42,cy-48,204,96,'#132340',15,'#273E63',1.3);
     g+=label(122,cy+12,r.pre,38,'#F8FAFC',620,'end')+box(134,cy-28,54,56,r.col,11,'none',0,.18)+label(161,cy+12,r.poly,38,r.col,740);
     g+=path('M252 '+cy+'H296',r.col,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.col),300,cy);
     g+=box(306,cy-48,228,96,'#132340',15,r.col,1.6)+label(420,cy-4,r.py,28,r.col,720)+label(420,cy+28,'语境定音 · '+r.tone,15.5,'#CBD5E1',540);
     g+=path('M540 '+cy+'H584',r.col,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.col),588,cy);
     g+=box(594,cy-48,342,96,'#0F1D36',15,r.col,1.4)+
       ln(614,cy,916,cy,'#273E63',1.2)+
       smoothRibbon(614,cy,302,32,r.col,r.freq,r.ph)+
       smoothRibbon(614,cy,302,16,'#F8FAFC',r.freq*1.7,r.ph+1.1);
   });
   g+=label(mid,346,'先看清多音字与停顿，再把拼音节奏合成为连续平滑的人声波形（下方按钮可直接试听）',17,'#94A3B8',540);
 }
 return {art:g,h,clear:true}
});

/* 06 样本与标签：真实垃圾分类实物照 + 标准标签（彻底告别像素 2） */
piece(['u3p-6'],'signal',env=>{
 const {q,W,mid,p,label,key,frame,photo}=env;
 const h=q?518:374;
 let g=label(mid,q?34:40,'每张真实实物照片（样本）配上人工答案（标签）= 训练数据',q?16.5:22,p.ink,660);
 const items=[
   {img:'ch2_02_bottle',name:'塑料水瓶',tag:'标签：可回收物',c:p.a},
   {img:'ch2_02_peel',name:'香蕉皮',tag:'标签：厨余垃圾',c:p.b},
   {img:'ch2_02_battery',name:'废旧电池',tag:'标签：有害垃圾',c:'#DC2626'}
 ];
 if(q){
   items.forEach((it,j)=>{
     const y=62+j*126;
     g+=frame(20,y,380,112,it.c,15)+photo(it.img,32,y+12,88,88,11,p.line,1.2);
     g+=label(142,y+44,'样本 '+(j+1)+'：'+it.name,18,p.ink,650,'start');
     g+=box(142,y+60,164,32,it.c,16,'none',0,.14)+label(224,y+82,it.tag,15.5,it.c,680);
   });
   g+=box(28,448,364,46,p.deep,12,p.a,1.4)+label(mid,477,'成批配对打包 → 组成可靠训练数据集',16,p.a,660);
 }else{
   items.forEach((it,j)=>{
     const x=38+j*232,w=208,y=72;
     g+=frame(x,y,w,230,it.c,16)+photo(it.img,x+18,y+16,172,146,12,p.line,1.2);
     g+=label(x+w/2,y+184,'样本 '+(j+1)+'：'+it.name,17,p.ink,620);
     g+=box(x+18,y+194,172,28,it.c,14,'none',0,.14)+label(x+w/2,y+214,it.tag,14.5,it.c,680);
   });
   g+=path('M714 186H754',p.a,2.6)+put(shape('M-9 -5L1 0L-9 5Z',p.a),758,186);
   g+=frame(764,88,180,196,p.a,18)+box(784,108,140,34,p.a,17,'none',0,.14)+label(854,131,'训练数据集',18,p.a,700);
   g+=label(854,178,'照片 + 标准答案',16.5,p.ink,620)+label(854,208,'缺一不可',16,p.sub,560)+
     box(784,228,140,36,p.deep,10,p.warn,1.3)+label(854,251,'贴错标签会学歪',14.5,p.warn,650);
   g+=key(mid,346,'训练数据必须涵盖各类实物且答案准确，机器才能从对照里学出正确规律。',p.sub,17.5);
 }
 return {art:g,h,clear:true}
});

piece('u4p-1','signal',env=>{
 const {p,key,label,pin}=env,head=[['声音','发出请求'],['识别目标','对应的灯和动作'],['亮度设定','四成就是 40%']];
 return stripLayout(env,head,j=>{
   if(j===0)return put(spectrumMini(p,'lamp'),0,-29,.75)+label(0,26,'把客厅灯亮度',env.q?25:21,p.a,590)+label(0,env.q?65:62,'改为四成',env.q?25:21,p.a,590);
   if(j===1)return label(0,-12,'客厅灯',30,p.ink,610)+label(0,37,'设为 40%',23,p.a,580);
   return key(0,-31,'40%',p.b,29)+ln(-98,10,98,10,p.gap,12)+ln(-98,10,-19.6,10,p.b,12)+pin(-19.6,10,9,p.b)+key(-97,50,'0',p.sub,23)+key(82,50,'100%',p.sub,23)
 })
});
/* 校园智能温室四环系统图（替代简陋绿喇叭） */
piece('u10p-1','signal',env=>{
 const {q,W,mid,p,label,key,frame,beam}=env,h=q?520:366;
 let g=label(mid,38,'校园智能温室：硬件感知 + 模型计算 + 机械执行 + 人工兜底',q?16.5:21.5,p.ink,660);
 const stages=[
   ['1. 传感器感知','土壤湿度 24%','把物理湿度变成数字',p.a],
   ['2. 模型计算','比对养护规律','判断是否缺水',p.c],
   ['3. 水泵执行','定量自动滴灌','补水 150 毫升',p.b],
   ['4. 人工巡检','值日同学核查','防传感器误报淹水',p.warn]
 ];
 if(q){
   stages.forEach(([t1,t2,t3,c],j)=>{
     const y=68+j*104;
     g+=frame(26,y,368,84,c,14)+label(46,y+30,t1,17,c,700,'start')+label(374,y+30,t2,17,p.ink,660,'end')+label(46,y+62,t3,15.5,p.sub,540,'start');
     if(j<3)g+=beam(mid,y+86,mid,y+100,c,2);
   });
 }else{
   stages.forEach(([t1,t2,t3,c],j)=>{
     const x=34+j*234;
     g+=frame(x,86,204,202,c,16)+box(x+14,102,176,34,c,10,'none',0,.14)+label(x+102,125,t1,16.5,c,700)+
        label(x+102,188,t2,19.5,p.ink,680)+label(x+102,246,t3,15,p.sub,560);
     if(j<3)g+=beam(x+208,186,x+230,186,c,2.4);
   });
 }
 g+=key(mid,h-26,'一个可靠 AI 系统绝不止屏幕里的模型，传感器、执行器与人工安全闸缺一不可。',p.sub,q?13.5:16.5);
 return {art:g,h,clear:true}
});
/* 最小可行原型：实拍银杏叶识图三步原型 */
piece('u12p-4','signal',env=>{
 const {q,W,mid,p,label,key,frame,beam,photo}=env,h=q?540:382;
 let g=label(mid,38,'认树叶最小可行原型：先跑通拍照—识别—播报核心链路',q?16.5:21.5,p.ink,660);
 if(q){
   g+=photo('ch10_leaf_scan',42,64,336,154,12,p.a,2)+label(mid,240,'1. 拍下操场银杏叶',17,p.a,680)+beam(mid,252,mid,274,p.a,2)+
      frame(42,278,336,84,p.c,14)+label(mid,312,'2. 模型识出：银杏叶（95%）',17.5,p.c,680)+label(mid,344,'先验证核心识别靠不靠谱',14.5,p.sub,540)+beam(mid,366,mid,388,p.b,2)+
      frame(42,392,336,88,p.b,14)+label(mid,426,'3. 弹出卡片并播报养护小知识',17,p.b,680)+label(mid,458,'跑通后再补徽章与美化界面',14.5,p.sub,540);
 }else{
   g+=photo('ch10_leaf_scan',42,84,264,202,14,p.a,2)+box(56,96,128,28,'rgba(15,23,42,.82)',14,p.a,1.4)+label(120,115,'1. 实拍输入',14,'#FFF',700)+
      label(174,314,'拍下一片真实银杏叶',17,p.ink,620);
   g+=beam(316,185,358,185,p.a,2.6);
   g+=frame(368,84,244,202,p.c,14)+box(388,104,204,34,p.c,10,'none',0,.14)+label(490,127,'2. 核心识别处理',16.5,p.c,700)+
      label(490,188,'识别结果：银杏叶',20,p.ink,680)+box(426,214,128,32,p.b,16,'none',0,.16)+label(490,236,'置信度 95%',16,p.b,700)+
      label(490,314,'先验核心准不准',17,p.sub,580);
   g+=beam(622,185,664,185,p.b,2.6);
   g+=frame(674,84,264,202,p.b,14)+box(694,104,224,34,p.b,10,'none',0,.14)+label(806,127,'3. 输出语音与科普卡',16.5,p.b,700)+
      label(806,184,'落叶乔木 · 扇形叶片',17.5,p.ink,640)+label(806,220,'秋季叶片转为金黄色',16.5,p.sub,560)+
      box(714,242,184,28,p.b,14,'none',0,.14)+label(806,261,'先带去操场找同学试用 ✓',14,p.b,680)+
      label(806,314,'验证有效再加装饰功能',17,p.sub,580);
 }
 g+=key(mid,h-22,'最小可行原型先拼主干、尽快实地试用，避免花几个月美化却发现核心不好用。',p.sub,q?13.5:16.5);
 return {art:g,h,clear:true}
});

/* 06 文字识别：真实走廊实拍门牌 → 虚拟空间摆正与笔画扫描 → 可复制电子文本 */
piece('x03','ocr',env=>{
 const {q,W,mid,p,label,key,frame,beam,photo}=env;
 const h=q?606:392;
 let g=label(mid,q?34:40,'从真实世界到电子文本：文字识别三步转换',q?18:23,p.ink,660);
 const scanCard=(x,y,w,ih)=>{
   let s=box(x,y,w,ih,'#0E1B33',13,'#38BDF8',1.8);
   // Subtle pixel grid + deskew guide lines
   for(let k=1;k<6;k++)s+=ln(x+w*k/6,y+8,x+w*k/6,y+ih-8,'#1E3A5F',.9);
   for(let k=1;k<4;k++)s+=ln(x+8,y+ih*k/4,x+w-8,y+ih*k/4,'#1E3A5F',.9);
   // Deskewed plate & glowing OCR detection boxes
   const mx=x+w*.10,my=y+ih*.26,mw=w*.80,mh=ih*.44;
   s+=box(mx,my,mw,mh,'#162947',8,'#38BDF8',1.4);
   s+=box(mx+10,my+8,mw*.36,mh-16,'rgba(56,189,248,.16)',5,'#38BDF8',2,'1')+
      box(mx+mw*.42,my+8,mw*.52,mh-16,'rgba(52,211,153,.16)',5,'#34D399',2,'1');
   s+=label(mx+10+mw*.18,my+mh*.64,'108',q?22:26,'#7DD3FC',720)+
      label(mx+mw*.68,my+mh*.64,'阅览室',q?21:24,'#6EE7B7',700);
   s+=ln(mx+mw*.39,my-6,mx+mw*.39,my+mh+6,'#FBBF24',2,1,'4 3');
   s+=label(x+w/2,y+ih-16,'自动纠偏摆正 · 逐块提取笔画字形',13.5,'#94A3B8',560);
   return s
 };
 const editorCard=(x,y,w,ih)=>{
   let s=frame(x,y,w,ih,p.b,13)+ln(x,y+30,x+w,y+30,p.line,1.2);
   s+=circ(x+18,y+15,4.2,'#F87171')+circ(x+32,y+15,4.2,'#FBBF24')+circ(x+46,y+15,4.2,'#34D399');
   s+=label(x+w-14,y+20,'电子文档',12.5,p.sub,560,'end');
   // Highlighted selectable text with blinking cursor bar
   s+=box(x+22,y+50,w-44,48,'rgba(37,99,235,.13)',8,'none',0)+
      label(x+w/2-6,y+83,'108 阅览室',q?24:28,p.ink,680)+
      ln(x+w-34,y+58,x+w-34,y+90,p.a,3);
   s+=box(x+34,y+112,w-68,30,p.b,15,'none',0,.14)+label(x+w/2,y+132,'✓ 可选中 · 可复制 · 可搜索',13.5,p.b,670);
   return s
 };
 if(q){
   g+=label(28,68,'1. 真实世界 · 斜角实拍照片',15.5,p.ink,650,'start')+photo('ch1_06_doorplate',24,78,372,148,13,p.line,1.5);
   g+=beam(mid,230,mid,252,p.a,2.2);
   g+=label(28,272,'2. 虚拟空间 · 纠偏摆正与拆字',15.5,p.a,650,'start')+scanCard(24,282,372,118);
   g+=beam(mid,404,mid,424,p.b,2.2);
   g+=label(28,442,'3. 电子输出 · 变成真正文字',15.5,p.b,650,'start')+editorCard(24,452,372,146);
 }else{
   const y=96,ih=192,w=274;
   g+=label(175,78,'1. 真实世界 · 斜角实拍门牌',17.5,p.ink,650)+photo('ch1_06_doorplate',38,y,w,ih,14,p.line,1.5)+
      key(175,314,'在电脑眼里只是倾斜的彩色像素点',p.sub,15.5);
   g+=beam(318,192,348,192,p.a,2.4);
   g+=label(490,78,'2. 虚拟空间 · 摆正与扫描识别',17.5,p.a,650)+scanCard(353,y,w,ih)+
      key(490,314,'找出文字框、拉平角度、辨认笔画',p.sub,15.5);
   g+=beam(633,192,663,192,p.b,2.4);
   g+=label(805,78,'3. 电子输出 · 可复制搜索文本',17.5,p.b,650)+editorCard(668,y,w,ih)+
      key(805,314,'变成真正电子文字，方便编辑与检索',p.sub,15.5);
   g+=ln(46,342,934,342,p.line,1.2)+key(mid,368,'反光、遮挡或潦草手写容易认错相似字，关键编号和金额须对照原图复核。',p.sub,16.5);
 }
 return {art:g,h,clear:true}
});

/* 08 计算机视觉：真实城市街景（行人+蓝车+绿灯）三阶对照，彻底告别蓝圆环 */
piece('x04','inspect',env=>{
 const {q,W,mid,p,label,key,frame,beam,photo}=env;
 const h=q?616:402;
 let g=label(mid,q?34:40,'同一张城市路口实拍画面：整图分类 vs 目标检测',q?17.5:23,p.ink,660);
 const drawBoxes=(x,y,w,ih)=>{
   // Pixel-accurate boxes matching ch1_08_street_cv (pedestrian left, blue car right, green light upper right)
   const objs=[
     {rx:.17,ry:.47,rw:.10,rh:.30,c:'#F59E0B',t:'行人'},
     {rx:.61,ry:.51,rw:.21,rh:.23,c:'#38BDF8',t:'小汽车'},
     {rx:.58,ry:.10,rw:.055,rh:.15,c:'#22C55E',t:'绿灯'}
   ];
   return objs.map(o=>{
     const bx=x+w*o.rx,by=y+ih*o.ry,bw=w*o.rw,bh=ih*o.rh,tw=o.t.length*13+14;
     return box(bx,by,bw,bh,'none',4,o.c,2.4)+box(bx,by-20,tw,20,o.c,4)+label(bx+tw/2,by-6,o.t,12.5,'#0F172A',720)
   }).join('')
 };
 if(q){
   const stages=[
     {y:58,t:'1. 车载相机原始画面',sub:'含斑马线行人、右侧蓝车与上方绿灯',mode:0},
     {y:240,t:'2. 整图分类（只贴总标签）',sub:'只知是道路场景，不知有几辆车、行人在哪儿',mode:1},
     {y:422,t:'3. 目标检测（画框标明位置）',sub:'同时框出行人、小汽车与绿灯的具体位置',mode:2}
   ];
   stages.forEach(s=>{
     g+=label(24,s.y+12,s.t,16,s.mode===2?p.b:p.ink,670,'start');
     g+=photo('ch1_08_street_cv',24,s.y+22,372,130,12,s.mode===2?p.b:p.line,1.6);
     if(s.mode===1){
       g+=box(24,s.y+22,372,130,'rgba(15,23,42,.42)',12)+
          box(mid-92,s.y+66,184,40,'rgba(15,23,42,.86)',20,'#60A5FA',1.8)+
          label(mid,s.y+92,'标签：道路场景',17,'#FFFFFF',680);
     }
     if(s.mode===2)g+=drawBoxes(24,s.y+22,372,130);
     g+=key(mid,s.y+170,s.sub,p.sub,14.5);
   });
 }else{
   const w=284,ih=178,y=86;
   const cols=[
     {x:30,t:'1. 原始街景画面',sub:'车载视角拍到的真实路口',mode:0,c:p.line},
     {x:348,t:'2. 整图分类 · 只给总标签',sub:'不知有几辆车、行人具体在哪',mode:1,c:p.a},
     {x:666,t:'3. 目标检测 · 精准画框定位',sub:'分别标出类别与各自准确位置',mode:2,c:p.b}
   ];
   cols.forEach((col,j)=>{
     g+=label(col.x+w/2,68,col.t,17.5,j===2?p.b:p.ink,670);
     g+=photo('ch1_08_street_cv',col.x,y,w,ih,13,col.c,1.8);
     if(col.mode===1){
       g+=box(col.x,y,w,ih,'rgba(15,23,42,.42)',13)+
          box(col.x+w/2-82,y+ih/2-22,164,44,'rgba(15,23,42,.88)',22,'#60A5FA',1.8)+
          label(col.x+w/2,y+ih/2+7,'总标签：道路场景',16,'#FFFFFF',680);
     }
     if(col.mode===2)g+=drawBoxes(col.x,y,w,ih);
     g+=label(col.x+w/2,294,col.sub,15.5,j===2?p.b:p.sub,j===2?640:540);
     if(j<2)g+=beam(col.x+w+6,y+ih/2,col.x+w+28,y+ih/2,j?p.b:p.a,2.2);
   });
   g+=ln(42,334,938,334,p.line,1.2)+key(mid,366,'辅助驾驶避让行人、相册框人像和工厂数零件，都必须依靠目标检测同时标清类别与位置。',p.sub,17);
 }
 return {art:g,h,clear:true}
});

/* Ch2 数据采集与标注：真实航拍停车场（3辆完整车 + 右缘半截白车），彻底告别蓝圆环 */
piece('u3j-1','inspect',env=>{
 const {q,W,mid,p,label,key,frame,photo}=env;
 const h=q?560:406;
 let g=label(mid,q?34:40,'航拍停车场标注难题：边缘露出一半的车算不算',q?17.5:23,p.ink,660);
 const carBoxes=(x,y,w,ih,includeHalf)=>{
   // Pixel-accurate boxes matching horizontal parked cars in ch2_04_parking_aerial.webp
   const full=[[.028,.37,.238,.24,'车 1'],[.280,.37,.234,.24,'车 2'],[.536,.37,.246,.24,'车 3']];
   let s=full.map(([rx,ry,rw,rh,t])=>box(x+w*rx,y+ih*ry,w*rw,ih*rh,'none',6,'#22C55E',2.6)+box(x+w*rx,y+ih*ry-21,44,21,'#22C55E',5)+label(x+w*rx+22,y+ih*ry-6,t,12.5,'#0F172A',720)).join('');
   const hx=x+w*.816,hy=y+ih*.37,hw=w*.176,hh=ih*.24;
   if(includeHalf){
     s+=box(hx,hy,hw,hh,'rgba(245,158,11,.24)',6,'#F59E0B',2.6,'5 4')+
        box(hx-22,hy-23,98,22,'#F59E0B',5)+label(hx+27,hy-8,'算不算第 4 辆',12,'#0F172A',720);
   }else{
     s+=box(hx,hy,hw,hh,'rgba(15,23,42,.52)',6,'#94A3B8',2,'4 3')+
        box(hx-4,hy+hh/2-12,78,24,'rgba(15,23,42,.88)',6,'#94A3B8',1)+label(hx+35,hy+hh/2+4,'残缺不计',12,'#E2E8F0',660);
   }
   return s
 };
 if(q){
   g+=frame(18,56,384,224,p.warn,15)+label(34,82,'1. 没定统一细则 → 标注员答案打架',15.5,p.warn,680,'start');
   g+=photo('ch2_04_parking_aerial',30,94,360,148,11,p.line,1.2)+carBoxes(30,94,360,148,true);
   g+=label(mid,266,'甲标 4 辆 · 乙标 3 辆，标准不统一让模型无所适从',14,p.warn,600);
   g+=frame(18,298,384,234,p.b,15)+label(34,324,'2. 写清细则：只框完整车辆 → 全库一致',15.5,p.b,680,'start');
   g+=photo('ch2_04_parking_aerial',30,336,360,148,11,p.b,1.5)+carBoxes(30,336,360,148,false);
   g+=label(mid,512,'全体标注员按同一细则复核，产出可靠数据集',14.5,p.b,630);
 }else{
   const w=432,ih=228,y=96;
   g+=frame(34,60,448,292,p.warn,16)+label(258,84,'无统一细则：半截白车引发计数分歧（3 辆 vs 4 辆）',17,p.warn,680);
   g+=photo('ch2_04_parking_aerial',42,y,w,ih,12,p.line,1.3)+carBoxes(42,y,w,ih,true);
   g+=label(258,342,'不同人凭直觉画框，互相矛盾的标签会把模型教乱',15,p.sub,550);
   g+=frame(498,60,448,292,p.b,16)+label(722,84,'写清统一细则：只框完整车辆并专人复核',17,p.b,680);
   g+=photo('ch2_04_parking_aerial',506,y,w,ih,12,p.b,1.6)+carBoxes(506,y,w,ih,false);
   g+=label(722,342,'全图一致标出 3 辆完整汽车，边缘残缺车统一跳过',15,p.b,620);
   g+=key(mid,384,'数据采集覆盖真实多场景，数据标注先定统一细则再复核，才能准备出可靠训练原料。',p.sub,17);
 }
 return {art:g,h,clear:true}
});

/* Ch2 训练与推理：参数旋钮调优 vs 上锁固定推理（彻底告别鸢尾花） */
piece('u3j-7','ruler',env=>{
 const {q,W,mid,p,label,key,frame,beam}=env;
 const h=q?488:384;
 const dial=(cx,cy,deg,col,locked=false)=>{
   const r=22,rad=deg*Math.PI/180;
   return circ(cx,cy,r,p.bright,1,col,2.2)+ln(cx,cy,cx+Math.cos(rad)*(r-5),cy+Math.sin(rad)*(r-5),col,3)+circ(cx,cy,3.5,col)+
     (locked?'':path('M'+(cx-r-5)+' '+(cy-4)+'A'+(r+6)+' '+(r+6)+' 0 0 1 '+(cx+r+5)+' '+(cy-4),col,1.6,.55,'3 3'))
 };
 const lockIcon=(cx,cy,col)=>box(cx-12,cy-4,24,20,col,5)+path('M'+(cx-7)+' '+(cy-4)+'V'+(cy-11)+'A7 7 0 0 1 '+(cx+7)+' '+(cy-11)+'V'+(cy-4),col,2.6)+circ(cx,cy+6,2.8,'#FFF');
 let g=label(mid,q?34:40,'训练阶段反复拧准参数，推理阶段锁死参数算结果',q?17:23,p.ink,660);
 if(q){
   g+=frame(20,58,380,186,p.a,16)+box(34,70,192,26,p.a,13,'none',0,.14)+label(130,88,'训练阶段 · 考前刷题纠错',15,p.a,680);
   g+=box(34,112,96,60,p.deep,10,p.line,1.2)+label(82,138,'带答案',16,p.ink,630)+label(82,160,'成批例题',13.5,p.sub,520);
   g+=beam(134,142,162,142,p.a,2.2);
   g+=dial(196,142,-50,p.a)+dial(256,142,35,p.a)+dial(316,142,-15,p.a);
   g+=path('M316 172C316 206 196 206 196 172',p.warn,2,1,'5 3')+label(256,226,'对照答案算误差 → 不断拧动内部旋钮',14,p.warn,630);

   g+=frame(20,262,380,186,p.b,16)+box(34,274,192,26,p.b,13,'none',0,.14)+label(130,292,'推理阶段 · 进考场答新题',15,p.b,680);
   g+=box(34,318,92,56,p.deep,10,p.b,1.2)+label(80,342,'新输入',16,p.ink,630)+label(80,362,'没见过',13.5,p.sub,520);
   g+=beam(130,346,154,346,p.b,2.2);
   g+=dial(182,346,-25,p.b,true)+dial(236,346,15,p.b,true)+lockIcon(209,388,p.warn);
   g+=beam(264,346,292,346,p.b,2.2)+box(296,318,90,56,p.b,10,'none',0,.14)+label(341,352,'直接出答',16,p.b,700);
   g+=label(210,430,'参数已上锁纹丝不动，只靠输入变化得出新回答',14,p.b,630);
 }else{
   // Top row: Training
   g+=frame(36,64,908,136,p.a,16)+box(54,78,226,28,p.a,14,'none',0,.14)+label(167,98,'1. 训练阶段 · 考前刷题调参数',16.5,p.a,680);
   g+=box(54,118,176,66,p.deep,12,p.line,1.3)+label(142,146,'带答案训练样本',18,p.ink,640)+label(142,171,'成批反复练习',14.5,p.sub,530);
   g+=beam(238,151,290,151,p.a,2.4);
   g+=frame(298,112,264,76,p.a,14)+dial(352,150,-55,p.a)+dial(430,150,40,p.a)+dial(508,150,-20,p.a);
   g+=beam(568,151,626,151,p.a,2.4);
   g+=box(634,118,288,66,p.deep,12,p.warn,1.4)+label(778,145,'对照标准答案算误差',18,p.warn,660)+label(778,171,'把误差传回 → 反复拧准旋钮',14.5,p.sub,550);
   g+=path('M778 116C778 86 430 86 430 108',p.warn,2.1,1,'6 4')+put(shape('M-5 -8L0 1L5 -8Z',p.warn),430,111);

   // Bottom row: Inference
   g+=frame(36,216,908,136,p.b,16)+box(54,230,226,28,p.b,14,'none',0,.14)+label(167,250,'2. 推理阶段 · 锁死参数答新题',16.5,p.b,680);
   g+=box(54,270,176,66,p.deep,12,p.b,1.3)+label(142,298,'全新未知输入',18,p.ink,640)+label(142,323,'用户提问或新照片',14.5,p.sub,530);
   g+=beam(238,303,290,303,p.b,2.4);
   g+=frame(298,264,264,76,p.b,14)+dial(352,302,-25,p.b,true)+dial(430,302,15,p.b,true)+dial(508,302,-5,p.b,true)+
      box(482,250,96,26,p.warn,13)+label(530,268,'参数已锁',13.5,'#FFFFFF',680)+lockIcon(316,268,p.warn);
   g+=beam(568,303,626,303,p.b,2.4);
   g+=box(634,270,288,66,p.b,12,'none',0,.14)+label(778,298,'直接算出最终结果',19.5,p.b,700)+label(778,323,'聊天时回答会变，但内部旋钮纹丝不动',14.5,p.sub,560);
 }
 return {art:g,h,clear:true}
});

/* Ch2 算法与模型：同一套找中点算法（食谱）喂不同城市通勤数据 → 产出两个不同模型（菜肴） */
piece('u3j-4','ruler',env=>{
 const {q,W,mid,p,label,key,frame,beam}=env;
 const h=q?508:374;
 let g=label(mid,q?34:40,'算法是通用方法（食谱），模型是数据练出的具体规则（成品菜）',q?15.5:22,p.ink,660);
 if(q){
   g+=frame(20,58,380,96,p.a,15)+box(34,70,152,24,p.a,12,'none',0,.14)+label(110,87,'同一套固定算法',14.5,p.a,680);
   g+=label(210,122,'找步行最远与坐公交最近的中点',17,p.ink,630)+key(210,144,'步骤一字不改，像一份通用食谱',p.sub,14);
   g+=path('M130 158V178H108V192M290 158V178H312V192',p.a,2.1);
   [
     {cx:108,c:p.b,d:'喂入小城上学记录',m:'模型甲',r:'超 1.5 公里坐公交'},
     {cx:312,c:p.c,d:'喂入郊区上学记录',m:'模型乙',r:'超 2.5 公里坐公交'}
   ].forEach(it=>{
     g+=frame(it.cx-94,194,188,80,p.line,13)+label(it.cx,226,it.d,15.5,p.ink,620)+key(it.cx,254,'换一批不同数据',p.sub,13.5);
     g+=beam(it.cx,278,it.cx,308,it.c,2.2);
     g+=frame(it.cx-94,312,188,108,it.c,14)+box(it.cx-42,324,84,24,it.c,12,'none',0,.15)+label(it.cx,341,it.m,15,it.c,700)+
        label(it.cx,376,it.r,16,p.ink,660)+key(it.cx,402,'具体分界跟着变',p.sub,13.5);
   });
   g+=key(mid,466,'算法步骤不变，喂不同数据就会练出不同模型。',p.sub,15.5);
 }else{
   g+=frame(36,74,254,238,p.a,16)+box(56,92,158,28,p.a,14,'none',0,.14)+label(135,112,'同一套算法（食谱）',16,p.a,680);
   g+=label(163,164,'统一步骤：',18,p.ink,660)+label(163,198,'取步行最远记录与',17,p.ink,560)+label(163,228,'坐公交最近记录的中点',17,p.ink,560);
   g+=box(62,256,202,34,p.deep,10,p.a,1.2)+label(163,279,'步骤代码一字未改',15,p.a,650);
   const rows=[
     {ry:136,c:p.b,data:'小城学生通勤记录',sub:'步行最远 1.0 km · 公交最近 2.0 km',m:'产出模型甲',rule:'超过 1.5 公里 → 坐公交'},
     {ry:254,c:p.c,data:'郊区学生通勤记录',sub:'步行最远 2.0 km · 公交最近 3.0 km',m:'产出模型乙',rule:'超过 2.5 公里 → 坐公交'}
   ];
   rows.forEach(r=>{
     g+=path('M294 193C332 193 326 '+r.ry+' 364 '+r.ry,r.c,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.c),368,r.ry);
     g+=frame(374,r.ry-44,256,88,p.line,14)+label(502,r.ry-8,r.data,18.5,p.ink,650)+key(502,r.ry+22,r.sub,p.sub,14.5);
     g+=beam(636,r.ry,680,r.ry,r.c,2.4);
     g+=frame(686,r.ry-44,258,88,r.c,15)+box(702,r.ry-32,102,24,r.c,12,'none',0,.14)+label(753,r.ry-15,r.m,14.5,r.c,700)+
        label(815,r.ry+22,r.rule,18,r.c,680);
   });
   g+=key(mid,348,'分清算法与模型，才能明白有时该换方法、有时只需补全更高质量的新数据。',p.sub,17);
 }
 return {art:g,h,clear:true}
});
/* 观察与比较：四本实拍彩色笔记本亲自清点，证伪五本错误说法 */
piece('u11p-1','verify',({p,q,mid,W,label,key,frame,photo})=>{
 const h=q?472:384;
 let art=label(mid,38,'先看实拍画面亲自清点，再判断工具说法对不对',q?17:22,p.ink,660);
 if(q){
   art+=photo('ch6_desk_books',26,64,368,200,12,p.a,2);
   [0,1,2,3].forEach(j=>{const bx=72+j*92;art+=circ(bx,238,15,'#0F172A',.86,p.b,2)+label(bx,244,String(j+1),16,'#FFF',720)});
   art+=frame(26,284,368,128,p.line,14)+label(mid,318,'工具声称：桌上有 5 本笔记本 ×',17.5,p.warn,680)+
        box(76,342,268,46,p.b,12,'none',0,.14)+label(mid,372,'亲自清点：实为 4 本 ✓',19,p.b,720);
 }else{
   art+=photo('ch6_desk_books',44,76,472,248,14,p.a,2);
   [0,1,2,3].forEach(j=>{const bx=104+j*118;art+=circ(bx,290,17,'#0F172A',.88,p.b,2.2)+label(bx,297,String(j+1),18,'#FFF',740)});
   art+=frame(548,76,388,248,p.line,16)+
        box(578,104,328,84,p.warn,12,p.warn,1.4,.10)+label(742,134,'待检验的说法（小程序描述）',15.5,p.sub,580)+label(742,168,'桌上一共有 5 本笔记本 ×',21,p.warn,700)+
        box(578,208,328,88,p.b,12,p.b,1.8,.12)+label(742,240,'一手画面逐本清点结论',15.5,p.b,620)+label(742,276,'1、2、3、4 → 实为 4 本 ✓',22,p.b,720);
 }
 art+=key(mid,h-18,'遇到与眼前事实矛盾的工具描述，一律以真实一手观察为准。',p.sub,q?14:16.5);
 return {art,h,clear:true}
});
piece('u7p-1','verify',({article,q,p,W,mid,label,key,group})=>{
 const h=q?470:370,words=article.example;
 let art=group(mid,q?50:52,words[0],q?18:38,q?20:25,p.ink,620);
 const [x0,x1]=q?[109,292]:[238,730],base=q?266:234;
 [18,32].forEach((value,i)=>{
   const x=i?x1:x0,c=i?p.b:p.a,bar=4*value,w=q?75:133;
   art+=box(x-w/2,base-bar,w,bar,c,6)+label(x,base-bar-12,value+' 件',q?20:25,c,630)
       +key(x,base+32,i?'硬件类':'软件类',p.sub,q?18:22)
 });
 art+=ln(45,base,W-45,base,p.line,1.5);
 art+=group(mid,q?349:309,words[1],q?18:38,q?17:21,p.sub,535)
     +group(mid,q?413:350,words[2],q?17:38,q?18:22,p.b,610);
 return {art,h,clear:true}
});
piece('u9j-1','dimension',({q,p,label,key,mid,H})=>{
 let g='';
 const x=q?214:283,y=q?165:161;
 const leaf=shape('M0 -105Q-105 0 0 105Q105 0 0 -105Z',p.b,p.b,1,.16)+path('M0 -105Q-105 0 0 105Q105 0 0 -105Z',p.b,2.7)+ln(0,105,0,-105,p.b,2.1);
 g+=put(leaf,x,y);
 for(let j=-2;j<=2;j++)for(const sign of [-1,1])g+=ln(x,y+24*j+15,x+sign*(48-4*j*j),y+j*24-15,p.b,1.6,.88);
 g+=ln(x-56,y-122,x+56,y-122,p.a,1.8)+ln(x-77,y-105,x-77,y+105,p.a,1.8)+
 [-1,1].map(t=>ln(x+52.5*t,y-129,x+52.5*t,y-114,p.a,2.2)+ln(x-84,y+105*t,x-70,y+105*t,p.a,2.2)).join('');
 g+=key(x,y-134,'宽 105',p.a,18)+key(x-126,y+6,'长 210',p.a,18);
 const px=q?mid:694;
 g+=label(px,q?296:116,'比较叶片细长时，暂不看颜色与叶脉',q?16:20,p.sub)+label(px,q?338:180,'长宽比　210 ÷ 105 = 2',q?24:33,p.b,640)+label(px,q?372:232,'叶片放大一倍，长宽比仍为 2',q?15:18,p.sub);
 return{art:g,h:q?398:H}
});

/* 10 图灵测试：三房间建筑剖面实景插画 + 真实隔墙盲聊对话气泡 + 结论 */
piece('x07','blind',({q,W,mid,p,label,key,frame,photo})=>{
 const h=q?492:470;
 let g=label(mid,q?32:38,'图灵测试（1950）：隔墙纯文字模仿游戏',q?18.5:23,p.ink,660);
 if(q){
   g+=photo('ch1_10_turing_rooms',18,52,384,210,14,p.line,1.5);
   g+=box(28,60,90,24,'rgba(180,83,9,.88)',12)+label(73,77,'左屋：真人',13,'#FFF',680);
   g+=box(mid-56,60,112,24,'rgba(15,23,42,.86)',12)+label(mid,77,'中屋：评判者',13,'#FFF',680);
   g+=box(302,60,90,24,'rgba(29,86,216,.88)',12)+label(347,77,'右屋：AI',13,'#FFF',680);
   g+=frame(18,274,384,142,p.line,14);
   g+=box(30,286,360,28,p.deep,14)+label(mid,305,'评判者提问：请分享一次周末雨天宅家安排',13.5,p.ink,640);
   g+=box(30,324,174,78,p.deep,10,p.warn,1.3)+label(117,348,'左屏回复',13.5,p.warn,680)+label(117,374,'窝在沙发看部老电影',13.5,p.ink,560);
   g+=box(216,324,174,78,p.deep,10,p.a,1.3)+label(303,348,'右屏回复',13.5,p.a,680)+label(303,374,'泡杯热茶再拼拼图',13.5,p.ink,560);
   g+=box(18,430,384,46,p.b,12,'none',0,.14)+label(mid,459,'聊得像真人 = 模仿成功，≠ 拥有人类意识',15.5,p.b,680);
 }else{
   g+=photo('ch1_10_turing_rooms',60,54,860,264,16,p.line,1.5);
   g+=box(122,66,144,28,'rgba(180,83,9,.92)',14)+label(194,85,'左屋 · 真人打字',15,'#FFF',680);
   g+=box(mid-92,66,184,28,'rgba(15,23,42,.88)',14)+label(mid,85,'中屋 · 隔墙评判者',15,'#FFF',680);
   g+=box(714,66,144,28,'rgba(29,86,216,.92)',14)+label(786,85,'右屋 · AI 服务器',15,'#FFF',680);
   // Real chat strip below
   g+=frame(60,332,860,78,p.line,14);
   g+=box(76,348,258,46,p.deep,12,p.line,1.2)+label(205,367,'评判者提问（纯文字）',13.5,p.sub,600)+label(205,386,'周末下雨适合在家干嘛',15.5,p.ink,650);
   g+=box(350,348,266,46,p.bright,12,p.warn,1.4)+label(483,366,'左屏 · 看不见是谁',13,p.warn,670)+label(483,386,'窝在沙发看部老电影吧',15,p.ink,600);
   g+=box(632,348,272,46,p.bright,12,p.a,1.4)+label(768,366,'右屏 · 看不见是谁',13,p.a,670)+label(768,386,'泡杯热茶再拼拼图也不错',15,p.ink,600);
   g+=box(144,422,692,36,p.b,18,'none',0,.14)+label(mid,446,'关键结论：让评判者分不清真假只证明语言模仿很强，不能证明机器拥有人类意识',16.5,p.b,680);
 }
 return {art:g,h,clear:true}
});

/* Ch3 Transformer：四层架构完整视觉剖析（位置并行 + 双色多头注意力 + 下三角遮罩 + 多层堆叠） */
piece(['u3h-4','x10'],'language',({q,W,mid,p,label,key,group,n,beam,frame})=>{
 if(n==='u3h-4'){
   let g='';const h=q?340:303;
   const rows=[['人','工'],['人工','智'],['人工智','能']];
   const left=q?84:236,right=q?210:491,last=q?323:738;
   [left,right,last].forEach((x,j)=>g+=key(x,38,['已写下','再选一字','连起来'][j],p.sub,q?17:21));
   rows.forEach(([s,t],j)=>{
     const y=(q?91:83)+j*(q?77:69),fs=q?22:27;
     g+=label(left,y,s,fs,p.ink,565)+beam(left+(q?49:89),y-8,right-(q?31:46),y-8,p.a,2.2)+
       box(right-22,y-30,44,42,p.b,10,'none',0,.16)+label(right,y,t,fs,p.b,665)+label(last,y,s+t,fs,p.ink,565);
   });
   return {art:g,h}
 }
 const h=q?612:462;
 let g=box(0,0,W,h,'#0B1528',q?20:24);
 g+=label(mid,q?32:38,'Transformer 核心架构：并行进场 · 多头注意力 · 因果遮罩 · 多层提炼',q?14.5:21,'#F8FAFC',670);
 const toks=['杯子','里','有','水','喝掉','它'];
 if(q){
   g+=label(24,66,'1. 全句贴位置号并行进场',14.5,'#7DD3FC',650,'start');
   toks.forEach((t,k)=>{
     const x=24+k*63;
     g+=box(x,76,56,44,'#132340',9,k===5?'#38BDF8':k===3?'#34D399':k===0?'#FBBF24':'#273E63',1.6)+
       label(x+28,93,'#'+(k+1),11,'#94A3B8',600)+label(x+28,112,t,16,'#F8FAFC',660);
   });
   // Dual-head parallel arcs
   g+=label(24,146,'2. 多头注意力并行连线（同时抓两路关系）',14.5,'#34D399',650,'start');
   g+=path('M367 122 C367 190 241 190 241 122','#38BDF8',4.2,.95)+
      path('M241 122 C241 174 52 174 52 122','#FBBF24',3.4,.95);
   g+=box(24,196,180,44,'#132340',10,'#38BDF8',1.4)+label(114,223,'蓝头：它 ══ 水（谁被喝）',13,'#7DD3FC',640);
   g+=box(216,196,180,44,'#132340',10,'#FBBF24',1.4)+label(306,223,'橙头：水 ══ 杯子（在哪）',13,'#FCD34D',640);
   // Causal mask mini grid + multilayer stack
   g+=label(24,270,'3. 续写遮罩防偷看（右上方格盖住未来词）',14.5,'#FBBF24',650,'start');
   for(let r=0;r<6;r++)for(let c=0;c<6;c++){
     const gx=46+c*26,gy=286+r*22,vis=c<=r;
     g+=box(gx,gy,22,18,vis?(r===5&&c===3?'#38BDF8':'#1E3A5F'):'#0F172A',3,vis?'#38BDF8':'#334155',vis?.9:.5,vis?.9:.45);
     if(!vis)g+=label(gx+11,gy+13,'×',11,'#475569',600);
   }
   g+=label(292,312,'4. 叠几十层逐级提炼',14.5,'#A78BFA',660);
   ['第 1 层 · 字词搭配','第 8 层 · 指代关系','第 N 层 · 整句语义'].forEach((s,k)=>{
     g+=box(218,326+k*34,174,26,'#172B4D',8,'#818CF8',1.3)+label(305,344+k*34,s,12.5,'#E0E7FF',600);
   });
   g+=box(24,458,372,48,'#113B39',12,'#34D399',1.6)+label(mid,488,'不再逐字慢读：全句并行看清多重线索，精准锁定它指代水',13.5,'#6EE7B7',660);
 }else{
   // Left 60%: Parallel token row + Dual-head attention arcs + Multi-layer stack
   g+=label(320,70,'1. 全句贴位置编号并行进场 + 双路多头注意力同步抓线索',16.5,'#7DD3FC',640);
   const xs=[84,176,268,360,452,544],ty=110;
   toks.forEach((t,k)=>{
     const c=k===5?'#38BDF8':k===3?'#34D399':k===0?'#FBBF24':'#334155';
     g+=box(xs[k]-36,ty-24,72,54,'#132340',11,c,k===5||k===3||k===0?2.2:1.3)+
       label(xs[k],ty-8,'位置 '+(k+1),12,'#94A3B8',560)+label(xs[k],ty+17,t,21,'#F8FAFC',700);
   });
   // Head 1 (Cyan): 它 -> 水 & 喝掉
   g+=path('M544 142 C544 226 360 226 360 142','#38BDF8',4.6,.95)+
      path('M544 142 C544 190 452 190 452 142','#38BDF8',2.2,.65)+
      box(378,204,162,28,'#0C2948',14,'#38BDF8',1.4)+label(459,223,'蓝头：它 ══ 水（对象）',13.5,'#7DD3FC',660);
   // Head 2 (Amber): 水 -> 杯子
   g+=path('M360 142 C360 226 84 226 84 142','#FBBF24',3.8,.95)+
      box(126,204,168,28,'#33240C',14,'#FBBF24',1.4)+label(210,223,'橙头：水 ══ 杯子（位置）',13.5,'#FCD34D',660);
   // Multi-layer stack bottom left
   g+=label(314,274,'3. 把注意力计算与提炼网络叠加几十层，逐层吃透深层含义',16,'#C4B5FD',640);
   [
     {x:54,t:'第 1 层',s:'识别邻近词组',c:'#60A5FA'},
     {x:228,t:'第 6 层',s:'锁住代词指代',c:'#34D399'},
     {x:402,t:'第 N 层',s:'输出准确句意',c:'#A78BFA'}
   ].forEach((ly,k)=>{
     g+=box(ly.x,290,152,72,'#132340',12,ly.c,1.6)+label(ly.x+76,318,ly.t,17,ly.c,700)+label(ly.x+76,345,ly.s,14,'#CBD5E1',550);
     if(k<2)g+=path('M'+(ly.x+156)+' 326H'+(ly.x+170),ly.c,2.2)+put(shape('M-7 -4L1 0L-7 4Z',ly.c),ly.x+172,326);
   });
   // Right 38%: Classic Causal Attention Mask Matrix
   g+=ln(604,64,604,376,'#243B61',1.4);
   g+=label(786,70,'2. 续写因果遮罩（不偷看未来词）',16.5,'#FBBF24',640);
   const gx0=668,gy0=112,cs=38;
   toks.forEach((t,k)=>{
     g+=label(gx0+k*cs+cs/2,gy0-10,t,13,'#94A3B8',600)+label(gx0-12,gy0+k*cs+24,t,13,'#94A3B8',600,'end');
   });
   for(let r=0;r<6;r++)for(let c=0;c<6;c++){
     const x=gx0+c*cs,y=gy0+r*cs,vis=c<=r;
     const hot=(r===5&&c===3)||(r===3&&c===0);
     const fill=!vis?'#0D1628':hot?(r===5?'#0284C7':'#D97706'):'#1E3A5F';
     g+=box(x+2,y+2,cs-4,cs-4,fill,5,vis?'#38BDF8':'#334155',hot?2:.8,vis?.95:.5);
     g+=label(x+cs/2,y+24,!vis?'遮':hot?'强':'看',13,!vis?'#475569':hot?'#FFF':'#93C5FD',hot?700:540);
   }
   g+=label(786,364,'写第 k 个词时，只能参考左边已写内容',14.5,'#94A3B8',550);
   g+=box(60,398,860,44,'#113B39',14,'#34D399',1.5)+label(mid,426,'相比老式逐字排队模型，Transformer 靠并行连线 + 多头分工 + 遮罩 + 多层堆叠实现长文精准理解',16,'#6EE7B7',650);
 }
 return {art:g,h,clear:true}
});
piece('u3h-12','learning',env=>{
 const {p,key,pin,frame,label}=env;
 return stripLayout(env,[['预训练','先读大量不同材料'],['已有模型','圆点代表学到的数值'],['微调','亮点表示更新的数值']],j=>{
  let g='';
  if(!j){
   for(let k=0;k<3;k++){let x=-81+k*44,y=-50+k*6;g+=frame(x,y,76,86,p.hint,7);
    for(let z=0;z<4;z++)g+=ln(x+15,y+22+z*14,x+(z===3?39:61),y+22+z*14,p.a,3)
   }return g
  }
  for(let k=0;k<40;k++){
   const j2=j===2&&[3,6,11,27,30,33,39].includes(k),x=k%8*23-81,y=Math.floor(k/8)*23-45;
   g+=circ(x,y,j2?8.7:7.5,j2?p.b:p.a,j2?1:.24+(11*k%7)*.105)
  }
  return g
 })
});
piece('u6p-1','prompt',({q,W,mid,label,key,p,group,beam,frame})=>{
 const h=q?493:397;
 const options=[['材料','2026 年版素养框架'],['读者','第一次接触 AI 的人'],['要求','解释四个维度的含义']];
 let g='';
 for(let j=0;j<3;j++){
   const x=q?40:171+j*315,y=q?48+67*j:60,c=[p.a,p.c,p.b][j];
   if(q)g+=label(x,y,options[j][0],19,c,590,'start')+label(x+83,y,options[j][1],20,p.ink,550,'start')+ln(x,y+21,381,y+21,p.line);
   else g+=key(x,y,options[j][0],c,20)+label(x,y+52,options[j][1],22,p.ink,560)+path('M'+x+' 141C'+x+' 178 490 156 490 212',c,2,.76)
 }
 const s='请按所附 2026 年版素养框架原文列出四个维度，分别用一句话向初学者解释。';
 g+=key(mid,q?249:238,'这整段交给 AI 的任务说明就是提示词（教师课内演示）',p.b,q?15.5:18.5)+group(mid,q?327:291,q?['请按所附 2026 年版素养框架','原文列出四个维度，分别用一句话','向初学者解释。']:s,42,q?20:22,p.ink,615);
 g+=group(mid,q?438:355,q?['小学阶段禁止学生独自使用','开放式内容生成功能。']:'小学阶段禁止学生独自使用开放式内容生成功能。',36,q?17:18,p.sub);
 return {art:g,h}
});
piece('u6p-4','feedback',({q,p,W,mid,label,key,group,beam})=>{
 const h=q?512:360;
 let g=label(mid,42,'班级值日表定向反馈：保留人名分工，只改版式',q?17:23,p.ink,630);
 const days=['周一','周二','周三','周四','周五'],counts=[3,3,4,3,3];
 const left=q?mid:248,u=q?49:548,y=q?86:116;
 g+=key(left,y,'原稿挤成一段（人名与任务没错）',p.sub,q?15.5:18.5)+label(left,y+40,'周一到周五值日名单...',q?18:22,p.ink,595);
 g+=label(left,y+88,'保留人名与分工，改逐行表格并计人数',q?15.5:18.5,p.a,580);
 if(q)g+=beam(mid,194,mid,220,p.a);else g+=beam(438,162,512,162,p.a);
 days.forEach((s,j)=>{
    const v=(q?254:88)+j*(q?46:50);
    g+=label(u,v,s,q?18:21,p.ink,565,'start');
    for(let k=0;k<counts[j];k++)g+=circ(u+(q?114:124)+28*k,v-6,q?5.5:6.5,p.b);
    g+=label(u+(q?306:322),v,counts[j]+' 人',q?18:21,p.b,620,'end');
    if(j<4)g+=ln(u,v+15,u+(q?308:324),v+15,p.line,1)
 });
 return {art:g,h}
});
piece('u5j-1','splitTasks',({q,p,mid,W,label,key,beam})=>{
 const h=q?413:352;
 let g=label(mid,42,'校园科技节 12 块展板：四组并行编写再汇总编号',q?16.5:22,p.ink,620);
 const list=['太空','环保','医疗','交通'],set=[2,2,4,4];
 const X=q?[62,159,258,356]:[181,385,592,795];
 list.forEach((name,j)=>{
   const x=X[j],y=q?105:103,c=[p.warn,p.a,p.b,p.c][j];
   g+=label(x,y,name,q?19:24,c,620);
   for(let k=0;k<set[j];k++)g+=circ(x+(k-(set[j]-1)/2)*(q?21:27),y+37,6.8,c);
   g+=label(x,y+91,set[j]+' 块',q?18:22,p.ink,600);
   g+=path('M'+x+' '+(y+103)+'V'+(y+127)+'H'+mid,p.line,1.9)
 });
 g+=beam(mid,230,mid,261,p.a,2.4)+label(mid,310,'2 + 2 + 4 + 4 = 12 块展板汇总送印',q?20:28,p.ink,650);
 if(q)g+=key(mid,375,'分好主题并行核稿，最后统一编号',p.sub,17);
 return {art:g,h}
});
piece(['u5j-4','u6j-1','u5h-5','u6h-1','u8p-1','u12j-1'],'records',env=>{
 const {q,W,p,n,mid,label,key,frame,group,beam}=env;
 const info={
 'u5j-4':['核对运动会报名表 18 条参赛记录','检查项','通过条件',[['数量','共 18 条，与最新回执一致'],['格式','列明姓名、项目与组别'],['对应关系','无遗漏、无重复、无错栏']],'来源版本、格式和逐人对应分别检查。'],
 'u6j-1':['日期格式统一成月-日（示范与待处理分开）','原始日期','按示例改写',[['示范：五月三日','05-03'],['待处理：六月十日','06-10'],['验证顺序：五月二十三日','05-23']],'月和日都写两位，不足两位在前面添零。'],
 'u5h-5':['摘录使用指南遇到句子残缺','环节','处理方式',[['发现截字','立即暂停自动补写'],['核对版本','对照标题和发布年份'],['复查正文','改查同版完整原文']],'重要条件看不全时，停手回查可靠完整原文。'],
 'u6h-1':['校园水电节能调查分阶段交接','阶段步骤','核准后交给下一步的成果',[['阶段一核表','三个月原始水电明细表'],['阶段二复算','高耗能时段与楼层统计'],['阶段三建议','依据核准数字写改造方案']],'上一步核准的数据约束下一步，原表补录须重查全文。'],
 'u8p-1':['班级天气小站实验留痕表 · 三类独立记录不覆盖','记录类别','留存内容',[['原始输入','湿度 88% · 气压走低（原样留档）'],['程序预测','预测上午晴天（原样留档不涂改）'],['人工复核','值日实测下起毛毛雨（另列补记）']],'三类记录互不覆盖，后续才算得清真实错因与改进幅度。'],
 'u12j-1':['电子借阅核对表微创新 · 单行聚焦防串行','书名','当前状态',[['昆虫记','已归还'],['十万个为什么','已归还'],['天宫课堂笔记','借阅中'],['时间简史（当前核对行）','待扫码确认']],'其余行保持安静底色、只高亮当前核对行，分组实测验证能否减少看串行。']
 }[n];
 const [title,L,R,rows,cap]=info,x=q?30:206,y=q?124:122,u=q?166:462,h=(q?363:344)+(rows.length-3)*54;
 let g=label(mid,43,title,q?20:23,p.ink,610);
 const size=(t,w)=>Math.min(q?19:23,(w-7)/glyphUnits(t));
 g+=label(x,95,L,q?17:19,p.sub,550,'start')+label(u,95,R,q?17:19,p.sub,550,'start');
 g+=ln(x,110,W-x,110,p.line,1.4);
 rows.forEach(([a,b],j)=>{
  const v=y+23+j*54,on=j===rows.length-1;
  if(on)g+=box(x-12,v-31,W-2*x+24,49,p.a,10,'none',1,.08);
  g+=label(x,v,a,size(a,u-x-9),p.ink,530,'start')+label(u,v,b,size(b,W-u-x),on?p.a:p.b,on?640:555,'start')
 });
 g+=group(mid,h-39,cap,q?19:42,q?17:21,p.sub,525);
 return {art:g,h,clear:true}
});

const cycles={
 'x14':[['感知','前方有障碍'],['判断','程序选择转向'],['行动','电机带动车轮'],['再测量','检查前方是否畅通'],'新测量成为下一次判断的依据。'],
 'u4p-5':[['展示','一批候选内容'],['记录','本次点击了科普'],['估计','按示例规则调高偏好'],['重新排序','科普从第 5 升至第 2 位'],'图示为推荐排序示例规则。'],
 'u9h-14':[['找错例','移位后 2 错认成 3'],['提猜想','检查笔画是否被裁'],['定改法','尝试居中或补样本'],['独立复验','用新图双类重测'],'所有改法须在独立新样本上同时复验各类表现。']
};
piece('u6j-6','action',({q,mid,p,W,label,key,pin,group,beam,frame})=>{
 const h=q?470:343;
 let g=label(mid,q?39:42,'目标 · 遇雨调整校运会排期',q?21:23,p.ink,610);
 const y=q?99:99,fw=q?332:430;
 g+=frame(mid-fw/2,y-29,fw,56,p.line,14)+label(mid,y+7,'调用工具查天气与场地，按反馈定下一步',q?16.5:19.5,p.a,600);
 const opts=[['周四预报有雨','改查室内体育馆空档',p.a],['室内馆已占满','自动改查周五晴天档期',p.warn],['方案准备就绪','交给老师人工复核确认',p.b]];
 if(q){
   const x=49;
   g+=ln(x,126,x,357,p.line,2);
   opts.forEach(([condition,choice,tint],j)=>{
     const z=189+j*81;
     g+=pin(x,z-7,6,tint)+label(78,z-14,condition,18,tint,570,'start')+label(78,z+16,choice,19,p.ink,560,'start')
   })
 }else{
   const x0=mid,z=197;
   opts.forEach(([condition,choice,tint],j)=>{
     const x=mid+(j-1)*307;
     g+=path('M'+x0+' 127C'+x0+' 156 '+x+' 143 '+x+' 181',tint,2,.68)+pin(x,181,6,tint);
     g+=label(x,z+17,condition,21,tint,590)+label(x,z+55,choice,20.5,p.ink,530)
   })
 }
 g+=ln(q?35:96,h-69,W-(q?35:96),h-69,p.line,1.4);
 g+=label(mid,h-30,'每走一步都看真实反馈再调整，关键决定交由人确认。',q?16:19,p.sub,510);
 return {art:g,h,clear:true}
});
/* 机器人：教学楼走廊实拍配送机器人避障 + 激光感知扇区与绕障反馈闭环 */
piece('x14','cycle',env=>{
 const {q,W,mid,p,label,key,frame,photo,beam}=env,h=q?490:384;
 let g=label(mid,38,'实体机器人闭环：实时感知物理障碍 → 决策绕行 → 电机执行 → 再复测',q?16:21,p.ink,660);
 if(q){
   g+=photo('ch8_robot_room',26,62,368,204,12,p.a,2);
   g+=path('M170 210 L256 176 L256 234 Z',p.a,1.8,.7)+path('M152 246 Q190 258 286 248',p.b,3.2,.95,'6 4');
   const st=[['1. 感知','扫到前方黄锥',p.a],['2. 判断','选左侧空通道',p.c],['3. 行动','差速绕障前行',p.b],['4. 再测','确认越过回正',p.b]];
   st.forEach(([a,b,c],j)=>{
     const x=26+(j%2)*190,y=282+Math.floor(j/2)*84;
     g+=frame(x,y,178,70,c,12)+label(x+89,y+28,a,16,c,700)+label(x+89,y+54,b,15,p.ink,580);
   });
 }else{
   // Left: crisp real hallway robot photo with laser scan wedge + emerald detour arc overlay!
   g+=photo('ch8_robot_room',40,76,474,262,14,p.a,2);
   g+=shape('M236 226 L364 176 L364 274 Z','rgba(26,92,224,.18)','#38BDF8',1.8)+
      path('M208 290 Q288 326 420 278','#10B981',4,1,'8 5')+
      box(316,138,136,30,'rgba(15,23,42,.84)',15,'#FBBF24',1.5)+label(384,158,'激光发现黄锥障碍',13.5,'#FDE68A',700)+
      box(228,298,134,28,'rgba(6,78,59,.9)',14,'#34D399',1.4)+label(295,317,'规划左侧绕行弧线',13.5,'#A7F3D0',700);
   // Right: 4-step physical loop cards
   const st=[['1. 传感器感知','雷达扫到前方 2 米黄色警示锥',p.a],['2. 程序决策','算出左侧通路宽敞，指令向左绕行',p.c],['3. 电机执行','左右驱动轮差速转动完成避障',p.b],['4. 持续再感知','每秒多次复测，越过障碍后回正',p.b]];
   st.forEach(([a,b,c],j)=>{
     const y=78+j*68;
     g+=frame(542,y,398,56,c,12)+box(556,y+13,124,30,c,8,'none',0,.14)+label(618,y+33,a,15,c,700)+label(692,y+34,b,15.5,p.ink,580,'start');
   });
 }
 g+=key(mid,h-18,'与纯屏幕聊天 AI 不同，实体机器人必须不停应对物理世界的实时障碍与反馈。',p.sub,q?13.5:16.5);
 return {art:g,h,clear:true}
});
/* 误差分析与优化：水果分拣错例按主因归类 → 对症改造 → 独立新样本双类复验 */
piece('u9h-14','cycle',env=>{
 const {q,W,mid,p,label,key,frame,beam}=env,h=q?510:376;
 let g=label(mid,38,'水果分拣误差分析：先按错因归类找头号病根，再对症改进复验',q?16:21.5,p.ink,660);
 const causes=[['水珠反光刺眼（头号主因）',60,p.warn],['树叶遮住果蒂',30,p.a],['青熟颜色临界',10,p.sub]];
 if(q){
   g+=frame(26,64,368,186,p.line,14)+label(mid,94,'把全部认错样本排成错例墙统计',16.5,p.ink,660);
   causes.forEach(([nm,pct,c],j)=>{
     const y=126+j*42;
     g+=label(42,y,nm,14.5,c,620,'start')+label(378,y,pct+'%',15.5,c,700,'end')+box(42,y+8,336,10,p.gap,5)+box(42,y+8,336*pct/100,10,c,5);
   });
   g+=beam(mid,256,mid,280,p.a,2)+frame(26,286,368,84,p.a,14)+label(mid,318,'对症改法：补拍反光样本 + 加柔光灯罩',16.5,p.a,680)+label(mid,350,'不盲目堆数据，先治占 60% 的头号错因',14.5,p.sub,540)+
      beam(mid,376,mid,398,p.b,2)+frame(26,404,368,72,p.b,14)+label(mid,436,'独立新果双类复验：熟果青果同升 ✓',16.5,p.b,700);
 }else{
   // Left: Error Pareto chart
   g+=frame(40,80,416,244,p.line,16)+label(248,116,'1. 拆看错例墙 · 按错因占比排队',18.5,p.ink,680);
   causes.forEach(([nm,pct,c],j)=>{
     const y=162+j*56;
     g+=label(64,y,nm,16,c,640,'start')+label(432,y,pct+'%',17.5,c,720,'end')+box(64,y+10,368,13,p.gap,6)+box(64,y+10,368*pct/100,13,c,6);
   });
   g+=beam(466,202,508,202,p.a,2.6);
   // Right: Targeted Fix -> Independent Two-Class Recheck
   g+=frame(518,80,422,110,p.a,16)+box(536,96,126,30,p.a,10,'none',0,.14)+label(599,117,'2. 对症动手术',15.5,p.a,700)+
      label(729,150,'针对 60% 反光主因：补拍水珠反光图 + 加柔光罩',16.5,p.ink,640)+label(729,176,'比盲目乱加几千张正常图见效快得多',14.5,p.sub,540);
   g+=beam(729,194,729,218,p.b,2.4);
   g+=frame(518,222,422,102,p.b,16)+box(536,238,142,30,p.b,10,'none',0,.14)+label(607,259,'3. 独立新果复验',15.5,p.b,700)+
      label(729,292,'拿未见过的新苹果同时测熟果与青果，确认未改坏别类 ✓',15.5,p.b,660);
 }
 g+=key(mid,h-20,'误差分析的核心是先看清错在哪一类情况，再精准对症改进并拿独立样本复查。',p.sub,q?13.5:16.5);
 return {art:g,h,clear:true}
});
piece('u4p-5','cycle',env=>{
 const {n,q,p,W,H,label,key,group,frame,beam,mid,pin}=env,src=cycles[n],h=q?399:341;
 let g='';
 const x1=q?108:248,x2=W-x1,y1=q?84:78,y2=q?252:216;
 const nodes=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
 nodes.forEach(([x,y],i)=>{
   let c=[p.a,p.a,p.b,p.b][i],words=src[i];
   if(q)g+=key(x,y-27,(i+1)+'　'+words[0],c,18)+group(x,y+20,words[1],8,18,p.ink,570);
   else g+=label(x,y-11,words[0],21,c,590)+label(x,y+28,words[1],23,p.ink,570)+pin(x-152,y,7,c)
 });
 const d=q?73:155,hh=q?60:45;
 g+=beam(x1+d,y1,x2-d,y1,p.a)+beam(x2,y1+hh,x2,y2-hh,p.a)+beam(x2-d,y2,x1+d,y2,p.b);
 g+=path('M'+x1+' '+(y2-hh)+'V'+(y1+hh),p.b,1.8,.87,'5 5')+put(shape('M-5 9L0 0L5 9Z',p.b),x1,y1+hh);
 g+=group(mid,h-37,src[4],q?17:40,q?17:20,p.sub);
 return {art:g,h}
});
piece('u11h-1','causal',({q,p,mid,W,H,key,label,beam,group,frame})=>{
 const h=q?375:330,u=q?99:236,v=W-u,y=q?216:203;
 let g=label(mid,50,'可能的共同原因',q?18:20,p.sub,545)+label(mid,94,'原有练习量',q?23:26,p.c,610);
 for(let j=0;j<2;j++){
  const x=j?v:u,c=j?p.b:p.a;
  g+=beam(mid+(j?42:-42),112,x,y-44,p.c,2)+frame(x-(q?78:130),y-29,q?156:260,58,c,27)+label(x,y+8,j?'测验成绩':'工具使用频率',q?21:24,c,620);
 }
 g+=ln(u+(q?81:139),y,v-(q?81:139),y,p.hint,2,.67,'6 6');
 g+=key(mid,y-(q?11:16),q?'相关≠因果':'同时变化不等于因果',p.sub,q?17:18);
 g+=group(mid,h-45,'原本爱练习的人可能既用得多又考得好，因果须靠对照实验检验。',q?18:40,q?17:20,p.sub);
 return{art:g,h}
});
piece('u2j-7','lineage',({q,p,W,mid,key,label,frame,pin,beam,group})=>{
 let g='',h=q?384:320;
 const y=79;
 g+=frame(mid-116,y-35,232,70,p.warn,15)+label(mid,y+8,'同一条原始消息',q?22:24,p.warn,620);
 for(let j=0;j<3;j++){
  const x=mid+(j-1)*(q?126:288),a=q?222:202;
  g+=path('M'+mid+' 114C'+mid+' 157 '+x+' 128 '+x+' '+(a-22),p.a,2.3,.78)+pin(x,a-20,7,p.a)+label(x,a+29,'分支'+'甲乙丙'[j],q?19:22,p.ink,570)
 }
 g+=group(mid,h-44,'沿三条路径传播，原始消息仍只有一条。',q?18:39,q?18:22,p.sub);
 return{art:g,h}
});
piece('u7h-7','timeline',({q,W,mid,p,label,key,group,beam,pin,frame})=>{
 const h=q?388:340;
 let g=label(mid,q?34:39,'疑似合成的停课收费片段',q?21:24,p.ink,620);
 const width=q?187:267,top=q?84:91;
 // This is an actual synthetic waveform from the book. No speaker identity is implied.
 g+=box(mid-width/2-9,top-32,width+18,64,p.bright,9,p.line,1.5);
 g+=microform(examples[6],mid-width/2,top,width,25,p.a,71);
 const y=q?181:184;
 for(let j=0;j<2;j++){
   const x=mid+(j?1:-1)*(q?99:208),c=j?p.b:p.a;
   g+=path('M'+mid+' '+(top+33)+'V'+(top+39)+' C'+mid+' '+(top+61)+' '+x+' '+(y-45)+' '+x+' '+(y-10),c,2,.87)+pin(x,y-11,5,c);
   g+=label(x,y+27,j?'核实说法':'追查出处',q?20:23,c,630);
   g+=group(x,y+(q?76:64),q?(j?['换个独立渠道','核实关键说法']:['查最初发布','找原片和凭证']):(j?'换个独立渠道，核实关键说法':'查最初发布，找原片和凭证'),22,q?18:20,p.ink)
 }
 g+=ln(q?28:100,h-77,W-(q?28:100),h-77,p.line,1.2);
 g+=group(mid,h-40,q?['内容凭证能提供来源和编辑线索。','片段讲的事还要另查。']:'内容凭证能提供来源和编辑线索。片段讲的事还要另查。',36,q?17:20,p.sub,500);
 return {art:g,h}
});
piece('u1p-6','policy',({q,p,mid,W,label,group,pin,key})=>{
 let g='';const h=q?469:342;
 for(let j=0;j<3;j++){
  const c=[p.a,p.b,p.c][j],loc=books[2].sections[j],x=q?41:95,y=q?[46,204,308][j]:77+j*83;
  if(j<2)g+=ln(x,y,x,q?[204,308][j]:y+83,p.line,2.2);
  g+=pin(x,y,7,c)+label(x+23,q?y+7:y+8,loc.label,q?19:22,c,630,'start');
  const raw=loc.quote.replace(/^(小学|初中|高中)阶段/,'');
  const lines=q&&j===0?['禁止学生独自使用开放式生成','（如自由编故事），教师可在课内','适当使用辅助教学']:j===0?raw.replace('开放式内容生成功能','开放式内容生成功能（如自由编故事）'):raw;
  g+=group(q?65:245,q?y+(j?43:68):y+7,lines,q?17:32,q?18:21,p.ink,525,'start',1.4)
 }
 g+=key(mid,q?406:h-29,'《中小学生成式人工智能使用指南（2025年版）》',p.sub,q?17:19);
 return{art:g,h,clear:true}
});
piece('u12j-5','prototype',env=>{
 const {p,q,W,mid,H,label,frame,group,key}=env;
 const states=[['先做原型','按下开始朗读'],['试用排查','检验原位暂停'],['迭代补齐','暂停不跳位，再按接着读']];
 return stripLayout(env,states,j=>{
   if(j===1)return label(0,22,'？',76,p.warn,550);
   let g=put(spectrumMini(p,'read'),0,-14,.9);
   g+=ln(-90,48,93,48,p.line,7)+ln(-90,48,j?28:-86,48,p.a,7)+circ(j?28:-86,48,7,p.a);
   return g+circ(0,-15,29,p.bright,1,p.a,1.6)+(j?box(-10,-27,7,25,p.b,2)+box(3,-27,7,25,p.b,2):shape('M-8 -28L13 -15L-8 -2Z',p.a))
 })
});

function enlargeArt(targetEl){
 const plane=targetEl?.closest?.('.artbook')||$('.artbook');if(!plane)return;
 if(pop.open&&plane.closest('#popup')){dismissLayer();return}
 prepareExclusiveDialog(pop);
 trackLayer('art');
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
function saveIllustration(svg,w,h,name,el){
 const text=svg.replace(/<svg /,'<svg width="'+w+'" height="'+h+'" ').replace(/ class="vectorPlate [^"]*"/,'');
 downloadFigure(text,name,el)
}
function downloadFigure(text,name,el){
 const uri=URL.createObjectURL(new Blob([text],{type:'image/svg+xml;charset=utf-8'})),a=document.createElement('a');
 a.href=uri;a.download=name+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(uri),3500);
 const message='已请求下载 SVG 图像，请在浏览器下载列表查看';
 toast(message);
 const heading=el?.closest('.bigHead')?.querySelector('h2');
 if(heading){
   clearTimeout(heading._saveFeedback);
   if(!heading._previous)heading._previous=heading.textContent;
   heading.textContent=message;
   settleItem(el.querySelector('svg'));
   heading._saveFeedback=setTimeout(()=>{if(heading.isConnected)heading.textContent=heading._previous},1750)
 }
}
function saveArt(el){
 const compact=!!$('#popup .narrowPlate')?.getBoundingClientRect().width;
 const current=mountedPlate(),{svg,w,h}=pagePlate(current,compact,document.documentElement.dataset.theme==='night');
 saveIllustration(svg,w*2,h*2,glossary?.name||current.title,el)
}

/* 07 能力边界：真实晴天清晰停车牌 vs 雨夜树枝遮挡眩光停车牌（彻底告别像素 2 移位） */
piece('u3p-10','limit',({q,W,mid,p,key,label,frame,photo})=>{
 const h=q?524:402;
 let g=label(mid,q?34:40,'同一套路牌识别系统：边界以内稳准，超出边界极易失效',q?16.5:22.5,p.ink,660);
 const cards=[
   {img:'ch1_07_sign_clear',tag:'边界以内 · 晴天正面清晰',res:'✓ 准确识别：停车标志 99%',foot:'光线充足无遮挡，符合常见训练条件',c:p.b,ok:true},
   {img:'ch1_07_sign_occluded',tag:'超出边界 · 雨夜遮挡眩光',res:'× 识别失效：特征残缺易漏认',foot:'树枝遮挡 + 强车灯眩光，超出安全范围',c:'#DC2626',ok:false}
 ];
 cards.forEach((it,j)=>{
   if(q){
     const y=56+j*224;
     g+=frame(18,y,384,210,it.c,16)+photo(it.img,28,y+12,364,142,12,it.c,1.6);
     g+=box(38,y+20,186,26,it.ok?'rgba(8,115,99,.92)':'rgba(185,28,28,.92)',13)+label(131,y+38,it.tag,13,'#FFF',680);
     g+=box(112,y+58,196,62,'none',8,it.ok?'#22C55E':'#F59E0B',2.6,it.ok?'':'6 4');
     g+=label(mid,y+176,it.res,16,it.c,680)+key(mid,y+198,it.foot,p.sub,13.5);
   }else{
     const x=34+j*466,w=446,y=62;
     g+=frame(x,y,w,302,it.c,18)+photo(it.img,x+14,y+44,w-28,196,13,it.c,1.6);
     g+=box(x+16,y+12,216,24,it.c,12,'none',0,.14)+label(x+124,y+29,it.tag,14.5,it.c,690);
     // Detection frame right over the STOP sign center
     g+=box(x+w*.33,y+82,w*.34,112,'none',8,it.ok?'#22C55E':'#F59E0B',2.8,it.ok?'':'6 4');
     g+=label(x+w/2,y+268,it.res,18,it.c,690)+key(x+w/2,y+292,it.foot,p.sub,14.5);
   }
 });
 g+=key(mid,h-14,'任何智能工具都有明确的能力边界，关键安全场景必须留好人工接管。',p.sub,q?14.5:17);
 return {h,art:g,clear:true}
});

/* Ch2 泛化与评估：真实晴天正面训练狗照 vs 陌生雨夜背影测试狗照（彻底告别 5×5 移位格） */
piece('u3j-15','trial',({q,p,mid,W,label,key,frame,beam,photo})=>{
 const h=q?548:408;
 let g=label(mid,q?34:40,'泛化检验：练过的晴天旧照满分不算数，陌生雨夜新照认对才算过关',q?15:21.5,p.ink,660);
 if(q){
   g+=frame(18,58,384,210,p.a,16)+box(30,70,192,24,p.a,12,'none',0,.14)+label(126,87,'练过的旧照（练习题）',14,p.a,680);
   g+=photo('ch2_dog_grass',30,104,154,146,12,p.a,1.5)+
      label(204,138,'死背旧图模型：✓ 100%',15.5,p.sub,620,'start')+
      label(204,174,'真学会规律模型：✓ 100%',15.5,p.b,650,'start')+
      key(290,218,'旧照高分看不出真假本事',p.warn,14);
   g+=beam(mid,272,mid,296,p.b,2.4);
   g+=frame(18,300,384,216,p.b,16)+box(30,312,216,24,p.b,12,'none',0,.14)+label(138,329,'从未见过的雨夜背影照（新大考）',13.5,p.b,680);
   g+=photo('ch2_12_dog_rain',30,346,154,152,12,p.b,1.6)+
      box(198,354,192,62,'rgba(220,38,38,.10)',10,'#DC2626',1.4)+label(294,380,'死背旧图模型',14,'#DC2626',680)+label(294,403,'× 换天换角度就认错',13.5,p.ink,560)+
      box(198,426,192,66,'rgba(8,115,99,.10)',10,p.b,1.5)+label(294,453,'真学会规律模型',14,p.b,680)+label(294,477,'✓ 稳稳认出是金毛狗',13.5,p.ink,600);
 }else{
   // Left: Seen training photo
   g+=frame(34,64,296,296,p.a,16)+box(52,78,186,26,p.a,13,'none',0,.14)+label(145,96,'练习阶段看过的旧照',15,p.a,680);
   g+=photo('ch2_dog_grass',52,114,260,186,12,p.line,1.3)+label(182,324,'晴天正面 · 两个模型都考 100%',15.5,p.ink,620)+key(182,348,'光看旧题成绩分不出谁在死记硬背',p.sub,13.5);
   g+=beam(336,212,374,212,p.b,2.6);
   // Middle: Unseen rainy night rear-view photo
   g+=frame(380,64,296,296,p.b,16)+box(398,78,204,26,p.b,13,'none',0,.14)+label(500,96,'全新未见测试照（考泛化）',15,p.b,680);
   g+=photo('ch2_12_dog_rain',398,114,260,186,12,p.b,1.7)+label(528,324,'雨夜街灯 + 斜后方全新视角',15.5,p.b,650)+key(528,348,'训练相册里从未出现过这种画面',p.sub,13.5);
   g+=beam(682,212,714,212,p.b,2.6);
   // Right: Result comparison
   g+=frame(720,64,226,138,'#DC2626',15)+box(736,78,136,24,'#DC2626',12,'none',0,.14)+label(804,95,'死背旧图 · 泛化差',14,'#DC2626',700)+
      label(833,136,'× 认错成其他物体',17,'#DC2626',680)+key(833,168,'只会照搬正面草地特征',p.sub,14);
   g+=frame(720,222,226,138,p.b,15)+box(736,236,136,24,p.b,12,'none',0,.14)+label(804,253,'学会规律 · 泛化强',14,p.b,700)+
      label(833,294,'✓ 照样稳稳认出狗',17,p.b,690)+key(833,326,'跨越光线与视角变化',p.sub,14);
   g+=key(mid,388,'评估泛化必须拿出未参与训练的新样本实测，旧题满分绝不等于真学会。',p.sub,17);
 }
 return {art:g,h,clear:true}
});
piece('u1h-7','study',({q,W,mid,p,key,label,group,numeral})=>{
 const h=q?406:361;
 let g=key(mid,42,'高中数学随机对照研究 · 基础版 AI 组 vs 同阶段对照组',p.sub,q?15.5:20);
 const x=q?174:479,k=q?3:6;
 g+=ln(x,83,x,246,p.hint,1.6,.8,'4 5');
 g+=key(x,79,'0',p.sub,q?17:19);
 for(let j=0;j<2;j++){
  const y=127+85*j,v=j?-17:48,c=j?p.warn:p.b;
  g+=label(q?15:52,y+7,j?'闭卷独立测验':'带书笔记练习',q?16.5:21,p.ink,570,'start');
  g+=box(x+(v<0?v*k:0),y-12,Math.abs(v*k),24,c,5)+label(q?391:912,y+10,j?'−17%':'+48%',q?22:29,c,640,'end')
 }
 g+=group(mid,q?295:280,'练习阶段两组均可用课本笔记，独立闭卷均不用 AI。',q?18:42,q?16.5:19.5,p.ink,540);
 g+=key(mid,h-33,'百分数是相对同阶段对照组的差异，不是同一人卷面分差。',p.sub,q?15:18);
 return {art:g,h,clear:true}
});
piece('u2h-1','study',({q,W,mid,p,label,group,key})=>{
 const h=q?375:346;
 let g=label(mid,48,'2024 年全球互联网使用率估计',q?19:23,p.ink,600);
 ['城市人口','农村人口'].forEach((s,i)=>{
   const y=115+i*82,c=i?p.b:p.a,x=q?37:225,w=q?345:584;
   g+=label(q?32:54,y,s,q?20:22,p.sub,570,'start')+label(q?386:935,y,'约 '+[83,48][i]+'%',q?24:26,c,630,'end');
   g+=box(x,y+(q?19:-15),w,17,p.gap,6)+box(x,y+(q?19:-15),w*[.83,.48][i],17,c,6);
 });
 g+=group(mid,q?295:269,'83 减 48 等于 35，相差约 35 个百分点（仅统计上网率，非 AI 技能）。',q?16.5:42,q?16.5:20,p.sub);
 g+=key(mid,h-23,'分母分别是城市总人口和农村总人口',p.sub,q?16:19);
 return {art:g,h,clear:true}
});

/* 失败归因：实拍银杏叶三组对照（正拍 ✓ vs 强逆光发黑 × vs 手指遮挡 ×），彻底消灭像素 2 */
piece('u8h-1','matched',({q,mid,W,p,key,label,frame,photo,group})=>{
 const h=q?570:398;
 let art=label(mid,38,'实拍银杏叶三组失败归因对照：锁定拍摄干扰，而非盲目重训模型',q?16:21.5,p.ink,660);
 const cards=[
   ['1. 顺光正拍原图','叶片轮廓与脉络清晰','识别：银杏叶 ✓',p.b,0],
   ['2. 强逆光拍暗','画面过暗，细节糊成黑影','误判：鹅掌楸 ×',p.warn,1],
   ['3. 手指遮挡缺口','关键裂口特征被手指挡住','误判：鹅掌楸 ×',p.warn,2]
 ];
 cards.forEach(([head,sub,res,c,idx])=>{
   const w=q?368:284,ih=q?114:162;
   const x=q?26:40+idx*308,y=q?64+idx*158:76;
   art+=frame(x,y,w,q?144:266,c,14);
   const px=q?x+12:x+16,py=q?y+14:y+44,pw=q?124:252,ph=q?116:146;
   art+=photo('ch10_leaf_scan',px,py,pw,ph,10,c,1.6);
   // Realistic visual perturbation overlays for Case 2 (heavy backlight dark) & Case 3 (finger/shadow occluder)
   if(idx===1){
     art+=box(px,py,pw,ph,'#020617',10,'none',0,.72)+label(px+pw/2,py+ph/2+5,'强逆光过暗',15,'#FDE68A',700);
   }else if(idx===2){
     art+=box(px+pw*.24,py+ph*.08,pw*.52,ph*.50,'#1E293B',12,'#F87171',2,.88)+label(px+pw/2,py+ph*.36,'异物遮挡裂口',14,'#FCA5A5',700);
   }
   if(q){
     art+=label(x+150,y+38,head,16.5,p.ink,700,'start')+label(x+150,y+72,sub,14.5,p.sub,540,'start')+label(x+150,y+112,res,17.5,c,720,'start');
   }else{
     art+=label(x+w/2,y+30,head,17.5,p.ink,700)+label(x+w/2,y+218,sub,14.5,p.sub,560)+
          box(x+32,y+230,w-64,28,c,14,'none',0,.14)+label(x+w/2,y+249,res,16,c,720);
   }
 });
 art+=group(mid,q?h-34:h-18,q?['正拍能稳稳认对，说明模型识得银杏；','优先加取景引导与补光，比盲目重训更对症。']:'正拍能稳稳认对，说明模型本身识得银杏；优先加拍照取景引导与补光，比盲目重训更对症。',48,q?13.5:16.5,p.sub,540);
 return {art,h:q?h+18:h,clear:true}
});
