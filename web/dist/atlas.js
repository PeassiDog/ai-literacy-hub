/* Safe baseline polyfills for older mobile WebViews (Quark/WeChat/Safari < 15.4). */
(function(){
function atPoly(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return n<0||n>=this.length?undefined:this[n]}
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:atPoly,writable:true,configurable:true});
if(!String.prototype.at)Object.defineProperty(String.prototype,'at',{value:atPoly,writable:true,configurable:true});
if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{value:function(s,r){if(s instanceof RegExp){if(!s.global)throw new TypeError('replaceAll requires global RegExp');return this.replace(s,r)}return this.split(String(s)).join(typeof r==='function'?r(String(s)):String(r))},writable:true,configurable:true});
function repCh(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++){var c=arguments[i];this.appendChild(typeof c==='string'?document.createTextNode(c):c)}}
if(typeof Element!=='undefined'&&!Element.prototype.replaceChildren)Element.prototype.replaceChildren=repCh;
if(typeof DocumentFragment!=='undefined'&&!DocumentFragment.prototype.replaceChildren)DocumentFragment.prototype.replaceChildren=repCh;
if(!Object.fromEntries)Object.fromEntries=function(it){var o={};for(var p of it)o[p[0]]=p[1];return o};
if(!Array.prototype.flatMap)Object.defineProperty(Array.prototype,'flatMap',{value:function(fn,th){var out=[];for(var i=0;i<this.length;i++){var v=fn.call(th,this[i],i,this);if(Array.isArray(v))out.push.apply(out,v);else out.push(v)}return out},writable:true,configurable:true});
if(typeof window.ResizeObserver!=='function')window.ResizeObserver=class{
constructor(run){this.run=run;this.onResize=()=>this.node&&this.node.isConnected&&this.run([{target:this.node}])}
observe(node){this.node=node;window.addEventListener('resize',this.onResize);this.ticket=requestAnimationFrame(this.onResize)}
unobserve(){this.disconnect()}
disconnect(){this.node=null;cancelAnimationFrame(this.ticket);window.removeEventListener('resize',this.onResize)}
};
if(typeof HTMLUnknownElement!=='undefined'||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal){
var proto=(typeof HTMLDialogElement!=='undefined'?HTMLDialogElement:HTMLElement).prototype;
if(!proto.showModal){proto.showModal=function(){this.setAttribute('open','');this.open=true};proto.close=function(){this.removeAttribute('open');this.open=false;this.dispatchEvent(new Event('close'))}}
}
})();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconCatalog={"ui":{"papers":"files","shelves":"film-strip","route":"sign-in","matrix":"squares-four","pages":"book-bookmark","cube":"package","atom":"map-trifold","home":"house","sliders":"sliders-horizontal","listen":"speaker-high","swap":"arrows-left-right","signal":"waveform","sun":"sun","moon":"moon","panel":"sidebar-simple","up":"caret-up","undo":"arrow-u-up-left","film":"video","globe":"globe","list":"list-bullets","forward":"skip-forward","full":"article","zoomIn":"magnifying-glass-plus","zoomOut":"magnifying-glass-minus","search":"magnifying-glass","mark":"bookmark-simple","collection":"bookmarks-simple","close":"x","arrow":"arrow-right","down":"caret-down","go":"caret-right","back":"caret-left","play":"play","pause":"pause","expand":"corners-out","plus":"plus","minus":"minus","reset":"arrow-counter-clockwise","copy":"copy","save":"download-simple","layer":"stack","graph":"graph","menu":"list","book":"book-open","grid":"squares-four","dot":"circle","check":"check","fit":"frame-corners","aim":"crosshair","trail":"path","info":"info"},"shortcuts":{"parents":"shield-check","hot2026":"fire","primary":"plant","labs":"flask"},"stages":["book-open-text","chats-circle","magic-wand"],"chapters":["brain","chart-line-up","sparkle","tree-structure","chat-centered-text","magnifying-glass-plus","shield-check","globe-hemisphere-east","cpu","pencil-ruler"],"sections":{"films":"film-strip","dict":"book-bookmark","atlas":"squares-four","docs":"files","stars":"bookmarks-simple"}};
function libraryIcon(name,size,cls='ico',active=false,local=''){
if(!name)throw Error('Missing icon assignment');
const body=local||'<use href="#ph-'+name+'"></use>';
return '<svg class="'+cls+'" data-icon="phosphor-duotone/'+name+'" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 256 256" fill="currentColor" stroke="none"'+(active?' data-active=""':'')+'>'+body+'</svg>'
}
function icon(k,size=18,fill=false){return libraryIcon(iconCatalog.ui[k],size,'ico',fill)}
function btn(action,content,cls='',title='',extra=''){return '<button type="button" data-act="'+action+'" class="'+cls+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'" ':'')+extra+'>'+content+'</button>'}
const ib=(act,key,title,cls='',size=18,fill=false)=>btn(act,icon(key,size,fill),'ib '+cls,title);

const Atlas=(()=>{
const manifest=Object.freeze({"articles":"./web/dist/articles.js","visuals":"./web/dist/visuals.js","language":"./web/dist/language.js","extras":"./web/dist/extras.js"});
const groups={
home:[], index:['articles'], gallery:['articles'],
reader:['articles','visuals','extras'], language:['articles','language'],
all:['articles','visuals','extras','language']
};
const done=new Set(),flights=new Map();
const idle=cb=>window.requestIdleCallback?requestIdleCallback(cb):setTimeout(cb,60);
function warmText(){
if(!document.hidden&&(!location.hash||location.hash==='#page/explore/')&&!contains('index'))load('index').catch(()=>{})
}
window.addEventListener('load',warmText,{once:true});
let primed=false;
function prepareQuestion(){
if(primed||contains('language'))return;
primed=true;
idle(()=>{
if(document.hidden||document.querySelector('#matches')?.hidden){primed=false;return}
load('language').then(()=>{if(!document.querySelector('#matches')?.hidden&&!searchEngine)searchEngine=createSearch()},()=>{}).finally(()=>{primed=false})
})
}
let nav=0,pending=null,queryTicket=0;
let preparedTask=null,eviction=0,preparing=false;
function retainSearch(){clearTimeout(eviction)}
function releaseSearch(){
clearTimeout(eviction);
eviction=setTimeout(()=>{
if(!document.getElementById('matches').hidden||document.querySelector('.find:focus-within')||preparing)return;
searchEngine=null;preparedTask=null;delete slots.searchPrep;
recentHits.clear()
},700)
}
function prepareLexicon(){
if(preparedTask)return preparedTask;
slots.searchPrep=()=>null;
preparing=true;
preparedTask=(async()=>{
if(!window.DecompressionStream)return;
try{
const input=slots.compressedSearch();
const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(input):Uint8Array.from(atob(input),c=>c.charCodeAt(0));
const readable=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
const value=await new Response(readable).json();
slots.searchPrep=()=>value
}catch{
}
})().finally(()=>{preparing=false});
return preparedTask
}
function request(id){
if(flights.has(id))return flights.get(id);
if(done.has(id))return id==='language'?prepareLexicon():Promise.resolve();
const flight=new Promise((resolve,reject)=>{
const script=document.createElement('script');
script.async=true;script.src=manifest[id];
async function finish(){
script.onload=script.onerror=null;script.remove();
if(id==='language'&&done.has(id))await prepareLexicon();
flights.delete(id);
if(done.has(id))resolve();
else reject(new Error('网页数据未下载完整，或当前手机浏览器内核版本偏旧。'))
}
script.onload=script.onerror=finish;
document.head.append(script)
});
flights.set(id,flight);return flight
}
function load(group){
if(!(group in groups))return Promise.reject(new Error('Unknown group'));
return Promise.all(groups[group].map(request))
}
function contains(group){return groups[group].every(id=>done.has(id)&&!flights.has(id)&&(id!=='language'||!!preparedTask))}
const waits=new WeakMap();
function busy(el,active){
if(!el)return;
clearTimeout(waits.get(el));waits.delete(el);
if(!active){el.removeAttribute('aria-busy');el.removeAttribute('data-wait');return}
el.setAttribute('aria-busy','true');
waits.set(el,setTimeout(()=>{
if(el.isConnected&&el.hasAttribute('aria-busy'))el.setAttribute('data-wait','');
waits.delete(el)
},transitions.tap))
}
function supersede(){
nav++;
busy(pending,false);pending=null;
document.body.removeAttribute('data-opening')
}
function navigate(group,run,button){
supersede();
const stamp=nav;
if(button?.isConnected){pending=button;busy(button,true)}
document.body.dataset.opening=group;
const backFocus=button===document.activeElement;
return load(group).then(()=>{
if(stamp!==nav)return;
supersede();run();
if(backFocus&&button&&!button.isConnected&&document.activeElement===document.body)focusReader()
},e=>{if(stamp===nav){supersede();toast(e.message)}})
}
function stopQuery(){
queryTicket++;
busy(document.querySelector('.find'),false)
}
async function query(input,render){
const ticket=++queryTicket,raw=input.value;
const current=()=>queryTicket===ticket&&input.isConnected&&input.value===raw;
busy(input.closest('.find'),true);
try{
if(!contains('index'))await load('index');
if(!current())return;
if(raw.trim()&&!hasRanking(raw)&&!contains('language'))await load('language');
if(!current())return;
const result=raw.trim()?lookupAll(raw):null;
if(usesTrialData(result?.[0])&&!contains('reader'))await load('reader');
if(current())render()
}catch(e){if(current())toast(e.message)}
finally{if(current())stopQuery()}
}
function lesson(id){
return id&&U[id]&&!DATA.specialLessons.includes(id)?'index':'reader'
}
function routeGroup(raw){
const [prefix,view,field]=raw.split('/');
if(prefix!=='page')return lesson(raw);
if(view==='explore')return field?lesson(field):'home';
if(view==='films'&&field?.startsWith('lab:'))return 'reader';
return ['films','atlas','docs','dict','stars'].includes(view)?'index':'reader'
}
function historyGroup(entry){
if(!entry)return 'reader';
if(entry.page==='explore')return !entry.camera?.all?'reader':entry.chapter?lesson(entry.chapter.selectedId||entry.key):'home';
if(entry.page==='read')return entry.word||entry.quick?'reader':lesson(entry.key);
if(entry.page==='films'&&entry.activeFilmId?.startsWith('lab:'))return 'reader';
return 'index'
}
function destination(kind,key){
if(kind==='pick'||kind==='foldChoices')return 'index';
if(kind==='choose'){
const item=found[Number(key)];
return item&&!item.word&&!item.key&&U[item.unit]?lesson(item.unit):'reader'
}
if(kind==='continueReading')return lesson(key);
if(kind==='guide'&&key==='read')return lesson(articles[0].id);
if(kind==='mapSection')return lesson(chapterPoints[Number(key)]?.nodes[0]?.id);
if(['openNode','chapterNode','turnLesson','lensJump','openInAtlas'].includes(kind))return lesson(key);
if(kind==='read'&&key&&U[key])return lesson(key);
if(['mediaPlay','mediaStep','saveMedia','copyLink','lensStar','star','undo','remove','closeFilm','watchFilm','toggleFullReader','toggleMobileMap','close','magnify','enlargeArt','foldWord','wordMore'].includes(kind))return 'index';
if(kind==='start'||kind==='explore'||kind==='return'||kind==='closeSection'||kind==='closeConcept')return 'home';
if(kind==='mapOverview')return 'reader';
if(['field','focusCell','closeMap','fromBook','ref','connections','showTrail','showBridge','usageExample'].includes(kind))return 'index';
if(kind==='theme'||kind==='zoomGraph'||kind==='mapUndo'||kind==='shutRail'||kind==='toggleRail'||kind==='chapter'||kind==='index'||kind==='openChapter'||kind==='clearQ'||kind==='dismissQ'||kind==='cmdQuery'||kind==='moreResults')return 'home';
if(kind==='quickPath')return key==='parents'?lesson('u1p-6'):'gallery';
if(['films','dict','filmMode','filmGroup','dictFilter','letter','labSub','stars','atlas','docs','level','book'].includes(kind))return 'gallery';
return 'reader'
}
function anticipate(e){
if(e.target.closest?.('.find input')){load('index').catch(()=>{});return}
const act=e.target.closest?.('[data-act]')?.dataset.act;
if(!act)return;
const group=destination(...act.split(':'));
if(!contains(group))load(group).catch(()=>{})
}
document.addEventListener('pointerdown',anticipate,{capture:true,passive:true});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'&&document.body.hasAttribute('data-opening')){supersede();e.stopImmediatePropagation();e.preventDefault()}
else if(e.key==='Enter'||e.key===' ')anticipate(e)
},true);
window.addEventListener('pagehide',()=>{supersede();stopQuery()});
return {load,contains,navigate,destination,routeGroup,historyGroup,lesson,supersede,stopQuery,query,prepareQuestion,releaseSearch,retainSearch,ready:id=>done.has(id),register:id=>done.add(id)}
})();

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const norm=input=>{const s=String(input||'');return /^[a-z0-9\u4e00-\u9fa5]+$/.test(s)?s:s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'')};

const slots=Object.create(null);
function takeData(id){
const read=slots[id];if(!read)throw new Error('Missing offline payload '+id);
const value=read();delete slots[id];return value
}
function onceField(target,key,load){
Object.defineProperty(target,key,{configurable:true,enumerable:true,get(){
const value=load();
Object.defineProperty(target,key,{value,enumerable:true});
return value
}})
}
function by(rows,field){
const out=Object.create(null);
for(const row of rows)out[row[field]]=row;
return out
}
const DATA=JSON.parse(document.getElementById('corpus').textContent);
document.getElementById('corpus').remove();
const {words,articles,sections,cells,books}=DATA;
const U=by(articles,'id'),W=by(words,'id'),K=by(cells,'key'),names=by(words,'name');
function installSheets(reader,views,enhancements){
document.getElementById('reader-sheet').textContent=reader;
document.getElementById('views-sheet').textContent=views;
const tail=document.createElement('style');
tail.textContent=enhancements;document.head.append(tail)
}
function installLibrary(data){
for(const [name,index,key] of [['articles',U,'id'],['words',W,'id'],['cells',K,'key']]){
for(const record of data[name])Object.assign(index[record[key]],record);
}
books.splice(0,books.length,...data.books);
DATA.bibliography=data.bibliography;DATA.license=data.license;DATA.spelling=data.spelling;DATA.trialCards=data.trialCards;
}
for(const key of ['language','assets','samples'])onceField(DATA,key,()=>takeData(key));
onceField(DATA,'media',()=>{
const data=takeData('media');
const base='';
const all=by(data.gallery,'code');
for(const item of data.gallery){
const target=U[item.targetId]||W[item.targetId];
if(!('title' in item))item.title=target.title||target.name;
if(!('headline' in item)&&target.question)item.headline=target.question;
if(!('summary' in item)&&target.definition)item.summary=target.definition;
if(!('path' in item))item.path='可视化原理图/'+item.file;
for(const prop of ['path','posterPath','videoPath'])if(item[prop])item[prop]=base+item[prop];
}
for(const group of [data.byArticle,data.byWord]){
for(const key in group)group[key]=all[group[key]]
}
data.byCode=all;
return data
});
let searchEngine,rankedTerms;
function hasRanking(q){
if(!rankedTerms)rankedTerms=takeData('rankedTerms');
return Object.prototype.hasOwnProperty.call(rankedTerms,q)
}
const recentHits=new Map();
function lookupAll(input){
if(recentHits.has(input))return recentHits.get(input);
const rows=hasRanking(input)?rankedTerms[input]:null;
let result;
if(rows)result=rows.map(([pos,score,flags])=>{
const item=pos<words.length?words[pos]:articles[pos-words.length];
return {...makeSearchRow(item),score,matchedAlias:'',correction:false,...flags}
});
else{
if(!searchEngine)searchEngine=createSearch();
result=searchEngine(input)
}
if(input.length<=90&&result.length<=80){
if(recentHits.size===48)recentHits.delete(recentHits.keys().next().value);
recentHits.set(input,result)
}
return result
}

const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>(t=clamp(t),t*t*(3-2*t)),seg=(t,a,b)=>ease((t-a)/(b-a)),r2=a=>Math.round(a*100)/100;

/* Bundled speech controls. The stage itself is drawn in speech.js. */
let spoken=null,voicePick=3,voiceSweep;
function silence(){
const sound=spoken;spoken=null;
voiceSweep?.cancel();voiceSweep=null;
if(!sound)return;
const el=sound.opener;sound.pause();
sound.onplaying=sound.onerror=sound.onended=null;
sound.removeAttribute('src');sound.load();sound.opener=null;
if(el?.isConnected)soundLabel(el,false)
}
function saySignal(){
const el=document.querySelector('[data-act="listen"]');
if(el)sayWord('signal',el)
}
function switchVoice(){
silence();pause();previewCue=-1;
activeSignal=3+((voicePick-2)%4);
if(!cover&&movieTime>=scenes.intro.duration*2)movieTime=3.91*scenes.intro.duration;
else if(!cover)movieTime=.93*scenes.intro.duration;
paint(true);pause();
if(!reduced.matches)arrive($('.screen .dynamic'),2,transitions.change);
saySignal()
}
function soundTools(){
return '<div class="voiceTools"><span>'+icon('signal',19)+'<b>语音识别</b><small></small></span><div>'+btn('listen',icon('listen',17)+'<span>听声音</span><i class="earTrack"></i>','ear','','data-key="signal" data-rest="听声音" aria-label="听声音" aria-pressed="false"')+btn('voice',icon('swap',16)+'换个测试词','otherClip')+'</div></div>'
}
function drawVoice(f,mobile){
if(!$('.voiceTools'))return;
const index=voiceLabel(f.i);
if(index!==voicePick){silence();voicePick=index}
const title=$('.voiceTools small'),txt='合成声音 '+(index-2)+' / 4';
if(title.textContent!==txt)title.textContent=txt;
}

