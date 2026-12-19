/* SVG primitives share the same 24-unit grid and use the label's currentColor.
   A symbol is cached only once, independently of the active theme. */
const mapMarks=new Map();
function topicMark(a){
 if(mapMarks.has(a.id))return mapMarks.get(a.id);
 let seed=[...a.id].reduce((v,c)=>31*v+c.charCodeAt(0),0),data='';
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const stroke=(c,d,s=2.9)=>{data+='<path opacity="'+c+'" d="'+d+'" stroke-width="'+r2(s*.6)+'"/>'};
 const line=(c,x,y,u,v,s)=>stroke(c,'M'+r2(x)+' '+r2(y)+'L'+r2(u)+' '+r2(v),s);
 const path=(c,...xy)=>stroke(c,'M'+xy.map(r2).join(' '));
 const dot=(c,x,y,r=1)=>{data+='<circle opacity="'+c+'" cx="'+r2(x)+'" cy="'+r2(y)+'" r="'+r2(r)+'" stroke="none" fill="currentColor"/>'};
 const plot=(x,y,c,s)=>dot(c,x,y,s*.27);
 function ring(c,x,y,r,start=0,end=360,s=2.68,h=r){
   if(end-start>=360){
     data+='<ellipse opacity="'+c+'" cx="'+r2(x)+'" cy="'+r2(y)+'" rx="'+r2(r)+'" ry="'+r2(h)+'" stroke-width="'+r2(s*.6)+'"/>';
     return
   }
   const point=deg=>r2(x+Math.cos(deg*Math.PI/180)*r)+' '+r2(y+Math.sin(deg*Math.PI/180)*h);
   stroke(c,'M'+point(start)+'A'+r+' '+h+' 0 '+Number(end-start>180)+' 1 '+point(end),s)
 }
 topicSign(a.id,{line,path,ring,dot,plot,rand});
 const svg='<svg class="mapGlyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'+data+'</svg>';
 mapMarks.set(a.id,svg);return svg
}
