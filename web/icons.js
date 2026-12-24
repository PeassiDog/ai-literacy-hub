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
// All interface icons are symbols from the same local Phosphor Duotone pool.
const iconCatalog=/* ICON_CATALOG */;
function libraryIcon(name,size,cls='ico',active=false,local=''){
 if(!name)throw Error('Missing icon assignment');
 const body=local||'<use href="#ph-'+name+'"></use>';
 return '<svg class="'+cls+'" data-icon="phosphor-duotone/'+name+'" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 256 256" fill="currentColor" stroke="none"'+(active?' data-active=""':'')+'>'+body+'</svg>'
}
function icon(k,size=18,fill=false){return libraryIcon(iconCatalog.ui[k],size,'ico',fill)}
function btn(action,content,cls='',title='',extra=''){return '<button type="button" data-act="'+action+'" class="'+cls+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'" ':'')+extra+'>'+content+'</button>'}
const ib=(act,key,title,cls='',size=18,fill=false)=>btn(act,icon(key,size,fill),'ib '+cls,title);
