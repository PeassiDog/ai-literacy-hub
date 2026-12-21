const storage='ai.handbook.v2.';
function remember(k,v){try{localStorage.setItem(storage+k,JSON.stringify(v));return true}catch{return false}}
function recall(k,fallback){
 try{
   const value=JSON.parse(localStorage.getItem(storage+k));if(value==null)return fallback;
   // Old copies share settings. Keep valid entries, ignore a damaged field.
   if(k==='tone')return ['auto','day','night'].includes(value)?value:fallback;
   if(k==='current')return typeof value==='string'&&U[value]?value:fallback;
   if(k==='stars')return Array.isArray(value)?value.filter(t=>typeof t==='string'&&(U[t]||W[t])):fallback;
   if(k==='visited')return Array.isArray(value)?value.filter(t=>typeof t==='string'&&U[t]):fallback;
   if(k==='recent')return Array.isArray(value)?value.filter(x=>x&&typeof x==='object'&&(x.t==='a'&&U[x.id]||x.t==='w'&&W[x.id])).slice(0,6):fallback;
   if(!value||typeof value!=='object'||Array.isArray(value))return fallback;
   if(k==='place'){
     if(value.version!==4||!U[value.key]||!['read','explore','films','atlas','stars','docs','dict'].includes(value.page))return fallback;
     if(!Array.isArray(value.travel))value.travel=[value.key];
     if(!Array.isArray(value.open))value.open=[];
     if(!Number.isInteger(value.bookIndex)||!books[value.bookIndex])value.bookIndex=0;
     if(!Number.isFinite(value.y))value.y=0;
     if(value.section&&!sections.includes(value.section))value.section=U[value.key].section;
     if(value.railTab!=='dict')value.railTab='index';
     if(value.word&&W[value.word]?.unit!==value.key)value.word='';
     if(value.quick&&!W[value.quick])value.quick='';
     if(value.cited&&typeof value.cited!=='string')value.cited='';
     if(value.film){
       const f=value.film;
       if(typeof f!=='object'||!Number.isFinite(f.time)||typeof f.cover!=='boolean')value.film=null;
       else f.signal=Number.isInteger(f.signal)&&f.signal>=3&&f.signal<=6?f.signal:3
     }
   }
   if(k==='times')return Object.fromEntries(Object.entries(value).filter(([id,a])=>U[id]?.animation&&a&&Number.isFinite(a.time)&&typeof a.cover==='boolean').map(([id,a])=>[id,{time:a.time,cover:a.cover,signal:Number.isInteger(a.signal)&&a.signal>=3&&a.signal<=6?a.signal:3}]));
   return value
 }catch{return fallback}
}
function toast(s,undo=''){
 const el=$('#status');clearTimeout(toast.timer);el.hidden=false;el.innerHTML=esc(s)+(undo?btn(undo,'撤销'):'');arrive(el,4);countDown()
}
const small=()=>true;
const landscapeFilm=matchMedia('(min-width: 540px) and (max-height: 530px)');
const compactFilm=()=>innerWidth<=820||landscapeFilm.matches;
const mark='<svg class="logo" aria-hidden="true" width="30" height="30" viewBox="0 0 36 36" fill="none"><defs><linearGradient id="orbA" x1="3" y1="5" x2="33" y2="31" gradientUnits="userSpaceOnUse"><stop stop-color="#1D56D8"/><stop offset=".52" stop-color="#0891B2"/><stop offset="1" stop-color="#6345C9"/></linearGradient><linearGradient id="orbB" x1="31" y1="6" x2="6" y2="30" gradientUnits="userSpaceOnUse"><stop stop-color="#D97706"/><stop offset=".5" stop-color="#0D9488"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs><circle cx="18" cy="18" r="15.5" fill="var(--bg-active)" opacity=".55"/><g stroke-width="1.55"><ellipse cx="18" cy="18" rx="14.5" ry="5.8" transform="rotate(-28 18 18)" stroke="url(#orbA)"/><ellipse cx="18" cy="18" rx="14.5" ry="5.8" transform="rotate(32 18 18)" stroke="url(#orbB)" opacity=".92"/><ellipse cx="18" cy="18" rx="14.5" ry="5.8" transform="rotate(88 18 18)" stroke="url(#orbA)" opacity=".72"/></g><circle cx="18" cy="18" r="3.4" fill="url(#orbA)"/><circle cx="18" cy="18" r="1.45" fill="#fff"/></svg>';
const urlKey=()=>{try{return decodeURIComponent(location.hash.substring(1))}catch{return ''}};
const resolve=k=>U[k]||U[W[k]?.unit]||U[names[k]?.unit];
let article=resolve(urlKey())||resolve(recall('current',''))||articles[0],page='read';
let glossary=W[urlKey()]||names[urlKey()]||null,section=article.section,railTab='index',saved=new Set(recall('stars',[]).filter(k=>U[k]||W[k])),browseHistory=[],bookIndex=0,filterStage='',activeFilmId='',filmModeFilter='all',filmGroupFilter='all',labSubFilter='all',dictQuery='',dictFilter='all';
let visitedArticles=new Set(recall('visited',[])),recentVisits=recall('recent',[]);
function trackVisit(a,w){
 if(a&&U[a.id]){visitedArticles.add(a.id);remember('visited',[...visitedArticles])}
 const entry=w&&W[w.id]?{t:'w',id:w.id}:(a&&U[a.id]?{t:'a',id:a.id}:null);
 if(!entry)return;
 recentVisits=[entry,...recentVisits.filter(x=>!(x.t===entry.t&&x.id===entry.id))].slice(0,6);
 remember('recent',recentVisits)
}
function copyCurrentLink(){
 const url=location.href;
 const ok=()=>toast('已复制当前页面链接');
 if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(url).then(ok,()=>{fallbackCopy(url);ok()});
 }else{fallbackCopy(url);ok()}
}
function fallbackCopy(txt){
 try{
   const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;opacity:0;pointer-events:none';
   document.body.append(ta);ta.select();document.execCommand('copy');ta.remove()
 }catch{}
}
let revealLetter='',cursor=-1,found=[];
const savedDepth=history.state?.entry?.version===4&&!history.state.layer?history.state.depth:0;
let historyCursor=Number.isInteger(savedDepth)&&savedDepth>0&&savedDepth<history.length?savedDepth:0;
const pop=$('#popup'),area=$('#reading'),rail=$('#rail');
const navItems=[['explore','知识图谱','图谱','atom'],['films','图解与实验','图解','film'],['atlas','素养框架','框架','grid'],['dict','词典','词典','book'],['docs','国家文件','文件','full']];
function header(){
 const tabs=navItems.map(([route,label,short])=>btn(route,'<span class="wideName">'+label+'</span><span class="shortName">'+short+'</span>','topLink',label)).join('');
 $('#mast').innerHTML='<div class="identity">'+ib('toggleRail','menu','打开或收起目录','hamb')+btn('start',mark+'<strong>AI 素养图谱</strong>','brand','返回十章总地图')+'</div>'+
 '<div class="find">'+icon('search',17)+'<input aria-label="搜索知识点或词条" autocomplete="off" placeholder="搜中英文（如 Token / Harness）或白话提问（/）" type="text" role="combobox" aria-expanded="false" aria-controls="matches">'+ib('clearQ','close','清空搜索','clearQ',16)+'<div hidden id="matches" role="listbox"></div></div>'+
 '<nav><i class="navSlide" aria-hidden="true"></i>'+tabs+'</nav><div class="tools">'+ib('stars','collection','收藏夹','favorites',19)+appearance()+'</div>'
}
function updateHeader(){
 // Discard feedback from the previous view. Its undo action, if present,
 // remains usable even after navigating to another page.
 const notice=$('#status');
 if(notice.childNodes.length&&!notice.querySelector('button')){
   clearTimeout(toast.timer);
   runningFx.get(notice)?.cancel();
   runningFx.delete(notice);
   notice.replaceChildren()
 }
 const current=page==='read'?(glossary?'dict':'explore'):(navItems.some(([id])=>id===page)?page:'');
 $('#mast nav').classList.toggle('noActive',!current);
 $$('.topLink').forEach((b,i)=>{
   const on=b.dataset.act===current;
   b.setAttribute('aria-pressed',String(on));
   if(on)$('#mast nav').style.setProperty('--active',i)
 });
 $('.favorites').setAttribute('aria-pressed',String(page==='stars'));
 const title=page==='read'?(glossary?.name||article.title):({explore:orbitView?.chapter?article.title+' · '+article.section:'十章总地图 · 知识图谱',atlas:'素养框架',films:'图解与实验',stars:'收藏夹',docs:'国家文件',dict:'词典'})[page];
 document.title=title+' · AI 素养图谱';
}
function contents(reset=false){
 if($('.crumb')&&!small())$('.crumb').setAttribute('aria-expanded',String(section===article.section&&!document.body.classList.contains('hideRail')));
 const sc=rail.querySelector('.railList')?.scrollTop||0;
 const old=reset&&!lowMotion.matches?new Map($$('.chapBtn').map(x=>[x.dataset.act,x.getBoundingClientRect().top])):null;
 rail.innerHTML='<div class="rTop"><div class="rTopSuite">'+btn('index',icon('list',16)+'目录',railTab==='index'?'rOn':'','','aria-pressed="'+(railTab==='index')+'"')+btn('dict',icon('book',16)+'词典',railTab==='dict'?'rOn':'','','aria-pressed="'+(railTab==='dict')+'"')+'</div>'+ib('shutRail','close','收起目录','shut')+'</div>'+
 '<div class="railList">'+(railTab==='index'?sections.map((s,i)=>{
  const active=s===section;
  return '<div class="chapter '+(active?'open':'')+'" style="--hue:'+chapterColor(i)+'">'+btn('chapter:'+i,'<span class="serial">'+String(1+i).padStart(2,'0')+'</span><span>'+s+'</span>'+icon('go',14),'chapBtn','','aria-expanded="'+active+'" title="'+esc(DATA.chapters[i].guide)+'"')+
  (active?'<div class="branch"><p>'+esc(DATA.chapters[i].guide)+'</p>'+articles.filter(a=>a.section===s).map(a=>btn('read:'+a.id,'<i style="--hue:'+dimensionColor(a)+'"></i><span>'+a.title+'</span>'+(hasAnimMedia(a)?icon('play',11):''),'leaf '+(page==='read'&&article===a?'current':''),'',page==='read'&&article===a?'aria-current="page"':'')).join('')+'</div>':'')+'</div>'
 }).join(''):dictionaryRail())+'</div>';
 const list=rail.querySelector('.railList');list.scrollTop=sc;
 const target=reset?list.querySelector('.open .chapBtn'):list.querySelector('.current');
 if(target){
  const pos=target.getBoundingClientRect(),r=list.getBoundingClientRect();
  if(pos.top<r.top||pos.bottom>r.bottom||reset)list.scrollTop+=pos.top-r.top-(reset?5:r.height*.28);
 }
 if(old){
  const changes=$$('.chapBtn').map(x=>[x,old.get(x.dataset.act)-x.getBoundingClientRect().top]);
  changes.forEach(([el,dy])=>{if(dy&&Math.abs(dy)<innerHeight)tween(el,{transform:'translateY('+dy+'px)'},{transform:'none'})});
  if($('.branch'))arrive($('.branch'),-5)
 }
}
let railSource=null;
function drawer(on){
 const wasDrawer=document.body.classList.contains('drawer');
 if(on&&!wasDrawer){
   railSource=document.activeElement;
   if(orbitView?.chapter)section=sections[orbitView.chapter.slot];
   if(small())contents();
   trackLayer('drawer')
 }
 const returnFocus=wasDrawer&&!on&&railSource?.isConnected&&!rail.contains(railSource);
 document.body.classList.toggle('drawer',!!on);$('#shade').hidden=!on;
 $('#mast .hamb')?.setAttribute('aria-expanded',String(small()?!!on:!document.body.classList.contains('hideRail')));
 $('.viewIndex')?.setAttribute('aria-expanded',String(!!on));
 if($('.crumb'))$('.crumb').setAttribute('aria-expanded',String(small()?!!on:section===article.section&&!document.body.classList.contains('hideRail')));
 area.inert=!!on&&small();$('#mast').inert=!!on&&small();rail.inert=!on&&small();
 if(small()){
  if(on)rail.querySelector('.shut')?.focus({preventScroll:true});
  else if(returnFocus)railSource.focus({preventScroll:true});
  else if(wasDrawer&&$('.hamb')?.offsetWidth)$('.hamb').focus({preventScroll:true})
 }
}
function activeScene(){return scenes[article.animation]}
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
   ib('star','mark',saved.has(starKey())?'移出收藏':glossary?'收藏词条':'收藏本篇',saved.has(starKey())?'starred':'',19,saved.has(starKey()))+'</div></div>'
}
const softSplit={};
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
 area.innerHTML='<article class="entryPage'+(w?' termEntryPage':'')+'" style="--hue:'+dimensionColor(a)+'" data-page="'+a.id+'"'+(w?' data-term="'+esc(w.id)+'"':'')+'>'+trailTop()+entryPage(a,w)+'</article>';
 if($('.pLink'))$('.pLink').disabled=a===articles[0];
 if($('.nLink'))$('.nLink').disabled=a.order===articles.length;
 $('[data-act="star"]')?.setAttribute('aria-pressed',String(saved.has(starKey())));
 if($('#player')){paint(true);watchVisibility($('#player'))}
 document.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
 if(typeof mountTrialFigures==='function')mountTrialFigures(area);
 if(a.id==='u3j-8'&&$('.writeGrid'))setupInk();
}
function show(keep=0){
 hideTip();pauseAllMedia();playerSight?.disconnect();leaveOrbit();silence();stopNarration();document.body.classList.toggle('panorama',page==='explore');
 document.body.classList.toggle('readingArticle',page==='read');
 if($('#mapPanel').open)$('#mapPanel').close();
 document.body.classList.toggle('landscape',page==='atlas');
 document.body.classList.toggle('compactRail',small());
 if(pop.open){
   resetMagnifier();
   const old=pop.querySelector('#player');pause();if(old)old.remove();
   const oldM=pop.querySelector('.mediaPlate');if(oldM)oldM.remove();
   pop.close();pop.replaceChildren()
 }
 if(manual){manual=false;continueAfter=false;cancelAnimationFrame(paintTicket);paintTicket=0}
 pause();endSearch();drawer(false);updateHeader();
 if(small())rail.replaceChildren();else contents();
 if(page==='read')renderArticle();else if(page==='explore')renderOrbit();else otherPage();
 if(page!=='explore')area.scrollTop=keep;
}
// Only the current open tab can restore a query. Keep queries out of storage,
 // addresses and history.state, all of which may outlive the page.
