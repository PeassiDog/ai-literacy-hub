function trailTop(){
 const group=articles.filter(x=>x.section===article.section);
 const ordinal=String(sections.indexOf(article.section)+1).padStart(2,'0');
 const hasBack=browseHistory.length||historyCursor;
 const meta=(glossary?'词典词条 · 归属':'')+'第 '+ordinal+' 章 '+article.section+(glossary?'':' · '+(group.indexOf(article)+1)+'/'+group.length);
 const leftMeta='<span class="lensMeta" style="'+mapInk(dimensionColor(article))+'" title="'+esc(meta)+'"><i></i><span>'+esc(meta)+'</span></span>';
 return '<div class="readerTop"><div class="lensMetaRow">'+
   (hasBack?btn('return',icon('back',15)+'<span>返回</span>','returnPill','返回上一处'):(glossary?btn('dict',icon('back',15)+'<span>词典</span>','returnPill','返回词典'):btn('explore',icon('back',15)+'<span>图谱</span>','returnPill','返回十章总地图')))+
   leftMeta+'</div><div class="topActions">'+
   btn('openInAtlas:'+article.id,icon('atom',15)+'<span>在图谱中看</span>','returnPill atlasJumpPill','打开所属章节的左图右文知识地图')+
   ib('copyLink','copy','复制本页链接','copyBtn',18)+
   ib('star','mark',saved.has(starKey())?'移出收藏':glossary?'收藏词条':'收藏本篇',saved.has(starKey())?'starred':'',19,saved.has(starKey())).replace('<button','<button aria-pressed="'+saved.has(starKey())+'"')+'</div></div>'
}
function headingFor(a){
 let s=a.question;
 const sep=s.includes('：')?'：':s.includes('，')?'，':'';
 if(sep){
   const cut=s.indexOf(sep)+1;
   if(cut>2&&s.length-cut>2)return [s.slice(0,cut),s.slice(cut)].map(part=>'<span class="phrase">'+esc(part)+'</span>').join('');
 }
 return esc(s)
}
function renderArticle(){
 const a=article,w=glossary?.unit===article.id?glossary:null;
 trackVisit(a,w);
 area.innerHTML='<article class="entryPage'+(w?' termEntryPage':'')+'" style="--hue:'+dimensionColor(a)+'" data-page="'+a.id+'"'+(w?' data-term="'+esc(w.id)+'"':'')+'>'+trailTop()+entryPage(a,w)+'</article>';
 $('[data-act="star"]')?.setAttribute('aria-pressed',String(saved.has(starKey())));
 if($('#player')){paint(true);watchVisibility($('#player'))}
 document.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
 if(typeof mountTrialFigures==='function')mountTrialFigures(area);
 if(a.id==='u3j-8'&&$('.writeGrid'))setupInk();
 trackReadingPosition(area);
}
/* Floating zero-jargon hover bubble for inline technical terms with hover-intent hysteresis */
let tipEl=null,tipTimer=0,tipShowTimer=0,tipTarget=null;
function ensureTip(){
 if(tipEl)return tipEl;
 tipEl=document.createElement('div');
 tipEl.className='termTooltip';tipEl.role='tooltip';tipEl.hidden=true;
 tipEl.addEventListener('pointerenter',()=>clearTimeout(tipTimer));
 tipEl.addEventListener('pointerleave',()=>scheduleHideTip());
 document.body.append(tipEl);
 return tipEl
}
function hideTip(){
 clearTimeout(tipTimer);clearTimeout(tipShowTimer);
 if(tipEl){cancelFx(tipEl);tipEl.hidden=true;tipTarget=null}
}
function scheduleHideTip(ms=160){
 clearTimeout(tipTimer);clearTimeout(tipShowTimer);
 tipTimer=setTimeout(()=>{
   if(tipEl&&!tipEl.hidden)fastHide(tipEl,hideTip)
 },ms)
}
function showTermTip(btnEl){
 if(!btnEl||!btnEl.isConnected||btnEl.getAttribute('aria-expanded')==='true')return;
 const id=btnEl?.dataset?.act?.split(':')[1];
 const w=id&&W[id];if(!w)return;
 clearTimeout(tipTimer);clearTimeout(tipShowTimer);
 const el=ensureTip();
 tipTarget=btnEl;
 el.innerHTML='<div class="termTooltipHead"><strong>'+esc(w.name)+'</strong>'+btn('term:'+w.id,wordHasDiagram(w)?'看图解 →':'看词条 →','tipLink')+'</div><p>'+esc(plainHoverText(w))+'</p>';
 el.hidden=false;
 positionTermTip();
 if(!el.hidden)arrive(el,3,transitions.fast)
}
function positionTermTip(){
 const el=tipEl,btnEl=tipTarget;
 if(!el||el.hidden)return;
 if(!btnEl?.isConnected||!btnEl.getClientRects().length){hideTip();return}
 const r=btnEl.getBoundingClientRect(),tw=el.offsetWidth,th=el.offsetHeight;
 if(r.top>=innerHeight||r.bottom<=0||r.left>=innerWidth||r.right<=0){hideTip();return}
 let left=Math.max(12,Math.min(innerWidth-tw-12,r.left+(r.width-tw)/2));
 let top=r.top-th-10;
 if(top<64)top=r.bottom+10;
 el.style.left=Math.round(left)+'px';
 el.style.top=Math.round(Math.max(8,Math.min(top,innerHeight-th-8)))+'px';
}
window.addEventListener('resize',positionTermTip);
document.addEventListener('pointerover',e=>{
 const b=e.target.closest?.('.inlineWord');
 if(e.pointerType==='touch')return;
 if(b&&b===tipTarget){
   clearTimeout(tipTimer);
   if(tipEl?.style.pointerEvents==='none')arrive(tipEl,3,transitions.fast);
   return
 }
 if(b&&b!==tipTarget){
   clearTimeout(tipTimer);clearTimeout(tipShowTimer);
   tipShowTimer=setTimeout(()=>showTermTip(b),90);
 }
});
document.addEventListener('pointerout',e=>{
 if(e.target.closest?.('.inlineWord'))scheduleHideTip(160);
});
document.addEventListener('focusin',e=>{
 const b=e.target.closest?.('.inlineWord');
 if(b)showTermTip(b);
 else if(!e.target.closest?.('.termTooltip'))hideTip();
});
document.addEventListener('scroll',hideTip,true);


