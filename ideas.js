(() => {
 'use strict';
 window.initIdeas=(api,plan)=>{
  const area=document.getElementById('ideas'), $=s=>area.querySelector(s), id=k=>$('#idea-'+k), key='pusterum.ideas.1';
  const engine=window.newIdeaEngine();
  const modes=['Byg videre','Tænk vildt','Giv modspil','Første skridt'];
  const prompts=[
   ['Hvad ville gøre din idé dobbelt så nyttig for én person?','Hvad ville du gerne selv kunne bruge allerede i morgen?','Hvem ville blive mest begejstret, og hvorfor?'],
   ['Hvordan ville idéen fungere under vandet?','Lån én egenskab fra et dyr. Hvad kan idéen nu?','Hvad sker der, hvis du vender idéen helt på hovedet?'],
   ['Hvad er den mest usikre antagelse i idéen?','Hvad ville få dig til at droppe idéen, og kan du teste det nu?','Hvad er den sværeste del at forklare til en ven?'],
   ['Hvad kan du afprøve på ti minutter med det, du allerede har?','Hvad er det første, du kan tegne på et stykke papir?','Hvem kunne du vise en lille prøve til i dag?']
  ];
  area.innerHTML=`
  <h1 class="page-title">Idérum</h1>
  <p class="intro">Få en skæv tanke ud af hovedet, og se, hvor den kan føre hen.</p>
  <div class="ix panel">
   <div class="ix-head">
    <div class="ix-bot" aria-hidden="true"><div><i></i><i></i></div></div>
    <div><h2>Glød</h2><button id="idea-model" aria-haspopup="dialog">Vælg lokal AI</button></div>
    <button id="idea-list" class="ix-btn" aria-haspopup="dialog">Mine idéer</button>
   </div>
   <div id="idea-log" aria-label="Idésamtale" role="region" tabindex="0"></div>
   <div id="idea-modes" role="group" aria-label="Sådan skal Glød svare"></div>
   <form id="idea-form">
    <textarea id="idea-text" maxlength="1200" aria-label="Din idé eller dit svar" spellcheck="false" autocomplete="off" rows="3" placeholder="Hvad nu hvis man kunne …"></textarea>
    <div class="ix-run"><button type="button" class="ix-btn" id="idea-card">Træk et spørgsmål</button><button type="submit" class="primary" id="idea-ask">Spar med Glød</button><button type="button" class="ix-btn" id="idea-stop" hidden>Stop</button></div>
   </form>
   <div id="idea-meter" hidden><progress max="100" aria-label="Download af AI"></progress></div>
   <p role="status" id="idea-state"></p>
   <div class="ix-links"><button id="idea-new">Ny idé</button><button id="idea-save">Gem her</button><button id="idea-to">Til Tanker</button></div>
   <p class="ix-fine">Kun gemte idéer bliver i browseren, når du lukker siden. Undgå følsomme oplysninger. Glød kan tage fejl.</p>
   <details class="ix-export"><summary>Brug en anden AI</summary>
   <p>Saml din idé og de seneste beskeder i en tekst, du selv kan sætte ind i fx ChatGPT. Gennemgå teksten, før du deler den.</p>
   <textarea aria-label="Tekst til en anden AI" rows="5" id="idea-export" spellcheck="false"></textarea>
   <button id="idea-copy" class="ix-btn">Kopiér tekst</button>
   <span id="idea-copied" role="status"></span></details>
  </div>
  <dialog class="panel toy-dialog ix" id="idea-chooser" aria-labelledby="ix-title">
   <div class="dialogtitle"><h2 id="ix-title">Vælg lokal AI</h2><button data-close aria-label="Luk modelvalg">×</button></div>
   <p>Teksten behandles på din enhed. Første gang hentes AI-motoren fra jsDelivr og Qwen3 fra Hugging Face. Brug gerne wi-fi.</p>
   <button class="ix-choice" data-model="mini"><b>Lille · 397 MB</b><span>Qwen3 0.6B · Hurtigere, men kan have svært ved dansk.</span><strong>Hent og start</strong></button>
   <button class="ix-choice" data-model="plus"><b>Stor · 1,11 GB</b><span>Qwen3 1.7B · Anbefalet til dansk på computer. Kræver mere hukommelse.</span><strong>Hent og start</strong></button>
   <p>Browseren kan gemme filerne til næste gang. Det kan tage flere minutter at få svar. Samtalen bruger de seneste beskeder.</p>
   <button class="ix-btn" data-close>Fortsæt uden AI</button>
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
  let history=[],mode=0,controller=null,pending=false,dirty=false,active='',cards=[0,0,0,0],versions=0;
  let saved=[];
  function read(){
   try{const items=JSON.parse(localStorage.getItem(key));if(Array.isArray(items))saved=items.filter(x=>x&&typeof x.name==='string'&&typeof x.id==='string'&&typeof x.draft==='string'&&Array.isArray(x.history)&&x.history.every(m=>m&&['assistant','user','card'].includes(m.role)&&typeof m.text==='string'))}catch{}
  }
  read();
  function write(items){
   try{localStorage.setItem(key,JSON.stringify(items));saved=items;return true}
   catch{state.textContent='Ikke gemt. Der mangler plads eller adgang til lagring i browseren.';api.toast('Kun i denne fane.');return false}
  }
  function el(tag,txt='',cls=''){const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
  function modelLabel(){
   const which=engine.ready();
   id('model').textContent=which?'Lokal AI · '+(which==='mini'?'0.6B':'1.7B')+' ›':'Vælg lokal AI ›';
   id('ask').textContent=history.some(x=>x.role==='assistant')?'Send til Glød':'Spar med Glød';
  }
  function row(m){
   const block=el('div','','ix-msg ix-'+m.role);
   const from=m.role==='user'?'Dig':m.role==='card'?'Spørgekort · uden AI':'Glød · lokal AI';
   const label=el('b',from),message=el('p',m.text);block.append(label,message);log.append(block);return message;
  }
  const promptsAI=['Byg videre med to originale forslag og ét nysgerrigt opfølgende spørgsmål.','Beskriv tre vilde versioner af min idé. Kombinér den gerne med et overraskende område.','Udfordr min antagelse, og foreslå en enkel måde at teste den på.','Giv mig ét realistisk første skridt på højst ti minutter.'];
  function prepareCopy(){
    const d=$('.ix-export');if(!d.open)return;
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
   if(!history.length)log.append(el('p','Skriv en idé. Vælg, om du vil bygge videre eller have modspil. Du kan også trække et spørgsmål uden AI.','ix-empty'));
   history.forEach(row);log.scrollTop=log.scrollHeight;modelLabel();
  }
  function showMode(){prepareCopy();
   [...id('modes').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  }
  modes.forEach((name,i)=>{const b=el('button',name);b.onclick=()=>{mode=i;showMode()};id('modes').append(b)});
  showMode();paintLog();
  input.oninput=()=>{dirty=true;prepareCopy()};
  const unsaved=()=>dirty&&(history.length||input.value.trim());
  function confirm(title,info,action,accept,step=null){
    $('#ix-warning').textContent=title;id('explain').textContent=info;id('confirm').textContent=action;
    id('step').hidden=step===null;id('step').value=step?.slice(0,200)||'';
    id('confirm').onclick=()=>{if(step!==null&&!id('step').value.trim()){id('step').focus();return}dialog.close();accept()};
    dialog.showModal();
  }
  function restore(d){
    const replace=()=>{
     library.close();history=d?d.history.map(x=>({...x})):[];input.value=d?.draft||'';active=d?.id||'';
     mode=modes[d?.mode]?d.mode:0;dirty=false;state.textContent='';paintLog();showMode();input.focus();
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
      if(write(saved.filter(x=>x.id!==entry.id))){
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
    id('stop').hidden=!active;id('ask').hidden=active;
    bot.classList.toggle('ix-thinking',active);if(!active){controller=null;id('meter').hidden=true;modelLabel()}
  }
  async function pick(start){
   pending=start;choose.showModal();
   id('remove').hidden=!engine.ready();
   for(const b of choose.querySelectorAll('[data-model]')){
    const k=b.dataset.model,used=k===engine.ready(),stored=await engine.saved(k).catch(()=>false);
    b.querySelector('strong').textContent=used?'Brug aktiv model':stored?'Start fra enheden':'Hent og start';
    if(stored)id('remove').hidden=false;
   }
  }
  id('model').onclick=()=>pick(false);
  id('remove').onclick=()=>confirm('Fjern modeller?','Dine idéer bliver liggende. Filerne skal hentes igen ved næste brug.','Fjern',async()=>{
    choose.close();await engine.clear().then(()=>state.textContent='Lokale AI-filer fjernet.').catch(()=>state.textContent='Browseren kunne ikke fjerne filerne.');modelLabel()
  });
  const errors=e=>e.message==='length'?'Prøv med en kortere besked.':'Glød kunne ikke svare. Prøv en kortere besked eller den lille model.';
  async function begin(request,choice){
   if(controller)return;
   const version=++versions;
   controller=new AbortController();const signal=controller.signal;
   busy(true);let step='setup',loading=0;
   try{
    if(engine.ready()!==choice){
     state.textContent='Henter AI-motor …';id('meter').hidden=false;const meter=$('#idea-meter progress');meter.removeAttribute('value');
     await engine.load(choice,signal,n=>{
      if(n===loading||signal.aborted)return;loading=n;
      if(n>100){meter.removeAttribute('value');state.textContent='Åbner modellen på din enhed …'}
      else{meter.value=n;state.textContent='Henter model · '+n+' %'}
     });
     id('meter').hidden=true;modelLabel();
    }
    signal.throwIfAborted();state.textContent='Glød er klar på din enhed.';
    if(!request)return;
    const message=input.value.trim();if(!message)return;
    step='answer';const turn={role:'user',text:message},draft={role:'assistant',text:''};
    const slice=history.slice(-9).map(m=>m.role==='card'?{role:'assistant',text:m.text}:m);
    log.querySelector('.ix-empty')?.remove();row(turn);const reply=row(draft);
    state.textContent='Glød tænker … Det kan tage et par minutter.';log.scrollTop=log.scrollHeight;input.readOnly=true;
    draft.text=await engine.answer([...slice,turn],mode,signal,txt=>{
      if(signal.aborted)return;
      if(txt&&!reply.textContent)state.textContent='Glød skriver …';
      const atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<60;reply.textContent=txt;
      if(atEnd)log.scrollTop=log.scrollHeight;
    });
    signal.throwIfAborted();history.push(turn,draft);dirty=true;input.value='';state.textContent='';paintLog();
   }catch(e){
    if(versions!==version)return;
    paintLog();
    state.textContent=signal.aborted?'Stoppet. Teksten er stadig i feltet.':step==='answer'?errors(e):
      'AI kunne ikke starte. Tjek internet og ledig plads, eller prøv den lille model i en opdateret browser. Spørgekortene virker uden AI.';
   }finally{if(versions===version){input.readOnly=false;busy(false)}}
  }
  choose.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{choose.close();begin(pending,b.dataset.model)});
  id('stop').onclick=()=>{controller?.abort();state.textContent='Stopper …'};
  id('form').onsubmit=e=>{
   e.preventDefault();if(controller)return;
   if(!input.value.trim()){state.textContent='Skriv din idé eller dit spørgsmål først.';input.focus();return}
   if(!engine.ready()){pick(true);return}begin(true,engine.ready());
  };
  input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();id('form').requestSubmit()}};
  return {enter(){modelLabel()},leave(){},async clear(){controller?.abort();versions++;try{await engine.clear()}catch{}}};
 };
})();
