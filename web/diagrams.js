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
function trueClock(x,y,r,p){
 let g=glowDisk(r,p.a)+glyphCircle(0,0,r,p.a,2.3);
 for(let i=0;i<12;i++){
   let v=i*Math.PI/6,rr=i%3?r*.88:r*.80;
   g+=ln(Math.sin(v)*rr,Math.cos(v)*rr,Math.sin(v)*r*.95,Math.cos(v)*r*.95,p.a,i%3?1.05:2.5)
 }
 return put(g+ln(0,0,0,-r*.68,p.ink,2.45)+ln(0,0,0,r*.53,p.b,4)+circ(0,0,3.8,p.ink),x,y)
}
function glowDisk(r,c){return circ(0,0,r*1.2,c,.052)+circ(0,0,r*.82,c,.065)}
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

// Color indicates the requested change, while position tracks the same quantity.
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
   const [title,text]=words[j].split('：');
   g+=label(m,q?211:207,title,q?20:22,j?p.b:p.a,625);
   const [claim,proof]=text.split('（');
   g+=group(m,q?262:250,claim,q?9:19,q?18:22,p.ink,595)
      +group(m,q?329:289,'（'+proof,q?10:19,q?17:19,p.sub,535)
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
     // Boat triangle pointing right
     const bx=tx0+tw-62;
     g+=shape('M'+(bx-12)+' '+(cy-7)+'L'+(bx+12)+' '+cy+'L'+(bx-12)+' '+(cy+7)+'Z',p.b,p.ink,1);
     // Finish line checkered bar
     const fx=tx0+tw-28;
     g+=ln(fx,ty+10,fx,ty+th-10,p.b,3,1,'5 3')+label(fx-2,ty+12,'终点',11.5,p.b,700,'end');
   }else{
     const cx=tx0+tw*0.34,cy=ty+th/2,rx=q?34:46,ry=q?18:25;
     g+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+p.warn+'" stroke-width="2.8" stroke-dasharray="6 4"/>';
     g+=circ(cx,cy-ry,5.5,p.b)+circ(cx+rx,cy,5.5,p.b)+circ(cx-rx,cy,5.5,p.b);
     g+=shape('M'+(cx-6)+' '+(cy+ry-6)+'L'+(cx+8)+' '+(cy+ry)+'L'+(cx-6)+' '+(cy+ry+6)+'Z',p.warn,p.ink,1);
     g+=label(tx0+tw*0.76,cy-8,'反复吃刷新道具 ↻',q?12.5:14,p.warn,700)+label(tx0+tw*0.76,cy+14,'+50 × 12 圈',q?12:13.5,p.sub,620);
     // Distant untouched finish line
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
     // Shade BFS distance waves 1..4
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
     // Visit (2,1) first. At (1,1) the other neighbours are visited or blocked.
     const [cx,cy]=P(2,1),[tx,ty]=P(1,1);
     g+=ln(cx,cy,tx,ty,p.warn,2,.95,'4 3')+circ(tx,ty,3.5,p.warn);
     const route=[P(0,1),P(0,0),P(1,0),P(2,0),P(2,1),P(2,2),P(3,2),P(4,2),P(4,1)];
     g+=path('M'+route.map(pt=>pt.join(' ')).join('L'),p.c,3)+circ(sx,sy,6,p.c)+circ(ex,ey,7,p.warn);
     // Place 起 safely to the LEFT of the grid, ZERO collision with the vertical purple path!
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
 // Original notice bar on top for direct verification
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
   // Step 1 visual suspect post
   g+=frame(20,54,380,118,p.warn,14)+label(34,76,'1. 收到网传现场图（号称昨晚本地暴雨）',14,p.warn,700,'start');
   g+=box(34,88,118,70,p.deep,8,p.warn,1.3)+ln(46,112,138,112,p.a,2,.5)+box(62,98,58,22,p.a,4,'none',0,.2)+label(91,113,'南江路牌',11,p.a,700)+ln(48,142,138,142,p.a,4,.35);
   g+=label(166,114,'后加文字框：昨晚暴雨！',13,p.warn,640,'start')+label(166,140,'画面非 AI，须查真实出处',12.5,p.sub,560,'start');
   g+=beam(mid,172,mid,188,p.a,2);
   // Step 2 crop & reverse search
   g+=frame(20,190,380,100,p.a,14)+label(34,214,'2. 裁掉配文边框，只拿原画面反向搜图',14,p.a,700,'start');
   g+=box(34,228,118,48,p.deep,8,p.a,1.6,'5 3')+label(93,256,'裁剪原图搜索',12,p.a,700)+label(166,246,'保留路牌与建筑地标',13,p.ink,600,'start')+label(166,268,'按时间往前筛相似网页',12.5,p.sub,540,'start');
   g+=beam(mid,290,mid,306,p.b,2);
   // Step 3 matched earlier report
   g+=frame(20,308,380,120,p.b,14)+label(34,332,'3. 命中三年前外地正规报道原页 ✓',14,p.b,700,'start');
   g+=box(34,346,352,68,p.deep,10,p.b,1.4)+label(48,370,'外地日报 · 2021-07-14 暴雨报道',13.5,p.ink,680,'start')+label(48,398,'同款南江路牌与街景 → 识破旧图移花接木',12.5,p.b,640,'start');
 }else{
   // 3 visual columns
   const y=74,h=242,w=284;
   // Col 1
   const x1=34;
   g+=frame(x1,y,w,h,p.warn,16)+box(x1+16,y+14,w-32,32,p.warn,10,'none',0,.14)+label(x1+w/2,y+36,'1. 收到网传暴雨图',16,p.warn,700);
   g+=box(x1+24,y+58,w-48,104,p.deep,10,p.warn,1.3)+box(x1+96,y+72,92,26,p.a,5,'none',0,.2)+label(x1+142,y+90,'南江路路牌',13,p.a,700)+ln(x1+44,y+122,x1+w-44,y+122,p.a,4,.35)+box(x1+44,y+134,w-88,22,p.warn,6,'none',0,.18)+label(x1+w/2,y+149,'红字框：昨晚本地特大暴雨！',12,p.warn,700);
   g+=label(x1+w/2,y+190,'照片本身真实非 AI 生成',15,p.ink,620)+key(x1+w/2,y+218,'但配文时间地点存疑',p.sub,13.5);
   g+=beam(x1+w+4,y+120,x1+w+28,y+120,p.a,2.2);
   // Col 2
   const x2=348;
   g+=frame(x2,y,w,h,p.a,16)+box(x2+16,y+14,w-32,32,p.a,10,'none',0,.14)+label(x2+w/2,y+36,'2. 裁框反向搜图',16,p.a,700);
   g+=box(x2+28,y+62,w-56,96,p.deep,10,p.a,1.8,'6 4')+box(x2+96,y+76,92,26,p.a,5,'none',0,.2)+label(x2+142,y+94,'南江路路牌',13,p.a,700)+label(x2+w/2,y+136,'去掉后加红字，只搜画面',13,p.a,680);
   g+=label(x2+w/2,y+190,'保留路牌与建筑地标特征',15,p.ink,620)+key(x2+w/2,y+218,'按收录时间往前筛查原页',p.sub,13.5);
   g+=beam(x2+w+4,y+120,x2+w+28,y+120,p.b,2.2);
   // Col 3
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
 // Visual mini table showing caught mismatch then fixed!
 const tx=rx+18,ty=ry+44,tw=rw-36,th=q?92:102;
 g+=box(tx,ty,tw,th,p.deep,10,p.line,1.3);
 g+=label(tx+14,ty+22,'核对表内容（抓出真实错行）：',q?12.5:13.5,p.sub,620,'start');
 g+=box(tx+12,ty+32,tw-24,24,'rgba(239,68,68,.12)',6,p.warn,1)+label(tx+22,ty+49,'跳高 | 李明（原报跳远，粘错行 ×）',q?12:13.5,p.warn,660,'start');
 g+=box(tx+12,ty+62,tw-24,24,'rgba(8,115,99,.10)',6,p.b,1)+label(tx+22,ty+79,'修正后：跳远 | 李明 · 同目录原稿无误删',q?12:13.5,p.b,660,'start');
 // Pass badge strictly AFTER checking path + table + side effects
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
