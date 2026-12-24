// The compiler supplies the stable pinyin order. Records stay in editorial order.
const dictionary=new Map(DATA.spelling.map(([c,ids])=>[c,ids.map(id=>W[id])]));
const letters=[...dictionary.keys()];
const alphabet=()=>letters.map(c=>btn('letter:'+c,c,revealLetter===c?'selected':'','','aria-pressed="'+(revealLetter===c)+'"')).join('');
function dictionaryRail(){
 return '<div class="railGloss"><h3>按拼音找词</h3><div class="letters">'+alphabet()+'</div><p>常用词</p>'+['人工智能','监督学习','神经网络','大语言模型','提示词','算法偏见','模型幻觉'].map(t=>btn('term:'+names[t].id,t+icon('go',15),'dictBtn')).join('')+'</div>'
}
const HOT_2026_IDS=new Set([
 'ai_d2_i03_h_006','ai_d2_i03_h_015','ai_d3_i06_j_006','ai_ext_100','term-x17','term-x18','term-x23','term-x29',
 'ai_new_037','ai_new_044','ai_new_047','ai_new_066','ai_new_072','ai_new_074','ai_new_079','ai_new_102','ai_new_103','ai_new_107','ai_new_113',
 'ai_new_114','ai_new_115','ai_new_116','ai_new_117','ai_new_118','ai_new_119','ai_new_120','ai_new_121',
 'ai_new_122','ai_new_123','ai_new_124','ai_new_125','ai_new_126','ai_new_127','ai_new_128','ai_new_129',
 'ai_new_130','ai_new_131','ai_new_132','ai_new_133','ai_new_134','ai_new_135','ai_new_136','ai_new_137',
 'ai_new_138','ai_new_139','ai_new_140','ai_new_141','ai_new_142','ai_new_143','ai_new_144','ai_new_145',
 'ai_new_146','ai_new_147','ai_new_148','ai_new_149'
]);
function wordMediaFlag(w){
 if(practicalWords.has(w.id))return 'lab';
 const gm=mediaFor(null,w);
 if(gm)return gm.mode==='animated'?'anim':'static';
 return ''
}
const glossaryRows=new Map();
const practicalWords=new Set(DATA.trialNames);
function dictionaryRecord(w){
 let row=glossaryRows.get(w.id);
 if(row)return row;
 const en=enTag(w),brief=plainHoverText(w),mf=wordMediaFlag(w);
 const badge=mf==='anim'?'<em class="dictTag isAnim">动图</em>':mf==='static'?'<em class="dictTag isStatic">静图</em>':mf==='lab'?'<em class="dictTag isLab">互动</em>':'';
 row={w,brief,en,hay:null,html:btn('term:'+w.id,'<span class="dictTermCol"><b>'+esc(w.name)+'</b>'+(en?'<em class="enBadge">'+esc(en)+'</em>':'')+badge+'</span><span>'+esc(brief)+'</span>','dictionaryRow')};
 glossaryRows.set(w.id,row);
 return row
}
function indexWord(record){
 if(record.hay===null){
   const {w,en,brief}=record;
   record.hay=[w.name,en,...(w.a||[]),...(w.spell||[]),brief].join(' ').toLowerCase()+' '+norm(w.name)+' '+norm(en)
 }
 return record.hay
}
// The first key can still search synchronously. Use an idle turn in an
// open dictionary to prepare the same names and spellings, never the DOM.
let dictPrep=false;
function prepareDictionary(){
 dictPrep=false;
 if(page!=='dict'||document.hidden)return;
 for(const record of glossaryRows.values())indexWord(record)
}
function dictMatches(record,qRaw,qNorm,qStem){
 if(!qRaw)return true;
 const hay=indexWord(record);
 return hay.includes(qRaw)||!!(qNorm&&qNorm!==qRaw&&hay.includes(qNorm))||!!(qStem&&qStem!==qNorm&&qStem!==qRaw&&hay.includes(qStem))
}
// Search the data, not the DOM. A new result list starts with a fresh layout
// boundary. Off-screen rows stay indexable by the browser's native Find.
function dictionaryResults(){
 const raw=dictQuery.trim().toLowerCase(),q=norm(raw),stem=enStem(q);
 let html='',total=0;
 for(const [letter,items]of getDictionaryGroups()[dictFilter]||getDictionaryGroups().all){
   if(!raw&&revealLetter&&letter!==revealLetter)continue;
   let rows='',n=0;
   for(const w of items){
     const row=dictionaryRecord(w);
     if(raw&&!dictMatches(row,raw,q,stem))continue;
     rows+=row.html;n++
   }
   if(!n)continue;
   total+=n;
   html+='<section class="dictPart" data-initial="'+letter+'" style="--estimate:'+n+'"><h2 class="alphabet">'+letter+'</h2>'+rows+'</section>'
 }
 return {html,total,note:'当前显示 '+total+' 个词条'+(raw?'（关键词：'+dictQuery.trim()+'）':'')}
}
let queuedFilter=null;
function scheduleDictionary(input){
 dictQuery=input.value;
 if(queuedFilter===input)return;
 queuedFilter=input;
 Promise.resolve().then(()=>{
   if(queuedFilter!==input)return;
   queuedFilter=null;
   if(input.isConnected&&page==='dict'&&!input.matches(':disabled'))filterDictLive()
 })
}
function filterDictLive(){
 if(choiceDialog.hasAttribute('data-retiring'))endFx(choiceDialog);
 const list=area.querySelector('.dictResults');if(!list)return;
 const raw=dictQuery.trim(),key=[dictFilter,revealLetter,raw].join('|');
 if(list._resultKey===key)return;
 const scrolled=area.scrollTop>0;
 // Preserve the primary index and the most recent small result inside this
 // view only. Native Find and Tab never see inactive groups. Drop both on exit.
 const base=dictFilter+'|'+revealLetter+'|';
 if(list.base!==base){list.base=base;list.full=null;list.previous=null}
 const restore=(!raw?list.full:list.previous);
 const reuse=restore?.key===key;
 if(list._resultKey===base||list._total<=72&&list._resultKey.length<108){
   const leaving={key:list._resultKey,tree:list.firstElementChild,total:list._total};
   if(leaving.key===base)list.full=leaving;
   else list.previous=leaving
 }else if(raw)list.previous=null;
 let result;
 if(reuse){
   result={total:restore.total,note:'当前显示 '+restore.total+' 个词条'+(raw?'（关键词：'+raw+'）':'')};
   if(!raw)list.full=null;
   else if(list.previous===restore)list.previous=null;
   list.replaceChildren(restore.tree)
 }else{
   result=dictionaryResults();
   const box=document.createElement('div');box.className='wordBatch';box.innerHTML=result.html;
   if(raw&&result.total<=120)markVisibleMatches(box,raw);
   list.replaceChildren(box)
 }
 const previous=list._total;
 list._total=result.total;list._resultKey=key;
 const count=area.querySelector('.dictCountNote'),empty=area.querySelector('.dictEmptyNote');
 count.textContent=result.note;
 empty.hidden=!!result.total;
 // Keep the results still on each keystroke. Only crossing zero changes context.
 if(previous&&!result.total)arrive(empty,-4,transitions.fast);
 else if(!previous&&result.total)appear(count);
 const tray=area.querySelector('.inlineLetters');
 if(tray.hidden!==!!raw){tray.hidden=!!raw;stampChoice()}
 else if(!raw)stampChoice();
 if(scrolled){
   const first=area.querySelector('.dictSearchBar');
   area.scrollTop=innerWidth<641?Math.min(area.scrollTop,first.offsetTop):0
 }
}
let dictGroups;
function getDictionaryGroups(){
 if(dictGroups)return dictGroups;
 const groups={all:[],media:[],lab:[],hot2026:[]};
 for(const [char,entries]of dictionary){
   groups.all.push([char,entries]);
   for(const [kind,match]of [['media',w=>mediaFor(null,w)],['lab',w=>practicalWords.has(w.id)],['hot2026',w=>HOT_2026_IDS.has(w.id)]]){
     const matches=entries.filter(match);
     if(matches.length)groups[kind].push([char,matches])
   }
 }
 for(const arr of Object.values(groups))arr.total=arr.reduce((sum,[,list])=>sum+list.length,0);
 return dictGroups=groups
}
// Native Find may match text within a button before its off-screen group
// has been laid out. Re-anchor only a selection outside the reading viewport.
document.addEventListener('selectionchange',()=>{
 if(page!=='dict')return;
 const selection=getSelection();
 if(!selection||selection.isCollapsed||selection.anchorNode!==selection.focusNode)return;
 const row=selection.anchorNode?.parentElement?.closest('.dictionaryRow');
 if(!row||!row.isConnected)return;
 const r=row.getBoundingClientRect(),host=area.getBoundingClientRect();
 const head=area.querySelector('.dictSearchBar')?.getBoundingClientRect().bottom||host.top;
 if(r.bottom>head&&r.top<host.bottom)return;
 row.scrollIntoView({block:'center',behavior:'instant'});
 restoreListAnchor({key:row.dataset.act,relative:area.clientHeight*.44,width:area.clientWidth})
});
function bindDictionary(){
 const list=area.querySelector('.dictResults'),field=area.querySelector('.dictFilterInput');
 if(!list||!field)return;
 stampChoice();
 // Selecting a definition to copy should not navigate on mouse-up.
 list.addEventListener('click',event=>{
   if(!event.detail)return;
   const s=getSelection(),row=event.target.closest('.dictionaryRow');
   if(s&&!s.isCollapsed&&row?.contains(s.anchorNode)&&row.contains(s.focusNode))event.stopPropagation()
 });
 list._resultKey=[dictFilter,revealLetter,dictQuery.trim()].join('|');
 list._total=Number(list.dataset.size);
 if(!dictPrep&&window.requestIdleCallback&&!dictQuery&&list._total===words.length&&glossaryRows.values().next().value?.hay===null){
   dictPrep=true;requestIdleCallback(prepareDictionary)
 }
 list.base=dictFilter+'|'+revealLetter+'|';
 if(dictQuery.trim()&&list._total<=120)markVisibleMatches(list,dictQuery.trim());
 const focus=el=>{if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})}};
 // Keep IME commits distinct from confirmation. The search field and adjacent
 // entries share a directional path, without materializing the whole list.
 area.querySelector('.dictContent').addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
   const row=e.target.closest('.dictionaryRow'),k=e.key;
   if(e.target===field){
     if(k==='Escape'&&field.value){
       e.preventDefault();e.stopPropagation();field.value='';scheduleDictionary(field);return
     }
     if(k!=='ArrowDown'&&(k!=='Enter'||!field.value.trim()))return;
     e.preventDefault();e.stopPropagation();
     if(queuedFilter===field){queuedFilter=null;filterDictLive()}
     const first=list.querySelector('.dictionaryRow');
     if(k==='Enter')first?.click();else focus(first)
   }else if(row){
     if(k==='Escape'){e.preventDefault();e.stopPropagation();focus(field);return}
     if(k!=='ArrowDown'&&k!=='ArrowUp')return;
     e.preventDefault();e.stopPropagation();
     const dir=k==='ArrowDown'?1:-1;
     const next=dir>0?row.nextElementSibling:row.previousElementSibling;
     if(next?.matches('.dictionaryRow')){focus(next);return}
     const part=row.parentElement;
     focus(dir>0?part.nextElementSibling?.querySelector('.dictionaryRow'):part.previousElementSibling?.lastElementChild||field)
   }
 });
}
function dictView(){
 const groups=getDictionaryGroups();
 const withMediaN=groups.media.total,withLabN=groups.lab.total,hotN=groups.hot2026.total;
 const filterBar='<div class="choices dictFilterBar" role="group" aria-label="按类型筛选词典">'+
   [['all','全部 ('+words.length+')'],['hot2026','2026 前沿热词 ('+hotN+')'],['media','含原理图 ('+withMediaN+')'],['lab','含互动实验 ('+withLabN+')']].map(([k,lbl])=>
     btn('dictFilter:'+k,lbl,dictFilter===k?'selected':'','','aria-pressed="'+(dictFilter===k)+'"')
   ).join('')+'</div>';
 const hint='页内实时筛词：输入中文、英文（如 Token / Harness / RAG）或拼音';
 const searchBar='<div class="dictSearchBar" data-label="'+hint.split('：')[0]+'">'+icon('search',17)+
   '<input class="dictFilterInput" type="search" value="'+esc(dictQuery)+'" placeholder="'+hint+'" title="'+hint+'" aria-label="页内筛选词典词条">'+
   '</div>';
 const result=dictionaryResults();
 const initials=groups[dictFilter]||groups.all;
 const peak=Math.max(1,...initials.map(pair=>pair[1].length));
 const activeLetters=initials.map(([c,entries])=>btn('letter:'+c,c,revealLetter===c?'selected':'','','aria-pressed="'+(revealLetter===c)+'" style="--density:'+Math.round(100*entries.length/peak)+'%"')).join('');
 return '<div class="dictIndex">'+title('中英双语 AI 词典','收录全部 '+words.length+' 个中小学人工智能常见与 2026 前沿词条。高频英文术语自动中英并排展示，支持页内实时检索、按类型筛选与拼音定位。')+
   filterBar+
   '<div class="letters inlineLetters"'+(dictQuery?' hidden':'')+'>'+activeLetters+'</div>'+
   '</div><div class="dictContent"><div class="dictSearchHead">'+searchBar+'<div class="indexActions"><p class="filmCountNote dictCountNote" role="status">'+result.note+'</p>'+choiceLauncher('letters','按拼音找词')+'</div></div>'+
   '<div class="dictResults" data-size="'+result.total+'"><div class="wordBatch">'+result.html+'</div></div>'+
   '<p class="noSaved dictEmptyNote"'+(result.total?' hidden':'')+'>没有找到匹配的词条，试试换个英文缩写或切换为「全部」。</p></div>'
}

function markVisibleMatches(list,query){
 const needle=query.toLowerCase();
 for(const field of list.querySelectorAll('.dictTermCol b,.dictTermCol .enBadge')){
   const value=field.textContent;
   const start=value.toLowerCase().indexOf(needle);if(start<0)continue;
   const mark=document.createElement('mark');mark.textContent=value.slice(start,start+query.length);
   field.replaceChildren(value.slice(0,start),mark,value.slice(start+query.length))
 }
}
