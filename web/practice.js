/* Each reader control changes one variable. No external runtime or personal data. */
const experiments=new Map(),attempts=new Map();
function adjust(id,title,name,min,max,step,start,render,choices=null){
 experiments.set(id,{id,title,name,min,max,step,start,render,choices})
}
function practice(a){
 const spec=experiments.get(a.id);if(!spec)return '';
 const {title,name,min,max,step,start,choices,render}=spec;
 const v=attempts.get(a.id)??start,frame=render(v);
 const extra=a.id==='u9j-8'?ballotPanel():null;
 const variant=a.id==='u9j-8'?knnState.show:false;
 const slider=choices?'<div class="variantRow" role="group" aria-label="'+name+'">'+choices.map((s,i)=>btn('variant:'+i,esc(s),'variant','','aria-pressed="'+(v===i)+'"')).join('')+'</div>':'<input class="labInput" type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" style="--rate:'+((v-min)/(max-min)*100)+'%">';
 return '<details class="labFold"><summary>'+icon('sliders',19)+'<span>试一试</span><b>'+(a.id==='u9j-8'&&variant?'多看几个邻居，判断会变吗':title)+'</b>'+icon('down',16)+'</summary>'+(extra?.controls||'')+
  '<div class="workbench" data-task="'+a.id+'"'+(extra&&variant?' hidden':'')+'><svg class="labImage" viewBox="0 0 600 254" aria-hidden="true">'+frame.graph+'</svg>'+
  '<div class="labOptions"><div><label>'+name+'</label><output>'+frame.display+'</output>'+ib('resetLab','reset','恢复初始值','labReset',17)+'</div>'+slider+'<p class="experimentCaption" role="status">'+frame.answer+'</p></div></div>'+(extra?.panel||'')+'</details>'
}

