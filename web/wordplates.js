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
 // The narrow screen has a 44 px zoom target. Reserve its corner on figures
 // with a long bottom caption or a final output value at the right edge.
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
 // A and B each touch a supporting line at the same y.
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
 // Reliability diagram (x = confidence 40%..90%, y = accuracy 40%..90%)
 const x0=q?64:84,y0=q?262:298,gw=q?302:380,gh=q?164:204;
 const X=v=>x0+((v-.40)/.50)*gw,Y=v=>y0-((v-.40)/.50)*gh;
 [.4,.5,.6,.7,.8,.9].forEach(v=>{
   art+=ln(x0,Y(v),x0+gw,Y(v),v===.4?p.sub:p.line,v===.4?1.6:1)+label(x0-8,Y(v)+4,Math.round(v*100)+'%',q?12:14.5,p.sub,500,'end');
   art+=ln(X(v),y0,X(v),y0-gh,v===.4?p.sub:p.line,v===.4?1.6:1)+label(X(v),y0+20,Math.round(v*100)+'%',q?12:14.5,p.sub,500);
 });
 // Honesty diagonal y = x
 art+=ln(X(.4),Y(.4),X(.9),Y(.9),p.sub,1.6,.7,'5 4')+label(X(.88),Y(.88)-10,'诚实线 (y=x)',q?11.5:13.5,p.sub,560,'end');
 const bw=q?38:48;
 bins.forEach(b=>{
   const cx=X(b.conf),yAcc=Y(b.acc),yConf=Y(b.conf);
   // Blue bar up to actual accuracy
   art+=box(cx-bw/2,yAcc,bw,y0-yAcc,p.a,4,'none',0,.28)+box(cx-bw/2,yAcc,bw,y0-yAcc,'none',4,p.a,1.5);
   // Amber calibration gap between conf and acc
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
 // Right breakdown table on desktop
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
 // Place labels cleanly away from the blue curve with crisp leader lines!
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