const queryReturns=new Map();
let pendingSearchReturn=null;
function restoreSearchReturn(saved){
 if(!saved)return;
 const q=typeof saved==='string'?saved:saved.q;
 if(!q)return;
 const input=$('.find input');if(!input)return;
 input.value=q;$('.find').classList.add('typed');
 startSearch();
 const need=typeof saved==='object'?Number(saved.shown)||12:12;
 while($$('.result').length<need&&$('.moreResults'))startSearch.more($$('.result').length,false);
 if(typeof saved==='object'&&Number.isFinite(saved.scroll))$('#matches').scrollTop=saved.scroll;
 if(typeof saved==='object'&&Number.isInteger(saved.cursor)&&saved.cursor>=0&&saved.cursor<$$('.result').length){
   cursor=saved.cursor;
   $$('.result').forEach((b,j)=>b.setAttribute('aria-selected',String(j===cursor)));
   input.setAttribute('aria-activedescendant','sr'+cursor);
 }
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
 const field=page==='explore'?article.id:page==='films'?activeFilmId:page==='docs'?bookIndex:page==='atlas'?stageLabels.indexOf(filterStage)+1:page==='dict'?revealLetter:'';
 return 'page/'+page+'/'+field
}
function syncRoute(){try{history.replaceState({entry:savePlace(),depth:historyCursor},'',location.href.split('#')[0]+'#'+routeName())}catch{}}
function saveRoute(){
 const url=location.href.split('#')[0]+'#'+routeName();
 try{
   const method=history.state?.layer?'replaceState':'pushState';
   history[method]({entry:savePlace(),depth:historyCursor+1},'',url);historyCursor++
 }catch{}
}
function setPage(v){
 if(v===page){
   if(document.body.classList.contains('drawer'))dismissLayer();
   else if(area.scrollTop>0)area.scrollTo({top:0,behavior:lowMotion.matches?'instant':'smooth'});
   return
 }
 push();page=v;railTab=v==='dict'?'dict':'index';show();changePage(1);saveRoute()
}
function read(key,w,save=true){
 const a=resolve(key);if(!a){toast('这条内容暂时无法打开');return}
 const change=a!==article||page!=='read'||(glossary?.id||'')!==(w?.id||'');
 if(save&&change)push();
 const dir=a.order>=article.order?1:-1;article=a;glossary=w||null;section=a.section;page='read';railTab='index';
 trackVisit(article,glossary);
 remember('current',article.id);show();if(save&&change){changePage(dir);saveRoute()}
}
function restore(l,backwards=true){
 if(!l||!U[l.key])return;
 const sameMap=l.page==='explore'&&page==='explore'&&orbitView;
 if(l.page==='explore')restoringMap=l.camera||null;
 article=U[l.key];page=l.page;travelLog=Array.isArray(l.travel)?l.travel.filter(k=>typeof k==='string'&&U[k]):[article.id];section=l.section;glossary=W[l.word]||null;bookIndex=l.bookIndex;railTab=l.railTab;filterStage=l.filterStage||'';revealLetter=l.revealLetter||'';activeFilmId=l.activeFilmId||'';
 remember('current',article.id);restoringFilm=l.film||null;
 if(sameMap){updatePoint(orbitView,article,restoringMap);restoringMap=null;restoringFilm=null;restoreChapter(l.chapter);return}
 try{show();if(page==='explore')restoreChapter(l.chapter)}finally{restoringFilm=null}
 area.querySelectorAll('details').forEach((x,i)=>x.open=!!l.open?.[i]);
 if(l.extraTerms&&$('.expandWords'))toggleTerms($('.expandWords'));
 if(l.quick&&W[l.quick]&&$('.quick')){
   const opener=area.querySelector('[data-act="word:'+l.quick+'"]');if(opener)revealWord(l.quick,opener)
 }
 if(l.cited&&page==='docs')document.getElementById(l.cited)?.classList.add('focused');
 area.scrollTop=l.y||0;
 if(l.side>=0&&!small())$('.railList').scrollTop=l.side;
 if(l.focus){const f=$$('[data-act]').find(b=>b.dataset.act===l.focus&&b.offsetWidth&&!b.closest('[inert]'));f?.focus({preventScroll:true})}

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
 const [prefix,view,field]=raw.split('/');
 if(prefix==='page'&&['explore','dict','atlas','films','stars','docs'].includes(view)){
   if(openSurface())retireLayer();
   if(view==='explore'){
     if(U[field])article=U[field];
     page='explore';section=article.section;glossary=null;
     travelLog=[article.id];show();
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
window.addEventListener('popstate',e=>{
 const state=e.state;
 if(!state?.entry){applyHashRoute();return}
 if(layerMove(state))return;
 if(state.depth<historyCursor)browseHistory.splice(Math.max(0,browseHistory.length-(historyCursor-state.depth)));else browseHistory.push(savePlace());
 if(openSurface())retireLayer();
 const backwards=state.depth<historyCursor;
 historyCursor=state.depth;restore(state.entry,backwards);
 const previous=queryReturns.get(historyCursor)||null;
 if(previous)restoreSearchReturn(previous);
 else{$('.find input').value='';$('.find').classList.remove('typed')}
});
let movieTime=0,ticking=0,cover=true,playing=false,tm=0,stepStopAt=null;
const positions={},reduced=lowMotion;
function stopNarration(){}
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
function requestPlayback(){
 const view=area.getBoundingClientRect(),el=$('#player');
 if(!el)return;
 const top=view.top+readingInset();
 const bar=el.querySelector('.controls').getBoundingClientRect();
 const figure=el.getBoundingClientRect();
 if(bar.bottom>view.bottom-4){
   const canvas=el.querySelector('.canvas').getBoundingClientRect();
   area.scrollTop+=Math.max(0,figure.top-top-5);
   if(canvas.height+bar.height>view.bottom-top)area.scrollTop+=Math.max(0,bar.bottom-figure.top-(view.bottom-top)+10)
 }
 if(!lowMotion.matches)play();else if(cover)seek(activeScene().duration*.999)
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
 restoringMap={id:a.id,all:true,guide:false};
 show();
 openMapSection(slot,true,a.id);
 focusTermInAtlas(focusWordId);
 saveRoute()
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
 trackLayer('movie');
 pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(d.title)+'</h2><div>'+btn('svg',icon('save',16)+'保存当前画面（SVG）','plain','保存当前画面为 SVG 矢量图')+ib('close','close','关闭')+'</div></div>';
 pop.setAttribute('aria-labelledby','popTitle');
 const origin=player.getBoundingClientRect(),anchor=document.createElement('div');
 anchor.className='filmAnchor';anchor.style.height=origin.height+'px';player.before(anchor);pop.append(player);
 const maxi=pop.querySelector('.maxi');if(maxi){maxi.setAttribute('aria-label','退出全屏');maxi.title='退出全屏'}
 if(!pop.open)pop.showModal();paint(true);bindMagnifier(pop);moveFrom(origin,pop)
}
pop.onclose=()=>{
 if(pop.open)return;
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
let composing=false;
const frequent=['人工智能','机器学习','大语言模型','提示词','模型幻觉','生成工具的使用边界'];
const cmdHotEn=[
 ['ai_d2_i03_h_006','词元 · Token'],['ai_new_122','驾驭框架 · Harness'],['ai_new_123','蜂群 · Swarm'],
 ['ai_d3_i06_j_006','智能体 · Agent'],['ai_d2_i03_h_015','检索增强 · RAG'],['ai_ext_100','上下文协议 · MCP'],
 ['ai_new_146','GRPO'],['ai_new_148','3DGS'],['ai_new_145','Sim2Real'],['ai_d2_i03_h_016','幻觉 · Hallucination']
];
const cmdAsks=['大模型和智能体有什么区别','预训练和微调的区别','AI 为什么会胡说','准确率精确率召回率区别'];
function searchMediaPill(r){
 if(r.word&&W[r.id]){
   const w=W[r.id];
   if(typeof hasTrialFigure==='function'&&hasTrialFigure(w))return '<em class="srBadge isLab">互动</em>';
   const gm=mediaFor(null,w);
   if(gm)return gm.mode==='animated'?'<em class="srBadge isAnim">动图</em>':'<em class="srBadge isStatic">静图</em>';
 }else if(!r.word&&r.unit&&U[r.unit]){
   const gm=mediaFor(U[r.unit],null);
   if(gm)return gm.mode==='animated'?'<em class="srBadge isAnim">动图</em>':'<em class="srBadge isStatic">静图</em>';
 }
 return ''
}
function startSearch(){
 const input=$('.find input');
 const q=input.value;const opening=$('#matches').hidden;
 $('.searchExit')?.remove();
 if(!opening&&$('#matches').dataset.query===q)return;
 if($('#matches').scrollTop)$('#matches').scrollTop=0;
 if(orbitView&&innerWidth<1080)orbitView.host.inert=true;
 $('#matches').dataset.query=q;$('#matches').hidden=false;input.setAttribute('aria-expanded','true');$('.find').classList.toggle('typed',!!q);
 found=q.trim()?lookupAll(q):frequent.map(k=>{
   const w=names[k];if(w)return {...w,word:true,en:enTag(w)};
   const a=articles.find(a=>a.title===k);return {unit:a.id,id:a.id,name:k,en:enTag(a),d:a.definition}
 });
 cursor=-1;input.removeAttribute('aria-activedescendant');
 const query=norm(q),rawTrim=q.trim();
 const focusText=s=>{
   if(!s)return '';
   const low=String(s).toLowerCase(),ql=rawTrim.toLowerCase();
   const i=ql?low.indexOf(ql):-1;
   if(i<0)return esc(s);
   return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+ql.length))+'</mark>'+esc(s.slice(i+ql.length))
 };
 const rowHtml=(r,i)=>{
  const en=r.en||enTag(r.word&&W[r.id]?W[r.id]:(!r.word&&U[r.unit]?U[r.unit]:null));
  const enHtml=en?'<span class="enBadge">'+focusText(en)+'</span>':'';
  const aliasNote=r.matchedAlias?'别名: '+r.matchedAlias:'';
  const enMatched=en&&rawTrim&&en.toLowerCase().includes(rawTrim.toLowerCase());
  const why=r.badge||r.kind||(r.correction?'近似匹配':!query?'':aliasNote||(r.s===query||enMatched?(r.word?'词条':'主题'):r.keys?.includes(query)?'别名匹配':r.p?.includes(query)?'拼音匹配':r.word?'词条':'主题'));
  const mPill=searchMediaPill(r);
  const snippet=r.word&&W[r.id]?plainHoverText(W[r.id]):r.d;
  return btn('choose:'+i,'<span class="srTitleRow"><strong>'+focusText(r.name)+'</strong>'+enHtml+mPill+(why?'<small>'+esc(why)+'</small>':'')+'</span><span>'+esc(snippet)+'</span>','result','','role="option" id="sr'+i+'"')
 };
 const total=found.length;
 const nextBatch=(from)=>btn('moreResults:'+from,'再显示 '+Math.min(12,total-from)+' 条（还剩 '+(total-from)+' 条）'+icon('down',14),'plain moreResults');
 startSearch.more=(count,moveFocus=true)=>{
   if($('#matches').hidden)return;
   const end=Math.min(count+12,total);
   const slot=$('.moreResults');if(!slot)return;
   slot.outerHTML=found.slice(count,end).map((r,j)=>rowHtml(r,j+count)).join('')+(end<total?nextBatch(end):'');
   if(moveFocus){$('#sr'+count)?.focus({preventScroll:true});$('#sr'+count)?.scrollIntoView({block:'nearest'})}
 };
 if(!query){
   const hotHtml='<div class="cmdGroup"><div class="suggest">2026 高频中英热词</div><div class="cmdChips">'+
     cmdHotEn.filter(([id])=>W[id]).map(([id,lbl])=>btn('term:'+id,esc(lbl),'cmdChip')).join('')+'</div></div>';
   const askHtml='<div class="cmdGroup"><div class="suggest">白话提问与概念对比</div><div class="cmdChips">'+
     cmdAsks.map(pq=>btn('cmdQuery:'+esc(pq),esc(pq),'cmdChip isAsk')).join('')+'</div></div>';
   const recItems=recentVisits.slice(0,5).map(x=>x.t==='w'&&W[x.id]?btn('term:'+x.id,esc(W[x.id].name),'cmdChip isRec'):(x.t==='a'&&U[x.id]?btn('openInAtlas:'+x.id,esc(U[x.id].title),'cmdChip isRec'):'')).filter(Boolean);
   const recHtml=recItems.length?'<div class="cmdGroup"><div class="suggest">最近看过</div><div class="cmdChips">'+recItems.join('')+'</div></div>':'';
   $('#matches').innerHTML=hotHtml+askHtml+recHtml+'<div class="suggest">零基础核心入门</div>'+found.slice(0,6).map(rowHtml).join('');
 }else{
   $('#matches').innerHTML=(found[0]?.comparison?'<div class="compareWords">'+grouped(found[0].comparison)+comparePicture(found[0].comparisonId)+'</div>':'')+found.slice(0,12).map(rowHtml).join('')+
    (total>12?nextBatch(12):
     !total?'<div class="zeroState"><p>没有找到与「'+esc(q)+'」直接匹配的词条</p><p class="zeroTip">可试试英文原词（如 Token、Harness、RAG）、去掉修饰词，或直接点选下方热词：</p><div class="alternative">'+cmdHotEn.slice(0,6).filter(([id])=>W[id]).map(([id,lbl])=>btn('term:'+id,esc(lbl),'cmdChip')).join('')+'</div>'+btn('dict','打开完整词典（支持中英筛选）'+icon('go',15),'plain')+'</div>':'');
 }
 if(opening)arrive($('#matches'),-4);
}
function endSearch(){
 cancelAnimationFrame(startSearch.ticket);if(orbitView?.host.inert)orbitView.host.inert=false;
 if(typeof hideTip==='function')hideTip();
 const input=$('.find input'),list=$('#matches');
 if(!input)return;
 input.blur();input.value='';$('.find').classList.remove('typed');
 input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
 if(!list.hidden){
   list.hidden=true;
   if(!lowMotion.matches&&list.childElementCount){
     const copy=list.cloneNode(true);
     copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
     copy.inert=true;copy.className='searchExit';copy.hidden=false;
     list.after(copy);fastHide(copy,()=>copy.remove())
   }
 }
}
function choose(i){
 const r=found[i];if(!r)return;
 const searchBox=$('.find input');
 const savedState={q:searchBox.value,shown:$$('.result').length,scroll:$('#matches')?.scrollTop||0,cursor:i};
 if(typeof r.key==='string'&&r.key){
   pendingSearchReturn=savedState;
   searchBox.blur();endSearch();
   openGuide(r.key);
 }else if(r.word&&r.id&&W[r.id]){
   pendingSearchReturn=savedState;
   searchBox.blur();endSearch();
   read(r.unit,W[r.id]);
 }else if(r.unit&&U[r.unit]){
   pendingSearchReturn=savedState;
   searchBox.blur();endSearch();
   openInAtlas(r.unit);
 }else{
   toast('这条结果暂时无法打开，请选择下方其他条目');
   return
 }
 searchBox.value='';$('.find').classList.remove('typed')
}
let removal=null;
function star(id,undo=false){
 if(!U[id]&&!W[id])return;
 const had=saved.has(id);
 if(undo){
   if(!removal||removal.id!==id)return;
   if(removal.wasSaved){
     const list=[...saved];list.splice(Math.min(list.length,removal.index),0,id);saved=new Set(list)
   }else saved.delete(id);
   removal=null
 }else if(had){removal={id,wasSaved:true,index:[...saved].indexOf(id)};saved.delete(id)}
 else{removal={id,wasSaved:false,index:saved.size};saved.add(id)}
 const ok=remember('stars',[...saved]);
 if(page==='read'&&starKey()===id){
   const b=$('.topActions button:last-child'),on=saved.has(id);
   b.classList.toggle('starred',on);b.setAttribute('aria-label',on?'移出收藏':glossary?'收藏词条':'收藏本篇');b.title=b.getAttribute('aria-label');b.setAttribute('aria-pressed',String(on));
   b.innerHTML=icon('mark',21,on);settleItem(b.firstElementChild)
 }
 if(page==='stars'){
   const before=area.scrollTop,els=new Map($$('.savedRow .bookmarkRow').map(b=>[b.dataset.act,b.getBoundingClientRect().top]));
   otherPage();area.scrollTop=before;
   const diffs=$$('.savedRow .bookmarkRow').map(b=>[b.parentElement,els.get(b.dataset.act)-b.getBoundingClientRect().top]);
   for(const [el,y] of diffs){if(Number.isNaN(y))arrive(el);else if(y)tween(el,{transform:'translateY('+y+'px)'},{transform:'none'})}
 }
 const label=ok?(undo?(saved.has(id)?'已恢复收藏':'已撤销收藏'):had?'已移出收藏夹':'已加入收藏夹'):'当前浏览器限制本地保存，关闭页面后收藏将清空';
 toast(label,ok&&!undo?'undo:'+id:'')
}
function act(value,b){
 const [kind,key]=value.split(':'),i=+key;
 switch(kind){
  case 'theme':switchTheme();break;
  case 'usageExample':otherAction('ref','rule89');break;
  case 'guide':guideAction(key);break;
  case 'start':enterOrbit(articles[0].id,true);break;
  case 'explore':
    if(page==='explore'){
      if(orbitView?.chapter)closeChapterStage(orbitView,true);
      else if(orbitView&&!orbitView.regions)cameraAction('mapOverview');
    }else enterOrbit(article.id);
    break;
  case 'mapSection':
    if(orbitView&&!orbitView.regions&&!orbitView.chapter)openMapSection(i,false,orbitView.a?.section===sections[i]?orbitView.a.id:'');
    else openMapSection(i);
    break;
  case 'openInAtlas':openInAtlas(key);break;
  case 'openNode':
    if(page==='explore'&&orbitView?.chapter)selectChapterConcept(orbitView,key);
    else openInAtlas(key);
    break;
  case 'toggleFullReader':toggleFullReader();break;
  case 'toggleMobileMap':toggleMobileMap();break;
  case 'stepNext':{
    const sc=activeScene();if(!sc)break;
    const finished=!cover&&!playing&&movieTime>=sc.seconds-.15;
    const nextIdx=(cover||finished)?0:(tm+1)%sc.steps.length;
    playSingleStep(nextIdx);break
  }
  case 'watchFilm':{
    const m=DATA.media?.gallery?.find(x=>x.code===key||x.targetId===key);
    if(m){
      push();page='films';activeFilmId=m.code;
      if(m.targetType==='article'&&U[m.targetId]){article=U[m.targetId];glossary=null;section=article.section}
      else if(m.targetType==='word'&&W[m.targetId]){glossary=W[m.targetId];article=U[glossary.unit];section=article.section}
      show();changePage(1);saveRoute();break
    }
    if(!U[key]?.animation)break;
    push();page='films';activeFilmId=key;article=U[key];glossary=null;section=article.section;
    show();changePage(1);saveRoute();break
  }
  case 'filmMode':{
    filmModeFilter=key||'all';otherPage();area.scrollTop=0;break
  }
  case 'filmGroup':{
    filmGroupFilter=key||'all';otherPage();area.scrollTop=0;break
  }
  case 'labSub':{
    labSubFilter=key||'all';otherPage();area.scrollTop=0;break
  }
  case 'watchLab':{
    push();page='films';filmModeFilter='interactive';activeFilmId='lab:'+key;
    if(U[key]){article=U[key];glossary=null;section=article.section}
    else if(W[key]){glossary=W[key];article=U[glossary.unit];section=article.section}
    show();changePage(1);saveRoute();break
  }
  case 'dictFilter':{
    dictFilter=key||'all';revealLetter='';otherPage();area.scrollTop=0;break
  }
  case 'copyLink':copyCurrentLink();break;
  case 'cmdQuery':{
    const qText=value.slice(9);
    const inp=$('.find input');
    if(inp){inp.value=qText;$('.find').classList.add('typed');inp.focus();startSearch()}
    break
  }
  case 'quickPath':{
    if(key==='parents'){openInAtlas('u1p-6');toast('已定位「家长必看」起点：可顺左侧地图连看语音克隆防骗与 AI 陪伴红线')}
    else if(key==='hot2026'){dictFilter='hot2026';dictQuery='';revealLetter='';if(page==='dict')otherPage();else setPage('dict')}
    else if(key==='primary'){openGuide('stage0')}
    else if(key==='labs'){filmModeFilter='interactive';labSubFilter='all';activeFilmId='';if(page==='films')otherPage();else setPage('films')}
    break
  }
  case 'mediaPlay':mediaPlayToggle(b);break;
  case 'mediaStep':mediaPlayStep(b,i);break;
  case 'saveMedia':saveMedia(key);break;
  case 'closeFilm':{
    if(!activeFilmId)break;
    push();activeFilmId='';page='films';show();changePage(-1);saveRoute();break
  }
  case 'closeSection':closeChapterStage(orbitView,true);break;
  case 'closeConcept':closeChapterStage(orbitView,false);break;
  case 'chapterNode':case 'lensJump':selectChapterConcept(orbitView,key);break;
  case 'lensStar':toggleLensStar(key);break;
  case 'inChapter':enterFromChapter(key);break;
  case 'nearby':openPaper(0);break;
  case 'paperStep':if(orbitView?.peek)browsePaper(orbitView,orbitView.peek.order+i);break;
  case 'sheet':if(orbitView?.peek)browsePaper(orbitView,i);break;
  case 'mapUndo':case 'mapReturn':case 'mapHome':case 'zoomGraph':case 'mapOverview':case 'mapCollapse':case 'switchList':cameraAction(kind,key);break;
  case 'focusConcept':if(orbitView)chooseMapPoint(orbitView,key);else enterOrbit(key);break;
  case 'connections':allNeighbours();break;
  case 'showTrail':showTrail();break;
  case 'showBridge':showTrail(true);break;
  case 'trailAt':mapRewind(i);break;
  case 'followLink':$('#mapPanel').close();enterOrbit(key);break;
  case 'read':{
    if(!key){openInAtlas(article.id);break}
    const watch=b?.matches('.poster,[data-purpose=play]')&&U[key]?.animation;
    openInAtlas(key);
    if(watch&&activeScene())playSingleStep(0);
    break
  }
  case 'prev':if(articles[article.order-2])read(articles[article.order-2].id);break;
  case 'next':if(articles[article.order])read(articles[article.order].id);break;
  case 'return':back();break;
  case 'chapter':section=section===sections[i]?'':sections[i];contents(true);break;
  case 'index':
    if(railTab!=='index'){railTab='index';section=article.section;contents(true)}
    break;
  case 'dict':
    if(page==='dict'&&railTab!=='dict'){railTab='dict';contents();break}
    setPage('dict');break;
  case 'films':
    if(page==='films'&&activeFilmId){push();activeFilmId='';show();changePage(-1);saveRoute();break}
    activeFilmId='';setPage('films');break;
  case 'atlas':case 'stars':case 'docs':setPage(kind);break;
  case 'openChapter':{
    const hidden=document.body.classList.contains('hideRail');
    const expand=small()||hidden||railTab!=='index'||section!==article.section;
    railTab='index';section=expand?article.section:'';
    if(!small())document.body.classList.remove('hideRail');
    contents(expand);drawer(small());break
  }
  case 'toggleRail':
    if(small()){if(document.body.classList.contains('drawer'))dismissLayer();else drawer(true)}
    else{document.body.classList.toggle('hideRail');drawer(false)}
    break;
  case 'shutRail':if(small())dismissLayer();else{document.body.classList.add('hideRail');drawer(false)}break;
  case 'play':play(null);break;
  case 'listen':saySignal();break;
  case 'hear':sayWord(key,b);break;
  case 'voice':switchVoice();break;
  case 'jumpExperiment':jumpToPractice(key);break;
  case 'jumpCue':{
    const sc=activeScene();if(sc)playSingleStep(i);break
  }
  case 'nearMode':case 'vote':ballotAction(kind,i);break;
  case 'labMode':case 'inkClear':case 'inkUndo':case 'inkSample':inkAction(kind,i);break;
  case 'resetLab':resetLab(b);break;
  case 'variant':chooseVariant(b,i);break;
  case 'step':{
    const sc=activeScene();if(!sc)break;
    if(!cover&&i===tm&&playing){pause();stopNarration();break}
    playSingleStep(i);settleItem(b.querySelector('i'));break
  }
  case 'maximize':if(pop.open)dismissLayer();else enlarge();break;
  case 'enlargeArt':enlargeArt(b);break;
  case 'saveArt':saveArt(b);break;
  case 'close':dismissLayer();break;
  case 'magnify':toggleMagnifier();break;
  case 'svg':vector();break;
  case 'word':revealWord(key,b);break;
  case 'foldWord':closeWord();break;
  case 'wordMore':toggleTerms(b);break;
  case 'dismissWord':read(article.id);break;
  case 'star':star(starKey());break;
  case 'remove':star(key);break;case 'undo':star(key,true);break;
  case 'choose':choose(i);break;case 'moreResults':startSearch.more(i);break;
  case 'clearQ':$('.find input').value='';$('.find input').focus();startSearch();break;
  default:otherAction(kind,key,b)
 }
}
document.addEventListener('click',e=>{
 const summary=e.target?.closest?.('summary');
 if(summary){
   e.preventDefault();const d=summary.parentElement,lab=d.matches('.labFold');
   if(lab&&playing)pause();
   toggleDetails(d);endSearch();
   if(lab&&e.isTrusted){
     if(d.open&&!d.hasAttribute('data-closing'))revealTrial(d);
     else area.scrollTo({top:area.scrollTop,behavior:'instant'})
   }
   return
 }
 const b=e.target?.closest?.('[data-act]');
 if(!e.target?.closest?.('.find'))endSearch();
 if(b){
   if(!b.classList.contains('inlineWord'))hideTip();
   const byKey=e.detail===0&&document.activeElement===b;
   const action=b.dataset.act;
   act(action,b);
   if(!navPending&&!openSurface()&&history.state?.layer&&!layerClosing)dismissLayer();
   if(byKey&&!b.isConnected&&!$('#mapPanel').open&&!pop.open&&document.activeElement===document.body){
     const same=$$('[data-act]').find(el=>el.offsetWidth&&!el.closest('[inert]')&&el.dataset.act===action);
     const target= /^(theme|book:|level:|letter:|chapter:)/.test(action)&&same? same : page==='explore'?$('.readFocus'):playing&&$('.watch')?$('.watch'):area;
     target?.focus({preventScroll:true})
   }
 }else if(e.target?.closest?.('.mediaStage')){
   const mp=e.target.closest('.mediaPlate');
   if(mp?.closest('#popup'))mediaPlayToggle(mp);
   else enlargeArt(mp);
 }else if(e.target?.closest?.('.artbook:not(.mediaPlate)'))enlargeArt(e.target.closest('.artbook'));
 else if(e.target?.closest?.('#player .canvas')&&!pop.open)enlarge();
 if(e.target?.id==='shade')dismissLayer();
 if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissLayer()}
});
document.addEventListener('pointerdown',e=>{if(e.target?.matches?.('.seek input')){continueAfter=playing;manual=true;if(playing)pause()}});
function finishScrub(){
 if(!manual)return;
 manual=false;cancelAnimationFrame(paintTicket);paintTicket=0;
 if($('#player')){paint(false);remember('times',positions);if(continueAfter&&movieTime<activeScene().seconds)play()}
 continueAfter=false
}
document.addEventListener('pointerup',finishScrub);document.addEventListener('pointercancel',finishScrub);
document.addEventListener('input',e=>{
 if(e.target?.matches?.('.find input')&&!e.isComposing&&!composing){cancelAnimationFrame(startSearch.ticket);startSearch.ticket=requestAnimationFrame(startSearch)}
 if(e.target?.matches?.('.dictFilterInput')){dictQuery=e.target.value;if(typeof filterDictLive==='function')filterDictLive();return}
 if(e.target?.matches?.('.labInput')){handleLab(e.target);return}
 if(e.target?.matches?.('.mediaScrub')){mediaScrubInput(e.target);return}
 if(e.target?.matches?.('.seek input')){
   if(!manual){seek(+e.target.value);return}
   movieTime=+e.target.value;previewCue=-1;cover=false;
   positions[article.id]={time:movieTime,cover,signal:activeSignal};
   if(!paintTicket)paintTicket=requestAnimationFrame(()=>{paintTicket=0;paint(false)})
 }
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||composing||e.keyCode===229||$('#mapPanel').open)return;
 const k=e.key;
 if(pop.open){
   if(k==='Escape'){e.preventDefault();dismissLayer();return}
   if(k===' '&&!e.target?.closest?.('button,input')){
     if($('#player')){e.preventDefault();play()}
     else if(pop.querySelector('.mediaVideo')){e.preventDefault();mediaPlayToggle(pop.querySelector('.mediaPlate'))}
   }
   return
 }
 if(((k==='/'&&!e.target?.matches?.('input'))||((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='k'))){e.preventDefault();if(document.body.classList.contains('drawer'))dismissLayer();$('.find input').focus();$('.find input').select();startSearch();return}
 if(e.target?.matches?.('.find input')){
   if(k==='Escape'){e.preventDefault();endSearch()}
   if(k==='Enter'){e.preventDefault();if($('#matches').dataset.query!==e.target.value||$('#matches').hidden)startSearch();if(found.length){choose(Math.max(cursor,0));if(!$('#mapPanel').open)focusReader()}else $('#matches .plain')?.focus()}
   if(['ArrowUp','ArrowDown'].includes(k)&&($('#matches').dataset.query!==e.target.value||$('#matches').hidden))startSearch();
   if(['ArrowUp','ArrowDown'].includes(k)&&found.length){
     e.preventDefault();let size=$$('.result').length;
     if(k==='ArrowDown'&&cursor===size-1&&size<found.length){startSearch.more(size,false);size=$$('.result').length}
     cursor=(cursor<0&&k==='ArrowUp')?size-1:(cursor+(k==='ArrowDown'?1:-1)+size)%size;
     $$('.result').forEach((b,j)=>b.setAttribute('aria-selected',String(j===cursor)));e.target.setAttribute('aria-activedescendant','sr'+cursor);
     $('#sr'+cursor)?.scrollIntoView({block:'nearest'})
   }
   return
 }
 if(k==='Escape'){
  if(tipEl&&!tipEl.hidden){hideTip();return}
  if(!$('#matches').hidden)endSearch();
  else if($('.quick')&&!$('.quick').hidden&&!$('.quick').inert)closeWord();
  else if(document.body.classList.contains('drawer'))dismissLayer();
  else if(page==='explore'&&orbitView?.chapter){e.preventDefault();closeChapterStage(orbitView,false)}
  else if(historyCursor||browseHistory.length||page!=='read')back()
 }
});
window.addEventListener('resize',()=>{const wasCompact=document.body.classList.contains('compactRail'),nowCompact=small();document.body.classList.toggle('compactRail',nowCompact);if(!nowCompact){if(document.body.classList.contains('drawer'))dismissLayer();if(wasCompact||!rail.childElementCount)contents();rail.inert=false}else rail.inert=!document.body.classList.contains('drawer');if($('#player'))paint(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();pauseAllMedia();stopNarration();silence()}});
window.addEventListener('hashchange',()=>{
 if(navPending||urlKey()===routeName())return;
 applyHashRoute()
});
function savePlace(){
 const place={version:4,page,key:article.id,section,railTab,bookIndex,filterStage,revealLetter,activeFilmId,
    focus:document.activeElement?.dataset?.act||'',travel:travelLog.slice(-articles.length)};
 if(page==='explore')return {...place,camera:rememberMap(),chapter:chapterLocation()};
 const quick=$('.quick');
 return {...place,film:currentFilm(),word:glossary?.id||'',y:area.scrollTop,side:$('.railList')?.scrollTop||0,
    cited:page==='docs'?$('.bookBody section.focused')?.id:'',
    quick:quick&&!quick.hidden&&!quick.inert?quick.dataset.id:'',
    extraTerms:$('.extraTerms')?.hidden===false,open:[...area.querySelectorAll('details')].map(d=>d.open)}
}
window.addEventListener('pagehide',()=>{pause();remember('experiments',Object.fromEntries(attempts));const place=savePlace();remember('place',place)});
for(const [k,v] of Object.entries(recall('experiments',{}))){
 const spec=experiments.get(k);
 if(spec&&Number.isFinite(v)&&v>=spec.min&&v<=spec.max){
   const step=(v-spec.min)/spec.step;
   if(Math.abs(step-Math.round(step))<1e-7)attempts.set(k,v)
 }
}
attachLayerKeys();systemLook();header();
const fitQueryHint=()=>{
 const field=$('.find input'),width=field.clientWidth;
 if(width<=1)return;
 const hint=width<150?'中英文搜词':width<240?'搜 Token / Harness 或提问':'搜中英文（如 Token / Harness）或白话提问（/ 或 Ctrl+K）';
 if(field.placeholder!==hint)field.placeholder=hint
};
if(window.ResizeObserver)new ResizeObserver(fitQueryHint).observe($('.find input'));else fitQueryHint();
// The veil belongs to .layout. Bind here so a touch is also a click on WebKit.
$('.layout').addEventListener('click',e=>{if(e.target===e.currentTarget&&!$('#matches').hidden)endSearch()});
$('.find input').addEventListener('focus',startSearch);
document.addEventListener('focusin',e=>{if(!e.target?.closest?.('.find')&&!$('#matches').hidden)endSearch()});
$('.find input').addEventListener('click',()=>{if($('#matches').hidden)startSearch()});
$('.find input').addEventListener('compositionstart',()=>{composing=true});
$('.find input').addEventListener('compositionend',()=>{composing=false;startSearch()});
try{history.scrollRestoration='manual'}catch{}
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
function hideTip(){clearTimeout(tipTimer);clearTimeout(tipShowTimer);if(tipEl){tipEl.hidden=true;tipTarget=null}}
function scheduleHideTip(ms=160){clearTimeout(tipTimer);clearTimeout(tipShowTimer);tipTimer=setTimeout(hideTip,ms)}
function showTermTip(btnEl){
 if(!btnEl||!btnEl.isConnected)return;
 const id=btnEl?.dataset?.act?.split(':')[1];
 const w=id&&W[id];if(!w)return;
 clearTimeout(tipTimer);clearTimeout(tipShowTimer);
 const el=ensureTip();
 tipTarget=btnEl;
 el.innerHTML='<div class="termTooltipHead"><strong>'+esc(w.name)+'</strong>'+btn('term:'+w.id,wordHasDiagram(w)?'看图解 →':'看词条 →','tipLink')+'</div><p>'+esc(plainHoverText(w))+'</p>';
 el.hidden=false;
 positionTermTip()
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

try{
const startLocation=recall('place',null);
const [,startView,field]=urlKey().split('/');
if(!urlKey()){
  // First open without a deep link ALWAYS shows the open 10-chapter Total Map.
  article=articles[0];page='explore';section=article.section;glossary=null;
  restoringMap={id:article.id,all:true,guide:true};
  travelLog=[article.id];
  show();
}else if(startView==='explore'){
  if(U[field])article=U[field];
  page='explore';section=article.section;glossary=null;
  restoringMap={id:article.id,all:true,guide:false};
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
if(typeof window.__ATLAS_DONE__==='function')window.__ATLAS_DONE__();
}catch(bootErr){
 if(typeof window.__ATLAS_FAIL__==='function')window.__ATLAS_FAIL__(bootErr);
 throw bootErr;
}

if(typeof window.requestIdleCallback==='function')requestIdleCallback(prepareLookup);
else setTimeout(prepareLookup,110);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)prepareLookup()});
function countDown(){
 clearTimeout(toast.timer);const el=$('#status');
 if(el.childNodes.length&&!el.matches(':hover,:focus-within'))toast.timer=setTimeout(()=>fastHide(el,()=>el.replaceChildren()),3400)
}
for(const event of ['mouseenter','focusin'])$('#status').addEventListener(event,()=>clearTimeout(toast.timer));
for(const event of ['mouseleave','focusout'])$('#status').addEventListener(event,countDown);