/* Small, interruptible changes use a common vocabulary. Never delay the action. */
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)'),osTheme=matchMedia('(prefers-color-scheme: dark)');
const motionTokens={"dur-fast":150,"dur-tap":170,"dur-panel":220,"dur-space":260,"ease-spring":"cubic-bezier(.20,.78,.20,1)","ease-exit":"cubic-bezier(.32,0,.70,.46)"};
const transitions=Object.freeze({
tap:motionTokens['dur-tap'],fast:motionTokens['dur-fast'],
change:motionTokens['dur-panel'],travel:motionTokens['dur-space'],
focus:motionTokens['dur-space'],move:motionTokens['ease-spring'],out:motionTokens['ease-exit']
});
const runningFx=new WeakMap(),activeFx=new Set();
const canMove=()=>!lowMotion.matches&&!document.hidden;
function cancelFx(el){
const anim=runningFx.get(el);
if(!anim)return;
activeFx.delete(anim);runningFx.delete(el);anim.oncancel=anim.onfinish=null;anim.cancel()
}
function endFx(el){
const anim=runningFx.get(el);if(anim)anim.onfinish?.()
}
function settleMotion(){
for(const a of Array.from(activeFx))a.onfinish?.()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)settleMotion()});
window.addEventListener('pagehide',settleMotion);
function tween(el,from,to,ms=transitions.change,action=null,curve=null,solidAt=0){
if(!el)return;
const last=runningFx.get(el);
const play=el.isConnected&&el.animate&&canMove()&&ms>0;
if(last){
if(play){
const now=getComputedStyle(el);
from={...from};
for(const k of ['transform','opacity'])if(k in from)from[k]=now[k];
ms=Math.min(ms,transitions.fast)
}
cancelFx(el)
}
if(!play){action?.();return}
const keys=solidAt?[from,{offset:solidAt,opacity:action?from.opacity:1},to]:[from,to];
const a=el.animate(keys,{duration:ms,easing:curve||(action?transitions.out:transitions.move),fill:'both'});
runningFx.set(el,a);activeFx.add(a);
const done=()=>{
activeFx.delete(a);
if(runningFx.get(el)!==a)return;
runningFx.delete(el);a.onfinish=a.oncancel=null;
a.cancel();action?.()
};
a.onfinish=a.oncancel=done;
return a
}
function arrive(el,px=4,ms=transitions.change){
if(!el)return;
el.style.pointerEvents='';
return tween(el,{opacity:.5,transform:'translateY('+px+'px)'},{opacity:1,transform:'none'},ms)
}
function settleItem(el,dir=0){
if(!el||!canMove())return;
return tween(el,{opacity:.64,transform:dir?'translateY('+(dir*3)+'px)':'scale(.84)'},{opacity:1,transform:'none'},transitions.fast)
}
function appear(el){return tween(el,{opacity:.78},{opacity:1},transitions.tap)}
function fastHide(el,hide){
el.style.pointerEvents='none';
if(el.hidden||!canMove()){cancelFx(el);hide();return}
tween(el,{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'},transitions.fast,hide)
}
function changeValue(el,value,dir=1,animate=true){
if(!el||el.textContent===String(value))return;
el.textContent=value;
if(animate)settleItem(el,dir)
}
function focusChange(el,dir=1,ms=transitions.tap){
if(!el||!canMove())return;
return tween(el,{opacity:.78,transform:'translateX('+(Math.sign(dir)*7)+'px)'},{opacity:1,transform:'none'},ms)
}
function enterSheet(surface){
return tween(surface,{opacity:.28,transform:'translateY(34px)'},{opacity:1,transform:'none'},transitions.change,null,null,.40)
}
function exitSheet(surface,finish){
return tween(surface,{opacity:1,transform:'none'},{opacity:0,transform:'translateY(28px)'},transitions.fast,finish,null,.53)
}
const movableChoices=new Set(['level','book','dictFilter','filmMode','filmGroup','labSub']);
function choiceStart(kind,button){
if(!button?.isConnected||!movableChoices.has(kind)||!canMove())return;
const source=button.parentElement.querySelector('[aria-pressed="true"]');
if(!source||source===button)return;
const b=(source.querySelector('.choiceInk')||source).getBoundingClientRect();
return b.width&&b.height?b:null
}
function choiceEnd(kind,from){
const next=area.querySelector('[data-act^="'+kind+':"][aria-pressed="true"]');
if(!next||!canMove())return;
const dest=next.getBoundingClientRect();
if(!dest.width||!dest.height)return;
const dx=from.left-dest.left+(from.width-dest.width)/2,dy=from.top-dest.top+(from.height-dest.height)/2;
if(Math.abs(dy)>dest.height*1.6||Math.abs(dx)>dest.width*3.2||Math.abs(dx)+Math.abs(dy)<2){
settleItem(next.querySelector('svg'));return
}
const ink=document.createElement('i');
ink.className='choiceInk';ink.setAttribute('aria-hidden','true');
next.append(ink);next.classList.add('travelChoice');
const begin='translate('+dx+'px,'+dy+'px) scaleX('+clamp(from.width/dest.width,.62,1.6)+')';
tween(ink,{transform:begin,opacity:.62},{transform:'none',opacity:1},transitions.tap,()=>{
ink.remove();next.classList.remove('travelChoice')
},transitions.move)
}
function changePage(dir=1){
const pageRoot=area.firstElementChild;
if(!pageRoot||!canMove())return;
const el=pageRoot.querySelector('.sectionHeading,.entryPage h1,.filmTheater h1,.guideCopy h1,.wordnote,h1');
focusChange(el,dir,transitions.change)
}
function revealLesson(lens,dir){
if(!lens||!canMove())return;
const head=lens.querySelector('.splitEntry h1');
focusChange(head,dir,transitions.tap);
const n=lens.querySelector('.lensMeta');
if(n)appear(n)
}
function toggleDetails(d){
const s=d.querySelector(':scope > summary');
let body=d.querySelector(':scope > .expandBody');
if(!body){body=document.createElement('div');body.className='expandBody';while(s.nextSibling)body.append(s.nextSibling);d.append(body)}
const closing=d.open&&!d.hasAttribute('data-closing');
if(closing&&body.contains(document.activeElement))s.focus({preventScroll:true});
function commit(next){
const rows=[];
if(canMove()&&d.isConnected&&d.open!==next){
for(let item=d.nextElementSibling;item&&rows.length<5;item=item.nextElementSibling){
if(item.hidden)continue;
const r=item.getBoundingClientRect();if(r.top>innerHeight)break;
if(r.bottom>0&&r.height>0&&r.height<innerHeight)rows.push([item,r.top])
}
}
d.open=next;d.removeAttribute('data-closing');
const moves=rows.map(([item,y])=>[item,y-item.getBoundingClientRect().top]);
for(const [el,dy]of moves)if(Math.abs(dy)>1){
const delta=Math.sign(dy)*Math.min(14,Math.abs(dy));
tween(el,{transform:'translateY('+delta+'px)'},{transform:'none'},transitions.tap)
}
}
if(!canMove()){
cancelFx(body);body.inert=false;body.style.pointerEvents='';commit(!closing);return
}
if(closing){
const small=body.getBoundingClientRect().height<=Math.min(innerHeight,680);
if(!small){cancelFx(body);commit(false);return}
d.setAttribute('data-closing','');body.inert=true;
fastHide(body,()=>{commit(false);body.inert=false;body.style.pointerEvents=''})
}else{
commit(true);body.inert=false;body.style.pointerEvents='';
if(body.getBoundingClientRect().height<=Math.min(innerHeight,680))arrive(body,-5,transitions.tap);
else{
const start=body.querySelector('h2,h3,p,li,button');
if(start)appear(start)
}
}
}
function moveFrom(origin,el){
if(!origin||!el?.isConnected||!canMove())return;
cancelFx(el);
const r=el.getBoundingClientRect();
const dx=clamp((origin.left-r.left+(origin.width-r.width)/2)*.14,-22,22);
const dy=clamp((origin.top-r.top+(origin.height-r.height)/2)*.14,-22,22);
tween(el,{transform:'translate('+dx+'px,'+dy+'px) scale(.967)',opacity:.68},{transform:'none',opacity:1},transitions.travel)
}
function prepareExclusiveDialog(target){
if(typeof hideTip==='function')hideTip();
if(typeof endSearch==='function'&&$('#matches')&&!$('#matches').hidden)endSearch();
for(const d of $$('dialog[open]'))if(d!==target){
if(d===pop)closeFigure(false);else d.close()
}
}
function closeFigure(restoreFocus=true){
if(!pop.open)return;
const source=pop.source;
cancelFx(pop);
pop.close();
restorePopup();
if(!restoreFocus)return;
const target=source?.isConnected?source:$('.zoomArt');
if(target?.isConnected){
target.focus({preventScroll:true});settleItem(target.querySelector('.ico')||target)
}
}
function appearance(dark=document.documentElement.dataset.theme==='night'){
return ib('theme',dark?'sun':'moon',dark?'切换为浅色模式':'切换为深色模式','theme',20)
}
let paletteFrame=0;
function applyTheme(next,manual){
const root=document.documentElement,changed=root.dataset.theme!==next;
if(changed&&!window.resumeInput&&canMove()){
cancelAnimationFrame(paletteFrame);
root.setAttribute('data-palette-switch','');
paletteFrame=requestAnimationFrame(()=>{paletteFrame=requestAnimationFrame(()=>{
root.removeAttribute('data-palette-switch');paletteFrame=0
})})
}
root.dataset.theme=next;
const button=$('.theme');
if(button){
const night=next==='night',label=night?'切换为浅色模式':'切换为深色模式';
if(button.title!==label){
button.title=label;button.setAttribute('aria-label',label);
button.innerHTML=icon(night?'sun':'moon',20);
if(manual)tween(button.firstElementChild,{transform:'rotate('+(night?-32:32)+'deg) scale(.82)',opacity:.6},{transform:'none',opacity:1},transitions.change)
}
}
if(changed&&(orbitView||area.querySelector('.inner,.entryPage')))refreshPalette()
}
function systemLook(reset=false){
const key=reset?'auto':recall('tone','auto');
applyTheme(key==='auto'?(osTheme.matches?'night':'day'):key,false)
}
function refreshPalette(){
if(typeof redrawPlates==='function'&&(area.querySelector('.vectorPlate,.artbook')||pop.open))redrawPlates();
if(orbitView){
resizeOrbit();
if(orbitView.chapter)drawClusterEdges(orbitView)
}
const screen=$('#player .screen');
if(screen){screen._draw=null;paint(true)}
const lab=$('.workbench');
if(lab){
const spec=experiments.get(article.id);
if(spec)lab.querySelector('.labImage').innerHTML=spec.render(attempts.get(article.id)??spec.start).graph;
if($('.votePlot')){
const host=document.createElement('div');host.innerHTML=ballotPanel().panel;
$('.votePlot').replaceWith(host.querySelector('.votePlot'))
}
}
if(pop.open&&$('.artWall')&&!$('.artWall.mediaWall')){
const a=mountedPlate(),dim=document.documentElement.dataset.theme==='night';
$('.artWall .panArt').innerHTML=pagePlate(a,false,dim,'wall').svg+pagePlate(a,true,dim,'wall').svg
}
}
function switchTheme(){
const next=document.documentElement.dataset.theme==='night'?'day':'night';
remember('tone',next);applyTheme(next,true)
}
osTheme.addEventListener('change',()=>{if(recall('tone','auto')==='auto')systemLook()});
lowMotion.addEventListener('change',()=>{
if(lowMotion.matches){settleMotion();pause()}
const o=orbitView;
if(o){
const actions=o.dock?.querySelector('.discover'),keep=actions?.contains(document.activeElement);
if(actions)actions.innerHTML=readingActions(o.a);
if(keep)actions.querySelector('.readFocus').focus({preventScroll:true});
if(lowMotion.matches){finishBounce(o);if(o.flight){const end=o.flight.dest;stopFlight(o);o.cam={...end}}}
resizeOrbit()
}else if($('#player'))paint(true);
});

/* Enlarged images and movies share one reversible zoom. Only the graphic pans. */
let loupe=null;
function resetMagnifier(){
if(!loupe)return;
const {plane,surface,observer}=loupe;
cancelFx(surface);observer?.disconnect();if(plane.isConnected)plane.replaceWith(...surface.childNodes);
loupe=null
}
function bindMagnifier(dialog){
resetMagnifier();
const videoStage=dialog.querySelector('.isVideoWall .mediaStage');
const art=videoStage||dialog.querySelector('.artWall'),plot=dialog.querySelector('.screen')||art?.querySelector('svg,img,video');
if(!plot)return;
const head=dialog.querySelector('.bigHead>div');
head.insertAdjacentHTML('afterbegin',ib('magnify','zoomIn','放大两倍','magButton',20));
const button=head.querySelector('.magButton');button.setAttribute('aria-pressed','false');
const plane=document.createElement('div'),surface=document.createElement('div');
plane.className='panFrame';surface.className='panArt';
plane.append(surface);
if(art){
const children=Array.from(art.children);art.prepend(plane);
for(const child of children){
if(videoStage&&surface.moveBefore)surface.moveBefore(child,null);
else surface.append(child)
}
}else{
plot.before(plane);const field=dialog.querySelector('.liveField');
if(field)surface.append(field);
surface.append(plot)
}
loupe={button,plane,surface,scale:1,x:0,y:0};
const l=loupe;
const move=(x,y)=>{
const vx=l.w*(l.scale-1)/2,vy=l.h*(l.scale-1)/2;
l.x=clamp(x,-vx,vx);l.y=clamp(y,-vy,vy);
surface.style.transform=l.scale>1?'translate('+r2(l.x)+'px,'+r2(l.y)+'px) scale('+l.scale+')':'none'
};
l.w=plane.clientWidth;l.h=plane.clientHeight;
l.move=move;
function reflectZoom(){
const on=l.scale>1;
if(on===plane.classList.contains('panReady'))return;
plane.classList.toggle('panReady',on);plane.tabIndex=on?0:-1;
if(on){
plane.setAttribute('role','region');
plane.setAttribute('aria-label',l.scale===2?'图像放大两倍，可拖动或用方向键查看':'图像放大，可拖动或用方向键查看')
}else{plane.removeAttribute('aria-label');plane.removeAttribute('role')}
button.title=on?'恢复原大':'放大两倍';button.setAttribute('aria-label',button.title);
button.setAttribute('aria-pressed',String(on));button.innerHTML=icon(on?'zoomOut':'zoomIn',20);
settleItem(button.firstElementChild)
}
l.reflect=reflectZoom;
function takeOver(){
if(!runningFx.has(surface))return;
const transform=getComputedStyle(surface).transform;
cancelFx(surface);
if(transform!=='none'&&window.DOMMatrixReadOnly){
const m=new DOMMatrixReadOnly(transform);
l.scale=clamp(m.a,1,3);move(m.e,m.f);reflectZoom()
}
}
plane.addEventListener('pointerdown',e=>{
if(e.button!==0||!e.isPrimary)return;
takeOver();if(l.scale===1)return;
plane.setPointerCapture(e.pointerId);
l.drag={x:e.clientX-l.x,y:e.clientY-l.y,id:e.pointerId};plane.classList.add('held')
});
plane.addEventListener('pointermove',e=>{if(l.drag?.id===e.pointerId)move(e.clientX-l.drag.x,e.clientY-l.drag.y)});
const drop=()=>{l.drag=null;plane.classList.remove('held')};
plane.addEventListener('lostpointercapture',drop);plane.addEventListener('pointercancel',drop);plane.addEventListener('pointerup',drop);
if(videoStage){
plane.addEventListener('click',e=>{if(l.scale>1)e.stopPropagation()});
}else plane.addEventListener('dblclick',e=>{toggleMagnifier(e.clientX,e.clientY)});
plane.addEventListener('wheel',e=>{
e.preventDefault();
takeOver();
const next=clamp(Number((l.scale+(e.deltaY<0?.35:-.35)).toFixed(2)),1,3);
if(next===l.scale)return;
const r=plane.getBoundingClientRect(),prev=l.scale;
l.scale=next;
reflectZoom();
if(l.scale===1){l.move(0,0);return}
const cx=e.clientX-(r.left+r.width/2),cy=e.clientY-(r.top+r.height/2);
const ratio=l.scale/prev;
l.move(l.x*ratio+cx*(1-ratio),l.y*ratio+cy*(1-ratio))
},{passive:false});
plane.addEventListener('keydown',e=>{
if(l.scale===1)return;
const direction={ArrowLeft:[.26,0],ArrowRight:[-.26,0],ArrowUp:[0,.26],ArrowDown:[0,-.26]}[e.key];
if(direction){e.preventDefault();takeOver();move(l.x+direction[0]*l.w,l.y+direction[1]*l.h)}
});
l.observer=new ResizeObserver(()=>{
if(l!==loupe)return;
const w=plane.clientWidth,h=plane.clientHeight;
if(w===l.w&&h===l.h)return;
cancelFx(surface);l.w=w;l.h=h;move(l.x,l.y)
});l.observer.observe(plane)
}
function toggleMagnifier(x,y){
const l=loupe;if(!l)return;
const {button,surface,plane}=l,old=surface.style.transform||'none';
const on=l.scale===1;l.scale=on?2:1;
l.reflect();
const r=plane.getBoundingClientRect();
l.move(x==null?0:r.left+r.width/2-x,y==null?0:r.top+r.height/2-y);
tween(surface,{transform:old},{transform:surface.style.transform},transitions.change);
if(button.matches(':focus-visible')&&on)plane.focus({preventScroll:true});
}

/* The 4×12×3 hierarchy. Each named stop opens its own articles. */
const mapNames=[
['自己判断','人来主导','决定与责任'],
['共享与节约','公平与能耗','兼顾公平与环境'],
['识别与生成','机器怎样学习','生成原理与局限'],
['生活里的 AI','工作与交流','行业与公共服务'],
['说清目标','拆分任务','设计研究方案'],
['提问和修改','调整提问与反馈','结合图文和语音'],
['核对事实','甄别与修正','辨别偏见与伪造'],
['回顾步骤','对照改进','迁移到新任务'],
['顺序与条件','抽象与建模','测试与优化'],
['认识系统','追踪各环节','比较长短期影响'],
['给出理由','审查证据','权衡风险'],
['想象新用途','提出创新设想','引导技术发展']
];
const inks=['value','knowledge','skill','thinking'].map(name=>'var(--'+name+')');
const dimensionColor=a=>inks[Number(K[a.cell].dimension_id.slice(1))-1];
const chapterColors=sections.map(s=>{
const list=articles.filter(a=>a.section===s).map(dimensionColor);
const count=ink=>list.filter(c=>c===ink).length;
return [...inks].sort((a,b)=>count(b)-count(a))[0]
});
const chapterColor=i=>chapterColors[i];
function fineFork(n){
const paths=Array.from({length:n},(_,i)=>{
const y=i*100+50;
return '<path d="M0 '+50*n+' C14 '+50*n+' 12 '+y+' 28 '+y+'" vector-effect="non-scaling-stroke"/>'
});
return '<svg class="fork" viewBox="0 0 28 '+100*n+'" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true">'+paths.join('')+'</svg>'
}
function bindMeridian(){
const braid=area.querySelector('.braid');
if(!braid)return;
const paths=Array.from(braid.querySelectorAll('.pathway'));
braid.addEventListener('keydown',e=>{
if(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||e.isComposing||e.defaultPrevented)return;
const target=e.target.closest('button'),row=target?.closest('.pathway');
if(!row)return;
let x=Array.prototype.indexOf.call(row.children,target),y=paths.indexOf(row);
if(e.key==='ArrowLeft')x--;else if(e.key==='ArrowRight')x++;
else if(e.key==='ArrowDown')y++;else if(e.key==='ArrowUp')y--;
else if(e.key==='Home')x=0;else if(e.key==='End')x=row.children.length-1;else return;
e.preventDefault();
const next=paths[y]?.children[x];if(!next)return;
next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'})
})
}
function meridian(){
const stages=stageLabels.map((s,i)=>btn('level:'+(i+1),s+'阶段'+icon('go',14),'stageHead')).join('');
const groups=dimNames.map((name,j)=>{
const rows=cells.filter(c=>c.stage===stageLabels[0]&&c.dimension_name===name);
const paths=rows.map(a=>{
const n=Number(a.indicator_id.slice(1))-1;
const trail=stageLabels.map((stage,k)=>{
const c=cells.find(c=>c.indicator_id===a.indicator_id&&c.stage===stage);
const count=articles.filter(a=>a.cell===c.key).length;
const body='<i class="point p'+k+'"></i><span><small>'+stage+'阶段</small>'+mapNames[n][k]+'</span><em>'+count+' 篇</em>';
return btn('focusCell:'+c.key,body,'stop','','aria-description="'+esc(stage+' · '+a.indicator_name)+'"')
}).join('');
return '<div class="pathway">'+btn('field:'+a.indicator_id,'<span>'+esc(a.indicator_name)+'</span>','branchName')+trail+'</div>'
}).join('');
return '<section class="strand" style="--hue:'+inks[j]+'" data-group="'+j+'"><h2 class="dimension">'+name+'</h2>'+fineFork(rows.length)+'<div class="lines">'+paths+'</div></section>'
}).join('');
return '<div class="atlasHeadings"><b>素养维度</b><b>12 项核心指标</b>'+stages+'</div><div class="braid">'+groups+'</div>'
}
function showGroup(key,focusKey){
const list=cells.filter(c=>c.indicator_id===key),base=list[0];
if(!base)return;
trackLayer('group',{id:key,focus:focusKey});
const rows=list.map(c=>{
const a=articles.filter(x=>x.cell===c.key).sort((a,b)=>Number(a.scope==='教学拓展')-Number(b.scope==='教学拓展')),show=!focusKey||c.key===focusKey;
return '<details '+(show?'open':'')+'><summary>'+c.stage+' · '+mapNames[Number(key.slice(1))-1][stageLabels.indexOf(c.stage)]+'<small>'+a.length+' 篇</small>'+icon('down',16)+'</summary>'+
'<p class="stageQuote"><b>框架具体要求：</b>'+esc(c.requirement)+'。</p>'+
a.map(x=>btn('openArticle:'+x.id,'<span><b>'+x.title+'</b>'+articleScope(x)+'<small>'+x.question+'</small></span>'+icon('go',16),'chooseArticle')).join('')+btn('fromBook:'+c.key,'在国家文件摘录中定位'+icon('go',15),'plain')+'</details>'
}).join('');
const dialog=$('#mapPanel');
prepareExclusiveDialog(dialog);
dialog.innerHTML='<div class="flyTop"><small>'+base.dimension_name+' · 指标 '+Number(key.slice(1))+'</small>'+ib('closeMap','close','关闭')+'</div><h2>'+base.indicator_name+'</h2><p class="fieldIntro">'+fieldIntro[+key.slice(1)-1]+'</p><p class="officialMeaning"><b>《2026素养框架》内涵界定：</b>'+esc(base.meaning)+'。</p>'+rows;
dialog.setAttribute('aria-label',base.indicator_name+'，'+(focusKey?K[focusKey].stage:'各学段')+'相关内容');
if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}

function mediaFor(a,w){
const m=typeof DATA!=='undefined'&&DATA.media;
if(!m)return null;
if(w&&m.byWord?.[w.id])return m.byWord[w.id];
if(w&&w.lens?.mediaWord&&m.byWord?.[w.lens.mediaWord])return m.byWord[w.lens.mediaWord];
if(a&&!a.word&&m.byArticle?.[a.id])return m.byArticle[a.id];
return null
}
function hasAnimMedia(a){
if(!Atlas.ready('articles'))return DATA.animated.includes(a.id);
const m=mediaFor(a,null);
return m?m.mode==='animated':!!a?.animation
}
function mediaByCode(code){
return DATA.media.byCode[code]||null
}
const mediaDescriptions={
'134':'赛艇 AI 为反复得分而绕圈，没有驶过终点。改成完赛才计分后，船驶向终点。',
'135':'以光合作用为例，依次演示用示范答案、人的偏好反馈和自动验算结果调整模型。',
'136':'同一个网格里，广度优先逐层找到 4 步路线，深度优先沿岔路探索、退回，先找到 8 步路线。',
'137':'每千只保温杯有 10 只漏水。全部放行会漏掉所有坏杯。图中调整训练后，坏杯进入拦截筐。',
'138':'AI 摘要称科技馆全年周一开放。右侧公告写明平时周一闭馆，开放例外仅限本次国庆假期的周一。',
'139':'群里用积水照片声称本地昨晚淹街。按天桥、站台等线索反向搜图，查到三年前外地的报道，再核对本地天气。',
'140':'AI 先把蓝鲸归为哺乳动物，受到提问者的错误暗示后改口说是鱼。要求核对证据后，回答回到哺乳动物。',
'141':'示例中，检测器给真人作文打出 78% 的疑似 AI 分数，改写的 AI 稿却只有 6%。下方列出提纲、修改记录和口头讲解三类核验线索。',
'142':'陌生来电模仿爸爸的声音索要验证码。接听者挂断，用通讯录里原来保存的号码回拨核实身份。',
'143':'左侧是深夜沉迷虚拟陪伴、泄露隐私等风险。右侧是用 AI 辅助学习，遇到烦恼向家人或老师求助。',
'144':'同一幅灯塔插画在发布时保留 AI 生成标识并主动声明，在校园报告中另列配图来源和本人完成的实验。',
'145':'智能体报告整理完毕。打开报名表发现漏掉两位跳远选手，原始名单也进了回收站。恢复原稿、补齐记录后再核验。',
'146':'两款字幕工具的公开榜单排名和校园实测结果不同。比较普通话、反应速度、方言识别和断网可用性，工具 B 更适合本次使用。',
'147':'地铁进入无信号隧道，手机在本机处理录音。恢复网络后，用户确认脱敏，再把文献综述任务交给云端。',
'148':'机械臂先预演绕开水杯的路线。红方块移动后，它重新定位，调整抓取路径，把方块放进托盘。'
};
function renderMediaFigure(m,altText=''){
const description=mediaDescriptions[m.code];
if(description)altText=m.title+'：'+description;
const isAnim=m.mode==='animated';
const steps=isAnim&&Array.isArray(m.steps)?m.steps:[];
const dur=Number(m.duration)||18;
const hasVideo=isAnim&&!!m.videoPath;
const stageInner=hasVideo
?'<video class="mediaVideo" src="'+esc(m.videoPath)+'" poster="'+esc(m.posterPath||'')+'" preload="metadata" playsinline muted aria-label="'+esc(altText||m.headline||m.title)+'"></video>'
:'<img class="mediaImg" src="'+esc(m.path)+'" data-src="'+esc(m.path)+'" alt="'+esc(altText||m.headline||m.title)+'" loading="eager" decoding="async">';
const playBtn=hasVideo?btn('mediaPlay',icon('play',15,true)+'<span>开始</span>','mediaBtn mediaPrimaryBtn','开始播放动图'):'';
const scrub=hasVideo?'<div class="mediaScrubWrap"><input class="mediaScrub" type="range" min="0" max="'+dur+'" step="0.02" value="0" aria-label="动图进度"></div>':'';
const stepStrip=hasVideo&&steps.length
?'<div class="mediaSteps" style="--n:'+steps.length+'">'+steps.map((s,i)=>btn('mediaStep:'+i,'<i>'+(i+1)+'</i><span>'+(typeof grouped==='function'?grouped(s.label):esc(s.label))+'</span>','mediaCue','跳到第 '+(i+1)+' 步：'+esc(s.label),'aria-pressed="'+(i===0)+'"')).join('')+'</div>'
:'';
return '<figure class="artbook mediaPlate'+(isAnim?' isAnimPlate':' isStaticPlate')+'" data-media-code="'+esc(m.code)+'" data-media-mode="'+esc(m.mode)+'" data-media-path="'+esc(m.path)+'" data-media-title="'+esc(m.title)+'" data-duration="'+dur+'">'+
'<div class="mediaStage" title="点击全屏放大细看">'+stageInner+'</div>'+
'<div class="mediaBar">'+playBtn+scrub+'<div class="mediaTools">'+
btn('enlargeArt',icon('expand',15)+'<span>放大细看</span>','mediaBtn','全屏放大细看')+
btn('saveMedia:'+m.code,icon('save',15)+'<span>保存图片</span>','mediaBtn','保存本地高清图片')+
'</div></div>'+stepStrip+'</figure>'
}
function mediaStepIdx(steps,t,playing,lockIdx){
if(!steps.length)return 0;
if(!playing&&Number.isInteger(lockIdx)&&lockIdx>=0&&lockIdx<steps.length){
const s=steps[lockIdx];
if(t>=s.start-0.08&&t<=s.end+0.12)return lockIdx;
}
if(t<=0.02)return 0;
if(!playing){
for(let i=0;i<steps.length;i++)if(t<=steps[i].end+0.05)return i;
}
for(let i=steps.length-1;i>=0;i--)if(t>=steps[i].start-0.05)return i;
return 0
}
function syncMediaPlate(fig){
if(!fig||fig._retired)return;
const ui=fig._controls||(fig._controls={
video:fig.querySelector('.mediaVideo'),button:fig.querySelector('[data-act="mediaPlay"]'),
scrub:fig.querySelector('.mediaScrub'),steps:fig.querySelectorAll('.mediaCue'),active:-1,
item:mediaByCode(fig.dataset.mediaCode)
});
const v=ui.video;if(!v)return;
const m=ui.item;
const steps=m?.steps||[];
const dur=Number(fig.dataset.duration)||v.duration||18;
const playing=!v.paused&&!v.ended;
const t=Math.min(dur,Math.max(0,v.currentTime||0));
const playBtn=ui.button;
if(playBtn){
const lbl=playing?'暂停':'开始';
if(playBtn.dataset.state!==lbl){
const changed=!!playBtn.dataset.state;
playBtn.dataset.state=lbl;
playBtn.innerHTML=icon(playing?'pause':'play',15,true)+'<span>'+lbl+'</span>';
playBtn.setAttribute('aria-label',playing?'暂停播放':'开始播放动图');
playBtn.title=playing?'暂停播放':'开始播放动图';
if(changed)settleItem(playBtn.firstElementChild);
}
}
const scrub=ui.scrub;
if(scrub&&!fig._scrubbing){
if(dur&&Number(scrub.max)!==dur)scrub.max=dur;
const value=t.toFixed(2);
if(ui.clock!==value||ui.duration!==dur){
ui.clock=value;ui.duration=dur;scrub.value=value;
const scale=scrub.parentElement;
scale?.style.setProperty('--done',dur?t/dur:0);
const second=Math.floor(t);
if(scale&&ui.second!==second){
ui.second=second;
scale.dataset.clock=Math.floor(second/60)+':'+String(second%60).padStart(2,'0');
scrub.setAttribute('aria-valuetext',scale.dataset.clock)
}
}
}
const idx=mediaStepIdx(steps,t,playing,fig._stepLockIdx);
if(ui.active!==idx){
ui.steps[ui.active]?.setAttribute('aria-pressed','false');
ui.steps[idx]?.setAttribute('aria-pressed','true');
if(ui.active>=0&&!fig._scrubbing&&!ui.scrub?.matches(':active'))settleItem(ui.steps[idx]?.querySelector('i'));
ui.active=idx
}
}
function stopMediaWatch(fig){
if(fig&&fig._raf){cancelAnimationFrame(fig._raf);fig._raf=0}
}
function startMediaWatch(fig){
stopMediaWatch(fig);
const v=fig.querySelector('.mediaVideo');if(!v)return;
const tick=()=>{
if(!fig.isConnected||v.paused||v.ended){stopMediaWatch(fig);syncMediaPlate(fig);return}
if(fig._stepEnd!=null&&v.currentTime>=fig._stepEnd-0.03){
const target=Math.min(v.duration||fig._stepEnd,fig._stepEnd);
v.pause();
try{v.currentTime=target}catch{}
fig._stepEnd=null;
stopMediaWatch(fig);syncMediaPlate(fig);return
}
syncMediaPlate(fig);
fig._raf=requestAnimationFrame(tick);
};
fig._raf=requestAnimationFrame(tick);
}
function cancelMediaSeek(fig){
const pending=fig._pendingSeek;
if(!pending)return;
pending.video.removeEventListener('loadedmetadata',pending.apply);fig._pendingSeek=null
}
function releaseMedia(root){
for(const audio of root.querySelectorAll('audio')){
audio.pause();audio.removeAttribute('src');audio.load()
}
for(const fig of root.querySelectorAll('.mediaPlate')){
if(fig._retired)continue;
fig._retired=true;
cancelMediaSeek(fig);stopMediaWatch(fig);
const v=fig.querySelector('video');
if(v){
v.pause();v.removeAttribute('src');v.removeAttribute('poster');v.load()
}
fig._controls=null;fig._startGif=null
}
}
function missingMedia(fig){
if(!fig.isConnected||fig._retired)return;
const note=document.createElement('span');note.className='mediaFallback';note.setAttribute('role','status');
note.textContent='配图无法加载，请检查同目录的可视化原理图文件夹';
fig.querySelector('.mediaStage')?.replaceChildren(note);
fig.querySelector('.mediaBar')?.remove();fig.querySelector('.mediaSteps')?.remove();
appear(note)
}
function bindMediaPlate(fig){
if(!fig||fig._bound)return;
const v=fig.querySelector('.mediaVideo');
fig._bound=true;
if(!v){
const image=fig.querySelector('.mediaImg');
if(image?.complete&&!image.naturalWidth)missingMedia(fig);
else image?.addEventListener('error',()=>missingMedia(fig),{once:true});
return
}
const fallback=()=>{
const st=fig.querySelector('.mediaStage'),p=fig.dataset.mediaPath;
if(!st||!p||!st.contains(v)||fig._retired||!fig.isConnected)return;
const requested=!!fig._pendingSeek||fig._requested;
cancelMediaSeek(fig);fig._controls=null;
if(fig.closest('#popup'))resetMagnifier();
stopMediaWatch(fig);fig._stepEnd=null;fig._stepLockIdx=null;v.pause();
fig.querySelectorAll('.mediaSteps,.mediaScrubWrap').forEach(x=>x.remove());
const img=new Image();img.className='mediaImg';img.alt=v.getAttribute('aria-label')||fig.dataset.mediaTitle||'';
if(v.poster)img.src=v.poster;
st.replaceChildren(img);
fig._startGif=()=>{
if(!fig.isConnected||fig._retired)return;
fig._startGif=null;
fig.querySelector('.mediaPrimaryBtn')?.remove();
const note=document.createElement('span');
note.className='mediaFallback';note.setAttribute('role','status');
note.textContent='当前播放 GIF，无法暂停或分步播放';
fig.querySelector('.mediaBar')?.prepend(note);appear(note);
img.onerror=()=>missingMedia(fig);
img.src=p
};
if(requested)fig._startGif();
if(fig.closest('#popup')){pop.querySelector('.magButton')?.remove();bindMagnifier(pop)}
};
if(v.error){fallback();return}
v.addEventListener('error',fallback,{once:true});
v.addEventListener('loadedmetadata',()=>{
if(fig._retired||!fig.isConnected)return;
if(Number.isFinite(v.duration)&&v.duration>0){
fig.dataset.duration=String(v.duration);
const sc=fig.querySelector('.mediaScrub');if(sc)sc.max=v.duration;
}
syncMediaPlate(fig);
});
v.addEventListener('play',()=>{if(!fig.isConnected||fig._retired||document.hidden){v.pause();return}syncMediaPlate(fig);startMediaWatch(fig)});
v.addEventListener('pause',()=>{stopMediaWatch(fig);syncMediaPlate(fig)});
v.addEventListener('ended',()=>{fig._stepEnd=null;fig._stepLockIdx=null;stopMediaWatch(fig);syncMediaPlate(fig)});
v.addEventListener('timeupdate',()=>syncMediaPlate(fig));
syncMediaPlate(fig);
}
function pauseAllMedia(exceptFig=null){
document.querySelectorAll('.mediaPlate').forEach(fig=>{
if(fig===exceptFig||fig._retired)return;
cancelMediaSeek(fig);fig._requested=false;
const v=fig.querySelector('.mediaVideo');
fig._stepEnd=null;stopMediaWatch(fig);
if(v&&!v.paused)v.pause();
syncMediaPlate(fig);
});
}
function mediaPlayToggle(b){
const fig=b?.closest?.('.mediaPlate')||$('.mediaPlate');if(!fig)return;
bindMediaPlate(fig);
cancelMediaSeek(fig);
if(fig._startGif){fig._startGif();return}
const v=fig.querySelector('.mediaVideo');if(!v)return;
pauseAllMedia(fig);
if(!v.paused&&!v.ended){
fig._stepEnd=null;v.pause();syncMediaPlate(fig);return
}
fig._stepEnd=null;fig._stepLockIdx=null;
const dur=Number(fig.dataset.duration)||v.duration||18;
if(v.ended||v.currentTime>=dur-0.08){try{v.currentTime=0}catch{}}
fig._requested=true;
const p=v.play();if(p&&p.catch)p.catch(()=>{if(!fig._retired)syncMediaPlate(fig)});
syncMediaPlate(fig);
}
function mediaPlayStep(b,idx){
const fig=b?.closest?.('.mediaPlate')||$('.mediaPlate');if(!fig)return;
bindMediaPlate(fig);
cancelMediaSeek(fig);
if(fig._startGif){fig._startGif();return}
const v=fig.querySelector('.mediaVideo');if(!v)return;
const m=mediaByCode(fig.dataset.mediaCode);
const steps=m?.steps||[];
if(!steps[idx])return;
pauseAllMedia(fig);
const s=steps[idx];
if(!v.paused&&!v.ended&&fig._stepLockIdx===idx&&fig._stepEnd!=null){
fig._stepEnd=null;v.pause();syncMediaPlate(fig);return
}
fig._stepLockIdx=idx;
fig._stepEnd=s.end;
const go=()=>{
fig._pendingSeek=null;
if(fig._retired||!fig.isConnected||document.hidden||!fig.contains(v))return;
try{v.currentTime=Math.max(0,s.start)}catch{}
fig._requested=true;
const p=v.play();if(p&&p.catch)p.catch(()=>{if(!fig._retired)syncMediaPlate(fig)});
syncMediaPlate(fig);
};
if(v.readyState>=1)go();
else{fig._pendingSeek={video:v,apply:go};v.addEventListener('loadedmetadata',go,{once:true});if(v.networkState!==2)v.load()}
}
function mediaScrubInput(inp){
const fig=inp?.closest?.('.mediaPlate');if(!fig)return;
bindMediaPlate(fig);
cancelMediaSeek(fig);
if(fig._startGif){fig._startGif();return}
const v=fig.querySelector('.mediaVideo');if(!v)return;
fig._scrubbing=true;fig._stepEnd=null;fig._stepLockIdx=null;
if(!v.paused)v.pause();
const val=Number(inp.value)||0;
try{v.currentTime=val}catch{}
const dur=Number(fig.dataset.duration)||v.duration||18;
inp.parentElement?.style.setProperty('--done',dur?val/dur:0);
syncMediaPlate(fig);
fig._scrubbing=false;
}
function saveMedia(code){
const m=mediaByCode(code);
if(!m){toast('未找到可保存的媒体文件');return}
const a=document.createElement('a');
a.href=m.path;a.download=m.file;
if(location.protocol==='file:'){a.target='_blank';a.rel='noopener'}
a.click();
toast(location.protocol==='file:'?'已在新标签页打开 '+m.file+'（右键图片即可另存为）':'已请求保存 '+m.file)
}

function enlargeArt(targetEl){
const plane=targetEl?.closest?.('.artbook')||$('.artbook');if(!plane)return;
if(pop.open&&plane.closest('#popup')){dismissLayer();return}
prepareExclusiveDialog(pop);
trackLayer('art');
pop.source=plane.querySelector('.zoomArt,[data-act=enlargeArt]')||plane.querySelector('button');
if(plane.classList.contains('mediaPlate')){
const {mediaCode:code,mediaMode:mode,mediaPath:path,mediaTitle:title}=plane.dataset;
if(mode==='animated'&&plane.querySelector('.mediaVideo')){
bindMediaPlate(plane);
const r=plane.getBoundingClientRect();
const anchor=document.createElement('div');
anchor.className='mediaAnchor';anchor.style.height=r.height+'px';
plane.before(anchor);
pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(title)+'</h2><div>'+btn('saveMedia:'+code,icon('save',16)+'保存动图','plain','保存原版 GIF 动图')+ib('close','close','关闭')+'</div></div><div class="artWall mediaWall isVideoWall"></div>';
const wall=pop.querySelector('.mediaWall');
if(wall.moveBefore)wall.moveBefore(plane,null);else wall.append(plane);
pop.setAttribute('aria-labelledby','popTitle');
if(!pop.open)pop.showModal();bindMagnifier(pop);syncMediaPlate(plane);moveFrom(r,pop);
return
}
pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(title)+'</h2><div>'+btn('saveMedia:'+code,icon('save',16)+'保存图片','plain','保存高清本地图片')+ib('close','close','关闭')+'</div></div>'+
'<div class="artWall mediaWall" data-media-code="'+esc(code)+'" data-media-path="'+esc(path)+'"><img class="mediaZoomImg" src="'+esc(path)+'" data-src="'+esc(path)+'" alt="'+esc(plane.querySelector('.mediaImg')?.alt||title)+'"></div>';
pop.setAttribute('aria-labelledby','popTitle');
const r=plane.getBoundingClientRect();if(!pop.open)pop.showModal();bindMagnifier(pop);moveFrom(r,pop);
return
}
const a=mountedPlate();
const dark=document.documentElement.dataset.theme==='night',title=glossary?.name||a.title;
pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(title)+'</h2><div>'+btn('saveArt',icon('save',16)+'保存图片','plain','保存当前图解为 SVG 图片')+ib('close','close','关闭')+'</div></div><div class="artWall">'+pagePlate(a,false,dark,'wall').svg+pagePlate(a,true,dark,'wall').svg+'</div>';
pop.setAttribute('aria-labelledby','popTitle');
const r=plane.getBoundingClientRect();if(!pop.open)pop.showModal();bindMagnifier(pop);moveFrom(r,pop)
}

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
if(o.regions)return;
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
if(!o.regions)setMapHover(o,null)
});
view.addEventListener('wheel',e=>{
if(o.drag||o.wrapper.classList.contains('mobilePanorama'))return;
if(o.regions&&o.cam.k===1&&view.scrollHeight>view.clientHeight+2&&!e.ctrlKey&&!e.metaKey)return;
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


/* A map stop, history entry, bookmark and article share one stable ID. */
const topicsFirst={
'u3p-1':['u3p-5','u3p-2','u3h-4','u1p-6','x01','u3p-10','u4p-1','u9p-5','u4p-4'],'x01':['u3p-1','u9p-1','x14','u9p-5'],'u3p-2':['x03','x04','u3j-9','u3h-4','u3p-1'],
'u3p-5':['u3j-8','u3j-11','u3j-13','u3h-1','u3p-1','u3p-6','u3j-7','u3j-15','u3j-4'],'u3p-6':['u3p-5','u3j-8','u3j-1','u3j-7'],'u3j-8':['u3p-5','u3p-6','u3j-9','u3j-15','u3j-11','u3j-13','u9h-6'],
'u3h-4':['u3h-6','x09','u3h-15','u6p-1','x10','u1p-6'],'u3h-6':['u3h-4','x10','u3h-7','u3h-9'],'u3h-7':['x10','u3h-6','x12','u3h-14'],'u3h-15':['x11','u7j-1','u3h-4','u3h-9'],
'u3h-1':['u3p-5','u3j-7','u3h-4','u3h-12'],'u6p-1':['u3h-4','u6j-1','u6p-4','u1p-6'],'u7h-5':['u2h-1','u3j-1','u9h-9','u7j-3'],'u7h-6':['u4p-5','u4j-4','u10j-5','u7j-1'],
'u1p-6':['u3p-1','u6p-1','u1p-1','u1j-6'],'u9h-13':['u3j-9','u9h-9','u3h-17','u9h-14']
};
const mapShortName=a=>a.title;
function clusterChoices(a){
const node=universeByID.get(a.id);if(node.ordered)return node.ordered;
const ranked=topicsFirst[a.id]||[],links=a.links.slice();
const score=k=>{let name=U[k[0]].order,v=ranked.indexOf(k[0]);return v>=0?1000-v:k[3].startsWith('bridge')?75:k[3].startsWith('read')?74:50-Math.min(40,Math.abs(name-a.order))};
links.sort((l,r)=>score(r)-score(l));return node.ordered=links
}
/* Keep a meaningful unit on the same line when a Chinese title has to wrap. */
let segmenter;
const groupedNames=new Map();
const reservedWords=/^(逐层|逐步|进行|预测|生成|识别|同一|老师|学生|每次|结果|不同|下一个|从而|日常|训练|位置|每个|重复|原来|人工智能素养|生成式人工智能|人工智能|机器学习|深度学习|精确率|准确率|召回率|生成式|语言模型|模型幻觉|无监督学习|置信度|多模态|训练集|验证集|测试集|大模型|神经网络|卷积核|Transformer|中小学|信息茧房|数据集|注意力|过拟合|欠拟合|相似度|语音识别|识别出|计算机|智能体|图形处理器|二分类|交叉核验|深度伪造|正样本|负样本|词元|加权和|误差|权限|不确定性|核对|抽样|提示词|分辨率|标注|嵌入|转写|去噪|非线性|反例|预训练|大语言模型|只需|语料库|会不会|是什么|哪里|可靠性|自动化|信息量|比例|自注意力|影响力|中位数)/;
function grouped(s){
if(groupedNames.has(s))return groupedNames.get(s);
if(segmenter===undefined)try{segmenter=new Intl.Segmenter('zh-Hans',{granularity:'word'})}catch{segmenter=null}
const output=groupText(s);
if(s.length<=60&&groupedNames.size<1800)groupedNames.set(s,output);
return output
}
function groupText(s){
if(!segmenter)return esc(s);
const out=[];let rest=s,start='',pieces=[];
while(rest){
const item=rest.match(reservedWords)?.[0]||segmenter.segment(rest)[Symbol.iterator]().next().value.segment;
rest=rest.slice(item.length);
if(/^\s+$/.test(item)){pieces.push({space:true,text:item});continue}
if(/^[“「《（]$/.test(item)){start+=item;continue}
if(/^([，。、；：:·？！…）”」》%]+|的|了|着|吗|呢|过|率)$/.test(item)&&pieces.length&&!pieces[pieces.length-1].space){pieces[pieces.length-1].text+=item;continue}
pieces.push({space:false,text:start+item});start=''
}
for(const p of pieces)out.push(p.space?p.text:'<span class="sense">'+esc(p.text)+'</span>');
return out.join('')+esc(start)
}
function topicHeading(a){
let s=a.title;
const breaks={'u3p-2':'识别、预测|与生成','u9p-5':'输入、处理|与输出','u3h-4':'生成式 AI |与大语言模型','u3h-6':'词元|与下一步预测','u3h-1':'神经网络|与深度学习','u6h-1':'复杂提示|的组织','u6h-3':'图文与语音|的选择','u7j-6':'筛选、整合|与引用','u11j-1':'事实、观点|与立场','u1p-6':'生成工具|的使用边界','u1j-1':'人的主导权|与尊严','u4p-1':'身边的|智能工具','u9p-1':'顺序、条件|与循环','u9h-1':'训练集、|验证集|与测试集','u9h-9':'准确率、|精确率|与召回率','u10h-1':'边界、规模|与累积','u12p-1':'从需求|想到用途','u12h-1':'技术路线|选择','x19':'广度优先与|深度优先搜索','x21':'生成式搜索|与逐句核查','x22':'反向搜图|与旧图新用','x24':'AI 写作检测|与误判','x25':'语音克隆|与身份核验','x26':'AI 陪伴与|虚拟亲密关系','x27':'发布 AI 内容|的声明义务','x29':'基准测试|与多维评测'};
let text=breaks[a.id]||'';
if(!text&&s.length>5&&s.includes('与'))text=s.replace('与','|与');
if(text&&text.replaceAll('|','')===s)return text.split('|').map(k=>'<span class="sense">'+esc(k)+'</span>').join('');
return grouped(s)
}

let orbitView=null,orbitResize=null,travelLog=[],restoringMap=null,atlasBookmark=null;
const hoverGraph=matchMedia('(hover: hover)');
function cameraRecord(o){
const cam=o.flight?.dest||o.cam;
const first=!!window.resumeInput;
const scroll=first?0:o.chapter?.origin?.scroll??(o.viewport.scrollTop||o.host.scrollTop);
return {id:o.a.id,mode:o.tab,large:o.large,all:o.regions,
poseVersion:2,cam:{...cam},scroll:first||o.regions?0:o.dock.scrollTop,mapScroll:scroll,travelScroll:first||o.regions?0:o.path.querySelector('.breadWalk')?.scrollLeft,
depart:o.departOverview?{...o.departOverview}:null,
undo:o.moves.slice(-48).map(v=>v.old?[v.id,v.old.x,v.old.y]:[v.id]),
moved:Array.from(o.manual,([id,v])=>[id,v.x,v.y])}
}
function rememberMap(){
const o=orbitView;
return !o?atlasBookmark:{...cameraRecord(o),trail:[...o.trail],previousViews:o.previousViews}
}
function restorePositions(o,old){
o.moves=[];o.manual=new Map();
if(old?.poseVersion!==2)return;
const list=value=>Array.isArray(value)?value.filter(row=>Array.isArray(row)&&U[row[0]]):[];
const valid=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=1&&y>=0&&y<=1;
for(const [id,x,y]of list(old.moved))if(valid(x,y))o.manual.set(id,{x,y});
for(const [id,x,y]of list(old.undo).slice(-48))o.moves.push({id,old:valid(x,y)?{x,y}:null})
}
function oldCameras(old,ids){
return ids.slice(0,-1).map((id,i)=>{
const state=old?.previousViews?.[i];
return state?.id===id?state:{id}
})
}
function mapRewind(slot){
const o=orbitView;
if(!o||slot<0||slot>=o.trail.length-1){if(openSurface())dismissLayer();return}
const id=o.trail[slot],past=o.previousViews[slot],prefix=o.trail.slice(0,slot+1);
const directRewind=()=>{
retireLayer();
travelLog=prefix;article=U[id];section=article.section;remember('current',article.id);
updatePoint(o,article,{...past,trail:prefix,previousViews:o.previousViews.slice(0,slot)},false);
syncRoute()
};
for(let n=browseHistory.length-1;n>=0;n--){
const older=browseHistory[n];
if(older.chapter||older.page!=='explore'||older.key!==id||older.travel?.length!==prefix.length||older.travel.some((k,j)=>k!==prefix[j]))continue;
const gap=browseHistory.length-n;
if(historyCursor>=gap&&history.state?.depth===historyCursor){
const over=history.state?.layer?1:0;
if(!over)syncRoute();
goHistory(-gap-over,directRewind);return
}
break
}
directRewind()
}
function validTrail(raw,id){
const items=Array.isArray(raw)?raw.filter(k=>typeof k==='string'&&U[k]).slice(-128):[];
return items[items.length-1]===id?items:[id]
}
function atlasPath(o){
const list=o.trail,prev=list.length>1?list[list.length-2]:undefined;
const show=list;
const crumbs=show.map((id,j)=>{
const item=U[id];
return j===show.length-1?'<b aria-current="page">'+esc(mapShortName(item))+'</b>':
btn('trailAt:'+j,esc(mapShortName(item)),'pathNode','回到'+mapShortName(item))
}).join(icon('go',13));
return (browseHistory.length||historyCursor||list.length>1?ib('mapReturn','back','返回上一处','pathBack',19):'')+
(prev?btn('showTrail',icon('trail',18),'ib pathLog','查看浏览足迹','aria-haspopup="dialog" aria-controls="mapPanel"')+'<div class="breadWalk">'+crumbs+'</div>':'')
}
function nodeRelation(o){
const prev=o.previous;if(!prev)return '';
const verb=o.incoming;
const source=btn('trailAt:'+(o.trail.length-2),esc(mapShortName(prev.a)),'previousTopic','回到'+mapShortName(prev.a));
if(verb){
return '<div class="fromTopic"><div><span>来自</span>'+source+'<i></i><strong>'+esc(verb[4])+'</strong></div>'+
'<p class="threadExplanation">'+grouped(verb[2])+'</p></div>'
}
const title='查看推算路径';
return '<div class="fromTopic indirect"><div><span>来自</span>'+source+'</div>'+btn('showBridge',icon('trail',17)+title+icon('go',15),'showRoute','','aria-description="根据直接关联推算一条最短路径"')+'</div>'
}

function nearbyNames(o){
const a=o.a;
if(o.tab==='terms'){
return '<div class="atlasTermList">'+a.terms.map(key=>btn('term:'+key,'<span>'+esc(W[key].name)+'</span>'+icon('go',14),'anchorWord')).join('')+
btn('dict',icon('book',16)+'打开词典'+icon('go',15),'allGloss')+'</div>'
}
return '<div class="linkedList">'+clusterChoices(a).map(([key,kind,why,edge,label])=>{
const v=U[key],past=o.previous?.id===key;
return btn(past?'trailAt:'+(o.trail.length-2):'focusConcept:'+key,
'<i></i><b>'+esc(v.title)+'</b><small>'+esc(label)+'</small>'+icon(past?'back':'go',15),'adjacentTopic','',
'style="'+mapInk(dimensionColor(v))+'" aria-description="'+esc(why)+'" data-rel="'+key+'" data-kind="'+kind+'"')
}).join('')+'</div>'
}
function readingActions(a){
const anim=hasAnimMedia(a);
const play=anim&&!lowMotion.matches;
const label=anim?(play?'查看原理动图':'查看图解与详解'):'阅读图解与详解';
return btn('read:'+a.id,icon(play?'play':'book',16,!!play)+label,'readFocus','','data-purpose="'+(play?'play':'read')+'"')+
(anim?btn('read:'+a.id,icon('book',16)+'阅读完整详解','lookInside','','data-purpose="read"'):'')
}
function bookPanel(o){
const a=o.a,group=o.point.group;
const tag=btn('mapSection:'+group,'<span>'+shortIndex(group+1)+'</span>'+esc(a.section)+icon('go',14),'topicBadge','','style="'+mapInk(chapterColor(group))+'"');
const pair='<div class="mapSwitch" role="group" aria-label="继续探索">'+[['linked','关联',a.links.length],['terms','词条',a.terms.length]].map(([key,k,n])=>btn('switchList:'+key,k+' <small>'+n+'</small>','mapOption','','aria-pressed="'+(key===o.tab)+'"')).join('')+
btn('connections','关联理由'+icon('go',14),'viewRelated','关联理由','aria-haspopup="dialog" aria-controls="mapPanel"'+(o.tab==='linked'?'':' hidden'))+'</div>';
const toggler=btn('mapCollapse','<b>'+esc(a.title)+'</b><span>'+(o.large?'收起':'关联 '+a.links.length)+'</span>'+icon(o.large?'down':'up',16),
'sizeDock','','aria-expanded="'+o.large+'"');
o.dock.innerHTML=toggler+'<div class="topicBody"><div class="dockTop">'+tag+'</div><h1>'+topicHeading(a)+'</h1>'+
'<div class="shortRead"><p class="define">'+grouped(a.definition)+'</p>'+nodeRelation(o)+'</div>'+
'<div class="discover">'+readingActions(a)+'</div>'+pair+'<div class="nearEntries">'+nearbyNames(o)+'</div></div>';
o.path.innerHTML=atlasPath(o);
o.path.hidden=o.regions||!o.path.firstElementChild||!!o.chapter;
o.wrapper.classList.toggle('wideDock',o.large);
o.host.setAttribute('aria-label',a.title+'，'+a.links.length+' 个直接关联，方向键移动，加减号缩放')
}
function allNeighbours(){
if(orbitView?.peek)retirePaper();
const a=article,d=$('#mapPanel');
prepareExclusiveDialog(d);
trackLayer('links');
d.innerHTML='<div class="relationTop"><h2>'+esc(a.title)+' · 关联理由</h2>'+ib('closeMap','close','关闭关联')+'</div>'+
'<div class="relationList">'+clusterChoices(a).map(([k,kind,why,key,tag])=>btn('followLink:'+k,'<div><small>'+esc(tag)+'</small><b>'+esc(U[k].title)+'</b></div><span>'+esc(why)+'</span>'+icon('go',17),'allLink')).join('')+'</div>';
d.setAttribute('aria-label',a.title+' 的全部关联');if(!d.open)d.showModal();d.scrollTop=0
}
function showTrail(bridge=false){
const d=$('#mapPanel'),o=orbitView;if(!o)return;
prepareExclusiveDialog(d);
const indirect=o.previous&&!o.incoming;
bridge=!!bridge&&!!indirect;
trackLayer('trail',{bridge});
const rows=bridge?o.hops:o.trail;
const path='<ol class="routeHistory">'+rows.map((id,i)=>{
const source=i?U[rows[i-1]]:null,current=U[id],edge=source?.links.find(x=>x[0]===id);
const label=edge?'<small>'+esc(edge[4])+'</small>':source?'<small>跨区跳转</small>':'';
const count=bridge?(i===0?icon('trail',14):icon('down',15)):shortIndex(i+1);
const unit='<span class="stepIndex">'+count+'</span><strong>'+esc(current.title)+'</strong>'+label;
const name=i===rows.length-1?'<div class="readingHere" aria-current="step">'+unit+'</div>':
btn(bridge?'followLink:'+id:'trailAt:'+i,unit+icon('go',16),'jumpEntry');
return '<li>'+name+(edge?'<p>'+esc(edge[2])+'</p>':'')+'</li>'
}).join('')+'</ol>';
const title=bridge?'推算出的最短路径':'浏览足迹';
const extra=!indirect?'':btn(bridge?'showTrail':'showBridge',bridge?'浏览足迹':'推算路径','swapTrail');
d.innerHTML='<div class="relationTop stickyTrail"><h2>'+title+'</h2>'+extra+ib('closeMap','close','关闭路径')+'</div><div class="walkHistory">'+path+'</div>';
d.setAttribute('aria-label',title);if(!d.open)d.showModal();d.scrollTop=bridge?0:d.scrollHeight;
d.querySelector('.relationTop .ib')?.focus({preventScroll:true})
}
const shortIndex=n=>String(n).padStart(2,'0');

function returnOverview(){
const o=orbitView;
if(page==='explore'&&o?.regions&&!o.chapter){
endSearch();
if(document.body.classList.contains('drawer'))dismissLayer();
stopFlight(o);finishBounce(o);
o.cam=frameTopic();o.host.scrollTop=0;o.viewport.scrollTop=0;
mapTransform(o);
if(urlKey())syncRoute();
return
}
enterOrbit(article.id,true)
}
function connectOverview(o){
const bar=o.host.querySelector('.routeIndex'),stops=Array.from(bar.children);
let last=-1,drag=null;
function highlight(i){
if(i===last)return;
if(last>=0){
o.regionalButtons[last].removeAttribute('data-pointed');
stops[last].removeAttribute('data-pointed')
}
last=i;
if(i===-1){delete o.wrapper.dataset.highlight;delete bar.dataset.preview;return}
const item=o.regionalButtons[i];
item.setAttribute('data-pointed','');stops[i].setAttribute('data-pointed','');
o.wrapper.dataset.highlight=item.parentElement.dataset.lane;
const mini=matchMedia('(max-width:939px)').matches;
bar.style.setProperty('--location',stops[i].style.getPropertyValue(mini?'--u':'--x'));
bar.style.setProperty('--tip-y',stops[i].style.getPropertyValue(mini?'--v':'--y'));
bar.dataset.preview=stops[i].getAttribute('aria-label')
}
function index(node){
const item=node?.closest?.('.routeStop,.sectionPoint');
return item?Number(item.dataset.locus??item.dataset.group):-1
}
function direct(e){
if(drag||e.pointerType==='touch')return;
const n=index(e.target);
if(n!==-1)highlight(n)
}
const exit=e=>{
if(drag||index(e.relatedTarget)!==-1)return;
highlight(index(document.activeElement))
};
for(const box of [bar,o.zones]){
box.addEventListener('pointerover',direct);
box.addEventListener('focusin',direct);
box.addEventListener('pointerleave',exit);
box.addEventListener('focusout',e=>highlight(index(e.relatedTarget)))
}
const clearDrag=()=>{drag=null;delete bar.dataset.scrub;highlight(-1)};
bar.addEventListener('pointerdown',e=>{
if(!e.isPrimary||e.button!==0)return;
const first=index(e.target);if(first<0)return;
drag={id:e.pointerId,x:e.clientX,y:e.clientY,slot:first};
if(e.pointerType==='touch')highlight(first)
});
bar.addEventListener('pointermove',e=>{
if(!drag||drag.id!==e.pointerId)return;
if(!e.buttons){clearDrag();return}
if(!drag.rect){
const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
if(Math.max(dx,dy)<7)return;
if(dy>dx){clearDrag();return}
drag.rect=bar.getBoundingClientRect();
drag.points=stops.map(stop=>{
const rect=stop.getBoundingClientRect();
return [rect.left+rect.width/2,rect.top+rect.height/2]
});
try{bar.setPointerCapture(e.pointerId)}catch{clearDrag();return}
bar.dataset.scrub=''
}
let nearest=Infinity,slot=-1;
for(const [i,[x,y]] of drag.points.entries()){
const d=(e.clientX-x)**2+(e.clientY-y)**2;
if(d<nearest){nearest=d;slot=i}
}
drag.slot=nearest>10000?-1:slot;
highlight(drag.slot)
});
bar.addEventListener('pointerup',e=>{
if(!drag||drag.id!==e.pointerId)return;
const commit=drag.rect&&drag.slot>=0?stops[drag.slot]:null;
clearDrag();if(commit)commit.click()
});
bar.addEventListener('pointercancel',clearDrag);
bar.addEventListener('lostpointercapture',e=>{if(e.target===bar&&drag)clearDrag()});
bar.addEventListener('pointerleave',()=>{if(drag&&!drag.rect)clearDrag()});
bar.addEventListener('keydown',event=>{
if(event.altKey||event.ctrlKey||event.metaKey)return;
const i=index(event.target),n=stops.length;
const next={Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n}[event.key];
if(next===undefined)return;
event.preventDefault();event.stopPropagation();stops[i].tabIndex=-1;stops[next].tabIndex=0;
stops[next].focus({preventScroll:true})
});
o.stops=stops
}
function renderOrbit(){
const old=restoringMap?.id===article.id?restoringMap:null;
restoringMap=null;
const map=document.getElementById('overview').content.firstElementChild.cloneNode(true);
const mobile=matchMedia('(max-width:939px),(max-height:569px)').matches;
map.classList.toggle('mobilePanorama',mobile);
map.querySelector('.globeRegions').dataset.fit=mobile?'mini':matchMedia('(max-width:1129px)').matches?'small':'full';
area.replaceChildren(map);mountPaths(map);
const canvas=$('.galaxyView');
const o=orbitView={
host:$('.atlasSky'),wrapper:$('.universe'),dock:$('.topicDock'),path:$('.recordNow'),
names:$('.starNames'),zones:$('.globeRegions'),regionalButtons:$$('.sectionPoint'),hotInfo:$('.focusHint'),
viewport:$('.mapViewport'),world:$('.mapWorld'),canvas,gfx:null,
get hops(){return shortestJourney(this.previous?.id,this.point.id)},pointers:new Map()
};
connectOverview(o);
updatePoint(o,article,old);
wireMap(o);
orbitResize=new ResizeObserver(()=>{
if(orbitView===o&&!o.chapter&&(o.w!==o.viewport.clientWidth||o.h!==o.viewport.clientHeight||o.pixel!==devicePixelRatio))resizeOrbit()
});
orbitResize.observe(o.viewport)
}
function leaveOrbit(){
const o=orbitView;if(!o)return;
mountPaths(null);
finishBounce(o);atlasBookmark=rememberMap();
atlasBookmark.savedChapter=chapterLocation();
if(o.chapter)retireChapter(o,true);
stopFlight(o);
orbitResize?.disconnect();orbitResize=null;
clearTimeout(o.saveLater);orbitView=null
}
function saveCamera(o){
clearTimeout(o.saveLater);
o.saveLater=setTimeout(()=>{
if(orbitView===o&&!o.flight&&!o.drag&&!o.bounce&&!history.state?.layer)syncRoute()
},transitions.change)
}
function resizeOrbit(initial=false){
const o=orbitView;if(!o||!o.host.isConnected)return;
if(o.chapter)return;
if(initial===true&&window.resumeInput&&o.regions&&o.cam.k===1&&!o.cam.x&&!o.cam.y){
const compact=o.wrapper.classList.contains('mobilePanorama');
const go=o.host.querySelector('.fitMap span');
if(go)go.textContent=(compact?'继续看上次：':'继续看：')+o.a.title;
placeResume(o);
return
}
const n=o.regions?0:Math.ceil(o.a.links.length/2);
const viewW=o.viewport.clientWidth,viewH=o.viewport.clientHeight;
const minHeight=o.regions?0:viewW<690?Math.max(268,n*69+12):Math.max(340,n*66+10);
const fit=(viewW<(o.regions?940:684)||(o.regions&&innerHeight<570))?'mini':viewW<1130?'small':'full';
o.zones.dataset.fit=fit;
const mobilePano=o.regions&&fit==='mini';
const toggleSpan=o.host.querySelector('.fitMap span');
if(toggleSpan)toggleSpan.textContent=o.regions?(mobilePano?'继续看上次：'+o.a.title:'继续看：'+o.a.title):'十章总地图';
const shortLocal=!o.regions&&viewH>80&&viewH<minHeight;
o.wrapper.classList.toggle('mobilePanorama',mobilePano);
placeResume(o);
o.wrapper.classList.toggle('shortGraph',shortLocal);
o.world.style.setProperty('--graph-min-h',shortLocal?minHeight+'px':'100%');
o.w=viewW;o.h=shortLocal?minHeight:viewH;
if(o.w<80||o.h<80)return;
o.pixel=devicePixelRatio;
o.wrapper.querySelector('.mapUndo').hidden=o.regions||!o.moves.length;
mapTransform(o);
if(o.regions){
if(o.gfx){o.canvas.width=0;o.canvas.height=0;o.gfx=null}
return
}
if(!o.gfx)o.gfx=o.canvas.getContext('2d');
refreshMapPalette(o);
const ratio=Math.max(1,Math.min(2.5,o.pixel||1,Math.sqrt(4400000/(o.w*o.h))));
const width=Math.round(o.w*ratio),height=Math.round(o.h*ratio);
if(o.canvas.width!==width)o.canvas.width=width;
if(o.canvas.height!==height)o.canvas.height=height;
o.gfx.setTransform(width/o.w,0,0,height/o.h,0,0);
arrangeLocalMap(o);
if(o.peek)drawPaper(o);
if(o.hover&&!o.hotInfo.hidden)hintCorner(o,o.hover)
}
function placeResume(o){
const intro=o.host.querySelector('.guideActions');
const current=recentVisits[0],last=current?.t==='w'?W[current.id]:U[current?.id];
const active=!!(last&&o.regions&&!o.chapter);
const shortcut=intro.querySelector('.resumeRead');
if(active&&shortcut?.dataset.act!=='continueReading:'+last.id){
shortcut?.remove();
const text=(o.wrapper.classList.contains('mobilePanorama')?'继续看上次：':'继续看：')+(last.title||last.name);
intro.insertAdjacentHTML('afterbegin',btn('continueReading:'+last.id,icon('book',18)+'<span>'+esc(text)+'</span>'+icon('go',16),'resumeRead',text))
}else if(!active)shortcut?.remove();
o.wrapper.classList.toggle('inlineResume',active);
const progress=o.host.querySelector('.coverMeter');
if(progress){
progress.hidden=!visitedArticles.size;
if(visitedArticles.size){
const text='已看 '+visitedArticles.size+'/'+articles.length;
if(progress.textContent!==text)progress.textContent=text
}
}
}
function setRegionMode(o,regions){
clearPointer(o);o.regions=o.overviewRequested=!!regions;
if(!o.regions&&!o.localReady){
bookPanel(o);mountLocalMap(o);o.localReady=true
}
o.wrapper.classList.toggle('regions',o.regions);
o.names.hidden=o.regions;o.zones.hidden=!o.regions;
o.dock.hidden=o.regions;
o.path.hidden=o.regions||!o.path.firstElementChild||!!o.chapter;
o.wrapper.querySelector('.startGuide').hidden=!o.regions||!!o.chapter;
const toggle=o.host.querySelector('.fitMap');
toggle.setAttribute('aria-pressed',String(o.regions));
toggle.querySelector('span').textContent=o.regions?(o.zones?.dataset?.fit==='mini'?'继续看上次':'继续看：'+o.a.title):'十章总地图';
if(o.regions){
o.host.setAttribute('aria-label','概念图谱，可用方向键移动，使用加减号缩放');
const active=recentVisits[0],last=active?.t==='w'?W[active.id]?.unit:active?.id;
const currentSlot=o.chapter?.slot??universeByID.get(last)?.group??o.point.group;
for(const [i,b]of o.regionalButtons.entries()){
const current=currentSlot===i;
if(current)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
const stop=o.stops[i];
if(current)stop.setAttribute('aria-current','location');else stop.removeAttribute('aria-current');
stop.tabIndex=current?0:-1;
b.setAttribute('aria-expanded',String(o.chapter?.slot===i));
const nodes=chapterPoints[i]?.nodes||[];
const readCount=typeof visitedArticles!=='undefined'?nodes.filter(n=>visitedArticles.has(n.id)).length:0;
b.toggleAttribute('data-visited',readCount>0);
stop.toggleAttribute('data-visited',readCount>0);
b.style.setProperty('--covered',(100*readCount/nodes.length).toFixed(3)+'%');
const metaSmall=b.querySelector('.chapterName small');
if(metaSmall){
let prog=metaSmall.querySelector('.chapProg');
if(readCount>0){
if(!prog){prog=document.createElement('span');prog.className='chapProg';metaSmall.append(prog)}
prog.textContent='已看 '+readCount+'/'+nodes.length;
}else if(prog){prog.remove()}
}
}
}else o.host.setAttribute('aria-label',o.a.title+'，'+o.a.links.length+' 个直接关联，方向键移动，加减号缩放');
resizeOrbit(true)
}
function updatePoint(o,target,previous=null,reset=false){
if(o.peek)retirePaper();
if(o.chapter)retireChapter(o,true);
const focused=o.dock.contains(document.activeElement)||o.path.contains(document.activeElement)||o.names.contains(document.activeElement);
const changing=!!o.point,hasOrigin=changing&&!previous&&!reset;
const start=hasOrigin&&!o.regions&&o.sites?.get(target.id)?.box;
const handoff=start?viewPoint(o,start):null;
stopFlight(o);finishBounce(o);
const past=hasOrigin?[...o.previousViews,cameraRecord(o)].slice(-127):null;
travelLog=validTrail(previous?.trail||travelLog,target.id);
o.trail=[...travelLog];o.previousViews=past||oldCameras(previous,travelLog);
o.a=target;o.point=universeByID.get(target.id);
o.previous=universeByID.get(o.trail.length>1?o.trail[o.trail.length-2]:undefined);o.incoming=o.previous?.edges.get(o.point.id);
o.tab=previous?.mode==='terms'?'terms':'linked';o.large=!!previous?.large;
o.departOverview=previous?.poseVersion===2&&previous.depart?restorePose(o,previous.depart):null;
restorePositions(o,previous);o.hover=null;o.hotInfo.hidden=true;
const dest=restorePose(o,previous?.poseVersion===2?previous.cam:null);
o.cam=dest;
o.localReady=false;
setRegionMode(o,reset||previous?.all);
if(changing)updateHeader();
if(changing||previous?.mapScroll){
const scroller=o.wrapper.classList.contains('mobilePanorama')?o.host:o.viewport;
scroller.scrollTop=previous?.mapScroll||0
}
if(changing||previous?.scroll)o.dock.scrollTop=previous?.scroll||0;
const crumbs=o.path.querySelector('.breadWalk');
if(crumbs)crumbs.scrollLeft=previous?.travelScroll??crumbs.scrollWidth;
if(focused)o.host.focus({preventScroll:true});
if(changing&&!reducedMap()){
if(handoff&&!o.regions){
o.cam=cameraLimit({x:(.5-handoff.x/o.w)/.86,y:(.5-handoff.y/o.h)/.86,k:.86});
toCamera(o,dest)
}else if(!previous){
o.cam={...dest,k:1.12};toCamera(o,dest)
}
if(!o.regions)arrive(o.dock.querySelector('h1'),4)
}
}
function enterOrbit(key,reset=false,fromChapter=false){
const target=U[key]||article,inPlace=page==='explore'&&orbitView;
if(inPlace&&!reset&&!fromChapter&&!inPlace.regions){
if(inPlace.previous?.id===target.id){mapRewind(inPlace.trail.length-2);return}
if(inPlace.point.id===target.id){cameraAction('mapHome');return}
}
const same=!reset&&inPlace&&inPlace.point.id===target.id&&!fromChapter;
if(!same)push();
const old=!inPlace&&!reset&&atlasBookmark?.id===target.id?atlasBookmark:null;
let pos=null;
if(reset){
travelLog=[target.id];
pos={id:target.id,all:true}
}else if(inPlace){
travelLog=[...inPlace.trail,target.id].slice(-128);
if(target.id===inPlace.point.id){
travelLog.pop();
pos={...rememberMap(),all:false,cam:inPlace.departOverview||frameTopic()}
}
}else if(old){
travelLog=validTrail(old.trail,target.id);
const keepPanorama=!!old.all&&!fromChapter;
pos={...old,all:keepPanorama,cam:keepPanorama?frameTopic():(old.all?old.depart||frameTopic():old.cam)}
}else{
travelLog=[target.id];
if(atlasBookmark?.id){
const {trail,previousViews,savedChapter,...last}=atlasBookmark;
travelLog=[...trail,target.id].slice(-128);
pos={id:target.id,all:!!atlasBookmark.all&&!fromChapter,trail:travelLog,previousViews:[...previousViews,last].slice(-127)}
}else if(!fromChapter){
pos={id:target.id,all:true}
}
}
const restoreChap=old?.savedChapter&&pos?.all&&!fromChapter?old.savedChapter:null;
article=target;page='explore';glossary=null;section=article.section;railTab='index';remember('current',article.id);
if(inPlace){
if(document.body.classList.contains('drawer'))drawer(false);
endSearch();updatePoint(inPlace,target,pos,reset)
}else{restoringMap=pos;show();if(restoreChap)restoreChapter(restoreChap)}
if(same)syncRoute();else saveRoute()
}
function cameraAction(kind,arg){
const o=orbitView;if(!o)return;
if(kind==='mapReturn'){
if(o.chapter){closeChapterStage(o,false);return}
if(historyCursor||browseHistory.length)back();
else if(o.trail.length>1)mapRewind(o.trail.length-2);
return
}
if(kind==='mapHome'||kind==='mapOverview'){
if(o.chapter){closeChapterStage(o,true);return}
const all=kind==='mapOverview'&&!o.regions;
if(all)o.departOverview={...(o.flight?.dest||o.cam)};
const dest=!all&&kind==='mapOverview'&&o.departOverview?restorePose(o,o.departOverview):frameTopic();
if(o.regions!==all){
stopFlight(o);finishBounce(o);
o.cam={...dest,k:dest.k*(all?1.13:.86)};
setRegionMode(o,all);o.host.scrollTop=0
}
toCamera(o,dest);return
}
if(kind==='zoomGraph'){
const c=o.flight?.dest||o.cam;
toCamera(o,{...c,k:c.k*(+arg>0?1.23:1/1.23)});return
}
if(kind==='mapUndo'){
finishBounce(o);const move=o.moves.pop();if(!move)return;
releaseNode(o,move);o.host.querySelector('.mapUndo').hidden=!o.moves.length;saveCamera(o);return
}
if(kind==='mapCollapse'){
o.large=!o.large;o.wrapper.classList.toggle('wideDock',o.large);
const b=o.dock.querySelector('.sizeDock');
b.querySelector('span').textContent=o.large?'收起':'关联 '+o.a.links.length;
b.querySelector('svg').outerHTML=icon(o.large?'down':'up',16);
b.setAttribute('aria-expanded',String(o.large));o.dock.scrollTop=0;
if(o.large)arrive(o.dock.querySelector('.topicBody'),4);
saveCamera(o);return
}
if(kind==='switchList'){
if(o.tab===arg)return;
o.tab=arg;clearPointer(o);
o.dock.querySelector('.viewRelated').hidden=arg!=='linked';
const panel=o.dock.querySelector('.nearEntries');
for(const b of o.dock.querySelectorAll('.mapOption'))b.setAttribute('aria-pressed',String(b.dataset.act==='switchList:'+arg));
panel.innerHTML=nearbyNames(o);arrive(panel,4);
if(panel.getBoundingClientRect().top>o.dock.getBoundingClientRect().bottom-120){
o.dock.scrollTop+=o.dock.querySelector('.mapSwitch').getBoundingClientRect().top-o.dock.getBoundingClientRect().top-12
}
saveCamera(o)
}
}
function clearPointer(o){
if(o.hover)setMapHover(o,null);
o.highlight=null;o.pinned=null;o.hotInfo.hidden=true
}
function hintCorner(o,key){
const {w,h,hotInfo:tip}=o;
const width=tip.offsetWidth,height=tip.offsetHeight,gap=7;
const boxes=[];
for(const site of o.sites.values()){
const z=viewPoint(o,site.box);
boxes.push({...mapRect(z.x,z.y,site.w*o.cam.k,site.h*o.cam.k),weight:site.id===key?1e4:site.base?100:5})
}
for(const line of o.lines){
if(!line.labelBox)continue;
const z=viewPoint(o,line.labelBox);
boxes.push({...mapRect(z.x,z.y,line.labelBox.w*o.cam.k,line.labelBox.h*o.cam.k),weight:line.key===key?1e4:2})
}
const xs=[w/2,width/2+gap,w-width/2-gap,w*.35,w*.65];
let best=null,score=Infinity;
for(let i=0;i<=24;i++)for(const x of xs){
const y=height/2+gap+i*(h-height-2*gap)/24;
const slot=mapRect(x,y,width,height);if(slot.l<0||slot.r>w)continue;
let penalty=Math.abs(w/2-x)/w+Math.min(i,24-i)*.25;
for(const b of boxes){
if(mapOverlap(slot,b,4))penalty+=b.weight*(1+Math.max(0,Math.min(slot.r,b.r)-Math.max(slot.l,b.l))*Math.max(0,Math.min(slot.b,b.b)-Math.max(slot.t,b.t))/800)
}
if(penalty<score){best=slot;score=penalty}
}
setMapBox(tip,best||mapRect(w/2,height/2+gap,width,height))
}
function setMapHover(o,key){
if(o.hover===key||o.peek||o.regions)return;
const bond=key&&o.point.edges.get(key);
o.hover=bond?key:null;
for(const b of o.dock.querySelectorAll('.adjacentTopic'))b.classList.toggle('seenTopic',b.dataset.rel===o.hover);
for(const site of o.sites.values()){
site.el.classList.toggle('lit',site.id===o.hover);
site.tag?.classList.toggle('litVerb',site.id===o.hover)
}
const tip=o.hotInfo;
if(bond){
tip.innerHTML='<strong>'+esc(U[key].title)+' · '+esc(bond[4])+'</strong>'+esc(bond[2]);
tip.hidden=false;hintCorner(o,key);arrive(tip,4)
}else tip.hidden=true;
paintNetwork(o)
}

/* Preview a completed step on the same stage as the article. The heading
belongs to the dock and the one row of step buttons belongs to the stage. */
function reducedMap(){return lowMotion.matches||document.hidden}
function drawPaper(o){
const p=o.peek;if(!p)return;
const d=scenes[o.a.animation],space=p.space;
space.classList.toggle('cinemaPaper',!!d);
const compact=space.clientWidth<690&&space.clientHeight>255;
const figure=document.createElement('figure');
figure.className='flyPaper';figure.dataset.i=p.order;
if(d){
const frame=getFrame(d,(p.order+.999)*d.duration,false,false,compact);
figure.innerHTML='<svg role="img" viewBox="0 0 1200 410" aria-label="'+esc(frame.words)+'"></svg>';
const svg=figure.firstElementChild;
if(compact){
const caption=document.createElement('figcaption');
const scene=phoneFrame(d,frame,{svg,caption,cover:false});
svg.innerHTML=backdrop().split('</defs>')[0]+'</defs>'+scene;
if(caption.firstElementChild?.textContent===d.steps[p.order])caption.firstElementChild.remove();
figure.append(caption)
}else svg.innerHTML=frame.html
}else{
figure.innerHTML=pagePlate(o.a,compact,o.night,'co').svg
}
space.replaceChildren(figure);
space.scrollTop=0
}
function browsePaper(o,n,instant=false){
const p=o.peek;if(!p)return;
const old=p.order;p.order=clamp(n,0,p.total-1);
if(old===p.order&&!instant)return;
drawPaper(o);
if(p.total>1){
p.container.querySelector('.platePrev').disabled=p.order===0;
p.container.querySelector('.plateNext').disabled=p.order===p.total-1;
for(const b of p.container.querySelectorAll('[data-sheet]')){
const on=+b.dataset.sheet===p.order;
b.setAttribute('aria-pressed',String(on));
if(on)b.parentElement.scrollLeft=b.offsetLeft-(b.parentElement.clientWidth-b.offsetWidth)/2
}
}
if(!instant){
tween(p.space.firstElementChild,{opacity:.76,transform:'translateX('+Math.sign(p.order-old)*6+'px)'},{opacity:1,transform:'none'});
if(history.state?.layer?.name==='peek')trackLayer('peek',{order:p.order})
}
}
function openPaper(n=0){
const o=orbitView;if(!o||o.chapter)return;
if(o.peek){dismissLayer();return}
const a=o.a,d=scenes[a.animation];
trackLayer('peek',{order:n});clearPointer(o);
const frame=document.createElement('section');
frame.className='closeMapView';frame.setAttribute('aria-label',a.title);
const steps=d?'<div class="paperSteps" role="group">'+d.steps.map((label,i)=>
btn('sheet:'+i,'<i>'+(i+1)+'</i><span>'+esc(label)+'</span>','goSheet','','data-sheet="'+i+'"')).join('')+'</div>':'';
frame.innerHTML=steps+'<div class="paperSpace" aria-live="polite"></div><div class="walkFilm">'+
(d?ib('paperStep:-1','back','上一步','platePrev',19):'')+
btn('closeMap',icon('close',17)+'回到图谱','paperReturn')+
(d?ib('paperStep:1','go','下一步','plateNext',19):'')+'</div>';
o.peek={container:frame,space:frame.querySelector('.paperSpace'),order:n,total:d?d.steps.length:1,from:document.activeElement};
o.wrapper.classList.add('inspecting');o.host.append(frame);
o.viewport.inert=true;o.path.inert=true;
for(const b of o.host.querySelectorAll('.cameraStrip button'))if(!b.classList.contains('nearbyPlate'))b.inert=true;
o.host.querySelector('.nearbyPlate').setAttribute('aria-pressed','true');
browsePaper(o,n,true);
const desk=o.peek.space;
arrive(frame,4);
let start=null;
desk.addEventListener('pointerdown',e=>{
if(e.button!==0)return;
desk.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY}
});
desk.addEventListener('pointerup',e=>{
const s=start;start=null;if(!s||!o.peek)return;
const dx=e.clientX-s.x,dy=e.clientY-s.y;
if(Math.abs(dx)>Math.max(26,Math.abs(dy)))browsePaper(o,o.peek.order+(dx<0?1:-1))
});
let last=0,total=0;
desk.addEventListener('wheel',e=>{
if(desk.scrollHeight>desk.clientHeight+1||!d)return;
e.preventDefault();e.stopPropagation();const now=performance.now();
if(now-last<transitions.change)return;
total+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
if(Math.abs(total)<24)return;
if(o.peek)browsePaper(o,o.peek.order+Math.sign(total));
total=0;last=now
},{passive:false});
frame.querySelector('.paperReturn').focus({preventScroll:true})
}
function retirePaper(){
const o=orbitView;if(!o?.peek)return;
const p=o.peek;o.peek=null;
o.viewport.inert=false;o.path.inert=false;
for(const b of o.host.querySelectorAll('.cameraStrip button'))b.inert=false;
o.host.querySelector('.nearbyPlate').setAttribute('aria-pressed','false');
o.wrapper.classList.remove('inspecting');
p.container.inert=true;p.container.style.pointerEvents='none';
tween(p.container,{opacity:1},{opacity:0},transitions.fast,()=>p.container.remove());
if(p.from?.isConnected&&p.from.offsetWidth)p.from.focus({preventScroll:true});else o.host.focus({preventScroll:true})
}
function paperKey(e){
const o=orbitView;
if(!o?.peek||!$('#matches').hidden||e.target?.closest?.('input,select,.find')||e.defaultPrevented||document.body.classList.contains('drawer'))return;
if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Escape'].includes(e.key)){
e.stopPropagation();e.preventDefault();
if(e.key==='Escape'){dismissLayer();return}
browsePaper(o,o.peek.order+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
}
}
document.addEventListener('keydown',paperKey,true);

/* Two-layer full-bleed Knowledge Graph workspace:
Layer 1: 10-chapter total map (3 clear stages).
Layer 2: Edge-to-edge full-screen Left Chapter Map (~296px calm rail) +
Right Centered Editorial Reader (720px unified measure),
zero modal cages, zero triple header stacking, zero occluded arrows. */

function chapterLocation(fresh=false){
const c=orbitView?.chapter;
if(!c)return null;
return {
slot:c.slot,
selectedId:c.selectedId||'',
full:!!c.full,
mobileMap:!!c.mobileMap,
origin:c.origin,
scroll:fresh?0:c.stage?.querySelector('.clusterScroll')?.scrollTop||0,
lensScroll:fresh?0:c.stage?.querySelector('.conceptLensBody')?.scrollTop||0
}
}

function restoreChapter(saved){
if(!Number.isInteger(saved?.slot)||!chapterPoints[saved.slot]||!orbitView)return;
openMapSection(saved.slot,true,saved.selectedId||'');
const c=orbitView.chapter;if(!c)return;
if(saved.origin&&typeof saved.origin.all==='boolean')c.origin=saved.origin;
if(saved.full){c.full=true;c.stage.querySelector('.chapterCard')?.classList.add('fullReader')}
if(saved.mobileMap&&touchDesk.matches)toggleMobileMap(true,true)
const sc=c.stage.querySelector('.clusterScroll'),ls=c.stage.querySelector('.conceptLensBody');
if(sc)sc.scrollTop=Math.max(0,Number(saved.scroll)||0);
if(ls)ls.scrollTop=Math.max(0,Number(saved.lensScroll)||0);
drawClusterEdges(orbitView)
}

function stopLensFilm(){releaseReadingPoint();pause();silence();playerSight?.disconnect();pauseAllMedia();if(orbitView?.chapter?.stage)releaseMedia(orbitView.chapter.stage)}

function chapterCrossSlots(slot,focusId=''){
const group=chapterPoints[slot];if(!group)return new Set();
const set=new Set();
const nodes=focusId&&U[focusId]?[universeByID.get(focusId)]:group.nodes;
for(const n of nodes){
if(!n)continue;
for(const [tid] of n.a.links){
const other=universeByID.get(tid);
if(other&&other.group!==slot)set.add(other.group)
}
}
return set
}

function renderSplitReader(o,lens=null){
const c=o?.chapter;if(!c)return '';
const id=c.selectedId,a=id&&U[id];
if(!a)return '';
article=a;glossary=null;section=a.section;
if(typeof trackVisit==='function')trackVisit(a,null);
const group=chapterPoints[c.slot];
const idx=group.nodes.findIndex(n=>n.id===a.id)+1;
const st=K[a.cell].stage;
const starred=saved.has(a.id);
const fullLabel=c.full?'显示左侧地图':'全屏阅读';
const turn=(dest,dir)=>dest?btn('turnLesson:'+dest.id,icon(dir==='prev'?'back':'go',18),'pageTurn '+dir,dest.a.title,'aria-keyshortcuts="'+(dir==='prev'?'ArrowLeft':'ArrowRight')+'"'):
'<span class="turnEnd" aria-hidden="true">'+icon(dir==='prev'?'back':'go',18)+'</span>';
const neighbors='<div class="pageTurns">'+turn(group.nodes[idx-2],'prev')+turn(group.nodes[idx],'next')+'</div>';
const meta='<i></i>第 '+(c.slot+1)+' 章<span class="lensChapName"> · '+esc(group.label)+'</span> · '+idx+'/'+group.nodes.length+' · <em>'+esc(st)+'</em>';
const content='<article class="entryPage splitEntry" style="--hue:'+dimensionColor(a)+'" data-page="'+a.id+'">'+entryPage(a,null)+'</article>';
if(lens){
const badge=lens.querySelector('.lensMeta'),turns=lens.querySelector('.pageTurns');
badge.style.cssText=mapInk(dimensionColor(a));badge.innerHTML=meta;
const updateTurn=(el,node,dir)=>{
if(!node||el.tagName!=='BUTTON'){el.outerHTML=turn(node,dir);return}
el.dataset.act='turnLesson:'+node.id;el.title=node.a.title;el.setAttribute('aria-label',node.a.title)
};
updateTurn(turns.firstElementChild,group.nodes[idx-2],'prev');
updateTurn(turns.lastElementChild,group.nodes[idx],'next');
const pin=lens.querySelector('.lensStar');
pin.dataset.act='lensStar:'+a.id;
pin.title=starred?'移出收藏':'收藏本篇';pin.setAttribute('aria-label',pin.title);
pin.setAttribute('aria-pressed',String(starred));pin.classList.toggle('starred',starred);
pin.querySelector('svg').toggleAttribute('data-active',starred);
const scroller=lens.querySelector('.conceptLensBody');
cancelFx(scroller);scroller.scrollTop=0;scroller.innerHTML=content;
return
}
const top='<div class="lensTop">'+
'<div class="lensMetaRow">'+
btn('closeSection',icon('back',15)+'<span>总地图</span>','mobileHomeBtn','返回十章总地图')+
btn('toggleMobileMap',icon('list',16)+'<span>'+(c.mobileMap?'收起地图':'本章地图')+'</span>','mobileMapBtn','','aria-controls="chapterContents" aria-expanded="'+c.mobileMap+'"')+
'<span class="lensMeta" style="'+mapInk(dimensionColor(a))+'">'+meta+'</span></div>'+
'<div class="lensTopBtns">'+neighbors+
ib('copyLink','copy','复制本页链接','copyBtn',17)+
ib('lensStar:'+a.id,'mark',starred?'移出收藏':'收藏本篇','lensStar'+(starred?' starred':''),18,starred).replace('<button','<button aria-pressed="'+starred+'"')+
btn('toggleFullReader',icon(c.full?'back':'expand',15)+'<span>'+fullLabel+'</span>','lensFold fullReadToggle',fullLabel)+
'</div></div>';
return top+'<div class="conceptLensBody">'+content+'</div>'
}

function mountSplitPlayer(stage){
if(stage)trackReadingPosition(stage);
const player=stage?.querySelector('#player');
if(player){paint(true);watchVisibility(player)}
stage?.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
if(article?.id==='u3j-8'&&stage?.querySelector('.writeGrid'))setupInk();
}

function syncClusterHighlight(o,draw=true){
const c=o?.chapter;if(!c?.stage)return;
const focusId=c.selectedId||'';
const focusNode=focusId?universeByID.get(focusId):null;
const cards=c.stage.querySelectorAll('.clusterNode');
cards.forEach(el=>{
const id=el.dataset.node;
const isSelected=id===focusId;
const rel=focusNode?.edges.get(id);
el.classList.toggle('isSelected',isSelected);
el.classList.toggle('isNeighbor',!!rel);
if(el.getAttribute('aria-pressed')!==String(isSelected))el.setAttribute('aria-pressed',String(isSelected));
const sub=el.querySelector('.nodeSubRow');
if(sub){
const old=sub.dataset.state;
if(isSelected){
if(old!=='current')sub.textContent='当前正在看';
sub.dataset.state='current'
}else if(rel){
const prefix=rel[1]==='before'?'← 前置 · ':rel[1]==='next'?'→ 下一步 · ':'⇄ 对比 · ';
if(sub.textContent!==prefix+rel[4])sub.textContent=prefix+rel[4];
sub.dataset.state=rel[1]
}else{
if(old!=='idle')sub.textContent='';
sub.dataset.state='idle'
}
if(draw&&old&&old!=='current'&&isSelected)settleItem(el.querySelector('.nodeSerial'));
if(typeof visitedArticles!=='undefined')el.classList.toggle('isVisited',visitedArticles.has(id));
}
if(rel){
el.title=rel[2]
}else{
el.removeAttribute('title')
}
});
const cross=chapterCrossSlots(c.slot,focusId);
c.stage.querySelectorAll('.stageChapDot').forEach(b=>{
const s=+b.dataset.slot;
b.classList.toggle('hasBridge',s!==c.slot&&cross.has(s))
});
if(draw)drawClusterEdges(o)
}

/* Calm zero-occlusion vertical causal rail:
- Adjacent progression arrows sit cleanly in the vertical gap between nodes.
- Non-adjacent causal/contrast edges route cleanly in the dedicated right outer gutter (0 card overlap).
- Non-active jump wires stay whisper-quiet so the reading column remains the undisputed visual focus. */
function drawClusterEdges(o=orbitView){
const c=o?.chapter;if(!c?.stage)return;
const canvas=c.stage.querySelector('.clusterCanvas'),svg=c.stage.querySelector('.clusterSvg'),verbs=c.stage.querySelector('.clusterVerbs');
if(!canvas||!svg||!verbs)return;
const rect=canvas.getBoundingClientRect();
const w=Math.round(canvas.scrollWidth||rect.width),h=Math.round(canvas.scrollHeight||rect.height);
if(w<40||h<40)return;
const dimensions='0 0 '+w+' '+h;
if(svg.getAttribute('viewBox')!==dimensions){
svg.setAttribute('viewBox',dimensions);
svg.style.width=w+'px';svg.style.height=h+'px'
}
const group=chapterPoints[c.slot];
const nodeRects=new Map();
const nodeIdx=new Map();
group.nodes.forEach((n,i)=>nodeIdx.set(n.id,i));
let maxRight=0;
for(const el of canvas.querySelectorAll('.clusterNode')){
const r=el.getBoundingClientRect();
if(!r.width||!r.height)continue;
const x=r.left-rect.left+canvas.scrollLeft+r.width/2;
const y=r.top-rect.top+canvas.scrollTop+r.height/2;
const box=mapRect(x,y,r.width,r.height);
nodeRects.set(el.dataset.node,box);
if(box.r>maxRight)maxRight=box.r
}
if(nodeRects.size<2){svg.innerHTML='';verbs.innerHTML='';return}
const focusId=c.selectedId||'';
const pairs=[];
const seen=new Set();
for(const n of group.nodes){
const boxA=nodeRects.get(n.id);if(!boxA)continue;
for(const [tid,kind,why,,label] of n.a.links){
const m=universeByID.get(tid);
if(!m||m.group!==c.slot)continue;
const pairKey=n.id<tid?n.id+'|'+tid:tid+'|'+n.id;
if(seen.has(pairKey))continue;
const boxB=nodeRects.get(tid);if(!boxB)continue;
seen.add(pairKey);
let srcId=n.id,dstId=tid,relKind=kind,relLabel=label;
if(focusId===tid){
const rev=m.edges.get(n.id);
if(rev){srcId=tid;dstId=n.id;relKind=rev[1];relLabel=rev[4]}
}
if(relKind==='before'){const tmp=srcId;srcId=dstId;dstId=tmp}
const sBox=nodeRects.get(srcId),tBox=nodeRects.get(dstId);
const active=focusId?(srcId===focusId||dstId===focusId):false;
const span=Math.abs((nodeIdx.get(srcId)??0)-(nodeIdx.get(dstId)??0));
pairs.push({srcId,dstId,sBox,tBox,kind:relKind,label:relLabel,why,active,span})
}
}

let pathsHtml='';
const darkTheme=document.documentElement.dataset.theme==='night';
const seqColor=darkTheme?'#6EA8FE':'#1D56D8';
const relColor=darkTheme?'#F8B858':'#B45309';
pairs.sort((a,b)=>Number(a.active)-Number(b.active)||a.span-b.span);
let gutterLane=0;
pairs.forEach(e=>{
const isRel=e.kind==='related';
const edgeColor=isRel?relColor:seqColor;
const down=e.tBox.y>=e.sBox.y;

if(e.span===1&&Math.abs(e.sBox.x-e.tBox.x)<24){
const alpha=e.active?.96:.36;
const sw=e.active?2.2:1.45;
const dash=isRel?' stroke-dasharray="5 3.5"':'';
const x=r2(e.sBox.l+22);
const y1=r2(down?e.sBox.b+1:e.sBox.t-1);
const y2=r2(down?e.tBox.t-5:e.tBox.b+5);
const d='M'+x+' '+y1+'L'+x+' '+y2;
pathsHtml+='<path d="'+d+'" fill="none" stroke="'+edgeColor+'" stroke-width="'+sw+'" opacity="'+alpha+'" stroke-linecap="round"'+dash+'/>';
if(!isRel){
const deg=down?90:-90,sz=e.active?4.6:3.5;
pathsHtml+='<polygon points="'+sz+',0 '+(-sz)+','+(sz*.78)+' '+(-sz)+','+(-sz*.78)+'" fill="'+edgeColor+'" opacity="'+alpha+'" transform="translate('+x+' '+y2+') rotate('+deg+')"/>';
}else{
pathsHtml+='<circle cx="'+x+'" cy="'+y1+'" r="2.6" fill="'+edgeColor+'" opacity="'+alpha+'"/><circle cx="'+x+'" cy="'+y2+'" r="2.6" fill="'+edgeColor+'" opacity="'+alpha+'"/>';
}
}else{
const laneOffset=10+(gutterLane%4)*8;
if(e.active)gutterLane++;
const gx=r2(Math.min(w-6,maxRight+(e.active?laneOffset:10)));
const alpha=e.active?.95:.08;
const sw=e.active?2.15:1.1;
const dash=isRel?' stroke-dasharray="5 3.5"':'';
const sx=r2(e.sBox.r+2),sy=r2(e.sBox.y+(down?3:-3));
const tx=r2(e.tBox.r+5),ty=r2(e.tBox.y+(down?-3:3));
const rCorner=Math.min(8,Math.abs(ty-sy)/2,Math.max(4,gx-sx));
const dirY=ty>=sy?1:-1;
const d='M'+sx+' '+sy+'H'+r2(gx-rCorner)+'Q'+gx+' '+sy+' '+gx+' '+r2(sy+dirY*rCorner)+'V'+r2(ty-dirY*rCorner)+'Q'+gx+' '+ty+' '+r2(gx-rCorner)+' '+ty+'H'+tx;
pathsHtml+='<path d="'+d+'" fill="none" stroke="'+edgeColor+'" stroke-width="'+sw+'" opacity="'+alpha+'" stroke-linecap="round"'+dash+'/>';
if(e.active){
if(!isRel){
const sz=4.7;
pathsHtml+='<polygon points="'+sz+',0 '+(-sz)+','+(sz*.78)+' '+(-sz)+','+(-sz*.78)+'" fill="'+edgeColor+'" opacity="'+alpha+'" transform="translate('+tx+' '+ty+') rotate(180)"/>';
}else{
pathsHtml+='<circle cx="'+sx+'" cy="'+sy+'" r="2.8" fill="'+edgeColor+'" opacity="'+alpha+'"/><circle cx="'+tx+'" cy="'+ty+'" r="2.8" fill="'+edgeColor+'" opacity="'+alpha+'"/>';
}
}
}
});
if(c.connections!==pathsHtml){svg.innerHTML=pathsHtml;c.connections=pathsHtml}
if(verbs.firstChild)verbs.replaceChildren()
}

function chapterBeginnerTip(slot,extra=''){
if(slot===1){
return '<p class="chapTip'+(extra?' '+extra:'')+'" role="note"><b>入门提示</b><span>本章以初中内容为主，低龄读者可先看第 1 章'+
btn('read:u3p-2','识别、预测与生成','chapTipLink')+
'和第 5 章'+
btn('read:u5p-1','说清任务','chapTipLink')+
'，再回来顺着读。</span></p>'
}
if(slot===2){
return '<p class="chapTip'+(extra?' '+extra:'')+'" role="note"><b>入门提示</b><span>本章为高中进阶内容，初读先抓住'+
btn('word:ai_d2_i03_p_006','样本','chapTipLink inlineWord')+'、'+
btn('word:ai_d2_i03_j_004','特征','chapTipLink inlineWord')+'、'+
btn('word:ai_d2_i03_j_006','模型','chapTipLink inlineWord')+
'三个词即可顺畅读懂。</span></p>'
}
return ''
}

function buildChapterStageHTML(o){
const c=o.chapter,slot=c.slot,group=chapterPoints[slot];
const cross=chapterCrossSlots(slot,c.selectedId);
const dots=chapterPoints.map((ch,i)=>{
const on=i===slot,bridged=!on&&cross.has(i);
return btn('mapSection:'+i,shortIndex(i+1),'stageChapDot'+(on?' isCurrent':'')+(bridged?' hasBridge':''),
'第 '+(i+1)+' 章 '+ch.label+(bridged?'（与当前内容有关联）':''),
'data-slot="'+i+'" style="'+mapInk(chapterColor(i))+'"'+(on?' aria-current="true"':''))
}).join('');

const nodesHtml=group.nodes.map((n,i)=>{
const t=n.a,st=K[t.cell].stage;
const gm=mediaFor(t,null);
const isFilm=gm?gm.mode==='animated':!!t.animation;
const mediaKind=isFilm?'film':(gm?'static':'plate');
const mediaTag=isFilm?'<em class="nodeMediaTag" data-media="film">'+icon('play',9,true)+'动图</em>':'';
const visited=typeof visitedArticles!=='undefined'&&visitedArticles.has(t.id);
return btn('chapterNode:'+t.id,
'<span class="nodeMainRow"><span class="nodeSerial">'+shortIndex(i+1)+'</span><b class="nodeTitle">'+esc(t.title)+'</b>'+
'<span class="nodeMetaTags">'+mediaTag+'<span class="nodeStagePill" data-stage="'+esc(st)+'">'+esc(st)+'</span></span></span>'+
'<span class="nodeSubRow" data-state="idle"></span>',
'clusterNode'+(visited?' isVisited':''),'','data-node="'+esc(t.id)+'" data-media="'+mediaKind+'" style="'+mapInk(dimensionColor(t))+'" aria-pressed="'+(c.selectedId===t.id)+'"')
}).join('');

const hasConcept=!!(c.selectedId&&U[c.selectedId]);
return '<div class="chapterCard hasConcept'+(c.full?' fullReader':'')+(c.mobileMap?' mobileMapOpen':'')+'" role="region" aria-label="第 '+(slot+1)+' 章 '+esc(group.label)+'" style="'+mapInk(chapterColor(slot))+'">'+
'<div class="stageBody">'+
'<aside id="chapterContents" class="clusterRail" aria-label="本章知识地图">'+
'<div class="railChapHead">'+
'<div class="railTopRow">'+
btn('closeSection',icon('back',14)+'<span>返回十章总地图</span>','railBackBtn','返回十章总地图')+
'<span class="railChapCount">'+esc(group.lane.split('：')[0])+' · '+group.nodes.length+' 篇</span>'+ib('toggleMobileMap','close','收起地图','mapSheetClose',18)+'</div>'+
'<div class="railChapTitle"><i class="railChapNo">'+shortIndex(slot+1)+'</i><h2>'+esc(group.label)+'</h2></div>'+
'<p class="railChapGuide">'+esc(group.guide)+'</p>'+
chapterBeginnerTip(slot)+
'<nav class="stageChapters" aria-label="切换章节">'+dots+'</nav>'+
'</div>'+
'<div class="clusterScroll"><div class="clusterCanvas">'+
'<svg class="clusterSvg" aria-hidden="true"></svg>'+
'<div class="clusterVerbs" aria-hidden="true"></div>'+
'<div class="clusterGrid">'+nodesHtml+'</div>'+
'</div></div><p class="clusterLegend"><span><svg class="legendLine seq" viewBox="0 0 28 12" aria-hidden="true"><line x1="2" y1="6" x2="21" y2="6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><polygon points="27,6 19,2 19,10" fill="currentColor"/></svg>蓝实线 · 先后递进</span><span><svg class="legendLine rel" viewBox="0 0 28 12" aria-hidden="true"><line x1="4" y1="6" x2="24" y2="6" stroke="currentColor" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/><circle cx="4" cy="6" r="2.6" fill="currentColor"/><circle cx="24" cy="6" r="2.6" fill="currentColor"/></svg>橙虚线 · 横向对比</span></p>'+
'</aside>'+
'<section class="conceptLens" aria-label="知识点详解">'+
(hasConcept?renderSplitReader(o):'')+'</section>'+
'</div></div>'
}

function wireChapterStage(o,stage){
stage.addEventListener('scroll',e=>{
if(e.target.classList?.contains('clusterScroll'))saveCamera(o)
},{capture:true,passive:true});
stage.addEventListener('click',e=>{
if(e.target.classList?.contains('stageBody')&&o.chapter?.mobileMap)toggleMobileMap(false)
})
}

function openMapSection(slot,restoring=false,selectedId=''){
const groupAt=chapterPoints[slot];
const targetId=selectedId&&groupAt?.nodes.some(n=>n.id===selectedId)?selectedId:groupAt?.nodes[0]?.id;
const need=Atlas.lesson(targetId);
if(!Atlas.contains(need)){
const el=orbitView?.regionalButtons?.[slot];
return Atlas.navigate(need,()=>openMapSection(slot,restoring,selectedId),el)
}
Atlas.supersede();
const o=orbitView,group=chapterPoints[slot];if(!o||!group)return;
if(typeof hideTip==='function')hideTip();
if(o.peek)retirePaper();
const first=!o.chapter;
if(!restoring)push();
stopLensFilm();
clearPointer(o);stopFlight(o);finishBounce(o);
const origin=o.chapter?.origin||{all:o.regions,cam:{...o.cam},scroll:o.viewport.scrollTop||o.host.scrollTop};
const focus=o.chapter?.focus||document.activeElement;
const stage=o.chapter?.stage||document.createElement('section');
stage.className='chapterStage';
const validSel=(selectedId&&U[selectedId]&&universeByID.get(selectedId)?.group===slot)?selectedId:group.nodes[0].id;
o.chapter={slot,selectedId:validSel,hoverId:'',full:false,mobileMap:false,stage,origin,focus,resizeObs:o.chapter?.resizeObs||null};
article=U[validSel];glossary=null;section=article.section;remember('current',article.id);
o.starHover=validSel;
stage.innerHTML=buildChapterStageHTML(o);
if(first){
wireChapterStage(o,stage);
if(origin.scroll&&o.wrapper.classList.contains('mobilePanorama'))o.host.scrollTop=0;
o.host.append(stage);
o.wrapper.classList.add('groupList','chapterFocus');
const ro=new ResizeObserver(()=>{if(orbitView===o&&o.chapter?.stage===stage){drawClusterEdges(o);if(stage.querySelector('#player'))paint(true)}});
ro.observe(stage);
o.chapter.resizeObs=ro
}
if(!o.regions){o.departOverview={...o.cam};o.cam=frameTopic()}
setRegionMode(o,true);
syncClusterHighlight(o,false);
updateHeader();
mountSplitPlayer(stage);
if(!first)drawClusterEdges(o);
if(validSel!==group.nodes[0].id){
const selected=stage.querySelector('.clusterNode.isSelected');
selected?.scrollIntoView({block:'nearest',behavior:'instant'})
}
if(!restoring){
saveRoute(validSel===group.nodes[0].id);
const lens=stage.querySelector('.conceptLens');
revealLesson(lens,1)
}
}

function selectChapterConcept(o=orbitView,key='',pushHistory=true){
const c=o?.chapter;if(!c||!key||!U[key])return;
if(typeof hideTip==='function')hideTip();
const targetNode=universeByID.get(key);
if(targetNode&&targetNode.group!==c.slot){
openMapSection(targetNode.group,false,key);return
}
if(c.selectedId===key){
if(c.mobileMap)toggleMobileMap(false);
return
}
const direction=article.order<=U[key].order?1:-1;
if(pushHistory)push();
stopLensFilm();
if(c.mobileMap)toggleMobileMap(false,true,true);
c.selectedId=key;c.hoverId='';c.mobileMap=false;
o.starHover=key;
article=U[key];glossary=null;section=article.section;remember('current',article.id);
const card=c.stage.querySelector('.chapterCard');
card?.classList.remove('mobileMapOpen');
const lens=c.stage.querySelector('.conceptLens');
renderSplitReader(o,lens);
mountSplitPlayer(c.stage);
revealLesson(lens,direction);
const btnEl=c.stage.querySelector('.clusterNode[data-node="'+key+'"]');
syncClusterHighlight(o);
if(!touchDesk.matches&&!c.full&&btnEl){
const rail=btnEl.closest('.clusterScroll'),box=btnEl.getBoundingClientRect(),clip=rail?.getBoundingClientRect();
if(clip&&(box.bottom>clip.bottom-4||box.top<clip.top+4)){
const gap=box.top<clip.top?box.top-clip.top-6:box.bottom-clip.bottom+6;
rail.scrollBy({top:gap,behavior:!canMove()||Math.abs(gap)>clip.height*.55?'instant':'smooth'})
}
}

updateHeader();
if(pushHistory)saveRoute();else syncRoute()
}

function toggleFullReader(){
const c=orbitView?.chapter;if(!c?.stage)return;
c.full=!c.full;
const card=c.stage.querySelector('.chapterCard');
const body=card.querySelector('.conceptLensBody'),entry=body.querySelector('.entryPage');
const start=canMove()&&entry?entry.getBoundingClientRect().left:null;
cancelFx(body);card.classList.toggle('fullReader',c.full);
if(start!=null){
const dx=start-entry.getBoundingClientRect().left;
if(Math.abs(dx)>1)tween(body,{transform:'translateX('+dx+'px)'},{transform:'none'},transitions.travel)
}
const btnEl=c.stage.querySelector('.fullReadToggle');
if(btnEl){
const label=c.full?'显示左侧地图':'全屏阅读';
btnEl.innerHTML=icon(c.full?'back':'expand',15)+'<span>'+label+'</span>';
btnEl.setAttribute('aria-label',label);btnEl.title=label;settleItem(btnEl.querySelector('.ico'))
}
requestAnimationFrame(()=>{if(orbitView?.chapter!==c)return;drawClusterEdges(orbitView);if(c.stage.querySelector('#player'))paint(true)});
syncRoute()
}

const touchDesk=matchMedia('(max-width:820px)');
function toggleMobileMap(force,restoring=false,selection=false){
const o=orbitView,c=o?.chapter;if(!c?.stage)return;
const next=typeof force==='boolean'?force:!c.mobileMap;
if(next&&!touchDesk.matches)return;
if(!next&&!restoring&&history.state?.layer?.name==='chapterContents'){dismissLayer();return}
if(next&&!restoring&&!c.mobileMap)trackLayer('chapterContents');
c.mobileMap=next;
const stage=c.stage,btn=stage.querySelector('.mobileMapBtn'),sheet=stage.querySelector('.clusterRail');
const card=stage.querySelector('.chapterCard');
const leave=!selection&&!next&&touchDesk.matches&&canMove()&&card.classList.contains('mobileMapOpen');
card.classList.toggle('mapLeaving',leave);
card.classList.toggle('mobileMapOpen',next);
sheet.inert=leave;
if(next)enterSheet(sheet);
else if(leave)exitSheet(sheet,()=>{sheet.inert=false;card.classList.remove('mapLeaving')});
else cancelFx(sheet);
if(btn){
btn.querySelector('span').textContent=next?'收起地图':'本章地图';
btn.setAttribute('aria-expanded',String(next));
if(!restoring)settleItem(btn.querySelector('svg'))
}
if(next){
sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');
stage.querySelector('.conceptLens').inert=true;
requestAnimationFrame(()=>{
if(orbitView?.chapter!==c||!c.mobileMap)return;
drawClusterEdges(o);
const chosen=sheet.querySelector('.clusterNode.isSelected');
chosen?.scrollIntoView({block:'nearest',behavior:'instant'});
chosen?.focus({preventScroll:true})
})
}else{
sheet.removeAttribute('role');sheet.removeAttribute('aria-modal');
stage.querySelector('.conceptLens').inert=false;
if(touchDesk.matches)btn?.focus({preventScroll:true})
}
}
touchDesk.addEventListener('change',e=>{
if(!e.matches&&orbitView?.chapter?.mobileMap)toggleMobileMap(false)
});
function closeChapterStage(o=orbitView,toPanorama=true){
const c=o?.chapter;if(!c)return;
if(c.full&&!toPanorama){toggleFullReader();return}
const top=browseHistory[browseHistory.length-1];
if(top?.page==='explore'&&!top.chapter){back();return}
push();
retireChapter(o,false);
saveRoute()
}

function retireChapter(o,quiet=false){
const c=o?.chapter;if(!c)return;
if(typeof hideTip==='function')hideTip();
stopLensFilm();
c.resizeObs?.disconnect();
cancelFx(c.stage.querySelector(".clusterRail"));
o.chapter=null;o.starHover=null;presentDesk();
o.wrapper.classList.remove('groupList','chapterFocus');
c.stage.inert=true;c.stage.style.pointerEvents='none';
if(quiet){c.stage.remove();return}
c.stage.remove()
o.cam=restorePose(o,c.origin.cam);
setRegionMode(o,true);
const backList=o.wrapper.classList.contains('mobilePanorama')?o.host:o.viewport;
backList.scrollTop=c.origin.scroll||0;
settleItem(o.regionalButtons[c.slot]?.querySelector('.chapterStamp'))

if(c.focus?.isConnected&&c.focus.offsetWidth)c.focus.focus({preventScroll:true});
else o.host.focus({preventScroll:true})
}

function enterFromChapter(key){
const o=orbitView;if(!o?.chapter||!U[key])return;
openMapSection(universeByID.get(key).group,false,key)
}

/* A full-screen sheet is one step in the local journey. Pressing Back inside
a sheet closes it without re-creating the player, its scroll area or the board.
When a sheet leads to a new article, that article takes the sheet's place. */
let revivingLayer=false,layerClosing=null,navPending=false;
function goHistory(delta,fallback){
if(!Number.isInteger(delta)||!delta||Math.abs(delta)>=history.length){fallback?.();return}
navPending=true;let settled=false;
const done=()=>{if(settled)return;settled=true;clearTimeout(timer);window.removeEventListener('popstate',onPop);navPending=false};
const onPop=()=>done();
const timer=setTimeout(()=>{done();fallback?.()},90);
window.addEventListener('popstate',onPop,{once:true});
try{history.go(delta)}catch{done();fallback?.()}
}
const openSurface=()=>$('#choicePanel').open||!!orbitView?.chapter?.mobileMap||!!orbitView?.peek||pop.open||$('#mapPanel').open||document.body.classList.contains('drawer');
function trackLayer(name,detail=null){
if(revivingLayer)return;
if(layerClosing){layerClosing.next={name,detail};return}
const layer={name,detail};
const state={entry:savePlace(),depth:historyCursor};
try{
if(history.state?.layer?.name===name)history.replaceState({...state,layer,under:history.state.under||null},'',location.href);
else if(history.state?.layer)history.pushState({...state,layer,under:history.state.layer},'',location.href);
else{
history.replaceState(state,'',location.href);
history.pushState({...state,layer},'',location.href)
}
}catch{}
}
function retireLayer(){
if($('#choicePanel').open){retireChoices();return}
if(document.body.classList.contains('drawer')){drawer(false);return}
if(orbitView?.chapter?.mobileMap&&!pop.open&&!$('#mapPanel').open){toggleMobileMap(false,true);return}
if(orbitView?.peek)retirePaper();
if(pop.open)closeFigure();
if($('#mapPanel').open)$('#mapPanel').close()
}
function dismissLayer(){
retireLayer();
if(layerClosing){layerClosing.next=null;return}
if(!history.state?.layer)return;
const mark=layerClosing={depth:historyCursor};
try{history.back()}catch{layerClosing=null;syncRoute()}
}
function layerMove(state){
if(layerClosing?.depth===state.depth&&!state.layer){
const {next,after}=layerClosing;layerClosing=null;
if(after)after();
if(next&&openSurface())trackLayer(next.name,next.detail);
return true
}
layerClosing=null;
if(state.depth===historyCursor&&!state.layer&&openSurface()){
retireLayer();return true
}
if(!state.layer)return false;
if(state.entry?.page!==page||state.entry?.key!==article.id){
historyCursor=state.depth;restore(state.entry,false)
}
revivingLayer=true;
const {name,detail}=state.layer;
try{
if(name==='movie'&&$('#player')&&!pop.open)enlarge();
if(name==='art'&&$('.artbook')&&!pop.open)enlargeArt();
if(name==='drawer')drawer(true);
if(name==='picker'&&typeof openChoicePanel==='function')openChoicePanel(detail.type);
if(name==='chapterContents')toggleMobileMap(true,true);
if(name==='group'&&!$('#mapPanel').open)showGroup(detail.id,detail.focus);
if(name==='links'&&!$('#mapPanel').open)allNeighbours();
if(name==='trail'&&!$('#mapPanel').open)showTrail(!!detail?.bridge);
if(name==='peek'&&!orbitView?.peek)openPaper(detail?.order||0);
if(name==='sectionMap'&&!$('#mapPanel').open)openMapSection(detail.slot,true)
}finally{revivingLayer=false}
return true
}
function attachLayerKeys(){
for(const dialog of [pop,$('#mapPanel')]){
dialog.addEventListener('cancel',e=>{e.preventDefault();dismissLayer()});
dialog.addEventListener('close',()=>{
if(!navPending&&!openSurface()&&history.state?.layer&&!revivingLayer&&!layerClosing)dismissLayer()
})
}
}
function focusReader(){
const target=$('.bookBody .focused')||area;
if(target!==area)target.tabIndex=-1;
target.focus({preventScroll:true})
}

let previewCue=-1,restoringFilm=null;
function currentFilm(){
return page==='read'&&$('#player')?{time:movieTime,cover,signal:activeSignal,cue:previewCue}:null
}
function setFilmStart(d,state){
const cue=glossary?.unit===article.id?glossary.lens?.step-1:-1;
previewCue=Number.isInteger(cue)&&cue>=0&&cue<d.steps.length?cue:-1;
if(restoringFilm&&Number.isFinite(restoringFilm.time)&&typeof restoringFilm.cover==='boolean'){
state=restoringFilm;
if(state.cue!==previewCue)previewCue=-1
}
if(restoringFilm&&state){movieTime=clamp(state.time||0,0,d.seconds);cover=!!state.cover}
else{movieTime=0;cover=true}
if(d.id==='intro')activeSignal=Number.isInteger(state?.signal)&&state.signal>=3&&state.signal<=6?state.signal:3
}
function jumpToPractice(method){
const d=$('.labFold');
if(!d||method!=='vote'||article.id!=='u9j-8')return;
pause();if(!d.open||d.hasAttribute('data-closing'))toggleDetails(d);
ballotAction('nearMode',1);
$('[data-act="nearMode:1"]').focus({preventScroll:true});
revealTrial(d,true)
}
function readingInset(){
return parseFloat(getComputedStyle(area).scrollPaddingTop)||0
}
function revealTrial(d,fromTitle=false){
const b=d.getBoundingClientRect(),bounds=area.getBoundingClientRect();
const margin=12,top=b.top-bounds.top-readingInset()-margin,bottom=b.bottom-bounds.bottom+margin;
const shift=fromTitle||top<0?top:Math.min(top,Math.max(0,bottom));
if(Math.abs(shift)>2)area.scrollTo({top:area.scrollTop+shift,behavior:lowMotion.matches?'instant':'smooth'})
}

const storage='ai.handbook.v2.';
function remember(k,v){try{localStorage.setItem(storage+k,JSON.stringify(v));return true}catch{return false}}
function recall(k,fallback){
try{
const value=JSON.parse(localStorage.getItem(storage+k));if(value==null)return fallback;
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

const navItems=[['explore','知识图谱','图谱','atom'],['films','图解与实验','图解','shelves'],['atlas','素养框架','框架','matrix'],['dict','词典','词典','pages'],['docs','国家文件','文件','papers']];
const pathsDock=$('.sidePaths'),pathMenu=$('.homeQuickRow'),wideShell=matchMedia('(min-width:1200px)');
function mountPaths(host){
const slot=!wideShell.matches&&host?.querySelector('.phonePaths')||pathsDock;
if(pathMenu.parentElement!==slot)slot.append(pathMenu)
}
wideShell.addEventListener('change',()=>mountPaths(orbitView?.host));
function syncLedger(){
const bar=$('.readerLedger'),count=visitedArticles.size,total=articles.length;
if(+bar.getAttribute('aria-valuenow')!==count){
bar.setAttribute('aria-valuenow',String(count));changeValue(bar.querySelector('b'),count,1,!window.resumeInput);
bar.style.setProperty('--ratio',count/total)
}
const compact=pathMenu.querySelector('.routeLedger');
const label='已看 '+count+'/'+total;
if(compact.textContent!==label){
changeValue(compact,label,1,!window.resumeInput);
compact.style.setProperty('--ratio',(count/total*100).toFixed(3)+'%')
}
const number=$('.savedTotal');
number.hidden=!saved.size;
changeValue(number,saved.size,Math.sign(saved.size-Number(number.textContent)),!!saved.size&&!window.resumeInput)
}
function presentDesk(){
document.body.classList.toggle('studying',page==='read'||!!orbitView?.chapter||page==='films'&&!!activeFilmId)
}
function updateHeader(){
presentDesk();syncLedger();
const notice=$('#status');
if(notice.childNodes.length&&!notice.querySelector('button')){
clearTimeout(toast.timer);
cancelFx(notice);
notice.replaceChildren()
}
const current=page==='read'?(glossary?'dict':'explore'):(navItems.some(([id])=>id===page)?page:'');
const nav=$('#mast nav');
nav.classList.toggle('noActive',!current);
const index=navItems.findIndex(([id])=>id===current);
if(index!==-1&&nav.style.getPropertyValue('--nav-index')!==String(index))nav.style.setProperty('--nav-index',index);
$$('.topLink').forEach((b,i)=>{
const on=b.dataset.act===current;
if(on!==b.hasAttribute('aria-current')||b.getAttribute('aria-pressed')!==String(on)){
b.setAttribute('aria-pressed',String(on));
if(on){b.setAttribute('aria-current','page');if(!window.resumeInput)settleItem(b.querySelector('svg'))}
else b.removeAttribute('aria-current')
}
});
const fav=$('.favorites');
if(fav.getAttribute('aria-pressed')!==String(page==='stars')){
fav.setAttribute('aria-pressed',String(page==='stars'));
if(page==='stars'&&!window.resumeInput)settleItem(fav.querySelector('svg'))
}
const title=page==='read'?(glossary?.name||article.title):({explore:orbitView?.chapter?article.title+' · '+article.section:'十章总地图 · 知识图谱',atlas:'素养框架',films:'图解与实验',stars:'收藏夹',docs:'国家文件',dict:'词典'})[page];
document.title=title+' · AI 素养图谱';
}
function contents(reset=false){
const key=[railTab,section,page,article?.id,typeof revealLetter==='string'?revealLetter:''].join('|');
if(!reset&&rail.firstElementChild&&rail.dataset.view===key)return;
rail.dataset.view=key;
const sc=rail.querySelector('.railList')?.scrollTop||0;
const old=reset&&!lowMotion.matches?new Map($$('.chapBtn').map(x=>[x.dataset.act,x.getBoundingClientRect().top])):null;
rail.innerHTML='<div class="rTop"><div class="rTopSuite">'+btn('index',icon('list',16)+'目录',railTab==='index'?'rOn':'','','aria-pressed="'+(railTab==='index')+'"')+btn('dict',icon('book',16)+'词典',railTab==='dict'?'rOn':'','','aria-pressed="'+(railTab==='dict')+'"')+'</div>'+ib('shutRail','close','收起目录','shut')+'</div>'+
'<div class="railList">'+(railTab==='index'?sections.map((s,i)=>{
const active=s===section;
return '<div class="chapter '+(active?'open':'')+'" style="--hue:'+chapterColor(i)+'">'+btn('chapter:'+i,'<span class="serial">'+String(1+i).padStart(2,'0')+'</span><span>'+s+'</span>'+icon('go',14),'chapBtn','','aria-expanded="'+active+'" title="'+esc(DATA.chapters[i].guide)+'"')+
(active?'<div class="branch"><p>'+esc(DATA.chapters[i].guide)+'</p>'+articles.filter(a=>a.section===s).map(a=>btn('read:'+a.id,'<i style="--hue:'+dimensionColor(a)+'"></i><span>'+a.title+'</span>'+(hasAnimMedia(a)?icon('play',11):''),'leaf '+(page==='read'&&article===a?'current':''),'',page==='read'&&article===a?'aria-current="page"':'')).join('')+'</div>':'')+'</div>'
}).join(''):dictionaryRail())+'</div>';
const list=rail.querySelector('.railList');list.scrollTop=sc;
const target=reset?list.querySelector('.open .chapBtn'):list.querySelector('.current');
if(target){
const pos=target.getBoundingClientRect(),r=list.getBoundingClientRect();
if(pos.top<r.top||pos.bottom>r.bottom||reset)list.scrollTop+=pos.top-r.top-(reset?5:r.height*.28);
}
if(old){
const changes=$$('.chapBtn').map(x=>[x,old.get(x.dataset.act)-x.getBoundingClientRect().top]);
changes.forEach(([el,dy])=>{if(dy&&Math.abs(dy)<innerHeight)tween(el,{transform:'translateY('+clamp(dy,-18,18)+'px)'},{transform:'none'})});
if($('.branch'))arrive($('.branch p'),-5)
}
}
let railSource=null;
function drawer(on){
const wasDrawer=document.body.classList.contains('drawer');
if(!wasDrawer&&!on&&rail.inert)return;
if(on&&!wasDrawer){
railSource=document.activeElement;
if(orbitView?.chapter)section=sections[orbitView.chapter.slot];
if(railTab==='dict'&&!Atlas.ready('articles'))railTab='index';
contents();
trackLayer('drawer')
}
const returnFocus=wasDrawer&&!on&&railSource?.isConnected&&!rail.contains(railSource);
const shade=$('#shade');
document.body.classList.toggle('drawer',!!on);
if(on){
shade.hidden=false;shade.setAttribute('aria-hidden','true');
tween(shade,{opacity:0},{opacity:1},transitions.change)
}else if(wasDrawer)tween(shade,{opacity:1},{opacity:0},transitions.fast,()=>{shade.hidden=true});
$('#mast .hamb')?.setAttribute('aria-expanded',String(!!on));
area.inert=!!on;$('#mast').inert=!!on;rail.inert=!on;
{
if(on)rail.querySelector('.shut')?.focus({preventScroll:true});
else if(returnFocus)railSource.focus({preventScroll:true});
else if(wasDrawer&&$('.hamb')?.offsetWidth)$('.hamb').focus({preventScroll:true});
if(!on)railSource=null
}
}

function trailTop(){
const group=articles.filter(x=>x.section===article.section);
const ordinal=String(sections.indexOf(article.section)+1).padStart(2,'0');
const hasBack=browseHistory.length||historyCursor;
const meta=(glossary?'词典词条 · 归属':'')+'第 '+ordinal+' 章 '+article.section+(glossary?'':' · '+(group.indexOf(article)+1)+'/'+group.length);
const leftMeta='<span class="lensMeta" style="'+mapInk(dimensionColor(article))+'" title="'+esc(meta)+'"><i></i><span>'+esc(meta)+'</span></span>';
return '<div class="readerTop"><div class="lensMetaRow">'+
(hasBack?btn('return',icon('back',15)+'<span>返回</span>','returnPill','返回上一处'):(glossary?btn('dict',icon('back',15)+'<span>词典</span>','returnPill','返回词典'):btn('explore',icon('back',15)+'<span>图谱</span>','returnPill','返回十章总地图')))+
leftMeta+'</div><div class="topActions">'+
btn('openInAtlas:'+article.id,icon('atom',15)+'<span>在图谱中看</span>','returnPill atlasJumpPill','打开所属章节的左图右文知识地图')+
ib('copyLink','copy','复制本页链接','copyBtn',18)+
ib('star','mark',saved.has(starKey())?'移出收藏':glossary?'收藏词条':'收藏本篇',saved.has(starKey())?'starred':'',19,saved.has(starKey())).replace('<button','<button aria-pressed="'+saved.has(starKey())+'"')+'</div></div>'
}
function headingFor(a){
let s=a.question;
const sep=s.includes('：')?'：':s.includes('，')?'，':'';
if(sep){
const cut=s.indexOf(sep)+1;
if(cut>2&&s.length-cut>2)return [s.slice(0,cut),s.slice(cut)].map(part=>'<span class="phrase">'+esc(part)+'</span>').join('');
}
return esc(s)
}
function renderArticle(){
const a=article,w=glossary?.unit===article.id?glossary:null;
trackVisit(a,w);
area.innerHTML='<article class="entryPage'+(w?' termEntryPage':'')+'" style="--hue:'+dimensionColor(a)+'" data-page="'+a.id+'"'+(w?' data-term="'+esc(w.id)+'"':'')+'>'+trailTop()+entryPage(a,w)+'</article>';
$('[data-act="star"]')?.setAttribute('aria-pressed',String(saved.has(starKey())));
if($('#player')){paint(true);watchVisibility($('#player'))}
document.querySelectorAll('.mediaPlate').forEach(bindMediaPlate);
if(typeof mountTrialFigures==='function')mountTrialFigures(area);
if(a.id==='u3j-8'&&$('.writeGrid'))setupInk();
trackReadingPosition(area);
}
/* Floating zero-jargon hover bubble for inline technical terms with hover-intent hysteresis */
let tipEl=null,tipTimer=0,tipShowTimer=0,tipTarget=null;
function ensureTip(){
if(tipEl)return tipEl;
tipEl=document.createElement('div');
tipEl.className='termTooltip';tipEl.role='tooltip';tipEl.hidden=true;
tipEl.addEventListener('pointerenter',()=>clearTimeout(tipTimer));
tipEl.addEventListener('pointerleave',()=>scheduleHideTip());
document.body.append(tipEl);
return tipEl
}
function hideTip(){
clearTimeout(tipTimer);clearTimeout(tipShowTimer);
if(tipEl){cancelFx(tipEl);tipEl.hidden=true;tipTarget=null}
}
function scheduleHideTip(ms=160){
clearTimeout(tipTimer);clearTimeout(tipShowTimer);
tipTimer=setTimeout(()=>{
if(tipEl&&!tipEl.hidden)fastHide(tipEl,hideTip)
},ms)
}
function showTermTip(btnEl){
if(!btnEl||!btnEl.isConnected||btnEl.getAttribute('aria-expanded')==='true')return;
const id=btnEl?.dataset?.act?.split(':')[1];
const w=id&&W[id];if(!w)return;
clearTimeout(tipTimer);clearTimeout(tipShowTimer);
const el=ensureTip();
tipTarget=btnEl;
el.innerHTML='<div class="termTooltipHead"><strong>'+esc(w.name)+'</strong>'+btn('term:'+w.id,wordHasDiagram(w)?'看图解 →':'看词条 →','tipLink')+'</div><p>'+esc(plainHoverText(w))+'</p>';
el.hidden=false;
positionTermTip();
if(!el.hidden)arrive(el,3,transitions.fast)
}
function positionTermTip(){
const el=tipEl,btnEl=tipTarget;
if(!el||el.hidden)return;
if(!btnEl?.isConnected||!btnEl.getClientRects().length){hideTip();return}
const r=btnEl.getBoundingClientRect(),tw=el.offsetWidth,th=el.offsetHeight;
if(r.top>=innerHeight||r.bottom<=0||r.left>=innerWidth||r.right<=0){hideTip();return}
let left=Math.max(12,Math.min(innerWidth-tw-12,r.left+(r.width-tw)/2));
let top=r.top-th-10;
if(top<64)top=r.bottom+10;
el.style.left=Math.round(left)+'px';
el.style.top=Math.round(Math.max(8,Math.min(top,innerHeight-th-8)))+'px';
}
window.addEventListener('resize',positionTermTip);
document.addEventListener('pointerover',e=>{
const b=e.target.closest?.('.inlineWord');
if(e.pointerType==='touch')return;
if(b&&b===tipTarget){
clearTimeout(tipTimer);
if(tipEl?.style.pointerEvents==='none')arrive(tipEl,3,transitions.fast);
return
}
if(b&&b!==tipTarget){
clearTimeout(tipTimer);clearTimeout(tipShowTimer);
tipShowTimer=setTimeout(()=>showTermTip(b),90);
}
});
document.addEventListener('pointerout',e=>{
if(e.target.closest?.('.inlineWord'))scheduleHideTip(160);
});
document.addEventListener('focusin',e=>{
const b=e.target.closest?.('.inlineWord');
if(b)showTermTip(b);
else if(!e.target.closest?.('.termTooltip'))hideTip();
});
document.addEventListener('scroll',hideTip,true);


let flushReading=null;
function restoreReadingPoint(last){
const scroll=area.querySelector('.conceptLensBody')||area;
const pageRoot=scroll.querySelector('.entryPage');if(!pageRoot)return;
if(Array.isArray(last.folds))pageRoot.querySelectorAll('details').forEach((node,index)=>{
if(last.folds[index]===true&&!node.matches('.labFold'))node.open=true
});
const height=Math.max(0,scroll.scrollHeight-scroll.clientHeight);
const pos=Number(last.y),ratio=Number(last.progress);
scroll.scrollTop=Number.isFinite(pos)&&Math.abs(last.width-scroll.clientWidth)<24?Math.max(0,Math.min(height,pos)):
Number.isFinite(ratio)?clamp(ratio)*height:0
}
function releaseReadingPoint(){
const finish=flushReading;flushReading=null;finish?.(true)
}
window.addEventListener('pagehide',releaseReadingPoint);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushReading?.(false)});
function trackReadingPosition(root){
const bar=root.querySelector('.lensTop,.readerTop'),scroller=root.querySelector('.conceptLensBody')||area;
if(!bar||!scroller)return;
releaseReadingPoint();
const id=glossary?.id||article.id,articleRoot=scroller.querySelector('.entryPage');
let dirty=false,timer=0,last=-1,range=-1,frame=0,stamp=0,resized=true;
function flush(dispose=false){
clearTimeout(timer);timer=0;
if(dispose){
observer.disconnect();cancelAnimationFrame(frame);
scroller.removeEventListener('scroll',onScroll);
scroller.removeEventListener('toggle',onFold,true)
}
if(!dirty||!bar.isConnected)return;
const y=scroller.scrollTop;
const height=Math.max(0,scroller.scrollHeight-scroller.clientHeight);
const folds=Array.from(scroller.querySelectorAll('details'),d=>d.open&&!d.hasAttribute('data-closing'));
remember('readingPoint',{id,y,width:scroller.clientWidth,progress:height?clamp(y/height):0,folds});
dirty=false
}
function persist(){
const rest=220-(performance.now()-stamp);
if(rest>2)timer=setTimeout(persist,rest);else flush()
}
function update(){
frame=0;
if(flushReading!==flush||!bar.isConnected)return;
if(resized){
range=scroller.scrollHeight-scroller.clientHeight;resized=false
}
const ratio=range>0?clamp(scroller.scrollTop/range):0;
if(Math.abs(last-ratio)>.00025){
last=ratio;bar.style.setProperty('--read-progress',ratio.toFixed(5))
}
}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function onScroll(){
if(flushReading!==flush)return;
dirty=true;stamp=performance.now();
if(!timer)timer=setTimeout(persist,220);
schedule()
}
const onFold=()=>{resized=true;onScroll()};
const observer=new ResizeObserver(()=>{resized=true;schedule()});
flushReading=flush;
observer.observe(scroller);if(articleRoot)observer.observe(articleRoot);
scroller.addEventListener('scroll',onScroll,{passive:true});
scroller.addEventListener('toggle',onFold,true);
schedule()
}

function show(keep=0){
if(Atlas.ready('articles')&&($('#choicePanel').open||$('#choicePanel').hasAttribute('data-retiring')))retireChoices(true);
releaseReadingPoint();area.onscroll=null;
hideTip();if(Atlas.ready('articles'))stopGallery();releaseMedia(area);releaseMedia(pop);playerSight?.disconnect();leaveOrbit();silence();document.body.classList.toggle('panorama',page==='explore');
document.body.classList.toggle('readingArticle',page==='read');
if($('#mapPanel').open)$('#mapPanel').close();
document.body.classList.toggle('landscape',page==='atlas');
if(pop.open){
resetMagnifier();
const old=pop.querySelector('#player');pause();if(old)old.remove();
const oldM=pop.querySelector('.mediaPlate');if(oldM)oldM.remove();
cancelFx(pop);pop.source=null;pop.close();pop.replaceChildren()
}
if(manual){manual=false;continueAfter=false;cancelAnimationFrame(paintTicket);paintTicket=0}
pause();if(!window.resumeInput)endSearch();drawer(false);updateHeader();
if(!window.resumeInput)area.replaceChildren();
if(rail.hasChildNodes())rail.replaceChildren();
if(page==='read')renderArticle();else if(page==='explore')renderOrbit();else otherPage(!keep);
if(page!=='explore'&&(!window.resumeInput||keep))area.scrollTop=keep||0;
}
const queryReturns=new Map();
let pendingSearchReturn=null;
function restoreSearchReturn(saved){
if(!saved)return;
const q=typeof saved==='string'?saved:saved.q;
if(!q)return;
const input=$('.find input'),list=$('#matches');if(!input)return;
const depth=historyCursor;
input.value=q;$('.find').classList.add('typed');
function settle(){
if(depth!==historyCursor||!input.isConnected||input.value!==q||list.hidden||list.dataset.query!==q)return;
input.focus({preventScroll:true});
const need=Number(saved.shown)||12;
const options=list.getElementsByClassName('result');
while(options.length<need&&list.querySelector('.moreResults')){
const n=options.length;startSearch.more?.(n,false);if(n===options.length)break
}
if(Number.isFinite(saved.scroll))list.scrollTop=saved.scroll;
if(Number.isInteger(saved.cursor)&&saved.cursor>=0&&saved.cursor<options.length){
cursor=saved.cursor;
options[cursor].setAttribute('aria-selected','true');
input.setAttribute('aria-activedescendant','sr'+cursor)
}
}
const ready=startSearch();
if(ready)ready.then(settle);else settle()
}
function push(){
const old=savePlace();
const savedSearch=pendingSearchReturn||($('.find input').value?{q:$('.find input').value,shown:$$('.result').length,scroll:$('#matches')?.scrollTop||0,cursor}:null);
pendingSearchReturn=null;
for(const n of queryReturns.keys())if(n>=historyCursor||n<historyCursor-100)queryReturns.delete(n);
if(savedSearch){
queryReturns.set(historyCursor,savedSearch);
$('.find input').value='';$('.find').classList.remove('typed')
}
browseHistory.push(old);
if(browseHistory.length>100)browseHistory.shift()
if(history.state?.layer)return;
try{history.replaceState({entry:old,depth:historyCursor},'',location.href)}catch{}
}
function routeName(){
if(page==='read')return glossary?.id||article.id;
if(page==='explore'&&orbitView?.regions&&!orbitView.chapter)return 'page/explore/';
const field=page==='explore'?article.id:page==='films'?activeFilmId:page==='docs'?bookIndex:page==='atlas'?stageLabels.indexOf(filterStage)+1:page==='dict'?revealLetter:'';
return 'page/'+page+'/'+field
}
function syncRoute(){try{history.replaceState({entry:savePlace(),depth:historyCursor},'',location.href.split('#')[0]+'#'+routeName())}catch{}}
function saveRoute(freshChapter=false){
const url=location.href.split('#')[0]+'#'+routeName();
try{
const method=history.state?.layer?'replaceState':'pushState';
history[method]({entry:savePlace(freshChapter),depth:historyCursor+1},'',url);historyCursor++
}catch{}
}
function setPage(v){
if(v===page){
if(document.body.classList.contains('drawer'))dismissLayer();
else if(area.scrollTop>0)area.scrollTo({top:0,behavior:lowMotion.matches?'instant':'smooth'});
return
}
const from=navItems.findIndex(t=>t[0]===page),to=navItems.findIndex(t=>t[0]===v);
push();page=v;railTab=v==='dict'?'dict':'index';show();changePage(from>=0&&to>=0&&to<from?-1:1);saveRoute()
}
function read(key,w,save=true){
const a=resolve(key);if(!a){toast('这条内容暂时无法打开');return}
const change=a!==article||page!=='read'||(glossary?.id||'')!==(w?.id||'');
if(save&&change)push();
const dir=a.order>=article.order?1:-1;article=a;glossary=w||null;section=a.section;page='read';railTab='index';
remember('current',article.id);show();if(save&&change){changePage(dir);saveRoute()}
}
const listRow='.dictionaryRow,.poster,.bookmarkRow,.gradeEntry,.pathway .stop,.branchName';
function listPosition(){
if(!['dict','films','stars','atlas','docs'].includes(page)||area.scrollTop<2)return;
const host=area.getBoundingClientRect(),tail=area.scrollHeight-area.scrollTop-area.clientHeight<3;
let item=document.activeElement?.closest?.(listRow);
if(!item||!area.contains(item)){
if(tail)return {key:'',relative:0,width:host.width,tail};
item=document.elementFromPoint(host.left+host.width*.5,host.top+host.height*.56)?.closest?.(listRow+',section[id^="doc-"]');
if(!item||!area.contains(item))return
}
return {key:item.dataset.act||'',id:item.id,relative:item.getBoundingClientRect().top-host.top,width:host.width,tail}
}
function restoreListAnchor(anchor){
if(!anchor||typeof anchor.key!=='string'||!Number.isFinite(anchor.relative))return;
const escKey=window.CSS?.escape?.(anchor.key);
const root=area.firstElementChild;
const item=escKey?area.querySelector('[data-act="'+escKey+'"]'):anchor.id?document.getElementById(anchor.id):anchor.tail?root:null;
if(!item||item!==root&&(!area.contains(item)||!item.matches(listRow+',section[id^="doc-"]')))return;
let rounds=0,stop=false;
const abort=()=>{stop=true};
const events=['wheel','touchstart','pointerdown','keydown'];
const cancel=()=>events.forEach(type=>area.removeEventListener(type,abort,true));
function pin(){
if(stop||root!==area.firstElementChild||!item.isConnected){cancel();return}
const height=area.clientHeight;
const r=item.getBoundingClientRect(),top=area.getBoundingClientRect().top;
const fit=anchor.width===area.clientWidth;
const target=fit?Math.min(anchor.relative,height-r.height):Math.max(0,(height-r.height)*.5);
if(anchor.tail)area.scrollTop=area.scrollHeight;
else if(Math.abs(r.top-top-target)>1)area.scrollTop+=r.top-top-target;
if(++rounds<4)requestAnimationFrame(pin);else cancel()
}
events.forEach(type=>area.addEventListener(type,abort,{capture:true,passive:true}));
pin()
}
function restore(l,backwards=true){
if(!l||!U[l.key])return;
const sameMap=l.page==='explore'&&page==='explore'&&orbitView;
if(l.page==='explore')restoringMap=l.camera||null;
article=U[l.key];page=l.page;travelLog=Array.isArray(l.travel)?l.travel.filter(k=>typeof k==='string'&&U[k]):[article.id];section=l.section;glossary=W[l.word]||null;bookIndex=l.bookIndex;railTab=l.railTab;filterStage=l.filterStage||'';revealLetter=l.revealLetter||'';activeFilmId=l.activeFilmId||'';
if(page==='films'){
filmModeFilter=l.filmModeFilter||'all';filmGroupFilter=l.filmGroupFilter||'all';labSubFilter=l.labSubFilter||'all'
}
if(page==='dict')dictFilter=l.dictFilter||'all';
remember('current',article.id);restoringFilm=l.film||null;
if(sameMap){
updatePoint(orbitView,article,restoringMap);restoringMap=null;restoringFilm=null;restoreChapter(l.chapter);
if(orbitView.chapter)revealLesson(orbitView.chapter.stage,backwards?-1:1);
else if(orbitView.regions)settleItem(orbitView.wrapper.querySelector('.sectionPoint[aria-current] .chapterStamp'));
return
}
try{show(l.y||0);if(page==='explore')restoreChapter(l.chapter)}finally{restoringFilm=null}
area.querySelectorAll('details').forEach((x,i)=>x.open=!!l.open?.[i]);
if(l.extraTerms&&$('.expandWords'))toggleTerms($('.expandWords'));
if(l.quick&&W[l.quick]&&$('.quick')){
const opener=area.querySelector('[data-act="word:'+l.quick+'"]');if(opener)revealWord(l.quick,opener)
}
if(l.cited&&page==='docs')document.getElementById(l.cited)?.classList.add('focused');
area.scrollTop=l.y||0;
if(l.focus){const f=$$('[data-act]').find(b=>b.dataset.act===l.focus&&b.offsetWidth&&!b.closest('[inert]'));f?.focus({preventScroll:true})}

if(l.anchor)restoreListAnchor(l.anchor);
if((historyCursor||browseHistory.length)&&page!=='explore')changePage(backwards?-1:1)
}
function backFallback(){
historyCursor=Math.max(0,historyCursor-1);
const l=browseHistory.pop();if(l)restore(l);else{page='read';section=article.section;railTab='index';show()}
const previous=queryReturns.get(historyCursor)||null;
if(previous)restoreSearchReturn(previous);
syncRoute()
}
function back(){
if(openSurface()){dismissLayer();return}
const group=Atlas.historyGroup(browseHistory.at(-1));
if(!Atlas.contains(group))return Atlas.navigate(group,back);
if(historyCursor>0&&history.state?.depth===historyCursor){goHistory(-1,backFallback);return}
backFallback()
}
function filmRoute(field){
if(field&&field.startsWith('lab:')){
const lid=field.slice(4);
if((typeof experiments!=='undefined'&&experiments.has(lid))||(typeof hasTrialFigure==='function'&&W[lid]&&hasTrialFigure(W[lid])))return field;
return ''
}
const m=DATA.media?.gallery?.find(x=>x.code===field||x.targetId===field);
return m?.code||(!DATA.media?.gallery?.length&&U[field]?.animation?field:'')
}
function applyHashRoute(){
const raw=urlKey();if(!raw)return false;
const group=Atlas.routeGroup(raw);
if(!Atlas.contains(group)){
Atlas.navigate(group,applyHashRoute);
return true
}
const [prefix,view,field]=raw.split('/');
if(prefix==='page'&&['explore','dict','atlas','films','stars','docs'].includes(view)){
if(openSurface())retireLayer();
if(view==='explore'){
if(U[field])article=U[field];
page='explore';section=article.section;glossary=null;
travelLog=[article.id];restoringMap={id:article.id,all:true};show();
if(U[field])openMapSection(sections.indexOf(article.section),true,article.id);
syncRoute();return true
}
page=view;railTab=page==='dict'?'dict':'index';
if(page==='docs')bookIndex=books[Number(field)]?Number(field):0;
if(page==='atlas')filterStage=stageLabels[Number(field)-1]||'';
if(page==='dict')revealLetter=letters.includes(field)?field:'';
if(page==='films')activeFilmId=filmRoute(field);
show();syncRoute();return true
}
if(resolve(raw)){
if(openSurface())retireLayer();
read(raw,W[raw]||names[raw],false);syncRoute();return true
}
return false
}
let restoringURL='';
function visitHistory(e){
restoringURL='';
Atlas.supersede();
if(e.state?.entry){
const group=Atlas.historyGroup(e.state.entry);
if(!Atlas.contains(group)){
const target=restoringURL=location.href;
Atlas.navigate(group,()=>visitHistory(e)).finally(()=>{if(restoringURL===target)restoringURL=''});return
}
}
const state=e.state;
if(!state?.entry){applyHashRoute();return}
if(layerMove(state))return;
if(state.depth<historyCursor)browseHistory.splice(Math.max(0,browseHistory.length-(historyCursor-state.depth)));else if(state.depth>historyCursor){browseHistory.push(savePlace());if(browseHistory.length>100)browseHistory.shift()}
if(openSurface())retireLayer();
const backwards=state.depth<historyCursor;
historyCursor=state.depth;restore(state.entry,backwards);
const previous=queryReturns.get(historyCursor)||null;
if(previous)restoreSearchReturn(previous);
else{$('.find input').value='';$('.find').classList.remove('typed')}
}
window.addEventListener('popstate',visitHistory);
function focusTermInAtlas(wordId){
if(!wordId)return;
const scope=orbitView?.chapter?.stage||area;
const opener=scope.querySelector('[data-act="word:'+wordId+'"]');
if(!opener)return;
const fold=opener.closest('details');
if(fold&&!fold.open)fold.open=true;
if(opener.closest('.extraTerms')?.hidden){
const more=(fold||scope).querySelector('.expandWords');
if(more)toggleTerms(more);
}
revealWord(wordId,opener);
}
function openInAtlas(key){
endSearch();
const a=resolve(key);if(!a){toast('这条内容暂时无法打开');return}
const focusWordId=glossary?.unit===a.id?glossary.id:'';
const slot=sections.indexOf(a.section);
if(page==='explore'&&orbitView){
openMapSection(slot,false,a.id);focusTermInAtlas(focusWordId);return
}
push();
article=a;glossary=null;section=a.section;page='explore';railTab='index';remember('current',article.id);
restoringMap={id:a.id,all:true};
show();
openMapSection(slot,true,a.id);
focusTermInAtlas(focusWordId);
saveRoute()
}
window.addEventListener('hashchange',()=>{
if(navPending||restoringURL===location.href||urlKey()===routeName())return;
applyHashRoute()
});
function savePlace(freshChapter=false){
const place={version:4,page,key:article.id,section,railTab,bookIndex,filterStage,revealLetter,activeFilmId,filmModeFilter,filmGroupFilter,labSubFilter,dictFilter,
focus:document.activeElement?.dataset?.act||'',travel:travelLog.slice(-articles.length)};
if(page==='explore')return {...place,camera:rememberMap(),chapter:chapterLocation(freshChapter)};
const quick=$('.quick');
return {...place,anchor:listPosition(),film:currentFilm(),word:glossary?.id||'',y:area.scrollTop,side:$('.railList')?.scrollTop||0,
cited:page==='docs'?$('.bookBody section.focused')?.id:'',
quick:quick&&!quick.hidden&&!quick.inert?quick.dataset.id:'',
extraTerms:$('.extraTerms')?.hidden===false,open:[...area.querySelectorAll('details')].map(d=>d.open)}
}

function activeScene(){return typeof scenes==='undefined'?null:scenes[article.animation]}
let movieTime=0,ticking=0,cover=true,playing=false,tm=0,stepStopAt=null;
const positions={},reduced=lowMotion;
function movie(d){
setFilmStart(d,null);
return '<figure id="player" data-film="'+d.id+'" data-unit="'+article.id+'" aria-label="'+d.title+'"><div class="canvas" title="点击画面放大细看">'+(d.id==='intro'?soundTools():'')+'<svg class="screen" viewBox="0 0 1200 410" role="img"></svg>'+
'<div class="mobileCaption" hidden></div></div><div class="controls">'+
btn('stepNext',icon('forward',15,true)+'<span>开始</span>','stepNextBtn','从第 1 步开始逐步播放')+
btn('play',icon('film',15,false)+'<span>自动连播</span>','watch','连续自动播放全部步骤')+
'<div class="seek"><div class="timelineRail"><input aria-label="图解进度" type="range" step=".01" min="0" value="0" max="'+d.seconds+'"></div><span class="times"></span></div>'+
ib('maximize','expand','放大图解','maxi',19)+'</div>'+
'<div class="steps" style="--n:'+d.steps.length+'">'+d.steps.map((s,i)=>btn('step:'+i,'<i>'+(i+1)+'</i><span'+(s.length>4?' data-wide':'')+'>'+s+'</span>','cue')).join('')+'</div></figure>'
}
function seconds(t){let n=Math.floor(t);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function updateClock(d,el,force=false){
const meter=el.querySelector('input');
if(!manual)meter.value=movieTime;
meter.parentElement.style.setProperty('--done',movieTime/d.seconds);
const totalSeconds=Math.ceil(d.seconds),shown=movieTime>=d.seconds?totalSeconds:Math.floor(movieTime);
const s=seconds(cover?0:shown)+' / '+seconds(totalSeconds),out=el.querySelector('.times');
if(s!==out.textContent)out.textContent=s;
const idx=cover?0:Math.min(d.steps.length-1,Math.floor(movieTime/d.duration));
if(force||tm!==idx){
el.querySelectorAll('.cue').forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)));tm=idx;
syncButton()
}
const cue=cover?d.steps[0]+' · 0:00':d.steps[idx]+' · '+seconds(shown);
if(meter.getAttribute('aria-valuetext')!==cue)meter.setAttribute('aria-valuetext',cue);
}
let manual=false,continueAfter=false,paintTicket=0;
function paint(force){
const d=activeScene(),el=$('#player');if(!d||!el||el.dataset.unit!==article.id)return;
const svg=el.querySelector('.screen'),mobile=compactFilm();
const frameIdx=Math.min(d.steps.length-1,Math.floor(movieTime/d.duration));
const useStill=reduced.matches&&!cover;
const t=useStill?d.duration*(frameIdx+.999):movieTime;
const cacheKey=[d.id,mobile,cover,useStill?frameIdx:t,d.id==='intro'?activeSignal:0].join('|');
if(svg._frame!==cacheKey||force){
svg._frame=cacheKey;
const f=getFrame(d,t,cover,true,mobile);
if(!svg._draw||svg._small!==mobile){
const extra=d.id==='diffuse'?mountainLayers().map((h,i)=>'<g id="hills'+i+'">'+h+'</g>').join(''):'';
svg.innerHTML=backdrop().split('</defs>')[0]+'</defs><defs>'+extra+'</defs><g class="dynamic"></g>';
svg._draw=svg.querySelector('.dynamic');svg._small=mobile;
svg._last='';svg._word='';
}
let patch=f.dynamic;
if(d.id==='intro')drawVoice(f,mobile);
if(mobile)patch=phoneFrame(d,f);
if(d.id==='diffuse')mountainLayers().forEach((h,i)=>patch=patch.replaceAll(h,'<use href="#hills'+i+'"/>'));
if(patch!==svg._last){svg._draw.innerHTML=patch;svg._last=patch}
if(!mobile&&svg.getAttribute('viewBox')!=='0 0 1200 410')svg.setAttribute('viewBox','0 0 1200 410');
if(svg._word!==f.words){
svg.setAttribute('aria-label',f.words);svg._word=f.words;
}
}
updateClock(d,el,force);syncButton()
}
function syncButton(){
if(!document.getElementById("player"))return;
const d=activeScene();if(!d)return;
const stepBtn=$('.stepNextBtn');
if(stepBtn){
const finished=!cover&&!playing&&movieTime>=d.seconds-.15;
const stepLabel=cover?'开始':finished?'重播':'下一步';
const stepIcon=cover?'forward':finished?'reset':'go';
if(stepBtn.dataset.label!==stepLabel){
stepBtn.dataset.label=stepLabel;
stepBtn.innerHTML=icon(stepIcon,15,stepIcon==='forward')+'<span>'+stepLabel+'</span>';
stepBtn.setAttribute('aria-label',cover?'从第 1 步开始逐步播放':finished?'重新从第 1 步播放':'播放下一步');
}
}
const b=$('.watch');if(!b)return;
const idleLabel=reduced.matches?'按步连播':'自动连播';
const state=playing?'暂停':cover?idleLabel:movieTime>=d.seconds-.15?'重播全部':idleLabel;
if(b.dataset.label!==state){b.dataset.label=state;b.innerHTML=icon(playing?'pause':state==='重播全部'?'reset':'film',15,playing)+'<span>'+state+'</span>';b.setAttribute('aria-label',state)}
}
function pause(){
playing=false;stepStopAt=null;cancelAnimationFrame(ticking);
syncButton()
}
let playerSight=null;
function watchVisibility(node){
if(!window.IntersectionObserver||!node)return;
if(!playerSight)playerSight=new IntersectionObserver(records=>{
const e=records[records.length-1];
if(e&&e.target===$('#player')&&!e.isIntersecting&&!manual&&!pop.open&&playing)pause()
});
playerSight.disconnect();playerSight.observe(node)
}
function play(stopAt=null){
if(playing&&stopAt===null){pause();return}
const d=activeScene();if(!d)return;
if(playing)cancelAnimationFrame(ticking);
stepStopAt=stopAt;
if(previewCue>=0){movieTime=previewCue*d.duration;previewCue=-1}
else if(stopAt===null&&(movieTime>=d.seconds||cover))movieTime=0;
cover=false;playing=true;
const start=performance.now()-movieTime*1000;
let before=-1000;paint(true);
const loop=now=>{
if(!playing)return;
const targetEnd=stepStopAt!==null?Math.min(stepStopAt,d.seconds):d.seconds;
if(now>before||now-start>=targetEnd*1000){
before=now;movieTime=clamp((now-start)/1000,0,targetEnd);
paint(false);
if(movieTime>=targetEnd){pause();return}
}
ticking=requestAnimationFrame(loop)
};ticking=requestAnimationFrame(loop)
}
function playSingleStep(idx){
const d=activeScene();if(!d)return;
const i=clamp(idx,0,d.steps.length-1);
const endAt=Math.min(d.seconds,(i+.985)*d.duration);
if(reduced.matches){seek(endAt);return}
previewCue=-1;cover=false;movieTime=i*d.duration+.005;
play(endAt)
}
function seek(t){
const d=activeScene();if(!d)return;
if(playing)pause();previewCue=-1;cover=false;movieTime=clamp(t,0,d.seconds);paint(false);positions[article.id]={time:movieTime,cover,signal:activeSignal};clearTimeout(seek.save);seek.save=setTimeout(()=>remember('times',positions),170)
}
function enlarge(){
const d=activeScene();if(!d)return;
if(pop.open){if(pop.querySelector('#player')){closeFigure();return}pop.close()}
const player=$('#player');if(!player)return;
prepareExclusiveDialog(pop);
trackLayer('movie');pop.source=player.querySelector('.maxi');
pop.innerHTML='<div class="bigHead"><h2 id="popTitle">'+esc(d.title)+'</h2><div>'+btn('svg',icon('save',16)+'保存当前画面（SVG）','plain','保存当前画面为 SVG 矢量图')+ib('close','close','关闭')+'</div></div>';
pop.setAttribute('aria-labelledby','popTitle');
const origin=player.getBoundingClientRect(),anchor=document.createElement('div');
anchor.className='filmAnchor';anchor.style.height=origin.height+'px';player.before(anchor);pop.append(player);
const maxi=pop.querySelector('.maxi');if(maxi){maxi.setAttribute('aria-label','退出全屏');maxi.title='退出全屏'}
if(!pop.open)pop.showModal();paint(true);bindMagnifier(pop);moveFrom(origin,pop)
}
pop.onclose=restorePopup;
function restorePopup(){
if(pop.open||!pop.hasChildNodes())return;
pop.source=null;
resetMagnifier();
const mp=pop.querySelector('.mediaPlate');
if(mp){
pauseAllMedia();
const anchor=$('.mediaAnchor');
if(anchor){anchor.replaceWith(mp);syncMediaPlate(mp)}
}
const el=pop.querySelector('#player');
const canReturn=el&&el.dataset.unit===article.id&&(page==='read'||page==='films'||(page==='explore'&&orbitView?.chapter))&&!area.querySelector('#player');
if(canReturn){
const maxi=el.querySelector('.maxi');if(maxi){maxi.setAttribute('aria-label','放大图解');maxi.title='放大图解'}
const anchor=$('.filmAnchor'),target=$('.entryPage .how');
if(anchor){anchor.replaceWith(el);paint(true);el.querySelector('.maxi')?.focus({preventScroll:true})}
else if(target){target.before(el);paint(true);el.querySelector('.maxi')?.focus({preventScroll:true})}
}
pop.replaceChildren()
};
function vector(){
const d=activeScene();pause();
const t=cover?0:movieTime;
const frame=compactFilm()?pocketSheet:sheet;
const i=Math.min(d.steps.length-1,Math.floor(t/d.duration));
const name=d.title.split(' · ')[0]+'_'+(cover?'封面':i+1);
downloadFigure(frame(d,reduced.matches&&!cover?(i+.999)*d.duration:t,cover),name,$('#popup [data-act=svg]'))
}

