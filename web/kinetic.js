/* Small, interruptible changes use a common vocabulary. Never delay the action. */
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)'),osTheme=matchMedia('(prefers-color-scheme: dark)');
const motionTokens=getComputedStyle(document.documentElement);
const motionToken=k=>motionTokens.getPropertyValue('--'+k).trim();
const transitions=Object.freeze({
 tap:parseFloat(motionToken('dur-tap')),fast:parseFloat(motionToken('dur-tap')),
 change:parseFloat(motionToken('dur-panel')),travel:parseFloat(motionToken('dur-space')),
 focus:parseFloat(motionToken('dur-space')),move:motionToken('ease-spring'),out:motionToken('ease-exit')
});
let runningFx=new WeakMap();
function tween(el,from,to,ms=transitions.change,action=null){
 if(!el)return;
 const last=runningFx.get(el);
 if(last){
   const now=getComputedStyle(el);
   for(const k in from)if(k==='transform'||k==='opacity')from[k]=now[k];
   last.cancel()
 }
 if(!el.animate||lowMotion.matches||document.hidden){runningFx.delete(el);action?.();return}
 const a=el.animate([from,to],{duration:ms,easing:action?transitions.out:transitions.move,fill:'both'});
 runningFx.set(el,a);
 a.onfinish=()=>{
   if(runningFx.get(el)!==a)return;
   runningFx.delete(el);action?.();a.cancel()
 }
 return a
}
function arrive(el,px=4,ms=transitions.change){if(el)el.style.pointerEvents='';return tween(el,{opacity:0,transform:'translate3d(0,'+px+'px,0)'},{opacity:1,transform:'none'},ms)}
function settleItem(el){return tween(el,{opacity:.7,transform:'scale(.83)'},{opacity:1,transform:'none'},transitions.fast)}
function appear(el){return tween(el,{opacity:.78},{opacity:1},transitions.tap)}
function fastHide(el,hide){
 el.style.pointerEvents='none';
 if(el.hidden||lowMotion.matches){hide();return}
 tween(el,{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'},transitions.tap,hide)
}
function changePage(dir=1){
 const pageRoot=area.firstElementChild;
 if(!pageRoot||lowMotion.matches)return;
 const focus=pageRoot.querySelector('.wordnote,.readerTop+h1,.mapMast,.innerTop+h1');
 // A motion cue stays near the change in focus. Never promote the long article to a texture.
 const el=focus||pageRoot.querySelector('h1');if(!el)return;
 tween(el,{opacity:.62,transform:'translate3d('+(dir*6)+'px,0,0)'},{opacity:1,transform:'none'},transitions.change)
}
function toggleDetails(d){
 const s=d.querySelector('summary');
 let body=d.querySelector('.expandBody');
 if(!body){body=document.createElement('div');body.className='expandBody';while(s.nextSibling)body.append(s.nextSibling);d.append(body)}
 const open=d.open&&!d.hasAttribute('data-closing');
 const after=()=>Array.from(d.parentElement.children).filter(x=>x!==d&&(d.compareDocumentPosition(x)&4)&&x.getBoundingClientRect().top<innerHeight+150);
 function layout(next){
   const moving=after().map(el=>[el,el.getBoundingClientRect().top]);
   d.open=next;d.removeAttribute('data-closing');
   if(lowMotion.matches)return;
   const moves=moving.map(([el,y])=>[el,y-el.getBoundingClientRect().top]);
   for(let [el,dy] of moves)if(Math.abs(dy)>1)tween(el,{transform:'translateY('+dy+'px)'},{transform:'none'},transitions.change)
 }
 if(open){
   d.setAttribute('data-closing','');fastHide(body,()=>{layout(false)})
 }else{
   layout(true);arrive(body,-4);
 }
}
function betweenRects(from,to){
 const dx=from.left-to.left+(from.width-to.width)/2,dy=from.top-to.top+(from.height-to.height)/2;
 return 'translate('+dx+'px,'+dy+'px) scale('+from.width/Math.max(1,to.width)+','+from.height/Math.max(1,to.height)+')'
}
function moveFrom(origin,el){
 if(!el||!origin||!el.isConnected)return;
 if(el===pop)el.origin=origin;
 if(lowMotion.matches)return;
 tween(el,{transform:betweenRects(origin,el.getBoundingClientRect()),opacity:.55},{transform:'none',opacity:1},transitions.travel)
}
// Guarantee at most one native dialog and zero lingering return ghosts or tooltips.
function prepareExclusiveDialog(target){
 $$('.returning').forEach(el=>el.remove());
 if(typeof hideTip==='function')hideTip();
 if(typeof endSearch==='function'&&$('#matches')&&!$('#matches').hidden)endSearch();
 for(const d of $$('dialog[open]')){if(d!==target)d.close()}
}
// Release the native modal immediately. Animate a non-dialog copy back to its source.
function closeFigure(){
 if(!pop.open)return;
 $$('.returning').forEach(el=>el.remove());
 const art=!!pop.querySelector('.artWall'),isVid=!!pop.querySelector('.isVideoWall'),origin=isVid?$('.mediaAnchor')?.getBoundingClientRect():art?$('.artbook')?.getBoundingClientRect():pop.origin;
 if(origin&&!isVid&&!lowMotion.matches&&!document.hidden){
   const rect=pop.getBoundingClientRect(),copy=document.createElement('div');
   copy.className='returning';copy.inert=true;copy.setAttribute('aria-hidden','true');
   copy.innerHTML=pop.innerHTML;
   copy.querySelectorAll('[id]').forEach(el=>{el.classList.add(el.id);el.removeAttribute('id')});
   Object.assign(copy.style,{position:'fixed',margin:0,left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
   document.body.append(copy);
   const a=tween(copy,{opacity:1,transform:'none'},{opacity:0,transform:betweenRects(origin,rect)},transitions.travel);
   if(a)a.finished.finally(()=>copy.remove());else copy.remove()
 }
 pop.close();
 if(art)$('.zoomArt')?.focus({preventScroll:true})
}
function appearance(){
 const dark=document.documentElement.dataset.theme==='night';
 return ib('theme',dark?'sun':'moon',dark?'切换为浅色模式':'切换为深色模式','theme',20)
}
function systemLook(reset=false){
 const key=reset?'auto':recall('tone','auto');
 document.documentElement.dataset.theme=key==='auto'?(osTheme.matches?'night':'day'):key;
 if($('.theme')){$('.theme').outerHTML=appearance();refreshPalette()}
}
function refreshPalette(){
 redrawPlates();
 if(orbitView){
   resizeOrbit();
   const wrap=orbitView.chapter?.stage?.querySelector('.lensPlateWrap');
   if(wrap&&U[wrap.dataset.id]){
     const night=document.documentElement.dataset.theme==='night';
     const oldSvg=wrap.querySelector('svg');
     if(oldSvg)oldSvg.outerHTML=pagePlate(U[wrap.dataset.id],innerWidth<=640,night,'lens').svg
   }
   if(orbitView.chapter)drawClusterEdges(orbitView)
 }
 const screen=$('#player .screen');
 if(screen){screen._draw=null;paint(true)}
 const lab=$('.workbench');
 if(lab){
   const spec=experiments.get(article.id);
   if(spec)lab.querySelector('.labImage').innerHTML=spec.render(attempts.get(article.id)??spec.start).graph;
   if($('.votePlot')){
     const host=document.createElement('div');host.innerHTML=ballotPanel().panel;
     $('.votePlot').replaceWith(host.querySelector('.votePlot'))
   }
 }
 if(pop.open&&$('.artWall')&&!$('.artWall.mediaWall')){
   const a=mountedPlate(),dim=document.documentElement.dataset.theme==='night';
   $('.artWall .panArt').innerHTML=pagePlate(a,false,dim,'wall').svg+pagePlate(a,true,dim,'wall').svg
 }
}
function switchTheme(){
 const next=document.documentElement.dataset.theme==='night'?'day':'night';
 remember('tone',next);document.documentElement.dataset.theme=next;
 $('.theme').outerHTML=appearance();settleItem($('.theme'));refreshPalette();changePage()
}
osTheme.addEventListener('change',()=>{if(recall('tone','auto')==='auto')systemLook()});
lowMotion.addEventListener('change',()=>{
 if(lowMotion.matches){document.getAnimations().forEach(a=>{try{a.finish()}catch{}});pause()}
 const o=orbitView;
 if(o){
   if(o.chapter?.film){stopLensFilm(o.chapter);paintLensFilm(o,true)}
   const actions=o.dock?.querySelector('.discover'),keep=actions?.contains(document.activeElement);
   if(actions)actions.innerHTML=readingActions(o.a);
   if(keep)actions.querySelector('.readFocus').focus({preventScroll:true});
   if(lowMotion.matches&&o.flight){const end=o.flight.dest;stopFlight(o);o.cam={...end}}
   resizeOrbit()
 }else if($('#player'))paint(true);
 else if(typeof page!=='undefined'&&page==='films'){const y=area.scrollTop;otherPage();area.scrollTop=y}
});

/* Enlarged images and movies share one reversible zoom. Only the graphic pans. */
let loupe=null;
function resetMagnifier(){
 if(!loupe)return;
 const {plane,surface,observer}=loupe;
 observer?.disconnect();if(plane.isConnected)plane.replaceWith(...surface.childNodes);
 loupe=null
}
function bindMagnifier(dialog){
 resetMagnifier();
 const videoStage=dialog.querySelector('.isVideoWall .mediaStage');
 const art=videoStage||dialog.querySelector('.artWall'),plot=dialog.querySelector('.screen')||art?.querySelector('svg,img,video');
 if(!plot)return;
 const head=dialog.querySelector('.bigHead>div');
 head.insertAdjacentHTML('afterbegin',ib('magnify','zoomIn','放大两倍','magButton',20));
 const button=head.querySelector('.magButton');button.setAttribute('aria-pressed','false');
 const plane=document.createElement('div'),surface=document.createElement('div');
 plane.className='panFrame';surface.className='panArt';
 plane.append(surface);
 if(art){
   const children=Array.from(art.children);art.prepend(plane);
   for(const child of children){
     if(videoStage&&surface.moveBefore)surface.moveBefore(child,null);
     else surface.append(child)
   }
 }else{
    plot.before(plane);const field=dialog.querySelector('.liveField');
    if(field)surface.append(field);
    surface.append(plot)
 }
 loupe={button,plane,surface,scale:1,x:0,y:0};
 const l=loupe;
 const move=(x,y)=>{
   const vx=plane.clientWidth*(l.scale-1)/2,vy=plane.clientHeight*(l.scale-1)/2;
   l.x=clamp(x,-vx,vx);l.y=clamp(y,-vy,vy);
   surface.style.transform=l.scale>1?'translate3d('+r2(l.x)+'px,'+r2(l.y)+'px,0) scale('+l.scale+')':'none'
 };
 l.move=move;
 plane.addEventListener('pointerdown',e=>{
   if(l.scale===1||e.button!==0||!e.isPrimary)return;
   runningFx.get(surface)?.finish();plane.setPointerCapture(e.pointerId);
   l.drag={x:e.clientX-l.x,y:e.clientY-l.y,id:e.pointerId};plane.classList.add('held')
 });
 plane.addEventListener('pointermove',e=>{if(l.drag?.id===e.pointerId)move(e.clientX-l.drag.x,e.clientY-l.drag.y)});
 const drop=()=>{l.drag=null;plane.classList.remove('held')};
 plane.addEventListener('lostpointercapture',drop);plane.addEventListener('pointercancel',drop);plane.addEventListener('pointerup',drop);
 if(videoStage){
   // A completed drag must not become a play/pause click.
   plane.addEventListener('click',e=>{if(l.scale>1)e.stopPropagation()});
 }else plane.addEventListener('dblclick',e=>{toggleMagnifier(e.clientX,e.clientY)});
 plane.addEventListener('wheel',e=>{
   e.preventDefault();
   const next=clamp(Number((l.scale+(e.deltaY<0?.35:-.35)).toFixed(2)),1,3);
   if(next===l.scale)return;
   const r=plane.getBoundingClientRect(),prev=l.scale;
   l.scale=next;
   const on=l.scale>1;
   plane.classList.toggle('panReady',on);plane.tabIndex=on?0:-1;
   button.title=on?'恢复原大':'放大两倍';button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(on));button.innerHTML=icon(on?'zoomOut':'zoomIn',20);
   if(!on){l.move(0,0);return}
   const cx=e.clientX-(r.left+r.width/2),cy=e.clientY-(r.top+r.height/2);
   const ratio=l.scale/prev;
   l.move(l.x*ratio+cx*(1-ratio),l.y*ratio+cy*(1-ratio))
 },{passive:false});
 plane.addEventListener('keydown',e=>{
   if(l.scale===1)return;
   const direction={ArrowLeft:[.26,0],ArrowRight:[-.26,0],ArrowUp:[0,.26],ArrowDown:[0,-.26]}[e.key];
   if(direction){e.preventDefault();move(l.x+direction[0]*plane.clientWidth,l.y+direction[1]*plane.clientHeight)}
 });
 l.observer=new ResizeObserver(()=>{if(l===loupe)move(l.x,l.y)});l.observer.observe(plane)
}
function toggleMagnifier(x,y){
 const l=loupe;if(!l)return;
 const {button,surface,plane}=l,old=surface.style.transform||'none';
 const on=l.scale===1;l.scale=on?2:1;
 plane.classList.toggle('panReady',on);plane.tabIndex=on?0:-1;
 if(on){plane.setAttribute('role','region');plane.setAttribute('aria-label','图像放大两倍，可拖动或用方向键查看')}
 else{plane.removeAttribute('aria-label');plane.removeAttribute('role')}
 const r=plane.getBoundingClientRect();
 l.move(x==null?0:r.left+r.width/2-x,y==null?0:r.top+r.height/2-y);
 tween(surface,{transform:old},{transform:surface.style.transform},transitions.change);
 button.title=on?'恢复原大':'放大两倍';button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(on));button.innerHTML=icon(on?'zoomOut':'zoomIn',20);
 if(button.matches(':focus-visible')&&on)plane.focus({preventScroll:true});
}
