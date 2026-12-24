function activeScene(){return typeof scenes==='undefined'?null:scenes[article.animation]}
let movieTime=0,ticking=0,cover=true,playing=false,tm=0,stepStopAt=null;
const positions={},reduced=lowMotion;
function movie(d){
 setFilmStart(d,null);
 return '<figure id="player" data-film="'+d.id+'" data-unit="'+article.id+'" aria-label="'+d.title+'"><div class="canvas" title="点击画面放大细看">'+(d.id==='intro'?soundTools():'')+'<svg class="screen" viewBox="0 0 1200 410" role="img"></svg>'+
 '<div class="mobileCaption" hidden></div></div><div class="controls">'+
 btn('stepNext',icon('forward',15,true)+'<span>开始</span>','stepNextBtn','从第 1 步开始逐步播放')+
 btn('play',icon('film',15,false)+'<span>自动连播</span>','watch','连续自动播放全部步骤')+
 '<div class="seek"><div class="timelineRail"><input aria-label="图解进度" type="range" step=".01" min="0" value="0" max="'+d.seconds+'"></div><span class="times"></span></div>'+
 ib('maximize','expand','放大图解','maxi',19)+'</div>'+
 '<div class="steps" style="--n:'+d.steps.length+'">'+d.steps.map((s,i)=>btn('step:'+i,'<i>'+(i+1)+'</i><span'+(s.length>4?' data-wide':'')+'>'+s+'</span>','cue')).join('')+'</div></figure>'
}
function seconds(t){let n=Math.floor(t);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function updateClock(d,el,force=false){
 const meter=el.querySelector('input');
 if(!manual)meter.value=movieTime;
 meter.parentElement.style.setProperty('--done',movieTime/d.seconds);
 const totalSeconds=Math.ceil(d.seconds),shown=movieTime>=d.seconds?totalSeconds:Math.floor(movieTime);
 const s=seconds(cover?0:shown)+' / '+seconds(totalSeconds),out=el.querySelector('.times');
 if(s!==out.textContent)out.textContent=s;
 const idx=cover?0:Math.min(d.steps.length-1,Math.floor(movieTime/d.duration));
 if(force||tm!==idx){
   el.querySelectorAll('.cue').forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)));tm=idx;
   syncButton()
 }
 const cue=cover?d.steps[0]+' · 0:00':d.steps[idx]+' · '+seconds(shown);
 if(meter.getAttribute('aria-valuetext')!==cue)meter.setAttribute('aria-valuetext',cue);
}
let manual=false,continueAfter=false,paintTicket=0;
function paint(force){
 const d=activeScene(),el=$('#player');if(!d||!el||el.dataset.unit!==article.id)return;
 const svg=el.querySelector('.screen'),mobile=compactFilm();
 const frameIdx=Math.min(d.steps.length-1,Math.floor(movieTime/d.duration));
 const useStill=reduced.matches&&!cover;
 const t=useStill?d.duration*(frameIdx+.999):movieTime;
 const cacheKey=[d.id,mobile,cover,useStill?frameIdx:t,d.id==='intro'?activeSignal:0].join('|');
 if(svg._frame!==cacheKey||force){
   svg._frame=cacheKey;
   const f=getFrame(d,t,cover,true,mobile);
   if(!svg._draw||svg._small!==mobile){
    const extra=d.id==='diffuse'?mountainLayers().map((h,i)=>'<g id="hills'+i+'">'+h+'</g>').join(''):'';
    svg.innerHTML=backdrop().split('</defs>')[0]+'</defs><defs>'+extra+'</defs><g class="dynamic"></g>';
    svg._draw=svg.querySelector('.dynamic');svg._small=mobile;
    svg._last='';svg._word='';
   }
   let patch=f.dynamic;
   if(d.id==='intro')drawVoice(f,mobile);
   if(mobile)patch=phoneFrame(d,f);
   if(d.id==='diffuse')mountainLayers().forEach((h,i)=>patch=patch.replaceAll(h,'<use href="#hills'+i+'"/>'));
   if(patch!==svg._last){svg._draw.innerHTML=patch;svg._last=patch}
   if(!mobile&&svg.getAttribute('viewBox')!=='0 0 1200 410')svg.setAttribute('viewBox','0 0 1200 410');
   if(svg._word!==f.words){
    svg.setAttribute('aria-label',f.words);svg._word=f.words;
   }
 }
 updateClock(d,el,force);syncButton()
}
function syncButton(){
 if(!document.getElementById("player"))return;
 const d=activeScene();if(!d)return;
 const stepBtn=$('.stepNextBtn');
 if(stepBtn){
   const finished=!cover&&!playing&&movieTime>=d.seconds-.15;
   const stepLabel=cover?'开始':finished?'重播':'下一步';
   const stepIcon=cover?'forward':finished?'reset':'go';
   if(stepBtn.dataset.label!==stepLabel){
     stepBtn.dataset.label=stepLabel;
     stepBtn.innerHTML=icon(stepIcon,15,stepIcon==='forward')+'<span>'+stepLabel+'</span>';
     stepBtn.setAttribute('aria-label',cover?'从第 1 步开始逐步播放':finished?'重新从第 1 步播放':'播放下一步');
   }
 }
 const b=$('.watch');if(!b)return;
 const idleLabel=reduced.matches?'按步连播':'自动连播';
 const state=playing?'暂停':cover?idleLabel:movieTime>=d.seconds-.15?'重播全部':idleLabel;
 if(b.dataset.label!==state){b.dataset.label=state;b.innerHTML=icon(playing?'pause':state==='重播全部'?'reset':'film',15,playing)+'<span>'+state+'</span>';b.setAttribute('aria-label',state)}
}
function pause(){
 playing=false;stepStopAt=null;cancelAnimationFrame(ticking);
 syncButton()
}
// A play-marked control is an explicit start. A tap on the central drawing,
 // a search, an article next/back and a restored location always stay quiet.
