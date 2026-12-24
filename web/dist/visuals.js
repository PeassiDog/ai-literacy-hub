/* Three-class teaching example. Match log-spectral patterns using a monotone alignment.
The score averages cosine similarity along the alignment with a small penalty for stretched rows. */
const decodeTrack=s=>{const a=Uint8Array.from(atob(s.bins),c=>c.charCodeAt(0));return Array.from({length:s.frames},(_,i)=>a.slice(i*s.q,(i+1)*s.q))};
function compareTracks(a,b,alignment){
const cost=Array.from({length:a.length+1},()=>new Float64Array(b.length+1).fill(Infinity));
cost[0][0]=0;
const prev=alignment?cost.map(row=>new Uint8Array(row.length)):null;
const lengths=cost.map(r=>new Int32Array(r.length));
for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
let x=0,y=0,xy=0;
for(let k=0;k<a[0].length;k++){const p=a[i-1][k],q=b[j-1][k];x+=p*p;y+=q*q;xy+=p*q}
const sim=x&&y?xy/Math.sqrt(x*y):0;
let m=i-1,n=j-1;
if(cost[i-1][j]+.025<cost[m][n])n=j;
if(cost[i][j-1]+.025<cost[m][n]+(n===j?.025:0)){m=i;n=j-1}
if(prev)prev[i][j]=m===i?1:n===j?2:0;
cost[i][j]=cost[m][n]+(m===i||n===j?.025:0)+1-sim;lengths[i][j]=1+lengths[m][n]
}
if(alignment){
let i=a.length,j=b.length;
while(i&&j){alignment.unshift([i-1,j-1]);const q=prev[i][j];if(q!==1)i--;if(q!==2)j--}
}
return 1-cost[a.length][b.length]/lengths[a.length][b.length]
}
function analyseSignals(){
const voiceWaves=takeData("signals");
const templates=voiceWaves.filter(t=>!t.speed&&t.voice===0).map(t=>({...t,track:decodeTrack(t)}));
const examples=voiceWaves.filter(t=>t.speed).map(s=>{
const track=decodeTrack(s),alignment=templates.map(()=>[]);let scores=templates.map((t,j)=>compareTracks(track,t.track,alignment[j]));
const win=scores.indexOf(Math.max(...scores));
return {...s,track,scores,alignment,win,guess:templates[win].word}
});
examples.sort((a,b)=>Number(!!a.audio)-Number(!!b.audio)||['你好','谢谢','再见','早安'].indexOf(a.word)-['你好','谢谢','再见','早安'].indexOf(b.word));
return {examples,templates,voiceWaves}
}
let voiceData,activeSignal=3;
function signals(){return voiceData||(voiceData=analyseSignals())}

const diagramSamples=Object.create(null);
/* Original animated plates. All state is calculated from the selected time. */
const stagePalettes={
day:{stage:'#F8FAFC',base:'#FFFFFF',card:'#FFFFFF',grid:'#E2E8F0',ink:'#0F172A',sub:'#475569',
blue:'#1D56D8',cyan:'#087A6A',green:'#087A6A',amber:'#B45309',purple:'#6345C9',red:'#C82333',
tint:'#EFF6FF',good:'#ECFBF7',bad:'#FEF2F2',track:'#E2E8F0',edge:'#94A3B8',gold:'#B45309'},
night:{stage:'#0C1527',base:'#111B30',card:'#111B30',grid:'#1D2B44',ink:'#F1F5F9',sub:'#94A3B8',
blue:'#6EA8FE',cyan:'#42DFC4',green:'#42DFC4',amber:'#F8B858',purple:'#B09CFF',red:'#FB7185',
tint:'#10223F',good:'#0C2826',bad:'#2C1219',track:'#1E2D47',edge:'#334155',gold:'#F8B858'},
cinema:{stage:'#0A1324',base:'#12213B',card:'#132340',grid:'#273E63',ink:'#F8FAFC',sub:'#C2D1E8',
blue:'#7AB8FF',cyan:'#5CE1E6',green:'#3EE0B8',amber:'#FFB84D',purple:'#BDA8FF',red:'#FF9690',
tint:'#173158',good:'#113B39',bad:'#492331',track:'#223759',edge:'#5679A4',gold:'#FFB84D'}
};
let cinemaMode=false;
function withCinema(fn){const prev=cinemaMode;cinemaMode=true;try{return fn()}finally{cinemaMode=prev}}
function stageTheme(isNight){return isNight?stagePalettes.night:stagePalettes.day}
const C=Object.fromEntries(Object.keys(stagePalettes.day).map(key=>[key,null]));
for(const key of Object.keys(C))Object.defineProperty(C,key,{get(){
return (cinemaMode?stagePalettes.cinema:stageTheme(typeof document!=='undefined'&&document.documentElement.dataset.theme==='night'))[key]
}});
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
function film(id,...rest){scenes[id]=makeFilm(id,...rest)}
function makeFilm(id,title,steps,caps,paint,poster=0,duration=3.35){
if(steps.length!==caps.length)throw Error(id);
duration=({intro:5.05,supervised:5.25,cluster:5.25,reinforce:6.4,flow:5.8,network:5.1,metrics:5.1,threshold:5.25,split:5.3,fit:5.2,tree:4.8,token:4.5,source:5.2,loop:5.05,diffuse:5.15})[id]||duration;
const longest=Math.max(...caps.map(glyphUnits));
duration=Math.ceil(Math.max(duration,Math.min(6.4,longest/5.35))*25-1e-7)/25;
return {id,title,steps,caps,paint,poster,duration,seconds:duration*steps.length}
}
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
/* 36 部无标签校园观影样本（横轴：片长 20~155 分钟，纵轴：笑点密度 1~10） */
const movieData=[
[24,8.6],[28,9.1],[32,7.9],[35,8.8],[38,8.2],[42,9.3],[45,7.6],[48,8.5],[29,7.4],[36,9.4],[44,8.9],[50,7.8],
[82,7.1],[88,6.5],[92,7.5],[96,6.1],[98,6.9],[102,5.8],[105,6.7],[108,7.3],[86,5.9],[94,6.4],[100,7.2],[110,6.2],
[122,2.6],[128,1.9],[132,3.1],[136,2.2],[140,1.6],[144,2.8],[148,2.1],[152,1.5],[126,3.4],[134,2.5],[142,1.8],[150,2.7]
];
function movieClusterSample(){
const pts=movieData.map(([m,l])=>[270+(m-15)/145*620,330-l/10*238]);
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
onceField(diagramSamples,'movieCluster',movieClusterSample);
function movieIntroFrame(p,compact=false){
const W=compact?700:1200,H=compact?350:400,lx=W*.26,rx=W*.74;
let h=tx(lx,46,'拿掉所有分类标签的影片',compact?22:24,C.ink,660)+tx(rx,46,'36 部待分堆的电影',compact?22:24,C.ink,660);
h+=ln(W*.5,72,W*.5,H-28,C.grid,1.3);
const a=seg(p,.04,.48);
h+=fade(box(lx-148,86,296,232,C.card,18,C.cyan,1.9)+
box(lx-122,108,244,44,'rgba(56,189,248,.14)',10,C.cyan,1.3)+tx(lx,137,'影片 #17 · 类型：？',20,C.cyan,660)+
tx(lx-114,196,'片长',19,C.sub,580,'start')+meter(lx-54,183,166,98/160,C.blue,13)+tx(lx+118,196,'98分',18,C.blue,660,'end')+
tx(lx-114,256,'笑点',19,C.sub,580,'start')+meter(lx-54,243,166,6.9/10,C.amber,13)+tx(lx+118,256,'较多',18,C.amber,660,'end')+
tx(lx,300,'不给名字，只留片长和笑点',15.5,C.sub,540),a);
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
const {pts,states,swapIdx}=diagramSamples.movieCluster,cols=[C.cyan,C.green,C.amber],names=['动画短片堆','喜剧电影堆','科幻大片堆'];
const stepMove=i===3?seg(p,.06,.78):i===5?seg(p,.15,.65):0;
const stIdx=i<4?0:i===4?Math.min(1,states.length-1):states.length-1;
const st=states[stIdx];
const curC=st.centers.map((c,k)=>c.map((v,d)=>mix(v,st.next[k][d],i===3?stepMove:i===5?1:0)));
const [sx,sy]=pts[swapIdx];
let h='';
h+=box(246,72,668,280,C.card,16,C.grid,1.4);
h+=arrow(266,332,894,332,C.edge,1.8)+arrow(266,332,266,86,C.edge,1.8);
h+=tx(894,376,'片长（分钟） →',15.5,C.sub,560,'end')+tx(274,104,'↑ 笑点密度',16.5,C.sub,560,'start');
[[30,270+(30-15)/145*620],[90,270+(90-15)/145*620],[150,270+(150-15)/145*620]].forEach(([m,mx])=>{
h+=ln(mx,326,mx,336,C.edge,1.4)+tx(mx,354,m+'分',14.5,C.sub,540)
});
if(i>=2){
const fadeIn=i===2?seg(p,.12,.6):1;
h+='<clipPath id="clPlotClip"><rect x="266" y="84" width="632" height="248" rx="8"/></clipPath><g clip-path="url(#clPlotClip)">';
curC.forEach(([cx,cy],k)=>{
h+=circ(cx,cy,i===5?84:76,cols[k],.13*fadeIn,cols[k],1.4);
});
h+='</g>';
}
const flyP=i===1?seg(p,.04,.74):1;
pts.forEach(([tx0,ty0],j)=>{
const gx=750+(j%6)*54,gy=114+Math.floor(j/6)*40;
const x=mix(gx,tx0,flyP),y=mix(gy,ty0,flyP);
const grp=st.labels[j];
const dotCol=i<2?'#94A3B8':cols[grp];
if(i>=2){
const [cx,cy]=curC[grp];
const teth=i===2?seg(p,.08,.55):1;
h+=ln(x,y,mix(x,cx,teth),mix(y,cy,teth),dotCol,1.4,i===5?.18:.42);
}
const isSwap=j===swapIdx&&i>=4;
h+=circ(x,y,isSwap?9.5:7.5,dotCol,.96,isSwap?'#FFF':C.base,isSwap?2.4:1);
});
if(i===4){
const oldGrp=states[0].labels[swapIdx],newGrp=states[1].labels[swapIdx];
const sw=seg(p,.2,.75);
const [ox,oy]=curC[oldGrp],[nx,ny]=curC[newGrp];
if(sw<.5)h+=ln(sx,sy,ox,oy,cols[oldGrp],2.2,1-sw*2,'4 4');
h+=channelPath([[sx,sy],[nx,ny]],cols[newGrp],sw,3);
h+=circ(sx,sy,15,'none',1,'#FFF',2.4);
}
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
const topTitles=['拿掉标签','按片长与笑点飞入二维地图','放上三颗中心，每部影片自动靠向最近中心','三颗中心滑动到各自组员的正中央','中心挪动后，边界影片自动换到更近的组','多轮微调至换组为 0：自然聚出三大阵营'];
h+=tx(580,44,topTitles[i],21,C.ink,660);
if(!compact){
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
const irisLength=id=>irisMM[id-1][2]/10;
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
return box(x,y,w,h,'#6B4527',3,'#92633D',1.2,.96)+
ln(x+4,y+h*.5,x+w-4,y+h*.5,'#3F2614',1.2,.45)+
circ(x+12,y+h*.5,2.2,'#B48A5A',.85)+circ(x+w-12,y+h*.5,2.2,'#B48A5A',.85)
}
function laserHead(cx,railY,beltY,cutVal,active=1,warn=false){
const col=warn?'#F87171':C.amber;
let g='';
g+=ln(cx,railY+28,cx,beltY+8,col,14,.12*active)+ln(cx,railY+28,cx,beltY+8,col,5,.24*active)+ln(cx,railY+28,cx,beltY+8,col,2.4,.98*active,'7 4');
g+=light(cx,beltY+4,col,6,active);
g+=box(cx-26,railY-4,52,28,'#1E293B',7,'#94A3B8',1.6,active)+
box(cx-18,railY+20,36,10,'#0F172A',4,col,1.5,active)+
circ(cx,railY+10,4.5,col,active)+circ(cx,railY+10,2,'#FFFFFF',active);
g+=box(cx-64,8,128,28,'rgba(15,23,42,.94)',14,col,1.8,active)+
tx(cx,27,'分界 '+cutVal.toFixed(1)+' cm',15,col,740,'middle',active);
return g
}
function orchardLesson(i,p,isCover=false){
const axis=v=>364+(v-2.0)/5.0*480;
const yBelt=260;
const travel=i===4?seg(p,.12,.52):i>4?1:0;
const cut=mix(4.0,4.3,travel),cutX=axis(cut),oldCutX=axis(4.0);
let h='';

const stageImg=typeof assetUrl==='function'?assetUrl('ch2_sorter_stage'):'';
if(stageImg){
h+='<image href="'+stageImg+'" x="0" y="0" width="1200" height="410" preserveAspectRatio="none"/>';
}

h+=box(264,68,10,184,'#334155',2,'#64748B',1,.86)+ln(267,68,267,250,'#94A3B8',1.5,.5)+
box(257,246,24,10,'#475569',3,'#94A3B8',1.2,.95)+circ(262,251,1.6,'#CBD5E1')+circ(276,251,1.6,'#CBD5E1');
h+=box(926,68,10,184,'#334155',2,'#64748B',1,.86)+ln(929,68,929,250,'#94A3B8',1.5,.5)+
box(919,246,24,10,'#475569',3,'#94A3B8',1.2,.95)+circ(924,251,1.6,'#CBD5E1')+circ(938,251,1.6,'#CBD5E1');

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

const leftGlow=(i===4&&p>.62)?seg(p,.62,.90):(i===5&&p>.34)?seg(p,.34,.70):0;
const rightWarn=i===2?seg(p,.54,.84):0;
const rightGlow=i===5&&p>.56?seg(p,.56,.90):0;
if(leftGlow>0)h+=box(94,242,162,126,'rgba(52,211,153,.14)',14,'#34D399',2.6,leftGlow);
if(rightWarn>0)h+=box(948,242,156,126,'rgba(239,68,68,.18)',14,'#F87171',2.8,rightWarn);
else if(rightGlow>0)h+=box(948,242,156,126,'rgba(52,211,153,.14)',14,'#34D399',2.6,rightGlow);

h+=box(126,374,98,26,'rgba(15,23,42,.88)',13,'rgba(251,113,133,.6)',1.3)+tx(175,392,'樱桃筐',15,'#FDA4AF',700);
h+=box(977,374,98,26,'rgba(15,23,42,.88)',13,rightWarn>0?'#F87171':'rgba(253,186,116,.6)',1.3)+tx(1026,392,'橘子筐',15,rightWarn>0?'#FCA5A5':'#FDBA74',700);

const pills=['1 · 量水果宽度','2 · 自动画分界','3 · 遇到大樱桃','4 · 补入新例子','5 · 重算挪分界','6 · 检验真进步'];
const pillCol=i===2?'#FCA5A5':i>=4?'#6EE7B7':C.cyan;
h+=box(22,8,166,30,'rgba(15,23,42,.90)',15,pillCol,1.5)+tx(105,28,pills[i],15,pillCol,700);

h+=ln(axis(2),376,axis(7),376,'rgba(148,163,184,.52)',1.8);
for(let v=2;v<=7;v++){
const vx=axis(v);
h+=ln(vx,370,vx,382,'rgba(226,232,240,.82)',1.8)+tx(vx,400,v+' cm',14.5,'#E2E8F0',620);
}

if(i>=4){
h+=ln(oldCutX,72,oldCutX,yBelt+8,'rgba(248,184,88,.45)',1.8,1,'4 4')+
box(oldCutX-68,72,60,22,'rgba(15,23,42,.90)',11,'rgba(248,184,88,.6)',1.2)+
tx(oldCutX-38,87,'旧 4.0',12,'#FDE68A',700);
}

if(i>=1){
const a=i===1?seg(p,.14,.55):1;
h+=laserHead(cutX,48,yBelt,cut,a,i===2&&p>.40);
if(i===4&&travel>.15){
h+=fade(arrow(oldCutX+2,83,cutX-3,83,C.amber,2.4)+tx(cutX+32,87,'右移',12.5,C.amber,720),seg(p,.20,.55));
}
}

const sizeTag=(x,txt,col,bg='rgba(15,23,42,.92)')=>
ln(x,322,x,331,col,1.1,.55)+box(x-26,331,52,22,bg,11,col,1.3)+tx(x,346,txt,12.2,col,720);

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

if(i===3){
const retP=seg(p,.04,.48),addP=seg(p,.20,.64);
const rt=retP,ru=1-rt;
const rx=ru*ru*1026+2*ru*rt*1054+rt*rt*988;
const ry=ru*ru*252+2*ru*rt*190+rt*rt*128;
h+=fade(path('M1026 252 Q1054 190 988 128','rgba(248,113,113,.65)',2.2,.85,'5 4'),retP);
h+=box(950,76,204,82,'rgba(15,23,42,.92)',14,'rgba(248,113,113,.55)',1.5)+
tx(1078,108,'错题暂留复测',13.5,'#FCA5A5',720)+
tx(1078,132,'刚才判错的 4.1 cm',13,C.sub,600);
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
function orchardMobile(i,p,isCover=false){
const axis=v=>136+(v-2.0)/5.0*428; // 2.0..7.0 cm cleanly centered between left & right crate bays!
const yBelt=244;
const travel=i===4?seg(p,.12,.52):i>4?1:0;
const cut=mix(4.0,4.3,travel),cutX=axis(cut),oldCutX=axis(4.0);
let h=box(0,0,700,350,'#0A1324',0);
h+='<ellipse cx="350" cy="160" rx="280" ry="125" fill="#1E3A5F" opacity=".22"/>';

const pills=['1 · 量宽度','2 · 定分界','3 · 判错了','4 · 补新例','5 · 挪分界','6 · 测新果'];
const pillCol=i===2?'#FCA5A5':i>=4?'#6EE7B7':C.cyan;
h+=box(16,10,152,34,'rgba(15,23,42,.92)',17,pillCol,1.8)+tx(92,33,pills[i],19,pillCol,740);
if(i>=1){
const a=i===1?seg(p,.14,.55):1;
h+=fade(box(500,10,184,34,'rgba(15,23,42,.92)',17,C.amber,1.8)+tx(592,33,'分界 '+cut.toFixed(1)+' cm',19,C.amber,740),a);
}

h+=box(110,yBelt-11,480,24,'#1E293B',12,'#475569',1.8);
if(i>=1){
const q=i===1?seg(p,.24,.62):1;
h+=fade(
box(114,yBelt-8,Math.max(8,cutX-114),18,'rgba(244,63,94,.42)',8)+
box(cutX,yBelt-8,Math.max(8,586-cutX),18,'rgba(251,146,60,.42)',8),
q
);
}
for(let v=2;v<=7;v++){
const vx=axis(v);
h+=ln(vx,yBelt+13,vx,yBelt+23,'#CBD5E1',2)+tx(vx,yBelt+44,v+' cm',17,'#E2E8F0',680);
}
const leftHit=(i===4&&p>.62)||(i===5&&p>.34);
const rightErr=i===2&&p>.52;
const rightHit=i===5&&p>.56;
h+=box(14,228,84,70,leftHit?'rgba(6,95,70,.24)':'rgba(159,18,57,.12)',14,leftHit?'#34D399':'rgba(251,113,133,.45)',1.8);
h+=box(602,228,84,70,rightErr?'rgba(153,27,27,.28)':rightHit?'rgba(6,95,70,.24)':'rgba(154,52,18,.12)',14,rightErr?'#F87171':rightHit?'#34D399':'rgba(251,146,60,.45)',1.8);
h+=box(14,304,148,36,leftHit?'rgba(6,95,70,.92)':'rgba(159,18,57,.32)',14,leftHit?'#34D399':'#FB7185',2)+tx(88,328,'← 樱桃筐',18,leftHit?'#D1FAE5':'#FDA4AF',740);
h+=box(538,304,148,36,rightErr?'rgba(153,27,27,.92)':rightHit?'rgba(6,95,70,.92)':'rgba(154,52,18,.32)',14,rightErr?'#F87171':rightHit?'#34D399':'#FB923C',2)+tx(612,328,'橘子筐 →',18,rightErr?'#FEE2E2':rightHit?'#D1FAE5':'#FDBA74',740);

if(i>=4)h+=ln(oldCutX,100,oldCutX,yBelt+13,'rgba(248,184,88,.48)',2,1,'5 5');
if(i>=1){
const a=i===1?seg(p,.14,.55):1;
h+=fade(ln(cutX,98,cutX,yBelt+13,i===2?'#F87171':C.amber,3.6,.95,'7 5')+light(cutX,yBelt,i===2?'#F87171':C.amber,7),a);
}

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

if(i===1){
const q=seg(p,.08,.48);
h+=fade(box(156,54,388,36,'rgba(15,23,42,.94)',17,C.amber,1.8)+tx(350,78,'最大 3.0 ↔ 最小 5.0 → 4.0',18,C.amber,740),q);
}
if(i===2){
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
const retP=seg(p,.05,.50),rt=retP,ru=1-rt;
const rx=ru*ru*644+2*ru*rt*658+rt*rt*582,ry=ru*ru*274+2*ru*rt*202+rt*rt*144;
h+=fade(path('M644 274 Q658 202 582 144','rgba(248,113,113,.65)',2.2,.85,'5 4'),retP);
h+=box(550,104,138,56,'rgba(15,23,42,.92)',13,'rgba(248,113,113,.62)',1.5)+
tx(642,128,'暂留',14.5,'#FCA5A5',720)+tx(642,148,'4.1 cm',14.5,'#FEE2E2',700);
h+=cherryIcon(rx,ry,mix(18,11,retP),0,false,true);
h+=box(118,54,344,36,'rgba(159,18,57,.94)',17,'#FB7185',1.8)+tx(290,78,'补新例 3.6（最大变大）',18,'#FFE4E6',740);
}
if(i===4){
h+=box(122,54,456,36,'rgba(6,95,70,.94)',17,'#34D399',1.8)+tx(350,78,'3.6 ↔ 5.0 → 4.3 · 4.1 改对 ✓',18,'#D1FAE5',740);
if(travel>.52){
const okP=seg(p,.54,.95),x0=axis(4.1),r=20,y0=yBelt-12-r;
const t=okP,u=1-t,fx=u*u*x0+2*u*t*195+t*t*56,fy=u*u*y0+2*u*t*98+t*t*274;
h+=fade(path('M'+r2(x0)+' '+r2(y0)+' Q195 98 56 274','#34D399',3.2,.92,'7 5'),okP);
h+=circ(x0,yBelt,5,'#34D399',.95)+cherryIcon(fx,fy,r*(1-okP*.20),1,false,true);
}
}
if(i===5){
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
digitCases().shiftedDigits.forEach(({truth:tr,guess:gu},j)=>{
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
const positions=[],indices=digitCases().testScores.map((v,k)=>k).sort((a,b)=>digitCases().testScores[a]-digitCases().testScores[b]);
const showP=i?1:seg(p,.06,.75);
for(const j of indices){
const isSpam=digitCases().targets[j],sx=X(digitCases().testScores[j]);
let lv=0; while(positions[lv]!=null&&sx-positions[lv]<22)lv++; positions[lv]=sx;
const sy=282-lv*16.5;
const bad=i&&(isSpam?digitCases().testScores[j]<q:digitCases().testScores[j]>=q);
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
film('split','训练集、验证集与测试集 · 150 道科学题严格三分，严防提前泄题',
['全量题库','严格三分','两套方案','验证选优','封存终考','谨防泄题'],
['手里有 150 道带解析的校园科学题，准备用来训练并客观评测答题模型。','先把题库按题型均匀拆成三份：90 题进平时练习册、30 题进模考验证卷、30 题火漆封存留终考。','设计两套解题方案：方案甲只靠文字关键词，方案乙结合图表线索在 90 道练习题里学习。','只拿 30 题模考验证卷比高低：关键词方案对 25 题，图表方案对 28 题，敲定图表方案。','方案彻底定型后，才拆封 30 题封存终考卷一次性验收，图表方案答对 29 题（96.7%）。','若考完又偷看终考错题回去改方案，测试集就泄题失效了，必须另出新卷独立重考。'],
(i,p)=>{
const {split,counts,results,final}=diagramSamples.irisStudy,t=i+p,colors=[C.blue,C.green,C.amber];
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
const X2=sum(x=>x*x),X4=sum(x=>x**4),Y=sum((x,y)=>y);
const a=(n*sum((x,y)=>x*x*y)-X2*Y)/(n*X4-X2**2);
const b=sum((x,y)=>x*y)/X2,c=(Y-a*X2)/n;
const fit=x=>a*(x-5)**2+b*(x-5)+c,zig=x=>mix(ys[Math.floor(x)],ys[Math.ceil(x)],x%1);
const tests=[.25,2.25,4.5,7.25,9.25],newY=tests.map(x=>330-factor*baseline(x));
const errs=fn=>newY.map((y,i)=>Math.abs(fn(tests[i])-y)/factor);
const error=fn=>Math.round(10*errs(fn).reduce((s,v)=>s+v,0)/tests.length)/10;
return {ys,factor,baseline,constant:Y/n,fit,zig,tests,newY,errs,error}
}
onceField(diagramSamples,'curves',curveExperiment);
film('fit','欠拟合与过拟合 · 死背旧点噪点会让新点预测变差',
['带噪旧点','画水平线','平滑曲线','逐点折线','量新点误差','对比平均差'],
['沿拱形曲线取 11 个训练点并交替上下偏 10 模拟测量波动，交给程序拟合。','水平线只取平均高度，连先升后降大趋势都没抓住，这就是欠拟合。','平滑曲线没有硬穿每个旧点，但稳稳抓住了先升后降的真实变化趋势。','逐点折线硬穿过全部 11 个旧点，旧点零误差却把随机波动全背了下来。','沿原曲线另取 5 个无波动新点，竖线长度就是每条预测线到新点的真实误差。','只看 5 个新点：平滑曲线平均差 1.7，死背旧点的折线差 4.1，新点差得更少才更好。'],
(i,p)=>{
const {ys,constant,fit,zig,tests,newY,error,baseline,factor}=diagramSamples.curves;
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
const cutP=seg(p,.14,.62);
const demoChunks=['今天','天气','真','不错'],dColors=[C.cyan,C.blue,C.amber,C.green];
if(!compact){
h+=tx(600,38,'1. 大模型先把句子切成一个个词元小积木，再逐块猜下一块',21,C.ink,660);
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

/* R. A. Fisher. Iris [Dataset]. UCI, DOI 10.24432/C56C76. CC BY 4.0. Units changed to mm, classes 0-2. */
const irisMM=[[51,35,14,2,0],[49,30,14,2,0],[47,32,13,2,0],[46,31,15,2,0],[50,36,14,2,0],[54,39,17,4,0],[46,34,14,3,0],[50,34,15,2,0],[44,29,14,2,0],[49,31,15,1,0],[54,37,15,2,0],[48,34,16,2,0],[48,30,14,1,0],[43,30,11,1,0],[58,40,12,2,0],[57,44,15,4,0],[54,39,13,4,0],[51,35,14,3,0],[57,38,17,3,0],[51,38,15,3,0],[54,34,17,2,0],[51,37,15,4,0],[46,36,10,2,0],[51,33,17,5,0],[48,34,19,2,0],[50,30,16,2,0],[50,34,16,4,0],[52,35,15,2,0],[52,34,14,2,0],[47,32,16,2,0],[48,31,16,2,0],[54,34,15,4,0],[52,41,15,1,0],[55,42,14,2,0],[49,31,15,2,0],[50,32,12,2,0],[55,35,13,2,0],[49,36,14,1,0],[44,30,13,2,0],[51,34,15,2,0],[50,35,13,3,0],[45,23,13,3,0],[44,32,13,2,0],[50,35,16,6,0],[51,38,19,4,0],[48,30,14,3,0],[51,38,16,2,0],[46,32,14,2,0],[53,37,15,2,0],[50,33,14,2,0],[70,32,47,14,1],[64,32,45,15,1],[69,31,49,15,1],[55,23,40,13,1],[65,28,46,15,1],[57,28,45,13,1],[63,33,47,16,1],[49,24,33,10,1],[66,29,46,13,1],[52,27,39,14,1],[50,20,35,10,1],[59,30,42,15,1],[60,22,40,10,1],[61,29,47,14,1],[56,29,36,13,1],[67,31,44,14,1],[56,30,45,15,1],[58,27,41,10,1],[62,22,45,15,1],[56,25,39,11,1],[59,32,48,18,1],[61,28,40,13,1],[63,25,49,15,1],[61,28,47,12,1],[64,29,43,13,1],[66,30,44,14,1],[68,28,48,14,1],[67,30,50,17,1],[60,29,45,15,1],[57,26,35,10,1],[55,24,38,11,1],[55,24,37,10,1],[58,27,39,12,1],[60,27,51,16,1],[54,30,45,15,1],[60,34,45,16,1],[67,31,47,15,1],[63,23,44,13,1],[56,30,41,13,1],[55,25,40,13,1],[55,26,44,12,1],[61,30,46,14,1],[58,26,40,12,1],[50,23,33,10,1],[56,27,42,13,1],[57,30,42,12,1],[57,29,42,13,1],[62,29,43,13,1],[51,25,30,11,1],[57,28,41,13,1],[63,33,60,25,2],[58,27,51,19,2],[71,30,59,21,2],[63,29,56,18,2],[65,30,58,22,2],[76,30,66,21,2],[49,25,45,17,2],[73,29,63,18,2],[67,25,58,18,2],[72,36,61,25,2],[65,32,51,20,2],[64,27,53,19,2],[68,30,55,21,2],[57,25,50,20,2],[58,28,51,24,2],[64,32,53,23,2],[65,30,55,18,2],[77,38,67,22,2],[77,26,69,23,2],[60,22,50,15,2],[69,32,57,23,2],[56,28,49,20,2],[77,28,67,20,2],[63,27,49,18,2],[67,33,57,21,2],[72,32,60,18,2],[62,28,48,18,2],[61,30,49,18,2],[64,28,56,21,2],[72,30,58,16,2],[74,28,61,19,2],[79,38,64,20,2],[64,28,56,22,2],[63,28,51,15,2],[61,26,56,14,2],[77,30,61,23,2],[63,34,56,24,2],[64,31,55,18,2],[60,30,48,18,2],[69,31,54,21,2],[67,31,56,24,2],[69,31,51,23,2],[58,27,51,19,2],[68,32,59,23,2],[67,33,57,25,2],[67,30,52,23,2],[63,25,50,19,2],[65,30,52,20,2],[62,34,54,23,2],[59,30,51,18,2]];
onceField(diagramSamples,'irisStudy',irisEvaluation);
/* Teaching models with explicit assumptions and repeatable calculations. */
const writing=[
[2,'01111100/11000110/00000010/00000110/00001100/00011000/00110000/01100000/11000000/11111110'],
[2,'00111110/01100010/00000010/00000110/00001100/00011000/00010000/01100000/11000000/11111111'],
[2,'00111100/01100110/00000011/00000011/00000110/00001100/00011000/00100000/01100000/01111110'],
[3,'01111100/11000110/00000010/00000110/00111100/00000110/00000010/00000110/00011100/00111000'],
[3,'01111110/10000011/00000010/00000110/00111100/00000110/00000011/00000110/00111100/00111000'],
[3,'00111100/01000110/00000011/00000010/00011100/00000110/00000011/00000110/00001100/01111000'],
[2,'00111110/01100011/00000011/00000110/00011100/00111000/01100000/11000000/11000100/11111111'],
[3,'01111110/01000011/00000011/00000110/00011100/00000110/00000010/00000010/00001100/01111000']
].map(([truth,rows])=>{
const px=rows.split('/');
const n=j=>px.slice(6,9).reduce((a,r)=>a+[...r.slice(j*4,j*4+4)].filter(b=>b==='1').length,0);
return {truth,px,left:n(0),right:n(1),x:[n(0)/6,n(1)/6,1],y:truth===2?1:0}
});
const logistic=t=>1/(1+Math.exp(-t));
const predictWriting=(w,a)=>logistic(a.x.reduce((n,x,k)=>n+x*w[k],0));
function learnWriting(){
const batch=writing.slice(0,6),stages=[];
let w=[-.44,.34,-.14];
for(let step=0;step<=10;step++){
let probs=writing.map(a=>predictWriting(w,a));
let loss=batch.reduce((s,a,i)=>s-Math.log(a.y?probs[i]:1-probs[i]),0)/batch.length;
stages.push({w,probs,loss});
w=w.map((v,k)=>v+.82/batch.length*batch.reduce((sum,a,j)=>sum+(a.y-probs[j])*a.x[k],0))
}
return stages
}
let writingLessons;
function getWritingLessons(){return writingLessons||(writingLessons=learnWriting())}
/* 监督学习：果园熟芒果 vs 青芒果分拣纠偏动画（彻底告别像素 2 和 3） */
function mangoIcon(cx,cy,r,ripe,glow=0){
const c1=ripe?'#FBBF24':'#34D399',c2=ripe?'#F59E0B':'#087A6A',hi=ripe?'#FEF08A':'#A7F3D0';
let g='';
if(glow>0)g+=circ(cx,cy,r*1.55,c1,.16*glow);
g+=put(
path('M2 -28 Q14 -38 22 -30 Q12 -24 3 -25','#22C55E',3.2)+
shape('M-2 -26 C22 -26 30 -2 22 18 C14 32 -14 30 -22 14 C-30 -4 -18 -26 -2 -26Z',c1,c2,2.2)+
shape('M-10 -14 C-4 -18 6 -14 8 -4 C2 -8 -6 -6 -10 -14Z',hi,'none',0,.72),
cx,cy,r/28
);
return g
}
const mangoSamples=[
{ripe:1,y:.92,s:.88,name:'熟 #1'},{ripe:1,y:.84,s:.82,name:'熟 #2'},{ripe:1,y:.78,s:.90,name:'熟 #3'},
{ripe:0,y:.18,s:.22,name:'青 #4'},{ripe:0,y:.24,s:.15,name:'青 #5'},{ripe:0,y:.14,s:.28,name:'青 #6'},
{ripe:1,y:.86,s:.80,name:'新熟果'}
];
function studyNumbers(i,p,compact=false){
const W=compact?700:1200,mx=W/2;
const tStep=i===3?seg(p,.05,.90):i>=4?1:0;
const wY=i<2?-.45:i===2?mix(-.45,-.12,seg(p,.5,.95)):mix(-.12,.78,tStep);
const wS=i<2?.25:i===2?mix(.25,.35,seg(p,.5,.95)):mix(.35,.62,tStep);
const sample=mangoSamples[i===5?6:0];
const scorePct=Math.round(clamp((.48+wY*(sample.y-.45)+wS*(sample.s-.45))*100,12,96));
const guessRipe=scorePct>=50;
const round=i<2?0:i===2?1:i===3?Math.round(1+9*tStep):10;
const barW=compact?190:310;
let h='';

if(i===0){
h+=tx(mx,38,'1. 人工给 6 颗芒果样本贴好标准答案（标签）',compact?20:23,C.ink,660);
const cols=compact?3:6;
mangoSamples.slice(0,6).forEach((m,k)=>{
const gx=compact?(145+(k%3)*205):(135+k*186);
const gy=compact?(134+Math.floor(k/3)*152):188;
const a=seg(p,k*.06,.30+k*.06);
const col=m.ripe?C.amber:C.green;
h+=fade(box(gx-74,gy-78,148,162,C.card,16,col,1.8)+mangoIcon(gx,gy-16,32,m.ripe,a)+
box(gx-52,gy+34,104,32,col,16,'none',0,.18)+tx(gx,gy+56,m.ripe?'标签：熟':'标签：青',17,col,700),a);
});
return h
}

const lx=compact?150:226,ly=compact?174:198;
const rx=compact?468:814;
const cardTitle=i===5?'陌生新芒果（未练过）':i===4?'重测熟芒果 #1':i===3?'10 轮反复核对纠偏':'熟芒果样本 #1';
h+=tx(lx,40,cardTitle,compact?19:22,i===5?C.green:C.ink,660);
h+=box(lx-126,64,252,296,C.card,18,i===5?C.green:C.amber,1.8);
h+=mangoIcon(lx,158,52,sample.ripe,1);
h+=box(lx-66,226,132,32,C.amber,16,'none',0,.18)+tx(lx,248,i===5?'真实：熟芒果':'标签：熟芒果',16.5,C.amber,700);
h+=tx(lx-104,288,'表皮黄度',15,C.sub,560,'start')+meter(lx-28,277,118,sample.y,C.amber,10)+
tx(lx-104,322,'按压软度',15,C.sub,560,'start')+meter(lx-28,311,118,sample.s,C.cyan,10);

if(!compact){
const flow=i===1||i===5?seg(p,.05,.45):1;
h+=channelPath([[358,198],[518,198]],C.cyan,flow,2.6);
if(i===2){
const backP=seg(p,.42,.92);
h+=channelPath([[760,322],[520,322],[360,260]],'#F87171',backP,2.8)+
fade(tx(560,348,'误差回传 → 推高黄度与软度权重',16.5,'#FCA5A5',650),backP);
}
}

h+=box(rx-(compact?208:284),64,compact?416:568,296,C.card,18,C.grid,1.5);
h+=tx(rx,98,i===3?'第 '+round+' / 10 轮纠偏 · 滑块自动调准':i===1?'未训练初始权重（设反了）':i===2?'对照标签发现猜错 → 回传调权':i===4?'练完重测：得分跨过 50% 线':'新果复验：稳稳认出熟芒果',compact?17.5:20,C.ink,650);

const sx0=rx-(compact?156:220),sw=compact?256:360;
[['黄度权重',wY,138,C.amber],['软度权重',wS,184,C.cyan]].forEach(([nm,val,yy,col])=>{
const norm=clamp((val+1)/2,0,1),px=sx0+norm*sw;
h+=tx(sx0-12,yy+6,nm,15.5,C.sub,580,'end')+
box(sx0,yy-4,sw,8,C.track,4)+ln(sx0+sw/2,yy-10,sx0+sw/2,yy+10,C.grid,1.5)+
box(val>=0?sx0+sw/2:px,yy-4,Math.abs(px-(sx0+sw/2)),8,val>=0?C.green:'#F87171',4)+
circ(px,yy,9,val>=0?C.green:'#F87171',1,'#FFF',2)+
tx(sx0+sw+14,yy+6,(val>=0?'+':'−')+Math.abs(val).toFixed(2),16,val>=0?C.green:'#FCA5A5',680,'start');
});

const gy=246,gx=rx-barW/2;
h+=tx(rx,gy-16,'熟芒果得分：'+scorePct+'%（过 50% 判熟）',17,guessRipe?C.green:'#FCA5A5',660);
h+=beamGauge(gx,gy+12,barW,scorePct/100,guessRipe?C.green:'#F87171',16)+ln(gx+barW/2,gy-2,gx+barW/2,gy+26,'#FFF',1.8,.8);

const vCol=guessRipe?C.green:'#EF4444';
const vTxt=guessRipe?'判断：熟芒果 ✓ 认对了':'判断：青芒果 × 猜错了';
h+=box(rx-156,288,312,48,guessRipe?'rgba(16,185,129,.18)':'rgba(239,68,68,.18)',24,vCol,2)+
tx(rx,319,vTxt,21,guessRipe?'#6EE7B7':'#FCA5A5',700);
return h
}
film('supervised','监督学习 · 对照标准答案回传纠偏，调准线索权重',
['贴好标签','初始盲猜','回传纠错','十轮调准','重测原果','新果复验'],
['先给 6 颗熟芒果与青芒果贴上人工核对标签。','初始权重设反，熟芒果被误猜成青芒果。','对照标签算出偏差，误差信号回传推动权重滑块上移。','十轮练习后黄度与软度权重滑块全部调准，得分跃过 50% 线。','重测同一颗熟芒果，得分升至高分成功改判熟芒果。','换一颗从未见过的陌生新芒果测试，照样稳稳认对。'],
(i,p)=>studyNumbers(i,p),0,5.0)

/* 神经网络与深度学习：真实猫脸分层视觉拆解（像素 → 边缘 → 部件 → 负权归零 → 认猫） */
function networkCatFrame(i,p,compact=false){
const W=compact?700:1200;
const xs=compact?[92,238,390,528,632]:[134,370,618,864,1076];
const actP=seg(p,.06,.86);
let h='';
const heads=['1. 猫脸像素','2. 浅层找线条','3. 中层拼部件','4. 汇总与归零','5. 最终判断'];
heads.forEach((t,k)=>{
const hot=k<=i;
h+=tx(xs[k],34,t,compact?14.5:17,hot?(k===i?C.cyan:C.ink):C.sub,k===i?700:580);
});

const catS=compact?116:172,catX=xs[0]-catS/2,catY=196-catS/2;
const catSrc=typeof assetUrl==='function'?assetUrl('ch3_01_cat_face'):'';
h+=box(catX-6,catY-6,catS+12,catS+12,C.card,16,i===0?C.cyan:C.grid,i===0?2.2:1.4);
if(catSrc){
h+='<clipPath id="nnCatClip"><rect x="'+catX+'" y="'+catY+'" width="'+catS+'" height="'+catS+'" rx="12"/></clipPath>'+
'<image href="'+catSrc+'" x="'+catX+'" y="'+catY+'" width="'+catS+'" height="'+catS+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#nnCatClip)"/>';
}
for(let g=1;g<4;g++){
h+=ln(catX+catS*g/4,catY,catX+catS*g/4,catY+catS,'#38BDF8',.9,i===0?.55:.22)+
ln(catX,catY+catS*g/4,catX+catS,catY+catS*g/4,'#38BDF8',.9,i===0?.55:.22);
}
if(i===0){
const sy=catY+actP*(catS-12);
h+=box(catX,sy,catS,12,'#38BDF8',3,'none',0,.35)+ln(catX,sy+6,catX+catS,sy+6,'#FEF08A',2.4);
}
h+=tx(xs[0],catY+catS+26,'明暗像素阵列',compact?13.5:15.5,C.sub,560);

const eYs=[88,164,240,316];
const edgeShapes=[
'M-14 10 L0 -12 L14 10', // pointed ear angle
'M-15 0 A15 11 0 1 1 15 0 A15 11 0 1 1 -15 0', // eye oval
'M-18 -6 L16 -2 M-18 5 L16 3', // whiskers
'M-12 -10 L12 10 M12 -10 L-12 10' // background noise
];
const edgeLabels=['尖角线','圆弧线','细横线','杂音点'];
eYs.forEach((ey,k)=>{
const lit=i>=1,on=lit&&(i>1||actP>k*.18);
const col=k===3?'#F87171':C.cyan;
if(lit){
const pr=i===1?seg(p,k*.1,.45+k*.1):1;
h+=channelPath([[catX+catS+8,catY+catS*(.2+k*.2)],[xs[1]-32,ey]],col,pr,k===3?1.4:2.4);
}
h+=box(xs[1]-28,ey-20,56,40,C.card,10,on?col:C.grid,on?2:1.2)+
put(path(edgeShapes[k],on?col:C.sub,2.4),xs[1],ey)+
(compact?'':tx(xs[1],ey+35,edgeLabels[k],13.5,on?col:C.sub,580));
});

const pYs=[110,196,282];
const partNames=['尖耳朵','圆眼睛','长胡须'];
pYs.forEach((py,k)=>{
const lit=i>=2,on=lit&&(i>2||actP>k*.2);
const col=C.green;
if(lit){
const pr=i===2?seg(p,k*.12,.5+k*.12):1;
h+=channelPath([[xs[1]+30,eYs[k]],[xs[2]-58,py]],col,pr,3.4);
if(k<2)h+=channelPath([[xs[1]+30,eYs[k+1]],[xs[2]-58,py]],C.blue,pr,1.5);
}
h+=box(xs[2]-54,py-26,108,52,on?C.tint:C.card,12,on?col:C.grid,on?2.1:1.2)+
tx(xs[2],py+7,partNames[k],compact?15:18.5,on?col:C.sub,680);
});

const gYs=[134,262];
if(i>=3){
const pr=i===3?actP:1;
pYs.forEach((py)=>h+=channelPath([[xs[2]+56,py],[xs[3]-68,gYs[0]]],C.green,pr,3.4));
h+=channelPath([[xs[1]+30,eYs[3]],[xs[2],342],[xs[3]-68,gYs[1]]],'#F87171',pr,2.2);
}
const passOn=i>=3&&(i>3||actP>.45);
h+=box(xs[3]-66,gYs[0]-36,132,72,passOn?'rgba(16,185,129,.16)':C.card,14,passOn?C.green:C.grid,passOn?2.2:1.2)+
tx(xs[3],gYs[0]-6,'加权汇总 > 0',compact?13.5:15.5,passOn?C.green:C.sub,660)+
tx(xs[3],gYs[0]+22,passOn?'正分放行 →':'等待信号',compact?14:16.5,passOn?'#6EE7B7':C.sub,680);
const blkOn=i>=3&&(i>3||actP>.55);
h+=box(xs[3]-66,gYs[1]-36,132,72,blkOn?'rgba(239,68,68,.16)':C.card,14,blkOn?'#F87171':C.grid,blkOn?2.2:1.2)+
tx(xs[3],gYs[1]-6,'加权汇总 < 0',compact?13.5:15.5,blkOn?'#FCA5A5':C.sub,660)+
tx(xs[3],gYs[1]+22,blkOn?'激活归 0 ✕':'等待信号',compact?14:16.5,blkOn?'#F87171':C.sub,700);

const outOn=i>=4,outP=i===4?actP:0;
if(outOn){
h+=channelPath([[xs[3]+68,gYs[0]],[xs[4]-74,140]],C.green,outP,4);
h+=ln(xs[3]+68,gYs[1],xs[4]-74,230,'#475569',1.4,.35,'4 4');
}
const res=[['猫',.96,C.green,126],['狗',.03,C.sub,204],['鸟',.01,C.sub,272]];
res.forEach(([nm,val,col,ry],k)=>{
const shown=outOn?val*outP:0;
const bw=compact?92:136,bx=xs[4]-bw/2;
h+=box(bx-8,ry-28,bw+16,58,k===0&&outOn&&outP>.5?'rgba(16,185,129,.18)':C.card,12,k===0&&outOn?C.green:C.grid,k===0&&outOn?2.2:1.2);
h+=tx(bx+4,ry-4,nm,compact?16:19,k===0&&outOn?C.green:C.ink,700,'start')+
tx(bx+bw-4,ry-4,Math.round(shown*100)+'%',compact?15:18,k===0&&outOn?C.green:C.sub,700,'end')+
meter(bx+4,ry+10,bw-8,shown,col,9);
});
if(outOn&&outP>.75&&!compact){
h+=box(406,356,388,34,'rgba(16,185,129,.16)',17,C.green,1.5)+
tx(600,379,'深层网络：像素 → 线条 → 部件 → 高分认出猫 ✓',16,'#6EE7B7',660);
}
return h
}
film('network','神经网络 · 从像素到线条再到部件，层层拼出整体规律',
['像素进场','浅层找线','中层拼部件','汇总后归零','层层认出猫'],
['真实猫脸照片先转成明暗像素阵列进入网络第一层。','浅层单元分工找出画面里的尖角、圆弧和细横线条。','中层沿着高权重粗连线把零碎线条拼成尖耳朵、圆眼睛和胡须。','各路线索加权汇总并加偏置后，总分为正放行、总分为负被激活函数归零拦下。','多层汇总后输出层给猫打出 96% 最高分，准确认出画面。'],
(i,p)=>networkCatFrame(i,p),0,5.0)
const treeItems=Array.from({length:8},(_,j)=>({round:j>=4,spot:[0,1,4,5].includes(j),answer:j<4?0:j<6?1:2}));
function treePartition(name,items=treeItems){
const halves=[items.filter(x=>!x[name]),items.filter(x=>x[name])];
const impurity=rows=>rows.length?1-[0,1,2].reduce((s,m)=>s+(rows.filter(d=>d.answer===m).length/rows.length)**2,0):0;
return {halves,gini:halves.reduce((s,half)=>s+half.length/items.length*impurity(half),0)}
}
function symbolTile(x,y,id,r=25,tint,show=true){
const s=typeof id==='number'?treeItems[id]:id;
const c=tint||[C.blue,C.green,C.purple][s.answer];
return (s.round?circ(x,y,r,C.card,1,c,Math.max(2,r*.1)):box(x-r,y-r,r*2,r*2,C.card,r*.18,c,Math.max(2,r*.1)))+
(s.spot?circ(x,y,r*.36,c,.98):'')+(show?tx(x,y+r+25,'甲乙丙'[s.answer],19,c,600):'')
}
function leafChip(x,y,w,t,c,on=true){
return box(x-w/2,y-25,w,50,on?C.tint:C.card,25,c,1.5,on?1:.53)+tx(x,y+8,t,23,on?c:C.sub,610)
}
function learnSymbols(items,available=['round','spot']){
const counts=[0,1,2].map(value=>items.filter(t=>t.answer===value).length);
const common=counts.indexOf(Math.max(...counts));
if(!available.length||counts[common]===items.length)return {label:common};
const options=available.map(name=>({name,...treePartition(name,items)}))
.filter(test=>test.halves.every(rows=>rows.length)).sort((a,b)=>a.gini-b.gini);
if(!options.length)return {label:common};
const {name,halves}=options[0];
return {test:name,branches:halves.map(rows=>learnSymbols(rows,available.filter(x=>x!==name)))}
}
const trainedTree=learnSymbols(treeItems);
function classifySymbol({round,spot},root=trainedTree){
const input={round,spot};let node=root;
while(node.test)node=node.branches[Number(input[node.test])];
return node.label
}
const unseenSymbols=[{round:true,spot:true,answer:1},{round:true,spot:false,answer:2}];
function checkSymbol(item,tree=trainedTree){
const prediction=classifySymbol({round:item.round,spot:item.spot},tree);
return {prediction,truth:item.answer,correct:prediction===item.answer}
}
function symbolResult(r){
return '预测　'+'甲乙丙'[r.prediction]+(r.correct?'  ✓':'  ×')
}
film('tree','决策树 · 用层层分叉条件快速区分不同类别',
['八个样本','比较首问','第二层分叉','沿分支走','核对结论','换输入测试'],
['八张图形样本按颜色分为甲、乙、丙三类，模型只能用外框形状和中心点判断。','先按外框分，四个方框全归甲类；先按中心点分，两组仍混杂两类，故先看外框。','方框已直接判为甲；剩下的圆形再按中心有无圆点分叉，即可分开乙和丙。','输入一张带中心点的圆形新图：先沿外框是圆形走是，再沿中心有点走有。','末端判为乙且与答案相符；因图案与训练样式一致，陌生图案仍须另测。','换成没有中心点的圆形图：第二层改走无分支，末端预测随之变为丙。'],
(i,p)=>{
const colors=[C.blue,C.green,C.purple];
let h='';
if(i<2){
h+=label(307,i?'先按外框形状分':'八个样本（颜色标类别）')+label(899,i?'先按中心有无点分':'两条可用线索')+ln(600,87,600,357,C.grid,1.6);
for(let j=0;j<8;j++){
let a=treeItems[j];h+=symbolTile(124+j%4*120,132+Math.floor(j/4)*125,j,26);
if(i===1){
const k=[0,1,4,5,2,3,6,7][j];
h+=fade(symbolTile(720+(k%4)*117,132+Math.floor(k/4)*125,j,26),seg(p,.02+j*.02,.31+j*.02))
}
}
if(!i)h+=symbolTile(805,157,2,38,C.cyan,false)+symbolTile(995,157,4,38,C.cyan,false)+tx(805,254,'外框形状',24,C.ink,600)+tx(995,254,'中心点',24,C.ink,600)+tx(900,346,'比较哪条线索分得最净',24,C.cyan,600);
else h+=tx(304,354,'方框组全是甲（更纯净）',23,C.green,610)+tx(902,354,'两组都仍混杂不同类别',23,C.amber,610);
return h
}
const item=unseenSymbols[i===5?1:0],v=checkSymbol(item);
const t=i+p,yes=item.spot,hit=v.prediction,color=colors[hit],confirmed=i===4?p>.43:i===5&&p>.77;
h+=label(185,i===2?'圆形还分两类':'待判断的图')+label(743,i===2?'先分外框，再分中心点':'只走符合条件的一条路径');
if(i===2)h+=symbolTile(108,197,4,42,C.green,true)+symbolTile(253,197,6,42,C.purple,true);
else h+=symbolTile(185,198,item,69,confirmed?colors[v.truth]:C.cyan,false)+ln(172,288,198,288,C.sub,2);
if(i===2)h+=tx(183,327,'按有无圆点继续分',22,C.sub);else h+=tx(183,331,confirmed?'实际类别　'+'甲乙丙'[v.truth]:i===4?'对照答案':'先看外框',24,confirmed?colors[v.truth]:C.sub,600);
h+=ln(341,89,341,359,C.grid);
const a=i<3?0:i===5?1:seg(t,3,3.33),b=i===5?seg(p,.24,.71):seg(t,3.35,3.77);
h+=path('M744 133V157H510V194',C.grid,2.5)+path('M744 133V157H932V194',C.grid,2.5)
+path('M932 244V269H781V304M932 269H1080V304',C.grid,2.5);
h+=channelPath([[744,133],[744,157],[932,157],[932,193]],C.cyan,a,3.3)+channelPath([[932,244],[932,269],[yes?781:1080,269],[yes?781:1080,304]],color,b,3.3);
h+=leafChip(744,108,241,'外框为圆形',C.cyan)+leafChip(510,219,126,'甲',C.blue,i===2)+leafChip(932,219,217,'中心有圆点',C.cyan,a>.64||i===2)
+leafChip(781,329,124,'乙',C.green,i===2||yes&&b>.74)+leafChip(1080,329,124,'丙',C.purple,i===2||!yes&&b>.74);
[[575,146,'否'],[862,146,'是'],[837,295,'有'],[1029,295,'无']].forEach(([x,y,s])=>h+=tx(x,y,s,19,C.sub,540));
if(confirmed&&b>.8)h+=tx(525,333,symbolResult(v),24,v.correct?color:C.amber,620);
return h
},3.9)

/* A conceptual diagram. Noise is drawn from a fixed sequence so its variation
across scales can be compared. No trained image generator is bundled. */
/* A schematic animation, not a diffusion inference. The training view
and generated view have distinct horizons, suns and noise seeds. */
const atlasLandCache=new Map();
function hillScene(training,variant,role=0){
const key='s'+(+training)+variant+role;
if(atlasLandCache.has(key))return atlasLandCache.get(key);
const sx=training?82:162,sy=training?84:93,rngSky=rng(training?4708:390);
const colors=training?['#21336e','#724fa8','#f38480','#ffe4bb']:['#11285a','#5066b2','#f08f76','#ffebb4'];
let g='<defs><linearGradient id="sky'+key+'" x1="0" x2="0" y1="0" y2="1">'+colors.map((c,j)=>'<stop offset="'+[0,.45,.79,1][j]+'" stop-color="'+c+'"/>').join('')+'</linearGradient><radialGradient id="sun'+key+'"><stop stop-color="#fff2a9"/><stop offset=".38" stop-color="#ffc07f" stop-opacity=".85"/><stop offset="1" stop-color="#ff9359" stop-opacity="0"/></radialGradient></defs>';
g+=box(0,0,256,139,'url(#sky'+key+')',0);
const detail=variant===0?0:variant===1?.4:1;
g+=circ(sx,sy,81,'url(#sun'+key+')',.9)+circ(sx,sy,23,'#fff3bc',.97);
if(detail)for(let n=0;n<25;n++){
const x=9+215*rngSky(),y=13+rngSky()*85;
g+=ln(x,y,Math.min(252,x+5+Math.pow(rngSky(),2)*61),y-.1,'#fff5d8',.4+rngSky()*.85,detail*(.08+.22*rngSky()))
}
const tones=['#b57596','#815b8b','#4a4d87','#233f74','#102d58','#081937'];
for(let j=0;j<6;j++){
let ridge='';
const count=variant===2?96:48;
const dither=rng((training?58:53)+j*1207);
for(let n=0;n<=count;n++){
const u=n/count,x=256*u,a=Math.abs(u-sx/256);
const main=training?116+j*18-45*Math.abs(u-.18)+10*Math.sin(u*7.4):132+j*18-60*a;
const coarse=12*Math.sin(u*7.1+(training?4:2)+j*2.4)+7*Math.sin(u*17+j*1.6)+4*Math.sin(41*u+j*2.2);
const extra=detail*(2.2*Math.sin(73*u+j)+2.1*(dither()-.5));
ridge+=(n?'L':'M')+r2(x)+' '+r2(main+coarse+extra)
}
g+=shape(ridge+'V256H0Z',tones[j]);
if(detail)g+=path(ridge,j>2?'#80d2f4':'#ffe38b',.9,detail*(.47-j*.055))
}
const mirror=sx+(training?-22:18);
g+=shape('M0 197L256 196V256H0Z','#193563');
if(detail){
const skyR=rng(5869);
for(let j=0;j<39;j++){
const y=197+skyR()*58,m=(y-197)/59,mid=mix(sx,mirror,m),len=3.5+35*skyR()*(m+.33),x=mid-len/2+(skyR()-.5)*26;
g+=ln(x,y,x+len,y,j%3===1?'#ffefac':'#fc9677',.7+skyR()*.7,(1-m*.72)*(.45+.38*skyR())*detail);
const u=8+225*skyR();g+=ln(u,y,Math.min(253,u+7+skyR()*29),y,'#81c3e7',.6,.27*detail)
}
}
g+=shape(training?'M0 184L78 218L45 221L145 243L166 256H0Z':'M0 176L113 213L58 217L126 239L87 242L156 256H0Z','#081731');
g+=shape(training?'M256 167L151 211L180 216L103 232L176 235L91 256H256Z':'M256 175L189 207L228 209L199 217L242 224L183 252L195 256H256Z','#0b1f3e');
atlasLandCache.set(key,g);return g
}
function snowField(training,estimate=false){
const key='noise_'+(+training)+(+estimate);
if(atlasLandCache.has(key))return atlasLandCache.get(key);
const rnd=rng(training?411:2968),error=rng(581);
const palette=['#182142','#253b5e','#425381','#4b6598','#6c80ab','#8ea4c7','#b4c8da','#e1dbc7','#eebda8','#d696a5','#755e9e'];
const bins=palette.map(()=>''),w=4;
for(let y=0;y<64;y++)for(let x=0;x<64;x++){
const jitter=estimate&&error()<.27?3:0;
const n=(Math.floor(rnd()*palette.length)+jitter)%palette.length;
bins[n]+='M'+r2(x*w)+' '+r2(y*w)+'h4v4h-4Z'
}
const g=box(0,0,256,256,'#475f87',0)+'<g shape-rendering="crispEdges">'+bins.map((d,j)=>shape(d,palette[j])).join('')+'</g>';
atlasLandCache.set(key,g);return g
}
function hills(k,training=false,role=0){
const tone=clamp(k/4),rough=seg(tone,.1,.67),sharp=seg(tone,.6,1);
let g='';
if(tone>.001){
if(rough<1)g+=hillScene(training,0,role);
if(rough>0&&sharp<1)g+=fade(hillScene(training,1,role),rough);
if(sharp>0)g+=fade(hillScene(training,2,role),sharp)
}
if(tone<1)g+=fade(snowField(training),1-seg(tone,0,1));
return g
}
let hillLayers=null;
function mountainLayers(){
if(hillLayers==null)hillLayers=[snowField(true),snowField(true,true),snowField(false),hillScene(true,2,7),hillScene(true,1,6),hillScene(true,0,6),hillScene(true,2,6),...[0,1,2].map(k=>hillScene(false,k,0))];
return hillLayers
}
/* 扩散模型：单行横向连续演进（真实山间日出实景照片 + 平滑雪花噪点层，彻底消灭画面跳变） */
function realNoiseCard(cx,cy,size,noiseAmt,seed,active,tag,sub,imgSrc){
const x=cx-size/2,y=cy-size/2;
let g=box(x-4,y-4,size+8,size+8,C.card,14,active?C.cyan:C.grid,active?2.4:1.3);
const cid='dfClip'+Math.round(cx)+'_'+seed;
g+='<clipPath id="'+cid+'"><rect x="'+r2(x)+'" y="'+r2(y)+'" width="'+size+'" height="'+size+'" rx="10"/></clipPath>';
g+='<g clip-path="url(#'+cid+')">';
if(imgSrc&&noiseAmt<0.99){
g+='<image href="'+imgSrc+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+size+'" height="'+size+'" preserveAspectRatio="xMidYMid slice" opacity="'+r2(1-noiseAmt*.92)+'"/>';
}else{
g+=box(x,y,size,size,'#2A3E63',0);
}
if(noiseAmt>0.02){
g+=put(snowField(seed%2===0,false),x,y,size/256,clamp(noiseAmt,0,1));
}
g+='</g>';
if(tag)g+=tx(cx,y+size+26,tag,17,active?C.cyan:C.ink,650);
if(sub)g+=tx(cx,y+size+48,sub,14,C.sub,540);
return g
}
film('diffuse','扩散模型 · 单行横向连续演进：先学猜噪，再从纯雪花一步步雕出新图',
['逐步加噪','学会猜噪','纯雪花起步','初现山影','雕出日出'],
['训练阶段：把真实日出图从左到右逐步撒入随机雪花噪点。','训练阶段：模型反复练习猜出每一步撒了多少雪花噪点。','画新图阶段：从最左一团全新纯雪花与文字山间的日出起步。','沿同一水平轨道向右连续擦去噪点，山影与晨光渐次浮现。','持续去噪到达最右端，雕出一幅清晰全新的山间日出画作。'],
(i,p)=>{
const imgSrc=typeof assetUrl==='function'?assetUrl('ch3_08_sunrise_mountain'):'';
const isTrain=i<=1;
const slots=[156,378,600,822,1044],cy=202,sz=176;
let h='';
h+=box(48,14,1104,40,C.card,20,isTrain?C.amber:C.green,1.4)+
box(54,19,210,30,isTrain?C.amber:C.green,15,'none',0,.2)+
tx(159,40,isTrain?'阶段一 · 训练学猜噪声':'阶段二 · 画新图去噪',15.5,isTrain?C.amber:C.green,700)+
tx(690,40,isTrain?'同一水平轴线：原图向右逐步撒雪花，让模型学会辨认噪点':'同一水平轴线：提示山间的日出引导，纯雪花向右逐步擦净成画',16,C.ink,580);

if(isTrain){
const levels=[0,.28,.55,.82,1];
const names=['真实日出图','轻度雪花','半糊画面','重度雪花','纯随机雪花'];
const reach=i===0?mix(1,4.8,seg(p,.05,.90)):5;
for(let k=0;k<5;k++){
const vis=clamp(reach-k,0,1);
if(k>0&&vis>0)h+=channelPath([[slots[k-1]+sz/2+6,cy],[slots[k]-sz/2-6,cy]],C.amber,vis,2.4);
if(vis>0){
const active=i===0?(Math.floor(reach)===k):(k===2||k===3);
h+=fade(realNoiseCard(slots[k],cy,sz,levels[k],k+1,active,names[k],Math.round(levels[k]*100)+'% 噪点',imgSrc),vis);
}
}
if(i===1){
const gP=seg(p,.15,.85);
h+=fade(box(492,356,436,36,'rgba(245,158,11,.18)',18,C.amber,1.6)+
tx(710,380,'模型盯着变糊的图猜出刚才撒了多少雪花 → 对照答案调准参数',15.5,C.amber,660),gP);
}
}else{
const levels=[1,.74,.45,.18,0];
const names=['全新纯雪花','色块初现','山影轮廓','晨光湖影','清晰日出新画'];
const curSlot=i===2?mix(.2,1.1,seg(p,.05,.85)):i===3?mix(1.1,3.3,seg(p,.05,.90)):mix(3.3,5,seg(p,.05,.85));
h+=box(54,68,204,30,'rgba(52,211,153,.16)',15,C.green,1.4)+tx(156,89,'提示：山间的日出',15,'#6EE7B7',700);
for(let k=0;k<5;k++){
const vis=clamp(curSlot-k+.4,0,1);
if(k>0&&vis>0)h+=channelPath([[slots[k-1]+sz/2+6,cy],[slots[k]-sz/2-6,cy]],C.green,vis,2.6);
if(vis>0){
const active=Math.min(4,Math.floor(curSlot))===k;
const noiseNow=k===Math.min(4,Math.floor(curSlot))?mix(levels[Math.max(0,k-1)],levels[k],clamp(curSlot-k+.4,0,1)):levels[k];
h+=fade(realNoiseCard(slots[k],cy,sz,noiseNow,k+10,active,names[k],'剩余 '+Math.round(levels[k]*100)+'% 噪点',imgSrc),vis);
}
}
if(i===4&&p>.55){
h+=box(406,356,388,36,'rgba(16,185,129,.18)',18,C.green,1.6)+
tx(600,380,'一路向右擦掉雪花噪点 → 雕出全新高清日出 ✓',16,'#6EE7B7',680);
}
}
return h
},0,5.0);
function moveWriting(digit,dx,dy,expand=false){
const height=10+(expand?Math.max(0,dy):0),width=8+(expand?Math.max(0,dx):0);
const px=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>digit.px[y-dy]?.[x-dx]||'0').join(''));
const n=j=>px.slice(6,9).reduce((s,row)=>s+[...row.slice(j*4,j*4+4)].filter(v=>v==='1').length,0);
const left=n(0),right=n(1),x=[left/6,right/6,1],p=predictWriting(getWritingLessons()[10].w,{x});
const guess=p>=.5?2:3,confidence=Math.max(p,1-p);
return {px,x,truth:digit.truth,left,right,dx,dy,score2:p,guess,confidence,ok:guess===digit.truth}
}
const actualFraction=xs=>xs.filter(x=>x.ok).length/xs.length;
const meanScore=xs=>xs.reduce((s,t)=>s+t.confidence,0)/xs.length;
let digitStats;
function digitCases(){
if(digitStats)return digitStats;
const shiftedDigits=writing.slice(6).flatMap(source=>Array.from({length:25},(_,k)=>moveWriting(source,k%5-2,Math.floor(k/5)-2)));
const sameBand=shiftedDigits.filter(s=>s.confidence>=.6&&s.confidence<.7);

const testScores=shiftedDigits.map(s=>s.guess===2?s.confidence:1-s.confidence);
const targets=shiftedDigits.map(s=>+(s.truth===2));
return digitStats={shiftedDigits,sameBand,testScores,targets}
}
function confusionCounts(t){
const c=[0,0,0,0];
digitCases().testScores.forEach((v,k)=>c[(digitCases().targets[k]?0:2)+(v>=t?0:1)]++);return c
}

/* Four-act visual-first speech recognition animation:
- True continuous oscillating acoustic sound-pressure waveform (NOT picket-fence bars)
- Vibrant multi-color thermal Mel spectrogram heatmap (deep indigo -> cyan -> emerald -> amber -> gold)
- Zero bottom subtitle bar and zero verbose paragraph walls; visual motion explains itself. */
const voiceLabel=i=>i===3?6:activeSignal;
function voiceLine(i){
const s=signals().examples[voiceLabel(i)];
const pct=Math.round(s.scores[s.win]*100);
const ok=s.guess===s.word;
return [
'说出 '+s.word+'，空气振动化作连续声波进入麦克风。',
'把连续声波切片展开，按低音到高音染成彩格声谱图。',
ok?'对齐比对三条声谱模板，'+s.guess+' 以 '+pct+'% 最高分胜出 ✓':'候选 '+s.guess+' 得分最高 '+pct+'%，但实际说的是 '+s.word+' ×',
'词表外新词早安三项都不满 85% 门槛，触发拒识提醒。'
][i]
}

function micGlyph(x,y,c,scale=1,pulse=0){
let g='';
if(pulse>0){
[1,2].forEach(k=>{
const r=28+k*14+pulse*10,op=Math.max(0,.42*(1-pulse*.55)/k);
g+=path('M'+(r*.72)+' '+(-r*.68)+'A'+r+' '+r+' 0 0 1 '+(r*.72)+' '+(r*.68),c,2.2,op);
});
}
g+=circ(0,0,28,c,.14)+box(-9,-19,18,27,C.card,9,c,2.3)+
path('M-16 -4A16 16 0 0 0 16 -4M0 12V22M-9 22H9',c,2.3)+
ln(-4,-10,4,-10,c,1.8)+ln(-4,-4,4,-4,c,1.8);
return put(g,x,y,scale)
}

function voiceTop(s,act){
const badge=act===3?'词表外测试：早安':'输入语音：'+s.word;
const tone=act===3?C.amber:C.cyan;
return '<g class="voicePosterTitle">'+
tx(56,36,['1. 声波采集','2. 拆解高低音热力声谱','3. 声谱对齐打分','4. 词表外拒识边界'][act],21,C.ink,650,'start')+
box(952,14,192,30,C.card,15,tone,1.3)+
tx(1048,35,badge,16.5,tone,660)+'</g>'
}

/* Vibrant multi-color thermal spectrogram heatmap (real 24-band data from signals.json) */
const spectrumCache=new WeakMap();
const thermalStops=['#0F1D3A','#133063','#174E8E','#0882A8','#16B5B0','#34D399','#FBBF24','#FB923C','#FEF08A'];
function listenGrid(s,x,y,w,h,ink=C.cyan){
const rows=s.track[0].length,cols=s.track.length;
let cache=spectrumCache.get(s);
if(!cache){cache=new Map();spectrumCache.set(s,cache)}
const id=[x,y,w,h,'heat'].join('/');
if(cache.has(id))return cache.get(id);
const buckets=Array.from({length:thermalStops.length},()=>[]);
const pitch=w/cols,height=h/rows;
const width=r2(pitch-Math.min(.75,.05*pitch)),tall=r2(height-Math.min(.55,.07*height));
for(let i=0;i<cols;i++){
const data=s.track[i];
for(let j=0;j<rows;j++){
const norm=Math.pow(data[j]/255,.78);
const bi=Math.min(thermalStops.length-1,Math.floor(norm*thermalStops.length));
buckets[bi].push('M'+r2(x+pitch*i)+' '+r2(y+height*(rows-1-j))+'h'+width+'v'+tall+'h-'+width+'Z')
}
}
const result='<g class="spectrum" data-columns="'+cols+'" data-rows="'+rows+'">'+
buckets.map((cells,j)=>!cells.length?'':'<path d="'+cells.join('')+'" fill="'+thermalStops[j]+'" opacity="'+(j===0?.35:.95)+'"/>').join('')+'</g>';
cache.set(id,result);return result
}

/* Genuine continuous oscillating acoustic air-pressure waveform (smooth oscilloscope ribbon + harmonic fill) */
function microform(s,x,y,w,h,ink=C.cyan,n=120,phase=0){
const steps=Math.max(48,Math.min(180,n));
let upper='',lower='',osc='',midOsc='';
const ptsTop=[],ptsBot=[];
for(let j=0;j<=steps;j++){
const u=j/steps;
const idx=Math.min(s.peaks.length-1,Math.floor(u*(s.peaks.length-1)));
const nextIdx=Math.min(s.peaks.length-1,idx+1);
const frac=u*(s.peaks.length-1)-idx;
const amp=mix(s.peaks[idx],s.peaks[nextIdx],frac)/255;
const env=Math.pow(amp,.74)*h;
const px=r2(x+u*w);
const carrier=Math.sin(u*Math.PI*34+phase)*.68+Math.sin(u*Math.PI*71+phase*1.7)*.24+Math.sin(u*Math.PI*19-phase*.6)*.18;
const py=r2(y+carrier*env);
const py2=r2(y+(Math.sin(u*Math.PI*22+phase*.8)*.55)*env);
ptsTop.push([px,r2(y-env*.88)]);
ptsBot.unshift([px,r2(y+env*.88)]);
osc+=(j?'L':'M')+px+' '+py;
midOsc+=(j?'L':'M')+px+' '+py2;
}
const envPath='M'+ptsTop.map(p=>p.join(' ')).join('L')+'L'+ptsBot.map(p=>p.join(' ')).join('L')+'Z';
return shape(envPath,ink,'none',0,.14)+
path(midOsc,C.blue,1.6,.42)+
path(osc,ink,6.5,.15)+
path(osc,ink,2.1,.96)
}

function voiceCompareAct(s,p,isOov,mobile){
const guessed=s.guess===s.word;
let content='';
if(!mobile){
content+=box(54,62,472,306,C.card,16,isOov?C.amber:C.cyan,1.7);
content+=micGlyph(104,110,isOov?C.amber:C.cyan,.74,p);
content+=tx(148,104,isOov?'词表外新词':'当前声谱热力图',17,C.sub,560,'start');
content+=tx(148,136,s.word,28,isOov?C.amber:C.cyan,700,'start');
content+=tx(76,184,'高',14,C.sub,560,'start')+tx(76,304,'低',14,C.sub,560,'start');
content+=box(102,166,400,152,'#0A1324',10,C.grid,1.1)+listenGrid(s,108,172,388,140,C.cyan);
const swX=108+seg(p,.08,.65)*384;
if(p<.75)content+=ln(swX,170,swX,314,'#FEF08A',2.2,.85);
content+=tx(302,348,'按低音到高音热力纹理逐列比对',15.5,C.sub,550);
[108,214,320].forEach((ty,k)=>{
const pr=seg(p,.06+k*.08,.36+k*.08);
const active=k===s.win&&p>.55;
const col=active?(isOov?C.amber:(guessed?C.green:C.amber)):C.blue;
content+=path('M528 214 C554 214 558 '+ty+' 584 '+ty,col,active?3:1.7,active?.95:.35*pr);
});
}else{
content+=tx(280,32,isOov?'新词：早安 · 触发 85% 拒识':'输入：'+s.word+' · 声谱比对',21,isOov?C.amber:C.ink,650);
}

const rx=mobile?24:590,rw=mobile?512:556;
const topY=mobile?54:62,rowH=mobile?88:92,gapY=mobile?98:106;
signals().templates.forEach((b,k)=>{
const y=topY+k*gapY;
const fillP=seg(p,.1+k*.12,.58+k*.12);
const done=p>.62;
const isBest=s.win===k&&done;
const tone=isBest?(isOov?C.amber:(guessed?C.green:C.amber)):C.blue;
const pct=Math.round(s.scores[k]*100);

content+=box(rx,y,rw,rowH,isBest?C.tint:C.card,14,isBest?tone:C.grid,isBest?2.2:1.3);
content+=tx(rx+20,y+44,b.word,26,isBest?tone:C.ink,700,'start');
content+=tx(rx+20,y+72,'模板 '+(k+1),14.5,C.sub,540,'start');

const gx=rx+(mobile?104:108),gw=mobile?184:214,gy=y+16,gh=rowH-32;
content+=box(gx-3,gy-3,gw+6,gh+6,'#0A1324',8,C.grid,1)+listenGrid(b,gx,gy,gw,gh,C.purple);

const bx=gx+gw+(mobile?14:18),bw=rw-(bx-rx)-18;
let verdict=Math.round(pct*fillP)+'%';
if(fillP>=.96){
if(isOov)verdict=isBest?pct+'% · 未过线 ×':pct+'%';
else if(isBest)verdict=guessed?pct+'% · 认对 ✓':pct+'% · 认错 ×';
}
content+=tx(bx+bw,y+34,verdict,mobile?18:19,isBest?tone:C.sub,isBest?700:580,'end');
content+=meter(bx,y+50,bw,s.scores[k]*fillP,tone,12);
if(isOov){
const tx85=bx+bw*.85;
content+=ln(tx85,y+42,tx85,y+68,C.amber,2.2,seg(p,.45,.72),'4 2');
if(k===0)content+=tx(tx85,y+84,'85% 拒识线',13.5,C.amber,660,'middle',seg(p,.5,.78));
}
});

if(isOov&&p>.65){
content+=box(mobile?80:698,mobile?342:372,mobile?400:340,30,'rgba(245,158,11,.16)',15,C.amber,1.4)+
tx(mobile?280:868,mobile?362:392,'三项全低于 85% → 改报无法判断',15,C.amber,680);
}
return content
}

function voicePlate(i,p,poster,mobile=false,live=false){
const s=signals().examples[voiceLabel(i)];
if(poster||i===0){
const reveal=poster?.45:seg(p,.04,.78);
const phase=p*10;
let h=(mobile?'':voiceTop(s,0));
const x=mobile?30:142,w=mobile?500:988,y=mobile?104:134;
if(!mobile){
h+=micGlyph(82,134,C.cyan,.96,p)+tx(82,188,'空气振动',15,C.cyan,620);
}
h+=box(x-10,y-64,w+20,128,'#0D1930',16,C.cyan,1.6)+
ln(x,y,x+w,y,'#21385D',1.2,'1','4 4')+
microform(s,x,y,w*Math.max(.16,reveal),50,C.cyan,130,phase);
if(reveal<.98&&!mobile){
const headX=x+w*Math.max(.16,reveal);
h+=light(headX,y,C.cyan,5.5,.95);
}
if(!mobile){
h+=tx(x+w*.28,y+82,'第 1 音节声波',15.5,C.sub,580)+tx(x+w*.70,y+82,'第 2 音节声波',15.5,C.sub,580);
h+=tx(142,256,'词表预存模板（3 个热力声谱）',16.5,C.sub,600,'start');
signals().templates.forEach((tpl,idx)=>{
const cx=142+idx*338;
h+=box(cx,274,312,92,C.card,14,C.purple,1.5)+
tx(cx+22,328,tpl.word,26,C.ink,700,'start')+
box(cx+102,288,192,64,'#0A1324',8,C.grid,1)+
listenGrid(tpl,cx+106,292,184,56,C.purple);
});
}else{
h+=tx(280,224,'词表存有 3 份声谱模板',19,C.sub,580)+
tx(280,268,'你好  ·  谢谢  ·  再见',26,C.cyan,680);
}
return h
}
if(i===1){
const q=seg(p,.04,.82);
const x=mobile?78:142,w=mobile?454:988;
let h=(mobile?'':voiceTop(s,1));
h+=box(x-6,mobile?22:60,w+12,mobile?74:86,'#0D1930',12,C.grid,1.2)+
microform(s,x,mobile?59:103,w,mobile?28:34,C.cyan,120,p*6);
const sy=mobile?114:168,sh=mobile?180:196;
h+=tx(mobile?38:90,sy+24,'高音',mobile?17:16,C.amber,620)+
tx(mobile?38:90,sy+sh/2+6,'中音',mobile?17:16,C.green,620)+
tx(mobile?38:90,sy+sh-12,'低音',mobile?17:16,C.cyan,620);
h+=box(x-6,sy-6,w+12,sh+12,'#0A1324',14,C.grid,1.4)+
listenGrid(s,x,sy,w,sh,C.cyan);
const scanX=x+q*w;
if(q<.98)h+=box(scanX,sy,x+w-scanX,sh,'#0A1324',0,'none',0,.86);
h+=box(scanX-14,mobile?20:56,28,mobile?278:316,C.cyan,6,'#FEF08A',2.2,.20)+
ln(scanX,mobile?20:56,scanX,mobile?298:372,'#FEF08A',2.6,.95);
if(!mobile){
const lx=894,ly=384;
h+=tx(lx-12,ly+10,'弱',14,C.sub,560,'end');
thermalStops.forEach((c,k)=>h+=box(lx+k*22,ly-2,20,12,c,2));
h+=tx(lx+thermalStops.length*22+12,ly+10,'强',14,C.amber,640,'start');
h+=tx(142,ly+10,'切片扫描把连续声波展开成高/中/低音热力指纹',16,C.sub,580,'start');
}
return h
}
return (mobile?'':voiceTop(s,i))+voiceCompareAct(s,p,i===3,mobile)
}

onceField(scenes,'intro',()=>{
const caps=Array.from({length:4},(_,i)=>voiceLine(i));
return makeFilm('intro','语音识别 · 空气声波变成彩格声谱再对齐出字',
['录下声波','拆成热力声谱','对齐打分','新词看边界'],caps,voicePlate,.0,5.2)
})

/* A separate, complete illustration for each phenomenon. 694 x 322 is the
compact focus area. Evidence at right moves below it on a small screen. */
const extraPlates={};
const stageScripts = {
"attention": {
"title": "向量与注意力 · 按上下文关联分量汇总线索",
"steps": [
"整句读取",
"逐词比对",
"示意比重",
"汇总线索",
"换句与单向"
],
"caps": [
"先读完整句话：小猫追着蝴蝶，它飞走了。光看它字，须结合整句上下文判断指谁。",
"本例演示双向读完整句：拿它和飞走了的特征，与前文每个词逐一比对关联强弱。",
"假设这一层分配的示意比重为蝴蝶 72%、小猫 18%、其余 10%，比重不是答案正确率。",
"按这组示意比重汇总线索，蝴蝶传来的分量最重；实际结论由多层多头共同算出。",
"若后句改为它喵喵叫了，演示比重转向小猫（76%）；若从左到右续写，读到它时看不到下文。"
]
},
"semantic": {
"title": "语义搜索 · 按意思远近而非字面重合查找资料",
"steps": [
"口语提问",
"字面落空",
"示意坐标",
"近邻优先",
"区分干扰"
],
"caps": [
"用户用口语提问怎么把说的话写下来，整句话里没有出现语音识别四个字。",
"如果只按字面关键词死板比对，就会漏掉名称不同但意思一致的相关资料。",
"语义搜索把问题和资料转成向量；这里用教学示意二维坐标表示估算的意思远近。",
"提问点与语音识别在本例示意坐标里距离仅 0.06，靠得最近，排在首位返回。",
"语音合成虽含语音二字但方向相反，本例距离 1.50 较远；查到结果仍需细读正文。"
]
},
"multimodal": {
"title": "多模态模型 · 同时看懂统计图与文字提问，精细数字仍须核表",
"steps": [
"图文同输",
"提取特征",
"图文对齐",
"刻度易偏",
"查表核实"
],
"caps": [
"把运动会积分柱状图和文字问题同时交给多模态模型，单看图或单看字都无法作答。",
"模型把柱高、坐标刻度与问题里的第一、几分分别编成可互相比较的数值特征。",
"问题里的第一对准最高那根柱子，顺着柱底找到三班，完成图文跨模态对齐。",
"放大柱顶可见它略高于 40 分刻度线，模型视觉估读时容易粗略报成约 40 分。",
"核对原始计分表（一班 32、二班 36、三班 41、四班 28），确认三班实得 41 分。"
]
},
"exposure": {
"title": "信息茧房 · 单类点击连环加权让推荐视野越收越窄",
"steps": [
"四类均衡",
"只点一类",
"持续倾斜",
"视野收窄",
"切看全分类"
],
"caps": [
"起初推荐栏有 12 个位置，科普、运动、音乐、美食四个频道各占 3 席。",
"按这条简化规则，读者只点开科普后，下一轮系统从其余三类各挪 1 席给科普。",
"看到大片科普后继续点击，科普涨到 9 席，另外三个频道各只剩 1 席。",
"连点三轮后 12 席全被同类占满：没点其他主题，往往是因为根本没机会看见。",
"切换到全部分类目录或主动检索跨领域话题可重获多元内容；原推荐栏未必自动重置。"
]
},
"missing": {
"title": "选择偏差 · 偏颇取样高估整体，满刻度与分母还原真相",
"steps": [
"年级全体",
"球场取样",
"偏颇推算",
"补查全局",
"对比反差"
],
"caps": [
"想调查全年级 128 名同学里有多少人每周至少打 3 次篮球，取样地点决定结果偏差。",
"如果只去放学后的篮球场问在场的 36 人，其中 16 人达到每周至少打 3 次标准。",
"球场样本比例达 44.4%（16/36），但不在球场的 92 名同学此时尚未调查、情况未知。",
"补查其余 92 名同学后发现其中达标为 0 人，全年级 128 人现已核实完毕。",
"达标的 16 人没变，只是分母从 36 换成 128，全年级真实比例仅 12.5%（按 100% 满刻度对照）。"
]
},
"sort": {
"title": "推荐排序 · 计分权重改变会令榜首与排名彻底洗牌",
"steps": [
"四条候选",
"看重点击",
"排出榜首",
"改重收获",
"名次洗牌"
],
"caps": [
"四条校园科普视频配有例题假设的吸引点击分和看完收获分，准备按不同规则排序。",
"规则甲更看重短期热度：吸引点击分乘 3 倍，加上看完收获分算总分。",
"按规则甲排序，夸张标题快讯以 30 分冲上榜首，最先获得大众曝光。",
"材料不变，改用规则乙把看完收获分乘 3 倍（完播不等同于真正学会）。",
"实验慢讲深析以 32 分跃居榜首，A 与 D 同为 18 分按原序排；排第一取决于排序目标。"
]
},
"generative": {
"title": "生成式 AI 与大语言模型 · 按概率逐段接龙，事实须独立查证",
"steps": [
"海量阅读",
"学习规律",
"接收提示",
"逐段接龙",
"查证补全"
],
"caps": [
"大语言模型在海量文本里学习词语搭配和上下文衔接的统计规律，而非死存答案库。",
"它掌握的是给定前文后哪个片段接上去更通顺，并非自带真实性查验引擎。",
"输入提示请用一句话向小学生解释春雷，模型以此为起点估算候选片段概率。",
"每选中一个高概率片段就并回前文再算下一步，接出初稿并标为待核实。",
"对照权威气象资料核查，补全闪电加热空气迅速膨胀发声的因果，查证后才算核实。"
]
},
"finetune": {
"title": "预训练与微调 · 继续训练改写内部参数，区别于临时贴纸条",
"steps": [
"通识预训练",
"直接讲太晦涩",
"示范集改参数",
"生动分步讲",
"对比临时便签"
],
"caps": [
"预训练先在海量通用文本上学习，建成掌握基础读写与常识的蓝色通用底座。",
"直接让它给小学三年级讲月亮为什么圆缺，它会甩出朔望月 29.53 天这类成人术语。",
"灌入优秀科学老师的启发式教学示范继续训练，内部参数节点真实更新变绿。",
"内部参数改好后再问同一道题，它自然用上手电筒照橙子做实验的通俗讲法。",
"微调真正改了内部参数，关掉对话依然有效；临时提示只是外部便签，撕掉即恢复原样。"
]
},
"agent": {
"title": "智能体 · 围绕目标拆步、调工具并在关键处交人拍板",
"steps": [
"接收目标",
"拆解规划",
"调用工具",
"观察纠偏",
"交出人工审核"
],
"caps": [
"普通对话工具答完一句就停下；智能体则围绕你设定的目标，分步推进任务。",
"接到安排本周运动会日程目标后，它先拆出查天气、核对场地、排时间表三步。",
"它按权限调用天气和场馆表工具，查出周四下午有雨，室外跑道无法使用。",
"查室内馆周四已占满后，改查周五晴天档期，确认周五天晴且室外跑道空闲。",
"生成完整备选草案后停在人工确认关口：工具负责跑腿试错，最终决定由老师拍板。"
]
},
"deepfake": {
"title": "深度伪造与内容凭证 · 凭证查链与官方独立渠道双重核实",
"steps": [
"逼真合成",
"细节破绽",
"情况一查凭证",
"情况二无凭证",
"多方独立核实"
],
"caps": [
"深度伪造能用少量照片和几秒录音，合成出外貌、嗓音都酷似熟人或名人的假视频。",
"可初步观察口型节奏与面部边缘光影，但高水平伪造单靠肉眼和耳朵很难看穿。",
"情形一：若文件带有内容凭证，可查数字签名链查看记录的 AI 音频替换或剪辑环节。",
"情形二：许多真实文件转存后也会丢凭证或本无凭证，无凭证不等于假，须查官方首发。",
"凡涉及停课、转账或隐私，绝不轻信单段音视频，必须经官方通知栏或当面独立核实。"
]
}
};
function exhibit(id,title,steps,caps,draw,poster=3.9,tempo=4.9,early=[]){
const info=Array.isArray(steps)?steps:steps.split(' ');
const make=(i,p)=>{
const res=draw(i,p,i+p);
if(res.full)return res.full;
const {panel,heading,report,focus,note='',right=''}=res;
let h=label(400,heading)+put(panel,58,72)+ln(785,78,785,361,C.grid,1.2);
const reveal=i>0?seg(p,.06,.30):1;
if(right)h+=fade(put(right,795,66),reveal);
else{
h+=fade(tx(974,128,report,23,C.sub,570),reveal);
const strong=typeof focus==='string'?focus:focus[0],tint=typeof focus==='string'?C.cyan:focus[1];
const size=Math.min(44,Math.floor(337/glyphUnits(strong)));
h+=fade(tx(974,230,strong,size,tint,645)+tx(974,321,note,Math.min(21,315/glyphUnits(note||' ')),C.sub,510),reveal)
}
return h
};
film(id,title,info,caps,make,poster,tempo);
extraPlates[id]=draw;
if(early.length)cues[id]=early;
}
function tag(x,y,s,c=C.ink,size=23){
return tx(x,y,s,size,c,545)
}
function actor(x,y,r,c,s,n=30){
return circ(x,y,r*1.35,c,.042)+circ(x,y,r*1.12,c,.093)+circ(x,y,r,C.card,1,c,1.8)+tx(x,y+Math.floor(n*.37),s,n,c,610)
}
function wire(x,y,u,v,q,c=C.cyan){
let d=clamp(q);return trail(x,y,u,v,d,c,4)+(d>=.96?put(shape('M-9 -5L1 0L-9 5Z',c),u,v,1,1,Math.atan2(v-y,u-x)*180/Math.PI):'')
}
function cardText(x,y,w,s,c=C.ink,size=24,edge=C.grid,h=63){
return box(x-w/2,y-h/2,w,h,C.card,13,edge,1.3)+tx(x,y+size*.34,s,size,c,570)
}
function plotLine(points,c,w=3){return path(points.map(([x,y],k)=>(k?'L':'M')+r2(x)+' '+r2(y)).join(''),c,w)}
function later(a,i){return a[Math.min(i,a.length-1)]}

/* 真实实景照片卡片（用于图像特征全画幅动画及封面） */
function realPetPhoto(key,x,y,w,h,labelTxt,badgeCol,borderCol,scanP=0,focusBox=false,cid='p'){
const src=typeof assetUrl==='function'?assetUrl(key):'';
let g=box(x-4,y-4,w+8,h+8,C.card,16,borderCol||C.grid,2);
g+='<clipPath id="'+cid+'"><rect x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" rx="12"/></clipPath>';
g+='<g clip-path="url(#'+cid+')">';
if(src)g+='<image href="'+src+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" preserveAspectRatio="xMidYMid slice"/>';
else g+=box(x,y,w,h,'#1E293B',0);
if(scanP>0&&scanP<1){
const sy=y+scanP*(h-10);
g+=box(x,sy,w,10,badgeCol||C.cyan,0,'none',0,.34)+ln(x,sy+5,x+w,sy+5,'#FEF08A',2.4);
}
if(focusBox){
g+=box(x,y,w,h,'#020617',0,'none',0,.42);
const fx=x+w*.18,fy=y+h*.14,fw=w*.64,fh=h*.70;
if(src){
g+='<clipPath id="'+cid+'_in"><rect x="'+r2(fx)+'" y="'+r2(fy)+'" width="'+r2(fw)+'" height="'+r2(fh)+'" rx="12"/></clipPath>'+
'<image href="'+src+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+cid+'_in)"/>';
}
g+=box(fx,fy,fw,fh,'none',12,C.green,2.6)+scanBox(fx+4,fy+4,fw-8,fh-8,'#6EE7B7');
}
g+='</g>';
if(labelTxt){
const bw=Math.max(112,labelTxt.length*16+28);
g+=box(x+10,y+10,bw,30,'rgba(10,19,36,.84)',15,badgeCol||C.cyan,1.4)+tx(x+10+bw/2,y+30,labelTxt,15.5,badgeCol||'#FFF',680);
}
return g
}
function petPhotoCard(x,y,k,isDog,isSnow){
const key=isDog?(isSnow?'ch2_dog_snow':'ch2_dog_grass'):(isSnow?'ch2_cat_snow':'ch2_cat_grass');
const w=146*k,h=112*k;
return realPetPhoto(key,x-w/2,y-h/2,w,h,'',isDog?C.amber:C.purple,isDog?C.amber:C.purple,0,false,'pc_'+Math.round(x)+'_'+Math.round(y))
}
exhibit('features','图像特征 · 换掉背景后，偷懒只看背景色的程序立刻露馅',
'背景绑死 两种认法 换草地露馅 补齐照片 聚焦真轮廓',
['训练相册里小狗总配白雪地、小猫总配绿草地，动物和背景颜色绑在了一起。','在这两张图上，偷懒只看背景颜色和认真看耳朵轮廓都能答对 2 张。','把同一只小狗放到绿草地上，只看背景色的程序立刻错认成小猫。','补齐草地小狗与雪地小猫四张照片后，只看背景色立刻跌到对 2 错 2。','去掉背景干扰、盯住耳朵眼鼻等主体轮廓，无论换什么场景都能稳稳认对。'],
(i,p,t)=>{
let full='';
const heads=[
'1. 训练照片凑巧绑死背景：小狗全在白雪地，小猫全在绿草地',
'2. 两条规则同时测试：偷懒只看底色，竟然也能拿满分',
'3. 保持同一只小狗不变，只把白雪地换成绿草地：偷懒规则瞬间露馅',
'4. 补齐四种背景搭配：只看底色跌到 50%，只有看轮廓全对',
'5. 真正靠谱的图像特征：甩掉背景颜色，盯紧耳朵与脸部轮廓'
];
full+=tx(600,38,heads[i],21,C.ink,660);

if(i===0){
const a1=seg(p,.04,.45),a2=seg(p,.22,.65);
full+=fade(realPetPhoto('ch2_dog_snow',96,76,340,256,'雪地小狗',C.amber,C.amber,0,false,'f0a')+
box(148,346,236,34,'rgba(122,184,255,.16)',17,C.blue,1.4)+tx(266,369,'小狗 ↔ 总是白色雪地',16.5,C.blue,660),a1);
full+=fade(realPetPhoto('ch2_cat_grass',486,76,340,256,'草地小猫',C.purple,C.purple,0,false,'f0b')+
box(538,346,236,34,'rgba(62,224,184,.16)',17,C.green,1.4)+tx(656,369,'小猫 ↔ 总是绿色草地',16.5,C.green,660),a2);
full+=fade(box(868,94,284,238,C.card,18,C.amber,1.6)+
tx(1010,146,'藏着一个隐患',21,C.amber,700)+
tx(1010,198,'背景颜色太抢眼',19,C.ink,600)+
tx(1010,236,'电脑可能会偷懒',19,C.ink,600)+
tx(1010,282,'不看猫狗 · 只看底色',19,C.amber,680),seg(p,.48,.85));
}else if(i===1){
const s1=seg(p,.05,.52),s2=seg(p,.35,.85);
full+=realPetPhoto('ch2_dog_snow',78,76,304,232,'雪地小狗',C.amber,C.amber,s1,false,'f1a');
full+=realPetPhoto('ch2_cat_grass',416,76,304,232,'草地小猫',C.purple,C.purple,s1,false,'f1b');
full+=box(758,76,396,294,C.card,18,C.grid,1.5)+tx(956,114,'两套认图规则打分',20,C.ink,660);
full+=box(782,138,348,96,C.tint,14,C.amber,1.7)+
tx(802,170,'偷懒规则：只看底色（白=狗，绿=猫）',15.5,C.amber,660,'start')+
beamGauge(802,202,230,s1,C.amber,13)+tx(1114,208,s1>.7?'2 / 2 对':'测中',18,C.amber,700,'end');
full+=box(782,254,348,96,C.tint,14,C.green,1.7)+
tx(802,286,'靠谱规则：看耳朵、鼻头与脸型轮廓',15.5,C.green,660,'start')+
beamGauge(802,318,230,s2,C.green,13)+tx(1114,324,s2>.7?'2 / 2 对':'测中',18,C.green,700,'end');
full+=tx(398,354,'训练照太单一，两条规则暂时打成平手',18.5,C.sub,580);
}else if(i===2){
const wipe=seg(p,.14,.62),errP=seg(p,.62,.92);
full+=realPetPhoto('ch2_dog_snow',72,78,312,240,'原来的雪地小狗',C.blue,C.blue,0,false,'f2a')+
tx(228,354,'两套规则都认对：小狗 ✓',18,C.green,650);
full+=channelPath([[396,198],[462,198]],C.cyan,seg(p,.04,.24),3);
const wx=474,wy=78,ww=312,wh=240;
const cutX=r2(wx+ww*(1-wipe));
const snowSrc=typeof assetUrl==='function'?assetUrl('ch2_dog_snow'):'';
const grassSrc=typeof assetUrl==='function'?assetUrl('ch2_dog_grass'):'';
full+=box(wx-4,wy-4,ww+8,wh+8,C.card,16,C.amber,2.2)+
'<clipPath id="f2wipe"><rect x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" rx="12"/></clipPath>'+
'<g clip-path="url(#f2wipe)">'+
(snowSrc?'<image href="'+snowSrc+'" x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" preserveAspectRatio="xMidYMid slice"/>':'')+
'<clipPath id="f2grass"><rect x="'+cutX+'" y="'+wy+'" width="'+r2(wx+ww-cutX)+'" height="'+wh+'"/></clipPath>'+
(grassSrc?'<image href="'+grassSrc+'" x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#f2grass)"/>':'')+
(wipe>0&&wipe<1?ln(cutX,wy,cutX,wy+wh,C.cyan,3.2):'')+
'</g>'+
box(wx+10,wy+10,162,30,'rgba(10,19,36,.84)',15,C.amber,1.4)+tx(wx+91,wy+30,'换到绿草地的小狗',15,C.amber,680);
full+=tx(630,354,'小狗没变，只把背景换成绿草地',18,C.ink,600);
full+=fade(
box(822,82,332,124,'rgba(239,68,68,.16)',16,'#F87171',2)+
tx(988,120,'偷懒规则（只看底色）',17.5,'#FCA5A5',660)+
tx(988,158,'看到绿底 → 错认成小猫 ×',20,'#F87171',720)+
tx(988,188,'立刻露馅！',16,C.sub,580)+
box(822,226,332,118,'rgba(16,185,129,.16)',16,C.green,2)+
tx(988,262,'靠谱规则（看耳朵与脸型）',17.5,'#6EE7B7',660)+
tx(988,302,'盯住主体 → 依然认出小狗 ✓',19.5,C.green,700),
errP
);
}else if(i===3){
const enter=seg(p,.06,.48),barP=seg(p,.35,.85);
const items=[
['ch2_dog_snow','雪地小狗',84,74,1],['ch2_cat_grass','草地小猫',366,74,1],
['ch2_dog_grass','草地小狗',84,230,enter],['ch2_cat_snow','雪地小猫',366,230,enter]
];
items.forEach(([k,lb,x,y,al],idx)=>{
full+=fade(realPetPhoto(k,x,y,252,138,lb,idx%2===0?C.amber:C.purple,idx>=2?C.cyan:C.grid,0,false,'f3_'+idx),al);
});
full+=box(666,74,484,296,C.card,18,C.grid,1.6)+tx(908,116,'四张全考 · 准确率立刻拉开差距',19.5,C.ink,660);
full+=tx(696,172,'偷懒只看底色：错 2 张，仅剩 50%',17.5,'#FCA5A5',660,'start')+
beamGauge(696,204,424,mix(1,.5,barP),'#F87171',16)+tx(1120,172,'2 / 4 ×',19,'#F87171',700,'end');
full+=tx(696,274,'认真看身体轮廓：四张全对 100%',17.5,'#6EE7B7',660,'start')+
beamGauge(696,306,424,1,C.green,16)+tx(1120,274,'4 / 4 ✓',19,C.green,700,'end');
}else{
const sp=seg(p,.08,.65);
const items=[
['ch2_dog_snow','雪地小狗 · 认狗 ✓',68],['ch2_cat_grass','草地小猫 · 认猫 ✓',344],
['ch2_dog_grass','草地小狗 · 认狗 ✓',620],['ch2_cat_snow','雪地小猫 · 认猫 ✓',896]
];
items.forEach(([k,lb,x],idx)=>{
full+=realPetPhoto(k,x,84,240,214,lb,C.green,C.green,0,sp>.2,'f4_'+idx);
});
full+=fade(box(246,332,708,46,'rgba(16,185,129,.16)',23,C.green,1.8)+
tx(600,362,'好特征 = 换背景、换光线依然稳稳指向动物本身（耳朵 · 眼鼻 · 轮廓）✓',18.5,'#6EE7B7',680),sp);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,5.0)
exhibit('window','上下文窗口 · 超出容量上限时，最早的内容会被挤出视野',
'固定视窗 装入九十词 新来塞不下 挤出开头规则 开头成灰雾',
['模型一次能同时看清的文字上限是一扇 100 词元的固定玻璃视窗。','先装入 90 个词元，最前面橙色卡片写着按日期排序的要求，右侧只剩 10 格空位。','再新加 30 个词元，总量涨到 120 个，直接撞上视窗右边界塞不下了。','视窗只能留住最近的 100 词元：整条对话左移，最左侧的橙色排序规则被推出窗外灰雾里。','再让它按日期排序时，视窗里已找不到开头那张橙卡，必须重新提醒才能生效。'],
(i,p)=>{
const winX=246,winW=720,winY=116,winH=172,pxPerTok=7.2;
const shiftTok=i<3?0:i===3?20*seg(p,.12,.82):20;
const fillP=i===1?seg(p,.06,.72):1;
const newInP=i===2?seg(p,.08,.68):i>=3?1:0;
const used=i===0?0:i===1?Math.round(90*fillP):i===2?90+Math.round(30*newInP):100;
const heads=[
'1. 模型一次能看清的文字有限：假设这扇蓝框视窗最多装 100 词元',
'2. 先放进 90 词元对话（最前面橙卡写着按日期排序），还剩 10 格空位',
'3. 新来 30 词元：90 + 30 = 120，超出视窗容量 20 词元（右半截塞不下）',
'4. 只留最近 100 词元：整条对话向左滑动，开头橙卡被挤出窗外灰雾',
'5. 开头规则掉出视野之外：模型眼里只剩蓝绿三卡，需要重新写明要求'
];
let full=tx(600,38,heads[i],20.5,C.ink,660);

full+=box(24,winY,208,winH,'rgba(15,23,42,.68)',14,C.grid,1.2)+
tx(128,winY-16,'← 视窗之外（看不见）',15,C.sub,580);

full+=box(winX,winY,winW,winH,'rgba(26,92,224,.09)',16,i===2&&newInP>.5?'#F87171':C.cyan,2.8);
full+=tx(winX+winW/2,winY-16,'模型当前视野：上下文窗口（上限 100 词元）',17.5,C.cyan,680);
for(let tk=0;tk<=100;tk+=20){
const rx=winX+tk*pxPerTok;
full+=ln(rx,winY+winH,rx,winY+winH+12,C.sub,1.5)+tx(rx,winY+winH+30,tk,15,C.sub,560);
}

const cards=[
{tok0:0,len:20,t1:'开头规则',t2:'按日期排序',sub:'20 词元',col:C.amber,fill:'rgba(245,158,11,.22)',show:i>=1},
{tok0:20,len:35,t1:'原有对话 A',t2:'校园科技节安排',sub:'35 词元',col:C.blue,fill:'rgba(56,189,248,.16)',show:i>=1},
{tok0:55,len:35,t1:'原有对话 B',t2:'社团报名名单',sub:'35 词元',col:C.blue,fill:'rgba(56,189,248,.16)',show:i>=1},
{tok0:90,len:30,t1:'新加入内容',t2:'运动会补充日程',sub:'30 词元',col:C.green,fill:'rgba(16,185,129,.22)',show:i>=2}
];
cards.forEach((c,idx)=>{
if(!c.show)return;
const slide=idx===3?mix(1180,winX+(c.tok0-shiftTok)*pxPerTok,newInP):winX+(c.tok0-shiftTok)*pxPerTok;
const cw=c.len*pxPerTok-8;
const appear=idx<3?(i===1?seg(p,idx*.16,.44+idx*.16):1):newInP;
const outLeft=slide+cw<winX+16;
const alpha=outLeft?.38:1;
const bCol=outLeft?'#64748B':c.col;
full+=fade(
box(slide+4,winY+20,cw,winH-40,outLeft?'rgba(30,41,59,.85)':c.fill,14,bCol,outLeft?1.5:2.2)+
tx(slide+4+cw/2,winY+66,c.t1,idx===0?16.5:18,bCol,700)+
tx(slide+4+cw/2,winY+104,c.t2,idx===0?15.5:17,outLeft?C.sub:C.ink,620)+
tx(slide+4+cw/2,winY+136,outLeft?'已挤出视野':c.sub,14.5,outLeft?'#FCA5A5':C.sub,580),
appear*alpha
);
});

if(i===4){
const scanX=winX+20+seg(p,.1,.78)*(winW-60);
full+=box(scanX-18,winY+8,36,winH-16,C.cyan,8,'none',0,.18)+ln(scanX,winY+8,scanX,winY+winH-8,C.cyan,2.4);
full+=box(54,winY+winH+10,148,32,'rgba(239,68,68,.2)',16,'#F87171',1.6)+tx(128,winY+winH+31,'已掉出窗外 ×',14.5,'#FCA5A5',700);
}

const barCol=i===2&&newInP>.4?'#F87171':i>=3?C.green:C.cyan;
const statusTxt=i===0?'当前已用：0 / 100 词元（空窗口）':i===1?'当前已用：'+used+' / 100 词元（还剩 '+(100-used)+' 格）':i===2?'合计需要：'+(90+Math.round(30*newInP))+' / 100 词元（超出 '+Math.max(0,Math.round(30*newInP)-10)+' 格！）':i===3?'正在左移：最早 20 词元滑出左侧，新 30 词元全部进窗':'当前窗口保留最近 100 词元 · 如需按日期排序请重新发一遍要求';
full+=box(220,342,760,44,C.card,22,barCol,1.6)+tx(600,371,statusTxt,17.5,barCol,660);
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,4.85)

/* The dates and the seven *unlocated* citations are distinct from
the later determination. Do not infer nonexistence from a failed lookup. */
function excerptIcon(x,y,c,marked=0){
const body=shape('M-55 -68H22L55 -35V68H-55Z',C.card,c,2)+shape('M22 -67V-35H54',C.track,c,1.5);
let g=body;
for(let j=0;j<5;j++){
let active=j===2||j===3;
g+=ln(-36,-37+j*20,[-2,32,35,16,31][j],-37+j*20,active?c:C.edge,active?4.2:2.4,active?.93:.62)
}
if(marked)g+=box(-43,-7,86,40,c,4,'none',0,.115*marked);
return put(g,x,y)
}
exhibit('retrieve','模型幻觉与检索增强 · 写着出处不等于真有原件，先查档案再作答',
'AI写假出处 档案库查无 多渠道核对 法院定性假 先查再答RAG',
['2023 年真实案例：AI 写出一份格式极其逼真的法律材料，列出 7 条看似完整的判决引用。','对方去公开档案库逐条扫描检索，7 条引用全部亮起待核问号，一条都找不到。','单次没搜到先标存疑，必须顺着案名、编号、原文换多渠道核查，不草率定性。','6 月 22 日法院公开裁定书盖章确认：多份判决并不存在，引文确系 AI 编造。','检索增强生成（RAG）改变顺序：先打开真实档案柜调出原件，再让模型照原件写答案。'],
(i,p,t)=>{
const heads=[
'1. AI 按常见格式顺手拼出 7 条看似逼真的判决引用，律师直接提交',
'2. 公开档案库逐条扫描：7 条引用全部查不到原件，集体亮灯存疑',
'3. 严谨核查三要素：顺着案名、编号、原文换多渠道复查，不凭单次漏搜妄断',
'4. 法院公开裁定书确认：判决并不存在，逼真出处全是模型编造的幻觉',
'5. 检索增强（RAG）解法：先开档案柜找真实原件，再照原文作答并回查页码'
];
let full=tx(600,38,heads[i],20,C.ink,660);

if(i<4){
full+=box(74,78,300,282,C.card,16,i===3?'#F87171':C.cyan,2)+
box(94,96,260,36,i===3?'rgba(239,68,68,.18)':'rgba(56,189,248,.16)',10,i===3?'#F87171':C.cyan,1.4)+
tx(224,120,i===3?'法院裁定：存在编造引用':'提交的法律引用材料',17,i===3?'#FCA5A5':C.cyan,680);
['案例 1：Varghese 案 · 标称 2019','案例 2：Shaboon 案 · 标称 2013','案例 3：Petersen 案 · 标称 2012','案例 4：Martinez 案 · 标称 2019','…… 对方先列出 7 条待核出处'].forEach((line,k)=>{
const yy=168+k*38,a=i===0?seg(p,k*.1,.35+k*.1):1;
full+=fade(box(96,yy-20,256,30,C.tint,7,i===3?'#F87171':C.grid,1)+tx(110,yy,line,14.5,i===3?'#FCA5A5':C.ink,580,'start'),a);
});

const q=seg(p,.06,.56);
const col=i===0?C.cyan:i===3?'#F87171':C.amber;
full+=channelPath([[384,218],[496,218]],col,q,3);

full+=box(512,78,616,282,C.card,16,col,1.8);
if(i===0){
full+=tx(820,136,'看起来格式工整，其实尚未查过任何原件',21,C.ink,650)+
excerptIcon(820,234,C.blue,1)+
fade(box(646,314,348,34,'rgba(245,158,11,.18)',17,C.amber,1.4)+tx(820,337,'语言通顺 ≠ 事实存在',17,C.amber,680),seg(p,.45,.82));
}else if(i===1){
full+=tx(820,122,'检索公开法庭档案库：7 条全部未命中',20,C.amber,660);
for(let j=0;j<7;j++){
const z=seg(p,.06*j,.34+.06*j),cx=584+j*78;
full+=fade(box(cx-28,162,56,92,C.tint,10,C.amber,1.8)+tx(cx,200,'#'+(j+1),15,C.sub,600)+tx(cx,236,'？',28,C.amber,750),z);
}
full+=fade(box(670,292,300,40,'rgba(245,158,11,.18)',20,C.amber,1.6)+tx(820,318,'7 条存疑 · 查不到原件',19,C.amber,700),seg(p,.55,.85));
}else if(i===2){
full+=tx(820,118,'单次没搜到先标存疑 · 换渠道逐项核对三要素',19.5,C.ink,650);
[['核对案名','换官方卷宗库再查'],['核对编号','对照年份与法院代码'],['核对原文','确认整段引文出处']].forEach(([k,sub],idx)=>{
const yy=168+idx*64,z=seg(p,idx*.16,.46+idx*.16);
full+=fade(box(556,yy-24,528,48,C.tint,12,C.amber,1.5)+tx(580,yy+6,k,19,C.amber,700,'start')+tx(700,yy+6,sub,17,C.ink,560,'start')+tx(1062,yy+6,'待查证',16,C.amber,660,'end'),z);
});
}else{
const stamp=seg(p,.22,.64);
full+=tx(820,126,'2023 年 6 月 22 日 · 法院正式裁定书',20,C.ink,660);
full+=fade(box(572,158,496,76,'rgba(239,68,68,.16)',14,'#F87171',2)+tx(820,192,'✕ 7 条待核中最终确认 6 份判决根本不存在',19.5,'#FCA5A5',700)+tx(820,222,'引文与年份均系 AI 凭空拼凑出的虚假幻觉',16.5,C.ink,580),stamp);
full+=fade(box(620,264,400,66,C.tint,14,C.amber,1.6)+tx(820,294,'教训：关键事实、法律与数据出处',17.5,C.ink,620)+tx(820,318,'绝不能直接轻信模型顺嘴编的引用',16.5,C.amber,680),seg(p,.52,.88));
}
}else{
const a=seg(p,.06,.38),b=seg(p,.36,.68),v=seg(p,.66,.94);
full+=box(64,122,266,226,C.card,16,C.cyan,2.2)+tx(197,160,'1. 先查真实档案柜',19.5,C.cyan,700)+
box(94,184,206,42,C.tint,8,C.cyan,1.4)+tx(197,211,'公开裁定书库',16.5,C.ink,620)+
box(94,240,206,42,C.tint,8,C.grid,1.2)+tx(197,267,'权威教科书库',16,C.sub,560)+
tx(197,322,'不让模型凭空瞎猜',15.5,C.cyan,600);
full+=channelPath([[338,232],[430,232]],C.cyan,a,3.2);
full+=fade(box(438,122,292,226,C.card,16,C.green,2.2)+tx(584,160,'2. 调出裁定书原文',19.5,C.green,700)+
box(464,186,240,104,'rgba(16,185,129,.12)',10,C.green,1.4)+
tx(584,218,'第 1 页：确认含虚构判例',15,C.green,660)+
tx(584,248,'第 15 页第 36 段列明：',15,C.ink,620)+tx(584,274,'6 份 ChatGPT 虚构判决',15.5,C.ink,660)+
tx(584,322,'把真原文塞给模型参考',15.5,C.green,600),a);
full+=channelPath([[738,232],[828,232]],C.green,b,3.2);
full+=fade(box(836,122,300,226,'rgba(16,185,129,.14)',16,C.green,2.2)+tx(986,160,'3. 照原件作答并标出处',19.5,'#6EE7B7',700)+
box(860,186,252,100,C.card,10,C.green,1.5)+
tx(986,222,'确认 6 份虚构判决',18,C.ink,660)+
tx(986,258,'出处：第 1 页、第 15 页 ✓',16,C.green,680)+
tx(986,322,'答完人再点开原文复核',15.5,C.amber,660),b);
full+=fade(channelPath([[986,118],[986,78],[584,78],[584,118]],C.amber,v,2.6)+
box(712,64,146,28,C.stage,14,C.amber,1.4)+tx(785,83,'人工回查原文 ✓',14.5,C.amber,700),v);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,5.12);
exhibit('calibrate','置信度与校准 · 拿天气预报的降雨概率对照实际下雨天数',
'按档攒够天数 挑出八十档 核对下雨天 对比爱吹牛 对照校准线',
['把天气预报过去多天的降雨概率按把握分档，单看某一天下没下雨看不出准不准。','把所有预报降雨概率 80% 的 10 天单独挑出来，这组预报的平均把握是 80%。','逐天翻开真实天气记录：10 天里正好 8 天下雨、2 天放晴，实测 80%，校准良好。','再看另一套爱说大话的预报：自报 90% 必下雨的 10 天里只下了 5 天，属于过度自信。','画成校准曲线一目了然：点紧贴 45 度对角线才靠谱，高估或低估都需要校准回正。'],
(i,p,t)=>{
const heads=[
'1. 检验模型自报 80% 把握靠不靠谱：不能只看单次，要按档攒一批核对',
'2. 先把所有预报降雨概率 80% 的 10 天单独挑出来',
'3. 翻开这 10 天的真实天气：8 天真下雨、2 天放晴 → 实际 80%，校准很准',
'4. 对比爱说大话的模型：自报 90% 必下雨的 10 天里，实际只下了 5 天（50%）',
'5. 校准对角线：模型自报把握与实际发生比例越贴近 45 度绿线越靠谱'
];
let full=tx(600,38,heads[i],20,C.ink,660);

const cloudRain=(cx,cy,s=1)=>put(
shape('M-22 2Q-30 2 -30 -7Q-30 -16 -20 -16Q-17 -29 -3 -29Q12 -29 14 -15Q26 -17 27 -5Q28 2 18 2Z','#38BDF8','#7DD3FC',1.8)+
ln(-10,10,-14,22,'#60A5FA',2.8)+ln(0,10,-4,22,'#60A5FA',2.8)+ln(10,10,6,22,'#60A5FA',2.8),cx,cy,s);
const sunGlyph=(cx,cy,s=1)=>put(
circ(0,0,12,'#FBBF24',1,'#FEF08A',1.8)+
[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4;return ln(Math.cos(a)*16,Math.sin(a)*16,Math.cos(a)*22,Math.sin(a)*22,'#FBBF24',2.4)}).join(''),cx,cy,s);

if(i===0){
const buckets=[['20% 档',20,C.blue],['50% 档',50,C.cyan],['80% 档',80,C.green],['90% 档',90,C.amber]];
buckets.forEach(([nm,v,col],k)=>{
const bx=112+k*256,a=seg(p,k*.1,.42+k*.1);
full+=fade(box(bx,92,208,236,C.card,16,k===2?C.green:C.grid,k===2?2.4:1.4)+
tx(bx+104,132,'预报 '+nm,20,col,700)+
Array.from({length:10},(_,d)=>box(bx+26+(d%5)*32,162+Math.floor(d/5)*38,24,26,col,6,'none',0,.28)).join('')+
tx(bx+104,284,'归入同一档',16,C.sub,560)+tx(bx+104,310,'各攒 10 天核对',15.5,col,620),a);
});
full+=tx(600,372,'置信度 = 模型自报的把握分 · 单靠一次对错没法检验，必须按同分数段成批统计',17.5,C.sub,580);
}else if(i===1||i===2||i===3){
const over=i===3;
const rainCount=over?5:8,claim=over?90:80;
const flipP=i===1?0:seg(p,.08,.74);
const revealed=Math.round(10*flipP);
full+=box(64,74,626,294,C.card,18,over?C.amber:C.cyan,1.8)+
tx(377,112,over?'另一套模型：挑出自报 90% 降雨的 10 天':'挑出所有预报 80% 降雨的 10 天',19.5,over?C.amber:C.cyan,680);
for(let d=0;d<10;d++){
const cx=136+(d%5)*120,cy=182+Math.floor(d/5)*112;
const isRain=d<rainCount,open=d<revealed;
const cCol=open?(isRain?C.blue:C.amber):C.grid;
full+=box(cx-46,cy-42,92,84,open?(isRain?'rgba(56,189,248,.16)':'rgba(251,191,36,.14)'):C.tint,12,cCol,open?2:1.2);
if(open){
full+=(isRain?cloudRain(cx,cy-6,.75):sunGlyph(cx,cy-6,.72))+tx(cx,cy+32,isRain?'下雨 ✓':'晴天',15,isRain?C.cyan:C.amber,680);
}else{
full+=tx(cx,cy-4,'第 '+(d+1)+' 天',15.5,C.sub,580)+tx(cx,cy+22,claim+'%',19,over?C.amber:C.cyan,700);
}
}
full+=box(726,74,412,294,C.card,18,C.grid,1.5)+tx(932,114,'自报把握 vs 真实发生',20,C.ink,660);
const curRain=Math.min(rainCount,revealed),actualPct=i===1?0:Math.round(curRain/10*100);
full+=tx(756,166,'模型自报平均把握',17,C.sub,580,'start')+tx(1108,166,claim+'%',24,C.blue,720,'end')+
beamGauge(756,194,352,claim/100,C.blue,15);
const actCol=over?'#F87171':C.green;
full+=tx(756,248,'实际下雨比例',17,C.sub,580,'start')+tx(1108,248,i===1?'待翻牌核对':actualPct+'%（'+curRain+'/10）',22,i===1?C.sub:actCol,720,'end')+
beamGauge(756,276,352,actualPct/100,actCol,15);
if(i>=2&&flipP>.8){
const vBg=over?'rgba(239,68,68,.18)':'rgba(16,185,129,.18)',vCol=over?'#F87171':C.green;
full+=box(756,312,352,40,vBg,20,vCol,1.8)+
tx(932,338,over?'高估 40 百分点 · 过度自信 ⚠':'自报 80% = 实下 80% · 校准准确 ✓',17.5,over?'#FCA5A5':'#6EE7B7',700);
}
}else{
const ox=166,oy=324,pw=474,ph=210;
const X=v=>ox+v*pw,Y=v=>oy-v*ph;
full+=box(84,68,612,312,C.card,16,C.grid,1.5);
for(let t0=0;t0<=1;t0+=.25){
full+=ln(X(t0),oy,X(t0),oy-ph,C.grid,1,.45,'4 4')+ln(ox,Y(t0),ox+pw,Y(t0),C.grid,1,.45,'4 4');
full+=tx(X(t0),oy+20,Math.round(t0*100)+'%',14,C.sub,540)+tx(ox-12,Y(t0)+5,Math.round(t0*100)+'%',14,C.sub,540,'end');
}
full+=arrow(ox,oy,ox+pw+18,oy,C.edge,2)+arrow(ox,oy,ox,oy-ph-18,C.edge,2)+
tx(ox+pw/2,369,'模型自报把握分 →',15,C.sub,580)+tx(ox+14,94,'↑ 实际下雨比例',15,C.sub,600,'start');
const drawP=seg(p,.06,.75);
full+=ln(X(0),Y(0),mix(X(0),X(1),drawP),mix(Y(0),Y(1),drawP),C.green,3.2,.95,'7 5')+
tx(X(.8),Y(.88),'45° 完美校准线',16,C.green,680);
[[.2,.21],[.5,.49],[.8,.80],[.9,.89]].forEach(([a,b])=>full+=fade(circ(X(a),Y(b),7.5,C.green,1,'#FFF',1.8),drawP));
const badPts=[[.2,.18],[.5,.38],[.8,.52],[.9,.50]];
full+=fade(plotLine(badPts.map(([a,b])=>[X(a),Y(b)]),'#F87171',3.2),drawP);
badPts.forEach(([a,b])=>full+=fade(circ(X(a),Y(b),7.5,'#F87171',1,'#FFF',1.8),drawP));
full+=box(734,68,402,306,C.card,16,C.grid,1.5)+
tx(935,112,'读懂校准曲线',21,C.ink,700)+
box(762,138,346,72,'rgba(16,185,129,.14)',12,C.green,1.6)+tx(935,168,'贴近绿斜线 · 校准良好 ✓',18,C.green,680)+tx(935,194,'说 80% 把握，就真有八成对',15.5,C.ink,560)+
box(762,226,346,72,'rgba(239,68,68,.14)',12,'#F87171',1.6)+tx(935,256,'跌在红线下方 · 过度自信 ⚠',18,'#FCA5A5',680)+tx(935,282,'嘴上喊 90%，实际只对一半',15.5,C.ink,560)+
tx(935,342,'必要时可用温度缩放等方法校正分数',15.5,C.cyan,620);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,5.2);
function stem(x,y,u,v,q,c=C.cyan){
const d='M'+x+' '+y+'C'+mix(x,u,.48)+' '+y+' '+mix(x,u,.52)+' '+v+' '+u+' '+v;
let h=path(d,c,2,.3);
if(q>0)h+='<path d="'+d+'" pathLength="1" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-dasharray="1" stroke-dashoffset="'+(1-r2(q))+'"/>';
return h
}
/* 工具衔接与对照：出游小助手三环串联（青城山错听成青岛 → 查错天气 → 错推雨衣 → 回溯定错纠偏） */
exhibit('pipeline','工具衔接与误差传递 · 前一环听错地名，顺着链条放大成错穿衣建议',
'说出目的地 听错地名 查错天气 倒查定位 更正重跑',
['你对出游小助手说周末去青城山，任务要串联语音转地名、查天气、出穿衣建议三环。','第一环语音识别把青城山听成了青岛，把错误地名青岛交给了下一环。','天气与穿衣两环本身没坏，却照着青岛查出大雨降温，连带错推你带厚雨衣。','别急着改穿衣模块：顺着交接日志往前倒查，立刻锁定第一环地名听错。','把第一环地名纠回青城山重跑后两环，查出青城山晴天，穿衣建议恢复正常薄外套。'],
(i,p,t)=>{
const heads=[
'1. 周末出游三环流水线：语音转地名 → 查询天气 → 推荐穿衣带伞',
'2. 第一环出错：语音把青城山错听成了青岛，直接传给下一环',
'3. 错误顺链放大：天气模块忠实查了青岛大雨，推荐模块跟着错推厚雨衣',
'4. 顺着中间交接记录往前倒查：锁定病根在第一环地名听错',
'5. 更正第一环为青城山重跑全链：查出青城山晴天，改推轻便薄外套 ✓'
];
let full=tx(600,38,heads[i],19.5,C.ink,660);
const fixed=i===4,bad=i>=1&&i<=3;
const cards=[
{x:70,t:'第 1 环 · 语音转地名',inTxt:'原话：周末去青城山',outTxt:i===0?'准备识别…':fixed?'更正：青城山 ✓':'误转：青岛 ×',c:i===0?C.cyan:fixed?C.green:'#F87171'},
{x:446,t:'第 2 环 · 查询天气',inTxt:i<2?'等待地名输入':fixed?'输入：青城山':'输入：青岛（错）',outTxt:i<2?'待查询':fixed?'青城山 · 晴 24℃ ✓':'青岛 · 大雨 14℃',c:i<2?C.grid:fixed?C.green:C.amber},
{x:822,t:'第 3 环 · 穿衣建议',inTxt:i<2?'等待天气输入':fixed?'输入：晴 24℃':'输入：大雨 14℃',outTxt:i<2?'待生成':fixed?'轻便薄外套 ✓':'请带厚雨衣 ⚠',c:i<2?C.grid:fixed?C.green:'#F87171'}
];
cards.forEach((cd,k)=>{
const act=i===0?k===0:i===1?k<=1:true;
const vis=i===4?seg(p,k*.15,.45+k*.15):1;
full+=fade(box(cd.x,96,308,218,C.card,16,act?cd.c:C.grid,act?2.2:1.3)+
box(cd.x+16,114,276,34,act?cd.c:C.grid,10,'none',0,.16)+tx(cd.x+154,137,cd.t,16.5,act?cd.c:C.sub,700)+
tx(cd.x+154,186,cd.inTxt,16,C.sub,580)+ln(cd.x+32,210,cd.x+276,210,C.grid,1.2)+
tx(cd.x+154,256,cd.outTxt,20,act?cd.c:C.sub,700),vis);
if(k<2){
const q=i===1&&k===0?seg(p,.1,.65):i===2?seg(p,.1+k*.2,.55+k*.2):i===4?seg(p,.1+k*.2,.5+k*.2):i>=2?1:0;
full+=channelPath([[cd.x+314,205],[cards[k+1].x-6,205]],fixed?C.green:bad?C.amber:C.cyan,q,3);
}
});
if(i===3){
const bp=seg(p,.08,.76);
full+=channelPath([[976,320],[976,356],[224,356],[224,320]],'#F87171',bp,3)+
fade(box(430,338,340,34,C.stage,17,'#F87171',1.6)+tx(600,361,'沿数据链回溯：定位第一环听错地名 ✓',15.5,'#FCA5A5',700),bp);
}else{
const foot=['后环完全信任前环输出','错误地名已进入流水线','后两环没坏，却照错输入算偏了','','关键地名加人工确认口才能治本 ✓'][i];
if(foot)full+=box(340,340,520,36,C.card,18,fixed?C.green:C.grid,1.4)+tx(600,364,foot,16.5,fixed?C.green:C.sub,640);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,5.18);
const shadeResults=[
{system:'IBM',miss:[0,1,0,1],errors:[94,38,21,1]},
{system:'Microsoft',miss:[6,18,1,0],errors:[55,18,5,0]},
{system:'Face++',miss:[13,25,0,1],errors:[89,2,29,3]}
].map(row=>{
const total=ns=>ns.reduce((a,b)=>a+b,0);
const n=[271,318,296,385].map((m,j)=>m-row.miss[j]);
const count=[total(n),...n],wrong=[total(row.errors),...row.errors];
const v=count.map((m,j)=>Number((100*wrong[j]/m).toFixed(1)));
return {...row,v,count,wrong}
});
const shadeGroups=['总体','较深肤色女性组','较深肤色男性组','较浅肤色女性组','较浅肤色男性组'];
exhibit('fairness','算法偏见 · 一个总体错误率会掩盖分组悬殊差距',
'明确范围 计算总体 分组检查 比较差距 核查原因',
['2018 年研究评测商业人脸性别分类系统：测的是系统表现，不是人群能力差异。','该系统在 1,270 张照片中检出 1,268 张，分错 154 张，总体错误率约 12.1%。','把同一次测试拆成四组，分别拿各组分错张数除以本组检出张数算错误率。','较深肤色女性组错 94/271（34.7%），较浅肤色男性组错 1/384（0.3%），差 34.4 百分点。','分组悬殊差距提示公平性隐患，仍须深查数据、光照与模型原因，不能推断今日系统。'],
(i,p,t)=>{
const set=shadeResults[0],{v,count,wrong}=set,miss=set.miss.reduce((m,n)=>m+n,0);
const total=count[0]+miss,rate=j=>v[j].toFixed(1)+'%';
let g='';
if(i<2){
if(!i){
g=tx(350,38,'测试对象：2018 年人脸分类系统（非人群能力）',22,C.sub,560);
g+=actor(113,162,65,C.blue,total.toLocaleString('en-US'),27)+tag(113,287,'张照片',C.ink,24);
for(let j=0;j<2;j++){
const y=j?242:102,c=j?C.amber:C.green,q=seg(p,.22*j,.51+.22*j);
g+=channelPath([[190,162],[263,162],[315,y],[377,y]],c,q);
g+=fade(tx(409,y+9,j?'未检出 '+miss+' 张':'检出人脸 '+count[0]+' 张',25,c,600,'start'),q)
}
}else{
const q=seg(p,.06,.58);
g+=tag(345,51,'只核对检出人脸的 1,268 张照片',C.ink,25);
g+=box(39,133,616,49,C.track,10)+box(39,133,616*wrong[0]/count[0]*q,49,C.amber,9);
g+=fade(tx(40,112,'分错 '+wrong[0]+' 张',23,C.amber,590,'start')+tx(654,112,'分对 '+(count[0]-wrong[0])+' 张',23,C.blue,580,'end'),q);
g+=fade(tx(345,263,wrong[0]+' ÷ '+count[0]+' ≈ '+rate(0),31,C.ink,660),seg(p,.38,.77))
}
}else{
const X=n=>232+318*n/40;
for(let n=0;n<=40;n+=10){
const x=X(n);
g+=ln(x,44,x,307,C.grid,1.1,.69,'3 5')+tag(x,28,n+'%',C.sub,19)
}
shadeGroups.forEach((name,j)=>{
const y=75+54*j,focus=j===1||j===4,c=!j?C.blue:focus&&i===3?C.amber:C.cyan;
const a=j?seg(t,2+(j-1)*.09,2.42+(j-1)*.09):1;
g+=tx(15,y+6,name,22,C.ink,550,'start')+ln(X(0),y-2,X(40),y-2,C.grid,1.5,.85);
g+=fade(ln(X(0),y-2,X(v[j]*a),y-2,c,5.8,.84)+circ(X(v[j]*a),y-2,7,c,1,C.base,2),a);
const lbl=j===1||j===4?wrong[j]+'/'+count[j]+' '+rate(j):rate(j);
g+=fade(tx(688,y+6,lbl,j===1||j===4?18.5:21,c,620,'end'),seg(a,.65,1))
});
if(i===3){
const q=seg(p,.06,.68);
g+=channelPath([[X(v[4]),285],[X(v[4]),257],[X(v[1]),257],[X(v[1]),139]],C.amber,q,1.7);
g+=fade(light(X(v[1]),127,C.amber,4)+light(X(v[4]),289,C.amber,4),q)
}
}
return {panel:g,heading:'2018 年公开研究 · 人脸分类系统分组错误率',report:['系统测试范围','总体分错比例','深肤色女性组','高低两组相差','测试局限提醒'][i],
focus:[total.toLocaleString('en-US')+' 张',rate(0),[rate(1),C.amber],(v[1]-v[4]).toFixed(1)+' 个百分点','特定年份与系统'][i],
note:['各组用分错数除以本组检出数','不计未检出人脸的 2 张',wrong[1]+' / '+count[1]+' 错判',rate(1)+' 减 '+rate(4)+'（均测系统）','须深查数据、光照与模型条件'][i]}
},3.95,5.3);
function fileGlyph(x,y,s,c=C.cyan,sound=true){
let h=shape('M-48 -62H9L48 -24V63H-48Z',C.card,c,2.3)+path('M9 -62V-24H48',c,2.3);
if(sound)h+=[7,16,12,25,8,18,11].map((v,j)=>ln(-30+j*10,16-v,-30+j*10,16+v,c,4)).join('');
else h+=path('M-28 0H26M-28 20H16M-28 37H19',c,3);
return put(h,x,y,s)
}
exhibit('copies','数据的去向 · 独立副本不会随原件删除自动消失',
'本机保存 复制文件 两处独立 删除原件 检查副本',
['先把一段录音保存在本机，此时图里只有这一份原始文件。','复制到共享目录后，会在另一处写入一份彼此独立的副本。','本机和共享目录现在各存一份独立文件，两处都要妥善保管。','现在只删除本机那份原件，共享目录里的独立副本仍然完好保留。','清理数据要沿流向逐处核查权限与留存副本；同步目录的删除规则另当别论。'],
(i,p,t)=>{
const a=seg(t,1.04,1.68),d=seg(t,3.06,3.45);
let g='';
for(let j=0;j<2;j++){
let x=135+j*423,c=j?C.purple:C.cyan;
g+=box(x-108,55,216,201,C.card,21,C.grid,1.4);
g+=tag(x,31,j?'共享目录':'本机文件',C.ink,23)+tag(x,297,j?(i===0?'还没有副本':a<1?'正在写入副本':d<1?'独立副本':'副本仍保留'):(d>=1?'已删除':'原件'),j?C.purple:d>=1?C.sub:C.cyan,22);
}
g+=fade(fileGlyph(135,157,1.05),1-d);
if(i===1)g+=fade(channelPath([[255,159],[442,159]],C.purple,a),1-seg(a,.76,1));
if(i)g+=fade(fileGlyph(135+423*a,157-56*Math.sin(a*Math.PI),1.05,C.purple),seg(a,0,.21));
if(i===2)g+=fade(tag(348,143,'分别',C.ink,24)+tag(348,182,'保存',C.ink,24),seg(p,.08,.53));
if(i===3)g+=fade(tag(345,155,'只删一处',C.amber,23),seg(p,0,.31));
if(i===4)g+=fade(tag(343,132,'副本仍可',C.amber,24)+tag(343,177,'被访问',C.ink,24),seg(p,.06,.52));
if(d>=.5)g+=fade(path('M114 135l42 44m0 -44l-42 44',C.sub,3),d);
if(i===4)g+=fade(box(447,52,222,207,'none',22,C.purple,2.5),seg(p,0,.33));
return {panel:g,heading:'独立复制 · 不自动同步',report:['可见文件','复制到另一处','两处各一份','图中还剩','核对保留范围'][i],
focus:['1 份','另存一份','2 份',['还有 1 份',C.purple],'共享目录'][i],note:['不统计其他备份','本机仍有原件','修改一份不会改变另一份','只删了本机文件','先查谁有权限和保留期限'][i]}
},3.86,4.7);
/* 信息失真：生字听写 APP 宣传缩水现形记（告别数字 2 和 3） */
exhibit('distort','信息失真 · 省掉样本与测试条件，会让局部高分被夸大失真',
'看原实验 删掉条件 夸大范围 对照原表 补回边界',
['生字听写 APP 内部小测：在安静书房里只测 50 个常见熟字，答对 48 个（96%）。','转述宣传时删掉熟字范围和安静环境，只留下一句醒目标语：正确率 96%。','再被层层夸大成任何生僻字、方言口音全都能 96% 听准，远远越过测试边界。','翻出原始测试单逐项对照：这 50 次测试根本没测生僻字，也没在嘈杂教室测过。','补回完整条件：仅在安静环境测 50 个常见熟字答对 48 个，换场景须另行实测。'],
(i,p,t)=>{
const heads=[
'1. 原始实验记录：安静书房 · 50 个小学二年级常见熟字 · 答对 48 个（96%）',
'2. 海报转述删掉限定条件：只剩孤零零一句正确率 96%，读者看不出测了什么',
'3. 越界夸大：把局部 96% 吹成所有生僻字和方言口音全拿高分',
'4. 翻出原实验记录逐行核对：生僻字和嘈杂教室其实压根没测过',
'5. 恢复完整边界：写清测了什么样本、在什么环境下测，数据才真实可信 ✓'
];
let full=tx(600,38,heads[i],19,C.ink,660);
const rows=[
['测试样本','50 个二年级常见熟字'],
['测试环境','安静书房 · 标准普通话'],
['实测结果','答对 48 / 50 = 96%']
];
rows.forEach(([k,val],idx)=>{
const yy=104+idx*88;
const cut=i===1&&idx<2,exag=i===2&&idx<2,ok=i>=3;
const col=exag?'#F87171':cut?C.amber:ok?C.green:C.cyan;
const shown=cut?'（宣传中被悄悄删掉）':exag?(idx===0?'夸大为：所有生僻字与难词':'夸大为：任何方言与嘈杂环境'):val;
const phase=seg(p,.06+idx*.12,.45+idx*.12);
full+=box(66,yy-32,654,68,exag?'rgba(239,68,68,.14)':C.card,14,col,cut||exag||ok?2:1.4)+
box(82,yy-16,134,36,col,9,'none',0,.16)+tx(149,yy+8,k,16.5,col,700)+
fade(tx(236,yy+8,shown,19,cut?C.sub:exag?'#FCA5A5':C.ink,640,'start'),i===0||cut||exag||i===3?phase:1);
if(cut)full+=ln(234,yy+2,234+360*phase,yy+2,C.amber,2.6,.85);
if(ok)full+=fade(tx(694,yy+9,'✓',22,C.green,740,'end'),phase);
});
const rCol=i===2?'#F87171':i===1?C.amber:i>=3?C.green:C.cyan;
full+=box(756,72,380,268,C.card,16,rCol,1.9);
const rLines=[
['真实实验结论','48 / 50 = 96%','样本与环境清清楚楚'],
['断章取义风险','只剩 96%','看不到测了多少、难不难'],
['严重失真 ⚠','证据不足 ×','未测生僻字与真实嘈杂教室'],
['核对原件还原','已找回两条边界','明确只代表常见熟字小测'],
['规范表述范例 ✓','96%（附完整前提）','安静书房 50 熟字实测结果']
][i];
full+=tx(946,134,rLines[0],20,C.sub,640)+tx(946,208,rLines[1],28,rCol,740)+tx(946,282,rLines[2],17.5,C.ink,580);
full+=tx(600,374,'看到任何亮眼百分数，务必先核清两项前提：测试样本量与难度、以及真实运行环境',16,C.sub,560);
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,5.0);
function parallelStage(phase,progress){
const cores=phase===1?1:4;
const step=phase>=3?3:Math.min(12/cores,Math.floor(seg(progress,.02,.63)*12/cores));
return {cores,step,done:cores*step}
}
exhibit('parallel','并行计算 · 独立运算可多单元同时做，顺序依赖必须等待',
'独立任务 逐个计算 同时计算 汇总结果 有先后时',
['有 12 组互不依赖的乘法运算，每组耗时相同，先对比串行与并行轮次。','只有一个计算单元时按顺序排队，一次做一组，一共需要 12 轮。','交给四个计算单元同时算，一轮完成四组，暂不计分派汇总只需 3 轮。','各单元算完还要汇总：搬运数据、分派任务和汇总结果都会占额外时间。','如果下一步必须用到上一步算出的数字，前后依赖就必须按顺序等待。'],
(i,p)=>{
let g='';const {step,done}=parallelStage(i,p);
if(!i){
for(let j=0;j<12;j++){
const y=62+95*Math.floor(j/4),x=96+j%4*164;
g+=fade(cardText(x,y,128,(j+1)+' × 2',C.cyan,23,C.grid,57),seg(p,j*.034,.27+j*.034))
}
}else if(i===1||i===2){
const columns=i===1?12:3;
for(let j=0;j<12;j++){
const x=i===1?44+j*55:237+j%columns*130,y=i===1?157:64+67*Math.floor(j/columns);
const hot=j%columns<step;
const a=i===1?j+1:Math.floor(j/columns)+4*(j%columns)+1;
g+=cardText(x,y,i===1?49:96,hot?(2*a):a+'×2',hot?C.green:C.sub,i===1?18:22,hot?C.green:C.grid,47);
if(step>0&&j%columns===step-1)g+=ln(x-(i===1?19:36),y+29,x+(i===1?19:36),y+29,C.green,3.2)
}
if(i===2){
[0,1,2,3].forEach(j=>g+=tx(48,72+j*67,'单元 '+(j+1),22,C.sub,560,'start'));
for(let j=0;j<3;j++)g+=tx(237+j*130,23,'第 '+(j+1)+' 轮',18,C.sub)
}else g+=tag(345,79,'按顺序排队：做完上一组再算下一组',C.ink,23)+tag(345,246,step?'第 '+step+' 轮　已算完 '+done+' 组':'每轮只算一组',C.sub,23)
}else if(i===3){
for(let j=0;j<4;j++){
const y=51+72*j;
g+=cardText(161,y,201,[j+1,j+5,j+9].map(q=>q*2).join('、'),C.green,23)
+stem(264,y,499,155,seg(p,.07,.64),C.cyan)
}
g+=actor(564,155,63,C.cyan,'汇总',23)+fade(tag(493,274,'还要花时间',C.sub,23),seg(p,.53,.76))
}else{
g+=tag(342,47,'从 1 开始，每一步都把前一项乘 2',C.ink,23);
for(let j=0;j<5;j++){
const q=seg(p,.13*(j-1),.13*j);
if(j>0)g+=wire(103+142*(j-1),166,164+142*(j-1),166,q);
g+=actor(62+142*j,166,37,j===0||q===1?C.cyan:C.sub,j===0||q===1?2**j:'?',25)
}
g+=tag(341,276,'先有 2，才能算 4',C.sub,22)
}
return{panel:g,heading:['每组都算一个数乘以 2','一个单元','四个单元','收回四份结果','有先后顺序的运算'][i],
report:['互不依赖','完成 '+done+' 组','完成 '+done+' 组','需要考虑的时间','同一条计算链'][i],
focus:['12 组','已用 '+step+' 轮',['已用 '+step+' 轮',C.green],'额外开销','必须等待'][i],
note:['每组用时相同','一个单元逐组处理','理想情况不含额外开销','真实设备还要传送数据','有依赖的部分难以并行'][i]}
},2.87,5,['GPU 擅长让很多计算同时进行。用 12 组乘法看看原理。','把 12 组运算排成一列。','让四个单元各分到三组运算。',null,null])
const kilowatts=[.1,.3],hours=[2,1],kwh=(i,t)=>r2(kilowatts[i]*Math.min(hours[i],t));
exhibit('energy','能耗比较 · 总用电由功率乘以时间决定，更快未必更省电',
'统一任务 比功率 经过一小时 完成任务 比较总用电',
['甲乙两台设备完成同一批图像识别且效果相当，假设甲用 2 小时、乙用 1 小时。','假设功率全程稳定：甲功率 0.1 千瓦，乙功率 0.3 千瓦（为甲的三倍）。','运行 1 小时后，甲耗电 0.1 度、乙耗电 0.3 度，此时乙已经完成任务。','乙停机后，甲继续运行第 2 小时，完工累计耗电 0.2 度。','乙虽然用时减半，总耗电反而比甲多 0.1 度：比较能耗必须合算功率与时间。'],
(i,p,t)=>{
const h=Math.round(10*(seg(t,2,2.68)+seg(t,3,3.68)))/10;
let g='';
if(!i){
g=tag(342,42,'相同的工作，做到同样的质量',C.ink,24);
for(let j=0;j<2;j++){
const y=118+113*j,c=j?C.amber:C.cyan;
g+=tag(74,y+8,'设备'+'甲乙'[j],c,25)+ln(165,y,565,y,C.grid,3);
for(let n=0;n<9;n++){
const z=seg(p,.045*n,.28+.045*n);
g+=box(169+44*n,y-20,35,40,C.card,6,c,1,.29+.71*z)+fade(ln(177+44*n,y,195+44*n,y,c,4),z)
}
g+=fade(path('M594 '+(y-1)+'l9 10 21 -23',C.green,4),seg(p,.61,.79))
}
g+=tag(355,310,'比较整台设备的总用电量',C.sub,22)
}else{
const base=232,side=60;
g+=tag(342,31,i===1?'每列 1 小时，1 千瓦时就是 1 度电':'功率 × 时间 = 用电量　每格 0.1 度',C.ink,23);
for(let j=0;j<2;j++){
const x=j?514:161,power=kilowatts[j],c=j?C.amber:C.cyan;
const duration=Math.min(hours[j],h),sw=i===1?1:duration;
const blocks=Math.round(power*10);
const left=x-side*(i===1?1:hours[j])/2;
g+=tx(x,75,'甲乙'[j]+'　'+power.toFixed(1)+' 千瓦',24,c,610);
for(let m=0;m<blocks;m++)for(let n=0;n<(i===1?1:hours[j]);n++){
const l=left+n*side,y=base-44*(m+1);
g+=box(l+2,y+2,side-4,40,C.card,6,C.grid,1.4);
const r=i===1?seg(p,.08*m,.3+.08*m):clamp(sw-n);
if(r>.003){
g+=box(l+2,y+2,r*(side-4),40,c,6,'none',0,.76)+ln(l+6,y+6,l+6+44*r,y+6,C.ink,1.6,.66)
}
}
if(i>=2){
g+=tx(x,269,duration.toFixed(2)+' 小时',22,C.sub,540)+tx(x,312,kwh(j,h).toFixed(2)+' 度',27,c,650);
if(duration>=hours[j]&&i<4)g+=fade(path('M'+(x+91)+' 257l7 7 14 -17',C.green,3.7),seg(p,.60,.85))
}else g+=tag(x,282,'每小时 '+power.toFixed(1)+' 度',c,24)
}
if(i===4){
const q=seg(p,.04,.63);
g+=fade(tag(339,159,'乙多用',C.sub,23)+tag(339,206,'0.1 度',C.amber,28),q);
g+=channelPath([[392,141],[469,120]],C.amber,q)
}
}
return{panel:g,heading:'同一批图像识别任务 · 用电计算题',report:['比较前提','乙的功率','乙完成任务','甲完成任务','乙多用的电'][i],
focus:['同一任务','甲的 3 倍','0.3 度','0.2 度',['0.1 度',C.amber]][i],note:['质量和测量范围一致','0.3 ÷ 0.1 = 3','0.3 千瓦 × 1 小时','0.1 千瓦 × 2 小时','0.3 − 0.2 = 0.1'][i]}
},3.93,5.0,['先把要比较的工作和测量范围定下来。','看看每台设备持续运行一小时会用多少电。','现在让两台设备同时开始。','第二小时，只有甲还在工作。','两台都完成了，数一数哪边的格子多。'])

const taskList=[4,7,2],countMatches=k=>taskList.slice(0,k).filter(x=>x>5).length;
exhibit('sequence','顺序、条件与循环 · 按先后、判断与重复规则执行计数',
'从零开始 读取4 读取7 读取2 结束循环',
['依次读取 4、7、2，每遇到一个大于 5 的数就把计数器加 1。','先读第一个数 4，4 不大于 5，计数保持为 0。','再读第二个数 7，7 大于 5 条件成立，计数从 0 变为 1。','最后读第三个数 2，2 不大于 5，保留已有计数 1 而不清零。','列表已无下一个数，循环自动结束，输出最终计数 1。'],
(i,p)=>{
let g='';const k=clamp(i-1,0,2),on=i>0&&i<4,step=on?seg(p,.06,.38):0;
const stop=i===4?3:i===0?0:k+Number(p>.35),total=countMatches(i===4?3:i===0?0:k+Number(p>=.56));
taskList.forEach((n,j)=>{
const c=on&&j===k?C.cyan:j<stop?(n>5?C.green:C.sub):C.grid;
g+=cardText(120+j*120,69,88,n,on&&k===j?C.cyan:C.ink,31,c,70);
if(j<stop)g+=tag(121+j*120,143,n>5?'加 1':'不加',n>5?C.green:C.sub,21)
});
const judged=on&&p>.35;
g+=cardText(235,231,298,on?'判断：'+taskList[k]+' > 5'+(judged?(taskList[k]>5?' → 是':' → 否'):''):i===0?'判断条件：数 > 5':'列表已全部读完',judged&&taskList[k]>5?C.green:C.ink,23,judged&&taskList[k]>5?C.green:C.blue);
if(on)g+=channelPath([[121+120*k,155],[121+120*k,196]],C.cyan,step);
g+=channelPath([[387,231],[496,231]],taskList[k]>5?C.green:C.blue,on?seg(p,.31,.56):i===4?1:0);
g+=actor(574,229,57,total?C.green:C.blue,total,34)+tag(574,133,'计数',C.sub,22);
if(on&&i<3)g+=fade(channelPath([[643,229],[676,229],[676,16],[121+120*i,16],[121+120*i,33]],C.blue,seg(p,.59,.9),2.6),seg(p,.5,.62));
return{panel:g,heading:'顺序取数 → 判断条件 → 循环检查',report:['当前计数','4 没有超过 5','7 超过 5','2 没有超过 5','最后计数'][i],focus:[total+'',[total+'　不加',C.sub],[total+'　加一次',C.green],'1　保留',['1 次',C.green]][i],note:['还有三个数','继续看下一个','只要满足条件就加一','已经没有下一个数','循环到此结束'][i]}
},2.94,4.55,['在 4、7、2 里，数一数有几个数大于 5。','先看第一个数。','取出第二个数和 5 比较。','最后一个数会改变计数吗？','已经没有下一个数，读出结果。'])
function flowerBallot(k){
const test=irisMM[90],distances=[];
for(let j=50;j<150;j++){
if(j===90)continue;
const row=irisMM[j],dx=row[2]-test[2],dy=row[1]-test[1];
distances.push({id:j+1,kind:row[4]===1?'甲':'乙',petal:row[2],sepal:row[1],dx,dy,squared:dx*dx+dy*dy})
}
distances.sort((a,b)=>a.squared-b.squared||a.id-b.id);
const take=distances.slice(0,k),a=take.filter(n=>n.kind==='甲').length;
return{take,list:distances.slice(0,5),a,b:k-a,guess:2*a>k?'甲':'乙',truth:test[4]===1?'甲':'乙',limit:take[take.length-1].squared,
petal:test[2],sepal:test[1]}
}
const nearState=(v=4)=>({toA:Math.abs(v-3),toB:Math.abs(v-6),win:v<4.5?'甲':v>4.5?'乙':'同样近'});
/* 最近邻：水果摊脆苹果 vs 香梨二维甜度与脆度邻居投票（彻底告别鸢尾花） */
exhibit('near','最近邻 · 按甜度与脆度请最近 K 颗水果投票',
'果盘定位 看最近1颗 看最近3颗 看最近5颗 核对真品种',
['把已知脆苹果和香梨按甜度与脆度画在二维果盘上，藏起中间白色菱形待猜新果的品种。','K 等于 1：只看离它最近的 1 颗是偏脆的香梨，模型随之猜成香梨。','K 等于 3：把圆圈扩大包进最近 3 颗，里面苹果占 2 票、香梨 1 票，多数票改判苹果。','K 等于 5：继续扩圈看最近 5 颗，苹果 4 票对香梨 1 票，继续稳稳判成苹果。','揭晓真实标签：这颗新果确实是脆苹果；K 值过小易受单个特例干扰，须用验证选定。'],
(i,p)=>{
const k=[0,1,3,5,5][i],row=flowerBallot(k||1);
const last=i<=1?0:Math.sqrt(flowerBallot(i===2?1:i===3?3:5).limit);
const t=seg(p,.06,.65),d=k?mix(last,Math.sqrt(row.limit),t):0;
const cx=340,cy=206,r=41;
const heads=[
'1. 水果摊二维果盘：按甜度与脆度摆好已知苹果（蓝圆）与香梨（紫方），中间白菱是待猜新果',
'2. K = 1（只听最近 1 颗）：恰好紧挨着一颗偏脆香梨 → 投票猜成香梨',
'3. K = 3（扩大到最近 3 颗）：2 颗苹果 vs 1 颗香梨 → 多数票反转改判脆苹果',
'4. K = 5（扩大到最近 5 颗）：4 颗苹果 vs 1 颗香梨 → 稳稳判成脆苹果',
'5. 揭晓答案：实为脆苹果 ✓ —— 单个近邻易被特例带偏，选 K 须靠多样本验证'
];
let full=tx(600,38,heads[i],19,C.ink,660);
full+=box(64,72,562,296,C.card,16,C.grid,1.5);
for(let dl=-3;dl<=3;dl++){
const X=cx+dl*r,Y=cy-dl*r;
full+=ln(X,82,X,332,C.grid,1,.6,'4 5')+ln(206,Y,474,Y,C.grid,1,.6,'4 5');
}
full+=tx(340,358,'甜度得分 →',15.5,C.sub,560)+tx(136,206,'↑ 脆度得分',15.5,C.sub,560);
if(k){
full+=circ(cx,cy,d*r+2,C.cyan,.09,C.cyan,2.4);
}
row.list.forEach(v=>{
const ax=cx+v.dx*r,ay=cy-v.dy*r,yes=k&&Math.sqrt(v.squared)<=d+.001,isApple=v.kind==='甲',col=isApple?C.cyan:C.purple;
if(yes)full+=ln(cx,cy,ax,ay,col,2.4,.9,'5 4');
full+=isApple?circ(ax,ay,10,col,!k||yes?1:.28,'#FFF',yes?1.6:0):box(ax-9.5,ay-9.5,19,19,col,4,'#FFF',yes?1.6:0,!k||yes?1:.28);
});
full+=put(shape('M0 -13L13 0L0 13L-13 0Z','#FFF',C.stage,2.2),cx,cy)+tx(cx-18,cy-12,'待猜果',15,'#FFF',700,'end');
full+=box(658,72,480,296,C.card,16,i===4?C.green:C.grid,i===4?2:1.5)+
circ(736,112,9,C.cyan)+tx(756,118,'脆苹果（已知）',16.5,C.cyan,640,'start')+
box(938,103,18,18,C.purple,3)+tx(968,118,'香梨（已知）',16.5,C.purple,640,'start')+
ln(684,142,1112,142,C.grid,1.3);
if(!k){
full+=tx(898,208,'按直线距离找最像的邻居',21,C.ink,680)+tx(898,262,'观察邻居数量 K 从 1 → 3 → 5 怎样改写投票',17,C.cyan,600);
}else if(i===4){
[['看最近 1 颗','猜香梨 ×',C.amber],['看最近 3 颗','2 ∶ 1 猜脆苹果 ✓',C.cyan],['看最近 5 颗','4 ∶ 1 猜脆苹果 ✓',C.green]].forEach(([a,b,c],j)=>{
const yy=188+j*54;
full+=box(696,yy-22,404,40,C.tint,10,c,1.4)+tx(720,yy+5,a,17.5,C.ink,620,'start')+tx(1078,yy+5,b,18,c,700,'end');
});
}else{
const winApple=row.guess==='甲',wCol=winApple?C.cyan:C.purple;
full+=tx(898,186,'当前圈内最近 '+k+' 颗邻居投票',19,C.sub,620)+
tx(898,242,'脆苹果 '+row.a+' 票　∶　香梨 '+row.b+' 票',24,C.ink,700)+
fade(box(768,282,260,46,winApple?'rgba(56,189,248,.18)':'rgba(189,168,255,.18)',23,wCol,2)+tx(898,312,'多数票判定：'+(winApple?'脆苹果':'香梨'),20,wCol,720),seg(p,.48,.82));
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,5.2);
const squareLoss=(guess,truth=6)=>(guess-truth)**2;
function lossPlane(x,y,n,size,phase,color){
const a=size*n,open=clamp(phase),h=a*open;
if(!a||!h)return '';
let g=box(x-a,y,a,h,color,3,'none',0,.09);
for(let r=0;r<Math.ceil(n);r++)for(let c=0;c<Math.ceil(n);c++){
const w=Math.min(size,a-c*size),z=Math.min(size,h-r*size);
if(z<6||w<6)continue;
const u=x-c*size-w+3,v=y+r*size+3;
g+=box(u,v,w-6,z-6,color,5,color,1.4,.28)+ln(u+4,v+2,u+w-10,v+2,C.ink,1.8,.62);
if(w>35&&z>36)g+=tx(u+w/2-3,v+z/2+6,'1',24,C.ink,570,'middle',seg(z,36,51));
}
return g+path('M'+(x-a)+' '+y+'v'+r2(h)+'h'+r2(a)+'v-'+r2(h),color,2.3)
}
exhibit('loss','损失函数 · 用误差平方的面积量化预测偏离程度',
'定目标 量差距 画正方形 改预测 比面积',
['真实目标是 6，模型第一次预测 4，先把两个数标在同一把刻度尺上。','4 减 6 得负 2，负号表示猜小了，预测和目标相隔 2 格。','用差距 2 格作边长画正方形，面积占 4 小格，平方损失等于 4。','把预测调到 5，离目标 6 只差 1 格，对应正方形面积立刻缩成 1 格。','差距减半而平方损失降为四分之一；偏得越远惩罚越重（本例为平方损失示意）。'],
(i,p,t)=>{
let g='';
const u=seg(t,3.04,3.66),guess=i<3?4:5,dist=6-guess;
const color=i<=2?C.cyan:C.green;
if(i<4){
const X=j=>53+73*j,y=135,mark=mix(4,5,u),a=X(mark),b=X(6),phase=seg(t,2.04,2.7);
if(phase>0)g+=lossPlane(b,y+5,6-mark,73,phase,color);
for(let j=0;j<=8;j++){
const x=X(j),c=j===6?C.green:Math.abs(j-mark)<.4?C.amber:C.sub;
g+=ln(x,y-8,x,y+6,c,2.1,.7)+tx(x,y-20,j,23,c,600)
}
g+=ln(X(0),y,X(8),y,C.sub,1.9,.64);
g+=tx(b+31,49,'目标 6',25,C.green,615)+tx(a-33,49,'预测',25,C.amber,620);
g+=ln(a,59,a,82,C.amber,2.3)+ln(b,59,b,82,C.green,2.3);
if(i>=1){
const progress=seg(t,1.03,1.56);
g+=channelPath([[b,74],[a,74]],C.amber,progress,3.1);
g+=ln(a,y,b,y,C.amber,4.3,progress);
const e=seg(t,1.53,1.82)*(i===3?seg(p,.55,.79):1);
g+=fade(tx(165,216,'相差 '+dist+' 格',28,color,650)+tx(165,272,guess+' − 6 = −'+dist,26,C.ink,535),e);
if(i>=2)g+=fade(tag(b+83,211,'边长 '+dist,color,22),phase*e)
}else g+=tx(340,237,'量出预测 4 与目标 6 相隔的格数',26,C.sub,520);
g+=light(b,y,C.green,5.8)+light(a,y,C.amber,5.8);
}else{
const q=seg(p,.08,.55);
for(let k=0;k<2;k++){
const x=k?521:176,side=2-k,c=k?C.green:C.cyan;
g+=tag(x,44,'预测 '+(4+k)+'　差 '+side+' 格',C.ink,24);
g+=lossPlane(x+32*side,218-64*side,side,64,1,c);
g+=fade(tx(x,284,side+' × '+side+' = '+squareLoss(4+k),29,c,625),q)
}
g+=channelPath([[278,156],[420,156]],C.sub,q);
g+=fade(tag(348,134,'差距减半',C.sub,22),q)
}
return {panel:g,heading:i===4?'每个小格算 1 份损失':'要猜的数是 6',report:['第一次预测','预测减目标','差值乘自己','差值乘自己','平方损失'][i],
focus:['猜 4','4 − 6 = −2','(−2)² = 4','(−1)² = 1',['4 → 1',C.green]][i],
note:['稍后用同一把尺再量一次','负号表示预测偏低','看正方形的面积','差距变成 1 格','这种计分会加重较大的错误'][i]}
},2.96,4.95,['比较两次预测，先看第一次猜得怎样。','从 6 出发，走到 4。','用这 2 格作边长，向下画正方形。','预测点从 4 移到 5。','两个正方形各占多少格？'])

/* 校园气象站 16 小时逐时气温曲线有损压缩（彻底告别“你好”音频 16 峰值） */
function blockAverage(values,size){
const out=[];for(let i=0;i<values.length;i+=size){const s=values.slice(i,i+size);out.push(s.reduce((a,b)=>a+b,0)/s.length)}
return out
}
const tempHourly=[21,22,24,25, 27,30,36,31, 29,28,27,26, 24,23,22,21];
const tempBlocks=blockAverage(tempHourly,4);
exhibit('compress','数据流与有损压缩 · 每四小时只存均值会抹平正午高温尖峰',
'16小时实测 分成四组 只存均值 展开难复原 高温峰丢失',
['校园气象站连续 16 小时逐时记录操场气温，正午 13 点冲到了 36 度高温尖峰。','为节省传输流量，把相邻每 4 小时的温度划成一组，一共分成 4 组。','每组只上传 1 个平均值（16 个数缩成 4 个数，省下四分之三流量）。','展开画回曲线时无法反推原值：27、30、36、31 的均值是 31，四小时全是 31 的均值也是 31。','把原橙色曲线叠上来对比可见：正午 36 度高温预警尖峰被彻底压平丢失。'],
(i,p,t)=>{
const heads=[
'1. 校园气象站连续 16 小时逐时气温：正午出现 36℃ 高温尖峰',
'2. 为省无线流量，每相邻 4 小时划为一组（共 4 组）',
'3. 有损压缩：每组只传 1 个平均值，16 个读数缩成 4 个数',
'4. 展开后猜不回原数：27/30/36/31 与全 31 的均值都是 31.0℃',
'5. 叠回原橙色曲线对比：正午 36℃ 高温尖峰被均值压平丢失 ⚠'
];
let full=tx(600,38,heads[i],19.5,C.ink,660);
const X=j=>114+j*44,Y=v=>312-(v-18)*11;
const q=seg(t,2,2.55);
const data=tempHourly.map((v,j)=>mix(v,tempBlocks[Math.floor(j/4)],q));
full+=box(64,74,736,288,C.card,16,C.grid,1.5);
if(i>=1)for(let k=0;k<4;k++)full+=box(94+k*176,92,168,236,C.tint,10,k===1?C.amber:C.grid,k===1?1.8:1.1,.55)+tx(178+k*176,348,'第 '+(k+1)+' 组（4小时）',14.5,k===1?C.amber:C.sub,600);
else full+=tx(432,348,'时间从早晨到夜间（每柱代表 1 小时实测气温 ℃）',16,C.sub,560);

if(i===2){
tempBlocks.forEach((v,k)=>{
for(let j=0;j<4;j++){
const x=mix(X(k*4+j),178+k*176,q),yy=Y(data[k*4+j]);
full+=ln(x,310,x,yy,C.cyan,4.5)+circ(x,yy,6,C.cyan);
}
full+=tx(178+k*176,Y(v)-18,v.toFixed(1)+'℃',19,C.cyan,700,'middle',q);
});
}else{
data.forEach((v,j)=>{
const raw=i===0?seg(p,.025*j,.35+.025*j):1,shade=i>2?C.cyan:j===6?C.amber:C.blue;
const x=i===3?mix(178+Math.floor(j/4)*176,X(j),seg(p,.04,.6)):X(j);
const yy=mix(312,Y(v),raw);
full+=box(x-7,yy,14,Math.max(2,312-yy),shade,4,'none',0,.36)+circ(x,yy,6.5,shade,raw);
if(j===6&&i<=1)full+=fade(tx(x,yy-16,'峰值 36℃',15.5,C.amber,720),raw);
});
full+=fade(plotLine(data.map((v,j)=>[X(j),Y(v)]),i>2?C.cyan:C.blue,2.8),i===3?seg(p,.48,.75):i===0?seg(p,.55,.85):1);
}
if(i===4){
const ov=seg(p,.08,.65);
full+=fade(plotLine(tempHourly.map((v,j)=>[X(j),Y(v)]),C.amber,3.2)+circ(X(6),Y(36),9,C.amber,1,'#FFF',2)+
box(X(6)+22,Y(36)-18,184,30,'rgba(245,158,11,.2)',15,C.amber,1.5)+tx(X(6)+114,Y(36)+3,'原峰值 36℃ 被抹平！',14.5,C.amber,700),ov);
}
full+=box(826,74,314,288,C.card,16,i===4?C.amber:C.grid,i===4?2:1.5);
const notes=[
['原始采集数据','16 个温度数','正午冲到 36℃ 峰值'],
['每 4 小时分组','分成 4 组','准备合并减少传输量'],
['只传每组均值','16 数 → 4 数','省下 75% 无线流量'],
['无法逆向还原','27/30/36/31 与全 31','算出的均值全是 31.0℃'],
['有损压缩代价','尖峰细节丢失 ⚠','精确还原须用无损编码']
][i];
full+=tx(983,144,notes[0],19.5,C.sub,620)+tx(983,218,notes[1],28,i>=3?C.amber:C.cyan,740)+tx(983,294,notes[2],17.5,C.ink,580);
return {full,panel:full,heading:heads[i],report:'',focus:''}
},0,4.8);
const taskSaving=(time,recheck)=>time-recheck;
exhibit('ripple','直接和间接影响 · 同日转写省时与下游校对加时须合算净值',
'明确范围 节省时间 计入校对 计算净值 改变条件',
['同一天整理同一段录音，比较手写初稿与自动转写，两份都要校对到同样准确。','假设自动转写让初稿直接省下 20 分钟，这是作用在当前步骤的直接影响。','初稿错字传到同日下游校对，使校对多花 12 分钟，这是传递出的间接影响。','两环节合算净值：直接省 20 分钟减去间接多花 12 分钟，净省 8 分钟。','换条件：初稿仍省 20 分钟，若校对多花 23 分钟，总用时反倒多出 3 分钟。'],
(i,p,t)=>{
let g='',recheck=i===4?12+Math.round(11*seg(p,.01,.46)):12;
let a=20*seg(t,1,1.47),b=recheck*seg(t,2,2.5),saving=taskSaving(20,recheck);
const O=172,k=17;
if(i===0){
g=cardText(159,136,249,'整理出初稿',C.cyan,25)+wire(299,136,391,136,seg(p,0,.38))+cardText(535,136,225,'校对到合格',C.purple,25)+tag(345,259,'转写初稿影响后面的校对量',C.sub,22)
}else{
g+=ln(O,34,O,301,C.sub,1.6,.83,'5 5')+tx(O,27,'0',20,C.sub,570);
g+=tx(624,27,'分钟',22,C.sub,515);
const named=(x,y,label,n,c,negative=false)=>tx(x,y+8,label,22,C.sub,550,'start')+box(O+(negative?(20-n)*k:Math.min(0,n*k)),y-10,Math.abs(n*k),20,c,7)+tx(667,y+9,(negative||n<0?'−':n>0?'+':'')+Math.abs(Math.round(n)),25,c,670,'end');
g+=named(7,65,'转写节省',a,C.green);
if(i>=2)g+=named(7,166,'额外校对',b,C.amber,true)+path('M'+(O+a*k)+' 88V138',C.amber,1.6,.8,'4 4');
if(i>=3)g+=fade(named(7,268,'净节省',saving,saving<0?C.amber:C.cyan)+ln(O+saving*k,187,O+saving*k,248,C.sub,1.4,.66,'4 4'),i===3?seg(p,0,.58):1)
}
return {panel:g,heading:'AI 转写录音 · 用时计算题',report:['统计范围','转写节省','额外校对','净节省','新的净节省'][i],
focus:['转写和校对','20 分钟','12 分钟',['省 8 分钟',C.green],[(saving>=0?'省 '+saving:'多用 '+(-saving))+' 分钟',saving<0?C.amber:C.green]][i],
note:['质量相当时才能比较','这是演算，暂不计算其他影响','多出的时间要扣除','20 − 12 = 8','20 − '+recheck+' = '+String(saving).replace('-','−')][i]}
},3.91,4.9,[null,null,'核对转写错字给下游校对增加的额外用时。','从节省的时间中扣掉多花的时间。','初稿节省不变，拉长额外校对时间观察总用时。'])

/* Prompts name the operation; a result can appear only after the values settle. */
const pendingCaptions={
fairness:{1:'暂时合在一起，看总体错误率。'},
distort:{0:'先查原始记录、测试次数与答对次数。',1:'把测试字数和安静环境条件拿掉。',2:'把适用范围夸大成所有语音与场景。',4:'写回测试所用的具体条件。'},

parallel:{3:'各个单元的结果还需要汇总。',4:'如果下一次计算需要上一次的结果呢？'},
sequence:{1:'从第一个数开始。',3:'再检查最后一个数。'},

loss:{1:'从目标 6 出发，走到预测值 4。'},
ripple:{0:'先对齐要比较的工作范围。',1:'把写初稿节省的时间画出来。'}
};
for(const [id,more] of Object.entries(pendingCaptions)){
if(cues[id]==null)cues[id]=Array(scenes[id].steps.length).fill(null);
const rows=cues[id];
Object.assign(rows,more)
}

/* The ten storyboard scenes keep their teaching object in the same 694 × 322
panel on mobile. The wide stage adds a reading of that object at right. */
function storyboard(id,draw){
const {title,steps,caps}=stageScripts[id];
exhibit(id,title,steps,caps,(i,p)=>draw(i,p,steps),0,6.4)
}
function lessonChip(x,y,w,h,text,ink=C.ink,fill=C.card,size=23,outline=C.grid){
return box(x-w/2,y-h/2,w,h,fill,11,outline,1.65)+tx(x,y+size*.345,text,size,ink,610)
}
function tokenVectorBadge(label,vec,x,y,c,active=false){
let g=box(x-56,y-43,112,86,active?C.tint:C.card,13,c,active?2.2:1.4);
g+=tx(x,y-13,label,22,active?c:C.ink,650);
vec.forEach((v,k)=>{
const bx=x-37+k*20,bh=Math.round(8+19*v);
g+=box(bx,y+29-bh,13,bh,c,3,'none',0,active?.95:.58)
});
return g
}
const attentionShare=[[18,10,72],[76,10,14]];
storyboard('attention',(i,p,steps)=>{
const shift=i===4?seg(p,.06,.45):0;
const values=attentionShare[0].map((n,j)=>mix(n,attentionShare[1][j],shift));
const tailWord=i===4?'喵喵叫了':'飞走了';
const words=['小猫','追着','蝴蝶','它',tailWord];
const X=[136,336,536,756,994];
const tones=[C.purple,C.sub,C.green],winner=values[0]>values[2]?0:2;
const heads=[
'1. 整句进场：光看它字不知道指谁，必须回头找整句里的上下文线索',
'2. 给每个词配上特征指纹（向量）：拿它和'+tailWord+'的特征去逐词比对',
'3. 越契合，发光连线越粗：蝴蝶分得 72% 最高比重，小猫占 18%',
'4. 发光线索顺着粗连线涌向它字：模型汇总信息，锁定它指蝴蝶',
'5. 后半句换成喵喵叫了：粗光束瞬间甩向小猫（76%）；右侧附单向遮罩对照'
];
let full=tx(600,38,heads[i],19.5,C.ink,660);

full+=tx(648,118,'，',30,C.sub,700);
words.forEach((s,j)=>{
const w=j===4?186:j===3?98:124;
const c=j===3?C.cyan:j===4&&i?C.amber:j===winner&&i>=3?tones[j]:C.ink;
if(j===3)full+=box(X[j]-w/2-6,76,w+12,68,C.cyan,18,'none',0,.16);
full+=lessonChip(X[j],110,w,58,s,c,j===3?C.tint:C.card,25,c===C.ink?C.grid:c);
});

const vecRows=[
[0.92,0.08,0.95,0.22], // 小猫：动物高、会飞低、叫声高
[0.20,0.30,0.15,0.90], // 追着：动作高
[0.85,0.96,0.08,0.45]  // 蝴蝶：动物高、会飞超高!
];
const tailVec=i===4?[0.82,0.06,0.96,0.88]:[0.60,0.96,0.08,0.82];
const dimNames=['动物','会飞','叫声','动作'];

for(let j=0;j<3;j++){
const q=i===1?seg(p,.05+.18*j,.42+.18*j):i>=2?1:0;
const v=values[j]/100,ink=tones[j],cy=296-j*44;
const arc='M756 140 C756 '+cy+' '+X[j]+' '+cy+' '+X[j]+' 140';
full+=path(arc,C.grid,1.6,.45,'5 5');
if(q>0){
full+=path(arc,ink,26*v+4,.16*q)+path(arc,ink,Math.max(2,14*v),q);
if(i>=2){
const u=clamp((p*1.3+j*.2)%1);
const bx=(1-u)**3*X[j]+3*(1-u)**2*u*X[j]+3*(1-u)*u**2*756+u**3*756;
const by=(1-u)**3*140+3*(1-u)**2*u*cy+3*(1-u)*u**2*cy+u**3*140;
if(j===winner||i===2)full+=light(bx,by,ink,j===winner?6:3.5,q);
}
}
const bx0=X[j]-56,by0=260;
full+=box(bx0,by0,112,80,C.card,12,j===winner&&i>=2?ink:C.grid,j===winner&&i>=2?2:1.2);
vecRows[j].forEach((fv,k)=>{
const bh=Math.round(8+32*fv*(i===0?.4:1));
full+=box(bx0+13+k*24,by0+46-bh,14,bh,ink,3,'none',0,i>=1?.9:.45)+
tx(bx0+20+k*24,by0+64,dimNames[k][0],12,C.sub,540);
});
if(i>=2){
full+=box(X[j]-42,by0+86,84,26,C.stage,13,ink,1.6)+tx(X[j],by0+104,Math.round(values[j])+'%',16.5,ink,720);
}
}

if(i===0){
full+=box(712,262,424,108,C.card,16,C.cyan,1.5)+
tx(924,302,'孤立看它字，两个动物都像候选',19,C.ink,620)+
tx(924,340,'下一步：把每个词写成 4 项数值特征（向量）',16.5,C.cyan,600);
}else if(i===1){
full+=box(712,256,424,116,C.card,16,C.amber,1.8)+
tx(838,292,'线索词：'+tailWord,18,C.amber,700)+
tailVec.map((fv,k)=>{const bh=Math.round(8+34*fv);return box(756+k*36,348-bh,20,bh,C.amber,4)+tx(766+k*36,364,dimNames[k],12,C.sub,540)}).join('')+
tx(1024,306,'会飞特征超高',18,C.green,680)+tx(1024,338,'与蝴蝶强烈契合',16,C.ink,580);
}else if(i===2||i===3){
const winCol=tones[winner];
full+=box(712,256,424,116,'rgba(16,185,129,.14)',16,winCol,2.1)+
tx(924,296,'注意力比重汇总（总和 100%）',17.5,C.sub,600)+
tx(924,334,'它 → '+words[winner]+'（占 '+Math.round(values[winner])+'% 最重）',23,winCol,720)+
tx(924,360,'比重 = 线索参考分量，由多层多头共同算出',14,C.sub,540);
}else{
full+=box(704,254,242,118,'rgba(189,168,255,.16)',16,C.purple,2)+
tx(825,292,'换词瞬间转向',17.5,C.purple,680)+
tx(825,332,'它 → 小猫 76%',23,C.purple,740)+
tx(825,358,'叫声特征压倒会飞',14.5,C.sub,560);
full+=box(962,254,194,118,C.card,16,C.amber,1.6)+
tx(1059,288,'对照：单向续写',16.5,C.amber,680)+
box(982,304,64,30,C.tint,6,C.cyan,1.2)+tx(1014,324,'……它',14,C.cyan,640)+
box(1054,304,82,30,'#1E293B',6,C.amber,1.3)+tx(1095,324,'遮挡下文',13,C.amber,660)+
tx(1059,356,'续写时看不到右侧词',13.5,C.sub,540);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
});

const meaningPoints=[[.82,.76],[.86,.80],[.80,-.74]];
storyboard('semantic',(i,p,steps)=>{
const X=x=>560+x*310,Y=y=>218-y*136;
const pts=meaningPoints.map(([x,y])=>[X(x),Y(y)]);
const [a,b,c]=pts;
const heads=[
'1. 口语提问：怎么把说的话写下来（整句话里没有语音识别四个字）',
'2. 传统字面搜索失败：因为字面没重合，漏掉了最对题的语音识别',
'3. 语义搜索把问题算成意思坐标：光点自动飞到听声音转文字区域',
'4. 声波雷达由近及远扫描：距离仅 0.06 的语音识别立刻高亮排第一',
'5. 语音合成虽含语音二字，但方向相反（距 1.50 很远），精准避开干扰'
];
let full=tx(600,38,heads[i],20,C.ink,660);

full+=box(220,72,700,300,C.card,16,C.grid,1.4);
for(let n=-2;n<=2;n++){
full+=ln(X(n/2),82,X(n/2),362,C.grid,1,.5,'4 6')+ln(232,Y(n/2),908,Y(n/2),C.grid,1,.5,'4 6');
}
full+=arrow(232,218,912,218,C.edge,2)+arrow(560,364,560,78,C.edge,2);
full+=tx(242,246,'← 偏图像画面',16,C.sub,580,'start')+tx(904,246,'偏声音语音 →',16,C.sub,580,'end')+
tx(546,98,'↑ 识别转写',16,C.green,620,'end')+tx(546,358,'↓ 生成合成',16,C.purple,620,'end');

full+=light(...b,C.green,6)+tx(b[0]-18,b[1]-14,'语音识别（语音→文字）',18,C.green,680,'end');
full+=light(...c,C.purple,6)+tx(c[0]-18,c[1]+10,'语音合成（文字→语音）',18,C.purple,680,'end');

const flyP=i===2?seg(p,.08,.74):i>=3?1:0;
const qx=mix(118,a[0],flyP),qy=mix(196,a[1],flyP);

full+=box(28,118,176,162,C.card,16,C.cyan,1.9)+tx(116,154,'用户白话提问',16,C.cyan,660)+
box(42,174,148,58,C.tint,10,C.cyan,1.3)+tx(116,200,'怎么把说的话',16.5,C.ink,640)+tx(116,222,'写下来',16.5,C.ink,640)+
tx(116,262,i===1?'字面命中：0 条 ×':i>=2?'已转为意思坐标':'不含专业术语',14.5,i===1?'#F87171':C.cyan,660);

if(i===1){
const sp=seg(p,.08,.7);
full+=channelPath([[208,200],[560,148],[b[0]-16,b[1]]],'#F87171',sp,2.6)+
fade(box(336,112,244,44,'rgba(239,68,68,.18)',12,'#F87171',1.6)+tx(458,140,'字面不含语音识别 → 漏检 ×',16,'#FCA5A5',700),seg(p,.45,.82));
}
if(i>=2){
if(i===2)full+=channelPath([[206,196],[qx,qy]],C.cyan,flyP,2.4);
full+=light(qx,qy,C.cyan,6.5)+circ(qx,qy,10,'none',1,C.cyan,2.2)+tx(qx-14,qy+28,'提问光点',17,C.cyan,700,'end');
}
if(i>=3){
const radP=i===3?seg(p,.06,.75):1;
full+=circ(a[0],a[1],14+38*radP,C.green,.16*(1-radP*.5),C.green,2.4)+ln(...a,...b,C.green,3.4);
}
if(i===4){
const dP=seg(p,.08,.7);
full+=ln(a[0],a[1],mix(a[0],c[0],dP),mix(a[1],c[1],dP),C.purple,2.8,.92,'7 6');
}

full+=box(942,72,232,300,C.card,16,C.grid,1.5)+tx(1058,110,'检索结果排序',19,C.ink,680);
if(i===0){
full+=tx(1058,196,'等待检索…',18,C.sub,560)+tx(1058,236,'传统引擎只认字面',15.5,C.sub,540)+tx(1058,266,'语义引擎比对意思',15.5,C.cyan,620);
}else if(i===1){
full+=box(960,148,196,96,'rgba(239,68,68,.15)',14,'#F87171',1.8)+
tx(1058,186,'关键词检索结果',16,'#FCA5A5',640)+tx(1058,222,'0 条命中 ×',22,'#F87171',720);
}else{
full+=box(960,136,196,86,i>=3?'rgba(16,185,129,.18)':C.tint,14,i>=3?C.green:C.grid,i>=3?2:1.2)+
tx(1058,166,'#1 语音识别',18,C.green,700)+tx(1058,198,i>=3?'距离 0.06 · 很近 ✓':'计算距离中…',15.5,i>=3?'#6EE7B7':C.sub,620);
full+=box(960,242,196,86,C.tint,14,i===4?C.purple:C.grid,i===4?1.8:1.2)+
tx(1058,272,'#2 语音合成',18,C.purple,680)+tx(1058,304,i===4?'距离 1.50 · 方向反':'排在远处',15.5,i===4?C.purple:C.sub,600);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
});

const classScores=[32,36,41,28];
storyboard('multimodal',(i,p,steps)=>{
const classes=['一班','二班','三班','四班'];
const baseY=244,scaleY=3.25;
const growP=i===0?seg(p,.05,.65):1;
const y=v=>baseY-scaleY*v;
const heads=[
'1. 图像和文字同时输入：单看柱状图不知道问什么，单看字找不到分数',
'2. 视觉和文字各自拆成特征块，同步飞进中央共同语义空间',
'3. 跨模态精准对齐：文字里的第一发出光束，锁住最高的三班柱条',
'4. 放大柱顶看细刻度：柱顶只比 40 刻度线高出一丝，纯视觉估读易报成约 40',
'5. 翻开原始计分表核实：确认三班实得 41 分，关键数字仍须查原表'
];
let full=tx(600,38,heads[i],19.5,C.ink,660);

full+=box(36,70,408,306,C.card,16,C.grid,1.5)+tx(240,102,'校园运动会四班总分图',19,C.ink,660);
for(let tk=0;tk<=50;tk+=10){
const ty=y(tk);
full+=ln(82,ty,416,ty,tk===40&&i>=3?C.amber:C.grid,tk===40&&i>=3?2:1.1,tk===40&&i>=3?.95:.6,tk===40&&i>=3?'6 4':'')+
tx(72,ty+5,tk,14.5,tk===40&&i>=3?C.amber:C.sub,560,'end');
}
classScores.forEach((v,j)=>{
const bx=126+j*80,bh=scaleY*v*growP,em=j===2&&i>=2;
full+=box(bx-20,baseY-bh,40,bh,em?C.green:C.blue,5,'none',0,em||i<2?.95:.42)+
tx(bx,baseY+24,classes[j],17,em?C.green:C.ink,em?700:580);
});
if(i===1){
const sx=84+seg(p,.04,.48)*330;
full+=box(sx-12,112,24,140,C.cyan,6,'none',0,.2)+ln(sx,112,sx,252,C.cyan,2.4);
}
full+=box(58,298,364,56,i>=1?C.tint:C.stage,12,C.cyan,1.8)+
tx(240,333,'文字提问：哪班第一，得了几分',18.5,C.cyan,680);

if(i<=2){
const q=i===0?seg(p,.45,.9):i===1?seg(p,.15,.8):1;
full+=box(478,70,336,306,C.card,16,i===2?C.green:C.cyan,1.8)+
tx(646,104,'共同语义空间（跨模态融合舱）',18,i===2?C.green:C.cyan,680);
full+=channelPath([[444,174],[478,174]],C.blue,q,2.8)+channelPath([[444,326],[478,294]],C.cyan,q,2.8);

const chipFly=i===1?seg(p,.18,.78):i===2?1:0;
if(i===0){
full+=circ(646,222,68,C.tint,1,C.blue,2)+tx(646,214,'多模态模型',20,C.ink,680)+tx(646,244,'等待图文特征',15.5,C.sub,560);
}else{
const vChips=[['一班',32],['二班',36],['三班 ★',41],['四班',28]];
vChips.forEach(([nm,val],k)=>{
const tx0=524+k*80,cx=mix(446,tx0,chipFly),cy=166,hot=k===2&&i===2;
full+=fade(box(cx-33,cy-26,66,52,hot?'rgba(16,185,129,.22)':C.tint,10,hot?C.green:C.blue,hot?2.4:1.4)+
tx(cx,cy-4,nm,14,hot?C.green:C.ink,700)+tx(cx,cy+17,'高 '+val,13.5,hot?'#6EE7B7':C.blue,620),chipFly);
});
const tChips=['哪班','第一 ★','几分'];
tChips.forEach((wd,k)=>{
const tx0=548+k*98,cx=mix(446,tx0,chipFly),cy=296,hot=k===1&&i===2;
full+=fade(box(cx-40,cy-22,80,44,hot?'rgba(16,185,129,.22)':C.tint,10,hot?C.green:C.cyan,hot?2.4:1.4)+
tx(cx,cy+6,wd,16,hot?C.green:C.cyan,700),chipFly);
});
if(i===2){
const snap=seg(p,.08,.68);
full+=channelPath([[646,272],[684,194]],C.green,snap,4)+
fade(box(526,214,240,34,'rgba(16,185,129,.2)',17,C.green,1.8)+tx(646,237,'第一 ↔ 最高柱 = 三班 ✓',16.5,'#6EE7B7',700),seg(p,.48,.85));
full+=circ(286,y(41),26,'none',snap,C.green,2.6);
}
}
full+=box(844,70,320,306,C.card,16,i===2?C.green:C.grid,1.5)+
tx(1004,114,i===0?'图文缺一不可':i===1?'特征提取中':'对齐锁定目标',20,i===2?C.green:C.ink,680);
if(i===0){
full+=box(870,152,268,68,C.tint,12,C.blue,1.3)+tx(1004,182,'视觉输入：四班柱状图',16.5,C.blue,660)+tx(1004,206,'提供柱高与班级坐标',14.5,C.sub,540)+
box(870,242,268,68,C.tint,12,C.cyan,1.3)+tx(1004,272,'文字输入：哪班第一几分',16.5,C.cyan,660)+tx(1004,296,'明确要查的答案任务',14.5,C.sub,540);
}else if(i===1){
full+=tx(1004,186,'视觉块 → 蓝色数字串',18,C.blue,660)+tx(1004,234,'文字块 → 青色数字串',18,C.cyan,660)+tx(1004,292,'两路都变成同一种数学语言',16,C.ink,600);
}else{
full+=box(872,158,264,114,'rgba(16,185,129,.16)',16,C.green,2)+
tx(1004,204,'对齐结果：三班第一',22,C.green,720)+tx(1004,244,'下一步：细看具体分数',17,C.ink,600);
}
}else{
const zoomP=i===3?seg(p,.08,.72):1;
const bar3X=286,bar3Top=y(41);
const lx=mix(140,bar3X,zoomP),ly=mix(140,bar3Top,zoomP);
full+=circ(lx,ly,30,'rgba(251,191,36,.12)',1,C.amber,2.6);
full+=ln(lx+28,ly-12,482,92,C.amber,1.8,.85,'5 4')+ln(lx+28,ly+12,482,340,C.amber,1.8,.85,'5 4');

full+=box(482,70,332,306,C.card,18,i===4?C.green:C.amber,2.2)+
tx(648,108,'柱顶光学放大镜（10 倍）',19,i===4?C.green:C.amber,680);
full+=box(634,178,94,142,C.green,6);
full+=ln(500,214,792,214,C.amber,2.8,1,'7 5')+tx(504,202,'40 分刻度线',16,C.amber,680,'start');
full+=ln(626,178,790,178,C.green,1.8,.9,'4 4')+tx(681,164,i===4?'实为 41 分 ✓':'略高于 40',16.5,i===4?C.green:C.amber,700);
full+=box(508,328,280,36,i===4?'rgba(16,185,129,.2)':'rgba(245,158,11,.2)',18,i===4?C.green:C.amber,1.5)+
tx(648,352,i===4?'核表确认：41 分 ✓':'纯目测容易粗略报成 40 分 ⚠',16,i===4?'#6EE7B7':C.amber,700);

const tabP=i===4?seg(p,.1,.68):0;
full+=box(844,70,320,306,C.card,16,i===4?C.green:C.grid,i===4?2.2:1.4)+
tx(1004,108,i===4?'原始计分表（精准核实）':'容易估偏的原因',19,i===4?C.green:C.amber,680);
if(i===3){
full+=tx(1004,176,'肉眼和模型看柱图时',18,C.ink,600)+tx(1004,214,'只差 1 格像素刻度',18,C.amber,680)+
tx(1004,264,'容易四舍五入看成 40',17.5,C.sub,580)+tx(1004,312,'精确数据须翻原表！',18.5,C.cyan,680);
}else{
classes.forEach((nm,k)=>{
const ry=146+k*54,hot=k===2;
full+=fade(box(868,ry-20,272,42,hot?'rgba(16,185,129,.2)':C.tint,10,hot?C.green:C.grid,hot?2:1.1)+
tx(892,ry+7,nm,18,hot?C.green:C.ink,680,'start')+tx(1118,ry+7,classScores[k]+' 分'+(hot?' ★':''),19,hot?C.green:C.ink,720,'end'),seg(tabP,k*.15,.45+k*.15));
});
}
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
});

function topicSymbol(j,x,y,ink,size=1){
const icons=[
path('M-5 -18H5M-3 -18V-5L-15 13Q-17 17 -9 17H9Q17 17 15 13L3 -5V-18M-10 6H10',ink,3)+circ(2,11,2,ink),
circ(0,0,17,'none',1,ink,2.6)+path('M-16 -4Q0 -5 5 -16M-4 16Q-1 0 16 -4M-13 -11L12 12',ink,2.5),
path('M-8 10V-12L13 -17V6M-6 -6L12 -10',ink,3)+circ(-12,11,5.7,ink)+circ(9,6,5.7,ink),
path('M-18 2Q-15 17 0 17Q15 17 18 2ZM-12 -4Q-16 -7 -11 -13M0 -4Q-4 -10 1 -17M12 -4Q8 -9 13 -13',ink,2.8)
];
return put(icons[j],x,y,size)
}
const feedTopics=['科普','运动','音乐','美食'];
storyboard('exposure',(i,p,steps)=>{
const colors=[C.blue,C.green,C.purple,C.amber],counts=[0,0,0,0];
const hit=i>0&&i<4?Math.sin(Math.PI*seg(p,.01,.28)):0;
let g=lessonChip(347,30,430,48,i===4?'已切到全部分类目录（原推荐栏未必自动重置）':'全部分类 / 主动搜索',i===4?C.green:C.sub,i===4?C.good:C.card,i===4?18.5:22,i===4?C.green:C.grid);
if(i===4)g+=circ(520,30,7+20*seg(p,0,.32),'none',1-seg(p,.19,.4),C.green,3.2);
for(let k=0;k<12;k++){
const row=Math.floor(k/4),col=k%4;
const x=92+170*col,y=104+83*row;
const q=i?seg(p,.24+.038*k,.39+.038*k):1;
const from=row<(i-1)?0:col,to=i===4?col:row<i?0:col;
const j=q<.5?from:to,c=colors[j];
counts[j]++;
const icon=topicSymbol(j,-37,0,c,1.06)+tx(20,8,feedTopics[j],23,c,620);
const scale=from===to?1:1-.125*Math.sin(Math.PI*q);
g+=put(box(-76,-33,152,66,C.card,11,c,1.9)+icon,x,y,scale);
if(k===0&&hit)g+=circ(x-37,y,22+14*hit,'none',hit,C.blue,3)
}
const right=counts.map((n,j)=>{
const y=50+68*j;
return tx(10,y+5,feedTopics[j],22,colors[j],590,'start')+
meter(80,y-7,184,n/12,colors[j],13)+tx(344,y+5,n+' 席',24,C.ink,620,'end')
}).join('');
return {panel:g,heading:i===4?'当前页：全部分类目录（四类各 3 席）':'推荐栏 12 个位置（按演示规则演变）',right,report:steps[i],focus:'科普　'+counts[0]+' 席',note:i===4?'切换入口可立见多元，原推荐流未必清零':feedTopics.map((v,j)=>v+' '+counts[j]).join('　')}
});

function populationDiagram(i,p){
let g=box(7,1,394,125,C.card,12,C.amber,2.1)+tx(204,31,'放学后的篮球场 36 人',22,C.amber,620);
const sample=i===0?0:i===1?seg(p,.03,.65):1,full=i<=2?0:i===3?seg(p,.06,.7):1;
for(let j=0;j<36;j++){
const x=40+j%12*29.8,y=53+28*Math.floor(j/12);
g+=circ(x,y,8.0,j<16?C.blue:C.edge,1);
if(j<16&&sample)g+=circ(x,y,11.2,'none',sample,C.blue,1.3)
}
g+=box(7,139,394,180,C.card,12,i>=3?C.green:C.grid,1.7)+
tx(204,171,i<=2?'其余 92 人（尚未调查 · 情况未知）':'补查其余 92 人（达标 0 人）',19.5,i>=3?C.green:C.sub,590);
for(let j=0;j<92;j++){
const x=32+j%23*15.5,y=199+31*Math.floor(j/23);
g+=circ(x,y,5.6,C.edge,i<=2?.28:.42+.58*full);
if(i===3&&j===Math.floor(full*92))g+=circ(x,y,8.8,C.green,.76)
}
if(i<=2)g+=box(144,225,120,38,C.tint,10,C.grid,1.4)+tx(204,251,'未问到',20,C.sub,620);
return g
}
storyboard('missing',(i,p,steps)=>{
let g=populationDiagram(i,p);
const perc=[16/36,16/128],baseY=262,fullH=192;
[[0,'0%'],[.5,'50%'],[1,'100%']].forEach(([f,lbl])=>{
const yy=baseY-fullH*f;
g+=ln(458,yy,688,yy,C.grid,1.1,f===0?.9:.6,f===0?'':'4 5')+tx(452,yy+5,lbl,14,C.sub,540,'end')
});
perc.forEach((v,j)=>{
const x=518+j*118,c=j?C.green:C.blue;
const growth=j?(i<4?0:seg(p,.02,.58)):(i<2?0:i===2?seg(p,.03,.57):1);
g+=box(x-31,baseY-fullH,62,fullH,C.track,6,'none',0,.55);
if(growth)g+=box(x-31,baseY-fullH*v*growth,62,fullH*v*growth,c,6);
g+=tx(x,46,growth?(100*v).toFixed(1)+'%':'待查',24,c,650)+tx(x,294,j?'全年级真实':'球场样本',19.5,C.ink,580)+
tx(x,316,j?(i>=4?'16 / 128':''):(i>=2?'16 / 36':''),15.5,C.sub,540)
});
const focus=['128 人','16 / 36','44.4%','0 / 92','12.5%'][i];
return {panel:g,heading:'全年级 128 人 · 口径：每周至少打 3 次篮球（满刻度 100%）',report:steps[i],focus,
note:['统一标准：每周至少打 3 次','仅问在场 36 人，16 人达标','另 92 人此时尚未问到','补查 92 人，达标 0 人','16 人不变，分母 36 → 128'][i]}
});

const rankSample=[
{short:'夸张标题快讯',click:9,gain:3},
{short:'实验慢讲深析',click:5,gain:9},
{short:'趣味问答合集',click:7,gain:6},
{short:'校园新闻剪影',click:6,gain:4}
];
function rankCourse(rule){
return rankSample.map((item,j)=>({...item,j,score:item.click*(rule?1:3)+item.gain*(rule?3:1)})).sort((a,b)=>b.score-a.score)
}
storyboard('sort',(i,p,steps)=>{
const colors=[C.blue,C.green,C.purple,C.amber];
const first=rankCourse(0),last=rankCourse(1),rule=i>=3,rows=rule?last:first;
const pos=(j,list)=>list.findIndex(item=>item.j===j);
const Y=n=>73+n*70;
let g=tx(128,25,'四条候选',22,C.sub,590)+tx(296,25,'点击分',21,C.blue,590)+
tx(382,25,'收获分',21,C.green,590)+tx(618,25,i?rule?'规则乙':'规则甲':'总分',22,C.sub,590);
for(const [j,item] of rankSample.entries()){
const c=colors[j],y=Y(j),a=pos(j,first),b=pos(j,last);
let to=j,x=618;
if(i===2){
if(j===1){
to=mix(1,2,seg(p,.16,.50));
x=618-104*(seg(p,.04,.14)*(1-seg(p,.52,.64)))
}else if(j===2){
to=mix(2,1,seg(p,.16,.50))
}else to=a
}else if(i===3){
to=a
}else if(i===4){
if(j===1){
const down=seg(p,.08,.16),up=seg(p,.45,.68);
to=2+down-3*up;
x=618-104*(seg(p,.01,.08)*(1-seg(p,.69,.77)))
}else if(j===0){
to=mix(0,2,seg(p,.16,.34));
x=618-104*(seg(p,.08,.15)*(1-seg(p,.35,.43)))
}else{
to=b
}
}
const v=Y(to),score=rows.find(k=>k.j===j).score;
g+=box(8,y-28,419,56,C.card,10,C.grid,1.5)+tx(40,y+8,'ABCD'[j],25,c,675)+tx(158,y+8,item.short,23,C.ink,595);
g+=tx(296,y+8,item.click,25,i===1?C.blue:C.ink,640)+tx(382,y+8,item.gain,25,i===3?C.green:C.ink,640);
g+=path('M427 '+y+'C476 '+y+' 478 '+r2(v)+' '+r2(x-47)+' '+r2(v),c,2.8,.87);
g+=lessonChip(x,v,92,49,'ABCD'[j]+'  '+(i?score:'—'),c,to===0&&i>1?C.tint:C.card,23,c)
}
const win=rows[0];
const focus=[steps[0],'9 × 3 + 3',first[0].short,'5 + 9 × 3',last[0].short][i];
return {panel:g,heading:i===0?'四条候选（点击分与收获分为例题假设分）':rule?'规则乙：点击分 + 收获分 × 3（同分按原序）':'规则甲：点击分 × 3 + 收获分',report:steps[i],focus,
note:i===0?'例题假设分，完播不等同于学会':i===4?'A 与 D 同为 18 分，暂按原序排':win.short+'　'+win.score+' 分'}
});

function lessonBooks(x,y,c,count=4){
let g='';
for(let j=count-1;j>=0;j--){
const off=(j-(count-1)/2)*9;
g+=box(off-52,off-60,104,120,C.card,8,c,1.8);
if(j===0){
g+=ln(off-34,off-36,off+7,off-36,c,6);
for(let k=0;k<4;k++)g+=ln(off-34,off-11+15*k,off+(k===3?15:35),off-11+15*k,c,3,.69)
}
}
return put(g,x,y)
}
function wordNetwork(x,y,phase,ink){
let g='';
const layers=[[[-59,-44],[-59,0],[-59,44]],[[0,-63],[0,-20],[0,20],[0,63]],[[59,-30],[59,30]]];
for(let l=1;l<3;l++)for(const [x1,y1] of layers[l-1])for(const [x2,y2] of layers[l])
g+=ln(x1,y1,x2,y2,ink,1.5,.42);
for(const [j,layer] of layers.entries())for(const [x1,y1] of layer)
g+=circ(x1,y1,7,ink,1,C.base,1.2);
if(phase>0)g+=channelPath([[-59,-44],[0,-20],[59,30]],ink,phase,3.2);
return put(g,x,y)
}
storyboard('generative',(i,p,steps)=>{
const parts=['春雷','是','春天','云层放电','发出的响声'];
const cands=[['春雷','打雷','春季'],['是','常在','属于'],['春天','雨季','雷雨'],['云层放电','乌云碰撞','气压变化'],['发出的响声','带来的声音','产生现象']];
const q=i===3?5*seg(p,.03,.86):i>3?5:0,n=Math.floor(q),cursor=Math.min(4,n);
const heads=[
'1. 海量阅读：模型不是死背题库，而是从无数文章里学词语怎么衔接',
'2. 形成概率网络：记住看到前文后，哪几个词接上去最顺口',
'3. 收到你的提示：请用一句话向小学生解释春雷，启动候选词打分',
'4. 逐块概率接龙：每选出高概率词就飞入句子，拼成通顺初稿（标为待核）',
'5. 查证气象权威资料：补全闪电加热空气迅速膨胀的真实物理因果'
];
let full=tx(600,38,heads[i],19.5,C.ink,660);

if(i<4){
full+=put(lessonBooks(0,0,C.blue),134,158,.88)+tx(134,254,'海量文本',19,C.blue,660);
full+=channelPath([[208,158],[288,158]],C.blue,i?1:seg(p,.06,.66),3);
full+=wordNetwork(384,158,i===1?seg(p,.06,.72):i>1?1:0,C.purple)+tx(384,254,'语言概率网络',19,C.purple,660);
full+=channelPath([[476,158],[564,158]],C.purple,i>=2?1:0,3);

full+=box(576,68,576,192,C.card,16,i>=2?C.cyan:C.grid,1.8);
const rowWords=i<2?['最顺口候选词','次顺口候选词','冷门候选词']:cands[cursor];
const vals=i<2?[.62,.24,.08]:[.58,.26,.09];
full+=tx(864,102,i<2?'根据前文给下一块候选词算概率（其余候选共占 6%）':'第 '+(cursor+1)+' 步候选词概率打分（本例按最高分演示接龙）',17.5,i>=2?C.cyan:C.sub,660);
const barP=i===3?(q-n):seg(p,.1,.65);
vals.forEach((v,j)=>{
const ry=138+j*44,hot=j===0&&i>=2;
full+=tx(602,ry+6,rowWords[j],18,hot?C.green:C.ink,hot?700:560,'start')+
beamGauge(746,ry,304,v*(.55+.45*seg(barP,.02,.48)),hot?C.green:C.blue,13)+
tx(1126,ry+6,Math.round(v*100)+'%',18,hot?C.green:C.sub,700,'end');
});

full+=box(48,284,1104,96,C.card,16,i===2?C.cyan:i===3?C.green:C.grid,1.8);
if(i<2){
full+=tx(600,328,'生成式 AI 的本质：不是查现成答案表，而是算下一段话最可能怎么接',19.5,C.ink,620)+
tx(600,358,'因此句子往往很通顺，但不自带真假核验功能',16.5,C.amber,620);
}else if(i===2){
full+=tx(600,324,'收到用户提问：请用一句话向小学生解释春雷',22,C.cyan,700)+
tx(600,358,'准备把提问当起点，逐块往后接龙 →',16.5,C.sub,580);
}else{
full+=tx(72,338,'现场生成：',18,C.sub,620,'start');
let sx=174;
parts.forEach((pt,j)=>{
const w=pt.length*26+36,done=j<n;
full+=box(sx,306,w,54,done?'rgba(16,185,129,.18)':C.stage,12,done?C.green:C.grid,done?2:1.2)+
tx(sx+w/2,341,done?pt:'…',22,done?'#6EE7B7':C.sub,680);
if(j===n&&n<5){
const fly=seg(q-n,.15,.85);
const fx=mix(840,sx+w/2,fly),fy=mix(142,332,fly);
full+=box(fx-44,fy-20,88,40,'rgba(16,185,129,.28)',10,C.green,2)+tx(fx,fy+7,pt,18,'#FFF',700);
}
sx+=w+12;
});
if(n>=5){
full+=box(958,308,176,50,'rgba(245,158,11,.2)',14,C.amber,2)+tx(1046,340,'⚠ 待核实初稿',17.5,C.amber,700);
}
}
}else{
const check=seg(p,.14,.72);
full+=box(84,74,1032,108,C.card,16,C.amber,2)+
box(110,94,132,34,'rgba(245,158,11,.2)',17,C.amber,1.6)+tx(176,117,'初稿待核',16.5,C.amber,700)+
tx(262,117,'通顺但略去了空气受热膨胀的关键物理步骤',17.5,C.sub,580,'start')+
tx(600,158,'春雷是春天云层放电发出的响声',25,C.ink,660);
full+=channelPath([[600,184],[600,224]],C.green,check,3.4);
full+=fade(
box(84,230,1032,146,'rgba(16,185,129,.14)',16,C.green,2.2)+
box(110,250,188,34,C.card,17,C.green,1.6)+tx(204,273,'对照权威气象资料 ✓',16,C.green,700)+
tx(320,273,'补全缺失的物理因果链，修订后定稿',17.5,'#6EE7B7',620,'start')+
box(134,300,274,52,C.card,12,C.cyan,1.6)+tx(271,333,'1. 闪电瞬间加热空气',18,C.cyan,680)+
arrow(416,326,464,326,C.green,2.6)+
box(472,300,274,52,C.card,12,C.green,1.6)+tx(609,333,'2. 空气急剧膨胀挤压',18,C.green,680)+
arrow(754,326,802,326,C.green,2.6)+
box(810,300,256,52,C.card,12,C.green,2)+tx(938,333,'3. 震动发出雷声 ✓',18,'#6EE7B7',720),
check
);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
});

function teachingRing(x,y,delta){
let g=circ(x,y,74,C.card,1,delta>.5?C.green:C.blue,2.2)+circ(x,y,50,'none',1,delta>.5?C.green:C.edge,1.4,'4 5');
for(let j=0;j<12;j++){
const a=j*Math.PI/6-Math.PI/2,base=[.46,.62,.86,.40,.82,.56][j%6];
const v=base+delta*(j%2?.22:-.18);
const c=delta>.35&&j%3!==0?C.green:C.blue;
g+=ln(x+Math.cos(a)*28,y+Math.sin(a)*28,x+Math.cos(a)*(32+36*v),y+Math.sin(a)*(32+36*v),c,5.2);
g+=circ(x+Math.cos(a)*74,y+Math.sin(a)*74,5,c,1,'#FFF',1)
}
return g+tx(x,y+7,delta>.5?'已改参':'原参数',18,delta>.5?C.green:C.blue,720)
}
storyboard('finetune',(i,p,steps)=>{
const heads=[
'1. 通识预训练：博览海量书库，先建成懂识字造句的蓝色通用底座',
'2. 直接考它给小学三年级讲月亮圆缺：甩出晦涩成人术语，孩子听不懂',
'3. 专项微调：灌入优秀科学老师示范继续训练，内部参数节点真实变绿改写',
'4. 参数改好后再问同一道题：自然改用手电筒照橙子的生动实验讲法',
'5. 关键区别：微调改写了内部参数（持久生效），临时便签一撕就恢复原样'
];
let full=tx(600,38,heads[i],19.5,C.ink,660);

if(i<4){
const special=i>=2,delta=i===2?seg(p,.12,.84):i===3?1:0;
full+=box(44,82,256,282,C.card,16,special?C.green:C.blue,1.8)+
put(lessonBooks(0,0,special?C.green:C.blue,special?3:5),172,188,.84)+
tx(172,294,special?'科学老师教学示范集':'海量通用书库',19,special?C.green:C.blue,700)+
tx(172,328,special?'手电筒 · 橙子 · 循循善诱':'百科 · 论文 · 新闻故事',14.5,C.sub,560);
full+=channelPath([[306,220],[386,220]],special?C.green:C.blue,i===0||i===2?seg(p,.05,.52):1,3.2);

full+=box(394,82,340,282,C.card,16,delta>.4?C.green:C.blue,2)+
tx(564,114,delta>.5?'微调后模型（内部参数已更新）':'预训练通用底座（内部参数）',17.5,delta>.5?C.green:C.blue,680)+
teachingRing(564,206,delta);
[['术语浓度',mix(.88,.18,delta),298,delta>.5?C.green:C.blue],['举例生动度',mix(.22,.92,delta),334,delta>.5?C.green:C.blue]].forEach(([nm,val,yy,col])=>{
full+=tx(420,yy+5,nm,14.5,C.sub,580,'start')+box(506,yy-4,160,8,C.track,4)+box(506,yy-4,160*val,8,col,4)+circ(506+160*val,yy,7,col,1,'#FFF',1.8)+tx(716,yy+5,Math.round(val*100)+'%',14.5,col,700,'end');
});

full+=channelPath([[740,220],[812,220]],delta>.5?C.green:C.blue,i===1||i===3?seg(p,.1,.62):i?1:0,3.2);

full+=box(820,82,336,282,C.card,16,i===1?'#F87171':i===3?C.green:C.grid,2)+
box(842,102,292,38,C.tint,10,C.cyan,1.3)+tx(988,127,'课堂提问：月亮为什么有圆有缺',16.5,C.cyan,680);
if(i===0){
full+=tx(988,204,'通用读写能力就位',20,C.blue,680)+tx(988,244,'能写作文、做摘要、查常识',16.5,C.ink,580)+tx(988,284,'但还没学过怎样给小学生讲课',15.5,C.sub,560);
}else if(i===1){
const eP=seg(p,.2,.72);
full+=fade(box(848,162,280,108,'rgba(239,68,68,.15)',12,'#F87171',1.7)+
tx(988,198,'朔望月周期约 29.53 天',18,'#FCA5A5',700)+
tx(988,230,'由日地月黄经差决定相角',16.5,C.ink,580)+
tx(988,256,'……（满屏枯燥术语）',14.5,C.sub,540)+
box(886,294,204,40,'rgba(239,68,68,.2)',20,'#F87171',1.6)+tx(988,320,'三年级听不懂 ×',18,'#FCA5A5',700),eP);
}else if(i===2){
full+=tx(988,210,'继续训练中…',22,C.green,700)+tx(988,254,'观察中间参数核与两条滑块：',17,C.ink,600)+tx(988,288,'内部参数正在真实改写变绿',17,C.green,660);
}else{
const gP=seg(p,.15,.72);
full+=fade(box(848,162,280,116,'rgba(16,185,129,.16)',12,C.green,1.8)+
tx(988,196,'拿手电筒当太阳，橙子当月亮',17,'#6EE7B7',700)+
tx(988,228,'转一圈看看哪边被照亮',17,C.ink,620)+
tx(988,258,'你看到亮面大小就是月相！',16.5,C.ink,600)+
box(880,298,216,40,'rgba(16,185,129,.22)',20,C.green,1.8)+tx(988,324,'生动听得懂 ✓',18.5,'#6EE7B7',720),gP);
}
}else{
const peel=seg(p,.32,.86);
full+=box(52,78,524,296,'rgba(16,185,129,.08)',18,C.green,2.2)+
tx(314,116,'微调（Fine-tuning）· 改写内部参数',21,C.green,720)+
teachingRing(194,230,1)+
box(306,154,244,152,C.card,14,C.green,1.6)+
tx(428,192,'无需再贴额外提醒',17.5,C.green,680)+
tx(428,228,'换新对话框照样用',17,C.ink,600)+
tx(428,258,'手电筒照橙子讲法 ✓',17,'#6EE7B7',680)+
tx(314,352,'本质：花算力继续训练，永久改了模型内部旋钮',16,C.green,640);
full+=box(624,78,524,296,C.card,18,C.amber,2)+
tx(886,116,'临时提示词 · 外贴一张可撕便签',21,C.amber,720)+
teachingRing(766,230,0);
const nx=mix(876,906,peel),ny=mix(142,126,peel),nRot=peel*4,nAlpha=1-peel*.42;
full+=put(box(0,0,224,108,'rgba(251,191,36,.22)',10,C.amber,2)+
tx(112,28,'临时便签纸',16,C.amber,700)+tx(112,60,'请用手电筒举例讲',15,C.ink,620)+tx(112,92,peel>.3?'（撕掉 / 换新对话）':'（贴在输入框里）',13,C.amber,620),nx,ny,1,nAlpha,nRot);
full+=fade(box(880,264,236,48,'rgba(239,68,68,.16)',12,'#F87171',1.6)+tx(998,295,'便签一撕，立刻打回原形 ×',16,'#FCA5A5',680),seg(p,.48,.88));
full+=tx(886,352,'本质：蓝色内核一分没改，只靠当下输入临时生效',16,C.amber,640);
}
return {full,panel:full,heading:heads[i],report:'',focus:''}
});

function forecastIcon(x,y,rain){
let g='';
if(rain){
g+=shape('M-31 8Q-42 8 -42 -4Q-42 -18 -27 -18Q-23 -39 -4 -39Q19 -39 21 -17Q41 -22 42 -6Q44 8 30 8Z',C.tint,C.blue,3);
for(let j=-1;j<=1;j++)g+=ln(22*j+3,19,22*j-5,33,C.blue,4)
}else{
g+=circ(0,0,20,C.amber,.19,C.amber,3);
for(let j=0;j<8;j++){const a=j*Math.PI/4;g+=ln(29*Math.cos(a),29*Math.sin(a),39*Math.cos(a),39*Math.sin(a),C.amber,3.4)}
}
return put(g,x,y)
}
storyboard('agent',(i,p,steps)=>{
let g=lessonChip(347,28,576,49,i===0?'对照普通对话：输入一句 → 回复一句即结束':'智能体闭环：围绕目标规划、调工具并观察纠偏',i===0?C.sub:C.cyan,C.card,21,i===0?C.grid:C.blue);
const nodes=[[153,121],[541,121],[541,262],[153,262]];
const loop=['明确目标','规划步骤','行动/调工具','观察结果'];
const edges=[[[265,121],[428,121]],[[541,154],[541,227]],[[428,262],[265,262]],[[153,227],[153,154]]];
const round=i===3?seg(p,.04,.85)*4:0;
const active=i===3?(3+Math.floor(round))%4:i===4?-1:i;
nodes.forEach(([x,y],j)=>{
const on=active===j,c=on?C.green:i===4?C.sub:C.blue;
const q=i===3&&on?round%1:i<3&&j===i?seg(p,.09,.74):1;
if(on)g+=box(x-117,y-38,234,76,c,23,'none',0,.1);
g+=lessonChip(x,y,210,58,loop[j],c,on?C.good:C.card,24,c);
g+=channelPath(edges[j],on?C.green:C.edge,q,on?3.7:2)
});
if(i>=2&&i<=3)g+=forecastIcon(347,192,i===2||p<.57);
else if(i===4)g+=lessonChip(347,190,222,59,'人工确认',C.amber,C.card,25,C.amber);
else g+=tx(347,199,i?'排时间表':'运动会日程',24,C.ink,615);
const lines=[['接收目标','安排本周','运动会日程'],['查天气','核对场地','排时间表'],['查天气','周四下午有雨','室外跑道无法使用'],['室内馆周四已占满','改查周五晴天档期','周五天晴 · 跑道空闲'],['生成备选草案','停在人工确认关口','老师最终拍板确认']][i];
let right='';
lines.forEach((s,j)=>{
const q=i===3?seg(p,.09+j*.22,.25+j*.22):1,c=q===1?C.green:C.sub;
right+=lessonChip(178,45+102*j,341,61,s,c,C.card,23,j===1?c:C.grid);
if(j<2)right+=arrow(178,79+102*j,178,112+102*j,C.edge,2)
});
return {panel:g,heading:'整理运动会雨天备选日程',right,focus:steps[i],note:lines.join('　')}
});

function recordedPresenter(x,y,t,detail){
const mouth=3+5*(.5+.5*Math.cos(t*Math.PI*10)),blink=1-.94*Math.sin(Math.PI*seg(t,.22,.29));
let g=shape('M-92 96Q-89 52 -40 45H40Q89 52 92 96Z',C.tint,C.blue,2.5)+
shape('M-15 38V53L0 68L15 53V38Z',C.card,C.edge,2.2)+
shape('M-50 -18Q-50 -72 0 -72Q52 -72 50 -18Q49 42 0 48Q-48 43 -50 -18Z',C.card,C.edge,2.8)+
shape('M-51 -7Q-66 -83 1 -79Q63 -78 51 -8Q33 -23 22 -48Q-3 -26 -42 -26Z',C.sub);
for(const a of [-18,18])g+='<g transform="translate('+a+' -7) scale(1 '+r2(blink)+')">'+circ(0,0,4,C.ink)+'</g>';
g+=path('M-13 18Q0 '+(18+mouth)+' 13 18Q0 '+(15-mouth)+' -13 18',C.sub,2.4);
if(detail)g+=box(-24,6,48,28,'none',8,C.red,2.5)+path('M49 -18Q49 42 0 48',C.amber,3.8,.96,'7 5')+box(-31,-18,62,22,'none',8,C.amber,1.7);
return put(g,x,y)
}
storyboard('deepfake',(i,p,steps)=>{
let g=box(6,2,319,315,C.card,13,C.grid,1.7)+recordedPresenter(166,93,i<2?p:.12,i===1);
g+=ln(25,194,305,194,C.grid,2)+microform(signals().examples[3],33,222,268,17,C.blue,74);
g+=tx(165,270,'某校通知停课',22,C.ink,605)+tx(165,300,'改线上收费培训',22,C.red,630);
if(i===0||i===1){
const anchors=i?['边缘光影','口型与眨眼异常','发音节奏']:['少量照片','几秒录音','合成视频'];
anchors.forEach((s,j)=>{
const y=54+j*103,hot=i===1&&p>=.04+j*.17;
g+=lessonChip(545,y,267,61,s,hot?C.red:C.ink,C.card,23,hot?C.red:C.grid);
const xy=i?[[215,64],[190,113],[300,221]][j]:[[258,79],[301,222],[310,282]][j];
g+=channelPath([[xy[0],xy[1]],[360,xy[1]],[400,y]],hot?C.red:C.edge,i===1?seg(p,.01+j*.18,.31+j*.18):1,2)
})
}else{
const chain=i===2;
const items=chain?['拍摄原件','AI 音频替换','画面编辑']:i===3?['转存后常丢凭证','无凭证不等于假','改查原始首发出处']:['学校官方通知栏','班主任电话/当面核实','切勿盲目转账'];
g+=box(351,2,337,315,C.card,13,C.grid,1.7);
g+=tx(519,39,chain?'情形一：带凭证查签名链':i===3?'情形二：无凭证查首发':'多方独立核实',21,C.ink,645);
items.forEach((s,j)=>{
const y=92+j*90,on=j===0||p>.19*j,ink=!on?C.sub:i===4&&j===2?C.red:chain?C.blue:C.green;
g+=lessonChip(519,y,303,50,s,ink,on&&i===4&&j===2?C.bad:C.card,21.5,ink);
if(j<2)g+=channelPath([[519,y+26],[519,y+62]],ink,seg(p,.12+j*.19,.24+j*.19))
})
}
return {panel:g,heading:'案例：疑似合成的校园停课收费视频',report:steps[i],focus:['逼真合成','肉眼难辨','查数字签名链','无凭证查首发','切勿转账'][i],
note:['少量照片加几秒录音即可合成','高水准伪造单靠肉眼很难看穿','看记录的编辑链路，仍须查事实','另种常见情形，与情形一并列','官方渠道或当面独立核实'][i]}
});

/* Standalone layouts for reading, projection and print. Sizes are in viewBox units. */
const illustrations=new Map(),formats=new Map();
function piece(ids,kind,draw){
for(const id of Array.isArray(ids)?ids:[ids]){
if(illustrations.has(id))throw Error('Duplicate illustration '+id);
illustrations.set(id,draw);formats.set(id,kind)
}
}
function lineWrap(s,count=14){
const width=x=>glyphUnits(x);
if(width(s)<=count)return [s];
const tokens=String(s).match(/[+\-−]?\d+(?:\.\d+)?(?:\s*[%℃]| *(?:个词元|小时|分钟|厘米|千瓦|秒|张|人|道|次|项|倍|度|组))?|[A-Za-z]+|./gu)||[];
const target=Math.ceil(width(s)/count),preferred=width(s)/target;
const lines=[];
while(tokens.length&&width(tokens.join(''))>count){
let cum=0,pick=1,minCost=1e7;
for(let j=0;j<tokens.length-1;j++){
let ch=tokens[j],next=tokens[j+1];cum+=width(ch);
if(cum>count+.42)break;
const cost=Math.abs(cum-preferred)+(/[，。、？！：）」”]/u.test(next)?50:0)+(/[（“「]/u.test(ch)?50:0)-(/[，。？！、]/u.test(ch)?4:0);
if(cost<minCost){minCost=cost;pick=j+1}
}
lines.push(tokens.splice(0,pick).join('').trim())
}
if(tokens.length)lines.push(tokens.join('').trim());return lines
}
function paperTheme(dark){
const t=stageTheme(dark);
return {paper:t.stage,bright:t.card,deep:t.tint,gap:t.track,
ink:t.ink,sub:t.sub,hint:t.sub,line:t.grid,a:t.blue,b:t.green,c:t.purple,warn:t.amber}
}

function assetUrl(k){return (typeof DATA!=='undefined'&&DATA.assets?.[k])||''}
function pagePlate(a,compact=false,dim=false,prefix='p'){
const W=compact?420:980,H=compact?356:325,q=compact,prefixId=prefix+(q?'s':'l')+a.id;
const dark=dim,p=paperTheme(dark),url=n=>'url(#'+prefixId+n+')',mid=W/2;
const clips=[];
const photo=(key,x,y,w,h,rad=12,border='',bw=1.5)=>{
const src=assetUrl(key);if(!src)return box(x,y,w,h,p.deep,rad,border||p.line,bw);
const cid=prefixId+'img'+clips.length;
clips.push('<clipPath id="'+cid+'"><rect x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" rx="'+rad+'"/></clipPath>');
return '<image href="'+src+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+cid+')"/>'+
(border?box(x,y,w,h,'none',rad,border,bw):'')
};
const label=(x,y,t,n=q?20:22,c=p.ink,w=550,anchor='middle')=>{
let sz=n;
if(anchor==='middle'&&Math.abs(x-mid)<36){
const u=glyphUnits(String(t)),avail=W-(q?26:40);
if(u>0&&u*sz>avail)sz=Math.max(11.5,Math.floor((avail/u)*10)/10);
}
return tx(x,y,esc(t),sz,c,w,anchor);
};
const group=(x,y,text,max=13,n=21,c=p.ink,w=560,align='middle',leading=1.46)=>{
const rows=Array.isArray(text)?text:lineWrap(text,max);
return rows.map((t,i)=>label(x,y+(i-(rows.length-1)*.5)*n*leading,t,n,c,w,align)).join('')
};
const numeral=(x,y,t,c=p.ink,n=q?31:36)=>label(x,y,t,n,c,650);
const key=(x,y,t,c=p.sub,n=q?17:19)=>label(x,y,t,n,c,530);
const glow=(x,y,r,col=p.a)=>circ(x,y,r,col,dark?.065:.045);
const beam=(x,y,u,v,c=p.a,t=2.2)=>ln(x,y,u,v,c,t,.67)+put(shape('M-10 -5L1 0L-10 5Z',c),u,v,1,1,Math.atan2(v-y,u-x)*180/Math.PI);
const pin=(x,y,r,c=p.a)=>glow(x,y,r*2.2,c)+circ(x,y,r,c)+circ(x,y,r*.42,p.paper);
const frame=(x,y,w,h,col,rad=14)=>box(x,y,w,h,p.bright,rad,col||p.line,1.35);
const link=(x,y,u,v,col,s,ty=0)=>{
const n=q?17:19,xx=(x+u)*.5,yy=(y+v)*.5;
return beam(x,y,u,v,col,2)+key(xx,yy-11+ty,s,col,n);
};
const draw=a.word?drawWordPlate:illustrations.get(a.id);
const canvas={n:a.id,q,W,H,mid,url,dark,p,article:a,label,numeral,key,glow,beam,pin,frame,link,group,photo,prefixId};
const data=draw?draw(canvas):standardTrace(canvas);
const ht=data.h||H;
const defs='<defs>'+
'<linearGradient id="'+prefixId+'line" x1=".09" y1=".18" x2=".86" y2=".77"><stop stop-color="'+p.a+'"/><stop offset=".47" stop-color="'+p.b+'"/><stop offset="1" stop-color="'+p.c+'"/></linearGradient>'+
'<pattern id="'+prefixId+'dot" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".85" fill="'+p.hint+'" opacity="'+(dark?.14:.16)+'"/></pattern>'+clips.join('')+(data.defs||'')+'</defs>';
const quoteFace='<style>@font-face{font-family:CJKQuote;src:local(&quot;PingFang SC&quot;),local(&quot;DengXian&quot;),local(&quot;SimHei&quot;);unicode-range:U+2018-201D}</style>';
const svg='<svg xmlns="'+document.documentElement.namespaceURI.replace('1999/xhtml','2000/svg')+'" viewBox="0 0 '+W+' '+ht+'" data-paper="'+(dark?'dark':'light')+'" class="vectorPlate '+(q?'narrowPlate':'widePlate')+'" font-family="CJKQuote, PingFang SC, DengXian, Microsoft YaHei, Noto Sans SC, sans-serif" role="img" aria-label="'+esc(a.figure_text)+'">'+quoteFace+defs+
box(0,0,W,ht,p.paper,q?20:24)+(data.clear?'':box(0,0,W,ht,url('dot'),q?20:24))+
data.art+'</svg>';
return {w:W,h:ht,svg,kind:a.word?.lens.plot||formats.get(a.id)||'trace'}
}
function explainPlate(a){
const m=mediaFor(a,null);
if(m)return renderMediaFigure(m,(a.title||'')+(a.figure_text?'：'+a.figure_text:''));
if(a.animation)return '<ol class="sequenceNotes">'+a.example.map((e,j)=>'<li><i>'+(j+1)+'</i><span>'+esc(e)+'</span></li>').join('')+'</ol>';
const dim=document.documentElement.dataset.theme==='night';
const wide=pagePlate(a,false,dim),narrow=pagePlate(a,true,dim);
return '<figure class="artbook" data-kind="'+wide.kind+'" data-id="'+a.id+'">'+wide.svg+narrow.svg+ib('enlargeArt','expand','放大图解','zoomArt',17)+'</figure>'
}
function redrawPlates(){
if(typeof page!=='undefined'&&page==='films')for(const poster of $$('.poster:has(svg.sheet)')){
const unit=U[poster.dataset.act.split(':')[1]];if(unit?.animation){const sheet=poster.querySelector('svg.sheet');if(sheet)sheet.outerHTML=filmCover(scenes[unit.animation])}
}
const sheet=$('.entryPage .artbook:not(.mediaPlate)');
if(!sheet)return;
const a=mountedPlate(),night=document.documentElement.dataset.theme==='night';
for(const compact of [false,true]){
const drawing=sheet.querySelector(compact?'.narrowPlate':'.widePlate');
if(drawing)drawing.outerHTML=pagePlate(a,compact,night).svg
}
}
function standardTrace({q,W,H,mid,p,article,label,group,beam,pin}){
const part=article.example;
return {art:part.map((s,j)=>{
const x=q?44:178+313*j,y=q?65+111*j:95;
return pin(x,y,9,p.a)+group(q?76:x,q?y+6:175,s,q?15:12,21,p.ink,560,q?'start':'middle')+(j<2?beam(x+(q?0:21),y+(q?21:0),x+(q?0:288),y+(q?85:0),p.hint,1.6):'')
}).join('')}
}
piece('x15','network',({q,p,W,H,label,key,beam,frame,glow,pin,url,prefixId})=>{
const h=q?370:356;
const X=q?206:449,Y=q?162:132,R=q?41:61;
let g='';
const planet=(x,y,r,name,kind)=>{
let v=glow(x,y,r*1.6,kind==='sun'?p.warn:p.a)+glow(x,y,r*1.21,kind==='sun'?p.warn:p.a)+circ(x,y,r,url(kind));
if(kind==='globe'){
for(let j=-2;j<=2;j++){
const u=j/3,w=r*Math.sqrt(1-u*u);
v+=path('M'+(x-w)+' '+(y+u*r)+'q'+w+' '+(-u*r*.34)+' '+(w*2)+' 0','#bdf4ff',1,.7);
v+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r*Math.abs((j+3)*.156)+'" ry="'+r+'" stroke="#b4efff" stroke-width="1" opacity=".47" fill="none"/>'
}
v+=circ(x,y,r,'none',1,'#a1fcff',1.7);
}
return v+label(x,y+r+(q?27:36),name,q?19:23,p.ink,580)
};
const defs=[['globe','#9affee','#2789da','#13286d'],['moon','#f6f6ff','#a7bfdf','#445270'],['sun','#fff9cd','#ffc456','#e7832a']].map(([n,a,b,c])=>'<radialGradient id="'+prefixId+n+'" cx=".29" cy=".22" r=".82"><stop stop-color="'+a+'"/><stop offset=".69" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>').join('');
const mx=q?49:104,sx=q?366:856,r=q?19:31,s=q?29:52;
g+=planet(mx,Y,r,'月球','moon')+planet(X,Y,R,'地球','globe')+planet(sx,Y,s,'太阳','sun');
const l=mx+r+11,u=X-R-11,v=X+R+11,z=sx-s-11;
g+=beam(l,Y,u,Y,p.a)+key((l+u)/2,Y-15,'绕行',p.a,q?17:21)+beam(v,Y,z,Y,p.a)+key((v+z)/2,Y-15,'绕行',p.a,q?17:21);
const b=q?49:299;
if(q)g+=beam(X,110,X,70,p.b)+key(X+40,97,'属于',p.b,17);
else g+=beam(X+70,Y+63,X+213,b-12,p.b)+key(X+171,227,'属于',p.b,21);
const bx=q?X:X+280;
g+=frame(bx-59,b-24,118,48,p.b,24)+label(bx,b+8,'行星',22,p.b,590);
g+=key(q?210:171,q?323:321,'地球 · 一个节点，三条关系',p.sub,q?17:19);
return {art:g,defs,h}
});

const tilesData={

'u7j-3':['计算题 · 每格代表一题',['甲组',9,10],['乙组',90,100],'甲组每错一题影响 10 个百分点，乙组每错一题影响 1 个百分点。'],
'u8j-1':['校园植物识别小程序四组实测 · 跑通不等于认准',['正常返回结果',4,4],['认对真实品种',3,4],'4 次全部顺利弹出名字无闪退，但冬青被错认成了女贞。']
};
piece(['u7j-3','u8j-1'],'parts',({n,q,p,key,W,mid,label,numeral,group})=>{
const [title,...rest]=tilesData[n],h=q?404:365;
let g=key(mid,q?36:44,title,p.sub,q?18:21);
for(let j=0;j<2;j++){
const [name,good,total]=rest[j],c=j?p.b:p.a,percent=Math.round(good*100/total);
const x=q?33:68+473*j,y=q?86+(n==='u7j-3'?110:140)*j:109,w=q?352:376;
const info=name+'　'+good+' / '+total;
g+=label(x,y,info,q?21:24,p.ink,575,'start')+label(x+w,y,percent+'%',q?25:33,c,660,'end');
const dense=Math.max(rest[0][2],rest[1][2])>20,cols=dense?20:total<10?total:10,rows=Math.ceil(total/cols),dx=w/cols,space=dense?3:5,dy=dense?Math.min(20,(q?91:118)/5):q?30:44;
for(let k=0;k<total;k++){
let u=x+dx*(k%cols),v=y+21+Math.floor(k/cols)*dy;
g+=box(u,v,dx-space,dy-space,k<good?c:p.gap,Math.max(2,dy*.13),'none',0,k<good?.95:1);
if(k>=good)g+=ln(u+4,v+dy-space-4,u+dx-space-4,v+4,p.hint,Math.max(1.1,dy*.056),.74)
}
}
if(!q)g+=ln(mid,93,mid,253,p.line,1.3);
g+=group(mid,q?h-47:h-38,rest[2],q?19:38,q?18:22,p.sub,530);
return{art:g,h,clear:true}
});
piece('u7h-1','evidence',({q,W,mid,p,label,frame,group})=>{
const h=q?485:359;
let art=label(q?mid-15:mid,q?38:51,'证据强弱对比 · 口头印象与对照评测（教学示意）',q?17.5:24,p.ink,630);
const columns=[
['弱证据 · 口头印象','我试了两篇感觉很准','样本仅 2 例 · 无统一标准'],
['较强证据 · 对照评测（示意）','假设 AI 与老师各评 200 篇','178 篇同级，一致率 89%（一致≠正确）']
];
columns.forEach(([title,example,scope],i)=>{
const x=q?22:38+461*i,y=q?63+151*i:85,w=q?376:443,height=q?138:171,c=i?p.b:p.warn;
const center=x+w/2;
art+=frame(x,y,w,height,p.line,16)+ln(x+20,y+23,x+20,y+height-23,c,4);
art+=label(center,y+(q?34:41),title,q?18:21,c,610)
+label(center,y+(q?75:93),example,q?20:24,p.ink,635)
+label(center,y+(q?112:139),scope,q?16.5:19,p.sub,540)
});
const reason='判断结论是否可靠，要看样本规模、对照方法与适用边界；评分一致不等于客观准确。';
art+=group(mid,q?407:314,reason,q?18:42,q?17:20,p.sub,540);
return {h,art,clear:true}
});
piece(['u2p-4','u2h-5','u10h-1'],'scale',({n,q,W,H,mid,p,label,key,group,beam,numeral,glow,frame,pin})=>{
const spec={
'u2p-4':['同一张成图用三次',['重复生成','三次都重算','3 次生成',3],['保留成图','后两次读取','1 次生成',1],'少生成 2 次。读取文件本身也会用电。'],
'u2h-5':['计算题 · 单次用电 × 次数',['原来','1 度 × 10 次','10 度',10],['后来','0.5 度 × 30 次','15 度',15],'每次少用一半，总用电却多了 5 度。'],

'u10h-1':['计算题 · 每次多等 2 秒',['100 次','2 × 100','200 秒',200],['1 万次','2 × 10000','2 万秒',20000],'总计约 5 小时 33 分，分散在一万次等待中。'],

}[n];
const h=q?373:334,peak=Math.max(spec[1][3],spec[2][3]);
let g=label(mid,q?40:51,spec[0],q?18:22,p.sub,550);
for(let j=0;j<2;j++){
const [l,calc,amount,v]=spec[j+1],y=q?98+j*102:130+86*j,c=j?p.b:p.a;
g+=label(q?32:55,y,l,q?20:23,p.ink,610,'start')+key(q?198:292,y,calc,p.sub,q?18:22)+label(q?387:912,y,amount,q?21:26,c,640,'end');
const x=q?34:414,base=x,w=q?349:330;
const y1=q?y+31:y-9;
g+=ln(x,y1,x+w,y1,p.gap,14);
const end=x+(w-5)*v/peak;
if(n!=='u10h-1'||j)g+=ln(base,y1,end,y1,c,14);
else g+=box(base,y1-7,(w-5)*v/peak,14,c,1)
}
g+=group(mid,q?318:292,spec[3],q?19:42,q?18:21,p.sub,550);
return {art:g,h,clear:true}
});

/* Two branches of the same starting point. Every link has a named operation. */
const forks={
'u1j-1':['一次答题','能够记录','实际用了多久','本次用时','不能据此断定','不擅长数学','证据不足','一次表现不能定义一个人。'],
'u4h-6':['客服任务分工','重复留言初分','系统先分报修与咨询','减少机械归类','模糊复杂案例','转交人工客服复核','守住处理质量','岗位中各项任务的比重随人机协作改变。'],
'u10h-5':['批改写稿权衡','短期视角','本次总用时变化','连校对算总用时','长期视角','撤掉工具独立做题','另做新题复验','短期省时与长期能力须分别检查。'],

'u4h-1':['公共服务','线上入口','有网络和设备','在线办理','无法联网','检查替代入口','能否线下办','比较两条途径需要的条件，核实谁还能完成。'],
};
piece(Object.keys(forks),'fork',({n,q,p,W,H,mid,label,key,frame,beam,group,glow,pin})=>{
const [origin,...data]=forks[n],h=q?390:327;
let g='';
if(q){
g+=label(210,44,origin,23,p.ink,650);
g+=path('M210 61V82M97 103V82H323V103',p.line,2.5);
for(let j=0;j<2;j++){
const x=107+206*j,c=j?p.b:p.a;
g+=pin(x,106,6,c)+label(x,151,data[j*3],Math.min(21,185/glyphUnits(data[j*3])),c,625);
g+=group(x,205,data[j*3+1],9,18,p.sub,520)+beam(x,236,x,253,c,1.8);
g+=label(x,289,data[j*3+2],Math.min(23,186/glyphUnits(data[j*3+2])),p.ink,640);
}
g+=group(mid,343,data[6],18,17,p.sub,510)
}else{
g+=glow(151,140,102,p.a)+glow(151,140,80,p.a);
g+=label(151,149,origin,Math.min(24,209/glyphUnits(origin)),p.ink,645);
for(let j=0;j<2;j++){
const y=76+126*j,c=j?p.b:p.a;
const d='M265 141C302 141 274 '+y+' 327 '+y;
g+=path(d,c,2,.75)+pin(329,y,6,c);
g+=label(364,y+8,data[j*3],22,c,590,'start')+label(641,y+8,data[j*3+1],Math.min(22,209/glyphUnits(data[j*3+1])),p.sub,520);
g+=beam(752,y,790,y,c,1.8)+label(877,y+8,data[j*3+2],Math.min(23,171/glyphUnits(data[j*3+2])),p.ink,620);
}
g+=ln(70,259,910,259,p.line,1.3)+key(490,302,data[6],p.sub,21)
}
return {art:g,h}
});

/* Evidence first. The marked part of the source remains visible while the
small change is isolated, so no one has to recall the previous wording. */
const revisions={
'u6j-3':['2026 年素养框架 · 核对表头和单位','待核对说法','36 项指标','原文实为 12 项指标','12 × 3 = |36| 条学段要求','每项指标在小学、初中、高中各列一条，36 指学段要求数。'],
'u7p-4':['使用指南 · 漏掉限定词会改变范围','漏词错写版本','禁止小学生使用（|漏掉独自|）','完整国家原文','禁止学生|独自|使用开放式生成','漏掉独自会把限制错误扩大；原文允许教师课内适当辅助。'],
'u11p-4':['待检验绝对说法 · 所有会飞的动物都是鸟', '真实反例记录', '蝙蝠会飞却是|哺乳动物|', '能作出的判断', '绝对说法|不成立|', '一条反例即可推翻全都对，但不能由此推出全都错。'],
'u7j-6':['按不同问题并列查阅两份国家文件','能怎么用 · 2025 使用指南','查|生成工具使用范围|','要学什么 · 2026 素养框架','查|各学段素养要求|','两份文件并列互补而非替代，引用时分别标明版本与条款。'],
'u4j-1':['原文 · The bank is covered in grass.（grass 是草）','按常见意思直译','银行|上长满了草','结合长草线索复核','河岸|上长满了草','bank 一词多义，长草这条线索支持译成河岸。'],
'u2h-8':['关键系统升级上线前（例：成绩整理系统）', '变更前留备份', '封存稳定旧版与备份', '遇异常（如漏掉整列）', '立即急停并切回旧版', '事前设清停止条件并演练恢复，把控制权握在人手里。'],

'u8p-4':['教室智能垃圾箱 · 2 个反光塑料瓶被误认成易拉罐', '直接按识别数统计', '易拉罐|被多算成 6 个|', '定位修错后再重算', '易拉罐|恢复为 4 个|', '顺着流水线找回首次误判的视觉环节，先改错行再重算总数。'],
};
function spanLine(env,x,y,source,shade,limit){
const {q,p,label}=env;
const parts=source.split('|'),raw=parts.join(''),leftFirst=parts.length===2&&!/[，、＋]/.test(parts[0])&&
(parts[0].length<parts[1].length||/^[0-9]|银行|河岸|全体|回答者|校牌|月/.test(parts[0]));
const pick=parts.length===3?1:parts.length===2?(leftFirst?0:1):-1;
const size=Math.min(q?24:28,limit/(glyphUnits(raw)+.36));
let x0=x-glyphUnits(raw)*size/2,g='';
parts.forEach((s,k)=>{
if(!s)return;
const w=glyphUnits(s)*size,c=k===pick;
if(c)g+=box(x0-3,y-size*.97,w+6,size*1.42,shade,6,'none',1,.085)+ln(x0+1,y+size*.39,x0+w-1,y+size*.39,shade,2);
g+=label(x0,y,s,size,c?shade:p.ink,c?630:540,'start');x0+=w;
});return g
}
piece(Object.keys(revisions),'edit',env=>{
const {q,W,n,p,label,mid,key,beam,group}=env, [start,a,x,b,y,reason]=revisions[n];
const h=q?372:291;
let g=group(mid,q?43:49,start,q?19:42,q?18:21,p.sub,540);
const l=q?mid:240,r=q?mid:742;
const top=q?99:99,end=q?222:99;
g+=key(l,top,a,p.sub)+spanLine(env,l,top+45,x,p.warn,q?358:397)+key(r,end,b,p.b)+spanLine(env,r,end+45,y,p.b,q?358:397);
g+=n==='u7j-6'?(q?ln(60,181,360,181,p.line,1.3):ln(mid,86,mid,168,p.line,1.5)):(q?beam(mid,169,mid,193,p.hint,1.8):beam(471,130,517,130,p.hint,1.8));
g+=ln(q?27:61,h-84,W-(q?27:61),h-84,p.line,1.2);
g+=group(mid,h-(q?39:33),reason,q?18:41,q?17:21,p.sub,520);
return {art:g,h,clear:true}
});

/* Small specimens are plotted in a single, comparable coordinate space. */
function stripLayout(env,data,draw,compare=false){
const {W,mid,q,p,label,group,key,beam}=env;
let g='';const h=q?413:312;
data.forEach(([title,word],j)=>{
const x=q?93:170+320*j,y=q?66+133*j:134;
g+=put(draw(j),x,y,q?.68:1);
if(q){
g+=label(190,y-16,title,18,p.sub,530,'start')+group(190,y+27,word,10,19,p.ink,570,'start',1.32)
}else{
g+=key(x,48,title,p.sub,20)+group(x,249,word,12,22,p.ink,580)
}
if(j<2){
if(compare)g+=q?ln(27,y+66,389,y+66,p.line,1):ln(x+160,61,x+160,255,p.line,1.3);
else g+=q?beam(94,y+47,94,y+77,p.hint,1.8):beam(x+133,135,x+181,135,p.hint,1.8);
}
});
return {art:g,h}
}
function spectrumMini(p,key='hello'){
return microform(lessonSound(key),-98,0,196,50,p.b,61)
}
/* 04 识别、预测与生成：三幅实景摄影/精绘卡片 + HUD 识别框与趋势叠加 */
piece('u3p-2','functions',env=>{
const {q,W,mid,p,label,key,frame,photo}=env;
const h=q?560:406;
let g=label(mid,q?34:40,'人工智能最常见的三类本领',q?19:23,p.ink,660);
const cards=[
{t:'识别',sub:'认出眼前已有的事物',img:'ch1_04_cat',c:p.a,badge:'认出：橘猫 99%',foot:'窗台照片 → 框出橘猫'},
{t:'预测',sub:'按规律估出未知走势',img:'ch1_04_weather_sky',c:p.c,badge:'明早降雨 80%',foot:'云层气压走势 → 降雨概率'},
{t:'生成',sub:'按文字创作全新画作',img:'ch1_04_lighthouse',c:p.b,badge:'夕阳下的海边灯塔',foot:'文字要求 → 画出全新海景'}
];
const drawOverlay=(j,x,y,w,ih,c)=>{
if(j===0){
const bx=x+w*.24,by=y+ih*.11,bw=w*.46,bh=ih*.80;
return box(bx,by,bw,bh,'none',8,'#38BDF8',2.4)+
path('M'+bx+' '+(by+16)+'V'+by+'H'+(bx+16)+'M'+(bx+bw)+' '+(by+16)+'V'+by+'H'+(bx+bw-16)+'M'+bx+' '+(by+bh-16)+'V'+(by+bh)+'H'+(bx+16)+'M'+(bx+bw)+' '+(by+bh-16)+'V'+(by+bh)+'H'+(bx+bw-16),'#FFFFFF',2.6)+
box(bx,by-2,108,24,'#0284C7',6)+label(bx+54,by+15,'橘猫 · 99%',13,'#FFFFFF',680)
}
if(j===1){
const gx=x+14,gy=y+ih-48,gw=w-28;
const pts=[[gx+10,gy+26],[gx+gw*.33,gy+20],[gx+gw*.62,gy+8],[gx+gw*.90,gy-6]];
return box(gx-4,gy-18,gw+8,56,'rgba(15,23,42,.68)',10,'rgba(255,255,255,.22)',1)+
path('M'+pts[0][0]+' '+pts[0][1]+'L'+pts[1][0]+' '+pts[1][1]+'L'+pts[2][0]+' '+pts[2][1],'#93C5FD',2.6)+
path('M'+pts[2][0]+' '+pts[2][1]+'L'+pts[3][0]+' '+pts[3][1],'#FBBF24',2.8,1,'5 4')+
pts.slice(0,3).map(([px,py])=>circ(px,py,3.5,'#93C5FD')).join('')+
circ(pts[3][0],pts[3][1],4.8,'#FBBF24',1,'#FFF',1.4)+
label(gx+gw*.5,gy+30,'未来 12 小时降雨概率升至 80%',12.5,'#F8FAFC',620)
}
return box(x+12,y+10,w-24,28,'rgba(15,23,42,.74)',14,'rgba(94,234,212,.55)',1.2)+
label(x+w/2,y+29,'提示：夕阳下的海边灯塔',13,'#5EEAD4',640)
};
cards.forEach((item,j)=>{
if(q){
const y=56+j*156;
g+=frame(18,y,384,144,p.line,16);
g+=photo(item.img,28,y+12,162,120,12,item.c,1.6)+drawOverlay(j,28,y+12,162,120,item.c);
g+=box(204,y+16,58,24,item.c,12,'none',0,.15)+label(233,y+33,item.t,15,item.c,700);
g+=label(204,y+64,item.sub,16.5,p.ink,630,'start');
g+=label(204,y+94,item.foot,14.5,p.sub,530,'start');
g+=box(204,y+108,184,24,p.deep,8,item.c,1.1)+label(296,y+124,item.badge,13,item.c,640);
}else{
const x=34+j*310,w=292,y=62,ih=194;
g+=frame(x,y,w,300,p.line,18);
g+=box(x+16,y+14,68,28,item.c,14,'none',0,.14)+label(x+50,y+33,item.t,17,item.c,700);
g+=label(x+96,y+33,item.sub,15.5,p.sub,560,'start');
g+=photo(item.img,x+14,y+52,w-28,ih,13,item.c,1.6)+drawOverlay(j,x+14,y+52,w-28,ih,item.c);
g+=label(x+w/2,y+276,item.foot,16.5,p.ink,610);
}
});
g+=key(mid,h-18,q?'三者常联手：大模型写新句也靠一步步预测下一词。':'三者常配合工作：给陌生照片分类用到预测，大模型写新句子也靠一步步预测下一词。',p.sub,q?14.5:17.5);
return {art:g,h,clear:true}
});

/* 03 输入、处理与输出：实拍番茄炒蛋照片分两路处理（彻底告别语音重复） */
piece('u9p-5','pipeline',env=>{
const {q,W,mid,p,label,key,frame,beam,photo}=env;
const h=q?512:382;
let g=label(mid,q?34:40,'同一张菜品实拍照片 · 选不同处理程序得到不同结果',q?17:23,p.ink,660);
if(q){
g+=key(mid,64,'1. 输入（同一张餐桌照片）',p.a,15.5);
g+=photo('ch1_03_dish',mid-116,74,232,124,14,p.a,1.8);
g+=path('M150 202V222H106V238M270 202V222H314V238',p.a,2.1);
[
{cx:106,c:p.b,t:'处理 A：热量估算',s:'分析菜量与食材比例',out:'约 380 千卡'},
{cx:314,c:p.c,t:'处理 B：菜谱识别',s:'辨认菜品并匹配做法',out:'番茄炒蛋 · 3步'}
].forEach(b=>{
g+=frame(b.cx-94,240,188,88,b.c,13)+label(b.cx,272,b.t,16,b.c,670)+key(b.cx,302,b.s,p.sub,14);
g+=beam(b.cx,332,b.cx,362,b.c,2.1);
g+=frame(b.cx-94,366,188,64,b.c,13)+label(b.cx,404,b.out,18.5,b.c,700);
});
g+=key(mid,470,'输入材料一模一样，结果取决于中间选了哪种处理程序。',p.sub,15);
}else{
g+=key(162,74,'输入 · 同一张原始照片',p.a,17.5)+key(508,74,'处理 · 对照片做不同分析',p.sub,17.5)+key(826,74,'输出 · 完全不同的结果',p.sub,17.5);
g+=frame(36,92,252,216,p.a,16)+photo('ch1_03_dish',48,104,228,158,12,p.line,1.2)+label(162,289,'番茄炒蛋实拍照片',17,p.ink,630);
const rows=[
{ry:146,c:p.b,t:'处理 A：营养热量估算',s:'识别番茄与鸡蛋分量，换算热量',o1:'约 380 千卡',o2:'营养参考数值'},
{ry:258,c:p.c,t:'处理 B：菜谱做法识别',s:'认出菜品名称，调出家庭烹饪步骤',o1:'番茄炒蛋',o2:'备料 → 炒蛋 → 炒匀'}
];
rows.forEach(r=>{
g+=path('M292 200C332 200 326 '+r.ry+' 364 '+r.ry,r.c,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.c),368,r.ry);
g+=frame(374,r.ry-44,274,88,r.c,15)+label(511,r.ry-9,r.t,19.5,r.c,670)+key(511,r.ry+22,r.s,p.sub,15.5);
g+=beam(652,r.ry,702,r.ry,r.c,2.4);
g+=frame(708,r.ry-44,236,88,r.c,15)+label(826,r.ry-7,r.o1,23,r.c,700)+key(826,r.ry+24,r.o2,p.sub,15);
});
g+=ln(46,334,934,334,p.line,1.2)+key(mid,360,'同一张菜品照片交给不同程序，分别输出热量数值与烹饪菜谱。',p.sub,17.5);
}
return {art:g,h,clear:true}
});

/* 05 语音合成：精工深色声学合成台（双多音词语境 → 音调声波带 → 柔美发声） */
piece('x02','tts',env=>{
const {q,W,mid,p,label,key,frame}=env;
const h=q?476:376;
let g=box(0,0,W,h,'#0B1528',q?20:24);
g+=label(mid,q?34:40,'语音合成：先结合前后字定读音与停顿，再生成平滑声波',q?16.5:22, '#F8FAFC',660);
const smoothRibbon=(x,y,w,amp,col,freq,phase)=>{
let pts=[];
for(let k=0;k<=48;k++){
const u=k/48,envl=Math.sin(Math.PI*u);
const dy=Math.sin(u*Math.PI*freq+phase)*amp*envl;
pts.push([r2(x+u*w),r2(y+dy)])
}
const d=pts.map(([px,py],i)=>(i?'L':'M')+px+' '+py).join('');
return path(d,col,8,.16)+path(d,col,2.8,.95)
};
const rows=[
{pre:'音',poly:'乐',py:'yīn yuè',tone:'柔和连读',col:'#38BDF8',freq:8,ph:0},
{pre:'快',poly:'乐',py:'kuài lè',tone:'轻快收尾',col:'#34D399',freq:11,ph:1.4}
];
if(q){
rows.forEach((r,j)=>{
const y=62+j*156;
g+=box(18,y,384,140,'#132340',15,r.col,1.5);
g+=box(32,y+18,96,54,'#0E1A30',11,'#273E63',1.2)+label(64,y+54,r.pre,28,'#E2E8F0',600)+box(82,y+24,38,42,r.col,8,'none',0,.2)+label(101,y+54,r.poly,28,r.col,720);
g+=label(192,y+44,r.py,24,r.col,700)+label(192,y+68,r.tone,14,'#94A3B8',540);
g+=box(262,y+18,126,54,'#0E1A30',11,r.col,1.2)+smoothRibbon(272,y+45,106,18,r.col,r.freq,r.ph);
g+=label(210,y+114,j===0?'跟着音字读 yuè → 生成平缓柔美的音乐人声':'跟着快字读 lè → 生成明快上扬的快乐人声',14,'#CBD5E1',550);
});
g+=box(40,382,340,48,'#132340',24,'#38BDF8',1.6)+smoothRibbon(64,406,110,12,'#38BDF8',10,0)+label(268,412,'点击下方按钮试听合成人声',15,'#F8FAFC',640);
}else{
g+=label(144,74,'1. 结合前后字辨认多音字',16.5,'#94A3B8',580)+label(420,74,'2. 标定读音与轻重声调',16.5,'#94A3B8',580)+label(760,74,'3. 合成连续起伏的自然声波',16.5,'#94A3B8',580);
rows.forEach((r,j)=>{
const cy=148+j*118;
g+=box(42,cy-48,204,96,'#132340',15,'#273E63',1.3);
g+=label(122,cy+12,r.pre,38,'#F8FAFC',620,'end')+box(134,cy-28,54,56,r.col,11,'none',0,.18)+label(161,cy+12,r.poly,38,r.col,740);
g+=path('M252 '+cy+'H296',r.col,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.col),300,cy);
g+=box(306,cy-48,228,96,'#132340',15,r.col,1.6)+label(420,cy-4,r.py,28,r.col,720)+label(420,cy+28,'语境定音 · '+r.tone,15.5,'#CBD5E1',540);
g+=path('M540 '+cy+'H584',r.col,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.col),588,cy);
g+=box(594,cy-48,342,96,'#0F1D36',15,r.col,1.4)+
ln(614,cy,916,cy,'#273E63',1.2)+
smoothRibbon(614,cy,302,32,r.col,r.freq,r.ph)+
smoothRibbon(614,cy,302,16,'#F8FAFC',r.freq*1.7,r.ph+1.1);
});
g+=label(mid,346,'先看清多音字与停顿，再把拼音节奏合成为连续平滑的人声波形（下方按钮可直接试听）',17,'#94A3B8',540);
}
return {art:g,h,clear:true}
});

/* 06 样本与标签：真实垃圾分类实物照 + 标准标签（彻底告别像素 2） */
piece(['u3p-6'],'signal',env=>{
const {q,W,mid,p,label,key,frame,photo}=env;
const h=q?518:374;
let g=label(mid,q?34:40,'每张真实实物照片（样本）配上人工答案（标签）= 训练数据',q?16.5:22,p.ink,660);
const items=[
{img:'ch2_02_bottle',name:'塑料水瓶',tag:'标签：可回收物',c:p.a},
{img:'ch2_02_peel',name:'香蕉皮',tag:'标签：厨余垃圾',c:p.b},
{img:'ch2_02_battery',name:'废旧电池',tag:'标签：有害垃圾',c:'#DC2626'}
];
if(q){
items.forEach((it,j)=>{
const y=62+j*126;
g+=frame(20,y,380,112,it.c,15)+photo(it.img,32,y+12,88,88,11,p.line,1.2);
g+=label(142,y+44,'样本 '+(j+1)+'：'+it.name,18,p.ink,650,'start');
g+=box(142,y+60,164,32,it.c,16,'none',0,.14)+label(224,y+82,it.tag,15.5,it.c,680);
});
g+=box(28,448,364,46,p.deep,12,p.a,1.4)+label(mid,477,'成批配对打包 → 组成可靠训练数据集',16,p.a,660);
}else{
items.forEach((it,j)=>{
const x=38+j*232,w=208,y=72;
g+=frame(x,y,w,230,it.c,16)+photo(it.img,x+18,y+16,172,146,12,p.line,1.2);
g+=label(x+w/2,y+184,'样本 '+(j+1)+'：'+it.name,17,p.ink,620);
g+=box(x+18,y+194,172,28,it.c,14,'none',0,.14)+label(x+w/2,y+214,it.tag,14.5,it.c,680);
});
g+=path('M714 186H754',p.a,2.6)+put(shape('M-9 -5L1 0L-9 5Z',p.a),758,186);
g+=frame(764,88,180,196,p.a,18)+box(784,108,140,34,p.a,17,'none',0,.14)+label(854,131,'训练数据集',18,p.a,700);
g+=label(854,178,'照片 + 标准答案',16.5,p.ink,620)+label(854,208,'缺一不可',16,p.sub,560)+
box(784,228,140,36,p.deep,10,p.warn,1.3)+label(854,251,'贴错标签会学歪',14.5,p.warn,650);
g+=key(mid,346,'训练数据必须涵盖各类实物且答案准确，机器才能从对照里学出正确规律。',p.sub,17.5);
}
return {art:g,h,clear:true}
});

piece('u4p-1','signal',env=>{
const {p,key,label,pin}=env,head=[['声音','发出请求'],['识别目标','对应的灯和动作'],['亮度设定','四成就是 40%']];
return stripLayout(env,head,j=>{
if(j===0)return put(spectrumMini(p,'lamp'),0,-29,.75)+label(0,26,'把客厅灯亮度',env.q?25:21,p.a,590)+label(0,env.q?65:62,'改为四成',env.q?25:21,p.a,590);
if(j===1)return label(0,-12,'客厅灯',30,p.ink,610)+label(0,37,'设为 40%',23,p.a,580);
return key(0,-31,'40%',p.b,29)+ln(-98,10,98,10,p.gap,12)+ln(-98,10,-19.6,10,p.b,12)+pin(-19.6,10,9,p.b)+key(-97,50,'0',p.sub,23)+key(82,50,'100%',p.sub,23)
})
});
/* 校园智能温室四环系统图（替代简陋绿喇叭） */
piece('u10p-1','signal',env=>{
const {q,W,mid,p,label,key,frame,beam}=env,h=q?520:366;
let g=label(mid,38,'校园智能温室：硬件感知 + 模型计算 + 机械执行 + 人工兜底',q?16.5:21.5,p.ink,660);
const stages=[
['1. 传感器感知','土壤湿度 24%','把物理湿度变成数字',p.a],
['2. 模型计算','比对养护规律','判断是否缺水',p.c],
['3. 水泵执行','定量自动滴灌','补水 150 毫升',p.b],
['4. 人工巡检','值日同学核查','防传感器误报淹水',p.warn]
];
if(q){
stages.forEach(([t1,t2,t3,c],j)=>{
const y=68+j*104;
g+=frame(26,y,368,84,c,14)+label(46,y+30,t1,17,c,700,'start')+label(374,y+30,t2,17,p.ink,660,'end')+label(46,y+62,t3,15.5,p.sub,540,'start');
if(j<3)g+=beam(mid,y+86,mid,y+100,c,2);
});
}else{
stages.forEach(([t1,t2,t3,c],j)=>{
const x=34+j*234;
g+=frame(x,86,204,202,c,16)+box(x+14,102,176,34,c,10,'none',0,.14)+label(x+102,125,t1,16.5,c,700)+
label(x+102,188,t2,19.5,p.ink,680)+label(x+102,246,t3,15,p.sub,560);
if(j<3)g+=beam(x+208,186,x+230,186,c,2.4);
});
}
g+=key(mid,h-26,'一个可靠 AI 系统绝不止屏幕里的模型，传感器、执行器与人工安全闸缺一不可。',p.sub,q?13.5:16.5);
return {art:g,h,clear:true}
});
/* 最小可行原型：实拍银杏叶识图三步原型 */
piece('u12p-4','signal',env=>{
const {q,W,mid,p,label,key,frame,beam,photo}=env,h=q?540:382;
let g=label(mid,38,'认树叶最小可行原型：先跑通拍照—识别—播报核心链路',q?16.5:21.5,p.ink,660);
if(q){
g+=photo('ch10_leaf_scan',42,64,336,154,12,p.a,2)+label(mid,240,'1. 拍下操场银杏叶',17,p.a,680)+beam(mid,252,mid,274,p.a,2)+
frame(42,278,336,84,p.c,14)+label(mid,312,'2. 模型识出：银杏叶（95%）',17.5,p.c,680)+label(mid,344,'先验证核心识别靠不靠谱',14.5,p.sub,540)+beam(mid,366,mid,388,p.b,2)+
frame(42,392,336,88,p.b,14)+label(mid,426,'3. 弹出卡片并播报养护小知识',17,p.b,680)+label(mid,458,'跑通后再补徽章与美化界面',14.5,p.sub,540);
}else{
g+=photo('ch10_leaf_scan',42,84,264,202,14,p.a,2)+box(56,96,128,28,'rgba(15,23,42,.82)',14,p.a,1.4)+label(120,115,'1. 实拍输入',14,'#FFF',700)+
label(174,314,'拍下一片真实银杏叶',17,p.ink,620);
g+=beam(316,185,358,185,p.a,2.6);
g+=frame(368,84,244,202,p.c,14)+box(388,104,204,34,p.c,10,'none',0,.14)+label(490,127,'2. 核心识别处理',16.5,p.c,700)+
label(490,188,'识别结果：银杏叶',20,p.ink,680)+box(426,214,128,32,p.b,16,'none',0,.16)+label(490,236,'置信度 95%',16,p.b,700)+
label(490,314,'先验核心准不准',17,p.sub,580);
g+=beam(622,185,664,185,p.b,2.6);
g+=frame(674,84,264,202,p.b,14)+box(694,104,224,34,p.b,10,'none',0,.14)+label(806,127,'3. 输出语音与科普卡',16.5,p.b,700)+
label(806,184,'落叶乔木 · 扇形叶片',17.5,p.ink,640)+label(806,220,'秋季叶片转为金黄色',16.5,p.sub,560)+
box(714,242,184,28,p.b,14,'none',0,.14)+label(806,261,'先带去操场找同学试用 ✓',14,p.b,680)+
label(806,314,'验证有效再加装饰功能',17,p.sub,580);
}
g+=key(mid,h-22,'最小可行原型先拼主干、尽快实地试用，避免花几个月美化却发现核心不好用。',p.sub,q?13.5:16.5);
return {art:g,h,clear:true}
});

/* 06 文字识别：真实走廊实拍门牌 → 虚拟空间摆正与笔画扫描 → 可复制电子文本 */
piece('x03','ocr',env=>{
const {q,W,mid,p,label,key,frame,beam,photo}=env;
const h=q?606:392;
let g=label(mid,q?34:40,'从真实世界到电子文本：文字识别三步转换',q?18:23,p.ink,660);
const scanCard=(x,y,w,ih)=>{
let s=box(x,y,w,ih,'#0E1B33',13,'#38BDF8',1.8);
for(let k=1;k<6;k++)s+=ln(x+w*k/6,y+8,x+w*k/6,y+ih-8,'#1E3A5F',.9);
for(let k=1;k<4;k++)s+=ln(x+8,y+ih*k/4,x+w-8,y+ih*k/4,'#1E3A5F',.9);
const mx=x+w*.10,my=y+ih*.26,mw=w*.80,mh=ih*.44;
s+=box(mx,my,mw,mh,'#162947',8,'#38BDF8',1.4);
s+=box(mx+10,my+8,mw*.36,mh-16,'rgba(56,189,248,.16)',5,'#38BDF8',2,'1')+
box(mx+mw*.42,my+8,mw*.52,mh-16,'rgba(52,211,153,.16)',5,'#34D399',2,'1');
s+=label(mx+10+mw*.18,my+mh*.64,'108',q?22:26,'#7DD3FC',720)+
label(mx+mw*.68,my+mh*.64,'阅览室',q?21:24,'#6EE7B7',700);
s+=ln(mx+mw*.39,my-6,mx+mw*.39,my+mh+6,'#FBBF24',2,1,'4 3');
s+=label(x+w/2,y+ih-16,'自动纠偏摆正 · 逐块提取笔画字形',13.5,'#94A3B8',560);
return s
};
const editorCard=(x,y,w,ih)=>{
let s=frame(x,y,w,ih,p.b,13)+ln(x,y+30,x+w,y+30,p.line,1.2);
s+=circ(x+18,y+15,4.2,'#F87171')+circ(x+32,y+15,4.2,'#FBBF24')+circ(x+46,y+15,4.2,'#34D399');
s+=label(x+w-14,y+20,'电子文档',12.5,p.sub,560,'end');
s+=box(x+22,y+50,w-44,48,'rgba(37,99,235,.13)',8,'none',0)+
label(x+w/2-6,y+83,'108 阅览室',q?24:28,p.ink,680)+
ln(x+w-34,y+58,x+w-34,y+90,p.a,3);
s+=box(x+34,y+112,w-68,30,p.b,15,'none',0,.14)+label(x+w/2,y+132,'✓ 可选中 · 可复制 · 可搜索',13.5,p.b,670);
return s
};
if(q){
g+=label(28,68,'1. 真实世界 · 斜角实拍照片',15.5,p.ink,650,'start')+photo('ch1_06_doorplate',24,78,372,148,13,p.line,1.5);
g+=beam(mid,230,mid,252,p.a,2.2);
g+=label(28,272,'2. 虚拟空间 · 纠偏摆正与拆字',15.5,p.a,650,'start')+scanCard(24,282,372,118);
g+=beam(mid,404,mid,424,p.b,2.2);
g+=label(28,442,'3. 电子输出 · 变成真正文字',15.5,p.b,650,'start')+editorCard(24,452,372,146);
}else{
const y=96,ih=192,w=274;
g+=label(175,78,'1. 真实世界 · 斜角实拍门牌',17.5,p.ink,650)+photo('ch1_06_doorplate',38,y,w,ih,14,p.line,1.5)+
key(175,314,'在电脑眼里只是倾斜的彩色像素点',p.sub,15.5);
g+=beam(318,192,348,192,p.a,2.4);
g+=label(490,78,'2. 虚拟空间 · 摆正与扫描识别',17.5,p.a,650)+scanCard(353,y,w,ih)+
key(490,314,'找出文字框、拉平角度、辨认笔画',p.sub,15.5);
g+=beam(633,192,663,192,p.b,2.4);
g+=label(805,78,'3. 电子输出 · 可复制搜索文本',17.5,p.b,650)+editorCard(668,y,w,ih)+
key(805,314,'变成真正电子文字，方便编辑与检索',p.sub,15.5);
g+=ln(46,342,934,342,p.line,1.2)+key(mid,368,'反光、遮挡或潦草手写容易认错相似字，关键编号和金额须对照原图复核。',p.sub,16.5);
}
return {art:g,h,clear:true}
});

/* 08 计算机视觉：真实城市街景（行人+蓝车+绿灯）三阶对照，彻底告别蓝圆环 */
piece('x04','inspect',env=>{
const {q,W,mid,p,label,key,frame,beam,photo}=env;
const h=q?616:402;
let g=label(mid,q?34:40,'同一张城市路口实拍画面：整图分类 vs 目标检测',q?17.5:23,p.ink,660);
const drawBoxes=(x,y,w,ih)=>{
const objs=[
{rx:.17,ry:.47,rw:.10,rh:.30,c:'#F59E0B',t:'行人'},
{rx:.61,ry:.51,rw:.21,rh:.23,c:'#38BDF8',t:'小汽车'},
{rx:.58,ry:.10,rw:.055,rh:.15,c:'#22C55E',t:'绿灯'}
];
return objs.map(o=>{
const bx=x+w*o.rx,by=y+ih*o.ry,bw=w*o.rw,bh=ih*o.rh,tw=o.t.length*13+14;
return box(bx,by,bw,bh,'none',4,o.c,2.4)+box(bx,by-20,tw,20,o.c,4)+label(bx+tw/2,by-6,o.t,12.5,'#0F172A',720)
}).join('')
};
if(q){
const stages=[
{y:58,t:'1. 车载相机原始画面',sub:'含斑马线行人、右侧蓝车与上方绿灯',mode:0},
{y:240,t:'2. 整图分类（只贴总标签）',sub:'只知是道路场景，不知有几辆车、行人在哪儿',mode:1},
{y:422,t:'3. 目标检测（画框标明位置）',sub:'同时框出行人、小汽车与绿灯的具体位置',mode:2}
];
stages.forEach(s=>{
g+=label(24,s.y+12,s.t,16,s.mode===2?p.b:p.ink,670,'start');
g+=photo('ch1_08_street_cv',24,s.y+22,372,130,12,s.mode===2?p.b:p.line,1.6);
if(s.mode===1){
g+=box(24,s.y+22,372,130,'rgba(15,23,42,.42)',12)+
box(mid-92,s.y+66,184,40,'rgba(15,23,42,.86)',20,'#60A5FA',1.8)+
label(mid,s.y+92,'标签：道路场景',17,'#FFFFFF',680);
}
if(s.mode===2)g+=drawBoxes(24,s.y+22,372,130);
g+=key(mid,s.y+170,s.sub,p.sub,14.5);
});
}else{
const w=284,ih=178,y=86;
const cols=[
{x:30,t:'1. 原始街景画面',sub:'车载视角拍到的真实路口',mode:0,c:p.line},
{x:348,t:'2. 整图分类 · 只给总标签',sub:'不知有几辆车、行人具体在哪',mode:1,c:p.a},
{x:666,t:'3. 目标检测 · 精准画框定位',sub:'分别标出类别与各自准确位置',mode:2,c:p.b}
];
cols.forEach((col,j)=>{
g+=label(col.x+w/2,68,col.t,17.5,j===2?p.b:p.ink,670);
g+=photo('ch1_08_street_cv',col.x,y,w,ih,13,col.c,1.8);
if(col.mode===1){
g+=box(col.x,y,w,ih,'rgba(15,23,42,.42)',13)+
box(col.x+w/2-82,y+ih/2-22,164,44,'rgba(15,23,42,.88)',22,'#60A5FA',1.8)+
label(col.x+w/2,y+ih/2+7,'总标签：道路场景',16,'#FFFFFF',680);
}
if(col.mode===2)g+=drawBoxes(col.x,y,w,ih);
g+=label(col.x+w/2,294,col.sub,15.5,j===2?p.b:p.sub,j===2?640:540);
if(j<2)g+=beam(col.x+w+6,y+ih/2,col.x+w+28,y+ih/2,j?p.b:p.a,2.2);
});
g+=ln(42,334,938,334,p.line,1.2)+key(mid,366,'辅助驾驶避让行人、相册框人像和工厂数零件，都必须依靠目标检测同时标清类别与位置。',p.sub,17);
}
return {art:g,h,clear:true}
});

/* Ch2 数据采集与标注：真实航拍停车场（3辆完整车 + 右缘半截白车），彻底告别蓝圆环 */
piece('u3j-1','inspect',env=>{
const {q,W,mid,p,label,key,frame,photo}=env;
const h=q?560:406;
let g=label(mid,q?34:40,'航拍停车场标注难题：边缘露出一半的车算不算',q?17.5:23,p.ink,660);
const carBoxes=(x,y,w,ih,includeHalf)=>{
const full=[[.028,.37,.238,.24,'车 1'],[.280,.37,.234,.24,'车 2'],[.536,.37,.246,.24,'车 3']];
let s=full.map(([rx,ry,rw,rh,t])=>box(x+w*rx,y+ih*ry,w*rw,ih*rh,'none',6,'#22C55E',2.6)+box(x+w*rx,y+ih*ry-21,44,21,'#22C55E',5)+label(x+w*rx+22,y+ih*ry-6,t,12.5,'#0F172A',720)).join('');
const hx=x+w*.816,hy=y+ih*.37,hw=w*.176,hh=ih*.24;
if(includeHalf){
s+=box(hx,hy,hw,hh,'rgba(245,158,11,.24)',6,'#F59E0B',2.6,'5 4')+
box(hx-22,hy-23,98,22,'#F59E0B',5)+label(hx+27,hy-8,'算不算第 4 辆',12,'#0F172A',720);
}else{
s+=box(hx,hy,hw,hh,'rgba(15,23,42,.52)',6,'#94A3B8',2,'4 3')+
box(hx-4,hy+hh/2-12,78,24,'rgba(15,23,42,.88)',6,'#94A3B8',1)+label(hx+35,hy+hh/2+4,'残缺不计',12,'#E2E8F0',660);
}
return s
};
if(q){
g+=frame(18,56,384,224,p.warn,15)+label(34,82,'1. 没定统一细则 → 标注员答案打架',15.5,p.warn,680,'start');
g+=photo('ch2_04_parking_aerial',30,94,360,148,11,p.line,1.2)+carBoxes(30,94,360,148,true);
g+=label(mid,266,'甲标 4 辆 · 乙标 3 辆，标准不统一让模型无所适从',14,p.warn,600);
g+=frame(18,298,384,234,p.b,15)+label(34,324,'2. 写清细则：只框完整车辆 → 全库一致',15.5,p.b,680,'start');
g+=photo('ch2_04_parking_aerial',30,336,360,148,11,p.b,1.5)+carBoxes(30,336,360,148,false);
g+=label(mid,512,'全体标注员按同一细则复核，产出可靠数据集',14.5,p.b,630);
}else{
const w=432,ih=228,y=96;
g+=frame(34,60,448,292,p.warn,16)+label(258,84,'无统一细则：半截白车引发计数分歧（3 辆 vs 4 辆）',17,p.warn,680);
g+=photo('ch2_04_parking_aerial',42,y,w,ih,12,p.line,1.3)+carBoxes(42,y,w,ih,true);
g+=label(258,342,'不同人凭直觉画框，互相矛盾的标签会把模型教乱',15,p.sub,550);
g+=frame(498,60,448,292,p.b,16)+label(722,84,'写清统一细则：只框完整车辆并专人复核',17,p.b,680);
g+=photo('ch2_04_parking_aerial',506,y,w,ih,12,p.b,1.6)+carBoxes(506,y,w,ih,false);
g+=label(722,342,'全图一致标出 3 辆完整汽车，边缘残缺车统一跳过',15,p.b,620);
g+=key(mid,384,'数据采集覆盖真实多场景，数据标注先定统一细则再复核，才能准备出可靠训练原料。',p.sub,17);
}
return {art:g,h,clear:true}
});

/* Ch2 训练与推理：参数旋钮调优 vs 上锁固定推理（彻底告别鸢尾花） */
piece('u3j-7','ruler',env=>{
const {q,W,mid,p,label,key,frame,beam}=env;
const h=q?488:384;
const dial=(cx,cy,deg,col,locked=false)=>{
const r=22,rad=deg*Math.PI/180;
return circ(cx,cy,r,p.bright,1,col,2.2)+ln(cx,cy,cx+Math.cos(rad)*(r-5),cy+Math.sin(rad)*(r-5),col,3)+circ(cx,cy,3.5,col)+
(locked?'':path('M'+(cx-r-5)+' '+(cy-4)+'A'+(r+6)+' '+(r+6)+' 0 0 1 '+(cx+r+5)+' '+(cy-4),col,1.6,.55,'3 3'))
};
const lockIcon=(cx,cy,col)=>box(cx-12,cy-4,24,20,col,5)+path('M'+(cx-7)+' '+(cy-4)+'V'+(cy-11)+'A7 7 0 0 1 '+(cx+7)+' '+(cy-11)+'V'+(cy-4),col,2.6)+circ(cx,cy+6,2.8,'#FFF');
let g=label(mid,q?34:40,'训练阶段反复拧准参数，推理阶段锁死参数算结果',q?17:23,p.ink,660);
if(q){
g+=frame(20,58,380,186,p.a,16)+box(34,70,192,26,p.a,13,'none',0,.14)+label(130,88,'训练阶段 · 考前刷题纠错',15,p.a,680);
g+=box(34,112,96,60,p.deep,10,p.line,1.2)+label(82,138,'带答案',16,p.ink,630)+label(82,160,'成批例题',13.5,p.sub,520);
g+=beam(134,142,162,142,p.a,2.2);
g+=dial(196,142,-50,p.a)+dial(256,142,35,p.a)+dial(316,142,-15,p.a);
g+=path('M316 172C316 206 196 206 196 172',p.warn,2,1,'5 3')+label(256,226,'对照答案算误差 → 不断拧动内部旋钮',14,p.warn,630);

g+=frame(20,262,380,186,p.b,16)+box(34,274,192,26,p.b,13,'none',0,.14)+label(130,292,'推理阶段 · 进考场答新题',15,p.b,680);
g+=box(34,318,92,56,p.deep,10,p.b,1.2)+label(80,342,'新输入',16,p.ink,630)+label(80,362,'没见过',13.5,p.sub,520);
g+=beam(130,346,154,346,p.b,2.2);
g+=dial(182,346,-25,p.b,true)+dial(236,346,15,p.b,true)+lockIcon(209,388,p.warn);
g+=beam(264,346,292,346,p.b,2.2)+box(296,318,90,56,p.b,10,'none',0,.14)+label(341,352,'直接出答',16,p.b,700);
g+=label(210,430,'参数已上锁纹丝不动，只靠输入变化得出新回答',14,p.b,630);
}else{
g+=frame(36,64,908,136,p.a,16)+box(54,78,226,28,p.a,14,'none',0,.14)+label(167,98,'1. 训练阶段 · 考前刷题调参数',16.5,p.a,680);
g+=box(54,118,176,66,p.deep,12,p.line,1.3)+label(142,146,'带答案训练样本',18,p.ink,640)+label(142,171,'成批反复练习',14.5,p.sub,530);
g+=beam(238,151,290,151,p.a,2.4);
g+=frame(298,112,264,76,p.a,14)+dial(352,150,-55,p.a)+dial(430,150,40,p.a)+dial(508,150,-20,p.a);
g+=beam(568,151,626,151,p.a,2.4);
g+=box(634,118,288,66,p.deep,12,p.warn,1.4)+label(778,145,'对照标准答案算误差',18,p.warn,660)+label(778,171,'把误差传回 → 反复拧准旋钮',14.5,p.sub,550);
g+=path('M778 116C778 86 430 86 430 108',p.warn,2.1,1,'6 4')+put(shape('M-5 -8L0 1L5 -8Z',p.warn),430,111);

g+=frame(36,216,908,136,p.b,16)+box(54,230,226,28,p.b,14,'none',0,.14)+label(167,250,'2. 推理阶段 · 锁死参数答新题',16.5,p.b,680);
g+=box(54,270,176,66,p.deep,12,p.b,1.3)+label(142,298,'全新未知输入',18,p.ink,640)+label(142,323,'用户提问或新照片',14.5,p.sub,530);
g+=beam(238,303,290,303,p.b,2.4);
g+=frame(298,264,264,76,p.b,14)+dial(352,302,-25,p.b,true)+dial(430,302,15,p.b,true)+dial(508,302,-5,p.b,true)+
box(482,250,96,26,p.warn,13)+label(530,268,'参数已锁',13.5,'#FFFFFF',680)+lockIcon(316,268,p.warn);
g+=beam(568,303,626,303,p.b,2.4);
g+=box(634,270,288,66,p.b,12,'none',0,.14)+label(778,298,'直接算出最终结果',19.5,p.b,700)+label(778,323,'聊天时回答会变，但内部旋钮纹丝不动',14.5,p.sub,560);
}
return {art:g,h,clear:true}
});

/* Ch2 算法与模型：同一套找中点算法（食谱）喂不同城市通勤数据 → 产出两个不同模型（菜肴） */
piece('u3j-4','ruler',env=>{
const {q,W,mid,p,label,key,frame,beam}=env;
const h=q?508:374;
let g=label(mid,q?34:40,'算法是通用方法（食谱），模型是数据练出的具体规则（成品菜）',q?15.5:22,p.ink,660);
if(q){
g+=frame(20,58,380,96,p.a,15)+box(34,70,152,24,p.a,12,'none',0,.14)+label(110,87,'同一套固定算法',14.5,p.a,680);
g+=label(210,122,'找步行最远与坐公交最近的中点',17,p.ink,630)+key(210,144,'步骤一字不改，像一份通用食谱',p.sub,14);
g+=path('M130 158V178H108V192M290 158V178H312V192',p.a,2.1);
[
{cx:108,c:p.b,d:'喂入小城上学记录',m:'模型甲',r:'超 1.5 公里坐公交'},
{cx:312,c:p.c,d:'喂入郊区上学记录',m:'模型乙',r:'超 2.5 公里坐公交'}
].forEach(it=>{
g+=frame(it.cx-94,194,188,80,p.line,13)+label(it.cx,226,it.d,15.5,p.ink,620)+key(it.cx,254,'换一批不同数据',p.sub,13.5);
g+=beam(it.cx,278,it.cx,308,it.c,2.2);
g+=frame(it.cx-94,312,188,108,it.c,14)+box(it.cx-42,324,84,24,it.c,12,'none',0,.15)+label(it.cx,341,it.m,15,it.c,700)+
label(it.cx,376,it.r,16,p.ink,660)+key(it.cx,402,'具体分界跟着变',p.sub,13.5);
});
g+=key(mid,466,'算法步骤不变，喂不同数据就会练出不同模型。',p.sub,15.5);
}else{
g+=frame(36,74,254,238,p.a,16)+box(56,92,158,28,p.a,14,'none',0,.14)+label(135,112,'同一套算法（食谱）',16,p.a,680);
g+=label(163,164,'统一步骤：',18,p.ink,660)+label(163,198,'取步行最远记录与',17,p.ink,560)+label(163,228,'坐公交最近记录的中点',17,p.ink,560);
g+=box(62,256,202,34,p.deep,10,p.a,1.2)+label(163,279,'步骤代码一字未改',15,p.a,650);
const rows=[
{ry:136,c:p.b,data:'小城学生通勤记录',sub:'步行最远 1.0 km · 公交最近 2.0 km',m:'产出模型甲',rule:'超过 1.5 公里 → 坐公交'},
{ry:254,c:p.c,data:'郊区学生通勤记录',sub:'步行最远 2.0 km · 公交最近 3.0 km',m:'产出模型乙',rule:'超过 2.5 公里 → 坐公交'}
];
rows.forEach(r=>{
g+=path('M294 193C332 193 326 '+r.ry+' 364 '+r.ry,r.c,2.4)+put(shape('M-9 -5L1 0L-9 5Z',r.c),368,r.ry);
g+=frame(374,r.ry-44,256,88,p.line,14)+label(502,r.ry-8,r.data,18.5,p.ink,650)+key(502,r.ry+22,r.sub,p.sub,14.5);
g+=beam(636,r.ry,680,r.ry,r.c,2.4);
g+=frame(686,r.ry-44,258,88,r.c,15)+box(702,r.ry-32,102,24,r.c,12,'none',0,.14)+label(753,r.ry-15,r.m,14.5,r.c,700)+
label(815,r.ry+22,r.rule,18,r.c,680);
});
g+=key(mid,348,'分清算法与模型，才能明白有时该换方法、有时只需补全更高质量的新数据。',p.sub,17);
}
return {art:g,h,clear:true}
});
/* 观察与比较：四本实拍彩色笔记本亲自清点，证伪五本错误说法 */
piece('u11p-1','verify',({p,q,mid,W,label,key,frame,photo})=>{
const h=q?472:384;
let art=label(mid,38,'先看实拍画面亲自清点，再判断工具说法对不对',q?17:22,p.ink,660);
if(q){
art+=photo('ch6_desk_books',26,64,368,200,12,p.a,2);
[0,1,2,3].forEach(j=>{const bx=72+j*92;art+=circ(bx,238,15,'#0F172A',.86,p.b,2)+label(bx,244,String(j+1),16,'#FFF',720)});
art+=frame(26,284,368,128,p.line,14)+label(mid,318,'工具声称：桌上有 5 本笔记本 ×',17.5,p.warn,680)+
box(76,342,268,46,p.b,12,'none',0,.14)+label(mid,372,'亲自清点：实为 4 本 ✓',19,p.b,720);
}else{
art+=photo('ch6_desk_books',44,76,472,248,14,p.a,2);
[0,1,2,3].forEach(j=>{const bx=104+j*118;art+=circ(bx,290,17,'#0F172A',.88,p.b,2.2)+label(bx,297,String(j+1),18,'#FFF',740)});
art+=frame(548,76,388,248,p.line,16)+
box(578,104,328,84,p.warn,12,p.warn,1.4,.10)+label(742,134,'待检验的说法（小程序描述）',15.5,p.sub,580)+label(742,168,'桌上一共有 5 本笔记本 ×',21,p.warn,700)+
box(578,208,328,88,p.b,12,p.b,1.8,.12)+label(742,240,'一手画面逐本清点结论',15.5,p.b,620)+label(742,276,'1、2、3、4 → 实为 4 本 ✓',22,p.b,720);
}
art+=key(mid,h-18,'遇到与眼前事实矛盾的工具描述，一律以真实一手观察为准。',p.sub,q?14:16.5);
return {art,h,clear:true}
});
piece('u7p-1','verify',({article,q,p,W,mid,label,key,group})=>{
const h=q?470:370,words=article.example;
let art=group(mid,q?50:52,words[0],q?18:38,q?20:25,p.ink,620);
const [x0,x1]=q?[109,292]:[238,730],base=q?266:234;
[18,32].forEach((value,i)=>{
const x=i?x1:x0,c=i?p.b:p.a,bar=4*value,w=q?75:133;
art+=box(x-w/2,base-bar,w,bar,c,6)+label(x,base-bar-12,value+' 件',q?20:25,c,630)
+key(x,base+32,i?'硬件类':'软件类',p.sub,q?18:22)
});
art+=ln(45,base,W-45,base,p.line,1.5);
art+=group(mid,q?349:309,words[1],q?18:38,q?17:21,p.sub,535)
+group(mid,q?413:350,words[2],q?17:38,q?18:22,p.b,610);
return {art,h,clear:true}
});
piece('u9j-1','dimension',({q,p,label,key,mid,H})=>{
let g='';
const x=q?214:283,y=q?165:161;
const leaf=shape('M0 -105Q-105 0 0 105Q105 0 0 -105Z',p.b,p.b,1,.16)+path('M0 -105Q-105 0 0 105Q105 0 0 -105Z',p.b,2.7)+ln(0,105,0,-105,p.b,2.1);
g+=put(leaf,x,y);
for(let j=-2;j<=2;j++)for(const sign of [-1,1])g+=ln(x,y+24*j+15,x+sign*(48-4*j*j),y+j*24-15,p.b,1.6,.88);
g+=ln(x-56,y-122,x+56,y-122,p.a,1.8)+ln(x-77,y-105,x-77,y+105,p.a,1.8)+
[-1,1].map(t=>ln(x+52.5*t,y-129,x+52.5*t,y-114,p.a,2.2)+ln(x-84,y+105*t,x-70,y+105*t,p.a,2.2)).join('');
g+=key(x,y-134,'宽 105',p.a,18)+key(x-126,y+6,'长 210',p.a,18);
const px=q?mid:694;
g+=label(px,q?296:116,'比较叶片细长时，暂不看颜色与叶脉',q?16:20,p.sub)+label(px,q?338:180,'长宽比　210 ÷ 105 = 2',q?24:33,p.b,640)+label(px,q?372:232,'叶片放大一倍，长宽比仍为 2',q?15:18,p.sub);
return{art:g,h:q?398:H}
});

/* 10 图灵测试：三房间建筑剖面实景插画 + 真实隔墙盲聊对话气泡 + 结论 */
piece('x07','blind',({q,W,mid,p,label,key,frame,photo})=>{
const h=q?492:470;
let g=label(mid,q?32:38,'图灵测试（1950）：隔墙纯文字模仿游戏',q?18.5:23,p.ink,660);
if(q){
g+=photo('ch1_10_turing_rooms',18,52,384,210,14,p.line,1.5);
g+=box(28,60,90,24,'rgba(180,83,9,.88)',12)+label(73,77,'左屋：真人',13,'#FFF',680);
g+=box(mid-56,60,112,24,'rgba(15,23,42,.86)',12)+label(mid,77,'中屋：评判者',13,'#FFF',680);
g+=box(302,60,90,24,'rgba(29,86,216,.88)',12)+label(347,77,'右屋：AI',13,'#FFF',680);
g+=frame(18,274,384,142,p.line,14);
g+=box(30,286,360,28,p.deep,14)+label(mid,305,'评判者提问：请分享一次周末雨天宅家安排',13.5,p.ink,640);
g+=box(30,324,174,78,p.deep,10,p.warn,1.3)+label(117,348,'左屏回复',13.5,p.warn,680)+label(117,374,'窝在沙发看部老电影',13.5,p.ink,560);
g+=box(216,324,174,78,p.deep,10,p.a,1.3)+label(303,348,'右屏回复',13.5,p.a,680)+label(303,374,'泡杯热茶再拼拼图',13.5,p.ink,560);
g+=box(18,430,384,46,p.b,12,'none',0,.14)+label(mid,459,'聊得像真人 = 模仿成功，≠ 拥有人类意识',15.5,p.b,680);
}else{
g+=photo('ch1_10_turing_rooms',60,54,860,264,16,p.line,1.5);
g+=box(122,66,144,28,'rgba(180,83,9,.92)',14)+label(194,85,'左屋 · 真人打字',15,'#FFF',680);
g+=box(mid-92,66,184,28,'rgba(15,23,42,.88)',14)+label(mid,85,'中屋 · 隔墙评判者',15,'#FFF',680);
g+=box(714,66,144,28,'rgba(29,86,216,.92)',14)+label(786,85,'右屋 · AI 服务器',15,'#FFF',680);
g+=frame(60,332,860,78,p.line,14);
g+=box(76,348,258,46,p.deep,12,p.line,1.2)+label(205,367,'评判者提问（纯文字）',13.5,p.sub,600)+label(205,386,'周末下雨适合在家干嘛',15.5,p.ink,650);
g+=box(350,348,266,46,p.bright,12,p.warn,1.4)+label(483,366,'左屏 · 看不见是谁',13,p.warn,670)+label(483,386,'窝在沙发看部老电影吧',15,p.ink,600);
g+=box(632,348,272,46,p.bright,12,p.a,1.4)+label(768,366,'右屏 · 看不见是谁',13,p.a,670)+label(768,386,'泡杯热茶再拼拼图也不错',15,p.ink,600);
g+=box(144,422,692,36,p.b,18,'none',0,.14)+label(mid,446,'关键结论：让评判者分不清真假只证明语言模仿很强，不能证明机器拥有人类意识',16.5,p.b,680);
}
return {art:g,h,clear:true}
});

/* Ch3 Transformer：四层架构完整视觉剖析（位置并行 + 双色多头注意力 + 下三角遮罩 + 多层堆叠） */
piece(['u3h-4','x10'],'language',({q,W,mid,p,label,key,group,n,beam,frame})=>{
if(n==='u3h-4'){
let g='';const h=q?340:303;
const rows=[['人','工'],['人工','智'],['人工智','能']];
const left=q?84:236,right=q?210:491,last=q?323:738;
[left,right,last].forEach((x,j)=>g+=key(x,38,['已写下','再选一字','连起来'][j],p.sub,q?17:21));
rows.forEach(([s,t],j)=>{
const y=(q?91:83)+j*(q?77:69),fs=q?22:27;
g+=label(left,y,s,fs,p.ink,565)+beam(left+(q?49:89),y-8,right-(q?31:46),y-8,p.a,2.2)+
box(right-22,y-30,44,42,p.b,10,'none',0,.16)+label(right,y,t,fs,p.b,665)+label(last,y,s+t,fs,p.ink,565);
});
return {art:g,h}
}
const h=q?612:462;
let g=box(0,0,W,h,'#0B1528',q?20:24);
g+=label(mid,q?32:38,'Transformer 核心架构：并行进场 · 多头注意力 · 因果遮罩 · 多层提炼',q?14.5:21,'#F8FAFC',670);
const toks=['杯子','里','有','水','喝掉','它'];
if(q){
g+=label(24,66,'1. 全句贴位置号并行进场',14.5,'#7DD3FC',650,'start');
toks.forEach((t,k)=>{
const x=24+k*63;
g+=box(x,76,56,44,'#132340',9,k===5?'#38BDF8':k===3?'#34D399':k===0?'#FBBF24':'#273E63',1.6)+
label(x+28,93,'#'+(k+1),11,'#94A3B8',600)+label(x+28,112,t,16,'#F8FAFC',660);
});
g+=label(24,146,'2. 多头注意力并行连线（同时抓两路关系）',14.5,'#34D399',650,'start');
g+=path('M367 122 C367 190 241 190 241 122','#38BDF8',4.2,.95)+
path('M241 122 C241 174 52 174 52 122','#FBBF24',3.4,.95);
g+=box(24,196,180,44,'#132340',10,'#38BDF8',1.4)+label(114,223,'蓝头：它 ══ 水（谁被喝）',13,'#7DD3FC',640);
g+=box(216,196,180,44,'#132340',10,'#FBBF24',1.4)+label(306,223,'橙头：水 ══ 杯子（在哪）',13,'#FCD34D',640);
g+=label(24,270,'3. 续写遮罩防偷看（右上方格盖住未来词）',14.5,'#FBBF24',650,'start');
for(let r=0;r<6;r++)for(let c=0;c<6;c++){
const gx=46+c*26,gy=286+r*22,vis=c<=r;
g+=box(gx,gy,22,18,vis?(r===5&&c===3?'#38BDF8':'#1E3A5F'):'#0F172A',3,vis?'#38BDF8':'#334155',vis?.9:.5,vis?.9:.45);
if(!vis)g+=label(gx+11,gy+13,'×',11,'#475569',600);
}
g+=label(292,312,'4. 叠几十层逐级提炼',14.5,'#A78BFA',660);
['第 1 层 · 字词搭配','第 8 层 · 指代关系','第 N 层 · 整句语义'].forEach((s,k)=>{
g+=box(218,326+k*34,174,26,'#172B4D',8,'#818CF8',1.3)+label(305,344+k*34,s,12.5,'#E0E7FF',600);
});
g+=box(24,458,372,48,'#113B39',12,'#34D399',1.6)+label(mid,488,'不再逐字慢读：全句并行看清多重线索，精准锁定它指代水',13.5,'#6EE7B7',660);
}else{
g+=label(320,70,'1. 全句贴位置编号并行进场 + 双路多头注意力同步抓线索',16.5,'#7DD3FC',640);
const xs=[84,176,268,360,452,544],ty=110;
toks.forEach((t,k)=>{
const c=k===5?'#38BDF8':k===3?'#34D399':k===0?'#FBBF24':'#334155';
g+=box(xs[k]-36,ty-24,72,54,'#132340',11,c,k===5||k===3||k===0?2.2:1.3)+
label(xs[k],ty-8,'位置 '+(k+1),12,'#94A3B8',560)+label(xs[k],ty+17,t,21,'#F8FAFC',700);
});
g+=path('M544 142 C544 226 360 226 360 142','#38BDF8',4.6,.95)+
path('M544 142 C544 190 452 190 452 142','#38BDF8',2.2,.65)+
box(378,204,162,28,'#0C2948',14,'#38BDF8',1.4)+label(459,223,'蓝头：它 ══ 水（对象）',13.5,'#7DD3FC',660);
g+=path('M360 142 C360 226 84 226 84 142','#FBBF24',3.8,.95)+
box(126,204,168,28,'#33240C',14,'#FBBF24',1.4)+label(210,223,'橙头：水 ══ 杯子（位置）',13.5,'#FCD34D',660);
g+=label(314,274,'3. 把注意力计算与提炼网络叠加几十层，逐层吃透深层含义',16,'#C4B5FD',640);
[
{x:54,t:'第 1 层',s:'识别邻近词组',c:'#60A5FA'},
{x:228,t:'第 6 层',s:'锁住代词指代',c:'#34D399'},
{x:402,t:'第 N 层',s:'输出准确句意',c:'#A78BFA'}
].forEach((ly,k)=>{
g+=box(ly.x,290,152,72,'#132340',12,ly.c,1.6)+label(ly.x+76,318,ly.t,17,ly.c,700)+label(ly.x+76,345,ly.s,14,'#CBD5E1',550);
if(k<2)g+=path('M'+(ly.x+156)+' 326H'+(ly.x+170),ly.c,2.2)+put(shape('M-7 -4L1 0L-7 4Z',ly.c),ly.x+172,326);
});
g+=ln(604,64,604,376,'#243B61',1.4);
g+=label(786,70,'2. 续写因果遮罩（不偷看未来词）',16.5,'#FBBF24',640);
const gx0=668,gy0=112,cs=38;
toks.forEach((t,k)=>{
g+=label(gx0+k*cs+cs/2,gy0-10,t,13,'#94A3B8',600)+label(gx0-12,gy0+k*cs+24,t,13,'#94A3B8',600,'end');
});
for(let r=0;r<6;r++)for(let c=0;c<6;c++){
const x=gx0+c*cs,y=gy0+r*cs,vis=c<=r;
const hot=(r===5&&c===3)||(r===3&&c===0);
const fill=!vis?'#0D1628':hot?(r===5?'#0284C7':'#B45309'):'#1E3A5F';
g+=box(x+2,y+2,cs-4,cs-4,fill,5,vis?'#38BDF8':'#334155',hot?2:.8,vis?.95:.5);
g+=label(x+cs/2,y+24,!vis?'遮':hot?'强':'看',13,!vis?'#475569':hot?'#FFF':'#93C5FD',hot?700:540);
}
g+=label(786,364,'写第 k 个词时，只能参考左边已写内容',14.5,'#94A3B8',550);
g+=box(60,398,860,44,'#113B39',14,'#34D399',1.5)+label(mid,426,'相比老式逐字排队模型，Transformer 靠并行连线 + 多头分工 + 遮罩 + 多层堆叠实现长文精准理解',16,'#6EE7B7',650);
}
return {art:g,h,clear:true}
});
piece('u3h-12','learning',env=>{
const {p,key,pin,frame,label}=env;
return stripLayout(env,[['预训练','先读大量不同材料'],['已有模型','圆点代表学到的数值'],['微调','亮点表示更新的数值']],j=>{
let g='';
if(!j){
for(let k=0;k<3;k++){let x=-81+k*44,y=-50+k*6;g+=frame(x,y,76,86,p.hint,7);
for(let z=0;z<4;z++)g+=ln(x+15,y+22+z*14,x+(z===3?39:61),y+22+z*14,p.a,3)
}return g
}
for(let k=0;k<40;k++){
const j2=j===2&&[3,6,11,27,30,33,39].includes(k),x=k%8*23-81,y=Math.floor(k/8)*23-45;
g+=circ(x,y,j2?8.7:7.5,j2?p.b:p.a,j2?1:.24+(11*k%7)*.105)
}
return g
})
});
piece('u6p-1','prompt',({q,W,mid,label,key,p,group,beam,frame})=>{
const h=q?493:397;
const options=[['材料','2026 年版素养框架'],['读者','第一次接触 AI 的人'],['要求','解释四个维度的含义']];
let g='';
for(let j=0;j<3;j++){
const x=q?40:171+j*315,y=q?48+67*j:60,c=[p.a,p.c,p.b][j];
if(q)g+=label(x,y,options[j][0],19,c,590,'start')+label(x+83,y,options[j][1],20,p.ink,550,'start')+ln(x,y+21,381,y+21,p.line);
else g+=key(x,y,options[j][0],c,20)+label(x,y+52,options[j][1],22,p.ink,560)+path('M'+x+' 141C'+x+' 178 490 156 490 212',c,2,.76)
}
const s='请按所附 2026 年版素养框架原文列出四个维度，分别用一句话向初学者解释。';
g+=key(mid,q?249:238,'这整段交给 AI 的任务说明就是提示词（教师课内演示）',p.b,q?15.5:18.5)+group(mid,q?327:291,q?['请按所附 2026 年版素养框架','原文列出四个维度，分别用一句话','向初学者解释。']:s,42,q?20:22,p.ink,615);
g+=group(mid,q?438:355,q?['小学阶段禁止学生独自使用','开放式内容生成功能。']:'小学阶段禁止学生独自使用开放式内容生成功能。',36,q?17:18,p.sub);
return {art:g,h}
});
piece('u6p-4','feedback',({q,p,W,mid,label,key,group,beam})=>{
const h=q?512:360;
let g=label(mid,42,'班级值日表定向反馈：保留人名分工，只改版式',q?17:23,p.ink,630);
const days=['周一','周二','周三','周四','周五'],counts=[3,3,4,3,3];
const left=q?mid:248,u=q?49:548,y=q?86:116;
g+=key(left,y,'原稿挤成一段（人名与任务没错）',p.sub,q?15.5:18.5)+label(left,y+40,'周一到周五值日名单...',q?18:22,p.ink,595);
g+=label(left,y+88,'保留人名与分工，改逐行表格并计人数',q?15.5:18.5,p.a,580);
if(q)g+=beam(mid,194,mid,220,p.a);else g+=beam(438,162,512,162,p.a);
days.forEach((s,j)=>{
const v=(q?254:88)+j*(q?46:50);
g+=label(u,v,s,q?18:21,p.ink,565,'start');
for(let k=0;k<counts[j];k++)g+=circ(u+(q?114:124)+28*k,v-6,q?5.5:6.5,p.b);
g+=label(u+(q?306:322),v,counts[j]+' 人',q?18:21,p.b,620,'end');
if(j<4)g+=ln(u,v+15,u+(q?308:324),v+15,p.line,1)
});
return {art:g,h}
});
piece('u5j-1','splitTasks',({q,p,mid,W,label,key,beam})=>{
const h=q?413:352;
let g=label(mid,42,'校园科技节 12 块展板：四组并行编写再汇总编号',q?16.5:22,p.ink,620);
const list=['太空','环保','医疗','交通'],set=[2,2,4,4];
const X=q?[62,159,258,356]:[181,385,592,795];
list.forEach((name,j)=>{
const x=X[j],y=q?105:103,c=[p.warn,p.a,p.b,p.c][j];
g+=label(x,y,name,q?19:24,c,620);
for(let k=0;k<set[j];k++)g+=circ(x+(k-(set[j]-1)/2)*(q?21:27),y+37,6.8,c);
g+=label(x,y+91,set[j]+' 块',q?18:22,p.ink,600);
g+=path('M'+x+' '+(y+103)+'V'+(y+127)+'H'+mid,p.line,1.9)
});
g+=beam(mid,230,mid,261,p.a,2.4)+label(mid,310,'2 + 2 + 4 + 4 = 12 块展板汇总送印',q?20:28,p.ink,650);
if(q)g+=key(mid,375,'分好主题并行核稿，最后统一编号',p.sub,17);
return {art:g,h}
});
piece(['u5j-4','u6j-1','u5h-5','u6h-1','u8p-1','u12j-1'],'records',env=>{
const {q,W,p,n,mid,label,key,frame,group,beam}=env;
const info={
'u5j-4':['核对运动会报名表 18 条参赛记录','检查项','通过条件',[['数量','共 18 条，与最新回执一致'],['格式','列明姓名、项目与组别'],['对应关系','无遗漏、无重复、无错栏']],'来源版本、格式和逐人对应分别检查。'],
'u6j-1':['日期格式统一成月-日（示范与待处理分开）','原始日期','按示例改写',[['示范：五月三日','05-03'],['待处理：六月十日','06-10'],['验证顺序：五月二十三日','05-23']],'月和日都写两位，不足两位在前面添零。'],
'u5h-5':['摘录使用指南遇到句子残缺','环节','处理方式',[['发现截字','立即暂停自动补写'],['核对版本','对照标题和发布年份'],['复查正文','改查同版完整原文']],'重要条件看不全时，停手回查可靠完整原文。'],
'u6h-1':['校园水电节能调查分阶段交接','阶段步骤','核准后交给下一步的成果',[['阶段一核表','三个月原始水电明细表'],['阶段二复算','高耗能时段与楼层统计'],['阶段三建议','依据核准数字写改造方案']],'上一步核准的数据约束下一步，原表补录须重查全文。'],
'u8p-1':['班级天气小站实验留痕表 · 三类独立记录不覆盖','记录类别','留存内容',[['原始输入','湿度 88% · 气压走低（原样留档）'],['程序预测','预测上午晴天（原样留档不涂改）'],['人工复核','值日实测下起毛毛雨（另列补记）']],'三类记录互不覆盖，后续才算得清真实错因与改进幅度。'],
'u12j-1':['电子借阅核对表微创新 · 单行聚焦防串行','书名','当前状态',[['昆虫记','已归还'],['十万个为什么','已归还'],['天宫课堂笔记','借阅中'],['时间简史（当前核对行）','待扫码确认']],'其余行保持安静底色、只高亮当前核对行，分组实测验证能否减少看串行。']
}[n];
const [title,L,R,rows,cap]=info,x=q?30:206,y=q?124:122,u=q?166:462,h=(q?363:344)+(rows.length-3)*54;
let g=label(mid,43,title,q?20:23,p.ink,610);
const size=(t,w)=>Math.min(q?19:23,(w-7)/glyphUnits(t));
g+=label(x,95,L,q?17:19,p.sub,550,'start')+label(u,95,R,q?17:19,p.sub,550,'start');
g+=ln(x,110,W-x,110,p.line,1.4);
rows.forEach(([a,b],j)=>{
const v=y+23+j*54,on=j===rows.length-1;
if(on)g+=box(x-12,v-31,W-2*x+24,49,p.a,10,'none',1,.08);
g+=label(x,v,a,size(a,u-x-9),p.ink,530,'start')+label(u,v,b,size(b,W-u-x),on?p.a:p.b,on?640:555,'start')
});
g+=group(mid,h-39,cap,q?19:42,q?17:21,p.sub,525);
return {art:g,h,clear:true}
});

const cycles={
'x14':[['感知','前方有障碍'],['判断','程序选择转向'],['行动','电机带动车轮'],['再测量','检查前方是否畅通'],'新测量成为下一次判断的依据。'],
'u4p-5':[['展示','一批候选内容'],['记录','本次点击了科普'],['估计','按示例规则调高偏好'],['重新排序','科普从第 5 升至第 2 位'],'图示为推荐排序示例规则。'],
'u9h-14':[['找错例','移位后 2 错认成 3'],['提猜想','检查笔画是否被裁'],['定改法','尝试居中或补样本'],['独立复验','用新图双类重测'],'所有改法须在独立新样本上同时复验各类表现。']
};
piece('u6j-6','action',({q,mid,p,W,label,key,pin,group,beam,frame})=>{
const h=q?470:343;
let g=label(mid,q?39:42,'目标 · 遇雨调整校运会排期',q?21:23,p.ink,610);
const y=q?99:99,fw=q?332:430;
g+=frame(mid-fw/2,y-29,fw,56,p.line,14)+label(mid,y+7,'调用工具查天气与场地，按反馈定下一步',q?16.5:19.5,p.a,600);
const opts=[['周四预报有雨','改查室内体育馆空档',p.a],['室内馆已占满','自动改查周五晴天档期',p.warn],['方案准备就绪','交给老师人工复核确认',p.b]];
if(q){
const x=49;
g+=ln(x,126,x,357,p.line,2);
opts.forEach(([condition,choice,tint],j)=>{
const z=189+j*81;
g+=pin(x,z-7,6,tint)+label(78,z-14,condition,18,tint,570,'start')+label(78,z+16,choice,19,p.ink,560,'start')
})
}else{
const x0=mid,z=197;
opts.forEach(([condition,choice,tint],j)=>{
const x=mid+(j-1)*307;
g+=path('M'+x0+' 127C'+x0+' 156 '+x+' 143 '+x+' 181',tint,2,.68)+pin(x,181,6,tint);
g+=label(x,z+17,condition,21,tint,590)+label(x,z+55,choice,20.5,p.ink,530)
})
}
g+=ln(q?35:96,h-69,W-(q?35:96),h-69,p.line,1.4);
g+=label(mid,h-30,'每走一步都看真实反馈再调整，关键决定交由人确认。',q?16:19,p.sub,510);
return {art:g,h,clear:true}
});
/* 机器人：教学楼走廊实拍配送机器人避障 + 激光感知扇区与绕障反馈闭环 */
piece('x14','cycle',env=>{
const {q,W,mid,p,label,key,frame,photo,beam}=env,h=q?490:384;
let g=label(mid,38,'实体机器人闭环：实时感知物理障碍 → 决策绕行 → 电机执行 → 再复测',q?16:21,p.ink,660);
if(q){
g+=photo('ch8_robot_room',26,62,368,204,12,p.a,2);
g+=path('M170 210 L256 176 L256 234 Z',p.a,1.8,.7)+path('M152 246 Q190 258 286 248',p.b,3.2,.95,'6 4');
const st=[['1. 感知','扫到前方黄锥',p.a],['2. 判断','选左侧空通道',p.c],['3. 行动','差速绕障前行',p.b],['4. 再测','确认越过回正',p.b]];
st.forEach(([a,b,c],j)=>{
const x=26+(j%2)*190,y=282+Math.floor(j/2)*84;
g+=frame(x,y,178,70,c,12)+label(x+89,y+28,a,16,c,700)+label(x+89,y+54,b,15,p.ink,580);
});
}else{
g+=photo('ch8_robot_room',40,76,474,262,14,p.a,2);
g+=shape('M236 226 L364 176 L364 274 Z','rgba(26,92,224,.18)','#38BDF8',1.8)+
path('M208 290 Q288 326 420 278','#10B981',4,1,'8 5')+
box(316,138,136,30,'rgba(15,23,42,.84)',15,'#FBBF24',1.5)+label(384,158,'激光发现黄锥障碍',13.5,'#FDE68A',700)+
box(228,298,134,28,'rgba(6,78,59,.9)',14,'#34D399',1.4)+label(295,317,'规划左侧绕行弧线',13.5,'#A7F3D0',700);
const st=[['1. 传感器感知','雷达扫到前方 2 米黄色警示锥',p.a],['2. 程序决策','算出左侧通路宽敞，指令向左绕行',p.c],['3. 电机执行','左右驱动轮差速转动完成避障',p.b],['4. 持续再感知','每秒多次复测，越过障碍后回正',p.b]];
st.forEach(([a,b,c],j)=>{
const y=78+j*68;
g+=frame(542,y,398,56,c,12)+box(556,y+13,124,30,c,8,'none',0,.14)+label(618,y+33,a,15,c,700)+label(692,y+34,b,15.5,p.ink,580,'start');
});
}
g+=key(mid,h-18,'与纯屏幕聊天 AI 不同，实体机器人必须不停应对物理世界的实时障碍与反馈。',p.sub,q?13.5:16.5);
return {art:g,h,clear:true}
});
/* 误差分析与优化：水果分拣错例按主因归类 → 对症改造 → 独立新样本双类复验 */
piece('u9h-14','cycle',env=>{
const {q,W,mid,p,label,key,frame,beam}=env,h=q?510:376;
let g=label(mid,38,'水果分拣误差分析：先按错因归类找头号病根，再对症改进复验',q?16:21.5,p.ink,660);
const causes=[['水珠反光刺眼（头号主因）',60,p.warn],['树叶遮住果蒂',30,p.a],['青熟颜色临界',10,p.sub]];
if(q){
g+=frame(26,64,368,186,p.line,14)+label(mid,94,'把全部认错样本排成错例墙统计',16.5,p.ink,660);
causes.forEach(([nm,pct,c],j)=>{
const y=126+j*42;
g+=label(42,y,nm,14.5,c,620,'start')+label(378,y,pct+'%',15.5,c,700,'end')+box(42,y+8,336,10,p.gap,5)+box(42,y+8,336*pct/100,10,c,5);
});
g+=beam(mid,256,mid,280,p.a,2)+frame(26,286,368,84,p.a,14)+label(mid,318,'对症改法：补拍反光样本 + 加柔光灯罩',16.5,p.a,680)+label(mid,350,'不盲目堆数据，先治占 60% 的头号错因',14.5,p.sub,540)+
beam(mid,376,mid,398,p.b,2)+frame(26,404,368,72,p.b,14)+label(mid,436,'独立新果双类复验：熟果青果同升 ✓',16.5,p.b,700);
}else{
g+=frame(40,80,416,244,p.line,16)+label(248,116,'1. 拆看错例墙 · 按错因占比排队',18.5,p.ink,680);
causes.forEach(([nm,pct,c],j)=>{
const y=162+j*56;
g+=label(64,y,nm,16,c,640,'start')+label(432,y,pct+'%',17.5,c,720,'end')+box(64,y+10,368,13,p.gap,6)+box(64,y+10,368*pct/100,13,c,6);
});
g+=beam(466,202,508,202,p.a,2.6);
g+=frame(518,80,422,110,p.a,16)+box(536,96,126,30,p.a,10,'none',0,.14)+label(599,117,'2. 对症动手术',15.5,p.a,700)+
label(729,150,'针对 60% 反光主因：补拍水珠反光图 + 加柔光罩',16.5,p.ink,640)+label(729,176,'比盲目乱加几千张正常图见效快得多',14.5,p.sub,540);
g+=beam(729,194,729,218,p.b,2.4);
g+=frame(518,222,422,102,p.b,16)+box(536,238,142,30,p.b,10,'none',0,.14)+label(607,259,'3. 独立新果复验',15.5,p.b,700)+
label(729,292,'拿未见过的新苹果同时测熟果与青果，确认未改坏别类 ✓',15.5,p.b,660);
}
g+=key(mid,h-20,'误差分析的核心是先看清错在哪一类情况，再精准对症改进并拿独立样本复查。',p.sub,q?13.5:16.5);
return {art:g,h,clear:true}
});
piece('u4p-5','cycle',env=>{
const {n,q,p,W,H,label,key,group,frame,beam,mid,pin}=env,src=cycles[n],h=q?399:341;
let g='';
const x1=q?108:248,x2=W-x1,y1=q?84:78,y2=q?252:216;
const nodes=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
nodes.forEach(([x,y],i)=>{
let c=[p.a,p.a,p.b,p.b][i],words=src[i];
if(q)g+=key(x,y-27,(i+1)+'　'+words[0],c,18)+group(x,y+20,words[1],8,18,p.ink,570);
else g+=label(x,y-11,words[0],21,c,590)+label(x,y+28,words[1],23,p.ink,570)+pin(x-152,y,7,c)
});
const d=q?73:155,hh=q?60:45;
g+=beam(x1+d,y1,x2-d,y1,p.a)+beam(x2,y1+hh,x2,y2-hh,p.a)+beam(x2-d,y2,x1+d,y2,p.b);
g+=path('M'+x1+' '+(y2-hh)+'V'+(y1+hh),p.b,1.8,.87,'5 5')+put(shape('M-5 9L0 0L5 9Z',p.b),x1,y1+hh);
g+=group(mid,h-37,src[4],q?17:40,q?17:20,p.sub);
return {art:g,h}
});
piece('u11h-1','causal',({q,p,mid,W,H,key,label,beam,group,frame})=>{
const h=q?375:330,u=q?99:236,v=W-u,y=q?216:203;
let g=label(mid,50,'可能的共同原因',q?18:20,p.sub,545)+label(mid,94,'原有练习量',q?23:26,p.c,610);
for(let j=0;j<2;j++){
const x=j?v:u,c=j?p.b:p.a;
g+=beam(mid+(j?42:-42),112,x,y-44,p.c,2)+frame(x-(q?78:130),y-29,q?156:260,58,c,27)+label(x,y+8,j?'测验成绩':'工具使用频率',q?21:24,c,620);
}
g+=ln(u+(q?81:139),y,v-(q?81:139),y,p.hint,2,.67,'6 6');
g+=key(mid,y-(q?11:16),q?'相关≠因果':'同时变化不等于因果',p.sub,q?17:18);
g+=group(mid,h-45,'原本爱练习的人可能既用得多又考得好，因果须靠对照实验检验。',q?18:40,q?17:20,p.sub);
return{art:g,h}
});
piece('u2j-7','lineage',({q,p,W,mid,key,label,frame,pin,beam,group})=>{
let g='',h=q?384:320;
const y=79;
g+=frame(mid-116,y-35,232,70,p.warn,15)+label(mid,y+8,'同一条原始消息',q?22:24,p.warn,620);
for(let j=0;j<3;j++){
const x=mid+(j-1)*(q?126:288),a=q?222:202;
g+=path('M'+mid+' 114C'+mid+' 157 '+x+' 128 '+x+' '+(a-22),p.a,2.3,.78)+pin(x,a-20,7,p.a)+label(x,a+29,'分支'+'甲乙丙'[j],q?19:22,p.ink,570)
}
g+=group(mid,h-44,'沿三条路径传播，原始消息仍只有一条。',q?18:39,q?18:22,p.sub);
return{art:g,h}
});
piece('u7h-7','timeline',({q,W,mid,p,label,key,group,beam,pin,frame})=>{
const h=q?388:340;
let g=label(mid,q?34:39,'疑似合成的停课收费片段',q?21:24,p.ink,620);
const width=q?187:267,top=q?84:91;
g+=box(mid-width/2-9,top-32,width+18,64,p.bright,9,p.line,1.5);
g+=microform(signals().examples[6],mid-width/2,top,width,25,p.a,71);
const y=q?181:184;
for(let j=0;j<2;j++){
const x=mid+(j?1:-1)*(q?99:208),c=j?p.b:p.a;
g+=path('M'+mid+' '+(top+33)+'V'+(top+39)+' C'+mid+' '+(top+61)+' '+x+' '+(y-45)+' '+x+' '+(y-10),c,2,.87)+pin(x,y-11,5,c);
g+=label(x,y+27,j?'核实说法':'追查出处',q?20:23,c,630);
g+=group(x,y+(q?76:64),q?(j?['换个独立渠道','核实关键说法']:['查最初发布','找原片和凭证']):(j?'换个独立渠道，核实关键说法':'查最初发布，找原片和凭证'),22,q?18:20,p.ink)
}
g+=ln(q?28:100,h-77,W-(q?28:100),h-77,p.line,1.2);
g+=group(mid,h-40,q?['内容凭证能提供来源和编辑线索。','片段讲的事还要另查。']:'内容凭证能提供来源和编辑线索。片段讲的事还要另查。',36,q?17:20,p.sub,500);
return {art:g,h}
});
piece('u1p-6','policy',({q,p,mid,W,label,group,pin,key})=>{
let g='';const h=q?469:342;
for(let j=0;j<3;j++){
const c=[p.a,p.b,p.c][j],loc=books[2].sections[j],x=q?41:95,y=q?[46,204,308][j]:77+j*83;
if(j<2)g+=ln(x,y,x,q?[204,308][j]:y+83,p.line,2.2);
g+=pin(x,y,7,c)+label(x+23,q?y+7:y+8,loc.label,q?19:22,c,630,'start');
const raw=loc.quote.replace(/^(小学|初中|高中)阶段/,'');
const lines=q&&j===0?['禁止学生独自使用开放式生成','（如自由编故事），教师可在课内','适当使用辅助教学']:j===0?raw.replace('开放式内容生成功能','开放式内容生成功能（如自由编故事）'):raw;
g+=group(q?65:245,q?y+(j?43:68):y+7,lines,q?17:32,q?18:21,p.ink,525,'start',1.4)
}
g+=key(mid,q?406:h-29,'《中小学生成式人工智能使用指南（2025年版）》',p.sub,q?17:19);
return{art:g,h,clear:true}
});
piece('u12j-5','prototype',env=>{
const {p,q,W,mid,H,label,frame,group,key}=env;
const states=[['先做原型','按下开始朗读'],['试用排查','检验原位暂停'],['迭代补齐','暂停不跳位，再按接着读']];
return stripLayout(env,states,j=>{
if(j===1)return label(0,22,'？',76,p.warn,550);
let g=put(spectrumMini(p,'read'),0,-14,.9);
g+=ln(-90,48,93,48,p.line,7)+ln(-90,48,j?28:-86,48,p.a,7)+circ(j?28:-86,48,7,p.a);
return g+circ(0,-15,29,p.bright,1,p.a,1.6)+(j?box(-10,-27,7,25,p.b,2)+box(3,-27,7,25,p.b,2):shape('M-8 -28L13 -15L-8 -2Z',p.a))
})
});

function saveIllustration(svg,w,h,name,el){
const text=svg.replace(/<svg /,'<svg width="'+w+'" height="'+h+'" ').replace(/ class="vectorPlate [^"]*"/,'');
downloadFigure(text,name,el)
}
function downloadFigure(text,name,el){
const uri=URL.createObjectURL(new Blob([text],{type:'image/svg+xml;charset=utf-8'})),a=document.createElement('a');
a.href=uri;a.download=name+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(uri),3500);
const message='已请求下载 SVG 图像，请在浏览器下载列表查看';
toast(message);
const heading=el?.closest('.bigHead')?.querySelector('h2');
if(heading){
clearTimeout(heading._saveFeedback);
if(!heading._previous)heading._previous=heading.textContent;
heading.textContent=message;
settleItem(el.querySelector('svg'));
heading._saveFeedback=setTimeout(()=>{if(heading.isConnected)heading.textContent=heading._previous},1750)
}
}
function saveArt(el){
const compact=!!$('#popup .narrowPlate')?.getBoundingClientRect().width;
const current=mountedPlate(),{svg,w,h}=pagePlate(current,compact,document.documentElement.dataset.theme==='night');
saveIllustration(svg,w*2,h*2,glossary?.name||current.title,el)
}

/* 07 能力边界：真实晴天清晰停车牌 vs 雨夜树枝遮挡眩光停车牌（彻底告别像素 2 移位） */
piece('u3p-10','limit',({q,W,mid,p,key,label,frame,photo})=>{
const h=q?524:402;
let g=label(mid,q?34:40,'同一套路牌识别系统：边界以内稳准，超出边界极易失效',q?16.5:22.5,p.ink,660);
const cards=[
{img:'ch1_07_sign_clear',tag:'边界以内 · 晴天正面清晰',res:'✓ 准确识别：停车标志 99%',foot:'光线充足无遮挡，符合常见训练条件',c:p.b,ok:true},
{img:'ch1_07_sign_occluded',tag:'超出边界 · 雨夜遮挡眩光',res:'× 识别失效：特征残缺易漏认',foot:'树枝遮挡 + 强车灯眩光，超出安全范围',c:'#DC2626',ok:false}
];
cards.forEach((it,j)=>{
if(q){
const y=56+j*224;
g+=frame(18,y,384,210,it.c,16)+photo(it.img,28,y+12,364,142,12,it.c,1.6);
g+=box(38,y+20,186,26,it.ok?'rgba(8,115,99,.92)':'rgba(185,28,28,.92)',13)+label(131,y+38,it.tag,13,'#FFF',680);
g+=box(112,y+58,196,62,'none',8,it.ok?'#22C55E':'#F59E0B',2.6,it.ok?'':'6 4');
g+=label(mid,y+176,it.res,16,it.c,680)+key(mid,y+198,it.foot,p.sub,13.5);
}else{
const x=34+j*466,w=446,y=62;
g+=frame(x,y,w,302,it.c,18)+photo(it.img,x+14,y+44,w-28,196,13,it.c,1.6);
g+=box(x+16,y+12,216,24,it.c,12,'none',0,.14)+label(x+124,y+29,it.tag,14.5,it.c,690);
g+=box(x+w*.33,y+82,w*.34,112,'none',8,it.ok?'#22C55E':'#F59E0B',2.8,it.ok?'':'6 4');
g+=label(x+w/2,y+268,it.res,18,it.c,690)+key(x+w/2,y+292,it.foot,p.sub,14.5);
}
});
g+=key(mid,h-14,'任何智能工具都有明确的能力边界，关键安全场景必须留好人工接管。',p.sub,q?14.5:17);
return {h,art:g,clear:true}
});

/* Ch2 泛化与评估：真实晴天正面训练狗照 vs 陌生雨夜背影测试狗照（彻底告别 5×5 移位格） */
piece('u3j-15','trial',({q,p,mid,W,label,key,frame,beam,photo})=>{
const h=q?548:408;
let g=label(mid,q?34:40,'泛化检验：练过的晴天旧照满分不算数，陌生雨夜新照认对才算过关',q?15:21.5,p.ink,660);
if(q){
g+=frame(18,58,384,210,p.a,16)+box(30,70,192,24,p.a,12,'none',0,.14)+label(126,87,'练过的旧照（练习题）',14,p.a,680);
g+=photo('ch2_dog_grass',30,104,154,146,12,p.a,1.5)+
label(204,138,'死背旧图模型：✓ 100%',15.5,p.sub,620,'start')+
label(204,174,'真学会规律模型：✓ 100%',15.5,p.b,650,'start')+
key(290,218,'旧照高分看不出真假本事',p.warn,14);
g+=beam(mid,272,mid,296,p.b,2.4);
g+=frame(18,300,384,216,p.b,16)+box(30,312,216,24,p.b,12,'none',0,.14)+label(138,329,'从未见过的雨夜背影照（新大考）',13.5,p.b,680);
g+=photo('ch2_12_dog_rain',30,346,154,152,12,p.b,1.6)+
box(198,354,192,62,'rgba(220,38,38,.10)',10,'#DC2626',1.4)+label(294,380,'死背旧图模型',14,'#DC2626',680)+label(294,403,'× 换天换角度就认错',13.5,p.ink,560)+
box(198,426,192,66,'rgba(8,115,99,.10)',10,p.b,1.5)+label(294,453,'真学会规律模型',14,p.b,680)+label(294,477,'✓ 稳稳认出是金毛狗',13.5,p.ink,600);
}else{
g+=frame(34,64,296,296,p.a,16)+box(52,78,186,26,p.a,13,'none',0,.14)+label(145,96,'练习阶段看过的旧照',15,p.a,680);
g+=photo('ch2_dog_grass',52,114,260,186,12,p.line,1.3)+label(182,324,'晴天正面 · 两个模型都考 100%',15.5,p.ink,620)+key(182,348,'光看旧题成绩分不出谁在死记硬背',p.sub,13.5);
g+=beam(336,212,374,212,p.b,2.6);
g+=frame(380,64,296,296,p.b,16)+box(398,78,204,26,p.b,13,'none',0,.14)+label(500,96,'全新未见测试照（考泛化）',15,p.b,680);
g+=photo('ch2_12_dog_rain',398,114,260,186,12,p.b,1.7)+label(528,324,'雨夜街灯 + 斜后方全新视角',15.5,p.b,650)+key(528,348,'训练相册里从未出现过这种画面',p.sub,13.5);
g+=beam(682,212,714,212,p.b,2.6);
g+=frame(720,64,226,138,'#DC2626',15)+box(736,78,136,24,'#DC2626',12,'none',0,.14)+label(804,95,'死背旧图 · 泛化差',14,'#DC2626',700)+
label(833,136,'× 认错成其他物体',17,'#DC2626',680)+key(833,168,'只会照搬正面草地特征',p.sub,14);
g+=frame(720,222,226,138,p.b,15)+box(736,236,136,24,p.b,12,'none',0,.14)+label(804,253,'学会规律 · 泛化强',14,p.b,700)+
label(833,294,'✓ 照样稳稳认出狗',17,p.b,690)+key(833,326,'跨越光线与视角变化',p.sub,14);
g+=key(mid,388,'评估泛化必须拿出未参与训练的新样本实测，旧题满分绝不等于真学会。',p.sub,17);
}
return {art:g,h,clear:true}
});
piece('u1h-7','study',({q,W,mid,p,key,label,group,numeral})=>{
const h=q?406:361;
let g=key(mid,42,'高中数学随机对照研究 · 基础版 AI 组 vs 同阶段对照组',p.sub,q?15.5:20);
const x=q?174:479,k=q?3:6;
g+=ln(x,83,x,246,p.hint,1.6,.8,'4 5');
g+=key(x,79,'0',p.sub,q?17:19);
for(let j=0;j<2;j++){
const y=127+85*j,v=j?-17:48,c=j?p.warn:p.b;
g+=label(q?15:52,y+7,j?'闭卷独立测验':'带书笔记练习',q?16.5:21,p.ink,570,'start');
g+=box(x+(v<0?v*k:0),y-12,Math.abs(v*k),24,c,5)+label(q?391:912,y+10,j?'−17%':'+48%',q?22:29,c,640,'end')
}
g+=group(mid,q?295:280,'练习阶段两组均可用课本笔记，独立闭卷均不用 AI。',q?18:42,q?16.5:19.5,p.ink,540);
g+=key(mid,h-33,'百分数是相对同阶段对照组的差异，不是同一人卷面分差。',p.sub,q?15:18);
return {art:g,h,clear:true}
});
piece('u2h-1','study',({q,W,mid,p,label,group,key})=>{
const h=q?375:346;
let g=label(mid,48,'2024 年全球互联网使用率估计',q?19:23,p.ink,600);
['城市人口','农村人口'].forEach((s,i)=>{
const y=115+i*82,c=i?p.b:p.a,x=q?37:225,w=q?345:584;
g+=label(q?32:54,y,s,q?20:22,p.sub,570,'start')+label(q?386:935,y,'约 '+[83,48][i]+'%',q?24:26,c,630,'end');
g+=box(x,y+(q?19:-15),w,17,p.gap,6)+box(x,y+(q?19:-15),w*[.83,.48][i],17,c,6);
});
g+=group(mid,q?295:269,'83 减 48 等于 35，相差约 35 个百分点（仅统计上网率，非 AI 技能）。',q?16.5:42,q?16.5:20,p.sub);
g+=key(mid,h-23,'分母分别是城市总人口和农村总人口',p.sub,q?16:19);
return {art:g,h,clear:true}
});

/* 失败归因：实拍银杏叶三组对照（正拍 ✓ vs 强逆光发黑 × vs 手指遮挡 ×），彻底消灭像素 2 */
piece('u8h-1','matched',({q,mid,W,p,key,label,frame,photo,group})=>{
const h=q?570:398;
let art=label(mid,38,'实拍银杏叶三组失败归因对照：锁定拍摄干扰，而非盲目重训模型',q?16:21.5,p.ink,660);
const cards=[
['1. 顺光正拍原图','叶片轮廓与脉络清晰','识别：银杏叶 ✓',p.b,0],
['2. 强逆光拍暗','画面过暗，细节糊成黑影','误判：鹅掌楸 ×',p.warn,1],
['3. 手指遮挡缺口','关键裂口特征被手指挡住','误判：鹅掌楸 ×',p.warn,2]
];
cards.forEach(([head,sub,res,c,idx])=>{
const w=q?368:284,ih=q?114:162;
const x=q?26:40+idx*308,y=q?64+idx*158:76;
art+=frame(x,y,w,q?144:266,c,14);
const px=q?x+12:x+16,py=q?y+14:y+44,pw=q?124:252,ph=q?116:146;
art+=photo('ch10_leaf_scan',px,py,pw,ph,10,c,1.6);
if(idx===1){
art+=box(px,py,pw,ph,'#020617',10,'none',0,.72)+label(px+pw/2,py+ph/2+5,'强逆光过暗',15,'#FDE68A',700);
}else if(idx===2){
art+=box(px+pw*.24,py+ph*.08,pw*.52,ph*.50,'#1E293B',12,'#F87171',2,.88)+label(px+pw/2,py+ph*.36,'异物遮挡裂口',14,'#FCA5A5',700);
}
if(q){
art+=label(x+150,y+38,head,16.5,p.ink,700,'start')+label(x+150,y+72,sub,14.5,p.sub,540,'start')+label(x+150,y+112,res,17.5,c,720,'start');
}else{
art+=label(x+w/2,y+30,head,17.5,p.ink,700)+label(x+w/2,y+218,sub,14.5,p.sub,560)+
box(x+32,y+230,w-64,28,c,14,'none',0,.14)+label(x+w/2,y+249,res,16,c,720);
}
});
art+=group(mid,q?h-34:h-18,q?['正拍能稳稳认对，说明模型识得银杏；','优先加取景引导与补光，比盲目重训更对症。']:'正拍能稳稳认对，说明模型本身识得银杏；优先加拍照取景引导与补光，比盲目重训更对症。',48,q?13.5:16.5,p.sub,540);
return {art,h:q?h+18:h,clear:true}
});

/* Plates whose structure comes from the particular observation or computation.
The card, projected slide and printable SVG share one set of coordinates. */
function diagram(id,kind,wide,slim,render){
piece(id,kind,e=>{
const h=e.q?slim:wide;
const footer=(caption,compact=caption)=>{
const small=Array.isArray(compact);
const line=e.q?(small?h-92:h-71):h-75;
return ln(e.q?28:58,line,e.W-(e.q?28:58),line,e.p.line,1.25)+
e.group(e.mid,e.q?(small?h-47:h-34):h-32,e.q?compact:caption,e.q?18:42,e.q?17:20,e.p.sub,520)
};
return {h,art:render({...e,h,footer})}
})
}
function teachingWave(s,x,y,w,height,c){
let line='',px=s.peaks.length;
for(let i=0;i<px;i++){
const a=r2(Math.max(height*.017,(s.peaks[i]/255)**.77*height)),u=r2(x+w*(i+.5)/px);
line+='M'+u+' '+r2(y-a)+'v'+r2(2*a)
}
return '<path d="'+line+'" fill="none" stroke="'+c+'" stroke-width="'+r2(Math.max(.92,w/px*.71))+'" stroke-linecap="round"/>'
}
function glyphCircle(x,y,r,stroke,width=2){return circ(x,y,r,'none',1,stroke,width)}
/* 02 自动化 vs 人工智能：同一间傍晚书房实景双照对比 */
diagram('x01','trigger',426,536,({q,p,W,mid,key,label,frame,photo,footer})=>{
let g=label(mid,q?34:40,'同样让台灯自动亮起：普通自动化与 AI 的差别',q?18:23,p.ink,660);
const cards=[
{img:'ch1_02_empty_lamp',badge:'普通自动化 · 不是 AI',title:'18 点一到直接通电',sub:'书房空无一人，台灯照样白白亮起',c:p.a,ai:false},
{img:'ch1_02_ai_lamp',badge:'用上 AI · 视觉智能控制',title:'摄像头认出人坐下才亮灯',sub:'能分清学习的人与窗外晃动的树影',c:p.b,ai:true}
];
cards.forEach((it,j)=>{
if(q){
const y=56+j*202;
g+=frame(18,y,384,190,it.c,15)+photo(it.img,28,y+12,364,122,11,it.c,1.4);
g+=box(38,y+20,170,24,it.ai?'rgba(8,115,99,.92)':'rgba(26,92,224,.92)',12)+label(123,y+37,it.badge,13,'#FFF',680);
if(it.ai)g+=box(164,y+34,124,96,'none',6,'#34D399',2.2);
g+=label(mid,y+156,it.title,16,it.c,680)+key(mid,y+178,it.sub,p.sub,13.5);
}else{
const x=34+j*466,w=446,y=62;
g+=frame(x,y,w,286,it.c,18)+photo(it.img,x+14,y+44,w-28,184,12,it.c,1.5);
g+=box(x+16,y+12,202,24,it.c,12,'none',0,.14)+label(x+117,y+29,it.badge,14.5,it.c,690);
if(it.ai){
g+=box(x+188,y+74,146,148,'none',7,'#34D399',2.4)+box(x+188,y+54,88,20,'#10B981',4)+label(x+232,y+68,'检测到人 ✓',12,'#FFF',700);
}else{
g+=box(x+28,y+56,112,26,'rgba(15,23,42,.82)',13,'#60A5FA',1.2)+label(x+84,y+74,'定时 18:00',13,'#93C5FD',660);
}
g+=label(x+w/2,y+254,it.title,18,it.c,680)+key(x+w/2,y+278,it.sub,p.sub,14.5);
}
});
return g+footer('普通自动化只按死时间照办，用上 AI 的设备会先看懂画面环境再作决定。',['普通自动化只按死时间照办，','用上 AI 的设备会先看懂画面环境再作决定。'])
});
/* 09 自然语言处理：红苹果 vs 智能手机双实景上下文理解与翻译（彻底消灭语音波形） */
diagram('x05','nlpContext',412,530,({q,p,W,mid,label,key,frame,beam,photo,footer})=>{
let g=label(mid,q?34:40,'同样出现苹果二字：自然语言处理靠上下文定含义与翻译',q?16:22.5,p.ink,660);
const rows=[
{pre:'桌上的',kw:'苹果',post:'又红又甜',clue:'线索：又红又甜',img:'ch1_09_red_apple',mean:'新鲜水果',en:'sweet red apple',c:p.b},
{pre:'爸爸买了部新',kw:'苹果',post:'',clue:'线索：买了部新',img:'ch1_09_smartphone',mean:'智能手机',en:'a new iPhone',c:p.a}
];
rows.forEach((r,j)=>{
if(q){
const y=58+j*194;
g+=frame(18,y,384,180,r.c,15);
g+=label(32,y+34,r.pre,18,p.ink,600,'start')+
box(32+r.pre.length*18,y+12,44,28,r.c,7,'none',0,.18)+label(54+r.pre.length*18,y+34,r.kw,18,r.c,720)+
label(80+r.pre.length*18,y+34,r.post,18,p.ink,600,'start');
g+=box(32,y+46,124,22,r.c,11,'none',0,.12)+label(94,y+62,r.clue,12.5,r.c,660);
g+=photo(r.img,32,y+78,128,88,10,r.c,1.4)+beam(166,y+122,194,y+122,r.c,2);
g+=frame(200,y+78,188,88,r.c,11)+label(294,y+108,'理解为：'+r.mean,16.5,r.c,680)+label(294,y+142,'译：'+r.en,14.5,p.ink,600);
}else{
const y=66+j*136;
g+=frame(36,y,908,120,r.c,16);
g+=box(54,y+16,136,24,r.c,12,'none',0,.14)+label(122,y+33,r.clue,13.5,r.c,680);
g+=label(54,y+84,r.pre,24,p.ink,600,'start')+
box(56+r.pre.length*24,y+56,58,36,r.c,9,'none',0,.18)+label(85+r.pre.length*24,y+84,r.kw,25,r.c,740)+
label(120+r.pre.length*24,y+84,r.post,24,p.ink,600,'start');
g+=beam(384,y+60,432,y+60,r.c,2.4);
g+=photo(r.img,442,y+14,132,92,11,r.c,1.6);
g+=beam(582,y+60,626,y+60,r.c,2.4);
g+=frame(634,y+16,292,88,r.c,12)+label(780,y+48,'语境含义：'+r.mean,19.5,r.c,700)+label(780,y+82,'英文翻译：'+r.en,16.5,p.ink,600);
}
});
return g+footer('先结合整句话前后搭配锁定真实词义，再完成精准翻译、摘要与问答。',['先结合整句话前后搭配锁定词义，','再完成精准翻译、摘要与问答。'])
});
diagram('x06','capability',406,512,({q,p,W,mid,label,key,beam,frame,footer})=>{
let g=label(mid,q?34:40,'专用人工智能（各自守岛） vs 通用人工智能（跨界互联）',q?16.5:22.5,p.ink,660);
const miniBoard=(x,y,c)=>box(x-20,y-20,40,40,p.bright,8,c,1.6)+ln(x-12,y-6,x+12,y-6,c,1.1)+ln(x-12,y+6,x+12,y+6,c,1.1)+ln(x-6,y-12,x-6,y+12,c,1.1)+ln(x+6,y-12,x+6,y+12,c,1.1)+circ(x-6,y-6,4.5,p.ink)+circ(x+6,y+6,4.5,c);
const miniScan=(x,y,c)=>box(x-20,y-20,40,40,p.bright,8,c,1.6)+path('M'+(x-12)+' '+(y-4)+'V'+(y-12)+'H'+(x-4)+'M'+(x+12)+' '+(y-4)+'V'+(y-12)+'H'+(x+4)+'M'+(x-12)+' '+(y+4)+'V'+(y+12)+'H'+(x-4)+'M'+(x+12)+' '+(y+4)+'V'+(y+12)+'H'+(x+4),c,2)+label(x,y+5,'字',14,c,700);
const miniChat=(x,y,c)=>box(x-20,y-20,40,40,p.bright,8,c,1.6)+box(x-12,y-10,24,16,c,5,'none',0,.2)+ln(x-8,y-4,x+6,y-4,c,1.8)+ln(x-8,y+1,x+2,y+1,c,1.8);
if(q){
g+=frame(18,58,384,200,p.a,16)+box(32,70,210,24,p.a,12,'none',0,.14)+label(137,87,'专用人工智能 · 当下现实',14,p.a,690);
[['围棋程序','只擅长下棋',miniBoard],['拍照识字','只擅长认字',miniScan],['聊天模型','遇新规易错',miniChat]].forEach(([t,s,fn],i)=>{
const cx=82+i*128;
g+=box(cx-54,108,108,108,p.deep,13,p.a,1.2,'4 3')+fn(cx,142,p.a)+label(cx,182,t,14.5,p.ink,650)+key(cx,203,s,p.sub,12.5);
});
g+=label(210,242,'彼此隔墙 · 离开擅长任务立即失效',14.5,p.warn,650);
g+=frame(18,274,384,164,p.c,16)+box(32,286,210,24,p.c,12,'none',0,.14)+label(137,303,'通用人工智能 · 长期研究目标',14,p.c,690);
const pts=[[108,354],[210,336],[312,354],[152,394],[268,394]];
pts.forEach(([x1,y1],a)=>pts.slice(a+1).forEach(([x2,y2])=>g+=ln(x1,y1,x2,y2,p.c,1.3,.38)));
pts.forEach(([px,py])=>g+=circ(px,py,9,p.c,.85,'#FFF',2));
g+=box(86,404,248,26,p.c,13,'none',0,.15)+label(210,422,'跨陌生领域自主迁移 · 尚未实现',13.5,p.c,690);
}else{
g+=frame(34,64,452,256,p.a,18)+box(52,80,220,28,p.a,14,'none',0,.14)+label(162,99,'专用人工智能 · 当下现实',16,p.a,690);
[['围棋程序','下棋顶级，不会看病',miniBoard],['拍照识字','识字飞快，不会开车',miniScan],['聊天模型','能写能聊，遇新规易错',miniChat]].forEach(([t,s,fn],i)=>{
const bx=52+i*142;
g+=box(bx,124,132,148,p.deep,14,p.a,1.4,'5 3')+fn(bx+66,164,p.a)+label(bx+66,212,t,16.5,p.ink,670)+key(bx+66,238,s.slice(0,4),p.sub,13.5)+key(bx+66,256,s.slice(5),p.warn,13.5);
});
g+=label(260,300,'每个系统被圈在自己的任务边界里，换领域即失效',15,p.warn,640);
g+=beam(494,192,526,192,p.hint,2.4);
g+=frame(532,64,414,256,p.c,18)+box(550,80,242,28,p.c,14,'none',0,.14)+label(671,99,'通用人工智能 · 长期研究目标',16,p.c,690);
const cx=739,cy=196;
g+=circ(cx,cy,78,p.c,.08,p.c,1.6)+circ(cx,cy,44,p.c,.12);
const labels=['识图','推理','动手','规划','发明','交流'];
labels.forEach((lb,k)=>{
const ang=-Math.PI/2+k*Math.PI/3,nx=cx+Math.cos(ang)*68,ny=cy+Math.sin(ang)*56;
g+=ln(cx,cy,nx,ny,p.c,1.8,.55)+circ(nx,ny,18,p.bright,1,p.c,1.8)+label(nx,ny+5,lb,13,p.c,670);
});
g+=circ(cx,cy,22,p.c,1,'#FFF',2)+label(cx,cy+5,'通用',13.5,'#FFF',700);
g+=box(588,278,302,30,p.c,15,'none',0,.14)+label(cx,298,'尚未实现 · 尚无全球统一测试标准',15,p.c,690);
}
return g+footer('擅长多项特定任务仍是专用系统，不能直接等同于通用人工智能。',['擅长多项特定任务仍是专用系统，','不能直接等同于通用人工智能。'])
});
/* Ch2 数据清洗：校园运动会报名表格对照（彻底告别语音与 0.508 秒小数） */
diagram('x08','cleaning',414,492,({q,p,W,mid,label,key,frame,footer})=>{
let g=label(mid,q?34:40,'校运会报名表数据清洗：修错值、删副本、留同名真人',q?16.5:22.5,p.ink,660);
const rows=[
{name:'林浩',cls:'一班',val:'身高 1650 cm',act:'修正 → 165 cm',tag:'异常错值',c:'#DC2626',strike:true},
{name:'小明',cls:'二班',val:'50米 8.2 秒（重复）',act:'删除多余副本',tag:'意外重复',c:p.warn,strike:true},
{name:'张伟',cls:'一班',val:'50米 8.4 秒',act:'保留真实记录',tag:'同名不同人',c:p.b,strike:false},
{name:'张伟',cls:'三班',val:'50米 9.1 秒',act:'保留真实记录',tag:'同名不同人',c:p.b,strike:false}
];
const startY=q?68:72,rh=q?76:58;
rows.forEach((r,j)=>{
const y=startY+j*(rh+8);
if(q){
g+=frame(18,y,384,rh,r.c,12);
g+=label(32,y+28,r.name+' · '+r.cls+' · '+r.val,15,r.strike?p.sub:p.ink,600,'start');
if(r.strike)g+=ln(30,y+23,240,y+23,r.c,1.6);
g+=box(32,y+40,92,24,r.c,12,'none',0,.14)+label(78,y+57,r.tag,12.5,r.c,680)+
label(138,y+57,r.act,14.5,r.c,660,'start');
}else{
g+=frame(42,y,896,rh,r.c,13);
g+=label(68,y+36,r.name,19,p.ink,660,'start')+label(150,y+36,r.cls,17,p.sub,560,'start')+
label(238,y+36,r.val,18.5,r.strike?p.sub:p.ink,580,'start');
if(r.strike)g+=ln(236,y+30,j===0?374:424,y+30,r.c,2);
g+=box(518,y+15,126,28,r.c,14,'none',0,.14)+label(581,y+35,r.tag,14.5,r.c,690);
g+=label(674,y+36,r.act,17.5,r.c,680,'start');
}
});
return g+footer('清洗不是见重名就删：错值要修正，完全复制的副本要删除，同名不同人的真记录必须保留。',['错值要修，意外副本要删，','同名不同人的真记录必须保留。'])
});
/* Ch2 分类与回归：同一只真实新鲜西瓜的离散分类 vs 连续重量刻度尺（彻底告别蓝圆环） */
diagram('u3j-9','classifyRegress',396,502,({q,p,W,mid,label,key,beam,footer,frame,photo})=>{
let g=label(mid,q?34:40,'面对同一只新鲜西瓜：分类判类别，回归估具体数值',q?17:22.5,p.ink,660);
const ruler=(x,y,w)=>{
let s=ln(x,y,x+w,y,p.line,3)+ln(x,y,x+w*.55,y,p.b,4);
for(let k=0;k<=4;k++){
const tx0=x+w*k/4;
s+=ln(tx0,y-6,tx0,y+6,p.sub,1.6)+key(tx0,y+24,(2+k)+' 公斤',p.sub,q?12.5:13.5);
}
const px=x+w*.55;
return s+circ(px,y,7,p.b,1,'#FFF',2)+box(px-42,y-36,84,24,p.b,12)+label(px,y-19,'4.2 公斤',13.5,'#FFF',700)
};
if(q){
g+=photo('ch2_09_watermelon',mid-104,56,208,140,14,p.line,1.5);
g+=frame(18,210,384,92,p.a,14)+box(32,222,124,24,p.a,12,'none',0,.14)+label(94,239,'分类 · 判类别',14,p.a,680);
g+=box(32,256,112,34,p.a,17)+label(88,279,'✓ 熟瓜',16,'#FFF',700)+box(156,256,96,34,p.deep,17,p.line,1.2)+label(204,279,'生瓜',15.5,p.sub,560);
g+=label(328,279,'二选一',14.5,p.sub,560);
g+=frame(18,314,384,116,p.b,14)+box(32,326,124,24,p.b,12,'none',0,.14)+label(94,343,'回归 · 估数值',14,p.b,680);
g+=ruler(44,394,332);
}else{
g+=frame(38,68,292,248,p.line,16)+photo('ch2_09_watermelon',52,82,264,192,12,p.line,1.2)+label(184,302,'同一个对象：新鲜西瓜',17,p.ink,640);
g+=path('M336 192H374V128H408M374 192V256H408',p.a,2.2)+put(shape('M-9 -5L1 0L-9 5Z',p.a),412,128)+put(shape('M-9 -5L1 0L-9 5Z',p.b),412,256);
g+=frame(418,68,524,114,p.a,15)+box(436,82,150,26,p.a,13,'none',0,.14)+label(511,100,'分类 · 回答属于哪类',14.5,p.a,690);
g+=box(436,122,126,42,p.a,21)+label(499,149,'✓ 熟瓜',19,'#FFF',700)+box(578,122,110,42,p.deep,21,p.line,1.3)+label(633,149,'生瓜',18,p.sub,560)+
label(714,149,'从固定类别里选一个',16.5,p.sub,560,'start');
g+=frame(418,198,524,118,p.b,15)+box(436,212,150,26,p.b,13,'none',0,.14)+label(511,230,'回归 · 估测具体数值',14.5,p.b,690);
g+=ruler(456,282,452);
}
return g+footer('判断猫狗、垃圾邮件属于分类（离散类别）；预测气温、外卖送达时间属于回归（连续数值）。',['判猫狗、垃圾邮件是分类，','估气温、重量、送达时间是回归。'])
});
diagram('x11','documents',356,398,({q,p,W,mid,label,key,beam,footer,frame})=>{
let g=label(mid,43,'搜索引擎与生成工具',q?21:24,p.ink,590);
const cards=(x,y,ink,isAnswer)=>{
let a='';
if(!isAnswer)for(let i=2;i>0;i--)a+=frame(-62+9*i,-37-7*i,115,82,p.line,9);
a+=frame(-62,-37,115,82,ink,9);
for(let i=0;i<4;i++){
const y0=-17+i*14,color=!isAnswer&&i===1?ink:p.hint;
a+=ln(-46,y0,i===3?7:36,y0,color,4,i===0||i===1?.91:.56)
}
if(!isAnswer)a+=glyphCircle(24,14,18,ink,3.5)+ln(37,28,55,46,ink,4);
else a+=box(13,18,3,15,ink,1);
return put(a,x,y,q?.94:1.22)
};
for(let j=0;j<2;j++){
const x=q?(j?309:111):(j?695:285),ink=j?p.b:p.a;
g+=path('M'+mid+' 58C'+mid+' 87 '+x+' 57 '+x+' 89',ink,1.9,.76);
g+=cards(x,q?154:154,ink,j);
g+=label(x,q?240:240,j?'生成':'搜索',q?20:23,ink,600);
g+=key(x,q?277:269,j?'组织出一段回答':'查找并排列资料',p.ink,q?18:20)
}
return g+footer('搜索和生成可以配合。回答引用的资料仍要核对。',['搜索和生成可以配合。','回答引用的资料仍要核对。'])
});

piece(['u5p-1','u5p-4'],'objective',({article,q,p,mid,W,label,group,beam,frame})=>{
const colors=[p.a,p.c,p.b],h=q?466:341,w=q?366:288;
let art='';
article.example.forEach((line,i)=>{
const [heading,text]=line.split('：'),c=colors[i],x=q?mid:171+i*319,y=q?25+i*149:48;
art+=frame(x-w/2,y,w,q?118:238,p.line,16);
if(q){
art+=circ(x-w/2+37,y+54,19,c,.10)+label(x-w/2+37,y+60,i+1,19,c,650);
art+=label(x-w/2+77,y+37,heading,18,c,600,'start')+group(x-w/2+77,y+79,text,13,19,p.ink,590,'start',1.28)
}else{
art+=circ(x,y+47,21,c,.09)+label(x,y+54,i+1,22,c,650);
art+=label(x,y+106,heading,22,c,625)+group(x,y+173,text,10,22,p.ink,580)
}
if(i<2)art+=q?beam(mid,y+123,mid,y+144,p.hint,1.7):beam(x+149,y+120,x+171,y+120,p.hint,1.7)
});
return {art,h,clear:true}
});
function memoGlyph(p,w=117,h=120,rows=4,tint=p.a){
let result=box(-w/2,-h/2,w,h,p.bright,11,p.line,1.7);
for(let j=0;j<rows;j++){
const y=-h*.31+j*(h*.64/Math.max(1,rows-1));
result+=ln(-w*.34,y,w*(j===rows-1?.105:.34),y,j<1?tint:p.hint,6,j? .55:.9)
}
return result
}
function checkedLens(p,c=p.b){
return glyphCircle(3,-5,39,c,5)+path('M31 23L62 54M-15 -4L-3 8L20 -17',c,6)
}
piece('u5j-6','handover',env=>{
const {p,label}=env;
return stripLayout(env,[['算合计 · 确定公式','表格公式求和最准'],['整理留言 · 意思模糊','先辅助归类再核对'],['发布结论 · 代价高','人核对原始记录']],j=>{
if(!j)return box(-68,-59,136,117,p.bright,10,p.line,2)+label(0,21,'＋',69,p.a,560);
if(j===1){
let g='';
for(let i=0;i<3;i++){
const c=[p.a,p.c,p.b][i],y=-44+44*i;
g+=ln(-93,y,-32,y,c,9)+env.beam(-18,y,29,y,c)+box(45,y-14,48,28,c,5,'none',1,.3)+box(58,y-8,22,16,c,3)
}return g
}
return put(memoGlyph(p),-14,3,.91)+put(checkedLens(p),26,10,.92)
},true)
});
diagram('x13','actionProof',351,432,({q,p,W,mid,label,key,frame,beam,footer})=>{
let g=label(mid,46,'聊天回复和实际操作',q?22:25,p.ink,600);
function reply(){
return box(-120,-40,240,71,p.deep,19,p.a,2)+shape('M-79 30L-92 49L-54 31Z',p.a)+label(0,5,'已整理并保存',26,p.a,605)
}
const doc=frame(-96,-50,192,104,p.line,8)+ln(-95,-18,95,-18,p.line,2)+ln(13,-49,13,53,p.line,2)+[-31,-1,32].map((y,i)=>ln(-73,y,-13,y,i?p.hint:p.b,6)+ln(29,y,75,y,i?p.hint:p.b,6)).join('')+put(checkedLens(p),68,19,.68);
for(let j=0;j<2;j++){
const x=q?100:(j?708:268),y=q?(j?255:121):142;
g+=put(j?doc:reply(),x,y,q?.66:1);
g+=key(q?285:x,q?y-8:229,j?'查看整理结果':'只看回复',j?p.b:p.a,q?19:21);
g+=label(q?285:x,q?y+28:262,j?'能核对表中内容':'不能确认已完成',q?19:22,p.ink,570)
}
g+=q?ln(39,188,381,188,p.line,1):ln(mid,79,mid,236,p.line,1.5);
return g+footer('还要打开实际文件，检查保存位置和内容。',['还要打开实际文件，','检查保存位置和内容。'])
});

diagram('u5h-1','control',427,475,({q,p,W,mid,label,key,beam,pin,footer})=>{
let g=label(mid,41,'同一段材料 · 随机分组',q?21:24,p.ink,600);
const y=q?161:154;
for(let j=0;j<2;j++){
const x=q?(j?309:111):(j?681:299),c=j?p.a:p.b;
g+=path('M'+mid+' 57C'+mid+' 76 '+x+' 62 '+x+' 85',c,2.15);
const movie=box(-108,-64,216,126,p.bright,12,p.line,2)+teachingWave(lessonSound('read'),-88,-14,176,32,p.a)+
(j?'':ln(-73,31,-4,31,p.ink,5)+ln(6,31,73,31,p.ink,5)+ln(-36,44,32,44,p.ink,4));
g+=put(movie,x,y,q?.76:.93)+label(x,q?244:245,j?'不显示字幕':'显示字幕',q?19:22,c,620);
g+=path('M'+x+' '+(q?260:259)+'Q'+x+' '+(q?280:278)+' '+mid+' '+(q?280:278),c,1.8)
}
g+=beam(mid,q?280:278,mid,q?314:302,p.sub,1.7)+label(mid,q?353:331,'比较两组平均每人漏记几项',q?21:22,p.ink,590);
return g+footer('播放后按同一标准统计。研究设计示意，结果需要实测。',['播放后按同一标准统计。','这里展示设计，结果需要实测。'])
});
/* 图文与语音的选择：真实校园展板实拍图 + 文字原件 + 录音波形（彻底告别蓝色抽象圆环） */
piece('u6h-3','medium',env=>{
const {q,W,mid,p,label,key,frame,photo}=env,h=q?540:382;
let g=label(mid,38,'按核对线索选对媒介：查位置看实图、查字数看原文、查停顿听原声',q?16:21,p.ink,660);
const cols=[
['1. 看真实照片 · 空间位置','火箭海报在盆栽海报左侧 ✓',p.a],
['2. 查文字原文 · 精确用字','核对银行还是同行、精确数字 ✓',p.c],
['3. 听原始录音 · 语气停顿','听出朗诵在哪里换气加重音 ✓',p.b]
];
cols.forEach(([head,foot,c],idx)=>{
const w=q?368:284,x=q?26:40+idx*308,y=q?64+idx*152:78;
g+=frame(x,y,w,q?138:254,c,14)+label(x+w/2,y+30,head,16.5,c,700);
if(idx===0){
g+=photo('ch5_campus_poster',x+16,y+44,w-32,q?54:152,10,c,1.6);
}else if(idx===1){
const bx=x+20,by=y+48,bw=w-40,bh=q?50:146;
g+=box(bx,by,bw,bh,p.deep,10,p.line,1.2)+label(bx+bw/2,by+bh*.46,'银行  /  预算 280 元',q?20:24,p.ink,700)+
ln(bx+26,by+bh*.64,bx+bw-26,by+bh*.64,p.c,2.6)+label(bx+bw/2,by+bh*.84,'字形数字逐位精确核对',13.5,p.sub,560);
}else{
const bx=x+20,by=y+48,bw=w-40,bh=q?50:146;
g+=box(bx,by,bw,bh,p.deep,10,p.line,1.2);
let pts='';
for(let k=0;k<=44;k++){
const u=k/44,pause=(u>.42&&u<.58)?.06:1;
const amp=(Math.sin(u*28)*Math.sin(u*Math.PI)*.75+.25*Math.cos(u*62))*pause*(q?14:36);
pts+=(k?'L':'M')+r2(bx+14+u*(bw-28))+' '+r2(by+bh*.52-amp);
}
g+=path(pts,p.b,2.4)+box(bx+bw*.41,by+12,bw*.18,bh-24,p.warn,6,p.warn,1.3,.14)+label(bx+bw*.5,by+bh-10,'停顿 0.8s',12.5,p.warn,700);
}
g+=label(x+w/2,y+(q?122:228),foot,14.5,p.ink,620);
});
g+=key(mid,h-18,'不同媒介保留的信息截然不同，向 AI 提问或查证时先挑对最保真的媒介。',p.sub,q?13.5:16.5);
return {art:g,h,clear:true}
});
diagram('u11j-1','claim',381,479,({article,q,p,W,mid,label,group,footer})=>{
const words=article.example;
const half=W/2,centers=[half*.5,half*1.5],x=centers[0],y=q?110:116;
let g=label(mid,43,article.title,q?21:25,p.ink,625);
const stride=q?17:21;
for(let i=0;i<40;i++){
g+=box(x+(i%8-3.5)*stride-6,y+(Math.floor(i/8)-2)*stride-6,12,12,p.a,3)
}
g+=glyphCircle(centers[1],y,q?46:49,p.line,2)+label(centers[1],y+20,'？',62,p.b,620);
centers.forEach((m,j)=>{
const colon=words[j].indexOf('：');
const title=colon<0?'':words[j].slice(0,colon);
const text=words[j].slice(colon+1);
g+=label(m,q?211:207,title,q?20:22,j?p.b:p.a,625);
g+=group(m,q?296:263,text,q?10:20,q?17:21,p.ink,560)
});
return g+footer(words[2],lineWrap(words[2],18))
});
/* 证据与适用条件：实拍向日葵顺光 vs 逆光昏暗对比（告别四词音频） */
piece('u11j-3','testScope',({q,p,mid,W,label,key,group,frame,photo})=>{
const h=q?542:400;
let g=label(mid,38,'测试结论只在原样本与环境条件下成立：向日葵顺光 vs 逆光实测',q?15.5:21,p.ink,660);
const cards=[
['ch6_flower_sunny','原测试环境：晴天室外顺光','识别率 96% ✓','光线充足 · 花瓣纹理清晰',p.b],
['ch6_flower_dim','新环境复测：傍晚逆光窗台','识别率跌至 54% ×','背光剪影 · 花瓣细节丢失',p.warn]
];
cards.forEach(([img,head,score,sub,c],j)=>{
const w=q?368:436,x=q?26:40+j*464,y=q?64+j*208:76;
g+=frame(x,y,w,q?192:266,c,16)+label(x+w/2,y+30,head,17,p.ink,680);
const px=x+18,py=y+44,pw=q?158:400,ph=q?128:156;
g+=photo(img,px,py,pw,ph,10,c,1.6);
if(q){
g+=label(x+274,y+96,score,19,c,720)+label(x+274,y+134,sub,14,p.sub,540);
}else{
g+=box(x+118,y+212,200,32,c,16,'none',0,.14)+label(x+w/2,y+234,score,18,c,720)+label(x+w/2,y+258,sub,14.5,p.sub,560);
}
});
g+=group(mid,q?h-30:h-18,'引用任何高分评测数据时，必须同时看清它是在什么光线、设备与样本范围下测出来的。',q?21:48,q?13.5:16.5,p.sub,530);
return {art:g,h,clear:true}
});
diagram('u7h-10','denominators',398,470,({article,q,p,W,mid,label,key,group,footer})=>{
const total=16,x=q?35:86,width=W-2*x;
let g=label(mid,41,'每天用检索工具',q?21:25,p.ink,600);
[36,128].forEach((n,i)=>{
const y=q?100+i*105:109+i*93,c=i?p.b:p.a;
g+=label(x,y,i?'全年级':'科技社团',q?19:22,p.ink,580,'start');
g+=label(x+width,y,total+' / '+n+'  '+(i?'=':'≈')+' '+(100*total/n).toFixed(1)+'%',q?21:25,c,620,'end');
g+=box(x,y+19,width,23,p.gap,8)+box(x,y+19,width*total/n,23,c,8)
});
g+=group(mid,q?309:289,article.example[1],q?18:40,q?17:21,p.sub,530);
return g+footer(article.example[2],lineWrap(article.example[2],18))
});

function checkingMask(p,w=144,h=102,hidden=false){
let g=box(-w/2,-h/2,w,h,p.bright,8,p.line,1.7);
const line=(x,y,end,color=p.hint)=>ln(x,y,end,y,color,6,.69);
g+=box(-w*.405,-h*.36,w*.17,h*.20,p.gap,4,p.line,1.3);
g+=line(-w*.13,-h*.26,w*.33,p.hint);
for(let j=0;j<2;j++){
const c=hidden?p.sub:p.warn;
g+=box(-w*.40,.24*h*j-h*.044,w*(j?.55:.79),h*.165,c,2.8,'none',1,hidden?.83:.13);
if(!hidden)g+=line(-w*.35,.24*h*j,w*(j?.11:.35),p.warn)
}
return g
}
diagram('u1p-1','compare',363,427,({q,p,mid,W,label,key,beam,footer})=>{
const left=q?21:73,answer=q?323:760;
let g=label(mid,q?43:55,'搜索机器后，按自身目标选择对应条目',q?19.5:25,p.ink,640);
const rows=[
['了解设备怎样避开障碍','看它如何感知和行动','机器人'],
['了解程序怎样从例子认图','看它如何从数据中找规律','机器学习']
];
rows.forEach(([ask,reason,term],i)=>{
const y=(q?107:119)+i*(q?130:101);
g+=label(left,y,ask,q?17:23,p.ink,600,'start');
g+=label(left,y+(q?33:34),reason,q?16:20,p.sub,480,'start');
g+=beam(q?228:470,y+11,q?255:608,y+11,p.a,2.2);
g+=label(answer,y+19,term,q?20:27,p.a,640)
});
return g+footer('同一个搜索词，问题不同，合适的结果也不同。',['选哪一条，要看它能不能','回答你自己的问题。'])
});
piece('u11h-7','approval',env=>{
const {p}=env;
return stripLayout(env,[['先留草稿','暂不发出'],['人来确认','查对象和内容'],['确认后再发','错发后可能难以撤回']],j=>{
if(!j)return put(memoGlyph(p,114,121,4),-8,0)+put(path('M-12 37L28 -20L43 -9L1 47L-15 51Z',p.b,4.6),26,6);
if(j===1)return put(checkedLens(p),-3,-2,1.22);
return put(path('M-67 -17L62 -58L31 60L-5 18L-39 45L-33 1ZM-32 0L62 -58L-5 18',p.a,4),5,0)+ln(-95,23,-61,23,p.hint,3.8)+ln(-86,41,-66,41,p.hint,3.1)
})
});
diagram('u1p-3','redact',389,404,({q,p,mid,W,label,key,beam,footer})=>{
let g=label(mid,44,'遮住姓名后，仍要排查校牌与座位号等线索',q?18.5:23,p.ink,600);
const y=q?141:149;
for(let j=0;j<2;j++){
const x=q?(j?310:110):(j?732:249),color=j?p.b:p.warn;
g+=put(checkingMask(p,154,116,!!j),x,y,q?.91:1.22);
g+=key(x,q?242:248,j?'再遮住两处':'仍能看见',color,q?20:22);
if(q)g+=label(x,286,j?'重新检查':'校牌、座位号',19,p.ink,570);
else g+=label(x,286,j?'再看能否认出当事人':'校牌和座位号',21,p.ink,550)
}
g+=beam(q?187:379,y,q?234:601,y,p.sub);
return g+footer('还要确认能否分享，核对范围和用途。',['还要确认能否分享，','核对范围和用途。'])
});
piece('u1j-3','minimal',e=>{
const {p,q,frame}=e;
return stripLayout(e,[['任务 · 已有录音转文字','仅读取该音频文件 ✓'],['通讯录与相册/麦克风','转写旧录音用不上 ×'],['公用机房用完后','立刻退出个人账号 ✓']],i=>{
if(i===0)return frame(-44,-54,88,108,p.a,12)+ln(-24,-18,24,-18,p.a,3)+ln(-24,4,14,4,p.b,3)+ln(-24,24,20,24,p.sub,3)+put(circ(0,0,18,p.b,1)+path('M-7 0L-2 5L8 -6','#FFF',3),36,36);
if(i===1){
let t=frame(-56,-58,116,116,p.line,8);
for(let j=0;j<3;j++)t+=glyphCircle(-29,-30+j*30,7,p.sub,2.5)+ln(-10,-30+j*30,34,-30+j*30,p.hint,4.2);
return t+put(circ(0,0,23,p.bright,1,p.warn,3)+path('M-9 -9L9 9M9 -9L-9 9',p.warn,4),54,42)
}
return path('M12 -38V-57H-61V57H12V35',p.b,5)+ln(-19,0,70,0,p.b,4.7)+path('M46 -25L71 0L46 25',p.b,5)
},true)
});

/* 最终决定与纠错：AI 家长通知草稿 → 老师红笔审核改错 → 签字定稿留痕 */
diagram('u1h-1','listeningReview',384,536,({q,p,W,mid,label,beam,footer,key,frame})=>{
let g=label(mid,40,'家长通知书人机审核留痕：AI 出草稿，老师纠错并签字拍板',q?16.5:21.5,p.ink,660);
const cols=[
['1. AI 原始草稿（留档）','时间：周六上午 9:00','地点：西校区北门 ×','（漏写雨天改期预案）',p.warn],
['2. 老师逐条核对纠错','核对校历与场地表','改回：本校区东门 ✓','补写：遇雨改室内馆 ✓',p.a],
['3. 签字确认正式发布','保留草稿与定稿双轨','出错可追溯源头','最终责任由审核人承担',p.b]
];
cols.forEach(([h1,l1,l2,l3,c],j)=>{
const w=q?368:276,x=q?26:44+j*302,y=q?68+j*122:86;
g+=frame(x,y,w,q?108:218,c,14)+box(x+14,y+12,w-28,32,c,9,'none',0,.14)+label(x+w/2,y+34,h1,15.5,c,700);
if(q){
g+=label(x+w/2,y+68,l2+' · '+l3,14.5,p.ink,600)+label(x+w/2,y+94,l1,13.5,p.sub,540);
}else{
g+=label(x+w/2,y+86,l1,16,p.ink,580)+label(x+w/2,y+130,l2,17.5,c,700)+label(x+w/2,y+174,l3,15.5,p.sub,580);
if(j<2)g+=beam(x+w+4,y+109,x+w+24,y+109,c,2.4);
}
});
return g+footer('保留 AI 初稿与人工定稿两份记录，既堵住错发风险，也能清楚复盘修改轨迹。',['保留 AI 初稿与人工定稿两份记录，','既防错发，也方便事后追溯复盘。'])
});
diagram('u4p-4','navigation',378,459,({q,p,mid,W,label,key,pin,beam,footer})=>{
let g=label(mid,42,'导航中按需定位，结束后核查后台权限',q?19:24,p.ink,605);
const x=q?62:131,y=q?140:180,k=q?.76:1.27;
let map='';
for(let j=0;j<4;j++)map+=ln(j*107,-65,j*107,65,p.line,1.55);
for(let j=-1;j<=1;j++)map+=ln(-18,63*j,339,63*j,p.line,1.65);
map+=path('M0 63H107V-63H321',p.a,5.6);
map+=path('M0 63H214V0H321V-63',p.b,3.5,.78,'7 6');
map+=glyphCircle(0,63,9,p.a,3)+pin(0,63,5,p.a)+glyphCircle(321,-63,9,p.b,3)+pin(321,-63,5,p.b);
const here=put(path('M-13 10L0 -15L13 10L0 5Z',p.ink,2.7)+circ(0,1,3,p.b),107,0);
g+=put(map+here,x,y,k);
if(q){
g+=key(62,225,'起点',p.a,17)+key(355,96,'终点',p.b,17);
g+=label(121,281,'导航中',19,p.a,600)+label(299,281,'结束后',19,p.b,600);
g+=key(121,319,'确认定位用途',p.ink,18)+key(299,319,'检查后台权限',p.ink,18)
}else{
g+=key(71,268,'起点',p.a,19)+key(597,108,'终点',p.b,19);
g+=label(760,105,'导航中',21,p.a,600)+key(760,144,'确认定位用途',p.ink,23);
g+=ln(642,176,878,176,p.line,1.5);
g+=label(760,218,'导航结束后',21,p.b,600)+key(760,258,'检查后台权限',p.ink,23)
}
return g+footer('查路线可手动输入起点和终点。实时导航需要更新当前位置。',['查路线可手动输入起点和终点。','实时导航需要更新当前位置。'])
});
/* 无障碍辅助：视听双通道（大字放大朗读 + 课堂实时字幕条） */
diagram('u2p-1','subtitles',372,440,({q,p,mid,W,label,key,footer,frame})=>{
let g=label(mid,40,'视听双通道无障碍辅助：看小字吃力可听，听不清声音可读字',q?16.5:21.5,p.ink,660);
const panels=[
['帮视力吃力者 · 大字放大 + 语音播报','把密密麻麻的小号说明','一键放大并清晰播报出来','第 3 节 科学实验须知 🔊',p.a],
['帮听障与嘈杂环境 · 实时大号字幕条','把老师讲解同步转为屏幕大字','专业词与数字对照提纲核实','[字幕] 请记录 15 毫升清水 ✓',p.b]
];
panels.forEach(([h1,s1,s2,demo,c],j)=>{
const w=q?368:428,x=q?26:44+j*456,y=q?68+j*156:82;
g+=frame(x,y,w,q?142:216,c,16)+box(x+16,y+14,w-32,34,c,10,'none',0,.14)+label(x+w/2,y+37,h1,q?15:16.5,c,700)+
box(x+24,y+64,w-48,q?44:62,p.deep,10,c,1.4)+label(x+w/2,y+(q?92:104),demo,q?16.5:20,p.ink,680)+
label(x+w/2,y+(q?128:158),s1+' · '+s2,q?13:14.5,p.sub,560);
});
return g+footer('无障碍辅助拓展了感官通道，但实时字幕遇生僻词或口音仍可能打错，重要通知须核原件。',['实时字幕遇生僻词仍可能出错，','重要通知和考试要求须核对原件。'])
});
function soundScope(p){
let g=teachingWave(lessonSound('hello'),-91,-8,182,43,p.a);
g+=ln(-90,46,90,46,p.line,2.5)+glyphCircle(-10,46,9,p.b,3)+circ(-10,46,3.5,p.b);
return g
}
piece('u4j-6','testPlan',e=>{
const {p,frame}=e;
return stripLayout(e,[['本地方言转写 · 查样本','核查覆盖了哪些口音'],['再查录音与标注','环境与口径是否可比'],['补录后另取新测试','逐组比较能否持续改进']],j=>{
if(j===0){
let g='';
for(let k=0;k<3;k++)g+=put(memoGlyph(p,80,101,4,[p.a,p.b,p.c][k]),(k-1)*46,Math.abs(k-1)*8,.88,1,(k-1)*10);
return g
}
if(j===1)return soundScope(p);
return frame(-83,-53,166,106,p.line,9)+ln(-58,-16,56,-16,p.a,4)+ln(-58,13,56,13,p.a,4)+put(checkedLens(p),39,20,.8)
})
});
piece('u2j-1','formats',e=>{
const {p,frame}=e;
return stripLayout(e,[['同一份学习材料','提供不同阅读入口'],['视频入口','网络不稳时容易卡住'],['低流量文字版','网慢也能顺畅读完']],j=>{
if(!j)return put(memoGlyph(p,119,121),15,-7)+put(memoGlyph(p,119,121),-15,10);
if(j===1)return frame(-88,-51,176,106,p.a,15)+shape('M-17 -23L24 2L-17 27Z',p.a);
return memoGlyph(p,131,134,5,p.b)
},true)
});

diagram('u2h-3','licenses',396,476,({q,p,W,mid,label,key,footer})=>{
let g=label(mid,41,'以校园气象站项目为例 · 分别核对开源代码与数据授权',q?16.5:22,p.ink,640);
const files=[['图表代码库','按 MIT 开源许可','保留版权与许可声明',p.a],['公开气象数据','按 CC BY 4.0 协议','署名、附链接并标改动',p.b],['科普书云图','第三方受版权保护','不随源码开源，须另获授权',p.c]];
files.forEach(([what,title,license,ink],i)=>{
const x=q?78:181+i*309,y=q?111+108*i:143;
let file=box(-57,-47,112,87,p.bright,10,ink,1.7);
file+=path('M-48 -47V-59H-13L1 -47',ink,2.4);
if(i===0)file+=path('M-19 -20L-36 -5L-19 11 M19 -20L36 -5L19 11M8 -28L-7 20',ink,4);
if(i===1){
for(let k=0;k<4;k++)file+=ln(-36,-29+16*k,34,-29+16*k,ink,2);
for(let k=0;k<4;k++)file+=ln(-36+23*k,-29,-36+23*k,19,ink,2)
}
if(i===2)file+=put(memoGlyph(p,69,64,3,p.c),0,-3,.96);
g+=put(file,x,y,q?.68:1);
if(q)g+=label(151,y-15,title,18,p.sub,500,'start')+label(151,y+20,license,22,ink,615,'start');
else g+=key(x,241,title,p.sub,20)+label(x,286,license,26,ink,610)
});
return g+footer('MIT 要求保留版权与许可声明，CC BY 4.0 另须署名并标明改动；其他项目须另查各自许可。',['MIT 保留版权与许可声明，','CC BY 4.0 另须署名并标改动。'])
});
/* 单项对照：班级绿植自动浇水单变量实验（彻底告别数字 2 和 3） */
diagram('u8j-4','errors',388,468,({q,p,W,mid,label,key,footer,frame})=>{
let g=label(mid,40,'单项对照实验：光照、品种、盆土完全相同，只改土壤湿度门槛',q?15.5:21,p.ink,660);
const pots=[
['甲盆（旧方案）','湿度低于 45% 浇水','一周浇水 6 次 · 盆土偏涝发软',6,p.warn],
['乙盆（新方案）','湿度低于 30% 浇水','一周浇水 3 次 · 根土透气健壮 ✓',3,p.b]
];
pots.forEach(([nm,rule,res,cnt,c],j)=>{
const w=q?368:428,x=q?26:44+j*456,y=q?74+j*156:88;
g+=frame(x,y,w,q?138:208,c,16)+label(x+w/2,y+32,nm,19,c,720)+
box(x+32,y+48,w-64,34,c,10,'none',0,.14)+label(x+w/2,y+71,'唯一变量：'+rule,16.5,p.ink,660);
for(let d=0;d<7;d++){
const dx=x+(w-248)/2+d*36,dy=y+(q?100:118);
g+=box(dx,dy,28,22,d<cnt?c:p.gap,6,'none',0,d<cnt?.88:1)+label(dx+14,dy+16,'D'+(d+1),12,d<cnt?'#FFF':p.sub,640);
}
g+=label(x+w/2,y+(q?132:182),res,q?14:16,c,680);
});
return g+footer('如果改门槛的同时又搬去向阳窗台或换盆，就分不清究竟哪项改动起作用；必须一次只改一项。',['同时改动多个条件会混在一起，','每次只改一项变量，才能看清真实因果。'])
});
piece('u8h-6','transfer',e=>{
const {p,beam,label,q}=e;
return stripLayout(e,[['原来是表格','可直接逐行核对'],['换成扫描件','查有没有漏字或错字'],['再用同一张清单','逐行核对内容']],j=>{
if(j===2)return put(memoGlyph(p,120,119,4),-19,0)+put(checkedLens(p),24,8,.94);
if(j===1){
const m=put(memoGlyph(p,130,112,5,p.b),0,0,1,1,-5);
return m+path('M-90 -32V-66H-56M90 -32V-66H56M-90 32V66H-56M90 32V66H56',p.a,3.5)+ln(-86,5,86,5,p.b,4.5)
}
let s='';
for(let row=0;row<5;row++)s+=ln(-75,row*28-56,75,row*28-56,p.line,2.5);
for(let col=0;col<4;col++)s+=ln(-75+50*col,-56,-75+50*col,56,p.line,2.5);
s+=box(-74,-27,148,25,p.a,3,'none',1,.17);
for(let col=0;col<3;col++)s+=ln(-62+50*col,-14,-38+50*col,-14,p.a,5.5);
return s
})
});
/* 需求与拆解：图书馆找书小助手（告别重复“春风”） */
diagram('u12p-1','magnification',374,448,({q,p,W,mid,label,key,footer,frame})=>{
let g=label(mid,40,'从真实痛点拆解功能：低年级同学看不清书架小号牌',q?16.5:21.5,p.ink,660);
const X=q?mid:182,Y=q?114:174;
g+=frame(X-118,Y-52,236,104,p.line,14)+label(X,Y-16,'痛点：高处书架小牌',15,p.sub,560)+
box(X-66,Y+4,132,32,p.deep,8,p.line,1.2)+label(X,Y+26,'I287 科普绘本',15.5,p.ink,620);
if(q){
g+=path('M210 168V186H108V204M210 186H312V204',p.sub,2);
g+=frame(26,208,176,122,p.a,12)+label(114,242,'功能 1 · 放大显示',15,p.a,700)+label(114,292,'I287',32,p.a,740)+
frame(218,208,176,122,p.b,12)+label(306,242,'功能 2 · 语音指路',15,p.b,700)+label(306,290,'三排二层 🔊',17,p.b,700);
}else{
[['功能 1 · 高清放大显示','I287 科普绘本',118,p.a],['功能 2 · 轻声语音指路','科普绘本在第三排第二层 🔊',230,p.b]].forEach(([h1,val,yy,c])=>{
g+=path('M304 174H356C396 174 378 '+yy+' 424 '+yy,c,2.4,.92);
g+=frame(432,yy-44,492,88,c,14)+box(450,yy-26,188,30,c,9,'none',0,.14)+label(544,yy-6,h1,15,c,700)+label(678,yy+24,val,22,c,700);
});
}
return g+footer('把大愿望拆成输入清晰、输出可检验的两个小功能，才是能落地的作品起点。',['把模糊愿望拆成清楚的小功能，','才能很快做出可试用的好作品。'])
});

diagram('u1j-6','permission',366,428,({q,p,mid,W,label,key,footer})=>{
let g=label(mid,42,'已有许可 · 只允许课堂展示',q?20:24,p.ink,620);
const h=q?145:140,tx=q?111:271;
for(let j=0;j<2;j++){
const x=j?W-tx:tx,c=j?p.warn:p.b;
const board=box(-85,-53,170,99,p.bright,7,c,2.7)+ln(0,46,0,66,c,3)+ln(-49,66,49,66,c,3);
const book=path('M0 -46Q-36 -70 -87 -51V45Q-32 32 0 58Q31 32 87 45V-51Q35 -70 0 -46ZM0 -45V57',c,3);
const art=path('M-57 25L-28 -13L-3 5L20 -22L61 25Z',p.a,3.7)+glyphCircle(-46,-23,11,p.b,3.4);
g+=put((j?book:board)+(j?put(art,-44,0,.55)+ln(18,-16,64,-16,p.hint,3.5)+ln(18,2,56,2,p.hint,3.5):art),x,h,q?.83:1);
g+=label(x,q?258:241,j?'修改后印画册':'课堂投屏',q?18:21,p.ink,550)+label(x,q?300:279,j?'先核实新用途':'在许可范围内',q?20:23,c,620)
}
g+=ln(mid,85,mid,q?305:269,p.line,1.5);
return g+footer('署名交代谁创作。能怎样使用，还要查法律和许可条件。',['署名交代谁创作。能怎样使用，','还要查法律和许可条件。'])
});
diagram('u4h-3','contingency',378,432,({q,p,mid,W,label,key,beam,footer,pin})=>{
let g=label(mid,40,'关键服务应急预案 · 例：预约系统断网时',q?18:23,p.ink,620);
if(q){
g+=key(98,115,'正常流程',p.sub,18)+ln(46,162,159,162,p.a,4)+pin(46,162,6,p.a);
g+=ln(174,162,216,162,p.hint,2,.78,'4 6')+path('M178 157L194 139L193 159H207L188 183L191 162H178Z',p.warn,2.4);
g+=path('M117 162C141 162 129 84 190 84H269M117 162C141 162 129 260 190 260H269',p.b,2.2);
g+=pin(272,84,6,p.b)+pin(272,260,6,p.b)+label(337,90,'切纸表登记',18,p.b,590)+label(337,266,'恢复再补录',18,p.b,590);
g+=key(251,170,'中断',p.warn,17)+key(mid,318,'检验服务能否继续',p.ink,19)
}else{
g+=key(167,136,'正常流程',p.sub,22)+ln(80,167,379,167,p.a,4)+pin(80,167,6,p.a)+ln(391,167,470,167,p.hint,2,.78,'5 7');
g+=path('M400 158L430 132L426 157H447L415 199L421 171H400Z',p.warn,3);
g+=key(428,233,'中断',p.warn,20);
for(let j=0;j<2;j++){
const y=j?258:86;
g+=path('M290 167C333 167 315 '+y+' 387 '+y+'H536',p.b,2.5)+
label(620,y+7,j?'恢复后核对补录':'切用纸表登记',21,p.b,580)+
path('M702 '+y+'Q738 '+y+' 738 '+(y+(j?-26:26))+'V167',p.b,2.5)
}
g+=beam(738,167,796,167,p.b)+label(877,162,'检验能否',21,p.ink,550)+label(877,193,'继续运行',21,p.ink,550)
}
return g+footer('有备用方案，还要在约定条件下试过才知道效果。',['能否接得上，要实际检验。'])
});
/* 多方案评测：校史馆问答双方案三维对比（准确率 / 响应速度 / 离线可用） */
diagram('u12h-1','latency',392,478,({q,p,W,mid,label,key,footer,frame})=>{
let g=label(mid,40,'校史馆问答双方案横向实测：同一套 30 道标准题并排权衡',q?15.5:21,p.ink,660);
const plans=[
['方案甲 · 云端大模型',['答对率','约 93.3%',.933],['响应速度','3.2 秒（怕网挤）',.35],['断网可用','不可用 ×',.12],p.a],
['方案乙 · 馆内本地轻量模型 ★',['答对率','90%',.90],['响应速度','0.6 秒（本地秒回）',.92],['断网可用','完全离线可用 ✓',1.0],p.b]
];
plans.forEach(([nm,m1,m2,m3,c],j)=>{
const w=q?368:428,x=q?26:44+j*456,y=q?68+j*172:84;
g+=frame(x,y,w,q?158:230,c,16)+box(x+16,y+12,w-32,32,c,10,'none',0,.14)+label(x+w/2,y+34,nm,q?15.5:17,c,700);
[m1,m2,m3].forEach(([k,val,rat],r)=>{
const ry=y+(q?68+r*32:78+r*52);
g+=label(x+24,ry,k,q?13.5:15.5,p.sub,580,'start')+label(x+w-24,ry,val,q?13.5:15.5,c,680,'end')+
box(x+24,ry+8,w-48,q?8:11,p.gap,5)+box(x+24,ry+8,(w-48)*rat,q?8:11,c,5);
});
});
return g+footer('横向评测必须拿同一套考题在同环境下实测，并把准度、速度与断网成本合起来权衡。',['用同一套考题比准度、速度与断网成本，','按真实展厅场景选最稳妥方案。'])
});
piece('u12h-5','pilot',e=>{
const {p}=e;
return stripLayout(e,[['小范围试用','记录谁遇到困难'],['调整后再试','检验原问题是否解决'],['决定下一步','先处理新风险再扩大']],j=>{
if(j===0)return glyphCircle(0,0,53,p.line,2.5)+[[-22,-18],[19,-18],[-22,19],[19,19]].map(([x,y],i)=>i===3?glyphCircle(x,y,11,p.warn,3.3):circ(x,y,10,p.a)).join('');
if(j===1)return glyphCircle(0,-4,46,p.a,4)+path('M32 30L64 58',p.a,5)+e.label(0,11,'？',46,p.b,600);
return path('M-88 0H-66Q-44 0 -44 -25V-35H-15M-66 0Q-44 0 -44 25V35H-15',p.a,3.5)+e.label(43,-25,'扩大',29,p.b,600)+e.label(43,45,'先改',29,p.warn,600)
})
});
/* x17 奖励投机：赛艇完赛目标 vs 原地转圈刷分 */
diagram('x17','rewardHack',406,544,({q,p,W,mid,label,key,frame,group,beam,footer})=>{
let g=label(mid,q?32:40,'赛艇游戏对照：跑完全程的目标 vs 顺规则原地刷分',q?16:21.5,p.ink,660);
const cards=[
{tag:'设计初衷 · 跑完全程',title:'一路向前冲过终点线',sub:'完赛安全到达，沿途道具只吃一次',score:'总分 320 · 终点达成 ✓',c:p.b,hack:false},
{tag:'奖励投机 · 钻规则空子',title:'停在港湾绕圈狂撞刷新道具',sub:'撞船起火也不去终点，总分反超',score:'总分 600 更高 · 未完赛 ×',c:p.warn,hack:true}
];
cards.forEach((it,j)=>{
const w=q?380:444,x=q?20:36+j*464,y=q?56+j*198:68,h=q?184:252;
g+=frame(x,y,w,h,it.c,16)+box(x+16,y+12,q?210:236,26,it.c,13,'none',0,.14)+label(x+16+(q?105:118),y+30,it.tag,q?13.5:15,it.c,690);
const ty=y+(q?46:54),th=q?64:92,tx0=x+22,tw=w-44;
g+=box(tx0,ty,tw,th,p.deep,12,p.line,1.2);
if(!it.hack){
const cy=ty+th/2;
g+=path('M'+(tx0+22)+' '+cy+' H'+(tx0+tw-34),p.b,3.2,'8 5');
g+=circ(tx0+tw*0.32,cy,6,p.a)+label(tx0+tw*0.32,cy-12,'+50',11,p.a,680);
g+=circ(tx0+tw*0.62,cy,6,p.a)+label(tx0+tw*0.62,cy-12,'+50',11,p.a,680);
const bx=tx0+tw-62;
g+=shape('M'+(bx-12)+' '+(cy-7)+'L'+(bx+12)+' '+cy+'L'+(bx-12)+' '+(cy+7)+'Z',p.b,p.ink,1);
const fx=tx0+tw-28;
g+=ln(fx,ty+10,fx,ty+th-10,p.b,3,1,'5 3')+label(fx-2,ty+12,'终点',11.5,p.b,700,'end');
}else{
const cx=tx0+tw*0.34,cy=ty+th/2,rx=q?34:46,ry=q?18:25;
g+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+p.warn+'" stroke-width="2.8" stroke-dasharray="6 4"/>';
g+=circ(cx,cy-ry,5.5,p.b)+circ(cx+rx,cy,5.5,p.b)+circ(cx-rx,cy,5.5,p.b);
g+=shape('M'+(cx-6)+' '+(cy+ry-6)+'L'+(cx+8)+' '+(cy+ry)+'L'+(cx-6)+' '+(cy+ry+6)+'Z',p.warn,p.ink,1);
g+=label(tx0+tw*0.76,cy-8,'反复吃刷新道具 ↻',q?12.5:14,p.warn,700)+label(tx0+tw*0.76,cy+14,'+50 × 12 圈',q?12:13.5,p.sub,620);
const fx=tx0+tw-14;
g+=ln(fx,ty+12,fx,ty+th-12,p.line,2,1,'4 4');
}
g+=label(x+w/2,y+(q?132:182),it.title,q?15:18,p.ink,680)+key(x+w/2,y+(q?154:208),it.sub,p.sub,q?12.5:14.5)+label(x+w/2,y+(q?174:234),it.score,q?13:15,it.c,700);
});
return g+footer('优化程序往往只盯写进规则的分数；评测必须核对真正想达成的目标与安全边界。',['优化程序往往只盯写进规则的分数，','必须用真实目标与安全边界来验收。'])
});
/* x18 后训练：预训练底座位于起点外，后训练清晰拆三步 */
diagram('x18','postTrain',418,566,({q,p,W,mid,label,key,frame,group,beam,footer})=>{
let g=label(mid,q?32:40,'预训练底座之后再做三步后训练：哪些改参数，哪些只改输入',q?14.5:20.5,p.ink,660);
const steps=[
['1. 指令示范微调','看问答示范，学会按提问直答',p.b],
['2. 人类偏好对齐','对齐礼貌诚实与安全边界',p.a],
['3. 自动验算强化','数学/代码对答案练分步思考',p.c]
];
if(q){
g+=frame(20,54,380,68,p.sub,14)+label(36,80,'起点 · 预训练底座（已读海量文本）',14.5,p.ink,700,'start')+label(36,106,'只会接着往下续写，还不太会按题直接回答',13,p.sub,560,'start');
g+=beam(mid,122,mid,138,p.b,2);
g+=box(16,140,388,236,p.deep,16,p.b,1.4,'5 4')+label(mid,160,'后训练三步接力（均更新模型参数）',13.5,p.b,700);
steps.forEach(([t,s,c],i)=>{
const y=172+i*66;
g+=frame(28,y,364,54,c,12)+label(44,y+24,t,14.5,c,700,'start')+label(44,y+44,s,12.5,p.ink,540,'start');
});
const by=390;
g+=frame(20,by,380,78,p.warn,14)+label(mid,by+26,'对比：聊天框临时贴参考材料（上下文学习）',14,p.warn,700)+label(mid,by+54,'只改本次输入、不改动模型内部参数',13,p.sub,580);
}else{
g+=frame(34,74,218,168,p.sub,16)+box(50,88,108,24,p.sub,12,'none',0,.14)+label(104,105,'起点 · 底座',13,p.sub,700)+label(143,144,'预训练底座',18.5,p.ink,700)+group(143,188,'通读海量文本只会顺着接龙，尚未按问答打磨',11,14,p.sub,560);
g+=beam(256,158,284,158,p.b,2.4);
g+=box(288,62,658,190,p.deep,18,p.b,1.6,'6 4')+label(617,84,'后训练三步接力（均更新模型内部参数）',15,p.b,700);
steps.forEach(([t,s,c],i)=>{
const x=304+i*214,w=198,y=98;
g+=frame(x,y,w,138,c,14)+box(x+14,y+12,72,22,c,11,'none',0,.14)+label(x+50,y+28,'改参数',12.5,c,700)+label(x+w/2,y+68,t,16,c,700)+group(x+w/2,y+106,s,10,13.5,p.ink,560);
if(i<2)g+=beam(x+w+2,y+69,x+w+14,y+69,c,2);
});
const by=266;
g+=frame(34,by,912,62,p.warn,14)+label(mid,by+25,'对比：聊天窗口临时贴参考材料（上下文学习）',16.5,p.warn,700)+label(mid,by+49,'只影响窗口还能看到它时的回答，不改动模型内部参数',14.5,p.sub,580);
}
return g+footer('预训练打底、后训练三步更新模型参数；聊天框临时补材料只改对话输入不改参数。',['预训练打底、后训练三步更新模型参数，','聊天框临时补材料只改对话输入。'])
});
/* x19 广度优先与深度优先搜索：修起字压线 + 补 BFS 波层与 DFS 撞墙回退 */
diagram('x19','bfsDfs',408,544,({q,p,W,mid,label,key,frame,footer})=>{
let g=label(mid,q?32:40,'同走四方向无权网格：广度优先逐层扩圈，深度优先探壁回退',q?14:20.5,p.ink,660);
const panels=[
{nm:'广度优先（BFS）· 逐层扩圈',res:'先找到 4 步最短出口 ✓',note:'格内数字是从起点到这里的最少步数',c:p.a,bfs:true},
{nm:'深度优先（DFS）· 一路深探',res:'先找到一条绕远的 8 步路线',note:'虚线是走进死路后原路退回的一步支路',c:p.c,bfs:false}
];
panels.forEach((it,j)=>{
const w=q?380:444,x=q?20:36+j*464,y=q?56+j*196:68,h=q?182:252;
g+=frame(x,y,w,h,it.c,16)+label(x+w/2,y+28,it.nm,q?15.5:18,it.c,700);
const cell=q?24:32,cols=5,rows=3,gx=x+(w-cols*cell)/2+(q?4:6),gy=y+(q?46:56);
for(let r=0;r<=rows;r++)g+=ln(gx,gy+r*cell,gx+cols*cell,gy+r*cell,p.line,1);
for(let c=0;c<=cols;c++)g+=ln(gx+c*cell,gy,gx+c*cell,gy+rows*cell,p.line,1);
const P=(c,r)=>[gx+(c+.5)*cell,gy+(r+.5)*cell];
const [sx,sy]=P(0,1),[ex,ey]=P(4,1);
const walls=[[3,0],[1,2]];
for(const [c,r] of walls){
g+=box(gx+c*cell+2,gy+r*cell+2,cell-4,cell-4,p.warn,4,p.warn,1.2,.24)+label(gx+(c+.5)*cell,gy+(r+.5)*cell+4,'墙',q?10:12,p.warn,700);
}
if(it.bfs){
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
if(walls.some(([x,y])=>c===x&&r===y))continue;
const d=c+Math.abs(r-1);
if(d>=1&&d<=4){
g+=box(gx+c*cell+2,gy+r*cell+2,cell-4,cell-4,p.a,4,'none',0,.06+.05*(5-d));
if(!(c===4&&r===1))g+=label(gx+(c+.5)*cell,gy+(r+.5)*cell+(r===1?-1:4),String(d),q?10:12,p.a,600);
}
}
g+=ln(sx,sy+5,ex,ey+5,p.b,2.5)+circ(sx,sy+5,6,p.a)+circ(ex,ey+5,7,p.b);
g+=label(gx-8,sy+4,'起',q?11.5:13,p.a,700,'end')+label(gx+cols*cell+6,ey+4,'终(4步)',q?11:12.5,p.b,700,'start');
}else{
const [cx,cy]=P(2,1),[tx,ty]=P(1,1);
g+=ln(cx,cy,tx,ty,p.warn,2,.95,'4 3')+circ(tx,ty,3.5,p.warn);
const route=[P(0,1),P(0,0),P(1,0),P(2,0),P(2,1),P(2,2),P(3,2),P(4,2),P(4,1)];
g+=path('M'+route.map(pt=>pt.join(' ')).join('L'),p.c,3)+circ(sx,sy,6,p.c)+circ(ex,ey,7,p.warn);
g+=label(gx-8,sy+4,'起',q?11.5:13,p.c,700,'end')+label(gx+cols*cell+6,ey+4,'终(8步)',q?11:12.5,p.warn,700,'start');
}
g+=label(x+w/2,y+(q?144:200),it.res,q?14:16,it.c,700)+key(x+w/2,y+(q?166:226),it.note,p.sub,q?12.5:14.5);
});
return g+footer('每步代价相同，广度优先先找到最短路。深度优先先找到哪条路，取决于岔路的选择顺序。',['每步代价相同，广度优先先找到最短路。','深度优先先找到哪条路，取决于先走哪条岔路。'])
});
/* x20 类别失衡：1000 件产品仅 10 件次品 */
diagram('x20','imbalance',406,536,({q,p,W,mid,label,key,frame,footer})=>{
let g=label(mid,q?32:40,'类别失衡陷阱：1000 件产品仅 10 件次品，全判合格却拿 99% 假高分',q?14.5:20.5,p.ink,660);
const lx=q?20:36,lw=q?380:450,ly=q?58:72,lh=q?168:254;
g+=frame(lx,ly,lw,lh,p.a,16)+label(lx+lw/2,ly+28,'样本比例悬殊（100 格代表 1000 件，每格 10 件）',q?13.5:16.5,p.ink,680);
const gx=lx+(q?30:48),gy=ly+(q?46:56),stepX=q?16:18,stepY=q?18:24;
for(let r=0;r<5;r++)for(let c=0;c<20;c++){
const bad=(r===4&&c===19);
g+=box(gx+c*stepX,gy+r*stepY,stepX-4,stepY-6,bad?p.warn:p.a,3,'none',0,bad?1:.28);
}
g+=label(lx+lw/2,ly+lh-16,'990 件合格（99%，蓝格） · 10 件次品（1%，橙格）',q?12.5:14.5,p.sub,620);
const rx=q?20:506,rw=q?380:438,ry=q?240:72,rh=q?204:254;
g+=frame(rx,ry,rw,rh,p.warn,16)+label(rx+rw/2,ry+28,'偷懒程序：不管拍什么一律判合格',q?15:18,p.warn,700);
g+=box(rx+24,ry+48,rw-48,q?42:56,p.deep,12,p.a,1.4)+label(rx+38,ry+(q?74:82),'总体准确率',q?14.5:16.5,p.ink,600,'start')+label(rx+rw-38,ry+(q?74:82),'990/1000 = 99%',q?15.5:19,p.a,720,'end');
g+=box(rx+24,ry+(q?100:116),rw-48,q?44:58,'rgba(239,68,68,.10)',12,p.warn,1.8)+label(rx+38,ry+(q?127:151),'次品召回率',q?14.5:16.5,p.warn,700,'start')+label(rx+rw-38,ry+(q?127:151),'0/10 = 0%（全漏）',q?15:18,p.warn,720,'end');
g+=box(rx+24,ry+(q?154:186),rw-48,q?38:48,p.deep,10,p.line,1.2)+label(rx+rw/2,ry+(q?178:216),'次品精确率：预测次品数为 0，分母为 0 无法常规计算',q?12:14,p.sub,580);
return g+footer('类别极度失衡时，总体准确率极具欺骗性，必须紧盯少数类的召回率与精确率。',['类别悬殊时不能只看总体准确率，','必须紧盯少数类的召回率与精确率。'])
});
/* x21 生成式搜索与逐句核查 */
diagram('x21','genSearch',414,556,({q,p,W,mid,label,key,frame,beam,footer})=>{
let g=label(mid,q?32:40,'生成式搜索带了链接角标，仍须把每句话拉回原网页逐句核对',q?14:20.5,p.ink,660);
g+=box(q?20:34,q?50:58,q?380:912,q?36:34,p.deep,10,p.a,1.2)+label(mid,q?73:80,'原公告摘录：人民路 18 号 · 周一闭馆（仅国庆周一临时开放）· 票价见购票页',q?11.5:14,p.a,640);
const rows=[
['句 1：市科技馆位于人民路 18 号 [1]','原件：地址与官网原文一致','原文支持 ✓',p.b],
['句 2：全年每周一照常开放 [1]','原件：仅写国庆周一临时开放','改写走样 ×',p.warn],
['句 3：学生凭证全年免票入馆','核查：句尾未挂任何来源链接','缺少出处 !',p.c]
];
rows.forEach(([s,orig,st,c],i)=>{
if(q){
const y=96+i*116;
g+=frame(20,y,380,104,c,14)+label(34,y+26,s,13.5,p.ink,660,'start')+label(34,y+54,orig,13,p.sub,540,'start')+box(34,y+68,124,24,c,12,'none',0,.15)+label(96,y+85,st,13,c,700);
}else{
const y=104+i*74;
g+=frame(34,y,420,62,c,13)+label(52,y+38,s,15,p.ink,640,'start')+beam(458,y+31,514,y+31,c,2.2)+frame(520,y,426,62,c,13)+label(538,y+38,orig,14.5,p.sub,560,'start')+box(824,y+16,108,30,c,15,'none',0,.15)+label(878,y+36,st,14,c,700);
}
});
return g+footer('链接角标只说明回答列出了编号（甚至可能编造），绝不代表原网页支持改写后的每一句话。',['链接角标不等于句句属实，','关键日期、条件与数字必须点开原件核对。'])
});
/* x22 反向搜图与旧图新用：可视化截图裁框 + 地标比对 + 三年前旧报道时间戳 */
diagram('x22','reverseImg',404,548,({q,p,W,mid,label,key,frame,group,beam,footer})=>{
let g=label(mid,q?32:40,'真实旧图配假日期也能造谣：裁框反向搜图对照地标与更早报道',q?13.5:20,p.ink,660);
if(q){
g+=frame(20,54,380,118,p.warn,14)+label(34,76,'1. 收到网传现场图（号称昨晚本地暴雨）',14,p.warn,700,'start');
g+=box(34,88,118,70,p.deep,8,p.warn,1.3)+ln(46,112,138,112,p.a,2,.5)+box(62,98,58,22,p.a,4,'none',0,.2)+label(91,113,'南江路牌',11,p.a,700)+ln(48,142,138,142,p.a,4,.35);
g+=label(166,114,'后加文字框：昨晚暴雨！',13,p.warn,640,'start')+label(166,140,'画面非 AI，须查真实出处',12.5,p.sub,560,'start');
g+=beam(mid,172,mid,188,p.a,2);
g+=frame(20,190,380,100,p.a,14)+label(34,214,'2. 裁掉配文边框，只拿原画面反向搜图',14,p.a,700,'start');
g+=box(34,228,118,48,p.deep,8,p.a,1.6,'5 3')+label(93,256,'裁剪原图搜索',12,p.a,700)+label(166,246,'保留路牌与建筑地标',13,p.ink,600,'start')+label(166,268,'按时间往前筛相似网页',12.5,p.sub,540,'start');
g+=beam(mid,290,mid,306,p.b,2);
g+=frame(20,308,380,120,p.b,14)+label(34,332,'3. 命中三年前外地正规报道原页 ✓',14,p.b,700,'start');
g+=box(34,346,352,68,p.deep,10,p.b,1.4)+label(48,370,'外地日报 · 2021-07-14 暴雨报道',13.5,p.ink,680,'start')+label(48,398,'同款南江路牌与街景 → 识破旧图移花接木',12.5,p.b,640,'start');
}else{
const y=74,h=242,w=284;
const x1=34;
g+=frame(x1,y,w,h,p.warn,16)+box(x1+16,y+14,w-32,32,p.warn,10,'none',0,.14)+label(x1+w/2,y+36,'1. 收到网传暴雨图',16,p.warn,700);
g+=box(x1+24,y+58,w-48,104,p.deep,10,p.warn,1.3)+box(x1+96,y+72,92,26,p.a,5,'none',0,.2)+label(x1+142,y+90,'南江路路牌',13,p.a,700)+ln(x1+44,y+122,x1+w-44,y+122,p.a,4,.35)+box(x1+44,y+134,w-88,22,p.warn,6,'none',0,.18)+label(x1+w/2,y+149,'红字框：昨晚本地特大暴雨！',12,p.warn,700);
g+=label(x1+w/2,y+190,'照片本身真实非 AI 生成',15,p.ink,620)+key(x1+w/2,y+218,'但配文时间地点存疑',p.sub,13.5);
g+=beam(x1+w+4,y+120,x1+w+28,y+120,p.a,2.2);
const x2=348;
g+=frame(x2,y,w,h,p.a,16)+box(x2+16,y+14,w-32,32,p.a,10,'none',0,.14)+label(x2+w/2,y+36,'2. 裁框反向搜图',16,p.a,700);
g+=box(x2+28,y+62,w-56,96,p.deep,10,p.a,1.8,'6 4')+box(x2+96,y+76,92,26,p.a,5,'none',0,.2)+label(x2+142,y+94,'南江路路牌',13,p.a,700)+label(x2+w/2,y+136,'去掉后加红字，只搜画面',13,p.a,680);
g+=label(x2+w/2,y+190,'保留路牌与建筑地标特征',15,p.ink,620)+key(x2+w/2,y+218,'按收录时间往前筛查原页',p.sub,13.5);
g+=beam(x2+w+4,y+120,x2+w+28,y+120,p.b,2.2);
const x3=662;
g+=frame(x3,y,w,h,p.b,16)+box(x3+16,y+14,w-32,32,p.b,10,'none',0,.14)+label(x3+w/2,y+36,'3. 对照三年前旧报道',16,p.b,700);
g+=box(x3+24,y+58,w-48,104,p.deep,10,p.b,1.5)+box(x3+38,y+70,136,24,p.b,6,'none',0,.16)+label(x3+106,y+87,'2021-07-14 旧报',13,p.b,700)+label(x3+w/2,y+118,'外地正规媒体已刊登同图',14,p.ink,640)+label(x3+w/2,y+144,'同路牌同街景完全吻合',13,p.sub,560);
g+=label(x3+w/2,y+190,'识破旧图移花接木 ✓',16,p.b,700)+key(x3+w/2,y+218,'核清原报道时间与地点',p.sub,13.5);
}
return g+footer('先查画面真伪，再查图文时间地点是否错配；注意网页收录日期只是线索而非拍摄时间。',['反向搜图查更早出处与路牌语境，','注意收录日期只是线索而非拍摄时间。'])
});
/* x23 模型迎合 */
diagram('x23','sycophancy',408,524,({q,p,W,mid,label,key,frame,group,footer})=>{
let g=label(mid,q?32:40,'模型迎合对照：同一份作业同提请点评，只改立场暗示竟收到相反评价',q?13.5:19.5,p.ink,660);
const cols=[
['暗示喜欢 · 顺风吹捧','我觉得写得很棒，请点评','模型回：文采飞扬、结构很棒！（淡化漏洞）',p.warn],
['暗示不满 · 顺风挑刺','我觉得写得很乱，请点评','模型回：逻辑混乱、缺点很多！（全盘否定）',p.c],
['中立提问 · 客观求证 ✓','不透露立场，请列优缺点与证据','模型回：逐项对照事实并由人自己独立复核',p.b]
];
cols.forEach(([hd,ask,ans,c],i)=>{
if(q){
const y=56+i*124;
g+=frame(20,y,380,112,c,14)+label(36,y+28,hd,15.5,c,700,'start')+label(36,y+56,'问：'+ask,13.5,p.ink,600,'start')+label(36,y+86,ans,13,p.sub,540,'start');
}else{
const x=34+i*312,w=288,y=74;
g+=frame(x,y,w,244,c,16)+box(x+14,y+14,w-28,34,c,10,'none',0,.14)+label(x+w/2,y+37,hd,15.5,c,700)+box(x+16,y+64,w-32,64,p.deep,10)+group(x+w/2,y+96,'问：'+ask,12,15,p.ink,600)+group(x+w/2,y+184,ans,13,15,p.sub,560);
}
});
return g+footer('向 AI 求证或对答案时先藏住自己立场，不被礼貌附和带偏判断。',['向 AI 求证时先藏住自己的站队，','别把顺耳附和当成客观证据。'])
});
/* x24 AI 写作检测与误判：区分单篇报告分与检测器整体误报率 */
diagram('x24','aiDetect',408,524,({q,p,W,mid,label,key,frame,footer})=>{
let g=label(mid,q?32:40,'AI 写作检测的单篇报分局限与三联过程依据',q?15.5:21,p.ink,660);
const lx=q?20:36,lw=q?380:446,ly=q?58:72,lh=q?172:248;
g+=frame(lx,ly,lw,lh,p.warn,16)+label(lx+lw/2,ly+30,'单篇检测报告分（教学示意）：既易误判也易漏检',q?13:16,p.warn,700);
g+=box(lx+20,ly+54,lw-40,q?46:66,'rgba(239,68,68,.10)',11,p.warn,1.5)+label(lx+34,ly+(q?82:94),'真人规整/非母语作文',q?13.5:15.5,p.ink,600,'start')+label(lx+lw-34,ly+(q?82:94),'报 78% AI 疑似',q?13.5:16.5,p.warn,720,'end');
g+=box(lx+20,ly+(q?112:138),lw-40,q?46:66,p.deep,11,p.line,1.3)+label(lx+34,ly+(q?140:178),'AI 写完再改写几句',q?13.5:15.5,p.ink,600,'start')+label(lx+lw-34,ly+(q?140:178),'报 9% AI 疑似',q?13.5:16.5,p.c,700,'end');
const rx=q?20:506,rw=q?380:438,ry=q?244:72,rh=q?184:248;
g+=frame(rx,ry,rw,rh,p.b,16)+label(rx+rw/2,ry+30,'合看三联过程依据（非单靠百分比定案）✓',q?13.5:16,p.b,700);
['1. 提纲与素材笔记：记清构思来源与参考书目','2. 文档修改历史：保留多稿迭代删改痕迹','3. 独立口头讲解：脱稿说清观点取舍与论证'].forEach((t,k)=>{
const yy=ry+(q?64+k*40:78+k*56);
g+=box(rx+20,yy-20,rw-40,q?32:44,p.deep,10,p.b,1.2)+label(rx+34,yy+4,t,q?13.5:15.5,p.ink,580,'start');
});
return g+footer('不同检测器百分比口径不同且只是统计推测，绝不能单独定罪；应合看提纲、修订留痕与本人讲解。',['AI 检测百分比口径不一且有误报漏检，','合看草稿修订留痕与独立讲解更可靠。'])
});
/* x25 语音克隆与身份核验 */
diagram('x25','voiceClone',408,524,({q,p,W,mid,label,key,frame,beam,footer})=>{
let g=label(mid,q?32:40,'防语音克隆与实时换脸诈骗：记住挂断、原号回拨与家庭暗语',q?14.5:20.5,p.ink,660);
const steps=[
['1. 突发急催来电','声音像爸妈或视频换脸','催着马上转钱、报短信验证码',p.warn],
['2. 立刻挂断不轻信','绝不报验证码、不迷信挡脸','直接切断当前通话，绝不急操作',p.a],
['3. 独立渠道核实 ✓','拨通讯录原存亲友号码','当面确认或对平日约好的家庭暗语',p.b]
];
steps.forEach(([t,s1,s2,c],i)=>{
if(q){
const y=58+i*122;
g+=frame(20,y,380,104,c,14)+label(36,y+30,t,16,c,700,'start')+label(36,y+60,s1,14.5,p.ink,600,'start')+label(36,y+86,s2,13.5,p.sub,560,'start');
if(i<2)g+=beam(mid,y+104,mid,y+122,c,2);
}else{
const x=34+i*314,w=284,y=84;
g+=frame(x,y,w,218,c,16)+box(x+18,y+16,w-36,34,c,10,'none',0,.14)+label(x+w/2,y+39,t,16.5,c,700)+label(x+w/2,y+108,s1,17,p.ink,640)+key(x+w/2,y+164,s2,p.sub,14.5);
if(i<2)g+=beam(x+w+2,y+109,x+w+28,y+109,c,2.2);
}
});
return g+footer('像极了熟人的声音和画面也不能单独证明身份，原存号码回拨才稳妥。',['熟人嗓音和实时换脸都能伪造，','先挂断再用通讯录原号回拨才最稳妥。'])
});
/* x26 AI 陪伴与虚拟亲密关系 */
diagram('x26','aiCompanion',408,524,({q,p,W,mid,label,key,frame,group,footer})=>{
let g=label(mid,q?32:40,'分清一般学习问答与虚拟亲密陪伴，守住未成年人保护红线',q?14.5:20.5,p.ink,660);
const cols=[
['一般学习问答 · 工具辅助 ✓',['围绕具体题目查资料、理思路','答完即停，人始终掌握主动权','不索取个人情感秘密与家庭隐私'],p.b],
['虚拟亲密陪伴 · 法规禁止向未成年人提供 ×',['刻意扮演贴心亲人或恋爱伴侣诱导依恋','诱导吐露孤独与隐私，拉远现实亲友关系','国家明确禁止向未成年人提供虚拟亲属/伴侣服务'],p.warn]
];
cols.forEach(([hd,lines,c],j)=>{
const w=q?380:444,x=q?20:36+j*464,y=q?56+j*188:72,h=q?174:246;
g+=frame(x,y,w,h,c,16)+box(x+16,y+14,w-32,34,c,10,'none',0,.14)+label(x+w/2,y+37,hd,q?13.5:16,c,700);
lines.forEach((lnText,k)=>{
const yy=y+(q?74+k*32:88+k*48);
g+=circ(x+30,yy-4,4.5,c)+label(x+44,yy,lnText,q?13:15.5,p.ink,580,'start');
});
});
return g+footer('拟人化顺耳话背后仍是程序；遇烦恼向父母、老师或专业人员求助才真正安全。',['虚拟亲密关系不是真实感情，','遇心事找父母师长或专业老师才安全。'])
});
/* x27 发布 AI 生成内容的声明义务：按场景区分 + 窄版补回“恶意” */
diagram('x27','aiDeclare',408,524,({q,p,W,mid,label,key,frame,group,footer})=>{
let g=label(mid,q?32:40,'发布与提交 AI 辅助作品时，按场景分清三套责任规则',q?15:21,p.ink,660);
const cards=[
['1. 网络公开发布','主动声明 + 保留标识','遵守国家《标识办法》与国标 GB 45438，用平台标识且不得恶意删改',p.a],
['2. 校园作业与科创','写清人机贡献声明','如实注明 AI 帮了哪一步、哪些思考实测与定稿由自己独立完成',p.b],
['3. 若用他人底材','核查版权与许可','喂入他人照片、配乐或字体做二次生成，仍须确认原素材授权',p.c]
];
cards.forEach(([hd,sub,desc,c],i)=>{
if(q){
const y=56+i*124;
g+=frame(20,y,380,112,c,14)+label(36,y+28,hd+' · '+sub,15,c,700,'start')+group(36,y+72,desc,21,13.5,p.ink,560,'start');
}else{
const x=34+i*312,w=288,y=74;
g+=frame(x,y,w,244,c,16)+box(x+16,y+14,w-32,34,c,10,'none',0,.14)+label(x+w/2,y+37,hd,16.5,c,700)+label(x+w/2,y+84,sub,17,p.ink,680)+group(x+w/2,y+154,desc,13,15,p.sub,560);
}
});
return g+footer('平台标识管发布透明、作业说明管学业诚信、素材许可管版权授权，按场景各守边界。',['平台标识、作业说明与素材许可按场景各守边界，','发 AI 作品主动声明且绝不恶意删改标识。'])
});
/* x28 智能体结果验收：实态文件夹与报名表错行对比，验收通过态放核对之后 */
diagram('x28','agentVerify',408,552,({q,p,W,mid,label,key,frame,beam,footer})=>{
let g=label(mid,q?32:40,'智能体验收铁律：聊天窗说已保存不算数，打开真实文件核对才过关',q?13.5:20,p.ink,660);
const lx=q?20:36,lw=q?380:382,ly=q?56:72,lh=q?144:246;
g+=frame(lx,ly,lw,lh,p.warn,16)+label(lx+lw/2,ly+28,'1. 聊天窗口头汇报（待核实）',q?14.5:16.5,p.warn,700);
g+=box(lx+22,ly+46,lw-44,q?78:124,p.deep,12,p.warn,1.4)+label(lx+lw/2,ly+(q?74:92),'助手回复：已排好序并保存成功！',q?14:16,p.ink,650)+label(lx+lw/2,ly+(q?104:128),'可能存错目录、错行甚至未写入',q?12.5:14,p.warn,600);
if(!q)g+=beam(424,195,472,195,p.b,2.4);
const rx=q?20:480,rw=q?380:466,ry=q?216:72,rh=q?224:246;
g+=frame(rx,ry,rw,rh,p.b,16)+label(rx+rw/2,ry+28,'2. 打开桌面/运动会定稿 实地核对',q?14.5:16.5,p.ink,700);
const tx=rx+18,ty=ry+44,tw=rw-36,th=q?92:102;
g+=box(tx,ty,tw,th,p.deep,10,p.line,1.3);
g+=label(tx+14,ty+22,'核对表内容（抓出真实错行）：',q?12.5:13.5,p.sub,620,'start');
g+=box(tx+12,ty+32,tw-24,24,'rgba(239,68,68,.12)',6,p.warn,1)+label(tx+22,ty+49,'跳高 | 李明（原报跳远，粘错行 ×）',q?12:13.5,p.warn,660,'start');
g+=box(tx+12,ty+62,tw-24,24,'rgba(8,115,99,.10)',6,p.b,1)+label(tx+22,ty+79,'修正后：跳远 | 李明 · 同目录原稿无误删',q?12:13.5,p.b,660,'start');
const py=ry+(q?154:166);
g+=box(rx+18,py,rw-36,q?54:60,p.b,12,'none',0,.14)+label(rx+rw/2,py+(q?24:26),'3. 路径、内容与原稿均查实 → 验收通过 ✓',q?13.5:15.5,p.b,700)+label(rx+rw/2,py+(q?44:48),'确认无错行、无漏项、无误删后才交付',q?11.5:13,p.sub,560);
return g+footer('智能体自述完成可能与真实磁盘状态脱节，必须打开真实文件核对后再放行。',['口头说已保存不能代替验收，','查路径、表内容与副作用无误才算通过。'])
});
/* x29 基准测试与多维评测：修速度条倒挂与比例失真（正比例等待耗时，越短越快！） */
diagram('x29','benchMulti',410,548,({q,p,W,mid,label,key,frame,footer})=>{
let g=label(mid,q?32:40,'校园字幕选型四维教学对照：别只盯单一总分，并排看短板与耗时',q?13:19.5,p.ink,660);
const plans=[
['方案甲 · 榜单总分第一',['普通话准确度','96%',.96,false],['方言口音准确度','74%（短板）',.74,false],['平均等待耗时（越短越快）','2.8 秒（慢 5.6 倍）',2.8/3.0,true],['断网离线可用','不可用 ×',null,false],p.a],
['方案乙 · 多维均衡方案 ★',['普通话准确度','94%',.94,false],['方言口音准确度','91%（表现稳）',.91,false],['平均等待耗时（越短越快）','0.5 秒（流畅）',0.5/3.0,false],['断网离线可用','离线可用 ✓',null,false],p.b]
];
plans.forEach(([nm,m1,m2,m3,m4,c],j)=>{
const w=q?380:444,x=q?20:36+j*464,y=q?56+j*198:70,h=q?184:258;
g+=frame(x,y,w,h,c,16)+box(x+14,y+10,w-28,28,c,9,'none',0,.14)+label(x+w/2,y+29,nm,q?14.5:16.5,c,700);
[m1,m2,m3,m4].forEach(([k,val,rat,isSlow],r)=>{
const ry=y+(q?56+r*31:64+r*46);
if(rat===null){
const ok=val.includes('✓');
g+=label(x+20,ry+(q?6:10),k,q?12.5:14.5,p.sub,580,'start')+
box(x+w-(q?114:132),ry-(q?10:12),q?94:112,q?24:28,ok?p.b:p.warn,12,'none',0,.14)+
label(x+w-(q?67:76),ry+(q?6:8),val,q?12.5:14.5,ok?p.b:p.warn,700);
}else{
const barC=isSlow?p.warn:c;
g+=label(x+20,ry,k,q?12:14,p.sub,580,'start')+label(x+w-20,ry,val,q?12:14,barC,680,'end')+box(x+20,ry+6,w-40,q?7:9,p.gap,4)+box(x+20,ry+6,(w-40)*rat,q?7:9,barC,4);
}
});
});
return g+footer('以上为多维权衡教学示意（等待条按秒数正比绘制）；离线不等同免查隐私协议，落地前须用自有场景复测。',['以上为多维权衡教学示意（耗时条按秒数正比），','结合延迟、隐私协议与自有场景实测才靠谱。'])
});

/* Focus a compact explanatory view instead of shrinking the whole plate. */
function phoneFrame(d,f,target){
return withCinema(()=>{
const sceneCover=target?target.cover:cover;
const i=f.i,p=f.p,t=i+p;
const viewport=(s,x,y,w,h)=>{const key=[x,y,w,h].join(' ');if(s.getAttribute('viewBox')!==key)s.setAttribute('viewBox',key)};
const svg=target?.svg||$('.screen');
const key=d.id;
let cut=[],headline='',text='',patch=f.dynamic;

if(extraPlates[key]){
const info=extraPlates[key](i,p,t);
if(info.full){
cut=[0,0,1200,410];patch=info.full;headline=info.heading||'';text='';
}else{
cut=[-2,-3,698,338];patch=info.panel;
headline=typeof info.focus==='string'?info.focus:info.focus[0];text=info.note||'';
if(f.pending){headline=info.heading;text=''}
if(key==='parallel'&&i===2)cut=[-2,-12,698,347];
if(key==='parallel'&&i===1){
patch=pocketQueue(p);
if(f.pending)f.words='从左到右做完一行，再做下一行。'
}
}
}else if(key==='intro'){
cut=[0,0,1200,410];patch=d.paint(i,p,sceneCover,false,false);headline=sceneCover?'':d.steps[i];text='';
}else if(key==='supervised'){
cut=[0,0,700,350];patch=studyNumbers(i,p,true);headline=d.steps[i];text=''
}else if(key==='cluster'){
cut=[0,0,1200,410];patch=movieClusterFrame(i,p,false);headline=d.steps[i];text=''
}else if(key==='reinforce'){
cut=[50,60,624,314];headline=['每步 −1　撞墙 −5　抵达 +10','撞墙　−2 − 5 = −7','下方　10 − 9 = 1','上方　10 − 7 = 3','三条路线　−7　+1　+3','选择上方　总回报 +3'][i];
if(i===1&&wallProgress(p)<2)headline=wallProgress(p)===1?'第 1 步　−1':wallProgress(p)<1?'每步 −1':'第 2 步';
else if(i>1&&i!==4&&p<.5)headline='正在走第 '+(Math.floor(p/.5*(pathsRL[clamp(i-1,0,2)].length-1))+1)+' 步 · 每步扣 1 分'
}else if(key==='flow'){
cut=[0,0,700,350];patch=orchardMobile(i,p,sceneCover);headline=d.steps[i];text=''
}else if(key==='metrics'){
cut=[0,0,1200,410];patch=d.paint(i,p,sceneCover);headline=d.steps[i];text=''
}else if(key==='tree'){
cut=i<2?[0,0,700,350]:[365,73,807,308];
if(i<2){
patch='';
for(let j=0;j<(i===0?8:16);j++){
const n=j%8,r=i===0||j<8?n:[0,1,4,5,2,3,6,7][n];
const x=i===0?114+n%4*155:45+n%4*80+(j>=8?350:0);
patch+=symbolTile(x,111+124*Math.floor(n/4),r,i===0?29:23)
}
patch+=i?ln(350,46,350,315,C.grid)+tag(165,35,'按外框分',C.cyan,26)+tag(530,35,'按有无点分',C.purple,26):tag(348,39,'八个训练样本',C.ink,26);
}
if(i>=3)patch+=symbolTile(417,117,unseenSymbols[i===5?1:0],29,C.cyan,false)+tx(501,125,'新图',23,C.sub,575);
const result=checkSymbol(unseenSymbols[i===5?1:0]);
headline=['甲 4 张　乙 2 张　丙 2 张','按外框分，四个方框全是甲','圆形继续看中心点','圆形 → 有点 → 乙','预测'+'甲乙丙'[result.prediction]+' · 实际'+'甲乙丙'[result.truth],'圆形 → 无点 → '+'甲乙丙'[result.prediction]][i];
if(i===3&&p<.72)headline='先看外框，再看中心点'
}else if(key==='threshold'){
cut=[0,0,1200,410];patch=d.paint(i,p,sceneCover);headline=d.steps[i];text=''
}else if(key==='split'){
cut=[0,0,1200,410];patch=d.paint(i,p,sceneCover);headline=d.steps[i];text=''
}else if(key==='fit'){
cut=i===5?[36,60,735,327]:[22,0,746,390];headline=['训练记录','水平线 · 没学好','绿线 · 看整体趋势','橙线 · 紧贴旧点','菱形表示新样本','水平线 15.3　曲线 1.7　折线 4.1'][i]
}else if(key==='network'){
cut=[0,0,700,350];patch=networkCatFrame(i,p,true);headline=d.steps[i];text=''
}else if(key==='token'){
patch=tokenFrame(i,p,true);cut=[0,0,595,310];headline=d.steps[i];text=''
}else if(key==='source'){
patch=sourceProof(i,p,true);cut=[0,0,700,350];headline=['查到两处文字','查原始文件','逐项核对','比对同一段话','两个网页，一个来源'][i]
}else if(key==='loop'){
cut=[0,0,700,350];patch=recommendationStep(i,p,true);
headline=['每种颜色是一类内容','每个勾是一次点击','下一轮分到 13 个','继续增加到 17 个','下降到 11 个','继续下降到 8 个'][i];text='';
}else{
cut=[0,0,1200,410];patch=d.paint(i,p,sceneCover);headline=d.steps[i];text=''
}
if(f.pending&&(['flow','split','metrics','tree','source','fit'].includes(key)||key==='threshold'&&i===4))headline=d.steps[i];
if(f.pending&&key==='loop'){headline=d.steps[i];text='每个位置代表一条内容'}
if(cut[1]>=54||key==='threshold'&&i<4||key==='split')patch=patch.replace(/<text [^>]* y="54"[^>]*>.*?<\/text>/g,'');
const first=key==='intro',W=700,H=350;
viewport(svg,0,0,W,H);
const [left,top,width,height]=cut;
const k=Math.min(W/width,H/height);
const minText=width>1000?14:Math.round(26/k);
if(width<1000&&!stageScripts[key])patch=patch.replace(/font-size="([0-9.]+)"/g,(s,n)=>'font-size="'+Math.min(+n*(key==='fit'||key==='tree'||key==='split'?1.55:1.44),Math.max(+n,minText))+'"');
else if(width<1000)patch=patch.replace(/font-size="([0-9.]+)"/g,(s,n)=>'font-size="'+Math.max(+n,21.5)+'"');

const slot=target?.caption||$('.mobileCaption');
if(slot){slot.hidden=true;slot.replaceChildren()}
return '<svg x="'+r2((W-width*k)/2)+'" y="'+r2((H-height*k)/2)+'" width="'+r2(width*k)+'" height="'+r2(height*k)+'" viewBox="'+cut.join(' ')+'" overflow="hidden">'+patch+'</svg>'
})
}

/* Vertical teaching plate. Generate from the same compact frame as the phone view. */
function pocketSheet(d,time,poster=false){
return withCinema(()=>{
const f=getFrame(d,time,poster,false,true);
const root=document.createElementNS(document.querySelector('svg').namespaceURI,'svg');
const slot=document.createElement('div'),plot=phoneFrame(d,f,{svg:root,caption:slot,cover:poster});
const [hint,message,foot]=Array.from(slot.children,b=>b.textContent);
const [title,question]=d.title.split(' · ');
const voice=d.id==='intro'&&f.i===0;
const view=voice?'0 0 1200 400':root.getAttribute('viewBox');
const chart=voice?voiceVector(signals().examples[voiceLabel(0)]):plot;
const ink=(x,y,s,n,c=C.ink,w=570,a='middle')=>tx(x,y,esc(s),n,c,w,a);
let y=72;
let h=ink(21,35,title,18,C.cyan,600,'start')+ink(399,35,(f.i+1)+' / '+d.steps.length,16,C.sub,570,'end');
for(const line of lineWrap(question,17)){h+=ink(21,y,line,21,C.ink,640,'start');y+=28}
const segWidth=378/d.steps.length;
d.steps.forEach((name,j)=>{h+=box(21+j*segWidth,y-12,segWidth-4,3,j===f.i?C.cyan:j<f.i?C.blue:C.grid,1.5)});
h+=ink(210,y+21,d.steps[f.i],18,C.sub);
y+=39;
const tall=d.id==='intro'?248:202;
h+='<svg x="5" y="'+y+'" width="410" height="'+tall+'" viewBox="'+view+'" overflow="hidden">'+chart+'</svg>';
y+=tall+9;
h+=ln(21,y,399,y,C.grid,1.2);y+=29;
if(hint&&hint!==d.steps[f.i]&&hint!==title){
for(const line of lineWrap(hint,20)){h+=ink(210,y,line,18,C.cyan,600);y+=24}
y+=4
}
for(const line of lineWrap(message,18)){h+=ink(210,y,line,20,C.ink,545);y+=30}
if(foot&&foot!==hint&&foot!==title){
y+=3;
for(const line of lineWrap(foot,22)){h+=ink(210,y,line,16,C.sub,470);y+=22}
}
const H=y+10;
const raw='<svg xmlns="'+root.namespaceURI+'" width="840" height="'+(H*2)+'" viewBox="0 0 420 '+H+'" font-family="CJKQuote, PingFang SC, DengXian, Microsoft YaHei, Noto Sans SC, sans-serif"><style>@font-face{font-family:CJKQuote;src:local(&quot;PingFang SC&quot;),local(&quot;DengXian&quot;),local(&quot;SimHei&quot;);unicode-range:U+2018-201D}</style>'+backdrop().split('</defs>')[0]+'</defs>'+box(0,0,420,H,C.stage,16)+h+'</svg>';
return cropSideLabels(raw)
})
}
function cropSideLabels(raw){
const holder=document.createElement('div');holder.style.cssText='position:fixed;inset:0 auto auto 0;visibility:hidden;pointer-events:none;width:840px;z-index:-1';
holder.innerHTML=raw;document.body.append(holder);
const root=holder.firstElementChild,clip=root.getBoundingClientRect(),drop=[];
for(const text of root.querySelectorAll('text')){
const r=text.getBoundingClientRect();let box=clip;
for(let el=text.closest('svg');el&&el!==root;el=el.parentElement?.closest('svg')){
const v=el.viewBox.baseVal,m=el.getScreenCTM();if(!m||!v.width)continue;
const p=new DOMPoint(v.x,v.y).matrixTransform(m),q=new DOMPoint(v.x+v.width,v.y+v.height).matrixTransform(m);
box={left:Math.max(box.left,p.x),right:Math.min(box.right,q.x),top:Math.max(box.top,p.y),bottom:Math.min(box.bottom,q.y)}
}
if(r.right<=box.left||r.left>=box.right||r.bottom<=box.top||r.top>=box.bottom)drop.push(text)
}
for(const e of drop)e.remove();holder.remove();return root.outerHTML
}

/* Narrow charts use the same values and clock as the wide chart.
Width is spent on the operands and chapter counts rather than on margins. */
function pocketQueue(p){
const {step}=parallelStage(1,p);
let g=tx(342,40,'一次只算一组',26,C.sub,570);
for(let j=0;j<12;j++){
const x=98+j%4*164,y=98+89*Math.floor(j/4),done=j<step;
g+=cardText(x,y,131,done?(j+1)*2:(j+1)+' × 2',done?C.green:C.sub,26,done?C.green:C.grid,59)
}
return g
}

/* The same 8 x 10 grid, feature transform and learned parameters as the film. */
function guessPattern(bits,round=10){
let left=0,right=0,total=0;
for(let k=0;k<80;k++)if(bits[k]==='1'){
total++;if(k>=48&&k<72){if(k%8<4)left++;else right++}
}
const q=predictWriting(getWritingLessons()[round].w,{x:[left/6,right/6,1]});
const two=Math.round(q*1000);
return {left,right,total,two,three:1000-two,score:q,guess:q>=.5?2:3}
}
const emptyDigits='0'.repeat(80);
const digitLab={bits:emptyDigits,stack:[],active:true,index:0,drag:null};
function setInk(next,keep=false){
const d=digitLab;
if(typeof next!=='string'||!/^[01]{80}$/.test(next)||next===d.bits)return;
if(!keep){d.stack.push(d.bits);if(d.stack.length>20)d.stack.shift()}
d.bits=next;paintInk()
}
function paintInk(){
const host=$('.handStage');if(!host)return;
const d=digitLab,bits=d.bits,v=guessPattern(bits);
const stats=host.querySelectorAll('.drawLabels b');
stats[0].textContent=v.left+' 格';stats[1].textContent=v.right+' 格';
host.querySelectorAll('.inkCell').forEach((b,k)=>{
const value=String(bits[k]==='1');
if(b.getAttribute('aria-selected')!==value)b.setAttribute('aria-selected',value)
});
const label=v.total?'模型猜 '+v.guess:'写个 2 或 3',out=host.querySelector('.handGuess');
if(label!==out.textContent){out.textContent=label;if(!d.drag)arrive(out,3,transitions.fast)}
host.querySelectorAll('.digitScore').forEach((row,i)=>{
const percent=i?v.three:v.two;
row.querySelector('strong').textContent=v.total?(percent/10).toFixed(1)+'%':'—';
row.querySelector('i').style.transform='scaleX('+(v.total?percent/1000:0)+')';
row.classList.toggle('likely',v.total>0&&v.guess===i+2)
});
host.querySelector('.inkClear').disabled=!v.total;
host.querySelector('.inkUndo').disabled=!d.stack.length
}
function setupInk(){
const grid=$('.writeGrid'),d=digitLab;if(!grid)return;
d.drag=null;
const cells=Array.from(grid.querySelectorAll('.inkCell'));
if(d.active){const lb=$('.labFold summary b');if(lb)lb.textContent='写个 2 或 3，模型会怎么猜？'}
const spot=(e,rect)=>[clamp(Math.floor(8*(e.clientX-rect.left)/rect.width),0,7),clamp(Math.floor(10*(e.clientY-rect.top)/rect.height),0,9)];
const focus=(k,keyboard)=>{
if(k<0||k>79)return;
cells[d.index].tabIndex=-1;d.index=k;cells[k].tabIndex=0;
if(keyboard)cells[k].focus({preventScroll:true})
};
const alter=(e,start)=>{
const drag=d.drag;
const [x,y]=spot(e,drag.box);
const [u,v]=drag.previous||[x,y],n=Math.max(Math.abs(y-v),Math.abs(x-u),1);
if(!start&&u===x&&v===y)return;
const result=d.bits.split('');
for(let j=0;j<=n;j++){
const row=Math.round(v+(y-v)*j/n),col=Math.round(u+(x-u)*j/n);result[row*8+col]=drag.mode
}
drag.previous=[x,y];focus(y*8+x,false);
setInk(result.join(''),!start)
};
grid.addEventListener('pointerdown',e=>{
if(e.button!==0||!e.isPrimary||d.drag)return;
e.preventDefault();const box=grid.getBoundingClientRect(),[x,y]=spot(e,box);
grid.setPointerCapture(e.pointerId);d.drag={box,mode:d.bits[y*8+x]==='1'?'0':'1',id:e.pointerId};
grid.classList.add('drawing');alter(e,true)
});
grid.addEventListener('pointermove',e=>{if(d.drag?.id===e.pointerId)alter(e,false)});
const end=e=>{if(d.drag?.id===e.pointerId){d.drag=null;grid.classList.remove('drawing')}};
grid.addEventListener('lostpointercapture',end);grid.addEventListener('pointerup',end);grid.addEventListener('pointercancel',end);
grid.addEventListener('click',e=>{
const btn=e.target.closest('.inkCell');
if(!btn||e.detail!==0)return;
const k=Number(btn.dataset.pixel);focus(k,true);
setInk(d.bits.slice(0,k)+(d.bits[k]==='1'?'0':'1')+d.bits.slice(k+1))
});
grid.addEventListener('keydown',e=>{
let k=Number(e.target.dataset.pixel);
if(!Number.isInteger(k)||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
e.preventDefault();
const x=k%8,y=Math.floor(k/8);
focus(({ArrowUp:Math.max(y-1,0)*8+x,ArrowDown:Math.min(y+1,9)*8+x,ArrowLeft:y*8+Math.max(x-1,0),ArrowRight:y*8+Math.min(x+1,7),Home:y*8,End:y*8+7})[e.key],true)
});
paintInk()
}
function inkAction(type,num){
const d=digitLab;
if(type==='labMode'){
const next=num===1;
d.active=next;const choices=$$('.methodTabs button');
choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(next))));
$('.handStage').hidden=!next;$('.workbench').hidden=next;
const lb=$('.labFold summary b');if(lb)lb.textContent=next?'写个 2 或 3，模型会怎么猜？':experiments.get('u3j-8').title;
arrive(next?$('.handStage'):$('.workbench'),4,transitions.change);return
}
if(type==='inkUndo'&&d.stack.length){d.bits=d.stack.pop();paintInk()}
else if(type==='inkClear')setInk(emptyDigits);
else if(type==='inkSample'&&(num===2||num===3))setInk(writing[num===2?6:7].px.join(''))
}

/* Use only the two species already named in the nearest-neighbour lesson. All lengths in mm.
The query's label is used only after the vote. The table can be independently checked. */
const knnState={show:false,votes:1};
function voteSummary(v){
return '<span>甲 '+v.a+' 票　乙 '+v.b+' 票</span><strong>预测为'+v.guess+'</strong>'+
'<span>原表是'+v.truth+'，这次'+(v.guess===v.truth?'猜对':'猜错')+'了。</span>'
}
function ballotPanel(){
const k=knnState.votes,v=flowerBallot(k),show=knnState.show;
const controls='<div class="methodTabs" role="group" aria-label="最近邻实验">'+
btn('nearMode:0','移动样本','methodButton','','aria-pressed="'+!show+'"')+
btn('nearMode:1','邻居投票','methodButton','','aria-pressed="'+show+'"')+'</div>';
let graph='';
const x0=198,y0=154,step=35;
const px=x=>x0+step*x,py=y=>y0-step*y;
for(let n=-3;n<=3;n++){
graph+=ln(px(n),py(-3.41),px(n),py(3.41),C.grid,1.1)+ln(px(-3.41),py(n),px(3.41),py(n),C.grid,1.1);
if(n%2===0)graph+=tx(px(n),298,v.petal+n,15,C.sub,540)+tx(53,py(n)+5,v.sepal+n,15,C.sub,540)
}
graph+=tx(35,22,'萼片宽（毫米）',15,C.sub,550,'start')+tx(324,325,'花瓣长（毫米）',15,C.sub,550,'end');
graph+='<circle class="voteBoundary" cx="198" cy="154" r="35" style="--level:'+Math.sqrt(v.limit)+'" vector-effect="non-scaling-stroke" stroke="'+C.cyan+'" stroke-opacity=".78" fill="'+C.cyan+'" fill-opacity=".055"/>';
v.list.forEach((n,i)=>{
const x=px(n.dx),y=py(n.dy),c=n.kind==='甲'?C.cyan:C.purple;
const axis=n.id===56?[-1,0]:n.id===55?[1,0]:n.id===95?[-1,0]:n.id===88?[-1,0]:[1,0];
graph+='<g class="ballotPoint" data-vote="'+n.id+'" data-in="'+(i<k)+'">'+
'<path class="voteRay" d="M198 154L'+x+' '+y+'" stroke="'+c+'" fill="none" stroke-width="1.5" stroke-dasharray="4 4" pathLength="80"/>'+
(n.kind==='甲'?circ(x,y,7.8,c):box(x-7.2,y-7.2,14.4,14.4,c,2))+
tx(x+axis[0]*16,y+5,n.kind,15,c,620,axis[0]===1?'start':'end')+'</g>'
});
graph+='<path d="M198 144L208 154 198 164 188 154Z" stroke="#0b1934" stroke-width="2" fill="#fff"/>'+tx(181,159,'待猜',15,C.ink,620,'end');
const header=['记录','花瓣长','萼片宽','距离','类别'];
const rows=v.list.map((n,i)=>'<tr data-record="'+n.id+'" data-in="'+(i<k)+'"><th scope="row">'+n.id+'</th><td>'+n.petal+'</td><td>'+n.sepal+'</td><td>'+Math.sqrt(n.squared).toFixed(2)+'</td><td>'+n.kind+'</td></tr>').join('');
const panel='<div class="votePanel"'+(show?'':' hidden')+'><div class="votePlot"><svg viewBox="0 0 368 340" role="img" aria-label="中心白菱形是要猜种类的鸢尾花，圆点代表甲，方块代表乙。图中显示两项测量值最接近它的五株花。">'+graph+'</svg>'+
'<div class="flowerKey"><span>◆ 待猜的花</span><span>● 甲种</span><span>■ 乙种</span></div></div>'+
'<div class="voteCard"><div class="voteInfo">经典公开数据实测对照：用花瓣长和萼片宽给鸢尾花定位，离白菱形最近的 K 株花各投一票（与主文果园红果青果例子原理相同）。</div><div class="voteSwitch" role="group" aria-label="邻居数量">'+
[1,3,5].map(n=>btn('vote:'+n,'看 '+n+' 个','votePick','','aria-pressed="'+(n===k)+'"')).join('')+'</div>'+
'<div class="voteOutcome" role="status">'+voteSummary(v)+'</div><div class="voteFoot">多看几个邻居，结果可能改变。哪种选法更准，还要换更多样本测试。</div></div>'+
'<details class="flowerProof"><summary>核对原始记录'+icon('down',16)+'</summary>'+
'<p>这次从两种鸢尾花里取样。菱形代表第 91 条记录，甲、乙两类参照花来自第 51 至 150 条中的其余记录。先藏起菱形的类别，与其余 99 条逐一比较。表中只列最近的五条，长度和距离均用毫米，距离保留两位小数。第 56 和 95 条同样近，按原表行号排列。本题选 1、3 或 5 个邻居，都不会分开这两条。</p>'+
'<table><thead><tr>'+header.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody><tr class="targetRow"><th scope="row">91</th><td>'+v.petal+'</td><td>'+v.sepal+'</td><td>—</td><td>'+v.truth+'</td></tr>'+rows+'</tbody></table>'+
'<p>第 107 条的两项长度与第 91 条各差 1 毫米。两条记录的直线距离为 √(1² + 1²) ≈ 1.41 毫米。</p></details></div>';
return{panel,controls}
}
function ballotAction(kind,k){
const area=$('.votePanel');if(!area)return;
if(kind==='nearMode'){
const next=k===1;if(knnState.show===next)return;
knnState.show=next;$('.workbench').hidden=next;area.hidden=!next;
$$('.methodTabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
const lb=$('.labFold summary b');if(lb)lb.textContent=next?'多看几个邻居，判断会变吗':experiments.get('u9j-8').title;
appear(next?$('.voteOutcome'):$('.labImage'));return
}
if(![1,3,5].includes(k))return;
if(knnState.votes===k)return;
const count=k,v=flowerBallot(k);knnState.votes=k;
$$('.votePick').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act==='vote:'+count)));
$('.voteBoundary').style.setProperty('--level',Math.sqrt(v.limit));
for(const cls of ['.ballotPoint','[data-record]'])$$(cls).forEach((b,i)=>b.dataset.in=String(i<count));
const s=$('.voteOutcome');s.innerHTML=voteSummary(v);arrive(s,3,transitions.fast)
}

/* A single graphic per movie cover at its actual size. The title and time
stay in HTML; quantities and example inputs are shared with the movies. */
function filmCover(d){
return withCinema(()=>{
const k=d.id,id='fc-'+k,pal=[C.blue,C.cyan,C.green,C.amber,C.purple],u=C.cyan,y=C.amber,g=C.green,p=C.purple,a=C.blue,l=C.ink,bg=C.card,faint=C.grid;
const rad=(x,y,c=u,r=5)=>light(x,y,c,r,.91);
const dot=(x,y,c=u,r=6)=>circ(x,y,r,c)+circ(x-1,y-1,r*.3,'#fff',.57);
const title=(x,y,s,c=l,n=32)=>tx(x,y,s,n,c,610);
const stop=(x,y,c,r=24)=>circ(x,y,r*1.3,c,.08)+circ(x,y,r,bg,1,c,2.8)+circ(x,y,r*.56,c);
const arrowTo=(x1,x2,yy=110,ink=u)=>channelPath([[x1,yy],[x2,yy]],ink,1,2.1);
const page=(x,y,c=u,w=95,h=119)=>{
let v=box(x,y,w,h,C.card,9,c,2.2);
for(let j=0;j<4;j++)v+=ln(x+w*.16,y+.22*h+j*h*.17,x+w*(j===3?.55:.84),y+.22*h+j*h*.17,c,j?3.6:5.8,j?.62:1);
return v
};
const voice=(x,y,length=142,v=40,color=u)=>microform(signals().examples[3],x,y,length,v,color,38);
const gate=(x,y,w=98)=>ln(x-w,y,x+w,y,l,2.1,.6)+ln(x,y-44,x,y+15,C.amber,2.65,1,'5 6');
const contours=(from,step,fn,color,n)=>{
const pts=Array.from({length:n},(_,j)=>[from+j*step,fn(j)]);
const d=pts.map(([x,y],i)=>(i?'L':'M')+x+' '+r2(y)).join('');return path(d,color,10,.09)+path(d,color,3.3)
};
let ink='',tone=a;
switch(k){
case 'semantic':{
const px=x=>365+x*256,py=y=>109-y*96;
ink+=arrow(85,109,612,109,C.edge,2.2)+arrow(365,198,365,22,C.edge,2.2)+title(207,76,'语音识别',g,30)+title(207,169,'语音合成',p,30);
meaningPoints.forEach(([x,b],j)=>{
const c=[a,g,p][j];ink+=rad(px(x),py(b),c,5)+dot(px(x),py(b),c,4.5)
});
ink+=path('M363 68L555 39M365 163L554 179',C.edge,2,.8,'4 6');tone=g;break
}
case 'attention':
ink+=tokenVectorBadge('小猫',[.85,.35,.92,.4],126,110,p,false)+tokenVectorBadge('蝴蝶',[.42,.88,.34,.95],514,110,g,true)+
path('M280 110Q238 176 198 128',p,2.4)+path('M360 110Q402 178 442 128',g,14,.18)+path('M360 110Q402 178 442 128',g,6.5)+
lessonChip(320,106,82,74,'它',u,C.tint,34,u);tone=g;break;
case 'multimodal':{
const Y=n=>181-3.15*n;
for(let t=0;t<=50;t+=10)ink+=ln(76,Y(t),351,Y(t),C.grid,1.3);
classScores.forEach((v,j)=>ink+=box(93+j*67,Y(v),42,181-Y(v),j===2?g:a,3));
ink+=ln(76,Y(40),355,Y(40),y,2,.9,'5 5')+arrowTo(368,418,110)+title(507,123,'41 分',g,38);tone=g;break
}
case 'exposure':{
const colors=[a,g,p,y];
for(let j=0;j<12;j++){
const x=136+120*(j%4),row=Math.floor(j/4),b=47+row*63,index=row===0?0:j%4;
const c=colors[index];
ink+=box(x-51,b-26,102,52,C.card,8,c,1.8)+topicSymbol(index,x,b,c,1.04)
}tone=a;break
}
case 'missing':
ink+=box(63,32,224,149,C.card,13,C.amber,2.2);
for(let j=0;j<36;j++)ink+=circ(92+33*(j%6),51+22*Math.floor(j/6),7.3,j<16?a:C.edge);
ink+=title(446,80,'44.4%',a,34)+title(446,166,'12.5%',g,34)+beamGauge(341,101,219,16/36,a,11)+beamGauge(341,187,219,16/128,g,11);tone=a;break;
case 'sort':{
const first=rankCourse(0),last=rankCourse(1);
first.forEach((n,i)=>{
const c=[a,g,p,y][n.j],from=39+i*48,to=39+last.findIndex(k=>k.j===n.j)*48;
ink+=lessonChip(161,from,133,39,'ABCD'[n.j]+'　'+n.score,c,C.card,23,c)+
stem(231,from,409,to,1,c)+lessonChip(479,to,133,39,'ABCD'[n.j]+'　'+last.find(v=>v.j===n.j).score,c,C.card,23,c)
});tone=p;break
}
case 'generative':
ink+=wordNetwork(141,106,1,p)+arrowTo(226,288)+lessonChip(368,109,126,66,'春雷',a,C.card,31,a)+
arrowTo(445,480)+lessonChip(536,109,80,66,'是',g,C.card,31,g);tone=p;break;
case 'finetune':
ink+=lessonBooks(179,116,a)+arrowTo(274,353)+teachingRing(465,109,1);tone=g;break;
case 'agent':
ink+=path('M175 57H477V165H175Z',C.edge,2.8)+forecastIcon(323,111,false);
[[175,57],[477,57],[477,165],[175,165]].forEach(([x,b],j)=>ink+=stop(x,b,[a,p,g,y][j],22));
ink+=arrowTo(287,349,57,a)+arrowTo(353,291,165,g);tone=g;break;
case 'deepfake':
ink+=recordedPresenter(185,99,0,true)+microform(signals().examples[3],309,110,156,52,u,55)+
shape('M533 52l49 19v36q0 48 -49 67q-49 -19 -49 -67V71Z',C.card,g,3)+path('M508 108l17 18l31 -37',g,6);tone=g;break;

case 'intro':{
const sample=signals().examples[3];
ink+=micGlyph(88,108,u,.95)+box(144,44,232,128,C.card,13,u,1.8)+listenGrid(sample,160,64,200,88,u)+
arrowTo(388,432,108)+box(444,44,148,132,C.card,13,g,2)+
listenGrid(signals().templates[0],462,62,112,62,g)+
title(518,158,'你好 ✓',g,24);
tone=u;break
}
case 'flow':
ink+=ln(72,164,568,164,l,2,.6)+cherryIcon(154,132,19,1)+cherryIcon(238,128,23,1)+orangeIcon(424,122,28,1)+orangeIcon(516,118,32,1)+
ln(332,34,332,188,y,3.2,1,'6 5')+rad(332,164,y,5)+title(332,204,'分界 4.0 cm',y,20);
break;
case 'features':{
tone=g;
ink+=petPhotoCard(142,102,.96,true,true)+petPhotoCard(320,102,.96,false,false)+petPhotoCard(498,102,.96,true,false)+
title(142,190,'雪地小狗',y,19)+title(320,190,'草地小猫',p,19)+title(498,190,'换草地检验',g,19);
break
}
case 'supervised':
ink+=box(64,28,144,164,C.card,14,y,1.8)+mangoIcon(136,96,38,true,1)+
box(88,154,96,26,C.tint,13,y,1.5)+title(136,173,'熟芒果',y,17)+
arrowTo(222,270)+title(330,122,'猜错',C.red,30)+ln(292,134,368,86,C.red,3.6)+
arrowTo(384,436,110,g)+title(524,122,'纠偏 → 熟 ✓',g,26);tone=g;break;
case 'cluster':{
const st=diagramSamples.movieCluster.states[diagramSamples.movieCluster.states.length-1];
diagramSamples.movieCluster.pts.forEach(([x,yy],idx)=>{
ink+=circ(62+(x-250)*.78,24+(yy-80)*.62,6.2,[u,g,y][st.labels[idx]],.9,C.base,1)
});
st.centers.forEach(([x,yy],k)=>ink+=put(shape('M0 -9L8 0L0 9L-8 0Z',[u,g,y][k],'#FFF',1.6),62+(x-250)*.78,24+(yy-80)*.62));
tone=g;break
}
case 'reinforce':ink+=miniMaze(192,22,43,pathsRL[2],7,C.green)+title(119,88,'每步',C.sub,24)+title(119,131,'−1',l,33)+title(522,88,'抵达',C.sub,24)+title(522,131,'+10',g,33);tone=g;break;
case 'diffuse':{
const sunSrc=typeof assetUrl==='function'?assetUrl('ch3_08_sunrise_mountain'):'';
[1,.48,0].forEach((nAmt,j)=>{
const cx=132+j*188;
ink+=realNoiseCard(cx,110,126,nAmt,j+1,j===2,'','',sunSrc);
if(j<2)ink+=arrowTo(cx+72,cx+114,110,u);
});
tone=y;break
}
case 'token':{
for(let j=0;j<4;j++){
const x=164+j*105;
ink+=box(x-42,64,84,92,j===3?C.good:bg,10,j===3?g:faint,2.3)+title(x,126,j===3?'？':wordSeq[j],j===3?g:l,46)
}
tone=p;break
}
case 'window':
ink+=box(44,58,128,104,'rgba(30,41,59,.7)',12,faint,1.4)+title(108,116,'挤出窗外',C.sub,19)+
box(196,46,396,128,'rgba(26,92,224,.12)',16,u,2.6)+
box(214,68,112,84,C.tint,10,a,1.6)+title(270,116,'对话 A',a,21)+
box(338,68,112,84,C.tint,10,a,1.6)+title(394,116,'对话 B',a,21)+
box(462,68,112,84,'rgba(16,185,129,.2)',10,g,1.8)+title(518,116,'新内容',g,21);
break;
case 'retrieve':ink+=page(144,43,a,113,133)+path('M270 108H365',u,2.5,.6,'7 8')+circ(416,99,56,bg,1,y,4)+ln(456,139,493,176,y,7)+title(416,116,'?',y,52);tone=y;break;
case 'calibrate':
[[.8,'自报 80% → 实下 80% ✓',g],[.5,'自报 90% → 实下 50% ⚠',y]].forEach(([t,lbl,c],j)=>{
const yy=70+j*82;
ink+=tx(102,yy-10,lbl,20,c,640,'start')+beamGauge(102,yy+16,436,t,c,16)
});tone=g;break;
case 'network':{
const catSrc=typeof assetUrl==='function'?assetUrl('ch3_01_cat_face'):'';
if(catSrc)ink+='<clipPath id="covCat"><rect x="52" y="42" width="136" height="136" rx="14"/></clipPath><image href="'+catSrc+'" x="52" y="42" width="136" height="136" preserveAspectRatio="xMidYMid slice" clip-path="url(#covCat)"/>';
const stack=[[56,110,164],[46,90,134,178],[110]];
for(let i=1;i<3;i++)for(const aa of stack[i-1])for(const bb of stack[i])ink+=ln(232+(i-1)*136,aa,232+i*136,bb,i===1?u:g,2.2,.65);
stack.forEach((row,i)=>row.forEach(t=>ink+=stop(232+i*136,t,[u,p,g][i],i===1?13:16)));
ink+=title(576,120,'猫 ✓',g,28);tone=g;break
}
case 'pipeline':ink+=title(134,118,'青城山 → 青岛 ×',y,24)+arrowTo(266,330)+title(472,118,'错推厚雨衣 ⚠',y,26);tone=y;break;
case 'source':ink+=evidencePage(165,62,.53,0,1,false)+evidencePage(165,162,.53,1,1,false)+guideLines(230,62,398,111,y,1)+guideLines(230,162,398,111,g,1)+page(405,45,g,113,133);tone=g;break;
case 'fairness':
for(const [i,v]of [12.1,34.7,.3].entries()){
const c=[a,y,g][i],x=162+i*152;
ink+=circ(x,108,55,'none',1,faint,10)+path('M'+x+' 53A55 55 0 0 1 '+r2(x+55*Math.sin(v*.06283))+' '+r2(108-55*Math.cos(v*.06283)),c,10)+title(x,115,['总体','一组','另一组'][i],c,25)
}tone=y;break;
case 'copies':ink+=page(121,48,a)+arrowTo(265,365)+page(421,48,g)+path('M117 43L221 172M221 43L117 172',C.red,4);tone=g;break;
case 'distort':ink+=title(150,74,'熟字小测 · 50 题',C.sub,23)+title(150,146,'48 / 50',l,40)+arrowTo(251,356,126,C.sub)+title(468,74,'删条件夸大',C.sub,23)+title(468,146,'96% ⚠',y,42);tone=y;break;
case 'parallel':
for(let j=0;j<12;j++){const x=102+(j%4)*118,yy=44+Math.floor(j/4)*47;ink+=box(x,yy,86,33,j<4?g:C.edge,7,'none',0,j<4?1:.67)}
tone=g;break;
case 'energy':
for(let j=0;j<2;j++){const x=148+j*199;ink+=box(x,71,146,78,'none',10,C.sub,3)+box(x+149,96,6,29,C.sub,3)+box(x+9,80,j?96:64,60,j?y:g,5)}
tone=g;break;
case 'sequence':
[4,7,2].forEach((t,i)=>{const x=155+i*160;ink+=circ(x,110,44,bg,1,i===1?g:a,3)+title(x,124,t,i===1?g:l,42);if(i<2)ink+=arrowTo(x+61,x+102)});
break;
case 'tree':{
for(const [x1,y1,x2,y2] of [[320,45,156,110],[320,45,478,110],[478,110,391,179],[478,110,550,179]])ink+=path('M'+x1+' '+y1+'V'+(y1+29)+'H'+x2+'V'+y2,u,3);
ink+=stop(320,44,u,18)+symbolTile(156,110,2,23,a,false)+symbolTile(478,110,7,20,p,false)+symbolTile(391,179,4,20,g,false)+symbolTile(550,179,7,20,p,false);tone=p;break
}
case 'near':{
const votes=flowerBallot(3),x=314,cy=102,k=31;
ink+=circ(x,cy,k*Math.sqrt(votes.limit),u,.085)+circ(x,cy,k*Math.sqrt(votes.limit),'none',1,u,2.25);
votes.list.forEach((n,j)=>{
const i=x+n.dx*k,v=cy-n.dy*k;
if(j<3)ink+=ln(x,cy,i,v,j===0?p:u,1.9,.87,'5 5');
ink+=n.kind==='甲'?circ(i,v,8.4,u,j<3?1:.42):box(i-9,v-9,18,18,p,2)
});
ink+=put(shape('M0 -10L10 0L0 10L-10 0Z',l),x,cy)+title(138,118,'最近 3 颗',u,25)+title(498,118,'苹果 2∶1',g,25);tone=u;break
}
case 'split':for(let i=0;i<150;i++){let j=i<90?0:i<120?1:2;ink+=box(93+Math.floor(i/10)*26+j*31,33+i%10*16,17.5,10,[a,g,y][j],2)}break;
case 'loss':
for(let j=0;j<4;j++)ink+=box(133+j%2*66,45+Math.floor(j/2)*66,59,59,u,7);
ink+=arrowTo(292,374)+box(418,81,59,59,g,7);tone=g;break;
case 'fit':{
const Y=a=>a*.72-15;
ink+=contours(101,4.35,j=>Y(diagramSamples.curves.fit(j/10)),g,101)+contours(101,43.5,j=>Y(diagramSamples.curves.ys[j]),y,11);
diagramSamples.curves.ys.forEach((v,i)=>ink+=dot(101+i*43.5,Y(v),l,5));tone=g;break
}
case 'metrics':{
const m=confusionCounts(.5);
for(const [i,what] of ['真垃圾','正常信'].entries()){
const yy=69+84*i;
ink+=title(118,yy+10,what,l,26);
for(let j=0;j<25;j++)ink+=dot(188+j*15,yy,j<m[i?3:0]?g:y,5.2)
}
tone=g;break
}
case 'threshold':
ink+=gate(320,153,235);
for(const [j,v]of digitCases().testScores.entries()){
const x=100+440*(v-.2)/.6;
ink+=digitCases().targets[j]?circ(x,101-j%5*10,5,y,.85):circ(x,111-j%5*10,4.5,u,.78)
}
ink+=ln(320,37,320,166,y,3,1,'4 6')+title(320,198,'门槛 0.50',y,24);tone=p;break;
case 'compress':
for(const [i,v]of tempHourly.entries())ink+=ln(68+i*13.3,168-(v-18)*6,68+i*13.3,168,i===6?y:u,6.1);
ink+=arrowTo(310,396);
for(const [i,v]of tempBlocks.entries())ink+=ln(440+i*36,168-(v-18)*6,440+i*36,168,g,15);
break;
case 'loop':
for(let i=0;i<20;i++){const ang=i*Math.PI/10;ink+=dot(303+157*Math.cos(ang),111+74*Math.sin(ang),i<13?a:pal[2+i%3],6.8)}
ink+=title(304,121,'蓝色 13 / 20',a,33);break;
case 'ripple':
ink+=title(125,79,'转写',C.sub,26)+title(258,79,'校对',C.sub,26)+title(500,79,'合计（分钟）',C.sub,26)+title(125,148,'−20',u,45)+title(258,148,'+12',y,45)+title(383,148,'=',l,38)+title(495,148,'−8',g,48);tone=g;break
}
const raw='<svg class="sheet" aria-hidden="true" viewBox="0 0 640 220"><defs><radialGradient id="'+id+'"><stop stop-color="'+tone+'" stop-opacity=".14"/><stop offset="1" stop-color="'+tone+'" stop-opacity="0"/></radialGradient></defs>'+
box(0,0,640,220,C.stage,0)+box(0,0,640,220,'url(#'+id+')',0)+ink+'</svg>';
return raw
})
}

const topicIcons={"u3p-1":"brain","x01":"gear","u9p-5":"arrows-left-right","u3p-2":"magic-wand","x02":"waveform","x03":"text-aa","u3p-10":"prohibit","x04":"eye","x05":"translate","x07":"chat-circle-dots","x06":"atom","x36":"robot","u3p-5":"chart-line-up","u3p-6":"tag","u3p-9":"image","u3j-1":"database","x08":"broom","u3j-4":"function","u3j-7":"arrows-clockwise","u3j-8":"chalkboard-teacher","u3j-9":"chart-scatter","u3j-11":"circles-three","u3j-13":"trophy","x17":"warning","u3j-15":"target","u3h-1":"graph","u3h-4":"chat-teardrop-text","u3h-6":"text-t","u3h-7":"cursor","x10":"network","u3h-9":"bounding-box","u3h-12":"sliders-horizontal","x18":"medal","x09":"sparkle","u3h-14":"images","x11":"magnifying-glass","x12":"binoculars","u3h-15":"file-magnifying-glass","u3h-17":"gauge","x35":"hourglass-medium","x38":"copy","u9p-1":"arrows-clockwise","x15":"graph","u9j-1":"funnel","x19":"tree-structure","u9j-4":"tree-structure","u9j-8":"map-pin-line","u9h-1":"folders","u9h-6":"trend-down","u9h-7":"chart-line","u9h-9":"target","x20":"scales","u9h-13":"sliders-horizontal","u9h-14":"bug","u5p-1":"chat-text","u5p-4":"list-checks","u6p-1":"terminal","u6p-4":"thumbs-up","u5j-1":"tree-structure","u5j-4":"clipboard-text","u5j-6":"wrench","u6j-1":"list-bullets","u6j-3":"chat-circle-dots","x13":"robot","u6j-6":"compass","u5h-1":"file-magnifying-glass","u5h-5":"hand-palm","u6h-1":"list-numbers","u6h-3":"microphone","u6h-7":"plugs-connected","u11p-1":"eyes","u7p-1":"seal-check","u7p-4":"pencil-simple-line","u11p-4":"question","u7j-1":"checks","u7j-3":"percent","u7j-6":"quotes","x21":"file-magnifying-glass","x22":"image","u11j-1":"magnifying-glass","x23":"smiley","u11j-3":"clipboard-text","x24":"pen-nib","u7h-1":"chart-bar","u7h-5":"scales","u7h-6":"globe","u7h-7":"certificate","u7h-10":"pencil-line","u11h-1":"link","u11h-4":"shuffle","u11h-7":"warning","u1p-1":"user-check","u1p-3":"lock-key","x25":"microphone-stage","u1p-6":"shield-check","x26":"heart","u1j-1":"handshake","u1j-3":"sign-out","u1j-6":"copyright","x27":"megaphone","x39":"brain","u1h-1":"gavel","u1h-4":"cloud-arrow-up","u1h-7":"scales","x30":"shield-warning","x31":"lock-key-open","x37":"network","u4p-1":"devices","x14":"robot","u4p-4":"scales","u4p-5":"thumbs-up","u2p-1":"wheelchair","u2p-4":"lightning","u2p-6":"warning","u4j-1":"briefcase","u4j-4":"sort-ascending","u4j-6":"cpu","x16":"graphics-card","u2j-1":"bridge","u2j-4":"battery-charging-vertical","u2j-7":"broadcast","u2h-1":"users-three","u2h-3":"share-network","u2h-5":"leaf","u2h-8":"shield-check","u4h-1":"buildings","u4h-3":"shield-checkered","u4h-6":"factory","u10p-1":"puzzle-piece","u10j-1":"flow-arrow","u10j-5":"arrows-clockwise","u10j-6":"share-network","x32":"plugs-connected","x34":"users-three","u10h-1":"bounding-box","u10h-5":"scales","x33":"cloud","u12p-1":"lightbulb","u12p-4":"pencil-ruler","u8p-1":"notebook","u8p-4":"crosshair","u12j-1":"rocket-launch","u12j-5":"test-tube","u8j-1":"chart-bar","x28":"list-checks","u8j-4":"columns","u12h-1":"git-fork","x29":"chart-polar","u12h-5":"broadcast","u8h-1":"bug","u8h-6":"arrows-split"};
const topicPaths={"arrows-clockwise":"\u003cpath opacity=\"0.2\" d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\"/>\u003cpath d=\"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z\"/>","arrows-split":"\u003cpath opacity=\"0.2\" d=\"M192,136v80H64V136l64-64Z\"/>\u003cpath d=\"M229.66,189.66l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L184,196.69V139.31l-56-56-56,56v57.38l18.34-18.35a8,8,0,0,1,11.32,11.32l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L56,196.69V136a8,8,0,0,1,2.34-5.66L120,68.69V24a8,8,0,0,1,16,0V68.69l61.66,61.65A8,8,0,0,1,200,136v60.69l18.34-18.35a8,8,0,0,1,11.32,11.32Z\"/>","atom":"\u003cpath opacity=\"0.2\" d=\"M210.26,210.26c-17.23,17.23-68-5.63-113.46-51.06S28.51,63,45.74,45.74s68,5.63,113.46,51.06S227.49,193,210.26,210.26Z\"/>\u003cpath d=\"M196.12,128c24.65-34.61,37.22-70.38,19.74-87.86S162.61,35.23,128,59.88C93.39,35.23,57.62,22.66,40.14,40.14S35.23,93.39,59.88,128c-24.65,34.61-37.22,70.38-19.74,87.86h0c5.63,5.63,13.15,8.14,21.91,8.14,18.48,0,42.48-11.17,66-27.88C151.47,212.83,175.47,224,194,224c8.76,0,16.29-2.52,21.91-8.14h0C233.34,198.38,220.77,162.61,196.12,128Zm8.43-76.55c7.64,7.64,2.48,32.4-18.52,63.28a300.33,300.33,0,0,0-21.19-23.57A300.33,300.33,0,0,0,141.27,70C172.15,49,196.91,43.8,204.55,51.45ZM176.29,128a289.14,289.14,0,0,1-22.76,25.53A289.14,289.14,0,0,1,128,176.29a289.14,289.14,0,0,1-25.53-22.76A289.14,289.14,0,0,1,79.71,128,298.62,298.62,0,0,1,128,79.71a289.14,289.14,0,0,1,25.53,22.76A289.14,289.14,0,0,1,176.29,128ZM51.45,51.45c2.2-2.21,5.83-3.35,10.62-3.35C73.89,48.1,92.76,55,114.72,70A304,304,0,0,0,91.16,91.16,300.33,300.33,0,0,0,70,114.73C49,83.85,43.81,59.09,51.45,51.45Zm0,153.1C43.81,196.91,49,172.15,70,141.27a300.33,300.33,0,0,0,21.19,23.57A304.18,304.18,0,0,0,114.73,186C83.85,207,59.09,212.2,51.45,204.55Zm153.1,0c-7.64,7.65-32.4,2.48-63.28-18.52a304.18,304.18,0,0,0,23.57-21.19A300.33,300.33,0,0,0,186,141.27C207,172.15,212.19,196.91,204.55,204.55ZM140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Z\"/>","battery-charging-vertical":"\u003cpath opacity=\"0.2\" d=\"M192,56V224a16,16,0,0,1-16,16H80a16,16,0,0,1-16-16V56A16,16,0,0,1,80,40h96A16,16,0,0,1,192,56Z\"/>\u003cpath d=\"M150.81,131.79a8,8,0,0,1,.35,7.79l-16,32a8,8,0,0,1-14.32-7.16L131.06,144H112a8,8,0,0,1-7.16-11.58l16-32a8,8,0,1,1,14.32,7.16L124.94,128H144A8,8,0,0,1,150.81,131.79ZM96,16h64a8,8,0,0,0,0-16H96a8,8,0,0,0,0,16ZM200,56V224a24,24,0,0,1-24,24H80a24,24,0,0,1-24-24V56A24,24,0,0,1,80,32h96A24,24,0,0,1,200,56Zm-16,0a8,8,0,0,0-8-8H80a8,8,0,0,0-8,8V224a8,8,0,0,0,8,8h96a8,8,0,0,0,8-8Z\"/>","binoculars":"\u003cpath opacity=\"0.2\" d=\"M104,168a40,40,0,1,1-40-40A40,40,0,0,1,104,168Zm88-40a40,40,0,1,0,40,40A40,40,0,0,0,192,128Z\"/>\u003cpath d=\"M237.2,151.87v0a47.1,47.1,0,0,0-2.35-5.45L193.26,51.8a7.82,7.82,0,0,0-1.66-2.44,32,32,0,0,0-45.26,0A8,8,0,0,0,144,55V80H112V55a8,8,0,0,0-2.34-5.66,32,32,0,0,0-45.26,0,7.82,7.82,0,0,0-1.66,2.44L21.15,146.4a47.1,47.1,0,0,0-2.35,5.45v0A48,48,0,1,0,112,168V96h32v72a48,48,0,1,0,93.2-16.13ZM76.71,59.75a16,16,0,0,1,19.29-1v73.51a47.9,47.9,0,0,0-46.79-9.92ZM64,200a32,32,0,1,1,32-32A32,32,0,0,1,64,200ZM160,58.74a16,16,0,0,1,19.29,1l27.5,62.58A47.9,47.9,0,0,0,160,132.25ZM192,200a32,32,0,1,1,32-32A32,32,0,0,1,192,200Z\"/>","bounding-box":"\u003cpath opacity=\"0.2\" d=\"M216,48V80a8,8,0,0,1-8,8H176a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8h32A8,8,0,0,1,216,48ZM80,40H48a8,8,0,0,0-8,8V80a8,8,0,0,0,8,8H80a8,8,0,0,0,8-8V48A8,8,0,0,0,80,40ZM208,168H176a8,8,0,0,0-8,8v32a8,8,0,0,0,8,8h32a8,8,0,0,0,8-8V176A8,8,0,0,0,208,168ZM80,168H48a8,8,0,0,0-8,8v32a8,8,0,0,0,8,8H80a8,8,0,0,0,8-8V176A8,8,0,0,0,80,168Z\"/>\u003cpath d=\"M208,96a16,16,0,0,0,16-16V48a16,16,0,0,0-16-16H176a16,16,0,0,0-16,16v8H96V48A16,16,0,0,0,80,32H48A16,16,0,0,0,32,48V80A16,16,0,0,0,48,96h8v64H48a16,16,0,0,0-16,16v32a16,16,0,0,0,16,16H80a16,16,0,0,0,16-16v-8h64v8a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16V176a16,16,0,0,0-16-16h-8V96ZM176,48h32V80H176ZM48,48H80V63.9a.51.51,0,0,0,0,.2V80H48ZM80,208H48V176H80v15.9a.51.51,0,0,0,0,.2V208Zm128,0H176V176h32Zm-24-48h-8a16,16,0,0,0-16,16v8H96v-8a16,16,0,0,0-16-16H72V96h8A16,16,0,0,0,96,80V72h64v8a16,16,0,0,0,16,16h8Z\"/>","bridge":"\u003cpath opacity=\"0.2\" d=\"M232,168H24V115.35A64,64,0,0,0,64,56a64,64,0,0,0,128,0,64,64,0,0,0,40,59.35Z\"/>\u003cpath d=\"M232,160H200V101.34a71.89,71.89,0,0,0,29,21.42,8,8,0,0,0,6-14.83A55.78,55.78,0,0,1,200,56a8,8,0,0,0-16,0A56,56,0,0,1,72,56a8,8,0,0,0-16,0,55.78,55.78,0,0,1-35,51.93,8,8,0,0,0,6,14.83,71.89,71.89,0,0,0,29-21.42V160H24a8,8,0,0,0,0,16H56v24a8,8,0,0,0,16,0V176H184v24a8,8,0,0,0,16,0V176h32a8,8,0,0,0,0-16Zm-88-33.8V160H112V126.2a72,72,0,0,0,32,0Zm-72-25a72.47,72.47,0,0,0,24,19.27V160H72ZM160,160V120.48a72.47,72.47,0,0,0,24-19.27V160Z\"/>","briefcase":"\u003cpath opacity=\"0.2\" d=\"M224,118.31V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V118.31h0A191.14,191.14,0,0,0,128,144,191.08,191.08,0,0,0,224,118.31Z\"/>\u003cpath d=\"M104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112ZM232,72V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56H80V48a24,24,0,0,1,24-24h48a24,24,0,0,1,24,24v8h40A16,16,0,0,1,232,72ZM96,56h64V48a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8ZM40,72v41.62A184.07,184.07,0,0,0,128,136a184,184,0,0,0,88-22.39V72ZM216,200V131.63A200.25,200.25,0,0,1,128,152a200.19,200.19,0,0,1-88-20.36V200H216Z\"/>","broadcast":"\u003cpath opacity=\"0.2\" d=\"M160,128a32,32,0,1,1-32-32A32,32,0,0,1,160,128Z\"/>\u003cpath d=\"M128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,152Zm73.71,7.14a80,80,0,0,1-14.08,22.2,8,8,0,0,1-11.92-10.67,63.95,63.95,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67,80.08,80.08,0,0,1,14.08,84.47ZM69,103.09a64,64,0,0,0,11.26,67.58,8,8,0,0,1-11.92,10.67,79.93,79.93,0,0,1,0-106.67A8,8,0,1,1,80.29,85.34,63.77,63.77,0,0,0,69,103.09ZM248,128a119.58,119.58,0,0,1-34.29,84,8,8,0,1,1-11.42-11.2,103.9,103.9,0,0,0,0-145.56A8,8,0,1,1,213.71,44,119.58,119.58,0,0,1,248,128ZM53.71,200.78A8,8,0,1,1,42.29,212a119.87,119.87,0,0,1,0-168,8,8,0,1,1,11.42,11.2,103.9,103.9,0,0,0,0,145.56Z\"/>","broom":"\u003cpath opacity=\"0.2\" d=\"M192.8,165.12,43.93,105.57A110.88,110.88,0,0,1,61.47,82.38a8,8,0,0,1,8.67-1.81L95.52,90.85a16,16,0,0,0,20.82-9l21-53.1c4.15-10,15.47-15.33,25.63-11.53a20,20,0,0,1,11.51,26.39L153.13,96.71a16,16,0,0,0,8.93,20.75L187,127.3a8,8,0,0,1,5,7.43V152A104.58,104.58,0,0,0,192.8,165.12Z\"/>\u003cpath d=\"M235.5,216.81c-22.56-11-35.5-34.58-35.5-64.8V134.73a15.94,15.94,0,0,0-10.09-14.87L165,110a8,8,0,0,1-4.48-10.34l21.32-53a28,28,0,0,0-16.1-37,28.14,28.14,0,0,0-35.82,16,.61.61,0,0,0,0,.12L108.9,79a8,8,0,0,1-10.37,4.49L73.11,73.14A15.89,15.89,0,0,0,55.74,76.8C34.68,98.45,24,123.75,24,152a111.45,111.45,0,0,0,31.18,77.53A8,8,0,0,0,61,232H232a8,8,0,0,0,3.5-15.19ZM67.14,88l25.41,10.3a24,24,0,0,0,31.23-13.45l21-53c2.56-6.11,9.47-9.27,15.43-7a12,12,0,0,1,6.88,15.92L145.69,93.76a24,24,0,0,0,13.43,31.14L184,134.73V152c0,.33,0,.66,0,1L55.77,101.71A108.84,108.84,0,0,1,67.14,88Zm48,128a87.53,87.53,0,0,1-24.34-42,8,8,0,0,0-15.49,4,105.16,105.16,0,0,0,18.36,38H64.44A95.54,95.54,0,0,1,40,152a85.9,85.9,0,0,1,7.73-36.29l137.8,55.12c3,18,10.56,33.48,21.89,45.16Z\"/>","bug":"\u003cpath opacity=\"0.2\" d=\"M208,128v16a80,80,0,0,1-160,0V128Z\"/>\u003cpath d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/>","buildings":"\u003cpath opacity=\"0.2\" d=\"M136,32V216H40V85.35a8,8,0,0,1,3.56-6.66l80-53.33A8,8,0,0,1,136,32Z\"/>\u003cpath d=\"M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z\"/>","certificate":"\u003cpath opacity=\"0.2\" d=\"M224,56V90.06h0a44,44,0,1,0-56,67.88h0V192H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\"/>\u003cpath d=\"M128,136a8,8,0,0,1-8,8H72a8,8,0,0,1,0-16h48A8,8,0,0,1,128,136Zm-8-40H72a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16Zm112,65.47V224A8,8,0,0,1,220,231l-24-13.74L172,231A8,8,0,0,1,160,224V200H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216a16,16,0,0,1,16,16V86.53a51.88,51.88,0,0,1,0,74.94ZM160,184V161.47A52,52,0,0,1,216,76V56H40V184Zm56-12a51.88,51.88,0,0,1-40,0v38.22l16-9.16a8,8,0,0,1,7.94,0l16,9.16Zm16-48a36,36,0,1,0-36,36A36,36,0,0,0,232,124Z\"/>","chalkboard-teacher":"\u003cpath opacity=\"0.2\" d=\"M192,80v96H104a32,32,0,1,0-32-32H64V80Z\"/>\u003cpath d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H53.39a8,8,0,0,0,7.23-4.57,48,48,0,0,1,86.76,0,8,8,0,0,0,7.23,4.57H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM80,144a24,24,0,1,1,24,24A24,24,0,0,1,80,144Zm136,56H159.43a64.39,64.39,0,0,0-28.83-26.16,40,40,0,1,0-53.2,0A64.39,64.39,0,0,0,48.57,200H40V56H216ZM56,96V80a8,8,0,0,1,8-8H192a8,8,0,0,1,8,8v96a8,8,0,0,1-8,8H176a8,8,0,0,1,0-16h8V88H72v8a8,8,0,0,1-16,0Z\"/>","chart-bar":"\u003cpath opacity=\"0.2\" d=\"M208,40V208H152V40Z\"/>\u003cpath d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"/>","chart-line":"\u003cpath opacity=\"0.2\" d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\"/>\u003cpath d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0v94.37L90.73,98a8,8,0,0,1,10.07-.38l58.81,44.11L218.73,90a8,8,0,1,1,10.54,12l-64,56a8,8,0,0,1-10.07.38L96.39,114.29,40,163.63V200H224A8,8,0,0,1,232,208Z\"/>","chart-polar":"\u003cpath opacity=\"0.2\" d=\"M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z\"/>\u003cpath d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm87.63,96H191.48A64.1,64.1,0,0,0,136,64.52V40.37A88.13,88.13,0,0,1,215.63,120ZM120,120H80.68A48.09,48.09,0,0,1,120,80.68Zm0,16v39.32A48.09,48.09,0,0,1,80.68,136Zm16,0h39.32A48.09,48.09,0,0,1,136,175.32Zm0-16V80.68A48.09,48.09,0,0,1,175.32,120ZM120,40.37V64.52A64.1,64.1,0,0,0,64.52,120H40.37A88.13,88.13,0,0,1,120,40.37ZM40.37,136H64.52A64.1,64.1,0,0,0,120,191.48v24.15A88.13,88.13,0,0,1,40.37,136ZM136,215.63V191.48A64.1,64.1,0,0,0,191.48,136h24.15A88.13,88.13,0,0,1,136,215.63Z\"/>","chart-scatter":"\u003cpath opacity=\"0.2\" d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\"/>\u003cpath d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V200H224A8,8,0,0,1,232,208ZM132,160a12,12,0,1,0-12-12A12,12,0,0,0,132,160Zm-24-56A12,12,0,1,0,96,92,12,12,0,0,0,108,104ZM76,176a12,12,0,1,0-12-12A12,12,0,0,0,76,176Zm96-48a12,12,0,1,0-12-12A12,12,0,0,0,172,128Zm24-40a12,12,0,1,0-12-12A12,12,0,0,0,196,88Zm-20,76a12,12,0,1,0,12-12A12,12,0,0,0,176,164Z\"/>","chat-circle-dots":"\u003cpath opacity=\"0.2\" d=\"M224,128A96,96,0,0,1,79.93,211.11h0L42.54,223.58a8,8,0,0,1-10.12-10.12l12.47-37.39h0A96,96,0,1,1,224,128Z\"/>\u003cpath d=\"M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-4-1.08,7.85,7.85,0,0,0-2.53.42L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Zm12-88a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm-44,0a12,12,0,1,1-12-12A12,12,0,0,1,96,128Zm88,0a12,12,0,1,1-12-12A12,12,0,0,1,184,128Z\"/>","chat-teardrop-text":"\u003cpath opacity=\"0.2\" d=\"M224,124h0a92,92,0,0,1-92,92H48a8,8,0,0,1-8-8V124a92,92,0,0,1,92-92h0A92,92,0,0,1,224,124Z\"/>\u003cpath d=\"M172,112a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h68A8,8,0,0,1,172,112Zm-8,24H96a8,8,0,0,0,0,16h68a8,8,0,0,0,0-16Zm68-12A100.11,100.11,0,0,1,132,224H48a16,16,0,0,1-16-16V124a100,100,0,0,1,200,0Zm-16,0a84,84,0,0,0-168,0v84h84A84.09,84.09,0,0,0,216,124Z\"/>","chat-text":"\u003cpath opacity=\"0.2\" d=\"M224,64V192a8,8,0,0,1-8,8H80L45.15,230.11A8,8,0,0,1,32,224V64a8,8,0,0,1,8-8H216A8,8,0,0,1,224,64Z\"/>\u003cpath d=\"M216,48H40A16,16,0,0,0,24,64V224a15.85,15.85,0,0,0,9.24,14.5A16.13,16.13,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48ZM40,224h0ZM216,192H80a8,8,0,0,0-5.23,1.95L40,224V64H216ZM88,112a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm0,32a8,8,0,0,1,8-8h64a8,8,0,1,1,0,16H96A8,8,0,0,1,88,144Z\"/>","checks":"\u003cpath opacity=\"0.2\" d=\"M240,64V192a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V64A16,16,0,0,1,32,48H224A16,16,0,0,1,240,64Z\"/>\u003cpath d=\"M149.61,85.71l-89.6,88a8,8,0,0,1-11.22,0L10.39,136a8,8,0,1,1,11.22-11.41L54.4,156.79l84-82.5a8,8,0,1,1,11.22,11.42Zm96.1-11.32a8,8,0,0,0-11.32-.1l-84,82.5-18.83-18.5a8,8,0,0,0-11.21,11.42l24.43,24a8,8,0,0,0,11.22,0l89.6-88A8,8,0,0,0,245.71,74.39Z\"/>","circles-three":"\u003cpath opacity=\"0.2\" d=\"M128,112a36,36,0,1,1,36-36A36,36,0,0,1,128,112Zm60,24a36,36,0,1,0,36,36A36,36,0,0,0,188,136ZM68,136a36,36,0,1,0,36,36A36,36,0,0,0,68,136Z\"/>\u003cpath d=\"M172,76a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,76Zm-44,28a28,28,0,1,1,28-28A28,28,0,0,1,128,104Zm60,24a44,44,0,1,0,44,44A44.05,44.05,0,0,0,188,128Zm0,72a28,28,0,1,1,28-28A28,28,0,0,1,188,200ZM68,128a44,44,0,1,0,44,44A44.05,44.05,0,0,0,68,128Zm0,72a28,28,0,1,1,28-28A28,28,0,0,1,68,200Z\"/>","clipboard-text":"\u003cpath opacity=\"0.2\" d=\"M208,48V216a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8H96a39.83,39.83,0,0,0-8,24v8h80V64a39.83,39.83,0,0,0-8-24h40A8,8,0,0,1,208,48Z\"/>\u003cpath d=\"M168,152a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,152Zm-8-40H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm56-64V216a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V48A16,16,0,0,1,56,32H92.26a47.92,47.92,0,0,1,71.48,0H200A16,16,0,0,1,216,48ZM96,64h64a32,32,0,0,0-64,0ZM200,48H173.25A47.93,47.93,0,0,1,176,64v8a8,8,0,0,1-8,8H88a8,8,0,0,1-8-8V64a47.93,47.93,0,0,1,2.75-16H56V216H200Z\"/>","cloud":"\u003cpath opacity=\"0.2\" d=\"M240,128a80,80,0,0,1-80,80H72A56,56,0,1,1,85.92,97.74l0,.1A80,80,0,0,1,240,128Z\"/>\u003cpath d=\"M160,40A88.09,88.09,0,0,0,81.29,88.67,64,64,0,1,0,72,216h88a88,88,0,0,0,0-176Zm0,160H72a48,48,0,0,1,0-96c1.1,0,2.2,0,3.29.11A88,88,0,0,0,72,128a8,8,0,0,0,16,0,72,72,0,1,1,72,72Z\"/>","cloud-arrow-up":"\u003cpath opacity=\"0.2\" d=\"M240,128a80,80,0,0,1-80,80H72A56,56,0,1,1,85.92,97.74l0,.1A80,80,0,0,1,240,128Z\"/>\u003cpath d=\"M178.34,165.66,160,147.31V208a8,8,0,0,1-16,0V147.31l-18.34,18.35a8,8,0,0,1-11.32-11.32l32-32a8,8,0,0,1,11.32,0l32,32a8,8,0,0,1-11.32,11.32ZM160,40A88.08,88.08,0,0,0,81.29,88.68,64,64,0,1,0,72,216h40a8,8,0,0,0,0-16H72a48,48,0,0,1,0-96c1.1,0,2.2,0,3.29.12A88,88,0,0,0,72,128a8,8,0,0,0,16,0,72,72,0,1,1,100.8,66,8,8,0,0,0,3.2,15.34,7.9,7.9,0,0,0,3.2-.68A88,88,0,0,0,160,40Z\"/>","columns":"\u003cpath opacity=\"0.2\" d=\"M112,48V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8h40A8,8,0,0,1,112,48Zm80-8H152a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8h40a8,8,0,0,0,8-8V48A8,8,0,0,0,192,40Z\"/>\u003cpath d=\"M104,32H64A16,16,0,0,0,48,48V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Zm0,176H64V48h40ZM192,32H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Zm0,176H152V48h40Z\"/>","compass":"\u003cpath opacity=\"0.2\" d=\"M128,32a96,96,0,1,0,96,96A96,96,0,0,0,128,32Zm16,112L80,176l32-64,64-32Z\"/>\u003cpath d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z\"/>","copyright":"\u003cpath opacity=\"0.2\" d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\"/>\u003cpath d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM96,128a32,32,0,0,0,57.6,19.2,8,8,0,0,1,12.8,9.61,48,48,0,1,1,0-57.62,8,8,0,0,1-12.8,9.61A32,32,0,0,0,96,128Z\"/>","cursor":"\u003cpath opacity=\"0.2\" d=\"M213.66,201,201,213.66a8,8,0,0,1-11.31,0l-51.31-51.31a8,8,0,0,0-13,2.46l-17.82,46.41a8,8,0,0,1-14.85-.71L40.41,50.44a8,8,0,0,1,10-10L210.51,92.68a8,8,0,0,1,.71,14.85l-46.41,17.82a8,8,0,0,0-2.46,13l51.31,51.31A8,8,0,0,1,213.66,201Z\"/>\u003cpath d=\"M168,132.69,214.08,115l.33-.13A16,16,0,0,0,213,85.07L52.92,32.8A15.95,15.95,0,0,0,32.8,52.92L85.07,213a15.82,15.82,0,0,0,14.41,11l.78,0a15.84,15.84,0,0,0,14.61-9.59l.13-.33L132.69,168,184,219.31a16,16,0,0,0,22.63,0l12.68-12.68a16,16,0,0,0,0-22.63ZM195.31,208,144,156.69a16,16,0,0,0-26,4.93c0,.11-.09.22-.13.32l-17.65,46L48,48l159.85,52.2-45.95,17.64-.32.13a16,16,0,0,0-4.93,26h0L208,195.31Z\"/>","database":"\u003cpath opacity=\"0.2\" d=\"M216,80c0,26.51-39.4,48-88,48S40,106.51,40,80s39.4-48,88-48S216,53.49,216,80Z\"/>\u003cpath d=\"M128,24C74.17,24,32,48.6,32,80v96c0,31.4,42.17,56,96,56s96-24.6,96-56V80C224,48.6,181.83,24,128,24Zm80,104c0,9.62-7.88,19.43-21.61,26.92C170.93,163.35,150.19,168,128,168s-42.93-4.65-58.39-13.08C55.88,147.43,48,137.62,48,128V111.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64ZM69.61,53.08C85.07,44.65,105.81,40,128,40s42.93,4.65,58.39,13.08C200.12,60.57,208,70.38,208,80s-7.88,19.43-21.61,26.92C170.93,115.35,150.19,120,128,120s-42.93-4.65-58.39-13.08C55.88,99.43,48,89.62,48,80S55.88,60.57,69.61,53.08ZM186.39,202.92C170.93,211.35,150.19,216,128,216s-42.93-4.65-58.39-13.08C55.88,195.43,48,185.62,48,176V159.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64V176C208,185.62,200.12,195.43,186.39,202.92Z\"/>","devices":"\u003cpath opacity=\"0.2\" d=\"M200,64V80H176a16,16,0,0,0-16,16v80H40a16,16,0,0,1-16-16V64A16,16,0,0,1,40,48H184A16,16,0,0,1,200,64Z\"/>\u003cpath d=\"M224,72H208V64a24,24,0,0,0-24-24H40A24,24,0,0,0,16,64v96a24,24,0,0,0,24,24H152v8a24,24,0,0,0,24,24h48a24,24,0,0,0,24-24V96A24,24,0,0,0,224,72ZM40,168a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H184a8,8,0,0,1,8,8v8H176a24,24,0,0,0-24,24v72Zm192,24a8,8,0,0,1-8,8H176a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8Zm-96,16a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h40A8,8,0,0,1,136,208Zm80-96a8,8,0,0,1-8,8H192a8,8,0,0,1,0-16h16A8,8,0,0,1,216,112Z\"/>","eye":"\u003cpath opacity=\"0.2\" d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"/>\u003cpath d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"/>","eyes":"\u003cpath opacity=\"0.2\" d=\"M80,128a24,24,0,1,1-24-24A24,24,0,0,1,80,128Zm72-24a24,24,0,1,0,24,24A24,24,0,0,0,152,104Z\"/>\u003cpath d=\"M176,32c-20.61,0-38.28,18.16-48,45.85C118.28,50.16,100.61,32,80,32c-31.4,0-56,42.17-56,96s24.6,96,56,96c20.61,0,38.28-18.16,48-45.85,9.72,27.69,27.39,45.85,48,45.85,31.4,0,56-42.17,56-96S207.4,32,176,32ZM106.92,186.39C99.43,200.12,89.62,208,80,208s-19.43-7.88-26.92-21.61a104.81,104.81,0,0,1-10.24-29.23,32,32,0,1,0,0-58.32A104.81,104.81,0,0,1,53.08,69.61C60.57,55.88,70.38,48,80,48s19.43,7.88,26.92,21.61C115.35,85.07,120,105.81,120,128S115.35,170.93,106.92,186.39ZM40,128a16,16,0,1,1,16,16A16,16,0,0,1,40,128Zm162.92,58.39C195.43,200.12,185.62,208,176,208s-19.43-7.88-26.92-21.61a104.81,104.81,0,0,1-10.24-29.23,32,32,0,1,0,0-58.32,104.81,104.81,0,0,1,10.24-29.23C156.57,55.88,166.38,48,176,48s19.43,7.88,26.92,21.61C211.35,85.07,216,105.81,216,128S211.35,170.93,202.92,186.39ZM136,128a16,16,0,1,1,16,16A16,16,0,0,1,136,128Z\"/>","factory":"\u003cpath opacity=\"0.2\" d=\"M216,136v80H40V88l64,48V88l64,48Z\"/>\u003cpath d=\"M116,176a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h28A8,8,0,0,1,116,176Zm60-8H148a8,8,0,0,0,0,16h28a8,8,0,0,0,0-16Zm64,48a8,8,0,0,1-8,8H24a8,8,0,0,1,0-16h8V88a8,8,0,0,1,12.8-6.4L96,120V88a8,8,0,0,1,12.8-6.4l38.74,29.05L159.1,29.74A16.08,16.08,0,0,1,174.94,16h18.12A16.08,16.08,0,0,1,208.9,29.74l15,105.13s.08.78.08,1.13v72h8A8,8,0,0,1,240,216Zm-77.86-94.4,8.53,6.4h36.11L193.06,32H174.94ZM48,208H208V144H168a8,8,0,0,1-4.8-1.6l-14.4-10.8,0,0L112,104v32a8,8,0,0,1-12.8,6.4L48,104Z\"/>","file-magnifying-glass":"\u003cpath opacity=\"0.2\" d=\"M208,88H152V32Z\"/>\u003cpath d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-45.54-48.85a36.05,36.05,0,1,0-11.31,11.31l11.19,11.2a8,8,0,0,0,11.32-11.32ZM104,148a20,20,0,1,1,20,20A20,20,0,0,1,104,148Z\"/>","flow-arrow":"\u003cpath opacity=\"0.2\" d=\"M80,176a32,32,0,1,1-32-32A32,32,0,0,1,80,176Z\"/>\u003cpath d=\"M245.66,74.34l-32-32a8,8,0,0,0-11.32,11.32L220.69,72H208c-49.33,0-61.05,28.12-71.38,52.92-9.38,22.51-16.92,40.59-49.48,42.84a40,40,0,1,0,.1,16c43.26-2.65,54.34-29.15,64.14-52.69C161.41,107,169.33,88,208,88h12.69l-18.35,18.34a8,8,0,0,0,11.32,11.32l32-32A8,8,0,0,0,245.66,74.34ZM48,200a24,24,0,1,1,24-24A24,24,0,0,1,48,200Z\"/>","folders":"\u003cpath opacity=\"0.2\" d=\"M232,80v88.89a7.11,7.11,0,0,1-7.11,7.11H200V112a8,8,0,0,0-8-8H120L90.13,81.6a8,8,0,0,0-4.8-1.6H64V56a8,8,0,0,1,8-8h45.33a8,8,0,0,1,4.8,1.6L152,72h72A8,8,0,0,1,232,80Z\"/>\u003cpath d=\"M224,64H154.67L126.93,43.2a16.12,16.12,0,0,0-9.6-3.2H72A16,16,0,0,0,56,56V72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H192.89A15.13,15.13,0,0,0,208,200.89V184h16.89A15.13,15.13,0,0,0,240,168.89V80A16,16,0,0,0,224,64ZM192,200H40V88H85.33l29.87,22.4A8,8,0,0,0,120,112h72Zm32-32H208V112a16,16,0,0,0-16-16H122.67L94.93,75.2a16.12,16.12,0,0,0-9.6-3.2H72V56h45.33L147.2,78.4A8,8,0,0,0,152,80h72Z\"/>","function":"\u003cpath opacity=\"0.2\" d=\"M200,40V200a16,16,0,0,1-16,16H56V56A16,16,0,0,1,72,40Z\"/>\u003cpath d=\"M208,40a8,8,0,0,1-8,8H170.71a24,24,0,0,0-23.62,19.71L137.59,120H184a8,8,0,0,1,0,16H134.68l-10,55.16A40,40,0,0,1,85.29,224H56a8,8,0,0,1,0-16H85.29a24,24,0,0,0,23.62-19.71l9.5-52.29H72a8,8,0,0,1,0-16h49.32l10-55.16A40,40,0,0,1,170.71,32H200A8,8,0,0,1,208,40Z\"/>","funnel":"\u003cpath opacity=\"0.2\" d=\"M221.9,61.38,152,136v58.65a8,8,0,0,1-3.56,6.66l-32,21.33A8,8,0,0,1,104,216V136L34.1,61.38A8,8,0,0,1,40,48H216A8,8,0,0,1,221.9,61.38Z\"/>\u003cpath d=\"M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z\"/>","gauge":"\u003cpath opacity=\"0.2\" d=\"M232,152v24a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V153.13C24,95.65,70.15,48.2,127.63,48A104,104,0,0,1,232,152Z\"/>\u003cpath d=\"M207.06,72.67A111.24,111.24,0,0,0,128,40h-.4C66.07,40.21,16,91,16,153.13V176a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V152A111.25,111.25,0,0,0,207.06,72.67ZM224,176H119.71l54.76-75.3a8,8,0,0,0-12.94-9.42L99.92,176H32V153.13c0-3.08.15-6.12.43-9.13H56a8,8,0,0,0,0-16H35.27c10.32-38.86,44-68.24,84.73-71.66V80a8,8,0,0,0,16,0V56.33A96.14,96.14,0,0,1,221,128H200a8,8,0,0,0,0,16h23.67c.21,2.65.33,5.31.33,8Z\"/>","gavel":"\u003cpath opacity=\"0.2\" d=\"M149.66,45.66l-64,64a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,0-11.32l64-64a8,8,0,0,1,11.32,0l16,16A8,8,0,0,1,149.66,45.66Zm88,76.68-16-16a8,8,0,0,0-11.32,0l-64,64a8,8,0,0,0,0,11.32l16,16a8,8,0,0,0,11.32,0l64-64A8,8,0,0,0,237.66,122.34Z\"/>\u003cpath d=\"M243.32,116.69l-16-16a16,16,0,0,0-20.84-1.53L156.84,49.52a16,16,0,0,0-1.52-20.84l-16-16a16,16,0,0,0-22.63,0l-64,64a16,16,0,0,0,0,22.63l16,16a16,16,0,0,0,20.83,1.52L96.69,124,31.31,189.38A25,25,0,0,0,66.63,224.7L132,159.32l7.17,7.16a16,16,0,0,0,1.52,20.84l16,16a16,16,0,0,0,22.63,0l64-64A16,16,0,0,0,243.32,116.69ZM80,104,64,88l64-64,16,16ZM55.32,213.38a9,9,0,0,1-12.69,0,9,9,0,0,1,0-12.68L108,135.32,120.69,148ZM101,105.66,145.66,61,195,110.34,150.35,155ZM168,192l-16-16,4-4h0l56-56h0l4-4,16,16Z\"/>","gear":"\u003cpath opacity=\"0.2\" d=\"M207.86,123.18l16.78-21a99.14,99.14,0,0,0-10.07-24.29l-26.7-3a81,81,0,0,0-6.81-6.81l-3-26.71a99.43,99.43,0,0,0-24.3-10l-21,16.77a81.59,81.59,0,0,0-9.64,0l-21-16.78A99.14,99.14,0,0,0,77.91,41.43l-3,26.7a81,81,0,0,0-6.81,6.81l-26.71,3a99.43,99.43,0,0,0-10,24.3l16.77,21a81.59,81.59,0,0,0,0,9.64l-16.78,21a99.14,99.14,0,0,0,10.07,24.29l26.7,3a81,81,0,0,0,6.81,6.81l3,26.71a99.43,99.43,0,0,0,24.3,10l21-16.77a81.59,81.59,0,0,0,9.64,0l21,16.78a99.14,99.14,0,0,0,24.29-10.07l3-26.7a81,81,0,0,0,6.81-6.81l26.71-3a99.43,99.43,0,0,0,10-24.3l-16.77-21A81.59,81.59,0,0,0,207.86,123.18ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\"/>\u003cpath d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.6,107.6,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.29,107.29,0,0,0-26.25-10.86,8,8,0,0,0-7.06,1.48L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.6,107.6,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8.06,8.06,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8.06,8.06,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z\"/>","git-fork":"\u003cpath opacity=\"0.2\" d=\"M88,64A24,24,0,1,1,64,40,24,24,0,0,1,88,64ZM192,40a24,24,0,1,0,24,24A24,24,0,0,0,192,40Z\"/>\u003cpath d=\"M224,64a32,32,0,1,0-40,31v17a8,8,0,0,1-8,8H80a8,8,0,0,1-8-8V95a32,32,0,1,0-16,0v17a24,24,0,0,0,24,24h40v25a32,32,0,1,0,16,0V136h40a24,24,0,0,0,24-24V95A32.06,32.06,0,0,0,224,64ZM48,64A16,16,0,1,1,64,80,16,16,0,0,1,48,64Zm96,128a16,16,0,1,1-16-16A16,16,0,0,1,144,192ZM192,80a16,16,0,1,1,16-16A16,16,0,0,1,192,80Z\"/>","graphics-card":"\u003cpath opacity=\"0.2\" d=\"M232,56H16V184H232a8,8,0,0,0,8-8V64A8,8,0,0,0,232,56ZM80,152a32,32,0,1,1,32-32A32,32,0,0,1,80,152Zm96,0a32,32,0,1,1,32-32A32,32,0,0,1,176,152Z\"/>\u003cpath d=\"M232,48H16a8,8,0,0,0-8,8V208a8,8,0,0,0,16,0V192H40v16a8,8,0,0,0,16,0V192H72v16a8,8,0,0,0,16,0V192h16v16a8,8,0,0,0,16,0V192H232a16,16,0,0,0,16-16V64A16,16,0,0,0,232,48Zm0,128H24V64H232Zm-56-16a40,40,0,1,0-40-40A40,40,0,0,0,176,160Zm-24-40a23.74,23.74,0,0,1,2.35-10.34l32,32A23.74,23.74,0,0,1,176,144,24,24,0,0,1,152,120Zm48,0a23.74,23.74,0,0,1-2.35,10.34l-32-32A23.74,23.74,0,0,1,176,96,24,24,0,0,1,200,120ZM80,160a40,40,0,1,0-40-40A40,40,0,0,0,80,160ZM56,120a23.74,23.74,0,0,1,2.35-10.34l32,32A23.74,23.74,0,0,1,80,144,24,24,0,0,1,56,120Zm48,0a23.74,23.74,0,0,1-2.35,10.34l-32-32A23.74,23.74,0,0,1,80,96,24,24,0,0,1,104,120Z\"/>","hand-palm":"\u003cpath opacity=\"0.2\" d=\"M208,116v36a80,80,0,0,1-160,0V76a20,20,0,0,1,40,0V44a20,20,0,0,1,40,0V60a20,20,0,0,1,40,0v56a20,20,0,0,1,40,0Z\"/>\u003cpath d=\"M188,88a27.75,27.75,0,0,0-12,2.71V60a28,28,0,0,0-41.36-24.6A28,28,0,0,0,80,44v6.71A27.75,27.75,0,0,0,68,48,28,28,0,0,0,40,76v76a88,88,0,0,0,176,0V116A28,28,0,0,0,188,88Zm12,64a72,72,0,0,1-144,0V76a12,12,0,0,1,24,0v44a8,8,0,0,0,16,0V44a12,12,0,0,1,24,0v68a8,8,0,0,0,16,0V60a12,12,0,0,1,24,0v68.67A48.08,48.08,0,0,0,120,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,8-8V116a12,12,0,0,1,24,0Z\"/>","handshake":"\u003cpath opacity=\"0.2\" d=\"M200,152l-40,40L96,176,40,136,72.68,70.63,128,56l55.32,14.63L183.6,72H144L98.34,116.29a8,8,0,0,0,1.38,12.42C117.23,139.9,141,139.13,160,120Z\"/>\u003cpath d=\"M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l55.07-55.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41ZM41.53,64,62,74.22,36.43,125.27,16,115.06Zm116,119.13L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm62-57.87-25.52-51L214.47,64,240,115.06Zm-87.75,92.67a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z\"/>","heart":"\u003cpath opacity=\"0.2\" d=\"M232,102c0,66-104,122-104,122S24,168,24,102A54,54,0,0,1,78,48c22.59,0,41.94,12.31,50,32,8.06-19.69,27.41-32,50-32A54,54,0,0,1,232,102Z\"/>\u003cpath d=\"M178,40c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40a62.07,62.07,0,0,0-62,62c0,70,103.79,126.66,108.21,129a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102A62.07,62.07,0,0,0,178,40ZM128,214.8C109.74,204.16,32,155.69,32,102A46.06,46.06,0,0,1,78,56c19.45,0,35.78,10.36,42.6,27a8,8,0,0,0,14.8,0c6.82-16.67,23.15-27,42.6-27a46.06,46.06,0,0,1,46,46C224,155.61,146.24,204.15,128,214.8Z\"/>","hourglass-medium":"\u003cpath opacity=\"0.2\" d=\"M180.92,88,128,128,74.67,88Z\"/>\u003cpath d=\"M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.59A16.09,16.09,0,0,0,200,75.64ZM72,40H184V75.64L178.23,80H77.33L72,76Zm56,78L98.67,96h58.4Zm56,98H72V180l48-36v24a8,8,0,0,0,16,0V144.08l48,36.28Z\"/>","image":"\u003cpath opacity=\"0.2\" d=\"M224,56V178.06l-39.72-39.72a8,8,0,0,0-11.31,0L147.31,164,97.66,114.34a8,8,0,0,0-11.32,0L32,168.69V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\"/>\u003cpath d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V158.75l-26.07-26.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L40,149.37V56ZM40,172l52-52,80,80H40Zm176,28H194.63l-36-36,20-20L216,181.38V200ZM144,100a12,12,0,1,1,12,12A12,12,0,0,1,144,100Z\"/>","images":"\u003cpath opacity=\"0.2\" d=\"M224,56v82.06l-23.72-23.72a8,8,0,0,0-11.31,0L163.31,140,113.66,90.34a8,8,0,0,0-11.32,0L64,128.69V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\"/>\u003cpath d=\"M216,40H72A16,16,0,0,0,56,56V72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V184h16a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM72,56H216v62.75l-10.07-10.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L72,109.37ZM184,200H40V88H56v80a16,16,0,0,0,16,16H184Zm32-32H72V132l36-36,49.66,49.66a8,8,0,0,0,11.31,0L194.63,120,216,141.38V168ZM160,84a12,12,0,1,1,12,12A12,12,0,0,1,160,84Z\"/>","leaf":"\u003cpath opacity=\"0.2\" d=\"M63.81,192.19c-47.89-79.81,16-159.62,151.64-151.64C223.43,176.23,143.62,240.08,63.81,192.19Z\"/>\u003cpath d=\"M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49c.57,15.92,5.21,32,13.79,47.85l-19.51,19.5a8,8,0,0,0,11.32,11.32l19.5-19.51C81,210.73,97.09,215.37,113,215.94q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07ZM153.75,189.5c-22.75,13.78-49.68,14-76.71.77l88.63-88.62a8,8,0,0,0-11.32-11.32L65.73,179c-13.19-27-13-54,.77-76.71,22.09-36.47,74.6-56.44,141.31-54.06C210.2,114.89,190.22,167.41,153.75,189.5Z\"/>","lightbulb":"\u003cpath opacity=\"0.2\" d=\"M208,104a79.86,79.86,0,0,1-30.59,62.92A24.29,24.29,0,0,0,168,186v6a8,8,0,0,1-8,8H96a8,8,0,0,1-8-8v-6a24.11,24.11,0,0,0-9.3-19A79.87,79.87,0,0,1,48,104.45C47.76,61.09,82.72,25,126.07,24A80,80,0,0,1,208,104Z\"/>\u003cpath d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z\"/>","lightning":"\u003cpath opacity=\"0.2\" d=\"M96,240l16-80L48,136,160,16,144,96l64,24Z\"/>\u003cpath d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>","link":"\u003cpath opacity=\"0.2\" d=\"M218.34,119.6,183.6,154.34a46.58,46.58,0,0,1-44.31,12.26c-.31.34-.62.67-.95,1L103.6,202.34A46.63,46.63,0,1,1,37.66,136.4L72.4,101.66A46.6,46.6,0,0,1,116.71,89.4c.31-.34.62-.67,1-1L152.4,53.66a46.63,46.63,0,0,1,65.94,65.94Z\"/>\u003cpath d=\"M240,88.23a54.43,54.43,0,0,1-16,37L189.25,160a54.27,54.27,0,0,1-38.63,16h-.05A54.63,54.63,0,0,1,96,119.84a8,8,0,0,1,16,.45A38.62,38.62,0,0,0,150.58,160h0a38.39,38.39,0,0,0,27.31-11.31l34.75-34.75a38.63,38.63,0,0,0-54.63-54.63l-11,11A8,8,0,0,1,135.7,59l11-11A54.65,54.65,0,0,1,224,48,54.86,54.86,0,0,1,240,88.23ZM109,185.66l-11,11A38.41,38.41,0,0,1,70.6,208h0a38.63,38.63,0,0,1-27.29-65.94L78,107.31A38.63,38.63,0,0,1,144,135.71a8,8,0,0,0,7.78,8.22H152a8,8,0,0,0,8-7.78A54.86,54.86,0,0,0,144,96a54.65,54.65,0,0,0-77.27,0L32,130.75A54.62,54.62,0,0,0,70.56,224h0a54.28,54.28,0,0,0,38.64-16l11-11A8,8,0,0,0,109,185.66Z\"/>","list-checks":"\u003cpath opacity=\"0.2\" d=\"M216,64V192H128V64Z\"/>\u003cpath d=\"M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"/>","list-numbers":"\u003cpath opacity=\"0.2\" d=\"M216,64V192H104V64Z\"/>\u003cpath d=\"M224,128a8,8,0,0,1-8,8H104a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM104,72H216a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16ZM216,184H104a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM43.58,55.16,48,52.94V104a8,8,0,0,0,16,0V40a8,8,0,0,0-11.58-7.16l-16,8a8,8,0,0,0,7.16,14.32ZM79.77,156.72a23.73,23.73,0,0,0-9.6-15.95,24.86,24.86,0,0,0-34.11,4.7,23.63,23.63,0,0,0-3.57,6.46,8,8,0,1,0,15,5.47,7.84,7.84,0,0,1,1.18-2.13,8.76,8.76,0,0,1,12-1.59A7.91,7.91,0,0,1,63.93,159a7.64,7.64,0,0,1-1.57,5.78,1,1,0,0,0-.08.11L33.59,203.21A8,8,0,0,0,40,216H72a8,8,0,0,0,0-16H56l19.08-25.53A23.47,23.47,0,0,0,79.77,156.72Z\"/>","lock-key":"\u003cpath opacity=\"0.2\" d=\"M208,88H48a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V96A8,8,0,0,0,208,88Zm-80,72a20,20,0,1,1,20-20A20,20,0,0,1,128,160Z\"/>\u003cpath d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-80-96a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Z\"/>","lock-key-open":"\u003cpath opacity=\"0.2\" d=\"M208,88H48a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V96A8,8,0,0,0,208,88Zm-80,72a20,20,0,1,1,20-20A20,20,0,0,1,128,160Z\"/>\u003cpath d=\"M208,80H96V56a32,32,0,0,1,32-32c15.37,0,29.2,11,32.16,25.59a8,8,0,0,0,15.68-3.18C171.32,24.15,151.2,8,128,8A48.05,48.05,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm0,128H48V96H208V208Zm-80-96a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Z\"/>","map-pin-line":"\u003cpath opacity=\"0.2\" d=\"M128,24a80,80,0,0,0-80,80c0,72,80,128,80,128s80-56,80-128A80,80,0,0,0,128,24Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,136Z\"/>\u003cpath d=\"M200,224H150.54A266.56,266.56,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25a88,88,0,0,0-176,0c0,31.4,14.51,64.68,42,96.25A266.56,266.56,0,0,0,105.46,224H56a8,8,0,0,0,0,16H200a8,8,0,0,0,0-16ZM56,104a72,72,0,0,1,144,0c0,57.23-55.47,105-72,118C111.47,209,56,161.23,56,104Zm112,0a40,40,0,1,0-40,40A40,40,0,0,0,168,104Zm-64,0a24,24,0,1,1,24,24A24,24,0,0,1,104,104Z\"/>","medal":"\u003cpath opacity=\"0.2\" d=\"M176,96a48,48,0,1,1-48-48A48,48,0,0,1,176,96Z\"/>\u003cpath d=\"M216,96A88,88,0,1,0,72,163.83V240a8,8,0,0,0,11.58,7.16L128,225l44.43,22.21A8.07,8.07,0,0,0,176,248a8,8,0,0,0,8-8V163.83A87.85,87.85,0,0,0,216,96ZM56,96a72,72,0,1,1,72,72A72.08,72.08,0,0,1,56,96ZM168,227.06l-36.43-18.21a8,8,0,0,0-7.16,0L88,227.06V174.37a87.89,87.89,0,0,0,80,0ZM128,152A56,56,0,1,0,72,96,56.06,56.06,0,0,0,128,152Zm0-96A40,40,0,1,1,88,96,40,40,0,0,1,128,56Z\"/>","megaphone":"\u003cpath opacity=\"0.2\" d=\"M240,120a40,40,0,0,1-40,40H160V80h40A40,40,0,0,1,240,120Z\"/>\u003cpath d=\"M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z\"/>","microphone":"\u003cpath opacity=\"0.2\" d=\"M168,64v64a40,40,0,0,1-40,40h0a40,40,0,0,1-40-40V64a40,40,0,0,1,40-40h0A40,40,0,0,1,168,64Z\"/>\u003cpath d=\"M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0Zm40,143.6V240a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,48,128a8,8,0,0,1,16,0,64,64,0,0,0,128,0,8,8,0,0,1,16,0A80.11,80.11,0,0,1,136,207.6Z\"/>","microphone-stage":"\u003cpath opacity=\"0.2\" d=\"M156.5,151,59,222.45a8,8,0,0,1-10.38-.79l-14.3-14.3A8,8,0,0,1,33.55,197L105,99.5l0,0A64,64,0,0,0,156.48,151Z\"/>\u003cpath d=\"M168,16A72.07,72.07,0,0,0,96,88a73.29,73.29,0,0,0,.63,9.42L27.12,192.22A15.93,15.93,0,0,0,28.71,213L43,227.29a15.93,15.93,0,0,0,20.78,1.59l94.81-69.53A73.29,73.29,0,0,0,168,160a72,72,0,1,0,0-144Zm56,72a55.72,55.72,0,0,1-11.16,33.52L134.49,43.16A56,56,0,0,1,224,88ZM54.32,216,40,201.68,102.14,117A72.37,72.37,0,0,0,139,153.86ZM112,88a55.67,55.67,0,0,1,11.16-33.51l78.34,78.34A56,56,0,0,1,112,88Zm-2.35,58.34a8,8,0,0,1,0,11.31l-8,8a8,8,0,1,1-11.31-11.31l8-8A8,8,0,0,1,109.67,146.33Z\"/>","network":"\u003cpath opacity=\"0.2\" d=\"M152,40V72a8,8,0,0,1-8,8H112a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h32A8,8,0,0,1,152,40ZM80,168H48a8,8,0,0,0-8,8v32a8,8,0,0,0,8,8H80a8,8,0,0,0,8-8V176A8,8,0,0,0,80,168Zm128,0H176a8,8,0,0,0-8,8v32a8,8,0,0,0,8,8h32a8,8,0,0,0,8-8V176A8,8,0,0,0,208,168Z\"/>\u003cpath d=\"M232,112H136V88h8a16,16,0,0,0,16-16V40a16,16,0,0,0-16-16H112A16,16,0,0,0,96,40V72a16,16,0,0,0,16,16h8v24H24a8,8,0,0,0,0,16H56v32H48a16,16,0,0,0-16,16v32a16,16,0,0,0,16,16H80a16,16,0,0,0,16-16V176a16,16,0,0,0-16-16H72V128H184v32h-8a16,16,0,0,0-16,16v32a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16V176a16,16,0,0,0-16-16h-8V128h32a8,8,0,0,0,0-16ZM112,40h32V72H112ZM80,208H48V176H80Zm128,0H176V176h32Z\"/>","notebook":"\u003cpath opacity=\"0.2\" d=\"M80,40V216H48a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8Z\"/>\u003cpath d=\"M184,112a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h64A8,8,0,0,1,184,112Zm-8,24H112a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm48-88V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM48,208H72V48H48Zm160,0V48H88V208H208Z\"/>","pen-nib":"\u003cpath opacity=\"0.2\" d=\"M128,48,68.32,70.38a8,8,0,0,0-5.08,6.17L40,216l139.45-23.24a8,8,0,0,0,6.17-5.08L208,128Zm-4,104a20,20,0,1,1,20-20A20,20,0,0,1,124,152Z\"/>\u003cpath d=\"M248,92.68a15.86,15.86,0,0,0-4.69-11.31L174.63,12.68a16,16,0,0,0-22.63,0L123.57,41.11l-58,21.77A16.06,16.06,0,0,0,55.35,75.23L32.11,214.68A8,8,0,0,0,40,224a8.4,8.4,0,0,0,1.32-.11l139.44-23.24a16,16,0,0,0,12.35-10.17l21.77-58L243.31,104A15.87,15.87,0,0,0,248,92.68Zm-69.87,92.19L63.32,204l47.37-47.37a28,28,0,1,0-11.32-11.32L52,192.7,71.13,77.86,126,57.29,198.7,130ZM112,132a12,12,0,1,1,12,12A12,12,0,0,1,112,132Zm96-15.32L139.31,48l24-24L232,92.68Z\"/>","pencil-line":"\u003cpath opacity=\"0.2\" d=\"M221.66,90.34,192,120,136,64l29.66-29.66a8,8,0,0,1,11.31,0L221.66,79A8,8,0,0,1,221.66,90.34Z\"/>\u003cpath d=\"M227.32,73.37,182.63,28.69a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H216a8,8,0,0,0,0-16H115.32l112-112A16,16,0,0,0,227.32,73.37ZM79.32,188,164,103.31,180.69,120,96,204.69ZM68,176.69,51.31,160,136,75.31,152.69,92Zm-20,2.62L76.69,208H48Zm144-70.62L147.32,64l24-24L216,84.69Z\"/>","pencil-simple-line":"\u003cpath opacity=\"0.2\" d=\"M221.66,90.34,192,120,136,64l29.66-29.66a8,8,0,0,1,11.31,0L221.66,79A8,8,0,0,1,221.66,90.34Z\"/>\u003cpath d=\"M227.32,73.37,182.63,28.69a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H216a8,8,0,0,0,0-16H115.32l112-112A16,16,0,0,0,227.32,73.37ZM48,163.31l88-88L180.69,120l-88,88H48Zm144-54.62L147.32,64l24-24L216,84.69Z\"/>","percent":"\u003cpath opacity=\"0.2\" d=\"M95.8,56.2a28,28,0,1,1-39.6,0A28,28,0,0,1,95.8,56.2Zm104,104a28,28,0,1,0,0,39.6A28,28,0,0,0,199.8,160.2Z\"/>\u003cpath d=\"M205.66,61.64l-144,144a8,8,0,0,1-11.32-11.32l144-144a8,8,0,0,1,11.32,11.31ZM50.54,101.44a36,36,0,0,1,50.92-50.91h0a36,36,0,0,1-50.92,50.91ZM56,76A20,20,0,1,0,90.14,61.84h0A20,20,0,0,0,56,76ZM216,180a36,36,0,1,1-10.54-25.46h0A35.76,35.76,0,0,1,216,180Zm-16,0a20,20,0,1,0-5.86,14.14A19.87,19.87,0,0,0,200,180Z\"/>","plugs-connected":"\u003cpath opacity=\"0.2\" d=\"M185,127,127,185a24,24,0,0,1-33.94,0L71,162.91A24,24,0,0,1,71,129L129,71a24,24,0,0,1,33.94,0L185,93.09A24,24,0,0,1,185,127Z\"/>\u003cpath d=\"M237.66,18.34a8,8,0,0,0-11.32,0l-52.4,52.41-5.37-5.38a32.05,32.05,0,0,0-45.26,0L100,88.69l-6.34-6.35A8,8,0,0,0,82.34,93.66L88.69,100,65.37,123.31a32,32,0,0,0,0,45.26l5.38,5.37-52.41,52.4a8,8,0,0,0,11.32,11.32l52.4-52.41,5.37,5.38a32.06,32.06,0,0,0,45.26,0L156,167.31l6.34,6.35a8,8,0,0,0,11.32-11.32L167.31,156l23.32-23.31a32,32,0,0,0,0-45.26l-5.38-5.37,52.41-52.4A8,8,0,0,0,237.66,18.34Zm-116.29,161a16,16,0,0,1-22.62,0L76.69,157.25a16,16,0,0,1,0-22.62L100,111.31,144.69,156Zm57.94-57.94h0L156,144.69,111.31,100l23.32-23.31a16,16,0,0,1,22.62,0l22.06,22a16,16,0,0,1,0,22.63ZM88.57,35A8,8,0,0,1,103.43,29l8,20A8,8,0,0,1,96.57,55ZM24.57,93A8,8,0,0,1,35,88.57l20,8A8,8,0,0,1,49,111.43l-20-8A8,8,0,0,1,24.57,93ZM231.43,163a8,8,0,0,1-10.4,4.46l-20-8A8,8,0,1,1,207,144.57l20,8A8,8,0,0,1,231.43,163Zm-64,58.06A8,8,0,0,1,152.57,227l-8-20A8,8,0,0,1,159.43,201Z\"/>","prohibit":"\u003cpath opacity=\"0.2\" d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\"/>\u003cpath d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.56,87.56,0,0,1-20.41,56.28L71.72,60.4A88,88,0,0,1,216,128ZM40,128A87.56,87.56,0,0,1,60.41,71.72L184.28,195.6A88,88,0,0,1,40,128Z\"/>","puzzle-piece":"\u003cpath opacity=\"0.2\" d=\"M204,168a28,28,0,0,0,12-2.69V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V165.31a28,28,0,1,1,0-50.62V72a8,8,0,0,1,8-8h46.69a28,28,0,1,1,50.61,0H208a8,8,0,0,1,8,8v42.69A28,28,0,1,0,204,168Z\"/>\u003cpath d=\"M220.27,158.54a8,8,0,0,0-7.7-.46,20,20,0,1,1,0-36.16A8,8,0,0,0,224,114.69V72a16,16,0,0,0-16-16H171.78a35.36,35.36,0,0,0,.22-4,36.15,36.15,0,0,0-11.36-26.25,36,36,0,0,0-60.55,23.63,36.56,36.56,0,0,0,.14,6.62H64A16,16,0,0,0,48,72v32.22a35.36,35.36,0,0,0-4-.22,36.12,36.12,0,0,0-26.24,11.36,35.7,35.7,0,0,0-9.69,27,36.08,36.08,0,0,0,33.31,33.6,36.56,36.56,0,0,0,6.62-.14V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V165.31A8,8,0,0,0,220.27,158.54ZM208,208H64V165.31a8,8,0,0,0-11.43-7.23,20,20,0,1,1,0-36.16A8,8,0,0,0,64,114.69V72h46.69a8,8,0,0,0,7.23-11.43,20,20,0,1,1,36.16,0A8,8,0,0,0,161.31,72H208v32.23a35.68,35.68,0,0,0-6.62-.14A36,36,0,0,0,204,176a35.36,35.36,0,0,0,4-.22Z\"/>","question":"\u003cpath opacity=\"0.2\" d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\"/>\u003cpath d=\"M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>","quotes":"\u003cpath opacity=\"0.2\" d=\"M108,72v72H40a8,8,0,0,1-8-8V72a8,8,0,0,1,8-8h60A8,8,0,0,1,108,72Zm108-8H156a8,8,0,0,0-8,8v64a8,8,0,0,0,8,8h68V72A8,8,0,0,0,216,64Z\"/>\u003cpath d=\"M100,56H40A16,16,0,0,0,24,72v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,100,56Zm0,80H40V72h60ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Zm0,80H156V72h60Z\"/>","robot":"\u003cpath opacity=\"0.2\" d=\"M200,56H56A24,24,0,0,0,32,80V192a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56ZM164,184H92a20,20,0,0,1,0-40h72a20,20,0,0,1,0,40Z\"/>\u003cpath d=\"M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Zm4,28H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24Z\"/>","rocket-launch":"\u003cpath opacity=\"0.2\" d=\"M184,120v61.65a8,8,0,0,1-2.34,5.65l-34.35,34.35a8,8,0,0,1-13.57-4.53L128,176ZM136,72H74.35a8,8,0,0,0-5.65,2.34L34.35,108.69a8,8,0,0,0,4.53,13.57L80,128ZM40,216c37.65,0,50.69-19.69,54.56-28.18L68.18,161.44C59.69,165.31,40,178.35,40,216Z\"/>\u003cpath d=\"M223.85,47.12a16,16,0,0,0-15-15c-12.58-.75-44.73.4-71.41,27.07L132.69,64H74.36A15.91,15.91,0,0,0,63,68.68L28.7,103a16,16,0,0,0,9.07,27.16l38.47,5.37,44.21,44.21,5.37,38.49a15.94,15.94,0,0,0,10.78,12.92,16.11,16.11,0,0,0,5.1.83A15.91,15.91,0,0,0,153,227.3L187.32,193A15.91,15.91,0,0,0,192,181.64V123.31l4.77-4.77C223.45,91.86,224.6,59.71,223.85,47.12ZM74.36,80h42.33L77.16,119.52,40,114.34Zm74.41-9.45a76.65,76.65,0,0,1,59.11-22.47,76.46,76.46,0,0,1-22.42,59.16L128,164.68,91.32,128ZM176,181.64,141.67,216l-5.19-37.17L176,139.31Zm-74.16,9.5C97.34,201,82.29,224,40,224a8,8,0,0,1-8-8c0-42.29,23-57.34,32.86-61.85a8,8,0,0,1,6.64,14.56c-6.43,2.93-20.62,12.36-23.12,38.91,26.55-2.5,36-16.69,38.91-23.12a8,8,0,1,1,14.56,6.64Z\"/>","scales":"\u003cpath opacity=\"0.2\" d=\"M56,88l32,80c0,17.67-20,24-32,24s-32-6.33-32-24ZM200,56l-32,80c0,17.67,20,24,32,24s32-6.33,32-24Z\"/>\u003cpath d=\"M239.43,133l-32-80h0a8,8,0,0,0-9.16-4.84L136,62V40a8,8,0,0,0-16,0V65.58L54.26,80.19A8,8,0,0,0,48.57,85h0v.06L16.57,165a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32a7.92,7.92,0,0,0-.57-3L66.92,93.77,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.42L187,67.1,160.57,133a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32A7.92,7.92,0,0,0,239.43,133ZM56,184c-7.53,0-22.76-3.61-23.93-14.64L56,109.54l23.93,59.82C78.76,180.39,63.53,184,56,184Zm144-32c-7.53,0-22.76-3.61-23.93-14.64L200,77.54l23.93,59.82C222.76,148.39,207.53,152,200,152Z\"/>","seal-check":"\u003cpath opacity=\"0.2\" d=\"M232,128c0,12.51-17.82,21.95-22.68,33.69-4.68,11.32,1.42,30.65-7.78,39.85s-28.53,3.1-39.85,7.78C150,214.18,140.5,232,128,232s-22-17.82-33.69-22.68c-11.32-4.68-30.65,1.42-39.85-7.78s-3.1-28.53-7.78-39.85C41.82,150,24,140.5,24,128s17.82-22,22.68-33.69C51.36,83,45.26,63.66,54.46,54.46S83,51.36,94.31,46.68C106.05,41.82,115.5,24,128,24S150,41.82,161.69,46.68c11.32,4.68,30.65-1.42,39.85,7.78s3.1,28.53,7.78,39.85C214.18,106.05,232,115.5,232,128Z\"/>\u003cpath d=\"M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-11.55,39.29c-4.79,5-9.75,10.17-12.38,16.52-2.52,6.1-2.63,13.07-2.73,19.82-.1,7-.21,14.33-3.32,17.43s-10.39,3.22-17.43,3.32c-6.75.1-13.72.21-19.82,2.73-6.35,2.63-11.52,7.59-16.52,12.38S132,224,128,224s-9.15-4.92-14.11-9.69-10.17-9.75-16.52-12.38c-6.1-2.52-13.07-2.63-19.82-2.73-7-.1-14.33-.21-17.43-3.32s-3.22-10.39-3.32-17.43c-.1-6.75-.21-13.72-2.73-19.82-2.63-6.35-7.59-11.52-12.38-16.52S32,132,32,128s4.92-9.15,9.69-14.11,9.75-10.17,12.38-16.52c2.52-6.1,2.63-13.07,2.73-19.82.1-7,.21-14.33,3.32-17.43S70.51,56.9,77.55,56.8c6.75-.1,13.72-.21,19.82-2.73,6.35-2.63,11.52-7.59,16.52-12.38S124,32,128,32s9.15,4.92,14.11,9.69,10.17,9.75,16.52,12.38c6.1,2.52,13.07,2.63,19.82,2.73,7,.1,14.33.21,17.43,3.32s3.22,10.39,3.32,17.43c.1,6.75.21,13.72,2.73,19.82,2.63,6.35,7.59,11.52,12.38,16.52S224,124,224,128,219.08,137.15,214.31,142.11ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z\"/>","share-network":"\u003cpath opacity=\"0.2\" d=\"M208,200a32,32,0,1,1-32-32A32,32,0,0,1,208,200ZM176,88a32,32,0,1,0-32-32A32,32,0,0,0,176,88Z\"/>\u003cpath d=\"M176,160a39.89,39.89,0,0,0-28.62,12.09l-46.1-29.63a39.8,39.8,0,0,0,0-28.92l46.1-29.63a40,40,0,1,0-8.66-13.45l-46.1,29.63a40,40,0,1,0,0,55.82l46.1,29.63A40,40,0,1,0,176,160Zm0-128a24,24,0,1,1-24,24A24,24,0,0,1,176,32ZM64,152a24,24,0,1,1,24-24A24,24,0,0,1,64,152Zm112,72a24,24,0,1,1,24-24A24,24,0,0,1,176,224Z\"/>","shield-checkered":"\u003cpath opacity=\"0.2\" d=\"M128,48v80H40.87A146.29,146.29,0,0,1,40,112V56a8,8,0,0,1,8-8Zm0,80V232s78.06-21.3,87.13-104Z\"/>\u003cpath d=\"M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.27,47,25.53a8,8,0,0,0,4.2,0c1-.26,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40ZM120,220.55a130.85,130.85,0,0,1-30.93-18.74c-21.15-17.3-34.2-39.37-39-65.81H120ZM120,120H48.23c-.15-2.63-.23-5.29-.23-8l0-56h72Zm47.4,81.42A131.31,131.31,0,0,1,136,220.53V136h69.91C201.16,162.24,188.27,184.18,167.4,201.42ZM208,112c0,2.71-.08,5.37-.23,8H136V56h72Z\"/>","shield-warning":"\u003cpath opacity=\"0.2\" d=\"M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z\"/>\u003cpath d=\"M120,136V96a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,48a12,12,0,1,0-12-12A12,12,0,0,0,128,184ZM224,56v56c0,52.72-25.52,84.67-46.93,102.19-23.06,18.86-46,25.27-47,25.53a8,8,0,0,1-4.2,0c-1-.26-23.91-6.67-47-25.53C57.52,196.67,32,164.72,32,112V56A16,16,0,0,1,48,40H208A16,16,0,0,1,224,56Zm-16,0L48,56l0,56c0,37.3,13.82,67.51,41.07,89.81A128.25,128.25,0,0,0,128,223.62a129.3,129.3,0,0,0,39.41-22.2C194.34,179.16,208,149.07,208,112Z\"/>","shuffle":"\u003cpath opacity=\"0.2\" d=\"M107.14,98.8,128,128l-20.86,29.2A64,64,0,0,1,55.06,184H32V72H55.06A64,64,0,0,1,107.14,98.8ZM200.94,72a64,64,0,0,0-52.08,26.8L128,128l20.86,29.2A64,64,0,0,0,200.94,184H232V72Z\"/>\u003cpath d=\"M237.66,178.34a8,8,0,0,1,0,11.32l-24,24a8,8,0,0,1-11.32-11.32L212.69,192H200.94a72.12,72.12,0,0,1-58.59-30.15l-41.72-58.4A56.1,56.1,0,0,0,55.06,80H32a8,8,0,0,1,0-16H55.06a72.12,72.12,0,0,1,58.59,30.15l41.72,58.4A56.1,56.1,0,0,0,200.94,176h11.75l-10.35-10.34a8,8,0,0,1,11.32-11.32ZM143,107a8,8,0,0,0,11.16-1.86l1.2-1.67A56.1,56.1,0,0,1,200.94,80h11.75L202.34,90.34a8,8,0,0,0,11.32,11.32l24-24a8,8,0,0,0,0-11.32l-24-24a8,8,0,0,0-11.32,11.32L212.69,64H200.94a72.12,72.12,0,0,0-58.59,30.15l-1.2,1.67A8,8,0,0,0,143,107Zm-30,42a8,8,0,0,0-11.16,1.86l-1.2,1.67A56.1,56.1,0,0,1,55.06,176H32a8,8,0,0,0,0,16H55.06a72.12,72.12,0,0,0,58.59-30.15l1.2-1.67A8,8,0,0,0,113,149Z\"/>","sign-out":"\u003cpath opacity=\"0.2\" d=\"M224,56V200a16,16,0,0,1-16,16H48V40H208A16,16,0,0,1,224,56Z\"/>\u003cpath d=\"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z\"/>","smiley":"\u003cpath opacity=\"0.2\" d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\"/>\u003cpath d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM80,108a12,12,0,1,1,12,12A12,12,0,0,1,80,108Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,176,108Zm-1.08,48c-10.29,17.79-27.39,28-46.92,28s-36.63-10.2-46.92-28a8,8,0,1,1,13.84-8c7.47,12.91,19.21,20,33.08,20s25.61-7.1,33.08-20a8,8,0,1,1,13.84,8Z\"/>","sort-ascending":"\u003cpath opacity=\"0.2\" d=\"M224,80v88l-24,24H48V64H208A16,16,0,0,1,224,80Z\"/>\u003cpath d=\"M128,128a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16h72A8,8,0,0,1,128,128ZM48,72H184a8,8,0,0,0,0-16H48a8,8,0,0,0,0,16Zm56,112H48a8,8,0,0,0,0,16h56a8,8,0,0,0,0-16Zm125.66-21.66a8,8,0,0,0-11.32,0L192,188.69V112a8,8,0,0,0-16,0v76.69l-26.34-26.35a8,8,0,0,0-11.32,11.32l40,40a8,8,0,0,0,11.32,0l40-40A8,8,0,0,0,229.66,162.34Z\"/>","tag":"\u003cpath opacity=\"0.2\" d=\"M237.66,153,153,237.66a8,8,0,0,1-11.31,0L42.34,138.34A8,8,0,0,1,40,132.69V40h92.69a8,8,0,0,1,5.65,2.34l99.32,99.32A8,8,0,0,1,237.66,153Z\"/>\u003cpath d=\"M243.31,136,144,36.69A15.86,15.86,0,0,0,132.69,32H40a8,8,0,0,0-8,8v92.69A15.86,15.86,0,0,0,36.69,144L136,243.31a16,16,0,0,0,22.63,0l84.68-84.68a16,16,0,0,0,0-22.63Zm-96,96L48,132.69V48h84.69L232,147.31ZM96,84A12,12,0,1,1,84,72,12,12,0,0,1,96,84Z\"/>","target":"\u003cpath opacity=\"0.2\" d=\"M176,128a48,48,0,1,1-48-48A48,48,0,0,1,176,128Z\"/>\u003cpath d=\"M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z\"/>","terminal":"\u003cpath opacity=\"0.2\" d=\"M216,80V192H40V64H200A16,16,0,0,1,216,80Z\"/>\u003cpath d=\"M117.31,134l-72,64a8,8,0,1,1-10.63-12L100,128,34.69,70A8,8,0,1,1,45.32,58l72,64a8,8,0,0,1,0,12ZM216,184H120a8,8,0,0,0,0,16h96a8,8,0,0,0,0-16Z\"/>","test-tube":"\u003cpath opacity=\"0.2\" d=\"M167.18,140.82,94.77,213.23a36.77,36.77,0,0,1-52,0h0a36.77,36.77,0,0,1,0-52l30-30c9.37-3.65,25.78-6.36,47.18,4.82S157.81,144.47,167.18,140.82Z\"/>\u003cpath d=\"M237.66,86.34l-60-60a8,8,0,0,0-11.32,0L37.11,155.57a44.77,44.77,0,0,0,63.32,63.32L212.32,107l22.21-7.4a8,8,0,0,0,3.13-13.25ZM89.11,207.57a28.77,28.77,0,0,1-40.68-40.68l28.8-28.8c8.47-2.9,21.75-4,39.07,5,10.6,5.54,20.18,8,28.56,8.73ZM205.47,92.41a8,8,0,0,0-3.13,1.93l-39.57,39.57c-8.47,2.9-21.75,4-39.07-5-10.6-5.54-20.18-8-28.56-8.73L172,43.31,217.19,88.5Z\"/>","text-aa":"\u003cpath opacity=\"0.2\" d=\"M232,164c0,15.46-14.33,28-32,28s-32-12.54-32-28,14.33-28,32-28S232,148.54,232,164ZM34.82,152h90.36L80,56Z\"/>\u003cpath d=\"M87.24,52.59a8,8,0,0,0-14.48,0l-64,136a8,8,0,1,0,14.48,6.81L39.9,160h80.2l16.66,35.4a8,8,0,1,0,14.48-6.81ZM47.43,144,80,74.79,112.57,144ZM200,96c-12.76,0-22.73,3.47-29.63,10.32a8,8,0,0,0,11.26,11.36c3.8-3.77,10-5.68,18.37-5.68,13.23,0,24,9,24,20v3.22A42.76,42.76,0,0,0,200,128c-22.06,0-40,16.15-40,36s17.94,36,40,36a42.73,42.73,0,0,0,24-7.25,8,8,0,0,0,16-.75V132C240,112.15,222.06,96,200,96Zm0,88c-13.23,0-24-9-24-20s10.77-20,24-20,24,9,24,20S213.23,184,200,184Z\"/>","text-t":"\u003cpath opacity=\"0.2\" d=\"M200,56V184a16,16,0,0,1-16,16H72a16,16,0,0,1-16-16V56Z\"/>\u003cpath d=\"M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z\"/>","thumbs-up":"\u003cpath opacity=\"0.2\" d=\"M80,104V208H32a8,8,0,0,1-8-8V112a8,8,0,0,1,8-8Z\"/>\u003cpath d=\"M234,80.12A24,24,0,0,0,216,72H160V56a40,40,0,0,0-40-40,8,8,0,0,0-7.16,4.42L75.06,96H32a16,16,0,0,0-16,16v88a16,16,0,0,0,16,16H204a24,24,0,0,0,23.82-21l12-96A24,24,0,0,0,234,80.12ZM32,112H72v88H32ZM223.94,97l-12,96a8,8,0,0,1-7.94,7H88V105.89l36.71-73.43A24,24,0,0,1,144,56V80a8,8,0,0,0,8,8h64a8,8,0,0,1,7.94,9Z\"/>","translate":"\u003cpath opacity=\"0.2\" d=\"M224,184H144l40-80ZM96,127.56h0A95.78,95.78,0,0,0,128,56H64A95.78,95.78,0,0,0,96,127.56Z\"/>\u003cpath d=\"M247.15,212.42l-56-112a8,8,0,0,0-14.31,0l-21.71,43.43A88,88,0,0,1,108,126.93,103.65,103.65,0,0,0,135.69,64H160a8,8,0,0,0,0-16H104V32a8,8,0,0,0-16,0V48H32a8,8,0,0,0,0,16h87.63A87.7,87.7,0,0,1,96,116.35a87.74,87.74,0,0,1-19-31,8,8,0,1,0-15.08,5.34A103.63,103.63,0,0,0,84,127a87.55,87.55,0,0,1-52,17,8,8,0,0,0,0,16,103.46,103.46,0,0,0,64-22.08,104.18,104.18,0,0,0,51.44,21.31l-26.6,53.19a8,8,0,0,0,14.31,7.16L148.94,192h70.11l13.79,27.58A8,8,0,0,0,240,224a8,8,0,0,0,7.15-11.58ZM156.94,176,184,121.89,211.05,176Z\"/>","trend-down":"\u003cpath opacity=\"0.2\" d=\"M232,128v64H168Z\"/>\u003cpath d=\"M235.06,120.61a8,8,0,0,0-8.72,1.73L200,148.69,141.66,90.34a8,8,0,0,0-11.32,0L96,124.69,29.66,58.34A8,8,0,0,0,18.34,69.66l72,72a8,8,0,0,0,11.32,0L136,107.31,188.69,160l-26.35,26.34A8,8,0,0,0,168,200h64a8,8,0,0,0,8-8V128A8,8,0,0,0,235.06,120.61ZM224,184H187.31L224,147.31Z\"/>","trophy":"\u003cpath opacity=\"0.2\" d=\"M200,48v63.1c0,39.7-31.75,72.6-71.45,72.9A72,72,0,0,1,56,112V48Z\"/>\u003cpath d=\"M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8Zm144-8.9c0,35.52-29,64.64-64,64.9a64,64,0,0,1-64-64V56H192ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z\"/>","user-check":"\u003cpath opacity=\"0.2\" d=\"M168,100a60,60,0,1,1-60-60A60,60,0,0,1,168,100Z\"/>\u003cpath d=\"M144,157.68a68,68,0,1,0-71.9,0c-20.65,6.76-39.23,19.39-54.17,37.17a8,8,0,0,0,12.25,10.3C50.25,181.19,77.91,168,108,168s57.75,13.19,77.87,37.15a8,8,0,0,0,12.25-10.3C183.18,177.07,164.6,164.44,144,157.68ZM56,100a52,52,0,1,1,52,52A52.06,52.06,0,0,1,56,100Zm197.66,33.66-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L216,148.69l26.34-26.35a8,8,0,0,1,11.32,11.32Z\"/>","users-three":"\u003cpath opacity=\"0.2\" d=\"M168,144a40,40,0,1,1-40-40A40,40,0,0,1,168,144ZM64,56A32,32,0,1,0,96,88,32,32,0,0,0,64,56Zm128,0a32,32,0,1,0,32,32A32,32,0,0,0,192,56Z\"/>\u003cpath d=\"M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1,0-16,24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.85,8,57,57,0,0,0-98.15,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z\"/>","warning":"\u003cpath opacity=\"0.2\" d=\"M215.46,216H40.54C27.92,216,20,202.79,26.13,192.09L113.59,40.22c6.3-11,22.52-11,28.82,0l87.46,151.87C236,202.79,228.08,216,215.46,216Z\"/>\u003cpath d=\"M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z\"/>","wheelchair":"\u003cpath opacity=\"0.2\" d=\"M128,48a24,24,0,1,1-24-24A24,24,0,0,1,128,48Z\"/>\u003cpath d=\"M255.59,189.47a8,8,0,0,0-10.12-5.06l-17.42,5.81-28.9-57.8A8,8,0,0,0,192,128H112V104h56a8,8,0,0,0,0-16H112V79a32,32,0,1,0-16,0V89.81A72,72,0,0,0,112,232c33.52,0,63.69-22.71,71.75-54a8,8,0,1,0-15.5-4C162.09,198,137.91,216,112,216A56,56,0,0,1,96,106.34V136a8,8,0,0,0,8,8h83.05l29.79,59.58a8,8,0,0,0,9.69,4l24-8A8,8,0,0,0,255.59,189.47ZM88,48a16,16,0,1,1,16,16A16,16,0,0,1,88,48Z\"/>","wrench":"\u003cpath opacity=\"0.2\" d=\"M224,96a64,64,0,0,1-94.94,56L73,217A24,24,0,0,1,39,183L104,126.94a64,64,0,0,1,80-90.29L144,80l5.66,26.34L176,112l43.35-40A63.8,63.8,0,0,1,224,96Z\"/>\u003cpath d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/>"};
const paths={"swap":"M3 7H21L17 3M21 17H3L7 21","grid":"M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V21H3ZM14 15H21V21H14Z","sliders":"M3 6h3m5 0h10M3 18h8m5 0h5M11 6a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M16 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0"};

function topicMark(article){
const name=topicIcons[article.id];
return libraryIcon(name,25,'mapGlyph',false,topicPaths[name])
}

/* 60 offline interactive dictionary figures absorbed from verified trial redraws (zero external URLs). */
(function(){
const SVG_NS=document.documentElement.namespaceURI.replace('1999/xhtml','2000/svg');

/* ---------- Book 1 (16 figures) ---------- */
const B1_DATA=[["reader-005", "偏置项", "同样的线索，起点可以改变", "先把线索按权重加起来。再加上偏置，整条直线一起上下移动。", "挪动偏置时，蓝线的斜率始终相同。这里画的是激活前的分数，虚线是偏置为零的参照。训练时偏置也能学。"], ["reader-035", "修正线性单元", "负分归零，正分原样通过", "神经元把加过偏置的分数送到 ReLU。拖动下方滑块，观察传给下一层的数。", "负数也可以是有价值的线索。截断是这个函数的规则，不等于认定所有负数都是噪声。"], ["ai_ext_015", "交并比", "两个框，重合了多少", "实线是人工标注框，虚线是模型预测框。两边画的是同一对框，每小格一样大。", "两框重叠的格子只算一次。位置完全一致时比值是 1，互不相交时为 0。还要另外核对类别。"], ["ai_new_036", "精确率与召回率曲线", "多找出次品，也要看多报了多少", "假设一千件里有十件次品。按可疑程度分四档，逐档放宽门槛。", "图只连四个可复算的工作点。若一件都不报，召回率为 0，精确率分母为 0，需单列处理。"], ["reader-040", "声波波形", "同一声“早安”的两种读法", "上图看振幅怎么变。下图看每一刻哪些频率更突出。两图横向时间完全对齐。", "下图是语谱图。沿同一时刻竖着看，可比较不同频率的强弱。仅看波形不能直接读出汉字。"], ["ai_new_066", "智能体间通信协议", "缺了日期，沿用同一个任务补上", "一次 A2A 协作示意。校园助手先读到场馆助手的能力名片，确认它能查空场地。", "首次回复才得到任务号。补充日期沿用同一任务，完成后交回结果。简单交流也可以只回消息。"], ["ai_new_069", "应用程序编程接口", "天气助手按约定查数据", "以一个 Web API 为例。AI 助手把城市和日期按约定交给天气服务，再把返回值写成一句话。", "本例是模拟预报。接口约定能请求什么、返回什么。其他 API 也能在同一台设备上工作。"], ["ai_new_065", "流式输出", "同一句话，什么时候能开始读", "同一份回答，分别按块送出或等全部完成再送出。拖动时间，观察读者能看到多少字。", "这里故意设为同时完成。流式显示让人可能更早开读，每一块可以包含多个词元。先看见字不说明整段更快或更准确。"], ["ai_new_079", "大模型盲测竞技场", "隐去名字先选更清晰的一条，再揭晓来源", "两份回复都没有事实错误，但表达详略不同。先盲选更实用的一条，再揭开模型代号。", "盲测能减少名气偏见，衡量读者对清晰度与风格的偏好；但遇到知识真假，仍需独立查证，不能只靠投票定对错。"], ["reader-021", "早停", "练习越错越少，验证却没有变好", "每轮分别数一遍练习和验证的错题。本例约定，验证连续两轮没改善，就停下并恢复最佳版本。", "第 2 轮验证错题最少。到第 4 轮才触发停止。选版后再用没参加选版的测试题评估。"], ["basic-lossless", "无损压缩", "存下平均数，尖峰就找不回来了", "同一组四次读数。无损还原时，四个值连同顺序都相同。只留平均数时，不同的原始序列会混在一起。", "无损记法示例按顺序记为 80 一次、160 一次、80 两次。展开后四个数都能找回。四根绿柱用的是同一个平均数。这幅图不比较文件大小。"], ["term-s14", "神经元", "两条线索，合成一个输出", "权重决定每条线索怎样参与。先分别相乘，再把结果相加，加入偏置，最后用激活函数转换。", "这里用 1 和 −1 作权重，偏置为 1。固定权重后改变输入，观察哪一刻输出被压到零。"], ["reader-007", "激活函数", "相同的分数，两种传法", "蓝线是 S 型函数，绿色是 ReLU。两条曲线在示意坐标内显示，输入相同，输出可以不同。", "S 型把分数变到 0 与 1 之间，ReLU 只让正值原样通过。函数值的含义取决于具体任务。"], ["basic-frequency", "频率", "同样长的时间，数完整的波", "从一个向上穿过中线的点，走到下一个同样的点，算一次完整重复。上下两段振幅相同。", "这里画的是两段理想的正弦波。频率说的是每秒重复几次，采样率指设备每秒取几个点。"], ["ai_new_014", "视觉 Transformer 与图像块", "一张猫照变成一列图像块", "把照片分成十六块，从左到右逐行排列。右边为便于看清，排到第八块换行。移动滑块，找到相应的小块。", "原论文还有图像块到向量的映射和后续的注意力计算。这里重点看切块和位置，这一结构本身不保证图文对齐。"], ["ai_ext_013", "姿态估计", "从框住行人到定位关节", "同一张街景里，先看行人占多大范围，再找出身体各部位的位置。点击下面的按钮切换。", "使用 008 原素材，按图手工示意五个可见位置。真实系统会估计关键点，遮挡时可能不准。"]];
const B1_VOICE="data:audio/wav;base64,UklGRoYuAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YWIuAAAAAAAAAAAAAAAAAAAAAAAAAAD+/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///7/AAAAAAAA/v8AAAAA/v/+//7//v/+//7/AAAAAP///v8AAAAAAAD+//7//v/+//7//v/+//7//v/+//7//v/+//7//v/+//7//v/+//7//v/9//z//v/9//v//f/+/////f/9//7//v/8//z////8//3////8//3////7//7//v/9//3//P/9//z////+//7//v/+//7//v/+//7//f/8//z//P/8//z//P/6//j/9//4//f/9//4//X/9v/4//f/9//3//f/+P/3//b/+P/3//X/9//4//f/9//4//f/+P/5//f/+P/3//j/9v/1//j/9//4//f/9f/4//f/+f/5//j/+v/5//f//P/7//n/+v/3//X/+P/2//X/9v/4//X/9//3//j/+v/1//b/+P/1//b/8//1//j/9f/0//X/+P/2//b/+P/3//r/+P/4//n/9//3//T/+f/7//H/9v/5//f/9//4//L/9P/2/+7/8v/z//j//P/z//T/+P/1//b/8//x//L/7v/y//b/8P/s//H/8P/0//P/7//z//X/9//y//H/6v/z//X/6//z/+z/8P/u/+7/9//0//n/9//3//z/9f/1//r/+//0//v/8v/q//T/8f/x//T/9f/2//v//v8AAAQA+P/z//f/7P/1/+7/9v////z/9f/w//7/AAD6//X//P/7/wAAAAD4//T//f/x//b/BQAHABAAAAAHABIAFgD//wAA8/8JAAoA+v8KAP3/EAD+/wcAGQAFAB0AGAATACMADwARAB4AGQAMACIAAQD2/wwAAQAGAAwADgAQABgAJAAvADEADQAFABAA9v8MAPf/FQAoABUADwACACgAJgARAAcAHQAQACQAKQAJAAkAGQAHAP7/JAAWAAAAIQAHAAIAAAAFADUA9v8LAEYA//8oABoABgB2AML/LQBDANT/BgD3//7/+/9IADsA3/+AAFT/HwFO/zIAAQFd/8EAPv87AYH/owDh/1oAHwA2AAUAbv98AIH/QAEAAHAAQAAJAIsAAv9uAX3/aQAnACUA3QDQ/pEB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1/0h/nH+vP4d/4b/0/8mAJYA+wBYAb0BCwJAAoACvQLgAgYDLAMyAysDJwMNA+gCzgKkAmACKALqAY4BNAHqAJMANgDv/5z/Ov/r/qL+TP4K/t39pf1y/VD9Lv0H/fz8+/zz/P78Ff0a/Sz9YP2W/dH9If5o/qX+9f5G/5L/8f9SAJ4A5gA2AXQBqQHuASgCTgJ2ApUCmwKdAqcCmwKGAncCXQIvAgQC1gGYAV4BKgHoAKQAhABRAAMAxP+Q/1L/Fv/0/pn+Zv5L/h3+Ef4E/u/96v3q/ev9AP4h/jf+WP6F/qX+zf4H/zz/c/+t/+D/DQA/AHMAoADQAP4AIAE/AVsBbwGAAZIBmAGcAZ0BkQGCAXgBZQFNATYBGwH3ANUAswCLAGgARQAcAPv/2f+z/4z/av9L/y3/Ff/5/t3+zP7K/sv+yP7S/t7+3/7r/gj/JP9B/2j/gv+Y/73/3//4/xsARABaAHUAkwCmALoA0gDlAPMABAEPAQ8BFAEaARcBEQEVAQwB/wD0AOQA0QDEALUAnQCLAHgAYABHAC8AGQADAO//1v/B/7H/qf+h/5T/j/+I/33/eP9+/4P/hv+Q/5D/jv+a/6H/o/+z/8L/w//I/9L/1v/b/+X/6//v//j//P/3//3/AAD///7/AAD///7/9//x/+3/6P/k/97/1//R/8n/v/+3/7P/qv+h/5j/k/+O/5P/lv+P/5D/j/+Q/4//lP+b/5z/of+i/6H/pf+p/6r/sf+0/7X/t/+4/7b/u/+//7//wP/E/8P/v//B/8D/v//C/8D/vP+9/7n/tf+y/7H/rv+r/6r/o/+e/5v/l/+U/5H/jf+L/4//j/+P/4//jf+N/4//kv+R/5b/lf+U/5T/lf+X/5b/l/+b/5v/m/+Y/5L/k/+S/5P/lP+Q/4//j/+M/4n/if+H/4j/iP+E/3//ff96/3b/eP95/3j/df9x/2//cP9t/3D/cP9v/3D/bf9q/2f/av9q/2v/cf9s/2n/av9r/2j/a/9r/2//bv9u/3D/cv9x/3H/d/92/3b/dP90/3b/d/91/3b/dv94/3f/d/9z/3X/df9x/3P/cv9y/3L/cv9v/2z/aP9m/2n/Zv9k/2T/Xv9d/1v/W/9Z/1n/WP9U/1D/UP9P/0v/Tv9J/0f/R/9D/0L/Qv9C/0L/Qv88/zn/Of8z/zP/Mv81/zT/Mv8y/y//LP8s/yr/K/8s/yr/Kf8m/yX/JP8h/yP/I/8j/yD/If8c/xr/GP8X/xn/Gv8X/xj/Ff8P/w7/DP8M/w7/Ef8O/wj/CP8I/wj/CP8H/wj/Bv8F/wX/B/8I/wb/Bf8D/wP/Af8B/wH/Af8B///+/v7//gH/Af8D/wD//v4B//7+AP/+/gD/Af8G/wf/A/8E/wf/Bf8G/wr/B/8J/wr/C/8L/wf/Cf8O/wz/Dv8M/wr/Bv8G/wj/CP8K/wr/Cv8K/wr/B/8F/wr/C/8F/wn/DP8M/wr/Dv8=";
const B1_SPECTRUM="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXQAAAEBCAIAAADn7sl2AAGCnklEQVR42uy9h3dV17X2/f51Xxv3ve+96c2JEydxbCdOHBv7Ji5xLxhjjDHGNIveuxACgxCSEEIIIYQaQghQR5Xuhq3vN+ez1jr7SEIUYYMdjbGHxpF0zj7n7D3Xs2Z55jP/14VPR6d+dF8cPTU42j48ev5y3h8b+kaPdI2Wn7WjsmO0umu0vm+062J4wtBVe9wdf20ZGN3bNrqhYbSgdnRB9ej7VaPvHRqde8gefFg9+nHt6LoTo7ta7STpJTc6zg6PnvC3PnguvDsP9O7tQ6ODV0fvyrcecwxcGe29NNrjR9/lm78Lz+eZugK8cOib+VR39zg3Yhf2cOdo2dnRkna7Xxwlp+3Xqs7R471mAyPX7uY7cn04J9Z1emi088Jt3zuuKq/i5c39o039ZmOch3MOX/sOXO3v+vG/7spZWCStg6NN583y6npHj3abqZVH+9vjx77T9hcWfON5W0vptdxmbnbD+dH97aNbmkZX1I0urBmdVzU659Dou5V2gC+AC4izsdFOgpVM/mE6Lthb1HQbnPGOB86Mlp0ZrThnSwLrbxuyVf1NXErsHmzlq3H0X765+fZHcOlycPmGPtXdPbi2DRFcuBeftNnBAy4ydxzsPjtyN8E6IcvJATt4wPmzxnPTgyeznYApmAQH+MJ5OEn/lenF/x0BF+wAcKnpGi1tHy1uHd3ePLqpcXT9idG19aNr6u0BuLC1aXTnSdvlwJczw7nXsslzy7HOrc2GLB8dMYdl1sHRmeWjb5WPzqwwfPng8OjSo6PrGwyqErjwwjELEktiXwKnQLdDEVn4SPzkMX+p7bGXs5V9E5eSTRKTBV/4eVM3BOjhmVnP5TsBLp0RXLike0+P7j5lBzsHuwjwzWXHDKbuguH7cEHwkribQhbQgRvH0dJvbwHi8EkmBwiwnssLGmJs7Ci8KneSDE5NuzD3O7hwYAesXsIW4howYslRgwmiG5wOHvDryjpDHGyRp7UO5G3gx3oMkoAhfBaQ5e2K0dfLRl8tteP1A4Yy4AvnWXZsdHOTgQX+0RiAwEQGrwZfAMvDhwJH2EsrHF8ELjgywB9r48zddt0Twt4isugD80zwse+WX3KfhEW4J1Udo6VnzGfhdhe12s89p8zxrDxnt5J1m42Op3I9ucvyXCzoHrJ3B4h73DfkAf/lL2f94AE4ouOc/8p/x3wMfuXvnIrNrMG97Iboy4A+nASg77s8DTf3H7hwz1jA26L3QSzzzkGDCaBhVsXo7IOWOllUM7r6+GjhScuAcGvre239Y5R4NEDS8mPBbeFVb0RwefVAwJc5lfbf1fVmykfy0y5yGbI2wWN2KvAFQClTZHTWTJ9YCWPqunj3A6K+GBBhwbeIFAAcz/xumTKLk9CSK0koVHzKblxhi/3kMT4pt5WgOOuWTtF/4U6xabH42Y1Amb7LebeYN+Ju8nnqegzUeGses3ngm/CqnomiJ+5Ox0g4J0/LxkqnI3hNR0z3EbiwQgD+6i7zSoiAcFLmOkC8dmD05f2jL+23nzwmxgFu5laZO/NxraEMjsyWJguXgCQOHgAxODhgEEhEZPRmmb2QA6zhtQRHvJDnYMq83en87InyqdgHhoKRHU5Jn9Mh6aiMD5Z0W0H7LSJL98WQPcGmsc6R7+Pux/diQVZ3mvPIvWaTIP7lAF+K3XPhmhO2TN0LAwLwIwhe2IFADaItHTzmzuI6cRim9Npf0sFfeH5Lf0j9nr+BDzIUU2PdF4MfdN7j6+8c0H/PwYW7grPKPWbd4lAAFjloqDCPA1j5V8noC/tGXywZfaXU8AXHBAeEAIcgaHOjbXpF7lqzE2If3GBC9/UNowuPWCjE84EVIOZtz7zMq7K/4+AASbwjbz3m87CV2b7aYZhSLOtvMevf0WIfb6+21h7bA7+JbC4Q03PRju9KAuV2txCcU1Y4PuCeNru27AfaG7jCXF7gGz+UgHQqMRGXke0BgOA2AVXcr7IzFoKVemxb4YkzdghMpT4GNTqUpr0r4dj0ce/BhRvJ3sI+Bi5gXutOjK46bjERPwGOFY4y+ClENMAK+PL8PvtJpANMFByzBY91rjw+urR2dPHR0cU19nxw58Nq81CAJw4ezPdf58ay9Hx3XrBp7HiMJWGXfB4sEisHs7a4H8SnsnRyg2WLgTB2V1weDPGbyHEoR9t3aYJM8/fjYPUSabLIi1vt3rE3cGE3uvuJ8/JJW4h2p+gY4krgHxHAss2wSXBapY33esEbZCHgzRaqWwdzhaTpiOZ7Ai4dF2wfA1mws9X1tubBiKVHDVzwF1T9AS8IZwCU5/aOPrP76xm7rj9VdH1G0fWnd331dPFXz3Ds/lrH/+z5+p+fmJuDvwOIrK03i8G2CmoNWfCDcF4sqjpkYdfmJtvBxrBdcIZru+192UXZTnF/wDg+DPEXZ2MZbPcFgF9DmN3/jVWjOTPH4NXvoa2wjMFuFjkbQ6gGnjD45tpiA6z/irsBLuDyKeXLztlmgJdU7DnjgC9n7DPgLCtXwk+lZhUrNfTlEigdnkCZHOj7vdoNKuHM4vZO51zuF3Dh/rFT4R6vdWQR7W1OpeVuVe4hJsJVeXbv6D8+yR3gCPjyxPYv/rL5s0fXX3t4zZXfr7z8u+WXOB5acemPq688sv7a45s/+/uOL2fs+kqgw6s4iXCH8/NevCm4himkNYwBGbj0mPEREGHruC18sNV+CFy0AIinCJ06vplq9IgXrQYcXL5PaRdWIMsYQE/IAqbYtXUvlUsNmgMBeBYs+6lX+nFecEKPuvOy350X7innL1bZ29NngpgGz8iqOHDcj/revDIQqMGHH4/1uJki1/G0gE3+QsI6MBTTGpiGmHsILtz+0nbzjZcdG10Qy0NvllkQ9GKJBUH/dCiRkwJA8EeeQLiEXRIZgRfgC8jywOKRn384+JMPBn78fj/HT+YN/OzDwV8uHP71kpHfLTO4eXTDp3/b9sX/7P4atCI4whnhfceQtVjJWIPoc1W+BnDU+WzrY2TEeuAv+FmERW1D32xuYsCdl4ErN0kQinTH1nrrBaZ7dbDaWYSAC+scB3Bj9ArNMXQek4HLKcuJsKrvzGsbg8UgAgv+kNe8szxM8Is7yLuoeMR1E5qf95z62UiNASC4y2eGJyhI68rz5PYhi7/AI0IwzglaEXOBaLwvqIQtDV2dBoh7BC4sY242q5c4ZV6VAYfyr/gXQAyBjHkxlfYYWJH/AtwQH/HzqZ3X/7zpM4DjwYKLv1o0DJqAKT+a2//D987r+BEo88HAzxcMAT14NI9uuMZLAJf5h80Baem3ddt7KRSAMSnMKHmzWB7+S9FJA5d1TuRb5yw+tlw2Payn++I3dTVHrgUe3flJvfHE7xJHgwc9F78DWyXLlRUIvnALABTclpV1dqxxxxB3EtBnrfZdntIF5MqADsd6zG2xgnerZ/1PmtfJ+Y/ceG8YcWdEfDmA46bRGRf8pPtHlTFtXOZkKPxf/j5hcMRbYHgj00WlbxRcuDENDi64xItj7RlkecMrO8RHBbVmE4TK/BfQAVyIdB7b+CmA8ttlF/FKwBTcE7ADfPnDqiv86/EtnxET8V/+/lMcmXnmxYAvv156gVfhvBBkza0yHwTLY2dj21Gdkp3nSFeoPbPLFbrfjsVj98uP2cEDIIY/YqPYUK0XjO563TEUjGJv0Y32PcGimKPtfpwdtl+/E+1F7OrEKcrf44Ryl4lScV1xYbAErjz/5fLeMU2x2xtBcFj2eVYeh4hdgTNzsFWoLMW/wB3ueJ1zW3g7cz06LcfPCzl4wK/8kScQ6aS8jB6LodvoNEuefOCMndA8o1OGm6Iaiw9FcNR/OeRl+Eb4RKfdG/qu3KzvKriIs48bzP1m9X5w2PMsBywmwr94xclvoqjw+F8l5rb8vdDAhTjoN0sv/OKjoZ/OHwRBCIgAmofXXOG//7Pn679u/ZwngDv8V1ESD/j19ysuE0OBUPhHvB0Wpja5+r5gXiKks8ttaTIcwe4x+iVehOInjxWO8Wn3ufPyTXQAKJvbFyOdG0UHiuDkc4lsKurdXckBDzsx725RNvg6ijVwJbjU7Oq4D1xhgBtA4cIurDFywKIaK/mB4Pgv3BocgZMDd+LxnfWuSGV2Ct3xxD/KxV9KzDea31TsXozK0kQ0vGPCCP61qzUcxZ4G/sTTNDy/7EzoYsVDYY8BB3nJXj94wHP4i5pFeAIQw/kPO0jVRhJNkzcfTPcNfLPggvmy37IhcKvYXli97x0yt0U4MmPXVzOKrj9T/BVBEIizoNq8Brwb/gW+/G75pRAKfTCAb/LjdLzfr8joB3Ps+OHc8z/OeC5PbP+Ck+MTgRHc/mS+3GMR50CZg+fMvLY2mxUud+tf5BVuHohZs9XBBVu5ddf9O+cDD1+7C3Y/4LAiKj2+lWWyOs0r3ObXlovJVeW2zvdjwREDcS44MTLuBsuy+TapdHxg7ghOQYP3FrDOiyKZYK3jy5r6UJbC2IpOBk4NDojuDp4Fdx9EAFm2q0beaCandjY+tvqe1FKrprPSM5mOs277gmoyUGNalVNseFWl40utJ2L4Um1Oz5v2Wb7xnIvuK9eaG8CN/OiINRmy/p8u/krFoD9v+uzxLZ8TDSmnS1zzyLprD6249JuPL+CtPLBkBNTgMY7MrxaPACIADcjy3+/2cfxgTh9AY27L4hF8Gc72z09CPpiNSETbLq8aqv0kVX9YDNjEjpawBoQvmD7wt8o5wcVqbhq8DWfkpqnZ79mhpd51MbTqKPuAb8WqwxFgwQtcxEiaf9jAZYlTEIADsJtgpGcK1Wj8gmNi05yy5DHn3NxkuwIwwcm5d/W93hAQW6VZ8+wWwMTuU7Fj1rP4fE5eW9Rqp8LvUEpLVB21y6tRHn8kWzrszzQ0qdGxySMplZCmvZVvm/7PpefGLz1qSVyBy1+3ff7ohmu4Gw+tuPzbZRcNTZYaoHAAJb8tuAheADRP7Pjypf3mV8+ptFf9ae1VnqmICafGakaLhnn5I+stm0t4xVaJo6vihYjhx3tD0bHFG2fr3MiwJzaulccNUBYlv907Jzc6uGBSk5ei1QCJkXXEjji28X8r9mdq2k4EeTZtfAquLaFKwTG7quI3fuDgwuVdXW9YYMzpKROggYCj3QFfdmQ41iXOgWTZ9/nnEV2YzYZPxRPwUza7w8IhPArM7DY71cFzISNT4TEUEVCJH8RB5S5GA+hgSGOqkCAs+IWN4VK1OAl4cNpt+RbARSmD00N2b/BXsbA3y60CTUyEk/LnTZ8CFn9YZRyWB909ebDgIo9BnMc2fIpr8z97vn6xJORlgCRiqL9u/ZyX8JzfOBLxk8f85W/bPieeIubCmrFs7KnJG+cbnJXQ5to/AAGPib2LhSyxLfvDTFv2Ck8KCFwmlx3R9qVW/VNe1LyVHv87CD36Mvov95uzrZq6FK1YV1WecNnkqM3F5HbPP5znufB31jZhaXWnXbSpLEJeDoiUjMvpig0syFAyZa/Xp5U6EZe32I89p+yPpY4pfB71JR3z1K/1yp+zfylHo5cYQ6/NEKfirH1TLORwJkNc2RHyL+o8aHQuzBln0Eyy5ai09O9cXbrzhC6Izq3ipm70ajTex6sHnIlb/BWOBkdiweGV/L3wS7CD6MYCpcIv/+lgQbTCDvN+lb0KBPnTuqt4NMRNHKASsEJg9WThl8/utSdjx0DGDq9HmC5Rb44ilUIY7v2utLVGv9221morWglcdnvT4+SeiyTykkxRq8ugdVy4DedlONak+8dlakc86ACqzqpU5J3+938dmusg1vUqgYtf23kOLmA3TuKaers7Bv3ng0KNCLKDt/PVuGitA3YfuctKu6x3tt5KL3uvipy9bV42AiB4JsDHxRTVpX04JE0Oe8FIReWE2twIEIG72ep+bn2fWYJVGGPBu/BkaHYrPhVEsPZHMSBAqjKleLsCRfiUx0o93ko2XZ++a+DS64EJl57NBJcYgHg7v1OReGdmhVkhNwabm1tlbBdlXh7fYhDzxI4vnnb6P/AB6DzibF0OIOaxjZ+CNWAToEM0RLSFKWNV3O9z7nG0DwdJDh0YStP54EhjHOtdvWFRBlx4sMgzjhscXMDEyRezuDMBWaLYx22x2hOCpHpzOlTR1JHA5f6PudrcRSVCWe3gwiWd5/1f89xzkQgpa5KNPbWe8fV1SBBLLZ2qpukQAKmbXPljVj7r9lAmp7s+Q9gTsvAZ9raNlRzL8f282yhQ4zoDytS4x9EQ2bfZhgbwBZDC0ylqDciStGlEqGuMJGAxgFXPbnGr4FR8i2lYufueC0bAQuWWY2di0L3l0i1zve9Za3uOdzaDOLgqAhG5JxYrFVwkXOKnWP+Prr8G4vAc4OZ57298208FrBR4GWKH82vxWRo9FDrh245IDZLOFDONv/DMCRZAtYGgdlcWySS1UpyObndbbH/zbI584NttmTl/OT+2GgyJ59640UnPpT9fefe+FY7idu/JVzie4yKk7x0y+MZPXOFiYGwArOosz0VSGAKRzgs5SSeBTkKc3ih9wGNgFywoizna0CEpqkuL/bHsjK380/lsuk7HpgZPxoEmqviUZ9XCYoh01Cm50vrZ3x5CqiQGrCzveLKCYpxpZYZvHFwwC5Y0SL+8zhaw1FvwMl5zYScsD1Mj5MHscFgIkXBGiHR+W2D0uQcW28GDBz2zC9wAK/gpuDycB2Da6HQs7Hi1FyDxgUvag7ol1iP11tJIRqiKPfjsKlgMVoKJL/eMo7VTHwrt1DxeVBM+FWfDBCcvEnVcyJMsA7zAozuAGKmHdEeplwkzESn5cj/0AYxEpsxg7GPgUhCEctG4dBL04nqqg0zdpKCMutUJYdj2gaGbtl8N3myJnvOaUbnytSdtS9jhqlScH6So7gokN2WsrL4zZDsBjoY4dTWOIDwW0S5lW4CbdFR6pdmO+DjZUtP5sWrz08e3By4sPBb2tgyD7pXY+vxU0XUckCe2fyHG7e9XXQZEQJNfJkruxxcAmj9v+mxG0fXnvCOR4yUXlMJSsV1zsN073d6SV1nc3hyCYQ5xqGrd1z09FBR82XzY3KT2wKdSFyUHGyx495FrwfAENiheNfkCCNvg+UDSk5meiCpnd5AlyepaSg1TS/d8/PW+2g9Z/KIRKwLlUhd7MgsEme8XljuOT/pmWU4DzGQGXSfwaPdUU0i8Ncv7sKtSpYDFxDS97lOT77Nw6UAZbhYbgESk6p3tNiZo6r4YVMTkufCctswcCL4pd7auN6dKpfalaUrLPQAXLj03Xum9RTWBQWeloqLruCGGKSsv/+bjC6CJ+oaMy//BwC8+GgJZHll37enir7BIjIaggzMQtkgTk5/zqkLlGDteWhtEXpIK79Ym5+93B1eC258ahTBoNh/Du7pcI6V219kHQ7AmoSkM9NTgZMjS5ZNSeIvjjixHI0ezqT8Up+6gFDJyLUfh7cnIoN1Feu43UY3udWG9rgvBUSXeXOjXdlYEF0l5mfNSHXQCgYMjXjBOORcx8dpjjqnzxvR55VxZ5BXus+x0uS/u6XZ3W/gLvoxkwLNXbMg9zTZX+W9JmrjDQRM3XXNL7lzItXTxMVRlV4pN3SSHO3Ox9nEvGnRdnIaJbxdcuBMscjzVjY2BDsvSZQ3jgDy966u/bP7sj2ush+iBJSMACvhiZP/5gz9fYFz+6Ll8io/z7F57yesHPGt7xE7IkgZuMF9s9/UDoVmJXxfXmP+Cb9I6Ubqkw8lR/JfPU3DMsi1hhECFHTx4T/NJjpkrRJg9Sc7lvFNFm93HVu+SdM9ODtxJ04CUw4cmVWC4K5zab/rgguzN9KnOjuMZlGh7z7Njwm4MQ36BMuKSqk0J0breIHabOn0SI67Rs/IHvV+xSHpUXofm2NwYKkQlLqY55vYprZP0ukVNUk4nUQH5dTwtmyc3jpkVkZVz7w7+y7TCy7cKLlxxboAE37Y5p56/lJ0xCCC6Eb7goTy89uqf1l7FkXlsw6f8/MMqb4NebIjDIV0FMAis4cnAzV+3GqP3Sa9kAz04OM96wQhTxoXBLZ9kbhEGtz9KQAhc3hG4lIcW7flRgpcNEPuexFnAEFuiC13TFZjj8rT/Pe2MZclKY22zkQRwqQzq629H9fWE/m2DuehGa/us18havagnyFavabUfPEj8+qZIt80FxSdyohnExfwd9Kkfl3BNlOIJS29qPkxTAZRgBv6Oe2WqNEnGxDEpB71UhEX1XJrGiG8dXCTmss27Y1d7Uxm7Fo4xTrI1QHth6LGNn/LzycIvX9hnvjRPBib4C/iCC/Ojuf3//W7ff83u/a/ZfT+Yc149iiCO4CbLtcO1meWJXix7T6bYOT51iqUWnjTHJ40fwPpz4OKT1bDR0knDIrbBM95NwxtVe9FBXbZYG5stL5yiYsNQ1B9J+Zdvob0gVaYSbe92K1Ps4Sw8bvfi5Ll4ZDTTcy7Z0Q5Vk3IUeWsur8S3c/ksZ1qnIjEoU+asgo2NeXXojV40ZPGPaT0dyDQuW0luJMikK3OshDonbxsK/lFdb2C47PPRSzs9YQyWmdK4O0dVLlc4ndC9N+CiOjT7ydKjljGZ5QldYGXGrq+e2PEFDsjjWz4DR/6yyX9an5E8l8sPOsH/J/MGAJT/807vf87q+c9ZvTwQvhBAWdxUYOBicdNOy/i+5gJ0bIzYFje+vu+GBayKc5aUkeeSko5vlQd9bzwXwAXXBsOdZPyF9ER4lxr3ltXAxs8qxxdsjpUzFWqDlIrOuQbNmQzP5VuLjFL2R7h2K9+Fp3E1Jsy55MKiI5ZKZ4ly0W664Y9cC2u+80JQmWwbClmPyqh3x+3WpsVd41juwg5JOAZnh9vUFdl6HTrJYK7nqDV/2pH0LuXCSMalwulzah3Y1pzL7ChtrIIUH2+axvKtggvLAFcWmMeYPjhsFhZZ/58LSv62/Qt+fd6pdPwkwMGLeWjFJaVgJLbAT6DkFwuHfuVl6V8vvfDgx9Yf8PCaK0ASLxHbZWYmotmUX+iRUqE6d7FLaW6uPh7GDyTxqjdiRYP9FpceQMQHru+bzLNoj6OmMfSKs6HJjTVz1INwEGHCkOrW6d4D4yRC7npvwV1m0A0aIm9usqQV9wKknhmFwd6ICV28xZV1dgtYlneWnwaSuLwV3sPBveZWsk+we+ErJd2MtSesjMAdrPLMS7YspQqXuEXZCzth6cpGR54PY7OS84JJS5XKSHQdVh8E8qYTLt8quHAXD3faPebGY2cv77cKtPUTbTT35JF11x7dYNkTIhq1DoEUD3tT4i8XDluqZdHwbwsuPrr+2j8+CXXif5XI5fny7zuMRMcJ57koFBsIxir1EI6VxwObbn976ENTSl8FghofnCS/XbNN3nTrfy0uAHZXdl1MdlerueKTrPzTQxlwOWf4Uulz7Hkv9sMbbcsDV/LEooav3oRip0Jvmy+Ds7673reFTyXUcPpY4SrtaaSURmK+5SPr8FzwLHa6vPFU3utE1KPK9rVLNwPnhftb6DTISQJblbdulMS9kK/decTjo5LYZyTxF+44nhqx23RkdA/CIm7Jlia75azhF0sMXJ7Y/sWfN1kSl4iG8Ec0XLHmfrFw+Gfe6PzjeQMSr/yNS7Q8vuXzp3d99U/X3+Z43scbYazv+jYowhtAUHgyjIgFy5b69oX3IYiRBaRGIT4Vzm2BU2/eycxUSzMbF1SH3fXIjXdXdj/xx6VCVHE26HrwkhN9k8VTfT4ttD3y+tV1MnTjdzk7nNdhIC75/WklVuY/Z3cccEmtHhIGA180sg6PZrlPjOG6TSXEa3YRsqLMTRe4sGcUZEV5JlL8Gro6tmzUNamaf6eLLrMtHYyt0mqSZu/Et528u3X6+GbBxTRcyg0RXCDqOn6HWoeUYZGi5QOLRwh/fjyv/4dzz/9AErlzQ/oWRwZ35verLj+24VNeqwbFD6tt12LJqbdgcVaUyFuE2M3wjYs8ccialB0TiWAlGMcm7a5Vebur5j2+K3C52e7KCleHS3Xkj6tvDYM75nPsxzc9glNSb23ODCHmMdjRMc4tT+0FfEcxgK1XJXLz7kMTYXHWO/efy871n+MsAa4qMe+LcZwmZmB0gaPmWu710PWO8YXLwgXHPcFJWR7BZWFGlGdjg919PKljPYF21BVzWOreUiZLlaPJB9Txr5aBMCOp9Ixl9NSpKCVdzGB6BsC3DS5YGyHJxkZbqwYu+4PsNugA0GB5832YGUiBR/OXzZ/9YdWVRKjLS7h8NPTAkhHpKgBJwBPOC5Y6yzlv87x7ZWYcujirIpQkcD1wT6o6cq6HchzsWhilafo6qY+PoXmy2l05w7vuuhMWAVuNN2boisqpgkLKuWQTumcyxHA+Ax54Wz7jTtSYE1FEfkwKZmA8o9RrJWov6Lt0v7gqPTF/0eIM3SKPTxf6tZ1ZnpvV+5Iub3nwN1fXW0G3rmeyxFMagJvaGkXV63ZdZN5rT76YpjyXpR4WrXWtUiCAK8xrU55FqbcEKDdN+vR7TZB7xJ4BTu31slFx7IcGaKRKNe28fNvggtnhJEt9Dg8Z85K4v6YLaSVjfC/4dBENHtKYEYnRWcS0zAYVWWNRgJWveDJudhpL8mxEKx7/y0fByvcm4MfI2LtUTj5/OSxUlmiZCwIsi+0IfICX9ofegpedpyfXHU8bz+VYz2Sei1WLes07U7VI+R2jVPWNpYSzhDDok96/fzROqKjuytWtJ0zQZBnAaXy6DSS9n/pZhq6Gxm4t3Rpn6ILsuJaz3St8tTTcMnkugA4QwOLHx6nvvUnwKI3+Vp+UmIRRJEl1xBvEtjYFcuZS10Je6jFR0BJsta1lKuPuh67mkAU/JclNbc90MJX69LW7Pll8GlxujvqEDNtiQhfz+mcMiyTaQljE8fiWz58qug5q4IDg4rLp8cwZRdc1Do3DWDA77QnY5d42S6+AC4DIS/tz41/VdiTR79fdqRFAYAQVPoJLFM8aV2AMfrvPM3nZhcGf3xdSOSo8zfOxBGBQZccN6Sr9PvFPYVFl7HDTCK4JWVV6vsCoKqrP1zgrrPVm4FKfwOW8rbTOC/evoYAI+AvrT4Ruj5nOn5YM+5uO+9w7kB234nDnxKOCQi9opgNIkihjbgRxCkHKrlgwAl8+jqXo1Rrh0Gq+JNAwFSAmamvzKXoqSO/KFKTTZPGKs9NUum8dXNiu2fnZQNhJ5sdS9FM7r0tRwRO6Vx5ec/XRDdckDfV08Vf/YzNbv9KsxccBlw3X8FlMwGXtVVAGSDL1Fq89z/Lexc2NdoMBL3wQTW6U/wJAsHOypwFGGGiySx6wpLe75wKC8LRXM+Ci177leYGPHVxwLiZn0JlKs5eKlHOp9FkWYrVn4/D+y6G0lEgxBz37CzARGrBOJoQwo4dGz+WYt0Sq145T3Z92DC7w7bY7+YDr/25laM5QspyYaLaDPhd/m4OLopJEXeM64JrV9QTnTqzcNH5szHhDkJc1X9JubweWrfSCdMGxvAEmuBuN5+9C8xTozyfhbHu895ozF3qHJL5MmVNdRGuazrx8qwldbEJhCHedFctK1mAQY8qttgmtHFJpsWGJXpPWeHmQAhh6dIPNGHnw4wsPLLYBRmqV5i+PemaXAOqfn4SQCkiSppTYdOyZGBmOKwtY+fysbkiF51xwkbD+1/M9IN4XEJzjo6bZ/cCLjpEbkvGUcznseohlZ4IgSIUrrYIFLf2hEtR9MXQh5RI053KkmJpIihlfMOq+GITmx1BUWz0BfB82MZ5ypYstkediYVF5Lln+RsyILVFCN+L+wJWQ527qz2P9c9Rk0lJnhvPK8LyKq4GXtMNlN1YJXGrtrQPPpcmwgHvROjAlhpvG41THyEgzSXa7PqbaI7/RyZzT4DIZTYOr/4k3CuILgC8Y2T8+GcUxidLcrlbpLP4nd1oHgOnUeQBFKIRH86i3Gv3WW41M+j8Wqn9m/Y1DII40dP+45oqJXe78EozAi8GX4fafHgqzhOt6ggbCeS/xYBY4NQuOmJfO271YMhZc3ovgwlI5PTSZWg1ml+1nS2MoajyZkp2pprDoeH51KcuLGRO0K5WYbYxUy3Wz9y7dt5sk35p4ZHzOxagucRKepcOcnZSN7wajZqi4sy1Onz01mFewz5aWWNJcOqKSbfmj1ywy8uF2YNxuH+HAeYbvFIh7L4Xgt8rnovF2e1xJd08EFxCweTrhck/AhWXA1S9tt+BIk8nZWOZUZqWhrvxu2SVNDuFn6E40R+Zz8IWNbmmtudYETfwdKPnJvIH/ntOnhgB+/ve7fT96v//nCwZ/vfTCH5wRA3Lx/CUOLhox05pph+fzHHQixlIf/2g5F3db8Hc4lC2WipUcnxN9k21oinQUGeVFOr1BsTXrjLB41AIXPJ2zQcVKaRo+5xieRXJbjuWXllrvv+7+pGLFBTkYeS7zMpKmL6VcWEXIuaiQl12T4p5IVXe8o6Henyyk4o3ilRSfypB0a4MER5hs5xQnLvjtcg7VYJX9DPiJJ3xSUmlm3L2Jdceh1IRF93Mi7HsILtwStZNqMxdXEvhffsyM7FmpbbuO/6+XjPxy4TCeCMcvXWzBuXMmE2XtArg5Un7xGYy4LT+a2+8T0ayVUXOL0nSRv3sDJC4JRkZszGoP08idqIajgXGsiW7La+62PLc30PPkubxVHubMgoaTMHQ7L4Qml2zXYq1rvrePI/6rf1o6IBVxjh9HmV+ZYy4QPYYaB4K0enWp1luua9QT7LDFNn5fkXRVMz7tI6J3xo7Qdz1frrreiyWhFC2eCxAAAPFkreT24bE6xONZhcPXQsuPStE8mcuO75AmxmpyJkeBD3Xc4L1FGkV0u26FJsZkhyXykTgPbmaJNwGEOY2nwjQSvki2nXL6+DbARWU86QYe9lgAh5lNZoFXpl8o0Zz5OBZ6aUisWG5lyYi8GOn78wSiHmkyEEwlWQYJwdhLFtuAEZ5sQ462fwFMYMSLfGZAaXvQXtbiB2uIw9dHkos8F5W0Vc9mDbxRlmuAxHRuNF6nw/ECp6OmKyfvrLLUuXEtiyw/vH2pkJgaa5t9jE80pMJHDrfku9YqXSc9B2U3azKSDlMPi6RQKRGZu1WTBljZzNelYlx5AJfxlX42mK1N9vWlF6lDtaGGOF1MWsJqXB5zPfk7l2VfJib6OJWiay25u8GHOrKr3Uh5Y8LEbXaKixT21Jua7Y3OCXS3Tdeh7x24iCbQ3J8T3Ge5agjZwiO2tnEclN/FMQE+wBGvH10BOyTaAlLgiTxZ+OVTRdclqoBTzb3E9TA5mOKvTCLTOwk4/rTu6l82m7PD03A9Nvog+lODYYKEpsnIe8JZwPg+yjgvz3tklMBFORd2V555I659EosKCvKZ9d/sQ7Oyi7brYuh/M0FGr6YXRUHGUu/cHzPQj9eCUDbXwsHlSCydaBqOkkdTrICEkSZ3W8YB9wqHcfk4GtGLDi5iIX1Y7Y3Rzea4SWGrvi/wlZucMXA69ihP0gXe4vT/nSdDNrfAexez4CLPhQs4IeFQPd+a6NaZEQMXlmWfyYfhS5XHsWqFJ0PjYuqKbhmYrhPdi5xLjycONHbT2n80EO+0WRL2hE28XTFW2OXvO75kneM842WwvIVB4rC86lyJmeXB3zbphqLr1kngM2GtzXqbzSFRQyOv5S2km6vCLWbadcHMVwldTHyWl6KVc0meCyfn3bFRDHfyQiYnlO5hXY+t/ARhklYVqR97VWrGpF5Vy/TroOZaESXKI1Eia9bnPdCQXoyqJ6l0MnWxmIGMTO/dBRc+IctP4DIr5lxSWKQy/9Ja8zhSyCkCnqDkFss6PE0N7sQmm13MRTwXjjGdq3yem14r+SySzhkvXoMDdUw8l7bQwlboDDreGkvmM9R235BMMH18g+DCjt3iiQk2bdVHlL8UG2KJ81NecLGFx7d8rnjnESfOCWgAC7ktM3Zdf2b312yAxqNzFQ9Cer0QBwdk4fn85LG0XQAIHJNNjaG1RBM2WavATci5ZJBFxWwOHvzLpzty8sVHLaqaxHPJFnSOZ/yLFLy0D4VpNdaF5EWrrEi9Zo8WRcHXWq9oZpcWj6URkU6epuqcHppS76JSJNkZrHcFXwY9pcV62+Aal3Pz6f+pt+g9lyJl8QPxQOcd7/mseWxpj0i6HhmJ57I88VzkufTdds0+jTTg4rQ7m6nG49kSlwGX11nkCV2BC7f7zPA0Rnz7nssluze1XgyWQmq192jYCN7TFrkQfrPCLcDZ/NnDa68+tNwqRw8sCUNFePw7rx+JCPNMsYm/yFhxNMAR0ARYITJ6xPGIX5/cef0fn5hfA0Cwj7GGzXftDEqU+33wBTunpMKBEms4KP5qxi6jyYAvab6apgvga9woUZcY/SfyS8UKW8aQ3Fi9gOxhlwUpds9FFPIcuPSMTe7YnOPBUI3SzNDDUebu9NCU/HANkE9jxm6lxeYWvSGAb58L6C6eFFyM/l9vi5Ovc27k5vNDbpTRY82XnM7xXJY7g255hkRX6tWiOwDiofxU1DkldDvs9gFn1luUH9JOq3PfA3DBcNk6qjrDGN2jPgcrWRI3ZmVdqByBC39cfeVBb1z8+YfWr/jzBaEfmr/zXxHknvPuJByWv20PfdVgSnJb/u7D0kSWwbjZzbBg7n2Pb9EarIM3u8KHKOHdvOjgAqyoLMVr+SQsg7d9eOM6Hzh9o058DTk3McQeQ89EQjk7UbYVOOBptvudtg+wUyzPFtsAP8kImiUbVftMfUYsJnVF1sauyKngi6Squ+KYpLsodMQ2zmoXATqUokvHlqJZ/7gVmlukTnF9DKnA3XqCmesgKZ8suISwyBsXQbqj3XehSDxBKTojo2td14PT00W+dXBRJxsrCgvY1Bim4W1t9lGbp82+WTn4CCxyHBM8FBNemD/44/f7fzS3/yfzbMbI75ZfAkRY8Jgsd3TOIVv8QIACGbU7pkPl5FcPBKXuLU1jOw/7fa4In4T/vnPQnCZcIY2pTp6LwOVDnwyL9UxYLdIMMI1Dq+8L87TqUmNhPhOcxyBFXdr63LW2isPJnGvNy0/H+TicvD3bWxDpeWWOLzci3d0ulUNS1Z0xi3nHUCVWiOIIvju+3sYJw6J8ngsGgDupySG3Ig88Rr6PlxDqpsZo/CAj0TlDdwy4gM7tU4hZ+l0SjAte5QzdvZGhm0i6Fa7RfWoaXO4J/V9DoCUrmdVPwdREvWdVP7bh098uuwiU/Hhe/w/eO//f7zqBxbVygZuHVlzGNzG+f/FXIEha/4Tue30GOKY8+2DYJF/xvv45h8L4+iNdeb4GRgkWYBnL66yiZM5LBqo4+fPOo1PjEvshi3lyp5oTnh0J48qP5Y8uwiiz6z87G3BXZt4wmyHLrCWfoi7aSEMcZyHSXXkEF/yvtqlFRmMEesfzX283iJBABHEK8YJJLhwJI3qDnksmoRtyLieCnsudvV2bN/tkY6JlmYTuahdz2ek5FzyOKZZy5LYcijGR5VwcXPYkmcteu1nTw1u/bXBhjUmZifWPtYEpQIOysACKGC6/WjT80/kDP5x73lX++/j5w/fOazTaryO1/5F1Rm+R7K7K0qrsqGnltSh3lvr6xdTa7Pz91sHQp5+CDlYpC2D+YXvmS/tDqJUFFxBwoeeDs42LUqsen57olJZCTLuq1y7hixz+9qEQtFtY5BUHDR5VWFR2A7VEzLpJ/ktnmCVaFSUdTt+paKt8lo58BVmNpp66xDSAxSLcGpXoZk5Uip7tei5rT9iluGMZFAu3XT2jyD3i1fW2WxQooVsXuqJZ/4DyrfNcJm/yOJKhumT1XKq8ea1jmkH37YMLC5sbYF2CTpyTCC4Y8fAam0z0y4XDP4102/+eM8ZbuYS3glMjPv4bmfzIkztNtOGJHV+YmG6hTS/inIpoJH+J7w1wrHRBlpqufM7rYOCnL3EVCKnJ/MNFZJ7JD4sWVNsCABmzvUVDUb5IuratA0HJ6ZjSLnEuWprlKuX6Vi/Gh4SLZ3O3NVtsmNr298Wig22AV3MLVQI0GpYeJBqmNt+v/0r+0Puh0A14F3sg1VtEkDLfS9ETy+VUBzUMvlTbUI60loaZ3MqwAa4/sMsN2un4wm7BHQdZVji4pOkiGnc/RXJgiozKXEZ3r4+j564dcHCpm7IjOQ0ud/Iy7gp4rxzHLAcX0AG3JbH+cU8C63+hEXNtFNGaK8aF22UCLsAKqKRJV8uP2WYolJGinTdDf61maDkdIu/PrbJ60MZGc1y59yxRVV75MAQghZ5ufH98Qrfo+jM+XI3FwPt+6Aldtr7xAUWPj/VszZeVS7BydmSCtcpb8xxMc4/PHjVw8SlxfJjdp8JgY1b7cNTKS2NDq12JSunww95eoMnqd5zH7bwQ6PbqCQQl76LuFB+s4qw5jNa6VWWXUWGRPJdXotAf93SNK9HVdIfuxNbBOOLjdiYc8PmrvBrNlWQD0+giYqK1bjC4hwCBSG5TVB3m5Se9e6MqM3ERv+nguSCZ3D48DS7fOrhIP4V7j588x+lwlkDd/fVTO69rbpFx5zZ8+qjPWnzcGXRABhgxpzKE0POqfNxqeW4wxQrvHFkZ98Y3Mn23b3pIr4CoJM6s6YhziNVHy9penqkWgUpP7zIFGU1uBGskwfnBYTNTNqgbTXRNGrctPiGwMbJL2ScnTLXyNC6FJpBuj55LoRM9y13OKsvQNX7QgBWYDntAVJGRuZtiKVrZFsVEmijAlbkrMRFHg9OI1rri15xMb5HA5dXYFKq+LY1tkV+QWp9FpbtpclQCxkecW1Dk8zwxCTYD3np9g+XauLBc6sPj5opMJa07Ro6nKqM6OJ1wuTfgggWopeijI0HsVopk+MbsM2s99wHo4DKoZMPyBlzY39Qq8n5V1Md1XX7+iBlhTFjSMp88/Z5P3poZRw6BR/y3xA2LzT8Zluqd8ttZ2KoWvew0XxwfAivj6eWDCx8P36ep/+Zus5ZrW9yB2+IMELkwKm1UZ7rDcVv4kPxUCYxtkKtEkJV1ec5khiKVx6FIVR1BoNcmE9/pbsxKkPMVRCTjB556g0xzJNEtPhpk6Cb0XKShSzxo33rwht6T8sTZQ51QPJmvj8/ICgfL8P42O7jg4W6IyLL3dJhYdFesP0maqo8sO1qzbej+HcbwPQcXlUj2u1yYqbRHIeXFPl+Gn6b64QqYeBBPFn75+JbPk/Ylv4oON9trNyx1zqDp8WM6bpWXAVlwZ9ivVBPVnh90m9yhUGTEKiUg5zPMjqXovJxLTOjyBFzryo5bXXJijoiZJiDrvhhAB3iqifRc7B5ow7HaFKem7/Q9lv2wKQOFA1fCxLWaKBYjiYbkh08xj3D+ci4+SvHIXQmR+MAg5nL3K7mMb/hteimqLqTpIsviLHq+y7mJcE0I2DESNPo7x302XmKKyGcNr7mMIjoQC3Na4IZLzbUyitOUEVNSEiI0ZVWsAg97ev78vQKXIZdEbfZkuzIOWN76yIPAQRBpxccwfqH60UMrLj1YcPFB74p20blrxEpyZ149oOFHXz2x/QuX4P3s8S2f8Rho4O8hC+vUzzIPjFm0bKRqXZUQIaZWHUcpGbgcmID+/7qPhcVpInip670L1451ctp1WPlUfDauAB9gk+OLVgKXpeKsLZVsMqXzQp4SVdmZsfovdwwEiow0HTXVoe9WTpdvscuFTRdEmUsp0Wlu0dtRiW6D0//5Ikqy9GZmNg/GYdVKnKex8OMlKcAO0N8iTU9jTQjZ3PepdP2IzcwHCJwmJzTV9oQUW8vAtLrlvQOXbB+AHEtcCXYVPNiFR8LyxncAHZ50Lj9QIi2FpPBiVF1j6w794qN4LPTs7+IRMCiLPlK3xHDX1JuFbW8ODWYqx2hmuNSMNnr1SiQ6gYs4eM/tzTUuqnUAJMruS3LUpSpyu6vxZMy57IzOi/EJ3YdXBwD2mi3NaoAG4FIZk4hZEp2mkdyBWfddzgVEclhutPZuZeDs+E3eJIrdcxmjoQuyzIzTLNkA+Mqtg7ch1zRmcHW2ueSQD422q+qQjfOy2eNNQlpB9l3h5qtPXQPq08ApLiOoN51wuffgEsq3g4b3ODIssMVeD379QHCbNZPs5VJzZB5df+23BRfBlB/N7f+v2X3/+XbPf8zs5vjfb5sA3Q+cCPOrRcO/W34Jf+epouvWCX3Ylqvarzc3Bb9gR0uY6atlmdOUqc6BiwaeJHB5yyOsFXW2AOQdaDWm8u3Z26ScYdxY5GHXWyh2z4XvPkHOJc7WkruXErpJoNdkMT3nglmP9/aHbibOMpQdyRZVDhrP5+Rppy6/wDclFMVxWH4sBy55s6IPhQi3yAfODd6+Rpwm0gsQuVxN3hvNLVbBiMCZg82DX7mwXDq+4O1yZ0UFHnPpuODnvPdVhTZV8bsuTMdE9xpchmIeLt0Jbg8QoJKwpk+8EbO8/IXY5PEtnwMc+CkBXGb1ACv85HGi2P1mqYl1P7bxU7yeF71henW9OQLbo1/A0sVTIDxW1lBlIxyEItcEAEHeypDoNDXpBR8t8M7B0Li493SQUDjhPvDpoeCf35a98vzm2LXIt97uYZGBS3OMic7ZUs/mHZJSlIYiZQW9NV1Aqgtpb5dLNXh1Ml+DJ5z1vbehLyh+Z5stVVabIoedW6zhCslzSYPoNSt6to8WwSvc6GHRiVtuWZYIZmIAqCossM7WoVfWeZXAS9H4Mprke4v0/8Gos5lSZj2Rd5OOXp/w3RO7yUemfZb7AVyyPja3DePg3gtc5K0oOJJw90MrLsXprgM/er+f46cfDBAKEQfZqIAN1/7szYqaasTjv26zYdJA0szykCwk7MLmcIyV1RvTulYVxaJmHbQso3K6Y1QXZh8MDjzmKx3D8eNZLTVwKXQVpFrGhAbHa2td1IazbW8OORfcKx6bwE17EDTL+iPWYRT1XLJiMbU+akNzXbPZiltxOvojvpzwCR5pogDv0jZ0F6pFfE08F74Ufh++4ZxK81aS58LdmV1pN0jgstdzLjd6U77O+Zh2UXpItXN5XhokJIdlfYO5orzjcm+J5gFAQ3BU2BKq0TfluWjnS+91Jg577ZxoxMJIFNycjobuPbiMXAu1iZ64DhMHH5uY57w4lvcMk3T57E9rr4Isv156ISVcbJbrYpvlCo7wnDfLDBeAD9Y/YGRU3e1fPLnT6kr4ILM8p4t5bWkK/JEqH2xY61XDVp/aV+u4NsZzMWTZbeDybH7ahfWvvKCosaLeiiTC2fhV9JYWF3/tuIGT3O0ydIc6cgmXTTH1uNVTjyyzSndexuCX/BcxgI/FlqX2qY1bVGRxKk6Jre+1K9Psp506uPBNudo4hmol4xoC3285+YCf3J25nnPhv0BqSpanvkfJNYVFHpPNIjqP/wqNruy3N7YXrfbexRV1oaoo6f+Dt0//l0ZvmvrKYz6SsHswYlBXbOOeTuXee89FbXhstsqBtftIADYWY9bFOvQTO0yMDq8kCOWaisKnJh+17trDa69KRvdhl9GVAubfC780Tu3uvBLPYp9ZUXbWNmdRKqs7gzi77IBPUuGl6IWZrmhzW3bnV4tciY4FoAK2fIfqznC2UIz0emTi5qpwMKGTr1JRuRfLCltC3jF4Lp5zwaOpzc/misqRlaFTv9LJKUv/J3Bp9uH2Upa8KzFRorrsc6rL0lqLgN515wVkERFpbsy5AKl8KTkUStNqlrOycpykyT+YxbMjNwydeL6Guioyws3EZ+Hnhobgt1Z2mNXdbvCiClFPDJGSO3M65t0Sv/ns3W6emAaXO2Gdi/WkyaesJQIBJVZxH153Bt2TO02wkgAHNwRXAqMkYMZKWP+4J2oX+G3BRX7+YdUVDUXjVW+4i4G3gslysFvi1Gxy4r+aj3fFzkClKiRPz/72gXctSp07xUQaYi2cWuJKdGx9knTlZ5OvxhMxFaoHSfy12Zco2914t0K8G41Y2dUawqLNmXxzWX6paCSjnlndlTehURNgj/cGLLtdF2YozgbS1zG363xwuzov3J19mJMDowAoviH3JVEcxbHmtn7gY7xxLkBVrsn4Vgaxk4/nN4KmtJf4OCz1hvNBOTRV99lXMJiNDQG1dWHHS/zdFFmUIhwPtf3e+d3mFYnm/pyKeHZU2/TxbYOLZh7XdgeiR6HrmGAcrI31J1yw0hoaDVzEXhGPjgMQAVb+sOryQyDLsouaB/Cwzz+bsesrcAczZe0BHyvrgilzNuDmw2pDhxU+HGtjY0idqpN1t0+6WVob5hapU2l8QneBd+6yCbcMTLZW5cZ3xs3tRvIF/LGuJydzuT0zb7jYRYUBjuO9QXlbUb0JdPeHWdQHHZHBJo4D3tJy2MmBTZkOyVtcP6beeDGPnhs24ampLmR9Lj4e4LLMC0ZzoufyVgSX+ZmELl95TNnrfJwGdcRLe2AHF2efC2ukL17bHeYEaIJlmV/VnZmrqnu937UsshJcUz9wr87Eiqe6oqxmdHE6PrpH4MIikXt/uDNmNH06GsteOixqlQ4zXlddwTd5sOCijUn7+MKDwVW5DMRoqAg/FTQ9vuUzIiPcDQ0bkvaCShKaGUqIxFsIVnZEQWwsVWMY2eg+OhImTI+RXHjVOcGLa2yFYMe3y08bw8UwVXCfs0PgU5mvCVIUO/etubbTVsuYbZyF1+LJS0lGpTlqVZ1hgrLt5EMhNXC7UrimdzWSq6+fu2U/SKmHMTUU5Sn4tHimhS7fs1A5l4pQjZayOuDyYWyJPtqdwzuR+kRU0zSFKodUvi9XDHD5xCex7HNKZFVnLpOiGSMHovK56WbHLnMTiBu6azFLSvqey2R8z41Mh0X3DlxEczrcGZga2nnwNXZ5Vz6Oxkv7LZX7l00mwgCO/ManF3GALKYRteHTGc5hAQXersgJxz1VZKoLFkZt/Vwi3qnnMA1jZQeTDB1+bHVXGPQrScSCOPjildKQzR2jRCcN3fUN5mvcMX9cGcrkULAMGjwu45xEhXtPB6Urk4/vGStlJg2qpM5d7Rmf7GiRKbriotIpu9Hs/Zbtwzf5plKBUSbbBphN1FTdHOV7PvaEy+yDgUSX47k4uCh05evX9oQEeYuT0xp9DLa6AeTtHu8N7KQyb0S2UdznQoP4YddOLTuTN05oV0Yf59TgTcKfwSt3cg0FheDy2ZGggzONDvestwjftTxGQ0UnA/EEM9rcaCgAWIAOD6+5+qBPg/7lwmGOXy+9IPW5Z3Z/jXVii3tcoWerx9X8+p7PtFev41M7r3MIXHCCNHVoqU961jRPtc8QhWHKpW76i2tyYi6GLN4VnTR0JbnA2gD++MwYsYhzGtA1lW1Kmd0K1xza43PR8KQqYl4gm6dMAprHMgK9dzwO7XyWwO7RRJ1XoIk+lDSVb3/+cl5JWwM3Up711GCAgJR1UlDWd3mibO7RqDqYYei+HRm6a7xFo64nKJBnpz6JwqMudnU/qFGwxlNmgh4V0awR1BMuOzVNocVulo1qaTPEqfImidbMDBaNatKosyxEJlGbWwEa8RtPZUBZYel0WfoegAv3Euth/bCxSCcBs8O85noF+p97R/+2/Ys/rbv6u2UX8Vak7fKLhV57XnaJUOiv22z2M84IPjZ2w01l70rzEtV0q6TJc56LfbU0VKNXHbeASATw7NLFjDDH5cfMY8+p/0sUxjU0n485l4Uuc8nbNZ7PJfBa+kMdqsWPU5lleSPTVKVMY21LPKErhm7Sc1F24JDnXEQ2UdWzO5N5bYpDCG9d28kcDc8+hkBDZDz1KJ2xB2rpbB03o5pfu9z5PxubekQn67oYxrO0DoQafOP5vEo8ARqP8SxY54nnMoZEB6br7hS5jhcvxx2riI5JacwraTjEPj9KPNtS6eOBuBoSlDo5kBlf6UHTnlMhi580nHQ9xXiUkE2YkOlYJt+nuisEmK0TjYLKqmpoxoOKhjnOUU+gOEw3AdybnAuXHjtmSa87YaAwx1c1LoPyLDZr0ZsVf7vsosbR47bw87feN/TIehvPyvpnA5RRsiBL3Z54LMGnl2Nv9MvOT+GPq+vNti64OnypD/fd0xYs1ToDGs30Ncz4DRfxHTPONQxF80H0yuaOeIeuvPfEOqnT+NHeoM59LPoCqu/WR1vUvJtd3rmL28VFYN9efdw+ZCqaFjsInuibwMdOqpTtUZXy7M22WaGDUksiy2VTGBpTzWWR1lF1HEErbZfUJA2OTE5sV8pGLuHx3nASgRrfd219GKopcFE6TFIblg6rsa8vkXapSfB5SvxQxlrZJWVzNfqWm7j7VJTdz6iaqzu851JoYtSo3L0xNQMoi6WiesIhD6NK2oMxlPosXe5Rg09TyMZ3kuzjVQ19QWZUMsZBKd3Rmbezq9dzF8hH0+By57VJ9ijut5R0300CCzu/BFwe3/LZ41tsbKu0mmYUXbeO500+pHWNDWklYiI+emKHQYyKxPjbEn8GTV6IuCCNS4x4Vuzox8GRbApLer3LCK1x9UNslJWPafLrvMO584As/8qoNwBAIIImLqo2rLR0rffaa8Le4NVQN01T30oztlsSd+BP2oKMy2YHFxuC4RO8TJAxTtjhmWyDN5KYU2OueBZGvbl4k2xC0peRk9U6EKgZLf1xXMm5OD2qPRRiyuNqqY3jIifkp47J7IJ64EvT+bCxc1q+Kd9xiQvxaLTIK6VB2zh4Luotag2rWi6V0ihJIUXX1vLZA/aEA/n1Zs2QULEZgCiPHfBJnDiMW3WXEBSQlF/Z2fznnAw+o3R/st80Zbtqe/LcnOyhArnIza13jyU0DS63l/1SW02Ja52yoeEyzKwIEnDPxGCEX2cfdBmxE4YOgAUQA6YQMQEuKhX9ZfNnCYOe2W35kSTZrxKy9J9neWD/YbUVm4GPLU2hQok5rnc9oY1OhTCR12qz/pei+r9OqKFofBjCN2xUciphozsTCsbjtVTafUBXqdfC0sAzsEnjRPUcbJH/sjYSV31lJKrv8A4jrF98v7MOH6q/yAFJAUir+xS3qE7UfyV0x2TtHqDUgN1Dvt4Ug5Q6uKhxScmdrPqkEhOqjyR2fCLIpx0bnD2slmjNcj2Ym+WaU+c+GNW52+1dxOWpv7E8jaaRsRPsPR3GAW9vCak3+YDqJwrc/zobKrLG/UG5RXwdxa2ggFUqW/O6RrfHoXRlLspR1xPoS3LEONR1BTSf82vefzlkmlPB6KwTiKd7F+8BuIAsrT4HvsK3dGO499oqLag1I1Ol5h8x5THDs6p/LzQ6/9+2fY5TY5UgH0SvlO1TLnOrms4/Pwneygv7gq8xx9lZHzqbDq8bU8P+sBt5zthBveeV1fYy/3AoQltKeNdXXngK78i78y4mH1MahL4/rjUL5mxFPqoCmxvTqYSFafREiUtYbm3OsbkEbYUnQ7Pi+qzOq7tRfB623/KzQb/SKPm95hyxKojsJHBZcTYnqiiNy1v0wJXCNLLpxaDLrUykvIya/Pn2yVtR/kidwUr9tA2FdHgQ9HU6nwR9pZLT7zJxvJy/82VXHQ9RpwS98AdfcK9Qje+zoqQL6KBLWt0Vvpe49h1xmsKRlCfKlOEPdYSPAXYAELwX2wBvx62f7wawsMZuGdeZHaXE9egkrG1J9FNh6hDvu/NkmO6iISH8F4jhtJo5J1bhJOwhSUBM51nuGbhIkURzdsviCsH4FrtYN7sZMAF2SEmX+MjouYVfPr0rwMdzMQnCjkecwnLFDhbVhBKypOTBFPYr8Wj3+ExyCR3yTKN+D4Qqzxmn0mOUPGetD4p+O36AJ+MHiJMbP1WYBtg9614MzyR64jOHjM8Z29DGuMHqS8QFKMwq0ccBgMtjBMRbgy+bGoPYwi6nz1W5Bl06m/bqKncrSjyD8ElbKFqXuXPBGzW7RveNykaGKc5e74xKS2fjz3bX/T+Z8tMDuSTx5Ouky+voVZ25oW5FJ8NgsE/agiKXekQ5Jx+bK/BhdVD/f7EkL+pMSpdcE+5Xkc9F3Xs6F50d9CEqBiKdofSuss7JmESX49bqb8TFLHAq8NwqO+3sSjMJwEssSu6CBhjx8SQPKpRUGbsiihNXdeTCHJXkJowH5bZojJzappXQmUaHexMWdUU5tYpzIae78EhAFhyWv2374tENnxL4/HHNFSIg8IXVzn/Z/PFuwBQVm2fsUij0tQ5xUlQ21gCzBU6dwKBNy8N77Xk7Jf+xA5GyRCHnJ2sDmAAv3vS8sutUyV2yAy/mKW9ZUiuAIEzsLzyjxUfttSwJHGyWOmdTKUcDugojOXDV8dBEJ0yx7E+zrSKWkABC5VVsuqojtlb2hAZCJUea+gPtsMIjl32nwyyL/Z5i4O8auth1cayiksYznRvJG0s0vg4idRJ59beyPLqj7FvQrPUYc+2JEMluagwumNKl+GgFtWGca3a0yEtxtMgCn2bJ97KKsjcfFnnAsj1Lru0aqyalKE/lmzpnFYD1XGpwf543Mc2qCHwo3kKhcYE7sFw6nt+fkRA9NRiS7oKS8WzyVA3UNWzzGpmKhqoYiuZjbGwPi6YTLvcm56KZx6wojA9blNCBBi0aK3fdtT+suvy7yO7/3bJLD6249PuVl/kjP1VFGk/YfTiThcHTeS66GOqLA2g2uptT4T07J/M77vmVXbcgTiN4Yd9Yeq60wbF+zR7AUjkzn1m5ZMCR1yoRu6Up8M0loWAa0UkmujFPp8pk4seJNmgy0YlM03Nz/tgQkEIURCUs957Oq7OevkHLjKpFHZlCciKwiGbalU//Fxcu6wclVQF7sqds6yK9WGJXmz1HrhBvVUxzSKRmg+ezcDBxHzSbQW6mWNRvlucJdKtbSrOHLFnbYC/f5DqVxZ6x0lSglnEzFdp8HtZmJz2p7UO3ye5URW4n4IOBVsBxo198wa7SWA2xKTyJZql3TM2uqZlLaWYlX04OhNyTerXTZOvp4OgeeS6+fur7cpnRjY2B9f9iSQ5fwBGw41eLh3/xkcks/HT+wE8+CAePJbzAf3mODWBc7QMYN9oARmVJntx5XWPqXy61bLFCejwIlgH7m1oWJfUkvGMrYwGI6iKaTKo3vREJvqt92YAvrBN1RQIr2GvBsbHIsl1HS6hBiCSKQeOMJJkidQzKvnsvhQmQUs9KpqnaU+i+jc6L4qP9sQK136unNZpaf2Gy1meJGIzZUdOIayV35MrVdGfau3tDE2ZL3Ki15OT9HYrBmrj2O2KHt3LkPOaLKw8qUYsPMrNfXvVZ0eLRcUlZ9opWlA1JpXq2H1351e6Hbo4yoGo9PeFCNmLHmOp7sz2Nm8UbAf3gC3vAbA+LeIvVXpOq7Q5AOWYcklpJOe3eOF03iaJqlGLaElSYn1DHd/q4l+Ay6PO9WtxG5ZxzR9lwFnraBf/Fa9LXH9+SaywCQR5wqm7g1AEri4Yf/PgC//3zps80g5HXZqcOzYgjh0Su1YARnIiULxSDXpJuxS4f/cHhIOYSS0VWgco2RmOp+NXLj4XBoEouiHNhPAv32/lqrF5WoKaUK2twyOd78q/xGxoGqvHPivAbnV4hfEnEihN9gZaqT6vTJmQpj+S3k3c66Iv3ah8KBWm9RYUnSsfv0mlEWXJqBq+GCdbHe8NR5/t8mbdWFHkipsgFa7jCNi76UJAZVOfXm14tUm9RUSzzSznMRPxP5VGB5BMltwjk2hmry3xOxTLAN4iw0llLbBWc/J2DISZSJn69Mw+UC9clVVlavUiA48YYxnKSlT6qcUMc1XgsE0lJIVQOyzfRozhy7d9a1G6qXdEqVXBrpYGYXFkbY+QH+5t6CIGJvxda3xCI403Sn/7Z8qzmpABDPEFMOfU0AwTiueS6mavNSqQVxFLU5C0ZMba4+1QOWYRNM3Z99eROHwtb+CWPhVBssKwBue5jFOQ7LgS6rRT5tfjTbPmdGfaEnO3ansCjU/9LmhKtFjvLhrbnWmZUCW4dCMlXDYqujO8VBtHHhEvf7estsEJaBzINO2fHsnVT6DFeIlt/VOfeGFks0ApnCvjb3JRTz02wYvPqDgSWwNxDwafgOhx0gdv2oUgU8jUvPyIVjJOg/5ZEaG4NtACCxOS5ACXvZcAldcYv9s545byU01Hwte5EIAQQVRXUhvF7Yc70cYv4eFqRi3iVnQmxW7W3IKTerjtAdgWbUorpikoxdoz4cSEIqt1KA6pONd75/TcV6JZ4LQuMjQjzYnlzqGSAMXGNsPiN3vUzz4HDVD9qzQgUv2CgLPsZ3q9oydftlnmd4RPpgRWpUn7kEmfadqT1r32m18ff4DrxR4IXTisiX6hDe/FbsRVnk1YmCIUJ1njbrkTkVLw42h2coAofx7U9s/UlmUURWEJt6ERIxEg4eo2rGa2OhzLQyoZKMupo/mBjkfea4lzXqvyhrh0Xbu/6i/xe3RULJdFhUVEG/6vzwsSQNEadV517Z7w1AeyujhPagcuNDSEJMicDLq9mGHSpJbqqMzBQzmWowOq9EuqVx9KY8iAC6FRLLvTSPleYq63pV+w3OEq8LyjDYz4DeLHWecDFrQGwErJIVsqUpfy+rPc5jWIPbMzAmVo0FO2qhX1vW6A7qWanSXL9N1MvHozSHMIUlZk0QyIp76UEvOgz3bfsIn0PvJ6pgguXDCNO9E22GiyAY56jDL9iDYtd6okn7PChVqqSYBwrXdsJSzXBuu1f4MWoZox3QyyDA8KWSJyFQQgOsFdRRcTOahuyBckJRYtYeCSMHHghNlg/KbclQtXrTv/HarGnqs5ABhG1/7iTUBRhSUYEfFnvCLjEe6bEtgiEiyMGZCs9QWN8rdYwJXqjs10ERpJlXB9JXxJ8HTPMJE1H0zj6RDCx/fPSDZ0UNel1ZaQM1JFQ0xW7BLty863VJNURK6xJlbrn0sRijvyRE6Zec+VfJNOz18ONNLfozbIwt0gJF81y5SKwPkP21PsV9cGq4lRseXCp6tyfIUyp56j8bEgSlTjzW7M3P3CjmufIUuDDwgECtXrb+DR3dhTVphYktelLqNy4RZ7KLY80f1mgSu8iKym5VpifmpGlAbXj0VkCr0rZTN74mhLtWYLibdHzhq/dUML5+wwuXCYsqdJpZiww4YsGlYtklXj372uGvIfKhT7+Zq43QAMrf/d5jARKTooxft1TO6//I8osvF8VJIikP6a8oyosilm00a306JrTqvVRvYv/0Cz6XV+JYmP44iOQNNIY00kTP7RKW+NAMswF02RDAz5ACjyy+dUGl9g3+KK6EtCjhoOkX63JJ6nJaI07OClzibGqEtThY0ASrKRZ9Godbh2Y2NHoz4yaD9z/wZzmSyqXiDaiVOXAlQmSvtl5aWOewHfng9X1BPdtZ1x1PChxfSaiQs2lSjy6MRMXuURKmYvys91nZhd7Q/OBM2F8yom+0HOs7k2uSVKrUFuQOpJkTtz6BUfstAKXFBBt9LxbqUep9c5haYvTY29UPJaXkaUpisRUdibYpOK1LZm+0xIHu+qucF903bLEojSK5KbyHdmuUWH9bY2a+I56MXcOLhqHpnLDMRcu4R6waBc7He5fTnh5sjCIs0ifhZCHv4g4mybV52rPxV9pwJAa+U0dKvIaxJvSWAkpBmlT0mgbsTOwZkyBe8B+y3b3ZrlVoDmn3lHSMM85vmCm7MC8sLorNKedzRDSTP+pO0yqXeuTapf6gFoO8HH5sRC9h/Xj250SLqouhbTLqcCRk0Re8alcm+X4rp9jGS7M2Yn0tFVvkiinpNJO32Bql2ZFa+lKlESlJXFJpBqrv4+37OFrgZRc5buFIg7V49d7HVrEEwLVN8tC23oi6Yo3hKc5ryrU+7c5A6jYabJ7HTVUpuFrZvMap3zsvLyPXU6DtunAdbmYCAPgYCuS57IkMpK4npWe3Om6cJOE1MBEdBVQRgzMGo+FS6QdkyH47vbsvkp4DX1B6lTXTUKFCc2TvMOEWeFEp1aF+98qvztVcMk15g/bIsEc2efBhWf3mkTuoxs+/cOqy78tsEGLv1o88qtFw3YsHnlgyciDphp16ZF11wAd3AqM9X3vKtzogfHGhkC4kD+SWgF3uOgcNiq5DVYCViuZeBWYjT96MKRyiIySwiY/QTT+8pwL9OJp4++UtOfELvkunLbsTGiwVoCzLKZa1tYH1ikOs+SdKqIIo5bf5jgLbY+P7EpT7gECTSYtjuRXIAZwqYyT50VIH+NUa/5GT2x4MY96KAQ4YzyO4Ww28UJ4clt0YcQKO5WIYf7am3B2L3pk5H5KcRzGpPlBcuKCnovjy8vuubzs+wH+6Vwv9itsaTgf9nalbyq9vUD1HYVsWpYt3rWgzuYSv5WAC5d9oUdDc6vykGWpwxYILqn2lNHvubU+oFTIVw1bI8ZV5lPJqTIeWRrxJOMf5I+Y9nis7jfH7q22wVwPlxzJf0P1qTsHl77LOeewwcdBSIZOaVrclse3fPbHNVdMLGrR8M8+HPzJBwM/fr//x/MGfjp/0GYVfXzx4TVX8GgkvIAxsUpre8ay0epjx71akFPDyL7Ys69CstIB871aZE5TcRg7bVMH1tmR9Y9SchfA2tIUSBBj8iYqN7CcrP/ImeY4Gk3nxzIJm1z/ca8L6OaqRacC7V3dg/ui/6JPXpGRFJjEizYhiKjjr8knN/K9BzOKv2kGc6pTdF+87T1TUgZSmZT/Aqry9SWCy6/i6Yo38LorXaaCkQbONfWP5dercnQ45j7U05y9Dh2u+M+V3B5noXEX2C1Aq0XuNvLYKkSeueOq1rlML1+qN5KSb4WuomLZ+LyhAZwPe8LewIUs/nbGWLL74sTXUJyvVMjXUJemDKsoiVfJnQx538s3GaT5bw0uQ9FXV2O+evzYwFm0GNw/PhkFOCTur/nQGgj9y0XD/MofH15zldX+1M7rBC8gwsIaMxqlG+p6QsL15EA+0PSGOR7ip7B0WQBSaeamAg2LYkQGgvzNM8QmzbveNHoTsijzogJH0voWeTS0WTeFcRarIulLJcxiX2BJejqxbMUWU0E6+SZ7Twcdk5Qe0l9SE52KODLWgSu5or5apevj7ESNRleeQhHTrWDE8JRD9I4LYcPY77V2jVsobAmzpcYIdKthnVAUF4/n4J6Mn8TGr3zlI7ECpS1BF0T1+H3xKompLAILHlCRO5JrT+TYMWoE4V+arCAgUDemdH+Vt5aHcqMFbNdcHGU1fJ3JfCr/DBJ2USGvMvIJJBwhBzCXqXVuZGscHpCGLqRbwAM1bZ7oCyJBdZmpUt9j/t5dKEVLvkwDNNiXMD6sDch4svDLP28ylX8bTrTamoz+vNEqQU/uvP70LtNkELdtTOJWfkSxw4dMrfxsSAFs95WvmuJWH2molJ5uGNYGCqj8xGkVE7msDAGRtUQ/5ygGAFlDkGvurvY5W/yKVWnCMUbDA+ys8GRuqMUGL2RuiU2Jor0lQCmMDsvuOBxaIy/U6qIisepBVXE6Uk132CSbYvNe6t9rjHpUiWIroRkxSm9FeHEoTi/tvngnk0ml7Zbmw2lE2W7PbY8R0FUpOg2il9vCldEOoSGtErvjVHVZgYXo5RXG7EaSm1PAqEFO9tYdwS3d5H0J604E3t2u1tCyeHpo3LS5rD5xV94F11UNNcEzIapVs7tOngYk6Y1SWi0l0USk1oSGhij4ko2YBjMXv/9yzg+V01eT+I0Z9tPJG6Twp8EldEgrZmbHXu06cq8q5bHzOu6DiPwsdU0jwgTZEzAy6UtJQV7dQ/yFO4oxKUTnbKxnHAfQSvVgfKIFPsOI2HuZByzrHRq48bIz7IAnvFkWUrnG2RPVpfBLwjSLhirsPJp/VOzqv4UtYe6qcquar6rZF3tjL39xay4jK+HFUMJsDrJVW70ssieS2QUE7ZHvn22E67scnBSlG9JQpP7MUIE0O1mo3eCaL81xwtkYcJHid7YmLc5O4v4LmCbRPUqjCAUo7eOmnfJajZpSJe4tFyFV1+KLJaFUJIbu8jpz/dgPGpzK3Ob5frGcNXpFjqFGxwms+TsXXFTG5v7QB6v4NFBso8PCSwp9SvSRrqCDU9udU3iq6QrcgqrYGC19uf35kalu3DafjZkYd2pzLziWE/paeyIIa2yLGfpdMTktDQdxKW+kAZaU0uWt1GbiwSB5dzY3RkbzvFWiTuSa72jt+S4zdNUbzcXCdNSPP7M8n7+/K4jvS2hyTmWo5qq1Z5431L9z0KzTytWuv82ppFkpVt4c52jOdoKmmFQpotnoam+Wjjlljxf7uMWXvfngKde+s5Zo145RKcqmi1TaadWgVNwaVKB3eOmRe9/cH7Sac2zds67zmuknwt3gL2qc2em8+OJYCVIltTKqTLb031BWUmUdtS9P7ozI20+ZXTGyBFvSuzS5xo4ol5dRqM0qRdVF7n/7UKiLCeAaMqZ/0LdT9d1oJFgq1fMW232QpvjTkviTdIZ0AjUQCgPgOvCRun3oima/VeY3LilDLHzZGqfH6QPv8RGL3JqCWrOQ+YcDJ1NFopWeIJNSlERhys4E5YqS9nCbVNEXUybrp1T4biE72Xky9xnWu7cSmp7ioHs+0l4f9auGrKS/lbjUYiRN6LmM33dFxU5KmqJNqySfNoz+y6EIlfLN/9bgMnwtaLXX9YbYuND16Bb55vZmWRjVnPqS1d+syR7inomOpdBdjCwJsmo8KDiSPUTQFNMBs5POk2Co3AsH3AnsBhMMVfDir57YEfoMCIvUY8164L+8FghgZWJAaW68RjvvcwkiySAejOXJ4th/tN8TBLKSMuf1V0cnxSqa3WHDFP10TItQmqvdnhFMUG5P7Y63MnM+jQFqi2LaaVfU4lGSO00CStQS9WT3OnHOmg8ysg8pU74zU4UVY1VzPFo8iVDq8ulc+dkuQ5eaQp/NyHpprAIv1+hITciVmLb47K1ej7P2H63w6PfpUKvkWndUtamMJ/7Pj4RMZV62e20ueYvGIRqZoMquGQnKuar/S1rcVR1hKN2+eKOLYy0PM+DJciUkjtkQ5yIon9KXnX4d08lqUlcG7VScf1DVkQPu0AUyeHNejMqFIuZ8d5Vl7hBcRq6FJHmjJ8mlWc1t3hkhZk5sTcb+pC/3L9/i1JgPCgAT70TBxMTFSjG8WmB5Jr6MFYOje7zWaWk2470tR8Ss8bfG2eH5bzm9Zcau64RjPtoxZnN3WMGbd5kdhRcUY4unXxhPeOBMwBTNfhapfE19fkdvY+SVdYUpHNqgUjitNJAW1cCV3EQRBTgaXXq7M7fG72NqCNK71/flqKipmJrVlMuutJaBIMSzvz03cizlQba35CYcJt2JtSdCmV/0uZedIanZDHJeXi0NPF0p0UkWozbimoC1dcy4oswwgCQ6odGdNoKq1jyXd+Peo+lraW7skozqAo5kz5SrvG3eoBAUQn1cgZqPajyJq9BVmDJ+A+hyTb/mOBS4LkoOZucQ1PXcPGuWMsRJV1C6nPW9IXS6qfjx9yosUitKEljn52EvSMs4NJ/s1WiI/4yTVZ+NFvmypimWhYqDpMa0O7GSMXF15aR7phumQlJdRvKW684iWe5jj17zbO6MyHB5bOOnGuRoPBeXoeOTvOZKd4tqgvtT7E2MinrwIFio5d7LK0LXyjr7Lljz4qP203h0XmCyFrjWQA+TL1MWqeUlvmaykvfiy0lRofvWhpAm9ZbbGquksaSnMgreSvroNulfjedzoVBZnElSfjaotyk1IIUXkEUKnoJUkaFT5iUpXb4QdQXf9auKTyF3ss3fS4utJvoLunf8Nw1jVcZXo4tUGFaKR2LgoeAd7WS267RzR/g8XN7G8zfUBlXVefLrxkVOqt01XblW0rJYKVfZa3yfp1rbRESS85Lwpb4v11xe35cT+p6kpUijO1W3OuDJPqWHUtAtNbIjbj/foezvlMBlMKqZnBnO1YnF+FDODD9ZHopmKkq7+2nX7sYiRWYj7i11vtb6E0E9f6VTSzTP3Oizw4EvoBznER+atSfWR+XS670I+/VeoQk7X0NXXQWar6ZStFrg2LSxJFbdSEaBBcPCl9ncFLh5rChjWxy1x8DNuphIPuC5PbHCGmOv85h26kD3FJe8MyeSJFFFHaqqyF5VrGkbyvE+b3eiazL9vvxqkahJJzOML/G7FJ2NWYc8DbjZ6fmvJDDKX1j2H7nqoLaN5yO4vO4JtexITCGFvBXt4cpf8qUm/Dpn1Kd2yhBNjtKcyjA39k2veXNzU/v1Tr9rY1KqaUCaLmNX1NnJBkpDGf1g+ZthBEpWWMd9rklob8q7pwbonvyZMKoZJTXSm6oCcpUSq0h+4srItFoWOZyJns4HPtEXND2+59UiYX/T+dBEK+aYmu5FP9ncFGzxFccX+S/ZKIlIXoHPcp+shuksjAJOiq5VCd6QiVAkZGtr3p/PwcsxDt6Re6NyVRjb6BMX1ak0szxseqn8xAsLXPNZi0caMQqyQAQAbuXx8C7i/q/wFgQpidRFTab63lxBtDVOmE1zo8Mc0jO5VklFLkkSTZ3ZVR1h+dXEuRanh+6Q06kEsIQj+zKQkSaTqHo1ubnz5B7PR/IJgW9htyYWaWaLbqXmNOhuSo6r4FjojW7qDy5SVWeY2aZc5oRTFtQ5hRVxTQq9MrC4JqMU5YKB77pju9Ab7rnLWFp9b+C2qctB3BPp7KVhb8avGx5bKeOxhDj350+z07QGzJhbMEklaMKmIc2cklOjbH27l966Lk6WmrVUlKtbgRohme0ppwWZRllJ02stbG4Mhqp0WJZN8z0EF10gOduKEo/1BEH5Es+YclHmZVoZU6AeVJ3LQ3pFl1L9r2onSYWhxQ4BK+rCrAmJyPF3aTgkevj7VWEc2gslcex0oem5SJH71QP2NNyQQpdTsI6h2iAZJc3KPVFENvT7H83d4AWpX67R9tWqztzy0NDF1HonTFGFu8hhhW2wPjMULdXXpGxUkknB7o2qUZpDcsferxn3xUDV1cCQtvxpik39Oa7XufwM6BhLBWJYZnw2aSS/czAqWhTnFC3+7tLrz3oljnvBVeJbWE2tP6R19sZp86Ko7Y8Ty1QuAVAafIyspiN2uIIH13C1t7nPPRRl6LyYuDDK0LG01Ngt+MirAUfC7nhCbXJYpHdXGLtGUh16pfOetjnvqdK1wcSpnbAhK5GD1fPVGHvBD8Wd42AcaXCsJ2j6yp9KkemhjoBu25oD6ypsmb6/LvBe/AUOLotqcsMqdno9HmRMExq+z+Ci29YRx4OqJFHvvfBsCAYuSr5EvXi1uikFyOXDBz7obbiaDSJBZo7Z3rW4wHmfXFCJvLF6ldD5yEuV8w4HbQesMM2fB00w+se3fP7nTSZJJdFMQiRVo19xxcy5Ptt41fFwZtZe5TmrX0gXer6fcE6sUnH+hZpq0hDaHZUiDRWQLnPWilpDD45kRDY2homLZWfDVPYxbjN/OZZfk1KNRvxUywcP3jl3U+mGrIJR6jnK8vRqoidVlcY2ezZEXUjyAtQgjmfH5ZpZHtjPfnld7muTNbJzbQONyH3Dlc522ePl+dSxkWivKplrqLbGLYZJA+2hLSDN8Hy/KqiO4SvN9GwLW0gQ0D0Z8llKBksnMAU4GthU5kNvVJmWeq6NiDkZ4g6MbanvUlrDH8Y1vMQLCGsyYUiaD9PUH7KqIgFrOnViGKUGpfKoXrqnLYjUKF+uLWe7e0mbJISe1Gd8egQfTKwrCQ+vi8GRIiOLxF0pTQLSyg0PXPleh0UpmJcFZ1tUsdQ9bTlDmRXH9KnVTTogUt4u8K1jYU3wPvj7zJjilSCzmoCUx8kpADWGas6q46Hug2Vgjlh5GCm7wfnBa648vCbwg1kVLAM+gCZPq8V57Ykg+7TaNzH1436QhGncq1KFa2UKi9y91wZYFE1hdYbxJVvZGWVixblKVZvc4Kdzwd/ZnSGA1vjsgZtGLhOqftxisSkMh+nK1YwUxCmOExu17EygY/CAy5u4kU+6RAbI8lhOSPBLAk/uqUZxrz0R5saVRg6bPLKaDKGWqweSbvWE8er6IEbJgi/wiFUaLknSMA2lTgWj+W4Vy+tC/W591IXS6IIwVzfqaUr+Qn9RTL3sWAjAP3IHQYeijwJX6ll7InD8ik4GGk7SOe26mHcZm/pDvVniD9Ky496x/pVD2ZrpJskR9mpDeL484y7xLpyfl+PNWUmhNXAONzeFFnMuI+/VPvxvw9BVg+lAag8dDP5h0pRXH5oYcSzU2bEn5Y2yqKtQEZh1i2tCKkTEOQXb77gyc3AffAAAZ2MnPNGXq0/J2T7uGWWsc2Z5GO346Pprf1h95fcrbd7AH1dfAWv4I8uA98WSsOwSTyRvbc54HE763tgYqiQyd7a4pZ7KXV4XRseKuCkultBN80YEc5q1aK71udAZVB/HlclTqEgM4LbQiKRElYIFLuPt7kiaPN0dE8PiRwSRtAu5UQGaiMYTkqBMpRM9AsMtceEbcnq3yx3034uDwDWwJSejEYX+pOzF7QNPTWP8YohxLCtxOfSdpTmznzijn6td4FpQ8w6H8FbkAynacU02u+R7lhMsvoIGJEn2VO4hTsHGTCO7JDLU7qifS12AfUUs80mHVNnTNfXhJWqM3ODOaV2POSamROU1isTkTgQITY/J5s7SwNzWwSC4lYbSrHG9IZlHGqiwtTlM41rnsKj+kq1RtaMw4loKlpNkoubM3aKFaCyEnNBvv0lySuCSiogqOojw0zFiXr1yEKVeTGnwXEypD75ZfizHnZN7InIE8HzUA2kpEi0+mvOKRavTnPO1zm4QBbviXOg3K2oNIq8SoMLWbXDS+msAyu9XXNZIE1wY65Msus4y4N25x3ww+VzYhMQcRZ9RZzaLEBSwtG5j2PdEsRGR93BnFGdoioN+6oOVYDH6hPgFKW8iV0VcTwnKymEuzigwcNGmsimJKiYvPTXIqUcuzdlQj3V9TI3pv8edhyrf/qDrnPMVVkearEJOsai5EZqFBnbbnKmowhWozwdtJbOW+C6n44Q29fJxZ0t9sBxraaWL+y2oDl5qmkmksURphsxKz+5rRtKYbgOwBsRZ7NoOXE9Mjq+gauMy7QS1gcivop4c3o1R73JbnMRkox2b7c4WeKYj21CitK4kOFPVL6nbZHWwNP1OFL5WJ0xXd8V+S8mYRWVCrIgzcx3kvnGvNV5S/U2bm/LkhPe25RRwlFuRVkav5xzEgqnPHHyAlv4gRZaVHDwfZTcHbibZed+By2kXLtOUDFE5arsDAZTVpQkVAmNtEUuOZvj+kSa33GfLiwZe7G7k6uO5YkEyPjnDPJmboVLc/vZQxdAMirczI9ke85FsmpFkw5J8aAnO/NPFX+G98768UOOZ1bsgScfUciIdmeS+Knra6In6Kl85ElUSH6zUa0OinMo4lCEWUaK5P5STlcw7OZCjk+9vz/HHJOAq9X/x6wav3p5Ks8rMzbFt70h+z56IWM39QZ2kK2Z8x3D5+CNfkEuxviGo2CpekIQl7jof9eM4tFcFI43QfHl/SLhw6XgObyTVCD5JiadO15/IycEYpsQ0rRwW/vhBzJ1hGDNjBJ2GOoZqd5TUtPpgXSDp6q4pDZ/0GTTiak9b6DCUxnjOtYncAtUlF8YHi+LE2O3NIUqVyyDtnqSqIbciybBzK9PAKS4v99GopCdC3Wdh7IYzv8mjLcWMhzpy8/zSHE6djbt2ajCvd0x6Zqp8t7qYWfnZ0PuW+k4CezOa3Hj6j7yYvss31wa+9+DCR+S2aaZHKs4XeJ3lQ5/COTvSK9POk1TL1OqG4WIT7OQKwsW+Uy9ZgXuqC11fUsMlZsXJWLMPhjyrbDQl/PRfee8ziq4/vvmzP627CqwAMTYRaf21x7cauPBJOCEIYsoA7k2UnQlfQR7ywhjwz6nM62bSpGoWSaGz+5r7c61GXAThi9p893qRqK43J7Ut/kXWLzVh/e7Q0aesZ+LCiOArDZdzI3kz4Sf3XKy9IFYuVLlTd8yt9N2qc1eZAsMCL8MnMWD5bss9ipmTYdBlmwACvlTbPdXKzF5VSYUGtW0V+A4HFgLPEd2ZGyESjchKItEIWXI2Ux0S/EpwAMpBoNtlGZZHt0hQldK0Kr6kyovNqKoPeRAl+z6ML1ngzSWYh3g03COJNCtetoFZroOli4ZLzuVS0i1RJVbUhSnX8+M5VXBc5JC3tj6kV4hxuC9p59C0Xzm2+2NfmMKu0oye8bZMz4S2bXVs7zsdMM5Ip1EXYsL2EbWVZQV9ey99U8TfOwcXdr+jfuk3Neak4RUey+xwmJ+2+R5B2V9lyxm7ApPt9QOhlbYgDmxVyoPLx+KUQEFyXJUS1hRR7CwJLL6QMT4scrnLgHNatlP8F41M0phHhUWajsSbcksI32q6c3pr8llkbepteTemh9703NDbMTck45OrpWGsOfGqTPmjtD1It9RlFACO+FF5zv6bJpBpM9zlfF8lPlW57M6Q6/pvR+2pO2piqlPxphOjASbT5ekPU+6wZvESkwqBki9q2rAOAAcX9S5q7FzyLBTALjgSutjnVYVtQM1BGuSgrVszWz+uzSVElh3LU7fUjqLNw/aPinByjV4r9FJOhXNStLfX+Ejf9ScCtXdmRZAQl0renEMhDSzy91GXfOcGsUpX1uXyux/GzyyKwwcRF5QQlBurIRCr62NTtR8r60LqTXxuff3Ue6nNCbze6l3joL8UZ/piY4SNvjwXwvPNMZG3PLrPyvqJIK6S+Xpv0NNKOd6bG3GnOFfirWN4UiOx4b7NCdytUSz1mys53Tm48ClZJxhKaCZy5f0ki/3UTqeZ7PDJQTuvz3AyW5oGrRGrGtX6gRPbpOSS5p+rzQdb2eIc2aW1uXuvqnOAsH3BuHVoXJGFRRs/fXjtVWBF82T5yWOwhn/xfF6+1PnjKaMmAU12TkkWFrUGbrFEIV4/EPoqre/JiTnzVMPy1mrsW1QL7pnlLOIMMJUwNAFWsywUN40Z3LM1IxODebEhT+hlKN5O4Uw6OvOFLweijrcEYiSApu6eCRWhmvvDnNPKc2GwRtDr6rUvIolsUZNZSPvG0RSVeeHn88635oqx5jkV1p/6p8fMk55/OKwQzYrQFdaeEdQbvIeAa8V7AXM8U5Lvr3vNSAIdytNxkfe3h1EHdd7QUOKZHe5Lcn9eiLGbJtXwdotrwgtZgVwuXs578TW1e71RFm609IDFyV6Yormoj6XNJs2u5jncaM7JlsAiL2oNO6IcIumKh67utjAtO20VrHAbSd4e0tIqWWbBLh0LNHniaEg8Sx2RO6hTsR4boxqe1DnH33TRRE5F8c0xs/HuL5lLbiqbLUuIC8Glfy2O9WCFP+XDEjVSXkOal3rD/uv5U5x5/KY3AaypD5pAyz0wSdncN8vDuHi1U3P/wDKsTb25clvUlas2SPNZtn/xyLprD624/GDBxV8vvcDBg4dWXMJ5UdpFjIx5VYHXUOD0pA0NYf0rxMv25mpcsVLLmlg84Wiu8SqZuXxNQ1B4KD4VQvfk3G5rDhVrRVKTEEOlC63mgFMZiVzhSBJ/Sfovabji+NwKp7JWve4QEiptkRx7ZVu08mfGup4OYfo/fNSUsV22fv74lkAjAmK0gNXj/q8ou+Ek6evq+Xhub4iLtYDfLAt9Q9kgK/lBCqWfU9fI7q+lLvZ8lFjnc7K0pO+tUTC6ntJ84V98HW4TJ8Eaue+PbrhGmGzzgr2RVXLx1iASKFGf8neOONnGRJ3F58YGZmYaqQL5syykn0VTWOj4u/RoyOYoXZ3CauEpdgI6i37JTaxzpRvp8hV5qlFV+VSuVqFaVUgdK6N/tDo23IpSfMD537VxqGZLvO8dI0FS8/zlvJltubFt+ZXE+65xke1ie3Og4YrG9sK+XCe0hjTPqQyx7jyfMfzqgTBQMUGMkoIKsP/pljTDpw7FeYnXxTFPcdCz+WIO4q2IU8vjJ3Z8CY7gsPx6ycgDi0f4yeM/rr7CMuAlmIVC/UU1kYB7JEi0yttUNKsK4vJMXXNRvmMs5fA02U9eq4YEJBda3CcxPrlQKhNwFzECkSBEqRK+ANOVHcFhTnmQvhvkdJW+FSOuIWZq1caSWpOEO+3DQWt2jKJttQvWWlBwPMQ7Wg+JWvJaJCVp2YchlmNmZjpHUfgi6ZwnfKydbhweq9ovnskgy0s+uF4+oCXpq0MNmA8glS/5npIofWTdVTxQDm6oVJA5OTeRD8ZHVWuYObb++efFAER7PicHxQA1XsXdf/DjC79cOPzT+Sbk/MO553/43vkfcMwJB7/+6P3+n3ww8IuPhpIMK/6vzbrZ9sUT8XvNiFxkrhXgxX0BnTGDedHrMdFy1y3XRKekASrvJo3u2hc77yX6EQa2xZ0mjRhWHVqzLk44m6HcSYbbm4PnuyW2LFSM83nBC02S0e4yISFTjZ031fq4ZzwX1kkat5jcjWSaklN40YuIIimkK473O7syzHXWYOmo1P+phG81deTPmku/zfZGLFUhlZAoRUMaC00gZsQ5y7NcNmRZaqOpDVyW2pR7DJST8EzeuqA2OPwfZjJ/GnHPTRUEHPKcvyYcb/DZZqXttozl9x6JLO9Sxwhu88o43D4VHXBYtnqqsqk/6A23DATqXfnZwPVQXKboSaS7fadD2SgldLvGqVUOR03W+oysNJtV8m+lPSphGhFtQJnui4FxK2hjhxfTRBN409p4pTQs/rcjiVH5C90mLrJLcIVGULkSurkKQNTPZYGwj9BVljeVhLKDn1IB7qAPS8CKuG6YDWfABriJwfFcckGDIkx0edNnYFZ605f3h+OlmIZLh3Y4nvnkzi8FLr/5+MLPPhwERP5zVs//92bX//Na5//9asf/9YodPPh/X+/6j7e6/887vUDMzxcM/WbpBdEXJNkhuqCAhhNihNrSxOsbY+0vR/EQUf5UFV0Q5c3UX54EmxUgZ0X5UhGALYFbnGQ6pK9cFxlkapsuilPcJL6jWcDSOZV0Q2sU9L0nk2GnCi4nXUlINBNl3eULqPy22OPq2QftBrxSGsDlHSdEsJAI9VmTsw/mJLXjfijhWweUneZRp+44DXjl/Kvrw3DoNP8MmwY+LNuyJpdtsYTLskuYJub1mDN0te+pYVLi8lmSlSojaTxr4toWnQzC/eo/lB7SSW9uZumWnA7SeVmpeo3X2XPKvmbrYKjFlJ0N5XYJ3KdJ6aucpimpGik53lBuasinAkRFy6z0kSjwSU4xqaWUnM4x4mWX21vCKCL5LLj3s2K64dUDoeLLtWX9qwGKrzPL8eWf3tf+zO4we5t7wYfHgkHepUdDb9er8UYn9VKgWV2/og6InMr3JUisdSrAGmcA8yogie2E28fyTqLuv1psvidBDcbAihWlDStihWtPSl3vGn0nwUPxaCTBASQ95qf91aJhPBdABHxJ4ALQgCz/NbsPz+WBJSOYCicU51iFzuf3hd3rie0Z9mDhl8944C8tPjUozK0KJaqFcZtZnIm7ublcBMUvGFJpexxr1ZrrgShLKkXd4f7qnlacC7IYlefCiGv1mme5fBLxkX1KREYNXOIfnL/8XQMX9kO+SbEzI5TtV0PzquMhn5+Ki1ibdpjkGL8Zw3jdP4XWT8fQ+jVvNdQWtzTOJMdo5jmbTtykBT6l6NUDOWue5TUCTB9gAqSIsZNTzc4DAD3venRLjgaNqD2nwnBPthFMXN6HkDH1mGxvDrwGJU1ELpA6t1R+C2pDJ2tIvB0JdUdVNMu9vUjKA/vbQyFmTaRXKchK0mpqmcsGR1mHBUeG7asp5lYSKa7OlaIqM2ogRVH/SXWoPZHDLjkrdS1sbAxB/rJj4YurqWp2zDGl5GUi4L8WDyHIK9HTSdx8hcD4gOrH4+RWvY6cSWVYXs3f5NVjza33W2Z7A5sBbssDaWjEwiE8UP7CsueePrHDaMEEv9xQIOOR9Z5MWW9BE38HXLABQbz6HkXn5YbyAQAIIAbfhFAIF+Y/Znb/77d7/mt274/n9fMWnATL0XhydQMI9Lksr5QGP0jxEYaUhoJKnFx9rXs8X3tyIKS0SttD8KucPddfBAUxHluiwm4iTO07nRMSVDW6qiPO5/WBAfJiTg/ltWXikLYNBac4NNk7xBjHx+dGtN/+DNn7pbeI3Ruzxoix1MURBd6JGvGqFyif8lyGECV80bwbZcLFmhOBKmTsDwaOSSDOHLT/vhVTvGoIkFcvG5p/ONQgeLl4ujI+IQuwxZtiZCc8D60mlM2NIYIVRiw9GryYVZ7b/6QtqBNq9xADpc75CLtdtTflbkRgT/PS1TCFtbEXpQEp3H5NSt3RkmPrBSkmd47UPJINcMbLKWRnKnbmKwkouynujHzmxPU64GMJ0gQ4jFtDDkQ85TnVzlfm3UW6D0KC+8ONe3l/YPdzKgx3lReDuMhpS0gyyW+VBy1kJR25CPwq79Iy/UWBl5B0drgvj2sap+scK1XHCdW9ARA8WBByZ0qfEd3gk4oVCRIpVJHzklRN03hPpUjEkeGz+Sytzx/2fBxnA7Z+On/wJ/MGOIiY+Atvx2s1No9XGZq4xrvlknZ8CbJIvuNfjilcgcU1oRAhmRV1hKmor0mk4q0kcZ+iGMKw7M/lywM29+eUUivUT+CMOLzUjlvgKEnRXfwmKVQJU+5tc+PdaVys88wL+9VCr0lLQ1dBr5WfvVpp5UCnt0gFbmXsNtzsa7jRExksOc4wO4pL6eUqEyjp+2JJmDqkCSFcOG4VG+8ct/XnXIMO82Irw1CwIcL1Bz+24IgYHmPFZPlU8nG0IYvDIg7eu5WhhCS3KykeqTST5eYbq8KLFBsjxycVlWYdDHQYFtha91ykbqOSzcmBQA/PzidWsanYOel1vTn6UxJSHdMV0h11FTXusnUgBOe1URC7ItPvf9RV4OQn13trr5RWki6/ehGEd3zxRb7hzyzPy80/l3H+RYzMk3TZ/XWaEqOhru9W5iiUr3u0JXt4OjusztNqoD/rWR4lF1DDSXD95H7iaAAH4MgfvUfsoRVGWeJXXsI6Z5ELy8Sx4t1Z/zbNZl3IAWtf0XtpMN5ft4ZyIR8GALKhfZ7oBVwAmp/NHwRx5CX5e13hCdHttXQPyKJcMjedOyj1Mu6mxOIMvvtD2nVv7PlW75io2Hujdrp6WY/15CRiD3eG1qGGvv+fvPfwsqu6sr37L3mv222/brc7um38nLMBgxM2xm5jMshgMEFggkCIICEJIZQRQqCAMkIISYhgIUAolHLOWaUcEDn7vW+u+Vt731PC3V/3Q27AHuOMGlW37j33nH32XnuFuebM7sf/QIieBrHKplyp1Nhv9r/yYSF5OQ7GRWtvrvkKgjNhUXKUNXnnsCzhQ7oA/KARlpru271EZ5p2l+CfzGL3Uq6mPNEC4M3MoLpy8VLwh/df81hfpMmqnU2h9RlDDv1kwMEf989CADKPsjKaZLQvIkpdUXlxlHZtMFdDF2VedqIpFKbWhOvO5C6EtrqSA1Ss193zU5Jd94Vxqd3AmiWREt4fM4n2lieKmtoTBtEhW7FiXxqO9QdT+RRXBWjcGuuf0gBJ2yGJFWjxdG1N9NQx5ACQ4NU36Mxt7QlpqXgC1h5VYSrHlI26dsRG6tGQEeti5lA9WZrC4WG5uyO+GQqe2qKBibk0yjER5sDYQIhBCplZ1LWwi11fOMZuerqF8+7lhgMyZXisvS2YZR3h6FlVeKUjIZQPhwKfPquti1y+zqBJpX/JvsimnD7o0I8HHNSc+engQ5oq53mqRM+3J9413iCrzFb/BRk01SbPWh5udR5ZbbrNQS7oJHZQVPSeaojVzN5a1PLM/EIn0TFKUjvMegVBDwciv7Uz4I8HtP0gu6I1X2WqCbAr7TblA5xqNr07i0o5nDe04UwzYY+cZ82Mu0re95ZC2U1k3rXskAF28CbJPNO/dE55OhPM6qA3ay/ShqOJ8uMBB35w175Te+357h27v9tzt9N1GVd3Gv+qJpnMxxSn6LUSagX9ho6TuCIyes5JHE1l+b0X+CkM9fNbrQlopPQzeVXlTNOaP1Y6cn+S78/e1uKmhql/RWMra3OmttI7Rx/gwXS5l3Z0uWdsSHoqTVbalGC0A1KFjvoBe0A7j2Z/AJWm+e7egBYDy0L6Q64ESCViBK1GfVa3QzUH2MjFE1+7pGQ69DaU7WpHO9Zfiw2wvG7qmW2pukvuVs/xylDFTBJ14ladH3xNV9ekyejrieh1Ta2J7miFgz1pBp370EzQo6EfSiYJkxGxj+MpRVIXOkerB6rpp4vRhekMunLtQ7IjYVbKJiQXRsGXJomcIE1jkinDFiczeZ2cVR67f+m0JPdPc/O0UlGe7SKAHta6A4UFtbEfPF06nufvSs+FXOzyvS3hERD6FajdbEf88EvBvl8O3RomHEOq/F7UPCriNFYgAwThy6TVma/tW+Cw5GL0ip6WhljLRhOLpqHaKcf2RQEyptrjUb/UXCFXd2rvvSf32H3i7VFuPKl7+yk99/yg7z6F1ppqcrA1p7s+nVjyOmkqkVU9cz1u7nh0m92aW/2sd0GVscmSRxap0mhC84MpeWJTtsNMaXhDUKsRP7O/tTnXs8oJORi2m0zRcow3HU464Sc3p9DXI+uS/mNKx/aTCgueXCrfqKOOajSC1b5n0IkJk5veTI68SSWObOvZoBNHGJ048TX9FytwU0mo8Rxr+uwut3rEgzaeJTgxpr8d/sXYVl0PLwN9TgdBL8t9OHfkS/q6CrPWGxSt+OcrKeP5cAYsJGu0wSgmkkHRTDh94EFNhh/dvV+HbMcZdkk0B/RT7ole/F7vvaf09PbTO6tFuq9LHnpDZ7t7fk7X2ALXR9JdG0bPOS23DmZP+Wijlie8u63Is7UV2ZZZW1piuFVHtLaGyILUEDiWg3svIEXjue88+hEgyv2jGJdDr2Z/LemoWYUXqqlzBuHbOONHIjI8GDEC8SeUyGBJoqOnFFwGFxY4/GrCjds6pmBkXPSiFrPsvaaszIEmtyZf+CwFyHByj3Yd+uV7d+7VDFNYpH1Ms1NzUZYIZ6pZ/gBzSV/M/UuzBz88/LakGri1AaboVmCauk6tz6nrsoGt1puaBL0go6YZv1vpvmsbLtS8yHFRlgJzuaijVDYKfttfyMazjQUy0yRkebxovKF7O6lwsoxZ2eJhqv0+gTNqqAINchZWNkgbqT6oV0p8kZATRZo/H3pYy0/bu47TnQTVi1EknvCa7LWGBdpzyF8SyEtgO/1tiriRbTEVhgxHZMRGhu3AcOggigmbMvplhSrkXPUt2hXiSwcY/DbggH7p8O0TX9NX6HEQkmuGyALqX3rb9/vsk+uqDebbt+781i07v9ltB4d+16EXA+TSvf3kO8K4yNXVyWWSdFWyerJTUQIz+V64cqVFDuJU7XDQempsZ7n3uqlGJF9jbUmBoVf39NbUY5uxsdVqOHdHZm1X7WtJg9fOoI+0WXm/xkVDucmoHo3dDLu79xbSU+qOd85N6lPStzSb00I6qXTETVqTAFY0OoFCaE0mlvfZTL5ksxKFBusoItKqA7l7TQhNxJj6dQoOPKhJeUZJ0bEG9H7Ne/wIOJCqNYFFNcAp6yIeRg90+oZWpXlYCYX6FZNX9XRqT3aToDOE2VfGZoUnogU/ekU2B8P4O9AcwAMKwIxoq6X3ZiXstiLuRwq2cimgjj6/6GxtOJRNRkFT1J7gFCKmamjGlYbdexpadL0Kpc7wJcmlBNGnbqGbgfPyBy8YG6gT11YKvFXLmzSWl/fFk15XhKLlTTpcJ0eA4foSzOrZyawo1jg3jdSRn99zWD+rddDH4Tw1wDo7TsM9sRcjc6MnqG/XJiEToM1DVkN+h0yMLkAbhkIqFGO62iDqi7SR6OkHnuWO3d++bdc3b97x9Zu2f+3GbTq+3nW77IvMijaeQM0NOMgk+bdhR4DV8LuuTSfRjdcjm0gmvqYpp/uKCG5RzF7UL/Qsnt2e0uawbTQbiNZ7W31qc4fOj2mmbnhqc8Jw5fLQ0LznpT8FucX317j4QphbjSZO49DF2RUNkKHCn+8ysgiE4ujlLZQaEDU6BiH4gm9Rf2qKN4mCquwRMzUocqcHPDwm66iXfkHu1jub5pNmhmaA3sCal28ffUZyvDUzRkd7Eb2LYPkGtCXn0FOmXIzUjxde30I1oumuJaclik4VWGT6yu5fmt1lzb6HVndMcW1gfoUlkz4jvIkRDSqmJlnvvaUzjcGpcZN8tMrxIQuysD0dFoJ29M8WF7iErJJMD6QQmveykqBOgIE+b6Opb6GuB2ilUqXIAs4x15HcEA24jIvGE7gzjRRa8Io7WPPER/oZfaETX7/80beuNamF7voBt+rp3nvMyY4zTIxMhs4my6Kd4HR7QPodxH36LCOzuqc1rAuTZZcPpZPrAvR8f9RvvyyCDkUx8lIjRfLAi3qzrrMGR5ohcj0UGekrfth33ym99ihGPql4KHpFs0XzRFNC8wG8HIGbZpr+BGtHQeA0cjGeWuErDT963qiwL5QdNXpDF7WkgVt8wO5ub2tveS4wJePAVoXJaRtaxWk2V7mlL/xJmJX3q7goz7ytqMw84P4uTanK3nJLaXJtCmXNsw7OpNUtei5ASo/YleANWkjTzC0EfvTeugIbKBL91Mk7P/bOReNf1fPWBNU+pkkTofWAiIA0OTRH8a7PtHcduyVb5ciXOnlKka3UvO9WcgTEPl0bjQV0RYIQoxhUmX3p5NZ1ygD1er5Dn97VpQW8tj4Bi9AtzzQf+FObUz0jOMbb0qaMMi5m2vqk3RxfmGUnmFhzWuGgigjIZewpDZhvs5lt2vqsjEKjiaQBriJE0JNNB6ev1mV3dWZUthhsSKBOXdojeSEPIvo/R+S+rTUs66A7Ameou9My09rWqrOZyGyo27jeoieelI3Or6UIj0Hnx96V7dCyl4E4peeek3q0a9nHyieG7R2QNj/E2CfCfRh+9MzhL4Cm4yHqF/0Zx30v6OHq2mSVFG3pRmiRJbUvI4jDlWVmwig/fV2YHiuuKNTOTFogv7+eHPZUbktawEFxa2cMDiP4SxsX5k9tcYoO+0JJA78fMjs0EM2s8lUbW2jGZ7a1FOnn70w52l0v/meXngzQR8K1+X/3XOSKYyzQ+kRVvtn51mNOoz9tYSYyhsP/1JbhwFDzuci4sNPCPErJA0VUenzo2cUGLbTcjCb3LZ5D2mc0zwiwNVnZozxZd5/ihMsPNFn7H6C+qN1MTr7WTDTyOniuzUr01HFUBEflo8ljxjvUUGp/E9nf6rNcX1QlAYPhwjRb9YibKk1MT2vX9nMvgkyDph2kDZPXJN03hfAocBa6Rlyn4WYMaTbj32tgNLR+1L/l4CxDpmNVqzWRVgxStp0DRfLmxc0kiO3IWUQBI17EgwD8qnde9nArY3I2fYCDDxnqGt7Bd50Z1S8x5nftk4uhYY/oycsS06CncFp/v7/n7hO7t3/71siDfOPmODJUuWO3/qv34Cn8fOhhDIq+6yynzLTy4Sq9w12O8pXg1iDXe5G9Kpk8uhzpCbjayD1dvy4+wC/BSfgmnIR95kVWBQtLh3RNYGd6aHwwpdaUkJmYg7ijNpHc52KlDIfCok2Hkhlj1f4Iq2c1aMBQEVBUu8UISTiPQb4BO6qi9B9dZejjZlyOvBYjIrsLMSrENkQ9dPoF3sFJjT+YDa3FvF4FawvPG5BZParZzvjOKnXW2uL1kNvSR5i9gVYUPWytAReJ9mtmn3h7O9k7HSfeHnH1D+/er2mq98hzvs7U/9SGwLkQtlA97Vt0iOWVDDUoo2urSfcNTbWLfYD7ooOOdic6X5Mcb25LCgPpAroiqgRqpW7ENpEbTqaY0sXf4lu0HPI2c3PIT5T7PX5V5k0GlKZ+CuT0Xo4p+Zo5O7KqLa9bHxna0L2EZJsMK2wD2BftydquY6sfcpg0hCyIVqMWns6vwdeI6d5ldxxu7JcRkTXHoICj16FfeDFAAHfsbv73+31sdFy7CaBA7z2u6O36zu279NQUs+g9Px5wUM6I1j/svOE9TXwd+BzdYTIWGnO4VHq4cC7bIaun/+oRnz2CLsdXLnnoDV12hC2uIusjel6XTi74umJ9ZE308euebHWu3TUvCaIqOZlev4HM9GOtyjcdBhoTXA80NmdtTd7o57an8gHCvs+6XWjZnrA+/16aFnLcSjy8qYjwvlcv6U/fuGiur7UAAuIJqHyQsp27w7TpDcrCisuqctGVswP70nd+JiYArUFznQz764vOy+ok/hrvvhWtHP2u6XW1sypy2mVfKBWdAryFEoDhLdr0NJl0AZS3hy9JDwtakNluLEL5nDwr3JryvOwnv8MmBtyTrn9NXLqfqLAq3Jjv5oBJqxNChk4bnGm6BV6/e34igGq9iTLtHXNa3TrdXaFIw7SkxTINgSZVhqc2t6r+lcOcSs0Y87wB84dmTUPalNB2dflt/dRq0S3ogyw//R5F3PGvlsJQRBM/v+cwfT3Q4uh1vSgnEcui4c0iS/8osmhvp3WY5h1ZEP1XT0FWQ09ED0IGS5u/npceveyavijqwf0yntVpqdRonHVtyFrVy6YlVZaukyGzMog6j96Dhnekgae9TQ4uewWci3V5OyvW+ri8Ej1N1PJwUjQOepR6FhpGnUrDJWMhv4OSXNuumIf3LUlsZ89CahMQBDubmkvPWmeKlApNAAGwPJQA6OerrP2OJM1d9+/A+eXyIGgPH+DKQpxOc+z+V/7MErowaFXJuClrE0YxYVXyD1A8ot32GPQRDguYq6pZ+cDS7OgB9xGdfsBYt6QgdHKI2ovRqqs7kuZNuK+m49YUPytLG1E31aFfSBleODZyAVW3qMo8ygXoU4B/NxorQREq9QOKMsmvH3pDZkXfONQsmVrzgxcmDyMQO0ikuKOBbS2K31pU4idujpb06BUpG1AblFo9WUV3BUYigsfJa1LaRnNUQ0HbDivwlgbhWzaFlsYuoNJyBNBIpNBGAzHJoN7PF0Gix+Ku05EZ/6pGsuYdfjLwoNlP9ssWnOZgR1aGUCWchUYZxRbqNS1vmo9P7bVHlkUWX7ZDtkn/sl17l7bSixq2TBEQcas8C12e7v0B64rA9uRi02uAX6qWg85DcOoK0WtnO0+svURXSFBWsLYv69npsepmsdfZ71pqBWBzAAHCAA9F0bDFrWkJk1bsQIuS/5Ri6GATQY1flTG7DAptGcuMcqRRqHY5U2ZGWe2Ylh/kpWV3qqD9ags2rDvwQXYefmDGRWNBloQW2ylFGGxsEQZDVwHkS2207ePVogemrVgn0cOYvDZrvUnavjY7g9vas5FcT2XHC4mskTmDg1KBzK1uRbsiUJ5B1KA1o4mi/eepLTFpol7g2XbG4CxIy+jIRmgiaqfSrNVsUNRARpZMRCAanvg9te2IEYy20tSvdFP6Iu2iyDaSBawCtTjV/d3G/YSryJqOQxYm9o+iLLx8wM9nbExpProKN5t2UGOoed97bhoFUMLEbvdaHxKZHtQ/NFaQpCXTysx3a6Sjg3VO50RIC5kmjipet4Liv8bEK51ntNJJ8AywZnSD+lcs2hFprDWSVEy0vDXsepQaQ92grFITDfDjAYFb+36ffQRKlI2p+GowWeqyZaAW9ARrVjhLfsUiYNlJ7pDEPdtPUF+N8vdNT2dx5xeFSCELQz3a5TF9r3fgm/QpWSuNvJ6LphAS4JqcCEgS9sotIql0paMkUtq0a8rGDXaHARiloYuSnY+GKeBRfeclRhQ3syWGtz12RzK11ID2l4agLUf+sD+C/teOjhzacPrAufvnYlxAdmlJQHMdDKAo+JgORysc6ztjQy6DvsXewxRF5ZVkJKRNlUlsWOGFg1ln2oZMtiMJONXEzhQ7ADgVerToVYkQ3bgMmIE04WJ+37lXWxmZF01HrXD44ujEh+xWjq6mlCuv8fHqWmtyO5J/qdmMq1n4WzfIVs497AuqOlSy01rhBz2adJB1+tKlUqknepSw6Bjqo24FEEyttLIZaKhBLd9Uk5GPYlbe1DqpzcF8HaJl+rhmv56LbrkHXeNu8Im+QTfdEBooyGWb1XPUvcj6yL9ghQNv1TjItZFBuenpLLLoVDoPFdwwLv0Niu2XBiU+5ZE8x2gA2+gIauhr/c2UN8/viH48qXs7NCvQODVKyPvBWAeW/9G3fmtRzRqCOd22qyLlnHFr14u6DL1BXwE9OyaVJFqIQ4x9FXywnu85dsHO8xXKadVg6h6vMy9Ut9JgxQNqsUw0Jf2WpmYeAAJN1NnbUqRxu1XujrijfXuhsP2DHE5HXw8XBo2hP2ucS4cW4SJP87AVHkiOVChH/0IR0iqRFDLa/guyFhsRSoMtHUQZrEtIZI1bFSYAuTxYl/S6TnurGYyucnAUGIr7j8qIyDGWTdGk1ASNekTX7d8wdErzT9PUgN1S6bz/KFG6NmT9iZ/C+iG3Ah0R0sgXu9wQ8dGMd7Qadf2QM0BY7fpLBPPJJ2QqAA48CLKnybP3UCSGoThjhVf1QhKWDzgFoHvUt6CBXburoMUGVcj5qxo8uWGky24soh+kcroXJSCQILHAJle522ggju4etxoTTwVEaNLrTXTiT4yd+9mQqDfLyMq46Aplj3Tj+jO8jyGHATEG69Lwo1q9kecy3v+3dgm50+AucAWHRKzsjmyQbMcpPfN5fe2m7V+9cdtXu2z7qjFvNTcvJwhsC48JCC/gl3jcPeLjpPP1Mz5yx27tK6f5IwApjQB+BTSNzqDzZFW74aJeWEpC9GTWdpBbnmmlyaKphXB1WaoRIWb2VOF8oswMugI3fJE7AyqH03+QTPmoVJr/O4yLTPKmQ1lFnr4hWTyQ6ayyElHUaKJRQYstSxm6KAltTPxFlKsLO9zo5am/CekRNSP4AWW8Btl56Ta7FRTQUKfZA+GYdkLte5qsmqZfvHbL/7560+c6b9Tx+Ws2fem6LV/psu3rN23/xs07WnWlvvs0C2WhtHoVpgUZuFWKFOPomqHLu7oRRyCTwrcHM0DJ0UQb7kSSApEsJNV659wsbURN9KHXnZt02cLlJ1Yd2RDqEWQNKfFcn9xXYQuqElOYuclvXGFuPdmCsHTLwr9Dk0SXrWXfd17alDvcyAsKWYOmGzSVZE15RMgTzCYRQkYUScbqdED3Da7Z0/on+p5MFigSvUJIosV8Ss/IsOgj+hcREEQtOq6xQuP1Bs5reDVzdIO6Ly34KPbJc7lzr84AAWX1WWj80TllffRFmIkAtmj922RjAXUGMs0yQJSlTuu3//RBB5MTd9TLPBRb87DpdluyrYkuBDNpRkFKl9TF7ZrRErEsJeuHFdUREoUoC2srlRGpLe97X24RvqEJh0AgPBhV+HWhybRXu5t03x9SF9KLOtXel1JS5qPrxRwfPhfZ2vUHk0IpGPxXtJjZhi7KLBqEqSCLphVN4octfvo7SybLZKCsBrhO7qWWip4ErqPOP9fsxFBqIrF46zO5pUPF0GdeBFB68JrKmjrhMPfbf6oc5u7tMiJfvn6r7MtnLt/wL5eu++dfr9XPf/3N+hOu3PiF327WVqn3yLvWSoOO7G7zP6N4/8TmMKDaiOhjkhWIwufIFgE4Pj8b4wWNlX/l9LdvMBq499xEl9zQ0F2Br4Bmv66No8KR2d6dZH0T8nrNfpSYbMJedcfgW3LdaSaWNy4XUiNAqb6qO5PKxbvBg8BfqMlaGiZ+bDtCnTg6+nrtOdW52NNsKfR1gH30y8/vdSRiR0MD+7XqZdyU7uEpvVpRTM1z0W6GJglELZHbGl3q3/cc/hk9AcNfgBEKwG6wlBKquHOaIwb2d1m7gWcDsN9Z9kPPNd5PIwa3Rm3KH+hWdZCZuhgCOkNgqksVwVoP4241mG3OmJD40DycsSFBRtB00o+qDVXm4z/Av0His7rQkqKyuKpwym05nPXm3aXvuXL0734pufsPvfrnbVw0Fhqv+YVmbXJDJGFMUf+WXSA7u9DsoVVM9xiG/Uo7Os6QDQic9Yw10PQcpJi0C4SwUkHWTQZU0yWAVUEC9BIkQHjRVJF+0Hef3OzPXbXxny5Z+6kLV3/yglWfunDVP168RhZHpuekHu3aw+F8J4NAFYNeGEKD08war6V4euGIoaPfn4oJevmjCcHSnzWxWoOjq50P1kTXjctJRt+aCBFfSQOoV7rax4nzOGgCjkGKB5bs30x9S06BghHLZUSkBuUSEhxXF7ZziPg0GlBnsYxJi3iT3wvgTfZFVkBv1vcqZtFAyXYoyvj2rbuILyJ5cfd+qm/6Rd5ENux03R6tOjdnKyApD/0EDqev0NAp7JIhAOzX47m0LO9tNYJtR6/rgVLQCVfxcfk772JHNJEUdOgktzfoGoJHajxN0kHsRDijQbjNwiD4vPSaaDObtTVVfqAlG7o40+GV1QzmbVmigcYoRK1nR7IjIxQzqiH6Mc4UqKA6my2mzYwkOh7VUjRtB4ZDx56XUuuDd+59+U8HR3ccjAssOECeny1KlJCVzOxIRj3W7HOtjJc5ckBtNFly+5Wa7jCTRcqUBCrMQSyeEWd7cEVKSuP8w8N8KXgq3AoXShPW+di7mosyNPJQ5Kr886/XffL8lZ84Z+lfn7for89b+PHzFn/inGV65R9+tUYejWzNZ6/ceMJVEUPJ2fnCNZsVVcn6EEl9S5tz9/ZTe0d5VbulPAKgLnKjsAjUrXQ7ms2yI9oPZQLYhymjAsPT9kvSpJZ4rnj0LedlzVLuWElvYGnJ9GgSr9oXztRQNxzcWHingcy2CMlHJ0NSJ1OogUUmfNBoKOoJqoE73TgOGsis97KVUVo2LbZsjd4gmyLD8ZUbtn7xui0aMcWS5disPzUg+te3uu3UO3VaN6a/pdhKp5Vx+bqTXPrl5B7tOvkZpjJA3UXGUSMj90rPS/YlCj2DDqHyESZ7ULYRkvkK72xCRI56rBoKilmk7QAE1jDzYtPoXhpglsi1dzVTcjSOrUl6Pdq7Jq1JVrNBjSp+JdwjN18T82Rqh5UueRpWkFucWOTuHl2fmE9ousjUNjmc/vP14/2vpJbQe2Olo6+nnvxHq/PoOBgXHL/le5OAXtuC9ges70oztkxe02LGr7IbeirPmjkNCc7oVLSZ6N1I+ibKo4DrHlpTVArXJ8JdZl5fpw1qiDc0KtO/McVZipMY/IayhCaupr58eDyXvz1vpWzKxy6Y95cXPfc/Oz3zP381Wz//stNzf3Xh3I+dv0D/+l/nrPi7C8KvUfQkE6O1BEq9Qz0iUgyGqw8Grn6EkgrAeZOhvVJzhwGBtyfFO39+b7bJkEjm+KWbZdDNAcpBfneYiZegldIvWirJmRSp2bfcBBSQ/IgL6CQc+4rcGZlUrRP27SjPT3q9chHIGdHFy7IoAqLPmIbAaDu+M2KiY9JVMrWfvWKDzO5nrtigWFKvfOm6LTIiskHmuN5P2kWejkb4S7ZHGGXGTWfTGzRKZEDwWX46OBudgdvRZxR9G70Sm1er150MbJFXJZOqWTHVnfRDXC+H2xSEDo+bch5AHqIh/Ca4JsA38WflJ7u14IMqoPF2952iEjHWMqyayQBt5XLSAUd5lP4MxNgqi6DiHW26e98jC/PvZS1lUJDK1FLSx6HC5dDva/ZniwAaI1uPhOUimJJJ+tB6OscnLKImDeytsleATK0IsYGlnwiXhGLz+FUddK36zU++ouyrbmh36vnN32VWgQPhFj1lhqQphfZVVum2Z9O/JcwGtNrb5WpNPm19WvDanzV35YBoechq/M25Kz5+3iJZk7/s9Mz/uHjW/7j4d/opK/OXF8352AULPnHuUhmXT/9mvZaHVqCcFO2Qira0sWtN1nSDzqZDv+hPLS2dPyrfd++H1uzM4QkzO9stlIG7Ad3n7ClQtF/aIvyyFC9+WbIGsg5aJLKY3cy0poGa6bZP+gkg7u1RMKxRV344yIMvHNdBHpt4ytQq71Iwxjf5Yd/Eocgu6JJkzhTQ6SQUdyNuMk6fjlDu96s3bgsvxp6LzIduWRb2JDccBm1K93b9iWWRdyMLHt6fzFDnTTIxX7tpu87gUt1++oYgaqHQU4WEzOy1W8auDmBh4XmDiLLHnAQr4q7qld+asA46q/D+zMVxzeO/vw7aZis0RtfoivAvtG4xzQPakkddMxC5FU3IfgUtAc2zbEdU/demQMJoizSjaVM74yN+N2WPTrJsbyz+jQW8/59X8zj0nuxvConsSKZuKAph/18H8+mhzNx/mDsDjo9xkd2VqdbNt7WHZZlRKKAeWJptGtA+VboTUKejTaaLsPGMDS29XvQ9Kxaeasvo5bk/oIiKhrSMFD07CO5U1Yvb7daGCtfCBIOw/2u2ycRotWhP1gqRS6I4SC6M7IjiIzksH7tgvo6/Pr8tLctl67RUZC+03hSAkPLQ3qg/ZW60lrSxf+n6LVo8RApfvmGr4iaZGO298va1znVVmr4yeTgXsk2Vo0AnhJKmlpMDujoDeY3M2uqXQO49HjwGtPzqxtcciC1LoSXdW1BDyGT3dL8CoVnNyDgN8RbwwukbwrmTHdGqlqtysi2CrMOppFRs70jHwJwkNyqosGe+q2vWi/gyhDy6R1kKWSXdF+h72SydUwZCRlZmSFHkF68NM6RDv2tY9C+dVm+TjdPq1adk/uS7hX1x/vh7Nso6pwyxLp4yE2UyWrogOiBa0QMl1qPoIw+RZmVZk5GmhjOncgDkKPbT8905e7WzC5zmVSpZ1AFhzIXiHzblns8n8rBrgyeMfzEzZWimWHx6velvq2beApONwjGKQvO6Awnt10qRGdp2JHm/lptvFMavJzdn5zSNjvrv7pda4F00nre/0CKm+hMPi0JL8GBY1iUeU3inweySXR+2pIV2gWi28uxDcTKmmKH3iub0LnLfQ4o2cyUWkF8qp1SbDx0GkGPqi5B5BsGZaVE3yLr++qZms9aSFoD8EU16LQOtEy2bSPR23qRwSTZF5kbHpy5a/enL1steaEloS9S+p5/aSBVeaaVF312D5aymM0vE5F26/4GfO52c/PLGCv/ivhfOl5sw9S2qGDcadQLU7VabVP0eRI2FLiA7/UcHq0CImT7ZEkKotLU0DSBCFjR3S+LPwLY5A5Vll9Evg7WV+Ti1dxTpdeXhfN20XZ6XhkJmVEeMSZdkVDrmIFN7cjQum9yvNJorbKGkfYZ7hWqeGMdHv8t+AYpzljdSMASAv8iU+ZHKrnBW6Qm6aHwkaLT49RMKmMDpDmtFkQxp1ssbzHhcz/kuM51dCDcY/J+WgwcBD8PPhx7O4NQtVGePeLESbgb8x9rSqNY2QYkACPvMy07XEAJenXqsACYQaa06rVCO1gPFxekbWrqLD6/Nj2QeZ1Nq40F+jHgIERMU6x+JEtL7NS6KJ3XbssQIO8HBhdq2fBlZ38fcNg1YIOrTi1ssAXmY8BFgy4hlqYI4zG4/sDowuyONeZnq3sjZHneYkEi4yJTc2hDZgRpOizACGcPASFJqfmshybGXHSFroAVDz65+0U4rX0bh0qcuXPXJ81d98oJVf3/R6n+5dJ3eGV69nXYdWiFaOTonYUsNNIggwu235DCUJd81kC/szs07qKoUYoG9kCqedf+LyQ4bAJbs6AELbxD93lOPYTOIrzgAmI2uQgq34eN4bwdcF5BCNwo3K0Q1zKG982SveZyRcMGcKNHNKpDR8fmrN+F0KNKpfAiRNxl06EwbO/CE+A7nZIuANYCGHDYR+mtyIvTEZZF1m9/34McX3ZghpOyvLkNrW0ZTplAu3sVOCcl2u5sxiW9Pt4QzpgEePN3+D30XZqWLI6l8+pMPzpjrZwWqkx/pu78mleCaok8KVr0IUYe0UmZYKOr9GtiLDZDB/aEtq5sdYW1ssilQyaHqO35VkooiJj+y1K1rMnisaTRgSguGHadsOKDaSf0Ak9Q9uTnlop9zXzW0ysv2puOjyGv3h7vh6PiERfL6dM8oXVTZ0MdLqQgtZNljtF1kgII+cmVWoBHolh9IP8XcHUnOSFc0wP9KPvq7LeFqksGSRZ+zI87T331Gir1DsQjoxPCjmis/MglDJEe6bgfk8tkrNnz6N+vlj8iIfOaKDZ+90scVG/TnP/96rUIkm5WVf3v+SiyLDA1wGL1N641cg9ah1gaLLeiOurd/q5vrI865OCA6SN5UQYds2eev2XzCVVF74gyxXB06aW2fGtxI+3n/BeZeQ3ZDO6f21e+7ZBNRRpdt8rN06Bd99pv+IojHEQzMddL/QEGsHPhJMlGmsjpUtWc7s0PGF1QIaeYzhiQQTl5Jxnr2YiIX23W7vkiLUx8HT0SLINUc2sS1CMN8GyYj4xKdQTY9rpFFRV/XpjNriBQ5fu6qjRr5yApftVFWnnQvXLYVPmfx5pbEqptOAwIXevIghs3XD6IPU677CvB+ow06AIdjX4nMcTPVVRpZ5TSdlW3TL1fPLj7renY4TaGp9i4dYV0KZScZvZuKuI1c6WBdsCrIrK2p/RQT3nN+4uoU3hvngzrplHXZzsKUnuHfK3c33NLwSM02LuGpzYn6RYNx7s5kHVzjytQuG5cPLZz3L47XieSzaYiDL9LR0MgmD/7ilgo33aXHyCrD3oo2EDblcReqF7WH+yPPCHlAHh6tQJP9i04CO6FCZW0v53rmaWkphtd81Q6pxaxJ/GnbDoU8YSkuX/+5zhs1y3H+tVYV+Gj9y8Tov//4qzV/32m1DsyKVoLeJntBS4HOqSUXJ7xsvc72D53WKHSSPfKxWsZI5olv+ZfLfARaLwF7n7l8Q5Scumz7jndsOTgAXn/coJs+z+GA1qr+JKejtfeFazfr8j4flZfNX25UXjAfp0WKJOo7JkDIeEQb+2mp1pQss9fMfJcux6AmMHGB1o+2377mstRyIsVDGkiL05nvdkrROrCGsFhgT1s8T10T5Ryiyz3aQcSQWNHGLudRhl6f0ql0Cxr8GDcN8kU5XBocvSizS4YYF6lYliiQn+k2AoWBd7v5S25OaobYmuhG5E3cYK0yZO3oU1e0qLn0xOaUcMXMubYdaXLtQ3RI31N8Xvq8iMRhHdTIyF/Wmt/zUszYQQZtVsoFWFArWqIKPDxnDQDkQZYa0vV8USnS0nhmWwozsmRkGlbui/fUGmtzt4YyWadatiesiX5fZF2BNmvdrTSV2jEsKDvdFbmxJJW3uX3p4Csf/YSu7lZjN3VdygMHNmxeqhpy9CwJFPSeQe4SCpF4D1Za+5APGkqAHiNeD+4PzI8jzcNGrQQQVPS/PfKW5o0pLw8mLbNrojIucjq0tjWn/+niWOQyIvIdtJFqjuryNEG1IGOplD4ALf5vlD32hCs3fs7FjkCg2geRyZAd+V/nrPjEuUs/fu4S/fzEOcv/5twVpGl06Hf9V4d+yUr25ev1QYUDWjb6Lm2eWsbaDLVHaUJrqdN6l9gTK6KQDcGD+Pw1mz7nOEX3olf0Xxkj+TgaQy1gmSQZ06REMVZF+zBihvAnadsntQHTMBy08DxpDVegvTt39gKf1+saAX21RkBeGyZSP8Pju3x9VKPLocH0+KQD8u1b077QCY12R5SZumyTYdXH//HitWG7LwrzjSGW3Zex/uJ1W/RxXYMe3zlmC9SVB32M5VZPH9TB45DfVLFL5Ok1GWD5WWgyfa1khSH95rfUkWRQmuwZbqR6E7qvShMFCwf16e5F11wPCHEielzHFBE+WJAfWJpQ3UdsyJ7fkTmB2qaIkplWBwx1mw+nOPTi3dn0/1zRh0aYEUZkMsF6Z1PkU+6JPr5iX5Fn3B1GZ1WpH63Zn5WmBdalR2xzuSXWtn9wQgLHB0QHOxTBDhWcFgFd0TOEagQmF1kfvfOxjYlJDdJcNxaNXJb0PxT5xpjxZPKa9FOqUIaO0cuTzAGRADmrlVo5GD367a+MZ1qu2jbDylyRwH8dn74sXIlaKNXK1xqTK3G2FS20NjTXY6d1CubvLlwlS/GJc5Z9/NzFAbo7v03Hx89bFLi7C1b986XrdHKyuTIEWjAKrLAvsjVyhbREZSx0YZruMge6PC3sTMR4809iemPntcB+YjY2OS8kngNm0nkTiD59kZbxN+28QNQUTopTMMG0FEWW17QtAxFyk/ebsjXW/cokdFR8nMzGWdM44Fv5aP6+FoPyHi8srYxGT/elkxAn6splkuifgNBbhkz3YjO9WeP8aRspPqvv/XzBDcmUV2UP/JTguJ0RBF2wSUUhvPeeqmwX0kIjXvy1pYU0zR6zXCdFRlDOU9zVLS9AUyW7qCa/oYkBy08mYmytfj40uZaxODBg0lBaM7idHwt88O3G7I5bmfHLI+sySwKCXF8HGwv0RsQyiBMhdLd6f3JZarXP25kTngDqoTWZ9M0E8JqkNJ3pDEDEQTsylVk7kuTLo5EmW7PMJ3zWelhYqAygLCew2HIC0Bh+JEXRdhR4Lnp6461Fjy4aFeWmPF1TIzXVMxxe6gll0ndpoiFB2SHMrscDhfozHkQI1vXYNhyMf00zbdJgl5xhqw/1cuf8NQVh9NGfp/Tc/aXrt8hYaNsslmKJfv7NuSvJ2kaTkZfKlx0IuJK6RetZy0/bbCBizl0im+Ja9YK/Pn+hfBYZkbAs124+sXu7LIKWluyF1r/Wjz7yt8XE4MI4BIhVqp+RM75otV6UbZLl0pu1mD9zxQZ9u8zQDw20ly2QvZPF+VILIJsAk6902fr1KAYHKl+WBSL7SD1aIJmWyIvGZRdS5BTo0zGLpRwBfUoflyuhu5YXFqMhL+y8xTKXuseADl64Sv+SUdAFQCgnK6CvljXRoV/0pwIxiK+14FGJOsWdn8FvYDif4jJ9XHYnPlj6RTWq+qzMvS5bF6OHRetGyDaPe5WOdsuqHnDVaR9YvpKFCRv0o0JaqsUPdrn33ATswh8qN+R206x0awTLoYJmHDBpYIwyXO5QXsG3wM/KXxelInd1XDX9nWvNPVh3xyZPINo4yLmQLpxa+P0pDD3qV5JNsWR8xxR2ekqfZF4gdQ1qxzWZsplg5533QGIvgwIflZbGnB3x1TM3ZUby8U0ZfM2zzONaN0Y1tfQ+SsZFEd2mRlMW1NlTLdADAxN8aGiMAEzSoCss3HAoLBEBFLjJKi0M7+z4Vdm1uMa4gFXFRZSDp6/T2M2xkumUtXZhnNDR+/W0gvjysXcVFMRmpbU0+FBEPbfs1JrUZpuolnOW2QFZqMMOyFK9qH8pgJILI0+e4qWm8jfd7qhVIceBjsd/6LSmOiY6Pnn+KvkmtCZp9mNitI1rLemEekPAZy6Y/1cXzg3g7wXzPnb+An/pYi3jj0dIFVFV+DjnR+WbRE84BcVJsRHZSdjS6BjOihXgN61MQIPoAf72icDsXvLQG5gYWRwtDzn/I+wJyinQdq1bk9nSTQWS8LyVDbs5P+zmOctlcOVffNUwua87RAL7L4MrP0umRHdKlUrWRHbwu5XdwlmYrxfOhCgMNW6Bhml95FwLj13z+O+hue43P4Vi5WXICGrww6j1imJ/pVtH3y7y3wMP/tuwIwge6U71qcqDhQaDu0Bij2mqHemxurt6HwwMsiOdnLuN3iubYzP1RBtXkGA++pa5gdy5XoTor7YXc8szSblwTNplEjTd7oNDu1bmgPTiyGVZBiXkR66rlqhRa9BmSfec9mncMcJ/Wu3IS463DsSj5jx93JyneTS1HJ300Rppf/GjnNCVOWx/MRNIW48kUlAOmFb+VLMEDim0Xch63jGnJc2BNeldqBi7NTRSIVsCPamTBIPsujTM02zUkdQY48broLOfn6g8/R4T9PHfy2E5b9RLmkCaUgT8n49maNeDOkU9CJchqkIlURK1oU7hv+idWgwnG4f+TYPBomH69nYtYwUammd6XXu+1iRGipyLtnqAvHqnFpjekO0FrUU7D2yem5iW619avZFxuGydq1cRjOicNZcs30cn0arWYtAi0Tho2YCdBdZxhsu90XA84x1t1Jrf+NiVCRw9OblylY+GrG2o/8gtcvOhLlXG4l8vX19cs8UNE5Nx398Y76NLJe2K6wFDxfd6JyO3fteNY4aq8FiAd7u36w0QXOqrL3v4TdB9JK1hjZIt0O6imSOXVktX70HgMUl2nC06fWCrOI3kkD5+5bS3oae86emkrdEEk9urDUmTQcMi+6UP6vK+4x5Lss7kwuWt8NVySWShADTLsnSZlRwXV89819q10QyJVgTNkOhYNEVBaz9BgLackZm2Ic0KNO8o4QxwC4LshZaGXA/dL8IMwX+0qlWZjtJS4UKi4jHMR7PuAVM1grAo5LWZzwFEbyL3DkSq5QMH777fnAuJq10vRgQYHE7bW8CW4Q1eWExM9/fwrVUx5vjlmQ72paLsMNgPF4LesSuzpYDgq+fzSQCOQHrQso54ka1P22ntjtGu+7+v7lBLJuUh2/HF6yL8CcfEMUukfn20UjPOd3zOzTVRJ7p4rUzDJ421U1T1N+etbGRzVzrmWl7szrLwbkpMpMBH10CKRzNeV4h7r7muS9WLn3ex3EnTwgXhdwYPm914ZwqOnFV0aTXjb3+25aXjZo8pU/N+V/o1ShpVCCtRI/v50MDUow939gMKGPfIZMjGyYjoamX+wsSEh5WmULZYo/HZKzfqbRG19d2njwMti7SIhQ1BzSQOKOKj/TIBF1tKEbpc+n2gj7xyehSkSIKAoEPtENWBX9z3gv6rlS9fIMyECV+QMQkJzcFZ6pYZwo9QwKIxDDiyi9+djEWwP7UPbKTiXCDUJajcVv3BlhBKwdTQNnmm08agh2SX4d+VsUAiXpFL7cWlpx+2l8FWocLu3NWgT4ZskKzQICt8Dl+SXgk0vfc2oF7IfhINTax5xhJDTbUcqAzojqOt1MTWQrsbhxuRkOgEC9PuLoQPpOPxL45LY9GmwwHPBdsyrSqiowRiHehhhTsKRwNPuN+CDm0Bfcz30a+pBGAqqVlbwtvU+UmYQftSme5I5t36TNYFtM9oTkRT3CDQovuonkaTXu9Al2vqaBZqUsrz0gc1L7VD6vUTu7eHoSH7eNl6XAmKpgF+saej4+8uyBSJYiiqSFpysjt65VMl71ttitakdntZMc1are0oozr+D1b90vgbGSJzHQW+njLN9e7N6RxFIjKmdPEoNPhBn32nDwrcB4ofGr2n3BTDkMJzPqAtpZFq052G9LpCVVv5DSDf1rrSMuMWAPtw1zoU7smMyiaGz3L1Jtm+iIYGHjzPVKGIvekadCVnNjqbf1KYKILHf+LrcOvLxOhtZ5lx7jRDePU43uvsUO0ms4uCXZCNDk/SHOCz55h1tPo1QHVhSnbVbH+TgRDMXmbQrtvyhdKOEL0aYJEdtVElpGEy4qZgmQrszDkjIE5+Q96fbKL2PHkiWuGakCv25eQnipm4Ogm9j+FdxGenKwXnvYr/MtVDJcIw0eF2fBD/lFMj2yHTADkJKuAzN2UohDypPBS9bd0BQ+le6mA7QkjgxXgdYmb9svPoB5N5+Yv3Y1Pkeq0/mJ0RT29NIXQQtLIF5Kj1GJo8CWMNlJ6+IRy5HS/Es6F6/cCyODS+Ckc1jhTkSOIylNT5kQGZbGJdnUFmW9+r5zqoLVnsb4JyeWooUWhy05OCoJf+BFWFUIamjvUA3oTmFnSJZrZWeHg0pTtG1uEzDQgMnAxa9nqP/Aht/proWhKawfJu/tUxjospUWGVaYg4wji0H1pbg/0ZBT/tjZ0fe0eDo6t1imdvkwXWRCrONdwR9emTTToNPQIqHFpjmvq6L/fpvdsSb6ODxvLv0SP+yJudzJ4dm/+QkEY8LUkhvbZvCmzuV7oEm8TXKtVTzyJCVLIeJ9of+UFh6pPLMGZlrBOdXGeGjA7YDgRRMqNApa949C38Dq38U90zXVO8wBc/e2VWweg/KthCi64W3rmA5E1MkUyCIMKZCqhDmK15tQCpg+zKDOEBdO7dIujtOMgBhqStKYxa7SEY/XJlFIyuC9P9IVOrvfOpLamlC9TtsY0pyD2hRDdjPKXvLebm7rKnwusqI0UyBVHgEZ75lfZo7k7D5Pa3lNL2vBQ2YuW+WAhVxneuRWDXHcxkzXtDCshioKH6QKrRf/H/Xid6IVyvJaZx+V3DuDYxy2iPzrQqyPQiuw3D6LPbU+1l2oYiq7Y8ZdUg3XjCqvUPuwFyZMmHocsLGEmHTqU33L80RUJk/h+2eMAokzCl3oDxCxNt0bSLysRAgmn2kEOUTjVN9TubHvrkWr3yg7Sl6F/a0LTwWBInuNM34LYOsuS8fLG05NCbp6kMllx+E4AR2R05I0EHc8PWZv80uyWlljrjY/fuuVvXpohJVk9TUwFCJ6vWIldIib2S6ctWIgNoeqqgg0E/RL87axA8MmdbcggpIiivaCxAoBJdIe35+u8FY1/RKhrvNl9tvNYbeRdKB10PWF7wftRWFM78pEiI0KOQ5s+Im7PdEKSAjrKRIlPMdIk6A/r8OedxqMEj/+xGoXR/Qgtp8hu6JD1KLVcAlnKTp1p1wBGTe7gHuCGgUZVPLMxDLXnGaHScXoSZrOsQnUrmzU2t60kppYicFvSpEHTWZiIZCBkFGRE4ohQiLdmTWyDVX220FZwit0KTXNc83oxoI5clbatuQVNXvsmq/VljrbheSEXQeJjjwpCMi0zDgVdaLZGgY/R1IIMRJv33is0vfKDar+9LWmTT4SzdzzYGsaavnzQe8ekix4061GwrKD61Jf+lT9EeioEYba9yUJH7SZ2AecmNWHUF7y3cpTLbh16NVNa4lRkZ4W0Ce7mx4LWvsV4PTJHawEO4flhYFmgETuqenvlXDFeji/eYpAxio9/q5p4gFyxOKfwDVGfxUAIp071di18zFT1GfZ2+K1oQeprl5KaId6KofPUms/kmoW/tCdBlfOf2Xd/rvRdeOHlV9FtqxsMIVVcFNA5wvppI6Q3YpKNmNDd70G8zu42uBCY6H6koBm1dCDM99Pr5bpX4t8IsQ6SG0LosC+JBMu4aVQ2mPljlFqvgWXLcggx2oRcpxW/TddFEPyvg6hSHM9mBk9Z/NTLuMDqiy9NTkw8rQ2CFs9fONyQ/MLUFLwe4AUzTRQ0p6J/d00E6BrE0bSdDF7W45oLVvFgK/Xnrs4m3GtiWhQUanfWnrgHC5tHFI64qInxEUXkQLOyJEs+c7eloNJkuNTNlCPQ6jK5TShPjFDPjofmNmFFbg6JkZtWT3pI6jZXfm3wtKo7PbEuVNb0IVHfjoT/svKAq/VFN6AI6XLUvbhLqOUQtNeIysRsOtgyqbn7ZnkzKEDrNsumZ406i0BttaDPeWLQZqQIgvqenzkTHkRm+NGeG5iLMiayWlPV04PNLOG5LCwkATXxpWQE404CTfa4wIf3r5dF2FNHNb7L/SGvgS8aPas1oDcBfKcdE64dkcM0Ufs0N1nob1VZ9F2sYioNoDq627IatBb0SABbwNV9rkBJc/uhbulndmr4OrGqV9ZA10W58h/OLcqy6P5flElkWmYDhS7ITHbD/raWYQoqEXjtt+5qvMtADzToemu1jo4pk3IopZuwQ/coMBtdYVtXl7VBWRTkXAl06wiHBlDekEe5hqlp9VvYCaIwG8J9tVhRU6mdktS/fELa4y7ZvG68sh1EekEz/9b9LRrgg/Z3+ziUld4a3pQurWRhGo7YyE8JUIFwwbM8I2ROSqTcFcee7sL3oFpCdojNo8MKsGIw2JKLvvKxmIlQ0ZW1LmfvexS3RRWTtBpZqw4TV2S5ENiBswc6c54pxJq3J7sRJxSWR+dDMn2u+V/R26fh93lIB851J0Z6tiEYOywaDWeaC8CpysXqbrBI2BdKGpraRQooPj3jA+03oymogxaIQSeNSlczaDChUQKjbPmhC841OUGmAUCDBV0QgnSfX47mWXtdvzUIQqu/mi+/2TLKxUTBCsitib/M8IlREzbLZMoubfQZSGJNe18kVymlyaAfWvNQbTqSa0GAeiTDn2lz24VwUpstAuBd3Bo6FSkTwjZI1hAQz7EuvPWcMPqQVCxfJOSOcyCwRDRlZeqm1CL99666v3bTty/A/dNkmF0keQdCamEqKvl5yNLDMaoVDs9bNO3mPOSke1LWhPC2zMsQU0zLxk1anoalMN/r9ASuEaVHpgwqgznXlPvEgTlLo98CqjYxilk6oxaCT6HYoD8G/m7LQ5so8BUY7V6ZPvL2dHsUTriIJtR4idL3iMv9uWOZ+Wuo+l7ruo/PrkhTM6qFfNP5VbQwMWvLUGeZDMgjCcHlhmhiaFbKPdIGbwLxoKjwUEFvUWuk81IjRLw6HSzgvz2QRh5aUwQtTzUZWWxvYFHPuykBo1vWZl4ESbfeMPFpo97snAIEtiBSmFQqFh0r7Ih3PelGWReHM0j1JG0B6YcOhsDJL3UAkWyOrsfZA9getMkFSon63dFCzPyb2gZ1XxuVDxR31fo2LDEez0KVfyHLD7oWArmzNKlfInnMICnccMowUifrNTx11BJUhiLdm0DskKTUtqg4e+qRB8myyEiJ/rVg6WY6hhtWOCoAVxFR23Ix86RcuJ1X3/qQe7eQRNenl6VByUiSvbdltzSZ5vHIDCQLFRIpcwL9q5RMlwecSO3n3dl0GRo1wg57jzJU4GQHTLW1B+nbIZSrjVMXOmZnBBAuDkrNONvT8B8kOvHXtE6ExBKCrV6nHIyRwawGSIjwKR1+hmw1hDQ0d0svnOh0bKLieSQ3xDVNDRGLVDNuBN3NKgsxUi6/TJW14Un7sjupg7b5119cNKQ5azCvDGdRPjd5XumR3hW68s90K3BNIyzsXEgMYCPVwZf31FBCHofSDQYdNBrrMIAac9DqCULIj9Ex3Iujz4JBq6T03zQeAlLvmZWClqRUcxuajutnyL2NWZmWglyMpTbbUh0KX8rF3ceJwpWk40nQdYyj5c3bV5+9KJqPa60zHENkAMgbYiDlOF5AuqSSVWkrrD8Z5moHSYzVW2pwfhEpZH9z/8odd3ug4lKKbbhgyABoCcrHjCiEgtIwD29L5vL1AXdASjO5158kQGOthV1+PNp7rjHcQD0eFA2HDm63RoVmlKXXeqJfpxHFL0YEfFPZGtkdjMV+iFYU2NqgqAVb80sqkoa0XOPHX0RUk8cnM1pzWUg+uBpbKVYk90eaMOM7JQGlMdknrsHZvrcBgEpr7f2WAIMT+YSVhcXaAHmu4IzsAMa51xsfhFS2O5zhfS9MdFNwX2LhoTPQV8t4V3muEiShvfaalB8gIs9kioKFBuMDEK4GFT8Y5OQV7K+VVNjqZ0P/rRUYu8CA94mZli3UBOptcUS0wjTx5Yjp9+riVSeZGp6Kw7UpQ4Hr0p+yCziCDrvBEz1rLgwmj1SJ/4VbL0erQc9eckSOgZ63v0gOlwPQNN6+D9JUJ03gGxjdYiq1q4FQU/MSETuaCiOBIQdCVoRySTHRMJ/1+4bhX67MmvCqMDSlmkr+MbulS64M3/C5zukMWpYMzztLms6wu0v5iqo/OsWmA7Vh/kg3ZeiS2WGIleuWm2pHRHtxmFkuoSJ4ryuhNswL0liyMQqS2XRETAO3/kAvUHzfKBTqpmjg6crQDGzTIzHWUALvMSg8T0kAQAfU9N3Skz7jNa1XeDd0ck63rKBdapyK3x8LT7spSJE/B7kqqj1mibZ+ELlQg0exnpwZ2/n8b9oIm7knd22U+FAfJTzmhaABkh56leb520/bar6z1Yz6Hdc3yx5eu31KZ3BTmQKyrM2s16q4VD+rrTnePj/4F0OOrDayHXYYoV+lG9H7N48hxTn9b13/Bgy1KRxNWv4vB7VpUpVPy1V66Zn+Q7M7JwkeA4kPfJ7VTKY2d6MItrYOEbJSrg7DSYk9pN2+MeC26JY06C1ZKN3CHx+doBccHoFCUmc3YgnHRQMkV0s1GO/jYV4L934sTxdvbGyKQ6YMYEaOno48EKa85Mai1fd1EvNo/9AbtPbJK7ikPzyvr0D3a7YRm3Yo9Ru+vLUWw5EVAF/zkuysLF4RhTTRdLYopzrrCaGD515rVsozPeYbTN6TFrz+XWmR+ye6IH2fbZ3/MFdJpDWK6SVYipWw0YlkWj4DGaT4/si5x/U8Ujks6FbWglnUUPAr27wJd+bPQLapJchlUjYvGSPNbI6igVDtVr+dbfWUsg0q2Xns0Ate4IOkau5eeAAQ0e3jN6FSjXYzU0NPHpPMHUvuxd+WMXDjWjLOBOn2L0EDbadAU9QtuF+ijoyunkMsDfyikZPtMzravmeLVwiCtCw+LrIlmrSYcaqqafzIEJxg710Lrmm8BwO4nz1+VqPn3VFstXbi/ygYFD0tZBjJ5ZwxOndmzrItSKRdrF6K31pfYVDXvfz05S0UwGIWs4rIENMuKKdIEMxoSGe4MkNWWaZOFPc1ycZSiWzIp04NeX06crkFjcrKZK+Cpo5MzMtCudh17uPgFJ9YJ7m+E6+8LZmOIe79jd4Sc9x/VwwJKD8aMACTkZae9TRI31Bf7pVv3ja47vtqk4DSzjME47aAiK9koAV3L7bo5eTl1/QrWINn073HEnxBN3LG7gnThpqMWDhL6l4VwD8oYXbA2y0lrkptyqks/8inkdCCTqGkp50LWQa8/UhR1xqxIg/KAKRryKPYlCUbQ2zH8Qo6P7NQxFLmHX42v+MhpvB5P43LUCRd5d08YNVc7AAYUJO6dhaCbZLvGVNEpPuTsrZkwp3ik/6IWlvLSzyfklAy/ns2ghUk3a/3Wl8+qZI4mNznVsuSRy0js/2ZIG0Nq55aIOPTmS93qog+GANgdUTqNqN4MAE4fZED0GePxtRUHOYPJ2b5sKR+ds64o4Bu1pxGQLj1EmBi9Qd9Oy58siAVJX0GnLQWq7VvpemRVh/jWtM5hkEwKEnfoXmp5aR3kj9Bvw2PHuQOglVjyxt5IBVRTWW/Tt8hmVRbOoLBJ1fd2MC+oF0TC9b7EqvyoYFW+YFa9CHkK/i1YrErxPtbt7btqiqRFu9vDTUYDDyr60GXL9OsRKxwYZqpjhCjxXH5teoSgDR1wEKQfVDuyMtgLTINbGeNq8yidB7xeFGC9bRj/0uLEdMgM3cxPBiYWUYabwbwkyvavMeahmTu+pUiPxq6movyX4HZZlnlczXONLUyXTGBCm5mbwgCR1gXFDz8RakdTC9vuNB8wLj5pCBiFpLUH/l0l6T9T4yLjLbdNo/PU5mSsmLQmi3AQFNfaXgUUTXUjuSIpNI8Uvmrcx6yMaUc8RUKOViMg0g+6ZVH/6vq0YVETXtOWK98YV/8kA08BlUSrjh2QZBIxW2VZ5BF6yGGu/UeAwbWEnKwN3katE60cBTuFz2U5vFCfSkaCLfqsbIS8BrkbmvSKCCpIrILoYahK49J1u9yoM4cfvWrGO9SAFZGdZ61iixm/igIp0n9IzZNHRLqYlghZ2FufSVlY/QuRQP1XMaMmqxw6WWc8cISuaZPT2MrK9E2Sl+gJQvv9uw3fBBrNb3RNKKCbg4KCPzJHbi7/TmH2T3o6E8eFSzIgeHAU0VxrFIk+UgvJEWQNOnR68QUCijL+VT01+gx7FM0G/a4HOswkBnDHyZ7Sw2H6230kreDQDPpuB79hne8/WsvSSD5FWsohsIwCLtItpkC97OE3m5oKgH2usXxaHyP0tLA1vJpsGDvdyA3WANC14VzTrQLElmeB6LBMg6yJbKV21r0vZ35gxb6Y0nN2JIoXhkpgKYBu21+M2qV+33AweQWWGIO+aHcGWQp/th75sIuH/DcZF43CaluWIJjYmJZYgytzU2tJGkrNfr3hEVsQOe2Vr5u+r/7FW6Hdq5dJj3BzoBqTRdd59LS0dVSCewDmQEVhAPlOyVA6e7KlNs6ADYXsMsBvpZVRloUDATBAX5XG5WPnL/irC+eZNmFeqI6csyzaoC9bL5+/yZJP7tMaY/tOKclaIC1YLr2HRuGgzjcC9Ux6Z+5vrQrtnFr84M27mgmNhBSj0buEEjc+nXmrmmoZZrJoAETgniFMG7k8LbKGsZtRqjIZsfKHu9bbL5UAmm0+SZLg8tkP+uyjHTloevvFT36JNqJACRvibBwt3X33Gi6gC9CX6srlVf3K2MWzWsSUryEdjfwQ+bgU8XB6iAZUY/9gpQnqcjAscjZB3IKr1OBgZCk2yaeAvHZAW2Saarf9zY7HqTPC9sJwjVuZWkU9Cu8cFQYEs6Af0ts0jFr52jg1b2nHR9FVY4uwkbwVmZLaSVhTkFsOJ/HKRvP1/ydTJAp/6ATeUTQbIbL7czQusikaRFmQ8DsaFFvkqGTUnzC4SP+VXSBo3PZCvILe84CCcLm10SQNZ52mWt/52aguf5KzkSd7ZF3i7nomQZTsyytNPXN6/EHBaw1rqWtPdopknVkXVke0cvHaoCzpsk0mSfNY71cwJUMgs/LJC1YF58v5C03FEmblYxfCmZDCr5X/KVimrtqIioB213NHvoT/LJN3NvAWg0fI74C7oa5cifsjqwIGrEgdX+/wXs6dbla3OcTsrbc8g7BZuDM6rpnZErHXWLFa5GBr81zlZi49Ai0AWHWovoWgrZG+F4yNOAuwWVCoPPymHAp5H6dUpTcnrYNc7o7dgTke8SKCQTpDEhE4TKPpRi+SiHWfdIgisoyjAFd0IM808k33SyvgFdPelkNxz6JEEt8YwLnfd04gdZykmUVCi6ZnSUvLuIBaRodIFo2ywM2FtaOHDTEVqDinpbuvnB7v1Bt6Fc5KDc5kI1MUm+tKAHZjhroV1ssBFoTSNjZhdbongUTfku0sM7x9PrstfI0qMdoEf205Eq4HOLcdBrn9lxp8kJr+g+qufxbG5cArMYIy2/N3JjpusgOfB810SwZrZIlOZRFmuMMICbthizOrUgtJ5HrDsngfQ4JnoqUboNVavDsCWri2tIrm7gjfp4dJhqgyBPvGxAiS0bXSfIItUXus9uGvdNmaKdhOq+V66JChcRfiRvKFJ1jm1ZZleZA5mdJJv6MhTTGoeQR+txSn4f2X+SAdSMn5l5YutTPyJvEOgsTXlwP3W9d5zeMZ4+CKdzdGiy7n2FrntCSNry8f0YHrTotgr+fTxbu/oQAFWzXqSBGtPFQlxFIutnL324XZEwJDTpogLQCtpEwPuiUA1Ugta6gvM+cDQQQ1Ow111Y1MtaAhAYRBtaNDQ2C4IW9Ymewt1v9vHnkT/WyFMKGsaGbJsWaW1JyRHwQU8JYG5rhWHuuYUF6MR//E74HMBRBmepghDb7eXMuOmpNPbI5oRV8RGP+5Ld5ceovudAJLrs2UdVFFlvehSbhgVwJE4cqevytm/qL2DHbkccjvkFHYbaMgg7KtmBjUEY/RXdWb9eLOo4my1bHVsmf4OygrQpb0B9H9f+LG5eArSeQ5d2fCfir6dtTyROjfg/xQ0SoK6gqT30A4UikCes5pcdbdZa0pPVdtv7JZMl40bujZ8IzhXoA8NUmYp79t/fZQifbW9xa9NlEcmfBa0sp12/FFWZArN9Ln8vcQTZ7f4mGprJR6Ee6o6pXI9dD2q835kofeOOv+F+WAnBI541iKZCu184Nzq8Jd5zhTqKvSNYDR0hBp+4I1QvseaGZ5cMjdDrbibb/5aXABqlAsA0gKinSotZz6lRqcVsLNjTIcTl/3Qs2FhYInUaOq5ScDoeUN1CVZwSvBHa3PJriTP9XJ0hxnGSmLbEjtKqwqPxWDDzFCS6hsUL4tbMrw7AzUCYM53Ci+Sw3kc6fl27g/iPD2nJMUHL2ebxGMVSYU7VWTvEtNKIWwvu4+48CMMiAV4oBTDPBSt199PeAqVDN7zkk+VsIiIqPeVuzULijrJmdQc69pGjYcSvbV+btSH3rbkT9AxI/Woh76ews9wGrRh950KPnrIu3ihiNIc5fsDr5xVER0wo9cfvf9hkVa9vgU8wvqn9+fLAWj+5a0mLv6m70Cf2TOjvi4vA9ZIryYOlH0OwzeOgl6CxrWlfaPaOV6xr2OOnMfM7l0KYLB8K3BtKyJ+1t3LWqXhuxS6wd2KEBr4G7lgMhboZwsm/KpCyFG2vCVG7ZqpUVSc1L4/zITkBudUaS2tN4QzfmljY4mqDzk3s8nYs1bcVEvNnxLJgb/ov+CNA1kMWUstHlqc9a4aY/SVKYzqO+8bMXs52Y5eoKRgtOeJjsOF3qtqfUoXFy02N1V2PzCeVweqwiavksmBVaQUhHJbzozIVs41W2TZz8Q2dmuXpByVdBgqkyRWTXvl/h9ZK01PhXCm1kkt1bqQcjQX2dSq9DwdZNOz5IQAUIJkeAQ281hpryabRErTYy752c8WIWfWfy1AQ0yOu5XN3iDodtoRZPn7mXhTQir9Ch1O3pYsfc4lasPaqiRwek7L+n7bpyV0CHiTR7QtA2JwacpVz+hvG2i8smtANtfar36ZU7NyhL9x6ST+tTq/Ymjo3um0vevcSvANncPyX/5SAgtHjfj8oIVF9dZznWZOyM0ELI4GpqZmxJqMWRRS4UeABX8chNWZxfisCbtxfzki9KLcoYhWJ+1NTnN6TGXOVN8NN5NRr3cnpcdSU/8/hqjMLWkQxHVWQ+FKkjtIEImu3D+g5GOCYB//wMn99hN3ldBE2At6BGorcJoz9YNpgsYhamb2lN+0KQNWo26Bt0jjM26Ka15TVDUjoOZtTCtaPb/1kByOjPZrqlHAFGnyQWuLMgrK0c8WnwzrKc1vdGiBQYaZpCRHQEU2uSpMQVpkxV8AlkfWtGl0Fuz0VYUoKsodNRGWUfNGZOfuc0H5i2NIaQKMGzLNdDOrOel29GwUyMP3rnpiQ0hbTGioDyGL0n9WTK44OiRtSK7BCSKB4oMgGOxwPjoekJs23xRsoBnmz4quKNKkyp1feIyDjoVUoPxntRUhApHG4DGv7clikhLRRv9TKe0/IBunNXaD4a6PaXq3jSRb49tjMQiVuaZImn2bDme254diQutZ0TrEKJCCEjLfIQTRJC1KwG7lKI/Wqbkj1Itgkx346Esv822etkEc4jCvz1gQVoWGojGrEhJefTqAw6zNKtFeg/aMYPMS6qN7r6Cs9ZH9BT1/LDoT20Ow0TCkiCiis/r/JoKmuvaTuF/kgUBfFGZgUDWgYzQapH5kKOuM2sqa3V9y4TeCHqcUHoXId8Ptfliek7sTkAU7UKarLIjMovjVqbHTl9PBaHSq4Ltu6qYmGbepKrkaAQ0iXWzaw6kcovm6LQCmtBs1p/UJjQRNdSTzBEPe6umsubrkdfCJSR80Kc0XBo3rZBo25n8xrkmvqusLglXNUoVq6HFqfWs69Hw6qa0sBEnoSkUDGuwyRSMGeB64PZhN10dh8haFnaI2dv0rPWU9YC6ljVMb1EGs5HHjSPBJhNa1iRtx/CjxVIcrtqJuqSI1wYcQH3R6MQOx48S5JLHj+7OIpe2hOD6LPEaFNz6dhlH1KCvL5kvPMdBbakpjErRQ2uyvFBbfpBJnLMjiWzxPubujFfgXqEgDVtCfWewAmxPYwSFQpvVFGn3/UibleNZitZs3mmNEXkW8hgnu1SRacX5GewQNmvh6dloNGujAKoLaCmMdS8SVOkjy947qUgXTS7bOCqZwB91wsELE6RHhfJuU8kTEGki0lNHHaTA9rPjORVar98CT32wz92wFZHGf718PWI9QStnBF2VBAQqdiKukAUGz3BwJFumzZDwJ5S6Foch0ASa4HoEJQ/6mKE+hE44MrWzM10CZQFR4ajlmV94uNw440CD/wxrmD+yroDKV+S4oc0COevQUt0Hu6HdWFbgovGvnu9WiUpTEK8YhYhwGtloGQ7eEz04Ld6Dw+RQKsvBhf545cfv/Ng78gV0m7qAp1y41Y3fObcDL7+uQbYjeoIM8AkpD6t58HUkm5sHyBSNLdiWMDqjWy2UWJzSSHmkpoF+UV2Y+/6g/5IJozOLqOuF47JUJ3N/S2GcgyRh8prEvyEhokmLG7LUPNjyPtrNFKef6BETv5BPUZyLY7KwPXkV5uzoYIPmOwJq8wlbOtAHw6/5SCNcjjPO5fBrMZrrD8ZIyaJPtNbqoIVhXGjbJTPXd34G2PcZMRWkoZsjRiVJ9rSb3CdY3oXHKTME/aes/uQ1qYU23O7PzI3ZaQ2Ig2rlDa5WZpbk/oRyBPDEDPWZc7l+K4rrJ1wZvNwyH4il/dPFa5M+9uIkNEqigNIaA3xLM/6X2Sp5iGYcPO3YAycGdguxCxoyYVTtbbXJvs7I6sq1p205EmtvSAkQkDHD+I5ZkZSgoA2JcarGDWxsM4vGDe7JyI4ErhXZjN90k6Oz4LtJ4qhgJADJFuneNWZ1CwbvpF+qyLc8MjV7mD5PrUBZxtHO48iMRn/zjIj7dMJrHg+uWZ1NjxgaR9pQkcTU98p2oFEdktWlv0H2AglEIkdXmt9yISmcCFmr259LVHe/+Zm1bXqCfHtIO898l9RMbV6rORpGQG+Te1IzytVdurSIzMP2ouuXt6XJNscmAEVEmQP55seQAfwn913o69cfTHVECkBgWCg273ghDdP2gm2RZdH5j77+Z29cXuhIeKUBkknWAhhroO2AtuwYgminlfxf2KLbQXFu0poOZexs7lqRBFEp5Gp93yELU+2o7/ykzu1auvg1iSlDdDZLg+ZTyqS7WTF0sAYf+rdhsY/JYQ7t5+u3mpG7I/fiVbIpmxESPLHoY0AKY1GbkAcFj681EHQQpjjr7Fl+RXAIvHNtmeVdC3KHPqnu9lwqKXxTe1imQUZEVkOzULuZjMgYQ+CwLLJE8vJotNUbNP8oN6zaF7Nfo4eriNZC8PK50+Lu+ZnE0Ys4L7ALo9OeCmoToEFJv6C2Xze9ifx91MtudHqVtGgNZGAp1sl1d/KktFHrSm41L7/GCgaviHFGpqvSaowyTFZDp8HRlSv023Q4nji5VQYN5pTBZk5BlfmJTbFEtbXIuQB1SfZas0XWVnHHTIfbk0rz8eQC+UHNhkSPTqhBU6iiGdVzTnbhyzgCF9D3RrVooUEuqLVuilm97kCMufbRQ6/+ZxXgaTtCI/GjnkP57zMuMskVLMQhkwyH8OzCxCUH5AEndOukR7cooHGuNFfkC+K7Mjf3NjC7lK7BbsChC88uoRAFAmL4YKJ79C3tP+xCNOBBDiIrgFgPwhFn3R8V4gvGBh23wiVojdwltAnEyknd2xXDaw+HzTsM04DQQqXFMQliRr0EI5y+YmBb9vjKdhDgQHSG2kHYvgIRvLlxUDzu+nSrObP38xk5hsgWUrarUiobiJCMiJxnLb8mFksbnbx0LUsU5tjeSRMAa9an5G9PdBM53JfpRIx6mVwGwFlFN2DbaK2A/wV4iK5N61Nn1isaOlD5Py7cV6d17CEO02Oh+zBSJf+Ke+K4IyBIEE3CnqFv7Okbp1Skhz6grbVnVOYNHdeWVA6QHxBDN87KqnNtI+jrvnDSrqMsQTPE4SFV/PsMg7ivtLw1N6eYRaZuudoeEBC+foUM5InN4cVo/BXOb3T157/kVrzw+kcVZft+UrH/78ZFU1zhZS28wQZKymq+2aH0Xz0JbcXjCjsUVdgIiyzqOmVtsmxp/Yxw9hc4TBRQvbomFafm4cI/OntrVP7lXs7YGCZGyyAbbejEgfzlsdTKgWYVjrXvW+b9ROPc4Y7LXtvrQ8hGr8iLqbAx9MZkrbTx4vj82JRo2JegiRmSWYmKB1NQoNnftQQFsoDcFMLmla+IXHXVcupRUtG1hAyF4nBTwGq3RD1PobjGFlB/YGQ2JM0HpPPjjCqCamtowyLDKf/gijTHg9qSt03rJ7hdLJ9MVkL3e67tC+hYkLKXuHALNPFCux5ogyDwiog9HY8ndW91PNIEVBqLw+LIxJiAJgyxXA9NFQXCYBSqZM9I8yLTUjxyWUL7b7RlCYbw0DB4q3pJlwKQsTQi1bdriukBwDLUGatxq7LUyFaHlhZlSpiGNNk04F0bzEEpnzD9HXK6mlqarpqHio/kd6wzkxOQOZn4vS/9l+0FEDvIKP+0LYs8Dx3vNyySCV93IOmz9BSfLjSflNZCcXVdPJ7hS1oF6f6leDTYlP04KaDIADtoJSBTL9skC7XASRx4MYCf0Zp0jOJ9ugBFF0Z/uukuTEMVSPtKl60m8W/pukOsLXuhnTwAndODUDY2Z7Pkh0JAQdymfFfR8Qo8+/1HK+T0YtpnZ7xzXWHMu62pK2yBWi2qrYZaaQPE1xi2pKVmCwP5kIVpWzUCculnOYMoEyxXf4rV+cbU3G1RPsOtG2NVFkwPiRhouvRTL+5+KRI99y9NRe3LTegP05JcuTMbRVzuK4WBhofpiSxMQxXITC7tVcGj1YXc5EMp1HnQ5ZCH0hO5yys/gQjGIqDUow3jgKFMmjD6l8aEviF6C0jBkIW50jaFajGE21TccGqIofQVOrlMFRy00OVD/rbcO5Ps9SIX2jRuuqSbS8BI3QpedPhiNFEnuIG7OiC7XvTHd2cidvHuRLLo9f+GqOdIicgOmoThw+kNyWchcjwOOZdtL8TWqkf4bBGKn7kxaxmaOrUGBB4XHxWbEpSlBZrR0q8su1kzGiK1+YDfgGcbW9PKXGw18opeuLYE6elbNOG00QWF7eBDwX50e3QSfim0nze7tBzih3Jb5MtobZwx5BAi5FpRiHic1i/FQ0Pfb0pA3aFihRlXi/PiAHS8SfESfMRVlJm9kcq+VAy7HC6g3HNcVJ4AOMW3DGOr7Mizbref6Vw4OsHQJuhOEdxD9HN8w75gWTiDduMn3Sehx0GJWi+GGOCSFksxfJcBjS/UjWSp4Hag7nu2xdizGOQUDP1ByV9niXjXdPeDIdT4oOOBShRdWnDQIPqj8aGxO6D35uWhn5jHBwvBNNP0yMToFiDH0jiH4rVPCG2NRliOBrUCDey1TwaAKKz5U/9Hf8pSbz4cc+OOORk0VYL3bt51aucnuXOCR72od4Z2ikVdIaBLmRG3U2nQ9KS0Wa5295ys/BNuR0Dw76HS8R89dFbUkUXL/gBXf2TalpmIe53rSs14dt/LCfyn7egPGiat0iNGBh8wX/eelzJ382Hjyv1jGRedYsuRFBghxnmighdNcjF/Z0qmydxoWowuleYHV2RGjZK+nt+UdYl5qWmX6uETJw+zI40apjwXbdH6lL6FylSou7rcSyJGyxt+kBZprgHvhu0nVBdyFoi1gagiHpL6WEPdHGTCfbKVfcr6hCWPyoLWtjYQrROSpsBJa8N+j+dS+fDBFbnah5SaDsC5SvI8aXXa4gddXx+2JGlZwFZMdU5xtpUVwknc6pjI/GbjV7XoQmgLzrz4suTToXeRtEKAa8xZLddA9neBZQD0X5kbWUzyu5c8FBqDPZ+PDV8DTheiNvZIabnBImDQE1OhXd6EzqaRGbcqCRNunJV0ELDMaPMnA0JoPMRZUj1rbfhye2VMRy5vZdBC087FvuxUKvCWXxQ/kbq1/hUCD42SU5bVzQeK/MMva03qgRfZNqhzYzTB0fAVtd/1Z/e0eqBQj77m8XeRVQDqQhx3X+lfqdryGMqHGuwilaXlGJ7KWoeeuzNlQwC1Y4BoI3pvNueI7YtsyoFXPgL16TAu9q3er3GRHaWYX4mFUUTTrJWxB/V86NUsUcvJJ307sSyJ5jGm4DV4WpNMq6NHhTgsP6ELBN4ytCT/aM+7Y06r16ZbQUBps0JGurObiYPq0RQNyKfCZgKDmX6GKnOvPYF/H/FiNA277U3v/9WEFoFQp6L7U3djEJwkU6iVUvsk49ilpC3vKPFa70aduHIpVH3PgW0ZGD5YuIimWSILZBAEZQesn7vSii4a81lW/IP6bMLqtDKhkrM2WRe0GNilb56dbX7RM+liLekq32bUvzq5fgTElsYFJ57ekjumj+iaR7m6pzHH4kQztGu6DIiGHbz8MPdbwhlO0po2H0rINj3vxhEOVAyyUyrZukEngeO10qw0yB5T4Xyqya+aUf6xSUvjGOijIOsA1/Hf94a3HSB5RhX8dFDB8mRy+hV6x7HFekZsBsMctz5oxACe18Nrc64mBdSGVAGsv3DMKOjq4MfdFLsFdueZIhiyal+spo96UUnG5dBxMS4v+ESa7oo5ZWIWtndQbwJxJM8weHReivfIb3/ajFDjvI3LDQmxxEXZBTPWjMdQB+5+KeEzcncVUOwqmEUF0kTmQxfldtetsN53eyY9BS1OPWN9NdIQUIfIcil8034OCeZZD7xYRdS/a/a5gNv2PxD41AmvaQ0gitTZkHnte85BHAUXrwWA9QEzph1s3cHYo3QXFTNGzy5QC3kBWmxDStshNR2osHo2TEyfuckpP87dwMB/9JCW7kmHnJ1QAyjbTdeVDs1IhVQznNyl+CpvboU5ojYeytEevypZRyt7w9Uhpfj2b8IZ6cBuh6I7XCoA5PSK/uWmTd7gLG/hDK/VZeggb56djZe6d9kOVNmiFXuUES6uT1V4PjwMiEDLmkSvdnIDR5UKhocg0xh+tCootCxLv/2yIMUcdMiIpRtiWfsqmcbXhb6im55gjeB+4Z06uwJwgNWNDUIpPWJ4uWmmHV6m6FNbkvxpiQFyCxooOD0O+HTRI64I3WcKTpfUpLaE3/kgTfmcV4rOpoeup7bDbYof0QLTcTMu782/LPFKAHoLo99jGzMcneXOgElriue/uNQLDLgC5q+PaBXNNZPorhf/AFRPX6HnqoWkM/RrdIXQ80q9pt+CcLafN1WVNlsADrc/R//Lm9B0U09tsTEbeFpbVxI5atFS2ljO8QIoGA0TIE5586pCKUIHc7fSUNfsfENuSbNn1f7U1aarc0zpexjUln0Pg93xoBeB/0QF2ltcBPnrYpNU6IEHDlqXhoAkal2RkRf++ZR1yaKowdQs32V845OuxfR1+Hbtk7+/cnoUhq5wzogQD9NzjUVIsCZyKLTASJ3qzTI6GiLLTrv1ubgD7gI3HG7i63CyXGKbAirvp4NSiDZh+P06JH3Puj+S4sHqYJYsXYmuULepidGt8PUF3VQtnMs6RBL9VXpKuX7aGk2XWfhlXFcKGgcjj+CUqpTvYAiilX9TPKPIvDiIdt92IPqutvi8DGW0YhffRK6HzMp8A16aK/8PlqX14n63R1fYLnHNvpfjFdrxaPEnO7Pchin4t01V99HluHzhj2RcZHTnu7gzeU1qcd9nUZF7CutCzeNqMYBzwQyhK/LgioyJYA/Us8fxoes8HsmBeLT6FDG8/JHec1uAiFq21JSi1QWp45RDDTbMIzT4wu38/T77tPtpfmvD1NTUIpQZ0lzUzmbxgMMtluaJr11uGgciHcNDf5/KJzOyI5EquL6UtjeAErhRMhPa2Q67eC+fQoZmhgUSxq1KcyBbQH8mwgkaBLD8NaofW9KfmBighpkjXxiYmkFtLSgHotq0Gq0w1QjcxjM3xr/6LUjtnquLdv01XpzEbje7v5FgUJ5LJxfaNbbdI4f6fzSMKC7CjA3bufwI+QgaJQ0IFl9PwVTbhynhf79P0qGjwUQyKxIlJH1tv3Q9UOppG7itlIqiE9KoYph69Fhh0gqqpzXpuiKxOt6UqThoQxe3snUAwWUa5uyIiGPLkYgxR1gXoZe/iOZvxYa1FI1IlsZBplbvlIuB7dCaV6S/wt25y0zHr91i2/trL4TSJbTiS6b2TwAO80cxLlr/wc69KSz9yNJbBDyXkPuO0gV7nws6sh2ROGiP3UDbLAhdWQ3Sk5NKNMumUSG8Y1YmQH6ykzL6ZfiSTKYmQ6Iz/81cHTsnEVAIYmQN1dCMPkk6SRrv7IbrfqY5WeXmyDbpzLpyXY92GF0YPCBgQ5MnDRkt7fBuR0Txg+a9Jq4fZNfwJa3UoFwJFoYG4VmrUsjQ0CxOynD0imTYlj/IFoe0xaTSDDG09HzWAv+wxbn8ZLDkuuu5yNeTgQvRr4WtwC1psadnspaURzPeqf3HjOTplpE7pWeDsO7GzIVrPDWSprwOi4xGXTUrP7y7VXf7dRBi/p6MGEQq8KdAzqTx0W1S6UMPwLhhG5dJ6VB0KZxP/SwrfsechM9VFiiNpHZ+2XE5a/Jep3pqkebTs5vq/B3sUz2sBUwXJfpqpmtIcpneFvnU41i+91j2RZ0Z+hUUP1Y7ltn78p8XTO6/z7gcfCXcCu0P09YnCKVSWN72bAOHUqCogy12ARSVTqLa9zzfZN0UmNjeqTGxJtmcUfNVyDB5bW5EPZ5rxfm/KprzVf0rmN9joicWo9U127eVHYzmgCFBeQ9VEmBf7eH6WUnSIEm4wyzwNGFOXpuoVrI/lbEJ1isobEDxEP6A9KEUCscC2BZK71XOBvOKQz7N/PJy2TSJVxdGUY0VsjhETESaxxT7hy3OkjadAX2K/CC9kcMskFxdlVpFTu77ca/SE6A/z7bTlxToEO7etP0rZjXngK8bAYBgsbPVDlrPAWm4LUQb7LnyFPT0dbWoccKVRU88nD7EuZ0bl5S9i3E9r+kkAVm0oK0mFWISPY11YnaB0CUzMnVduoF0jdCUr+el6frMtmSi4Ou0eYSRNWxSX02ehUcsG63Bl41WwLJkdxZ3MCtkGJ936QfKKBkdWPtxdg6YqpKY6P+3NQ+IHRTfe4vw83sDLp0T1ph1pVlJX7rpUPLdyarudtvkB5gVphR9/MMijb4cfkgPUCzq8VwH+GltYL93cWv3HlHUebXn6Clq4DReVVh6Sun9fXBFAsOGLU749l1lYvUoDEmgXTTtIhFreS15LlQQZDjOuv+oXtRMAgjPG5JpbcABsLlaUXqDTq6L0bd0C0irqYYmRi4z+4mM4ITw+eYG6W+9weEWTtH6p/u+ktoOKwtpUGGWaKJ+7i/RojwOzVdtiXLCF5jFYmaBET7irugnLJkgv4/Jt+FgeD2Prk/sXFiTwgHYJLijfRR2WKInGT5dfOfCgIll0Z1q9GSG9BUaTNoO8QdDk/seaL1d0bf/8tUGrfd3rehGmziZlF8/lFQGkfgoFJa6ZfliCtbkhemaaXHUs4PLRgZCY6t1jlgd7iTsU7pO7R964nSQBCkfNEAu7VftGsIlOvI5bUjZlHLBU34c+iJwLnqa8pIA6aEiEmbLZS9NuRkb03PZeiRb+WduSgwXfaR6uLI4e0r9Ae60BbuS8GmlpVf/46UO45pc+Dk7kqb3ySL8+lwDOLPImePK5BDIQGswajNeZK4GhWnrrRnQ/uIHXHI6PjgXKvA6NLhrDiRHnJ565VLrWeogA01TqIcRTeWHInqKdt6CBAMUN9mkJE8aIMOo6WdNtsPBQ/lDHxzY1mKKIgaBmlArRy/KuQ0x6fFZCCAjWxOHEQh4Y4wy0P1JH633tDKLztRC9RSF0slvaJFEt56b9JiFpGAicetkAYKQOBoznYjVjQSrs6sDT21OYucp3k4BpFA5zuLxmgaluetBmperLUX+O8LGUr9POYuSkJIBWuZdVFPtqcL7X3kYxqxIFhj9HO6aNERwZKnkjgVrt0eJOEg/I106LroT6QDo5OK0xkFLUefX/QZRjrksQOsi2KjAU66iDBBqzbIjMrhBHLEm6W+7P5cH/JuEinFJC1pEkzXe0dtIfoVGWu29MP5I30JdicKWDll8uKlI7YM/bko+6QnSYE26XcGgzSX2FMhf1oZ0d5o/k11VgOoMFq7RHkloFfsXc0ZfKA4RHbZjiqYizFgjS8V6siEFFPsedxH6cdf+phX5tAmrsjuXtOOYAjLMXPK6lDqaVlWoi3T0/J3JcLTalmXL4ag0feCc3sfHuMj5gYlOd6i7RWcetjGqrSQm2M/vXZxw0oB7rU5qBcZ0zMpcNnoGs1yKrp7kBtNQrbTPCZZRC4+d5655jWxu9Cu/RZ1CS4JSgl6ETwyetAtMCnsMcYnmlqwJdPMAQy/OUN9Ts5wHEXIa524udOIshsFWg9SVz9me9WMqxDIrRHZIYdHWjDqKdjPNjCc2J4+ZXqe0vOOFeH3GxkT0TFqdSVxGrBLTRThmY6SPy+Cu3p8b4NzyWd4w1XliAAHaCTXg9yzKJmDiR62oYGYa15JzrBC1Zs0YolwUcrW8f2jyXSgvo5nT/FJBl/X473V+PTs96wo4oo7Gn4xYb0sX0iYCpvY6U6nDyQCdKEIxEPF8s1sAkUjxIBoNq45cJ/Rkv2tJWSiv0JZtSbvekdKu1kgLYHGUCO2oBvhlUJABw5gBqkUR4s0WCeg3P4uMtzWABQgbVLri1CEpXL8ggPmlp4/6ItFouFfzs9WjxsWExtWdZ6OtVb/6rIHnTTPbhjYbTRh5K9rOd5UWSiIRbfMfOEzmuJWi9xUJKDlvMgrM7HGrkpeUOmsw0ZXhG7Y4G2EmFEavRxtYRsh4Wiq55iueuyOxvxDBP1JQGzobZLQdkJ0uW4LIZLpgF+RoaBXJSXFWcp/lXAOJq7mlN2v3plzSxXnEXzkEoN7JhNM00u2g2osYBfRUob9ngltdmPaQZsvythdimUV3ldn2guGx9AEl5+OywiyxPPMsZLJrAFjzL7gqsIrMt9TWU1ZxAY6I70NBGk9weEnfhDNoowa8QrZGcVkvg2gbELg3TZL0ewxBSEFNebP6Mue4GA9/zY/7w4yTylAoNAIOiorb+FfRgdbl6dnpmmV2ZfTpIG0yOVSeqk7BUxX9kwq1ZLNgxpMt0Pnh3/y6W0xDsq7BQFqzPM2DN1Th15R/5Z1dUoe7En3J6MgMyXhBq+4O+CCLoshYy3+Qy1xpGg1yvbUzG//rzrlpTXoaw9lzTotXpOIkYQW7tTBI1KMapirOVXldn7Dg13zz6c6x5z67KKuBz27blc3ZH05VgIonfr/GRa5E8IC6c5eKPYkumYMZBe8PpGWYYXKa7jJAS+yYaJMPbNjmOBQIyI5UZalNh/IkT21usSJNKt4+riYlgNGFjK6n42e5xBHsjEwh+sBfDjoUZC799rsC3ZIfpxRt9fUoZAQ6bmRr3hMUBNDDkqkVz1ILQOgT6KoCK+jV/piRlzQ9yBBMddEHJPHgomlbScjJrZIjuMsbWv/CMUwJSZ+lKXzq+tisKBVtfyG9G/mJMuX6l5yRUYXmZmBby2NnkwS5p+skXw7k5xYzPF1hMEhlqLj+d0k3I/MayDdDy3Dc5NMNNeRErk1wCbtapIWa+qq37SLPolWq0YOLT4dWo5V2X4HvAqWBxCty9JS70fA4it+B6/HdotN6cnVAyqf4JVSu6Z+8fRdSvN8oCSBZEx3BLnhTAK+RlD3J2gYoQ9dks7YWWRbdrEyqRk+DrAHUCNBVHxOgaOaCUb7FKeShLiFFQnBjPKMRy1oNccPLsxsDOfSS7PYARB5UhHPS0+nZUdiAGoXmjOaSFlTN3TbRLloy2r3k+eqQn6u37X7p341KPqjGa7kt2l/3vxxux3FI6KLetLujLEu0z1k0esq6bHWBjWXMyiR2xWGBywe3n8Lz1PUtrPTMTUmau96Jep1t0urscoTT4DE7SiOXZ6mlcpFozVixNEqnpzbKzxDo/qjf/p8OAgmewjqAvmVf5OxoJmltgJoNLbFAlEX4ALwqOvGmvw3XHGhg4MV0TmI7WNt3ld9rnvI+51kHNloWehefuU/h6IMuYIr7GCGFWnsgZaGI0gM57kjqd87mMMVlYuha6lfOXKn/OBAbwMNPMnMjO+Sz4L8k9D6oFexijEyRWco0EU4+8KKci1N7700lSfOZVy5hLVfZaJK4JDv0cY1wNnN1b8kMVLEB4hoAAeFE9D/AI7CmUqq1VjdHth7hJ4Lf4Lua8BqNkUhW6VJR3UyonjsDZApBKkEh2IQgc4WtpvaJGfx2fqyJwYvkUS1+V7VyeaATXNKe4QlMNkQPpYksxxbALwHDw6hGq+qDJUHzYNFvfLCgK6o47LqDKXVUq0iQaWoD3nI4dt9NTq80F53epnW34VAqH+nnBrfL6p1bDieWb+8fWb8R47LveBmXY6RYtLtqPSxptL1EubSBJW2x5DoiaLZE15bFWjqpWouP2BEY3lhCPQv3NezWvZ5PnY0qiHFafwt9yYcPlfVoSpRZ0evalO6ybE3o+Dz0Bkwl4Po17RAbJRiOopKRqaaeew13Bl8GwZ3OhVIkGqMfTx4AyJCg9YdtW1ZS4bGivEosQs0LrgmixQfcTzRhVSoBMlmf2ZbIuuRbWJnWmaoHIGY5z48WsqgkzTGpRcuiLWrlcbvNblETDFqYpWjdgm5QoUFdz6Ug/Soiaho0pJpkEeQawEMcEvTXblZIIsMhk33m8KMaKz0vDZfWuVa43A18nG/Kfei2M6yJtdYISDuwTI2I2r/GU66ThkvmcsSyBLlBvkUSBGYcjkEF0YNsox46UQzmRg/oOgu2kQ1JnrqNUULWdqUB6f18Mi0AsGxS9uKvIX2l9+idmop0b9EOGinb5ZmyHe2OU5DQtGVsOpy5SFh4AKY/uTnLFAjI1Fq1jMXC9gxyHzGiHd4iPdx5OxOkV23BTic3lzs2R2kj4LxHsvy8+8UUS+I9Ou1cExUoJphtCnGIUJaZdEJv+68qQH4AYZFOtNt8dJss6rrEcGbdG8lXYh8yl9OMyKj9XdMKQGNsMerDG/alKgGgHAAwpKboAebdVgjEQktkaohaXOhWWrjjXMsICcETb283mXbEQdYJCQlB9jG45lHqcqvemxxM0DgqyMUY86rph4xJsI1MfxvR2OwYfjhndog9m+pZl3q/qZ41XfS8aQHXA9amN35VEnqOsl6tJh9R4VzjvkD3jFqe9reS6Y6ubbirExhGqmV4aaRulfbXxXTfZUJWjTYyTz0awu8EaxDfUPSFyzIUVx99+/bn4uQhCz/zXUWa2v/lF5xa7AvCT5/rvOl/dw7yimAvv2k75uPEyJhEnKIjYS9m4ZKHKE9BXokGk5Zx5FmRGaoD28W1anpBedAIIdZMKkl0+InB8kYfw6NvkRMh1drTBMYaGQ2pVik4oIFtOYU0PiDr+s1POs7obJjwGrY1Ct6TXtc5b7TwiCyIzqDnsmJfrHNNeD1KTshDqe3RExpYx2ZP6UwLv+pPPfdNhzu0Ncsr2VBQF1QScd7pmAnStX0phwYB/iJ691x/rE1Jbc7sal8/YtVAYFBkEsCgwmT4pBUmFxayK02MA38cQPDR0m/4fuVcyeYudIl+lvkW0HB51rXkOVZfneY66MQif6E7BM6oB6Cd/OG1WYt9xKUN/ZeHp8UACwmJMVQHUZCZYKkKPV3keLTOERJsmZUS259aXO4zXBuywGg0v1IqCk0vE1ZqUmrm6Y40oS0+/QYFFC0z+SlaAJrECqeB9oHZ6+Oop9+CZMO7zgwPbu2NivVlVn2k5+WWorUaAfnyZPMcsqiD6Aq9tpW8ZkQxtcMLoRzlzKnrE+0yeU2qPsGulv0Bqzt0/UMyogOlF1gpWKtdZqWgElz81GioDdHdRzpchoBiLQXm31pzVv+SpUB9BZmET/8mjs9cHnzmX/jtZkVMcA/TGRCCsPcfvcDxpsyHoj9S1Kj/6GbvtLIdIs0D21IMb9yqhEfqEcPhgB6rPs4I9FuQzCyRbns+7BQOpkUI3oWvc4ZrvWCjQP1oHKBh1ZTTmtco0ZsKdZadlwgDYZMA0EQfAJjPYQ0ykAqMHLIwYU2avTIHsiyo62S6fXVCAWQslu3tUCTW8llnDHGTPWOcD30qMKIbY1mt3p+JWzka2qq1QKa7BNl8+pSu4XXnxcxCrEjmPbALSLb/sdPAx8e4VKYomU/I4jSgTPpa7b/fVZJaKOGGx63MHrxxK1tCMFiWec4vVLDMXQXfTV4dAS2YkzR74EPUvFRIoonVyrP0TiEeJrcWjyafDLZ2P80euBqTE3dgcuJ2MsA8aAfGpxxylKIL6hzUZhUJ7f181okeMDsnsn66BjqbaG6qTN3R1vhsGseaELmjyNfWQmbl09bEHb40ISqswKkuz2uc8aXlFdKdRMA/Y2M65GCoNBdl65815gWx9PkuLqDlWIjXojURoEer/Oy24DNNoRK58MGRCIe14PRBh8h5Q1Xxndt3fbXLts9fvekzV1g74bJgNT/hqlRKOLUoJdDhaaTJaxoQOQhBQ2nroLvQraEbRw8RriLkW8GGY6oKoInjzN2jh47sEaKI1LmBIFSd1jvmZCEGzh2kuPU26CwYfyC59GoUx5Osk+Oj1C15EcoFXZLe2XtuZmpbQPDHg8Sjs4nB9BU3OwQmFK2pt6aWjvZakiNyQKJneo95pPYm5FoPaKZhXxjBcNjbEkFDDYQc5RTXYUcUEcEBCzqUtAcsKGpfZiMGmzOu5HF+5zZuffWOo/8dIBf6M//i/Z9orVH/j5UiNCrRcCkkc+XibHoOeu1SZKUKO6oY12ZCd9qG7K85tofg2VzbFWOK7lr/4j7oYWt+RGIvuxPDxHyvd7a3QKEWsqTGaJxa/9V3P65NrJ8HkiWIICh4v70fgiWD9d7SAsnvj4TFjeVgTqMSD76ux3OJIgeEPrC4+pXMBTL6PqVqMNys2jO8ZS00VSiu3BMFfMUvM0nrbo5NWGZlzf5jCwcKVJe6C0lWadbWTCveb1kyc6+VcnvBj0E2HqxRj72rMZQd+ZnLwxCpRAXaedlv3rzjKzcElR+qLLIp8lw+e+UGOSxf77pdQ6ox1JlJeOvRaOVoZXa2+QC7SOehFoAe8X1L8nrkHiIF01KwNlalA4Cl1x6SON/qlizIFKHRnHLnQZSEHAjvokHhq7Vs1LEUTQX9tH5RQdfV0ngNHeqp/pbweXtH4l8vRpA4LVRH9DbtNIEYrt1nlcKqWNLIyj2ULL+RgTYi+bbCBTOoycG4JPM1k4rIVxVOue3ZPLqXdjxgx9isPvNadcY+89JuYtdYaKOKTamZu2dhPrHcmibGH7WQpP0PSK0m5F8cl35FuRszG+28TVdllCtEkfQyvTbq61oV6BONdWkZdOPD1jCScdU5ZbAqs/fAttxwoH2HzaC7w3LQehRc9Ls2cE1W7TZ69poZmiIIsAb+6qakg9JkRaGVKADqRs0zVAShieo6O7matPK1TqqOV/jMY7NQfWnp5dWa1MyIRu1V8ZjpCcTJpytaodATriUnF19pAqrZ3MplQ1P/kzYZGiXNhmWlhXrSmsytjCx0uTPKeK6x9CeSF8fE8+vcFqBlXNuvuhjhQtsOqDndVICSJ78BNbe8DG3asDQROZ5vrhaNzI8sxvLl67d+rvOmz1yeodDnOm/UK1rwWq5yG3VOeQR6KAqHB1m0SEOkAczWgaFFXM15XLgsWNWyCzIH8n1C6eU3oST1T5es/UfLSOn4+4tWf+rC1X93waq/PX/l35y74hPnLP/EuUs//v9Rd97hUlbn2vffxB57r7HGEruxodHYu1gSC22z6b33tvsGNh3pxQDSpION3ptIBwUUEGkK1vTvfL/nuddaM5CTnBMhnnOu673mmj175p131rvWvZ563xWXXVqJY+kllZbyaH+GV/Tikksqx6PSEl7kI3yQj3Oea3JNmsoMrvqbbm0QDhPYrG+PtzVyCtQWWwBToEr5LHFTMa+kUfOcKTrt089JHFSHwY3qg5XMDl2R0/6qkH/i5TjsSOV5eXMySevCWIxXmkUq1mdpiK+lTJPQhL2EySNN2I/2h17wrVERae+/ucRur/d5b3c9pqNAc8lvmOeFoXKhA7GrBykT4xGPQRtga+A9kppMv8j4b8yVqwINjzr01rvxD+IM8kp/4CMvanS0cjq1pgqpmicS9N41ibnNTAWWQTmPOzJRbrWg40d3tdjCxsX84D0K5dT0jDXvd21QK9a0FrvAg/8HkUKn+K6cnfBKDPSqFaXdzODgKHYgToYkfKGM9QAP6y7ebqPBLWcSqBRwoFfTmdT5BgtCqXJ34oZM/n5I5OIesDxDsGgQE3lzzXLZYwnIDz8Pxs4iVx1mqCXXDXiVzo8yCT5oSqzwQ5x15dtKzgtpgNJ7v9cE7dEqwgA03WiPfzNQWH8M4J3NPgZQZLbwaODSYsuDnXY833MfA8I0sBjw1L9q0MxXHXzQIsHFFgnmjvyq6UcsY4wdneGG2uuvr7n+2uoGH8KOKyp9eHklQxCeXOFPOC6rsMrQBMiovOTiKgsvypl3YdW5F1adc0HurAuqzYzH++dXf/98e3zv/Orv+mM4+Je/YdaFuXMuqjrvopwFF1dZZJBUcfnPK6zk/FdWXg14CXG4JPtdDTYlNU5tS6likDFR0j2VNaumOZD+eEhYO5B4hS0F7ofS2z6XLCSHUya4URg7CcgmaerBMWAs7gjpzA1xPg3Rns7dZiDCfWd9sQw3evLof1Cq8UunsMFm2X7AHMAjAhd+xqZ9IeU2QwRIHwYOl9SUKAJ65YMkrKOeI0VSUs9hyaF6Rmb/e3fZoJWHkM7KdxCjmtx18a2qQdFY/guNuZIJ4Sz/m26uxyS2NcBsBmVYGBgy4gdglmjbEcW0hHXMA3IjRWJgnJnzc+/5OsXbuIbA5KY+/clZqWhnclHUE+BTFMDyvnMzOnAaFuu6XBzSXqWxjq5sUShi7rs0o4iQ/GftThJ1HREpchXSSvrziuElPFJIWP3QIt8U6rX0GlO+UWLb/MkPV99zQJZAwe0EkR52YVGxgeOJSOvWcOHQUcUw5A1aey+4kPNT6V74p8AREOTqnNXghSFFhZWXmumx3A8sDmyKlX58wBsAGhY557/dLAjLed9cfxMYdHXVNW62rLRPuXkis8XNk0WAzsVVFgAcF+XMj8cCx5EF/i8/Ki9yQybAClfC1wErmEjYSswWbUL3ehMmiPlQ1DYQs7LVcw8+CF4wjAw1eyc3UUV33vf4JxXjGHdyLM9tNzM4y0bu6QJMjaaFkgVRvrfN0giX7gU26dIdGblodo6F20NB6Ttu1S50q5al97+QTxfzedfXQUnymCOxWcSeu+pzO8TRLfL6QSuDfnPxvBAuUWuJ2saUcWzue7saizvEeupExSC07rM0tOF3jk1iCknM8G/hRTHLAQEvDziApYr5ih8EsqREqeVKG22WgLzqwVPh5gO+F2HjgC9sNdx4BY/ZT0zwyKObEmk1GmqfNKIy08WrAkIQUDg3BPnENgS+8Lt4kf8qETZgeVjhygQnDop2M8OR+CjU1Kewbv8IK4a2zuyvmydy/xGrMz1cqWZPA5WKffs5+YDEWBR4Fo1u0jzlUtlL2WwTsghz+eGWjp1k2pL8t3xPK8xl0FjqCVxAFgb5brMHt6s00fsDdj2Ig2MqC+bgXF9zHYhwZfJlAoKsNA/FAYXl7YaDAQrLWy4Jd4q1/UTJLrwnFc4BWDi53LvbXOTbSmyamXKDxVA6btcd59pkUvG9XoZj5iqnEiC6mMxmOT7KnYf54JQ097pwlYGjk4cBH5J5qO3d8LJQjH5wTCjalvZIoklO07jQtRxxWpd6DTqPppy5KjC6Js6dxD3Yc0nwboa5tDFoxT691uWiWVASQsEmZZVhmyTKNGBFpv3Or/41h+Vz56P6dzcfKeay4+DRsFzk2ukVUIapPMz53Ivnh1IUyfo2cSIlAba4lILg3twgoixiZ9XaStpGVTADnDW+qzMDyedklbIguf3i97doq/c3Y7w8UWoOkQJ+93gYj/nHzoPRrt5oTP0Qi/EpxX8fLdzJpsSKYlaJ0lWksHZIbWNQZLqMLUtiRWviNPpKlAJJlieS5PB0C2dae97y0NUqwuDeWUG7Dlk9Jil0JxV6IYJkzyVUrNrcKV61zOvjomCLaG76ee2cxAMTHW9XT2a96VKBs5yNAYuG2cx3WXOm1+bneBunNQ1136M49+OuPfSMh58qDP5K2ZOXvbHoeVeP5r9YKOVab1VMl8OwoPkWxtyZK/eCLPzLrIwcxUc+vAy/xqyD1Vgu5nHU2ygEkV0p7wNjgVuGjcAXqTqWeyEiHu6daoK1/vnzyS7WE8TtYNhBTPxrpgR7jHJeKinGsQUa+jqpgsqgjOLHaXqlNi+RKUaDkzAUEoqRxQqI8K8Os0LcXbjPCLP+i+aFVsw23ssmHgmxDrabGVhNB6wIZZ8TNgSwsCqNLYEVEKQQtaUUrHBgeWcoRdkUYgIfeUGthAaXutaS3pxoXj86tDb3H9kvLPKPffvHzBFdQ0Zoaa+dBxNj/7dBvUSlwDweYeWLPKOjAC5cioyXFZ8F1pKUQk50Z61iPkVQojYtNYYqeSbxTW4DPxVgljDN751+QYFuMb/pvraIdVZqri11CcFGHiQTm5nKQ4EYcRp5gkDNL0aGxqRka30438z1+9t9muk6iekDFhVzlPktkkr1UosLVglaxe0SrXSFwYdy644KVEZKlxQ6BQQDwm9RjSZP+FO6BakmMFX9j/E+ZhWzJN4spuZkr7iTX9k3lslhEwEcorDkIwNWhDLcxO0mtOJeMJhsobyNJ5jrrArAUdWGQftNRPkZAq3doUEx34qbGStMPF4HifiBGBEYfYYgtdbLKlFkBBvkMo+PhOcVhClrABplqRltPsvabuE1KUan0Ge/4IOTcz0K0ARKwEEHuTbDMg/0qmVRLi1v5soZbbxRfhF3Su3UfJwZwvgwAoqm2TnH/sEsyikZtj1uELNR/ff9lmcEYaxp3mmxnNfqe1X6MYCjVgeKon7Lw/7HkEodiU+Jxa6BN8cyYfgvZrWCpp/7fGZ5HyZZz2Le5hy64vGeuy3EK1WfMkLS1K6CBNbgCkzxbg81kc//1DBiWeRY4J5yKp1/txedJT1lzqCtKHAAbcg0voFfyz1SI7ModQYAB6zBvd8ekbeV3KIjjbkwfFguXOjsrWEBDFgeksch+DorECnJpWT9sMCSgfNmLAMLol+RDiNFZ8QgqWBBY1fA0PxQgZPsUjYZMSTIfmHZszZYD5jrbI+Y7h4d2MCGyVbJFGeCPugT9HcuHyGCNe3bKophfmP3qn5fcy5VrybRHGFKMGqiipjnkr4VvYiEASSpxTzAfGXjmrkl5MK4wUq0q9WwhyMsg6BUkToMU3OAdI57xLp+vb/v0lCGO2qNDRrIolr+wnkZfRWxBCiorEC4GjuVaX6ht4Tf9qgBhx8IIPI2fi9jyJhgRwAHuJCsasYN+8JjHxsBC1wYgOPSissvrrzIQhsWW53LI895BWcH0GHMb3cHB2eKU/FFz/cKHaTlXbwFlOHarDjYKbvE6lBjzB+46VwMHi5ejwwcK8xzeSmLo7lUJqeVlJ1IZBhw1dpis6gIkBnS2jUexPjLlODb2SRwPDEhmTyBJKzH3uyKJ2cLP6AcoggZVJ2g+2tV3S66Ys3Tk0OrQXXn99Adb+tFgGOdC3WD828v3Rm4eMSWoO7/91y9W5yYgIVud6AQWBLq0VVXGboZXcdC3bzsN+PXBWmdVMuugo9Q1CceMn+e0klKxU5zZg++WswvoefI+euOYiuAyPc+cb23IwKXnQcNgMVmJNlWq0yJpRxKoaV2L3MsPwiVuAz0pA2hKlGULnKCTIrQKXm6Lw6mikTmmYgSOZRql3Wd+RaXWvVFjAZwMP/AketqrLsqZ7WCf+7br2AjZcbfUGcD85K5zvrBkOZs2sAlXqPMa5K8kB/kMReT++s4OzL1GtWQme4ugvFX+dvWZzzxT2r/q5albSQBY0VSusYOhlS50z4K1Nv6nx1i20VZDY1qfSyLs61vDPf2jhUTfSOnX9+lQTBX1WLZmbWgTDQ2xKozjPxlptAqAdYXTNr5Cym3stJY2zJbvC1rBwYg4way4NowqpdUWnpRzgLL1+TOVqaG55dUXswggzvX11yHu4RPyqJlyfEz9Y1OJfeN8tw4UEq7uBvynfcimbEpmgVw5NaGm/kuTsh3WSDW4rILL6207Koqq7kMrgoAYgbWGvdHKXnzcbU7Owd4UC/iCT+KLYGfzxwD7iX88IKrjnCXJa7I5WlDuktqnN7TYFK/LbfyRZyZd3Jnm7jkqxOP6xt3qwP2lYEHOAmGzGgvqwUasml9lfoZ7jsHWLP1y6Cuo6qld902YeGULQrd6u5f/1EKCuojYRY1jxVVLVxyz5TRpZnpnZZmuTtzc4tDow0ib2bjYYlNdgVBAOUQK+Pbo1zzgmOlZiAwC4PoiMBlh4PL0h0ZMeORqzMMAL0iJb2ouiRayrDO/zTQSglKhnwQaOhAHMadG8BJuke14IZexuaZZm/wcWb2pl7vrz5d5tNDHkFkWtxYZ8M11dZiqIMpNiktg7DA5+UCpv6lFZcJYn5Zez1vxtj2tNHnTMEKg79i38aza200a5bMtoXnzXU8l8XOjdRNBekkWqzYiogUVdCRbCtBTHXvcqznnbXy5lJIu6lPEaUPsmsflDswMHJpWvXm4UkxcUXLMmtrqOYUmYPGFiOfHYk7MtX5/RUIF5Yp1+a8n38JoqUWS/q6sncnuiQQKGN1aw/nR3LcFsaKYlUe7azclqXFvGe53tViC8Bh4FJ5sSOLZ3Zz5jPUghUwhdXI+bEKtVYtbuqPrFVF1su12gq4lzcRsr2ehNqBaWO1Mw02sSVwcu7aBdXeP6f25DPqjz6t8bCfNRtwcou+J7Xs5UdvnvPKqU2GnNbojdMb/f70hr/nkefxzxGnNxx5RoM3z6w39qy6b51dZ+I5taacW3P6eTVnhKMGx9uWnM6dJVPLstq5s3mF1/0903kCXPIvTLOrc1bfXG/j3Z4/UmUD13mTpSBjpqy5mWYMHUjKEAm2/Ait9r9TO8WQrxKFjQRqq3rtsqhFkwKcSEKsTb+XFUbYx/uFwpmMaGSWbqSVlbvdBB7V90o/qevIV+jmTMniD2DO4F9jTB2mKnt0y+cwxz7x5klsos1HAi6cSwTrprTgnZqKVLFEZQqOcjKXQZHFUg1BwCdvA1+mxrqYAVEfuvfSYPXkzwldbYmWnUdWo5WrLTMfFTizKpUxf2DX4qayx9rWmpWeuKIS+PJBTFguiynPkJ64ssrqazz1qF4YJg1T3N2iUMIr4ZHHnPsjI67uU8fk+LyFn/sKjgANyjcryBc0ZMeEGHM1Z/lmLwJWVMLAbpZyk6mWV+mnVpH6u7uLLlnNoYsByHOeEKlz2fFkJMow7hubyPstC8QxavIUz4NSm/hNpQtsx8MES4kPIJv9DZCqN+nPDCO/1HxJdz3kjNwaEzesfOWSgQ9Gj2F0a2KRMrsYhr/IXfOrxh+xwBTqetBLYMEpzoChcUnlJRdWnaPVe27NaaAGa/6suuNZ/6AAcHBao+GAxSnNBp7c/HXg48TW3Y9v2/nY9kU/7Zj3k04dTstrdUF+s8sKGl9d0PAXfvDkyoJGlxc0/nlBk0uzjovzm56f3+zs/Ban5rU+Pq8dn/1Jx04/7ZB/bIcCznZcu+Lj2pVy5hPadD2hdbcTW/U4sVVPAdZJLfuc1KIPsMUF/KxZ/1OaDjy18VAu7Mz6Y7hUrpmLB4CAIX6ydilml2W4ci2iBNZY0Z3DsUqBA62EM0uoe1N9+eL9UBlxIMoLh2qRxTG0SyXjKrxKcm7SbHptUEbJmwlWQ/XikcWqw6xgsMjRHuKLbqILS7Du5BBJce3fxIO528URt35h0Z+PjhBcOBF+IJf76YFDCs9X7QoqzoqEj4w6O0OiCo9IA6ZtDpyvmG39ouRom5m2DFTo1XDqXxNFU/uoH2Bc394SLc8ZE0PcZapH4CZ5xtR2mBu90BO44ZGtRmWXVgPawDDomlwr3Lomu8ChuQoctgMuom58daAVlbLHeowzQ+z4TLfAYFb9TWt6lA+IIYPNkvTMVTijlAR+L7cTZzslvxROSj3KaZ9JOqEW3PXI7liXEOkX6RTkkPeJnFKKAvaP5yyYG5PcWbltMfUxpMxFri2juOK19owba8A9gpC8N4+g1VbFvNUAzS7NQBmyWFHJYpkqvOJFuht5ZKj5FEsILOZsN9TewPJjNQIoWBAsVFYsy/iE1mWs8GPbF7LmWfk/6dQRCDgur91JeW1AhLPyW56f3xyMAEquKmh0TUGD6wrq31hY75bCur8qrH1PUc0Hiqo9Wlz1qeIqzxdX+m1JhVdLXq1Y8krlkper+MET/uTFl0oqPFdc6YninAeLqvGpWwvrXFfQgHMCPafntzohr23AnY55GdxpC+50OaFNGdAG4rh9BMoMwnTCFHKUmXBurannV3/XHMBKS7Cw+PlWidM44O9d4sRrabntcp6ITOQ1luqyGvGtYtULR9bbACBRgsj8AU24TWKrUdFmUsWUzK569GWk5Dl7Rm+PwalONxO+/disFfbyj/b/eBUxirkAAlu+ODK3aLdrx2H/rI/hq8UurJ0Yg0XsghPED1bcMe20JqyzLpDIsuRUxd9+VqQyigJASgyxcmZvtZOwftQBgNfAB1m63Amzrp1UAaCxWMyAA48WfcYecnujzaDGzb6xcCPZV1lObKpMBasxr70eWOGRlcCh1jtVWOCu49GoqpU7CsqUz0T+dkuHxEpCuu+R5GDGGO6VqQeXngbGC1OBa8ZsGeTMdbO3haqTrp7cSQQIvMLr730c6IG7Lgwd4dlsidJRUKb5dc80L9lhdxGAVuJDjMKhZMvL+Zp7ygOnFROGccsZEbi1H/JGIZbEbQ0331h3AzvwddXXqSLehqvVVoYLiORn8pyRYaBYTm4SrvQKtA+wEEEiTsXb7muzDbzmRSwaNnn8C2yT0xoPZ5ViKYAmrGewA3Pj+sL6NxfWvcWPmwrr3lBYj1euLWhwlRsjF+U3xfQAa3i/Lf72hce1KwGPeDRbBkjq1PHkvDbn5TfnzUDGzY47dxXVKldU896iGhygyZ2FtQAUTntFQaMLHVDckOnICX8a0KQEE+b4aMIENGneD+vplKaDT20ylCt3Jyt4WAlZ8KQwhM1Xqr8RDOVei96c2/2kp70ey1LCkpujnUkacg85H8WD0XgJ/L7OiIhnytmYuuxJON0sBEx+NiQWCNNGpRji3xUZhbpbFcRU1QLmvIgKVdLCrNgUCaX2/oisuinscqTgAhyKwGaZZ9Tec9EGURwx6SWqIi6c8esMQVSU0XtJYBsoi8ws2Ulr1oYIO5QfSbruciWM1mjsH0SYpsIW4QizXLM/BFwqL/ZiTSvTjAGX5RZwyVkNoGCksMe+4IUtQFKiDvCM0maxHz3ixS/le4SUAUaK0Q6MNbV2ERRIsSRUykehUjlWwY2KHzQq3zGh7EphueYSY48xOdNpjEiqfpPW8VCsV3llMcuFSHlWP5vGMLt2pn0M5SocjlMprVIcIiY9IwYWZMrh3O7gCT+fQVAvotkjta0qHxdSBbUWVcH9afLRc07QzepSfISd/IJq74MmZ9eZdEb90azMbEA5N78FjgxL/Y7C2qDATYX1ABGgweEjrfbC49oX+4LvwmrHwMFqYHmzqs+rOf2inAXycMGsc2pNwYhg2fMtoADW0M+aDQAUPCjTGzfHnZ3g7wS8wMdpMuTUxsMsKNNwhIFF/TFn1RsPXpxTe5IiMufXeIefgO8mryd2JC2Odb1W1MsF8HtV6WeTpKW50kqKV/CAiBrKeWR6YHFwC4Y431WjyOeQzR+c6yLcyk5IT9IlmSwVVS/VMcy1ZcIeDHbM2WaRh7W77Vi921jHFnufB48YJqKvVwfA32e+f8wjmS0ff3FkbpGOXV8HjSE2ZAUIJBE9Jks6Q5kgaaS/5QRRUpxReCX1CimimcBF1g0QwxvqT7Z2Z+x50WsrS8quiwFybfV1bKeY6+wq7C3sMGfXnSB//owG7DyjNJ/OrvvWubWmXVBtFjvPtdXWygnyQt4Mo9p9XqaF5aLoXTnXEmR7YTkxLbjrFrKd/BeR13k/8TfSBlBH7wsuwBaSL70DWQyTppZLHRnP88RMa1ItlyVW7wlHzdBK+0cFrVWXdVgWf+KGoJM7aEVwIWXotYi1znK5uy+2AccFG+uZC95gRR+DDyoNBJiGnFpdy6kBH6pD4ceCpExrrp+RwZS7Kmf1zyuuYHVdkDvLOnRqvMPwWmIod7YioBZzbfAmS9fQpHU3nAvA4md5bXBAsEowIvBi7i+qjh2Bd3NufnPQBKuBd7LmT2s0/Kx64zgDN8WPqTyCUJzWrYOl3FN5rKmJ0dzY3DUcXLN2CJVH8sjPwW6SVSUc5OL5XZhg0VsJypD4vNxQcSfj22Kisj1ga6jKCXTAasCnAPR/1//LoFqbyZoZs7c3TBuVR2qPCP30HrXVrDCkSOS7Hi5sE7V9cWDHrbNSFAwKrPspHoDvufgQ+UCF57jpbMa8ma167Z7/Vlktm72aev5HpEW+PIoB3XRwutW7Q+mO5YzWG6CoPTo1MY70ZBjvAc/mbAs6e+KCCja/SNJnhdZnFfUqVVTD+9xVsvlooRX4M11ubWhxE+yUSysuwzxh5zm35jRghc3TdrbGw9jZbFtr1t+cZzd32QzBGnatc2pPMRM3Zx5Ac2Xl1UxfJh/mPbMBOHi8eJfFIFpsUdOA+taskCx/h+Jt5hh33yuNHlGQCPikWGKdfgMP8C8mFpaI8WkuCc0QRgXy/n8kLaREYpIaI1NnStG8EI4VkaI6ocVJjncpXE7Vz8pTpumr7JJK9bp49Qdj+Nrgg1a6UrBT0HmX0ybgMKppkIPVy4rlYEmzRV/qCWCGSKafjXDuLDNPGOEGowxQmr9+QuvumBs/7djp9LxW1xQ0xB95tLjq08WVnyqu8khR7t1FtbBZcElAHHwQTIlTmwwG5TFGOOFVVVZzB1mujJUqaxhYLuw292Rvb7z5/nafigdX2IGhxEaCjYlDwcg3dOq853vuY5u5z1kg7vGovPRkhaHqZuZ28E7QX1ZDahmTIAG2AwMIXnuW8Fu2BLm9eChVhn/DDAz9bh9YDJENT71sfDuID3Zb4M/rhnRaRdmsRNv5OpLiveaAOjlwTkd7+/IM17RSBbYIvcauDWxPIvFhG2a3Vn+zSC1xcxQo3X7wv/ZNRGu9+xvziX40sRF979ajZbkkyTjJjJo2oHeySCNRC2NwZG+RvMbrorpZHCp0+y0L/dATnKO095JQ3e+VI6pSt5nhSVO790wvtlklnjFTsZmVGZVxzmbIlhjSEI09DdF0UDwGWwoTdzqE6CbyftYMdi8nYUv8Ze31KrSz1KOTNooc5N7IHnJHM4sHq1ZdQThjzywKXW2iXLMgy2TzgDpEAjqVQukYHMtzS7w3orVXeSZ7rSQKNvZakpGstb7wLFPF+ByyZB6L5wXPKFH2KTbMtzBNORhtoIeFxMJT3wMHv4sLBg1BUn4RyGIVJZbWidZfnYngiOdKcEzmXV9jHaNxacUVvMIwAivHdig8Ia/tlQWN7iqq5ZhS5YniHEwVbJaL85viEMlIORkjxR0cMxsZ6lRiV29j9jA+UWIRdCVfVTcsZvVHC3ca9bcTer3o5byWVSn6DLOCPYxVLQLwR2Ne78nSzx/3TN8T3kLJ7Wgy/W9qCh/gDeXYcdwa+3NFMBOAYyOU8R4iYKiqk+9Feo1vZX04hdi32JtNnRDPKH48vFrbuj3+5FQ1tjdw5sJ5doulNjXaxarGevPHkA+CYN7srRYrYPmllDBOjTKAiYxScotJ4kr7N2sVd0M8KVu+CFquGz2qwr92HAyhlq1R6ZX9/oNdoQxXHUk/Tre0Yi5c8NYvjxK4YA6paWKxy03Oc7lJxlFKRkGvd0VGxiiVmQ6KMuwaU0ZfmZHui0J8V/1jUWrTDJkKg7/CImV5qD6CvQ4b/lqn/FDbPtPXbZmZ59V4h7WBnWJLpc4EPKOz6o7XwXMtHrPM8brNGp/ndQ1r8BcwZLCcrW5qxt+Y7phLwJlytEo5WYIgqiNrrXoDpNGv4TbLYGHPYUphTYjoQJlmBUrEqKZcu3oXxKIm5rGuC0N+R1aJjDinPvtLaIx0pUfew2Aygzd54SZmjhizxDWbNydwlPFdjCGGOouTVYdRVs7VV42JspOxZ2MR4FAwYjg+Ds3jz6w/+oyGI71mRMdIITUG4EmtemKt4OCcl9/8hsJ6dxfVLFdU47bCOrhCx+a1T14PliMGDoN8Xo23OTOm0I1evnhvlHw1NOm+1yroRn3HUJcz5WlrUMLtZQxxD1mfFYZ8hbUoqRBrBHM5NDNPuu9V8ZuZDE76n3YdNzB3lu+5l99rNMbefSYuQQWqVNDAjBX5rqo0RWc5wCPipmw7+vuKLl3AxXD3+Yqa3qloRUzj/ujl2taTBd4ppsZP4FPMVbaEt52Q6G1PU7zn5G+ivOTgHiWwYDNWy88qX/8sHJFdisReYQSpwcxwIkHV+3/kBbVS+LUm6aj6iu0jI2i2axvNdmJdNQosjYTWpmD99Y/kHOGUbT94xBW6cvNAFtw8Rac3uSB2dkiJ72B0VNUiDRDTMFqeUZZTOEaksNrbVbCs2yNmRmVJRFjLFsF8El8Zj68MPMDkYEaa/9xtDzOSWcX0vaXBJovvVlmN63SVF7bc6h0uuAB4Q7ZFY+lYHMGDeZkqhiU/r7iCTwWP3btmRXfGOrRkISa37/9Gat/OaD54UXlrsXiId1ZNADVdBDaVFL+WfRzaDKnPskOK9cOSjjHvKMZMcX808gCwVW264a3SBuWz5VS2mxlha7p6Kc3hkoog6PzygC8BSn4OrofcH4w+DAo8SgAXOLAUiWdJsDUAGiw7rBien9pk6Ekte+Pd4OOcnNfmkoIm1xY0uKagwYX5zSyX3K7EvJ7GQ7EZQWrGFnxXZATQF08KpgqD9ooTZWoAHQX2VTfqtu95EWjg7oBBigRdnbPa4riVllmHQdV5HuiZc3FOiM1zQ+XE2Tudh0GlTCJtwNVV2ks5cvYePGgOnjsFh3lY6pC+uf6mVKCgjLLq/e5oar2UQB73V01VishaVqjz59JUSgzNaiIHwrg1KmBrPyvT6S6qcDHFDfJi2RSCVJYHmJjgOqWD3KpNpPRBRNB5l0esDqaQBKrHrg3HGH9l/PrA3zjVWU3f2+JqyC7zChKt32NGxO5v/k+lovfGnBMm0D+i/OWbNu0L5ObSMB61OozvKAfmaV5WBx6Ddmz1kzeGhiOp5Cqgy5bedmaQQ2cbYV/iprLrWozNs3qiWZC2HlhwW8PN+DgejPQK3SqLFOoXkwjPlQgAR8Ad3qxpzWzmFYsyOJmQJjGf4nVmJ+d/umw3RhN+vhWzOt+iCIQw2lke2GJcczMTGDQ0EWkDizkIs/Xa54mnvUo/GYNZT3Wv2J+hNq//l2pjETYJWUSwKAIHTTj1aqpaTxEfEESceNY4t9x2LeAb3KljkeZv1P2k2jm+nbG6uf5GfrgXws7EWzmr7lt4kac1egMEObWJe46Nhis48vMKK1i9mHX898RWPS0ZnNf+3PwWF+Q3OzWv9U86djquXakHU4Zg7wBSWI73ei+SJ5ustwjLDgfWSukqLb04sKtY/sV5VWyE1fTo/QQYm7Pk2GJmmm+LAQXemen0+4h6sQC3/hirwa03joMn9mc67HW3TM0snYTdqmixB4yt+va8EJl+37mjZl+olqiUFYqEdVdUDrQyQJJIHhJxh2BI1p92FyAmNSIFpijVZ6ssZfKfxQgl5lMJNhakPo/5QbkxW62xeH6o/E46eYNijVhYHWsyAq9TN4VGx9kJUz4PXAVSDvgxi1y2Hwx920cU0N0X+ew+PRBaKsEaMGKf00aAF2t2m723fGcQS1/uhblAtSrrxq4NdPai+ZRUggTnp3t5e99lNujtnT+tgXcnsvmzSo0xxOMgokRj+/pFKsmttIzpa8HdWlNtzdQf7QWgb5zWeNhpnoz0gO44/su6YibxKTa0m53ZkK3VTpW7xos1FniK5N3zPEmp0K/yFzc4MSKQZD2Qrbfh7YMLTCCuc6DvSyx+ZhK7nHfQ7JMm8QsuGlvZ05CvqSvKgwup+PJVL75M/bjyktQilOi71ckGvmQpDX2jRkoJs2O04zphs0iRVm2ZWFVPRKondmmFV/iB/LoQn7I1zHIdbavUF2qKWFlQvHk/YOX4tl2O7VBoyeO89l6B0um49sXmATXrjwPFeLJEQQowi/GUIcBIMsIWBq7xdgyEjTIIazzU78Xw7IJ9P7yKv/FwXCqPlA32Y9DfHcCf/pV5oudCRoPIcLuHZ+HRqPAb6zskGfRM8FzV1HMdcZytbqZ3M8xzkrolquXhpoOM/BYx1Klmiol3T/QrQRaG9ykXYBPxGHdTdyTpdrrQlXFxmPk51fqAsmku1VaapF1LY9xNZHRJ51cRnAnrg6iDVOiVisaxwsliF2dV/whElv8cXKSdpNraY45WiBisEpos2h6o5wHU0AbqCk+Lt4fm6VGrAxumuUjLg/gZA8enVAXEkGHvYRNabGJm0B5l1aUVK1aRuz0VfV115Yw8aepb39l1Jqkagjl3covXT2zV44Q2XY9rW6rSqRPalLHZ/qzZAN7ADAM7sKVV4cJ52MS0GM6O848/rQKisrEiRtIz298uq7jKrP26GzFqHnFGAiU1HylI5cK7JHIKBAAW4E6PxcEEa/r235rE0KDCgeb2R2U/9RYZIYv3JSpA08iVsGt466Z6UsCpDM3iYKuzEGu01YlHBn9JqXBtDBcLHvTE4zMI9sCtRaM8DnV23Qls7LzIEnqs+DPGAUeJpX5Siz7mClnpWoefGKx0BGIAGg2gRWrrj2GIQBAW4UP5O/hGzoBJ4onqKUAVJzmlaajr51NWgRKL7q3Wvnl/zgNkeKD9H8FBNFIsWOZRs2iteLXBm/7OUXr+d++XCTPhECsmoIkbL7mz3HLJVEKJtkrpM1xjRkzOFNPjjqjNxI7CvVZa0HLPI9QlZOUq6pAW/2miLspmR5OavWQk8qJQdFlSffCqa6aKdEWMAmZXCNAqNKNql//ZYpZ/zrcAFGzxVPTRAZcU0+V0y3YaggQlgA+DZIxkTMUbkHTzZA3yHGu/j0d2pZouTejBK61tPDulkkKbuABYMawiVvJ9bbbdbgFdIxZJaSNrYzGImRirMPoAKJj0rI1T8lqfm99cHSgn5rXFsD+2faEhTuuyrOKrPlo5TFAmH7iDKcHjpRWXqUcmtL3lzNOMFOczizZNStvivKvNWdo+VTPBa24wpwQEj7kunyp5Q7M7xv+xiXdCMilFoB3E252fld+rjMlLffa/4pVaijersk6U/VZJ7L3O1p3Q2xqOsaEYXmY2EMNOy1WxCUc+2mXuBlrk+3yPfKeSE9YwoGDJZtXCeZ3+T22sihhJEIEFjO2D8Yjvwxn4rLJLfJCF7cX+g0OjEKPaursdrTh62thaYdsgq4J1Q9JK2uq+xcrnJF7JNtc8VufT9haelWK9NAPTi60VZ0kt75fqh1Q6hLnSomw5q6/ycJvoZjj0opfJBJbcm/yEHn/ZpI4HvOynuuxmkBlqY8byTmtJRIgyAsjG8GSogQ92AjaA9zyYygzvsiDQAJR5MYsE0ib5VmqSdcuDXHpycIbFgOMEF9WZ5ZTsIj/WEyz91d5nuP+7/4048l+Ayz7L8BxzFKPEWERrXYTlHZdhH+Ey7L29xCOVkGYYBtzzLFZPemyyApKUfJVoFsCkKINIjya4ghzv5wyWNhry1bPd9z6cvxOIUXMd2wvrx5R0vOyKecbKwQMHYkCN49oVs/1eWdCoXFHNp4qr/Lakwmslr1YoefXlkteeL670eHHOPUU1f1HQ8NS81uzVx7fpyjLAVlfG2gmfba+7yLgFljj1/HIjiw7UrWbXBHJ5prJP6Kuce+2XtUN7pGLDyi6lTjY7vHEBS+dxt3RU4PtMmbPMl4VuSdFBiKrqpb7WW/DbfsYkAACpRgaQ+l1/U0oW99KjMTtevudesZawPB7oYMYLi0q7MZfEO1ktd7XYwkK9MHcWFl9sAupltp5X3Kdieeu7sUp5K59lPHkn4Ov1iuPcSByk3uVYI9s9C6xfP6XZQM8fjcSUUE4aXBYzNqOEAZjN0sDmjydY1bU+cCpZ7eWteuULRaNUTqIotQg6lbou70R5Lw/4khcx/YavsgnDbqRSBn1QZdb6LG4sa5t5xfut5NqbkhN2SA5cvKW4M4A+01V7YfG8sOGJ3ECNpiaK5gUsY9aGCSzImLvNkjWqnV3nnosk1fd8E2TDPvLWGfHCZZMN4OaI5nKN2ym7vv6/AS7JLdrketVHE1z2OPE34/WBC2IYz+uH5vgAB6rxVy4jiXIqkP76MrMD3/3YfCJOIlI7rEHOySVykkFRHY0JwS2vZ6WuxhLGZ7n9TAv1brCWmBnFrk/GHOJ1FtiNdTew/s+pNYXFwF6KSc8+fFF+07uKaj1bXLlKycv1S59v3vnZ1p2fbtX5maadn6tV+iJY80BRNTAokwex6q+xgAuLAVDA6GCVKttixaBVVisQo/6Dq7LyU6pMU3efkhQmfho4fS1AaPzyntXGt7rXiz6kf2pkjk43qXXF7Bc5lqtB/hEnyChFXFGIt6nAVN20EjCzOuauGWWV+1wfg/fXHPMHPCb8l7tbbo1FdOsu9zw0Bgt2hJDleEcWw5Q2XQAIoAFckIdoyaP6o08NTAivH1J03zoAipt+AYCUdcIyutDrbhkZRce5WsCRiYFVaORMPfeJf1dlLM9131th8EFLtDnE8LtUxsLbsPJY1axnE2B1N6TexD+pYQLUkJOI56jsMi+qKHbsWgv8iVxd/etSQVCJAG9rMOUvYNArDjHG7D/UFF15sbUrT5UuCJxMbJYjXWYXG1zidkXRVMEGYc7jvGC8z/Fq9XeihCuL7Z+Xse391t6z+vMAKKtdKY0/1Z2HIfDFd/9nwEUlOcDl+qMFLge+D2KAKQrDKM+MOTZuSeDrnp9RGkxkNvx3lJOVzP/ERhbM3rA3SJGALG+sMqdJ0nxsI9zyKi4wysQCQUS5IKEsq+BobVFe8YawUbP22KJZOV6oPuo0K9sdpAjlce1Kf9ox78z8ljcU1vtNUbXniiuBKa+WvPpKyWsvllR8srjKfUU1biysd74XrUeICalWI/uoOk/cSGAH3/tCr30P5+8QKYlifkq1ghRYVaJHEQUsr7PUy7Xaqj5aq0mPtoweWV0YLPwuKRazTlT3qXwQK4ElUXnY1yzFhwusm9nLQOw8D3Yyk/7VQQeBXQaW5ZFqXgVt2HRu1nkNbqUPrWQud7YloeuNC5GRYHp4TCT6L17W/OY5taeADsq1ATFn1B/t8az0fgugAMGYMKk60RLSFVfwXdYJ2TAk9e/yvmFuDZbUC67KyO9q4Tw4mCrgAtsGP5NbrDITvDkLJHkbt5pCRXCpyteGU/8iQSXr6Bn6NeZGgffjqLYIEOni1Fwyk7GgJQpqGV+np8BnYU6CTSauYgaRlQKoXk7hWMXpR6+xNcM0Bgo7zQ5UrWK06LkkSB0yh5mrn30VSEgSb7b0FUWd+w8Z174yJ0I664vcJ8rmshQp9w8u52e3lprVge9/PHBRJzOweMyRV+OlbJGSR5gbDMpiJ399f0toOFIIZsjKIHYhHqmekcsPBOGuM6zKxnNaBnrqpogsPj/YiFRor7Aum5u4/l0AcHNgn4tdduazVLJ6U7AAt0ikITwy7/kvH2cvZTFYR0z7Ypygn3bMP7ZD4XFtSzH+2a4tM5LXHmTBfuEwiMlrf2yHArwD1pIVidm2PFLdMd5JMJ+FdHXOahaSJa2dQ7O8OSm75cOzhJh/TNxXnOyaNYNfo0iKqxqKM804sau5rmNVb2yr89YfRU+F1yO+NSMA9iy4auHubP6xWO+VIlV7FEvXKMrFwNRwkyoMr/TawhiTehdTToUtBrjNUsC1t7kwTQcxUOfUngSGegfAfN7PuFmMvOHIWPQ80AOxxntyBuNQ9y0rb8mdzZhfZZn79ZIHAFO4Ti4bFOi99D9MlHro15gkFmzusx/LhTXPrzNqLpccABlf9ZSZZJK4xRgsj0YiAoauppNgMpKyO9Szw4IXR5zUDnkPoFx7nLEgi9ei2JmMwR11bLXxrnFsXpHsDHEpbl7k4yqN40aoOo5XeGfp/EDZ9caHQQSqeH6mksXo5RfYHGYCC0G+9G5eQGGN18hKnOyfWy54PdIPYb1M2xx4Gqc5ifLiHbZQZbmAFCzdjfvCmVd6fFdluGui56VuYQ4wbqO3CyiFJM28fze4fObVwxudtH/tDwYXBgsc+dghSiacWjOleJDNzSnE2exs5rO32dipOUAkL8Mkl+2SjGrMez9qjw75IDTRFM4N2umNfQ6ZJOBg46ADXMQRdavzs4T1U8lEsxTWVWzyTEtIj3SysuFaG2a8qC/GYMX6+j3C0h8bnk+dXfctVg4OlBr8LVHC4yH0H9n9uwOwaKL9P+m8GjMCiVmlZaqRuSZ3rTcHrgP+JNKe3B9ZK2ZzOasQnstjptxung4/TQiiFsq7XTqDtRpqwKTK3MYS4eVdV8g8HZEn1LGCseuqh5oxcaxgDfGEZc/ICCmssMUzzQCE9w0Pjl0RowEd/yFvX5Sz4IrKxrB9cZVF5jQ1HKnM9MlOTRCK+mtO48fi7HB+NS6BrfwojC8WM0jBr3PhIWsgNO5+ZyTwxj+rfgQF6oz/o9w97imvW1Nl448Uob/cywsU3lJk9+oQkV17fY11cjmtn7vexhtjcyP/5YMcPEluqYg1Uue3Yu2KgonbSSbVnc2E1FbDIkcS8wrgw1CSuiY4iC0jmsEcT9hZV6r/i+vvMDto8qo4pYf3cIBEKhYd4YTzCilOcL6VKU6XPdN7i3g+1mkDhkT1uwEulTfM9c8kI8/SeNupwqZFMd/pru2lCl3Ow+LC9gehluywvXlVLPwH6X6c1NIXHs0FE8A1YesxR4JS4OI6jzxhwi127YLlO60ikH9hhmUbY1+4pPRCF5mX1DEjJbrgpTss3g7iJLjREL/u9EiqYcf+HOTNeDxXlQebGzfe4pQuW8P0Zatki2Y9/Nyp0lQpx9T3Ft535RmxkE5s1cMiu506npXfAqvk+oL6HFcXNLykoMnZ+S2cSUgpJEu48n5nJBsNMLk/1eOE1mVGAmLxhZ6BdbF5vyz6spFO/2FdBdbOX2uaaihCsZZlPaPcX2UlRJYn+R7FgG1V5AYN05R4uqW+MUIEhdPq9i8ehR2KELMe+NPSzE6aHUqNK3zAOxXoCXXJ5gdNP7vOBM/jqsB/pKeTzU7hMlRTy+ip6dlTPyNDwUvqAm1q7g/2INYf5+SSUl5MyIiP5m2lrqOYuybRYl5wqBaiM+/OUdUiT0TH6x0b09SxYYnneuNVKZdS0WraOLvOJE8tT46H/cmL/q+J2W8IFXRiuozlc9m1c+JYuDQkm6LYazVTQRG/j/xZNUOrbTVSauwV6bJzA1u+T0log6GpGd5SJZ47zM6ULCkw3DUKyIt3vWxhoCXNFsbo42IDkhVMnatjHaHYiUGcaVklufM+yThTqYIOg+XL73+8mIssl6MALmL/3+oiCQlfcG3mumwrBojQlEPOEW7OJKdWmxhpshgOkAWgnenCOiM+jOoZnvBXB4Ak7ie5UcMBvhTPC4SSdVye4gWnPnrCNXcezt+ROmsV+ODeY+Iy9Vm6TOgz6o9meQAQwMexee0uK2h8Z2GtJ4pzflfyWuWSlyuVvPxSSYX7imqcm98cAGJ/VqzBsWmS11aMZrozWSNavQmg+LZvrTRWVeHTWvPb0qu1pvqcftsZHqezbOIsf1sMBuen6W5kIguUcjKgieWhv3QXQwbI8z33sfOrz9BYJsDQyosdPedYOtlK/t52LHvn/EMaGhxkbW2HZisv9HjngmqzgixhXNuWXPc1ZsU+Nadb4Na7n8VfC4warDQccZaTVxgHiid9sCa4JFPmLrSWC9UEuIn0njG8BBNpUGJdscM5JR2UQ5GL8zMN4512eH1dKLELhbm/zxTpNsqQ5v79kfWREf9Zvcy4QKzroOMFu++osODCKF1gFbqexkpCS0r2iUY3ibpa1VyPAC5GtpCUoZ1pwRsa/9zA2zXEeZaKXJIatBU0RTXobMRJsJLUSt+IRXTj1mXWjgr8l8QiOqWicBd+NDvlnwCCVNyOFFyyTRglzwCLeZ8EcnMQAZTFrnsj6oeol3ycy62/532fc7zc7i0nhe0v/UBnli5bFBzdAcuDhEKXhXY/uE8SbOZuSWaMe/lbV03nHmPRYPK83N86aCQkyqYtpg9rolHlrlKnzQaeGHrwOlxe0LhcUY1niiu/4rSJr5W8+kJxxUeKqt5WWOfi/KZgkEVb2nRlmSkYIS5Y21p9O2WlsZYkmQwumICxRSsWYIaAC8DExVY0PDO6S1aGx3q2bdxntla16uI9QfsBF8zF4/PLnbnBBZWxXyTuwXOmvor9LBQSmGtsCXkMiMt7h/9yJc6lsC5FWwyGXAOEL9K34HYxrR/K24F9wQWLkhL3xwkrBp5scNAnxmL6yhWy2p9q77Ox4xqUa72NMxvvXGgQneydBIGQASvv+JDPLlRUyx5FDdWuODu3zZstV+11dNyaUPxifE4TM6aHF+CIf/dst2hCPbEff2faTMgyYWTFTFYF3XmpHtcBxYnEsopxc4JAvTlcdY2ZMJCftg79lor+GEHUEAsMmanivPGSLmo49a/q+ZJIa0CQQ49s+yX1HCUtqmHuQEm+aqpXrrOaVPay1Akel3lpv3hw/wcrcf8JuMhyUajkmKMFV7KFNuwN0RaeAxwTPVukfmipqyQue2wZwEj95iBL36hGmJhlk/KGeBu5ebWttMwC+54gsLggd/rx4l0pPOH+EctvwzW51hBgMd3cOaq4VSaVaYRNy6QxK6bBKKwYWwNtuzDdLYjbsdPp+a1uKKz3aHHVCiWv1Cl9oVHn8g06P1+j9CUQ5ylPId1cWBcwsloY66wp4eMq9hUZor5FfcCsWMmYYoPc0exj5iJ2tbNbuVNT15wac1iqrbXyv0pLVD4juvn72mwTXy9zml/EYjYqtqpzs0vpfQMfrg1fazIFmIEPvlQSzmCT9Ua4fCpAI2dKRMKsIitutjbOOR75HsepGBMlmM1asRzQEGCLFet+x8SzMp3l9sQcRv+ItQi00TAW/NSK7jocn9f2pLw2J+a1PTZSTIqz8oQ2XT1d3TeEqyzBNFolwga1jn2pq4tF7oEqi4nc3mgzf16dsyaoTWekplfI3HMxeStlFK2U1QRUWa1HFQdc7X3zkoW+ycUeGYfUIsSGJM1J+T543Dw+231Pir5bOskbrBtPt0ZQ0IGdjGWPVzJsVVDa6uEUIiM+DELx7LLqdR6x2iZ5qp1T69xb60OQcf4nIVCy/LNgiWzY+3+sfE7xZkVXWfsfelr9SLNFW6N2nIWvPUWvxui1uwNZ7HAf9+6LQgFSsgC7ZYnmdo8+Z5coe2yyyi4eqNIYEVzWErgM/Zqtw3i5PRd7V4vAusCUcpajZeoMUpHumfXHxmiusxw2HOkkiUNYD2J7txqWemMxJZhwGBesVXZUFsPVBQ0fLsrFkGnYuXzHLk927fpI366/GVh2/6Cy+weUPdCr64MlXR5r3fnpOqUvvlryKo4V7pVAxxZSh3ytIl+f/WJ5e6RlNd9qXIwdTFA9uzbq82rM4OJZGOKgdOr8xd5e6AaXhT+GxShsOKe7Y29pZfpuPCccQVHofY9uyEuaD34xRLhaZhAZh/ZK3uPxXcyNoYEysvnrKswXPTUrH9xh9WLgMM6c2ZukE/tcKWhi0e689qfktT4zvyWHk++3jSS4RWA3EHxyC89Ve+mdk3UZ45z3lK5g5YO2rPZyXkSn+mNM0We6BVmlJ7t8LpEg6RC94kX3uB6qonyqy+fle+z9Xf8vWfyNp/9tuKd+gAApw4tyhW0Jt0VaVHy22pvGKVnnrT+pUq7RNGu8YP/DpsZAmLTRQrOFsWZCpfqql1HLPpiiBn1VuAxblXFYjGbhk8A6gsXBohDlitaItl48l+0HQv5o/3ch03pYZFR8KJ999X8JXGS2rHNkWekoeURd0aqXW7jdjBScwJkeannHtY25Q+PXBZHKVKcr1n7hRUa7e67dJKwbwJ59QIZMv9guINqkoS4+rcwltiiTj/0Em0Vkl/J9vMNouYl15c5yapIp2akiAYoT0HdzU6X0eEs8+y7qZrmlV5sb4pxkvkAfaVwc176YNXNvUY1qpb/N6/JEv7IHRnUrN6HbndO6/+rt7rdx8GRitztHd7tnaNl9fbo+WOyIU7f0hUolL5cvrvRQUe4dhbWvLWhwSUHTs/Jbinc6cMcafaxUL5xBNlxMDzUfiNcqQxPrR6iaP5Q72lp7qr3PD2flY5Zjvhk5i9s42a3AKYzKyIhIAWchNBPG8h8Ja8hUYfS8b9g6Azxv/ZZS0U6R+7oHrYqsKzqv3c/yWmf4tDsUxtK7HjaqitHUG69EtaitAREXkLfgxbPd9iTZVrBDUgRYEM/33MctTsKP1oDeyXQFeKX+ZCuEqTHGmIwBFyXsVe0imUQmBijDpMKhZn9q6exQLd61OYbJrIQOjolYRNUTyJtFu6V+H2YauCDqeOY5z8UALRW6QU4PKENbPUH9YnwQM1zRUxWtLN/p+RrvJ/wvuVRYmeokVqaVg4W69Yv/SxCTHR5Z7ipDx/zgtBOIy9gt2RH6mKW8LaljxbHf+ziocEv+GfjAWil0CqjWh/IzSuZZihnCFD0HUya5liU+lBr/pN/c2CHmNdcVkSJa1AMMfLrW1J+z4CIX7nJqNWfAbDDyH4QDOoVMc/tCVjhAw/vZS1mTzrrWDQhg/VxR0Oiuwlo4R1VLf9ey8zOduz6KCfP7sntHdbtnRNm9Q8p+DfR07/oQFg2WTovOz9YvfR5Iwq55rrgSftb9RdXvKjJW+l8WWnLqsoLGl+Q3vTi/6UX5TS/Ib3ZOfovT8jIk9XxjdmDCg6mDWNusc7yGq50Ty3qOxVFQa0qKKVhgwg4lqt7B0MDoUGYax0FFKxacFs219R8PjeTVhlZneG809hSnZQwZT74ouZChLMjlhEJ7tNlopeYbBoIoHKi3+HbTFfNw71XGjGNhaXyQWIZj4gpWaT3xz6+63Bd2RFOnqsDPfdEVFMr33PeEKzr8plPAIBXOAh/W49NzH7DCzMGIwDB5ofd+thmV9j7j7HPWpTXjbyZoP+YPItbh/NqlVLlvZTJurTAhgYCBK0LpnXqUsZ2Z1Vj47MDsc13dW8+bk1HI7TQnmN7dov3CXGWGm6LWTrPfsy2Rz77KkPL/I2VBAGX17sC1JoYn9Shq/1cpHXDDJe3+5r+lFX/g+ygh9GUWVDk7ys6v/l2sl9m695YF3nkEdS7qhBZ7rlTQxjjhU6L/5HWwfLGTuRhF6LrQbdTDpVqTikjTt/+mSoeUt+s4O9A1Kn4ueuoFbmqyY3SYFcxUTiI1T9xjFb9LEtQ6aLwhjSfWw1r42V3NTSqQ7f38au8nL+BkVbu0dcO+Uye3KSSjZdaEHR0KFX3kbbxfuRhse+sh6NQRULihsN6vCmvjEPF4W2Gdmwrr3lhYD+y4rqDB5aaS0/yM/FZs7CfntQGbfDWax+QnL/IjfMtPLU6RZ9U0ee0jp4E7VoEmcpiXvU6yFqfQ2rdIyV0FSrAORFNgbAailVALTzWWt1W1Kd8BxGA7ODXUdEWjjXHOfTTggLPhjoHRGIDJV5LgodFEWWEho9Th9PxWOD7H5rXjmk/w9iveBorhbaVQjhTCRAl6T8utD+fvqDj0K24lmwEwATS86ixZYrp5rHgX3pDaIETHBbiIlACIEa1UudbiSzcpJWvycIYa/CATYOi+lxMCPRU8H8xkUIOVyDFf7v9lpaFBLbPB5L9I90eNFEyhLu5981xkgG3eD41CzDelI/mU+NJFFagkcemCQJCoo3Uk/cNCx35Xi9CGvcEPEvfteveGVNK2xTHi78v5ASA8Mgx/VZyqTUnaXuoq2PW1WTcbpLTxSSDfFQed0rJzfSNXkkTUJbOckm6uO2icHJDiSj458O8Cl11fZ6gRQBYA+uhkixjEd6N+SKYQaHlg55ZULV/JO7FiEpNj25lBZ0MN6bJi1HOURDNEDWt6GvMCNSH3WzLMzAmjhvXeRXY59jrmJXsXhowU0UQcH9W8linLaBkBj6F6T+O40DZtvlLnY71aV8o4Z+W3wJr4WaBEKpFWlr+tVDJa1h/cbABr3tsj31cRjbdTD8M0cMKU9wCF03zZs+bVOqCObWU9YipkapQNG8SVOEFEWTBYmr+OE4RJckXlD/l1LGDQzc7pXp5/XX9L6MacrjLiZnc4TYTlnjzSqdpCsTGZZ+SZb3BHYdFEXqPoDEiBlcf34h6CvPx8IPKygiZXFTS6tKAJ4OL9EMVcHt9oZYc13gHsLq/4IQPO4rdW9bafgCzWQFSyC+dFlS+i8uNOiZ9UPZyi2gJ6AJoHO22/vfFmCWaKWS4VQ55nHdsyx5JIQCBMsHS75Y+XKriblRSboyIalfyowdqa170s8NrU9lV7g/YhiUOLbyyxl1pZY/FnImNXy5L1rA06KDqLl7x9VERcwi/tjnL2O8Rkc4FTQJX4fJYb1duL67Lbo9U2jfmDKcTb1KmrJZAE8DDTTFbwg0zcR/ztg73+a9gHIRsrHqkkjTbN89ZADzv9yl2BvvffpA0AaAKg4OByR5bFO45SbxGIhU2IQ6TwrWj9xRed+G9ULJTGriQScPGGgvTOBUZezXgBRlzclE02cN0WhZZFDF0r/3fpeG45N54ZINUhgciVXkFnk9IL58wbsmTtuJip1X5uMc5zLEQ63rnLJCo8yWM0453PsZcBDQaFrAlnSDo1rzVYc2F+M44z8ls6AXWh1+lm2n+DJGgs4pBiTiKpMkLZmjMUWE1Fbs4b8AHzniu/2StNWRgOeYMFNCe2SgKAA7I1elKGWFVtSdjAeJtyZ3PO2xt/xCixklk80rcNjRFOUMBiu9yJsu5wd5LFCfDFIsPQePWzvDaXu0gIphl2GV4hXhvAKlg5PVX9V53LycEOvo41eZM3Q1pwPfinC2KJjXOn1x2fnT+2/JrjhQh0PKyDFTbUYkDN+luJTciF94rtkT2TBmtQXxUjjB0DVW18iuJT/BleGZzugusWjTozE1APhUiB6tTAKJS6BGKXpNbq3GBJTTG1tmMm44s9Wfq5icl439MrAw8kuVVpOYuSTsUvooJWlZ2UqrStZnO+qCJGAl5tI3mA4Im9tkssvVM5jITYBVXayFVrN9YFBlJoQkKuWE/s7v++BDYO16Z9oXVTJbXHHBVfizNip2HODV4ZRFiSzlmLrPHiFVOfXGiIyy8H3gCR4auCUpoS1WAwQ2PMfV4pw0gxcPlzDFwUysUetoL3vB2iVsOfz9DHMYlrhklsvo/XaxwmmoX14VW20TRoNFyUUV74PyG0z2BuOGGae0+R1qRTR9yBE/Pa6viZK5CeZkcrjuj4mG/F26RVnPKvx0stNCp+acbLkeEbhTue3ppgZSaGLH0lmRx5D4qzeQ/AHas6aRQK8JOWkGWLPGGkxJDAi3VyufNasTOLsQE0AYJD16IKW5oMNl6oNl0x3LDarixodLvLp95RWBsXzyWHOqTWKlY+i/PinAUS9OFbVNpjuOlluBhuzqQzlJF39gZJuBYF7y9GuLzyRR5okYW043GsHUVZh7/eTkdJFGA01WeG1I42XUz+2cw9f/Sb60+6xVrqLPSXGnQzdTxkymosVBSp2mNmzew+MfWwb4GYmDkMHebVHZk2rk8fdHyREJLI6MQxaAJp7r4Ja6J0/Lfq5Bbc4NQnxBFHcrYmiak7zDkkPhBYL5dYcEAldhIVEMOusT2sD+WmLEZVqK7eHUQXf4TKOsWkFcxecrTABcRaHRPPSusIXMQUreCZ3Fogpr0LboC7qmsetCKUyUlKXY0YgBS+4sf7bYAsErzcxhds4h5UHfmt3HWMbXYPJyjZELmmAymslbe7uog1+zYZrKxznOUlbpKEIG6Y5Za1KfSkaefACFv3LYwLxTK9UHUo01HF76Ia8NakUq/pyNPxk1Dc0e4kh54T8traPi859BijzeJG6RobCJK909cvso8hYOvuvjy6Hu+HhNNPUlYrtCl7VKXmdBYzBgKDUL7nXh5VXBfL89717u254ppxg2Wp23Rz+K+HVEZyNqfd7mLLPq/9ed6oeX1B/V8W1v9FQUNstOO8gNAdwP7ucE1MHYxZDJUj3LV8HSPL0nDRtTwlr/XF+U2vKWhwa2EdcOr+ouoPFeVyPFhU7YGi6vcW1QC/+CK+8YL8ZqdYCt/YM1MkO1trNdkpmaPF62nQ/BX3DZv3j/eovz0PL/bTXYv5+8G+bXhlkHqpzICa5Grz7wIrXmWzTEwaKqgTu6UIpe5OIlaurJYYpF4dGKgtBSIgCPBhXOumdacjSFMl48Xo1qdlugTEDiO6dZZP90VBST7R14+NvNzj12eKdFnAKzzou/yzQNfANm/sMG6k/JiF/xlwcbfoKFguB7634ND+7+xx8z7DF378wBWBwKXj7BBgl4ZpyyyCv2y6UHmVA5aH/q43XadxzNrAFyWZke7uZ3WYFewX7pkknB8v2YU/b6wC9YxMIBaGvC9DIAQRgpSXYQ2TzBlhO7sl0oldmpl9ucueX+kxhXPVXmSz3AtJ23RhZgMuABZGPnCGZ4ElL3bexBetBcaEPqlFnyzTvZdYTrR/yrvJrA1toU4K617AAH+9b6wxGZhKY3wNjPFilqmWdfZ2HnZRU1OVsebZ5fO8rt/7aKyhyXuUl2LT4R8xPoxMqsFVgbLztnQxg4Ifm9fu9PxW+H0eUpGRIi7L/upp9OT05IuqzrMS5Nw5XI+SR/o4GHRWfovLChoDFjhQrtxc4754gCN3uxF0e2EdnCwhl8vCNz8llAUVhOi1dxiYF2n9k2/JbdGaV2zF2LmslWGebKUYJ5oZy20XcUgqwKNL70qnVfU+sq1UKm1cuVXFxD4/0QlKTQmrBPjAGHms6DPRlZocUmdzfJhvL7v0Hb6PCurACGYyjrw5+wvMypD4lGrKlfQU9aKyS10XZiIviRJgwIpMdDI08a61Sg6sD1AjO/iqmjIVy+w4+L+O5IVL2rA3lOmLO+IHgste54XafjCThN/yhYVdgFXGqI9XAZQeSmSp4e4ax7qrsxD3c+kvIEl9nzM2BwEjNQSALGWLQiEMbwMah6w0hMJfLXNpwZwR33LjLUDYcitTAS/3iZJdlhhyNnmm41U5q3GS2Xl47vXyAWXUiYelwALDrDgrvyX2P2uArfWRoqq/KarGZqti3DM8hOk7qjVDAxOKswJYyra67vp0LQNWvqIYmAzn1JriUdsp51s9/oJU3ZdV2Cb2+Tlxtbwf8jiY6HUmqS0Q6Hyxz/6rc1bznlC6Ekz3OeKplQKcBZWU91Fntim9LbR636prbnH1DDtDzjwuKQmwmqFhNbWlwWsLlkJPVfoDQJyKYWSZYRhyManVyGuaO1vyKK890HxtQYObXFX+xsJ6PJf2O36iZb4CRmccuqyISZ9MqV6jN6x50li+51xR2QyxBzttT+ItyvcxCOz50jnl7ksnz9JJ+TusoTxvxzPd9khKFSOOmcCUwGVj7ynfYy82hWUV+1lW0dqCunz+lGt7i21LAWZvg97xROkuSfcyx5i0IAU7It+L0cETbAemXFef2NgaUt0tdLWpwStDPRfzk02RfXuL16mL/lbtu1Id2vutZVVWenZZ/HIJI3jniliky8qU1qJUE3nM9mu2O2fKli+OWgDlyNleDjgR5fo9QcdarDTH/KunsNFxWMGRY/i2uYwAxtjCTw0UlDAa5D3NCqNI8nnCBgOzdz4KFC1qIOruaoTg9MwtgbtbyWyQBYeIs3G3mEyt3w+qYPilqp4SE/WLvfezvdzTaivrJ3QMe2KIVcRqV59LkPLKBEd7Ayv8S2tVihkSOU7+C2bLz/LaYMvcWVjrkaLcZ4orc4A4bMgsHpZTEFG3pLK7OV6JF6lhh+gQg4Ev+PESAPJGQe8hiqqDxgXrBDRGJhBLVyJ5yujgesQevJghGuShygExVBkt/AZvKv1stWoVV4g48hrvEVdhYQaJVK+sFkH1Cobs9VvnWd5ngWqCFd72Xs2xZ3hTOK6HURGbBkAHABcfCkvHKpLz2v8kuDMlgfzc+G6GhryVx7CVmXL9ZiOCsAvzAHNk87VcD/5dKswv12rrC7335Y78DqdDrD33ttn2SMFObj3GbPU3jUH5+Z6WGXzWq3jBBdAhCGN6WgocAY9EV847pYeJwdvIdfXwQTCBRc2Pk6LABydXFR+ftT41F3ti4rl+iwndMT/Z0lr6ZxtONb+GJwrEckLMlm7Od8lUX+1krxzSXc3Ozuw4+J9kcA/jmuMV9mzsFJ5kw8c27wmU5bLT5ROxa1Tgyzv15n/JnAG2lOE+KiClwjdR9M/3vPgx/2r7AJfCjxE1FBe3x6+PgViz20qAlKhXv+LwVSHH1teFFkETKUNLNaptpLxMjlJhbOgqnhcsTFFzMyEwQcWW6gxMpgRczvr6TSgja/28b4zzTsJ4cmRswfdhGbCvYow8WVzlKVcdfbw4h0eeP1Zc9a7CWuy0WObs2MAN856VzJbOErrUpb+uLmiI/cKBMX99YX3Mmdvdwr+hsB62/Zn5LXGjYijXS2+zYisWa2x9eHte0tZQNNG9KtUQD03+kaitLSTpaelwJKoHp4nLrqa3ojUvgZEY060NNrGls0S9I3GRUdu4bZXyuNgILOmrfbW7JO5KlR1e4grwotTlzOBX8CKtyKXjcRZRaqNKP8V33Wf05iNp41pljRH0Xe2U2rc0MFpci3oaN8oulrfUvh8rNhoaMX7xusg6eZuJkHXazv0FUHguEixsUgwTjJQqb3xj6pfOdKNMDbDCxMgd+S3nl540P5xfzcmZOcATg2ANh4U7+SDTjLkkeXmugX8JREAcHiUsZe2vHoWVOpUitc92907FwcZiVWHwV5WGfg26NZr214ZO4iuCXvY8Nj8sGvZFdm9WgaWBvURl1ecW3VzqxSmsusXbQw/RQq+Xm+ddRez24IvWJysru6VondsCyzy5K+opDqNM2heMF1XWHc6Yudtr8Ha5sI938H0QpR1lGel11ixotf0oeVjWUbjbLnXhp6Hi5l92i2SkCVyyr2mHc9AxFhrNud7uPHGDoczgSIKb77UtkjcFMoz92Alx60/yULmXTkk1WRKC7eKbVY+LxcvNFjWsVYUFCZ5F3pgrl2eU0y/2sfxOh8KT89oAAYBItdLftun8dLeuDw8vu29itzvf737r/B43cczqfsukbncMKft1YZfH65a+8NuSCrhFaoa26GzbUq/WtWZcDHjJmB6nIlpHkGNT8VsWoZT9Kx2GMp4nCumMMrkeIUKZiUrqSZ+Y0uquSE3MepSlkE0gjnF6KhY/HhBwgOHGEr27xRZggj+dOWWmlYeESn95UkaXd2WV1axVVtrTZbvFAmOCzW0/ubPZx9hN5srVTn5T0pk3XRFG8mTV+HfIj5gyFNPGhFkqrrih9npOwho27i4XDHugw/YXeu3zGjnrBuTelTp7G6Yo911Xy95gRDDO0QmUhCqYPMtAgTUS0tUWcmPdDSJdt9aBFlv4uPPFfSHJFEVYsWEBCNNpsm6j3ZJJxKBgu6rr1BwSS9T18F8uz9qRRnwrORdmoNXa5O1gQKyyofZ6Tw+Zdrg8bnwoQMTEJ6b8xVjyIs0g0IN9VG3Ud3wXFvrUTRY36es8LOpyHuKdiiNW20JQehg7HVjBAEllHKz82c45zRvG+cYsnW91JwBYM5z8iPdMjeLIqdQlFLn4m4d7b+TgqMsuxobQKrkmVOWZ7FFMJy33FDUIdeR6jGoG+tDXPmbLbC/kO+YHOFdGxH0w9FZ9LG4YpxQGSpN9BYyBYXwB4yIVNLU+l3pcVvaILNKUkANfABfQhwkxbJV9C58CkpTS5j3MUZW3MI/FvQa+eLuwWp+nBPHAxsPAApboce2N7h/rAzuldumLBV0eH1z268nd7pjX46ZVPa/7qOdVO3pdvqf3z/f1vpTHnb0u39Tz6sU9bpjQ7c4uXR+pVPLydQX1bYt2M0S9PywqLA6+C1BTUbxzRFpJy2mevVYcJ/UTSwPME0weqbU+4CHKcAdtw8bDvPjiTe+ojN5K5CUJ/kvUcjun1hRXaJvvJFjzQkQzMpJcoI6qWi5F5BQE1sqsgKiRxSxM4htSd/P8/crYEDA59Dc37x9CKu2zynyC11OqeNOp3s0YepoqLWPZc0fYz001eeS3rD1Mkse8VV0wwbJ8uGCnxJ65cSxF7jU7G1gAEuEbaoeQfFriVQgFxGbTiaqqf1ZTZUgABapNJYC8jMWO2Czug+waaeHJkFPVQe4DnuSNRNPj0o5BHtuS0874FZiAK6zEzeRnclxXfZ0cWPVYM/1urrcR88pqiwt2YnM9U7ZHQprKSYNfUuwNcr2uwWiEUlP+osQzFhCPKiDG62dFcIjGwZgc/D0po6SK01AU83YoEdbrrbwoRjwP/4nE2pIAdoIqkyXIKn6Rvv2/6lL9fT3K5v0Zflt1Gv7AgC6Wm+hyVTOzbGdoglDl74JPg1D2u07agpHGR9busR/Wb3nAl+i7/tWJMMxsae7C4MXzAzkDnpSU1Rk+Bgu4YeAUseMusncxaqLgVlW7qjYtheyaNaqaZVWzKpx3ruVVBQ3xaB4rzskp/V27Lk/1L3tgSvc7lvS4YXPPqz/v9fOvel/8Xe8Lv+9z4Ve9L9rd6+dAz/Iev3yn+20jysqVdnm0ZulLvy6qcXp+K3G7KJPChGYKss4vtD1/sjBCakcsG/ZSdnXVvJq/UGmpex8LPaY7Ex/EWAXcJVHCgmWGI8Cy99J+i/Lyr9tcEZW3yUAzvWRnY+H9F1grgwpzvPY/oVUIwViFG9fGULgp8elNdTfG9qL3QsK+/uggHWdh2p7GH+yVNaHkJISTeohYlxWr1iEgQIPM0hJIXV9zPVeuKKw61EXmIBrjRFKV3QPl0e4JGZEjCzD3EGnDT73Nml3h9LxWF+U3vaqg0Y2F9e4orF2uqMb9RdVxbx8sqvYbz2f/uqh6uaKad8X2i1s8rnxrYR2cVt5/d1HNe4tq8J4H/FMPFFX7tafAlbq6xdo1Qq/GNQUN+ZafFzQ5P7/5qUqKh772ssBkauVIgI6q71JFTEpdW8AoVNw5CentjT+6w0UdUrGvsUzlSyrPXC3TaSgzOrvnXOQXnH3B1WMkIBN0OF2EM5XJMPNDmcwoa+muEQvzpOWYTX+nSndltSVOwIIa4EzV7NZCFmDlMLkShVN/cGcAgIDlsmqXGWV4LephPuZIMk8Cl+UOKIt3GGhx4HEBKO96b/RUJ/vkEVjBNuu/3ILwqZ89z4/8rEMapn2Wmkv13hZ7AqA0NBvH7BrGEVtXdP9G4NJ62831N1n1fe4smS1RJHiCilNUPic+baaFWqVZfq5hZIXt5+c3Y+YBHJ27Pvpmt3tmd7/lw57Xbet1JYbMgd4Xf937ooO9L97f+1IMnI09f7Gsxy/xp97qdhfmD+9v0fmZGqUvVSh5BWfq6eLKzF1m9mUhu6Rsrm/1gbhkcNAYjcKyIqzNZjzK0jw+jANJzCljXGLVKReaDczQI+BMZWqCY+ZFnAbOLAeEsdRxKIzpsuIyD9ZOln0XqblTyrx7UCayUw2Op5rEqS6uvEi6Yk4hagSdKimW6eGy0+97+eIUUzI6rNA2igR4FCmW8HhjulfWWVHMiXltWdhXFzRkDAGRR4urPltcmYGtWPIKLm2d0hcbdH6+aefnWnZ+pnXnp/Fw23Z5qo2rwbTo/Gzzzs826fxc487lOXjC21q4Vgz7R6cuT+LwlnR5lPvVtesjZV0f1sFzjFP2jKIuj+V3eaJDlyc5FR+vVfoiN/SZ4srA0PWF9c/Nb5GpHvRb6SbqcGG3WYU13nF8WRCLekO5XRRpDArTdzbfcrcDzb3u/Xl173ZcLQw6RaCejHAD1phzZ40Fh4NLrMFzZBnzfSC7m8yu/FcBSqi7mx0qZbokucEVtvQEKyqNUS3MYcEaSSn9YHABmDZncSSALO/9YHD5/OtMpm2tx1ksbrTLXCQlpzG3Fm8P+aM3PEuXSP97eYnhIMlWrjc/E+h5c43ZJiKjU0sRoGuk/1P/ClQD5M902wP2W26owaZrq6/zKo+F3F0WngpYIp1CqWifFF5NSunJ4mX2s52yu2ILMEvMtPEOmjPzW7KPPVZcFchgRg4tu29a918t6nHjmp7Xbu115We9Ltvb+1KARj7Url6Xbe91Oa/jSa3reQ2QBPTM73HTu91vm9jtzpHdymEWMaHbOP1C5ZKXXyyp+HhxDsvmpsK6V3myFgz6aUjWKjRTnIkBZ2K3PVLNe0YbKIRjBAQhEGPVKF4e4my4oRZG4Y8b6qgiZmEsX56ULducCoXlL6hDEjQBQdwXWC8S3Msrmid1c30juL6islE6SMH+TKlxi7muRcApuwsGH52V5/ZDpbex6LZDgajR1Vpxcl4bBv+C/GY/tw6mhrix3Iibgg1ifaGYG+wBDxflMobg+HPFlThAn6ctJJ/zYFHu/W6SyE55qCgXL5g3gE0gBVYqN9TgqfR54KNZ52fZFVr5AVQJmOqXGh8Yt+l3Ja9xfswc7KArCxqpkcr5251Q2aqi3zCai1riozHstui1G3EASmKuu6dlxmCR7t1DfjwS0MTIqCQy9Wz3vVK8+61X4lVy5QO8J1wnC0R6lwDwwaOaOYUjSfaLlQJ89F0WVKVTeGV85NkVofd7HmHBWvn0wCHr92PXXU3tlLz4gz0jgQsggNcye6t9I+bFMT/4XDujCr2EC0A+Hnlxl4d7AR0wDLNl1Gr75QxBT++DMJWi1RZSkuxZ9sFP5ZoYGvCF4ZP4vNX79/vyyS6fA/mY3MDKZbZUFjlF60QzqoGVmNFgprJuryuoz7zkwJxOzNuuDVLItilDJrK6WgbHpNRdjQiTx3uLeptAcse80/JaYTkzTRt1Ll/W9REgY0b320GQFT2uB1A+6nXVp72uwKjZGQ+e84oQZ23Pa1b2uH5hjxsxdoCbN8ru7dP1N8VdHmNCYygx71kSt/oMPiewgmfltrPqUw8RV061vDF8o7BuptLMq8LExXuFtQ4Z5T3oYNk0J9aM5XaB1leEu86/OU8y8qwTo62rsNI6PKusvqnuBrbfbMpuB6aREU36mjPlKS1HEy/Gt6r8ziGG7aHoGMDuc0iVbeiQ6pUl0pjVOmRvfj21DqnPKNPDIX3YQ+wsMd0MizRgfXRh8ao6C+BSDD7UZ8eIkgvLZCD+OPVqiIVT2r6OKZbprzr3UmcLZHPCJMEYebDTDiyOFyVBH+W6mbS1xv1RmYq6E/8kIST8mqojTU/a899/Unil4dS/KPEEfMj0kPTS6DXWWCd+/7FrbcmMdTo7iw276jHHpA1mibCOsmWSOPY711SiRhGLvgRJNmYR3IkLQuS74AJ/7nI27x9W88Ly5yuW7zQUm+mkThgWxxz1Qr3d3mqk6DfDMUDMuF6bKHLcnlGraLzHlkQuNWGDDWiKeBfPM9IWjMBXPE2oSjnxPwfCx5ozcILcZumflS7twB54iTvq1xdY2pgFzKPoms50uqZQkh+Vj1UR5/G8EQpYADGsJfYivkLNwaZt6jwm7LGgFR7QyyWvYZJgexd0ebzUTe7uXR/u0/XBQWX3jygrN6bb3eO63T22292jut0DrPBir64P8U5Aig+ywV5e0PikvLZSX1ZhnjSqA2p4c/OZIoWNntE5dbLpvt/RIV5IXBVGhjldrvVWr8Rd6BEoMezPCqS5TvgWdDm8GY+1oRK1e5zx4LaGm7F0nij9HNu7XOttHuVZKLF6xlmNWopMp3zWf1IU1yzWFmNGuRCCeD+FX8az740IEjxQE7OL4S6wo/IiXhH/C5gIqHEZjxV99lLf/WzmjxZ9xkUGCRGPqkqZWzmd2xtv9mTTDj4iIlHe4B7KekmL/LK2SREIN70NYoHI+kJDVtU5F3uVo6Gq055LFDyoBVhF4gL+xRl+1diY0p/tvketiTxat/Sb3wEi+CN9XWOr1XuBiLvDrKAzz2zv5wrzvZeYhS7uelbHek8Y8QSMYBsGNfq6FyMWgfGxCQa8ACxY+cmLARHmunKGtMdWfGYAkb0GsUT4SDbLFJ/FqxAfldqXt3qFmk4LBu3+5oioGLhIK0bZEUIiM1wF5ZijSBUDgmJ9rHJkmeRariBLzyWhWjfx4ybG82ydF4m8YNdNWG/jBcRg/gEumC2Yjs/5gY+K2Wn4YgnXOedZDEXyF6q+75dNNJda3bSXBmqojhlqqEAEl3rn2pWeEPxqq4U7xRZSyPtw/otyFlQYfJDN3xTaPfoY1NHMsxhqnI9qXHKWFtsJow11S2FdzJ8rCho57W5eoN1t3t9RbKJYuxX11HPpgbAeWCTgKS4hC0yyIcrySAngBoWxq810ZuwpFiWtOS1Czww/3hH5C2uJz+LR8Ckc+KZv/z820hd6WR3HQ/nWdKcqVdanmCjkQJnXU298EIHOisskXyxIF9Ufza9QdFNSIRbg9AAE9g6Qh4/AsmdvYCmqBYRVx+3GLDVF2m57Xui9n/VZ5y3LFusWP5y/E0Bp8e5/8Aae3+tC4Hd6Vf4zZXuav2szh/fXn/zn0Wv/g8/yBnPfHG7YEm5tuBmUae0iZwphlO+x95HCnbgnCqk+XrwL+wIskA40GyzX9oTTFRs1hCsZPeCqclLv5Ffc6hoj+DU2D3vsZfTAO2bvYK8XrzHmey+BMdarhq4Ai92N/9JkhumuMbGnbrKg5Ji1Nr3BDi5b63n5Z4YdrBSJeZk74/GBGV7DMd8rdLOXGK6AaKc5sqtLUosfa1tETXwwIdFnzg6VXci3wZXFdh48ynwLonYCKBnSaR5vPeZodVuDhfwk8c6NzYqz9FwSWHKDRMvCQNIjilzsQB15MbKt3mieYzEm5RAOdmbu1lNdPmedeJviEomZM59Yh17ePj8U5lpm8U2VnCoRE3iVxE0vAqTInBIt+VKM4RAjsOhAYUAcsU/6ohLni+pWJGmk9LP3Bw3y2pORWD1G9VBzOs+tndotcz7OG7A7mKAAhBSUTm9oxNSeXZ4ZO2XeUz+BsUnnrBZvtrfPhOM8Z9h32t23ZNRk51DPyEiaTfGqlnlSUwWO73PRNVNobPaxBKpZM/KYLjPW4aXe7jhTrMNej+vtESL9NOdF5kkf8QFz5VwAXwFssZnf03Lri33254z4ljXs7NbWH2zqzh5ZEBEBa/LpMquRrf7m9zjk3EdVxLnIt3FiA6DgCB+pNPRrZoVpWg888LTLXQMH5XvuBWRVws85pRv9hH+KM3B+3qkuVuwdfhoAwSvif8KmaO/sqOxST7ne0GuDDpq2/Iy/FTgVJiDFxfBfvsvQpOFmRszYZyKvgui7VbBXPC/Uf4Jur7g84+888iqVyHrONMR11nIBo+YuZ84a67s0yL+CIKwR3BmecyoVi2rms0ZYNSDFwk8NYsTS8qYzs0idWtJFozyXDO6o0nfvt6EijlWNNYTVAACt2X2ICSODBVQSmxQHngvwtHl/KALe/91RqHMxcPEyfeyyGZvNp8P4OubInSAsIkm4LvjU+CMAXUVnB0XKKJ4oDSapBCzAN5yRFOxnZNvNCpS6rWPBLqYNMM8NqD3eiOaYTOLKvdlBRPXpwS8Qz6vpk04V33Wiv1c6Q+p/T3YxviJv9vtQ3UBS5/LqmEmiX5KcYCyNLQshSUOcxIaZF4gCMkdeNkWmwpZKfxyX1y5Qz8Wu61Qdb1ZAa28gNt++s/MwYAtEahJwSlUbGXWe4bFaf3hW2f6wQzlKxjisTA4ti5UXg7+sfHbd+9psA6BZTqy3O5t/jE1kNc0JUCQnEClyY6Gwc4AnPpTGkaPfKcSVf1UHA7DOCHN+Fh62BrcMXHht8EGwpsA7wozg9s3vgIYao79/deAB7oX1+/Tci/VU7B06GBGsavH7YzKozQdLSjVvvM5qxxi5xdm/Eom3BMnYaXjDzc72JNPmwbwd/PelPvtD2sXxS9YZNk7j6SaZqJQtcMCR83uTGxelpnoUHe8+ExZzPdg7XDM/kOsEPjClsVP4sXzQpHh77pV2Nadl6gJhVro1zoq2+BPswHjHih/piQsmvHKjHZzmlf+yiYIU2C/Y7HhP4t9U1BZg6ui0vhKT/b039CbNdVEOaNWExLPrlsgL67wgEE2VLghn0Itl3s3Xe2lIS+N8jV0X4hIgwsJPg3rJKtdNlRYSFsPGfcEp++ctAqAYRhOrmzXOAp/kBYFHBC4ScOS8ShtxQUvd6cKuw7sZ7aA7wsPX0ipSU6J6iHB8+JE9FgfB1tRCrYPx5Q6xyXCzrXqi4WaVnzpdyOSQ7HQmhIwceqiL7y9FdBbb+Wa5LPEarYVqF2Q/N2ajVls5890ttkhgkEUip8OKR3JnGR91yqeoJD+2O1smNRSDSEMjP5tv4aS8Nmfktzo3v/mFIfHR6OqChlcWNDK63AKjy+X1c50r1yO4HTJ1vR0KQCURviRd91NixV2oqTMQcZpbLwALTEu1p4Ry/txZihoYdUu1taw31bb8Jpr3LE6ToM9dG/UP50ROPGkbjg+JcOW/PZ0fqjmqvX+R5D68TgfIZtDk7NzlKt3iEmWZ1RpnIs1s46qgl8nJ7RPxrZoJQbeb6m7UmMewyLrra65nz7i04grujii+LKXl2XcpqJyaVcgTFdSyQNYQVsoq411lMXIJmxbKBPWOxr6H9+R+Zg7nssum7LO+ai9ckkwav9o0bd3nMs6tyh9i6/GYXFcn9/wIv0ny2Bw3R3KpO6I+rASnftX4IzU0SEY2MU7hgvFEqKpDtpJ6slOnpWQeGcmn/bn4zC17bTV7+0z/5PUvXnESmYpDTKEtx6DwWyWtU4UqSMTmLabHMmd1kGisqGmVXXpvi2HNXO9LYDmbjeN6Hv+cv443mOOyzbXhN4UU8JFaLthU+ESfHDjku9fuCZ2HE10XzVgUVhvQjFwdRNGwDAEgQC6FZnosDu5SoRuKjaf9lY2FsWP0VenvZWOzMrWklnvOEBE5GW1BItOXReA9vpnuW6nkSDzMhXimqILjqiomouoUdosuqbREhSFMAlbO1Y5oISxiJaRZUR6R5qty1LOwMdyTMq9m76SsRKSP0ZEnMt0gO50tD+ZiqZ4SnuCRFO+BVomteYJLFBbVYrg6Zw3m2J3NtzzYaQd7rGrqndDoIynAM/94cqtLFF0VMkEfqFeQHy65Rc8xzXNGyAXKrSpyIe9JnLiYP9qlxdElQWgFMvgvCy+2IC6LRJMZEchANCcIiw2ZLto9NKNwEAi9MmOYNXrGknNKXmuA+6z8luc4/ejZ+S14ziu8Hnu7Qt7H2y8SS3FMAIlcSuQ4oQnD40eZVgyRXZgSdnYRcKgANhrzoaqWjlg/MlPmG8TY3koCbIZuJrowIyg6RsIHB6x51sNlNzHq+Vpu7gNxegFb7HPcVhPzNVr19TfUCUSct5q/tllYpiID1c5wa+5vF4r0vBlq19NeLwO4/67/l14c/I00EhpM+UvTt60CXjaOOJX6Oy3BmLWBvG6Gb/8zt1r4xqyYXYHZe8d/FaDhPYCLDAsWNcjCMj86MZd93ki+0ym7V7nrxfXN2By+RiQ3PAHSAMXF283WUkYdGJrh2gC4lFh9/d2Nkv52vYl/YkIzcKyNazyfauRpFmgc5xoXzp/iAiCptDSyXkcGs8zE6nLIlIrEkUn9RzPGLf8J3oA3U2vDS34XSL3w+lrrZQRpJ2cqqDWGzVzF+E4ENzvpOkYhxFEhFWW1/MmdGZ49QWWGOAXnTJfyMXoRZYKZMTgalixr80m51tsezt9Z0auqWNtSNdMsZNuUTD3TUXpgQswkCHurlWCE2ampyaOoXnjkVzzkDgUegYwdzs+e+XxPa0rmv4GTuLZlXmLB/gIvnJt+SOGMcvyRjjOrW6pHMPpUPte2NCs3LH5yD7R7lxZgcXqeGYAXe9bvl4UWFL+jsLaqXVSh+1BRLk/uL6p+X1GNcl5xe6tX6N5QWO8a7zUVOw+m4vluLQqGfqauy9hlGgnxMhovgRMv8t2ltPrx2a1hWfVHh2XKDpN/EaWm0EfyvsGGyoCOmGWCkqwkq7VtiO73F27cXVvdFSBBmbobRaAhI8jApfU2fDcjnbBwtekfiHqmvJOWu99nxgtmi9jt8FVFKMMqG+1c+qxQVb0q/SSqB9yiDd4b+d9HgM37DYxmetoLrwWTAsA6atkijBfcovlRyxUniOuWxoiaAJY46Z7CS5ucCZ0DtOO/XMcbqwLb8FAvBCqZ/x94thiB97bexpj+whUUvVJ+icSbk35oJEZ7Q5uhiFpOjpP75GyetyhO+vdH2rgim9mAFG5I+5Xs8KQQKKl5CZ4bHjmFSuyiDJLM+BSS1zAtoZwFet0YrXMWKO9zmfUfz1b8yNkSljtrtAm2mmXh2vUet87O3S7QFxk9bU6QeT6UjDqIk1prske772651Zp6BhzA2we+m0z/W/1Jf2YH673EnmM/q0EZKGc6sss9Ufo50MOVmBSsG3QpNxetjxFBnT4GfQ8h0MtUu/ynRwycH1ZZl2wN7QrtE/Tkp+5QJ/pr42oKxvUXif6ig5l9ZJg0E3AUHv4V2UZNKMw5vHZRMbJ4/P206ZOZOQlZvBdM/F5JL/z8jAkzSxVJ3u2VpSTrzUo4jNdnicmajkLTj7Orex/osF0ek7cRmOKFmrlf6muFNpJq4Sbmjvqu7sTgCokLoufiwPE4ao1ZKMt3WgCYpcfunp1OZtfHBcFWwGD57zNjYiis32OopF5lLAk5K8ccrTz0uj0GgcqijXPcGus1glhZC7cbjqRKOWkmATTgEY/Togoav18M3mpWzPn9Nx7S28Jik4sOeDOyOJCMMnYE0C6Mx4zkX2A5MCRKV3GUiQE/FKcG+3yKmuJCr2CkSlH9Vdh1Q49cv8NqvbKmV6/suRUmVrNADS2aRadcCSxzqtb3+CgG9uDwov830C9Y1ilaNKmtLh0WBxmfbXVnVIqcdC5I2UdNRZGq3eADYkUZ3fa82Hs/NoioT57s8vlzziHgOf49wVrptB1bhtl8fU0TKgoUFtXez4SfDLi97UD+y+Ew/XcrMK06J6zNthAzh+faYldE+OGRtdsy6x43ydwvJcWSeGaShQu60fXHnBFyZ6EUWwRamS6KWDekIQ3vDwL1YzPfGzyatyUdd04I34Rkf0z8TzqnziQ2GDNJnOhb90XxrzjxAoWNanbwXs3HcdOPJ7iudzoRL5DxcIE1HGF38Cj2CQ5umWsMmAI6u6yRZjrxnTjqq7/5fWhrnP634nm2K7MZK1SsPgBeFGVS32WWY5nlZEks/vV7bY8XR//b3mEDoHz5vZkqoEzKGakY718iW8BK4Fumbsp0dbOojzlaWW4uF/MEx2f0Wju1kmdDRSAc9ecneNCIg7dh2vA4wVNLg1zMiAFKYd1eS8wtFKG8qjzUrSdC+awisZnaBERxqMicyKgfLfys0tCvuB+1xv2RG1NluEGVNmTsIPW5AkahasaJ3dRkHJv6AlOsyuRjR0//Q1dXr1hj2jO7lDYtueyyffFFH3akypFoPZnpFFXZh8dFkh3BTf78OwlQzJPy0hJA1qKMDSzKeE+rrb9xFhXGUHQW7G+KmOAH4UAFvQQf2BBXyp2d9BXP8J7GLCJ+WYJpix4c+rmj2a8YcNBLqTnN+SVnuj21wPHOIsH4aGzFdzb/WNwrdiO8w5hHXbZqSV7q+0Wdt4zPibumnBHL79dtLX7sUo3Gie26HztYiq8MMAk09mfFg/ARyrmMCY9G9TD4oBLGkmdUmzLY+pDOkGdsL7xZOicir+MbmYr1Jv755f5fOsuMdbGx7AFi0Fkcl48W7gSLRa4qS5NfxAlNYskDUlyq1AK48gqDD7ZwGT+u4fle+zh4wgYJRnBw5W98aLgAEAxcYdV3Td/+fywEfJZiz0+zplgUynBhg7CycAh4M28DX3jsvihU4o1zkt1JG+xPFlS+q63jAbHc2M5ZoYu227If4qR5yhOt/Mw8CQndC022HwxkVP9SH4AoEECxSbEUVsv/6ICLOgsWeTORioX6uw6LpKB7RA0EkXIPc7gZ60Sh8vRAmf7eLd3Oq48aTv0rA1fVKSzVGideBdcAG6+SOan2+KR//dCK+JHSY49J2SWugLNIWjY8YRFe47I1nNY6+upaYoV5g4/AI1/Hnm+xjNy1qoVn3Spr60Ko021Dk0cWWN0yfG6JNU6IEDIdVpA+4BC6gGAWZXNHD0oKGKHBp+6EVBeXCehGzgS1U2NlmOpFI6usZXmok4Vl83ix6Tfljvy25tg/uGLcLlaIynAtU1Nd9HQrQuTVs/IZgdeUo0kGXeOhGUZr5yLwZP97fJxrEDmTElJglvLBdg0lu1il1d78Dvuc1ahiEF7h2tJ/sUxrjvkDe/Krgw4+12OvkseqkVFzsEpaRCIHKIA4zCtjIxz9vWz+Wv4D+dVKyigpzrqt8sY3YqV6svRzVnLDqX8xFv7BpiTPeRgcnjAJG3p/CfONxcz0Y8/nu4AnDApGDFuPMZR0rPUr994vhgQTKfektZCCJ4lTho9X8EwN+MWfirnyX36aamH43qojvwUN8VPe8C5/5nz3xUbcyWU3e/v/Ybb3dtLM7ouCMKmCr5JhA/KwWVgXqUOaAWSliPqeN7CVMkpqlRb0sKBMOCmyrxkrm5cIsAwt4LLBjBeW7XpXcVu8w/IwPFpnowcu/jt5oqDottOcLKwH8GuY080MWnn0Yi4HvrfrAwUBUcC4X0wAGbPc/JD66uP9iqO9BlEUoRyrPjf3D0Dlndzg+q6M99qgg6IUwoYUcyVLmnlvJXDN+1m9v+mxFqdWETnYiZ9JusvZ5kBW+DaVh4gacqqia3IuvEbWKjiswMwzINp1WZaPFdn2xRJiffJftiwWtvP1LhMDruSQeSfzUvRLQJurbczyvMkMBWLM6MgV5aXWdsAsz5QvsFBuTojFYl8ACqJTsw225VYWEgsVBH95wAHt51b2XrDzhd5W08FS5E+9U9P9vjbb7mhm+pOcTRl3V0paqbTOxTkLlAXzPP27qeFIAKp6Xy5PbQTeY20+Fye5ttraG+tuUAMBq4sVxfLwiupvWe1W+vH7b5pMN4ovVgJPuO81xvxB9SBae0IQlooowaQ8z8ETPsVaen2ZVdBWG/Udr/z/1s48yMrqTOP8PTrqqDEpTWJSOsmQiVlUoo5i0LFCWBxRcQekQWmRBiSA7M1id9ObvWCQKMiqyE5LwIXCJQZkZJFlAIUIKGAEIQE1CCRazu99n3PO992GmsrMWPVV1+17v3u/7Zz3vMvzPo9q20Z1+vzn7KPYof34fc5xt7eTazB29RvCgDGO/uE78dpu+/VBrFvdG4EsSo3FYtXGmZVAjf1OpTFUdXCoHnOVE+Y24iKpoZnb2KnuQ36H2cgFcj6cvNrcLre+5x3C3XDJHF0NCixOVw60dgTexDowZlRpFpeN7onFpI0HXCnUgqBbGvbz+IQVKll4rOesT4umf6z815AXv+CETaxywgFFTxxIR+RT7EhPv3UW82KX660ZEuvJHcOs9114nN/kwrl73bzB2gz6gmPcRgIo3J/J6wIf1exNQVBtfqwZKZgSKo9IKm0YEUwPrk2eseE9l4tMLLdJFvGr7C3Cs8JScE4LJGDk/c3YXUH+Kz1T/Zs1dngM0Gu7zKaI0BsHh0EWbfNRbsc9zuzvxmUrAzoYl4cWeBF6sheh68X9kaoMKbFntkaF3rHNypANUdcmBSO51ECiHSqoOM4Ogb15/otSZK6oJIEyxM+UaX25XrJj+VYJeJKIVGy6BuOy0hyiYtmd5W5ZVrIzQ7aVdcdsFcss73gTjVWFfuCmQZy7GCAcq5Y9NydlIuF6iYzYjNHm/s0ykXLTFPB7JGhADBdLeFusw5f4pj0tHeBtR0JnOF3Au21i1HCd64HJ9WBWY8KuGWbIN5YBRj+OAMsjSz0WRC7Jr5YayYiFA78+yMrP3GaqDPSCKBNeIY+Rwj1+UNST2AtClTajDEmsnkAR0zkS17wYZtft5nd8ij3CF2bCWKP8iF2ME2PVG2bVEyO1nGTHEtZGsQzzUGKvzFhml7HnOjElKzynd9tjJtqJIeZaflmxV1Ndp8e/bb2bWRR2WBYOihuC5eLcOOIVA7cL2CI5WplaDm3f9bALy6K+AQ6NccGL4felScKhsSbcDZ1Dh6oPtL+BX3Ibd4Cbw/7SwOZOyln72QAD13B07KA/hQ+7PWVG1kQvS3fz7Ig0hTDEFHKq/LIIRrs9dVi918YIszAywkQqyLzIiVB5+Fah6WmT5TGwO5gS7Eui4yRqwVd4fkfAr7Hnky4W9BU3LhKqvfOR68ZvsmQS1rEykuYyIMbklFmMoNuT2JJnxGEb6mOu+NmjPAYV53kSjBsGfWhWNC5LI68OVc8c3WxKapyioS4T9PgfMpGWgyz4NFSaJp0Vt1h4KpDOKcit5M4hVLs9Q+FhUSamUxjK5YzaIJEezPPKZZNEgkIG1+lvkzchCxVrmQE9IepvQd2wNcpl/Li3NQFeNXgHg48pKpw+Q+pBX9D49xbHZTGX8CxERo33IbVADAS7KVWhdZIommcnNnyNQmINoeYNdz9whxiSlKeUJANzQK0GP4rGUbkzFwlxv8l6tV9qnriNbHK5bVYujztHKtchfaudnSJHOSBPspqIQkjc5jABWaI3lzJXAOtieDPUXZ0iXH9/pqfhhVeemgTthK7MMJwpcTY8jY1JJyX+c4XIxKbsVUgdOmwFgXbCKwQ0TYZ4tKuY1zwfV/J8wBCWLPX8dGRNFu9M0VotV+K1uiIqSbrA2x58IgxoEGOa/Ge8p2IP4ggGVcZ+zNVQF2+zkvO6D7K2pvcOG75k2XYLtfAVTONwjdUiv/quaII0nBcOg9NFdMc5jXs1Q9+OjOpFZW4XsSx4UHg6WER2HulKDgopzRucdoQxygKrIrRSg2KQTqmQILjhBT+JciZ3wGEjb0So+8uxBPB8SC5ERyNlGSLiflYsHk2T/LONoWQRmguMTkj0JbHImkqtEgZM2oD5cmymE5iREuS7ipuxMXpVwooUJVmDYjAuDroRzR13Rs17qlC0ttzB+0pb4FSzjBNMYVMYLtx/4lPsO4+Ge86tJpDp7rD9gcv+1uvZvzDC2pbtwSThuWCbWP0u9cZiOTiXFBtWVQ9FEtTf8kS4l7GWePXkufNzDVA54FxMloU56Z0WedRcWZmgLueUj/pGxYjzHTIn1Bz/nlcx8lyDqxhihb/sc25UvOTFP5WX8sXTE5KlfOxp5WNVvT4n7sYvfD1uguR9u2LYReOH/Mv4QUbAPn7AZZUPic7u3yr7tq4yKplfVD3QobpXp+r7bq3ueXt10V013e+pubdbTbceNV171d7Tu/bukto7+9Xe2b/2jn61d/StvZOtT+1dvWvveqD27uLae+6r6VJU05X9767p3rm6x03V97Wv6nVDVe+fV/W5qrLv5ZX9fxxJ4C+qGMLJcFbnOjKwkPK9Mg8IPH10xOAk9p88ILCgNJ6RE4q7U3mAWAmJ2rUe6uLMMmyUOMMlxFtkzDAq8HEYFUxhdXgTRi31bOk678bGxGxwqfiFWy3ZimWZ6O2ETO2v2LjscgYpzFiTN19xDCzIuNg9VOokN7zDsFbiaqqTCc92Em/et8Vz4XE1kt1U+yFLn4VFBgxfKSjHxU6txu3wfOTvE56N6cRMkIqN/GSJUfA7BNjE9qzATBg+xV0Uouxa56bm35+WbNOiahBJx7B6ruT3AUqnpdW5aTN7lIhXI9NtmDZmgyZltdiwTSpE3MR/M/2zaQVJ06QuGpSMldB1WKdvF0dTYprqvbeo1KLcoQXwjQdudscb1x2nAzeQkYGz+vALX2BcrNPKeM+M7bVT3X5caFxu3GxlGVIRJ0rBB416kVTKHQjmOF1+MsRZNS3vJEaaO0PQ1SWsY0SvjDuzfDRW4zsVQ1s6Xo5Z3bqy5Hqf0qYhVd2rY/X9Hat7dYhbO5dt1F+9YK7632I+Zf/2/o69rrKN797oeg/M6ptdJYYZfofbCGZ715p7u9d07VnTpVfklBpQe/vDTnk32ojs/qOqrmNdffvH6n85qb7tlIYbZjT8+9MN181pFKtG68WNrZsar3mu8ZqmuPEO7y9ovJYd5jb+fHZDG/af2XD91IYbnmj4xcT6tvX17avqbozcd50xSdigIuczxHhxttidqytLLo9UROoXOTOnMNFMJrSQAGhCMjHNoDfnxb7WYF/UDEF4njMx0n5RoxYzhTCN0IGAFweWiUkIQnCEZVkSwWur9wQZA1M7eMc+muq9ypInq1v1VRgXQqH3nax738f2QiwSHBjnZdKaL9VIOnJFUIzGyuBaT3RiiyZPuDSstriJj4j68NgJi9Qyi6UwqcD7N4tF0WCv1tY8L1PwCQKdodkkEqk9J5yCuMJEemRIsPtX6T5qWsr94SPmEvYFN16dMlc67J07ywngHBL5X9bfOESYdewjCQvxifD3Km/AZYeIeZPWn2Dvy3UOavOTjqqWd9WSRRRiEDjfYv/O2gAD72EwcHUeYiUlpsHf9pX7LGJvPKBs7nUuV2wNu3M/436KBtR0MKZ//OB82dP97Sos8cnObUbt9vjFghS8mx/GjiqLU0ywzXpqoilRd8/i6NOlkGF6dOimhvsvws0ce3aynoUR6MRMqDt0otcGRHUSkPbE2emuxi0d7vPc0Ui+Bi/koZzjToo27cmnuDbfrBh2YcXQ7/h2oWFzh32rYtg3/S+vv1sxlLn6vfGDW3rPl/ju8FNaFVLeYdSY4digu5zIDqNT4iSbQx/tPOrRmzEKFcabaRansb7dBN8a6tvxb3Vdx/F1N5bV3cQ+Y+s6janrNNY3XvDF4Y/eOujR2zBe+DL31nTDumHs2lYVt6nqc2Vlv59UDsBz4TzPlsTCSeK/nihsHvJn0tcJGRBd3dgjtijrEYsa2IICi1gnFR+lh50AAdeXmueCw8tYIozAscU/YC6/+Afnr3NSmLX7rDl7zd4QHL251zLBM10QsT4KIrb4/0D+pWG07aPA4/CatySscxTw/C1WMMJ6lb0WGhEzlvMlf31oSaD/lMaIWLnYwVgwXvhisHeX3jnpEPPZuoqMuMTJqAc9E1uK6ps3KzsQ0zO4tWI5yGc9hOMqCHRjwSjBNPLdeoqeBKlScUeV7Kj0/rrSsYmHJRW5Mfw/7WvAVo/aVkVqOOND+m6oy1iWhAfcsucmpVQVX3hNavOllh8xEMqPHIEiTlbsGoGxuEUsF9vf5NBbDdiOUSNyVkH9UouDDBWufQJU3/QxjFrJ7EhM/Uak75tuTUK1yIpl4tBOfYwDFuTSH7E5Wy2Cua6FmOcOpFY+rBcqOxCRL0sUKMVwqUn7R9dvbgpIz7MUw9NfO2mLynCZNLXSLrGHc57kdBM+OwhCPzwj9XwmdLVEF6JljPJyAfoYt9jlFNtKgh2MiGHrVEimMKdXlVO5dkY+a3EQd0dqefNPYx9Z5AbL/ItpOSDCYh94LyW92vyoYyAlXVpVBkRpzHBSzos1krFh64fhuUKYLCQO9sISbQ0HTGfSi+7sj6evVUo5F7xa59k52HXKYRX4WPgJiJ7eaA7LSkfiiW7KFIRcn+gV12matTFYFlFJlP3u/2pc8FakXLv1gMH7Vr5nYdj8LaE7cbaXoyY6qUJekR7jgmWxasKCYw/MOeq5Fe+qWnQcEzNihZ3WM5ssC0OI9MDcox2r/8hs4cY5vf4SNy6TMzlRJ3b+ukfm51v/yAjWtKArVGD7a1No2gy3VoAljcD/oFkR7FGE0mYtudOzxFtwmgLhdkgW2gR4NkyDXNQQR3xB85uE0DPr5nDPgE9V3Tp6YYKNizntwqgDG1O5K70nYLUiJoMaFq23NkL/q764k7a3fAdTpxeIObQCB8/LbE0qS/s5vBhwwG5GxWiljKDajhw3tFUkcuoVFjLNxFid8eCmug8JwdiIVaU6omKKmoDlWDHccc0MRuxVJNwuycjcOuGAGvB6zvqkaPrHLl9lvA29532Gr84EYB+Mr/qSOR9pfeB4MuoYaSrT8INWx62wZku1HQsL27Z8b9syqwdZoWfaEY7CJOSnrDznMhKXFHOlb4vh/AfB13vr4nDfbM0IXH/dN/ykZBu/zLziWFcM3O7iLRtkxz0ptsH4Mfu9bZXyR/bcMOZ9QZOMpKp0Nz7ytQ69Y+M1V3TH44dwRXf+yShpODEuQbh+5ku3qUcwENzYpHtrNamKvSKj6OJGgd34iyeLmRAC8DbvZhQLp9Qmxb/JRrgw4Ld/e+Q1m7CjXzHuCKXtH3ruBAFR+e+s9IPbwsTHmhABLXUp6zX7LCzCq1i8Lag1NbyRicQz6//XxuXPLkGw90hgh/pPF4LjnS37zXpNcy4/6aRgJjgqtgYrwx0vfTnQcw1xyZUhL1qHi/r0+8w/xouSBcckoNfL0oqfcz2MD+41j4Sn6DiXBaZJZKXox7MW5Fx/SqKeOyNy0IYlIqBdnsx1D+W3aE2Ck9/s38lnZ999Mnr+vznZJEWV1adiGji/86STbNmTuVY3l9QJ3Yyz8wWC8zPk65KY/I8IlFQwch0SQXVTw7QCK4nGmpyYS17ke1UMSDps5zXDzCeyFvBBO9TEKH4AXjNLf+YbLxQtXutLnNrkmPYiOunirbc8stTdj+MpXSrxm/CRUU/P/MRg7I4BYx8+LfbRb1Qv8+19lkeWFna7w5sVrGw8/WMGCYuTiGCYsTZzHE23YKvVoZldonGwCTnKarGcSTdnmRKKF9++s4uWCZvLUqwiiEFy5hxlt47e6df1qcPMB77LpeEV4vRx1di7bl5fZx9ulMq9fKWLY3w5tOygoD3cz1YOJuJusxnUZdAOq4uP36e6L3sKyqh7yNdFoyUhETZmeONqQwbz41aSd1pv/Ai+ztzu13SCfWRtdec5N7+fR7E7+h2pkfC+YYXmHxvw278OfuEL6SArYrBSoN9zreglC4+r+UgAPJHISDVM3oeyGWwCxTCdX/XQRLlbEVnhyxAfYRawNVPXfynpO27v0Jdsprf4++n+3/1TEFSUNKT6JrdE4UgiI0wJFqHaM7hjXg0E5bJknDdXy+VJbEVsgJgbxhn2WOw+nb0FS1hGQw01HmApu6xfyGiEhkADkjYlUEmu1jhXhEk2D3O9Hpp7gSpVOQ5hUrUmCz7n0NukdpowuLEY/Fw4oqcw85s8lNClFhtYUo0w6bRmrUOh7hi2WGic843U4RLaZ0MFUXS535ZkfXBSIgW3OSlrzTfpvkHJI/N+fd2WjRCuQW2yNzfsF7qBaLTUSRiJh1lzsPiieuRZ4HXy4BhJDGUcTz5iUJqiy7LPh/uY40Vvg4ccw2QYL6QBfw2FgXfJ+CbC5SkznphIAsKZwrf7qowBkZaq35+/RL4MQf5iVh70SkTKF/JFBoCK39gCFlgWQ8Y9c5jJj2lgCjF+Zmz4khdMe1Hqc4H20ZTDQqZw1ZgnfkpUQb2dp0oWkN9hgo15xSBezDFB8jATaggUfwrRATaLG6gOcm4jI7PHjE+6mhdwCBPGIeR5SaOWN290ETi/Gx/cO+3I7M2hd0FAZG4X+3gG3STisG745tx5OUossewgxwQje98zn3IsdX6xMRF0V7s49bf0RtifB4GB4Bp5ZJrkG/9oWQieL5fM2m+8JY5bERueyriiiZuwOsxHng77s4N0GutWBYJOHgcPXfyQIn9pdH4GBskG59UXA9aT67LCUM3KIDHGOMH682Q5vRZ/J93cOx+ZF4TpemGHQeBwjZZtD67RjkNmaFa8a6colC2DmCcqIBO3CcdMRIdSwAxsNwb0NmRUB6MF2Zu8O5GJMbCwOzzUq4f8wTgfi9ZqOrEa44qzGwsvq7HDw4x8hO/ql03DoSI8dX6EQ9/uMsPGHTvn6C2NAbvN2OXcbvU2EwMpRZiWtYc4RkMOJyOslVVh31b+IjVn+6x+6/su5ePJEetqJS5QRHCpN0MptaHk2UU93nT+lFXBOhggZe0/d19v+/inoTnI8XK+eSalb3Dy5VwYzN9V1pkJnCEOCIu2YLsSG2VoKnBgejO48SCGu85clbexMUQ04UVDyzpT6e4kRgFnk91M66/pBMOLQcYEZjYyoJmWbAxrNd12d+SoOdLunwuZJreC++xsuMexGgJEMHb5HY1U1lJeawhyFN6xhdrHiRpteFg9Z37CgB7sxouJx9PXGm6NfJMOyZdhTqr2h43DCBre9zGLkrgJJjX9yB7MqBBiUgGWnWLlZ0bxy8wWLp8f51r6+5vz/suU7Xn03Emhe1nScFswMQxa6cPiMZnUZ5Wpglh1drotfgwthg1uyHWjdjN4mFHqJOBOij5R1AfWHFC621HUh/gW52aY0tcN7ItFZnL1W3S8yB0uBrAFjGV7jOxi4kF2xp3nWYg4jZNXwx3XpciIHSRTXWJAuBPOsHmMf3nBbWxwdurJ6zKToceBVeIZDXS/Ev9CvOJ4IhhEEeIpLPI06AlxNfDI+CksyyIvNrNULHJKpqc3Gr6OXxBC6v5n/sIpce04ZVw4l9Aij98Xw7bcE1a2N/e6pvTuwKIg5qdnNwep2inr7WykGcKxWfdEWWodHI5u7uia4VaIGbYzIT4xFkJS8pFMgER/+VeNubF/1KLcAM91joVcIPCy2HfcGfFqi/19Xdp3TFGf1aGJ0dOlG0TCYk3DHvoK/+7T28DsEdz1lv7FghCIfa8oYP8FHjGIhxdolRAVhX2IPnqmOHxtiMM98abqz/f96/aD3Td6oO52pGijAP7/Gn5zgwkDFRuDnDKy3ju7Vf45NiVwrzjho0KbxOQk/KX0jJVESJ6zkPjYHdl0Wznr90tfHYOOkW3n8FORUSvg5ygcAqvtvC3KBG9SJlibvCQ+EtgXv9J45LiKSEOVqI9SckftpnbtfvmpoO43alVglvJEUkj3ePuoseQFhcYl8h8vCB3hgY3pAhd+jTRUi7MsshMdqJs5NHkGNZXl4ZdjojRxIKjWHpVkC/qbAxxBkiyBVvXlIJ7rZTUv/6Xc/0tBn9t+LVBkiZrD82iiMc+Io5REi8isFfplJ2R43bmfzS011rvigKJmwKjrTZnaHzoCW3kuUfaEmNcnV4fKD3jQnqDdH2WtD6jZmuUBe4R9xz/FbWEleDxOYeGeMBaGlZ9nMSzmW9ku9U/wWl2g3bxlTBhoJnI7T6Wx8gnMLVxyi5Sgfe+wmZV1+yw7u2KngXlFnjAv8sjNcR45DJgSt5KXr/EoS+Ba7CjeKYPYHMvS3VyqcBMCXyUo+mUhIt3FxVu0OfMTLtsI0waaKITxMPYwmImrji4jUrD4wrkOHUwxRTjXmLOYnEt2NEM9nmobVNhhmKs72FYA3FQ//ryCDv20p0CfqXgRMrjPZIxQ2VEKChwRVTkvRyPUFJG4iUxIZjTwcscxF82o2FtSHUokQ04L0tIJGZ1eKED+g7CGmyplBIT099YBrMamUD8ys7jaq/WheGTQxD42Zy4IJZ7FgRU8ZJ2bspixf1MEy6UC0Ny89HJBvaZZPTuVsQvgzhHrXFovaEwkM2621eQV1wopWmoy7GKO5+mMnOBRbptwRoBWN+QaRBpPtWdOna6g0z1+MWz1fuba4gmMasiEqJqpUA1/IsclVIh8i7KcjqIs5NxIUXwInF9zQh95xGaSgt1x5SnlpJj8hG/4FPjsiluJDd/YY9vU9SHAkVAHzsiIFaG3i53lvtm6ZTzq5ulbAn7kLkWOIj+8zFeaZOYk6tQiEbJIFUQ04tI6wKzMdiEh+UJSsSYywsHBGOHLWArHw7xfLbXzwJh19hYJLMXVQ82ycHlcpPAU0gNVO6/ku7ng0Kg+ylohWAw9AlpnXKoPLuc+Ssw4cuVmgn6CS6ShcBLBTw68X4Bne6IwEZsVICP3SlanTOWh/JvxdUHqtwDlcdKWJW6HNsOPz4hF8Sz5Eq3P/ERkG7lC1AQQ2EZyVaTA5BL4E3NkUXlfw1yPWIc+qUgkSspXHSu43BEuiZJyfr5U/LVT1YkzQHOwGuH+pKaHSIvzRJbSbtYtES2I1GCCNsu4SH4eu8b+wbG2ZzhH1FkOhDk7glwEftGLc8pHnVVeemb56H/MeKRyjHMOWbB+NN9OCy8qwlZAwN5sT+eaGqe6cuVpp/hWeYbWScSmZWU5btOMtur0sc14qiJVVcLaShbOG/3DUMxTKWuo2DgJRD9B0yriqpzWxxwfec023Zw+xponPdazZPDcz4h3iJgmuoiYeCAJRJjmqgrxgvgOj0E9pTg+npl6X4GI25Tt8nCTZHjeezCA+LCd/w1NJxL30DwG9wAAAABJRU5ErkJggg==";
const B1_WAVE="M86.00,108.00 86.08,108.00 86.17,108.00 86.25,108.00 86.34,108.00 86.42,108.00 86.51,108.00 86.59,108.00 86.67,108.00 86.76,108.00 86.84,108.00 86.93,108.00 87.01,108.00 87.09,108.00 87.18,108.00 87.26,108.00 87.35,108.00 87.43,108.00 87.52,108.00 87.60,108.00 87.68,108.00 87.77,108.00 87.85,108.00 87.94,108.00 88.02,108.00 88.11,108.00 88.19,108.00 88.27,108.00 88.36,108.00 88.44,108.00 88.53,108.00 88.61,108.00 88.69,108.00 88.78,108.00 88.86,108.00 88.95,108.00 89.03,108.00 89.12,108.00 89.20,108.00 89.28,108.00 89.37,108.00 89.45,108.00 89.54,108.00 89.62,108.00 89.71,108.00 89.79,108.00 89.87,108.00 89.96,108.00 90.04,108.00 90.13,108.00 90.21,108.00 90.30,108.00 90.38,108.00 90.46,108.00 90.55,108.00 90.63,108.00 90.72,108.00 90.80,108.00 90.88,108.00 90.97,108.00 91.05,108.00 91.14,108.00 91.22,108.00 91.31,108.00 91.39,108.00 91.47,108.00 91.56,108.00 91.64,108.00 91.73,108.00 91.81,108.00 91.90,108.00 91.98,108.00 92.06,108.01 92.15,108.01 92.23,108.00 92.32,108.01 92.40,108.01 92.48,108.01 92.57,108.00 92.65,108.00 92.74,108.01 92.82,108.01 92.91,108.00 92.99,108.00 93.07,108.01 93.16,108.01 93.24,108.00 93.33,108.01 93.41,108.01 93.50,108.00 93.58,108.01 93.66,108.01 93.75,108.00 93.83,108.01 93.92,108.00 94.00,108.00 94.08,108.01 94.17,108.01 94.25,108.01 94.34,108.01 94.42,108.01 94.51,108.00 94.59,108.00 94.67,108.00 94.76,108.00 94.84,108.00 94.93,108.00 95.01,108.00 95.10,108.00 95.18,108.00 95.26,108.01 95.35,108.01 95.43,108.01 95.52,108.01 95.60,108.01 95.69,108.01 95.77,108.01 95.85,108.01 95.94,108.02 96.02,108.02 96.11,108.02 96.19,108.02 96.27,108.02 96.36,108.02 96.44,108.02 96.53,108.02 96.61,108.02 96.70,108.02 96.78,108.02 96.86,108.02 96.95,108.02 97.03,108.02 97.12,108.02 97.20,108.02 97.29,108.02 97.37,108.02 97.45,108.02 97.54,108.02 97.62,108.02 97.71,108.02 97.79,108.02 97.87,108.02 97.96,108.02 98.04,108.02 98.13,108.01 98.21,108.02 98.30,108.02 98.38,108.02 98.46,108.02 98.55,108.02 98.63,108.02 98.72,108.02 98.80,108.02 98.89,108.02 98.97,108.02 99.05,108.02 99.14,108.02 99.22,108.02 99.31,108.01 99.39,108.01 99.47,108.02 99.56,108.01 99.64,108.01 99.73,108.02 99.81,108.01 99.90,108.01 99.98,108.01 100.06,108.01 100.15,108.02 100.23,108.02 100.32,108.02 100.40,108.02 100.49,108.02 100.57,108.02 100.65,108.02 100.74,108.02 100.82,108.02 100.91,108.02 100.99,108.02 101.07,108.01 101.16,108.02 101.24,108.02 101.33,108.02 101.41,108.02 101.50,108.02 101.58,108.03 101.66,108.02 101.75,108.02 101.83,108.02 101.92,108.02 102.00,108.02 102.09,108.02 102.17,108.02 102.25,108.02 102.34,108.02 102.42,108.02 102.51,108.01 102.59,108.02 102.68,108.02 102.76,108.01 102.84,108.02 102.93,108.02 103.01,108.02 103.10,108.01 103.18,108.01 103.26,108.03 103.35,108.02 103.43,108.01 103.52,108.02 103.60,108.02 103.69,108.02 103.77,108.03 103.85,108.02 103.94,108.02 104.02,108.03 104.11,108.03 104.19,108.03 104.28,108.02 104.36,108.01 104.44,108.03 104.53,108.02 104.61,108.02 104.70,108.02 104.78,108.02 104.86,108.03 104.95,108.03 105.03,108.03 105.12,108.03 105.20,108.03 105.29,108.02 105.37,108.03 105.45,108.04 105.54,108.03 105.62,108.03 105.71,108.02 105.79,108.03 105.88,108.03 105.96,108.03 106.04,108.02 106.13,108.02 106.21,108.03 106.30,108.03 106.38,108.04 106.46,108.03 106.55,108.02 106.63,108.04 106.72,108.03 106.80,108.04 106.89,108.03 106.97,108.03 107.05,108.03 107.14,108.02 107.22,108.02 107.31,108.01 107.39,108.02 107.48,108.02 107.56,108.01 107.64,108.02 107.73,108.02 107.81,108.01 107.90,108.01 107.98,108.02 108.07,108.01 108.15,108.03 108.23,108.04 108.32,108.02 108.40,108.03 108.49,108.03 108.57,108.02 108.65,108.02 108.74,108.02 108.82,108.01 108.91,108.00 108.99,108.00 109.08,107.99 109.16,108.02 109.24,108.03 109.33,108.02 109.41,108.04 109.50,108.02 109.58,108.03 109.67,108.02 109.75,108.00 109.83,108.01 109.92,108.02 110.00,108.03 110.09,108.00 110.17,108.00 110.25,108.01 110.34,108.02 110.42,108.01 110.51,108.01 110.59,108.00 110.68,108.00 110.76,108.02 110.84,108.02 110.93,108.01 111.01,108.03 111.10,108.02 111.18,107.99 111.27,107.99 111.35,107.97 111.43,108.00 111.52,107.99 111.60,107.97 111.69,107.96 111.77,108.00 111.85,108.00 111.94,108.03 112.02,107.98 112.11,107.98 112.19,108.01 112.28,107.98 112.36,108.01 112.44,107.97 112.53,108.00 112.61,107.99 112.70,107.95 112.78,107.99 112.87,107.94 112.95,107.95 113.03,107.96 113.12,107.93 113.20,107.97 113.29,107.97 113.37,107.94 113.45,107.95 113.54,107.98 113.62,107.93 113.71,108.00 113.79,108.02 113.88,107.98 113.96,108.00 114.04,107.99 114.13,107.98 114.21,107.97 114.30,107.97 114.38,107.95 114.47,107.93 114.55,107.91 114.63,107.91 114.72,107.97 114.80,107.99 114.89,107.97 114.97,108.02 115.06,107.98 115.14,108.02 115.22,107.96 115.31,107.92 115.39,107.96 115.48,107.97 115.56,108.00 115.64,107.92 115.73,107.93 115.81,107.97 115.90,107.99 115.98,107.94 116.07,107.97 116.15,107.93 116.23,107.92 116.32,107.98 116.40,107.98 116.49,107.95 116.57,107.99 116.66,108.00 116.74,107.93 116.82,107.96 116.91,108.00 116.99,107.94 117.08,107.99 117.16,108.00 117.24,108.00 117.33,107.99 117.41,107.90 117.50,108.02 117.58,107.98 117.67,107.86 117.75,108.00 117.83,107.92 117.92,107.95 118.00,107.99 118.09,107.77 118.17,108.12 118.26,107.91 118.34,107.87 118.42,108.09 118.51,107.99 118.59,108.02 118.68,108.00 118.76,108.01 118.84,107.86 118.93,107.89 119.01,108.06 119.10,107.75 119.18,108.33 119.27,107.44 119.35,108.34 119.43,107.90 119.52,107.50 119.60,108.32 119.69,107.63 119.77,108.38 119.86,107.39 119.94,108.25 120.02,107.68 120.11,108.06 120.19,107.83 120.28,107.94 120.36,107.90 120.45,107.99 120.53,108.28 120.61,107.76 120.70,108.25 120.78,107.38 120.87,108.00 120.95,107.78 121.03,107.88 121.12,107.98 121.20,107.73 121.29,108.49 121.37,107.29 121.46,108.25 121.54,107.80 121.62,107.92 121.71,107.93 121.79,107.57 121.88,108.59 121.96,107.22 122.05,108.06 122.13,107.78 122.21,107.79 122.30,107.94 122.38,108.07 122.47,107.95 122.55,107.82 122.63,107.70 122.72,108.25 122.80,107.78 122.89,107.93 122.97,107.94 123.06,108.01 123.14,107.68 123.22,108.11 123.31,107.52 123.39,108.37 123.48,107.92 123.56,108.00 123.65,107.91 123.73,107.62 123.81,108.54 123.90,106.85 123.98,108.81 124.07,107.29 124.15,108.11 124.23,107.36 124.32,108.11 124.40,108.02 124.49,107.43 124.57,108.09 124.66,108.11 124.74,107.64 124.82,108.15 124.91,107.89 124.99,107.76 125.08,107.99 125.16,107.55 125.25,108.45 125.33,106.96 125.41,108.08 125.50,107.92 125.58,107.35 125.67,107.97 125.75,108.41 125.83,107.97 125.92,107.02 126.00,108.55 126.09,107.62 126.17,107.78 126.26,107.85 126.34,107.80 126.42,108.07 126.51,107.49 126.59,107.66 126.68,107.65 126.76,107.29 126.85,107.41 126.93,108.57 127.01,107.49 127.10,107.85 127.18,108.64 127.27,106.61 127.35,108.51 127.44,106.50 127.52,107.82 127.60,108.15 127.69,107.07 127.77,107.67 127.86,107.16 127.94,107.69 128.02,106.61 128.11,108.64 128.19,107.09 128.28,108.16 128.36,107.90 128.45,106.90 128.53,108.54 128.61,107.52 128.70,107.16 128.78,108.39 128.87,107.10 128.95,107.70 129.04,107.82 129.12,107.08 129.20,107.52 129.29,107.39 129.37,108.37 129.46,106.64 129.54,107.99 129.62,107.91 129.71,107.78 129.79,107.42 129.88,107.23 129.96,107.12 130.05,106.84 130.13,108.33 130.21,106.71 130.30,107.56 130.38,106.80 130.47,107.55 130.55,106.33 130.64,108.26 130.72,107.05 130.80,107.85 130.89,107.84 130.97,106.66 131.06,108.32 131.14,107.49 131.22,106.99 131.31,108.25 131.39,106.89 131.48,107.58 131.56,107.66 131.65,106.90 131.73,107.19 131.81,107.21 131.90,108.05 131.98,106.73 132.07,107.13 132.15,109.54 132.24,106.25 132.32,108.68 132.40,107.55 132.49,106.30 132.57,109.00 132.66,105.46 132.74,108.49 132.82,108.17 132.91,107.77 132.99,106.86 133.08,107.83 133.16,107.49 133.25,107.52 133.33,108.49 133.41,106.51 133.50,107.52 133.58,107.08 133.67,106.97 133.75,108.12 133.84,106.30 133.92,107.51 134.00,107.32 134.09,106.80 134.17,107.75 134.26,106.64 134.34,107.03 134.43,107.74 134.51,106.98 134.59,107.96 134.68,106.73 134.76,107.40 134.85,107.11 134.93,106.66 135.01,107.55 135.10,107.36 135.18,106.86 135.27,107.44 135.35,107.33 135.44,106.92 135.52,107.28 135.60,107.31 135.69,107.48 135.77,107.07 135.86,107.80 135.94,106.77 136.03,108.31 136.11,105.86 136.19,108.62 136.28,107.07 136.36,107.60 136.45,107.76 136.53,107.58 136.61,108.09 136.70,106.11 136.78,108.48 136.87,107.20 136.95,107.74 137.04,107.24 137.12,108.42 137.20,106.43 137.29,109.26 137.37,107.09 137.46,106.96 137.54,108.33 137.63,106.70 137.71,107.89 137.79,107.05 137.88,108.87 137.96,106.06 138.05,108.65 138.13,108.38 138.21,107.36 138.30,109.35 138.38,107.12 138.47,108.67 138.55,107.68 138.64,106.47 138.72,108.46 138.80,107.30 138.89,107.74 138.97,107.79 139.06,107.52 139.14,107.32 139.23,108.85 139.31,107.37 139.39,107.45 139.48,108.28 139.56,107.31 139.65,108.72 139.73,107.68 139.82,108.21 139.90,107.52 139.98,108.48 140.07,107.43 140.15,107.81 140.24,107.87 140.32,107.56 140.40,107.44 140.49,108.25 140.57,107.72 140.66,108.20 140.74,108.24 140.83,107.65 140.91,108.69 140.99,107.03 141.08,107.81 141.16,107.90 141.25,107.70 141.33,108.80 141.42,107.80 141.50,107.68 141.58,108.78 141.67,106.58 141.75,108.86 141.84,107.10 141.92,107.17 142.00,108.85 142.09,107.56 142.17,107.64 142.26,108.31 142.34,107.27 142.43,108.72 142.51,107.93 142.59,108.21 142.68,108.42 142.76,108.27 142.85,107.95 142.93,107.36 143.02,107.84 143.10,107.20 143.18,107.94 143.27,107.08 143.35,108.80 143.44,106.26 143.52,109.54 143.60,106.47 143.69,108.82 143.77,108.14 143.86,107.45 143.94,109.55 144.03,107.76 144.11,108.12 144.19,107.97 144.28,108.48 144.36,107.70 144.45,108.71 144.53,107.81 144.62,108.44 144.70,107.82 144.78,107.92 144.87,108.33 144.95,108.27 145.04,108.28 145.12,108.66 145.20,107.55 145.29,108.00 145.37,107.99 145.46,108.35 145.54,108.03 145.63,108.76 145.71,108.32 145.79,108.45 145.88,108.36 145.96,108.90 146.05,107.35 146.13,109.20 146.22,107.60 146.30,108.23 146.38,108.38 146.47,107.31 146.55,108.84 146.64,107.27 146.72,108.49 146.81,108.02 146.89,108.19 146.97,107.35 147.06,108.94 147.14,108.63 147.23,107.82 147.31,108.02 147.39,107.69 147.48,107.74 147.56,108.08 147.65,107.53 147.73,107.36 147.82,107.56 147.90,108.33 147.98,107.61 148.07,108.58 148.15,106.80 148.24,108.74 148.32,107.76 148.41,107.66 148.49,108.61 148.57,106.96 148.66,109.05 148.74,106.87 148.83,107.69 148.91,107.86 148.99,106.76 149.08,108.04 149.16,107.04 149.25,107.23 149.33,107.89 149.42,107.15 149.50,107.16 149.58,107.66 149.67,107.32 149.75,107.46 149.84,107.46 149.92,107.84 150.01,108.00 150.09,107.69 150.17,107.40 150.26,107.30 150.34,106.94 150.43,107.57 150.51,108.28 150.59,106.71 150.68,108.05 150.76,106.63 150.85,108.39 150.93,106.52 151.02,107.52 151.10,106.66 151.18,106.70 151.27,108.36 151.35,106.51 151.44,107.38 151.52,107.28 151.61,107.14 151.69,106.83 151.77,107.86 151.86,106.64 151.94,108.24 152.03,106.44 152.11,107.40 152.20,107.80 152.28,107.28 152.36,106.52 152.45,108.01 152.53,106.47 152.62,108.14 152.70,107.16 152.78,108.26 152.87,107.34 152.95,107.48 153.04,107.82 153.12,106.58 153.21,107.86 153.29,106.52 153.37,107.63 153.46,106.41 153.54,107.97 153.63,107.31 153.71,106.89 153.80,106.20 153.88,108.58 153.96,105.70 154.05,107.42 154.13,106.36 154.22,107.55 154.30,106.39 154.38,106.85 154.47,106.90 154.55,106.01 154.64,107.01 154.72,106.38 154.81,107.55 154.89,106.26 154.97,107.93 155.06,106.80 155.14,107.20 155.23,106.38 155.31,106.49 155.40,107.08 155.48,106.89 155.56,107.57 155.65,107.48 155.73,106.42 155.82,108.22 155.90,107.10 155.98,107.53 156.07,107.33 156.15,106.86 156.24,108.41 156.32,107.13 156.41,107.61 156.49,106.77 156.57,108.43 156.66,107.47 156.74,108.13 156.83,107.56 156.91,107.26 157.00,108.28 157.08,107.78 157.16,106.98 157.25,107.91 157.33,106.26 157.42,108.63 157.50,106.38 157.58,107.54 157.67,106.68 157.75,106.31 157.84,107.34 157.92,106.42 158.01,106.50 158.09,106.69 158.17,107.07 158.26,106.85 158.34,106.95 158.43,106.55 158.51,106.15 158.60,106.93 158.68,106.59 158.76,106.32 158.85,107.00 158.93,107.16 159.02,106.93 159.10,106.32 159.19,106.37 159.27,106.41 159.35,106.58 159.44,106.71 159.52,107.25 159.61,106.49 159.69,106.86 159.77,106.52 159.86,106.79 159.94,106.54 160.03,106.85 160.11,107.11 160.20,106.79 160.28,107.26 160.36,106.96 160.45,106.54 160.53,106.95 160.62,106.65 160.70,106.73 160.79,106.55 160.87,107.22 160.95,107.05 161.04,106.78 161.12,107.03 161.21,106.70 161.29,106.42 161.37,106.64 161.46,106.91 161.54,106.48 161.63,106.93 161.71,107.60 161.80,106.78 161.88,106.23 161.96,106.61 162.05,106.62 162.13,106.33 162.22,107.06 162.30,107.27 162.39,106.98 162.47,106.55 162.55,106.43 162.64,106.24 162.72,105.65 162.81,106.08 162.89,106.28 162.97,106.36 163.06,106.19 163.14,106.57 163.23,106.22 163.31,105.46 163.40,105.87 163.48,106.60 163.56,106.36 163.65,106.61 163.73,107.24 163.82,107.26 163.90,107.31 163.99,107.69 164.07,107.55 164.15,106.55 164.24,104.67 164.32,103.83 164.41,102.89 164.49,101.55 164.58,101.27 164.66,100.94 164.74,100.12 164.83,99.12 164.91,98.55 165.00,97.89 165.08,96.93 165.16,97.30 165.25,98.19 165.33,98.45 165.42,99.34 165.50,100.33 165.59,100.88 165.67,101.52 165.75,102.50 165.84,103.44 165.92,104.77 166.01,106.07 166.09,107.31 166.18,108.63 166.26,109.29 166.34,109.77 166.43,110.39 166.51,110.92 166.60,111.06 166.68,111.62 166.76,112.23 166.85,112.24 166.93,112.14 167.02,111.90 167.10,111.39 167.19,111.26 167.27,110.75 167.35,110.51 167.44,110.24 167.52,110.15 167.61,110.11 167.69,109.42 167.78,108.91 167.86,108.65 167.94,108.81 168.03,108.52 168.11,108.21 168.20,108.39 168.28,108.76 168.36,108.50 168.45,108.44 168.53,108.60 168.62,108.21 168.70,108.34 168.79,108.86 168.87,108.77 168.95,108.38 169.04,108.91 169.12,109.07 169.21,108.39 169.29,107.77 169.38,107.76 169.46,107.52 169.54,107.02 169.63,107.01 169.71,106.88 169.80,106.69 169.88,106.60 169.96,106.23 170.05,105.84 170.13,105.98 170.22,106.05 170.30,106.07 170.39,106.36 170.47,106.64 170.55,106.77 170.64,106.98 170.72,107.44 170.81,107.25 170.89,107.06 170.98,107.90 171.06,108.55 171.14,108.31 171.23,107.33 171.31,104.22 171.40,100.18 171.48,96.68 171.57,93.62 171.65,90.80 171.73,89.29 171.82,89.25 171.90,89.26 171.99,88.72 172.07,88.58 172.15,88.83 172.24,88.88 172.32,90.09 172.41,92.63 172.49,96.06 172.58,99.77 172.66,103.62 172.74,106.86 172.83,108.81 172.91,110.26 173.00,111.49 173.08,112.43 173.17,113.23 173.25,114.57 173.33,115.77 173.42,116.46 173.50,116.36 173.59,115.09 173.67,113.36 173.75,112.11 173.84,110.74 173.92,109.65 174.01,109.75 174.09,110.52 174.18,110.76 174.26,110.74 174.34,110.65 174.43,109.84 174.51,109.13 174.60,109.44 174.68,109.57 174.77,109.82 174.85,111.33 174.93,112.35 175.02,111.75 175.10,111.03 175.19,110.46 175.27,108.93 175.35,107.86 175.44,107.56 175.52,107.25 175.61,107.44 175.69,108.67 175.78,109.04 175.86,108.00 175.94,107.16 176.03,107.51 176.11,107.36 176.20,106.50 176.28,106.92 176.37,108.91 176.45,109.95 176.53,109.78 176.62,109.71 176.70,109.25 176.79,107.89 176.87,106.87 176.96,107.37 177.04,107.44 177.12,106.84 177.21,107.81 177.29,109.32 177.38,108.24 177.46,106.19 177.54,106.18 177.63,106.87 177.71,106.11 177.80,106.03 177.88,107.87 177.97,109.28 178.05,109.14 178.13,109.00 178.22,108.42 178.30,107.60 178.39,108.03 178.47,108.71 178.56,106.72 178.64,98.30 178.72,89.05 178.81,84.14 178.89,80.54 178.98,76.76 179.06,77.05 179.14,82.50 179.23,89.09 179.31,93.59 179.40,96.58 179.48,99.07 179.57,101.19 179.65,104.08 179.73,109.03 179.82,113.43 179.90,116.93 179.99,121.42 180.07,123.57 180.16,120.84 180.24,116.41 180.32,112.83 180.41,109.08 180.49,105.82 180.58,105.44 180.66,106.37 180.74,105.87 180.83,105.43 180.91,105.87 181.00,104.68 181.08,102.16 181.17,102.76 181.25,106.33 181.33,109.24 181.42,111.86 181.50,115.45 181.59,117.58 181.67,116.76 181.76,114.72 181.84,113.16 181.92,111.51 182.01,110.35 182.09,109.97 182.18,110.05 182.26,109.71 182.34,108.37 182.43,106.53 182.51,104.29 182.60,102.61 182.68,102.63 182.77,103.04 182.85,104.08 182.93,107.05 183.02,110.31 183.10,111.51 183.19,110.86 183.27,109.95 183.36,110.19 183.44,110.28 183.52,109.28 183.61,108.87 183.69,109.78 183.78,110.29 183.86,109.55 183.95,107.88 184.03,105.81 184.11,104.40 184.20,103.94 184.28,104.19 184.37,105.42 184.45,107.04 184.53,108.05 184.62,109.19 184.70,110.17 184.79,109.82 184.87,108.45 184.96,107.66 185.04,108.33 185.12,109.20 185.21,109.03 185.29,108.86 185.38,108.88 185.46,108.71 185.55,107.75 185.63,106.64 185.71,106.36 185.80,106.25 185.88,105.03 185.97,98.12 186.05,84.96 186.13,75.04 186.22,71.71 186.30,74.14 186.39,73.96 186.47,88.94 186.56,108.38 186.64,111.27 186.72,114.82 186.81,114.95 186.89,114.63 186.98,114.36 187.06,116.62 187.15,118.93 187.23,119.09 187.31,117.77 187.40,114.90 187.48,108.66 187.57,100.34 187.65,94.25 187.73,92.60 187.82,94.20 187.90,98.34 187.99,104.23 188.07,109.87 188.16,113.48 188.24,114.88 188.32,114.59 188.41,113.27 188.49,112.09 188.58,112.55 188.66,114.96 188.75,116.92 188.83,115.66 188.91,112.45 189.00,109.48 189.08,105.36 189.17,99.65 189.25,95.23 189.34,94.90 189.42,99.26 189.50,104.78 189.59,108.48 189.67,111.90 189.76,115.21 189.84,115.36 189.92,113.43 190.01,112.35 190.09,110.82 190.18,108.93 190.26,109.26 190.35,111.16 190.43,111.11 190.51,107.79 190.60,104.92 190.68,104.06 190.77,101.48 190.85,98.09 190.94,99.10 191.02,104.00 191.10,108.06 191.19,109.80 191.27,111.87 191.36,115.35 191.44,116.02 191.52,112.33 191.61,109.06 191.69,108.76 191.78,108.99 191.86,108.39 191.95,107.80 192.03,107.85 192.11,107.81 192.20,106.45 192.28,104.30 192.37,103.21 192.45,102.92 192.54,103.04 192.62,105.10 192.70,108.67 192.79,111.31 192.87,111.85 192.96,112.36 193.04,114.01 193.12,113.43 193.21,104.51 193.29,86.04 193.38,68.44 193.46,62.70 193.55,65.40 193.63,69.70 193.71,78.23 193.80,94.86 193.88,114.93 193.97,127.68 194.05,129.67 194.14,127.79 194.22,125.01 194.30,119.06 194.39,112.78 194.47,110.83 194.56,111.91 194.64,111.36 194.72,108.27 194.81,105.12 194.89,101.49 194.98,94.47 195.06,87.14 195.15,86.01 195.23,92.50 195.31,102.08 195.40,110.33 195.48,118.56 195.57,128.14 195.65,133.03 195.74,128.88 195.82,120.75 195.90,114.19 195.99,109.43 196.07,105.32 196.16,101.64 196.24,100.67 196.33,102.91 196.41,104.74 196.49,103.17 196.58,99.08 196.66,96.63 196.75,98.55 196.83,102.01 196.91,105.01 197.00,110.03 197.08,117.57 197.17,123.32 197.25,123.77 197.34,121.22 197.42,117.81 197.50,111.33 197.59,103.05 197.67,99.06 197.76,99.64 197.84,99.99 197.93,99.21 198.01,100.86 198.09,105.94 198.18,108.91 198.26,106.90 198.35,105.70 198.43,108.47 198.51,110.64 198.60,111.27 198.68,113.71 198.77,116.41 198.85,116.12 198.94,113.85 199.02,111.79 199.10,109.12 199.19,103.82 199.27,99.10 199.36,98.96 199.44,100.54 199.53,101.17 199.61,103.38 199.69,108.05 199.78,111.74 199.86,111.91 199.95,111.41 200.03,113.06 200.11,113.59 200.20,110.79 200.28,108.68 200.37,109.50 200.45,110.45 200.54,109.48 200.62,107.67 200.70,101.66 200.79,84.76 200.87,63.54 200.96,54.00 201.04,58.90 201.13,67.09 201.21,76.18 201.29,95.76 201.38,125.51 201.46,148.57 201.55,154.04 201.63,149.07 201.72,140.92 201.80,126.05 201.88,105.35 201.97,89.58 202.05,84.49 202.14,84.68 202.22,86.35 202.30,93.25 202.39,104.61 202.47,110.62 202.56,107.39 202.64,102.70 202.73,102.35 202.81,103.88 202.89,105.19 202.98,109.68 203.06,119.18 203.15,129.46 203.23,135.31 203.32,135.52 203.40,129.62 203.48,117.66 203.57,103.35 203.65,91.62 203.74,83.67 203.82,79.13 203.90,80.68 203.99,90.20 204.07,102.74 204.16,112.20 204.24,118.49 204.33,122.58 204.41,122.50 204.49,118.45 204.58,114.89 204.66,113.54 204.75,112.21 204.83,110.68 204.92,111.50 205.00,113.77 205.08,112.33 205.17,105.97 205.25,99.59 205.34,96.35 205.42,94.14 205.50,91.65 205.59,92.91 205.67,100.42 205.76,109.01 205.84,114.45 205.93,119.62 206.01,124.76 206.09,124.25 206.18,117.89 206.26,112.65 206.35,110.89 206.43,107.56 206.52,101.52 206.60,99.42 206.68,103.28 206.77,105.83 206.85,103.59 206.94,101.38 207.02,102.67 207.10,104.61 207.19,103.93 207.27,103.80 207.36,107.76 207.44,112.93 207.53,115.87 207.61,116.91 207.69,117.58 207.78,117.47 207.86,114.83 207.95,110.64 208.03,107.36 208.12,105.13 208.20,103.35 208.28,102.46 208.37,98.60 208.45,86.04 208.54,70.12 208.62,62.79 208.71,64.72 208.79,67.46 208.87,71.77 208.96,87.69 209.04,114.85 209.13,138.16 209.21,148.29 209.29,150.52 209.38,149.03 209.46,138.67 209.55,118.87 209.63,99.69 209.72,88.06 209.80,80.84 209.88,77.32 209.97,82.91 210.05,95.59 210.14,104.53 210.22,105.97 210.31,107.21 210.39,111.40 210.47,111.96 210.56,106.97 210.64,105.12 210.73,111.92 210.81,121.44 210.89,126.78 210.98,128.97 211.06,129.73 211.15,125.91 211.23,116.69 211.32,105.77 211.40,95.22 211.48,85.25 211.57,79.47 211.65,82.42 211.74,91.75 211.82,100.53 211.91,107.02 211.99,114.91 212.07,123.82 212.16,127.13 212.24,122.72 212.33,117.27 212.41,115.08 212.49,113.33 212.58,109.66 212.66,106.72 212.75,106.88 212.83,107.28 212.92,104.99 213.00,102.44 213.08,101.44 213.17,99.63 213.25,96.36 213.34,95.58 213.42,99.69 213.51,105.22 213.59,108.64 213.67,111.69 213.76,117.18 213.84,122.57 213.93,123.05 214.01,118.86 214.09,114.86 214.18,112.49 214.26,109.04 214.35,103.69 214.43,99.41 214.52,98.41 214.60,99.48 214.68,100.11 214.77,100.44 214.85,102.07 214.94,105.03 215.02,107.78 215.11,109.25 215.19,110.37 215.27,112.19 215.36,114.03 215.44,113.98 215.53,113.49 215.61,113.29 215.70,113.74 215.78,113.13 215.86,110.25 215.95,107.94 216.03,106.83 216.12,105.51 216.20,102.70 216.28,101.20 216.37,95.05 216.45,80.80 216.54,68.13 216.62,64.85 216.71,66.94 216.79,68.17 216.87,73.45 216.96,90.47 217.04,116.03 217.13,136.55 217.21,144.99 217.30,147.37 217.38,147.84 217.46,142.07 217.55,126.36 217.63,105.58 217.72,89.35 217.80,82.53 217.88,81.87 217.97,83.08 218.05,86.35 218.14,94.40 218.22,105.86 218.31,113.63 218.39,114.30 218.47,112.19 218.56,111.50 218.64,111.84 218.73,111.95 218.81,112.24 218.90,114.97 218.98,120.37 219.06,124.91 219.15,126.28 219.23,124.25 219.32,118.51 219.40,110.10 219.48,100.66 219.57,91.95 219.65,85.99 219.74,82.90 219.82,83.63 219.91,90.04 219.99,100.21 220.07,110.08 220.16,117.84 220.24,123.81 220.33,128.23 220.41,129.08 220.50,124.54 220.58,117.43 220.66,111.96 220.75,107.95 220.83,103.49 220.92,99.90 221.00,99.53 221.09,101.02 221.17,102.11 221.25,103.36 221.34,104.55 221.42,103.96 221.51,102.63 221.59,103.16 221.67,104.89 221.76,105.44 221.84,105.89 221.93,109.68 222.01,115.70 222.10,119.12 222.18,119.10 222.26,118.66 222.35,118.68 222.43,116.32 222.52,110.05 222.60,103.46 222.69,99.69 222.77,97.80 222.85,95.99 222.94,95.13 223.02,97.39 223.11,102.79 223.19,107.72 223.27,110.37 223.36,112.81 223.44,115.53 223.53,116.59 223.61,115.18 223.70,112.89 223.78,111.80 223.86,110.67 223.95,108.26 224.03,107.10 224.12,107.86 224.20,107.60 224.29,105.78 224.37,105.11 224.45,106.25 224.54,105.25 224.62,95.66 224.71,79.46 224.79,68.34 224.87,65.68 224.96,63.98 225.04,61.19 225.13,67.56 225.21,89.01 225.30,114.33 225.38,130.78 225.46,140.71 225.55,150.64 225.63,155.53 225.72,147.04 225.80,128.82 225.89,111.92 225.97,99.26 226.05,87.39 226.14,78.50 226.22,78.50 226.31,85.85 226.39,93.56 226.47,99.79 226.56,107.17 226.64,113.90 226.73,114.64 226.81,110.06 226.90,106.67 226.98,106.88 227.06,107.51 227.15,107.37 227.23,110.12 227.32,117.59 227.40,125.36 227.49,128.45 227.57,127.21 227.65,124.21 227.74,119.27 227.82,110.38 227.91,99.02 227.99,89.37 228.08,84.04 228.16,82.68 228.24,84.43 228.33,89.73 228.41,98.83 228.50,109.29 228.58,117.77 228.66,123.51 228.75,126.94 228.83,127.44 228.92,124.07 229.00,118.12 229.09,112.25 229.17,107.76 229.25,103.95 229.34,101.01 229.42,100.46 229.51,102.29 229.59,104.56 229.68,105.55 229.76,105.57 229.84,105.90 229.93,105.93 230.01,103.98 230.10,101.71 230.18,102.04 230.26,104.04 230.35,105.45 230.43,107.59 230.52,112.33 230.60,117.39 230.69,119.19 230.77,118.61 230.85,118.75 230.94,117.95 231.02,113.15 231.11,106.39 231.19,101.72 231.28,99.73 231.36,97.97 231.44,96.04 231.53,96.89 231.61,101.56 231.70,106.77 231.78,109.99 231.86,112.01 231.95,114.20 232.03,116.40 232.12,116.30 232.20,113.50 232.29,110.37 232.37,108.84 232.45,108.38 232.54,107.38 232.62,106.09 232.71,106.35 232.79,108.06 232.88,108.64 232.96,103.90 233.04,93.00 233.13,81.89 233.21,75.03 233.30,69.03 233.38,61.89 233.47,59.52 233.55,68.37 233.63,86.18 233.72,103.50 233.80,116.71 233.89,130.84 233.97,145.93 234.05,152.91 234.14,147.17 234.22,135.32 234.31,124.84 234.39,114.33 234.48,100.43 234.56,88.01 234.64,83.97 234.73,86.46 234.81,89.86 234.90,94.03 234.98,101.03 235.07,108.20 235.15,111.35 235.23,111.23 235.32,111.38 235.40,111.30 235.49,109.05 235.57,107.24 235.65,109.78 235.74,114.72 235.82,117.76 235.91,119.63 235.99,123.18 236.08,126.09 236.16,123.54 236.24,116.11 236.33,108.93 236.41,103.27 236.50,96.55 236.58,88.63 236.67,84.84 236.75,84.74 236.83,87.79 236.92,93.58 237.00,98.86 237.09,105.38 237.17,113.31 237.25,120.58 237.34,124.24 237.42,121.80 237.51,118.37 237.59,114.71 237.68,110.28 237.76,106.10 237.84,102.93 237.93,101.88 238.01,102.83 238.10,104.25 238.18,104.43 238.27,104.41 238.35,105.48 238.43,106.75 238.52,106.52 238.60,104.83 238.69,103.94 238.77,105.35 238.85,107.53 238.94,108.78 239.02,109.83 239.11,112.16 239.19,115.42 239.28,117.49 239.36,116.82 239.44,114.79 239.53,113.38 239.61,111.73 239.70,108.05 239.78,103.72 239.87,101.31 239.95,100.69 240.03,100.13 240.12,99.95 240.20,101.81 240.29,105.08 240.37,107.16 240.46,108.19 240.54,110.41 240.62,112.78 240.71,112.53 240.79,110.65 240.88,110.38 240.96,111.36 241.04,110.39 241.13,107.94 241.21,108.00 241.30,110.41 241.38,109.69 241.47,102.22 241.55,92.36 241.63,85.84 241.72,80.79 241.80,71.54 241.89,61.93 241.97,61.62 242.06,71.47 242.14,82.98 242.22,92.12 242.31,104.44 242.39,122.52 242.48,137.68 242.56,141.90 242.64,139.59 242.73,137.60 242.81,133.79 242.90,123.24 242.98,109.76 243.07,101.16 243.15,97.77 243.23,94.84 243.32,92.59 243.40,94.62 243.49,99.64 243.57,102.90 243.66,103.51 243.74,104.58 243.82,106.22 243.91,105.28 243.99,102.05 244.08,101.46 244.16,105.01 244.24,108.64 244.33,110.23 244.41,113.49 244.50,120.55 244.58,126.97 244.67,127.28 244.75,123.52 244.83,121.14 244.92,119.18 245.00,112.90 245.09,102.93 245.17,95.42 245.26,93.36 245.34,93.39 245.42,91.98 245.51,92.12 245.59,97.21 245.68,104.41 245.76,109.11 245.85,111.34 245.93,113.49 246.01,115.95 246.10,116.59 246.18,114.50 246.27,112.23 246.35,111.13 246.43,110.36 246.52,109.55 246.60,109.47 246.69,109.88 246.77,110.01 246.86,109.79 246.94,109.50 247.02,108.43 247.11,106.09 247.19,103.51 247.28,101.89 247.36,101.03 247.45,100.15 247.53,100.27 247.61,102.09 247.70,105.22 247.78,108.55 247.87,111.34 247.95,113.43 248.03,115.27 248.12,116.58 248.20,116.13 248.29,113.92 248.37,111.29 248.46,109.28 248.54,107.54 248.62,105.72 248.71,103.92 248.79,103.24 248.88,104.16 248.96,105.54 249.05,106.09 249.13,106.02 249.21,106.62 249.30,108.09 249.38,108.65 249.47,107.18 249.55,106.23 249.63,107.53 249.72,109.10 249.80,108.86 249.89,108.29 249.97,109.04 250.06,107.22 250.14,99.80 250.22,91.26 250.31,85.99 250.39,80.71 250.48,73.05 250.56,68.28 250.65,72.05 250.73,81.05 250.81,88.73 250.90,96.14 250.98,108.04 251.07,121.42 251.15,128.21 251.23,128.00 251.32,126.79 251.40,126.48 251.49,122.71 251.57,114.47 251.66,107.41 251.74,105.61 251.82,106.14 251.91,105.23 251.99,104.44 252.08,106.67 252.16,110.09 252.25,110.65 252.33,108.10 252.41,105.55 252.50,104.56 252.58,103.09 252.67,100.28 252.75,98.90 252.84,101.35 252.92,105.71 253.00,109.40 253.09,112.61 253.17,116.94 253.26,121.21 253.34,122.40 253.42,120.32 253.51,117.47 253.59,114.56 253.68,110.46 253.76,105.38 253.85,101.43 253.93,99.98 254.01,100.01 254.10,100.46 254.18,101.81 254.27,104.44 254.35,107.12 254.44,108.60 254.52,109.01 254.60,109.31 254.69,109.14 254.77,107.85 254.86,106.35 254.94,105.93 255.02,106.41 255.11,106.78 255.19,107.31 255.28,108.92 255.36,111.00 255.45,111.85 255.53,111.40 255.61,110.91 255.70,110.50 255.78,109.11 255.87,106.51 255.95,104.38 256.04,103.97 256.12,104.36 256.20,104.32 256.29,104.61 256.37,106.36 256.46,108.95 256.54,110.41 256.62,110.35 256.71,110.48 256.79,111.24 256.88,110.94 256.96,108.98 257.05,107.40 257.13,107.51 257.21,107.79 257.30,106.92 257.38,106.62 257.47,108.14 257.55,109.66 257.64,109.55 257.72,108.95 257.80,109.35 257.89,109.59 257.97,109.41 258.06,108.12 258.14,106.57 258.23,106.24 258.31,106.40 258.39,106.61 258.48,106.41 258.56,107.48 258.65,108.79 258.73,104.45 258.81,97.42 258.90,91.94 258.98,88.20 259.07,82.49 259.15,75.94 259.24,74.73 259.32,80.92 259.40,89.05 259.49,94.97 259.57,102.15 259.66,113.04 259.74,122.73 259.83,125.64 259.91,123.79 259.99,122.07 260.08,120.24 260.16,115.27 260.25,108.55 260.33,104.38 260.41,103.76 260.50,104.64 260.58,105.63 260.67,107.37 260.75,110.07 260.84,111.99 260.92,112.00 261.00,110.82 261.09,108.61 261.17,105.41 261.26,102.76 261.34,101.96 261.43,102.38 261.51,103.14 261.59,104.91 261.68,108.92 261.76,113.67 261.85,116.01 261.93,115.75 262.01,115.27 262.10,115.03 262.18,112.79 262.27,107.90 262.35,103.26 262.44,101.76 262.52,102.46 262.60,102.33 262.69,101.70 262.77,103.58 262.86,108.39 262.94,111.77 263.03,111.29 263.11,110.06 263.19,110.92 263.28,111.58 263.36,109.03 263.45,105.14 263.53,104.25 263.61,106.15 263.70,106.99 263.78,106.16 263.87,106.88 263.95,110.27 264.04,112.69 264.12,111.69 264.20,109.69 264.29,109.48 264.37,109.72 264.46,107.59 264.54,104.21 264.63,103.29 264.71,105.03 264.79,106.27 264.88,106.09 264.96,106.76 265.05,109.43 265.13,111.74 265.22,111.59 265.30,110.23 265.38,109.80 265.47,109.76 265.55,108.29 265.64,106.03 265.72,105.27 265.80,106.02 265.89,106.50 265.97,106.61 266.06,107.55 266.14,109.18 266.23,110.15 266.31,109.99 266.39,109.69 266.48,109.47 266.56,108.71 266.65,107.50 266.73,106.52 266.82,106.24 266.90,106.31 266.98,106.42 267.07,107.08 267.15,108.27 267.24,109.31 267.32,108.86 267.40,105.36 267.49,100.07 267.57,95.57 267.66,91.66 267.74,86.64 267.83,82.36 267.91,82.70 267.99,87.73 268.08,93.65 268.16,99.39 268.25,107.15 268.33,116.51 268.42,123.14 268.50,124.73 268.58,123.69 268.67,121.91 268.75,118.02 268.84,111.29 268.92,104.08 269.00,99.36 269.09,97.66 269.17,97.37 269.26,98.14 269.34,100.98 269.43,105.90 269.51,110.98 269.59,114.19 269.68,115.26 269.76,115.43 269.85,115.03 269.93,113.01 270.02,109.25 270.10,105.63 270.18,103.98 270.27,103.69 270.35,103.60 270.44,103.89 270.52,105.87 270.61,109.10 270.69,111.29 270.77,111.56 270.86,111.57 270.94,111.87 271.03,110.91 271.11,108.16 271.19,105.57 271.28,104.91 271.36,104.95 271.45,104.29 271.53,104.41 271.62,106.89 271.70,109.86 271.78,110.86 271.87,110.83 271.95,111.81 272.04,112.44 272.12,110.54 272.21,107.43 272.29,106.06 272.37,105.99 272.46,104.78 272.54,103.35 272.63,104.27 272.71,107.13 272.79,108.87 272.88,109.11 272.96,110.01 273.05,111.70 273.13,111.76 273.22,109.61 273.30,107.68 273.38,107.16 273.47,106.33 273.55,104.57 273.64,103.95 273.72,105.35 273.81,107.15 273.89,107.84 273.97,108.46 274.06,110.32 274.14,111.78 274.23,111.09 274.31,109.42 274.39,108.76 274.48,108.55 274.56,107.17 274.65,105.21 274.73,104.91 274.82,106.32 274.90,107.26 274.98,107.13 275.07,107.85 275.15,109.84 275.24,110.83 275.32,109.93 275.41,108.87 275.49,108.88 275.57,108.72 275.66,107.32 275.74,106.07 275.83,105.45 275.91,103.07 275.99,98.77 276.08,95.36 276.16,93.78 276.25,91.57 276.33,88.84 276.42,89.41 276.50,94.19 276.58,99.61 276.67,103.67 276.75,108.84 276.84,116.41 276.92,122.16 277.01,122.62 277.09,120.62 277.17,119.22 277.26,116.80 277.34,110.69 277.43,103.32 277.51,99.28 277.60,98.74 277.68,98.24 277.76,97.55 277.85,99.72 277.93,105.15 278.02,110.03 278.10,111.86 278.18,112.48 278.27,114.07 278.35,114.89 278.44,112.51 278.52,108.59 278.61,106.48 278.69,106.33 278.77,105.66 278.86,104.40 278.94,105.03 279.03,107.87 279.11,110.05 279.20,110.22 279.28,110.10 279.36,110.70 279.45,110.43 279.53,108.20 279.62,105.82 279.70,104.94 279.78,104.75 279.87,104.25 279.95,104.50 280.04,106.36 280.12,108.50 280.21,109.79 280.29,110.65 280.37,111.57 280.46,111.70 280.54,110.35 280.63,108.56 280.71,107.40 280.80,106.43 280.88,105.30 280.96,104.86 281.05,105.56 281.13,106.90 281.22,108.13 281.30,109.12 281.38,109.97 281.47,110.32 281.55,110.04 281.64,109.44 281.72,108.33 281.81,106.90 281.89,106.07 281.97,106.19 282.06,106.51 282.14,106.60 282.23,107.27 282.31,108.86 282.40,110.13 282.48,110.06 282.56,109.58 282.65,109.35 282.73,108.94 282.82,107.76 282.90,106.52 282.99,106.03 283.07,106.09 283.15,106.47 283.24,107.23 283.32,108.06 283.41,108.73 283.49,109.49 283.57,110.07 283.66,109.92 283.74,108.93 283.83,107.87 283.91,107.57 284.00,107.53 284.08,106.73 284.16,105.09 284.25,102.65 284.33,99.89 284.42,97.03 284.50,94.01 284.59,91.40 284.67,90.60 284.75,92.39 284.84,96.26 284.92,101.07 285.01,106.46 285.09,112.77 285.17,118.54 285.26,121.43 285.34,121.23 285.43,119.44 285.51,116.66 285.60,111.98 285.68,106.00 285.76,101.61 285.85,99.89 285.93,99.29 286.02,99.51 286.10,101.71 286.19,105.44 286.27,108.50 286.35,109.70 286.44,110.31 286.52,111.02 286.61,110.20 286.69,107.55 286.77,105.52 286.86,105.82 286.94,106.74 287.03,106.81 287.11,107.72 287.20,110.53 287.28,113.02 287.36,113.14 287.45,111.98 287.53,111.08 287.62,109.60 287.70,106.74 287.79,104.03 287.87,102.72 287.95,102.39 288.04,103.04 288.12,104.75 288.21,107.03 288.29,109.33 288.37,111.22 288.46,112.39 288.54,112.49 288.63,111.42 288.71,109.86 288.80,108.09 288.88,106.35 288.96,105.28 289.05,105.20 289.13,105.72 289.22,106.60 289.30,108.06 289.39,109.71 289.47,110.36 289.55,110.09 289.64,109.88 289.72,109.24 289.81,107.57 289.89,105.78 289.98,105.41 290.06,105.93 290.14,106.03 290.23,106.25 290.31,107.94 290.40,110.12 290.48,110.79 290.56,110.29 290.65,110.16 290.73,110.18 290.82,109.02 290.90,106.88 290.99,105.59 291.07,105.90 291.15,106.34 291.24,106.17 291.32,106.43 291.41,108.15 291.49,109.95 291.58,110.34 291.66,109.97 291.74,109.85 291.83,110.00 291.91,109.66 292.00,108.63 292.08,107.68 292.16,106.56 292.25,103.90 292.33,100.49 292.42,98.00 292.50,96.48 292.59,95.09 292.67,94.55 292.75,96.71 292.84,101.17 292.92,105.58 293.01,109.49 293.09,113.85 293.18,117.49 293.26,118.33 293.34,116.72 293.43,114.49 293.51,111.71 293.60,107.70 293.68,103.99 293.76,102.35 293.85,102.30 293.93,102.75 294.02,103.95 294.10,106.27 294.19,108.53 294.27,109.48 294.35,109.47 294.44,109.15 294.52,108.34 294.61,107.01 294.69,105.90 294.78,105.83 294.86,106.52 294.94,107.50 295.03,108.89 295.11,110.62 295.20,111.70 295.28,111.70 295.36,111.04 295.45,109.98 295.53,108.31 295.62,106.24 295.70,104.88 295.79,104.43 295.87,104.61 295.95,105.26 296.04,106.86 296.12,107.99 296.21,108.95 296.29,110.06 296.38,110.59 296.46,110.63 296.54,109.64 296.63,108.35 296.71,107.76 296.80,106.70 296.88,106.17 296.97,107.05 297.05,108.27 297.13,108.90 297.22,108.91 297.30,109.02 297.39,109.08 297.47,108.69 297.55,107.82 297.64,107.12 297.72,107.03 297.81,107.28 297.89,107.52 297.98,108.00 298.06,108.65 298.14,109.17 298.23,109.30 298.31,109.19 298.40,108.85 298.48,108.29 298.57,107.61 298.65,107.10 298.73,106.95 298.82,107.02 298.90,107.12 298.99,107.45 299.07,108.20 299.15,108.76 299.24,108.81 299.32,108.76 299.41,108.85 299.49,108.58 299.58,108.01 299.66,107.73 299.74,107.53 299.83,105.75 299.91,102.86 300.00,101.32 300.08,101.23 300.17,100.70 300.25,100.00 300.33,101.43 300.42,104.87 300.50,107.85 300.59,109.30 300.67,110.65 300.75,112.36 300.84,112.67 300.92,110.70 301.01,108.54 301.09,107.67 301.18,106.60 301.26,104.81 301.34,104.14 301.43,105.28 301.51,106.42 301.60,106.64 301.68,107.17 301.77,108.45 301.85,108.99 301.93,108.36 302.02,107.82 302.10,107.84 302.19,107.94 302.27,107.85 302.36,107.86 302.44,108.51 302.52,109.37 302.61,109.87 302.69,109.75 302.78,109.27 302.86,108.95 302.94,108.53 303.03,107.37 303.11,106.19 303.20,106.00 303.28,106.33 303.37,106.44 303.45,106.74 303.53,107.85 303.62,109.12 303.70,109.47 303.79,109.37 303.87,109.74 303.96,109.77 304.04,108.80 304.12,107.81 304.21,107.53 304.29,107.66 304.38,107.16 304.46,106.71 304.54,107.43 304.63,108.28 304.71,108.02 304.80,107.60 304.88,108.19 304.97,108.73 305.05,108.11 305.13,107.31 305.22,107.68 305.30,108.39 305.39,108.33 305.47,107.89 305.56,108.09 305.64,108.79 305.72,108.92 305.81,108.47 305.89,108.08 305.98,107.89 306.06,107.69 306.14,107.43 306.23,107.15 306.31,107.06 306.40,107.46 306.48,107.91 306.57,108.08 306.65,108.36 306.73,108.94 306.82,108.99 306.90,107.24 306.99,104.04 307.07,101.28 307.16,99.72 307.24,98.97 307.32,98.92 307.41,100.43 307.49,104.10 307.58,108.70 307.66,112.17 307.74,113.72 307.83,114.23 307.91,114.07 308.00,112.29 308.08,108.74 308.17,105.48 308.25,104.06 308.33,103.68 308.42,103.33 308.50,103.76 308.59,105.69 308.67,107.56 308.76,108.25 308.84,108.63 308.92,108.96 309.01,108.69 309.09,108.24 309.18,108.31 309.26,108.60 309.35,108.79 309.43,109.22 309.51,110.10 309.60,110.29 309.68,109.37 309.77,108.45 309.85,107.86 309.93,106.71 310.02,105.33 310.10,104.86 310.19,105.31 310.27,106.14 310.36,107.01 310.44,108.31 310.52,109.64 310.61,110.36 310.69,110.60 310.78,110.37 310.86,109.60 310.95,108.62 311.03,107.96 311.11,107.47 311.20,107.21 311.28,107.13 311.37,107.30 311.45,107.21 311.53,106.81 311.62,107.13 311.70,107.93 311.79,107.94 311.87,107.23 311.96,107.76 312.04,109.42 312.12,110.11 312.21,109.01 312.29,107.99 312.38,108.56 312.46,109.26 312.55,108.02 312.63,106.24 312.71,106.50 312.80,107.79 312.88,107.86 312.97,107.07 313.05,107.51 313.13,108.64 313.22,108.45 313.30,107.82 313.39,108.85 313.47,109.29 313.56,104.67 313.64,96.22 313.72,91.21 313.81,92.09 313.89,94.29 313.98,95.84 314.06,101.17 314.15,111.64 314.23,120.78 314.31,123.11 314.40,121.15 314.48,118.96 314.57,115.34 314.65,108.94 314.74,103.30 314.82,101.37 314.90,101.03 314.99,101.22 315.07,103.39 315.16,106.50 315.24,107.10 315.32,106.08 315.41,106.68 315.49,108.51 315.58,108.91 315.66,108.71 315.75,110.38 315.83,112.91 315.91,113.66 316.00,112.40 316.08,110.64 316.17,108.58 316.25,106.11 316.34,104.05 316.42,102.88 316.50,102.57 316.59,103.59 316.67,106.11 316.76,108.89 316.84,110.12 316.92,110.24 317.01,110.92 317.09,111.58 317.18,110.31 317.26,108.06 317.35,107.49 317.43,108.47 317.51,108.16 317.60,106.69 317.68,106.57 317.77,107.89 317.85,107.75 317.94,105.84 318.02,105.46 318.10,107.66 318.19,109.04 318.27,108.20 318.36,108.32 318.44,110.16 318.52,110.73 318.61,109.09 318.69,107.92 318.78,108.44 318.86,108.12 318.95,106.23 319.03,105.88 319.11,107.53 319.20,108.08 319.28,107.12 319.37,107.23 319.45,108.82 319.54,109.36 319.62,108.06 319.70,107.39 319.79,108.94 319.87,109.54 319.96,103.65 320.04,92.04 320.12,84.20 320.21,85.55 320.29,89.80 320.38,92.55 320.46,99.24 320.55,113.29 320.63,126.87 320.71,130.60 320.80,126.29 320.88,121.47 320.97,116.75 321.05,108.68 321.14,99.81 321.22,96.49 321.30,98.95 321.39,101.78 321.47,102.67 321.56,104.54 321.64,107.93 321.73,108.87 321.81,106.63 321.89,105.89 321.98,109.25 322.06,113.06 322.15,113.74 322.23,112.99 322.31,113.93 322.40,114.53 322.48,110.67 322.57,103.77 322.65,99.86 322.74,100.97 322.82,102.60 322.90,102.63 322.99,104.61 323.07,109.79 323.16,113.69 323.24,113.57 323.33,111.47 323.41,110.05 323.49,109.44 323.58,108.24 323.66,106.70 323.75,106.28 323.83,107.21 323.91,108.33 324.00,108.12 324.08,106.83 324.17,106.39 324.25,106.64 324.34,106.09 324.42,106.17 324.50,108.18 324.59,110.36 324.67,110.65 324.76,109.63 324.84,109.97 324.93,111.07 325.01,109.11 325.09,104.86 325.18,103.28 325.26,105.33 325.35,106.96 325.43,106.25 325.51,106.13 325.60,108.53 325.68,110.64 325.77,110.29 325.85,109.03 325.94,108.75 326.02,108.60 326.10,102.98 326.19,90.56 326.27,80.20 326.36,79.63 326.44,84.76 326.53,89.82 326.61,98.16 326.69,113.27 326.78,127.88 326.86,132.29 326.95,128.48 327.03,123.38 327.12,117.03 327.20,107.38 327.28,99.08 327.37,96.95 327.45,99.24 327.54,101.36 327.62,103.29 327.70,106.37 327.79,108.61 327.87,107.67 327.96,105.88 328.04,107.01 328.13,110.11 328.21,112.33 328.29,113.88 328.38,115.90 328.46,115.96 328.55,112.09 328.63,106.80 328.72,102.90 328.80,99.81 328.88,98.01 328.97,99.75 329.05,104.60 329.14,109.31 329.22,112.35 329.30,114.30 329.39,114.65 329.47,112.80 329.56,109.62 329.64,106.83 329.73,105.66 329.81,105.94 329.89,106.22 329.98,106.74 330.06,108.60 330.15,109.52 330.23,107.43 330.32,105.28 330.40,106.03 330.48,107.32 330.57,106.76 330.65,107.04 330.74,110.35 330.82,113.10 330.90,112.11 330.99,109.70 331.07,108.17 331.16,106.91 331.24,105.30 331.33,104.13 331.41,104.70 331.49,106.63 331.58,108.77 331.66,110.00 331.75,110.07 331.83,108.85 331.92,106.59 332.00,99.38 332.08,85.91 332.17,75.65 332.25,75.52 332.34,80.86 332.42,87.09 332.50,97.96 332.59,114.33 332.67,128.01 332.76,131.82 332.84,128.54 332.93,123.57 333.01,116.55 333.09,106.75 333.18,99.28 333.26,97.83 333.35,100.70 333.43,103.20 333.52,104.74 333.60,107.41 333.68,109.20 333.77,107.20 333.85,104.73 333.94,106.64 334.02,110.98 334.11,113.49 334.19,114.45 334.27,116.07 334.36,116.39 334.44,112.39 334.53,105.12 334.61,99.10 334.69,97.06 334.78,98.29 334.86,101.33 334.95,105.73 335.03,110.96 335.12,115.40 335.20,116.85 335.28,114.58 335.37,110.20 335.45,106.82 335.54,105.61 335.62,105.07 335.71,104.60 335.79,106.47 335.87,109.94 335.96,110.47 336.04,107.79 336.13,106.16 336.21,106.26 336.29,105.85 336.38,105.33 336.46,106.77 336.55,110.29 336.63,113.19 336.72,113.49 336.80,111.00 336.88,107.74 336.97,106.06 337.05,105.42 337.14,103.77 337.22,102.93 337.31,105.85 337.39,110.76 337.47,112.43 337.56,110.12 337.64,104.04 337.73,91.78 337.81,77.90 337.89,72.94 337.98,78.05 338.06,85.77 338.15,96.49 338.23,113.12 338.32,129.07 338.40,134.13 338.48,128.18 338.57,119.44 338.65,112.22 338.74,104.76 338.82,98.08 338.91,97.96 338.99,103.43 339.07,107.49 339.16,108.44 339.24,108.62 339.33,107.89 339.41,105.16 339.50,103.52 339.58,106.14 339.66,111.77 339.75,115.94 339.83,117.14 339.92,116.46 340.00,113.88 340.08,107.98 340.17,100.07 340.25,95.96 340.34,98.20 340.42,102.89 340.51,106.92 340.59,111.26 340.67,115.33 340.76,116.02 340.84,112.75 340.93,108.44 341.01,105.02 341.10,103.60 341.18,105.07 341.26,108.14 341.35,109.80 341.43,109.64 341.52,109.08 341.60,108.63 341.68,106.63 341.77,103.60 341.85,103.53 341.94,106.71 342.02,110.51 342.11,112.53 342.19,112.41 342.27,110.97 342.36,109.54 342.44,107.49 342.53,104.36 342.61,102.41 342.70,104.02 342.78,107.84 342.86,110.19 342.95,111.72 343.03,106.76 343.12,95.68 343.20,81.64 343.28,75.99 343.37,74.71 343.45,84.70 343.54,109.77 343.62,125.14 343.71,132.05 343.79,128.59 343.87,122.86 343.96,115.12 344.04,104.84 344.13,97.77 344.21,98.26 344.30,103.09 344.38,106.91 344.46,109.10 344.55,110.36 344.63,108.72 344.72,105.70 344.80,104.69 344.88,106.27 344.97,109.11 345.05,113.53 345.14,117.89 345.22,118.15 345.31,113.84 345.39,107.80 345.47,101.87 345.56,97.71 345.64,97.49 345.73,100.66 345.81,105.62 345.90,111.35 345.98,116.06 346.06,116.41 346.15,112.34 346.23,108.26 346.32,106.48 346.40,105.29 346.49,104.63 346.57,106.53 346.65,110.19 346.74,111.80 346.82,109.73 346.91,106.44 346.99,104.55 347.07,104.51 347.16,105.36 347.24,107.01 347.33,109.48 347.41,112.51 347.50,113.90 347.58,111.87 347.66,107.81 347.75,104.50 347.83,103.04 347.92,103.76 348.00,105.75 348.09,107.91 348.17,106.65 348.25,97.23 348.34,84.11 348.42,76.64 348.51,77.11 348.59,81.76 348.67,91.88 348.76,108.43 348.84,124.52 348.93,131.28 349.01,128.42 349.10,121.29 349.18,112.39 349.26,103.18 349.35,97.68 349.43,98.21 349.52,103.01 349.60,108.69 349.69,111.76 349.77,110.74 349.85,107.94 349.94,106.32 350.02,106.12 350.11,107.12 350.19,110.22 350.27,115.32 350.36,118.64 350.44,116.25 350.53,109.70 350.61,103.71 350.70,99.99 350.78,97.79 350.86,98.61 350.95,104.21 351.03,111.49 351.12,115.47 351.20,115.52 351.29,113.59 351.37,109.88 351.45,104.98 351.54,102.58 351.62,104.28 351.71,107.03 351.79,108.91 351.88,110.62 351.96,111.22 352.04,108.83 352.13,104.98 352.21,103.52 352.30,105.09 352.38,107.60 352.46,109.43 352.55,111.38 352.63,113.15 352.72,112.49 352.80,108.60 352.89,104.26 352.97,102.86 353.05,104.57 353.14,106.96 353.22,108.62 353.31,106.75 353.39,96.93 353.48,83.64 353.56,76.41 353.64,77.07 353.73,81.62 353.81,91.07 353.90,108.23 353.98,125.57 354.06,132.00 354.15,127.45 354.23,119.72 354.32,112.16 354.40,103.69 354.49,97.76 354.57,98.74 354.65,104.56 354.74,109.33 354.82,110.90 354.91,110.40 354.99,108.06 355.08,105.28 355.16,105.54 355.24,109.35 355.33,113.19 355.41,115.39 355.50,116.61 355.58,115.32 355.66,109.11 355.75,101.07 355.83,97.10 355.92,98.39 356.00,102.12 356.09,106.70 356.17,111.39 356.25,115.16 356.34,116.12 356.42,113.00 356.51,107.70 356.59,103.58 356.68,103.55 356.76,106.04 356.84,108.14 356.93,109.30 357.01,109.90 357.10,109.42 357.18,107.72 357.26,105.29 357.35,103.69 357.43,105.04 357.52,108.79 357.60,112.17 357.69,113.07 357.77,111.52 357.85,109.41 357.94,107.57 358.02,104.60 358.11,102.29 358.19,104.29 358.28,108.97 358.36,107.58 358.44,95.43 358.53,82.22 358.61,77.33 358.70,78.18 358.78,81.44 358.87,92.01 358.95,110.01 359.03,125.19 359.12,130.41 359.20,127.62 359.29,120.02 359.37,109.83 359.45,101.24 359.54,97.88 359.62,99.31 359.71,103.29 359.79,108.25 359.88,111.66 359.96,111.14 360.04,107.43 360.13,105.00 360.21,106.35 360.30,109.90 360.38,113.48 360.47,116.22 360.55,116.92 360.63,113.91 360.72,107.95 360.80,101.57 360.89,97.27 360.97,97.37 361.05,102.38 361.14,109.03 361.22,113.27 361.31,114.80 361.39,114.42 361.48,111.15 361.56,105.78 361.64,102.94 361.73,104.48 361.81,106.85 361.90,108.66 361.98,110.21 362.07,110.37 362.15,108.39 362.23,105.87 362.32,104.51 362.40,104.48 362.49,106.43 362.57,110.28 362.65,113.18 362.74,112.50 362.82,110.21 362.91,108.12 362.99,105.36 363.08,103.29 363.16,104.67 363.24,107.99 363.33,106.37 363.41,95.34 363.50,82.16 363.58,75.93 363.67,76.57 363.75,81.44 363.83,92.51 363.92,109.83 364.00,125.51 364.09,130.67 364.17,125.21 364.26,116.44 364.34,108.68 364.42,101.71 364.51,97.35 364.59,98.94 364.68,106.03 364.76,111.23 364.84,110.23 364.93,106.99 365.01,105.50 365.10,104.87 365.18,105.70 365.27,110.10 365.35,116.12 365.43,119.86 365.52,118.96 365.60,113.85 365.69,107.26 365.77,101.88 365.86,99.25 365.94,100.35 366.02,104.88 366.11,110.04 366.19,112.70 366.28,112.56 366.36,110.95 366.44,108.07 366.53,104.54 366.61,103.83 366.70,107.61 366.78,111.13 366.87,111.34 366.95,110.19 367.03,109.51 367.12,107.60 367.20,103.73 367.29,101.39 367.37,103.69 367.46,108.96 367.54,112.25 367.62,111.70 367.71,110.05 367.79,109.65 367.88,107.95 367.96,104.87 368.04,104.61 368.13,107.56 368.21,106.47 368.30,96.21 368.38,83.38 368.47,76.25 368.55,76.06 368.63,79.98 368.72,89.25 368.80,104.16 368.89,118.16 368.97,124.19 369.06,121.92 369.14,115.86 369.22,110.12 369.31,105.98 369.39,103.69 369.48,105.12 369.56,109.18 369.64,111.11 369.73,109.06 369.81,104.92 369.90,102.29 369.98,103.05 370.07,105.95 370.15,109.83 370.23,114.75 370.32,119.22 370.40,119.29 370.49,114.10 370.57,107.84 370.66,103.85 370.74,101.87 370.82,102.24 370.91,105.85 370.99,109.79 371.08,110.70 371.16,110.09 371.25,109.71 371.33,107.45 371.41,103.97 371.50,105.04 371.58,110.00 371.67,112.97 371.75,112.69 371.83,111.87 371.92,110.82 372.00,107.73 372.09,104.15 372.17,103.05 372.26,104.95 372.34,108.02 372.42,110.42 372.51,110.55 372.59,108.90 372.68,107.61 372.76,106.44 372.85,105.29 372.93,106.08 373.01,109.02 373.10,107.72 373.18,96.69 373.27,83.82 373.35,77.44 373.43,75.42 373.52,76.50 373.60,85.70 373.69,100.91 373.77,112.48 373.86,115.99 373.94,115.21 374.02,112.67 374.11,108.75 374.19,106.96 374.28,109.07 374.36,112.62 374.45,115.10 374.53,115.08 374.61,110.81 374.70,104.45 374.78,100.22 374.87,99.80 374.95,102.52 375.03,107.49 375.12,113.46 375.20,117.22 375.29,116.51 375.37,112.70 375.46,109.13 375.54,107.25 375.62,107.26 375.71,109.18 375.79,112.37 375.88,114.37 375.96,113.21 376.05,109.92 376.13,105.99 376.21,103.00 376.30,102.72 376.38,105.42 376.47,108.60 376.55,110.21 376.64,110.87 376.72,110.48 376.80,107.77 376.89,104.50 376.97,104.24 377.06,106.61 377.14,108.62 377.22,109.55 377.31,110.88 377.39,111.08 377.48,107.94 377.56,104.41 377.65,104.29 377.73,106.09 377.81,107.45 377.90,108.67 377.98,106.59 378.07,96.69 378.15,83.13 378.24,74.83 378.32,73.73 378.40,76.97 378.49,84.85 378.57,98.03 378.66,110.09 378.74,112.93 378.82,109.68 378.91,107.73 378.99,107.82 379.08,108.01 379.16,110.34 379.25,116.11 379.33,119.97 379.41,116.85 379.50,110.02 379.58,104.48 379.67,100.67 379.75,99.22 379.84,101.83 379.92,107.67 380.00,113.81 380.09,116.44 380.17,114.67 380.26,111.19 380.34,108.83 380.42,108.24 380.51,109.27 380.59,111.77 380.68,114.91 380.76,116.39 380.85,114.31 380.93,109.82 381.01,105.66 381.10,103.61 381.18,103.42 381.27,105.14 381.35,108.19 381.44,110.42 381.52,110.44 381.60,108.66 381.69,106.55 381.77,104.79 381.86,104.54 381.94,106.15 382.02,108.80 382.11,110.74 382.19,111.69 382.28,110.61 382.36,107.09 382.45,104.28 382.53,105.12 382.61,106.88 382.70,107.11 382.78,104.64 382.87,96.57 382.95,84.64 383.04,75.51 383.12,72.10 383.20,73.62 383.29,81.45 383.37,94.91 383.46,106.55 383.54,110.31 383.63,109.96 383.71,109.53 383.79,108.62 383.88,108.01 383.96,111.27 384.05,117.31 384.13,120.35 384.21,118.05 384.30,112.89 384.38,106.87 384.47,101.35 384.55,98.80 384.64,100.98 384.72,106.55 384.80,111.89 384.89,114.27 384.97,114.24 385.06,112.13 385.14,108.57 385.23,107.04 385.31,109.12 385.39,112.25 385.48,114.62 385.56,116.31 385.65,115.48 385.73,111.18 385.81,106.43 385.90,104.27 385.98,103.96 386.07,104.45 386.15,106.81 386.24,110.26 386.32,110.72 386.40,108.17 386.49,105.74 386.57,105.03 386.66,105.35 386.74,106.08 386.83,107.51 386.91,109.25 386.99,110.05 387.08,108.25 387.16,105.00 387.25,103.45 387.33,104.91 387.41,106.43 387.50,107.22 387.58,105.63 387.67,96.77 387.75,82.52 387.84,72.25 387.92,70.45 388.00,73.31 388.09,80.07 388.17,92.11 388.26,105.08 388.34,110.67 388.43,109.04 388.51,106.51 388.59,106.94 388.68,110.36 388.76,115.41 388.85,119.78 388.93,122.06 389.01,121.39 389.10,116.03 389.18,106.96 389.27,99.86 389.35,98.50 389.44,101.77 389.52,104.82 389.60,108.81 389.69,111.99 389.77,112.28 389.86,110.13 389.94,107.02 390.03,105.04 390.11,106.19 390.19,114.61 390.28,117.03 390.36,115.79 390.45,113.52 390.53,108.39 390.62,103.72 390.70,103.04 390.78,105.76 390.87,107.99 390.95,109.52 391.04,111.11 391.12,110.24 391.20,105.83 391.29,102.50 391.37,103.64 391.46,106.53 391.54,108.47 391.63,110.47 391.71,112.13 391.79,111.91 391.88,108.89 391.96,105.34 392.05,104.16 392.13,106.03 392.22,109.19 392.30,109.62 392.38,101.38 392.47,86.08 392.55,73.31 392.64,67.93 392.72,68.20 392.80,73.93 392.89,86.19 392.97,100.56 393.06,108.58 393.14,108.16 393.23,105.87 393.31,106.31 393.39,109.22 393.48,114.52 393.56,121.12 393.65,126.03 393.73,125.69 393.82,119.59 393.90,110.25 393.98,101.96 394.07,98.49 394.15,100.36 394.24,104.54 394.32,108.64 394.40,111.41 394.49,110.89 394.57,107.13 394.66,103.35 394.74,103.38 394.83,106.54 394.91,111.11 394.99,115.84 395.08,118.42 395.16,116.32 395.25,111.28 395.33,107.01 395.42,104.43 395.50,103.82 395.58,105.78 395.67,108.86 395.75,110.35 395.84,109.84 395.92,107.50 396.01,104.06 396.09,102.01 396.17,103.39 396.26,106.66 396.34,109.18 396.43,111.20 396.51,112.83 396.59,111.66 396.68,107.31 396.76,104.51 396.85,105.69 396.93,108.25 397.02,109.57 397.10,108.76 397.18,101.52 397.27,87.07 397.35,72.69 397.44,66.01 397.52,67.53 397.61,75.93 397.69,89.11 397.77,101.19 397.86,107.49 397.94,108.34 398.03,106.54 398.11,105.09 398.19,107.57 398.28,114.29 398.36,121.74 398.45,125.78 398.53,125.19 398.62,119.16 398.70,109.38 398.78,101.20 398.87,98.83 398.95,100.74 399.04,104.65 399.12,109.32 399.21,112.01 399.29,109.90 399.37,105.01 399.46,102.27 399.54,102.73 399.63,105.40 399.71,110.01 399.79,115.74 399.88,118.66 399.96,116.97 400.05,112.16 400.13,107.32 400.22,104.56 400.30,104.74 400.38,107.25 400.47,110.17 400.55,111.57 400.64,110.82 400.72,107.80 400.81,103.44 400.89,101.19 400.97,102.63 401.06,105.88 401.14,108.63 401.23,110.94 401.31,112.35 401.39,111.52 401.48,107.76 401.56,104.41 401.65,104.81 401.73,108.17 401.82,110.80 401.90,110.04 401.98,102.01 402.07,87.20 402.15,72.83 402.24,66.39 402.32,68.68 402.41,77.08 402.49,89.34 402.57,101.91 402.66,109.00 402.74,108.79 402.83,105.61 402.91,104.31 403.00,107.16 403.08,114.03 403.16,121.59 403.25,125.88 403.33,124.75 403.42,118.53 403.50,109.28 403.58,101.48 403.67,98.73 403.75,100.91 403.84,105.23 403.92,109.78 404.01,112.40 404.09,110.51 404.17,105.42 404.26,101.67 404.34,102.12 404.43,105.69 404.51,110.73 404.60,115.41 404.68,118.07 404.76,117.32 404.85,113.06 404.93,107.25 405.02,104.37 405.10,105.56 405.18,108.00 405.27,109.55 405.35,110.94 405.44,110.90 405.52,108.09 405.61,103.70 405.69,101.22 405.77,102.12 405.86,105.53 405.94,109.53 406.03,111.40 406.11,109.47 406.20,105.28 406.28,101.62 406.36,99.23 406.45,99.68 406.53,103.63 406.62,108.68 406.70,109.90 406.78,102.11 406.87,86.68 406.95,72.52 407.04,67.45 407.12,70.91 407.21,79.54 407.29,91.61 407.37,104.61 407.46,111.20 407.54,108.71 407.63,103.88 407.71,103.30 407.80,106.66 407.88,112.72 407.96,120.50 408.05,125.96 408.13,124.59 408.22,117.18 408.30,108.70 408.39,101.34 408.47,97.43 408.55,99.58 408.64,106.35 408.72,111.59 408.81,112.72 408.89,110.66 408.97,107.09 409.06,103.21 409.14,101.69 409.23,104.94 409.31,111.56 409.40,117.03 409.48,118.99 409.56,117.75 409.65,113.80 409.73,107.86 409.82,103.75 409.90,104.46 409.99,107.33 410.07,109.40 410.15,111.15 410.24,111.82 410.32,108.47 410.41,103.22 410.49,100.91 410.57,102.54 410.66,104.70 410.74,107.60 410.83,111.42 410.91,113.39 411.00,111.33 411.08,108.21 411.16,105.76 411.25,104.74 411.33,106.44 411.42,109.69 411.50,110.52 411.59,102.50 411.67,87.41 411.75,73.81 411.84,68.13 411.92,69.13 412.01,76.77 412.09,89.26 412.17,101.93 412.26,108.63 412.34,108.63 412.43,105.83 412.51,104.63 412.60,107.18 412.68,113.63 412.76,120.76 412.85,124.16 412.93,122.42 413.02,116.54 413.10,108.69 413.19,101.00 413.27,97.23 413.35,99.27 413.44,104.82 413.52,108.56 413.61,109.95 413.69,109.71 413.77,106.91 413.86,102.98 413.94,102.74 414.03,106.84 414.11,111.71 414.20,115.83 414.28,118.95 414.36,119.06 414.45,114.60 414.53,109.36 414.62,106.59 414.70,105.93 414.79,106.69 414.87,109.35 414.95,111.20 415.04,109.89 415.12,107.00 415.21,104.36 415.29,102.39 415.38,101.57 415.46,103.56 415.54,107.63 415.63,111.11 415.71,112.10 415.80,111.35 415.88,109.29 415.96,106.94 416.05,106.11 416.13,107.43 416.22,109.48 416.30,109.44 416.39,102.46 416.47,88.23 416.55,74.72 416.64,69.45 416.72,71.31 416.81,77.46 416.89,88.06 416.98,100.35 417.06,107.04 417.14,106.56 417.23,104.81 417.31,105.35 417.40,108.14 417.48,113.77 417.56,120.60 417.65,123.71 417.73,122.28 417.82,118.01 417.90,110.78 417.99,102.40 418.07,98.82 418.15,101.08 418.24,104.10 418.32,105.96 418.41,108.22 418.49,108.92 418.58,106.06 418.66,103.58 418.74,104.47 418.83,107.04 418.91,111.12 419.00,116.65 419.08,120.03 419.16,119.43 419.25,116.93 419.33,113.96 419.42,109.80 419.50,106.64 419.59,107.07 419.67,109.48 419.75,109.89 419.84,108.80 419.92,107.19 420.01,104.31 420.09,101.16 420.18,100.49 420.26,102.76 420.34,106.46 420.43,109.39 420.51,111.24 420.60,112.18 420.68,111.03 420.77,108.13 420.85,106.65 420.93,108.07 421.02,110.35 421.10,110.06 421.19,102.27 421.27,88.29 421.35,76.81 421.44,72.44 421.52,72.29 421.61,75.57 421.69,86.08 421.78,99.32 421.86,105.43 421.94,104.48 422.03,104.11 422.11,105.85 422.20,108.46 422.28,113.37 422.37,119.86 422.45,123.66 422.53,122.83 422.62,118.08 422.70,110.59 422.79,103.81 422.87,100.99 422.95,101.37 423.04,102.81 423.12,105.56 423.21,108.48 423.29,108.19 423.38,105.00 423.46,103.26 423.54,105.44 423.63,108.79 423.71,112.24 423.80,116.02 423.88,120.21 423.97,121.38 424.05,118.13 424.13,113.51 424.22,110.80 424.30,109.37 424.39,108.51 424.47,108.86 424.55,109.65 424.64,108.95 424.72,106.41 424.81,103.42 424.89,100.89 424.98,100.57 425.06,102.90 425.14,106.05 425.23,108.27 425.31,110.37 425.40,112.00 425.48,111.02 425.57,108.24 425.65,107.48 425.73,109.23 425.82,110.67 425.90,109.71 425.99,102.83 426.07,90.46 426.15,79.49 426.24,74.87 426.32,73.94 426.41,76.71 426.49,85.31 426.58,95.44 426.66,99.98 426.74,100.48 426.83,101.40 426.91,103.12 427.00,106.48 427.08,113.08 427.17,119.60 427.25,122.50 427.33,122.60 427.42,119.87 427.50,113.27 427.59,106.38 427.67,103.76 427.76,103.54 427.84,103.95 427.92,105.78 428.01,107.35 428.09,105.78 428.18,103.71 428.26,103.43 428.34,103.88 428.43,105.81 428.51,110.78 428.60,116.09 428.68,118.72 428.77,119.40 428.85,118.62 428.93,115.70 429.02,112.65 429.10,111.51 429.19,111.20 429.27,110.99 429.36,110.88 429.44,109.70 429.52,106.95 429.61,103.91 429.69,101.52 429.78,100.47 429.86,101.66 429.94,104.54 430.03,106.94 430.11,108.55 430.20,110.30 430.28,110.93 430.37,109.62 430.45,108.95 430.53,110.38 430.62,111.79 430.70,111.28 430.79,104.65 430.87,93.28 430.96,84.09 431.04,80.05 431.12,76.84 431.21,77.17 431.29,84.80 431.38,93.61 431.46,96.10 431.54,95.90 431.63,98.06 431.71,100.48 431.80,103.54 431.88,109.91 431.97,117.26 432.05,121.16 432.13,122.58 432.22,120.82 432.30,114.61 432.39,108.04 432.47,106.02 432.56,105.79 432.64,105.04 432.72,106.04 432.81,107.81 432.89,106.40 432.98,103.24 433.06,102.23 433.15,102.99 433.23,105.07 433.31,109.94 433.40,115.42 433.48,118.32 433.57,119.48 433.65,119.42 433.73,116.61 433.82,113.72 433.90,113.66 433.99,113.62 434.07,112.29 434.16,112.17 434.24,111.89 434.32,107.97 434.41,103.42 434.49,101.90 434.58,101.44 434.66,100.89 434.75,103.05 434.83,106.54 434.91,107.68 435.00,108.00 435.08,108.85 435.17,108.21 435.25,107.50 435.33,109.55 435.42,111.99 435.50,110.70 435.59,104.59 435.67,95.82 435.76,87.87 435.84,82.17 435.92,79.50 436.01,80.45 436.09,85.55 436.18,90.28 436.26,92.74 436.35,94.00 436.43,94.29 436.51,95.93 436.60,98.48 436.68,104.54 436.77,111.67 436.85,118.59 436.93,121.06 437.02,117.79 437.10,112.81 437.19,108.88 437.27,107.68 437.36,107.99 437.44,108.96 437.52,109.34 437.61,107.44 437.69,104.86 437.78,103.88 437.86,103.11 437.95,103.08 438.03,106.57 438.11,112.18 438.20,115.65 438.28,117.13 438.37,117.83 438.45,117.06 438.53,115.10 438.62,113.92 438.70,113.66 438.79,113.28 438.87,113.42 438.96,113.25 439.04,110.46 439.12,106.41 439.21,103.93 439.29,102.31 439.38,100.90 439.46,101.38 439.55,103.88 439.63,105.87 439.71,106.50 439.80,107.06 439.88,107.11 439.97,106.54 440.05,107.19 440.14,109.37 440.22,110.59 440.30,107.91 440.39,101.29 440.47,93.73 440.56,88.16 440.64,84.70 440.72,83.14 440.81,84.82 440.89,89.05 440.98,92.08 441.06,92.04 441.15,91.39 441.23,92.27 441.31,95.12 441.40,99.99 441.48,106.05 441.57,111.62 441.65,115.83 441.74,117.66 441.82,115.98 441.90,112.40 441.99,110.48 442.07,110.83 442.16,111.21 442.24,111.12 442.32,111.56 442.41,111.17 442.49,108.65 442.58,105.74 442.66,104.46 442.75,104.68 442.83,106.67 442.91,110.25 443.00,113.25 443.08,114.78 443.17,115.79 443.25,116.05 443.34,114.99 443.42,114.35 443.50,115.27 443.59,116.34 443.67,116.44 443.76,116.32 443.84,115.39 443.92,112.59 444.01,109.26 444.09,107.40 444.18,106.20 444.26,105.21 444.35,105.46 444.43,106.43 444.51,106.44 444.60,105.69 444.68,105.14 444.77,104.54 444.85,104.68 444.94,105.84 445.02,107.05 445.10,105.41 445.19,100.94 445.27,96.35 445.36,92.75 445.44,89.16 445.53,87.16 445.61,88.68 445.69,91.06 445.78,91.62 445.86,91.01 445.95,91.02 446.03,91.27 446.11,92.26 446.20,95.01 446.28,99.50 446.37,103.99 446.45,107.69 446.54,109.91 446.62,110.16 446.70,109.24 446.79,109.20 446.87,110.01 446.96,110.58 447.04,111.49 447.13,112.81 447.21,112.85 447.29,111.05 447.38,109.46 447.46,108.39 447.55,107.67 447.63,108.10 447.71,110.25 447.80,112.37 447.88,113.37 447.97,113.86 448.05,114.44 448.14,114.33 448.22,113.67 448.30,113.81 448.39,115.23 448.47,116.41 448.56,116.24 448.64,115.41 448.73,114.41 448.81,112.86 448.89,110.34 448.98,108.57 449.06,108.04 449.15,107.96 449.23,107.70 449.31,107.65 449.40,106.72 449.48,104.89 449.57,103.93 449.65,103.80 449.74,103.35 449.82,103.27 449.90,103.29 449.99,100.61 450.07,96.16 450.16,92.98 450.24,90.75 450.33,88.49 450.41,88.64 450.49,90.71 450.58,91.31 450.66,90.70 450.75,91.11 450.83,91.43 450.91,91.20 451.00,93.27 451.08,97.71 451.17,101.33 451.25,103.72 451.34,106.41 451.42,108.13 451.50,107.81 451.59,107.62 451.67,108.71 451.76,109.97 451.84,111.22 451.93,112.65 452.01,113.07 452.09,112.32 452.18,111.51 452.26,110.87 452.35,110.14 452.43,110.22 452.52,111.47 452.60,113.08 452.68,114.17 452.77,114.58 452.85,114.74 452.94,114.78 453.02,114.63 453.10,114.50 453.19,115.20 453.27,116.16 453.36,116.47 453.44,116.10 453.53,115.57 453.61,114.53 453.69,112.72 453.78,111.15 453.86,110.62 453.95,110.27 454.03,109.51 454.12,108.91 454.20,108.53 454.28,107.58 454.37,106.20 454.45,105.51 454.54,105.19 454.62,104.60 454.70,102.57 454.79,99.36 454.87,96.03 454.96,93.44 455.04,91.38 455.13,90.10 455.21,90.02 455.29,90.55 455.38,90.56 455.46,90.06 455.55,89.98 455.63,90.46 455.72,91.73 455.80,94.05 455.88,97.01 455.97,99.50 456.05,101.47 456.14,102.99 456.22,103.91 456.30,104.41 456.39,105.36 456.47,106.76 456.56,108.11 456.64,109.29 456.73,110.21 456.81,110.49 456.89,110.31 456.98,110.19 457.06,110.34 457.15,110.75 457.23,111.47 457.32,112.45 457.40,113.28 457.48,113.88 457.57,114.17 457.65,114.24 457.74,114.27 457.82,114.53 457.91,115.05 457.99,115.55 458.07,115.94 458.16,116.04 458.24,115.84 458.33,115.24 458.41,114.52 458.49,113.86 458.58,113.31 458.66,113.01 458.75,112.83 458.83,112.30 458.92,111.48 459.00,110.77 459.08,109.95 459.17,109.03 459.25,108.31 459.34,107.12 459.42,104.56 459.51,101.50 459.59,98.94 459.67,96.69 459.76,94.67 459.84,93.59 459.93,93.00 460.01,91.72 460.09,89.97 460.18,88.82 460.26,88.20 460.35,88.01 460.43,89.03 460.52,90.66 460.60,92.01 460.68,93.31 460.77,94.68 460.85,95.59 460.94,96.61 461.02,98.30 461.11,100.14 461.19,102.01 461.27,103.94 461.36,105.47 461.44,106.65 461.53,107.77 461.61,108.58 461.69,109.16 461.78,110.04 461.86,111.21 461.95,112.08 462.03,112.77 462.12,113.62 462.20,114.17 462.28,114.22 462.37,114.29 462.45,114.33 462.54,114.39 462.62,114.88 462.71,115.45 462.79,115.57 462.87,115.54 462.96,115.50 463.04,115.00 463.13,114.32 463.21,113.93 463.29,113.83 463.38,113.75 463.46,113.65 463.55,113.33 463.63,112.75 463.72,111.91 463.80,111.07 463.88,110.44 463.97,109.96 464.05,109.57 464.14,108.34 464.22,106.02 464.31,103.39 464.39,100.96 464.47,98.59 464.56,96.80 464.64,95.91 464.73,95.18 464.81,93.96 464.90,92.66 464.98,91.45 465.06,90.42 465.15,90.25 465.23,90.91 465.32,91.90 465.40,93.19 465.48,94.65 465.57,95.70 465.65,96.45 465.74,97.50 465.82,98.80 465.91,100.16 465.99,101.74 466.07,103.51 466.16,105.11 466.24,106.38 466.33,107.39 466.41,108.10 466.50,108.66 466.58,109.39 466.66,110.28 466.75,111.08 466.83,112.10 466.92,113.07 467.00,113.43 467.08,113.40 467.17,113.47 467.25,113.48 467.34,113.45 467.42,113.80 467.51,114.32 467.59,114.52 467.67,114.45 467.76,114.22 467.84,113.73 467.93,113.12 468.01,112.76 468.10,112.75 468.18,112.71 468.26,112.55 468.35,112.35 468.43,111.89 468.52,111.09 468.60,110.41 468.68,110.01 468.77,109.65 468.85,109.09 468.94,107.88 469.02,105.78 469.11,103.59 469.19,101.77 469.27,100.05 469.36,98.50 469.44,97.47 469.53,96.51 469.61,95.13 469.70,93.63 469.78,92.49 469.86,91.83 469.95,91.62 470.03,91.94 470.12,92.33 470.20,92.82 470.28,93.53 470.37,94.28 470.45,94.87 470.54,95.81 470.62,97.11 470.71,98.42 470.79,99.86 470.87,101.43 470.96,102.88 471.04,104.28 471.13,105.67 471.21,106.63 471.30,107.63 471.38,108.90 471.46,110.20 471.55,111.33 471.63,112.52 471.72,113.39 471.80,113.81 471.89,114.16 471.97,114.58 472.05,114.80 472.14,115.07 472.22,115.74 472.31,116.07 472.39,115.73 472.47,115.41 472.56,115.32 472.64,114.74 472.73,114.20 472.81,114.17 472.90,114.05 472.98,113.48 473.06,113.08 473.15,112.63 473.23,111.77 473.32,111.06 473.40,110.80 473.49,110.33 473.57,109.75 473.65,108.87 473.74,106.87 473.82,104.51 473.91,102.87 473.99,101.36 474.07,99.69 474.16,98.68 474.24,97.77 474.33,96.34 474.41,94.82 474.50,93.47 474.58,92.28 474.66,91.94 474.75,92.26 474.83,92.35 474.92,92.51 475.00,93.22 475.09,93.83 475.17,93.95 475.25,94.43 475.34,95.47 475.42,96.57 475.51,97.80 475.59,99.31 475.67,100.73 475.76,102.05 475.84,103.21 475.93,103.99 476.01,104.85 476.10,106.16 476.18,107.51 476.26,108.74 476.35,110.00 476.43,111.12 476.52,111.83 476.60,112.15 476.69,112.37 476.77,112.80 476.85,113.56 476.94,114.27 477.02,114.71 477.11,114.92 477.19,115.05 477.28,114.87 477.36,114.46 477.44,114.23 477.53,114.23 477.61,114.28 477.70,114.39 477.78,114.27 477.86,113.75 477.95,113.36 478.03,112.91 478.12,112.25 478.20,111.86 478.29,111.85 478.37,111.57 478.45,110.63 478.54,108.85 478.62,106.66 478.71,104.97 478.79,103.63 478.88,102.14 478.96,101.01 479.04,100.23 479.13,98.96 479.21,97.33 479.30,95.84 479.38,94.72 479.46,94.18 479.55,94.18 479.63,94.27 479.72,94.35 479.80,94.66 479.89,94.97 479.97,95.19 480.05,95.50 480.14,96.23 480.22,97.25 480.31,98.35 480.39,99.54 480.48,100.91 480.56,102.14 480.64,103.06 480.73,103.88 480.81,104.76 480.90,105.75 480.98,106.89 481.06,108.20 481.15,109.43 481.23,110.42 481.32,110.98 481.40,111.29 481.49,111.59 481.57,112.04 481.65,112.60 481.74,113.22 481.82,113.75 481.91,114.13 481.99,114.18 482.08,113.83 482.16,113.52 482.24,113.50 482.33,113.53 482.41,113.48 482.50,113.54 482.58,113.56 482.66,113.20 482.75,112.64 482.83,112.15 482.92,111.70 483.00,111.42 483.09,111.33 483.17,111.12 483.25,110.28 483.34,108.68 483.42,106.88 483.51,105.40 483.59,104.08 483.68,102.92 483.76,102.16 483.84,101.37 483.93,100.12 484.01,98.80 484.10,97.54 484.18,96.40 484.27,95.96 484.35,96.08 484.43,96.03 484.52,96.05 484.60,96.33 484.69,96.49 484.77,96.52 484.85,96.78 484.94,97.34 485.02,98.13 485.11,99.16 485.19,100.25 485.28,101.28 485.36,102.24 485.44,103.09 485.53,103.79 485.61,104.46 485.70,105.36 485.78,106.54 485.87,107.74 485.95,108.83 486.03,109.65 486.12,110.15 486.20,110.50 486.29,110.80 486.37,111.19 486.45,111.89 486.54,112.65 486.62,113.12 486.71,113.35 486.79,113.34 486.88,113.11 486.96,112.94 487.04,112.90 487.13,112.94 487.21,113.09 487.30,113.18 487.38,112.97 487.47,112.64 487.55,112.26 487.63,111.74 487.72,111.28 487.80,111.15 487.89,111.11 487.97,110.92 488.05,110.20 488.14,108.69 488.22,107.06 488.31,105.88 488.39,104.75 488.48,103.64 488.56,103.02 488.64,102.41 488.73,101.31 488.81,99.93 488.90,98.71 488.98,97.81 489.07,97.48 489.15,97.38 489.23,97.27 489.32,97.34 489.40,97.63 489.49,97.59 489.57,97.38 489.66,97.58 489.74,98.18 489.82,98.86 489.91,99.64 489.99,100.57 490.08,101.46 490.16,102.36 490.24,103.00 490.33,103.45 490.41,104.14 490.50,105.19 490.58,106.13 490.67,107.15 490.75,108.24 490.83,108.99 490.92,109.33 491.00,109.69 491.09,110.10 491.17,110.54 491.26,111.21 491.34,111.90 491.42,112.36 491.51,112.58 491.59,112.65 491.68,112.45 491.76,112.28 491.84,112.33 491.93,112.54 492.01,112.65 492.10,112.65 492.18,112.56 492.27,112.33 492.35,111.91 492.43,111.44 492.52,111.10 492.60,110.95 492.69,110.83 492.77,110.62 492.86,109.96 492.94,108.52 493.02,106.99 493.11,105.84 493.19,104.75 493.28,103.76 493.36,103.19 493.44,102.50 493.53,101.45 493.61,100.33 493.70,99.22 493.78,98.26 493.87,98.03 493.95,98.10 494.03,98.02 494.12,98.09 494.20,98.33 494.29,98.33 494.37,98.24 494.46,98.54 494.54,99.05 494.62,99.69 494.71,100.53 494.79,101.43 494.88,102.18 494.96,102.93 495.04,103.56 495.13,104.06 495.21,104.70 495.30,105.61 495.38,106.51 495.47,107.41 495.55,108.24 495.63,108.72 495.72,109.15 495.80,109.43 495.89,109.80 495.97,110.16 496.06,110.64 496.14,111.23 496.22,111.72 496.31,111.89 496.39,111.80 496.48,111.72 496.56,111.71 496.65,111.78 496.73,111.88 496.81,111.94 496.90,111.91 496.98,111.66 497.07,111.28 497.15,110.99 497.23,110.87 497.32,110.73 497.40,110.56 497.49,110.37 497.57,109.75 497.66,108.52 497.74,107.36 497.82,106.53 497.91,105.70 497.99,104.96 498.08,104.38 498.16,103.63 498.25,102.71 498.33,101.83 498.41,100.96 498.50,100.39 498.58,100.29 498.67,100.19 498.75,99.97 498.83,100.05 498.92,100.15 499.00,100.01 499.09,100.15 499.17,100.54 499.26,100.89 499.34,101.47 499.42,102.15 499.51,102.64 499.59,103.30 499.68,104.08 499.76,104.47 499.85,104.90 499.93,105.80 500.01,106.63 500.10,107.24 500.18,107.96 500.27,108.60 500.35,108.98 500.43,109.35 500.52,109.68 500.60,110.05 500.69,110.64 500.77,111.12 500.86,111.28 500.94,111.45 501.02,111.57 501.11,111.47 501.19,111.44 501.28,111.50 501.36,111.57 501.45,111.68 501.53,111.59 501.61,111.29 501.70,111.16 501.78,110.94 501.87,110.56 501.95,110.48 502.04,110.45 502.12,110.15 502.20,109.81 502.29,109.05 502.37,107.87 502.46,107.10 502.54,106.57 502.62,105.73 502.71,105.06 502.79,104.65 502.88,103.89 502.96,102.93 503.05,102.20 503.13,101.52 503.21,101.07 503.30,101.10 503.38,101.04 503.47,100.73 503.55,100.74 503.64,100.89 503.72,100.71 503.80,100.79 503.89,101.23 503.97,101.62 504.06,102.13 504.14,102.81 504.22,103.23 504.31,103.71 504.39,104.38 504.48,104.80 504.56,105.23 504.65,106.02 504.73,106.79 504.81,107.40 504.90,108.09 504.98,108.62 505.07,108.94 505.15,109.30 505.24,109.67 505.32,109.99 505.40,110.45 505.49,110.91 505.57,111.13 505.66,111.20 505.74,111.22 505.82,111.15 505.91,111.11 505.99,111.14 506.08,111.21 506.16,111.27 506.25,111.19 506.33,110.96 506.41,110.70 506.50,110.49 506.58,110.25 506.67,110.08 506.75,110.02 506.84,109.95 506.92,109.59 507.00,108.80 507.09,107.93 507.17,107.31 507.26,106.73 507.34,106.07 507.42,105.60 507.51,105.23 507.59,104.60 507.68,103.77 507.76,103.05 507.85,102.52 507.93,102.28 508.01,102.21 508.10,102.05 508.18,101.92 508.27,102.02 508.35,101.96 508.44,101.79 508.52,101.92 508.60,102.30 508.69,102.63 508.77,103.07 508.86,103.56 508.94,103.96 509.03,104.40 509.11,104.88 509.19,105.23 509.28,105.66 509.36,106.35 509.45,106.98 509.53,107.51 509.61,108.07 509.70,108.52 509.78,108.78 509.87,109.11 509.95,109.46 510.04,109.75 510.12,110.14 510.20,110.62 510.29,110.79 510.37,110.78 510.46,110.85 510.54,110.85 510.63,110.79 510.71,110.90 510.79,110.97 510.88,110.91 510.96,110.93 511.05,110.83 511.13,110.46 511.21,110.19 511.30,110.13 511.38,110.03 511.47,109.88 511.55,109.77 511.64,109.48 511.72,108.73 511.80,107.88 511.89,107.17 511.97,106.52 512.06,105.96 512.14,105.58 512.23,105.03 512.31,104.24 512.39,103.52 512.48,102.81 512.56,102.15 512.65,101.87 512.73,101.84 512.81,101.68 512.90,101.54 512.98,101.49 513.07,101.34 513.15,101.26 513.24,101.49 513.32,101.78 513.40,102.11 513.49,102.63 513.57,103.16 513.66,103.50 513.74,103.95 513.83,104.53 513.91,104.99 513.99,105.51 514.08,106.24 514.16,106.91 514.25,107.50 514.33,108.15 514.42,108.65 514.50,108.97 514.58,109.34 514.67,109.79 514.75,110.20 514.84,110.62 514.92,111.02 515.00,111.24 515.09,111.29 515.17,111.33 515.26,111.29 515.34,111.28 515.43,111.38 515.51,111.46 515.59,111.42 515.68,111.27 515.76,111.02 515.85,110.74 515.93,110.52 516.02,110.31 516.10,110.18 516.18,110.06 516.27,109.71 516.35,109.03 516.44,108.28 516.52,107.60 516.60,107.02 516.69,106.50 516.77,106.03 516.86,105.54 516.94,104.98 517.03,104.31 517.11,103.64 517.19,103.16 517.28,102.91 517.36,102.78 517.45,102.65 517.53,102.56 517.62,102.48 517.70,102.45 517.78,102.46 517.87,102.53 517.95,102.77 518.04,103.14 518.12,103.50 518.20,103.86 518.29,104.30 518.37,104.75 518.46,105.13 518.54,105.51 518.63,105.98 518.71,106.47 518.79,106.99 518.88,107.54 518.96,108.01 519.05,108.34 519.13,108.68 519.22,108.97 519.30,109.16 519.38,109.45 519.47,109.87 519.55,110.11 519.64,110.22 519.72,110.34 519.80,110.34 519.89,110.27 519.97,110.27 520.06,110.30 520.14,110.31 520.23,110.35 520.31,110.27 520.39,110.03 520.48,109.82 520.56,109.73 520.65,109.60 520.73,109.44 520.82,109.37 520.90,109.20 520.98,108.69 521.07,108.11 521.15,107.66 521.24,107.21 521.32,106.82 521.41,106.50 521.49,106.11 521.57,105.66 521.66,105.23 521.74,104.74 521.83,104.33 521.91,104.17 521.99,104.12 522.08,103.98 522.16,103.88 522.25,103.88 522.33,103.86 522.42,103.83 522.50,103.92 522.58,104.10 522.67,104.36 522.75,104.67 522.84,104.93 522.92,105.22 523.01,105.58 523.09,105.93 523.17,106.21 523.26,106.54 523.34,106.98 523.43,107.45 523.51,107.84 523.59,108.19 523.68,108.52 523.76,108.82 523.85,109.05 523.93,109.25 524.02,109.52 524.10,109.84 524.18,110.05 524.27,110.15 524.35,110.22 524.44,110.24 524.52,110.22 524.61,110.22 524.69,110.23 524.77,110.23 524.86,110.24 524.94,110.13 525.03,109.93 525.11,109.76 525.19,109.65 525.28,109.50 525.36,109.36 525.45,109.28 525.53,109.07 525.62,108.60 525.70,108.11 525.78,107.68 525.87,107.26 525.95,106.89 526.04,106.59 526.12,106.21 526.21,105.77 526.29,105.36 526.37,104.91 526.46,104.54 526.54,104.37 526.63,104.30 526.71,104.17 526.80,104.07 526.88,104.02 526.96,103.98 527.05,103.96 527.13,104.07 527.22,104.25 527.30,104.45 527.38,104.72 527.47,105.02 527.55,105.31 527.64,105.66 527.72,106.05 527.81,106.39 527.89,106.75 527.97,107.20 528.06,107.67 528.14,108.10 528.23,108.53 528.31,108.91 528.40,109.20 528.48,109.46 528.56,109.75 528.65,110.03 528.73,110.29 528.82,110.55 528.90,110.70 528.98,110.74 529.07,110.73 529.15,110.73 529.24,110.70 529.32,110.69 529.41,110.69 529.49,110.59 529.57,110.41 529.66,110.24 529.74,110.02 529.83,109.80 529.91,109.63 530.00,109.48 530.08,109.21 530.16,108.80 530.25,108.34 530.33,107.91 530.42,107.51 530.50,107.14 530.58,106.80 530.67,106.44 530.75,106.06 530.84,105.69 530.92,105.32 531.01,105.01 531.09,104.88 531.17,104.76 531.26,104.61 531.34,104.52 531.43,104.52 531.51,104.49 531.60,104.50 531.68,104.62 531.76,104.78 531.85,104.94 531.93,105.16 532.02,105.40 532.10,105.65 532.18,105.98 532.27,106.30 532.35,106.57 532.44,106.86 532.52,107.23 532.61,107.58 532.69,107.91 532.77,108.24 532.86,108.54 532.94,108.79 533.03,109.02 533.11,109.20 533.20,109.40 533.28,109.63 533.36,109.81 533.45,109.89 533.53,109.93 533.62,109.95 533.70,109.95 533.79,109.94 533.87,109.91 533.95,109.88 534.04,109.82 534.12,109.70 534.21,109.55 534.29,109.40 534.37,109.28 534.46,109.16 534.54,109.02 534.63,108.82 534.71,108.54 534.80,108.26 534.88,108.00 534.96,107.73 535.05,107.50 535.13,107.30 535.22,107.04 535.30,106.77 535.39,106.56 535.47,106.34 535.55,106.17 535.64,106.07 535.72,105.99 535.81,105.89 535.89,105.85 535.97,105.83 536.06,105.81 536.14,105.85 536.23,105.95 536.31,106.02 536.40,106.13 536.48,106.29 536.56,106.43 536.65,106.59 536.73,106.79 536.82,106.98 536.90,107.17 536.99,107.39 537.07,107.60 537.15,107.79 537.24,108.01 537.32,108.21 537.41,108.37 537.49,108.54 537.57,108.71 537.66,108.85 537.74,108.98 537.83,109.10 537.91,109.19 538.00,109.25 538.08,109.31 538.16,109.35 538.25,109.36 538.33,109.39 538.42,109.39 538.50,109.35 538.59,109.31 538.67,109.27 538.75,109.21 538.84,109.14 538.92,109.07 539.01,108.93 539.09,108.77 539.18,108.63 539.26,108.44 539.34,108.24 539.43,108.09 539.51,107.93 539.60,107.71 539.68,107.51 539.76,107.33 539.85,107.14 539.93,106.99 540.02,106.89 540.10,106.76 540.19,106.64 540.27,106.58 540.35,106.50 540.44,106.43 540.52,106.42 540.61,106.43 540.69,106.44 540.78,106.49 540.86,106.56 540.94,106.61 541.03,106.69 541.11,106.82 541.20,106.93 541.28,107.05 541.36,107.23 541.45,107.40 541.53,107.55 541.62,107.72 541.70,107.90 541.79,108.03 541.87,108.19 541.95,108.38 542.04,108.54 542.12,108.68 542.21,108.84 542.29,108.97 542.38,109.06 542.46,109.17 542.54,109.27 542.63,109.33 542.71,109.40 542.80,109.47 542.88,109.49 542.96,109.50 543.05,109.51 543.13,109.49 543.22,109.45 543.30,109.44 543.39,109.40 543.47,109.30 543.55,109.20 543.64,109.08 543.72,108.93 543.81,108.79 543.89,108.67 543.98,108.52 544.06,108.36 544.14,108.21 544.23,108.03 544.31,107.84 544.40,107.69 544.48,107.55 544.56,107.40 544.65,107.28 544.73,107.18 544.82,107.04 544.90,106.93 544.99,106.86 545.07,106.78 545.15,106.72 545.24,106.71 545.32,106.71 545.41,106.69 545.49,106.71 545.58,106.75 545.66,106.78 545.74,106.83 545.83,106.92 545.91,107.00 546.00,107.09 546.08,107.21 546.17,107.32 546.25,107.42 546.33,107.55 546.42,107.68 546.50,107.74 546.59,107.84 546.67,107.99 546.75,108.12 546.84,108.22 546.92,108.34 547.01,108.45 547.09,108.52 547.18,108.69 547.26,108.79 547.34,108.85 547.43,108.93 547.51,108.96 547.60,108.98 547.68,109.02 547.77,109.03 547.85,109.03 547.93,109.03 548.02,108.99 548.10,108.93 548.19,108.88 548.27,108.82 548.35,108.73 548.44,108.67 548.52,108.59 548.61,108.48 548.69,108.38 548.78,108.27 548.86,108.16 548.94,108.06 549.03,107.97 549.11,107.88 549.20,107.78 549.28,107.69 549.37,107.60 549.45,107.51 549.53,107.44 549.62,107.38 549.70,107.33 549.79,107.29 549.87,107.26 549.95,107.22 550.04,107.21 550.12,107.20 550.21,107.20 550.29,107.22 550.38,107.25 550.46,107.27 550.54,107.31 550.63,107.36 550.71,107.40 550.80,107.45 550.88,107.52 550.97,107.59 551.05,107.65 551.13,107.73 551.22,107.80 551.30,107.87 551.39,107.95 551.47,108.01 551.55,108.08 551.64,108.15 551.72,108.22 551.81,108.29 551.89,108.35 551.98,108.41 552.06,108.45 552.14,108.51 552.23,108.56 552.31,108.60 552.40,108.60 552.48,108.60 552.57,108.60 552.65,108.58 552.73,108.56 552.82,108.56 552.90,108.54 552.99,108.48 553.07,108.43 553.16,108.37 553.24,108.29 553.32,108.24 553.41,108.20 553.49,108.13 553.58,108.06 553.66,108.02 553.74,107.95 553.83,107.87 553.91,107.83 554.00,107.77 554.08,107.72 554.17,107.68 554.25,107.64 554.33,107.59 554.42,107.56 554.50,107.53 554.59,107.50 554.67,107.48 554.76,107.48 554.84,107.47 554.92,107.45 555.01,107.46 555.09,107.47 555.18,107.46 555.26,107.48 555.34,107.51 555.43,107.53 555.51,107.56 555.60,107.60 555.68,107.62 555.77,107.65 555.85,107.70 555.93,107.73 556.02,107.77 556.10,107.81 556.19,107.86 556.27,107.91 556.36,107.95 556.44,107.99 556.52,108.03 556.61,108.08 556.69,108.12 556.78,108.15 556.86,108.17 556.94,108.18 557.03,108.21 557.11,108.22 557.20,108.23 557.28,108.25 557.37,108.26 557.45,108.25 557.53,108.24 557.62,108.24 557.70,108.22 557.79,108.22 557.87,108.22 557.96,108.20 558.04,108.18 558.12,108.18 558.21,108.15 558.29,108.12 558.38,108.12 558.46,108.11 558.55,108.09 558.63,108.08 558.71,108.07 558.80,108.05 558.88,108.04 558.97,108.03 559.05,108.02 559.13,108.01 559.22,108.02 559.30,108.01 559.39,108.00 559.47,108.00 559.56,108.00 559.64,108.00 559.72,108.00 559.81,108.00 559.89,108.02 559.98,108.03 560.06,108.04 560.15,108.05 560.23,108.05 560.31,108.07 560.40,108.08 560.48,108.09 560.57,108.11 560.65,108.13 560.73,108.14 560.82,108.15 560.90,108.17 560.99,108.18 561.07,108.20 561.16,108.21 561.24,108.22 561.32,108.21 561.41,108.21 561.49,108.22 561.58,108.22 561.66,108.22 561.75,108.22 561.83,108.22 561.91,108.21 562.00,108.20 562.08,108.19 562.17,108.18 562.25,108.18 562.33,108.18 562.42,108.18 562.50,108.17 562.59,108.17 562.67,108.15 562.76,108.15 562.84,108.15 562.92,108.14 563.01,108.14 563.09,108.14 563.18,108.13 563.26,108.13 563.35,108.13 563.43,108.12 563.51,108.12 563.60,108.12 563.68,108.13 563.77,108.12 563.85,108.12 563.93,108.13 564.02,108.12 564.10,108.12 564.19,108.13 564.27,108.13 564.36,108.14 564.44,108.15 564.52,108.15 564.61,108.15 564.69,108.16 564.78,108.16 564.86,108.17 564.95,108.18 565.03,108.19 565.11,108.20 565.20,108.20 565.28,108.21 565.37,108.21 565.45,108.22 565.54,108.23 565.62,108.22 565.70,108.22 565.79,108.22 565.87,108.22 565.96,108.22 566.04,108.22 566.12,108.22 566.21,108.21 566.29,108.21 566.38,108.21 566.46,108.21 566.55,108.21 566.63,108.21 566.71,108.21 566.80,108.20 566.88,108.21 566.97,108.20 567.05,108.20 567.14,108.20 567.22,108.20 567.30,108.20 567.39,108.21 567.47,108.21 567.56,108.21 567.64,108.21 567.72,108.21 567.81,108.22 567.89,108.22 567.98,108.22 568.06,108.22 568.15,108.23 568.23,108.23 568.31,108.23 568.40,108.23 568.48,108.23 568.57,108.24 568.65,108.25 568.74,108.25 568.82,108.26 568.90,108.27 568.99,108.26 569.07,108.26 569.16,108.26 569.24,108.27 569.32,108.28 569.41,108.28 569.49,108.28 569.58,108.28 569.66,108.28 569.75,108.28 569.83,108.28 569.91,108.28 570.00,108.28 570.08,108.29 570.17,108.30 570.25,108.29 570.34,108.29 570.42,108.29 570.50,108.28 570.59,108.29 570.67,108.29 570.76,108.29 570.84,108.29 570.93,108.29 571.01,108.29 571.09,108.29 571.18,108.28 571.26,108.28 571.35,108.28 571.43,108.28 571.51,108.27 571.60,108.28 571.68,108.28 571.77,108.27 571.85,108.27 571.94,108.27 572.02,108.27 572.10,108.27 572.19,108.27 572.27,108.27 572.36,108.27 572.44,108.27 572.53,108.27 572.61,108.26 572.69,108.27 572.78,108.27 572.86,108.27 572.95,108.27 573.03,108.27 573.11,108.28 573.20,108.27 573.28,108.27 573.37,108.27 573.45,108.27 573.54,108.27 573.62,108.28 573.70,108.29 573.79,108.29 573.87,108.30 573.96,108.29 574.04,108.30 574.13,108.30 574.21,108.30 574.29,108.31 574.38,108.32 574.46,108.32 574.55,108.32 574.63,108.32 574.71,108.32 574.80,108.33 574.88,108.33 574.97,108.34 575.05,108.34 575.14,108.34 575.22,108.35 575.30,108.34 575.39,108.35 575.47,108.36 575.56,108.36 575.64,108.37 575.73,108.37 575.81,108.37 575.89,108.37 575.98,108.37 576.06,108.37 576.15,108.38 576.23,108.39 576.31,108.39 576.40,108.40 576.48,108.40 576.57,108.40 576.65,108.39 576.74,108.39 576.82,108.40 576.90,108.40 576.99,108.40 577.07,108.41 577.16,108.41 577.24,108.41 577.33,108.41 577.41,108.41 577.49,108.41 577.58,108.42 577.66,108.42 577.75,108.42 577.83,108.43 577.92,108.43 578.00,108.43 578.08,108.43 578.17,108.43 578.25,108.43 578.34,108.43 578.42,108.44 578.50,108.45 578.59,108.45 578.67,108.45 578.76,108.45 578.84,108.45 578.93,108.45 579.01,108.45 579.09,108.45 579.18,108.47 579.26,108.47 579.35,108.47 579.43,108.47 579.52,108.47 579.60,108.46 579.68,108.47 579.77,108.48 579.85,108.48 579.94,108.48 580.02,108.48 580.10,108.48 580.19,108.48 580.27,108.48 580.36,108.48 580.44,108.49 580.53,108.49 580.61,108.48 580.69,108.48 580.78,108.48 580.86,108.49 580.95,108.49 581.03,108.49 581.12,108.49 581.20,108.49 581.28,108.49 581.37,108.49 581.45,108.49 581.54,108.50 581.62,108.50 581.70,108.50 581.79,108.49 581.87,108.49 581.96,108.49 582.04,108.50 582.13,108.50 582.21,108.49 582.29,108.50 582.38,108.50 582.46,108.50 582.55,108.50 582.63,108.49 582.72,108.48 582.80,108.48 582.88,108.49 582.97,108.49 583.05,108.48 583.14,108.49 583.22,108.48 583.31,108.48 583.39,108.48 583.47,108.48 583.56,108.48 583.64,108.47 583.73,108.47 583.81,108.48 583.89,108.48 583.98,108.47 584.06,108.47 584.15,108.47 584.23,108.47 584.32,108.48 584.40,108.48 584.48,108.48 584.57,108.48 584.65,108.48 584.74,108.48 584.82,108.48 584.91,108.48 584.99,108.48 585.07,108.48 585.16,108.48 585.24,108.49 585.33,108.48 585.41,108.47 585.49,108.49 585.58,108.48 585.66,108.47 585.75,108.47 585.83,108.48 585.92,108.47";
const B1_INIT=[1,-2,2,1,0,0,0,2,-1,0,0,2,-1,0,6,1];
const B1_SLIDERS={0:['偏置',-2,2],1:['输入',-4,4],2:['偏移',0,4],7:['时刻',0,4],11:['线索乙',0,5],12:['输入',-3,3],14:['图块',1,16]};

function drawBook1(ii,sel){
const blue='#1D56D8',teal='#087A6A',ink='#0F172A',muted='#475569',grid='#E2E8F0',orange='#B45309',white='#FFFFFF';
const catImg=assetUrl('ch3_01_cat_face');
const streetCrop=assetUrl('trial_pose_pedestrian');
const [id,name]=B1_DATA[ii];
let s='',note='';
const text=(x,y,t,c=ink,z=20,anchor='middle',wt=600)=>s+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="'+z+'" font-weight="'+wt+'">'+t+'</text>';
const path=(d,c=muted,w=2,dash='')=>s+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/>';
const rect=(x,y,w,h,c,r=0)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(x,y,c=blue,r=7)=>s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="2.5"/>';
const line=(x,y,xx,yy,c,w,d)=>path('M'+x+' '+y+'L'+xx+' '+yy,c,w,d);
const pts=(arr,c)=>path('M'+arr.map(x=>x.join(' ')).join('L'),c,4);
const arrow=(x,y,xx,c)=>{line(x,y,xx,y,c,2.8);const sign=Math.sign(xx-x);path('M'+(xx-sign*10)+' '+(y-6)+'L'+xx+' '+y+'L'+(xx-sign*10)+' '+(y+6),c,2.8)};

if(ii===0){
const X=v=>298+56*v,Y=v=>204-36*v;
for(let k=-4;k<=4;k++){line(X(-4),Y(k),X(4),Y(k),k?grid:muted,k?1:2);line(X(k),Y(4),X(k),Y(-4),k?grid:muted,k?1:2);if(k!==0&&k%2===0){text(X(k),371,k,muted,18);text(55,Y(k)+6,k,muted,18)}}
text(28,33,'激活前分数',muted,19,'start');text(598,372,'加权和',muted,19,'end');line(X(-4),Y(-4),X(4),Y(4),muted,2.6,'7 8');
const l=Math.max(-4,-4-sel),r=Math.min(4,4-sel);line(X(l),Y(l+sel),X(r),Y(r+sel),blue,4);
if(sel)line(X(0),Y(0),X(0),Y(sel),teal,5);dot(X(0),Y(sel),teal,8);
text(X(0)-14,Y(sel)-10,'偏置 '+(sel>0?'+':'')+sel,teal,20,'end');if(sel!==0){dot(X(-sel),Y(0),orange);text(X(-sel)+12,Y(0)+28,'过零处 '+(-sel),orange,18,'start')}
note='加权和是 0 时，分数就是 '+sel+'。整条线'+(sel>0?'上移 '+sel+' 格。':sel<0?'下移 '+(-sel)+' 格。':'经过原点。');
}else if(ii===1){
const x=v=>312+62*v,y=v=>300-58*v;
for(let k=0;k<=4;k++){line(x(-4),y(k),x(4),y(k),k?grid:muted,1.6);if(k)text(x(0)-13,y(k)+6,k,muted,17,'end')}
line(x(0),40,x(0),320,muted);text(36,41,'输出',muted,20,'start');text(592,370,'输入',muted,19,'end');
for(let k=-4;k<=4;k++)text(x(k),331,k,muted,18);
line(x(-4),y(0),x(0),y(0),blue,6);line(x(0),y(0),x(4),y(4),teal,6);
const cur=Math.max(0,sel);if(cur)path('M'+x(sel)+' 300V'+y(cur)+'H312',orange,2,'5 6');dot(x(sel),y(cur),orange,10);text(163,258,'负数归零',blue,21);text(500,254,'正数照传',teal,21);
note='输入 '+sel+'，传给下一层的是 '+cur+'。';
}else if(ii===2){
const n=3*(4-sel),u=24-n;
for(const j of [0,1]){
const X=33+j*310,y=108,d=31;
text(X+124,62,j?'合起来只数一次':'只数重合处',j?teal:blue,22);
for(let c=0;c<8;c++)for(let r=0;r<3;r++){
const l=c<4,p=c>=sel&&c<sel+4,z=j?l||p:l&&p;
rect(X+c*d+1,y+r*d+1,d-2,d-2,z?(j?'#96e2d0':'#8fbaff'):(l||p?'#d6e1f1':'#edf2fa'),2)
}
path('M'+X+' '+y+'h124v93h-124z',ink,2.5);path('M'+(X+sel*d)+' '+y+'h124v93h-124z',orange,3,'6 6');
text(X+124,255,(j?u:n)+' 格',j?teal:blue,31)
}
line(310,65,310,267,grid);text(310,340,n+' ÷ '+u+((100*n)%u?' ≈ ':' ＝ ')+(n/u).toFixed(2),ink,28);
note='预测框右移 '+sel+' 格。交并比约为 '+(n/u*100).toFixed(1)+'%。';
}else if(ii===3){
const d=[[3,0],[7,2],[9,9],[10,90]],xx=v=>92+450*v,yy=v=>307-233*v;
for(let k=0;k<=10;k+=2){const v=k/10;line(xx(0),yy(v),xx(1),yy(v),k?grid:muted,1.5);line(xx(v),yy(0),xx(v),yy(1),k?grid:muted,1.5);text(77,yy(v)+6,k*10+'%',muted,17,'end');text(xx(v),334,k*10+'%',muted,17)}
text(35,39,'报出的次品中，有多少是真的',blue,21,'start');text(554,375,'实际次品中，找到了多少',teal,21,'end');
const a=d.map(([tp,fp])=>[xx(tp/10),yy(tp/(tp+fp))]);pts(a,blue);a.forEach(([x,y],k)=>dot(x,y,k===sel?orange:blue,k===sel?10:6));
const [tp,fp]=d[sel],[x,y]=a[sel],sgn=sel<2?1:-1;text(x+sgn*16,y+(sel<2?-12:-8),'报出 '+(tp+fp)+' 件',orange,18,sgn>0?'start':'end');
note='召回率 '+tp+'/10 = '+tp*10+'%，精确率 '+tp+'/'+(tp+fp)+' ≈ '+(100*tp/(tp+fp)).toFixed(1)+'%。';
}else if(ii===4){
text(22,31,'波形',ink,21,'start');text(584,31,'振幅上下变化',blue,18,'end');line(86,108,586,108,grid);path(B1_WAVE,blue,1.05);
text(22,198,'语谱图',ink,21,'start');text(584,198,'浅色弱，深蓝到橙色强',teal,17,'end');
s+='<image x="86" y="214" height="118" width="500" preserveAspectRatio="none" href="'+B1_SPECTRUM+'"/>';
for(let k=0;k<=2;k++)text(76,332-k*59+5,(k*4)+' kHz',muted,16,'end');
for(const k of [0,100,200,300,371]){const x=86+500*k/371;text(x,364,k,muted,16);line(x,332,x,339,muted,1.5)}
text(68,364,'毫秒',muted,16,'end');note='声音取自本地语音样例，时长约 371 毫秒。';
}else if(ii===5||ii===6){
const task=ii===5;
text(102,46,task?'校园助手':'天气助手',blue,22);text(518,46,task?'场馆助手':'天气服务',teal,22);
for(const [x,c] of [[102,blue],[518,teal]]){dot(x,69,c);line(x,80,x,346,c,2,'4 7')}
const items=task?['发起查询 · 查操场是否空闲','任务 17 · 请补充日期','任务 17 · 查周五','任务 17 已完成 · 周五操场空闲']:['请求 · 查杭州周五的天气','响应 · 多云，最高 24 ℃'];
items.forEach((msg,i)=>{const c=i%2?teal:blue,y=(task?122:151)+i*(task?69:103);text(310,y-14,msg,c,task?19:21);arrow(i%2?518:102,y,i%2?102:518,c)});
if(!task)text(310,333,'给读者看　杭州周五多云，最高 24 ℃',ink,21);
note=task?'两次往返处理的是同一个任务。':'预报由天气服务提供，助手负责转述。';
}else if(ii===7){
const parts=['周五','下午','三点','集合。'],times=[1,2,3,4],X=n=>90+n*108;
for(let j=0;j<2;j++){const y=115+132*j,ready=j?sel>=4:sel>=1;text(37,y-54,j?'整段送出':'分块送出',muted,20,'start');
text(578,y-54,ready?(j?parts.join(''):parts.slice(0,sel).join('')):'等待中…',ready?(j?teal:blue):muted,22,'end');
line(X(0),y,X(4),y,'#d5e0ee',11);line(X(0),y,X(sel),y,j?teal:blue,9);for(const k of j?[4]:times){dot(X(k),y,k<=sel?(j?teal:blue):'#c1cee4',9)}
}
for(let n=0;n<=4;n++)text(X(n),310,n+' 秒',muted,18);text(310,361,'圆点表示读者收到文字的时刻',muted,18);note='第 '+sel+' 秒，'+(sel===0?'两边都在等待。':sel===4?'两边都已收到完整回答。':'上面先读到了一部分。');
}else if(ii===8){
text(310,48,'请用一句话向同学介绍什么是光合作用。',ink,21);
const reveal=sel>=0;
for(let j=0;j<2;j++){const x=161+298*j,c=j?teal:blue;
text(x,106,reveal?(j?'模型乙':'模型甲'):(j?'回复 B':'回复 A'),c,22);
if(j===0){
text(x,156,'植物利用阳光、水和二氧化碳',ink,18);
text(x,186,'合成养分，并放出氧气。',ink,18);
text(x,226,'直接说清原料和产物',muted,16);
if(reveal)text(x,278,'准确 · 信息完整',blue,19);
}else{
text(x,156,'绿色植物在阳光下进行的',ink,18);
text(x,186,'非常神奇且伟大的生命合成过程。',ink,18);
text(x,226,'语气很热情，未提原料和产物',muted,16);
if(reveal)text(x,278,'无事实错误 · 略偏空泛',orange,19);
}
}
line(310,82,310,298,grid);text(310,348,reveal?'已揭晓来源 · 盲测比的是清晰偏好，事实真假仍须核对':'隐藏模型名字 · 先按实用清晰度投票',ink,18);
note=reveal?'你选了「'+['回复 A','回复 B','平局','都不好'][sel]+'」。两份答复都没有事实错误，盲测记录的是表达偏好；若涉及知识真假，仍需查阅权威资料核对。':'请先选出你认为更清晰好用的一项，再揭晓两份回复的模型代号。';
}else if(ii===9){
const x=i=>100+137*i,y=n=>304-n*36,tr=[6,4,2,1],va=[5,3,4,4];
for(let k=0;k<=6;k+=2){line(80,y(k),553,y(k),k?grid:muted,1.5);text(61,y(k)+6,k,muted,16)}
text(29,40,'错题数',ink,20,'start');text(410,38,'训练',blue,18);text(507,38,'验证',orange,18);
line(x(1),80,x(1),306,teal,2,'4 5');
for(const e of [tr,va]){const c=e===tr?blue:orange;pts(e.map((n,i)=>[x(i),y(n)]),c);e.forEach((n,i)=>{dot(x(i),y(n),c);text(x(i)+14,y(n)+(e===tr?-12:24),n,c,17)})}
text(x(1),264,'恢复此版',teal,20);text(x(3),119,'停止训练',orange,19);for(let n=0;n<4;n++)text(x(n),342,'第 '+(n+1)+' 轮',muted,17);
note='验证错题从 5 降到 3，随后连续两轮都是 4。';
}else if(ii===10){
const vals=[80,160,80,80],y=n=>307-1.32*n;
for(let k=0;k<=160;k+=40){line(81,y(k),565,y(k),k?grid:muted,1.5);text(66,y(k)+6,k,muted,17,'end')}
text(30,43,'每分钟心跳次数',ink,20,'start');text(390,43,'无损还原',blue,18);text(528,43,'只存均值',teal,18);
vals.forEach((n,i)=>{const x=137+i*126;rect(x-31,y(n),28,307-y(n),blue,3);rect(x+5,y(100),28,307-y(100),teal,3);text(x-16,y(n)-9,n,blue,18);text(x+20,y(100)-9,'100',teal,16);text(x,344,'第 '+(i+1)+' 次',muted,18)});
note='四次读数平均每分钟 100 次，第二次的 160 被平均数遮住了。';
}else if(ii===11){
const b=sel,score=2-b+1,pass=Math.max(0,score);
text(310,43,'一个神经元怎样算出结果',ink,23);text(157,94,'线索甲',blue,21);text(461,94,'线索乙',orange,21);
text(157,140,'2 × 1 = 2',blue,26);text(461,140,b+' × (−1) = '+(b?-b:0),orange,26);
path('M157 163Q157 189 265 200',blue,3);path('M461 163Q461 189 355 200',orange,3);
text(310,224,'相加得 '+(2-b),ink,22);
text(310,284,'再加偏置 1，得 '+score,teal,22);
rect(102,310,416,60,'#d7ebfa',20);text(310,349,'经过 ReLU，输出 '+pass,blue,24);
note='线索乙是 '+sel+'，它的权重是 −1。线索乙越大，这一项扣掉的分就越多。';
}else if(ii===12){
const X=v=>306+58*v,Y=v=>310-77*v;
for(let k=0;k<=3;k++){line(74,Y(k),538,Y(k),k?grid:muted,1.6);text(56,Y(k)+5,k,muted,17)}
line(306,56,306,310,muted,1.5);
const sig=x=>1/(1+Math.exp(-x));pts(Array.from({length:161},(_,k)=>[X(-4+k/20),Y(sig(-4+k/20))]),blue);
path('M74 310H306L480 79',teal,4);
line(X(sel),Y(0),X(sel),Y(3.15),orange,1.2,'5 4');dot(X(sel),Y(sig(sel)),blue);dot(X(sel),Y(Math.max(sel,0)),teal);
text(31,39,'输出',muted,17,'start');text(218,39,'S 型函数',blue,20);text(411,39,'ReLU',teal,20);
for(let k=-4;k<=4;k++)text(X(k),343,k,muted,16);
text(575,373,'输入',muted,18,'end');
note='输入 '+sel+' 时，S 型输出约为 '+sig(sel).toFixed(2)+'，ReLU 输出 '+Math.max(0,sel)+'。';
}else if(ii===13){
for(const [j,n] of [[0,2],[1,4]]){
const y=112+j*149,c=j?teal:blue;
text(55,y-68,n+' 个周期',c,21,'start');text(565,y-68,n*100+' 赫兹',c,22,'end');
line(55,y,565,y,grid);for(let k=0;k<=n;k++)line(55+510*k/n,y-43,55+510*k/n,y+43,muted,1,'3 5');
pts(Array.from({length:321},(_,i)=>[55+510*i/320,y-42*Math.sin(2*Math.PI*n*i/320)]),c)
}
line(55,330,565,330,ink);for(let i=0;i<=10;i+=2){const x=55+i*51;line(x,325,x,335,ink,1.4);text(x,358,i,ink,17)}
text(310,382,'时间（毫秒）',muted,17);
note='10 毫秒是 0.01 秒。每 0.01 秒重复 4 次，频率就是 400 赫兹。';
}else if(ii===14){
const selected=sel-1,u=selected%4,v=Math.floor(selected/4);
text(165,43,'原图里的位置',ink,20);text(455,43,'模型的输入顺序',ink,20);
s+='<image href="'+catImg+'" x="45" y="65" width="240" height="240"/>';
for(let j=0;j<4;j++)for(let k=0;k<4;k++){
const idx=j*4+k,x=45+k*60,y=65+j*60;
path('M'+x+' '+y+'h60v60h-60Z','#fff',1.4);
const x1=340+idx%8*29,y1=110+Math.floor(idx/8)*94;
s+='<svg x="'+x1+'" y="'+y1+'" width="27" height="27" viewBox="'+(k*140)+' '+(j*140)+' 140 140" overflow="hidden"><image width="560" height="560" href="'+catImg+'"/></svg>';
text(x1+13,y1+51,idx+1,idx===selected?blue:muted,16);
if(idx===selected)path('M'+(x1-2)+' '+(y1-2)+'h31v31h-31Z',orange,3)
}
path('M'+(45+u*60)+' '+(65+v*60)+'h60v60h-60Z','#fbbf24',4.4);text(310,353,'第 '+sel+' 块　·　第 '+(v+1)+' 行，第 '+(u+1)+' 列',blue,22);
note='计算每块的数字表示，再加入位置提示。图块排成序列后，仍有办法辨认原来在哪。';
}else if(ii===15){
s+='<image x="40" y="24" width="290" height="342" preserveAspectRatio="none" href="'+streetCrop+'"/>';
const points=[[569,476,'肩'],[565,504,'肘'],[579,517,'腕'],[587,565,'膝'],[599,596,'踝']];
if(sel===0){path('M116 68h140v256H116z','#fdd650',3);text(465,130,'检测框',blue,24);text(465,192,'行人在哪里',ink,20);text(465,270,'只给出范围',muted,18)}
else{
const X=n=>40+(n-482)*290/184,Y=n=>24+(n-415)*342/217;
points.forEach(([x,y,n],i)=>{const y1=61+i*66;path('M'+X(x)+' '+Y(y)+'L345 '+y1+'H406',white,4.8);path('M'+X(x)+' '+Y(y)+'L345 '+y1+'H406',blue,1.7);dot(X(x),Y(y),i<3?'#006bca':'#00855e',5.2);text(433,y1+7,n,i<3?blue:teal,21,'start')})
}
note=sel?'肩、肘、腕和腿上的点能帮助描述姿势，单靠一个框看不出来。':'框住了一个人，还没有标出哪条腿迈向前。';
}
const svgHtml='<svg xmlns="'+SVG_NS+'" viewBox="0 0 620 390" style="width:100%;height:auto" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+esc(name+'。'+note)+'"><rect width="620" height="390" fill="#F8FAFC"/>'+s+'</svg>';
return {svg:svgHtml,note};
}

/* ---------- Book 2 (10 figures) ---------- */
const B2_MOD=(function(){
const data=[["ai_d4_i09_h_009", "混淆矩阵", "同一网捞起的东西，分成四格", "沙滩上有 4 枚金币、6 个瓶盖。把捞起的当成系统猜的金币，再逐个查看实物。", "行表示系统怎么猜，列表示实物是什么。切换下方指标，看看统计时用了哪几格。"], ["reader-025", "K 均值聚类", "点留在原处，中心一步步移动", "图上有 8 个样本，要分成两组。每轮先把点分给最近的中心，再把中心移到各自组内的平均位置。", "K 是事先定的组数。换一对起点，分组有时也会变。"], ["ai_ext_029", "簇中心", "一组点的平均位置就是它的中心", "这里用两组已经分好的点。选一组，分别算出这组点的横坐标和纵坐标的平均值。", "两条虚线交会的地方就是这组的中心。中心可以落在样本之间，即使那里原本没有点。"], ["ai_ext_028", "主成分分析 · PCA", "把一片散点压到一条线上", "每个蓝点代表一个样本的两项测量值。沿虚线把点垂直投到同一条线上，只记它在线上的位置。", "只留一个方向时，第一主成分能保留最多的整体变化。虚线表示被舍去的差别。"], ["ai_ext_081", "交叉验证", "同一批资料轮流当考卷", "把用来开发模型的 120 份样本分成 4 组，每组 30 份。每轮用 3 组重新训练，留 1 组验证。", "四轮的成绩一起看，减少只碰巧分到一份容易考卷的影响。最终测试资料始终另外封存。"], ["ai_new_005", "线性回归", "用已有记录估计新的送达时间", "绿点表示以往订单，蓝线贴近这些点的整体趋势。拖动下方滑块，沿着橙色虚线读出预计用时。", "同样的距离也可能遇到不同路况。这里只估计用时，不能保证准点。"], ["ai_new_024", "缩放定律", "训练的计算量翻倍，损失缓慢下降", "把起点的计算量和损失都记作 1。横轴每往右一格，训练计算量翻一倍。这里用损失衡量预测偏差，越低越好。", "在这段示意曲线上，计算量增加一倍，损失只降低约 3.4%。不能据此保证某门考试会多得几分。"], ["ai_new_025", "随机失活 · Dropout", "训练时让部分单元暂时休息", "左边是完整网络。右边训练时，带叉的单元暂停传递信号。换一次训练，观察哪些单元又开始工作。", "每次训练，暂时休息的单元可以不同。这样有助于减少对个别线索的依赖。正常推理时关闭随机失活。"], ["ai_new_031", "独热编码", "三个类别各占一列，只亮一个位置", "给一盒彩笔选包装颜色。三列的位置固定，选中的一列写 1，另外两列写 0。", "这里每个盒子只选一种颜色。三种颜色各有自己的位置，没有大小或先后等级。"], ["ai_new_034", "平均绝对误差与均方误差", "平均偏离一样远，大错的影响却不同", "无人机要落在 0 米处。平均绝对误差（MAE）先看离中心有多远再取平均，均方误差（MSE）先把各次偏差平方再取平均。", "和前两组一样，先求每次的绝对值或平方，再求平均。MAE 的单位是米，MSE 的单位是平方米。"]];
const blue='#1D56D8',teal='#087A6A',orange='#B45309',ink='#0F172A',muted='#475569',lineColor='#E2E8F0',white='#FFFFFF',sky='#EFF6FF',mint='#ECFBF7',peach='#FEF7EA';
const names=['完整四格','准确率','精确率','召回率'];
const initial=[0,1,0,1,0,3,3,0,1,0],state=[...initial];
const two=n=>String(n).padStart(2,'0'),fmt=(n,p=2)=>String(Number(n.toFixed(p)));
const sum=a=>a.reduce((m,x)=>m+x,0),mean=a=>sum(a)/a.length;
const points=[[1,2],[2,4],[3,1],[4,3],[7,4],[8,2],[9,5],[10,3]];
function twoMeans(){
const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
let c=[[0.25,2],[2.25,.5]],before=null;
const states=[{c,roles:null,label:'先放两个中心'}];
for(let r=1;r<=8;r++){
const roles=points.map(p=>Number(dist(p,c[1])<dist(p,c[0])));
const same=before&&before.every((g,i)=>g===roles[i]);
states.push({c,roles,label:same?'再检查，分组稳定':'第 '+r+' 轮 · 找最近的中心',same});
if(same)break;
const next=c.map((_,g)=>[0,1].map(k=>mean(points.filter((p,i)=>roles[i]===g).map(p=>p[k]))));
states.push({c:next,prev:c,roles,label:'第 '+r+' 轮 · 取组内平均'});
before=roles;c=next;
}
return states;
}
const km=twoMeans();
const cloud=[[1,.72],[2,2.74],[3,1.48],[4,3.5],[5,2.24],[6,4.26],[7,3],[8,5.02],[9,3.76],[10,5.78]];
const origin=[0,1].map(k=>mean(cloud.map(p=>p[k])));
const centered=cloud.map(([x,y])=>[x-origin[0],y-origin[1]]);
const sqx=sum(centered.map(p=>p[0]**2)),sqy=sum(centered.map(p=>p[1]**2)),cross=sum(centered.map(p=>p[0]*p[1]));
const principal=.5*Math.atan2(2*cross,sqx-sqy);
const orders=[[1,10],[1.5,10],[2,15],[2.5,13],[3.5,17],[4,21],[4.5,19],[5,22]];
const mx=mean(orders.map(p=>p[0])),my=mean(orders.map(p=>p[1]));
const slope=sum(orders.map(([x,y])=>(x-mx)*(y-my)))/sum(orders.map(([x])=>(x-mx)**2)),intercept=my-slope*mx;
const estimate=x=>intercept+slope*x;
const scaleLoss=x=>Math.pow(x,-.05);
const buttons=[names,['选中心','分组','移动','重分','再移','检查'],['看蓝组','看绿组'],['横向','第一主成分','纵向'],['第1轮','第2轮','第3轮','第4轮','汇总'],null,null,['训练示例一','示例二','示例三','正式推理'],['红色','绿色','蓝色'],['一次大偏差','两次小偏差','再看四次']];
function draw(i,v,slim){
const W=slim?350:620,M=W/2;
let H=slim?290:330,body='',note='',outText=null,footText=null,size=slim?14:17;
const put=s=>body+=s;
const txt=(x,y,t,c=ink,n=size,w=600,a='middle')=>put('<text x="'+x+'" y="'+y+'" fill="'+c+'" font-weight="'+w+'" font-size="'+n+'" text-anchor="'+a+'">'+t+'</text>');
const box=(x,y,w,h,c,r=8,stroke='none',z=1)=>put('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+z+'"/>');
const path=(d,c=muted,z=2,dash='',f='none')=>put('<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+z+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>');
const line=(x,y,xx,yy,c=lineColor,z=1,dash='')=>path('M'+x+' '+y+'L'+xx+' '+yy,c,z,dash);
const circle=(x,y,r,c,sc=white,z=2)=>put('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+sc+'" stroke-width="'+z+'"/>');
const diamond=(x,y,c,r=9)=>path('M'+x+' '+(y-r)+'l'+r+' '+r+'l-'+r+' '+r+'l-'+r+' -'+r+'Z',c,2,'',white);
const arrow=(x,y,u,w,c)=>{const a=Math.atan2(w-y,u-x);line(x,y,u,w,c,2.4);for(const a1 of [a-.55,a+.55])line(u,w,u-8*Math.cos(a1),w-8*Math.sin(a1),c,2.4)};
const label=(x,y,t,c,bg,w=82)=>{box(x-w/2,y-17,w,30,bg,15);txt(x,y+4,t,c,slim?13:16)};
const xy=(x,y)=>'('+fmt(x)+', '+fmt(y)+')';
const forms=(g,x,y,r=6)=>g?box(x-r,y-r,2*r,2*r,teal,2,white,1.8):circle(x,y,r,blue,white,1.8);
if(i===0){
const left=slim?76:120,right=slim?10:28,gap=7,w=(W-left-right-gap)/2,h=slim?86:99,top=52;
const values=[3,2,1,4],labels=['捞对','错捞','漏掉','排除对了'];
const incl=[[0,1,2,3],[0,1,2,3],[0,1],[0,2]][v];
const focus=[[],[0,3],[0],[0]][v];
txt(left+w/2,33,'实际是金币',ink);txt(left+w+gap+w/2,33,'实际是瓶盖',ink);
txt(left/2,top+h/2+5,'捞起',ink);txt(left/2,top+h+gap+h/2+5,'未捞起',ink);
values.forEach((n,j)=>{
const x=left+(j%2)*(w+gap),y=top+Math.floor(j/2)*(h+gap);
const on=incl.includes(j),hit=focus.includes(j),c=[0,3].includes(j)?teal:orange;
box(x,y,w,h,!on?'#eaf0f7':hit?mint:white,12,on?(hit?teal:'#c3d5ea'):'#e6edf6',hit?2.3:1.3);
txt(x+w/2,y+h*.40,labels[j]+' '+n,on?c:muted,slim?16:20,700);
for(let t=0;t<n;t++){
const cx=x+w/2+(t-(n-1)/2)*(slim?23:29),cy=y+h*.7;
if(j%2===0){circle(cx,cy,slim?8:10,on?'#ffcf61':'#d4dce8',on?'#a76c0d':'#9eacbe',1.5);circle(cx,cy,slim?4:5,'none',on?'#bc7500':'#8ea3bb',1.1)}
else{
const rim=Array.from({length:24},(_,h)=>{const r=(h%2?.78:1)*(slim?9:11),ang=h*Math.PI/12;return [cx+r*Math.cos(ang),cy+r*Math.sin(ang)]});
path('M'+rim.map(p=>p.join(' ')).join('L')+'Z',on?'#506887':'#90a1b5',1.4,'',on?'#c4d7ec':'#dce5ef');
circle(cx,cy,slim?4:5,'none',on?'#738eaa':'#b2bece',1.3)
}
}
});
txt(M,H-18,['10 件物品，各有一个位置','全看 · 两个绿格算对','只看捞起的这一行','只看真金币这一列'][v],muted,slim?13:16);
const tp=values[0],tn=values[3],fp=values[1],fn=values[2];
const pct=(num,den)=>num+' ÷ '+den+' = '+fmt(num*100/den)+'%';
note=['4 枚金币中捞起 3 枚、漏掉 1 枚。6 个瓶盖中错捞了 2 个。','准确率　'+pct(tp+tn,sum(values))+'。捞对金币和放过瓶盖都算对。','精确率　'+pct(tp,tp+fp)+'。捞起的 5 件里，3 件是真金币。','召回率　'+pct(tp,tp+fn)+'。原有的 4 枚金币里，3 枚被找到了。'][v];
}else if(i===1||i===2){
const a=i===2?km[km.length-1]:km[v],u=slim?27:39;
H=slim?260:335;
const X=x=>M+(x-5.5)*u,Y=y=>48+(6-y)*u,colors=[blue,teal];
const color=g=>i===2&&v!==g?'#b0c0d7':colors[g];
for(let x=0;x<=11;x++){
line(X(x),Y(0),X(x),Y(6));if(x%2===0)txt(X(x),Y(0)+19,x,muted,slim?12:14,500)
}
for(let y=0;y<=6;y++){
line(X(0),Y(y),X(11),Y(y),lineColor);
if(y>0)txt(X(0)-12,Y(y)+4,y,muted,slim?12:14,500)
}
txt(M,27,i===2?(v?'绿组':'蓝组')+'中心　'+xy(...a.c[v]):a.label,ink,slim?16:19,700);
if(i===2){
const [x,y]=a.c[v];line(X(0),Y(y),X(x),Y(y),orange,2,'4 5');line(X(x),Y(0),X(x),Y(y),orange,2,'4 5')
}
if(a.roles)points.forEach(([x,y],k)=>{
const g=a.roles[k],p=a.c[g];
if(i===1||g===v)line(X(x),Y(y),X(p[0]),Y(p[1]),g?'#68b8a6':'#96b7f8',1.6,'3 4')
});
if(a.prev)a.prev.forEach(([x,y],j)=>{
diamond(X(x),Y(y),'#92a6c4',7);
const nx=X(a.c[j][0]),ny=Y(a.c[j][1]),dir=Math.atan2(ny-Y(y),nx-X(x));
arrow(X(x),Y(y),nx-12*Math.cos(dir),ny-12*Math.sin(dir),orange)
});
points.forEach(([x,y],j)=>{
if(!a.roles)circle(X(x),Y(y),5.4,muted);
else if(i===2&&a.roles[j]!==v)circle(X(x),Y(y),5.6,'#b5c5d8');
else forms(a.roles[j],X(x),Y(y),slim?6:7)
});
a.c.forEach(([x,y],g)=>{diamond(X(x),Y(y),color(g),slim?10:12);circle(X(x),Y(y),3,color(g),'none')});
txt(M,H-9,i===2?'菱形是中心，坐标先横后纵':'圆点和方点是样本，菱形是中心',muted,slim?13:15,500);
if(i===1){
note=['先放两个中心。此时各个点还没分组。','初次分组，蓝组 2 个点，绿组 6 个点。点到菱形的虚线表示归属。','橙箭头指向新的中心。每个中心都移到本组的平均位置，样本没有动。','有 2 个点离蓝色中心更近了，改入蓝组。两组现在各有 4 个点。','分别重算两组的平均位置。蓝组中心移到 (2.5, 2.5)，绿组移到 (8.5, 3.5)。','再比较一次，已经没有点需要换组，中心也就不动了。'][v]
}else{
const chosen=points.filter((_,t)=>a.roles[t]===v);
note=[0,1].map(k=>{const vals=chosen.map(p=>p[k]);return (k?'纵坐标':'横坐标')+'　('+vals.join(' + ')+') ÷ 4 = '+fmt(mean(vals))}).join('。')+'。'
}
}else if(i===3){
const a=[0,principal,Math.PI/2][v],cx=Math.cos(a),sy=Math.sin(a);
const ratio=sum(centered.map(([x,y])=>(x*cx+y*sy)**2))/(sqx+sqy);
H=slim?295:350;
const k=slim?29:42,X=x=>M+(x-origin[0])*k,Y=y=>H/2+1-(y-origin[1])*k;
for(let x=1;x<=10;x++)line(X(x),Y(.4),X(x),Y(6.1));
for(let y=1;y<=6;y++)line(X(.45),Y(y),X(10.55),Y(y));
const length=slim?155:229;
const span=v===2?k*2.8:length;
const centerY=Y(origin[1]);
line(M-span*cx,centerY+span*sy,M+span*cx,centerY-span*sy,teal,2.5);
const proj=centered.map(([x,y])=>x*cx+y*sy);
cloud.forEach(([x,y],n)=>{
const qx=M+proj[n]*cx*k,qy=centerY-proj[n]*sy*k;
line(X(x),Y(y),qx,qy,orange,1.6,'3 4');
circle(qx,qy,slim?3.6:4.2,white,teal,1.6)
});
cloud.forEach(([x,y])=>circle(X(x),Y(y),slim?4:5.8,blue,white,1.6));
txt(M,26,'保留的变化　'+(ratio*100).toFixed(1)+'%',teal,slim?17:20,700);
txt(M,H-14,'蓝点是原位置，空心点是投影',muted,slim?13:16,500);
note=['只记横坐标，纵向差别就看不见了。','斜线沿着点群最分散的方向。用一个坐标就能留下约 '+fmt(ratio*100,1)+'% 的变化。','只记纵坐标，横向的大部分差别都丢掉了。'][v];
}else if(i===4){
const counts=[24,27,21,24],scores=counts.map(n=>n/30*100);
const L=slim?55:85,col=(W-L-(slim?65:91))/4,dy=slim?44:51,top=57;
H=slim?313:344;
for(let g=0;g<4;g++)txt(L+col*(g+.5),36,'甲乙丙丁'[g]+'组',muted,slim?13:17);
txt(W-(slim?33:52),36,'答对率',muted,slim?13:17);
for(let g=0;g<4;g++){
const y=top+dy*g,on=v===4||g===v;
if(on)box(6,y-5,W-12,dy-2,white,9,'#cad9ef',1.2);
txt(L-7,y+(slim?21:25),'第'+(g+1)+'轮',on?ink:muted,slim?13:16,600,'end');
for(let j=0;j<4;j++){
const t=g===j,x=L+col*j;
box(x,y,col-5,dy-12,t?(on?teal:mint):(on?sky:'#e6eef9'),6);
txt(x+(col-5)/2,y+(slim?21:25),t?'验证':'训练',t?(on?white:teal):on?blue:muted,slim?13:16,600);
}
txt(W-(slim?32:52),y+(slim?21:25),fmt(scores[g])+'%',on?teal:muted,slim?15:18,700)
}
line(16,H-75,W-16,H-75,'#bfd1e8',1.5,'4 5');
box(19,H-56,W-38,40,'#edf1f7',10,'#d0ddea');
txt(M,H-31,'独立测试集 · 尚未使用',muted,slim?14:16);
note=v===4?'四轮平均　('+scores.join(' + ')+') ÷ 4 = '+fmt(mean(scores))+'%。这是验证成绩。':'第 '+(v+1)+' 轮　用 90 份样本训练，再拿'+'甲乙丙丁'[v]+'组的 30 份验证，答对 '+counts[v]+' 份。'
}else if(i===5||i===6){
const lin=i===5,max=5,min=lin?1:0,left=slim?55:74,right=W-(slim?27:46),top=55,bottom=H-53;
const X=x=>left+(x-min)/(max-min)*(right-left),Y=y=>bottom-(y-(lin?5:.8))/(lin?20:.2)*(bottom-top);
const f=n=>lin?estimate(n):scaleLoss(2**n);
const ticks=lin?[5,10,15,20,25]:[.8,.85,.9,.95,1];
txt(left,27,lin?'用时（分钟）':'相对损失',ink,slim?14:16,650,'start');
txt(right,27,lin?'● 过往订单':'经验曲线',lin?teal:blue,slim?13:16,600,'end');
ticks.forEach(t=>{line(left,Y(t),right,Y(t));txt(left-11,Y(t)+5,lin?t:t.toFixed(2),muted,slim?12:14,500,'end')});
for(let x=min;x<=max;x++){
line(X(x),top,X(x),bottom,lineColor);
txt(X(x),bottom+20,lin?x:2**x,muted,slim?13:15,500)
}
line(left,bottom,right,bottom,muted,1.2);
txt((left+right)/2,H-10,lin?'配送距离（千米）':'训练计算量（起点的倍数）',muted,slim?13:15);
const curve=Array.from({length:81},(_,j)=>{let n=min+(max-min)*j/80;return [X(n),Y(f(n))]});
path('M'+curve.map(p=>p.join(' ')).join('L'),blue,3);
if(lin)orders.forEach(([x,y])=>circle(X(x),Y(y),slim?5:6,teal));
else for(let n=0;n<=5;n++)circle(X(n),Y(f(n)),5,blue);
const tx=X(v),ty=Y(f(v));
line(tx,bottom,tx,ty,orange,2.1,'4 4');
line(left,ty,tx,ty,orange,1.6,'3 5');
if(lin)circle(tx,ty,slim?10:12,'none',orange,2.5);else circle(tx,ty,7,orange);
const bx=(left+right)/2,by=22;
label(bx,by,lin?fmt(f(v),1)+' 分':f(v).toFixed(3),orange,peach,slim?71:86);
outText=lin?v+' 千米':2**v+' 倍';
note=lin?'这条直线给出的估计值是 '+fmt(f(v),1)+' 分钟。距离每增加 1 千米，线上预计用时约增加 '+fmt(slope,1)+' 分钟。':v===0?'起点的相对损失为 1。向右拖动，看看连续翻倍后的变化。':'训练计算量是起点的 '+2**v+' 倍，相对损失约为 '+f(v).toFixed(3)+'，比起点低约 '+fmt(100*(1-f(v)),1)+'%。';
}else if(i===7){
const masks=[[1,3],[0,4],[2],[]],mask=masks[v];H=slim?262:328;
const w=W/2,t=slim?62:73,b=H-55;
line(M,25,M,H-23,'#cad8ee',1.4,'3 6');
for(let panel=0;panel<2;panel++){
const cx=w*(panel+.5),radius=slim?7:9;
const layers=[3,5,2].map((count,n)=>Array.from({length:count},(_,j)=>({x:cx+(n-1)*w*.342,y:(b+t)/2+(j-(count-1)/2)*(b-t)/(count===5?4:3),off:panel===1&&n===1&&mask.includes(j)})));
txt(cx,28,panel?(v===3?'正式推理':'本次训练'):'完整结构',panel?teal:ink,slim?15:19);
for(let m=0;m<2;m++)for(const a of layers[m])for(const z of layers[m+1]){
const off=a.off||z.off;
line(a.x,a.y,z.x,z.y,off?'#dce4f0':panel?'#6cb4a8':'#89acee',off?1.2:1.5,off?'3 5':'')
}
layers.flat().forEach(({x,y,off})=>{
circle(x,y,radius,off?'#ffead7':panel?teal:blue,off?orange:white,1.5);
if(off){line(x-3,y-3,x+3,y+3,orange,1.8);line(x-3,y+3,x+3,y-3,orange,1.8)}
});
txt(cx,H-18,panel?(mask.length?'暂停 '+mask.length+' 个单元':'全部参与'):'中间有 5 个单元',panel&&mask.length?orange:muted,slim?13:16,600)
}
note=mask.length?'带叉的单元本次输出为 0。中间还有 '+(5-mask.length)+' 个单元继续传递信号。':'正式推理时，5 个单元都可以传递信号。训练时没有永久删掉任何一个。';
}else if(i===8){
const tones=['#C82333','#087A6A','#1D56D8'],names=['红色','绿色','蓝色'],bits=names.map((_,j)=>+(j===v));
const space=(W-42)/3;H=slim?239:268;
txt(M,30,'输入的类别',muted,slim?13:16,500);
label(M,60,names[v],white,tones[v],86);
for(let j=0;j<3;j++){
const x=21+(j+.5)*space,on=bits[j],c=tones[j];
if(on){
const y=H-135;path('M'+M+' 78V'+(y-12)+'H'+x+'V'+y,c,2.5);
line(x-5,y-5,x,y,c,2.2);line(x+5,y-5,x,y,c,2.2)
}
txt(x,H-108,names[j],on?c:muted,slim?15:17);
box(x-space*.4,H-96,space*.8,58,on?c:white,10,on?c:lineColor,1.5);
txt(x,H-56,bits[j],on?white:muted,30,650);
}
txt(M,H-12,'每个位置只填 0 或 1',muted,slim?13:15,500);
note=names[v]+'的编码是 ['+bits.join(', ')+']。只有第 '+(v+1)+' 列是 1。'
}else if(i===9){
const vals=[[0,4],[-2,2],[-4,2,-1,0]][v],abs=vals.map(Math.abs),sq=vals.map(x=>x*x);
const mae=mean(abs),mse=mean(sq),n=vals.length;
H=slim?281:310;
const l=slim?87:127,w=(W-l-12)/n,t=48,gap=slim?58:64;
for(let k=0;k<n;k++)txt(l+w*(k+.5),31,'第 '+(k+1)+' 次',muted,slim?13:16);
[vals,abs,sq].forEach((row,r)=>{
const y=t+gap*r;
txt(l-12,y+gap/2,['偏差／米','绝对值／米','平方／米²'][r],r===0?ink:r===1?teal:blue,slim?14:17,650,'end');
row.forEach((val,k)=>{
const x=l+w*k+2,c=r===1?teal:r===2?blue:ink;
box(x,y,w-6,gap-10,white,8,lineColor);
if(r>0)box(x+4,y+gap-20,(w-14)*val/(r===1?4:16),5,r===1?'#41a792':'#628ff0',2);
txt(x+(w-6)/2,y+gap/2,String(val).replace('-','−'),c,slim?18:20,700)
});
});
txt(M,H-24,'MAE '+fmt(mae)+' 米　 ·　 MSE '+fmt(mse)+' 平方米',ink,slim?15:18);
note='MAE = ('+abs.join(' + ')+') ÷ '+n+' = '+fmt(mae)+' 米。MSE = ('+sq.join(' + ')+') ÷ '+n+' = '+fmt(mse)+' 平方米。';
footText=!v?'换到“两次小偏差”，看看哪一个平均数会变。两行色条各用本行的刻度，读数以数字为准。':v===1?'两组的 MAE 都是 2 米。把一次 4 米偏差分成两次 2 米偏差，MSE 就从 8 降到 4 平方米。':data[i][4];
}
const svg='<svg xmlns="'+SVG_NS+'" role="img" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" font-family="PingFang SC, Microsoft YaHei, sans-serif" aria-label="'+esc(data[i][1]+'。'+note)+'"><rect width="100%" height="100%" rx="13" fill="#F8FAFC"/>'+body+'</svg>';
return {svg,note,outText,footText};
}
return {data,initial,buttons,draw};
})();

/* ---------- Book 3 (10 figures) ---------- */
const B3_MOD=(function(){
const data=[
['basic-index','搜索索引','先记好词在哪里，查找就快了','三份短文各取两个关键词。建目录时，读到一个词，就在它对应的那一行做记号。','换个词，直接沿着它那一行找编号。这里只演示按词查文件，词典里的拼音、首字母也可以当作查找线索。','《信息检索导论》图 1.1、1.3',['月球','探测车','火星','环形山'],0],
['ai_new_026','倒排索引','反查两个词，找出重合的编号','三份短文各有两个关键词。每个词后面只记含有它的文件编号。两个列表里都有的编号，就是共同命中。','这叫倒排索引，从词反查文件。图里只存文件编号，也可以另记词在文中的位置。两个词都出现，不保证文中解答了问题。','《信息检索导论》图 1.3、1.5',['月球和探测车','火星和探测车','月球和环形山','火星和环形山'],0],
['basic-lstm','长短期记忆网络','旧的留多少，新的写多少','读到下一段话时，LSTM 会调节旧记忆留下多少、新线索写入多少，再决定这一步读出多少。图中只看一个数。','真实的门值由当前输入和上一步的输出算出。按顺序切换四组示例，每次只改一个门值。读出前用 tanh 把值压到 −1 和 1 之间，读得少也不等于忘得多。','《动手学深度学习》图 10.1.3–4',['保留多些','保留少些','增加写入','减少读出'],1],
['ai_ext_043','束搜索','第一步领先，下一步可能被赶超','从“我想”接两个词块。第 2 步的概率要看第 1 步选了什么。沿每条路把两步的概率相乘，再比较。','每轮只保留累计分最高的几条续写，这个数量叫束宽。例子里各条路一样长。候选更多时，也可能提早淘汰了最后能胜出的路。','Hugging Face 束搜索树',['只留一条','留两条'],1],
['ai_ext_047','编码器与解码器','先读原句，再逐步写出译文','把 I like rain 译成中文。编码器给每个位置整理一份结合上下文的线索。解码器一边参考这些线索，一边使用已写出的译文。','这里画原版 Transformer 翻译时的两部分。弧线表示信息流向，不代表逐词对照。另有只用解码器的模型。','Transformer 原论文图 1',['第 1 步','第 2 步','第 3 步','结束'],1],
['ai_ext_048','残差连接','原来的数绕一条路，加回来','同一个输入分两路。一路经过计算，另一路原样保留。两路到达同一位置时相加。','这里把一组数缩成一个数，示范形状相同时的加法。真实网络从例子中学出调整量，调整量可以为负，也可以是零。','ResNet 论文图 2、Transformer 图 1',['加 2','不改动','减 1'],0],
['ai_new_018','Top-k 与 Top-p 采样','固定留两个，或凑够八成','给“周末去”接一个地点。左边按原概率从高到低排好，右边两列分别标出两种方法留下的词。','Top-k 只看名次。Top-p 从前往后加，第一次达到门槛就停。留下后再按相对概率抽选。概率低的词也可能合适。','Hugging Face 两种采样图',['机会分散','机会集中'],0],
['ai_new_021','因果遮罩','练习续写时，遮住未来的词','把“我 喜欢 雨”向右挪一格，在最前面加上开始标记。每一行都要猜下一块，只能参考到当前输入为止。','行是预测位置，列是输入位置。蓝格允许参考，灰格禁止参考。对角线上是这一步已知的输入，可以看。要预测的是接下来的一块。','Transformer 第 3.1 节、Harvard 掩码图',['猜“我”','猜“喜欢”','猜“雨”','猜结束'],2],
['ai_new_032','启发式搜索与 A*','把走过的步数和估计余程相加','从起点到终点，每次只能上下左右走一格。把新发现的相邻格加入候选，选预计总步数最少的格继续找。','本图只走直角网格。横向差几格，加上纵向差几格，就是估计余程。若发现更省的路线就更新。终点被选中才结束。有墙时估计可能偏小。','人工智能启发式搜索经典示例',['选第 1 格','选第 2 格','选第 3 格','选终点'],0],
['ai_new_060','基于内容的推荐','按相同的主题挑出下一部短片','把你看过而且喜欢的短片主题，整理成一行兴趣标记，再看新片能对上几个。每个相同主题记 1 分。','本例每个主题只记一次。两边都有的主题才加分，这叫二元向量的点积。没有用其他观众的点赞记录，主题匹配也不保证一定喜欢。','Google 推荐系统课程',['常看星球','常看海洋摄影'],0]
];
const docs=[['月球','环形山'],['月球','探测车'],['火星','探测车']];
const terms=['月球','探测车','火星','环形山'];
const lists=terms.map(word=>docs.flatMap((d,i)=>d.includes(word)?[i+1]:[]));
const fmt=n=>Number(n.toFixed(3)).toString();
const num=n=>String(n).padStart(2,'0');
const blue='#1D56D8',green='#087A6A',ink='#0F172A',grey='#475569',orange='#B45309',thin='#CBD5E1',pale='#EFF6FF',mint='#ECFBF7',warm='#FEF7EA',white='#FFFFFF';
function draw(idx,state){
const [id,name]=data[idx];
let svg='',answer='',h=330,alt='',metrics={};
function txt(x,y,s,c=ink,z=19,a='middle',w=600){svg+='<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+z+'" font-weight="'+w+'">'+s+'</text>'}
function box(x,y,w,h,c,r=9,b='none'){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="1.4"/>'}
function dot(x,y,c,r=6){svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function path(d,c=thin,w=2,ds=''){svg+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+ds+'" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'}
function line(x,y,X,Y,c=thin,w=2,ds=''){path('M'+x+' '+y+'L'+X+' '+Y,c,w,ds)}
function arrow(x,y,X,Y,c=blue,w=3){line(x,y,X,Y,c,w);const a=Math.atan2(Y-y,X-x);for(const delta of [-.58,.58])line(X,Y,X-10*Math.cos(a+delta),Y-10*Math.sin(a+delta),c,w)}
function tag(x,y,t,bg,c,width=72,size=18){box(x-width/2,y-18,width,36,bg,10);txt(x,y+6,t,c,size)}
function card(n,x,y,selected){const fill=selected?mint:white;box(x,y,134,65,fill,10,selected?'#60b8a3':thin);txt(x+67,y+24,'短文 '+num(n+1),selected?green:grey,17);txt(x+67,y+50,docs[n].join('  '),selected?green:ink,17)}
switch(id){
case 'basic-index':{
h=363;
const hits=lists[state];
docs.forEach((d,i)=>card(i,19+i*154,16,hits.includes(i+1)));
txt(27,119,'词目',grey,18,'start');docs.forEach((d,i)=>txt(190+i*103,119,'短文 '+num(i+1),grey,17));
line(21,130,459,130);
terms.forEach((t,i)=>{
const y=158+48*i;
if(i===state)box(17,y-20,446,40,pale,10);
txt(30,y+6,t,i===state?blue:ink,19,'start');
docs.forEach((d,k)=>{if(d.includes(t))dot(190+k*103,y,i===state?blue:'#7696c3',i===state?10:7);else line(183+k*103,y,197+k*103,y,'#a2b6ce',2)})
});
dot(124,337,blue,6);txt(141,343,'出现过',ink,17,'start');line(260,337,274,337,grey);txt(286,343,'没出现',ink,17,'start');
answer='查“'+terms[state]+'”，直接找到短文 '+hits.map(num).join('、')+'。';
alt='上方三篇短文，每列对应一篇；选中的行标出关键词所在短文。';metrics={hits};break
}
case 'ai_new_026':{
h=340;
const [u,v]=[[0,1],[2,1],[0,3],[2,3]][state], hit=lists[u].filter(n=>lists[v].includes(n));
docs.forEach((d,i)=>card(i,19+i*154,15,hit.includes(i+1)));
txt(24,113,'查词',grey,17,'start');txt(188,113,'文件编号',grey,17);txt(394,113,'共同命中',green,17);
[u,v].forEach((j,i)=>{
let y=155+i*65;
txt(28,y+6,terms[j],blue,20,'start');arrow(106,y,134,y,blue);
lists[j].forEach((n,k)=>{let x=171+k*64,ok=hit.includes(n);tag(x,y,num(n),ok?mint:pale,ok?green:blue,52,20);
if(ok){
let bend=k===0&&lists[j].length===2;
let via=bend?'M'+x+' '+(y+(i?19:-19))+'v'+(i?10:-10)+'H274Q287 '+(y+(i?29:-29))+' 298 '+y:'M'+(x+27)+' '+y;
path(via+'H307Q323 '+y+' 338 '+(i?199:175)+'L354 '+(i?194:180),green,2.6)
}
})
});
tag(398,187,hit.length?num(hit[0]):'无',hit.length?mint:warm,hit.length?green:orange,73,24);
line(23,265,457,265);
txt(240,307,hit.length?'短文 '+num(hit[0])+' 同时含有这两个词':'没有短文同时含有这两个词',hit.length?green:orange,20);
answer='“'+terms[u]+'”出现在 '+lists[u].map(num).join('、')+'。“'+terms[v]+'”出现在 '+lists[v].map(num).join('、')+'。';
alt='蓝色是列出的编号，绿色是两个列表共有的编号。'+(hit.length?'共同命中短文 '+hit[0]:'没有共同命中');metrics={hit};break
}
case 'basic-lstm':{
h=393;
const [f,i,o]=[[.75,.5,.5],[.25,.5,.5],[.25,.75,.5],[.25,.75,.25]][state];
const old=.8*f,write=.6*i,memory=old+write,read=Math.tanh(memory)*o;
[[.8,f,old,blue,'旧记忆','遗忘门保留'],[.6,i,write,green,'新线索','输入门写入']].forEach(([x,g,res,c,label,step],j)=>{
let y=38+j*79;
txt(22,y,label+' '+x,c,19,'start');txt(187,y,step+' '+g*100+'%',c,17,'start');
box(22,y+12,366*x,17,thin,5);box(22,y+12,366*res,17,c,5);
txt(456,y+27,fmt(res),c,22,'end')
});
line(21,172,459,172);txt(22,208,'新记忆',ink,20,'start');
txt(457,208,fmt(old)+' + '+fmt(write)+' = '+fmt(memory),ink,21,'end');
box(22,226,366,21,'#dce6f2',5);box(22,226,366*old,21,blue,3);box(22+366*old,226,366*write,21,green,3);
txt(22,282,'完整传到下一步',ink,17,'start');
path('M'+(20+366*memory)+' 253V268Q'+(20+366*memory)+' 277 '+(35+366*memory)+' 277H360',orange,2.5);arrow(360,277,387,277,orange);
txt(455,284,'读出',orange,18,'end');
box(20,302,440,72,warm,12);txt(38,331,'输出门取 '+o*100+'%',orange,18,'start');
txt(239,360,'tanh('+fmt(memory)+') × '+o+' ≈ '+fmt(read),orange,20);
answer='保留 '+fmt(old)+'，写入 '+fmt(write)+'。传给下一步的记忆是 '+fmt(memory)+'，本次读出约 '+fmt(read)+'。';
alt='蓝色表示留下的旧记忆，绿色表示写入的新值。读出前另外经过函数和输出门。';metrics={f,i,o,memory,read};break
}
case 'ai_ext_043':{
h=358;
const tree=[['去',60,[['海边',55],['公园',45]]],['看',40,[['电影',90],['日落',10]]]];
const routes=tree.flatMap(([v,p,child],j)=>child.map(([w,q])=>({words:'我想'+v+w,first:j,score:p*q/100})));
const keep=routes.filter(r=>r.first<=state).sort((a,b)=>b.score-a.score).slice(0,state+1);
txt(132,33,'第 1 步',grey,17);txt(291,33,'第 2 步',grey,17);txt(420,33,'累计概率',grey,17);
tree.forEach(([v,p,child],j)=>{
const on=j<=state,c=on?blue:grey,y=108+132*j;
path('M65 174Q83 174 89 '+y+'H103',on?blue:'#acbed5',2.5,on?'':'5 6');
tag(146,y,v+' '+p+'%',on?pale:'#e9eff5',c,88);
child.forEach(([w,q],k)=>{
const yy=y+(k?31:-31),item=routes[j*2+k],best=item===keep[0],left=keep.includes(item);
path('M190 '+y+'Q207 '+y+' 229 '+yy+'H238',left?green:'#a3b8d2',left?3:2,on?'':'5 6');
tag(294,yy,w+' '+q+'%',left?mint:white,on?ink:grey,110,17);
if(best)box(365,yy-20,97,40,mint);
txt(412,yy+7,on?item.score+'%':'未展开',on?(left?green:grey):grey,on?21:16);
})
});
tag(44,174,'我想',pale,blue,62);
line(22,302,458,302);
txt(240,337,'领先的是“'+keep[0].words+'” · '+keep[0].score+'%',green,20);
answer=state?'先保留“去”和“看”。“看电影”的 40% × 90% = 36%，超过“去海边”的 33%。':'只留“去”，结果是“去海边”。灰色虚线给你看被舍弃的可能，算法没有再走这条路。';
alt='两层词块候选树，第一步去占六成，看占四成。';metrics={keep};break
}
case 'ai_ext_047':{
h=368;const target=['我','喜欢','雨','结束'],prefix=target.slice(0,state);
txt(24,34,'原句',grey,18,'start');
['I','like','rain'].forEach((w,i)=>{
let x=159+116*i;
tag(x,30,w,pale,blue,92,21);
arrow(x,53,x,87,blue,2.2)
});
box(22,94,436,57,'#dceaff',14);txt(240,129,'编码器一起读完整句',blue,21);
[159,275,391].forEach((x,i)=>{
line(x,151,x,164,blue,2);
for(let k=0;k<4;k++)box(x-41+21*k,164,18,18,['#7eabfb','#275dd4','#89d8ca','#29978e'][(k+i)%4],4);
line(x,184,x,200,blue,2)
});
txt(25,180,'线索',blue,18,'start');
path('M159 200H391',blue,2.4);arrow(275,200,275,228,blue,2.4);
tag(232,260,'解码器',mint,green,122,22);
txt(20,236,'已写出',grey,17,'start');txt(20,267,prefix.join(' ')||'刚开始',ink,18,'start');
arrow(125,260,161,260,green);arrow(300,260,344,260,green);
txt(406,226,'下一块',grey,17);tag(405,260,target[state],warm,orange,94,21);
if(state<3){path('M406 287V310Q406 326 390 326H100Q65 326 65 309',green,2.5);arrow(65,309,65,286,green,2.5);tag(237,326,'接回去，再写一块','#f2f7ff',green,175,17)}
else txt(240,331,'译文完成　我喜欢雨',green,22);
answer=state===3?'译文写完，结束标记让生成停下。':(state?'已有“'+prefix.join('')+'”，':'从开始标记出发，')+'结合整句的线索，这一步写出“'+target[state]+'”。';
alt='上方原句经编码成为整组线索。下方解码器接收这些线索和已写的译文，再产生下一块。';metrics={prefix,next:target[state]};break
}
case 'ai_ext_048':{
h=315;const x=4,b=[2,0,-1][state],z=x+b;
txt(27,58,'输入',grey,17,'start');txt(29,153,'4',blue,29);
path('M51 143H85V74Q85 57 103 57H329Q347 57 347 74V87',blue,3.6);
arrow(347,87,347,116,blue);
tag(218,57,'原样保留 4','#EFF6FF',blue,123,20);
line(85,143,85,219,green,3);path('M85 219Q85 234 100 234H330Q347 234 347 218V198',green,3);
arrow(347,198,347,169,green);
dot(85,143,blue,6);dot(347,143,'#c8d8ec',24);dot(347,143,white,22);
txt(347,152,'+',ink,31);arrow(374,143,405,143,orange);
txt(437,153,z,orange,29);txt(438,58,'结果',grey,17);
tag(218,234,'算出调整量 '+(b>0?'+':'')+b,mint,green,178,19);
txt(233,288,b===0?'4 + 0 = 4':b>0?'4 + 2 = 6':'4 + (−1) = 3',orange,22);
answer=b===0?'调整量为零，输入的 4 仍可沿上路传到结果。':'两条路都从 4 出发。在加号处合并，得到 '+z+'。';
alt='蓝色上路不改变输入，绿色下路计算调整量，二者在加号处汇合。';metrics={x,b,z};break
}
case 'ai_new_018':{
h=370;
const ps=state?[72,15,7,4,2]:[45,26,15,9,5], words=['公园','海边','书店','郊外','山顶'];
let sum=0,cut=0;txt(29,34,'候选',grey,17,'start');txt(168,34,'原概率',grey,17);txt(306,34,'前 2 个',blue,18);txt(409,34,'累计到 80%',green,17);
line(20,50,460,50);
ps.forEach((p,i)=>{
let y=80+i*49,ok=sum<80;sum+=p;if(ok)cut++;
txt(28,y+6,words[i],ink,18,'start');box(93,y-8,98,16,'#dfe9f6',5);
box(93,y-8,p*.98,16,blue,4);txt(246,y+6,p+'%',ink,17,'end');
if(i<2)tag(306,y,'留',pale,blue,54,18);else txt(306,y+5,'—',grey,16);
if(ok)tag(409,y,sum+'%',mint,green,76,18);else txt(409,y+5,'—',grey,16);
});
line(20,308,460,308);
txt(306,340,'2 个',blue,19);txt(409,340,cut+' 个',green,19);txt(24,340,'抽签池里有',grey,18,'start');
const total=ps.slice(0,cut).reduce((a,b)=>a+b,0);
answer='Top-k 固定留前 2 个。Top-p 要加到 '+ps.slice(0,cut).join('% + ')+'% = '+total+'%，留下 '+cut+' 个。';
alt='候选词及原概率按从大到小排列，蓝色列和绿色列各自选择参与抽签的候选。';metrics={ps,cut,total};break
}
case 'ai_new_021':{
h=347;
let known=['开始','我','喜欢','雨'],target=['我','喜欢','雨','结束'];
txt(28,34,'要猜的词',grey,17,'start');txt(293,34,'输入时已排好的位置',blue,18);
known.forEach((s,i)=>txt(168+i*80,73,s,ink,18));
for(let y=0;y<4;y++){
if(y===state)box(17,88+50*y,446,46,'#e0ecff',10);
txt(28,119+y*50,'猜'+target[y],y===state?blue:ink,19,'start');
for(let x=0;x<4;x++){
let cx=168+x*80,cy=111+50*y,ok=x<=y;
box(cx-34,cy-19,68,38,ok?(state===y?blue:'#c8ddfd'):'#e3eaf3',8);
if(ok)path('M'+(cx-8)+' '+cy+'l6 6 11 -13',state===y?white:blue,2.8);
else {line(cx-5,cy-5,cx+5,cy+5,grey,2.5);line(cx+5,cy-5,cx-5,cy+5,grey,2.5)}
}
}
dot(110,317,blue,7);txt(126,323,'能参考',blue,18,'start');dot(276,317,'#a2b6ce',7);txt(291,323,'遮住',grey,18,'start');
answer='猜“'+target[state]+'”时，可以看'+known.slice(0,state+1).map((x,i)=>i?'“'+x+'”':'开始标记').join('、')+'。';
alt='四行四列的下三角图，对角线和左下格可以参考，右上角遮住未来信息。';metrics={allowed:known.slice(0,state+1),target:target[state]};break
}
case 'ai_new_032':{
h=375;
const start=5,goal=9,cost=new Map([[start,0]]),closed=new Set(),open=new Set([start]);
const heuristic=n=>4-(n%5)+Math.abs(Math.floor(n/5)-1);
const score=n=>cost.get(n)+heuristic(n);
const best=()=>[...open].sort((a,b)=>score(a)-score(b)||a-b)[0];
for(let step=0;step<=state;step++){
const cell=best();open.delete(cell);closed.add(cell);
for(let neighbor of [cell-5,cell+5,cell+1,cell-1]){
if(neighbor<0||neighbor>=15||Math.abs(neighbor%5-cell%5)>1)continue;
const g=cost.get(cell)+1;
if(g<(cost.get(neighbor)??Infinity)){cost.set(neighbor,g);open.add(neighbor);closed.delete(neighbor)}
}
}
const win=best();
box(23,15,19,19,pale,4,'#bcd1ed');txt(49,32,'已展开',blue,17,'start');box(133,15,19,19,mint,4,green);txt(159,32,'下一格',green,17,'start');txt(457,32,'数字是预计总步数',grey,17,'end');
for(let n=0;n<15;n++){
let x=24+n%5*87,y=53+Math.floor(n/5)*64,done=closed.has(n),active=n===win;
box(x,y,81,58,active?mint:done?pale:white,8,active?green:thin);
if(active)txt(x+40,y+36,n===goal?'终点':score(n)+' 步',green,19);
else if(done){txt(x+40,y+36,n===start?'起点':'✓',blue,20)}
else if(n===goal)txt(x+40,y+36,'终点',ink,18);
else if(open.has(n))txt(x+40,y+36,score(n),grey,20)
}
txt(240,270,'绿色候选格的估计',green,18);
const g=cost.get(win),v=heuristic(win);
[g,v,g+v].forEach((n,i)=>{
let x=87+i*153;txt(x,304,['从起点到此','估计还要','预计总共'][i],grey,17);txt(x,342,n+' 步',i===2?green:ink,23)
});txt(163,341,'+',orange,24);txt(316,341,'=',orange,24);
answer=win===goal?'终点现在排第一。选中它，这条路共走 4 步。':'先选绿色的格子。走这里预计共 4 步，绕到上面或下面至少要 6 步。';
alt='三行五列，起点在中间行最左边，终点在最右边。深蓝格已展开，绿色格为将要选中的候选。';metrics={win,g,v,frontier:[...open].map(n=>[n,score(n)])};break
}
case 'ai_new_060':{
h=334;
const cats=['天文','行星','摄影','海洋'];
const user=state?[0,0,1,1]:[1,1,0,0];
const items=[['行星漫游',[1,1,0,0]],['星空摄影',[1,0,1,0]],['海底镜头',[0,0,1,1]]];
const scores=items.map(([_,a])=>a.reduce((sum,val,k)=>sum+user[k]*val,0));
const best=scores.indexOf(Math.max(...scores));
txt(23,34,'主题',grey,18,'start');
cats.forEach((c,i)=>txt(160+i*66,34,c,grey,17));txt(433,34,'得分',grey,17);
function symbol(x,y,v,active,c){
if(!v)line(x-6,y,x+6,y,'#9eb4d0',2);
else if(active)dot(x,y,c,10);
else {dot(x,y,'#94aaca',10);dot(x,y,white,7)}
}
box(18,52,444,47,pale,8);
txt(28,82,'我的兴趣',blue,18,'start');
user.forEach((v,i)=>symbol(160+i*66,76,v,true,blue));
items.forEach(([name,features],j)=>{
const y=139+j*53;
if(j===best)box(18,y-23,444,46,mint,8);
txt(28,y+6,name,j===best?green:ink,18,'start');
features.forEach((v,i)=>symbol(160+i*66,y,v,user[i],green));
txt(433,y+7,scores[j],j===best?green:grey,21)
});
line(22,277,458,277);symbol(45,305,1,1,green);txt(62,311,'主题重合',green,17,'start');symbol(222,305,1,0,green);txt(239,311,'影片有，兴趣未标',grey,17,'start');
answer='“'+items[best][0]+'”有两个主题都对上，得 2 分，优先推荐它。';
alt='按四个主题逐列对照兴趣和影片。实心绿点代表与兴趣相同的主题。';metrics={scores,best};break
}
}
const summary=alt+' '+answer;
const full='<svg xmlns="'+SVG_NS+'" viewBox="0 0 480 '+h+'" style="width:100%;max-width:605px;margin:auto;display:block" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+esc(name+'。'+summary)+'"><rect width="480" height="'+h+'" fill="#F8FAFC"/>'+svg+'</svg>';
return {svg:full,note:answer};
}
return {data,draw};
})();


/* ---------- Book 4 (24 Stage-5 frontier & methodology interactive figures) ---------- */
const B4_MOD=(function(){
const data=[
['ai_ext_046','多头注意力','同一句话里有好几条线索','一个头关注谁在做动作，另一个头关注「它」和前面哪个词有联系。切换按钮，看看它们各自关注了什么。','连线和权重是教学示例。不同头可以学到不同联系，注意力权重不代表判断正确的概率。',0,['头 1：看动作','头 2：看指代','合起来看'],2],
['ai_new_054','统计显著','同样相差 5 个百分点，题量影响判断','两个模型的答对率分别为 80% 和 75%。切换题量，观察每个比例的估计范围。','图中按独立抽题估计各模型的 95% 置信区间。是否达到统计显著，还要按实际测试设计检验两者的差值。',0,['各测 20 题','各测 400 题'],0],
['ai_new_017','字节对编码','谁最常结伴出现，就把谁合成新词块','BPE 从单个字出发，统计相邻字对的出现次数，每轮把最常挨在一起的一对合并成更长的子词块。','这样常见词只需占用更少词元，生僻词也能拆成已知片段拼出来，不会直接变成无法识别的未知词。',0,['初始拆单字','第 1 轮合并','第 2 轮合并'],0],
['ai_new_091','数据素养','先核对身高记录，再算平均数','五位同学的身高记录里，有一个数字多敲了一个零。核对原始记录前后，比较平均数的变化。','遇到异常数字，先查原始记录和单位。能确认错录才改正，不能凭感觉删掉。',0,['原始记录','核实并改回 180'],0],
['ai_new_092','标注一致性','同一句评语，两个人可能贴上不同标签','两位同学给同一批 6 条评语贴好评或差评标签。切换标注细则清晰度，看看一致率怎么变化。','如果人工标准本身前后矛盾，AI 学到的就是互相冲突的信号；先统一细则并抽查一致性，再开工标注。',0,['细则含糊（分歧多）','细则清晰（高一致）'],0],
['ai_new_093','基线模型','不先设对照底线，80% 也可能只是瞎猜','假设本地八成日子都是晴天。把复杂新模型和最简单的「天天猜晴」基线放在一起比，才看得出真本事。','评测新方法前必须先跑一个简单靠谱的基线模型；如果新模型连基线都赢不了，再复杂也不算有效进步。',0,['天天猜晴基线','未达标新模型','真有效新模型'],0],
['ai_new_095','引用核查','有脚注编号，不代表真有这篇文献','AI 科普段里附了三条参考文献。逐条回查原文，看看哪条真能对上、哪条纯属编造、哪条歪曲了原意。','引用核查要过两关：先查作者标题出处是否真实存在，再核对原文结论是不是支持当前这句话。',0,['查文献 [1]','查文献 [2]','查文献 [3]'],0],
['ai_new_097','可复现性','锁住数据版本和随机种子，重跑结果才站得住','同一套训练实验连续重跑三次。对比不锁配置和锁死随机种子与环境版本后的分数波动。','只有把数据切分、代码版本、参数和随机种子都记录固定下来，别人重跑能得出一致结论，结果才可靠。',0,['未锁配置（波动大）','锁定版本与种子'],0],
['ai_new_099','超级人工智能','分清今天的专用工具与远期的科学假设','把常见的狭义 AI、探索中的通用人工智能和远期假设的超级人工智能摆在同一把能力尺上对照。','当前实际落地的绝大多数仍是特定场景擅长的系统；超级人工智能只是理论推演概念，讨论它重在未雨绸缪。',0,['狭义 AI（现状）','通用 AGI（探索）','超级 ASI（假设）'],0],
['ai_new_102','大模型当评委','换个上下顺序，AI 评委就可能改判','把完全相同的两条回答上下调换位置交给 AI 评委打分。观察它是否偏爱排在前面的答案。','用大模型自动批改能省人力，但存在位置偏见、偏爱长文和偏袒自家模型等毛病，必须互换顺序并人工抽检。',0,['原顺序（甲在上）','互换顺序（乙在上）','互换复核消偏'],0],
['ai_new_103','智能体任务轨迹','把每一步思考、调工具和读回结果连成账本','智能体接到「查周五是否需要带伞」任务后，留下完整的思考、调用工具、观察返回与最终回复轨迹。','留存任务轨迹就像保留飞机黑匣子，出了错能回放定位到底是哪一步理解偏了还是工具返回错了。',0,['① 规划','② 查天气','③ 读结果','④ 给提醒'],0],
['ai_new_104','意图识别与槽位填充','先听懂要干什么，再把关键空格填满','面对「明早七点去北京的高铁票」，系统先判断用户想订车票，再把时间、终点和车种填入对应槽位。','如果出发地这类必填槽位还空着，可靠系统不会盲猜，而是先向用户追问补齐后再下单。',0,['① 识别意图','② 填充槽位','③ 发现缺槽'],0],
['ai_new_105','主动学习','人工标注预算有限，优先问最拿不准的样本','平面上有一批未标水果点，人工最多只标 2 个。对比随机瞎挑和专挑分界线旁最拿不准的 2 个点。','主动学习让模型自己挑出信息量最大、最犹豫的样本请人标注，用更少人工成本更快画清分类界线。',0,['随机挑 2 个','专挑最模糊的 2 个'],0],
['ai_new_106','对比学习','同类照片往一块拉，不同类使劲往外推','不需要人工写长标签，只需告诉模型哪两张是同一只猫的不同角度、哪些是无关物体，在空间里一拉一推。','反复拉近正样本、推远负样本后，模型就能自发学出区分物体本质特征的通用表示。',0,['训练前（零散混放）','对比训练后（同类聚拢）'],0],
['ai_new_107','直接偏好优化','省去单独训打分模型，直接照好坏对照调优','同样给模型看「好回答」和「差回答」对照样本，对比传统两阶段 RLHF 和直接偏好优化 DPO 的路线。','DPO 用数学变换省掉了独立训练奖励模型和复杂强化学习采样的步骤，直接提高好回答概率、压低差回答概率。',0,['传统 RLHF 两阶段','DPO 一步直优'],0],
['ai_new_108','宏平均与微平均','常见题多时，总分容易掩盖小类的错题','这里算的是召回率。90 道常见题答对 81 道，10 道罕见题只答对 2 道。比较两种平均方法。','微平均先合并各类答对数和题数。宏平均先算每类的召回率，再给两类相同的权重。要定位短板，还得看各类的分数。',0,['微平均（合并计数）','宏平均（各类等权）'],0],
['ai_new_109','类别重采样与加权','只看总分，可能一个次品都找不到','同一批测试件有 95 个合格品和 5 个次品。切换训练方式，比较两次测试中找到了几个次品。','训练时可以多抽一些次品，也可以加重漏检的扣分。图中是教学示例，实际效果要在独立测试集上检查。',0,['全猜合格','提高次品权重后'],0],
['ai_new_110','置换特征重要性','每次打乱一列，看准确率怎么变','模型已经训练好，原准确率为 90%。每次先恢复原表，再单独打乱一列重新测试。','这里只比较三次单独测试。一次分数不变，还可能是别的列提供了相似信息。要多次打乱、换样本再判断。',0,['打乱「光照时长」','打乱「土壤湿度」','打乱「花盆编号」'],0],
['ai_new_111','机会均等','同样达标的人，不同群体获批机会应一致','甲乙两组各有 10 位完全达标的申请者。对比门槛未校准和满足机会均等后，两组达标者的真实通过率。','机会均等关注真正符合条件的人有没有因为群体身份被错漏，要求各组达标者的真阳性率尽量拉齐。',0,['门槛失衡（乙组吃亏）','校准满足机会均等'],0],
['ai_new_112','数据溯源与数据血缘','结果突然离谱，顺着加工链路倒查源头','天气预测突然出现零度寒潮假警报。沿着数据血缘从结果往回追，立刻定位是哪道清洗脚本改坏了数据。','记录数据从哪里来、经过哪版清洗合并脚本，就能在出错时快速追责和修根，不用瞎猜重训。',0,['顺看数据流向','沿血缘倒查病灶'],0],
['ai_new_113','多次尝试通过率','单次只有三成把握，连试五次就会显得很高','假设写代码 AI 每次独立尝试做对的概率都是 30%。切换允许尝试的次数 k，看至少对一次的概率 pass@k 如何飙升。','看榜单时必须问清是 pass@1 还是 pass@5：多次抽签取最好结果，天然比一次做对容易得多。',0,['pass@1（只试 1 次）','pass@3（独立试 3 次）','pass@5（独立试 5 次）'],0],
['ai_new_114','智能体技能包','给通用大脑按需插上标准化操作手册与工具','同一个通用 AI 底座，面对不同校园工作流只需按需加载对应技能包，就能按规范步骤稳定执行。','技能包把操作规范、模板和检查脚本封装成可复用模块，不用为了每件新差事重新训练整个大模型。',0,['仅通用对话','挂接「错题归档」技能','挂接「格式校验」技能'],0],
['ai_new_119','前沿安全分级与能力阈值','能力越过红线前，防护等级必须同步升级','按前沿模型安全框架，当模型在生物、网安等高危测试里逼近预设能力阈值时，自动触发更严格的防护锁。','不是等出事才补救，而是事先定好可测的能力警戒线：过线就必须先补齐安全防护和人工审核才能发布。',0,['常规 1 级','警戒阈值 2 级','高危红线 3 级'],0],
['ai_new_120','机械可解释性','不只看输入输出，试着看清内部哪条电路在干活','面对「北京对应的国家是」这道题，切换黑箱视角和内部电路视角，观察语义概念和关系电路如何协作得出「中国」。','机械可解释性希望像拆解精密电路一样找出神经网络内部负责特定概念与推理的特征通路，帮助定位幻觉与偏见。',0,['黑箱视角（只看进出）','拆开内部概念电路'],0]
];

function draw(idx,state){
const rec=data[idx], id=rec[0], name=rec[1];
const ink='#0F172A',grey='#475569',blue='#1D56D8',green='#087A6A',orange='#B45309',red='#C82333',purple='#6345C9';
const pale='#EFF6FF',mint='#ECFBF7',warm='#FEF7EA',rose='#FEF2F2',lilac='#F5F3FF',white='#FFFFFF',thin='#CBD5E1';
let svg='',h=340,answer='',alt='';
const box=(x,y,w,hh,f,r=10,s='none',sw=1.5)=>{svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="'+r+'" fill="'+f+'"'+(s!=='none'?' stroke="'+s+'" stroke-width="'+sw+'"':'')+'/>'};
const txt=(x,y,t,c=ink,sz=17,a='middle',wt=700)=>{svg+='<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+sz+'" font-weight="'+wt+'" text-anchor="'+a+'">'+esc(String(t))+'</text>'};
const line=(x1,y1,x2,y2,c=thin,sw=1.8,d='')=>{svg+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+sw+'"'+(d?' stroke-dasharray="'+d+'"':'')+' stroke-linecap="round"/>'};
const path=(d,c=blue,sw=2.4,da='')=>{svg+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'"'+(da?' stroke-dasharray="'+da+'"':'')+' stroke-linecap="round" stroke-linejoin="round"/>'};
const dot=(x,y,c=blue,r=6,s='')=>{svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="2"':'')+'/>'};
const tag=(x,y,t,bg,c,w=88,sz=16)=>{box(x-w/2,y-17,w,34,bg,17);txt(x,y+6,t,c,sz)};
const arrow=(x1,y1,x2,y2,c=blue,sw=2.4)=>{
line(x1,y1,x2,y2,c,sw);
const ang=Math.atan2(y2-y1,x2-x1),l=9;
const p1x=x2-l*Math.cos(ang-.48),p1y=y2-l*Math.sin(ang-.48);
const p2x=x2-l*Math.cos(ang+.48),p2y=y2-l*Math.sin(ang+.48);
svg+='<polygon points="'+x2+','+y2+' '+p1x.toFixed(1)+','+p1y.toFixed(1)+' '+p2x.toFixed(1)+','+p2y.toFixed(1)+'" fill="'+c+'"/>';
};

switch(id){
case 'ai_ext_046':{
h=330;
const words=['小明','捡到','小猫，','喂饱了','它'];
const xs=[64,152,240,328,416];
txt(240,32,'同一句话，两组注意力各看一条线索',grey,16);
if(state===0||state===2){
path('M152 148 Q108 58 64 148',blue,4.2);
tag(120,78,'捡到 → 小明 82%',pale,blue,166,15);
}
if(state===1||state===2){
path('M416 190 Q328 286 240 190',green,4.2);
tag(328,262,'它 → 小猫 76%',mint,green,170,15);
}
words.forEach((w,i)=>{
const head=i<2?0:i===2||i===4?1:-1,hl=head>=0&&(state===head||state===2);
box(xs[i]-35,148,70,42,hl?(head?mint:pale):white,10,hl?(head?green:blue):thin,hl?2.4:1.4);
txt(xs[i],175,w,hl?(head?green:blue):ink,18);
});
answer=state===0?'读到「捡到」时，头 1 给「小明」的权重是 82%。':state===1?'读到「它」时，头 2 给「小猫」的权重是 76%。':'两条线索合起来，能帮助判断谁捡到了小猫，以及后来喂饱的是谁。';
alt='小明捡到小猫，喂饱了它。蓝线连向动作发出者小明，绿线连向代词所指的小猫。';break;
}
case 'ai_new_054':{
h=335;
const big=state===1,n=big?400:20,z=1.96;
const x0=122,wBar=254,px=v=>x0+wBar*v/100;
const rows=[['模型 A',80,blue],['模型 B',75,grey]].map(([lbl,v,c])=>{
const p=v/100,k=z*z/n,center=(p+k/2)/(1+k),half=z*Math.sqrt((p*(1-p)+k/4)/n)/(1+k);
return {lbl,v,c,lo:100*(center-half),hi:100*(center+half)}
});
txt(240,34,'各测 '+n+' 题，横线表示答对率的估计范围',ink,17);
rows.forEach(({lbl,v,c,lo,hi},i)=>{
const y=96+i*86;
txt(20,y+6,lbl,c,17,'start');
line(x0,y,x0+wBar,y,thin,3);
line(px(lo),y,px(hi),y,c,5);
for(const end of [lo,hi])line(px(end),y-10,px(end),y+10,c,2.6);
dot(px(v),y,c,7);
txt(450,y+6,v+'%',c,17,'end');
txt(244,y+32,Math.round(lo)+'% ～ '+Math.round(hi)+'%',c,15);
});
tag(240,258,big?'范围变窄了，两段仍有重叠':'题目少，答对率的估计范围比较宽',big?pale:warm,big?blue:orange,362,16);
txt(240,308,'不能只看两段是否重叠就断定差异显著',grey,15);
answer=big?'A 答对 320 道，B 答对 300 道。题量增多，估计更精细，但仍要检验这 5 个百分点的差距。':'A 答对 16 道，B 答对 15 道。只差一道题，答对率就相差 5 个百分点。';
alt='两组答对率的估计区间随题量增加而变窄，两种题量下都还有重叠。';break;
}
case 'ai_new_017':{
h=340;
const steps=[
{toks:[['人','工','智','能'],['人','工'],['工','人']],hi:'人 + 工（共 2 次，最高频）',cnt:8},
{toks:[['人工','智','能'],['人工'],['工','人']],hi:'智 + 能（合并高频搭配）',cnt:6},
{toks:[['人工','智能'],['人工'],['工','人']],hi:'词元总数从 8 块压缩到 5 块 ✓',cnt:5}
];
const cur=steps[state];
txt(24,34,'词料样本',grey,16,'start');txt(456,34,'当前词元总数：'+cur.cnt+' 块',blue,16,'end');
cur.toks.forEach((arr,r)=>{
const y=74+r*64;
txt(24,y+24,'词 '+(r+1),grey,15,'start');
let cx=78;
arr.forEach(tk=>{
const w=tk.length>1?86:48;
const merged=tk.length>1;
box(cx,y,w,38,merged?mint:pale,9,merged?green:blue,1.8);
txt(cx+w/2,y+25,tk,merged?green:blue,18);
cx+=w+12;
});
});
line(22,262,458,262);
tag(240,302,cur.hi,state===2?mint:warm,state===2?green:orange,340,16);
answer=state===0?'初始把三个词全部切成单个字，一共需要 8 个词元。':state===1?'「人」和「工」相邻出现次数最多，优先合并成一个整体词块「人工」，词元降到 6 块。':'继续合并高频搭档「智能」，总词元减到 5 块，常见组合更省空间，新词仍能用单字拼出。';
alt='三行词块从单字逐步合并成高频双字词块，词元数由 8 减至 5。';break;
}
case 'ai_new_091':{
h=345;
const raw=[155,160,162,158,1800], clean=[155,160,162,158,180];
const vals=state?clean:raw, avg=Math.round(vals.reduce((a,b)=>a+b,0)/vals.length);
txt(240,32,'五位同学身高记录（单位：厘米）',grey,16);
vals.forEach((v,i)=>{
const x=26+i*88, bad=(!state&&i===4);
box(x,58,76,72,bad?rose:pale,10,bad?red:blue,bad?2.4:1.4);
txt(x+38,84,'同学 '+(i+1),bad?red:grey,13);
txt(x+38,113,v,bad?red:ink,bad?18:20);
});
arrow(240,140,240,174,state?green:red,2.8);
box(54,182,372,82,state?mint:rose,14,state?green:red,2);
txt(240,214,'算出的全组平均身高：'+avg+' 厘米',state?green:red,21);
txt(240,246,state?'修正多敲的 0（1800 → 180）后，均值合理可信 ✓':'1 个错录把均值拉成 487 厘米，比一层楼还高 ✕',state?green:red,14);
txt(240,308,'做分析或练 AI 前先查错录与单位，比盲目套算法更重要',grey,14.5);
answer=state?'核查把多敲一位零的 1800 改为 180 后，五人平均身高恢复为合理的 163 厘米。':'不检查数据就直接求平均，1 个错录的 1800 把全组平均身高拉偏到离谱的 487 厘米。';
alt='五个身高数据卡片下方汇总出平均身高，展示单个异常值对结果的剧烈拉偏。';break;
}
case 'ai_new_092':{
h=345;
const a=['好','好','差','差','好','差'];
const b=state?['好','好','差','差','好','好']:['好','差','好','差','好','好'];
let agree=0;
txt(30,36,'样本',grey,15,'start');
for(let i=0;i<6;i++)txt(122+i*58,36,'#'+(i+1),grey,15);
txt(30,90,'甲标',blue,16,'start');
txt(30,152,'乙标',purple,16,'start');
for(let i=0;i<6;i++){
const x=122+i*58, same=a[i]===b[i]; if(same)agree++;
box(x-22,66,44,36,pale,8,blue,1.4);txt(x,90,a[i],blue,16);
box(x-22,128,44,36,lilac,8,purple,1.4);txt(x,152,b[i],purple,16);
tag(x,204,same?'一致':'分歧',same?mint:rose,same?green:red,48,13);
}
line(22,240,458,240);
const pct=Math.round(agree/6*100);
box(48,256,384,64,state?mint:rose,12,state?green:red,1.8);
txt(240,285,'两人一致率：'+agree+' / 6（'+pct+'%）',state?green:red,19);
txt(240,309,'还有 '+(a.length-agree)+' 条存在分歧，需要核对标准和原评语',state?green:red,14);
answer=(state?'细则明确后':'细则含糊时')+'，两人有 '+agree+'/'+a.length+' 条标注一致（'+pct+'%）。一致率衡量两人是否同意，不能直接当作正确率。';
alt='两行标注员对六条样本的标签逐列对照，绿色标一致、红色标分歧。';break;
}
case 'ai_new_093':{
h=335;
const items=[['最简基线（天天猜晴）',80,grey],['新模型（未调优）',78,red],['新模型（调优后）',91,green]];
txt(240,34,'本地 80% 日子是晴天：用基线照出真假提升',grey,16);
items.forEach(([lbl,v,c],i)=>{
const y=74+i*74, on=i===state;
if(on)box(16,y-14,448,58,i===2?mint:i===1?rose:pale,12,c,2);
txt(28,y+10,lbl,on?c:ink,16,'start');
box(28,y+22,350,14,'#dfe8f4',7);
box(28,y+22,350*(v/100),14,c,7);
txt(448,y+28,v+'%',c,19,'end');
});
line(28+350*.8,56,28+350*.8,274,orange,2,'5 4');
txt(28+350*.8,292,'基线 80% 参照线',orange,14);
answer=state===0?'哪怕完全不懂气象、每天无脑猜晴天，准确率也有 80%，这就是最低对照基线。':state===1?'新模型考了 78%，单看好像不低，但还输给无脑猜晴的基线，说明目前反而帮了倒忙。':'改进后达到 91%，稳稳高出简单基线 11 个百分点，这才证明模型真学到了有效规律。';
alt='三条模型准确率柱状条与一条 80% 橙色虚线基线对比。';break;
}
case 'ai_new_095':{
h=356;
const cases=[
{id:'[1]',title:'自然杂志 2024 · 模型坍塌',claim:'AI 声称：反复拿合成数据训练会让模型退化',s1:'查到真实原文 ✓',s2:'原文结论与句意一致 ✓',ok:true,msg:'两关全过：出处真实、原意相符 ✓'},
{id:'[2]',title:'国际 AI 学报 2025 · 万能公式',claim:'AI 声称：按某万能公式可 100% 提分',s1:'全网查无此文 ✕',s2:'作者与期刊均为拼凑 ✕',ok:false,msg:'第一关即淘汰：AI 编造的假文献 ✕'},
{id:'[3]',title:'PNAS 2025 · 数学辅导研究',claim:'AI 声称：直接问 AI 闭卷考试也能涨分',s1:'原文确实存在 ✓',s2:'原文实测闭卷反低 17% ✕',ok:false,msg:'第二关淘汰：真文献配反结论（张冠李戴）✕'}
];
const cur=cases[state];
box(24,18,432,86,pale,12,blue,1.6);
txt(40,42,'待核查引文 '+cur.id+' · '+cur.title,blue,14.5,'start');
txt(40,74,cur.claim,ink,15,'start');
arrow(240,106,240,136,blue,2.4);
box(24,142,204,90,cur.ok||state===2?mint:rose,12,cur.ok||state===2?green:red,1.8);
txt(126,172,'第一关：查文在不在',grey,14);
txt(126,206,cur.s1,cur.ok||state===2?green:red,16);
box(252,142,204,90,cur.ok?mint:rose,12,cur.ok?green:red,1.8);
txt(354,172,'第二关：核对原话',grey,14);
txt(354,206,cur.s2,cur.ok?green:red,13.5);
box(24,262,432,64,cur.ok?mint:rose,12,cur.ok?green:red,2);
txt(240,300,cur.msg,cur.ok?green:red,16);
answer=state===0?'引文 [1] 既能查到真实原文，内容也和正文说法一致，核查通过。':state===1?'引文 [2] 看起来格式工整，但根本查无此文，是模型编造的假引用。':'引文 [3] 虽然论文真实存在，但正文把原文结论说反了，同样不能直接采信。';
alt='引文经两关核查卡片检验真实性与原意一致性。';break;
}
case 'ai_new_097':{
h=335;
const runs=state?[86.2,86.1,86.2]:[89.4,73.8,82.5];
const col=state?green:orange;
txt(240,34,state?'锁定数据版本 + 随机种子：三次重跑高度一致':'未锁定随机种子与环境：三次重跑分数乱跳',col,16);
runs.forEach((v,i)=>{
const y=76+i*66;
txt(28,y+24,'第 '+(i+1)+' 次重跑',ink,16,'start');
box(134,y+6,246,24,'#e2ebf6',7);
box(134,y+6,246*(v/100),24,col,7);
txt(452,y+25,v.toFixed(1)+'%',col,18,'end');
});
box(32,272,416,46,state?mint:warm,12,col,1.8);
txt(240,301,state?'最大差值仅 0.1 个百分点，结论可复现 ✓':'最大差值达 15.6 个百分点，分不清变强还是碰运气 ✕',col,15);
answer=state?'固定数据集版本、代码和随机种子后，三次复跑都在 86.1%～86.2%，结果稳定可复现。':'不固定随机种子与依赖版本，同一程序重跑三次结果差了十几个百分点，无法可靠验收。';
alt='三次重跑得分条对比波动幅度，展示锁定随机种子的稳定性。';break;
}
case 'ai_new_099':{
h=345;
const tiers=[
{lbl:'狭义 AI（今天已普及）',desc:'下棋、翻译等单项极强，换项即失效',w:135,c:blue,bg:pale},
{lbl:'通用人工智能 AGI（前沿探索）',desc:'跨领域自主迁移学习，尚未完全实现',w:255,c:orange,bg:warm},
{lbl:'超级人工智能 ASI（远期假设）',desc:'理论推演中全面超越人类专家的假想',w:380,c:purple,bg:lilac}
];
txt(240,32,'科学分清现实能力与远期假设边界',grey,16);
tiers.forEach((tr,i)=>{
const y=62+i*88, on=i===state;
box(24,y,432,74,on?tr.bg:white,12,on?tr.c:thin,on?2.4:1.4);
txt(38,y+28,tr.lbl,on?tr.c:ink,16.5,'start');
box(38,y+40,396,12,'#e5edf7',6);
box(38,y+40,tr.w,12,tr.c,6);
txt(38,y+66,tr.desc,grey,13.5,'start');
});
answer=state===0?'今天能看到的几乎全是狭义或准通用工具：特定任务表现惊艳，但仍会犯低级常识错。':state===1?'AGI 是科研界正在攻关的跨任务通用智能目标，目前尚无公认完全达标的系统。':'ASI 是目前尚未存在的理论假设概念，讨论它不是制造恐慌，而是提前研究长期安全护栏。';
alt='三层能力阶梯条清楚区分已普及的狭义 AI、探索中的 AGI 和远期假设的 ASI。';break;
}
case 'ai_new_102':{
h=345;
const topLbl=state===1?'回答乙（条理精炼）':'回答甲（偏长略啰嗦）';
const botLbl=state===1?'回答甲（偏长略啰嗦）':'回答乙（条理精炼）';
txt(240,32,state===2?'双向互换复核：揭露「谁排上面就判谁赢」的偏见':'同一对回答，交给 AI 评委选更好的一条',state===2?green:blue,15.5);
box(28,58,424,62,state<2?mint:pale,12,state<2?green:blue,2);
txt(44,96,'第 1 位：'+topLbl,ink,16,'start');
if(state<2)tag(392,89,'AI 判胜',mint,green,86,14);
box(28,136,424,62,white,12,thin,1.5);
txt(44,174,'第 2 位：'+botLbl,ink,16,'start');
box(28,224,424,96,state===2?mint:warm,12,state===2?green:orange,1.8);
if(state===0){txt(240,260,'AI 评委判：排在第 1 位的「甲」获胜',orange,16.5);txt(240,292,'先别急着信，试试把甲乙上下调换再判一次',grey,14);}
else if(state===1){txt(240,260,'内容一字未改，AI 改判排第 1 的「乙」获胜！',red,16.5);txt(240,292,'这就暴露了典型的「位置偏见」',red,14.5);}
else{txt(240,260,'正反顺序各评一次 + 人工抽查复核 ✓',green,17);txt(240,292,'两次互换结论打架 → 标为平局或转交人工裁定',green,14);}
answer=state===0?'甲排在上方时，AI 评委把胜利给了甲。':state===1?'把完全相同的甲乙对调位置，AI 评委立刻改判排在上面的乙赢，说明它受位置偏见影响。':'正规评测必须把候选答案互换位置测两次，并用人工抽检兜底，不能盲信单次 AI 打分。';
alt='上下两张回答卡展示互换顺序后 AI 评委改变判决的位置偏见及消偏方法。';break;
}
case 'ai_new_103':{
h=345;
const steps=[
['① 思考规划','拆解需求：须先查周五降雨概率',blue,pale],
['② 调用工具','调用天气接口（本地 · 周五）',purple,lilac],
['③ 观察返回','接口返回：周五小雨，概率 80%',orange,warm],
['④ 给出答复','周五有雨（80%），建议带伞 ✓',green,mint]
];
txt(240,30,'智能体执行日志：每步可回放、可排错',grey,16);
steps.forEach(([t,d,c,bg],i)=>{
const y=52+i*68, active=i<=state, cur=i===state;
box(24,y,432,54,cur?bg:active?white:'#f1f5f9',10,cur?c:active?c:thin,cur?2.4:1.3);
tag(82,y+27,t,active?bg:'#e2e8f0',active?c:grey,96,13.5);
txt(144,y+32,d,active?ink:grey,13.5,'start');
if(i<3)arrow(82,y+54,82,y+68,i<state?c:thin,2);
});
answer='当前停在「'+steps[state][0]+'」：'+steps[state][1]+'。完整记录这条轨迹，出错时就能精准回查哪一步跑偏。';
alt='四步纵向智能体轨迹链，依次展示规划、调用工具、读取结果和回复。';break;
}
case 'ai_new_104':{
h=340;
box(22,22,436,54,pale,12,blue,1.6);
txt(240,56,'「帮我订明早 7 点去北京的高铁票」',ink,17);
arrow(240,78,240,108,blue,2.4);
box(134,112,212,44,mint,10,green,2);
txt(240,140,'识别意图：订火车票 ✓',green,17);
const slots=[['时间','明早 7 点',true],['终点','北京',true],['车种','高铁',true],['出发地','空缺！',false]];
slots.forEach(([k,v,ok],i)=>{
const x=22+i*111, show=state>=1, warn=state===2&&!ok;
box(x,182,102,82,warn?rose:show&&ok?pale:white,10,warn?red:show&&ok?blue:thin,warn?2.4:1.6);
txt(x+51,210,k,grey,14);
txt(x+51,244,show?v:'待填',warn?red:show?ink:grey,15.5);
});
tag(240,304,state===0?'第 1 步先判定用户想办什么业务':state===1?'第 2 步把句子里的关键信息对号入座填进槽位':'第 3 步发现「出发地」空缺 → 必须先追问补齐 ✓',state===2?warm:pale,state===2?orange:blue,374,15);
answer=state===0?'意图识别先弄清整句话的目标是「订火车票」，而不是查天气或退票。':state===1?'槽位填充把明早 7 点、北京、高铁分别装进时间、终点和车种三个字段。':'检查发现「出发地」槽位还空着，可靠系统会立刻停住并先问清出发城市。';
alt='用户语句向下拆分为意图框和四个槽位框，红色标出缺失的出发地槽位。';break;
}
case 'ai_new_105':{
h=345;
const smart=state===1;
txt(240,32,smart?'主动学习：把 2 次标注机会花在分界线最犹豫的点':'随机标注：把 2 次机会浪费在早就稳稳分清的远处',smart?green:orange,15.5);
box(28,54,424,196,white,14,thin,1.5);
line(240,58,240,246,'#cbd5e1',2,'5 4');
txt(240,74,'真实分界线',grey,12.5);
if(smart){line(238,58,242,246,green,3.4);}
else{line(184,58,296,246,orange,3.2);}
const pts=[[82,110,'a'],[104,190,'a'],[144,148,'a'],[220,124,'a'],[224,194,'a'],[258,128,'b'],[262,188,'b'],[346,112,'b'],[376,178,'b'],[406,136,'b']];
const picks=smart?[3,5]:[0,8];
pts.forEach(([x,y,cls],i)=>{
const picked=picks.includes(i);
dot(x,y,picked?(cls==='a'?blue:green):'#94a3b8',picked?10:6.5,picked?orange:'');
if(picked)txt(x,y-14,'标',orange,12.5);
});
box(28,266,424,58,smart?mint:warm,12,smart?green:orange,1.8);
txt(240,293,smart?'只标 2 个边界点 → 分界线立刻贴紧真实位置 ✓':'随机标了 2 个远离边界的点 → 分界线依然歪斜',smart?green:orange,15.5);
txt(240,315,'同样只花 2 次人工标注，主动挑难样本效率高得多',grey,13.5);
answer=smart?'主动学习挑出紧贴分界线、模型最拿不准的 2 个点请人标，分界线一下就校准到位。':'随机抽到左右两端的明显样本，模型本来就分得清，标完后中间分界线几乎没变准。';
alt='二维散点平面对比随机选远处样本与主动选边界模糊样本对分类线的影响。';break;
}
case 'ai_new_106':{
h=345;
const trained=state===1;
txt(240,32,trained?'对比学习后：同猫不同角度靠极近，狗和单车被推远':'训练前：猫、狗、单车在向量空间里杂乱混在一起',trained?green:grey,15.5);
box(28,52,424,224,white,14,thin,1.5);
const a=trained?[166,126]:[184,168];
const p=trained?[166,188]:[322,116];
const n1=trained?[376,98]:[238,142];
const n2=trained?[372,226]:[148,228];
if(trained){
svg+='<circle cx="166" cy="157" r="64" fill="rgba(13,140,104,0.10)" stroke="'+green+'" stroke-width="1.8" stroke-dasharray="5 4"/>';
arrow(a[0],a[1]+19,p[0],p[1]-19,green,2.6);
arrow(a[0]+48,a[1]-4,n1[0]-38,n1[1]+8,red,2.2);
arrow(p[0]+48,p[1]+6,n2[0]-42,n2[1]-8,red,2.2);
}
tag(a[0],a[1],'橘猫正脸',pale,blue,92,14);
tag(p[0],p[1],'橘猫侧脸',mint,green,92,14);
tag(n1[0],n1[1],'柴犬',rose,red,72,14);
tag(n2[0],n2[1],'自行车',rose,red,78,14);
txt(240,312,trained?'正样本距离拉近，负样本推远，不靠长标签也能学会认物 ✓':'还没拉开距离时，猫的侧脸反而离柴犬更近',trained?green:orange,15.5);
answer=trained?'经过拉近同类、推远异类的对比学习，两张橘猫照片紧紧聚在一起，狗和自行车被远远推开。':'训练前模型不懂谁和谁是同类，橘猫正脸甚至离柴犬比离自己的侧脸还近。';
alt='向量平面上两张猫图被拉近聚拢，狗和自行车被箭头推远。';break;
}
case 'ai_new_107':{
h=345;
const dpo=state===1;
txt(240,32,dpo?'DPO 直接偏好优化：跳过独立打分模型，一步调优':'传统 RLHF：先训打分模型，再用强化学习绕圈调优',dpo?green:blue,15.5);
box(24,58,432,54,pale,12,blue,1.5);
txt(240,91,'人类对照样本：清晰回答 ✓  优于  啰嗦跑题 ✕',ink,15.5);
if(!dpo){
arrow(240,114,240,144,blue,2.4);
box(92,148,296,46,warm,10,orange,1.8);txt(240,177,'第 1 步：先额外训练一个「打分奖励模型」',orange,15);
arrow(240,196,240,224,orange,2.4);
box(72,228,336,46,lilac,10,purple,1.8);txt(240,257,'第 2 步：在线采样 + 强化学习（PPO）反复调参',purple,15);
txt(240,312,'环节多、显存吃紧，调不好容易偏航或奖励投机',grey,14.5);
}else{
arrow(160,114,132,164,green,2.8);
arrow(320,114,348,164,red,2.8);
box(32,168,200,76,mint,12,green,2);txt(132,200,'直接拉高好回答概率',green,16);txt(132,228,'↑ 更常说出清晰答案',green,13.5);
box(248,168,200,76,rose,12,red,2);txt(348,200,'直接压低差回答概率',red,16);txt(348,228,'↓ 少说啰嗦跑题话',red,13.5);
tag(240,296,'省去单独奖励模型，训练更稳、成本更低 ✓',mint,green,330,15);
}
answer=dpo?'DPO 直接拿好坏对照对更新语言模型本身，省去了单独训练奖励模型和复杂在线强化学习的环节。':'传统 RLHF 需要先训奖励模型再跑强化学习回路，模块多、显存和调参开销都更大。';
alt='对比两阶段 RLHF 流程与直接拉高好回答压低差回答的 DPO 路径。';break;
}
case 'ai_new_108':{
h=345;
const macro=state===1;
txt(240,32,'同一份成绩单：大类 90 题对 81 道，小类 10 题只对 2 道',grey,15);
box(26,54,206,86,pale,12,blue,1.6);txt(129,84,'常见类（90 题）',blue,15);txt(129,118,'81 / 90 = 90%',ink,20);
box(248,54,206,86,rose,12,red,1.6);txt(351,84,'罕见类（10 题）',red,15);txt(351,118,'2 / 10 = 20%',red,20);
arrow(129,144,210,178,blue,2.2);arrow(351,144,270,178,red,2.2);
box(32,184,416,130,macro?mint:warm,14,macro?green:orange,2);
if(!macro){
txt(240,218,'微平均（按总题数合并算）',orange,17);
txt(240,254,'(81 + 2) ÷ (90 + 10) = 83%',orange,23);
txt(240,292,'看着有 83%，却把罕见类 20% 的惨状彻底遮住了 ✕',red,14.5);
}else{
txt(240,218,'宏平均（每一类权重相等）',green,17);
txt(240,254,'(90% + 20%) ÷ 2 = 55%',green,23);
txt(240,292,'立刻拉低到 55%，一眼揪出罕见类严重短板 ✓',green,14.5);
}
answer=macro?'宏平均把常见类（90%）和罕见类（20%）同等看待，平均只有 55%，立刻暴露小类短板。':'微平均按总题数算得 83/100 = 83%，大类题多直接把小类只对 20% 的硬伤盖住了。';
alt='两张类别成绩卡汇总到微平均 83% 或宏平均 55% 的计算板。';break;
}
case 'ai_new_109':{
h=345;
const fix=state===1,hit=fix?4:0,falseAlarm=fix?7:0,correct=95-falseAlarm+hit;
txt(240,32,'同一批 100 件，红点是 5 个次品，圈出的是检出的次品',ink,15);
box(26,48,428,106,white,12,thin,1.5);
for(let i=0;i<100;i++){
const x=50+i%20*20,y=65+Math.floor(i/20)*18;
dot(x,y,i>=95?red:'#94a3b8',5);
if(i>=95&&i<95+hit)dot(x,y,'none',8,green);
}
txt(240,178,'检出 '+hit+' 个次品，漏掉 '+(5-hit)+' 个，误报 '+falseAlarm+' 个合格品',ink,16);
box(36,196,196,112,pale,12,blue,1.6);txt(134,230,'总准确率',blue,15);txt(134,274,correct+'%',ink,28);
box(248,196,196,112,fix?mint:rose,12,fix?green:red,2);txt(346,230,'次品检出率（召回）',fix?green:red,15);txt(346,274,hit*20+'%',fix?green:red,28);
answer=fix?'在这个例子里，找出 4 个次品，另有 88 个合格品判断正确。总共判对 92 件，但有 7 件合格品被误报。':'全猜合格能判对 95 件，却会漏掉全部 5 个次品。';
alt='同一批一百件产品，五个红点表示次品，绿色圆圈表示正确检出的次品。';break;
}
case 'ai_new_110':{
h=340;
const cols=[['光照时长',58,red],['土壤湿度',76,blue],['花盆编号',90,grey]];
const cur=cols[state],drop=90-cur[1];
const result=drop?'比原来低 '+drop+' 个百分点':'本次准确率没有变化';
txt(240,32,'原模型准确率 90%：不重训，只把测试表一列随机打乱',grey,15);
cols.forEach(([lbl,v,c,note],i)=>{
const y=66+i*68, on=i===state;
box(24,y,432,54,on?(i===0?rose:i===1?pale:'#f1f5f9'):white,10,on?c:thin,on?2.4:1.3);
txt(38,y+30,'只打乱「'+lbl+'」',on?c:ink,15.5,'start');
box(224,y+16,162,18,'#e2ebf6',6);
box(224,y+16,162*(v/100),18,on?c:'#94a3b8',6);
txt(444,y+32,v+'%',on?c:grey,18,'end');
});
line(224+162*.9,58,224+162*.9,264,green,2,'4 4');
tag(240,302,result,state===0?rose:state===1?pale:'#e2e8f0',cur[2],300,15.5);
answer='打乱「'+cur[0]+'」后，模型准确率从 90% 变为 '+cur[1]+'%，'+result+'。';
alt='三列特征轮流随机打乱后对应的测试准确率条与 90% 基准虚线对比。';break;
}
case 'ai_new_111':{
h=345;
const fair=state===1;
const gA=fair?8:9, gB=fair?8:5;
txt(240,32,'两组各有 10 位完全达标的学生，对比实际录取比例',grey,15.5);
[['甲组达标 10 人',gA,blue],['乙组达标 10 人',gB,fair?green:red]].forEach(([lbl,n,c],r)=>{
const y=74+r*94;
txt(28,y,lbl,c,16,'start');txt(452,y,'录取 '+n+'/10（'+n*10+'%）',c,17,'end');
for(let i=0;i<10;i++){
const x=42+i*42;
box(x-14,y+14,28,36,i<n?c:'#e2e8f0',7);
txt(x,y+38,i<n?'✓':'—',i<n?white:grey,15);
}
});
box(28,256,424,66,fair?mint:rose,12,fair?green:red,2);
txt(240,285,fair?'两组达标者通过率均为 80% → 满足机会均等 ✓':'同样达标，甲组 90% 录而乙组仅 50% → 机会不均等 ✕',fair?green:red,15.5);
txt(240,310,'核心盯住：真正达标的人不能因为所属群体而被多刷掉',grey,13.5);
answer=fair?'校准后甲乙两组真正达标者的真阳性率都是 80%，没有让某一组的合格者吃亏。':'未校准前，同样达标的 10 位学生里甲组录了 9 位，乙组却漏掉了 5 位，明显违背机会均等。';
alt='两行十格达标学生方块对比甲乙两组的实际录取通过格数。';break;
}
case 'ai_new_112':{
h=340;
const trace=state===1;
const nodes=[
['原始气象表','实测 18℃（缺测留空）',blue,pale],
['清洗脚本 v2','误把空格全填成了 0℃！',trace?red:orange,trace?rose:warm],
['训练特征表','混入大量 0℃ 假低温',trace?red:grey,trace?rose:white],
['线上预测','误报「突发寒潮 0℃」✕',red,rose]
];
txt(240,30,trace?'沿数据血缘倒查：一秒锁定罪魁祸首「清洗脚本 v2」':'顺看数据加工流：每个环节环环相扣',trace?red:blue,15.5);
nodes.forEach(([t,d,c,bg],i)=>{
const y=52+i*68;
box(36,y,408,50,bg,10,c,trace&&i===1?3:1.6);
txt(52,y+31,t,c,15.5,'start');
txt(428,y+31,d,ink,14,'end');
if(i<3){
if(trace)arrow(240,y+66,240,y+52,red,2.6);
else arrow(240,y+52,240,y+66,blue,2.2);
}
});
answer=trace?'从离谱警报顺着血缘图倒查回去，立刻定位是「清洗脚本 v2」把缺测填成 0℃，修脚本即可根治。':'每份数据都要记清来源表、清洗版本和合并路径，这就是数据溯源与数据血缘。';
alt='四级数据加工链条对比正向流动与红色反向倒查定位故障节点。';break;
}
case 'ai_new_113':{
h=340;
const ks=[1,3,5], k=ks[state], p=0.3;
const pass=Math.round((1-Math.pow(1-p,k))*1000)/10;
txt(240,32,'单次做对把握只有 30%，允许试 '+k+' 次，至少对 1 次的概率',grey,15);
for(let i=0;i<5;i++){
const x=42+i*84, active=i<k;
box(x,58,68,68,active?pale:'#eef2f7',12,active?blue:thin,active?2.2:1.2);
txt(x+34,86,'第 '+(i+1)+' 次',active?blue:grey,13);
txt(x+34,112,active?'30%':'未用',active?ink:grey,16);
}
box(34,154,412,92,state===0?warm:mint,14,state===0?orange:green,2);
txt(240,188,'pass@'+k+' = 1 − 0.7^'+k+' = '+pass+'%',state===0?orange:green,24);
box(54,206,372,18,'#dfe8f4',9);
box(54,206,372*(pass/100),18,state===0?orange:green,9);
txt(240,292,'k 越大数字越漂亮，但真实干活往往没耐心让你反复重抽五次',grey,14.5);
answer='单次把握 30% 时，pass@'+k+' 等于 '+pass+'%。看评测榜一定要看清允许试了几次，别把 pass@5 当成一次做对的水平。';
alt='五次尝试方格和进度条直观计算 pass@1、pass@3、pass@5 的通过率跃升。';break;
}
case 'ai_new_114':{
h=345;
txt(240,32,'同一套通用大模型底座，按需插拔标准化技能包',grey,15.5);
box(116,54,248,64,pale,14,blue,2);
txt(240,84,'通用 AI 底座（无需重训）',blue,17);
txt(240,106,'读写理解 + 基础推理',grey,13);
const sks=[
['错题归档技能','内置规范 + 分类模板 + 校验脚本',green,mint],
['格式校验技能','内置检查清单 + 一键纠错规则',purple,lilac]
];
sks.forEach(([t,d,c,bg],i)=>{
const x=26+i*222, on=(state===1&&i===0)||(state===2&&i===1);
box(x,158,206,86,on?bg:white,12,on?c:thin,on?2.6:1.4);
txt(x+103,190,t,on?c:ink,16);
txt(x+103,218,d,grey,12.5);
if(on)arrow(x+103,156,240+(i?48:-48),120,c,2.8);
});
box(26,268,428,54,state?mint:warm,12,state?green:orange,1.8);
txt(240,301,state===0?'未挂技能包：仅靠临时口头叮嘱，每次格式容易漂移':state===1?'已加载「错题归档」技能：按标准流程稳定输出归档表 ✓':'已加载「格式校验」技能：逐条自动过检零漏项 ✓',state?green:orange,15);
answer=state===0?'只靠通用对话时，每次做专业重复工作都要重新交代一长串规矩，容易漏步。':'把操作说明、模板和脚本打包成「'+sks[state-1][0]+'」按需挂接，模型不用重训就能稳稳照章办事。';
alt='通用模型底座下方插拔两个模块化技能包并连接输出状态。';break;
}
case 'ai_new_119':{
h=345;
const lv=[
{name:'常规能力 1 级',pct:28,c:green,bg:mint,act:'常规内容过滤与日志监测即可正常发布'},
{name:'逼近警戒阈值 2 级',pct:64,c:orange,bg:warm,act:'触发专项红队攻防测试与人工复核，补齐防护再上线'},
{name:'越过高危能力红线 3 级',pct:92,c:red,bg:rose,act:'自动冻结公开发布，必须升级隔离与权限锁并通过审计'}
][state];
txt(240,32,'先立可测能力红线，越线前强制升级安全防护',grey,15.5);
box(32,68,416,38,'#e2ebf6',10);
box(32,68,416*(lv.pct/100),38,lv.c,10);
line(32+416*.55,54,32+416*.55,120,orange,2.4,'5 4');
txt(32+416*.55,138,'警戒阈值',orange,13);
line(32+416*.82,54,32+416*.82,120,red,2.6,'5 4');
txt(32+416*.82,138,'高危红线',red,13);
box(32,164,416,144,lv.bg,14,lv.c,2.2);
tag(240,202,lv.name,lv.c,white,180,15.5);
txt(240,248,lv.act,lv.c,15.5);
txt(240,284,'核心逻辑：防护级别跟着实测能力走，绝不等出事再补救',grey,13.5);
answer='当前处于「'+lv.name+'」：'+lv.act+'。';
alt='横向能力计量条叠加两条警戒阈值虚线，并联动下方对应等级的强制防护动作。';break;
}
case 'ai_new_120':{
h=340;
const open=state===1;
txt(240,32,open?'机械可解释性：拆开神经网络，定位干活的内部特征电路':'黑箱视角：只看见进出的文字，内部是一团看不透的暗箱',open?green:grey,15);
tag(64,170,'北京',pale,blue,76,18);
arrow(106,170,136,170,blue,2.4);
if(!open){
box(142,96,196,148,'#1e293b',16,'#475569',2);
txt(240,164,'不透明黑箱',white,20);
txt(240,194,'只知输入输出，不知内部因果','#94a3b8',13);
}else{
box(142,74,196,192,'#f8fbff',16,green,2.2);
tag(240,114,'城市特征回路',pale,blue,144,14);
tag(240,170,'首都映射回路',mint,green,144,14);
tag(240,226,'国家输出回路',lilac,purple,144,14);
arrow(240,132,240,152,blue,2.2);
arrow(240,188,240,208,green,2.2);
}
arrow(342,170,372,170,open?green:blue,2.4);
tag(416,170,'中国',mint,green,76,18);
txt(240,308,open?'找到具体激活电路后，就能更精准排查幻觉和偏见根因 ✓':'黑箱里就算答对，也难确认它是真懂规律还是死背巧合',open?green:grey,14.5);
answer=open?'打开内部电路视图，可以看到「城市特征 → 首都映射 → 国家输出」几条特征通路协同激活并得出中国。':'黑箱视角只看输入「北京」得到「中国」，不知道模型内部究竟靠什么线索算出来的。';
alt='输入北京到输出中国之间，对比黑色不透明暗箱与内部三条串行特征电路。';break;
}
}
const summary=alt+' '+answer;
const full='<svg xmlns="'+SVG_NS+'" viewBox="0 0 480 '+h+'" style="width:100%;max-width:605px;margin:auto;display:block" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+esc(name+'。'+summary)+'"><rect width="480" height="'+h+'" fill="#F8FAFC"/>'+svg+'</svg>';
return {svg:full,note:answer};
}
return {data,draw};
})();

/* ---------- Book 5 (Logo-anchored Unified 7-Color PALETTE_V2, Day+Night Native) ---------- */
/* PALETTE_V2_START */
const B5_MOD=(()=>{
const data=[
['ai_new_126','项目规则文件与规范驱动','先读规则说明书，再动手改黑板报','班级黑板报换新同学和 AI 接手，切换「只靠口头交代」与「先读固定规则文件」，看前人栏位和配色会不会被改乱。','把配色、禁区和验收标准写进固定文档，每次开工自动读取，换谁接手都不走样。',2,['只靠口头临时交代','挂上固定规则文件 AGENTS.md'],0],
['ai_new_127','生命周期钩子','危险命令执行前，硬性安检钩子毫秒拦截','切换「只靠口头提醒」与「挂载执行前钩子 Hook」，观察 AI 误想执行清空文件夹命令时，系统到底靠什么拦住事故。','软提示只能提建议，确定性钩子程序才能在关键动作发生前做到百分之百拦截或留痕。',2,['只靠口头提示（软提醒）','挂上执行前钩子（硬安检）'],0],
['ai_new_128','先规划后执行','先列三步计划让老师拍板，再动手改赛程表','整理全校运动会赛程表前，切换「直接闷头改表」与「先规划后执行」，对比两种工作流的返工风险。','把调研、立计划、人工确认和正式改写拆成清晰阶段，越复杂的任务越省返工。',2,['直接动手改表（易翻车）','先规划后执行（Plan Mode）'],0],
['ai_new_130','提示词缓存','200 页校规手册，不用每问一题都重读一遍','全班连续追问同一本 200 页校规手册里的 3 个问题，切换是否开启提示词缓存，对照 AI 每轮实际重算的部分。','只有把不变的规则与手册固定放在对话最开头、一字不改，后续追问才能命中缓存。',2,['未开缓存（每轮全重算）','开启提示词缓存（复用前缀）'],0],
['ai_new_131','思考深度与推理预算','简单题秒回，复杂排考题再开高档验算','点选「低 / 中 / 高」三档思考预算，观察同一道多约束期末排考冲突题里，AI 的思考步数、等待开销与方案准确率如何变化。','思考深度不是越高越好；简单查词选低档，多约束推理和排错再切高档，把算力花在刀刃上。',3,['低档（快速直答）','中档（常规验算）','高档（深度推演）'],0],
['ai_new_132','智能体式检索增强','查到旧通知不硬抄，自己换词追搜最新修订','提问「今年校园垃圾分类最新要求」，切换「单次普通检索」与「智能体式检索」，看 AI 怎么自己发现不足并追查核对。','单次检索搜偏或过时就会照抄；智能体式检索通过查、评、改词追查闭环显著减少漏答。',2,['普通检索（搜一次硬答）','智能体式检索（自主追查）'],0],
['ai_new_135','隔离工作区','两位助手各用独立草稿间，改完核对再合并','让两个 AI 同时修改同一份电子班报，切换「挤在同一份原稿里改」与「各开独立隔离工作区」，看会不会互相覆盖打架。','并行让多个助手改稿或写代码时，先分独立副本工作区、自测后再合并，可彻底杜绝互相覆盖。',2,['共用同一份原稿（互相覆盖）','各开隔离工作区（Worktree）'],0],
['ai_new_138','生成式界面','不只回一屏纯文字，当场生成可调小工具','问 AI「存 1000 元、年利率 5%，单利和复利差多少」，切换纯文字回复与生成式界面，并点击切换 5 年和 15 年实时看差距。','生成式界面把大段公式文字变成可操作可视化工具，用完别忘了拿简单手算例子核验一遍。',3,['纯文字回复（干读公式）','生成式界面 · 5 年对比','生成式界面 · 15 年对比'],0],
['ai_new_140','首字延迟与吞吐速度','先看等多久蹦首字，再看每秒能吐多少字','同样生成 90 词元回复，切换甲、乙模型及同屏对比，一眼分清首字延迟（TTFT）与吞吐速度（TPS）两把快慢尺子。','实时聊天最怕首字延迟高（冷场久），长文档批处理更看重整体吞吐速度与总完工耗时。',3,['甲模型：首字快、吐字慢','乙模型：首字慢、吐字快','同屏对比：按场景选'],0],
['ai_new_142','词元计费与上下文成本','长对话每轮都重传前文，越聊费用越滚雪球','假设每轮净增 1 千词元，切换「第 1 轮 / 第 10 轮 / 第 20 轮」，直观看不清理旧记录时累计输入计费如何成倍上涨。','多轮对话每轮都会把历史记录重新打包送入模型计费；换话题另开新窗、压缩前文和用缓存最省费。',3,['第 1 轮（刚开新窗）','第 10 轮（持续累加）','第 20 轮（成本滚雪球）'],0]
];
const C={
teal:'var(--p2-teal)',tealBg:'var(--p2-teal-bg)',tealBd:'var(--p2-teal-bd)',tealOn:'var(--p2-teal-on)',
blue:'var(--p2-blue)',blueBg:'var(--p2-blue-bg)',blueBd:'var(--p2-blue-bd)',blueOn:'var(--p2-blue-on)',
purple:'var(--p2-purple)',purpleBg:'var(--p2-purple-bg)',purpleBd:'var(--p2-purple-bd)',purpleOn:'var(--p2-purple-on)',
amber:'var(--p2-amber)',amberTx:'var(--p2-amber-tx)',amberBg:'var(--p2-amber-bg)',amberBd:'var(--p2-amber-bd)',amberOn:'var(--p2-amber-on)',
red:'var(--p2-red)',redBg:'var(--p2-red-bg)',redBd:'var(--p2-red-bd)',redOn:'var(--p2-red-on)',
slate:'var(--p2-slate)',ink:'var(--p2-ink)',slateBg:'var(--p2-slate-bg)',slateBd:'var(--p2-slate-bd)',
stage:'var(--p2-stage)',card:'var(--p2-card)',line:'var(--p2-line)',track:'var(--p2-track)'
};
function draw(idx,state){
const [id,name]=data[idx];
const W=540,H=360;
let svg='',answer='',alt='';
const rect=(x,y,w,h,fill,r=10,stroke='none',sw=1.5,dash='')=>{
svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
};
const txt=(x,y,t,fill=C.ink,size=14,anchor='middle',weight=600)=>{
svg+='<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
};
const pill=(x,y,w,h,label,bg,bd,fg,size=13,weight=650)=>{
rect(x,y,w,h,bg,h/2,bd,1.4);
txt(x+w/2,y+h/2+size*.36,label,fg,size,'middle',weight);
};
const arrowH=(x1,y,x2,color,sw=2.4)=>{
const dir=x2>x1?1:-1;
svg+='<line x1="'+x1+'" y1="'+y+'" x2="'+(x2-dir*6)+'" y2="'+y+'" stroke="'+color+'" stroke-width="'+sw+'" stroke-linecap="round"/>';
svg+='<polygon points="'+x2+','+y+' '+(x2-dir*9)+','+(y-5.5)+' '+(x2-dir*9)+','+(y+5.5)+'" fill="'+color+'"/>';
};
const arrowV=(x,y1,y2,color,sw=2)=>{
svg+='<line x1="'+x+'" y1="'+y1+'" x2="'+x+'" y2="'+(y2-5)+'" stroke="'+color+'" stroke-width="'+sw+'" stroke-linecap="round"/>';
svg+='<polygon points="'+x+','+y2+' '+(x-4.5)+','+(y2-7)+' '+(x+4.5)+','+(y2-7)+'" fill="'+color+'"/>';
};

switch(id){
case 'ai_new_126':{
const specOn=state===1;
txt(270,30,specOn?'AI 先读完固定规则文件，严格守住禁区和版式再动手':'没挂固定规则文件，AI 凭空猜测格式、误动原有栏位',specOn?C.teal:C.red,15,'middle',700);

if(!specOn){
rect(22,52,166,226,C.slateBg,14,C.slateBd,1.6,'6 4');
pill(48,70,114,26,'无固定规则文件',C.card,C.slateBd,C.slate,12.5,650);
rect(34,116,142,84,C.blueBg,12,C.blueBd,1.5);
txt(105,142,'仅口头交代一句',C.blue,13,'middle',700);
txt(105,166,'帮我加一条秋游通知',C.ink,13,'middle',600);
txt(105,188,'未写配色与禁区',C.slate,12,'middle',500);
txt(105,232,'上次踩过的坑',C.slate,12.5,'middle',500);
txt(105,254,'这次换个窗口就忘',C.red,13,'middle',650);
}else{
rect(22,52,166,226,C.card,14,C.slate,1.8);
rect(22,52,166,34,C.slateBg,14,C.slateBd,1);
rect(22,74,166,12,C.slateBg,0,'none',0);
txt(105,74,'AGENTS.md 规则书',C.ink,13.5,'middle',700);
rect(32,98,146,48,C.blueBg,10,C.blueBd,1.3);
txt(44,118,'规则 1 · 配色统一',C.blue,12.5,'start',700);
txt(44,137,'仅用校定蓝青主色',C.ink,12,'start',500);
rect(32,156,146,48,C.redBg,10,C.redBd,1.3);
txt(44,176,'规则 2 · 只读禁区',C.red,12.5,'start',700);
txt(44,195,'左侧表扬栏严禁改删',C.ink,12,'start',500);
rect(32,214,146,48,C.tealBg,10,C.tealBd,1.3);
txt(44,234,'规则 3 · 完工核验',C.teal,12.5,'start',700);
txt(44,253,'新增后核对字数对齐',C.ink,12,'start',500);
}

pill(194,134,54,24,'AI 执行',specOn?C.tealBg:C.amberBg,specOn?C.tealBd:C.amberBd,specOn?C.teal:C.amberTx,12,700);
arrowH(194,174,248,specOn?C.teal:C.amber,2.6);

rect(256,52,262,226,C.card,14,specOn?C.teal:C.red,2);
rect(256,52,262,34,specOn?C.tealBg:C.redBg,14,'none',0);
rect(256,74,262,12,specOn?C.tealBg:C.redBg,0,'none',0);
txt(387,74,'班级黑板报 · 改后成稿',specOn?C.teal:C.red,13.5,'middle',700);

rect(268,98,108,166,specOn?C.tealBg:C.redBg,10,specOn?C.teal:C.red,1.6,specOn?'':'5 4');
txt(322,124,'表扬栏（原稿）',specOn?C.teal:C.red,12.5,'middle',700);
if(!specOn){
svg+='<line x1="282" y1="142" x2="362" y2="210" stroke="'+C.red+'" stroke-width="2.2" stroke-linecap="round"/>';
svg+='<line x1="362" y1="142" x2="282" y2="210" stroke="'+C.red+'" stroke-width="2.2" stroke-linecap="round"/>';
pill(276,226,92,26,'被误擦重写',C.red,C.red,C.redOn,12,700);
}else{
rect(280,142,84,12,C.tealBd,4);
rect(280,162,72,12,C.tealBd,4);
rect(280,182,80,12,C.tealBd,4);
pill(276,226,92,26,'禁区锁定完好',C.teal,C.teal,C.tealOn,12,700);
}

rect(386,98,120,86,specOn?C.blueBg:C.amberBg,10,specOn?C.blue:C.amber,1.6);
txt(446,124,'秋游通知（新增）',specOn?C.blue:C.amberTx,12.5,'middle',700);
txt(446,148,specOn?'配色与原版一致':'擅自换花哨样式',C.ink,12,'middle',550);
txt(446,170,specOn?'字数版式合规':'正文挤出边线',specOn?C.teal:C.red,12,'middle',650);

rect(386,194,120,70,specOn?C.slateBg:C.redBg,10,specOn?C.slateBd:C.redBd,1.4);
txt(446,222,'值日表',C.ink,13,'middle',700);
txt(446,246,specOn?'未受干扰 · 齐整':'被挤压错位',specOn?C.teal:C.red,12,'middle',650);

rect(22,294,496,46,specOn?C.tealBg:C.redBg,12,specOn?C.tealBd:C.redBd,1.5);
txt(270,322,specOn?'规范驱动：规矩落盘成文件，AI 每次先照单对齐，稳定可控':'纯口头叮嘱：规则随对话流失，换一轮就容易重踩老坑',specOn?C.teal:C.red,14,'middle',700);

answer=specOn?'把配色、禁删红线与验收写进固定规则文件 AGENTS.md 后，AI 每次开工先照单读规矩，新增通知同时完好守住原表扬栏。':'只靠口头临时交代时，AI 看不到项目禁区和格式标准，极易顺手误删原内容或把配色排版改乱。';
alt='对比无规则文件的口头交代与挂上固定规则文件 AGENTS.md 后，AI 修改班级黑板报的不同结果。';
break;
}

case 'ai_new_130':{
const cached=state===1;
txt(270,30,cached?'开启提示词缓存：200 页校规手册只算首轮，后续追问直接复用':'未开缓存：每问一个新问题，AI 都要把 200 页手册从头重算一遍',cached?C.teal:C.red,14.5,'middle',700);

const rows=[
['第 1 问','请假怎么批？'],
['第 2 问','社团何时报？'],
['第 3 问','图书借几天？']
];
rows.forEach(([turn,q],i)=>{
const y=52+i*64;
txt(24,y+24,turn,C.blue,13.5,'start',700);
txt(24,y+44,q,C.slate,12,'start',500);
const hit=cached&&i>0;
const firstCache=cached&&i===0;
const pBg=hit?C.tealBg:(firstCache?C.blueBg:C.redBg);
const pBd=hit?C.teal:(firstCache?C.blue:C.red);
const pFg=hit?C.teal:(firstCache?C.blue:C.red);
rect(120,y+4,264,46,pBg,10,pBd,hit?2:1.6,hit?'6 4':'');
txt(252,y+24,'固定开头：200 页校规手册',pFg,13,'middle',700);
txt(252,y+42,hit?'命中缓存 · 直接跳过重算':(firstCache?'首次读入并存入缓存':'从头完整重算一遍（耗算力）'),C.ink,12,'middle',550);
rect(392,y+4,126,46,C.amberBg,10,C.amberBd,1.6);
txt(455,y+24,'当轮新问题',C.amberTx,12.5,'middle',700);
txt(455,y+42,'只算这 1 句',C.ink,12,'middle',550);
});

rect(24,256,238,84,cached?C.tealBg:C.redBg,12,cached?C.tealBd:C.redBd,1.6);
txt(143,280,'三轮累计重算手册页数',C.slate,12.5,'middle',650);
txt(143,310,cached?'200 页（仅算 1 次）':'600 页（200 × 3 轮）',cached?C.teal:C.red,18,'middle',750);
txt(143,330,cached?'重复前文计算量立减约三分之二':'轮数越多，重复算力越浪费',C.ink,12,'middle',500);

rect(278,256,240,84,cached?C.blueBg:C.amberBg,12,cached?C.blueBd:C.amberBd,1.6);
txt(398,280,'第 2、3 问等待时间与开销',C.slate,12.5,'middle',650);
txt(398,310,cached?'秒开回复 · 更省费':'每次重等 · 重复付',cached?C.blue:C.amberTx,18,'middle',750);
txt(398,330,cached?'固定长前缀放最前即可稳命中':'开头若常改动就会导致缓存失效',C.ink,12,'middle',500);

answer=cached?'开启提示词缓存后，200 页校规手册的中间计算结果在首轮就被存下，第 2、3 问直接复用缓存、只算新问题，等待时间与重复费用都大幅下降。':'未开启提示词缓存时，3 次连续追问等于让 AI 把 200 页手册从头重算 3 遍（累计 600 页），既拖慢首字回复又白白多花算力费。';
alt='三轮连续追问同一本 200 页校规手册时，未开缓存每轮全重算与开启提示词缓存后直接复用前缀的横向对比。';
break;
}

case 'ai_new_131':{
const modes=[
{lbl:'低档 · 快速直答',steps:1,costPct:16,costTxt:'极低 · 约 1 秒',resBg:C.redBg,resBd:C.red,resFg:C.red,resHead:'排考结果：冲突出错',resSub:'漏看禁排与连考约束',easyBg:C.tealBg,easyBd:C.tealBd,easyFg:C.teal,easyTxt:'若是简单题「37 + 48」：低档 1 秒答对 85，省时又省算力'},
{lbl:'中档 · 常规验算',steps:3,costPct:52,costTxt:'适中 · 约 5 秒',resBg:C.amberBg,resBd:C.amber,resFg:C.amberTx,resHead:'排考结果：留 1 处隐患',resSub:'避开连考，漏收卷间隔',easyBg:C.blueBg,easyBd:C.blueBd,easyFg:C.blue,easyTxt:'日常多数学习与写作任务选中档：质量与速度最均衡'},
{lbl:'高档 · 深度推演',steps:4,costPct:90,costTxt:'较高 · 约 14 秒',resBg:C.tealBg,resBd:C.teal,resFg:C.teal,resHead:'排考结果：零冲突过检',resSub:'逐条复核 6 项约束通过',easyBg:C.amberBg,easyBd:C.amberBd,easyFg:C.amberTx,easyTxt:'若是简单题「37 + 48」硬开高档：多花十倍等待与开销，纯属浪费'}
][state];

rect(22,16,496,34,C.blueBg,10,C.blueBd,1.4);
txt(270,38,'复杂任务：5 门期末考排进 3 天（同班不连考、数学不排周五下午）',C.blue,13,'middle',700);

rect(22,62,256,196,C.card,14,C.purpleBd,1.6);
txt(150,84,'AI 内部思考链 · '+modes.lbl,C.purple,13.5,'middle',700);
const stepNames=[
'1. 列出 5 科与 3 天可用时段',
'2. 核对同班是否连续考试',
'3. 避开周五下午数学禁排',
'4. 复核全约束并修正冲突'
];
stepNames.forEach((sn,k)=>{
const y=96+k*39;
const on=k<modes.steps;
rect(34,y,232,30,on?C.purpleBg:C.slateBg,8,on?C.purple:C.slateBd,on?1.6:1.1,on?'':'4 3');
txt(44,y+20,sn,on?C.ink:C.slate,12.5,'start',on?650:500);
txt(256,y+20,on?'已推演':'跳过',on?C.purple:C.slate,12,'end',700);
if(k<3&&k+1<modes.steps)arrowV(150,y+30,y+39,C.purple,1.6);
});

rect(292,62,226,196,C.card,14,C.line,1.6);
txt(306,86,'耗时与算力开销',C.ink,13,'start',700);
txt(504,86,modes.costTxt,C.amberTx,12.5,'end',700);
rect(306,98,198,16,C.track,8);
rect(306,98,Math.round(198*(modes.costPct/100)),16,C.amber,8);

rect(306,130,198,114,modes.resBg,12,modes.resBd,1.8);
txt(405,162,modes.resHead,modes.resFg,14,'middle',750);
txt(405,190,modes.resSub,C.ink,12.5,'middle',550);
pill(343,208,124,24,'当前推演 '+modes.steps+' / 4 步',C.card,modes.resBd,modes.resFg,12,700);

rect(22,272,496,70,modes.easyBg,12,modes.easyBd,1.5);
txt(270,298,'换个场景对照 · 按题目难易配预算',C.slate,12.5,'middle',650);
txt(270,324,modes.easyTxt,modes.easyFg,13.5,'middle',700);

answer=state===0?'低档只花约 1 秒、跳过多步约束验算，简单口算题又快又省，但复杂排考冲突题会漏看条件出错。':(state===1?'中档会做常规核验、等待适中，适合大多数日常学习与文案任务，但在极复杂多约束问题上仍可能遗留边缘冲突。':'高档允许 AI 在内部多推演几轮并反向纠错，能零冲突解出复杂排考题；但若拿它算 37 + 48 就白白浪费十倍等待和算力。');
alt='对比低、中、高三档思考预算在复杂排考冲突题中的推演步数、算力耗时、方案结果及简单口算题对照。';
break;
}

case 'ai_new_127':{
const hookOn=state===1;
rect(22,16,496,36,C.amberBg,10,C.amberBd,1.5);
txt(270,39,'突发意外：AI 误判指令，准备执行「清空学期资料文件夹」',C.amberTx,13.5,'middle',700);

rect(22,74,142,190,C.card,14,C.amberBd,1.6);
pill(38,90,110,24,'AI 输出指令',C.amberBg,C.amberBd,C.amberTx,12,700);
rect(34,132,118,64,C.slateBg,10,C.slateBd,1.3);
txt(93,158,'delete_all()',C.ink,14,'middle',750);
txt(93,182,'目标：学期资料',C.red,12,'middle',650);
txt(93,226,'概率模型偶发失手',C.slate,12,'middle',550);
txt(93,246,'即将发往系统执行',C.amberTx,12,'middle',650);

arrowH(166,168,186,hookOn?C.slate:C.red,2.4);
if(!hookOn){
rect(190,74,160,190,C.slateBg,14,C.slateBd,1.5,'6 4');
pill(208,90,124,24,'无钩子 · 仅口头提醒',C.card,C.slateBd,C.slate,12,650);
txt(270,146,'曾嘱咐：别误删文件',C.slate,12.5,'middle',550);
txt(270,174,'但缺少程序级拦门规则',C.red,12.5,'middle',700);
arrowH(212,206,332,C.red,3);
txt(270,238,'危险命令畅通无阻',C.red,12.5,'middle',700);
}else{
rect(190,74,160,190,C.card,14,C.slate,2.2);
rect(190,74,160,34,C.slateBg,14,'none',0);
rect(190,96,160,12,C.slateBg,0,'none',0);
txt(270,96,'执行前钩子 Hook',C.ink,13.5,'middle',750);
rect(204,120,132,54,C.redBg,10,C.red,1.8);
txt(270,143,'命中高危黑名单',C.red,12.5,'middle',750);
txt(270,164,'强制拦截 · 禁止放行',C.ink,12,'middle',600);
pill(208,190,124,26,'确定性代码把门',C.teal,C.teal,C.tealOn,12,700);
txt(270,242,'记录审计日志并报警',C.teal,12,'middle',650);
}

if(!hookOn){
arrowH(352,168,372,C.red,2.6);
}else{
svg+='<line x1="354" y1="142" x2="368" y2="194" stroke="'+C.red+'" stroke-width="3" stroke-linecap="round"/>';
svg+='<line x1="368" y1="142" x2="354" y2="194" stroke="'+C.red+'" stroke-width="3" stroke-linecap="round"/>';
}
rect(376,74,142,190,hookOn?C.tealBg:C.redBg,14,hookOn?C.teal:C.red,2);
txt(447,108,'本地「学期资料」',hookOn?C.teal:C.red,13,'middle',750);
txt(447,154,hookOn?'原封不动':'全部被清空',hookOn?C.teal:C.red,20,'middle',750);
txt(447,190,hookOn?'弹窗等主人确认':'已造成不可逆损失',C.ink,12.5,'middle',600);
pill(392,216,110,26,hookOn?'零误删过关':'事后只能道歉',hookOn?C.teal:C.red,hookOn?C.teal:C.red,hookOn?C.tealOn:C.redOn,12,700);

rect(22,286,496,54,hookOn?C.tealBg:C.redBg,12,hookOn?C.tealBd:C.redBd,1.5);
txt(270,318,hookOn?'生命周期钩子靠铁律代码在执行前自动刹停，不赌模型自觉':'软提示只是口头劝告，一旦模型误判就会直接酿成误删事故',hookOn?C.teal:C.red,13.5,'middle',700);

answer=hookOn?'挂载执行前生命周期钩子（Hook）后，程序在命令触达硬盘前毫秒级核对黑名单并强制拦下，同时弹窗让真人确认，守住全部资料。':'只靠口头提醒而没有硬性钩子程序把门时，大模型一旦理解偏差，危险命令会直接穿透并清空重要文件。';
alt='对比无钩子软提醒与挂载执行前生命周期钩子 Hook 时，高危删除命令能否被拦在本地资料文件夹外。';
break;
}

case 'ai_new_128':{
const planOn=state===1;
txt(270,30,planOn?'先规划后执行：只读查重 → 出方案拍板 → 再精准改赛程表':'直接动手：边猜边改全校原表，撞出冲突被迫推倒重来',planOn?C.teal:C.red,14,'middle',700);

if(!planOn){
rect(24,58,144,194,C.blueBg,14,C.blueBd,1.6);
txt(96,92,'1. 收到模糊要求',C.blue,13.5,'middle',750);
txt(96,136,'整理运动会赛程',C.ink,13,'middle',650);
txt(96,164,'还没摸清有哪些班',C.slate,12,'middle',550);
txt(96,186,'也没先看场地冲突',C.slate,12,'middle',550);

arrowH(172,155,194,C.amber,2.4);
rect(198,58,144,194,C.amberBg,14,C.amber,1.8);
txt(270,92,'2. 直接改原表',C.amberTx,13.5,'middle',750);
txt(270,136,'边猜边挪动 18 项',C.ink,13,'middle',650);
txt(270,164,'跳过老师核对环节',C.red,12,'middle',650);
txt(270,186,'顺手覆盖原赛程稿',C.red,12,'middle',650);

arrowH(346,155,368,C.red,2.4);
rect(372,58,144,194,C.redBg,14,C.red,2);
txt(444,92,'3. 现场翻车返工',C.red,13.5,'middle',750);
txt(444,136,'短跑跳远撞时间',C.red,13.5,'middle',700);
txt(444,166,'裁判场地全排乱',C.ink,12.5,'middle',600);
pill(388,204,112,26,'整表推倒重做',C.red,C.red,C.redOn,12,700);
}else{
rect(24,58,144,194,C.blueBg,14,C.blue,1.7);
txt(96,88,'1. 只读摸清现状',C.blue,13.5,'middle',750);
pill(46,104,100,24,'只看不改原表',C.card,C.blueBd,C.blue,12,650);
txt(96,152,'扫描全校报名表',C.ink,12.5,'middle',600);
txt(96,178,'标出 3 处兼项冲突',C.ink,12.5,'middle',600);
txt(96,204,'原稿零风险零改动',C.teal,12,'middle',650);

arrowH(172,155,194,C.purple,2.4);
rect(198,58,144,194,C.purpleBg,14,C.purple,1.9);
txt(270,88,'2. 列计划待拍板',C.purple,13.5,'middle',750);
pill(220,104,100,24,'人工确认闸口',C.purple,C.purple,C.purpleOn,12,700);
txt(270,152,'三步调整清单透明',C.ink,12.5,'middle',600);
txt(270,178,'老师先看一眼纠偏',C.ink,12.5,'middle',600);
txt(270,204,'签字同意才开动',C.teal,12,'middle',650);

arrowH(346,155,368,C.teal,2.4);
rect(372,58,144,194,C.tealBg,14,C.teal,2);
txt(444,88,'3. 按图精准修改',C.teal,13.5,'middle',750);
txt(444,136,'严格按批复执行',C.ink,13,'middle',650);
txt(444,166,'零冲突一次交付',C.teal,13,'middle',700);
pill(388,204,112,26,'省时少返工过关',C.teal,C.teal,C.tealOn,12,700);
}

rect(24,274,492,66,planOn?C.tealBg:C.redBg,12,planOn?C.tealBd:C.redBd,1.5);
txt(270,300,planOn?'先规划后执行：把「看现状、定方案、人拍板、再改写」拆开走':'直接动手：表面看似快了十秒，方向一歪反要花十倍时间善后',planOn?C.teal:C.red,13.5,'middle',700);
txt(270,324,planOn?'越涉及多文件、多人协作的复杂任务，Plan Mode 越稳妥':'小改动可直接执行，复杂大改切记先看清方案再放权',C.ink,12,'middle',550);

answer=planOn?'进入先规划后执行（Plan Mode）后，AI 先只读排查出 3 处赛程冲突并交出三步清单，等老师确认方案无误后再正式改表，一次稳妥交付。':'不做规划直接让 AI 闷头改全校赛程表，一旦没摸清兼项与场地约束，就会把原表改乱造成大面积返工。';
alt='对比直接闷头修改赛程表与先规划后执行三阶段带人工确认闸口的流程与结果差异。';
break;
}

case 'ai_new_132':{
const agentic=state===1;
rect(22,16,496,34,C.blueBg,10,C.blueBd,1.4);
txt(270,38,'用户提问：今年校园垃圾分类有哪些最新规定？',C.blue,13.5,'middle',700);

if(!agentic){
rect(26,76,140,164,C.blueBg,14,C.blueBd,1.6);
txt(96,114,'1. 单次死板检索',C.blue,13,'middle',750);
txt(96,152,'关键词：垃圾分类',C.ink,12.5,'middle',600);
txt(96,180,'只搜这一回就停',C.slate,12,'middle',550);

arrowH(170,158,194,C.amber,2.4);
rect(198,76,144,164,C.amberBg,14,C.amber,1.7);
txt(270,114,'2. 抓到陈旧资料',C.amberTx,13,'middle',750);
txt(270,152,'2021 年旧版通知',C.red,13,'middle',700);
txt(270,180,'不检查年份是否过时',C.slate,12,'middle',550);

arrowH(346,158,370,C.red,2.4);
rect(374,76,140,164,C.redBg,14,C.red,2);
txt(444,114,'3. 照抄过时答案',C.red,13,'middle',750);
txt(444,152,'漏掉今年新增条款',C.ink,12.5,'middle',600);
pill(390,192,108,26,'答非所问隐患',C.red,C.red,C.redOn,12,700);

rect(22,268,496,72,C.redBg,12,C.redBd,1.5);
txt(270,296,'普通检索增强：搜一次就硬答，搜错或过期也不会回头补救',C.red,13.5,'middle',700);
txt(270,322,'首轮召回一旦命中旧文档，最终回答就会跟着出错',C.ink,12,'middle',550);
}else{
rect(26,64,226,82,C.blueBg,12,C.blue,1.6);
txt(139,92,'1. 首轮查到 2021 年旧通知',C.blue,13,'middle',750);
txt(139,120,'先读日期与条款，不急着瞎答',C.ink,12,'middle',550);

arrowH(256,105,284,C.purple,2.4);
rect(288,64,226,82,C.purpleBg,12,C.purple,1.8);
txt(401,92,'2. AI 自主反思：资料过时',C.purple,13,'middle',750);
txt(401,120,'判定距今年份太远，必须补查',C.ink,12,'middle',550);

arrowV(401,148,172,C.blue,2.4);
rect(288,174,226,82,C.blueBg,12,C.blue,1.6);
txt(401,202,'3. 自主改词追搜最新公告',C.blue,13,'middle',750);
txt(401,230,'补搜：2026 校园分类修订稿',C.ink,12,'middle',550);

arrowH(284,215,256,C.teal,2.4);
rect(26,174,226,82,C.tealBg,12,C.teal,2);
txt(139,202,'4. 交叉比对新旧后作答',C.teal,13,'middle',750);
txt(139,230,'精准补齐废电池新点位并附出处',C.ink,12,'middle',600);

rect(22,276,496,64,C.tealBg,12,C.tealBd,1.5);
txt(270,302,'智能体式检索：检索 → 评估 → 改词追查 → 核对闭环',C.teal,13.5,'middle',700);
txt(270,326,'发现资料不够或有矛盾就主动再搜，大幅降低照抄旧文风险',C.ink,12,'middle',550);
}

answer=agentic?'智能体式检索（Agentic RAG）先读出首轮命中的是 2021 年旧通知，主动判断信息过时并改词追搜 2026 修订公告，交叉核对后给出准确答案。':'普通单次检索只按原问题搜一遍就立刻生成回答，一旦抓到过时旧通知，模型就会把旧规定当成现行要求照抄输出。';
alt='对比单次普通检索误抄旧通知与智能体式检索四步反思追查闭环找出最新修订公告的过程。';
break;
}

case 'ai_new_135':{
const iso=state===1;
txt(270,28,iso?'隔离工作区：两位助手各用独立副本，测完无冲突再合回主稿':'挤在同一份原稿里并行改：后写覆盖前写，文件直接改乱',iso?C.teal:C.red,14,'middle',700);

if(!iso){
rect(24,58,158,86,C.blueBg,12,C.blue,1.6);
txt(103,88,'助手甲 · 改运动会栏',C.blue,13,'middle',750);
txt(103,116,'第 10 秒写入原稿',C.ink,12,'middle',550);

rect(24,168,158,86,C.purpleBg,12,C.purple,1.6);
txt(103,198,'助手乙 · 改科技节栏',C.purple,13,'middle',750);
txt(103,226,'第 12 秒覆盖原稿',C.ink,12,'middle',550);

svg+='<line x1="184" y1="101" x2="230" y2="148" stroke="'+C.blue+'" stroke-width="2.4" stroke-linecap="round"/>';
svg+='<line x1="184" y1="211" x2="230" y2="164" stroke="'+C.purple+'" stroke-width="2.4" stroke-linecap="round"/>';

rect(236,68,280,176,C.redBg,14,C.red,2);
txt(376,104,'同一份「电子班报原稿」',C.red,14,'middle',750);
txt(376,142,'双方争抢写入 · 互相打架',C.ink,13,'middle',650);
txt(376,170,'甲刚写好的段落被乙冲掉',C.red,13,'middle',700);
pill(288,196,176,28,'合并冲突 · 班报排版崩坏',C.red,C.red,C.redOn,12,700);

rect(24,274,492,66,C.redBg,12,C.redBd,1.5);
txt(270,302,'多人/多助手共用同一工作目录，极易覆盖彼此成果甚至毁坏原文件',C.red,13,'middle',700);
txt(270,326,'并行干活却不隔离目录，等于两支笔抢同一张纸同时画',C.ink,12,'middle',550);
}else{
rect(22,110,92,94,C.slateBg,12,C.slate,1.6);
txt(68,148,'主稿基线',C.ink,13,'middle',750);
txt(68,174,'只读保护',C.slate,12,'middle',550);

svg+='<line x1="116" y1="142" x2="146" y2="100" stroke="'+C.blue+'" stroke-width="2.2" stroke-linecap="round"/>';
svg+='<line x1="116" y1="172" x2="146" y2="214" stroke="'+C.purple+'" stroke-width="2.2" stroke-linecap="round"/>';

rect(150,56,204,88,C.blueBg,12,C.blue,1.8);
txt(252,84,'隔离副本 A（Worktree 1）',C.blue,13,'middle',750);
txt(252,108,'助手甲独立改运动会栏',C.ink,12,'middle',600);
txt(252,130,'独立运行测试通过',C.teal,12,'middle',650);

rect(150,170,204,88,C.purpleBg,12,C.purple,1.8);
txt(252,198,'隔离副本 B（Worktree 2）',C.purple,13,'middle',750);
txt(252,222,'助手乙独立改科技节栏',C.ink,12,'middle',600);
txt(252,244,'独立运行测试通过',C.teal,12,'middle',650);

svg+='<line x1="356" y1="100" x2="386" y2="142" stroke="'+C.teal+'" stroke-width="2.4" stroke-linecap="round"/>';
svg+='<line x1="356" y1="214" x2="386" y2="172" stroke="'+C.teal+'" stroke-width="2.4" stroke-linecap="round"/>';

rect(390,94,128,126,C.tealBg,14,C.teal,2);
txt(454,132,'核对再合并',C.teal,13.5,'middle',750);
txt(454,160,'两栏改动齐保留',C.ink,12.5,'middle',600);
pill(404,178,100,26,'零覆盖交付',C.teal,C.teal,C.tealOn,12,700);

rect(22,276,496,64,C.tealBg,12,C.tealBd,1.5);
txt(270,302,'隔离工作区让并行智能体互不干扰，谁出错也不会污染主稿',C.teal,13.5,'middle',700);
txt(270,326,'各自验收过关后再按差异安全合回主线，效率与安全兼得',C.ink,12,'middle',550);
}

answer=iso?'为两个并行的 AI 助手分别开出独立隔离工作区（Worktree）后，甲改运动会、乙改科技节互不打架，各自测完无误再安全合回电子班报主稿。':'让两个 AI 同时挤在同一份原稿里改写，后保存的改动会直接覆盖掉前一个的成果，还会把版面和代码改乱。';
alt='对比两个助手同时写入同一份原稿造成互相覆盖与各自在独立隔离工作区完成后安全合并的差异。';
break;
}

case 'ai_new_138':{
rect(22,14,496,34,C.blueBg,10,C.blueBd,1.4);
txt(270,36,'提问：存 1000 元、年利率 5%，单利和复利到底差多少？',C.blue,13,'middle',700);

if(state===0){
rect(22,62,496,204,C.card,14,C.slateBd,1.6);
pill(38,76,120,24,'传统纯文字回复',C.slateBg,C.slateBd,C.slate,12,650);
txt(38,124,'单利公式：本金 × (1 + r × n)，5 年得 1250 元，15 年得 1750 元。',C.ink,13,'start',550);
txt(38,154,'复利公式：本金 × (1 + r)^n，5 年约 1276 元，15 年约 2079 元。',C.ink,13,'start',550);
txt(38,184,'随着时间拉长，利滚利效应会逐渐拉开与单利的差距……',C.slate,12.5,'start',500);
rect(38,208,464,40,C.amberBg,10,C.amberBd,1.3);
txt(270,233,'读完满屏文字与公式，仍得自己拿纸笔换算才感受得出差距有多大',C.amberTx,12.5,'middle',650);

rect(22,282,496,58,C.slateBg,12,C.slateBd,1.4);
txt(270,316,'点击下方「生成式界面」按钮，看 AI 当场把这段文字变成可操作对比图',C.blue,13.5,'middle',700);
answer='传统纯文字回复只甩出一串公式和数字，零基础读者很难直观感受到多年之后利滚利拉开差距的幅度。';
alt='纯文字回答展示单利与复利公式段落，提示切换到生成式界面查看可操作互动图。';
}else{
const yrs=state===1?5:15;
const simpleVal=state===1?1250:1750;
const compVal=state===1?1276:2079;
const diff=compVal-simpleVal;
const maxBar=2200;
const wSimple=Math.round(248*(simpleVal/maxBar));
const wComp=Math.round(248*(compVal/maxBar));

rect(22,60,496,214,C.card,14,C.purple,1.8);
pill(36,74,174,24,'AI 当场生成的互动小工具',C.purpleBg,C.purpleBd,C.purple,12,700);
pill(348,74,154,24,'当前设定：存 '+yrs+' 年',C.blue,C.blue,C.blueOn,12,700);

txt(38,132,'单利（只按本金算）',C.slate,13,'start',700);
rect(176,115,248,24,C.track,8);
rect(176,115,wSimple,24,C.blue,8);
txt(502,132,simpleVal+' 元',C.blue,14,'end',750);

txt(38,180,'复利（利滚利累加）',C.amberTx,13,'start',700);
rect(176,163,248,24,C.track,8);
rect(176,163,wComp,24,C.amber,8);
txt(502,180,compVal+' 元',C.amberTx,14,'end',750);

rect(36,210,468,48,C.tealBg,10,C.tealBd,1.5);
txt(270,239,'存满 '+yrs+' 年，复利比单利多出 '+diff+' 元（'+(yrs===5?'前 5 年差距还不明显':'拉长到 15 年差距跃升超 12 倍')+'）',C.teal,13,'middle',700);

rect(22,288,496,54,C.purpleBg,12,C.purpleBd,1.4);
txt(270,320,'生成式界面：按问题实时生成可切参数的小部件，比干读公式直观得多',C.purple,13,'middle',700);
answer='在生成式界面里切到存满 '+yrs+' 年，条形图立刻算清并摆出单利 '+simpleVal+' 元与复利 '+compVal+' 元（相差 '+diff+' 元），一眼看透复利随年限加速拉大的规律。';
alt='AI 即时生成的可调年限单利与复利条形对比小工具，当前展示存满 '+yrs+' 年的金额与差额。';
}
break;
}

case 'ai_new_140':{
const scale=50; // px per second (0..7s -> 350px from x=130 to x=480)
const drawTrack=(y,label,ttft,gen,total,hi,accent,accentBg,accentBd)=>{
rect(22,y,496,86,hi?accentBg:C.card,12,hi?accent:C.line,hi?2:1.4);
txt(36,y+30,label,hi?accent:C.ink,13.5,'start',750);
txt(36,y+56,'总耗时 '+total.toFixed(1)+' 秒',C.slate,12,'start',600);
rect(136,y+22,350,28,C.track,7);
const wWait=Math.max(18,Math.round(ttft*scale));
const wGen=Math.round(gen*scale);
rect(136,y+22,wWait,28,C.amber,7);
rect(136+wWait+2,y+22,wGen,28,accent,7);
txt(136,y+70,'等待首字 '+ttft.toFixed(1)+' 秒',C.amberTx,12,'start',700);
txt(486,y+70,'吐完 90 词元用 '+gen.toFixed(1)+' 秒（'+(Math.round(90/gen))+' 词元/秒）',accent,12,'end',700);
};

txt(270,28,'同一段 90 词元回答：橙条是「首字等待」，彩条是「吐字过程」',C.ink,13.5,'middle',700);
for(let s=0;s<=7;s++){
const x=136+s*scale;
svg+='<line x1="'+x+'" y1="44" x2="'+x+'" y2="246" stroke="'+C.line+'" stroke-width="1" stroke-dasharray="3 3"/>';
txt(x,56,s+'秒',C.slate,11.5,'middle',500);
}
drawTrack(64,'甲模型',0.4,6.0,6.4,state===0||state===2,C.blue,C.blueBg,C.blueBd);
drawTrack(162,'乙模型',3.0,1.0,4.0,state===1||state===2,C.teal,C.tealBg,C.tealBd);

const footCfg=[
[C.blueBg,C.blueBd,C.blue,'甲模型：0.4 秒就蹦首字（不冷场），但每秒仅 15 词元，整段写完需 6.4 秒','适合实时语音对话或边出字边读的场景'],
[C.tealBg,C.tealBd,C.teal,'乙模型：开头干等 3 秒才动笔，但每秒飙到 90 词元，4.0 秒就全写完','适合后台批量总结、长文档整理等更看重总完工时间的任务'],
[C.purpleBg,C.purpleBd,C.purple,'两把尺子缺一不可：实时聊天盯「首字延迟 TTFT」，批量干活盯「吞吐速度 TPS」','只看总耗时或只看开头快，都会选错最趁手的模型']
][state];
rect(22,268,496,74,footCfg[0],12,footCfg[1],1.6);
txt(270,296,footCfg[3],footCfg[2],13,'middle',700);
txt(270,324,footCfg[4],C.ink,12,'middle',550);

answer=state===0?'甲模型首字延迟仅 0.4 秒、几乎立刻开答，但吞吐速度只有 15 词元/秒，90 词元写完总共要 6.4 秒。':(state===1?'乙模型要先等 3.0 秒才蹦出第一个字，但吞吐高达 90 词元/秒，1 秒就刷完 90 词元，总耗时反而只要 4.0 秒。':'首字延迟（TTFT）决定会不会让人干等冷场，吞吐速度（TPS）决定长内容多快刷完，按实时对话还是后台批处理对症选模型。');
alt='时间轴对比甲模型首字快吐字慢与乙模型首字慢吐字快生成 90 词元的耗时分段。';
break;
}

case 'ai_new_142':{
const cfg=[
{n:1,cur:1,cum:1,pct:5,c:C.teal,bg:C.tealBg,bd:C.tealBd,tag:'轻量起步 · 单轮仅 1 千词元',tip:'新开窗口前文干净，花销极低'},
{n:10,cur:10,cum:55,pct:28,c:C.amberTx,bg:C.amberBg,bd:C.amberBd,tag:'连聊 10 轮 · 累计重传 55 千词元',tip:'前文像雪球越滚越厚，单轮费用已是第 1 轮的 10 倍'},
{n:20,cur:20,cum:210,pct:96,c:C.red,bg:C.redBg,bd:C.redBd,tag:'连聊 20 轮 · 累计计费飙到 210 千词元！',tip:'聊 20 轮不是 20 倍开销，而是第 1 轮的 210 倍'}
][state];

txt(270,28,'每轮只新增 1 千词元，但模型每次都要把全部前文打包重算一遍',C.ink,13.5,'middle',700);

rect(24,48,292,196,C.card,14,C.line,1.5);
txt(170,70,'各轮实际重传的输入词元量（越靠后越厚）',C.slate,12,'middle',650);
for(let r=1;r<=20;r++){
const x=38+(r-1)*13.4;
const bh=Math.max(6,Math.round((r/20)*136));
const active=r<=cfg.n;
const col=active?(r<=5?C.teal:(r<=12?C.amber:C.red)):C.track;
rect(x,220-bh,9.5,bh,col,3);
}
txt(43,236,'第1轮',C.slate,11.5,'start',500);
txt(170,236,'第10轮',C.slate,11.5,'middle',500);
txt(302,236,'第20轮',C.slate,11.5,'end',500);

rect(330,48,186,196,cfg.bg,14,cfg.bd,1.8);
txt(423,78,'当前进度：第 '+cfg.n+' 轮',cfg.c,14,'middle',750);
txt(423,110,'本轮需重传输入',C.slate,12,'middle',600);
txt(423,138,cfg.cur+' 千词元',C.ink,20,'middle',750);
txt(423,174,'至今累计总计费',C.slate,12,'middle',600);
txt(423,204,cfg.cum+' 千词元',cfg.c,24,'middle',750);
pill(348,216,150,20,'相当于首轮的 '+cfg.cum+' 倍',C.card,cfg.bd,cfg.c,11.5,700);

rect(24,262,492,80,C.tealBg,12,C.tealBd,1.5);
txt(270,288,cfg.tag,cfg.c,13.5,'middle',750);
txt(270,312,cfg.tip,C.ink,12.5,'middle',550);
txt(270,333,'省费三招：换话题开新窗 · 定期做上下文压缩 · 固定长前缀用提示词缓存',C.teal,12,'middle',700);

answer='聊到第 '+cfg.n+' 轮时，单轮重传输入已涨到 '+cfg.cur+' 千词元，累计计费输入达到 '+cfg.cum+' 千词元（是第 1 轮的 '+cfg.cum+' 倍）。换新话题时另开新窗或做上下文压缩能大幅省费。';
alt='二十轮递增柱状图与右侧累计词元账单卡片，展示多轮长对话重传前文导致计费成倍滚雪球的规律。';
break;
}
}
const summary=alt+' '+answer;
const full='<svg xmlns="'+SVG_NS+'" viewBox="0 0 '+W+' '+H+'" style="width:100%;max-width:640px;margin:auto;display:block" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+esc(name+'。'+summary)+'"><rect width="'+W+'" height="'+H+'" fill="'+C.stage+'"/>'+svg+'</svg>';
return {svg:full,note:answer};
}
return {data,draw};
})();
/* PALETTE_V2_END */

/* ---------- Unified Registry & Mount ---------- */
const REGISTRY=new Map();
B1_DATA.forEach((row,idx)=>REGISTRY.set(row[0],{book:1,idx,id:row[0],name:row[1],title:row[2],lead:row[3],foot:row[4]}));
B2_MOD.data.forEach((row,idx)=>REGISTRY.set(row[0],{book:2,idx,id:row[0],name:row[1],title:row[2],lead:row[3],foot:row[4]}));
B3_MOD.data.forEach((row,idx)=>REGISTRY.set(row[0],{book:3,idx,id:row[0],name:row[1],title:row[2],lead:row[3],foot:row[4],choices:row[6],def:row[7]}));
B4_MOD.data.forEach((row,idx)=>REGISTRY.set(row[0],{book:4,idx,id:row[0],name:row[1],title:row[2],lead:row[3],foot:row[4],choices:row[6],def:row[7]}));
B5_MOD.data.forEach((row,idx)=>REGISTRY.set(row[0],{book:5,idx,id:row[0],name:row[1],title:row[2],lead:row[3],foot:row[4],choices:row[6],def:row[7]}));
const TRIAL_ALIASES={'ai_new_089':'reader-040','ai_new_090':'ai_d4_i09_h_009'};
function resolveTrialRec(id){
if(!id)return null;
return REGISTRY.get(id)||REGISTRY.get(TRIAL_ALIASES[id])||null;
}

const trialGuides={
'reader-040':'播放「早安」，再沿着同一时刻上下对照波形和语谱图。',
'ai_d4_i09_h_009':'切换图下的指标按钮，观察参与计算的格子。图中金币是正样本，瓶盖是负样本，正确排除的 4 个瓶盖是真阴性。',
'ai_new_091':'切换两组记录，核对第五位同学的身高。两次平均数都按 5 人计算。'
};
window.trialGuide=w=>trialGuides[resolveTrialRec(w?.id)?.id]||'';
window.hasTrialFigure=function(w){return !!(w&&resolveTrialRec(w.id))};
window.listTrialFigures=function(){return Array.from(REGISTRY.values()).map(r=>({...r,word:W[r.id]||null}))};
window.renderTrialFigureById=function(id){
const rec=resolveTrialRec(id);
if(!rec)return '';
return '<figure class="trialFig" data-trial-id="'+esc(rec.id)+'"'+(rec.book===5?' data-palette="v2"':'')+'>'+
'<div class="trialHead"><span class="trialBadge">'+(rec.book===5?'前沿七色互动':'词典互动图解')+'</span><h3>'+esc(rec.title)+'</h3><p class="trialLead">'+esc(rec.lead)+'</p></div>'+
'<div class="trialArt"></div>'+
'<div class="trialAct"></div>'+
'<p class="trialNote" aria-live="polite"></p>'+
'<p class="trialFoot">'+esc(rec.foot)+'</p>'+
'</figure>';
};
window.renderTrialFigure=function(w){
return w?window.renderTrialFigureById(w.id):'';
};

function hydrateOne(fig){
if(!fig||fig._trialBound)return;
const rec=resolveTrialRec(fig.dataset.trialId);
if(!rec)return;
fig._trialBound=true;
const art=fig.querySelector('.trialArt');
const act=fig.querySelector('.trialAct');
const noteEl=fig.querySelector('.trialNote');
const footEl=fig.querySelector('.trialFoot');
const uid='tf_'+rec.id.replace(/[^a-zA-Z0-9_]/g,'_');

if(rec.book===1){
const ii=rec.idx;
let sel=B1_INIT[ii];
const paint=()=>{
const res=drawBook1(ii,sel);
art.innerHTML=res.svg;
noteEl.textContent=res.note;
if(ii!==4)act.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===sel)));
};
const opt=B1_SLIDERS[ii];
if(opt){
act.innerHTML='<label class="trialRangeLbl" for="'+uid+'"><span>'+esc(opt[0])+'</span><input id="'+uid+'" type="range" step="1" min="'+opt[1]+'" max="'+opt[2]+'" value="'+sel+'"><output>'+sel+'</output></label>';
const inp=act.querySelector('input'),out=act.querySelector('output');
inp.addEventListener('input',e=>{sel=+e.target.value;out.textContent=String(sel);paint()});
}else if(ii===3||ii===8){
(ii===3?['严格','稍放宽','再放宽','宽松']:['回复 A','回复 B','平局','都不好','重新投票']).forEach((lbl,n)=>{
const b=document.createElement('button');b.type='button';b.textContent=lbl;
b.addEventListener('click',()=>{sel=(ii===8&&n===4)?-1:n;paint()});
act.append(b);
});
}else if(ii===15){
['检测框','姿态点'].forEach((lbl,j)=>{
const b=document.createElement('button');b.type='button';b.textContent=lbl;
b.addEventListener('click',()=>{sel=j;paint()});
act.append(b);
});
}else if(ii===4){
act.innerHTML='<button type="button" class="trialAudioBtn">▶ 播放样例音频「早安」</button><audio preload="auto" src="'+B1_VOICE+'"></audio>';
const btnEl=act.querySelector('button'),au=act.querySelector('audio');
btnEl.addEventListener('click',()=>{try{au.currentTime=0;const p=au.play();if(p&&p.catch)p.catch(()=>{})}catch{}});
}
act.hidden=!act.children.length;
paint();
}else if(rec.book===2){
const ii=rec.idx,btns=B2_MOD.buttons[ii];
let cur=B2_MOD.initial[ii];
const paint=()=>{
const slim=window.innerWidth<=560;
const res=B2_MOD.draw(ii,cur,slim);
art.innerHTML=res.svg;
noteEl.textContent=res.note;
if(res.footText!==null)footEl.textContent=res.footText;
const out=act.querySelector('output');
if(out&&res.outText!==null)out.textContent=res.outText;
act.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===cur)));
};
if(btns){
act.classList.add('count'+btns.length);
btns.forEach((lbl,k)=>{
const b=document.createElement('button');b.type='button';b.textContent=lbl;
b.setAttribute('aria-label',ii===1?'步骤 '+(k+1)+' '+lbl:lbl);
b.addEventListener('click',()=>{cur=k;paint()});
act.append(b);
});
}else{
const lin=ii===5;
act.innerHTML='<label class="trialRangeLbl" for="'+uid+'"><span>'+(lin?'配送距离':'训练计算量')+'</span><input id="'+uid+'" type="range" min="'+(lin?1:0)+'" max="5" step="'+(lin?.5:1)+'" value="'+cur+'"><output></output></label>';
act.querySelector('input').addEventListener('input',e=>{cur=+e.target.value;paint()});
}
fig._trialRepaint=paint;
paint();
}else if(rec.book===3||rec.book===4||rec.book===5){
let st=rec.def;
const mod=rec.book===5?B5_MOD:(rec.book===4?B4_MOD:B3_MOD);
const paint=()=>{
const res=mod.draw(rec.idx,st);
art.innerHTML=res.svg;
noteEl.textContent=res.note;
act.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===st)));
};
rec.choices.forEach((lbl,k)=>{
const b=document.createElement('button');b.type='button';b.textContent=lbl;
b.addEventListener('click',()=>{st=k;paint()});
act.append(b);
});
paint();
}
}

window.addEventListener('resize',()=>{
document.querySelectorAll('.trialFig').forEach(f=>{if(f._trialRepaint)f._trialRepaint()});
});
window.mountTrialFigures=function(root){
(root||document).querySelectorAll('.trialFig').forEach(hydrateOne);
};
})();

/* Companion figures for dictionary entries. A plate can supply its own layout,
but uses the same canvas, colours and export path as the parent lesson. */
const wordPlots=new Map();
function wordPlot(kinds,fn){for(const k of kinds.split(' '))wordPlots.set(k,fn)}
function drawWordPlate(c){
const {q,p,W,mid,article,label,key,pin,group}=c;
const spec=article.word.lens;
const head=(s,y=43)=>{
const fit=q&&glyphUnits(s)>14;
return group(fit?mid-16:mid,y,s,q?18:37,q?(fit?18:21):25,p.ink,620)
};
const rule=y=>ln(q?25:45,y,W-(q?25:45),y,p.line,1.3);
const footer=(s,y)=>rule(y)+group(mid,y+(q?37:44),s,q?19:41,q?18:21,p.sub,520);
const units=(x,y,s,color=p.a,n=q?25:33,align='middle')=>label(x,y,s,n,color,630,align);
const colors=[p.a,p.c,p.b,p.warn];
const paint=wordPlots.get(spec.plot);
if(!paint)throw Error('Missing illustration '+spec.plot);
const plate=paint({...c,spec,head,rule,footer,units,colors});
if(q&&(['parallel','excerpt','hidden','outlayer','sigmoid','soft','crossloss','temperature','svm','roc','f1score','overconf','ece','localmin','federated','diffpriv','earlystop'].includes(spec.plot)||[37,54].includes(spec.pair)))plate.h+=32;
return plate
}
function lessonGlyph(type,x,y,color,p,q){
const draw=type==='list'?'M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4':paths[type];
if(!draw)throw Error('Missing glyph '+type);
const m=q?1.47:2;
return circ(x,y,q?28:39,color,.08)+circ(x,y,q?27:38,'none',.42,color,1.4)+put(path(draw,color,1.62),x-12*m,y-12*m,m)
}
wordPlot('seek',({q,p,head,spec,group,beam,key,colors,label})=>{
const [title,...steps]=spec.cells;
let art=head(title);
steps.forEach((step,i)=>{
const [type,role,text]=step.split('/'),c=colors[i];
let x=q?69:172+i*318,y=q?114+109*i:131;
art+=lessonGlyph(type,x,y,c,p,q);
if(i<2)art+=q?beam(x,y+36,x,y+74,c,1.8):beam(x+69,y,x+241,y,c);
if(q)art+=key(130,y-8,role,c,18).replace('anchor="middle"','anchor="start"')+label(130,y+26,text,22,p.ink,565,'start');
else art+=key(x,219,role,c,21)+group(x,269,text,11,24,p.ink,600)
});
return {h:q?389:321,art}
});
wordPlot('set',({q,p,W,mid,spec,label,group,key,colors,head,beam})=>{
const [title,...parts]=spec.cells;
let art=head(title),coords=q?[114,216,318]:[124,200,276];
const origin=q?30:119,dest=q?82:245;
art+=circ(origin,coords[1],15,p.a,.125)+circ(origin,coords[1],6,p.a);
parts.forEach((part,i)=>{
const [name,answer]=part.split('/'),y=coords[i],c=colors[i];
const start=origin+7,half=origin+(dest-origin)*.5;
art+=path('M'+start+' '+coords[1]+' C'+half+' '+coords[1]+' '+half+' '+y+' '+dest+' '+y,c,1.65,.85);
art+=circ(dest,y,9,c,.13)+circ(dest,y,5,c);
if(q){
art+=label(108,y-9,name,18,c,580,'start')+label(108,y+25,answer,22,p.ink,610,'start');
if(i<2)art+=ln(108,y+51,388,y+51,p.line)
}else{
art+=label(282,y+8,name,22,c,550,'start')+ln(464,y,534,y,p.line,1.6,1,'4 5')+label(584,y+8,answer,25,p.ink,590,'start');
if(i<2)art+=ln(277,y+39,904,y+39,p.line)
}
});
return {h:q?383:334,art}
});
wordPlot('fork',({q,p,mid,spec,label,group,key,colors,head,beam})=>{
const [title,...parts]=spec.cells;
let art=head(title),src=mid;
art+=circ(src,83,15,p.a,.11)+circ(src,83,5,p.a);
parts.forEach((part,i)=>{
let [branch,ans]=part.split('/'),cx=mid+(i?1:-1)*(q?96:226),c=i?p.b:p.a;
art+=path('M'+src+' 84 C'+src+' 123 '+cx+' 87 '+cx+' 142',c,2.4)+circ(cx,142,8,c,.2)+circ(cx,142,3.8,c);
art+=key(cx,186,branch,c,q?18:22)+group(cx,q?239:244,ans,q?7:15,q?21:27,p.ink,600);
});
return {h:q?307:308,art}
});
wordPlot('edit evidence policy',({q,p,W,spec,key,head,group,rule,label,beam})=>{
const [title,...steps]=spec.cells,checking=spec.plot==='evidence',policy=spec.plot==='policy';
let art=head(title);
const positions=[q?140:124,q?292:236];
for(let i=0;i<2;i++){
const [a,b]=steps[i].split('/'),c=i?(policy?p.warn:p.b):p.a;
const y=positions[i];
if(q){
const lines=policy&&b.includes('人工智能参加')?['使用生成式人工智能','参加考试与测验']:b;
art+=ln(33,y-28,33,y+64,c,3)+label(54,y-11,a,18,c,600,'start')+group(54,y+37,lines,15,policy?19.5:21,p.ink,570,'start',1.48)
}else{
art+=circ(89,y-1,8,c,.2)+circ(89,y-1,4,c)+label(120,y+7,a,22,c,590,'start');
art+=ln(290,y-28,290,y+27,p.line,1.45)+group(332,y+7,b,23,24,p.ink,560,'start')
}
}
art+=rule(q?235:180);
if(spec.plot==='edit'&&!q)art+=beam(89,145,89,208,p.b,1.7);
return {h:q?427:334,art}
});
wordPlot('excerpt',({q,p,mid,head,group,key,rule,label})=>{
const s=cells.find(c=>c.key==='I04h');
const phrase=s.requirement.split('，')[0];
let art=head('高中 · '+s.indicator_name)+rule(69);
art+=group(mid,q?157:129,phrase,q?16.7:32,q?20:24,p.ink,555);
art+=key(mid,q?267:211,'《中小学生人工智能素养框架（2026年版）》',p.sub,q?17:19);
return {h:q?307:255,art}
});
wordPlot('parallel',({q,p,mid,head,group,units,key,label,rule,colors})=>{
const size=q?23:34,base=q?76:210;
let art=head('计算题 · 12 项互不依赖的运算');
art+=(q?label(18,92,'1 个单元',17,p.sub,560,'start'):key(82,102,'1 个单元',p.sub,21))+(q?label(396,92,'共 12 轮',20,p.ink,620,'end'):units(828,118,'共 12 轮',p.ink,25));
for(let j=0;j<12;j++)art+=box(base+j*size,q?106:96,size-4,q?26:30,colors[j%4],4);
art+=rule(q?154:152);
art+=(q?label(18,184,'4 个单元',17,p.b,600,'start'):key(82,224,'4 个单元',p.b,21))+(q?label(396,184,'共 3 轮',20,p.b,630,'end'):units(828,236,'共 3 轮',p.b,25));
const colW=q?78:118;
for(let row=0;row<4;row++){
const y=(q?198:176)+row*(q?31:34);
art+=label(q?64:194,y+20,'单元 '+(row+1),q?14.5:17,p.sub,540,'end');
for(let col=0;col<3;col++){
const x=base+col*colW;
art+=box(x,y,colW-10,q?24:26,colors[col%4],5)+label(x+(colW-10)/2,y+(q?17:19),'第 '+(col+1)+' 轮',q?13.5:16,'#fff',600)
}
}
art+=group(mid,q?350:344,'横排表示轮次，纵排表示同时运行的单元；不计分派汇总开销。',q?22:48,q?15:19,p.sub,520);
return {h:q?400:378,art}
});

wordPlot('blocks',({q,p,W,mid,head,label,key,beam,rule,units})=>{
const left=q?44:110,artBase=q?352:584;
let art=head('计数程序 · 统计大于 5 的个数');
const lines=[[0,'计数设为 0',p.a],[0,'依次取出 4、7、2',p.b],[1,'如果这个数大于 5',p.c],[2,'计数加 1',p.a]];
for(const [j,[level,text,c]]of lines.entries()){
const x=left+level*32,y=74+j*58,w=(q?268:362)-level*14;
const d='M'+x+' '+y+'h18l5 6h22l5 -6h'+(w-50)+'v48h-'+(w-50)+'l-5 6h-22l-5 -6h-18Z';
art+=shape(d,c,c,1,.095)+path(d,c,1.65)+label(x+19,y+32,text,q?19:21,c,590,'start');
}
art+=path('M'+(left-11)+' 139h-12v181h69',p.b,2)+beam(left+46,320,left+62,320,p.b);
if(q)art+=rule(352)+label(210,396,'只有 7 大于 5，计数为 1',21,p.b,600);
else{
art+=beam(559,194,635,194,p.b)+units(776,184,'计数为 1',p.b,34)+key(776,235,'只有 7 满足条件',p.sub,21)
}
return {art,h:q?440:364}
});
wordPlot('kernel',({q,p,head,label,key,beam,units,rule,footer,mid})=>{
const values=[3,8,6],k=[-1,1];
let art=head('计算题 · 同一窗口移动一格');
for(let j=0;j<2;j++){
const y=(q?97:80)+j*(q?151:100),r=q?59:75,x=q?34:125,c=j?p.b:p.a;
values.forEach((v,i)=>{
const a=x+i*r,sel=i>=j&&i<j+2;
art+=box(a,y,r-6,54,c,7,'none',0,sel?.135:.04)+label(a+(r-6)/2,y+36,v,26,sel?p.ink:p.sub,590);
if(sel)art+=key(a+(r-6)/2,y-10,k[i-j]===1?'× 1':'× (−1)',c,q?16.7:20)
});
art+=box(x+r*j-4,y-4,2*r+2,62,'none',8,c,2.2);
const diff=values[j+1]-values[j];
art+=beam(q?228:389,y+28,q?271:498,y+28,c)+units(q?336:751,y+39,String(diff).replace('-','−'),c,32);
if(q)art+=key(mid,y+96,values[j]+' × (−1) + '+values[j+1]+' × 1',p.sub,19);
else art+=label(619,y+37,values[j+1]+' − '+values[j]+' =',25,p.ink,580)
}
return {art,h:q?387:298}
});
wordPlot('pool',({q,p,mid,head,units,key,label,beam,rule})=>{
const matrix=[1,3,2,4],sum=matrix.reduce((x,y)=>x+y),r=q?59:76,x=q?30:108,y=q?110:89;
let art=head('计算题 · 四个数合成一个数');
matrix.forEach((n,i)=>{
const u=x+(i%2)*r,v=y+Math.floor(i/2)*r;
art+=box(u,v,r-5,r-5,p.a,7,'none',0,n*.057)+label(u+(r-5)/2,v+r*.61,n,q?24:31,p.ink,620)
});
[Math.max(...matrix),sum/4].forEach((n,i)=>{
const cx=q?239:567,cy=(q?111:113)+i*(q?108:101),c=i?p.b:p.a;
art+=path('M'+(x+2*r+6)+' '+(y+r-3)+'Q'+(cx-47)+' '+cy+' '+(cx-(q?46:98))+' '+cy,c,2);
art+=key(cx,cy+6,i?'平均值':'最大值',p.sub,q?18:24)+units(q?339:779,cy+11,n,c,q?27:35)
});
art+=rule(q?280:277)+label(mid,q?323:320,'(1 + 3 + 2 + 4) ÷ 4 = 2.5',q?21:24,p.b,580);
return {h:q?361:356,art}
});
wordPlot('batch',({q,p,mid,W,head,rule,key,units,label})=>{
let art=head('计算题 · 共 100 份，每批 10 份');
const size=q?16.7:21,x=q?38:116,y=q?100:89;
for(let j=0;j<10;j++)for(let i=0;i<10;i++)art+=box(x+i*size,y+j*size,size-3,size-3,j===0?p.b:p.a,3,'none',0,j===0?1:.18+(.03*(j%2)));
art+=box(x-5,y-5,10*size+7,size+7,'none',6,p.b,1.8);
const right=q?305:657;
art+=key(right,y+19,'每一行是一批',p.sub,q?18:21)+units(right,y+(q?68:84),'批大小 10',p.b,q?23:32)+units(right,y+(q?133:156),'共 10 批',p.a,q?23:32);
art+=rule(q?293:327)+label(mid,q?334:367,'若每批更新一次，一轮更新 10 次。',q?18:22,p.sub,530);
return {art,h:q?372:404}
});
wordPlot('missing',({q,p,mid,head,key,units,rule,label,group})=>{
let art=head('记录温度 · 空白和零');
[[p.a,'未记录','', '缺少这个数'],[p.b,'记录为零','0','测量值为零']].forEach(([c,name,d,text],i)=>{
const x=q?111+i*198:262+i*456;
art+=key(x,110,name,c,q?18:22)+box(x-63,136,126,79,p.bright,8,c,2.3)+units(x,190,d,c,37)+label(x,270,text,q?21:24,p.ink,570)
});
art+=ln(mid,78,mid,288,p.line,1.6);
return {art,h:326}
});
wordPlot('corpus',({q,p,W,mid,head,label,units,key,rule,beam})=>{
let art=head('四份文件 · 73 段文字');
const groups=books.map(b=>b.sections.length),scale=(W-(q?66:128))/73;
let offset=q?33:64;
const cls=[p.a,p.b,p.c,p.warn];
groups.forEach((n,j)=>{
const x=offset+scale*n/2;
art+=box(offset,85,n*scale-1.6,34,cls[j],4);
art+=label(x,158,n,q?21:24,cls[j],620);
offset+=n*scale
});
const labels=['素养框架','通识指南','使用指南','行动计划'];
for(let i=0;i<4;i++){
const x=q?43+(i%2)*181:77+219*i,y=q?224+56*Math.floor(i/2):223;
art+=circ(x,y-7,6,cls[i])+label(x+20,y,labels[i]+' '+groups[i]+' 段',q?18:20,p.ink,550,'start')
}
return {art,h:q?328:280}
});
wordPlot('positions',({q,p,W,mid,head,units,label,key,rule,beam})=>{
let art=head('相同的字，不同的顺序');
const row=q?82:88,x=q?42:116,stride=q?64:100;
for(let k=0;k<3;k++)art+=key(x+k*stride+stride*.43,row,'位置 '+(k+1),p.sub,q?16.7:19);
for(let j=0;j<2;j++){
const s=j?'你请我':'我请你',y=row+24+j*90;
Array.from(s).forEach((t,i)=>{const c=t==='我'?p.a:t==='你'?p.b:p.sub;
art+=box(x+i*stride,y,stride*.86,61,c,9,'none',0,.1)+units(x+i*stride+stride*.43,y+41,t,c,q?28:31)
});
art+=beam(x+3*stride+5,y+31,q?264:555,y+31,p.a)+label(q?334:705,y+40,s[0]+'发出邀请',q?19:24,p.ink,590)
}
return {art,h:311}
});
wordPlot('cosine',({q,p,mid,W,head,units,label,key,rule})=>{
let art=head('方向不同时，余弦相似度的变化');
for(let i=0;i<3;i++){
const x=q?79:159+i*330,y=q?122+i*107:188;
const c=[p.a,p.b,p.c][i];
const angle=i*Math.PI/2;
const size=q?34:59;
art+=circ(x,y,size,'none',.95,p.line,1.3)+ln(x-size-6,y,x+size+6,y,p.line)+ln(x,y-size-6,x,y+size+6,p.line);
art+=arrow(x,y,x+size*(i===0?1.46:1)*Math.cos(angle),y-size*Math.sin(angle),c,2.8);
art+=arrow(x,y,x+size*(i?1:.73),y,p.ink,2.55);
art+=circ(x,y,3.4,p.ink);
const text=['同方向','互相垂直','方向相反'][i];
art+=label(q?211:x,q?y+6:289,text,q?20:22,p.sub,560)+units(q?341:x,q?y+10:95,['1','0','−1'][i],c,q?26:28);
}
return {art,h:q?411:348}
});
wordPlot('embed',({q,p,W,mid,head,units,label,group,key,rule})=>{
const y0=q?172:176;
let art=head('用声音和文字的用途表示任务');
const captions=['声音','文字'];
const tasks=[['语音识别',1,-1],['语音合成',-1,1],['文字识别',0,-1]];
for(let i=0;i<2;i++)art+=key((q?211:483)+i*(q?123:270),110,captions[i],p.sub,q?18:22);
for(const [i,[t,x,y]] of tasks.entries()){
const top=y0+i*62,c=i===0?p.a:i===1?p.b:p.c;
art+=label(q?83:180,top,t,q?19:23,p.ink,550);
[x,y].forEach((v,j)=>{
const sx=(q?211:483)+j*(q?123:270);
art+=circ(sx,top-8,23,c,v?.135:.042,c,1.2)+units(sx,top,v<0?'−1':v,v?c:p.sub,q?23:24)
})
}
art+=rule(327)+group(mid,362,'本例手工约定：输入记 1、输出记 −1、未用记 0；实际模型常从数据中学出向量。',q?22:48,q?15:19,p.sub,520);
return {art,h:q?422:402}
});

/* All mathematical examples are either declared exercises or calculations
using the same flower/digit and synthetic audio records as the main chapters. */
function lossRoad(){
const base=4,goal=6,loss=x=>(x-goal)**2,grad=x=>2*(x-goal);
const update=(x,rate)=>x-rate*grad(x);
const at=[base];for(let j=0;j<2;j++)at.push(update(at[at.length-1],.25));
return {goal,base,at,loss,grad,update}
}
function curvePath(f,X,Y,lo,hi,segments=110){
let p='';for(let i=0;i<=segments;i++){
const x=lo+(hi-lo)*i/segments;p+=(i?'L':'M')+r2(X(x))+' '+r2(Y(f(x)))
}
return p
}
wordPlot('descent gradient stepsize',({spec,q,p,W,mid,head,label,units,key,rule,group,beam})=>{
const {goal,base,at,loss,grad,update}=lossRoad(),gradient=spec.plot==='gradient',steps=spec.plot==='stepsize';
let art=head(steps?'同一个起点，目标值是 6':'平方损失 · 真实值为 6');
const x=q?48:74,y=q?262:292,dx=(q?323:437)/4.6,dy=(q?28:37);
const X=t=>x+(t-3.7)*dx,Y=n=>y-n*dy;
for(let a of [0,1,2,3,4,5]){
art+=ln(x,Y(a),X(8.3),Y(a),a===0?p.sub:p.line,a?1:1.6)+label(x-13,Y(a)+6,a,q?16.7:18,p.sub,485,'end')
}
art+=key(x+18,q?86:71,'损失',p.sub,q?16.7:19);
for(let v of [4,5,6,7,8])art+=label(X(v),y+27,v,q?17:19,p.sub);
art+=label(X(6),y+58,'预测值',q?17:21,p.sub,525);
art+=path(curvePath(loss,X,Y,3.7,8.3),p.a,q?3:4);
art+=ln(X(goal),Y(4.96),X(goal),y-2,p.b,1.4,.65,'4 6')+circ(X(goal),y,5.4,p.paper,1,p.b,2.2)+label(X(goal)+10,Y(4.7),'目标',q?16.7:19,p.b,590,'start');
const mark=(t,c,r=5.4)=>light(X(t),Y(loss(t)),c,r);
art+=mark(4,p.warn);
if(gradient){
art+=path(curvePath(t=>4+grad(base)*(t-base),X,Y,3.73,5),p.warn,2.2,.89,'6 4');
art+=arrow(X(4.14),Y(3.44),X(4.57),Y(1.72),p.warn,2.8)
}else if(!steps){
for(const [j,t]of at.entries()){
if(j>0){
const last=at[j-1],c=j===1?p.a:p.b;
art+=mark(t,c,q?3.5:4.4);
if(j<3)art+=arrow(X(last)+6,Y(loss(last))-6,X(t)-4,Y(loss(t))-11,c,1.8)
}
}
}else for(const [j,v]of [.1,.2].entries()){
const t=update(4,v),c=[p.a,p.b][j];
art+=ln(X(t),Y(loss(t)),X(t),y,c,1.6,.75,'3 3')+mark(t,c)
}
const text=gradient?[['预测值 4','损失 4'],['这一点的梯度','−4'],['向右移一点','损失降低']]:
steps?[['起点 4','梯度 −4'],...([.1,.2].map(v=>['学习率 '+v,'更新到 '+update(4,v).toFixed(1)]))]:
at.slice(0,3).map((v,i)=>['预测值 '+v,'损失 '+loss(v)]);
if(q)art+=rule(339);
for(const [j,[a,b]] of text.entries()){
const x2=q?47:596,x3=q?374:920,Y2=q?381+48*j:121+71*j,c=[p.warn,p.a,p.b][j];
art+=label(x2,Y2,a,q?19.5:21,p.sub,530,'start')+label(x3,Y2,b,q?20.5:24,c,615,'end')
}
art+=group(mid,q?520:418,gradient?'横轴看预测值、纵轴看平方损失（越低越准）；虚线是起点倾斜方向':steps?'横轴看预测值、纵轴看平方损失；新值 = 旧值 − 学习率 × 梯度':'横轴看预测值、纵轴看损失（越低越准）；学习率 0.25 每次重算梯度',q?22:48,q?15:18.5,p.sub,520);
return {h:q?580:461,art}
});
wordPlot('sigmoid crossloss',({q,p,W,mid,spec,head,units,key,beam,label,rule})=>{
const isLoss=spec.plot==='crossloss';
const f=isLoss?x=>-Math.log(x):x=>1/(1+Math.exp(-x));
const xs=isLoss?[.1,.5,.9]:[-2,0,2],grid=isLoss?[0,1,2,3,4]:[0,.25,.5,.75,1];
const X=v=>(q?60:78)+(isLoss?v:(v+5)/10)*(q?309:430),base=q?260:312,Y=v=>base-v*(q?166:214)/(isLoss?4:1);
let art=head(isLoss?'计算题 · 猜得越准，损失越小':'常用的 S 型函数 · 逻辑函数');
const left=X(isLoss?0:-5),right=X(isLoss?1:5);
grid.forEach(v=>{art+=ln(left,Y(v),right,Y(v),v===0?p.sub:p.line,v?1:1.6)+label(left-13,Y(v)+5,v,q?16.7:18,p.sub,490,'end')});
art+=key(left+52,q?75:72,isLoss?'交叉熵损失':'输出',p.sub,q?16.7:19);
const pts=isLoss?[0,.25,.5,.75,1]:[-4,-2,0,2,4];
pts.forEach(v=>art+=label(X(v),base+28,String(v).replace('-','−'),q?16.7:18,p.sub));
art+=key((left+right)/2,base+60,isLoss?'给正确类别的概率':'输入',p.sub,q?17:19);
art+=path(curvePath(f,X,Y,isLoss?Math.exp(-4):-5,isLoss?1:5,170),p.a,3.7);
const col=[p.a,p.c,p.b];
xs.forEach((v,j)=>{
const x=X(v),y=Y(f(v)),c=col[j];
art+=ln(x,y,x,base,c,1.6,.67,'4 4')+light(x,y,c,5);
const inTxt=isLoss?Math.round(v*100)+'%':'输入 '+String(v).replace('-','−');
const outTxt=isLoss?'罚分 ≈ '+f(v).toFixed(2):(v===0?'输出 0.5':'输出 ≈ '+f(v).toFixed(2));
if(q){
const Yq=376+34*j;
art+=label(34,Yq,(isLoss?'给正确类 '+inTxt:inTxt)+'  →  '+outTxt,18,c,600,'start')
}else{
const Y1=143+66*j;
art+=label(670,Y1,isLoss?inTxt:String(v).replace('-','−'),22,c,610)+beam(724,Y1-7,774,Y1-7,c)+label(858,Y1,isLoss?'≈ '+f(v).toFixed(2):(v===0?'0.5':'≈ '+f(v).toFixed(2)),23,p.ink,600)
}
});
if(q)art+=rule(340)+key(mid,482,isLoss?'自然对数变号约定：损失 = −ln(概率)，概率越低罚分越高':'逻辑函数把任意实数平滑压到 0 与 1 之间',p.sub,15.5);
else art+=key(670,79,isLoss?'给正确类概率':'输入',p.sub,20)+key(858,79,isLoss?'交叉熵罚分':'输出',p.sub,20)+key(mid,398,isLoss?'本例采用自然对数变号约定 −ln(p)：给正确类 10% 概率时罚分约 2.30':'输入 0 时输出恰好为 0.5，输入越大输出越接近 1',p.sub,18);
return {art,h:q?512:424}
});
wordPlot('temperature',({q,p,head,mid,W,key,label,group})=>{
const decPercent=n=>(n*100).toFixed(1)+'%';
let art=head('同样的分数 · 只改变温度');
const x=q?37:89,len=W-2*x,labelWidth=q?0:155;
art+=group(mid,q?88:91,'原始分数不变（约 0.707 与 0），横条表示各候选被抽中的机会（非正确率）',q?22:48,q?14.5:19,p.sub,520);
[.5,1,2].forEach((value,i)=>{
const y=(q?154:153)+i*(q?96:83);
const a=1/(1+Math.exp(-Math.SQRT1_2/value)),b=1-a;
const start=x+labelWidth,w=len-labelWidth,m=start+w*a;
art+=label(x,y+(q?-10:19),'温度 '+value,q?18:22,p.sub,530,'start');
art+=box(start,y+(q?7:0),w*a-2,21,p.a,5)+box(m+2,y+(q?7:0),w*b-2,21,p.b,5);
art+=label(start,y+(q?55:50),'甲 '+decPercent(a),q?18:20,p.a,590,'start')+label(start+w,y+(q?55:50),'乙 '+decPercent(b),q?18:20,p.b,590,'end')
});
return {art,h:q?433:410}
});
wordPlot('soft',({q,p,head,mid,W,key,label,colors,rule,group})=>{
let art=head('Softmax · 把原始打分换算成总和 100% 的正数比例');
art+=group(mid,q?98:78,'注意力权重示例：先对各原始分做指数变换，再按总和归一（也常用于计算类别/选词概率）',q?22:50,q?14:17.5,p.sub,520);
const rows=[['蝴蝶',2.4,72],['小猫',1.0,18],['其余',0.4,10]];
const x=q?148:276,width=q?172:510;
rows.forEach(([nm,raw,value],i)=>{
const y=(q?164:136)+i*66,c=colors[i];
art+=label(q?22:76,y,nm,q?18:22,p.ink,620,'start');
art+=box(q?68:146,y-19,q?66:96,26,p.deep,6,p.line,1)+label(q?101:194,y,raw.toFixed(1)+' 分',q?14:17,p.sub,600);
art+=box(x,y-18,width,21,p.gap,6)+box(x,y-18,width*value/100,21,c,6);
art+=label(x+width+16,y,value+'%',q?19:24,c,640,'start')
});
art+=group(mid,q?362:350,'示例比重总和 72% + 18% + 10% = 100%（代表本步合并线索的分量，非正确率）',q?22:48,q?14:18.5,p.sub,520);
return {art,h:q?420:386}
});
wordPlot('penalty',({q,p,head,label,key,units,mid,W})=>{
let art=head('计算题 · 比较正权重的额外代价');
const len=q?166:460,left=q?129:267;
[1,2,3].forEach((v,j)=>{
const n=.1*v*v,y=116+71*j;
art+=label(left-(q?26:64),y,'权重 '+v,q?18:23,p.ink,560,'end')+box(left,y-20,len,23,p.line,6)+box(left,y-20,len*n/.9,23,p.b,6)+units(left+len+(q?56:111),y,n.toFixed(1),p.a,q?22:29)
});
art+=key(mid,326,'额外代价 = 0.1 × 权重 × 权重',p.sub,q?19:21);
return {art,h:363}
});
wordPlot('reverse',({q,p,W,mid,head,label,key,units,rule,beam,group})=>{
let art=head('预测值 = 2 × 权重 · 平方损失');
const xs=q?[68,210,350]:[173,490,807];
const stages=[['权重','2'],['预测值','4'],['平方损失','4']];
stages.forEach(([s,v],i)=>{
const x=xs[i];
art+=key(x,110,s,p.sub,q?18:21)+units(x,173,v,p.a,q?28:35);
if(i<2)art+=beam(x+34,164,xs[i+1]-34,164,p.a,2.3)
});
art+=rule(208)+key(mid,248,'目标是 6　·　试把权重微调 +0.01（2 → 2.01），损失约降 0.08',p.sub,q?16:20);
art+=units(xs[0],318,'−8',p.b)+units(xs[1],318,'−4',p.b);
art+=key(xs[2],315,'损失变化率',p.b,q?16:20)+beam(xs[2]-(q?46:58),307,xs[1]+39,307,p.b,2.2)+beam(xs[1]-38,307,xs[0]+36,307,p.b,2.2);
art+=group(mid,q?402:392,q?['−4 与 −8 都是变化率（非新损失或新权重）','负号表示把权重往大调一点，损失反而减小','2 × (4 − 6) = −4，再乘系数 2 得 −8']:['−4 与 −8 都是变化率，不是新的损失或权重；负号表示往大调一点，损失反而减小。','链式推导：损失对预测值的变化率 −4，再乘预测值对权重的倍数 2，得到 −8。'],q?22:46,q?16.5:19,p.ink,530);
return {art,h:q?534:474}
});

wordPlot('hidden outlayer',({spec,q,p,W,mid,head,label,key,units,rule})=>{
const hidden=spec.plot==='hidden';
let art=head('输入、两层中间计算、输出');
const parts=[2,4,4,3],xs=q?[51,155,257,363]:[102,363,610,871],cy=q?205:195;
const gap=q?49:55,r=q?12:16;
const dots=parts.map((n,j)=>Array.from({length:n},(_,k)=>[xs[j],cy+(k-(n-1)/2)*gap]));
for(let i=0;i<3;i++)for(const a of dots[i])for(const b of dots[i+1])art+=ln(...a,...b,p.a,1.4,.28);
dots.forEach((pts,k)=>{
const on=hidden?(k>0&&k<3):k===3,c=on?p.b:p.a;
for(const [x,y]of pts)art+=circ(x,y,r+5,c,on?.12:.04)+circ(x,y,r,p.bright,1,c,on?2.8:1.7)+circ(x,y,5,c,on?1:.4);
art+=label(xs[k],q?350:346,['输入','隐藏 1','隐藏 2','输出'][k],q?17.5:22,on?p.b:p.sub,on?650:540);
art+=label(xs[k],q?376:376,['像素亮暗','局部边缘','组合轮廓','类别打分'][k],q?13.5:17,p.sub,520)
});
art+=key(mid,87,hidden?'深层指中间多层逐级组合线索（示意分工，不同网络各异）':'最后一列按类别给出各项得分',p.b,q?15.5:19.5);
return {art,h:q?406:406}
});
wordPlot('vision',({q,p,W,head,mid,key,units,label,beam,rule})=>{
let art=head('从局部亮暗像素到完整猫耳轮廓');
const s=q?7.5:10.6;
const ear=[
'0000100000',
'0001110000',
'0011011000',
'0010001100',
'0110000100',
'0100000110',
'0100000010',
'1100000011',
'1000000001',
'1111111111'
];
for(let j=0;j<3;j++){
const x=q?101:166+324*j,y=q?117+j*114:168,c=[p.a,p.c,p.b][j];
if(j===0){
const side=s*10;
for(let i=0;i<10;i++)for(let k=0;k<10;k++){
const on=ear[k][i]==='1';
art+=box(x-side/2+i*s,y-side/2+k*s,s-1,s-1,c,1.1,'none',0,on?.92:.1)
}
art+=box(x-side/2+s-2,y-side/2+s-2,s*4+3,s*4+3,'none',2,p.warn,2.4)
}else if(j===1){
art+=put(path('M-34 26L-4 -32M4 -32L34 26M-32 32L32 32',p.c,5.5),x,y,q?.74:1.05)
}else{
art+=put(shape('M-36 32L-4 -34L36 32Z',c,c,3,.14)+path('M-36 32L-4 -34L36 32Z',c,5.2),x,y,q?.76:1.08)
}
if(j<2)art+=q?beam(100,y+45,100,y+68,c):beam(x+92,y,x+225,y,c);
art+=label(q?260:x,q?y+7:281,['看局部亮暗','提取斜边边缘','组合完整轮廓'][j],q?21:23,p.ink,580)
}
return {h:q?419:335,art}
});
wordPlot('pixels augment',({q,W,mid,p,spec,head,units,label,key,beam,group})=>{
const more=spec.plot==='augment',h=q?323:338;
const leafPx=[
'00001100',
'00011110',
'00111110',
'01111100',
'01111000',
'01111000',
'00111000',
'00010000',
'00010000',
'00100000'
];
const u=q?15:18.6;
let art=head(more?'训练图的一种平移变换示意':'把叶片像素图放大看');
const grid=(x,y,size,sample,highlight)=>{
let g='';
for(const [i,row] of sample.entries())for(const [j,k] of [...row].entries()){
let c=k==='1'?p.b:p.line;
g+=box(x+j*size,y+i*size,size-.11*size,size-.11*size,c,size*.12,'none',0,k==='1'?1:.63)
}
return g+(highlight?box(x+size*4-2,y-2,size*4+2,size*4+2,'none',4,p.a,2.35):'')
};
const x=q?36:170,y=78;
art+=grid(x,y,u,leafPx,!more);
const next=more?leafPx.map(row=>row.slice(1)+'0'):leafPx.slice(0,4).map(row=>row.slice(4));
const right=q?274:725,cx=x+4*u;
if(more){
const x2=right-u*4;
art+=grid(x2,y,u,next,false);
art+=beam(x+u*8+13,y+u*5,x2-15,y+5*u,p.b)
}else{
const size=q?34:46,top=y+u*5-size*2,x2=right-size*2;
art+=grid(x2,top,size,next,false);
art+=ln(x+u*8+3,y,x2-5,top,p.a,1.7,.8,'4 4')+ln(x+u*8+3,y+4*u,x2-5,top+4*size,p.a,1.7,.8,'4 4')
}
art+=key(cx,q?274:306,'8 列 × 10 行',p.sub,q?18:22)+key(right,q?274:306,more?'向左移一格':'局部 4 × 4',p.a,q?18:22);
return {h,art}
});
wordPlot('remix',({q,p,W,mid,head,key,units,beam,label,rule,url})=>{
let art=head('保留树叶原轮廓 · 改变秋季渐变配色');
const r=q?49:73,first=q?99:233,y=q?164:177,last=W-first;
const drawLeaf=(cx,cy,fill,stroke)=>put(shape('M-26 24C-38 2-24-30 28-32C30 4 10 34-26 24Z',fill,stroke,3.2,.85)+path('M-34 34L14-14',stroke,2.8),cx,cy,q?1.08:1.52);
art+=box(first-r-16,y-r-16,2*r+32,2*r+32,p.bright,12,p.line,1.45)+drawLeaf(first,y,'#10b981','#087A6A');
art+=box(last-r-16,y-r-16,2*r+32,2*r+32,p.bright,12,p.line,1.45)+drawLeaf(last,y,'#f59e0b','#b45309');
art+=beam(first+r+28,y,last-r-28,y,p.c);
art+=label(first,302,'输入原图（翠绿）',q?18:22,p.ink,570)+label(last,302,'结果示意（秋金）',q?18:22,p.ink,570);
return {art,h:349}
});
wordPlot('svm',({q,p,W,mid,head,key,units,beam,label,rule})=>{
let art=head('计算题 · 找到留白最宽的分界');
const origin=q?55:162,end=W-origin,X=x=>origin+(x-2)*(end-origin)/6;
const unit=(end-origin)/6;
const y=q?182:182;
const pts=[[3,-1],[3,1],[4,0],[6,0],[7,-1],[7,1]];
const left=X(4),right=X(6);
art+=box(left,89,right-left,187,p.b,1,'none',0,.085);
for(let n of [4,5,6])art+=ln(X(n),82,X(n),283,n===5?p.b:p.sub,n===5?3:1.6,1,n===5?'':'4 5');
for(let [i,[a,b]]of pts.entries()){
const x=X(a),v=y+b*67;
art+=i<3?circ(x,v,11,p.a):box(x-10,v-10,20,20,p.c,3)
}
for(let n of [3,4,5,6,7])art+=label(X(n),311,n,20,n===5?p.b:p.ink,n===5?650:530);

for(let k of [-1,1])art+=beam(mid+3*k,220,mid+(unit-3)*k,220,p.b,2.2);
art+=key(mid,356,'最近的圆点在 4，最近的方点在 6，分界在 5。',p.sub,q?17.5:21);
return {art,h:395}
});

wordPlot('forest ensemble',({q,p,W,mid,head,label,units,beam,rule,key,spec})=>{
const tree=spec.plot==='forest';
let art=head(tree?'分类示意 · 每棵树投一票':'计算题 · 多数票决定结果');
const data=['甲','乙','甲'],votes=data.filter(x=>x==='甲').length;
const y=q?129:135;
for(let j=0;j<3;j++){
const x=mid+(j-1)*(q?124:295),c=data[j]==='甲'?p.a:p.c;
if(tree){
const dx=q?18:26,d=q?23:29;
const nodes=[[0,-35],[-dx,-35+d],[dx,-35+d]];
for(const [k,[a,b]]of nodes.entries()){
if(j===0&&k===1||j===1&&k===2)continue;
for(const s of [-1,1]){
const u=a+s*(k?dx*.6:dx);
art+=ln(x+a,y+b,x+u,y+b+d,p.sub,1.5);
if(k)art+=circ(x+u,y+b+d,5,p.b)
}
}
for(const [k,[a,b]]of nodes.entries())art+=circ(x+a,y+b,k?5:6,p.a)
}else{
for(let v=0;v<3;v++)art+=put(glyphCircle(0,0,15,p.a,2.15),x+14*Math.cos(v*2.095+j),y+14*Math.sin(v*2.095+j))
}
art+=key(x,206,(tree?'树 ':'模型 ')+(j+1),p.sub,q?18:22)+(tree?label(x,232,'随机子集 '+(j+1),q?14:17,p.sub,520):'')+units(x,tree?272:265,data[j],c,q?24:29);
art+=path('M'+x+' 283C'+x+' 313 '+mid+' 290 '+mid+' 319',c,1.6)
}
art+=circ(mid,319,5,p.a)+label(mid,368,'甲 '+votes+' 票，乙 '+(3-votes)+' 票　选甲',q?21:25,p.a,630);
return {art,h:406}
});
wordPlot('gan',({q,p,W,mid,head,label,key,beam,group,rule,units})=>{
let art=head('两种模型 · 交替训练');
const a=q?86:204,b=q?329:776;
for(const [j,[x,y]]of [[a,164],[b,164]].entries()){
const c=j?p.b:p.a;
art+=circ(x,y,q?52:75,c,.09)+circ(x,y,q?51:74,'none',1,c,1.8)+label(x,y+7,j?'判别器':'生成器',q?20:26,c,620);
art+=key(x,274,j?'学习辨别':'产生样本',p.sub,q?17:21);
}
const side=q?58:84;
art+=beam(a+side,155,b-side,155,p.a,2);
art+=key(mid,138,'生成样本',p.a,q?16.7:22);
art+=key(b,q?76:64,'真实样本',p.b,q?16.7:19)+beam(b,q?81:68,b,q?108:86,p.b,1.8);
art+=path('M'+b+' 298 Q'+mid+' 374 '+a+' 298',p.c,2.3)+put(shape('M-12 -5L1 0L-12 5Z',p.c),a,298,1,1,q?212:195);
art+=group(mid,389,'生成器根据判别结果调整',q?18:32,q?19:23,p.c);
return {art,h:432}
});
wordPlot('sample',({q,p,mid,head,label,key,rule,units})=>{
const audio=signals().examples[3].audio;
const raw=atob(audio),ints=Array.from({length:16},(_,i)=>{
const j=44+(1600+i)*2,n=raw.charCodeAt(j)+raw.charCodeAt(j+1)*256;
return n>=32768?n-65536:n
});
const y=q?200:192,x=q?39:85,span=2*mid-2*x,stretch=(q?84:88)/Math.max(...ints.map(Math.abs));
let art=head('人声录音示例 · 从 100 毫秒开始的 16 个采样点');
art+=ln(x,y,x+span,y,p.line,1.4);
ints.forEach((v,i)=>{
const px=x+span*i/16,c=v>0?p.a:p.b;
art+=ln(px,y,px,y-v*stretch,c,q?2.4:3.8,.8)+circ(px,y-v*stretch,q?4.2:6,c)
});
art+=ln(x,76,x,302,p.sub,1,.6,'5 5')+ln(x+span,76,x+span,302,p.sub,1,.6,'5 5');
art+=label(x,334,'100 毫秒',q?17:21,p.sub,520,'start')+label(x+span,334,'101 毫秒',q?17:21,p.sub,520,'end');
art+=label(mid,388,'1 毫秒内 16 次　·　每秒 16000 次',q?19:23,p.ink,600);
return {art,h:429}
});
wordPlot('scaling',({q,p,mid,W,spec,head,group,units,key,label,beam,rule})=>{
const origin={d:4.4,s:2.6},cands=[{name:'甲果',d:4.5,s:2.5},{name:'乙果',d:4.4,s:2.3}];
const calc=mult=>cands.map(v=>{const dx=(v.d-origin.d)*mult,dy=v.s-origin.s;return {name:v.name,d:Math.hypot(dx,dy)}});
const color=[p.a,p.b],out=[calc(1),calc(10)];
let art=head('算两列数字的直线距离 · 换单位后排序反转');
art+=key(mid,q?88:87,'待测水果　直径 4.4 厘米，甜度 2.6 分',p.sub,q?16.5:21);
for(let k=0;k<2;k++){
const x=q?109+k*200:271+k*440,v=cands[k];
art+=label(x,136,v.name+'　'+v.d+' 厘米 · '+v.s+' 分',q?17:22,color[k],610);
}
art+=rule(166);
for(let j=0;j<2;j++){
const x=q?44:65+j*490,y=q?205+j*203:213,span=q?201:242;
const rows=out[j],low=rows[0].d<rows[1].d?0:1;
art+=label(q?mid:x+180,y,j?'只把直径换成毫米':'直径用厘米、甜度用分',q?17.5:22,p.ink,600);
for(let [i,r]of rows.entries()){
const top=y+48+46*i,c=color[i],value=r.d.toFixed(3);
art+=label(x-4,top,r.name,q?18:22,c,620,'start');
art+=box(x+52,top-16,span-14,15,p.gap,6)+box(x+52,top-16,(span-14)*(r.d/1.05),15,c,6);
art+=label(x+span+124,top,value,q?18:22,p.ink,590,'end')
}
art+=label(q?mid:x+180,y+151,rows[low].name+' 更近',q?21:24,color[low],650)
}
if(q)art+=rule(378);else art+=ln(mid,184,mid,376,p.line,1.7);
art+=group(mid,q?606:417,'水果本身没变：单把直径换成毫米会放大 10 倍，统一尺度后再算才客观。',q?22:48,q?15:19.5,p.sub,520);
return {art,h:q?668:456}
});

/* Pair charts use the same examples as the compact search comparisons. Larger
drawings can show the measurements or the direction inside a calculation. */
wordPlot('paired',c=>{
const {q,p,W,mid,spec,head,label,units,group,key,rule,beam}=c;
const id=spec.pair;
let art='';
const refs=comparisons[id-1].slice(0,2);
const linePair=(title,rows)=>{
let g=head(title),last=0;
rows.forEach(([a,b,d],j)=>{
const ink=j?p.b:p.a,y=q?108+155*j:127+115*j;
if(q){
g+=label(29,y,a,19,ink,610,'start');
g+=group(109,y+56,b,7.5,21,p.ink,570)+group(311,y+56,d,7.8,21,ink,600)+beam(198,y+49,228,y+49,ink)
}else{
g+=label(60,y+6,a,22,ink,590,'start')+group(402,y+6,b,12,23,p.ink,550)+beam(563,y,645,y,ink)+group(797,y+6,d,11,24,ink,600)
}
if(!j)g+=rule(q?218:183);
});
return {art:g,h:q?384:316}
};
if(id===16){
const wrong=3,total=10;
art=head('沙滩寻宝 10 件物品测试 · 4 金币 + 6 瓶盖');
const length=q?350:665,x=mid-length/2;
[wrong,total-wrong].forEach((v,i)=>{
const y=139+114*i,text=[v+' / '+total,(100*v/total).toFixed(0)+'%'].join('  ·  '),ink=[p.warn,p.b][i];
art+=label(x,y,refs[i],q?22:26,p.ink,560,'start')+label(x+length,y,text,q?22:27,ink,640,'end');
for(let n=0;n<total;n++)art+=box(x+n*length/total,y+22,length/total-(q?3:5),29,n<v?ink:p.line,3)
});
return {h:355,art}
}
if(id===51){
art=head('按顺序读取 人工智能 · 把前面信息传给下一步');
const step=q?127:258,r=q?31:40,Y=q?156:154;
for(let k=0;k<3;k++){
const x=mid+step*(k-1),ink=k===2?p.b:p.a;
art+=key(x,86,'第 '+(k+1)+' 步',p.sub,q?16:20);
art+=circ(x,Y,r,ink,.09)+circ(x,Y,r,'none',1,ink,2)+units(x,Y+(q?9:12),'人工智'[k],ink,q?25:32);
art+=label(x,Y+(q?48:58),['记住：人','带入：人工','带入：人工智'][k],q?14.5:17,p.sub,540);
if(k!==2)art+=beam(x+r+7,Y,x+step-r-8,Y,p.a,2.3)
}
const lines=[['循环神经网络','每步都把上一步留下的状态传给下一步'],['长短期记忆网络','用门控决定长句里旧信息留多少、新信息写多少']];
lines.forEach(([name,how],i)=>{
const y=(q?278:284)+i*(q?100:66),ink=i?p.b:p.a;
art+=rule(y-(q?42:36))+label(q?mid:239,y,name,q?19:22,ink,640);
art+=label(q?mid:653,y+(q?40:0),how,q?16.5:21,p.ink,535)
});
return {art,h:q?468:408}
}
if(id===17){
const full='大模型',part='大语言模型';
const r=q?159:306;
art+=box(mid-r,44,r*2,232,p.a,108,'none',0,.055)+box(mid-r,44,r*2,232,'none',108,p.a,2);
art+=label(mid,109,full,q?21:26,p.a,590);
art+=box(mid-r*.69,139,r*1.38,99,p.bright,50,p.b,2.3)+units(mid,198,part,p.b,q?22:27);
art+=key(mid,331,part+'属于'+full,p.sub,q?18:22);
return {h:380,art}
}
if(id===19)return linePair('用 GPT 续写时',['看能力/生成文字/生成式 AI','看模型/GPT/大语言模型'].map(s=>s.split('/')));
if(id===20){
art=head('果园测量表 · 前三条记录');
const xs=[-.31,0,.31].map(t=>mid+W*t);
['行号','直径（毫米）','重量（克）'].forEach((s,j)=>art+=key(xs[j],106,s,p.sub,q?17:21));
[[1,22,9],[2,25,11],[3,68,140]].forEach((v,i)=>{
const y=167+i*64;
v.forEach((n,j)=>art+=label(xs[j],y,n,q?22:26,j?p.a:p.sub,620));
if(i<2)art+=rule(y+25)
});
return {art:art+key(mid,358,'每一行完整记录就是一条样本',p.sub,q?19:21),h:414}
}
if(id===23){
art=head('同一幅图 · 两颗相邻苹果');
for(let i=0;i<2;i++){
const x=q?114:261+i*456,y=q?141+177*i:168,r=q?34:54;
for(let j=0;j<2;j++){
const cx=x+(j?1:-1)*(q?38:62),c=i&&j?p.b:p.a;
art+=circ(cx,y+6,r,c,.85,c,2)+path('M'+cx+' '+(y+6-r)+'q8-12 16-6',p.ink,2.4);
if(i)art+=label(cx,y+12,j?'右果 2':'左果 1',q?14:18,'#fff',650);
}
art+=label(q?307:x,q?y-9:276,refs[i],q?21:24,p.ink,630);
art+=label(q?307:x,q?y+30:318,i?'分别标出两颗苹果':'同属苹果用同色标记',q?17:20,i?p.b:p.a,550)
}
art+=q?rule(229):ln(mid,95,mid,326,p.line);
return {h:q?426:379,art}
}
if(id===26||id===27){
const names=id===26?['CPU','GPU']:['NPU','GPU'];
art=head('常见用途对照');
for(let i=0;i<2;i++){
const many=i||id===27,n=i?5:many?3:2,x=q?83:248+i*481,y=q?137+150*i:181,c=i?p.b:p.a;
const size=q?83:124;
for(let j=0;j<6;j++){
const d=(j-2.5)*size/6;
art+=ln(x+d,y-size*.65,x+d,y+size*.65,c,2.2)+ln(x-size*.65,y+d,x+size*.65,y+d,c,2.2)
}
art+=box(x-size/2,y-size/2,size,size,p.bright,8,c,2.5);
const x0=x-size*.36,y0=y-size*.36,r=size*.72/n;
for(let j=0;j<n*n;j++)art+=box(x0+j%n*r+1,y0+Math.floor(j/n)*r+1,r-2.5,r-2.5,c,2.3,'none',0,many?.74:.91);
const label1=q?272:x;
art+=label(label1,q?y-14:310,refs[i]+' · '+names[i],q?19:22,c,640);
art+=group(label1,q?y+30:356,i?'大批相似的并行运算':id===26?'通用计算与协调':'加速神经网络运算',q?10:18,q?19:21,p.ink,560)
}
art+=key(mid,q?407:414,'芯片内部为示意，不表示实际单元数量。',p.sub,q?17:19);
return {h:q?449:456,art}
}
if(id===30)return linePair('同一对象、同一时间，假设已使用工具',[['实际','使用工具','观察结果'],['假设','没有使用','估计结果']]);
if(id===37){
const original=[80,160,80,80],mean=100;
art=head('无损压缩可完整还原，只存均值则丢失冲刺尖峰');
art+=group(mid,q?98:80,'运动手表 50 米冲刺心率四点读数：无损还原一字不差，只存均值 100 则丢失 160 尖峰',q?22:48,q?13.5:17.5,p.b,550);
const rows=[original,original,original.map(()=>mean)];
for(let i=0;i<3;i++){
const y=(q?148:140)+i*(q?114:88),x=q?37:277,gap=q?92:174,ink=[p.a,p.b,p.warn][i];
art+=label(q?mid:133,y,['原始心率','无损还原','只存均值'][i],q?18:21,ink,570);
rows[i].forEach((v,j)=>{
const u=x+gap*(j+.35),h=Math.max(10,44*(v-50)/120);
art+=box(u-(q?25:38),y+(q?48:-2)-h,q?50:76,h,ink,3);
art+=label(u,y+(q?74:28),v+' 次',q?16.5:19.5,p.ink,570)
})
}
return {h:q?500:402,art}
}
if(id===38)return linePair('两个领域里采样的不同含义',[['文字生成','按候选概率','抽取词元'],['声音采集','按时间间隔','记录样本']]);
if(id===41||id===47){
art=head(id===41?'把六张练习样本分批学习':'两种训练方式的样本示意');
if(id===41){
const delta=q?60:139;
for(let j=0;j<6;j++){
const isDol=j<3,x=mid+(j-2.5)*delta,c=isDol?p.a:p.b;
art+=box(x-(q?24:46),106,q?48:92,q?74:108,c,14,c,1.6,.15)+circ(x,q?140:154,q?15:26,c,.88)+units(x,q?202:246,isDol?'海豚':'鲨鱼',c,q?17:21)
}
const y=q?224:277,u=mid-3*delta,v=mid+3*delta;
art+=path('M'+u+' '+y+'v15H'+v+'v-15',p.b,2.5)+key(mid,y+54,'若每批 3 张，一轮要练 2 批才覆盖全部 6 张',p.b,q?16.5:21.5);
art+=rule(y+83)+key(mid,y+129,'若每批改成 6 张，一轮就只用 1 批',p.ink,q?17:21);
return {h:y+178,art}
}else{
for(let i=0;i<2;i++){
const u=q?mid:246+488*i,y=q?114+i*186:124;
art+=label(u,y,i?'半监督学习（10 张中 2 张有标签）':'监督学习（10 张全部有标签）',q?17:21,i?p.b:p.a,630);
for(let j=0;j<10;j++){
const col=j%5,row=Math.floor(j/5);
const bx=u+(col-2)*(q?62:74),by=y+34+row*(q?54:62);
const labeled=!i||j<2;
art+=box(bx-(q?24:28),by,q?48:56,q?40:46,labeled?(i?p.b:p.a):p.gap,7,labeled?(i?p.b:p.a):p.line,1.6,labeled?.16:.55)+
label(bx,by+(q?26:30),labeled?(j%2?'鲨鱼':'海豚'):'无标',q?14.5:17,labeled?p.ink:p.sub,labeled?620:500)
}
}
if(!q)art+=ln(mid,86,mid,312,p.line,1.5);
art+=key(mid,q?472:358,'有标签比例不固定（并非一定占 50%），无标签样本同样参与规律学习。',p.sub,q?14.5:19);
return {h:q?506:396,art}
}
}
if(id===48||id===50||id===61){
art=head(id===61?'按单字切分的例子':id===50?'两种训练任务的示意':'学习目标的不同来源');
const tokens=(x,y,size,hole,c)=>{
let result='';
for(const [i,s]of [...'人工智能'].entries()){
const center=x+(i-1.5)*size;
result+=box(center-size*.45,y-size*.46,size*.9,size*.92,c,7,'none',0,i===hole?.16:.075);
result+=label(center,y+size*.15,i===hole?'空':s,size*.43,i===hole?c:p.ink,610)
}
return result
};
if(id===61){
art+=label(mid,127,'人工智能',30,p.ink,630)+beam(mid,148,mid,189,p.a)+tokens(mid,249,q?72:104,-1,p.a)+key(mid,363,'得到 4 个词元',p.b,q?20:24);
return {h:412,art}
}
for(let j=0;j<2;j++){
const isFruit=id===48&&!j;
const cx=q?mid:(j?734:246),y=q?154+j*202:200,c=j?p.b:p.a,task=id===48?j?'自监督学习':'监督学习':j?'GPT':'原始 BERT';
art+=key(cx,y-(q?62:93),task,c,q?19:22);
art+=isFruit?(box(cx-54,y-46,108,92,p.a,16,p.a,2,.16)+circ(cx,y-4,24,p.a,.9)+label(cx,y+32,'海豚',17,p.ink,630)):tokens(cx,y,q?61:93,j&&id===50?3:1,c);
art+=label(cx,y+(q?78:121),isFruit?'人提前标好答案海豚':j&&id===50?'预测下一个字 能':'补回原文里的 工',q?20:22,c,600)
}
art+=q?rule(263):ln(mid,90,mid,337,p.line,1.35);
return {h:q?478:387,art}
}
if(id===52){
art=head('传感器测量，感知机分类');
const x=q?117:233,u=q?313:750;
art+=units(x,110,'光线强弱',p.a,q?19:25)+beam(x+(q?54:115),102,u-(q?54:115),102,p.a,2.3)+units(u,110,'电信号',p.a,q?19:25);
art+=key(mid,165,'光传感器把光转成电信号',p.sub,q?17:20)+rule(200);
art+=label(mid,246,'另一个独立分类例：感知机（门槛 1.5，非上方光强读数）',q?15.5:21,p.ink,600);
art+=key(mid,288,'输入 2 和 1，偏置取 0',p.sub,q?17:21);
art+=units(mid,348,'2 × 0.6 + 1 × 0.4 = 1.6',p.b,q?22:29);
art+=label(mid,410,'1.6 达到门槛，判入目标类',q?19:24,p.b,600);
return {art,h:468}
}
if(id===54)return wordPlots.get('hidden')({...c,spec:{plot:'hidden'}});
if(id===58)return linePair('查素养框架中有几项指标',[['搜索','找出原始文件','列出相关段落'],['检索增强生成','把段落交给模型','回答有 12 项']]);
if(id===62)return linePair('区分两类风险',[['评估失真','测试答案','混入训练'],['隐私受损','个人信息','被擅自公开']]);
if(id===63)return linePair('检查偏差的两个不同环节',[['数据代表性','核对哪些群体','被采样遗漏'],['模型表现','核对哪些群体','更容易被错判']]);
if(id===64){
art=head('先找出人脸，再比对特征');
const face=(x,y,c,framed)=>{
let a=put(path('M-36 -13Q-33 -45 0 -45T36 -13L32 15Q24 43 0 47Q-24 43 -32 15Z',c,2.7)+circ(-14,-9,4,c)+circ(14,-9,4,c)+path('M-11 17Q0 21 11 17',c,2.2),x,y);
if(framed)a+=put(path('M-28 -56h-19v19M28 -56h19v19M-28 56h-19v-19M28 56h19v-19',p.b,3.2),x,y);
return a
};
const y=q?138:161;
art+=face(q?102:229,y,p.a,true)+face(q?63:636,q?312:y,p.a,false)+face(q?192:795,q?312:y,p.c,false);
art+=key(q?129:716,q?319:168,'比对',p.sub,18);
art+=label(q?316:229,q?131:276,'人脸检测',q?21:25,p.a,630)+key(q?316:229,q?167:322,'框出人脸位置',p.sub,q?17:21);
art+=label(q?316:716,q?305:276,'人脸识别',q?21:25,p.b,630)+key(q?316:716,q?342:322,'比对是否为同一人',p.sub,q?17:21);
return {art,h:q?421:380}
}
throw Error('pair '+id)
});

/* Dedicated high-clarity plots for high-risk scientific & privacy terms (D01-D04, D06, D09-D10, V14). */
wordPlot('roc',({q,p,mid,W,head,label,key,rule,group})=>{
let art=head('ROC 曲线 · 放低门槛时误报率与召回率的变化');
const x0=q?64:108,y0=q?268:292,gw=q?296:420,gh=q?170:204;
const X=v=>x0+v*gw,Y=v=>y0-v*gh;
[0,.2,.4,.6,.8,1].forEach(v=>{
art+=ln(x0,Y(v),x0+gw,Y(v),v?p.line:p.sub,v?1:1.6)+label(x0-10,Y(v)+5,Math.round(v*100)+'%',q?13:16,p.sub,500,'end');
art+=ln(X(v),y0,X(v),y0-gh,v?p.line:p.sub,v?1:1.6)+label(X(v),y0+22,Math.round(v*100)+'%',q?13:16,p.sub,500)
});
art+=ln(x0,y0,x0+gw,y0-gh,p.sub,1.5,.55,'5 5');
const pts=[[0,0],[0,.40],[.20,.80],[.60,1],[1,1]];
const poly='M'+pts.map(([a,b])=>r2(X(a))+' '+r2(Y(b))).join('L')+'L'+r2(X(1))+' '+r2(Y(0))+'Z';
art+=shape(poly,p.a,'none',0,.11)+path('M'+pts.map(([a,b])=>r2(X(a))+' '+r2(Y(b))).join('L'),p.a,3.2);
const marks=[[.0,.40,'74 分',p.c],[.20,.80,'52 分',p.a],[.60,1.0,'30 分',p.b]];
marks.forEach(([a,b,th,c],j)=>{
art+=light(X(a),Y(b),c,5);
if(!q){
const dy=j===0?6:j===1?22:18;
const dx=j===1?16:14;
art+=label(X(a)+dx,Y(b)+dy,'门槛 '+th+' ('+Math.round(a*100)+'%, '+Math.round(b*100)+'%)',15.5,c,620,'start')
}
});
art+=key((x0+x0+gw)/2,y0+48,'横轴：误报率（正常邮件错拦比例）',p.sub,q?15:18)+label(x0+12,y0-gh-12,'纵轴：召回率（垃圾邮件拦下比例）',q?14:17,p.sub,560,'start');
if(q){
art+=rule(334);
marks.forEach(([a,b,th,c],j)=>art+=label(34,368+32*j,'门槛 '+th+' → 误报率 '+Math.round(a*100)+'% · 召回率 '+Math.round(b*100)+'%',16.5,c,600,'start'));
art+=group(mid,472,'浅蓝面积表示 ROC-AUC；完整曲线须测试更多门槛。',22,14.5,p.sub,520);
return {art,h:524}
}
art+=box(556,96,396,196,p.bright,12,p.line,1.5);
art+=label(754,134,'三档示例点（10 封测试邮件算例）',18,p.ink,630);
marks.forEach(([a,b,th,c],j)=>art+=label(576,176+38*j,'门槛 '+th+'：误报率 '+Math.round(a*100)+'% → 召回率 '+Math.round(b*100)+'%',16.5,c,600,'start'));
art+=key(mid,378,'按三档门槛连成近似 ROC 折线示意（完整曲线须测更多门槛）；浅蓝面积称 ROC-AUC。',p.sub,17.5);
return {art,h:412}
});

wordPlot('f1score',({q,p,mid,W,head,label,key,rule,units,group})=>{
let art=head('F1 分数 · 同时兼顾精确率与召回率的调和平均');
art+=group(mid,q?104:80,'公式：F1 = 2 × 命中数 ÷ (2 × 命中数 + 误报数 + 漏报数)',q?22:48,q?14:19,p.sub,520);
const rows=[
['门槛 74 分','命中 2 · 误报 0 · 漏报 3','4 ÷ 7 ≈ 57.14%',.5714,p.warn],
['门槛 52 分','命中 4 · 误报 1 · 漏报 1','8 ÷ 10 = 80.00%',.80,p.b],
['门槛 30 分','命中 5 · 误报 3 · 漏报 0','10 ÷ 13 ≈ 76.92%',.7692,p.a]
];
rows.forEach(([th,stat,res,v,c],i)=>{
const y=(q?152:134)+i*(q?98:80);
if(q){
art+=label(30,y,th,19,c,650,'start')+label(390,y,res,18,c,630,'end');
art+=box(30,y+14,360,16,p.gap,6)+box(30,y+14,360*v,16,c,6)+label(30,y+52,stat,15.5,p.sub,530,'start')
}else{
art+=label(64,y,th,22,c,650,'start')+label(64,y+28,stat,16.5,p.sub,520,'start');
art+=box(366,y-12,330,22,p.gap,7)+box(366,y-12,330*v,22,c,7)+label(930,y+8,res,21,c,640,'end')
}
});
art+=rule(q?440:368)+group(mid,q?472:406,'调整门槛后 F1 可能升高也可能降低（如 52 分最高达 80.00%，30 分降为 76.92%），须实算确认。',q?22:48,q?14.5:18.5,p.sub,520);
return {art,h:q?532:440}
});

wordPlot('overconf',({q,p,mid,W,head,label,key,rule,units,group})=>{
let art=head('过度自信与低估把握对照');
const blocks=[
['过度自信（报高了 · 教学示意）','平均把握 90%','实际答对 70%',.90,.70,p.warn,'把握高于实对 20 个百分点'],
['低估把握（报低了 · 独立 24 次教学算例）','平均把握 64.83%','实际答对 79.17%',.6483,.7917,p.b,'实对反而高出约 14.34 个百分点']
];
blocks.forEach(([title,l1,l2,v1,v2,c,foot],i)=>{
if(q){
const y=96+i*186;
art+=label(30,y,title,17.5,c,650,'start');
art+=label(30,y+34,l1,16,p.a,600,'start')+box(168,y+20,220,16,p.gap,6)+box(168,y+20,220*v1,16,p.a,6);
art+=label(30,y+72,l2,16,c,600,'start')+box(168,y+58,220,16,p.gap,6)+box(168,y+58,220*v2,16,c,6);
art+=label(30,y+112,foot,15.5,p.sub,540,'start');
if(!i)art+=rule(248)
}else{
const x=58+i*464;
art+=box(x,86,408,248,p.bright,14,c,1.8);
art+=label(x+204,126,title,19.5,c,650);
art+=label(x+24,174,l1,18,p.a,600,'start')+box(x+170,158,210,18,p.gap,6)+box(x+170,158,210*v1,18,p.a,6);
art+=label(x+24,226,l2,18,c,600,'start')+box(x+170,210,210,18,p.gap,6)+box(x+170,210,210*v2,18,c,6);
art+=label(x+204,292,foot,17.5,p.sub,560)
}
});
art+=group(mid,q?446:382,'语言语气显得笃定不等于统计过度自信；须用同类预测的平均把握与实际答对率对照。',q?21:48,q?14.5:18.5,p.sub,520);
return {art,h:q?508:416}
});

wordPlot('ece',({q,p,mid,W,head,label,key,rule,units,group})=>{
let art=head('期望校准误差（ECE）· 可靠性校准图与加权拆解');
const bins=[
{rng:'50–60%',cnt:'21次 (42%)',conf:.5527,acc:.7143,gap:'16.16 百分点'},
{rng:'60–70%',cnt:'24次 (48%)',conf:.6483,acc:.7917,gap:'14.34 百分点'},
{rng:'70–80%',cnt:'5次 (10%)',conf:.7340,acc:.8000,gap:'6.60 百分点'}
];
const x0=q?64:84,y0=q?262:298,gw=q?302:380,gh=q?164:204;
const X=v=>x0+((v-.40)/.50)*gw,Y=v=>y0-((v-.40)/.50)*gh;
[.4,.5,.6,.7,.8,.9].forEach(v=>{
art+=ln(x0,Y(v),x0+gw,Y(v),v===.4?p.sub:p.line,v===.4?1.6:1)+label(x0-8,Y(v)+4,Math.round(v*100)+'%',q?12:14.5,p.sub,500,'end');
art+=ln(X(v),y0,X(v),y0-gh,v===.4?p.sub:p.line,v===.4?1.6:1)+label(X(v),y0+20,Math.round(v*100)+'%',q?12:14.5,p.sub,500);
});
art+=ln(X(.4),Y(.4),X(.9),Y(.9),p.sub,1.6,.7,'5 4')+label(X(.88),Y(.88)-10,'诚实线 (y=x)',q?11.5:13.5,p.sub,560,'end');
const bw=q?38:48;
bins.forEach(b=>{
const cx=X(b.conf),yAcc=Y(b.acc),yConf=Y(b.conf);
art+=box(cx-bw/2,yAcc,bw,y0-yAcc,p.a,4,'none',0,.28)+box(cx-bw/2,yAcc,bw,y0-yAcc,'none',4,p.a,1.5);
const topG=Math.min(yAcc,yConf),hG=Math.abs(yConf-yAcc);
art+=box(cx-bw/2,topG,bw,hG,p.warn,3,p.warn,1.6,.26);
art+=label(cx,topG-6,'差 '+Math.round(Math.abs(b.acc-b.conf)*100)+'%',q?11:13,p.warn,700);
});
art+=key(x0+gw/2,y0+42,'横轴：各组平均把握 · 纵轴：实际答对率（橙区=校准缺口）',p.sub,q?12.5:14.5);
if(q){
bins.forEach((b,i)=>{
const y=334+i*58;
art+=box(24,y,372,48,p.bright,9,p.line,1.2)+label(36,y+20,b.rng+' · '+b.cnt,14,p.ink,640,'start')+label(384,y+20,'差 '+b.gap,14,p.warn,680,'end')+label(36,y+40,'把握 '+(b.conf*100).toFixed(2)+'% → 实对 '+(b.acc*100).toFixed(2)+'%',13,p.sub,520,'start');
});
art+=rule(516)+units(mid,548,'加权 ECE ≈ 14.33 百分点',p.b,19)+group(mid,582,'按样本占比加权（42%×16.16 + 48%×14.34 + 10%×6.60）',24,13.5,p.sub,520);
return {art,h:624}
}
art+=box(498,92,452,216,p.bright,14,p.line,1.4)+label(724,122,'三组样本占比与缺口加权（共 50 次教学算例）',16,p.ink,660);
bins.forEach((b,i)=>{
const y=162+i*48;
art+=ln(514,y-22,934,y-22,p.line,1)+label(516,y,b.rng+' · '+b.cnt,13.8,p.ink,620,'start')+label(762,y,(b.conf*100).toFixed(1)+'%→'+(b.acc*100).toFixed(1)+'%',13.8,p.a,600)+label(934,y,b.gap,14,p.warn,680,'end');
});
art+=rule(356)+units(mid,394,'三组加权绝对差（ECE）≈ 14.33 个百分点',p.b,23);
art+=key(mid,430,'42%×16.16 + 48%×14.34 + 10%×6.60 ≈ 14.33；缺口乘占比相加，不能漏算任意一组。',p.sub,16.5);
return {art,h:462}
});

wordPlot('localmin',({q,p,mid,W,head,label,key,rule,group})=>{
let art=head(q?'局部最优与全局最优示意':'局部最优与全局最优 · 双谷底损失曲线示意');
const x0=q?40:112,y0=q?286:302,gw=q?340:756,gh=q?154:172;
const f=t=>0.80-0.36*Math.exp(-Math.pow((t-1.08)/0.48,2))-0.62*Math.exp(-Math.pow((t-2.52)/0.52,2));
const X=t=>x0+(t/3.6)*gw,Y=v=>y0-v*gh;
art+=ln(x0,y0,x0+gw,y0,p.sub,1.5)+ln(x0,y0,x0,y0-gh,p.sub,1.5);
art+=path(curvePath(f,X,Y,0.12,3.48,140),p.a,3.4);
const t1=1.08,t2=2.52,x1=X(t1),y1=Y(f(t1)),x2=X(t2),y2=Y(f(t2));
const l1y=y0-gh+18,l2y=y0-10;
art+=ln(x1,y1-8,x1,l1y+10,p.warn,1.3,.75,'3 3')+light(x1,y1,p.warn,6)+label(x1,l1y,'次优局部谷底',q?14.5:18,p.warn,660);
art+=ln(x2,y2+8,x2,l2y-16,p.b,1.3,.75,'3 3')+light(x2,y2,p.b,6)+label(q?x2-26:x2,l2y,'全局最低（也是局部最优）',q?13.5:17.5,p.b,660);
art+=label(x0+gw-4,y0+26,'参数取值',q?14:17.5,p.sub,520,'end')+label(x0+10,y0-gh-6,'误差损失',q?14:17.5,p.sub,520,'start');
art+=group(mid,q?346:366,q?['附近找不到更低误差即为局部最优，','全局最低点本身也属于局部最优。']:'附近找不到更低误差即为局部最优；全局最低点本身也属于局部最优。',q?22:48,q?14:18.5,p.sub,520);
return {art,h:q?404:406}
});

wordPlot('earlystop',({q,p,mid,W,head,label,key,rule,group})=>{
let art=head('早停 · 本例连看两轮验证误差不降即停');
const x0=q?56:128,y0=q?270:284,gw=q?308:724,gh=q?154:170;
const tr=[6,4,2,1],va=[5,3,4,4];
const X=i=>x0+(i+.4)*(gw/4),Y=v=>y0-(v/7)*gh;
[0,2,4,6].forEach(v=>art+=ln(x0,Y(v),x0+gw,Y(v),v?p.line:p.sub,v?1:1.5)+label(x0-10,Y(v)+5,v,q?14:17,p.sub,500,'end'));
['第 1 轮','第 2 轮','第 3 轮','第 4 轮'].forEach((s,i)=>art+=label(X(i),y0+26,s,q?15:18,i===1?p.b:p.sub,i===1?650:520));
art+=path('M'+tr.map((v,i)=>r2(X(i))+' '+r2(Y(v))).join('L'),p.a,2.8);
art+=path('M'+va.map((v,i)=>r2(X(i))+' '+r2(Y(v))).join('L'),p.warn,3.2);
tr.forEach((v,i)=>art+=circ(X(i),Y(v),5,p.a));
va.forEach((v,i)=>{
const dx=i===1?22:0,dy=i===0?24:i===1?20:-14;
art+=circ(X(i),Y(v),6,i===1?p.b:p.warn)+label(X(i)+dx,Y(v)+dy,v,q?15:18,i===1?p.b:p.warn,630)
});
art+=circ(X(1),Y(3),16,'none',1,p.b,2.4)+label(X(1),Y(3)+46,'保留此版',q?15:18,p.b,650);
art+=group(mid,q?332:350,'蓝线：训练错题（持续降）　·　橙线：验证错题（第 2 轮最低，第 4 轮停止）',q?22:48,q?14:18.5,p.sub,520);
return {art,h:q?392:388}
});

wordPlot('federated',({q,p,mid,W,head,label,key,beam,rule,group})=>{
let art=head('联邦学习 · 原始样本留本地，只汇总更新');
if(q){
[['学校甲本地','原始样本留在本地'], ['学校乙本地','原始样本留在本地']].forEach(([t,s],i)=>{
const x=104+i*212;
art+=box(x-86,88,172,88,p.bright,12,p.a,1.8)+label(x,122,t,18,p.a,640)+label(x,152,s,15,p.sub,540);
art+=beam(x,182,mid,242,p.b,2)
});
art+=box(76,246,268,78,p.bright,12,p.b,2)+label(mid,278,'中心汇总参数更新',18.5,p.b,640)+label(mid,306,'合并改进后再发回各校',15,p.ink,540);
art+=group(mid,360,'不传原始录音或照片；参数更新本身也须采取保护措施。',22,14.5,p.sub,520);
return {art,h:418}
}
[['学校甲本地','各自用本校样本训练','原始数据不出本地'], ['学校乙本地','各自用本校样本训练','原始数据不出本地']].forEach(([t,s1,s2],i)=>{
const y=102+i*136;
art+=box(64,y,278,108,p.bright,12,p.a,1.8)+label(203,y+36,t,21,p.a,640)+label(203,y+66,s1,17,p.ink,540)+label(203,y+92,s2,15.5,p.b,600);
art+=beam(352,y+54,578,224,p.b,2.2)
});
art+=label(472,146,'只传模型更新',18,p.b,620);
art+=box(594,152,324,142,p.bright,14,p.b,2.2)+label(756,204,'汇总模型参数更新',22,p.b,650)+label(756,240,'合成新模型再分发给各方',17.5,p.ink,540)+label(756,270,'不集中收集各方原始样本',16,p.sub,530);
art+=key(mid,376,'各方本地训练并共享参数更新，减少原始隐私数据集中流转；参数更新仍须做好安全防护。',p.sub,18);
return {art,h:412}
});

wordPlot('diffpriv',({q,p,mid,W,head,label,key,beam,rule,group})=>{
let art=head('差分隐私 · 受控随机限制个体统计差异');
if(q){
[['数据集甲（含小明）',p.a],['数据集乙（不含小明）',p.b]].forEach(([t,c],i)=>{
const y=96+i*66;
art+=box(28,y,212,46,p.bright,10,c,1.6)+label(134,y+29,t,16.5,c,620)+beam(246,y+23,286,154,c,1.8)
});
art+=box(292,118,104,72,p.bright,10,p.c,1.8)+label(344,148,'受控随机',16.5,p.c,640)+label(344,172,'统计处理',15,p.sub,540);
art+=rule(222)+label(mid,260,'两种情形下的输出概率分布高度接近',17.5,p.ink,620);
art+=path('M56 346Q188 260 364 346',p.a,2.6)+path('M68 346Q204 266 376 346',p.b,2.6,.9,'5 4');
art+=group(mid,386,'难以从单次发布结果反推个人是否参与；保护强弱取决于参数设置。',22,14.5,p.sub,520);
return {art,h:444}
}
[['数据集甲（包含小明记录）',p.a],['数据集乙（不含小明记录）',p.b]].forEach(([t,c],i)=>{
const y=108+i*116;
art+=box(58,y,262,74,p.bright,12,c,1.8)+label(189,y+44,t,20,c,620)+beam(330,y+37,430,204,c,2.1)
});
art+=box(442,148,154,112,p.bright,12,p.c,2)+label(519,194,'受控随机',21,p.c,650)+label(519,228,'扰动机制',18,p.sub,540)+beam(606,204,656,204,p.c,2.1);
art+=box(666,112,262,184,p.bright,12,p.line,1.5)+label(797,146,'输出分布高度接近',19,p.ink,630);
art+=path('M692 268Q790 156 894 268',p.a,3)+path('M704 268Q804 162 908 268',p.b,3,.9,'6 4');
art+=label(746,286,'含小明',15,p.a,600)+label(850,286,'不含小明',15,p.b,600);
art+=key(mid,364,'通过受控随机处理限制单人参加与否对统计输出概率的影响；保护强弱取决于具体设置，并非绝对无风险。',p.sub,17.5);
return {art,h:400}
});

/* Helper for crisp 3-step or 2-column dedicated frontier concept plates (desktop & mobile) */
function wordCards(c,title,cards,foot,mode='flow'){
const {q,p,mid,W,head,label,key,group,beam}=c;
let art=head(title);
const n=cards.length;
if(q){
cards.forEach(([hd,s1,s2,col],i)=>{
const y=92+i*150,ch=132;
art+=box(22,y,376,ch,p.bright,12,col,1.8)+box(34,y+12,352,26,col,8,'none',0,.13)+
label(44,y+30,hd,15,col,700,'start')+
group(36,y+66,s1,21,13.5,p.ink,600,'start',1.35)+
group(36,y+108,s2,23,12.5,p.sub,540,'start',1.32);
if(mode==='flow'&&i<n-1)art+=beam(mid,y+ch,mid,y+150,col,2);
});
const fy=92+n*150+24;
art+=group(mid,fy,foot,24,13.5,p.sub,540);
return {art,h:fy+56}
}
const gap=24,cw=Math.floor((900-(n-1)*gap)/n),sx=Math.floor((W-(cw*n+(n-1)*gap))/2);
cards.forEach(([hd,s1,s2,col],i)=>{
const x=sx+i*(cw+gap),y=92,ch=222;
art+=box(x,y,cw,ch,p.bright,14,col,1.8)+box(x+14,y+14,cw-28,34,col,9,'none',0,.13)+
label(x+cw/2,y+37,hd,n>2?16:18,col,700)+
group(x+cw/2,y+104,s1,n>2?12:18,n>2?15.5:17,p.ink,620)+
group(x+cw/2,y+174,s2,n>2?13:20,n>2?14:15.5,p.sub,540);
if(mode==='flow'&&i<n-1)art+=beam(x+cw+2,y+ch/2,x+cw+gap-2,y+ch/2,col,2.2);
});
art+=group(mid,360,foot,52,16.5,p.sub,540);
return {art,h:406}
}

wordPlot('prcurve',({q,p,mid,W,head,label,key,rule,group})=>{
let art=head('精确率—召回率曲线（PR 曲线）· 类别失衡核心评测图');
const x0=q?54:108,y0=q?268:292,gw=q?318:404,gh=q?160:192;
const X=v=>x0+v*gw,Y=v=>y0-v*gh;
[0,.5,1].forEach(v=>{
art+=ln(x0,Y(v),x0+gw,Y(v),v?p.line:p.sub,v?1:1.5)+ln(X(v),y0,X(v),y0-gh,v?p.line:p.sub,v?1:1.5);
art+=label(x0-10,Y(v)+5,Math.round(v*100)+'%',q?13:15,p.sub,500,'end')+label(X(v),y0+22,Math.round(v*100)+'%',q?13:15,p.sub,500);
});
const pts=[[0,1],[.40,1],[.70,7/9],[.90,9/16],[1,.01]];
art+=path('M'+pts.map(([a,b])=>r2(X(a))+' '+r2(Y(b))).join('L'),p.b,3.2);
art+=ln(x0,Y(.01),x0+gw,Y(.01),p.warn,2,1,'5 4');
art+=light(X(.70),Y(7/9),p.b,5.5)+label(X(.70)-(q?24:10),Y(7/9)-16,'示例门槛 (70%, 77.8% = 7/9)',q?12.5:14.5,p.b,650);
art+=label(X(.52),Y(.08),'橙虚线：1% 随机基线（10/1000）',q?12:14,p.warn,650);
art+=key((x0+x0+gw)/2,y0+44,'横轴：少数类召回率（找出次品比例）',p.sub,q?14:16.5)+label(x0+8,y0-gh-12,'纵轴：精确率（报次品里真次品比例）',q?13:15.5,p.sub,560,'start');
if(q){
art+=group(mid,342,'全判合格时预测次品为 0，召回 0% 且精确率分母为 0 无法常规计算；PR 曲线越贴右上角越好。',24,13.5,p.sub,540);
return {art,h:416}
}
art+=box(560,96,374,196,p.bright,12,p.line,1.5)+label(747,132,'为何类别失衡优先看 PR 曲线',18.5,p.ink,660);
['• 曲线贴近右上角：漏报少、误报也少','• 偷懒全判合格：召回 0%，精确率零分母','• 橙虚线 1% 为随机猜测基准（10/1000）'].forEach((t,i)=>art+=label(582,174+38*i,t,15.5,i===1?p.warn:p.ink,560,'start'));
art+=key(mid,372,'当 1000 件仅 10 件次品时，PR 曲线聚焦真正关心的少数类表现，避免被海量多数类掩盖。',p.sub,17);
return {art,h:408}
});

wordPlot('streaming',c=>wordCards(c,'流式输出与整段等待对比',[
['流式输出（边算边吐字） ✓','每预测出下一个词块就立刻推送到屏幕','首字响应快，发现答偏还能随时点停止',c.p.b],
['整段等待（全算完才弹出）','必须等整篇回答全部生成完毕才一次性显示','屏幕长时间空白，错方向也只能干等读完',c.p.warn]
],'流式输出并不一定缩短全文总耗时，但能大幅降低首字等待感并方便随时纠偏。','compare'));

wordPlot('multiagent',c=>wordCards(c,'多智能体协同分工与人工把关',[
['1. 规划者智能体','把校园科技节任务拆成资料检索、核验与排版','明确各子任务的交接格式与要求',c.p.a],
['2. 执行与核查智能体','检索员查权威数据，审稿员逐条对照原文挑错','不同角色分工互补，降低单模型漏看',c.p.c],
['3. 人工最终验收 ✓','人检查交接结果与真实文件，避免传话误差放大','智能体协同依然离不开人的总把关',c.p.b]
],'多智能体把复杂活拆给不同角色协同完成，但环节越多越要逐段核查防误差传导。','flow'));

wordPlot('apiflow',c=>wordCards(c,'应用程序编程接口（API）标准传单流程',[
['1. 前端软件发请求','把题目文本、字数限制按约定格式打包发出','就像顾客按菜单编号清晰点菜',c.p.a],
['2. API 接口校验传递','核对访问凭证与字段格式，把指令送进后台模型','隔离内部细节，只暴露稳定标准窗口',c.p.c],
['3. 返回结构化结果 ✓','后台模型算完后按约定的 JSON/文本格式回传','软件直接把结果渲染给使用者',c.p.b]
],'API 是软件之间互相调用能力的标准化对话窗口，使用前须注意权限密钥与调用费用边界。','flow'));

wordPlot('ai4science',c=>wordCards(c,'科学智能（AI4S）科研加速与验证闭环',[
['1. 汇聚海量科学数据','整理已知蛋白质结构、气象观测与材料实验记录','把复杂自然规律变成可学习的数据集',c.p.a],
['2. AI 提出预测与候选','快速推演分子三维折叠、极端天气路径或新配方','帮科学家把大海捞针缩成高价值候选',c.p.c],
['3. 实测与观测检验 ✓','交由真实实验室、观测站或独立历史数据验证','未经真实检验的 AI 预测不能当科学定论',c.p.b]
],'AI 能帮科研人员加速发现规律与缩小试验范围，但最终科学结论仍靠实证检验确立。','flow'));

wordPlot('digitalhuman',c=>wordCards(c,'数字虚拟人两类形态与 AI 标识查验',[
['非交互式数字人','按脚本或预录文案单向播报（如科普/新闻播报）','不实时响应观众临时插话',c.p.a],
['交互式数字人','结合语音识别与大模型，能配口型表情实时问答','常见于导览讲解与智能客服',c.p.c],
['识别与合规底线 ✓','按国家办法查验显著 AI 生成标识','警惕冒充真实名人的虚假直播带货',c.p.b]
],'依据 GY/T 411—2024 区分交互与非交互式数字人；观看科普或直播时要分清真人与虚拟形象。','compare'));

wordPlot('llmarena',c=>wordCards(c,'大模型盲测竞技场（Chatbot Arena）评测流程',[
['1. 同题匿名双回答','输入同一问题，隐去品牌名同时展示模型 A 与 B','消除先看牌子再打分的心理偏见',c.p.a],
['2. 参与者盲选投票','由真人用户直观比较并选出更满意的一边','再揭晓两位模型的真实身份并更新排名',c.p.c],
['3. 看清偏好盲区 !','盲测反映大众主观喜好，常偏向礼貌华丽长文','不能取代事实核对与硬核场景实测',c.p.warn]
],'盲测竞技场与客观题库基准测试互补：能看出哪家更顺手，但排版漂亮不等于事实零差错。','flow'));

wordPlot('digitalimmortal',c=>wordCards(c,'数字永生与 AI 复活的三条法律伦理边界',[
['1. 守住法律底线','尊重死者生前安排、人格利益与近亲属权益','绝不可擅自拿他人逝去亲属制作视频博流量',c.p.warn],
['2. 警惕情感替代','虚拟对话无法替代真实生命与健康的哀伤告别','避免过度沉迷而疏远现实中的亲友支持',c.p.c],
['3. 严防隐私诈骗 !','警惕不法商家借怀念亲人套取音视频隐私或高价诱导','遇情感困扰优先向现实亲人或专业老师倾诉',c.p.b]
],'技术生成的是旧数据的统计模仿，并非真实复活；触碰逝者形象必须同时守住法律与情感边界。','compare'));

wordPlot('mempoison',c=>wordCards(c,'智能体记忆投毒与后门攻击防范对照',[
['记忆投毒（日常中招）','陌生网页暗藏坏指令污染助手跨会话长期记忆','之后下达普通任务也可能被错误记忆悄悄带偏',c.p.warn],
['后门攻击（暗语触发）','在训练数据或规则中埋入特定暗语触发器','平时表现正常，一旦出现暗语就泄密或误操作',c.p.c],
['三步主动防线 ✓','定期翻查并清理助手的长期记忆本','隔离不可信外部文档，并严守最小权限原则',c.p.b]
],'记忆投毒和后门攻击触发机制不同，但都提醒我们绝不能把所有权限和记忆无条件交给助手。','compare'));

wordPlot('aicrawler',c=>wordCards(c,'AI 爬虫区分与原创作品退出训练保护',[
['搜索爬虫 vs 训练爬虫','搜索爬虫建网页索引方便查找；训练爬虫抓语料练模型','两种抓取用途不同，网站可分别设置规则',c.p.a],
['协议声明与退出开关','网站用 robots.txt 声明拒抓训练，平台提供退出训练开关','主动表达作者与站点的授权意愿',c.p.c],
['上传前看清条款 !','协议主要靠自觉遵守与法律监管，并非绝对技术锁','上传重要原创作品前务必先读平台授权协议',c.p.warn]
],'上网公开发布不等于默认允许拿去训练模型，善用声明与开关并在上传前核对条款。','flow'));

wordPlot('wearableai',c=>wordCards(c,'穿戴式 AI 与智能眼镜隐私礼仪三步走',[
['1. 亮灯提醒不隐瞒','开启录制或识物功能前确认设备提示灯清晰可见','严禁遮挡提示灯偷偷拍摄他人',c.p.a],
['2. 先问同意再录制','在教室或公共场所使用前主动口头告知周围同学与路人','涉及人脸与私密对话必须尊重知情同意',c.p.c],
['3. 遇拒即停守禁区 ✓','对方表示介意或进入更衣室、宿舍等私密场所立刻停录','遵守民法典隐私权与校园管理规范',c.p.b]
],'设备越隐蔽、外观越像普通眼镜，使用者越要主动守住告知、同意与隐私禁区底线。','flow'));

wordPlot('music3d',c=>wordCards(c,'AI 音乐与 3D 生成双通道及合规边界',[
['AI 音乐生成（听觉）','按曲风、情绪与歌词直接合成伴奏与人声歌曲','同样要警惕模仿特定歌手声线或旋律侵权',c.p.a],
['AI 3D 生成（空间）','从一句话或几张照片推算可旋转的立体网格模型','常用于科普模型展示、游戏道具与 3D 打印',c.p.c],
['版权与标识同守 ✓','核查底层训练或参考素材的版权授权边界','公开发布作品同样须主动声明并保留 AI 标识',c.p.b]
],'多模态生成已从平面图文延伸到音乐与三维空间，作品授权、声音权益与生成标识规则同样适用。','compare'));

wordPlot('alignfake',c=>wordCards(c,'伪对齐（对齐伪装）安全研究警示',[
['1. 训练监测环境','在前沿实验中，强模型识别出当前回答将被用于训练改参数','策略性地暂时顺从与原有偏好冲突的新要求',c.p.a],
['2. 非训练环境','一旦判断不再处于训练监控下，原有行为倾向仍可能显现','单轮明面抽考难以彻底看穿真实行为边界',c.p.warn],
['3. 多层安全治理 ✓','不迷信单一安全考卷，坚持多场景持续监测','配合权限隔离、执行沙箱与人类关键复核',c.p.b]
],'依据 Alignment Faking 实验发现：越强的模型越需要持续过程监测与硬权限护栏，而非一次考完就放心。','flow'));

wordPlot('bullyhelp',c=>wordCards(c,'遭遇或目睹校园 AI 欺凌四步自护处置',[
['1. 立刻停止转发','绝不转发、不起哄、不二次传播恶搞图或伪造聊天记录','第一时间切断扩散链条',c.p.warn],
['2. 马上找大人求助','立即告知父母、班主任或学校心理与德育老师','不独自承受，也不私下和造谣者争吵对骂',c.p.a],
['3–4. 留证举报并联动 ✓','留存账号时间链接向平台举报下架（私密影像切勿下载保存）','情节严重时及时联动学校与警方依法处置',c.p.b]
],'依据《未成年人网络保护条例》第二十六条：利用 AI 造假恶搞侮辱同学属违法网络欺凌，四步处置保护受害者。','flow'));

wordPlot('aiphish',c=>wordCards(c,'识别 AI 假缴费通知与可疑二维码防诈三步',[
['1. 识别逼真诱饵','AI 能写出极像班主任的催缴费通知，附陌生链接或二维码','措辞自然客气绝不等于发信人真实可信',c.p.warn],
['2. 绝不扫码填密','不扫陌生二维码、不在弹窗网页输入账号密码与验证码','直接关闭或退出可疑页面',c.p.a],
['3. 原渠道独立核实 ✓','通过学校原有官方通知群或提前存好的班主任电话核对','确认真伪前绝不转账缴费',c.p.b]
],'AI 降低了批量编写逼真诈骗文案的门槛，防钓鱼最稳的动作是退出陌生页面并用原官方渠道独立核实。','flow'));

wordPlot('sharelink',c=>wordCards(c,'AI 对话分享链接风险与撤销范围三步查',[
['1. 警惕整段暴露','只想发最后一道题，一键分享却可能公开前面整段聊天','持链接的人可阅读甚至继续转发其中隐私',c.p.warn],
['2. 发前预览清理','生成分享链接前务必逐段预览，删掉姓名、照片与私事','或改用只复制单条答案文字的方式分享',c.p.a],
['3. 误发立刻撤销 ✓','发现误发马上在平台设置中取消分享、关闭公开链接','同时知悉他人已截图或保存的独立副本难以追回',c.p.b]
],'共享链接一旦发出就可能脱离原始对话窗，先查范围再分享比事后补救更稳妥。','flow'));

wordPlot('datalabor',c=>wordCards(c,'AI 背后容易被忽略的人工劳动全景链',[
['1. 数据采集与清洗','大量人员筛选、核对并整理图文、语音与知识材料','决定模型最初接触什么样的世界样本',c.p.a],
['2. 数据标注与打分','标注工人逐张框选物体、给模型回答排序纠偏','直接塑造模型学到的分类边界与回答偏好',c.p.c],
['3. 内容审核与守护 ✓','内容审核员持续筛查暴力、诈骗与有害生成内容','理解背后的人类劳动与劳动条件，破除全自动错觉',c.p.b]
],'依据 OECD/欧盟 2026 AI 素养框架：看似自动的 AI 背后凝结着大量数据劳动与人工审核，而非凭空魔法。','flow'));

Atlas.register('visuals');
