// Preserve prices, fractions and measured quantities without changing their text.
const inlineFigure=/(?:第 *)?[−-]?[0-9]+(?:[,，][0-9]{3})*(?:\.[0-9]+)?(?: *[/÷×] *[0-9]+(?:\.[0-9]+)?)?(?:%| *(?:个百分点|千瓦时|千瓦|小时|分钟|厘米|毫米|千米|毫秒|赫兹|秒|个|次|轮|份|张|幅|段|篇|项|条|章|步|种|页|组|格|题|倍|年|度|分))?/g;
function splitChineseProse(text){
 const raw=String(text||'').trim();
 if(!raw)return [];
 const manual=raw.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 const out=[];
 for(const para of manual){
   if(para.length<=130){out.push(para);continue}
   const sents=para.match(/[^。！？]+[。！？]+|[^。！？]+$/g)||[para];
   if(sents.length<2){out.push(para);continue}
   const mid=para.length/2;
   let acc=0,bestIdx=1,bestDiff=Infinity;
   for(let i=0;i<sents.length-1;i++){
     acc+=sents[i].length;
     const diff=Math.abs(acc-mid);
     if(diff<bestDiff){bestDiff=diff;bestIdx=i+1}
   }
   const first=sents.slice(0,bestIdx).join('').trim();
   const second=sents.slice(bestIdx).join('').trim();
   if(first.length>=32&&second.length>=32){out.push(first,second)}
   else out.push(para);
 }
 return out
}
function renderProse(text,a=null,maxHits=4,skipName='',skipId=''){
 return splitChineseProse(text).map(p=>'<p class="cnProse">'+(a?linkTerms(p,a,maxHits,skipName,skipId):readingText(p))+'</p>').join('')
}
function readingText(s){
 return esc(s).replace(inlineFigure,t=>t.trim().length>1&&t.length<17?'<span class="readingUnit">'+t+'</span>':t)
}
const termAliasMap={
 '向量':'向量表示','GPU':'图形处理器','RLHF':'基于人类反馈的强化学习','LoRA':'低秩微调',
 'BPE':'字节对编码','MCP':'模型上下文协议','A2A':'智能体间通信协议','API':'应用程序编程接口',
 'RAG':'检索增强生成','OCR':'光学字符识别','ReLU':'修正线性单元','Dropout':'随机失活',
 'PR 曲线':'精确率与召回率曲线','ROC 曲线':'受试者工作特征曲线','RSI':'递归自我改进','AI slop':'AI 低质内容',
 '生成式 AI':'生成式人工智能','生成式AI':'生成式人工智能',
 '语音转文字':'语音识别','偏置':'偏置项'
};
const falseTermMask=/进校准入|学校准入|全部分类|小程序|立刻定位|微调参数|不回归|回归真实|回归日常|回归测试|平稳回归|回归原位|回归指|标签页|时间标签|贴标签|负面标签|习惯标签|主题标签|兴趣标签|关节点|日期节点|关键节点|展示模型|立体模型|衔接频率|使用频率|逆文档频率|逐轮微调|门槛这一项参数|路径权重|记录的样本|球场样本|社团样本|数据库|让机器学习规律/g;
const genericShortTerms=new Set(['模型','数据','预测','算法','输入','输出','任务','问题','样本','特征','系统']);
function linkTerms(s,a,maxHits=4,skipName='',skipId=''){
 const incidental=new Set(['顺序','处理','设备','使用者','工具选择','提问','技术变化','循环','验收条件','暂缓判断','过程记录','测试','训练','类别','程序','定位']);
 const ownTerms=new Set(a?.terms||[]);
 const skipTitle=skipName||(a&&a.title)||'';
 const text=String(s||'');
 const masked=new Uint8Array(text.length);
 const maskMatches=re=>{
   re.lastIndex=0;let m;
   while((m=re.exec(text))!==null){for(let k=m.index;k<m.index+m[0].length;k++)masked[k]=1}
 };
 maskMatches(falseTermMask);
 if(skipTitle&&skipTitle.length>=2){
   let idx=text.indexOf(skipTitle);
   while(idx>=0){for(let k=idx;k<idx+skipTitle.length;k++)masked[k]=1;idx=text.indexOf(skipTitle,idx+skipTitle.length)}
 }
 const entries=[];
 for(const w of words){
   if(w.id===skipId||w.name===skipTitle||w.name===(a&&a.title))continue;
   if(incidental.has(w.name)&&!ownTerms.has(w.id))continue;
   if(w.name.length>=2&&text.includes(w.name))entries.push({key:w.name,w});
 }
 for(const [ak,targetName] of Object.entries(termAliasMap)){
   const w=names[targetName];
   if(w&&w.id!==skipId&&w.name!==skipTitle&&w.name!==(a&&a.title)&&text.includes(ak))entries.push({key:ak,w});
 }
 entries.sort((x,y)=>y.key.length-x.key.length);
 if(!entries.length)return readingText(text);
 const isAscii=ch=>/[A-Za-z0-9]/.test(ch||'');
 const candidates=[];
 const seenIds=new Set();
 let pos=0;
 while(pos<text.length){
   let hit=null;
   if(!masked[pos]){
     hit=entries.find(e=>{
       if(seenIds.has(e.w.id)||!text.startsWith(e.key,pos))return false;
       for(let k=pos;k<pos+e.key.length;k++)if(masked[k])return false;
       if(isAscii(e.key[0])&&(isAscii(text[pos-1])||isAscii(text[pos+e.key.length])))return false;
       return true;
     });
   }
   if(hit){
     seenIds.add(hit.w.id);
     const priority=(ownTerms.has(hit.w.id)?100:0)+hit.key.length*10-(genericShortTerms.has(hit.w.name)?50:0);
     candidates.push({pos,key:hit.key,w:hit.w,priority});
     pos+=hit.key.length
   }else pos++
 }
 if(!candidates.length)return readingText(text);
 const chosen=candidates.length>maxHits
   ?[...candidates].sort((x,y)=>y.priority-x.priority||x.pos-y.pos).slice(0,maxHits).sort((x,y)=>x.pos-y.pos)
   :candidates;
 let out='',run=0;
 for(const c of chosen){
   out+=readingText(text.slice(run,c.pos));
   let end=c.pos+c.key.length,tail='';
   while(end<text.length&&/[，。、；：！？）》】”’]/.test(text[end])){tail+=text[end];end++}
   const linkBtn=btn('word:'+c.w.id,esc(c.key),'inlineWord','','aria-expanded="false"');
   out+=tail?'<span class="keepPunct">'+linkBtn+esc(tail)+'</span>':linkBtn;
   run=end
 }
 return out+readingText(text.slice(run))
}
function termList(a,skipId=''){
 const list=a.terms.map(id=>W[id]).filter(w=>w&&w.name!==a.title&&w.id!==skipId);
 const item=w=>btn('word:'+w.id,esc(w.name),'wordChip','','aria-expanded="false"');
 const tail=list.length>5?list.slice(4):[],lead=tail.length?list.slice(0,4):list;
 const more=tail.length?'<div class="extraTerms" hidden>'+tail.map(item).join('')+'</div>'+btn('wordMore','另 '+tail.length+' 个词'+icon('down',14),'expandWords','','aria-expanded="false" data-count="'+tail.length+'"'):'';
 return {count:list.length,html:(list.length?'<div class="chips"><small>词义</small>'+lead.map(item).join('')+more+'</div>':'')+'<div class="quick" hidden></div>'}
}
function toggleTerms(b){
 const tail=b.previousElementSibling;
 tail.hidden=!tail.hidden;
 b.innerHTML=(tail.hidden?'另 '+b.dataset.count+' 个词':'收起')+icon('down',14);
 b.setAttribute('aria-expanded',String(!tail.hidden));
 if(tail.hidden&&tail.contains($('.quick')?.anchor))closeWord();
 if(!tail.hidden)tail.querySelectorAll('button').forEach(el=>arrive(el,4))
}
function closeWord(){
 const q=$('.quick');if(!q||q.hidden||q.inert)return;
 const anchor=q.anchor;anchor?.setAttribute('aria-expanded','false');
 if(q.contains(document.activeElement))anchor?.focus({preventScroll:true});
 q.inert=true;q.anchor=null;q.setAttribute('aria-hidden','true');
 fastHide(q,()=>{q.hidden=true})
}
function revealWord(k,b){
 const w=W[k],q=$('.quick');if(!w||!q)return;
 const open=!q.hidden&&q.anchor===b;
 if(open){closeWord();return}
 q.anchor?.setAttribute('aria-expanded','false');
 const host=b.closest('p,.chips,li');if(host)host.after(q);
 q.inert=false;q.hidden=false;q.removeAttribute('aria-hidden');q.dataset.id=k;q.anchor=b;b.setAttribute('aria-expanded','true');
 q.innerHTML='<span><strong>'+esc(w.name)+'</strong>'+esc(w.d)+(w.illustration?'<small>'+esc(w.illustration)+'</small>':'')+'</span>'+(glossary?.id!==w.id?btn('term:'+w.id,(wordHasDiagram(w)?'看图解':'看词条')+icon('go',14),'plain'):'')+ib('foldWord','close','收起释义');
 arrive(q,-4);
 q.scrollIntoView({block:'nearest'})
}
function related(a,skipId=''){
 const links=clusterChoices(a);
 const same=links.filter(r=>U[r[0]].section===a.section);
 const cross=links.filter(r=>U[r[0]].section!==a.section);
 const linkRow=(r,showChap)=>{
   const target=U[r[0]],st=K[target.cell].stage,chIdx=sections.indexOf(target.section)+1;
   const tag=showChap?'<em class="relChapTag">第 '+chIdx+' 章 · '+st+'</em>':'';
   return btn('openNode:'+r[0],'<div class="pairMeta"><small>'+esc(r[4])+'</small><b>'+esc(target.title)+'</b>'+tag+'</div><span>'+esc(r[2])+'</span>'+icon('go',15),'pathLink')
 };
 const termsPack=termList(a,skipId);
 if(!cross.length&&!same.length&&!termsPack.count)return '<div class="quick" hidden></div>';
 const crossBody=cross.length?'<div class="foldSubGroup"><h3>跨章延伸（点击切换章节与位置）</h3>'+cross.map(r=>linkRow(r,true)).join('')+'</div>':'';
 const sameBody=same.length?'<div class="foldSubGroup"><h3>本章相关节点</h3>'+same.map(r=>linkRow(r,false)).join('')+'</div>':'';
 return '<details class="foldPanel crossFold"><summary>'+icon('atom',17)+'跨章延伸与相关词条<span>'+cross.length+' 条跨章 · '+termsPack.count+' 个词条</span>'+icon('down',16)+'</summary><div class="foldBody">'+crossBody+sameBody+termsPack.html+'</div></details>'
}
function academicRefs(a,c,w=null){
 const proof=a.example_proof||{references:[]};
 const selected=w||(glossary?.unit===a.id?glossary:null);
 const borrowed=selected&&selected.lens?.kind==='plate'&&U[selected.lens.source]?U[selected.lens.source].example_proof:null;
 const ownRefs=selected?.references||[];
 const keys=selected&&ownRefs.length
   ?[...new Set(ownRefs)]
   :[...new Set([...ownRefs,...(borrowed?.references||[]),...(proof.references||[])])];
 const items=[];
 const seen=new Set();
 const pushRef=s=>{const t=String(s||'').trim();if(t&&!seen.has(t)){seen.add(t);items.push(t)}};
 // Always anchor the core 2026 national framework first in GB/T 7714-2015 format
 pushRef('中华人民共和国教育部办公厅. 中小学生人工智能素养框架（2026年版）[Z]. 北京: 教育部, 2026: '+c.dimension_name+'·'+c.indicator_name+'（'+c.stage+'）.');
 for(const k of keys){
   if(k==='framework'||k==='doc_2026_framework')continue;
   if(DATA.bibliography[k])pushRef(DATA.bibliography[k]);
 }
 if(items.length<2){
   pushRef('教育部基础教育教学指导委员会. 中小学人工智能通识教育指南（2025年版）[Z]. 北京: 教育部, 2025.');
 }
 return '<details class="foldPanel refsPanel"><summary>'+icon('book',17)+'参考文献（GB/T 7714 规范）<span>共 '+items.length+' 条</span>'+icon('down',16)+'</summary>'+
   '<div class="foldBody"><ol class="gbtRefs">'+items.map((t,i)=>'<li><span class="refIdx">['+(i+1)+']</span><span>'+esc(t)+'</span></li>').join('')+'</ol></div></details>'
}
function sourceLabel(s){
 if(!s)return '';
 if(K[s.id])return s.scope+' · '+s.label;
 if(/^goal/.test(s.id))return s.scope+' · '+s.label;
 if(/^use/.test(s.id))return s.label+'使用范围';
 if(/^rule/.test(s.id)&&['学生','教师','学校','家长'].includes(s.scope))return s.label+'使用规范';
 return s.label
}
function articleScope(a){
 const label={'原文提及':'文件提及','教学图解':'本图谱讲解','教学拓展':'延伸阅读','使用规定':'使用规定'}[a.scope]||'';
 return label?'<span class="scopeKey">'+label+'</span>':''
}
function keySections(a){
 const lookup=k=>books.flatMap(b=>b.sections).find(s=>s.id===k);
 const extra=({'u1p-6':['rule117','rule123'],'u7p-1':['rule123'],'u7p-4':['use0'],'u7h-5':['rule89'],'u1h-7':['rule129']})[a.id]||[];
 return extra.map(lookup).filter(Boolean)
}
function references(a,c){
 const targets=[c.key,a.teaching_goal,c.usage,a.implementation].map((k,j)=>books[j].sections.find(s=>s.id===k));
 const directly=keySections(a).filter(s=>!targets.includes(s));
 const extra=a.policy.map(k=>books.flatMap(b=>b.sections).find(s=>s.id===k)).filter(s=>s&&!targets.includes(s)&&!directly.includes(s));
 const jump=(s,j)=>btn('ref:'+s.id,'<b>'+['查看本学段原文摘录','通识指南原文摘录','使用范围原文摘录','实施背景原文摘录'][j]+'</b><span>'+esc(j===2?s.label:sourceLabel(s))+'</span>'+icon('go',15),'docJump');
 const side=s=>btn('ref:'+s.id,(s.id==='edu112'?'教学实施参考 · ':a.policy_roles?.[s.id]?a.policy_roles[s.id]+' · ':'')+sourceLabel(s)+icon('go',14),'plain');
 const proof=a.example_proof;
 const selected=glossary?.unit===a.id?glossary:null;
 const keys=[...new Set([...proof.references,...(selected?.references||[])])];
 const reads=keys.filter(k=>k!=='iris'&&DATA.bibliography[k]&&DATA.bibliography[k]!==proof.origin);
 const footnote='';
 const license=a.id==='u2h-3'?'<details class="licenseNotes"><summary>本图谱的使用许可与版权说明'+icon('down',15)+'</summary><pre>'+esc(DATA.license)+'</pre></details>':'';
 const ext={'原文提及':'文件提及：国家框架列出的核心概念（篇内案例为本图谱教学讲解）','教学图解':'本图谱讲解：围绕该学段要求编写的图解与示例','教学拓展':'延伸阅读：围绕该学段要求拓展的相关原理与背景','使用规定':'使用规定：各学段具体使用边界见使用指南第三部分典型应用场景开头。'}[a.scope]||'';
 const start=c.requirement.indexOf(a.framework_phrase);
 const quote=start<0?esc(c.requirement):esc(c.requirement.slice(0,start))+'<mark class="sourcePhrase'+(a.framework_phrase.length<=10?' smallPhrase':'')+'">'+esc(a.framework_phrase)+'</mark>'+esc(c.requirement.slice(start+a.framework_phrase.length));
 return '<details class="refs"><summary>'+icon('book',17)+'国家政策与学段要求<span>'+c.stage+' · '+c.indicator_name+'</span>'+icon('down',16)+'</summary>'+
 '<section class="proofLines"><small>'+esc(proof.kind)+'</small><h3>'+esc(proof.origin)+'</h3><p>'+readingText(proof.note)+'</p>'+
 (selected?.lens.kind==='step'&&selected.illustration?'<p class="termExtra">'+readingText(selected.illustration)+'</p>':'')+
 (directly.length?'<div class="furtherRefs">'+directly.map(side).join('')+'</div>':'')+
 evidenceTables(a)+footnote+license+'</section>'+
 '<h3>'+bookCaption(books[0].title)+'</h3><p class="sourcePassage">'+quote+'</p><small>'+esc(ext)+'</small>'+
 (dataLearningContext(c.key)?'<p class="scopeNote">'+dataLearningContext(c.key)+'</p>':'')+
 '<div class="sourceDoors">'+targets.map(jump).join('')+'</div>'+
 (extra.length?'<div class="furtherRefs">'+extra.map(side).join('')+'</div>':'')+'</details>'
}
function readingRule(a){
 if(!a.guidance)return '';
 const section=books[2].sections.find(s=>s.id===a.guidance);
 const body='生成工具使用指南：'+section.quote+'。';
 const tail=body.slice(-2),head=body.slice(0,-2);
 const other=a.guidance==='use0'?'':btn('ref:use0','<span class="keepPunct">小学使用范围'+icon('go',14)+'</span>','policyOther');
 return '<div class="gradeNote">'+icon('book',17)+'<div class="gradeNoteBody">'+btn('ref:'+a.guidance,esc(head)+'<span class="keepPunct">'+esc(tail)+icon('go',15)+'</span>','policyHint','查看使用指南原文')+other+'</div></div>'
}
function dataLearningContext(id){
 return id==='I03p'||id==='I03j'?'这里提到的训练和学习适用于从数据中找规律的系统。有些人工智能系统也能按人写下的规则推理，无需先用数据训练模型。':''
}
function ruleContext(id){
 const note=dataLearningContext(id)||{learn:'这段写的是建设方向。中小学生使用生成工具时，还要核对所在学段的具体要求。',public:'这里包括面向高校和教育管理部门的工作。中小学校借助生成式人工智能开展评价时，还应遵守中小学使用指南，保护个人信息和考试材料。',teach:'智能工具可以辅助教学。按中小学使用指南，中小学教师使用生成式人工智能时须核对内容，禁止直接使用 AI 回答学生问题，评价学生时应避免直接使用 AI 生成内容。',rule61:'这是指南列举的应用设想。触觉反馈需要适配的设备。自动生成的手语可能有误，课堂使用前须请懂手语的人核对。',rule117:'末句 AI 抄袭工具沿用原文。使用工具也要遵守学术诚信，不能把他人的作品或 AI 生成内容冒充自己的原创。',use0:'使用指南明确学生可在教师与家长引导监督下使用生成式 AI 开展适度心理调适，并强调以保护隐私与数据安全为前提，综合考量技术成熟度、任务复杂度与本地资源；本图谱建议不要把聊天机器人当作心理医生或唯一倾诉对象，遇持续困扰应直接向可信任的成年人或专业人员求助。'}[id];
 const related={goal03:['体验创作要遵守小学的使用范围。小学生不能独自使用开放式内容生成功能。','use0','小学使用范围'],rule89:['预警只能提供线索，需由人复查，不能单凭预警作出诊断或决定干预措施。教师严禁把个人信息、考试试题等敏感数据输入 AI 工具。','rule117','教师使用规范'],rule117:['使用生成工具辅助设计评价时，仍要人工审核。','rule89','评价要求'],teach:['','rule117','教师使用规范'],learn:['','use0','分学段查看'],public:['','rule89','教育评价'],use0:['教师使用工具时还应核对内容、保护学生的个人信息。','rule117','教师使用规范'],use1:['学习中应遵守作业和考试纪律，保护隐私，尊重著作权，诚实说明资料来源和自己的贡献。','rule123','学生使用规范'],use2:['学习中应遵守作业和考试纪律，保护隐私，尊重著作权，诚实说明资料来源和自己的贡献。','rule123','学生使用规范']}[id];
 return (note?'<div class="crossNote policyNote"><b>阅读提示</b> '+note+'</div>':'')+(related?'<div class="crossNote">'+related[0]+btn('ref:'+related[1],related[2]+icon('go',14),'plain')+'</div>':'')
}
function nextPage(){return ''}
/* Zero-jargon hover bubble copy: everyday plain Chinese, never nesting another unexplained technical term. */
const plainTermHints={
 '程序':'人写给电脑的一套明确步骤清单，电脑照着一步步照办。',
 '模型':'电脑看过大量例子后总结出来的一套做事规律和内部数字。',
 '权重':'乘在每条线索上的调节倍数；正负决定加分还是减分，绝对值越大影响越强，实际贡献还要看线索本身数值。',
 '参数':'电脑在反复练习中自己微调保存下来的一组内部数字。',
 '样本':'拿给电脑看或练手的一条具体材料，比如一张照片、一句话或一条记录。',
 '标签':'人提前核对好、写在例子旁边的标准答案。',
 '特征':'画面、声音或文字里能帮电脑做出判断的关键线索，比如轮廓、颜色或关键词。',
 '数据':'用来记录信息的原始材料，比如照片、文字、录音或表格里的数字。',
 '数据集':'按统一规则收集、核对并整理好的一整批成套材料。',
 '训练数据':'专门拿来给电脑反复练习、找规律用的成套例子。',
 '预测':'根据以前见过的规律，猜出眼前新情况最可能是什么结果。',
 '分类':'从定好的类别名称里挑出一个或多个归属，比如分辨猫还是狗，或同时标出雨天与操场。',
 '回归':'估算一个具体的数量大小，比如猜明天几度、外卖还要几分钟到。',
 '神经元':'神经网络里最基本的小算账格子，负责把收到的线索合起来再往后传。',
 '神经网络':'把成千上万个小算账格子连成好多层，一层层从细小线索认出复杂事物。',
 '深度学习':'叠了很多层的神经网络，能自己从原始画面或文字里逐层提炼规律。',
 '大语言模型':'读过海量文章后学会词语怎么接龙的文字工具，擅长续写、翻译和问答。',
 '词元':'电脑处理文字时切出来的最小小块，常见是一个汉字、一个词或半个英文词。',
 '上下文':'当前词前面和后面紧挨着的句子，决定这个词此刻到底是什么意思。',
 '上下文窗口':'模型一次对话里最多能同时装进眼里的文字小块（词元）上限，超了就需要浓缩、拒绝或挤掉最早的内容。',
 '向量表示':'把一个词或一张图的特点，写成一串按顺序排好的数字，方便电脑算它们像不像。',
 '注意力机制':'读一句话时自动把目光集中到最相关的几个字词上，弄清前后谁指代谁。',
 '预训练':'先让模型大量通读各类书报网页，打好通用的认字造句底子。',
 '微调':'在打好通用底子后，再用某一类专门材料继续练，让它改掉内部数字适应专项任务。',
 '提示词':'你输入给 AI 工具的一句话或一段要求，用来告诉它想做什么。',
 '模型幻觉':'AI 把话接得很通顺，但内容其实是凭空编出来的、并不符合真实事实。',
 '过拟合':'练习题背得太死，连题目里的偶然杂音都记住了，一换新题反而答不好。',
 '欠拟合':'学得太粗太简单，连眼前练习题的基本规律都没抓住。',
 '泛化':'把练习中学到的本事用到没见过的新情况上，照样能做对的能力。',
 '准确率':'全部测试里答对的总次数占总次数的比例。',
 '精确率':'在系统判为目标的那一批里，真正算对的占多少比例。',
 '召回率':'在本应找出的全部目标里，系统成功找出来、没有漏掉的占多少比例。',
 '分类阈值':'决定把握达到多少分才算选中的一条人为门槛线。',
 '置信度':'系统对自己这次猜测有多大把握的打分，不等于一定正确。',
 '算法':'解决一类问题的固定计算步骤，就像一份通用的菜谱。',
 '概率':'某件事发生的可能性有多大，通常用百分比表示。',
 '语言模型':'专门学习句子里字词怎么搭配衔接、能推算下一个词的程序。',
 '语音识别':'把人说出口的话变成屏幕上的文字。',
 '语音助手':'能听懂你的口头指令并帮你设闹钟、查天气的智能工具。',
 '目标检测':'不光认出照片里有什么，还能把每个物体的位置用方框标出来。',
 'K 均值聚类':'没人给答案时，把距离相近的例子自动分成几堆的办法。',
 '背景捷径':'电脑偷懒不认物体本身，只靠大片背景颜色来猜答案的投机办法。',
 '加权和':'把每条线索先乘上各自的重要倍数，再全部加到一起的总分。',
 '梯度下降':'每次朝减小误差的方向迈一小步调整内部数字，逐步降低错误（步幅过大或遇多谷底时未必停在全局最低）。',
 '损失函数':'用来衡量猜得离标准答案有多远的一把扣分尺。',
 '输入':'送进设备或软件里等待处理的原始信息，比如一段话、一张图或一段录音。',
 '输出':'设备或软件处理完成后给出来的最终结果，比如文字回复、判断标签或一个动作。',
 '人工智能':'让电脑照着规则或从大量例子里学到的规律，完成听、看、判断和创作的技术。',
 '节点':'关系图里代表一个知识点或事物的小方格，连线用来说明它们之间的联系。',
 '任务目标':'动手前先用一句话说清楚，这次究竟要做成什么事、达到什么效果。',
 '自动化':'让机器按照人提前定好的固定条件自己干活，比如到点自动开关灯。',
 '反馈':'把做完后的观察或改进意见传回给对方，帮下一步把结果调得更贴合要求。',
 '专用人工智能':'只擅长做好某一件具体事的智能系统，比如专门把说话声转成文字。',
 '数据采集':'为了做好某项任务，先选好来源再按统一规则收集并记录下原始材料。',
 '监督学习':'给电脑成对的练习材料和标准答案，让它练出本事再去猜没见过的新情况。',
 '无监督学习':'不提前给任何答案，让电脑自己从一堆材料里按相似程度找出分组规律。',
 '智能体':'能自己看懂当前环境、决定下一步怎么干，并根据结果继续调整的智能系统。',
 '策略':'面对不同眼前状况时，决定该挑哪一个行动的拿主意办法。',
 '模态':'信息摆在人们面前的不同模样，比如文字、照片、声音或视频。',
 '图形化编程':'把电脑指令做成彩色积木块，像拼乐高一样拼起来让电脑照着运行。',
 '抽象':'抓出和当前任务最关键的共同规律，先把不相干的细枝末节放在一边。',
 '特征提取':'从原始照片、录音或文字里，挑出最能帮电脑分辨差异的几项关键数字。',
 '分类规则':'清楚写明满足哪些条件就归到哪一类，方便人随时回头核查对错。',
 '训练集':'专门拿来给电脑反复练习、摸索规律的那一大批材料。',
 '验证集':'练题途中用来对比不同方案、挑好设置的模拟考卷，平时不直接拿来改模型内部数字。',
 '测试集':'平时锁起来不给电脑偷看，等全部练完后才拿来检验真实本事的期末考卷。',
 '二分类':'只在两个提前定好的类别里挑一个，比如分辨正常邮件还是垃圾邮件。',
 '误差分析':'把做错的例子按原因分类整理，找出究竟在哪种条件下最容易出错。',
 '预期结果':'动手前先想清楚，最后要拿到一份包含哪些要素、长什么样才算合格的结果。',
 '限制条件':'完成任务时必须守住的边界要求，比如字数上限、截止时间或禁用材料。',
 '多轮对话':'你来我往连续聊好几轮，后面回答会参考前文，也可能把前面的错一起带下去。',
 '机器人':'既能听懂程序指令，又带着机械臂、轮子等部件在现实世界里真正动起来的机器。',
 '研究问题':'把心里好奇的现象写成具体、可以靠摆事实和测数据来验证的一句话。',
 '备选方案':'提前留好一手后备办法，防止常用工具出错、断网或结果不靠谱时抓瞎。',
 '反例':'只用举出一个明明符合条件却打破结论的真实例子，就能推翻一条绝对说法。',
 '分母':'分数线下面作为比较基准的总数，用来说明是在多大范围里算比例。',
 '百分数':'把数量换算成每一百份里占几份，方便比较不同总数下的高低比例。',
 '错误率':'全部判断里做错的次数占总次数的比例，每次只分对错时，它与准确率相加正好是 100%。',
 '深度伪造':'用智能技术换脸或模仿声音做出以假乱真的画面音频，容易让人认错身份。',
 '内容凭证':'附在照片或视频上的防篡改来源记录，方便核查作品怎么生成、有没有被改过。',
 '个人表达':'经过自己消化思考后，用自己的思路和语言说明观点、证据和取舍理由。',
 '选择偏差':'挑例子的方法本身偏向了某一类人或情况，导致拿它代表全体时结论跑偏。',
 '生成式人工智能':'学过海量作品规律后，能按你的要求新写出文字、画出图画或合成声音的技术。',
 '人的主导权':'和智能工具合作时，始终由人来定目标、核查真假并对最终使用负责。',
 '安全退出':'遇到奇怪弹窗或不当内容立刻停手找大人帮忙，用完公用电脑记得退出自己账号。',
 '使用许可':'作品或数据的原作者明确划定的授权范围，说明别人能不能用、要不要署名。',
 '数据生命周期':'一份材料从收集、保存、使用到最后清理销毁的全过程，备份副本也要一起管好。',
 '传感器':'把光线明暗、声音大小、温度高低变成电子信号的感应部件，相当于机器的感官。',
 '推荐系统':'记录你看过的偏好并打分排序，决定接下来把哪些视频或文章推到你眼前的整套系统。',
 '语音合成':'把屏幕上的文字转换成能听见的朗读声音。',
 '数据中心':'摆满成排电脑主机、专门配齐供电和降温机房的大型运算基地。',
 '算力':'电脑芯片在同样时间内能完成多少次运算的干活本领。',
 '并行计算':'把彼此互不干扰的一大堆算术题拆开，交给许多计算单元同时开工缩短总用时。',
 '公平可及':'不论住在哪座城市、经济条件或身体状况如何，都能平等用上并受益于这项技术。',
 '反弹效应':'单次使用更省电便宜后大家用得更勤快，反而把原本省下的总电量抵消一部分甚至全部花回去。',
 '智慧城市':'把交通、用电和公共服务的数据汇总起来统一调度，让整座城市运转更顺畅。',
 '技术自主':'自己掌握关键核心技术的研发与维护本事，不怕重要服务被别家卡脖子。',
 '行业转型':'新技术普及后，整个行业的生产方式、服务流程和分工模式发生大变化。',
 '就业结构':'社会上不同工种和岗位人数的分布比例，技术进步会让部分岗位减少、新岗位出现。',
 '采样':'在文字生成里指按概率抽选下一个词块，在录音里指每隔极短时间记一次声音强弱。',
 '直接影响':'工具直接改变当前操作步骤带来的用时、做法或资源变化（按是否经过中间环节传递区分，而非按出现早晚区分）。',
 '间接影响':'一个变化经过别人或下游环节层层传导之后，在更远处引发的连锁后果。',
 '系统边界':'分析问题时先划清楚范围，说明到底把哪些人、设备和外部环境算在里面。',
 '误差':'猜出来的数值和真实情况之间相差了多少。',
 '系统权衡':'同时对比眼前好处、长远代价和各方得失，选出整体最稳妥可接受的做法。',
 '控制变量法':'做对比实验时每次只故意改一个条件，其余条件保持一样，好确认到底谁起了作用。'
};
function plainHoverText(w){
 if(!w)return '';
 if(w.simple)return w.simple;
 if(plainTermHints[w.name])return plainTermHints[w.name];
 let s=String(w.d||'').trim();
 if(s.length>68){
   const cut=s.indexOf('。');
   if(cut>10&&cut<72)s=s.slice(0,cut+1);
 }
 return s
}
const spelling=w=>w.spell[0]||norm(w.name);
const dictionary=new Map();
for(const word of [...words].sort((a,b)=>spelling(a).localeCompare(spelling(b),'en'))){
 const initial=spelling(word).charAt(0).toUpperCase();
 if(!dictionary.has(initial))dictionary.set(initial,[]);
 dictionary.get(initial).push(word)
}
const letters=[...dictionary.keys()];
const alphabet=()=>letters.map(c=>btn('letter:'+c,c,revealLetter===c?'selected':'','','aria-pressed="'+(revealLetter===c)+'"')).join('');
function dictionaryRail(){
 return '<div class="railGloss"><h3>按拼音找词</h3><div class="letters">'+alphabet()+'</div><p>常用词</p>'+['人工智能','监督学习','神经网络','大语言模型','提示词','算法偏见','模型幻觉'].map(t=>btn('term:'+names[t].id,t+icon('go',15),'dictBtn')).join('')+'</div>'
}
function title(name){
 return '<div class="innerTop">'+btn('return',icon('back',15)+'返回','plain')+'</div><h1>'+name+'</h1>'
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
 if(typeof hasTrialFigure==='function'&&hasTrialFigure(w))return 'lab';
 const gm=mediaFor(null,w);
 if(gm)return gm.mode==='animated'?'anim':'static';
 return ''
}
function filterDictLive(){
 const qRaw=String(dictQuery||'').trim().toLowerCase();
 const qNorm=norm(qRaw);
 const qStem=typeof enStem==='function'?enStem(qNorm):'';
 let shown=0;
 area.querySelectorAll('.dictPart').forEach(sec=>{
   let secHits=0;
   sec.querySelectorAll('.dictionaryRow').forEach(row=>{
     const hay=row.dataset.hay||'';
     const match=!qRaw||hay.includes(qRaw)||(qNorm&&hay.includes(qNorm))||(qStem&&hay.includes(qStem));
     row.hidden=!match;
     if(match){secHits++;shown++}
   });
   const letterHidden=!qRaw&&revealLetter&&sec.dataset.initial!==revealLetter;
   sec.hidden=letterHidden||secHits===0;
 });
 const counter=area.querySelector('.dictCountNote');
 if(counter)counter.textContent='当前显示 '+shown+' 个词条'+(qRaw?'（关键词：'+dictQuery.trim()+'）':'');
 const emptyEl=area.querySelector('.dictEmptyNote');
 if(emptyEl)emptyEl.hidden=shown>0;
 const lettersWrap=area.querySelector('.inlineLetters');
 if(lettersWrap)lettersWrap.hidden=!!qRaw;
}
function dictView(){
 const withMediaN=words.filter(w=>!!mediaFor(null,w)).length;
 const withLabN=words.filter(w=>typeof hasTrialFigure==='function'&&hasTrialFigure(w)).length;
 const hotN=words.filter(w=>HOT_2026_IDS.has(w.id)).length;
 const matchFilter=w=>{
   if(dictFilter==='media')return !!mediaFor(null,w);
   if(dictFilter==='lab')return typeof hasTrialFigure==='function'&&hasTrialFigure(w);
   if(dictFilter==='hot2026')return HOT_2026_IDS.has(w.id);
   return true
 };
 const filterBar='<div class="choices dictFilterBar" role="group" aria-label="按类型筛选词典">'+
   [['all','全部 ('+words.length+')'],['hot2026','2026 前沿热词 ('+hotN+')'],['media','含原理图 ('+withMediaN+')'],['lab','含互动实验 ('+withLabN+')']].map(([k,lbl])=>
     btn('dictFilter:'+k,lbl,dictFilter===k?'selected':'','','aria-pressed="'+(dictFilter===k)+'"')
   ).join('')+'</div>';
 const searchBar='<div class="dictSearchBar">'+icon('search',17)+
   '<input class="dictFilterInput" type="search" value="'+esc(dictQuery)+'" placeholder="页内实时筛词：输入中文、英文（如 Token / Harness / RAG）或拼音" aria-label="页内筛选词典词条">'+
   '</div>';
 const arrow=icon('go',18);
 let sectionsHtml='',matchedTotal=0;
 const presentLetters=new Set();
 for(const [char,entries] of dictionary){
   const list=entries.filter(matchFilter);
   if(!list.length)continue;
   presentLetters.add(char);
   matchedTotal+=list.length;
   const hidden=!dictQuery&&revealLetter&&revealLetter!==char?' hidden':'';
   sectionsHtml+='<section class="dictPart" data-initial="'+char+'" style="--estimate:'+list.length+'"'+hidden+'><h2 class="alphabet">'+char+'</h2>'+
     list.map(w=>{
       const en=typeof enTag==='function'?enTag(w):'';
       const mf=wordMediaFlag(w);
       const mTag=mf==='anim'?'<em class="dictTag isAnim">动图</em>':mf==='static'?'<em class="dictTag isStatic">静图</em>':mf==='lab'?'<em class="dictTag isLab">互动</em>':'';
       const hay=[w.name,en,...(w.a||[]),...(w.spell||[]),plainHoverText(w)].join(' ').toLowerCase()+' '+norm(w.name)+' '+norm(en);
       return btn('term:'+w.id,'<span class="dictTermCol"><b>'+(typeof grouped==='function'?grouped(w.name):esc(w.name))+'</b>'+(en?'<em class="enBadge">'+esc(en)+'</em>':'')+mTag+'</span><span>'+esc(plainHoverText(w))+'</span>'+arrow,'dictionaryRow','','data-hay="'+esc(hay)+'"')
     }).join('')+'</section>'
 }
 const activeLetters=letters.filter(c=>presentLetters.has(c)).map(c=>btn('letter:'+c,c,revealLetter===c?'selected':'','','aria-pressed="'+(revealLetter===c)+'"')).join('');
 return title('中英双语 AI 词典')+'<p class="viewIntro">收录全部 '+words.length+' 个中小学人工智能常见与 2026 前沿词条。高频英文术语自动中英并排展示，支持页内实时检索、按类型筛选与拼音定位。</p>'+
   searchBar+filterBar+
   '<div class="letters inlineLetters"'+(dictQuery?' hidden':'')+'>'+activeLetters+'</div>'+
   '<p class="filmCountNote dictCountNote">当前显示 '+matchedTotal+' 个词条</p>'+
   sectionsHtml+
   '<p class="noSaved dictEmptyNote" hidden>没有找到匹配的词条，试试换个英文缩写或切换为「全部」。</p>'
}
function buildAllInteractiveLabs(){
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
 if(typeof listTrialFigures==='function'){
   for(const rec of listTrialFigures()){
     const w=rec.word;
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
 return out
}
function mediaMeta(m){
 if(m.targetType==='article'&&U[m.targetId]){
   const a=U[m.targetId],gi=sections.indexOf(a.section);
   return {groupKey:'ch'+gi,groupLabel:'第 '+(gi+1)+' 章 · '+a.section,shortGroup:'第'+(gi+1)+'章',title:a.title,en:typeof enTag==='function'?enTag(a):'',headline:a.question,desc:a.definition,jumpAct:'openInAtlas:'+a.id,jumpLabel:'在知识图谱中精读',unit:a}
 }
 const w=W[m.targetId];
 return {groupKey:'dict',groupLabel:'词典专题',shortGroup:'词典专题',title:w?.name||m.title,en:typeof enTag==='function'?enTag(w):'',headline:w?.name||m.title,desc:w?plainHoverText(w):(m.summary||''),jumpAct:'term:'+m.targetId,jumpLabel:'打开词典详情',unit:w?U[w.unit]:null}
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
 const activeItem=activeFilmId?allMedia.find(x=>x.code===activeFilmId||x.targetId===activeFilmId):null;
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
     btn('filmMode:'+k,lbl,filmModeFilter===k?'selected':'','','aria-pressed="'+(filmModeFilter===k)+'"')
   ).join('')+'</div>';
 const labCardHtml=l=>btn('watchLab:'+l.id,
   '<div class="labPosterStage is'+l.kind+'"><span class="labPosterTag">'+icon('sliders',14)+'<span>'+esc(l.shortTag)+'</span></span><p class="labPosterSub">'+esc(l.subtitle)+'</p><span class="labPosterCta">动手试一试 '+icon('go',13)+'</span></div>'+
   '<span class="posterMeta">'+icon('sliders',14)+esc(l.tag)+'<em class="posterBadge isLab">互动实验</em></span>'+
   '<b>'+(typeof grouped==='function'?grouped(l.title):esc(l.title))+(l.en?' <em class="enBadge">'+esc(l.en)+'</em>':'')+'</b>',
   'poster labPoster','打开互动实验：'+l.title);
 const mediaCardHtml=m=>{
   const meta=mediaMeta(m),isAnim=m.mode==='animated';
   const thumb=m.posterPath||m.path;
   return btn('watchFilm:'+m.code,
     '<div class="posterThumb"><img class="posterImg" src="'+esc(thumb)+'" alt="'+esc(meta.title)+'" loading="lazy" decoding="async"></div>'+
     '<span class="posterMeta">'+icon(isAnim?'play':'book',14,isAnim)+esc(m.code+' · '+meta.shortGroup)+'<em class="posterBadge '+(isAnim?'isAnim':'isStatic')+'">'+(isAnim?'原理动图':'高清静图')+'</em></span>'+
     '<b>'+(typeof grouped==='function'?grouped(meta.title):esc(meta.title))+(meta.en?' <em class="enBadge">'+esc(meta.en)+'</em>':'')+'</b>',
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
   return title('图解与实验')+
     '<p class="viewIntro">收录全部 '+labN+' 个离线可动手交互实验（'+artLabN+' 个主课参数实验 ＋ '+b5LabN+' 张七色前沿互动图 ＋ '+dictLabN+' 张词典互动图解）。点开任意卡片即可原地拖动滑块或切换方案逐项体验与验收。</p>'+
     '<div class="filmFilters">'+modeBar+subBar+'</div>'+
     '<p class="filmCountNote">当前展示 '+shownLabs.length+' / '+labN+' 个互动实验</p>'+
     '<div class="films">'+shownLabs.map(labCardHtml).join('')+'</div>'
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
 const cards=(filmGroupFilter==='labs'?'':filteredMedia.map(mediaCardHtml).join(''))+(showLabsInAll?allLabs.map(labCardHtml).join(''):'');
 const shownCount=(filmGroupFilter==='labs'?0:filteredMedia.length)+(showLabsInAll?allLabs.length:0);
 return title('图解与实验')+
   '<p class="viewIntro">全站可视化资产总馆：收录 '+animN+' 支原理动图、'+staticN+' 张高清静图与 '+labN+' 个可操作互动实验（均 100% 离线运行，动图点开后手动播放不打扰）。</p>'+
   '<div class="filmFilters">'+modeBar+groupBar+'</div>'+
   '<p class="filmCountNote">当前展示 '+shownCount+' / '+grandTotal+' 项</p>'+
   '<div class="films">'+(cards||'<p class="noSaved">当前筛选条件下暂无条目，请切换其他分类查看。</p>')+'</div>'
}
function starsView(){
 const items=[...saved].reverse().map(id=>U[id]||{id,title:W[id].name,question:W[id].d,term:true});
 return title('收藏夹')+(items.length?items.map(a=>'<div class="savedRow">'+btn((a.term?'term:':'read:')+a.id,'<b>'+esc(a.title)+'</b><span>'+(a.term?'词条':'文章')+' · '+esc(a.question)+'</span>','bookmarkRow')+ib('remove:'+a.id,'mark','移出收藏，'+(a.term?'词条 ':'文章 ')+a.title,'starred',19,true)+'</div>').join(''):'<p class="noSaved">还没有收藏。打开文章或词条，点右上角的书签即可收藏。</p>')
}
const stageLabels=['小学','初中','高中'],dimNames=['价值观','知识','技能','思维'];
const sectionShort=['素养框架（2026）','通识教育指南（2025）','生成式使用指南（2025）','“人工智能+教育”行动计划'];
function chooseBar(labels,k,event){
 return '<div class="choices">'+labels.map((l,i)=>btn(event+':'+i,l,i===k?'selected':'','','aria-pressed="'+(k===i)+'"')).join('')+'</div>'
}
function mapView(){
 let html='<div class="mapMast">'+btn('return',icon('back',15)+'返回','plain')+'<h1>中小学生人工智能素养框架</h1><p class="viewIntro">严格依据教育部《中小学生人工智能素养框架（2026年版）》4 大维度 · 12 项核心指标 · 3 个学段整理。格内短语为本图谱导读索引，点击任意节点可对照国家框架原文与配套图解。</p>'+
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
 return '<h1>四份国家纲领性文件</h1><p class="viewIntro">以下收录与本图谱直接相关的四份国家文件原文摘录；图解说明、教学示例和延伸知识均在对应页面另行标注。</p><div class="mapBar">'+btn('return',icon('back',17)+'<span>返回</span>','plain docBack','返回上一处')+chooseBar(sectionShort,bookIndex,'book')+'</div><div class="bookBody'+(bookIndex<=1?' fwDocBody':'')+'"><h2>'+bookCaption(b.title)+'</h2><div class="publicationLine">'+publicationLine(bookIndex)+'<span class="yearPart"> · 原文摘录'+(bookIndex===0?'（按 12 项核心要求横向对照小学、初中、高中）':bookIndex===1?'（按认知、技能、思维、价值观同类合并，横向对照小学、初中、高中）':'')+'</span></div>'+bodyHtml+'</div>'
}
function otherPage(){
 area.innerHTML='<div class="inner '+page+'View">'+({dict:dictView,stars:starsView,films:filmView,atlas:mapView,docs:docsView}[page])()+'</div>';
 if(page==='films'&&activeFilmId&&$('#player')){paint(true);watchVisibility($('#player'))}
 area.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
 if(page==='films'&&activeFilmId&&activeFilmId.startsWith('lab:')){
   if(typeof mountTrialFigures==='function')mountTrialFigures(area);
   if(activeFilmId==='lab:u3j-8'&&$('.writeGrid'))setupInk();
 }
 if(page==='dict'&&dictQuery)filterDictLive();
}
function otherAction(kind,k,b){
 if(kind==='letter'){
   revealLetter=revealLetter===k?'':k;
   for(const part of area.querySelectorAll('.dictPart'))part.hidden=!!revealLetter&&part.dataset.initial!==revealLetter;
   for(const key of $$('.letters button')){
      const active=key.dataset.act==='letter:'+revealLetter;
      key.classList.toggle('selected',active);
      key.setAttribute('aria-pressed',String(active))
   }
   area.scrollTop=0;
   if(document.body.classList.contains('drawer')){
     drawer(false);
     if(history.state?.layer?.name==='drawer')goHistory(-1,()=>syncRoute());
     setTimeout(()=>syncRoute(),100)
   }else syncRoute()
 }
 if(kind==='term')read(W[k].unit,W[k]);
 if(kind==='book'){if(bookIndex===+k)return;bookIndex=+k;otherPage();area.scrollTop=0;syncRoute();arrive($('.bookBody'))}
 if(kind==='level'){
   const target=stageLabels[+k-1]||'';
   filterStage=filterStage===target?'':target;otherPage();area.scrollTop=0;syncRoute();
   arrive($('.gradePage')||$('.braid'),6)
 }
 const dialog=$('#mapPanel');
 if(kind==='closeMap')dismissLayer();
 if(kind==='dismissIntro')b.closest('.wordnote')?.remove();
 if(kind==='field')showGroup(k);
 if(kind==='focusCell')showGroup(K[k].indicator_id,k);
 if(kind==='openArticle'){dialog.close();read(k)}
 if(kind==='fromBook'){dialog.close();kind='ref'}
 if(kind==='ref'){
   const nextBook=books.findIndex(x=>x.sections.some(s=>s.id===k));
   if(nextBook<0){toast('这条依据暂时无法打开');return}
   const changeDoc=page!=='docs'||bookIndex!==nextBook||!$('#doc-'+k+'.focused');
   if(changeDoc)push();
   if(page!=='docs'){bookIndex=nextBook;page='docs';railTab='index';show()}else{bookIndex=nextBook;otherPage()}
   const a=$('#doc-'+k);
   if(a){a.classList.add('focused');area.scrollTop+=a.getBoundingClientRect().top-area.getBoundingClientRect().top-$('.mapBar').offsetHeight;focusReader()}
   if(changeDoc)saveRoute();else syncRoute()
 }
}
document.addEventListener('click',e=>{
 if(e.target.id!=='mapPanel')return;
 const b=e.target.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismissLayer();
})
