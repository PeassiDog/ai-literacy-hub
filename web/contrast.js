/* A few pairs have a quantity, a common picture, or an order worth putting
   directly into the search result. Never add a third unrelated suggestion. */
// The fitted curves and the two recorded waveforms are the only examples
// that rely on the underlying laboratory data. All other diagrams are local SVG.
function usesTrialData(result){
 const id=result?.comparisonId;
 return id===12||id===22||id===34
}
function comparePicture(id){
 const trip=triplets.find(t=>t[3]===id),keys=trip?trip[0]:comparisons[id-1]?.slice(0,2);
 if(!keys)return '';
 const [a,b]=keys;
 const meter=(label,n,total,accent)=>'<div class="lensNumber" data-x="'+n+'" data-y="'+total+'"><span>'+label+'</span><span aria-hidden="true"><i style="transform:scaleX('+(n/total)+');background:'+accent+'"></i></span><b>'+n+' / '+total+'</b></div>';
 const arrows=(l,r)=>'<span class="compareOrder">'+l+icon('arrow',18)+r+'</span>';
 const row=(first,second)=>'<div class="alignedPair"><span>'+first+'</span><span>'+second+'</span></div>';
 const label=t=>'<span class="compareAxis">'+t+'</span>';
 const example=(t,body)=>'<div class="comparisonInk" data-case="'+id+'">'+(t?label(t):'')+body+'</div>';
 const svg=(content,w,h,hint)=>'<svg class="miniFigure" role="img" aria-label="'+hint+'" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'">'+content+'</svg>';
 const enclose=(whole,part,detail='')=>example(detail,'<div class="setArea"><span>'+whole+'</span><strong>'+part+'</strong></div>');
 const lines=(title,...data)=>example(title,data.map(([key,start,end])=>row(key,end==null?start:arrows(start,end))).join(''));
 const sampleCard=(tag='海豚',color='#0284c7',labeled=true)=>{
  const body='<rect x="4" y="4" width="28" height="24" rx="5" fill="'+color+'" opacity=".18" stroke="'+color+'" stroke-width="1.6"/><path d="'+(tag==='鲨鱼'?'M10 19q8-8 16 0M24 12v10':'M10 17q8-7 16 0M24 17h5')+'" stroke="'+color+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  const mark=labeled?'<rect x="2" y="29" width="32" height="11" rx="3" fill="var(--tone-0)" opacity=".92"/><text x="18" y="37.5" text-anchor="middle" font-size="8" fill="#fff">'+tag+'</text>':'';
  return svg(body+mark,36,42,labeled?tag+'带标签样本':'无标签样本')
 };
 const applePair=(distinct=false,framed=false)=>{
  const items=[21,58].map((x,j)=>{
   const c=distinct&&j?'var(--tone-1)':'var(--tone-0)';
   return '<circle cx="'+x+'" cy="21" r="10.5" fill="'+c+'" opacity=".86"/><path d="M'+x+' 10.5q3-4 5-2" stroke="#15803d" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
     (framed?'<rect x="'+(x-14)+'" y="5" width="28" height="30" rx="3" fill="none" stroke="currentColor" stroke-dasharray="3 2"/>':'')
  }).join('');
  return svg(items,80,38,distinct?'区分左右两颗苹果':'标出两颗同类苹果')
 };
 if(id===4)return lines('花园浇水哪一步用了 AI',['定时喷淋','到 7 点','雨天照喷'],['智能判断','看云雨花情','自动停喷']);
 if([5,44,45].includes(id)){
   const types=['监督学习','无监督学习','强化学习'];
   return example('机器学习中的三种方法','<div class="learningWays">'+types.map(t=>'<span class="'+(t===b?'chosen':'')+'">'+t+'</span>').join('')+'</div>')
 }
 if([6,7,8,43,105].includes(id)){
   const pts=[[12,10,0],[18,16,0],[14,22,0],[22,12,0],[36,9,1],[42,15,1],[38,21,1],[45,11,1],[56,14,2],[62,10,2],[59,22,2],[65,18,2]];
   const cluster=svg(pts.map(([x,y,g])=>'<circle cx="'+x+'" cy="'+y+'" r="2.7" opacity=".86" fill="var(--tone-'+g+')"/>').join(''),72,32,'按外形聚成的三堆玩具');
   const path=svg('<path d="M5 18H17.6V5H68V18" stroke="var(--tone-1)" fill="none" stroke-linejoin="round" stroke-width="2.5"/><circle cx="5" cy="18" r="3.6" fill="currentColor"/><circle cx="68" cy="18" r="3.6" fill="var(--tone-1)"/>',72,29,'绕坑拿大奖路线');
   const group={'监督学习':[sampleCard('海豚','#0284c7',true),'给定标准答案'],'分类':[sampleCard('鲨鱼','#0f766e',true),'判别所属类别'],'无监督学习':[cluster,'按外形自动分组'],'聚类':[cluster,'12 件玩具分三堆'],'强化学习':[path,'按长期总分调策略']};
   return lines('这些任务各自靠什么学习',...keys.map(k=>[k,...group[k]]))
 }
 if(id===9){
   const boxIcon=clock=>svg('<rect x="6" y="7" width="32" height="24" rx="6" fill="var(--tone-0)" opacity=".16" stroke="var(--tone-0)" stroke-width="1.8"/><text x="22" y="23" text-anchor="middle" font-size="11" fill="currentColor" font-weight="650">'+(clock?'22分':'骑手')+'</text>',44,38,clock?'估算送达分钟数':'选择配送方式');
   return lines('面对同一笔外卖订单的两种判断',['分类',boxIcon(false),'步行 / 骑手 / 专车三选一'],['回归',boxIcon(true),'估算送达时间 22 分钟'])
 }
 if(id===12){
   const {ys,fit,zig,constant,error}=diagramSamples.curves;
   const dot=(x,y)=>'<circle r="2" cx="'+r2(x)+'" cy="'+r2(y)+'" fill="currentColor" opacity=".68"/>';
   const X=t=>4+8*t,Y=v=>4+(v-94)*.185;
   const plots=[()=>constant,fit,zig].map((fn,j)=>{
     const pts=Array.from({length:41},(_,i)=>r2(X(i/4))+','+r2(Y(fn(i/4)))).join(' ');
     const line='<polyline points="'+pts+'" fill="none" stroke="var(--tone-'+j+')" stroke-width="1.95" stroke-linejoin="round"/>';
     const graph=svg(line+ys.map((v,x)=>dot(X(x),Y(v))).join(''),88,42,['水平线没跟上趋势','曲线接近原来的趋势','折线经过每个旧点'][j]);
     return '<div class="fitMini"><span>'+['欠拟合','抓住趋势','过拟合'][j]+'</span>'+graph+'<b data-error="'+error(fn)+'">'+error(fn).toFixed(1)+'</b></div>'
   });
   return example('画线用 11 个旧点 · 下方是 5 个新点的平均绝对误差','<div class="fitCopies">'+plots.join('')+'</div>')
 }
 if(id===17)return enclose('大模型','大语言模型','按主要处理对象看');
 if(id===20){
   const rows=[[1,'22 毫米','9 克'],[2,'25 毫米','11 克'],[3,'68 毫米','140 克']];
   return example('果园水果测量表 · 取前三条记录','<div class="miniRecord"><span>记录</span><span>直径</span><span>重量</span>'+rows.map((v,i)=>v.map(x=>'<b class="'+(i===1?'sampleInk':'')+'">'+x+'</b>').join('')).join('')+'</div>'+label('每一行记录就是一个样本'))
 }
 if(id===21)return example('监督学习样本示意','<div class="digitCase">'+sampleCard('鲨鱼','#0f766e',true)+'<span>'+row('标签','答案 鲨鱼')+row('特征','尾形 竖尾 · 身色 灰蓝')+'</span></div>');
 if(id===24)return lines('两种能力可以同时出现',['聊天','收到问题','给出文字回复'],['按目标行动','查看环境结果','选择下一步动作']);
 if(id===25)return enclose('机器学习模型','神经网络');
 if(id===26||id===27||id===104){
   const cols={'中央处理器':['CPU','通用计算与协调'],'图形处理器':['GPU','大批相似的并行运算'],'神经处理单元':['NPU','加速神经网络运算']};
   const picture=k=>k==='CPU'?'<path d="M3 10H16L20 6H30L34 10H49M16 10L20 17H30L34 10M45 6L49 10L45 14" stroke="currentColor" stroke-width="1.7" fill="none"/>':k==='GPU'?Array.from({length:12},(_,i)=>'<rect x="'+(3+i%6*8)+'" y="'+(3+9*(i>5))+'" width="5.6" height="6" rx="1.6" fill="currentColor"/>').join(''):'<path d="M7 5L25 4L44 10L25 17L7 5M7 16L25 4M7 16L25 17" stroke="currentColor" stroke-width="1.2" fill="none"/>'+[[7,5],[7,16],[25,4],[25,17],[44,10]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="currentColor"/>').join('');
   return lines('常见分工',...keys.map(name=>{
     const [k,t]=cols[name];
     return ['<span class="chipTask">'+svg(picture(k),53,22,'任务示意')+k+'</span>',t]
   }))
 }
 if(id===28)return lines('监督学习工作阶段',['训练','对照标注海豚与鲨鱼','反复调准尾形比重'],['推理',sampleCard('鲨鱼','#0f766e',false),'直盯竖尾认出鲨鱼']);
 if(id===29)return lines('同一套通用训练步骤喂入不同数据',['算法','提线索 → 找分界 → 调参数（步骤不变）'],['模型','喂猫狗练出认猫狗模型 A，换车照练出辨车型模型 B']);
 if(id===30){
   const branch=svg('<path d="M100 1C100 18 37 7 37 23M100 1C100 18 163 7 163 23M33 18L37 23L41 18M159 18L163 23L167 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',200,26,'可能同时影响两者');
   return example('一种需要排查的共同原因','<div class="causeMini"><b>夏季高温强晒</b>'+branch+'<span>冰淇淋销量</span><span>皮肤晒伤人数</span></div>')
 }
 if(id===32)return lines('一种常见顺序',['预训练','大量通用材料','打好基础模型'],['微调','专项精选材料','适应特定任务']);
 if(id===33)return lines('让回答更符合要求的两种办法',['微调','继续训练','改变内部参数'],['改提示词','调整输入要求','参数保持不变']);
 if(id===37){
   const source=[80,160,80,80],repeated=[100,100,100,100];
   const bars=data=>svg(data.map((x,i)=>'<rect x="'+(i*15+4)+'" y="'+r2(27-(x-50)*.22)+'" width="9" height="'+r2(Math.max(2,(x-50)*.22))+'" fill="var(--tone-0)" rx="1.35"/>').join(''),64,29,data.join('、'));
   return lines('50 米冲刺心率 · 原始四点与均值对照',['原始四点',bars(source),'80、160、80、80 次/分'],['只存均值',bars(repeated),'四个 100 次/分（丢 160 尖峰）'],['无损恢复',bars(source),'与原始四点完全一致'])
 }
 if(id===38)return lines('采样一词在两个场景中的不同含义',['生成文字','按候选概率','抽取下一个词元'],['录制声音','每秒定时记录','16,000 次振幅']);
 if(id===39)return example('单个神经元加权求和示例','<div class="addMini"><span>2 × <b>0.6</b></span>＋<span>1 × <b>0.4</b></span>＋<span><em>0</em></span>＝ 1.6</div>'+row('权重 · 分别相乘','偏置 · 单独相加'));
 if(id===41)return example('六张训练样本卡分批学习','<div class="oneBatch">'+[true,true,true,false,false,false].map(r=>sampleCard(r?'海豚':'鲨鱼',r?'#0284c7':'#0f766e',true)).join('')+'</div>'+label('每批 3 张分 2 批；练完全部 6 张样本才算走完 1 轮。'));
 if([46,47,48].includes(id)){
   const masked='人<span class="gapChar">_</span>智能';
   const tags={'监督学习':[sampleCard('海豚','#0284c7',true),'全部贴好答案'],'半监督学习':[sampleCard('海豚','#0284c7',true)+sampleCard('无标','#64748b',false),'只标少数几张'],'自监督学习':[masked,'遮住原字补回工']};
   return lines('三种学习方式里答案的不同来源',...keys.map(k=>[k,...tags[k]]))
 }
 if(id===49)return enclose('人工智能','生成式人工智能');
 if(id===50){
   const spot='<b class="gapChar">_</b>';
   return lines('以单字为单位的训练方式对比',['原始 BERT','人'+spot+'智能','看前后补中间'],['GPT','人工智'+spot,'顺着前文续下文'])
 }
 if(id===51)return enclose('循环神经网络','长短期记忆网络');
 if(id===18)return lines('AI 任务可以用不同方法完成',['规则推理','按已知条件','逐步推出结论'],['语言大模型','读完已有文字','逐块续写下文']);
 if(id===19)return lines('用 GPT 续写时，两种说法都成立',['看能力','生成新文字','生成式 AI'],['看模型','GPT 架构','大语言模型']);
 if(id===54||id===55){
  const weights=[[13,36],[7,24,42],[7,24,42],[24]];
  const knots=weights.map((column,j)=>column.map(y=>[j*22+5,y]));
  const edges=knots.slice(1).map((group,j)=>group.map(([x,y])=>knots[j].map(([a,b])=>'<path d="M'+a+' '+b+'L'+x+' '+y+'" stroke="var(--tone-0)" opacity=".55"/>').join('')).join('')).join('');
  const picture=svg(edges+knots.flat().map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="var(--tone-1)"/>').join(''),77,50,'多层神经网络示意');
  return id===54?example('用多层神经网络学习',row(picture,arrows('逐层组合','学出规律'))):lines('看两个不同的分类角度',['监督学习',sampleCard('海豚','#0284c7',true),'靠标注答案学'],['深度学习',picture,'靠多层网络算'])
 }
 if(id===56)return lines('两种学习方法举例',['无监督聚类','12 件无标玩具','按外形聚成三堆'],['自监督填空','人<span class="gapChar">_</span>智能','补回遮住的工字']);
 if(id===57)return lines('两种优化方式改变的部位',['检索增强','先查现成资料','放进当前输入'],['微调','拿专项样本再练','直接修改参数']);
 if(id===58||id===59)return lines('同一项资料需求的两种处理方式',['搜索','查找排序','列出原始资料'],id===58?['检索增强','对照资料','组织回答']:['纯生成','仅凭已有参数','直接写出回答']);
 if(id===60)return enclose('Transformer 模型','GPT');
 if(id===61)return example('按单字简化切分示意',row('分词',arrows('人工智能','<span class="glyphSplit">'+'人工智能'.split('').map(k=>'<b>'+k+'</b>').join('')+'</span>'))+label('这一种切法得到 4 个词元'));
 if(id===62)return lines('两种风险举例',['评估失真','测试答案','混进训练练习'],['隐私受损','个人信息','被擅自公开']);
 if(id===63)return lines('排查偏差时的两个检查重点',['数据代表性','核对哪些群体','在采集中被遗漏'],['判断公平性','核对哪些群体','在实际中更常被错判']);
 if(id===64){
   const face=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="none" stroke="var(--tone-0)" stroke-width="1.65"/><path d="M'+(x-4)+' '+(y-2)+'v1m8 -1v1m-8 4q4 3 8 0" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" fill="none"/>';
   return lines('从找出人脸到比对身份',['检测',svg(face(38,16)+'<rect x="24" y="2" width="28" height="28" rx="3" fill="none" stroke="currentColor" stroke-dasharray="3 2"/>',76,32,'标出人脸的位置'),'框出人脸位置'],['识别',svg(face(13,16)+face(63,16)+'<path d="M29 16h18m-14 -4l-4 4 4 4m10 -8l4 4 -4 4" fill="none" stroke="var(--tone-1)" stroke-width="1.65"/>',76,32,'比较两张人脸'),'核对是否为同一人'])
 }
 if(id===65)return lines('装在一起时的分工',['智能体','观察环境情况','选择下一步动作'],['实体机器人','驱动轮子与机械臂','在现实里执行动作']);
 if(id===66||id===106){
   return example('同一盘水果照片三路处理示意','<div class="inputLine">'+['水果拼盘照片','认种类 / 算热量 / 配做法','4 种水果 · 180 千卡 · 沙拉步骤'].map((v,j)=>'<span><b>'+['输入','处理','输出'][j]+'</b><em>'+v+'</em></span>').join(icon('arrow',16))+'</div>')
 }
 if(id===67)return lines('核对真伪时的重点',['说法可疑','追查原始出处','核对数据依据'],['声像可疑','换官方渠道','直接联系本人核实']);
 if(id===68)return enclose('模型训练','微调','以已训练好的基础模型为起点');
 if(id===52)return example('',row('传感器',arrows('光线强弱','电信号'))+row('感知机',arrows('输入数值','预测类别')));
 if(id<=3)return example('','<div class="insideSet"><span>人工智能</span><div><span>机器学习</span><strong>深度学习</strong></div></div>');
 if([10,11,53].includes(id)){
   const set=[['训练',6],['验证',2],['测试',2]];
   return example('把 10 枚纪念邮票严格拆成三份（6 / 2 / 2），分别用于','<div class="partsOfOne">'+set.map(([name,n],j)=>'<span style="--n:'+n+';--pen:var(--tone-'+j+')">'+name+'<b>'+n+' 枚</b></span>').join('')+'</div>')
 }
 if(id>=13&&id<=16||id===103){
   const yes=3,lost=1,extra=2,no=4,total=10;
   const data={'准确率':[yes+no,total],'精确率':[yes,yes+extra],'召回率':[yes,yes+lost],'错误率':[lost+extra,total]};
   const desc={'准确率':'捞对 3 枚金币、排除对 4 个旧瓶盖','精确率':'一网捞起的 5 件里，真正是金币的占比','召回率':'沙滩全部 4 枚金币里，成功捞起的占比','错误率':'全部 10 件物品里，判错的占比'};
   return example('沙滩寻宝实测 10 件物品（4 枚金币、6 个瓶盖）。一网捞起 5 件，其中 3 枚是真金币。',keys.map((k,i)=>'<div class="metricSense"><span>'+desc[k]+'</span>'+meter(k,...data[k],'var(--tone-'+i+')')+'</div>').join(''))
 }
 if(id===22||id===34){
   const src=signals().voiceWaves.find(s=>s.audio&&s.word==='你好');
   const wave='<svg class="tinyWave" viewBox="0 0 80 24" role="img" aria-label="晴天，声音">'+Array.from({length:40},(_,j)=>{
     const h=Math.max(1,10*Math.max(...src.peaks.slice(4*j,4*j+4))/255);
     return '<path d="M'+(1+2*j)+' '+r2(12-h)+'v'+r2(h*2)+'" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>'
   }).join('')+'</svg>';
   const txt=id===22?'<b>晴天</b>':'<b>阅览室</b>',photo='<b class="tinyCamera">阅览室</b>';
   return example('',row(a,arrows(wave,txt))+row(b,id===22?arrows(txt,wave):arrows(photo,txt)))
 }
 if(id===23||id===35){
   const task=id===35;
   const pair=keys.map((name,i)=>{
     const square=applePair(!task&&i,task&&i);
     const subtitle=task?['画面有苹果','框出两处位置'][i]:['同属苹果类','区分左右两颗'][i];
     return row(name,arrows(square,'<b>'+subtitle+'</b>'))
   }).join('');
   return example('',pair)
 }
 if(id===31){
   return example('两类算法都用字母 K，分别代表请几位近邻投票和聚成几堆',row(a,arrows('请 5 颗最近果投票','红果 4 票、青果 1 票'))+row('K 均值',arrows('12 件玩具聚 3 堆','毛绒熊、小汽车、木积木')))
 }
 if(id===36){
   return example('2024 年全球互联网使用率估计（总平均约 68%）',meter('城市人口',83,100,'var(--tone-0)')+meter('农村人口',48,100,'var(--tone-1)')).replaceAll('83 / 100','约 83%').replaceAll('48 / 100','约 48%')
 }
 if(id===40)return example('无人机目标圆心 0 米，当前偏左 2 米（−2 米）',row(a,'−2 − 0 = −2 米')+row('平方损失','(−2)² = 4'));
 if(id===42)return example('10 封测试邮件（5 封垃圾、5 封正常），拦截门槛设为 52 分',row('误报 1 封',arrows('实际正常（56 分）','错拦进垃圾箱'))+row('漏报 1 封',arrows('实际垃圾（48 分）','漏放进收件箱')));
 return ''
}
