(function(){
 const main=document.getElementById('reading'),overlay=document.getElementById('bootSplash');
 const pending=[];
 const key=ev=>{
   if(ev.key==='/'||((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k')){
     if(ev.target.matches('input'))return;
     ev.preventDefault();document.querySelector('.find input').focus()
   }
 };
 function capture(ev){
   const button=ev.target.closest('[data-act]');
   if(button&&button.id!=='bootReload'){ev.preventDefault();ev.stopImmediatePropagation();if(pending.length<8)pending.push(button)}
 }
 if(!location.hash||location.hash==='#page/explore/'){
   document.body.classList.add('panorama');
   // The persistent navigation is already usable while the offline controllers load.
   // Keep the real title in its final position, never a fabricated progress value.
   const source=document.getElementById('overview').content;
   const intro=document.createElement('section');
   intro.className='regions openingCover';
   const head=document.createElement('div');head.className='startGuide';
   const panel=document.createElement('div');panel.className='introPanel';
   const copy=document.createElement('div');copy.className='guideCopy';
   copy.append(source.querySelector('.guideCopy h1').cloneNode(true));
   panel.append(copy);head.append(panel);
   intro.append(head);overlay.hidden=true;main.append(intro);
 }
 document.addEventListener('click',capture,true);
 document.addEventListener('keydown',key,true);
 window.resumeInput=()=>{
   document.removeEventListener('click',capture,true);document.removeEventListener('keydown',key,true);
   overlay.remove();
   window.resumeInput=null;
   for(const button of pending)if(button.isConnected)button.click()
 }
})();
