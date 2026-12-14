(() => {
 'use strict';
 window.initHome=(api,plan,daily,play)=>{
  const area=document.getElementById('home'),$=s=>area.querySelector('#hm-'+s),icon=api.icon;
  const shortcuts=[['play','hand','Fingerleg'],['notes','notebook-pen','Tanker'],['daily','list-checks','Hverdag'],['ideas','bot','Idérum']];
  area.innerHTML=`
    <div class="hm-top"><div><p id="hm-date"></p><h1 id="home-title">I dag</h1></div>
    <button id="hm-all" aria-haspopup="dialog">${icon('grid',19)} Alle værktøjer</button></div>
    <div class="hm-main">
     <div class="hm-content">
      <div id="hm-why"></div><h2 id="hm-next"></h2><p id="hm-tip"></p>
      <button class="primary" id="hm-action"></button>
     </div>
     <div id="hm-dial" role="timer"><div><span id="hm-num">05</span><small id="hm-units">min</small></div></div>
    </div>
    <form id="hm-save"><label for="hm-input">${icon('pencil',21)}<span>Husk en tanke</span></label>
     <input id="hm-input" type="text" placeholder="Skriv en tanke, før den smutter …" maxlength="200" autocomplete="off">
     <button type="submit" aria-label="Gem i Tanker">${icon('plus',22)}<span>Gem tanke</span></button>
    </form>
    <div class="hm-row">${shortcuts.map(([key,i,n])=>'<a href="#'+key+'"><i>'+icon(i,26)+'</i><div>'+n+'<small id="hm-'+key+'"></small></div>'+icon('chevron-right',18)+'</a>').join('')}</div>
    <div class="hm-other"><a href="#breath">${icon('wind',20)} Åndedræt</a><a href="#sounds">${icon('audio-lines',20)} Lyde</a><button id="hm-trip">${icon('alarm-clock',20)} Afgang</button></div>`;
  $('all').onclick=()=>document.getElementById('extras').showModal();
  $('trip').onclick=()=>daily.openTrip();
  $('save').onsubmit=e=>{
   e.preventDefault();const input=$('input');
   if(!input.value.trim()){api.toast('Skriv en tanke først.');input.focus();return}
   plan.captureIdea(input.value);input.value='';show();input.focus();
  };
  let timer=0,active=false;
  const text=(k,v)=>{if($(k).textContent!==v)$(k).textContent=v};
  const date=new Intl.DateTimeFormat('da-DK',{weekday:'long',day:'numeric',month:'long'});
  const time=new Intl.DateTimeFormat('da-DK',{hour:'2-digit',minute:'2-digit'});
  function show(){
    const t=plan.overview(),d=daily.overview(),p=play.overview(),now=Date.now();
    const until=d.when?Math.ceil((d.when-now)/60000):0;
    text('date',date.format(now));
    text('play',p.favorites.length?p.favorites.join(' · '):p.name+' og flere');
    text('daily',d.trip?time.format(d.when)+' · '+d.trip:d.step?d.routine:'Se dine rutiner');
    text('notes',t.open?t.open===1?'1 åben tanke':t.open+' åbne tanker':'Få overblik');
    text('ideas','Spar med Glød');
    let why='Fokus',next='Start med fem minutter',tip='Vælg én lille ting. Tag stilling til resten, når tiden er gået.',button='Start fokus',num='05',unit='min',sym='play',action='short';
    if(until>0&&until<=(t.running?5:15)){
      why='Afgang · kl. '+time.format(d.when);next=d.trip;
      tip=t.running&&!t.rest?'Din fokustid kører stadig. Du kan sætte den på pause under Fokus.':'Se, hvad du skal nå, før du går.';
      button='Se tidsplan';num=String(until);sym='alarm-clock';action='trip';
    }else if(t.remaining&&t.rest){
      why='Pause';next=t.running?'Tag et pusterum':'Pauseuret er stoppet';
      tip=t.running?'Du kan lade opgaven ligge lidt.':'Fortsæt, når det passer dig.';
      button='Se pauseur';num=t.remaining;unit='tilbage';sym='coffee';action='focus';
    }else if(t.remaining){
      why=t.running?'Fokus er i gang':'Fokus er sat på pause';next=t.task||(t.running?'Bliv i dit tempo':'Fortsæt, når du er klar');
      tip=t.step?'Næste skridt · '+t.step:'Du kan justere tiden i Fokus.';
      button='Åbn fokus';num=t.remaining;unit='tilbage';sym='timer';action='focus';
    }else if(t.finished){
      why='Fokustiden er slut';next='Tid til en pause?';tip='Lad opgaven ligge et øjeblik. Dit næste skridt venter i Fokus.';
      button='Start pause';sym='coffee';action='rest';
    }else if(t.task){
      next=t.task;why=t.single?'Din tanke':'Valgt til fokus';tip=t.step?'Næste skridt · '+t.step:'Giv opgaven fem minutter. Se så, om du har lyst til mere.';button='Start 5 min.';
    }else if(t.open){
      next='Vælg én tanke';why='Tanker';tip='Få et forslag, der passer til din tid og energi, og del opgaven op i små skridt.';
      button='Gå til Tanker';action='notes';sym='notebook-pen';num=String(t.open);unit=t.open===1?'tanke':'tanker';
    }
    text('why',why);text('next',next);text('tip',tip);text('num',num);text('units',unit);
    $('dial').classList.toggle('hm-small',num.length>3);
    const call=$('action');
    if(call.dataset.action!==action||call.textContent!==button){
     call.dataset.action=action;call.innerHTML=icon(sym,19)+button;
     call.onclick=()=>{if(action==='trip')daily.openTrip();else if(action==='short'||action==='rest'){action==='rest'?plan.startBreak():plan.startShort();api.go('focus')}else api.go(action)};
    }
  }
  function refresh(){if(active&&!document.hidden)show()}
  window.addEventListener('storage',refresh);
  document.addEventListener('visibilitychange',refresh);
  return {enter(){active=true;show();clearInterval(timer);timer=setInterval(refresh,1000)},leave(){active=false;clearInterval(timer)}};
 };
})();
