/* A map stop, history entry, bookmark and article share one stable ID. */
const topicsFirst={
 'u3p-1':['u3p-5','u3p-2','u3h-4','u1p-6','x01','u3p-10','u4p-1','u9p-5','u4p-4'],'x01':['u3p-1','u9p-1','x14','u9p-5'],'u3p-2':['x03','x04','u3j-9','u3h-4','u3p-1'],
 'u3p-5':['u3j-8','u3j-11','u3j-13','u3h-1','u3p-1','u3p-6','u3j-7','u3j-15','u3j-4'],'u3p-6':['u3p-5','u3j-8','u3j-1','u3j-7'],'u3j-8':['u3p-5','u3p-6','u3j-9','u3j-15','u3j-11','u3j-13','u9h-6'],
 'u3h-4':['u3h-6','x09','u3h-15','u6p-1','x10','u1p-6'],'u3h-6':['u3h-4','x10','u3h-7','u3h-9'],'u3h-7':['x10','u3h-6','x12','u3h-14'],'u3h-15':['x11','u7j-1','u3h-4','u3h-9'],
 'u3h-1':['u3p-5','u3j-7','u3h-4','u3h-12'],'u6p-1':['u3h-4','u6j-1','u6p-4','u1p-6'],'u7h-5':['u2h-1','u3j-1','u9h-9','u7j-3'],'u7h-6':['u4p-5','u4j-4','u10j-5','u7j-1'],
 'u1p-6':['u3p-1','u6p-1','u1p-1','u1j-6'],'u9h-13':['u3j-9','u9h-9','u3h-17','u9h-14']
};
const mapShortName=a=>a.title;
function clusterChoices(a){
 const node=universeByID.get(a.id);if(node.ordered)return node.ordered;
 const ranked=topicsFirst[a.id]||[],links=a.links.slice();
 const score=k=>{let name=U[k[0]].order,v=ranked.indexOf(k[0]);return v>=0?1000-v:k[3].startsWith('bridge')?75:k[3].startsWith('read')?74:50-Math.min(40,Math.abs(name-a.order))};
 links.sort((l,r)=>score(r)-score(l));return node.ordered=links
}
/* Keep a meaningful unit on the same line when a Chinese title has to wrap. */
let segmenter;
const groupedNames=new Map();
const reservedWords=/^(逐层|逐步|进行|预测|生成|识别|同一|老师|学生|每次|结果|不同|下一个|从而|日常|训练|位置|每个|重复|原来|人工智能素养|生成式人工智能|人工智能|机器学习|深度学习|精确率|准确率|召回率|生成式|语言模型|模型幻觉|无监督学习|置信度|多模态|训练集|验证集|测试集|大模型|神经网络|卷积核|Transformer|中小学|信息茧房|数据集|注意力|过拟合|欠拟合|相似度|语音识别|识别出|计算机|智能体|图形处理器|二分类|交叉核验|深度伪造|正样本|负样本|词元|加权和|误差|权限|不确定性|核对|抽样|提示词|分辨率|标注|嵌入|转写|去噪|非线性|反例|预训练|大语言模型|只需|语料库|会不会|是什么|哪里|可靠性|自动化|信息量|比例|自注意力|影响力|中位数)/;
function grouped(s){
 if(groupedNames.has(s))return groupedNames.get(s);
 if(segmenter===undefined)try{segmenter=new Intl.Segmenter('zh-Hans',{granularity:'word'})}catch{segmenter=null}
 const output=groupText(s);
 if(s.length<=60&&groupedNames.size<1800)groupedNames.set(s,output);
 return output
}
function groupText(s){
 if(!segmenter)return esc(s);
 const out=[];let rest=s,start='',pieces=[];
 while(rest){
   const item=rest.match(reservedWords)?.[0]||segmenter.segment(rest)[Symbol.iterator]().next().value.segment;
   rest=rest.slice(item.length);
   if(/^\s+$/.test(item)){pieces.push({space:true,text:item});continue}
   if(/^[“「《（]$/.test(item)){start+=item;continue}
   if(/^([，。、；：:·？！…）”」》%]+|的|了|着|吗|呢|过|率)$/.test(item)&&pieces.length&&!pieces[pieces.length-1].space){pieces[pieces.length-1].text+=item;continue}
   pieces.push({space:false,text:start+item});start=''
 }
 for(const p of pieces)out.push(p.space?p.text:'<span class="sense">'+esc(p.text)+'</span>');
 return out.join('')+esc(start)
}
function topicHeading(a){
 let s=a.title;
 const breaks={'u3p-2':'识别、预测|与生成','u9p-5':'输入、处理|与输出','u3h-4':'生成式 AI |与大语言模型','u3h-6':'词元|与下一步预测','u3h-1':'神经网络|与深度学习','u6h-1':'复杂提示|的组织','u6h-3':'图文与语音|的选择','u7j-6':'筛选、整合|与引用','u11j-1':'事实、观点|与立场','u1p-6':'生成工具|的使用边界','u1j-1':'人的主导权|与尊严','u4p-1':'身边的|智能工具','u9p-1':'顺序、条件|与循环','u9h-1':'训练集、|验证集|与测试集','u9h-9':'准确率、|精确率|与召回率','u10h-1':'边界、规模|与累积','u12p-1':'从需求|想到用途','u12h-1':'技术路线|选择','x19':'广度优先与|深度优先搜索','x21':'生成式搜索|与逐句核查','x22':'反向搜图|与旧图新用','x24':'AI 写作检测|与误判','x25':'语音克隆|与身份核验','x26':'AI 陪伴与|虚拟亲密关系','x27':'发布 AI 内容|的声明义务','x29':'基准测试|与多维评测'};
 let text=breaks[a.id]||'';
 if(!text&&s.length>5&&s.includes('与'))text=s.replace('与','|与');
 if(text&&text.replaceAll('|','')===s)return text.split('|').map(k=>'<span class="sense">'+esc(k)+'</span>').join('');
 return grouped(s)
}

