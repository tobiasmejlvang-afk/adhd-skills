(() => {
 'use strict';
 document.documentElement.dataset.build='5';
 const $=sel=>document.querySelector(sel);
 PATHS.home='<path d="m2 11 10-9 10 9m-17-2v12h5v-7h4v7h5V9"/>';
 PATHS.grid='<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>';
 const names={home:'I dag',ideas:'Idérum',screening:'Har jeg ADHD?',play:'Fingerleg',focus:'Fokus',notes:'Tanker',daily:'Hverdag',sounds:'Lyde',breath:'Åndedræt'};
 PATHS.bot='<rect x="3" y="6" width="18" height="14" rx="5"/><path d="M12 6V3H9M8.5 12v2m7-2v2M1 12v3m22-3v3"/>';
 PATHS.more='<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>';
 PATHS.reflect='<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.7 2.5q-1.7 1-1.7 2M12 17v.1"/>';
 PATHS.vibration='<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 8v8M1 10v4m19-6v8m3-6v4"/>';
 const icon=(name,size=22)=>'<svg class="ic" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(PATHS[name]||'')+'</svg>';
 document.querySelectorAll('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
 let toastTimer;
 function toast(str){clearTimeout(toastTimer);$('#toast').textContent=str;toastTimer=setTimeout(()=>$('#toast').textContent='',3600)}
 const key='pusterum.valg.1',motion=matchMedia('(prefers-reduced-motion: reduce)');
 const prefs={start:'home',sound:false,buzz:false,haptic:1,plain:false,reduced:motion.matches,color:'spring',level:45,glow:100};
 try{
   const stored=JSON.parse(localStorage.getItem(key));
   if(stored)for(const k in prefs)if(typeof stored[k]===typeof prefs[k])prefs[k]=stored[k];
 }catch{}
 if(!Object.hasOwn(names,prefs.start))prefs.start='home';
 if(!['spring','ocean','sand'].includes(prefs.color))prefs.color='spring';
 if(![0,1,2].includes(prefs.haptic))prefs.haptic=1;
 for(const [k,min] of [['glow',22],['level',1]])prefs[k]=Math.min(100,Math.max(min,prefs[k]));
 $('#start-pref').value=prefs.start;
 $('#start-pref').onchange=e=>{prefs.start=e.target.value;save()};
 const vibrates=typeof navigator.vibrate==='function';
 if(!vibrates)prefs.buzz=false;
 function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{toast('Valgene gælder kun, til siden lukkes.')}}
 const {feedback,pluck,prepareAudio,refreshFeedback,stopFeedback}=window.createTouchFX(prefs,toast,update);
 const api={prefs,icon,feedback,toast,pluck,stopFeedback,reduced:()=>prefs.reduced,go:page=>{location.hash=page},
   timer:label=>{const el=$('#clock-mini');el.hidden=!label;el.textContent=label||''},
   playing:on=>{$('#sound-dot').hidden=!on;$('#more').classList.toggle('has-audio',on)}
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
   refreshFeedback();
   document.documentElement.classList.toggle('reduce',prefs.reduced);
   document.documentElement.classList.toggle('plain',prefs.plain);
   for(const [id] of switches)$('#s-'+id).checked=prefs[id];
   for(const id of ['sound','buzz'])$('#'+id).setAttribute('aria-pressed',String(prefs[id]));
   $('#sound i').innerHTML=icon(prefs.sound?'volume-2':'volume-x');
   $('#glow').value=prefs.glow;document.documentElement.style.setProperty('--glow',prefs.glow/100);$('#level').value=prefs.level;
   document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(prefs.color===b.dataset.color)));
   $('#haptic').hidden=!vibrates;
   document.querySelectorAll('[data-pulse]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pulse===prefs.haptic)));
   for(const input of [$('#glow'),$('#level')])input.style.setProperty('--value',(input.valueAsNumber-Number(input.min))*100/(Number(input.max)-Number(input.min))+'%');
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
 document.querySelectorAll('[data-pulse]').forEach(b=>b.onclick=()=>{
   prefs.haptic=+b.dataset.pulse;save();update();if(prefs.buzz)feedback('button',1,.8);
 });
 for(const input of [$('#glow'),$('#level')])input.addEventListener('input',()=>input.style.setProperty('--value',(input.valueAsNumber-Number(input.min))*100/(Number(input.max)-Number(input.min))+'%'));
 $('#glow').oninput=e=>{prefs.glow=e.target.valueAsNumber;document.documentElement.style.setProperty('--glow',prefs.glow/100);save()};
 $('#level').oninput=e=>{prefs.level=e.target.valueAsNumber;refreshFeedback();save()};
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
 $('#erase-yes').onclick=async()=>{
   await ideas.clear();
   try{for(const k of [key,'pusterum.plan.clock.v1','pusterum.plan.notes.v1','pusterum.daily.v1','pusterum.leg.v2','pusterum.ideas.1'])localStorage.removeItem(k)}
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
   document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
   return {leave:pause};
 }
 const daily=window.initDaily(api),plan=window.initPlan(api),sounds=window.initSounds(api),breathe=breath();
 play=window.initPlay(api);
 const ideas=window.initIdeas(api,plan),screening=window.initScreening(api);
 const extras=$('#extras'),more=$('#more');
 more.onclick=e=>{e.preventDefault();extras.showModal()};
 more.onkeydown=e=>{if(e.key===' '){e.preventDefault();extras.showModal()}};
 extras.onclick=e=>{if(e.target.closest('button,a')||e.target===extras)extras.close()};
 const home=window.initHome(api,plan,daily,play,ideas);
 const pages={home,ideas,screening,play,daily,notes:plan,focus:plan,sounds,breath:breathe};
 let current;
 function navigate(){
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   const page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):prefs.start;
   if(page!==current){
     pages[current]?.leave?.(current);
     for(const id of Object.keys(pages)){
       $('#'+id).hidden=id!==page;
       document.querySelectorAll('nav a[href="#'+id+'"],#extras a[href="#'+id+'"]').forEach(link=>{
         if(page===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
       });
     }
     if(!$('nav a[href="#'+page+'"]'))more.setAttribute('aria-current','page');else more.removeAttribute('aria-current');
     const moving=!!current;current=page;document.title='Pusterum · '+names[current];pages[current].enter?.(current);
     if(moving){const title=$('#'+page+' h1');if(title){title.tabIndex=-1;title.focus({preventScroll:true})}}
   }
   window.scrollTo(0,0);
 }
 window.addEventListener('hashchange',navigate);navigate();
 document.querySelectorAll('nav a,.brand,#extras a').forEach(el=>el.addEventListener('click',e=>{if(el.hash===location.hash&&el!==more){e.preventDefault();window.scrollTo(0,0)}}));
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
   const service=navigator.serviceWorker,existing=!!service.controller;
   service.addEventListener('controllerchange',()=>{if(existing)toast('Opdatering klar. Genindlæs siden, når du er klar.')});
   service.register('./sw.js',{updateViaCache:'none'}).catch(()=>toast('Offlinekopien kunne ikke gemmes i denne browser.'));
 }
})();
