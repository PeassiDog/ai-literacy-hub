/* Short, deterministic offline retrieval. All the accepted answers lead to authored content.
   Multi-part expressions bind an action to the thing it acts on. A character n-gram index
   retrieves related phrasings, falling back to no answer for an unrelated subject. */
function modernize(input){
 return norm(input).replace(/拍照取|拍照提取|照片取/g,'图片取').replace(/為啥|为啥|为何/g,'为什么').replace(/咋样|咋办|咋个|咋/g,'怎么')
   .replace(/啥意思/g,'什么意思').replace(/啥/g,'什么').replace(/好几个/g,'多个').replace(/说出来的/g,'说的')
   .replace(/影片/g,'视频').replace(/相片/g,'照片').replace(/图片里的字/g,'图片中的字').replace(/帐号/g,'账号')
}
// A question about permission, access or data quality is distinct from the tool it mentions.
const specificIntent=new Set(['群体差异','数据清洗','声波波形','语音助手','误差分析','原型设计','原型与试用','用户反馈','图形处理器','知识库','最少收集','数据的去向','反馈回路','内容凭证','反例','授权范围','设备待机','人脸识别','图文对应','个性化学习','能耗比较','补充背景','条件判断','资源复用','过程记录','设备共享','有损压缩','草图表达','验收条件','观察需求','信息来源','时效性','漏报','个人隐私','安全退出','数据安全','最少收集','作业诚信','考试规则','申诉与纠错','作品权利与署名','贡献声明','能力依赖','位置隐私','辅助阅读','无障碍阅读','数字鸿沟','数据标签','位置编码','任务依赖','内容凭证','目标检测','最近邻','可用性验证','试点与推广','数字与分母','环境成本核算','召回率','精确率','数据清洗','数据增强','图生图','下一词元预测','有效反馈','数据泄漏','单项对照','知识产权','数据泄漏','分类与回归','过拟合','行业转型与就业结构','数据标注','多模态模型','明确数量','计算耗电','数据流','数字与分母','系统的组成','预期与实际','微调','开源许可','训练集、验证集与测试集','置信度与校准','上下文窗口','深度伪造','推荐排序与传播']);
const variants=prepared?.variants||DATA.language.map(([name,says,rules])=>({
 name,ways:says.split(' ').map(modernize),pairs:rules.split(' ').filter(Boolean).map(s=>s.split('+').map(a=>a.split('/').map(modernize).sort((a,b)=>b.length-a.length)))
}));
const stopChunks=new Set(('一个 什么 个什 个是 是一 不是 为什 是什 为什么 怎么 怎么样 是不是 知道 判断一下 如何 哪些 能不 有什 时候 可以 没有 电脑 电脑怎 学校 帮我 帮忙 我想 这是 其实 我们 就能 能否 已经 我的 的话 为什么 怎么做 不一 能不能 哪个 这样 这样做 不一样 问题 机器 ai 人工 人工智能 工智 智能 这个 情况 哪种 时候 这件 哪一 那个 哪几 哪几个 几个 做什 同学 一下 觉得 不同 有人 是说 到底 需要 一样 还是 想问 告诉 的意 点什 一起').split(' '));
function gramText(s){
 s=s.replace(/(这个|那个|一下|有没有|好不|这是|你能|小孩|一件|应该|什么|帮助|怎么|怎样|哪里|如何|为什么|到底|为啥|我想|是什么|能不能|请问|咋样|能做|看起来|能否|有什么用|会不会|东西|时候|不能|可以|可能|有什么|的意思|给我|这些|给它|一个|哪种|同一个|同样|起来|能用|好用|用来|我要|是要|老师|知道自己|怎样才能|办法|一种|问题|电脑|用的|一段|有点|有的|要是|跟我|同学|还是|是个|能帮|标题|好像|他能|每次|我用|叫做|叫啥)/g,' ');
 return s
}
function grams(s){
 s=gramText(s);
 const set=new Set();
 for(let n=2;n<=3;n++){
   for(let j=0;j<=s.length-n;j++){
     let k=s.slice(j,j+n);if(!k.includes(' ')&&!stopChunks.has(k)&&!/^\d+$/.test(k))set.add(k)
   }
 }
 return set
}
// Narrow candidates by the first two UTF-16 code units. Offsets in each bin
// are in ascending source order. startsWith performs the full equality test.
function phrasePositions(stream){
 const heads=new Uint32Array(32768);
 const next=new Uint32Array(stream.length);
 function slot(a,b){return (a*251+b)&32767}
 for(let i=stream.length-2;i>=0;i--){
   const key=slot(stream.charCodeAt(i),stream.charCodeAt(i+1));
   next[i]=heads[key];heads[key]=i+1
 }
 return (text,visit)=>{
   const key=slot(text.charCodeAt(0),text.charCodeAt(1));
   for(let off=heads[key]-1;off>=0;off=next[off]-1){
     if(stream.startsWith(text,off))visit(off)
   }
 }
}
// Sorted owner IDs keep original ranking order without one array per n-gram.
function phraseStream(lines,ownerKeys){
 const stream=lines.join('\u0001'),owners=new Uint16Array(stream.length);
 let pos=0;
 for(let id=0;id<lines.length;id++){
   const end=pos+lines[id].length;owners.fill(id,pos,end);pos=end+1
 }
 const positions=phrasePositions(stream);
 const cache=new Map();
 return {get(k){
   if(cache.has(k))return cache.get(k);
   const hits=[];let previous=-1;
   positions(k,off=>{
     const id=owners[off];if(id===previous)return;
     hits.push(ownerKeys?ownerKeys[id]:id);previous=id
   });
   if(cache.size>=512)cache.delete(cache.keys().next().value);
   const value=hits.length?hits:null;cache.set(k,value);return value
 }}
}
let neighboursByGram;
function normalizedWays(){
 const source=new Map();
 for(const {name,ways} of variants){
   if(!source.has(name))source.set(name,[]);
   const parts=source.get(name);
   for(const s of [name,...ways])parts.push(gramText(s))
 }
 return [Array.from(source.values(),rows=>rows.join(' ')),[...source.keys()]]
}
function languageMap(){
 if(neighboursByGram)return neighboursByGram;
 return neighboursByGram=phraseStream(...(prepared?.ways||normalizedWays()))
}
// Reverse dictionary. Retrieve with the user's own words without generating a response.
// Only the strongest independent matches survive. A common two-character fragment
// is never sufficient, and a term lookup remains above description matching.
let reverseIndex;
function contentChars(text){
 return modernize(text)
   .replace(/(?:请问|是什么意思|什么意思|说的是|知道|怎么样|以前看到|叫什么|叫什么名字|什么东西|指的是|到底|这是什么|这个词|怎么理解|能不能|这个|可以|哪些|什么|怎样|怎么|有关|如何|是不是|为什么|有没有|会不会|电脑|计算机|机器|人工智能|一种|这样|时候|可能|应该|要不要|到底|能否)/g,'')
   .replace(/[的地得了着是这就把又也来给让到吗呢呀啊吧啦它我你他她们]/g,'').replace(/ai/g,'')
}
function normalizedDefinitions(){
 const source=[];
 const add=(name,s,kind)=>{
   const doc=contentChars(s);if(doc.length>=4)source.push({name,doc,kind})
 };
 for(const w of words){
   add(w.name,w.d,2);
   if(w.d.includes(w.name))add(w.name,w.d.replaceAll(w.name,''),2);
   if(w.illustration)add(w.name,w.illustration,1);
 }
 for(const a of articles){
   add(a.title,a.definition,1);
   add(a.title,a.question+'。'+a.mechanism,0);
 }
 return source
}
function buildReverse(){
 if(reverseIndex)return reverseIndex;
 const source=prepared?.reverse||normalizedDefinitions();
 const post=phraseStream(source.map(row=>row.doc));
 return reverseIndex={source,post}
}
function reverseFind(q,rank){
 let core=contentChars((short(q)||q).replace(/(?:这|它)?和(?:什么|哪些?|哪个|哪种)(?:[aA][iI])?(?:技术|术语|知识|方式|概念|领域)?(?:有关|相关|有关系)$/,'').replace(/(?:这个|这种|这样的)(?:过程|操作|方法|术语|现象|技术|原理)(?:叫什么|是哪种|是什么|叫什么名字)?$/,''));
 if(core.length<4||!/[一-龥]/.test(core))return;
 const {source,post}=buildReverse(),hits=new Map(),gramsSeen=new Set();
 for(let j=0;j<core.length-1;j++){
   const g=core.slice(j,j+2);
   if(gramsSeen.has(g)||stopChunks.has(g)||!/[\u3400-\u9fff]/.test(g))continue;
   const list=post.get(g);
   if(!list||list.length>100)continue;
   gramsSeen.add(g);
   for(const index of list){
     let h=hits.get(index);if(!h)hits.set(index,h={total:0,distinct:0,covered:0,span:0,long:0,last:-8});
     const continuing=h.last===j-1;
     h.covered+=continuing?1:2;
     h.span=continuing?h.span+1:2;
     h.long=Math.max(h.long,h.span);h.last=j;
     h.distinct++;h.total+=1/Math.log2(2+list.length)
   }
 }
 const rows=[];
 for(const [index,h] of hits){
   if(h.distinct<2||h.covered<4)continue;
   const {name,doc,kind}=source[index],ratio=h.covered/core.length;
   const literal=doc.includes(core);
   if(!literal&&(h.total<.68||h.covered<5||ratio<.34||h.long<3&&h.covered<7))continue;
   const strongest=kind===2&&((literal&&core.length>=6)||(h.long>=4&&ratio>=.87&&h.covered>=7));
   const score=strongest?178.76+ratio+Math.min(1,h.total/12):literal?135+kind*5+Math.min(core.length,14):Math.min(158,84+ratio*45+Math.min(12,h.covered)+kind*5+Math.min(11,h.total*4));
   rows.push([name,score])
 }
 rows.sort((a,b)=>b[1]-a[1]);
 const best=new Set();
 for(const [name,score] of rows){
   if(best.size===3||score<rows[0][1]-22)break;
   if(best.has(name))continue;
   best.add(name);rank(name,score)
 }
}
function userIntent(query){
 const hits=new Map();
 if(query.length<2||query.length>74||!/[一-龥]/.test(query))return hits;
 const s=modernize(query);
 const rank=(name,v)=>{const known=hits.get(name)||0;if(v>known)hits.set(name,v)};
 for(const v of variants){
   for(const text of v.ways){
      if(!text||!s.includes(text))continue;
      if(s===text)rank(v.name,177);
      else if(text.length>=3)rank(v.name,164+Math.min(text.length,9)*.8)
   }
   if(s.length<4)continue;
   for(const rule of v.pairs){
     let n=0,ranges=[],ok=true;
     for(let words of rule){
       let seen=false;
       for(let w of words){
         const j=s.indexOf(w);if(j<0)continue;
         if(ranges.some(([x,y])=>j<y&&j+w.length>x))continue;
         n+=w.length;ranges.push([j,j+w.length]);seen=true;break
       }
       if(!seen){ok=false;break}
     }
     if(ok&&n>=3){
       const boost=specificIntent.has(v.name)?3.8:0;
       rank(v.name,Math.min(178.1,168.1+boost+Math.min(2,rule.length-2)*1.35+Math.min(12,n)*.56))
     }
   }
 }
 // Keep who is verifying whose answer. Similar words can ask opposite questions.
 // A qualifying clause can change the concept even when the tools stay the same.
 if(/(?:根据|写|给|输入|发|用|说|靠|只要|只需).{0,12}(?:文字|一句话|几句话|一句描述|一段话|描述|一行字|提示词).{0,16}(?:画图|画一|生成图|出图|成图片|画画|作画)/.test(s)&&!/(?:旧图|照片|原图|参考图|查|核对|根据图片|根据图像)/.test(s))rank('文生图',178.4);
 if(hits.has('定位')&&!/(隐私|记录|泄露|后台|一直|跟踪|传给|追踪|暴露|权限|住址)/.test(s))rank('定位',178.4);
 if(/(数据|记录|表格|资料|样本|文件|名单)/.test(s)&&/(重复|多余|两次|缺失|漏填|改正|错填|空值)/.test(s)&&/清理|删|整理|去掉|改正|修正|处理/.test(s))rank('数据清洗',178.6);
 if(/(图|图片|人脸|照片|同学)/.test(s)&&/没问|没同意|未同意|不知道|私自|未经|没告诉|允许|不妥/.test(s)&&/(传|交给|发送|发给|公开|发布|上传|发到)/.test(s))rank('个人隐私与许可',179.6);
 if(/(受影响|男女|群体|地区|年龄|方言|口音|性别)/.test(s)&&/分开看|分别看|分开测|总体|总的|怎么测|比较表现|平均成绩/.test(s)&&/出错|效果|判断|好坏|成绩|准确/.test(s))rank('公平可及与分组比较',178.7);
 if(/显卡|图形芯片|gpu/.test(s)&&/(训练|并行|一块算|同时计算|速度|算得快)/.test(s))rank('图形处理器',178);
 if(hits.has('识别、预测与生成')&&/(?:三件|三种|区别|怎么分|不同|几种事)/.test(s))rank('识别、预测与生成',178.5);
 const readLetters=/(图片|插图|照片|图片里|截屏|图里|图中|相册|纸上|文档|扫描|手写|图上|招牌|屏幕|截图|画面)/.test(s)&&/(?:里面?的字|中的字|字变成|转(?:成|换成)?文字|提取字|把字|把文字|读出字|识字|识别文字|复制文字|抠字|取字|识别.{0,5}字|转为文本|可编辑的字)/.test(s)&&!/(生成图片|变成图片|识别错误|识错|写错|位置不对|怎么核对|语音合成|图文对应|文字转语音)/.test(s);
 if(readLetters){
   rank('文字识别',178.8);
   for(const k of ['图生图','语音识别','图像分类'])if(hits.has(k))hits.set(k,70)
 }
 if(!readLetters&&hits.has('图生图')&&!/(能不能|可不可以|允许|风险|泄露|隐私|安全|违规|许可|同意|版权|授权)/.test(s))rank('图生图',178.5);
 if(/(图里|图上|画面上|照片|图片|图像|视频)/.test(s)&&/(有几只|多少个|多少只|有几个|数一数|找出每个|找出几|有几辆|有几棵|有几个人)/.test(s)&&!/(个字|画错|图文|检查|对得上|真假)/.test(s))rank('目标检测',178.35);
 if(/(?:例子|分数|数字|数据|特征|数值).*(?:排成|依次排|有顺序|按顺序|一排)/.test(s)&&/(?:一组|一串|向量|列表|一列|数组|一排)/.test(s))rank('向量表示',177.7);
 if(hits.has('授权范围'))rank('授权范围',178.65);
 if(hits.has('欠拟合')&&s.length>=6)rank('欠拟合',178.6);
 if(hits.has('监督学习')&&/(?:给了|配好|标好|给出|带有|附上)(?:目标|参考|正确|标准)?(?:答案|标签|类别)/.test(s)&&!/(未给|没给|没配|没有|不给|只有一部分|半监督|无监督|自监督)/.test(s))rank('监督学习',178.5);
 if(hits.has('深度伪造')&&/仿|冒充|克隆|假冒|假扮/.test(s))rank('深度伪造',178.3);
 const machine='(?:机器|电脑|系统|ai|算法|程序|模型|训练|计算机|机器人)';
 const evidence='(?:知道|看出|查|发现|确认|判断|告诉|分辨|看得出|辨别|检查|验证|核实)';
 const right='(?:对不对|对还是错|对错|猜错|对了没|是不是对|是不是错|对的|正不正确|正确|不对|准不准|错没错|有没有错|错了|说错)';
 const source=s.search(machine),inspect=s.search(evidence),isCorrect=s.search(right);
 if(source>=0&&inspect>=0&&isCorrect>inspect&&!/(不告诉|没告诉|没有告诉|没人告诉|新照片|没见过|新数据|没教过|新题|新例子)/.test(s)){
   const learning=(source<inspect&&(!/^我/.test(s)||/训练|猜错/.test(s)))||/谁告诉|谁教|告诉(?:它|机器|电脑|模型)/.test(s);
   const who=learning?'监督学习':'事实核对';
   rank(who,178.4);
   if(!learning&&hits.has('监督学习'))hits.set('监督学习',112)
 }
 if(/(查证|查到|查来源|核实|求证)/.test(s)&&/引用|文献|资料|来源|书目|新闻/.test(s))rank('交叉核验',178.1);
 if(/(?:能不能|能否|可以|怎么|怎样)(?:写|编|做|画|创作|生成)出?(?:全新|从未|没见过|新的|新东西)/.test(s))rank('生成式人工智能',175);
 if(/(?:识别|看懂|认得|认出|看出|学会看).{0,7}(?:物体|图片|画面|照片|图像|手绘)/.test(s)&&!/(在哪|位置|定位|圈|框|有几个|新图|新照片|看错|猫字|标签|文字|数字)/.test(s))rank('计算机视觉',172.8);
 if(/(?:几|数|[0-9零〇一二三四五六七八九十百千万两]+)(?:次|遍|回)/.test(s)&&/(指令|编程|写代码|程序|重复执行|每次执行)/.test(s))rank('循环',177.4);
 if(/举一反三|(?:考考|验证|检查|评估|测试).{0,18}(?:没见过|新题|新任务|陌生)/.test(s)&&!/(都错|失败|变差|做不对|不行了)/.test(s))rank('泛化',178);
 if(/导航|路线/.test(s)&&/(为什么|怎么选|要用|为何|到达|出发)/.test(s)&&!/(记录|保存|跟踪|关掉|隐私|授权|泄露|暴露|一直|后台|偷偷)/.test(s))rank('智能导航',176.8);
 if(/代码|开源|源码/.test(s)&&!/(用户资料|个人|姓名|电话|定位|数据安全|隐私|照片|地址)/.test(s)&&hits.has('开源许可'))rank('开源许可',178.3);
 if(/(聊天|消息|前面|开头|开始说|之前|前文|问过|前面的)/.test(s)&&/(忘记|忘了|记不住|不记得|记得吗|记得住|丢了)/.test(s))rank('上下文窗口',178);
 if(/(范例|例子|示例|样子|模板|照着|模仿|例题|做个样|参考答案)/.test(s)&&/(仿照|先给|模仿|跟着|照我|照着|照这个|按这个)/.test(s)&&/写|改|做|答|生成/.test(s))rank('示例提示',178);
 if(/(消息|短视频|广告|新闻|帖子|文章|内容)/.test(s)&&/(转发|推荐|排序|推送|传播)/.test(s)&&/(传给|传到|传向|扩散|谁能看|先看到|哪些人|传播范围)/.test(s))rank('推荐排序与传播',178);
 if(s.length>=5){
   const docs=languageMap(),sums=new Map(),spans=new Map();
   for(const k of grams(s)){
     const names=docs.get(k);if(!names)continue;
     const weight=(k.length===3?1.46:1)*Math.log(1+168/names.length);
     for(const n of names){
       sums.set(n,(sums.get(n)||0)+weight);
       const slots=spans.get(n)||new Set(),start=s.indexOf(k);
       for(let j=0;j<k.length;j++)slots.add(start+j);
       spans.set(n,slots)
     }
   }
   // Three neighbouring bigrams may repeat the very same words. Count actual
   // covered characters and never infer a subject from “知道自己” on its own.
   for(const [n,v] of sums)if(v>10.8&&(hits.has(n)||spans.get(n).size>=4)){
     let old=hits.get(n)||0;
     if(old>170)hits.set(n,old+Math.min(1.43,v/27));
     else rank(n,Math.min(151,89+v*.62))
   }
 }
 // A request for one particular output is more specific than the tool used.
 if(hits.has('文生图')&&/(?:描述|说|句|写|话|文字|字).*(?:画出|画成|配图|画图|生成图|给我画|图片)/.test(s)&&!/(照片|原图|图片里|图里|图中|现有|这张图|上传)/.test(s))rank('文生图',179.1);
 if(hits.has('智能推荐')&&/(?:刷|推|推荐|首页|列表|广告|商店|网站|平台|歌单|购物|视频|新闻|音乐|点播|下一条)/.test(s)&&/(?:爱看|喜好|喜欢|兴趣|知道|不同|不一样|想看|爱听|我想要)/.test(s)&&!/(只剩|重复|看不到|只看|全是|总是同|一样的|越来越像|听不到|除了|一边倒)/.test(s))rank('智能推荐',177.5);
 if(hits.has('验证集')&&!/最后考|两份|三份|三种|测试集|几份|三组|最后检|几组/.test(s)&&/(?:挑|选择|选出|最好|比较).*(?:参数|例子|模型|方案|效果)|(?:方案|模型).*(?:选|调参|最好|比较)/.test(s))rank('验证集',178.9);
 if(hits.has('分类')&&/(?:类别|哪一类|几类|标签)/.test(s)&&!/(?:许可|谁能访问|隐私|共享|图像|拍照|文字|照片|画|猫|狗)/.test(s))rank('分类',179);
 if(hits.has('回归')&&/预测|预报|估计|估算|猜/.test(s)&&/(?:温度|用电量|价格|气温|多少|降雨量|身高|收入|销量|长度|客流量|连续数)/.test(s)&&!/(?:差值|误差|算错|残差)/.test(s))rank('回归',178.8);
 if(hits.has('语义搜索')&&/(?:按意思|大概|含义|大意|意思).*(?:查|搜|找)|(?:查|搜|找).*(?:意思|大概|含义|大意)/.test(s))rank('语义搜索',179);
 if(hits.has('分类阈值')&&/分数|概率|得分|门槛|数字/.test(s)&&/高于|超过|低于|达到|分界|判成|阈值|分数线|才算|门槛|判为|分成/.test(s)&&!/(?:两种|召回率|精确率|漏报|误报)/.test(s))rank('分类阈值',178.5);
 if(hits.has('聚类')&&/(?:归堆|自动分组|聚集|凑成|放在一起|分成几堆|归为一类)/.test(s))rank('聚类',178.4);
 if(hits.has('能耗比较')&&/(功率|瓦数)/.test(s))rank('能耗比较',178.2);
 contextFind(query,rank);
 reverseFind(query,rank);
 if(/(声音|语音|口述|录音|说话|讲话)/.test(s)&&/(转(?:成|换成)?文字|变成文字|打成字|写成字|写下来|转成字|听写|字幕)/.test(s)&&!/(文字转语音|读出来|朗读|多模态|同时|图像|图片|视频)/.test(s)){
   rank('语音识别',179.8);
   if(hits.has('多模态模型'))hits.set('多模态模型',110)
 }
 return hits
}
