(() => {
 'use strict';
 window.initIdeas=(api,plan)=>{
  const area=document.getElementById('ideas'), $=s=>area.querySelector(s), id=k=>$('#idea-'+k), key='pusterum.ideas.1';
  const engine=window.newIdeaEngine(),chat=window.newGlodChat();
  const labels={quick:'Straks',gemma:'Gemma 4',free:'Gratis AI',mini:'Qwen 0.6B',plus:'Qwen 1.7B'};
  let style='quick';
  const modes=['Byg videre','Tænk vildt','Giv modspil','Første skridt'];
  const prompts=[
   ['Hvad ville gøre din idé dobbelt så nyttig for én person?','Hvad ville du gerne selv kunne bruge allerede i morgen?','Hvem ville blive mest begejstret, og hvorfor?'],
   ['Hvordan ville idéen fungere under vandet?','Lån én egenskab fra et dyr. Hvad kan idéen nu?','Hvad sker der, hvis du vender idéen helt på hovedet?'],
   ['Hvad er den mest usikre antagelse i idéen?','Hvad ville få dig til at droppe idéen, og kan du teste det nu?','Hvad er den sværeste del at forklare til en ven?'],
   ['Hvad kan du afprøve på ti minutter med det, du allerede har?','Hvad er det første, du kan tegne på et stykke papir?','Hvem kunne du vise en lille prøve til i dag?']
  ];
  area.innerHTML=`
  <h1 class="page-title">Idérum</h1>
  <p class="intro">Byg videre på en idé sammen med Glød.</p>
  <div class="ix panel">
   <div class="ix-head">
    <div class="ix-bot" aria-hidden="true"><div><i></i><i></i></div></div>
    <div><h2>Glød</h2><button id="idea-model" aria-haspopup="dialog">Skift svarform</button></div>
    <button id="idea-list" class="ix-btn" aria-haspopup="dialog">Mine idéer</button>
   </div>
   <p id="idea-info"></p><div id="idea-log" aria-label="Idésamtale" role="region" tabindex="0"></div>
   <div id="idea-modes" role="group" aria-label="Sådan skal Glød svare"></div>
   <form id="idea-form">
    <textarea id="idea-text" maxlength="1200" aria-label="Din idé eller dit svar" spellcheck="false" autocomplete="off" rows="3" placeholder="Hvad nu hvis man kunne …"></textarea>
    <div class="ix-run"><button type="button" class="ix-btn" id="idea-card">Spørgekort</button><button type="submit" class="primary" id="idea-ask">Spar med Glød</button><button type="button" class="ix-btn" id="idea-stop" hidden>Stop</button></div>
   </form>
   <div id="idea-meter" hidden><progress max="100" aria-label="Download af AI"></progress></div>
   <p role="status" id="idea-state"></p>
   <div class="ix-links"><button id="idea-new">Ny idé</button><button id="idea-save">Gem her</button><button id="idea-to">Til Tanker</button></div>
   <p class="ix-fine">Gem samtalen her, hvis du vil fortsætte senere i denne browser. Glød kan tage fejl.</p>
   <details class="ix-export"><summary>Brug en anden AI</summary>
   <p>Saml din idé og de seneste beskeder i en tekst, du selv kan sætte ind i fx ChatGPT. Gennemgå teksten, før du deler den.</p>
   <textarea aria-label="Tekst til en anden AI" rows="5" id="idea-export" spellcheck="false"></textarea>
   <button id="idea-copy" class="ix-btn">Kopiér tekst</button>
   <span id="idea-copied" role="status"></span></details>
  </div>
  <dialog class="panel toy-dialog ix" id="idea-chooser" aria-labelledby="ix-title">
   <div class="dialogtitle"><h2 id="ix-title">Sådan svarer Glød</h2><button data-close aria-label="Luk modelvalg">×</button></div>
   <button id="idea-quick" class="ix-choice"><b>Straks · på enheden</b><span>Danske idéforslag ud fra emnet og dine svar. Virker uden konto eller net. Bygger på faste regler.</span></button>
   <details id="idea-online">
    <summary>Online AI · til fri samtale</summary>
    <p>Til voksne, der vil sparre med en større model på dansk. Kræver en <a target="_blank" rel="noopener noreferrer" href="https://openrouter.ai/settings/keys">egen nøgle hos OpenRouter</a>. Vi bruger kun gratis modeller. Der kan være kø eller daglige grænser.</p>
    <label>Gratis model<select id="idea-provider"><option value="gemma">Gemma 4 · 26B</option><option value="free">Automatisk · skiftende modeller</option></select></label>
    <label>OpenRouter-nøgle<input id="idea-key" type="password" maxlength="256" placeholder="Indsæt din nøgle" autocomplete="off" spellcheck="false" autocapitalize="off"></label>
    <p>Nøglen bruges kun i denne fane indtil afbrydelse eller genindlæsning. Beskeder, du sender i denne tilstand, deles med <a href="https://openrouter.ai/privacy" target="_blank" rel="noopener noreferrer">OpenRouter</a> og modeludbyderen. Tidligere lokale samtaler og andre værktøjer deles aldrig automatisk. Undgå private oplysninger.</p>
    <label class="ix-consent"><input type="checkbox" id="idea-agree"> Jeg er fyldt 18 år og vil sende mine nye beskeder til online AI.</label>
    <p role="status" id="idea-error"></p>
    <button class="primary" id="idea-connect">Brug online AI</button>
   </details>
   <details id="idea-local">
    <summary>Lokal AI · kræver download</summary>
    <p>Teksten behandles her på enheden. Første gang hentes motoren fra jsDelivr og Qwen3 fra Hugging Face. Brug gerne wi-fi. Dansk kan være usikkert, og et svar kan tage flere minutter.</p>
    <button class="ix-choice" data-model="mini"><b>Lille · 397 MB</b><span>Qwen3 0.6B · Mindst krævende</span><strong>Hent og start</strong></button>
    <button class="ix-choice" data-model="plus"><b>Stor · 1,11 GB</b><span>Qwen3 1.7B · Kræver rigelig hukommelse</span><strong>Hent og start</strong></button>
    <p>Browseren kan gemme filerne til næste gang.</p>
   </details>
   <button id="idea-remove" hidden>Fjern lokale modeller</button>
  </dialog>
  <dialog class="panel toy-dialog ix" id="idea-library" aria-labelledby="ix-saved">
   <div class="dialogtitle"><h2 id="ix-saved">Mine idéer</h2><button data-close aria-label="Luk ideer">×</button></div><div id="idea-entries"></div>
  </dialog>
  <dialog class="panel toy-dialog ix" id="idea-dialog" aria-labelledby="ix-warning">
   <div class="dialogtitle"><h2 id="ix-warning"></h2><button data-close aria-label="Luk dialog">×</button></div>
   <p id="idea-explain"></p><textarea id="idea-step" maxlength="200" aria-label="Redigér din tanke" rows="4" hidden></textarea>
   <div class="ix-run"><button class="ix-btn" data-close>Annuller</button><button class="primary" id="idea-confirm"></button></div>
  </dialog>`;
  const bot=$('.ix-bot'), input=id('text'),log=id('log'),state=id('state'),choose=id('chooser'),library=id('library'),dialog=id('dialog');
  let history=[],mode=0,controller=null,dirty=false,active='',cards=[0,0,0,0],versions=0;
  let saved=[];
  function read(){
   saved=[];
   try{const items=JSON.parse(localStorage.getItem(key));if(Array.isArray(items))saved=items.filter(x=>x&&typeof x.name==='string'&&typeof x.id==='string'&&typeof x.draft==='string'&&Array.isArray(x.history)&&x.history.every(m=>m&&['assistant','user','card'].includes(m.role)&&typeof m.text==='string'))}catch{}
  }
  read();
  function write(items){
   try{localStorage.setItem(key,JSON.stringify(items));saved=items;return true}
   catch{state.textContent='Ikke gemt. Der mangler plads eller adgang til lagring i browseren.';api.toast('Kun i denne fane.');return false}
  }
  function el(tag,txt='',cls=''){const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
  function modelLabel(){
   const online=chat.ready();
   id('model').textContent=labels[style]+' · Skift ›';
   id('model').setAttribute('aria-label','Svarform · '+labels[style]+'. Skift svarform');
   id('ask').textContent=online?'Send online':history.some(x=>x.role==='assistant')?'Send til Glød':'Spar med Glød';
   const info=id('info');
   info.textContent=online?'Online · Nye beskeder sendes til OpenRouter og modeludbyderen. ':style==='quick'?'Straks giver lokale, regelbaserede forslag. Vælg Skift for at bruge AI.':'Lokal AI · Samtalen bliver her på enheden.';
   if(online){const b=el('button','Afbryd');b.id='idea-disconnect';b.disabled=!!controller;b.onclick=quick;info.append(b)}
  }
  function row(m){
   const block=el('div','','ix-msg ix-'+m.role);
   const from=m.role==='user'?'Dig':m.role==='card'?'Spørgekort · uden AI':'Glød · '+(Object.hasOwn(labels,m.source)?labels[m.source]:'lokal AI');
   const label=el('b',from),message=el('p',m.text);block.append(label,message);log.append(block);return message;
  }
  const promptsAI=['Byg videre med to originale forslag og ét nysgerrigt opfølgende spørgsmål.','Beskriv tre vilde versioner af min idé. Kombinér den gerne med et overraskende område.','Udfordr min antagelse, og foreslå en enkel måde at teste den på.','Giv mig ét realistisk første skridt på højst ti minutter.'];
  function prepareCopy(){
    const d=$('.ix-export');if(!d.open){id('export').value='';return}
    id('copied').textContent='';
    const recent=history.slice(-7).map(m=>(m.role==='user'?'Mig':m.role==='card'?'Spørgekort':'Glød')+' · '+m.text);
    if(input.value.trim())recent.push('Mig · '+input.value.trim());
    id('export').value='Vær min kreative sparringspartner. Svar kort på dansk. '+promptsAI[mode]+'\n\n'+recent.join('\n\n');
  }
  $('.ix-export').ontoggle=prepareCopy;
  id('copy').onclick=async()=>{
    const field=id('export');
    try{await navigator.clipboard.writeText(field.value);id('copied').textContent='Kopieret.'}
    catch{field.focus();field.select();id('copied').textContent='Teksten er markeret. Vælg Kopiér.'}
  };
  function paintLog(){prepareCopy();
   log.replaceChildren();
   if(!history.length)log.append(el('p','Hvad går du og tænker på? Prøv fx “Jeg vil starte en cykelcafé uden at bruge penge.”','ix-empty'));
   history.forEach(row);log.scrollTop=log.scrollHeight;modelLabel();
  }
  function showMode(){prepareCopy();
   [...id('modes').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  }
  modes.forEach((name,i)=>{const b=el('button',name);b.onclick=()=>{mode=i;showMode()};id('modes').append(b)});
  showMode();paintLog();
  input.oninput=()=>{if(!controller)state.textContent='';dirty=true;prepareCopy()};
  const unsaved=()=>dirty&&(history.length||input.value.trim());
  function confirm(title,info,action,accept,step=null){
    $('#ix-warning').textContent=title;id('explain').textContent=info;id('confirm').textContent=action;
    id('step').hidden=step===null;id('step').value=step?.slice(0,200)||'';
    id('confirm').onclick=()=>{if(step!==null&&!id('step').value.trim()){id('step').focus();return}dialog.close();accept()};
    dialog.showModal();
  }
  function restore(d){
    const replace=()=>{
     library.close();chat.reset();history=d?d.history.map(x=>({...x})):[];input.value=d?.draft||'';active=d?.id||'';
     mode=Number.isInteger(d?.mode)&&modes[d.mode]?d.mode:0;dirty=false;state.textContent='';paintLog();showMode();input.focus();
    };
    if(unsaved())confirm('Forlad din idé?','Dine seneste ændringer er ikke gemt.','Fortsæt',replace);else replace();
  }
  id('new').onclick=()=>restore(null);
  id('save').onclick=()=>{
   const title=(history.find(x=>x.role==='user')?.text||input.value.trim()||history[0]?.text||'').trim();
   if(!title){input.focus();state.textContent='Skriv en idé først.';return}
   read();
   const entry={id:active||Date.now().toString(36),name:title.slice(0,80),mode,draft:input.value,history:history.map(x=>({...x}))};
   if(write([entry,...saved.filter(x=>x.id!==entry.id)])){dirty=false;active=entry.id;state.textContent='Gemt i Mine idéer i denne browser.'}
  };
  function catalog(){
   id('entries').replaceChildren();read();
   if(!saved.length)id('entries').append(el('p','Her finder du idéer, du selv har gemt. Vælg Gem her, når du vil vende tilbage til en samtale.'));
   for(const entry of saved){
    const box=el('div','','ix-entry'),open=el('button',entry.name),del=el('button','Slet');
    open.onclick=()=>restore(entry);
    del.setAttribute('aria-label','Slet '+entry.name);
    del.onclick=()=>confirm('Slet gemt idé?',entry.name,'Slet',()=>{
      read();if(write(saved.filter(x=>x.id!==entry.id))){
        if(active===entry.id){active='';dirty=true;state.textContent='Slettet fra Mine idéer. Samtalen er stadig åben.'}
        catalog()
      }
    });
    box.append(open,del);id('entries').append(box);
   }
  }
  id('list').onclick=()=>{catalog();library.showModal()};
  id('to').onclick=()=>{
   const last=input.value.trim()||history.at(-1)?.text||'';
   confirm('Gem i Tanker','Vælg et lille skridt fra din idé. Du kan redigere teksten her. Maks. 200 tegn.','Gem tanke',()=>plan.captureIdea(id('step').value),last);
  };
  area.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))d.close()}));
  id('card').onclick=()=>{
   const txt=input.value.trim();
   if(txt){history.push({role:'user',text:txt});input.value=''}
   history.push({role:'card',text:prompts[mode][cards[mode]++%3]});dirty=true;state.textContent='';paintLog();
  };
  function busy(active){
    for(const name of ['ask','card','model','list','new','save','to'])id(name).disabled=active;
    for(const b of id('modes').children)b.disabled=active;
    if(id('disconnect'))id('disconnect').disabled=active;
    id('stop').hidden=!active;id('ask').hidden=active;
    bot.classList.toggle('ix-thinking',active);if(!active){controller=null;id('meter').hidden=true;modelLabel()}
  }
  function quick(){
    if(controller)return;
    const wasOnline=chat.ready();
    style='quick';chat.disconnect();engine.release();choose.close();modelLabel();
    state.textContent=wasOnline?'Afbrydelse gennemført. Nøglen er fjernet.':'Straks er klar.';
  }
  id('quick').onclick=quick;
  choose.onclose=()=>{id('key').value='';id('agree').checked=false;id('error').textContent=''};
  id('connect').onclick=()=>{
    if(!id('agree').checked){id('error').textContent='Bekræft alder og datadeling først.';return}
    const k=id('provider').value;
    if(!chat.connect(id('key').value,k)){id('error').textContent='Kontrollér din OpenRouter-nøgle.';id('key').focus();return}
    style=k;engine.release();choose.close();modelLabel();
    state.textContent='Klar til en ny samtale online. Fortæl om idéen i din første besked.';
  };
  id('model').onclick=async()=>{
   id('online').open=chat.ready();id('local').open=!!engine.ready();
   choose.showModal();id('remove').hidden=!engine.ready();
   for(const b of choose.querySelectorAll('[data-model]')){
    const k=b.dataset.model,used=k===engine.ready(),stored=await engine.saved(k).catch(()=>false);
    b.querySelector('strong').textContent=used?'Brug aktiv model':stored?'Start fra enheden':'Hent og start';
    if(stored)id('remove').hidden=false;
   }
  };
  id('remove').onclick=()=>confirm('Fjern modeller?','Dine idéer bliver liggende. Filerne skal hentes igen ved næste brug.','Fjern',async()=>{
    choose.close();if(!chat.ready())style='quick';busy(true);
    try{await engine.clear();state.textContent='Lokale AI-filer fjernet.'}
    catch{state.textContent='Browseren kunne ikke fjerne filerne.'}finally{busy(false)}
  });
  async function begin(request,choice){
   if(controller)return;
   const version=++versions;
   controller=new AbortController();const signal=controller.signal;
   busy(true);
   try{
    if(!request){
     chat.disconnect();style='quick';modelLabel();
     state.textContent='Henter AI-motor …';id('meter').hidden=false;
     const meter=$('#idea-meter progress');meter.removeAttribute('value');
     let loading=0;
     await engine.load(choice,signal,n=>{
      if(n===loading||signal.aborted)return;loading=n;
      if(n>100){meter.removeAttribute('value');state.textContent='Åbner modellen på din enhed …'}
      else{meter.value=n;state.textContent='Henter model · '+n+' %'}
     });
     signal.throwIfAborted();style=choice;state.textContent='Lokal AI er klar. Send din besked, når du vil.';return;
    }
    const message=input.value.trim();if(!message)return;
    const turn={role:'user',text:message},draft={role:'assistant',text:'',source:style};
    const slice=history.slice(-9).map(m=>m.role==='card'?{role:'assistant',text:m.text}:m);
    log.querySelector('.ix-empty')?.remove();row(turn);const reply=row(draft);
    state.textContent=chat.ready()?'Venter på online AI …':'Glød tænker …';
    log.scrollTop=log.scrollHeight;input.readOnly=true;
    const show=txt=>{
      if(signal.aborted)return;
      if(txt&&!reply.textContent)state.textContent='Glød skriver …';
      const atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<60;reply.textContent=txt;
      if(atEnd)log.scrollTop=log.scrollHeight;
    };
    if(style==='quick')draft.text=window.ideaSpark([...history,turn],mode);
    else if(chat.ready())draft.text=await chat.answer(message,mode,signal,show);
    else draft.text=await engine.answer([...slice,turn],mode,signal,show);
    signal.throwIfAborted();
    if(!draft.text)throw Error('empty');
    history.push(turn,draft);dirty=true;input.value='';state.textContent='';paintLog();
    const last=log.lastElementChild;
    if(last.offsetHeight>log.clientHeight)log.scrollTop+=last.getBoundingClientRect().top-log.getBoundingClientRect().top;
   }catch(e){
    if(versions!==version)return;
    paintLog();
    state.textContent=signal.aborted?'Stoppet. Teksten er stadig i feltet.':!request?'Lokal AI kunne ikke starte. Tjek internet og ledig plads. Straks er stadig klar.':
      chat.ready()?e.message:e.message==='length'?'Prøv med en kortere besked.':'Glød kunne ikke svare. Prøv en kortere besked eller skift svarform.';
   }finally{if(versions===version){input.readOnly=false;busy(false)}}
  }
  choose.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{choose.close();begin(false,b.dataset.model)});
  id('stop').onclick=()=>{
    if(!controller)return;
    controller.abort();versions++;
    if(engine.ready()){engine.release();style='quick'}
    input.readOnly=false;busy(false);paintLog();state.textContent='Stoppet. Din tekst er bevaret.';
  };
  id('form').onsubmit=e=>{
   e.preventDefault();if(controller)return;
   if(!input.value.trim()){state.textContent='Skriv din idé eller dit spørgsmål først.';input.focus();return}
   begin(true,style);
  };
  input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();id('form').requestSubmit()}};
  return {enter(){modelLabel()},leave(){},async clear(){controller?.abort();versions++;chat.disconnect();try{await engine.clear()}catch{}}};
 };
})();
