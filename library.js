(() => {
 'use strict';
 // The catalog owns navigation and preferences. Toys receive immutable values at mount.
 const list=[
 ['pop','Bobler','Tryk eller stryg fingeren hen over boblerne.','Reaktion',['Bliv nede','Hop op','Bølge'],'Brug piletaster og mellemrum. Med Hop op vender boblerne selv tilbage. Bølge sender trykket videre til naboerne.'],
 ['switches','Kontakter','Tryk, eller stryg hen over flere kontakter.','Type',['Blandet','Vipper','Knapper'],'Brug Tab til at skifte kontrol og mellemrum til at trykke.'],
 ['spin','Spinner','Giv den et skub, eller tryk for at starte og stoppe.','Modstand',['Normal','Let','Tung'],'Brug venstre og højre piletast til at ændre farten. Mellemrum starter og stopper spinneren.'],
 ['strings','Strenge','Træk i en streng og slip, eller stryg hen over flere.','Spænding',['Blød','Mellem','Stram'],'Slå Lyd til for at høre tonerne. Brug piletasterne og mellemrum til at trække og slippe.'],
 ['gel','Gelé','Træk i geléen, ælt den med to fingre, og slip.','Fasthed',['Blød','Fast','Elastisk'],'Brug piletasterne, hold mellemrum nede, og flyt for at strække geléen.'],
 ['lava','Lava','Stryg hen over skorpen, og se gløden under den.','Afkøling',['Langsom','Hurtig','Bliv varm'],'Tryk og hold for at opvarme et større område. Brug piletasterne og mellemrum til at flytte varmen.'],
 ['dial','Drejehjul','Drej på hjulet, eller giv det et skub.','Klik pr. omgang',['24','12','48'],'Prøv forskellige trin og brug piletasterne til at dreje hjulet.'],
 ['beads','Perler','Tryk på perlerne, eller skub dem fra side til side.','Perler pr. række',['5 perler','3 perler','7 perler'],'Skub en hel række ved at trække i den yderste perle. Brug Tab og piletasterne til at flytte en perle.'],
 ['sand','Magnetstøv','Bevæg en eller flere fingre gennem støvet.','Bevægelse',['Tiltræk','Skub','Hvirvel'],'Brug piletasterne til at flytte magneten og mellemrum til at aktivere den.'],
 ['zip','Lynlås','Træk i skyderen for at åbne og lukke.','Tænder',['Mellem','Grove','Fine'],'Brug piletasterne til at flytte skyderen.'],
 ['water','Vand','Lad fingrene lave ringe i vandet.','Bølger',['Rolig','Regndråber','Dønninger'],'Brug piletasterne og mellemrum til at lave ringe. Prøv flere fingre på samme tid.'],
 ['draw','Tegn','Tegn med én eller flere fingre.','Spejling',['Frihånd','Spejl','Kalejdoskop'],'Piletaster flytter pennen. Mellemrum hæver og sænker den. Tegningen bliver kun i denne åbne fane.']
 ];
 const symbols={
 switches:'<rect x="5" y="6" width="50" height="40" rx="9" fill="#484346" stroke="#998779" stroke-width="2"/><rect x="10" y="10" width="17" height="31" rx="8" fill="#241918"/><rect x="32" y="10" width="17" height="31" rx="8" fill="#17161a"/><circle cx="18.5" cy="19" r="7" fill="#ff8923"/><circle cx="40.5" cy="32" r="7" fill="#c6b7a7"/><path d="M16 17l3-1" stroke="#fff4cc" stroke-width="3" stroke-linecap="round"/>',
 dial:'<circle cx="30" cy="26" r="23" fill="#231f1e" stroke="#ff8324" stroke-width="3" stroke-dasharray="2 4"/><circle cx="30" cy="26" r="18" fill="#615b5b" stroke="#edba91" stroke-width="2"/><circle cx="30" cy="27" r="15" fill="#302d30"/><path d="M35 21L41 15" stroke="#ffa344" stroke-width="4" stroke-linecap="round"/>',
 strings:'<g stroke-width="3.5" stroke-linecap="round" fill="none" stroke="#ff8b38"><path d="M8 9 L52 9 M8 43 L52 43"/><path stroke="#ffbe67" d="M8 19Q28 34 52 19"/><path d="M8 32 Q30 43 52 32"/></g><path d="M6 4v44M54 4v44" stroke="#a59484" stroke-width="4"/>',
 sand:Array.from({length:34},(_,i)=>'<circle cx="'+(30+(5+i*.62)*Math.cos(i*.58))+'" cy="'+(26+(4+i*.52)*Math.sin(i*.58))+'" r="'+(1.3+(i%4)*.43)+'" fill="'+['#ffbb69','#ff6b15','#ffd0a5'][i%3]+'"/>').join(''),
 gel:'<path d="M4 35Q3 22 17 20Q20 5 31 4Q45 3 48 24Q63 43 40 46Q3 51 4 35" fill="url(#gum)"/><path d="M23 18Q25 11 31 11M11 30L15 27" fill="none" stroke="#fff6c4" stroke-linecap="round" stroke-width="4"/>',
 lava:'<path d="M4 26L14 8L38 4L54 18L56 35L37 48L12 42Z" stroke="#90786b" stroke-width="2" fill="#453e40"/><path d="M13 10L25 20L19 28L35 35L37 47M54 18L41 17L31 26L25 20M19 28L6 31M35 35L49 39" stroke="#ff6015" stroke-width="4" fill="none"/><path d="M13 10L25 20L19 28L35 35L37 47M41 17L31 26L25 20" fill="none" stroke="#ffe494" stroke-width="1.5"/>',
 zip:'<g transform="rotate(19 30 26)"><path d="M11 4Q30 19 24 48M49 4Q29 19 36 48" stroke="#b6a597" fill="none" stroke-width="6" stroke-dasharray="3 2"/><rect x="18" y="15" width="24" height="15" rx="5" fill="#eb6519"/><rect x="25" y="21" width="10" height="20" rx="4" fill="#2c1f1b" stroke="#ffb05b" stroke-width="4"/></g>'
 };
 const star='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2 3.1 6.4 7 .9-5 5 .9 7-6-3.25L5.8 21.3l1.1-7-5-5 7-.9Z"/></svg>';
 const grid='<svg aria-hidden="true" viewBox="0 0 52 52" width="46" height="46" fill="none" stroke="currentColor" stroke-width="3.2">'+[8,29].flatMap(x=>[8,29].map(y=>'<rect x="'+x+'" y="'+y+'" width="15" height="15" rx="5"/>')).join('')+'</svg>';
 let counter=0;
 function icon(id,mini){
   if(!(id in symbols)){const token='tiny'+(++counter);return mini(id).replaceAll('g'+id,token)}
   const stamp='amber'+(++counter);
   return ('<svg viewBox="0 0 60 52" aria-hidden="true">'+(id==='gel'?'<defs><radialGradient id="gum" cx=".35" cy=".2" r=".83"><stop stop-color="#ffce72"/><stop offset=".6" stop-color="#ff7419"/><stop offset="1" stop-color="#b3390a"/></radialGradient></defs>':'')+symbols[id]+'</svg>').replaceAll('gum',stamp);
 }
 window.createLibrary=(api,mini,onchange)=>{
   const $=s=>document.querySelector(s),key='pusterum.leg.v2';
   const library=$('#library'),adjust=$('#adjust'),dock=$('#dock'),cat=$('#catalog'),compact=matchMedia('(max-width:600px), (max-height:650px) and (orientation:landscape)');
   let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
   const valid=id=>list.some(k=>k[0]===id);
   let current=valid(saved.current)?saved.current:'pop';
   const stars=Array.isArray(saved.stars)?[...new Set(saved.stars.filter(valid))].slice(0,4):[];
   const variants={};for(const [id] of list)variants[id]=[0,1,2].includes(saved.variants?.[id])?saved.variants[id]:0;
   let size=[0,1,2].includes(saved.size)?saved.size:0;
   const remember=()=>{try{localStorage.setItem(key,JSON.stringify({current,stars,variants,size}))}catch{api.toast('Valg gælder kun i denne fane.')}};
   function renderDock(){
     const currentFocus=dock.contains(document.activeElement)?document.activeElement.closest('button'):null;
     const count=compact.matches?4:5;
     const keys=Array.from(new Set(stars.concat(['pop','switches','spin','strings','gel']))).slice(0,count);
     if(!keys.includes(current))keys[count-1]=current;
     dock.innerHTML=keys.map(id=>{
       const item=list.find(k=>k[0]===id);
       return '<button data-toy="'+id+'" aria-pressed="'+(current===id)+'">'+icon(id,mini)+'<span>'+item[1]+'</span></button>';
     }).join('')+'<button id="all-toys" aria-label="Alle 12 fingerlege" aria-haspopup="dialog">'+grid+'<span>Alle 12</span></button>';
     if(currentFocus) (dock.querySelector('[data-toy="'+currentFocus.dataset.toy+'"]')||$('#all-toys')).focus({preventScroll:true});
   }
   function choose(id){
     if(!valid(id))return;
     const changed=current!==id;
     current=id;remember();renderDock();if(library.open)library.close();
     dock.querySelector('[data-toy="'+id+'"]').focus({preventScroll:true});
     if(changed){onchange();api.feedback('tap')}
   }
   function catalog(){
     cat.innerHTML=list.map(([id,name])=>'<div class="game-tile"><button data-pick="'+id+'" aria-pressed="'+(id===current)+'">'+icon(id,mini)+'<span>'+name+'</span></button><button class="star" data-star="'+id+'" aria-label="Favorit, '+name+'" aria-pressed="'+stars.includes(id)+'">'+star+'</button></div>').join('');
     $('#favnote').textContent=stars.length+' af 4 favoritter';
   }
   cat.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.dataset.pick){choose(b.dataset.pick);return}
     const id=b.dataset.star,idx=stars.indexOf(id);
     if(idx!==-1)stars.splice(idx,1);
     else if(stars.length>=4){$('#favnote').textContent='Fjern en stjerne for at vælge en ny favorit.';return}
     else stars.push(id);
     b.setAttribute('aria-pressed',String(stars.includes(id)));
     $('#favnote').textContent=stars.length+' af 4 favoritter';
     remember();renderDock();
   };
   dock.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.id==='all-toys'){catalog();library.showModal();library.scrollTop=0;return}
     choose(b.dataset.toy);
   };
   function setRow(name,id,choices,selected){
     return '<fieldset><legend>'+name+'</legend><div class="choices">'+choices.map((val,i)=>'<button data-config="'+id+'" data-value="'+i+'" aria-pressed="'+(selected===i)+'">'+val+'</button>').join('')+'</div></fieldset>';
   }
   $('#adapt').onclick=()=>{
     const [id,title,,name,options,help]=list.find(item=>item[0]===current);
     $('#adjusttitle').textContent='Tilpas '+title.toLowerCase();
     $('#variants').innerHTML=setRow(name,'variant',options,variants[id])+(id==='pop'?setRow('Størrelse','size',['Normal','Store','Ekstra store'],size):'');
     $('#keyboard-help').textContent=help;adjust.showModal();
   };
   $('#variants').onclick=e=>{
     const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;
     if(b.dataset.config==='size')size=Number(b.dataset.value);else variants[current]=Number(b.dataset.value);
     b.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
     remember();onchange();
   };
   for(const d of [library,adjust]){
     d.addEventListener('click',e=>{
       const r=d.getBoundingClientRect();
       if(e.target.closest('[data-close]')||(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)))d.close();
     });
   }
   library.addEventListener('close',()=>{if(!document.activeElement||document.activeElement===document.body)$('#all-toys').focus({preventScroll:true})});
   compact.addEventListener('change',renderDock);
   renderDock();
   return {overview(){return {name:list.find(row=>row[0]===current)[1],favorites:stars.map(id=>list.find(row=>row[0]===id)[1])}},get current(){return current},get item(){return list.find(x=>x[0]===current)},get variant(){return variants[current]},get size(){return size}};
 };
})();
