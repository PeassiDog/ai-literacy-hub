/* Start the offline document after all feature registrations. */
window.addEventListener('pagehide',()=>{
 pauseDocument();if(typeof attempts!=='undefined')remember('experiments',Object.fromEntries(attempts));
 remember('place',savePlace())
});
attachLayerKeys();systemLook();
const fitQueryHint=()=>{
 const field=$('.find input'),width=field.clientWidth;
 if(width<=1)return;
 const hint=width<150?'中英文搜词':width<349?'搜 Token / Harness 或提问':'搜中英文（如 Token / Harness）或白话提问（/ 或 Ctrl+K）';
 if(field.placeholder!==hint)field.placeholder=hint
};
if(window.ResizeObserver)new ResizeObserver(fitQueryHint).observe($('.find input'));else fitQueryHint();
// The veil belongs to .layout. Bind here so a touch is also a click on WebKit.
$('.layout').addEventListener('click',e=>{if(e.target===e.currentTarget&&!$('#matches').hidden)endSearch()});
// Keep a stationary tap distinct from a drag. Some touch browsers only
// report touchend after a previous swipe, without emulating a mouse click.
function bindFindTap(field){
 let tap=null;
 field.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'&&$('#matches').hidden&&e.button===0){
     try{field.setPointerCapture(e.pointerId)}catch{}
   }
 });
 field.addEventListener('touchstart',e=>{
   const point=e.touches[0];
   tap=e.touches.length===1&&$('#matches').hidden?{x:point.clientX,y:point.clientY,time:e.timeStamp}:null
 },{passive:true});
 field.addEventListener('touchcancel',()=>{tap=null},{passive:true});
 field.addEventListener('touchend',e=>{
   const start=tap;tap=null;
   const point=e.changedTouches[0];
   if(!point||!start||e.touches.length||e.timeStamp-start.time>480||Math.hypot(point.clientX-start.x,point.clientY-start.y)>9)return;
   if(e.cancelable)e.preventDefault();
   if(document.activeElement===field)startSearch();else field.focus({preventScroll:true})
 },{passive:false})
}
bindFindTap($('.find input'));
$('.find input').addEventListener('focus',startSearch);
document.addEventListener('focusin',e=>{if(!e.target?.closest?.('.find')&&!$('#matches').hidden)endSearch()});
$('.find input').addEventListener('click',()=>{if($('#matches').hidden)startSearch()});
$('.find input').addEventListener('compositionstart',()=>{composing=true});
$('.find input').addEventListener('compositionend',()=>{composing=false;startSearch()});
try{history.scrollRestoration='manual'}catch{}
function launchAtlas(){
try{
document.body.classList.add('deskReady');
const startLocation=recall('place',null);
const [,startView,field]=urlKey().split('/');
if(!urlKey()){
  // First open without a deep link ALWAYS shows the open 10-chapter Total Map.
  article=U[recall('current','')]||articles[0];page='explore';section=article.section;glossary=null;
  restoringMap={id:article.id,all:true};
  travelLog=[article.id];
  show();
}else if(startView==='explore'){
  if(U[field])article=U[field];
  page='explore';section=article.section;glossary=null;
  restoringMap={id:article.id,all:true};
  travelLog=[article.id];
  show();if(U[field])openMapSection(sections.indexOf(article.section),true,article.id);
}else if(urlKey().startsWith('page/')&&['dict','atlas','films','stars','docs'].includes(startView)){
 page=startView;railTab=page==='dict'?'dict':'index';
 if(page==='docs'&&books[Number(field)])bookIndex=Number(field);
 if(page==='atlas')filterStage=stageLabels[Number(field)-1]||'';
 if(page==='dict')revealLetter=letters.includes(field)?field:'';
 if(page==='films')activeFilmId=filmRoute(field);
 show()
}else if(startLocation?.page==='read'&&startLocation.key===article.id&&urlKey()===(startLocation.word||article.id))restore(startLocation);
else show();
try{history.replaceState({entry:savePlace(),depth:historyCursor},'',location.href)}catch{}
window.resumeInput?.();
if(document.activeElement?.matches('.find input'))startSearch();
if(typeof window.__ATLAS_DONE__==='function')window.__ATLAS_DONE__();
}catch(bootErr){
 if(typeof window.__ATLAS_FAIL__==='function')window.__ATLAS_FAIL__(bootErr);
 throw bootErr;
}
}
if(urlKey()){
 const category=Atlas.routeGroup(urlKey());
 Atlas.load(category).then(launchAtlas,window.__ATLAS_FAIL__)
}
else if(document.hidden)launchAtlas();
else {
 // Defer binding to the first task after DOM parsing. The real title is already visible.
 // A real click or key can start the map immediately. There is no timer gate.
 const channel=new MessageChannel();
 let started=false;
 const activate=()=>{
   if(started)return;
   started=true;
   document.removeEventListener('pointerdown',activate,true);
   document.removeEventListener('keydown',activate,true);
   document.removeEventListener('visibilitychange',activate);
   channel.port1.close();channel.port2.close();
   launchAtlas()
 };
 channel.port1.onmessage=activate;
 document.addEventListener('pointerdown',activate,true);
 document.addEventListener('keydown',activate,true);
 document.addEventListener('visibilitychange',activate);
 channel.port2.postMessage(0)
}

function countDown(){
 clearTimeout(toast.timer);const el=$('#status');
 if(el.childNodes.length&&!el.matches(':hover,:focus-within'))toast.timer=setTimeout(()=>fastHide(el,()=>el.replaceChildren()),3400)
}
for(const event of ['mouseenter','focusin'])$('#status').addEventListener(event,()=>clearTimeout(toast.timer));
for(const event of ['mouseleave','focusout'])$('#status').addEventListener(event,countDown);
