(() => {
 'use strict';
 const $=sel=>document.querySelector(sel);
 const names={play:'Fingerleg',focus:'Fokus',notes:'Tanker',daily:'Hverdag',sounds:'Lyde',breath:'Åndedræt'};
 PATHS.vibration='<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 8v8M1 10v4m19-6v8m3-6v4"/>';
 const icon=(name,size=22)=>'<svg class="ic" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(PATHS[name]||'')+'</svg>';
 document.querySelectorAll('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
 let toastTimer;
 function toast(str){clearTimeout(toastTimer);$('#toast').textContent=str;toastTimer=setTimeout(()=>$('#toast').textContent='',3600)}
 const key='pusterum.valg.1',motion=matchMedia('(prefers-reduced-motion: reduce)');
 const prefs={sound:false,buzz:false,plain:false,reduced:motion.matches,color:'spring',level:45,glow:100};
 try{
   const stored=JSON.parse(localStorage.getItem(key));
   if(stored)for(const k in prefs)if(typeof stored[k]===typeof prefs[k])prefs[k]=stored[k];
 }catch{}
 const vibrates=typeof navigator.vibrate==='function';
 if(!vibrates)prefs.buzz=false;
 function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{toast('Valgene gælder kun, til siden lukkes.')}}
 let ctx,latest=-Infinity;
 function prepareAudio(){
   if(!prefs.sound)return;
   try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}
   catch{prefs.sound=false;update();toast('Lydeffekter kunne ikke starte i denne browser.')}
 }
 function feedback(type='tap',index=0){
   const done=type==='done',tick=type==='tick',now=performance.now();
   if(now-latest<(tick?32:12)&&!done)return;
   latest=now;
   if(prefs.buzz&&vibrates)try{navigator.vibrate(done?[60,70,60]:tick?9:17)}catch{}
   if(!prefs.sound)return;prepareAudio();if(!ctx)return;
   const t=ctx.currentTime;
   function tone(hz,end,len,vol,delay=0){
     const o=ctx.createOscillator(),gain=ctx.createGain(),at=t+delay;
     o.type='sine';o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(end,at+len*.64);
     gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,vol*prefs.level/100),at+.004);gain.gain.exponentialRampToValueAtTime(.0001,at+len);
     o.connect(gain);gain.connect(ctx.destination);o.start(at);o.stop(at+len+.01);o.onended=()=>{o.disconnect();gain.disconnect()};
   }
   if(done){[392,494,587].forEach((n,j)=>tone(n,n,.8,.21,j*.16))}
   else if(type==='pop')tone(520+index*21,103+index*5,.135,.55);
   else if(type==='up')tone(250+index*14,680+index*20,.12,.34);
   else tone(tick?790:490,tick?330:290,.075,tick?.22:.32);
 }
 function pluck(i){
   if(prefs.buzz&&vibrates)try{navigator.vibrate(12)}catch{}
   if(!prefs.sound)return;
   prepareAudio();if(!ctx)return;
   const scale=[196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.26,784,880];
   const freq=scale[Math.max(0,Math.round(i))%scale.length],t=ctx.currentTime;
   [1,2,3.01].forEach((harmonic,j)=>{
     const gain=ctx.createGain(),o=ctx.createOscillator(),finish=t+[1.25,.68,.37][j];
     o.frequency.setValueAtTime(freq*harmonic*1.012,t);o.frequency.exponentialRampToValueAtTime(freq*harmonic,t+.045);
     o.connect(gain);gain.connect(ctx.destination);
     gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime([.16,.045,.02][j]*prefs.level/100,t+.009);
     gain.gain.exponentialRampToValueAtTime(.0001,finish);o.start(t);o.stop(finish+.03);o.onended=()=>{o.disconnect();gain.disconnect()};
   });
 }
 const api={prefs,icon,feedback,toast,pluck,reduced:()=>prefs.reduced,go:page=>{location.hash=page},
   timer:label=>{const el=$('#clock-mini');el.hidden=!label;el.textContent=label||''},
   playing:on=>{$('#sound-dot').hidden=!on}
 };
 let play;
 const switches=[['sound','Lydeffekter og timersignal'],['buzz','Vibration'],['plain','Enkel baggrund'],['reduced','Mindre bevægelse']];
 for(const [id,title] of switches){
   const label=document.createElement('label');
   label.textContent=title;
   const input=document.createElement('input');input.type='checkbox';input.setAttribute('role','switch');input.id='s-'+id;
   if(id==='buzz'&&!vibrates){input.disabled=true;$('#buzz-warning').hidden=false}
   input.onchange=()=>toggle(id);label.append(input);$('#switches').append(label);
 }
 function update(){
   document.documentElement.classList.toggle('reduce',prefs.reduced);
   document.documentElement.classList.toggle('plain',prefs.plain);
   for(const [id] of switches)$('#s-'+id).checked=prefs[id];
   for(const id of ['sound','buzz'])$('#'+id).setAttribute('aria-pressed',String(prefs[id]));
   $('#sound i').innerHTML=icon(prefs.sound?'volume-2':'volume-x');
   $('#glow').value=prefs.glow;document.documentElement.style.setProperty('--glow',prefs.glow/100);$('#level').value=prefs.level;
   document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(prefs.color===b.dataset.color)));
   play?.paint();
 }
 function toggle(id){
   if(id==='buzz'&&!vibrates){toast('Vibration er ikke tilgængelig i denne browser. Prøv på din telefon.');return}
   prefs[id]=!prefs[id];if(prefs[id]&&(id==='buzz'||id==='sound'))feedback('pop');
   save();update();
 }
 motion.addEventListener('change',e=>{prefs.reduced=e.matches;update()});
 $('#sound').onclick=()=>toggle('sound');
 $('#buzz').onclick=()=>toggle('buzz');
 if(!vibrates){$('#buzz').setAttribute('aria-disabled','true');$('#buzz').title='Vibration er ikke tilgængelig i denne browser'}
 $('#glow').oninput=e=>{prefs.glow=e.target.valueAsNumber;document.documentElement.style.setProperty('--glow',prefs.glow/100);save()};
 $('#level').oninput=e=>{prefs.level=e.target.valueAsNumber;save()};
 $('#level').onchange=()=>feedback('pop');
 document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{prefs.color=b.dataset.color;save();update()});
 update();
 document.addEventListener('pointerdown',prepareAudio,{capture:true,passive:true});
 document.addEventListener('keydown',prepareAudio,{capture:true});
 const dialog=$('#prefs');
 $('#settings').onclick=()=>{dialog.showModal()};
 $('#close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
 const confirm=on=>{$('#confirm').hidden=!on;$('#erase').hidden=on;if(on)$('#cancel').focus()};
 $('#erase').onclick=()=>confirm(true);$('#cancel').onclick=()=>confirm(false);dialog.onclose=()=>confirm(false);
 $('#erase-yes').onclick=()=>{
   try{for(const k of [key,'pusterum.plan.clock.v1','pusterum.plan.notes.v1','pusterum.daily.v1','pusterum.leg.v2'])localStorage.removeItem(k)}
   catch{dialog.close();toast('Browseren gav ikke adgang til gemte data.');return}
   location.reload();
 };
 if(!document.fullscreenEnabled)$('#full').hidden=true;
 $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Browseren tillader ikke fuld skærm her.')}};
 document.addEventListener('fullscreenchange',()=>{
   const el=$('#full'),active=!!document.fullscreenElement;
   el.innerHTML=icon(active?'minimize':'maximize');el.title=active?'Afslut fuld skærm':'Fuld skærm';el.setAttribute('aria-label',el.title);
 });
 function breath(){
   const flower=$('#petals'),start=$('#breathe'),phase=$('#phase'),time=$('#b-time'),count=$('#count');
   let elapsed=0,base=0,tempo=4,raf=0,playing=false;
   for(let j=0;j<10;j++)flower.insertAdjacentHTML('beforeend','<ellipse cx="0" cy="-56" rx="61" ry="90" fill="'+['#ff751a','#ed4e13','#ffb02d','#f06838','#ff792b'][j%5]+'" opacity=".48" transform="rotate('+j*36+')"/>');
   const label=(play,text)=>{start.innerHTML=icon(play?'play':'pause')+text};
   const status=text=>{if(phase.textContent!==text)phase.textContent=text};
   function reset(done=false){
     cancelAnimationFrame(raf);playing=false;elapsed=0;count.textContent='';status(done?'Godt gået':'Tag en pause');time.textContent=done?'1 minut er gået':'1 minut';
     label(true,done?'Start igen':'Start');flower.style.transform='scale(.82)';
   }
   function tick(){
     if(!playing)return;elapsed=performance.now()-base;
     if(elapsed>=60000){reset(true);feedback('done');return}
     const cycle=tempo===3?6:10,t=(elapsed/1000)%cycle,up=t<tempo,progress=up?t/tempo:1-(t-tempo)/(cycle-tempo);
     status(up?'Træk vejret ind':'Pust ud');
     time.textContent=Math.ceil(60-elapsed/1000)+' sek. tilbage';
     count.textContent=Math.ceil((up?tempo:cycle)-t);
     flower.style.transform='scale('+(prefs.reduced?.91:.64+.35*(.5-.5*Math.cos(Math.PI*progress)))+')';
     raf=requestAnimationFrame(tick);
   }
   function pause(){if(!playing)return;playing=false;cancelAnimationFrame(raf);label(true,'Fortsæt');status('Pause');count.textContent=''}
   start.onclick=()=>{if(playing)pause();else{base=performance.now()-elapsed;playing=true;label(false,'Pause');tick()}};
   $('#breath-reset').onclick=()=>reset();
   document.querySelectorAll('[data-tempo]').forEach(b=>b.onclick=()=>{
     tempo=Number(b.dataset.tempo);document.querySelectorAll('[data-tempo]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));reset();
   });
   return {leave:pause};
 }
 const daily=window.initDaily(api),plan=window.initPlan(api),sounds=window.initSounds(api),breathe=breath();
 play=window.initPlay(api);
 const pages={play,daily,notes:plan,focus:plan,sounds,breath:breathe};
 let current;
 function navigate(){
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   const page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'play';
   if(page!==current){
     pages[current]?.leave?.(current);
     for(const id of Object.keys(pages)){
       $('#'+id).hidden=id!==page;
       const link=$('nav a[href="#'+id+'"]');
       if(page===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
     }
     current=page;document.title='Pusterum · '+names[current];pages[current].enter?.(current);
   }
   window.scrollTo(0,0);
 }
 window.addEventListener('hashchange',navigate);navigate();
 document.querySelectorAll('nav a,.brand').forEach(el=>el.addEventListener('click',e=>{if(el.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}}));
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
   const service=navigator.serviceWorker,existing=!!service.controller;
   service.addEventListener('controllerchange',()=>{if(existing)toast('Opdatering klar. Genindlæs siden, når du er klar.')});
   service.register('./sw.js',{updateViaCache:'none'}).catch(()=>toast('Offlinekopien kunne ikke gemmes i denne browser.'));
 }
})();
