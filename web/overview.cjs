const mapLanes=[...new Set(chapterPoints.map(c=>c.lane))].map(name=>({
 name,chapters:chapterPoints.filter(c=>c.lane===name)
}));
// The prebuilt chrome is shared by the expanded desk and the compact reader.
const mark=/* BRAND_MARK */;
function headerMarkup(){
 const tabs=navItems.map(([route,label,short,key])=>btn(route,icon(key,22)+'<span class="wideName">'+label+'</span><span class="shortName">'+short+'</span>','topLink',label,'aria-pressed="'+(route==="explore")+'"')).join('');
 return '<div class="identity">'+btn('start',mark,'brand','返回十章总地图','aria-description="AI Literacy Hub"')+ib('toggleRail','menu','打开或收起目录','hamb',20)+'</div>'+
 '<div class="lookupDock"><div class="find">'+icon('search',18)+'<input aria-label="搜索知识点或词条" autocomplete="off" enterkeyhint="search" placeholder="搜中英文（如 Token / Harness）或白话提问（/）" type="text" role="combobox" aria-expanded="false" aria-controls="matches">'+ib('clearQ','close','清空搜索','clearQ',16)+ib('dismissQ','back','关闭','dismissQ',18)+'<div hidden id="matches" role="listbox"></div></div></div>'+
 '<nav>'+tabs+'</nav><div class="sidePaths">'+shortcuts()+'</div>'+
 '<div class="readerLedger" role="progressbar" aria-label="已看" aria-valuemin="0" aria-valuemax="'+articles.length+'" aria-valuenow="0"><span>已看</span><strong><b>0</b> / '+articles.length+'</strong><div><i></i></div></div>'+
 '<div class="tools">'+btn('stars',icon('collection',20)+'<span>收藏夹</span><b class="savedTotal" hidden></b>','favorites','收藏夹')+appearance(false)+'</div>'
}
function shortcuts(){
 const direct=[['parents','家长 5 分钟防坑','value'],['hot2026','2026 最火热词','knowledge'],['primary','小学零门槛启蒙','skill'],['labs',labTotal+' 个互动实验','thinking']];
 return '<div class="homeQuickRow" role="group" aria-label="按需直达"><span class="quickRowLabel">按需直达<span class="routeLedger"></span></span>'+
 direct.map(([key,label,tone])=>btn('quickPath:'+key,shortcutMark(key)+'<span>'+label+'</span>'+icon('go',15),'quickPill',label,'style="--tone:var(--'+tone+')"')).join('')+'</div>'
}
// A single flat illustration, baked at build time. Stop geometry drives both
// the path and the live chapter targets. The phone trail doubles back.
const ridge=[[74,228],[133,203],[195,213],[254,231],[312,211],[370,180],[430,172],[490,187],[552,162],[619,113]];
const phoneRidge=[[74,238],[207,226],[339,250],[471,247],[604,219],[604,96],[471,83],[339,104],[207,97],[74,67]];
function trailStroke(points,compact){
 let d='M'+points[0].join(' ');
 for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],[x,y]=points[i],m=(x+u)/2;
   d+=compact&&i===5?'C688 204 682 100 604 96':'C'+m+' '+v+' '+m+' '+y+' '+x+' '+y
 }
 return '<path class="routeUnder" d="'+d+'"/><path class="routeLine" d="'+d+'"/>'
}
function landscape(){
 const spire=(x,y,s=1)=>'<use href="#fir" transform="translate('+x+' '+y+') scale('+s+')"/>';
 const copse=list=>list.map(row=>spire(...row)).join('');
 const stops=chapterPoints.map(({label,slot})=>{
   const [x,y]=ridge[slot],[u,v]=phoneRidge[slot];
   const pos=[x/7,y/3.12,u/7,v/3.12].map((n,i)=>'--'+['x','y','u','v'][i]+':'+n.toFixed(3)+'%').join(';');
   return btn('mapSection:'+slot,'<span>'+shortIndex(slot+1)+'</span>','routeStop','','aria-label="'+esc(label)+'" data-locus="'+slot+'" style="'+pos+'" tabindex="'+(slot?'-1':'0')+'"')
 }).join('');
 const art='<svg class="rangeArt" viewBox="0 0 700 312" preserveAspectRatio="none" aria-hidden="true">'+
 '<defs><clipPath id="hillline"><path d="M0 312Q19 288 31 235C43 187 87 207 113 129L89 2 702-1V313Z"/></clipPath><path id="fir" d="M0 0 -1 -9 -9 -8 -5 -14 -10 -14 -4 -23 -7 -23 -2 -32 -4 -32 0 -45 5 -32 3 -32 8 -23 5 -23 11 -14 6 -14 10 -8 2 -9 2 0Z"/>'+
 '<g id="banner"><path d="M0 0V-52" stroke="var(--evergreen)" stroke-width="3.2" stroke-linecap="round"/><path d="M2-52C14-60 25-44 44-52L34-41 44-31C25-23 17-38 2-30Z" fill="var(--signal)"/></g></defs>'+
 '<g class="horizon">'+
 '<path fill="var(--cloud)" d="M101 106c27 0 29-8 49-9 21-30 46-25 58-12 9-7 25-4 32 7 24-1 30 12 46 14ZM435 69c20-2 22-8 42-8q20-25 49-4c22-17 44-4 51 3l49 9Z"/>'+
 '<path fill="none" stroke="var(--mountain)" stroke-linecap="round" stroke-width="2" d="M255 41q8-2 13 6 4-9 12-10m9 17q6-1 10 5 4-8 11-8m-96 13q6-2 10 4 3-6 8-7"/>'+
 '<path fill="var(--mist)" d="M-12 235 96 166 130 174 192 122 225 128 267 99 301 120 354 80 388 103 435 91 491 129 542 115 603 79 643 90 702 47V312H0Z"/>'+
 '<path fill="var(--summit)" d="M0 233 110 183 166 149 190 155 240 126 267 128 351 56 376 84 429 121 452 114 505 158 567 104 632 72 666 92 706 80V313H0Z"/>'+
 '<path fill="var(--snow)" d="M284 113 351 56 376 84 401 102 369 93 377 106 350 88 339 110 336 94 310 113 315 99Z"/>'+
 '<path fill="var(--face)" d="M351 56 376 84 429 121 451 140 424 135 478 162 394 144 363 106 377 106 350 88Z"/>'+
 '<path fill="var(--mountain)" d="M35 250C148 181 167 198 218 161Q250 139 256 145C300 134 340 172 385 162Q458 156 504 139L539 129Q595 86 623 93L700 65V315H35Z"/>'+
 '<path fill="var(--middle)" d="M0 238C94 184 140 154 177 164S259 201 331 172Q404 144 495 197L629 162 704 149V318H-2Z"/>'+
 '<g fill="var(--mountain)">'+copse([[154,174,.52],[139,174,.7],[180,172,.4],[316,185,.47],[298,186,.83],[316,182,.33],[49,227,.58],[495,172,.95],[514,160,.44],[508,164,.66]])+'</g>'+
 '<path fill="var(--meadow)" d="M-2 231Q66 191 117 187C208 173 236 226 318 179S427 160 474 154C560 150 561 82 634 89Q654 91 705 69V314H-3Z"/>'+
 '<path fill="var(--slope)" d="M-2 264C106 195 124 217 202 219S284 221 329 200Q394 171 463 181C564 199 591 92 708 112V315H-1Z"/>'+
 '<path d="M28 245Q107 181 179 197M155 172Q221 174 249 199M332 190Q395 160 423 169M477 159Q520 154 551 126M534 202Q594 141 669 139" fill="none" stroke="var(--snow)" stroke-width="1.7" stroke-linecap="round" opacity=".62"/>'+
 '<g fill="var(--evergreen)">'+copse([[36,253,1.06],[52,255,.68],[235,199,.68],[245,202,.4],[538,131,.42],[552,129,.88],[567,117,.53],[660,136,1.18],[684,128,1.55],[700,140,.85]])+'</g>'+
 '<path fill="var(--mountain)" d="M-3 315Q99 284 201 259C277 241 277 274 359 230S474 262 560 201Q620 151 705 151V317Z"/>'+
 '<path fill="var(--water)" d="M370 230Q400 208 439 210L454 225C419 231 397 220 376 236S482 243 450 263S381 261 409 277L531 314H399C292 263 381 265 402 257S328 256 351 240Z"/>'+
 '<path fill="var(--evergreen)" d="M-9 300Q105 213 226 273L345 316H0ZM703 188C642 192 622 236 549 247S484 295 464 314H704Z"/>'+
 '<g fill="var(--evergreen)">'+copse([[82,264,.86],[102,268,1.44],[114,264,.65],[162,262,.7],[184,268,1.15],[267,297,1.2],[282,308,1.65],[301,309,.82],[538,260,.9],[566,258,.76],[587,265,1.5],[603,253,1.15],[645,232,1.92],[664,210,1.37],[680,215,.87],[699,208,2.12]])+'</g>'+
 '<g fill="var(--nearest)">'+copse([[7,316,2.31],[32,326,1.21],[129,320,.95],[146,320,1.46],[193,320,.98],[474,320,.73],[500,314,1.07],[527,320,1.5],[603,312,2.5],[631,321,1.73],[674,323,3.1],[703,322,2.6]])+'</g>'+
 '<path fill="var(--nearest)" d="M1 307Q83 289 132 297T311 315H0ZM442 315Q615 277 705 285V314Z"/></g>'+
 '<g class="landscapeRoute"><use href="#banner" x="619" y="110"/>'+trailStroke(ridge,false)+'</g>'+
 '<g class="compactRoute"><use href="#banner" x="74" y="65"/>'+trailStroke(phoneRidge,true)+'</g></svg>';
 return '<div class="courseRange">'+art+'<div class="routeIndex" role="toolbar" aria-label="十章总地图">'+stops+'</div></div>'
}
function shortcutMark(key){return libraryIcon(iconCatalog.shortcuts[key],21,'pathSymbol')}
function stageBadge(i){return libraryIcon(iconCatalog.stages[i],21,'stageBadge')}
function guideCard(){
 const title='中小学人工智能素养<span>知识图谱</span>';
 return '<section class="startGuide"><div class="introPanel"><div class="guideCopy"><h1>'+title+'</h1>'+
   '<p><span class="volume">十章知识地图 · <strong>'+articles.length+'</strong> 篇主题 · <strong>'+words.length+'</strong> 个词条</span><i class="guideBreak"> · </i><span>紧扣国家 2026 素养框架，支持中英文双语直查</span></p></div>'+
   '<div class="guideActions">'+btn('guide:read','从第 1 章开始看'+icon('go',17),'startRead')+'<small class="coverMeter" hidden></small></div>'+landscape()+'</div><div class="phonePaths"></div></section>'
}
function chapterStamp(i){return libraryIcon(iconCatalog.chapters[i],40,'chapterStamp')}
function chapterBands(){
 return mapLanes.map(({name,chapters},lane)=>{
   const cut=name.indexOf('：');
   const head=cut>0?'<h2>'+stageBadge(lane)+'<span>'+esc(name.slice(0,cut))+'</span><b>'+esc(name.slice(cut+1))+'</b></h2>':'<h2>'+esc(name)+'</h2>';
   const buttons=chapters.map(({label,slot,nodes,guide})=>{
     const dimCounts=dimNames.map(dn=>[dn,nodes.filter(n=>K[n.a.cell].dimension_name===dn).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
     const dimension=dimCounts.length===1?dimCounts[0][0]:dimCounts.slice(0,2).map(x=>x[0]).join('·')+(dimCounts.length>2?'等':'');
     const title='<div class="stamp">'+chapterStamp(slot)+'<i class="chapterNo">'+shortIndex(slot+1)+'</i></div><span class="chapterName"><b>'+esc(label)+'</b>'+
       '<span class="chapterSummary">'+esc(guide)+'</span>'+
       '<small><i></i>'+esc(dimension)+'<span>·</span>'+nodes.length+' 篇</small></span>'+icon('go',16);
     return btn('mapSection:'+slot,title,'sectionPoint','','data-group="'+slot+'" style="'+mapInk([inks[2],inks[1],inks[3]][lane])+
       '" aria-description="'+esc(guide)+'" aria-expanded="false"')
   }).join('');
   return '<section class="mapLane" data-lane="'+lane+'" style="--lanes:'+chapters.length+';'+mapInk([inks[2],inks[1],inks[3]][lane])+'">'+head+buttons+'</section>'
 }).join('')
}

function overviewMarkup(){
 const controls='<div class="cameraStrip"><div class="atlasLens">'+
   btn('mapHome',icon('aim',17)+'定位当前节点','locateMap')+
   btn('mapOverview',icon('graph',17)+'<span>继续看：'+esc(articles[0].title)+'</span><b>在图谱中看</b>','fitMap')+
   btn('nearby',icon('layer',16)+'预览图解','nearbyPlate','','aria-pressed="false"')+'</div>'+
   '<div class="atlasLens magnify" role="group" aria-label="缩放与撤销移动">'+
   ib('mapUndo','undo','撤销移动节点','mapUndo',17).replace('<button','<button hidden')+ib('zoomGraph:1','plus','放大图谱','mapPlus',18)+
   ib('zoomGraph:-1','minus','缩小图谱','mapMinus',18)+'</div></div>';
 return '<div class="universe regions"><div class="atlasSky" role="region" tabindex="0">'+guideCard()+
   '<div class="recordNow" hidden></div><div class="mapViewport"><div class="mapWorld">'+
   '<canvas class="galaxyView" aria-hidden="true"></canvas><div class="globeRegions">'+chapterBands()+
   '</div><div class="starNames" hidden></div></div><div class="focusHint" role="status" hidden></div></div>'+
   controls+'</div><aside hidden class="topicDock" aria-label="所选概念"></aside></div>';
}
