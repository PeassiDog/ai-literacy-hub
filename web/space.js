// The ten chapter groups and all relationships share the same article objects.
const universeByID=new Map(articles.map((a,n)=>{
 const node={id:a.id,group:sections.indexOf(a.section),n,a};
 onceField(node,'edges',()=>new Map(a.links.map(link=>[link[0],link])));
 return [a.id,node]
}));
const chapterPoints=DATA.chapters.map(({name,lane,guide},slot)=>{
 const nodes=Array.from(universeByID.values()).filter(n=>n.group===slot);
 return {slot,label:name,lane,guide,nodes}
});
const routes=new Map();
function shortestJourney(from,to){
 if(!universeByID.has(from)||!universeByID.has(to))return [];
 if(!routes.has(from)){
   const found=new Map([[from,[from]]]);
   for(const [id,prefix] of found){
     for(const [key] of clusterChoices(U[id]))if(!found.has(key))found.set(key,[...prefix,key])
   }
   if(routes.size>=8)routes.delete(routes.keys().next().value);
   routes.set(from,found)
 }
 return routes.get(from).get(to)||[]
}

/* A pose consists of the point at the centre of the viewport, relative to
   its dimensions, and a zoom factor. It survives a change of orientation. */
const cameraFields=['x','y','k'];
const frameTopic=()=>({x:0,y:0,k:1});
function cameraLimit(c){
 return {x:clamp(c.x,-.51,.51),y:clamp(c.y,-.51,.51),k:clamp(c.k,.72,3.6)}
}
function restorePose(o,c){
 return c&&cameraFields.every(k=>Number.isFinite(c[k]))?cameraLimit(c):frameTopic()
}
function zoomAt(o,c,anchor,p,k){
 k=clamp(k,.72,3.6);
 return cameraLimit({
   x:c.x+(anchor.x/o.w-.5)/c.k-(p.x/o.w-.5)/k,
   y:c.y+(anchor.y/o.h-.5)/c.k-(p.y/o.h-.5)/k,k
 })
}
function mapTransform(o){
 const {cam:c,w,h}=o;
 const x=w*(.5-(.5+c.x)*c.k),y=h*(.5-(.5+c.y)*c.k);
 o.world.style.transform=c.k===1&&!x&&!y?'none':'translate('+x+'px,'+y+'px) scale('+c.k+')';
 o.wrapper.querySelector('.mapMinus').disabled=c.k<=.72;
 o.wrapper.querySelector('.mapPlus').disabled=c.k>=3.6
}
function viewPoint(o,p){
 const {w,h,cam:c}=o;
 return {x:(p.x-w*.5-c.x*w)*c.k+w*.5,y:(p.y-h*.5-c.y*h)*c.k+h*.5}
}
function worldPoint(o,p){
 const {w,h,cam:c}=o;
 return {x:(p.x-w*.5)/c.k+w*(.5+c.x),y:(p.y-h*.5)/c.k+h*(.5+c.y)}
}

/* Solve the cubic used by the shared CSS easing token. Canvas paths and
   HTML labels follow precisely the same clock, even on an interrupted move. */
function mapEasing(curve){
 const [x1,y1,x2,y2]=curve.match(/[.\d]+/g).map(Number);
 const cubic=(t,a,b)=>3*(1-t)*t*((1-t)*a+t*b)+t*t*t;
 return x=>{
   if(x<=0||x>=1)return clamp(x);
   let lo=0,hi=1;
   for(let i=0;i<14;i++){
     const t=(lo+hi)/2;
     if(cubic(t,x1,x2)<x)lo=t;else hi=t
   }
   return cubic((lo+hi)/2,y1,y2)
 }
}
const orbitEase=mapEasing(transitions.move);
function stopFlight(o){
 if(!o.flight)return;
 cancelAnimationFrame(o.flight.frame);o.flight=null
}
function finishBounce(o){
 const b=o.bounce;if(!b)return;
 cancelAnimationFrame(b.frame);o.bounce=null;
 if(b.old)o.manual.set(b.key,b.old);else o.manual.delete(b.key);
 placeLocalMap(o)
}
function animateMap(o,field,state,duration,update){
 const start=performance.now();
 o[field]=state;
 function move(t){
   if(o!==orbitView||o[field]!==state)return;
   const v=reducedMap()?1:clamp((t-start)/duration);
   update(orbitEase(v));
   if(v<1)state.frame=requestAnimationFrame(move);
   else{o[field]=null;saveCamera(o)}
 }
 move(start)
}
function toCamera(o,dest,instant=false){
 stopFlight(o);clearPointer(o);
 const start={...o.cam};dest=cameraLimit(dest);
 if(instant||reducedMap()||cameraFields.every(k=>Math.abs(start[k]-dest[k])<.0001)){
   o.cam=dest;mapTransform(o);saveCamera(o);return
 }
 animateMap(o,'flight',{dest},transitions.travel,v=>{
   for(const key of cameraFields)o.cam[key]=mix(start[key],dest[key],v);
   mapTransform(o)
 })
}