function renderPracticeStandalone(a){
 const spec=a&&experiments.get(a.id);if(!spec)return '';
 const {title,name,min,max,step,start,choices,render}=spec;
 const v=attempts.get(a.id)??start,frame=render(v);
 const extra=a.id==='u9j-8'?ballotPanel():null;
 const variant=a.id==='u9j-8'?knnState.show:false;
 const slider=choices?'<div class="variantRow" role="group" aria-label="'+name+'">'+choices.map((s,i)=>btn('variant:'+i,esc(s),'variant','','aria-pressed="'+(v===i)+'"')).join('')+'</div>':'<input class="labInput" type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" style="--rate:'+((v-min)/(max-min)*100)+'%">';
 return '<div class="trialFig practiceStandalone" data-palette="v2"><div class="trialHead"><span class="trialBadge">主课互动实验</span><h3>'+esc(title)+'</h3><p class="trialLead">拖动滑块或切换方案，实时观察参数变化带来的结果差异。</p></div>'+(extra?.controls||'')+
  '<div class="workbench" data-task="'+a.id+'"'+(extra&&variant?' hidden':'')+'><svg class="labImage" viewBox="0 0 600 254" aria-hidden="true">'+frame.graph+'</svg>'+
  '<div class="labOptions"><div><label>'+name+'</label><output>'+frame.display+'</output>'+ib('resetLab','reset','恢复初始值','labReset',17)+'</div>'+slider+'<p class="experimentCaption" role="status">'+frame.answer+'</p></div></div>'+(extra?.panel||'')+'</div>'
}
function listPracticeLabs(){
 return Array.from(experiments.values()).map(spec=>({id:spec.id,title:spec.title,name:spec.name,hasChoices:!!spec.choices,article:U[spec.id]||null}))
}
function showTrial(root,v,button=false){
 const taskId=root?.dataset?.task||article.id;
 const e=experiments.get(taskId);if(!root||!e)return;
 const raw=Number.isFinite(v)?v:e.start;
 let z=clamp(raw,e.min,e.max);
 if(e.step>0){
   const steps=Math.round((z-e.min)/e.step);
   z=clamp(Number((e.min+steps*e.step).toFixed(6)),e.min,e.max);
 }
 if(e.choices)z=clamp(Math.round(z),0,e.choices.length-1);
 const frame=e.render(z);attempts.set(taskId,z);
 if(taskId==='u9h-13'&&typeof refreshBoundary==='function'&&article.id==='u9h-13')refreshBoundary(z);
 const out=root.querySelector('output'),graph=root.querySelector('.labImage'),text=root.querySelector('.experimentCaption');
 graph.innerHTML=frame.graph;out.textContent=frame.display;text.innerHTML=frame.answer;
 const s=root.querySelector('input');
 if(s){s.value=z;s.style.setProperty('--rate',(z-e.min)/(e.max-e.min)*100+'%')}
 root.querySelectorAll('.variant').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===z)));
 saveTrials();if(button)appear(graph)
}
function saveTrials(){
 clearTimeout(saveTrials.timer);
 saveTrials.timer=setTimeout(()=>remember('experiments',Object.fromEntries(attempts)),150)
}
function resetLab(b){
 const wb=b.closest('.workbench'),spec=experiments.get(wb?.dataset?.task||article.id);
 if(wb&&spec)showTrial(wb,spec.start,true);
 settleItem(b.querySelector('svg'))
}
function chooseVariant(b,v){if(b.getAttribute('aria-pressed')!=='true')showTrial(b.closest('.workbench'),v,true)}
function handleLab(el){showTrial(el.closest('.workbench'),+el.value)}
const lg=(x,y,s,c=C.ink,n=24,w=560,align='middle')=>tx(x,y,s,n,c,w,align);
const tactic=(display,graph,answer)=>({display,graph,answer});
function dualBar(a,b,max,ca=C.cyan,cb=C.purple){
 return [a,b].map(([label,value,text],j)=>{
   const y=64+j*102,c=j?cb:ca;
   return lg(43,y,label,C.sub,23,560,'start')+lg(555,y,text,c,26,635,'end')+meter(43,y+22,514,value/max,c,15)
 }).join('')
}
function numberRail(min,max,at,points,tags=[]){
 const x=v=>45+510*(v-min)/(max-min);
 let g=ln(45,137,555,137,C.grid,3);
 for(let j=min;j<=max;j++)g+=ln(x(j),137,x(j),149,C.sub,1.4)+lg(x(j),183,j,C.sub,22);
 g+=ln(x(at),50,x(at),136,C.cyan,1.7,.89,'4 5')+light(x(at),137,C.cyan,5)+lg(x(at),38,String(at),C.cyan,23,600);
 for(const [v,s,c] of tags)g+=ln(x(v),97,x(v),137,c,1.4)+circ(x(v),137,7,c)+'<text x="'+x(v)+'" y="89" font-size="22" fill="'+c+'" font-weight="600" text-anchor="middle" paint-order="stroke" stroke="'+C.stage+'" stroke-width="6" stroke-linejoin="round">'+s+'</text>';
 return g+lg(300,231,points,C.ink,24,600)
}
adjust('u3p-5','多看几类手绘自行车样本后，模型能认出异形新画吗','当前识别方案',0,2,1,0,v=>{
 const modes=[
  {tag:'写死规则',res:[true,false,false],msg:'只认「等大双圆加直三角」的写死规则，能认出规整车，遇到大小轮古董车和弯车架儿童画立刻判错。'},
  {tag:'仅看规整样本',res:[true,false,true],msg:'只喂规整自行车样本，虽能容忍轻度弯曲，但面对前后大小轮古董车仍因没见过而判错。'},
  {tag:'补入多样手绘',res:[true,true,true],msg:'喂入海量不同画法的手绘自行车后，模型归纳出弹性结构规律，三类自行车全部稳稳认准。'}
 ][v];
 const drawBike=(cx,cy,kind,ok)=>{
  const c=ok?C.green:C.red;
  let b=box(cx-76,cy-54,152,118,C.stage,12,c,1.8);
  if(kind===0)b+=circ(cx-34,cy+14,18,'none',1,C.ink,2.4)+circ(cx+34,cy+14,18,'none',1,C.ink,2.4)+'<path d="M'+(cx-34)+' '+(cy+14)+'L'+cx+' '+(cy-14)+'L'+(cx+34)+' '+(cy+14)+'Z M'+(cx+24)+' '+(cy-24)+'L'+(cx+38)+' '+(cy-24)+'" stroke="'+C.ink+'" stroke-width="2.2" fill="none"/>';
  if(kind===1)b+=circ(cx-30,cy+6,24,'none',1,C.ink,2.4)+circ(cx+38,cy+22,11,'none',1,C.ink,2.4)+'<path d="M'+(cx-30)+' '+(cy+6)+'Q'+cx+' '+(cy-20)+' '+(cx+38)+' '+(cy+22)+'" stroke="'+C.ink+'" stroke-width="2.2" fill="none"/>';
  if(kind===2)b+='<ellipse cx="'+(cx-32)+'" cy="'+(cy+14)+'" rx="19" ry="14" stroke="'+C.ink+'" stroke-width="2.2" fill="none"/><ellipse cx="'+(cx+32)+'" cy="'+(cy+14)+'" rx="17" ry="15" stroke="'+C.ink+'" stroke-width="2.2" fill="none"/><path d="M'+(cx-32)+' '+(cy+14)+'Q'+cx+' '+(cy-18)+' '+(cx+32)+' '+(cy+14)+'" stroke="'+C.ink+'" stroke-width="2.2" fill="none"/>';
  b+=lg(cx,cy-32,['规整双轮车','大小轮古董车','儿童歪车架新画'][kind],C.sub,15.5,600);
  b+=lg(cx,cy+52,ok?'认出自行车 ✓':'漏认或判错 ×',c,15.5,700);
  return b
 };
 const g=drawBike(108,118,0,modes.res[0])+drawBike(300,118,1,modes.res[1])+drawBike(492,118,2,modes.res[2])+lg(300,224,'三幅测试图命中 '+modes.res.filter(Boolean).length+' / 3（教学示意）',C.ink,20,640);
 return tactic(modes.tag,g,modes.msg)
},['写死规则','仅看规整样本','补入多样手绘']);
adjust('u3j-8','对照答案纠错几轮后，模型能改盯尾形认准鲨鱼吗','监督纠错轮数',0,2,1,0,v=>{
 const wBody=[85,45,15][v],wTail=[15,55,85][v],gap=[92,46,0][v],ok=v===2,mid=v===1;
 let g=lg(142,36,'线索比重分配（教学示意）',C.sub,19,620)+lg(454,36,'测试全新鲨鱼结果',C.sub,19,620)+ln(300,28,300,222,C.grid);
 g+=lg(38,80,'看身色（干扰项）',C.amber,17.5,600,'start')+lg(276,80,wBody+'%',C.amber,18,680,'end')+meter(38,92,238,wBody/100,C.amber,14);
 g+=lg(38,144,'看尾形（平尾/竖尾）',C.cyan,17.5,600,'start')+lg(276,144,wTail+'%',C.cyan,18,680,'end')+meter(38,156,238,wTail/100,C.cyan,14);
 g+=lg(38,204,'离标准答案差距',C.sub,16.5,560,'start')+lg(276,204,gap+'%',gap?C.red:C.green,18,680,'end');
 const bg=ok?'rgba(8,115,99,.12)':mid?'rgba(196,122,12,.14)':'rgba(182,41,54,.12)',bd=ok?C.green:mid?C.amber:C.red;
 g+=box(336,62,236,104,bg,14,bd,1.8);
 g+=lg(454,104,ok?'认出鲨鱼 ✓':mid?'把握不足 · 继续调权':'误猜海豚 ×',bd,mid?22:28,720)+lg(454,142,ok?'跳过灰蓝身色，直盯竖尾':mid?'尾形刚反超，身色干扰仍重':'错盯灰蓝身色，忽视竖尾',C.sub,15.5,560);
 g+=lg(454,204,v===0?'初始未纠错':v===1?'第 1 轮：向尾形倾斜调权（±40 百分点）':'第 2 轮：尾形主导差距归零',ok?C.green:C.amber,15.5,640);
 return tactic('第 '+v+' 轮',g,['初始模型把 85% 比重压在身色上，灰蓝鲨鱼被误猜成海豚。','第 1 轮对照答案把身色下调 40 百分点、尾形上调 40 百分点（45% vs 55%），误差缩半但干扰仍重，须继续调权。','第 2 轮尾形比重升至 <b>85%</b>，面对全新鲨鱼稳稳认出 <b>鲨鱼 ✓</b>（数值为教学示意）。'][v])
});
adjust('u3h-6','多拼接一块词元后，下一块候选概率会怎样变','当前上文词元',0,1,1,0,v=>{
 const ctx=['放学 / 后 / ， / 背上','放学 / 后 / ， / 背上 / 书包'][v];
 const rows=v?[['回家',74,C.green],['跑步',17,C.blue],['吃饭',9,C.purple]]:[['书包',76,C.green],['画板',16,C.blue],['吉他',8,C.purple]];
 let g=lg(300,36,'上文：'+ctx,C.ink,21,620)+ln(42,56,558,56,C.grid);
 rows.forEach(([w,pct,c],k)=>{
  const y=96+k*52;
  g+=lg(48,y,w,c,22,620,'start')+meter(136,y-14,332,pct/100,c,15)+lg(552,y,pct+'%',c,23,660,'end')
 });
 return tactic(v?'第 2 轮（5 块）':'第 1 轮（4 块）',g,v?'把书包拼入上文变为 5 块词元后，模型重新计算候选概率（教学示意），<b>回家（74%）</b>跃居首位。':'盯着前 4 块词元时，模型算出 <b>书包（76%）</b>排在首位（教学示意）；切到第 2 轮观察拼上书包后概率如何刷新。')
},['放学后，背上','放学后，背上书包']);
adjust('u3h-7','换掉后半句线索，注意力比重怎样转弯','后半句线索',0,1,1,0,v=>{
 const tail=v?'跳沙发':'飞走了',weights=v?[78,12,10]:[16,74,10];
 const graph=lg(300,38,'小猫追蝴蝶，它'+tail,C.ink,24,610)+weights.map((weight,i)=>{
   const y=88+i*61,c=[C.purple,C.cyan,C.sub][i];
   return lg(40,y,['小猫','蝴蝶','其余'][i],c,22,600,'start')+meter(117,y-13,339,weight/100,c,15)+lg(555,y,weight+'%',c,24,620,'end')
 }).join('');
 return tactic(tail,graph,v?'读完整句后从后文回看：句尾换成跳沙发，与居家陆地的小猫语义呼应，注意力粗线立刻反转锁住<b>小猫</b>。':'读完整句后从后文回看：句尾为飞走了，与户外飞行的蝴蝶语义接近，注意力粗线牢牢锁住<b>蝴蝶</b>。')
},['飞走了','跳沙发']);
adjust('u3h-9','把四格书桌放大成 100 个词元的窗口：继续加新词元，开头会挤出多少','新加的词元',0,95,1,30,v=>{
 const used=90+v,drop=Math.max(0,used-100);
 let g='';
 for(let j=0;j<100;j++)g+=box(45+51*(j%10),22+18*Math.floor(j/10),45,13,j<90-drop?(j<20-drop?C.amber:C.blue):j<used?C.green:C.grid,3);
 return tactic(v+' 个',g+lg(300,230,'当前窗口 '+Math.min(100,used)+' / 100（橙格代表开头忌口等关键要求）',C.ink,19),'原有 90 个词元，新加 '+v+' 个。'+(drop?'若只留最近内容，最前面的 <b>'+drop+' 个</b>（含开头关键要求）会被挤出视野。':'窗口还剩 <b>'+(100-used)+' 个</b>空位。'))
});
adjust('u3h-1','调低尖耳朵权重，看看负数如何被归零门槛拦下','尖耳朵权重',-1,1,.1,.6,v=>{
 const fmt=n=>(n<0?'−':'')+Math.abs(n).toFixed(1);
 const sum=r2(2*v+.4),output=Math.max(0,sum),c=sum<0?C.amber:C.cyan;
 let g=lg(154,57,'综合线索得分',C.sub,21)+lg(154,147,fmt(sum),c,43,630)+lg(448,57,'传往下一层',C.sub,21)+lg(448,147,fmt(output),C.green,43,630)+arrow(251,132,342,132,C.sub,2)+lg(300,215,'拦零规则：负数变 0，正数放行',C.sub,20);
 return tactic(fmt(v),g,'线索汇总得分 = <b>'+fmt(sum)+'</b>，经过归零开关后传给下一层的是 <b>'+fmt(output)+'</b>。当权重降到 −0.2 及以下、综合得分不大于 0 时，该单元输出归 0。')
});
adjust('u7h-5','补齐失衡的语音训练样本后，三组识别错误率怎么变','训练样本配比',0,1,1,0,v=>{
 const rows=v?[['成人标准音（训练 40%）',2,C.cyan],['方言口音（训练 30%）',4,C.purple],['低龄童声（训练 30%）',5,C.green]]:[['成人标准音（训练 75%）',2,C.cyan],['方言口音（训练 15%）',12,C.amber],['低龄童声（训练 10%）',27,C.red]];
 const avg=v?'2.6%':'6.0%';
 let g=lg(300,32,'按固定测试占比 75%/15%/10% 算得总均错误率：'+avg,v?C.green:C.amber,19,650);
 rows.forEach(([nm,val,c],i)=>{
  const y=78+i*56;
  g+=lg(40,y,nm,C.sub,18,580,'start')+lg(558,y,val+'%',c,21,680,'end')+meter(40,y+12,518,val/30,c,13)
 });
 return tactic(v?'均衡补齐后':'失衡训练期',g,v?'将训练样本补齐到 40%/30%/30% 后，低龄童声错误率从 27% 降至 <b>5%</b>，同权重总均降至 <b>2.6%</b>；排查偏差还须同步核查标注与收音环境。':'总体平均 6.0% 掩盖了巨大落差：低龄童声错误率达 <b>27%</b>，约是成人标准音（2%）的 <b>13.5 倍</b>。')
},['失衡样本（75/15/10）','补齐样本（40/30/30）']);
adjust('u11h-4','换一种取样方式，AI 估出的爱吃面比例怎么变','取样方案',0,2,1,0,v=>{
 const x50=45+510*0.5;
 let g=ln(x50,36,x50,214,C.green,2,.85,'5 5')+lg(x50,26,'全校真实比例 50%',C.green,17,650);
 if(v===0){
  g+=lg(45,104,'面条窗口问 200 人',C.red,20,620,'start')+lg(555,104,'90%（偏高 40 百分点）',C.red,20,680,'end')+meter(45,120,510,.90,C.red,16);
  return tactic('偏颇取样 90%',g,'只在面条窗口抽问 200 人漏掉了米饭窗口，属于<b>选择偏差</b>；取样方向错，样本再大也消不掉选择偏差（本例偏高 40 个百分点）。')
 }
 const list=v===1?[75,25,50]:[48,52,50],col=v===1?C.amber:C.cyan;
 list.forEach((p,i)=>{
  const y=68+i*54;
  g+=lg(45,y,'第 '+(i+1)+' 次随机抽问',C.sub,18,560,'start')+lg(555,y,p+'%',col,20,660,'end')+meter(45,y+10,510,p/100,col,12)
 });
 return tactic(v===1?'随机 4 人（波动大）':'随机 100 人（收敛）',g,v===1?'全校公平随机连测 3 次，每次只问 4 人得到 <b>75%、25%、50%</b>，样本太小导致起伏过大难备餐。':'同样全校随机连测 3 次，每次问 100 人收敛到 <b>48%、52%、50%</b>，紧贴真实 50% 才靠谱。')
},['面条窗口 200 人','全校随机 4 人','全校随机 100 人']);
adjust('u4j-4','推荐排序 · 计分权重从点击优先切向完播优先，谁排第一','后台权重',0,1,1,0,v=>{
 const items=[
  {short:'震惊标题党（点击94·完播14）',click:94,watch:14,c:C.amber},
  {short:'日常搞笑集（点击54·完播50）',click:54,watch:50,c:C.purple},
  {short:'科学实验深讲（点击26·完播95）',click:26,watch:95,c:C.green}
 ].map(it=>({...it,score:Math.round(v?(it.click*.2+it.watch*.8):(it.click*.85+it.watch*.15))})).sort((a,b)=>b.score-a.score);
 const graph=items.map((row,j)=>{
  const y=56+j*68;
  return lg(40,y,'第 '+(j+1)+' 名 · '+row.short,C.ink,19,600,'start')+lg(558,y,row.score+' 分',row.c,22,680,'end')+meter(40,y+14,518,row.score/100,row.c,14)
 }).join('');
 return tactic(v?'完播优先 20/80':'点击优先 85/15',graph,v?'切到完播优先（点击 20%、完播 80%）后，<b>科学实验深讲（81 分）</b>反超冲上榜首，震惊标题党跌至 30 分垫底。':'按点击优先（点击 85%、完播 15%）算分时，<b>震惊标题党（82 分）</b>排第一，干货深讲仅 36 分垫底。')
},['点击优先（85%/15%）','完播优先（20%/80%）']);
adjust('x16','多开几个并行计算单元，12 项独立乘加能省几轮','可用单元',1,8,1,4,v=>{
 const turns=Math.ceil(12/v);let g='';
 for(let j=0;j<12;j++){
  const x=32+45*j;
  g+=box(x,61,36,66,[C.cyan,C.purple,C.green,C.amber][Math.floor(j/v)%4],7)+lg(x+18,102,Math.floor(j/v)+1,C.base,23,620);
 }
 g+=lg(300,183,'每格一项独立乘加，数字是完成的轮次',C.sub,21);
 return tactic(v+' 个',g,'每轮最多并行算 '+v+' 项。12 项彼此独立的乘加至少需要 <b>'+turns+' 轮</b>，还没算数据搬运和汇总的时间。')
});
adjust('u2j-4','显卡台式机功率降到多少，两边用电一样','台式机功率',.05,.5,.01,.30,v=>{
 return tactic(v.toFixed(2)+' 千瓦',dualBar(['省电轻薄本 · 运行两小时',.2,'0.20 度'],['显卡台式机 · 运行一小时',v,v.toFixed(2)+' 度'],.5),'轻薄本用电 0.20 度。台式机运行 1 小时用电 <b>'+v.toFixed(2)+' 度</b>，'+(v===.2?'两边相同。':'比轻薄本'+(v>.2?'多 ':'少 ')+Math.abs(v-.2).toFixed(2)+' 度。'))
});
adjust('u9j-4','把不同动物送进两层决策树，会走到哪一类','待测动物',0,3,1,0,v=>{
 const cases=[
  {nm:'金鱼',s1:'水中游：是 ✓',s2:'直接归入叶节点',out:'鱼类',c:C.blue,msg:'第一问判断是否在水中游，答案为是，一步直达 <b>鱼类</b>。'},
  {nm:'飞鸟',s1:'水中游：否',s2:'有翅膀：是 ✓',out:'鸟类',c:C.green,msg:'不在水中游，进入第二问判断有翅膀，归入 <b>鸟类</b>。'},
  {nm:'小猫',s1:'水中游：否',s2:'有翅膀：否',out:'猫科',c:C.purple,msg:'两问都为否，沿分支落入 <b>猫科</b>。'},
  {nm:'草地小狗',s1:'水中游：否',s2:'有翅膀：否',out:'误入猫科 !',c:C.red,msg:'站在草地上的小狗既不在水中游也没翅膀，被这两问 <b>误分进猫科</b>，说明现有特征不够区分，须补充新特征。'}
 ][v];
 const g=box(36,78,128,96,C.stage,14,cases.c,2)+lg(100,136,cases.nm,C.ink,28,700)+arrow(176,126,236,126,cases.c,2.2)+
  box(246,56,162,140,C.stage,14,C.grid,1.5)+lg(327,104,cases.s1,C.sub,17,600)+lg(327,156,cases.s2,C.sub,17,600)+
  arrow(418,126,464,126,cases.c,2.2)+lg(526,134,cases.out,cases.c,26,700);
 return tactic(cases.out,g,cases.msg)
},['金鱼','飞鸟','小猫','小狗']);
adjust('u9j-8','新果子甜度移动到哪里，最近邻居会改判','新果甜度分',0,8,.5,4,v=>{
 const {toA,toB,win}=nearState(v);
 const labelWin=win==='甲'?'青果':win==='乙'?'红果':'同样近';
 return tactic(v+' 分',numberRail(0,8,v,win==='同样近'?'两边同样近':'最近的是 '+labelWin,[[3,'青果',C.cyan],[6,'红果',C.purple]]),'这里按甜度分比距离：青果在 3 分、红果在 6 分。新果子离青果差 '+toA+' 分，离红果差 '+toB+' 分。'+(win==='同样近'?'两边一样近，须另定平票规则。':'按最近邻居判为 <b>'+labelWin+'</b>。'))
});
adjust('u9h-6','无人机偏离停机坪圆心越远，平方误差怎样变','无人机水平位置',-4,4,1,-4,v=>{
 const n=Math.abs(v),loss=n*n,txt=(v>0?'+':v<0?'−':'')+n+' 米';
 let g=lg(155,66,'相对圆心 0 米偏差',C.sub,20)+lg(155,134,txt,v?C.cyan:C.green,40,650)+lg(155,196,'平方误差分 '+loss,v?C.amber:C.green,22,640);
 for(let j=0;j<loss;j++)g+=box(434-18*n+36*(j%n),127-18*n+36*Math.floor(j/n),30,30,C.green,4);
 if(!loss)g+=lg(435,134,'误差归零 ✓',C.green,28,660);
 return tactic(txt,g,'目标停机坪圆心固定为 0 米。当前偏差 '+txt+'，平方误差为 <b>'+loss+'</b>。向左右偏同样远扣分一样，纠错方向须结合正负偏差或梯度。')
});
const tenMailScores=[
 {s:12,spam:false},{s:24,spam:false},{s:34,spam:false},{s:42,spam:false},{s:48,spam:true},
 {s:56,spam:false},{s:62,spam:true},{s:71,spam:true},{s:82,spam:true},{s:91,spam:true}
];
function tenMailCounts(cut){
 let tp=0,fn=0,fp=0,tn=0;
 for(const m of tenMailScores){const hit=m.s>=cut;if(m.spam){if(hit)tp++;else fn++}else{if(hit)fp++;else tn++}}
 return [tp,fn,fp,tn]
}
adjust('u9h-13','垃圾邮件拦截门槛越高，漏放的垃圾邮件会变多吗','拦截门槛分',10,95,1,52,v=>{
 const [tp,fn,fp,tn]=tenMailCounts(v),x=s=>46+(s/100)*508,xc=x(v);
 const below=tenMailScores.filter(m=>m.s<v).map(m=>m.s),above=tenMailScores.filter(m=>m.s>=v).map(m=>m.s);
 let g=circ(66,22,7,C.amber)+lg(122,28,'真垃圾 (5)',C.sub,17)+circ(246,22,7,C.cyan)+lg(306,28,'正常邮件 (5)',C.sub,17)+circ(432,22,8,'none',1,C.red,2.2)+lg(496,28,'判错标红',C.sub,17);
 g+=box(46,66,Math.max(2,xc-46),104,C.tint,8)+box(xc,66,Math.max(2,554-xc),104,C.good,8)+ln(46,118,554,118,C.grid,2)+ln(xc,56,xc,180,C.ink,2.6);
 g+=lg(xc,50,'门槛 '+v+' 分',C.ink,16,700);
 tenMailScores.forEach(m=>{
  const mx=x(m.s),my=m.spam?94:144,wrong=(m.spam&&m.s<v)||(!m.spam&&m.s>=v);
  g+=circ(mx,my,10,m.spam?C.amber:C.cyan)+(wrong?circ(mx,my,14,'none',1,C.red,2.4):'')+lg(mx,my+(m.spam?-16:26),String(m.s),C.sub,13.5,600)
 });
 g+=lg(168,218,'误报正常 '+fp+' 封',C.cyan,22,650)+lg(432,218,'漏报垃圾 '+fn+' 封',C.amber,22,650);
 const edges='<span class="cutSides"><span>放行最高分 <strong>'+(below.length?Math.max(...below)+' 分':'无')+'</strong></span> <span>拦截最低分 <strong>'+(above.length?Math.min(...above)+' 分':'无')+'</strong></span></span>';
 return tactic(v+' 分',g,'达到或超过 '+v+' 分即拦截：命中 <b>'+tp+' 封真垃圾</b>，误报 '+fp+' 封正常邮件，漏报 '+fn+' 封真垃圾。'+edges)
});
adjust('u10j-6','下游翻档核查多花多久，省下的 30 分钟会被全部抵消','额外翻档核查时间',0,60,1,50,v=>{
 const delta=taskSaving(30,v);
 return tactic(v+' 分钟',dualBar(['写稿少用',30,'30 分钟'],['核查多用',v,v+' 分钟'],60,C.cyan,C.amber),'30 − '+v+' = '+String(delta).replace('-','−')+'。<b>'+(delta===0?'用时打平':delta>0?'净省 '+delta+' 分钟':'反多花 '+(-delta)+' 分钟')+'</b>。')
});
