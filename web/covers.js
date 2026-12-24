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
