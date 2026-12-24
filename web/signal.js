/* Three-class teaching example. Match log-spectral patterns using a monotone alignment.
   The score averages cosine similarity along the alignment with a small penalty for stretched rows. */
const decodeTrack=s=>{const a=Uint8Array.from(atob(s.bins),c=>c.charCodeAt(0));return Array.from({length:s.frames},(_,i)=>a.slice(i*s.q,(i+1)*s.q))};
function compareTracks(a,b,alignment){
 const cost=Array.from({length:a.length+1},()=>new Float64Array(b.length+1).fill(Infinity));
 cost[0][0]=0;
 const prev=alignment?cost.map(row=>new Uint8Array(row.length)):null;
 const lengths=cost.map(r=>new Int32Array(r.length));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  let x=0,y=0,xy=0;
  for(let k=0;k<a[0].length;k++){const p=a[i-1][k],q=b[j-1][k];x+=p*p;y+=q*q;xy+=p*q}
  const sim=x&&y?xy/Math.sqrt(x*y):0;
  let m=i-1,n=j-1;
  if(cost[i-1][j]+.025<cost[m][n])n=j;
  if(cost[i][j-1]+.025<cost[m][n]+(n===j?.025:0)){m=i;n=j-1}
  if(prev)prev[i][j]=m===i?1:n===j?2:0;
  cost[i][j]=cost[m][n]+(m===i||n===j?.025:0)+1-sim;lengths[i][j]=1+lengths[m][n]
 }
 if(alignment){
  let i=a.length,j=b.length;
  while(i&&j){alignment.unshift([i-1,j-1]);const q=prev[i][j];if(q!==1)i--;if(q!==2)j--}
 }
 return 1-cost[a.length][b.length]/lengths[a.length][b.length]
}
function analyseSignals(){
const voiceWaves=takeData("signals");
const templates=voiceWaves.filter(t=>!t.speed&&t.voice===0).map(t=>({...t,track:decodeTrack(t)}));
const examples=voiceWaves.filter(t=>t.speed).map(s=>{
 const track=decodeTrack(s),alignment=templates.map(()=>[]);let scores=templates.map((t,j)=>compareTracks(track,t.track,alignment[j]));
 const win=scores.indexOf(Math.max(...scores));
 return {...s,track,scores,alignment,win,guess:templates[win].word}
});
// Keep the audible clips after the internal cross-checks, in display order.
examples.sort((a,b)=>Number(!!a.audio)-Number(!!b.audio)||['你好','谢谢','再见','早安'].indexOf(a.word)-['你好','谢谢','再见','早安'].indexOf(b.word));
return {examples,templates,voiceWaves}
}
let voiceData,activeSignal=3;
function signals(){return voiceData||(voiceData=analyseSignals())}
