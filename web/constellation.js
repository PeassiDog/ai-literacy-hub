/* Local map: a readable fan on each side, ordered by relation. The mobile
   layout puts the label inside the endpoint so none need to be discarded. */
const mapRect=(x,y,w,h)=>({x,y,w,h,l:x-w/2,t:y-h/2,r:x+w/2,b:y+h/2});
const mapOverlap=(a,b,gap=0)=>a.l<b.r+gap&&a.r+gap>b.l&&a.t<b.b+gap&&a.b+gap>b.t;
function setMapBox(el,box){
 el.style.translate=r2(box.l)+'px '+r2(box.t)+'px'
}
function splitNeighbours(a){
 const links=clusterChoices(a),before=[],next=[],related=[];
 for(const link of links)({before,next,related})[link[1]].push(link);
 const left=before.length>next.length?Math.ceil(links.length/2):Math.floor(links.length/2);
 const sorted=before.concat(related,next.slice().reverse());
 return [sorted.slice(0,left),sorted.slice(left).reverse()]
}
function mountLocalMap(o){
 const focus=o.point;
 o.sides=splitNeighbours(o.a);
 o.sites=new Map();
 o.names.replaceChildren();
 const make=(node,link)=>{
   const base=!link,[id,kind,reason,,label]=link||[node.id];
   const el=document.createElement('button');
   el.type='button';el.className='starLabel '+(base?'selectedTopic':'linkedTopic');
   el.dataset.key=id;el.dataset.act='focusConcept:'+id;
   el.style.cssText=mapInk(dimensionColor(node.a));
   el.innerHTML=topicMark(node.a)+'<b>'+esc(node.a.title)+'</b>';
   if(base)el.setAttribute('aria-current','true');
   if(reason)el.setAttribute('aria-description',reason);
   const site={id,node,el,base,link};
   if(link){
     const tag=document.createElement('span');
     tag.className='verbTag';tag.dataset.key=id;tag.dataset.kind=kind;tag.textContent=label;
     site.tag=tag;
     el.setAttribute('aria-label',node.a.title+' · '+label);
     el.classList.toggle('lastTopic',id===o.previous?.id)
   }
   o.sites.set(id,site);o.names.append(el)
 };
 make(focus);
 for(const side of o.sides)for(const link of side)make(universeByID.get(link[0]),link);
 o.tags=Array.from(o.sites.values(),s=>s.tag).filter(Boolean)
}
function arrangeLocalMap(o){
 const {w,h,sides}=o;
 const narrow=w<690||h<360;
 o.inlineTags=narrow;
 o.names.classList.toggle('compactMap',narrow);
 if(narrow){
   const width=clamp(Math.floor((w-28)*.305),92,162);
   o.names.style.setProperty('--neighbor-width',width+'px');
   o.names.style.setProperty('--focus-width',Math.min(162,Math.max(72,w-2*width-38))+'px')
 }else{
   o.names.style.setProperty('--neighbor-width',Math.min(248,Math.floor(w*.22))+'px');
   o.names.style.setProperty('--focus-width',Math.min(240,Math.floor(w*.245))+'px')
 }
 for(const {el,tag}of o.sites.values()){
   if(!tag)continue;
   const container=narrow?el:o.names;
   if(container!==tag.parentElement)container.append(tag)
 }
 for(const p of o.sites.values()){
   p.w=p.el.offsetWidth;p.h=p.el.offsetHeight;
   if(p.tag){p.tw=p.tag.offsetWidth;p.th=p.tag.offsetHeight}
 }
 const core=o.sites.get(o.point.id);
 core.home={x:w*.5,y:h*.5};
 for(const [s,links]of sides.entries()){
   const nodes=links.map(([id])=>o.sites.get(id));
   const maxHeight=Math.max(...nodes.map(p=>p.h));
   const maxWidth=Math.max(...nodes.map(p=>p.w));
   const outerX=w/2-maxWidth/2-(narrow?5:clamp(w*.044,20,82));
   const outerY=h/2-maxHeight/2-(narrow?6:clamp(h*.072,16,92));
   const extent=Math.min(outerY,h*(links.length===2?.27:links.length===3?.34:.48));
   for(const [i,p]of nodes.entries()){
     const t=links.length===1?0:i*2/(links.length-1)-1;
     const inset=narrow?0:Math.min(outerX*.44,Math.max(0,extent*.64))*t*t;
     p.home={x:w*.5+(s?1:-1)*(outerX-inset),y:h*.5+t*extent}
   }
 }
 placeLocalMap(o)
}
function placeLocalMap(o){
 if(o.regions||!o.sites?.size)return;
 const boxes=[];
 for(const p of o.sites.values()){
   const manual=o.manual.get(p.id);
   const {x,y}=manual?{x:manual.x*o.w,y:manual.y*o.h}:p.home;
   p.box=mapRect(x,y,p.w,p.h);boxes.push(p.box);
   setMapBox(p.el,p.box)
 }
 const focus=o.sites.get(o.point.id);
 o.lines=[];
 for(const p of o.sites.values()){
   if(!p.link)continue;
   const others=[...o.sites.values()].filter(s=>s!==focus&&s!==p).map(s=>s.box);
  const edge=makeEdge(focus,p,others);
   o.lines.push(edge);
   if(edge.arrow)boxes.push(mapRect(edge.arrow.x,edge.arrow.y,15,15))
 }
 if(!o.inlineTags){
   for(const edge of o.lines.slice().sort((a,b)=>a.distance-b.distance)){
     const site=edge.neighbor;
     const slot=findVerbBox(o,edge,boxes);
     edge.labelBox=slot;boxes.push(slot);
     setMapBox(site.tag,slot)
   }
 }
 o.labelBoxes=boxes;o.verbCount=o.lines.length;
 paintNetwork(o)
}
/* A sunflower spiral explores the free area about the ideal attachment.
   Prefer the same edge, then use a short leader if the line is obstructed. */
