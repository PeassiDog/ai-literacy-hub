/* Two-layer full-bleed Knowledge Graph workspace:
   Layer 1: 10-chapter total map (3 clear stages).
   Layer 2: Edge-to-edge full-screen Left Chapter Map (~296px calm rail) +
            Right Centered Editorial Reader (720px unified measure),
            zero modal cages, zero triple header stacking, zero occluded arrows. */

function chapterLocation(){
 const c=orbitView?.chapter;
 if(!c)return null;
 return {
   slot:c.slot,
   selectedId:c.selectedId||'',
   full:!!c.full,
   mobileMap:!!c.mobileMap,
   origin:c.origin,
   scroll:c.stage?.querySelector('.clusterScroll')?.scrollTop||0,
   lensScroll:c.stage?.querySelector('.conceptLensBody')?.scrollTop||0
 }
}

function restoreChapter(saved){
 if(!Number.isInteger(saved?.slot)||!chapterPoints[saved.slot]||!orbitView)return;
 openMapSection(saved.slot,true,saved.selectedId||'');
 const c=orbitView.chapter;if(!c)return;
 if(saved.origin&&typeof saved.origin.all==='boolean')c.origin=saved.origin;
 if(saved.full){c.full=true;c.stage.querySelector('.chapterCard')?.classList.add('fullReader')}
 if(saved.mobileMap){c.mobileMap=true;c.stage.querySelector('.chapterCard')?.classList.add('mobileMapOpen')}
 const sc=c.stage.querySelector('.clusterScroll'),ls=c.stage.querySelector('.conceptLensBody');
 if(sc)sc.scrollTop=Math.max(0,Number(saved.scroll)||0);
 if(ls)ls.scrollTop=Math.max(0,Number(saved.lensScroll)||0);
 drawClusterEdges(orbitView)
}

