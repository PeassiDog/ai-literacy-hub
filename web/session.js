const storage='ai.handbook.v2.';
function remember(k,v){try{localStorage.setItem(storage+k,JSON.stringify(v));return true}catch{return false}}
function recall(k,fallback){
 try{
   const value=JSON.parse(localStorage.getItem(storage+k));if(value==null)return fallback;
   // Old copies share settings. Keep valid entries, ignore a damaged field.
   if(k==='tone')return ['auto','day','night'].includes(value)?value:fallback;
   if(k==='current')return typeof value==='string'&&U[value]?value:fallback;
   if(k==='stars')return Array.isArray(value)?value.filter(t=>typeof t==='string'&&(U[t]||W[t])):fallback;
   if(k==='visited')return Array.isArray(value)?value.filter(t=>typeof t==='string'&&U[t]):fallback;
   if(k==='recent')return Array.isArray(value)?value.filter(x=>x&&typeof x==='object'&&(x.t==='a'&&U[x.id]||x.t==='w'&&W[x.id])).slice(0,6):fallback;
   if(!value||typeof value!=='object'||Array.isArray(value))return fallback;
   if(k==='place'){
     if(value.version!==4||!U[value.key]||!['read','explore','films','atlas','stars','docs','dict'].includes(value.page))return fallback;
     if(!Array.isArray(value.travel))value.travel=[value.key];
     if(!Array.isArray(value.open))value.open=[];
     if(!Number.isInteger(value.bookIndex)||!books[value.bookIndex])value.bookIndex=0;
     if(!Number.isFinite(value.y))value.y=0;
     if(value.section&&!sections.includes(value.section))value.section=U[value.key].section;
     if(value.railTab!=='dict')value.railTab='index';
     if(value.word&&W[value.word]?.unit!==value.key)value.word='';
     if(value.quick&&!W[value.quick])value.quick='';
     if(value.cited&&typeof value.cited!=='string')value.cited='';
     if(value.film){
       const f=value.film;
       if(typeof f!=='object'||!Number.isFinite(f.time)||typeof f.cover!=='boolean')value.film=null;
       else f.signal=Number.isInteger(f.signal)&&f.signal>=3&&f.signal<=6?f.signal:3
     }
   }
   if(k==='times')return Object.fromEntries(Object.entries(value).filter(([id,a])=>U[id]?.animation&&a&&Number.isFinite(a.time)&&typeof a.cover==='boolean').map(([id,a])=>[id,{time:a.time,cover:a.cover,signal:Number.isInteger(a.signal)&&a.signal>=3&&a.signal<=6?a.signal:3}]));
   return value
 }catch{return fallback}
}
function toast(s,undo=''){
 const el=$('#status');clearTimeout(toast.timer);el.hidden=false;el.innerHTML=esc(s)+(undo?btn(undo,'撤销'):'');arrive(el,4);countDown()
}
const landscapeFilm=matchMedia('(min-width: 540px) and (max-height: 530px)');
const compactFilm=()=>innerWidth<=820||landscapeFilm.matches;
const urlKey=()=>{try{return decodeURIComponent(location.hash.substring(1))}catch{return ''}};
const resolve=k=>U[k]||U[W[k]?.unit]||U[names[k]?.unit];
let article=resolve(urlKey())||resolve(recall('current',''))||articles[0],page='read';
let glossary=W[urlKey()]||names[urlKey()]||null,section=article.section,railTab='index',saved=new Set(recall('stars',[]).filter(k=>U[k]||W[k])),browseHistory=[],bookIndex=0,filterStage='',activeFilmId='',filmModeFilter='all',filmGroupFilter='all',labSubFilter='all',dictQuery='',dictFilter='all';
let visitedArticles=new Set(recall('visited',[])),recentVisits=recall('recent',[]);
function trackVisit(a,w){
 if(!w&&a&&U[a.id]&&!visitedArticles.has(a.id)){visitedArticles.add(a.id);remember('visited',[...visitedArticles])}
 const entry=w&&W[w.id]?{t:'w',id:w.id}:(a&&U[a.id]?{t:'a',id:a.id}:null);
 if(!entry)return;
 if(recentVisits[0]?.t===entry.t&&recentVisits[0]?.id===entry.id){syncLedger();return}
 recentVisits=[entry,...recentVisits.filter(x=>!(x.t===entry.t&&x.id===entry.id))].slice(0,6);
 remember('recent',recentVisits);syncLedger()
}
async function copyCurrentLink(){
 const url=location.href,original=document.activeElement;
 try{
   await navigator.clipboard.writeText(url)
 }catch{
   const input=document.createElement('textarea');
   input.value=url;input.style.cssText='position:fixed;opacity:0;pointer-events:none';
   let copied=false;
   try{
     document.body.append(input);input.select();copied=document.execCommand('copy')
   }catch{}finally{input.remove();if(original?.isConnected)original.focus({preventScroll:true})}
   if(!copied){window.prompt('复制本页链接',url);return}
 }
 if(location.href===url){
   const button=original?.closest?.('[data-act="copyLink"]');
   if(button?.isConnected){
     const svg=button.querySelector('svg');
     if(svg){
       clearTimeout(button._resetIcon);
       svg.outerHTML=icon('check',18);settleItem(button.querySelector('svg'));
       button._resetIcon=setTimeout(()=>{
         if(!button.isConnected)return;
         button.querySelector('svg').outerHTML=icon('copy',18);
         appear(button.querySelector('svg'))
       },1300)
     }
   }
   toast('已复制当前页面链接')
 }
}
let revealLetter='',cursor=-1,found=[];
const savedDepth=history.state?.entry?.version===4&&!history.state.layer?history.state.depth:0;
let historyCursor=Number.isInteger(savedDepth)&&savedDepth>0&&savedDepth<history.length?savedDepth:0;
const pop=$('#popup'),area=$('#reading'),rail=$('#rail');

