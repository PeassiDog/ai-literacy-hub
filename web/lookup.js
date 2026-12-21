/* Browser-only data. No search term leaves this file. */
const DATA=window.__CORPUS_DATA__||JSON.parse(document.getElementById('corpus').textContent);
const {words,articles,sections,cells,books}=DATA;
const by=(xs,k)=>Object.assign(Object.create(null),Object.fromEntries(xs.map(a=>[a[k],a])));
const U=by(articles,'id'),W=by(words,'id'),K=by(cells,'key'),names=by(words,'name');
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
const short=s=>s.replace(/^(请问|我想知道|请解释|请介绍|帮我查一下|什么叫做|什么叫|什么是|怎样理解|怎么理解|为什么|如何使用|怎么用)/,'').replace(/(是个啥|是啥意思|啥意思|是啥|到底是什么|有什么用|是怎么工作的|是干什么的|做什么用|怎么理解|这个词|指的是什么|什么原理|是什么意思|是什么|什么意思|怎么用|的定义|的意思|的原理|有何区别|有哪些|吗|呢|啊)$/,'');
const phrase=[
 ['位置隐私',/(导航|地图|位置|定位).*(知道|跟踪|记录|权限|在哪|坐标|在哪儿|看到|隐私)|定位权限|跟踪.*(位置|行踪)/],
 ['安全退出',/退出.*(登录|账号|帐户|账户|帐号|登[录陆])|登出|(公用|公[共用]|共享).*(电脑|平板|设备).*(退出|下线|清除)/],
 ['最少收集',/(收集|获取|需要|索取).*(信息|数据|权限).*(多少|范围|必要|全部|合适)|权限.*(必要|过多|太多|该不该|合理)/],
 ['个人隐私',/((人脸|照片|身份证|住址|姓名|家庭信息|隐私|手机号|学生信息).*(上传|发出|发到|传上|传给|发给|提供给)|要不要.*(拍脸|给姓名|告诉.*住址))/],
 ['开源许可',/(开源|源码|源代码|软件).*(商用|使用|许可|收费|免费|随便|修改|授权)|开源.*能/],
 ['申诉与纠错',/申诉|给.*打错分|自动(评分|打分|评价).*(错|复核|公平|问题|不对)|谁.*(负责|赔偿|纠正)/],
 ['能力依赖',/依赖|一直(靠|让).*(ai|机器|帮)|不会思考|不用脑子|靠.*(答题|AI).*思考/i],
 ['选择偏差',/(样本|数据|测试).*(全是|全都|只有|都是).*(不公|男生|女生|人群|差别|偏差)|只问.*(人|同学)|样本.*代表/],
 ['算法偏见',/不公平|歧视|有偏见/],
 ['相关与因果',/因果|相关.*(引起|导致|造成|原因)|巧合.*(表明|说明)/],
 ['深度伪造',/(变声|声音|图片|语音|换脸|视频|照片).*(造假|辨伪|假冒|假扮|辨真假|真伪|是真的)|合成.*(骗|冒充)/],
 ['交叉核验',/(查|辨|分|看|判断|验证|辨认).*(真假|真伪|是不是真的)|查.*出处/],
 ['计算耗电',/电费|耗电|费电|用电(?!脑)|能源消耗/],
 ['泛化',/(新图|新照片|新数据|新例子|没见过|不同样本).*(测|准|效果|正确|表现|检验)|如何.*检验.*(新|准确)/],
 ['反向传播',/(权重|参数).*(如何|怎么|怎样|为什么).*(调|改|变|更新)|怎么.*更新.*(权重|参数)/],
 ['相似度',/(文字|句子|意思|数字|向量).*(相似|相近|类似|接近)|相似.*怎么(看|算)/],
 ['限制条件',/(只按|只能用|仅按|严格按照|只根据|不能超出|完全根据).*(材料|资料|原文|文件|要求|内容)/],
 ['原型设计',/(做个|先做|简单|简易|做一个).*(试用|小样|初版|雏形)|找.*(同学|用户).*试用/],
 ['强化学习',/(给|得到|就能|做对|做好|答对|奖励).*(加分|奖赏|奖励|扣分)|训练.*(奖励|回报|得分)/],
 ['流程图',/流程图|程序.*(循环|判断)|循环.*(条件|顺序)|条件.*(循环|顺序)/],
 ['扩散模型',/(文字|一句话|写|描述|说|提示).*(画|图像|图片|生成图)|画出.*(一张|图)|根据.*文字.*图/],
 ['图像分类',/(照片|图片|图像).*(猫|狗|动物|属于|哪一类|是什么|种类)|认(出|得).*(图|照片).*(猫|狗|是什么)|照片.*分(类|辨)/],
 ['语音识别',/(声音|口述|说的|说话|录音|说完|讲话|听).*(打成字|写成|转文字|转成文字|变成文字|转成字|变成字|打字|形成文字|写下来|字幕)/],
 // Spoken questions. Specific operations are ranked before a broad subject like "AI".
 ['考试规则',/考试|测验.*能.*(ai|用)|考试.*作弊/],
 ['作业诚信',/(代做|代写|帮.*写).*(作业|作文)|ai.*(作业|作文).*(行不行|能|抄|可以|算)/],
 ['开放式生成',/(小学|中学生|初中|高中|低年级|未成年|小孩|儿童|孩子).*(生成式|开放式|大模型|写文章|写故事|写作文|编故事|画图|画画|生成内容)/],
 ['个人隐私',/((照片|人脸|隐私|个人信息|身份证|作业照片|家庭地址|手机号|住址|姓名|家里地址).*(传给|上传|传到|能传|发给|发到|可以发|能发|会泄|给ai|给模型|能给)|上传.*(同学|人脸|照片|自拍|信息|证件)|能.*给.*看.*(照片|人脸|信息)|隐私.*(风险|保护|问题)|泄露.*(信息|隐私))/],
 ['知识产权',/版权|署名|著作权|转载.*(许可|授权|图片)|引用.*(图|作品)|AI作品.*谁/i],
 ['工作任务变化',/抢.*(工作|饭碗|职业|岗位)|工作.*(没了|没啦|消失|取代|代替)|以后.*(失业|没工作)/],
 ['能力依赖',/依赖.*(ai|机器|工具)|(影响|损害|降低).*(学习|思考能力)|变(懒|笨)|不愿.*动脑|越用越(笨|懒)|不用.*(思考|动脑)/],
 ['计算耗电',/耗费.*电|用多少.*电/],
 ['环境成本核算',/环境.*(影响|污染|危害)|生态.*(代价|污染)|耗费.*资源|消耗.*资源/],
 ['算法偏见',/(ai|机器|模型|算法|人工智能).*(偏见|歧视|公平|不公)|男女.*差别|算法不平等|算法歧视/],
 ['信息茧房',/(刷到|推荐|刷的|推送|看到).*(重复|相同|同一|类似|一种|一样|越来越|越来|单一)|越.*越像/],
 ['智能推荐',/(猜你|知道我|推给我|推荐.*视频|视频.*推荐|推送我|为什么.*推荐|知道.*喜欢|给我.*推荐|首页.*推荐)/],
 ['信息失真',/越传越|传.*变(味|样)|传播.*失真|转述.*(出错|变)|断章取义/],
 ['深度伪造',/(视频|照片|换脸|假声音|声音|图片).*(真假|造假|伪造|真伪|假的)|假.*(视频|音频|照片)|以假乱真/],
 ['交叉核验',/查证|求证|信息.*核实|核实.*(引用|文献|来源|原文|消息|出处|资料)|辨别.*(消息|新闻)|怎么.*(验证|查证|判断).*(答案|消息|新闻|是真是假)/],
 ['模型幻觉',/幻觉|乱编|乱讲|瞎说|瞎答|胡说|胡扯|骗我|编造|瞎编|编.*(故事|假|论文|文献)|答案.*(对吗|靠谱吗|真|可信)|回答.*(是真|可信吗|靠谱吗|可靠)|凭空.*(说|编)|不懂装懂|信口开河/],
 ['置信度',/(模型|ai|机器).*(把握|确信|确定吗|多大信心)|多.*把握|可信分数/],
 ['错误率',/错误率|出错率|算.*错.*比例/],
 ['智能推荐',/(首页|推荐|短视频|购物软件).*(不同|不一样)/],
 ['采样',/(每次|相同|同一|两次|同样|重复问).*(不一样|不同|变了|随机|变化)/],
 ['上下文窗口',/聊.*(忘|太长|记不住)|忘(记|了).*(前|刚|说过|之前|开头)|记不住.*(聊天|前|之前|开头|刚|内容)|对话.*太长|上下文.*(上限|超出|不够)|输入太长/],
 ['下一词元预测',/自动续写|怎么续写|为什么.*续写|怎么.*接着写|下一个(词|字)|预测下(一|个)/],
 ['大语言模型',/(ai|模型|机器).*(写作|写文章|写诗|写出|文章怎么写|怎么写作文|写论文)/],
 ['聊天机器人',/机器人.*聊|聊.*机器人|和谁.*聊天/],
 ['多模态模型',/多模态|(语音|文字|图|声音|音频).*(图|语音|文字|声音|音频).*(一起|同时|结合|合在一起)|看图回答/],
 ['目标检测',/(识别|图像|检测|图片|物体).*(框出|位置|定位|在哪里)|框出.*(物|人|车)/],
 ['文字识别',/(认字|识字|识别图片中的字|图中取字|图片取字|照片取字|扫描.*文字|读出.*图.*字|图片.*变.*文字)/],
 ['语音合成',/朗读|把字读|把文字读|文字(变成|变)(声音|语音)|读出来|让.*(读书|念出|念书|朗读)|语音播报/],
 ['语音识别',/(听懂|听清|听出).*(我说|说的话|发音|语音)|(说话|录音|语音|声音|说的|口语).*(文字|字幕|打字|转字)|声音.*识别/],
 ['自然语言处理',/(听得懂|听懂|读懂|看懂|理解).*(人(说的)?话|人类语言|句子|语言|说的意思|意思)|语言处理/],
 ['图灵测试',/(机器|ai|人工智能).*像人(吗|类吗)|分(不)?清.*人.*机器/],
 ['通用人工智能',/(会不会|能不能|ai会|ai能|机器会).*(想事情|思考|有意识|自己想|有感情)|人一样思考/],
 ['自动化',/自动开|定时(器|开关|开灯)|普通程序|和程序.*(不同|区别)|算不算ai|自动化.*(区别|不同)/],
 ['过拟合',/(在训练|训练|练习|原题|旧题).*(换|一变|新图|没见过|新题|没学过).*(错|差|不行|不会|失误)|背答案/],
 ['无监督学习',/(不给|没有|没给|不带|不告诉).{0,6}(标签|答案)|没有人教.*学/],
 ['监督学习',/(带|有|给了)(正确|标准|参考)?(答案|标签)(的|怎么|去)?(学习|学)|怎么纠错/],
 ['强化学习',/奖(励|惩).*(学习|行动|训练|分数)|试错学习|根据.*得分.*学/],
 ['聚类',/怎么分组|自动分组|分成几堆|相似.*分组|相近.*分组/],
 ['提示词',/提示词|prompt|提问.*注意|问ai.*(怎么|注意|技巧)|给.*(ai|模型).*(要求|表达|下指令|命令|说清|指示)|如何.*写.*指令/],
 ['任务分解',/拆任务|任务.*(拆|分解)|拆分.*(任务|工作)|分成.*小任务/],
 ['人工智能',/^(智能|人工智能|ai)(是什么|是啥|是啥意思|如何工作|怎么工作|是什么东西|有啥用|是做什么用的)?$|^(ai|人工智能).*(做些什么|做哪些|怎么运作|如何运作|干些啥)/],
 ['作业诚信',/代写|写作业|抄作业|帮.*(作业|作文)/],
 ['工作任务变化',/取代|替代人|代替人|抢工作|替代老师|代替老师|失业/],
 ['信息茧房',/越刷.*越|刷到.*像|视频.*相似|都推一样/],
 ['推荐算法',/算法推荐|推荐内容|推荐原理|推送算法/],
 ['扩散模型',/图像生成|图片生成|画一张图|ai作画/],
 ['数据安全',/信息安全|数据保护|泄密/],
 ['提示词',/跟ai.*(说|聊|对话|沟通)|如何对话|和ai对话/],
 ['交叉核验',/是真是假|虚假信息|判断真伪|真假消息|辨别谣言/],
 ['模型训练',/模型如何训练|ai如何训练|ai是怎么训练/],
 ['监督学习',/监督.*无监督/],
 ['人工智能',/(?:ai|人工智能)(?:到底|还|可以|都|主要|究竟)*(?:能|可以)?(?:用来)?(?:干啥|做啥|干什么|做什么|有哪些用处|是干什么的|有什么用|做哪些事|有什么功能)/],
 ['识别错误',/(ai|人工智能).*(出错|会错|不准确|认错)/],['模型训练',/(训练ai|ai怎么训练|怎么训练模型|模型怎么训练|如何训练ai)/],
 ['提示词',/如何用ai|怎么用ai|如何使用ai|我该怎么用|怎么让ai/],
 ['图像分类',/^图片识别$|^分类识图$/],['权重',/^quanzhong$/],
 ['算法与模型',/算法.*模型.*区别|模型.*算法.*区别/],
 
 ['语音识别',/把?(语音|录音|声音).*(字|文|字幕)|听写|自动字幕/],
 ['语音合成',/(字|文本|文字).*(朗读|声音|语音|音频)|配音/],
 ['文字识别',/(照片|截图|图片|扫描).*(转文字|提取文字|取字|文字|识字)|手写识别|识别手写字|手写文字/],
 ['提示词',/(怎么|如何).*(提问|问ai|写提示|给ai下命令)/],
 ['模型幻觉',/(瞎编|编造|胡说|乱说|编的|胡编|假答案|会说错|撒谎|一本正经|说谎|答错|靠不靠谱)/],
 ['扩散模型',/(画画|画图|绘画|生成图|ai画|生成一幅|文生图)/],
 ['智能推荐',/(知道我|猜你喜欢|老给我推|老是推荐)/],['信息茧房',/(越刷|总是刷|总推|越看越像|相似的视频)/],
 ['过拟合',/训练.*(差|错)|死记|换.*就错/],['个人隐私',/(隐私|个人信息|泄露个人|照片能不能传|上传照片)/],
 ['机器学习',/(机器|ai|人工智能).*(学会|怎么学|如何学|学习)/],['数据标注',/打标|怎么标注|标记数据/],['安全可控',/(ai|人工智能).*安全|安全风险/],['信息茧房',/資訊繭房/],['GPT',/^gtp$/],['深度伪造',/假视频|假声音|换脸|冒充/],
 ['交叉核验',/辨别真假|核实信息|怎样核实|怎么判断真假|如何判断真假/],['考试规则',/考试.*(ai|用)|作弊/],
 ['图像分类',/(看懂|识别).*(图|物)|怎么认图/],['训练集',/数据.*分.*份/],['图灵测试',/像人一样/],
 ['人工智能',/ai入门|ai到底|人工智慧|零基础|ai通识|了解ai/],['准确率',/准确率.*(区别|召回|精确)|精确率.*(区别|召回|准确)/]
];
function distance(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 if(max===1){
  if(a.length>b.length)[a,b]=[b,a];
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(i===a.length)return b.length-a.length;
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1)?1:2;
  if(a.slice(i+1)===b.slice(i+1))return 1;
  return a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)?1:2
 }
 let prev=Array.from({length:b.length+1},(_,i)=>i),penult=[],row=[];
 for(let i=1;i<=a.length;i++){
  row[0]=i;let min=i;
  for(let j=1;j<=b.length;j++){
   let n=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n=Math.min(n,penult[j-2]+1);
   min=Math.min(min,n);row[j]=n
  }
  if(min>max)return max+1;
  const reuse=penult;penult=prev;prev=row;row=reuse
 }
 return prev[b.length]
}
/* Curated bilingual English tags for high-frequency everyday AI terms & acronyms.
   Plain everyday Chinese words (e.g. 输入、样本、作业诚信) remain clean pure Chinese. */