function findVerbBox(o,edge,occupied){
 const {tw,th}=edge.neighbor;
 const ideal=edge.kind==='next'?.345:.5;
 const target=arcPoint(edge,ideal);
 let best=null,score=Infinity;
 for(let j=0;j<720;j++){
   const angle=j*2.39996323,r=6.5*Math.sqrt(j);
   if(best&&r>score+8)break;
   const x=target.x+Math.cos(angle)*r,y=target.y+Math.sin(angle)*r;
   const box=mapRect(x,y,tw,th);
   if(box.l<4||box.t<4||box.r>o.w-4||box.b>o.h-4||occupied.some(other=>mapOverlap(box,other,5)))continue;
   let loss=r;
   for(const line of o.lines){
     if(line===edge)continue;
     const near=closestOnEdge(line,box);
     if(mapOverlap(mapRect(near.x,near.y,4,4),box,3))loss+=54
   }
   const gap=closestOnEdge(edge,box);
   loss+=Math.max(0,Math.hypot(gap.x-x,gap.y-y)-th*.4)*1.6;
   if(loss<score){score=loss;best=box}
   if(score===0)break
 }
 if(!best){
   // A user may have moved several topics into the same corner.
   for(let y=th/2+5;y<o.h-th/2;y+=6)for(let x=tw/2+5;x<o.w-tw/2;x+=8){
     const box=mapRect(x,y,tw,th),loss=Math.hypot(x-target.x,y-target.y);
     if(loss<score&&!occupied.some(other=>mapOverlap(box,other,3))){score=loss;best=box}
   }
 }
 return best||mapRect(target.x,target.y,tw,th)
}
function chooseMapPoint(o,key){
 if(!key||o!==orbitView)return;
 if(o.peek)retirePaper();
 if(o.chapter){enterFromChapter(key);return}
 if(key===o.point.id){cameraAction('mapHome');return}
 enterOrbit(key)
}
/* Pointer and keyboard input share one pose. A wheel tick and a pinch both
   keep the world point beneath the pointer fixed, without an easing delay. */
