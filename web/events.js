function act(value,b){
 const [kind,key]=value.split(':'),i=+key;
 const need=Atlas.destination(kind,key);
 if(!Atlas.contains(need)){
   Atlas.navigate(need,()=>{
     if(!b||b.isConnected||kind==='choose'||kind==='term'||kind==='cmdQuery')act(value,b)
   },b);
   return
 }
 Atlas.supersede();
 const fromChoice=choiceStart(kind,b);
 switch(kind){
  case 'theme':switchTheme();break;
  case 'usageExample':otherAction('ref','rule89');break;
  case 'guide':if(key==='read')openMapSection(0,false,articles[0].id);break;
  case 'continueReading':{
    const previous=recall('readingPoint',null);
    if(W[key])read(W[key].unit,W[key]);
    else if(U[key])openInAtlas(key);
    if(previous&&previous.id===key)restoreReadingPoint(previous);
    break
  }
  case 'start':returnOverview();break;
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
    rememberGallery(b);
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
    if(filmModeFilter===key)break;
    filmModeFilter=key||'all';
    if(filmModeFilter!=='all'&&filmGroupFilter==='labs')filmGroupFilter='all';
    if(['animated','static'].includes(filmModeFilter)&&filmGroupFilter!=='all'&&!DATA.media.gallery.some(x=>x.mode===filmModeFilter&&mediaMeta(x).groupKey===filmGroupFilter))filmGroupFilter='all';
    otherPage();area.scrollTop=0;syncRoute();break
  }
  case 'filmGroup':{
    if(filmGroupFilter===key)break;
    filmGroupFilter=key||'all';otherPage();area.scrollTop=0;
    area.querySelector('.filmGroupRow .isCurrent')?.scrollIntoView({inline:'nearest',block:'nearest'});syncRoute();break
  }
  case 'labSub':{
    if(labSubFilter===key)break;
    labSubFilter=key||'all';otherPage();area.scrollTop=0;
    area.querySelector('.filmGroupRow .isCurrent')?.scrollIntoView({inline:'nearest',block:'nearest'});syncRoute();break
  }
  case 'watchLab':{
    rememberGallery(b);
    push();page='films';if(!galleryReturn)filmModeFilter='interactive';activeFilmId='lab:'+key;
    if(U[key]){article=U[key];glossary=null;section=article.section}
    else if(W[key]){glossary=W[key];article=U[glossary.unit];section=article.section}
    show();changePage(1);saveRoute();break
  }
  case 'pick':openChoicePanel(key);break;
  case 'foldChoices':dismissLayer();break;
  case 'dictFilter':{
    if(dictFilter===key&&!revealLetter)break;
    dictFilter=key||'all';revealLetter='';otherPage();area.scrollTop=0;syncRoute();break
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
    else if(key==='hot2026'){dictFilter='hot2026';dictQuery='';revealLetter='';if(page==='dict'){otherPage();area.scrollTop=0;syncRoute()}else setPage('dict')}
    else if(key==='primary'){openGuide('stage0')}
    else if(key==='labs'){filmModeFilter='interactive';labSubFilter='all';activeFilmId='';if(page==='films'){otherPage();area.scrollTop=0;syncRoute()}else setPage('films')}
    break
  }
  case 'mediaPlay':mediaPlayToggle(b);break;
  case 'mediaStep':mediaPlayStep(b,i);break;
  case 'saveMedia':saveMedia(key);break;
  case 'closeFilm':{
    if(!activeFilmId)break;
    returnToGallery();break
  }
  case 'closeSection':closeChapterStage(orbitView,true);break;
  case 'closeConcept':closeChapterStage(orbitView,false);break;
  case 'chapterNode':case 'turnLesson':case 'lensJump':{
    const next=b?.matches('.pageTurn')&&document.activeElement===b?(b.classList.contains('prev')?'prev':'next'):'';
    selectChapterConcept(orbitView,key);
    if(next)($('.lensTop .pageTurn.'+next)||$('.lensTop .pageTurn'))?.focus({preventScroll:true});
    break
  }
  case 'lensStar':star(key);break;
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
    if(page==='films'&&activeFilmId){returnToGallery();break}
    activeFilmId='';setPage('films');break;
  case 'atlas':case 'stars':case 'docs':setPage(kind);break;
  case 'openChapter':railTab='index';section=article.section;drawer(true);break;
  case 'toggleRail':if(document.body.classList.contains('drawer'))dismissLayer();else drawer(true);break;
  case 'shutRail':dismissLayer();break;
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
    if(!cover&&i===tm&&playing){pause();break}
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
  case 'choose':choose(i);break;case 'moreResults':startSearch.more?.(i);break;
  case 'dismissQ':endSearch();break;
  case 'clearQ':$('.find input').value='';$('.find input').focus();startSearch();break;
  default:otherAction(kind,key,b)
 }
 if(fromChoice)choiceEnd(kind,fromChoice)
}
document.addEventListener('click',e=>{
 if($('#choicePanel').open&&chooseFromSheet(e))return;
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
     const same=$$('[data-act]').find(el=>el.dataset.act===action&&!el.closest('[inert]')&&el.offsetWidth);
     const target= /^(theme|book:|level:|letter:|chapter:|filmMode:|filmGroup:|labSub:|dictFilter:)/.test(action)&&same? same : page==='explore'?($('.chapterStage .clusterNode.isSelected')||$('.sectionPoint[aria-current]')||$('.readFocus')):playing&&$('.watch')?$('.watch'):area;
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
document.addEventListener('compositionend',e=>{
 if(e.target?.matches?.('.dictFilterInput')&&dictQuery!==e.target.value)scheduleDictionary(e.target)
});
document.addEventListener('input',e=>{
 if(e.target?.matches?.('.find input')&&!e.isComposing&&!composing){queueSearch(e.target)}
 if(e.target?.matches?.('.dictFilterInput')){if(!e.isComposing)scheduleDictionary(e.target);return}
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
 if(e.isComposing||composing||e.keyCode===229||$('#choicePanel').open||$('#mapPanel').open)return;
 const k=e.key;
 if(k==='Tab'&&orbitView?.chapter?.mobileMap&&$('#matches').hidden&&!document.body.classList.contains('drawer')&&!pop.open){
   const controls=$$('.clusterRail button:not([disabled])').filter(el=>el.getClientRects().length);
   const edge=e.shiftKey?controls[0]:controls.at(-1);
   if(e.target===edge){e.preventDefault();(e.shiftKey?controls.at(-1):controls[0])?.focus();return}
 }
 if(pop.open){
   if(k==='Escape'){e.preventDefault();dismissLayer();return}
   if(k===' '&&!e.target?.closest?.('button,input')){
     if($('#player')){e.preventDefault();play()}
     else if(pop.querySelector('.mediaVideo')){e.preventDefault();mediaPlayToggle(pop.querySelector('.mediaPlate'))}
   }
   return
 }
 if(((k==='/'&&!e.target?.matches?.('input'))||((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='k'))){e.preventDefault();if(document.body.classList.contains('drawer'))dismissLayer();$('.find input').focus();$('.find input').select();startSearch();return}
 if(k==='Tab'&&!$('#matches').hidden&&e.target.closest?.('.find')){
   const input=$('.find input'),results=$$('#matches button:not(:disabled)');
   const last=results[results.length-1]||$('.dismissQ');
   if(e.shiftKey&&e.target===input){e.preventDefault();last.focus();return}
   if(!e.shiftKey&&e.target===last){e.preventDefault();input.focus();return}
 }
 if(e.target?.matches?.('.find input')){
   if(k==='Escape'){e.preventDefault();endSearch();return}
   if(k==='Enter'){
     e.preventDefault();
     const field=e.target,value=field.value;
     const commit=()=>{
       if(field.value!==value||$('#matches').dataset.query!==value||$('#matches').hidden)return;
       if(found.length){const result=choose(Math.max(cursor,0));if(!result&&!$('#mapPanel').open)focusReader()}
       else $('#matches .plain')?.focus()
     };
     const work=$('#matches').dataset.query!==value||$('#matches').hidden?startSearch():null;
     if(work?.then)work.then(commit);else commit();
     return
   }
   if(['ArrowUp','ArrowDown'].includes(k)&&($('#matches').dataset.query!==e.target.value||$('#matches').hidden)){
     const field=e.target,value=field.value,task=startSearch();
     if(task?.then){
       e.preventDefault();task.then(()=>{
         if(field===document.activeElement&&field.value===value&&!$('#matches').hidden&&$('#matches').dataset.query===value)
           field.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))
       });return
     }
   }
   if(['ArrowUp','ArrowDown'].includes(k)&&found.length){
     e.preventDefault();let size=$$('.result').length;
     if(k==='ArrowDown'&&cursor===size-1&&size<found.length){startSearch.more(size,false);size=$$('.result').length}
     cursor=(cursor<0&&k==='ArrowUp')?size-1:(cursor+(k==='ArrowDown'?1:-1)+size)%size;
     $$('.result').forEach((b,j)=>b.setAttribute('aria-selected',String(j===cursor)));e.target.setAttribute('aria-activedescendant','sr'+cursor);
     $('#sr'+cursor)?.scrollIntoView({block:'nearest'})
   }
   return
 }
 if((k==='ArrowLeft'||k==='ArrowRight')&&orbitView?.chapter&&!e.defaultPrevented&&
    !e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.repeat&&!openSurface()&&!document.body.classList.contains('drawer')&&
    $('#matches').hidden&&!document.getSelection()?.toString()&&
    (e.target===document.body||e.target===area||e.target.closest?.('.clusterNode,.pageTurn,.conceptLensBody')&&
      !e.target.closest('input,textarea,select,video,audio,[contenteditable],.trialFig,.workbench,.mediaPlate,#player,.labFold,summary,[role="slider"]'))){
   const turn=$('.lensTop .pageTurn.'+(k==='ArrowLeft'?'prev':'next'));
   if(turn){e.preventDefault();turn.click()}
   return
 }
 if(k==='Escape'){
  if(orbitView?.chapter?.mobileMap&&$('#matches').hidden&&!document.body.classList.contains('drawer')){
    e.preventDefault();toggleMobileMap(false);return
  }
  if(tipEl&&!tipEl.hidden){hideTip();return}
  if(!$('#matches').hidden)endSearch();
  else if($('.quick')&&!$('.quick').hidden&&!$('.quick').inert)closeWord();
  else if(document.body.classList.contains('drawer'))dismissLayer();
  else if(page==='explore'&&orbitView?.chapter){e.preventDefault();closeChapterStage(orbitView,false)}
  else if(historyCursor||browseHistory.length||page!=='read')back()
 }
});
window.addEventListener('resize',()=>{if($('#player'))paint(true)});
function pauseDocument(){
 pause();pauseAllMedia();silence();
 for(const audio of document.querySelectorAll('audio'))audio.pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseDocument()});
