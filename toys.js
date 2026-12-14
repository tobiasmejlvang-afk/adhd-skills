(() => {
  "use strict";
  const tau = Math.PI * 2;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = api => api.reduced() || motion.matches;
  let serial = 0;

  function spinner(host, api, on, cleanup) {
    const root = document.createElement('button');
    root.type = 'button';
    root.className = 'pt-spinner';
    if (reduced(api)) root.classList.add('pt-still');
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
    // Move only the geometry; the bevel and all reflections stay in room coordinates.
    function outline(angle) {
      let d='M'+point(angle,65,-117);
      for (const phase of lobes) {
        const a=phase+angle,b=a+tau/3;
        d+=' C'+point(a,65,-51)+' '+point(b,-65,-51)+' '+point(b,-65,-117)+' A65 65 0 0 1 '+point(b,65,-117);
      }
      return d+'Z';
    }
    const ring = (radius, id, y = 0) =>
      `<circle r="${radius}" cy="${y}" fill="${fill(id)}"/>`;
    root.innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <path id="${name}body" class="pt-profile" d="${outline(0)}"/>
        ${face('edge', [[0,'27272e'],[.46,'242429'],[1,'0b0b0d']])}
        ${face('rim', [[0,'b2b2b9'],[.19,'525258'],[.32,'828289'],[.55,'303036'],[.84,'515156'],[1,'202025']])}
        ${face('top', [[0,'626269'],[.32,'3e3e44'],[.64,'303035'],[1,'202024']])}
        ${face('well', [[0,'07070a'],[.18,'1a1a1f'],[.55,'313139'],[1,'85858b']])}
        ${face('shadow', [[0,'0a0a0d'],[1,'23232a']])}
        ${face('metal', [[0,'b2b2b7'],[.26,'6d6d73'],[.61,'343438'],[.9,'85858b'],[1,'38383f']])}
        ${face('0', [[0,'ffdf97'],[.39,'ff9b38'],[.78,'ff6109'],[.96,'bd3602'],[1,'ff812e']],true)}
        ${face('1', [[0,'ffd89b'],[.36,'ff8b28'],[.75,'ff5608'],[.96,'bc3107'],[1,'ff782f']],true)}
        ${face('2', [[0,'ffe1a3'],[.38,'ff9b38'],[.75,'ff6a0a'],[.96,'c93c01'],[1,'ff8b2f']],true)}
        ${face('cap', [[0,'56565f'],[.49,'3b3b40'],[.8,'252529'],[.97,'101014'],[1,'4b4b50']],true)}
        <pattern id="${name}grain" width="2" height="2" patternUnits="userSpaceOnUse">
          <path d="M0 .5H2" stroke="#fff" opacity=".04"/>
        </pattern>
      </defs>
      <g class="pt-rotor">
        <use href="#${name}body" y="9" fill="${fill('edge')}" stroke="#17171b" stroke-width="2"/>
        <use href="#${name}body" y="5" fill="${fill('edge')}"/>
        <use href="#${name}body" stroke="${fill('rim')}" stroke-width="3" fill="${fill('rim')}"/>
        <use href="#${name}body" y="-2" stroke="${fill('rim')}" stroke-width="7" fill="${fill('top')}"/>
        <use href="#${name}body" y="-2" stroke="#141417" stroke-width="1.5" fill="${fill('grain')}"/>
      </g>
      ${lobes.map((_, i) => `<g class="pt-weight">
        ${ring(47,'well')}${ring(42,'shadow')}${ring(40,'metal',-1)}
        ${ring(33,'well',-1)}${ring(31,i,-2)}
        ${ring(21,'edge',-1)}${ring(18,'metal',-1)}${ring(14,'shadow',-1)}${ring(11,'cap',-1)}
        <circle cy="-1" r="37" fill="none" stroke="#16161a" stroke-dasharray="1 3.84" stroke-width="3.5"/>
        <path d="M-19 -15Q-15 -21 -7 -23" stroke="#fff" opacity=".65" fill="none" stroke-width="4" stroke-linecap="round"/>
      </g>`).join('')}
      <g transform="translate(200,200)" class="pt-hub">
        ${ring(60,'well')}${ring(55,'shadow',2)}${ring(53,'metal')}${ring(51,'cap',-5)}
        <circle r="42" cy="-5" fill="none" stroke="#ff782f" stroke-width="2.5" class="pt-glow"/><circle r="35" cy="-5" fill="none" stroke="#131316" stroke-width="2"/><circle r="32" cy="-5" fill="${fill('grain')}" stroke="#67676b"/><g fill="#ff842b" class="pt-glow">${lobes.map(a =>
          `<circle transform="rotate(${a*180/Math.PI} 0 -5)" cx="0" cy="-19" r="5"/>`).join('')}
        </g>
      </g>
    </svg>`;
    host.append(root);
    const profile = root.querySelector('.pt-profile');
    const weights = root.querySelectorAll('.pt-weight');
    const variant=api.variant||0;
    let segment=0;
    let width, angle = 0, speed = 0, frame = 0, last = 0, held = null;
    const scale = () => {
      const next = Math.min(host.clientWidth * .95, host.clientHeight * 1.01);
      if (width && next!==width) held=null;
      width=next;
      root.style.width = width + 'px';
    };
    const observer = new ResizeObserver(scale);
    observer.observe(host);
    function paint() {
      angle %= tau;
      profile.setAttribute('d',outline(angle));
      // Only rotate the form. Keep each bearing's illumination fixed to the room.
      weights.forEach((g,i) => g.setAttribute('transform',`translate(${point(angle + lobes[i],0,-117)})`));
    }
    function move(delta,v) {
      angle+=delta;
      const sector=(Math.round(angle*6/tau)%6+6)%6;
      if (sector!==segment && !document.hidden) {
        // A low pulse as each bearing passes the palm.
        const level=clamp(.17+Math.abs(v)*.024+variant*.065,.2,.77);
        api.feedback('spin',sector,level);
      }
      segment=sector;
      paint();
    }
    function coast(time) {
      frame=0;
      const dt=clamp((time-last)/1000,0,.05);
      last=time;
      if (reduced(api) || document.hidden) {stop();return;}
      const v=Math.abs(speed);
      const resistance=[.49,.14,1.12][variant]*v+[.54,.21,1.22][variant]+.014*v*v;
      const next=Math.sign(speed)*Math.max(0,v-resistance*dt);
      move(.5*(speed+next)*dt,speed);
      speed=next;
      if (speed) frame=requestAnimationFrame(coast);
    }
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = speed = 0;
    }
    function start(v) {
      stop();
      if (reduced(api)) {
        move(Math.sign(v)*tau/8,v);
      } else {
        speed = clamp(v,-14,14);
        last = performance.now();
        frame = requestAnimationFrame(coast);
      }
    }
    function toggle() {
      if (!held) {
        api.feedback(speed?'release':'grip',segment,.52);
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
      api.feedback('grip',segment,.45);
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
      else if(Math.hypot(e.clientX-h.cx,e.clientY-h.cy)<width*.085) delta=0;
      else delta = Math.atan2(Math.sin(delta),Math.cos(delta));
      const dt = Math.max(4,e.timeStamp-h.time);
      const rate=1-Math.exp(-dt/18);
      h.v += rate*(clamp(delta*1000/dt,-17,17)-h.v);
      h.time = e.timeStamp;
      h.x = e.clientX;
      h.y = e.clientY;
      h.prev = current;
      move(delta,h.v);
    });
    on(root, 'pointerup', e => {
      if (!held || e.pointerId !== held.id) return;
      const h = held;
      held = null;
      const delay=Math.max(0,e.timeStamp-h.time-24);
      const release=h.v*Math.exp(-delay/45);
      if (!h.moved && !h.moving) start(9);
      else if (h.moved && !reduced(api) && Math.abs(release)>.3) start(release);
      else api.feedback('release',segment,.26);
    });
    for(const type of ['lostpointercapture','pointercancel']) on(root,type,e=>{if(held?.id===e.pointerId)held=null});
    on(window,'blur',()=>{held=null;stop()});
    on(document,'visibilitychange',()=>{if(document.hidden){held=null;stop()}});
    on(root, 'click', e => { if (e.detail === 0) toggle(); });
    on(root, 'keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (held || e.repeat) return;
        api.feedback('grip',segment,.4);
        start(speed + (e.key === 'ArrowLeft' ? -6 : 6));
      }
    });
    scale();
    paint();
    return {
      paint(){root.classList.toggle('pt-still',reduced(api));if(reduced(api))stop()},
      reset() { held = null; stop(); angle=segment=0; paint(); },
      destroy() { stop(); observer.disconnect(); cleanup(root); }
    };
  }

  function beads(host, api, on, cleanup) {
    const root = document.createElement('div');
    root.className = 'pt-abacus';
    host.append(root);
    const count = [5,3,7][api.variant||0], colors = ['Orange','Orange','Orange','Orange'];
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
      const velocity=Array(count).fill(0);
      let held=null, size=0,gap=0,frame=0,last=0,impactTime=-Infinity,drive=null;
      function paint() {
        balls.forEach((el,j)=>{
          el.setAttribute('aria-pressed',String(state[j]>=.5));
          el.style.transform='translate3d('+(size*j+gap*state[j]).toFixed(2)+'px,0,0)';
        });
      }
      function releaseGrip(){
        if(!held)return;
        balls[held.j].classList.remove('pt-contact');
        rod.classList.remove('pt-dragging');held=null;
      }
      on(window,'blur',releaseGrip);
      function resize() {
        const before=gap;
        size=Math.min(rod.clientWidth*(.78/count),rod.clientHeight*.85);
        gap=rod.clientWidth-count*size;
        if(before!==gap)releaseGrip();
        rod.style.setProperty('--diameter',size+'px');
        paint();
      }
      function stop() {
        cancelAnimationFrame(frame);frame=0;drive=null;velocity.fill(0);
      }
      function reset() {
        stop();
        held=null;
        rod.classList.remove('pt-dragging');
        balls.forEach(el=>{el.classList.remove('pt-contact');el.getAnimations?.().forEach(a=>a.cancel());});
        const split=clamp(Math.round([.4,.8,.2,.6][i]*count),1,count-1);
        state.forEach((_,j)=>{state[j]=+(j>=split);});
        resize();
      }
      function impact(j,v) {
        const t=performance.now();
        if (t-impactTime<38) return;
        impactTime=t;
        const strength=.28+.72*clamp(Math.abs(v)/7,0,1);
        api.feedback('bead',(j+i)%8,strength);
        const el=balls[j];
        if (!reduced(api) && el.animate) {
          el.animate([{scale:'1 1'},{scale:(1-.067*strength)+' '+(1+.036*strength),offset:.23},
            {scale:'1.018 .992',offset:.64},{scale:'1 1'}],{duration:138});
        }
      }
      // Coordinates omit the bead diameters; equal offsets mean physical contact.
      function push(j,to,speed,noise=true) {
        const next=clamp(to,0,1),prev=state[j];
        if (next===prev) return;
        const dir=next>prev?1:-1;
        state[j]=next;
        let edge=j;
        for(let k=j+dir;k>=0 && k<count && dir*(next-state[k])>=0;k+=dir) {
          if (dir*(state[k]-prev)>1e-5 && noise) impact(k,speed);
          state[k]=next;
          edge=k;
        }
        if (noise && (next===0||next===1)) impact(edge,speed);
      }
      function advance(now) {
        frame=0;
        if (document.hidden || reduced(api)) {
          if(drive) push(drive.j,drive.to,0,false);
          stop();paint();return;
        }
        if(drive) {
          const t=clamp((now-drive.start)/drive.ms,0,1);
          // A finger tap launches the selected bead into its neighbours.
          const phase=t*(1.34-.34*t);
          const at=drive.from+(drive.to-drive.from)*phase;
          push(drive.j,t===1?drive.to:at,drive.speed);
          if(t===1) drive=null;
        } else {
          // Tangential drag, rolling friction, and short inelastic collisions.
          let remaining=clamp((now-last)/1000,0,.045);
          while(remaining>0) {
            const dt=Math.min(.005,remaining);remaining-=dt;
            for(let j=0;j<count;j++) {
              const v=velocity[j];
              velocity[j]=Math.sign(v)*Math.max(0,Math.abs(v)-(3.1+Math.abs(v)*3.6)*dt);
              state[j]+=velocity[j]*dt;
            }
            // Alternating collision sweeps propagate momentum through a packed row.
            for(let pass=0;pass<count;pass++) {
              for(let n=0;n<count-1;n++) {
                const j=pass%2?n:count-2-n;
                const overlap=state[j]-state[j+1];
                if(overlap<=0) continue;
                state[j]-=overlap/2;state[j+1]+=overlap/2;
                const closing=velocity[j]-velocity[j+1];
                if(closing>0) {
                  const impulse=.79*closing;
                  velocity[j]-=impulse;velocity[j+1]+=impulse;
                  if(closing>.5) impact(j,closing);
                }
              }
              for(const j of [0,count-1]) {
                if(state[j]>=0 && state[j]<=1) continue;
                const v=velocity[j];
                if(Math.abs(v)>.4) impact(j,v);
                state[j]=clamp(state[j],0,1);
                velocity[j]=Math.abs(v)>.6?-.18*v:0;
              }
            }
            for(let j=0;j<count;j++) state[j]=clamp(state[j],j?state[j-1]:0,1);
          }
        }
        last=now;paint();
        if(drive || velocity.some(v=>Math.abs(v)>.001)) frame=requestAnimationFrame(advance);
      }
      function slide(j,to) {
        stop();
        to=clamp(to,0,1);
        const distance=Math.abs(to-state[j]);
        if (distance<1e-5) return;
        api.feedback('grip',j,.34);
        if(reduced(api)) {push(j,to,3);paint();return;}
        const ms=95+Math.sqrt(distance)*112;
        drive={j,to,from:state[j],start:performance.now(),ms,speed:distance*1000/ms};
        frame=requestAnimationFrame(advance);
      }
      on(rod,'pointerdown',e=>{
        if(held || e.button!==0 || !gap) return;
        stop();
        const target=e.target.closest('.pt-bead');
        if(!target) {
          const x=e.clientX-rod.getBoundingClientRect().left;
          const distances=state.map((v,k)=>Math.abs(x-size*(k+.5)-gap*v));
          const j=distances.indexOf(Math.min(...distances));
          slide(j,(x-size*(j+.5))/gap);
          return;
        }
        const j=Number(target.dataset.bead);
        held={j,id:e.pointerId,x:e.clientX,prev:e.clientX,pos:state[j],moved:false,time:e.timeStamp,v:0};
        target.classList.add('pt-contact');
        rod.setPointerCapture(e.pointerId);
        api.feedback('grip',(j+i)%8,.3);
      });
      on(rod,'pointermove',e=>{
        if(!held || held.id!==e.pointerId || !gap) return;
        const dx=e.clientX-held.x;
        if(!held.moved && Math.abs(dx)<3) return;
        held.moved=true;
        const dt=Math.max(4,e.timeStamp-held.time);
        const next=clamp((e.clientX-held.prev)*1000/dt/gap,-9,9);
        held.v+=(next-held.v)*(1-Math.exp(-dt/19));
        held.time=e.timeStamp;held.prev=e.clientX;
        rod.classList.add('pt-dragging');
        push(held.j,held.pos+dx/gap,held.v);paint();
      });
      function end(e) {
        if(!held || held.id!==e.pointerId) return;
        const {j,moved,time,v}=held;
        held=null;
        balls[j].classList.remove('pt-contact');
        rod.classList.remove('pt-dragging');
        if(e.type!=='pointerup') return;
        if(!moved) {slide(j,state[j]<.5?1:0);return;}
        const launch=v*Math.exp(-Math.max(0,e.timeStamp-time-22)/47);
        if(!reduced(api) && Math.abs(launch)>.18 && (launch>0?state[j]<1:state[j]>0)) {
          velocity[j]=launch;
          last=performance.now();frame=requestAnimationFrame(advance);
        } else api.feedback('release',j,.26);
      }
      ['pointerup','pointercancel','lostpointercapture'].forEach(type=>on(rod,type,end));
      balls.forEach((el,j)=>{
        on(el,'keydown', e=>{
          if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
            e.preventDefault();
            if(!held) slide(j,+(e.key==='ArrowRight'));
          }
        });
        on(el,'click',e=>{
          if(!held && e.detail===0) slide(j,state[j]<.5?1:0);
        });
      });
      reset();
      return {resize,reset,stop,releaseGrip};
    });
    const observer = new ResizeObserver(() => rows.forEach(row=>row.resize()));
    observer.observe(root);
    on(document,'visibilitychange',()=>{if(document.hidden)rows.forEach(row=>{row.releaseGrip();row.stop()})});
    return {
      reset() { rows.forEach(row=>row.reset()); },
      destroy() { rows.forEach(row=>row.stop()); observer.disconnect(); cleanup(root); }
    };
  }

  window.createToy = function(kind, host, api) {
    const controller = new AbortController();
    const on = (el,type,fn) => el.addEventListener(type,fn,{signal:controller.signal});
    const cleanup = root => { controller.abort(); root.remove(); };
    return (kind === 'spin' ? spinner : beads)(host,api,on,cleanup);
  };
})();
