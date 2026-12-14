(() => {
  'use strict';

  const tracks = [
    {key: 'rain', title: 'Regn', duration: 13, volume: 44, level: .129, width: .58},
    {key: 'sea', title: 'Bølger', duration: 21, volume: 50, level: .15, width: .4},
    {key: 'forest', title: 'Skov', duration: 37, volume: 48, level: .145, width: .52},
    {key: 'brown', title: 'Brun støj', duration: 11, volume: 48, level: .164, width: .23}
  ];

  function scene(key) {
    const [x,y,r] = {rain: [213,29,17], sea: [185,40,26], forest: [132,30,18], brown: [238,28,14]}[key];
    const sky = `
        <defs>
          <linearGradient id="sky-${key}" x2="0" y2="1">
            <stop stop-color="#181821"/><stop offset="1" stop-color="${key === 'brown' ? '#783020' : key === 'sea' ? '#75454b' : '#414057'}"/>
          </linearGradient>
          <radialGradient id="glow-${key}"><stop stop-color="#ff7735" stop-opacity=".85"/><stop offset="1" stop-color="#ff6421" stop-opacity="0"/></radialGradient>
          <linearGradient id="moon-${key}" x2=".15" y2="1"><stop stop-color="#ffe4a0"/><stop offset=".68" stop-color="#ff9139"/><stop offset="1" stop-color="#ff6016"/></linearGradient>
        </defs>
        <rect width="320" height="100" fill="url(#sky-${key})"/>
        <g fill="#ffc187">
          ${Array.from({length: 28}, (_,i) => `<circle cx="${(i*53+7) % 317}" cy="${(i*i*31+17) % 57}" r="${i%5===0 ? 1.1 : .65}" opacity="${.42 + i % 4 * .15}"/>`).join('')}
        </g>
        <circle cx="${x}" cy="${y}" r="${r*2.7}" fill="url(#glow-${key})"/>
        <circle cx="${x}" cy="${y}" r="${r}" fill="url(#moon-${key})"/>`;
    const artwork = {
      rain: `
        ${sky}
        <path d="M0 50Q65 20 154 71T320 52V100H0" fill="#3f465b"/>
        <path d="M0 73Q62 51 115 87T320 58V100H0" fill="#30364a"/>
        <path d="M-8 91Q26 57 78 84T193 98T320 80V105H-8" fill="#21263a"/>
        <path d="M196 58c-21-2-9-24 6-20 1-27 43-27 49-4 12-10 35 0 28 15 16-2 17 10 5 10z" fill="#666277" opacity=".8"/>
        <path d="M88 50c-24-1-20-26 1-25 8-20 33-15 38-5 18-34 61-16 60 8 20-6 39 22 11 22z" fill="#716f80" stroke="#fdad78" stroke-width="1.25"/>
        <g fill="none" stroke="#ffab65" stroke-width="3" stroke-linecap="round">
          <path d="M95 60l-3 6m21-6-5 10m25-10-3 6m23-6-4 8m25-8-4 8m25-7-3 6m21 1-3 6M123 79l-3 6m23-6-4 8m23-8-3 6m24-6-5 10m52-21-4 8m24-8-3 6"/>
        </g>`,
      sea: `
        ${sky}
        <path d="M41 41q-2-8 17-8c4-18 25-16 28-5 11-2 17 3 19 8 13-1 16 6 8 6zm168-14q-1-5 8-5c3-10 18-10 21-1 14-1 16 6 12 6z" fill="#a16a62"/>
        <path d="M0 58Q65 49 117 56T235 55T320 52V100H0" fill="#684755"/>
        <path d="M0 65Q52 53 130 69T252 63Q286 51 320 60V100H0" fill="#373448"/>
        <path d="M0 88Q46 53 116 78T241 81T320 78V100H0" fill="#252739"/>
        <g fill="none" stroke-linecap="round">
          <path d="M28 75Q57 54 109 72m8 3 6 2m64 12q40 2 69-11t56-7" stroke="#ac6860" stroke-width="3"/>
          <path d="M166 64h12m14 0h8m-23-6h17m-3 15h-17m-11 5h8m7 0h19m-24 7h14m-17 6h7m7 0h8" stroke="#ffc06d" stroke-width="2.6"/>
          <path d="M115 33q5-2 9 2 2-6 9-6m-2-11q4-1 6 2 1-4 6-5" stroke="#ffcd9c" stroke-width="2.3"/>
        </g>`,
      forest: `
        ${sky}
        <path d="M0 62q58 10 109-8t101-9T320 37V100H0" fill="#87574d"/>
        <path d="M0 36q45-10 99 23t120 1T320 67V100H0" fill="#654241"/>
        <path d="M0 63q80-15 177 11t143-3v29H0" fill="#4a3438"/>
        ${[[48,66,.66,'#30323b'],[77,80,.92,'#1b202c'],[107,77,.61,'#343041'],[174,82,.69,'#382f39'],[214,88,1.08,'#1a1d26'],[240,85,.76,'#343042'],[275,84,.58,'#252433']].map(([x,y,s,color]) => `<g transform="translate(${x} ${y}) scale(${s})">
          <path d="M0-67Q-5-67-18-40q-1 4 9 3-10 9-15 19-1 5 11 4Q-36 8-24 9 0 12 24 9q12-1-11-23 12 1 11-4-5-10-15-19 10 1 9-3Q5-67 0-67" fill="${color}"/>
          <path d="M0-43V16M-8-25l8 7m10 5L0-4" stroke="#171620" stroke-width="3" stroke-linecap="round" fill="none"/></g>`).join('')}
        <path d="M0 92q74 7 125-4t105 3 90-1v10H0" fill="#181920"/>
        <g fill="#ffb258"><circle cx="98" cy="69" r="1.5"/><circle cx="158" cy="60" r="2"/><circle cx="231" cy="74" r="1.8"/><circle cx="124" cy="80" r="1.2"/><circle cx="61" cy="46" r="1.4"/></g>
        <path d="M155 30q6-2 10 4 2-6 8-6m-6-10q4-1 6 2 1-4 6-5" fill="none" stroke-linecap="round" stroke="#ffcd9c" stroke-width="2.3"/>`,
      brown: `
        ${sky}
        <path d="M0 38q47-30 131 10t115-2 74-8v62H0" fill="#944021"/>
        <path d="M0 78q53-41 145-18t124-3 51 1v42H0" fill="#6a3021"/>
        <path d="M0 55q36 28 93 23t98-8 84 14 45 4v12H0" fill="#49221b"/>
        <path d="M0 97q60-22 136-9t131-2 53-1v15H0" fill="#2b1918"/>
        <g stroke="#ffb877" stroke-width="4" stroke-linecap="round">
          ${[2,7,13,6,12,22,14,9,16,24,16,6,14,8,2].map((h,i) => `<path d="M${104+i*8} ${46-h}v${2*h}"/>`).join('')}
        </g>`
    };
    return `<svg class="sound-scene" aria-hidden="true" focusable="false" viewBox="0 0 320 100" preserveAspectRatio="xMidYMid slice">${artwork[key]}</svg>`;
  }

  // Synthesize at first use. Both ends overlap so each stereo loop is seamless.
  async function renderTrack(ctx, track) {
    // Let pointer and keyboard events run during first-time synthesis, even on slower phones.
    let sliceStart = performance.now();
    const giveWay = async () => {
      if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
      else await new Promise(resolve => setTimeout(resolve, 0));
      sliceStart = performance.now();
    };
    const rate = 24000;
    const length = rate * track.duration;
    const overlap = Math.round(rate * .67);
    const output = ctx.createBuffer(2, length, rate);
    const {random, sin, cos, PI, exp} = Math;
    const tau = 2 * PI;
    const clip = new Float32Array(length + overlap);
    const sides = [output.getChannelData(0), output.getChannelData(1)];
    for (const data of sides) {
      let high = 0, mid = 0, low = 0, sub = 0, wind = .5, wash = .5;
      for (let i=0; i<clip.length; ++i) {
        if (!(i % 16384) && performance.now() - sliceStart > 12) await giveWay();
        const n = random() + random() - 1;
        high += .57 * (n - high);
        mid += .068 * (n - mid);
        low += .015 * (n - low);
        sub += .003 * (n - sub);
        if (!(i % 64)) {
          const t = i / rate;
          wind = .72 + .18 * sin(tau * t / 7.4) + .09 * cos(tau * t / 3.8);
          wash = .5 + .5 * sin(tau * t / 10.5 + .34 * sin(tau * t / 5.25));
        }
        switch (track.key) {
          case 'rain':
            clip[i] = ((high - mid) * .53 + (mid - sub) * 1.6) * (.8 + .2 * wind);
            break;
          case 'sea':
            clip[i] = (mid - sub) * (1.1 + 1.65 * wash) + (high - mid) * (.065 + .38 * wash ** 2) * wind;
            break;
          case 'forest':
            clip[i] = (low - sub) * 3.4 * wind + (mid - low) * wind ** 2 + (high - mid) * .085 * wind;
            break;
          default:
            clip[i] = low - sub;
        }
      }

      if (track.key === 'rain') {
        // A scattering of soft drops, each with a different pitch and decay.
        for (let i=0; i < clip.length - 1500; i += 110 + Math.floor(random()*1950)) {
          if (performance.now() - sliceStart > 12) await giveWay();
          const pitch = (420 + random() * 1500) * tau / rate;
          const level = .06 + .2 * random();
          const decay = 145 + 205 * random();
          for (let j=0; j < 1500; ++j) {
            clip[i+j] += level * sin(pitch*j*(1 + j*.00011)) * exp(-j / decay) * (1 - exp(-j / 25));
          }
        }
      }
      if (track.key === 'forest') {
        // Distant, quiet chirps between gusts of wind.
        for (let t=2+random()*5; t < track.duration-1; t+=8+random()*8) {
          const base = 1250 + 840 * random();
          const notes = 1 + Math.floor(3*random());
          for (let k=0; k<notes; ++k) {
            const start = Math.round(rate * (t + .24 * k));
            const size = Math.round(rate * (.11 + random() * .11));
            let phase = 0;
            for (let j=0; j<size; ++j) {
              const v = j / size;
              phase += tau / rate * (base + k * 160 + 280 * sin(PI * v) - 330 * v + 32 * sin(tau * 3 * v));
              clip[start+j] += .046 * sin(phase) * sin(PI * v) ** 2;
            }
          }
        }
      }
      data.set(clip.subarray(0, length));
      for (let j=0; j<overlap; ++j) {
        const mix = .5 * PI * j / overlap;
        data[j] = data[j] * sin(mix) + clip[length+j] * cos(mix);
      }
    }

    let power = 0;
    const [left, right] = sides;
    for (let i=0; i<length; ++i) {
      if (!(i % 32768) && performance.now() - sliceStart > 12) await giveWay();
      const center = .5 * (left[i] + right[i]);
      const diff = track.width * .5 * (left[i] - right[i]);
      left[i] = center + diff;
      right[i] = center - diff;
      power += left[i] ** 2 + right[i] ** 2;
    }
    const scale = track.level / Math.sqrt(power / (length * 2));
    for (const data of sides) {
      for (let i=0; i<length; ++i) {
        if (!(i % 16384) && performance.now() - sliceStart > 12) await giveWay();
        data[i] = Math.tanh(data[i] * scale);
      }
    }
    return output;
  }

  window.initSounds = function initSounds(api) {
    const root = document.getElementById('sounds');
    root.innerHTML = `
      <h1 class="page-title">Lyde</h1>
      <p class="intro">Vælg en lyd, eller bland flere, som du har lyst.</p>
      <div class="sound-grid">
        ${tracks.map(track => `
          <div class="panel sound-card">
            <button type="button" class="sound-toggle" aria-pressed="false" aria-label="${track.title}">
              ${scene(track.key)}
              <span class="sound-name">${track.title}<span aria-hidden="true" class="sound-control">${api.icon('play',18)}</span></span>
            </button>
            <label class="sound-slider">
              <span aria-hidden="true">${api.icon('volume-2',17)}</span>
              <input aria-label="Lydstyrke, ${track.title.toLowerCase()}" type="range" min="0" max="100" value="${track.volume}">
            </label>
          </div>`).join('')}
      </div>
      <div class="panel sound-footer">
        <label class="sound-sleep">
          ${api.icon('timer',20)}
          Sluk efter
          <select aria-label="Sluk alle lyde efter" autocomplete="off">
            <option value="0">Fra</option>
            ${[5,10,15,20,25,30,45,60].map(m => `<option value="${m}">${m} min.</option>`).join('')}
          </select>
        </label>
        <span class="sound-clock" role="timer" hidden></span>
        <button type="button" class="primary sound-stop" disabled>${api.icon('square',16)}Stop alle</button>
      </div>`;

    const select = root.querySelector('select');
    const clock = root.querySelector('.sound-clock');
    const stopButton = root.querySelector('.sound-stop');
    const cards = [...root.querySelectorAll('.sound-card')].map((el,i) => ({
      el, track: tracks[i], button: el.querySelector('button'), slider: el.querySelector('input'),
      control: el.querySelector('.sound-control'), current: null, buffer: null
    }));
    let ctx, bus, endTime = 0, clockId, suspendId;
    const isPlaying = () => cards.some(card => !!card.current);
    // At full volume the combined theoretical peak stays below 1.0.
    const gainFor = card => .235 * (card.slider.valueAsNumber / 100) ** 1.5;

    function timerTick() {
      if (!endTime) return;
      const left = Math.ceil((endTime - Date.now()) / 1000);
      if (left <= 0) {
        stopAll();
        api.toast('Lydene er slukket.');
        return;
      }
      clock.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    }

    function setTimer() {
      clearInterval(clockId);
      const duration = Number(select.value) * 60;
      endTime = duration && isPlaying() ? Date.now() + duration * 1000 : 0;
      clock.hidden = !endTime;
      if (bus) {
        const now = ctx.currentTime;
        bus.gain.cancelScheduledValues(now);
        bus.gain.setTargetAtTime(isPlaying() ? 1 : 0, now, .05);
        // Web Audio can fade even if a background tab's JS timers are throttled.
        if (endTime) bus.gain.setTargetAtTime(0, now + duration - 2, .22);
      }
      if (endTime) {
        timerTick();
        clockId = setInterval(timerTick, 500);
      }
    }

    function update() {
      const active = isPlaying();
      stopButton.disabled = !active;
      api.playing(active);
      for (const card of cards) {
        const on = !!card.current;
        card.el.classList.toggle('is-playing', on);
        card.button.setAttribute('aria-pressed', String(on));
        card.control.innerHTML = api.icon(on ? 'pause' : 'play',18);
      }
      if (!active) {
        select.value = '0';
        setTimer();
        clearTimeout(suspendId);
        suspendId = setTimeout(() => {
          if (!isPlaying() && ctx?.state === 'running') ctx.suspend().catch(() => {});
        }, 700);
      } else if (!endTime) setTimer();
    }

    function stopCard(card) {
      if (!card.current) return;
      const {source, gain, started} = card.current;
      card.current = null;
      if (!started) return;
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, .045);
      source.stop(now + .42);
    }

    function stopAll() {
      const returnTo = document.activeElement === stopButton ? cards.find(card=>card.current)?.button : null;
      cards.forEach(stopCard);
      update();
      returnTo?.focus({preventScroll:true});
    }

    async function toggle(card) {
      timerTick();
      if (card.current) {
        stopCard(card);
        update();
        return;
      }
      let source;
      try {
        clearTimeout(suspendId);
        if (!ctx || ctx.state === 'closed') {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          bus = ctx.createGain();
          bus.connect(ctx.destination);
        }
        source = ctx.createBufferSource();
        const gain = ctx.createGain();
        card.current = {source,gain,started:false};
        update();
        const resume = ctx.resume();
        if (!card.buffer) card.buffer = renderTrack(ctx,card.track);
        const [audio] = await Promise.all([card.buffer,resume]);
        timerTick();
        if (card.current?.source !== source) return;
        source.buffer = audio;
        source.loop = true;
        source.connect(gain);
        gain.connect(bus);
        gain.gain.value = 0;
        gain.gain.setTargetAtTime(gainFor(card), ctx.currentTime, .14);
        source.onended = () => { source.disconnect(); gain.disconnect(); };
        source.start();
        card.current.started = true;
      } catch {
        if (source && card.current?.source !== source) return;
        card.current = null;
        card.buffer = null;
        update();
        api.toast('Browseren kunne ikke afspille lyd.');
      }
    }

    for (const card of cards) {
      const {button,slider} = card;
      function changeVolume() {
        slider.style.setProperty('--level', slider.valueAsNumber + '%');
        slider.setAttribute('aria-valuetext', slider.value + ' %');
        if (card.current?.started) {
          const gain = card.current.gain.gain, now = ctx.currentTime;
          gain.cancelScheduledValues(now);
          gain.setTargetAtTime(gainFor(card), now, .025);
          if (!slider.valueAsNumber) gain.setValueAtTime(0,now+.20);
        }
      }
      changeVolume();
      slider.addEventListener('input', changeVolume);
      button.addEventListener('click', () => toggle(card));
    }
    select.addEventListener('change', setTimer);
    stopButton.addEventListener('click', stopAll);
    document.addEventListener('visibilitychange', timerTick);
    window.addEventListener('pagehide', () => {
      // A frozen page cannot complete the fade. Disconnect immediately so
      // a restored back/forward-cache entry never replays an old sound.
      stopAll();
      clearTimeout(suspendId);
      if (ctx) {
        bus?.disconnect();
        if (ctx.state!=='closed') ctx.close().catch(()=>{});
        ctx=null;
        bus=null;
      }
    });
    return {enter: timerTick, leave() {}, stopAll};
  };
})();
