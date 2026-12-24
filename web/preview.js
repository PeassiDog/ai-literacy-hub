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
 if(o.regions||!o.gfx)return;
 const g=o.gfx;
 g.clearRect(0,0,o.w,o.h);
 for(const line of o.lines)if(line.key!==o.hover)strokeEdge(o,line);
 const hot=o.lines.find(line=>line.key===o.hover);
 if(hot)strokeEdge(o,hot)
}