function wireMap(o){
 const view=o.viewport,pointers=o.pointers;
 const where=e=>{const r=view.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 const pick=(e,p)=>{
   if(o.regions)return null;
   const button=e.target.closest('[data-key]');
   if(button)return button.dataset.key;
   const q=worldPoint(o,p),radius=e.pointerType==='touch'?10:5;
   let best=radius,key=null;
   for(const line of o.lines){
     const z=closestOnEdge(line,q),d=Math.hypot(z.x-q.x,z.y-q.y);
     if(d<best){best=d;key=line.key}
   }
   return key
 };
 function gesture(){
   if(pointers.size!==2)return null;
   const [a,b]=pointers.values();
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
 }
 function hover(e){
   if(!hoverGraph.matches||e.pointerType!=='mouse'||o.flight)return;
   if(o.regions){
     const slot=e.target.closest('.sectionPoint')?.dataset.group;
     if(o.highlight!==slot){o.highlight=slot;paintChapters(o)}
     return
   }
   const key=pick(e,where(e));
   view.classList.toggle('validHit',!!key);
   if(!o.pinned)setMapHover(o,key===o.point.id?null:key)
 }
 view.addEventListener('pointerdown',e=>{
   if(o.wrapper.classList.contains('mobilePanorama'))return;
   if(e.button>=2||pointers.size>=2)return;
   stopFlight(o);finishBounce(o);
   const p=where(e),key=pick(e,p),label=e.target.closest('.starLabel');
   const pressed=e.target.closest('.verbTag');
   if(pointers.size===1&&o.drag?.node&&o.drag.moved)releaseNode(o,o.drag,true);
   pointers.set(e.pointerId,p);
   const node=label&&!pressed&&!e.shiftKey&&!e.button&&pointers.size===1?o.sites.get(key):null;
   o.drag={p,key,node,pressed:!!pressed,slot:e.target.closest('.sectionPoint')?.dataset.group,
     cam:{...o.cam},old:o.manual.get(key),id:key,anchor:node?.box,moved:pointers.size>1,pinch:gesture()};
   try{view.setPointerCapture(e.pointerId)}catch{}
 });
 view.addEventListener('pointermove',e=>{
   const d=o.drag;
   if(!d){hover(e);return}
   if(!pointers.has(e.pointerId))return;
   const p=where(e),dx=p.x-d.p.x,dy=p.y-d.p.y;
   pointers.set(e.pointerId,p);
   if(!d.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?8:4))return;
   d.moved=true;view.classList.add('moving');clearPointer(o);
   const g=gesture();
   if(g&&d.pinch){
     o.cam=zoomAt(o,d.cam,d.pinch,g,d.cam.k*g.dist/d.pinch.dist);mapTransform(o)
   }else if(d.node){
     const {w,h}=o;
     o.manual.set(d.key,{
       x:clamp((d.anchor.x+dx/o.cam.k)/w,d.node.w/(2*w),1-d.node.w/(2*w)),
       y:clamp((d.anchor.y+dy/o.cam.k)/h,d.node.h/(2*h),1-d.node.h/(2*h))
     });
     placeLocalMap(o)
   }else{
     o.cam=zoomAt(o,d.cam,d.p,p,d.cam.k);mapTransform(o)
   }
 });
 function release(e){
   if(!pointers.has(e.pointerId)||!o.drag)return;
   const d=o.drag;
   pointers.delete(e.pointerId);
   if(pointers.size===1){
     o.drag={moved:true,p:[...pointers.values()][0],cam:{...o.cam}};return
   }
   o.drag=null;view.classList.remove('moving');
   if(d.moved){
     if(d.node){
       if(e.type==='pointerup')finishPoint(o,d);else releaseNode(o,d,true)
     }
     saveCamera(o);return
   }
   if(e.type!=='pointerup')return;
   if(!$('#matches').hidden)endSearch();
   if(d.slot!=null){openMapSection(+d.slot);return}
   if(d.pressed){
     o.pinned=o.pinned===d.key?null:d.key;
     setMapHover(o,o.pinned);return
   }
   clearPointer(o);
   if(d.key)chooseMapPoint(o,d.key)
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(event,release);
 view.addEventListener('click',e=>{
   if(o.wrapper.classList.contains('mobilePanorama'))return;
   if(e.detail){e.preventDefault();e.stopPropagation()}
 },true);
 view.addEventListener('pointerleave',()=>{
   if(o.drag||o.pinned)return;
   view.classList.remove('validHit');
   if(o.regions){o.highlight=null;paintChapters(o)}
   else setMapHover(o,null)
 });
 view.addEventListener('wheel',e=>{
   if(o.drag||o.wrapper.classList.contains('mobilePanorama'))return;
   e.preventDefault();stopFlight(o);clearPointer(o);
   const p=where(e),dy=e.deltaMode===1?e.deltaY*17:e.deltaY;
   o.cam=zoomAt(o,o.cam,p,p,o.cam.k*Math.exp(-clamp(dy,-380,380)*.0019));mapTransform(o);saveCamera(o)
 },{passive:false});
 o.host.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||o.peek)return;
   const k=e.key;
   if(k==='Escape'&&(o.pinned||o.drag)){
     e.stopPropagation();e.preventDefault();
     const d=o.drag;clearPointer(o);
     if(d){
       if(d.node)releaseNode(o,d,true);else{o.cam=d.cam;mapTransform(o)}
       o.drag=null;pointers.clear();view.classList.remove('moving')
     }
     return
   }
   if(e.target!==o.host&&e.target!==view&&!e.target.closest('.starLabel,.sectionPoint'))return;
   if(['=','+','-','_','Home','0'].includes(k)){
     e.preventDefault();
     cameraAction(k==='Home'?'mapHome':k==='0'?'mapOverview':'zoomGraph',k==='-'||k==='_'?-1:1);return
   }
   const turn={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[k];
   if(turn){
     e.preventDefault();stopFlight(o);clearPointer(o);
     o.cam=cameraLimit({...o.cam,x:o.cam.x+turn[0]*54/o.w/o.cam.k,y:o.cam.y+turn[1]*54/o.h/o.cam.k});
     mapTransform(o);saveCamera(o)
   }
 });
 o.names.addEventListener('focusin',e=>{
   if(e.target.matches(':focus-visible'))setMapHover(o,e.target.dataset.key)
 });
 o.names.addEventListener('focusout',()=>{if(!o.pinned)setMapHover(o,null)});
 const spot=e=>{o.pinned=null;setMapHover(o,e.target.closest('[data-rel]')?.dataset.rel||null)};
 o.dock.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&hoverGraph.matches)spot(e)});
 o.dock.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))spot(e)});
 o.dock.addEventListener('pointerleave',()=>{if(!o.pinned)setMapHover(o,null)});
 o.dock.addEventListener('focusout',()=>setMapHover(o,null));
 o.dock.addEventListener('scroll',()=>saveCamera(o));o.host.addEventListener('scroll',()=>saveCamera(o))
}
function releaseNode(o,d,instant=false){
 const key=d.id,p=o.sites.get(key),start=o.manual.get(key);
 if(!start||!p)return;
 const back=d.old||{x:p.home.x/o.w,y:p.home.y/o.h};
 function reset(){
   if(d.old)o.manual.set(key,d.old);else o.manual.delete(key)
 }
 if(instant||reducedMap()){reset();placeLocalMap(o);return}
 animateMap(o,'bounce',{key,old:d.old},transitions.change,v=>{
   if(v===1)reset();
   else o.manual.set(key,{x:mix(start.x,back.x,v),y:mix(start.y,back.y,v)});
   placeLocalMap(o)
 })
}
function finishPoint(o,d){
 const moved=d.node.box;
 for(const site of o.sites.values()){
   if(site!==d.node&&mapOverlap(moved,site.box,10)){
     releaseNode(o,d);toast('距离相邻概念太近，已自动放回原位');return
   }
 }
 o.moves.push({id:d.id,old:d.old});if(o.moves.length>48)o.moves.shift();
 o.host.querySelector('.mapUndo').hidden=false
}
