// Only the current gallery's position is retained. Never keep a DOM node.
let galleryReturn=null;
function rememberGallery(button){
 if(page!=='films'||activeFilmId||!button?.matches('.poster'))return;
 galleryReturn={action:button.dataset.act,top:button.getBoundingClientRect().top,
    scroll:area.scrollTop,filmModeFilter,filmGroupFilter,labSubFilter}
}
function returnToGallery(){
 push();activeFilmId='';page='films';
 const saved=galleryReturn;galleryReturn=null;
 if(saved)({filmModeFilter,filmGroupFilter,labSubFilter}=saved);
 show(saved?.scroll||0);
 const card=saved&&area.querySelector('[data-act="'+saved.action+'"]');
 if(card){
   area.scrollTop+=card.getBoundingClientRect().top-saved.top;
   card.focus({preventScroll:true});
   restoreListAnchor({key:saved.action,relative:saved.top-area.getBoundingClientRect().top,width:area.clientWidth})
 }
 changePage(-1);saveRoute()
}
let interactiveLabs;
function buildAllInteractiveLabs(){
 if(interactiveLabs)return interactiveLabs;
 const out=[];
 if(typeof listPracticeLabs==='function'){
   for(const spec of listPracticeLabs()){
     const a=spec.article;if(!a)continue;
     const gi=sections.indexOf(a.section);
     out.push({
       id:a.id,key:'lab:'+a.id,kind:'article',
       tag:'主课互动实验 · 第 '+(gi+1)+' 章',shortTag:'主课实验',
       title:a.title,en:typeof enTag==='function'?enTag(a):'',
       subtitle:spec.title,lead:a.definition,
       jumpAct:'openInAtlas:'+a.id,jumpLabel:'在知识图谱中精读'
     });
   }
 }
 {
   for(const rec of DATA.trialCards){
     const w=W[rec.id];
     const isB5=rec.book===5;
     out.push({
       id:rec.id,key:'lab:'+rec.id,kind:isB5?'book5':'dict',
       tag:isB5?'前沿七色互动 · 新规范':'词典互动图解 · 第 '+rec.book+' 辑',
       shortTag:isB5?'前沿七色':'词典互动',
       title:w?.name||rec.name,en:typeof enTag==='function'?enTag(w):'',
       subtitle:rec.title,lead:rec.lead,
       jumpAct:w?'term:'+w.id:'dict',jumpLabel:'打开词典详情'
     });
   }
 }
 return interactiveLabs=out
}
function mediaMeta(m){
 if(m.targetType==='article'&&U[m.targetId]){
   const a=U[m.targetId],gi=sections.indexOf(a.section);
   return {groupKey:'ch'+gi,groupLabel:'第 '+(gi+1)+' 章 · '+a.section,shortGroup:'第'+(gi+1)+'章',title:a.title,en:typeof enTag==='function'?enTag(a):'',headline:a.question,desc:a.definition,jumpAct:'openInAtlas:'+a.id,jumpLabel:'在知识图谱中精读',unit:a}
 }
 const w=W[m.targetId];
 return {groupKey:'dict',groupLabel:'词典专题',shortGroup:'词典专题',title:w?.name||m.title,en:typeof enTag==='function'?enTag(w):'',headline:w?.name||m.title,desc:w?plainHoverText(w):(m.summary||''),jumpAct:'term:'+m.targetId,jumpLabel:'打开词典详情',unit:w?U[w.unit]:null}
}
// Keep only near-viewport posters mounted. Images are the existing course
// covers. Width, height, title and accessible name do not depend on decoding.
let posterObserver;
function stopGallery(){
 posterObserver?.disconnect();posterObserver=null
}
function loadGallery(atStart=true){
 const hosts=area.querySelectorAll('.posterThumb[data-code]');
 const target=area.querySelector('.filmGroupRow .isCurrent');
 if(target&&target!==target.parentElement.firstElementChild){
   const row=target.parentElement;
   row.scrollLeft=target.offsetLeft-row.offsetLeft-(row.clientWidth-target.offsetWidth)/2
 }
 if(!hosts.length)return;
 function mount(host){
   if(host.childElementCount||!host.isConnected)return;
   const m=mediaByCode(host.dataset.code);if(!m)return;
   const img=new Image(480,270);img.className='posterImg';img.decoding='async';
   img.alt=mediaMeta(m).title;
   img.onerror=()=>{
     if(host.isConnected&&img.parentNode===host){
       const fallback=document.createElement('span');
       fallback.className='missingCover';
       fallback.innerHTML=icon('layer',28);
       fallback.title='配图无法加载，请检查同目录的可视化原理图文件夹';
       host.replaceChildren(fallback);appear(fallback.firstElementChild)
     }
   };
   img.src=m.posterPath||m.path;
   host.append(img)
 }
 if(!window.IntersectionObserver){hosts.forEach(mount);return}
 // Decode one row in parallel with the first layout. The observer is the
 // only owner after that. Reopening a scrolled collection skips this step.
 if(atStart){
   const columns=innerWidth>=1150?4:innerWidth>820?3:innerWidth>=350?2:1;
   for(let i=0;i<Math.min(columns,hosts.length);i++)mount(hosts[i])
 }
 const observer=posterObserver=new IntersectionObserver(entries=>{
   if(posterObserver!==observer)return;
   for(const entry of entries){
     const target=entry.target;
     if(entry.isIntersecting)mount(target);
     else if(target.childElementCount)target.replaceChildren()
   }
 },{root:area,threshold:0});
 hosts.forEach(host=>observer.observe(host))
}
function filmBatches(items){
 let html='';
 for(let start=0;start<items.length;start+=12){
   html+='<div class="filmBatch">'+items.slice(start,start+12).join('')+'</div>'
 }
 return html
}
function filmView(){
 const allMedia=DATA.media?.gallery||[];
 const allLabs=buildAllInteractiveLabs();
 if(!allMedia.length&&!allLabs.length){
   const list=articles.filter(a=>a.animation);
   return title('图解与实验')+'<p class="viewIntro">收录全部 '+list.length+' 支交互原理动画。</p><div class="films">'+list.map(a=>{
     const d=scenes[a.animation];
     return btn('watchFilm:'+a.id,filmCover(d)+'<span>'+icon('play',15,true)+d.title.split(' · ')[0]+'<small>'+seconds(Math.ceil(d.seconds))+'</small></span><b>'+d.title.split(' · ')[1]+'</b>','poster','观看'+d.title)
   }).join('')+'</div>'
 }
 if(activeFilmId&&activeFilmId.startsWith('lab:')){
   const labId=activeFilmId.slice(4);
   const lab=allLabs.find(x=>x.id===labId);
   if(lab){
     const idx=allLabs.indexOf(lab);
     const prev=idx>0?allLabs[idx-1]:null,next=idx<allLabs.length-1?allLabs[idx+1]:null;
     const sameGroup=allLabs.filter(x=>x.kind===lab.kind);
     const bodyHtml=lab.kind==='article'&&U[lab.id]
       ?renderPracticeStandalone(U[lab.id])
       :(typeof renderTrialFigureById==='function'?renderTrialFigureById(lab.id):'');
     const strip=sameGroup.map((x,k)=>btn('watchLab:'+x.id,'<i>'+String(k+1).padStart(2,'0')+'</i><span>'+esc(x.title)+'</span>','filmChip'+(x.id===lab.id?' isCurrent':''),'','aria-pressed="'+(x.id===lab.id)+'"')).join('');
     const groupTitle=lab.kind==='article'?'主课互动实验':lab.kind==='book5'?'前沿七色互动（新规范）':'词典互动图解';
     return '<div class="filmTheater labTheater">'+
       '<div class="filmTheaterBar">'+
         btn('closeFilm',icon('back',15)+'<span>返回全部互动实验 ('+allLabs.length+')</span>','returnPill')+
         '<span class="filmCounter">互动实验 '+(idx+1)+' / '+allLabs.length+' · '+esc(lab.tag)+'</span>'+
         '<div class="filmBarRight">'+ib('copyLink','copy','复制本页链接','lensStar',17)+btn(lab.jumpAct,icon('atom',15)+'<span>'+lab.jumpLabel+'</span>','returnPill atlasJumpPill')+'</div>'+
       '</div>'+
       '<h1>'+esc(lab.title)+(lab.en?'<span class="titleEn">'+esc(lab.en)+'</span>':'')+'</h1>'+
       (lab.kind==='article'?'<p class="lede">'+esc(lab.lead)+'</p>':'')+
       bodyHtml+
       '<div class="filmSwitchRow">'+
         (prev?btn('watchLab:'+prev.id,icon('back',15)+'<span>上一个：'+esc(prev.title)+'</span>','plain'):'<span></span>')+
         (next?btn('watchLab:'+next.id,'<span>下一个：'+esc(next.title)+'</span>'+icon('go',15),'plain'):'<span></span>')+
       '</div>'+
       '<div class="filmRailWrap"><h2>'+groupTitle+' · 同组快速验收（'+sameGroup.length+' 项）</h2><div class="filmChipRail">'+strip+'</div></div>'+
     '</div>'
   }
 }
 const activeItem=activeFilmId?mediaByCode(activeFilmId)||allMedia.find(x=>x.targetId===activeFilmId):null;
 if(activeItem){
   const meta=mediaMeta(activeItem),idx=allMedia.indexOf(activeItem);
   const prev=idx>0?allMedia[idx-1]:null,next=idx<allMedia.length-1?allMedia[idx+1]:null;
   if(meta.unit){article=meta.unit;section=meta.unit.section}
   glossary=activeItem.targetType==='word'?(W[activeItem.targetId]||null):null;
   const sameGroup=allMedia.filter(x=>mediaMeta(x).groupKey===meta.groupKey);
   const strip=sameGroup.map(x=>{
     const xm=mediaMeta(x);
     return btn('watchFilm:'+x.code,'<i>'+esc(x.code)+'</i><span>'+esc(xm.title)+'</span>','filmChip'+(x.code===activeItem.code?' isCurrent':''),'','aria-pressed="'+(x.code===activeItem.code)+'"')
   }).join('');
   const headingHtml=(activeItem.targetType==='article'&&U[activeItem.targetId]?headingFor(U[activeItem.targetId]):esc(meta.headline))+(meta.en?'<span class="titleEn">'+esc(meta.en)+'</span>':'');
   const ledeHtml=meta.unit?linkTerms(meta.desc,meta.unit,2):esc(meta.desc);
   return '<div class="filmTheater">'+
     '<div class="filmTheaterBar">'+
       btn('closeFilm',icon('back',15)+'<span>返回图解与实验</span>','returnPill')+
       '<span class="filmCounter">第 '+(idx+1)+' / '+allMedia.length+' 项 · '+esc(meta.groupLabel)+'</span>'+
       '<div class="filmBarRight">'+ib('copyLink','copy','复制本页链接','lensStar',17)+btn(meta.jumpAct,icon('atom',15)+'<span>'+meta.jumpLabel+'</span>','returnPill atlasJumpPill')+'</div>'+
     '</div>'+
     '<h1>'+headingHtml+'</h1>'+
     '<p class="lede">'+ledeHtml+'</p>'+
     '<div class="quick" hidden></div>'+
     renderMediaFigure(activeItem,meta.title+'：'+meta.desc)+
     '<div class="filmSwitchRow">'+
       (prev?btn('watchFilm:'+prev.code,icon('back',15)+'<span>上一项：'+esc(mediaMeta(prev).title)+'</span>','plain'):'<span></span>')+
       (next?btn('watchFilm:'+next.code,'<span>下一项：'+esc(mediaMeta(next).title)+'</span>'+icon('go',15),'plain'):'<span></span>')+
     '</div>'+
     '<div class="filmRailWrap"><h2>'+esc(meta.groupLabel)+' · 同组快速切换（'+sameGroup.length+' 项）</h2><div class="filmChipRail">'+strip+'</div></div>'+
   '</div>'
 }
 const animN=DATA.media.animatedCount||allMedia.filter(x=>x.mode==='animated').length;
 const staticN=DATA.media.staticCount||allMedia.filter(x=>x.mode==='static').length;
 const labN=allLabs.length;
 const grandTotal=allMedia.length+labN;
 const modeBar='<div class="choices filmModeChoices" role="group" aria-label="按类型筛选">'+
   [['all','全部 ('+grandTotal+')'],['animated','原理动图 ('+animN+')'],['static','高清静图 ('+staticN+')'],['interactive','互动实验 ('+labN+')']].map(([k,lbl])=>
     btn('filmMode:'+k,icon(({all:'grid',animated:'play',static:'layer',interactive:'sliders'})[k],16)+'<span>'+lbl.replace(/ (\(\d+\))$/,'<small> $1</small>')+'</span>',filmModeFilter===k?'selected':'','','aria-pressed="'+(filmModeFilter===k)+'"')
   ).join('')+'</div>';
 const labCardHtml=l=>btn('watchLab:'+l.id,
   '<div class="labPosterStage is'+l.kind+'"><span class="labPosterTag">'+icon('sliders',14)+'<span>'+esc(l.shortTag)+'</span></span><p class="labPosterSub">'+esc(l.subtitle)+'</p><span class="labPosterCta">动手试一试 '+icon('go',13)+'</span></div>'+
   '<span class="posterMeta">'+esc(l.tag)+'<em class="posterBadge isLab">互动实验</em></span>'+
   '<b>'+esc(l.title)+(l.en?' <em class="enBadge">'+esc(l.en)+'</em>':'')+'</b>',
   'poster labPoster','打开互动实验：'+l.title);
 const mediaCardHtml=m=>{
   const meta=mediaMeta(m),isAnim=m.mode==='animated';
   return btn('watchFilm:'+m.code,
     '<div class="posterThumb" data-code="'+esc(m.code)+'"></div>'+
     '<span class="posterMeta">'+esc(m.code+' · '+meta.shortGroup)+'<em class="posterBadge '+(isAnim?'isAnim':'isStatic')+'">'+(isAnim?'原理动图':'高清静图')+'</em></span>'+
     '<b>'+esc(meta.title)+(meta.en?' <em class="enBadge">'+esc(meta.en)+'</em>':'')+'</b>',
     'poster','查看 '+meta.title)
 };
 if(filmModeFilter==='interactive'){
   const artLabN=allLabs.filter(x=>x.kind==='article').length;
   const b5LabN=allLabs.filter(x=>x.kind==='book5').length;
   const dictLabN=allLabs.filter(x=>x.kind==='dict').length;
   const subOpts=[['all','全部实验 ('+labN+')'],['book5','前沿七色新图 ('+b5LabN+')'],['article','主课小实验 ('+artLabN+')'],['dict','词典互动图 ('+dictLabN+')']];
   const subBar='<div class="filmGroupRow" role="group" aria-label="按实验来源筛选">'+
     subOpts.map(([k,lbl])=>btn('labSub:'+k,lbl,'filmChip'+(labSubFilter===k?' isCurrent':''),'','aria-pressed="'+(labSubFilter===k)+'"')).join('')+'</div>';
   const shownLabs=labSubFilter==='all'?allLabs:allLabs.filter(x=>x.kind===labSubFilter);
   return title('图解与实验','收录全部 '+labN+' 个离线可动手交互实验（'+artLabN+' 个主课参数实验 ＋ '+b5LabN+' 张七色前沿互动图 ＋ '+dictLabN+' 张词典互动图解）。点开任意卡片即可原地拖动滑块或切换方案逐项体验与验收。')+
     '<div class="filmFilters">'+modeBar+subBar+'<div class="indexActions"><p class="filmCountNote">当前展示 '+shownLabs.length+' / '+labN+' 个互动实验</p>'+choiceLauncher('source',(subOpts.find(([k])=>k===labSubFilter)||subOpts[0])[1])+'</div></div>'+
     '<div class="films">'+filmBatches(shownLabs.map(labCardHtml))+'</div>'
 }
 const filteredMedia=allMedia.filter(x=>{
   if(filmModeFilter!=='all'&&x.mode!==filmModeFilter)return false;
   if(filmGroupFilter!=='all'&&filmGroupFilter!=='labs'&&mediaMeta(x).groupKey!==filmGroupFilter)return false;
   return true
 });
 const showLabsInAll=filmModeFilter==='all'&&(filmGroupFilter==='all'||filmGroupFilter==='labs');
 const groupOpts=[['all','全部分区'],...sections.map((s,i)=>['ch'+i,'第'+(i+1)+'章']),['dict','词典专题'],...(filmModeFilter==='all'?[['labs','互动实验']]:[])];
 const groupBar='<div class="filmGroupRow" role="group" aria-label="按章节分区筛选">'+
   groupOpts.map(([k,lbl])=>btn('filmGroup:'+k,lbl,'filmChip'+(filmGroupFilter===k?' isCurrent':''),'','aria-pressed="'+(filmGroupFilter===k)+'"')).join('')+
 '</div>';
 const cards=filmBatches([...(filmGroupFilter==='labs'?[]:filteredMedia.map(mediaCardHtml)),...(showLabsInAll?allLabs.map(labCardHtml):[])]);
 const shownCount=(filmGroupFilter==='labs'?0:filteredMedia.length)+(showLabsInAll?allLabs.length:0);
 return title('图解与实验','全站可视化资产总馆：收录 '+animN+' 支原理动图、'+staticN+' 张高清静图与 '+labN+' 个可操作互动实验（均 100% 离线运行，动图点开后手动播放不打扰）。')+
   '<div class="filmFilters">'+modeBar+groupBar+'<div class="indexActions"><p class="filmCountNote">当前展示 '+shownCount+' / '+grandTotal+' 项</p>'+choiceLauncher('group',(groupOpts.find(([k])=>k===filmGroupFilter)||groupOpts[0])[1])+'</div></div>'+
   '<div class="films">'+(cards||'<p class="noSaved">当前筛选条件下暂无条目，请切换其他分类查看。</p>')+'</div>'
}
