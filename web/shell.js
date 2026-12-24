const navItems=[['explore','知识图谱','图谱','atom'],['films','图解与实验','图解','shelves'],['atlas','素养框架','框架','matrix'],['dict','词典','词典','pages'],['docs','国家文件','文件','papers']];
// Reparent the four actions instead of rendering a second, invisible focus chain.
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
 // Discard feedback from the previous view. Its undo action, if present,
 // remains usable even after navigating to another page.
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