function chapterBands(){
 return mapLanes.map(({name,chapters})=>{
   const cut=name.indexOf('：');
   const head=cut>0?'<h2><span>'+esc(name.slice(0,cut))+'</span>'+esc(name.slice(cut+1))+'</h2>':'<h2>'+esc(name)+'</h2>';
   const buttons=chapters.map(({label,slot,nodes,guide})=>{
     const mark=chapterColor(slot);
     const dimCounts=dimNames.map(dn=>[dn,nodes.filter(n=>K[n.a.cell].dimension_name===dn).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
     const dimension=dimCounts.length===1?dimCounts[0][0]:dimCounts.slice(0,2).map(x=>x[0]).join('·')+(dimCounts.length>2?'等':'');
     const readCount=typeof visitedArticles!=='undefined'?nodes.filter(n=>visitedArticles.has(n.id)).length:0;
     const progTag=readCount>0?'<span class="chapProg">已看 '+readCount+'/'+nodes.length+'</span>':'';
     const title='<i class="chapterNo">'+shortIndex(slot+1)+'</i><span class="chapterName"><b>'+esc(label)+'</b>'+
       '<span class="chapterSummary">'+esc(guide)+'</span>'+
       '<small><i></i>'+esc(dimension)+'<span>·</span>'+nodes.length+' 篇'+progTag+'</small></span>'+icon('go',16);
     return btn('mapSection:'+slot,title,'sectionPoint','','data-group="'+slot+'" style="'+mapInk(mark)+
       '" aria-description="'+esc(guide)+'" aria-expanded="false"')
   }).join('');
   return '<section class="mapLane" style="--lanes:'+chapters.length+';'+mapInk(chapterColor(chapters[0].slot))+'">'+head+buttons+'</section>'
 }).join('')
}

function stopLensFilm(){pause();pauseAllMedia();if(typeof stopNarration==='function')stopNarration()}

function chapterCrossSlots(slot,focusId=''){
 const group=chapterPoints[slot];if(!group)return new Set();
 const set=new Set();
 const nodes=focusId&&U[focusId]?[universeByID.get(focusId)]:group.nodes;
 for(const n of nodes){
   if(!n)continue;
   for(const [tid] of n.a.links){
     const other=universeByID.get(tid);
     if(other&&other.group!==slot)set.add(other.group)
   }
 }
 return set
}

function renderSplitReader(o){
 const c=o?.chapter;if(!c)return '';
 const id=c.selectedId,a=id&&U[id];
 if(!a)return '';
 article=a;glossary=null;section=a.section;
 if(typeof trackVisit==='function')trackVisit(a,null);
 const group=chapterPoints[c.slot];
 const idx=group.nodes.findIndex(n=>n.id===a.id)+1;
 const st=K[a.cell].stage;
 const starred=saved.has(a.id);
 const fullLabel=c.full?'显示左侧地图':'全屏阅读';
 const top='<div class="lensTop">'+
   '<div class="lensMetaRow">'+
   btn('closeSection',icon('back',15)+'<span>总地图</span>','mobileHomeBtn','返回十章总地图')+
   btn('toggleMobileMap',icon('atom',15)+'<span>'+(c.mobileMap?'收起地图':'本章地图')+'</span>','mobileMapBtn')+
   '<span class="lensMeta" style="'+mapInk(dimensionColor(a))+'"><i></i>第 '+(c.slot+1)+' 章<span class="lensChapName"> · '+esc(group.label)+'</span> · '+idx+'/'+group.nodes.length+' · <em>'+esc(st)+'</em></span></div>'+
   '<div class="lensTopBtns">'+
   ib('copyLink','copy','复制本页链接','lensStar',17)+
   ib('lensStar:'+a.id,'mark',starred?'移出收藏':'收藏本篇','lensStar'+(starred?' starred':''),18,starred)+
   btn('toggleFullReader',icon(c.full?'back':'expand',15)+'<span>'+fullLabel+'</span>','lensFold fullReadToggle',fullLabel)+
   '</div></div>';
 return top+'<div class="conceptLensBody"><article class="entryPage splitEntry" style="--hue:'+dimensionColor(a)+'" data-page="'+a.id+'">'+entryPage(a,null)+'</article></div>'
}

function mountSplitPlayer(stage){
 const player=stage?.querySelector('#player');
 if(player){paint(true);watchVisibility(player)}
 stage?.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
 if(article?.id==='u3j-8'&&stage?.querySelector('.writeGrid'))setupInk();
}

function syncClusterHighlight(o){
 const c=o?.chapter;if(!c?.stage)return;
 const focusId=c.selectedId||'';
 const focusNode=focusId?universeByID.get(focusId):null;
 const cards=c.stage.querySelectorAll('.clusterNode');
 cards.forEach(el=>{
   const id=el.dataset.node;
   const isSelected=id===focusId;
   const rel=focusNode?.edges.get(id);
   el.classList.toggle('isSelected',isSelected);
   el.classList.toggle('isNeighbor',!!rel);
   el.setAttribute('aria-pressed',String(isSelected));
   const sub=el.querySelector('.nodeSubRow');
   if(sub){
     if(isSelected){
       sub.textContent='当前正在看';
       sub.dataset.state='current'
     }else if(rel){
       const prefix=rel[1]==='before'?'← 前置 · ':rel[1]==='next'?'→ 下一步 · ':'⇄ 对比 · ';
       sub.textContent=prefix+rel[4];
       sub.dataset.state=rel[1]
     }else{
       sub.textContent='';
       sub.dataset.state='idle'
     }
     if(typeof visitedArticles!=='undefined')el.classList.toggle('isVisited',visitedArticles.has(id));
   }
   if(rel){
     el.title=rel[2]
   }else{
     el.removeAttribute('title')
   }
 });
 const cross=chapterCrossSlots(c.slot,focusId);
 c.stage.querySelectorAll('.stageChapDot').forEach(b=>{
   const s=+b.dataset.slot;
   b.classList.toggle('hasBridge',s!==c.slot&&cross.has(s))
 });
 drawClusterEdges(o)
}

/* Calm zero-occlusion vertical causal rail:
   - Adjacent progression arrows sit cleanly in the vertical gap between nodes.
   - Non-adjacent causal/contrast edges route cleanly in the dedicated right outer gutter (0 card overlap).
   - Non-active jump wires stay whisper-quiet so the reading column remains the undisputed visual focus. */
function drawClusterEdges(o=orbitView){
 const c=o?.chapter;if(!c?.stage)return;
 const canvas=c.stage.querySelector('.clusterCanvas'),svg=c.stage.querySelector('.clusterSvg'),verbs=c.stage.querySelector('.clusterVerbs');
 if(!canvas||!svg||!verbs)return;
 const rect=canvas.getBoundingClientRect();
 const w=Math.round(canvas.scrollWidth||rect.width),h=Math.round(canvas.scrollHeight||rect.height);
 if(w<40||h<40)return;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 svg.style.width=w+'px';svg.style.height=h+'px';
 const group=chapterPoints[c.slot];
 const nodeRects=new Map();
 const nodeIdx=new Map();
 group.nodes.forEach((n,i)=>nodeIdx.set(n.id,i));
 let maxRight=0;
 for(const el of canvas.querySelectorAll('.clusterNode')){
   const r=el.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   const x=r.left-rect.left+canvas.scrollLeft+r.width/2;
   const y=r.top-rect.top+canvas.scrollTop+r.height/2;
   const box=mapRect(x,y,r.width,r.height);
   nodeRects.set(el.dataset.node,box);
   if(box.r>maxRight)maxRight=box.r
 }
 if(nodeRects.size<2){svg.innerHTML='';verbs.innerHTML='';return}
 const focusId=c.selectedId||'';
 const pairs=[];
 const seen=new Set();
 for(const n of group.nodes){
   const boxA=nodeRects.get(n.id);if(!boxA)continue;
   for(const [tid,kind,why,,label] of n.a.links){
     const m=universeByID.get(tid);
     if(!m||m.group!==c.slot)continue;
     const pairKey=n.id<tid?n.id+'|'+tid:tid+'|'+n.id;
     if(seen.has(pairKey))continue;
     const boxB=nodeRects.get(tid);if(!boxB)continue;
     seen.add(pairKey);
     let srcId=n.id,dstId=tid,relKind=kind,relLabel=label;
     if(focusId===tid){
       const rev=m.edges.get(n.id);
       if(rev){srcId=tid;dstId=n.id;relKind=rev[1];relLabel=rev[4]}
     }
     if(relKind==='before'){const tmp=srcId;srcId=dstId;dstId=tmp}
     const sBox=nodeRects.get(srcId),tBox=nodeRects.get(dstId);
     const active=focusId?(srcId===focusId||dstId===focusId):false;
     const span=Math.abs((nodeIdx.get(srcId)??0)-(nodeIdx.get(dstId)??0));
     pairs.push({srcId,dstId,sBox,tBox,kind:relKind,label:relLabel,why,active,span})
   }
 }

 let pathsHtml='';
 const darkTheme=document.documentElement.dataset.theme==='night';
 const seqColor=darkTheme?'#6EA8FE':'#1D56D8';
 const relColor=darkTheme?'#F8B858':'#B45309';
 pairs.sort((a,b)=>Number(a.active)-Number(b.active)||a.span-b.span);
 let gutterLane=0;
 pairs.forEach(e=>{
   const isRel=e.kind==='related';
   const edgeColor=isRel?relColor:seqColor;
   const down=e.tBox.y>=e.sBox.y;

   if(e.span===1&&Math.abs(e.sBox.x-e.tBox.x)<24){
     const alpha=e.active?.96:.36;
     const sw=e.active?2.2:1.45;
     const dash=isRel?' stroke-dasharray="5 3.5"':'';
     const x=r2(e.sBox.l+22);
     const y1=r2(down?e.sBox.b+1:e.sBox.t-1);
     const y2=r2(down?e.tBox.t-5:e.tBox.b+5);
     const d='M'+x+' '+y1+'L'+x+' '+y2;
     pathsHtml+='<path d="'+d+'" fill="none" stroke="'+edgeColor+'" stroke-width="'+sw+'" opacity="'+alpha+'" stroke-linecap="round"'+dash+'/>';
     if(!isRel){
       const deg=down?90:-90,sz=e.active?4.6:3.5;
       pathsHtml+='<polygon points="'+sz+',0 '+(-sz)+','+(sz*.78)+' '+(-sz)+','+(-sz*.78)+'" fill="'+edgeColor+'" opacity="'+alpha+'" transform="translate('+x+' '+y2+') rotate('+deg+')"/>';
     }else{
       pathsHtml+='<circle cx="'+x+'" cy="'+y1+'" r="2.6" fill="'+edgeColor+'" opacity="'+alpha+'"/><circle cx="'+x+'" cy="'+y2+'" r="2.6" fill="'+edgeColor+'" opacity="'+alpha+'"/>';
     }
   }else{
     const laneOffset=10+(gutterLane%4)*8;
     if(e.active)gutterLane++;
     const gx=r2(Math.min(w-6,maxRight+(e.active?laneOffset:10)));
     const alpha=e.active?.95:.08;
     const sw=e.active?2.15:1.1;
     const dash=isRel?' stroke-dasharray="5 3.5"':'';
     const sx=r2(e.sBox.r+2),sy=r2(e.sBox.y+(down?3:-3));
     const tx=r2(e.tBox.r+5),ty=r2(e.tBox.y+(down?-3:3));
     const rCorner=Math.min(8,Math.abs(ty-sy)/2,Math.max(4,gx-sx));
     const dirY=ty>=sy?1:-1;
     const d='M'+sx+' '+sy+'H'+r2(gx-rCorner)+'Q'+gx+' '+sy+' '+gx+' '+r2(sy+dirY*rCorner)+'V'+r2(ty-dirY*rCorner)+'Q'+gx+' '+ty+' '+r2(gx-rCorner)+' '+ty+'H'+tx;
     pathsHtml+='<path d="'+d+'" fill="none" stroke="'+edgeColor+'" stroke-width="'+sw+'" opacity="'+alpha+'" stroke-linecap="round"'+dash+'/>';
     if(e.active){
       if(!isRel){
         const sz=4.7;
         pathsHtml+='<polygon points="'+sz+',0 '+(-sz)+','+(sz*.78)+' '+(-sz)+','+(-sz*.78)+'" fill="'+edgeColor+'" opacity="'+alpha+'" transform="translate('+tx+' '+ty+') rotate(180)"/>';
       }else{
         pathsHtml+='<circle cx="'+sx+'" cy="'+sy+'" r="2.8" fill="'+edgeColor+'" opacity="'+alpha+'"/><circle cx="'+tx+'" cy="'+ty+'" r="2.8" fill="'+edgeColor+'" opacity="'+alpha+'"/>';
       }
     }
   }
 });
 svg.innerHTML=pathsHtml;
 verbs.innerHTML=''
}

function chapterBeginnerTip(slot,extra=''){
 if(slot===1){
   return '<p class="chapTip'+(extra?' '+extra:'')+'" role="note"><b>入门提示</b><span>本章以初中内容为主，低龄读者可先看第 1 章'+
     btn('read:u3p-2','识别、预测与生成','chapTipLink')+
     '和第 5 章'+
     btn('read:u5p-1','说清任务','chapTipLink')+
     '，再回来顺着读。</span></p>'
 }
 if(slot===2){
   return '<p class="chapTip'+(extra?' '+extra:'')+'" role="note"><b>入门提示</b><span>本章为高中进阶内容，初读先抓住'+
     btn('word:ai_d2_i03_p_006','样本','chapTipLink inlineWord')+'、'+
     btn('word:ai_d2_i03_j_004','特征','chapTipLink inlineWord')+'、'+
     btn('word:ai_d2_i03_j_006','模型','chapTipLink inlineWord')+
     '三个词即可顺畅读懂。</span></p>'
 }
 return ''
}

function buildChapterStageHTML(o){
 const c=o.chapter,slot=c.slot,group=chapterPoints[slot];
 const cross=chapterCrossSlots(slot,c.selectedId);
 const dots=chapterPoints.map((ch,i)=>{
   const on=i===slot,bridged=!on&&cross.has(i);
   return btn('mapSection:'+i,shortIndex(i+1),'stageChapDot'+(on?' isCurrent':'')+(bridged?' hasBridge':''),
     '第 '+(i+1)+' 章 '+ch.label+(bridged?'（与当前内容有关联）':''),
     'data-slot="'+i+'" style="'+mapInk(chapterColor(i))+'"'+(on?' aria-current="true"':''))
 }).join('');

 const nodesHtml=group.nodes.map((n,i)=>{
   const t=n.a,st=K[t.cell].stage;
   const gm=mediaFor(t,null);
   const isFilm=gm?gm.mode==='animated':!!t.animation;
   const mediaKind=isFilm?'film':(gm?'static':'plate');
   const mediaTag=isFilm?'<em class="nodeMediaTag" data-media="film">'+icon('play',9,true)+'动图</em>':'';
   const visited=typeof visitedArticles!=='undefined'&&visitedArticles.has(t.id);
   return btn('chapterNode:'+t.id,
     '<span class="nodeMainRow"><span class="nodeSerial">'+shortIndex(i+1)+'</span><b class="nodeTitle">'+esc(t.title)+'</b>'+
     '<span class="nodeMetaTags">'+mediaTag+'<span class="nodeStagePill" data-stage="'+esc(st)+'">'+esc(st)+'</span></span></span>'+
     '<span class="nodeSubRow" data-state="idle"></span>',
     'clusterNode'+(visited?' isVisited':''),'','data-node="'+esc(t.id)+'" data-media="'+mediaKind+'" style="'+mapInk(dimensionColor(t))+'" aria-pressed="'+(c.selectedId===t.id)+'"')
 }).join('');

 const hasConcept=!!(c.selectedId&&U[c.selectedId]);
 return '<div class="chapterCard hasConcept'+(c.full?' fullReader':'')+(c.mobileMap?' mobileMapOpen':'')+'" role="region" aria-label="第 '+(slot+1)+' 章 '+esc(group.label)+'" style="'+mapInk(chapterColor(slot))+'">'+
   '<div class="stageBody">'+
   '<aside class="clusterRail" aria-label="本章知识地图">'+
   '<div class="railChapHead">'+
   '<div class="railTopRow">'+
   btn('closeSection',icon('back',14)+'<span>返回十章总地图</span>','railBackBtn','返回十章总地图')+
   '<span class="railChapCount">'+esc(group.lane.split('：')[0])+' · '+group.nodes.length+' 篇</span></div>'+
   '<div class="railChapTitle"><i class="railChapNo">'+shortIndex(slot+1)+'</i><h2>'+esc(group.label)+'</h2></div>'+
   '<p class="railChapGuide">'+esc(group.guide)+'</p>'+
   chapterBeginnerTip(slot)+
   '<nav class="stageChapters" aria-label="切换章节">'+dots+'</nav>'+
   '</div>'+
   '<div class="clusterScroll"><div class="clusterCanvas">'+
   '<svg class="clusterSvg" aria-hidden="true"></svg>'+
   '<div class="clusterVerbs" aria-hidden="true"></div>'+
   '<div class="clusterGrid">'+nodesHtml+'</div>'+
   '</div></div><p class="clusterLegend"><span><svg class="legendLine seq" viewBox="0 0 28 12" aria-hidden="true"><line x1="2" y1="6" x2="21" y2="6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><polygon points="27,6 19,2 19,10" fill="currentColor"/></svg>蓝实线 · 先后递进</span><span><svg class="legendLine rel" viewBox="0 0 28 12" aria-hidden="true"><line x1="4" y1="6" x2="24" y2="6" stroke="currentColor" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/><circle cx="4" cy="6" r="2.6" fill="currentColor"/><circle cx="24" cy="6" r="2.6" fill="currentColor"/></svg>橙虚线 · 横向对比</span></p>'+
   '</aside>'+
   '<section class="conceptLens" aria-label="知识点详解">'+
   (hasConcept?renderSplitReader(o):'')+'</section>'+
   '</div></div>'
}

function wireChapterStage(o,stage){
 stage.querySelector('.clusterScroll')?.addEventListener('scroll',()=>saveCamera(o),{passive:true});
}

function openMapSection(slot,restoring=false,selectedId=''){
 const o=orbitView,group=chapterPoints[slot];if(!o||!group)return;
 if(typeof hideTip==='function')hideTip();
 if(o.peek)retirePaper();
 const first=!o.chapter;
 if(!restoring)push();
 stopLensFilm();
 clearPointer(o);stopFlight(o);finishBounce(o);
 const origin=o.chapter?.origin||{all:o.regions,cam:{...o.cam},guide:o.guide};
 const focus=o.chapter?.focus||document.activeElement;
 const stage=o.chapter?.stage||document.createElement('section');
 stage.className='chapterStage';
 const validSel=(selectedId&&U[selectedId]&&universeByID.get(selectedId)?.group===slot)?selectedId:group.nodes[0].id;
 o.chapter={slot,selectedId:validSel,hoverId:'',full:false,mobileMap:false,stage,origin,focus,resizeObs:o.chapter?.resizeObs||null};
 article=U[validSel];glossary=null;section=article.section;remember('current',article.id);
 o.guide=false;
 o.starHover=validSel;
 stage.innerHTML=buildChapterStageHTML(o);
 if(first){
   wireChapterStage(o,stage);
   o.host.append(stage);
   o.wrapper.classList.add('groupList','chapterFocus');
   const ro=new ResizeObserver(()=>{if(orbitView===o&&o.chapter?.stage===stage){drawClusterEdges(o);if(stage.querySelector('#player'))paint(true)}});
   ro.observe(stage);
   o.chapter.resizeObs=ro
 }
 if(!o.regions){o.departOverview={...o.cam};o.cam=frameTopic()}
 setRegionMode(o,true);
 syncClusterHighlight(o);
 mountSplitPlayer(stage);
 updateHeader();
 const selBtn=stage.querySelector('.clusterNode[data-node="'+validSel+'"]');
 selBtn?.scrollIntoView({block:'nearest',behavior:'instant'});
 stage.querySelector('.stageChapDot.isCurrent')?.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'});
 if(!restoring){
   saveRoute();
   const lens=stage.querySelector('.conceptLens');
   if(lens&&!lowMotion.matches)arrive(lens,4,transitions.change)
 }
}

function selectChapterConcept(o=orbitView,key='',pushHistory=true){
 const c=o?.chapter;if(!c||!key||!U[key])return;
 if(typeof hideTip==='function')hideTip();
 const targetNode=universeByID.get(key);
 if(targetNode&&targetNode.group!==c.slot){
   openMapSection(targetNode.group,false,key);return
 }
 if(c.selectedId===key){
   if(c.mobileMap)toggleMobileMap(false);
   return
 }
 if(pushHistory)push();
 stopLensFilm();
 c.selectedId=key;c.hoverId='';c.mobileMap=false;
 o.starHover=key;
 article=U[key];glossary=null;section=article.section;remember('current',article.id);
 const card=c.stage.querySelector('.chapterCard');
 card?.classList.remove('mobileMapOpen');
 const lens=c.stage.querySelector('.conceptLens');
 lens.innerHTML=renderSplitReader(o);
 const body=lens.querySelector('.conceptLensBody');
 if(body)body.scrollTop=0;
 mountSplitPlayer(c.stage);
 arrive(lens,4,transitions.change);
 const btnEl=c.stage.querySelector('.clusterNode[data-node="'+key+'"]');
 btnEl?.scrollIntoView({block:'nearest',behavior:lowMotion.matches?'instant':'smooth'});
 syncClusterHighlight(o);
 paintChapters(o);
 updateHeader();
 if(pushHistory)saveRoute();else syncRoute()
}

function toggleFullReader(){
 const c=orbitView?.chapter;if(!c?.stage)return;
 c.full=!c.full;
 const card=c.stage.querySelector('.chapterCard');
 card?.classList.toggle('fullReader',c.full);
 const btnEl=c.stage.querySelector('.fullReadToggle');
 if(btnEl){
   const label=c.full?'显示左侧地图':'全屏阅读';
   btnEl.innerHTML=icon(c.full?'back':'expand',15)+'<span>'+label+'</span>';
   btnEl.setAttribute('aria-label',label);btnEl.title=label
 }
 setTimeout(()=>{drawClusterEdges(orbitView);if(c.stage.querySelector('#player'))paint(true)},180);
 syncRoute()
}

function toggleMobileMap(force){
 const c=orbitView?.chapter;if(!c?.stage)return;
 c.mobileMap=typeof force==='boolean'?force:!c.mobileMap;
 c.stage.querySelector('.chapterCard')?.classList.toggle('mobileMapOpen',c.mobileMap);
 const b=c.stage.querySelector('.mobileMapBtn span');
 if(b)b.textContent=c.mobileMap?'收起地图':'本章地图';
 if(c.mobileMap)setTimeout(()=>drawClusterEdges(orbitView),60)
}

function toggleLensStar(id){
 if(!U[id])return;
 star(id);
 const b=orbitView?.chapter?.stage?.querySelector('.lensStar');
 if(b){
   const on=saved.has(id);
   b.classList.toggle('starred',on);
   b.setAttribute('aria-pressed',String(on));
   b.setAttribute('aria-label',on?'移出收藏':'收藏本篇');
   b.title=b.getAttribute('aria-label');
   b.innerHTML=icon('mark',18,on);
   settleItem(b.firstElementChild)
 }
}

function closeChapterStage(o=orbitView,toPanorama=true){
 const c=o?.chapter;if(!c)return;
 if(c.full&&!toPanorama){toggleFullReader();return}
 const top=browseHistory[browseHistory.length-1];
 if(top?.page==='explore'&&!top.chapter){back();return}
 push();
 retireChapter(o,false);
 saveRoute()
}

function retireChapter(o,quiet=false){
 const c=o?.chapter;if(!c)return;
 if(typeof hideTip==='function')hideTip();
 stopLensFilm();
 c.resizeObs?.disconnect();
 o.chapter=null;o.starHover=null;
 o.wrapper.classList.remove('groupList','chapterFocus');
 c.stage.inert=true;c.stage.style.pointerEvents='none';
 if(quiet){c.stage.remove();return}
 tween(c.stage,{opacity:1},{opacity:0},transitions.fast,()=>c.stage.remove());
 o.cam=restorePose(o,c.origin.cam);o.guide=!!c.origin.guide;
 setRegionMode(o,true);
 paintChapters(o);
 if(c.focus?.isConnected&&c.focus.offsetWidth)c.focus.focus({preventScroll:true});
 else o.host.focus({preventScroll:true})
}

function enterFromChapter(key){
 const o=orbitView;if(!o?.chapter||!U[key])return;
 openMapSection(universeByID.get(key).group,false,key)
}
