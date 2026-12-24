function show(keep=0){
 if(Atlas.ready('articles')&&($('#choicePanel').open||$('#choicePanel').hasAttribute('data-retiring')))retireChoices(true);
 releaseReadingPoint();area.onscroll=null;
 hideTip();if(Atlas.ready('articles'))stopGallery();releaseMedia(area);releaseMedia(pop);playerSight?.disconnect();leaveOrbit();silence();document.body.classList.toggle('panorama',page==='explore');
 document.body.classList.toggle('readingArticle',page==='read');
 if($('#mapPanel').open)$('#mapPanel').close();
 document.body.classList.toggle('landscape',page==='atlas');
 if(pop.open){
   resetMagnifier();
   const old=pop.querySelector('#player');pause();if(old)old.remove();
   const oldM=pop.querySelector('.mediaPlate');if(oldM)oldM.remove();
   cancelFx(pop);pop.source=null;pop.close();pop.replaceChildren()
 }
 if(manual){manual=false;continueAfter=false;cancelAnimationFrame(paintTicket);paintTicket=0}
 pause();if(!window.resumeInput)endSearch();drawer(false);updateHeader();
 if(!window.resumeInput)area.replaceChildren();
 if(rail.hasChildNodes())rail.replaceChildren();
 if(page==='read')renderArticle();else if(page==='explore')renderOrbit();else otherPage(!keep);
 // Browsers retain a scroll offset when a long subtree replaces another in
 // the same task. Only explicit restoration should keep the old position.
 if(page!=='explore'&&(!window.resumeInput||keep))area.scrollTop=keep||0;
}
// Only the current open tab can restore a query. Keep queries out of storage,
 // addresses and history.state, all of which may outlive the page.
