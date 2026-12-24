const stageLabels=['小学','初中','高中'],dimNames=['价值观','知识','技能','思维'];
const sectionShort=['素养框架（2026）','通识教育指南（2025）','生成式使用指南（2025）','“人工智能+教育”行动计划'];
function chooseBar(labels,k,event){
 const label=t=>event==='book'?t.replace(/(.*?)(（20\d\d）|行动计划)$/,'<span>$1</span><span class="bookYear">$2</span>'):t;
 return '<div class="choices">'+labels.map((l,i)=>btn(event+':'+i,label(l),i===k?'selected':'','','aria-pressed="'+(k===i)+'"')).join('')+'</div>'
}
function mapView(){
 let html='<div class="mapMast">'+title('中小学生人工智能素养框架','严格依据教育部《中小学生人工智能素养框架（2026年版）》4 大维度 · 12 项核心指标 · 3 个学段整理。格内短语为本图谱导读索引，点击任意节点可对照国家框架原文与配套图解。')+
   chooseBar(['全景矩阵',...stageLabels],stageLabels.indexOf(filterStage)+1,'level')+'</div>';
 if(!filterStage)return html+meridian();
 return html+'<div class="gradePage">'+dimNames.map((n,i)=>'<section style="--hue:'+inks[i]+'"><h2>'+n+'</h2>'+
  cells.filter(c=>c.dimension_name===n&&c.stage===filterStage).map(c=>{
   const head='<h3>'+esc(c.indicator_name)+btn('ref:'+c.key,icon('book',16)+'原文','plain','查看'+c.stage+' '+c.indicator_name+' 原文')+'</h3>';
   const topics=articles.filter(a=>a.cell===c.key).map(a=>btn('read:'+a.id,'<span class="gradeTitle">'+esc(a.title)+'</span>'+articleScope(a)+icon('go',14),'gradeEntry'));
   return '<div class="classCell" data-cell="'+c.key+'">'+head+'<div class="gradeEntries">'+topics.join('')+'</div></div>'
  }).join('')+'</section>').join('')+'</div>'
}
function publicationLine(k){
 return ['教育部办公厅','教育部基础教育教学指导委员会','教育部基础教育教学指导委员会','教育部、国家发展改革委、工业和信息化部、科技部、国家数据局 · 2026 年 · 教科信〔2026〕1 号'][k]
}
function bookCaption(title){return esc(title).replace(/（20[0-9]{2}年版）/,'<span class="yearPart">$&</span>')}
function sourceText(s){
 const focus=s.id===article.cell?article.framework_phrase:article.id==='u3h-6'&&s.id==='rule89'?'人工审核':'';
 const at=focus?s.quote.indexOf(focus):-1;
 if(at<0)return esc(s.quote);
 return esc(s.quote.slice(0,at))+'<mark class="sourcePhrase">'+esc(focus)+'</mark>'+esc(s.quote.slice(at+focus.length))
}
 function docsView(){
 const b=books[bookIndex];
 function subjects(group){
   const items=list=>'<div class="docLinks">'+list.map(a=>btn('read:'+a.id,a.title,'wordChip')).join('')+'</div>';
   if(!group.length)return '';
   let html=group.length<=12?items(group):sections.map(s=>{
    const list=group.filter(a=>a.section===s);
    return list.length?'<div class="docPart"><span>'+s+'</span>'+items(list)+'</div>':''
   }).join('');
   const title=bookIndex===3?'以此为背景的内容':'相关内容';
   return '<details><summary>'+title+' · '+group.length+' 篇'+icon('down',16)+'</summary>'+html+'</details>'
 }
 let bodyHtml='';
 if(bookIndex===0){
  // 按 4 大素养维度 · 12 项核心要求分行，每行横向并排对照「小学｜初中｜高中」
  const byInd=new Map();
  for(const s of b.sections){
   const indKey=s.id.slice(0,3);
   if(!byInd.has(indKey))byInd.set(indKey,[]);
   byInd.get(indKey).push(s);
  }
  bodyHtml='<div class="fwDocMatrix">'+dimNames.map((dim,di)=>{
   const indKeys=[...byInd.keys()].filter(k=>K[k+'p']&&K[k+'p'].dimension_name===dim);
   const rowsHtml=indKeys.map(indKey=>{
    const list=byInd.get(indKey);
    const meta=K[indKey+'p']||{};
    const num=String(Number(indKey.slice(1))).padStart(2,'0');
    const cols=stageLabels.map((st,si)=>{
     const s=list.find(x=>x.scope===st)||list[si];
     if(!s)return '';
     const group=articles.filter(a=>a.policy.includes(s.id));
     return '<section id="doc-'+s.id+'" class="fwStageCell" data-stage="'+si+'"><div class="fwStageTag"><span class="fwStagePill st'+si+'">'+st+'</span><small>'+esc(s.position||'')+'</small></div><p>'+sourceText(s)+'</p>'+ruleContext(s.id)+subjects(group)+'</section>';
    }).join('');
    return '<div class="fwReqRow"><div class="fwReqHead"><span class="fwReqNum">'+num+'</span><h3>'+esc(meta.indicator_name||list[0].label)+'</h3>'+(meta.meaning?'<span class="fwReqMeaning">'+esc(meta.meaning)+'</span>':'')+'</div><div class="fwReqCols">'+cols+'</div></div>';
   }).join('');
   return '<div class="fwDimBand" style="--hue:'+inks[di]+'"><div class="fwDimLabel"><span>'+dim+'</span><small>'+indKeys.length+' 项要求</small></div>'+rowsHtml+'</div>';
  }).join('')+'</div>';
 }else if(bookIndex===1){
  // 通识教育指南（2025）：认知/技能/思维/价值观合并同类项，横向三列对照「小学｜初中｜高中」，实施保障 4 项收于下方两列
  const goalOrder=[['认知',inks[1]],['技能',inks[2]],['思维',inks[3]],['价值观',inks[0]]];
  const stageGoals=b.sections.filter(s=>stageLabels.includes(s.scope));
  const otherGoals=b.sections.filter(s=>!stageLabels.includes(s.scope));
  const goalRows=goalOrder.map(([label,hue],idx)=>{
   const list=stageGoals.filter(s=>s.label===label);
   if(!list.length)return '';
   const num=String(idx+1).padStart(2,'0');
   const cols=stageLabels.map((st,si)=>{
    const s=list.find(x=>x.scope===st);
    if(!s)return '';
    const group=articles.filter(a=>a.policy.includes(s.id));
    return '<section id="doc-'+s.id+'" class="fwStageCell" data-stage="'+si+'"><div class="fwStageTag"><span class="fwStagePill st'+si+'">'+st+'</span><small>'+esc(s.location)+' · 存档'+esc(s.position||'')+'</small></div><p>'+sourceText(s)+'</p>'+ruleContext(s.id)+subjects(group)+'</section>';
   }).join('');
   return '<div class="fwReqRow" style="--hue:'+hue+'"><div class="fwReqHead"><span class="fwReqNum">'+num+'</span><h3>'+esc(label)+'</h3><span class="fwReqMeaning">按小学、初中、高中三学段递进要求横向对照</span></div><div class="fwReqCols">'+cols+'</div></div>';
  }).join('');
  const implCards=otherGoals.map(s=>{
   const group=articles.filter(a=>a.policy.includes(s.id));
   return '<section id="doc-'+s.id+'" class="fwStageCell"><div class="fwStageTag"><span class="fwStagePill st1">'+esc(s.label)+'</span><small>'+esc(s.location)+' · 存档'+esc(s.position||'')+'</small></div><p>'+sourceText(s)+'</p>'+ruleContext(s.id)+subjects(group)+'</section>';
  }).join('');
  bodyHtml='<div class="fwDocMatrix"><div class="fwDimBand" style="--hue:'+inks[1]+'"><div class="fwDimLabel"><span>学段培养目标</span><small>4 类维度 · 横向对照小学、初中、高中</small></div>'+goalRows+'</div>'+(implCards?'<div class="fwDimBand" style="--hue:'+inks[2]+'"><div class="fwDimLabel"><span>教学实施与保障</span><small>'+otherGoals.length+' 项要求</small></div><div class="fwImplCols">'+implCards+'</div></div>':'')+'</div>';
 }else{
  bodyHtml=b.sections.map((s,i)=>{
   const group=articles.filter(a=>a.policy.includes(s.id));
   const name=s.label;
   return '<section id="doc-'+s.id+'"><h3>'+name+'</h3><p>'+sourceText(s)+'</p><small>'+s.location+(bookIndex===2?'':'　·　'+'存档'+s.position)+'</small>'+ruleContext(s.id)+subjects(group)+'</section>'
  }).join('');
 }
 return sectionHeading('四份国家纲领性文件','以下收录与本图谱直接相关的四份国家文件原文摘录；图解说明、教学示例和延伸知识均在对应页面另行标注。')+'<div class="mapBar">'+btn('return',icon('back',17)+'<span>返回</span>','plain docBack','返回上一处')+chooseBar(sectionShort,bookIndex,'book')+'</div><div class="bookBody'+(bookIndex<=1?' fwDocBody':'')+'"><h2>'+bookCaption(b.title)+'</h2><div class="publicationLine">'+publicationLine(bookIndex)+'<span class="yearPart"> · 原文摘录'+(bookIndex===0?'（按 12 项核心要求横向对照小学、初中、高中）':bookIndex===1?'（按认知、技能、思维、价值观同类合并，横向对照小学、初中、高中）':'')+'</span></div>'+bodyHtml+'</div>'
}
