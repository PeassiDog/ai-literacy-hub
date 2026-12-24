/* Two-layer full-bleed Knowledge Graph workspace:
   Layer 1: 10-chapter total map (3 clear stages).
   Layer 2: Edge-to-edge full-screen Left Chapter Map (~296px calm rail) +
            Right Centered Editorial Reader (720px unified measure),
            zero modal cages, zero triple header stacking, zero occluded arrows. */

function chapterLocation(fresh=false){
 const c=orbitView?.chapter;
 if(!c)return null;
 return {
   slot:c.slot,
   selectedId:c.selectedId||'',
   full:!!c.full,
   mobileMap:!!c.mobileMap,
   origin:c.origin,
   scroll:fresh?0:c.stage?.querySelector('.clusterScroll')?.scrollTop||0,
   lensScroll:fresh?0:c.stage?.querySelector('.conceptLensBody')?.scrollTop||0
 }
}

function restoreChapter(saved){
 if(!Number.isInteger(saved?.slot)||!chapterPoints[saved.slot]||!orbitView)return;
 openMapSection(saved.slot,true,saved.selectedId||'');
 const c=orbitView.chapter;if(!c)return;
 if(saved.origin&&typeof saved.origin.all==='boolean')c.origin=saved.origin;
 if(saved.full){c.full=true;c.stage.querySelector('.chapterCard')?.classList.add('fullReader')}
 if(saved.mobileMap&&touchDesk.matches)toggleMobileMap(true,true)
 const sc=c.stage.querySelector('.clusterScroll'),ls=c.stage.querySelector('.conceptLensBody');
 if(sc)sc.scrollTop=Math.max(0,Number(saved.scroll)||0);
 if(ls)ls.scrollTop=Math.max(0,Number(saved.lensScroll)||0);
 drawClusterEdges(orbitView)
}

function stopLensFilm(){releaseReadingPoint();pause();silence();playerSight?.disconnect();pauseAllMedia();if(orbitView?.chapter?.stage)releaseMedia(orbitView.chapter.stage)}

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

function renderSplitReader(o,lens=null){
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
 const turn=(dest,dir)=>dest?btn('turnLesson:'+dest.id,icon(dir==='prev'?'back':'go',18),'pageTurn '+dir,dest.a.title,'aria-keyshortcuts="'+(dir==='prev'?'ArrowLeft':'ArrowRight')+'"'):
   '<span class="turnEnd" aria-hidden="true">'+icon(dir==='prev'?'back':'go',18)+'</span>';
 const neighbors='<div class="pageTurns">'+turn(group.nodes[idx-2],'prev')+turn(group.nodes[idx],'next')+'</div>';
 const meta='<i></i>第 '+(c.slot+1)+' 章<span class="lensChapName"> · '+esc(group.label)+'</span> · '+idx+'/'+group.nodes.length+' · <em>'+esc(st)+'</em>';
 const content='<article class="entryPage splitEntry" style="--hue:'+dimensionColor(a)+'" data-page="'+a.id+'">'+entryPage(a,null)+'</article>';
 if(lens){
   // Keep the navigation, keyboard focus and scroller. Only the ends of a
   // chapter change a turn button into a noninteractive end stop.
   const badge=lens.querySelector('.lensMeta'),turns=lens.querySelector('.pageTurns');
   badge.style.cssText=mapInk(dimensionColor(a));badge.innerHTML=meta;
   const updateTurn=(el,node,dir)=>{
     if(!node||el.tagName!=='BUTTON'){el.outerHTML=turn(node,dir);return}
     el.dataset.act='turnLesson:'+node.id;el.title=node.a.title;el.setAttribute('aria-label',node.a.title)
   };
   updateTurn(turns.firstElementChild,group.nodes[idx-2],'prev');
   updateTurn(turns.lastElementChild,group.nodes[idx],'next');
   const pin=lens.querySelector('.lensStar');
   pin.dataset.act='lensStar:'+a.id;
   pin.title=starred?'移出收藏':'收藏本篇';pin.setAttribute('aria-label',pin.title);
   pin.setAttribute('aria-pressed',String(starred));pin.classList.toggle('starred',starred);
   pin.querySelector('svg').toggleAttribute('data-active',starred);
   const scroller=lens.querySelector('.conceptLensBody');
   cancelFx(scroller);scroller.scrollTop=0;scroller.innerHTML=content;
   return
 }
 const top='<div class="lensTop">'+
   '<div class="lensMetaRow">'+
   btn('closeSection',icon('back',15)+'<span>总地图</span>','mobileHomeBtn','返回十章总地图')+
   btn('toggleMobileMap',icon('list',16)+'<span>'+(c.mobileMap?'收起地图':'本章地图')+'</span>','mobileMapBtn','','aria-controls="chapterContents" aria-expanded="'+c.mobileMap+'"')+
   '<span class="lensMeta" style="'+mapInk(dimensionColor(a))+'">'+meta+'</span></div>'+
   '<div class="lensTopBtns">'+neighbors+
   ib('copyLink','copy','复制本页链接','copyBtn',17)+
   ib('lensStar:'+a.id,'mark',starred?'移出收藏':'收藏本篇','lensStar'+(starred?' starred':''),18,starred).replace('<button','<button aria-pressed="'+starred+'"')+
   btn('toggleFullReader',icon(c.full?'back':'expand',15)+'<span>'+fullLabel+'</span>','lensFold fullReadToggle',fullLabel)+
   '</div></div>';
 return top+'<div class="conceptLensBody">'+content+'</div>'
}