let composing=false;
const frequent=['人工智能','机器学习','大语言模型','提示词','模型幻觉','生成工具的使用边界'];
const cmdHotEn=[
['ai_d2_i03_h_006','词元 · Token'],['ai_new_122','驾驭框架 · Harness'],['ai_new_123','蜂群 · Swarm'],
['ai_d3_i06_j_006','智能体 · Agent'],['ai_d2_i03_h_015','检索增强 · RAG'],['ai_ext_100','上下文协议 · MCP'],
['ai_new_146','GRPO'],['ai_new_148','3DGS'],['ai_new_145','Sim2Real'],['ai_d2_i03_h_016','幻觉 · Hallucination']
];
const cmdAsks=['大模型和智能体有什么区别','预训练和微调的区别','AI 为什么会胡说','准确率精确率召回率区别'];
function searchMediaPill(r){
if(r.word&&W[r.id]){
const w=W[r.id];
if(DATA.trialNames.includes(w.id))return '<em class="srBadge isLab">互动</em>';
const gm=mediaFor(null,w);
if(gm)return gm.mode==='animated'?'<em class="srBadge isAnim">动图</em>':'<em class="srBadge isStatic">静图</em>';
}else if(!r.word&&r.unit&&U[r.unit]){
const gm=mediaFor(U[r.unit],null);
if(gm)return gm.mode==='animated'?'<em class="srBadge isAnim">动图</em>':'<em class="srBadge isStatic">静图</em>';
}
return ''
}
let queryOwner=null;
function sizeCommand(){
const h=window.visualViewport?.height;
if(h)$('#matches').style.setProperty('--view-h',Math.round(h)+'px')
}
function panelOpen(){
const mast=$('#mast');
if(mast.classList.contains('inQuery'))return;
mast.classList.add('inQuery');
if(matchMedia('(pointer:coarse)').matches){
sizeCommand();
window.visualViewport?.addEventListener('resize',sizeCommand)
}
}
function panelClose(){
const field=$('.find');
cancelFx(field);
$('#mast').classList.remove('inQuery');
if(!document.body.classList.contains('drawer'))settleItem(field.querySelector('.ico'));
window.visualViewport?.removeEventListener('resize',sizeCommand)
}

