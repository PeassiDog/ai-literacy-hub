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
   // Realistic multi-harmonic vocal carrier wave inside the real amplitude envelope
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
   // Animated vertical alignment sweep over the input spectrogram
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
   // Top: continuous oscilloscope wave being sliced
   h+=box(x-6,mobile?22:60,w+12,mobile?74:86,'#0D1930',12,C.grid,1.2)+
     microform(s,x,mobile?59:103,w,mobile?28:34,C.cyan,120,p*6);
   // Bottom: Thermal Mel spectrogram unveiling left-to-right behind the live scanner bar
   const sy=mobile?114:168,sh=mobile?180:196;
   h+=tx(mobile?38:90,sy+24,'高音',mobile?17:16,C.amber,620)+
     tx(mobile?38:90,sy+sh/2+6,'中音',mobile?17:16,C.green,620)+
     tx(mobile?38:90,sy+sh-12,'低音',mobile?17:16,C.cyan,620);
   h+=box(x-6,sy-6,w+12,sh+12,'#0A1324',14,C.grid,1.4)+
     listenGrid(s,x,sy,w,sh,C.cyan);
   // Unscanned dark veil lifting smoothly left-to-right so user WATCHES wave turn into heatmap
   const scanX=x+q*w;
   if(q<.98)h+=box(scanX,sy,x+w-scanX,sh,'#0A1324',0,'none',0,.86);
   h+=box(scanX-14,mobile?20:56,28,mobile?278:316,C.cyan,6,'#FEF08A',2.2,.20)+
     ln(scanX,mobile?20:56,scanX,mobile?298:372,'#FEF08A',2.6,.95);
   // Mini thermal legend at bottom right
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
