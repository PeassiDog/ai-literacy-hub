/* Article-specific pictograms. Stable corpus IDs survive all reorderings.
   The symbol is a single ink drawing in its own framework dimension. */
function topicSign(id,{line,path,ring,dot,plot,rand}){
 const A=.85,B=1,W=.68,G=.96,V=.74,tau=Math.PI*2;
 const box=(c,x,y,w,h=w)=>path(c,x,y,x+w,y,x+w,y+h,x,y+h,x,y);
 const arrow=(c,x,y,a,b,r=2.55)=>{
   const angle=Math.atan2(b-y,a-x);
   line(c,x,y,a,b);for(const d of [-.82,.82])line(c,a,b,a-r*Math.cos(angle+d),b-r*Math.sin(angle+d))
 };
 const tip=(c,x,y,w=3)=>path(c,x-w*.57,y,x-w*.17,y+w*.43,x+w*.65,y-w*.57);
 const cross=(c,x,y,r=1.65)=>{line(c,x-r,y-r,x+r,y+r);line(c,x+r,y-r,x-r,y+r)};
 const bars=(c,...data)=>data.forEach(([x,y,h,w])=>line(c,x,y,x,y-h,w||3.3));
 const sign=(c,x,y,s=1)=>{
   ring(c,x,y-2.7*s,2.18*s);ring(c,x,y+4.9*s,4.2*s,180,360,2.85,4*s)
 };
 const lens=(c,x=10,y=10,r=6)=>{ring(c,x,y,r);line(c,x+.72*r,y+.72*r,x+1.4*r,y+1.4*r,4)};
 const paper=(c,x=5,y=3,w=14,h=18)=>{
    path(c,x,y,x+w-4,y,x+w,y+4,x+w,y+h,x,y+h,x,y);
    path(c,x+w-4,y,x+w-4,y+4,x+w,y+4)
 };
 const field=(c,x=12,y=12,r=9)=>{
    for(const a of [-1,1])for(const b of [-1,1])path(c,x+a*(r-4),y+b*r,x+a*r,y+b*r,x+a*r,y+b*(r-4))
 };
 const chat=(c,x,y,w,h)=>path(c,x,y,x+w,y,x+w,y+h,x+5.5,y+h,x+2.4,y+h+2.7,x+2.4,y+h,x,y+h,x,y);
 const shield=(c,x=12,y=12,r=8)=>path(c,x,y-r-1,x+r,y-r*.68,x+r,y,x+r*.64,y+r*.61,x,y+r+1,x-r*.64,y+r*.61,x-r,y,x-r,y-r*.68,x,y-r-1);
 const plus=(c,x,y,d=2)=>{line(c,x-d,y,x+d,y);line(c,x,y-d,x,y+d)};
 const spark=(c,x,y,r=3)=>path(c,x,y-r,x+.28*r,y-.27*r,x+r,y,x+.28*r,y+.27*r,x,y+r,x-.28*r,y+.27*r,x-r,y,x-.28*r,y-.27*r,x,y-r);
 const flags=(c,x,y)=>path(c,x,y+4,x,y-4,x+5,y-4,x+4,y-2,x+5,y,x,y);
 const warn=(c,x=12,y=12)=>{line(c,x,y-3,x,y+1,3.5);dot(c,x,y+4,.68)};
 const question=(c,x=12,y=12,s=1)=>{
   ring(c,x,y-s*2,2.8*s,188,432);
   path(c,x+.86*s,y+.66*s,x,y+1*s,x,y+2*s);dot(c,x,y+4.6*s,.69*s)
 };
 const slats=(c,x,y,n=3,w=6,dy=3)=>{for(let i=0;i<n;i++)line(c,x,y+dy*i,x+w,y+dy*i,2.8)};
 const chip=(c,x=12,y=12,r=5.8)=>{
   box(c,x-r,y-r,2*r);
   for(const s of [-1,1])for(const i of [-1,0,1]){
     const q=i*r*.61;
     line(c,x+s*r,y+q,x+s*(r+2.35),y+q);
     line(c,x+q,y+s*r,x+q,y+s*(r+2.35))
   }
 };
 const clock=(c,x,y,r=7)=>{ring(c,x,y,r);path(c,x,y-r*.61,x,y,x+r*.47,y+r*.15)};
 const play=(c,x,y,r=4)=>path(c,x-r*.6,y-r,x+r,y,x-r*.6,y+r,x-r*.6,y-r);
 const flagLoop=(c,x=12,y=12,r=8)=>{
    ring(c,x,y,r,54,388);
    path(c,x+r*.44,y+r*.32,x+r*.84,y+r*.54,x+r*1.08,y+r*.18)
 };
 const bolt=(c,x,y,s=1)=>path(c,x+s,y-6*s,x-3.4*s,y+.6*s,x,y+.6*s,x-.6*s,y+6*s,x+3.8*s,y-.75*s,x+s,y-.75*s,x+s,y-6*s);
 const wave=(c,x,y,w,h,word='你好',count=12)=>{
   const t=decodeTrack(examples.find(q=>q.word===word&&q.audio)||voiceWaves[0]);
   for(let i=0;i<count;i++){
     const frames=t.slice(Math.floor(i*t.length/count),Math.floor((i+1)*t.length/count));
     const amp=frames.reduce((m,x)=>Math.max(m,...x),0)/255;
     const a=.33+h*amp**2,u=x+i*w/(count-1);
     line(c,u,y-a,u,y+a,2.67)
   }
 };
 const slider=(c,x,y,w,f)=>{line(c,x,y,x+w,y);dot(B,x+f*w,y,1.25)};
 const leaf=(c,x=12,y=12,r=8)=>{
   path(c,x-.7*r,y+.72*r,x-r*.88,y+.12*r,x-.55*r,y-.52*r,x+.86*r,y-r,x+.72*r,y+.16*r,x+.21*r,y+.7*r,x-.7*r,y+.72*r);
   line(c,x-r,y+r,x+.35*r,y-.34*r)
 };
 switch(id){
 case 'u3p-1':chip(A,12,12,6.7);path(B,8.5,14.7,10.5,9.3,12.5,14.7);line(B,9.4,12.8,11.5,12.8);line(B,15.2,9.3,15.2,14.7);return
 case 'u3p-5':line(W,2,13,22,13);for(const x of [4,8,16,20])dot(x<12?A:B,x,13,1.3);line(B,12,6,12,19);return
 case 'u3j-8':for(let j=0;j<10;j++)for(let i=0;i<8;i++)if(writing[0].px[j][i]==='1')dot(B,5+2*i,3+2*j,.91);return
 case 'u3j-11':{
   const st=movieCluster.states[movieCluster.states.length-1].labels;
   movieCluster.pts.forEach(([x,y],i)=>dot([A,B,W][st[i]],3+(x-270)/620*18,4+(y-92)/238*16,.68));return
 }
 case 'u9j-8':for(const row of flowerBallot(5).list)dot(row.kind==='甲'?A:B,12+row.dx*2.9,12-row.dy*2.9,.81);ring(B,12,12,4.2);dot(B,12,12,1);return
 case 'u9j-4':path(W,5,12,12,5,19,12);path(W,14,19,19,12,22,19);for(const [x,y]of [[5,12],[12,5],[19,12],[14,19],[22,19]])dot(B,x,y,1.5);return
 case 'u9h-6':for(let j=-9;j<9;j++)line(A,12+j,18-j*j*.17,13+j,18-(j+1)**2*.17);dot(B,12,18,1.6);return
 case 'u3h-4':chat(A,3,4,18,13);spark(B,12,10.5,4.45);return
 case 'u3h-6':for(let x=3;x<=10;x+=7)box(A,x,9,5.3);arrow(B,16.4,11.6,22,11.6,2.2);return
 case 'u6p-1':chat(A,3,4,18,13);path(B,7,8,10,11,7,14);line(B,13,14,17,14);return
 case 'u3h-1':{
   const columns=[[5,12,19],[3,9,15,21],[12]];
   columns.forEach((col,i)=>col.forEach(y=>{
     for(const v of columns[i+1]||[])line(W,4+i*8,y,12+i*8,v,1.4);
     dot(B,4+i*8,y,1.48)
   }));return
 }
 case 'x01':flagLoop(A);ring(A,12,12,3.65);dot(B,12,12);return;
 case 'u3p-2':ring(A,6.8,7.2,3.1);path(B,13,10,16,6,18,8,21,4);spark(W,12,16.8,4.7);return;
 case 'x02':line(A,4,5,12,5);line(A,8,5,8,12);wave(B,6,16,14,4,'你好',10);return;
 case 'x03':field(A,12,12,8.5);path(B,7,12,8.5,10,8.5,15);box(B,11,10,2.7,5);box(B,16,10,2.7,5);line(B,16,12.5,18.7,12.5);return;
 case 'x04':field(A);box(B,8,7,9,9);ring(A,12.5,11.5,2.3);return;
 case 'x05':chat(A,3,5,18,12);slats(B,6,9,2,7,4);line(B,16,9,18,9);return;
 case 'u9p-5':box(A,9,6,6,12);arrow(W,1.8,12,7,12);arrow(B,17,12,22,12);return;
 case 'u3p-10':field(A,12,12,8.4);tip(G,8.6,12,3.15);line(A,12,7,12,17);cross(B,16.3,12);return;
 case 'x06':for(let j=0;j<6;j++)dot(A,12+9*Math.cos(j*tau/6),12+9*Math.sin(j*tau/6),1.18);question(B);return;
 case 'x07':sign(A,5.5,8,.75);box(A,15,5,6,6);question(B,12,17,.79);return;
 case 'x08':path(A,3,5,21,5,14,13,14,18,10,21,10,13,3,5);tip(B,12,8.5,2.18);return;
 case 'u3p-6':path(A,4,4,12,4,21,13,13,21,4,12,4,4);ring(B,8.3,8.3,1.5);tip(B,13.6,13.7,3.53);return;
 case 'u3j-1':for(const i of [0,1,2]){box(A,4,4+6*i,4);tip(B,16,6+6*i,3.15)}return;
 case 'u3p-9':for(let i=0;i<5;i++)line(A,5,5+3.5*i,19,5+3.5*i,1.68);ring(B,12,12,5,0,360,4);return;
 case 'u3j-4':path(A,3,6,7,6,7,11,12,11,12,16,16,16);arrow(B,16,16,21,16);line(B,17,4,17,12);return;
 case 'x15':path(A,7,6,18,8,11,18,7,6);dot(W,7,6,2.1);dot(B,18,8,2.1);dot(G,11,18,2.1);return;
 case 'u3j-7':{
    const X=x=>3+(x-2.7)*4.4;
    line(W,3,14,21,14);line(A,X(5),5,X(5),20,2.45);
    const x=X(irisLength(113));arrow(B,x,4,x,11);dot(B,x,14,1.14);return
 }
 case 'u3j-9':dot(A,6,6,2);box(B,3.8,15,4.5);line(W,11,12,21,12);for(const x of [11,14.3,17.6,21])line(W,x,10,x,14,2.05);return;
 case 'u3j-13':path(A,5,19,5,9,12,9,12,15,19,15);dot(W,5,19,1.4);flags(B,16,6);return;
 case 'u3j-15':shiftedDigits.forEach((s,j)=>dot(s.ok?A:B,3.6+(j%10)*1.86,6.9+Math.floor(j/10)*2.52,.6));return;
 case 'x09':for(let j=0;j<78;j++){const u=rand();plot(2.9+u*7,6+rand()*12,A,1.88,.51)}path(A,10.4,17.8,14.6,10.6,17,15,19.6,12.6,22,17.8);ring(B,17.5,7,2.67);return;
 case 'x11':lens(A);slats(B,7.2,8.3,2,5.6,3.3);return;
 case 'x12':lens(A);dot(B,9,9,1.3);dot(B,12,11.3,1);dot(A,7.2,12.5,.8);return;
 case 'u3h-7':dot(A,5,5,1.45);dot(B,19,5,1.9);line(A,5,8,12,17,1.8);line(B,19,8,12,17,4.9);dot(B,12,19,1.7);return
 case 'x10':for(let i=0;i<3;i++){const x=5+i*7;dot(W,x,18,1.42);dot(B,x,6,1.42);line(W,x,15,x,9,1.9)}path(A,4,16,12,8,20,16);return;
 case 'u3h-9':path(A,7,4,4,4,4,20,7,20);path(A,17,4,20,4,20,20,17,20);for(const x of [8,12,16])dot(B,x,12,1);return;
 case 'u3h-12':for(let i=0;i<3;i++)slider(A,4,6+6*i,16,[.35,.76,.45][i]);return;
 case 'u3h-14':box(A,2.5,4,13,15);bars(B,[6,15,3],[9,15,8],[12,15,5]);question(W,19.5,10,.9);return
 case 'u3h-15':paper(A,4,3,11,17);lens(B,15,15,4.94);slats(A,6.5,7,1,3.5);return;
 case 'u3h-17':{
    const expected=meanScore(sameBand),actual=actualFraction(sameBand);
    line(W,3.5,20,20.5,20);
    bars(A,[8,18,expected*17,8]);bars(B,[16,18,actual*17,8]);return
 }
 case 'u5p-1':ring(A,11,13,8);ring(A,11,13,4.2);arrow(B,20.6,3.4,11,13);return;
 case 'u5p-4':path(A,8,4,4,4,4,20,8,20);path(A,16,4,20,4,20,20,16,20);tip(B,12,12,6.08);return;
 case 'u6p-4':chat(A,3,4,18,13);tip(B,12,10.5,4.85);return;
 case 'u5j-1':box(A,9,2.6,6,5);line(A,12,7.6,12,12);path(A,4.6,15.5,4.6,12,19.4,12,19.4,15.5);line(A,12,12,12,15.5);for(const x of [4.6,12,19.4])box(B,x-2.1,16,4.2);return;
 case 'u5j-4':box(A,5,4.5,14,16.5);box(W,9,2.7,6,3.6);for(const y of [11,16]){tip(B,9.4,y,2.4);line(W,13,y,16,y)}return;
 case 'u5j-6':sign(A,6,12,.95);chip(B,17.5,12,3.2);line(W,11.5,5,11.5,19,1.8);return;
 case 'u6j-1':arrow(A,4,7,12,7);tip(B,17,7,3.1);box(A,4,14,4);arrow(W,10,16,14,16,1.55);ring(B,18.4,16,2.46);return;
 case 'u6j-3':ring(A,12,12,8.8,95,407);path(A,4.6,19.2,11.4,20.8,9.8,14.7);tip(B,12,11,4);return;
 case 'u6j-6':flagLoop(A,12,12,8.75);play(B,12,12,4.3);return;
 case 'x13':chat(A,2.8,4.5,12.5,8.7);path(B,18,9,21,9,21,17,19,17,19,20,15.5,17,9.4,17);for(const x of [6,9,12])dot(W,x,9,.68);return;
 case 'u5h-1':lens(A);question(B,10,10,.68);return;
 case 'u5h-5':path(A,4,12,9,12,14,6,19,6);path(B,9,12,14,18,19,18);tip(A,18,6,2.94);dot(B,18,18,1.34);return;
 case 'u6h-1':for(const [i,j]of [[0,0],[1,0],[0,1],[1,1]])box(i===1&&j===1?B:A,4+9*i,4+9*j,6.7,6.7);return;
 case 'u6h-3':path(A,4,3.8,12,3.8,8,3.8,8,11);box(B,14,10,7,7);path(B,14,16,17,13,20,16);bars(W,[4,18,3],[7,20,8],[10,18,4]);return;
 case 'u6h-7':box(A,2.5,8,5,8);arrow(W,8.5,12,11.5,12,1.6);box(B,12.5,8,4.5,8);arrow(W,17.8,12,20.5,12,1.6);dot(B,21.4,12,1.2);return;
 case 'u11p-1':ring(A,7,9,4.4);ring(B,17.6,9,3);line(W,3,17,21,17);for(let i=0;i<7;i++)line(W,3+3*i,17,3+3*i,i%3===0?20:18.8);return;
 case 'u7p-1':paper(A);tip(B,12,13,5.55);return;
 case 'u7p-4':for(const i of [0,1,2]){const y=6+6*i;line(i===1?B:A,10,y,20,y);if(i===1)plus(B,5.5,y,1.86);else dot(A,5.5,y,1.01)}return;
 case 'u11p-4':for(const [i,x]of [4,9.3,14.6,20].entries())if(i<3)tip(A,x,12,2.56);else cross(B,x,12,1.7);return
 case 'u7j-1':paper(A,3.8,4,6.55,8);paper(A,13.7,4,6.55,8);path(W,7,14.7,12,18,17,14.7);dot(B,12,18,1.8);return;
 case 'u7j-3':for(let j=0;j<10;j++){j===9?cross(B,19.34,15.15,1.15):dot(A,4.7+(j%5)*3.66,8+Math.floor(j/5)*7.15,1.27)}return;
 case 'u7j-6':slats(A,3,5,3,6,4);path(W,11,5,14,9,11,13);path(B,20,6,17,9,17,12,20,12,20,9,17,9);line(W,6,18,19,18);return;
 case 'u11j-1':paper(A,3,5,8,13);slats(W,5,11,2,4,3);chat(B,13,8,8,6);return;
 case 'u11j-3':field(A,10,12,7.2);dot(A,7.9,10,1.3);dot(A,12.2,14.7,1.1);dot(B,21,12,1.1);return;
 case 'u7h-1':line(W,3,19.4,21,19.4);for(let i=0;i<3;i++)box(i===2?B:A,4+6*i,15-5.22*i,3.8,4.4+5.22*i);return;
 case 'u7h-5':line(W,3,19,21,19);bars(A,[6,17,12.1*.38,6]);bars(B,[12,17,34.7*.38,6],[18,17,.3*.38,6]);return;
 case 'u7h-6':ring(A,12,12,8.5,24,335);ring(A,12,12,5.45,55,369);dot(W,12,12,1.84);dot(B,21.5,8.2,1.12);return;
 case 'u7h-7':field(A);play(A,9,10,4);ring(B,15,15,4.4);tip(B,15,15,2.75);return;
 case 'u7h-10':path(A,4,19,6,13.5,16,3.5,20.5,8,10.5,18,4,19);line(A,13,6.5,17.5,11);line(B,12,20,20,20);return;
 case 'u11h-1':path(A,4,10,8,6,12,9,16,7,20,4);path(B,4,17,8,13,12,16,16,14,20,11);question(W,18,18,.65);return;
 case 'u11h-4':for(let y=4;y<=20;y+=4)for(let x=4;x<=20;x+=4)dot(x<11?B:A,x,y,.71);box(B,2.4,2.4,7.4,19.2);return;
 case 'u11h-7':path(A,12,4,12,20,7,20,17,20);line(A,4,10,20,6);path(B,4,10,1.8,15,6.6,15,4,10);path(B,20,6,17.4,11,22.2,11,20,6);return;
 case 'u1p-1':ring(A,12,12,9);path(B,16,5.8,13.8,13.6,8,18.2,10.2,10.4,16,5.8);return;
 case 'u1p-3':box(A,5,10,14,10);ring(A,12,10,4.65,180,360,3,6.7);dot(B,12,14,1.53);line(B,12,15,12,17.5);return;
 case 'u1p-6':shield(A);tip(B,12,11.5,5.45);return;
 case 'u1j-1':sign(A,12,11,1.48);path(B,3,8,3,16,7,20);path(B,21,8,21,16,17,20);return;
 case 'u1j-3':path(A,11,4,5,4,5,20,11,20);arrow(B,10,12,21,12,4);return;
 case 'u1j-6':ring(A,12,12,9.1);ring(B,12,12,4.2,46,314,3.42);return;
 case 'u1h-1':sign(A,8.5,11,1.15);ring(B,17,15,4.61);tip(B,17,15,2.75);return;
 case 'u1h-4':box(A,4,4,10.8,10.8);path(B,17.8,9,20,9,20,20,9,20,9,17.8);return;
 case 'u1h-7':sign(A,8,11,1.13);path(B,15,5,20,5,20,19,15,19);line(B,14.5,12,20,12);return;
 case 'u4p-1':wave(A,3,12,18,7,'你好',13);return;
 case 'x14':box(A,3.4,6.9,17.2,12.5);line(A,12,3.7,12,6.9);dot(B,12,3.1,1);dot(B,8.5,12,1.15);dot(B,15.5,12,1.15);line(W,9,16.2,15,16.2);return;
 case 'u4p-4':ring(A,5,18,2.26);path(A,7.26,18,14,18,14,12,9,12,9,6,15,6);ring(B,18,6,3);return;
 case 'u4p-5':slats(A,4,6,4,10,4);tip(B,17.6,10,3.2);return;
 case 'u2p-1':dot(A,12,4,1.79);path(A,4,7.5,12,9.4,20,7.5);line(A,12,9,12,13.5);path(B,7,20.7,12,13.5,17,20.7);return;
 case 'u2p-4':chip(A);bolt(B,12,12,.75);return;
 case 'u2p-6':slats(A,3,4,3,17,3);line(B,3,15,10,15);line(B,3,18,10,18);warn(B,16.5,15);return;
 case 'u4j-1':sign(A,6,11,.86);arrow(B,11,9,19,9);arrow(A,19,15,11,15);return;
 case 'u4j-4':arrow(A,6,20,6,4);line(W,11,6,20,6);line(W,11,12,17,12);line(W,11,18,14,18);return;
 case 'u4j-6':chip(A);spark(B,12,12,3.8);return;
 case 'x16':chip(A);for(const x of [9.2,12,14.8])line(B,x,8.5,x,15.5);return;
 case 'u2j-1':for(let j=0;j<3;j++)ring(A,7.6,17,2.5+j*3,220,318);dot(A,7.6,17,1.2);line(W,13.4,5,13.4,19);cross(B,18.2,13,2.6);return;
 case 'u2j-4':clock(A,9,11,6.5);bolt(B,17.4,14,1.14);return;
 case 'u2j-7':for(const y of [4,12,20]){line(A,4,12,18,y);dot(B,18,y,1.65)}dot(W,4,12,1.9);return;
 case 'u2h-1':for(const x of [6.5,17.5]){sign(A,x,9,.88);line(B,x-3.9,17,x+3.9,17);line(B,x-3.9,20,x+3.9,20)}return;
 case 'u2h-3':path(A,8,7,3,12,8,17);path(A,16,7,21,12,16,17);line(B,14.2,4,9.8,20);return;
 case 'u2h-5':leaf(A);ring(B,12,12,10,9,69);ring(B,12,12,10,190,251);return;
 case 'u2h-8':shield(A);box(B,8.6,8,6.8);return;
 case 'u4h-1':path(A,3,19,3,10,8,10,8,5,14,5,14,13,20,13,20,19,3,19);for(const y of [8,11,14,17])dot(B,11,y,.57);return;
 case 'u4h-3':shield(A);ring(B,12,11,3.1);dot(B,12,11,.86);return;
 case 'u4h-6':box(A,3,7,18,12);path(A,8,7,8,4,16,4,16,7);path(B,3,11,12,14,21,11);line(B,12,13.5,12,16.5);return;
 case 'u9p-1':path(A,5,7,12,3,19,7,12,11,5,7);path(B,12,11,12,17,20,17,20,11);arrow(B,20,11,19,9,1.83);arrow(W,12,11,5,18);return;
 case 'u9j-1':field(A,7.2,12,5.6);ring(B,7.2,12,3);arrow(W,13.9,12,17,12,1.5);ring(B,20.3,12,2.04);return;
 case 'u9h-1':{
    const parts=irisStudy.split,colors=[A,G,B];let cursor=2.3;
    for(let i=0;i<3;i++){
       const w=17.4*parts[i].length/irisMM.length;
       box(colors[i],cursor,6.5,w,11);cursor+=w+1
    }
    return
 }
 case 'u9h-7':{
    const x=i=>3+i*1.8,y=v=>3.2+(v-93)*.088;
    for(let j=0;j<10;j++)line(B,x(j),y(curves.ys[j]),x(j+1),y(curves.ys[j+1]),2.2);
    for(let j=0;j<80;j++)line(A,x(j/8),y(curves.fit(j/8)),x((j+1)/8),y(curves.fit((j+1)/8)),2.8);
    return
 }
 case 'u9h-9':{
    const counts=confusionCounts(.5);
    counts.forEach((n,i)=>dot(i===0||i===3?A:B,7.5+(i%2)*9,7.5+Math.floor(i/2)*9,Math.sqrt(n)*.72));
    return
 }
 case 'u9h-13':{
    const x=v=>3.4+17.2*v;
    line(W,3.1,14,20.9,14);line(B,x(.5),6,x(.5),19);dot(A,x(testScores[12]),14,1.56);return
 }
 case 'u9h-14':{
    const rows=shiftedDigits.filter(v=>v.truth===2);
    rows.forEach(s=>dot(s.ok?A:B,12+s.dx*3.76,12+s.dy*3.76,.99));return
 }
 case 'u10p-1':for(const i of [0,1,2,3]){const x=12+7*Math.cos(tau*i/4),y=12+7*Math.sin(tau*i/4);line(W,12,12,x,y);box(A,x-1.87,y-1.87,3.74)}
    dot(B,12,12,1.6);return;
 case 'u10j-1':for(let i=0;i<4;i++){const y=5+i*4.67;for(let j=0;j<4;j++)dot(A,3.2+j*2.3,y,.64);arrow(W,12,y,16,y,1.65);dot(B,20,y,1.2)}return;
 case 'u10j-5':ring(A,12,12,8,198,347);path(A,16.6,8.6,20.1,10.3,21.4,6.6);ring(B,12,12,8,18,167);path(B,7.4,15.4,3.9,13.7,2.6,17.4);dot(W,12,12,2.18);return;
 case 'u10j-6':dot(A,4,12,2);arrow(A,7,12,11,12,1.7);ring(B,13.8,12,2.03);ring(W,14,12,5,290,430);ring(W,14,12,8,290,430);return;
 case 'u10h-1':box(A,4,13,5.7,5.7);box(A,4,5,5.7,5.7);plus(W,12.4,12,1.46);box(B,15.8,5,5.5,13.7);return;
 case 'u10h-5':clock(A,10,10,7.5);leaf(B,16,16,5.9);return;
 case 'u8p-1':line(A,6,4,6,20);for(const y of [5,12,19]){dot(B,6,y,1.48);line(W,11,y,19,y)}return;
 case 'u8p-4':arrow(B,19,6,5,6);line(A,4,14,20,14);for(let i=0;i<3;i++)dot(A,4+i*5,14,1.28);cross(B,19,14,2);return;
 case 'u8j-1':for(let i=0;i<4;i++){const x=4.7+4.9*i;dot(W,x,7,1.26);if(i<3)dot(A,x,16,1.26);else cross(B,x,16)}return;
 case 'u8j-4':slider(A,4,7,16,.5);slider(A,4,17,16,.7);return;
 case 'u8h-1':field(A,10,10,7.3);path(B,11.5,14,17.5,20,17.5,15.7);line(B,17.5,20,13,20);return;
 case 'u8h-6':box(A,3,7,6,9);arrow(W,10.5,11.5,14.1,11.5,1.6);ring(B,18.7,11.5,3.64);return;
 case 'u12p-1':question(A,6.8,12,1.1);arrow(W,10.9,12,14.4,12,1.58);spark(B,18.5,12,3.53);return;
 case 'u12p-4':box(A,3.4,4,7,6);box(A,13.6,14,7,6);path(B,6.9,10,6.9,17,12,17);arrow(B,6.9,17,12,17,2.14);return;
 case 'u12j-1':ring(A,12,9.5,6.75,116,424);path(A,9,15.6,9.5,17.4,14.5,17.4,15,15.6);line(B,10.3,20.7,13.7,20.7);spark(B,12,9.3,3.66);return;
 case 'u12j-5':box(A,4.5,3.5,15,17);line(A,4.5,7,19.5,7);play(B,12.4,13.6,3.8);return;
 case 'u12h-1':path(A,4,12,10,6,17,6,21,12);path(B,4,12,10,18,17,18,21,12);dot(W,4,12,1.66);dot(W,21,12,1.66);return;
 case 'u12h-5':dot(A,6.5,12,1.4);ring(A,6.5,12,4.4);arrow(W,12,12,15,12,1.5);for(let i=0;i<3;i++)for(let j=0;j<3;j++)dot(B,16.6+i*2.4,9.6+j*2.4,.77);return;
 case 'x17':flagLoop(B,10,12,6.5);flags(A,17.5,12);return;
 case 'x18':box(A,3,9,4.5,6);arrow(W,8,12,10.5,12,1.5);box(A,11,8,4.5,8);arrow(B,16,12,18.5,12,1.5);spark(B,20.5,12,2.6);return;
 case 'x19':ring(A,7,12,4.5);dot(A,7,12,1.3);path(B,14,6,14,18,20,18,20,11);dot(B,20,9,1.3);return;
 case 'x20':for(let i=0;i<3;i++)for(let j=0;j<3;j++)dot(i===2&&j===2?B:A,6+i*6,6+j*6,i===2&&j===2?2.1:1.3);return;
 case 'x21':lens(A,8.5,10,4.8);slats(W,15,8,3,6,3.2);tip(B,18,18,3.6);return;
 case 'x22':box(A,4,5,11,10);ring(B,16,15,4.2);line(B,19,18,21.5,20.5,2.4);return;
 case 'x23':chat(A,3,5,9,8);chat(B,12,10,9,8);return;
 case 'x24':paper(A,4,3,12,17);cross(B,17,16,3);return;
 case 'x25':wave(A,3,11,10,5);shield(B,17,13,5);return;
 case 'x26':chat(A,3,5,10,9);shield(B,16.5,14,5.2);return;
 case 'x27':paper(A,4,3,13,18);tip(B,11,13,4.2);return;
 case 'x28':box(A,3.5,5,11,14);tip(B,16,14,4.4);return;
 case 'x29':bars(A,[5,19,8,2.8],[10,19,13,2.8],[15,19,10,2.8],[20,19,15,2.8]);return;
 default:chip(A)
 }
}


