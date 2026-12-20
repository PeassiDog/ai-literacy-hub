/* R. A. Fisher. Iris [Dataset]. UCI, DOI 10.24432/C56C76. CC BY 4.0. Units changed to mm, classes 0-2. */
const irisMM=[[51,35,14,2,0],[49,30,14,2,0],[47,32,13,2,0],[46,31,15,2,0],[50,36,14,2,0],[54,39,17,4,0],[46,34,14,3,0],[50,34,15,2,0],[44,29,14,2,0],[49,31,15,1,0],[54,37,15,2,0],[48,34,16,2,0],[48,30,14,1,0],[43,30,11,1,0],[58,40,12,2,0],[57,44,15,4,0],[54,39,13,4,0],[51,35,14,3,0],[57,38,17,3,0],[51,38,15,3,0],[54,34,17,2,0],[51,37,15,4,0],[46,36,10,2,0],[51,33,17,5,0],[48,34,19,2,0],[50,30,16,2,0],[50,34,16,4,0],[52,35,15,2,0],[52,34,14,2,0],[47,32,16,2,0],[48,31,16,2,0],[54,34,15,4,0],[52,41,15,1,0],[55,42,14,2,0],[49,31,15,2,0],[50,32,12,2,0],[55,35,13,2,0],[49,36,14,1,0],[44,30,13,2,0],[51,34,15,2,0],[50,35,13,3,0],[45,23,13,3,0],[44,32,13,2,0],[50,35,16,6,0],[51,38,19,4,0],[48,30,14,3,0],[51,38,16,2,0],[46,32,14,2,0],[53,37,15,2,0],[50,33,14,2,0],[70,32,47,14,1],[64,32,45,15,1],[69,31,49,15,1],[55,23,40,13,1],[65,28,46,15,1],[57,28,45,13,1],[63,33,47,16,1],[49,24,33,10,1],[66,29,46,13,1],[52,27,39,14,1],[50,20,35,10,1],[59,30,42,15,1],[60,22,40,10,1],[61,29,47,14,1],[56,29,36,13,1],[67,31,44,14,1],[56,30,45,15,1],[58,27,41,10,1],[62,22,45,15,1],[56,25,39,11,1],[59,32,48,18,1],[61,28,40,13,1],[63,25,49,15,1],[61,28,47,12,1],[64,29,43,13,1],[66,30,44,14,1],[68,28,48,14,1],[67,30,50,17,1],[60,29,45,15,1],[57,26,35,10,1],[55,24,38,11,1],[55,24,37,10,1],[58,27,39,12,1],[60,27,51,16,1],[54,30,45,15,1],[60,34,45,16,1],[67,31,47,15,1],[63,23,44,13,1],[56,30,41,13,1],[55,25,40,13,1],[55,26,44,12,1],[61,30,46,14,1],[58,26,40,12,1],[50,23,33,10,1],[56,27,42,13,1],[57,30,42,12,1],[57,29,42,13,1],[62,29,43,13,1],[51,25,30,11,1],[57,28,41,13,1],[63,33,60,25,2],[58,27,51,19,2],[71,30,59,21,2],[63,29,56,18,2],[65,30,58,22,2],[76,30,66,21,2],[49,25,45,17,2],[73,29,63,18,2],[67,25,58,18,2],[72,36,61,25,2],[65,32,51,20,2],[64,27,53,19,2],[68,30,55,21,2],[57,25,50,20,2],[58,28,51,24,2],[64,32,53,23,2],[65,30,55,18,2],[77,38,67,22,2],[77,26,69,23,2],[60,22,50,15,2],[69,32,57,23,2],[56,28,49,20,2],[77,28,67,20,2],[63,27,49,18,2],[67,33,57,21,2],[72,32,60,18,2],[62,28,48,18,2],[61,30,49,18,2],[64,28,56,21,2],[72,30,58,16,2],[74,28,61,19,2],[79,38,64,20,2],[64,28,56,22,2],[63,28,51,15,2],[61,26,56,14,2],[77,30,61,23,2],[63,34,56,24,2],[64,31,55,18,2],[60,30,48,18,2],[69,31,54,21,2],[67,31,56,24,2],[69,31,51,23,2],[58,27,51,19,2],[68,32,59,23,2],[67,33,57,25,2],[67,30,52,23,2],[63,25,50,19,2],[65,30,52,20,2],[62,34,54,23,2],[59,30,51,18,2]];
const groupResult=groupSample();
const petalSet=[99,54,101,106,127].map(n=>[irisLength(n),irisMM[n-1][4]===1?'甲':'乙',n]);
const irisStudy=irisEvaluation();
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
const lessons=learnWriting();
function supervisedState(i,p){
 const round=i<3?0:i===3?Math.round(10*seg(p,.04,.88)):10;
 const idx=i<5?0:6;
 const model=lessons[round],chance=model.probs[idx],score=Math.round(1000*chance)/10;
 const sample=writing[idx];
 return {round,idx,model,sample,chance,score,correct:sample.y===+(chance>=.5)}
}
function writingTile(sample,x,y,r,phase=1,base=true){
 const {px}=sample;
 let g='',empty='',white='',left='',right='';
 px.forEach((row,j)=>[...row].forEach((b,k)=>{
   const d='M'+r2(k*r)+' '+r2(j*r)+'h'+r2(.79*r)+'v'+r2(.79*r)+'h-'+r2(.79*r)+'Z';
   if(b==='0')empty+=d;else if(j>5&&j<9&&k<8&&phase){if(k<=3)left+=d;else right+=d}else white+=d
 }));
 if(base)g+=shape(empty,C.track);
 g+=shape(white,C.ink);
 if(phase){
  [C.cyan,C.purple].forEach((c,j)=>{
    g+=box(j*r*4-2,r*6-2,r*4+1,r*3+1,c,3,'none',0,.12*phase);
    g+=box(j*r*4-2,r*6-2,r*4+1,r*3+1,'none',3,c,1.3,phase)
  });
  if(left)g+=shape(left,C.cyan);if(right)g+=shape(right,C.purple)
 }
 return put(g,x,y)
}
/* 监督学习：果园熟芒果 vs 青芒果分拣纠偏动画（彻底告别像素 2 和 3） */
function mangoIcon(cx,cy,r,ripe,glow=0){
 const c1=ripe?'#FBBF24':'#34D399',c2=ripe?'#F59E0B':'#059669',hi=ripe?'#FEF08A':'#A7F3D0';
 let g='';
 if(glow>0)g+=circ(cx,cy,r*1.55,c1,.16*glow);
 // Smooth organic mango silhouette + leaf + highlight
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
 // Monotonic weight evolution: Step 2 moves [-0.45, +0.25] -> [-0.12, +0.35], Step 3 continues smoothly [-0.12, +0.35] -> [+0.78, +0.62]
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
 // Visual feature bars right on the scanner card
 h+=tx(lx-104,288,'表皮黄度',15,C.sub,560,'start')+meter(lx-28,277,118,sample.y,C.amber,10)+
    tx(lx-104,322,'按压软度',15,C.sub,560,'start')+meter(lx-28,311,118,sample.s,C.cyan,10);

 // Flowing signal beam from scanner to weight dials
 if(!compact){
   const flow=i===1||i===5?seg(p,.05,.45):1;
   h+=channelPath([[358,198],[518,198]],C.cyan,flow,2.6);
   if(i===2){
     const backP=seg(p,.42,.92);
     h+=channelPath([[760,322],[520,322],[360,260]],'#F87171',backP,2.8)+
        fade(tx(560,348,'误差回传 → 推高黄度与软度权重',16.5,'#FCA5A5',650),backP);
   }
 }

 // Right panel: Two live weight sliders + ripe probability gauge + verdict
 h+=box(rx-(compact?208:284),64,compact?416:568,296,C.card,18,C.grid,1.5);
 h+=tx(rx,98,i===3?'第 '+round+' / 10 轮纠偏 · 滑块自动调准':i===1?'未训练初始权重（设反了）':i===2?'对照标签发现猜错 → 回传调权':i===4?'练完重测：得分跨过 50% 线':'新果复验：稳稳认出熟芒果',compact?17.5:20,C.ink,650);

 // Weight sliders visually moving
 const sx0=rx-(compact?156:220),sw=compact?256:360;
 [['黄度权重',wY,138,C.amber],['软度权重',wS,184,C.cyan]].forEach(([nm,val,yy,col])=>{
   const norm=clamp((val+1)/2,0,1),px=sx0+norm*sw;
   h+=tx(sx0-12,yy+6,nm,15.5,C.sub,580,'end')+
      box(sx0,yy-4,sw,8,C.track,4)+ln(sx0+sw/2,yy-10,sx0+sw/2,yy+10,C.grid,1.5)+
      box(val>=0?sx0+sw/2:px,yy-4,Math.abs(px-(sx0+sw/2)),8,val>=0?C.green:'#F87171',4)+
      circ(px,yy,9,val>=0?C.green:'#F87171',1,'#FFF',2)+
      tx(sx0+sw+14,yy+6,(val>=0?'+':'−')+Math.abs(val).toFixed(2),16,val>=0?C.green:'#FCA5A5',680,'start');
 });

 // Score bar
 const gy=246,gx=rx-barW/2;
 h+=tx(rx,gy-16,'熟芒果得分：'+scorePct+'%（过 50% 判熟）',17,guessRipe?C.green:'#FCA5A5',660);
 h+=beamGauge(gx,gy+12,barW,scorePct/100,guessRipe?C.green:'#F87171',16)+ln(gx+barW/2,gy-2,gx+barW/2,gy+26,'#FFF',1.8,.8);

 // Big clear verdict pill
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
function insideNetwork(p,compact=false){return networkCatFrame(0,p,compact)}
function networkCatFrame(i,p,compact=false){
 const W=compact?700:1200;
 const xs=compact?[92,238,390,528,632]:[134,370,618,864,1076];
 const actP=seg(p,.06,.86);
 let h='';
 // Stage headers
 const heads=['1. 猫脸像素','2. 浅层找线条','3. 中层拼部件','4. 汇总与归零','5. 最终判断'];
 heads.forEach((t,k)=>{
   const hot=k<=i;
   h+=tx(xs[k],34,t,compact?14.5:17,hot?(k===i?C.cyan:C.ink):C.sub,k===i?700:580);
 });

 // Layer 1: Real AI cat portrait + luminous pixel scan grid
 const catS=compact?116:172,catX=xs[0]-catS/2,catY=196-catS/2;
 const catSrc=typeof assetUrl==='function'?assetUrl('ch3_01_cat_face'):'';
 h+=box(catX-6,catY-6,catS+12,catS+12,C.card,16,i===0?C.cyan:C.grid,i===0?2.2:1.4);
 if(catSrc){
   h+='<clipPath id="nnCatClip"><rect x="'+catX+'" y="'+catY+'" width="'+catS+'" height="'+catS+'" rx="12"/></clipPath>'+
      '<image href="'+catSrc+'" x="'+catX+'" y="'+catY+'" width="'+catS+'" height="'+catS+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#nnCatClip)"/>';
 }
 // Scanning grid overlay on Layer 1
 for(let g=1;g<4;g++){
   h+=ln(catX+catS*g/4,catY,catX+catS*g/4,catY+catS,'#38BDF8',.9,i===0?.55:.22)+
      ln(catX,catY+catS*g/4,catX+catS,catY+catS*g/4,'#38BDF8',.9,i===0?.55:.22);
 }
 if(i===0){
   const sy=catY+actP*(catS-12);
   h+=box(catX,sy,catS,12,'#38BDF8',3,'none',0,.35)+ln(catX,sy+6,catX+catS,sy+6,'#FEF08A',2.4);
 }
 h+=tx(xs[0],catY+catS+26,'明暗像素阵列',compact?13.5:15.5,C.sub,560);

 // Layer 2: Edge detectors (/, \, arc, whisker lines)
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

 // Layer 3: Mid-level body parts (尖耳朵, 圆眼睛, 长胡须, 杂音干扰)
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

 // Layer 4: Weight scaling + ReLU gate (negative noise blocked -> 0)
 const gYs=[134,262];
 if(i>=3){
   const pr=i===3?actP:1;
   pYs.forEach((py)=>h+=channelPath([[xs[2]+56,py],[xs[3]-68,gYs[0]]],C.green,pr,3.4));
   h+=channelPath([[xs[1]+30,eYs[3]],[xs[2],342],[xs[3]-68,gYs[1]]],'#F87171',pr,2.2);
 }
 // Top gate: Weighted sum + bias > 0 passes
 const passOn=i>=3&&(i>3||actP>.45);
 h+=box(xs[3]-66,gYs[0]-36,132,72,passOn?'rgba(16,185,129,.16)':C.card,14,passOn?C.green:C.grid,passOn?2.2:1.2)+
    tx(xs[3],gYs[0]-6,'加权汇总 > 0',compact?13.5:15.5,passOn?C.green:C.sub,660)+
    tx(xs[3],gYs[0]+22,passOn?'正分放行 →':'等待信号',compact?14:16.5,passOn?'#6EE7B7':C.sub,680);
 // Bottom gate: Weighted sum + bias <= 0 blocked to 0 by ReLU
 const blkOn=i>=3&&(i>3||actP>.55);
 h+=box(xs[3]-66,gYs[1]-36,132,72,blkOn?'rgba(239,68,68,.16)':C.card,14,blkOn?'#F87171':C.grid,blkOn?2.2:1.2)+
    tx(xs[3],gYs[1]-6,'加权汇总 < 0',compact?13.5:15.5,blkOn?'#FCA5A5':C.sub,660)+
    tx(xs[3],gYs[1]+22,blkOn?'激活归 0 ✕':'等待信号',compact?14:16.5,blkOn?'#F87171':C.sub,700);

 // Layer 5: Final output bars (猫 96% / 狗 3% / 鸟 1%)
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
// Only the two visual features are available at prediction time.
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
// The interactive player installs the immutable drawing fragments once.
let hillLayers=null;
function mountainLayers(){
 if(hillLayers==null)hillLayers=[snowField(true),snowField(true,true),snowField(false),hillScene(true,2,7),hillScene(true,1,6),hillScene(true,0,6),hillScene(true,2,6),...[0,1,2].map(k=>hillScene(false,k,0))];
 return hillLayers
}
function framesRow(id,x,y,size,alpha=1,selected=false){
 let h=box(x-size/2-4,y-4,size+8,size+8,C.card,9,selected?C.cyan:C.grid,selected?2:1.2);
 const drawing=id===8?snowField(true,true):id===7?hills(4,true,7):id===6?hills(2.19,true,6):id===5?snowField(true):hills(id);
 h+=put(drawing,x-size/2,y,size/256,alpha);
 return h
}
function fogProgress(i,p){
 return i<=3?0:i===4?3.34*seg(p,.01,.87):mix(3.34,4,seg(p,.02,.55))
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
 // Unified top phase bar (ZERO layout jump across all 5 steps!)
 h+=box(48,14,1104,40,C.card,20,isTrain?C.amber:C.green,1.4)+
    box(54,19,210,30,isTrain?C.amber:C.green,15,'none',0,.2)+
    tx(159,40,isTrain?'阶段一 · 训练学猜噪声':'阶段二 · 画新图去噪',15.5,isTrain?C.amber:C.green,700)+
    tx(690,40,isTrain?'同一水平轴线：原图向右逐步撒雪花，让模型学会辨认噪点':'同一水平轴线：提示山间的日出引导，纯雪花向右逐步擦净成画',16,C.ink,580);

 // Continuous horizontal progression track across the 5 fixed slots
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
     // Highlight model guessing the added noise between slot 2 and 3
     const gP=seg(p,.15,.85);
     h+=fade(box(492,356,436,36,'rgba(245,158,11,.18)',18,C.amber,1.6)+
       tx(710,380,'模型盯着变糊的图猜出刚才撒了多少雪花 → 对照答案调准参数',15.5,C.amber,660),gP);
   }
 }else{
   // Generation: exact same 5 horizontal slots going left-to-right from 100% noise -> 0% crisp sunrise!
   const levels=[1,.74,.45,.18,0];
   const names=['全新纯雪花','色块初现','山影轮廓','晨光湖影','清晰日出新画'];
   const curSlot=i===2?mix(.2,1.1,seg(p,.05,.85)):i===3?mix(1.1,3.3,seg(p,.05,.90)):mix(3.3,5,seg(p,.05,.85));
   // Prompt badge pinned smoothly on the left rail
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
 const left=n(0),right=n(1),x=[left/6,right/6,1],p=predictWriting(lessons[10].w,{x});
 const guess=p>=.5?2:3,confidence=Math.max(p,1-p);
 return {px,x,truth:digit.truth,left,right,dx,dy,score2:p,guess,confidence,ok:guess===digit.truth}
}
const shiftedDigits=writing.slice(6).flatMap(source=>Array.from({length:25},(_,k)=>moveWriting(source,k%5-2,Math.floor(k/5)-2)));
const sameBand=shiftedDigits.filter(s=>s.confidence>=.6&&s.confidence<.7);
const actualFraction=xs=>xs.filter(x=>x.ok).length/xs.length;
const meanScore=xs=>xs.reduce((s,t)=>s+t.confidence,0)/xs.length;

const testScores=shiftedDigits.map(s=>s.guess===2?s.confidence:1-s.confidence);
const targets=shiftedDigits.map(s=>+(s.truth===2));
function confusionCounts(t){
 const c=[0,0,0,0];
 testScores.forEach((v,k)=>c[(targets[k]?0:2)+(v>=t?0:1)]++);return c
}
function testStrip(q,shape,progress=1){
 const X=s=>83+(s-.2)/.6*664;
 const positions=[],indices=testScores.map((v,k)=>k).sort((a,b)=>testScores[a]-testScores[b]);
 let g='';
 for(const j of indices){
   const is2=targets[j],x=X(testScores[j]);
   let k=0;
   while(positions[k]!=null&&x-positions[k]<23)k++;
   positions[k]=x;
   const y=270-k*16.5,bad=shape&&(is2?testScores[j]<q:testScores[j]>=q);
   const t=progress===1?1:seg(progress,.016*(j%5),.82+.03*(j%5));
   const u=mix((is2?213:529)+24*(j%5),x,t),v=mix(140+24*Math.floor((j%25)/5),y,t);
   g+=is2?circ(u,v,6.7,C.green):box(u-6.4,v-6.4,12.8,12.8,C.purple,2);
   if(bad)g+=circ(x,y,9.15,'none',1,C.amber,2.9);
 }
 return g
}
