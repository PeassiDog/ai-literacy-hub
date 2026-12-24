/* Small, interruptible changes use a common vocabulary. Never delay the action. */
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)'),osTheme=matchMedia('(prefers-color-scheme: dark)');
const motionTokens=/* MOTION_TOKENS */;
const transitions=Object.freeze({
 tap:motionTokens['dur-tap'],fast:motionTokens['dur-fast'],
 change:motionTokens['dur-panel'],travel:motionTokens['dur-space'],
 focus:motionTokens['dur-space'],move:motionTokens['ease-spring'],out:motionTokens['ease-exit']
});
// An element has one transition owner. Logical state and focus change immediately.
// If a new intent arrives, sample the visible frame and discard the old callback.
const runningFx=new WeakMap(),activeFx=new Set();
const canMove=()=>!lowMotion.matches&&!document.hidden;
function cancelFx(el){
 const anim=runningFx.get(el);
 if(!anim)return;
 activeFx.delete(anim);runningFx.delete(el);anim.oncancel=anim.onfinish=null;anim.cancel()
}
function endFx(el){
 const anim=runningFx.get(el);if(anim)anim.onfinish?.()
}
function settleMotion(){
 for(const a of Array.from(activeFx))a.onfinish?.()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)settleMotion()});
window.addEventListener('pagehide',settleMotion);
function tween(el,from,to,ms=transitions.change,action=null,curve=null,solidAt=0){
 if(!el)return;
 const last=runningFx.get(el);
 const play=el.isConnected&&el.animate&&canMove()&&ms>0;
 if(last){
   if(play){
     const now=getComputedStyle(el);
     from={...from};
     for(const k of ['transform','opacity'])if(k in from)from[k]=now[k];
     ms=Math.min(ms,transitions.fast)
   }
   cancelFx(el)
 }
 if(!play){action?.();return}
 // Sheet opacity resolves early. Position keeps easing while both layers
 // remain readable. A reversed motion starts at its current visual pose.
 const keys=solidAt?[from,{offset:solidAt,opacity:action?from.opacity:1},to]:[from,to];
 const a=el.animate(keys,{duration:ms,easing:curve||(action?transitions.out:transitions.move),fill:'both'});
 runningFx.set(el,a);activeFx.add(a);
 const done=()=>{
   activeFx.delete(a);
   if(runningFx.get(el)!==a)return;
   runningFx.delete(el);a.onfinish=a.oncancel=null;
   a.cancel();action?.()
 };
 a.onfinish=a.oncancel=done;
 return a
}
function arrive(el,px=4,ms=transitions.change){
 if(!el)return;
 el.style.pointerEvents='';
 return tween(el,{opacity:.5,transform:'translateY('+px+'px)'},{opacity:1,transform:'none'},ms)
}
function settleItem(el,dir=0){
 if(!el||!canMove())return;
 return tween(el,{opacity:.64,transform:dir?'translateY('+(dir*3)+'px)':'scale(.84)'},{opacity:1,transform:'none'},transitions.fast)
}
function appear(el){return tween(el,{opacity:.78},{opacity:1},transitions.tap)}
function fastHide(el,hide){
 el.style.pointerEvents='none';
 if(el.hidden||!canMove()){cancelFx(el);hide();return}
 tween(el,{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'},transitions.fast,hide)
}
// A count changes once, to the true value. Only the glyphs respond.
function changeValue(el,value,dir=1,animate=true){
 if(!el||el.textContent===String(value))return;
 el.textContent=value;
 if(animate)settleItem(el,dir)
}
function focusChange(el,dir=1,ms=transitions.tap){
 if(!el||!canMove())return;
 return tween(el,{opacity:.78,transform:'translateX('+(Math.sign(dir)*7)+'px)'},{opacity:1,transform:'none'},ms)
}
function enterSheet(surface){
 return tween(surface,{opacity:.28,transform:'translateY(34px)'},{opacity:1,transform:'none'},transitions.change,null,null,.40)
}
function exitSheet(surface,finish){
 return tween(surface,{opacity:1,transform:'none'},{opacity:0,transform:'translateY(28px)'},transitions.fast,finish,null,.53)
}
// On discrete choices the selection surface can travel without moving text.
// Read only the two endpoints, even if the content underneath was rebuilt.
const movableChoices=new Set(['level','book','dictFilter','filmMode','filmGroup','labSub']);
function choiceStart(kind,button){
 if(!button?.isConnected||!movableChoices.has(kind)||!canMove())return;
 const source=button.parentElement.querySelector('[aria-pressed="true"]');
 if(!source||source===button)return;
 const b=(source.querySelector('.choiceInk')||source).getBoundingClientRect();
 return b.width&&b.height?b:null
}
function choiceEnd(kind,from){
 const next=area.querySelector('[data-act^="'+kind+':"][aria-pressed="true"]');
 if(!next||!canMove())return;
 const dest=next.getBoundingClientRect();
 if(!dest.width||!dest.height)return;
 const dx=from.left-dest.left+(from.width-dest.width)/2,dy=from.top-dest.top+(from.height-dest.height)/2;
 if(Math.abs(dy)>dest.height*1.6||Math.abs(dx)>dest.width*3.2||Math.abs(dx)+Math.abs(dy)<2){
   settleItem(next.querySelector('svg'));return
 }
 const ink=document.createElement('i');
 ink.className='choiceInk';ink.setAttribute('aria-hidden','true');
 next.append(ink);next.classList.add('travelChoice');
 const begin='translate('+dx+'px,'+dy+'px) scaleX('+clamp(from.width/dest.width,.62,1.6)+')';
 tween(ink,{transform:begin,opacity:.62},{transform:'none',opacity:1},transitions.tap,()=>{
   ink.remove();next.classList.remove('travelChoice')
 },transitions.move)
}
function changePage(dir=1){
 const pageRoot=area.firstElementChild;
 if(!pageRoot||!canMove())return;
 const el=pageRoot.querySelector('.sectionHeading,.entryPage h1,.filmTheater h1,.guideCopy h1,.wordnote,h1');
 focusChange(el,dir,transitions.change)
}
function revealLesson(lens,dir){
 if(!lens||!canMove())return;
 // Leave the toolbar, reading column and the moving video on stable layers.
 const head=lens.querySelector('.splitEntry h1');
 focusChange(head,dir,transitions.tap);
 const n=lens.querySelector('.lensMeta');
 if(n)appear(n)
}
function toggleDetails(d){
 const s=d.querySelector(':scope > summary');
 let body=d.querySelector(':scope > .expandBody');
 if(!body){body=document.createElement('div');body.className='expandBody';while(s.nextSibling)body.append(s.nextSibling);d.append(body)}
 const closing=d.open&&!d.hasAttribute('data-closing');
 if(closing&&body.contains(document.activeElement))s.focus({preventScroll:true});
 function commit(next){
   const rows=[];
   // Limit the layout handoff to nearby siblings that are actually on screen.
   if(canMove()&&d.isConnected&&d.open!==next){
     for(let item=d.nextElementSibling;item&&rows.length<5;item=item.nextElementSibling){
       if(item.hidden)continue;
       const r=item.getBoundingClientRect();if(r.top>innerHeight)break;
       if(r.bottom>0&&r.height>0&&r.height<innerHeight)rows.push([item,r.top])
     }
   }
   d.open=next;d.removeAttribute('data-closing');
   const moves=rows.map(([item,y])=>[item,y-item.getBoundingClientRect().top]);
   for(const [el,dy]of moves)if(Math.abs(dy)>1){
     const delta=Math.sign(dy)*Math.min(14,Math.abs(dy));
     tween(el,{transform:'translateY('+delta+'px)'},{transform:'none'},transitions.tap)
   }
 }
 // A long experiment stays in normal flow. Never promote it to a texture.
 if(!canMove()){
   cancelFx(body);body.inert=false;body.style.pointerEvents='';commit(!closing);return
 }
 if(closing){
   const small=body.getBoundingClientRect().height<=Math.min(innerHeight,680);
   if(!small){cancelFx(body);commit(false);return}
   d.setAttribute('data-closing','');body.inert=true;
   fastHide(body,()=>{commit(false);body.inert=false;body.style.pointerEvents=''})
 }else{
   commit(true);body.inert=false;body.style.pointerEvents='';
   if(body.getBoundingClientRect().height<=Math.min(innerHeight,680))arrive(body,-5,transitions.tap);
   else{
     const start=body.querySelector('h2,h3,p,li,button');
     if(start)appear(start)
   }
 }
}
// Keep the media at its native aspect ratio. A bounded offset communicates
// its origin even when the source is almost outside the viewport.
function moveFrom(origin,el){
 if(!origin||!el?.isConnected||!canMove())return;
 cancelFx(el);
 const r=el.getBoundingClientRect();
 const dx=clamp((origin.left-r.left+(origin.width-r.width)/2)*.14,-22,22);
 const dy=clamp((origin.top-r.top+(origin.height-r.height)/2)*.14,-22,22);
 tween(el,{transform:'translate('+dx+'px,'+dy+'px) scale(.967)',opacity:.68},{transform:'none',opacity:1},transitions.travel)
}
function prepareExclusiveDialog(target){
 if(typeof hideTip==='function')hideTip();
 if(typeof endSearch==='function'&&$('#matches')&&!$('#matches').hidden)endSearch();
 for(const d of $$('dialog[open]'))if(d!==target){
   if(d===pop)closeFigure(false);else d.close()
 }
}
function closeFigure(restoreFocus=true){
 if(!pop.open)return;
 const source=pop.source;
 cancelFx(pop);
 pop.close();
 restorePopup();
 if(!restoreFocus)return;
 const target=source?.isConnected?source:$('.zoomArt');
 if(target?.isConnected){
   target.focus({preventScroll:true});settleItem(target.querySelector('.ico')||target)
 }
}
function appearance(dark=document.documentElement.dataset.theme==='night'){
 return ib('theme',dark?'sun':'moon',dark?'切换为浅色模式':'切换为深色模式','theme',20)
}
let paletteFrame=0;
function applyTheme(next,manual){
 const root=document.documentElement,changed=root.dataset.theme!==next;
 if(changed&&!window.resumeInput&&canMove()){
   cancelAnimationFrame(paletteFrame);
   root.setAttribute('data-palette-switch','');
   paletteFrame=requestAnimationFrame(()=>{paletteFrame=requestAnimationFrame(()=>{
     root.removeAttribute('data-palette-switch');paletteFrame=0
   })})
 }
 root.dataset.theme=next;
 const button=$('.theme');
 if(button){
   const night=next==='night',label=night?'切换为浅色模式':'切换为深色模式';
   if(button.title!==label){
     button.title=label;button.setAttribute('aria-label',label);
     button.innerHTML=icon(night?'sun':'moon',20);
     if(manual)tween(button.firstElementChild,{transform:'rotate('+(night?-32:32)+'deg) scale(.82)',opacity:.6},{transform:'none',opacity:1},transitions.change)
   }
 }
 if(changed&&(orbitView||area.querySelector('.inner,.entryPage')))refreshPalette()
}
function systemLook(reset=false){
 const key=reset?'auto':recall('tone','auto');
 applyTheme(key==='auto'?(osTheme.matches?'night':'day'):key,false)
}
function refreshPalette(){
 if(typeof redrawPlates==='function'&&(area.querySelector('.vectorPlate,.artbook')||pop.open))redrawPlates();
 if(orbitView){
   resizeOrbit();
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
 remember('tone',next);applyTheme(next,true)
}
osTheme.addEventListener('change',()=>{if(recall('tone','auto')==='auto')systemLook()});
lowMotion.addEventListener('change',()=>{
 if(lowMotion.matches){settleMotion();pause()}
 const o=orbitView;
 if(o){
   const actions=o.dock?.querySelector('.discover'),keep=actions?.contains(document.activeElement);
   if(actions)actions.innerHTML=readingActions(o.a);
   if(keep)actions.querySelector('.readFocus').focus({preventScroll:true});
   if(lowMotion.matches){finishBounce(o);if(o.flight){const end=o.flight.dest;stopFlight(o);o.cam={...end}}}
   resizeOrbit()
 }else if($('#player'))paint(true);
});

/* Enlarged images and movies share one reversible zoom. Only the graphic pans. */
let loupe=null;
function resetMagnifier(){
 if(!loupe)return;
 const {plane,surface,observer}=loupe;
 cancelFx(surface);observer?.disconnect();if(plane.isConnected)plane.replaceWith(...surface.childNodes);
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
   const vx=l.w*(l.scale-1)/2,vy=l.h*(l.scale-1)/2;
   l.x=clamp(x,-vx,vx);l.y=clamp(y,-vy,vy);
   surface.style.transform=l.scale>1?'translate('+r2(l.x)+'px,'+r2(l.y)+'px) scale('+l.scale+')':'none'
 };
 l.w=plane.clientWidth;l.h=plane.clientHeight;
 l.move=move;
 function reflectZoom(){
   const on=l.scale>1;
   if(on===plane.classList.contains('panReady'))return;
   plane.classList.toggle('panReady',on);plane.tabIndex=on?0:-1;
   if(on){
     plane.setAttribute('role','region');
     plane.setAttribute('aria-label',l.scale===2?'图像放大两倍，可拖动或用方向键查看':'图像放大，可拖动或用方向键查看')
   }else{plane.removeAttribute('aria-label');plane.removeAttribute('role')}
   button.title=on?'恢复原大':'放大两倍';button.setAttribute('aria-label',button.title);
   button.setAttribute('aria-pressed',String(on));button.innerHTML=icon(on?'zoomOut':'zoomIn',20);
   settleItem(button.firstElementChild)
 }
 l.reflect=reflectZoom;
 function takeOver(){
   if(!runningFx.has(surface))return;
   const transform=getComputedStyle(surface).transform;
   cancelFx(surface);
   if(transform!=='none'&&window.DOMMatrixReadOnly){
     const m=new DOMMatrixReadOnly(transform);
     l.scale=clamp(m.a,1,3);move(m.e,m.f);reflectZoom()
   }
 }
 plane.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   takeOver();if(l.scale===1)return;
   plane.setPointerCapture(e.pointerId);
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
   takeOver();
   const next=clamp(Number((l.scale+(e.deltaY<0?.35:-.35)).toFixed(2)),1,3);
   if(next===l.scale)return;
   const r=plane.getBoundingClientRect(),prev=l.scale;
   l.scale=next;
   reflectZoom();
   if(l.scale===1){l.move(0,0);return}
   const cx=e.clientX-(r.left+r.width/2),cy=e.clientY-(r.top+r.height/2);
   const ratio=l.scale/prev;
   l.move(l.x*ratio+cx*(1-ratio),l.y*ratio+cy*(1-ratio))
 },{passive:false});
 plane.addEventListener('keydown',e=>{
   if(l.scale===1)return;
   const direction={ArrowLeft:[.26,0],ArrowRight:[-.26,0],ArrowUp:[0,.26],ArrowDown:[0,-.26]}[e.key];
   if(direction){e.preventDefault();takeOver();move(l.x+direction[0]*l.w,l.y+direction[1]*l.h)}
 });
 l.observer=new ResizeObserver(()=>{
   if(l!==loupe)return;
   const w=plane.clientWidth,h=plane.clientHeight;
   if(w===l.w&&h===l.h)return;
   cancelFx(surface);l.w=w;l.h=h;move(l.x,l.y)
 });l.observer.observe(plane)
}
function toggleMagnifier(x,y){
 const l=loupe;if(!l)return;
 const {button,surface,plane}=l,old=surface.style.transform||'none';
 const on=l.scale===1;l.scale=on?2:1;
 l.reflect();
 const r=plane.getBoundingClientRect();
 l.move(x==null?0:r.left+r.width/2-x,y==null?0:r.top+r.height/2-y);
 tween(surface,{transform:old},{transform:surface.style.transform},transitions.change);
 if(button.matches(':focus-visible')&&on)plane.focus({preventScroll:true});
}
