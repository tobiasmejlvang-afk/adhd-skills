(() => {
  "use strict";
  const tau = Math.PI * 2;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  let serial = 0;

  function spinner(host, api, on, cleanup) {
    const root = document.createElement('button');
    root.type = 'button';
    root.className = 'pt-spinner';
    root.setAttribute('aria-label', 'Spinner. Tryk for at starte eller stoppe. Drej med piletasterne.');
    const name = 'pustr' + ++serial;
    const face = (id, stops, radial = false) => {
      const tag = radial ? 'radialGradient' : 'linearGradient';
      const params = radial ? 'cx=".29" cy=".2" r=".83"' : 'x1=".2" x2=".65" y1="0" y2="1"';
      return `<${tag} id="${name}${id}" ${params}>${stops.map(([offset, color]) =>
        `<stop offset="${offset}" stop-color="#${color}"/>`).join('')}</${tag}>`;
    };
    const fill = id => `url(#${name}${id})`;
    // The three cut-ins meet the outer half-circles tangentially.
    const point = (angle, x, y) => [
      200 + x * Math.cos(angle) - y * Math.sin(angle),
      200 + x * Math.sin(angle) + y * Math.cos(angle)
    ].map(n => n.toFixed(2)).join(' ');
    const lobes = [0, tau/3, 2*tau/3];
    let path = 'M265 83';
    for (const a of lobes) {
      const b = a + tau / 3;
      path += ` C${point(a,65,-51)} ${point(b,-65,-51)} ${point(b,-65,-117)} A65 65 0 0 1 ${point(b,65,-117)}`;
    }
    const ring = (radius, id, y = 0) =>
      `<circle r="${radius}" cy="${y}" fill="${fill(id)}"/>`;
    root.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <path id="${name}body" d="${path}Z"/>
        ${face('edge', [[0,'27272e'],[.46,'242429'],[1,'0b0b0d']])}
        ${face('rim', [[0,'99999e'],[.35,'5a5a61'],[.78,'36363a'],[1,'1b1b20']])}
        ${face('top', [[0,'53535a'],[.64,'303035'],[1,'212124']])}
        ${face('well', [[0,'07070a'],[.18,'1a1a1f'],[.55,'313139'],[1,'85858b']])}
        ${face('shadow', [[0,'0a0a0d'],[1,'23232a']])}
        ${face('metal', [[0,'b2b2b7'],[.26,'6d6d73'],[.61,'343438'],[.9,'85858b'],[1,'38383f']])}
        ${face('0', [[0,'ffdf97'],[.39,'ff9b38'],[.78,'ff6109'],[.96,'bd3602'],[1,'ff812e']],true)}
        ${face('1', [[0,'ffd89b'],[.36,'ff8b28'],[.75,'ff5608'],[.96,'bc3107'],[1,'ff782f']],true)}
        ${face('2', [[0,'ffe1a3'],[.38,'ff9b38'],[.75,'ff6a0a'],[.96,'c93c01'],[1,'ff8b2f']],true)}
        ${face('cap', [[0,'56565f'],[.49,'3b3b40'],[.8,'252529'],[.97,'101014'],[1,'4b4b50']],true)}
      </defs>
      <g class="pt-rotor">
        <use href="#${name}body" y="9" fill="${fill('edge')}" stroke="#17171b" stroke-width="2"/>
        <use href="#${name}body" y="5" fill="${fill('edge')}"/>
        <use href="#${name}body" stroke="${fill('rim')}" stroke-width="3" fill="${fill('rim')}"/>
        <use href="#${name}body" y="-2" stroke="${fill('rim')}" stroke-width="7" fill="${fill('top')}"/>
      </g>
      ${lobes.map((_, i) => `<g class="pt-weight">
        ${ring(47,'well')}${ring(42,'shadow')}${ring(40,'metal',-1)}
        ${ring(33,'well',-1)}${ring(31,i,-2)}
        <path d="M-19 -15Q-15 -21 -7 -23" stroke="#fff" opacity=".65" fill="none" stroke-width="4" stroke-linecap="round"/>
      </g>`).join('')}
      <g transform="translate(200,200)">
        ${ring(60,'well')}${ring(55,'shadow',2)}${ring(53,'metal')}${ring(51,'cap',-5)}
        <circle r="42" cy="-5" fill="none" stroke="#ff782f" stroke-width="2.5" class="pt-glow"/><g fill="#ff842b" class="pt-glow">${lobes.map(a =>
          `<circle transform="rotate(${a*180/Math.PI} 0 -5)" cx="0" cy="-19" r="5"/>`).join('')}
        </g>
      </g>
    </svg>`;
    host.append(root);
    const rotor = root.querySelector('.pt-rotor');
    const weights = root.querySelectorAll('.pt-weight');
    let segment=0;
    let width, angle = 0, speed = 0, frame = 0, last = 0, held = null;
    const scale = () => {
      width = Math.min(host.clientWidth * .95, host.clientHeight * 1.01);
      root.style.width = width + 'px';
    };
    const observer = new ResizeObserver(scale);
    observer.observe(host);
    function paint() {
      angle %= tau;
      rotor.setAttribute('transform', `rotate(${angle * 180/Math.PI} 200 200)`);
      // Only rotate the form. Keep each bearing's illumination fixed to the room.
      weights.forEach((g,i) => g.setAttribute('transform',`translate(${point(angle + lobes[i],0,-117)})`));
    }
    function coast(time) {
      frame = 0;
      const dt = clamp((time-last)/1000, 0, .05);
      last = time;
      angle += speed * dt;
      if(api.variant===2&&segment!==Math.floor(angle*3/tau)){segment=Math.floor(angle*3/tau);api.feedback('tick');}
      speed = Math.sign(speed) * Math.max(0, Math.abs(speed) * Math.exp(-[.6,.19,1.45][api.variant]*dt) - [.56,.22,1.3][api.variant]*dt);
      paint();
      if (api.reduced() || document.hidden) speed = 0;
      if (speed) frame = requestAnimationFrame(coast);
    }
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = speed = 0;
    }
    function start(v) {
      stop();
      if (api.reduced()) {
        angle += Math.sign(v) * tau / 8;
        paint();
      } else {
        speed = clamp(v,-14,14);
        last = performance.now();
        frame = requestAnimationFrame(coast);
      }
    }
    function toggle() {
      if (!held) {
        api.feedback('tick');
        if (speed) stop(); else start(9);
      }
    }
    on(root, 'pointerdown', e => {
      if (held || e.button !== 0) return;
      const rect = root.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const r = Math.hypot(x,y);
      if (r > width / 2) return;
      root.setPointerCapture(e.pointerId);
      held = {id:e.pointerId, x:e.clientX, y:e.clientY, cx:e.clientX-x, cy:e.clientY-y,
        central:r < width*.15, prev:Math.atan2(y,x), time:e.timeStamp, v:0, moved:false, moving:!!speed};
      stop();
      api.feedback('tick');
    });
    on(root, 'pointermove', e => {
      const h = held;
      if (!h || e.pointerId !== h.id) return;
      const dx = e.clientX-h.x, dy = e.clientY-h.y;
      if (!h.moved && Math.hypot(dx,dy) < 3) return;
      h.moved = true;
      const current = Math.atan2(e.clientY-h.cy,e.clientX-h.cx);
      let delta = current - h.prev;
      if (h.central) delta = (dx - dy) / (width*.3);
      else delta = Math.atan2(Math.sin(delta),Math.cos(delta));
      const dt = Math.max(4,e.timeStamp-h.time);
      h.v = .48*h.v + .52*clamp(delta * 1000/dt,-17,17);
      h.time = e.timeStamp;
      h.x = e.clientX;
      h.y = e.clientY;
      h.prev = current;
      angle += delta;
      paint();
    });
    on(root, 'pointerup', e => {
      if (!held || e.pointerId !== held.id) return;
      const h = held;
      held = null;
      if (!h.moved && !h.moving) start(9);
      else if (h.moved && !api.reduced() && e.timeStamp - h.time < 100 && Math.abs(h.v) > .3) start(h.v);
    });
    on(root, 'lostpointercapture', e => { if (held?.id === e.pointerId) held = null; });
    on(root, 'click', e => { if (e.detail === 0) toggle(); });
    on(root, 'keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (held || e.repeat) return;
        api.feedback('tick');
        start(speed + (e.key === 'ArrowLeft' ? -6 : 6));
      }
    });
    scale();
    paint();
    return {
      reset() { held = null; stop(); angle = 0; paint(); },
      destroy() { stop(); observer.disconnect(); cleanup(root); }
    };
  }

  function beads(host, api, on, cleanup) {
    const root = document.createElement('div');
    root.className = 'pt-abacus';
    host.append(root);
    const count = [5,3,7][api.variant], colors = ['Orange','Orange','Orange','Orange'];
    const rows = colors.map((color,i) => {
      const rod = document.createElement('div');
      rod.className = 'pt-rod';
      root.append(rod);
      const state = Array(count).fill(0);
      const balls = state.map((_,j) => {
        const el = document.createElement('button');
        el.className = 'pt-bead';
        el.type = 'button';
        el.setAttribute('aria-label', `${color} perle ${j+1}, række ${i+1}`);
        el.dataset.bead = j;
        rod.append(el);
        return el;
      });
      let held = null, size = 0, gap = 0, last = -Infinity;
      const paint = () => balls.forEach((el,j) => {
        el.setAttribute('aria-pressed',String(state[j]>=.5));
        el.style.left = (size*j + gap*state[j])+'px';
      });
      function resize() {
        size = Math.min(rod.clientWidth*(.78/count), rod.clientHeight*.85);
        gap = rod.clientWidth - count * size;
        rod.style.setProperty('--diameter', size+'px');
        paint();
      }
      function reset() {
        held = null;
        rod.classList.remove('pt-dragging');
        const split = Math.max(1,Math.min(count-1,Math.round([.4,.8,.2,.6][i]*count)));
        state.forEach((_,j) => {state[j] = +(j >= split);});
        resize();
      }
      // Each position is an offset in the free space, independent of screen size.
      function shift(j, to) {
        let hit = false;
        const next = clamp(to,0,1);
        if (next === state[j]) return;
        hit = next === 0 || next === 1;
        state[j] = next;
        for (let k=j-1; k>=0 && state[k]>next; k--) {
          if (state[k] < state[k+1] || !held?.pushed.has(k)) hit = true;
          held?.pushed.add(k);
          state[k] = next;
        }
        for (let k=j+1; k<count && state[k]<next; k++) {
          if (!held?.pushed.has(k)) hit = true;
          held?.pushed.add(k);
          state[k] = next;
        }
        paint();
        if ((!held || hit) && performance.now()-last > 65) {
          api.feedback('tick');
          last = performance.now();
        }
      }
      on(rod,'pointerdown',e => {
        if (held || e.button !== 0 || !gap) return;
        const target = e.target.closest('.pt-bead');
        if (!target) {
          const x = e.clientX - rod.getBoundingClientRect().left;
          const distances = state.map((v,k) => Math.abs(x-size*(k+.5)-gap*v));
          const j = distances.indexOf(Math.min(...distances));
          shift(j,(x-size*(j+.5))/gap);
          return;
        }
        const j = Number(target.dataset.bead);
        held = {j,id:e.pointerId,x:e.clientX,pos:state[j],moved:false,pushed:new Set()};
        rod.setPointerCapture(e.pointerId);
      });
      on(rod,'pointermove',e => {
        if (!held || e.pointerId !== held.id || !gap) return;
        const dx = e.clientX - held.x;
        if (!held.moved && Math.abs(dx)<3) return;
        held.moved = true;
        rod.classList.add('pt-dragging');
        shift(held.j, held.pos + dx/gap);
      });
      function end(e) {
        if (!held || held.id !== e.pointerId) return;
        const {j,moved} = held;
        held = null;
        rod.classList.remove('pt-dragging');
        if (!moved && e.type === 'pointerup') shift(j, state[j] < .5 ? 1 : 0);
      }
      on(rod,'pointerup',end);
      on(rod,'lostpointercapture',end);
      balls.forEach((el,j) => {
        on(el,'keydown', e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            if (!held) shift(j, +(e.key === 'ArrowRight'));
          }
        });
        on(el,'click', e => {
          if (!held && e.detail === 0) shift(j, state[j] < .5 ? 1 : 0);
        });
      });
      reset();
      return {resize,reset};
    });
    const observer = new ResizeObserver(() => rows.forEach(row=>row.resize()));
    observer.observe(root);
    if (api.reduced()) root.classList.add('pt-still');
    return {
      reset() { rows.forEach(row=>row.reset()); },
      destroy() { observer.disconnect(); cleanup(root); }
    };
  }

  window.createToy = function(kind, host, api) {
    const controller = new AbortController();
    const on = (el,type,fn) => el.addEventListener(type,fn,{signal:controller.signal});
    const cleanup = root => { controller.abort(); root.remove(); };
    return (kind === 'spin' ? spinner : beads)(host,api,on,cleanup);
  };
})();