// Anchor to the actual scroller in both the split and standalone readers.
// No global references to prior pages or active animation when scrolling stops.
let flushReading=null;
function restoreReadingPoint(last){
 const scroll=area.querySelector('.conceptLensBody')||area;
 const pageRoot=scroll.querySelector('.entryPage');if(!pageRoot)return;
 if(Array.isArray(last.folds))pageRoot.querySelectorAll('details').forEach((node,index)=>{
   if(last.folds[index]===true&&!node.matches('.labFold'))node.open=true
 });
 const height=Math.max(0,scroll.scrollHeight-scroll.clientHeight);
 const pos=Number(last.y),ratio=Number(last.progress);
 scroll.scrollTop=Number.isFinite(pos)&&Math.abs(last.width-scroll.clientWidth)<24?Math.max(0,Math.min(height,pos)):
   Number.isFinite(ratio)?clamp(ratio)*height:0
}
function releaseReadingPoint(){
 const finish=flushReading;flushReading=null;finish?.(true)
}
window.addEventListener('pagehide',releaseReadingPoint);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushReading?.(false)});
function trackReadingPosition(root){
 const bar=root.querySelector('.lensTop,.readerTop'),scroller=root.querySelector('.conceptLensBody')||area;
 if(!bar||!scroller)return;
 releaseReadingPoint();
 const id=glossary?.id||article.id,articleRoot=scroller.querySelector('.entryPage');
 let dirty=false,timer=0,last=-1,range=-1,frame=0,stamp=0,resized=true;
 function flush(dispose=false){
   clearTimeout(timer);timer=0;
   if(dispose){
     observer.disconnect();cancelAnimationFrame(frame);
     scroller.removeEventListener('scroll',onScroll);
     scroller.removeEventListener('toggle',onFold,true)
   }
   if(!dirty||!bar.isConnected)return;
   const y=scroller.scrollTop;
   const height=Math.max(0,scroller.scrollHeight-scroller.clientHeight);
   const folds=Array.from(scroller.querySelectorAll('details'),d=>d.open&&!d.hasAttribute('data-closing'));
   remember('readingPoint',{id,y,width:scroller.clientWidth,progress:height?clamp(y/height):0,folds});
   dirty=false
 }
 function persist(){
   const rest=220-(performance.now()-stamp);
   if(rest>2)timer=setTimeout(persist,rest);else flush()
 }
 function update(){
   frame=0;
   if(flushReading!==flush||!bar.isConnected)return;
   if(resized){
     range=scroller.scrollHeight-scroller.clientHeight;resized=false
   }
   const ratio=range>0?clamp(scroller.scrollTop/range):0;
   if(Math.abs(last-ratio)>.00025){
     last=ratio;bar.style.setProperty('--read-progress',ratio.toFixed(5))
   }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function onScroll(){
   if(flushReading!==flush)return;
   dirty=true;stamp=performance.now();
   if(!timer)timer=setTimeout(persist,220);
   schedule()
 }
 const onFold=()=>{resized=true;onScroll()};
 const observer=new ResizeObserver(()=>{resized=true;schedule()});
 flushReading=flush;
 observer.observe(scroller);if(articleRoot)observer.observe(articleRoot);
 scroller.addEventListener('scroll',onScroll,{passive:true});
 scroller.addEventListener('toggle',onFold,true);
 schedule()
}