const EN_LABEL_WORDS={
 'ai_d2_i03_p_001':'AI','ai_d2_i03_p_002':'ASR','ai_d2_i03_p_005':'ML','ai_d2_i03_h_004':'GenAI',
 'ai_d2_i03_h_005':'LLM','ai_d2_i03_h_006':'Token','ai_d2_i03_h_007':'Embedding','ai_d2_i03_h_008':'Attention',
 'ai_d2_i03_h_009':'Context Window','ai_d2_i03_h_012':'Pre-training','ai_d2_i03_h_013':'Fine-tuning',
 'ai_d2_i03_h_014':'Multimodal','ai_d2_i03_h_015':'RAG','ai_d2_i03_h_016':'Hallucination',
 'ai_d2_i03_h_017':'Confidence','ai_d2_i03_h_018':'Calibration','ai_d2_i03_h_001':'Neural Network',
 'ai_d2_i03_h_002':'Deep Learning','ai_d3_i06_p_002':'Prompt','ai_d3_i06_j_006':'Agent',
 'ai_d3_i06_h_002':'Context Engineering','ai_d3_i07_h_007':'Deepfake','ai_d3_i07_h_008':'C2PA',
 'ai_d4_i09_h_006':'Loss Function','ai_d4_i09_h_007':'Underfitting','ai_d4_i09_h_008':'Overfitting',
 'ai_d4_i09_h_009':'Confusion Matrix','ai_d4_i09_h_010':'Accuracy','ai_d4_i09_h_011':'Precision',
 'ai_d4_i09_h_012':'Recall','ai_d4_i09_h_013':'Threshold','term-x02':'TTS','term-x04':'CV',
 'term-x05':'NLP','term-x06':'AGI','term-x07':'Turing Test','term-x09':'Diffusion',
 'term-x13':'Chatbot','term-x15':'Knowledge Graph','term-x16':'GPU','term-s19':'Tokenizer',
 'term-s20':'Embedding','reader-000':'CNN','reader-011':'Batch','reader-012':'Epoch',
 'reader-014':'Gradient Descent','reader-015':'Backprop','reader-021':'Early Stopping',
 'reader-029':'GAN','reader-035':'ReLU','reader-041':'Positional Encoding','reader-042':'Self-Attention',
 'reader-048':'Vector Search','term-v4-npu':'NPU','term-v4-cpu':'CPU','term-v4-temp':'Temperature',
 'basic-rnn':'RNN','basic-lstm':'LSTM','basic-svm':'SVM','basic-rlhf':'RLHF',
 'ai_ext_007':'VAD','ai_ext_011':'OCR','ai_ext_013':'Pose Estimation','ai_ext_015':'IoU',
 'ai_ext_017':'NER','ai_ext_018':'NLU','ai_ext_019':'OOD','ai_ext_028':'PCA',
 'ai_ext_037':'XAI','ai_ext_040':'Reasoning Model','ai_ext_042':'Perplexity','ai_ext_043':'Beam Search',
 'ai_ext_046':'Multi-Head Attention','ai_ext_047':'Encoder-Decoder','ai_ext_048':'Residual Connection',
 'ai_ext_049':'LayerNorm','ai_ext_050':'MoE','ai_ext_052':'ICL','ai_ext_053':'SFT','ai_ext_054':'LoRA',
 'ai_ext_055':'Alignment','ai_ext_056':'Distillation','ai_ext_057':'Quantization','ai_ext_059':'Model Collapse',
 'ai_ext_062':'VLM','ai_ext_064':'Latent Space','ai_ext_069':'Vector DB','ai_ext_070':'Rerank',
 'ai_ext_074':'ECE','ai_ext_081':'Cross-Validation','ai_ext_087':'ROC','ai_ext_089':'Prompt Engineering',
 'ai_ext_090':'System Prompt','ai_ext_091':'Zero-shot','ai_ext_092':'Few-shot','ai_ext_094':'CoT',
 'ai_ext_095':'Structured Output','ai_ext_098':'HITL','ai_ext_099':'Function Calling','ai_ext_100':'MCP',
 'ai_ext_102':'Multi-Agent','ai_ext_128':'Prompt Injection','ai_ext_129':'Jailbreak','ai_ext_130':'Red Teaming',
 'ai_ext_131':'Guardrails','ai_ext_132':'Data Poisoning','ai_ext_133':'Federated Learning',
 'ai_ext_134':'Differential Privacy','ai_ext_142':'Embodied AI','ai_ext_143':'World Model',
 'ai_ext_147':'Open Weights','ai_ext_149':'Model Card','ai_ext_151':'On-device AI',
 'term-x17':'Reward Hacking','term-x18':'Post-training','term-x19':'BFS / DFS','term-x20':'Class Imbalance',
 'term-x23':'Sycophancy','term-x29':'Benchmark','ai_new_008':'RLVR','ai_new_012':'MLM',
 'ai_new_013':'ControlNet','ai_new_015':'Chunking','ai_new_016':'Test-time Scaling','ai_new_017':'BPE',
 'ai_new_020':'TF-IDF','ai_new_021':'Causal Mask','ai_new_022':'Seed','ai_new_024':'Scaling Laws',
 'ai_new_025':'Dropout','ai_new_026':'Inverted Index','ai_new_031':'One-hot','ai_new_034':'MAE / MSE',
 'ai_new_036':'PR Curve','ai_new_037':'Computer Use','ai_new_039':'ReAct','ai_new_044':'Deep Research',
 'ai_new_047':'Sandbox','ai_new_065':'Streaming','ai_new_066':'A2A','ai_new_069':'API',
 'ai_new_072':'Coding Agent','ai_new_073':'RSI','ai_new_074':'Vibe Coding','ai_new_076':'AI4S',
 'ai_new_079':'Chatbot Arena','ai_new_085':'Alignment Faking','ai_new_099':'ASI',
 'ai_new_102':'LLM-as-a-Judge','ai_new_103':'Agent Trace','ai_new_107':'DPO','ai_new_113':'pass@k',
 'ai_new_114':'Skills','ai_new_115':'VLA','ai_new_117':'KV Cache','ai_new_118':'Speculative Decoding',
 'ai_new_120':'Mechanistic Interpretability','ai_new_122':'Harness','ai_new_123':'Swarm',
 'ai_new_124':'Subagent','ai_new_125':'Compaction','ai_new_126':'AGENTS.md','ai_new_127':'Hook',
 'ai_new_128':'Plan Mode','ai_new_129':'Tool Poisoning','ai_new_130':'Prompt Caching',
 'ai_new_131':'Reasoning Effort','ai_new_132':'Agentic RAG','ai_new_133':'Shadow AI',
 'ai_new_134':'Agentic Commerce','ai_new_135':'Worktree','ai_new_136':'Background Agent',
 'ai_new_137':'Browser Use','ai_new_138':'Generative UI','ai_new_140':'TTFT / TPS',
 'ai_new_141':'Ollama / vLLM','ai_new_142':'Token Economics','ai_new_143':'Sandbagging',
 'ai_new_144':'GraphRAG','ai_new_145':'Sim2Real','ai_new_146':'GRPO','ai_new_147':'DiT',
 'ai_new_148':'3DGS','ai_new_149':'SWE-bench'
};
const EN_LABEL_ARTICLES={
 'u3p-1':'AI','u3p-5':'ML','u3j-8':'Supervised Learning','u3j-11':'Clustering','u3j-13':'RL',
 'u3h-1':'Deep Learning','u3h-4':'GenAI / LLM','u3h-6':'Token','u3h-7':'Embedding / Attention',
 'u3h-9':'Context Window','u3h-12':'Pre-training / Fine-tuning','u3h-14':'Multimodal',
 'u3h-15':'Hallucination / RAG','u3h-17':'Calibration','u6p-1':'Prompt','u6j-6':'Agent',
 'u7h-7':'Deepfake / C2PA','u9h-6':'Loss Function','u9h-7':'Overfitting','u9h-9':'Precision / Recall',
 'x02':'TTS','x03':'OCR','x04':'CV','x05':'NLP','x06':'AGI','x07':'Turing Test','x09':'Diffusion',
 'x13':'Chatbot','x15':'Knowledge Graph','x16':'GPU','x17':'Reward Hacking','x18':'Post-training',
 'x19':'BFS / DFS','x20':'Class Imbalance','x23':'Sycophancy','x29':'Benchmark',
 'x30':'Prompt Injection','x31':'Sandbox','x32':'MCP','x33':'On-device AI','x34':'Multi-Agent',
 'x35':'Reasoning Model','x36':'Embodied AI','x37':'Federated Learning','x38':'Model Collapse'
};
const ART_SEARCH_ALIASES={
 'u3p-1':['AI','Artificial Intelligence'],'u3p-5':['ML','Machine Learning'],'u3j-8':['Supervised Learning'],
 'u3j-11':['Unsupervised Learning','Clustering'],'u3j-13':['RL','Reinforcement Learning'],
 'u3h-1':['Neural Network','Deep Learning','DL','CNN'],'u3h-4':['GenAI','LLM','Large Language Model','GPT'],
 'u3h-6':['Token','Tokens','Tokenizer','Next Token Prediction','BPE'],'u3h-7':['Embedding','Vector','Attention','Self-Attention'],
 'u3h-9':['Context Window','Context','Long Context'],'u3h-12':['Pre-training','Pretraining','Fine-tuning','Finetuning','LoRA','SFT'],
 'u3h-14':['Multimodal','VLM'],'u3h-15':['Hallucination','RAG','Retrieval Augmented Generation'],
 'u3h-17':['Confidence','Calibration','ECE'],'u6p-1':['Prompt','Prompt Engineering'],'u6j-6':['Agent','AI Agent','Harness'],
 'u7h-7':['Deepfake','C2PA','Watermark'],'u9h-6':['Loss','Loss Function','MAE','MSE'],
 'u9h-7':['Overfitting','Underfitting'],'u9h-9':['Accuracy','Precision','Recall','F1'],
 'x02':['TTS','Text to Speech'],'x03':['OCR'],'x04':['CV','Computer Vision'],'x05':['NLP'],
 'x06':['AGI'],'x07':['Turing Test'],'x09':['Diffusion','Diffusion Model','DiT'],
 'x10':['Transformer'],'x13':['Chatbot'],'x15':['Knowledge Graph','KG','GraphRAG'],'x16':['GPU','CUDA'],
 'x17':['Reward Hacking'],'x18':['Post-training','RLHF','DPO','GRPO'],'x19':['BFS','DFS'],
 'x20':['Class Imbalance'],'x23':['Sycophancy'],'x29':['Benchmark','Eval','SWE-bench'],
 'x30':['Prompt Injection','Jailbreak'],'x31':['Sandbox','Least Privilege'],
 'x32':['MCP','Model Context Protocol','Function Calling','API'],'x33':['On-device AI','Edge AI','Quantization'],
 'x34':['Multi-Agent','Swarm','Subagent','A2A'],'x35':['Reasoning Model','CoT','Test-time Scaling'],
 'x36':['Embodied AI','World Model','VLA','Sim2Real'],'x37':['Federated Learning','Differential Privacy'],
 'x38':['Synthetic Data','Model Collapse']
};
function enTag(item){
 if(!item)return '';
 const id=item.id||item.targetId||'';
 const name=item.name||item.title||'';
 const tag=(item.unit||item.d&&!item.question?EN_LABEL_WORDS[id]:EN_LABEL_ARTICLES[id])||EN_LABEL_WORDS[id]||EN_LABEL_ARTICLES[id]||'';
 if(!tag)return '';
 if(name&&name.toLowerCase().includes(tag.toLowerCase()))return '';
 return tag
}
function enAliasesStrip(w){
 if(!w||!Array.isArray(w.a))return [];
 const primary=enTag(w).toLowerCase();
 const out=[],seen=new Set([w.name.toLowerCase(),primary]);
 for(const raw of w.a){
  const t=String(raw||'').trim();
  if(!t||t.length>34||/[？?吗啥怎]/.test(t))continue;
  if(/^[a-z]{5,}$/.test(t)&&t===w.spell?.[0])continue;
  const lk=t.toLowerCase();
  if(seen.has(lk))continue;
  seen.add(lk);out.push(t);
  if(out.length>=4)break
 }
 return out
}
function enStem(s){
 if(!s||s.length<4||!/^[a-z0-9]+$/.test(s))return '';
 if(/^(?:3dgs|tts|loss|bias|its|bfs|dfs|tps|cors|mips|args|props|hooks?)$/.test(s))return s==='hooks'?'hook':'';
 if(s.length>=5&&/(?:ches|shes|xes|zes|sses)$/.test(s))return s.slice(0,-2);
 if(s.endsWith('ies')&&s.length>=5)return s.slice(0,-3)+'y';
 if(s.endsWith('s')&&!/(?:ss|us|is)$/.test(s))return s.slice(0,-1);
 return ''
}
const searchIndex=[...words,...articles].map(x=>{
 const isWord=!!x.unit;const u=isWord?U[x.unit]:x;
 const rawList=isWord?(x.a||[]):(x.prior_title?[x.prior_title]:[]).concat(ART_SEARCH_ALIASES[x.id]||[]);
 const primaryEn=enTag(x);
 if(primaryEn&&!rawList.includes(primaryEn))rawList.unshift(primaryEn);
 return {name:x.name||x.title,en:primaryEn,s:norm(x.name||x.title),keys:rawList.map(norm).filter(Boolean),rawKeys:rawList.map(v=>String(v||'').toLowerCase()),origKeys:rawList,p:x.spell.map(norm),id:x.id,word:isWord,
  unit:u.id,d:x.d||x.definition,simple:x.simple||'',body:norm(x.d||[u.question,u.definition,u.mechanism,...u.example].join('')),hint:norm(u.question)}
});
// Short nouns have many nontechnical senses. In a long question a single
// generic noun cannot carry the entire answer unless the question singles it out.
const broadWords=new Set('模型 标签 能力 选择 设备 回归 输入 输出 处理 类别 反馈 步骤 分类 顺序 循环 程序 学习 特征 影响 错误 理由 问题 条件 资料 结构 参数 数据 预测 判断 分母 权重 记忆 策略 噪声 温度'.split(' '));
const domainCue=/(?:人工智能|ai|模型训练|机器|学习算法|计算机|智能|算法|数据|训练|检索|#|推荐系统|电脑|神经网络|词元|图像|语音|识别|生成器|预测值|预测模型|样本|分类器|代码|编程|计算|开发|程序|编写|数字技术|大语言)/;
function quotedCandidates(raw){
 const ranks=new Map();
 if(!/[「“『"‘]/.test(raw))return ranks;
 for(const m of raw.matchAll(/[「“『"‘]([^「“『"‘”」』’]{2,25})[」”』"’]/g)){
   const text=norm(m[1]);if(text.length<2)continue;
   const best=lookup(text).find(x=>x.s===text||x.keys.includes(text)||x.correction&&Math.abs(x.s.length-text.length)<=1);
   if(!best)continue;
   const clue=/叫|词|写|打成|打错|拼|听着|音近|术语|怎么读/.test(raw);
   ranks.set(best.name,{score:best.correction?(clue?181.3:175.6):177.8,correction:best.correction})
 }
 return ranks
}
function lookup(input){
 input=input.trim().slice(0,90);
 const q=norm(input).slice(0,75);if(!q)return [];
 // Avoid spurious suggestions when asked for a calendar, local directions or creative work.
 if(!/(?:ai|人工智能|算法|模型训练|技术|智能助手|能不能|工具|隐私|可信)/.test(q)&&(/(?:考试|开学|放假|放学|补课|上课|课程表|作息)(?:时间|日期|几号|是几月|安排|在哪天|地点|几点)$/.test(q)||/^(?:请|请给我|帮我|给我|你能)?(?:讲|写|创作|说|编|画|做|生成)(?:个|一|首|几).*(?:故事|儿歌|作文|首诗|童话|笑话|图画|歌曲|篇文章|封信)$/.test(q)))return [];
 const part=short(q)||q,partAlt=enStem(part),wordsQ=input.trim().split(/\s+/).map(norm).filter(Boolean);
 const direct=Array.from(new Set(phrase.filter(t=>t[1].test(q)).map(t=>t[0])));
 const latin=/^[a-z0-9]+$/.test(part)&&/[a-z]/.test(part),items=new Map(),intent=userIntent(q);
 const letters=latin&&part.length===3?[...part].sort().join(''):'';
 const prompted=promptMatches(input,q);
 const quotes=quotedCandidates(input),generic=q.length>=8&&!domainCue.test(q);
 const codes=latin?null:new Set((q.match(/[a-z][a-z0-9]+/g)||[]).filter(k=>k!=='ai'));
 for(const row of searchIndex){
  const {name,s,keys,p,body,unit}=row;
  let score=0,correction=false,matchedAlias='';
  const matchKeyExact=t=>t&&(keys.includes(t));
  const findOrigAlias=t=>{
   if(!t||!row.origKeys)return '';
   const hit=row.origKeys.find(ok=>norm(ok)===t||String(ok).toLowerCase().includes(t));
   return hit&&hit.toLowerCase()!==(row.en||'').toLowerCase()?hit:'';
  };
  if(!row.word&&row.hint===q)score=201;
  else if(s===q||s===part||(partAlt&&s===partAlt))score=190;
  else if(matchKeyExact(q)||matchKeyExact(part)||(partAlt&&matchKeyExact(partAlt))){score=180;matchedAlias=findOrigAlias(part)||findOrigAlias(partAlt)}
  else if(p.includes(q)||p.includes(part))score=174;
  else if(direct.includes(name))score=172-.2*direct.indexOf(name);
  else if(s.includes(part)||(partAlt&&s.includes(partAlt)))score=(s.startsWith(part)?151:141)-.2*s.length;
  else if(latin&&part.length<=5?(row.rawKeys.some(k=>new RegExp('(?:^|[^a-z0-9])'+(partAlt||part)+'(?:$|[^a-z0-9])').test(k))||keys.some(k=>k.startsWith(part)||(partAlt&&k.startsWith(partAlt)))):keys.some(k=>k.includes(part)||(partAlt&&k.includes(partAlt)))){score=134;matchedAlias=findOrigAlias(part)||findOrigAlias(partAlt)}
  else if(p.some(k=>k.startsWith(part)))score=126;
  else if(part.length>=4&&p[0]?.includes(part))score=117;
  else if(s.length>1&&part.includes(s))score=s.length>=3?128+Math.min(10,s.length):104+s.length;
  else if(part.length>=4&&keys.some(x=>x.length>=3&&part.includes(x)))score=100;
  else if(wordsQ.length>1&&wordsQ.every(k=>row.hint.includes(k)||(s+body).includes(k)))score=98;
  if(score<173&&codes?.size&&(codes.has(s)||keys.some(k=>codes.has(k))))score=173;
  if(score<180&&intent.has(name))score=Math.max(score,intent.get(name));
  if(s.length>=3&&q.includes(s)&&!q.startsWith(s)&&!['人工智能','大模型','机器学习','神经网络','模型训练'].includes(name))score=Math.max(score,155);
  if((score<105||s.length===part.length&&score<150)&&part.length>=3&&part.length<29){
   const cap=part.length>=7?2:1;
   const targetPart=partAlt||part;
   for(const k of (latin?[p[0],p[1],s,...keys.filter(a=>/^[a-z0-9]+$/.test(a))]:[s,p[2]])){
    if(!k||k.length<3)continue;
    if(letters&&k.length===3&&letters!==[...k].sort().join(''))continue;
    const d=distance(k,targetPart,cap);
    if(d<=cap){
      const omitted=d===1&&k.length===targetPart.length+1;
      score=Math.max(score,115-d*4+(omitted?9:0));correction=true;break
    }
   }
   if(score<90&&Array.from(part).reduce((ix,c)=>ix<0?-1:s.indexOf(c,ix)+1||-1,0)>0)score=89;
  }
  if(!score&&body.includes(part))score=65;
  const suggestion=prompted.get(name);
  if(suggestion&&suggestion.score>score){score=suggestion.score;correction=suggestion.correction}
  const held=quotes.get(name);if(held&&score<held.score){score=held.score;correction=held.correction}
  if(generic&&!held&&score<=110&&broadWords.has(name)&&!q.startsWith(s)&&!part.endsWith(s))score=0;
  if(!score)continue;
  const key=unit+':'+((score>=120||correction)?s:'');
  score+=row.word?.12:0;
  if(!items.has(key)||score>items.get(key).score)items.set(key,{...row,score,correction,matchedAlias})
 }
 const seen=new Set();
 const exactCode=latin&&part.length<=4&&[...items.values()].some(x=>x.score>=180);
 return [...items.values()].filter(x=>!(exactCode&&x.correction&&x.score<120)).sort((a,b)=>b.score-a.score).filter(a=>{
   if(seen.has(a.s)||seen.has(a.unit)&&a.score<120&&!a.correction)return false;
   seen.add(a.unit);seen.add(a.s);return true
 })
}

/* Exact definitions remain separate. These summaries appear only for comparisons. */
const comparisons=[
 ['人工智能','机器学习','从数据中学习，是实现人工智能的一种方法。人工智能也可以用人写出的规则推理。','ai','机器学习|ml'],
 ['机器学习','深度学习','深度学习属于机器学习。它用多层神经网络，逐层学出有用的线索。','机器学习|ml','深度学习|dl'],
 ['人工智能','深度学习','人工智能的范围更广。深度学习是其中一类从数据学习的方法。','ai','深度学习|dl'],
 ['自动化','人工智能','自动化让设备按固定条件自行运转，例如晴雨都定时浇水；人工智能能从数据学规律综合判断复杂环境，两种技术常配合使用。','','ai'],
 ['机器学习','监督学习','监督学习是机器学习的一种。训练时，每个用来对照的样本都带有目标答案。'],
 ['监督学习','无监督学习','监督学习对照给定的目标答案。无监督学习在没有这类答案的情况下寻找结构。','监督|带答案学习','无监督|不带答案学习'],
 ['监督学习','强化学习','监督学习对照目标答案，强化学习依据行动后得到的回报调整选择。','监督','强化'],
 ['分类','聚类','分类从预先规定的类别里选。聚类按相似性分组，通常要再解释各组的特点。'],
 ['分类','回归','在预设类别里挑归属做分类（如外卖派步行、骑手或专车）；估算连续数值通常用回归（如估算送达分钟数）。'],
 ['训练集','测试集','训练时用训练集找规律，最后用留出的测试集检查新数据上的表现。','训练数据','测试数据'],
 ['验证集','测试集','用验证集比较和选择方案。选好后，再用测试集做独立检查。','验证数据','测试数据'],
 ['欠拟合','过拟合','欠拟合时连主要规律也没学好，过拟合时过分依赖训练样本的偶然细节。'],
 ['准确率','精确率','准确率是全部判断中答对的比例。精确率是挑出的结果中真正符合要求的比例。','准确|正确率|accuracy','精确|精准率|查准率|precision'],
 ['精确率','召回率','拦垃圾邮件时，精确率看被拦下的邮件里真垃圾邮件的比例；召回率看全部真垃圾邮件中成功拦下了多大比例。','精确|精准率|查准率|precision','召回|查全率|recall'],
 ['准确率','召回率','准确率看全部预测中答对的比例。召回率看所有真实目标中找回的比例。','准确|正确率|accuracy','召回|查全率|recall'],
 ['错误率','准确率','同一批非空记录中，每次判断只分对错时，错误率与准确率相加为 100%。','出错率','正确率'],
 ['大模型','大语言模型','大模型强调规模，大语言模型还说明它以语言为主要处理对象。','','llm'],
 ['大模型','人工智能','大模型可以用来实现人工智能。实现人工智能也可以使用小模型或推理规则。','','ai'],
 ['生成式人工智能','大语言模型','生成式人工智能强调能生成新内容。大语言模型强调规模和语言任务。许多大语言模型也能生成文字。','生成式ai','llm'],
 ['数据','样本','一批数据可以包含许多样本。在果园水果测量表里，每一行记录就是一条具体样本。'],
 ['标签','特征','在海洋动物识别里，特征是尾形、身色等判断线索，标签是图片旁边人工标好的海豚或鲨鱼答案。','数据标签','图像特征'],
 ['语音识别','语音合成','听一段话写成文字，是语音识别。让设备把文字读出声，是语音合成。','asr','tts'],
 ['语义分割','实例分割','语义分割给像素标类别，同一类的物体用同一种标记。实例分割还要标出每个物体各自占据的像素。'],
 ['智能体','聊天机器人','聊天机器人强调对话。智能体强调按目标选择行动、观察结果、调整下一步。两者可以结合。','agent|自己办事|帮我办事','陪我聊天|能聊天|对话软件'],
 ['机器学习','神经网络','机器学习有许多方法。神经网络是其中一类可以学习的模型。'],
 ['中央处理器','图形处理器','中央处理器（CPU）擅长通用计算和协调。图形处理器（GPU）适合同时进行许多相似计算。','cpu','gpu'],
 ['神经处理单元','图形处理器','神经处理单元（NPU）主要加速神经网络运算。图形处理器（GPU）还广泛用于绘图等并行任务。','npu','gpu'],
 ['模型训练','模型推理','训练时从数据中学习，推理时用已有模型给新输入算出结果。','训练','推理'],
 ['算法','模型','算法说明按哪些步骤做。模型可以是按这些步骤从数据中得到的计算关系。'],
 ['相关与因果','反事实比较','仅凭一起变化无法断定因果。反事实比较会考察其他条件尽量相同时，如果没有这项改变，结果可能怎样。','相关','反事实'],
 ['K 近邻','K 均值聚类','K 近邻分类参考已有标签，K 是选几个邻居。K 均值聚类按中心分组，K 是要分成几组。','knn|k近邻','kmeans|k均值'],
 ['预训练','微调','预训练先用大量材料学习通用规律，微调在已有模型上继续训练，使它更适合特定任务。','pretraining','finetuning'],
 ['微调','提示词','微调通过训练改变模型中的参数。通常改提示词只改变这次给模型的输入。','finetuning','prompt'],
 ['语音识别','文字识别','两者都可以输出文字。语音识别从声音里辨认词句，文字识别从图片里辨认字形。','asr','ocr'],
 ['图像分类','目标检测','图像分类给整张图选类别。目标检测找出各个目标，并指出每个目标的类别和位置。','图片分类','物体检测'],
 ['百分数','百分点','百分数表示比例。两个百分数直接相减，差值用百分点表示。83% 和 48% 相差 35 个百分点。','百分比|百分率',''],
 ['有损压缩','无损压缩','无损压缩可以完整还原原始数据。有损压缩一旦舍去细节，单靠解压就无法找回这些细节。'],
 ['采样','音频采样率','逐步生成文字时，采样是按概率选出下一个词元，也就是下一个文字片段。音频采样率说的是每个声道一秒记录多少个样本。','','采样率'],
 ['权重','偏置项','权重与对应的输入相乘，偏置项另外加到总和上。神经网络模型在训练时会同时调整这两种内部参数。','','偏置'],
 ['误差','损失函数','图中用无人机相对停机坪 0 米的偏差得到误差（可正可负）；损失函数把偏离程度量化成扣分，如 −2 米平方后变为 4。','预测误差','损失'],
 ['训练轮次','批次','一轮通常要用完整个训练集。一个批次是一次取出来一起计算的一组样本，一轮可以分成多个批次。','epoch','batch'],
 ['误报','漏报','误报把本来没有的目标报了出来。漏报则把实际存在的目标漏掉了。','假阳性','漏检|假阴性'],
 ['无监督学习','强化学习','无监督学习寻找数据里的结构。强化学习尝试行动，根据得到的回报改进后续选择。','无监督','强化'],
 ['机器学习','无监督学习','无监督学习是机器学习的一种，可以从没有目标答案的数据中找出相似的组。','ml','无监督'],
 ['机器学习','强化学习','强化学习是机器学习的一种，目标是学会怎样选择行动，以提高长期的总回报。','ml','强化'],
 ['半监督学习','自监督学习','半监督学习同时用带标签和不带标签的样本。自监督学习从材料本身得到学习目标。这两种做法也可以结合。','半监督','自监督'],
 ['监督学习','半监督学习','监督学习使用配好目标答案的例子。半监督学习另外还利用没有配好目标答案的例子。','监督','半监督'],
 ['监督学习','自监督学习','通常说的监督学习从给定的标签学习。自监督学习的目标来自材料本身，例如遮住一个词元，再让模型预测它。','监督','自监督'],
 ['人工智能','生成式人工智能','生成式人工智能是能产生新内容的一类人工智能。只给照片分类的系统也可以使用人工智能。','ai','生成式ai|生成式'],
 ['BERT','GPT','原始 BERT 在预训练时能结合左右两边的文字填空。GPT 的基本生成方式是根据已有内容继续向后预测。'],
 ['循环神经网络','长短期记忆网络','长短期记忆网络属于循环神经网络。它用专门的计算来调节哪些信息需要保留或更新。','rnn','lstm'],
 ['感知机','传感器','“感知器”在机器学习里常指感知机。感知机用输入算出类别，传感器把环境中的变化转成信号。','感知器|perceptron','sensor'],
 ['训练集','验证集','训练集帮助模型学规律。验证集用来比较做法，例如决定练多少轮。选定方案后，还有独立测试集用于最后检查。','训练数据|training set','验证数据|validation set'],
 ['神经网络','深度学习','神经网络是一种模型。深度学习是一类学习方法，利用多层神经网络把简单线索逐层组合起来。','神经网路|neural network','dl|deep learning'],
 ['监督学习','深度学习','监督学习看训练时有没有给定的目标答案，深度学习看是否利用多层神经网络学习。两种说法可以同时成立。','监督|有监督|supervised learning','dl|deep learning'],
 ['无监督学习','自监督学习','这两种学习都可以使用没有人工标签的材料。聚类会从中找分组。自监督学习会用材料的一部分来构造预测目标。','无监督|unsupervised learning','自监督|self supervised learning'],
 ['检索增强生成','微调','检索增强生成（RAG）让模型回答时参考查到的资料。微调让模型通过继续训练改变参数。两种做法可以一起用。','rag','fine tuning'],
 ['搜索引擎','检索增强生成','搜索引擎可以列出相关资料。检索增强生成（RAG）还把查到的内容交给模型作答。两者可以配合。','搜索','rag'],
 ['搜索引擎','生成式人工智能','搜索从已有资料中找内容。生成模型可以写出新回答。一个工具可以先查再写，回答里的说法仍要核对。','搜索','生成式ai|生成式|generative ai'],
 ['Transformer','GPT','Transformer 是一种模型结构。GPT 采用这类结构，根据前面的内容逐步预测后续片段。','变换器架构',''],
 ['分词','词元','在语言模型里，分词是把文字切开的步骤，切出的小单位叫词元。不同的切法可能得到不同的词元。','tokenization','token'],
 ['数据泄漏','数据安全','评估模型时，“数据泄漏”指训练或选方案用到了本该未知的信息，成绩可能虚高。数据安全关注防止资料被擅自查看、改动、泄露或丢失。','data leakage|测试集泄漏','数据泄露|隐私泄露|信息安全'],
 ['数据偏差','算法偏见','数据偏差是记录偏离了想研究的对象。算法偏见是系统反复对某些群体作出不公平的判断。数据、规则和目标都可能带来偏见。','样本偏差','算法偏差'],
 ['目标检测','人脸识别','在人脸图像中，检测要找出脸在哪里。识别还要比对已知记录，判断是否同一人，或找出可能的匹配对象。','人脸检测|检测人脸','刷脸|识别人脸'],
 ['智能体','机器人','智能体可以只在软件里选择行动。实体机器人有能移动或操作物体的部件。机器人也可以装上按目标行动的智能体。','agent','实体机器人|robot'],
 ['输入','输出','输入是交给系统的信息，输出是系统处理后给出的结果。一个工具的输出还可以作为另一个工具的输入。','input','output'],
 ['模型幻觉','深度伪造','模型幻觉指生成的内容看似可信，却缺乏依据或与事实不符。深度伪造指用技术合成或改动逼真的图像、声音或视频，让人难辨真假。','幻觉|ai幻觉','deepfake|换脸'],
 ['模型训练','微调','训练是用数据调整模型的过程。微调是其中一种，起点是已经训练过的模型，目的是让它更适合特定任务。','训练|训练模型|training','fine tuning']
];
const comparisonKeys=comparisons.map(([x,y,line,a='',b=''])=>[[x,...a.split('|')].filter(Boolean).map(norm),[y,...b.split('|')].filter(Boolean).map(norm)]);
const comparisonWord=Object.fromEntries(searchIndex.filter(x=>x.word).map(x=>[x.name,x]));
const triplets=[
 [['人工智能','机器学习','深度学习'],['人工智能|ai','机器学习|ml','深度学习|dl'],'人工智能可以用人写的规则，也可以用机器学习来实现。深度学习是机器学习的一种。',1],
 [['训练集','验证集','测试集'],['训练集|训练数据','验证集|验证数据','测试集|测试数据'],'用训练集学规律，用验证集选方案。选好后再用独立的测试集检查。',10],
 [['准确率','精确率','召回率'],['准确率|正确率|accuracy','精确率|精准率|查准率|precision','召回率|查全率|recall'],'三个比例的区别，在于拿哪些图来比。',103],
 [['中央处理器','图形处理器','神经处理单元'],['中央处理器|cpu','图形处理器|gpu','神经处理单元|npu'],'CPU 处理通用任务，GPU 擅长同时处理大量相似计算，NPU 专门加速神经网络运算。',104],
 [['监督学习','无监督学习','强化学习'],['监督学习|带答案学习','无监督学习|不带答案学习','强化学习|从回报学习'],'监督学习看配好的答案，无监督学习从没有目标答案的数据中找结构，强化学习从行动的回报中学习。',105],
 [['输入','处理','输出'],['输入|input','处理|processing','输出|output'],'一段声音是输入。程序把声音和样本比较，这是处理。最后给出的词是输出。',106]
];
// Split names before trying approximate expressions. Short English abbreviations
// must never be discovered inside "supervised learning" or other longer words.
const operandIndex=new Map();
for(const w of words){
 for(let k of w.a)if(k.length<=44&&!/[？吗是啥]/.test(k))operandIndex.set(norm(k),w.name)
}
for(let j=0;j<comparisons.length;j++){
 for(let side=0;side<2;side++)for(const s of comparisonKeys[j][side])operandIndex.set(s,comparisons[j][side])
}
for(const w of words)operandIndex.set(norm(w.name),w.name);
for(const [k,n] of [['语音输入','语音识别'],['普通搜索','搜索引擎'],['上网搜','搜索引擎'],['ai生成','生成式人工智能'],['生成回答','生成式人工智能'],['有监督','监督学习'],['听写','语音识别'],['训练模型','模型训练'],['图像识别文字','文字识别'],['人脸检测','目标检测']])operandIndex.set(k,n);
function readOperands(raw){
 const join=/和|与|跟|还是|或者|对比|区别于|比较|相比|比起|vs\.?|[、，,\/＆&+]/ig;
 let q=raw.normalize('NFKC').toLowerCase().trim()
    .replace(/^[请问\s]*(?:帮我)?(?:比较一下|比较|对比一下|对比|区分|看一下|想知道|如何区分|怎么区分|什么是)?/,'')
    .replace(/[?！!。]+$/,'').replace(/(?:怎么选|如何选择|哪种好|能互换吗|有什么联系|怎么区分|有什么共同点|的差别在哪|有啥不同|谁更好|如何区分|哪里不一样|怎么区别)$/,'')
    .replace(/(?:的|有什么|有何|有啥|什么|怎么|有多大|之间的|有哪些|有哪些不同|有|有什么样的|是)?(?:不一样|差别|差异|差在哪|不同点|区别|不一样的地方|有什么联系|异同|不同|对比|联系|关系|怎么分|如何分|一样吗|哪个更好|一样|分别是什么|之间有什么差别|有什么不同|有什么区别)(?:吗|呢|啊|呀)?$/,'');
 const split=Array.from(q.matchAll(join));
 const term=t=>operandIndex.get(norm(t));
 if(split.length<1||split.length>5)return null;
 const pick=unique=>unique.every(Boolean)&&new Set(unique).size===unique.length?unique:null;
 for(const p of split){
   const pair=pick([term(q.slice(0,p.index)),term(q.slice(p.index+p[0].length))]);if(pair)return pair
 }
 for(let i=0;i<split.length;i++){
   const p=split[i],right=p.index+p[0].length,x=term(q.slice(0,p.index));
   if(!x)continue;
   for(let j=i+1;j<split.length;j++){
      const r=split[j],answer=pick([x,term(q.slice(right,r.index)),term(q.slice(r.index+r[0].length))]);
      if(answer)return answer
   }
 }
 return null
}
function compareKeys(terms){
 if(terms.length===3){
   const m=triplets.find(([xs])=>xs.every(t=>terms.includes(t)));
   if(m)return {terms,summary:m[2],code:m[3]}
 }else{
   const i=comparisons.findIndex(([x,y])=>terms.includes(x)&&terms.includes(y));
   if(i>=0){
     if(i===27)terms.unshift('训练与推理');
     if(i===28)terms.unshift('算法与模型');
     return {terms,summary:comparisons[i][2],code:i+1}
   }
 }
 // For a new combination just use the authored definitions, in the asked order.
 return {terms,summary:null,code:0}
}
function contrastInfo(query){
 const input=norm(query);
 if(/^(?:数据)?泄(?:漏和(?:数据)?泄露|露和(?:数据)?泄漏)/.test(input))return compareKeys(input.indexOf('漏')>input.indexOf('露')?['数据安全','数据泄漏']:['数据泄漏','数据安全']);
 if((short(input)||input)==='感知器')return {terms:['感知机','传感器'],summary:comparisons[51][2],code:52};
 if(input.length<4)return null;
 const phrases=readOperands(query);
 if(phrases)return compareKeys(phrases);
 if(!/(对比|区别|差异|差别|有什么关系|什么联系|有何关联|两者|有什么不同|有何不同|有啥不同|一样吗|分别|vs|如何分|怎么分|怎样分|异同|差在哪|哪个|哪种|为什么要分开|都要|不都是|各自|各练|一个意思|同一个意思|一个东西|同一回事|一回事|哪个叫|叫哪|各是)/i.test(query)&&!(/(?:和|跟|与|还是)/.test(query)&&/(?:都是|到底|是不|说的是|会不会|能不能|哪个好|呢|吗|什么区别|两种|叫做)/.test(query)))return null;
 // Longer expressions are matched first so “无监督学习” alone doesn't
 // accidentally include a second occurrence of “监督学习”.
 for(const [terms,aliases,summary,code] of triplets){
    let remaining=input,complete=true;
    const position=[];
    for(let j of [1,0,2]){
      const pat=aliases[j].split('|').find(k=>remaining.includes(k));
      if(!pat){complete=false;break}
      position.push([remaining.indexOf(pat),terms[j]]);remaining=remaining.replace(pat,' '.repeat(pat.length))
    }
    if(complete)return {terms:position.sort((a,b)=>a[0]-b[0]).map(x=>x[1]),summary,code}
 }
 // Protect full terms from spurious substring matches.
 const searchText=input;
 const canMatch=(s,at)=>{
   if(at<0)return false;
   if(/^[a-z]+$/.test(s)&&(/[a-z]/.test(searchText[at-1]||'')&&!searchText.slice(0,at).endsWith('vs')||/[a-z]/.test(searchText[at+s.length]||'')&&!searchText.slice(at+s.length).startsWith('vs')))return false;
   if((s==='监督'||s==='监督学习'||s==='带答案学习')&&/[无自半弱不]/.test(searchText[at-1]||''))return false;
   if(['ai','人工智能'].includes(s)&&/生成式$/.test(searchText.slice(0,at)))return false;
   return true
 };
 const match=(xs,ys)=>{
  for(const a of xs){
    let i=-1;
    while((i=input.indexOf(a,i+1))>=0){
     if(!canMatch(a,i))continue;
     for(const b of ys){
       let j=i+a.length-1;
       while((j=input.indexOf(b,j+1))>=0)if(canMatch(b,j))return true
     }
    }
  }
  return false
 };
 for(let i=0;i<comparisons.length;i++){
    const [left,right,summary]=comparisons[i],[a,b]=comparisonKeys[i];
    const seq=match(a,b),inv=!seq&&match(b,a);if(!seq&&!inv)continue;
    const list=seq?[left,right]:[right,left];
    if(i===27||i===28)list.unshift(i===28?'算法与模型':'训练与推理');
    return {summary,terms:list,code:i+1}
 }
 return null
}