let playerSight=null;
function watchVisibility(node){
 if(!window.IntersectionObserver||!node)return;
 if(!playerSight)playerSight=new IntersectionObserver(records=>{
   const e=records[records.length-1];
   if(e&&e.target===$('#player')&&!e.isIntersecting&&!manual&&!pop.open&&playing)pause()
 });
 playerSight.disconnect();playerSight.observe(node)
}
function play(stopAt=null){
 if(playing&&stopAt===null){pause();return}
 const d=activeScene();if(!d)return;
 if(playing)cancelAnimationFrame(ticking);
 stepStopAt=stopAt;
 if(previewCue>=0){movieTime=previewCue*d.duration;previewCue=-1}
 else if(stopAt===null&&(movieTime>=d.seconds||cover))movieTime=0;
 cover=false;playing=true;
 const start=performance.now()-movieTime*1000;
 let before=-1000;paint(true);
 const loop=now=>{
  if(!playing)return;
  const targetEnd=stepStopAt!==null?Math.min(stepStopAt,d.seconds):d.seconds;
  if(now>before||now-start>=targetEnd*1000){
   before=now;movieTime=clamp((now-start)/1000,0,targetEnd);
   paint(false);
   if(movieTime>=targetEnd){pause();return}
  }
  ticking=requestAnimationFrame(loop)
 };ticking=requestAnimationFrame(loop)
}
function playSingleStep(idx){
 const d=activeScene();if(!d)return;
 const i=clamp(idx,0,d.steps.length-1);
 const endAt=Math.min(d.seconds,(i+.985)*d.duration);
 if(reduced.matches){seek(endAt);return}
 previewCue=-1;cover=false;movieTime=i*d.duration+.005;
 play(endAt)
}
function seek(t){
 const d=activeScene();if(!d)return;
 if(playing)pause();previewCue=-1;cover=false;movieTime=clamp(t,0,d.seconds);paint(false);positions[article.id]={time:movieTime,cover,signal:activeSignal};clearTimeout(seek.save);seek.save=setTimeout(()=>remember('times',positions),170)
}
function enlarge(){
 const d=activeScene();if(!d)return;
 if(pop.open){if(pop.querySelector('#player')){closeFigure();return}pop.close()}
 const player=$('#player');if(!player)return;
 prepareExclusiveDialog(pop);
 trackLayer('movie');pop.source=player.querySelector('.maxi');
 pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(d.title)+'</h2><div>'+btn('svg',icon('save',16)+'保存当前画面（SVG）','plain','保存当前画面为 SVG 矢量图')+ib('close','close','关闭')+'</div></div>';
 pop.setAttribute('aria-labelledby','popTitle');
 const origin=player.getBoundingClientRect(),anchor=document.createElement('div');
 anchor.className='filmAnchor';anchor.style.height=origin.height+'px';player.before(anchor);pop.append(player);
 const maxi=pop.querySelector('.maxi');if(maxi){maxi.setAttribute('aria-label','退出全屏');maxi.title='退出全屏'}
 if(!pop.open)pop.showModal();paint(true);bindMagnifier(pop);moveFrom(origin,pop)
}
pop.onclose=restorePopup;
function restorePopup(){
 if(pop.open||!pop.hasChildNodes())return;
 pop.source=null;
 resetMagnifier();
 const mp=pop.querySelector('.mediaPlate');
 if(mp){
   pauseAllMedia();
   const anchor=$('.mediaAnchor');
   if(anchor){anchor.replaceWith(mp);syncMediaPlate(mp)}
 }
 const el=pop.querySelector('#player');
 const canReturn=el&&el.dataset.unit===article.id&&(page==='read'||page==='films'||(page==='explore'&&orbitView?.chapter))&&!area.querySelector('#player');
 if(canReturn){
  const maxi=el.querySelector('.maxi');if(maxi){maxi.setAttribute('aria-label','放大图解');maxi.title='放大图解'}
  const anchor=$('.filmAnchor'),target=$('.entryPage .how');
  if(anchor){anchor.replaceWith(el);paint(true);el.querySelector('.maxi')?.focus({preventScroll:true})}
  else if(target){target.before(el);paint(true);el.querySelector('.maxi')?.focus({preventScroll:true})}
 }
 pop.replaceChildren()
};
function vector(){
 const d=activeScene();pause();
 const t=cover?0:movieTime;
 const frame=compactFilm()?pocketSheet:sheet;
 const i=Math.min(d.steps.length-1,Math.floor(t/d.duration));
 const name=d.title.split(' · ')[0]+'_'+(cover?'封面':i+1);
 downloadFigure(frame(d,reduced.matches&&!cover?(i+.999)*d.duration:t,cover),name,$('#popup [data-act=svg]'))
}
