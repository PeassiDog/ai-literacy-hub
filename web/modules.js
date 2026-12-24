// Classic local scripts work under file://. Only these four compiled paths
// may enter the document; query text, fragments and saved state never form URLs.
const Atlas=(()=>{
 const manifest=Object.freeze(/* OFFLINE_PACKS */);
 const groups={
   home:[], index:['articles'], gallery:['articles'],
   reader:['articles','visuals','extras'], language:['articles','language'],
   all:['articles','visuals','extras','language']
 };
 const done=new Set(),flights=new Map();
 const idle=cb=>window.requestIdleCallback?requestIdleCallback(cb):setTimeout(cb,60);
 // Start the offline text payload once the shell has loaded. User input and
 // this background path share a single in-flight request. Media stays on demand.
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
       // The optional accelerated table may be unavailable on older webviews.
       // createSearch will regenerate it from the original local data.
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
 // Announce work to assistive technology immediately. Don't flash a
 // loading outline for a local request that resolves within a short tap.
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
   // Returning to the overview can only restore a scene previously loaded
   // in this document. Opening a relation only requires the local index.
   if(kind==='start'||kind==='explore'||kind==='return'||kind==='closeSection'||kind==='closeConcept')return 'home';
   // The relationship view draws some marks from laboratory curves and
   // recorded waveforms. It has a different dependency from the overview.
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
