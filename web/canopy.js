/* The 4×12×3 hierarchy. Each named stop opens its own articles. */
const mapNames=[
 ['自己判断','人来主导','决定与责任'],
 ['共享与节约','公平与能耗','兼顾公平与环境'],
 ['识别与生成','机器怎样学习','生成原理与局限'],
 ['生活里的 AI','工作与交流','行业与公共服务'],
 ['说清目标','拆分任务','设计研究方案'],
 ['提问和修改','调整提问与反馈','结合图文和语音'],
 ['核对事实','甄别与修正','辨别偏见与伪造'],
 ['回顾步骤','对照改进','迁移到新任务'],
 ['顺序与条件','抽象与建模','测试与优化'],
 ['认识系统','追踪各环节','比较长短期影响'],
 ['给出理由','审查证据','权衡风险'],
 ['想象新用途','提出创新设想','引导技术发展']
];
const inks=['value','knowledge','skill','thinking'].map(name=>'var(--'+name+')');
const dimensionColor=a=>inks[Number(K[a.cell].dimension_id.slice(1))-1];
const chapterColors=sections.map(s=>{
 const list=articles.filter(a=>a.section===s).map(dimensionColor);
 const count=ink=>list.filter(c=>c===ink).length;
 return [...inks].sort((a,b)=>count(b)-count(a))[0]
});
const chapterColor=i=>chapterColors[i];
function fineFork(n){
 const paths=Array.from({length:n},(_,i)=>{
   const y=i*100+50;
   return '<path d="M0 '+50*n+' C14 '+50*n+' 12 '+y+' 28 '+y+'" vector-effect="non-scaling-stroke"/>'
 });
 return '<svg class="fork" viewBox="0 0 28 '+100*n+'" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true">'+paths.join('')+'</svg>'
}
function bindMeridian(){
 const braid=area.querySelector('.braid');
 if(!braid)return;
 const paths=Array.from(braid.querySelectorAll('.pathway'));
 braid.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||e.isComposing||e.defaultPrevented)return;
   const target=e.target.closest('button'),row=target?.closest('.pathway');
   if(!row)return;
   let x=Array.prototype.indexOf.call(row.children,target),y=paths.indexOf(row);
   if(e.key==='ArrowLeft')x--;else if(e.key==='ArrowRight')x++;
   else if(e.key==='ArrowDown')y++;else if(e.key==='ArrowUp')y--;
   else if(e.key==='Home')x=0;else if(e.key==='End')x=row.children.length-1;else return;
   e.preventDefault();
   const next=paths[y]?.children[x];if(!next)return;
   next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'})
 })
}
function meridian(){
 const stages=stageLabels.map((s,i)=>btn('level:'+(i+1),s+'阶段'+icon('go',14),'stageHead')).join('');
 const groups=dimNames.map((name,j)=>{
   const rows=cells.filter(c=>c.stage===stageLabels[0]&&c.dimension_name===name);
   const paths=rows.map(a=>{
     const n=Number(a.indicator_id.slice(1))-1;
     const trail=stageLabels.map((stage,k)=>{
       const c=cells.find(c=>c.indicator_id===a.indicator_id&&c.stage===stage);
       const count=articles.filter(a=>a.cell===c.key).length;
       const body='<i class="point p'+k+'"></i><span><small>'+stage+'阶段</small>'+mapNames[n][k]+'</span><em>'+count+' 篇</em>';
       return btn('focusCell:'+c.key,body,'stop','','aria-description="'+esc(stage+' · '+a.indicator_name)+'"')
     }).join('');
     return '<div class="pathway">'+btn('field:'+a.indicator_id,'<span>'+esc(a.indicator_name)+'</span>','branchName')+trail+'</div>'
   }).join('');
   return '<section class="strand" style="--hue:'+inks[j]+'" data-group="'+j+'"><h2 class="dimension">'+name+'</h2>'+fineFork(rows.length)+'<div class="lines">'+paths+'</div></section>'
 }).join('');
 return '<div class="atlasHeadings"><b>素养维度</b><b>12 项核心指标</b>'+stages+'</div><div class="braid">'+groups+'</div>'
}
function showGroup(key,focusKey){
 const list=cells.filter(c=>c.indicator_id===key),base=list[0];
 if(!base)return;
 trackLayer('group',{id:key,focus:focusKey});
 const rows=list.map(c=>{
  const a=articles.filter(x=>x.cell===c.key).sort((a,b)=>Number(a.scope==='教学拓展')-Number(b.scope==='教学拓展')),show=!focusKey||c.key===focusKey;
  return '<details '+(show?'open':'')+'><summary>'+c.stage+' · '+mapNames[Number(key.slice(1))-1][stageLabels.indexOf(c.stage)]+'<small>'+a.length+' 篇</small>'+icon('down',16)+'</summary>'+
   '<p class="stageQuote"><b>框架具体要求：</b>'+esc(c.requirement)+'。</p>'+
   a.map(x=>btn('openArticle:'+x.id,'<span><b>'+x.title+'</b>'+articleScope(x)+'<small>'+x.question+'</small></span>'+icon('go',16),'chooseArticle')).join('')+btn('fromBook:'+c.key,'在国家文件摘录中定位'+icon('go',15),'plain')+'</details>'
 }).join('');
 const dialog=$('#mapPanel');
 prepareExclusiveDialog(dialog);
 dialog.innerHTML='<div class="flyTop"><small>'+base.dimension_name+' · 指标 '+Number(key.slice(1))+'</small>'+ib('closeMap','close','关闭')+'</div><h2>'+base.indicator_name+'</h2><p class="fieldIntro">'+fieldIntro[+key.slice(1)-1]+'</p><p class="officialMeaning"><b>《2026素养框架》内涵界定：</b>'+esc(base.meaning)+'。</p>'+rows;
 dialog.setAttribute('aria-label',base.indicator_name+'，'+(focusKey?K[focusKey].stage:'各学段')+'相关内容');
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
