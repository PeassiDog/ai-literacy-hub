/* Labels are real DOM controls. The canvas contains only their connection
   geometry. No frame is scheduled unless the camera or a node is in motion. */
const mapInk=color=>'--tone:'+color+';--tint:'+color.replace(')','-bg)')+';--outline:'+color.replace(')','-border)');
function refreshMapPalette(o){
 const colors=getComputedStyle(document.documentElement);
 o.colors=new Map(inks.map(css=>[css,colors.getPropertyValue(css.slice(4,-1)).trim()]));
 o.surface=colors.getPropertyValue('--bg-surface').trim();
 o.night=document.documentElement.dataset.theme==='night'
}
function anchorOn(box,other){
 const dx=other.x-box.x,dy=other.y-box.y;
 const k=Math.min((box.w/2+1)/Math.abs(dx||.0001),(box.h/2+1)/Math.abs(dy||.0001));
 return {x:box.x+dx*k,y:box.y+dy*k}
}
function makeEdge(focus,neighbor,obstacles=[]){
 const [key,kind,reason,,label]=neighbor.link;
 const source=kind==='before'?neighbor:focus,target=kind==='before'?focus:neighbor;
 const a=anchorOn(source.box,target.box),b=anchorOn(target.box,source.box);
 const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
 const bend=Math.sign(dx*dy)*Math.min(10,distance*.035)/Math.max(1,distance);
 const edge={source,target,neighbor,key,kind,reason,label,a,b,distance,
   cx:(a.x+b.x)/2-dy*bend,cy:(a.y+b.y)/2+dx*bend,
   dash:kind==='related'?[5,4]:[],width:kind==='next'?2:kind==='before'?1.8:1.6};
 if(kind==='next'){
   const candidates=[.68,.52,.80,.36,.87,.26].map(t=>arcPoint(edge,t));
   edge.arrow=candidates.find(pt=>!obstacles.some(box=>mapOverlap(mapRect(pt.x,pt.y,14,14),box,2)))||candidates[0]
 }
 return edge
}
function arcPoint({a,b,cx,cy},t){
 const u=1-t;
 return {x:u*u*a.x+2*u*t*cx+t*t*b.x,y:u*u*a.y+2*u*t*cy+t*t*b.y,
   angle:Math.atan2(u*(cy-a.y)+t*(b.y-cy),u*(cx-a.x)+t*(b.x-cx))}
}
function closestOnEdge(edge,p){
 const {a,b}=edge,dx=b.x-a.x,dy=b.y-a.y;
 const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1));
 return arcPoint(edge,t)
}
function inkPath(g,x,y,r,color){
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()
}
function arrowHead(g,{x,y,angle},color,d=5,spread=3.8){
 g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=color;
 g.beginPath();g.moveTo(d,0);g.lineTo(-d,spread);g.lineTo(-d,-spread);g.closePath();g.fill();
 g.restore()
}
function strokeEdge(o,edge){
 const g=o.gfx,{a,b,cx,cy,width,kind,dash,arrow,source,target,labelBox}=edge;
 const hot=edge.key===o.hover;
 const from=o.colors.get(dimensionColor(source.node.a)),to=o.colors.get(dimensionColor(target.node.a));
 const color=g.createLinearGradient(a.x,a.y,b.x,b.y);
 color.addColorStop(0,from);color.addColorStop(1,to);
 g.save();g.globalAlpha=hot?1:o.hover?.39:kind==='related'?.74:.91;
 g.strokeStyle=color;g.setLineDash(dash);g.lineWidth=width+(hot?1.5:0);
 g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(cx,cy,b.x,b.y);g.stroke();
 if(arrow)arrowHead(g,arrow,to,5,hot?5:4.2);
 if(kind==='before'){
   inkPath(g,a.x,a.y,3.5,from);
   const end=arcPoint(edge,1),d=Math.min(6,edge.distance*.18);
   arrowHead(g,{x:b.x-Math.cos(end.angle)*d,y:b.y-Math.sin(end.angle)*d,angle:end.angle},to,d,3.35)
 }else if(kind==='related'){
   inkPath(g,a.x,a.y,3,from);inkPath(g,b.x,b.y,3,to)
 }
 if(labelBox){
   const leader=closestOnEdge(edge,labelBox);
   if(!mapOverlap(labelBox,mapRect(leader.x,leader.y,2,2))){
     g.setLineDash([]);g.lineWidth=1;g.globalAlpha=hot?.88:.53;
     g.beginPath();g.moveTo(leader.x,leader.y);g.lineTo(labelBox.x,labelBox.y);g.stroke()
   }
 }
 g.restore()
}
function paintNetwork(o){
 if(o.regions){paintChapters(o);return}
 const g=o.gfx;
 g.clearRect(0,0,o.w,o.h);
 for(const line of o.lines)if(line.key!==o.hover)strokeEdge(o,line);
 const hot=o.lines.find(line=>line.key===o.hover);
 if(hot)strokeEdge(o,hot)
}

