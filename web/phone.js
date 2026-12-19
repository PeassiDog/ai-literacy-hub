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

function mobileHills(i,p){
 let g='';
 const labels=i?['带噪样本','估计噪声','已知噪声']:['清晰图','随机噪声','带噪样本'];
 for(let j=0;j<3;j++){
   const x=103+245*j,id=i?[6,8,5][j]:[7,5,6][j];
   g+=framesRow(id,x,48,177,j===0?1:seg(p,(j-1)*.29,.39+(j-1)*.34))+tag(x,285,labels[j],C.ink,26);
   if(j<2)g+=tag(x+122,147,i?(j?'对照':'→'):j?'→':'+',C.cyan,22);
   if(i&&j>=1)g+=fade(box(x-63,88,49,41,'none',2,C.amber,2.4),seg(p,.61,.85))
 }
 return g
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
 const chart=voice?voiceVector(examples[voiceLabel(0)]):plot;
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
// The compact frame reuses the wide graphic. Strip labels entirely outside cropped
// nested viewports so a presentation editor sees only the selected frame's text.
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
