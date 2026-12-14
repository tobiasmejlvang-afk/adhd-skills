(() => {
  'use strict';
  const {min,max,sin,cos,PI,exp,sqrt,abs,hypot}=Math;
  const tau=PI*2, clamp=(n,lo,hi)=>max(lo,min(hi,n));
  function offscreen(w,h) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    return canvas;
  }
  function gradient(fill,colors) {
    colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
    return fill;
  }
  function dot(g,x,y,r,color) {
    g.fillStyle=color;
    g.beginPath(); g.arc(x,y,r,0,tau); g.fill();
  }
  function bloom(g,x,y,w,h,colors) {
    g.save(); g.translate(x,y); g.scale(w,h);
    g.fillStyle=gradient(g.createRadialGradient(0,0,0,0,0,1),colors);
    g.fillRect(-1,-1,2,2);
    g.restore();
  }

  window.createFlow=function createFlow(kind,host,api) {
    const names={strings:'Strenge',gel:'Gelé',sand:'Magnetstøv'};
    const desc=names[kind]+'. Flyt med piletasterne. Hold mellemrum nede for at røre, og slip igen.';
    host.innerHTML='<div class="flow-shell"><div class="flow-rim"><canvas tabindex="0" role="application" aria-label="'+desc+'" class="flow-canvas flow-'+kind+'">'+desc+'</canvas></div></div>';
    const shell=host.firstElementChild, canvas=shell.querySelector('canvas'), g=canvas.getContext('2d');
    const contacts=new Map(), listeners=[], keyboard={x:0,y:0};
    const variant=clamp(Number(api.variant)||0,0,2);
    let w=0,h=0,ratio=1,frame=0,last=0,dead=false,showCursor=false;
    const glow=()=>clamp((api.prefs.glow??100)/100,0,1.8);
    const game=kind==='strings'?strings():kind==='sand'?dust():gel();
    function on(el,event,fn) {
      el.addEventListener(event,fn);
      listeners.push(()=>el.removeEventListener(event,fn));
    }
    function wake() {
      if(!frame && !dead && w && h) frame=requestAnimationFrame(render);
    }
    function render(time) {
      frame=0;
      if(dead||!w||!h||document.hidden) return;
      const dt=last?clamp((time-last)/1000,.001,.04):1/60;
      last=time;
      g.setTransform(ratio,0,0,ratio,0,0); g.clearRect(0,0,w,h);
      g.save();
      const again=game.draw(dt);
      g.restore();
      if(showCursor) {
        const {x,y}=keyboard;
        g.beginPath(); g.arc(x,y,10,0,tau);
        g.strokeStyle='#120e0fcc'; g.lineWidth=5;g.stroke();
        g.strokeStyle='#fff4d8';g.lineWidth=2;g.stroke();
      }
      if(again)wake();
      else last=0;
    }
    function reset() {
      if(dead)return;
      contacts.clear();
      if(!w||!h)return;
      keyboard.x=w*(kind==='strings'?3.5/8:.5);
      keyboard.y=h*.5;
      game.reset(); last=0; wake();
    }
    function resize() {
      if(dead)return;
      const r=canvas.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const dpr=min(window.devicePixelRatio||1,2);
      if(w===r.width&&h===r.height&&ratio===dpr)return;
      w=r.width; h=r.height; ratio=dpr;
      canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);
      reset();
    }
    function begin(id,pos) {
      if(contacts.size>=8||contacts.has(id)||!w||!h)return;
      const p={...pos,x0:pos.x,y0:pos.y};
      contacts.set(id,p); game.start(p); wake();
    }
    function move(id,pos) {
      const p=contacts.get(id);if(!p)return;
      const dx=pos.x-p.x,dy=pos.y-p.y;
      p.x=pos.x;p.y=pos.y;
      game.move(p,dx,dy);wake();
    }
    function end(id,silent=false) {
      const p=contacts.get(id);if(!p)return;
      contacts.delete(id);game.end(p,silent);wake();
    }
    function position(e) {
      const r=canvas.getBoundingClientRect();
      return {x:clamp(e.clientX-r.left,0,w), y:clamp(e.clientY-r.top,0,h)};
    }
    on(canvas,'pointerdown',e=>{
      if(e.button!==0)return;
      canvas.focus({preventScroll:true});showCursor=false;
      try{canvas.setPointerCapture(e.pointerId)}catch{}
      begin(e.pointerId,position(e));
    });
    on(canvas,'pointermove',e=>{if(contacts.has(e.pointerId))move(e.pointerId,position(e))});
    on(canvas,'pointerup',e=>end(e.pointerId));
    for(const ev of ['pointercancel','lostpointercapture'])on(canvas,ev,e=>end(e.pointerId,true));
    on(canvas,'contextmenu',e=>e.preventDefault());
    on(canvas,'focus',()=>{showCursor=true;wake()});
    on(canvas,'blur',()=>{end('key',true);showCursor=false;wake()});
    on(canvas,'keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      const key=e.key;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(key))return;
      e.preventDefault();showCursor=true;
      if(key===' '||key==='Enter')begin('key',keyboard);
      else {
        const step=kind==='strings'?w/(contacts.has('key')?32:8):w/18;
        keyboard.x=clamp(keyboard.x+step*((key==='ArrowRight')-(key==='ArrowLeft')),6,w-6);
        keyboard.y=clamp(keyboard.y+h/16*((key==='ArrowDown')-(key==='ArrowUp')),6,h-6);
        move('key',keyboard);
      }
      wake();
    });
    on(canvas,'keyup',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();end('key')}
    });
    function cancel() {
      for(const id of contacts.keys())end(id,true);
    }
    on(window,'blur',cancel);
    on(document,'visibilitychange',()=>{if(document.hidden)cancel();else wake()});
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    function destroy() {
      dead=true;cancelAnimationFrame(frame);observer.disconnect();
      listeners.forEach(fn=>fn());contacts.clear();shell.remove();
    }
    return {reset,destroy,paint:wake};

    function strings() {
      const count=8,modes=9,span=56;
      let step,pad,pin,back,lines;
      const sine=Array.from({length:span+1},(_,j)=>Array.from({length:modes},(_,n)=>sin(PI*(n+1)*j/span)));
      function reset() {
        step=w/count; pin=clamp(step*.20,5,14);pad=pin*1.72;
        lines=Array.from({length:count},(_,i)=>({i,x:step*(i+.5),active:null,t:2,waves:new Float32Array(modes)}));
        back=offscreen(canvas.width,canvas.height);
        const b=back.getContext('2d');b.scale(ratio,ratio);
        b.fillStyle=gradient(b.createLinearGradient(0,0,w,h),['#29282d','#16161b','#252328']);
        b.fillRect(0,0,w,h);
        const rim=gradient(b.createLinearGradient(0,0,0,h),['#171619','#38373a','#0d0c10','#423f42']);
        const width=step*.69;
        for(const {x} of lines) {
          b.beginPath();b.roundRect(x-width/2,4,width,h-8,min(width/2,pad));
          b.fillStyle=gradient(b.createLinearGradient(x-width/2,0,x+width/2,0),['#08070a','#111014','#0b0a0c','#0a090c','#18171b']);
          b.fill();b.strokeStyle=rim;b.lineWidth=1.6;b.stroke();
          bloom(b,x,h/2,width*.4,h*.58,['#8b391728','#4a1b0c1a','#220e0600']);
          for(const y of [pad,h-pad]) {
            dot(b,x,y,pin*1.17,'#070608');
            const metal=gradient(b.createLinearGradient(x-pin,y-pin,x+pin,y+pin),['#403a38','#efd8bd','#625852','#302726','#b29476','#49392e']);
            dot(b,x,y,pin,metal);dot(b,x,y,pin*.78,'#140c09');
            dot(b,x,y,pin*.61,gradient(b.createLinearGradient(x,y-pin*.61,x,y+pin*.61),['#eeaf6c','#814320','#2a140d','#f58031']));
          }
          for(let j=1;j<=7;j++) {
            const y=pad+(h-2*pad)*j/8;
            b.fillStyle=j===4?'#874324':'#3e3836';
            for(const dir of [-1,1])b.fillRect(x+dir*width*.4-1,y,j===4?3:2,1.3);
          }
        }
      }
      const at=x=>clamp(Math.floor(x/step),0,count-1);
      const bend=p=>clamp((p.y-pad)/(h-2*pad),.08,.92);
      function hold(p,i) {
        p.string=i;const s=lines[i];
        if(!s.active){s.active=p;s.t=2}
      }
      function pluck(p,distance,silent) {
        const s=lines[p.string];if(s.active!==p)return;
        s.active=null;
        if(silent)return;
        const pos=bend(p);
        const amplitude=abs(distance)<step*.085?step*.22:distance;
        // Fourier coefficients of a triangular deflection with fixed ends.
        for(let i=0;i<modes;i++){
          const k=(i+1)*PI;
          s.waves[i]=2*amplitude*sin(k*pos)/(k*k*pos*(1-pos));
        }
        s.t=0;
        const force=clamp(.24+abs(amplitude)/step*1.52,.25,1);
        api.pluck(s.i,force);
      }
      function start(p){hold(p,at(p.x))}
      function move(p){
        const target=at(p.x);
        while(target!==p.string){
          const dir=Math.sign(target-p.string);
          const previous=p.string;
          pluck(p,dir*step*.47,false);hold(p,p.string+dir);
          const other=Array.from(contacts.values()).find(q=>q!==p&&q.string===previous);
          if(other)hold(other,previous);
        }
      }
      function end(p,silent){
        pluck(p,p.x-lines[p.string].x,silent);
        // If two fingers share a string, the remaining finger takes the tension.
        const other=Array.from(contacts.values()).find(q=>q.string===p.string);
        if(other)hold(other,p.string);
      }
      function draw(dt) {
        g.drawImage(back,0,0,w,h);
        g.lineCap='round';g.lineJoin='round';
        let again=false;
        for(const s of lines){
          const {x,i,active:p}=s;
          const thickness=clamp(step*.085,2.4,6)*(1.13-.32*i/7);
          const light=p?1:exp(-s.t*4);
          const reduced=api.reduced();
          if(s.t<(reduced?.14:1.04)){s.t+=dt;again=true}
          else if(reduced)s.t=2;
          g.beginPath();g.moveTo(x,pad);
          if(p){
            const y=pad+(h-2*pad)*bend(p);
            g.lineTo(p.x,y);
          }else if(!reduced&&s.t<1.04) {
            const omega=tau*[3.2,5.25,7.3][variant]*(1+i*.047);
            const coefficients=s.waves.map((a,n)=>a*cos(omega*(n+1)*s.t)*exp(-s.t*(5+n*.58)));
            for(let j=1;j<span;j++){
              let dx=0;
              for(let k=0;k<modes;k++)dx+=coefficients[k]*sine[j][k];
              g.lineTo(x+dx,pad+j/span*(h-2*pad));
            }
          }
          g.lineTo(x,h-pad);
          const col=['#ffaf3d','#ffa02e','#ff9222','#ff8317','#ff7512','#ff690e','#ff580f','#ff4e19'][i];
          const stroke=(width,color)=>{g.lineWidth=width;g.strokeStyle=color;g.stroke()};
          g.globalAlpha=min(1,glow()*(.65+.35*light));
          stroke(thickness*(5+light),'#ff55000e');stroke(thickness*3.1,'#ff630018');
          stroke(thickness*1.8,'#ff511045');
          g.globalAlpha=1;
          stroke(thickness+.9,'#873211');stroke(thickness,col);
          stroke(thickness*.42,light>.5?'#fff5b9':'#ffe290b8');
          for(const y of [pad,h-pad]) {
            dot(g,x,y,pin*.4,col);
            dot(g,x-pin*.07,y-pin*.09,pin*.21,'#ffe7ac');
          }
          if(p)bloom(g,p.x,p.y,step*.6,step*.6,['#fff1cdaa','#ff8c1755','#ff680000']);
        }
        return again;
      }
      return {reset,start,move,end,draw};
    }

    function dust() {
      let dots,sparks,pulses,scale,age;
      const palette=['#ed5a13','#ff7827','#ffab3a','#ffe2ad','#ff3f0b'];
      function reset() {
        let seed=8731;
        const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
        sparks=palette.map(color=>{
          const sprite=offscreen(24,24),b=sprite.getContext('2d');
          bloom(b,12,12,12,12,[color,color+'69',color+'1a',color+'00']);
          dot(b,12,12,3,color);return sprite;
        });
        age=5;pulses=[];scale=min(w,h);
        dots=Array.from({length:Math.round(clamp(w*h/102,800,1950))},(_,j)=>{
          // Gently twisting ribbons with some loose grains in between.
          const u=rnd(),t=tau*u,band=j%4;
          const ribbon=.5+.167*sin(t*1.17-.9+.55*band)+.095*cos(t*2.35+band*.43)+.102*(band-1.5);
          const scatter=(rnd()+rnd()+rnd()-1.5)*(j%6===0?.37:.065);
          const x=w*(.025+u*.95),y=h*clamp(j%8===0?rnd():ribbon+scatter,.026,.974);
          return {x,y,ox:x,oy:y,vx:0,vy:0,r:(.65+2.6*rnd()**3)*clamp(scale/235,.68,1.35),
            tex:sparks[j%19===0?3:j%5===0?4:Math.floor(3*rnd())],weight:.65+.7*rnd()};
        });
      }
      function start(p){age=0;p.travel=0;api.feedback('sand',Math.floor(7*p.x/w),.55)}
      function move(p,dx,dy){
        p.travel+=hypot(dx,dy);
        if(p.travel>scale*.058){
          api.feedback('sand',Math.floor(7*p.y/h),clamp(.31+hypot(dx,dy)/scale*8,.31,1));
          p.travel=0;
        }
      }
      function end(p,silent){
        if(!silent)pulses.push({x:p.x,y:p.y,t:.15});
        pulses=pulses.slice(-8);
      }
      function draw(dt) {
        const reduced=api.reduced();
        if(contacts.size||pulses.length)age=0;else age+=dt;
        const sources=[...contacts.values(),...pulses];
        for(const p of pulses)p.t-=dt;
        pulses=pulses.filter(p=>p.t>0);
        const limit=reduced?.52:2.9;
        const range=scale*(reduced?.31:.62),rr=range*range;
        const k=reduced?176:sources.length?7:13,drag=exp(-dt*(reduced?21:6));
        g.globalCompositeOperation='lighter';
        for(const p of sources)bloom(g,p.x,p.y,range*.62,range*.62,['#ff68182f','#ff440a12','#e2441000']);
        g.globalAlpha=clamp(glow()*.81,.38,1);
        for(const p of dots) {
          if(age<limit) {
            let ax=(p.ox-p.x)*k,ay=(p.oy-p.y)*k;
            for(const s of sources) {
              const x=s.x-p.x,y=s.y-p.y,d2=x*x+y*y;
              if(d2>=rr)continue;
              const d=sqrt(d2+.1);
              const f=p.weight*scale*(1-d2/rr)**2*(reduced?9:5.7)/max(d,6);
              const pull=variant===1?-1:variant===2?.55:1-9/max(d,4);
              const spin=variant===2?1.18:variant===1?0:.26;
              ax+=f*(x*pull-y*spin);ay+=f*(y*pull+x*spin);
            }
            p.vx=(p.vx+ax*dt)*drag;p.vy=(p.vy+ay*dt)*drag;
            p.x+=dt*p.vx;p.y+=dt*p.vy;
            if(p.x<3||p.x>w-3){p.vx*=-.48;p.x=clamp(p.x,3,w-3)}
            if(p.y<3||p.y>h-3){p.vy*=-.48;p.y=clamp(p.y,3,h-3)}
          }else {p.x=p.ox;p.y=p.oy;p.vx=p.vy=0}
          const r=p.r*1.94;
          g.drawImage(p.tex,p.x-r,p.y-r,2*r,2*r);
        }
        g.globalAlpha=1;
        for(const p of contacts.values()) {
          g.strokeStyle='#ffac633e';g.lineWidth=1.5;
          g.beginPath();g.arc(p.x,p.y,scale*.075,0,tau);g.stroke();
          dot(g,p.x,p.y,3.8,'#ffa541');dot(g,p.x,p.y,1.7,'#fff0c1');
        }
        return age<limit;
      }
      return {reset,start,move,end,draw};
    }

    function gel() {
      let rx,ry,cx,cy,grips,material,sheet,ctx,pixels,field,colors,scale;
      // Cache the studio reflections, amber transmission and thin bright rim
      // for each surface normal. During motion only the normals are recomputed.
      function materialMap() {
        const rgba=new Uint8ClampedArray(256*256*4);
        for(let i=0;i<65536;i++) {
          const x=(i%256-127.5)/127.5,y=((i>>8)-127.5)/127.5;
          const z=sqrt(max(0,1-x*x-y*y));
          const rim=(1-z)**3, lower=max(0,y);
          const edge=exp(-((z-.24)**2)*89);
          const caustic=exp(-((z-.55)**2)*13)*lower;
          const core=exp(-4*((x+.1)**2+(y-.32)**2));
          const sheen=exp(-5*((x+.4)**2+(y+.56)**2));
          const strip=exp(-((y+.7-.23*x*x+.16*x)**2)*350-((x+.4)**4)*114);
          const lamp=exp(-((x+.67)**2)*285-((y+.265)**2)*95);
          const side=exp(-((x-.86+.46*y*y)**2)*520-((y+.1)**4)*84);
          const spot=exp(-((x-.31)**2+(y+.84)**2)*800);
          const spec=strip*1.1+lamp*1.12+side*.66+spot*.68;
          const light=core*.68+caustic+sheen*.47;
          rgba[i*4]=166+122*light+76*edge+64*lower+46*rim+190*spec;
          rgba[i*4+1]=34+93*light+44*edge+38*lower+41*rim+183*spec;
          rgba[i*4+2]=4+8*core+18*sheen+21*edge+21*caustic+14*rim+208*spec;
          rgba[i*4+3]=255;
        }
        return new Uint32Array(rgba.buffer);
      }
      function reset(){
        rx=min(w*.38,h*.68);ry=min(h*.365,w*.34);cx=w*.5;cy=h*.50;
        grips=[];material??=materialMap();
        scale=min(ratio,sqrt(140000/(w*h)));
        sheet=offscreen(Math.ceil(w*scale),Math.ceil(h*scale));
        ctx=sheet.getContext('2d');pixels=ctx.createImageData(sheet.width,sheet.height);
        field=new Float32Array(sheet.width*sheet.height); colors=new Uint32Array(pixels.data.buffer);
      }
      function start(p){
        const x=clamp((p.x-cx)/rx,-.93,.93),y=clamp((p.y-cy)/ry,-.93,.93);
        p.grip={x,y,dx:0,dy:0,tx:0,ty:0,vx:0,vy:0,held:true,
          pressure:api.reduced()?.09:.02,velocity:api.reduced()?0:2.9};
        p.travel=0;grips.push(p.grip);
        if(grips.length>14){
          const settled=grips.findIndex(g=>!g.held);
          if(settled>=0)grips.splice(settled,1);
        }
        api.feedback('gel',Math.floor(p.x/w*7),[.58,.81,.7][variant]);
      }
      function move(p,dx,dy){
        const a=p.grip;
        const softness=[1,.52,.9][variant];
        a.tx=softness*clamp((p.x-p.x0)/rx,-.78,.78);
        a.ty=softness*clamp((p.y-p.y0)/ry,-.65,.65);
        p.travel+=hypot(dx,dy);
        if(p.travel>ry*.16){
          p.travel=0;
          api.feedback('knead',Math.floor(p.y/h*7),clamp(.18+hypot(a.tx,a.ty),.2,1));
        }
      }
      function end(p,silent){
        const a=p.grip;
        if(!silent&&hypot(a.tx,a.ty)>.10)api.feedback('unstick',Math.floor(p.x/w*7),clamp(.23+hypot(a.tx,a.ty),.23,1));
        a.tx=a.ty=0;a.held=false;
        if(!silent&&!api.reduced())a.velocity+=1.3;
      }
      function update(dt){
        const reduced=api.reduced();
        const stiffness=[192,420,277][variant],damp=[16.2,24,9.3][variant];
        let moving=false;
        for(const a of grips){
          const goal=a.held?[.112,.055,.086][variant]:0;
          if(reduced){a.dx=a.tx;a.dy=a.ty;a.pressure=goal;a.vx=a.vy=a.velocity=0;continue}
          // Fixed-size substeps keep spring motion stable on low-refresh devices.
          const steps=Math.ceil(dt*120),step=dt/steps;
          for(let j=0;j<steps;j++){
            a.vx+=step*((a.tx-a.dx)*stiffness-a.vx*damp);
            a.vy+=step*((a.ty-a.dy)*stiffness-a.vy*damp);
            a.velocity+=step*((goal-a.pressure)*stiffness-a.velocity*damp);
            a.dx+=a.vx*step;a.dy+=a.vy*step;a.pressure+=a.velocity*step;
          }
          if(abs(a.dx-a.tx)+abs(a.dy-a.ty)+abs(a.pressure-goal)+.1*(abs(a.vx)+abs(a.vy)+abs(a.velocity))<.0017){
            a.dx=a.tx;a.dy=a.ty;a.pressure=goal;a.vx=a.vy=a.velocity=0;
          }else moving=true;
        }
        grips=grips.filter(a=>a.held||a.dx||a.dy||a.pressure);
        return moving;
      }
      function draw(dt){
        const moving=update(dt),W=sheet.width,H=sheet.height;
        let mx=0,my=0,pressure=0;
        for(const a of grips){mx+=a.dx;my+=a.dy;pressure+=a.pressure}
        mx=clamp(mx*.35,-.28,.28);my=clamp(my*.3,-.24,.24);
        pressure=clamp(pressure,-.08,.24);
        const X=cx+rx*mx,Y=cy+ry*my;
        const sx=rx*(1+pressure*.54),sy=ry*(1-pressure*.82);
        bloom(g,X,Y+sy*.87,rx*1.19,ry*.44,['#000','#000d','#0000']);
        g.globalAlpha=min(1,glow());
        bloom(g,X,Y+sy*.81,rx*1.28,ry*.43,['#ff782edb','#eb4d0755','#ffa21100']);
        g.globalAlpha=1;
        // A smooth inverse displacement field maps each contact to a local
        // dimple and stretch. Several fingers may pull in opposite directions.
        const patch=5;
        const point=(u,v)=>{
          let a=u,b=v,dimple=0;
          for(const j of grips){
            const x=u-j.x-j.dx*.58,y=v-j.y-j.dy*.61;
            const fall=1/(1+2.6*(x*x+y*y));
            a-=j.dx*.58*fall;b-=j.dy*.59*fall;
            dimple+=j.pressure*3.1*fall**3;
          }
          const uu=a*a,vv=b*b;
          return uu+vv-.32*uu*vv+.06*a*v-.057*uu*v+.035*v*vv+dimple;
        };
        // Bilinearly interpolate displacement samples, then evaluate the
        // surface normal at each pixel. This also keeps mobile work bounded.
        for(let y=0;y<H-1;y+=patch){
          const dy=min(patch,H-1-y);
          const v0=(y/scale-Y)/sy,v1=((y+dy)/scale-Y)/sy;
          let top=point(-X/sx,v0),bottom=point(-X/sx,v1);
          for(let x=0;x<W-1;x+=patch){
            const dx=min(patch,W-1-x),u=((x+dx)/scale-X)/sx;
            const top2=point(u,v0),bottom2=point(u,v1);
            for(let j=0;j<=dy;j++){
              const a=top+(bottom-top)*j/dy,b=top2+(bottom2-top2)*j/dy;
              const offset=(y+j)*W+x;
              for(let i=0;i<=dx;i++)field[offset+i]=a+(b-a)*i/dx;
            }
            top=top2;bottom=bottom2;
          }
        }
        const nx=sx*scale*.25/patch,ny=sy*scale*.25/patch;
        for(let i=W*patch+patch;i<field.length-W*patch-patch;i++){
          const q=field[i];
          if(q>1||i%W<patch||i%W>=W-patch){colors[i]=0;continue}
          const dx=(field[i+patch]-field[i-patch])*nx,dy=(field[i+W*patch]-field[i-W*patch])*ny;
          const n=127.49/sqrt(dx*dx+dy*dy+1-q+.000001);
          colors[i]=material[((128+dx*n)|0)+(((128+dy*n)|0)<<8)];
          if(q>.95)pixels.data[i*4+3]=min(255,(1-q)*sy*scale*140);
        }
        ctx.putImageData(pixels,0,0);
        g.imageSmoothingEnabled=true;
        g.drawImage(sheet,0,0,W/scale,H/scale);
        // Suspended tiny air bubbles accentuate the depth of the material.
        for(const [u,v,r] of [[-.61,.19,.037],[-.54,.23,.015],[-.42,.51,.018],[.51,-.24,.027],[.31,.27,.013],[.59,.16,.042],[.54,.29,.012],[.07,-.24,.014],[-.22,-.13,.02]]){
          const a=X+u*sx,b=Y+v*sy;
          if(field[(a*scale|0)+(b*scale|0)*W]>.85)continue;
          dot(g,a,b,r*ry,'#8e250e4d');
          dot(g,a,b+r*ry*.31,r*ry*.76,'#ffc25254');
          dot(g,a-r*ry*.28,b-r*ry*.4,r*ry*.32,'#fff1c9cb');
        }
        return moving;
      }
      return {reset,start,move,end,draw};
    }
  };
})();
