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