let orbitView=null,orbitResize=null,travelLog=[],restoringMap=null,atlasBookmark=null;
const hoverGraph=matchMedia('(hover: hover)');
function cameraRecord(o){
 const cam=o.flight?.dest||o.cam;
 const first=!!window.resumeInput;
 const scroll=first?0:o.chapter?.origin?.scroll??(o.viewport.scrollTop||o.host.scrollTop);
 return {id:o.a.id,mode:o.tab,large:o.large,all:o.regions,
   poseVersion:2,cam:{...cam},scroll:first||o.regions?0:o.dock.scrollTop,mapScroll:scroll,travelScroll:first||o.regions?0:o.path.querySelector('.breadWalk')?.scrollLeft,
   depart:o.departOverview?{...o.departOverview}:null,
   undo:o.moves.slice(-48).map(v=>v.old?[v.id,v.old.x,v.old.y]:[v.id]),
   moved:Array.from(o.manual,([id,v])=>[id,v.x,v.y])}
}
function rememberMap(){
 const o=orbitView;
 return !o?atlasBookmark:{...cameraRecord(o),trail:[...o.trail],previousViews:o.previousViews}
}
function restorePositions(o,old){
 o.moves=[];o.manual=new Map();
 if(old?.poseVersion!==2)return;
 const list=value=>Array.isArray(value)?value.filter(row=>Array.isArray(row)&&U[row[0]]):[];
 const valid=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=1&&y>=0&&y<=1;
 for(const [id,x,y]of list(old.moved))if(valid(x,y))o.manual.set(id,{x,y});
 for(const [id,x,y]of list(old.undo).slice(-48))o.moves.push({id,old:valid(x,y)?{x,y}:null})
}
function oldCameras(old,ids){
 return ids.slice(0,-1).map((id,i)=>{
   const state=old?.previousViews?.[i];
   return state?.id===id?state:{id}
 })
}
function mapRewind(slot){
 const o=orbitView;
 if(!o||slot<0||slot>=o.trail.length-1){if(openSurface())dismissLayer();return}
 const id=o.trail[slot],past=o.previousViews[slot],prefix=o.trail.slice(0,slot+1);
 const directRewind=()=>{
   retireLayer();
   travelLog=prefix;article=U[id];section=article.section;remember('current',article.id);
   updatePoint(o,article,{...past,trail:prefix,previousViews:o.previousViews.slice(0,slot)},false);
   syncRoute()
 };
 for(let n=browseHistory.length-1;n>=0;n--){
    const older=browseHistory[n];
    if(older.chapter||older.page!=='explore'||older.key!==id||older.travel?.length!==prefix.length||older.travel.some((k,j)=>k!==prefix[j]))continue;
    const gap=browseHistory.length-n;
    if(historyCursor>=gap&&history.state?.depth===historyCursor){
       const over=history.state?.layer?1:0;
       if(!over)syncRoute();
       goHistory(-gap-over,directRewind);return
    }
    break
 }
 directRewind()
}
function validTrail(raw,id){
 const items=Array.isArray(raw)?raw.filter(k=>typeof k==='string'&&U[k]).slice(-128):[];
 return items[items.length-1]===id?items:[id]
}
function atlasPath(o){
 const list=o.trail,prev=list.length>1?list[list.length-2]:undefined;
 const show=list;
 const crumbs=show.map((id,j)=>{
   const item=U[id];
   return j===show.length-1?'<b aria-current="page">'+esc(mapShortName(item))+'</b>':
     btn('trailAt:'+j,esc(mapShortName(item)),'pathNode','回到'+mapShortName(item))
 }).join(icon('go',13));
 return (browseHistory.length||historyCursor||list.length>1?ib('mapReturn','back','返回上一处','pathBack',19):'')+
    (prev?btn('showTrail',icon('trail',18),'ib pathLog','查看浏览足迹','aria-haspopup="dialog" aria-controls="mapPanel"')+'<div class="breadWalk">'+crumbs+'</div>':'')
}
function nodeRelation(o){
 const prev=o.previous;if(!prev)return '';
 const verb=o.incoming;
 const source=btn('trailAt:'+(o.trail.length-2),esc(mapShortName(prev.a)),'previousTopic','回到'+mapShortName(prev.a));
 if(verb){
   return '<div class="fromTopic"><div><span>来自</span>'+source+'<i></i><strong>'+esc(verb[4])+'</strong></div>'+
    '<p class="threadExplanation">'+grouped(verb[2])+'</p></div>'
 }
 const title='查看推算路径';
 return '<div class="fromTopic indirect"><div><span>来自</span>'+source+'</div>'+btn('showBridge',icon('trail',17)+title+icon('go',15),'showRoute','','aria-description="根据直接关联推算一条最短路径"')+'</div>'
}

