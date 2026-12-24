const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>(t=clamp(t),t*t*(3-2*t)),seg=(t,a,b)=>ease((t-a)/(b-a)),r2=a=>Math.round(a*100)/100;
