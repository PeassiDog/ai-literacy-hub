/* A lookup gets one headline, one definition, and one foreground graphic. */
function borrowedFigure(word){
 const l=word.lens;
 if(l.kind==='plate')return {...U[l.source],animation:null,figure_text:l.alt||l.hint||word.illustration||U[l.source].figure_text};
 if(l.kind==='scene'||l.kind==='pair')return {order:1000+l.n,id:word.id,title:word.name,word,figure_text:l.alt};
 return null
}
function mountedPlate(){
 const id=$('.entryPage')?.dataset.term;
 return id&&W[id]?borrowedFigure(W[id])||article:article
}
function starKey(){
 return glossary?.id||article.id
}
function headingTerm(w){
 const jump=w.id==='basic-knn'?btn('jumpExperiment:vote',icon('sliders',16)+'试试邻居投票'+icon('go',15),'quickTry'):'';
 const en=typeof enTag==='function'?enTag(w):'';
 const aliases=typeof enAliasesStrip==='function'?enAliasesStrip(w):[];
 const aliasRow=aliases.length?'<div class="aliasStrip"><span>常见别名：</span>'+aliases.map(x=>'<em>'+esc(x)+'</em>').join('')+'</div>':'';
 return '<header class="wordnote entryTerm"><h1>'+esc(w.name)+(en?'<span class="titleEn">'+esc(en)+'</span>':'')+'</h1>'+aliasRow+'<p class="lede">'+linkTerms(w.d,U[w.unit],3,w.name,w.id)+'</p>'+jump+'</header>'
}
function termObservation(w,short=false){
 const detail=(short?'':w.illustration)||w.lens.hint;
 return detail?'<div class="termObservationBlock">'+renderProse(detail)+'</div>':''
}
function matchTerm(w){
 const id=w.lens.pair,[l,r]=comparisons[id-1];
 const other=l===w.name?r:l;
 const target=names[other];
 return target?btn('term:'+target.id,'对比查看 '+esc(other)+icon('go',15),'readMate'):''
}
const usefulNeighbours={
 '梯度下降':['梯度','学习率','损失函数','迭代'],'梯度':['损失函数','梯度下降','反向传播'],
 '学习率':['梯度','梯度下降','超参数'],'迭代':['批次','训练轮次','批大小'],'批次':['批大小','超参数','迭代'],'训练轮次':['批大小','迭代','模型训练'],
 '交叉熵':['概率','损失函数','Softmax'],'逻辑回归':['二分类','S 型函数','分类阈值'],'S 型函数':['逻辑回归','激活函数'],
 'Softmax':['概率','注意力机制','温度参数'],'温度参数':['Softmax','概率','采样'],'反向传播':['权重','损失函数','梯度','梯度下降'],
 '随机森林':['决策树','集成学习','分类'],'集成学习':['随机森林','决策树'],'卷积':['卷积核','像素','池化'],'池化':['卷积','像素','卷积神经网络'],
 '卷积核':['权重','卷积','像素'],'特征缩放':['距离度量','K 近邻','特征'],'支持向量机':['分类','回归','特征缩放'],
 '使用许可':['授权范围','知识产权','贡献声明'],'作业诚信':['考试规则','贡献声明','自主判断'],'考试规则':['作业诚信','开放式生成'],
 '错误率':['准确率','混淆矩阵','漏报'],'数据增强':['过拟合','训练数据','测试数据'],
 '缺失值':['数据质量','数据清洗','样本'],'数据':['样本','数据集','数据标签'],'音频采样率':['频率','声波波形','采样'],
 '图生图':['文生图','扩散模型','噪声'],'图像分类':['目标检测','图像特征','计算机视觉'],
 '语义分割':['实例分割','像素','目标检测'],'人脸识别':['目标检测','个人隐私','规则判断'],
 '余弦相似度':['向量表示','向量维数','向量检索'],
 '采样':['概率','下一词元预测','温度参数'],'传感器':['机器人','语音助手','自动化'],
 '参数':['权重','模型训练','偏置项','超参数'],'数据偏差':['选择偏差','数据质量','算法偏见'],
 '批大小':['批次','迭代','训练轮次'],'大语言模型':['词元','语言模型','提示词'],'感知机':['神经元','权重','偏置项','二分类'],
 'F1 分数':['精确率','召回率','分类阈值','混淆矩阵'],'受试者工作特征曲线':['分类阈值','F1 分数','误报','漏报'],
 '过度自信':['置信度','期望校准误差','温度缩放'],'期望校准误差':['置信度','过度自信','温度缩放'],
 '联邦学习':['个人隐私','数据脱敏','差分隐私'],'差分隐私':['数据脱敏','联邦学习','个人隐私'],
 '局部最优':['损失函数','梯度下降','学习率'],'开放权重':['开源许可','本地部署'],
 '提示词':['提示工程','大语言模型','上下文'],'提示工程':['提示词','上下文管理','结构化输出'],
 '工具调用':['函数调用','智能体','模型上下文协议'],'函数调用':['工具调用','应用程序编程接口','智能体'],
 '信息茧房':['过滤气泡','推荐系统','反馈回路'],'过滤气泡':['信息茧房','推荐系统'],
 '专用人工智能':['弱人工智能','通用人工智能'],'弱人工智能':['专用人工智能','强人工智能'],
 '文字识别':['光学字符识别','计算机视觉'],'光学字符识别':['文字识别','计算机视觉'],
 '模型迎合':['确认偏误','后训练','奖励投机'],'奖励投机':['强化学习','累积回报与延迟奖励','模型迎合'],
 '后训练':['预训练','微调','可验证奖励强化学习'],'类别失衡':['准确率','召回率','精确率与召回率曲线'],
 '模型上下文协议':['智能体间通信协议','应用程序编程接口','工具调用'],
 '智能体间通信协议':['模型上下文协议','多智能体协同','应用程序编程接口'],
 '语音克隆与身份核验':['实时换脸防骗核验','声音权益与可识别性','深度伪造'],
 '发布 AI 生成内容的声明义务':['AI 生成内容标识','AI 作品原创贡献声明','数字水印'],
 'AI 陪伴与虚拟亲密关系':['拟人化','智能学伴','人的主导权'],
 '智能体结果验收':['智能体','图形界面智能体','执行沙箱'],
 '基准测试与多维评测':['基准污染','效果评估','模型卡'],
 '自动化':['人工智能','规则判断','机器人'],
 '拟人化':['AI 陪伴与虚拟亲密关系','图灵测试','人的主导权'],
 '多轮研究助手':['生成式搜索与逐句核查','智能体','模型幻觉'],
 '编程智能体':['智能体结果验收','执行沙箱','回归测试'],
 '精确率与召回率曲线':['精确率','召回率','类别失衡','F1 分数'],
 'AI 低质内容':['合成数据','AI 生成内容标识','深度伪造'],
 'AI 写作检测与误判':['模型幻觉','学术诚信','交叉核验'],
 '生成式搜索与逐句核查':['检索增强生成','模型幻觉','交叉核验'],
 'AI 作品原创贡献声明':['发布 AI 生成内容的声明义务','AI 生成内容标识','作业诚信'],
 '科学智能':['大模型','预测','机器学习'],
 '数字人':['深度伪造','AI 生成内容标识','语音合成'],
 '认知自治':['能力依赖','人的主导权','自主判断'],
 '大模型盲测竞技场':['基准测试与多维评测','模型迎合','基准污染'],
 '数字永生与 AI 复活伦理':['AI 陪伴与虚拟亲密关系','声音权益与可识别性','个人隐私'],
 '智能体记忆投毒与后门攻击':['记忆机制','提示词注入','最小权限原则'],
 'AI 爬虫与退出训练':['知识产权','数据采集','个人隐私'],
 '穿戴式 AI 与智能眼镜隐私边界':['个人隐私','人脸识别','敏感个人信息'],
 'AI 音乐与 3D 生成':['扩散模型','内容生成','AI 生成内容标识'],
 '伪对齐':['奖励投机','模型迎合','模型对齐'],
 '端侧模型':['本地部署','知识蒸馏','模型量化'],
 '校园 AI 恶搞与侵权边界':['深度伪造','个人隐私','未成年人与自动化商业营销'],
 'AI 钓鱼消息与可疑二维码':['语音克隆与身份核验','深度伪造','信息来源'],
 'AI 对话分享链接与撤销范围':['访问控制','数据脱敏','记忆机制'],
 '数据劳动与内容审核':['数据标注','行业转型','就业结构','算法公平']
};
function wordNumbers(w){
 if(w.lens.plot!=='scaling')return '';
 const rows=[
   ['待测目标果','4.4','2.6','—','—'],
   ['甲果','4.5','2.5','0.141（更近）','1.005'],
   ['乙果','4.4','2.3','0.300','0.300（反超）']
 ].map(r=>'<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td></tr>');
 return '<table class="sampleTable"><caption>水果尺度对照表 · 仅改直径单位即可反转排序</caption><thead><tr><th scope="col">水果</th><th scope="col">直径（厘米）</th><th scope="col">甜度分</th><th scope="col">直径用厘米（未缩放距离）</th><th scope="col">直径换毫米后距离</th></tr></thead><tbody>'+rows.join('')+'</tbody></table><p>计算直线距离时把两项差值平方相加再开方：厘米与甜度直接算，甲果距离 √(0.1²+0.1²)≈0.141，比乙果 0.300 更近；只把直径换成毫米乘 10 后，甲果直径差放大成 1.0，距离涨到 √(1.0²+0.1²)≈1.005，乙果反而显得更近。</p>'
}
function termRelatedBlock(w,a,compare=false){
 const guides=usefulNeighbours[w.name];
 const relatedWords=(guides?guides.map(k=>names[k]):a.terms.map(k=>W[k])).filter(t=>t&&t.id!==w.id&&(guides||t.name!==a.title)).slice(0,4);
 const pair=compare?comparisons[w.lens.pair-1]:null;
 const siblings=relatedWords.filter(v=>!pair||!pair.includes(v.name));
 return siblings.length?'<div class="otherTerms"><small>相关词条</small>'+siblings.map(t=>btn('term:'+t.id,esc(t.name),'wordChip')).join('')+'</div>':''
}
function wordHasDiagram(w){
 if(!w)return false;
 // article and step entries also show the figure of the parent lesson.
 return !!mediaFor(null,w)||(w.lens?.kind!=='text'&&!!U[w.unit])
}
function termReading(w,a){
 const isText=w.lens.kind==='text';
 const hasTrial=!isText&&typeof hasTrialFigure==='function'&&hasTrialFigure(w);
 const art=(isText||hasTrial)?null:borrowedFigure(w),compare=w.lens.kind==='pair';
 const ownMedia=(isText||hasTrial)?null:mediaFor(null,w);
 const ownAlt=w.lens?.mediaWord?(w.lens.alt||w.lens.hint||w.d):(ownMedia?.summary||w.d);
 const extra=isText?'':(hasTrial?renderTrialFigure(w):(ownMedia?renderMediaFigure(ownMedia,w.name+'：'+ownAlt):explainPlate(art)));
 const detail=w.illustration&&w.illustration!==w.lens.hint?w.illustration:'';
 const guide=hasTrial&&window.trialGuide?.(w);
 const text=guide?'<div class="termObservationBlock">'+renderProse(guide)+'</div>':termObservation(w,true);
 const pol=w.lens.plot||w.lens.policy;
 const actionsRow=(compare?matchTerm(w):'')+(pol==='policy'?btn('ref:rule123','学生使用规范原文'+icon('go',15),'readMate'):pol==='excerpt'?btn('ref:I04h','高中学段原文'+icon('go',15),'readMate'):'');
 const src=art?.example_proof;
 const more=termRelatedBlock(w,a,compare);
 const course=pol==='policy'?bookCaption(books[2].title):pol==='excerpt'?bookCaption(books[0].title):'';
 const dataFold=(detail||course||src||w.lens.plot==='scaling')?'<details class="foldPanel termNoteFold"><summary>'+icon('list',17)+(detail?'补充说明与数据核验':'图解说明与数据依据')+icon('down',16)+'</summary><div class="foldBody">'+
    (detail?renderProse(detail):'')+wordNumbers(w)+
    (course?'<p class="cnProse">'+course+'</p>':'')+(src?'<div class="rigorBox"><h3>'+esc(src.kind)+' · '+esc(src.origin)+'</h3>'+renderProse(src.note)+'</div>':'')+
    '</div></details>':'';
 const c=K[a.cell];
 const opening=btn('openInAtlas:'+a.id,'<span class="bridgeArt">'+icon(hasAnimMedia(a)?'film':'book',22)+'</span><span class="bridgeTitle"><small>所属知识点 · '+esc(a.section)+'</small><b>'+esc(a.title)+'：'+esc(a.question)+'</b></span>'+icon('go',18),'toArticle','在知识图谱中阅读'+esc(a.title));
 return headingTerm(w)+readingRule(a)+extra+(art?.id?pronunciationRow(art):'')+text+(actionsRow?'<div class="termActionRow">'+actionsRow+'</div>':'')+opening+more+
   '<div class="quick" hidden></div><div class="articleFolds">'+dataFold+academicRefs(a,c,w)+'</div>'
}
function entryPage(a,w){
 const chapTip=!w&&typeof chapterBeginnerTip==='function'?(a.id==='u3p-5'?chapterBeginnerTip(1,'entryChapTip'):a.id==='u3h-1'?chapterBeginnerTip(2,'entryChapTip'):''):'';
 const artEn=!w&&typeof enTag==='function'?enTag(a):'';
 let header=chapTip+'<h1>'+headingFor(a)+(artEn?'<span class="titleEn">'+esc(artEn)+'</span>':'')+'</h1><p class="lede">'+linkTerms(a.definition,a,2)+'</p>';
 const c=K[a.cell],d=a.animation&&typeof scenes!=='undefined'?scenes[a.animation]:null;
 const ownWordMedia=w?mediaFor(null,w):null;
 if(w&&typeof hasTrialFigure==='function'&&hasTrialFigure(w))return termReading(w,a);
 if(w&&!ownWordMedia&&['plate','pair','scene','text'].includes(w.lens.kind))return termReading(w,a);
 if(w&&ownWordMedia&&['plate','pair','scene'].includes(w.lens.kind))return termReading(w,a);
 if(w)header=headingTerm(w);
 const skipNm=w?w.name:'',skipId=w?w.id:'';
 const chapterTitle=w?'所属知识点：'+esc(a.title):'背后的原理';
 const lead=w&&w.name!==a.title&&a.definition!==w.d?'<p class="topicIntro">'+linkTerms(a.definition,a,2,skipNm,skipId)+'</p>':'';
 const pageMedia=mediaFor(a,w);
 const fromStep=w?.lens.kind==='step';
 const cueJump=!pageMedia&&fromStep&&d&&w.lens.step>1?'<div class="termActionRow">'+btn('jumpCue:'+(w.lens.step-1),icon('play',14)+'直达本词讲解（第 '+w.lens.step+' 步）','quickTry')+'</div>':'';
 const setup=fromStep?termObservation(w,true)+cueJump:'';
 const spoken=w&&!fromStep?termObservation(w):'';
 const moreTerms=w?termRelatedBlock(w,a,false):'';
 const examplesHtml=Array.isArray(a.example)&&a.example.length?'<div class="lifeExamples"><h3>生活过程拆解</h3><ol class="sequenceNotes">'+a.example.map((e,j)=>'<li><i>'+(j+1)+'</i><span>'+linkTerms(e,a,2,skipNm,skipId)+'</span></li>').join('')+'</ol></div>':'';
 const rigorHtml=(a.rigor_note?'<div class="rigorBox"><h3>严谨补充</h3>'+renderProse(a.rigor_note,a,3,skipNm,skipId)+'</div>':'')+
   '<div class="checkBox"><h3>自测核对</h3><p class="checkQ">'+readingText(a.check)+'</p><p class="checkA">'+readingText(a.answer)+'</p></div>';
 const rigorFold='<details class="foldPanel rigorFold"><summary>'+icon('list',17)+'严谨补充与自测核对'+icon('down',16)+'</summary><div class="foldBody">'+rigorHtml+'</div></details>';
 const visualBlock=pageMedia?renderMediaFigure(pageMedia,(w?w.name:a.title)+'：'+(ownWordMedia?(ownWordMedia.summary||w.d):(a.figure_text||a.definition)))+pronunciationRow(a):(d?movie(d):explainPlate(a)+pronunciationRow(a));
 return header+readingRule(a)+setup+visualBlock+spoken+
  '<section class="how">'+practice(a)+'<h2>'+chapterTitle+'</h2>'+lead+renderProse(a.mechanism,a,4,skipNm,skipId)+examplesHtml+'</section>'+moreTerms+
  '<div class="articleFolds">'+related(a,skipId)+rigorFold+references(a,c)+academicRefs(a,c,w)+'</div>'
}
