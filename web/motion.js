/* Original animated plates. All state is calculated from the selected time. */
const stagePalettes={
 day:{stage:'#F6F9FE',base:'#FFFFFF',card:'#FFFFFF',grid:'#D3DFEE',ink:'#0F172A',sub:'#475569',
   blue:'#1A5CE0',cyan:'#006589',green:'#087363',amber:'#914806',purple:'#6345C9',red:'#B62936',
   tint:'#E5EEFC',good:'#E1F5EC',bad:'#FDE6E2',track:'#DCE6F4',edge:'#91A9C7',gold:'#B8620A'},
 night:{stage:'#0C1527',base:'#13223B',card:'#13223B',grid:'#2B4266',ink:'#F8FAFC',sub:'#CBD5E1',
   blue:'#82BDFF',cyan:'#64DEFF',green:'#42DFC4',amber:'#F8B858',purple:'#BDADFF',red:'#FF9D96',
   tint:'#173154',good:'#123837',bad:'#482531',track:'#2B4266',edge:'#52759D',gold:'#F8B858'},
 cinema:{stage:'#0A1324',base:'#12213B',card:'#132340',grid:'#273E63',ink:'#F8FAFC',sub:'#C2D1E8',
   blue:'#7AB8FF',cyan:'#5CE1E6',green:'#3EE0B8',amber:'#FFB84D',purple:'#BDA8FF',red:'#FF9690',
   tint:'#173158',good:'#113B39',bad:'#492331',track:'#223759',edge:'#5679A4',gold:'#FFB84D'}
};
let cinemaMode=false;
function withCinema(fn){const prev=cinemaMode;cinemaMode=true;try{return fn()}finally{cinemaMode=prev}}
function stageTheme(isNight){return isNight?stagePalettes.night:stagePalettes.day}
// Interactive films, posters and GIFs render on the optical cinema palette;
// inline mini-labs and paper plates follow the active reading theme.
const C=Object.fromEntries(Object.keys(stagePalettes.day).map(key=>[key,null]));
for(const key of Object.keys(C))Object.defineProperty(C,key,{get(){
 return (cinemaMode?stagePalettes.cinema:stageTheme(typeof document!=='undefined'&&document.documentElement.dataset.theme==='night'))[key]
}});
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>(t=clamp(t),t*t*(3-2*t)),seg=(t,a,b)=>ease((t-a)/(b-a)),r2=a=>Math.round(a*100)/100;
function rng(x){return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)}
function tx(x,y,t,n=22,c=C.ink,w=500,anchor='middle',a=1){return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="'+n+'" font-weight="'+w+'" opacity="'+r2(a)+'">'+t+'</text>'}
function box(x,y,w,h,c,rad=12,b='none',bw=1,a=1,dash=''){if(typeof a==='string'){dash=a;a=1}return '<rect x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(Math.max(0,w))+'" height="'+r2(Math.max(0,h))+'" rx="'+rad+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+bw+'" opacity="'+r2(a)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
function circ(x,y,r,c,a=1,b='none',bw=1){return '<circle cx="'+r2(x)+'" cy="'+r2(y)+'" r="'+r2(Math.max(0,r))+'" fill="'+c+'" opacity="'+r2(a)+'" stroke="'+b+'" stroke-width="'+bw+'"/>'}
function shape(d,c,b='none',w=1,a=1,dash=''){return '<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+r2(w)+'" opacity="'+r2(a)+'" stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>'}
const path=(d,c,w=1.5,a=1,dash='')=>shape(d,'none',c,w,a,dash);
const ln=(x,y,u,v,c=C.grid,w=1.6,a=1,dash='')=>path('M'+[x,y].map(r2)+'L'+[u,v].map(r2),c,w,a,dash);
const put=(g,x=0,y=0,k=1,a=1,angle=0)=>'<g transform="translate('+r2(x)+' '+r2(y)+') rotate('+r2(angle)+') scale('+k+')" opacity="'+r2(a)+'">'+g+'</g>';
function fade(g,a){
 if(a<=0)return '';
 if(a>=1)return g;
 // Moving marks may fade. Labels should already be readable when they appear.
 if(g.startsWith('<text ')&&!/(?:<rect|<path|<circle|<g )/.test(g))return a<.105?'':'<g opacity="'+r2(.87+.13*a)+'">'+g+'</g>';
 return '<g opacity="'+r2(a)+'">'+g+'</g>'
}
const arrow=(x,y,u,v,c=C.cyan,w=2)=>ln(x,y,u,v,c,w)+put(shape('M-12 -6L1 0L-12 6L-8 0Z',c),u,v,1,1,Math.atan2(v-y,u-x)*180/Math.PI);
const light=(x,y,c=C.cyan,r=4,a=1)=>fade(circ(x,y,r*4,c,.055)+circ(x,y,r*2.2,c,.14)+circ(x,y,r*1.4,c,.3)+circ(x,y,r,c)+circ(x,y,r*.55,'white'),a);
function trail(x,y,u,v,t,c=C.cyan,r=4){
 const a=clamp(t);return ln(x,y,u,v,c,1.8,.2)+ln(x,y,mix(x,u,a),mix(y,v,a),c,2,.85)+(a>0&&a<1?light(mix(x,u,a),mix(y,v,a),c,r):'')
}
/* A short light trace connects a change with its consequence. One active
   object at a time, no idle motion, no dependence on a running clock. */
function channelPath(points,c,t=1,width=2.4){
 const d=points.map(([x,y],i)=>(i?'L':'M')+r2(x)+' '+r2(y)).join(''),p=clamp(t);
 let h=path(d,c,width,.18);
 if(p<=0)return h;
 const lengths=[0];
 for(let i=1;i<points.length;i++)lengths.push(lengths[lengths.length-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const span=lengths[lengths.length-1]*p,j=Math.min(lengths.length-1,Math.max(1,lengths.findIndex(l=>l>=span)));
 const [x,y]=points[j-1],[u,v]=points[j],m=clamp((span-lengths[j-1])/(lengths[j]-lengths[j-1]||1));
 const x1=mix(x,u,m),y1=mix(y,v,m),wire=points.slice(0,j).concat([[x1,y1]]).map(([x,y],k)=>(k?'L':'M')+r2(x)+' '+r2(y)).join('');
 h+=path(wire,c,width*6,.035)+path(wire,c,width*2.8,.10)+path(wire,c,width,.92);
 if(p<1)h+=light(x1,y1,c,4.4);
 else h+=put(shape('M-13 -6L1 0L-13 6L-9 0Z',c),u,v,1,1,Math.atan2(v-y,u-x)*180/Math.PI);
 return h
}
function beamGauge(x,y,w,value,c,h=12){
 const l=w*clamp(value);
 if(l<.5)return box(x,y-h*.5,w,h,C.grid,h*.5);
 return box(x,y-h*.5,w,h,C.grid,h*.5)+box(x,y-h*.9,l,h*1.8,c,h,'none',0,.08)+
   box(x,y-h*.5,l,h,c,h*.5)+box(x+2,y-h*.36,Math.max(0,l-4),h*.22,'white',h*.15,'none',0,.28)+
   circ(x+l-h*.5,y,Math.max(1.3,h*.17),C.ink,.92)
}
function meter(x,y,w,value,c=C.green,h=13){return box(x,y,w,h,C.track,h/2)+box(x,y,w*clamp(value),h,c,h/2)}
const label=(x,t,c=C.sub)=>tx(x,54,t,23,c,580);
function glyphUnits(s){
 return Array.from(s).reduce((k,x)=>k+(/[0-9A-Za-z/.%+ -]/.test(x)?.62:1),0)
}
function caption(){return ''}
function backdrop(){
 const p=stagePalettes.cinema;
 const defs='<defs><radialGradient id="aura"><stop stop-color="'+p.blue+'" stop-opacity=".15"/><stop offset="1" stop-color="'+p.blue+'" stop-opacity="0"/></radialGradient></defs>';
 return defs+box(0,0,1200,410,p.stage,0)
}
const scenes={};
function film(id,title,steps,caps,paint,poster=0,duration=3.35){
 if(steps.length!==caps.length)throw Error(id);
 duration=({intro:5.05,supervised:5.25,cluster:5.25,reinforce:6.4,flow:5.8,network:5.1,metrics:5.1,threshold:5.25,split:5.3,fit:5.2,tree:4.8,token:4.5,source:5.2,loop:5.05,diffuse:5.15})[id]||duration;
 const longest=Math.max(...caps.map(glyphUnits));
 // Encode whole 25 Hz frames. Leave a quiet interval to read the completed state.
 duration=Math.ceil(Math.max(duration,Math.min(6.4,longest/5.35))*25-1e-7)/25;
 scenes[id]={id,title,steps,caps,paint,poster,duration,seconds:duration*steps.length}
}
// An action precedes its explanation. The stable reading interval follows it.
const cues={
 intro:[null,'从左到右按时间切片，分析高低频声音强弱。','说话有快有慢，先把新声音与各条词表模板对齐。','把当前发音的声纹起伏轮廓叠到三条模板槽上比对。','换测词表外的早安，观察强行三选一与拒识线的差别。'],
 supervised:[null,'观察熟芒果和青芒果的果皮与软硬线索，用初始权重试猜第 1 颗。','初始权重把熟果猜成青果，拿它与人工标签逐项核对。','用 6 颗带标签芒果反复核对纠偏，观察两条权重滑块怎样变化。','练完多轮重看同一颗芒果，对比训练前后的打分变化。','换一颗从未参加训练的新芒果，检验学好的权重是否管用。'],
 cluster:['拿掉 36 部影片的类型标签，只保留片长与笑点两个数字。','横轴看片长，纵轴看笑点数，把每部影片标到坐标平面上。','让每部影片自动归入离自己最近的中心点。','算出每堆影片的平均位置，把中心点移到新中心。','留意那颗白圈影片，随着中心移动它会改投更近的一堆。','反复更新中心直到不再换组，三堆相似影片自然分开。'],
 reinforce:[null,'先向右走，观察每走一步的分数变化。','尝试从下方绕过障碍物。','这一次改走上方路线对比总分。',null,'回到起点，按比较后的高分路线再走一遍。'],
 flow:['只看果实直径，先把已知的樱桃和橘子排到标尺上。','找出最大樱桃与最小橘子之间的中点 4.0 厘米作为分界线。','新来一颗 4.3 厘米的果子，对照 4.0 厘米分界线直接归类。','把新测得的一颗 4.2 厘米小橘子补进训练样本。','补入新样本后重新求中点，分界线自动往左微调。','拿两条从未练过的新水果记录检验更新后的分界线。'],
 network:['把许多计算单元连成多层网络，观察亮起的局部像素线索。','每条连线上都有一个权重，信号经过时先乘上它。','先把两路乘积加到一起算出总分。','经过门控过滤，只把有效激活信号继续往后传。','微调关键线索的权重，观察最终得分怎样变化。','对比负数归零与正数保留，理解逐层筛选的作用。'],
 metrics:['准备 50 封校园测试邮件，包含 25 封垃圾邮件和 25 封正常邮件。','把每封邮件按真实类别和系统判断装进四个格子。','把判对的垃圾邮件和正常邮件相加除以 50，算出准确率。','只盯住被系统拦进垃圾箱的 23 封，算出精确率。','只盯住本来就是垃圾邮件的 25 封，算出召回率。','同一张统计表，换一个关心的问题就要切换对应分母。'],
 threshold:['固定 50 封邮件各自的垃圾风险得分，先看原始分布。','把门槛设在 0.50，达到门槛就拦进垃圾箱。','把门槛往右推高到 0.70，误报归零但漏放明显变多。','把门槛往左拉低到 0.45，拦住更多垃圾却错拦正常通知。','并排对比三档门槛，根据场景代价选出平衡点。'],
 split:['把 150 道校园科学题放进总题库准备拆分。','按比例分成 90 道训练集、30 道验证集和 30 道保密测试集。','只用 90 道训练集让模型反复练习摸索规律。','拿 30 道验证集公平对比两种做法，测试集全程上锁。','敲定方案后拆封最后 30 道测试题，测出真实成绩。','一旦偷看测试成绩回头改方案，期末考卷就会失去公正性。'],
 fit:['这道拟合题用一条温和弧线出题，目标是从 11 个旧点猜 5 个新点。','试着用一条水平直线去贴合，结果太粗没跟上趋势。','换一条温和曲线去贴合，刚好抓住整体变化趋势。','换成强行穿过每个旧点的锯齿折线，连杂音都背了下来。','放入 5 个没见过的新点，看看它们最贴近哪条线。','把五处偏差相加再除以 5，比较三条线的真实新题误差。'],
 tree:[null,'同样八张图形，先比较哪种切分能最快分出独立一类。','圆形里既有乙又有丙，再添第二个特征继续细分。','外框形状和中心圆点各自决定一次分支走向。','沿着分支走到最末端的叶子格子，核对预测类别。','保持外框相同，换成中心无圆点的圆形图看它落向哪边。'],
 source:['查证小学生能否独自使用开放式生成功能，先比对两份网页摘录。','核对两份网页各自标注的出处文件与条文位置。','只看标题不够，要把正文逐句并排核对。','上下对齐找出被省略的关键限定条件。','沿两条线索追回官方原文，确认完整规定。'],
 loop:[null,'连续点开四条蓝色主题的内容。','把这些点击记录交给排序系统。','继续只按点击偏好推荐，再算一轮。','调整推荐规则，为其他主题留出位置。','沿用四类均分的目标，再算一轮。'],
 diffuse:['阶段一练猜噪：先看清图配文字，再往画面一步步撒满雪花噪点。','模型看模糊图和文字提示，学着把刚才撒进去的噪声准确猜出来。','进入阶段二画新图：清空原图，只给文字提示山间的日出。','从一团全新的随机雪花噪点出发作为空白画布。','按步减去预测出的噪声，山脉与晨光轮廓一步步浮现。','去噪完成得到一张全新创作的山间日出画面。'],
 token:['把整句中文切成一个个最小词块，准备逐块往后推算。','统计已有语料里紧跟在当前词块后面的候选字词。','按概率给候选块打分，选中最契合的下一个片段。','把刚选出的片段拼到已有前文末尾。','带着加长后的前文继续推算紧随其后的下一块。','循环接龙直到整句话自然收尾。']
};
function cueFor(d,i,p){
 return d.id==='intro'?voiceLine(i):d.caps[i]
}
function revealPhase(id){return id==='reinforce'?.56:.932}
/* A first visit starts with the objects and the question. Saved progress and
   deep links to a specific step stay exactly where the reader left them. */
const openingLine={
 intro:'对着手机说出你好，电脑先收下声音并调出词表里存好的三个样本。',
 flow:'果园分拣台按直径区分樱桃和橘子，先观察已知的几颗样本。',
 features:'训练照片里小狗总在白雪地、小猫总在绿草地，观察程序会抓住什么线索。',
 supervised:'教分拣机挑出熟芒果与青芒果，先给 6 颗练习果贴好标签。',
 cluster:'先拿掉 36 部影片的类型标签，只按片长和笑点数量自动分堆。',
 reinforce:'从蓝点走到绿点：走一步扣 1 分，撞墙另扣 5 分，到达终点加 10 分。',
 diffuse:'扩散模型分两阶段：先看清图加噪学猜噪，再从随机雪花一步步去噪出新图。',
 token:'把句子切成一个个小词块，顺着已有前文逐块推算下一个片段。',
 window:'模型一次能同时看清的文字上限是一扇固定宽度的窗口，超出时最早内容会被挤出。',
 retrieve:'先查证再作答：看 AI 编造的逼真引用如何露馅，再看检索增强如何先开档案柜。',
 calibrate:'把天气预报自报的降雨概率按档归类，拿历史实际下雨比例逐档对齐校准。',
 network:'真实猫脸进入神经网络：依次经过像素、边缘线条、五官部件与权重过滤认出猫。',
 pipeline:'三步出游助手依次听写目的地、查天气、定清单，追踪开头一处误听如何逐级偏航。',
 source:'查阅小学生能否独自使用开放式内容生成功能，对照两份网页摘录追回原件。',
 fairness:'检查同一套人脸分类系统在不同肤色与性别分组上的错误率差距。',
 copies:'把本地录音另存一份独立副本，验证删掉原件后副本是否依然留存。',
 distort:'把安静书房里 50 个熟字的 96% 听写测试去掉条件后夸大宣传，观察含义怎样失真。',
 parallel:'把 12 组独立乘法分给多个计算单元同步执行，对比串行与并行用时。',
 energy:'在完成同一任务且质量相当的前提下，比较功率与用时共同决定的总耗电量。',
 sequence:'依次检查 4、7、2 三个数，每遇到大于 5 的数就把计数器加 1。',
 tree:'用外框形状和中心有无圆点两条线索，把八个带标签图形样本逐层分开。',
 near:'把脆苹果和香梨按甜度与脆度标到平面上，对比请 1、3、5 颗最近水果投票的结果。',
 split:'把 150 道校园科学题严格拆成训练、验证与保密测试三份，防止选方案时提前泄题。',
 loss:'真实目标是 6，把预测偏差画成正方形面积，直观看懂平方损失。',
 fit:'用 11 个带交替测量波动的旧点拟合三条线，再用 5 个无波动新点检验真实误差。',
 metrics:'用 50 封校园邮件测试垃圾过滤，在同一张四格统计表里切换三种不同分母。',
 threshold:'固定 50 封校园邮件的垃圾风险得分，只移动人工门槛线观察误报与漏报的权衡。',
 compress:'把校园气象站 16 小时逐时气温每 4 小时取均值压缩，观察正午 36℃ 峰值如何被抹平。',
 loop:'把 20 个推荐位置分给四种内容，观察连续点击单类如何逐轮放大占比。',
 ripple:'整理同一份录音，把转写省下的时间与额外校对花掉的时间放在一起算净值。'
};
// These opening poses expose the givens without advancing the lesson.
const firstObjects={retrieve:.25,split:.45,supervised:.25,flow:.22,cluster:.22,token:.22,source:.75,diffuse:.22,features:.22,network:.20,calibrate:.22,threshold:.05,metrics:.04,loop:.71,pipeline:.82,distort:.72,parallel:.77,compress:.84,energy:.72,loss:.45,fairness:.73,ripple:.48};
function getFrame(d,t,cover=false,live=false,mobile=false){
 return withCinema(()=>{
  const l=d.steps.length,q=cover?0:clamp(t/d.duration,0,l-.00001),i=Math.floor(q),elapsed=q-i;
  const staged=false;
  const pace=d.id==='reinforce'?.76:d.id==='supervised'&&i===3?.56:d.id==='diffuse'&&i===4?.57:.72;
  const raw=Math.min(.99999,elapsed/pace);
  const p=cover?Math.max(.18,Math.min(.55,firstObjects[d.id]||.28)):i!==0?raw:Math.max(raw,firstObjects[d.id]||0);
  const pending=!cover&&staged&&p<revealPhase(d.id);
  const words=cover?(openingLine[d.id]||d.caps[0]):cueFor(d,i,p);
  const dynamic=d.id==='intro'?d.paint(i,p,cover,mobile,live):d.paint(i,p,cover),heading='';
  return {i,p,elapsed,pending,words,dynamic,heading,html:backdrop()+dynamic}
 })
}
function sheet(d,time,cover=false,slides=false){
 return withCinema(()=>{
  const f=getFrame(d,time,cover),w=1092/d.steps.length;
  const [topic,question]=d.title.split(' · '),start=55,split=start+glyphUnits(topic)*23+20;
  const qSize=question?Math.min(25,Math.max(17,Math.floor((1045-split)/Math.max(1,glyphUnits(question))))):25;
  const sky=slides?'#0F172A':C.stage,high=slides?460:510;
  const scene=slides?backdrop().split('</defs>')[0]+'</defs>'+f.dynamic:f.html;
  let h=box(0,0,1200,high,sky,0)+put(scene,slides?36:0,slides?82:100,slides?.94:1);
  h+=tx(start,42,topic,22,C.cyan,620,'start')+ln(split,21,split,45,C.grid,1.3)+tx(split+18,43,question||'',qSize,C.ink,615,'start');
  h+=tx(1144,41,(f.i+1)+' / '+d.steps.length,21,C.sub,540,'end');
  d.steps.forEach((s,k)=>{
    const x=start+w*k,c=k===f.i?C.cyan:k<f.i?C.ink:C.sub;
    const stepFont=Math.min(19.5,Math.max(14,Math.floor((w-16)/Math.max(1,glyphUnits(s)))));
    h+=tx(x,81,s,stepFont,c,k===f.i?650:480,'start');
    if(k===f.i){
      h+=box(x,95,w-9,3.5,C.grid,2)+box(x,95,Math.max(6,(w-9)*clamp(f.elapsed)),3.5,C.cyan,2);
    }else{
      h+=box(x,96,w-9,2,k<f.i?C.blue:C.grid,1.5);
    }
  });
  return '<svg xmlns="'+document.querySelector('svg').namespaceURI+'" viewBox="0 0 1200 '+high+'" width="1920" height="'+(slides?736:816)+'" font-family="CJKQuote, PingFang SC, DengXian, Microsoft YaHei, Noto Sans SC, sans-serif"><style>@font-face{font-family:CJKQuote;src:local(&quot;PingFang SC&quot;),local(&quot;DengXian&quot;),local(&quot;SimHei&quot;);unicode-range:U+2018-201D}</style>'+h+'</svg>'
 })
}
function scanBox(x,y,w,h,c){
 let g='';
 for(let j=0;j<4;j++)g+=put(path('M0 19V0H19',c,2.1,.83),x+(j===1||j===2?w:0),y+(j>=2?h:0),1,1,j*90);
 return g
}
function groupSample(){
 // Equal scale for the axes: one millimetre is eight canvas units.
 const pts=irisMM.map(d=>[290+d[2]*8,324-d[3]*8]);
 let centers=[99,54,101].map(k=>pts[k-1].slice()),states=[];
 for(let i=0;i<32;i++){
  let labels=pts.map(([x,y])=>{const d=centers.map(([a,b])=>(a-x)**2+(b-y)**2);return d.indexOf(Math.min(...d))});
  const counts=centers.map((_,k)=>labels.filter(b=>b===k).length);
  const next=centers.map((_,k)=>[0,1].map(d=>pts.reduce((s,v,j)=>s+(labels[j]===k?v[d]:0),0)/counts[k]));
  const changed=states.length?labels.filter((a,j)=>states[i-1].labels[j]!==a).length:0;
  states.push({labels,centers,next,counts,changed});centers=next;
  if(i>0&&changed===0)break;
 }
 const freq=new Map();pts.forEach(([x,y],k)=>{let key=x+','+y;if(!freq.has(key))freq.set(key,[]);freq.get(key).push(k)});
 return {pts,states,positions:[...freq.values()]}
}
function closestRegion(list,k){
 const [x,y]=list[k];
 let poly=[[305,98],[885,98],[885,316],[305,316]];
 for(let j=0;j<list.length;j++){
  if(j===k)continue;
  const [a,b]=list[j],delta=([u,v])=>2*((a-x)*u+(b-y)*v)+x*x+y*y-a*a-b*b;
  const old=poly;poly=[];
  old.forEach((pt,n)=>{
    const next=old[(n+1)%old.length],d=delta(pt),f=delta(next);
    if(d<=0)poly.push(pt);
    if((d<=0)!==(f<=0))poly.push(pt.map((v,b)=>mix(v,next[b],d/(d-f))))
  })
 }
 return 'M'+poly.map(p=>p.map(r2).join(' ')).join('L')+'Z'
}

/* 36 部无标签校园观影样本（横轴：片长 20~155 分钟，纵轴：笑点密度 1~10） */
const movieData=[
 // 动画短片群（短片长、高笑点）
 [24,8.6],[28,9.1],[32,7.9],[35,8.8],[38,8.2],[42,9.3],[45,7.6],[48,8.5],[29,7.4],[36,9.4],[44,8.9],[50,7.8],
 // 喜剧电影群（中等片长、中高笑点）
 [82,7.1],[88,6.5],[92,7.5],[96,6.1],[98,6.9],[102,5.8],[105,6.7],[108,7.3],[86,5.9],[94,6.4],[100,7.2],[110,6.2],
 // 科幻大片群（长片、低笑点）
 [122,2.6],[128,1.9],[132,3.1],[136,2.2],[140,1.6],[144,2.8],[148,2.1],[152,1.5],[126,3.4],[134,2.5],[142,1.8],[150,2.7]
];
function movieClusterSample(){
 // Map duration 15..160 -> x 270..890, laughs 0..10 -> y 330..92
 const pts=movieData.map(([m,l])=>[270+(m-15)/145*620,330-l/10*238]);
 // Offset initial centers so Round 0 -> Round 1 causes 3 real boundary swaps (incl. movie #12) and converges cleanly to [12,12,12]!
 let centers=[[460,150],[680,190],[830,305]],states=[];
 for(let r=0;r<12;r++){
   const labels=pts.map(([x,y])=>{const d=centers.map(([a,b])=>(a-x)**2+(b-y)**2);return d.indexOf(Math.min(...d))});
   const counts=[0,1,2].map(k=>labels.filter(v=>v===k).length);
   const next=[0,1,2].map(k=>counts[k]?[0,1].map(dim=>pts.reduce((s,v,j)=>s+(labels[j]===k?v[dim]:0),0)/counts[k]):centers[k]);
   const changed=states.length?labels.filter((v,j)=>states[r-1].labels[j]!==v).length:0;
   states.push({labels,centers,next,counts,changed});
   centers=next;
   if(r>0&&changed===0)break;
 }
 const swapIdx=states.length>1?states[1].labels.findIndex((v,j)=>v!==states[0].labels[j]):-1;
 return {pts,states,swapIdx:swapIdx>=0?swapIdx:12}
}
const movieCluster=movieClusterSample();
function petalMapIntro(p,compact=false){return movieIntroFrame(p,compact)}
function movieIntroFrame(p,compact=false){
 const W=compact?700:1200,H=compact?350:400,lx=W*.26,rx=W*.74;
 let h=tx(lx,46,'拿掉所有分类标签的影片',compact?22:24,C.ink,660)+tx(rx,46,'36 部待分堆的电影',compact?22:24,C.ink,660);
 h+=ln(W*.5,72,W*.5,H-28,C.grid,1.3);
 // Left: stylized film card with two intuitive measurements (片长 & 笑点)
 const a=seg(p,.04,.48);
 h+=fade(box(lx-148,86,296,232,C.card,18,C.cyan,1.9)+
   box(lx-122,108,244,44,'rgba(56,189,248,.14)',10,C.cyan,1.3)+tx(lx,137,'影片 #17 · 类型：？',20,C.cyan,660)+
   tx(lx-114,196,'片长',19,C.sub,580,'start')+meter(lx-54,183,166,98/160,C.blue,13)+tx(lx+118,196,'98分',18,C.blue,660,'end')+
   tx(lx-114,256,'笑点',19,C.sub,580,'start')+meter(lx-54,243,166,6.9/10,C.amber,13)+tx(lx+118,256,'较多',18,C.amber,660,'end')+
   tx(lx,300,'不给名字，只留片长和笑点',15.5,C.sub,540),a);
 // Right: 36 clean glowing film dots entering in neat 6x6 rack
 for(let j=0;j<36;j++){
   const col=j%6,row=Math.floor(j/6);
   const x=rx-135+col*54,y=114+row*40;
   const t=seg(p,.06+j*.012,.34+j*.012);
   const hi=j===16;
   h+=circ(x,y,hi?10:8,hi?C.amber:'#CBD5E1',t,hi?'#FFF':C.blue,hi?2.2:1.2);
 }
 return h+tx(rx,H-22,'每个灰点代表一部未贴标签的影片',compact?19:18,C.sub,540)
}
function movieClusterFrame(i,p,compact=false){
 if(i===0)return movieIntroFrame(p,compact);
 const {pts,states,swapIdx}=movieCluster,cols=[C.cyan,C.green,C.amber],names=['动画短片堆','喜剧电影堆','科幻大片堆'];
 const stepMove=i===3?seg(p,.06,.78):i===5?seg(p,.15,.65):0;
 const stIdx=i<4?0:i===4?Math.min(1,states.length-1):states.length-1;
 const st=states[stIdx];
 const curC=st.centers.map((c,k)=>c.map((v,d)=>mix(v,st.next[k][d],i===3?stepMove:i===5?1:0)));
 const [sx,sy]=pts[swapIdx];
 let h='';
 // Map frame
 h+=box(246,72,668,280,C.card,16,C.grid,1.4);
 h+=arrow(266,332,894,332,C.edge,1.8)+arrow(266,332,266,86,C.edge,1.8);
 h+=tx(894,376,'片长（分钟） →',15.5,C.sub,560,'end')+tx(274,104,'↑ 笑点密度',16.5,C.sub,560,'start');
 [[30,270+(30-15)/145*620],[90,270+(90-15)/145*620],[150,270+(150-15)/145*620]].forEach(([m,mx])=>{
   h+=ln(mx,326,mx,336,C.edge,1.4)+tx(mx,354,m+'分',14.5,C.sub,540)
 });
 // Soft Voronoi / Cluster clouds from Step 2 onward (strictly clipped inside plot box)
 if(i>=2){
   const fadeIn=i===2?seg(p,.12,.6):1;
   h+='<clipPath id="clPlotClip"><rect x="266" y="84" width="632" height="248" rx="8"/></clipPath><g clip-path="url(#clPlotClip)">';
   curC.forEach(([cx,cy],k)=>{
     h+=circ(cx,cy,i===5?84:76,cols[k],.13*fadeIn,cols[k],1.4);
   });
   h+='</g>';
 }
 // 36 movie dots flying from 6x6 rack into 2D map on Step 1
 const flyP=i===1?seg(p,.04,.74):1;
 pts.forEach(([tx0,ty0],j)=>{
   const gx=750+(j%6)*54,gy=114+Math.floor(j/6)*40;
   const x=mix(gx,tx0,flyP),y=mix(gy,ty0,flyP);
   const grp=st.labels[j];
   const dotCol=i<2?'#94A3B8':cols[grp];
   // Magnetic tether to its magnet center
   if(i>=2){
     const [cx,cy]=curC[grp];
     const teth=i===2?seg(p,.08,.55):1;
     h+=ln(x,y,mix(x,cx,teth),mix(y,cy,teth),dotCol,1.4,i===5?.18:.42);
   }
   const isSwap=j===swapIdx&&i>=4;
   h+=circ(x,y,isSwap?9.5:7.5,dotCol,.96,isSwap?'#FFF':C.base,isSwap?2.4:1);
 });
 // Highlighted swapping movie on Step 4
 if(i===4){
   const oldGrp=states[0].labels[swapIdx],newGrp=states[1].labels[swapIdx];
   const sw=seg(p,.2,.75);
   const [ox,oy]=curC[oldGrp],[nx,ny]=curC[newGrp];
   if(sw<.5)h+=ln(sx,sy,ox,oy,cols[oldGrp],2.2,1-sw*2,'4 4');
   h+=channelPath([[sx,sy],[nx,ny]],cols[newGrp],sw,3);
   h+=circ(sx,sy,15,'none',1,'#FFF',2.4);
 }
 // Three glowing star magnets
 if(i>=2){
   const drop=i===2?seg(p,.02,.32):1;
   curC.forEach(([cx,cy],k)=>{
     if(i===3){
       const [ox,oy]=st.centers[k];
       h+=ln(ox,oy,cx,cy,cols[k],2.8,.85,'4 4')+circ(ox,oy,5,cols[k],.45);
     }
     h+=fade(circ(cx,cy,17,cols[k],.22)+put(shape('M0 -13L11 0L0 13L-11 0Z',cols[k],'#FFF',2),cx,cy)+tx(cx,cy+5,'ABC'[k],13,'#0A1324',800),drop);
   });
 }
 // Stage header
 const topTitles=['拿掉标签','按片长与笑点飞入二维地图','放上三颗中心，每部影片自动靠向最近中心','三颗中心滑动到各自组员的正中央','中心挪动后，边界影片自动换到更近的组','多轮微调至换组为 0：自然聚出三大阵营'];
 h+=tx(580,44,topTitles[i],21,C.ink,660);
 // Left & Right clean status cards (desktop)
 if(!compact){
   // Left guide
   h+=box(28,72,196,280,C.card,16,C.grid,1.3);
   h+=tx(126,108,i<2?'全无标签':'三颗磁铁中心',18.5,C.cyan,660);
   if(i<2){
     h+=tx(126,164,'36 部电影',26,C.ink,700)+tx(126,204,'横向看片长',17,C.sub,560)+tx(126,236,'纵向看笑点',17,C.sub,560)+tx(126,288,'点离得越近',16.5,C.cyan,600)+tx(126,314,'观影体验越像',16.5,C.cyan,600);
   }else{
     [0,1,2].forEach(k=>{
       const yy=156+k*64;
       h+=put(shape('M0 -9L8 0L0 9L-8 0Z',cols[k],'#FFF',1.4),56,yy)+
          tx(76,yy+6,'ABC'[k]+' 中心',18,cols[k],640,'start')+
          tx(206,yy+6,st.counts[k]+' 部',19,C.ink,680,'end');
     });
   }
   // Right live counter / final discovery
   h+=box(936,72,236,280,C.card,16,i===5?C.green:C.grid,i===5?2:1.3);
   h+=tx(1054,108,i===5?'自然聚出三堆':'本轮状态',18.5,i===5?C.green:C.cyan,660);
   if(i===5){
     names.forEach((nm,k)=>{
       const yy=156+k*64;
       h+=box(954,yy-22,200,46,cols[k],11,cols[k],1.3,.14)+
          tx(968,yy+7,nm,17,cols[k],660,'start')+tx(1140,yy+7,st.counts[k]+'部',17,C.ink,700,'end');
     });
   }else if(i===4){
     h+=tx(1054,174,'边界影片换组',20,C.amber,660)+tx(1054,228,st.changed+' 部换堆',28,C.ink,700)+tx(1054,278,'白圈电影改投更近中心',15.5,C.sub,560);
   }else if(i===3){
     h+=tx(1054,178,'点不动，中心动',20,C.cyan,660)+tx(1054,228,'移至本组平均位置',17,C.ink,600)+tx(1054,274,'准备重新检查距离',15.5,C.sub,540);
   }else if(i===2){
     h+=tx(1054,176,'按直线距离归堆',20,C.green,660)+tx(1054,226,'离哪颗菱形最近',17.5,C.ink,600)+tx(1054,264,'就归进哪一组',17.5,C.ink,600);
   }else{
     h+=tx(1054,178,'落位完成',22,C.cyan,660)+tx(1054,228,'肉眼已能隐约看出',17,C.ink,580)+tx(1054,262,'三片聚集区域',17,C.ink,580);
   }
 }
 return h
}
film('cluster','无监督学习与聚类 · 不贴类型标签，按片长与笑点自动分堆',
 ['拿掉标签','按值落位','就近归堆','中心归中','边界换堆','聚成三堆'],
 ['先拿掉 36 部影片的类型标签，只保留片长和笑点密度两项数值。','把每部电影按片长和笑点落入二维平面，相似影片自然挨得更近。','放上三颗初始中心，每部影片自动连向离自己最近的那颗中心。','影片位置不动，三颗中心各自滑动到本组影片的平均中心点。','中心挪位后，白圈边界影片发现新中心更近，自动换到新的一组。','重复几轮直到无人换组，自然聚出动画短片、喜剧电影、科幻大片三堆。'],
 (i,p)=>movieClusterFrame(i,p),0,5.0);
function miniMaze(x,y,size,route,portion,col,showArrows=true){
 let h='',w=size,pt=k=>[x+(k%6+.5)*w,y+(Math.floor(k/6)+.5)*w];
 for(let j=0;j<24;j++){
  const [cx,cy]=pt(j),wall=[8,14,15,16].includes(j);
  h+=box(cx-w*.46,cy-w*.46,w*.92,w*.92,wall?C.bad:C.tint,Math.round(w*.125),wall?C.red:C.grid,1.6);
  if(wall)h+=path('M'+(cx-w*.15)+' '+(cy-w*.15)+'l'+w*.3+' '+w*.3+'m0 -'+w*.3+'l-'+w*.3+' '+w*.3,C.red,2.45);
  if(j===6||j===11)h+=circ(cx,cy,w*.24,'none',.8,j===6?C.blue:C.green,2.4)+circ(cx,cy,w*.12,j===6?C.blue:C.green,.8)
 }
 let pos=pt(route[0]);
 for(let i=1;i<route.length;i++){
   const [a,b]=pt(route[i-1]),[u,v]=pt(route[i]),t=seg(portion,i-1,i);
   if(!t)break;
   pos=[mix(a,u,t),mix(b,v,t)];h+=ln(a,b,pos[0],pos[1],col,w*.276,.06)+ln(a,b,pos[0],pos[1],col,w*.132,.21)+ln(a,b,pos[0],pos[1],col,w*.061,.98)+circ(a,b,w*.046,'white')
 }
 // Live floating reward popup right above the moving agent
 const curStep=Math.floor(portion),lastIdx=route.length-1;
 let badge='';
 if(portion>.15){
   const hitWall=col===C.red&&portion>=lastIdx-.05;
   const hitGoal=col!==C.red&&portion>=lastIdx-.05;
   const txt=hitWall?'撞墙 −5':hitGoal?'到达 +10':'−1';
   const bc=hitWall?C.red:hitGoal?C.green:C.amber;
   badge=box(pos[0]-36,pos[1]-44,72,24,C.stage,12,bc,1.5,.94)+tx(pos[0],pos[1]-27,txt,13.5,bc,700);
 }
 return h+light(pos[0],pos[1],col,w*.12)+badge
}
// Dwell at the first cell center, then enter the obstacle and post its penalty.
const wallProgress=p=>seg(p,.02,.18)+seg(p,.30,.49);
const pathsRL=[[6,7,8],[6,12,18,19,20,21,22,23,17,11],[6,7,1,2,3,4,5,11]];
film('reinforce','强化学习 · 通过试错奖惩提高长期总回报',
 ['奖惩规则','直冲撞墙','绕走下方','改走上方','比较得分','复用高分路'],
 ['从蓝点走到绿点：每步扣 1 分，撞墙另扣 5 分并停步，到终点加 10 分。','直冲第 2 步撞墙，总分负 7 分，记下惩罚后改试别的路线。','试走下方 9 步抵达终点，总分正 1 分，目前优于直冲，但上方尚未探索。','继续探索上方只用 7 步到达终点，总分拿到正 3 分。','把三条已试路线得分摆在一起，当前优先策略从下方更新为上方。','正 3 分只是已试三条路中的最高分，实际仍需持续探索，不保证全局最优。'],
 (i,p)=>{
 const col=[C.red,C.amber,C.green],k=clamp(i-1,0,2),last=pathsRL[k].length-1;
 const prog=i===0?0:i===1?wallProgress(p):i===4?last:clamp(p/.58)*last;
 const total=-Math.floor(prog)+(prog>=last?(k?10:-5):0);
 let h=label(353,'方格迷宫：蓝起点 → 绿终点')+label(922,i?'试错路线得分榜':'奖惩计分规则');
 h+=miniMaze(142,73,71,pathsRL[k],prog,i===0?C.cyan:col[k]);
 if(i===4){
  for(let j=0;j<2;j++){
   let d=pathsRL[j].map((cell,u)=>(u?'L':'M')+r2(142+71*(cell%6+.5))+' '+r2(73+71*(Math.floor(cell/6)+.5))).join('');
   h+=path(d,col[j],3.6,.86,'6 6')
  }
 }
 h+=tx(98,188,'起点',20,C.blue,620)+tx(610,188,'终点',20,C.green,620);
 if(!i){
  h+=box(686,78,468,266,C.card,18,C.grid,1.5);
  for(let j=0;j<3;j++){
   const y=134+j*80,ink=[C.sub,C.red,C.green][j];
   h+=box(714,y-30,412,56,C.tint,12,ink,1.2,.45)+tx(756,y+6,['每走 1 格','撞上红墙','到达绿点'][j],23,C.ink,600,'start')+tx(1096,y+9,['−1 分','−5 分','+10 分'][j],28,ink,700,'end');
  }
  return h
 }
 h+=box(672,78,492,292,C.card,18,C.grid,1.4);
 for(let j=0;j<3;j++){
   let y=126+74*j,c=col[j],active=i>0&&j<=k,val=active&&j===k&&i!==5?total:[-7,1,3][j];
   h+=tx(700,y+7,['直冲撞墙','绕走下方','改走上方'][j],21,active?C.ink:C.sub,600,'start')+ln(820,y,1048,y,C.grid,10)+ln(970,y-18,970,y+18,C.edge,1.4);
   if(active)h+=ln(970,y,970+15*val,y,c,10)+circ(970+15*val,y,8,c)+tx(1134,y+7,(val>0?'+':val<0?'−':'')+Math.abs(val),24,c,700,'end');
   else h+=tx(1134,y+7,'未试',19,C.sub,520,'end')
 }
 h+=box(704,316,428,38,i===4||i===5?'rgba(16,185,129,.16)':C.tint,12,col[k],1.5)+
    tx(918,342,i===4?'比较结果：上方 +3 最高，改选上方 ✓':i===5&&prog>=last?'复用高分策略：7 步抵达，+3 分 ✓':prog<last?'试错行走中 · 当前累计 '+(total>=0?'+':'−')+Math.abs(total)+' 分':k===0?'撞墙停步：−2 − 5 = −7 分':k===1?'绕远到达：+10 − 9 = +1 分':'近路到达：+10 − 7 = +3 分',19,col[k],660);
 return h
 },0,4.2)

/* 果园分拣台：用直径区分樱桃与橘子（彻底告别鸢尾花） */
function lengthPetal(x,y,length,r,c){
 const k=t=>r2(x+t*length),v=t=>r2(y+t*r);
 const d='M'+k(0)+' '+v(0)+' C'+k(.3)+' '+v(-.45)+' '+k(.48)+' '+v(-1.18)+' '+k(.78)+' '+v(-1)+
   ' Q'+k(1)+' '+v(-.84)+' '+k(1)+' '+v(0)+' Q'+k(.94)+' '+v(1.17)+' '+k(.64)+' '+v(1)+
   ' C'+k(.38)+' '+v(.84)+' '+k(.21)+' '+v(.18)+' '+k(0)+' '+v(0)+'Z';
 let g=shape(d,c,c,1.5,.34)+path(d,c,1.28,.95);
 for(let j=-2;j<=2;j++)g+=path('M'+k(0)+' '+v(0)+' Q'+k(.54)+' '+v(.58*j)+' '+k(.934-Math.abs(j)*.021)+' '+v(.27*j),c,j?1.05:1.65,j?.59:.96);
 return g
}
const irisLength=id=>irisMM[id-1][2]/10;
const lengthCut=added=>r2((3+Math.min(5,added))/2);
function cherryIcon(cx,cy,r,glow=0,shadow=false,flip=false,tilt=0){
 let g='';
 if(shadow){
   g+='<ellipse cx="'+r2(cx)+'" cy="'+r2(cy+r*.94)+'" rx="'+r2(r*1.05)+'" ry="'+r2(Math.max(3,r*.22))+'" fill="#020617" opacity=".20"/>'+
      '<ellipse cx="'+r2(cx)+'" cy="'+r2(cy+r*.95)+'" rx="'+r2(r*.68)+'" ry="'+r2(Math.max(2,r*.14))+'" fill="#020617" opacity=".28"/>';
 }
 if(glow>0)g+=circ(cx,cy,r*1.65,'#FB7185',.22*glow)+circ(cx,cy,r*1.22,'#F43F5E',.15*glow);
 const u=typeof assetUrl==='function'?assetUrl('ch2_cherry_sprite'):'';
 if(u){
   const H=r*3.65,W=H*(146/220);
   const img='<image href="'+u+'" x="'+r2(-W*.52)+'" y="'+r2(r*1.04-H)+'" width="'+r2(W)+'" height="'+r2(H)+'" preserveAspectRatio="xMidYMid meet"/>';
   const tf='translate('+r2(cx)+' '+r2(cy)+')'+(tilt?' rotate('+tilt+')':'')+(flip?' scale(-1 1)':'');
   g+='<g transform="'+tf+'">'+img+'</g>';
   return g
 }
 g+=path('M'+r2(cx-r*.08)+' '+r2(cy-r*.82)+' Q'+r2(cx+r*.28)+' '+r2(cy-r*1.78)+' '+r2(cx+r*.88)+' '+r2(cy-r*1.68),'#4ADE80',2.8);
 g+=circ(cx,cy,r,'#E11D48',1,'#FB7185',1.8)+circ(cx-r*.34,cy-r*.34,r*.30,'#FFE4E6',.78);
 return g
}
function orangeIcon(cx,cy,r,glow=0,shadow=false,flip=false,tilt=0){
 let g='';
 if(shadow){
   g+='<ellipse cx="'+r2(cx)+'" cy="'+r2(cy+r*.94)+'" rx="'+r2(r*1.02)+'" ry="'+r2(Math.max(3.5,r*.21))+'" fill="#020617" opacity=".22"/>'+
      '<ellipse cx="'+r2(cx)+'" cy="'+r2(cy+r*.95)+'" rx="'+r2(r*.65)+'" ry="'+r2(Math.max(2.2,r*.13))+'" fill="#020617" opacity=".28"/>';
 }
 if(glow>0)g+=circ(cx,cy,r*1.45,'#F59E0B',.22*glow)+circ(cx,cy,r*1.16,'#FB923C',.14*glow);
 const u=typeof assetUrl==='function'?assetUrl('ch2_orange_sprite'):'';
 if(u){
   const H=r*2.32,W=H*(220/210);
   const img='<image href="'+u+'" x="'+r2(-W*.52)+'" y="'+r2(r*1.02-H)+'" width="'+r2(W)+'" height="'+r2(H)+'" preserveAspectRatio="xMidYMid meet"/>';
   const tf='translate('+r2(cx)+' '+r2(cy)+')'+(tilt?' rotate('+tilt+')':'')+(flip?' scale(-1 1)':'');
   g+='<g transform="'+tf+'">'+img+'</g>';
   return g
 }
 g+=circ(cx,cy,r,'#F97316',1,'#FDBA74',2)+circ(cx-r*.32,cy-r*.32,r*.27,'#FFEDD5',.62);
 return g
}
function crateFrontRim(x,y,w,h){
 // Translucent wooden top-slat foreground lip so landing fruits physically tuck INSIDE the harvest crate!
 return box(x,y,w,h,'#6B4527',3,'#92633D',1.2,.96)+
   ln(x+4,y+h*.5,x+w-4,y+h*.5,'#3F2614',1.2,.45)+
   circ(x+12,y+h*.5,2.2,'#B48A5A',.85)+circ(x+w-12,y+h*.5,2.2,'#B48A5A',.85)
}
function laserHead(cx,railY,beltY,cutVal,active=1,warn=false){
 const col=warn?'#F87171':C.amber;
 let g='';
 // Luminous vertical laser curtain from scanner lens down to conveyor surface
 g+=ln(cx,railY+28,cx,beltY+8,col,14,.12*active)+ln(cx,railY+28,cx,beltY+8,col,5,.24*active)+ln(cx,railY+28,cx,beltY+8,col,2.4,.98*active,'7 4');
 g+=light(cx,beltY+4,col,6,active);
 // Brushed metallic robotic scanner carriage clamped onto overhead titanium rail
 g+=box(cx-26,railY-4,52,28,'#1E293B',7,'#94A3B8',1.6,active)+
    box(cx-18,railY+20,36,10,'#0F172A',4,col,1.5,active)+
    circ(cx,railY+10,4.5,col,active)+circ(cx,railY+10,2,'#FFFFFF',active);
 // Floating boundary badge riding cleanly above gantry rail
 g+=box(cx-64,8,128,28,'rgba(15,23,42,.94)',14,col,1.8,active)+
    tx(cx,27,'分界 '+cutVal.toFixed(1)+' cm',15,col,740,'middle',active);
 return g
}
function orchardLesson(i,p,isCover=false){
 // Pixel-calibrated to full-bleed ch2_sorter_stage.webp (1200x410):
 // Left leg x~315..345, right leg x~855..885 -> scale 2.0..7.0 strictly inside x=364..844 (0 leg overlap!)
 const axis=v=>364+(v-2.0)/5.0*480;
 const yBelt=260;
 const travel=i===4?seg(p,.12,.52):i>4?1:0;
 const cut=mix(4.0,4.3,travel),cutX=axis(cut),oldCutX=axis(4.0);
 let h='';

 // 1. Bespoke 3D studio orchard sorter stage backdrop
 const stageImg=typeof assetUrl==='function'?assetUrl('ch2_sorter_stage'):'';
 if(stageImg){
   h+='<image href="'+stageImg+'" x="0" y="0" width="1200" height="410" preserveAspectRatio="none"/>';
 }

 // 2. Grounded brushed-titanium vertical gantry pillars bolted cleanly onto conveyor chassis with base plates!
 h+=box(264,68,10,184,'#334155',2,'#64748B',1,.86)+ln(267,68,267,250,'#94A3B8',1.5,.5)+
    box(257,246,24,10,'#475569',3,'#94A3B8',1.2,.95)+circ(262,251,1.6,'#CBD5E1')+circ(276,251,1.6,'#CBD5E1');
 h+=box(926,68,10,184,'#334155',2,'#64748B',1,.86)+ln(929,68,929,250,'#94A3B8',1.5,.5)+
    box(919,246,24,10,'#475569',3,'#94A3B8',1.2,.95)+circ(924,251,1.6,'#CBD5E1')+circ(938,251,1.6,'#CBD5E1');

 // 3. Vivid glowing left Cherry Zone & right Orange Zone carpets across the belt surface + zone direction tags
 if(i>=1){
   const q=i===1?seg(p,.24,.62):1;
   h+=fade(
     box(282,247,Math.max(8,cutX-282),22,'rgba(244,63,94,.34)',6,'rgba(251,113,133,.45)',1)+
     box(cutX,247,Math.max(8,916-cutX),22,'rgba(251,146,60,.34)',6,'rgba(253,186,116,.45)',1)+
     tx(324,262,'← 樱桃区',12.5,'#FFE4E6',720)+
     tx(874,262,'橘子区 →',12.5,'#FFEDD5',720),
     q
   );
 }

 // 4. Reactive crate rim highlights & floor labels
 const leftGlow=(i===4&&p>.62)?seg(p,.62,.90):(i===5&&p>.34)?seg(p,.34,.70):0;
 const rightWarn=i===2?seg(p,.54,.84):0;
 const rightGlow=i===5&&p>.56?seg(p,.56,.90):0;
 if(leftGlow>0)h+=box(94,242,162,126,'rgba(52,211,153,.14)',14,'#34D399',2.6,leftGlow);
 if(rightWarn>0)h+=box(948,242,156,126,'rgba(239,68,68,.18)',14,'#F87171',2.8,rightWarn);
 else if(rightGlow>0)h+=box(948,242,156,126,'rgba(52,211,153,.14)',14,'#34D399',2.6,rightGlow);

 h+=box(126,374,98,26,'rgba(15,23,42,.88)',13,'rgba(251,113,133,.6)',1.3)+tx(175,392,'樱桃筐',15,'#FDA4AF',700);
 h+=box(977,374,98,26,'rgba(15,23,42,.88)',13,rightWarn>0?'#F87171':'rgba(253,186,116,.6)',1.3)+tx(1026,392,'橘子筐',15,rightWarn>0?'#FCA5A5':'#FDBA74',700);

 // 5. Crisp single-purpose phase badge (top-left)
 const pills=['1 · 量水果宽度','2 · 自动画分界','3 · 遇到大樱桃','4 · 补入新例子','5 · 重算挪分界','6 · 检验真进步'];
 const pillCol=i===2?'#FCA5A5':i>=4?'#6EE7B7':C.cyan;
 h+=box(22,8,166,30,'rgba(15,23,42,.90)',15,pillCol,1.5)+tx(105,28,pills[i],15,pillCol,700);

 // 6. Pixel-exact connected floor cm ruler (2 cm .. 7 cm)
 h+=ln(axis(2),376,axis(7),376,'rgba(148,163,184,.52)',1.8);
 for(let v=2;v<=7;v++){
   const vx=axis(v);
   h+=ln(vx,370,vx,382,'rgba(226,232,240,.82)',1.8)+tx(vx,400,v+' cm',14.5,'#E2E8F0',620);
 }

 // 7. Ghost reference of old 4.0 cm line cleanly positioned left of the 4.3 laser head (0 crowding!)
 if(i>=4){
   h+=ln(oldCutX,72,oldCutX,yBelt+8,'rgba(248,184,88,.45)',1.8,1,'4 4')+
      box(oldCutX-68,72,60,22,'rgba(15,23,42,.90)',11,'rgba(248,184,88,.6)',1.2)+
      tx(oldCutX-38,87,'旧 4.0',12,'#FDE68A',700);
 }

 // 8. Active overhead laser carriage + beam (Steps 2..6)
 if(i>=1){
   const a=i===1?seg(p,.14,.55):1;
   h+=laserHead(cutX,48,yBelt,cut,a,i===2&&p>.40);
   if(i===4&&travel>.15){
     h+=fade(arrow(oldCutX+2,83,cutX-3,83,C.amber,2.4)+tx(cutX+32,87,'右移',12.5,C.amber,720),seg(p,.20,.55));
   }
 }

 // Helper for crisp non-overlapping size pill sitting cleanly inside dark open bay between legs (y=336)
 const sizeTag=(x,txt,col,bg='rgba(15,23,42,.92)')=>
   ln(x,322,x,331,col,1.1,.55)+box(x-26,331,52,22,bg,11,col,1.3)+tx(x,346,txt,12.2,col,720);

 // 9. Known training fruits: ALWAYS present at enter=1 on Step 1 (ZERO jump/vanish when clicking Start!)
 const known=[
   [2.2,true,13,false,-4],
   [3.0,true,19,true,4],
   [5.0,false,27,false,-3],
   [6.2,false,34,true,5]
 ];
 if(i>=3)known.push([3.6,true,23,false,-2]);
 known.forEach(([d,isC,r,flip,tilt],idx)=>{
   const x=axis(d);
   const enter=idx===4?(i===3?seg(p,.14,.56):1):1; // 4 base fruits stay steadily grounded on belt at 0:00 AND during Step 1!
   const scan=i===0?(isCover?1:seg(p,idx*.18,.34+idx*.18)):1;
   const dim=i===5?.20:i===2?.52:(i===1&&idx!==1&&idx!==2)||(i===4&&idx!==4&&idx!==2)?.62:1;
   const fy=yBelt-r-(1-enter)*50;
   const glowAmt=(idx===4&&i===3)?1:(i===0&&!isCover&&scan>.05&&scan<.95)?.75:0;
   let item=isC?cherryIcon(x,fy,r,glowAmt,enter>.85,flip,tilt):orangeIcon(x,fy,r,glowAmt,enter>.85,flip,tilt);
   // Step 1: horizontal width caliper bracket strictly ABOVE the full sprite top (zero stem/leaf crossing!) + subtle vertical edge guides down to fruit body sides!
   if(i===0){
     const bw=r*1.0;
     const topClear=isC?(yBelt-r*3.82-12):(yBelt-r*2.46-12);
     const bodyTop=yBelt-r*1.75;
     const col=isC?'#FDA4AF':'#FDBA74';
     item+=fade(
       ln(x-bw,topClear,x+bw,topClear,col,2)+
       ln(x-bw,topClear-4,x-bw,topClear+5,col,1.8)+
       ln(x+bw,topClear-4,x+bw,topClear+5,col,1.8)+
       ln(x-bw,topClear+5,x-bw,bodyTop,col,1,.32,'3 3')+
       ln(x+bw,topClear+5,x+bw,bodyTop,col,1,.32,'3 3')+
       tx(x,topClear-8,'宽 '+d.toFixed(1),13.5,isC?'#FFE4E6':'#FFEDD5',720),
       scan
     );
   }
   if(i!==5)item+=sizeTag(x,d.toFixed(1)+' cm',isC?'#FDA4AF':'#FDBA74');
   h+=fade(item,enter*dim);
 });

 // 10. Step 2 (i=1): Explicitly label WHY 3.0 & 5.0 are chosen ("最大樱桃 3.0" <-> "最小橘子 5.0" -> "中点 4.0")
 if(i===1){
   const xL=axis(3.0),xR=axis(5.0),mid=(xL+xR)/2,q=seg(p,.06,.48);
   const yCal=156;
   h+=fade(
     box(xL-54,112,108,26,'rgba(159,18,57,.88)',13,'#FB7185',1.5)+tx(xL,130,'最大樱桃 3.0',13,'#FFE4E6',720)+
     box(xR-54,112,108,26,'rgba(154,52,18,.88)',13,'#FB923C',1.5)+tx(xR,130,'最小橘子 5.0',13,'#FFEDD5',720)+
     ln(xL,yCal,mix(xL,mid,q),yCal,'#FDA4AF',2.8)+
     ln(xR,yCal,mix(xR,mid,q),yCal,'#FDBA74',2.8)+
     ln(xL,138,xL,202,'#FDA4AF',1.4,.65,'4 4')+
     ln(xR,138,xR,196,'#FDBA74',1.4,.65,'4 4')+
     circ(xL,yCal,4.5,'#FB7185')+circ(xR,yCal,4.5,'#F97316')+
     box(mid-52,141,104,28,'rgba(15,23,42,.95)',14,C.amber,1.8)+
     tx(mid,160,'中点 4.0',14.5,C.amber,740),
     q
   );
 }

 // 11. Step 3 (i=2): Giant 4.1 cm cherry clearly lands RIGHT of 4.0 laser -> launches INSIDE right Orange Crate!
 if(i===2){
   const drop=seg(p,.05,.38),arcP=seg(p,.42,.88);
   const x0=axis(4.1),r=25,y0=yBelt-r;
   const fy=mix(118,y0,drop);
   const xEnd=1026,yEnd=256,ctrlX=790,ctrlY=72;
   const t=arcP,u=1-t;
   const fx=arcP>0?(u*u*x0+2*u*t*ctrlX+t*t*xEnd):x0;
   const fcy=arcP>0?(u*u*y0+2*u*t*ctrlY+t*t*yEnd):fy;
   h+=fade(
     ln(oldCutX,164,x0+24,164,'#F87171',2.4)+
     box(x0-34,128,132,28,'rgba(153,27,27,.92)',14,'#F87171',1.6)+
     tx(x0+32,147,'4.1 > 4.0 越界!',13.5,'#FEE2E2',740),
     seg(p,.22,.46)
   );
   if(arcP>0){
     h+=fade(path('M'+r2(x0)+' '+r2(y0)+' Q'+ctrlX+' '+ctrlY+' '+xEnd+' '+yEnd,'#F87171',3,.92,'7 5'),arcP);
     h+=circ(x0,yBelt,5,'#F87171',.95);
   }
   h+=cherryIcon(fx,fcy,r*(1-arcP*.12),1,arcP===0&&drop>.85,true,arcP*12);
   if(arcP>.72)h+=crateFrontRim(954,264,144,24);
   if(arcP>.22){
     h+=fade(
       box(748,88,196,38,'rgba(153,27,27,.92)',19,'#F87171',1.8)+
       tx(846,113,'4.1 错进橘子筐 ×',15.5,'#FEE2E2',740),
       seg(p,.50,.82)
     );
   }
 }

 // 12. Step 4 (i=3): REAL return motion of 4.1 cm cherry flying from right crate into top-right staging pod + new 3.6 cm sample!
 if(i===3){
   const retP=seg(p,.04,.48),addP=seg(p,.20,.64);
   const rt=retP,ru=1-rt;
   const rx=ru*ru*1026+2*ru*rt*1054+rt*rt*988;
   const ry=ru*ru*252+2*ru*rt*190+rt*rt*128;
   h+=fade(path('M1026 252 Q1054 190 988 128','rgba(248,113,113,.65)',2.2,.85,'5 4'),retP);
   h+=box(950,76,204,82,'rgba(15,23,42,.92)',14,'rgba(248,113,113,.55)',1.5)+
      tx(1078,108,'错题暂留复测',13.5,'#FCA5A5',720)+
      tx(1078,132,'刚才判错的 4.1 cm',13,C.sub,600);
   // 4.1 cherry physically travels smoothly up the dotted return path into the pod!
   h+=cherryIcon(rx,ry,mix(22,14,retP),retP<.9?.6:0,false,true,0);
   const x30=axis(3.0),x36=axis(3.6);
   h+=fade(
     box(x36-114,98,136,28,'rgba(159,18,57,.92)',14,'#FB7185',1.6)+
     tx(x36-46,117,'补新例子 3.6',13.5,'#FFE4E6',740)+
     arrow(x30+12,150,x36-8,150,'#FB7185',2.4)+
     tx((x30+x36)/2-14,141,'最大樱桃变大',12.5,'#FDA4AF',700),
     addP
   );
 }

 // 13. Step 5 (i=4): MIRRORED double-ended symmetry ("最大樱桃 3.6" <-> "最小橘子 5.0" -> "中点 4.3") + pixel-clear green arc cleanly between pill & leaf!
 if(i===4){
   const xL=axis(3.6),xR=axis(5.0),mid=(xL+xR)/2,q=seg(p,.06,.44);
   const yCal=144;
   h+=fade(
     box(xL-108,100,112,24,'rgba(159,18,57,.92)',12,'#FB7185',1.5)+tx(xL-52,117,'最大樱桃 3.6',12.5,'#FFE4E6',720)+
     box(xR-16,100,112,24,'rgba(154,52,18,.92)',12,'#FB923C',1.5)+tx(xR+40,117,'最小橘子 5.0',12.5,'#FFEDD5',720)+
     ln(xL,yCal,mix(xL,mid,q),yCal,'#FDA4AF',2.6)+
     ln(xR,yCal,mix(xR,mid,q),yCal,'#FDBA74',2.6)+
     ln(xL,124,xL,176,'#FDA4AF',1.3,.6,'4 4')+
     ln(xR,124,xR,196,'#FDBA74',1.3,.6,'4 4')+
     circ(xL,yCal,4.5,'#FB7185')+circ(xR,yCal,4.5,'#F97316')+
     box(mid-50,131,100,26,'rgba(15,23,42,.96)',13,C.amber,1.7)+
     tx(mid,149,'中点 4.3',13.5,C.amber,740),
     q
   );
   if(travel>.55){
     const okP=seg(p,.56,.95);
     // Launch from y=180 (below 中点 4.3) arching cleanly through y=136..152 (12px BELOW 最大樱桃 3.6 & 18px ABOVE 3.6 cherry leaf!)
     const x0=axis(4.1),r=22,yLaunch=180;
     const xEnd=175,yEnd=252,ctrlX=365,ctrlY=58;
     const t=okP,u=1-t;
     const fx=u*u*x0+2*u*t*ctrlX+t*t*xEnd;
     const fcy=u*u*yLaunch+2*u*t*ctrlY+t*t*yEnd;
     h+=fade(ln(x0,yLaunch,x0,yBelt,'#34D399',1.4,.55,'3 3')+circ(x0,yBelt,5,'#34D399',.95),okP);
     h+=fade(path('M'+r2(x0)+' '+r2(yLaunch)+' Q'+ctrlX+' '+ctrlY+' '+xEnd+' '+yEnd,'#34D399',3,.92,'7 5'),okP);
     h+=cherryIcon(fx,fcy,r*(1-okP*.12),1,false,true,-okP*12);
     if(okP>.72)h+=crateFrontRim(100,264,152,24);
     h+=fade(
       box(156,74,196,34,'rgba(6,95,70,.92)',17,'#34D399',1.8)+
       tx(254,96,'4.1 ≤ 4.3 · 改判樱桃 ✓',14.5,'#D1FAE5',740),
       seg(p,.66,.94)
     );
   }
 }

 // 14. Step 6 (i=5): Unseen 4.2 cm giant cherry & 5.6 cm orange launch cleanly HIGH OVERHEAD above all dim background fruits!
 if(i===5){
   const cDrop=seg(p,.05,.30),cFly=seg(p,.34,.72);
   const cx0=axis(4.2),cr=23,cyLaunch=196;
   const ct=cFly,cu=1-ct;
   const cfx=cFly>0?(cu*cu*cx0+2*cu*ct*345+ct*ct*175):cx0;
   const cfy=cFly>0?(cu*cu*cyLaunch+2*cu*ct*26+ct*ct*256):mix(110,cyLaunch,cDrop);
   if(cFly>0)h+=fade(ln(cx0,cyLaunch,cx0,yBelt,'#34D399',1.3,.55,'3 3')+path('M'+r2(cx0)+' '+r2(cyLaunch)+' Q345 26 175 256','#34D399',3,.92,'6 4'),cFly);
   h+=fade(circ(cx0,yBelt,5,'#34D399',.95)+sizeTag(cx0,'4.2 cm','#D1FAE5','rgba(6,95,70,.92)'),cDrop);
   h+=fade(cherryIcon(cfx,cfy,cr*(1-cFly*.12),1,false,false,-cFly*10),cDrop);
   if(cFly>.72)h+=crateFrontRim(100,264,152,24);
   h+=fade(box(176,108,214,34,'rgba(6,95,70,.92)',17,'#34D399',1.7)+tx(283,130,'新果 4.2 cm · 现判对 ✓',14.2,'#D1FAE5',740),cDrop);

   const oDrop=seg(p,.24,.50),oFly=seg(p,.54,.92);
   const ox0=axis(5.6),or=30,oyLaunch=192;
   const ot=oFly,ou=1-ot;
   const ofx=oFly>0?(ou*ou*ox0+2*ou*ot*885+ot*ot*1026):ox0;
   const ofy=oFly>0?(ou*ou*oyLaunch+2*ou*ot*30+ot*ot*256):mix(110,oyLaunch,oDrop);
   if(oFly>0)h+=fade(ln(ox0,oyLaunch,ox0,yBelt,'#34D399',1.3,.55,'3 3')+path('M'+r2(ox0)+' '+r2(oyLaunch)+' Q885 30 1026 256','#34D399',3,.92,'6 4'),oFly);
   h+=fade(circ(ox0,yBelt,5,'#34D399',.95)+sizeTag(ox0,'5.6 cm','#D1FAE5','rgba(6,95,70,.92)'),oDrop);
   h+=fade(orangeIcon(ofx,ofy,or*(1-oFly*.12),1,false,true,oFly*10),oDrop);
   if(oFly>.72)h+=crateFrontRim(954,264,144,24);
   h+=fade(box(768,108,180,34,'rgba(6,95,70,.92)',17,'#34D399',1.7)+tx(858,130,'新果 5.6 cm 橘子 ✓',14.2,'#D1FAE5',740),oDrop);
 }
 return h
}
// Dedicated full-bleed 700x350 mobile layout with REAL animated sorting trajectories, dedicated side drop-bays (0 overlap with 2 cm / 7 cm!), & spacious top callout lane!
function orchardMobile(i,p,isCover=false){
 const axis=v=>136+(v-2.0)/5.0*428; // 2.0..7.0 cm cleanly centered between left & right crate bays!
 const yBelt=244;
 const travel=i===4?seg(p,.12,.52):i>4?1:0;
 const cut=mix(4.0,4.3,travel),cutX=axis(cut),oldCutX=axis(4.0);
 let h=box(0,0,700,350,'#0A1324',0);
 h+='<ellipse cx="350" cy="160" rx="280" ry="125" fill="#1E3A5F" opacity=".22"/>';

 // Row 1 (y=10..44): Phase badge + Boundary readout
 const pills=['1 · 量宽度','2 · 定分界','3 · 判错了','4 · 补新例','5 · 挪分界','6 · 测新果'];
 const pillCol=i===2?'#FCA5A5':i>=4?'#6EE7B7':C.cyan;
 h+=box(16,10,152,34,'rgba(15,23,42,.92)',17,pillCol,1.8)+tx(92,33,pills[i],19,pillCol,740);
 if(i>=1){
   const a=i===1?seg(p,.14,.55):1;
   h+=fade(box(500,10,184,34,'rgba(15,23,42,.92)',17,C.amber,1.8)+tx(592,33,'分界 '+cut.toFixed(1)+' cm',19,C.amber,740),a);
 }

 // Conveyor belt cleanly between x=112..588 so left bay (x=54) & right bay (x=646) act as true off-belt harvest crates!
 h+=box(110,yBelt-11,480,24,'#1E293B',12,'#475569',1.8);
 if(i>=1){
   const q=i===1?seg(p,.24,.62):1;
   h+=fade(
     box(114,yBelt-8,Math.max(8,cutX-114),18,'rgba(244,63,94,.42)',8)+
     box(cutX,yBelt-8,Math.max(8,586-cutX),18,'rgba(251,146,60,.42)',8),
     q
   );
 }
 // Large crisp ruler ticks (y=257..288) strictly inside x=136..564
 for(let v=2;v<=7;v++){
   const vx=axis(v);
   h+=ln(vx,yBelt+13,vx,yBelt+23,'#CBD5E1',2)+tx(vx,yBelt+44,v+' cm',17,'#E2E8F0',680);
 }
 // Left & right harvest drop zones (outside belt ends) + bottom crate pills (y=304..340)
 const leftHit=(i===4&&p>.62)||(i===5&&p>.34);
 const rightErr=i===2&&p>.52;
 const rightHit=i===5&&p>.56;
 h+=box(14,228,84,70,leftHit?'rgba(6,95,70,.24)':'rgba(159,18,57,.12)',14,leftHit?'#34D399':'rgba(251,113,133,.45)',1.8);
 h+=box(602,228,84,70,rightErr?'rgba(153,27,27,.28)':rightHit?'rgba(6,95,70,.24)':'rgba(154,52,18,.12)',14,rightErr?'#F87171':rightHit?'#34D399':'rgba(251,146,60,.45)',1.8);
 h+=box(14,304,148,36,leftHit?'rgba(6,95,70,.92)':'rgba(159,18,57,.32)',14,leftHit?'#34D399':'#FB7185',2)+tx(88,328,'← 樱桃筐',18,leftHit?'#D1FAE5':'#FDA4AF',740);
 h+=box(538,304,148,36,rightErr?'rgba(153,27,27,.92)':rightHit?'rgba(6,95,70,.92)':'rgba(154,52,18,.32)',14,rightErr?'#F87171':rightHit?'#34D399':'#FB923C',2)+tx(612,328,'橘子筐 →',18,rightErr?'#FEE2E2':rightHit?'#D1FAE5':'#FDBA74',740);

 // Ghost old 4.0 & active laser line
 if(i>=4)h+=ln(oldCutX,100,oldCutX,yBelt+13,'rgba(248,184,88,.48)',2,1,'5 5');
 if(i>=1){
   const a=i===1?seg(p,.14,.55):1;
   h+=fade(ln(cutX,98,cutX,yBelt+13,i===2?'#F87171':C.amber,3.6,.95,'7 5')+light(cutX,yBelt,i===2?'#F87171':C.amber,7),a);
 }

 // Known photorealistic fruits on mobile belt (ALWAYS steady at enter=1 on Step 1 — ZERO jump on Start! All labels strictly below y=126!)
 const known=[[2.2,true,14,false],[3.0,true,18,true],[5.0,false,23,false],[6.2,false,27,true]];
 if(i>=3)known.push([3.6,true,20,false]);
 known.forEach(([d,isC,r,flip],idx)=>{
   const x=axis(d);
   const enter=idx===4?(i===3?seg(p,.14,.56):1):1;
   const scan=i===0?(isCover?1:seg(p,idx*.18,.34+idx*.18)):1;
   const dim=i===5?.20:i===2?.46:(i===1&&idx!==1&&idx!==2)||(i===4&&idx!==4&&idx!==2)?.58:1;
   const fy=yBelt-12-r-(1-enter)*40;
   const lblY=isC?(fy-r*2.65-6):(fy-r*1.32-6);
   h+=fade((isC?cherryIcon(x,fy,r,(idx===4&&i===3)?1:(i===0&&!isCover&&scan>.05&&scan<.95)?.7:0,true,flip):orangeIcon(x,fy,r,(i===0&&!isCover&&scan>.05&&scan<.95)?.7:0,true,flip))+
     (i!==5?tx(x,lblY,d.toFixed(1),16.5,isC?'#FFE4E6':'#FFEDD5',740):''),enter*dim);
 });

 // Row 2 (y=54..90): Generously padded single-line visual callout lane (strictly ABOVE y=100 -> ZERO overflow & ZERO label overlap!)
 if(i===1){
   const q=seg(p,.08,.48);
   h+=fade(box(156,54,388,36,'rgba(15,23,42,.94)',17,C.amber,1.8)+tx(350,78,'最大 3.0 ↔ 最小 5.0 → 4.0',18,C.amber,740),q);
 }
 if(i===2){
   // REAL parabolic mis-sort motion into RIGHT side drop-bay (x=644, y=274 -> 0 overlap with 7 cm!)
   const drop=seg(p,.05,.38),arcP=seg(p,.42,.88);
   const x0=axis(4.1),r=21,y0=yBelt-12-r;
   const t=arcP,u=1-t;
   const fx=arcP>0?(u*u*x0+2*u*t*500+t*t*644):x0;
   const fy=arcP>0?(u*u*y0+2*u*t*102+t*t*274):mix(116,y0,drop);
   if(arcP>0)h+=fade(path('M'+r2(x0)+' '+r2(y0)+' Q500 102 644 274','#F87171',3.2,.92,'7 5'),arcP);
   h+=circ(x0,yBelt,5,'#F87171',.95)+cherryIcon(fx,fy,r*(1-arcP*.20),1,arcP===0&&drop>.85,true);
   h+=fade(box(176,54,348,36,'rgba(153,27,27,.94)',17,'#F87171',1.8)+tx(350,78,'4.1 > 4.0 · 错进橘子筐 ×',18,'#FEE2E2',740),seg(p,.28,.64));
 }
 if(i===3){
   // REAL return motion of 4.1 from right drop-bay (644,274) into spacious right-side pod (x=554..688, y=104..160 -> 0 overlap with 6.2 orange OR text!)
   const retP=seg(p,.05,.50),rt=retP,ru=1-rt;
   const rx=ru*ru*644+2*ru*rt*658+rt*rt*582,ry=ru*ru*274+2*ru*rt*202+rt*rt*144;
   h+=fade(path('M644 274 Q658 202 582 144','rgba(248,113,113,.65)',2.2,.85,'5 4'),retP);
   h+=box(550,104,138,56,'rgba(15,23,42,.92)',13,'rgba(248,113,113,.62)',1.5)+
      tx(642,128,'暂留',14.5,'#FCA5A5',720)+tx(642,148,'4.1 cm',14.5,'#FEE2E2',700);
   h+=cherryIcon(rx,ry,mix(18,11,retP),0,false,true);
   h+=box(118,54,344,36,'rgba(159,18,57,.94)',17,'#FB7185',1.8)+tx(290,78,'补新例 3.6（最大变大）',18,'#FFE4E6',740);
 }
 if(i===4){
   // REAL laser glide 4.0 -> 4.3 + REAL green parabolic sort into LEFT drop-bay (x=56, y=274 -> 0 overlap with 2 cm!)
   h+=box(122,54,456,36,'rgba(6,95,70,.94)',17,'#34D399',1.8)+tx(350,78,'3.6 ↔ 5.0 → 4.3 · 4.1 改对 ✓',18,'#D1FAE5',740);
   if(travel>.52){
     const okP=seg(p,.54,.95),x0=axis(4.1),r=20,y0=yBelt-12-r;
     const t=okP,u=1-t,fx=u*u*x0+2*u*t*195+t*t*56,fy=u*u*y0+2*u*t*98+t*t*274;
     h+=fade(path('M'+r2(x0)+' '+r2(y0)+' Q195 98 56 274','#34D399',3.2,.92,'7 5'),okP);
     h+=circ(x0,yBelt,5,'#34D399',.95)+cherryIcon(fx,fy,r*(1-okP*.20),1,false,true);
   }
 }
 if(i===5){
   // REAL parabolic flights of BOTH unseen 4.2 cm cherry & 5.6 cm orange into LEFT & RIGHT off-belt drop bays!
   const cDrop=seg(p,.05,.30),cFly=seg(p,.34,.72),cx0=axis(4.2),cr=20,cy0=yBelt-12-cr;
   const ct=cFly,cu=1-ct,cfx=cFly>0?(cu*cu*cx0+2*cu*ct*195+ct*ct*56):cx0,cfy=cFly>0?(cu*cu*cy0+2*cu*ct*98+ct*ct*274):mix(124,cy0,cDrop);
   if(cFly>0)h+=fade(path('M'+r2(cx0)+' '+r2(cy0)+' Q195 98 56 274','#34D399',3,.9,'6 4'),cFly);
   h+=fade(circ(cx0,yBelt,5,'#34D399',.95)+cherryIcon(cfx,cfy,cr*(1-cFly*.20),1,cFly===0&&cDrop>.85,false),cDrop);

   const oDrop=seg(p,.24,.50),oFly=seg(p,.54,.92),ox0=axis(5.6),or=24,oy0=yBelt-12-or;
   const ot=oFly,ou=1-ot,ofx=oFly>0?(ou*ou*ox0+2*ou*ot*560+ot*ot*644):ox0,ofy=oFly>0?(ou*ou*oy0+2*ou*ot*102+ot*ot*270):mix(124,oy0,oDrop);
   if(oFly>0)h+=fade(path('M'+r2(ox0)+' '+r2(oy0)+' Q560 102 644 270','#34D399',3,.9,'6 4'),oFly);
   h+=fade(circ(ox0,yBelt,5,'#34D399',.95)+orangeIcon(ofx,ofy,or*(1-oFly*.22),1,oFly===0&&oDrop>.85,true),oDrop);

   h+=box(106,54,488,36,'rgba(6,95,70,.94)',17,'#34D399',1.8)+tx(350,78,'新 4.2 cm 樱桃 ✓　新 5.6 cm 橘子 ✓',18,'#D1FAE5',740);
 }
 return h
}
film('flow','机器学习 · 从果子样本自动找分界，再随新例更新',
 ['看例子','找分界','判错了','补例子','挪分界','测新果'],
 ['已知樱桃和橘子按宽度排在分拣带上。','自动取最大樱桃 3.0 与最小橘子 5.0 的中点 4.0 作分界。','新来的 4.1 厘米大樱桃越过 4.0 分界，被错送进橘子筐。','暂留错题 4.1 复测，另补入 3.6 厘米大樱桃作新例子。','重算 3.6 与 5.0 中点，分界从 4.0 右移到 4.3，4.1 改判进樱桃筐。','测未见过的 4.2 厘米大樱桃与 5.6 厘米橘子，全部稳稳分对。'],
 (i,p,cov)=>orchardLesson(i,p,cov),0,5.0);
// Each dot has a stable identity: original drawing and one of 25 translations.
// Keep that identity when the same trials are sorted or grouped in other films.
function trialOrigin(j){
 const m=j%25;
 return [373+(m%5-2)*25,80+Math.floor(j/25)*155+(Math.floor(m/5)-2)*25]
}
function trialMark(j,x,y,r,c,alpha=1){
 const is2=j<25;return is2?circ(x,y,r,c,alpha):box(x-r,y-r,r*2,r*2,c,r*.31,'none',0,alpha)
}
function trialSource(p,grid=true){
 let g='';
 const moves=[12,11,12,13,12,7,12,17,12],idx=moves[Math.round(seg(p,.05,.78)*(moves.length-1))];
 for(let k=0;k<2;k++){
   const c=k?C.purple:C.cyan,y=80+155*k,sample=shiftedDigits[k*25+idx];
   g+=writingTile(sample,44,y-49,10,0)+tx(180,y+8,'数字 '+(k+2),26,c,635);
   g+=channelPath([[242,y],[290,y]],c,seg(p,0,.32));
   g+=tx(569,y-6,'5 行 × 5 列',24,C.sub,545)+tx(569,y+37,'25 个位置',27,c,620);
   if(grid)for(let m=0;m<25;m++){
      const j=k*25+m,[x,z]=trialOrigin(j);
      g+=trialMark(j,x,z,7.8,c,m===idx?1:.58);
      if(m===idx)g+=circ(x,z,11.2,'none',1,C.ink,1.8)
   }
 }
 return g
}
/* 校园垃圾邮件拦截器：50 封邮件（25 封真垃圾 + 25 封正常通知）四格混淆矩阵 */
function mailEnvelope(cx,cy,r,isSpam,alpha=1){
 const c=isSpam?C.amber:C.cyan;
 return put(box(-r,-r*.72,r*2,r*1.44,c,r*.24,C.base,.9,alpha)+path('M'+r2(-r*.85)+' '+r2(-r*.52)+'L0 '+r2(r*.18)+'L'+r2(r*.85)+' '+r2(-r*.52),C.stage,1.3,alpha),cx,cy)
}
film('metrics','准确率、精确率与召回率 · 50 封邮件同一四格切换三种分母',
 ['50封待测','排入四格','看准确率','看精确率','看召回率','对照三指标'],
 ['校园邮箱收到 50 封测试邮件：25 封真实垃圾广告、25 封正常校园通知。','把每封邮件的真实身份与拦截结果排入四格混淆矩阵：命中 18、漏报 7、误报 5、排除 20。','准确率以全部 50 封作分母：判对 18 加 20 共 38 封，占 76%。','精确率只看被拦截箱收进去的 23 封（左列）：其中 18 封真是垃圾，约 78.3%。','召回率只看原本存在的 25 封真垃圾（上排）：找回 18 封、漏放 7 封，占 72%。','三项指标分子相近但分母不同：准确率看全体、精确率看挑出的、召回率看找全没。'],
 (i,p)=>{
   const counts=confusionCounts(.5),[tp,fn,fp,tn]=counts;
   const correct=tp+tn,total=50,marked=tp+fp,truth=tp+fn;
   const z=seg(i+p,1.04,1.76),xs=[306,554],ys=[178,308];
   const heads=[
     '1. 校园邮箱收到 50 封测试邮件：25 封真垃圾（橙信封）+ 25 封正常通知（蓝信封）',
     '2. 按真实身份与拦截结果排入四格表：绿框是判对，橙框是判错',
     '3. 准确率（看全部 50 封）：判对的 18 + 20 = 38 封，除以全部 50 封 = 76%',
     '4. 精确率（只看拦截箱左列 23 封）：拦下的邮件里真垃圾占 18 / 23 ≈ 78.3%',
     '5. 召回率（只看真垃圾上排 25 封）：所有真垃圾里成功拦住 18 / 25 = 72%',
     '6. 同一张四格表，换一个问题就换一个分母：三大指标必须合起来看'
   ];
   let g=tx(600,38,heads[i],19.5,C.ink,660);
   const focus=k=>i===2?k===0||k===3:i===3?k%2===0:i===4?k<2:true;
   const cols=[C.green,C.amber,C.amber,C.green];
   if(!i){
     for(let k=0;k<2;k++){
       const tx0=220+k*330,col=k?C.cyan:C.amber;
       g+=box(tx0-136,80,272,268,C.card,16,col,1.8)+tx(tx0,114,k?'25 封正常通知邮件':'25 封真实垃圾邮件',19,col,680);
       for(let m=0;m<25;m++){
         const mx=tx0-92+(m%5)*46,my=154+Math.floor(m/5)*36;
         g+=fade(mailEnvelope(mx,my,12,!k,1),seg(p,.02*m,.24+.02*m));
       }
     }
     g+=box(736,80,416,268,C.card,16,C.grid,1.5)+tx(944,142,'测试任务：自动拦截垃圾邮件',21,C.ink,680)+
       tx(944,202,'25 封垃圾 + 25 封正常 = 50 封',19,C.cyan,660)+tx(944,258,'准备统计每种对错的封数',17.5,C.sub,560);
     return g
   }
   const cellHeads=['命中 ✓','漏放 ×','误拦 ×','放行 ✓'];
   const cellSubs=['真垃圾被拦','真垃圾漏放','正常被误拦','正常被放行'];
   xs.forEach((x,j)=>g+=tx(x,98,j?'放进收件箱':'拦进垃圾箱',18.5,C.sub,600,'middle',z));
   ys.forEach((y,j)=>g+=tx(102,y+6,j?'正常通知':'真实垃圾',18.5,j?C.cyan:C.amber,640,'middle',z));
   for(let k=0;k<4;k++){
     const x=xs[k%2],y=ys[Math.floor(k/2)],hot=focus(k);
     g+=fade(box(x-116,y-58,232,116,hot?C.tint:C.card,14,hot?cols[k]:C.grid,hot?2.1:1.2)+
       tx(x+98,y-26,cellHeads[k],16,hot?cols[k]:C.sub,680,'end')+
       tx(x+98,y+12,counts[k]+' 封',28,hot?cols[k]:C.sub,720,'end')+
       tx(x+98,y+40,cellSubs[k],14,C.sub,560,'end'),seg(z,.1,.7));
   }
   const byCell=[0,0,0,0];
   shiftedDigits.forEach(({truth:tr,guess:gu},j)=>{
     const k=2*(tr-2)+(gu-2),order=byCell[k]++;
     const cx=xs[k%2]-90+(order%5)*24,cy=ys[tr-2]-36+Math.floor(order/5)*24;
     g+=mailEnvelope(cx,cy,8.5,tr===2,focus(k)?.96:.15);
   });
   if(i===3||i===4)g+=box(182,112,i===3?248:496,i===3?262:132,'none',16,C.cyan,3,seg(p,0,.38));
   g+=box(720,86,442,288,C.card,16,C.grid,1.5);
   const notes=[
     ['','',''],
     ['四格总数归位',counts.join(' + ')+' = 50 封','绿框答对 · 橙框答错'],
     ['准确率（全部 50 封作分母）','(18 + 20) ÷ 50','76.0%'],
     ['精确率（拦截箱 23 封作分母）','18 ÷ (18 + 5)','约 78.3%'],
     ['召回率（真垃圾 25 封作分母）','18 ÷ (18 + 7)','72.0%']
   ];
   if(i<5){
     const [topic,calc,value]=notes[i],r=seg(p,.15,.55);
     g+=tx(941,134,topic,20,C.ink,660)+fade(tx(941,208,calc,28,C.cyan,660),r)+fade(tx(941,284,value,i===1?21:38,C.green,720),seg(p,.4,.82));
     if(i>=2)g+=fade(beamGauge(774,332,334,[correct/total,tp/marked,tp/truth][i-2],C.green,14),seg(p,.45,.86));
   }else{
     [['准确率（看全部）',correct,total,C.blue],['精确率（看拦下）',tp,marked,C.cyan],['召回率（看找全）',tp,truth,C.green]].forEach(([nm,num,den,col],j)=>{
       const yy=134+84*j,rat=num/den;
       g+=fade(tx(750,yy,nm,18.5,col,660,'start')+tx(1134,yy,num+'/'+den+' = '+(j===1?'约 ':'')+(100*rat).toFixed(1)+'%',19,col,700,'end')+beamGauge(750,yy+24,384,rat,col,12),seg(p,j*.16,.4+j*.16));
     });
   }
   return g
 },0,5.1);
function thresholdState(i,p){
 const levels=[.5,.5,.7,.45,.5],q=Number(mix(levels[Math.max(i-1,0)],levels[i],seg(p,.04,.65)).toFixed(2));
 const [hit,fn,fp,other]=confusionCounts(q);
 return {q,fp,fn}
}
film('threshold','分类阈值 · 固定邮件可疑分不动，只调拦截门槛权衡误拦与漏放',
 ['按得分排','初始门槛','调高门槛','调低门槛','对比三档'],
 ['模型给 50 封邮件各打一个可疑分：橙点是真垃圾邮件、蓝点是正常通知，分数随后不变。','门槛定在 0.50：右边拦截进垃圾箱，误拦 5 封正常通知、漏放 7 封垃圾邮件。','把人工门槛推高到 0.70（分数不动）：误拦正常通知清零，但漏放垃圾涨到 22 封。','把门槛拉低到 0.45（分数仍不动）：漏放垃圾减到 4 封，误拦正常通知涨到 8 封。','模型没重训、邮件得分全未变，调门槛本质是在误拦好邮件和漏放垃圾间权衡代价。'],
 (i,p)=>{
  const {q,fp,fn}=thresholdState(i,p),X=v=>82+(v-.2)/.6*664,x=X(q);
  const heads=[
    '1. 50 封邮件按可疑分从低到高排开：橙点是真垃圾，蓝点是正常通知（分数固定不变）',
    '2. 初始门槛 0.50：右侧拦进垃圾箱，结果误拦 5 封正常邮件、漏放 7 封真垃圾',
    '3. 把门槛右推到 0.70：怕误拦老师通知，误拦立刻归 0，但漏放垃圾猛增到 22 封',
    '4. 把门槛左拉到 0.45：宁可多拦少漏，漏放降到 4 封，但误拦正常通知升到 8 封',
    '5. 同一批固定得分并排对照：门槛选哪里，取决于误拦与漏放哪种代价更高'
  ];
  let g=tx(600,38,heads[i],19,C.ink,660);
  g+=box(66,86,698,216,C.card,16,C.grid,1.5);
  if(i){
    g+=box(x,86,764-x,216,'rgba(245,158,11,.13)',10)+ln(x,78,x,306,C.amber,2.6)+
       box(x-52,58,104,26,C.card,13,C.amber,1.6)+tx(x,76,'门槛 '+q.toFixed(2),15,C.amber,720);
    if(x-66>135)g+=tx((66+x)/2,108,'← 放进收件箱',15.5,C.cyan,600);
    if(764-x>145)g+=tx((x+764)/2,108,'拦进垃圾箱 →',15.5,C.amber,660);
  }
  const positions=[],indices=testScores.map((v,k)=>k).sort((a,b)=>testScores[a]-testScores[b]);
  const showP=i?1:seg(p,.06,.75);
  for(const j of indices){
    const isSpam=targets[j],sx=X(testScores[j]);
    let lv=0; while(positions[lv]!=null&&sx-positions[lv]<22)lv++; positions[lv]=sx;
    const sy=282-lv*16.5;
    const bad=i&&(isSpam?testScores[j]<q:testScores[j]>=q);
    g+=fade(circ(sx,sy,6.8,isSpam?C.amber:C.cyan,.95,bad?'#F87171':'none',bad?2.8:0),showP);
  }
  for(let n=2;n<=8;n++)g+=tx(X(n/10),328,(n/10).toFixed(1),16,C.sub,540);
  g+=tx(414,362,'横轴：模型给每封邮件打出的可疑分（橙点 = 真垃圾 · 蓝点 = 正常通知 · 红圈 = 判错）',15.5,C.sub,560);
  g+=box(792,86,368,268,C.card,16,C.grid,1.5);
  if(!i){
    g+=tx(976,136,'50 封测试邮件固定打分',20,C.ink,680)+
      circ(862,196,10,C.amber)+tx(888,203,'25 封真实垃圾邮件',18,C.amber,620,'start')+
      circ(862,248,10,C.cyan)+tx(888,255,'25 封正常校园通知',18,C.cyan,620,'start')+
      tx(976,316,'接下来分数不动，只移动门槛线',16,C.sub,560);
  }else if(i===4){
    g+=tx(976,120,'三档门槛实测对比',19,C.ink,680);
    ['门槛','误拦正常','漏放垃圾'].forEach((s,j)=>g+=tx(844+j*126,158,s,16.5,C.sub,600));
    [3,1,2].forEach((n,j)=>{
      const s=thresholdState(n,1),yy=206+48*j;
      if(s.q===q)g+=box(808,yy-24,336,38,C.tint,10);
      [s.q.toFixed(2),s.fp+' 封',s.fn+' 封'].forEach((v,k)=>g+=tx(844+k*126,yy,v,20,[C.ink,C.cyan,C.amber][k],680));
    });
  }else{
    g+=tx(976,122,'当前门槛：'+q.toFixed(2),20,C.amber,700);
    [[fp,'误拦正常通知（误报）',C.cyan],[fn,'漏放垃圾邮件（漏报）',C.amber]].forEach(([v,lbl,col],j)=>{
      const yy=172+j*88;
      g+=tx(820,yy,lbl,16.5,C.ink,600,'start')+tx(1134,yy,v+' 封',22,col,720,'end')+beamGauge(820,yy+24,314,v/25,col,14);
    });
  }
  return g
 },0,5.25);
function irisEvaluation(){
  const split=[[],[],[]];
  irisMM.forEach((_,j)=>split[j%5<=2?0:j%5===3?1:2].push(j));
  const [training,validation,test]=split;
  const score=(list,features)=>list.map(j=>{
   let best=Infinity,which=-1;
   for(const k of training){
     const d=features.reduce((s,v)=>s+(irisMM[j][v]-irisMM[k][v])**2,0);
     if(d<best){best=d;which=k}
   }
   return irisMM[which][4]===irisMM[j][4]
  });
  const variants=[[0,1],[2,3]],results=variants.map(v=>score(validation,v)),counts=results.map(r=>r.filter(Boolean).length),selected=counts.indexOf(Math.max(...counts)),final=score(test,variants[selected]);
  return {split,results,counts,selected,final}
}
function comparePetals(p){return ''}
film('split','训练集、验证集与测试集 · 150 道科学题严格三分，严防提前泄题',
 ['全量题库','严格三分','两套方案','验证选优','封存终考','谨防泄题'],
 ['手里有 150 道带解析的校园科学题，准备用来训练并客观评测答题模型。','先把题库按题型均匀拆成三份：90 题进平时练习册、30 题进模考验证卷、30 题火漆封存留终考。','设计两套解题方案：方案甲只靠文字关键词，方案乙结合图表线索在 90 道练习题里学习。','只拿 30 题模考验证卷比高低：关键词方案对 25 题，图表方案对 28 题，敲定图表方案。','方案彻底定型后，才拆封 30 题封存终考卷一次性验收，图表方案答对 29 题（96.7%）。','若考完又偷看终考错题回去改方案，测试集就泄题失效了，必须另出新卷独立重考。'],
 (i,p)=>{
  const {split,counts,results,final}=irisStudy,t=i+p,colors=[C.blue,C.green,C.amber];
  const heads=[
    '1. 手里有 150 道校园科学题库：每个蓝格代表一道带解析的题目',
    '2. 先按题型均匀严格三分：90 道训练练习 · 30 道模考验证 · 30 道火漆封存终考',
    '3. 只拿 90 道训练题练习两套候选方案：方案甲只看文字关键词 vs 方案乙结合图表线索',
    '4. 只用 30 道验证卷选优（终考卷保持封存）：图表方案 28/30 胜出',
    '5. 方案定型后拆封 30 道测试卷一次性终考：图表方案答对 29 / 30 题（96.7%）',
    '6. 铁律警示：若拿测试卷错题回头改方案，等于提前偷看考题，必须另出新卷重考'
  ];
  let g=tx(600,38,heads[i],19,C.ink,660);
  if(i===2){
    const a=seg(p,.08,.55),b=seg(p,.28,.75);
    g+=box(64,84,264,262,C.card,16,C.blue,2)+tx(196,136,'训练集 90 道题',21,C.blue,700)+tx(196,192,'仅供学习解题规律',17,C.ink,580)+tx(196,232,'不碰验证与测试卷',16,C.sub,540);
    g+=channelPath([[334,174],[432,146]],C.cyan,a,2.8)+channelPath([[334,254],[432,282]],C.green,b,2.8);
    g+=fade(box(442,88,694,116,C.card,16,C.cyan,1.8)+tx(474,132,'方案甲：只看题干文字关键词',21,C.cyan,700,'start')+tx(474,172,'从 90 道训练题里统计高频词匹配规则（忽略题目配图）',17,C.ink,560,'start'),a);
    g+=fade(box(442,226,694,116,C.card,16,C.green,2)+tx(474,270,'方案乙：综合文字 + 题目图表线索',21,C.green,700,'start')+tx(474,310,'同时学习文字与实验图表规律，准备交验证卷检验',17,C.ink,560,'start'),b);
    return g
  }
  const active=i===3?1:i>=4?2:-1;
  const move=seg(t,1,1.55);
  for(let k=0;k<150;k++){
    const j=k%5<3?0:k%5===3?1:2,seq=split[j].indexOf(k),x=mix(81+k%15*44,93+Math.floor(k%5/3)*63+(j===2?64:0)+([0,9,12][j]+seq%[9,3,3][j])*38,move),y=106+23.7*Math.floor(k/15);
    const good=active===1?results[1][seq]:final[seq],c=i>0?colors[j]:C.blue;
    const alpha=active===-1||j===active?1:.19;
    const checked=j===active&&(i===3||i===4)&&p>seq*.009+.06;
    g+=box(x-12,y-8.8,24,17.6,checked&&!good?C.red:c,4,checked&&!good?C.ink:'none',checked&&!good?1.8:0,alpha);
    if(checked)g+=good?put(path('M-6 0L-2 4L6 -5',C.base,2.1),x,y):tx(x,y+6,'×',19,C.base,800)
  }
  if(i)g+=tx(244,368,'练习册 · 训练 90 题',18.5,colors[0],640)+tx(535,368,'模考卷 · 验证 30 题',18.5,colors[1],640)+tx(716,368,i<4?'封存终考 30 题 🔒':'拆封终考 30 题',18.5,colors[2],640);
  else g+=tx(398,368,'每格代表 1 道科学题（共 150 题）',18,C.sub,560);
  g+=box(810,84,352,276,C.card,16,i===5?'#F87171':C.grid,i===5?2:1.5);
  const notes=[
    ['150 道科学题库','先分家，再训练','绝不混在一起既学又考'],
    ['严格按 6∶2∶2 拆分','90 + 30 + 30','三份题目完全互不重叠'],
    ['','',''],
    ['模考验证卷打分','关键词 25/30 · 图表 28/30','选定图表方案（未碰终考卷）'],
    ['拆封终考一次验收','答对 29 / 30（96.7%）','客观反映面对新题真实水平'],
    ['严防测试集泄题 ⚠','偷看考题改方案 = 作弊','重改后必须另出全新考卷']
  ][i];
  g+=tx(986,144,notes[0],21,C.ink,680)+fade(tx(986,220,notes[1],22,i===5?'#FCA5A5':C.green,720),seg(p,.06,.45))+tx(986,296,notes[2],17.5,C.sub,580);
  return g
 },0,5.15);
function curveExperiment(){
 const factor=2.4,baseline=x=>86-2*(x-5)**2;
 const ys=Array.from({length:11},(_,x)=>330-factor*(baseline(x)+(x%2===0?-10:10))),n=ys.length;
 const sum=f=>ys.reduce((total,y,j)=>total+f(j-5,y),0);
 // Fit only to training observations, using x centred at 5.
 const X2=sum(x=>x*x),X4=sum(x=>x**4),Y=sum((x,y)=>y);
 const a=(n*sum((x,y)=>x*x*y)-X2*Y)/(n*X4-X2**2);
 const b=sum((x,y)=>x*y)/X2,c=(Y-a*X2)/n;
 const fit=x=>a*(x-5)**2+b*(x-5)+c,zig=x=>mix(ys[Math.floor(x)],ys[Math.ceil(x)],x%1);
 const tests=[.25,2.25,4.5,7.25,9.25],newY=tests.map(x=>330-factor*baseline(x));
 const errs=fn=>newY.map((y,i)=>Math.abs(fn(tests[i])-y)/factor);
 const error=fn=>Math.round(10*errs(fn).reduce((s,v)=>s+v,0)/tests.length)/10;
 return {ys,factor,baseline,constant:Y/n,fit,zig,tests,newY,errs,error}
}
const curves=curveExperiment();
film('fit','欠拟合与过拟合 · 死背旧点噪点会让新点预测变差',
 ['带噪旧点','画水平线','平滑曲线','逐点折线','量新点误差','对比平均差'],
 ['沿拱形曲线取 11 个训练点并交替上下偏 10 模拟测量波动，交给程序拟合。','水平线只取平均高度，连先升后降大趋势都没抓住，这就是欠拟合。','平滑曲线没有硬穿每个旧点，但稳稳抓住了先升后降的真实变化趋势。','逐点折线硬穿过全部 11 个旧点，旧点零误差却把随机波动全背了下来。','沿原曲线另取 5 个无波动新点，竖线长度就是每条预测线到新点的真实误差。','只看 5 个新点：平滑曲线平均差 1.7，死背旧点的折线差 4.1，新点差得更少才更好。'],
 (i,p)=>{
 const {ys,constant,fit,zig,tests,newY,error,baseline,factor}=curves;
 const fonts=[C.blue,C.green,C.amber],words=['水平线','平滑曲线','逐点折线'];
 const X=x=>116+60*x,Y=v=>330-factor*v;
 const lineFor=(fn,c,a=1,width=3.5,opacity=1)=>{
   if(a<=.001)return '';
   const points=Array.from({length:Math.floor(a*120)+1},(_,j)=>[X(j/12),fn(j/12)]);
   if(a<1)points.push([X(10*a),fn(10*a)]);
   const d=points.map(([x,y],j)=>(j?'L':'M')+r2(x)+' '+r2(y)).join(''),last=points[points.length-1];
   return fade(path(d,c,width*4,.086)+path(d,c,width)+(a<.98?light(...last,c,3.75):''),opacity)
 };
 if(i===5){
   let g=label(377,'五个新点 · 平均相差多少')+ln(770,78,770,360,C.grid);
   for(let j=0;j<3;j++){
      const yy=130+88*j,c=fonts[j],t=seg(p,j*.085,.46+j*.085);
      const n=error([()=>constant,fit,zig][j]);
      g+=tx(190,yy+8,words[j],23,c,610,'end')+beamGauge(229,yy,377,n/16*t,c,15)+fade(tx(705,yy+9,n.toFixed(1),26,c,625,'end'),seg(t,.59,.96))
   }
   g+=tx(962,121,'差得最少',23,C.sub,530);
   g+=fade(tx(962,207,'平滑曲线',33,C.green,660)+tx(962,285,'旧点有误差',23,C.ink)+tx(962,327,'新点反而更准',23,C.ink),seg(p,.24,.52));
   return g
 }
 const title=['圆点 · 交给程序的 11 个旧点','第一种 · 只取平均高度','第二种 · 学整体趋势','第三种 · 穿过全部旧点','圆点是旧点，菱形是新点'][i];
 let h=label(420,title)+tx(84,65,'数值',20,C.sub)+arrow(86,330,754,330,C.sub,1.5)+arrow(86,330,86,92,C.sub,1.5)+tx(719,369,'位置',20,C.sub);
 for(const v of [25,50,75])h+=tx(59,Y(v)+7,v,19,C.sub)+ln(88,Y(v),738,Y(v),C.grid,1,.56,'4 7');
 const displace=i===0?seg(p,.23,.76):1,base=x=>Y(baseline(x));
 if(i===0)h+=lineFor(base,C.cyan,1,2.7,1-displace);
 if(i===1)h+=lineFor(()=>constant,C.blue,seg(p,.05,.69));
 if(i>=2)h+=lineFor(fit,C.green,seg(i+p,2,2.68));
 if(i>=3)h+=lineFor(zig,C.amber,seg(i+p,3.04,3.75),2.8);
 ys.forEach((y,j)=>{
    const x=X(j),v=mix(base(j),y,displace),q=1;
    if(!i||i===1)h+=ln(x,v,x,i?mix(y,constant,seg(p,.57,.84)):base(j),i?C.blue:C.cyan,1.5,.78,'3 4');
    h+=circ(x,v,7,C.ink,q,C.base,2)
 });
 if(i===4)tests.forEach((v,j)=>{
    const x=X(v),y=newY[j],q=seg(p,j*.085,.44+j*.085);
    h+=ln(x-4,y,x-4,mix(y,zig(v),q),C.amber,4,1,'3 3')+ln(x+4,y,x+4,mix(y,fit(v),q),C.green,3.4,1,'3 2')+put(shape('M0 -11L11 0L0 11L-11 0Z',C.cyan,C.base,2.6),x,y,q)
 });
 h+=ln(789,84,789,362,C.grid);
 const q=[['画一条拱形线','加一点上下波动','只把旧点交给程序'],['水平线','高度始终相同','没学到起伏 · 欠拟合'],['平滑曲线','先升高，再下降','抓住整体真实趋势'],['逐点折线','旧点全都命中','死背噪点 · 易过拟合'],['竖线 = 新点误差','绿线明显更短','只比新点谁更准']][i];
 h+=tx(977,130,q[0],25,C.ink,590)+fade(tx(977,213,q[1],27,fonts[(i+2)%3],640),seg(p,.25,.57))+fade(tx(977,302,q[2],22,C.sub),seg(p,.62,.81));
 return h
 },.9,5.1)
// Exact next-character counts in 73 policy excerpts; recomputed by the content audit.
const wordSeq=['人','工','智','能'];
const candidates=[['工','机','其他合计'],['智','审'],['能']];
const charCounts=[[151,10,34],[150,1],[150]];
const weights=charCounts.map(xs=>xs.map(x=>x/xs.reduce((s,v)=>s+v,0)));
function tokenFrame(i,p,compact=false){
 const round=i<=3?0:i===4?1:2,words=wordSeq.slice(0,round+1);
 const taking=i>=3,travel=taking?seg(p,i===3?.08:.32,.77):0;
 const y=compact?156:194,start=compact?44:74,space=compact?54:78;
 let h='';
 const x0=compact?314:766,bar=compact?230:374;
 const tile=(x,yy,s,c=C.cyan)=>box(x-space*.43,yy-space*.51,space*.86,space*1.02,c===C.green?'rgba(16,185,129,.22)':C.tint,13,c,2.1)+tx(x,yy+(compact?9:13),s,compact?26:36,c===C.green?'#6EE7B7':C.ink,700);
 if(!i){
   // Step 0: Lego token slicing demo on top + [人][?] start below
   const cutP=seg(p,.14,.62);
   const demoChunks=['今天','天气','真','不错'],dColors=[C.cyan,C.blue,C.amber,C.green];
   if(!compact){
     h+=tx(600,38,'1. 大模型先把句子切成一个个词元小积木，再逐块猜下一块',21,C.ink,660);
     // Slicing animation
     h+=box(126,64,948,92,C.card,16,C.grid,1.4)+tx(198,118,'整句切词：',19,C.sub,580);
     let cx=292;
     demoChunks.forEach((ck,idx)=>{
       const w=ck.length*30+28,gap=idx*26*cutP;
       h+=box(cx+gap,84,w,52,C.tint,12,dColors[idx],1.8)+tx(cx+gap+w/2,119,ck,24,dColors[idx],680);
       if(idx<3&&cutP>.05&&cutP<.95)h+=ln(cx+gap+w+13*cutP,74,cx+gap+w+13*cutP,146,C.amber,2.2,1-cutP*.6,'4 3');
       cx+=w+6;
     });
     h+=tx(934,118,'→ 4 个词元',20,C.green,660);
   }else{
     h+=tx(295,38,'先把句子切块，再猜下一块',22,C.ink,660);
   }
   const rowY=compact?164:266;
   h+=tile(compact?78:210,rowY,'人',C.cyan)+tile(compact?136:292,rowY,'？',C.amber);
   h+=channelPath([[compact?174:348,rowY],[compact?256:476,rowY]],C.cyan,seg(p,.18,.68),2.8);
   const ux=compact?414:748;
   h+=box(ux-(compact?152:248),rowY-66,compact?304:496,132,C.card,16,C.grid,1.5)+
      tx(ux,rowY-34,'从 73 段国家文件里找紧跟人字后面的字',compact?16:18,C.sub,580);
   ['人工智能','人机协同','人工审核'].forEach((txt,k)=>{
     const vx=ux+(k-1)*(compact?94:152);
     h+=fade(box(vx-58,rowY-10,116,52,C.tint,10,C.grid,1.2)+tx(vx-28,rowY+24,'人',23,C.blue,660)+tx(vx,rowY+24,txt[1],24,C.green,720)+tx(vx+32,rowY+24,txt.slice(2),18,C.sub,540),seg(p,.24+k*.12,.56+k*.12));
   });
   return h
 }
 if(!compact){
   const stepHeads=['','2. 翻看 73 段文本，数出人字后每个候选字的次数','3. 比较概率条：选出最常出现的工字','4. 把选中的工字飞回前文，拼成人工','5. 改用新前文人工重算概率，选出智字','6. 继续接出能字，拼出完整词语人工智能'];
   h+=tx(600,40,stepHeads[i],21.5,C.ink,660);
 }
 words.forEach((s,k)=>h+=tile(start+k*space,y,s,C.cyan));
 const sampleCount=charCounts[round].reduce((a,b)=>a+b);
 if(compact){
  h+=tx(116,42,'已有前文',21,C.sub,580)+tx(434,42,'候选概率',21,C.sub,580)+arrow(242,y,290,y,C.blue)
 }else{
  const q=seg(i+p,.11,.62);h+=channelPath([[350,y],[424,y]],C.cyan,q,2.6);
  const prefix=words.join('');
  h+=box(436,126,244,136,C.card,16,C.grid,1.6)+tx(558,172,'查找 '+prefix+' 之后',19.5,C.sub,560)+tx(558,226,'共 '+sampleCount+' 处',30,C.cyan,700);
  h+=channelPath([[688,y],[742,y]],C.blue,1,2.6);
 }
 const pct=i<4?seg(i+p,1.04,1.61):seg(p,0,.32),vals=weights[round],ys=compact?[94,154,214]:[126,204,282];
 candidates[round].forEach((s,k)=>{
   const v=vals[k],hot=(i>2||i===2&&p>.32)&&k===0;
   const pctTxt=pct>=.96?Math.round(v*100)+'%（'+charCounts[round][k]+'次）':'…';
   h+=tx(x0,ys[k],s,compact?20:24,hot?C.green:C.ink,660,'start')+
      tx(x0+bar,ys[k],pctTxt,compact?17:20,hot?C.green:C.sub,620,'end')+
      beamGauge(x0+1,ys[k]+(compact?12:20),bar,v*pct,hot?C.green:C.blue,compact?8:12);
 });
 if(taking){
   const dx=start+words.length*space,fy=compact?266:336,sx=compact?295:748;
   const x=mix(sx,dx,seg(travel,.22,.78)),v=mix(ys[0],fy,seg(travel,0,.25))-((fy-y)*seg(travel,.72,1));
   h+=path('M'+sx+' '+ys[0]+'V'+fy+'H'+dx+'V'+y,C.green,1.8,.55,'6 6');
   h+=fade(tile(x,v,wordSeq[round+1],C.green),seg(travel,0,.15))
 }else if(i===2&&!compact){
   h+=fade(box(454,328,292,40,'rgba(16,185,129,.18)',20,C.green,1.8)+tx(600,355,'最高概率 77% → 选中工字 ✓',19,'#6EE7B7',700),seg(p,.32,.72));
 }
 return h
}
film('token','词元与下一步预测 · 切块后顺着上文逐块推算下一片段',
 ['切词起头','统计概率','选最高频','飞回前文','重算后续','拼出整词'],
 ['词元是模型处理文字的小片段，这里先示范整句切块，再用单字演示接龙。','查阅 73 段国家文件摘录，人字后面紧跟其他汉字的共有 195 处。','其中 151 处紧跟工字（占 77%），本例选中最高概率的工字。','把工字并回上文变成人工，下一步依据新上文重新估算。','人工后接智出现 150 次、接审仅 1 次，模型随之选出智字。','人工智后接能完成整词；真实大模型用训练参数算概率，也常按概率抽样。'],
 (i,p)=>tokenFrame(i,p),0,4.55)
/* A captured copy can be incomplete. The two transcriptions are not two
   independent sources. In the last stage both trails lead back to one cover. */
function evidencePage(x,y,k,order,phase=1,caption=true){
 const tint=order?C.green:C.amber;
 let v=box(-119,-71,238,149,C.edge,14,'none',0,.42)+box(-122,-78,238,148,C.card,13,C.grid,1.65);
 v+=ln(-121,-46,115,-46,C.grid,1.6);
 for(let i=0;i<3;i++)v+=circ(-104+12.5*i,-62,3.28,i?C.edge:tint);
 v+=box(-53,-66,137,8,C.grid,4);
 for(let i=0;i<4;i++){
    const w=i===1?(order?162:86):[183,182,190,130][i];
    v+=box(-96,-25+i*22,w*seg(phase,.03*i,.36+.07*i),i===1?10:7,i===1?tint:C.edge,4,'none',0,i===1?.93:.63)
 }
 if(!order)v+=path('M-2 2H74',tint,3,.66,'4 9');
 return put(v+(caption?tx(0,110,order?'网页二':'网页一',26,tint,630):''),x,y,k)
}
function guideOriginal(x,y,k,t){
 const blue=C.blue;
 let v=box(-135,-129,280,271,C.track,10)+box(-139,-136,280,272,C.edge,9);
 v+=box(-143,-143,280,274,C.card,9,C.edge,1.7);
 v+=box(-136,-142,14,272,C.grid,3)+ln(-115,-136,-115,128,blue,1.3,.54);
 for(let i=0;i<18;i++)v+=path('M-114 '+(110-i*.7)+' Q5 '+(124-i*4.7)+' 137 '+(48-i*2.9),i%4?C.green:C.blue,1.24,.086);
 v+=box(-85,-105,48,4,C.green,2)+box(-33,-105,59,4,C.edge,2);
 v+=tx(5,-36,'中小学生成式',27,C.ink,640)+tx(5,8,'人工智能使用指南',27,C.ink,640);
 v+=ln(-85,42,103,42,C.edge,1.5)+tx(8,88,'2025 年版',28,C.green,550);
 return put(v,x,y,k,t)
}
function guideLines(x,y,dx,dy,c,phase){
 const d='M'+x+' '+y+'C'+(x+(dx-x)*.53)+' '+y+' '+(x+(dx-x)*.42)+' '+dy+' '+dx+' '+dy;
 const u=clamp(phase);
 let g=path(d,c,2.1,.22);
 if(u>0)g+='<path d="'+d+'" pathLength="1" stroke-dasharray="'+r2(u)+' 1" fill="none" stroke-width="2.6" stroke="'+c+'" opacity=".9"/>';
 const X=(1-u)**3*x+3*u*(1-u)**2*(x+(dx-x)*.53)+3*u*u*(1-u)*(x+(dx-x)*.42)+u**3*dx;
 const Y=y+(dy-y)*(3*u*u-2*u**3);
 if(u>0&&u<1)g+=light(X,Y,c,4.1);else if(u===1)g+=circ(dx,dy,4.6,c);
 return g
}
function sourceProof(i,p,mobile=false){
 const W=mobile?700:1200,x=W/2,jump=seg(p,.13,.72);
 const text=(u,v,s,col=C.ink,n=25,w=560)=>tx(u,v,s,mobile?Math.max(n,25):n,col,w);
 let g='';
 if(i===0){
   g+=text(x,mobile?46:59,'查规定：小学生能否独自用 AI 自由编故事',C.ink,mobile?27:30,650);
   for(const j of [0,1]){
     const u=x+(j?1:-1)*(mobile?169:262),t=seg(p,.04+.15*j,.46+.15*j);
     const v=mobile?181:202,ink=j?C.green:C.amber;
      g+=box(u-(mobile?151:213),v-84,mobile?302:426,168,C.card,14,ink,1.65);
      g+=text(u,v-31,j?'小学阶段禁止':'小学……',ink,mobile?25:29,620);
      g+=text(u,v+14,j?'学生独自使用':'……自使用',C.ink,mobile?24:28);
      g+=text(u,v+55,'开放式内容生成功能',C.ink,mobile?24:26);
      if(!j)g+=ln(u-68,v+25,u-13,v+25,C.amber,2.2,.9,'4 5');
     g+=text(u,mobile?310:352,j?'网页二 · 同版完整原文':'网页一 · 演示用缺字副本',j?C.green:C.amber,24,590)
   }
   return g
 }
 if(i===3){
    const origin='小学',gap='阶段禁止学生独',end=mobile?'自使用':'自使用开放式内容生成功能';
    const size=mobile?33:33.5,first=mobile?86:121,second=mobile?248:276,t=seg(p,.5,.74),sent=origin+gap+end;
    const u=x-size*sent.length/2+2*size,dx=size*gap.length;
    g+=text(x,mobile?36:55,t>.96?'网页一演示副本 · 已对照补齐':'网页一演示副本 · 缺 7 个字',t>.96?C.green:C.amber,24);
    g+=text(x,mobile?333:352,'网页二 · 同版完整原文',C.green,24);
    for(let j=0;j<2;j++){
       const y=j?second:first;
       const note=origin+'<tspan fill="'+C.green+'" opacity="'+(j?1:r2(t))+'">'+gap+'</tspan>'+end;
       g+=text(x,y,note,C.ink,size,600);
       if(mobile)g+=text(x,y+36,'开放式内容生成功能',C.sub,29);
       if(!j)for(let n=0;n<7;n++){
          const left=u+size*n;
          g+=ln(left+3,y+10,left+size-3,y+10,t>.91?C.green:C.amber,2.4,1-t*.32)
       }
    }
    g+=ln(u,second+11,u+dx,second+11,C.green,2,.65);
    const travel=seg(p,.06,.58),y0=second-41,y1=first+(mobile?56:30);
    for(const X of [u+2,u+dx-2])g+=ln(X,y0,X,y1,C.grid,1.5,.72,'3 6');
    const y=mix(y0,y1,travel);
    if(travel>0&&travel<1)g+=box(u,y-4,dx,8,C.green,4,'none',0,.21)+ln(u,y,u+dx,y,C.green,2,.87)+light(u,y,C.green,2.1)+light(u+dx,y,C.green,2.1);
    return g
 }
 if(i===2){
    const x0=mobile?514:884,tx0=mobile?107:247;
    g+=guideOriginal(x0,mobile?169:199,mobile?.86:1.04,1);
    for(const [k,label]of ['标题相同','都是 2025 年版','发布者相同'].entries()){
       const y=(mobile?82:100)+k*(mobile?90:106),t=seg(p,.02+k*.19,.3+k*.19),v=tx0,open=seg(p,.02,.16);
       const pos=tx0+(mobile?215:312);
       let row=text(v-55,y+9,shortIndexFilm(k+1),C.sub,21,570)+tx(v-14,y+9,label,28,C.ink,565,'start');
       row+=circ(pos,y,16,'none',.8,t>.9?C.green:C.grid,1.8);
       if(t>.12)row+=fade(path('M'+(pos-8)+' '+y+'l6 6 11 -13',C.green,3.4),t);
       g+=fade(row,open)
    }
    return g
 }
 const sx=mobile?140:263,bt=mobile?514:884,r=mobile?.64:.78,cy=mobile?169:199;
 for(const j of [0,1]){
    const y=cy+(j?1:-1)*(mobile?80:88);
    const stage=i===1?jump:1;
    const cx=mix(x+(j?1:-1)*(mobile?169:262),sx,stage),jy=mix(mobile?184:206,y,stage);
    if(i===4||stage>.2)g+=fade(guideLines(sx+120*r,y,bt-(mobile?127:162),cy,j?C.green:C.amber,seg(p,.22,.79)),i===1?stage:1);
    g+=evidencePage(cx,jy,mix(mobile?.99:1.14,r,stage),j,1,false);
    g+=fade(text(mobile?134:sx-161,mobile?y+76:jy+7,j?'网页二':'网页一',j?C.green:C.amber,mobile?23:25),seg(stage,.89,1))
 }
 const open=seg(p,.37,.84);
 g+=guideOriginal(bt,cy,mobile?.86:1.04,i===1?open:1);
 if(i===4){
   const u=mobile?318:563;
   g+=fade(text(u,cy-76,'两个网页',C.sub,mobile?25:27),seg(p,.04,.27));
   g+=fade(text(u,cy+101,'一份原文',C.green,mobile?28:33,650),seg(p,.47,.82))
 }
 return g
}
const shortIndexFilm=n=>String(n).padStart(2,'0');
film('source','交叉核验 · 同源转载可互校缺字但只算一份依据',
 ['查规定','追出处','对版本','补缺字','数来源'],
 ['找到两个网页：演示用的第一份保存时缺了字，要对照完整原文核实。','顺着出处追查，两个网页引用的都是同一份 2025 年版使用指南。','逐项核对标题、2025 年版与发布机构，三项完全一致，属于同源转载。','借完整段落补齐缺失的七个字，读清小学阶段禁止学生独自使用该功能。','同源网页可以互相校对缺字，但背后只有一份文件，计源时只算一个来源。'],
 (i,p)=>sourceProof(i,p),.75,5.2)
// Closed feedback example: half of the next twenty slots depend on the last
// display and half depend on the selected theme or the equal-allocation rule.
const loopCount=(shown,target)=>Math.round(shown/2+target/2);
const loops=[5,5];
for(const target of [20,20,5,5])loops.push(loopCount(loops[loops.length-1],target));
function recommendationStep(i,p,compact=false){
 const initial=loops[Math.max(0,i-1)],after=loops[i],target=i>=1&&i<=3?20:5;
 const n=Math.round(mix(initial,after,seg(p,.55,.83)));
 const cols=[C.blue,C.green,C.amber,C.purple],names=['科普','运动','音乐','美食'];
 let grid='';
 for(let j=0;j<20;j++){
   const x=39+(j%5)*71,y=32+Math.floor(j/5)*58,idx=j<n?0:1+(j-5)%3,c=cols[idx];
   const changed=i>=2&&((j<initial)!==(j<n));
   const cell=box(x-27,y-22,54,44,C.card,9,changed?C.ink:C.grid,changed?1.9:1)+box(x-22,y-16,44,15,c,4,'none',0,.24)+tx(x,y+14,names[idx],15.5,c,640);
   grid+=fade(cell,i?1:seg(p,Math.floor(j/5)*.092,.34+.092*Math.floor(j/5)));
   if(i>=1&&i<=3&&j<4){
      const q=i===1?seg(p,j*.12,j*.12+.19):1-seg(p,.45,.63);
      grid+=fade(circ(x+23,y-17,11,C.green)+path('M'+(x+18)+' '+(y-17)+'l4 4l6 -8',C.base,2.4),q)
   }
 }
 const gx=compact?8:56,gy=compact?50:90;
 const count='蓝色 '+n+' / 20';
 const rule=i===0?'四类平分':i<=3?'只选蓝色':'改回平分';
 const calc=i===0?'20 ÷ 4':i===1?'4 次都点蓝色':'('+initial+' + '+target+') ÷ 2';
 const result=(initial+target)/2;
 const add=i===0?'每类 5 个':i===1?'4 / 4 = 100%':result===after?'得到 '+after+' 个':result+' 取整为 '+after;
 let g=put(grid,gx,gy);
 if(compact){
    g+=tx(187,32,count,25,C.ink,620)+tx(534,37,rule,26,C.sub,570);
    g+=tx(538,103,'目标 '+target+' 个',26,C.blue,655)+channelPath([[372,164],[435,164]],C.cyan,seg(p,0,.42));
    g+=fade(tx(559,175,calc,25,C.ink,600),seg(p,.12,.47));
    g+=fade(tx(544,247,add,25,C.green,580),seg(p,.31,.62));
    if(i>=2)g+=channelPath([[553,276],[553,311],[188,311],[188,282]],C.green,seg(p,.39,.83));
 }else{
    g+=label(233,i<2?'共 20 个位置':p<.54?'调整之前':'更新后的 20 个位置')+label(608,'分配规则')+label(956,'蓝色位置逐轮变化');
    g+=channelPath([[418,198],[495,198]],C.blue,seg(p,.02,.35));
    g+=circ(611,198,99,C.card,.9,C.grid,1.9)+tx(611,184,rule,24,C.ink,600)+tx(611,234,'目标 '+target+' 个',26,C.blue,605);
    g+=channelPath([[719,198],[793,198]],C.cyan,seg(p,.23,.48));
    g+=fade(tx(962,133,calc,29,C.ink,585),seg(p,.08,.34));
    g+=fade(tx(962,189,add,22,C.sub,565),seg(p,.27,.48));
    g+=tx(962,267,count,32,C.blue,645)+beamGauge(824,298,276,n/20,C.blue);
    if(i>=2)g+=channelPath([[1102,322],[1102,360],[233,360],[233,329]],C.green,seg(p,.41,.79));
 }
 return g
}
cues.loop[0]='给 4 种内容分配 20 个展示位置。';
film('loop','反馈回路 · 上轮输出回头变成下轮输入，逐轮放大或回调',
 ['初始推荐','记录选择','更新排序','反复放大','改回均分','继续回调'],
 ['20 个推荐位分给四种主题，每种颜色代表一个主题，起初各占 5 席。','连续四次全点蓝色，按这四次比例分配，蓝色目标席位升到 20 个。','按规则取上轮 5 与目标 20 的平均 12.5 四舍五入，下轮给蓝色 13 席。','继续只点蓝色，刚算出的 13 再次参与计算，与 20 取平均四舍五入得 17 席。','把目标改回四类平分各 5 席：仍按一半看上轮、一半看目标，回调到 11 席。','继续回调到 8 席；沿用此四舍五入规则后续走向 7、6、6，未必精确回到 5。'],
 (i,p)=>recommendationStep(i,p),3.8,3.85)