/* Overview: place the route behind the ten numbered hubs. Each small star
   has the colour and the actual in-chapter links of the corresponding topic. */
function locateChapters(o){
 const narrow=o.zones.dataset.fit==='mini';
 if(narrow){o.hubs=[];o.gfx.clearRect(0,0,o.w,o.h);return}
 const root=o.world.getBoundingClientRect(),sx=o.w/Math.max(1,root.width),sy=o.h/Math.max(1,root.height);
 const center=el=>{
   const r=el.getBoundingClientRect();
   return {x:(r.x-root.x+r.width*.5)*sx,y:(r.y-root.y+r.height*.5)*sy,r:r.width*sx*.5}
 };
 const orbitScale=clamp(Math.min(o.w*.027,o.h*.048),22,36);
 o.hubs=chapterPoints.map((chapter,i)=>{
   const button=o.regionalButtons[i],hub=center(button.querySelector('.chapterNo'));
   const pill=button.getBoundingClientRect();
   const lane=button.closest('.mapLane').getBoundingClientRect();
   const pL=(pill.left-root.left)*sx,pR=(pill.right-root.left)*sx,pT=(pill.top-root.top)*sy,pB=(pill.bottom-root.top)*sy;
   const pcx=(pL+pR)/2,pcy=(pT+pB)/2,hw=(pR-pL)/2+8,hh=(pB-pT)/2+8;
   const stars=chapter.nodes.map(n=>{
     let x=hub.x+orbitScale*n.x*1.28,y=hub.y+orbitScale*n.y*.94;
     if(Math.abs(x-pcx)<hw&&Math.abs(y-pcy)<hh){
       const dx=x-pcx||.1,dy=y-pcy||(n.y>=0?.1:-.1);
       const scale=Math.min(hw/Math.abs(dx),hh/Math.abs(dy));
       if(scale>1&&scale<4){x=pcx+dx*scale;y=pcy+dy*scale}
       else y=dy>=0?pB+9:pT-9
     }
     return {x,y,node:n,ink:o.colors.get(dimensionColor(n.a))}
   });
   return {...hub,stars,narrow,slot:i,lane:chapter.lane,color:o.colors.get(chapterColor(i)),
     pillLeft:pL,pillRight:pR,pillTop:pT,pillBottom:pB,
     left:(lane.left-root.left)*sx,right:(lane.right-root.left)*sx,bottom:(lane.bottom-root.top)*sy}
 });
 paintChapters(o)
}
function routeSegment(o,a,b){
 const g=o.gfx;
 const color=g.createLinearGradient(a.x,a.y,b.x,b.y);
 color.addColorStop(0,a.color);color.addColorStop(1,b.color);
 g.strokeStyle=color;g.lineWidth=1.8;g.lineCap='round';g.globalAlpha=.48;
 g.beginPath();
 if(a.lane===b.lane){
   g.moveTo(a.x,a.pillBottom+2);
   const m=(a.pillBottom+b.pillTop)/2;
   g.bezierCurveTo(a.x,m,b.x,m,b.x,b.pillTop-2);g.stroke();
   const dx=b.x-a.x,dy=b.pillTop-a.pillBottom;
   if(dy>22)arrowHead(g,{x:(a.x+b.x)/2,y:m,angle:Math.atan2(dy,dx*.5)},b.color,3.6,3.4)
 }else{
   const sx=a.pillRight+6,ex=b.pillLeft-8,channel=(sx+ex)/2;
   g.moveTo(sx,a.y);
   g.bezierCurveTo(channel,a.y,channel,b.y,ex,b.y);
   g.stroke();
   arrowHead(g,{x:ex+2,y:b.y,angle:0},b.color,4.2,3.4)
 }
}
function paintChapters(o){
 if(!o.hubs?.length)return;
 const g=o.gfx;
 g.clearRect(0,0,o.w,o.h);g.save();
 const starMap=new Map();
 for(const hub of o.hubs)for(const p of hub.stars)starMap.set(p.node.id,{...p,slot:hub.slot});
 // Subtle cross-chapter knowledge bridges connecting actual linked concepts across constellations
 g.lineWidth=1;
 for(const p of starMap.values()){
   for(const [targetId] of p.node.edges){
     const q=starMap.get(targetId);
     if(!q||q.node.n<=p.node.n||q.slot===p.slot)continue;
     const hot=Number(o.highlight??-1)===p.slot||Number(o.highlight??-1)===q.slot||o.chapter?.slot===p.slot||o.chapter?.slot===q.slot;
     if(!hot&&(p.node.n+q.node.n)%4!==0)continue;
     g.globalAlpha=hot?.20:.032;
     g.strokeStyle=hot?p.ink:(o.night?'#6488B8':'#7B96BE');
     const mx=(p.x+q.x)*.5,my=(p.y+q.y)*.5-Math.min(42,Math.abs(q.x-p.x)*.09);
     g.beginPath();g.moveTo(p.x,p.y);g.quadraticCurveTo(mx,my,q.x,q.y);g.stroke()
   }
 }
 for(let i=1;i<o.hubs.length;i++)routeSegment(o,o.hubs[i-1],o.hubs[i]);
 for(const {slot,stars,narrow,x,y,color}of o.hubs){
   if(narrow)continue;
   const lit=Number(o.highlight??-1)===slot||o.chapter?.slot===slot;
   // Delicate orbital aura ring around each constellation hub
   g.globalAlpha=lit?.18:.045;g.strokeStyle=color;g.lineWidth=1;
   g.setLineDash([3,5]);g.beginPath();g.arc(x,y,lit?54:46,0,Math.PI*2);g.stroke();g.setLineDash([]);
   g.lineWidth=1;
   for(const p of stars){
     g.globalAlpha=lit?.28:.08;g.strokeStyle=p.ink;
     const links=stars.filter(q=>q.node.n<p.node.n&&p.node.edges.has(q.node.id));
     g.beginPath();
     for(const q of links){g.moveTo(p.x,p.y);g.lineTo(q.x,q.y)}
     if(!links.length){g.moveTo(p.x,p.y);g.lineTo(x,y)}
     g.stroke()
   }
   for(const p of stars){
     const on=p.node.id===o.starHover;
     const r=on?5.2:clamp(p.node.a.links.length*.18+1.6,2.1,3.6);
     if(on||lit){g.globalAlpha=on?.28:.12;inkPath(g,p.x,p.y,r*2.2,p.ink)}
     g.globalAlpha=lit?.95:.38;inkPath(g,p.x,p.y,r+1,o.surface);
     g.globalAlpha=on||lit?.92:.36;inkPath(g,p.x,p.y,r,p.ink)
   }
 }
 g.restore()
}
