// Pusterum · One local list, one optional focus task and a wall-clock timer.
(() => {
  'use strict';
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
      return c;
    };
    function cleanList(list, steps = false) {
      if (!Array.isArray(list)) return [];
      return list.filter(item => typeof item?.id === 'string' && /^[a-z0-9-]{1,60}$/i.test(item.id) &&
          typeof item.text === 'string' && item.text.trim())
        .map(item => ({id:item.id, text:item.text.slice(0,200), done:!!item.done,
          ...(steps ? {} : {steps:cleanList(item.steps, true)})}));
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
    const drafts = new Map();
    const getTask = id => items.find(t => t.id === id);
    const currentTask = () => items.find(t => t.id === chosen && !t.done);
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
    function updateClock() {
      clearTimeout(wake);
      let left = remaining();
      if (clock.phase === 'running' && left <= 0) {
        const recent = Date.now() - clock.end < 120000;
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
        const message = running ? 'Slutter kl. ' + pad(until.getHours()) + '.' + pad(until.getMinutes())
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
    }
    function commitClock(next, target) {
      clock = next;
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
        if (byId('create')) return;
        host.innerHTML = `<form class="pl-line" id="pl-create">
          <input id="pl-idea" aria-label="Fokusopgave, valgfri" type="text" autocomplete="off" maxlength="200" placeholder="Hvad vil du lave? (valgfrit)">
          <button type="submit" class="pl-icon" title="Vælg og gem i Tanker" aria-label="Vælg og gem i Tanker">${icon('plus')}</button>
        </form>`;
        byId('idea').value = drafts.get('focus') || '';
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
        </div>`;
    }
    function details(t) {
      const title = editing === t.id ? `<form class="pl-line" id="pl-rename">
        <input name="title" maxlength="200" value="${esc(t.text)}" required aria-label="Ret tanke">
        <button class="pl-soft" aria-label="Gem ændring">${icon('check')}</button>
        <button class="pl-icon" type="button" data-do="stop-edit" aria-label="Annuller">${icon('x')}</button>
      </form>` : '';
      const steps = t.steps.map(step => `<div class="pl-step ${step.done ? 'pl-is-done':''}">
          ${tickbox(step)}<span>${esc(step.text)}</span>
          <button class="pl-icon" data-do="remove-step" data-id="${step.id}" aria-label="Slet skridt ${esc(step.text)}">${icon('x',17)}</button>
        </div>`).join('');
      return `<div id="pl-details">
        ${title}
        ${steps}
        <form class="pl-line" id="pl-add-step">
          <input id="pl-step" maxlength="200" required placeholder="Tilføj et lille skridt" aria-label="Nyt skridt" autocomplete="off" value="${esc(drafts.get(t.id) || '')}">
          <button class="pl-icon" type="submit" aria-label="Tilføj skridt">${icon('plus')}</button>
        </form>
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
      byId('recover').innerHTML = deleted ? `<div class="pl-undo" role="status">
        ${deleted.type === 'note' ? 'Tanke slettet' : 'Skridt slettet'}
        <button data-do="undo">Fortryd</button>
        <button class="pl-icon" data-do="dismiss" aria-label="Luk">${icon('x',16)}</button>
      </div>` : '';
      byId('list').innerHTML = items.length ? `
        ${active.length>1 ? '<div class="pl-suggest"><button data-do="choose">'+icon('lightbulb',18)+'Vælg én for mig</button></div>' : ''}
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
    }
    notes.addEventListener('input', event => {
      if (event.target.id === 'pl-step') drafts.set(expanded, event.target.value);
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
          task.steps.push({id:makeId(),text,done:false});
          drafts.delete(task.id);
          saveItems();
          byId('step').focus();
        } else if (form.id === 'pl-rename') {
          task.text = text;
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
      if(op==='priority'){
        priorityDate=today();priority=priority===task.id?null:task.id;
        saveItems();notes.querySelector('[data-do="priority"]')?.focus();
        api.toast(priority?'Øverst på listen resten af dagen.':'Tanken er tilbage på sin plads.');
      }else if(op==='choose'){
        const available=items.filter(t=>!t.done&&t.id!==expanded);
        if(!available.length)return;
        expanded=available[Math.floor(Math.random()*available.length)].id;editing=null;
        renderList();
        const target=notes.querySelector('[data-id="'+expanded+'"] [data-do="focus"]');
        target?.closest('.pl-item').classList.add('pl-suggestion');
        target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
        api.toast('Her er et forslag. Vælg Fokus, når du er klar.');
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
        saveItems();
        api.go('focus');
      } else if (op === 'edit' || op === 'stop-edit') {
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
          items.splice(deleted.index,0,deleted.item);
          if (deleted.wasChosen && !chosen) chosen = deleted.item.id;
        } else if (parent) {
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
      captureIdea(text) {
        if(!text.trim())return;
        makeTask(text.trim().slice(0,200));
        saveItems();
        api.toast(volatile?'Gemt i Tanker i denne fane.':'Gemt i Tanker.');
      },
      enter(page) { if (page === 'focus') updateClock();if(page==='notes'&&priority&&priorityDate!==today())renderList(); },
      leave() {}
    };
  };
})();
