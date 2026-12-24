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
   if(DATA.trialNames.includes(w.id))return '<em class="srBadge isLab">互动</em>';
   const gm=mediaFor(null,w);
   if(gm)return gm.mode==='animated'?'<em class="srBadge isAnim">动图</em>':'<em class="srBadge isStatic">静图</em>';
 }else if(!r.word&&r.unit&&U[r.unit]){
   const gm=mediaFor(U[r.unit],null);
   if(gm)return gm.mode==='animated'?'<em class="srBadge isAnim">动图</em>':'<em class="srBadge isStatic">静图</em>';
 }
 return ''
}
let queryOwner=null;
// Keep the very same input during expansion, composition and navigation.
// The visible viewport shrinks when a touch keyboard opens.
function sizeCommand(){
 const h=window.visualViewport?.height;
 if(h)$('#matches').style.setProperty('--view-h',Math.round(h)+'px')
}
function panelOpen(){
 const mast=$('#mast');
 if(mast.classList.contains('inQuery'))return;
 mast.classList.add('inQuery');
 if(matchMedia('(pointer:coarse)').matches){
   sizeCommand();
   window.visualViewport?.addEventListener('resize',sizeCommand)
 }
}
function panelClose(){
 const field=$('.find');
 cancelFx(field);
 $('#mast').classList.remove('inQuery');
 if(!document.body.classList.contains('drawer'))settleItem(field.querySelector('.ico'));
 window.visualViewport?.removeEventListener('resize',sizeCommand)
}

function queueSearch(field){
 if(queryOwner===field)return;
 queryOwner=field;
 Promise.resolve().then(()=>{
   if(field!==queryOwner)return;
   queryOwner=null;
   if(field.isConnected&&!composing)startSearch()
 })
}
function startSearch(){
 // An immediate Enter is an explicit flush; it owns the current text. Ignore
 // the already queued microtask, otherwise it could cancel the chosen route.
 queryOwner=null;
 Atlas.retainSearch();Atlas.supersede();
 const input=$('.find input');
 const q=input.value,rawTrim=q.trim(),list=$('#matches'),opening=list.hidden;
 if(!opening&&list.dataset.query===q){Atlas.stopQuery();return}
 if(!Atlas.contains('index')||rawTrim&&!hasRanking(q)&&!Atlas.contains('language'))return Atlas.query(input,startSearch);
 const results=rawTrim?lookupAll(q):null;
 if(usesTrialData(results?.[0])&&!Atlas.contains('reader'))return Atlas.query(input,startSearch);
 Atlas.stopQuery();
 if(opening)panelOpen();
 if(!opening&&$('#matches').scrollTop)$('#matches').scrollTop=0;
 if(opening&&orbitView&&matchMedia('(max-width:1079px)').matches)orbitView.host.inert=true;
 $('#matches').dataset.query=q;$('#matches').hidden=false;input.setAttribute('aria-expanded','true');$('.find').classList.toggle('typed',!!q);
 found=results||frequent.map(k=>{
   const w=names[k];if(w)return {...w,word:true,en:enTag(w)};
   const a=articles.find(a=>a.title===k);return {unit:a.id,id:a.id,name:k,en:enTag(a),d:a.definition}
 });
 cursor=-1;input.removeAttribute('aria-activedescendant');
 const query=norm(q),needle=rawTrim.toLowerCase();
 const focusText=s=>{
   if(!s)return '';
   const low=String(s).toLowerCase(),ql=needle;
   const i=ql?low.indexOf(ql):-1;
   if(i<0)return esc(s);
   return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+ql.length))+'</mark>'+esc(s.slice(i+ql.length))
 };
 const rowHtml=(r,i)=>{
  const en=r.en||enTag(r.word&&W[r.id]?W[r.id]:(!r.word&&U[r.unit]?U[r.unit]:null));
  const enHtml=en?'<span class="enBadge">'+focusText(en)+'</span>':'';
  const aliasNote=r.matchedAlias?'别名: '+r.matchedAlias:'';
  const enMatched=en&&rawTrim&&en.toLowerCase().includes(needle);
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
 if(opening)Atlas.prepareQuestion();
 if(opening)tween(input.closest('.find'),{transform:'translateY(-5px)'},{transform:'none'},transitions.fast);
 else if(!total||found[0]?.comparison)appear(list.firstElementChild);
}
function endSearch(){
 Atlas.stopQuery();
 queryOwner=null;if(orbitView?.host.inert)orbitView.host.inert=false;
 if(typeof hideTip==='function')hideTip();
 const input=$('.find input'),list=$('#matches');
 if(!input||list.hidden&&!input.value&&document.activeElement!==input)return;
 input.blur();input.value='';$('.find').classList.remove('typed');
 input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
 if(!list.hidden){
   list.hidden=true;panelClose();Atlas.releaseSearch();
   list.replaceChildren();found=[];cursor=-1;startSearch.more=null;
 }
}
function choose(i){
 const r=found[i];if(!r)return;
 const group=Atlas.destination('choose',i);
 if(!Atlas.contains(group))return Atlas.navigate(group,()=>{if(found[i]===r){choose(i);focusReader()}},$('#matches'));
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
