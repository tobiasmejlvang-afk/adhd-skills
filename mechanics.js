(() => {
  'use strict';
  const full = Math.PI * 2;
  const bound = (x,lo,hi) => Math.max(lo, Math.min(hi,x));
  const wrap = (n,cycle) => ((n % cycle) + cycle) % cycle;
  const pointer = event => ({x:event.clientX, y:event.clientY});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = api => api.reduced() || motion.matches;
  const screws = '<span class="mc-bolt" aria-hidden="true"></span>'.repeat(4);

  function switches(root, api, on, variant) {
    root.classList.add('mc-panel','mc-switches');
    root.innerHTML = screws;
    const contacts = new Map();
    const keys = Array.from({length:8},(_,i) => {
      const rocker = variant === 1 || (variant === 0 && i < 4);
      const key = document.createElement('button');
      key.className = rocker ? 'mc-rocker' : 'mc-press';
      key.type = 'button';
      key.setAttribute('role','switch');
      key.setAttribute('aria-label',(rocker ? 'Vippekontakt ' : 'Trykknap ') + (i+1));
      key.innerHTML = rocker
        ? '<span aria-hidden="true" class="mc-slot"><span class="mc-lever"><span class="mc-dash"></span><span class="mc-dot"></span></span></span>'
        : '<span aria-hidden="true" class="mc-collar"><span class="mc-lamp"><span class="mc-cap"></span></span></span>';
      root.append(key);
      on(key,'click', e => { if (!e.detail) toggle(i); });
      on(key,'keydown', e => {
        const d = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];
        if (d) { e.preventDefault(); keys[wrap(i+d,8)].focus(); }
      });
      return key;
    });
    function toggle(i,energy=.67) {
      const key = keys[i];
      const active = key.getAttribute('aria-checked') === 'true';
      key.setAttribute('aria-checked', String(!active));
      const rocker=key.classList.contains('mc-rocker');
      api.feedback(rocker?'switch':'button',2*(i%4)+Number(!active),energy);
      // The stop takes a short impulse, followed by a much smaller return.
      if (!reduced(api) && key.animate) {
        key.getAnimations().forEach(a=>a.cancel());
        const travel=energy*(rocker?2.3:3.2);
        key.animate([
          {transform:'translateY(0)'},{transform:'translateY('+travel+'px)',offset:.18},
          {transform:'translateY('+(-travel*.24)+'px)',offset:.58},{transform:'translateY(0)'}
        ],{duration:rocker?145:185,easing:'ease-out'});
      }
    }
    function reset() {
      contacts.clear();
      keys.forEach((key,i) => {
        key.classList.remove('mc-held');
        key.setAttribute('aria-checked', String([0,2,5,6].includes(i)));
      });
    }
    const locate = (x,y) => {
      const el = document.elementFromPoint(x,y)?.closest('.mc-switches button');
      return keys.indexOf(el);
    };
    function enter(touch,index) {
      if (touch.current === index) return;
      const prev = touch.current;
      touch.current = index;
      if (prev >= 0 && !Array.from(contacts.values()).some(c=>c.current===prev)) keys[prev].classList.remove('mc-held');
      if (index >= 0 && !keys[index].classList.contains('mc-held')) {
        keys[index].classList.add('mc-held');
        toggle(index,touch.energy);
      }
    }
    on(root,'pointerdown', e => {
      if (e.button !== 0) return;
      root.setPointerCapture(e.pointerId);
      const touch = {...pointer(e),current:-1,time:e.timeStamp,energy:.72};
      contacts.set(e.pointerId,touch);
      enter(touch,locate(touch.x,touch.y));
    });
    on(root,'pointermove', e => {
      const touch = contacts.get(e.pointerId);
      if (!touch) return;
      const dx=e.clientX-touch.x, dy=e.clientY-touch.y;
      touch.energy=bound(.42+Math.hypot(dx,dy)/Math.max(4,e.timeStamp-touch.time)*.24,.42,1);
      touch.time=e.timeStamp;
      const samples = Math.min(90,Math.max(1,Math.ceil(Math.hypot(dx,dy)/14)));
      for(let j=1; j<=samples; j++) enter(touch,locate(touch.x+dx*j/samples,touch.y+dy*j/samples));
      Object.assign(touch,pointer(e));
    });
    function release(e) {
      const touch = contacts.get(e.pointerId);
      if (touch) {
        enter(touch,-1);
        contacts.delete(e.pointerId);
      }
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) on(root,type,release);
    reset();
    on(window,'blur',()=>{contacts.clear();keys.forEach(k=>k.classList.remove('mc-held'))});
    return {reset};
  }

  function dial(root, api, on, variant) {
    root.classList.add('mc-dial');
    const count = [24,12,48][variant], step=full/count;
    const start = count/4;
    let pos=start, active=-1, drag=null, frame=0, lastSound=-Infinity;
    root.innerHTML = '<div class="mc-base" tabindex="0" role="slider" aria-label="Drejehjul" aria-valuemin="1" aria-valuemax="'+count+'">' +
      '<div aria-hidden="true" class="mc-scale"></div><div class="mc-arc"></div>' +
      '<div class="mc-wheel"><div class="mc-grip"></div><div class="mc-brushed"></div><div class="mc-pointer"></div></div></div>';
    const base = root.firstElementChild, scale = base.firstElementChild;
    const marks = Array.from({length:count},(_,i)=>{
      const mark=document.createElement('span');
      mark.style.transform='rotate('+(360*i/count)+'deg)';
      if (i%(count/12)===0) mark.className='mc-major';
      scale.append(mark);
      return mark;
    });
    function draw(silent=false,velocity=1) {
      const closest = Math.round(pos);
      const nearest = wrap(closest,count);
      // A periodic detent pulls the indicator toward each engraved mark.
      const visible = pos - .088 * Math.sin(pos*full);
      base.style.setProperty('--mc-angle',wrap(visible,count)*360/count+'deg');
      if (active === nearest) return;
      if (active>=0) marks[active].classList.remove('mc-on');
      marks[nearest].classList.add('mc-on');
      base.setAttribute('aria-valuenow',String(nearest+1));
      base.setAttribute('aria-valuetext','Trin '+(nearest+1)+' af '+count);
      if (!silent && performance.now()-lastSound>30) {
        api.feedback('dial',nearest%8,bound(.44+Math.abs(velocity)*.051+(nearest%(count/12)===0 ? .14:0),.38,1));
        lastSound=performance.now();
      }
      active=nearest;
    }
    function halt() { cancelAnimationFrame(frame); frame=0; }
    function flick(v) {
      halt();
      if (reduced(api)) { pos=Math.round(pos); draw(); return; }
      let last=performance.now(), aim=null;
      const advance=now=>{
        let elapsed=bound((now-last)/1000,0,.05);
        last=now;
        if (document.hidden || reduced(api)) {
          pos=Math.round(pos);frame=0;draw(true);return;
        }
        // Fixed-size substeps keep detents equally strong at 60 and 120 Hz.
        while (elapsed>0) {
          const dt=Math.min(.005,elapsed);elapsed-=dt;
          if (aim===null && Math.abs(v)<1.02) {
            aim=Math.round(pos+v*.025/step);
          }
          if (aim===null) {
            const drag=1.05*v+.061*v*Math.abs(v)+1.2*Math.sign(v);
            const detent=3.7*Math.sin(full*pos);
            v-=(drag+detent)*dt;
          } else {
            // The spring-loaded pawl makes one soft rebound when it catches.
            v+=(1540*step*(aim-pos)-49*v)*dt;
          }
          pos+=v*dt/step;
        }
        if (aim!==null && Math.abs(aim-pos)<.003 && Math.abs(v)<.025) {
          pos=wrap(aim,count);draw();frame=0;return;
        }
        draw(false,v);
        frame=requestAnimationFrame(advance);
      };
      frame=requestAnimationFrame(advance);
    }
    function one(n) { halt(); pos=Math.round(pos)+n; draw(); }
    on(base,'pointerdown',e=>{
      if (e.button || drag) return;
      const rect=base.getBoundingClientRect();
      const cx=rect.left+rect.width/2, cy=rect.top+rect.height/2;
      const x=e.clientX-cx,y=e.clientY-cy;
      drag={id:e.pointerId,...pointer(e),cx,cy,r:rect.width*.31,center:Math.hypot(x,y)<rect.width*.16,
        angle:Math.atan2(y,x), time:e.timeStamp, v:0, moved:false, rolling:Boolean(frame)};
      halt();
      base.setPointerCapture(e.pointerId);
      api.feedback('grip',active%8,.27);
    });
    on(base,'pointermove',e=>{
      const d=drag;
      if (!d || e.pointerId!==d.id) return;
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if (!d.moved && Math.hypot(dx,dy)<2.5) return;
      d.moved=true;
      const x=e.clientX-d.cx,y=e.clientY-d.cy;
      const angle=Math.atan2(y,x);
      let delta=angle-d.angle;
      delta=d.center ? (dx-dy)/d.r : Math.atan2(Math.sin(delta),Math.cos(delta));
      if (!d.center && Math.hypot(x,y)<d.r*.26) delta=0;
      const dt=bound(e.timeStamp-d.time,4,120);
      pos+=delta/step;
      d.v=.56*d.v+.44*bound(delta*1000/dt,-13,13);
      Object.assign(d,pointer(e),{angle,time:e.timeStamp});
      draw(false,d.v);
    });
    function end(e) {
      if (drag?.id!==e.pointerId) return;
      const d=drag;
      drag=null;
      if (e.type==='pointerup' && !d.moved && !d.rolling) one(d.x<d.cx ? -1 : 1);
      else flick(e.type==='pointerup' && d.moved && e.timeStamp-d.time<80 ? d.v : 0);
    }
    for(const type of ['pointerup','lostpointercapture','pointercancel']) on(base,type,end);
    on(base,'keydown',e=>{
      const choices = {ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,' ':1,Enter:1,
        PageUp:count/4,PageDown:-count/4,Home:-wrap(Math.round(pos),count),End:count-1-wrap(Math.round(pos),count)};
      if (!Object.hasOwn(choices,e.key) || drag) return;
      e.preventDefault();
      one(choices[e.key]);
    });
    function reset() { halt(); drag=null; pos=start; draw(true); }
    reset();
    function settle() { if(drag||frame){drag=null;halt();pos=Math.round(pos);draw(true);} }
    on(window,'blur',settle);
    on(window,'resize',()=>{if(drag)settle()});
    on(document,'visibilitychange',()=>{if(document.hidden)settle()});
    return {reset,dispose:halt,settle};
  }

  function zipper(root,api,on,variant) {
    root.classList.add('mc-zip','mc-panel');
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d',{alpha:false});
    canvas.tabIndex=0;
    canvas.setAttribute('role','slider');
    canvas.setAttribute('aria-label','Lynlås. Brug piletasterne til at åbne eller lukke.');
    canvas.setAttribute('aria-valuemin','0');
    canvas.setAttribute('aria-valuemax','100');
    root.append(canvas);
    let pos=.46,active=null,frame=0,lastSound=-Infinity,tilt=0,vertical=false;
    let w,h,len,span,margin,size,travel,teeth,pitch,metal,cloth,lining,weave;
    function gradient(x,y,x1,y1,stops) {
      const g=ctx.createLinearGradient(x,y,x1,y1);
      stops.forEach(([at,color])=>g.addColorStop(at,color));
      return g;
    }
    function box(x,y,a,b,r,c,outline) {
      ctx.beginPath();
      ctx.roundRect(x,y,a,b,r);
      ctx.fillStyle=c;
      ctx.fill();
      if (outline) {ctx.lineWidth=1;ctx.strokeStyle=outline;ctx.stroke();}
    }
    function layout() {
      if(w!==root.clientWidth||h!==root.clientHeight){active=null;tilt=0}
      w=root.clientWidth;
      h=root.clientHeight;
      if (!w || !h) return;
      const dpr=Math.min(2,window.devicePixelRatio || 1);
      canvas.width=Math.round(w*dpr);
      canvas.height=Math.round(h*dpr);
      vertical=w<h*1.35;
      canvas.setAttribute('aria-orientation',vertical?'vertical':'horizontal');
      len=vertical?h:w;
      span=vertical?w:h;
      size=Math.min(span/300,len/380);
      margin=37*size;
      travel=len-2*margin;
      teeth=Math.max(9,Math.round(travel/([15,23,10][variant]*size)));
      pitch=travel/teeth;
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      if (vertical) {ctx.translate(0,h);ctx.rotate(-Math.PI/2);}
      ctx.translate(0,span/2);
      metal=gradient(0,-18*size,0,18*size,[[0,'#44444a'],[.12,'#dad9d7'],[.3,'#828288'],[.63,'#56565c'],[.81,'#b3b0aa'],[1,'#38383d']]);
      cloth=gradient(0,-span*.5,0,span*.5,[[0,'#151518'],[.25,'#36363b'],[.5,'#232326'],[.76,'#313135'],[1,'#161618']]);
      lining=gradient(0,-span*.32,0,span*.32,[[0,'#9b2403'],[.25,'#fd4907'],[.5,'#ff9944'],[.76,'#ff5005'],[1,'#9d2403']]);
      // A small woven tile, generated once per size instead of redrawn per tooth.
      const tile=document.createElement('canvas');
      tile.width=tile.height=8;
      const t=tile.getContext('2d');
      for (let j=-8;j<16;j+=4) {
        t.fillStyle='#05050755'; t.fillRect(j,0,2,8);
        t.fillStyle='#ffffff0b'; t.fillRect(0,j,8,2);
        t.beginPath(); t.moveTo(j,0); t.lineTo(j+8,8);
        t.strokeStyle='#ffffff16'; t.stroke();
      }
      weave=ctx.createPattern(tile,'repeat');
      draw();
    }
    function pull(x) {
      ctx.save();
      ctx.translate(x,0);
      ctx.scale(size,size);
      const shell=gradient(0,-30,0,30,[[0,'#39393e'],[.05,'#b9b9ba'],[.21,'#606064'],[.48,'#323236'],[.73,'#222225'],[.92,'#101012'],[1,'#3f3f42']]);
      ctx.shadowColor='#000d';ctx.shadowBlur=10;ctx.shadowOffsetY=6;
      box(-27,-27,54,54,13,shell,'#242426');
      ctx.shadowColor='transparent';
      box(-21,-22,42,44,9,'#17171b','#6c6865');
      box(-18,-19,36,38,7,shell);
      box(-5,-19,10,37,5,'#ff7024');
      box(-20,-20,40,1.8,.85,'#d7d2ca');
      for (const x of [-23,21]) box(x,-10,2,20,1,'#ff7b32');
      ctx.rotate(tilt);
      ctx.shadowColor='#000b';ctx.shadowBlur=8;ctx.shadowOffsetY=5;
      const rim=gradient(-19,0,19,0,[[0,'#48484c'],[.06,'#e1dfdc'],[.15,'#737378'],[.5,'#35353a'],[.82,'#56565d'],[.93,'#929296'],[1,'#26262b']]);
      ctx.beginPath();
      ctx.roundRect(-18,1,36,94,12);
      ctx.roundRect(-10,54,20,32,6);
      ctx.fillStyle=rim;ctx.fill('evenodd');
      ctx.shadowColor='transparent';ctx.strokeStyle='#141417';ctx.lineWidth=1.2;ctx.stroke();
      box(-12,10,24,39,7,'#222225','#101014');
      box(-16,15,1.4,57,.7,'#e1e2e4');
      box(14,15,1.4,57,.7,'#242426');
      for(let j=0;j<4;j++) box(-8,19+j*7,16,2.4,1.2,j===1?'#ff7b32':'#727277');
      box(-15,-4,30,13,6,gradient(0,-4,0,9,[[0,'#222227'],[.18,'#aaa9aa'],[.61,'#424247'],[1,'#101012']]));
      ctx.shadowColor='#ff5a00';ctx.shadowBlur=9;
      box(-9,89,18,3,1.5,'#ff7925');
      ctx.restore();
    }
    function draw() {
      if (!w || !h) return;
      const catchOffset=reduced(api)?0:Math.sin(full*pos*teeth)*.07*pitch;
      const at=margin+travel*pos-catchOffset;
      const seam=x=>Math.pow(Math.max(0,(x-at)/len),1.25)*span*.34*Math.min(1,(1-pos)*16);
      ctx.fillStyle=lining;ctx.fillRect(0,-span/2,len,span);
      ctx.fillStyle=weave;ctx.fillRect(0,-span/2,len,span);
      const edge=11*size;
      function trace(side,offset) {
        ctx.beginPath();
        ctx.moveTo(0,side*(edge+offset));
        ctx.lineTo(at,side*(edge+offset));
        for(let x=at+4;x<len;x+=4) ctx.lineTo(x,side*(seam(x)+edge+offset));
        ctx.lineTo(len,side*(seam(len)+edge+offset));
      }
      for(const side of [-1,1]) {
        trace(side,0);
        ctx.lineTo(len,side*span/2);ctx.lineTo(0,side*span/2);ctx.closePath();
        ctx.fillStyle=cloth;ctx.fill();ctx.fillStyle=weave;ctx.fill();
        ctx.save();
        ctx.scale(1,side);
        const bands=[[13,26,'#0007'],[24,1.3,'#544f4d'],[5,7,'#111113'],[2,2,'#696566']];
        for (const [offset,line,color] of bands) {
          trace(1,offset*size);
          ctx.lineWidth=line*size;ctx.strokeStyle=color;ctx.stroke();
        }
        ctx.setLineDash([5*size,4*size]);
        trace(1,19*size);
        ctx.lineWidth=1.8*size;ctx.strokeStyle='#ad532b';ctx.stroke();ctx.setLineDash([]);
        trace(1,-2*size);
        ctx.strokeStyle='#ff7525';ctx.lineWidth=3.5*size;ctx.stroke();
        // Stagger alternating teeth so the two tapes interlock behind the slider.
        for (let j=-4; j<=teeth+5; j++) {
          const x=margin+(j+(side>0 ? .5 : 0))*pitch;
          if(x<-pitch||x>len+pitch) continue;
          ctx.save();
          ctx.translate(x,seam(x));
          ctx.rotate(Math.atan((seam(x+1)-seam(x-1))/2));
          box(-pitch*.38,3*size,pitch*.76,12*size,2*size,'#151518');
          box(-pitch*.36,3*size,pitch*.72,10*size,1.8*size,metal);
          box(-pitch*.23,-3*size,pitch*.46,9*size,1.5*size,metal,'#252526');
          box(-pitch*.13,-2*size,pitch*.26,1.5*size,.4*size,'#cfcdca');
          box(-pitch*.32,3*size,pitch*.63,1.1*size,.5*size,'#d6d3ce');
          box(-pitch*.22,10*size,pitch*.43,1.6*size,.6*size,'#363638');
          ctx.restore();
        }
        ctx.restore();
      }
      pull(at);
      const pct=Math.round(pos*100);
      canvas.setAttribute('aria-valuenow',String(pct));
      canvas.setAttribute('aria-valuetext',pct+' procent lukket');
    }
    function set(value,silent=false) {
      const before=Math.round(pos*teeth);
      pos=bound(value,0,1);
      const after=Math.round(pos*teeth);
      if (!silent && before!==after && performance.now()-lastSound>30) {
        api.feedback('zip',after%8,bound(.4+Math.abs(after-before)*.13+(after===0||after===teeth ? .18:0),.4,1));lastSound=performance.now();
      }
      draw();
    }
    function seek(value,throwSpeed=0) {
      cancelAnimationFrame(frame);
      const target=bound(value,0,1);
      if (reduced(api)) {tilt=0;set(target);return;}
      const start=performance.now(),from=pos,initial=tilt;
      const distance=target-from;
      const duration=95+Math.abs(distance)*460;
      // The hinged pull tab trails the slide, then swings back under gravity.
      function update(time) {
        if (document.hidden || reduced(api)) {tilt=0;set(target,true);return;}
        const t=Math.max(0,time-start);
        const progress=bound(t/duration,0,1);
        const rest=t*.001;
        tilt=bound((initial*Math.cos(23*rest)-throwSpeed*.085*Math.sin(23*rest))*Math.exp(-10*rest)
          -Math.sign(distance)*Math.min(.25,Math.abs(distance))*Math.sin(progress*Math.PI),-.29,.29);
        if (progress===1 && (t>430 || Math.abs(initial)+Math.abs(throwSpeed)<.008)) {
          tilt=0;set(target);frame=0;return;
        }
        set(from+distance*(1-(1-progress)**3));
        frame=requestAnimationFrame(update);
      }
      frame=requestAnimationFrame(update);
    }
    function axis(e) {
      const r=canvas.getBoundingClientRect();
      return vertical?r.bottom-e.clientY:e.clientX-r.left;
    }
    on(canvas,'pointerdown',e=>{
      if(active || e.button!==0) return;
      cancelAnimationFrame(frame);
      canvas.setPointerCapture(e.pointerId);
      const start=axis(e);
      const hit=Math.abs(start-(margin+pos*travel))<Math.max(28*size,25);
      active={id:e.pointerId,start,prev:start,hit,origin:pos,moved:false,v:0,time:e.timeStamp};
      api.feedback('grip',3,.37);
    });
    on(canvas,'pointermove',e=>{
      if(e.pointerId!==active?.id) return;
      const p=axis(e),delta=p-active.start;
      if(!active.moved && Math.abs(delta)<2.5) return;
      active.moved=true;
      const dt=Math.max(e.timeStamp-active.time,4);
      active.time=e.timeStamp;
      active.v=bound(active.v*.55+.45*(p-active.prev)*1000/dt/travel,-5,5);
      tilt=reduced(api)?0:bound(tilt*.54-active.v*.105,-.30,.30);
      active.prev=p;
      set(active.hit?active.origin+delta/travel:(p-margin)/travel);
    });
    function release(e) {
      if (e.pointerId!==active?.id) return;
      const releaseSpeed=e.type==='pointerup' && e.timeStamp-active.time<85 && !reduced(api)?active.v:0;
      let target=Math.round(pos*teeth+bound(releaseSpeed*.87,-3,3))/teeth;
      if (!active.moved && e.type==='pointerup') {
        target=active.hit?(pos>.5?0:1):Math.round((active.start-margin)/pitch)/teeth;
      }
      active=null;
      seek(target,releaseSpeed);
    }
    for (const type of ['pointerup','lostpointercapture','pointercancel']) on(canvas,type,release);
    on(canvas,'keydown',e=>{
      const choices={ArrowLeft:pos-1/teeth,ArrowDown:pos-1/teeth,ArrowUp:pos+1/teeth,ArrowRight:pos+1/teeth,
        Home:0,End:1,PageDown:pos-.2,PageUp:pos+.2,' ':pos>.5?0:1,Enter:pos>.5?0:1};
      if (!Object.hasOwn(choices,e.key) || active) return;
      e.preventDefault();
      cancelAnimationFrame(frame);
      if (['Enter',' '].includes(e.key)) seek(choices[e.key]);
      else { tilt=0;set(choices[e.key]); }
    });
    const observer=new ResizeObserver(layout);
    observer.observe(root);
    layout();
    function dispose() { cancelAnimationFrame(frame);observer.disconnect(); }
    function reset() { cancelAnimationFrame(frame);active=null;tilt=0;set(.46,true); }
    function settle() {cancelAnimationFrame(frame);frame=0;active=null;tilt=0;draw()}
    on(window,'blur',settle);
    on(document,'visibilitychange',()=>{if(document.hidden)settle()});
    return {reset,dispose,settle};
  }

  window.createMechanic=function(kind,host,api) {
    const controller=new AbortController();
    const on=(el,ev,callback)=>el.addEventListener(ev,callback,{signal:controller.signal});
    const root=document.createElement('div');
    root.className='mc-toy';
    if (reduced(api)) root.classList.add('mc-reduced');
    host.append(root);
    const variant=[0,1,2].includes(api.variant)?api.variant:0;
    const play={switches,dial,zip:zipper}[kind](root,api,on,variant);
    return {
      reset:play.reset,
      paint(){
        const still=reduced(api);
        root.classList.toggle('mc-reduced',still);
        if(still){root.getAnimations({subtree:true}).forEach(a=>a.cancel());play.settle?.()}
      },
      destroy() { controller.abort();play.dispose?.();root.remove(); }
    };
  };
})();

