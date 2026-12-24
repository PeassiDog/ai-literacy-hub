/* A full-screen sheet is one step in the local journey. Pressing Back inside
   a sheet closes it without re-creating the player, its scroll area or the board.
   When a sheet leads to a new article, that article takes the sheet's place. */
let revivingLayer=false,layerClosing=null,navPending=false;
function goHistory(delta,fallback){
 if(!Number.isInteger(delta)||!delta||Math.abs(delta)>=history.length){fallback?.();return}
 navPending=true;let settled=false;
 const done=()=>{if(settled)return;settled=true;clearTimeout(timer);window.removeEventListener('popstate',onPop);navPending=false};
 const onPop=()=>done();
 const timer=setTimeout(()=>{done();fallback?.()},90);
 window.addEventListener('popstate',onPop,{once:true});
 try{history.go(delta)}catch{done();fallback?.()}
}
const openSurface=()=>$('#choicePanel').open||!!orbitView?.chapter?.mobileMap||!!orbitView?.peek||pop.open||$('#mapPanel').open||document.body.classList.contains('drawer');
function trackLayer(name,detail=null){
 if(revivingLayer)return;
 if(layerClosing){layerClosing.next={name,detail};return}
 const layer={name,detail};
 const state={entry:savePlace(),depth:historyCursor};
 try{
    if(history.state?.layer?.name===name)history.replaceState({...state,layer,under:history.state.under||null},'',location.href);
    else if(history.state?.layer)history.pushState({...state,layer,under:history.state.layer},'',location.href);
    else{
      history.replaceState(state,'',location.href);
      history.pushState({...state,layer},'',location.href)
    }
 }catch{}
}
function retireLayer(){
 if($('#choicePanel').open){retireChoices();return}
 if(document.body.classList.contains('drawer')){drawer(false);return}
 if(orbitView?.chapter?.mobileMap&&!pop.open&&!$('#mapPanel').open){toggleMobileMap(false,true);return}
 if(orbitView?.peek)retirePaper();
 if(pop.open)closeFigure();
 if($('#mapPanel').open)$('#mapPanel').close()
}
function dismissLayer(){
 retireLayer();
 if(layerClosing){layerClosing.next=null;return}
 if(!history.state?.layer)return;
 const mark=layerClosing={depth:historyCursor};
 try{history.back()}catch{layerClosing=null;syncRoute()}
}
function layerMove(state){
 if(layerClosing?.depth===state.depth&&!state.layer){
   const {next,after}=layerClosing;layerClosing=null;
   if(after)after();
   if(next&&openSurface())trackLayer(next.name,next.detail);
   return true
 }
 layerClosing=null;
 if(state.depth===historyCursor&&!state.layer&&openSurface()){
   retireLayer();return true
 }
 if(!state.layer)return false;
 if(state.entry?.page!==page||state.entry?.key!==article.id){
    historyCursor=state.depth;restore(state.entry,false)
 }
 revivingLayer=true;
 const {name,detail}=state.layer;
 try{
   if(name==='movie'&&$('#player')&&!pop.open)enlarge();
   if(name==='art'&&$('.artbook')&&!pop.open)enlargeArt();
   if(name==='drawer')drawer(true);
   if(name==='picker'&&typeof openChoicePanel==='function')openChoicePanel(detail.type);
   if(name==='chapterContents')toggleMobileMap(true,true);
   if(name==='group'&&!$('#mapPanel').open)showGroup(detail.id,detail.focus);
   if(name==='links'&&!$('#mapPanel').open)allNeighbours();
   if(name==='trail'&&!$('#mapPanel').open)showTrail(!!detail?.bridge);
   if(name==='peek'&&!orbitView?.peek)openPaper(detail?.order||0);
   if(name==='sectionMap'&&!$('#mapPanel').open)openMapSection(detail.slot,true)
 }finally{revivingLayer=false}
 return true
}
function attachLayerKeys(){
 for(const dialog of [pop,$('#mapPanel')]){
    dialog.addEventListener('cancel',e=>{e.preventDefault();dismissLayer()});
    dialog.addEventListener('close',()=>{
       if(!navPending&&!openSurface()&&history.state?.layer&&!revivingLayer&&!layerClosing)dismissLayer()
    })
 }
}
function focusReader(){
 const target=$('.bookBody .focused')||area;
 if(target!==area)target.tabIndex=-1;
 target.focus({preventScroll:true})
}
// These steps actually contain the requested observation, not just a related example.
// Never let a preview for a new term overwrite a paused point in the full article.

let previewCue=-1,restoringFilm=null;
function currentFilm(){
 return page==='read'&&$('#player')?{time:movieTime,cover,signal:activeSignal,cue:previewCue}:null
}
function setFilmStart(d,state){
 const cue=glossary?.unit===article.id?glossary.lens?.step-1:-1;
 previewCue=Number.isInteger(cue)&&cue>=0&&cue<d.steps.length?cue:-1;
 if(restoringFilm&&Number.isFinite(restoringFilm.time)&&typeof restoringFilm.cover==='boolean'){
   state=restoringFilm;
   if(state.cue!==previewCue)previewCue=-1
 }
 if(restoringFilm&&state){movieTime=clamp(state.time||0,0,d.seconds);cover=!!state.cover}
 else{movieTime=0;cover=true}
 if(d.id==='intro')activeSignal=Number.isInteger(state?.signal)&&state.signal>=3&&state.signal<=6?state.signal:3
}
function jumpToPractice(method){
 const d=$('.labFold');
 if(!d||method!=='vote'||article.id!=='u9j-8')return;
 pause();if(!d.open||d.hasAttribute('data-closing'))toggleDetails(d);
 ballotAction('nearMode',1);
 $('[data-act="nearMode:1"]').focus({preventScroll:true});
 revealTrial(d,true)
}
function readingInset(){
 return parseFloat(getComputedStyle(area).scrollPaddingTop)||0
}
function revealTrial(d,fromTitle=false){
 const b=d.getBoundingClientRect(),bounds=area.getBoundingClientRect();
 const margin=12,top=b.top-bounds.top-readingInset()-margin,bottom=b.bottom-bounds.bottom+margin;
 // A summary already fully in view should stay where it was pressed.
 const shift=fromTitle||top<0?top:Math.min(top,Math.max(0,bottom));
 if(Math.abs(shift)>2)area.scrollTo({top:area.scrollTop+shift,behavior:lowMotion.matches?'instant':'smooth'})
}