function nearbyNames(o){
 const a=o.a;
 if(o.tab==='terms'){
   return '<div class="atlasTermList">'+a.terms.map(key=>btn('term:'+key,'<span>'+esc(W[key].name)+'</span>'+icon('go',14),'anchorWord')).join('')+
     btn('dict',icon('book',16)+'打开词典'+icon('go',15),'allGloss')+'</div>'
 }
 return '<div class="linkedList">'+clusterChoices(a).map(([key,kind,why,edge,label])=>{
   const v=U[key],past=o.previous?.id===key;
   return btn(past?'trailAt:'+(o.trail.length-2):'focusConcept:'+key,
     '<i></i><b>'+esc(v.title)+'</b><small>'+esc(label)+'</small>'+icon(past?'back':'go',15),'adjacentTopic','',
     'style="'+mapInk(dimensionColor(v))+'" aria-description="'+esc(why)+'" data-rel="'+key+'" data-kind="'+kind+'"')
 }).join('')+'</div>'
}
function readingActions(a){
 const anim=hasAnimMedia(a);
 const play=anim&&!lowMotion.matches;
 const label=anim?(play?'查看原理动图':'查看图解与详解'):'阅读图解与详解';
 return btn('read:'+a.id,icon(play?'play':'book',16,!!play)+label,'readFocus','','data-purpose="'+(play?'play':'read')+'"')+
   (anim?btn('read:'+a.id,icon('book',16)+'阅读完整详解','lookInside','','data-purpose="read"'):'')
}
function bookPanel(o){
 const a=o.a,group=o.point.group;
 const tag=btn('mapSection:'+group,'<span>'+shortIndex(group+1)+'</span>'+esc(a.section)+icon('go',14),'topicBadge','','style="'+mapInk(chapterColor(group))+'"');
 const pair='<div class="mapSwitch" role="group" aria-label="继续探索">'+[['linked','关联',a.links.length],['terms','词条',a.terms.length]].map(([key,k,n])=>btn('switchList:'+key,k+' <small>'+n+'</small>','mapOption','','aria-pressed="'+(key===o.tab)+'"')).join('')+
   btn('connections','关联理由'+icon('go',14),'viewRelated','关联理由','aria-haspopup="dialog" aria-controls="mapPanel"'+(o.tab==='linked'?'':' hidden'))+'</div>';
 const toggler=btn('mapCollapse','<b>'+esc(a.title)+'</b><span>'+(o.large?'收起':'关联 '+a.links.length)+'</span>'+icon(o.large?'down':'up',16),
   'sizeDock','','aria-expanded="'+o.large+'"');
 o.dock.innerHTML=toggler+'<div class="topicBody"><div class="dockTop">'+tag+'</div><h1>'+topicHeading(a)+'</h1>'+
   '<div class="shortRead"><p class="define">'+grouped(a.definition)+'</p>'+nodeRelation(o)+'</div>'+
   '<div class="discover">'+readingActions(a)+'</div>'+pair+'<div class="nearEntries">'+nearbyNames(o)+'</div></div>';
 o.path.innerHTML=atlasPath(o);
 o.path.hidden=o.regions||!o.path.firstElementChild||!!o.chapter;
 o.wrapper.classList.toggle('wideDock',o.large);
 o.host.setAttribute('aria-label',a.title+'，'+a.links.length+' 个直接关联，方向键移动，加减号缩放')
}
function allNeighbours(){
 if(orbitView?.peek)retirePaper();
 const a=article,d=$('#mapPanel');
 prepareExclusiveDialog(d);
 trackLayer('links');
 d.innerHTML='<div class="relationTop"><h2>'+esc(a.title)+' · 关联理由</h2>'+ib('closeMap','close','关闭关联')+'</div>'+
  '<div class="relationList">'+clusterChoices(a).map(([k,kind,why,key,tag])=>btn('followLink:'+k,'<div><small>'+esc(tag)+'</small><b>'+esc(U[k].title)+'</b></div><span>'+esc(why)+'</span>'+icon('go',17),'allLink')).join('')+'</div>';
 d.setAttribute('aria-label',a.title+' 的全部关联');if(!d.open)d.showModal();d.scrollTop=0
}
function showTrail(bridge=false){
 const d=$('#mapPanel'),o=orbitView;if(!o)return;
 prepareExclusiveDialog(d);
 const indirect=o.previous&&!o.incoming;
 bridge=!!bridge&&!!indirect;
 trackLayer('trail',{bridge});
 const rows=bridge?o.hops:o.trail;
 const path='<ol class="routeHistory">'+rows.map((id,i)=>{
    const source=i?U[rows[i-1]]:null,current=U[id],edge=source?.links.find(x=>x[0]===id);
    const label=edge?'<small>'+esc(edge[4])+'</small>':source?'<small>跨区跳转</small>':'';
    const count=bridge?(i===0?icon('trail',14):icon('down',15)):shortIndex(i+1);
    const unit='<span class="stepIndex">'+count+'</span><strong>'+esc(current.title)+'</strong>'+label;
    const name=i===rows.length-1?'<div class="readingHere" aria-current="step">'+unit+'</div>':
       btn(bridge?'followLink:'+id:'trailAt:'+i,unit+icon('go',16),'jumpEntry');
    return '<li>'+name+(edge?'<p>'+esc(edge[2])+'</p>':'')+'</li>'
 }).join('')+'</ol>';
 const title=bridge?'推算出的最短路径':'浏览足迹';
 const extra=!indirect?'':btn(bridge?'showTrail':'showBridge',bridge?'浏览足迹':'推算路径','swapTrail');
 d.innerHTML='<div class="relationTop stickyTrail"><h2>'+title+'</h2>'+extra+ib('closeMap','close','关闭路径')+'</div><div class="walkHistory">'+path+'</div>';
 d.setAttribute('aria-label',title);if(!d.open)d.showModal();d.scrollTop=bridge?0:d.scrollHeight;
 d.querySelector('.relationTop .ib')?.focus({preventScroll:true})
}
const shortIndex=n=>String(n).padStart(2,'0');

