/* Gets the atlas and the raven game going on every browser. Both pages find three.js through an import map, which Safari has only had since
   iPadOS and iOS 16.4: on anything older their code never ran, and the opening screen stayed up for good. By the time the page has loaded, its
   module has either run (window.ON) or it never will. In that case this fetches the same files itself, writes full addresses in place of the
   names, and starts them. Written in old JavaScript on purpose, so that every browser can at least read this file and show the note below. */
(function(){
var d=document,w=window,tried=false,shown=false,box=d.getElementById('loading')||d.getElementById('fade');
/* a way on, for whatever else can go wrong: under the title, while the page keeps trying */
function note(failed){
 if(w.READY||!box)return;
 var p=d.getElementById('stuck');
 if(!p){p=d.createElement('div');p.id='stuck';p.setAttribute('role','status');p.style.cssText='max-width:22em;padding:0 24px;text-align:center;font:18px/1.5 Alegreya,Georgia,serif;color:#ece3cf;pointer-events:auto';box.appendChild(p)}
 var game=box.id==='fade',b='display:inline-block;margin:14px 6px 0;padding:11px 20px;border:1px solid rgba(227,196,139,.6);border-radius:999px;color:#f6eedc;text-decoration:none',
  retry=location.pathname+location.search+(location.search?'&':'?')+'again='+(+new Date())+location.hash;
 p.innerHTML=(failed?(game?'This browser could not open the flight. Updating it usually helps.':'This browser could not open the 3D atlas. Updating it usually helps.'):'This is taking longer than usual.')+
  '<br><a style="'+b+'" href="'+retry.replace(/"/g,'')+'">Try again</a><a style="'+b+'" href="'+(game?'../':w.ON||!failed?'?flat':'assets/Azan_Babar_Resume.pdf')+'">'+(game?'Back to the atlas':w.ON||!failed?'Read it without 3D':'Read the resume')+'</a>';
 shown=true}
w.STUCK=note;
/* two small things browsers of that age lack, and both pages use */
function polyfill(P,k,f){if(P&&!P[k])Object.defineProperty(P,k,{value:f,configurable:true,writable:true})}
function at(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]}
polyfill(Array.prototype,'at',at);polyfill(String.prototype,'at',at);
polyfill(w.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype,'roundRect',function(x,y,W,H,r){r=Math.min(+r||0,Math.abs(W)/2,Math.abs(H)/2);this.moveTo(x+r,y);this.arcTo(x+W,y,x+W,y+H,r);this.arcTo(x+W,y+H,x,y+H,r);this.arcTo(x,y+H,x,y,r);this.arcTo(x,y,x+W,y,r);this.closePath()});
function old(){
 if(tried||w.ON)return;tried=true;
 try{
  var map=JSON.parse(d.querySelector('script[type^="importmap"]').textContent).imports,main=d.querySelector('script[type="module"]'),made={},
   /* a name from the import map, or a path next to the file that asks for it */
   full=function(s,base){if(map[s])return map[s];for(var k in map)if(k.slice(-1)==='/'&&s.indexOf(k)===0)return map[k]+s.slice(k.length);return new URL(s,base).href},
   get=function(u,n){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status+' '+u);return r.text()}).catch(function(e){if(n>3)throw e;return new Promise(function(z){setTimeout(z,500*n*n)}).then(function(){return get(u,n+1)})})},
   build=function(t,base){
    var RE=/^(\s*(?:import|export)\b[^'"`;()]*?\bfrom\s*|\s*import\s*)(['"])([^'"\n]+)\2/gm,need=[],m;
    while((m=RE.exec(t)))need.push(full(m[3],base));
    return Promise.all(need.map(load)).then(function(b){var i=0;
     return URL.createObjectURL(new Blob([t.replace(RE,function(a,x,q){return x+q+b[i++]+q})+'\n//# sourceURL='+base],{type:'text/javascript'}))})},
   load=function(u){return made[u]||(made[u]=get(u,1).then(function(t){return build(t,u)}))},
   src=main.getAttribute('src');
  (src?load(new URL(src,location.href).href):build(main.textContent,location.href)).then(function(u){return new Function('u','return import(u)')(u)}).catch(function(e){if(w.console)console.error(e);note(true)})
 }catch(e){if(w.console)console.error(e);note(true)}}
/* Safari says at once that it does not know the name; anything else shows when the page has finished loading */
w.addEventListener('error',function(e){if(!w.ON&&/specifier/i.test(e.message||''))old();else if(w.ON&&!w.READY)setTimeout(function(){note(true)},5000)});
if(d.readyState==='complete')setTimeout(old,0);else w.addEventListener('load',function(){setTimeout(old,0)});
setTimeout(function(){if(!shown)note(false)},40000);
})();
