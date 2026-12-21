/* The same 8 x 10 grid, feature transform and learned parameters as the film. */
const digitRows=10,digitCols=8;
function guessPattern(bits,round=10){
 let left=0,right=0,total=0;
 for(let k=0;k<80;k++)if(bits[k]==='1'){
   total++;if(k>=48&&k<72){if(k%8<4)left++;else right++}
 }
 const q=predictWriting(lessons[round].w,{x:[left/6,right/6,1]});
 const two=Math.round(q*1000);
 return {left,right,total,two,three:1000-two,score:q,guess:q>=.5?2:3}
}
const emptyDigits='0'.repeat(80);
const digitLab={bits:emptyDigits,stack:[],active:true,index:0,drag:null};
function sketchPanel(a){
 const show=digitLab.active;
 const controls='<div class="methodTabs" role="group" aria-label="数字识别实验">'+
      btn('labMode:0','看训练','methodButton','','aria-pressed="'+!show+'"')+
      btn('labMode:1','亲手写','methodButton','','aria-pressed="'+show+'"')+'</div>';
 const cells=Array.from({length:digitRows},(_,row)=>{
   return '<div class="pixelLine" role="row">'+Array.from({length:digitCols},(_,col)=>{
     const k=row*8+col,area=row<6||row>=9?'':col<4?'leftBox':'rightBox';
     return '<button type="button" role="gridcell" class="inkCell '+area+'" aria-label="第'+(row+1)+'行，第'+(col+1)+'列'+(area?(col<4?'，左框':'，右框'):'')+'" aria-selected="false" tabindex="'+(k===digitLab.index?'0':'-1')+'" data-pixel="'+k+'"></button>'
   }).join('')+'</div>'
 }).join('');
 const panel='<div class="handStage"'+(show?'':' hidden')+'><div class="drawSheet">'+
   '<div class="writeGrid" role="grid" aria-label="手写 2 或 3，方向键选择格子，空格或回车点亮或擦除">'+cells+'</div>'+
   '<div class="drawLabels"><span>左下折角 <b>0</b></span><span>右下弯弧 <b>0</b></span></div></div>'+
   '<div class="prediction"><div class="handHead"><span>训练 10 轮后</span>'+ib('inkUndo','undo','撤销上一笔','inkUndo',18)+btn('inkClear','清空','inkClear')+'</div>'+
   '<div class="handGuess" role="status" aria-live="polite"></div>'+
   '<div class="scores">'+[2,3].map(k=>'<div class="digitScore" data-value="'+k+'"><b>'+k+'</b><div class="scoreBar"><i></i></div><strong>—</strong></div>').join('')+'</div>'+
   '<div class="handSamples"><span>试用原图</span>'+btn('inkSample:2','2')+btn('inkSample:3','3')+'</div>'+
   '<div class="noTraining">它只数框里的亮格。改动框外笔画，分数会变吗？</div></div></div>';
 return {panel,controls}
}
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
