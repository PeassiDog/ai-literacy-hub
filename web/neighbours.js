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
   arrive(next?area:$('.workbench'),4,transitions.change);return
 }
 if(![1,3,5].includes(k))return;
 if(knnState.votes===k)return;
 const count=k,v=flowerBallot(k);knnState.votes=k;
 $$('.votePick').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act==='vote:'+count)));
 $('.voteBoundary').style.setProperty('--level',Math.sqrt(v.limit));
 for(const cls of ['.ballotPoint','[data-record]'])$$(cls).forEach((b,i)=>b.dataset.in=String(i<count));
 const s=$('.voteOutcome');s.innerHTML=voteSummary(v);arrive(s,3,transitions.fast)
}