function mountSplitPlayer(stage){
 if(stage)trackReadingPosition(stage);
 const player=stage?.querySelector('#player');
 if(player){paint(true);watchVisibility(player)}
 stage?.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
 if(article?.id==='u3j-8'&&stage?.querySelector('.writeGrid'))setupInk();
}

function syncClusterHighlight(o,draw=true){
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
   if(el.getAttribute('aria-pressed')!==String(isSelected))el.setAttribute('aria-pressed',String(isSelected));
   const sub=el.querySelector('.nodeSubRow');
   if(sub){
     const old=sub.dataset.state;
     if(isSelected){
       if(old!=='current')sub.textContent='当前正在看';
       sub.dataset.state='current'
     }else if(rel){
       const prefix=rel[1]==='before'?'← 前置 · ':rel[1]==='next'?'→ 下一步 · ':'⇄ 对比 · ';
       if(sub.textContent!==prefix+rel[4])sub.textContent=prefix+rel[4];
       sub.dataset.state=rel[1]
     }else{
       if(old!=='idle')sub.textContent='';
       sub.dataset.state='idle'
     }
     if(draw&&old&&old!=='current'&&isSelected)settleItem(el.querySelector('.nodeSerial'));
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
 if(draw)drawClusterEdges(o)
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
 const dimensions='0 0 '+w+' '+h;
 if(svg.getAttribute('viewBox')!==dimensions){
   svg.setAttribute('viewBox',dimensions);
   svg.style.width=w+'px';svg.style.height=h+'px'
 }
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
 if(c.connections!==pathsHtml){svg.innerHTML=pathsHtml;c.connections=pathsHtml}
 if(verbs.firstChild)verbs.replaceChildren()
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
   '<aside id="chapterContents" class="clusterRail" aria-label="本章知识地图">'+
   '<div class="railChapHead">'+
   '<div class="railTopRow">'+
   btn('closeSection',icon('back',14)+'<span>返回十章总地图</span>','railBackBtn','返回十章总地图')+
   '<span class="railChapCount">'+esc(group.lane.split('：')[0])+' · '+group.nodes.length+' 篇</span>'+ib('toggleMobileMap','close','收起地图','mapSheetClose',18)+'</div>'+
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
 stage.addEventListener('scroll',e=>{
   if(e.target.classList?.contains('clusterScroll'))saveCamera(o)
 },{capture:true,passive:true});
 stage.addEventListener('click',e=>{
   if(e.target.classList?.contains('stageBody')&&o.chapter?.mobileMap)toggleMobileMap(false)
 })
}

function openMapSection(slot,restoring=false,selectedId=''){
 const groupAt=chapterPoints[slot];
 const targetId=selectedId&&groupAt?.nodes.some(n=>n.id===selectedId)?selectedId:groupAt?.nodes[0]?.id;
 const need=Atlas.lesson(targetId);
 if(!Atlas.contains(need)){
   const el=orbitView?.regionalButtons?.[slot];
   return Atlas.navigate(need,()=>openMapSection(slot,restoring,selectedId),el)
 }
 Atlas.supersede();
 const o=orbitView,group=chapterPoints[slot];if(!o||!group)return;
 if(typeof hideTip==='function')hideTip();
 if(o.peek)retirePaper();
 const first=!o.chapter;
 if(!restoring)push();
 stopLensFilm();
 clearPointer(o);stopFlight(o);finishBounce(o);
 const origin=o.chapter?.origin||{all:o.regions,cam:{...o.cam},scroll:o.viewport.scrollTop||o.host.scrollTop};
 const focus=o.chapter?.focus||document.activeElement;
 const stage=o.chapter?.stage||document.createElement('section');
 stage.className='chapterStage';
 const validSel=(selectedId&&U[selectedId]&&universeByID.get(selectedId)?.group===slot)?selectedId:group.nodes[0].id;
 o.chapter={slot,selectedId:validSel,hoverId:'',full:false,mobileMap:false,stage,origin,focus,resizeObs:o.chapter?.resizeObs||null};
 article=U[validSel];glossary=null;section=article.section;remember('current',article.id);
 o.starHover=validSel;
 stage.innerHTML=buildChapterStageHTML(o);
 if(first){
   wireChapterStage(o,stage);
   if(origin.scroll&&o.wrapper.classList.contains('mobilePanorama'))o.host.scrollTop=0;
   o.host.append(stage);
   o.wrapper.classList.add('groupList','chapterFocus');
   const ro=new ResizeObserver(()=>{if(orbitView===o&&o.chapter?.stage===stage){drawClusterEdges(o);if(stage.querySelector('#player'))paint(true)}});
   ro.observe(stage);
   o.chapter.resizeObs=ro
 }
 if(!o.regions){o.departOverview={...o.cam};o.cam=frameTopic()}
 setRegionMode(o,true);
 syncClusterHighlight(o,false);
 updateHeader();
 mountSplitPlayer(stage);
 // The initial ResizeObserver already measures the rail once layout is done.
 // For chapter changes it keeps its existing size, so measure on demand.
 if(!first)drawClusterEdges(o);
 if(validSel!==group.nodes[0].id){
   const selected=stage.querySelector('.clusterNode.isSelected');
   selected?.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 if(!restoring){
   saveRoute(validSel===group.nodes[0].id);
   const lens=stage.querySelector('.conceptLens');
   revealLesson(lens,1)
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
 const direction=article.order<=U[key].order?1:-1;
 if(pushHistory)push();
 stopLensFilm();
 if(c.mobileMap)toggleMobileMap(false,true,true);
 c.selectedId=key;c.hoverId='';c.mobileMap=false;
 o.starHover=key;
 article=U[key];glossary=null;section=article.section;remember('current',article.id);
 const card=c.stage.querySelector('.chapterCard');
 card?.classList.remove('mobileMapOpen');
 const lens=c.stage.querySelector('.conceptLens');
 renderSplitReader(o,lens);
 mountSplitPlayer(c.stage);
 revealLesson(lens,direction);
 const btnEl=c.stage.querySelector('.clusterNode[data-node="'+key+'"]');
 syncClusterHighlight(o);
 if(!touchDesk.matches&&!c.full&&btnEl){
   const rail=btnEl.closest('.clusterScroll'),box=btnEl.getBoundingClientRect(),clip=rail?.getBoundingClientRect();
   if(clip&&(box.bottom>clip.bottom-4||box.top<clip.top+4)){
     const gap=box.top<clip.top?box.top-clip.top-6:box.bottom-clip.bottom+6;
     rail.scrollBy({top:gap,behavior:!canMove()||Math.abs(gap)>clip.height*.55?'instant':'smooth'})
   }
 }

 updateHeader();
 if(pushHistory)saveRoute();else syncRoute()
}

function toggleFullReader(){
 const c=orbitView?.chapter;if(!c?.stage)return;
 c.full=!c.full;
 const card=c.stage.querySelector('.chapterCard');
 const body=card.querySelector('.conceptLensBody'),entry=body.querySelector('.entryPage');
 const start=canMove()&&entry?entry.getBoundingClientRect().left:null;
 cancelFx(body);card.classList.toggle('fullReader',c.full);
 if(start!=null){
   const dx=start-entry.getBoundingClientRect().left;
   if(Math.abs(dx)>1)tween(body,{transform:'translateX('+dx+'px)'},{transform:'none'},transitions.travel)
 }
 const btnEl=c.stage.querySelector('.fullReadToggle');
 if(btnEl){
   const label=c.full?'显示左侧地图':'全屏阅读';
   btnEl.innerHTML=icon(c.full?'back':'expand',15)+'<span>'+label+'</span>';
   btnEl.setAttribute('aria-label',label);btnEl.title=label;settleItem(btnEl.querySelector('.ico'))
 }
 requestAnimationFrame(()=>{if(orbitView?.chapter!==c)return;drawClusterEdges(orbitView);if(c.stage.querySelector('#player'))paint(true)});
 syncRoute()
}

const touchDesk=matchMedia('(max-width:820px)');
function toggleMobileMap(force,restoring=false,selection=false){
 const o=orbitView,c=o?.chapter;if(!c?.stage)return;
 const next=typeof force==='boolean'?force:!c.mobileMap;
 if(next&&!touchDesk.matches)return;
 if(!next&&!restoring&&history.state?.layer?.name==='chapterContents'){dismissLayer();return}
 if(next&&!restoring&&!c.mobileMap)trackLayer('chapterContents');
 c.mobileMap=next;
 const stage=c.stage,btn=stage.querySelector('.mobileMapBtn'),sheet=stage.querySelector('.clusterRail');
 const card=stage.querySelector('.chapterCard');
 // Choosing a lesson transfers attention directly to its new heading. A
 // dismissed sheet without a selection can instead travel back to its button.
 const leave=!selection&&!next&&touchDesk.matches&&canMove()&&card.classList.contains('mobileMapOpen');
 card.classList.toggle('mapLeaving',leave);
 card.classList.toggle('mobileMapOpen',next);
 sheet.inert=leave;
 if(next)enterSheet(sheet);
 else if(leave)exitSheet(sheet,()=>{sheet.inert=false;card.classList.remove('mapLeaving')});
 else cancelFx(sheet);
 if(btn){
   btn.querySelector('span').textContent=next?'收起地图':'本章地图';
   btn.setAttribute('aria-expanded',String(next));
   if(!restoring)settleItem(btn.querySelector('svg'))
 }
 if(next){
   sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');
   stage.querySelector('.conceptLens').inert=true;
   requestAnimationFrame(()=>{
     if(orbitView?.chapter!==c||!c.mobileMap)return;
     drawClusterEdges(o);
     const chosen=sheet.querySelector('.clusterNode.isSelected');
     chosen?.scrollIntoView({block:'nearest',behavior:'instant'});
     chosen?.focus({preventScroll:true})
   })
 }else{
   sheet.removeAttribute('role');sheet.removeAttribute('aria-modal');
   stage.querySelector('.conceptLens').inert=false;
   if(touchDesk.matches)btn?.focus({preventScroll:true})
 }
}
touchDesk.addEventListener('change',e=>{
 if(!e.matches&&orbitView?.chapter?.mobileMap)toggleMobileMap(false)
});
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
 cancelFx(c.stage.querySelector(".clusterRail"));
 o.chapter=null;o.starHover=null;presentDesk();
 o.wrapper.classList.remove('groupList','chapterFocus');
 c.stage.inert=true;c.stage.style.pointerEvents='none';
 if(quiet){c.stage.remove();return}
 c.stage.remove()
 o.cam=restorePose(o,c.origin.cam);
 setRegionMode(o,true);
 const backList=o.wrapper.classList.contains('mobilePanorama')?o.host:o.viewport;
 backList.scrollTop=c.origin.scroll||0;
 settleItem(o.regionalButtons[c.slot]?.querySelector('.chapterStamp'))

 if(c.focus?.isConnected&&c.focus.offsetWidth)c.focus.focus({preventScroll:true});
 else o.host.focus({preventScroll:true})
}

function enterFromChapter(key){
 const o=orbitView;if(!o?.chapter||!U[key])return;
 openMapSection(universeByID.get(key).group,false,key)
}