const queryReturns=new Map();
let pendingSearchReturn=null;
function restoreSearchReturn(saved){
 if(!saved)return;
 const q=typeof saved==='string'?saved:saved.q;
 if(!q)return;
 const input=$('.find input'),list=$('#matches');if(!input)return;
 const depth=historyCursor;
 input.value=q;$('.find').classList.add('typed');
 // Free-text tables may have been reclaimed while reading. Restore focus
 // and row selection only after the original query owns the visible list.
 function settle(){
   if(depth!==historyCursor||!input.isConnected||input.value!==q||list.hidden||list.dataset.query!==q)return;
   input.focus({preventScroll:true});
   const need=Number(saved.shown)||12;
   const options=list.getElementsByClassName('result');
   while(options.length<need&&list.querySelector('.moreResults')){
     const n=options.length;startSearch.more?.(n,false);if(n===options.length)break
   }
   if(Number.isFinite(saved.scroll))list.scrollTop=saved.scroll;
   if(Number.isInteger(saved.cursor)&&saved.cursor>=0&&saved.cursor<options.length){
     cursor=saved.cursor;
     options[cursor].setAttribute('aria-selected','true');
     input.setAttribute('aria-activedescendant','sr'+cursor)
   }
 }
 const ready=startSearch();
 if(ready)ready.then(settle);else settle()
}
function push(){
 const old=savePlace();
 const savedSearch=pendingSearchReturn||($('.find input').value?{q:$('.find input').value,shown:$$('.result').length,scroll:$('#matches')?.scrollTop||0,cursor}:null);
 pendingSearchReturn=null;
 for(const n of queryReturns.keys())if(n>=historyCursor||n<historyCursor-100)queryReturns.delete(n);
 if(savedSearch){
   queryReturns.set(historyCursor,savedSearch);
   $('.find input').value='';$('.find').classList.remove('typed')
 }
 browseHistory.push(old);
 if(browseHistory.length>100)browseHistory.shift()
 if(history.state?.layer)return;
 try{history.replaceState({entry:old,depth:historyCursor},'',location.href)}catch{}
}
function routeName(){
 if(page==='read')return glossary?.id||article.id;
 // A chapter address restores the reader. The overview has no lesson suffix.
 if(page==='explore'&&orbitView?.regions&&!orbitView.chapter)return 'page/explore/';
 const field=page==='explore'?article.id:page==='films'?activeFilmId:page==='docs'?bookIndex:page==='atlas'?stageLabels.indexOf(filterStage)+1:page==='dict'?revealLetter:'';
 return 'page/'+page+'/'+field
}
function syncRoute(){try{history.replaceState({entry:savePlace(),depth:historyCursor},'',location.href.split('#')[0]+'#'+routeName())}catch{}}
function saveRoute(freshChapter=false){
 const url=location.href.split('#')[0]+'#'+routeName();
 try{
   const method=history.state?.layer?'replaceState':'pushState';
   history[method]({entry:savePlace(freshChapter),depth:historyCursor+1},'',url);historyCursor++
 }catch{}
}
function setPage(v){
 if(v===page){
   if(document.body.classList.contains('drawer'))dismissLayer();
   else if(area.scrollTop>0)area.scrollTo({top:0,behavior:lowMotion.matches?'instant':'smooth'});
   return
 }
 const from=navItems.findIndex(t=>t[0]===page),to=navItems.findIndex(t=>t[0]===v);
 push();page=v;railTab=v==='dict'?'dict':'index';show();changePage(from>=0&&to>=0&&to<from?-1:1);saveRoute()
}
function read(key,w,save=true){
 const a=resolve(key);if(!a){toast('这条内容暂时无法打开');return}
 const change=a!==article||page!=='read'||(glossary?.id||'')!==(w?.id||'');
 if(save&&change)push();
 const dir=a.order>=article.order?1:-1;article=a;glossary=w||null;section=a.section;page='read';railTab='index';
 remember('current',article.id);show();if(save&&change){changePage(dir);saveRoute()}
}
// A pixel offset alone is unstable once offscreen groups acquire their
// real line count. Retain the acted-on item and re-anchor it during layout.
const listRow='.dictionaryRow,.poster,.bookmarkRow,.gradeEntry,.pathway .stop,.branchName';
function listPosition(){
 if(!['dict','films','stars','atlas','docs'].includes(page)||area.scrollTop<2)return;
 const host=area.getBoundingClientRect(),tail=area.scrollHeight-area.scrollTop-area.clientHeight<3;
 let item=document.activeElement?.closest?.(listRow);
 if(!item||!area.contains(item)){
   if(tail)return {key:'',relative:0,width:host.width,tail};
   item=document.elementFromPoint(host.left+host.width*.5,host.top+host.height*.56)?.closest?.(listRow+',section[id^="doc-"]');
   if(!item||!area.contains(item))return
 }
 return {key:item.dataset.act||'',id:item.id,relative:item.getBoundingClientRect().top-host.top,width:host.width,tail}
}
function restoreListAnchor(anchor){
 if(!anchor||typeof anchor.key!=='string'||!Number.isFinite(anchor.relative))return;
 const escKey=window.CSS?.escape?.(anchor.key);
 const root=area.firstElementChild;
 const item=escKey?area.querySelector('[data-act="'+escKey+'"]'):anchor.id?document.getElementById(anchor.id):anchor.tail?root:null;
 if(!item||item!==root&&(!area.contains(item)||!item.matches(listRow+',section[id^="doc-"]')))return;
 let rounds=0,stop=false;
 const abort=()=>{stop=true};
 const events=['wheel','touchstart','pointerdown','keydown'];
 const cancel=()=>events.forEach(type=>area.removeEventListener(type,abort,true));
 function pin(){
   if(stop||root!==area.firstElementChild||!item.isConnected){cancel();return}
   const height=area.clientHeight;
   const r=item.getBoundingClientRect(),top=area.getBoundingClientRect().top;
   const fit=anchor.width===area.clientWidth;
   const target=fit?Math.min(anchor.relative,height-r.height):Math.max(0,(height-r.height)*.5);
   if(anchor.tail)area.scrollTop=area.scrollHeight;
   else if(Math.abs(r.top-top-target)>1)area.scrollTop+=r.top-top-target;
   if(++rounds<4)requestAnimationFrame(pin);else cancel()
 }
 events.forEach(type=>area.addEventListener(type,abort,{capture:true,passive:true}));
 pin()
}
function restore(l,backwards=true){
 if(!l||!U[l.key])return;
 const sameMap=l.page==='explore'&&page==='explore'&&orbitView;
 if(l.page==='explore')restoringMap=l.camera||null;
 article=U[l.key];page=l.page;travelLog=Array.isArray(l.travel)?l.travel.filter(k=>typeof k==='string'&&U[k]):[article.id];section=l.section;glossary=W[l.word]||null;bookIndex=l.bookIndex;railTab=l.railTab;filterStage=l.filterStage||'';revealLetter=l.revealLetter||'';activeFilmId=l.activeFilmId||'';
 if(page==='films'){
   filmModeFilter=l.filmModeFilter||'all';filmGroupFilter=l.filmGroupFilter||'all';labSubFilter=l.labSubFilter||'all'
 }
 if(page==='dict')dictFilter=l.dictFilter||'all';
 remember('current',article.id);restoringFilm=l.film||null;
 if(sameMap){
   updatePoint(orbitView,article,restoringMap);restoringMap=null;restoringFilm=null;restoreChapter(l.chapter);
   if(orbitView.chapter)revealLesson(orbitView.chapter.stage,backwards?-1:1);
   else if(orbitView.regions)settleItem(orbitView.wrapper.querySelector('.sectionPoint[aria-current] .chapterStamp'));
   return
 }
 try{show(l.y||0);if(page==='explore')restoreChapter(l.chapter)}finally{restoringFilm=null}
 area.querySelectorAll('details').forEach((x,i)=>x.open=!!l.open?.[i]);
 if(l.extraTerms&&$('.expandWords'))toggleTerms($('.expandWords'));
 if(l.quick&&W[l.quick]&&$('.quick')){
   const opener=area.querySelector('[data-act="word:'+l.quick+'"]');if(opener)revealWord(l.quick,opener)
 }
 if(l.cited&&page==='docs')document.getElementById(l.cited)?.classList.add('focused');
 area.scrollTop=l.y||0;
 if(l.focus){const f=$$('[data-act]').find(b=>b.dataset.act===l.focus&&b.offsetWidth&&!b.closest('[inert]'));f?.focus({preventScroll:true})}

 if(l.anchor)restoreListAnchor(l.anchor);
 if((historyCursor||browseHistory.length)&&page!=='explore')changePage(backwards?-1:1)
}
function backFallback(){
 historyCursor=Math.max(0,historyCursor-1);
 const l=browseHistory.pop();if(l)restore(l);else{page='read';section=article.section;railTab='index';show()}
 const previous=queryReturns.get(historyCursor)||null;
 if(previous)restoreSearchReturn(previous);
 syncRoute()
}
function back(){
 if(openSurface()){dismissLayer();return}
 const group=Atlas.historyGroup(browseHistory.at(-1));
 if(!Atlas.contains(group))return Atlas.navigate(group,back);
 if(historyCursor>0&&history.state?.depth===historyCursor){goHistory(-1,backFallback);return}
 backFallback()
}
function filmRoute(field){
 if(field&&field.startsWith('lab:')){
   const lid=field.slice(4);
   if((typeof experiments!=='undefined'&&experiments.has(lid))||(typeof hasTrialFigure==='function'&&W[lid]&&hasTrialFigure(W[lid])))return field;
   return ''
 }
 const m=DATA.media?.gallery?.find(x=>x.code===field||x.targetId===field);
 return m?.code||(!DATA.media?.gallery?.length&&U[field]?.animation?field:'')
}
function applyHashRoute(){
 const raw=urlKey();if(!raw)return false;
 const group=Atlas.routeGroup(raw);
 if(!Atlas.contains(group)){
   Atlas.navigate(group,applyHashRoute);
   return true
 }
 const [prefix,view,field]=raw.split('/');
 if(prefix==='page'&&['explore','dict','atlas','films','stars','docs'].includes(view)){
   if(openSurface())retireLayer();
   if(view==='explore'){
     if(U[field])article=U[field];
     page='explore';section=article.section;glossary=null;
     travelLog=[article.id];restoringMap={id:article.id,all:true};show();
     if(U[field])openMapSection(sections.indexOf(article.section),true,article.id);
     syncRoute();return true
   }
   page=view;railTab=page==='dict'?'dict':'index';
   if(page==='docs')bookIndex=books[Number(field)]?Number(field):0;
   if(page==='atlas')filterStage=stageLabels[Number(field)-1]||'';
   if(page==='dict')revealLetter=letters.includes(field)?field:'';
   if(page==='films')activeFilmId=filmRoute(field);
   show();syncRoute();return true
 }
 if(resolve(raw)){
   if(openSurface())retireLayer();
   read(raw,W[raw]||names[raw],false);syncRoute();return true
 }
 return false
}
// popstate and hashchange describe the same traversal. While its modules
// load, the later hash event must not replace the saved camera with a link.
let restoringURL='';
function visitHistory(e){
 restoringURL='';
 Atlas.supersede();
 if(e.state?.entry){
   const group=Atlas.historyGroup(e.state.entry);
   if(!Atlas.contains(group)){
     const target=restoringURL=location.href;
     Atlas.navigate(group,()=>visitHistory(e)).finally(()=>{if(restoringURL===target)restoringURL=''});return
   }
 }
 const state=e.state;
 if(!state?.entry){applyHashRoute();return}
 if(layerMove(state))return;
 if(state.depth<historyCursor)browseHistory.splice(Math.max(0,browseHistory.length-(historyCursor-state.depth)));else if(state.depth>historyCursor){browseHistory.push(savePlace());if(browseHistory.length>100)browseHistory.shift()}
 if(openSurface())retireLayer();
 const backwards=state.depth<historyCursor;
 historyCursor=state.depth;restore(state.entry,backwards);
 const previous=queryReturns.get(historyCursor)||null;
 if(previous)restoreSearchReturn(previous);
 else{$('.find input').value='';$('.find').classList.remove('typed')}
}
window.addEventListener('popstate',visitHistory);
function focusTermInAtlas(wordId){
 if(!wordId)return;
 const scope=orbitView?.chapter?.stage||area;
 const opener=scope.querySelector('[data-act="word:'+wordId+'"]');
 if(!opener)return;
 const fold=opener.closest('details');
 if(fold&&!fold.open)fold.open=true;
 if(opener.closest('.extraTerms')?.hidden){
   const more=(fold||scope).querySelector('.expandWords');
   if(more)toggleTerms(more);
 }
 revealWord(wordId,opener);
}
function openInAtlas(key){
 endSearch();
 const a=resolve(key);if(!a){toast('这条内容暂时无法打开');return}
 const focusWordId=glossary?.unit===a.id?glossary.id:'';
 const slot=sections.indexOf(a.section);
 if(page==='explore'&&orbitView){
   openMapSection(slot,false,a.id);focusTermInAtlas(focusWordId);return
 }
 push();
 article=a;glossary=null;section=a.section;page='explore';railTab='index';remember('current',article.id);
 restoringMap={id:a.id,all:true};
 show();
 openMapSection(slot,true,a.id);
 focusTermInAtlas(focusWordId);
 saveRoute()
}
window.addEventListener('hashchange',()=>{
 if(navPending||restoringURL===location.href||urlKey()===routeName())return;
 applyHashRoute()
});
function savePlace(freshChapter=false){
 const place={version:4,page,key:article.id,section,railTab,bookIndex,filterStage,revealLetter,activeFilmId,filmModeFilter,filmGroupFilter,labSubFilter,dictFilter,
    focus:document.activeElement?.dataset?.act||'',travel:travelLog.slice(-articles.length)};
 if(page==='explore')return {...place,camera:rememberMap(),chapter:chapterLocation(freshChapter)};
 const quick=$('.quick');
 return {...place,anchor:listPosition(),film:currentFilm(),word:glossary?.id||'',y:area.scrollTop,side:$('.railList')?.scrollTop||0,
    cited:page==='docs'?$('.bookBody section.focused')?.id:'',
    quick:quick&&!quick.hidden&&!quick.inert?quick.dataset.id:'',
    extraTerms:$('.extraTerms')?.hidden===false,open:[...area.querySelectorAll('details')].map(d=>d.open)}
}