function queueSearch(field){
if(queryOwner===field)return;
queryOwner=field;
Promise.resolve().then(()=>{
if(field!==queryOwner)return;
queryOwner=null;
if(field.isConnected&&!composing)startSearch()
})
}
function startSearch(){
queryOwner=null;
Atlas.retainSearch();Atlas.supersede();
const input=$('.find input');
const q=input.value,rawTrim=q.trim(),list=$('#matches'),opening=list.hidden;
if(!opening&&list.dataset.query===q){Atlas.stopQuery();return}
if(!Atlas.contains('index')||rawTrim&&!hasRanking(q)&&!Atlas.contains('language'))return Atlas.query(input,startSearch);
const results=rawTrim?lookupAll(q):null;
if(usesTrialData(results?.[0])&&!Atlas.contains('reader'))return Atlas.query(input,startSearch);
Atlas.stopQuery();
if(opening)panelOpen();
if(!opening&&$('#matches').scrollTop)$('#matches').scrollTop=0;
if(opening&&orbitView&&matchMedia('(max-width:1079px)').matches)orbitView.host.inert=true;
$('#matches').dataset.query=q;$('#matches').hidden=false;input.setAttribute('aria-expanded','true');$('.find').classList.toggle('typed',!!q);
found=results||frequent.map(k=>{
const w=names[k];if(w)return {...w,word:true,en:enTag(w)};
const a=articles.find(a=>a.title===k);return {unit:a.id,id:a.id,name:k,en:enTag(a),d:a.definition}
});
cursor=-1;input.removeAttribute('aria-activedescendant');
const query=norm(q),needle=rawTrim.toLowerCase();
const focusText=s=>{
if(!s)return '';
const low=String(s).toLowerCase(),ql=needle;
const i=ql?low.indexOf(ql):-1;
if(i<0)return esc(s);
return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+ql.length))+'</mark>'+esc(s.slice(i+ql.length))
};
const rowHtml=(r,i)=>{
const en=r.en||enTag(r.word&&W[r.id]?W[r.id]:(!r.word&&U[r.unit]?U[r.unit]:null));
const enHtml=en?'<span class="enBadge">'+focusText(en)+'</span>':'';
const aliasNote=r.matchedAlias?'别名: '+r.matchedAlias:'';
const enMatched=en&&rawTrim&&en.toLowerCase().includes(needle);
const why=r.badge||r.kind||(r.correction?'近似匹配':!query?'':aliasNote||(r.s===query||enMatched?(r.word?'词条':'主题'):r.keys?.includes(query)?'别名匹配':r.p?.includes(query)?'拼音匹配':r.word?'词条':'主题'));
const mPill=searchMediaPill(r);
const snippet=r.word&&W[r.id]?plainHoverText(W[r.id]):r.d;
return btn('choose:'+i,'<span class="srTitleRow"><strong>'+focusText(r.name)+'</strong>'+enHtml+mPill+(why?'<small>'+esc(why)+'</small>':'')+'</span><span>'+esc(snippet)+'</span>','result','','role="option" id="sr'+i+'"')
};
const total=found.length;
const nextBatch=(from)=>btn('moreResults:'+from,'再显示 '+Math.min(12,total-from)+' 条（还剩 '+(total-from)+' 条）'+icon('down',14),'plain moreResults');
startSearch.more=(count,moveFocus=true)=>{
if($('#matches').hidden)return;
const end=Math.min(count+12,total);
const slot=$('.moreResults');if(!slot)return;
slot.outerHTML=found.slice(count,end).map((r,j)=>rowHtml(r,j+count)).join('')+(end<total?nextBatch(end):'');
if(moveFocus){$('#sr'+count)?.focus({preventScroll:true});$('#sr'+count)?.scrollIntoView({block:'nearest'})}
};
if(!query){
const hotHtml='<div class="cmdGroup"><div class="suggest">2026 高频中英热词</div><div class="cmdChips">'+
cmdHotEn.filter(([id])=>W[id]).map(([id,lbl])=>btn('term:'+id,esc(lbl),'cmdChip')).join('')+'</div></div>';
const askHtml='<div class="cmdGroup"><div class="suggest">白话提问与概念对比</div><div class="cmdChips">'+
cmdAsks.map(pq=>btn('cmdQuery:'+esc(pq),esc(pq),'cmdChip isAsk')).join('')+'</div></div>';
const recItems=recentVisits.slice(0,5).map(x=>x.t==='w'&&W[x.id]?btn('term:'+x.id,esc(W[x.id].name),'cmdChip isRec'):(x.t==='a'&&U[x.id]?btn('openInAtlas:'+x.id,esc(U[x.id].title),'cmdChip isRec'):'')).filter(Boolean);
const recHtml=recItems.length?'<div class="cmdGroup"><div class="suggest">最近看过</div><div class="cmdChips">'+recItems.join('')+'</div></div>':'';
$('#matches').innerHTML=hotHtml+askHtml+recHtml+'<div class="suggest">零基础核心入门</div>'+found.slice(0,6).map(rowHtml).join('');
}else{
$('#matches').innerHTML=(found[0]?.comparison?'<div class="compareWords">'+grouped(found[0].comparison)+comparePicture(found[0].comparisonId)+'</div>':'')+found.slice(0,12).map(rowHtml).join('')+
(total>12?nextBatch(12):
!total?'<div class="zeroState"><p>没有找到与「'+esc(q)+'」直接匹配的词条</p><p class="zeroTip">可试试英文原词（如 Token、Harness、RAG）、去掉修饰词，或直接点选下方热词：</p><div class="alternative">'+cmdHotEn.slice(0,6).filter(([id])=>W[id]).map(([id,lbl])=>btn('term:'+id,esc(lbl),'cmdChip')).join('')+'</div>'+btn('dict','打开完整词典（支持中英筛选）'+icon('go',15),'plain')+'</div>':'');
}
if(opening)Atlas.prepareQuestion();
if(opening)tween(input.closest('.find'),{transform:'translateY(-5px)'},{transform:'none'},transitions.fast);
else if(!total||found[0]?.comparison)appear(list.firstElementChild);
}
function endSearch(){
Atlas.stopQuery();
queryOwner=null;if(orbitView?.host.inert)orbitView.host.inert=false;
if(typeof hideTip==='function')hideTip();
const input=$('.find input'),list=$('#matches');
if(!input||list.hidden&&!input.value&&document.activeElement!==input)return;
input.blur();input.value='';$('.find').classList.remove('typed');
input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
if(!list.hidden){
list.hidden=true;panelClose();Atlas.releaseSearch();
list.replaceChildren();found=[];cursor=-1;startSearch.more=null;
}
}
function choose(i){
const r=found[i];if(!r)return;
const group=Atlas.destination('choose',i);
if(!Atlas.contains(group))return Atlas.navigate(group,()=>{if(found[i]===r){choose(i);focusReader()}},$('#matches'));
const searchBox=$('.find input');
const savedState={q:searchBox.value,shown:$$('.result').length,scroll:$('#matches')?.scrollTop||0,cursor:i};
if(typeof r.key==='string'&&r.key){
pendingSearchReturn=savedState;
searchBox.blur();endSearch();
openGuide(r.key);
}else if(r.word&&r.id&&W[r.id]){
pendingSearchReturn=savedState;
searchBox.blur();endSearch();
read(r.unit,W[r.id]);
}else if(r.unit&&U[r.unit]){
pendingSearchReturn=savedState;
searchBox.blur();endSearch();
openInAtlas(r.unit);
}else{
toast('这条结果暂时无法打开，请选择下方其他条目');
return
}
searchBox.value='';$('.find').classList.remove('typed')
}

