/* Preview a completed step on the same stage as the article. The heading
   belongs to the dock and the one row of step buttons belongs to the stage. */
function reducedMap(){return lowMotion.matches||document.hidden}
function drawPaper(o){
 const p=o.peek;if(!p)return;
 const d=scenes[o.a.animation],space=p.space;
 space.classList.toggle('cinemaPaper',!!d);
 const compact=space.clientWidth<690&&space.clientHeight>255;
 const figure=document.createElement('figure');
 figure.className='flyPaper';figure.dataset.i=p.order;
 if(d){
   const frame=getFrame(d,(p.order+.999)*d.duration,false,false,compact);
   figure.innerHTML='<svg role="img" viewBox="0 0 1200 410" aria-label="'+esc(frame.words)+'"></svg>';
   const svg=figure.firstElementChild;
   if(compact){
     const caption=document.createElement('figcaption');
     const scene=phoneFrame(d,frame,{svg,caption,cover:false});
     svg.innerHTML=backdrop().split('</defs>')[0]+'</defs>'+scene;
     if(caption.firstElementChild?.textContent===d.steps[p.order])caption.firstElementChild.remove();
     figure.append(caption)
   }else svg.innerHTML=frame.html
 }else{
   figure.innerHTML=pagePlate(o.a,compact,o.night,'co').svg
 }
 space.replaceChildren(figure);
 space.scrollTop=0
}
function browsePaper(o,n,instant=false){
 const p=o.peek;if(!p)return;
 const old=p.order;p.order=clamp(n,0,p.total-1);
 if(old===p.order&&!instant)return;
 drawPaper(o);
 if(p.total>1){
   p.container.querySelector('.platePrev').disabled=p.order===0;
   p.container.querySelector('.plateNext').disabled=p.order===p.total-1;
   for(const b of p.container.querySelectorAll('[data-sheet]')){
     const on=+b.dataset.sheet===p.order;
     b.setAttribute('aria-pressed',String(on));
     if(on)b.parentElement.scrollLeft=b.offsetLeft-(b.parentElement.clientWidth-b.offsetWidth)/2
   }
 }
 if(!instant){
   tween(p.space.firstElementChild,{opacity:.76,transform:'translateX('+Math.sign(p.order-old)*6+'px)'},{opacity:1,transform:'none'});
   if(history.state?.layer?.name==='peek')trackLayer('peek',{order:p.order})
 }
}
function openPaper(n=0){
 const o=orbitView;if(!o||o.chapter)return;
 if(o.peek){dismissLayer();return}
 const a=o.a,d=scenes[a.animation];
 trackLayer('peek',{order:n});clearPointer(o);
 const frame=document.createElement('section');
 frame.className='closeMapView';frame.setAttribute('aria-label',a.title);
 const steps=d?'<div class="paperSteps" role="group">'+d.steps.map((label,i)=>
   btn('sheet:'+i,'<i>'+(i+1)+'</i><span>'+esc(label)+'</span>','goSheet','','data-sheet="'+i+'"')).join('')+'</div>':'';
 frame.innerHTML=steps+'<div class="paperSpace" aria-live="polite"></div><div class="walkFilm">'+
   (d?ib('paperStep:-1','back','上一步','platePrev',19):'')+
   btn('closeMap',icon('close',17)+'回到图谱','paperReturn')+
   (d?ib('paperStep:1','go','下一步','plateNext',19):'')+'</div>';
 o.peek={container:frame,space:frame.querySelector('.paperSpace'),order:n,total:d?d.steps.length:1,from:document.activeElement};
 o.wrapper.classList.add('inspecting');o.host.append(frame);
 o.viewport.inert=true;o.path.inert=true;
 for(const b of o.host.querySelectorAll('.cameraStrip button'))if(!b.classList.contains('nearbyPlate'))b.inert=true;
 o.host.querySelector('.nearbyPlate').setAttribute('aria-pressed','true');
 browsePaper(o,n,true);
 const desk=o.peek.space;
 arrive(frame,4);
 let start=null;
 desk.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   desk.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY}
 });
 desk.addEventListener('pointerup',e=>{
   const s=start;start=null;if(!s||!o.peek)return;
   const dx=e.clientX-s.x,dy=e.clientY-s.y;
   if(Math.abs(dx)>Math.max(26,Math.abs(dy)))browsePaper(o,o.peek.order+(dx<0?1:-1))
 });
 let last=0,total=0;
 desk.addEventListener('wheel',e=>{
   if(desk.scrollHeight>desk.clientHeight+1||!d)return;
   e.preventDefault();e.stopPropagation();const now=performance.now();
   if(now-last<transitions.change)return;
   total+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   if(Math.abs(total)<24)return;
   if(o.peek)browsePaper(o,o.peek.order+Math.sign(total));
   total=0;last=now
 },{passive:false});
 frame.querySelector('.paperReturn').focus({preventScroll:true})
}
function retirePaper(){
 const o=orbitView;if(!o?.peek)return;
 const p=o.peek;o.peek=null;
 o.viewport.inert=false;o.path.inert=false;
 for(const b of o.host.querySelectorAll('.cameraStrip button'))b.inert=false;
 o.host.querySelector('.nearbyPlate').setAttribute('aria-pressed','false');
 o.wrapper.classList.remove('inspecting');
 p.container.inert=true;p.container.style.pointerEvents='none';
 tween(p.container,{opacity:1},{opacity:0},transitions.fast,()=>p.container.remove());
 if(p.from?.isConnected&&p.from.offsetWidth)p.from.focus({preventScroll:true});else o.host.focus({preventScroll:true})
}
function paperKey(e){
 const o=orbitView;
 if(!o?.peek||!$('#matches').hidden||e.target?.closest?.('input,select,.find')||e.defaultPrevented||document.body.classList.contains('drawer'))return;
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Escape'].includes(e.key)){
   e.stopPropagation();e.preventDefault();
   if(e.key==='Escape'){dismissLayer();return}
   browsePaper(o,o.peek.order+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
 }
}
document.addEventListener('keydown',paperKey,true);
