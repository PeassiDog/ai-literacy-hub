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
 if(typeof window.ResizeObserver!=='function')window.ResizeObserver=function(){this.observe=function(){};this.unobserve=function(){};this.disconnect=function(){}};
 if(typeof HTMLUnknownElement!=='undefined'||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal){
  var proto=(typeof HTMLDialogElement!=='undefined'?HTMLDialogElement:HTMLElement).prototype;
  if(!proto.showModal){proto.showModal=function(){this.setAttribute('open','');this.open=true};proto.close=function(){this.removeAttribute('open');this.open=false;this.dispatchEvent(new Event('close'))}}
 }
})();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 cube:'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',
 atom:'M20.7 4.2Q24 7.8 15.3 15.5T3.3 19.8T8.7 8.5T20.7 4.2ZM3.3 4.2Q0 7.8 8.7 15.5T20.7 19.8T15.3 8.5T3.3 4.2ZM13.2 12A1.2 1.2 0 1 1 10.8 12A1.2 1.2 0 1 1 13.2 12',
 home:'M3 11L12 3L21 11M6 10V21H18V10',
 sliders:'M3 6h3m5 0h10M3 18h8m5 0h5M11 6a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M16 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',
 listen:'M2 9H6L12 4V20L6 15H2ZM16 8q4 4 0 8M19 5q7 7 0 14',
 swap:'M3 7H21L17 3M21 17H3L7 21',
 signal:'M3 10v4m4-8v12M12 3v18m5-14v10m4-7v4',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
 
 panel:"M3 4H21V20H3ZM9 4V20",up:"M5 15L12 8L19 15", undo:"M8 4L3 9L8 14M4 9H14Q21 9 21 15Q21 20 14 20H10", film:"M3 4H21V20H3ZM10 8L16 12L10 16Z", globe:"M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M3 12H21M12 3Q4 12 12 21Q20 12 12 3",list:"M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11", forward:"M6 5L16 12L6 19ZM19 5V19", full:"M5 4H19V20H5ZM9 9H15M9 13H15",
 zoomIn:'M20.5 20.5L16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M7.5 10.5h6M10.5 7.5v6',zoomOut:'M20.5 20.5L16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M7.5 10.5h6',
 search:'M20.5 20.5L16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 mark:'M6 3.5Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',collection:'M5 5.5Q5 4.5 6 4.5H15Q16 4.5 16 5.5V21L10.5 17.2L5 21ZM9 2.5H18.2Q19.5 2.5 19.5 3.8V17.5',close:'M5 5L19 19M19 5L5 19',arrow:'M4 12H20M14 6L20 12L14 18',
 down:'M6 9L12 15L18 9',go:'M9 6L15 12L9 18',back:'M15 6L9 12L15 18',
 play:'M7 4L20 12L7 20Z',pause:'M6 5H9V19H6ZM15 5H18V19H15Z',expand:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',reset:'M4 10a8 8 0 1 1 1.5 7M4 4V10H10',
 copy:'M8 8H20V21H8ZM15 5V3H4V16H5',save:'M12 3V15M6 10L12 16L18 10M4 16V21H20V16',
 layer:'M12 3L22 8L12 13L2 8ZM2 12L12 17L22 12M2 16L12 21L22 16',
 graph:'M9 12A3 3 0 1 0 3 12A3 3 0 1 0 9 12M21 5A3 3 0 1 0 15 5A3 3 0 1 0 21 5M21 19A3 3 0 1 0 15 19A3 3 0 1 0 21 19M9 10L15 6M9 14L15 18',
 menu:'M4 6H20M4 12H20M4 18H20',book:'M12 6Q7 3 2 4V19Q7 18 12 21Q17 18 22 19V4Q17 3 12 6V21',
 grid:'M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V21H3ZM14 15H21V21H14Z',dot:'M12 6A6 6 0 1 1 11.99 6',check:'M4 12L9 17L20 6',
};
function icon(k,size=18,fill=false){return '<svg class="ico" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75"><path d="'+paths[k]+'"/></svg>'}
function btn(action,content,cls='',title='',extra=''){return '<button type="button" data-act="'+action+'" class="'+cls+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'" ':'')+extra+'>'+content+'</button>'}
const ib=(act,key,title,cls='',size=18,fill=false)=>btn(act,icon(key,size,fill),'ib '+cls,title);