let removal=null;
function star(id,undo=false){
 if(!U[id]&&!W[id])return;
 const had=saved.has(id);
 if(undo){
   if(!removal||removal.id!==id)return;
   if(removal.wasSaved){
     const list=[...saved];list.splice(Math.min(list.length,removal.index),0,id);saved=new Set(list)
   }else saved.delete(id);
   removal=null
 }else if(had){removal={id,wasSaved:true,index:[...saved].indexOf(id)};saved.delete(id)}
 else{removal={id,wasSaved:false,index:saved.size};saved.add(id)}
 const ok=remember('stars',[...saved]);syncLedger();
 // A saved item can be displayed in the chapter reader or in a full page.
 // Resolve by action so a neighboring copy or share button never changes state.
 const control=page==='read'&&starKey()===id?$('.topActions [data-act="star"]'):
   page==='explore'&&orbitView?.chapter?.selectedId===id?$('.lensTop [data-act^="lensStar:"]'):null;
 if(control){
   const on=saved.has(id),title=on?'移出收藏':W[id]?'收藏词条':'收藏本篇';
   control.classList.toggle('starred',on);
   control.title=title;control.setAttribute('aria-label',title);control.setAttribute('aria-pressed',String(on));
   control.innerHTML=icon('mark',18,on);settleItem(control.firstElementChild)
 }
 if(page==='stars'){
   const before=area.scrollTop,els=new Map($$('.savedRow .bookmarkRow').map(b=>[b.dataset.act,b.getBoundingClientRect().top]));
   otherPage();area.scrollTop=before;
   const diffs=$$('.savedRow .bookmarkRow').map(b=>[b.parentElement,els.get(b.dataset.act)-b.getBoundingClientRect().top]);
   if(canMove())for(const [el,y] of diffs){
     if(Number.isNaN(y))arrive(el);
     else if(y)tween(el,{transform:'translateY('+clamp(y,-24,24)+'px)'},{transform:'none'},transitions.tap)
   }
 }
 const label=ok?(undo?(saved.has(id)?'已恢复收藏':'已撤销收藏'):had?'已移出收藏夹':'已加入收藏夹'):'当前浏览器限制本地保存，关闭页面后收藏将清空';
 toast(label,ok&&!undo?'undo:'+id:'')
}
