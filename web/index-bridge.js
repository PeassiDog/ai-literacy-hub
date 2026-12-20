/* A question can lead to a definition, a skill path or the original source. */
const primer='人工智能素养，是理解 AI 怎样工作，知道何时可以用、怎样核实结果，并能对自己的选择负责。';
const fieldIntro=[
 '人决定目标和取舍，保护自己和他人的隐私、尊严和权利。',
 '使用技术时，既看谁能得到帮助，也看资源消耗和对未来的影响。',
 '从输入到结果，弄懂机器怎样学习、怎样判断，以及什么时候容易出错。',
 '理解智能工具怎样改变生活、工作与公共服务，反过来社会需求也会改变技术。',
 '先把需求说清楚，再拆成可以完成和检查的小任务，分清人和工具各做什么。',
 '清楚地表达要求，根据回答补足条件、纠正错误，逐步接近目标。',
 '核对来源和事实，检查前后是否说得通、放在这里是否适用。',
 '检查哪一步有效、哪里出了错，验证改法能否用在下一次任务上。',
 '把问题拆成小步骤，保留关键线索，写成可执行的规则，再用结果检验。',
 '把人、设备、数据和环境放在一起看，追踪一处改变会怎样影响其他环节。',
 '先找证据和前提，再判断结论是否成立、有没有遗漏其他可能。',
 '从真实需要出发，组合已有能力，试做、验证，再决定怎样改进。'
];
const indicators=cells.filter(c=>c.stage==='小学');
const guideWords=[
 ['lit','人工智能素养',primer,'AI素养 AI通识 素养图谱 人工智能素养知识图谱 人工智能通识 知识框架 课程框架 rengongzhinengsuyang rgznsy'],
 ...dimNames.map((n,i)=>['dimension'+i,n,['看人的选择、权利，以及技术对环境和不同群体的影响。','理解 AI 的工作原理、能力边界和社会影响。','能拆解任务、引导工具、检查结果和改进方法。','会用计算、系统、批判和创新的思考方法解决问题。'][i],['价值观念 jiazhiguan','AI知识 zhishi','AI技能 jineng','AI思维 siwei'][i]]),
 ...indicators.map((c,i)=>[c.indicator_id,c.indicator_name,fieldIntro[i],[
  '以人為本 yirenweiben','可持续 可持續發展 kechixufazhan','基本原理 AI原理 人工智能原理 jibenyuanli','人工智能与社会 社会发展 AI对社会的影响',
  '问题界定 问题拆解 拆解能力 问题界定与拆解','人机交互 交互与引导 renjijiaohu 人机交互与引导','内容甄别 内容评估 甄别与评估 内容甄别与评估','实践反思 优化能力 实践反思与优化',
  '计算机思维 計算思維 jisuan siwei jisuansiwei jssw','系統思維 xitongsiwei xtsw','批判思维 批判性思維 pipanxingsiwei ppxsw','创新思维 创新发展 創新發展思維 chuangxinfazhansiwei'
 ][i]]),
 ...books.map((b,i)=>['book'+i,b.title,['四个维度、十二项指标，分别列出小学、初中和高中的具体要求。','通识教育的培养目标、课堂教学、评价和保障。','生成工具在不同学段的使用范围，以及学生、教师、学校与家长的注意事项。','教育部等五部门于 2026 年印发，涉及课程普及、学习支持、共创共享和教育安全。'][i],['AI素养框架 素养框架 人工智能素养框架 2026素养框架 中小学生人工智能素养框架','通识指南 通识教育指南 人工智能通识教育指南 2025通识教育指南','生成式使用指南 生成式人工智能使用指南 使用指南 2025生成式使用指南','人工智能加教育行动计划 AI教育行动计划 行动计划 人工智能教育行动计划'][i]])
].map(([key,name,d,aliases])=>[key,name,d,[name,...aliases.split(' ')].map(norm)]);
const lookupCache=new Map();
function lookupAll(input){
 if(input.length>90)return searchLibrary(input);
 const hit=lookupCache.get(input);
 if(hit)return hit;
 const results=searchLibrary(input);
 if(lookupCache.size>=24)lookupCache.delete(lookupCache.keys().next().value);
 lookupCache.set(input,results);
 return results
}
function searchLibrary(input){
 const q=norm(input),part=short(q)||q;
 if(q.length>=10){
    const straight=searchIndex.find(t=>t.word&&(t.body===q||t.body.replaceAll(t.s,'')===q));
    if(straight)return [{...straight,score:211}]
 }
 const docKey=s=>s.replace(/(?:202[56]年?(?:版)?|全文|通知|电子版|文件|原文|查阅|下载|教育部|在哪|哪里|请问|查看|想看|找到)/g,'');
 const policyQuery=/(素养框架|使用指南|教育指南|通识指南|行动计划|教育部|每学期|几节课)/.test(q)||/(?:^|[^上选下听备讲授开报补代教排网])课时/.test(q);
 const choices=guideWords.map(([key,name,d,names])=>{
   const full=names.includes(part)||names.includes(q),prefix=part.length>=3&&names.some(s=>s.startsWith(part));
   const typo=part.length>=4&&names.some(s=>s.length>=4&&distance(s,part,1)===1);
   const doc=policyQuery&&key.startsWith('book')&&names.some(s=>docKey(s).length>=4&&docKey(q).includes(docKey(s)));
   const score=full||doc?210:prefix?127:typo?109:0;
   return {key,name,d,unit:key,s:names[0],score,kind:key.startsWith('book')?'文件摘录':'看框架',correction:!full&&!prefix&&typo}
 }).filter(x=>x.score>0);
 if(policyQuery&&choices.some(t=>t.score===210)){
   const docs=choices.sort((a,b)=>b.score-a.score);
   if(q.length>10&&/(作业|诚信|作弊|课堂|抄袭|考试|测验|授权|隐私|学术|自查|内容生成|信息甄别|技术伦理)/.test(q)&&!/(全文|下载|原文)/.test(q)){
     const terms=lookup(input).filter(x=>x.score>=154);return docs.concat(terms)
   }
   return docs
 }
 if(policyQuery&&/(课时|几节课|每学期|节人工智能课)/.test(q))return [];
 const stages=['小学','初中','高中'];
 let level=stages.findIndex(n=>q===n||q===n+'生'||q===n+'阶段'||q===n+'学段'||q===n+'素养要求'||q===n+'学段原文'||q===n+'学什么'||q===n+'要学什么');
 if(level<0){
   if(/^(?:高中|高[一二三](?:年级)?)(?:学什么|要学什么|学哪些|素养|要求|课程)$/.test(q))level=2;
   else if(/^(?:初中|初[一二三](?:年级)?|[七八九]年级)(?:学什么|要学什么|学哪些|素养|要求|课程)$/.test(q))level=1;
   else if(/^(?:小学|[一二三四五六]年级)(?:学什么|要学什么|学哪些|素养|要求|课程)$/.test(q))level=0;
 }
 if(level>=0){
   const n=stages[level],scope=books[2].sections[level],count=articles.filter(a=>K[a.cell].stage===n).length;
   return [{key:'stage'+level,s:'stage'+level,name:n+' · 人工智能素养要求',d:'查看 12 项指标在'+n+'阶段的要求和 '+count+' 篇相关图解。',kind:'素养框架',score:214},{key:scope.id,s:scope.id,name:n+' · 生成式人工智能使用范围',d:scope.quote+'。',kind:'使用指南',score:213}]
 }
 const asksUse=/(能用|能不能|能否|独自|自己用|单独|可以|学段|直接用|禁止|使用|规定|要求|限制|用ai|用大模型)/.test(q);
 const tool=/(ai|gpt|生成|人工智能|大模型|学段|使用范围|使用边界|使用限制|使用规定)/.test(q);
 const safetyMatches=[];
 // S05: Disambiguate AI-generated content labeling & emotional computing before generic keyword overlap
 if(/^(?:ai|人工智能)(?:标识|标注)$|(?:ai|人工智能)(?:生成|合成)?内容(?:标识|标注)/.test(q)&&!/声明义务|原创贡献/.test(q)){
   const t1=searchIndex.find(r=>r.word&&r.name==='AI 生成内容标识');
   const t2=searchIndex.find(r=>r.word&&r.name==='贡献声明');
   if(t1)safetyMatches.push({...t1,badge:'精确词条',score:228});
   if(t2)safetyMatches.push({...t2,badge:'相关词条',score:224});
 }
 if(/发布.*ai.*声明|声明义务/.test(q)){
   const t=searchIndex.find(r=>r.word&&r.id==='term-x27');
   if(t)safetyMatches.push({...t,badge:'精确词条',score:230});
 }
 if(/原创贡献声明/.test(q)){
   const t=searchIndex.find(r=>r.word&&r.id==='ai_new_075');
   if(t)safetyMatches.push({...t,badge:'精确词条',score:230});
 }
 if(/(?:ai|人工智能)写作检测|查ai率|ai率检测/i.test(q)){
   const t=searchIndex.find(r=>r.word&&r.id==='term-x24');
   if(t)safetyMatches.push({...t,badge:'精确词条',score:230});
 }
 if(/谈恋爱|当亲人|说喜欢我|虚拟伴侣|虚拟亲属|虚拟亲人/.test(q)){
   const t=searchIndex.find(r=>r.word&&r.id==='term-x26');
   if(t)safetyMatches.push({...t,badge:'精确词条',score:230});
 }
 if(/(情绪识别|情感计算)/.test(q)){
   const t=searchIndex.find(r=>r.word&&r.name==='情感计算');
   if(t)safetyMatches.push({...t,badge:'精确词条',score:228});
 }
 // S03 & S09 (§10.1): Controlled concept table pointing to exact matching entries (zero name/target mismatch)
 const controlledConcepts=[
   [/^(误报率|假正例率|假阳性率|fpr)$/i,'u9h-13','ai_ext_087','受试者工作特征曲线（含误报率）','10 封正常邮件里误拦 2 封时误报率为 2/10 = 20%；分母是全部实际非目标样本，不要与漏报混淆。'],
   [/^(漏报率|假负例率|假阴性率|fnr)$/i,'u9h-13','ai_ext_087','受试者工作特征曲线（含漏报率）','10 封垃圾邮件里漏放 3 封时漏报率为 3/10 = 30%；分母是全部真实目标样本。'],
   [/^(真阴性|真负例|正确排除|tn)$/i,'u9h-9','ai_ext_086','真阳性与假阳性（含真阴性说明）','原本不是目标（如正常通知邮件）、程序也正确放行未误拦的样本，不要与漏报混淆。'],
   [/^(假阴性|假负例|fn)$/i,'u9h-9','term-s36','漏报','原本属于真实目标（如垃圾邮件），却被程序漏放未拦住的情况（即假阴性 FN）。'],
   [/^(正例|正样本)$/i,'u9h-9','ai_ext_086','真阳性与假阳性（正例说明）','在二分类任务中设定为要找出的那一类对象；例如垃圾邮件拦截里的真实垃圾邮件是正例。'],
   [/^(负例|负样本)$/i,'u9h-9','ai_ext_086','真阳性与假阳性（负例说明）','在二分类任务中不属于当前要找目标的那一类对象；例如垃圾邮件拦截里的正常通知邮件是负例。'],
   [/^(rocauc|auc)$/i,'u9h-13','ai_ext_087','受试者工作特征曲线','ROC 曲线展示各分类门槛下的误报率与召回率，ROC-AUC 用这条曲线下方的面积概括整体区分能力。'],
   [/^(低估把握|校准不足|欠自信)$/i,'u3h-17','ai_ext_072','过度自信（含低估把握对照）','在一批相似判断中，模型平均报出的把握低于实际答对比例（例如独立教学算例中平均把握 64.8% 低于实对 79.2%）。'],
   [/^(特征向量)$/i,'u3h-7','ai_d2_i03_h_007','向量表示','把同一对象的几项特征按固定顺序与统一单位排成一串数（如水果甜度与脆度坐标），方便计算机比较距离。'],
   [/^(概率分布)$/i,'u3h-6','reader-056','概率','把所有可能结果各占多大机会列在一起且总和为 1（如抽球红球 3/4、蓝球 1/4）；相似分与注意力分量不等同于正确率。'],
   [/^(频带|频谱图|语谱图)$/i,'u3p-2','reader-040','频带与语谱图（见声波波形对照）','把声音按频率高低分成多个频带，记录各频带能量随时间变化的二维图就是语谱图（单时刻截面称频谱图），语音识别常据此提取声学特征。'],
   [/^(个人信息|敏感个人信息)$/i,'u1p-3','ai_new_049','个人信息与敏感个人信息','能单独或结合其他信息识别自然人的资料均属个人信息；其中行踪轨迹、生物识别、医疗健康及不满 14 周岁未成年人信息属于保护更严的敏感个人信息子集（个保法第 4、28、31 条）。'],
   [/^(去标识化|匿名化)$/i,'u1p-3','ai_new_051','去标识化与匿名化','去标识化指不借助额外信息无法识别具体个人；匿名化要求无法识别且不能复原（个保法第 73 条），两者法律标准不同。'],
   [/^(元数据)$/i,'u7h-7','ai_new_053','元数据','记录文件创建时间、拍摄设备、来源工具与编辑轨迹等属性信息的“关于数据的数据”，隐式 AI 标识常写入元数据。'],
   [/^(显式标识|隐式标识)$/i,'u7h-7','ai_ext_115','AI 生成内容标识','显式标识是用户能直接看见或听见的提示；隐式标识藏在文件元数据或数字水印里不易直接察觉。'],
   [/^(数字签名)$/i,'u7h-7','ai_new_052','数字签名','借助密钥验证记录由谁签署及签署后是否被改动的技术；签名有效只说明文件未改，不能证明画面里的事件真实发生。'],
   [/^(平方损失|均方误差|平均绝对误差|mse|mae)$/i,'u9h-6','ai_new_034','均方误差与平均绝对误差','单题差 2 的平方损失是 4；多题平方损失求平均得均方误差（MSE）；直接取每题差的绝对值求平均得平均绝对误差（MAE）。'],
   [/^(bpe)$/i,'u3h-6','ai_new_017','字节对编码','大语言模型最常用的子词切分算法（BPE），通过反复合并高频相邻字符对构造词表。'],
   [/^(数据分布漂移|分布漂移)$/i,'u9h-1','ai_new_023','分布偏移','模型上线后遇到的真实数据模样偏离了当初训练与测试时的数据分布，可能导致准确率明显滑坡。'],
   [/^(平均数|均值)$/i,'u10j-1',null,'数据流与有损压缩（均值合并说明）','把一组数值全部相加再除以个数得到均值；单靠均值无法反推原始各数，会抹平极端峰值。'],
   [/^(显卡)$/i,'x16','term-x16','图形处理器','搭载图形处理器（GPU）的硬件部件，擅长把大量互不依赖的同类运算交给众多计算单元同时并行处理。']
 ];
 for(const [re,uid,tid,label,desc] of controlledConcepts){
   if(re.test(q)){
     // Do not redirect an existing dictionary title to an older related topic.
     if(names[input.trim()])continue;
     const w=tid&&W[tid]?W[tid]:null;
     if(w)safetyMatches.push({...w,word:true,name:label,d:desc,badge:'精确概念',score:227});
     else if(U[uid])safetyMatches.push({unit:uid,name:label,d:desc,badge:'精确概念',score:227});
   }
 }
 if(/(心理|情绪|倾诉|焦虑)/.test(q)&&!/(情绪识别|情感计算)/.test(q)){const a=U['x13'];safetyMatches.push({unit:a.id,name:a.title,d:a.mechanism,badge:'安全提示',score:222})}
 if(/(评价学生|学生评价|直接打分|评语结论|评价结论)/.test(q)||(/评价/.test(q)&&(asksUse||/教师|老师|学生/.test(q)))){const a=U['u1j-1'];safetyMatches.push({unit:a.id,name:a.title,d:a.mechanism,badge:'评价规范',score:221})}
 if(/(白名单|进校准入|进校管理|代替.*回答|直接回答学生)/.test(q)){
   const exactTerm=searchIndex.find(r=>r.word&&r.name==='白名单准入');
   if(exactTerm&&/白名单|进校/.test(q))safetyMatches.push({...exactTerm,badge:'精确词条',score:226});
   const a=U['u1p-6'];safetyMatches.push({unit:a.id,name:a.title,d:a.mechanism,badge:'进校与教学规范',score:220});
 }
 if(/(学术诚信|作业诚信|抄袭|代写)/.test(q)){
   const exactAcad=searchIndex.find(r=>r.word&&r.name==='学术诚信');
   const exactHw=searchIndex.find(r=>r.word&&r.name==='作业诚信');
   if(/学术诚信/.test(q)&&exactAcad)safetyMatches.push({...exactAcad,badge:'精确词条',score:226});
   if(exactHw)safetyMatches.push({...exactHw,score:219});
 }
 const grades=[];
 if(!policyQuery&&asksUse&&tool&&!/(作弊|测验|开卷|考试|试卷|隐私|照片|上传|授权|署名|代写|抄袭|当自己的|读后感)/.test(q)){
   if(/高中|高[一二三123](?:年级)?|(?:十|十[一二]|10|11|12)年级|高中学段/.test(q))grades.push(2);
   if(/初中|初[一二三123](?:年级)?|[七八九789]年级|初中学段/.test(q))grades.push(1);
   if(/小学|小学学段/.test(q)||/(?:^|[^初高十1])[一二三四五六1-6]年级/.test(q))grades.push(0);
   if(/中小学/.test(q))grades.splice(0,grades.length,0,1,2);
   else if(/中学生/.test(q)&&!grades.length)grades.push(1,2);
   grades.sort((a,b)=>a-b)
 }
 if(grades.length){
   // Do not present a rule for generating new content as a ban on recognising existing material.
   const task=!/生成|作文|编故事/.test(q)&&[['文字识别',/识字|识别文字|文字识别/],['语音识别',/语音识别|听写|转写/],['图像分类',/图像分类/],['语音合成',/朗读/]].find(([,match])=>match.test(q));
   const rows=grades.map((j,i)=>{
      const section=books[2].sections[j];
      return {key:section.id,s:section.id,name:section.label+' · 生成式人工智能使用范围',d:section.quote+'。',kind:'使用指南',score:214-i}
   });
   if(task){
      const result=searchIndex.find(r=>r.name===task[0]);
      return [...safetyMatches,{...result,score:215},...rows.map(r=>({...r,kind:'对照指南'}))]
   }
   if(/作业|作文/.test(q))rows.push(searchIndex.find(r=>r.name==='作业诚信'));
   return [...safetyMatches,...rows]
 }
 if(safetyMatches.length){
   const rest=lookup(input).filter(x=>!safetyMatches.some(s=>(s.id&&x.id&&s.id===x.id)||(!s.id&&!x.id&&s.unit===x.unit)));
   return [...safetyMatches,...rest].sort((a,b)=>b.score-a.score)
 }
 const all=choices.concat(focusResults(input,lookup(input))).sort((a,b)=>b.score-a.score);
 if(!all.length&&unsupportedSense(input))return [];
 const heading=all[0]?.score===201?all[0]:null;
 const pair=contrastInfo(input);
 if(!pair||q.length>24&&!/对比|区别|比较|不同|一样吗|差别|区分|分别是|哪种|哪一个|哪个好/.test(q)&&all[0]?.score>=178.7)return all;
 if(!heading&&all[0]?.score>178.5&&all[0]?.score<181.2&&!pair.terms.includes(all[0]?.name)&&!/区别|怎么分|有何不同|分别|同一个|一回事|哪种|哪个|相比|联系|有啥不同/.test(q))return all;
 const exact=heading||all.find(x=>x.s===q);
 const head=exact?[...new Set([exact.name,...pair.terms])]:pair.terms;
 const lead=head.map((name,i)=>{
   const k=name===heading?.name?heading:comparisonWord[name]||searchIndex.find(x=>x.name===name);return k?{...k,score:224-i,correction:false}:null
 }).filter(Boolean);
 if(lead.length<2)return all;
 lead[0].comparison=pair.summary;
 lead[0].comparisonId=pair.code;
 return lead
}
function openGuide(key){
 if(typeof key!=='string'||!key)return;
 if(/^stage[012]$/.test(key)){
    const diff=page!=='atlas'||filterStage!==stageLabels[+key[5]];
    if(diff)push();
    page='atlas';railTab='index';filterStage=stageLabels[+key[5]];
    show();changePage(1);if(diff)saveRoute();else syncRoute();
    return
 }
 if(/^use[012]$/.test(key)){otherAction('ref',key,null);return}
 if(key.startsWith('book')){
   const next=Number(key.slice(4));
   if(page!=='docs'){push();page='docs';railTab='index';bookIndex=next;show();saveRoute()}
   else{bookIndex=next;otherPage();area.scrollTop=0;syncRoute()}
   return
 }
 if(page!=='atlas'){push();page='atlas';railTab='index';filterStage='';show();saveRoute()}
 else{filterStage='';otherPage();area.scrollTop=0;syncRoute()}
 if(key==='lit'){
   const el=document.createElement('div');el.className='wordnote';el.innerHTML='<span>'+primer+'</span>'+ib('dismissIntro','close','收起定义');$('.mapMast').after(el);arrive(el,5);return
 }
 if(key.startsWith('dimension')){
   const j=+key.slice(9),el=$('[data-group="'+j+'"]');
   el?.scrollIntoView({block:'nearest'});if(el)arrive(el,4);return
 }
 showGroup(key)
}
