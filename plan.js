// Pusterum · One local list, one optional focus task and a wall-clock timer.
(() => {
  'use strict';
  // Suggestions use local Danish word patterns. Times are rough estimates
  // for the next action, not promises about finishing the entire task.
  const normal = text => text.normalize('NFKC').toLocaleLowerCase('da-DK').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const recipes = [
    [/vasketøj|vaske? tøj|vaskemaskin/, [[1,'Stil vasketøjskurven frem'],[2,'Sortér tøj til én vask'],[3,'Læg tøjet i maskinen og tilsæt vaskemiddel'],[1,'Vælg program og start vasken'],[1,'Sæt en påmindelse om at tage tøjet ud']]],
    [/opvask|vaske? op/, [[1,'Saml glas og tallerkener ved vasken'],[2,'Skrab madrester af'],[3,'Vask fem ting eller sæt dem i maskinen'],[2,'Ryd området ved vasken']]],
    [/rengør|gør[e]? rent|støvsug|ryd(de)? op|oprydning|rengøring/, [[1,'Vælg én lille flade at starte med'],[2,'Saml synligt affald i en pose'],[3,'Læg fem ting på plads'],[3,'Tør den ryddede flade af'],[1,'Sæt det brugte på plads']]],
    [/køb(e)? ind|indkøb|handle ind|supermarked/, [[1,'Tjek hvad du allerede har'],[2,'Skriv de tre vigtigste indkøb ned'],[2,'Gruppér varerne efter afdeling'],[1,'Find indkøbsnet og betaling frem']]],
    [/madpak|frokost|aftensmad|lav[e]? mad|opskrift|madplan/, [[1,'Vælg én ret ud fra det du har'],[2,'Find ingredienserne frem'],[1,'Læs første trin i opskriften'],[4,'Gør den første ingrediens klar'],[2,'Ryd emballagen væk']]],
    [/pak(ke)? |taske|kuffert|rejse/, [[1,'Find tasken frem'],[2,'Skriv tre ting, du skal have med'],[3,'Læg de tre ting i tasken'],[1,'Tjek nøgler, mobil og betaling'],[1,'Stil tasken ved døren']]],
    [/regning|betal(e)? |budget|kvittering|bilag/, [[1,'Find den relevante regning eller det første bilag'],[2,'Tjek beløb, dato og afsender'],[2,'Notér hvad der mangler'],[1,'Sæt en påmindelse inden fristen']]],
    [/ring(e)? (til|op)|telefon|bestil(le)? tid|book(e)? tid/, [[1,'Find kontaktoplysningerne'],[2,'Skriv hvad du vil spørge om'],[1,'Find to mulige tidspunkter i kalenderen'],[5,'Ring og spørg om det vigtigste'],[1,'Notér svaret eller aftalen']]],
    [/mail|besked|skriv(e)? til|svar(e)? (på|til)| sms/, [[1,'Åbn en kladde og vælg modtageren'],[2,'Skriv din vigtigste pointe i én sætning'],[3,'Tilføj de nødvendige detaljer'],[2,'Læs beskeden igennem og tjek modtageren'],[1,'Send, når du er klar']]],
    [/læs(e)? |lektier|eksamen|studie|kursus|kapitel/, [[1,'Find den side eller opgave, du vil starte med'],[2,'Læs overskrifterne'],[4,'Læs ét afsnit'],[2,'Skriv tre stikord uden at kigge'],[1,'Markér hvor du fortsætter næste gang']]],
    [/ansøgning|job(søg|beteg)| cv /, [[1,'Åbn jobopslaget og dit CV'],[2,'Find to krav fra opslaget'],[4,'Notér et eksempel på relevant erfaring'],[4,'Skriv en kort indledning'],[2,'Tjek kontaktoplysninger og frist']]],
    [/skriv|rapport|aflevering|projekt|opgave|præsentation/, [[1,'Åbn et dokument og giv det en titel'],[2,'Skriv tre stikord om emnet'],[3,'Lav en foreløbig disposition'],[5,'Skriv et kort afsnit uden at rette det'],[2,'Læs afsnittet igennem og vælg næste punkt']]],
    [/møde|aftale|kalender/, [[1,'Find dato, tidspunkt og sted'],[2,'Skriv ét spørgsmål til mødet'],[3,'Saml de papirer eller links, du skal bruge'],[2,'Tjek transport og afgangstid']]],
    [/motion|gåtur|gå en tur|træn|løbetur|løb en tur/, [[1,'Find tøj og sko frem'],[1,'Vælg en kort rute eller en enkel øvelse'],[2,'Tag tøjet på og gør vand klar'],[3,'Prøv de første par minutter i dit eget tempo']]],
    [/havearbejde|græsplæne|lug(e)? |vand(e)? (blomster|planter)/, [[1,'Vælg ét område eller én plante'],[1,'Find det første redskab frem'],[4,'Gør en lille del af området færdig'],[1,'Læg redskabet tilbage']]],
    [/repar|cykel|ordne|fikse/, [[1,'Find det, der skal ordnes'],[2,'Se efter hvad der mangler eller er i stykker'],[2,'Notér hvad du skal bruge eller spørge om'],[2,'Vælg hvad du selv kan gøre, og hvad du vil have hjælp til']]]
  ];
  function recipeFor(text) {
    const words = ' '+normal(text)+' ';
    const match = recipes.find(([re])=>re.test(words));
    if (match) return match[1];
    const topic = text.length>50 ? text.slice(0,47)+'…' : text;
    return [[1,'Beskriv hvornår “'+topic+'” er godt nok'],[2,'Find den første ting, du skal bruge'],[2,'Vælg én lille del af “'+topic+'”'],[3,'Prøv den del i tre minutter'],[1,'Notér det næste lille skridt']];
  }
  function propose(task, minutes, energy) {
    const seen = new Set([task.text,...task.steps.map(step=>step.text)].map(normal));
    const output = [];
    let budget = minutes;
    const limit = energy==='low' ? 2 : energy==='high' ? 5 : 4;
    for (const [cost,text] of recipeFor(task.text)) {
      if (seen.has(normal(text))) continue;
      if (output.length===limit || budget===0) break;
      // Avoid jumping ahead to e.g. sending a message before writing it.
      if (cost > budget || (energy==='low' && cost>2)) {
        if (!output.length) output.push({text:'Brug ét minut på at starte her · '+text, cost:1});
        break;
      }
      seen.add(normal(text));
      output.push({text,cost});
      budget-=cost;
    }
    return output.filter(s=>!task.steps.some(t=>normal(t.text)===normal(s.text)));
  }
  function rankTasks(items, priority, minutes, energy) {
    return items.filter(t=>!t.done).map(t=>{
      const step = t.steps.find(s=>!s.done);
      const progressed = t.started || t.steps.some(s=>s.done);
      const explicit = (step?.text || t.text).match(/\b(\d{1,3})\s*min(?:ut(?:ter)?)?\b/i);
      const first = recipeFor(t.text)[0];
      const cost = Number(explicit?.[1]) || step?.cost || (step ? 3 : t.steps.length ? 1 : first[0]);
      const fits = cost<=minutes;
      const weight = (priority===t.id ? 100 : 0) + (fits?30:0) + (progressed?12:0)
        + (step?3:0) + (energy==='low' ? Math.max(0,12-cost*4) : Math.min(cost,minutes,10)/2);
      const reason = [
        priority===t.id ? 'Du har valgt den som vigtigst i dag.' : '',
        progressed ? 'Du er allerede i gang.' : '',
        fits ? 'Det næste skridt kan måske klares på '+cost+' min.' : 'Brug de '+minutes+' min. på at komme i gang. Hele skridtet kan tage længere.',
        energy==='low' ? 'Stop efter første skridt, hvis du vil.' : ''
      ].filter(Boolean).join(' ');
      return {task:t,weight,reason,next:step?.text || (t.steps.length?'Tjek om opgaven er færdig':first[1])};
    }).sort((a,b)=>b.weight-a.weight);
  }
  window.initPlan = function initPlan(api) {
    const focus = document.getElementById('focus');
    const notes = document.getElementById('notes');
    const icon = (name, px = 20) => api.icon(name, px);
    const esc = text => String(text).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
    const makeId = () => window.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
    const keys = { notes: 'pusterum.plan.notes.v1', clock: 'pusterum.plan.clock.v1' };
    const presets = [2, 5, 10, 25];
    const validMins = v => Number.isInteger(v) && v >= 1 && v <= 180;
    const freshClock = (mins = 10) => ({mins, kind:'focus', phase:'ready', left:mins * 60000, end:0});
    const cleanClock = c => {
      if (!validMins(c?.mins) || !['focus','break'].includes(c.kind) ||
          !['ready','running','paused','done'].includes(c.phase) ||
          !Number.isFinite(c.left) || c.left < 0 || !Number.isFinite(c.end)) return freshClock();
      const duration = (c.kind==='break'?5:c.mins)*60000;
      if (c.phase==='ready' || c.left>duration || (c.phase==='running' && (c.end<=0 || c.end>Date.now()+duration+60000))) return freshClock(c.mins);
      if (c.phase==='done' || (c.phase==='paused' && !c.left)) return {...c,phase:'done',left:0,end:0};
      return c;
    };
    function cleanList(list, steps = false) {
      if (!Array.isArray(list)) return [];
      return list.filter(item => typeof item?.id === 'string' && /^[a-z0-9-]{1,60}$/i.test(item.id) &&
          typeof item.text === 'string' && item.text.trim())
        .map(item => ({id:item.id, text:item.text.slice(0,200), done:!!item.done,
          ...(steps ? (validMins(item.cost)?{cost:item.cost}:{}) : {started:item.started===true,steps:cleanList(item.steps, true)})}));
    }
    let volatile = false;
    function fallback() {
      if (volatile) return;
      volatile = true;
      const notice = notes.querySelector('.pl-local');
      if (notice) notice.textContent = 'Dine ændringer gemmes kun, mens denne side er åben.';
      if (focus.querySelector('#pl-clock')) api.toast('Lokal lagring er slået fra. Ændringer forsvinder, når siden lukkes.');
    }
    function read(name) {
      try { return JSON.parse(localStorage.getItem(keys[name])); }
      catch { fallback(); return null; }
    }
    function write(name, value) {
      try { localStorage.setItem(keys[name], JSON.stringify(value)); }
      catch { fallback(); }
    }
    let clock = cleanClock(read('clock'));
    const today = () => new Date().toLocaleDateString('sv-SE');
    let priority=null,priorityDate='',items = [], chosen = null, expanded = null, editing = null, deleted = null;
    let showFinished = false, choosingTime = false, wake = 0, lastLabel = '';
    const drafts = new Map(), edits = new Map();
    let recommending=false, energy='medium', availableTime=null;
    const getTask = id => items.find(t => t.id === id);
    const currentTask = () => items.find(t => t.id === chosen && !t.done);
    const todayPriority = () => priorityDate===today() && !getTask(priority)?.done ? priority : null;
    const busy = () => clock.phase==='paused' || (clock.phase==='running' && clock.end>Date.now());
    const planningTime = () => availableTime ?? (busy() ? Math.max(1,Math.ceil(remaining()/60000)) : clock.mins);
    const recommend = (minutes=planningTime()) => rankTasks(items,todayPriority(),minutes,energy)[0];
    function loadItems(saved) {
      items = cleanList(saved?.items);
      chosen = saved?.chosen;
      priorityDate=saved?.priorityDate;
      priority=priorityDate===today() && getTask(saved?.priority) ? saved.priority : null;
      if (!currentTask()) chosen = null;
    }
    loadItems(read('notes'));

    focus.innerHTML = `
      <div class="pl-wrap">
        <h1 class="page-title">Fokus</h1>
        <p class="intro">Sæt tid af til én ting ad gangen.</p>
        <div class="panel pl-focus">
          <div id="pl-task"></div>
          <div class="pl-dial">
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="110" fill="none" stroke="#37363b" stroke-width="12"/>
              <circle id="pl-progress" cx="120" cy="120" r="110" pathLength="100" fill="none"
                stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-dasharray="100 100" transform="rotate(-90 120 120)"/>
            </svg>
            <div class="pl-face">
              <span class="pl-symbol"></span>
              <span id="pl-clock" role="timer" aria-label="Tid tilbage">10:00</span>
              <span id="pl-state" role="status"></span>
            </div>
          </div>
          <div id="pl-duration"></div>
          <div id="pl-buttons"></div>
          <div id="pl-park" hidden>
            <form id="pl-capture" class="pl-line">
              <input aria-label="Parker en tanke" id="pl-distraction" type="text" required maxlength="200" autocomplete="off" placeholder="Parker en tanke til senere">
              <button type="submit" class="pl-icon" aria-label="Gem i Tanker" title="Gem i Tanker">${icon('plus')}</button>
            </form>
            <p id="pl-saved" role="status">Gem i Tanker, mens timeren fortsætter.</p>
          </div>
        </div>
      </div>`;
    notes.innerHTML = `
      <div class="pl-wrap">
        <h1 class="page-title">Tanker</h1>
        <p class="intro">Skriv en tanke ned, og del den op i små skridt.</p>
        <div class="panel pl-notes">
          <form id="pl-add" class="pl-line">
            <input name="thought" aria-label="Ny tanke" placeholder="Hvad tænker du på?" required maxlength="200" autocomplete="off">
            <button type="submit" class="primary" aria-label="Tilføj tanke">${icon('plus')}<span>Tilføj</span></button>
          </form>
          <div id="pl-recover"></div>
          <div id="pl-list"></div>
          <p class="pl-local">${volatile ? 'Dine ændringer gemmes kun, mens denne side er åben.' : 'Dine tanker gemmes kun i denne browser.'}</p>
        </div>
      </div>`;
    const byId = id => document.getElementById('pl-' + id);
    const pad = n => String(n).padStart(2, '0');
    const asTime = ms => {
      const s = Math.ceil(Math.max(0, ms) / 1000);
      return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    };
    const total = () => (clock.kind === 'break' ? 5 : clock.mins) * 60000;
    const remaining = () => clock.phase === 'running' ? Math.min(total(), Math.max(0, clock.end - Date.now())) : clock.left;
    const saveClock = () => write('clock', clock);
    function planFields(mins) {
      const options = [...new Set([2,5,10,15,25,45,60,mins])].sort((a,b)=>a-b);
      return `<div class="pl-plan-fields">
        <label>Tid til rådighed<select data-setting="minutes">${options.map(n=>`<option value="${n}" ${n===mins?'selected':''}>${n} min.</option>`).join('')}</select></label>
        <label>Energi<select data-setting="energy">${[['low','Lav'],['medium','Mellem'],['high','Høj']].map(([value,label])=>`<option value="${value}" ${value===energy?'selected':''}>${label}</option>`).join('')}</select></label>
      </div>`;
    }
    function suggestionBlock(result) {
      if (!result) return '';
      return `<div class="pl-plan-result">
        <div class="pl-help-title"><strong>${icon('lightbulb',18)}Lokalt forslag</strong>
        <button data-do="close-recommend" class="pl-icon" aria-label="Luk forslag">${icon('x',17)}</button></div>
        ${planFields(planningTime())}
        <div role="status"><h3>${esc(result.task.text)}</h3>
          <p>${esc(result.next)}</p>
          <p class="pl-why">${esc(result.reason)}</p>
        </div>
        <button class="pl-soft" data-do="use-recommend" data-task="${result.task.id}">${icon('timer',17)}Brug i Fokus</button>
      </div>`;
    }
    function stepAssistant(task) {
      if (!task || task.done) return;
      const dialog=document.createElement('dialog');
      dialog.className='pl-wrap pl-assistant';
      dialog.setAttribute('aria-labelledby','pl-assistant-title');
      dialog.innerHTML=`<div class="pl-help-title"><h2 id="pl-assistant-title">Forslag til små skridt</h2>
        <button class="pl-icon" data-close-plan aria-label="Luk forslag">${icon('x')}</button></div>
        <p class="pl-task-name">${esc(task.text)}</p>
        <p class="pl-helper-hint">Lokal hjælp ud fra ordene i din opgave. Tiderne er skøn. Ret eller fravælg skridt, før du tilføjer dem.</p>
        ${planFields(planningTime())}
        <form><div class="pl-candidates"></div>
        <p role="status" class="pl-summary"></p>
        <div class="pl-final"><button type="button" class="pl-icon-btn" data-close-plan>Annuller</button>
          <button type="submit" class="primary">Tilføj valgte</button></div>
        </form>`;
      document.body.append(dialog);
      const area=dialog.querySelector('.pl-candidates'), status=dialog.querySelector('.pl-summary');
      const submit=dialog.querySelector('[type=submit]');
      const changes=new Map();
      let candidates=[];
      const collect=()=>{
        const seen=new Set([task.text,...(getTask(task.id)?.steps||[]).map(s=>s.text)].map(normal));
        const selected=[];
        let duplicates=0;
        [...area.children].forEach((row,i)=>{
          const value=row.querySelector('textarea').value.trim();
          const checked=row.querySelector('input[type=checkbox]').checked;
          const original=candidates[i];
          changes.set(original.text,{value,checked});
          const key=normal(value);
          if (!checked || !key) return;
          if (seen.has(key)) {duplicates++;return;}
          selected.push({text:value,cost:original.cost});seen.add(key);
        });
        const sum=selected.reduce((n,s)=>n+s.cost,0);
        status.textContent=!candidates.length ? 'De foreslåede skridt findes allerede. Du kan skrive dit eget i Tanker.'
          : selected.length+' valgt · ca. '+sum+' min.'+(duplicates?' Gentagelser springes over.':'');
        submit.disabled=!selected.length;
        return selected;
      };
      function populate() {
        candidates=propose(task,planningTime(),energy);
        area.innerHTML=candidates.map((s,i)=>{
          const edited=changes.get(s.text);
          return `<div class="pl-candidate">
            <label class="pl-tick"><input type="checkbox" aria-label="Vælg skridt ${i+1}" ${edited?.checked===false?'':'checked'}><span>${icon('check',15)}</span></label>
            <textarea rows="2" aria-label="Forslag ${i+1}" maxlength="200" autocomplete="off">${esc(edited?.value??s.text)}</textarea>
            <small>${s.cost} min.</small>
          </div>`;
        }).join('');
        collect();
      }
      area.addEventListener('input',collect);
      dialog.addEventListener('click',event=>{if(event.target.closest('[data-close-plan]'))dialog.close();});
      dialog.addEventListener('change',event=>{
        const setting=event.target.dataset.setting;
        if (!setting) return;
        if(setting==='energy')energy=event.target.value;
        else availableTime=Number(event.target.value);
        populate();
      });
      dialog.addEventListener('submit',event=>{
        event.preventDefault();
        const target=getTask(task.id);
        if(!target||target.done||target.text!==task.text){
          dialog.close();api.toast('Opgaven er ændret. Åbn forslag igen.');return;
        }
        const selected=collect();
        if(!selected.length)return;
        target.steps.push(...selected.map(s=>({...s,id:makeId(),done:false})));
        dialog.close();
        expanded=target.id;
        saveItems();
        api.toast(selected.length+' skridt tilføjet.');
      });
      dialog.addEventListener('close',()=>{dialog.remove();if(recommending)renderList();},{once:true});
      populate(); dialog.showModal();
    }
    let offerUntil=0;
    function updateClock() {
      clearTimeout(wake);
      let left = remaining();
      if (clock.phase === 'running' && left <= 0) {
        const recent = Date.now() - clock.end < 120000;
        offerUntil=recent&&clock.kind==='focus'?Date.now()+600000:0;
        clock = {...clock, phase:'done', left:0, end:0};
        saveClock();
        renderActions();
        if (recent) {
          api.toast(clock.kind === 'break' ? 'Pausen er slut.' : 'Fokustiden er slut. Tid til en pause?');
          api.feedback('done');
        }
      }
      const label = asTime(left);
      if (byId('clock').textContent !== label) byId('clock').textContent = label;
      byId('progress').style.strokeDashoffset = String(100 * (1 - left / total()));
      const nav = clock.phase === 'running' ? label : '';
      if (nav !== lastLabel) { api.timer(nav); lastLabel = nav; }
      if (clock.phase === 'running') wake = setTimeout(updateClock, Math.min(1000, (left % 1000 || 1000) + 10));
    }
    function renderActions() {
      const { phase, mins, kind } = clock;
      const rest = kind === 'break', running = phase === 'running', done = phase === 'done';
      focus.querySelector('.pl-dial').classList.toggle('pl-rest', rest);
      focus.querySelector('.pl-symbol').innerHTML = icon(done ? 'check' : rest ? 'coffee' : 'timer', 23);
      byId('state').textContent = done ? (rest ? 'Pause slut' : 'Fokus slut') : phase === 'paused' ? 'Sat på pause' : rest ? 'Pause' : 'Fokustid';
      let duration;
      if (phase === 'ready') {
        if (choosingTime) {
          duration = `<form id="pl-custom" class="pl-line">
            <label for="pl-minutes">Minutter</label>
            <input type="number" id="pl-minutes" value="${mins}" min="1" max="180" step="1" required inputmode="numeric">
            <button type="submit" class="pl-soft" aria-label="Vælg tid">${icon('check')}</button>
            <button type="button" class="pl-icon" data-do="cancel" aria-label="Annuller">${icon('x')}</button>
          </form>`;
        } else {
          const own = !presets.includes(mins);
          duration = `<div class="pl-choices" role="group" aria-label="Tid i minutter">
            ${presets.map(m => `<button data-do="time" data-value="${m}" aria-pressed="${m === mins}">${m} min</button>`).join('')}
            <button data-do="custom" aria-pressed="${own}" aria-label="Egen tid i minutter">${own ? mins + ' min' : 'Egen'}</button>
          </div>`;
        }
      } else {
        const until = new Date(clock.end);
        const message = running ? 'Slutter ' + (until.toDateString()===new Date().toDateString()?'':'i morgen ') + 'kl. ' + pad(until.getHours()) + '.' + pad(until.getMinutes())
          : done ? (rest ? 'Klar til en ny runde?' : 'Giv dig selv et lille pusterum.')
          : (rest ? 'Pausen' : 'Din fokustid') + ' venter på dig.';
        duration = `<p class="pl-message">${message}</p>`;
      }
      byId('duration').innerHTML = duration;
      let actions;
      if (done) {
        actions = (rest ? '' : `<button class="primary" data-do="break">${icon('coffee')}5 min pause</button>`) +
          `<button class="${rest ? 'primary' : 'pl-soft'}" data-do="reset">${icon('rotate-ccw',18)}Ny runde</button>`;
      } else {
        const label = running ? 'Sæt på pause' : phase === 'paused' ? 'Fortsæt' : 'Start fokus';
        actions = `<button class="primary" data-do="start">${icon(running ? 'pause' : 'play')}${label}</button>`;
        if (phase !== 'ready') actions += `<button class="pl-soft pl-reset" data-do="reset" title="Nulstil" aria-label="Nulstil timer">${icon('rotate-ccw')}</button>`;
      }
      byId('buttons').innerHTML = actions;
      byId('park').hidden=phase==='ready'&&!byId('distraction').value;
      if (!byId('distraction').value) byId('saved').textContent=running?'Gem i Tanker, mens timeren fortsætter.':'Gem i Tanker uden at skifte opgave.';
    }
    function commitClock(next, target) {
      offerUntil=0;
      clock = next;
      if(clock.phase==='running'&&clock.kind==='focus'&&currentTask()&&!currentTask().started){
        currentTask().started=true;saveItems();
      }
      choosingTime = false;
      saveClock();
      renderActions();
      updateClock();
      if (target) focus.querySelector(target)?.focus({preventScroll:true});
    }
    function customValue() {
      const field = byId('minutes');
      if (!field || !field.reportValidity() || !validMins(field.valueAsNumber)) return null;
      return field.valueAsNumber;
    }
    byId('distraction').oninput=()=>{byId('saved').textContent='Gem i Tanker uden at skifte opgave.'};
    focus.addEventListener('submit', event => {
      event.preventDefault();
      if (event.target.id === 'pl-create') addFocusTask();
      if (event.target.id === 'pl-capture'){
        const f=byId('distraction');
        if(!f.value.trim()){f.focus();return}
        makeTask(f.value);saveItems();f.value='';f.focus();
        byId('saved').textContent=volatile?'Tanken er gemt i den åbne fane.':'Gemt i Tanker.';
      }
      if (event.target.id === 'pl-custom') {
        const m = customValue();
        if (m) commitClock(freshClock(m), '[data-do="custom"]');
      }
    });
    focus.addEventListener('click', event => {
      const b = event.target.closest('[data-do]');
      if (!b) return;
      const op = b.dataset.do;
      if (op === 'suggest-steps') { stepAssistant(currentTask());return; }
      if (op === 'find-task') {
        recommending=true;renderList();api.go('notes');return;
      }
      if (op === 'unselect') {
        chosen = null;
        saveItems();
        api.toast('Tanken ligger stadig i Tanker.');
        return;
      }
      if (op === 'open-note') {
        expanded = chosen;
        editing = null;
        renderList();
        api.go('notes');
        requestAnimationFrame(() => byId('step')?.focus());
        return;
      }
      if (op === 'time') {
        const m = Number(b.dataset.value);
        commitClock(freshClock(m), '[data-value="' + m + '"]');
      } else if (op === 'custom' || op === 'cancel') {
        choosingTime = op === 'custom';
        renderActions();
        if (choosingTime) { byId('minutes').focus(); byId('minutes').select(); }
        else focus.querySelector('[data-do="custom"]').focus();
      } else if (op === 'reset') {
        commitClock(freshClock(clock.mins), '[data-do="start"]');
      } else if (op === 'break') {
        commitClock({...clock, kind:'break', phase:'running', left:300000, end:Date.now()+300000}, '[data-do="start"]');
      } else if (op === 'start') {
        if (clock.phase === 'running') {
          const left = remaining();
          if (left <= 0) { updateClock(); return; }
          commitClock({...clock, phase:'paused', end:0, left}, '[data-do="start"]');
        } else {
          if (choosingTime) {
            const m = customValue();
            if (!m) return;
            clock = freshClock(m);
          }
          addFocusTask();
          commitClock({...clock, phase:'running', end:Date.now()+clock.left}, '[data-do="start"]');
        }
      }
    });

    function makeTask(text) {
      const existing = items.find(t=>!t.done && normal(t.text)===normal(text) && normal(text));
      if (existing) {api.toast('Tanken findes allerede på listen.');return existing;}
      const t = {id:makeId(), text:text.trim(), done:false, steps:[]};
      items.unshift(t);
      return t;
    }
    function addFocusTask() {
      const field = byId('idea');
      if (!field?.value.trim()) return;
      chosen = makeTask(field.value).id;
      field.value = '';
      saveItems();
    }
    function saveItems() {
      if (!currentTask()) chosen = null;
      write('notes', {items,chosen,priority,priorityDate});
      renderTask();
      renderList();
    }
    function tickbox(item, main = false) {
      const label = (item.done ? 'Genåbn ' : 'Afslut ') + item.text;
      return `<label class="pl-tick">
        <input type="checkbox" data-${main ? 'finish' : 'step'}="${item.id}" aria-label="${esc(label)}" ${item.done ? 'checked' : ''}>
        <span>${icon('check',16)}</span>
      </label>`;
    }
    function renderTask() {
      const task = currentTask();
      const host = byId('task');
      if (!task) {
        const previous=byId('idea')?.value ?? drafts.get('focus') ?? '';
        host.innerHTML = `<form class="pl-line" id="pl-create">
          <input id="pl-idea" aria-label="Fokusopgave, valgfri" type="text" autocomplete="off" maxlength="200" placeholder="Hvad vil du lave? (valgfrit)">
          <button type="submit" class="pl-icon" title="Vælg og gem i Tanker" aria-label="Vælg og gem i Tanker">${icon('plus')}</button>
        </form>${items.some(t=>!t.done)?'<button class="pl-step-help" data-do="find-task">'+icon('lightbulb',17)+'Find næste opgave</button>':''}`;
        byId('idea').value = previous;
        return;
      }
      if (byId('idea')) drafts.set('focus', byId('idea').value);
      const next = task.steps.find(s => !s.done);
      const stepLabel = next ? esc(next.text) : task.steps.length ? 'Alle skridt er klaret' : 'Del op i små skridt';
      host.innerHTML = `<div class="pl-chosen">
          ${tickbox(task,true)}<strong>${esc(task.text)}</strong>
          <button class="pl-icon" data-do="unselect" title="Fjern fra fokus" aria-label="Fjern fra fokus">${icon('x',18)}</button>
        </div>
        <div class="pl-next">
          ${next ? tickbox(next) : ''}
          <button data-do="open-note" title="Vis skridt i Tanker">${next ? '' : icon('list-checks',18)}<span>${stepLabel}</span></button>
        </div>
        <button class="pl-step-help" data-do="suggest-steps">${icon('lightbulb',17)}Foreslå skridt</button>`;
    }
    function details(t) {
      const title = editing === t.id ? `<form class="pl-line" id="pl-rename">
        <input name="title" maxlength="200" value="${esc(edits.get(t.id)??t.text)}" required aria-label="Ret tanke">
        <button class="pl-soft" aria-label="Gem ændring">${icon('check')}</button>
        <button class="pl-icon" type="button" data-do="stop-edit" aria-label="Annuller">${icon('x')}</button>
      </form>` : '';
      const steps = t.steps.map(step => `<div class="pl-step ${step.done ? 'pl-is-done':''}">
          ${tickbox(step)}<span>${esc(step.text)}${step.cost?'<small class="pl-cost"> ca. '+step.cost+' min.</small>':''}</span>
          <button class="pl-icon" data-do="remove-step" data-id="${step.id}" aria-label="Slet skridt ${esc(step.text)}">${icon('x',17)}</button>
        </div>`).join('');
      return `<div id="pl-details">
        ${title}
        ${steps}
        <form class="pl-line" id="pl-add-step">
          <input id="pl-step" maxlength="200" required placeholder="Tilføj et lille skridt" aria-label="Nyt skridt" autocomplete="off" value="${esc(drafts.get(t.id) || '')}">
          <button class="pl-icon" type="submit" aria-label="Tilføj skridt">${icon('plus')}</button>
        </form>
        ${t.done?'':'<button class="pl-step-help" data-do="suggest-steps">'+icon('lightbulb',17)+'Foreslå skridt</button>'}
        <div class="pl-options">
          ${t.done?'':'<button data-do="priority" aria-pressed="'+(priority===t.id&&priorityDate===today())+'">'+icon('sun',17)+(priority===t.id&&priorityDate===today()?'Fjern fra i dag':'Vigtigst i dag')+'</button>'}
          <button data-do="edit">${icon('pencil',16)}Ret tanke</button>
          <button data-do="remove">${icon('trash-2',16)}Slet</button>
        </div>
      </div>`;
    }
    function row(t) {
      const open = expanded === t.id;
      const count = t.steps.filter(s => s.done).length;
      const selected = chosen === t.id;
      return `<div class="pl-item${t.done ? ' pl-completed' : ''}" data-id="${t.id}">
        <div class="pl-row">
          ${tickbox(t,true)}
          <button class="pl-name" data-do="expand" aria-expanded="${open}" aria-label="${esc(t.text)} – vis eller skjul skridt">
            ${t.id===priority&&priorityDate===today()&&!t.done?'<small class="pl-important">Dagens vigtigste</small>':''}
            <span>${esc(t.text)}</span>
            ${t.steps.length ? `<small>${count} af ${t.steps.length} skridt</small>` : ''}
          </button>
          ${t.done ? '' : `<button class="pl-to-focus${selected ? ' pl-selected' : ''}" data-do="focus" aria-label="Fokusér på ${esc(t.text)}">
            ${icon('timer',17)}<span>${selected ? 'I fokus':'Fokus'}</span>
          </button>`}
          <button class="pl-icon pl-chevron" data-do="expand" aria-expanded="${open}" aria-label="Skridt og valg for ${esc(t.text)}">${icon('chevron-down',19)}</button>
        </div>
        ${open ? details(t) : ''}
      </div>`;
    }
    function renderList() {
      const active = items.filter(t => !t.done), finished = items.filter(t => t.done);
      if(priorityDate!==today())priority=null;
      active.sort((a,b)=>Number(b.id===priority)-Number(a.id===priority));
      if(!active.length) recommending=false;
      const suggestion = recommending ? recommend() : null;
      byId('recover').innerHTML = deleted ? `<div class="pl-undo" role="status">
        ${deleted.type === 'note' ? 'Tanke slettet' : 'Skridt slettet'}
        <button data-do="undo">Fortryd</button>
        <button class="pl-icon" data-do="dismiss" aria-label="Luk">${icon('x',16)}</button>
      </div>` : '';
      byId('list').innerHTML = items.length ? `
        ${suggestion ? suggestionBlock(suggestion) : active.length>1 ? '<div class="pl-suggest"><button data-do="choose">'+icon('lightbulb',18)+'Vælg én for mig</button></div>' : ''}
        ${active.map(row).join('')}
        ${finished.length ? `<button class="pl-finished pl-chevron" data-do="finished" aria-expanded="${showFinished}">
          Afsluttet (${finished.length})${icon('chevron-down',18)}</button>
          ${showFinished ? finished.map(row).join('') : ''}` : ''}` :
        `<div class="pl-empty">
          <svg width="155" height="94" viewBox="0 0 155 94" aria-hidden="true">
            <path d="M37 67C21 33 65 6 97 14S137 56 113 74Q57 94 37 67" fill="#38271f"/>
            <path d="M5 72C41 87 73 60 51 59S62 86 83 52" stroke="#ff9a61" fill="none" stroke-dasharray="3 5" stroke-linecap="round" stroke-width="2"/>
            <path d="M58 34L124 12L103 64L84 48L78 62L74 43Z" fill="#ff782f" stroke="#ffae7d" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M74 43L124 12L84 48L78 62Z" fill="#743418" stroke="#ffae7d" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M33 23Q36 32 42 32Q36 35 33 41Q31 34 24 32Q31 31 33 23M133 45Q135 51 139 51Q134 52 133 57Q132 52 127 51Q132 50 133 45" fill="#ffbd79"/>
          </svg>
          <strong>Her er plads til dine tanker</strong>
          <p>Vælg en tanke for at tilføje skridt, eller tag den med til Fokus.</p>
        </div>`;
      if (suggestion) notes.querySelector('.pl-item[data-id="'+suggestion.task.id+'"]')?.classList.add('pl-suggestion');
    }
    notes.addEventListener('input', event => {
      if (event.target.id === 'pl-step') drafts.set(expanded, event.target.value);
      if (event.target.closest('#pl-rename')) edits.set(editing,event.target.value);
    });
    notes.addEventListener('change', event=>{
      const option=event.target.dataset.setting;
      if (!option) return;
      if(option==='minutes') availableTime=Number(event.target.value);
      else if(option==='energy') energy=event.target.value;
      renderList();
      notes.querySelector('[data-setting="'+option+'"]')?.focus({preventScroll:true});
    });
    notes.addEventListener('submit', event => {
      event.preventDefault();
      const form = event.target, field = form.querySelector('input');
      const text = field.value.trim();
      if (!text) { field.focus(); return; }
      if (form.id === 'pl-add') {
        makeTask(text);
        field.value = '';
        field.focus();
        saveItems();
      } else {
        const task = getTask(expanded);
        if (!task) return;
        if (form.id === 'pl-add-step') {
          if (task.steps.some(s=>normal(s.text)===normal(text))) {
            api.toast('Det skridt står allerede på listen.');field.select();return;
          }
          task.steps.push({id:makeId(),text,done:false});
          drafts.delete(task.id);
          saveItems();
          byId('step').focus();
        } else if (form.id === 'pl-rename') {
          if (!task.done && items.some(t=>!t.done && task!==t && normal(t.text)===normal(text))) {
            api.toast('Du har allerede en åben tanke med det navn.');field.select();return;
          }
          task.text = text;
          edits.delete(task.id);
          editing = null;
          saveItems();
          byId('details').querySelector('[data-do="edit"]').focus();
        }
      }
    });
    function completion(event) {
      const box = event.target;
      if (!box.matches('input[type="checkbox"]')) return;
      const task = getTask(box.dataset.finish || (focus.contains(box) ? chosen : expanded));
      if (!task) return;
      const isStep = !!box.dataset.step;
      const item = isStep ? task.steps.find(s => s.id === box.dataset.step) : task;
      if (!item) return;
      item.done = box.checked;
      if (!isStep && expanded === task.id) expanded = editing = null;
      const root = focus.contains(box) ? focus : notes;
      saveItems();
      if (item.done) api.feedback('tap');
      if (isStep) {
        const selector = root === focus ? '[data-step], [data-do="open-note"]' : '[data-step="' + item.id + '"]';
        root.querySelector(selector)?.focus({preventScroll:true});
      } else {
        root.querySelector('[data-finish], [data-do="finished"], #pl-idea')?.focus({preventScroll:true});
        api.toast(item.done ? 'Tanken er markeret som afsluttet.' : 'Tanken er tilbage på listen.');
      }
    }
    notes.addEventListener('change', completion);
    focus.addEventListener('change', completion);
    notes.addEventListener('click', event => {
      const b = event.target.closest('[data-do]');
      if (!b) return;
      const op = b.dataset.do;
      const task = getTask(b.closest('.pl-item')?.dataset.id);
      if(op==='suggest-steps'){
        stepAssistant(task);
      }else if(op==='priority'){
        priorityDate=today();priority=priority===task.id?null:task.id;
        saveItems();notes.querySelector('[data-do="priority"]')?.focus();
        api.toast(priority?'Øverst på listen resten af dagen.':'Tanken er tilbage på sin plads.');
      }else if(op==='choose'){
        recommending=true;renderList();
        notes.querySelector('[data-setting="minutes"]')?.focus({preventScroll:true});
      }else if(op==='close-recommend'){
        recommending=false;renderList();
        notes.querySelector('[data-do="choose"]')?.focus({preventScroll:true});
      }else if(op==='use-recommend'){
        const proposed=getTask(b.dataset.task);
        if(!proposed || proposed.done) return;
        chosen=proposed.id;recommending=false;
        if(!busy())commitClock(freshClock(planningTime()));
        else if(clock.kind==='focus')proposed.started=true;
        saveItems();api.go('focus');
      }else if (op === 'expand') {
        expanded = expanded === task.id ? null : task.id;
        editing = null;
        const cls = b.classList.contains('pl-name') ? '.pl-name' : '.pl-chevron';
        renderList();
        notes.querySelector('[data-id="' + task.id + '"] ' + cls)?.focus({preventScroll:true});
      } else if (op === 'finished') {
        showFinished = !showFinished;
        if (getTask(expanded)?.done) expanded = editing = null;
        renderList();
        notes.querySelector('.pl-finished').focus({preventScroll:true});
      } else if (op === 'focus') {
        chosen = task.id;
        recommending=false;
        if (clock.phase==='running' && clock.kind==='focus') task.started=true;
        saveItems();
        api.go('focus');
      } else if (op === 'edit' || op === 'stop-edit') {
        if(op==='stop-edit')edits.delete(task.id);
        editing = op === 'edit' ? task.id : null;
        renderList();
        if (editing) byId('rename').querySelector('input').select();
        else byId('details').querySelector('[data-do="edit"]').focus();
      } else if (op === 'remove' || op === 'remove-step') {
        const list = op === 'remove' ? items : task.steps;
        const index = list.findIndex(item => item.id === (op === 'remove' ? task.id : b.dataset.id));
        if (index < 0) return;
        deleted = {type:op === 'remove' ? 'note' : 'step', item:list.splice(index,1)[0], index, parent:task.id, wasChosen:chosen === task.id};
        if (op === 'remove') expanded = editing = null;
        saveItems();
        byId('recover').querySelector('button').focus();
      } else if (op === 'undo' && deleted) {
        const parent = getTask(deleted.parent);
        if (deleted.type === 'note') {
          if(!deleted.item.done && items.some(t=>!t.done && normal(t.text)===normal(deleted.item.text))) {
            api.toast('Du har allerede en åben tanke med det navn.');return;
          }
          items.splice(deleted.index,0,deleted.item);
          if (deleted.wasChosen && !chosen) chosen = deleted.item.id;
        } else if (parent) {
          if(parent.steps.some(s=>normal(s.text)===normal(deleted.item.text))){
            api.toast('Skridtet findes allerede.');return;
          }
          parent.steps.splice(deleted.index,0,deleted.item);
          expanded = parent.id;
        }
        deleted = null;
        saveItems();
      } else if (op === 'dismiss') {
        deleted = null;
        renderList();
      }
    });
    window.addEventListener('storage', event => {
      if (event.key === keys.clock || event.key === null) {
        clock = cleanClock(read('clock'));
        choosingTime = false;
        renderActions();
        updateClock();
      }
      if (event.key === keys.notes || event.key === null) {
        loadItems(read('notes'));
        deleted = null;
        if(event.newValue===null){
          drafts.clear();edits.clear();expanded=editing=null;recommending=false;
          document.querySelector('.pl-assistant')?.close();
          if(byId('idea'))byId('idea').value='';
          byId('distraction').value='';
          byId('add').reset();
        }
        renderList();
        renderTask();
      }
    });
    window.addEventListener('pageshow', updateClock);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) updateClock(); });
    renderTask();
    renderList();
    renderActions();
    updateClock();
    return {
      overview() {
        const opened=items.filter(t=>!t.done);
        const selected=currentTask() || (!busy() && getTask(todayPriority()));
        const task=selected || (!busy() && opened.length===1 ? opened[0] : null);
        return {task:task?.text||'',single:!!task&&!selected,rest:clock.kind==='break',
          finished:clock.phase==='done'&&clock.kind==='focus'&&offerUntil>Date.now(),step:task?.steps.find(s=>!s.done)?.text||'',
          remaining:busy()?asTime(remaining()):'',running:clock.phase==='running'&&busy(),
          open:opened.length};
      },
      startBreak() {
        if(clock.kind==='focus'&&clock.phase==='done'){
          commitClock({...clock,kind:'break',phase:'running',left:300000,end:Date.now()+300000});
        }
      },
      startShort() {
        if(busy())return false;
        const task=currentTask() || recommend(5)?.task;
        if(task && task.id!==chosen){ chosen=task.id;saveItems(); }
        commitClock({...freshClock(5),phase:'running',end:Date.now()+300000});
        return true;
      },
      captureIdea(text) {
        if(!text.trim())return;
        const count=items.length;
        makeTask(text.trim().slice(0,200));
        if(count===items.length)return;
        saveItems();
        api.toast(volatile?'Gemt i Tanker i denne fane.':'Gemt i Tanker.');
      },
      enter(page) { if (page === 'focus') updateClock();if(page==='notes'&&priority&&priorityDate!==today())renderList(); },
      leave() { document.querySelector('.pl-assistant')?.close(); }
    };
  };
})();
