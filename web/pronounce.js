/* Audio in the book is decoded locally, only on activation. */
const soundSamples=SPOKEN_EXAMPLES;
const pronunciationSets={
 'x02':['music','happy'],
 'u4p-1':['lamp'],
 'u12j-5':['read']
};
function lessonSound(key){
 if(key==='signal')return examples[voicePick];
 if(key==='reference')return {...templates[0],audio:templates[0].reference,title:'参照样本'};
 if(key==='input')return {...examples[3],title:'试听输入'};
 const index=['hello','thanks','bye','morning'].indexOf(key);
 return index>=0?examples[3+index]:soundSamples[key]
}
function pronunciationRow(a){
 const list=pronunciationSets[a.id];if(!list)return '';
 const short=a.id==='u12j-5';
 const label=short?'原位暂停':a.id==='x08'?'听差别':a.id==='x05'||a.id==='x02'?'听读音':a.id==='u4p-1'?'听指令':'听合成音';
 return '<div class="earRow" role="group" aria-label="合成声音"><small>'+label+'</small>'+list.map(key=>{
   const clip=lessonSound(key),word=clip.word;
   const title=short?'朗读':clip.title||word;
   return btn('hear:'+key,icon(short?'play':'listen',16,short)+'<span>'+esc(title)+'</span><i class="earTrack"></i>','audioWord','','data-key="'+key+'" data-rest="'+esc(title)+'" aria-pressed="false" aria-label="试听合成声音，'+(clip.title?esc(title)+'，':'')+esc(word)+'"')
 }).join('')+(short?'<span class="demoSpoken">'+esc(lessonSound('read').word)+'</span>':'')+'</div>'
}
function soundLabel(el,active,paused=false){
 const intro=el.dataset.key==='signal',isDemo=el.dataset.key==='read',word=el.dataset.rest;
 const key=active?'pause':isDemo?'play':'listen';
 const title=!isDemo&&!intro?word:active?'暂停':paused?'继续':word;
 el.classList.toggle('isPaused',paused);
 el.setAttribute('aria-pressed',String(active));el.setAttribute('aria-label',intro?title:(active?'暂停':paused?'继续播放':'试听合成声音')+'，'+(lessonSound(el.dataset.key).title?el.dataset.rest+'，':'')+lessonSound(el.dataset.key).word);
 const ic=el.querySelector('svg');if(ic)ic.outerHTML=icon(key,16,active||isDemo);
 el.querySelector('span').textContent=title;
 if(!lowMotion.matches)settleItem(el.querySelector('svg'))
}
let audioBankTask=null;
function ensureAudioBank(){
 if(window.__AUDIO_BANK__)return Promise.resolve(window.__AUDIO_BANK__);
 if(audioBankTask)return audioBankTask;
 audioBankTask=new Promise((res,rej)=>{
  const sc=document.createElement('script');
  sc.src='web/dist/audio.js';
  sc.onload=()=>{
   const bank=window.__AUDIO_BANK__||{};
   for(const [k,v] of Object.entries(bank))if(soundSamples[k]&&!soundSamples[k].audio)soundSamples[k].audio=v;
   res(bank);
  };
  sc.onerror=()=>{audioBankTask=null;rej(new Error('audio load failed'))};
  document.head.appendChild(sc);
 });
 return audioBankTask;
}
function sayWord(key,el){
 const s=lessonSound(key);
 if(!s||!el)return;
 if(!s.audio&&soundSamples[key]===s){
  toast('正在载入这段示范读音…');
  ensureAudioBank().then(()=>{if(soundSamples[key]?.audio)sayWord(key,el);else toast('这段声音暂时无法播放')}).catch(()=>toast('示范读音加载失败，请稍后重试'));
  return
 }
 if(!s.audio)return;
 if(spoken?.opener===el){
    if(!spoken.paused){
      spoken.pause();voiceSweep?.pause();soundLabel(el,false,true)
    }else{
      const audio=spoken;soundLabel(el,true);
      audio.play().catch(e=>{if(e.name!=='AbortError'&&spoken===audio){silence();toast('这段声音暂时无法播放')}})
    }
    return
 }
 silence();
 const audio=spoken=new Audio('data:audio/wav;base64,'+s.audio);
 audio.opener=el;audio.volume=.77;
 audio.onplaying=()=>{
   if(spoken!==audio||lowMotion.matches)return;
   if(voiceSweep){voiceSweep.play();return}
   const mark=el.querySelector('.earTrack');
   let frame=0;
   // The output device may start late. Never race it with a separate clock.
   const paint=()=>{
     frame=0;
     if(spoken!==audio||lowMotion.matches||!mark.isConnected){voiceSweep?.cancel();voiceSweep=null;return}
     const rate=clamp(audio.currentTime/Math.max(.001,audio.duration||s.seconds));
     mark.style.opacity='1';mark.style.transform='scaleX('+rate.toFixed(4)+')';
     if(!audio.paused&&!audio.ended)frame=requestAnimationFrame(paint)
   };
   voiceSweep={
      play:()=>{if(!frame)paint()},
      pause:()=>{cancelAnimationFrame(frame);frame=0},
      cancel:()=>{cancelAnimationFrame(frame);frame=0;mark.style.removeProperty('opacity');mark.style.removeProperty('transform')}
   };
   paint()
 };
 audio.onended=()=>{if(spoken===audio)silence()};
 const failed=e=>{if(e?.name!=='AbortError'&&spoken===audio){silence();toast('这段声音暂时无法播放')}};
 audio.onerror=failed;soundLabel(el,true);audio.play().catch(failed)
}