function act(value,b){
const [kind,key]=value.split(':'),i=+key;
const need=Atlas.destination(kind,key);
if(!Atlas.contains(need)){
Atlas.navigate(need,()=>{
if(!b||b.isConnected||kind==='choose'||kind==='term'||kind==='cmdQuery')act(value,b)
},b);
return
}
Atlas.supersede();
const fromChoice=choiceStart(kind,b);
switch(kind){
case 'theme':switchTheme();break;
case 'usageExample':otherAction('ref','rule89');break;
case 'guide':if(key==='read')openMapSection(0,false,articles[0].id);break;
case 'continueReading':{
const previous=recall('readingPoint',null);
if(W[key])read(W[key].unit,W[key]);
else if(U[key])openInAtlas(key);
if(previous&&previous.id===key)restoreReadingPoint(previous);
break
}
case 'start':returnOverview();break;
case 'explore':
if(page==='explore'){
if(orbitView?.chapter)closeChapterStage(orbitView,true);
else if(orbitView&&!orbitView.regions)cameraAction('mapOverview');
}else enterOrbit(article.id);
break;
case 'mapSection':
if(orbitView&&!orbitView.regions&&!orbitView.chapter)openMapSection(i,false,orbitView.a?.section===sections[i]?orbitView.a.id:'');
else openMapSection(i);
break;
case 'openInAtlas':openInAtlas(key);break;
case 'openNode':
if(page==='explore'&&orbitView?.chapter)selectChapterConcept(orbitView,key);
else openInAtlas(key);
break;
case 'toggleFullReader':toggleFullReader();break;
case 'toggleMobileMap':toggleMobileMap();break;
case 'stepNext':{
const sc=activeScene();if(!sc)break;
const finished=!cover&&!playing&&movieTime>=sc.seconds-.15;
const nextIdx=(cover||finished)?0:(tm+1)%sc.steps.length;
playSingleStep(nextIdx);break
}
case 'watchFilm':{
rememberGallery(b);
const m=DATA.media?.gallery?.find(x=>x.code===key||x.targetId===key);
if(m){
push();page='films';activeFilmId=m.code;
if(m.targetType==='article'&&U[m.targetId]){article=U[m.targetId];glossary=null;section=article.section}
else if(m.targetType==='word'&&W[m.targetId]){glossary=W[m.targetId];article=U[glossary.unit];section=article.section}
show();changePage(1);saveRoute();break
}
if(!U[key]?.animation)break;
push();page='films';activeFilmId=key;article=U[key];glossary=null;section=article.section;
show();changePage(1);saveRoute();break
}
case 'filmMode':{
if(filmModeFilter===key)break;
filmModeFilter=key||'all';
if(filmModeFilter!=='all'&&filmGroupFilter==='labs')filmGroupFilter='all';
if(['animated','static'].includes(filmModeFilter)&&filmGroupFilter!=='all'&&!DATA.media.gallery.some(x=>x.mode===filmModeFilter&&mediaMeta(x).groupKey===filmGroupFilter))filmGroupFilter='all';
otherPage();area.scrollTop=0;syncRoute();break
}
case 'filmGroup':{
if(filmGroupFilter===key)break;
filmGroupFilter=key||'all';otherPage();area.scrollTop=0;
area.querySelector('.filmGroupRow .isCurrent')?.scrollIntoView({inline:'nearest',block:'nearest'});syncRoute();break
}
case 'labSub':{
if(labSubFilter===key)break;
labSubFilter=key||'all';otherPage();area.scrollTop=0;
area.querySelector('.filmGroupRow .isCurrent')?.scrollIntoView({inline:'nearest',block:'nearest'});syncRoute();break
}
case 'watchLab':{
rememberGallery(b);
push();page='films';if(!galleryReturn)filmModeFilter='interactive';activeFilmId='lab:'+key;
if(U[key]){article=U[key];glossary=null;section=article.section}
else if(W[key]){glossary=W[key];article=U[glossary.unit];section=article.section}
show();changePage(1);saveRoute();break
}
case 'pick':openChoicePanel(key);break;
case 'foldChoices':dismissLayer();break;
case 'dictFilter':{
if(dictFilter===key&&!revealLetter)break;
dictFilter=key||'all';revealLetter='';otherPage();area.scrollTop=0;syncRoute();break
}
case 'copyLink':copyCurrentLink();break;
case 'cmdQuery':{
const qText=value.slice(9);
const inp=$('.find input');
if(inp){inp.value=qText;$('.find').classList.add('typed');inp.focus();startSearch()}
break
}
case 'quickPath':{
if(key==='parents'){openInAtlas('u1p-6');toast('已定位「家长必看」起点：可顺左侧地图连看语音克隆防骗与 AI 陪伴红线')}
else if(key==='hot2026'){dictFilter='hot2026';dictQuery='';revealLetter='';if(page==='dict'){otherPage();area.scrollTop=0;syncRoute()}else setPage('dict')}
else if(key==='primary'){openGuide('stage0')}
else if(key==='labs'){filmModeFilter='interactive';labSubFilter='all';activeFilmId='';if(page==='films'){otherPage();area.scrollTop=0;syncRoute()}else setPage('films')}
break
}
case 'mediaPlay':mediaPlayToggle(b);break;
case 'mediaStep':mediaPlayStep(b,i);break;
case 'saveMedia':saveMedia(key);break;
case 'closeFilm':{
if(!activeFilmId)break;
returnToGallery();break
}
case 'closeSection':closeChapterStage(orbitView,true);break;
case 'closeConcept':closeChapterStage(orbitView,false);break;
case 'chapterNode':case 'turnLesson':case 'lensJump':{
const next=b?.matches('.pageTurn')&&document.activeElement===b?(b.classList.contains('prev')?'prev':'next'):'';
selectChapterConcept(orbitView,key);
if(next)($('.lensTop .pageTurn.'+next)||$('.lensTop .pageTurn'))?.focus({preventScroll:true});
break
}
case 'lensStar':star(key);break;
case 'inChapter':enterFromChapter(key);break;
case 'nearby':openPaper(0);break;
case 'paperStep':if(orbitView?.peek)browsePaper(orbitView,orbitView.peek.order+i);break;
case 'sheet':if(orbitView?.peek)browsePaper(orbitView,i);break;
case 'mapUndo':case 'mapReturn':case 'mapHome':case 'zoomGraph':case 'mapOverview':case 'mapCollapse':case 'switchList':cameraAction(kind,key);break;
case 'focusConcept':if(orbitView)chooseMapPoint(orbitView,key);else enterOrbit(key);break;
case 'connections':allNeighbours();break;
case 'showTrail':showTrail();break;
case 'showBridge':showTrail(true);break;
case 'trailAt':mapRewind(i);break;
case 'followLink':$('#mapPanel').close();enterOrbit(key);break;
case 'read':{
if(!key){openInAtlas(article.id);break}
const watch=b?.matches('.poster,[data-purpose=play]')&&U[key]?.animation;
openInAtlas(key);
if(watch&&activeScene())playSingleStep(0);
break
}
case 'prev':if(articles[article.order-2])read(articles[article.order-2].id);break;
case 'next':if(articles[article.order])read(articles[article.order].id);break;
case 'return':back();break;
case 'chapter':section=section===sections[i]?'':sections[i];contents(true);break;
case 'index':
if(railTab!=='index'){railTab='index';section=article.section;contents(true)}
break;
case 'dict':
if(page==='dict'&&railTab!=='dict'){railTab='dict';contents();break}
setPage('dict');break;
case 'films':
if(page==='films'&&activeFilmId){returnToGallery();break}
activeFilmId='';setPage('films');break;
case 'atlas':case 'stars':case 'docs':setPage(kind);break;
case 'openChapter':railTab='index';section=article.section;drawer(true);break;
case 'toggleRail':if(document.body.classList.contains('drawer'))dismissLayer();else drawer(true);break;
case 'shutRail':dismissLayer();break;
case 'play':play(null);break;
case 'listen':saySignal();break;
case 'hear':sayWord(key,b);break;
case 'voice':switchVoice();break;
case 'jumpExperiment':jumpToPractice(key);break;
case 'jumpCue':{
const sc=activeScene();if(sc)playSingleStep(i);break
}
case 'nearMode':case 'vote':ballotAction(kind,i);break;
case 'labMode':case 'inkClear':case 'inkUndo':case 'inkSample':inkAction(kind,i);break;
case 'resetLab':resetLab(b);break;
case 'variant':chooseVariant(b,i);break;
case 'step':{
const sc=activeScene();if(!sc)break;
if(!cover&&i===tm&&playing){pause();break}
playSingleStep(i);settleItem(b.querySelector('i'));break
}
case 'maximize':if(pop.open)dismissLayer();else enlarge();break;
case 'enlargeArt':enlargeArt(b);break;
case 'saveArt':saveArt(b);break;
case 'close':dismissLayer();break;
case 'magnify':toggleMagnifier();break;
case 'svg':vector();break;
case 'word':revealWord(key,b);break;
case 'foldWord':closeWord();break;
case 'wordMore':toggleTerms(b);break;
case 'dismissWord':read(article.id);break;
case 'star':star(starKey());break;
case 'remove':star(key);break;case 'undo':star(key,true);break;
case 'choose':choose(i);break;case 'moreResults':startSearch.more?.(i);break;
case 'dismissQ':endSearch();break;
case 'clearQ':$('.find input').value='';$('.find input').focus();startSearch();break;
default:otherAction(kind,key,b)
}
if(fromChoice)choiceEnd(kind,fromChoice)
}
document.addEventListener('click',e=>{
if($('#choicePanel').open&&chooseFromSheet(e))return;
const summary=e.target?.closest?.('summary');
if(summary){
e.preventDefault();const d=summary.parentElement,lab=d.matches('.labFold');
if(lab&&playing)pause();
toggleDetails(d);endSearch();
if(lab&&e.isTrusted){
if(d.open&&!d.hasAttribute('data-closing'))revealTrial(d);
else area.scrollTo({top:area.scrollTop,behavior:'instant'})
}
return
}
const b=e.target?.closest?.('[data-act]');
if(!e.target?.closest?.('.find'))endSearch();
if(b){
if(!b.classList.contains('inlineWord'))hideTip();
const byKey=e.detail===0&&document.activeElement===b;
const action=b.dataset.act;
act(action,b);
if(!navPending&&!openSurface()&&history.state?.layer&&!layerClosing)dismissLayer();
if(byKey&&!b.isConnected&&!$('#mapPanel').open&&!pop.open&&document.activeElement===document.body){
const same=$$('[data-act]').find(el=>el.dataset.act===action&&!el.closest('[inert]')&&el.offsetWidth);
const target= /^(theme|book:|level:|letter:|chapter:|filmMode:|filmGroup:|labSub:|dictFilter:)/.test(action)&&same? same : page==='explore'?($('.chapterStage .clusterNode.isSelected')||$('.sectionPoint[aria-current]')||$('.readFocus')):playing&&$('.watch')?$('.watch'):area;
target?.focus({preventScroll:true})
}
}else if(e.target?.closest?.('.mediaStage')){
const mp=e.target.closest('.mediaPlate');
if(mp?.closest('#popup'))mediaPlayToggle(mp);
else enlargeArt(mp);
}else if(e.target?.closest?.('.artbook:not(.mediaPlate)'))enlargeArt(e.target.closest('.artbook'));
else if(e.target?.closest?.('#player .canvas')&&!pop.open)enlarge();
if(e.target?.id==='shade')dismissLayer();
if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissLayer()}
});
document.addEventListener('pointerdown',e=>{if(e.target?.matches?.('.seek input')){continueAfter=playing;manual=true;if(playing)pause()}});
function finishScrub(){
if(!manual)return;
manual=false;cancelAnimationFrame(paintTicket);paintTicket=0;
if($('#player')){paint(false);remember('times',positions);if(continueAfter&&movieTime<activeScene().seconds)play()}
continueAfter=false
}
document.addEventListener('pointerup',finishScrub);document.addEventListener('pointercancel',finishScrub);
document.addEventListener('compositionend',e=>{
if(e.target?.matches?.('.dictFilterInput')&&dictQuery!==e.target.value)scheduleDictionary(e.target)
});
document.addEventListener('input',e=>{
if(e.target?.matches?.('.find input')&&!e.isComposing&&!composing){queueSearch(e.target)}
if(e.target?.matches?.('.dictFilterInput')){if(!e.isComposing)scheduleDictionary(e.target);return}
if(e.target?.matches?.('.labInput')){handleLab(e.target);return}
if(e.target?.matches?.('.mediaScrub')){mediaScrubInput(e.target);return}
if(e.target?.matches?.('.seek input')){
if(!manual){seek(+e.target.value);return}
movieTime=+e.target.value;previewCue=-1;cover=false;
positions[article.id]={time:movieTime,cover,signal:activeSignal};
if(!paintTicket)paintTicket=requestAnimationFrame(()=>{paintTicket=0;paint(false)})
}
});
document.addEventListener('keydown',e=>{
if(e.isComposing||composing||e.keyCode===229||$('#choicePanel').open||$('#mapPanel').open)return;
const k=e.key;
if(k==='Tab'&&orbitView?.chapter?.mobileMap&&$('#matches').hidden&&!document.body.classList.contains('drawer')&&!pop.open){
const controls=$$('.clusterRail button:not([disabled])').filter(el=>el.getClientRects().length);
const edge=e.shiftKey?controls[0]:controls.at(-1);
if(e.target===edge){e.preventDefault();(e.shiftKey?controls.at(-1):controls[0])?.focus();return}
}
if(pop.open){
if(k==='Escape'){e.preventDefault();dismissLayer();return}
if(k===' '&&!e.target?.closest?.('button,input')){
if($('#player')){e.preventDefault();play()}
else if(pop.querySelector('.mediaVideo')){e.preventDefault();mediaPlayToggle(pop.querySelector('.mediaPlate'))}
}
return
}
if(((k==='/'&&!e.target?.matches?.('input'))||((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='k'))){e.preventDefault();if(document.body.classList.contains('drawer'))dismissLayer();$('.find input').focus();$('.find input').select();startSearch();return}
if(k==='Tab'&&!$('#matches').hidden&&e.target.closest?.('.find')){
const input=$('.find input'),results=$$('#matches button:not(:disabled)');
const last=results[results.length-1]||$('.dismissQ');
if(e.shiftKey&&e.target===input){e.preventDefault();last.focus();return}
if(!e.shiftKey&&e.target===last){e.preventDefault();input.focus();return}
}
if(e.target?.matches?.('.find input')){
if(k==='Escape'){e.preventDefault();endSearch();return}
if(k==='Enter'){
e.preventDefault();
const field=e.target,value=field.value;
const commit=()=>{
if(field.value!==value||$('#matches').dataset.query!==value||$('#matches').hidden)return;
if(found.length){const result=choose(Math.max(cursor,0));if(!result&&!$('#mapPanel').open)focusReader()}
else $('#matches .plain')?.focus()
};
const work=$('#matches').dataset.query!==value||$('#matches').hidden?startSearch():null;
if(work?.then)work.then(commit);else commit();
return
}
if(['ArrowUp','ArrowDown'].includes(k)&&($('#matches').dataset.query!==e.target.value||$('#matches').hidden)){
const field=e.target,value=field.value,task=startSearch();
if(task?.then){
e.preventDefault();task.then(()=>{
if(field===document.activeElement&&field.value===value&&!$('#matches').hidden&&$('#matches').dataset.query===value)
field.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))
});return
}
}
if(['ArrowUp','ArrowDown'].includes(k)&&found.length){
e.preventDefault();let size=$$('.result').length;
if(k==='ArrowDown'&&cursor===size-1&&size<found.length){startSearch.more(size,false);size=$$('.result').length}
cursor=(cursor<0&&k==='ArrowUp')?size-1:(cursor+(k==='ArrowDown'?1:-1)+size)%size;
$$('.result').forEach((b,j)=>b.setAttribute('aria-selected',String(j===cursor)));e.target.setAttribute('aria-activedescendant','sr'+cursor);
$('#sr'+cursor)?.scrollIntoView({block:'nearest'})
}
return
}
if((k==='ArrowLeft'||k==='ArrowRight')&&orbitView?.chapter&&!e.defaultPrevented&&
!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.repeat&&!openSurface()&&!document.body.classList.contains('drawer')&&
$('#matches').hidden&&!document.getSelection()?.toString()&&
(e.target===document.body||e.target===area||e.target.closest?.('.clusterNode,.pageTurn,.conceptLensBody')&&
!e.target.closest('input,textarea,select,video,audio,[contenteditable],.trialFig,.workbench,.mediaPlate,#player,.labFold,summary,[role="slider"]'))){
const turn=$('.lensTop .pageTurn.'+(k==='ArrowLeft'?'prev':'next'));
if(turn){e.preventDefault();turn.click()}
return
}
if(k==='Escape'){
if(orbitView?.chapter?.mobileMap&&$('#matches').hidden&&!document.body.classList.contains('drawer')){
e.preventDefault();toggleMobileMap(false);return
}
if(tipEl&&!tipEl.hidden){hideTip();return}
if(!$('#matches').hidden)endSearch();
else if($('.quick')&&!$('.quick').hidden&&!$('.quick').inert)closeWord();
else if(document.body.classList.contains('drawer'))dismissLayer();
else if(page==='explore'&&orbitView?.chapter){e.preventDefault();closeChapterStage(orbitView,false)}
else if(historyCursor||browseHistory.length||page!=='read')back()
}
});
window.addEventListener('resize',()=>{if($('#player'))paint(true)});
function pauseDocument(){
pause();pauseAllMedia();silence();
for(const audio of document.querySelectorAll('audio'))audio.pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseDocument()});

