(() => {
  'use strict';
  const key = 'pusterum.daily.v1';
  const examples = [
    ['Morgen', 'Drik et glas vand', 'Tag tøj på', 'Spis morgenmad', 'Børst tænder'],
    ['Ud ad døren', 'Tjek nøgler, mobil og pung', 'Pak det sidste i tasken', 'Tag sko og jakke på', 'Lås døren'],
    ['Aften', 'Tjek kalenderen for i morgen', 'Læg tøj frem', 'Sæt mobilen til opladning', 'Børst tænder']
  ];
  const example = index => ({name:examples[index][0], steps:examples[index].slice(1), done:[]});
  const esc = value => String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const pad = n => String(n).padStart(2,'0');
  const time = stamp => {
    const d = new Date(stamp);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  const dayNumber = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  function dayLabel(stamp, now) {
    const d = new Date(stamp), diff = dayNumber(d) - dayNumber(new Date(now));
    if (diff === 0) return 'I dag';
    if (diff === 1) return 'I morgen';
    if (diff === -1) return 'I går';
    return d.toLocaleDateString('da-DK',{day:'numeric', month:'short', year:'numeric'});
  }
  // Resolve a local wall time once. Subtract elapsed minutes from that instant
  // so travel across midnight or a daylight-saving boundary keeps its duration.
  function targetFor(value, day, now) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
    const [hour, minute] = value.split(':').map(Number);
    const d = new Date(now);
    const local = offset => new Date(d.getFullYear(),d.getMonth(),d.getDate()+offset,hour,minute);
    let today = local(0);
    // During the autumn clock change a local time can occur twice.
    // A second occurrence later today is closer than the same time tomorrow.
    if (+today <= now) {
      const shift = local(1).getTimezoneOffset() - today.getTimezoneOffset();
      const repeated = new Date(+today + shift*60000);
      if (shift > 0 && repeated.getHours() === hour && repeated.getMinutes() === minute) today = repeated;
    }
    const target = day === 'tomorrow' || (day === 'next' && +today <= now) ? local(1) : today;
    if (target.getHours() !== hour || target.getMinutes() !== minute || +target <= now) return null;
    return +target;
  }
  function stages({target, travel, ready, extra}) {
    const arrival = target - extra * 60000;
    const depart = arrival - travel * 60000;
    const points = [];
    if (ready) points.push({stamp:depart - ready * 60000, title:'Gør dig klar'});
    points.push({stamp:depart, title:'Tag afsted'});
    if (extra) points.push({stamp:arrival, title:'Forventet ankomst'});
    points.push({stamp:target, title:'Fremme senest'});
    return points;
  }
  function duration(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    return [Math.floor(sec/3600), Math.floor(sec/60)%60, sec%60].map(pad).join(':');
  }
  const validTrip = trip => Number.isSafeInteger(trip?.target) && trip.target > 0 && trip.target < 8640000000000000
    && [trip.travel,trip.ready,trip.extra].every(n => Number.isInteger(n) && n >= 0 && n <= 1440)
    && trip.travel > 0;
  function clean(raw) {
    const lists = Array.isArray(raw?.lists) ? raw.lists.map(list => {
      if (typeof list?.name !== 'string' || !list.name.trim() || !Array.isArray(list.steps) ||
        !list.steps.length || !list.steps.every(s => typeof s === 'string' && s.trim())) return null;
      const done = Array.isArray(list.done) ? [...new Set(list.done.filter(i =>
        Number.isInteger(i) && i >= 0 && i < list.steps.length))] : [];
      return {name:list.name, steps:list.steps, done};
    }) : [];
    for (let i=0;i<3;i++) if (!lists[i]) lists[i] = example(i);
    const selected = Number.isInteger(raw?.selected) && lists[raw.selected] ? raw.selected : 0;
    return {lists:lists.filter(Boolean), selected:lists.slice(0,selected).filter(Boolean).length,
      one:raw?.one === true, mode:raw?.mode === 'trip' ? 'trip' : 'routine',
      trip:validTrip(raw?.trip) ? raw.trip : null};
  }

  window.initDaily = function initDaily(api) {
    const host = document.getElementById('daily');
    const icon = (name,size=19) => api.icon(name,size);
    let active = false, wake, state, unavailable = false, rewind = null;
    let tripDirty = false, tripDraft = null, focusTrip = false;
    try { state = clean(JSON.parse(localStorage.getItem(key))); }
    catch { state = clean(null); unavailable = true; }
    const current = () => state.lists[state.selected];
    host.innerHTML = `
      <h1 class="page-title">Hverdag</h1>
      <p class="intro" id="dy-intro"></p>
      <div class="dy-wrap">
        <div class="dy-switch" role="group" aria-label="Vælg værktøj">
          <button data-mode="routine" aria-controls="dy-routine">${icon('list-checks')}Rutiner</button>
          <button data-mode="trip" aria-controls="dy-trip">${icon('alarm-clock')}Kom afsted</button>
        </div>
        <div id="dy-routine" class="panel"></div>
        <div id="dy-trip" class="panel"></div>
        <p id="dy-storage" role="status" hidden>Dine ændringer gælder kun, mens siden er åben.</p>
      </div>`;
    const el = name => host.querySelector('#dy-' + name);
    const routine = el('routine'), trip = el('trip');
    el('storage').hidden = !unavailable;
    function save() {
      if (unavailable) return;
      try { localStorage.setItem(key,JSON.stringify(state)); }
      catch { el('storage').hidden = false; }
    }
    function setMode(mode) {
      state.mode = mode;
      routine.hidden = mode !== 'routine';
      trip.hidden = mode !== 'trip';
      host.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode === mode)));
      el('intro').textContent = mode === 'trip' ? 'Se, hvornår du skal være klar til at gå.' : 'Tag din rutine ét skridt ad gangen.';
      updateClock();
    }
    const focus = selector => {
      const target = host.querySelector(selector);
      if (!target || host.hidden) return;
      target.focus({preventScroll:true});
      const r = target.getBoundingClientRect();
      if (r.top < 10 || r.bottom > innerHeight - 80) target.scrollIntoView({block:'center'});
    };
    const control = (action, text, glyph, kind='dy-btn', disabled=false) =>
      `<button type="button" class="${kind}" data-action="${action}" ${disabled?'disabled':''}>${glyph?icon(glyph):''}${text}</button>`;
    const submit = text => `<button type="submit" class="primary">${icon('check')}${text}</button>`;
    function drawRoutine(returnFocus) {
      const list = current(), n = list.steps.length, count = list.done.length;
      const finished = n === count;
      const next = list.steps.findIndex((_,i) => !list.done.includes(i));
      const progress = `<div class="dy-progress">
        <div><span>${finished ? 'Alle skridt er klaret' : count + ' af ' + n + ' klaret'}</span><b>${Math.round(count / n * 100)} %</b></div>
        <progress value="${count}" max="${n}" aria-label="Skridt klaret"></progress>
      </div>`;
      const runningClock = state.selected === 1 && state.trip && state.trip.target > Date.now()
        ? `<button class="dy-quick" data-action="schedule">${icon('alarm-clock')}<span data-count-title></span>
          <strong data-count role="timer"></strong>${icon('chevron-right',17)}</button>` : '';
      if (state.one) {
        routine.innerHTML = `${runningClock}
          <div class="dy-run">
            <p class="dy-sub">${esc(list.name)}</p>
            ${progress}
            <div class="dy-step" role="status">
              <span>${finished ? icon('check-check',32) : 'Skridt ' + (next+1) + ' af ' + n}</span>
              <h2>${finished ? 'Du er i mål' : esc(list.steps[next])}</h2>
            </div>
            <div class="dy-actions">
              ${control('back','Fortryd','undo-2','dy-btn',!count)}
              ${finished ? control('again','Start forfra','rotate-ccw','primary') : control('advance','Færdig','check','primary')}
            </div>
            ${control('list','Vis hele listen','list-checks','dy-quiet')}
          </div>`;
      } else {
        routine.innerHTML = `${runningClock}
          <div class="dy-top">
            <div class="dy-pick">${icon(['sun','alarm-clock','moon'][state.selected]||'list-checks',21)}
              <select id="dy-select" aria-label="Vælg rutine">
                ${state.lists.map((r,i)=>`<option value="${i}" ${i===state.selected?'selected':''}>${esc(r.name)}</option>`).join('')}
              </select>${icon('chevron-down',18)}
            </div>
            ${control('new','Ny rutine','plus')}
          </div>
          ${progress}
          <div class="dy-steps">
            ${list.steps.map((s,i)=>`<label class="dy-line">
              <input type="checkbox" data-index="${i}" ${list.done.includes(i)?'checked':''}>
              <span>${icon('check',16)}</span><b>${esc(s)}</b>
            </label>`).join('')}
          </div>
          <div class="dy-actions">
            ${control('edit','Redigér','pencil','dy-quiet')}
            ${rewind ? control('undo-reset','Fortryd','undo-2','dy-quiet') : control('reset','Nulstil','rotate-ccw','dy-quiet',!count)}
          </div>
          ${finished ? control('again','Start forfra','rotate-ccw','primary dy-wide') : control('run','Ét skridt ad gangen','play','primary dy-wide')}`;
      }
      updateClock();
      if (returnFocus) focus(returnFocus);
    }
    function editRoutine(create) {
      const list = create ? {name:'',steps:[]} : current();
      routine.innerHTML = `<form id="dy-edit" data-create="${create}">
        <h2>${create?'Ny rutine':'Redigér rutine'}</h2>
        <label>Navn<input name="title" value="${esc(list.name)}" maxlength="60" required autocomplete="off" placeholder="Fx Efter arbejde"></label>
        <label>Skridt<textarea aria-label="Skridt" name="steps" aria-describedby="dy-lines" rows="5" required placeholder="Skriv ét skridt på hver linje">${esc(list.steps.join('\n'))}</textarea></label>
        <p class="dy-hint" id="dy-lines">Skriv ét skridt på hver linje. Flyt linjerne for at ændre rækkefølgen.</p>
        <p id="dy-error" class="dy-error" role="alert"></p>
        <div class="dy-actions">${control('cancel','Annuller',null,'dy-quiet')}${submit('Gem rutine')}</div>
        ${create ? '' : state.selected < 3
          ? control('restore','Hent oprindeligt eksempel','refresh-cw','dy-quiet')
          : control('delete','Slet rutine','trash-2','dy-quiet dy-danger')}
        <div class="dy-ask" id="dy-confirm" hidden>
          <p>Vil du slette denne rutine og dens skridt?</p>
          <div class="dy-actions">${control('keep','Behold',null,'dy-quiet')}${control('delete-yes','Ja, slet','trash-2','dy-btn dy-danger')}</div>
        </div>
      </form>`;
      focus('#dy-edit input');
    }
    function storeRoutine(form) {
      const create = form.dataset.create === 'true';
      const name = form.elements.title.value.trim();
      const steps = form.elements.steps.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
      if (!name || !steps.length) {
        el('error').textContent = 'Skriv et navn og mindst ét skridt.';
        (name ? form.elements.steps : form.elements.title).focus();
        return;
      }
      if (state.lists.some((r,i) => (create || i !== state.selected) && r.name.toLowerCase() === name.toLowerCase())) {
        el('error').textContent = 'Du har en rutine med det navn. Vælg et andet navn.';
        form.elements.title.focus(); return;
      }
      const result = {name, steps, done:[]};
      if (create) state.selected = state.lists.push(result) - 1;
      else {
        const old = current();
        // Match the nth occurrence to the nth occurrence, including when
        // only the second of two identically named steps was checked.
        const positions = new Map(), mapped = [];
        steps.forEach((s,i) => {
          if (!positions.has(s)) positions.set(s,[]);
          positions.get(s).push(i);
        });
        const seen = new Map();
        for (const s of old.steps) {
          const n = seen.get(s) || 0;
          mapped.push(positions.get(s)?.[n]);
          seen.set(s,n+1);
        }
        result.done = old.done.map(i=>mapped[i]).filter(Number.isInteger);
        state.lists[state.selected] = result;
      }
      rewind = null;
      save(); drawRoutine('#dy-select');
      api.toast('Rutinen er klar.');
    }

    function tripForm() {
      if (tripDraft) {
        trip.replaceChildren(tripDraft);
        tripDraft = null;
        tripDirty = true;
        updateClock();
        return;
      }
      tripDirty = false;
      const old = state.trip;
      const proposed = Math.ceil((Date.now()+75*60000)/600000)*600000;
      const value = time(old?.target || proposed);
      const tomorrow = old && old.target > Date.now() && dayLabel(old.target,Date.now()) === 'I morgen';
      const minutes = (name,label,n,min) => `<label>${label}<span class="dy-number">
        <input aria-label="${label}" type="number" inputmode="numeric" name="${name}" required min="${min}" max="1440" step="1" value="${n}">
        <span aria-hidden="true">min.</span></span></label>`;
      trip.innerHTML = `<form id="dy-plan">
        <div class="dy-pair">
          <label>Fremme kl.<input name="when" type="time" required value="${value}"></label>
          <label>Dag<select name="day" aria-label="Dag">
            <option value="next">Næste gang</option>
            <option value="today" ${old && old.target>Date.now() && !tomorrow?'selected':''}>I dag</option>
            <option value="tomorrow" ${tomorrow?'selected':''}>I morgen</option>
          </select></label>
        </div>
        <p class="dy-hint" id="dy-date"></p>
        <div class="dy-times">
          ${minutes('travel','Rejsetid',old?.travel??20,1)}
          ${minutes('ready','Gøre mig klar',old?.ready??25,0)}
          ${minutes('extra','Ekstra tid',old?.extra??10,0)}
        </div>
        <p class="dy-hint">Ekstra tid er den tid, du gerne vil være fremme før aftalen.</p>
        <p class="dy-error" id="dy-trip-error" role="alert"></p>
        <div class="dy-actions">
          ${old ? control('trip-cancel','Annuller',null,'dy-quiet') : ''}
          <button class="primary" type="submit">${icon('alarm-clock')}Vis tidsplan</button>
        </div>
      </form>`;
      previewDate();
      updateClock();
    }
    function previewDate() {
      const form = el('plan');
      if (!form) return;
      const now = Date.now();
      const target = targetFor(form.elements.when.value, form.elements.day.value, now);
      el('date').textContent = target ? dayLabel(target,now) + ' kl. ' + time(target) : 'Vælg et tidspunkt, der ligger fremme i tiden.';
    }
    function saveTrip(form) {
      const fields = form.elements;
      const target = targetFor(fields.when.value,fields.day.value,Date.now());
      const plan = {target, travel:fields.travel.valueAsNumber,ready:fields.ready.valueAsNumber,extra:fields.extra.valueAsNumber};
      if (!validTrip(plan)) {
        el('trip-error').textContent = 'Vælg et fremtidigt tidspunkt og mindst ét minuts rejsetid.';
        fields.when.focus(); return;
      }
      state.trip = plan;
      tripDirty = false;
      save(); drawTrip();
      focus('#dy-schedule');
    }
    function drawTrip() {
      if (!state.trip) { tripForm(); return; }
      if (tripDirty && el('plan')) tripDraft = el('plan');
      tripDirty = false;
      const points = stages(state.trip);
      trip.innerHTML = `
        <div class="dy-countdown" id="dy-schedule" tabindex="-1">
          <h2 data-count-title aria-live="polite"></h2>
          <strong role="timer" data-count></strong>
        </div>
        <ol class="dy-route">
          ${points.map(p=>`<li><span class="dy-pin"></span><span>${p.title}</span>
            <div><b>${time(p.stamp)}</b><small></small></div></li>`).join('')}
        </ol>
        <div class="dy-actions">
          ${control('trip-edit',tripDraft?'Fortsæt ændring':'Redigér','pencil','dy-quiet')}
          ${control('trip-stop','Afslut plan','x','dy-quiet')}
        </div>
        ${control('door','Åbn tjeklisten','list-checks','primary dy-wide')}
        <p class="dy-hint dy-center">${esc(state.lists[1].name)}</p>`;
      updateClock();
    }
    function updateClock() {
      clearTimeout(wake);
      if (!active) return;
      if (state.mode === 'trip' && el('plan')) {
        previewDate();
        if (!document.hidden) wake = setTimeout(updateClock, 60050 - Date.now()%60000);
        return;
      }
      if (!state.trip) return;
      const panel = state.mode === 'routine' ? routine : trip;
      const title = panel.querySelector('[data-count-title]');
      if (!title) return;
      const now = Date.now(), points = stages(state.trip);
      const next = points.findIndex(p=>p.stamp > now);
      if (panel === routine && next < 0) {
        title.closest('.dy-quick')?.remove();
        return;
      }
      const label = next < 0 ? 'Tidspunktet er passeret' : points[next].title + ' om';
      if (title.textContent !== label) title.textContent = label;
      panel.querySelector('[data-count]').textContent = next < 0 ? '' : duration(points[next].stamp - now);
      panel.querySelectorAll('.dy-route li').forEach((row,i)=>{
        const day = row.querySelector('small');
        const text = dayLabel(points[i].stamp, now);
        if (day.textContent !== text) day.textContent = text;
        if (i===next) row.setAttribute('aria-current','step');
        else row.removeAttribute('aria-current');
        row.classList.toggle('dy-past',points[i].stamp<=now);
      });
      if (next >= 0 && !document.hidden) wake = setTimeout(updateClock, 1010 - now%1000);
    }
    host.addEventListener('change', event => {
      const input = event.target;
      if (input === el('select')) {
        state.selected = Number(input.value); rewind = null;
        save(); drawRoutine('#dy-select');
      } else if (input.matches('input[data-index]')) {
        const i = Number(input.dataset.index), list = current();
        list.done = list.done.filter(n => n !== i);
        if (input.checked) list.done.push(i);
        rewind = null;
        save(); drawRoutine('[data-index="' + i + '"]');
        api.feedback(list.done.length===list.steps.length?'done':'tap');
      }
    });
    trip.addEventListener('input', () => {
      tripDirty = true;
      if (el('trip-error')) el('trip-error').textContent='';
      previewDate();
    });
    host.addEventListener('submit',event=>{
      event.preventDefault();
      if (event.target === el('edit')) storeRoutine(event.target);
      else if (event.target === el('plan')) saveTrip(event.target);
    });
    host.addEventListener('click',event=>{
      const b = event.target.closest('button');
      if (!b || b.disabled || b.type==='submit' && b.closest('form')) return;
      if (b.dataset.mode) {
        // Keep in-progress edits intact when checking the other view. Refresh
        // read-only summaries after renaming a routine or changing the plan.
        if (b.dataset.mode !== state.mode) {
          if (b.dataset.mode === 'routine' && !el('edit')) drawRoutine();
          if (b.dataset.mode === 'trip' && !el('plan')) drawTrip();
        }
        setMode(b.dataset.mode);save();return;
      }
      const action = b.dataset.action;
      const list = current();
      let refocus = '#dy-select';
      switch(action) {
        case 'new': case 'edit': editRoutine(action==='new'); return;
        case 'restore': {
          const sample = example(state.selected);
          el('edit').elements.title.value=sample.name;
          el('edit').elements.steps.value=sample.steps.join('\n');
          el('error').textContent='';
          return;
        }
        case 'delete': el('confirm').hidden=false; focus('[data-action="keep"]'); return;
        case 'keep': el('confirm').hidden=true; focus('[data-action="delete"]'); return;
        case 'delete-yes': if (state.selected<3) return;
          state.lists.splice(state.selected,1); state.selected=0;rewind=null;break;
        case 'cancel': break;
        case 'run': state.one=true;refocus='[data-action="advance"]';break;
        case 'list': state.one=false; break;
        case 'advance': {
          const i = list.steps.findIndex((_,j)=>!list.done.includes(j));
          if (i<0) return;
          list.done.push(i); rewind=null;
          const done = list.done.length===list.steps.length;
          api.feedback(done?'done':'tap');
          refocus = done?'[data-action="list"]':'[data-action="advance"]';
          break;
        }
        case 'back': list.done.pop(); rewind=null; refocus='[data-action="advance"]';break;
        case 'reset': rewind=[...list.done];list.done=[];refocus='[data-action="undo-reset"]';break;
        case 'undo-reset': list.done=rewind || [];rewind=null;refocus='[data-action="reset"]';break;
        case 'again': rewind=[...list.done];list.done=[];state.one=true;refocus='[data-action="advance"]';break;
        case 'trip-edit': tripForm();focus('#dy-plan input'); return;
        case 'trip-cancel': tripDirty=false;drawTrip();focus('#dy-schedule'); return;
        case 'trip-stop': state.trip=null;tripDraft=null;save();tripForm();focus('#dy-plan input');return;
        case 'door':
          if (el('edit')) {
            setMode('routine');save();focus('#dy-edit input');
            api.toast('Gem eller annullér din åbne rutine, før du skifter tjekliste.');
            return;
          }
          state.selected=1;state.one=false;rewind=null;setMode('routine');break;
        case 'schedule': drawTrip();setMode('trip');save();focus('#dy-schedule');return;
        default: return;
      }
      save();drawRoutine(refocus);
    });
    function overview() {
      const list = current(), now = Date.now();
      const next = state.trip && stages(state.trip).find(p=>p.stamp>now);
      return {routine:list.name, step:list.steps.find((_,i)=>!list.done.includes(i)) || '',
        trip:next?.title || '', when:next?.stamp || 0};
    }
    function openTrip() {
      if (state.trip || !el('plan')) drawTrip();
      setMode('trip');
      save();
      focusTrip = !active;
      api.go('daily');
      if (active) focus('#dy-schedule, #dy-plan input');
    }
    // Keep other tabs from resurrecting deleted routines. An open editor
    // survives ordinary updates, but cannot overwrite a concurrently edited list.
    window.addEventListener('storage',event=>{
      if (event.key !== key && event.key !== null) return;
      let raw;
      try { raw = JSON.parse(localStorage.getItem(key)); } catch { return; }
      const edit = el('edit'), before = current();
      const fresh = clean(raw);
      if (raw) {
        fresh.mode = state.mode;
        fresh.one = state.one;
        const same = fresh.lists.findIndex(l=>l.name===before.name);
        if (same>=0) fresh.selected = same;
        if (edit && edit.dataset.create!=='true' &&
          (same<0 || JSON.stringify(fresh.lists[same].steps)!==JSON.stringify(before.steps))) {
          edit.dataset.create='true';
          edit.querySelectorAll('[data-action="restore"],[data-action="delete"],.dy-ask').forEach(b=>b.remove());
          el('error').textContent='Rutinen er ændret i et andet vindue. Gem din kladde som en ny rutine.';
        }
      } else {
        tripDraft = null;
        tripDirty = false;
      }
      state=fresh;rewind=null;
      if (!raw || !edit) drawRoutine();
      if (!tripDirty) drawTrip();
      setMode(state.mode);
    });
    document.addEventListener('visibilitychange',updateClock);
    drawRoutine();
    drawTrip();
    setMode(state.mode);
    return {
      overview, openTrip,
      enter() {
        active=true;
        updateClock();
        if (focusTrip) { focusTrip=false; focus('#dy-schedule, #dy-plan input'); }
      },
      leave() { active=false;clearTimeout(wake); }
    };
  };
})();
