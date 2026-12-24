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
const searchIndex=[...words,...articles].map(makeSearchRow);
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
 const exactLatin=latin&&part.length<=5?new RegExp('(?:^|[^a-z0-9])'+(partAlt||part)+'(?:$|[^a-z0-9])'):null;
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
  else if(latin&&part.length<=5?(row.rawKeys.some(k=>exactLatin.test(k))||keys.some(k=>k.startsWith(part)||(partAlt&&k.startsWith(partAlt)))):keys.some(k=>k.includes(part)||(partAlt&&k.includes(partAlt)))){score=134;matchedAlias=findOrigAlias(part)||findOrigAlias(partAlt)}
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
   for(const k of (latin?(row.fuzzyLatin||(row.fuzzyLatin=[p[0],p[1],s,...keys.filter(a=>/^[a-z0-9]+$/.test(a))])):[s,p[2]])){
    if(!k||k.length<3||Math.abs(k.length-targetPart.length)>cap)continue;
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
const comparisonKeys=comparisons.map(([x,y,line,a='',b=''])=>[[x,...a.split('|')].filter(Boolean).map(norm),[y,...b.split('|')].filter(Boolean).map(norm)]);
const comparisonWord=Object.fromEntries(searchIndex.filter(x=>x.word).map(x=>[x.name,x]));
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