// A single home destination. Repeated activation (including the second
// click of a double-click) must not insert a duplicate history entry.
function returnOverview(){
 const o=orbitView;
 if(page==='explore'&&o?.regions&&!o.chapter){
   endSearch();
   if(document.body.classList.contains('drawer'))dismissLayer();
   stopFlight(o);finishBounce(o);
   o.cam=frameTopic();o.host.scrollTop=0;o.viewport.scrollTop=0;
   mapTransform(o);
   if(urlKey())syncRoute();
   return
 }
 enterOrbit(article.id,true)
}
function connectOverview(o){
 // One tab stop on the compact index. The chapter list remains in natural order.
 const bar=o.host.querySelector('.routeIndex'),stops=Array.from(bar.children);
 let last=-1,drag=null;
 function highlight(i){
   if(i===last)return;
   if(last>=0){
     o.regionalButtons[last].removeAttribute('data-pointed');
     stops[last].removeAttribute('data-pointed')
   }
   last=i;
   if(i===-1){delete o.wrapper.dataset.highlight;delete bar.dataset.preview;return}
   const item=o.regionalButtons[i];
   item.setAttribute('data-pointed','');stops[i].setAttribute('data-pointed','');
   o.wrapper.dataset.highlight=item.parentElement.dataset.lane;
   const mini=matchMedia('(max-width:939px)').matches;
   bar.style.setProperty('--location',stops[i].style.getPropertyValue(mini?'--u':'--x'));
   bar.style.setProperty('--tip-y',stops[i].style.getPropertyValue(mini?'--v':'--y'));
   bar.dataset.preview=stops[i].getAttribute('aria-label')
 }
 function index(node){
   const item=node?.closest?.('.routeStop,.sectionPoint');
   return item?Number(item.dataset.locus??item.dataset.group):-1
 }
 function direct(e){
   if(drag||e.pointerType==='touch')return;
   const n=index(e.target);
   if(n!==-1)highlight(n)
 }
 const exit=e=>{
   if(drag||index(e.relatedTarget)!==-1)return;
   highlight(index(document.activeElement))
 };
 for(const box of [bar,o.zones]){
   box.addEventListener('pointerover',direct);
   box.addEventListener('focusin',direct);
   box.addEventListener('pointerleave',exit);
   box.addEventListener('focusout',e=>highlight(index(e.relatedTarget)))
 }
 // A tap opens its chapter, a horizontal scrub previews all ten. Leave
 // vertical movement to the browser so the index never traps page scrolling.
 const clearDrag=()=>{drag=null;delete bar.dataset.scrub;highlight(-1)};
 bar.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   const first=index(e.target);if(first<0)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,slot:first};
   if(e.pointerType==='touch')highlight(first)
 });
 bar.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!e.buttons){clearDrag();return}
   if(!drag.rect){
     const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
     if(Math.max(dx,dy)<7)return;
     if(dy>dx){clearDrag();return}
     drag.rect=bar.getBoundingClientRect();
     drag.points=stops.map(stop=>{
       const rect=stop.getBoundingClientRect();
       return [rect.left+rect.width/2,rect.top+rect.height/2]
     });
     try{bar.setPointerCapture(e.pointerId)}catch{clearDrag();return}
     bar.dataset.scrub=''
   }
   let nearest=Infinity,slot=-1;
   for(const [i,[x,y]] of drag.points.entries()){
     const d=(e.clientX-x)**2+(e.clientY-y)**2;
     if(d<nearest){nearest=d;slot=i}
   }
   drag.slot=nearest>10000?-1:slot;
   highlight(drag.slot)
 });
 bar.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const commit=drag.rect&&drag.slot>=0?stops[drag.slot]:null;
   clearDrag();if(commit)commit.click()
 });
 bar.addEventListener('pointercancel',clearDrag);
 // Touch starts with implicit capture on the button. Transferring capture
 // to the scale releases the button and bubbles one lost event through it.
 bar.addEventListener('lostpointercapture',e=>{if(e.target===bar&&drag)clearDrag()});
 bar.addEventListener('pointerleave',()=>{if(drag&&!drag.rect)clearDrag()});
 bar.addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey)return;
   const i=index(event.target),n=stops.length;
   const next={Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n}[event.key];
   if(next===undefined)return;
   event.preventDefault();event.stopPropagation();stops[i].tabIndex=-1;stops[next].tabIndex=0;
   stops[next].focus({preventScroll:true})
 });
 o.stops=stops
}
function renderOrbit(){
 const old=restoringMap?.id===article.id?restoringMap:null;
 restoringMap=null;
 const map=document.getElementById('overview').content.firstElementChild.cloneNode(true);
 const mobile=matchMedia('(max-width:939px),(max-height:569px)').matches;
 map.classList.toggle('mobilePanorama',mobile);
 map.querySelector('.globeRegions').dataset.fit=mobile?'mini':matchMedia('(max-width:1129px)').matches?'small':'full';
 area.replaceChildren(map);mountPaths(map);
 const canvas=$('.galaxyView');
 const o=orbitView={
   host:$('.atlasSky'),wrapper:$('.universe'),dock:$('.topicDock'),path:$('.recordNow'),
   names:$('.starNames'),zones:$('.globeRegions'),regionalButtons:$$('.sectionPoint'),hotInfo:$('.focusHint'),
   viewport:$('.mapViewport'),world:$('.mapWorld'),canvas,gfx:null,
   get hops(){return shortestJourney(this.previous?.id,this.point.id)},pointers:new Map()
 };
 connectOverview(o);
 updatePoint(o,article,old);
 wireMap(o);
 orbitResize=new ResizeObserver(()=>{
   if(orbitView===o&&!o.chapter&&(o.w!==o.viewport.clientWidth||o.h!==o.viewport.clientHeight||o.pixel!==devicePixelRatio))resizeOrbit()
 });
 orbitResize.observe(o.viewport)
}
function leaveOrbit(){
 const o=orbitView;if(!o)return;
 mountPaths(null);
 finishBounce(o);atlasBookmark=rememberMap();
 atlasBookmark.savedChapter=chapterLocation();
 if(o.chapter)retireChapter(o,true);
 stopFlight(o);
 orbitResize?.disconnect();orbitResize=null;
 clearTimeout(o.saveLater);orbitView=null
}
function saveCamera(o){
 clearTimeout(o.saveLater);
 o.saveLater=setTimeout(()=>{
   if(orbitView===o&&!o.flight&&!o.drag&&!o.bounce&&!history.state?.layer)syncRoute()
 },transitions.change)
}
function resizeOrbit(initial=false){
 const o=orbitView;if(!o||!o.host.isConnected)return;
 if(o.chapter)return;
 if(initial===true&&window.resumeInput&&o.regions&&o.cam.k===1&&!o.cam.x&&!o.cam.y){
   // The template already knows the CSS breakpoint. Do not force the browser
   // to lay out every label just to discover the width of an unscaled plane.
   const compact=o.wrapper.classList.contains('mobilePanorama');
   const go=o.host.querySelector('.fitMap span');
   if(go)go.textContent=(compact?'继续看上次：':'继续看：')+o.a.title;
   placeResume(o);
   return
 }
 const n=o.regions?0:Math.ceil(o.a.links.length/2);
 const viewW=o.viewport.clientWidth,viewH=o.viewport.clientHeight;
 const minHeight=o.regions?0:viewW<690?Math.max(268,n*69+12):Math.max(340,n*66+10);
 const fit=(viewW<(o.regions?940:684)||(o.regions&&innerHeight<570))?'mini':viewW<1130?'small':'full';
 o.zones.dataset.fit=fit;
 const mobilePano=o.regions&&fit==='mini';
 const toggleSpan=o.host.querySelector('.fitMap span');
 if(toggleSpan)toggleSpan.textContent=o.regions?(mobilePano?'继续看上次：'+o.a.title:'继续看：'+o.a.title):'十章总地图';
 const shortLocal=!o.regions&&viewH>80&&viewH<minHeight;
 o.wrapper.classList.toggle('mobilePanorama',mobilePano);
 placeResume(o);
 o.wrapper.classList.toggle('shortGraph',shortLocal);
 o.world.style.setProperty('--graph-min-h',shortLocal?minHeight+'px':'100%');
 o.w=viewW;o.h=shortLocal?minHeight:viewH;
 if(o.w<80||o.h<80)return;
 o.pixel=devicePixelRatio;
 o.wrapper.querySelector('.mapUndo').hidden=o.regions||!o.moves.length;
 mapTransform(o);
 if(o.regions){
   if(o.gfx){o.canvas.width=0;o.canvas.height=0;o.gfx=null}
   return
 }
 if(!o.gfx)o.gfx=o.canvas.getContext('2d');
 refreshMapPalette(o);
 const ratio=Math.max(1,Math.min(2.5,o.pixel||1,Math.sqrt(4400000/(o.w*o.h))));
 const width=Math.round(o.w*ratio),height=Math.round(o.h*ratio);
 if(o.canvas.width!==width)o.canvas.width=width;
 if(o.canvas.height!==height)o.canvas.height=height;
 o.gfx.setTransform(width/o.w,0,0,height/o.h,0,0);
 arrangeLocalMap(o);
 if(o.peek)drawPaper(o);
 if(o.hover&&!o.hotInfo.hidden)hintCorner(o,o.hover)
}
function placeResume(o){
 const intro=o.host.querySelector('.guideActions');
 const current=recentVisits[0],last=current?.t==='w'?W[current.id]:U[current?.id];
 const active=!!(last&&o.regions&&!o.chapter);
 const shortcut=intro.querySelector('.resumeRead');
 if(active&&shortcut?.dataset.act!=='continueReading:'+last.id){
   shortcut?.remove();
   const text=(o.wrapper.classList.contains('mobilePanorama')?'继续看上次：':'继续看：')+(last.title||last.name);
   intro.insertAdjacentHTML('afterbegin',btn('continueReading:'+last.id,icon('book',18)+'<span>'+esc(text)+'</span>'+icon('go',16),'resumeRead',text))
 }else if(!active)shortcut?.remove();
 o.wrapper.classList.toggle('inlineResume',active);
 const progress=o.host.querySelector('.coverMeter');
 if(progress){
   progress.hidden=!visitedArticles.size;
   if(visitedArticles.size){
     const text='已看 '+visitedArticles.size+'/'+articles.length;
     if(progress.textContent!==text)progress.textContent=text
   }
 }
}
function setRegionMode(o,regions){
 clearPointer(o);o.regions=o.overviewRequested=!!regions;
 if(!o.regions&&!o.localReady){
   bookPanel(o);mountLocalMap(o);o.localReady=true
 }
 o.wrapper.classList.toggle('regions',o.regions);
 o.names.hidden=o.regions;o.zones.hidden=!o.regions;
 o.dock.hidden=o.regions;
 o.path.hidden=o.regions||!o.path.firstElementChild||!!o.chapter;
 o.wrapper.querySelector('.startGuide').hidden=!o.regions||!!o.chapter;
 const toggle=o.host.querySelector('.fitMap');
 toggle.setAttribute('aria-pressed',String(o.regions));
 toggle.querySelector('span').textContent=o.regions?(o.zones?.dataset?.fit==='mini'?'继续看上次':'继续看：'+o.a.title):'十章总地图';
 if(o.regions){
   o.host.setAttribute('aria-label','概念图谱，可用方向键移动，使用加减号缩放');
   const active=recentVisits[0],last=active?.t==='w'?W[active.id]?.unit:active?.id;
   const currentSlot=o.chapter?.slot??universeByID.get(last)?.group??o.point.group;
   for(const [i,b]of o.regionalButtons.entries()){
     const current=currentSlot===i;
     if(current)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
     const stop=o.stops[i];
     if(current)stop.setAttribute('aria-current','location');else stop.removeAttribute('aria-current');
     stop.tabIndex=current?0:-1;
     b.setAttribute('aria-expanded',String(o.chapter?.slot===i));
     const nodes=chapterPoints[i]?.nodes||[];
     const readCount=typeof visitedArticles!=='undefined'?nodes.filter(n=>visitedArticles.has(n.id)).length:0;
     b.toggleAttribute('data-visited',readCount>0);
     stop.toggleAttribute('data-visited',readCount>0);
     b.style.setProperty('--covered',(100*readCount/nodes.length).toFixed(3)+'%');
     const metaSmall=b.querySelector('.chapterName small');
     if(metaSmall){
       let prog=metaSmall.querySelector('.chapProg');
       if(readCount>0){
         if(!prog){prog=document.createElement('span');prog.className='chapProg';metaSmall.append(prog)}
         prog.textContent='已看 '+readCount+'/'+nodes.length;
       }else if(prog){prog.remove()}
     }
   }
 }else o.host.setAttribute('aria-label',o.a.title+'，'+o.a.links.length+' 个直接关联，方向键移动，加减号缩放');
 resizeOrbit(true)
}
function updatePoint(o,target,previous=null,reset=false){
 if(o.peek)retirePaper();
 if(o.chapter)retireChapter(o,true);
 const focused=o.dock.contains(document.activeElement)||o.path.contains(document.activeElement)||o.names.contains(document.activeElement);
 const changing=!!o.point,hasOrigin=changing&&!previous&&!reset;
 const start=hasOrigin&&!o.regions&&o.sites?.get(target.id)?.box;
 const handoff=start?viewPoint(o,start):null;
 stopFlight(o);finishBounce(o);
 const past=hasOrigin?[...o.previousViews,cameraRecord(o)].slice(-127):null;
 travelLog=validTrail(previous?.trail||travelLog,target.id);
 o.trail=[...travelLog];o.previousViews=past||oldCameras(previous,travelLog);
 o.a=target;o.point=universeByID.get(target.id);
 o.previous=universeByID.get(o.trail.length>1?o.trail[o.trail.length-2]:undefined);o.incoming=o.previous?.edges.get(o.point.id);
 o.tab=previous?.mode==='terms'?'terms':'linked';o.large=!!previous?.large;
 o.departOverview=previous?.poseVersion===2&&previous.depart?restorePose(o,previous.depart):null;
 restorePositions(o,previous);o.hover=null;o.hotInfo.hidden=true;
 const dest=restorePose(o,previous?.poseVersion===2?previous.cam:null);
 o.cam=dest;
 o.localReady=false;
 setRegionMode(o,reset||previous?.all);
 if(changing)updateHeader();
 if(changing||previous?.mapScroll){
   const scroller=o.wrapper.classList.contains('mobilePanorama')?o.host:o.viewport;
   scroller.scrollTop=previous?.mapScroll||0
 }
 if(changing||previous?.scroll)o.dock.scrollTop=previous?.scroll||0;
 const crumbs=o.path.querySelector('.breadWalk');
 if(crumbs)crumbs.scrollLeft=previous?.travelScroll??crumbs.scrollWidth;
 if(focused)o.host.focus({preventScroll:true});
 if(changing&&!reducedMap()){
   if(handoff&&!o.regions){
     o.cam=cameraLimit({x:(.5-handoff.x/o.w)/.86,y:(.5-handoff.y/o.h)/.86,k:.86});
     toCamera(o,dest)
   }else if(!previous){
     o.cam={...dest,k:1.12};toCamera(o,dest)
   }
   if(!o.regions)arrive(o.dock.querySelector('h1'),4)
 }
}
function enterOrbit(key,reset=false,fromChapter=false){
 const target=U[key]||article,inPlace=page==='explore'&&orbitView;
 if(inPlace&&!reset&&!fromChapter&&!inPlace.regions){
   if(inPlace.previous?.id===target.id){mapRewind(inPlace.trail.length-2);return}
   if(inPlace.point.id===target.id){cameraAction('mapHome');return}
 }
 const same=!reset&&inPlace&&inPlace.point.id===target.id&&!fromChapter;
 if(!same)push();
 const old=!inPlace&&!reset&&atlasBookmark?.id===target.id?atlasBookmark:null;
 let pos=null;
 if(reset){
   travelLog=[target.id];
   pos={id:target.id,all:true}
 }else if(inPlace){
   travelLog=[...inPlace.trail,target.id].slice(-128);
   if(target.id===inPlace.point.id){
     travelLog.pop();
     pos={...rememberMap(),all:false,cam:inPlace.departOverview||frameTopic()}
   }
 }else if(old){
   travelLog=validTrail(old.trail,target.id);
   const keepPanorama=!!old.all&&!fromChapter;
   pos={...old,all:keepPanorama,cam:keepPanorama?frameTopic():(old.all?old.depart||frameTopic():old.cam)}
 }else{
   travelLog=[target.id];
   if(atlasBookmark?.id){
     const {trail,previousViews,savedChapter,...last}=atlasBookmark;
     travelLog=[...trail,target.id].slice(-128);
     pos={id:target.id,all:!!atlasBookmark.all&&!fromChapter,trail:travelLog,previousViews:[...previousViews,last].slice(-127)}
   }else if(!fromChapter){
     pos={id:target.id,all:true}
   }
 }
 const restoreChap=old?.savedChapter&&pos?.all&&!fromChapter?old.savedChapter:null;
 article=target;page='explore';glossary=null;section=article.section;railTab='index';remember('current',article.id);
 if(inPlace){
   if(document.body.classList.contains('drawer'))drawer(false);
   endSearch();updatePoint(inPlace,target,pos,reset)
 }else{restoringMap=pos;show();if(restoreChap)restoreChapter(restoreChap)}
 if(same)syncRoute();else saveRoute()
}
function cameraAction(kind,arg){
 const o=orbitView;if(!o)return;
 if(kind==='mapReturn'){
   if(o.chapter){closeChapterStage(o,false);return}
   if(historyCursor||browseHistory.length)back();
   else if(o.trail.length>1)mapRewind(o.trail.length-2);
   return
 }
 if(kind==='mapHome'||kind==='mapOverview'){
   if(o.chapter){closeChapterStage(o,true);return}
   const all=kind==='mapOverview'&&!o.regions;
   if(all)o.departOverview={...(o.flight?.dest||o.cam)};
   const dest=!all&&kind==='mapOverview'&&o.departOverview?restorePose(o,o.departOverview):frameTopic();
   if(o.regions!==all){
     stopFlight(o);finishBounce(o);
     o.cam={...dest,k:dest.k*(all?1.13:.86)};
     setRegionMode(o,all);o.host.scrollTop=0
   }
   toCamera(o,dest);return
 }
 if(kind==='zoomGraph'){
   const c=o.flight?.dest||o.cam;
   toCamera(o,{...c,k:c.k*(+arg>0?1.23:1/1.23)});return
 }
 if(kind==='mapUndo'){
   finishBounce(o);const move=o.moves.pop();if(!move)return;
   releaseNode(o,move);o.host.querySelector('.mapUndo').hidden=!o.moves.length;saveCamera(o);return
 }
 if(kind==='mapCollapse'){
   o.large=!o.large;o.wrapper.classList.toggle('wideDock',o.large);
   const b=o.dock.querySelector('.sizeDock');
   b.querySelector('span').textContent=o.large?'收起':'关联 '+o.a.links.length;
   b.querySelector('svg').outerHTML=icon(o.large?'down':'up',16);
   b.setAttribute('aria-expanded',String(o.large));o.dock.scrollTop=0;
   if(o.large)arrive(o.dock.querySelector('.topicBody'),4);
   saveCamera(o);return
 }
 if(kind==='switchList'){
   if(o.tab===arg)return;
   o.tab=arg;clearPointer(o);
   o.dock.querySelector('.viewRelated').hidden=arg!=='linked';
   const panel=o.dock.querySelector('.nearEntries');
   for(const b of o.dock.querySelectorAll('.mapOption'))b.setAttribute('aria-pressed',String(b.dataset.act==='switchList:'+arg));
   panel.innerHTML=nearbyNames(o);arrive(panel,4);
   if(panel.getBoundingClientRect().top>o.dock.getBoundingClientRect().bottom-120){
     o.dock.scrollTop+=o.dock.querySelector('.mapSwitch').getBoundingClientRect().top-o.dock.getBoundingClientRect().top-12
   }
   saveCamera(o)
 }
}
function clearPointer(o){
 if(o.hover)setMapHover(o,null);
 o.highlight=null;o.pinned=null;o.hotInfo.hidden=true
}
function hintCorner(o,key){
 const {w,h,hotInfo:tip}=o;
 const width=tip.offsetWidth,height=tip.offsetHeight,gap=7;
 const boxes=[];
 for(const site of o.sites.values()){
   const z=viewPoint(o,site.box);
   boxes.push({...mapRect(z.x,z.y,site.w*o.cam.k,site.h*o.cam.k),weight:site.id===key?1e4:site.base?100:5})
 }
 for(const line of o.lines){
   if(!line.labelBox)continue;
   const z=viewPoint(o,line.labelBox);
   boxes.push({...mapRect(z.x,z.y,line.labelBox.w*o.cam.k,line.labelBox.h*o.cam.k),weight:line.key===key?1e4:2})
 }
 const xs=[w/2,width/2+gap,w-width/2-gap,w*.35,w*.65];
 let best=null,score=Infinity;
 for(let i=0;i<=24;i++)for(const x of xs){
   const y=height/2+gap+i*(h-height-2*gap)/24;
   const slot=mapRect(x,y,width,height);if(slot.l<0||slot.r>w)continue;
   let penalty=Math.abs(w/2-x)/w+Math.min(i,24-i)*.25;
   for(const b of boxes){
     if(mapOverlap(slot,b,4))penalty+=b.weight*(1+Math.max(0,Math.min(slot.r,b.r)-Math.max(slot.l,b.l))*Math.max(0,Math.min(slot.b,b.b)-Math.max(slot.t,b.t))/800)
   }
   if(penalty<score){best=slot;score=penalty}
 }
 setMapBox(tip,best||mapRect(w/2,height/2+gap,width,height))
}
function setMapHover(o,key){
 if(o.hover===key||o.peek||o.regions)return;
 const bond=key&&o.point.edges.get(key);
 o.hover=bond?key:null;
 for(const b of o.dock.querySelectorAll('.adjacentTopic'))b.classList.toggle('seenTopic',b.dataset.rel===o.hover);
 for(const site of o.sites.values()){
   site.el.classList.toggle('lit',site.id===o.hover);
   site.tag?.classList.toggle('litVerb',site.id===o.hover)
 }
 const tip=o.hotInfo;
 if(bond){
   tip.innerHTML='<strong>'+esc(U[key].title)+' · '+esc(bond[4])+'</strong>'+esc(bond[2]);
   tip.hidden=false;hintCorner(o,key);arrive(tip,4)
 }else tip.hidden=true;
 paintNetwork(o)
}
