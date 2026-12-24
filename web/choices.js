// One mobile picker, two owners. Move the real controls instead of cloning
// them, and put them back before a selection navigates or changes history.
const smallLibrary=matchMedia('(max-width:640px)');
const choiceDialog=$('#choicePanel');
let openChoice;
function choiceLauncher(type,label){
 return btn('pick:'+type,icon(type==='letters'?'list':'sliders',16)+'<span>'+esc(label)+'</span>'+icon('down',15),'pickControl','','aria-haspopup="dialog" aria-expanded="false" aria-controls="choicePanel"')
}
function stampChoice(){
 const button=area.querySelector('.pickControl[data-act="pick:letters"]');
 if(!button)return;
 button.hidden=!!dictQuery.trim();
 if(button.hidden)return;
 button.querySelector('span').textContent='按拼音找词'+(revealLetter?' · '+revealLetter:'');
 button.classList.toggle('picked',!!revealLetter)
}
function openChoicePanel(type){
 if(openChoice||!smallLibrary.matches)return;
 endFx(choiceDialog);
 const tray=area.querySelector(type==='letters'?'.inlineLetters':'.filmGroupRow');
 const source=area.querySelector('.pickControl');
 if(!tray||tray.hidden||!source)return;
 const title=type==='letters'?'按拼音找词':tray.getAttribute('aria-label');
 prepareExclusiveDialog(choiceDialog);trackLayer('picker',{type});
 openChoice={type,tray,source,parent:tray.parentNode,following:tray.nextSibling};
 source.setAttribute('aria-expanded','true');
 choiceDialog.innerHTML='<div class="pickTop"><h2 id="chooseTitle">'+esc(title)+'</h2>'+ib('foldChoices','close','关闭','pickerClose')+'</div>';
 choiceDialog.append(tray);
 choiceDialog.showModal();enterSheet(choiceDialog);
 (tray.querySelector('[aria-pressed=true]')||tray.querySelector('button'))?.focus({preventScroll:true})
}
function retireChoices(instant=false){
 if(!openChoice){endFx(choiceDialog);return}
 const {parent,following,tray,source,chosen}=openChoice;
 openChoice=null;
 choiceDialog.close();source.setAttribute('aria-expanded','false');
 const restore=()=>{
   delete choiceDialog.dataset.retiring;choiceDialog.inert=false;
   if(parent.isConnected)parent.insertBefore(tray,following?.parentNode===parent?following:null);
   choiceDialog.replaceChildren()
 };
 if(!instant&&!chosen&&smallLibrary.matches&&canMove()){
   choiceDialog.inert=true;choiceDialog.dataset.retiring='';
   exitSheet(choiceDialog,restore)
 }else{cancelFx(choiceDialog);restore()}
 if(source.isConnected&&smallLibrary.matches)source.focus({preventScroll:true})
}
function chooseFromSheet(e){
 if(!openChoice)return false;
 const trigger=e.target?.closest?.('button');
 if(!trigger){
   if(e.target===choiceDialog){
     const r=choiceDialog.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissLayer()
   }
   return true
 }
 const value=trigger.dataset.act,owner=area.firstElementChild;
 if(!value||value==='foldChoices'){dismissLayer();return true}
 const viaKey=e.detail===0;
 openChoice.chosen=true;dismissLayer();
 const apply=()=>{
   if(owner!==area.firstElementChild)return;
   act(value,trigger);
   const updated=area.querySelector('.pickControl');
   settleItem(updated?.querySelector('svg'));
   if(viaKey)updated?.focus({preventScroll:true})
 };
 if(layerClosing)layerClosing.after=apply;else apply();
 return true
}
choiceDialog.addEventListener('cancel',e=>{e.preventDefault();dismissLayer()});
smallLibrary.addEventListener('change',e=>{if(!e.matches){endFx(choiceDialog);if(openChoice)dismissLayer()}});
