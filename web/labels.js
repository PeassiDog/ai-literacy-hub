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
const triplets=[
 [['人工智能','机器学习','深度学习'],['人工智能|ai','机器学习|ml','深度学习|dl'],'人工智能可以用人写的规则，也可以用机器学习来实现。深度学习是机器学习的一种。',1],
 [['训练集','验证集','测试集'],['训练集|训练数据','验证集|验证数据','测试集|测试数据'],'用训练集学规律，用验证集选方案。选好后再用独立的测试集检查。',10],
 [['准确率','精确率','召回率'],['准确率|正确率|accuracy','精确率|精准率|查准率|precision','召回率|查全率|recall'],'三个比例的区别，在于拿哪些图来比。',103],
 [['中央处理器','图形处理器','神经处理单元'],['中央处理器|cpu','图形处理器|gpu','神经处理单元|npu'],'CPU 处理通用任务，GPU 擅长同时处理大量相似计算，NPU 专门加速神经网络运算。',104],
 [['监督学习','无监督学习','强化学习'],['监督学习|带答案学习','无监督学习|不带答案学习','强化学习|从回报学习'],'监督学习看配好的答案，无监督学习从没有目标答案的数据中找结构，强化学习从行动的回报中学习。',105],
 [['输入','处理','输出'],['输入|input','处理|processing','输出|output'],'一段声音是输入。程序把声音和样本比较，这是处理。最后给出的词是输出。',106]
];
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
const primer='人工智能素养，是理解 AI 怎样工作，知道何时可以用、怎样核实结果，并能对自己的选择负责。';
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
function makeSearchRow(x){
 const isWord=!!x.unit;const u=isWord?U[x.unit]:x;
 const rawList=isWord?[...(x.a||[])]:(x.prior_title?[x.prior_title]:[]).concat(ART_SEARCH_ALIASES[x.id]||[]);
 const primaryEn=enTag(x);
 if(primaryEn&&!rawList.includes(primaryEn))rawList.unshift(primaryEn);
 return {name:x.name||x.title,en:primaryEn,s:norm(x.name||x.title),keys:rawList.map(norm).filter(Boolean),rawKeys:rawList.map(v=>String(v||'').toLowerCase()),origKeys:rawList,p:x.spell.map(norm),id:x.id,word:isWord,
  unit:u.id,d:x.d||x.definition,simple:x.simple||'',body:norm(x.d||[u.question,u.definition,u.mechanism,...u.example].join('')),hint:norm(u.question)}
}