/* Start the offline document after all feature registrations. */
window.addEventListener('pagehide',()=>{
pauseDocument();if(typeof attempts!=='undefined')remember('experiments',Object.fromEntries(attempts));
remember('place',savePlace())
});
attachLayerKeys();systemLook();
const fitQueryHint=()=>{
const field=$('.find input'),width=field.clientWidth;
if(width<=1)return;
const hint=width<150?'中英文搜词':width<349?'搜 Token / Harness 或提问':'搜中英文（如 Token / Harness）或白话提问（/ 或 Ctrl+K）';
if(field.placeholder!==hint)field.placeholder=hint
};
if(window.ResizeObserver)new ResizeObserver(fitQueryHint).observe($('.find input'));else fitQueryHint();
$('.layout').addEventListener('click',e=>{if(e.target===e.currentTarget&&!$('#matches').hidden)endSearch()});
function bindFindTap(field){
let tap=null;
field.addEventListener('pointerdown',e=>{
if(e.pointerType==='mouse'&&$('#matches').hidden&&e.button===0){
try{field.setPointerCapture(e.pointerId)}catch{}
}
});
field.addEventListener('touchstart',e=>{
const point=e.touches[0];
tap=e.touches.length===1&&$('#matches').hidden?{x:point.clientX,y:point.clientY,time:e.timeStamp}:null
},{passive:true});
field.addEventListener('touchcancel',()=>{tap=null},{passive:true});
field.addEventListener('touchend',e=>{
const start=tap;tap=null;
const point=e.changedTouches[0];
if(!point||!start||e.touches.length||e.timeStamp-start.time>480||Math.hypot(point.clientX-start.x,point.clientY-start.y)>9)return;
if(e.cancelable)e.preventDefault();
if(document.activeElement===field)startSearch();else field.focus({preventScroll:true})
},{passive:false})
}
bindFindTap($('.find input'));
$('.find input').addEventListener('focus',startSearch);
document.addEventListener('focusin',e=>{if(!e.target?.closest?.('.find')&&!$('#matches').hidden)endSearch()});
$('.find input').addEventListener('click',()=>{if($('#matches').hidden)startSearch()});
$('.find input').addEventListener('compositionstart',()=>{composing=true});
$('.find input').addEventListener('compositionend',()=>{composing=false;startSearch()});
try{history.scrollRestoration='manual'}catch{}
function launchAtlas(){
try{
document.body.classList.add('deskReady');
const startLocation=recall('place',null);
const [,startView,field]=urlKey().split('/');
if(!urlKey()){
article=U[recall('current','')]||articles[0];page='explore';section=article.section;glossary=null;
restoringMap={id:article.id,all:true};
travelLog=[article.id];
show();
}else if(startView==='explore'){
if(U[field])article=U[field];
page='explore';section=article.section;glossary=null;
restoringMap={id:article.id,all:true};
travelLog=[article.id];
show();if(U[field])openMapSection(sections.indexOf(article.section),true,article.id);
}else if(urlKey().startsWith('page/')&&['dict','atlas','films','stars','docs'].includes(startView)){
page=startView;railTab=page==='dict'?'dict':'index';
if(page==='docs'&&books[Number(field)])bookIndex=Number(field);
if(page==='atlas')filterStage=stageLabels[Number(field)-1]||'';
if(page==='dict')revealLetter=letters.includes(field)?field:'';
if(page==='films')activeFilmId=filmRoute(field);
show()
}else if(startLocation?.page==='read'&&startLocation.key===article.id&&urlKey()===(startLocation.word||article.id))restore(startLocation);
else show();
try{history.replaceState({entry:savePlace(),depth:historyCursor},'',location.href)}catch{}
window.resumeInput?.();
if(document.activeElement?.matches('.find input'))startSearch();
if(typeof window.__ATLAS_DONE__==='function')window.__ATLAS_DONE__();
}catch(bootErr){
if(typeof window.__ATLAS_FAIL__==='function')window.__ATLAS_FAIL__(bootErr);
throw bootErr;
}
}
if(urlKey()){
const category=Atlas.routeGroup(urlKey());
Atlas.load(category).then(launchAtlas,window.__ATLAS_FAIL__)
}
else if(document.hidden)launchAtlas();
else {
const channel=new MessageChannel();
let started=false;
const activate=()=>{
if(started)return;
started=true;
document.removeEventListener('pointerdown',activate,true);
document.removeEventListener('keydown',activate,true);
document.removeEventListener('visibilitychange',activate);
channel.port1.close();channel.port2.close();
launchAtlas()
};
channel.port1.onmessage=activate;
document.addEventListener('pointerdown',activate,true);
document.addEventListener('keydown',activate,true);
document.addEventListener('visibilitychange',activate);
channel.port2.postMessage(0)
}

function countDown(){
clearTimeout(toast.timer);const el=$('#status');
if(el.childNodes.length&&!el.matches(':hover,:focus-within'))toast.timer=setTimeout(()=>fastHide(el,()=>el.replaceChildren()),3400)
}
for(const event of ['mouseenter','focusin'])$('#status').addEventListener(event,()=>clearTimeout(toast.timer));
for(const event of ['mouseleave','focusout'])$('#status').addEventListener(event,countDown);
