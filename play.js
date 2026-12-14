(() => {
'use strict';

const palettes = {
 spring:['#ffac37','#ff9927','#ff891d','#ff7816','#ff6810','#ff5e0b','#ff4c0e','#ff411a'],
 ocean:['#ffcb55','#ffbd48','#ffb43d','#ffa732','#ff9e26','#ff951d','#ff8716','#ff7a0e'],
 sand:['#ff7923','#fb5920','#fe4c10','#ff3210','#ff3210','#fe4c10','#fb5920','#ff7923']
};
function mini(kind) {
 const ball=(x,y,r,s)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+s+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#g'+kind+')"/>';
 const orbit=(x,y,a,b,color)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+color+'"/>';
 const dots=palettes.spring;
 let body='';
 if(kind==='pop') {
   body='<g transform="rotate(-10 30 26)"><rect x="7" y="3" width="46" height="46" rx="12" fill="#171419"/><rect x="7" y="1" width="46" height="45" rx="12" fill="#474348"/>';
   for (let j=0;j<9;j++) body+=ball(17+13*(j%3),11+13*Math.floor(j/3),5.8,dots[[0,1,2,3,4,5,5,6,7][j]]);
   body+='</g>';
 }else if(kind==='spin'){
   body='<g transform="rotate(19 30 26)"><path d="M19 11a11 11 0 0 1 22 0q0 11 9 15a11 11 0 0 1-12 19q-8-6-16 0A11 11 0 0 1 10 26q9-4 9-15" fill="#9c340d" transform="translate(0 2)"/><path d="M19 11a11 11 0 0 1 22 0q0 11 9 15a11 11 0 0 1-12 19q-8-6-16 0A11 11 0 0 1 10 26q9-4 9-15" fill="#ff7220"/>'+ball(30,11,6.6,"#392e30")+ball(15,36,6.6,"#392e30")+ball(45,36,6.6,"#392e30")+ball(30,27,8,'#413b3d')+'</g>';
 }else if(kind==='beads'){
   body='<g transform="rotate(8 30 26)"><rect x="6" y="6" width="48" height="40" rx="5" fill="#29272a" stroke="#b89f8c" stroke-width="4"/><path d="M8 15H52M8 26H52M8 37H52" stroke="#665648" stroke-width="2"/>';
   for(let j=0;j<9;j++)body+=ball(15+10*(j%3)+(j>2&&j<6?10:0),15+11*Math.floor(j/3),5.5,dots[[0,1,0,4,3,4,5,6,5][j]]);
   body+='</g>';
 }else if(kind==='water'){
   body=orbit(30,36,27,10,'#ff7313')+orbit(30,35,23,7,'#873715')+orbit(30,35,16,5,'#ff913a')+orbit(30,35,12,3,'#3e2d21')+'<path d="M31 2C29 8 19 16 19 22a12 12 0 0 0 24 0Q43 16 31 2" fill="#ff8421"/><path d="M28 13Q23 19 24 23" stroke="#ffe6ba" stroke-width="3" fill="none" stroke-linecap="round"/>';
 }else{
   body='<path d="M6 38Q7 46 20 42T38 40T53 37" fill="none" stroke="#ff6613" stroke-width="4" stroke-linecap="round"/><g transform="rotate(42 32 22)"><rect x="24" y="0" width="16" height="36" rx="4" fill="#d65615"/><path d="M24 7H40V34L32 46L24 34" fill="#ffa02e"/><path d="M26 10V34" stroke="#ffd78a" stroke-width="4"/><path d="M24 34L32 46L40 34" fill="#f3d9b7"/><path d="M29 41L32 46L35 41" fill="#5a5951"/><rect x="24" y="7" width="16" height="5" fill="#795850"/></g>';
 }
 return '<svg viewBox="0 0 60 52" aria-hidden="true"><defs><radialGradient id="g'+kind+'" cx=".34" cy=".23" r=".75"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".52" stop-opacity="0"/><stop offset="1" stop-color="#733720" stop-opacity=".2"/></radialGradient></defs>'+body+'</svg>';
}
window.initPlay=api=>{
 const host=document.getElementById('arena'),dock=document.getElementById('dock'),guide=document.getElementById('guide');
 let toy,active=false;
 const library=window.createLibrary(api,mini,()=>{if(active)mount()});
 const portrait=matchMedia('(max-width:940px) and (orientation:portrait)');
 const popped=new Set();let lastGrid=-1;
 const canvasStates={};
 function bubbles(variant){
   const board=document.createElement('div'),cols=(portrait.matches?[6,5,4]:[8,6,4])[library.size],rows=portrait.matches?cols:cols/2,buttons=[],pointers=new Map(),pending=new Map();
   if(lastGrid!==library.size){popped.clear();lastGrid=library.size}
   board.style.gridTemplateColumns='repeat('+cols+',1fr)';board.style.gridTemplateRows='repeat('+rows+',1fr)';
   const setPressed=(i,value)=>{
     if(!buttons[i])return;
     if(value)popped.add(i);else popped.delete(i);
     const b=buttons[i];b.setAttribute('aria-pressed',String(value));
     if(!api.reduced()){
       b.getAnimations().forEach(a=>a.cancel());
       b.animate([{transform:'scale(1)'},{transform:value?'scale(.89) translateY(3%)':'scale(1.075) translateY(-2%)',offset:.27},{transform:value?'scale(1.018)':'scale(.98)',offset:.62},{transform:'scale(1)'}],{duration:value?195:275,easing:'ease-out'});
     }
   };
   const timed=(i,delay,run)=>{
     clearTimeout(pending.get(i));pending.set(i,setTimeout(()=>{pending.delete(i);run()},delay));
   };
   const rebound=i=>{setPressed(i,true);timed(i,variant===1?950:720,()=>setPressed(i,false))};
   const clearPending=()=>{pending.forEach(clearTimeout);pending.clear()};
   if(variant)popped.clear();
   board.className='bubble-board';
   let focus=0;
   function paint(){
     if(api.reduced())buttons.forEach(b=>b.getAnimations().forEach(a=>a.cancel()));
     const colors=palettes[api.prefs.color]||palettes.spring;
     buttons.forEach((b,i)=>{
       const idx=Math.round((i%cols)*7/(cols-1)),c=colors[idx];
       b.style.setProperty('--mid',c);b.style.setProperty('--hi','color-mix(in srgb,'+c+' 74%,#ffe4ac)');b.style.setProperty('--lo','color-mix(in srgb,'+c+' 64%,#9f2004)');
     });
   }
   function press(i,strength=.67){
     if(!buttons[i])return;
     if(!variant)setPressed(i,!popped.has(i));
     else{
       rebound(i);
       if(variant===2){
         const x=i%cols,y=Math.floor(i/cols);
         for(let j=0;j<buttons.length;j++){
           const d=Math.abs(j%cols-x)+Math.abs(Math.floor(j/cols)-y);
           if(d>0&&d<=2&&!popped.has(j))timed(j,api.reduced()?0:d*97,()=>rebound(j));
         }
       }
     }
     api.feedback(popped.has(i)?'pop':'up',i%cols,strength);
   }
   function aim(i){
     buttons[focus].tabIndex=-1;focus=i;buttons[i].tabIndex=0;
   }
   for(let i=0;i<cols*rows;i++){
     const b=document.createElement('button');b.className='bub';b.style.setProperty('--tilt',((i*137)%360)+'deg');
     b.setAttribute('aria-label','Boble '+(i+1));b.setAttribute('aria-pressed',String(popped.has(i)));b.tabIndex=i? -1:0;
     b.onclick=e=>{if(e.detail===0)press(i)};
     b.onkeydown=e=>{
       const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+cols,ArrowUp:i-cols,Home:0,End:buttons.length-1}[e.key];
       if(next===undefined)return;e.preventDefault();
       if(buttons[next]){aim(next);buttons[next].focus({preventScroll:true})}
     };
     buttons.push(b);board.append(b);
   }
   paint();host.append(board);
   function follow(e){
     const p=pointers.get(e.pointerId);if(!p)return;
     const dx=e.clientX-p.x,dy=e.clientY-p.y;
     const n=Math.max(1,Math.min(70,Math.ceil(Math.hypot(dx,dy)/13)));
     for(let k=1;k<=n;k++){
       const t=document.elementFromPoint(p.x+k*dx/n,p.y+k*dy/n),i=buttons.indexOf(t);
       if(i!==-1&&i!==p.last){p.last=i;aim(i);press(i,Math.min(1,.38+(e.pressure||.38)*.7+Math.hypot(dx,dy)/128))}
     }
     p.x=e.clientX;p.y=e.clientY;
   }
   board.onpointerdown=e=>{
     if(e.button!==0)return;e.preventDefault();board.setPointerCapture(e.pointerId);
     pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,last:-1});follow(e);
   };
   board.onpointermove=follow;
   board.onlostpointercapture=board.onpointerup=board.onpointercancel=e=>pointers.delete(e.pointerId);
   return {paint,reset(){clearPending();popped.clear();buttons.forEach(b=>{b.getAnimations().forEach(a=>a.cancel());b.setAttribute('aria-pressed','false')})},destroy(){clearPending();if(variant)popped.clear();pointers.clear()}};
 }
 function canvasToy(type,variant){
   const water=type==='water',c=document.createElement('canvas'),ctx=c.getContext('2d');
   host.append(c);c.tabIndex=0;c.setAttribute('role','application');c.setAttribute('aria-label',water?'Vand. Flyt med piletaster, lav ringe med mellemrum.':'Tegneflade. Flyt med piletaster, slå stregen til eller fra med mellemrum.');
   let width,height,raf=0,paths=canvasStates[type]||[],points=new Map(),hue=7,disposed=false;
   const ringTime=new Map();
   // Cache completed strokes. A long drawing then costs one bitmap and the active strokes per frame.
   const layer=water?null:document.createElement('canvas'),ink=layer?.getContext('2d');
   let cached=0,dirty=false;
   function trace(target,path){
     if(!path.ps.length)return;
     target.save();target.translate(width/2,height/2);
     target.lineCap=target.lineJoin='round';target.shadowBlur=6;target.shadowColor='#ff5d1480';
     target.strokeStyle=path.color;target.lineWidth=path.m===2?Math.max(3,width*.008):Math.max(6,width*.018);
     const copies=[1,2,8][path.m];
     const X=p=>(p.x-.5)*width,Y=p=>(p.y-.5)*height;
     const geometry=new Path2D();let prev=path.ps[0];
     geometry.moveTo(X(prev),Y(prev));
     for(const pt of path.ps){
       geometry.quadraticCurveTo(X(prev),Y(prev),(X(prev)+X(pt))/2,(Y(prev)+Y(pt))/2);prev=pt;
     }
     geometry.lineTo(X(prev)+.01,Y(prev)+.01);
     for(let k=0;k<copies;k++){
       target.save();
       if(path.m===2)target.rotate(Math.floor(k/2)*Math.PI/2);
       if(k%2)target.scale(-1,1);
       target.stroke(geometry);target.restore();
     }
     target.restore();
   }
   const cursor={x:.5,y:.5,down:false};
   function paint(){
     const now=performance.now();raf=0;
     if(disposed||!width||!height)return;
     ctx.clearRect(0,0,width,height);
     if(water){
       const g=ctx.createRadialGradient(width*.56,height*.3,3,width*.44,height*.56,width*.76);g.addColorStop(0,'#674234');g.addColorStop(.28,'#432921');g.addColorStop(.67,'#201e25');g.addColorStop(1,'#101115');
       ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
       paths=paths.filter(p=>now-p.t<2150||api.reduced()).slice(-40);
       for(const p of paths){
         if(now<p.t)continue;
         const age=Math.max(0,(now-p.t)/2150);
         const t=api.reduced()?.33:Math.min(1,1-Math.pow(Math.max(0,1-age),1.6));
         if(t<.25&&!api.reduced()){
           const progress=t/.25,dx=p.x*width,dy=p.y*height-28*Math.sin(progress*Math.PI);
           ctx.beginPath();ctx.ellipse(dx,p.y*height,11*progress,4*progress,0,0,7);ctx.fillStyle='#160b0880';ctx.fill();
           const bead=ctx.createRadialGradient(dx-2,dy-3,0,dx,dy,8);
           bead.addColorStop(0,'#fff5da');bead.addColorStop(.28,'#ffb554');bead.addColorStop(.82,'#a4350c');bead.addColorStop(1,'#ffbf6a55');
           ctx.beginPath();ctx.arc(dx,dy,7-4*progress,0,7);ctx.fillStyle=bead;ctx.fill();
         }
         for(let j=0;j<[4,2,6][variant];j++){
           const r=t*Math.min(width,height)*[.58,.36,.91][variant]-j*[13,7,23][variant];if(r<1)continue;
           ctx.beginPath();ctx.arc(p.x*width,p.y*height+2,r,0,7);ctx.lineWidth=7;ctx.strokeStyle='rgba(6,5,8,'+.5*(1-t)+')';ctx.stroke();
           ctx.beginPath();ctx.arc(p.x*width,p.y*height,r,0,7);ctx.lineWidth=[6,3,13][variant];ctx.strokeStyle='rgba(255,96,9,'+(.23*(1-t))+')';ctx.stroke();
           ctx.beginPath();ctx.arc(p.x*width,p.y*height,r+2,0,7);ctx.lineWidth=2.3;ctx.strokeStyle='rgba(255,156,62,'+(.86*(1-t))+')';ctx.stroke();
           ctx.beginPath();ctx.arc(p.x*width,p.y*height,r+2,.98*Math.PI,1.53*Math.PI);ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,240,201,'+(.86*(1-t))+')';ctx.stroke();
         }
       }
       if(paths.length&&!api.reduced())raf=requestAnimationFrame(paint);
     }else{
       if(dirty){ink.clearRect(0,0,width,height);cached=0;dirty=false}
       const activeStrokes=new Set(points.values());
       while(cached<paths.length&&!activeStrokes.has(paths[cached]))trace(ink,paths[cached++]);
       ctx.drawImage(layer,0,0,width,height);
       for(let j=cached;j<paths.length;j++)trace(ctx,paths[j]);
     }
     if(c.matches(':focus-visible')){
       ctx.beginPath();ctx.arc(cursor.x*width,cursor.y*height,9,0,7);ctx.lineWidth=2;ctx.strokeStyle='#ffce98';ctx.stroke();
     }
   }
   function request(){if(!raf&&!disposed)raf=requestAnimationFrame(paint)}
   function resize(){
     const d=Math.min(devicePixelRatio,2);width=c.clientWidth;height=c.clientHeight;
     if(disposed||!width||!height)return;
     c.width=Math.round(width*d);c.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);
     if(layer){layer.width=c.width;layer.height=c.height;ink.setTransform(d,0,0,d,0,0);dirty=true}
     request();
   }
   function add(id,pt,first){
     if(water){
       const t=performance.now();if(!first&&t-(ringTime.get(id)??0)<[88,45,145][variant])return;
       paths.push({...pt,t});ringTime.set(id,t);
       if(variant===1&&!api.reduced())for(let j=0;j<2;j++)paths.push({x:pt.x+.19*Math.sin(t*.02+j*3),y:pt.y+.19*Math.cos(t*.017+j*3),t:t+j*75});if(api.reduced())paths=paths.slice(-5);
     }else{
       if(first||!points.get(id)){hue=(hue+13)%48;const p={m:variant,color:'hsl('+hue+',100%,62%)',ps:[]};paths.push(p);points.set(id,p);if(paths.length>240){paths.shift();dirty=true}}
       let path=points.get(id);
       if(path.ps.length>3000)path.ps=path.ps.filter((p,i)=>!(i%2));
       path.ps.push(pt);
     }
     const rate=Math.max(0,Math.min(7,Math.floor(pt.x*8)));
     if(water)api.feedback(first?'drop':'ripple',rate,first?.82:.35);
     else api.feedback('pencil',rate,first?.52:.25);
     request();
   }
   function pointer(e,first){
     if(disposed||!width||!height)return;
     const r=c.getBoundingClientRect(),unit=n=>Math.max(0,Math.min(1,n));
     const pt={x:unit((e.clientX-r.left-c.clientLeft)/width),y:unit((e.clientY-r.top-c.clientTop)/height)};
     add(e.pointerId,pt,first);
   }
   c.onpointerdown=e=>{if(e.button)return;e.preventDefault();c.setPointerCapture(e.pointerId);pointer(e,true)};
   c.onpointermove=e=>{if((points.has(e.pointerId)||ringTime.has(e.pointerId))&&c.hasPointerCapture(e.pointerId))pointer(e,false)};
   c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
     ringTime.delete(e.pointerId);if(points.delete(e.pointerId))request();
   };
   c.onfocus=request;c.onblur=()=>{points.delete(-1);cursor.down=false;request()};
   c.onkeydown=e=>{
     if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return;e.preventDefault();
     if(!e.key.startsWith('Arrow')){
       if(e.repeat)return;
       if(!water)cursor.down=!cursor.down;
       if(!cursor.down && !water){points.delete(-1);request()}
       if(water||cursor.down)add(-1,{...cursor},true);return;
     }
     cursor.x=Math.min(1,Math.max(0,cursor.x+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*.04));
     cursor.y=Math.min(1,Math.max(0,cursor.y+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*.04));
     if(cursor.down)add(-1,{...cursor},false);request();
   };
   const observer=new ResizeObserver(resize);observer.observe(c);resize();
   if(water)paths=[{x:.27,y:.62,t:performance.now()-720},{x:.72,y:.35,t:performance.now()-410}];
   return {
     paint:request,
     undo(){paths.pop();dirty=true;points.clear();cursor.down=false;request()},
     reset(){paths=[];dirty=true;points.clear();ringTime.clear();cursor.down=false;request()},
     destroy(){
       disposed=true;
       if(!water)canvasStates[type]=paths;
       cancelAnimationFrame(raf);observer.disconnect();
       c.onfocus=c.onblur=null;points.clear();ringTime.clear();
       if(layer){layer.width=0;layer.height=0}
     }
   };
 }
 function mount(){
   if(toy)api.stopFeedback();toy?.destroy();host.replaceChildren();
   const selected=library.item,kind=library.current,variant=library.variant;
   document.querySelector('#toy-heading span').textContent=selected[1];guide.textContent=selected[2];
   host.dataset.kind=kind;
   undo.hidden=kind!=='draw';
   const currentApi={...api,variant};
   if(kind==='pop')toy=bubbles(variant);
   else if(['spin','beads'].includes(kind))toy=window.createToy(kind,host,currentApi);
   else if(['strings','sand','gel'].includes(kind))toy=window.createFlow(kind,host,currentApi);
   else if(['switches','dial','zip'].includes(kind))toy=window.createMechanic(kind,host,currentApi);
   else if(kind==='lava')toy=window.createLava(host,currentApi);
   else toy=canvasToy(kind,variant);
   if(kind==='draw')guide.textContent=['Tegn med én eller flere fingre.','Tegn i den ene side, og se den anden spejle sig.','Bevæg fingeren, og tegn et symmetrisk mønster.'][variant];
   if(kind==='pop'&&variant)guide.textContent=variant===1?'Stryg over boblerne. De hopper selv op.':'Tryk på en boble, og send en bølge gennem pladen.';
 }
 const undo=document.createElement('button');undo.id='undo-line';undo.title='Fortryd sidste streg';undo.setAttribute('aria-label',undo.title);undo.innerHTML=api.icon('undo-2',19);undo.onclick=()=>toy?.undo?.();document.querySelector('.action-row').prepend(undo);
 document.querySelector('#reset').onclick=()=>{if(!active||!toy)return;api.stopFeedback();toy.reset();api.feedback('tap')};
 portrait.addEventListener('change',()=>{if(active&&library.current==='pop')mount()});
 return {overview:()=>library.overview(),enter(){active=true;mount()},leave(){active=false;api.stopFeedback();toy?.destroy();toy=null;host.replaceChildren()},paint(){toy?.paint?.()}};
};
})();
